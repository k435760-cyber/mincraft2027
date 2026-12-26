// what has to go on where it was when a world is left and opened again: doors held open by a current, the trader's clock, thin ice, carts that roll,
// and what creatures have in mind. node kept.js
const {open}=require('./lib.js');(async()=>{const g=await open({wild:1,ctx:{viewport:{width:640,height:400}}}),{e,p,ok}=g;await e('opt.vol=0;0');await g.start({mode:1});await g.arena(24);const J=c=>e(`JSON.stringify((()=>{${c}})())`).then(s=>s===undefined?s:JSON.parse(s));
// old: as a version before 15 has written it, without the new parts
const again=async old=>{const id=await e('world.id'),o=await e('[$o[0],$o[1],$o[2]]');await p.evaluate(()=>{window.__hold=false});await e('quitWorld()');await p.waitForFunction(()=>window.__e('title&&!leaving&&!loading'),null,{timeout:60000});
 if(old)await p.evaluate(async id=>{const e=window.__e,s=await e(`kvGet('s:${id}')`);delete s.pw;delete s.trav;window.__s=s;await e(`kvPut([['s:${id}',window.__s]])`)},id);
 await e(`titleWorldFor='';play('${id}');0`);await p.waitForTimeout(300);await p.waitForFunction(()=>!window.__e('loading')&&!window.__e('title'),null,{timeout:90000});await p.evaluate(()=>{window.__hold=true});await p.waitForTimeout(80);await e(`window.$o=[${o}];rules.noMobs=true;0`)};
await e(`window.$lev=(x,z)=>{$s(x,1,z,LEVER,2);pullLever(...$at(x,1,z))};window.$pull=()=>{for(const x of[1,4,7,10])pullLever(...$at(x,1,-3))};0`);
await e(`(()=>{$s(0,1,-3,IRONDOOR,0,1);$s(0,2,-3,IRONDOOR,8,1);$lev(1,-3);$s(3,1,-3,ITRAP,0);$lev(4,-3);$s(6,1,-3,GATE,0);$lev(7,-3);$s(9,1,-3,DOOR,0,1);$s(9,2,-3,DOOR,8,1);$lev(10,-3);
 // a door beside a plate the player stands on; one that was shut by hand although its lever is on
 $s(-3,1,-3,DOOR,0,1);$s(-3,2,-3,DOOR,8,1);$s(-3,1,-2,PLATE);$s(-6,1,-3,DOOR,0,1);$s(-6,2,-3,DOOR,8,1);$lev(-7,-3);
 $s(5,1,0,DISPENSER,0);chestRec(...$at(5,1,0)).s[0]=mk(ARROW,20);$s(5,1,1,LEVER,2);pullLever(...$at(5,1,1));$s(5,1,4,DROPPER,0);chestRec(...$at(5,1,4)).s[0]=mk(EGG,16);$s(5,1,5,LEVER,2);pullLever(...$at(5,1,5));travT=6000;travP=75;$s(12,0,8,WATER);$s(12,0,8,FROSTED,0,1);plan(...$at(12,0,8),FROSTED,40);dayT=5000;
 for(let i=0;i<16;i++)$s(-10+i,1,14,RAIL,1);const c=mkCart($at(-9,1.0625,14).map((v,i)=>i===1?v:v+.5),0,0);c.v[0]=.35;$p(-3,1,-2);$t(12);swingDoor(...$at(-6,1,-3),false);$t(2)})()`);
const D=`[$m(0,1,-3)&4,$m(3,1,-3)&4,$m(6,1,-3)&4,$m(9,1,-3)&4,$m(-3,1,-3)&4,$m(-6,1,-3)&4].map(v=>v?1:0)`;const N=`[[5,1,0],[5,1,4]].map(q=>tiles.get(gk(...$at(...q))).s.reduce((a,s)=>a+(s?s.n:0),0))`;await e('$t(12)');ok('a dispenser and a dropper worked once each',await J('return '+N),[19,15]);ok('five stand open, one was shut by hand',await J('return '+D),[1,1,1,1,1,0]);const c0=await J(`const c=ents.find(q=>q.t==='cart');return c.p[0]-$o[0]`);
await again();ok('opened again: just the same',await J('$t(30);return '+D),[1,1,1,1,1,0]);ok('the clock of the trader goes on',await e('[travT,travP]'),v=>v[0]<=6000&&v[1]===75);
ok('they do not work again only because the world was opened',await J('$t(20);return '+N),[19,15]);ok('… nor because the land came back',await J(`const k=ckey(($o[0]+5)>>4,$o[2]>>4);dropChunk(chunks.get(k));$t(3);addChunk(k%NC,k/NC|0);$t(30);return ${N}`),[19,15]);
ok('the current is gone: all of them close',await J(`$pull();$p(0,1,5);$t(40);return ${D}`),[0,0,0,0,0,0]);
ok('thin ice melts',await J(`for(let i=0;i<400&&$b(12,0,8)===FROSTED;i++)$t(1);return $b(12,0,8)===WATER`),true);
ok('a cart rolls on',await J(`const c=ents.find(q=>q.t==='cart');return c?+(c.p[0]-$o[0]).toFixed(1):null`),v=>v>c0+1);
// a world from an older version
await e('$pull();$t(20)');ok('open again',await J('return '+D),[1,1,1,1,0,0]);await again(true);ok('from an older version: the doors find out by themselves',await J(`$t(30);const a=${D};$pull();$t(20);return[a,${D}]`),[[1,1,1,1,0,0],[0,0,0,0,0,0]]);
// carts of every kind and what creatures have in mind
const m=await J(`ents.length=0;mobs.length=0;const F=mkCart($at(0,1,10),0,2);F.fuel=500;F.push=[1,0];const T=mkCart($at(3,1,10),0,3);T.fuse=50;const H=mkCart($at(6,1,10),0,4);H.off=true;
 const S=(k,o)=>Object.assign(spawnMob(k,$o[0]+ri(10)-5,$o[1]+1,$o[2]+ri(10)-5),o);S('cow',{love:400});S('chicken',{egg:77});S('zombie',{fx:{slow:[300,1]},fire:90});S('wolf',{angry:300,tgt:'me'});S('bear',{angry:300});S('mule',{spd:.3,jmp:.9});const p=JSON.parse(JSON.stringify([ents.map(packEnt),mobs.map(packMob)]));const q=cleanState({...stateNow()});
 ents.length=0;mobs.length=0;q.ents.forEach(unpackEnt);q.mobs.forEach(unpackMob);const M=k=>mobs.find(m=>m.k===k),C=k=>ents.find(e=>e.k===k);
 return[[C(2).fuel,C(2).push,C(3).fuse,C(4).off],[M('cow').love,M('chicken').egg,M('zombie').fx,M('zombie').fire,M('wolf').tgt,M('wolf').angry,M('bear').tgt,M('mule').spd,M('mule').jmp]]`);
ok('carts: what they push, burn and shut',m[0],[500,[1,0],50,true]);ok('creatures: love, the next egg, spells, fire, anger, a fast mule',m[1],[400,77,{slow:[300,1]},90,'me',300,null,.3,.9]);
await e('ents.length=0;mobs.length=0;0');await g.end()})().catch(e=>{console.log('CRASH',e.message.slice(0,900));process.exit(1)});
