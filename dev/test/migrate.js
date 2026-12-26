// plays the old version, saves, then opens the new one on the same address
const {site,D}=require('./lib.js');const OLD=process.env.V9_PAGE||D+'v9.html';
(async()=>{const S=await site({'/v9.html':OLD,'/new.html':D+'test.html'}),pg=u=>S.page(u),errs=S.errs;
let bad=0;const ok=(n,v,x)=>{const p=typeof x==='function'?!!x(v):JSON.stringify(v)===JSON.stringify(x);if(!p)bad++;console.log((p?'  ok  ':'FAIL  ')+n+': '+JSON.stringify(v).slice(0,300)+(p?'':'   expected '+(typeof x==='function'?x.toString():JSON.stringify(x)).slice(0,300)))};
const p=await pg('/v9.html');await p.waitForFunction(()=>window.__e&&!window.__e('loading'),null,{timeout:60000});const e=s=>p.evaluate(s=>window.__e(s),s);
// some building on solid ground of the old world
const base=JSON.parse(await e(`(()=>{mode='survival';const x=Math.floor(pos[0]),z=Math.floor(pos[2]);const Y=50;for(let dz=-6;dz<=6;dz++)for(let dx=-6;dx<=6;dx++)for(let y=Y;y<Y+5;y++)setBlock(x+dx,y,z+dz,y===Y?STONE:AIR,0,true);const P=(dx,b,m=0,dy=1,dz=0)=>setBlock(x+dx,Y+dy,z+dz,b,m,true);
 P(-5,TORCH,0);P(-4,CHEST,4);P(-3,FURNACE,5);P(-2,DOOR,2);P(-2,DOOR,2|8,2);P(-1,SLAB_S);P(0,SLAB_P);P(1,BED);P(2,WOOL);P(3,GLASS);P(4,LEAVES);P(5,TABLE);setBlock(x-5,Y,z+2,FARMLAND,0,true);P(-5,WHEAT,5,1,2);P(0,LOG,0,1,3);P(1,LADDER,1,1,3);P(4,LOG,0,1,4);P(4,LEAVES,0,2,4);P(-3,SNOWGRASS,0,1,4);P(-1,BRICK,0,1,4);
 chests.set(gk(x-4,Y+1,z),[{id:DIAMOND,n:12},{id:IPICK,n:1,d:100},...new Array(25).fill(null)]);const f=furnAt(gk(x-3,Y+1,z));f.slot=f.slot;inv.fill(null);inv[0]={id:DPICK,n:1,d:900};inv[1]={id:COBBLE,n:33};inv[5]={id:APPLE,n:4};inv[20]={id:TORCH,n:17};pos[0]=x+.5;pos[1]=Y+1;pos[2]=z+3.5;hp=13;food=15;saveNow();return JSON.stringify([x,Y,z,seed,Object.keys(f)])})()`));console.log('old base',base);
const dump=async(E,list)=>JSON.parse(await E(`(()=>{const o={};for(const[cx,cz]of ${JSON.stringify(list)}){const c=genChunk(cx,cz);let h=0;for(let i=0;i<16384;i++)h=(Math.imul(h,31)+c.b[i])|0;let up=0;for(let i=16384;i<c.b.length;i++)if(c.b[i])up++;o[cx+','+cz]=[h,up]}return JSON.stringify(o)})()`));
const C=[];const c0=base[0]>>4,c1=base[2]>>4;for(let i=0;i<40;i++)C.push([(i*37+11)%142,(i*53+7)%142]);C.push([c0,c1]);
// the pieces of land that the house stands on; it can reach over an edge
const own=new Set();for(const a of[-6,6])for(const b of[-6,6])own.add(((base[0]+a)>>4)+','+((base[2]+b)>>4));
const A={};for(const s of[base[3],12345,777,20261214]){A[s]=await(async()=>{await e(`seed=${s};initNoise&&initNoise()`).catch(()=>{});return dump(e,C)})()}
await e(`seed=${base[3]};typeof initNoise==='function'&&initNoise();saveNow()`);const raw=await e(`localStorage.getItem(KEY)`);await p.close({runBeforeUnload:false});
const q=await S.page('/new.html',()=>{if(window.__raw===undefined)window.__raw=localStorage.getItem('cubeland-save-v2')}); // what is there before the new version starts (the old one may have saved once more while it closed)
await q.waitForFunction(()=>window.__e&&window.__e('$("load").hidden'),null,{timeout:60000});const E=s=>q.evaluate(s=>window.__e(s),s),J=async c=>JSON.parse(await E(`JSON.stringify((()=>{${c}})())`));
ok('the old world is in the list',await J('return worlds.map(w=>[w.name,w.gen,w.mode])'),[['내 월드',1,0]]);ok('the old save is still there',(await E('LSget(V9KEY)===window.__raw&&!!window.__raw'))&&raw.length>100,true);
await q.screenshot({path:D+'shots/'+(process.env.BR||'')+'mig0.png'});await E('play(worlds[0].id)');await q.waitForFunction(()=>!window.__e('loading')&&!window.__e('title'),null,{timeout:60000});await q.waitForTimeout(1200);
ok('health, food, place',await J('return [Math.round(pl.hp),pl.food,fl(pos[0]),fl(pos[1]),fl(pos[2]),MODE]'),v=>v[0]>=13&&v[1]===15&&v[2]===base[0]&&v[3]===base[1]+2&&v[4]===base[2]+3&&v[5]===0);
ok('bag (wear is kept)',await J('return [inv[0],inv[1],inv[5],inv[20],IT[DPICK].dur]'),v=>v[0].d===v[4]-900&&v[1].n===33&&v[2].n===4&&v[3].n===17);
ok('blocks',await J(`const x=${base[0]},Y=${base[1]},z=${base[2]};const L=[];for(let d=-5;d<=5;d++)L.push([get(x+d,Y+1,z),metaAt(x+d,Y+1,z)]);return L`),v=>v[0][0]===15&&v[1][1]===4&&v[2][1]===5&&v[3][1]===2&&v[9][1]===8);
ok('leaves by a trunk may decay, others not',await J(`const x=${base[0]},Y=${base[1]},z=${base[2]};return [metaAt(x+4,Y+1,z),metaAt(x+4,Y+2,z+4)]`),[8,0]);
ok('chest',await J(`const t=tiles.get(gk(${base[0]}-4,${base[1]}+1,${base[2]}));return t.s.slice(0,2)`),v=>v[0].n===12&&v[1].d===150);
for(const s of Object.keys(A)){const B=await dump(async c=>{await E(`world.temp=true;title=true;seed=${s};GEN=1;SEA=24;initNoise();colCache.clear();mods=new Map()`);return E(c)},C);let d=[];for(const k in B)if(B[k][0]!==A[s][k][0]||B[k][1]){if(own.has(k))continue;d.push(k)}ok('terrain of seed '+s+' unchanged ('+C.length+' pieces)',d,[])}
await q.screenshot({path:D+'shots/'+(process.env.BR||'')+'mig1.png'});await S.close();console.log(bad?bad+' FAILED':'all passed',errs.length?JSON.stringify(errs).slice(0,1200):'no page errors');process.exit(0)})().catch(e=>{console.log('CRASH',e.message.slice(0,1200));process.exit(1)});
