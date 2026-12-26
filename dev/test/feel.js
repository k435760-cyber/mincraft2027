// what a body touches counts from every side, not only where its middle is: thorns, fire, hot stone, plates, strings; for animals, players and things. node feel.js
const {open}=require('./lib.js');(async()=>{const g=await open({wild:1,ctx:{viewport:{width:480,height:320}}}),{e,ok}=g;await e('opt.vol=0;opt.rd=4;setRD(4);0');await g.start({mode:0});await g.arena(16);const J=c=>e(`JSON.stringify((()=>{${c}})())`).then(s=>s===undefined?s:JSON.parse(s));
await e(`rules.noMobs=rules.stopTime=rules.stopWeather=true;dayT=5000;randomTick=()=>{};
window.$clr=()=>{ents.length=0;mobs.length=0;for(let z=-5;z<=5;z++)for(let x=-5;x<=5;x++){for(let y=1;y<5;y++)if($b(x,y,z)!==AIR)$s(x,y,z,AIR,0,1);if($b(x,0,z)!==STONE)$s(x,0,z,STONE,0,1)}$t(1);ents.length=0};
// a body of half width w that reaches a little into the cell (0,1,0) from side f
window.$by=(f,w,deep=.12)=>[$o[0]+.5+F4[f][0]*(.5+w-deep),$o[1]+1,$o[2]+.5+F4[f][1]*(.5+w-deep)];0`);
const r=await J(`const out={};placePlayer($o[0]+4.5,$o[1]+1,$o[2]+4.5);const cow=f=>{const m=spawnMob('cow',0,0,0,{keep:1},1e9);m.p=$by(f,m.w);m.pp=m.p.slice();m.v=[0,0,0];m.hp=10;m.inv=0;return m};
 const each=(n,set,look)=>{out[n]=[0,1,2,3].map(f=>{$clr();set();const m=cow(f);const p=m.p.slice();m.hp=10;for(let i=0;i<3;i++){m.p=p.slice();m.v=[0,0,0];m.path=null;$t(1)}return look(m)})};
 each('thorns',()=>{$s(0,0,0,SAND,0,1);$s(0,1,0,CACTUS,0,1)},m=>m.hp<10);each('fire',()=>{$s(0,1,0,FIRE,0,1)},m=>m.hp<10&&m.fire>0);each('camp fire',()=>{$s(0,1,0,CAMPFIRE,0,1)},m=>m.hp<10);
 each('stone plate',()=>$s(0,1,0,PLATE,0,1),()=>!!($m(0,1,0)&8));each('wood plate',()=>$s(0,1,0,WPLATE,0,1),()=>!!($m(0,1,0)&8));each('nothing',()=>{},m=>m.hp<10);
 // on hot stone
 $clr();$s(0,0,0,MAGMA,0,1);const h=spawnMob('cow',$o[0]+.5,$o[1]+1,$o[2]+.5,{keep:1},1e9);h.hp=10;$t(1);h.ground=true;for(let i=0;i<4;i++){h.p=[$o[0]+.5,$o[1]+1,$o[2]+.5];h.v=[0,0,0];$t(1)}out.hot=h.hp<10;
 // a bush with thorns hurts who moves in it, not who stands, never a fox
 const bush=(k,go)=>{$clr();$s(0,0,0,GRASS,0,1);$s(0,1,0,BERRY,3,1);const m=spawnMob(k,$o[0]+.5,$o[1]+1,$o[2]+.5,{keep:1},1e9);const hp=m.hp;for(let i=0;i<4;i++){m.p=[$o[0]+.5,$o[1]+1,$o[2]+.5];m.v=[go?.1:0,0,0];m.path=null;mobFeels(m)}return m.hp<hp};out.bush=[bush('cow',true),bush('cow',false),bush('fox',true)];
 // things on plates and strings, over the edge
 const thing=(b,mk_)=>[0,1,2,3].map(f=>{$clr();$s(0,1,0,b,0,1);if(b===TRIPW){}const q=mk_(f);$t(3);return !!($m(0,1,0)&(b===TRIPW?1:8))});
 out.item=thing(WPLATE,f=>spawnItem(mk(STONE),$by(f,.125,.1),[0,0,0]));out.boat=thing(WPLATE,f=>mkBoat($by(f,.69),0));out.stand=thing(PLATE,f=>mkStand($by(f,.25),0));out.stoneitem=thing(PLATE,f=>spawnItem(mk(STONE),$by(f,.125,.1),[0,0,0]));out.string=thing(TRIPW,f=>spawnItem(mk(STONE),$by(f,.125,.05),[0,0,0]));
 // too far away: only the rim of the block, not the plate itself
 out.rim=thing(WPLATE,f=>spawnItem(mk(STONE),$by(f,.125,.04),[0,0,0]));
 // the player
 out.me=[0,1,2,3].map(f=>{$clr();pl.hp=20;pl.inv=0;$s(0,1,0,WPLATE,0,1);const p=$by(f,.3);placePlayer(...p);$t(2);const a=!!($m(0,1,0)&8);$s(0,1,0,AIR);$s(0,0,0,SAND,0,1);$s(0,1,0,CACTUS,0,1);pl.inv=0;pl.hp=20;placePlayer($o[0]+.5+F4[f][0]*.76,$o[1]+1,$o[2]+.5+F4[f][1]*.76);$t(2);return[a,pl.hp<20]});placePlayer($o[0]+4.5,$o[1]+1,$o[2]+4.5);
 // webs hold a wide body that is only half in them
 $clr();$s(0,1,0,COBWEB,0,1);const w=spawnMob('cow',0,0,0,{keep:1},1e9),v=spawnMob('spider',0,0,0,{keep:1},1e9);const run=m=>{m.p=$by(0,m.w,.3);m.pp=m.p.slice();m.v=[0,0,.2];mobFeels(m);const z=m.p[2];mobMove(m,0,0,0);return+(m.p[2]-z).toFixed(3)};out.web=[run(w)<.08,run(v)>.15];$clr();return out`);
const all=[true,true,true,true];for(const k of['thorns','fire','camp fire','stone plate','wood plate'])ok(k+': an animal from all four sides',r[k],all);ok('and nothing without them',r.nothing,[false,false,false,false]);ok('hot stone burns who stands on it',r.hot,true);ok('a bush: who moves, not who stands, not a fox',r.bush,[true,false,false]);
ok('a thing over the edge of a plate',r.item,all);ok('a boat',r.boat,all);ok('a stand on stone',r.stand,all);ok('stone does not feel a thing',r.stoneitem,[false,false,false,false]);ok('a string',r.string,all);ok('the rim of the block is not the plate',r.rim,[false,false,false,false]);ok('the player on a plate and at a cactus',r.me,[[true,true],[true,true],[true,true],[true,true]]);ok('a web holds an animal, not a spider',r.web,[true,true]);
await g.end()})().catch(e=>{console.log('CRASH',e.message.slice(0,1500));process.exit(1)});
