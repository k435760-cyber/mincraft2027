// every block kind in every state: broken, flooded, pushed, blown up, burnt, left alone for a while. node blocks.js PART PARTS [creative]
const {open}=require('./lib.js');const part=+process.argv[2]||0,parts=+process.argv[3]||4,cr=process.argv[4]==='creative';(async()=>{const g=await open({ctx:{viewport:{width:420,height:300}}}),{e,ok}=g;await g.start({mode:cr?1:0,diff:2,seed:771});await g.arena(9);
let last='',cnt=0,pc=-1;g.p.on('console',m=>{const t=m.text();if(t.startsWith('@@')){last=t;cnt++}});const iv=setInterval(()=>{if(cnt===pc&&cnt>0){console.log('HANGS at',last);process.exit(1)}pc=cnt},9000);
const r=JSON.parse(await e(`(()=>{const R=rng(${part}*91+3),pick=a=>a[R()*a.length|0];dayT=6000;const bad={},ex={};let n=0;const fault=(w,x)=>{bad[w]=(bad[w]||0)+1;if(bad[w]<=12)(ex[w]=ex[w]||[]).push(String(x).slice(0,330))};
const blk=[];for(let b=1;b<B.length;b++)if(B[b]&&B[b].name)blk.push(b);const mine_=blk.filter((_,i)=>i%${parts}===${part});const nm=(b,m)=>B[b].name+'('+b+':'+m+')';
const clean=()=>{if(ui.open)closeUI();if(scr)hideMenu();for(let y=-1;y<=6;y++)for(let z=-6;z<=6;z++)for(let x=-6;x<=6;x++){const w=y<=0?STONE:AIR;if($b(x,y,z)!==w||$m(x,y,z)){const k=gk($o[0]+x,$o[1]+y,$o[2]+z);if(tiles.has(k)){const t=tiles.get(k);if(t.s)t.s.fill(null);tiles.delete(k)}$s(x,y,z,w,0,1)}}mobs.length=0;ents.length=0;pl.dead=false;if(scr)hideMenu();updQ.length=0;pl.fire=0};
const count=()=>{const c={};for(const q of ents)if(q.t==='item'&&!q.dead)c[q.s.id]=(c[q.s.id]||0)+q.s.n;return c};
const check=(w,b,m)=>{for(const q of ents)if(q.t==='item'){const s=q.s;if(!s||!(s.n>0)||s.n>maxStack(s.id)||!Number.isInteger(s.n)||!nameOf(s.id)||/undefined/.test(nameOf(s.id)))fault('broken item',w+' '+nm(b,m)+' '+JSON.stringify(s))}for(const q of ents)if(![...q.p,...q.v].every(Number.isFinite))fault('NaN',w+' '+nm(b,m)+' '+q.t);if(![...pos,...vel,pl.hp].every(Number.isFinite))fault('NaN me',w+' '+nm(b,m));
  for(let y=0;y<=6;y++)for(let z=-6;z<=6;z++)for(let x=-6;x<=6;x++){const q=$b(x,y,z);if(!B[q]&&q!==AIR){fault('unknown block',w+' '+nm(b,m)+' '+q)}}};
const D6=new Set([LEVER,BUTTON,WBUTTON,PISTON,PISTON_HEAD,HOPPER,DISPENSER,DROPPER,OBSERVER,BARREL,CROD,AMCLUST,FRAME]),TT=new Set([TORCH,CTORCH,REDTORCH,REDTORCH_OFF]),H4=new Set([FURNACE,FURNACE_ON,SMOKER,SMOKER_ON,BLAST,BLAST_ON,CHEST,CCHEST,HIVE,JACKO]);
// only states that can come up in play
const legal=(b,m)=>TT.has(b)?m%5:D6.has(b)?(m&7)>5?m&~7|(m&7)-3:m:H4.has(b)?m&~7|[0,1,4,5][m&3]:b===PUMPKIN?(m&1?1+[0,1,4,5][m>>1&3]:0):b===LADDER?1+m%4:b===RAIL?m%10:isSRail(b)?m&8|(m&7)%6:b===SIGN||b===BANNER?m&16?m&~15|m&3:m:b===CAKE?m%7:b===PAINT?m&3:m;
const DO={
 breaks(b,m){breakBlock(...$at(0,1,-2));$t(2);if($b(0,1,-2)===b&&!UNBREAK(b)&&!LIQ[b])fault('stands after breaking',nm(b,m))},
 ground(b,m){$s(0,0,-2,AIR);$t(6)},
 water(b,m){$s(1,1,-2,WATER,0);$t(22)},
 waterabove(b,m){$s(0,2,-2,WATER,0);$t(16)},
 lava(b,m){$s(1,1,-2,LAVA,0);$t(34)},
 push(b,m){$s(-1,1,-2,PISTON,0);$s(-1,1,-1,REDTORCH,0);$t(6);$s(-1,1,-1,AIR,0);$t(6)},
 pull(b,m){$s(-2,1,-2,PISTON,16);$s(-2,1,-1,REDTORCH,0);$t(6);$s(-2,1,-1,AIR,0);$t(6)},
 power(b,m){$s(0,1,-1,REDTORCH,0);$t(8);$s(0,1,-1,AIR,0);$t(8);$s(1,1,-2,LEVER,12);$t(6)},
 boom(b,m){explode(...$at(.5,2.3,-1.5),3);$t(4)},
 fire(b,m){$s(0,2,-2,FIRE,0);$t(50)},
 use(b,m){$p(0,1,0);pitch=-.62;findAim();for(let i=0;i<3;i++){useTick(true,true);$t(1);useTick(false);if(ui.open)closeUI();if(scr)hideMenu()}},
 stand(b,m){$p(0,2.2,-2);$t(12)},
 random(b,m){for(let i=0;i<12;i++){const c=$at(0,1,-2);randomTick(c[0],c[1],c[2],get(...c),metaAt(...c))}$t(3)}};
const names=Object.keys(DO).filter(k=>k!=='boom'||typeof explode==='function').filter(k=>k!=='random'||typeof randomTick==='function');const t0=performance.now();let stop='';
for(const b of mine_){const M=[0];for(let i=0;i<4;i++)M.push(legal(b,R()*64|0));M[0]=legal(b,0);for(const m of[...new Set(M)]){for(const w of names){if(performance.now()-t0>52000){stop='time at '+b;break}n++;console.debug('@@'+w+' '+nm(b,m));clean();if(!${cr})pl.hp=20;$p(0,1,3);inv.fill(null);
  try{$s(0,1,-2,b,m,0);$t(1)}catch(x){fault('throws when put '+x.message.slice(0,70),nm(b,m)+' '+(x.stack||'').split(String.fromCharCode(10)).slice(1,4).map(l=>l.trim().slice(0,60)).join('<'));clean();continue}
  try{DO[w](b,m)}catch(x){fault('throws '+x.message.slice(0,80),w+' '+nm(b,m)+' '+(x.stack||'').split(String.fromCharCode(10)).slice(1,5).map(l=>l.trim().slice(0,60)).join('<'));clean();continue}check(w,b,m);
  // one block never gives more of itself back
  const c=count(),own=c[b]||0;let left=0;for(let y=0;y<=6;y++)for(let z=-6;z<=6;z++)for(let x=-6;x<=6;x++)if($b(x,y,z)===b&&b!==STONE)left++;if(own+left>2&&!LIQ[b]&&b!==FIRE&&b!==STONE&&!GRAV[b]&&b!==VINE&&b!==REDTORCH&&b!==LEVER&&b!==PISTON&&b!==COBBLE&&b!==OBSIDIAN&&b!==AIR&&b!==SNOWLAYER&&b!==CANDLE)fault('more than before',w+' '+nm(b,m)+' items '+own+' blocks '+left)}if(stop)break}if(stop)break}
return JSON.stringify({n,stop,bad,ex,k:mine_.length,names})})()`).catch(x=>JSON.stringify({err:x.message.slice(0,900)})));clearInterval(iv);
if(r.err)console.log('CRASH',r.err);else{console.log(`part ${part}/${parts}${cr?' creative':''}: ${r.n} trials with ${r.k} kinds (${r.names.join(' ')}) ${r.stop}`);for(const k in r.ex){console.log('##',k,r.bad[k]);for(const x of r.ex[k])console.log('   ',x)}ok('no faults',r.bad,{})}await g.end()})().catch(e=>{console.log('CRASH',e.message.slice(0,1500));process.exit(1)});
