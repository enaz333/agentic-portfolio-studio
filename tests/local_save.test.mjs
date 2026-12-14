import test from 'node:test';
import assert from 'node:assert/strict';
import {cp,link,mkdir,mkdtemp,readFile,readdir,rm,symlink,unlink,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {root,portfolioRoot} from '../scripts/build_portfolio.mjs';

// Isolate the server in an expendable copy that can resolve the installed
// esbuild dependency. Do not copy the user's projects, opening data or media.
async function fixture(t) {
  const dir=await mkdtemp(path.join(root,'node_modules','.portfolio-save-test-'));
  t.after(()=>rm(dir,{recursive:true,force:true}));
  const base=path.join(dir,'sites/personal/src/portfolio');
  for (const file of ['workers','scripts/preview_portfolio.mjs','scripts/local_save.mjs','scripts/build_portfolio.mjs'])
    await cp(path.join(root,file),path.join(dir,file),{recursive:true});
  for (const folder of ['lib','design-system','templates'])
    await cp(path.join(portfolioRoot,folder),path.join(base,folder),{recursive:true});
  const project=path.join(base,'projects/untitled');
  await mkdir(path.join(project,'content'),{recursive:true});
  await mkdir(path.join(base,'site/homepage'),{recursive:true});
  for (const file of ['opening.html','opening.css','opening.js','tuning.css','work-heading.html','footer.html'])
    await cp(path.join(portfolioRoot,'site/homepage',file),path.join(base,'site/homepage',file));
  const manifest=path.join(project,'project.json'), site=path.join(base,'site/site-config.json');
  const p=JSON.parse(await readFile(path.join(base,'templates/new-project/project.json'),'utf8'));
  await writeFile(manifest,JSON.stringify({...p,editorialMode:'html'}));
  await writeFile(path.join(project,'content/editorial.html'),'<p data-studio-key="v-story">First</p>');
  await writeFile(site,JSON.stringify({title:'Portfolio',projectOrder:['untitled']}));
  await writeFile(path.join(base,'site/homepage/opening.json'),JSON.stringify({
    title:'',paragraphs:[''],credentials:[[],[]],video:'',poster:'',
    philosophy:{title:'',intro:'',bridge:'',alt:'',photo:'',steps:Array(4).fill({label:'',text:''})}
  }));
  await writeFile(path.join(base,'media.json'),'{}');
  const {startPreview}=await import(pathToFileURL(path.join(dir,'scripts/preview_portfolio.mjs')));
  let preview=await startPreview(0);
  const close=()=>new Promise(resolve=>preview.server.close(resolve));
  t.after(close);
  const api=()=>preview.origin+'/studio/api/';
  const get=()=>fetch(api()+'state?canonical=1').then(r=>r.json());
  const post=(route,data,headers={})=>fetch(api()+route,{method:'POST',body:JSON.stringify(data),
    headers:{'Content-Type':'application/json',Origin:preview.origin,'X-Portfolio-Canonical':'1','X-Portfolio-Studio':'1',...headers}});
  function save({revision,sourceCommit,projects,order,opening,layout},headers) {
    return post('save-local',{revision,sourceCommit,projects,order,opening,layout},headers);
  }
  return {dir,site,manifest,project,get,save,post,request:rel=>fetch(preview.origin+rel),
    restart:async()=>{await close();preview=await startPreview(0)}};
}

test('explicit save persists draft text, layout, keyed story and selected web images only',async t=>{
  const f=await fixture(t), old=await f.get(), edit=structuredClone(old), p=edit.projects[0];
  const originalSite=await readFile(f.site,'utf8');
  p.title='Updated title';
  p.cardTuning={mobile:{titleScale:110}};
  edit.opening.title='Welcome';
  const base=edit.editorialRegistry.untitled['v-story-t0'].base;
  p.editorialEdits={'v-story-t0':{base,text:'Updated story'}};
  // Exercise the storage boundary with a tiny JPEG marker stream and metadata.
  async function upload(value) {
    const header=[255,216,255,225,0,6,69,120,105,102,255,192,0,11,8,0,1,0,1,1,1,17,0];
    const scan=[255,218,0,8,1,1,0,0,63,0,value,255,217];
    const web=Buffer.from([...header,...scan]).toString('base64');
    const response=await f.post('import',{revision:edit.revision,slug:p.slug,web,data:btoa('private original')});
    assert.equal(response.status,200);
    return (await response.json()).src;
  }
  const src=await upload(0), ignored=await upload(1);
  p.gallery=[{src,alt:'Test image',caption:'Saved caption'}];
  const response=await f.save(edit);
  assert.equal(response.status,200);
  const saved=await response.json();
  assert.ok(saved.local && saved.canonicalEditing);
  assert.notEqual(saved.revision,old.revision);
  assert.equal((await f.save(old)).status,409);
  assert.equal(await readFile(f.site,'utf8'),originalSite);
  const jpeg=await readFile(path.join(f.project,src));
  assert.ok(!jpeg.includes('Exif') && !jpeg.includes('private original'));
  assert.deepEqual(await readdir(path.join(f.project,'assets/web')),[path.basename(src)]);
  assert.equal((await f.request('/untitled/'+src)).status,404);
  assert.equal((await f.request('/untitled')).status,404);
  assert.doesNotMatch(await (await f.request('/')).text(),/Updated title|Updated story|Saved caption/);
  await f.restart();
  const reopened=await f.get();
  assert.deepEqual(reopened.projects[0],p);
  assert.equal(reopened.opening.title,'Welcome');
  assert.equal(reopened.assets.untitled.includes(ignored),false);
  assert.match(await (await f.request('/studio/view/untitled')).text(),/Updated story/);
  p.status='ready';
  p.description='Description';
  p.highlights=Array.from({length:3},(_,i)=>({title:String(i),text:String(i)}));
  const ready=await f.save({...reopened,projects:[p]});
  assert.equal(ready.status,200);
  assert.equal((await f.request('/untitled/'+src)).status,200);
  assert.match(await (await f.request('/untitled')).text(),/Updated story/);
  p.hidden=true;
  assert.equal((await f.save({...await ready.json(),projects:[p]})).status,200);
  assert.equal((await f.request('/untitled')).status,404);
  assert.equal((await f.request('/untitled/'+src)).status,404);
});

test('local saves reject stale, cross-origin and unsupported updates',async t=>{
  const f=await fixture(t), state=await f.get();
  const before=await readFile(f.manifest,'utf8');
  for (const headers of [{Origin:'null'},{'X-Portfolio-Studio':'0'},{'X-Portfolio-Canonical':'0'},{'Content-Type':'text/plain'}])
    assert.equal((await f.save(state,headers)).status,403);
  for (const change of [
    x=>x.projects[0].route='/other',
    x=>x.projects[0].editorialMode='blocks',
    x=>x.projects[0].status='ready',
    x=>x.projects[0].pdf.include=true,
    x=>x.projects[0].gallery=[{src:'assets/web/../project.json',alt:'Invalid'}],
    x=>x.opening.philosophy.extra='unknown',
    x=>x.opening.video='assets/import.mp4',
    x=>x.layout.expandedContentGap=500
  ]) {
    const edit=structuredClone(state);
    change(edit);
    assert.equal((await f.save(edit)).status,400);
  }
  assert.equal(await readFile(f.manifest,'utf8'),before);
  const versions=await Promise.all(['One','Two'].map(title=>f.save({...state,projects:[{...state.projects[0],title}]})));
  assert.deepEqual(versions.map(r=>r.status).sort(),[200,409]);
  const download=await f.post('download',{...state,scope:'project',selected:'untitled'});
  assert.equal(download.status,409);
  const message=(await download.json()).error;
  assert.match(message,/Copy unsaved edits/);
  assert.doesNotMatch(message,/Recovery/);
  const newer=await f.get();
  const changed=JSON.stringify({...newer.projects[0],title:'External edit'});
  await writeFile(f.manifest,changed);
  assert.equal((await f.save(newer)).status,409);
  assert.equal(await readFile(f.manifest,'utf8'),changed);
});

test('a late write failure rolls back earlier files and allows a safe retry',async t=>{
  const f=await fixture(t), state=await f.get();
  const before=await readFile(f.site,'utf8'), manifest=await readFile(f.manifest,'utf8');
  state.layout.expandedContentGap=24;
  state.projects[0].title='Retry';
  const guard=path.join(f.dir,'shared.json');
  await link(f.manifest,guard);
  assert.equal((await f.save(state)).status,409);
  assert.equal(await readFile(f.site,'utf8'),before);
  assert.equal(await readFile(guard,'utf8'),manifest);
  await unlink(guard);
  if (process.platform!=='win32') {
    await symlink(f.dir,path.join(f.project,'assets'));
    assert.equal((await f.save(state)).status,409);
    await unlink(path.join(f.project,'assets'));
  }
  assert.equal((await f.save(state)).status,200);
  assert.equal((await f.get()).projects[0].title,'Retry');
});

test('a pending save blocks builds and new previews without replacing output or recovery files', async t=>{
  const f=await fixture(t);
  const {build,loadLocal,transaction}=await import(pathToFileURL(path.join(f.dir,'scripts/build_portfolio.mjs')));
  await mkdir(transaction);
  const recovery=path.join(transaction,'before');
  await writeFile(recovery,'saved');
  const dist=path.join(f.dir,'dist');
  await mkdir(dist);
  await writeFile(path.join(dist,'index.html'),'previous');
  await assert.rejects(build(),/preserve .portfolio-save-local/);
  await assert.rejects(loadLocal(),/Local save in progress/);
  assert.equal((await f.save(await f.get())).status,409);
  assert.equal(await readFile(path.join(dist,'index.html'),'utf8'),'previous');
  assert.equal(await readFile(recovery,'utf8'),'saved');
});
