// ---------- People: a trade, a bed, a day plan, and what they buy and sell ----------
const JOBN=['','농부','정육점 주인','무기 대장장이','갑옷 제작자','석공','성직자','화살 제작자','어부','가죽 세공사','사서','지도 제작자','도구 대장장이','양치기','한가한 사람'],LVN=['','초보','견습','숙련','전문가','달인'],LVX=[0,0,10,70,150,250];
const WORKB={[COMPOSTER]:1,[SMOKER]:2,[SMOKER_ON]:2,[GRINDSTONE]:3,[BLAST]:4,[BLAST_ON]:4,[CUTTER]:5,[BREWER]:6,[FLETCH]:7,[BARREL]:8,[CAULDRON]:9,[LECTERN]:10,[CARTO]:11,[SMITH]:12,[LOOM]:13};
const POI=new Uint8Array(NB);for(const b in WORKB)POI[b]=1;POI[BED2]=POI[BELL]=1;
const XPB=571;reg(XPB,'경험의 병','xpb');
const isFolk=m=>m.k==='villager',eq3=(a,b)=>!!a&&!!b&&a[0]===b[0]&&a[1]===b[1]&&a[2]===b[2];
// ---- offers: a (and b) are wanted, r is given; x uses before the next work, p points for the trader, m how strongly the price moves
const E1=n=>({id:EMERALD,n}),buys=(id,n,x,p)=>()=>({a:{id,n},r:E1(1),x,p,m:.05}),sells=(id,n,e,x,p,m=.05)=>()=>({a:E1(e),r:{id,n},x,p,m}),turns=(id,n,out,k,x,p)=>()=>({a:E1(1),b:{id,n},r:{id:out,n:k},x,p,m:.05}),oneOf=(...L)=>()=>L[ri(L.length)](),
  magic=(id,e,p)=>()=>{const lv=5+ri(15);return{a:E1(Math.min(64,e+lv)),r:{id,n:1,e:rollEnch(id,lv,Math.random)||undefined},x:3,p,m:.2}},
  tome=p=>()=>{const L=Object.keys(ENCH),k=L[ri(L.length)],l=1+ri(ENCH[k][1]);let e=2+ri(5+l*10)+3*l;if(ENCH[k][7])e*=2;return{a:E1(Math.min(64,e)),b:{id:BOOK,n:1},r:{id:EBOOK,n:1,e:{[k]:l}},x:12,p,m:.2}},
  tinted=(b,n,...c)=>c.map(v=>buys(b+1000*v,n,16,b===WOOL?2:10)),allCol=(id,n,e,x,p)=>()=>sells(id+1000*ri(16),n,e,x,p)();
const ARM=(b,j)=>b+j,TRADES={
  1:[[buys(WHEATI,20,16,2),buys(POTATO,26,16,2),buys(CARROT,22,16,2),buys(BEETROOT,15,16,2),sells(BREAD,6,1,16,1)],[buys(PUMPKIN,6,12,10),sells(PIE,4,1,12,5),sells(APPLE,4,1,16,5)],[sells(COOKIE,18,3,12,10),buys(MELON,4,12,20)],[sells(CAKE,1,1,12,15)],[sells(GCARROT,3,3,12,30),sells(GMELON,3,4,12,30)]],
  2:[[buys(CHICK,14,16,2),buys(RAWMEAT,7,16,2),buys(RABBIT,4,16,2),sells(RSTEW,1,1,12,1)],[buys(COAL,15,16,2),sells(COOKED,5,1,16,5),sells(CCHICK,8,1,16,5)],[buys(MUTTON,7,16,20),buys(BEEF,10,16,20)],[buys(KELPB,10,12,30)],[buys(BERRIES,10,12,30)]],
  3:[[buys(COAL,15,16,2),sells(IAXE,1,3,12,1,.2),magic(ISWORD,2,1)],[buys(IRON,4,12,10),sells(BELL,1,36,12,5,.2)],[buys(FLINT,24,12,20)],[buys(DIAMOND,1,12,30),magic(DAXE,12,15)],[magic(DSWORD,8,30)]],
  4:[[buys(COAL,15,16,2),sells(ARMOR0+4,1,5,12,1,.2),sells(ARMOR0+5,1,9,12,1,.2),sells(ARMOR0+6,1,7,12,1,.2),sells(ARMOR0+7,1,4,12,1,.2)],[buys(IRON,4,12,10),sells(BELL,1,36,12,5,.2)],[buys(LBUCKET,1,12,20),buys(DIAMOND,1,12,20),sells(SHIELD,1,5,12,10,.2)],[magic(ARMOR0+10,14,15),magic(ARMOR0+11,8,15)],[magic(ARMOR0+8,8,30),magic(ARMOR0+9,16,30)]],
  5:[[buys(CLAYBALL,10,16,2),sells(BRICKI,10,1,16,1)],[buys(STONE,20,16,10),sells(STONEV+6000,4,1,16,5)],[buys(GRANITE,16,16,20),buys(ANDESITE,16,16,20),buys(DIORITE,16,16,20),sells(STONEV+27000,4,1,16,10),sells(STONEV,4,1,16,10),sells(STONEV+1000,4,1,16,10),sells(STONEV+2000,4,1,16,10)],[buys(QUARTZ,12,12,30),allCol(TERRA_D,1,1,12,15),allCol(GLAZED,1,1,12,15)],[sells(QUARTZB,1,1,12,30),sells(QUARTZB+2000,1,1,12,30)]],
  6:[[buys(ROTTEN,32,16,2),sells(REDSTONE,2,1,12,1)],[buys(GOLD,3,12,10),sells(LAPIS,1,1,12,5)],[buys(RFOOT,2,12,20),sells(GLOWSTONE,1,4,12,10)],[buys(SCUTE,4,12,30),buys(BOTTLE,9,12,30)],[sells(XPB,1,3,12,30)]],
  7:[[buys(STICK,32,16,2),sells(ARROW,16,1,12,1),turns(GRAVEL,10,FLINT,10,12,1)],[buys(FLINT,26,12,10),sells(BOW,1,2,12,5)],[buys(STRING,14,16,20)],[buys(FEATHER,24,16,30),magic(BOW,2,15)],[buys(HOOK,8,12,30)]],
  8:[[buys(STRING,20,16,2),buys(COAL,10,16,2),turns(COD,6,CCOD,6,16,1),sells(FBUCKET,1,3,16,1)],[buys(COD,15,16,10),turns(SALMON,6,CSALMON,6,16,5),sells(CAMPFIRE,1,2,12,5)],[buys(SALMON,13,16,20),magic(ROD,3,10)],[buys(TROPICAL,6,12,30)],[buys(PUFFER,4,12,30),buys(BOAT,1,12,30)]],
  9:[[buys(LEATHER,6,16,2),sells(ARMOR0+2,1,3,12,1,.2),sells(ARMOR0+1,1,7,12,1,.2)],[buys(FLINT,26,12,10),sells(ARMOR0,1,5,12,5,.2),sells(ARMOR0+3,1,4,12,5,.2)],[buys(HIDE,9,12,20),sells(ARMOR0+1,1,7,12,1,.2)],[buys(SCUTE,4,12,30),sells(HARMOR,1,6,12,15,.2)],[sells(SADDLE,1,6,12,30,.2),sells(ARMOR0,1,5,12,30,.2)]],
  10:[[buys(PAPER,24,16,2),tome(1),sells(BOOKSHELF,1,9,12,1)],[buys(BOOK,4,12,10),tome(5),sells(LANTERN,1,1,12,5)],[buys(INK,5,12,20),tome(10),sells(GLASS,4,1,12,10)],[tome(15),sells(CLOCK,1,5,12,15),sells(COMPASS,1,4,12,15)],[sells(NAMETAG,1,20,12,30)]],
  11:[[buys(PAPER,24,16,2),sells(COMPASS,1,4,12,1)],[buys(PANE,11,16,10)],[buys(COMPASS,1,12,20)],[sells(FRAME,1,7,12,15)],[sells(SPYGLASS,1,8,12,30)]],
  12:[[buys(COAL,15,16,2),sells(SAXE,1,1,12,1,.2),sells(SSHOV,1,1,12,1,.2),sells(SPICK,1,1,12,1,.2),sells(SHOE,1,1,12,1,.2)],[buys(IRON,4,12,10),sells(BELL,1,36,12,5,.2)],[buys(FLINT,30,12,20),magic(IAXE,1,10),magic(ISHOV,2,10),magic(IPICK,3,10),sells(DHOE,1,4,3,10,.2)],[buys(DIAMOND,1,12,30),magic(DAXE,12,15),magic(DSHOV,5,15)],[magic(DPICK,13,30)]],
  13:[[...tinted(WOOL,18,0,12,15,7),sells(SHEARS,1,2,12,1)],[...tinted(DYE,12,0,7,15,3,5),allCol(WOOL,1,1,16,5),allCol(CARPET,4,1,16,5)],[...tinted(DYE,12,4,8,1,14,6),allCol(BED2,1,3,12,10)],[...tinted(DYE,12,12,10,11,13,2,9)],[allCol(CANDLE,2,1,12,30)]]};
// the traveller: five common things and a rare one
const WARES=[[SLIMEBALL,1,4,5],[GLOWSTONE,1,2,5],[FERN,1,1,12],[SUGARCANE,1,1,8],[PUMPKIN,1,1,4],[KELP,1,3,12],[CACTUS,1,3,8],[FLOWER_Y,1,1,12],[FLOWER_R,1,1,12],[SEEDS,1,1,12],[PUMPSEEDS,1,1,12],[MELONSEEDS,1,1,12],[BEETSEEDS,1,1,12],[VINE,1,1,12],[MUSH_B,1,1,12],[MUSH_R,1,1,12],[LILYPAD,2,1,5],[SAND,8,1,8],[RED_SAND,4,1,6]];
for(let i=0;i<6;i++)WARES.push([SAPLING+1000*i,1,5,8]);for(let i=0;i<10;i++)WARES.push([FLOWERS+1000*i,1,1,12]);for(let i=0;i<16;i++)WARES.push([DYE+1000*i,3,1,12]);
const RARE=[[FBUCKET+3000,1,5,4],[FBUCKET+2000,1,5,4],[PACKED_ICE,1,3,6],[BLUEICE,1,6,6],[GUNPOWDER,1,1,8],[PODZOL,3,3,6]];
const real=o=>o&&[o.a,o.b,o.r].every(s=>!s||IT[bs(s.id)]||B[bs(s.id)])?{...o,u:0,d:0}:null;
function pickSome(L,n){const q=L.slice(),o=[];while(q.length&&o.length<n){const t=real(q.splice(ri(q.length),1)[0]());if(t)o.push(t)}return o}
function offersOf(m){if(!m.tr){if(m.k==='trader'){m.tr=[...pickSome(WARES.map(w=>sells(w[0],w[1],w[2],w[3],1)),5),...pickSome(RARE.map(w=>sells(w[0],w[1],w[2],w[3],1)),1)]}else if(TRADES[m.job]){m.lvl=m.lvl||1;m.txp=m.txp||0;m.tr=[];for(let l=0;l<m.lvl;l++)m.tr.push(...pickSome(TRADES[m.job][l],2))}else return[]}return m.tr}
// ---- what they think of the player: [cured, small kindness, trades, blows, a death seen]
const opinion=m=>{const g=m.gos;return g?g[0]*5+g[1]+g[2]-g[3]-g[4]*5:0},heard=(m,i,n,max)=>{const g=m.gos||(m.gos=[0,0,0,0,0]);g[i]=Math.min(max,g[i]+n)};
const priceOf=(m,o)=>clamp(o.a.n+Math.max(0,fl(o.a.n*o.d*o.m))-fl(opinion(m)*o.m),1,maxStack(o.a.id)),soldOut=o=>o.u>=o.x;
// work brings the goods back, twice a day at most
function restock(m){if(!m.tr)return false;const day=fl(dayT/24000);if(m.rsD!==day){m.rsD=day;m.rs=0}if(m.rs>=2||m.rs&&tickN-(m.rsT||0)<2400&&tickN>=(m.rsT||0)||!m.tr.some(o=>o.u>0))return false;for(const o of m.tr){o.d=Math.max(0,o.d+o.u-(o.x-o.u));o.u=0}m.rs++;m.rsT=tickN;return true}
// one trade is done
function traded(m,o){o.u++;let x=3+ri(4);if(isFolk(m)){m.txp=(m.txp||0)+o.p;heard(m,2,2,25);if(m.lvl<5&&m.txp>=LVX[m.lvl+1]){m.up=40;x+=5}}else x=1+ri(2);spawnXP([m.p[0],m.p[1]+.5,m.p[2]],x);stats.trades=(stats.trades||0)+1;adv('trade');mobSound(m,'yes');worldTouched=true;return x}
function levelUp(m){if(m.lvl>=5||m.txp<LVX[m.lvl+1])return;m.lvl++;m.tr.push(...pickSome(TRADES[m.job][m.lvl-1],2));mobFxAdd(m);loveAt(m,5);sfx('level',m.p,.5);if(m.lvl===5&&plDist(m)<32)adv('master')}
const mobFxAdd=m=>{m.hp=Math.min(20,m.hp+4)};
// a click with an empty hand or with anything else
function askFolk(m){if(m.age<0||m.sleep||m.k==='trader'&&m.dead)return false;const L=offersOf(m);if(!L.length){m.nod=40;mobSound(m,'no');return true}openUI('trade',{mob:m});m.busy=1;m.path=null;adv('meet');return true}
// ---- places: beds, bells and workplaces of the loaded land
let clT=-99,clS=new Set();
function claims(){if(Math.abs(tickN-clT)>40){clT=tickN;clS=new Set();const put=(h,w)=>{if(h)clS.add(gk(...h));if(w)clS.add(gk(...w))};for(const m of mobs)if(isFolk(m)&&!m.dead)put(m.home,m.work);for(const L of mobStore.values())for(const q of L)if(q.k==='villager'&&q.x)put(q.x.home,q.x.work)}return clS}
function findPlace(m,ok,R=48){const C=claims(),x0=fl(m.p[0]),z0=fl(m.p[2]);let b=null,bd=R*R;for(let cz=z0-R>>4;cz<=z0+R>>4;cz++)for(let cx=x0-R>>4;cx<=x0+R>>4;cx++){const c=cx>=0&&cz>=0&&cx<NC&&cz<NC&&chunks.get(ckey(cx,cz));if(!c||!c.poi)continue;for(const i of c.poi){const v=c.b[i];if(!ok(v))continue;const x=cx<<4|i&15,y=i>>8,z=cz<<4|i>>4&15,d=(x-m.p[0])**2+(z-m.p[2])**2+(y-m.p[1])**2*4;if(d<bd&&(v===BELL||!C.has(gk(x,y,z)))){bd=d;b=[x,y,z]}}}return b}
const near3=(m,p,r)=>Math.hypot(p[0]+.5-m.p[0],p[2]+.5-m.p[2])<r&&Math.abs(p[1]-m.p[1])<2;
// they know how to use wooden doors
let doorsOk=false;
function walkTo(m,p,sp,near=1){doorsOk=true;m.path=findPath(m,fl(p[0]),fl(p[1]),fl(p[2]),600,near);doorsOk=false;m.pi=0;m.sp=sp;m.stuck=0;return!!m.path}
function useDoors(m){const L=m.path;if(L)for(const n of[L[m.pi],[fl(m.p[0]),fl(m.p[1]+.1),fl(m.p[2])]])if(n&&get(n[0],n[1],n[2])===DOOR&&Math.hypot(n[0]+.5-m.p[0],n[2]+.5-m.p[2])<1.4){const y=metaAt(...n)&8?n[1]-1:n[1];if(!(metaAt(n[0],y,n[2])&4)){swingDoor(n[0],y,n[2],true);m.door=[n[0],y,n[2]]}}
  const d=m.door;if(d&&Math.hypot(d[0]+.5-m.p[0],d[2]+.5-m.p[2])>1.5){m.door=null;if(get(...d)===DOOR&&metaAt(...d)&4&&!mobs.some(o=>o!==m&&isFolk(o)&&!o.dead&&near3(o,d,1.5)))swingDoor(...d,false);else if(get(...d)===DOOR&&metaAt(...d)&4){const o=mobs.find(o=>o!==m&&isFolk(o)&&!o.door&&near3(o,d,1.5));if(o)o.door=d}}}
// ---- food: a loaf counts four, roots one; twelve are needed for a child
const FOODP={[BREAD]:4,[CARROT]:1,[POTATO]:1,[BEETROOT]:1};
function pickFood(m){if((m.food||0)<64)for(const e of ents)if(e.t==='item'&&!e.dead&&e.age>20&&FOODP[e.s.id]&&Math.abs(e.p[1]-m.p[1])<1.5&&Math.hypot(e.p[0]-m.p[0],e.p[2]-m.p[2])<1.3){m.food=(m.food||0)+FOODP[e.s.id]*e.s.n;e.dead=true;sfx('pop',m.p,.2)}}
// a farmer cuts what is ripe, sows again, and hands bread to the hungry
function farm(m){const x0=fl(m.p[0]),y0=fl(m.p[1]),z0=fl(m.p[2]);const ripe=(b,a)=>b===WHEAT||b===CARROTS||b===POTATOES?a>=7:b===BEETROOTS&&a>=3;let best=null,bd=99;for(let y=y0-1;y<=y0+1;y++)for(let z=z0-9;z<=z0+9;z++)for(let x=x0-9;x<=x0+9;x++){const b=get(x,y,z);if(!ripe(b,metaAt(x,y,z)))continue;const d=Math.hypot(x+.5-m.p[0],z+.5-m.p[2])+ri(3);if(d<bd){bd=d;best=[x,y,z]}}
  if(!best)return false;if(near3(m,best,1.7)){const b=get(...best);setBlock(...best,b,0,2);blockSound('break',b,[best[0]+.5,best[1]+.5,best[2]+.5],.6);m.food=Math.min(64,(m.food||0)+(b===WHEAT?2:2+ri(3)));m.swing=8;return true}return walkTo(m,best,.6,1)}
function share(m){if((m.food||0)<24)return;const o=foeOf(m,q=>isFolk(q)&&(q.food||0)<12&&!q.sleep,5);if(!o)return;m.food-=12;m.look=o;const d=[o.p[0]-m.p[0],o.p[2]-m.p[2]],l=Math.hypot(...d)||1;spawnItem({id:BREAD,n:3},[m.p[0],m.p[1]+1.2,m.p[2]],[d[0]/l*.2,.15,d[1]/l*.2],10)}
// two who have eaten well and know of a free bed get a child
function family(m){if((m.food||0)<12||m.cd>0||m.age<0)return false;if(m.mate){const o=m.mate;if(o.dead||o.sleep||dist3(o.p,m.p)>12){m.mate=null;return false}m.look=o;if(tickN%12===0)loveAt(m,1);if(dist3(o.p,m.p)>2.2){if(!m.path)walkTo(m,o.p,.6)}else if(--m.court<=0){m.mate=o.mate=null;const bed=findPlace(m,b=>b===BED2);m.food-=12;o.food-=12;m.cd=o.cd=6000;if(!bed){for(const q of[m,o])smokeAt(q.p[0],q.p[1]+2,q.p[2],5,.3);return true}const b=spawnMob('villager',...m.p,{age:-24000,job:0,keep:1,home:bed,bell:m.bell});if(b)loveAt(b,7);clT=-99}return true}
  if(ri(40))return false;const o=foeOf(m,q=>isFolk(q)&&q.age>=0&&(q.food||0)>=12&&!(q.cd>0)&&!q.mate&&!q.sleep,8);if(!o||!findPlace(m,b=>b===BED2))return false;m.mate=o;o.mate=m;m.court=o.court=100;return true}
// frightened together they call a guardian
function callGuard(m){if((m.gT||0)>tickN||m.sleep)return;m.gT=tickN+100;const L=mobs.filter(q=>isFolk(q)&&!q.dead&&dist3(q.p,m.p)<10&&q.slept&&dayT-q.slept<24000);if(L.length<3||mobs.some(q=>q.k==='golem'&&!q.dead&&dist3(q.p,m.p)<32))return;for(let i=0;i<10;i++){const x=fl(m.p[0])+ri(17)-8,z=fl(m.p[2])+ri(17)-8;for(let y=fl(m.p[1])+6;y>m.p[1]-6;y--){if(!(FULLC[get(x,y-1,z)]&&SOLID[get(x,y-1,z)]))continue;if(isFree(x+.5,y,z+.5,1.4,2.7)){spawnMob('golem',x+.5,y,z+.5,{keep:1});return}break}}}
// ---- sleep
const bedDir=p=>F4[metaAt(...p)&3];
function lieDown(m){const h=m.home;if(get(...h)!==BED2||mobs.some(o=>o!==m&&o.sleep&&eq3(o.home,h)))return false;m.sleep=1;m.path=null;return true}
function getUp(m){m.sleep=0;m.slept=dayT;if(!m.home)return;const[x,y,z]=m.home;for(const r of[1,2])for(let c=-r;c<=r;c++)for(let a=-r;a<=r;a++)if(cellKind(x+a,y,z+c)===1&&standCost(x+a,y,z+c,m.h>1)===0){m.p=[x+a+.5,y,z+c+.5];m.pp=m.p.slice();return}}
// ---- the day
function strollIn(m,p,R,sp){if(m.path||ri(60))return;const x=p[0]+rr(-R,R),z=p[2]+rr(-R,R);if(!loaded(fl(x),fl(z)))return;for(const dy of[0,1,-1,2,-2]){if(standCost(fl(x),fl(p[1])+dy,fl(z),true)===0){walkTo(m,[x,fl(p[1])+dy,z],sp,0);return}}}
function folkThink(m){if(m.age<0){m.age++;if(m.age===0)grownUp(m)}if(m.nod>0)m.nod--;if(m.cd>0)m.cd--;useDoors(m);
  if(m.busy){if(ui.open==='trade'&&ui.mob===m){m.path=null;m.look=1;return 0}m.busy=0}
  if(m.sleep){const t=dayT%24000;if(m.panic>0||m.hurtT>0||!m.home||get(...m.home)!==BED2||t>=10&&t<12000){getUp(m);return 0}const f=bedDir(m.home);m.p[0]=m.home[0]+.5+f[0]*.5;m.p[1]=m.home[1]+.5625;m.p[2]=m.home[2]+.5+f[1]*.5;m.v[0]=m.v[1]=m.v[2]=0;m.path=null;return 0}
  if(m.panic>0){m.panic--;callGuard(m);if(!m.path)flee(m,m.p.map((v,i)=>v+(i===1?0:rr(-1,1))),1.2);return 1.2}
  if((tickN+m.uid)%10===0){const z=foeOf(m,q=>q.i.evil&&kindOf(q)==='zombie',8);if(z){callGuard(m);if(flee(m,z.p,1.2))m.run=50}}if(m.run>0){m.run--;if(!m.path)m.run=0;return 1.2}
  if(m.k==='trader')return traveller(m);
  if(m.up>0&&--m.up===0)levelUp(m);if((tickN+m.uid)%10===0)pickFood(m);
  if((tickN+m.uid)%40===0){const s=held(0),o=s&&m.tr&&plDist(m)<6?m.tr.find(o=>!soldOut(o)&&(o.a.id===s.id||o.b&&o.b.id===s.id)):null;m.show=o?o.r.id:0;if(m.show)m.lookT=60}
  if(tickN%24000===m.uid%24000&&m.gos){const g=m.gos;g[1]=Math.max(0,g[1]-1);g[2]=Math.max(0,g[2]-2);g[3]=Math.max(0,g[3]-20);g[4]=Math.max(0,g[4]-10)}
  if(plDist(m)>80){if(!m.path&&ri(200)===0)wander(m,6,.6);return .6}
  const t=dayT%24000,slow=(tickN+m.uid)%20===0,baby=m.age<0,ph=t>=12000||t<10?'rest':baby?(t>=3000&&t<6000||t>=10000?'play':'idle'):t<2000?'idle':t<9000?'work':t<11000?'meet':'idle';
  // a lost bed or workplace is forgotten, a new one looked for now and then
  if(slow){if(m.home&&loaded(m.home[0],m.home[2])&&get(...m.home)!==BED2)m.home=null;if(m.work&&loaded(m.work[0],m.work[2])&&(m.job?WORKB[get(...m.work)]!==m.job:!WORKB[get(...m.work)])){m.work=null;clT=-99}if(!m.work&&m.job&&m.job!==14&&!m.txp&&(m.lvl||1)<2){m.job=0;m.tr=null}
    if((tickN+m.uid)%200===0){if(!m.home){const b=findPlace(m,b=>b===BED2);if(b){m.home=b;claims().add(gk(...b))}}if(!m.work&&!baby&&m.job!==14){const b=findPlace(m,b=>m.job?WORKB[b]===m.job:!!WORKB[b]);if(b){m.work=b;claims().add(gk(...b))}}if(!m.bell||loaded(m.bell[0],m.bell[2])&&get(...m.bell)!==BELL)m.bell=findPlace(m,b=>b===BELL)}}
  if(m.work&&!m.job&&near3(m,m.work,2)){const j=WORKB[get(...m.work)];if(j){m.job=j;m.lvl=1;m.txp=0;m.tr=null;loveJob(m)}}
  if(ph==='rest'){m.mate=null;if(m.home){if(near3(m,m.home,1.8)&&lieDown(m))return 0;if(!m.path&&(slow||ri(20)===0)&&loaded(m.home[0],m.home[2])&&!walkTo(m,m.home,.6)&&ri(4)===0)wander(m,5,.6)}else if(!m.path&&ri(100)===0)wander(m,6,.6);return .6}
  if(ph==='work'&&!m.job&&m.work||ph==='work'&&m.job&&m.work){const w=m.work;if(near3(m,w,2.2)){if(!m.path)turnTo(m,Math.atan2(-(w[0]+.5-m.p[0]),-(w[2]+.5-m.p[2])),.1);if((tickN+m.uid)%300===0&&ri(2)){if(restock(m)||ri(3)===0)sfx('place',w,.4,{b:get(...w)})}}else if(!m.path&&(slow||ri(20)===0)&&(!(m.out>tickN))&&!walkTo(m,w,.6)&&ri(4)===0)wander(m,6,.6);
    if(m.job===1&&!m.path&&ri(30)===0&&farm(m)){m.out=tickN+60}else if(!m.path&&ri(500)===0){m.out=tickN+200;strollNow(m,w,7)}return .6}
  if(ph==='meet'&&m.bell){if(!near3(m,m.bell,7)){if(!m.path&&slow)walkTo(m,m.bell,.6,4)}else{strollIn(m,m.bell,5,.6);if(ri(100)===0){const o=foeOf(m,isFolk,4);if(o){m.look=o;chat(m,o)}}}if(ri(200)===0)share(m);return .6}
  if(!baby&&family(m))return .6;if(ri(200)===0)share(m);
  if(ph==='play'){if(!m.path&&ri(30)===0){const o=foeOf(m,q=>isFolk(q)&&q.age<0,16);if(o&&ri(2))walkTo(m,o.p,1,1);else wander(m,9,1)}return 1}
  if(!m.path&&ri(80)===0){if(m.home&&!near3(m,m.home,32))walkTo(m,m.home,.6,6);else wander(m,9,.6)}return .6}
const strollNow=(m,p,R)=>{for(let i=0;i<40&&!m.path;i++){const x=p[0]+rr(-R,R),z=p[2]+rr(-R,R);if(standCost(fl(x),p[1],fl(z),true)===0){walkTo(m,[x,p[1],z],.6,0);return}}};
const loveJob=m=>{for(let i=0;i<8;i++)part('happy',m.p[0]+rr(-.5,.5),m.p[1]+rr(.3,2),m.p[2]+rr(-.5,.5),0,.02,0,16);mobSound(m,'yes');clT=-99};
// news travels when they talk
function chat(a,b){if(!a.gos&&!b.gos)return;for(let i=0;i<5;i++){const k=[0,5,20,20,10][i],x=(a.gos||[])[i]||0,y=(b.gos||[])[i]||0;if(i===0)continue;if(x-k>y)heard(b,i,x-k-y,200);else if(y-k>x)heard(a,i,y-k-x,200)}}
// a blow or a killing is not forgotten
function folkHurt(m,dead){if(dead){for(const q of mobs)if(isFolk(q)&&!q.dead&&dist3(q.p,m.p)<16)heard(q,4,25,100)}else{heard(m,3,25,200);if(m.k==='villager')for(let i=0;i<4;i++)part('angry',m.p[0]+rr(-.4,.4),m.p[1]+2,m.p[2]+rr(-.4,.4),0,.02,0,16)}}
const hated=m=>mobs.some(q=>isFolk(q)&&q.gos&&dist3(q.p,m.p)<16&&opinion(q)<=-100);
// ---- the traveller comes with two pack animals, stays two days, and hides after dark
function traveller(m){if(m.stay>0&&!(ui.open&&ui.mob===m)&&--m.stay===0){for(const q of mobs)if(q!==m&&q.pack&&q.pack===m.pack&&!q.owner&&!q.lead&&pl.ride!==q)q.rm=q.gone=true;m.rm=m.gone=true;return 0}const n=isNight();if(n!==!!m.hid&&(tickN+m.uid)%20===0){m.hid=n?1:0;sfx('drink',m.p,.5);if(n)potMob(m,PTS.findIndex(p=>p&&(p.k==='invis'||p[1]==='invis'||JSON.stringify(p).includes('invis'))),1)}if(!m.path&&ri(100)===0)wander(m,m.home?8:12,.5);return .6}
let travT=24000,travP=25;
function travelTick(){if(tickN%1200||rules.noMobs||pl.dead)return;if((travT-=1200)>0)return;travT=24000;const p=travP;travP=clamp(travP+25,25,75);if(ri(100)>=p||ri(10))return;if(bringTrader(48))travP=25}
function bringTrader(R){const m0={p:pos},bell=findPlace(m0,b=>b===BELL)||pos;for(let i=0;i<30;i++){const x=fl(bell[0])+ri(R*2)-R,z=fl(bell[2])+ri(R*2)-R;if(!loaded(x,z))continue;const y=topAt(x,z)+1;if(standCost(x,y,z,true)!==0||!isFree(x+.5,y,z+.5,.6,1.95))continue;const id=1+ri(1e9-1),m=spawnMob('trader',x+.5,y,z+.5,{keep:1,stay:48000,pack:id});if(!m)return false;for(let j=0,k=0;j<20&&k<2;j++){const X=x+ri(5)-2,Z=z+ri(5)-2;if((X!==x||Z!==z)&&standCost(X,y,Z,true)===0&&isFree(X+.5,y,Z+.5,.7,1.6)&&spawnMob('donkey',X+.5,y,Z+.5,{keep:1,pack:id}))k++}say('떠돌이 상인이 근처에 왔어요');return true}return false}
// ---- a village wakes up with its land
function spotBy(p,tall){const[x,y,z]=p;for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1],[2,0],[-2,0],[0,2],[0,-2]])if(loaded(x+a,z+c)&&standCost(x+a,y,z+c,tall)===0)return[x+a+.5,y,z+c+.5];return[x+.5,y+.6,z+.5]}
// on top of a carpet, not in it
const liftUp=(p,w,h)=>{for(const u of[.01,.07,.13,.51,.6,1.01])if(isFree(p[0],p[1]+u,p[2],w,h))return[p[0],p[1]+u,p[2]];return p};
function peopled(c){for(const P of plansNear(c.cx,c.cz)){const L=P.live.get(c.k);if(!L)continue;for(const q of L){if(q.folk){const f=q.folk,p=liftUp(spotBy(f.home,true),MK.villager.w,MK.villager.h);if(P.lone){spawnMob('zvillager',...p,{job:f.job,keep:1},1e8);continue}spawnMob('villager',...p,{job:f.job,home:f.home,work:f.work||undefined,bell:P.bell,keep:1,age:f.baby?-ri(20000)-3000:0,food:ri(8),slept:dayT||1},1e8)}else{const w=q.wild;if(w.k==='trader'&&P.lone)continue;const y=w.p[1],i=MK[w.k];let p=w.p;
    // a later wall may stand where the middle of a room was
    if(i&&!isFree(p[0],p[1]+.01,p[2],i.w,i.h))p=[...F4,[1,1],[-1,1],[1,-1],[-1,-1],[0,0]].flatMap(([a,c])=>[0,1,2].map(u=>[fl(p[0])+a+.5,p[1]+u,fl(p[2])+c+.5])).find(q=>loaded(fl(q[0]),fl(q[2]))&&isFree(q[0],q[1]+.01,q[2],i.w,i.h))||p;
    spawnMob(w.k,...(i?liftUp(p,i.w,i.h):p),{keep:1,age:w.age||0,home:w.k==='golem'?w.p.map(fl):undefined,...(w.o||{})},1e8)}}}}
