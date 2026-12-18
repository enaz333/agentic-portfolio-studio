import {readFile, readdir, lstat, mkdir, mkdtemp, writeFile, rename, rm} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {sourceTextPath, sourceAssetPath, digest, validateCloudMedia} from '../sites/personal/src/portfolio/lib/source.mjs';
import {renderWebsite} from '../sites/personal/src/portfolio/lib/render.mjs';
import {model, validateModel, safePath} from '../sites/personal/src/portfolio/lib/model.mjs';

export const root = path.resolve(import.meta.dirname, '..');
export const portfolioRoot = path.join(root, 'sites/personal/src/portfolio');
const output = path.join(root, 'dist');

export const transaction = path.join(root,'.portfolio-save-local');

async function checkForSave() {
  const pending = await lstat(transaction).catch(error => {
    if (error.code !== 'ENOENT') throw error;
  });
  if (pending) throw Error('Local save in progress. If this persists, preserve .portfolio-save-local/ and compare its backups before continuing.');
}

export async function loadLocal({duringSave=false}={}) {
  if (!duringSave) await checkForSave();
  const files = {}, assets = {}, entries = [];
  async function walk(dir) {
    for (const entry of await readdir(dir, {withFileTypes:true})) {
      const full = path.join(dir, entry.name);
      const rel = path.relative(portfolioRoot, full).split(path.sep).join('/');
      if (entry.isSymbolicLink()) throw Error('Remove the link in portfolio source: ' + rel);
      if (entry.isDirectory()) {
        await walk(full);
        continue;
      }
      if (!entry.isFile() || (!sourceTextPath(rel) && !sourceAssetPath(rel))) continue;
      if (!safePath(rel) || /(^|\/)(private|originals|uploads|previews)(\/|$)/i.test(rel))
        throw Error('Use only prepared public files in the portfolio: ' + rel);
      const bytes = await readFile(full);
      const sha256 = await digest(bytes);
      entries.push([rel, sha256]);
      if (sourceTextPath(rel)) files[rel] = bytes.toString('utf8');
      else assets[rel] = {
        path:rel, size:bytes.length, sha256,
        url:'/' + rel.replace(/^projects\//, '').replace(/^site\/homepage\//, 'shared/homepage/')
      };
    }
  }
  for (const folder of ['sites','sites/personal','sites/personal/src','sites/personal/src/portfolio']) {
    if (!(await lstat(path.join(root,folder))).isDirectory()) throw Error('Expected a source directory: ' + folder);
  }
  await walk(portfolioRoot);
  const media = JSON.parse(files['media.json']);
  for (const [name, asset] of Object.entries(media)) {
    validateCloudMedia(name, asset);
    throw Error('This local build needs prepared files on disk. Cloud media is disabled: ' + name);
  }
  const revision = await digest(JSON.stringify(entries.sort()));
  const source = {files, assets, revision, commit:revision.slice(0,40)};
  if (!duringSave) await checkForSave();
  validateModel(model(source),source);
  return source;
}

// Collect media through the renderer. An unselected file or a draft cannot add
// files to the public tree just by existing inside an assets directory.
export function publicFiles(source,{preview=false}={}) {
  const assets = new Map();
  const pages = renderWebsite(source, model(source), {preview,media(name) {
    const item = source.assets[name];
    if (!item || item.key || !sourceAssetPath(name)) throw Error('Missing local web media: ' + name);
    assets.set(item.url.slice(1), name);
    return item.url;
  }});
  return {pages, assets};
}

export async function build() {
  const source = await loadLocal();
  const {pages, assets} = publicFiles(source);
  const stage = await mkdtemp(path.join(root, '.portfolio-build-'));
  async function emit(rel, content) {
    if (!safePath(rel)) throw Error('Invalid output path.');
    const dest = path.join(stage, rel);
    await mkdir(path.dirname(dest), {recursive:true});
    await writeFile(dest, content, {flag:'wx'});
  }
  try {
    for (const [rel, html] of Object.entries(pages)) await emit(rel, html);
    // Pages treats unknown routes as a single-page app unless this file exists.
    await emit('404.html', `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Page not found</title><style>body{margin:10vw 7vw;background:#f7faf9;color:#12363a;font:1.125rem/1.55 system-ui}a{color:inherit}</style>
<main><h1>Page not found</h1><a href="/">Return to portfolio</a></main></html>`);

    for (const [rel, name] of assets) await emit(rel, await readFile(path.join(portfolioRoot,name)));
    if ((await loadLocal()).revision !== source.revision)
      throw Error('The files changed during the build. Finish editing, then build again.');
    const old = await lstat(output).catch(e => {
      if (e.code !== 'ENOENT') throw e;
    });
    if (old && !old.isDirectory()) throw Error('Expected a generated dist directory, not a file or link.');
    if (old) await rm(output, {recursive:true});
    await rename(stage, output);
  } finally {
    await rm(stage, {recursive:true, force:true});
  }
  console.log(`Built ${Object.keys(pages).length} public page(s) and ${assets.size} asset(s) in dist/.`);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await build();
