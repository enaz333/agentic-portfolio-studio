import assert from 'node:assert/strict';
import {readdir,readFile,stat} from 'node:fs/promises';
import path from 'node:path';
import {loadLocal, publicFiles, portfolioRoot} from './build_portfolio.mjs';
import {model} from '../sites/personal/src/portfolio/lib/model.mjs';

const source = await loadLocal();
const portfolio = model(source);
const {pages, assets} = publicFiles(source);
for (const project of portfolio.projects) {
  assert.equal(Object.hasOwn(pages, project.slug+'/index.html'), project.status==='ready' && !project.hidden,
    'Check visibility for ' + project.slug);
}
for (const [name,html] of Object.entries(pages)) {
  assert.doesNotMatch(html,/assets\/originals|source-notes\.md|X-Portfolio-Studio|__studio\/|\/studio\/(api|media|recovery)\//,
    'Private content in ' + name);
  for (const [,url] of html.matchAll(/<(?:img|video|source|script)\b[^>]*?\s(?:src|poster)="([^"]*)"/gi)) {
    assert.ok(url.startsWith('/') && assets.has(url.slice(1)), 'Unknown local asset in ' + name + ': ' + url);
  }
}
async function scan(dir) {
  for (const entry of await readdir(dir,{withFileTypes:true})) {
    const file = path.join(dir,entry.name), name = path.relative(portfolioRoot,file);
    assert.ok(!entry.isSymbolicLink(), 'Link in portfolio: '+name);
    assert.doesNotMatch(entry.name,/^(originals|uploads|private|previews|\.studio-history|source-notes\.md|project-notes\.md|\.env.*)$|\.(pem|key)$/i);
    if (entry.isDirectory()) await scan(file);
    else {
      assert.ok(entry.isFile(), 'Expected a regular file: '+name);
      assert.ok((await stat(file)).size <= 32*1024*1024, 'Prepare a smaller web file: '+name);
      if (/\.(json|html|css|js|mjs|md)$/.test(file)) {
        assert.doesNotMatch(await readFile(file,'utf8'),/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|ghp_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,}/, 'Check for credentials in '+name);
      }
    }
  }
}
await scan(portfolioRoot);
console.log('Validated source, public routes and referenced assets.');
