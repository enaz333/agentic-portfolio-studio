(() => {
  const video=document.querySelector('.opening-video');
  const toggle=document.querySelector('.opening-video-toggle');
  if(video && toggle) {
    video.muted=true;
    function sync(){
      toggle.classList.toggle('paused',video.paused);
      toggle.setAttribute('aria-label',video.paused?'Play introduction video':'Pause introduction video');
    }
    video.addEventListener('play',sync);
    video.addEventListener('pause',sync);
    toggle.addEventListener('click',()=>video.paused?video.play().catch(sync):video.pause());
    video.play().catch(sync);
  }
  const hint=document.querySelector('.opening-scroll-hint');
  const target=document.querySelector('.opening-philosophy');
  if(!hint || !target)return;
  function dismiss(){
    hint.classList.add('is-gone');
    hint.tabIndex=-1;
    hint.setAttribute('aria-hidden','true');
  }
  if(scrollY>2 || document.documentElement.scrollHeight<=innerHeight)dismiss();
  addEventListener('scroll',()=>{if(scrollY>2)dismiss()},{passive:true});
  hint.addEventListener('click',()=>{
    dismiss();
    target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
  });
})();
