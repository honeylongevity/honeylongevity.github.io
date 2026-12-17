(function(){
const D=JSON.parse(document.getElementById('bkData').textContent);
const DAYS=['Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi','Pazar'];
const tt=document.getElementById('tt');let filt='all',only=null,sel=null;
// London "today"
const lonNow=new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/London'}));
const sessions=[];
for(let k=0;k<14;k++){const d=new Date(lonNow);d.setDate(d.getDate()+k);const wd=(d.getDay()+6)%7;
  D.week.filter(w=>w[0]===wd).forEach(([_,t,c,place])=>{const [h,m]=t.split(':');const dt=new Date(d);dt.setHours(+h,+m,0,0);if(dt>lonNow)sessions.push({d:dt,t,c,place})})}
const fmt=d=>d.toLocaleDateString('tr-TR',{day:'numeric',month:'long'});
const render=()=>{
  const list=sessions.filter(s=>(only?s.c===only:(filt==='all'||D.classes[s.c].mode===filt)));
  document.getElementById('tfNote').textContent=only?D.classes[only].name+' seansları':(filt==='all'?'Tüm dersler':{yuz:'Yüz yüze dersler',online:'Online dersler',birebir:'Birebir'}[filt]);
  document.getElementById('tfAll').hidden=!only;
  if(!list.length){tt.innerHTML='<div class="tt-empty">Bu seçimde önümüzdeki 14 günde seans yok. Birebir için aşağıdan talep gönderebilirsiniz.</div>';return}
  const g={};list.forEach(s=>{const key=s.d.toDateString();(g[key]=g[key]||[]).push(s)});
  tt.innerHTML=Object.values(g).map(a=>`<div class="tt-day"><div class="tt-d"><b>${DAYS[(a[0].d.getDay()+6)%7]}</b><span>${fmt(a[0].d)}</span></div><div class="tt-list">${
    a.map(s=>{const c=D.classes[s.c];return `<button class="tt-s" data-i="${sessions.indexOf(s)}"><span class="tm">${s.t}</span><span class="nm">${c.ic} ${c.name}<small>${c.mins} dk · ${s.place}</small></span><span class="go">Ücretsiz ders alın</span></button>`}).join('')}</div></div>`).join('');
  tt.querySelectorAll('.tt-s').forEach(b=>b.onclick=()=>open(sessions[+b.dataset.i]));
};
document.querySelectorAll('.flt button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.flt button').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');filt=b.dataset.v;only=null;
  document.querySelectorAll('.cl').forEach(c=>c.hidden=!(filt==='all'||c.dataset.m===filt));render()});
document.querySelectorAll('.cl [data-f]').forEach(a=>a.onclick=e=>{const k=a.dataset.f;if(k==='birebir'){e.preventDefault();open(null);return}only=k;render()});
document.getElementById('tfAll').onclick=()=>{only=null;render()};
document.getElementById('oneToOne').onclick=e=>{e.preventDefault();open(null)};
render();

// sheet
const sh=document.getElementById('sheet'),f=document.getElementById('bk'),st=[...f.querySelectorAll('.st')],bar=document.getElementById('shBar');let s=0;
const show=k=>{st[s].classList.remove('on');s=k;st[s].classList.add('on');bar.style.width=((s+1)/3*100)+'%';if(s===2)build()};
function open(x){sel=x;const c=x?D.classes[x.c]:{ic:'🤝',name:'Birebir koçluk'};
  document.getElementById('shSum').innerHTML=x?`<span class="ic">${c.ic}</span><div><b>${c.name}</b><span>${DAYS[(x.d.getDay()+6)%7]}, ${fmt(x.d)} · ${x.t} · ${x.place}</span></div>`:`<span class="ic">🤝</span><div><b>Birebir koçluk</b><span>Gün ve saati birlikte belirleyelim</span></div>`;
  show(0);sh.classList.add('on');sh.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';setTimeout(()=>f.ad.focus(),300)}
const close=()=>{sh.classList.remove('on');sh.setAttribute('aria-hidden','true');document.body.style.overflow=''};
sh.querySelectorAll('[data-x]').forEach(b=>b.onclick=close);addEventListener('keydown',e=>e.key==='Escape'&&close());
f.querySelectorAll('.chips').forEach(ch=>ch.querySelectorAll('button').forEach(b=>b.onclick=()=>{ch.querySelectorAll('button').forEach(x=>x.classList.remove('sel'));b.classList.add('sel')}));
f.querySelectorAll('input[name=s]').forEach(c=>c.onchange=()=>document.getElementById('hw').hidden=!f.querySelector('input[name=s]:checked'));
f.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{const to=+b.dataset.go;
  if(to>s){if(s===0){if(!f.ad.value.trim()||!f.ileti.value.trim()){document.getElementById('e0').textContent='Lütfen adınızı ve size nasıl ulaşacağımızı yazın.';return}document.getElementById('e0').textContent=''}
    if(s===1){if(!f.onay.checked){document.getElementById('e1').textContent='Devam etmek için onay kutusunu işaretleyin.';return}document.getElementById('e1').textContent=''}}
  show(to)});
let text='';
function build(){const c=sel?D.classes[sel.c]:null;const h=[...f.querySelectorAll('input[name=s]:checked')].map(x=>x.value);
  text=`Merhaba Evra, ders için yer ayırtmak istiyorum.
Ders: ${c?c.name:'Birebir koçluk'}${f.querySelector('[data-n=ilk] .sel').textContent.startsWith('Evet')?' (ilk dersim, ücretsiz deneme)':''}
${sel?`Tarih: ${DAYS[(sel.d.getDay()+6)%7]}, ${fmt(sel.d)} · ${sel.t} (Londra saati)\nYer: ${sel.place}`:'Gün/saat: birlikte belirleyelim'}
Ad: ${f.ad.value.trim()}
İletişim: ${f.ileti.value.trim()}
Yaş grubu: ${f.yas.value}
Aktiflik: ${f.querySelector('[data-n=aktif] .sel').textContent}
Sağlık notu: ${h.length?h.join(', '):'Yok'}`;
  document.getElementById('msg').textContent=text;}
document.getElementById('sendIg').onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(text);ok=true}catch(e){}
  document.getElementById('cpNote').innerHTML=ok?'✅ Mesaj kopyalandı. Açılan sohbette mesaj kutusuna yapıştırıp gönderin.':'Mesajı yukarıdan seçip kopyalayın, sonra açılan sohbete yapıştırın.';
  window.open(D.dm,'_blank','noopener');
  const c=sel?D.classes[sel.c]:{name:'Birebir koçluk',ic:'🤝'};const L=load();
  const id=sel?sel.c+'|'+sel.d.toISOString():'birebir|'+Date.now();
  if(!L.some(x=>x.id===id))L.push({id,name:c.name,ic:c.ic,when:sel?`${DAYS[(sel.d.getDay()+6)%7]}, ${fmt(sel.d)} · ${sel.t}`:'Gün/saat birlikte belirlenecek',place:sel?sel.place:'',ts:sel?sel.d.getTime():0,ad:f.ad.value.trim()});
  save(L);mine()};
function load(){try{return JSON.parse(localStorage.getItem('hl_bookings')||'[]')}catch(e){return[]}}
function save(L){try{localStorage.setItem('hl_bookings',JSON.stringify(L))}catch(e){}}
function mine(){const now=Date.now();const L=load().filter(x=>!x.ts||x.ts>now-36e5*3);save(L);const box=document.getElementById('mine');box.hidden=!L.length;
  document.getElementById('mineList').innerHTML=L.map((x,k)=>`<div class="mi"><span class="ic">${x.ic}</span><div class="mt"><b>${x.name}</b><span>${x.when}${x.place?' · '+x.place:''}</span></div><button class="btn o sm" data-c="${k}">İptal et</button></div>`).join('');
  box.querySelectorAll('[data-c]').forEach(b=>b.onclick=async()=>{const x=load()[+b.dataset.c];
    if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Eminim, iptal et';b.classList.add('h');return}
    const t=`Merhaba Evra, rezervasyonumu iptal etmek istiyorum.\nDers: ${x.name}\nTarih: ${x.when}\nAd: ${x.ad||''}`;
    try{await navigator.clipboard.writeText(t)}catch(e){}
    const L2=load();L2.splice(+b.dataset.c,1);save(L2);mine();
    const n=document.createElement('p');n.className='mut';n.style.marginTop='10px';n.innerHTML='✅ İptal mesajınız kopyalandı. Açılan sohbette yapıştırıp bize gönderin.';box.appendChild(n);box.hidden=false;
    window.open(D.dm,'_blank','noopener')})}
mine();
})();
