/* Honey Longevity – motion layer (slider, reveal, counters, rotating word, reading progress) */
(function(){
const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* header shadow on scroll + back-to-top */
const hdr=document.querySelector('.hdr'), top=document.querySelector('.totop');
const onScroll=()=>{const y=window.scrollY;hdr&&hdr.classList.toggle('scrolled',y>10);top&&top.classList.toggle('on',y>700);
  const bar=document.querySelector('.readbar');if(bar){const a=document.querySelector('article');if(a){const r=a.getBoundingClientRect();const p=Math.min(1,Math.max(0,(-r.top+innerHeight*0.3)/(r.height)));bar.style.transform=`scaleX(${p})`}}};
addEventListener('scroll',onScroll,{passive:true});onScroll();
top&&(top.onclick=()=>scrollTo({top:0,behavior:RM?'auto':'smooth'}));

/* reveal on scroll */
const rv=[...document.querySelectorAll('.card,.topic,.tool-c,.sec-h,.ig-cta,.prose>*,.panel,.tbl,.band .wrap>*')];
if(!RM&&'IntersectionObserver'in window){
  rv.forEach(el=>el.classList.add('rv'));
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const el=e.target;const sib=[...el.parentNode.children].filter(x=>x.classList.contains('rv'));el.style.transitionDelay=Math.min(sib.indexOf(el),6)*70+'ms';el.classList.add('in');io.unobserve(el)}}),{rootMargin:'0px 0px -8% 0px'});
  rv.forEach(el=>io.observe(el));
}

/* count-up stats */
document.querySelectorAll('[data-count]').forEach(el=>{
  const end=+el.dataset.count,pre=el.dataset.pre||'';if(RM){el.textContent=pre+end;return}
  const io=new IntersectionObserver(es=>{if(!es[0].isIntersecting)return;io.disconnect();const t0=performance.now(),d=1200;
    const st=t=>{const k=Math.min(1,(t-t0)/d),e=1-Math.pow(1-k,3);el.textContent=pre+Math.round(end*e);if(k<1)requestAnimationFrame(st)};requestAnimationFrame(st)});io.observe(el)});

/* rotating word */
const rw=document.querySelector('.rotate');
if(rw&&!RM){const words=rw.dataset.words.split('|');let i=0;setInterval(()=>{rw.classList.add('out');setTimeout(()=>{i=(i+1)%words.length;rw.textContent=words[i];rw.classList.remove('out')},380)},2600)}

/* slider */
document.querySelectorAll('.slider').forEach(sl=>{
  const slides=[...sl.querySelectorAll('.slide')],dots=sl.querySelector('.dots');let i=0,timer=null;
  dots.innerHTML=slides.map((_,k)=>`<button aria-label="${k+1}. slayt"></button>`).join('');
  const db=[...dots.children];
  const go=n=>{slides[i].classList.remove('on');db[i].classList.remove('on');const v=slides[i].querySelector('video');v&&v.pause();
    i=(n+slides.length)%slides.length;slides[i].classList.add('on');db[i].classList.add('on');const nv=slides[i].querySelector('video');if(nv&&!RM){nv.currentTime=0;nv.play().catch(()=>{})}};
  const play=()=>{if(RM)return;clearInterval(timer);timer=setInterval(()=>go(i+1),5200)};
  db.forEach((b,k)=>b.onclick=()=>{go(k);play()});
  sl.querySelector('.prev').onclick=()=>{go(i-1);play()};sl.querySelector('.next').onclick=()=>{go(i+1);play()};
  sl.addEventListener('mouseenter',()=>clearInterval(timer));sl.addEventListener('mouseleave',play);
  let x0=null;sl.addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});
  sl.addEventListener('touchend',e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>40){go(i+(dx<0?1:-1));play()}x0=null});
  document.addEventListener('visibilitychange',()=>document.hidden?clearInterval(timer):play());
  go(0);play();
});
})();
