import {chapterNodes,applyEditorial,layoutCSS,projectElements,openingElements} from './visual.mjs';
// Shared production, Studio, HTML download and PDF renderer.
import {inlineText} from './text.mjs';
import {gallerySettings,metadata,model,validateModel} from './model.mjs';
export const esc = x => String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#x27;'}[c]));
const surface='#F7FAF9';
export function renderer(source, options={}) {
  const read=p=>{if(!(p in source.files))throw Error('Missing renderer source: '+p);return source.files[p];};
  const optional=p=>source.files[p]??'';
  const media=options.media??(path=>{if(!source.assets[path])throw Error('Missing media: '+path);return source.assets[path].url;});
  const projectURL=(c,p)=>media(`projects/${c.slug}/${p}`);
  const css=name=>read('design-system/styles/'+name+'.css');
  // Emit original source; serializing a bundled function can leak Worker-only helpers into browser code.
  const component=()=>read('design-system/components/portfolio-card.js').replace('__CARD_CSS_JSON__',JSON.stringify(css('card'))).replace('__TEXT_FORMATTER__',()=>read('design-system/components/inline-text.mjs').replace('export function inlineText','function inlineText'));
  const shelfJS=()=>read('design-system/components/project-shelf.js');
  const localCSS=(c,print=false)=>optional(`projects/${c.slug}/content/project.css`)+(print?'\n'+optional(`projects/${c.slug}/content/print.css`)+(c.displayFont?'\n.cover-copy .poster-title{font-family:'+c.displayFont+'}':''):'');
  const palette=c=>{const p=c.palette;return `--start:${p.textShade??p.accent};--blue:${p.accent};--middle:${p.middle};--end:${p.end??surface};--ink:#12363A;`;};
  const rewrite=(markup,c,print=false)=>markup.replace(/\b(src|href|poster)="(assets\/[^"<>]+)"/g,(_,key,path)=>`${key}="${esc(projectURL(c,print?(c.pdf?.assetOverrides?.[path]??path):path))}"`);
  function card(c,href=null,standalone=false) {
    // Only render fields consumed by the card. Keep draft metadata, source overrides,
    // review records and unselected uploads out of the embedded JSON.
    const {slug,title,titleLines,description,palette,displayFont,cardTuning}=c;
    // Legacy manifests retain their original highlight visibility.
    const showHighlights=c.highlightsEnabled===undefined||(c.highlightsEnabled&&!standalone);
    const highlights=showHighlights?c.highlights:[];
    const elements=projectElements(c);
    const visualCSS=Object.entries(c.elementLayout??{}).filter(([id])=>!id.startsWith('grid:'))
      .map(([id,v])=>layoutCSS(elements[id],v)).join('');
    const {featured,showCaptions,slideshowFit}=gallerySettings(c);
    const gallery=featured.map(placement=>{
      const original=c.gallery.find(i=>i.src===placement);
      const {src,alt,caption,position,mobileSrc,width,height}=c.photoPlacements?.['card:'+placement]??original;
      return {
        src:projectURL(c,src),alt,position,width,height,
        mobileSrc:mobileSrc?projectURL(c,mobileSrc):undefined,
        caption:showCaptions?caption:undefined,
        placement:options.studio?placement:undefined
      };
    });
    const data={slug,title,titleLines,description,palette,displayFont,cardTuning,highlights,
      visualCSS,gallery,photography:{slideshowFit},metadata:metadata(c),href};
    return `<portfolio-card heading-level="${standalone?1:2}" mobile-variant="b"${standalone?' project-page':''}><script type="application/json">${JSON.stringify(data).replaceAll('<','\\u003c')}</script></portfolio-card>`;
  }
  function blocks(c) {
    const pages=JSON.parse(read(`projects/${c.slug}/content/blocks.json`));
    const figure=b=>{
      if(!/^assets\/web\/.+\.(jpg|jpeg|png|webp|gif|avif|svg)$/.test(b.src)||!source.assets[`projects/${c.slug}/${b.src}`])
        throw Error(`${c.slug}: select a prepared image for each story figure.`);
      return `<figure class="poster-card"><img src="${esc(b.src)}" alt="${esc(b.alt??'')}">${b.caption?'<figcaption>'+esc(b.caption)+'</figcaption>':''}</figure>`;
    };
    const block=b=>{const title=esc(b.heading??''),paras=(b.paragraphs??[]).map(x=>`<p>${esc(x)}</p>`).join('');const text=`<div class="opening-copy"><h2>${title}</h2>${paras}</div>`;
      switch(b.type) {case 'text':return text;case 'text-image':return `<div class="opening-band">${text}${figure(b)}</div>`;case 'image':return figure(b);case 'image-pair':return '<div class="feature-media media-pair">'+b.images.map(figure).join('')+'</div>';case 'reflection':return `<section class="reflection editorial-reflection"><div><h3>${title}</h3></div><div class="reflection-body">${paras}</div></section>`;default:throw Error('Unsupported editorial block: '+b.type);}
    };
    return pages.map((group,i)=>`<section class="project-page overview" id="${i===0?'project-overview':'editorial-page-'+(i+1)}"><div class="content">${group.blocks.map(block).join('')}</div></section>`).join('');
  }
  const photoGrid=(c,images,showCaptions)=>`<div class="photography-grid" data-photo-gallery>${images.map(original=>{const i=c.photoPlacements?.['grid:'+original.src]??original;return `<figure style="--photo-ratio:${i.width&&i.height?i.width/i.height:1.5}"><a href="${esc(i.src)}" data-photo-open${showCaptions&&i.caption?` data-caption="${esc(i.caption)}"`:''} aria-label="Enlarge photograph: ${esc(i.alt)}"><img data-photo-placement="${esc(original.src)}" data-visual-project="${c.slug}" src="${esc(i.thumbSrc||i.src)}" alt="${esc(i.alt)}" loading="lazy" decoding="async"${i.width&&i.height?` width="${i.width}" height="${i.height}"`:''}></a>${showCaptions&&i.caption?`<figcaption>${inlineText(i.caption)}</figcaption>`:''}</figure>`}).join('')}</div>`;
  function editorial(c,print=false) {
    const p=`projects/${c.slug}/content/`;
    let markup=print&&c.pdf?.editorialOverride?read(p+'print-layout.html'):(c.editorialMode==='blocks'||!source.files[p+'editorial.html']?blocks(c):read(p+'editorial.html'));
    if(source.files[p+'editorial.html']&&c.editorialMode!=='blocks'&&!(print&&c.pdf?.editorialOverride))markup=applyEditorial(markup,c,options.studio===true);
    if(!print) {
      const settings=gallerySettings(c);
      const grid=photoGrid(c,c.gallery,settings.showCaptions);
      const nodes=chapterNodes(markup);
      const byId=new Map(nodes.map(node=>[node.attrs['data-chapter-id'],node]));
      const chapters=c.chapters??[{id:'gallery',title:c.slug==='photography'?'Full Gallery':'Gallery'}];
      const visible=chapters.filter(ch=>ch.id==='gallery'?settings.galleryEnabled&&c.gallery.length:ch.visible!==false);
      const group=visible.map((ch,index)=>{
        const node=byId.get(ch.id);
        const gallery=ch.id==='gallery';
        const summary=node?.children.find(child=>child.tag==='summary');
        const body=gallery?(node?`<div class="chapter-body">${grid}</div>`:grid):markup.slice(summary.end,node.close);
        const cls=node?.attrs.class??(gallery?'project-gallery-disclosure':'portfolio-chapter');
        const open=node?/\sopen(?:\s|>)/.test(markup.slice(node.start,node.open)):false;
        const subtitle=ch.showSubtitle!==false&&ch.subtitle?`<span class="chapter-subtitle">${esc(ch.subtitle)}</span>`:'';
        return `<details class="${esc(cls)}" data-chapter-id="${esc(ch.id)}"${gallery?' data-project-gallery':''}${open?' open':''}><summary class="chapter-heading"><span class="chapter-number" aria-hidden="true">${String(index+1).padStart(2,'0')}</span><span class="chapter-title">${esc(ch.title)}${subtitle}</span><span class="chapter-state" aria-hidden="true"></span></summary>${body}</details>`;
      }).join('');
      if(nodes.length){
        // Source chapters are adjacent siblings. Replace the group at its original story position.
        markup=markup.slice(0,nodes[0].start)+group+markup.slice(nodes.at(-1).end);
      }else{
        const gallery=group?`<section class="project-page ed-story project-gallery"><div class="ed-inner">${group}</div></section>`:'';
        markup=c.editorialMode==='gallery'?gallery:markup+gallery;
      }
    } else if(c.editorialMode==='gallery'&&!(c.slug==='photography'&&c.photography))markup=`<section class="project-page ed-story" id="project-overview" data-editorial="${esc(c.slug)}"><div class="ed-inner"><h2>Gallery</h2><div class="photography-grid">${c.gallery.map(i=>`<figure><img src="${esc(i.src)}" alt="${esc(i.alt)}" loading="lazy">${i.caption?`<figcaption>${esc(i.caption)}</figcaption>`:''}</figure>`).join('')}</div></div></section>`;
    if(print)markup=markup.replace(/\sloading="lazy"/g,' loading="eager"');
    markup+=Object.entries(c.elementLayout??{}).filter(([id])=>id.startsWith('grid:')).map(([id,v])=>'<style>'+layoutCSS(`[data-visual-project="${c.slug}"][data-photo-placement="${id.slice(5)}"]`,v)+'</style>').join('');
    return rewrite(markup,c,print);
  }
  function shelf(c) {
    const slug=c.slug,p=c.palette;let overview=editorial(c);
    const href=options.links?.(c.route)??c.route;
    if(!overview.trim())return card(c,c.status==='ready'||options.offline?href:null).replace('<portfolio-card ',`<portfolio-card id="${esc(slug)}" `);
    const ids=new Map([...overview.matchAll(/(?<=\s)id="([^"]+)"/g)].map(m=>[m[1],`${slug}-${m[1]}`]));ids.set('project-overview',`${slug}-overview`);
    overview=overview.replace(/(?<=\s)id="([^"]+)"/g,(_,id)=>`id="${ids.get(id)??id}"`).replace(/(?<=\s)href="#([^"]+)"/g,(_,id)=>`href="#${ids.get(id)??id}"`);
    return `<div class="project-shelf" data-project="${esc(slug)}" id="${esc(slug)}" style="--shelf-accent:${p.accent};--project-strong:${p.textShade};--shelf-mobile:${p.mobileBase}">${card(c,href)}<section aria-hidden="true" aria-label="${esc(c.title)} project details" class="inline-details project" id="${esc(slug)}-details" inert style="${palette(c)}"><div class="inline-details-inner">${overview}<div class="collapse-dock"><button type="button" class="collapse-pill" data-collapse-project>↑  Collapse overview</button></div><div class="collapse-end" aria-hidden="true"></div></div></section></div>`;
  }
  function opening(c) {
    const ph=c.philosophy;
    const image=p=>esc(media('site/homepage/'+p));
    const paragraphs=c.paragraphs.map((p,i)=>p.trim()?`<p data-index="${i}">${inlineText(p)}</p>`:'').join('');
    const credentials=c.credentials.map((col,ci)=>{
      const groups=col.map((g,gi)=>{
        const list=g.items.map(({text,url},i)=>{
          if(!text.trim())return '';
          const content=url?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${inlineText(text)}</a>`:inlineText(text);
          return `<li data-index="${i}">${content}</li>`;
        }).join('');
        const heading=g.heading.trim()?`<h3>${inlineText(g.heading)}</h3>`:'';
        return list||heading?`<section class="credential-group" data-index="${gi}">${heading}${list?'<ul>'+list+'</ul>':''}</section>`:'';
      }).join('');
      return groups?`<div class="credential-column" data-index="${ci}">${groups}</div>`:'';
    }).join('');
    const steps=ph.steps.map(({label,text},i)=>{
      const term=label.trim()?`<dt>${inlineText(label)}</dt>`:'';
      const definition=text.trim()?`<dd>${inlineText(text)}</dd>`:'';
      return term||definition?`<div data-index="${i}">${term}${definition}</div>`:'';
    }).join('');
    const copy=(c.title.trim()?`<h2 id="about-heading">${inlineText(c.title)}</h2>`:'')+paragraphs;
    const philosophy=(ph.title.trim()?`<h2 id="philosophy-heading">${inlineText(ph.title)}</h2>`:'')+
      (ph.intro.trim()?`<p class="philosophy-origin">${inlineText(ph.intro)}</p>`:'')+
      (steps?`<dl class="philosophy-steps">${steps}</dl>`:'');
    const bridge=ph.bridge.trim()?`<p class="philosophy-bridge">${inlineText(ph.bridge)}</p>`:'';
    const hasBio=!!(copy||credentials),hasPhilosophy=!!(ph.photo||philosophy);
    if(!c.video&&!hasBio&&!hasPhilosophy&&!bridge)return ['',''];

    const values={
      VIDEO:c.video?image(c.video):'',POSTER:c.poster?image(c.poster):'',
      BIO_COPY:copy?`<div class="bio-copy">${copy}</div>`:'',
      CREDENTIALS:credentials?`<div aria-label="Selected credentials" class="bio-credentials">${credentials}</div>`:'',
      PHOTO:ph.photo?`<figure class="philosophy-photo"><img alt="${esc(ph.alt)}" src="${image(ph.photo)}"></figure>`:'',
      PHILOSOPHY_COPY:philosophy?`<div class="philosophy-copy">${philosophy}</div>`:''
    };
    // Split the source before inserting text so it cannot create new sections or substitutions.
    const fragments=read('site/homepage/opening.html').split(/<!-- ([A-Z]+) -->/);
    const part=name=>{
      const index=fragments.indexOf(name);
      if(index<0)throw Error('Missing opening section: '+name);
      return fragments[index+1].trim().replace(/\{\{([A-Z_]+)\}\}/g,(_,key)=>values[key]);
    };
    const above=c.bioPosition==='above';
    const bio=hasBio?part('BIO'):'',video=c.video?part('VIDEO'):'';
    const screen=bio||video?`<div class="opening-screen${above?' bio-first':''}">${above?bio+video:video+bio}</div>`:'';
    const hint=bio&&video&&hasPhilosophy?part('HINT'):'';
    const markup=screen+hint+(hasPhilosophy?part('PHILOSOPHY'):'')+bridge;
    const script=video?'<script>'+read('site/homepage/opening.js')+'</script>':'';
    const tuning=Object.entries(c.tuning??{}).map(([device,vals])=>'@media '+(device==='desktop'?'(min-width:761px)':'(max-width:760px)')+'{.home{'+Object.entries(vals).map(([k,v])=>'--op-'+k+':'+(k.endsWith('Scale')?v/100:/[XY]$/.test(k)?(v*100/(device==='desktop'?1440:390)).toFixed(6)+'vw':v+'px')).join(';')+'}}').join('\n');
    return [markup+script,read('site/homepage/opening.css')+'\n'+read('site/homepage/tuning.css')+'\n'+tuning+'\n'+Object.entries(c.elementLayout??{}).map(([id,v])=>layoutCSS(openingElements[id],v)).join('')];
  }
  const sharedLayout=site=>{const gap=site.expandedContentGap??32;return `:root{--expanded-content-gap:${gap}px;--expanded-panel-offset:calc(clamp(-64px,-4.444444vw,-34px) + min(0px,var(--expanded-content-gap)))}.project-shelf .inline-details-inner>.project-page{padding-top:max(0px,var(--expanded-content-gap))!important}.project-shelf .inline-details.is-open{margin-top:var(--expanded-panel-offset)!important}`;};
  function page(title,styles,body,scripts='',head='') {return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title>${head}<style>${styles}</style></head><body>${body}${scripts?'<script>'+scripts+'</script>':''}</body></html>`;}
  function withNavigation(html,m,{detail=false,openingOnly=false}={}) {
    const profile=m.opening.profile??{};
    const name=profile.name?.trim()||m.site.title;
    const mode=profile.mode??'hidden';
    const preview=!!(options.studio||options.offline||options.preview);
    const homeLink=detail?(options.links?options.links('/'):'/'):'#home';
    const visible=new Map(m.projects.filter(c=>c.status==='ready'&&!c.hidden).map(c=>[c.slug,c]));
    const projects=openingOnly?[]:m.site.projectOrder.map(slug=>visible.get(slug)).filter(Boolean);
    const rows=projects.map(c=>{
      const title=c.title.replace(/\s+/g,' ').trim();
      const href=(detail?homeLink:'')+'#'+c.slug;
      return `<li><a href="${esc(href)}">${esc(title)}</a>
        <button ${options.offline&&!profile.siteUrl?"hidden":""} class="project-copy" type="button" aria-label="Copy link to ${esc(title)}" title="Copy link">
          <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.75 1.75M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.75-1.75"/>
            <path class="copy-check" d="m5 12 4 4 10-10"/>
          </svg>
        </button></li>`;
    }).join('');
    const contact=mode==='hidden'?'':`<button class="name-contact" type="button"
      data-mode="${preview?'demo':mode}" data-email="${esc(profile.email)}"
      data-endpoint="${mode==='form'&&!preview?esc(profile.endpoint):''}"
      data-instagram="${esc(profile.instagram)}" data-linkedin="${esc(profile.linkedin)}"
      data-website="${esc(profile.website)}">Contact</button>`;
    const banner=`<header class="name-banner" aria-label="Portfolio" data-studio="${!!options.studio}" data-site="${esc(profile.siteUrl)}">
      <a class="name-home" href="${esc(homeLink)}" aria-label="${esc(name)}, back to ${detail?'projects':'top'}"><span class="name-line">${esc(name)}</span></a>
      <nav class="name-actions" aria-label="Portfolio">${contact}
        ${rows?`<details class="project-picker"><summary>Projects</summary><ul class="project-links">${rows}</ul></details>`:''}
      </nav><span class="name-reader" role="status"></span></header>`;
    return html.replace('</style>',()=>css('navigation')+'</style>')
      .replace('<body>',()=>'<body>'+banner)
      .replace('</body>',()=>'<script>'+read('design-system/components/navigation.js')+'</script></body>');
  }
  function standalone(c,m) {
    const href=options.links?options.links('/'):'/';
    const ret=href?`<a href="${esc(href)}#${esc(c.slug)}">← Return to projects</a>`:'';
    const top=ret?`<div class="project-return top">${ret}</div>`:'';
    const bottom=ret?`<div class="project-return">${ret}</div>`:'';
    const html=page(c.title,css('detail')+css('gallery')+localCSS(c),`<main class="project" data-project="${esc(c.slug)}" data-generic-palette style="${palette(c)}">${top}${card(c,null,true)}${editorial(c)}${bottom}</main>`,component());
    return m?withNavigation(html,m,{detail:true}):html;
  }
  function home(m,{section='full',includeDrafts=false,selected=null,shareURL=null}={}) {
    const active=section==='opening'?[]:m.site.projectOrder.map(slug=>m.projects.find(c=>c.slug===slug))
      .filter(c=>selected?c.slug===selected:!c.hidden&&(c.status==='ready'||includeDrafts&&c.status==='draft'));
    const [intro,introCSS]=section==='projects'||selected?['','']:opening(m.opening);
    const cards=active.map(shelf).join('');
    const work=cards?read('site/homepage/work-heading.html')+cards+read('site/homepage/footer.html').replace('Portfolio ·',()=>esc(m.opening.profile?.name?.trim()||m.site.title)+' ·'):'';
    const empty=intro||work?'':`<section class="home-empty"><h1>${esc(m.site.title)}</h1><p>${section==='opening'?'No introduction yet.':'No projects yet.'}</p></section>`;
    const body=selected?cards:`<main class="home" id="home">${intro}${work}${empty}</main>`;
    const title=m.opening.profile?.name?.trim()||m.site.title;
    let image='';
    if(shareURL){
      const first=active.find(c=>c.status==='ready'&&!c.hidden);
      const lead=first&&gallerySettings(first).featured[0];
      const cover=m.opening.poster?media('site/homepage/'+m.opening.poster):
        lead&&projectURL(first,first.photoPlacements?.['card:'+lead]?.src??lead);
      if(cover)image=esc(new URL(cover,shareURL).href);
    }
    const head=image?`<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:url" content="${esc(shareURL)}"><meta property="og:image" content="${image}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${image}">`:'';
    const styles=cards?css('gallery')+active.map(c=>localCSS(c)).join('\n')+'\n'+sharedLayout(m.site):'';
    const html=page(title,css('home')+'\n'+introCSS+'\n'+styles,body,cards?component()+'\n'+shelfJS():'',head);
    return selected||section==='projects'?html:withNavigation(html,m,{openingOnly:section==='opening'});
  }
  function print(c) {
    const cover=c.pdf.coverImages;const meta=metadata(c).filter(row=>row.text).map(row=>(row.label?(row.bold!==false?`<strong>${esc(row.label)}:</strong> `:esc(row.label)+': '):'')+esc(row.text)).join('<br>');
    const coverMarkup=`<section class="project-page hero portfolio-cover cover-v10 ${cover.length===2?'two-photo':'one-photo'}" id="project-hero" aria-label="Project title card"><div class="cover-composition"><div class="cover-copy"><h1 class="poster-title">${esc(c.title)}</h1><p class="deck">${esc(c.description)}</p>${meta?`<p class="hero-line">${meta}</p>`:''}</div><div class="cover-images">${cover.map((a,i)=>`<img alt="Project cover photograph ${i+1}" src="${esc(projectURL(c,a))}">`).join('')}</div></div></section>`;
    const fit="document.fonts.ready.then(()=>{const el=document.querySelector('.cover-copy h1');let fs=parseFloat(getComputedStyle(el).fontSize);while(el.scrollWidth>el.clientWidth+1&&fs>32){el.style.fontSize=(fs-=1)+'px'}});";
    const flow=c.pdf.pagination==='flow';
    return page(c.title,(flow?css('detail'):'')+css('print')+localCSS(c,true)+(flow?css('print-flow'):''),`<main class="project" data-project="${esc(c.slug)}" data-generic-palette${flow?' data-print-flow':''} style="${palette(c)}">${coverMarkup}${editorial(c,true)}</main>`,fit);
  }
  return {home,standalone,print,card,shelf,editorial,component,opening};
}
export function renderWebsite(source,m=model(source),options={}) {
  validateModel(m,source);
  const r=renderer(source,options),out={'index.html':r.home(m,{shareURL:options.shareURL||m.opening.profile?.siteUrl})};
  for(const c of m.projects)if(c.status==='ready'&&!c.hidden)out[c.slug+'/index.html']=r.standalone(c,m);
  return out;
}
