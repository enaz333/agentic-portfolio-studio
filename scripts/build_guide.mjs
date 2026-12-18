import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { marked } from 'marked';

const fromRoot = name => new URL('../' + name, import.meta.url);
const read = name => readFileSync(fromRoot(name), 'utf8').replace(/\r\n?/g, '\n').trim();
const slug = text => text.toLowerCase().replace(/[^a-z0-9 -]/g, '').replaceAll(' ', '-');

// The handbook is trusted, versioned Markdown. Reuse its contents list for navigation.
export function renderGuide() {
  const markdown = read('docs/SETUP.md');
  const headings = new Set();
  const body = marked.parse(markdown)
    .replace(/<h([1234])>([^<]+)<\/h\1>/g, (_, level, title) => {
      const id = slug(title);
      if (headings.has(id)) throw new Error('Duplicate heading ' + id);
      headings.add(id);
      const chapter = title.replace(/^([1-6])\. /, '<span class="number">$1</span> ');
      const style = chapter === title ? '' : ' class="chapter"';
      return `<h${level} id="${id}"${style}>${chapter}</h${level}>`;
    })
    .replace(/<p><img src="(figures\/[\w-]+\.svg)" alt="([^"]+)"><\/p>/g, (_, src, alt) => {
      const data = Buffer.from(read('docs/' + src)).toString('base64');
      return '<figure><img src="data:image/svg+xml;base64,' + data + '" alt="' + alt + '"></figure>';
    })
    .replace(/<p><strong>(In [^<]+)<\/strong><\/p>\s*<pre><code class="language-(text|sh)">([\s\S]*?)\n?<\/code><\/pre>/g,
      (_, label, language, code) => {
        // Hard wraps keep the Markdown edition readable in narrow code fences.
        if (language === 'text') code = code.replace(/([^\n])\n(?=[^\n])/g, '$1 ');
        return `<div class="sample ${language}"><div class="label"><strong>${label}</strong></div><pre tabindex="0"><code>${code}</code></pre></div>`;
      })
    .replace(/<p><strong>You should see/g, '<p class="check"><strong>You should see')
    .replace('<p><strong>Just trying it?', '<p class="jump"><strong>Just trying it?')
    .replace(/<p><a href="(#.*?)">(Next · |Return to contents)/g, '<p class="next"><a href="$1">$2')
    .replace(/<table>[\s\S]*?<\/table>/g, table => {
      const headers = [...table.matchAll(/<th>([^<]+)<\/th>/g)].map(m => m[1]);
      let index = 0;
      return table.replace(/<td>/g, () => '<td data-label="' + headers[index++ % headers.length] + '">');
    });
  const contents = body.match(/id="contents">.*?<\/h2>\s*(<ol>[\s\S]*?<\/ol>)/)?.[1];
  if (!contents) throw new Error('Guide needs a chapter list');
  const title = markdown.split('\n')[0].slice(2);
  return [
    '<!doctype html>', '<html lang="en">', '<head>', '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">`,
    '<meta name="referrer" content="no-referrer">',
    '<title>' + title + '</title>',
    '<style>', read('scripts/guide.css'), '</style>', '</head>', '<body>',
    '<a class="skip" href="#start">Skip to guide</a>',
    '<div class="book"><header>',
    '<a class="brand" href="#start"><span aria-hidden="true"></span>Agentic Portfolio Studio</a>',
    '<nav aria-label="Chapters"><a class="index" href="#contents">Contents</a>',
    contents, '<a class="help" href="#set-up-your-portfolio">Portfolio setup</a>',
    '<a class="help" href="#set-up-the-contact-form">Contact form</a>',
    '<a class="help" href="#recover-unsaved-changes">Recover edits</a>',
    '<a class="help" href="#upgrade-from-version-10">Upgrade from 1.0</a>',
    '<a class="help" href="#if-something-goes-wrong">Troubleshooting</a></nav></header>',
    '<main id="start" tabindex="-1">', body.trim(), '</main></div>',
    '<script>', read('scripts/guide.js'), '</script>', '</body>', '</html>', ''
  ].join('\n');
}

if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  writeFileSync(fromRoot('START-HERE.html'), renderGuide());
}
