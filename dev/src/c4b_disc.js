// ---------- More sounds, and the tunes of the music discs (written by code, each from its own seed) ----------
Object.assign(SND,{
  strip(){nz(.16,900,.9,.6,0,'bandpass',1700);nz(.08,500,1.6,.4,.05)},scrape(){nz(.14,2600,2,.45,0,'bandpass',4200);tn_(1500,2100,.09,.08,'triangle')},bell(){for(const[f,v,d]of[[520,.34,2.2],[1040,.2,1.6],[1310,.12,1.1],[2090,.07,.6]])tn_(f,f*.995,d,v,'sine',0,.004)},
  brew(){for(let i=0;i<7;i++)tn_(300+Math.random()*500,700+Math.random()*500,.08,.12,'sine',i*.07);nz(.5,1800,.7,.14)},grind(){nz(.55,3400,1.6,.4,0,'bandpass',2400);nz(.5,1500,1.2,.24,.04)},cut(){nz(.3,4200,2.4,.4);nz(.24,2600,2,.3,.05)},glassbreak(){nz(.14,3400,1.6,.5);for(let i=0;i<6;i++)tn_(2200+Math.random()*2400,1400,.14,.07,'triangle',i*.02)},
  page(){nz(.12,2600,.8,.28,0,'bandpass',1500)},coin(){tn_(1250,1300,.12,.14,'triangle');tn_(1700,1720,.16,.1,'triangle',.05)},spy(){nz(.08,1800,1.4,.2);tn_(800,1100,.06,.08,'triangle')}});
const DSC=new Map(),discOn=k=>DSC.has(k);
// speed, key, minor, instruments of tune and chords, drums, steps in the pattern
const DISCP=[{b:96,k:196,i:'bell',c:'pad',d:0},{b:66,k:110,m:1,i:'pluck',c:'pad',d:0},{b:128,k:261.6,i:'pluck',c:'pluck',d:1},{b:78,k:174.6,m:1,i:'bell',c:'pluck',d:0},{b:104,k:146.8,i:'pluck',c:'pad',d:1},{b:84,k:220,m:1,i:'bell',c:'pad',d:1},{b:140,k:233,i:'chip',c:'pluck',d:1},{b:112,k:130.8,m:1,i:'chip',c:'chip',d:1}];
function discSong(v){const p=DISCP[v]||DISCP[0],r=rng(90210+v*7717),st=30/p.b,S=p.m?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11],hz=(d,o)=>p.k*2**(o+fl(d/7)+S[(d%7+7)%7]/12),L=[];
  const prog=()=>{const G=p.m?[[0,5,2,6],[0,3,5,4],[0,5,3,4],[0,2,5,6]]:[[0,4,5,3],[0,5,3,4],[0,3,5,4],[0,2,3,4]];return G[r()*G.length|0]},motif=()=>{let d=[0,2,4][r()*3|0];return Array.from({length:16},(_,i)=>{if(r()<(i%4===0?.12:i%2?.62:.36))return null;d+=[-2,-1,-1,0,1,1,2][r()*7|0];d=clamp(d,-3,9);return d})};
  const A={c:prog(),m:motif(),n:motif()},B={c:prog(),m:motif(),n:motif()},form=[0,A,A,B,A,A,B,A,0],bar=st*8;let t=0;
  form.forEach((P,q)=>{const Q=P||A;for(let b=0;b<4;b++,t+=bar){const c=Q.c[b],soft=P?1:.7;L.push([t,hz(c,-2),bar*.9,.3*soft,'bass']);if(P)L.push([t+st*4,hz(c+(b&1?4:0),-2),bar*.4,.24,'bass']);
      if(p.c==='pad')for(const x of[0,2,4])L.push([t,hz(c+x,-1),bar,.07*soft,'pad']);else for(let i=0;i<8;i+=2)for(const x of i%4?[2,4]:[0])L.push([t+i*st,hz(c+x,-1),st*2,.1*soft,p.c]);
      if(P)for(let i=0;i<8;i++){const d=(b&2?Q.n:Q.m)[(b&1)*8+i];if(d===null)continue;L.push([t+i*st,hz(c*0+d+(i===0?c%2:0),q>=5&&P===A?1:0),st*3,.2,p.i])}
      if(p.d&&P)for(let i=0;i<8;i++){if(i%4===0)L.push([t+i*st,0,.12,.4,'kick']);if(i%2)L.push([t+i*st,0,.04,.09,'hat']);if(i===4)L.push([t+i*st,0,.1,.2,'snare'])}}});
  L.sort((a,b)=>a[0]-b[0]);return{L,len:t+2}}
function discNote(g,[t,f,d,v,i],t0){const at=t0+t,G=AC.createGain(),o=AC.createOscillator(),env=(a,pk,e)=>{G.gain.setValueAtTime(.0001,at);G.gain.exponentialRampToValueAtTime(pk,at+a);G.gain.exponentialRampToValueAtTime(.0001,at+e)};G.connect(g);
  if(i==='hat'||i==='snare'){const s=AC.createBufferSource(),b=AC.createBiquadFilter();s.buffer=noiseB;b.type=i==='hat'?'highpass':'bandpass';b.frequency.value=i==='hat'?7000:1900;s.connect(b);b.connect(G);env(.002,v,d);s.start(at,Math.random());s.stop(at+d+.02);return}
  if(i==='kick'){o.frequency.setValueAtTime(130,at);o.frequency.exponentialRampToValueAtTime(40,at+d);o.connect(G);env(.004,v,d*1.6);o.start(at);o.stop(at+d*1.7);return}
  o.frequency.value=f;let n=o,e=d;if(i==='bass'){o.type='triangle';env(.012,v,e)}else if(i==='pad'){o.type='sawtooth';const b=AC.createBiquadFilter();b.type='lowpass';b.frequency.value=f*3;o.connect(b);n=b;env(d*.3,v,e*1.15)}else if(i==='chip'){o.type='square';env(.004,v*.32,e*.6)}else if(i==='bell'){o.type='sine';const o2=AC.createOscillator(),g2=AC.createGain();o2.frequency.value=f*3.01;g2.gain.value=.3;o2.connect(g2);g2.connect(G);o2.start(at);o2.stop(at+e*.8);env(.004,v,e*1.5)}else{o.type='triangle';const b=AC.createBiquadFilter();b.type='lowpass';b.frequency.setValueAtTime(f*7,at);b.frequency.exponentialRampToValueAtTime(f*1.5,at+e*.7);o.connect(b);n=b;env(.005,v,e)}
  n.connect(G);o.start(at);o.stop(at+e*1.6+.05)}
const SONGS=[];
function playDisc(x,y,z,v){const k=gk(x,y,z);stopDisc(k);const s=SONGS[v]||(SONGS[v]=discSong(v));DSC.set(k,{v,s,i:0,p:mid(x,y,z),t0:0,end:tickN+Math.ceil(s.len*20),g:null});say('♪ '+DISCS[v][0],3)}
function stopDisc(k){const d=DSC.get(k);if(!d)return;DSC.delete(k);if(d.g){try{d.g.gain.setTargetAtTime(0,AC.currentTime,.04);setTimeout(()=>d.g.disconnect(),400)}catch(_){}}}
// while the game stands still the record stands still too: afterwards it goes on where it was
let discAt=0;function discTick(){const now=AC?AC.currentTime:0,gap=now-discAt;discAt=now;for(const[k,d]of DSC){if(gap>1&&d.g)d.t0+=gap;if(tickN>=d.end||!loaded(fl(d.p[0]),fl(d.p[2]))){stopDisc(k);continue}if(tickN%20===0)part('note',d.p[0],d.p[1]+.75,d.p[2],0,.03,0,16,{tn:[Math.random(),Math.random(),Math.random(),1]});if(!audible())continue;
    const q=Math.max(0,1-dist3(d.p,pos)/64);if(!d.g){d.g=AC.createGain();d.g.gain.value=0;d.g.connect(busS);d.t0=AC.currentTime+.15-(d.s.len-(d.end-tickN)/20);while(d.i<d.s.L.length&&d.t0+d.s.L[d.i][0]<AC.currentTime)d.i++}d.vol=q*q;if(tickN%4===0)d.g.gain.setTargetAtTime(q*q*1.1,AC.currentTime,.1);
    while(d.i<d.s.L.length&&d.t0+d.s.L[d.i][0]<AC.currentTime+.4){const n=d.s.L[d.i++];if(q>0&&d.t0+n[0]>AC.currentTime-.02)discNote(d.g,n,d.t0)}}}
const discNear=()=>{for(const d of DSC.values())if((d.vol||0)>.03)return true;return false};
