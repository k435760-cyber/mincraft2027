// machines that are held on by something that lies, stands or sits there: the land goes away and comes back piece by piece, and nothing lets go for a moment. node standing.js [SEED]
const {open}=require('./lib.js');(async()=>{const g=await open({wild:1,ctx:{viewport:{width:480,height:320}}}),{e,ok}=g,sd=+process.argv[2]||1;await e('opt.vol=0;opt.rd=4;setRD(4);0');await g.start({mode:1});await g.arena(26);const J=c=>e(`JSON.stringify((()=>{${c}})())`).then(s=>s===undefined?s:JSON.parse(s));
await e('rules.noMobs=rules.stopTime=rules.stopWeather=true;dayT=5000;randomTick=()=>{};0');
const r=await J(`const R=rng(${sd}*991),r=n=>R()*n|0,x0=(($o[0]>>4)<<4)-$o[0],z0=(($o[2]>>4)<<4)-$o[2],P=[];$p(-20,1,-20);
 const boxAt=(x,y,z)=>{$s(x,y,z,DISPENSER,2);const t=chestRec(...$at(x,y,z));t.s[0]=mk(STICK,64);t.s[1]=mk(STICK,64);return[x,y,z]},say=(n,x,y,z)=>P.push([n,boxAt(x,y,z)]);
 // the border between two pieces of land runs at x0 (and z0): a plate just this side of it, the thing on it with its middle on the other side
 const on=(k,x,y,z)=>({item:()=>spawnItem(mk(STONE,1),[$o[0]+x,$o[1]+y,$o[2]+z],[0,0,0]),items:()=>{for(let i=0;i<5;i++)spawnItem(mk([STONE,DIRT,SAND,STICK,COAL][i],1),[$o[0]+x,$o[1]+y,$o[2]+z],[0,0,0])},stand:()=>mkStand([$o[0]+x,$o[1]+y,$o[2]+z],0),boat:()=>mkBoat([$o[0]+x,$o[1]+y,$o[2]+z],0),mob:()=>{const m=spawnMob('cow',$o[0]+x,$o[1]+y,$o[2]+z,{keep:1});m.sit=true}}[k]());
 const put=(n,b,k,X,Z,ox,oz)=>{$s(X,1,Z,b,0);on(k,X+ox,1.1,Z+oz);say(n,X-1,1,Z)};
 put('wood plate, item in the middle',WPLATE,'item',x0-1,-10,.5,.5);put('wood plate, item over the border',WPLATE,'item',x0-1,-7,1.04,.5);put('wood plate, stand over the border',WPLATE,'stand',x0-1,-4,1.1,.5);put('stone plate, stand',PLATE,'stand',x0-1,3,.9,.5);put('weight plate, five things',GPLATE,'items',x0-1,6,1.03,.5);put('wood plate, boat over the border',WPLATE,'boat',x0-1,10,1.3,.5);
 // a chest cart on a detector rail that a comparator reads, a cart on one next to a dispenser
 $s(x0,1,-13,DRAIL,0);const c1=mkCart([$o[0]+x0+.5,$o[1]+1.0625,$o[2]-12.5],0,1);c1.s[0]=mk(STONE,64);c1.s[1]=mk(STONE,64);say('detector rail',x0,1,-14);
 for(const m of[0,1,2,3]){const X=x0+4+m*3,Z=-13;$s(X,1,Z,DRAIL,0);const c=mkCart([$o[0]+X+.5,$o[1]+1.0625,$o[2]+Z+.5],0,1);c.s[0]=mk(STONE,64);c.s[1]=mk(STONE,64);const f=F4[m];$s(X+f[0],1,Z+f[1],COMPARATOR,m);if($b(X+2*f[0],1,Z+2*f[1])===AIR)say('comparator at a cart '+m,X+2*f[0],1,Z+2*f[1])}
 // a string across the border with a thing on it
 $s(x0-4,1,13,STONE);$s(x0+4,1,13,STONE);$s(x0-3,1,13,HOOK,0);$s(x0+3,1,13,HOOK,1);for(let x=-2;x<=2;x++)$s(x0+x,1,13,TRIPW,0);$t(4);on('item',x0+1.5,1.3,13.5);say('string',x0-4,1,14);say('string, other end',x0+4,1,14);
 const lit=()=>{for(const c of chunks.values())if(!c.lit&&ringed(c.cx,c.cz))lightChunk(c)},lit1=()=>{const A=[...chunks.values()].filter(c=>!c.lit&&ringed(c.cx,c.cz));if(A.length)lightChunk(A[r(A.length)])},n=()=>P.map(([,p])=>chestRec(...$at(...p)).s.reduce((a,s)=>a+(s?s.n:0),0)),up=()=>P.map(([,p])=>$m(...p)&8?1:0);
 $t(120);const u0=up(),a=n(),lost=P.map(()=>0);for(let k=0;k<14;k++){const L=[];for(let cz=-2;cz<=1;cz++)for(let cx=-2;cx<=1;cx++){const c=chunks.get(ckey(($o[0]+x0>>4)+cx,($o[2]+z0>>4)+cz));if(c)dropChunk(c);L.push([cx,cz])}
  while(L.length){const q=L.splice(r(L.length),1)[0];addChunk(($o[0]+x0>>4)+q[0],($o[2]+z0>>4)+q[1]);if(r(2))lit1();for(let i=r(24);i>0;i--)$t(1)}for(let i=0;i<30;i++){lit1();$t(1+r(8))}lit();$t(60)}
 const b=n();return P.map(([w],i)=>[w,u0[i],a[i]-b[i]])`);
for(const q of r)console.log('   '+(q[1]?'on ':'off')+' '+q[2]+' shots  '+q[0]);
ok('all of them are held on',r.filter(q=>!q[1]).map(q=>q[0]),[]);ok('none lets go for a moment while the land comes back',r.filter(q=>q[2]).map(q=>q[0]+' ×'+q[2]),[]);
await g.end()})().catch(e=>{console.log('CRASH',e.message.slice(0,1500));process.exit(1)});
