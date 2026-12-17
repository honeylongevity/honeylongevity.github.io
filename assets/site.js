// shared helpers — all data stays on this device (localStorage)
const HL={
  load(k,d){try{return JSON.parse(localStorage.getItem('hl_'+k))??d}catch(e){return d}},
  save(k,v){try{localStorage.setItem('hl_'+k,JSON.stringify(v))}catch(e){}},
  beep(f=880,ms=90){try{const a=HL.ac||(HL.ac=new (window.AudioContext||window.webkitAudioContext)());const o=a.createOscillator(),g=a.createGain();o.frequency.value=f;g.gain.value=.08;o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+ms/1000)}catch(e){}},
  vib(ms=30){try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}},
  date(){return new Date().toLocaleDateString('tr-TR',{day:'numeric',month:'short'})}
};
