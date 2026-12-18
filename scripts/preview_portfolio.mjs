// Local development only. The deployed handler never imports this adapter.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {build as bundle} from 'esbuild';
import {loadLocal, publicFiles, portfolioRoot, root} from './build_portfolio.mjs';
import {digest, mediaType} from '../sites/personal/src/portfolio/lib/source.mjs';
import {saveLocal} from './local_save.mjs';
import {rangedObject} from '../workers/portfolio-storage.mjs';

class LocalBucket {
  objects = new Map();
  sequence = 0;
  async put(key, value, options={}) {
    const bytes = typeof value === 'string' ? new TextEncoder().encode(value) : new Uint8Array(value);
    if (options.sha256 && await digest(bytes) !== options.sha256) throw Error('Upload checksum mismatch.');
    const old = this.objects.get(key), c = options.onlyIf;
    if ((c?.etagMatches && old?.etag !== c.etagMatches) || (c?.etagDoesNotMatch === '*' && old)) return null;
    const etag = String(++this.sequence);
    const obj = {key, bytes, size:bytes.length, etag, httpEtag:'"'+etag+'"',
      uploaded:new Date(), customMetadata:options.customMetadata};
    this.objects.set(key,obj);
    return obj;
  }
  async head(key) { return this.objects.get(key) ?? null; }
  async delete(key) { this.objects.delete(key); }
  async get(key, {range}={}) {
    const o = await this.head(key);
    if (!o) return null;
    const bytes = range ? o.bytes.slice(range.offset,range.offset+range.length) : o.bytes;
    return {...o, body:new Blob([bytes]).stream(), json:async()=>JSON.parse(new TextDecoder().decode(bytes))};
  }
  async list({prefix=''}) {
    return {objects:[...this.objects.values()].filter(x=>x.key.startsWith(prefix)), truncated:false};
  }
}

async function localEditor() {
  const compiled = await bundle({
    stdin:{
      contents:"import {studioHandler} from './workers/portfolio-studio.mjs'; export default studioHandler(async () => 'local-preview');",
      resolveDir:root, sourcefile:'loopback-studio.mjs'
    },
    banner:{js:"const fetch = () => { throw Error('Network access is disabled in the local editor.'); };"},
    bundle:true, write:false, format:'esm', platform:'browser', target:'es2022', keepNames:true
  });
  return (await import('data:text/javascript;base64,' + Buffer.from(compiled.outputFiles[0].text).toString('base64'))).default;
}

const privateFiles = new Map([
  ['/__studio/index.html','studio-hub/index.html'],
  ['/__studio/video.mjs','lib/video.mjs'],
  ['/__studio/alignment.mjs','lib/alignment.mjs']
]);
// Scope browser recovery to this checkout, even when several use the same port.
const workspaceId = await digest(root);
const ASSETS = {
  async fetch(request) {
    const name = privateFiles.get(new URL(request.url).pathname);
    if (!name) return new Response(null,{status:404});
    const bytes=await readFile(path.join(portfolioRoot,name));
    const body=name.endsWith('.html')?bytes.toString().replace('<html lang="en">','<html lang="en" data-workspace="'+workspaceId+'">'):bytes;
    return new Response(body, {
      headers:{'Content-Type':name.endsWith('.html') ? 'text/html; charset=utf-8' : 'text/javascript'}
    });
  }
};

async function snapshot(source,bucket) {
  const {pages, assets} = publicFiles(source,{preview:true});
  for (const [name, asset] of Object.entries(source.assets)) {
    const key = 'local/'+name;
    if (!await bucket.head(key)) await bucket.put(key,await readFile(path.join(portfolioRoot,name)),{sha256:asset.sha256});
    Object.assign(asset,{key,type:mediaType(name)});
  }
  return {source,pages,assets};
}

export async function startPreview(port=8877) {
  const bucket = new LocalBucket(), studio = await localEditor();
  let active = await snapshot(await loadLocal(),bucket);
  async function route(req) {
    const host = req.headers.host, actual = server.address().port;
    if (!['127.0.0.1:'+actual, 'localhost:'+actual].includes(host)) return new Response(null,{status:403});
    const origin = 'http://'+host;
    const url = new URL(req.url,origin);
    if (url.origin !== origin || (req.headers.origin && req.headers.origin !== origin))
      return new Response(null,{status:403});
    const {pathname} = url;
    const editor = pathname === '/studio' || pathname.startsWith('/studio/');
    if (editor && req.headers['sec-fetch-site'] === 'cross-site') return new Response(null,{status:403});
    const headers = new Headers(req.headers);
    const method = req.method;
    let body;
    if (method === 'POST' && editor) {
      if (headers.get('Origin') !== origin || headers.get('X-Portfolio-Studio') !== '1')
        return new Response(null,{status:403});
      const chunks = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > (pathname === '/studio/api/save-local' ? 2 : 32)*1024*1024) return new Response(null,{status:413});
        chunks.push(chunk);
      }
      body = Buffer.concat(chunks);
    } else if (!['GET','HEAD'].includes(method)) return new Response(null,{status:405});
    const request = new Request(url,{method,headers,body});
    const {source,pages,assets} = active;
    const bindings = input => ({
      PORTFOLIO_ORIGIN:origin, PORTFOLIO_DATA:bucket, PORTFOLIO_LOCAL_SOURCE:input, ASSETS
    });
    if (method === 'POST' && pathname === '/studio/api/save-local') {
      return saveLocal(request,source,bucket,async saved => {
        const next = await snapshot(saved,bucket);
        const state = await studio(new Request(origin+'/studio/api/state?canonical=1'),bindings(next.source));
        if (!state.ok) throw Error('Could not read the saved Studio state.');
        active = next;
        return state;
      });
    }
    if (editor) {
      const response = await studio(request,bindings(source));
      // Cloud recovery is unavailable in this private, loopback-only adapter.
      if (response.status === 409) return Response.json({
        error:'This tab is out of date. Copy unsaved edits before reloading Studio to review the newer version.'
      },{status:409});
      return response;
    }
    if (pathname === '/favicon.ico') return new Response(null,{status:204});
    const name = assets.get(pathname.slice(1));
    if (name) {
      const asset = source.assets[name];
      return rangedObject(request,bucket,asset.key,asset.type,true);
    }
    const rel = pathname.slice(1);
    const page = rel === '' || rel.endsWith('/') ? rel+'index.html' :
      rel.endsWith('.html') ? rel : rel+'/index.html';
    if (Object.hasOwn(pages,page)) return new Response(pages[page],{
      headers:{'Content-Type':'text/html; charset=utf-8',
        'Content-Security-Policy':"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; media-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'none'"}
    });
    return new Response('Page not found.',{status:404});
  }
  const server = createServer(async(req,res)=>{
    try {
      const response = await route(req);
      res.writeHead(response.status,{...Object.fromEntries(response.headers),
        'cache-control':'private, no-store', 'x-content-type-options':'nosniff', 'referrer-policy':'no-referrer'});
      if (response.body && req.method !== 'HEAD') for await (const chunk of response.body) res.write(chunk);
      res.end();
    } catch {
      if (!res.headersSent) res.writeHead(400);
      res.end('Local request failed.');
    }
  });
  await new Promise((resolve,reject)=>{
    server.once('error',reject);
    server.listen(port,'127.0.0.1',resolve);
  });
  const origin = 'http://127.0.0.1:'+server.address().port;
  console.log('Portfolio  '+origin+'/\nStudio     '+origin+'/studio\nChoose Save locally to keep edits. Restart after external file changes.');
  return {server,origin};
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await startPreview();
