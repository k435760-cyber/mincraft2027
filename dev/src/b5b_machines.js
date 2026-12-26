// ---------- Machines: parts that measure, move items or react ----------
// MACH marks the blocks handled here, MT holds the places that are looked at every tick
const MACH=new Uint8Array(NB);for(const b of[COMPARATOR,OBSERVER,DAYSENS,TARGET,DRAIL,HOOK,TRIPW,HOPPER,DISPENSER,DROPPER,CBULB,CROD,SPONGE,BELL,LECTERN,BREWER,JUKEBOX,HIVE])MACH[b]=1;
const MT=new Set(),MTB=new Set([HOPPER,COMPARATOR,DAYSENS,BREWER,JUKEBOX,HIVE]),RODS=new Set(),OBS=new Set(),afterMach=[],BOXN={[HOPPER]:5,[DISPENSER]:9,[DROPPER]:9,[JUKEBOX]:1,[LECTERN]:1,[FRAME]:1,[BREWER]:5};
const mid=(x,y,z)=>[x+.5,y+.5,z+.5];
function machPut(x,y,z,ob,om,nb){const k=gk(x,y,z);if(MTB.has(nb))MT.add(k);else MT.delete(k);if(nb===CROD)RODS.add(k);else RODS.delete(k);if(nb===OBSERVER)OBS.add(k);else OBS.delete(k);
  if(ob===TRIPW||nb===TRIPW){const cut=ob===TRIPW&&(om&4)>0&&!softCut;afterMach.push(()=>tripHooks(x,y,z,cut))}else if(nb===HOOK)afterMach.push(()=>hookLook(x,y,z));else if(ob===HOOK&&om&4)afterMach.push(()=>{const f=F4[om&3];for(let i=1;i<42;i++){const X=x+f[0]*i,Z=z+f[1]*i,b=get(X,y,Z);if(b===TRIPW)setBlock(X,y,Z,b,metaAt(X,y,Z)&~4,1);else{if(b===HOOK)hookLook(X,y,Z);break}}});
  if(ob===JUKEBOX&&nb!==JUKEBOX)stopDisc(k)}
let softCut=false; // shears take a string away without pulling it
function machChanged(x,y,z,b,m){switch(b){
  case COMPARATOR:if(compOut(x,y,z,m)!==m>>4)plan(x,y,z,b,2);break;
  case HOPPER:{const p=powered(x,y,z);if(p!==!!(m&8))setBlock(x,y,z,b,m^8,1);break}
  case DISPENSER:case DROPPER:{const p=powered(x,y,z)||powered(x,y+1,z);if(p&&!(m&8)){setBlock(x,y,z,b,m|8,1);plan(x,y,z,b,4)}else if(!p&&m&8)setBlock(x,y,z,b,m&~8,1);break}
  case CBULB:{const p=powered(x,y,z);if(p!==!!(m&16)){setBlock(x,y,z,b,p?(m|16)^8:m&~16);if(p)sfx('click',mid(x,y,z),.4,{hi:m&8?.7:1.1})}break}
  case BELL:{const p=powered(x,y,z);if(p!==!!(m&16)){setBlock(x,y,z,b,m^16,1);if(p)ringBell(x,y,z)}break}
  case SPONGE:if(!(m&1))soak(x,y,z);break}}
function machPlanned(x,y,z,b,m){switch(b){
  case FROSTED:{let n=0;for(const d of DIRS)if(get(x+d[0],y+d[1],z+d[2])===FROSTED)n++;if((ri(3)===0||n<4)&&lightNow(x,y,z)>10-(m&3)){if((m&3)<3)setBlock(x,y,z,b,m+1,1);else{setBlock(x,y,z,WATER);for(const d of DIRS){const X=x+d[0],Y=y+d[1],Z=z+d[2],q=metaAt(X,Y,Z);if(get(X,Y,Z)===FROSTED){if((q&3)<3)setBlock(X,Y,Z,FROSTED,q+1,1);plan(X,Y,Z,FROSTED,20+ri(21))}}break}}plan(x,y,z,b,20+ri(21));break}
  case COMPARATOR:{const p=compOut(x,y,z,m);if(p!==m>>4&&!thingsHere(x,z))plan(x,y,z,b,4);else if(p!==m>>4){setBlock(x,y,z,b,m&7|(p?8:0)|p<<4);powerFrom(x,y,z,F2D[m&3])}break}
  case OBSERVER:if(m&8)setBlock(x,y,z,b,m&7,1);else{setBlock(x,y,z,b,m|8,1);plan(x,y,z,b,2)}powerFrom(x,y,z,OPP[m&7]);break;
  case TARGET:if(m){setBlock(x,y,z,b,0);powerFrom(x,y,z)}break;case LECTERN:if(m&8){setBlock(x,y,z,b,m&~8);powerFrom(x,y,z,3)}break;
  case CROD:if(m&8){setBlock(x,y,z,b,m&7);powerFrom(x,y,z,OPP[m&7])}break;
  case DRAIL:if(m&8){if(cartOn(x,y,z)||!thingsHere(x,z))plan(x,y,z,b,20);else{setBlock(x,y,z,b,m&7);powerFrom(x,y,z,3)}}break;
  case TRIPW:if(m&1){if(tripLoad(x,y,z,m)||!thingsHere(x,z))plan(x,y,z,b,10);else{setBlock(x,y,z,b,m&~1,1);tripHooks(x,y,z)}}break;case HOOK:hookLook(x,y,z);break;
  case BELL:if(m&32){const q=bells.get(gk(x,y,z)),n=q?q.t+50-tickN:0;if(n>0)plan(x,y,z,b,n);else{bells.delete(gk(x,y,z));setBlock(x,y,z,b,m&~32,1)}}break;case DISPENSER:case DROPPER:fireBox(x,y,z,b,m);break}}
function machTick(){while(afterMach.length)afterMach.shift()();for(const k of MT){const[x,y,z]=unpack(k);if(!loaded(x,z)){MT.delete(k);continue}const b=get(x,y,z),m=metaAt(x,y,z);switch(b){
    case HOPPER:hopTick(x,y,z,m);break;case COMPARATOR:if((tickN&1)===0&&compOut(x,y,z,m)!==m>>4)plan(x,y,z,b,2);break;case BREWER:brewTick(x,y,z,m);break;case JUKEBOX:break;case HIVE:if(tickN%20===0)hiveTick(x,y,z,m);break;
    case DAYSENS:if(tickN%20===0&&litHere(x,z)){const p=dayPower(x,y,z,m&16);if(p!==(m&15)){setBlock(x,y,z,b,m&16|p);powerFrom(x,y,z,3)}}break;default:MT.delete(k)}}}
// ---------- measuring ----------
const fillOf=L=>{let s=0,any=false;for(const q of L)if(q){s+=q.n/maxStack(q.id);any=true}return any?fl(1+s/L.length*14):0};
// what a comparator reads from a block, -1 when there is nothing to read
function signalOf(x,y,z){const b=get(x,y,z),m=metaAt(x,y,z),nw=b===CHSHELF||b===LECTERN||b===WSHELF?signalNew(x,y,z,b):-1;if(nw>=0)return nw;switch(b){case CAKE:return(7-m)*2;case CAULDRON:return m&3;case COMPOSTER:return Math.min(8,m);case HIVE:return m>>3&7;case CBULB:return m&8?15:0;
  case JUKEBOX:{const t=tiles.get(gk(x,y,z));return t&&t.s[0]?1+vr(t.s[0].id)*2:0}case DRAIL:{const c=cartOn(x,y,z);return c&&c.s?fillOf(c.s):0}}
  const I=boxOf(x,y,z);return I?fillOf(Array.from({length:I.n},(_,i)=>I.get(i))):-1}
function compOut(x,y,z,m){const f=OP4[m&3],d=F2D[f],X=x+F4[f][0],Z=z+F4[f][1];let r=fromDir(x,y,z,d);const q=signalOf(X,y,Z);if(q>=0)r=q;else if(r<15&&OPQ[get(X,y,Z)]){const X2=X+F4[f][0],Z2=Z+F4[f][1];let n=signalOf(X2,y,Z2);if(get(X2,y,Z2)===FRAME&&metaAt(X2,y,Z2)===d){const t=tiles.get(gk(X2,y,Z2));n=t&&t.s[0]?(t.r||0)+1:0}if(n>=0)r=n}
  if(!r)return 0;let s=0;for(const g of[CW4[m&3],CCW4[m&3]]){const a=x+F4[g][0],c=z+F4[g][1],b=get(a,y,c),n=metaAt(a,y,c);s=Math.max(s,b===REDWIRE?n&15:b===MINERAL&&n===5?15:givesStrong(b,n,F2D[OP4[g]]))}
  return m&4?Math.max(0,r-s):s>r?0:r}
function dayPower(x,y,z,inv){let i=(lightAt(x,y,z)>>4)-darkN;if(inv)i=15-i;else if(i>0){let a=sunAngle(dayT)*Math.PI*2;a+=((a<Math.PI?0:Math.PI*2)-a)*.2;i=Math.round(i*Math.cos(a))}return clamp(i,0,15)}
// an observer sees every change of the block in front of its face
function obsSee(x,y,z){for(let d=0;d<6;d++){const X=x+DIRS[d][0],Y=y+DIRS[d][1],Z=z+DIRS[d][2];if(get(X,Y,Z)===OBSERVER){const m=metaAt(X,Y,Z);if((m&7)===OPP[d]&&!(m&8))plan(X,Y,Z,OBSERVER,2)}}}
// the nearer the middle, the stronger
function hitTarget(p,at,t){const[x,y,z]=p;if(get(x,y,z)!==TARGET||metaAt(x,y,z))return;const d=[0,1,2].map(i=>Math.abs(at[i]-p[i]-.5)).sort((a,b)=>b-a),n=Math.max(1,Math.ceil(15*clamp((.5-d[1])/.5,0,1)));setBlock(x,y,z,TARGET,n);powerFrom(x,y,z);plan(x,y,z,TARGET,t);if(n===15)adv('target')}
const cartOn=(x,y,z)=>ents.find(e=>e.t==='cart'&&!e.dead&&fl(e.p[0])===x&&fl(e.p[2])===z&&Math.abs(e.p[1]-y)<.7);
function pressRail(x,y,z){const m=metaAt(x,y,z);if(m&8)return;setBlock(x,y,z,DRAIL,m|8);powerFrom(x,y,z,3);plan(x,y,z,DRAIL,20)}
// ---------- strings between two hooks ----------
// -1: the string runs into land that is not there
function tripEnd(x,y,z){const m=metaAt(x,y,z),f=F4[m&3];for(let i=1;i<42;i++){const b=get(x+f[0]*i,y,z+f[1]*i);if(!ready(x+f[0]*i,z+f[1]*i))return -1;if(b===HOOK)return i>1&&(metaAt(x+f[0]*i,y,z+f[1]*i)&3)===OP4[m&3]?i:0;if(b!==TRIPW)return 0}return 0}
function hookSet(x,y,z,at,on){const m=metaAt(x,y,z),n=m&3|(at?4:0)|(on?8:0);if(n===m)return;setBlock(x,y,z,HOOK,n,1);if((n^m)&8)powerFrom(x,y,z,F2D[OP4[m&3]]);if((n^m)&12)sfx('click',mid(x,y,z),.4,{hi:on?1:.8})}
function hookLook(x,y,z){if(get(x,y,z)!==HOOK)return;const m=metaAt(x,y,z),f=F4[m&3],n=tripEnd(x,y,z);if(n<0){owe(gk(x,y,z),x,z);return}let on=false;for(let i=1;i<n;i++)if(metaAt(x+f[0]*i,y,z+f[1]*i)&1)on=true;for(let i=1;i<(n||42);i++){const X=x+f[0]*i,Z=z+f[1]*i,w=metaAt(X,y,Z);if(get(X,y,Z)!==TRIPW)break;if(!!(w&4)!==n>0)setBlock(X,y,Z,TRIPW,n?w|4:w&~4,1)}
  hookSet(x,y,z,n>0,on);if(n)hookSet(x+f[0]*n,y,z+f[1]*n,true,on)}
// the hooks at the ends of the line through a cell; cut: the line was torn, they give one short signal
function tripHooks(x,y,z,cut){for(let f=0;f<4;f++)for(let i=1;i<42;i++){const X=x+F4[f][0]*i,Z=z+F4[f][1]*i,b=get(X,y,Z);if(b===TRIPW)continue;if(b===HOOK&&(metaAt(X,y,Z)&3)===OP4[f]){if(cut){hookSet(X,y,Z,true,true);plan(X,y,Z,HOOK,10)}else hookLook(X,y,Z)}break}}
function tripLoad(x,y,z,m){const y0=y+(m&4?.0625:0),y1=y+(m&4?.156:.5),on=(p,w,h)=>p[0]+w>x&&p[0]-w<x+1&&p[2]+w>z&&p[2]-w<z+1&&p[1]<y1&&p[1]+h>y0;return!pl.dead&&!pl.fly&&on(pos,.3,pl.h)||mobs.some(q=>!q.dead&&q.k!=='bat'&&on(q.p,q.w,q.h))||ents.some(e=>!e.dead&&e.t!=='xp'&&e.t!=='bobber'&&on(e.p,e.w,e.h))}
function pullTrip(x,y,z){const m=metaAt(x,y,z);if(m&1||!tripLoad(x,y,z,m))return;setBlock(x,y,z,TRIPW,m|1,1);plan(x,y,z,TRIPW,10);tripHooks(x,y,z)}
// ---------- everything that holds things, seen as numbered places ----------
// may(i,s,d): may s go into place i when it moves in direction d; out(i,d): may it be taken in direction d
const boxL=A=>{const n=A.length*A[0].length,w=A[0].length;return{n,get:i=>A[fl(i/w)][i%w],set:(i,v)=>{A[fl(i/w)][i%w]=v},may:()=>true,out:()=>true}};
function openChest(x,y,z){const r=chestRec(x,y,z),m=metaAt(x,y,z);if(get(x,y,z)===CHEST&&m&32)setBlock(x,y,z,CHEST,m&~32,1);return r}
function boxOf(x,y,z){const b=get(x,y,z);switch(b){
  case DPOT:case WSHELF:case CHSHELF:return boxNew(x,y,z,b);case CHEST:case CCHEST:{const m=metaAt(x,y,z),A=[openChest(x,y,z).s];if(m&24){const[dx,dz]=chestSide(m);if(get(x+dx,y,z+dz)===b)A.push(openChest(x+dx,y,z+dz).s)}return boxL(A)}
  case BARREL:case HOPPER:case DISPENSER:case DROPPER:return boxL([openChest(x,y,z).s]);
  case FURNACE:case FURNACE_ON:case SMOKER:case SMOKER_ON:case BLAST:case BLAST_ON:{const r=furnRec(gk(x,y,z)),K=['in','fuel','out'];return{n:3,get:i=>r[K[i]],set:(i,v)=>{r[K[i]]=v},may:(i,s,d)=>d===3?i===0:i===1&&(fuelOf(s.id)>0||s.id===BUCKET&&!r.fuel),out:i=>i===2||i===1&&!!r.fuel&&(r.fuel.id===BUCKET||r.fuel.id===WBUCKET)}}
  case BREWER:{const r=chestRec(x,y,z);return{n:5,get:i=>r.s[i],set:(i,v)=>{r.s[i]=v;brewLook(x,y,z)},may:(i,s,d)=>d===3?i===3&&isBrewStuff(s.id):i<3?!r.s[i]&&isBottle(s.id):i===4&&s.id===EMBER,out:i=>i<3}}
  case COMPOSTER:{const m=metaAt(x,y,z);return{n:1,get:()=>m>=8?mk(BONEMEAL):null,set:()=>setBlock(x,y,z,COMPOSTER,0),may:()=>false,out:()=>m>=8,eat:s=>{const c=compostOf(s.id);if(!c||m>=7)return false;if(Math.random()<c||m===0)setBlock(x,y,z,COMPOSTER,m+1===7?8:m+1);return true}}}
  case JUKEBOX:{const r=chestRec(x,y,z);return{n:1,get:()=>r.s[0],set:(i,v)=>{r.s[0]=v;if(v)playDisc(x,y,z,vr(v.id));else stopDisc(gk(x,y,z))},may:(i,s)=>bs(s.id)===DISC,out:()=>!discOn(gk(x,y,z))}}}
  return null}
const cartBox=(x,y,z)=>{const e=ents.find(e=>e.t==='cart'&&!e.dead&&e.s&&Math.abs(e.p[0]-x-.5)<.8&&Math.abs(e.p[2]-z-.5)<.8&&e.p[1]>y-.4&&e.p[1]<y+1);return e?boxL([e.s]):null};
// one piece goes into the first place that takes it
function putOne(I,s,d){if(I.eat)return d===3&&I.eat(s);for(let i=0;i<I.n;i++){const q=I.get(i);if(!I.may(i,s,d))continue;if(!q){I.set(i,{...s,n:1});return true}if(canMerge(q,s)&&q.n<maxStack(q.id)){I.set(i,{...q,n:q.n+1});return true}}return false}
const lessOne=s=>s.n>1?{...s,n:s.n-1}:null;
// one piece moves from a box into a list of places
function pullOne(I,to,d){for(let i=0;i<I.n;i++){const s=I.get(i);if(s&&I.out(i,d)&&putOne(boxL([to]),s,d)){I.set(i,lessOne(s));return true}}return false}
// loose things above fall in, as many as there is room for
function suckIn(L,x0,y0,z0,x1,y1,z1){const I=boxL([L]);for(const e of ents)if(e.t==='item'&&!e.dead&&e.p[0]+.125>x0&&e.p[0]-.125<x1&&e.p[2]+.125>z0&&e.p[2]-.125<z1&&e.p[1]+.25>y0&&e.p[1]<y1){let k=0;while(e.s.n>0&&putOne(I,e.s,3)){e.s={...e.s,n:e.s.n-1};k++}if(e.s.n<=0)e.dead=true;if(k)return true}return false}
function hopTick(x,y,z,m){const t=chestRec(x,y,z);t.tt=tickN;if(t.cd>0&&--t.cd>0)return;t.cd=0;if(m&8)return;const d=m&7,D=DIRS[d],L=t.s;let did=false;
  const i=L.findIndex(Boolean);if(i>=0){const X=x+D[0],Y=y+D[1],Z=z+D[2],I=boxOf(X,Y,Z)||cartBox(X,Y,Z);if(I){const next=get(X,Y,Z)===HOPPER?tiles.get(gk(X,Y,Z)):null,empty=next&&!next.s.some(Boolean);for(let j=0;j<5&&!did;j++)if(L[j]&&putOne(I,L[j],d)){L[j]=lessOne(L[j]);did=true}if(did&&empty&&!(next.cd>8))next.cd=next.tt===tickN?7:8}}
  if(L.some(s=>!s||s.n<maxStack(s.id))){const I=boxOf(x,y+1,z)||cartBox(x,y+1,z);if(I)did=pullOne(I,L,3)||did;else if(!FULLC[get(x,y+1,z)])did=suckIn(L,x,y+.6875,z,x+1,y+2,z+1)||did}
  if(did){t.cd=8;worldTouched=true}}
// ---------- dispensers and droppers ----------
function fireBox(x,y,z,b,m){const t=chestRec(x,y,z),F=[];t.s.forEach((s,i)=>{if(s)F.push(i)});const c=mid(x,y,z);if(!F.length){sfx('click',c,.4,{hi:1.2});return}const i=F[ri(F.length)],s=t.s[i],d=m&7,D=DIRS[d],X=x+D[0],Y=y+D[1],Z=z+D[2],g=get(X,Y,Z),at=[c[0]+D[0]*.7,c[1]+D[1]*.7,c[2]+D[2]*.7];
  for(let k=0;k<8;k++)part('smoke',at[0]+rr(-.2,.2),at[1]+rr(-.2,.2),at[2]+rr(-.2,.2),D[0]*rr(.02,.08),D[1]*.05+.01,D[2]*rr(.02,.08),12);sfx('click',c,.5,{hi:1});worldTouched=true;
  const toss=q=>{const v=rr(.2,.3),j=()=>(Math.random()-Math.random())*.1;spawnItem(q,[at[0],at[1]-(D[1]?.125:.156),at[2]],[D[0]*v+j(),.2+j(),D[2]*v+j()])},use=left=>{const r=lessOne(s);t.s[i]=r;if(left){if(!r)t.s[i]=mk(left);else if(!putOne(boxL([t.s]),mk(left),3))toss(mk(left))}};
  if(b===DROPPER){const I=boxOf(X,Y,Z)||cartBox(X,Y,Z);if(I){if(putOne(I,s,d))t.s[i]=lessOne(s)}else{toss({...s,n:1});t.s[i]=lessOne(s)}return}
  const id=s.id,k=bs(id),fly=(kind,o)=>{shoot(kind,at,[D[0],D[1]+.1,D[2]],1.1,6,o);use();sfx(kind==='arrow'?'bow':'throw',c,.8)};
  if(id===ARROW)return fly('arrow',{dmg:2,by:'box',pick:true,tag:s.nm});if(id===EGG||id===SNOWBALL)return fly(id===EGG?'egg':'snowball',{by:'box'});
  if(k===SPLASH){shoot('potion',at,[D[0],D[1]+.1,D[2]],1.375,3,{by:'box',k:vr(id)});use();sfx('throw',c,.8);return}
  if(id===TNT){if(!SOLID[g]){primeTNT(X,Y,Z,80,[X+.5,Y,Z+.5]);use();return}}
  else if(id===WBUCKET||id===LBUCKET||k===FBUCKET){if(holdsFl(g)||LIQ[g]){const L=id===LBUCKET?LAVA:WATER;if(g!==AIR&&!LIQ[g])popBlock(X,Y,Z,true);setBlock(X,Y,Z,L);plan(X,Y,Z,L,L===WATER?5:30);sfx(L===LAVA?'emptylava':'empty',at);if(k===FBUCKET)spawnMob(FISHK[vr(id)],X+.5,Y+.1,Z+.5,{keep:1,nm:s.nm},1e8);use(BUCKET);return}}
  else if(id===BUCKET){if(g===PSNOW){setBlock(X,Y,Z,AIR);use(PSBUCKET);return}if(LIQ[g]&&metaAt(X,Y,Z)===0){setBlock(X,Y,Z,AIR);sfx(g===LAVA?'filllava':'fill',at);use(g===LAVA?LBUCKET:WBUCKET);return}}
  else if(id===BOTTLE){if(g===WATER){use(POTION);sfx('fill',at);return}if(g===HIVE&&(metaAt(X,Y,Z)>>3&7)>=5){setBlock(X,Y,Z,HIVE,metaAt(X,Y,Z)&~56);use(HONEYB);return}}
  else if(id===FLINTSTEEL){let ok=true;if(g===TNT){setBlock(X,Y,Z,AIR);primeTNT(X,Y,Z)}else if(g===CANDLE&&!(metaAt(X,Y,Z)&4))setBlock(X,Y,Z,g,metaAt(X,Y,Z)|4);else if(g===AIR&&stays(X,Y,Z,FIRE,0))light(X,Y,Z);else ok=false;if(ok){sfx('flint',at);wearIn(t.s,i);return}sfx('click',c,.4,{hi:1.2});return}
  else if(id===BONEMEAL){if(bonemeal(-1,X,Y,Z,g,metaAt(X,Y,Z),2)){use();return}sfx('click',c,.4,{hi:1.2});return}
  else if(id===SHEARS){const q=mobs.find(q=>q.k==='sheep'&&!q.dead&&!q.shorn&&q.age>=0&&fl(q.p[0])===X&&fl(q.p[2])===Z&&Math.abs(q.p[1]-Y)<1);if(q){shearOff(q);wearIn(t.s,i);return}if(g===HIVE&&(metaAt(X,Y,Z)>>3&7)>=5){setBlock(X,Y,Z,HIVE,metaAt(X,Y,Z)&~56);dropAt(HONEYC,3,X,Y,Z);wearIn(t.s,i);return}sfx('click',c,.4,{hi:1.2});return}
  else if(k===BOAT||k===CBOAT){const w=surf(X,Y,Z,false)>0?1:get(X,Y-1,Z)===WATER?0:-1;if(w>=0){mkBoat([X+.5,Y+(w?.6:-.3),Z+.5],0,vr(id),k===CBOAT).tag=s.nm;use();return}}
  else if(isCart(id)){const yy=isRail(g)?Y:isRail(get(X,Y-1,Z))?Y-1:-1;if(yy>=0){mkCart([X+.5,yy+.0625,Z+.5],0,CARTK(id)).tag=s.nm;use();return}}
  else if(k===SPAWNEGG){if(spawnMob(FR[vr(id)],X+.5,Y,Z+.5,s.nm?{nm:s.nm}:{}))use();return}
  else if(IT[k]&&IT[k].armor!==undefined){const j=IT[k].armor;if(!arm[j]&&!gone()&&pos[0]+.3>X&&pos[0]-.3<X+1&&pos[2]+.3>Z&&pos[2]-.3<Z+1&&pos[1]<Y+1&&pos[1]+pl.h>Y){arm[j]={...s,n:1};use();sfx('equip',pos);hudDirty=true;return}}
  else if(id===ROCKET){launch(at,s,{by:'box'});use();return}else if(id===PSBUCKET){if(REPL[g]){setBlock(X,Y,Z,PSNOW);use(BUCKET);return}}else if(id===ASTAND){if(isFree(X+.5,Y+.001,Z+.5,.25,1.97)){mkStand([X+.5,Y,Z+.5],[-Math.PI/2,Math.PI/2,0,0,Math.PI,0][d]).tag=s.nm;use();return}}
  toss({...s,n:1});use()}
// a tool in a box wears down
function wearIn(L,i){const s=L[i],t=IT[s.id],u=s.e&&s.e.unbreak||0;if(!t.dur||u&&Math.random()>=1/(u+1))return;const d=(s.d||0)+1;L[i]=d>=t.dur?null:{...s,d}}
// ---------- copper turns green, honeycomb keeps it as it is ----------
const CUSH={[COPPERB]:0,[CGRATE]:0,[CBULB]:0,[CSTAIRS]:3,[CSLAB]:2,[DCSLAB]:2,[CDOOR]:4,[CTRAP]:4},isCop=(b,m)=>CUSH[b]!==undefined||b===MINERAL&&m===7,cuOf=(b,m)=>b===MINERAL?0:m>>CUSH[b]&7;
// the same block at another stage v (0..3, +4 waxed)
function cuSet(x,y,z,v,q=0){let b=get(x,y,z),m=metaAt(x,y,z);if(b===MINERAL){b=COPPERB;m=0}const s=CUSH[b];m=m&~(7<<s)|v<<s;if(b===COPPERB&&m===0){b=MINERAL;m=7}if(b===CDOOR){const o=m&8?-1:1;if(get(x,y+o,z)===CDOOR)setBlock(x,y+o,z,CDOOR,metaAt(x,y+o,z)&~112|v<<4,1)}if(b===CCHEST&&m&24){const[dx,dz]=chestSide(m);if(get(x+dx,y,z+dz)===CCHEST)setBlock(x+dx,y,z+dz,CCHEST,metaAt(x+dx,y,z+dz)&31|v<<5,1)}setBlock(x,y,z,b,m,q)}
function ageCopper(x,y,z,b,m){const v=cuOf(b,m);if(v>2||b===CDOOR&&m&8||Math.random()>.0569)return;let eq=0,old=0;for(let dy=-4;dy<=4;dy++)for(let dz=-4+Math.abs(dy);dz<=4-Math.abs(dy);dz++){const r=4-Math.abs(dy)-Math.abs(dz);for(let dx=-r;dx<=r;dx++){if(!dx&&!dy&&!dz)continue;const q=get(x+dx,y+dy,z+dz);if(CUSH[q]===undefined&&q!==MINERAL)continue;const w=metaAt(x+dx,y+dy,z+dz);if(!isCop(q,w))continue;const k=cuOf(q,w);if(k>3)continue;if(k<v)return;if(k>v)old++;else eq++}}
  const p=(old+1)/(old+eq+1);if(Math.random()<p*p*(v===0?.75:1))cuSet(x,y,z,v+1,1)}
// ---------- plants and crystals ----------
function growBamboo(x,y,z,force){while(get(x,y+1,z)===BAMBOO)y++;let h=1;while(h<16&&get(x,y-h,z)===BAMBOO)h++;if(h>=16||get(x,y+1,z)!==AIR||!force&&(ri(3)||!lit9(x,y+1,z))||h>=12&&Math.random()<.25)return false;setBlock(x,y+1,z,BAMBOO,h>1?2:1);if(h>1)setBlock(x,y,z,BAMBOO,1,1);if(h>2)setBlock(x,y-1,z,BAMBOO,0,1);return true}
function budCrystal(x,y,z){if(ri(5))return;const d=ri(6),X=x+DIRS[d][0],Y=y+DIRS[d][1],Z=z+DIRS[d][2],b=get(X,Y,Z);if(b===AIR)setBlock(X,Y,Z,AMCLUST,d);else if(b===AMCLUST){const m=metaAt(X,Y,Z);if((m&7)===d&&m>>3<3)setBlock(X,Y,Z,AMCLUST,m+8)}}
// a dry sponge drinks the water around it
function soak(x,y,z){const seen=new Set([gk(x,y,z)]);let Q=[[x,y,z]],n=0;for(let r=0;r<7&&n<65;r++){const N=[];for(const[a,b,c]of Q)for(const d of DIRS){const X=a+d[0],Y=b+d[1],Z=c+d[2],k=gk(X,Y,Z);if(seen.has(k)||n>64)continue;seen.add(k);const q=get(X,Y,Z);if(!WLOG[q]&&q!==WATER)continue;if(q!==WATER)popBlock(X,Y,Z,true);setBlock(X,Y,Z,AIR,0,1);n++;N.push([X,Y,Z])}Q=N}
  if(!n)return false;setBlock(x,y,z,SPONGE,1);sfx('fill',mid(x,y,z),.7);for(const k of seen)updateAround(...unpack(k));return true}
// ---------- bells ----------
const bells=new Map();
// while it swings (bit 32) the body is drawn by drawExtras
function ringBell(x,y,z,f=-1){const m=metaAt(x,y,z);bells.set(gk(x,y,z),{t:tickN,f:f<0?(m&3)>>1?0:2:f});if(!(m&32)){setBlock(x,y,z,BELL,m|32,1);plan(x,y,z,BELL,50)}sfx('bell',mid(x,y,z),1);adv('bell')}
// ---------- lightning looks for a rod ----------
function rodNear(x,z){let best=null,bd=128*128;for(const k of RODS){const[a,b,c]=unpack(k),d=(a-x)**2+(c-z)**2;if(!loaded(a,c)||d>=bd||topAt(a,c)>b)continue;best=[a,b,c];bd=d}return best}
function hitRod(x,y,z){const m=metaAt(x,y,z);setBlock(x,y,z,CROD,m|8);powerFrom(x,y,z,OPP[m&7]);plan(x,y,z,CROD,8);for(let i=0;i<20;i++)part('spark',x+.5+rr(-.3,.3),y+rr(0,1),z+.5+rr(-.3,.3),rr(-.1,.1),rr(0,.15),rr(-.1,.1),16)}
// copper struck by lightning becomes bright again
function cleanCopper(x,y,z){for(let i=0;i<40;i++){const b=get(x,y,z),m=metaAt(x,y,z);if(isCop(b,m)&&cuOf(b,m)>0&&cuOf(b,m)<4)cuSet(x,y,z,i?cuOf(b,m)-1:0);const d=DIRS[ri(6)];if(isCop(get(x+d[0],y+d[1],z+d[2]),metaAt(x+d[0],y+d[1],z+d[2]))){x+=d[0];y+=d[1];z+=d[2]}}}
// ---------- pistons: everything that moves along ----------
const PIMM=new Set([BEDROCK,OBSIDIAN,PISTON_HEAD,SPAWNER,ENCHTABLE,ANVIL,GRINDSTONE,LECTERN]),PCRUSH=new Set([LEAVES,DOOR,IRONDOOR,CDOOR,BED2,CAKE,PUMPKIN,JACKO,MELON,CACTUS,LADDER,LANTERN,CANDLE,AMCLUST,COCOA,BAMBOO,POT,BELL,DPLANT,LILYPAD,COBWEB,SUGARCANE]);
const stuck=(b,x,y,z)=>PIMM.has(b)||b===PISTON&&metaAt(x,y,z)&8||KEEPT[b]||HARDN[b]<0,crush=b=>FRAG[b]===1||PCRUSH.has(b)||REPL[b]===1&&!LIQ[b];
// way: it stands in the way (or is pushed itself), otherwise it only sticks to slime
let farOff=false; // the last set of moving blocks ran into land that is not there
function moveSet(x,y,z,d,P,pull){farOff=false;const M=new Map(),C=[],Q=[[x,y,z,!pull,0]],D=DIRS[d];while(Q.length){const[X,Y,Z,way,via]=Q.pop(),k=gk(X,Y,Z);if(M.has(k))continue;if(!loaded(X,Z)){farOff=true;if(way)return null;continue}const b=get(X,Y,Z);if(b===AIR||LIQ[b])continue;if(!way&&(b===SLIMEB&&via===HONEYBL||b===HONEYBL&&via===SLIMEB))continue;const no=X===P[0]&&Y===P[1]&&Z===P[2]||Y+D[1]<1||Y+D[1]>=H||!crush(b)&&stuck(b,X,Y,Z);
    if(no){if(way)return null;continue}if(crush(b)){if(way)C.push([X,Y,Z]);continue}if(b===GLAZED&&!way)continue;if(M.size>=12)return null;M.set(k,[X,Y,Z,b,metaAt(X,Y,Z)]);Q.push([X+D[0],Y+D[1],Z+D[2],true,b]);if(b===SLIMEB||b===HONEYBL)for(let e=0;e<6;e++)if(e!==d)Q.push([X+DIRS[e][0],Y+DIRS[e][1],Z+DIRS[e][2],false,b])}
  return{L:[...M.values()],C}}
// what stands in the path of a moving block is pushed out in front; slime throws it
function shove(a,b,c,d,slime){const D=DIRS[d],i=d>>1,s=D[i],one=(p,v,w,h)=>{if(p[0]+w<=a||p[0]-w>=a+1||p[1]+h<=b||p[1]>=b+1||p[2]+w<=c||p[2]-w>=c+1)return;const lo=[a,b,c][i];p[i]=i===1?s>0?lo+1:lo-h:s>0?lo+1+w+.001:lo-w-.001;if(i!==1)keepIn(p,w);if(slime)v[i]=s;else if(v[i]*s<0)v[i]=0};
  if(!pl.ride&&!gone()){const y0=pos[1];one(pos,vel,.3,pl.h);if(slime&&d===2&&vel[1]===1)pl.fallD=0;if(pos[1]>y0)pl.ground=true}for(const q of mobs)if(!q.dead)one(q.p,q.v,q.w,q.h);for(const e of ents)if(!e.dead&&e.t!=='bobber')one(e.p,e.v,e.w,e.h)}
function moveAll(S,d){const D=DIRS[d];for(const c of S.C)popBlock(...c);for(const[X,Y,Z]of S.L)setBlock(X,Y,Z,AIR,0,1);for(const[X,Y,Z,b,m]of S.L){setBlock(X+D[0],Y+D[1],Z+D[2],b,m,1);if(b===OBSERVER)plan(X+D[0],Y+D[1],Z+D[2],b,2)}for(const[X,Y,Z,b]of S.L)shove(X+D[0],Y+D[1],Z+D[2],d,b===SLIMEB)}
const moveUpd=(S,d)=>{const D=DIRS[d];for(const[X,Y,Z]of S.L){updateAround(X,Y,Z);updateAround(X+D[0],Y+D[1],Z+D[2])}};
// one that has just moved rests for two ticks: a piston that pushes its own current away would otherwise go to and fro for ever within a single tick
const pisT=new Map();
function pistonAt(x,y,z,m){const f=m&7,d=DIRS[f],on=powered(x,y,z,f)||f!==2&&powered(x,y+1,z,3),hx=x+d[0],hy=y+d[1],hz=z+d[2],c=mid(x,y,z);if(on===!!(m&8))return;
  const k=gk(x,y,z),t=pisT.get(k);if(t!==undefined&&t<=tickN&&tickN-t<2){plan(x,y,z,PISTON,2);return}if(pisT.size>400)for(const[q,u]of pisT)if(u>tickN||tickN-u>1)pisT.delete(q);
  if(on){const S=moveSet(hx,hy,hz,f,[x,y,z],false);if(!S){if(farOff)owe(k,x,z);return}pisT.set(k,tickN);moveAll(S,f);setBlock(hx,hy,hz,PISTON_HEAD,m&23,1);setBlock(x,y,z,PISTON,m|8,1);if(!S.L.length)shove(hx,hy,hz,f,false);sfx('piston',c,.6);moveUpd(S,f);updateAround(hx,hy,hz);updateAround(x,y,z)}
  else{pisT.set(k,tickN);setBlock(x,y,z,PISTON,m&~8,1);if(get(hx,hy,hz)===PISTON_HEAD)setBlock(hx,hy,hz,AIR,0,1);sfx('piston',c,.6,{hi:.85});const X=hx+d[0],Y=hy+d[1],Z=hz+d[2],q=get(X,Y,Z);if(m&16&&q!==AIR&&!LIQ[q]&&!crush(q)&&q!==GLAZED){const S=moveSet(X,Y,Z,OPP[f],[x,y,z],true);if(S&&S.L.length){moveAll(S,OPP[f]);moveUpd(S,OPP[f])}}updateAround(hx,hy,hz);updateAround(x,y,z)}}
