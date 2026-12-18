import test from 'node:test';
import assert from 'node:assert/strict';
import {previewAssets,uploadAssets} from '../workers/portfolio-storage.mjs';

const hash='a'.repeat(64),src='assets/web/import-'+hash+'.jpg';
const path='projects/example/'+src;
const source={assets:{},files:{}};
const upload={key:'draft-media/example/'+hash+'.jpg',size:2400,customMetadata:{path,sha256:hash,type:'image/jpeg'}};

test('copy previews avoid inventory scans and resolve only referenced imports',async()=>{
  let reads=0;
  const env={PORTFOLIO_DATA:{head:async key=>{reads++;assert.equal(key,upload.key);return upload}}};
  assert.equal(await previewAssets(env,source,{opening:{}}),source);
  assert.equal(reads,0);
  const data={opening:{},projects:[{slug:'example',gallery:[{src}],photoPlacements:{one:{src}}}]};
  const next=await previewAssets(env,source,data);
  assert.equal(next.assets[path].key,upload.key);
  assert.equal(reads,1);
  assert.equal(await previewAssets(env,next,data),next);
  assert.equal(reads,1);
  assert.deepEqual(source.assets,{});
  env.PORTFOLIO_DATA.head=async()=>({...upload,size:0});
  await assert.rejects(previewAssets(env,source,data),/metadata/);
});

test('unrelated malformed uploads are skipped and incomplete inventories fail promptly',async()=>{
  const env={PORTFOLIO_DATA:{list:async()=>({objects:[upload,{...upload,size:0}]})}};
  const result=await uploadAssets(env,source);
  assert.equal(result.assets[path].size,2400);
  env.PORTFOLIO_DATA.list=async()=>({objects:[],truncated:true});
  await assert.rejects(uploadAssets(env,source),/incomplete/);
});
