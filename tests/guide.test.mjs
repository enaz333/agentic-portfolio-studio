import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { renderGuide } from '../scripts/build_guide.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8').replace(/\r\n?/g, '\n');
const guide = renderGuide();

test('offline handbook matches its Markdown, illustrations and styles', () => {
  assert.equal(read('START-HERE.html') === guide, true, 'Run npm run guide to refresh START-HERE.html');
  const md = read('docs/SETUP.md');
  const pictures = [...md.matchAll(/!\[([^\]]+)\]\((figures\/[\w-]+\.svg)\)/g)];
  assert.ok(pictures.length >= 3);
  for (const [, alt, src] of pictures) {
    const svg = read('docs/' + src).trim();
    assert.match(svg, /<title\b/);
    assert.match(svg, /<desc\b/);
    assert.doesNotMatch(svg, /<script|\bhref=|url\(/i);
    const image = Buffer.from(svg).toString('base64');
    assert.ok(guide.includes('src="data:image/svg+xml;base64,' + image + '" alt="' + alt + '"'));
  }
  assert.doesNotMatch(guide, /<link\b|src="(?!data:image\/svg\+xml;base64,)|@import|url\(/i);
  assert.equal(guide.match(/<pre tabindex="0">/g).length, md.match(/^```(?:sh|text)$/gm).length);
});

test('all handbook jumps have one matching heading and all six chapters are reachable', () => {
  const ids = [...guide.matchAll(/ id="([^"]+)"/g)].map(match => match[1]);
  assert.equal(ids.length, new Set(ids).size);
  for (const [, id] of guide.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(id), id);
  assert.equal(guide.match(/class="chapter"/g).length, 6);
  for (let i = 1; i <= 6; i++) assert.ok(guide.includes('href="#' + i + '-'));
});

test('links to the handbook from setup, release and agent instructions work offline', () => {
  for (const file of ['README.md', 'CHANGELOG.md', 'AGENTS.md', 'docs/FIRST-PROJECT.md']) {
    for (const [, id] of read(file).matchAll(/\((?:docs\/)?SETUP\.md#([\w-]+)\)/g)) {
      assert.ok(guide.includes('id="' + id + '"'), file + ' links to missing section ' + id);
    }
  }
});
