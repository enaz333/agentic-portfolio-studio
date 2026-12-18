(()=>{
function attachContact(button) {
  const settings=button.dataset;
  const previewOnly=settings.mode==='demo';
  const draft=settings.mode==='email';
  const dialog = document.createElement('dialog');
  dialog.className = 'portfolio-contact';
  dialog.id = 'portfolio-contact-panel';
  dialog.setAttribute('aria-labelledby','portfolio-contact-title');
  dialog.innerHTML = `<div class="contact-heading"><h2 id="portfolio-contact-title" tabindex="-1">Get in touch</h2>
    <button type="button" class="contact-close" aria-label="Close contact panel">×</button></div>
    <div class="contact-links"><a class="contact-email" hidden></a>
    </div>
    <form method="dialog" class="contact-form">
    <label>Your name<input type="text" required name="visitorName" autocomplete="name" maxlength="100"></label>
    <label>Your email<input type="email" required autocomplete="email" maxlength="254" placeholder="you@example.com"></label>
    <label>Message<textarea required rows="4" maxlength="2000"></textarea></label>
    <div class="contact-foot"><small>Your message goes to my inbox so I can reply.</small><button class="contact-primary" type="submit">Send message</button></div>
    <p class="contact-status" role="status" aria-live="polite"></p></form>`;
  document.body.append(dialog);
  button.setAttribute('aria-haspopup','dialog');
  button.setAttribute('aria-controls',dialog.id);
  button.setAttribute('aria-expanded','false');

  const form = dialog.querySelector('form');
  const submit = form.querySelector('[type=submit]');
  const status = form.querySelector('[role=status]');
  for (const [key,label] of [['instagram','Instagram'],['linkedin','LinkedIn'],['website','Website']]) {
    if (!settings[key]) continue;
    const link=document.createElement('a');
    link.href=settings[key]; link.textContent=label;
    link.target='_blank'; link.rel='noopener noreferrer';
    dialog.querySelector('.contact-links').append(link);
  }
  if (draft) {
    form.querySelector('small').textContent='Review and send the draft in your email app.';
    submit.textContent='Open email app';
  }
  if (previewOnly) {
    form.querySelector('small').textContent = 'Demo form. Your message stays in this tab.';
    submit.textContent = 'Preview message';
  }
  const name = form.elements.visitorName, email = form.querySelector('[type=email]'), message = form.querySelector('textarea');
  function place() {
    if (!dialog.open) return;
    const anchor=button.getBoundingClientRect(), edge=10;
    const view=window.visualViewport;
    const top=view?.offsetTop || 0, height=view?.height || innerHeight;
    dialog.style.maxHeight=Math.max(80,height-edge*2)+'px';
    dialog.style.top=Math.max(top+edge,Math.min(anchor.bottom+8,top+height-dialog.offsetHeight-edge))+'px';
    dialog.style.left=Math.max(edge,Math.min(anchor.right-dialog.offsetWidth,document.documentElement.clientWidth-dialog.offsetWidth-edge))+'px';
  }
  button.addEventListener('click',()=>{
    const address=settings.email, link=dialog.querySelector('.contact-email');
    link.hidden=!address; link.textContent=address;
    if (address) link.href='mailto:'+address; else link.removeAttribute('href');
    dialog.showModal(); place();
    dialog.querySelector('h2').focus({preventScroll:true});
    button.setAttribute('aria-expanded','true');
  });
  dialog.querySelector('.contact-close').onclick=()=>dialog.close();
  let outside=false;
  const onBackdrop=e=>{
    const rect=dialog.getBoundingClientRect();
    return e.target===dialog && (e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom);
  };
  dialog.addEventListener('pointerdown',e=>{outside=onBackdrop(e);});
  dialog.addEventListener('click',e=>{if (outside && onBackdrop(e)) dialog.close();outside=false;});
  dialog.addEventListener('close',()=>{
    button.setAttribute('aria-expanded','false'); button.focus({preventScroll:true});
  });
  form.addEventListener('input', event => {
    event.target.setCustomValidity('');
    status.textContent = '';
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;
    for (const field of [name, message]) {
      if (!field.value.trim()) {
        field.setCustomValidity(field === name ? 'Enter your name.' : 'Enter a message.');
        field.reportValidity();
        return;
      }
    }
    if (previewOnly) {
      status.textContent = 'Preview complete. Your message stays in this tab.';
      place();
      return;
    }
    const payload = {name: name.value.trim(), email: email.value.trim(), message: message.value.trim()};
    if (draft) {
      const body=payload.message+'\n\n'+payload.name+'\n'+payload.email;
      location.href='mailto:'+settings.email+'?subject=Portfolio%20inquiry&body='+encodeURIComponent(body);
      status.textContent='Send the draft in your email app. If it did not open, use the address above.';
      return;
    }
    const fields = [name, email, message, submit];
    for (const field of fields) field.disabled = true;
    status.textContent = 'Sending…';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(settings.endpoint, {
        method: 'POST',
        headers: {'Content-Type': 'application/json', Accept:'application/json'},
        credentials: 'omit', redirect:'error', referrerPolicy:'no-referrer',
        signal: controller.signal,
        body: JSON.stringify(payload),
      });
      if (response.ok && (await response.json()).ok === true) {
        form.reset();
        status.textContent = 'Thanks for reaching out. Your message was accepted.';
      } else if (response.status === 429) {
        status.textContent = 'Please wait a minute, then try again.';
      } else if (response.status === 422) {
        status.textContent = 'Check your name, email address and message, then try again.';
      } else {
        throw new Error('Delivery unavailable');
      }
    } catch {
      status.textContent = 'We couldn’t confirm delivery. Your message is still here.';
    } finally {
      clearTimeout(timer);
      for (const field of fields) field.disabled = false;
      place();
    }
  });
  addEventListener('resize',place); window.visualViewport?.addEventListener('resize',place);
}
function attachProjects(banner, previewOnly) {
  const menu = banner.querySelector('.project-picker');
  if (!menu) return;
  const summary = menu.querySelector('summary');
  const message = banner.querySelector('[role=status]');
  const dismiss = event => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  };
  document.addEventListener('pointerdown', dismiss);
  document.addEventListener('focusin', dismiss);
  document.addEventListener('keydown', event => {
    if (menu.open && event.key === 'Escape') {
      menu.open = false;
      summary.focus({preventScroll:true});
    }
  });

  for (const row of menu.querySelectorAll('li')) {
    const link = row.querySelector('a');
    const copy = row.querySelector('button');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      menu.open = false;
      // A Studio srcdoc frame has the editor's base URL. Keep navigation inside it.
      if (previewOnly) {
        event.preventDefault();
        const shelf = document.getElementById(link.hash.slice(1));
        window.scrollTo({top:scrollY + shelf.getBoundingClientRect().top - banner.offsetHeight - 8});
      }
    });
    let reset;
    copy.addEventListener('click', async () => {
      const url = new URL('/'+link.hash,banner.dataset.site||document.baseURI).href;
      try {
        await navigator.clipboard.writeText(url);
      } catch {
        window.prompt('Copy the link to ' + link.textContent, url);
        return;
      }
      clearTimeout(reset);
      const confirmation = 'Link copied for ' + link.textContent;
      message.textContent = confirmation;
      copy.classList.add('copied');
      reset = setTimeout(() => {
        copy.classList.remove('copied');
        if (message.textContent === confirmation) message.textContent = '';
      }, 1800);
    });
  }
}

const banner=document.querySelector('.name-banner');
const button=banner.querySelector('.name-contact');
if(button)attachContact(button);
const studio=banner.dataset.studio==='true';
attachProjects(banner,studio);
const root=document.documentElement;
const home=banner.querySelector('.name-home');
const actions=banner.querySelector('.name-actions');
const hasHeading=!!document.querySelector('.opening-screen #about-heading');
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const video=document.querySelector('.opening-screen:not(.bio-first) .intro');
const main=document.querySelector('main');
if(!hasHeading)root.classList.add('name-project');
function pin(){
  const heading=document.querySelector('.opening-screen #about-heading');
  const top=heading?.getBoundingClientRect().top??0;
  const pinned=top<=0;
  // Shrink the greeting as it approaches the bar, including on narrow screens.
  if(heading){
    const progress=reduced.matches?0:Math.min(1,Math.max(0,1-top/90));
    heading.style.scale=String(1-progress*.34);
    heading.style.opacity=String(1-progress);
  }
  root.classList.toggle('name-pinned',pinned);
  banner.classList.toggle('over-video',!!video&&video.getBoundingClientRect().bottom>banner.offsetHeight/2);
}
function measure(){
  banner.style.setProperty('--actions',actions.offsetWidth+'px');
  pin();
}
measure();
new ResizeObserver(measure).observe(actions);
addEventListener('scroll',pin,{passive:true});
addEventListener('pageshow',measure);
addEventListener('resize',measure);
if(main.id==='home')home.addEventListener('click',event=>{
  if(event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
  event.preventDefault();
  if(!studio&&location.hash)history.replaceState(null,'',location.pathname+location.search);
  main.tabIndex=-1; main.focus({preventScroll:true});
  scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
});
})();
