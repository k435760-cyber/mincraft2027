// ---------- Creatures ----------
// w half width, h height, s speed, dmg on easy/normal/hard, xp, food that tempts, drops [id,min,max,(chance)]
const MK={
 pig:{n:'돼지',w:.45,h:.9,hp:10,s:.25,food:[CARROT,POTATO,BEETROOT],drop:[[RAWMEAT,1,3]],snd:'pig',panic:1.25,mount:.269},cow:{n:'소',w:.45,h:1.4,hp:10,s:.2,food:[WHEATI],drop:[[BEEF,1,3],[LEATHER,0,2]],snd:'cow',panic:2},
 sheep:{n:'양',w:.45,h:1.3,hp:8,s:.23,food:[WHEATI],drop:[[MUTTON,1,2]],snd:'sheep',panic:1.25},chicken:{n:'닭',w:.2,h:.7,hp:4,s:.25,food:[SEEDS,MELONSEEDS,PUMPSEEDS,BEETSEEDS],drop:[[CHICK,1,1],[FEATHER,0,2]],snd:'chicken',panic:1.4,nofall:1},
 rabbit:{n:'토끼',w:.2,h:.5,hp:3,s:.3,food:[CARROT,GCARROT,FLOWER_Y],drop:[[HIDE,0,1],[RABBIT,0,1]],snd:'rabbit',hop:1,panic:2.2},wolf:{n:'늑대',w:.3,h:.85,hp:8,s:.3,food:[RAWMEAT,BEEF,MUTTON,CHICK,RABBIT,COOKED,STEAK,CMUTTON,CCHICK,CRABBIT,ROTTEN],drop:[],snd:'wolf',dmg:[3,4,6],eye:.68},
 squid:{n:'오징어',w:.4,h:.8,hp:10,s:.2,drop:[[INK,1,3]],water:1,snd:'squid'},
 zombie:{n:'좀비',w:.3,h:1.95,hp:20,s:.23,dmg:[2.5,3,4.5],xp:5,evil:1,undead:1,drop:[[ROTTEN,0,2]],rare:[IRON,CARROT,POTATO],snd:'zombie',eye:1.74,arm:2},
 skeleton:{n:'해골 궁수',w:.3,h:1.99,hp:20,s:.25,xp:5,evil:1,undead:1,drop:[[BONE,0,2],[ARROW,0,2]],snd:'skeleton',eye:1.74,bow:1},
 spider:{n:'거미',w:.7,h:.9,hp:16,s:.3,dmg:[2,2,3],xp:5,evil:1,drop:[[STRING,0,2],[SPIDEREYE,0,1,.5]],snd:'spider',eye:.65,climb:1},
 puff:{n:'펑버섯',w:.3,h:1.6,hp:20,s:.25,xp:5,evil:1,drop:[[GUNPOWDER,0,2]],snd:'puff',eye:1.3,boom:1},
 slime:{n:'슬라임',w:.26,h:.52,hp:1,s:.2,evil:1,drop:[],snd:'slime',nofall:1}};
Object.assign(MK,MORE);
const mobs=[],FR=Object.keys(MK),mobStore=new Map(),popC=new Set();let sleepers=0;
const skyDark=()=>{const a=sunAngle(dayT),f=1-clamp(Math.cos(a*6.28319)*2+.2,0,1),r=1-rainK*5/16,t=1-thunK*5/16;return((1-(1-f)*r*t)*11)|0};
IT[SPAWNEGG].vn=FR.map(k=>MK[k].n+' 소환 알');
let darkN=0;const lightNow=(x,y,z)=>{const l=lightAt(x,y,z);return Math.max(l&15,(l>>4)-darkN)},skyOpen=(x,y,z)=>(lightAt(x,y,z)>>4)===15;
const isNight=()=>darkN>=4;
// lim: how many there may be before this one is refused
function spawnMob(k,x,y,z,o={},lim=600){const i=MK[k];if(!i||mobs.length>lim)return null;const m={k,i,p:[x,y,z],pp:[x,y,z],v:[0,0,0],w:i.w,h:i.h,hp:i.hp,ground:false,yaw:Math.random()*6.28,pyaw:0,hy:0,phy:0,hp_:0,hpt:0,inv:0,last:0,hurtT:0,deadT:0,fire:0,age:0,grow:0,love:0,cd:0,tgt:null,path:null,pi:0,rep:0,atk:0,idle:ri(120),limb:0,plimb:0,limbA:0,plimbA:0,air:300,fallD:0,uid:uidN++,...o};
  if(k==='slime'){const s=m.size||(m.size=[1,2,4][ri(3)]);m.w=.26*s;m.h=.52*s;if(!o.hp)m.hp=s*s;m.jumpT=20+ri(40)}if(k==='sheep'&&m.col===undefined){const r=Math.random();m.col=r<.05?15:r<.1?7:r<.15?8:r<.18?12:r<.1816?6:0}if(k==='chicken')m.egg??=6000+ri(6000);if(k==='rabbit'&&m.col===undefined)m.col=ri(4);
  if(BORN[k]){BORN[k](m);if(m.mhp&&o.hp===undefined)m.hp=m.mhp}if(m.age<0||m.baby)sizeMob(m);m.pyaw=m.yaw;mobs.push(m);if(lim<1e9)offWall(m,0,0);return m} // (nobody begins inside a wall)
// whoever grows beside a wall or a fence is moved off it by as much, or it could walk out through it
function offWall(m,w0,h0){const p=m.p,w=m.w,d=w-w0+.001;for(const h of m.h>h0+EPS?[m.h,h0]:[m.h]){if(isFree(p[0],p[1],p[2],w,h))return;const L=boxesIn(p[0]-w-d,p[1]+EPS,p[2]-w-d,p[0]+w+d,p[1]+h-EPS,p[2]+w+d),at=a=>[p[a],...L.flatMap(q=>[q[a]-w,q[a+3]+w])].filter((v,i,A)=>Math.abs(v-p[a])<=d&&A.indexOf(v)===i),T=[];
  for(const x of at(0))for(const z of at(2))T.push([x,z,(x-p[0])**2+(z-p[2])**2]);const t=T.sort((a,b)=>a[2]-b[2]).find(t=>isFree(t[0],p[1],t[1],w,h));if(t){p[0]=t[0];p[2]=t[1];return}}}
function sizeMob(m){const w0=m.w,h0=m.h,b=(m.age<0||m.baby?m.i.small||.5:1)*(m.k==='pufferfish'?PUFR[m.pf||0]*2:1);m.w=m.i.w*b;m.h=m.i.h*b;if(m.w>w0+EPS||m.h>h0+EPS)offWall(m,w0,h0)}
const mobEye=m=>[m.p[0],m.p[1]+(m.i.eye||m.i.h*.85)*(m.h/m.i.h),m.p[2]],plEye=()=>[pos[0],pos[1]+pl.eye,pos[2]];
const dist3=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
// ---------- finding a way (A* over standing places) ----------
const NAVN=64*32*64,navS=new Int32Array(NAVN),navG=new Float32Array(NAVN),navP=new Int32Array(NAVN),navC=new Uint8Array(NAVN),hpI=new Int32Array(4096),hpF=new Float32Array(4096);let navT=0,hpN=0;
const hpPush=(i,f)=>{if(hpN>=4095)return;let k=hpN++;while(k){const p=(k-1)>>1;if(hpF[p]<=f)break;hpF[k]=hpF[p];hpI[k]=hpI[p];k=p}hpF[k]=f;hpI[k]=i};
const hpPop=()=>{const r=hpI[0],f=hpF[--hpN],i=hpI[hpN];let k=0;for(;;){let c=k*2+1;if(c>=hpN)break;if(c+1<hpN&&hpF[c+1]<hpF[c])c++;if(hpF[c]>=f)break;hpF[k]=hpF[c];hpI[k]=hpI[c];k=c}hpF[k]=f;hpI[k]=i;return r};
// 0 blocked, 1 free, 2 water, 3 dangerous
let berryOk=false;
function cellKind(x,y,z){if(doorsOk&&get(x,y,z)===DOOR)return 1;const b=get(x,y,z);if(b===AIR)return 1;if(WLOG[b])return 2;if(b===LAVA||b===FIRE||b===CACTUS||b===CAMPFIRE||b===MAGMA||b===BERRY&&!berryOk)return 3;if(!SOLID[b])return b===COBWEB?0:1;const s=B[b].sh;if(s==='layer')return b!==SNOWLAYER||metaAt(x,y,z)<5?1:0;if(s==='door'||s==='gate'||s==='trap')return metaAt(x,y,z)&4?1:0;return s==='lily'||s==='repeater'?1:0}
const floorOk=(x,y,z)=>{const b=get(x,y,z);if(!SOLID[b]||b===CACTUS||b===MAGMA||b===CAMPFIRE)return false;const s=B[b].sh;return s!=='fence'&&s!=='wall'&&s!=='gate'&&!(s==='door')};
function standCost(x,y,z,tall){const a=cellKind(x,y,z);if(a===0||a===3)return -1;if(tall&&(cellKind(x,y+1,z)===0||cellKind(x,y+1,z)===3))return -1;if(a===2)return 6;if(!floorOk(x,y-1,z))return -2;let c=0;for(let f=0;f<4;f++)if(cellKind(x+F4[f][0],y,z+F4[f][1])===3)c+=8;return c}
function findPath(m,tx,ty,tz,max=260,near=1){berryOk=m.k==='fox';const tall=m.h>1,sx=fl(m.p[0]),sy=fl(m.p[1]+.4),sz=fl(m.p[2]),id=(x,y,z)=>{const a=x-sx+32,b=y-sy+16,c=z-sz+32;return a<0||b<0||c<0||a>63||b>31||c>63?-1:b<<12|c<<6|a};
  navT++;hpN=0;const hh=(x,y,z)=>Math.abs(x-tx)+Math.abs(z-tz)+Math.abs(y-ty)*1.2,s=id(sx,sy,sz);navS[s]=navT;navG[s]=0;navP[s]=-1;navC[s]=0;hpPush(s,hh(sx,sy,sz));let best=s,bh=hh(sx,sy,sz),n=0;
  while(hpN&&n++<max){const c=hpPop();if(navC[c]===1&&navS[c]===navT)continue;navC[c]=1;const x=(c&63)+sx-32,z=(c>>6&63)+sz-32,y=(c>>12)+sy-16,g=navG[c],h=hh(x,y,z);if(h<bh){bh=h;best=c}if(h<=near)break;
    for(let k=0;k<8;k++){const dx=k<4?F4[k][0]:k&1?1:-1,dz=k<4?F4[k][1]:k<6?1:-1;if(k>3&&(cellKind(x+dx,y,z)!==1||cellKind(x,y,z+dz)!==1||(tall&&(!cellKind(x+dx,y+1,z)||!cellKind(x,y+1,z+dz)))))continue;
      let ny=y,q=standCost(x+dx,y,z+dz,tall);if(q===-1){if(k>3)continue;if(!cellKind(x,y+(tall?2:1),z))continue;ny=y+1;q=standCost(x+dx,ny,z+dz,tall);if(q<0)continue;q+=.6}else if(q===-2){let j=0;while(q===-2&&j<(m.tgt?4:3)){j++;q=standCost(x+dx,y-j,z+dz,false)}if(q<0)continue;ny=y-j;q+=j*.4}
      const i=id(x+dx,ny,z+dz);if(i<0)continue;const ng=g+(k<4?1:1.42)+q;if(navS[i]===navT&&navG[i]<=ng)continue;navS[i]=navT;navG[i]=ng;navP[i]=c;navC[i]=0;hpPush(i,ng+hh(x+dx,ny,z+dz))}}
  if(best===s)return null;const L=[];for(let c=best;c!==-1&&L.length<90;c=navP[c])L.push([(c&63)+sx-32,(c>>12)+sy-16,(c>>6&63)+sz-32]);L.reverse();L.shift();return L.length?L:null}
function goTo(m,x,y,z,sp,near){m.path=findPath(m,fl(x),fl(y),fl(z),m.tgt?320:160,near);berryOk=false;m.pi=0;m.sp=sp;m.stuck=0;return !!m.path}
// ---------- moving ----------
function mobMove(m,fx,fz,sp,air){ // fx,fz wanted direction, sp speed value, air: push while in the air
  const v=m.v,wd=m.wet,k=m.ground?slipOf(get(fl(m.p[0]),fl(m.p[1]-.5),fl(m.p[2])))*.91:.91,a=wd?.02*Math.min(1,sp*4):m.ground?sp*sp*.16277137/(k*k*k):air||.02*Math.min(1,sp*4);v[0]+=fx*a;v[2]+=fz*a;
  const vy=v[1],wb=m.web&&kindOf(m)!=='spider'?.25:1;moveBox(m,v[0]*wb,wb<1?vy*.05:vy,v[2]*wb,m.k==='slime'?0:m.i.step||.6);if(wb<1)v[0]=v[1]=v[2]=0;if(m.hitX)v[0]=0;if(m.hitZ)v[2]=0;if(m.ground||m.hitY)v[1]=m.ground&&vy<-.1?-vy*bounceOf(m.p):0;const col=m.hitX||m.hitZ;
  if(wd){v[0]*=.8;v[1]*=.8;v[2]*=.8;v[1]-=.005;if(col&&isFree(m.p[0],m.p[1]+.6+v[1],m.p[2],m.w,m.h))v[1]=.3}else if(m.lava){v[0]*=.5;v[1]*=.5;v[2]*=.5;v[1]-=.02}
  else{if(m.i.climb&&col&&(fx||fz))v[1]=.2;else if(col&&get(fl(m.p[0]),fl(m.p[1]),fl(m.p[2]))===LADDER)v[1]=.2;v[1]-=.08;v[1]*=.98;v[0]*=k;v[2]*=k;if(m.k==='chicken'&&v[1]<0)v[1]*=.6}
  const fd=m.pp[1]-m.p[1];if(m.ground){if(m.fallD>3&&!m.i.nofall&&!m.i.climb&&!(fluidIn(m,false,0)>0)&&get(fl(m.p[0]),fl(m.p[1]-.2),fl(m.p[2]))!==SLIMEB){fellDown(m,m.fallD)}m.fallD=0}else if(fd>0&&!wd)m.fallD+=fd;else if(wd)m.fallD=0;return col}
const turnTo=(m,a,q)=>{const d=angDiff(a,m.yaw);m.yaw+=clamp(d,-q,q)};
function follow(m){const L=m.path;if(!L)return null;let n=L[m.pi];if(!n){m.path=null;return null}
  const dx=n[0]+.5-m.p[0],dz=n[2]+.5-m.p[2],d=Math.hypot(dx,dz),r=Math.max(.35,m.w*.6);if(d<r&&Math.abs(n[1]-m.p[1])<1.3){if(++m.pi>=L.length){m.path=null;return null}m.stuck=0;return follow(m)}
  if(++m.stuck>50){m.path=null;return null}return{dx:dx/(d||1),dz:dz/(d||1),up:n[1]>m.p[1]+.6&&d<1.2+m.w,d}}
// ---------- sight ----------
function canSee(m){if(pl.dead||creative()||DIFF===0)return false;return seeThrough(mobEye(m),plEye())}
const plDist=m=>dist3(m.p,pos);
function loot(m,by){const lk=by==='me'&&held(0)&&held(0).e?held(0).e.loot||0:0,at=[m.p[0],m.p[1]+.3,m.p[2]];if(m.age<0)return;
  const give=(id,n)=>{if(n>0){if(m.fire>0&&SMELT[id]&&IT[SMELT[id][0]]&&IT[SMELT[id][0]].food)id=SMELT[id][0];for(let q=n;q>0;q-=maxStack(id))spawnItem({id,n:Math.min(q,maxStack(id))},at)}};
  if(m.k==='slime'){if(m.size===1)give(SLIMEBALL,rint(0,2+lk));return}if(m.k==='witch')for(let i=rint(1,3);i>0;i--)give(WLOOT[ri(WLOOT.length)],rint(0,2+lk));if(m.k==='drowned'&&by==='me'&&Math.random()<.11+.02*lk)give(COPPER,1);if(m.k==='phantom'&&by!=='me')return;
  for(const[id,a,b,ch]of m.i.drop){if(id===SPIDEREYE&&by!=='me')continue;if(ch!==undefined&&Math.random()>=ch)continue;give(id,rint(a,b+lk))}if(m.k==='sheep'&&!m.shorn)give(WOOL+1000*m.col,1);if(m.k==='rabbit'&&by==='me'&&Math.random()<.1+.03*lk)give(RFOOT,1);
  if(by==='me'&&m.i.rare&&Math.random()<.025+.01*lk)give(m.i.rare[ri(m.i.rare.length)],1);if(by==='me'&&kindOf(m)==='skeleton'&&Math.random()<.085+.01*lk)spawnItem({id:BOW,n:1,d:ri(300)+40},at);if(m.gear)for(const g of m.gear)if(g&&by==='me'&&Math.random()<.085)spawnItem({id:g,n:1,d:ri(IT[g].dur*.8|0)},at)}
// o.arrow arrow hit, o.soft counts even without damage
function hurtMob(m,n,src,by,kb=.4,o={}){if(m.dead||m.hp<=0)return false;if(by==='me'&&m.owner&&(m.k==='wolf'||m.i.pet)&&!o.force)return false;let k=n;if(o.fire&&m.fx&&m.fx.fireres)return false;if(m.inv>10){if(n<=m.last&&!o.soft)return false;k=n-m.last;if(k<=0)return false}else{m.inv=20;m.hurtT=10}m.last=n;m.byArrow=!!o.arrow;
  const ar=(m.i.arm||0)+(m.ha?HARMP[m.ha-1]:0)+(m.gear?m.gear.reduce((a,g)=>a+(g?IT[g].pts:0),0):0);if(ar&&by&&!o.fire){const tg=(m.ha===4?2:0)+(m.gear?m.gear.reduce((a,g)=>a+(g?IT[g].tough||0:0),0):0);k*=1-Math.min(20,Math.max(ar/5,ar-k/(2+tg/4)))/25}const hp0=m.hp;m.hp-=k;if(by==='me'&&!o.arrow&&!o.soft)bleed(m,hp0-Math.max(0,m.hp));
  if(src&&kb){const dx=m.p[0]-src[0],dz=m.p[2]-src[2],d=Math.hypot(dx,dz)||1;m.v[0]=m.v[0]/2+dx/d*kb;m.v[2]=m.v[2]/2+dz/d*kb;if(m.ground)m.v[1]=Math.min(.4,m.v[1]/2+kb)}
  if(by==='me'||by==='wolf')m.lastBy=by,m.lastT=tickN;m.sit=false;m.nap=0;if(by&&by.i&&by!==m)strikeBack(m,by);if(by==='me'&&!creative())angered(m);
  if(!m.i.evil&&m.k!=='wolf'&&!m.i.neu&&!m.i.calm){m.panic=60+ri(60);m.path=null}if(m.k==='squid'&&m.wet)inkCloud(m);
  if(m.hp<=0){m.dead=true;m.deadT=1;mobSound(m,'die');if(m.k==='puff'&&o.arrow&&by&&by.i&&kindOf(by)==='skeleton'&&!rules.noDrops)spawnItem(mk(DISC+1000*ri(DISCS.length)),[m.p[0],m.p[1]+.3,m.p[2]]);const w=m.lastBy&&tickN-m.lastT<100?m.lastBy:null;gearLoot(m);if(!rules.noDrops){loot(m,w==='me'?'me':null);if(w){const x=m.i.nox?0:m.i.xp?m.i.xp+(m.baby?7:0):m.k==='slime'?m.size:m.age<0?0:rint(1,3);if(x)spawnXP([m.p[0],m.p[1]+.3,m.p[2]],x)}}if(w==='me'){stats.kills=(stats.kills||0)+1;onKill(m)}
    if(m.k==='slime'&&m.size>1){const q=2+ri(3);for(let i=0;i<q;i++)spawnMob('slime',m.p[0]+((i&1)-.5)*m.size*.25,m.p[1]+.5,m.p[2]+((i>>1)-.5)*m.size*.25,{size:m.size/2})}}else mobSound(m,'hurt');return true}
const mobSound=(m,how)=>{const d=plDist(m);if(d<24)sfx('mob',m.p,how==='idle'?.55:.8,{k:m.i.snd,how,hi:m.age<0||m.baby?1.5:m.k==='slime'?1.6-m.size*.2:1})};
function hitPlayer(m,n){n+=3*mobFx(m,'strength')-4*mobFx(m,'weak');if(n<=0)return false;const r=hurt(n,'mob',m.p,{by:m.nm||m.i.n});if(r===true)prick(m);if(r===true&&AFTERHIT[m.k])AFTERHIT[m.k]();if(r)petsHelp(m);return r}
// ---------- thinking ----------
const TEMPT=(m)=>{if(gone())return false;const h=held(0),o=held(1),L=m.i.lure||m.i.food;return !!L&&!!(h&&L.includes(h.id)||o&&L.includes(o.id)||m.k==='pig'&&(h&&h.id===CARROD||o&&o.id===CARROD))};
function wander(m,R=8,sp=1){for(let i=0;i<4;i++){const x=m.p[0]+rr(-R,R),z=m.p[2]+rr(-R,R),y0=fl(m.p[1]);if(!loaded(fl(x),fl(z)))continue;for(const dy of[0,1,-1,2,-2,3]){const c=standCost(fl(x),y0+dy,fl(z),m.h>1);if(c===0){if(goTo(m,x,y0+dy,z,sp,0))return true;break}}}return false}
function flee(m,from,sp){for(let i=0;i<5;i++){const a=Math.atan2(m.p[2]-from[2],m.p[0]-from[0])+rr(-1,1),q=5+ri(6),x=m.p[0]+Math.cos(a)*q,z=m.p[2]+Math.sin(a)*q;if(loaded(fl(x),fl(z))&&goTo(m,x,m.p[1],z,sp,1))return true}return false}
function animalThink(m){
  if(m.age<0){m.age++;if(m.age===0)grownUp(m);if(m.age%60===0&&m.age<-60){const p=mobs.find(q=>q.k===m.k&&q.age>=0&&!q.dead&&dist3(q.p,m.p)<10);if(p&&dist3(p.p,m.p)>3)goTo(m,...p.p,1.1,1)}}
  if(m.cd>0)m.cd--;if(m.love>0){const o=courtship(m);if(o){if(tickN%10===m.uid%10||!m.path)goTo(m,...o.p,1,1);return 1}}
  if(m.panic>0){m.panic--;if(!m.path)flee(m,m.p.map((v,i)=>v+(i===1?0:rr(-1,1))),m.i.panic||1.6);return m.i.panic||1.6}
  if(!pl.dead&&TEMPT(m)&&!m.sit){const d=plDist(m);if(d<8){const t=TEMS[m.k]||1.1;m.look=2;if(d>2.2){if(tickN%8===m.uid%8||!m.path)goTo(m,pos[0],pos[1],pos[2],t,1)}else m.path=null;return t}}
  if(m.k==='rabbit'&&(shy(m,8,2.2)||scared(m,'wolf',10,2.2)))return 2.2;
  if(m.k==='sheep'&&m.shorn||m.k==='sheep'&&m.age<0){if(m.eat>0){m.path=null;if(--m.eat===4){const x=fl(m.p[0]),y=fl(m.p[1]),z=fl(m.p[2]);if(get(x,y,z)===TALLGRASS)setBlock(x,y,z,AIR);else if(get(x,y-1,z)===GRASS)setBlock(x,y-1,z,DIRT);m.shorn=0;if(m.age<0)m.age=Math.min(-1,m.age+1200)}return 0}if(ri(m.age<0?50:1000)===0&&(get(fl(m.p[0]),fl(m.p[1])-1,fl(m.p[2]))===GRASS))m.eat=40}
  if(m.k==='chicken'&&m.age>=0&&--m.egg<=0){m.egg=6000+ri(6000);spawnItem({id:EGG,n:1},m.p);sfx('plop',m.p,.6)}
  if(!m.path&&ri(120)===0&&plDist(m)<40)wander(m,8,m.k==='rabbit'?.6:1);return m.sp||1}
const mixDye=(a,b)=>{if(a===b)return a;const r=matchRecipe([{id:DYE+1000*a},{id:DYE+1000*b},null,null],2);return r&&bs(r.o[0])===DYE?vr(r.o[0]):Math.random()<.5?a:b};
function wolfThink(m){if(m.age<0){m.age++;if(m.age===0)sizeMob(m)}if(m.cd>0)m.cd--;if(!m.sit&&!m.tgt&&m.age>=0&&(tickN+m.uid)%20===0){const s=foeOf(m,q=>kindOf(q)==='skeleton',14);if(s){if(m.owner)m.tgt=s;else m.prey=s}}
  if(m.owner){if(m.sit){m.path=null;return 0}const t=m.tgt;if(t&&t!=='me'){if(t.dead||dist3(t.p,m.p)>24){m.tgt=null}else{const d=dist3(t.p,m.p);if(tickN%8===m.uid%8)goTo(m,...t.p,1.2,1);if(d<t.w+m.w+.7&&m.atk<=0){m.atk=20;hurtMob(t,4,m.p,'wolf',.3)}m.look=t;return 1.2}}
    if(m.love>0||m.age<0)return animalThink(m);const d=plDist(m);if(d>12&&pl.ground&&!m.lead){for(let i=0;i<10;i++){const x=fl(pos[0])+ri(7)-3,z=fl(pos[2])+ri(7)-3,y=fl(pos[1]);if(Math.abs(x-pos[0])+Math.abs(z-pos[2])>2&&standCost(x,y,z,false)===0){m.p=[x+.5,y,z+.5];m.pp=m.p.slice();m.v=[0,0,0];m.fallD=0;m.path=null;break}}}else if(d>5&&!m.lead&&(tickN%10===m.uid%10||!m.path))goTo(m,pos[0],pos[1],pos[2],1,2);else if(d<4&&m.path&&m.pi>0&&!m.wan)m.path=null;if(TEMPT(m)&&d<8)m.look=2;if(!m.path&&ri(160)===0){m.wan=1;wander(m,5,1)}return 1}
  if(m.tgt==='me')return chase(m,1);if(TEMPT(m)&&plDist(m)<8)m.look=2;if(ri(200)===0){const s=mobs.find(q=>(q.k==='sheep'||q.k==='rabbit'||q.k==='fox'||q.k==='turtle'&&q.age<0)&&!q.dead&&dist3(q.p,m.p)<12);if(s)m.prey=s}if(m.prey){const s=m.prey;if(s.dead||dist3(s.p,m.p)>18)m.prey=null;else{if(tickN%8===m.uid%8)goTo(m,...s.p,1.1,1);if(dist3(s.p,m.p)<1.4&&m.atk<=0){m.atk=20;hurtMob(s,4,m.p,m,.3)}return 1.1}}
  if(!m.path&&ri(120)===0)wander(m,9,1);return 1}
function chase(m,sp){if(pl.dead||creative()||DIFF===0){m.tgt=null;m.path=null;return 1}const d=plDist(m);if(d>40){m.tgt=null;return 1}m.look=1;
  if((tickN+m.uid)%(d<8?6:d<20?12:24)===0||(!m.path&&(tickN+m.uid)%6===0))goTo(m,pos[0],pos[1],pos[2],sp,0);
  const rch=m.w*2,hd=Math.hypot(m.p[0]-pos[0],m.p[2]-pos[2]);if(m.i.dmg&&hd<rch+.3+.45&&pos[1]<m.p[1]+m.h+.4&&pos[1]+pl.h>m.p[1]-.4&&m.atk<=0&&seeThrough(mobEye(m),plEye())){m.atk=20;m.swing=8;hitPlayer(m,m.i.dmg[DIFF-1]);if(m.fire>0&&Math.random()<.3*DIFF)pl.fire=Math.max(pl.fire,40*DIFF)}return sp}
function evilThink(m,only){const kk=kindOf(m);
  // look for the player now and then
  if(m.tgt!=='me'&&!(m.foe&&m.hot>tickN)&&(tickN+m.uid)%10===0&&!pl.dead&&!creative()&&DIFF){const d=plDist(m),r=kk==='zombie'?35:16,s=(pl.sneak?.8:1)*(pl.ef.invis?Math.max(.07,arm.filter(Boolean).length*.175):1);if(d<Math.max(r*s,pl.ef.invis?2:0)&&canSee(m)&&(kk!=='spider'||lightNow(...mobEye(m))<8||m.angry>0)&&(m.k!=='drowned'||isNight()||pl.water>0||m.angry>0)){m.tgt='me';m.foe=null}}
  if(m.angry>0)m.angry--;if(m.tgt==='me'){if(pl.dead||creative()||!DIFF)m.tgt=null;else if((tickN+m.uid)%20===0){if(canSee(m))m.lost=0;else if((m.lost=(m.lost||0)+1)>15)m.tgt=null}if(kk==='spider'&&m.tgt&&!m.angry&&lightNow(...mobEye(m))>=12&&ri(100)===0)m.tgt=null}
  if(only)return 1;if(m.k==='slime')return slimeThink(m);
  if(m.i.boom){const d=plDist(m);m.pfuse=m.fuse||0;if(m.tgt==='me'&&(d<3||m.fuse>0&&d<7)&&canSee(m)){if(!m.fuse)sfx('fuse',m.p);m.fuse=(m.fuse||0)+1;m.path=null;m.look=1;if(m.fuse>=30){m.dead=true;m.gone=true;explode(m.p[0],m.p[1]+.3,m.p[2],m.big?6:3,{mob:1,self:m,scale:1,by:m.i.n});return 0}return 0}m.fuse=Math.max(0,(m.fuse||0)-1)}
  if(!(m.fuse>0)&&SCARE[kk]&&scared(m,SCARE[kk],6,1.2))return 1.2;if(m.tgt!=='me'&&(m.foe||HUNTS[kk])&&!m.i.boom){const r=preyOn(m,HUNTS[kk]);if(r!==undefined)return r}
  if(m.tgt==='me'){
    if(m.i.bow){const d=plDist(m),see=canSee(m);m.look=1;if(d<15&&see){m.path=null;m.see=(m.see||0)+1;if(d<4&&!m.path&&ri(8)===0)flee(m,pos,1.1);if(m.see>(DIFF===3?20:32)&&m.atk<=0){m.atk=DIFF===3?20:40;bowAt(m,[pos[0],pos[1]+pl.h*.33,pos[2]])}
        // step sideways while aiming
        if((tickN+m.uid)%40===0)m.side=Math.random()<.5?0:Math.random()<.5?1:-1;return 1}m.see=0;return chase(m,1)}
    if(m.i.climb&&m.ground&&plDist(m)<4&&plDist(m)>2&&ri(5)===0){const dx=pos[0]-m.p[0],dz=pos[2]-m.p[2],d=Math.hypot(dx,dz)||1;m.v[0]+=dx/d*.4;m.v[2]+=dz/d*.4;m.v[1]=.4}
    return chase(m,1)}
  if(m.i.undead&&!isNight()&&skyOpen(...mobEye(m))&&!m.path&&ri(20)===0){for(let i=0;i<10;i++){const x=m.p[0]+rr(-10,10),z=m.p[2]+rr(-10,10),y=fl(m.p[1])+ri(5)-3;if(loaded(fl(x),fl(z))&&standCost(fl(x),y,fl(z),true)===0&&!skyOpen(x,y+1,z)){goTo(m,x,y,z,1,0);break}}}
  if(!m.path&&ri(120)===0&&plDist(m)<48)wander(m,8,1);return 1}
function slimeThink(m){if(m.ground){if(--m.jumpT<=0){m.jumpT=m.tgt==='me'?7+ri(10):20+ri(40);if(m.tgt==='me')m.yaw=Math.atan2(-(pos[0]-m.p[0]),-(pos[2]-m.p[2]));else if(ri(3)===0)m.yaw+=rr(-1.5,1.5);m.v[1]=.42;m.v[0]-=Math.sin(m.yaw)*.1*Math.sqrt(m.size+1);m.v[2]-=Math.cos(m.yaw)*.1*Math.sqrt(m.size+1);m.hopA=6;sfx('mob',m.p,.4,{k:'slime',how:'idle',hi:1.6-m.size*.2})}}
  if(m.size>1&&!pl.dead&&!creative()&&DIFF&&m.atk<=0&&Math.abs(m.p[0]-pos[0])<m.w+.4&&Math.abs(m.p[2]-pos[2])<m.w+.4&&pos[1]<m.p[1]+m.h+.2&&pos[1]+pl.h>m.p[1]){if(hitPlayer(m,DIFF===1?m.size/2+1:DIFF===3?m.size*1.5:m.size))m.atk=10}return -1}
const sinks=m=>m.i.undead||m.k==='golem';
function squidTick(m){m.wet=surf(fl(m.p[0]),fl(m.p[1]+.4),fl(m.p[2]),false)>0;const v=m.v;if(m.wet){if(ri(40)===0||!m.dir){const a=rr(0,6.28),u=rr(-.5,.6);m.dir=[Math.cos(a)*(1-Math.abs(u)),u,Math.sin(a)*(1-Math.abs(u))]}if(m.panic>0){m.panic--}const k=(m.panic>0?.05:.018)*(1+Math.sin(tickN*.25+m.uid));v[0]+=m.dir[0]*k*.5;v[1]+=m.dir[1]*k*.5;v[2]+=m.dir[2]*k*.5;if(!WLOG[get(fl(m.p[0]),fl(m.p[1]+m.h+.3),fl(m.p[2]))]&&v[1]>0)v[1]=-.01;moveBox(m,v[0],v[1],v[2]);if(m.hitX||m.hitZ||m.hitY)m.dir=null;for(let i=0;i<3;i++)v[i]*=.9;turnTo(m,Math.atan2(-v[0],-v[2]),.1);m.air=300}
  else{v[1]-=.08;v[1]*=.98;v[0]*=.6;v[2]*=.6;moveBox(m,v[0],v[1],v[2]);if(m.ground)v[1]=0;if(--m.air<-20){m.air=0;hurtMob(m,2,null,null,0)}}}
// is there safe ground at most four blocks down, one step ahead; whoever stands in fire or lava already may go anywhere
const floorNear=(m,dx,dz)=>{const x=fl(m.p[0]+dx*(m.w+.25)),z=fl(m.p[2]+dz*(m.w+.25)),y=fl(m.p[1]+.01);for(let k=0;k<5;k++){const b=get(x,y-k,z);if(cellKind(x,y-k,z)===3)return cellKind(fl(m.p[0]),y,fl(m.p[2]))===3;if(SOLID[b]||LIQ[b])return true}return false};
// what a body touches: every cell that it reaches into counts, not only the one in its middle
const FEELS=new Uint8Array(NB);for(const b of[FIRE,CAMPFIRE,CACTUS,BERRY,COBWEB,TRIPW,PLATE,WPLATE,GPLATE])FEELS[b]=1;
function mobFeels(m){const w=m.w-.001,x0=fl(m.p[0]-w),x1=fl(m.p[0]+w),z0=fl(m.p[2]-w),z1=fl(m.p[2]+w),y0=fl(m.p[1]+.001),y1=fl(m.p[1]+m.h-.01),go=Math.hypot(m.v[0],m.v[2]);let hot=0,prick=false,bush=0;m.web=false;
  for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const b=get(x,y,z);if(!FEELS[b])continue;if(b===FIRE)hot=2;else if(b===CAMPFIRE){if(m.p[1]<y+.5)hot=hot||1}else if(b===CACTUS)prick=true;else if(b===COBWEB)m.web=true;else if(b===BERRY){if(m.k!=='fox'&&m.k!=='bee')bush=Math.max(bush,metaAt(x,y,z)&3?2:1)}else if(m.k==='bat')continue;else if(b===TRIPW)pullTrip(x,y,z);else if(m.p[1]<y+.25)pressPlate(x,y,z)}
  if(hot){hurtMob(m,1,null,null,0,{fire:1});if(hot>1)m.fire=Math.max(m.fire,160)}else if(m.ground&&get(fl(m.p[0]),fl(m.p[1]-.2),fl(m.p[2]))===MAGMA)hurtMob(m,1,null,null,0,{fire:1});if(prick)hurtMob(m,1,null,null,0);if(bush){m.v[0]*=.8;m.v[2]*=.8;if(bush>1&&go>.003)hurtMob(m,1,null,null,0)}}
function mobTick(m){
  m.pp[0]=m.p[0];m.pp[1]=m.p[1];m.pp[2]=m.p[2];m.pyaw=m.yaw;m.phy=m.hy;m.plimb=m.limb;m.plimbA=m.limbA;if(m.inv>0)m.inv--;if(m.hurtT>0)m.hurtT--;if(m.atk>0)m.atk--;if(m.swing>0)m.swing--;
  if(m.dead){if(m.gone||++m.deadT>20){if(!m.gone)smokeAt(m.p[0],m.p[1]+.3,m.p[2],14,.4,'puff');m.rm=true}m.v[1]-=.08;moveBox(m,m.v[0],m.v[1],m.v[2]);m.v[0]*=.6;m.v[2]*=.6;m.v[1]*=.98;return}
  if(!chunkIn(m.p))return;if(m.p[1]<-40){m.rm=m.dead=m.gone=true;if(pl.ride===m)dismount();return}
  // fire, lava, water, air
  const w=fluidIn(m,false,.014),la=fluidIn(m,true,.0023);if(w>0&&!m.wet&&Math.abs(m.v[1])>.15)splashIn(m.p,m.v);m.wet=w>0;m.lava=la>0;const ey=mobEye(m);
  if(la>0){hurtMob(m,4,null,null,0,{fire:1});m.fire=300}mobFeels(m);
  if(m.fire>0){if(w>0||raining()&&skyOpen(...ey)&&rainsAt(...m.p))m.fire=0;else{if(m.fire%20===0)hurtMob(m,1,null,null,0,{fire:1});m.fire--}}
  if(m.fx)fxTick(m);if(m.dead)return;if(OPQ[get(fl(ey[0]),fl(ey[1]),fl(ey[2]))])hurtMob(m,1,null,null,0);if(m.dead)return;
  if(m.i.undead&&!isNight()&&w<=0&&darkN<4&&skyOpen(...ey)&&!(raining()&&rainsAt(...m.p))&&!(m.gear&&m.gear[0])&&!m.i.noburn&&Math.random()*30<1.2)m.fire=Math.max(m.fire,160);
  if(m.lead)leadTick(m);if(OWN[m.k]&&OWN[m.k](m)!==false){mobAnim(m);return}
  const under1=w>0&&surf(fl(ey[0]),fl(ey[1]),fl(ey[2]),false)>0;if(kindOf(m)==='zombie'&&m.k!=='drowned')soaking(m,under1);if(under1&&!sinks(m)){if(--m.air<-20){m.air=0;hurtMob(m,2,null,null,0)}}else m.air=300;
  m.look=0;const go=pl.ride===m?steered(m):null;if(go){if(m.love>0)m.love--;if(m.cd>0)m.cd--;for(const o of mobs)if(o.uid>m.uid&&!o.dead)push2(m,o);if(w>.4)m.v[1]+=.04;mobMove(m,go[0],go[1],go[2],go[3]);m.hy=0;m.hpt=clamp(pitch*.4,-.4,.4);mobAnim(m);return}let sp=THINK[m.k]?THINK[m.k](m):m.i.evil?evilThink(m):m.k==='wolf'?wolfThink(m):animalThink(m);if(m.dead)return;
  let fx=0,fz=0;const ws=m.i.s*(m.baby?1.5:1)*Math.max(0,sp)*Math.max(.1,1+.2*mobFx(m,'speed')-.15*mobFx(m,'slow'));
  if(sp>=0){const q=follow(m);if(q){turnTo(m,Math.atan2(-q.dx,-q.dz),.5);fx=-Math.sin(m.yaw);fz=-Math.cos(m.yaw);if(Math.abs(angDiff(Math.atan2(-q.dx,-q.dz),m.yaw))>1.2)fx=fz=0;if(m.ground&&(q.up||m.i.hop&&m.hopT<=0||(m.hitX||m.hitZ)&&q.up)){m.v[1]=m.i.hop&&!q.up?.3:.42;m.hopT=m.panic?4:10}}
    else if(m.tgt==='me'&&m.i.dmg&&(plDist(m)<3||m.i.climb)&&!m.i.bow){const a=Math.atan2(-(pos[0]-m.p[0]),-(pos[2]-m.p[2]));turnTo(m,a,.5);const d=Math.hypot(pos[0]-m.p[0],pos[2]-m.p[2]);if(d>m.w+.35&&(!m.ground||floorNear(m,(pos[0]-m.p[0])/d,(pos[2]-m.p[2])/d))){fx=-Math.sin(m.yaw);fz=-Math.cos(m.yaw)}}
    else if(m.i.bow&&m.tgt==='me'&&m.side){const a=Math.atan2(-(pos[0]-m.p[0]),-(pos[2]-m.p[2]));turnTo(m,a,.4);const X=m.p[0]+Math.cos(m.yaw)*m.side*.6,Z=m.p[2]-Math.sin(m.yaw)*m.side*.6;if(standCost(fl(X),fl(m.p[1]),fl(Z),true)===0){fx=Math.cos(m.yaw)*m.side*.6;fz=-Math.sin(m.yaw)*m.side*.6}}}
  if(m.hopT>0)m.hopT--;if((w>.4||la>.1)&&!sinks(m)&&Math.random()<.8)m.v[1]+=.04;
  // pushing other bodies away
  for(const o of mobs)if(o.uid>m.uid&&!o.dead)push2(m,o);if(!gone()&&!pl.ride)push2(m,null);
  mobMove(m,fx,fz,ws);
  // where the head looks
  let hy=0,hp=0;const t=m.look===1||m.look===2?plEye():m.look&&m.look.p?[m.look.p[0],m.look.p[1]+m.look.h*.8,m.look.p[2]]:m.lookT>0&&plDist(m)<8?plEye():null;if(m.lookT>0)m.lookT--;else if(ri(200)===0)m.lookT=40+ri(40);
  if(t){hy=angDiff(Math.atan2(-(t[0]-m.p[0]),-(t[2]-m.p[2])),m.yaw);if(Math.abs(hy)>1.3){if(!m.path)turnTo(m,m.yaw+hy,.15);hy=clamp(hy,-1.3,1.3)}hp=clamp(Math.atan2(t[1]-ey[1],Math.hypot(t[0]-m.p[0],t[2]-m.p[2])),-.7,.7)}else if(ri(100)===0)m.hyT=rr(-.8,.8);else hy=m.path?0:m.hyT||0;
  m.hy+=clamp(hy-m.hy,-.2,.2);m.hpt+=(hp-m.hpt)*.3;mobAnim(m);if(m.foe&&(m.foe.dead||m.foe.rm))m.foe=null;if(ri(m.i.evil?400:900)===0&&plDist(m)<20)mobSound(m,'idle')}
function mobAnim(m){const d=Math.hypot(m.p[0]-m.pp[0],m.p[2]-m.pp[2]);m.limbA+=(Math.min(1,d*4)-m.limbA)*.4;m.limb+=m.limbA*(m.age<0||m.baby?1.6:1)}
function push2(a,b){const q=b?b.p:pos,w=b?b.w:.3,h=b?b.h:pl.h,dx=a.p[0]-q[0],dz=a.p[2]-q[2],r=a.w+w;if(Math.abs(dx)>=r||Math.abs(dz)>=r||a.p[1]>q[1]+h||a.p[1]+a.h<q[1])return;let d=Math.max(Math.abs(dx),Math.abs(dz));if(d<.01)return;d=Math.sqrt(d);const k=Math.min(1,1/d)*.05/d;a.v[0]+=dx*k;a.v[2]+=dz*k;if(b){b.v[0]-=dx*k;b.v[2]-=dz*k}else if(!pl.fly&&!pl.sleep){vel[0]-=dx*k;vel[2]-=dz*k}}
// ---------- appearing and vanishing ----------
const wpick=L=>{let t=0;for(const l of L)t+=l[1];t*=Math.random();for(const l of L)if((t-=l[1])<0)return l[0];return L[0][0]};
const roomFor=(k,x,y,z)=>{const i=MK[k];return isFree(x,y,z,i.w,i.h)};
function herd(k,x,z,n=grpOf(k)){let c=0;const F=FLOORS[k]||LAND;for(let i=0;i<n*3&&c<n;i++){const X=fl(x+rr(-4,4)),Z=fl(z+rr(-4,4));if(!loaded(X,Z))continue;const y=topAt(X,Z)+1,g=get(X,y-1,Z);if(!F.includes(g)||k==='turtle'&&y>SEA+4)continue;if(!roomFor(k,X+.5,y+(get(X,y,Z)===SNOWLAYER?.13:0),Z+.5))continue;if(spawnMob(k,X+.5,y+.01,Z+.5,k!=='wolf'&&k!=='rabbit'&&k!=='parrot'&&Math.random()<.05?{age:-24000}:{},320))c++}return c}
// a chunk seen for the first time may hold a herd
function populate(c){if(popC.has(c.k))return;popC.add(c.k);if(GEN>3)peopled(c);if(c.hv)for(const i of c.hv)if(c.b[i]===HIVE&&c.w[i]&64&&!(mods.get(c.k)&&mods.get(c.k).has(i)))hiveRec(gk(c.cx<<4|i&15,i>>8,c.cz<<4|i>>4&15)).n=Array.from({length:2+ri(2)},()=>({t:ri(600),d:0,a:0,h:10}));const L=ANIM[BIO[c.bio[136]].k];if(L)while(Math.random()<.1)herd(wpick(L),c.cx*16+8,c.cz*16+8)}
const packMob=m=>({k:m.k,p:exact(m.p),hp:m.hp,y:+m.yaw.toFixed(2),a:m.age||0,o:m.owner||0,s:m.sit?1:0,c:m.col,sh:m.shorn?1:0,z:m.size,b:m.baby,cd:m.cd,nm:m.nm,x:packX(m)});
const unpackMob=q=>{const m=spawnMob(q.k,q.p[0],q.p[1],q.p[2],{hp:q.hp,yaw:q.y||0,age:q.a||0,owner:q.o,sit:!!q.s,col:q.c,shorn:q.sh,size:q.z,baby:q.b||0,cd:q.cd||0,nm:q.nm,...unpackX(q.x,q.k)},1e9);if(m){sizeMob2(m);if(q.x&&q.x.rd&&!pl.ride&&!pl.dead&&m.i.mount!==undefined)pl.ride=m}return m};
const sizeMob2=m=>{if(m.k!=='slime')sizeMob(m)};
// those that go away when nobody is near, and those that stay for good
const goesAway=m=>(m.i.evil||m.i.water||m.i.amb)&&!m.nm&&!m.owner&&!m.keep&&!m.lead,keeps=m=>!m.dead&&!goesAway(m);
function storeMobs(c){let L=null;for(let i=mobs.length-1;i>=0;i--){const m=mobs[i];if(fl(m.p[0])>>4!==c.cx||fl(m.p[2])>>4!==c.cz)continue;if(keeps(m))(L||(L=mobStore.get(c.k)||[])).push(packMob(m));mobs.splice(i,1)}if(L)mobStore.set(c.k,L)}
// more than AWAKE at once would only stop the game: the rest sleeps on in the store and comes when there is room (wakeRest)
const AWAKE=2500;
function wakeMobs(c){const L=mobStore.get(c.k);if(!L)return;mobStore.delete(c.k);const n=Math.max(0,AWAKE-mobs.length);if(L.length>n)mobStore.set(c.k,L.splice(n));for(const q of L)unpackMob(q)}
function spawnTick(){
  // vanish far away
  for(let i=mobs.length-1;i>=0;i--){const m=mobs[i];if(m.rm){mobs.splice(i,1);continue}if(!goesAway(m)||m===pl.ride)continue;const d=plDist(m);if(DIFF===0&&m.i.evil||d>(m.i.fish?64:128)||(d>32&&(m.far=(m.far||0)+1)>600&&ri(800)===0)){mobs.splice(i,1);continue}if(d<32)m.far=0}
  if(pl.dead)return;const R=Math.min(8,RD),area=(2*R+1)**2/289;let ev=0,an=0,sq=0,fi=0,ba=0;for(const m of mobs){if(m.i.evil)ev++;else if(m.i.fish)fi++;else if(m.i.water)sq++;else if(m.i.amb)ba++;else if(!m.i.folk&&!m.i.calm)an++}
  const cx=fl(pos[0])>>4,cz=fl(pos[2])>>4,some=()=>{const c=chunks.get(ckey(cx+ri(2*R+1)-R,cz+ri(2*R+1)-R));return c&&litRing(c)?c:null};
  if(DIFF&&!rules.noMobs&&ev<Math.max(12,70*area))for(let k=0;k<36;k++){const c=some();if(!c)continue;const x=c.cx*16+ri(16),z=c.cz*16+ri(16),y=1+ri(topAt(x,z)+2),b=get(x,y,z),wet=WLOG[b]===1;if(b!==AIR&&!PLANT[b]&&b!==SNOWLAYER&&!wet)continue;let kd=null;const bm=biomeAt(x,z).k;
      if(wet){const rv=bm==='river'||bm==='friver';if(!rv&&bm!=='ocean'&&bm!=='focean'||Math.random()>(rv?.09:.002)||!rv&&y>SEA-5)continue;kd='drowned'}
      else if(ri(10)===0&&(y<(GEN>1?22:14)&&ih(c.cx,5,c.cz,seed)<.1||bm==='swamp'&&y>SEA&&y<SEA+20&&isNight()&&ri(2)===0&&lightNow(x,y,z)<=ri(8)))kd='slime';
      if(kd!=='slime'){const l=lightAt(x,y,z),s=l>>4;if((l&15)>0||s>ri(32)||Math.max(0,s-darkN)>ri(8))continue;if(!kd)kd=wpick(evilFor(bm));if((kd==='husk'||kd==='stray')&&!skyOpen(x,y,z))continue}
      const farOff=(a,c)=>Math.hypot(a+.5-pos[0],y-pos[1],c+.5-pos[2])>=24&&!(worldSpawn&&Math.hypot(a-worldSpawn[0],y-worldSpawn[1],c-worldSpawn[2])<24),dark=(a,c)=>{const l=lightAt(a,y,c),s=l>>4;return(l&15)===0&&(kd==='slime'||wet||s<=ri(32)&&Math.max(0,s-darkN)<=ri(8))};if(!farOff(x,z)||Math.hypot(x+.5-pos[0],y-pos[1],z+.5-pos[2])>128)continue;
      let X=x,Z=z,n=0;const pack=ALONE.has(kd)?1:1+ri(4);for(let i=0;i<pack*3&&n<pack;i++){const g=get(X,y-1,Z),a=get(X,y,Z);if((wet?WLOG[a]&&!OPQ[get(X,y+1,Z)]:(OPQ[g]||isStairs(g)||isSlab(g))&&g!==BEDROCK&&!SOLID[a]&&!LIQ[a])&&(!i||farOff(X,Z)&&dark(X,Z))&&roomFor(kd,X+.5,y,Z+.5)&&(lightAt(X,y,Z)&15)===0){const m=spawnMob(kd,X+.5,y,Z+.5);if(m){n++;if(kindOf(m)==='zombie'&&kd!=='drowned'&&Math.random()<.04*DIFF){m.gear=[0,1,2,3].map(j=>Math.random()<.6?(Math.random()<.5?ARMOR0:GARMOR0)+j:0)}}}X+=ri(6)-ri(6);Z+=ri(6)-ri(6)}
      break}
  if(!rules.noMobs){if(tickN%400===7&&an<Math.max(4,10*area)){const c=some();if(c){const L=ANIM[BIO[c.bio[136]].k],x=c.cx*16+8,z=c.cz*16+8;if(L&&Math.hypot(x-pos[0],z-pos[2])>24&&lightNow(x,topAt(x,z)+1,z)>8)herd(wpick(L),x,z)}}
    if(tickN%10===3){const c=some();if(c)seaLife(c,sq<5,fi<20*area+4)}if(tickN%8===5&&ba<15*area){const c=some();if(c)batSpot(c)}if(tickN%20===11)rayWatch()}
  // spawner blocks work while someone is near
  if(DIFF)for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const c=chunks.get(ckey(cx+dx,cz+dz));if(!c||!c.sp)continue;for(const i of c.sp){if(c.b[i]!==SPAWNER)continue;const x=c.cx*16+(i&15),y=i>>8,z=c.cz*16+(i>>4&15);if(Math.hypot(x+.5-pos[0],y+.5-pos[1],z+.5-pos[2])>16)continue;if(tickN%3===0){part('flame',x+Math.random(),y+Math.random(),z+Math.random(),0,0,0,8);part('smoke',x+Math.random(),y+Math.random(),z+Math.random(),0,.01,0,10)}
        const T=c.spT||(c.spT={});if(T[i]===undefined)T[i]=100;if(--T[i]>0)continue;T[i]=200+ri(600);const kd=SPAWNK[c.w[i]]||'zombie';if(mobs.filter(m=>m.k===kd&&!m.dead&&Math.abs(m.p[0]-x-.5)<4.5+m.w&&Math.abs(m.p[2]-z-.5)<4.5+m.w&&m.p[1]<y+5&&m.p[1]+m.h>y-4).length>=6)continue;for(let q=0;q<4;q++){const X=x+.5+(Math.random()-Math.random())*4,Z=z+.5+(Math.random()-Math.random())*4,Y=y+ri(3)-1,l=lightAt(fl(X),Y,fl(Z));if(roomFor(kd,X,Y,Z)&&(!MK[kd].evil||(l&15)===0&&(l>>4)<=ri(32)&&Math.max(0,(l>>4)-darkN)<=ri(8))&&(!MK[kd].water||WLOG[get(fl(X),Y,fl(Z))])&&spawnMob(kd,X,Y,Z))smokeAt(X,Y+.5,Z,8,.4)}}}
}
