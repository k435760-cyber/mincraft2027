// ---------- What the newest blocks do ----------
Object.assign(BOXN,{[CHSHELF]:6,[DPOT]:1,[WSHELF]:3,[LECTERN]:1});Object.assign(KEEPT,{[ENCHTABLE]:21,[CCHEST]:4,[CHSHELF]:16,[DPOT]:17,[WSHELF]:18,[BANNER]:19,[PAINT]:20});for(const b of[BANNER,PAINT,CLANT])SUPP.add(b);Object.assign(CUSH,{[CBARS]:0,[CCHAIN]:2,[CLANT]:1,[CCHEST]:5});PIMM.add(LODE);
const isChest=b=>b===CHEST||b===CCHEST,isBookish=id=>id===BOOK||id===EBOOK||id===WBOOK||id===SBOOK;
// where on the front of a block (facing f) the hand points: from the left 0..1, from below 0..1
function onFront(a,f){if(!a||a.f!==F2D[f])return null;const x=a.at[0]-a.p[0],y=a.at[1]-a.p[1],z=a.at[2]-a.p[2],r=F4[CCW4[f]];const u=r[0]?(r[0]>0?x:1-x):r[1]>0?z:1-z;return[clamp(u,0,.999),clamp(y,0,.999)]}
const handBack=s=>{const l=addStack(s);if(l)throwOut({...s,n:l})};
// swap one place of a block with the hand; shown again at once
const setSlot=(t,i,v)=>{t.s[i]=v;exT=-99;worldTouched=true};
function shelfMeta(x,y,z,t){const m=metaAt(x,y,z);let k=0;for(let i=0;i<6;i++)if(t.s[i])k|=4<<i;if((m&252)!==k)setBlock(x,y,z,CHSHELF,m&3|k,1)}
function useNew(x,y,z,b,m,s,id,f){const c=mid(x,y,z),k=gk(x,y,z);switch(b){
  case CHSHELF:{const q=onFront(aim,m&3);if(!q)return false;const i=(q[1]>=.5?0:3)+Math.min(2,fl(q[0]*3.2)),t=chestRec(x,y,z);if(t.s[i]){const o=t.s[i];setSlot(t,i,null);t.l=i+1;shelfMeta(x,y,z,t);if(held(0))handBack(o);else setHeld(0,o);sfx('book',c,.6);return true}if(!isBookish(id))return false;setSlot(t,i,{...s,n:1});t.l=i+1;shelfMeta(x,y,z,t);useUp(0);sfx('place',c,.6,{b:PLANKS});return true}
  case WSHELF:{const q=onFront(aim,m&3);if(!q)return false;const i=Math.min(2,fl(q[0]*3)),t=chestRec(x,y,z),o=t.s[i];if(!o&&!s)return false;setSlot(t,i,s?{...s}:null);if(creative()&&s&&!o){}else setHeld(0,o);sfx('place',c,.5,{b:PLANKS});hudDirty=true;return true}
  case DPOT:{const t=chestRec(x,y,z),o=t.s[0];t.wb=tickN;exT=-99;if(s&&(!o||canMerge(o,s)&&o.n<maxStack(o.id))){if(o)o.n++;else t.s[0]={...s,n:1};useUp(0);sfx('potin',c,.7,{hi:.8+.5*(t.s[0].n/maxStack(id))});for(let i=0;i<7;i++)part('puff',c[0]+rr(-.15,.15),y+1.05,c[2]+rr(-.15,.15),0,.03,0,14,{s:.09});worldTouched=true}else sfx('potno',c,.6);return true}
  case LECTERN:{const t=chestRec(x,y,z),o=t.s[0];if(o){if(pl.sneak||!o.pg&&o.id===BOOK){setSlot(t,0,null);t.pn=0;handBack(o);sfx('book',c,.6);return true}openBook(o,{x,y,z,t});return true}if(id!==WBOOK&&id!==SBOOK)return false;setSlot(t,0,{...s,n:1});t.pn=0;useUp(0);sfx('book',c,.8);return true}
  case LOOM:openUI('loom',{at:k});return true;case CARTO:openUI('carto',{at:k});return true;
  case CAULDRON:if(bs(id)===BANNER&&s.pt&&m>0){setBlock(x,y,z,b,m-1,2);const o={...s,n:1,pt:s.pt.slice(0,-1)};if(!o.pt.length)delete o.pt;useUp(0);handBack(o);sfx('fill',c);return true}if(bs(id)===BUNDLE&&vr(id)&&m>0){setBlock(x,y,z,b,m-1,2);setHeld(0,{...s,id:BUNDLE});sfx('fill',c);return true}}}
// the state of the newest blocks when they are put down
function placeNew(b,x,y,z,f,lf,v,h){const w=OP4[lf],side=f<2||f>3,s=held(h);switch(b){
  case CHSHELF:return w;case CBARS:case LODE:case HONEYBL:case SUSP:return v;case CCHAIN:return v<<2|(f<2?1:f>3?2:0);case WSHELF:return v<<2|(side?D2F[f]:w);
  case CLANT:{const m=f===3&&SOLID[get(x,y+1,z)]?1:SOLID[get(x,y-1,z)]?0:SOLID[get(x,y+1,z)]?1:-1;return m<0?false:v<<1|m}
  case DPOT:{if(!bodyFree(b,w,x,y,z))return false;const f0=s&&s.f;if(!put(h,x,y,z,b,w))return false;tiles.set(gk(x,y,z),{t:'k',s:[null],...(f0?{f:f0}:{})});exT=-99;return true}
  case BANNER:{if(f===3)return false;const m=f===2?Math.round((Math.PI-(yaw+Math.PI))/(Math.PI*2)*16+32)&15:16|D2F[f],o={...s,n:1};if(!stays(x,y,z,b,m)||!put(h,x,y,z,b,m))return false;tiles.set(gk(x,y,z),{t:'i',s:[o]});exT=-99;return true}
  case PAINT:return side?hangPicture(h,x,y,z,D2F[f]):false}
  return-1}
function staysNew(x,y,z,b,m){switch(b){case BANNER:return m&16?SOLID[get(x-F4[m&3][0],y,z-F4[m&3][1])]===1:SOLID[get(x,y-1,z)]===1;case PAINT:return SOLID[get(x-F4[m&3][0],y,z-F4[m&3][1])]===1}return true}
// ---------- pictures on the wall: every cell knows its place in the picture, the lower left one knows which picture ----------
// name, width, height; painted in c3c_new.js
const ARTS=[['아침 언덕',1,1],['사과 하나',1,1],['돛단배',1,1],['달밤',1,1],['꽃병',1,2],['등대',1,2],['긴 폭포',1,2],['고래의 노래',2,1],['사막의 길',2,1],['가을 숲',2,1],['잠든 여우',2,2],['화산 섬',2,2],['창가의 고양이',2,2],['성으로 가는 다리',3,2],['물고기 떼',4,2],['설산의 밤',3,3],['별 헤는 마을',4,3],['거대한 나무',4,4]];
const paintCell=(x,y,z,m)=>{const r=F4[CCW4[m&3]],dx=m>>2&3,dy=m>>4&3;return[x-r[0]*dx,y-dy,z-r[1]*dx]};
function hangPicture(h,x,y,z,q){const r=F4[CCW4[q]],bk=F4[q],free=(X,Y,Z)=>Y>0&&Y<H&&REPL[get(X,Y,Z)]===1&&!LIQ[get(X,Y,Z)]&&SOLID[get(X-bk[0],Y,Z-bk[1])]===1&&loaded(X,Z);let best=0,L=[];
  ARTS.forEach(([,w,hh],a)=>{for(let oy=0;oy<hh;oy++)for(let ox=0;ox<w;ox++){if(w*hh<best)continue;let ok=true;for(let j=0;ok&&j<hh;j++)for(let i=0;ok&&i<w;i++)ok=free(x+r[0]*(i-ox),y+j-oy,z+r[1]*(i-ox));if(!ok)continue;if(w*hh>best){best=w*hh;L=[]}const d=Math.abs(ox-(w-1>>1))+Math.abs(oy-(hh-1>>1));L.push([a,ox,oy,d])}});
  if(!L.length)return false;const dm=Math.min(...L.map(l=>l[3])),[a,ox,oy]=(L=L.filter(l=>l[3]===dm))[ri(L.length)],[,w,hh]=ARTS[a],X0=x-r[0]*ox,Y0=y-oy,Z0=z-r[1]*ox;
  for(let j=0;j<hh;j++)for(let i=0;i<w;i++)setBlock(X0+r[0]*i,Y0+j,Z0+r[1]*i,PAINT,q|i<<2|j<<4,1);tiles.set(gk(X0,Y0,Z0),{t:'i',s:[mk(PAINT)],a});exT=-99;doneP(h,PAINT,x,y,z);adv('art');return true}
let artBusy=false;
// the whole picture comes down when one part of it goes
function artGone(x,y,z,m){if(artBusy)return;const[X,Y,Z]=paintCell(x,y,z,m),r=F4[CCW4[m&3]],t=tiles.get(gk(X,Y,Z)),A=t&&ARTS[t.a];if(!A)return;artBusy=true;for(let j=0;j<A[2];j++)for(let i=0;i<A[1];i++){const a=X+r[0]*i,c=Z+r[1]*i;if(a===x&&Y+j===y&&c===z)continue;if(get(a,Y+j,c)===PAINT&&metaAt(a,Y+j,c)===(m&3|i<<2|j<<4))setBlock(a,Y+j,c,AIR)}artBusy=false}
// before somebody in creative mode takes one away: nothing falls out
function noSpill(x,y,z,b,m){const p=b===PAINT?paintCell(x,y,z,m):[x,y,z],t=tiles.get(gk(...p));if(t){if(t.s&&b!==DPOT)t.s.fill(null);t.nd=1}}
// ---------- what hoppers and comparators see ----------
function boxNew(x,y,z,b){switch(b){case DPOT:return boxL([chestRec(x,y,z).s]);case WSHELF:{const t=chestRec(x,y,z);return{n:3,get:i=>t.s[i],set:(i,v)=>setSlot(t,i,v),may:()=>true,out:()=>true}}
  case CHSHELF:{const t=chestRec(x,y,z);return{n:6,get:i=>t.s[i],set:(i,v)=>{setSlot(t,i,v);t.l=i+1;shelfMeta(x,y,z,t)},may:(i,s)=>!t.s[i]&&isBookish(s.id),out:()=>true}}}return null}
function signalNew(x,y,z,b){const t=tiles.get(gk(x,y,z));switch(b){case CHSHELF:return t&&t.l||0;case LECTERN:{const s=t&&t.s&&t.s[0];if(!s)return 0;const n=(s.pg||[]).length;return n>1?1+fl((t.pn||0)/(n-1)*14):15}case WSHELF:return t?t.s.reduce((a,s,i)=>a+(s?1<<i:0),0):0}return-1}
// ---------- loose snow and the cold ----------
const softBoots=()=>!!arm[3]&&arm[3].id===ARMOR0+3,warm=()=>arm.some(s=>s&&IT[s.id].mt==='leather');
function frostTick(){if(pl.dead)return;const inS=pl.inSnow&&!spec();pl.inSnow=false;if(inS&&!warm()&&survival())pl.froz=Math.min(140,(pl.froz||0)+1);else if(pl.froz>0)pl.froz=Math.max(0,pl.froz-2);if(pl.froz>=140)adv('frozen');if(pl.froz>=140&&tickN%40===0)hurt(1,'freeze');if(inS&&pl.fire>0){pl.fire=0;sfx('fizz',pos,.5)}}
// ---------- honey: slow to walk on, holds whoever slides down its side ----------
function honeySide(){if(pl.ground||pl.fly||vel[1]>-.08||pl.water>0)return;for(let f=0;f<4;f++){const x=fl(pos[0]+F4[f][0]*.36),z=fl(pos[2]+F4[f][1]*.36),y=fl(pos[1]+.1);if((x!==fl(pos[0])||z!==fl(pos[2]))&&get(x,y,z)===HONEYBL){if(vel[1]<-.13){const k=-.05/vel[1];vel[0]*=k;vel[2]*=k}vel[1]=-.05;pl.fallD=0;if(tickN%4===0)crumb(HONEYBL,0,pos[0]+F4[f][0]*.32,pos[1]+rr(0,1),pos[2]+F4[f][1]*.32,0,-.01,0,12);if(tickN%10===0)sfx('honey',pos,.35);adv('slide');return}}}
// ---------- brushing ----------
let brushN=0,brushK=0;
function potGone(x,y,z){const t=tiles.get(gk(x,y,z)),c=mid(x,y,z);sfx('potbreak',c,.8);if(t&&t.nd||rules.noDrops)return;const v=()=>[rr(-.06,.06),.18,rr(-.06,.06)],f=t&&t.f;if(t&&t.br)for(let i=0;i<4;i++)spawnItem(f&&f[i]>=0?mk(SHERD+1000*f[i]):mk(BRICKI),c,v());else spawnItem({id:DPOT,n:1,...(f?{f}:{})},c,v())}
const SHLOOT=[[SHERD,3],[SHERD,3],[BRICKI,2],[EMERALD,2],[STICK,2],[CLAYBALL,2],[WHEATI,1],[COAL,2],[NUGG,2],[SEEDS,1],[CANDLE,1],[STAR,0]];
const brushLoot=()=>{const id=wpick(SHLOOT);return id===SHERD?mk(SHERD+1000*ri(SHPAT.length)):mk(id)};
function brushTick(used,s){if(!aim||aim.b!==SUSP){if(aim&&used%10===5){sfx('brush',aim.at,.35);chips(aim.b,aim.m,aim)}brushN=0;return}const[x,y,z]=aim.p,k=gk(x,y,z);if(k!==brushK){brushK=k;brushN=0}if(used%10!==5)return;const m=aim.m;brushN++;sfx('brush',aim.at,.7);for(let i=0;i<3;i++)chips(SUSP,m,aim);
  if(brushN<10){const st=Math.min(3,fl(brushN/2.6));if((m>>1&3)<st)setBlock(x,y,z,SUSP,m&~6|st<<1,1);return}
  brushN=0;setBlock(x,y,z,m&1?GRAVEL:SAND);if(m&8){const n=aim.n;spawnItem(brushLoot(),[x+.5+n[0]*.65,y+.5+n[1]*.65,z+.5+n[2]*.65],[n[0]*.05,.1,n[2]*.05]);sfx('pop2',aim.at,.7);adv('brush')}wearHand(useHand);stats.brushed=(stats.brushed||0)+1}
// ---------- a stand for armour ----------
const mkStand=(p,y,L)=>mkE('stand',p,[0,0,0],.25,1.975,{yaw:y,pyaw:y,arm:L||[null,null,null,null],hand:null});
function standTick(e){e.v[1]-=.08;moveBox(e,e.v[0],e.v[1],e.v[2]);const k=e.ground?.55:.9;e.v[0]*=k;e.v[2]*=k;e.v[1]*=.98;if(e.ground)e.v[1]=0;if(e.wob>0)e.wob--}
function useStand(e,h){if(h)return false;const s=held(0),o=eyePos(),d=dirOf(yaw,pitch),q=rayBox(o,d,entBox(e),9);const hy=q?o[1]+d[1]*q[0]-e.p[1]:1;const t=s&&IT[s.id];
  if(t&&t.armor!==undefined&&s.id!==undefined){const i=t.armor,old=e.arm[i];e.arm[i]={...s,n:1};if(s.n>1||creative()&&!old){useUp(0);if(old)handBack(old)}else setHeld(0,old);sfx('equip',e.p);worldTouched=true;return true}
  if(!s){let i=hy>1.55?0:hy>.95?1:hy>.45?2:3;if(!e.arm[i])i=[0,1,2,3].find(j=>e.arm[j])??-1;if(i>=0){setHeld(0,e.arm[i]);e.arm[i]=null;sfx('equip',e.p);worldTouched=true;return true}if(e.hand){setHeld(0,e.hand);e.hand=null;worldTouched=true;return true}return false}
  if(isBlk(s.id)&&!pl.sneak)return false;if(!e.hand&&pl.sneak){e.hand={...s,n:1};useUp(0);worldTouched=true;sfx('equip',e.p);return true}return false}
function hitStand(e){if(creative()||tickN-(e.hitT??-99)<9){breakStand(e);return}e.hitT=tickN;e.wob=8;sfx('hit',e.p,.5)}
function breakStand(e){if(e.dead)return;e.dead=true;const p=[e.p[0],e.p[1]+.8,e.p[2]];for(const s of[...e.arm,e.hand])if(s)spawnItem(s,p);if(survival()&&!rules.noDrops)spawnItem(bear(mk(ASTAND),e.tag),p);blockSound('break',PLANKS,p);for(let i=0;i<16;i++)crumb(PLANKS,0,p[0]+rr(-.2,.2),p[1]+rr(-.7,.7),p[2]+rr(-.2,.2),rr(-.05,.05),rr(0,.1),rr(-.05,.05),16)}
// ---------- fireworks ----------
function launch(p,s,o={}){const e=mkE('rocket',p,o.v||[rr(-.002,.002),.05,rr(-.002,.002)],.125,.25,{fx:s.fx||null,life:10*((s.fl||1)+1)+ri(6)+ri(7),str:!!o.v,by:o.by||'me',hs:null});sfx('launch',p,.9);return e}
function rocketTick(e){if(!e.str){e.v[0]*=1.15;e.v[2]*=1.15;e.v[1]+=.04}const sp=Math.hypot(...e.v),d=e.v.map(v=>v/(sp||1));e.dir=d;const hit=rayBlock(e.p,d,sp,2);let who=null,best=hit?hit.t:sp;if(e.str)for(const m of mobs){if(m.dead)continue;const r=rayBox(e.p,d,entBox(m,.3),best);if(r&&r[0]<=best){best=r[0];who=m}}
  for(let i=0;i<3;i++)e.p[i]+=d[i]*(who||hit?Math.max(0,best-.05):sp);part('spark',e.p[0]-d[0]*.2,e.p[1]-d[1]*.2,e.p[2]-d[2]*.2,-d[0]*.05+rr(-.02,.02),-d[1]*.05,-d[2]*.05+rr(-.02,.02),10,{tn:[1,.9,.6,1],s:.1});if(tickN%2===0)part('puff',e.p[0]-d[0]*.3,e.p[1]-d[1]*.3,e.p[2]-d[2]*.3,0,-.01,0,16,{s:.1});
  if(who||hit&&e.str||e.age>=e.life||hit&&e.age>2&&!e.str&&Math.abs(hit.n[1])>0)burstRocket(e);else if(e.p[1]>H+140)e.dead=true}
function burstRocket(e){e.dead=true;const n=e.fx?e.fx.length:0,P=e.p;if(!n){for(let i=0;i<6;i++)part('puff',P[0],P[1],P[2],rr(-.05,.05),rr(-.05,.05),rr(-.05,.05),12);return}
  const D=5+2*n,hit=(q,w,h)=>{const c=[q[0],q[1]+h*.5,q[2]],d=dist3(c,P);if(d>5||!seeThrough(P,c)&&!seeThrough(P,[q[0],q[1]+h*.9,q[2]]))return 0;return D*Math.sqrt((5-d)/5)};if(!gone()){const v=hit(pos,.3,pl.h);if(v>0)hurt(v,'explosion',P,{kb:.2})}for(const m of mobs)if(!m.dead){const v=hit(m.p,m.w,m.h);if(v>0)hurtMob(m,v,P,e.by==='me'?'me':null,.3)}
  e.fx.forEach((f,i)=>i<4?bloom(P,f,i):0);adv('firework');stats.rockets=(stats.rockets||0)+1}
const STARP=Array.from({length:10},(_,i)=>{const a=i*Math.PI/5,r=i%2?.42:1;return[Math.sin(a)*r,Math.cos(a)*r]});
// the picture in the sky: a ball, a large ball, a star that faces you, or loose sparks
function bloom(P,f,i=0){const c=()=>{const q=DYES[f.c[ri(f.c.length)]].c;return[q[0]/200+.12,q[1]/200+.12,q[2]/200+.12,1]},fc=f.f&&f.f.length?()=>{const q=DYES[f.f[ri(f.f.length)]].c;return[q[0]/200+.12,q[1]/200+.12,q[2]/200+.12,1]}:null,o=()=>({tn:c(),fc:fc?fc():null,tw:f.w?1:0,tr:f.t?1:0,s:rr(.26,.42)}),fly=(x,y,z,l)=>part('fw',P[0],P[1],P[2],x,y,z,l,o());
  const far=dist3(P,pos);sfx(f.s===1?'fwbig':'fwpop',P,2.2,{far:far>24});if(f.w)setTimeout(()=>{if(!title)sfx('fwtw',P,1.6)},700);part('flash',P[0],P[1],P[2],0,0,0,5,{s:f.s===1?5:3,tn:c()});
  if(f.s===2){const d=[pos[0]-P[0],pos[2]-P[2]],l=Math.hypot(...d)||1,r=[-d[1]/l,d[0]/l];for(let k=0;k<10;k++){const a=STARP[k],b=STARP[(k+1)%10];for(let j=0;j<8;j++){const u=lerp(a[0],b[0],j/8),v=lerp(a[1],b[1],j/8);fly(r[0]*u*.62,v*.62,r[1]*u*.62,34);if(j%2===0)fly(r[0]*u*.3,v*.3,r[1]*u*.3,30)}}return}
  if(f.s===3){for(let k=0;k<90;k++){const a=rr(0,6.28),q=rr(.05,.4);fly(Math.cos(a)*q,rr(.1,.62),Math.sin(a)*q,36)}return}
  const N=f.s===1?240:100,S=f.s===1?.86:.46;for(let k=0;k<N;k++){const y=1-2*(k+.5)/N,r=Math.sqrt(1-y*y),a=k*2.39996;fly(Math.cos(a)*r*S+rr(-.02,.02),y*S+rr(-.02,.02),Math.sin(a)*r*S+rr(-.02,.02),f.s===1?42:32)}}
// ---------- crossbow ----------
const crossTime=s=>Math.max(1,25-5*(s&&s.e&&s.e.quick||0));
// what goes on the string: a rocket in the other hand, or an arrow from the bag
function crossAmmo(){for(const h of[1,0])if(held(h)&&held(h).id===ROCKET)return h;return creative()||countOf(ARROW)?-1:-2}
function crossLoad(h){const s=held(h),q=crossAmmo();if(q===-2)return;let ld;if(q>=0){const r=held(q);ld={r:1,fl:r.fl||1};if(r.fx)ld.fx=r.fx;useUp(q)}else{ld={a:1};if(!creative())bear(ld,(takeOne(ARROW)||{}).nm)}s.ld=ld;hudDirty=true;sfx('crossload',pos,.9);buzz(12)}
function crossFire(h){const s=held(h),ld=s.ld,E=s.e||{},e=eyePos();delete s.ld;hudDirty=true;const N=E.multi?[0,-10,10]:[0];for(const a of N){const Y=yaw+a*DEG,d=dirOf(Y,pitch),p=[e[0]+d[0]*.2,e[1]-.12+d[1]*.2,e[2]+d[2]*.2];if(ld.r)launch(p,ld,{v:d.map(v=>v*1.6)});else shoot('arrow',p,d,3.15,1,{dmg:2,crit:true,by:'me',pick:!a&&!creative(),prc:E.pierce||0,cb:1,tag:ld.nm})}
  sfx('crossfire',pos,1);buzz(20);wearHand(h,ld.r?3:N.length);stats.shots=(stats.shots||0)+1;adv('crossbow');armP-=.12}
// ---------- spears ----------
const spearT=()=>{const s=held(0);return s&&isSpear(s.id)?IT[s.id]:null},SPM=[.7,.82,.82,.95,.7,1.075];
// everything along the point, near ones first; too close does not count
function inLine(R,box,near){const o=eyePos(),d=dirOf(yaw,pitch),h=rayBlock(o,d,R,2),L=[];const mx=h?h.t:R;for(const m of mobs){if(m.dead||m===pl.ride)continue;const r=rayBox(o,d,entBox(m,box(m)),mx);if(r&&r[0]>=near)L.push([r[0],m])}return L.sort((a,b)=>a[0]-b[0]).map(q=>q[1])}
function jab(){const s=held(0),t=IT[s.id],c=charge(),E=s.e||{};doSwing();sfx('jab',pos,.6);if(aimMob&&aimMob.t){hitThing(aimMob);pl.atkT=0;return}
  let n=(t.dmg+(hasEf('strength')?3*hasEf('strength'):0)-(hasEf('weak')?4:0))*(.2+c*c*.8);const L=inLine(creative()?5.5:4.5,helpBox,1);pl.atkT=0;if(E.lunge&&c>.9&&pl.food>6&&!pl.ride){const f=dirOf(yaw,Math.max(-.2,pitch)),k=.38+.3*E.lunge;vel[0]+=f[0]*k;vel[1]+=f[1]*k*.7+(pl.ground?.08:0);vel[2]+=f[2]*k;exhaust(4*E.lunge);wearHand(0)}
  if(!L.length){if(survival())missT=10;return}let hit=0;for(const m of L){let x=0;if(E.sharp)x+=.5*E.sharp+.5;if(E.smite&&m.i.undead)x+=2.5*E.smite;if(E.bane&&(kindOf(m)==='spider'||m.k==='bee'))x+=2.5*E.bane;if(hurtMob(m,Math.max(0,n+x*c),pos,'me',.4+(E.knock||0)*.4)){hit++;if(E.fire)m.fire=Math.max(m.fire||0,E.fire*80)}}
  if(hit){sfx(c>.85?'hit':'hitweak',L[0].p,.8);wearHand(0);exhaust(.1);buzz(12)}}
const speedOf=()=>pl.ride?[pl.ride.p[0]-pl.ride.pp[0],pl.ride.p[1]-pl.ride.pp[1],pl.ride.p[2]-pl.ride.pp[2]]:[pos[0]-ppos[0],pos[1]-ppos[1],pos[2]-ppos[2]];
// with the point held out the speed of both decides
function spearTick(used,s){if(used<8)return;const d=dirOf(yaw,pitch),v=speedOf();for(const m of inLine(4.5,()=>.15,.6)){if(tickN-(m.spT??-99)<10)continue;const w=[m.p[0]-m.pp[0],m.p[1]-m.pp[1],m.p[2]-m.pp[2]],sp=((v[0]-w[0])*d[0]+(v[1]-w[1])*d[1]+(v[2]-w[2])*d[2])*20;if(sp<4.4)continue;const E=s.e||{},n=fl(sp*SPM[s.id-SPEAR0])+(E.sharp?.5*E.sharp+.5:0);m.spT=tickN;if(hurtMob(m,n,pos,'me',sp>5?.8+(E.knock||0)*.4:.2)){sfx('hitkb',m.p,1);buzz(24);wearHand(useHand);if(E.fire)m.fire=Math.max(m.fire||0,E.fire*80);for(let i=0;i<10;i++)part('crit',m.p[0]+rr(-.3,.3),m.p[1]+rr(.4,m.h),m.p[2]+rr(-.3,.3),rr(-.12,.12),rr(0,.18),rr(-.12,.12),12);adv('charge')}}}
// ---------- a hand that keeps doing something; true: it was one of these ----------
let holdOff=false; // the button must be let go before the next use
function usingNew(left,s){const used=pl.useMax-left;switch(useKind){
  case'cross':{const n=pl.useMax;if(used===fl(n*.2)||used===fl(n*.6))sfx('crosspull',pos,.6,{hi:used>n*.4?1.2:.9});if(left<=0){const h=useHand;crossLoad(h);endUse();holdOff=true}return true}
  case'spear':spearTick(used,s);if(left<=0)endUse();return true;case'brush':brushTick(used,s);if(left<=0)endUse();return true}
  return false}
// things used in the air and on blocks
function useItemNew(h,s){const id=s.id,k=bs(id);
  if(id===CROSSBOW){if(s.ld){crossFire(h);doSwing();return true}if(crossAmmo()===-2)return false;startUse(h,crossTime(s),'cross');return true}
  if(isSpear(id)&&h===0){startUse(h,1200,'spear');sfx('spearup',pos,.5);return true}if(id===BRUSH){startUse(h,1200,'brush');brushN=0;return true}
  if(k===BUNDLE){if(!s.c||!s.c.length)return false;const c=s.c.slice(),o=c.pop();setHeld(h,bundled(s,c));throwOut(o);sfx('bundleout',pos,.6);doSwing();return true}
  if(id===WBOOK||id===SBOOK){openBook(s,{h});return true}if(id===EMAP){const m=newMap(0,pos[0],pos[2]);useUp(h);const o={id:MAP,n:1,mp:m};if(!held(h))setHeld(h,o);else handBack(o);sfx('book',pos,.7);adv('map');return true}}
function useOnNew(h,s,a){const[x,y,z]=a.p,b=a.b,id=s.id,c=mid(x,y,z);
  if(id===COMPASS&&b===LODE){const o={...s,n:1,lo:[x,y,z]};if(s.n>1){useUp(h);handBack(o)}else setHeld(h,o);sfx('lode',c,.8);adv('lode');return true}
  if(id===BUCKET&&b===PSNOW){setBlock(x,y,z,AIR,0,2);blockSound('break',SNOWBLOCK,c);turnInto(h,PSBUCKET);return true}if(id===BRUSH||isSpear(id)||id===CROSSBOW)return useItemNew(h,s);
  const nn=a.n||DIRS[a.f];let X=x,Y=y,Z=z;if(!(REPL[b]===1&&b!==AIR)){X+=nn[0];Y+=nn[1];Z+=nn[2]}
  if(id===PSBUCKET){if(Y<1||Y>=H||!REPL[get(X,Y,Z)])return false;setBlock(X,Y,Z,PSNOW,0,2);sfx('place',c,.9,{b:SNOWBLOCK});if(!creative())turnInto(h,BUCKET);return true}
  if(id===ASTAND){if(a.f===3||!isFree(X+.5,Y+.001,Z+.5,.25,1.97)||ents.some(e=>e.t==='stand'&&!e.dead&&Math.abs(e.p[0]-X-.5)<.5&&Math.abs(e.p[2]-Z-.5)<.5&&Math.abs(e.p[1]-Y)<1.9))return false;mkStand([X+.5,Y,Z+.5],Math.round((yaw+Math.PI)/(Math.PI/4))*Math.PI/4).tag=held(h).nm;useUp(h);sfx('place',c,.8,{b:PLANKS});worldTouched=true;adv('stand');return true}
  if(id===ROCKET){const n=a.n;launch([a.at[0]+n[0]*.15,a.at[1]+n[1]*.15,a.at[2]+n[2]*.15],s);useUp(h);return true}}
// ---------- a bundle holds as much as one stack ----------
const weightOf=s=>s?bs(s.id)===BUNDLE?4+bundleW(s):64/maxStack(s.id):0,bundleW=s=>(s.c||[]).reduce((a,q)=>a+weightOf(q)*q.n,0),bundled=(s,c)=>{const o={...s};if(c.length)o.c=c;else delete o.c;return o};
const mayBundle=s=>!(isBlk(s.id)&&bs(s.id)===CCHEST&&s.c);
// takes as much of q as there is room for; returns [bundle, how many]
function intoBundle(s,q){if(!mayBundle(q))return[s,0];const n=Math.min(q.n,fl((64-bundleW(s)+1e-6)/weightOf(q)));if(n<=0)return[s,0];const c=(s.c||[]).map(v=>({...v}));const i=c.findIndex(v=>canMerge(v,q)&&v.n+n<=maxStack(q.id));if(i>=0){const v=c.splice(i,1)[0];v.n+=n;c.push(v)}else c.push({...q,n});return[bundled(s,c),n]}
// a click with a bundle in it; true: done
function bundlePress(s,b){const c=ui.cur,q=s.A&&s.A[s.i];if(s.out)return false;
  if(q&&bs(q.id)===BUNDLE&&(c?bs(c.id)!==BUNDLE||b===2:b===2)){if(c){const[o,n]=intoBundle(q,c);if(!n){sfx('bundleno',pos,.5);return true}putS(s,o);c.n-=n;if(c.n<=0)ui.cur=null;sfx('bundlein',pos,.6);adv('bundle');return true}if(!q.c)return false;const L=q.c.slice(),o=L.pop();putS(s,bundled(q,L));ui.cur=o;sfx('bundleout',pos,.6);return true}
  if(c&&bs(c.id)===BUNDLE){if(q&&bs(q.id)!==BUNDLE){const[o,n]=intoBundle(c,q);if(!n){sfx('bundleno',pos,.5);return true}ui.cur=o;q.n-=n;if(q.n<=0)putS(s,null);sfx('bundlein',pos,.6);adv('bundle');return true}if(!q&&b===2&&c.c){const L=c.c.slice(),o=L[L.length-1];if(!s.ok(o)||o.n>cap(s,o))return true;L.pop();putS(s,o);ui.cur=bundled(c,L);sfx('bundleout',pos,.6);return true}}
  return false}
