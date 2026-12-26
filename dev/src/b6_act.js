// ---------- What the player carries ----------
const inv=new Array(36).fill(null),arm=[null,null,null,null],off=[null];let sel=0,hudDirty=true;
const held=h=>h?off[0]:inv[sel],setHeld=(h,s)=>{if(h)off[0]=s;else inv[sel]=s;hudDirty=true};
const mk=(id,n=1,d)=>d?{id,n,d}:{id,n};
const canMerge=(a,b)=>!!a&&!!b&&a.id===b.id&&maxStack(a.id)>1&&!a.d&&!b.d&&!a.e&&!b.e&&(a.nm||'')===(b.nm||'')&&exEq(a,b);
// puts a stack away: first onto equal ones (hand, offhand, bar, bag), then into empty places; returns what did not fit
function addStack(s,A=inv){let n=s.n;const mx=maxStack(s.id);
  if(mx>1)for(const i of [sel,-1,...A.keys()]){if(n<=0)break;const q=i<0?off[0]:A[i];if(q&&canMerge(q,s)&&q.n<mx){const k=Math.min(mx-q.n,n);q.n+=k;n-=k;if(i>=0)bump[i]=tickN}}
  for(let i=0;i<A.length&&n>0;i++)if(!A[i]){const k=Math.min(mx,n);A[i]={...s,n:k};bump[i]=tickN;n-=k}
  hudDirty=true;return n}
const bump={};
const give=(id,n=1,o={})=>{const l=addStack({id,n,...o});if(l>0)throwOut({id,n:l,...o});onGet(id)};
function throwOut(s){const d=dirOf(yaw,pitch),e=eyePos();return spawnItem(s,[e[0],e[1]-.3,e[2]],[d[0]*.3+rr(-.02,.02),d[1]*.3+.1,d[2]*.3+rr(-.02,.02)],40)}
const countOf=id=>{let n=0;for(const s of inv)if(s&&s.id===id)n+=s.n;if(off[0]&&off[0].id===id)n+=off[0].n;return n};
function takeOne(id){for(const h of[1,0])if(held(h)&&held(h).id===id){const s=held(h);useUp(h);return s}for(let i=0;i<36;i++)if(inv[i]&&inv[i].id===id){const s=inv[i];if(--s.n<=0)inv[i]=null;hudDirty=true;return s}return null}
function useUp(h,n=1){if(creative())return;const s=held(h);if(!s)return;s.n-=n;if(s.n<=0)setHeld(h,null);hudDirty=true}
// swap one used item for another (buckets, bowls, bottles)
// (o: what the new thing keeps of the old one, a name or its magic)
function turnInto(h,id,o){const q={...mk(id),...o};if(creative()){if(id!==BUCKET&&!inv.some(s=>s&&s.id===id))addStack(q);return}const s=held(h);if(s.n<=1)setHeld(h,q);else{s.n--;const l=addStack({...q});if(l)throwOut(q)}hudDirty=true}
function wearHand(h,n=1){const s=held(h);if(!s||creative())return;const t=IT[s.id];if(!t||!t.dur)return;const u=s.e&&s.e.unbreak||0;let k=0;for(let i=0;i<n;i++)if(!u||Math.random()<1/(u+1))k++;s.d=(s.d||0)+k;if(s.d>=t.dur){setHeld(h,null);sfx('toolbreak',pos);const T1=T[t.tile];for(let i=0;i<10;i++)part('crumb',pos[0]+dirOf(yaw,0)[0]*.5+rr(-.2,.2),eyeY()-.2+rr(-.2,.2),pos[2]+dirOf(yaw,0)[2]*.5+rr(-.2,.2),rr(-.05,.05),.08,rr(-.05,.05),16,{t:T1,u:4+ri(6),v:4+ri(6),w:3,s:.05});if(h===0)endUse()}hudDirty=true}
function wearPiece(i,k){const s=arm[i];if(!s)return;const u=s.e&&s.e.unbreak||0;for(let j=0;j<k;j++)if(!u||Math.random()<.6+.4/(u+1))s.d=(s.d||0)+1;if(s.d>=IT[s.id].dur){arm[i]=null;sfx('toolbreak',pos)}}
function wearArmour(n){if(creative())return;const k=Math.max(1,fl(n/4));for(let i=0;i<4;i++)wearPiece(i,k);hudDirty=true}
// experience repairs things that carry mending
function mendWith(n){const L=[held(0),held(1),...arm].filter(s=>s&&s.e&&s.e.mend&&s.d>0);while(L.length&&n>0){const s=L[ri(L.length)];const k=Math.min(s.d,n*2);s.d-=k;n-=Math.ceil(k/2);if(!s.d){delete s.d;L.splice(L.indexOf(s),1)}}hudDirty=true;return Math.max(0,n)}
const ench=(k,h=0)=>{const s=held(h);return s&&s.e&&s.e[k]||0};
const curTool=()=>{const s=held(0);return s?isTool(s.id):null};
// ---------- pointing ----------
let aim=null,aimMob=null,aimPt=null; // the block and the creature under the crosshair
const reachB=()=>creative()?5:4.5,reachM=()=>creative()?5:3;
let tapDir=null; // touch: the direction of the finger instead of the crosshair
function findAim(){const o=eyePos(),d=tapDir||dirOf(yaw,pitch),R=reachB();const h=gone()||pl.sleep?null:rayBlock(o,d,R,0);aim=h;aimMob=null;let best=h?h.t:R;const mr=Math.min(best,reachM());let bd=mr;
  if(!gone()&&!pl.sleep){for(const m of mobs){if(m.dead||m===pl.ride)continue;const r=rayBox(o,d,entBox(m,helpBox(m)),bd);if(r&&r[0]<=bd){bd=r[0];aimMob=m}}for(const e of ents){if(e.t!=='boat'&&e.t!=='cart'&&e.t!=='stand'||e===pl.ride||e.dead)continue;const r=rayBox(o,d,entBox(e),bd);if(r&&r[0]<=bd){bd=r[0];aimMob=e}}}
  if(aimMob)aim=null;aimPt=[o,d]}
// ---------- swinging, hitting ----------
let swing=0,swingOn=false,pswing=0,equip=1,pequip=1,shown=null; // swing 0..1, equip: how far the held thing is raised
function doSwing(){if(!swingOn||swing>=.5){swingOn=true;swing=0;pswing=0}}
function handTick(){pswing=swing;if(swingOn){const n=6-Math.min(3,hasEf('haste'))+2*hasEf('fatigue');swing+=1/n;if(swing>=1){swing=0;pswing=0;swingOn=false}}
  pequip=equip;const s=held(0),k=s?s.id:0,want=shown===k?1:0;const c=pl.atkT>=cool()?1:clamp((pl.atkT/cool())**3,0,1);equip+=clamp((want?Math.max(c,.0):0)-equip,-.4,.4);if(equip<.1&&shown!==k)shown=k;poff=eoff;const o=held(1),q=o?o.id:0;eoff+=clamp((shownO===q?1:0)-eoff,-.4,.4);if(eoff<.1)shownO=q}
let eoff=1,poff=1,shownO=0;
const cool=()=>{const t=curTool();return 20/(t?t.aspd:4)}; // ticks between full-strength blows
const charge=()=>clamp((pl.atkT+.5)/cool(),0,1);
function attack(){ // left button on a creature, or into the air
  if(gone()||pl.sleep||pl.useT>0)return;if(spearT()){jab();return}doSwing();const m=aimMob;if(!m){pl.atkT=0;if(survival())missT=10;return}
  if(m.t){hitThing(m);pl.atkT=0;return}
  const s=held(0),t=curTool(),c=charge();let n=(t?t.dmg:1)+(hasEf('strength')?3*hasEf('strength'):0)-(hasEf('weak')?4:0);n*=.2+c*c*.8;const e=(s&&s.e)||{};let x=0;if(e.sharp)x+=.5*e.sharp+.5;if(e.smite&&m.i.undead)x+=2.5*e.smite;if(e.bane&&(kindOf(m)==='spider'||m.k==='bee'))x+=2.5*e.bane;x*=c;pl.atkT=0;
  const strong=.2+c*c*.8>=.848,fast=pl.sprint,crit=strong&&pl.fallD>0&&!pl.ground&&!pl.ladder&&!(pl.water>0)&&!pl.ef.blind&&!fast&&!pl.fly;if(crit)n*=1.5;n+=x;if(n<=0)return;
  const swp=strong&&!crit&&!fast&&pl.ground&&t&&t.tool==='sword';const kb=(e.knock||0)+(strong&&fast?1:0);if(e.fire&&!m.fire)m.fire=1;
  const ok=hurtMob(m,n,pos,'me',.4);if(ok){buzz(crit||kb?22:12);if(kb){const f=dirOf(yaw,0);m.v[0]=m.v[0]/2+f[0]*kb*.5;m.v[2]=m.v[2]/2+f[2]*kb*.5;if(m.ground)m.v[1]=Math.min(.4,m.v[1]/2+kb*.5);vel[0]*=.6;vel[2]*=.6;pl.sprint=false;sfx('hitkb',m.p,.8)}
    if(e.fire)m.fire=Math.max(m.fire,e.fire*80);if(crit){sfx('crit',m.p,.8);for(let i=0;i<14;i++)part('crit',m.p[0]+rr(-.4,.4),m.p[1]+Math.random()*m.h,m.p[2]+rr(-.4,.4),rr(-.15,.15),rr(0,.2),rr(-.15,.15),12)}else sfx(strong?'hit':'hitweak',m.p,.8);
    if(x>0)for(let i=0;i<8;i++)part('ench',m.p[0]+rr(-.4,.4),m.p[1]+Math.random()*m.h,m.p[2]+rr(-.4,.4),rr(-.1,.1),rr(0,.2),rr(-.1,.1),12);
    if(swp){for(const q of mobs)if(q!==m&&!q.dead&&Math.abs(q.p[0]-m.p[0])<m.w+1+q.w&&Math.abs(q.p[2]-m.p[2])<m.w+1+q.w&&Math.abs(q.p[1]-m.p[1])<1.2&&dist3(q.p,pos)<3.2&&!(q.owner))hurtMob(q,1+(e.sweep?n*e.sweep/(e.sweep+1):0),pos,'me',.4);const f=dirOf(yaw,0);part('sweep',pos[0]+f[0]*1.1,pos[1]+.9,pos[2]+f[2]*1.1,0,0,0,4,{l:4});sfx('sweep',m.p,.8)}
    if(t&&HITWEAR[t.tool])wearHand(0,HITWEAR[t.tool]);exhaust(.1);for(const w of mobs)if(w.k==='wolf'&&w.owner&&!w.sit&&w!==m&&!m.owner&&!m.dead&&!m.i.boom&&!m.made)w.tgt=m}else sfx('hitweak',m.p,.5)}
let missT=0;const HITWEAR={sword:1,pick:2,axe:2,shovel:2,hoe:2};
function hitThing(e){if(e.t==='stand'){hitStand(e);return}if(e.t==='boat'||e.t==='cart'){sfx('hit',e.p,.6);e.hp=(e.hp??4)-(creative()?9:(curTool()?curTool().dmg:1)*(.2+charge()**2*.8));e.rock=10;if(e.hp<0)breakThing(e)}}
// ---------- mining ----------
const mine={on:false,p:null,k:0,pk:0,wait:0,t:0};
const sameP=(a,b)=>a&&b&&a[0]===b[0]&&a[1]===b[1]&&a[2]===b[2];
const rate=(b,m)=>{const r=breakRate(b,m,curTool(),{eff:ench('eff'),haste:hasEf('haste'),water:pl.headW&&!armEnch('aqua'),air:!pl.ground&&!pl.fly&&!pl.ride});return hasEf('fatigue')?r*.3:r};
function mineTick(down,long=true){mine.pk=mine.k;if(mine.wait>0)mine.wait--;if(missT>0)missT--;
  if(!down||!aim||pl.dead||pl.useT>0||pl.sleep){if(mine.p&&!down)mine.wait=Math.min(mine.wait,0);mine.p=null;mine.k=0;mine.pk=0;return}
  const h=aim;if(creative()){if(mine.wait>0||!long)return;const t=curTool();if(t&&(t.tool==='sword'||t.tool==='spear'))return;doSwing();breakBlock(...h.p);mine.wait=5;return}
  if(!sameP(mine.p,h.p)||mine.b!==h.b){mine.p=h.p.slice();mine.b=h.b;mine.k=0;mine.pk=0;mine.t=0}
  if(missT>0||spearT())return;doSwing();if(mine.wait>0)return;const r=rate(h.b,h.m);mine.k+=r;if(mine.t++%4===0){blockSound('hit',h.b,[h.p[0]+.5,h.p[1]+.5,h.p[2]+.5],.35);}if(tickN%2===0)chips(h.b,h.m,h);
  if(mine.k>=1){breakBlock(...h.p);mine.wait=r>=1?0:5;mine.p=null;mine.k=0;mine.pk=0}}
function breakBlock(x,y,z){const b=get(x,y,z),m=metaAt(x,y,z);if(b===AIR||UNBREAK(b)&&survival()||b===FRAME&&frameOut(x,y,z))return;const s=held(0),t=curTool(),c=[x+.5,y+.5,z+.5],wl=WLOG[b]&&b!==WATER;burst(b,m,x,y,z);blockSound('break',b,c);if(b!==FRAME&&hardOf(b,m)>0)buzz(b===STONE||hardOf(b,m)>1?14:9);
  if(creative()){if(b===PAINT||b===DPOT||b===BANNER)noSpill(x,y,z,b,m); // both halves go; only what was kept inside falls out
    if(b===BED2){const f=F4[m&3],q=m&4?-1:1;if(get(x+f[0]*q,y,z+f[1]*q)===b)setBlock(x+f[0]*q,y,z+f[1]*q,AIR,0,1)}if(isDuo(b)&&m&8&&get(x,y-1,z)===b)setBlock(x,y-1,z,AIR,0,1);setBlock(x,y,z,wl?WATER:AIR,0,2);return}
  stats.mined=(stats.mined||0)+1;if(b===DPOT&&t&&HITWEAR[t.tool]&&!(s.e&&s.e.silk)){const q=tiles.get(gk(x,y,z));if(q)q.br=1}const ok=canHarvest(b,m,t),e=s&&s.e||{};let ice=(b===ICE||b===FROSTED)&&!e.silk;
  if(ok&&!rules.noDrops){for(const[id,n]of dropsOf(b,m,t,{silk:e.silk,fort:e.fortune||0}))if(n>0)dropAt(id,n,x,y,z);const xp=e.silk?0:oreXP(b);if(xp)spawnXP([x+.5,y+.4,z+.5],xp)}
  if(t&&t.dur&&hardOf(b,m)>0&&t.tool!=='bow'&&t.tool!=='rod'&&t.tool!=='shield'&&t.tool!=='flint'&&t.tool!=='cross'&&t.tool!=='brush')wearHand(0,t.tool==='sword'?2:1);exhaust(.005);onBreak(b,m,ok);
  if(ice&&(SOLID[get(x,y-1,z)]||LIQ[get(x,y-1,z)]))setBlock(x,y,z,WATER,0,2);else{softCut=b===TRIPW&&s&&s.id===SHEARS;setBlock(x,y,z,wl?WATER:AIR,0,2);softCut=false}}
// ---------- placing ----------
const lookF=()=>{const d=dirOf(yaw,0);return Math.abs(d[0])>Math.abs(d[2])?(d[0]>0?0:1):d[2]>0?2:3}; // facing the player looks towards
const lookD=()=>{const d=dirOf(yaw,pitch),a=d.map(Math.abs);return a[1]>=a[0]&&a[1]>=a[2]?(d[1]>0?2:3):a[0]>a[2]?(d[0]>0?0:1):d[2]>0?4:5};
// nobody may stand where the block goes
function bodyFree(b,m,x,y,z){const S=colBoxes(b,m,exW(b,m,x,y,z));if(!SOLID[b]||!S.length)return true;const hit=(p,w,h)=>S.some(a=>p[0]-w<x+a[3]&&p[0]+w>x+a[0]&&p[1]<y+a[4]&&p[1]+h>y+a[1]&&p[2]-w<z+a[5]&&p[2]+w>z+a[2]);const E=1e-4;if(hit([pos[0],pos[1]+E,pos[2]],.3-E,pl.h-2*E))return false;for(const q of mobs)if(!q.dead&&hit(q.p,q.w-.01,q.h-.01))return false;for(const e of ents)if((e.t==='boat'||e.t==='cart'||e.t==='tnt'||e.t==='stand')&&hit(e.p,e.w-.01,e.h-.01))return false;return true}
// returns true when something was put down
function placeItem(h,hit){const s=held(h);if(!s||!hit)return false;let id=s.id;const bi=bs(id),v=vr(id);let b=isBlk(id)?bi:PLACES[id]||0;if(!b)return false;
  let[x,y,z]=hit.p,f=hit.f;const tb=hit.b,tm=hit.m;let into=REPL[tb]===1&&!(b===tb&&b!==SNOWLAYER)&&!(b===VINE&&tb===VINE);const fr=[hit.at[0]-x,hit.at[1]-y,hit.at[2]-z];
  // slabs join, snow piles up
  if(isSlab(b)&&tb===b&&(tm>>2)===v&&((tm&1)===0&&f===2||(tm&1)===1&&f===3)){if(!bodyFree(STONE,0,x,y,z))return false;return put(h,x,y,z,DSLABOF[b],v<<2)}
  if(b===CANDLE&&tb===b&&(tm>>3)===v&&(tm&3)<3&&!pl.sneak)return put(h,x,y,z,b,tm+1);
  if(b===SNOWLAYER&&tb===SNOWLAYER&&(tm&7)<7&&f===2)return put(h,x,y,z,(tm&7)===6?SNOWBLOCK:SNOWLAYER,(tm&7)===6?0:tm+1);
  if(!into){x+=DIRS[f][0];y+=DIRS[f][1];z+=DIRS[f][2]}else f=tb!==VINE?2:f;
  if(y<1||y>=H||x<0||z<0||x>=W||z>=W){if(y>=H)say('여기보다 높이 쌓을 수 없어요 (최대 '+(H-1)+'칸)');return false}
  const cur=get(x,y,z);if(isSlab(b)&&cur===b&&(metaAt(x,y,z)>>2)===v){if(!bodyFree(STONE,0,x,y,z))return false;return put(h,x,y,z,DSLABOF[b],v<<2)}if(b===CANDLE&&cur===b&&(metaAt(x,y,z)>>3)===v&&(metaAt(x,y,z)&3)<3)return put(h,x,y,z,b,metaAt(x,y,z)+1);
  if(!REPL[cur]||cur===b&&b!==VINE&&b!==SNOWLAYER)return false;
  let m=B[b].im?B[b].im(v):v;const lf=lookF(),upper=into?false:f===3||f!==2&&fr[1]>.5,pm=placeMore(b,x,y,z,f,lf,v,h,upper);if(pm===true||pm===false)return pm;if(pm>=0)m=pm;else switch(b){
    case LOG:m=v|(f<2?1:f>3?2:0)<<3;break;case DEEPSLATE:case HAY:m=f<2?1:f>3?2:0;break;case LEAVES:m=v|8;break;
    case SLAB_S:case SLAB_P:m=v<<2|(upper?1:0);break;case STAIRS_W:case STAIRS_S:m=lf|(upper?4:0)|v<<3;break;
    case FURNACE:case SMOKER:case BLAST:case JACKO:m=F2D[OP4[lf]];break;case PUMPKIN:m=v?1+F2D[OP4[lf]]:0;break;case BARREL:m=OPP[lookD()];break;
    case CHEST:case CCHEST:{m=F2D[OP4[lf]];const hi=b===CCHEST?v<<5:0;if(!pl.sneak)for(const side of[8,16]){const q=m|side,[dx,dz]=chestSide(q);if(get(x+dx,y,z+dz)===b&&(metaAt(x+dx,y,z+dz)&31)===m){setBlock(x+dx,y,z+dz,b,m|(24-side)|hi,1);m=q;break}}m|=hi;break}
    case TORCH:case CTORCH:case REDTORCH:{const o=f===3?-1:f===2?0:[1,2,0,0,3,4][f];const L=o>=0?[o,0,1,2,3,4]:[0,1,2,3,4];m=-1;for(const q of L)if(stays(x,y,z,b,q)){m=q;break}if(m<0)return false;break}
    case LADDER:{m=f===2||f===3?-1:[1,2,0,0,3,4][f];if(m<0||!stays(x,y,z,b,m)){m=-1;for(const q of[1,2,3,4])if(stays(x,y,z,b,q)){m=q;break}}if(m<0)return false;break}
    case LEVER:case BUTTON:m=f;if(!stays(x,y,z,b,m))return false;break;
    case DOOR:case IRONDOOR:case CDOOR:{if(y+1>=H||!REPL[get(x,y+1,z)])return false;const n=OP4[lf],lx=F4[CW4[lf]],rx=F4[CCW4[lf]];const D=(a,q)=>{const k=get(x+a[0],y,z+a[1]);return k===b&&!(metaAt(x+a[0],y,z+a[1])&8)?metaAt(x+a[0],y,z+a[1]):-1};
      const full=a=>(FULLC[get(x+a[0],y,z+a[1])]?1:0)+(FULLC[get(x+a[0],y+1,z+a[1])]?1:0);const L=F4[CCW4[n]],R=F4[CW4[n]];const dl=D(L),dr=D(R),bal=full(R)-full(L);let hinge=dl>=0&&dr<0?1:dr>=0&&dl<0?0:bal>0?1:bal<0?0:(()=>{const px=hit.at[0]-x-.5,pz=hit.at[2]-z-.5;return px*R[0]+pz*R[1]>-1e-6?1:0})();
      m=n|(b!==IRONDOOR?v<<4:0)|(hinge?0:128);m=doorHinge(m,n,hinge);if(!(sturdy(x,y-1,z,2)))return false;if(!bodyFree(b,m,x,y,z)||!bodyFree(b,m|8,x,y+1,z))return false;setBlock(x,y+1,z,b,m|8,3);setBlock(x,y,z,b,m,2);doneP(h,b,x,y,z);return true}
    case BED2:{const a=F4[lf],X=x+a[0],Z=z+a[1];if(!loaded(X,Z)||!REPL[get(X,y,Z)])return false;m=lf|v<<3;if(!bodyFree(b,m,x,y,z)||!bodyFree(b,m,X,y,Z))return false;setBlock(X,y,Z,b,m|4,3);setBlock(x,y,z,b,m,2);doneP(h,b,x,y,z);return true}
    case TRAPDOOR:case ITRAP:case CTRAP:m=(f===2||f===3?OP4[lf]:D2F[f])|(f===3||f!==2&&fr[1]>.5?8:0)|v<<4;m=m&~3|(f===2||f===3?lf:OP4[D2F[f]]);break;case GATE:m=OP4[lf]|v<<3;break;
    case SIGN:if(f===3)return false;m=f===2?(Math.round((Math.PI-(yaw+Math.PI))/(Math.PI*2)*16+32)&15)|v<<5:16|D2F[f]|v<<5;if(!stays(x,y,z,b,m)||!put(h,x,y,z,b,m))return false;tiles.set(gk(x,y,z),{t:'s',x:['','','',''],c:0});editSign(x,y,z);return true;
    case PISTON:m=OPP[lookD()]|(v?16:0);break;case REPEATER:m=lf;break;case RAIL:case GRAIL:case DRAIL:case ARAIL:m=railShape(x,y,z,lf<2?1:0,b!==RAIL,b===RAIL&&powered(x,y,z));break;
    case VINE:{if(tb===VINE&&into){x=hit.p[0];y=hit.p[1];z=hit.p[2]}const o=cur===VINE?metaAt(x,y,z):0;let q=0;const c=D2F[OPP[f]];for(const w of[c,lf,0,1,2,3])if(w>=0&&!(o>>w&1)&&FULLC[get(x+F4[w][0],y,z+F4[w][1])]){q=1<<w;break}if(!q)return false;m=o|q;break}
    case LANTERN:m=f===3&&SOLID[get(x,y+1,z)]?1:SOLID[get(x,y-1,z)]?0:SOLID[get(x,y+1,z)]?1:-1;if(m<0)return false;break;case LILYPAD:return false;
    case CARROTS:case POTATOES:case WHEAT:case BEETROOTS:case PUMPKIN_STEM:case MELON_STEM:if(hit.f!==2||tb!==FARMLAND)return false;m=0;break;case REDWIRE:m=0;break;case SEAGRASS:case KELP:if(cur!==WATER)return false;m=0;break;
    case CACTUS:case SUGARCANE:m=0;break;case SAPLING:m=v;break;case MINERAL:m=v;break}
  if((FRAG[b]||SUPP.has(b)||b===SNOWLAYER||b===CACTUS)&&!stays(x,y,z,b,m))return false;if(!bodyFree(b,m,x,y,z))return false;
  return put(h,x,y,z,b,m)}
// hinge side as the shape module wants it: bit 7 = the post is on the +x side of a door drawn for facing north
const doorHinge=(m,n,right)=>right?m&~128:m|128;
function put(h,x,y,z,b,m){if(b===PATH)return false;if(!setBlock(x,y,z,b,m,2))return false;doneP(h,b,x,y,z);return true}
function doneP(h,b,x,y,z){const s=held(h);if(s&&s.nm&&HASNAME.has(b))nameBox(b,x,y,z,s.nm);blockSound('place',b,[x+.5,y+.5,z+.5]);useUp(h);stats.placed=(stats.placed||0)+1;onPlace(b);if(isRail(b))joinRails(x,y,z);if(b===LEVER||b===REDTORCH||b===REPEATER||b===MINERAL)powerFrom(x,y,z);if(GRAV[b]||LIQ[b])plan(x,y,z,b,2);if(b===JACKO||b===PUMPKIN&&metaAt(x,y,z)>0)buildUp(x,y,z)}
const PLACES={[SEEDS]:WHEAT,[CARROT]:CARROTS,[POTATO]:POTATOES,[BEETSEEDS]:BEETROOTS,[PUMPSEEDS]:PUMPKIN_STEM,[MELONSEEDS]:MELON_STEM,[REDSTONE]:REDWIRE,[STRING]:TRIPW,[COCOAB]:COCOA,[BERRIES]:BERRY};
// ---------- rails ----------
// links are a set of sides: 1 +x, 2 -x, 4 +z, 8 -z (one bit for each entry of F4)
const railM=(x,y,z)=>isSRail(get(x,y,z))?metaAt(x,y,z)&7:metaAt(x,y,z)%10,railY=(x,y,z)=>{for(const q of[y,y+1,y-1])if(isRail(get(x,q,z)))return q;return -1};
const railTo=(x,y,z,X,Z)=>RWAY[railM(x,y,z)].some(e=>x+e[0]===X&&z+e[2]===Z),two=k=>(k&1)+(k>>1&1)+(k>>2&1)+(k>>3&1)>1;
// sides on which this rail and its neighbour really meet
function railLinks(x,y,z){let k=0;for(const e of RWAY[railM(x,y,z)]){const X=x+e[0],Z=z+e[2],q=railY(X,y+e[1],Z);if(q>=0&&railTo(X,q,Z,x,z))k|=e[0]>0?1:e[0]<0?2:e[2]>0?4:8}return k}
const railRise=(x,y,z,m)=>m===0?isRail(get(x,y+1,z+1))?4:isRail(get(x,y+1,z-1))?5:0:m===1?isRail(get(x-1,y+1,z))?3:isRail(get(x+1,y+1,z))?2:1:m;
const railBend=(k,on)=>{const L=[[5,6],[6,7],[9,9],[10,8]];if(on)L.reverse();for(const[q,m]of L)if((k&q)===q)return m;return -1};
// shape of a new rail: towards neighbours that still have a free end
function railShape(x,y,z,m,straight,on){let k=0;for(let f=0;f<4;f++){const X=x+F4[f][0],Z=z+F4[f][1],q=railY(X,y,Z);if(q>=0&&(!two(railLinks(X,q,Z))||isRail(get(x,y,z))&&railTo(X,q,Z,x,z)))k|=1<<f}
  const ns=k&12,we=k&3;let r=ns&&!we?0:we&&!ns?1:m;if(!straight&&ns&&we){const c=railBend(k,on);if(c>=0)return c}return railRise(x,y,z,r)}
// the neighbours at both ends turn towards a rail that was just laid
function joinRails(x,y,z){for(const e of RWAY[railM(x,y,z)]){const X=x+e[0],Z=z+e[2],q=railY(X,y+e[1],Z);if(q<0)continue;const b=get(X,q,Z),o=railM(X,q,Z);let k=railLinks(X,q,Z);const f=e[0]>0?2:e[0]<0?1:e[2]>0?8:4;if(two(k)&&!(k&f))continue;k|=f;
    let n=k&3?1:0;if(b===RAIL&&k&3&&k&12)n=railBend(k,false);n=railRise(X,q,Z,n);if(n!==o)setBlock(X,q,Z,b,b!==RAIL?n|metaAt(X,q,Z)&8:n)}}
// a crossing with three ways changes over when its power changes
function turnRail(x,y,z,on){let n=0;for(const f of F4)if(railY(x+f[0],y,z+f[1])>=0)n++;if(n!==3)return;const m=railM(x,y,z),q=railShape(x,y,z,m>5?0:m,false,on);if(q!==m)setBlock(x,y,z,RAIL,q)}
// a pushing rail works when it, or one within eight along the line, has power
function railOn(x,y,z,m,R=GRAIL){if(powered(x,y,z))return true;const along=m===1||m===2||m===3;for(const s of[1,-1]){let X=x,Y=y,Z=z,M=m;for(let i=0;i<8;i++){const up=M===(along?s>0?2:3:s>0?4:5);if(along)X+=s;else Z+=s;if(up)Y++;if(get(X,Y,Z)!==R){if(up||get(X,Y-1,Z)!==R)break;Y--}M=metaAt(X,Y,Z)&7;if((M===1||M===2||M===3)!==along)break;if(powered(X,Y,Z))return true}}return false}
// ---------- using things ----------
let useWait=0;
// right button; h 0 main hand, 1 other hand. Returns true when the hand did something
function useTick(down,first,long=true){if(useWait>0)useWait--;if(pl.useT>0){if(!down)releaseUse();else keepUsing();return}if(!down)holdOff=false;if(!down||gone()||pl.sleep||holdOff)return;if((useWait>0||!long)&&!first)return;useWait=4;doUse()}
// what was aimed at may have been broken or changed within this very tick, when both buttons are held: then it is looked at again
function doUse(){if(mine.p)return;if(aim&&(get(...aim.p)!==aim.b||metaAt(...aim.p)!==aim.m)||aimMob&&aimMob.dead)findAim();const m=aimMob;for(const h of[0,1]){if(m&&(m.t?useThing(m,h):useMob(m,h))){doSwing();return}}
  const on=!m&&aim;if(on&&!(pl.sneak&&(held(0)||held(1)))&&useBlock(on)){doSwing();return}
  for(const h of[0,1]){const s=held(h);if(!s)continue;if(on){if(useOn(h,s,on)){doSwing();equipDip(h);return}if(isBlk(s.id)&&bs(s.id)!==LILYPAD||PLACES[s.id]&&!(IT[s.id]&&IT[s.id].food))return}if(useItem(h,s))return}}
const equipDip=h=>{if(h===0)equip=Math.min(equip,.5);else eoff=Math.min(eoff,.5)};
function useMob(m,h){const s=held(h),id=s?s.id:0;if(m.dead)return false;const c=[m.p[0],m.p[1]+m.h*.5,m.p[2]],q=useMobMore(m,h,s,id,c);if(q!==undefined)return q;
  if(m.k==='cow'&&id===BUCKET&&m.age>=0){sfx('milk',m.p);turnInto(h,MILK);return true}
  if(m.k==='sheep'&&id===SHEARS&&!m.shorn&&m.age>=0){shearOff(m);wearHand(h);return true}
  if(m.k==='sheep'&&bs(id)===DYE&&m.col!==vr(id)&&!m.shorn){m.col=vr(id);useUp(h);return true}
  if(m.k==='wolf'){if(!m.owner){if(id===BONE&&m.tgt!=='me'){useUp(h);if(ri(3)===0){m.owner=1;m.hp=maxHp(m);m.sit=true;m.tgt=null;m.path=null;loveAt(m,7);adv('tame')}else smokeAt(c[0],c[1]+.4,c[2],6,.3);return true}return false}
    if(m.i.food.includes(id)){const f=IT[id].food;if(m.hp<maxHp(m)){m.hp=Math.min(maxHp(m),m.hp+2*f);useUp(h);sfx('eat',m.p);return true}}else if(h===0){m.sit=!m.sit;m.path=null;m.tgt=null;return true}}
  if(m.i.food&&m.i.food.includes(id)&&(!m.i.pet&&m.k!=='wolf'||m.owner)){if(m.age<0){m.age=Math.min(-1,m.age+Math.ceil(-m.age*.1));useUp(h);part('happy',c[0],c[1]+.4,c[2],0,.03,0,14);sfx('eat',m.p,.6);return true}if(m.cd<=0&&!m.love){m.love=600;useUp(h);loveAt(m,7);sfx('eat',m.p,.6);return true}}
  return false}
// blocks that answer to a click
function useBlock(a){const[x,y,z]=a.p,b=a.b,m=a.m,s=held(0),id=s?s.id:0;switch(b){
  case TABLE:openUI('craft',{at:gk(x,y,z)});return true;case FURNACE:case FURNACE_ON:case SMOKER:case SMOKER_ON:case BLAST:case BLAST_ON:openUI('furnace',{at:gk(x,y,z)});return true;
  case CHEST:case CCHEST:{const o=[[x,z]];if(m&24){const[dx,dz]=chestSide(m);if(get(x+dx,y,z+dz)===b)o.push([x+dx,z+dz])}for(const[X,Z]of o)if(OPQ[get(X,y+1,Z)]){sfx('locked',[x+.5,y+.5,z+.5],.4);return true}openUI('chest',{at:gk(x,y,z)});return true}
  case BARREL:openUI('chest',{at:gk(x,y,z)});return true;case ENCHTABLE:openUI('enchant',{at:gk(x,y,z)});return true;case ANVIL:openUI('anvil',{at:gk(x,y,z)});return true;
  case DOOR:{const y0=m&8?y-1:y,lm=metaAt(x,y0,z),op=!(lm&4);swingDoor(x,y0,z,op);return true}case IRONDOOR:return false;
  case TRAPDOOR:setBlock(x,y,z,b,m^4,3);sfx(m&4?'doorclose':'dooropen',[x+.5,y+.5,z+.5],.8);return true;
  case GATE:{let n=m^4;if(!(m&4)){const l=lookF();if(((m&3)>>1)===(l>>1))n=n&~3|l}setBlock(x,y,z,b,n,3);sfx(m&4?'gateclose':'gateopen',[x+.5,y+.5,z+.5],.8);return true}
  case LEVER:pullLever(x,y,z);return true;case BUTTON:pressButton(x,y,z);return true;case REPEATER:setBlock(x,y,z,b,m&~12|((m>>2&3)+1&3)<<2,3);sfx('click',[x+.5,y+.5,z+.5],.2);return true;
  case NOTE:{const n=(m&31)+1>24?0:(m&31)+1;setBlock(x,y,z,b,m&32|n,1);playNote(x,y,z,n);return true}
  case BED2:case BED:return useBed(x,y,z,b,m);case CAKE:if(pl.food<20||creative()){pl.food=Math.min(20,pl.food+2);pl.sat=Math.min(pl.food,pl.sat+.4);hudDirty=true;sfx('eat',pos);if(m>=6)setBlock(x,y,z,AIR,0,2);else setBlock(x,y,z,CAKE,m+1,2);return true}return false;
  case COMPOSTER:{if(m>=8){setBlock(x,y,z,b,0,2);spawnItem(mk(BONEMEAL),[x+.5,y+1.1,z+.5]);sfx('pop2',[x+.5,y+1,z+.5]);return true}const c=id?compostOf(id):0;if(c&&m<7){useUp(0);if(Math.random()<c||m===0){const n=m+1;setBlock(x,y,z,b,n===7?8:n,2);for(let i=0;i<8;i++)part('happy',x+Math.random(),y+1.05,z+Math.random(),0,.01,0,14)}sfx('place',[x+.5,y+.5,z+.5],.6,{b:LEAVES});return true}return false}
  case CAULDRON:if(id===WBUCKET&&m<3){setBlock(x,y,z,b,3,2);turnInto(0,BUCKET);sfx('empty',[x,y,z]);return true}if(id===BUCKET&&m===3){setBlock(x,y,z,b,0,2);turnInto(0,WBUCKET);sfx('fill',[x,y,z]);return true}return useMore(x,y,z,b,m,s,id,a.f);
  case SIGN:if(pl.sneak)return false;if(bs(id)===DYE){const t=tiles.get(gk(x,y,z));if(t){t.c=vr(id)+1;t.v=(t.v||0)+1;useUp(0);worldTouched=true;return true}}editSign(x,y,z);return true;
  case CAMPFIRE:{const r=id&&isFoodSmelt(id);if(!r)return false;const k=gk(x,y,z);let t=tiles.get(k);if(!t)tiles.set(k,t={t:'c',s:[null,null,null,null],c:[0,0,0,0]});const i=t.s.indexOf(null);if(i<0)return false;t.s[i]={...s,n:1};t.c[i]=0;useUp(0);return true}
  case PUMPKIN:if(id===SHEARS&&m===0){setBlock(x,y,z,PUMPKIN,1+(a.f<2||a.f>3?a.f:F2D[OP4[lookF()]]),2);dropAt(PUMPSEEDS,4,x,y+.5,z);wearHand(0);sfx('shear',[x,y,z]);buildUp(x,y,z);return true}return false;
  case TNT:if(id===FLINTSTEEL){setBlock(x,y,z,AIR,0,2);primeTNT(x,y,z);wearHand(0);return true}return false}
  return useMore(x,y,z,b,m,s,id,a.f)}
// things used on a block
function useOn(h,s,a){const more=useOnMore(h,s,a);if(more!==undefined)return more;const[x,y,z]=a.p,b=a.b,m=a.m,id=s.id,t=isTool(id),up=get(x,y+1,z),c=[x+.5,y+.5,z+.5];
  if(t&&t.tool==='hoe'&&a.f!==3&&(b===GRASS||b===DIRT||b===PATH||b===SNOWGRASS)&&(up===AIR)){setBlock(x,y,z,FARMLAND,0,2);sfx('till',c);wearHand(h);return true}
  if(t&&t.tool==='shovel'&&a.f!==3&&(b===GRASS||b===DIRT||b===PODZOL)&&up===AIR){setBlock(x,y,z,PATH,0,2);sfx('till',c);wearHand(h);return true}
  if(t&&t.tool==='shovel'&&b===CAMPFIRE)return false;
  if(id===FLINTSTEEL){const X=x+a.n[0],Y=y+a.n[1],Z=z+a.n[2];if(REPL[get(X,Y,Z)]&&!LIQ[get(X,Y,Z)]&&stays(X,Y,Z,FIRE,0)){light(X,Y,Z);sfx('flint',c);wearHand(h);return true}return false}
  if(id===BONEMEAL)return bonemeal(h,x,y,z,b,m,a.f);
  if(bs(id)===SPAWNEGG){const k=FR[vr(id)],i=MK[k],X=x+a.n[0],Y=y+a.n[1],Z=z+a.n[2];if(b===SPAWNER){setBlock(x,y,z,SPAWNER,SPAWNK.indexOf(k),2);useUp(h);return true}const p=SOLID[b]?[X+.5,a.f===2?a.at[1]:a.f===3?y-i.h:Y,Z+.5]:[x+.5,y,z+.5];const q=spawnMob(k,p[0],p[1]+.01,p[2],{yaw:yaw+Math.PI});if(q){q.nm=s.nm||q.nm;if(!isFree(q.p[0],q.p[1],q.p[2],q.w,q.h))q.p[1]=q.pp[1]=Math.ceil(q.p[1]);useUp(h)}return !!q}
  if(isBlk(id)||PLACES[id]){if(bs(id)===LILYPAD)return false;return placeItem(h,a)}
  return false}
function bonemeal(h,x,y,z,b,m,f){const fx=(X,Y,Z)=>{for(let i=0;i<12;i++)part('happy',X+Math.random(),Y+Math.random(),Z+Math.random(),0,.01,0,18)};let ok=false;
  if(b===SAPLING){ok=true;if(Math.random()<.45)growSapling(x,y,z,m)}else if((b===WHEAT||b===CARROTS||b===POTATOES)&&m<7){ok=true;setBlock(x,y,z,b,Math.min(7,m+2+ri(4)),2)}else if(b===BEETROOTS&&m<3){ok=true;if(ri(4))setBlock(x,y,z,b,m+1,2)}else if((b===PUMPKIN_STEM||b===MELON_STEM)&&(m&15)<7){ok=true;setBlock(x,y,z,b,Math.min(7,m+2+ri(4)),2)}
  else if(b===GRASS&&get(x,y+1,z)===AIR){ok=true;const B0=biomeAt(x,z).k;for(let i=0;i<128;i++){let X=x,Y=y+1,Z=z,g=true;for(let j=0;j<(i>>4);j++){X+=ri(3)-1;Y+=(ri(3)-1)*ri(3)>>1;Z+=ri(3)-1;if(get(X,Y-1,Z)!==GRASS||SOLID[get(X,Y,Z)]){g=false;break}}if(!g||get(X,Y,Z)!==AIR||get(X,Y-1,Z)!==GRASS)continue;if(ri(8)===0){const q=ri(12);if(q>9)setBlock(X,Y,Z,q===10?FLOWER_Y:FLOWER_R);else setBlock(X,Y,Z,FLOWERS,B0==='swamp'?0:[1,2,7,9,3,4,5,6,2,9][q])}else setBlock(X,Y,Z,TALLGRASS)}}
  else if(get(x,y+1,z)===WATER&&metaAt(x,y+1,z)===0&&f===2&&fullSolid(b)){ok=true;for(let i=0;i<40;i++){const X=x+ri(7)-3,Z=z+ri(7)-3,Y=y+1+ri(3)-1;if(get(X,Y,Z)===WATER&&metaAt(X,Y,Z)===0&&fullSolid(get(X,Y-1,Z)))setBlock(X,Y,Z,SEAGRASS)}}
  else if(b===KELP&&get(x,y+1,z)===WATER&&get(x,y+2,z)===WATER){ok=true;setBlock(x,y+1,z,KELP)}
  else if(b===TALLGRASS||b===FERN){if(get(x,y+1,z)===AIR){ok=true;setBlock(x,y+1,z,DPLANT,b===FERN?9:8,1);setBlock(x,y,z,DPLANT,b===FERN?1:0)}}else if(b===DPLANT&&(m&7)>1){ok=true;dropAt(DPLANT+1000*(m&7),1,x,y,z)}else if(b===BERRY&&(m&3)<3){ok=true;setBlock(x,y,z,b,m+1,2)}else if(b===COCOA&&(m>>2&3)<2){ok=true;setBlock(x,y,z,b,m+4,2)}else if(b===BAMBOO)ok=growBamboo(x,y,z,true);
  if(!ok)return false;fx(x,b===GRASS?y+1:y,z);sfx('bonemeal',[x+.5,y+.5,z+.5]);if(h>=0)useUp(h);return true}
// things used in the air
function useItem(h,s){const more=useItemMore(h,s);if(more!==undefined)return more;const id=s.id,t=IT[id],b=bs(id);
  if(!t){if(b===LILYPAD){const r=rayBlock(eyePos(),dirOf(yaw,pitch),reachB(),1);if(r&&r.b===WATER&&get(r.p[0],r.p[1]+1,r.p[2])===AIR){setBlock(r.p[0],r.p[1]+1,r.p[2],LILYPAD,0,2);useUp(h);blockSound('place',LILYPAD,r.at);doSwing();return true}}return false}
  if(id===BUCKET||id===WBUCKET||id===LBUCKET||b===FBUCKET)return useBucket(h,id,s);
  if(t.armor!==undefined){const i=t.armor,o=arm[i];if(o&&o.e&&o.e.bind&&survival())return false;arm[i]=s.n>1?mk(id):s;setHeld(h,o);sfx('equip',pos);hudDirty=true;onArmour();return true}
  if(t.food||t.drink){if(t.food&&pl.food>=20&&!t.always&&!creative())return false;startUse(h,32,t.drink?'drink':'eat');return true}
  if(id===BOW){if(!creative()&&!countOf(ARROW)&&!(s.e&&s.e.inf))return false;if(creative()||countOf(ARROW)){startUse(h,72000,'bow');return true}return false}
  if(id===SHIELD){startUse(h,72000,'block');pl.blockT=0;return true}
  if(id===EGG||id===SNOWBALL){const e=eyePos(),d=dirOf(yaw,pitch);shoot(id===EGG?'egg':'snowball',[e[0],e[1]-.1,e[2]],d,1.5,1,{by:'me'});sfx('throw',pos,.5);useUp(h);doSwing();return true}
  if(id===ROD)return useRod(h);
  if(id===COMPASS||id===CLOCK)return false;return false}
function useBucket(h,id,s){const o=eyePos(),d=dirOf(yaw,pitch);if(id===BUCKET){const r=rayBlock(o,d,reachB(),1);if(!r||!LIQ[r.b])return false;setBlock(...r.p,AIR,0,2);sfx(r.b===LAVA?'filllava':'fill',r.at);turnInto(h,r.b===LAVA?LBUCKET:WBUCKET);doSwing();return true}
  const r=rayBlock(o,d,reachB(),0);if(!r)return false;let[x,y,z]=r.p;const L=id===LBUCKET?LAVA:WATER;if(!(REPL[r.b]&&!LIQ[r.b]||holdsFl(r.b)&&r.b!==AIR)){x+=r.n[0];y+=r.n[1];z+=r.n[2]}const c=get(x,y,z);if(!(holdsFl(c)||LIQ[c])||y<1||y>=H)return false;if(c!==AIR&&!LIQ[c])popBlock(x,y,z,true);
  setBlock(x,y,z,L,0,2);plan(x,y,z,L,L===WATER?5:30);sfx(L===LAVA?'emptylava':'empty',r.at);if(bs(id)===FBUCKET)spawnMob(FISHK[vr(id)],x+.5,y+.1,z+.5,{keep:1,nm:s.nm},1e8);if(!creative())turnInto(h,BUCKET);doSwing();return true}
// eating, drawing a bow, holding up a shield: takes time while the button is held
let useKind='',useHand=0,useId=0;
function startUse(h,t,k){pl.useT=t;pl.useMax=t;useKind=k;useHand=h;useId=held(h).id;pl.sprint=false}
const endUse=()=>{pl.useT=0;pl.useMax=0;useKind='';pl.blockT=0};
function keepUsing(){const s=held(useHand);if(!s||s.id!==useId||ui.open){endUse();return}const left=--pl.useT;if(useKind==='block')pl.blockT++;if(usingNew(left,s))return;
  if(useKind==='eat'||useKind==='drink'){if(left%4===0&&pl.useMax-left>7){sfx(useKind==='eat'?'eat':'drink',pos,.5);if(useKind==='eat'){const e=eyePos(),d=dirOf(yaw,pitch);for(let i=0;i<4;i++)part('crumb',e[0]+d[0]*.4+rr(-.1,.1),e[1]-.25,e[2]+d[2]*.4+rr(-.1,.1),d[0]*.03+rr(-.03,.03),.08,d[2]*.03+rr(-.03,.03),12,{t:tileOf(s.id),u:4+ri(6),v:5+ri(5),w:2,s:.03})}}
    if(left<=0){const t=IT[s.id],id=s.id;if(bs(id)===POTION){drinkPot(useHand,vr(id));endUse();return}if(id===MILK){pl.ef={};pl.abs=0;turnInto(useHand,BUCKET)}else{eat(t);if(useKind==='eat')sfx('burp',pos,.4);if(t.cure)delete pl.ef[t.cure];stats.eaten=(stats.eaten||0)+1;if(t.left&&!creative())turnInto(useHand,t.left);else useUp(useHand);onEat(id)}endUse()}}}
function releaseUse(cancel){if(pl.useT<=0)return;const n=pl.useMax-pl.useT,s=held(useHand);if(useKind==='bow'&&!cancel&&s){let p=n/20;p=Math.min(1,(p*p+p*2)/3);if(p>=.1){const inf=s.e&&s.e.inf;let q=null;if(creative()||inf&&countOf(ARROW)||(q=takeOne(ARROW))){const e=eyePos();shoot('arrow',[e[0],e[1]-.1,e[2]],dirOf(yaw,pitch),p*3,1,{dmg:2+(s.e&&s.e.power?.5*s.e.power+.5:0),crit:p>=1,by:'me',pick:!(creative()||inf),fire:s.e&&s.e.flame?2000:0,punch:s.e&&s.e.punch||0,tag:q?q.nm:undefined});sfx('bow',pos,1,{hi:.8+p*.4});wearHand(useHand);stats.shots=(stats.shots||0)+1}}}endUse()}
// arrows that missed can be picked up again
function arrowPick(e){if(!e.stuck||!e.pick||e.age<8||gone())return;if(Math.abs(e.p[0]-pos[0])<1.3&&Math.abs(e.p[2]-pos[2])<1.3&&e.p[1]>pos[1]-.6&&e.p[1]<pos[1]+pl.h+.6&&addStack(bear(mk(ARROW),e.tag))===0){sfx('pop',pos,.4);e.dead=true}}
// ---------- fishing ----------
let bob=null;
function useRod(h){const s=held(h);if(bob&&!bob.dead){let w=1;if(bob.hook){const m=bob.hook,dx=pos[0]-m.p[0],dy=pos[1]-m.p[1],dz=pos[2]-m.p[2];m.v[0]+=dx*.1;m.v[1]+=dy*.1+Math.sqrt(Math.hypot(dx,dy,dz))*.08;m.v[2]+=dz*.1;w=5}else if(bob.nib>0){const it=fishLoot(s.e&&s.e.luck||0,wideWater(bob.p)),dx=pos[0]-bob.p[0],dy=pos[1]-bob.p[1],dz=pos[2]-bob.p[2];spawnItem(it,bob.p,[dx*.1,dy*.1+Math.sqrt(Math.hypot(dx,dy,dz))*.08,dz*.1],0);spawnXP([pos[0],pos[1]+.5,pos[2]],rint(1,6));stats.fish=(stats.fish||0)+1;adv('fish')}else if(bob.ground)w=2;wearHand(h,w);bob.dead=true;bob=null;sfx('reel',pos,.5);doSwing();return true}
  const e=eyePos(),d=dirOf(yaw,pitch);bob=shoot('bobber',[e[0]+d[0]*.3,e[1]+d[1]*.3,e[2]+d[2]*.3],d,1.1,.6,{by:'me',wait:100+ri(500)-(s.e&&s.e.lure||0)*100,nib:0,hd:h});sfx('throw',pos,.5);doSwing();return true}
// what bites: treasure only where the water is wide and deep around the float
function wideWater(p){const x=fl(p[0]),z=fl(p[2]);let was=0;for(let y=fl(p[1])-1;y<fl(p[1])+3;y++){let t=0;for(let a=-2;a<3;a++)for(let b=-2;b<3;b++){const q=get(x+a,y,z+b),k=q===AIR||q===LILYPAD?2:q===WATER&&!metaAt(x+a,y,z+b)||WLOG[q]&&!SOLID[q]?1:0;if(!k||t&&t!==k)return false;t=k}if(t===2&&!was||t===1&&was===2)return false;was=t}return true}
function fishLoot(l,wide=true){const worn=(id,k)=>{const d=IT[id].dur;return{id,n:1,d:Math.min(d-1,fl(d*(1-Math.random()*k)))}},W=[wide?5+2*l:0,Math.max(0,10-2*l),85-l];let r=Math.random()*(W[0]+W[1]+W[2]);
  if((r-=W[0])<0){const q=ri(5);return q===0?enchBook(30,1):q<3?{...worn(q===1?BOW:ROD,.25),e:rollEnch(q===1?BOW:ROD,30,Math.random,1)||{unbreak:1}}:mk(q===3?NAMETAG:SADDLE)}
  if((r-=W[1])<0){const id=wpick([[LILYPAD,17],[LEATHER,10],[ARMOR0+3,10],[BONE,10],[POTION,10],[STRING,5],[ROD,2],[BOWL,10],[STICK,5],[INK,1],[HOOK,10],[ROTTEN,10],...(biomeAt(fl(pos[0]),fl(pos[2])).k==='jungle'?[[BAMBOO,10]]:[])]);return id===INK?mk(INK,10):IT[id]&&IT[id].dur?worn(id,.9):mk(id)}return mk(wpick([[COD,60],[SALMON,25],[TROPICAL,2],[PUFFER,13]]))}
function bobTick(e){const s=held(e.hd);if(!s||s.id!==ROD||dist3(e.p,pos)>32||pl.dead){e.dead=true;if(bob===e)bob=null;return}
  if(e.hook){if(e.hook.dead){e.hook=null}else{e.p=[e.hook.p[0],e.hook.p[1]+e.hook.h*.8,e.hook.p[2]];return}}
  const X=fl(e.p[0]),Z=fl(e.p[2]);let Y=fl(e.p[1]),w=surf(X,Y,Z,false);if(w>0){for(let u;Y<H-1&&(u=surf(X,Y+1,Z,false))>0;Y++)w=u; // up to the top of the water, however deep it went in
      const lv=Y+w;e.v[0]*=.9;e.v[2]*=.9;const d=lv-.12-e.p[1];e.v[1]+=clamp(d,-1,1)*.12;e.v[1]*=.8;e.inW=true;
      if(e.nib>0){e.nib--;if(e.nib%4===0)e.v[1]-=.06;if(e.nib===0)e.wait=100+ri(500)}else if(e.wait>0){let q=1;if(raining()&&skyOpen(e.p[0],e.p[1]+1,e.p[2]))q+=Math.random()<.25?1:0;if(!skyOpen(e.p[0],e.p[1]+1,e.p[2])&&Math.random()<.5)q--;e.wait-=q;if(e.wait<60&&e.wait>0){const a=e.ang??(e.ang=Math.random()*6.28),r=e.wait*.08;if(tickN%2===0)part('bubble',e.p[0]+Math.cos(a)*r,lv-.05,e.p[2]+Math.sin(a)*r,0,.01,0,8);if(ri(6)===0)part('splash',e.p[0]+Math.cos(a)*r,lv+.05,e.p[2]+Math.sin(a)*r,0,.03,0,8)}if(e.wait<=0){e.nib=20+ri(20);e.ang=undefined;e.v[1]-=.2;sfx('splash',e.p,.5);for(let i=0;i<14;i++)part('splash',e.p[0]+rr(-.2,.2),lv+.05,e.p[2]+rr(-.2,.2),rr(-.04,.04),.1,rr(-.04,.04),12)}}}
  else{e.v[1]-=.03;if(!e.ground)for(const m of mobs)if(!m.dead){const b=entBox(m,.1);if(e.p[0]>b[0]&&e.p[0]<b[3]&&e.p[1]>b[1]&&e.p[1]<b[4]&&e.p[2]>b[2]&&e.p[2]<b[5]){e.hook=m;return}}}
  moveBox(e,e.v[0],e.v[1],e.v[2]);if(e.ground){e.v[0]*=.5;e.v[2]*=.5;e.v[1]=0}else for(let i=0;i<3;i++)e.v[i]*=.92}
// ---------- sleeping ----------
function useBed(x,y,z,b,m){if(b===BED2&&!(m&4)){x+=F4[m&3][0];z+=F4[m&3][1]}if(pl.ride)return true;pl.spawn=[x,y,z];pl.spawnB=b;say('여기로 다시 태어나는 곳을 정했어요');
  if(!(isNight()||darkN>=4||thunK>.9)){say('밤이나 폭풍우 칠 때만 잘 수 있어요');return true}if(Math.abs(pos[0]-x-.5)>3||Math.abs(pos[2]-z-.5)>3){say('침대가 너무 멀어요');return true}if(survival()&&mobs.some(q=>q.i.evil&&!q.dead&&Math.abs(q.p[0]-x)<8&&Math.abs(q.p[1]-y)<5&&Math.abs(q.p[2]-z)<8)){say('근처에 몬스터가 있어서 잘 수 없어요');return true}
  pl.sleep=1;pl.bed=[x,y,z,b===BED2?m&3:-1];pl.bedBack=pos.slice();placePlayer(x+.5,y+.6,z+.5);pl.sprint=false;pl.fly=false;adv('sleep');return true}
function sleepTick(){if(!pl.sleep)return;const[x,y,z]=pl.bed,b=get(x,y,z);if(b!==BED2&&b!==BED){wake();return}if(++pl.sleep>100){if(!rules.stopTime)dayT=(fl(dayT/24000)+1)*24000;isRain=false;isThun=false;newWeather();rainK=thunK=0;darkN=skyDark();wake();stats.slept=(stats.slept||0)+1;stats.awake=0}}
function wake(){if(!pl.sleep)return;pl.sleep=0;const b=pl.bed,s=standNear(b[0],b[1],b[2]);if(s)placePlayer(...s);else placePlayer(b[0]+.5,b[1]+.5625,b[2]+.5)}
// where somebody can stand in this cell: on the ground below it; null: not here
function footAt(X,Y,Z){const b=get(X,Y-1,Z),q=get(X,Y,Z);if(!SOLID[b]||b===BED2||b===CACTUS||b===MAGMA||b===CAMPFIRE||LIQ[q]||q===FIRE||q===BERRY)return null;const S=solidBoxes(X,Y-1,Z);if(S&&!S.length)return null;const h=S?Math.max(...S.map(a=>a[4])):1;return h<=1&&isFree(X+.5,Y-1+h,Z+.5,.3,1.8)?[X+.5,Y-1+h,Z+.5]:null}
// a free place to stand: next to it first, farther away only where nothing is in between
const NEXT8=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]],NEXT16=[];for(let b=-2;b<3;b++)for(let a=-2;a<3;a++)if(Math.max(Math.abs(a),Math.abs(b))===2)NEXT16.push([a,b]);
function standNear(x,y,z,R=NEXT8){const gap=(X,Y,Z)=>isFree(X+.5,Y+.6,Z+.5,.05,1);for(const dy of[0,1,-1])for(const[a,c]of R){const Y=y+Math.max(dy,0);if(a&&c&&!gap(x+a,Y,z)&&!gap(x,Y,z+c))continue;const s=footAt(x+a,y+dy,z+c);if(s)return s}
  for(const dy of[0,1,-1])for(const[a,c]of NEXT16){const s=footAt(x+a,y+dy,z+c);if(s&&seeThrough([x+.5,y+1.3,z+.5],[s[0],s[1]+1.3,s[2]]))return s}return null}
let pendingSpawn=null,awaitGround=true,worldSpawn=[1136,60,1136];
// after a respawn: wait for the ground, then check the bed
function groundReady(){if(!awaitGround)return;const c=chunkAt(fl(pos[0]),fl(pos[2]));if(!c||!c.lit)return;for(const[a,b]of F4)if(!ready(fl(pos[0])+a*8,fl(pos[2])+b*8))return;awaitGround=false;
  if(pendingSpawn){const[x,y,z]=pendingSpawn,b=get(x,y,z);pendingSpawn=null;if(!pl.spawnB){liftOut();return}const s=(b===BED2||b===BED)&&standNear(x,y,z);if(s){placePlayer(...s);return}pl.spawn=null;say('침대가 없거나 막혀 있어요');placePlayer(worldSpawn[0]+.5,worldSpawn[1]+.1,worldSpawn[2]+.5);awaitGround=true;return}
  liftOut()}
// never start inside the ground
function liftOut(){if(roomy(HTS[2])){setPose(0);pl.eye=pl.peye=EYES[pl.pose];return}let y=pos[1];for(let i=0;i<H&&!isFree(pos[0],y,pos[2],.3,1.8);i++)y=fl(y)+1;if(y!==pos[1])placePlayer(pos[0],y+.01,pos[2])}
// ---------- boats and carts ----------
const mkBoat=(p,y,v=0,box=false)=>mkE('boat',p,[0,0,0],.6875,.5625,{yaw:y,pyaw:y,vy:0,wv:v,s:box?new Array(27).fill(null):null}),mkCart=(p,y,k=0)=>mkE('cart',p,[0,0,0],.49,.7,{yaw:y,pyaw:y,k,s:k===1?new Array(27).fill(null):k===4?new Array(5).fill(null):null});
// how far the feet of the rider are above what they ride
const seatY=e=>e.i?e.i.mount||0:-.4125;
// off to the side of what one rides, else before or behind it; on top of it only when there is room
function dismount(){const e=pl.ride;if(!e)return;pl.ride=null;if(e.i)e.jc=0;const q=e.p,sn=Math.sin(e.yaw),cs=Math.cos(e.yaw),R=NEXT8.slice().sort((a,b)=>Math.abs(a[0]*sn+a[1]*cs)-Math.abs(b[0]*sn+b[1]*cs)),s=standNear(fl(q[0]),fl(q[1]+(e.t==='boat'&&e.wet?.6:.1)),fl(q[2]),R),top=q[1]+e.h+.05;if(s)placePlayer(...s);else placePlayer(q[0],isFree(q[0],top,q[2],.3,1.8)?top:q[1]+.01,q[2])}
const ridePos=()=>{const e=pl.ride;return[lerp(e.pp[0],e.p[0],alpha),lerp(e.pp[1],e.p[1],alpha)+seatY(e)+1.62,lerp(e.pp[2],e.p[2],alpha)]};
function rideTick(){const e=pl.ride;if(e.dead||inp.sneak&&!pl.sneakHold){dismount();return}pl.sneakHold=false;ppos[0]=pos[0];ppos[1]=pos[1];ppos[2]=pos[2];pos[0]=e.p[0];pos[1]=e.p[1]+seatY(e);pos[2]=e.p[2];vel.fill(0);pl.fallD=0;pl.pose=0;pl.swim=pl.crawl=pl.sneak=pl.sprint=false;pl.h=1.8;pl.eye=pl.peye=1.62;pl.ground=true;pl.water=0;pl.headW=false;pl.bodyYaw=e.yaw;if(e.i){const y=pos[1]+1.62,w=surf(fl(pos[0]),fl(y),fl(pos[2]),false);if(w>0&&y<fl(y)+w)dismount()}}
function boatTick(e){e.pyaw=e.yaw;const me=pl.ride===e;let w=0;{const x0=fl(e.p[0]-e.w),x1=fl(e.p[0]+e.w),z0=fl(e.p[2]-e.w),z1=fl(e.p[2]+e.w);for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)for(let y=fl(e.p[1]);y<=fl(e.p[1]+.6);y++){const s=surf(x,y,z,false);if(s>0)w=Math.max(w,y+s-e.p[1])}}e.wet=w>0;const g=get(fl(e.p[0]),fl(e.p[1]-.1),fl(e.p[2])),k=w>0?.9:e.ground?slipOf(g):.9;
  if(w>0){e.v[1]+=clamp((w-.36)/.5625,-.5,1)*.06153846;e.v[1]*=.75}else e.v[1]-=.04;e.v[0]*=k;e.v[2]*=k;e.vy=(e.vy||0)*k;e.row=false;
  if(me){let a=0;const l=inp.s<-.1,r=inp.s>.1;if(l)e.vy+=1*DEG;if(r)e.vy-=1*DEG;if(l!==r&&!inp.f)a+=.005;if(inp.f>.1){a+=.04;e.row=true}if(inp.f<-.1){a-=.005;e.row=true}if(l||r)e.row=true;yaw+=e.vy;e.v[0]-=Math.sin(e.yaw)*a;e.v[2]-=Math.cos(e.yaw)*a;if(e.row&&tickN%14===0)sfx('swim',e.p,.35)}
  e.yaw+=e.vy;const vy=e.v[1],sp=Math.hypot(e.v[0],e.v[2]);moveBox(e,e.v[0],e.v[1],e.v[2]);if(e.hitX)e.v[0]=0;if(e.hitZ)e.v[2]=0;if(e.ground||e.hitY)e.v[1]=0;for(const m of mobs)if(!m.dead&&Math.abs(m.p[0]-e.p[0])<m.w+.7&&Math.abs(m.p[2]-e.p[2])<m.w+.7&&Math.abs(m.p[1]-e.p[1])<1){const dx=m.p[0]-e.p[0],dz=m.p[2]-e.p[2],d=Math.hypot(dx,dz)||1;m.v[0]+=dx/d*.05;m.v[2]+=dz/d*.05}
  if(get(fl(e.p[0]),fl(e.p[1]+.5),fl(e.p[2]))===LILYPAD)popBlock(fl(e.p[0]),fl(e.p[1]+.5),fl(e.p[2]))}
// carts follow the rails: along a straight, round a bend, up a slope
const RWAY=[[[0,0,-1],[0,0,1]],[[-1,0,0],[1,0,0]],[[-1,0,0],[1,1,0]],[[-1,1,0],[1,0,0]],[[0,0,-1],[0,1,1]],[[0,1,-1],[0,0,1]],[[0,0,1],[1,0,0]],[[0,0,1],[-1,0,0]],[[0,0,-1],[-1,0,0]],[[0,0,-1],[1,0,0]]];
function cartTick(e){e.pyaw=e.yaw;const me=pl.ride===e;let x=fl(e.p[0]),y=fl(e.p[1]),z=fl(e.p[2]);if(isRail(get(x,y-1,z))&&!isRail(get(x,y,z)))y--;e.v[1]-=.04;const R=get(x,y,z);
  if(isRail(R)){const m=railM(x,y,z),[A,B]=RWAY[m];if(m>=2&&m<=5){const up=A[1]?A:B;e.v[0]-=up[0]*.0078125;e.v[2]-=up[2]*.0078125}let dx=B[0]-A[0],dz=B[2]-A[2],push=false;const L=Math.hypot(dx,dz);if(e.v[0]*dx+e.v[2]*dz<0){dx=-dx;dz=-dz}let s=Math.min(2,Math.hypot(e.v[0],e.v[2])); // what it has gathered may be more than it can show
      if(me&&inp.f>.1&&s<.1){const f=dirOf(yaw,0);if(f[0]*dx+f[2]*dz<0){dx=-dx;dz=-dz;s=-s}s=Math.abs(s+.01);push=true}
      if(R===GRAIL){if(metaAt(x,y,z)&8){if(s>.01)s=Math.min(2,s+.06);else if(m<2){const a=OPQ[get(x+A[0],y,z+A[2])],b=OPQ[get(x+B[0],y,z+B[2])];if(a||b){dx=(B[0]-A[0])*(a?1:-1);dz=(B[2]-A[2])*(a?1:-1);s=.02}}}else if(!push)s=s<.03?0:s*.5}if(R===DRAIL)pressRail(x,y,z);if(R===ARAIL)railAct(e,(metaAt(x,y,z)&8)>0);if(e.k===2&&e.fuel>0&&e.push){if(e.push[0]*dx+e.push[1]*dz<0){dx=-dx;dz=-dz;s=-s}s=Math.min(.2,Math.max(0,s)+.02);e.push=[dx/L,dz/L]}
      e.v[0]=s*dx/L;e.v[2]=s*dz/L;const ax=x+.5+A[0]*.5,az=z+.5+A[2]*.5,bx1=x+.5+B[0]*.5,bz1=z+.5+B[2]*.5,ex=bx1-ax,ez=bz1-az;const t=ex===0?(e.p[2]-z-(ez<0?1:0))/(ez<0?-1:1):ez===0?(e.p[0]-x-(ex<0?1:0))/(ex<0?-1:1):((e.p[0]-ax)*ex+(e.p[2]-az)*ez)*2;const q=clamp(t,0,1);e.p[0]=ax+ex*q;e.p[2]=az+ez*q;const h0=A[1],h1=B[1];e.p[1]=y+.0625+lerp(h0,h1,q);
      const mv=Math.min(.4,s*(me?.75:1));let nx=e.p[0]+mv*dx/L,nz=e.p[2]+mv*dz/L;if((loaded(fl(nx),fl(nz))||!ready(fl(nx),fl(nz)))&&(!SOLID[get(fl(nx),y,fl(nz))]||isRail(get(fl(nx),y+1,fl(nz))))){e.p[0]=nx;e.p[2]=nz}else{e.bump=mv;e.v[0]=0;e.v[2]=0}const Y=fl(e.p[1]);const X=fl(e.p[0]),Z=fl(e.p[2]);if(!isRail(get(X,Y,Z))&&isRail(get(X,Y-1,Z)))e.p[1]-=.5;else if(isRail(get(X,Y+1,Z)))e.p[1]=Y+1.0625;
      e.v[1]=0;const k=me?.997:.96;e.v[0]*=k;e.v[2]*=k;if(s>.01){const a=Math.atan2(-dx,-dz);const d=angDiff(a,e.yaw);e.yaw+=Math.abs(d)>Math.PI/2?angDiff(a+Math.PI,e.yaw):d}e.tilt=m>=2&&m<=5?((A[1]?A:B)[0]*-Math.sin(e.yaw)+(A[1]?A:B)[2]*-Math.cos(e.yaw)>0?.78:-.78):0;e.ground=true}
  else{e.tilt=0;for(const i of[0,2])e.v[i]=clamp(e.v[i],-.4,.4);const y0=e.p[1],sv=Math.hypot(e.v[0],e.v[2]);moveBox(e,e.v[0],e.v[1],e.v[2]);if(e.hitX||e.hitZ)e.bump=sv;e.fallen=e.ground?0:(e.fallen||0)+Math.max(0,y0-e.p[1]);const k=e.ground?.5:.95;e.v[0]*=k;e.v[2]*=k;if(e.ground)e.v[1]=0}cartMore(e);if(e.dead)return;
  if(!me)for(const q of[...mobs,pl]){const w=q===pl?.3:q.w;if(q.dead||q===pl&&(pl.fly||pl.ride))continue;const dx=e.p[0]-q.p[0],dz=e.p[2]-q.p[2],d=Math.hypot(dx,dz);if(d<w+.6&&Math.abs(q.p[1]-e.p[1])<1&&d>.01){e.v[0]+=dx/d*.05;e.v[2]+=dz/d*.05}}}
