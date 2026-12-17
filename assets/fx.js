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

/* card deck */
document.querySelectorAll('.deck').forEach(dc=>{
  const cards=[...dc.querySelectorAll('.dk')],n=cards.length,dots=dc.querySelector('.dots');let i=0,timer=null,x0=null;
  dots.innerHTML=cards.map((_,k)=>`<button aria-label="${k+1}. kart"></button>`).join('');const db=[...dots.children];
  const lay=prev=>{cards.forEach((c,k)=>{const p=(k-i+n)%n;c.dataset.p=p<3?p:'';const v=c.querySelector('video');if(v){if(p===0&&!RM){v.currentTime=0;v.play().catch(()=>{})}else v.pause()}});
    if(prev!==undefined&&prev!==i)cards[prev].dataset.p='out',setTimeout(()=>{const p=(prev-i+n)%n;cards[prev].dataset.p=p<3?p:''},650);
    db.forEach((b,k)=>b.classList.toggle('on',k===i))};
  const go=k=>{const prev=i;i=(k+n)%n;lay(prev)};
  const play=()=>{if(RM)return;clearInterval(timer);timer=setInterval(()=>go(i+1),4600)};
  db.forEach((b,k)=>b.onclick=()=>{go(k);play()});
  cards.forEach(c=>c.addEventListener('click',e=>{if(c.dataset.p!=='0'){e.preventDefault();go(cards.indexOf(c));play()}}));
  dc.addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});
  dc.addEventListener('touchend',e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>40){go(i+(dx<0?1:-1));play()}x0=null});
  dc.addEventListener('mouseenter',()=>clearInterval(timer));dc.addEventListener('mouseleave',play);
  document.addEventListener('visibilitychange',()=>document.hidden?clearInterval(timer):play());
  lay();play();
});

/* daily check-in */
const ci=document.getElementById('ci');
if(ci){
  const steps=[...ci.querySelectorAll('.ci-step')],bar=ci.querySelector('.ci-bar i'),ans={};let s=0;
  const show=k=>{steps[s].classList.remove('on');s=k;steps[s].classList.add('on');bar.style.width=(s/4*100)+'%'};
  const r=document.getElementById('ciMin'),o=document.getElementById('ciMinO');r.oninput=()=>o.textContent=r.value+' dk';
  ci.querySelector('.ci-next').onclick=()=>{ans.min=+r.value;show(1)};
  ci.querySelectorAll('.chips').forEach(ch=>ch.querySelectorAll('button').forEach((b,k)=>b.onclick=()=>{
    ch.querySelectorAll('button').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');ans[ch.dataset.k]=b.dataset.v||k;
    setTimeout(()=>{if(s<3)show(s+1);else result()},280)}));
  const G={guc:['40’tan sonra kaybettiğiniz asıl şey: güç','yazilar/kirktan-sonra-guc.html','Güç testini yapın','araclar/test.html'],
    denge:['10 saniye tek ayak testi','yazilar/tek-ayak-denge-testi.html','Denge testini yapın','araclar/test.html'],
    kemik:['Sessiz hırsız: kemik erimesi','yazilar/sessiz-hirsiz-kemik-erimesi.html','Protein ihtiyacınızı hesaplayın','araclar/protein.html'],
    beslenme:['Günde ne kadar protein?','yazilar/protein-ne-kadar.html','Protein ihtiyacınızı hesaplayın','araclar/protein.html'],
    uyku:['Uyku öncesi nefes','yazilar/uyku-oncesi-nefes.html','Haftanızı takip edin','araclar/hareket.html'],
    basla:['6 temel hareket','yazilar/alti-temel-hareket.html','Haftanızı takip edin','araclar/hareket.html']};
  const result=()=>{
    const m=ans.min||0,pct=Math.min(100,Math.round(m/150*100)),g=G[ans.goal]||G.basla,low=ans.mood<=1;
    const hist=(()=>{try{return JSON.parse(localStorage.getItem('hl_checkin')||'[]')}catch(e){return[]}})();
    hist.push({d:new Date().toISOString().slice(0,10),...ans});try{localStorage.setItem('hl_checkin',JSON.stringify(hist.slice(-60)))}catch(e){}
    const res=document.getElementById('ciRes');res.classList.add('ci-res');
    res.innerHTML=`<h3>${m>=30?'Harika gidiyorsunuz!':m>0?'Güzel bir başlangıç.':'Bugün küçük bir adım yeter.'}</h3>
      <div class="big">${m} dk</div><div class="meter"><i style="width:0"></i></div>
      <p>DSÖ haftada en az 150 dakika orta tempolu hareket öneriyor. Bugünkü hareketiniz bu hedefin <b>%${pct}</b>’i.</p>
      ${low?'<p>Zor bir gün gibi görünüyor. Yatmadan önce birkaç dakikalık sakin bir nefes çalışması iyi gelebilir: <a href="yazilar/uyku-oncesi-nefes.html">nasıl yapılır →</a></p>':''}
      <p style="margin-bottom:6px"><b>Bu haftaki odağınız için:</b></p>
      <div class="sug"><a class="btn h" href="${g[1]}">${g[0]}</a><a class="btn o" href="${g[3]}">${g[2]}</a></div>
      <p style="margin-top:14px;font-size:14px"><a href="#" id="ciAgain">Yeniden başlayın</a></p>`;
    show(4);bar.style.width='100%';requestAnimationFrame(()=>setTimeout(()=>res.querySelector('.meter i').style.width=pct+'%',60));
    document.getElementById('ciAgain').onclick=e=>{e.preventDefault();ci.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));show(0)};
  };
}

/* myth or fact */
const mb=document.getElementById('mitBox');
if(mb){
  const Q=JSON.parse(document.getElementById('mitData').textContent);let k=0,score=0;
  const q=document.getElementById('mitQ'),e=document.getElementById('mitE'),btn=[...mb.querySelectorAll('.mit-b button')];
  const load=()=>{q.textContent=Q[k].q;e.innerHTML='';btn.forEach(b=>{b.disabled=false;b.className='btn o'});
    document.getElementById('mitN').textContent=(k+1)+' / '+Q.length;document.getElementById('mitS').textContent='Puan: '+score};
  btn.forEach(b=>b.onclick=()=>{const a=+b.dataset.a,ok=a===Q[k].a;if(ok)score++;
    btn.forEach(x=>{x.disabled=true;if(+x.dataset.a===Q[k].a)x.classList.add('ok');else if(x===b)x.classList.add('no')});
    document.getElementById('mitS').textContent='Puan: '+score;
    e.innerHTML=`<b>${ok?'Doğru!':'Aslında'} ${Q[k].a?'bu bir gerçek.':'bu bir mit.'}</b> ${Q[k].e}<br><a href="${Q[k].u}" target="_blank" rel="noopener">Kaynak: ${Q[k].s}</a>
      <div class="nx"><button class="btn h" id="mitNx">${k<Q.length-1?'Sonraki':'Sonucu görün'}</button></div>`;
    document.getElementById('mitNx').onclick=()=>{k++;if(k<Q.length)load();else{q.textContent=`${Q.length} sorudan ${score} doğru!`;
      e.innerHTML=`<p>${score>=5?'Bilginiz çok sağlam.':'Merak etmeyin, hepsi rehberlerimizde ayrıntılı anlatılıyor.'}</p><div class="nx" style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn h" href="konular/">Rehberlere göz atın</a><button class="btn o" id="mitRe">Tekrar deneyin</button></div>`;
      btn.forEach(x=>x.disabled=true);document.getElementById('mitRe').onclick=()=>{k=0;score=0;load()}}}});
  load();
}
})();