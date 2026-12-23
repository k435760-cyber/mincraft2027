// random keys, looks, clicks and windows; nothing may throw, no NaN, no lost blocks of state
const {open}=require('./lib.js');const sd=+process.argv[2]||1,mode=+process.argv[3]||0,phone=process.argv[4]==='phone';(async()=>{const g=await open({ctx:phone?{viewport:{width:390,height:664},hasTouch:true,isMobile:true,deviceScaleFactor:1}:{viewport:{width:420,height:300}}}),{e,ok}=g;await g.start({mode,diff:3,seed:sd*771});await g.p.evaluate(()=>{window.__hold=true});await g.p.waitForTimeout(60);
const T0=Date.now();const r=JSON.parse(await e(`(()=>{const R=rng(${sd}*7919+13),pickR=a=>a[R()*a.length|0],K=['KeyW','KeyA','KeyS','KeyD','Space','ShiftLeft','ControlLeft'];const items=Object.keys(IT).map(Number).filter(i=>IT[i].name&&i<900),blocks=[];for(let b=1;b<B.length;b++)if(B[b]&&B[b].name&&!LIQ[b]&&b!==FIRE)blocks.push(b);
 const bad=[];const chk=(w)=>{const L=[pos,vel,[pl.hp,pl.food,pl.sat,pl.xp,pl.lvl,yaw,pitch]];if(!L.every(a=>a.every(Number.isFinite)))bad.push(w+' NaN');for(const m of mobs)if(!m.p.every(Number.isFinite)||!m.v.every(Number.isFinite))bad.push(w+' mob NaN '+m.k);for(const q of ents)if(!q.p.every(Number.isFinite))bad.push(w+' ent NaN '+q.t);for(const s of[...inv,...arm,off[0]])if(s&&(!(s.n>0)||s.n>maxStack(s.id)||!Number.isInteger(s.n)||s.d!==undefined&&!(s.d>=0)))bad.push(w+' stack '+JSON.stringify(s));if(bad.length>5)throw new Error('stop')};
 const N={};const did=k=>N[k]=(N[k]||0)+1;let n=0,errsN=[];const t0=performance.now();
 while(performance.now()-t0<${+process.argv[5]||32}000){n++;const w=R();try{
  if(w<.30){for(const k of K)if(R()<.3)keys.add(k);else keys.delete(k);did('keys')}
  else if(w<.45){yaw+=(R()-.5)*3;pitch=clamp(pitch+(R()-.5)*1.6,-1.57,1.57);did('look')}
  else if(w<.55){const id=R()<.55?pickR(items):pickR(blocks);const v=(info(id)&&info(id).vn?ri(info(id).vn.length)*1000:0);inv[sel]={id:id+v,n:1+(R()*maxStack(id)|0)};did('item')}
  else if(w<.58){off[0]=R()<.5?null:{id:pickR(items),n:1};did('offhand')}
  else if(w<.66){sel=R()*9|0;did('slot')}
  else if(w<.82){const down=R()<.6?1+(R()*40|0):1;const L=R()<.5;let f=true;for(let i=0;i<down;i++){findAim();if(L)mineTick(true);else{useTick(true,f)}f=false;tick();frameN2=0}mineTick(false);useTick(false);did(L?'mine':'use')}
  else if(w<.85){attack();did('attack')}
  else if(w<.88){if(ui.open){for(let i=0;i<30&&ui.open;i++){const s=pickR(ui.slots);if(s)press(s,R()<.6?0:2,R()<.3);if(R()<.1){ui.hov=pickR(ui.slots);swapWith(ui.hov,inv,R()*9|0);refresh()}if(R()<.05){lastC={s:null,t:0};gather()}if(R()<.1&&ui.grid){const r=pickR(RECIPES);fillRecipe(r,R()<.5)}if(ui.off&&R()<.2)enchPick(R()*3|0)}ui.hov=null;}did('ui');if(ui.open)closeUI();else{const q=R();if(q<.6)openUI(q<.3?'inv':'craft');else{const X=fl(pos[0]),Y=fl(pos[1]),Z=fl(pos[2]);const b=pickR([CHEST,FURNACE,ENCHTABLE,ANVIL,BARREL,SMOKER,GRINDSTONE,CUTTER,BREWER,LOOM,CARTO,HOPPER,DISPENSER,DPOT,WSHELF]);if(setBlock(X,Y+2,Z,b,4)){useBlock({p:[X,Y+2,Z],b,m:4,f:2,n:[0,1,0],at:[X,Y+2,Z]})}}}}
  else if(w<.90){if(ui.open)closeUI();dayT+=R()*6000|0;did('time')}
  else if(w<.915){isRain=R()<.5;isThun=R()<.5;did('weather')}
  else if(w<.93){const k=pickR(FR);spawnMob(k,pos[0]+R()*8-4,pos[1]+1,pos[2]+R()*8-4);did('mob')}
  else if(w<.94){explode(pos[0]+R()*10-5,pos[1]+R()*4-2,pos[2]+R()*10-5,2+R()*3,{fire:R()<.3});did('boom')}
  else if(w<.95){placePlayer(pos[0]+R()*30-15,20+R()*70,pos[2]+R()*30-15);did('tp')}
  else if(w<.96){third=R()*3|0;did('view')}
  else if(w<.97){MODE=R()<.5?0:1;if(!MODE)pl.fly=false;did('mode');MODE=${mode}}
  else if(w<.975){streamWorld(20);did('stream')}
  else if(w<.98){addEf(pickR(Object.keys(EFN)),200,R()*3|0);did('effect')}
  if(pl.dead&&R()<.2){respawn();hideMenu();did('respawn')}
  if(ui.open&&R()<.3)closeUI();if(scr&&scr!=='dead')hideMenu();
  const q=1+(R()*8|0);for(let i=0;i<q;i++)tick();if(n%6===0){streamWorld(12);drawFrame(R(),performance.now())}
  chk(w.toFixed(2))}catch(x){errsN.push((x.stack||x.message).slice(0,420));if(errsN.length>3)break}}
 keys.clear();return JSON.stringify({n,ticks:tickN,N,bad,errs:errsN,mobs:mobs.length,ents:ents.length,chunks:chunks.size,plans:typeof plans!=='undefined'?plans.length:0})})()`));
console.log(`seed ${sd} mode ${mode} ${phone?'phone ':''}steps ${r.n} ticks ${r.ticks} mobs ${r.mobs} ents ${r.ents} chunks ${r.chunks}`);ok('no exceptions',r.errs,[]);ok('no NaN or broken stacks',r.bad,[]);await g.end()})().catch(e=>{console.log('CRASH',e.message.slice(0,1500));process.exit(1)});
