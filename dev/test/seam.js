// machines that stand across the edge of two chunks: one of them goes away for a while, something happens, it comes back
const{open}=require('./lib.js');(async()=>{const g=await open(),{e,ok}=g;await g.start({mode:1});if(process.argv[2]==='old')await e('GEN=5;0');await g.arena(26);const J=c=>e(`JSON.stringify((()=>{${c}})())`).then(s=>s===undefined?s:JSON.parse(s));
// the edge between two chunks nearest to the middle: $x is the last column of chunk A
await e(`window.$x=(($o[0]>>4)<<4)-1-$o[0];window.$A=()=>ckey(($o[0]+$x)>>4,$o[2]>>4);window.$away=()=>dropChunk(chunks.get($A()));window.$back=()=>{const k=$A();addChunk(k%NC,k/NC|0);$t(30)};0`);
const r=await J(`const R={};$p(10,1,0);
 // a lever in A lights a line of wires that goes on in B, with a lamp there; a second lever in B on the same line
 $s($x-1,1,0,LEVER,2|8);for(let i=0;i<9;i++)$s($x+i,1,0,REDWIRE);$s($x+9,1,0,LAMP);$s($x+4,1,1,LEVER,2);$t(10);const see=()=>[$m($x+1,1,0)&15,$m($x+8,1,0)&15,$b($x+9,1,0)===LAMP_ON];R.start=see();
 $away();pullLever(...$at($x+4,1,1));$t(3);R.lit2=see();pullLever(...$at($x+4,1,1));$t(12);R.gone=see();$back();R.back=see();
 // things in B with their lever in A; what happens beside them while A is away makes them look around
 for(let i=0;i<10;i++)$s($x+i,1,0,AIR);$s($x-1,1,0,AIR);$s($x+4,1,1,AIR);
 const one=(n,z,put,see)=>{put(z);$t(12);const a=see(z);$away();$s($x+3,1,z,STONE);$s($x+3,1,z,AIR);$s($x+1,1,z+1,STONE);$s($x+1,1,z+1,AIR);$t(12);const b=see(z);$back();$t(20);R[n]=[a,b,see(z)]},lev=(x,z,y=1)=>{$s(x,y,z,LEVER,2);pullLever(...$at(x,y,z))};
 one('piston',4,z=>{$s($x+1,1,z,PISTON,2);lev($x,z)},z=>$b($x+1,2,z)===PISTON_HEAD);one('rail',7,z=>{$s($x+1,1,z,GRAIL,0);lev($x,z)},z=>!!($m($x+1,1,z)&8));one('lamp',-4,z=>{$s($x+1,1,z,LAMP);lev($x,z)},z=>$b($x+1,1,z)===LAMP_ON);
 one('repeater',-7,z=>{$s($x+1,1,z,REPEATER,0);lev($x,z)},z=>!!($m($x+1,1,z)&16));
 one('piston behind a block',-10,z=>{$s($x+1,1,z,STONE);$s($x+2,1,z,PISTON,2);$s($x,1,z,LEVER,1);pullLever(...$at($x,1,z))},z=>$b($x+2,2,z)===PISTON_HEAD);
return R`);
ok('a line of wires with a lever on either side: lit, lit by the second one, that one off, and again',[r.start,r.lit2,r.back],[[14,7,true],[12,11,true],[14,7,true]]);for(const k of Object.keys(r).filter(k=>Array.isArray(r[k])&&r[k].length===3&&typeof r[k][0]==='boolean'))ok(k+' works after the other chunk is back',[r[k][0],r[k][2]],[true,true]);
// a corner where a third chunk is still missing is left alone until that one comes: nothing flickers while a world is opened
const c=await J(`const cz=(($o[2]>>4)<<4)-1-$o[2],R=[];$s($x+1,1,cz+1,PISTON,2);$s($x,1,cz+1,LEVER,2);pullLever(...$at($x,1,cz+1));$t(10);const see=()=>$b($x+1,2,cz+1)===PISTON_HEAD,K=(x,z)=>ckey(($o[0]+x)>>4,($o[2]+z)>>4),a=K($x,cz+1),n=K($x+1,cz);R.push(see());dropChunk(chunks.get(a));dropChunk(chunks.get(n));$t(5);addChunk(n%NC,n/NC|0);$t(5);R.push(see());addChunk(a%NC,a/NC|0);$t(5);R.push(see());return R`);ok('a corner does not flicker',c,[true,true,true]);
await g.end()})().catch(e=>{console.log('CRASH',e.message.slice(0,1500));process.exit(1)});
