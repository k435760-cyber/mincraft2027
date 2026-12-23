// ---------- Sound: everything is made by code, nothing is loaded ----------
let AC=null,busS=null,busM=null,noiseB=null,rainG=null,voices=0;
function audioOn(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();const cp=AC.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=5;cp.connect(AC.destination);busS=AC.createGain();busS.connect(cp);busM=AC.createGain();busM.connect(cp);
    const n=AC.sampleRate;noiseB=AC.createBuffer(1,n*2,n);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const s=AC.createBufferSource();s.buffer=noiseB;s.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=1500;f.Q.value=.35;rainG=AC.createGain();rainG.gain.value=0;s.connect(f);f.connect(rainG);rainG.connect(busS);s.start();setVol()}catch(e){AC=null;return}}
  soundUp()}
// phones also know the state 'interrupted' (a call, the lock screen), so everything but running and closed is woken
const soundUp=()=>{if(AC&&AC.state!=='running'&&AC.state!=='closed')AC.resume().catch(()=>{})};
function setVol(){if(!AC)return;busS.gain.value=opt.vol*opt.vol*.9;busM.gain.value=opt.vol*opt.music*opt.music*.8}
const audible=()=>AC&&AC.state==='running'&&opt.vol>0;
let sP=0,sV=1; // side and strength of the sound that is being made
function sendTo(g){let o=g;if(sP&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=clamp(sP,-.9,.9);g.connect(p);o=p}o.connect(busS)}
function nz(dur,f,q,vol,at=0,type='bandpass',f1=0){vol*=sV;if(vol<.004||voices>56)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseB;s.loop=true;b.type=type;b.frequency.setValueAtTime(f,t);if(f1)b.frequency.exponentialRampToValueAtTime(f1,t+dur);b.Q.value=q;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(b);b.connect(g);sendTo(g);s.start(t,Math.random()*1.8);s.stop(t+dur+.02);voices++;s.onended=()=>voices--}
function tn_(f0,f1,dur,vol,type='sine',at=0,atk=.008,vib=0){vol*=sV;if(vol<.004||voices>56)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(18,f1),t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+atk);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  if(vib){const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=vib;lg.gain.value=f0*.06;l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(t+dur)}let n=o;if(type==='sawtooth'||type==='square'){const b=AC.createBiquadFilter();b.type='lowpass';b.frequency.value=Math.min(6000,f0*6+500);o.connect(b);n=b}n.connect(g);sendTo(g);o.start(t);o.stop(t+dur+.03);voices++;o.onended=()=>voices--}
// material: noise colour, sharpness, a tone under it
const MSND={stone:[950,1.1,190],wood:[520,2,150],grass:[2500,.6,0],sand:[1700,.45,0],gravel:[1250,.6,110],glass:[3100,2.6,900],cloth:[900,.4,0],snow:[2100,.5,0],metal:[1500,4,420]};
const near=(p,far)=>{if(!p||p===pos){sP=0;return 1}const dx=p[0]-pos[0],dy=p[1]-pos[1]-1,dz=p[2]-pos[2],d=Math.hypot(dx,dy,dz),R=far||16;if(d>R)return 0;sP=d>.6?(dx*Math.cos(yaw)-dz*Math.sin(yaw))/d*.75:0;return Math.max(.02,1-d/R)};
function blockSound(k,b,p,v=1){if(!audible()||!b)return;const n=near(p);if(!n)return;sV=n*v;const M=MAT[b],[f,q,t]=MSND[M]||MSND.stone,j=.88+Math.random()*.24;
  if(k==='break'){nz(.2,f*.85*j,q,.62);nz(.13,f*1.5*j,q,.3,.035);if(t)tn_(t*j,t*.6,.12,.14,'triangle');if(M==='glass')for(let i=0;i<5;i++)tn_(2300+Math.random()*2200,1500,.14,.07,'triangle',i*.022)}
  else if(k==='place'){nz(.13,f*.8*j,q,.55);if(t)tn_(t*.8*j,t*.5,.08,.16,'triangle')}
  else{nz(.075,f*.7*j,q,.5);if(t)tn_(t*.7*j,t*.5,.05,.07,'triangle')}}
function stepSound(b){if(!audible()||!b||LIQ[b])return;const o=get(fl(pos[0]),fl(pos[1]+.05),fl(pos[2]));if(o===CARPET||o===SNOWLAYER)b=o;sP=(tickN&1?.12:-.12);sV=.19;const[f,q,t]=MSND[MAT[b]]||MSND.stone,j=.85+Math.random()*.3;nz(.085,f*.8*j,q,.6);nz(.05,f*1.6*j,q,.25,.03);if(t)tn_(t*.7*j,t*.45,.05,.1,'triangle')}
const VOICE={
  pig:(h,s)=>{const f=s==='idle'?330:s==='hurt'?620:480;for(let i=0;i<(s==='idle'?2:1);i++)tn_(f*h*(1-i*.08),f*h*(s==='die'?.4:.66),s==='die'?.5:.17,.26,'sawtooth',i*.2,.02,28)},
  cow:(h,s)=>tn_((s==='idle'?165:240)*h,(s==='die'?80:118)*h,s==='idle'?.9:.4,.3,'sawtooth',0,.09,s==='idle'?5:14),
  sheep:(h,s)=>tn_((s==='idle'?400:520)*h,(s==='die'?200:350)*h,s==='idle'?.6:.35,.22,'sawtooth',0,.03,17),
  chicken:(h,s)=>{const n=s==='idle'?3:2;for(let i=0;i<n;i++)tn_((s==='idle'?920:1350)*h,(s==='idle'?1280:800)*h,.07,.14,'square',i*.11,.006)},
  rabbit:(h,s)=>tn_(1500*h,1900*h,.07,.1,'sine'),wolf:(h,s)=>{if(s==='idle'){nz(.14,700*h,1.5,.24);nz(.14,620*h,1.5,.2,.24)}else{tn_(420*h,230*h,.18,.28,'sawtooth');nz(.1,900,1,.2)}},
  squid:(h,s)=>nz(.3,420*h,2,.3,0,'bandpass',240),
  zombie:(h,s)=>{const d=s==='idle'?.95:s==='die'?1:.34;tn_((s==='hurt'?160:112)*h,(s==='die'?48:82)*h,d,.3,'sawtooth',0,.1,s==='idle'?7:20);nz(d*.8,300*h,2,.14)},
  skeleton:(h,s)=>{const n=s==='idle'?4:s==='hurt'?3:8;for(let i=0;i<n;i++)nz(.045,(2100+Math.random()*1300)*h,6,.34,i*.065);tn_(240*h,170*h,.09,.1,'triangle')},
  spider:(h,s)=>{nz(s==='die'?.6:.34,(s==='idle'?1900:1300)*h,1.4,.24,0,'bandpass',600);nz(.2,3600,3,.12,.05)},
  puff:(h,s)=>s==='idle'?nz(.4,260,1.4,.12):(nz(.22,900*h,.8,.34),tn_(150*h,90*h,.2,.16,'triangle')),
  slime:(h,s)=>{tn_(180*h,95*h,.14,.26,'sine');nz(.12,380*h,1.2,.3)}};
const SND={
  hurt(){tn_(300,150,.17,.34,'triangle');nz(.09,800,1,.24)},fall(){nz(.12,380,.8,.5);tn_(140,70,.1,.26,'triangle')},fallbig(){nz(.2,300,.7,.7);tn_(120,50,.18,.4,'triangle');nz(.06,1900,2,.3,.04)},
  swim(){nz(.35,700,.6,.2,0,'bandpass',420)},splash(){nz(.5,900,.5,.45,0,'bandpass',500);nz(.3,2300,.7,.2,.05)},shield(){nz(.09,500,2,.6);tn_(180,90,.12,.4,'square')},
  level(){[523,659,784,1047,1319].forEach((f,i)=>tn_(f,f,.35,.15,'triangle',i*.07))},xp(){[784,1047].forEach((f,i)=>tn_(f,f,.22,.12,'triangle',i*.07))},orb(o){const f=1250*(.9+Math.random()*.7);tn_(f,f*1.35,.12,.12,'sine')},
  pop(o){const f=560+Math.random()*500;tn_(f,f*1.9,.06,.24,'sine')},pop2(){tn_(420,900,.07,.24,'sine')},plop(){tn_(480,260,.09,.24,'sine');nz(.05,1200,1,.1)},fizz(){nz(.55,4200,.6,.3,0,'highpass')},
  boom(){nz(1.5,220,.5,1.5,0,'lowpass',45);nz(.5,900,.5,.7);tn_(90,28,.9,.9,'sine')},fuse(){nz(1.4,3600,.8,.22,0,'highpass')},thunder(o){const d=o.far?.5:0;nz(2.8,o.far?170:420,.4,1.5,d,'lowpass',40);if(!o.far)nz(.4,1500,.5,.8);nz(1.9,120,.5,1,d+.6,'lowpass',38)},
  anvil(){tn_(880,860,.9,.22,'square');tn_(1320,1310,.7,.12,'square');nz(.05,3000,2,.4)},arrowhit(){nz(.06,1700,2,.5);tn_(260,140,.07,.22,'triangle')},ding(){tn_(1568,1568,.35,.2,'sine')},bow(){nz(.16,900,.9,.36,0,'bandpass',2600);tn_(210,420,.09,.14,'triangle')},throw(){nz(.13,900,1,.24,0,'bandpass',1800)},reel(){for(let i=0;i<4;i++)nz(.02,3200,4,.3,i*.05)},
  click(o){tn_(900,860,.035,.22,'square')},uiclick(){tn_(620,600,.045,.2,'square')},dooropen(){nz(.12,520,2.2,.6);tn_(150,110,.09,.2,'square',.03)},doorclose(){nz(.1,430,2.2,.7);tn_(120,80,.08,.26,'square')},gateopen(){nz(.1,640,2.4,.5);tn_(190,150,.07,.16,'square')},gateclose(){nz(.09,560,2.4,.6);tn_(150,110,.07,.2,'square')},
  irondoor(){nz(.12,1500,5,.5);tn_(420,300,.12,.16,'square')},irondoorc(){nz(.12,1300,5,.6);tn_(340,220,.12,.2,'square')},piston(){nz(.18,460,1.5,.6);tn_(130,75,.16,.26,'square')},chest(){nz(.25,380,2,.34,0,'bandpass',620);tn_(190,240,.18,.08,'triangle')},chestc(){nz(.16,420,1.6,.5);tn_(150,90,.09,.24,'triangle')},barrel(){nz(.16,560,1.6,.45);tn_(170,130,.1,.18,'triangle')},locked(){tn_(200,190,.05,.3,'square');tn_(200,190,.05,.3,'square',.1)},
  toolbreak(){nz(.18,1900,1.4,.5);tn_(950,240,.2,.26,'square')},hit(){nz(.085,800,.9,.62);tn_(180,90,.07,.3,'triangle')},hitweak(){nz(.06,620,.9,.34)},hitkb(){nz(.12,520,.8,.8);tn_(150,60,.12,.4,'triangle')},crit(){nz(.09,1300,1,.55);tn_(1500,2300,.1,.13,'triangle')},sweep(){nz(.2,1500,.8,.4,0,'bandpass',500)},
  place(){nz(.1,700,1.4,.5)},till(){nz(.14,1300,.6,.5);nz(.1,800,.6,.36,.07)},flint(){nz(.05,3800,2,.5);nz(.24,1500,.7,.24,.05)},bonemeal(){nz(.16,3000,.7,.3);tn_(900,1300,.1,.07,'sine',.03)},shear(){nz(.05,4600,3,.5);nz(.05,4000,3,.5,.1)},milk(){nz(.12,1500,1,.3);nz(.12,1300,1,.3,.17)},
  eat(){nz(.07,1500*(.8+Math.random()*.5),1.2,.55);nz(.04,2600,1.4,.24,.05)},drink(){tn_(330,520,.08,.2,'sine');tn_(300,480,.08,.16,'sine',.1)},burp(){tn_(150,95,.3,.34,'sawtooth',0,.02,30)},equip(){nz(.12,2100,1.2,.4);nz(.09,2900,1.8,.24,.06)},
  fill(){nz(.24,700,.8,.45,0,'bandpass',1500);tn_(300,560,.16,.14,'sine')},filllava(){nz(.35,280,1,.6,0,'lowpass',520)},empty(){nz(.3,1500,.7,.45,0,'bandpass',600)},emptylava(){nz(.4,420,1,.6,0,'lowpass',200)},enchant(){[660,880,990,1320].forEach((f,i)=>tn_(f,f*1.02,.6,.09,'sine',i*.09,.05,6));nz(.7,5200,1,.05)},
  crackle(){for(let i=0;i<3;i++)nz(.02+Math.random()*.03,1500+Math.random()*2600,2.5,.32,Math.random()*.4)},lavapop(){tn_(120,210,.09,.24,'sine');nz(.05,500,1,.2)},lava(){nz(1.3,110,.8,.34,0,'lowpass',70)},water(){nz(1.1,520+Math.random()*300,.7,.12,0,'bandpass',420)},drip(){tn_(1250,1900,.05,.1,'sine')},
  cave(){const f=[55,62,73,49][ri(4)];tn_(f,f*.94,5,.34,'sine',0,2);tn_(f*1.498,f*1.44,4.5,.16,'triangle',.7,1.8);nz(4,240,3,.1,.4,'bandpass',120);if(Math.random()<.5)tn_(f*8.1,f*7.4,2.4,.05,'sine',2,.8,3)},toast(){[784,988,1175].forEach((f,i)=>tn_(f,f,.4,.13,'triangle',i*.1))}};
function sfx(name,p,vol=1,o={}){if(!audible())return;const n=near(p,o.far?160:name==='boom'?64:Math.max(16,16*vol));if(!n)return;sV=Math.min(1.6,n*vol);if(name==='mob'){const f=VOICE[o.k];if(f)f((o.hi||1)*(.92+Math.random()*.16),o.how);return}const f=SND[name];if(f)f(o);sV=1;sP=0}
// a splash when something falls into the water
function splashIn(p,v,me){const s=Math.min(1,Math.sqrt(v[0]*v[0]*.2+v[1]*v[1]+v[2]*v[2]*.2)*(me?.35:.5)*2);if(s<.06)return;sfx('splash',me?pos:p,clamp(s,.15,1)*.9);const w=me?.3:.35,y=fl(p[1])+1;for(let i=0;i<4+s*22;i++){part('bubble',p[0]+rr(-w,w)*1.6,y-.1,p[2]+rr(-w,w)*1.6,v[0]*.5,v[1]*.3-Math.random()*.1,v[2]*.5,16);part('splash',p[0]+rr(-w,w)*1.6,y+.02,p[2]+rr(-w,w)*1.6,v[0]*.5+rr(-.03,.03),.08+Math.random()*.14*s,v[2]*.5+rr(-.03,.03),12)}}
// note block: the block underneath chooses the instrument
function playNote(x,y,z,n){part('note',x+.5,y+1.2,z+.5,0,.03,0,16,{tn:[clamp(Math.sin((n/24)*6.28)*.65+.35,0,1),clamp(Math.sin((n/24+.333)*6.28)*.65+.35,0,1),clamp(Math.sin((n/24+.667)*6.28)*.65+.35,0,1),1]});if(!audible())return;const k=near([x+.5,y+.5,z+.5],48);if(!k)return;sV=k*1.3;const f=185*2**(n/12),u=MAT[get(x,y-1,z)];
  if(u==='wood'){tn_(f/4,f/4,.5,.5,'triangle')}else if(u==='sand'||u==='gravel'){nz(.13,1200*2**(n/24),.7,.6)}else if(u==='glass'){nz(.05,4000*2**(n/24),2,.5)}else if(u==='stone'){tn_(f/2.4,f/6,.2,.9,'sine')}else if(u==='metal'){tn_(f*2,f*2,.9,.24,'sine');tn_(f*5.4,f*5.4,.4,.08,'sine')}else{tn_(f,f,.75,.34,'triangle');tn_(f*2,f*2,.35,.1,'sine')}sV=1;sP=0}
const ambRain=v=>{if(!AC||!rainG)return;const t=v*.42;if(Math.abs(rainG.gain.value-t)>.002)rainG.gain.setTargetAtTime(t,AC.currentTime,.1)};
// ---------- small life around the player: flames, smoke, drops, distant sounds ----------
let mood=0;
function nearTick(){if(title)return;const X=fl(pos[0]),Y=fl(pos[1]+1),Z=fl(pos[2]);for(let i=0;i<700;i++){const R=i<450?16:28,x=X+ri(R)-ri(R),y=Y+ri(R)-ri(R),z=Z+ri(R)-ri(R),b=get(x,y,z);if(b!==AIR&&NEAR_[b])NEAR_[b](x,y,z)}
  // eerie sounds in dark caves
  if(tickN%20===0){const e=eyePos(),l=lightAt(...e);if((l>>4)===0&&(l&15)<5&&e[1]<SEA)mood+=.018+.012*(5-(l&15))/5;else mood=Math.max(0,mood-.06);if(mood>=1){mood=-ri(2);sfx('cave',pos,.9)}}}
const topY=(x,y,z)=>{const m=metaAt(x,y,z);return m===0?[.5,.72,.5]:[.5-TLEAN[m][0]*.27,.92,.5-TLEAN[m][1]*.27]};
const NEAR_=[];NEAR_[TORCH]=(x,y,z)=>{const t=topY(x,y,z);part('smoke',x+t[0],y+t[1],z+t[2],0,.012,0,16,{s:.09});part('flame',x+t[0],y+t[1],z+t[2],0,.004,0,14,{s:.1})};
NEAR_[REDTORCH]=(x,y,z)=>{const t=topY(x,y,z);part('redp',x+t[0]+rr(-.1,.1),y+t[1]+rr(-.1,.1),z+t[2]+rr(-.1,.1),0,0,0,16,{tn:[1,.15,.08,1]})};
NEAR_[REDWIRE]=(x,y,z)=>{const m=metaAt(x,y,z);if(m&&Math.random()<.35)part('redp',x+Math.random(),y+.07,z+Math.random(),0,0,0,14,{tn:[.4+m/25,.1,.06,1]})};NEAR_[CANDLE]=(x,y,z)=>{const m=metaAt(x,y,z);if(!(m&4))return;const[a,b,h]=CANDP[m&3][ri((m&3)+1)];if(Math.random()<.4)part('smoke',x+(a+1)/16,y+(h+2.6)/16,z+(b+1)/16,0,.01,0,14,{s:.07});part('flame',x+(a+1)/16,y+(h+2)/16,z+(b+1)/16,0,.001,0,10,{s:.06})};NEAR_[BREWER]=(x,y,z)=>{const t=tiles.get(gk(x,y,z));if(t&&t.bt>0)part('smoke',x+rr(.4,.6),y+.9,z+rr(.4,.6),0,.01,0,16,{s:.1})};NEAR_[COMPARATOR]=(x,y,z)=>{if(metaAt(x,y,z)&8)part('redp',x+rr(.3,.7),y+.3,z+rr(.3,.7),0,0,0,14,{tn:[1,.15,.08,1]})};
NEAR_[REPEATER]=(x,y,z)=>{if(metaAt(x,y,z)&16)part('redp',x+rr(.3,.7),y+.4,z+rr(.3,.7),0,0,0,14,{tn:[1,.15,.08,1]})};
const oven=(x,y,z)=>{const t=tiles.get(gk(x,y,z));if(!t||t.t!=='f'||t.burn<=0)return;const f=F4[D2F[metaAt(x,y,z)&7]]||F4[2],s=rr(-.3,.3),px=x+.5+f[0]*.53+(f[0]?0:s),pz=z+.5+f[1]*.53+(f[1]?0:s),py=y+rr(.05,.4);part('smoke',px,py,pz,0,.01,0,14,{s:.12});part('flame',px,py,pz,0,0,0,10,{s:.09});if(ri(9)===0)sfx('crackle',[x+.5,y+.5,z+.5],.6)};NEAR_[FURNACE_ON]=NEAR_[SMOKER_ON]=NEAR_[BLAST_ON]=oven;
NEAR_[CAMPFIRE]=(x,y,z)=>{part('smoke',x+rr(.3,.7),y+rr(.6,1),z+rr(.3,.7),rr(-.003,.003),.055,rr(-.003,.003),70,{s:.34,g:0,sh:0,tn:[1.6,1.6,1.6,1]});if(ri(4)===0)sfx('crackle',[x+.5,y+.5,z+.5],.7);if(ri(5)===0)part('lava',x+.5,y+.5,z+.5,rr(-.06,.06),.14,rr(-.06,.06),20,{tn:[1,.55,.1,1]})};
NEAR_[FIRE]=(x,y,z)=>{part('smoke',x+Math.random(),y+rr(.5,1),z+Math.random(),0,.03,0,24,{s:.26});if(ri(7)===0)sfx('crackle',[x+.5,y+.5,z+.5],.9)};
NEAR_[LAVA]=(x,y,z)=>{if(get(x,y+1,z)!==AIR)return;if(ri(60)===0){part('lava',x+Math.random(),y+1,z+Math.random(),rr(-.09,.09),.26,rr(-.09,.09),36,{tn:[1,.6,.12,1]});sfx('lavapop',[x+.5,y+1,z+.5],.5)}if(ri(260)===0)sfx('lava',[x+.5,y+.5,z+.5],.6)};
NEAR_[WATER]=(x,y,z)=>{const m=metaAt(x,y,z);if(m>0&&m<8){if(ri(80)===0)sfx('water',[x+.5,y+.5,z+.5],.9)}else if(ri(14)===0&&pl.headW)part('bubble',x+Math.random(),y+Math.random(),z+Math.random(),0,.004,0,26)};
NEAR_[LEAVES]=(x,y,z)=>{if((metaAt(x,y,z)&7)===3&&ri(12)===0&&get(x,y-1,z)===AIR)part('crumb',x+Math.random(),y-.05,z+Math.random(),rr(-.015,.015),-.015,rr(-.015,.015),110,{t:T.white,u:5,v:5,w:3,s:.055,g:.0006,tn:[.98,.72,.84,1]})};
NEAR_[MAGMA]=(x,y,z)=>{if(get(x,y+1,z)===WATER)part('bubble',x+Math.random(),y+1.05,z+Math.random(),0,.06,0,24)};
NEAR_[ENCHTABLE]=(x,y,z)=>{for(let i=0;i<2;i++){const a=ri(5)-2,b=Math.abs(a)===2?ri(5)-2:(ri(2)*4-2),c=ri(2);if(get(x+a,y+c,z+b)===BOOKSHELF)part('ench',x+.5+a+rr(-.3,.3),y+c+rr(.2,.8),z+.5+b+rr(-.3,.3),-a*.035,(1.2-c)*.03,-b*.035,30,{tn:[.8,.75,1,1],s:.09})}};
for(const b of[STONE,DEEPSLATE])NEAR_[b]=(x,y,z)=>{if(ri(26)===0&&get(x,y-1,z)===AIR&&get(x,y+1,z)===WATER){part('drip',x+Math.random(),y-.04,z+Math.random(),0,0,0,40,{tn:[.5,.65,1,1]});sfx('drip',[x+.5,y-1,z+.5],.5)}};
// ---------- quiet music, composed on the fly ----------
let mus={t:0,end:0,wait:20};
function piano(f,t,v,d=3){const o=AC.createOscillator(),o2=AC.createOscillator(),g=AC.createGain(),g2=AC.createGain(),b=AC.createBiquadFilter();b.type='lowpass';b.frequency.value=Math.min(4200,f*5);o.type='triangle';o.frequency.value=f;o2.type='sine';o2.frequency.value=f*2.003;g2.gain.value=.22;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.018);g.gain.exponentialRampToValueAtTime(v*.32,t+.5);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(b);o2.connect(g2);g2.connect(b);b.connect(g);g.connect(busM);if(mus.dl)g.connect(mus.dl);o.start(t);o2.start(t);o.stop(t+d+.05);o2.stop(t+d+.05)}
function musicTick(){if(!AC||AC.state!=='running'||!opt.music||!opt.vol)return;const now=AC.currentTime;if(discNear()){mus.on=false;mus.wait=now+25;return}
  if(!mus.dl){const d=AC.createDelay(1),fb=AC.createGain(),w=AC.createGain(),b=AC.createBiquadFilter();d.delayTime.value=.43;fb.gain.value=.42;w.gain.value=.5;b.type='lowpass';b.frequency.value=1800;d.connect(b);b.connect(fb);fb.connect(d);b.connect(w);w.connect(busM);mus.dl=d}
  if(!mus.on){if(now<mus.wait)return;const night=!title&&isNight();Object.assign(mus,{on:true,t:now+.3,i:0,beat:rr(.58,.86),key:[196,220,174.6,164.8,185][ri(5)],mi:night||Math.random()<.3,prog:Array.from({length:4},()=>ri(5)),bars:14+ri(14),last:4,rest:Math.random()});mus.prog[0]=0}
  const SC=mus.mi?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11],PR=[0,5,3,4,2],hz=(d,o)=>mus.key*2**(o+fl(d/7)+SC[(d%7+7)%7]/12);
  while(mus.on&&mus.t<now+1.2){const bar=fl(mus.i/8),st=mus.i%8;if(bar>=mus.bars){mus.on=false;mus.wait=now+110+Math.random()*200;break}const c=PR[mus.prog[fl(bar)%4]],soft=bar<2||bar>mus.bars-3?.7:1;
    if(st===0){piano(hz(c,-1),mus.t,.17*soft,4.5);piano(hz(c+4,-1),mus.t+.02,.09*soft,4)}if(st===4&&Math.random()<.7)piano(hz(c+2,0),mus.t,.08*soft,3);
    if(bar>0&&Math.random()<(st%2?.22:.5)){const T0=[c,c+2,c+4,c+7,c+9];let d=T0[ri(5)];if(Math.abs(d-mus.last)>5)d=mus.last+(d>mus.last?2:-2);mus.last=d;piano(hz(d,1),mus.t+rr(0,.02),rr(.07,.13)*soft,2.8)}mus.i++;mus.t+=mus.beat/ (1+0)*.5*(1+Math.sin(mus.i*.7)*.015)}}
