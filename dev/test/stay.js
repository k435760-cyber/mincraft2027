// a player is where they were, and as they were, when a world is opened again: crawling in a tunnel, crouching under a slab, in a boat, on a horse ... node stay.js
const {open}=require('./lib.js');(async()=>{const g=await open({wild:1,ctx:{viewport:{width:480,height:320}}}),{e,p,ok}=g;await e('opt.vol=0;opt.rd=4;setRD(4);0');await g.start({mode:0,diff:0});await g.arena(20);const J=c=>e(`JSON.stringify((()=>{${c}})())`).then(s=>s===undefined?s:JSON.parse(s));
const again=async()=>{const id=await e('world.id'),o=await e('[$o[0],$o[1],$o[2]]');await p.evaluate(()=>{window.__hold=false});await e('quitWorld()');await p.waitForFunction(()=>window.__e('title&&!leaving&&!loading'),null,{timeout:60000});await e(`titleWorldFor='';play('${id}');0`);await p.waitForTimeout(200);await p.waitForFunction(()=>!window.__e('loading')&&!window.__e('title'),null,{timeout:90000});await p.evaluate(()=>{window.__hold=true});await p.waitForTimeout(80);await e(`window.$o=[${o}];rules.noMobs=true;0`)};
const see=()=>J(`return{p:[pos[0]-$o[0],pos[1]-$o[1],pos[2]-$o[2]].map(v=>+v.toFixed(3)),pose:pl.pose,h:pl.h,hp:pl.hp,ride:pl.ride?(pl.ride.t||pl.ride.k):null,air:pl.air}`);
await e('rules.noMobs=true;0');const seen=[],C=[
['a trapdoor shuts over the head',`$s(0,2,0,TRAPDOOR,0);pos[0]=$o[0]+.5;pos[1]=$o[1]+1;pos[2]=$o[2]+.5;vel.fill(0);$s(0,2,0,TRAPDOOR,4,1);$t(5);$s(0,2,0,TRAPDOOR,0,1);`],
['a block pushed onto the head',`$s(0,2,-2,PISTON,0);const q=[0,1,2,3,4,5].find(d=>DIRS[d][2]===1);$s(0,2,-2,PISTON,q);$s(0,2,-1,STONE);pos[0]=$o[0]+.5;pos[1]=$o[1]+1;pos[2]=$o[2]+.8;vel.fill(0);$s(0,3,-2,MINERAL,5);`],
['crawl in a tunnel',`for(let x=-4;x<=4;x++){$s(x,1,-1,STONE);$s(x,1,1,STONE);for(let z=-1;z<=1;z++)$s(x,2,z,STONE)}pos[0]=$o[0]+.5;pos[1]=$o[1]+1;pos[2]=$o[2]+.5;vel.fill(0);`],
['sneak under a slab',`for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++)$s(x,2,z,SLAB_S,1);pos[0]=$o[0]+.5;pos[1]=$o[1]+1;pos[2]=$o[2]+.5;vel.fill(0);`],
['on a ladder',`for(let y=1;y<9;y++){$s(0,y,-1,STONE);$s(0,y,0,LADDER,2)}pos[0]=$o[0]+.5;pos[1]=$o[1]+5;pos[2]=$o[2]+.5;vel.fill(0);`],
['in a boat',`for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++)$s(x,0,z,WATER,0,1);const b=mkBoat([$o[0]+.5,$o[1]+1,$o[2]+.5],1);pl.ride=b;`],
['in a cart in a low tunnel',`for(let x=-4;x<=4;x++){$s(x,1,0,RAIL,1);$s(x,2,0,STONE);$s(x,1,1,STONE);$s(x,1,-1,STONE)}const b=mkCart([$o[0]+.5,$o[1]+1.0625,$o[2]+.5],0);pl.ride=b;`],
['on a horse',`const m=spawnMob('horse',$o[0]+.5,$o[1]+1,$o[2]+.5,{owner:1,sad:1});pl.ride=m;`],
['beside a wall in a corner',`$s(1,1,0,STONE);$s(1,2,0,STONE);$s(0,1,1,STONE);$s(0,2,1,STONE);pos[0]=$o[0]+.7;pos[1]=$o[1]+1;pos[2]=$o[2]+.7;vel.fill(0);`],
['on a carpet',`$s(0,1,0,CARPET);pos[0]=$o[0]+.5;pos[1]=$o[1]+1.0625;pos[2]=$o[2]+.5;vel.fill(0);`],
['under water in a hole',`for(let y=1;y<=4;y++){for(const[x,z]of[[1,0],[-1,0],[0,1],[0,-1]])$s(x,y,z,STONE);$s(0,y,0,WATER,0,1)}pos[0]=$o[0]+.5;pos[1]=$o[1]+1;pos[2]=$o[2]+.5;vel.fill(0);`],
['in powder snow',`for(let y=1;y<=3;y++)$s(0,y,0,PSNOW,0,1);pos[0]=$o[0]+.5;pos[1]=$o[1]+1;pos[2]=$o[2]+.5;vel.fill(0);`],
['in a doorway',`$s(0,1,0,DOOR,0,1);$s(0,2,0,DOOR,8,1);$s(1,1,0,STONE);$s(-1,1,0,STONE);pos[0]=$o[0]+.5;pos[1]=$o[1]+1;pos[2]=$o[2]+.5;vel.fill(0);`],
];
for(const[n,c]of C){await e(`(()=>{if(pl.ride)pl.ride=null;ents.length=0;mobs.length=0;for(let y=0;y<10;y++)for(let z=-6;z<=6;z++)for(let x=-6;x<=6;x++){const w=y?AIR:STONE;if($b(x,y,z)!==w)$s(x,y,z,w,0,1)}pl.hp=20;pl.air=300;${c};$t(20)})()`).catch(x=>console.log(n,x.message.slice(0,200)));const a=await see();seen.push(a.h);await again();const b=await see();await e('$t(20)');const d=await see();const far=Math.hypot(b.p[0]-a.p[0],b.p[1]-a.p[1],b.p[2]-a.p[2]),far2=Math.hypot(d.p[0]-a.p[0],d.p[1]-a.p[1],d.p[2]-a.p[2]);const low=/low tunnel/.test(n);ok(n+': '+JSON.stringify(a.p)+(a.ride?' '+a.ride:'')+' '+a.h+' high',[far<.1||low,far2<.3,d.ride,d.h,/* (the head is in the stone there: it hurts all the time) */low||d.hp>=a.hp-1.5],[true,true,a.ride,a.h,true])}
ok('(a trapdoor and a block over the head make the player crawl)',seen.slice(0,3),[.6,.6,.6]);
await g.end()})().catch(e=>{console.log('CRASH',e.message.slice(0,1500));process.exit(1)});
