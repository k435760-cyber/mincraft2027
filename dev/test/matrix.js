// every thing used on every block: node matrix.js PART PARTS [creative]
const {open}=require('./lib.js');const part=+process.argv[2]||0,parts=+process.argv[3]||4,cr=process.argv[4]==='creative';(async()=>{const g=await open({ctx:{viewport:{width:420,height:300}}}),{e,ok}=g;await g.start({mode:cr?1:0,diff:2,seed:771});await g.arena(7);
const r=JSON.parse(await e(`(()=>{const R=rng(${part}*77+5),pick=a=>a[R()*a.length|0];dayT=6000;const items=Object.keys(IT).map(Number).filter(i=>IT[i].name),blk=[];for(let b=1;b<B.length;b++)if(B[b]&&B[b].name&&!LIQ[b])blk.push(b);blk.push(WATER,LAVA);
const things=[...new Set([...items,...blk.filter(b=>B[b].name&&!LIQ[b]&&bs(itemOfB(b,0)||0)===b)])];const mine_=blk.filter((_,i)=>i%${parts}===${part});const bad={},ex={};let n=0,acted=0;const fault=(w,x)=>{bad[w]=(bad[w]||0)+1;if(bad[w]<=25)(ex[w]=ex[w]||[]).push(String(x).slice(0,300))};
const VAR=id=>info(id)&&info(id).vn?info(id).vn.length:1,nm=id=>nameOf(id)+'('+id+')';
// the place is a small room: floor, the block, air around
// thrown, scattered or drawn on at once; or put into a frame or on a stand that was still there
const who=()=>ents.map(q=>q.t).sort().join()+mobs.map(m=>[m.k,m.lead?1:0,m.sad,m.owner,m.age<0,m.love>0,m.nm,m.hp].join()).join('|');
const GONE=new Set([EGG,SNOWBALL,SPLASH,XPB,BONEMEAL,MAP,534]),kept=id=>[...tiles.values()].some(t=>t.s&&t.s.some(q=>q&&q.id===id))||ents.some(q=>q.t==='stand'&&[q.hand,...q.arm].some(a=>a&&a.id===id));
const BX=[-2,2],hash=()=>{let h='';for(let y=-1;y<=3;y++)for(let z=-3;z<=1;z++)for(let x=-2;x<=2;x++)h+=$b(x,y,z)+'.'+$m(x,y,z)+',';return h};
const clean=()=>{if(ui.open)closeUI();if(scr)hideMenu();if(pl.ride)dismount();for(let y=-1;y<=4;y++)for(let z=-4;z<=2;z++)for(let x=-3;x<=3;x++){const w=y<0?STONE:AIR;if($b(x,y+1,z)!==w||$m(x,y+1,z)){const k=gk($o[0]+x,$o[1]+y+1,$o[2]+z);if(tiles.has(k)){const t=tiles.get(k);if(t.s)t.s.fill(null);tiles.delete(k)}$s(x,y+1,z,w,0,1)}}mobs.length=0;ents.length=0;pl.dead=false};
const t0=performance.now();const lim=55000;let stop='';
for(const b of mine_){const V=VAR(b)>1?R()*VAR(b)|0:0;for(const id0 of things){if(performance.now()-t0>lim){stop='time at '+b;break}
  const id=id0+(VAR(id0)>1&&id0<900?1000*(R()*VAR(id0)|0):0);n++;
  if($b(0,1,-2)!==b||n%7===0){clean();if(b===WATER||b===LAVA)$s(0,1,-2,b,0,1);else{let m=0;try{m=b===DOOR||b===IRONDOOR?0:[0,0,1,2,4][R()*5|0]}catch(_){}for(const G of[STONE,GRASS,SAND,FARMLAND,LOG,WATER]){$s(0,0,-2,G,0,1);if(stays($o[0],$o[1]+1,$o[2]-2,b,m))break}$s(0,1,-2,b,m,1)}}
  pl.hp=20;pl.food=10;pl.sat=0;pl.ef={};pl.air=300;useWait=0;endUse();holdOff=false;pl.useT=0;mine.p=null;inv.fill(null);off[0]=null;arm.fill(null);sel=0;const mx=maxStack(id);inv[0]=mk(id,Math.min(3,mx));if(id===BOW||id===CROSSBOW)inv[5]=mk(ARROW,5);
  placePlayer($o[0]+.5,$o[1]+1,$o[2]+.5);pl.ground=true;vel[0]=vel[1]=vel[2]=0;yaw=0;pitch=-.62+(R()-.5)*.2;pl.sneak=R()<.25;const w0=who(),h0=hash(),n0=inv[0].n,e0=ents.length,m0=mobs.length,food0=pl.food;let threw=false;
  try{findAim();useTick(true,true);for(let i=0;i<2;i++)tick();useTick(false)}catch(x){threw=true;fault('throws '+x.message.slice(0,80),nm(id)+' on '+nm(b)+' '+(x.stack||'').split(String.fromCharCode(10)).slice(1,4).map(l=>l.trim().slice(0,60)).join('<'))}
  if(threw){clean();continue}
  const s=inv[0],cnt=countOf(id)+arm.filter(q=>q&&q.id===id).length,ch=hash()!==h0,did=ch||ents.length!==e0||mobs.length!==m0||pl.food!==food0||ui.open||scr||pl.useT>0||pl.ride||Object.keys(pl.ef).length;if(did)acted++;
  if(!${cr}&&cnt<n0&&!did&&!tiles.has(gk($o[0],$o[1]+1,$o[2]-2))&&!GONE.has(bs(id))&&!(bs(id)===SNOWLAYER&&(lightAt($o[0],$o[1]+1,$o[2]-1)&15)>11)&&!kept(id)&&who()===w0&&b!==COMPOSTER&&!inv.some((q,i)=>i&&q||q&&i===0&&q.id!==id))fault('used up for nothing',nm(id)+' on '+nm(b)+' '+n0+'->'+cnt+' '+JSON.stringify(inv.filter(Boolean)));
  if(!${cr}&&cnt>n0)fault('more than before',nm(id)+' on '+nm(b)+' '+n0+'->'+cnt);if(${cr}&&s&&s.id===id&&s.n<n0)fault('used up in creative',nm(id)+' on '+nm(b));
  if(!${cr}&&ch&&isBlk(id)&&bs(id)!==STONE&&cnt===n0&&!ui.open){const L=[];for(let y=0;y<=3;y++)for(let z=-3;z<=1;z++)for(let x=-2;x<=2;x++)if($b(x,y,z)===bs(id)&&!(x===0&&y===1&&z===-2))L.push([x,y,z]);if(L.length&&b!==bs(id)&&(b!==GRASS&&b!==DIRT))fault('laid for nothing',nm(id)+' on '+nm(b)+' '+JSON.stringify(L))}
  for(const q of[...inv,off[0]])if(q&&(!(q.n>0)||q.n>maxStack(q.id)||!Number.isInteger(q.n)||!nameOf(q.id)||nameOf(q.id)==='undefined'))fault('broken stack',nm(id)+' on '+nm(b)+' '+JSON.stringify(q));
  if(![...pos,...vel,pl.hp].every(Number.isFinite))fault('NaN',nm(id)+' on '+nm(b));
  if(ents.length>40)ents.length=0;if(mobs.length>12)mobs.length=0}if(stop)break}
return JSON.stringify({n,acted,stop,bad,ex,blocks:mine_.length,things:things.length})})()`).catch(x=>JSON.stringify({err:x.message.slice(0,900)})));
if(r.err)console.log('CRASH',r.err);else{console.log(`part ${part}/${parts}${cr?' creative':''}: ${r.n} uses (${r.things} things, ${r.blocks} blocks), ${r.acted} did something ${r.stop}`);for(const k in r.ex){console.log('##',k,r.bad[k]);for(const x of r.ex[k])console.log('   ',x)}ok('no faults',r.bad,{})}await g.end()})().catch(e=>{console.log('CRASH',e.message.slice(0,1500));process.exit(1)});
