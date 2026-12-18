import test from 'node:test';
import assert from 'node:assert/strict';
import {request} from 'node:http';
import {loadLocal, publicFiles} from '../scripts/build_portfolio.mjs';
import {startPreview} from '../scripts/preview_portfolio.mjs';
import {eligible, contentSinceLive, mergeValidatedContent} from '../scripts/studio_auto_publish.mjs';
import {model, validateModel, validSlug} from '../sites/personal/src/portfolio/lib/model.mjs';
import {renderer} from '../sites/personal/src/portfolio/lib/render.mjs';
import {prefix, remoteConfig, selectedUpload, validateCloudMedia} from '../sites/personal/src/portfolio/lib/source.mjs';
import {publicRegistry} from '../sites/personal/src/portfolio/lib/visual.mjs';
import {cleanupStorage} from '../workers/portfolio-retention.mjs';
import studio from '../workers/portfolio-studio.mjs';

const source = await loadLocal();
const projectPath = 'projects/untitled/project.json';
const openingPath = 'site/homepage/opening.json';
const configPath = 'site/site-config.json';
function blank() {
  // Use the scaffold so tests still work after the recipient replaces the first draft.
  const files = Object.fromEntries(Object.entries(source.files).filter(([p])=>!p.startsWith('projects/')));
  files[projectPath] = files['templates/new-project/project.json'];
  files['projects/untitled/content/blocks.json'] = files['templates/new-project/blocks.json'];
  files[configPath] = JSON.stringify({title:'Portfolio',projectOrder:['untitled']});
  files[openingPath] = JSON.stringify({title:'',paragraphs:[''],credentials:[[],[]],video:'',poster:'',
    philosophy:{title:'',intro:'',bridge:'',photo:'',alt:'',steps:Array(4).fill({label:'',text:''})}});
  return {files,assets:{}};
}

test('empty draft stays off the public site and opens in Studio',()=>{
  const s = blank(), m = model(s);
  const p = m.projects[0];
  assert.equal(p.title,'Untitled project');
  assert.equal(p.status,'draft');
  for (const field of ['metadata','gallery','highlights']) assert.deepEqual(p[field],[]);
  assert.deepEqual(JSON.parse(s.files['projects/untitled/content/blocks.json']),[]);
  const {pages, assets} = publicFiles(s);
  assert.deepEqual(Object.keys(pages),['index.html']);
  assert.equal(assets.size,0);
  assert.doesNotMatch(pages['index.html'], /Untitled project|og:image|<video\b|<img\b|<portfolio-card\b/);
  assert.match(renderer(s).home(m,{includeDrafts:true}),/Untitled project/);
  assert.match(renderer(s).standalone(p),/Untitled project/);
  for (const slug of ['studio','assets','shared','portfolio-media','__studio','../']) assert.ok(!validSlug(slug));
});

test('opening assets are optional, validated and paired',()=>{
  const s = blank(), m = model(s);
  validateModel(m,s);
  m.opening.video = 'assets/clip.mp4';
  assert.throws(()=>validateModel(m,s));
  m.opening.poster = 'assets/cover.jpg';
  assert.throws(()=>validateModel(m,s));
  for (const name of ['clip.mp4','cover.jpg']) s.assets['site/homepage/assets/'+name] = {url:'/shared/homepage/assets/'+name};
  validateModel(m,s);
  assert.match(renderer(s).home(m),/shared\/homepage\/assets\/clip.mp4/);
  m.opening.philosophy.photo = 'assets/missing.jpg';
  assert.throws(()=>validateModel(m,s));
});

test('project ordering, readiness, public asset selection and hiding',()=>{
  const s = blank(), p = model(s).projects[0];
  const q = {...p,slug:'second',route:'/second',title:'Second'};
  const file = 'projects/second/project.json';
  s.files[file] = JSON.stringify(q);
  s.files['projects/second/content/blocks.json'] = JSON.stringify([{blocks:[{type:'text',heading:'Story',paragraphs:['Testing']}]}]);
  s.files[configPath] = JSON.stringify({title:'Portfolio',projectOrder:['second','untitled']});
  assert.deepEqual(validateModel(model(s),s).projects.map(x=>x.slug),['second','untitled']);
  assert.deepEqual(Object.keys(publicFiles(s).pages),['index.html']);
  q.status = 'ready';
  s.files[file] = JSON.stringify(q);
  assert.throws(()=>publicFiles(s));
  q.description = 'Description';
  q.highlights = Array.from({length:3},(_,i)=>({title:String(i),text:String(i)}));
  q.gallery = [{src:'assets/web/one.png',alt:'Test',caption:'Caption'}];
  s.files[file] = JSON.stringify(q);
  assert.throws(()=>publicFiles(s));
  s.assets['projects/second/assets/web/one.png'] = {url:'/second/assets/web/one.png'};
  s.assets['projects/untitled/assets/web/other.png'] = {url:'/untitled/assets/web/other.png'};
  const {pages,assets} = publicFiles(s);
  assert.deepEqual([...assets.keys()],['second/assets/web/one.png']);
  assert.match(pages['index.html'],/Second/);
  assert.match(pages['second/index.html'],/Testing/);
  assert.doesNotMatch(pages['index.html'],/Untitled project/);
  q.hidden = true;
  s.files[file] = JSON.stringify(q);
  assert.deepEqual(Object.keys(publicFiles(s).pages),['index.html']);
  assert.equal(publicFiles(s).assets.size,0);
});

test('chapter order and text overrides respect stable source keys',()=>{
  const s = blank(), p = model(s).projects[0];
  const html = '<details data-chapter-id="a"><summary>A</summary><p data-studio-key="v-note">First</p></details><details data-chapter-id="b"><summary>B</summary><p>Second</p></details>';
  s.files['projects/untitled/content/editorial.html'] = html;
  p.editorialMode = 'html';
  p.chapters = [{id:'b',title:'B'},{id:'a',title:'A'},{id:'gallery',title:'Gallery'}];
  const key = 'v-note-t0';
  p.editorialEdits = {[key]:{base:publicRegistry(html)[key].base,text:'Revised'}};
  s.files[projectPath] = JSON.stringify(p);
  validateModel(model(s),s);
  assert.match(renderer(s).editorial(p),/Second[\s\S]*Revised/);
  p.editorialEdits[key].base = 'stale';
  s.files[projectPath] = JSON.stringify(p);
  assert.throws(()=>validateModel(model(s),s));
});

test('optional cloud adapters fail closed and enforce content boundaries',async()=>{
  const local = {PORTFOLIO_LOCAL_SOURCE:blank(),PORTFOLIO_ORIGIN:'http://127.0.0.1'};
  assert.equal((await studio(new Request(local.PORTFOLIO_ORIGIN+'/studio'),local)).status,403);
  assert.throws(()=>remoteConfig({}));
  await assert.rejects(()=>mergeValidatedContent({},1));
  await assert.rejects(()=>cleanupStorage(local,{approveInitial:true}));
  const s = blank(), edited = structuredClone(s);
  edited.files[projectPath] = JSON.stringify({...model(s).projects[0],title:'Revision'});
  assert.ok(eligible(s,edited,[prefix+projectPath]));
  assert.throws(()=>eligible(s,edited,[prefix+'lib/render.mjs']));
  assert.throws(()=>contentSinceLive(['package.json']));
  const hash = 'a'.repeat(64), name = 'projects/untitled/assets/web/import-'+hash+'.jpg';
  assert.throws(()=>validateCloudMedia(name,{type:'image/jpeg',size:4,sha256:hash,key:'private/originals/'+hash}));
  assert.equal(selectedUpload(model(s),name),false);
});

test('loopback only, temporary previews and no local publishing',async t=>{
  const {server,origin} = await startPreview(0);
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const get = route => fetch(origin+route);
  const post = (route,payload,from=origin) => fetch(origin+'/studio/api/'+route,{
    method:'POST',headers:{Origin:from,'X-Portfolio-Studio':'1','Content-Type':'application/json'},body:JSON.stringify(payload)
  });
  assert.equal(server.address().address,'127.0.0.1');
  const wrongHost = await new Promise((resolve,reject)=>{
    request(origin,{headers:{Host:'invalid'}},r=>{r.resume();resolve(r.statusCode)}).on('error',reject).end();
  });
  assert.equal(wrongHost,403);
  for (const path of ['/__studio/index.html','/.git/config','/package.json','/media.json','/private/originals/x','/scripts/preview_portfolio.mjs'])
    assert.equal((await get(path)).status,404);
  assert.equal((await get('/studio')).status,200);
  const state = await (await get('/studio/api/state?canonical=1')).json();
  assert.equal(state.local,true);
  assert.equal(state.pdfEnabled,false);
  assert.equal((await post('preview',state,'null')).status,403);
  assert.equal((await post('preview',{...state,revision:'stale'})).status,409);
  for (const path of ['publish','deploy','save','new','storage/cleanup','print','export','reconcile','canonical'])
    assert.equal((await post(path,state)).status,403);
  for (const path of ['storage','deployment','history']) assert.equal((await get('/studio/api/'+path)).status,403);
  for (const p of state.projects.filter(p=>p.status!=='ready'||p.hidden)) assert.equal((await get(p.route)).status,404);
  if (!state.projects.length) return;
  const first = state.projects[0], title = first.title;
  first.title = 'Temporary test edit';
  first.titleLines = [];
  const response = await post('preview',{...state,selected:first.slug});
  assert.match((await response.json()).html,/Temporary test edit/);
  assert.equal((await (await get('/studio/api/state')).json()).projects[0].title,title);
  if (source.files[projectPath] === source.files['templates/new-project/project.json'] && state.projects.length===1) {
    const html = await post('download',{...state,scope:'project',selected:first.slug});
    assert.match(await html.text(),/Temporary test edit/);
    const zip = await post('download',{...state,scope:'all'});
    assert.equal(zip.headers.get('Content-Type'),'application/zip');
    assert.match(Buffer.from(await zip.arrayBuffer()).toString(),/Temporary test edit/);
  }
});

test('contact settings are validated and previews never receive a submission endpoint',()=>{
  const s=blank(), opening=JSON.parse(s.files[openingPath]);
  const profile={name:'Sam <Jones>',mode:'form',endpoint:'https://forms.example.com/messages',website:'https://example.com/'};
  const render=preview=>{
    s.files[openingPath]=JSON.stringify({...opening,profile});
    return publicFiles(s,{preview}).pages['index.html'];
  };
  assert.match(render(false),/Sam &lt;Jones&gt;/);
  assert.match(render(false),/data-mode="form"/);
  assert.match(render(true),/data-mode="demo"/);
  assert.doesNotMatch(render(true),/forms\.example/);
  assert.doesNotMatch(renderer(s,{offline:true}).home(model(s)),/forms\.example/);
  assert.doesNotMatch(renderer(s,{studio:true}).home(model(s)),/forms\.example/);
  profile.endpoint='javascript:alert(1)';
  assert.throws(()=>render(false),/HTTPS/);
  profile.endpoint='';
  assert.throws(()=>render(false),/endpoint/);
  profile.mode='email';
  assert.throws(()=>render(false),/email/);
  profile.email='hello@example.com';
  assert.match(render(false),/data-mode="email"/);
  profile.mode='hidden';
  assert.doesNotMatch(render(false),/hello@example|<button class="name-contact"|<details class="project-picker"/);
});

test('menus follow public order and optional highlights preserve legacy visibility',()=>{
  const s=blank(), template=model(s).projects[0];
  const order=['two','untitled','one'];
  s.files[configPath]=JSON.stringify({title:'Portfolio',projectOrder:order});
  for(const slug of ['one','two']){
    const prefix='projects/'+slug+'/';
    s.files[prefix+'project.json']=JSON.stringify({...template,slug,route:'/'+slug,title:slug,status:'ready',
      metadata:[{label:'',text:'An alternate description'}],gallery:[{src:'assets/web/test.png',alt:'Example'}],
      highlights:Array.from({length:3},(_,i)=>({title:'Private '+slug+i,text:'Details'}))});
    s.files[prefix+'content/blocks.json']=JSON.stringify([{blocks:[{type:'text',heading:'Story',paragraphs:['Story']}]}]);
    s.assets[prefix+'assets/web/test.png']={url:'/'+slug+'/assets/web/test.png'};
  }
  const path='projects/one/project.json', project=JSON.parse(s.files[path]);
  const build=()=>{
    s.files[path]=JSON.stringify(project);
    return publicFiles(s).pages;
  };
  const links=page=>[...page.matchAll(/<li><a href="([^"]*#.*?)">/g)].map(match=>match[1]);
  const opening=JSON.parse(s.files[openingPath]);
  opening.profile={name:'Example',siteUrl:'https://portfolio.example/'};
  s.files[openingPath]=JSON.stringify(opening);
  assert.match(build()['index.html'],/property="og:image" content="https:\/\/portfolio.example\/two\/assets\/web\/test.png"/);
  project.highlightsEnabled=false;
  assert.deepEqual(links(build()['index.html']),['#two','#one']);
  assert.deepEqual(links(build()['one/index.html']),['/#two','/#one']);
  assert.doesNotMatch(build()['index.html'],/Private one/);
  project.highlightsEnabled=true;
  assert.match(build()['index.html'],/Private one/);
  assert.doesNotMatch(build()['one/index.html'],/Private one/);
  delete project.highlightsEnabled;
  assert.match(build()['one/index.html'],/Private one/);
  project.highlightsEnabled=true;
  project.highlights=[];
  assert.throws(build,/highlights/);
  project.highlightsEnabled=false;
  project.hidden=true;
  assert.deepEqual(links(build()['index.html']),['#two']);
});
