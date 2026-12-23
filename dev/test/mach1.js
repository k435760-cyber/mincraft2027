// machines: what measures, moves and reacts
const {open}=require('./lib.js');(async()=>{const g=await open({ctx:{viewport:{width:600,height:400}}}),{e,ok}=g;await g.start({mode:0,diff:2});await g.arena(16);
await e(`(()=>{window.$clr=()=>{for(let z=-9;z<=9;z++)for(let x=-9;x<=9;x++)for(let y=1;y<9;y++)if($b(x,y,z)!==AIR)$s(x,y,z,AIR,0,1);for(let z=-9;z<=9;z++)for(let x=-9;x<=9;x++)if($b(x,0,z)!==STONE)$s(x,0,z,STONE,0,1);for(const e of ents)e.dead=true;tiles.clear();ents.length=0;mobs.length=0;inv.fill(null);off[0]=null;arm.fill(null);dayT=6000;darkN=skyDark();$p(0,1,8);$t(3)};
 window.$box=(x,y,z)=>chestRec(...$at(x,y,z)).s;window.$put=(x,y,z,b,m,L=[])=>{$s(x,y,z,b,m);const s=$box(x,y,z);L.forEach((q,i)=>s[i]=q);return s};window.$n=(s,id)=>s.reduce((a,q)=>a+(q&&(!id||q.id===id)?q.n:0),0);window.$pw=(x,y,z)=>powered(...$at(x,y,z));
 window.$lev=(x,y,z,on)=>{$s(x,y,z,LEVER,2|(on?8:0));powerFrom(...$at(x,y,z),3)};window.$it=id=>ents.filter(e=>e.t==='item'&&!e.dead&&(!id||e.s.id===id)).reduce((a,e)=>a+e.s.n,0)})()`);
const T=async(n,c,x,tol)=>ok(n,JSON.parse(await e(`JSON.stringify((()=>{$clr();${c}})()??null)`)),x,tol);
// ---------- hoppers ----------
await T('hopper: one piece every 8 ticks from box to box',`$put(0,3,0,BARREL,2,[mk(STONE,20)]);$put(0,2,0,HOPPER,3);const L=$put(0,1,0,BARREL,2);$t(8*6+4);return [$n(L)>=5&&$n(L)<=6,$n(L)+$n($box(0,2,0))+$n($box(0,3,0))]`,[true,20]);
await T('hopper: stops with power, goes on without',`$put(0,3,0,BARREL,2,[mk(STONE,20)]);$put(0,2,0,HOPPER,3);const L=$put(0,1,0,BARREL,2);$s(1,1,0,STONE);$lev(1,2,0,true);$t(3);const a=$m(0,2,0);const n0=$n(L);$t(40);const n1=$n(L);$lev(1,2,0,false);$t(40);return [a,n1-n0<=1,$n(L)>n1+2]`,[11,true,true]);
await T('hopper: takes loose things from above, a full block above stops it',`$put(0,1,0,HOPPER,3);spawnItem(mk(DIRT,7),$at(.5,2,.5),[0,0,0]);$t(30);const a=[$n($box(0,1,0)),$it()];$s(0,2,0,STONE);spawnItem(mk(DIRT,7),$at(.5,3.1,.5),[0,0,0]);$t(30);return [a,$n($box(0,1,0))]`,[[7,0],7]);
await T('hopper: feeds a furnace from above and from the side, takes the result below',`$s(0,2,0,FURNACE,2);$put(0,3,0,HOPPER,3,[mk(COBBLE,2)]);$put(1,2,0,HOPPER,1,[mk(COAL,2)]);const L=$put(0,1,0,HOPPER,3);$t(440);return [$n(L,STONE),$n(L)]`,[2,2]);
await T('hopper: into a composter, bone meal out',`$put(0,2,0,HOPPER,3,[mk(BREAD,30)]);$s(0,1,0,COMPOSTER,0);$put(0,0,0,HOPPER,3);$t(8*20);return $n($box(0,0,0),BONEMEAL)>=1`,true);
// ---------- comparators ----------
const cmp=(name,code,x)=>T(name,`${code};$s(0,1,-1,COMPARATOR,window.$cm||0);$s(0,1,-2,REDWIRE,0);$t(6);return $m(0,1,-2)&15`,x);
await T('comparator: how full a box is',`const R=[];for(const L of[[],[mk(STONE,1)],[mk(STONE,64)],Array(27).fill(0).map(()=>mk(STONE,64)),Array(27).fill(0).map(()=>mk(STONE,32)),[mk(ISWORD)]]){$clr();$put(0,1,0,BARREL,2,L);$s(0,1,-1,COMPARATOR,3);$s(0,1,-2,REDWIRE,0);$t(8);R.push($m(0,1,-2)&15)}return R`,[0,1,1,15,8,1]);
await T('comparator: reads through one full block; cake, cauldron, composter',`const R=[];const run=(b,m)=>{$clr();$s(0,1,1,b,m);$s(0,1,0,STONE);$s(0,1,-1,COMPARATOR,3);$s(0,1,-2,REDWIRE,0);$t(8);R.push($m(0,1,-2)&15);$clr();$s(0,1,0,b,m);$s(0,1,-1,COMPARATOR,3);$s(0,1,-2,REDWIRE,0);$t(8);R.push($m(0,1,-2)&15)};run(CAKE,0);run(CAKE,3);run(CAULDRON,3);run(COMPOSTER,8);return R`,[14,14,8,8,3,3,8,8]);
await T('comparator: compares and subtracts with the side',`const R=[];const run=(back,side,sub)=>{$clr();$put(0,1,0,BARREL,2,Array(27).fill(0).map((_,i)=>i<back?mk(STONE,64):null));$s(0,1,-1,COMPARATOR,3|(sub?4:0));for(let i=0;i<=side;i++)$s(-1-i,1,-1,i===side?MINERAL:REDWIRE,i===side?5:0);$s(0,1,-2,REDWIRE,0);$t(10);R.push([$m(0,1,-1)>>4])};run(27,3,0);run(27,3,1);run(9,3,0);run(9,3,1);return R.flat()`,[15,2,0,0]);
await T('comparator: jukebox, frame turns',`const R=[];$put(0,1,0,JUKEBOX,0,[mk(DISC+3000)]);$s(0,1,-1,COMPARATOR,3);$t(8);R.push($m(0,1,-1)>>4);$clr();$s(0,1,0,STONE);$s(0,1,1,FRAME,4);tiles.set(gk(...$at(0,1,1)),{t:'i',s:[mk(APPLE)],r:4});$s(0,1,-1,COMPARATOR,3);$t(8);R.push($m(0,1,-1)>>4);return R`,[7,5]);
// ---------- observer ----------
await T('observer: 2 ticks after a change it gives 2 ticks of power behind it',`$s(0,1,0,OBSERVER,0);$s(-1,1,0,REDWIRE,0);$t(8);$s(1,1,0,STONE);const L=[];$t(9,()=>L.push($m(-1,1,0)&15));return L.map(v=>v?1:0).join('')`,s=>/^0{1,2}1{2}0+$/.test(s));
await T('observer: sees a crop grow',`$s(1,0,0,FARMLAND,7);$s(1,1,0,WHEAT,2);$s(0,1,0,OBSERVER,0);$s(-1,1,0,LAMP);$t(6);$s(1,1,0,WHEAT,3);let on=0;$t(8,()=>{if($b(-1,1,0)===LAMP_ON)on++});return on>0`,true);
// ---------- droppers and dispensers ----------
await T('dropper: throws one piece, with a box in front it puts it in',`$put(0,1,0,DROPPER,0,[mk(DIRT,5)]);$lev(0,1,-1,true);$t(8);const a=[$n($box(0,1,0)),$it(DIRT)];$clr();$put(0,1,0,DROPPER,0,[mk(DIRT,5)]);const L=$put(1,1,0,BARREL,2);$lev(0,1,-1,true);$t(8);return [a,$n(L),$it()]`,[[4,1],1,0]);
const disp=(name,id,pre,ret,x,n=1)=>T(name,`${pre};$put(0,1,0,DISPENSER,0,[mk(${id},${n})]);$lev(0,1,-1,true);$t(7);${ret}`,x);
await disp('dispenser: an arrow flies','ARROW','','const a=ents.find(e=>e.t==="arrow");return [!!a,a&&a.p[0]>pos[0],$n($box(0,1,0))]',[true,true,2],3);
await disp('dispenser: water, and back into the bucket','WBUCKET','','const a=[$b(1,1,0)===WATER,$n($box(0,1,0),BUCKET)];$lev(0,1,-1,false);$t(4);$lev(0,1,-1,true);$t(7);return [a,$n($box(0,1,0),WBUCKET)]',[[true,1],1]);
await disp('dispenser: explosive starts to burn','TNT','','return [ents.filter(e=>e.t==="tnt").length,$n($box(0,1,0))]',[1,0]);
await disp('dispenser: fire','FLINTSTEEL','','return [$b(1,1,0)===FIRE,$box(0,1,0)[0].d]',[true,1]);
await disp('dispenser: bone meal on a crop','BONEMEAL','$s(1,0,0,FARMLAND,7);$s(1,1,0,WHEAT,0)','return [$m(1,1,0)>0,$n($box(0,1,0))]',[true,0]);
await disp('dispenser: shears a sheep','SHEARS','spawnMob("sheep",...$at(1.5,1,.5),{})','return [mobs[0].shorn,$it()>0]',[1,true]);
await disp('dispenser: puts armour on','ISWORD?ARMOR0+4:0','$p(1,1,0)','return arm[0]&&arm[0].id===ARMOR0+4',true);
await disp('dispenser: a boat on water','BOAT+2000','$s(1,1,0,WATER,0,1)','const b=ents.find(e=>e.t==="boat");return b&&b.wv',2);
await disp('dispenser: anything else is thrown','STICK','','return $it(STICK)',1);
await T('dispenser: only the rising edge counts; empty clicks',`$put(0,1,0,DISPENSER,0,[mk(STICK,9)]);$lev(0,1,-1,true);$t(40);const a=$n($box(0,1,0));$lev(0,1,-1,false);$t(3);$lev(0,1,-1,true);$t(8);return [a,$n($box(0,1,0))]`,[8,7]);
await T('dispenser: power one block above counts too',`$put(0,1,0,DISPENSER,0,[mk(STICK,9)]);$s(0,2,-1,STONE);$s(0,2,0,STONE);$lev(0,3,0,true);$t(8);return $n($box(0,1,0))`,8);
// ---------- trip wire ----------
const wire=`for(let y=1;y<4;y++){$s(-4,y,0,STONE);$s(4,y,0,STONE)}for(let i=-2;i<3;i++)$s(i,1,0,TRIPW,0);$s(-3,1,0,HOOK,0);$s(3,1,0,HOOK,1);$t(3);`;
await T('trip wire: hooks tie up, whoever walks in gives power',`${wire}const a=[$m(-3,1,0),$m(3,1,0),$m(0,1,0)&4];$p(0,1,0);$t(3);const b=[$m(-3,1,0)&8,$pw(-4,1,0),$pw(4,1,0)];$p(0,1,6);$t(16);return [a,b,$m(-3,1,0)&8]`,[[4,5,4],[8,true,true],0]);
await T('trip wire: cut with a blade it goes off, with shears it does not',`${wire}inv[0]=null;breakBlock(...$at(0,1,0));$t(2);const a=$m(-3,1,0)&12;$clr();${wire}inv[0]=mk(SHEARS);breakBlock(...$at(0,1,0));$t(2);return [a,$m(-3,1,0)&12]`,v=>(v[0]&8)===8&&(v[1]&8)===0);
// ---------- target, light sensor, bulb ----------
await T('target: the middle gives 15 for 20 ticks, the edge less',`const run=(dx)=>{$clr();$s(0,2,-3,TARGET,0);shoot('arrow',$at(.5+dx,2.5,2),[0,0,-1],3,0,{by:'me'});let mx=0,n=0;$t(40,()=>{const q=$m(0,2,-3);if(q){mx=Math.max(mx,q);n++}});return[mx,n]};return [run(0),run(.4)]`,v=>v[0][0]>=14&&v[0][1]>=19&&v[0][1]<=21&&v[1][0]<6&&v[1][0]>0);
await T('light sensor: 15 at noon, turned round 0; night the other way',`$s(0,1,0,DAYSENS,0);$s(2,1,0,DAYSENS,16);$t(25);const a=[$m(0,1,0)&15,$m(2,1,0)&15];dayT=18000;darkN=skyDark();$t(25);return [a,$m(0,1,0)&15,($m(2,1,0)&15)>9]`,[[15,0],0,true]);
await T('copper bulb: every pulse switches it over',`$s(0,1,0,CBULB,0);const L=[];for(const on of[1,0,1,0]){$lev(1,1,0,!!on);$s(1,0,0,STONE);$t(3);L.push($m(0,1,0)&24)}return [L,(EML[CBULB<<8|8]),EML[CBULB<<8|3|8]]`,[[24,8,16,0],15,4]);
// ---------- pistons with slime ----------
await T('piston: a slime block takes its neighbours along, there and back',`$s(0,3,0,PISTON,0|16);$s(1,3,0,SLIMEB);$s(1,4,0,STONE);$s(1,3,1,DIRT);$s(0,3,-1,STONE);$t(2);$lev(0,4,-1,true);$t(6);const a=[$b(2,3,0),$b(2,4,0),$b(2,3,1),$b(1,4,0)];$lev(0,4,-1,false);$t(6);return [a,$b(1,3,0)===SLIMEB,$b(1,4,0)===STONE,$b(1,3,1)===DIRT,$b(2,3,0)]`,v=>v[0][0]===245&&v[0][1]>0&&v[0][2]>0&&v[0][3]===0&&v[1]&&v[2]&&v[3]&&v[4]===0);
await T('piston: twelve blocks move, thirteen do not; a chest stays',`const run=n=>{$clr();$s(-8,1,0,PISTON,0);for(let i=0;i<n;i++)$s(-7+i,1,0,STONE);$t(2);$lev(-8,1,-1,true);$t(6);return $b(-7+n,1,0)===STONE};const a=[run(12),run(13)];$clr();$s(0,1,0,PISTON,0);$s(1,1,0,CHEST,2);$t(2);$lev(0,1,-1,true);$t(6);return [a,$b(1,1,0)===CHEST]`,[[true,false],true]);
await T('piston: glazed terracotta is pushed, not pulled, and does not stick to slime',`$s(0,1,0,PISTON,0|16);$s(1,1,0,GLAZED,3);$t(2);$lev(0,1,-1,true);$t(6);const a=$b(2,1,0)===GLAZED;$lev(0,1,-1,false);$t(6);return [a,$b(2,1,0)===GLAZED,$b(1,1,0)]`,[true,true,0]);
await T('piston: the slime block throws the player',`$s(0,1,0,PISTON,2);$s(0,2,0,SLIMEB);$t(2);$p(0,3,0);$t(3);$lev(1,1,0,true);let mx=0;$t(20,()=>mx=Math.max(mx,pos[1]-$o[1]));return mx`,v=>v>4.5);
await g.end()})().catch(e=>{console.log('CRASH',e.message.slice(0,1500));process.exit(1)});
