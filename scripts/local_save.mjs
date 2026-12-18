// Imported only by the loopback server. The client supplies a Studio model,
// never a file list, path to write, source fragment or binary attachment.
import path from 'node:path';
import {isDeepStrictEqual as equal} from 'node:util';
import {mkdirSync, lstatSync, readFileSync, renameSync, writeFileSync, rmSync, unlinkSync} from 'node:fs';
import {readJSON} from '../workers/portfolio-request.mjs';
import {sanitizeJPEG, uploadAssets} from '../workers/portfolio-storage.mjs';
import {digest} from '../sites/personal/src/portfolio/lib/source.mjs';
import {assert, editable, merge, model, changedFiles} from '../sites/personal/src/portfolio/lib/model.mjs';
import {renderer} from '../sites/personal/src/portfolio/lib/render.mjs';
import {loadLocal, publicFiles, root, portfolioRoot, transaction} from './build_portfolio.mjs';

const stale = () => Object.assign(Error('The files changed. Keep this tab open, copy your edits, then restart the server and reopen Studio to review the newer version.'),{status:409});
const problem = (status,error) => Response.json({error},{status});

// Reject changes to engineering fields even though the shared merge would
// otherwise ignore a changed route, template, PDF setting or unknown field.
function restrict(value, keys, original={}) {
  assert(value && typeof value==='object' && !Array.isArray(value),'Invalid settings.');
  for (const key of new Set([...Object.keys(value),...Object.keys(original)])) {
    if (!keys.includes(key)) assert(equal(value[key],original[key]),'Only Studio controls can be saved here.');
  }
}

function validateFields(data, before) {
  restrict(data,['revision','sourceCommit','order','layout','projects','opening']);
  restrict(data.layout,['expandedContentGap']);
  assert(Number.isFinite(data.layout.expandedContentGap),'Invalid content spacing.');
  for (const p of data.projects) {
    const original=before.projects.find(c=>c.slug===p.slug);
    assert(original,'Unknown project.');
    restrict(p,editable,original);
    for (const image of [...p.gallery,...Object.values(p.photoPlacements??{})]) {
      for (const key of ['src','mobileSrc','thumbSrc','position']) {
        if (key in image) assert(typeof image[key]==='string','Invalid gallery setting.');
      }
    }
    for (const [key,color] of Object.entries(p.palette))
      assert(key==='custom'||typeof color==='string','Invalid project color.');
  }
  const o=data.opening;
  assert(o.video===before.opening.video && o.poster===before.opening.poster,
    'Video imports are preview-only. Restore the saved video before saving your other edits.');
  restrict(o,['profile','title','paragraphs','credentials','bioPosition','philosophy','tuning','elementLayout'],before.opening);
  restrict(o.philosophy,['title','intro','steps','bridge','alt'],before.opening.philosophy);
  for (const step of o.philosophy.steps) restrict(step,['label','text']);
  for (const column of o.credentials) for (const group of column) {
    restrict(group,['heading','items']);
    for (const item of group.items) restrict(item,['text','url']);
  }
}

// Derive the complete write set from approved fields. Only the selected,
// hashed web copies can cross from the temporary bucket to project storage.
async function planSave(data, disk, bucket) {
  const before=model(disk);
  validateFields(data,before);
  const available=await uploadAssets({PORTFOLIO_DATA:bucket},disk);
  const m=merge(available,data);
  if (before.site.expandedContentGap===undefined && m.site.expandedContentGap===32)
    delete m.site.expandedContentGap;
  const next={files:{...disk.files},assets:{...disk.assets}};
  const writes=[];
  for (const project of m.projects) {
    const images=[...project.gallery,...Object.values(project.photoPlacements??{}),
      ...Object.values(project.editorialEdits??{}).map(edit=>edit.image).filter(Boolean)];
    for (const image of images) for (const field of ['src','mobileSrc','thumbSrc']) {
      const rel=image[field];
      if (!rel) continue;
      const name='projects/'+project.slug+'/'+rel;
      if (Object.hasOwn(next.assets,name)) continue;
      const upload=available.assets[name];
      assert(upload?.type==='image/jpeg' && rel==='assets/web/import-'+upload.sha256+'.jpg' &&
        upload.key==='draft-media/'+project.slug+'/'+upload.sha256+'.jpg','Select a prepared project image.');
      const {bytes}=await bucket.get(upload.key);
      assert(await digest(bytes)===upload.sha256 && Buffer.from(sanitizeJPEG(bytes)).equals(bytes),
        'The prepared JPEG changed. Import it again.');
      next.assets[name]={url:'/'+project.slug+'/'+rel,sha256:upload.sha256};
      writes.push({name,bytes});
    }
  }
  for (const [name,text] of Object.entries(changedFiles(m,disk))) {
    assert(Object.hasOwn(disk.files,name),'Cannot add source files here.');
    const prior=disk.files[name];
    if (equal(JSON.parse(prior),JSON.parse(text))) continue; // Keep unrelated formatting intact.
    next.files[name]=text;
    writes.push({name,bytes:Buffer.from(text),previous:Buffer.from(prior)});
  }
  publicFiles(next);
  renderer(next).home(m,{includeDrafts:true});
  return {writes,next};
}

// Recheck every parent immediately before replacement. Never follow a link
// or replace a shared file. Only a new web derivative may need directories.
function target({name,previous}) {
  const file=path.join(portfolioRoot,name);
  let dir=root;
  for (const part of path.relative(root,path.dirname(file)).split(path.sep)) {
    dir=path.join(dir,part);
    if (!previous && ['assets','web'].includes(part) && !lstatSync(dir,{throwIfNoEntry:false})) mkdirSync(dir);
    if (!lstatSync(dir).isDirectory()) throw stale();
  }
  const info=lstatSync(file,{throwIfNoEntry:false});
  if (info && (!info.isFile() || info.nlink!==1)) throw stale();
  return {file,exists:!!info};
}

// Stage all changes and flush the original bytes before the first rename.
// Keep backups if an interruption or a competing edit prevents safe rollback.
async function install({writes,next}, refresh) {
  const applied=[];
  for (const w of writes) {
    w.stage=path.join(transaction,'next',w.name);
    w.backup=path.join(transaction,'before',w.name);
    for (const [file,bytes] of [[w.stage,w.bytes],[w.backup,w.previous]]) if (bytes) {
      mkdirSync(path.dirname(file),{recursive:true});
      writeFileSync(file,bytes,{flag:'wx',mode:0o600,flush:true});
    }
  }
  try {
    for (const w of writes) {
      const {file,exists}=target(w);
      if (w.previous ? !exists || !readFileSync(file).equals(w.previous) : exists) throw stale();
      renameSync(w.stage,file);
      applied.push(w);
    }
    const saved=await loadLocal({duringSave:true});
    if (!equal(saved.files,next.files) || Object.keys(saved.assets).length!==Object.keys(next.assets).length ||
      Object.entries(next.assets).some(([k,a])=>a.sha256!==saved.assets[k]?.sha256)) throw stale();
    return await refresh(saved);
  } catch (error) {
    let incomplete=false;
    for (const w of applied.reverse()) {
      try {
        const {file,exists}=target(w);
        if (!exists || !readFileSync(file).equals(w.bytes)) throw stale();
        if (w.previous) renameSync(w.backup,file);
        else unlinkSync(file);
      } catch { incomplete=true; }
    }
    if (incomplete) throw Object.assign(Error('Save interrupted. Keep this tab open and review .portfolio-save-local/before/ with your files before continuing.'),{preserve:true});
    throw error;
  }
}

export async function saveLocal(request, current, bucket, refresh) {
  if (request.headers.get('X-Portfolio-Canonical')!=='1' ||
      request.headers.get('Content-Type')?.split(';')[0]!=='application/json')
    return problem(403,'Save from the local Studio tab.');
  let data;
  try { data=await readJSON(request); }
  catch (e) { return problem(e.status??400,'Invalid or oversized Studio data.'); }
  if (data?.revision!==current.revision+':canonical' || data.sourceCommit!==current.commit)
    return problem(409,'A newer version was saved. Copy your unsaved edits before reloading Studio to review it.');

  // A single directory lock also serializes independent local preview processes.
  try { mkdirSync(transaction,{mode:0o700}); }
  catch (e) {
    return e.code==='EEXIST' ? problem(409,'A save is in progress. If this persists, inspect .portfolio-save-local/ for an interrupted save.')
      : problem(500,'Cannot write to the project folder. Check permissions and free space.');
  }
  let preserve=false;
  try {
    let disk;
    try { disk=await loadLocal({duringSave:true}); } catch { throw stale(); }
    if (disk.revision!==current.revision) throw stale();
    let plan;
    try { plan=await planSave(data,disk,bucket); }
    catch (e) { return problem(400,e instanceof TypeError ? 'Invalid Studio settings. Review the fields and try again.' : e.message); }
    return await install(plan,refresh);
  } catch (e) {
    preserve=e.preserve;
    return problem(e.status??500, preserve || e.status===409 ? e.message :
      'Save failed. Check permissions and free space. Your previous files are unchanged.');
  } finally {
    if (!preserve) rmSync(transaction,{recursive:true,force:true});
  }
}
