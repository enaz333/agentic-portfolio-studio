import {MAX_VIDEO_BYTES,MAX_POSTER_BYTES} from './video.mjs';
import {json,model,validateModel,safePath} from './model.mjs';
export const prefix='sites/personal/src/portfolio/';
// Optional remote adapter. No ambient process settings, credentials or repository defaults.
export function remoteConfig(env) {
  const {PORTFOLIO_REPOSITORY:repository, PORTFOLIO_ORIGIN:origin} = env;
  if (env.PORTFOLIO_STUDIO_ENABLED !== 'true' || env.PORTFOLIO_LOCAL_SOURCE ||
      !env.PORTFOLIO_GITHUB_TOKEN || !/^[A-Za-z0-9][A-Za-z0-9-]*\/[A-Za-z0-9_-][A-Za-z0-9_.-]*$/.test(repository ?? '') ||
      !origin?.startsWith('https://') || new URL(origin).origin !== origin)
    throw Error('Remote Studio requires explicit configuration.');
  const [owner,name] = repository.split('/');
  return {repository,owner,name,origin};
}
const sourceSchemaVersion=3;
export function sourceTextPath(p) {
  return p==='design-system/components/inline-text.mjs' || /^(?:site\/site-config\.json|site\/homepage\/(?:opening\.(?:json|html|css|js)|tuning\.css|work-heading\.html|footer\.html)|design-system\/(?:styles\/[^/]+\.css|components\/[^/]+\.js)|projects\/[a-z0-9-]+\/(?:project\.json|content\/[^/]+\.(?:html|css|json))|templates\/new-project\/(?:project\.json|editorial\.html|blocks\.json)|media\.json)$/.test(p);
}
export function sourceAssetPath(p) {return safePath(p)&&/^(?:projects\/[a-z0-9-]+\/assets\/web\/|site\/homepage\/assets\/)/.test(p)&&/\.(?:jpg|jpeg|png|webp|gif|avif|svg|mp4)$/.test(p);}
export const publicMediaURL = a => '/portfolio-media/'+a.sha256+(a.type==='image/jpeg'?'.jpg':a.type==='video/mp4'?'.mp4':'.bin');
export const mediaType = path => ({jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',svg:'image/svg+xml',webp:'image/webp',gif:'image/gif',avif:'image/avif',mp4:'video/mp4'})[path.split('.').at(-1)]??'application/octet-stream';
export function validateCloudMedia(path,a) {
  if(!a||Object.keys(a).some(k=>!['key','sha256','size','type'].includes(k))||!Number.isSafeInteger(a.size)||a.size<1||a.size>100*1024*1024||!/^[a-f0-9]{64}$/.test(a.sha256))throw Error('Invalid cloud media metadata.');
  const match=/^projects\/([a-z0-9-]+)\/assets\/web\/import-([a-f0-9]{64})\.jpg$/.exec(path);
  if(match&&a.sha256===match[2]&&a.key===`draft-media/${match[1]}/${match[2]}.jpg`&&a.type==='image/jpeg'&&a.size<=10*1024*1024)return;
  const opening=/^site\/homepage\/assets\/import-([a-f0-9]{64})\.(mp4|jpg)$/.exec(path);
  if(opening&&a.sha256===opening[1]&&a.key===`${opening[2]==='mp4'?'draft-video':'draft-posters'}/${opening[1]}.${opening[2]}`&&a.type===(opening[2]==='mp4'?'video/mp4':'image/jpeg')&&a.size<=(opening[2]==='mp4'?MAX_VIDEO_BYTES:MAX_POSTER_BYTES))return;
  // Other namespaces include drafts, recovery files, originals and PDFs and can never become public media.
  throw Error('Cloud media must reference an approved web derivative namespace.');
}
// A filename mentioned in a caption is not an authorization to release media.
export function selectedUpload(m,path) {
  if(path==='site/homepage/'+m.opening.video||path==='site/homepage/'+m.opening.poster)return true;
  const project=m.projects.find(c=>path.startsWith('projects/'+c.slug+'/'));
  if(!project||project.hidden||project.status!=='ready')return false;
  const rel=path.slice(('projects/'+project.slug+'/').length);
  const selected=image=>image.src===rel||image.mobileSrc===rel;
  return project.gallery.some(selected)||Object.values(project.photoPlacements??{}).some(selected)||
    Object.values(project.editorialEdits??{}).some(v=>v.image?.src===rel);
}
export async function digest(bytes) {return [...new Uint8Array(await crypto.subtle.digest('SHA-256',typeof bytes==='string'?new TextEncoder().encode(bytes):bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');}
export async function github(env,path,method='GET',body) {
  const {repository}=remoteConfig(env);
  const response=await fetch('https://api.github.com/repos/'+repository+path,{method,redirect:'manual',headers:{Authorization:'Bearer '+env.PORTFOLIO_GITHUB_TOKEN,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'Portfolio-Studio','Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});
  if(!response.ok)throw Error(`GitHub request failed (${response.status}). Check the server connection and repository permissions.`);
  return response.status===204?null:response.json();
}
export async function head(env) {return (await github(env,'/git/ref/heads/main')).object.sha;}
async function textBlobs(env,entries) {
  const files={};
  // Bounded GraphQL batches avoid one external request per canonical file.
  for(let start=0;start<entries.length;start+=80) {
    const batch=entries.slice(start,start+80);
    const fields=batch.map((x,i)=>`f${i}:object(oid:${JSON.stringify(x.sha)}){... on Blob{oid byteSize isBinary isTruncated text}}`).join(' ');
    const {owner,name}=remoteConfig(env);
    const query=`query{repository(owner:${JSON.stringify(owner)},name:${JSON.stringify(name)}){${fields}}}`;
    const response=await fetch('https://api.github.com/graphql',{method:'POST',redirect:'manual',headers:{Authorization:'Bearer '+env.PORTFOLIO_GITHUB_TOKEN,Accept:'application/vnd.github+json','User-Agent':'Portfolio-Studio','Content-Type':'application/json'},body:JSON.stringify({query})});
    if(!response.ok)throw Error(`GitHub source batch failed (${response.status}). Check the server connection.`);
    const result=await response.json();
    if(result.errors?.length||!result.data?.repository)throw Error('GitHub source batch could not be read completely.');
    for(const [i,x]of batch.entries()) {
      const blob=result.data.repository['f'+i];
      if(!blob||blob.oid!==x.sha||blob.byteSize!==x.size||blob.isBinary||blob.isTruncated||typeof blob.text!=='string'||new TextEncoder().encode(blob.text).length!==x.size)throw Error('GitHub source blob was missing, truncated or changed.');
      files[x.path]=blob.text;
    }
  }
  return files;
}
// A media URL can reuse an already validated snapshot, never trigger a GitHub
// lookup of an arbitrary client-supplied ref.
export async function cachedSource(env,commit) {
  if(!/^[a-f0-9]{40}$/.test(commit??''))return;
  const cached=await env.PORTFOLIO_DATA?.get('source-cache/'+commit+'.json');
  if(!cached)return;
  const source=await cached.json();
  // Older Workers can cache a new commit before its new source types are deployed.
  if(source.schemaVersion===sourceSchemaVersion&&source.commit===commit)return source;
}
export async function loadSource(env,commit=undefined) {
  if(env.PORTFOLIO_LOCAL_SOURCE){
    if(commit && commit!==env.PORTFOLIO_LOCAL_SOURCE.commit)throw Error('Source changed. Reload Studio to read the current files.');
    return env.PORTFOLIO_LOCAL_SOURCE;
  }
  remoteConfig(env);
  commit??=await head(env);
  if(!/^[a-f0-9]{40}$/.test(commit))throw Error('Invalid source revision.');
  const cached=await cachedSource(env,commit);
  if(cached)return cached;
  const tree=await github(env,'/git/trees/'+commit+'?recursive=1');
  if(tree.truncated)throw Error('GitHub source inventory is incomplete.');
  const assets={},entries=tree.tree.filter(x=>x.type==='blob'&&x.mode==='100644'&&x.path.startsWith(prefix)).map(x=>({...x,path:x.path.slice(prefix.length)}));
  const textEntries=entries.filter(x=>sourceTextPath(x.path));
  if(textEntries.length>300||textEntries.some(x=>x.size>1024*1024)||textEntries.reduce((n,x)=>n+x.size,0)>8*1024*1024)throw Error('Portfolio source exceeds safe limits.');
  const files=await textBlobs(env,textEntries);
  for(const x of entries.filter(x=>sourceAssetPath(x.path)))assets[x.path]={blob:x.sha,size:x.size,path:x.path,url:'/'+x.path.replace(/^projects\//,'').replace(/^site\/homepage\//,'shared/homepage/')};
  const media=JSON.parse(files['media.json']??'{}');
  for(const [path,a] of Object.entries(media)) {validateCloudMedia(path,a);assets[path]={...a,url:publicMediaURL(a)};}
  const revision=await digest(JSON.stringify(entries.filter(x=>sourceTextPath(x.path)||sourceAssetPath(x.path)||x.path.startsWith('lib/')).map(x=>[x.path,x.sha]).sort()));
  const source={files,assets,revision,commit,schemaVersion:sourceSchemaVersion};validateModel(model(source),source);
  await env.PORTFOLIO_DATA?.put('source-cache/'+commit+'.json',json(source),{httpMetadata:{contentType:'application/json'}});
  return source;
}
export async function sourceAsset(env,source,path,headers=undefined) {
  const a=Object.hasOwn(source.assets,path)&&source.assets[path];if(!a)throw Error('Unknown approved media.');
  if(a.key) {const object=await env.PORTFOLIO_DATA.get(a.key);if(!object||!('body' in object))throw Error('Cloud media is not available.');return new Response(object.body,{headers:{'Content-Type':a.type}});}
  const {repository}=remoteConfig(env);
  if(!sourceAssetPath(path)||!/^[a-f0-9]{40}$/.test(source.commit))throw Error('Invalid asset path or revision.');
  const response=await fetch(`https://raw.githubusercontent.com/${repository}/${source.commit}/${prefix}${path}`,{redirect:'manual',headers});
  if(!response.ok)throw Error('Approved source media could not be retrieved.');
  const responseHeaders=new Headers(response.headers);responseHeaders.set('Content-Type',mediaType(path));responseHeaders.set('X-Content-Type-Options','nosniff');return new Response(response.body,{status:response.status,headers:responseHeaders});
}
