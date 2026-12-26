// ---------- How the newer creatures think and move ----------
const kindOf=m=>m.i.like||m.k,maxHp=m=>m.mhp||(m.k==='wolf'&&m.owner?40:m.k==='slime'?m.size**2:m.i.hp),isHorse=m=>m.k==='horse'||m.k==='donkey'||m.k==='mule';
const HARMP=[3,5,7,11,4],r3=()=>Math.random()+Math.random()+Math.random();
// what a creature is born with, unless it is already known
const BORN={
 horse(m){m.col??=ri(7);m.mk??=ri(3);m.mhp??=15+ri(8)+ri(9);m.spd??=(.45+r3()*.3)*.25;m.jmp??=.4+r3()*.2},donkey(m){m.mhp??=15+ri(8)+ri(9);m.spd??=.175;m.jmp??=.5},mule(m){BORN.donkey(m)},
 cat(m){m.col??=ri(6)},parrot(m){m.col??=ri(5)},tropical(m){m.col??=ri(6)},goat(m){m.ramT??=600+ri(5400)},pufferfish(m){sizeMob(m)},zombie:young,husk:young,drowned:young,zvillager(m){young(m);m.job??=0}};
function young(m){if(m.baby===undefined)m.baby=Math.random()<.05?1:0}
// ---------- who lives where ----------
const FARM=[['sheep',12],['pig',10],['chicken',10],['cow',8]],LAND=[GRASS,SNOWGRASS,PODZOL],COOL=[...FARM,['wolf',8],['rabbit',4],['fox',8]];
const ANIM={plains:[...FARM,['horse',5],['donkey',1]],forest:[...FARM,['wolf',5]],birch:FARM,swamp:FARM,flower:[...FARM,['rabbit',4]],taiga:COOL,staiga:COOL,snowy:[['rabbit',10],['bear',1]],desert:[['rabbit',4]],savanna:[...FARM,['horse',1],['donkey',1]],jungle:[...FARM,['parrot',40]],meadow:[['donkey',1],['rabbit',2],['sheep',2]],cherry:[['pig',1],['rabbit',2],['sheep',2]],peaks:[['goat',5]],stony:[['goat',5],['rabbit',2]],beach:[['turtle',5]]};
const GRP={horse:[2,6],donkey:[1,3],rabbit:[2,3],fox:[2,4],goat:[1,3],parrot:[1,2],bear:[1,2],turtle:[2,5],wolf:[2,4]},grpOf=k=>{const g=GRP[k]||[4,4];return rint(g[0],g[1])};
const FLOORS={rabbit:[...LAND,SAND,SNOWBLOCK],wolf:[...LAND,COARSE,SNOWBLOCK],fox:[...LAND,COARSE,SNOWBLOCK],goat:[...LAND,STONE,SNOWBLOCK,PACKED_ICE,GRAVEL],turtle:[SAND],bear:[...LAND,SNOWBLOCK,ICE],parrot:[...LAND,LEAVES,LOG]};
const ALONE=new Set(['slime','witch','zvillager','drowned']),EVC={},evilFor=b=>EVC[b]||(EVC[b]=[...(b==='desert'?[['husk',80],['zombie',19],['zvillager',1]]:[['zombie',95],['zvillager',5]]),...(b==='snowy'||b==='friver'||b==='focean'?[['stray',80],['skeleton',20]]:[['skeleton',100]]),['spider',100],['puff',100],['witch',5]]);
// 0 frozen .. 1 hot: decides which fish live in a sea
const seaHeat=(x,z)=>GEN===1?.5:cdf(G2.t.o2(x/560,z/560,3),.3);
function seaLife(c,big,small){const x=c.cx*16+ri(16),z=c.cz*16+ri(16),b=biomeAt(x,z).k,rv=b==='river'||b==='friver';if(!rv&&b!=='ocean'&&b!=='focean')return;const y=SEA-1-ri(12);if(get(x,y,z)!==WATER||!WLOG[get(x,y+1,z)]||!WLOG[get(x,y-1,z)])return;const d=Math.hypot(x-pos[0],y-pos[1],z-pos[2]);if(d<24||d>128)return;const t=seaHeat(x,z),
    L=big&&ri(3)===0?(rv?[['squid',2,1,4]]:[['squid',t>.68?10:t>.36?1:3,1,4],...(t>.36?[['dolphin',t>.68?2:1,1,2]]:[])]):small?(rv?[['salmon',5,1,5]]:t<.17?[['salmon',15,1,5]]:t<.36?[['cod',15,3,6],['salmon',15,1,5]]:t<.68?[['cod',10,3,6]]:t<.8?[['cod',15,3,6],['tropical',25,8,8],['pufferfish',5,1,3]]:[['tropical',25,8,8],['pufferfish',15,1,3]]):null;if(!L)return;
  const k=wpick(L),q=L.find(l=>l[0]===k),n=rint(q[2],q[3]),col=ri(6);if(!small&&MK[k].fish||d>60&&MK[k].fish)return;for(let i=0;i<n;i++){const X=x+rr(-2,3),Y=y+rr(-1,1),Z=z+rr(-2,3);if(get(fl(X),fl(Y),fl(Z))===WATER&&roomFor(k,X,Y,Z))spawnMob(k,X,Y,Z,k==='tropical'?{col}:{})}}
function batSpot(c){const x=c.cx*16+ri(16),z=c.cz*16+ri(16),y=2+ri(SEA-4);if(get(x,y,z)!==AIR||lightNow(x,y,z)>ri(4)||ri(2))return;const d=Math.hypot(x-pos[0],y-pos[1],z-pos[2]);if(d<24||d>100||y>=topAt(x,z))return;for(let i=rint(1,8);i>0;i--){const X=x+rr(-3,4),Y=y+rr(-1,2),Z=z+rr(-3,4);if(get(fl(X),fl(Y),fl(Z))===AIR&&roomFor('bat',X,Y,Z))spawnMob('bat',X,Y,Z)}}
// whoever has not slept for three days is visited at night
let rayT=0;function rayWatch(){if((rayT-=20)>0)return;rayT=(60+ri(60))*20;if(!DIFF||!survival()||pl.sleep||!isNight()||pos[1]<SEA||!skyOpen(...eyePos())||ri(Math.max(1,stats.awake||0))<72000||Math.random()*3>[0,1,2.2,3][DIFF])return;const x=pos[0]+rr(-10,10),y=pos[1]+20+ri(15),z=pos[2]+rr(-10,10);if(!isFree(x,y,z,1,1))return;for(let i=1+ri(DIFF+1);i>0;i--)spawnMob('phantom',x+rr(-1,1),y+rr(0,2),z+rr(-1,1))}
// ---------- what a saved creature has to keep besides the usual ----------
const XK=['mk','mhp','spd','jmp','temp','sad','ha','stung','dust','hive','job','made','bare','ramT','keep','gear','hold','hs','home','lead','heal','work','bell','tr','lvl','txp','gos','food','slept','rs','rsD','pack','stay','love','fire','fx','egg','crops','big','sn','hn'];
function packX(m){const o={};let n=0;for(const k of XK)if(m[k]||k==='mk'&&m[k]===0){o[k]=m[k];n=1}if(m.s){o.bx=packL(m.s);n=1}if(m.tgt==='me'&&m.angry>0)o.angry=n=m.angry;if(pl.ride===m)o.rd=n=1;return n?o:undefined}
function unpackX(x,k){if(!x)return{};const{bx,rd,...o}=x;if(k==='horse')o.mk??=0;if(bx)o.s=unL(bx,15);if(o.angry)o.tgt='me';if(o.fx)o.fx=Object.fromEntries(Object.entries(o.fx).map(([k,q])=>[k,q.slice()]));return o}
// ---------- steering in water and in the air ----------
const wayTo=(m,t)=>{const d=[t[0]-m.p[0],t[1]-m.p[1]-m.h*.5,t[2]-m.p[2]],n=Math.hypot(...d)||1;return[d[0]/n,d[1]/n,d[2]/n,n]};
const headFor=(m,q)=>{const v=m.v,h=Math.hypot(v[0],v[2]);if(h>.004)turnTo(m,Math.atan2(-v[0],-v[2]),q);m.tilt=clamp(Math.atan2(v[1],h+.02),-1,1)};
function swimTo(m,d,k,drag=.9){const v=m.v;v[0]+=d[0]*k;v[1]+=d[1]*k;v[2]+=d[2]*k;if(v[1]>0&&!m.leap&&!WLOG[get(fl(m.p[0]),fl(m.p[1]+m.h+v[1]+.2),fl(m.p[2]))])v[1]=-.004;moveBox(m,v[0],v[1],v[2]);const hit=m.hitX||m.hitZ||m.hitY;for(let i=0;i<3;i++)v[i]*=drag;headFor(m,.3);return hit}
function flyTo(m,d,sp,q=.12,turn=.25){const v=m.v;for(let i=0;i<3;i++)v[i]+=(d[i]*sp-v[i])*q;moveBox(m,v[0],v[1],v[2]);const hit=m.hitX||m.hitZ||m.hitY;if(m.hitX)v[0]*=-.4;if(m.hitZ)v[2]*=-.4;if(m.hitY)v[1]*=-.4;m.fallD=0;headFor(m,turn);return hit}
// a water creature on dry land
function flop(m,dry=300){const v=m.v;v[1]-=.08;v[1]*=.98;v[0]*=.91;v[2]*=.91;moveBox(m,v[0],v[1],v[2]);if(m.ground){v[1]=.4;v[0]+=rr(-.05,.05);v[2]+=rr(-.05,.05);m.yaw+=rr(-1,1);if(ri(3)===0)sfx('plop',m.p,.3)}if(--m.air<-20){m.air=0;hurtMob(m,2,null,null,0)}else if(m.air>dry)m.air=dry}

const anyWay=(up=.4)=>{const a=rr(0,6.283),u=rr(-up,up),h=Math.sqrt(1-u*u);return[Math.cos(a)*h,u,Math.sin(a)*h]};
// ---------- fish ----------
function fishTick(m){if(!m.wet){flop(m);return}m.air=300;const d=plDist(m),seen=!pl.dead&&!creative();if(m.k==='pufferfish')puffUp(m,d,seen);
  if(m.panic>0)m.panic--;const run=m.k!=='pufferfish'&&seen&&d<6&&pl.water>0||m.panic>0;
  if(run&&(tickN+m.uid)%8===0){const a=wayTo(m,[pos[0],pos[1]+.8,pos[2]]);m.dir=[-a[0],rr(-.2,.2),-a[2]]}
  else if(!m.dir||--m.dirT<=0){m.dirT=30+ri(70);const s=m.k!=='pufferfish'&&ri(3)?mobs.find(q=>q.k===m.k&&q.uid<m.uid&&!q.dead&&dist3(q.p,m.p)<10):null;m.dir=s?(dist3(s.p,m.p)>2.5?wayTo(m,[s.p[0]+rr(-1,1),s.p[1],s.p[2]+rr(-1,1)]):s.dir||anyWay()):anyWay()}
  if(swimTo(m,m.dir,(run?.022:.007)*(.7+Math.sin(tickN*.12+m.uid)*.3)))m.dir=null}
const PUFR=[.5,.7,1];
function puffUp(m,d,seen){const near=seen&&d<2.6||mobs.some(q=>!q.i.water&&!q.dead&&q.i.evil&&dist3(q.p,m.p)<2.6);const s=m.pf||0;if(near){m.pfT=(m.pfT||0)+1;m.pfD=0;if(!s)m.pf=1;else if(s===1&&m.pfT>40)m.pf=2}else if(s){m.pfT=0;m.pfD=(m.pfD||0)+1;if(s===2&&m.pfD>60)m.pf=1;else if(s===1&&m.pfD>100)m.pf=0}
  if((m.pf||0)!==s){sizeMob(m);sfx('puffup',m.p,.7,{hi:m.pf>s?1:.7})}
  if(m.pf&&seen&&touching(m)&&m.atk<=0){m.atk=20;if(hitPlayer(m,1+m.pf)===true)addEf('poison',3*m.pf,0)}}
const touching=(m,g=.1)=>Math.abs(m.p[0]-pos[0])<m.w+.3+g&&Math.abs(m.p[2]-pos[2])<m.w+.3+g&&m.p[1]<pos[1]+pl.h+g&&m.p[1]+m.h>pos[1]-g;
// ---------- dolphins: fast, curious, now and then a leap out of the water ----------
function dolphinTick(m){if(!m.wet&&!m.leap){flop(m,2400);return}if(m.wet)m.air=2400;if(m.panic>0)m.panic--;
  if(m.leap){m.leap++;m.v[1]-=.05;moveBox(m,...m.v);headFor(m,.4);if(m.leap>4&&m.wet){m.leap=0;m.v[1]*=.5;sfx('splash',m.p,.5)}if(m.ground)m.leap=0;return}
  const d=plDist(m),ok=!pl.dead&&!creative()&&DIFF>0;if(m.angry>0&&--m.angry===0)m.tgt=null;let k=.022;
  if(m.tgt==='me'&&ok&&d<24){m.dir=wayTo(m,[pos[0],pos[1]+.8,pos[2]]);k=.04;if(touching(m,.35)&&m.atk<=0){m.atk=20;hitPlayer(m,m.i.dmg[DIFF-1])}}
  else if(!pl.dead&&d<10&&pl.water>0){const a=(tickN+m.uid*40)*.05;m.dir=wayTo(m,[pos[0]+Math.cos(a)*3,pos[1]+.4,pos[2]+Math.sin(a)*3]);if(pl.swim&&ri(6)===0)addEf('grace',5,0);k=.03}
  else if(!m.dir||--m.dirT<=0){m.dirT=40+ri(80);m.dir=anyWay(.35)}
  const sf=!WLOG[get(fl(m.p[0]),fl(m.p[1]+1.6),fl(m.p[2]))]&&m.wet;if(sf&&ri(90)===0&&Math.hypot(m.v[0],m.v[2])>.1){m.leap=1;const h=Math.hypot(m.v[0],m.v[2]);m.v=[m.v[0]/h*.42,.62,m.v[2]/h*.42];sfx('splash',m.p,.4);return}
  if(swimTo(m,m.dir,k,.91))m.dir=null}
// ---------- turtles crawl on land and glide in water ----------
function turtleTick(m){if(!m.wet)return false;m.air=300;if(m.age<0&&++m.age===0)grownUp(m);if(m.cd>0)m.cd--;if(m.love>0)return false;if(m.panic>0)m.panic--;const d=plDist(m);
  if(!pl.dead&&TEMPT(m)&&d<10)m.dir=wayTo(m,[pos[0],pos[1]+.5,pos[2]]);else if(!m.dir||--m.dirT<=0){m.dirT=60+ri(120);m.dir=anyWay(.25)}
  if(swimTo(m,m.dir,m.panic>0?.02:.009))m.dir=null;if(m.hitX||m.hitZ)if(isFree(m.p[0]-Math.sin(m.yaw)*.4,m.p[1]+1,m.p[2]-Math.cos(m.yaw)*.4,m.w,m.h))m.v[1]=.3;return true}
function grownUp(m){sizeMob(m);if(m.k==='turtle')spawnItem(mk(SCUTE),[m.p[0],m.p[1]+.3,m.p[2]])}
// ---------- bats ----------
function batTick(m){const x=fl(m.p[0]),y=fl(m.p[1]),z=fl(m.p[2]);if(m.hang){const c=get(x,fl(m.hang),z);if(!FULLC[c]||plDist(m)<4&&!pl.dead){m.hang=0;m.v=[0,-.1,0];mobSound(m,'idle')}else{m.v.fill(0);m.p[1]=m.hang-m.h;if(ri(200)===0)m.yaw+=rr(-1,1);return}}
  if(!m.to||ri(30)===0||dist3(m.to,m.p)<2||get(...m.to)!==AIR)m.to=[x+ri(7)-ri(7),clamp(y+ri(6)-2,1,H-2),z+ri(7)-ri(7)];const v=m.v,s=i=>Math.sign(m.to[i]+(i===1?.1:.5)-m.p[i]);v[0]+=(s(0)*.5-v[0])*.1;v[1]+=(s(1)*.7-v[1])*.1;v[2]+=(s(2)*.5-v[2])*.1;moveBox(m,v[0],v[1],v[2]);if(m.hitX)v[0]=0;if(m.hitZ)v[2]=0;v[1]*=.6;v[0]*=.95;v[2]*=.95;headFor(m,.4);m.fallD=0;
  if(ri(100)===0&&FULLC[get(x,fl(m.p[1]+m.h)+1,z)]&&get(x,fl(m.p[1]+m.h),z)===AIR)m.hang=fl(m.p[1]+m.h)+1;if(ri(140)===0&&plDist(m)<16)mobSound(m,'idle')}
// ---------- bees, their flowers and their hive ----------
const isBloom=(b,m)=>b===FLOWERS||b===FLOWER_Y||b===FLOWER_R||b===DPLANT&&(m&7)>1&&!(m&8)||b===BERRY&&(m&3)>1;
const SPAWNK=['zombie','skeleton','spider','zombie',...FR.filter(k=>!['zombie','skeleton','spider'].includes(k))];
const HIVEN=3,hiveRec=k=>{let t=tiles.get(k);if(!t)tiles.set(k,t={t:'b',n:[]});return t};
const hiveFace=(x,y,z,m)=>{const d=DIRS[m&7];return[x+.5+d[0]*.9,y+.35,z+.5+d[2]*.9]};
function letOut(x,y,z,m,q,mad){const f=hiveFace(x,y,z,m);if(SOLID[get(fl(f[0]),y,fl(f[2]))]&&!mad)return null;const b=spawnMob('bee',f[0],f[1],f[2],{age:q.a||0,hp:q.h||10,hive:gk(x,y,z),nm:q.nm,cd:q.c||0},1e8);if(b){sizeMob(b);b.stay=mad?400:20;if(mad){b.tgt='me';b.angry=400+ri(380)}sfx('mob',f,.4,{k:'bee',how:'idle'})}return b}
function beesOut(x,y,z,mad){const k=gk(x,y,z),t=tiles.get(k),m=metaAt(x,y,z);if(t&&t.n)for(const q of t.n.splice(0))letOut(x,y,z,m,q,mad);if(mad&&!pl.dead&&!creative())for(const q of mobs)if(q.k==='bee'&&!q.dead&&dist3(q.p,[x+.5,y+.5,z+.5])<10){q.tgt='me';q.angry=400+ri(380)}}
// every second: who has rested long enough flies out; nectar turns into honey
function hiveGone(x,y,z,m){const k=gk(x,y,z),t=tiles.get(k),mad=!(survival()&&aim&&sameP(aim.p,[x,y,z])&&ench('silk'))&&!smoky(x,y,z);if(!t||!t.n){tiles.delete(k);return}const L=t.n;tiles.delete(k);for(const q of L){const b=spawnMob('bee',x+.5,y+.3,z+.5,{age:q.a||0,hp:q.h||10,nm:q.nm,cd:q.c||0},1e8);if(b){b.stay=400;if(mad&&!pl.dead&&!creative()){b.tgt='me';b.angry=400+ri(380)}}}if(mad&&!pl.dead&&!creative()&&plDist({p:[x+.5,y,z+.5]})<16)for(const q of mobs)if(q.k==='bee'&&!q.dead&&!q.stung&&dist3(q.p,[x+.5,y+.5,z+.5])<10){q.tgt='me';q.angry=400+ri(380)}}
const bloomNear=(x,y,z,R)=>{for(let c=-R;c<=R;c++)for(let b=-1;b<2;b++)for(let a=-R;a<=R;a++)if(isBloom(get(x+a,y+b,z+c),metaAt(x+a,y+b,z+c)))return true;return false};
// a nest hangs on the trunk just below the leaves, its hole looks south
function nestTree(x,y,z){let t=y;while(t<H-2&&!NESTAT.some(([a,c])=>get(x+a,t,z+c)===LEAVES))t++;t--;if(t<y+1)return false;for(const[a,c]of NESTAT)if(get(x+a,t,z+c)===AIR&&get(x+a,t,z+c+1)===AIR){setBlock(x+a,t,z+c,HIVE,4|64,1);tiles.set(gk(x+a,t,z+c),{t:'b',n:Array.from({length:2+ri(2)},()=>({t:600+ri(600),d:0,a:0,h:10}))});return true}return false}
const NESTAT=[[0,1],[1,0],[-1,0]];
function hiveTick(x,y,z,m){const t=hiveRec(gk(x,y,z));if(!t.n.length||isNight()||raining())return;for(let i=t.n.length;i--;){const q=t.n[i];if((q.t-=20)>0)continue;const b=letOut(x,y,z,m,q);if(!b)continue;t.n.splice(i,1);if(q.d){const l=(m>>3&7)+(Math.random()<.01?2:1);if((m>>3&7)<5){m=m&~56|Math.min(5,l)<<3;setBlock(x,y,z,HIVE,m,0)}}worldTouched=true}}
function goHome(m){const k=m.hive;if(k===undefined)return false;const[x,y,z]=unpack(k);if(!loaded(x,z))return false;if(get(x,y,z)!==HIVE){m.hive=undefined;return false}const t=hiveRec(k);if(t.n.length>=HIVEN){m.hive=undefined;return false}
  const f=hiveFace(x,y,z,metaAt(x,y,z)),d=wayTo(m,f);if(d[3]<.9){const T=m.dust?2400:600;t.n.push({t:T,d:m.dust?1:0,a:m.age<0?Math.min(-1,m.age+T):0,h:m.hp,nm:m.nm,c:m.cd>T?m.cd-T:undefined});if(m.lead){m.lead=null;spawnItem(mk(LEAD),f)}m.rm=true;m.dead=true;m.gone=true;worldTouched=true;sfx('mob',f,.3,{k:'bee',how:'idle'})}else airWay(m,f,d,.16);return true}
// straight ahead, and over what is in the way
function airWay(m,t,d,sp){const e=[d[0],d[1],d[2]];if(m.over>0){m.over--;e[1]=.8}const hit=flyTo(m,e,sp);if(hit)m.over=12}
function beeTick(m){if(m.age<0&&++m.age===0)sizeMob(m);if(m.cd>0)m.cd--;if(m.stay>0)m.stay--;if(m.panic>0)m.panic--;if(m.wet&&++m.soak>20){hurtMob(m,1,null,null,0)}else if(!m.wet)m.soak=0;if(tickN%3===0&&m.dust&&ri(4)===0)part('crumb',m.p[0],m.p[1]+.1,m.p[2],0,-.01,0,24,{t:T.white,u:5,v:5,w:2,s:.04,g:.002,tn:[1,.84,.3,1]});
  if(m.stung){m.stung++;if(m.stung%5===0&&ri(clamp(1200-m.stung,1,1200))===0){hurtMob(m,m.hp+1,null,null,0);return}}if(m.angry>0&&--m.angry===0)m.tgt=null;if(ri(120)===0&&plDist(m)<16)mobSound(m,'idle');
  if(m.tgt==='me'&&!pl.dead&&!creative()&&DIFF&&!m.stung){const d=wayTo(m,[pos[0],pos[1]+1.2,pos[2]]);if(d[3]>40)m.tgt=null;else{airWay(m,null,d,.26);if(touching(m,.15)&&m.atk<=0){m.atk=20;if(hitPlayer(m,m.i.dmg[DIFF-1])===true){if(DIFF>1)addEf('poison',DIFF===2?10:18,0);m.stung=1;m.tgt=null;m.angry=0}}return}}
  if(m.love>0){const o=courtship(m);if(o){const d=wayTo(m,o.p);airWay(m,o.p,d,.14);return}}
  if(!pl.dead&&TEMPT(m)&&plDist(m)<8){const d=wayTo(m,[pos[0],pos[1]+1.3,pos[2]]);if(d[3]>1.6)airWay(m,pos,d,.15);else flyTo(m,[0,0,0],0);return}
  if(!m.dust)m.noN=(m.noN||0)+1;if((isNight()||raining()||m.dust||m.noN>3600)&&!(m.stay>0)&&!m.stung&&goHome(m))return;
  // look for a home
  if(m.hive===undefined&&(tickN+m.uid)%200===0){const x=fl(m.p[0]),y=fl(m.p[1]),z=fl(m.p[2]);let bd=99;for(const[k,t]of tiles)if(t.t==='b'&&t.n.length<HIVEN){const p=unpack(k),d=Math.hypot(p[0]-x,p[1]-y,p[2]-z);if(d<20&&d<bd){bd=d;m.hive=k}}}
  if(m.fl){const[x,y,z]=m.fl;if(!isBloom(get(x,y,z),metaAt(x,y,z))||m.dust){m.fl=null;m.pol=0}else{const t=[x+.5+Math.sin(tickN*.05+m.uid)*.25,y+.75,z+.5+Math.cos(tickN*.05+m.uid)*.25],d=wayTo(m,t);if(d[3]<1){m.pol=(m.pol||0)+1;flyTo(m,d,.05);if(m.pol>400){m.dust=1;m.crops=10;m.fl=null;m.pol=0}}else{airWay(m,t,d,.14);if(++m.far1>600)m.fl=null}return}}
  if(!m.dust&&!isNight()&&!raining()&&(tickN+m.uid)%40===0&&ri(3)===0){const h=m.hive!==undefined?unpack(m.hive):m.p.map(fl),X=fl(m.p[0]),Y=fl(m.p[1]),Z=fl(m.p[2]);let bd=36;for(let y=Y-5;y<=Y+3;y++)for(let z=Z-5;z<=Z+5;z++)for(let x=X-5;x<=X+5;x++){const b=get(x,y,z);if(b===AIR||!isBloom(b,metaAt(x,y,z)))continue;const d=(x-X)**2+(y-Y)**2+(z-Z)**2+Math.random()*4;if(d<bd&&Math.hypot(x-h[0],z-h[2])<22){bd=d;m.fl=[x,y,z];m.far1=0}}}
  // pollen falls on plants below
  if(m.dust&&m.crops>0&&ri(30)===0){const x=fl(m.p[0]),z=fl(m.p[2]);for(let i=1;i<3;i++){const y=fl(m.p[1])-i,b=get(x,y,z),q=metaAt(x,y,z);if((b===WHEAT||b===CARROTS||b===POTATOES||b===PUMPKIN_STEM||b===MELON_STEM)&&(q&15)<7||b===BEETROOTS&&q<3||b===BERRY&&q<3){setBlock(x,y,z,b,q+1,0);m.crops--;for(let j=0;j<8;j++)part('happy',x+Math.random(),y+Math.random(),z+Math.random(),0,.01,0,14);break}}}
  if(!m.dir||--m.dirT<=0){m.dirT=20+ri(50);m.dir=anyWay(.4);if(m.hive!==undefined){const h=unpack(m.hive);if(Math.hypot(h[0]-m.p[0],h[2]-m.p[2])>16)m.dir=wayTo(m,h)}const g=m.p[1]-topAt(fl(m.p[0]),fl(m.p[2]));if(g>6)m.dir[1]=-.4;else if(g<1.5)m.dir[1]=.3}
  if(flyTo(m,m.dir,.09))m.dir=null}
// two that are in love find each other; returns the partner while they are on their way
const pairOk=(a,b)=>a.k===b.k&&a.k!=='mule'||a.k==='horse'&&b.k==='donkey'||a.k==='donkey'&&b.k==='horse';
function courtship(m){m.love--;if(m.love%10===0)loveAt(m,1);let o=null,bd=9;for(const q of mobs)if(q!==m&&pairOk(m,q)&&q.love>0&&!q.dead){const d=dist3(q.p,m.p);if(d<bd){bd=d;o=q}}if(!o)return null;if(bd<m.w+o.w+.8){if((m.mt=(m.mt||0)+1)>40){birth(m,o);return null}}return o}
const loveAt=(m,n)=>{for(let i=0;i<n;i++)part('heart',m.p[0]+rr(-m.w,m.w)*2,m.p[1]+.5+Math.random()*m.h,m.p[2]+rr(-m.w,m.w)*2,0,.1,0,16)};
function birth(m,o){m.love=o.love=0;m.mt=0;m.cd=o.cd=6000;const k=m.k===o.k?m.k:'mule',b=spawnMob(k,...m.p,{age:-24000,col:m.k==='sheep'?mixDye(m.col,o.col):Math.random()<.5?m.col:o.col});
  if(b){if(m.owner){b.owner=1;b.hp=maxHp(b)}if(isHorse(b)){const mix=(f,lo,hi)=>clamp(((m[f]||lo)+(o[f]||lo)+rr(lo,hi))/3,lo,hi);b.mhp=Math.round(mix('mhp',15,30));b.hp=b.mhp;if(k!=='donkey'){b.spd=mix('spd',.1125,.3375);b.jmp=mix('jmp',.4,1)}b.mk=ri(3);b.owner=0;b.temp=0}if(m.k==='bee')b.hive=m.hive}spawnXP(m.p,rint(1,7));adv('breed')}
// ---------- the night ray circles high above those who do not sleep, then dives ----------
function rayTick(m){const ok=!pl.dead&&!creative()&&DIFF>0,d=plDist(m);if(!m.an)m.an=[pos[0],pos[1]+20+ri(8),pos[2]];if(m.cat===undefined||(tickN+m.uid)%20===0)m.cat=mobs.some(q=>q.k==='cat'&&!q.dead&&dist3(q.p,pos)<16);
  if(m.dive){const a=wayTo(m,[pos[0],pos[1]+.9,pos[2]]);flyTo(m,a,.85,.14,.4);if(!ok||m.cat||m.hurtT>0||m.hitX||m.hitZ||m.hitY||m.diveT--<0)m.dive=0;else if(touching(m,.25)&&m.atk<=0){m.atk=20;hitPlayer(m,m.i.dmg[DIFF-1]);sfx('mob',m.p,.8,{k:'phantom',how:'idle'});m.dive=0}if(!m.dive)m.next=160+ri(80)}
  else{const r=m.rad||(m.rad=5+Math.random()*10),t=(m.ang=(m.ang??rr(0,6.28))+(m.cw||(m.cw=ri(2)?1:-1))*.35/r);if(ri(350)===0)m.rad=5+Math.random()*10;m.an[0]+=(pos[0]-m.an[0])*.02;m.an[2]+=(pos[2]-m.an[2])*.02;m.an[1]=Math.max(m.an[1],pos[1]+12);
    flyTo(m,wayTo(m,[m.an[0]+Math.cos(t)*r,m.an[1]+Math.sin(tickN*.02+m.uid)*2,m.an[2]+Math.sin(t)*r]),.4,.1);if(ok&&d<64&&!m.cat){if(m.next===undefined)m.next=160+ri(80);if(--m.next<=0&&canSee(m)){m.dive=1;m.diveT=100;sfx('ray',m.p,1)}}}
  if(ri(160)===0&&d<40)mobSound(m,'idle');if(tickN%3===0)part('spark',m.p[0]+rr(-.6,.6),m.p[1]+.2,m.p[2]+rr(-.6,.6),0,0,0,10,{tn:[.45,.55,.95,1],s:.05})}
const OWN={squid:squidTick,cod:fishTick,salmon:fishTick,tropical:fishTick,pufferfish:fishTick,dolphin:dolphinTick,turtle:turtleTick,bat:batTick,bee:beeTick,phantom:rayTick};
// ---------- hurt, helped, changed ----------
const fellDown=(m,d)=>{const n=Math.ceil(isHorse(m)?d*.5-3:m.k==='goat'?d-13:m.k==='fox'?d-5:d-3);if(n<=0)return;hurtMob(m,n,null,null,0);if(pl.ride===m)hurt(n,'fall')};
// dark hearts fly up from a hard blow: one for every two points
const bleed=(m,n)=>{if(n>2)for(let i=fl(n*.5);i>0;i--)part('dmgh',m.p[0]+rr(-.12,.12),m.p[1]+m.h*.5,m.p[2]+rr(-.12,.12),rr(-.1,.1),rr(.32,.48),rr(-.1,.1),20,{l:20})};
const inkCloud=m=>{for(let i=0;i<16;i++)part('smoke',m.p[0]+rr(-.3,.3),m.p[1]+rr(0,.7),m.p[2]+rr(-.3,.3),rr(-.06,.06)-m.v[0]*.3,rr(-.03,.03),rr(-.06,.06)-m.v[2]*.3,34,{tn:[.06,.06,.1,1],s:.42,g:0});sfx('plop',m.p,.5)};
// what a blow of theirs does besides
const AFTERHIT={cavespider(){if(DIFF>1)addEf('poison',DIFF===2?7:15,0)},husk(){if(DIFF>1)addEf('hunger',DIFF===2?7:14,0)}};
// one creature hit another: it turns on the one who did it
function strikeBack(m,by){if(by.dead||by.k===m.k&&!m.i.evil||kindOf(by)===kindOf(m)&&kindOf(m)==='zombie')return;if(m.k==='wolf'){if(m.owner){if(!m.tgt||m.tgt==='me')m.tgt=by}else m.prey=by;return}if(m.i.evil?!m.i.boom&&m.k!=='witch'&&m.k!=='phantom'&&m.k!=='slime':m.i.neu&&m.k!=='bee'){m.foe=by;m.hot=tickN+200;if(m.i.evil)m.tgt=null}}
// the player hit one: so do those of its kind that are close enough
const CALLS={wolf:16,bee:24,dolphin:16},wrath=m=>m.k==='bee'?400+ri(380):600;
function angered(m){const kk=kindOf(m);if(m.i.folk)folkHurt(m,m.hp<=0);if(m.i.evil||m.k==='wolf'||m.i.neu&&!(m.k==='golem'&&m.made)&&!(m.age<0)){m.tgt='me';m.foe=null;m.angry=wrath(m)}const R=CALLS[m.k]||(kk==='zombie'?35:0);if(R)for(const q of mobs)if(q!==m&&!q.dead&&!q.owner&&(m.k==='zombie'?kindOf(q)==='zombie':q.k===m.k)&&!(q.k==='bee'&&q.stung)&&Math.abs(q.p[0]-m.p[0])<R&&Math.abs(q.p[2]-m.p[2])<R&&Math.abs(q.p[1]-m.p[1])<10){q.tgt='me';q.foe=null;q.angry=wrath(q)}
  if(m.k==='bear'&&m.age<0)for(const q of mobs)if(q.k==='bear'&&!(q.age<0)&&!q.dead&&dist3(q.p,m.p)<16){q.tgt='me';q.angry=600}}
// tame wolves go for whoever attacks their owner
const petsHelp=m=>{if(m.dead||m.i.boom||m.k==='phantom')return;for(const w of mobs)if(w.k==='wolf'&&w.owner&&!w.sit&&!w.dead&&w!==m&&!w.tgt&&dist3(w.p,m.p)<20)w.tgt=m};
const TEMS={pig:1.2,cow:1.25,chicken:1,horse:1.25,donkey:1.25,mule:1.25,goat:1.25,rabbit:1,fox:.8};
// keeping away from another kind
const SCARE={puff:'cat',skeleton:'wolf'};
function scared(m,k,R,sp){if(m.run>0){if(!m.path)m.run=0;else m.run--;return true}if((tickN+m.uid)%10)return false;const q=foeOf(m,o=>o.k===k,R);if(!q||!flee(m,q.p,sp))return false;m.run=40;return true}
// whom the monsters hunt besides the player
const HUNTS={zombie:q=>q.i.folk||q.k==='golem'||q.k==='turtle'&&q.age<0,skeleton:q=>q.k==='golem'||q.k==='turtle'&&q.age<0,spider:q=>q.k==='golem'};
function bowAt(m,t){const e=mobEye(m),q=[t[0]-e[0],t[1]-e[1],t[2]-e[2]],h=Math.hypot(q[0],q[2]);q[1]+=h*.2;const l=Math.hypot(...q);shoot('arrow',[e[0]+q[0]/l*.4,e[1]-.1,e[2]+q[2]/l*.4],q,1.6,14-DIFF*4,{dmg:2+(Math.random()+Math.random()-1)*.35+DIFF*.11,by:m,nm:m.nm||m.i.n,fire:m.fire>0?100:0,slow:m.k==='stray'?1:0});sfx('bow',m.p,.8)}
function preyOn(m,ks){if(!m.foe&&ks&&(tickN+m.uid)%20===0)m.foe=foeOf(m,ks,16);const f=m.foe;if(!f)return;if(f.dead||f.rm||dist3(f.p,m.p)>26){m.foe=null;return}
  if(m.i.bow){m.look=f;if(dist3(f.p,m.p)<15&&canMobSee(m,f)){m.path=null;turnTo(m,Math.atan2(-(f.p[0]-m.p[0]),-(f.p[2]-m.p[2])),.3);if(m.atk<=0&&(m.see=(m.see||0)+1)>20){m.atk=40;m.see=0;bowAt(m,[f.p[0],f.p[1]+f.h*.33,f.p[2]])}return 0}if((tickN+m.uid)%10===0||!m.path)goTo(m,...f.p,1,4);return 1}
  return foeFight(m,1,q=>{hurtMob(q,(m.i.dmg||[2,3,4])[Math.max(0,DIFF-1)],m.p,m,.4);if(q.dead&&q.k==='villager'&&kindOf(m)==='zombie'&&Math.random()<[0,0,.5,1][DIFF])fallsIll(q)})}
// a villager killed by a zombie gets up again as one
function fallsIll(q){q.rm=q.gone=true;const z=spawnMob('zvillager',...q.p,{job:q.job||0,baby:q.age<0?1:0,nm:q.nm,keep:1,yaw:q.yaw,tr:q.tr,lvl:q.lvl,txp:q.txp,gos:q.gos},1e9);if(z)mobSound(z,'hurt')}
// long under water: a zombie becomes a water zombie, one of the desert first an ordinary one
function soaking(m,u){const s=m.sunk||0;m.sunk=u||s>600?s+1:0;if(m.sunk>=900)turnKind(m,m.k==='husk'?'zombie':'drowned')}
function turnKind(m,k){const f=m.hp/maxHp(m);m.k=k;m.i=MK[k];m.mhp=undefined;m.hp=Math.max(1,f*m.i.hp);m.path=null;m.sunk=0;sizeMob(m);mobSound(m,'hurt')}
// ---------- fights between creatures ----------
const foeOf=(m,ks,R)=>{let b=null,bd=R;for(const q of mobs)if(!q.dead&&q!==m&&ks(q)){const d=dist3(q.p,m.p);if(d<bd&&Math.abs(q.p[1]-m.p[1])<8){bd=d;b=q}}return b};
function foeFight(m,sp,hit,R=24){const f=m.foe;if(!f||f.dead||f.rm||dist3(f.p,m.p)>R){m.foe=null;m.path=null;return 1}m.look=f;const dx=f.p[0]-m.p[0],dz=f.p[2]-m.p[2],d=Math.hypot(dx,dz);if((tickN+m.uid)%8===0||!m.path)goTo(m,...f.p,sp,1);if(d<m.w+f.w+.6&&Math.abs(f.p[1]-m.p[1])<2.2&&m.atk<=0){m.atk=20;m.swing=8;hit(f)}return sp}
// ---------- animals that live with people ----------
function petStay(m,far=5){if(m.sit){m.path=null;return 0}const d=plDist(m);if(d>12&&pl.ground&&!pl.dead&&!m.lead){for(let i=0;i<10;i++){const x=fl(pos[0])+ri(7)-3,z=fl(pos[2])+ri(7)-3,y=fl(pos[1]);if(Math.abs(x-pos[0])+Math.abs(z-pos[2])>2&&standCost(x,y,z,false)===0){m.p=[x+.5,y,z+.5];m.pp=m.p.slice();m.v=[0,0,0];m.fallD=0;m.path=null;break}}}else if(d>far&&!pl.dead&&!m.lead&&(tickN%10===m.uid%10||!m.path))goTo(m,pos[0],pos[1],pos[2],1.2,2);else if(d<4&&m.path&&m.pi>0&&!m.wan)m.path=null;return null}
const shy=(m,R,sp)=>{if(pl.dead||creative()||plDist(m)>=R*(pl.sneak?.8:1))return false;if(!m.path||(tickN+m.uid)%15===0)flee(m,pos,sp);return true};
const hunt=(m,ks,R,dmg,sp)=>{if(!m.foe&&ri(80)===0)m.foe=foeOf(m,ks,R);return m.foe?foeFight(m,sp,f=>hurtMob(f,dmg,m.p,null,.3),R+6):0};
const THINK={
 horse:horseThink,donkey:horseThink,mule:horseThink,
 cat(m){if(m.age<0||m.love>0||m.panic>0)return animalThink(m);if(m.cd>0)m.cd--;if(m.owner){const r=petStay(m);if(r!==null)return r;if(TEMPT(m)&&plDist(m)<8)m.look=2;if(!m.path&&ri(160)===0){m.wan=1;wander(m,6,1)}return 1}
   if(TEMPT(m)&&plDist(m)<10&&!pl.sprint)return animalThink(m)*.6;if(plDist(m)<9&&shy(m,9,1.3))return 1.3;const h=hunt(m,q=>q.k==='rabbit',12,3,1.3);return h||animalThink(m)},
 parrot(m){if(!m.ground&&!m.sit){if(m.v[1]<0)m.v[1]*=.6}const dj=(tickN+m.uid)%20===0;if(dj){m.dance=0;for(const k of DSC.keys()){const p=unpack(k);if(Math.hypot(p[0]-m.p[0],p[1]-m.p[1],p[2]-m.p[2])<3.5)m.dance=1}}if(m.age<0||m.love>0||m.panic>0)return animalThink(m);
   if(m.owner){const r=petStay(m);if(r!==null)return r;if(!m.path&&ri(120)===0){m.wan=1;wander(m,6,1)}return 1}if(m.ground&&ri(260)===0){m.v[1]=.6;m.v[0]-=Math.sin(m.yaw)*.35;m.v[2]-=Math.cos(m.yaw)*.35}return animalThink(m)},
 fox(m){if(m.age<0||m.love>0||m.panic>0)return animalThink(m);if(m.cd>0)m.cd--;const near=!pl.dead&&!creative()&&plDist(m)<(pl.sneak?4:14);if(m.nap){if(isNight()||near||m.hurtT>0||raining()){m.nap=0}else{m.path=null;return 0}}
   if(!m.owner&&near&&!pl.sneak&&!TEMPT(m)&&shy(m,14,1.6))return 1.6;const h=hunt(m,q=>(q.k==='chicken'||q.k==='rabbit'||q.i.fish&&!q.wet)&&!(q.age<0&&q.k!=='rabbit'),16,2,1.3);if(h)return h;
   if((tickN+m.uid)%40===0){if(!m.hold)for(const e of ents)if(e.t==='item'&&!e.dead&&e.delay<=0&&dist3(e.p,m.p)<1.5){m.hold=e.s.id;m.hs={...e.s,n:1};if(--e.s.n<=0)e.dead=true;break}if(m.hold&&IT[bs(m.hold)]&&IT[bs(m.hold)].food&&ri(12)===0){m.hold=0;m.hs=undefined;sfx('eat',m.p,.4)}const x=fl(m.p[0]),y=fl(m.p[1]),z=fl(m.p[2]);for(const[a,b]of[[0,0],...F4])if(get(x+a,y,z+b)===BERRY&&(metaAt(x+a,y,z+b)&3)>1){setBlock(x+a,y,z+b,BERRY,1);if(!m.hold)m.hold=BERRIES;sfx('pop2',m.p,.5);break}}
   if(!isNight()&&!near&&m.ground&&ri(400)===0&&!skyOpen(...mobEye(m)))m.nap=1;return animalThink(m)},
 goat(m){if(m.age<0||m.love>0)return animalThink(m);if(m.ram>0){const d=[m.rd[0],m.rd[1]];if(m.ram>200){m.ram--;m.path=null;turnTo(m,Math.atan2(-d[0],-d[1]),.3);return 0}m.ram-=4;m.path=null;const v=m.v;v[0]+=d[0]*.09;v[2]+=d[1]*.09;turnTo(m,Math.atan2(-d[0],-d[1]),.5);let bang=null;if(!pl.dead&&touching(m,.2))bang='me';else for(const q of mobs)if(q!==m&&!q.dead&&q.k!=='goat'&&Math.abs(q.p[0]-m.p[0])<q.w+m.w+.2&&Math.abs(q.p[2]-m.p[2])<q.w+m.w+.2&&Math.abs(q.p[1]-m.p[1])<1.4){bang=q;break}
     if(bang){if(bang==='me'){if(hurt(2,'mob',m.p,{by:m.i.n})===true)knock(d[0]*1.3,d[1]*1.3,.5)}else{hurtMob(bang,2,m.p,null,0);bang.v[0]+=d[0]*1.2;bang.v[2]+=d[1]*1.2;bang.v[1]+=.4}sfx('ram',m.p);m.ram=0}else if(m.hitX||m.hitZ){sfx('ram',m.p,.7);m.ram=0}if(!floorNear(m,d[0],d[1]))m.ram=0;if(m.ram<=0){m.ram=0;m.ramT=600+ri(5400)}return -1}
   if(--m.ramT<=0&&m.ground&&!m.lead){m.ramT=100;const L=mobs.filter(q=>!q.dead&&q.k!=='goat'&&q.p&&dist3(q.p,m.p)>3&&dist3(q.p,m.p)<7&&Math.abs(q.p[1]-m.p[1])<1);const t=!pl.dead&&!creative()&&plDist(m)>3&&plDist(m)<7&&Math.abs(pos[1]-m.p[1])<1&&Math.hypot(vel[0],vel[2])<.05?pos:L.length?L[ri(L.length)].p:null;if(t&&seeThrough(mobEye(m),[t[0],t[1]+.8,t[2]])){const dx=t[0]-m.p[0],dz=t[2]-m.p[2],l=Math.hypot(dx,dz);m.rd=[dx/l,dz/l];m.ram=220;mobSound(m,'hurt');return 0}}
   if(m.ground&&m.path&&ri(300)===0){m.v[1]=.9;m.v[0]-=Math.sin(m.yaw)*.35;m.v[2]-=Math.cos(m.yaw)*.35}return animalThink(m)},
 bear(m){if(m.up>0&&m.atk<12)m.up--;if(m.angry>0&&--m.angry===0)m.tgt=null;if(m.age<0||m.love>0)return animalThink(m);if((tickN+m.uid)%20===0&&!pl.dead&&!creative()&&DIFF&&m.tgt!=='me'){const c=mobs.find(q=>q.k==='bear'&&q.age<0&&!q.dead&&dist3(q.p,m.p)<12);if(c&&dist3(c.p,pos)<8){m.tgt='me';m.angry=600}}
   if(m.tgt==='me'){const a=m.atk,r=chase(m,1.25);if(m.atk>a)m.up=8;return r}const h=hunt(m,q=>q.k==='fox',16,6,1.2);return h||animalThink(m)},
 snowman(m){const x=fl(m.p[0]),y=fl(m.p[1]+.01),z=fl(m.p[2]),b=biomeAt(x,z).k;if((b==='desert'||b==='savanna'||b==='badlands')&&tickN%10===0||m.wet&&tickN%10===0||raining()&&rainsAt(...m.p)&&skyOpen(...mobEye(m))&&tickN%10===0)hurtMob(m,1,null,null,0,{fire:1});
   if(m.ground&&tickN%4===0&&get(x,y,z)===AIR&&stays(x,y,z,SNOWLAYER,0))setBlock(x,y,z,SNOWLAYER,0,1);if((tickN+m.uid)%10===0)m.foe=foeOf(m,q=>q.i.evil&&canMobSee(m,q),10);
   if(m.foe&&!m.foe.dead){const f=m.foe;m.look=f;m.path=null;turnTo(m,Math.atan2(-(f.p[0]-m.p[0]),-(f.p[2]-m.p[2])),.3);if(m.atk<=0){m.atk=20;const e=mobEye(m),q=[f.p[0]-e[0],f.p[1]+f.h*.7-e[1],f.p[2]-e[2]];q[1]+=Math.hypot(q[0],q[2])*.2;shoot('snowball',e,q,1.6,12,{by:m});sfx('throw',m.p,.6)}return 0}if(!m.path&&ri(120)===0&&plDist(m)<48)wander(m,8,1);return 1},
 golem(m){if(m.gift>0){m.gift--;m.path=null;return 0}if(m.angry>0&&--m.angry===0)m.tgt=null;const hit=f=>{const n=7.5+ri(15);m.swing=8;if(f==='me'){const w=pl.hp;if(hitPlayer(m,n*[.5,1,1.5][DIFF-1]||0)===true&&pl.hp<w)knock(0,0,.9)}else{hurtMob(f,n,m.p,null,.2,{force:1});f.v[1]+=.4}sfx('ram',m.p,.9)};
   if(m.tgt==='me'&&!m.made&&!pl.dead&&!creative()&&DIFF){const d=plDist(m);if(d>32)m.tgt=null;else{m.look=1;if((tickN+m.uid)%8===0||!m.path)goTo(m,pos[0],pos[1],pos[2],1,1);if(d<2.4&&m.atk<=0){m.atk=20;hit('me')}return 1}}
   if(!m.made&&!m.tgt&&(tickN+m.uid)%20===0&&DIFF&&!gone()&&plDist(m)<12&&hated(m)){m.tgt='me';m.angry=600}if(!m.foe&&(tickN+m.uid)%10===0)m.foe=foeOf(m,q=>q.i.evil&&!q.i.boom&&!(q.k==='slime'&&q.size<2)&&q.k!=='phantom',16);if(m.foe)return foeFight(m,1,hit);
   if(!isNight()&&ri(8000)===0){const c=foeOf(m,q=>q.k==='villager',6);if(c){m.gift=400;m.look=c;m.path=null;return 0}}if(!m.path&&ri(140)===0&&plDist(m)<64)wander(m,m.home?10:8,.6);return .6},
 witch:witchThink,drowned:drownedThink,villager:folkThink,trader:folkThink,zvillager:m=>{if(m.heal>0)curing(m);return evilThink(m)}};
// a zombie of the village gets well: weakness, then a golden apple, then some minutes; bars and beds near by help
function curing(m){let k=1;if(ri(100)===0){const[x,y,z]=m.p.map(fl);let n=0;for(let a=x-4;a<x+4&&n<14;a++)for(let b=y-4;b<y+4&&n<14;b++)for(let c=z-4;c<z+4&&n<14;c++){const q=get(a,b,c);if(q===IRONBARS||q===BED2){n++;if(Math.random()<.3)k++}}}
  if(tickN%4===0)swirl(m.p,m.w,m.h,'#c0392b');if((m.heal-=k)>0)return;m.rm=m.gone=true;const v=spawnMob('villager',...m.p,{job:m.job||0,age:m.baby?-24000:0,nm:m.nm,keep:1,yaw:m.yaw,tr:m.tr,lvl:m.lvl,txp:m.txp,gos:m.gos},1e9);if(v){heard(v,0,20,20);heard(v,1,25,25);sfx('level',m.p,.5);loveAt(v,7);if(plDist(v)<64)adv('cure')}}
const canMobSee=(a,b)=>seeThrough(mobEye(a),[b.p[0],b.p[1]+b.h*.7,b.p[2]]);
// ---------- horses: wild ones throw you off until they trust you ----------
function horseThink(m){if(m.pack&&pl.ride!==m&&!m.owner&&(tickN+m.uid)%10===0){const t=mobs.find(q=>q.k==='trader'&&q.pack===m.pack&&!q.dead);if(t&&dist3(t.p,m.p)>4)goTo(m,...t.p,1.2,2)}if(m.eatT>0)m.eatT--;if(m.rear>0)m.rear--;if(pl.ride===m){m.path=m.owner&&m.sad?null:m.path;if(!m.owner){if(!m.path||ri(30)===0)wander(m,8,1.2);if(ri(50)===0){if(ri(100)<(m.temp||0)){m.owner=1;loveAt(m,7);adv('tame');say(jo(m.i.n,'이','가')+' 마음을 열었어요')}else{m.temp=Math.min(100,(m.temp||0)+5);m.rear=14;mobSound(m,'hurt');dismount();smokeAt(m.p[0],m.p[1]+1.2,m.p[2],6,.4)}}return 1.4*(m.spd||.2)/m.i.s}return m.sad?0:animalThink(m)*(m.spd||.2)/m.i.s}
  if(m.owner&&m.hp<maxHp(m)&&ri(900)===0)m.hp=Math.min(maxHp(m),m.hp+1);if(m.ground&&!m.path&&ri(300)===0&&get(fl(m.p[0]),fl(m.p[1])-1,fl(m.p[2]))===GRASS)m.eatT=50;if(ri(1200)===0&&plDist(m)<20){m.rear=14;mobSound(m,'idle')}return animalThink(m)*(m.eatT>0?0:1)*(m.spd||.2)/m.i.s*.9}
// the rider's keys; returns [fx,fz,speed] or null when the animal has its own way
function steered(m){if(pl.ride!==m||pl.dead)return null;if(isHorse(m)&&m.owner&&m.sad||m.k==='pig'&&m.sad&&(held(0)&&held(0).id===CARROD||held(1)&&held(1).id===CARROD)){m.yaw=yaw;let f=inp.f>0?inp.f:inp.f*.25,s=inp.s*.5;if(m.k==='pig'){f=1;s=0;if(m.boost>0)m.boost--}
    if(isHorse(m)&&m.ground&&!m.wet){if(inp.jump)m.jc=(m.jc||0)+1;else if(m.jc){const n=m.jc,q=n<10?n*.1:.8+2/(n-9)*.1,k=q>=.9?1:.4+.4*q/.9;m.jc=0;m.v[1]=(m.jmp||.5)*k;if(inp.f>0){m.v[0]-=Math.sin(yaw)*.4*k;m.v[2]-=Math.cos(yaw)*.4*k}m.ground=false;m.rear=10;sfx('mob',m.p,.3,{k:m.i.snd,how:'idle'})}}else if(!inp.jump)m.jc=0;
    const l=Math.max(1,Math.hypot(f,s)),X=-Math.sin(yaw)*f+Math.cos(yaw)*s,Z=-Math.cos(yaw)*f-Math.sin(yaw)*s;m.look=0;if(m.ground&&Math.hypot(m.v[0],m.v[2])>.08&&tickN%(Math.hypot(m.v[0],m.v[2])>.25?5:7)===0)sfx('gallop',m.p,.35);
    const v=m.k==='pig'?.05625*(1+(m.boost>0?1.15*Math.sin(m.boost/(m.boostN||140)*Math.PI):0)):(m.spd||.2);return[X/l,Z/l,Math.sqrt(v*.98),v*.098]}return null}
// how full the bar for the jump is
const jumpBar=()=>{const m=pl.ride,n=m&&m.jc||0;return n<=0?0:n<10?n*.1:.8+2/(n-9)*.1};
function mountMob(m){if(pl.ride)return false;pl.ride=m;pl.sprint=false;pl.fly=false;vel.fill(0);m.path=null;m.sit=false;m.jc=0;yaw=m.yaw;say('웅크리기로 내릴 수 있어요');if(isHorse(m))adv('ride');return true}
// ---------- witches throw what hurts and drink what helps ----------
const DRINKS={breath:13,fireres:17,heal:8,speed:2};
function witchThink(m){const r=evilThink(m,true);if(m.drinkT>0){if(--m.drinkT%4===0)sfx('drink',m.p,.4);if(m.drinkT===0)potMob(m,m.dk,1);m.path=null;return .5}
  const d=plDist(m),fx=m.fx||{},p=Math.random();let k=null;if(m.wet&&p<.15&&!fx.breath)k='breath';else if(m.fire>0&&p<.15&&!fx.fireres)k='fireres';else if(m.hp<m.i.hp&&p<.05)k='heal';else if(m.tgt==='me'&&d>11&&p<.5&&!fx.speed)k='speed';if(k){m.dk=DRINKS[k];m.drinkT=32;return .5}
  if(m.tgt!=='me'){if(!m.path&&ri(120)===0&&d<48)wander(m,8,1);return r}m.look=1;if(d<=10&&canSee(m)){m.path=null;turnTo(m,Math.atan2(-(pos[0]-m.p[0]),-(pos[2]-m.p[2])),.3);if(m.atk<=0){m.atk=60;m.swing=8;const e=mobEye(m),q=[pos[0]+vel[0]-e[0],pos[1]+pl.eye-1.1-m.p[1],pos[2]+vel[2]-e[2]],h=Math.hypot(q[0],q[2]);q[1]+=h*.2;const v=h>=8&&!pl.ef.slow?27:pl.hp>=8&&!pl.ef.poison?10:h<=3&&!pl.ef.weak&&Math.random()<.25?25:30;shoot('potion',[e[0],e[1]-.1,e[2]],q,.75,8,{by:m,k:v});sfx('throw',m.p,.7)}return 0}return chase(m,1)}
const WLOOT=[GLOWDUST,SUGAR,REDSTONE,SPIDEREYE,BOTTLE,GUNPOWDER,STICK,STICK];
// ---------- those who live under water come up at night ----------
function drownedThink(m){const r=evilThink(m,m.wet);if(m.wet){const deep=surf(fl(m.p[0]),fl(m.p[1]+m.h+.2),fl(m.p[2]),false)>0;if(m.tgt==='me'&&pl.water>0){const a=wayTo(m,[pos[0],pos[1]+.6,pos[2]]);for(let i=0;i<3;i++)m.v[i]+=a[i]*(i===1?.03:.014);turnTo(m,Math.atan2(-a[0],-a[2]),.3);chase(m,1);m.path=null;return -1}if(m.tgt==='me'||m.path){if(deep||m.hitX||m.hitZ)m.v[1]+=.03;return r}if(ri(60)===0)m.dir=anyWay(.2);if(m.dir){m.v[0]+=m.dir[0]*.006;m.v[2]+=m.dir[2]*.006;turnTo(m,Math.atan2(-m.dir[0],-m.dir[2]),.1)}return -1}
  if(!isNight()&&m.tgt!=='me'&&!m.dry1&&ri(20)===0)for(let i=0;i<12;i++){const x=fl(m.p[0]+rr(-12,12)),z=fl(m.p[2]+rr(-12,12)),y=fl(m.p[1]);for(let q=1;q>-4;q--)if(WLOG[get(x,y+q,z)]){if(goTo(m,x,y+q,z,1,1))m.dry1=60;break}if(m.dry1)break}if(m.dry1>0)m.dry1--;return r}
// ---------- leads ----------
const isFence=b=>b!==AIR&&!!B[b]&&B[b].sh==='fence',leadOk=m=>!m.i.evil&&!m.i.folk&&!m.i.fish&&m.k!=='bat'&&m.k!=='turtle';
const leadEnd=(m,al=1)=>m.lead==='me'?[lerp(ppos[0],pos[0],al)+Math.cos(yaw)*.3,lerp(ppos[1],pos[1],al)+pl.eye*.62,lerp(ppos[2],pos[2],al)-Math.sin(yaw)*.3]:[m.lead[0]+.5,m.lead[1]+.62,m.lead[2]+.5];
function leadTick(m){if(m.lead!=='me'&&!loaded(m.lead[0],m.lead[2]))return;const q=leadEnd(m),d=Math.hypot(q[0]-m.p[0],q[1]-m.p[1]-m.h*.5,q[2]-m.p[2]);if(d>12||m.lead==='me'&&pl.dead||m.lead!=='me'&&!isFence(get(...m.lead))){m.lead=null;spawnItem(mk(LEAD),[m.p[0],m.p[1]+.4,m.p[2]]);sfx('pop',m.p,.5);return}
  if(d>6){for(const i of[0,1,2]){const e=(q[i]-m.p[i])/d;m.v[i]+=Math.sign(e)*e*e*.4*(i===1?.6:1)}m.fallD=0}else if(d>3&&(tickN+m.uid)%10===0&&!(m.panic>0))goTo(m,...q,1,2)}
// all animals on my leads are tied to this post; with none, those tied here come along again
function tieHere(x,y,z){let n=0;for(const m of mobs)if(m.lead==='me'&&!m.dead&&dist3(m.p,[x+.5,y,z+.5])<10){m.lead=[x,y,z];n++}if(!n&&!pl.sneak)for(const m of mobs)if(m.lead&&m.lead!=='me'&&!m.dead&&m.lead[0]===x&&m.lead[1]===y&&m.lead[2]===z){m.lead='me';n++}if(!n)return false;sfx('place',[x+.5,y+.5,z+.5],.6,{b:WOOL});worldTouched=true;return true}
// ---------- made by hand: a carved pumpkin on two blocks of snow, or on a cross of iron ----------
function buildUp(x,y,z){const is=(a,b,c,id,m)=>get(a,b,c)===id&&(m===undefined||metaAt(a,b,c)===m),wake=(L,k,Y)=>{for(const[a,b,c]of L){burst(get(a,b,c),metaAt(a,b,c),a,b,c);setBlock(a,b,c,AIR,0,2)}const m=spawnMob(k,x+.5,Y+.05,z+.5,{keep:1,made:1,yaw:yaw+Math.PI},1e8);if(m)mobSound(m,'idle');adv(k)};
  if(is(x,y-1,z,SNOWBLOCK)&&is(x,y-2,z,SNOWBLOCK))return wake([[x,y,z],[x,y-1,z],[x,y-2,z]],'snowman',y-2);
  for(const[a,c]of[[1,0],[0,1]]){const C=[[0,-1],[0,-2],[1,-1],[-1,-1]].map(([s,v])=>[x+a*s,y+v,z+c*s]);if(C.every(q=>is(...q,MINERAL,1))&&[[1,0],[-1,0],[1,-2],[-1,-2]].every(([s,v])=>get(x+a*s,y+v,z+c*s)===AIR))return wake([[x,y,z],...C],'golem',y-2)}}
// ---------- the right button on a creature; undefined: nothing special ----------
const TEMPER={[SUGAR]:[1,3],[WHEATI]:[2,3],[APPLE]:[3,3],[GCARROT]:[4,5],[GAPPLE]:[10,10],[HAY]:[20,0]};
function useMobMore(m,h,s,id,c){const baby=m.age<0,fed=()=>{useUp(h);sfx('eat',m.p,.6)};
  if(m.i.folk&&id!==NAMETAG&&bs(id)!==SPAWNEGG)return askFolk(m)||undefined;
  if(id===NAMETAG&&s.nm){m.nm=s.nm;useUp(h);sfx('page',m.p,.5);return true}
  if(bs(id)===SPAWNEGG&&FR[vr(id)]===m.k&&(m.i.food&&!m.i.fish||kindOf(m)==='zombie')){const b=spawnMob(m.k,...m.p,kindOf(m)==='zombie'?{baby:1,nm:s.nm}:{age:-24000,col:m.col,nm:s.nm,owner:m.k==='wolf'||m.i.pet?m.owner:0});if(b)useUp(h);return true}
  if(m.lead==='me'&&!(id&&(m.i.food||[]).includes(id))){m.lead=null;if(!creative())spawnItem(mk(LEAD),[m.p[0],m.p[1]+.4,m.p[2]]);sfx('pop',m.p,.5);return true}if(id===LEAD&&leadOk(m)&&!m.lead){m.lead='me';useUp(h);sfx('place',m.p,.5,{b:WOOL});return true}
  if(m.i.fish&&id===WBUCKET){m.rm=m.dead=m.gone=true;sfx('fill',m.p);turnInto(h,FBUCKET+1000*FISHK.indexOf(m.k),m.nm?{nm:m.nm}:0);adv('fishb');return true}
  if(m.k==='goat'&&id===BUCKET&&!baby){sfx('milk',m.p);turnInto(h,MILK);return true}
  if(m.k==='snowman'&&id===SHEARS&&!m.bare){m.bare=1;spawnItem(mk(PUMPKIN+1000),[m.p[0],m.p[1]+1.7,m.p[2]]);sfx('shear',m.p);wearHand(h);return true}
  if(m.k==='zvillager'&&id===GAPPLE){if(!m.fx||!m.fx.weak||m.heal>0)return false;useUp(h);m.heal=3600+ri(2401);delete m.fx.weak;m.fx.strength=[m.heal,Math.max(0,DIFF-1)];sfx('fizz',m.p,.8);mobSound(m,'hurt');return true}
  if(m.k==='golem'&&id===IRON){if(m.hp>=100||m.tgt==='me')return false;m.hp=Math.min(100,m.hp+25);useUp(h);sfx('anvil',m.p,.35);return true}
  if(isHorse(m)){const t=TEMPER[id];if(!baby&&pl.sneak&&m.owner&&h===0){openUI('horse',{mob:m});return true}
    if(id===SADDLE&&m.owner&&!m.sad&&!baby){m.sad=1;m.sn=s.nm;useUp(h);sfx('equip',m.p);return true}if(bs(id)===HARMOR&&m.k==='horse'&&m.owner&&!m.ha&&!baby){m.ha=vr(id)+1;m.hn=s.nm;useUp(h);sfx('equip',m.p);return true}if(id===CHEST&&m.k!=='horse'&&m.owner&&!m.s&&!baby){m.s=new Array(15).fill(null);useUp(h);sfx('equip',m.p);return true}
    if(t){let ok=false;if(m.hp<maxHp(m)){m.hp=Math.min(maxHp(m),m.hp+t[0]);ok=true}if(!m.owner&&t[1]&&(m.temp||0)<100){m.temp=Math.min(100,(m.temp||0)+t[1]);ok=true}if(baby){m.age=Math.min(-1,m.age+({[WHEATI]:400,[SUGAR]:600,[HAY]:3600,[GAPPLE]:4800}[id]||1200));ok=true}if(m.owner&&(id===GCARROT||id===GAPPLE)&&m.cd<=0&&!m.love&&!baby&&m.k!=='mule'){m.love=600;loveAt(m,7);ok=true}if(ok){m.eatT=20;part('happy',c[0],c[1]+.6,c[2],0,.03,0,14);fed();return true}}
    if(h!==0||baby||t)return false;if(id&&!m.owner){m.rear=14;mobSound(m,'hurt');return true}return mountMob(m)}
  if(m.k==='pig'){if(id===SADDLE&&!m.sad&&!baby){m.sad=1;m.sn=s.nm;useUp(h);sfx('equip',m.p);return true}if(m.sad&&h===0&&!pl.sneak&&!m.i.food.includes(id))return mountMob(m)}
  if(m.i.pet){if(!m.owner){const w=m.k==='cat'?m.i.food:SEEDL;if(m.k==='parrot'&&id===COOKIE){useUp(h);hurtMob(m,99,null,null,0);return true}if(!w.includes(id))return false;fed();if(ri(m.k==='cat'?3:10)===0){m.owner=1;m.sit=true;m.path=null;loveAt(m,7);adv('tame');if(m.k==='cat')adv('cat')}else smokeAt(c[0],c[1]+.3,c[2],7,.3);return true}
    if(m.k==='cat'&&m.i.food.includes(id)&&m.hp<m.i.hp){m.hp=Math.min(m.i.hp,m.hp+IT[id].food);loveAt(m,3);fed();return true}if(!(m.i.food||[]).includes(id)&&h===0){m.sit=!m.sit;m.path=null;return true}}}
// throws the saddle, the armour and the bags when it dies
function gearLoot(m){const at=[m.p[0],m.p[1]+.5,m.p[2]];if(m.sad)spawnItem(bear(mk(SADDLE),m.sn),at);if(m.ha)spawnItem(bear(mk(HARMOR+1000*(m.ha-1)),m.hn),at);if(m.s){spawnItem(mk(CHEST),at);for(const q of m.s)if(q)spawnItem(q,at)}if(m.hold)spawnItem(m.hs||mk(m.hold),at);if(m.lead)spawnItem(mk(LEAD),at);if(pl.ride===m)dismount();if(ui.mob===m)closeUI()}
