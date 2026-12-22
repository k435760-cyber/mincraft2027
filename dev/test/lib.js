const {chromium}=require('playwright');const D=__dirname+'/';
// open({ctx,init,url}) -> page helpers; e('code') runs inside the game
async function open(o={}){const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});const ctx=await b.newContext(o.ctx||{viewport:{width:1100,height:650}});const p=await ctx.newPage();const errs=[];
  p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,400))});p.on('pageerror',e=>errs.push('PAGE '+(e.stack||e.message).slice(0,500)));await p.addInitScript(()=>{const r=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>r(()=>{const go=()=>window.__hold?setTimeout(go,30):f(performance.now());go()})});if(o.init)await p.addInitScript(o.init);const t0=Date.now();await p.goto(o.url||'file://'+D+'test.html');
  await p.waitForFunction(()=>window.__e&&window.__e('$("load").hidden'),null,{timeout:60000});const e=s=>p.evaluate(s=>window.__e(s),s);
  // a fresh world without clicking through the menus
  const start=async(q={})=>{await e(`makeWorld({name:'t',seed:${q.seed??12345},mode:${q.mode??0},diff:${q.diff??2}})`);await p.waitForFunction(()=>!window.__e('loading')&&!window.__e('title'),null,{timeout:90000})};
  // a stone floor high in the air; ticks are then run by hand
  const arena=async(R=20)=>{await p.evaluate(()=>{window.__hold=true});await p.waitForTimeout(60);await e(`(()=>{const bx=fl(pos[0]),bz=fl(pos[2]);window.$o=[bx,100,bz];for(let z=-${R};z<=${R};z++)for(let x=-${R};x<=${R};x++){for(let y=90;y<126;y++)setBlock(bx+x,y,bz+z,y===100||y===99?STONE:AIR,0,1)}
    window.$at=(x=0,y=1,z=0)=>[$o[0]+x,$o[1]+y,$o[2]+z];window.$s=(x,y,z,b,m=0,q=0)=>setBlock($o[0]+x,$o[1]+y,$o[2]+z,b,m,q);window.$b=(x,y,z)=>get($o[0]+x,$o[1]+y,$o[2]+z);window.$m=(x,y,z)=>metaAt($o[0]+x,$o[1]+y,$o[2]+z);
    window.$p=(x=0,y=1,z=0)=>{placePlayer($o[0]+x+.5,$o[1]+y,$o[2]+z+.5);pl.ground=true;pl.fallD=0;yaw=0;pitch=0;releaseKeys();pl.sprint=false;pl.fly=false;pl.hp=20;pl.food=20;pl.sat=5;pl.exh=0;pl.fire=0;pl.inv=0;pl.air=300;pl.ef={};if(pl.dead){pl.dead=false;hideMenu();awaitGround=false;pendingSpawn=null}};window.$t=(n=1,f)=>{for(let i=0;i<n;i++){tick();if(f)f(i)}};mobs.length=0;rules.noMobs=true;inv.fill(null);off[0]=null;arm.fill(null);$p()})()`)};
  const R=[];const ok=(name,v,exp,tol=0)=>{const p=typeof exp==='function'?!!exp(v):typeof exp==='number'?Math.abs(v-exp)<=tol:JSON.stringify(v)===JSON.stringify(exp);R.push(p);console.log((p?'  ok  ':'FAIL  ')+name+': '+JSON.stringify(v)+(p?'':'   expected '+(typeof exp==='function'?exp.toString().slice(0,80):JSON.stringify(exp))))};
  const end=async()=>{console.log(`${R.filter(x=>x).length}/${R.length} passed`,errs.length?'ERRORS '+JSON.stringify([...new Set(errs)]).slice(0,1500):'no page errors');await b.close()};
  return{b,ctx,p,e,errs,start,arena,ok,end,loadMs:Date.now()-t0}}
module.exports={open,D};
