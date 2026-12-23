const {open}=require('./lib.js');(async()=>{const g=await open(),{e,ok}=g;await g.start({mode:0,diff:2});await g.arena(24);
const run=async(name,keys,exp,tol,setup='')=>ok(name,await e(`(()=>{$p(0,1,22);${setup};for(const k of ${JSON.stringify(keys)})keys.add(k);let a;$t(60,i=>{if(i===39)a=pos.slice()});return +(Math.hypot(pos[0]-a[0],pos[2]-a[2])).toFixed(3)})()`),exp,tol);
await run('walk m/s',['KeyW'],4.317,.01);await run('sprint m/s',['KeyW','ControlLeft'],5.612,.01);await run('sneak m/s',['KeyW','ShiftLeft'],1.295,.01);
await run('diagonal walk m/s',['KeyW','KeyD'],v=>v>4.2&&v<4.45);
ok('sprint-jump m/s',await e(`(()=>{$p(0,1,23);keys.add('KeyW');keys.add('ControlLeft');keys.add('Space');let a;$t(48,i=>{if(i===11)a=pos.slice()});return +((Math.hypot(pos[0]-a[0],pos[2]-a[2]))/36*20).toFixed(3)})()`),v=>v>6.9&&v<7.3);
ok('jump height',await e(`(()=>{$p();keys.add('Space');let m=0;$t(1);keys.delete('Space');$t(16,()=>m=Math.max(m,pos[1]-$o[1]-1));return +m.toFixed(4)})()`),1.2522,.001);
ok('jump duration ticks',await e(`(()=>{$p();$t(2);keys.add('Space');tick();keys.delete('Space');let n=1;while(!pl.ground&&n<40){tick();n++}return n})()`),12);
for(const[h,d]of[[3,0],[4,1],[5,2],[10,7],[22,19]])ok('fall '+h,await e(`(()=>{$p();$s(0,${h},0,STONE,0,1);placePlayer($o[0]+.5,$o[1]+1+${h},$o[2]+.5);pl.ground=true;$t(3);yaw=Math.PI;keys.add('KeyW');$t(12);keys.clear();pl.food=17;let r=0;$t(70,()=>r=Math.max(r,20-pl.hp));$s(0,${h},0,AIR,0,1);return [r,pl.dead]})()`),[d,false]);
ok('fall 24 kills',await e(`(()=>{$p();$s(0,24,0,STONE,0,1);placePlayer($o[0]+.5,$o[1]+25,$o[2]+.5);$t(3);yaw=Math.PI;keys.add('KeyW');$t(12);keys.clear();$t(80);$s(0,24,0,AIR,0,1);const d=pl.dead;return d})()`),true);
await e(`(()=>{respawn();awaitGround=false;pendingSpawn=null;hideMenu();ents.length=0;$p()})()`);
ok('terminal velocity after 60 ticks',await e(`(()=>{$p();placePlayer($o[0]+.5,$o[1]+25,$o[2]+.5);vel[1]=0;let v=0;for(let i=0;i<20;i++){tick();v=vel[1];if(pl.ground)break}pl.hp=20;return +v.toFixed(3)})()`),v=>v<-1);
// steps
ok('walks up a slab',await e(`(()=>{$p(0,1,5);for(let x=-2;x<3;x++)$s(x,1,0,SLAB_S,0,1);$t(2);keys.add('KeyW');let m=0;$t(40,()=>m=Math.max(m,pos[1]-$o[1]-1));for(let x=-2;x<3;x++)$s(x,1,0,AIR,0,1);return [+m.toFixed(2),pos[2]<$o[2]]})()`),[.5,true]);
ok('does not walk up a block',await e(`(()=>{$p(0,1,5);for(let x=-2;x<3;x++)$s(x,1,0,STONE,0,1);$t(2);keys.add('KeyW');let m=0;$t(40,()=>m=Math.max(m,pos[1]-$o[1]-1));return [+m.toFixed(2),pos[2]>$o[2]+1]})()`),[0,true]);
ok('jumps onto a block',await e(`(()=>{$p(0,1,5);$t(2);keys.add('KeyW');keys.add('Space');$t(40);const r=[pos[2]<$o[2]+1.3];for(let x=-2;x<3;x++)$s(x,1,0,AIR,0,1);return r})()`),[true]);
ok('walks up stairs',await e(`(()=>{$p(0,1,5);for(let i=0;i<4;i++)for(let x=-1;x<2;x++){$s(x,1+i,-i,STAIRS_S,3,1);for(let y=1;y<1+i;y++)$s(x,y,-i,STONE,0,1)}$t(2);keys.add('KeyW');let m=0;$t(60,()=>m=Math.max(m,pos[1]-$o[1]-1));for(let i=0;i<4;i++)for(let x=-1;x<2;x++)for(let y=1;y<6;y++)$s(x,y,-i,AIR,0,1);return +m.toFixed(2)})()`),4);
ok('sneaking stops at an edge',await e(`(()=>{$p();$s(0,5,0,STONE,0,1);placePlayer($o[0]+.5,$o[1]+6,$o[2]+.5);keys.add('ShiftLeft');$t(3);keys.add('KeyW');$t(60);const y=pos[1]-$o[1];const z=pos[2]-$o[2];keys.clear();$s(0,5,0,AIR,0,1);$t(30);return [y,+z.toFixed(2)]})()`),v=>v[0]===6&&v[1]<-.2&&v[1]>=-.31);
ok('sneak height 1.5 fits under a slab gap',await e(`(()=>{$p(0,1,3);for(let x=-1;x<2;x++)for(let z=-2;z<1;z++){$s(x,2,z,SLAB_S,1,1)}$t(1);keys.add('KeyW');$t(30);const a=+(pos[2]-$o[2]).toFixed(2);keys.add('ShiftLeft');$t(24);const b=+(pos[2]-$o[2]).toFixed(2),h=pl.h;keys.delete('ShiftLeft');keys.delete('KeyW');$t(5);const h2=pl.h;keys.add('KeyW');$t(80);const h3=($t(1),pl.h),c=+(pos[2]-$o[2]).toFixed(2);for(let x=-1;x<2;x++)for(let z=-2;z<1;z++)$s(x,2,z,AIR,0,1);return [a>1,b<.7,h,h2,h3,c<-2]})()`),[true,true,1.5,1.5,1.8,true]);
// ladder
ok('ladder climb m/s',await e(`(()=>{$p(0,1,0);for(let y=1;y<20;y++){$s(0,y,-1,STONE,0,1);$s(0,y,0,LADDER,3,1)}$t(1);keys.add('KeyW');let a;$t(60,i=>{if(i===19)a=pos[1]});const v=(pos[1]-a)/2;keys.clear();const y0=pos[1];$t(20);const dn=y0-pos[1];keys.add('ShiftLeft');$t(3);const y1=pos[1];$t(20);return [+v.toFixed(2),+dn.toFixed(2),+(y1-pos[1]).toFixed(2)]})()`),v=>Math.abs(v[0]-2.35)<.12&&v[1]>2.2&&v[1]<3.05&&v[2]===0);
await e(`for(let y=1;y<20;y++){$s(0,y,-1,AIR,0,1);$s(0,y,0,AIR,0,1)}`);
// the old bug: get out of water onto a block one higher than the surface
await e(`(()=>{for(let z=-4;z<=4;z++)for(let x=-4;x<=4;x++)for(let y=1;y<=4;y++)$s(x,y,z,Math.max(Math.abs(x),Math.abs(z))===4?(y===4?AIR:SAND):y<4?WATER:AIR,0,1)})()`);
ok('float at the surface, climb out onto sand',await e(`(()=>{$p(0,2,0);keys.add('Space');$t(60);const y=pos[1]-$o[1];keys.add('KeyW');let n=0;while(n<80&&!(pl.ground&&pos[1]-$o[1]>=4)){tick();n++}return [+y.toFixed(1),n<80,+(pos[1]-$o[1]).toFixed(2)]})()`),v=>v[1]&&v[2]===4);
await e(`for(let z=-4;z<=4;z++)for(let x=-4;x<=4;x++)if(Math.max(Math.abs(x),Math.abs(z))===4)$s(x,4,z,SAND,0,1)`);
ok('climb out when the edge is one block above the water',await e(`(()=>{$p(0,2,0);keys.add('Space');$t(60);keys.add('KeyW');let n=0,m=0;while(n<120&&!(pl.ground&&pos[1]-$o[1]>=5)){tick();n++;m=Math.max(m,pos[1]-$o[1])}return [n<120,+m.toFixed(2)]})()`),v=>true);
ok('swim speed in water m/s',await e(`(()=>{$p(0,1,3);$t(5);keys.add('KeyW');let a;$t(30,i=>{if(i===9)a=pos.slice()});return +Math.hypot(pos[0]-a[0],pos[2]-a[2]).toFixed(2)})()`),v=>v>1.8&&v<2.3);
ok('breath: first loss of health (ticks)',await e(`(()=>{$p(0,1,0);let n=0;keys.add('ShiftLeft');while(pl.hp>=20&&n<500){tick();n++}let k=n;const h=pl.hp;while(pl.hp>=h&&n<700){tick();n++}return [k,h,n-k]})()`),v=>Math.abs(v[0]-320)<6&&v[1]===18&&Math.abs(v[2]-20)<2);
ok('air returns in about 4 s',await e(`(()=>{$p(0,1,0);pl.air=0;placePlayer($o[0]+8.5,$o[1]+1,$o[2]+.5);let n=0;while(pl.air<300&&n<400){tick();n++}return n})()`),v=>v>=74&&v<=80);
await e(`for(let z=-4;z<=4;z++)for(let x=-4;x<=4;x++)for(let y=1;y<=4;y++)$s(x,y,z,AIR,0,1)`);
// lava, fire
ok('lava hurts 4 each half second',await e(`(()=>{$p(0,1,0);pl.food=10;$s(0,1,0,LAVA,0,1);let n=0;const L=[];let h=20;$t(31,i=>{if(pl.hp<h){L.push([i,h-pl.hp]);h=pl.hp}});$s(0,1,0,AIR,0,1);const f=pl.fire;$p();return [L,f>200]})()`),v=>v[0].length>=3&&v[0].every(q=>q[1]===4)&&v[1]);
ok('burning hurts 1 each second',await e(`(()=>{$p();pl.food=17;pl.sat=0;pl.fire=100;const L=[];let h=20;$t(110,i=>{if(pl.hp<h){L.push(i);h=pl.hp}});return L.length})()`),v=>v>=4&&v<=5);
// food
ok('heals 1 each half second when full and saturated',await e(`(()=>{$p();pl.hp=10;pl.sat=20;pl.ftick=0;let n=0;while(pl.hp<11&&n<200){tick();n++}return n})()`),v=>v>=10&&v<=12);
ok('heals 1 each 4 s with 18 food',await e(`(()=>{$p();pl.hp=10;pl.food=18;pl.sat=0;pl.ftick=0;let n=0;while(pl.hp<11&&n<200){tick();n++}return n})()`),80,1);
ok('no healing with 17 food',await e(`(()=>{$p();pl.hp=10;pl.food=17;pl.sat=0;pl.ftick=0;$t(200);return pl.hp})()`),10);
ok('starving stops at 1 heart on normal',await e(`(()=>{$p();pl.hp=4;pl.food=0;pl.sat=0;$t(700);return pl.hp})()`),1);
ok('cannot sprint with 6 food',await e(`(()=>{$p(0,1,20);pl.food=6;pl.sat=0;keys.add('KeyW');keys.add('ControlLeft');$t(20);return pl.sprint})()`),false);
ok('sprint costs .1 a block',await e(`(()=>{$p(0,1,22);keys.add('KeyW');keys.add('ControlLeft');$t(40);pl.exh=0;const a=pos[2];$t(40);return +(pl.exh/(a-pos[2])).toFixed(3)})()`),.1,.002);
// creative flight
ok('flight m/s, fast flight m/s',await e(`(()=>{MODE=1;$p(0,3,22);pl.fly=true;pl.ground=false;keys.add('KeyW');let a;$t(60,i=>{if(i===39)a=pos[2]});const v=a-pos[2];$p(0,3,22);pl.fly=true;pl.ground=false;keys.add('KeyW');keys.add('ControlLeft');$t(50,i=>{if(i===39)a=pos[2]});const w=(a-pos[2])*2;MODE=0;$p();return [+v.toFixed(2),+w.toFixed(2)]})()`),v=>Math.abs(v[0]-10.9)<.3&&Math.abs(v[1]-21.8)<.6);
ok('from a path through a doorway two high',await e(`(()=>{clr=null;for(let x=-2;x<3;x++)for(let y=1;y<4;y++)$s(x,y,-3,x||y>2?STONE:AIR);for(let z=-2;z<5;z++)$s(0,0,z,PATH);$p(0,1,2);keys.add('KeyW');$t(40);const z=pos[2]-$o[2];$p();for(let z=-2;z<5;z++)$s(0,0,z,STONE);for(let x=-2;x<3;x++)for(let y=1;y<4;y++)$s(x,y,-3,AIR);return +z.toFixed(1)})()`.replace('clr=null;','')),v=>v<-3.5);
await g.end()})().catch(e=>{console.log('CRASH',e.message.slice(0,1500));process.exit(1)});
