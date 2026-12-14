for (const sample of document.querySelectorAll('.sample')) {
  const label = sample.querySelector('.label');
  const code = sample.querySelector('code');
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Copy';
  button.setAttribute('aria-label', 'Copy ' + label.textContent);
  const status = document.createElement('span');
  status.role = 'status';
  label.append(button, status);
  let clear;
  button.addEventListener('click', async () => {
    clearTimeout(clear);
    try {
      await navigator.clipboard.writeText(code.textContent);
      status.textContent = 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Text selected. Press ⌘C or Ctrl+C, or tap Copy.';
    }
    clear = setTimeout(() => { status.textContent = ''; }, 5000);
  });
}

const chapters = document.querySelectorAll('h2.chapter');
const links = document.querySelectorAll('nav li a');
function markChapter() {
  const current = [...chapters].filter(h => h.getBoundingClientRect().top <= innerHeight / 3).at(-1);
  for (const link of links) {
    if (current && link.hash === '#' + current.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
markChapter();
addEventListener('scroll', markChapter, { passive: true });
