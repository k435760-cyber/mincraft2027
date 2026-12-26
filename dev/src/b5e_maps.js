// ---------- Maps: a picture of the land, drawn while you carry it ----------
// one map: x,z the middle, s size (1<<s blocks for one dot), d 128 x 128 colours (5-6-5), v counts changes, lk locked
const MAPS=new Map(),MAPD=new Set();let mapN=0;const MSZ=128;
const mapScale=n=>MAPS.has(n)?MAPS.get(n).s:4;
function newMap(s,x,z){const w=MSZ<<s,n=++mapN,m={x:fl((x+64)/w)*w+(w>>1)-64,z:fl((z+64)/w)*w+(w>>1)-64,s,d:new Uint16Array(MSZ*MSZ),v:1};MAPS.set(n,m);MAPD.add(n);return n}
function mapZoom(n){const o=MAPS.get(n);if(!o)return n;const k=newMap(Math.min(4,o.s+1),o.x,o.z),m=MAPS.get(k),dx=Math.round((o.x-(MSZ<<o.s>>1)-(m.x-(MSZ<<m.s>>1)))/(1<<m.s)),dz=Math.round((o.z-(MSZ<<o.s>>1)-(m.z-(MSZ<<m.s>>1)))/(1<<m.s));for(let z=0;z<64;z++)for(let x=0;x<64;x++){const X=x+dx,Z=z+dz;if(X>=0&&Z>=0&&X<MSZ&&Z<MSZ)m.d[Z*MSZ+X]=o.d[z*2*MSZ+x*2]}return k}
function mapLock(n){const o=MAPS.get(n);if(!o)return n;const k=++mapN;MAPS.set(k,{...o,d:o.d.slice(),lk:1,v:1});MAPD.add(k);return k}
// the colour of a block seen from above: the average of its picture, tinted
const tileAvg=new Map(),avgOf=t=>{let c=tileAvg.get(t);if(c)return c;const X=(t%AW)*16,Y=(t/AW|0)*16;let n=0;c=[0,0,0];for(let y=0;y<16;y++)for(let x=0;x<16;x++){const o=((Y+y)*APX+X+x)*4;if(AT[o+3]<60)continue;n++;for(let i=0;i<3;i++)c[i]+=AT[o+i]}c=n?c.map(v=>v/n):[128,128,128];tileAvg.set(t,c);return c};
const MAPSKIP=b=>SHP[b]===1||SHP[b]===2||b===TORCH||b===GLASS||b===PANE||b===LADDER||b===REDWIRE;
function mapDot(X,Z,st){if(!loaded(X,Z))return 0;const c=chunkAt(X,Z);if(!c||!c.b)return 0;let y=topAt(X,Z);while(y>0&&(get(X,y,Z)===AIR||MAPSKIP(get(X,y,Z))))y--;const top=get(X,y+1,Z);if(top===SNOWLAYER||top===CARPET)y++;const b=get(X,y,Z),m=metaAt(X,y,Z);if(!b)return 0;let q,k;
  if(LIQ[b]===1&&b===WATER||WLOG[b]){let d=0,Y=y;while(Y>0&&d<12&&WLOG[get(X,Y,Z)]){d++;Y--}const w=biomeAt(X,Z),wc=w.k==='swamp'?WATC.swamp:w.t<.15?WATC.cold:w.t>.9?WATC.warm:WATC.def,o=(X+Z&1)*.6,e=d+o;q=wc;k=e<3?1.1:e<6?.94:.78}
  else{const a=avgOf(FT[(b<<8|m)*6+2]),ti=TI[b<<8|m];q=a;if(ti){const B0=ti<4?biomeAt(X,Z):null,t=ti===1?B0.g:ti===2?B0.l:ti===3?WATC.def:TCOL[ti];q=[a[0]*t[0]/255,a[1]*t[1]/255,a[2]*t[2]/255]}const hN=loaded(X,Z-st)?topAt(X,Z-st):y,d=(y-hN)*4/(st+4)+((X/st^Z/st)&1?.2:-.2);k=d>.6?1.16:d<-.6?.76:.97}
  const f=i=>clamp(q[i]*k,0,255);return Math.max(1,(f(0)>>3)<<11|(f(1)>>2)<<5|f(2)>>3)}
// a few columns each tick, only near the one who carries it
function mapTick(){if(tickN%5===0)for(const A of[inv,off])for(const s of A)if(s&&s.zo){s.mp=s.zo===2?mapLock(s.mp):mapZoom(s.mp);delete s.zo;hudDirty=true}const L=[held(0),held(1)];for(const s of L){if(!s||s.id!==MAP||!s.mp)continue;if(s.zo)continue;const m=MAPS.get(s.mp);if(!m||m.lk)continue;const st=1<<m.s,x0=m.x-(MSZ*st>>1),z0=m.z-(MSZ*st>>1),px=fl((pos[0]-x0)/st),pz=fl((pos[2]-z0)/st),R=Math.min(128,RD*16)/st|0;let ch=0;
    for(let x=px-R;x<=px+R;x++){if((x&15)!==(tickN&15)||x<0||x>=MSZ)continue;for(let z=pz-R;z<=pz+R;z++){if(z<0||z>=MSZ||(x-px)**2+(z-pz)**2>R*R)continue;const c=mapDot(x0+x*st+(st>>1),z0+z*st+(st>>1),st);if(c&&m.d[z*MSZ+x]!==c){m.d[z*MSZ+x]=c;ch=1}}}if(ch){m.v++;MAPD.add(s.mp)}}}
// place of a point on the map, 0..1; null when it is not on it
const mapPos=(m,x,z)=>{const w=MSZ<<m.s;return[(x-m.x)/w+.5,(z-m.z)/w+.5]};
const packMap=m=>{const a=new Uint16Array(6+MSZ*MSZ);a[0]=m.x+32768;a[1]=m.z+32768;a[2]=m.s|(m.lk?16:0);a.set(m.d,6);return a},unMap=a=>({x:a[0]-32768,z:a[1]-32768,s:Math.min(4,a[2]&15),lk:a[2]&16?1:0,d:a.slice(6,6+MSZ*MSZ),v:1});
