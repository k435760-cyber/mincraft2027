// ---------- One step: twenty times a second ----------
// every part stands alone (lone): a fault in one of them must not take the others and the picture with it
const STEPS=[inputTick,camTick,actTick,playerTick,()=>{snowTop=-9},healthTick,frostTick,honeySide,mapTick,sleepTick,handTick,
  ()=>{for(let i=0;i<mobs.length;i++)lone(mobTick,mobs[i])},entTick,()=>{if(pl.ride)for(const i of[0,1,2])pos[i]=pl.ride.p[i]+(i===1?seatY(pl.ride):0);for(const e of ents)if(e.stuck&&e.pick)arrowPick(e)},
  partTick,worldTick,skyTick,spawnTick,travelTick,rainTick,nearTick,discTick,settle,()=>{if(awaitGround)groundReady();else if(later.length)placeLater()},
  uiTick,hudTick,ringTick,lineTick,atkTick,efTick,goalTick,
  ()=>{if(tickN%10===0){musicTick();touchState();keepOn();const s=pl.sleep>0;$('wake').hidden=!s||!touchMode}
    $('dark').style.opacity=pl.sleep?Math.min(.94,pl.sleep/90):0}];
function tick(){tickN++;for(const f of STEPS)lone(f)}
// ---------- drawing faster when the machine is slow ----------
let a0=1,qT=0,qN=0,qWas=0,qGood=0,qUp=0,qWait=0;
function setAuto(n){autoQ=n;resK=[1,1,.85,.7,.55][n];qT=qN=0}
function tune(ms){if(opt.quality!=='auto'||loading||title||scr||document.hidden){qT=qN=0;return}if(ms>200)return;qT+=ms;qN++;if(qT<(a0?1500:3000))return;a0=0;const a=qT/qN,was=qWas;qT=qN=qWas=0;
  if(was&&was/a<1.05&&autoQ){setAuto(autoQ-1);qWait=15;return} // that step did not help (a power saver, say): take it back and wait a minute
  if(qWait>0)qWait--;
  if(a>(touchDev?20.5:28)&&autoQ<4){if(!qWait){qWas=a;setAuto(autoQ+1)}qGood=0}else if(a<17.4&&autoQ&&qUp<2){if(++qGood>4){qGood=0;qUp++;setAuto(autoQ-1)}}else qGood=0}
// ---------- every picture ----------
let lastF=0,acc=0,dbgT=0,vigT='',coldT=0;
function frame(now){requestAnimationFrame(frame);const ms=Math.min(250,Math.max(0,now-lastF));lastF=now;if(document.hidden||glLost)return;
  try{lookFrame(ms);lone(streamWorld,loading?18:title?6:touchDev?4:6);
    if(loading){const p=nearProgress();if(world)setLoad(loadEl.hidden?'세계를 불러오는 중':$('loadT').textContent,p);if(p>=1){loading=false;setLoad(null);acc=0;if(awaitGround)groundReady();if(loadDone){const f=loadDone;loadDone=null;f()}}}
    if(!paused()){acc+=ms/50;let n=0;while(acc>=1&&n<10){acc-=1;tick();n++;if(paused())break}if(acc>=1)acc=0;alpha=acc}
    else if(title){titleY+=ms*.00004;hudTick();if(now-dbgT>500){dbgT=now;musicTick();ambRain(0);atkTick();efTick();$('dark').style.opacity=0}}
    else if(now-dbgT>500){ambRain(0);musicTick()}
    if(softLock&&locked&&playing()){const m=70,k=ms*.0022,w=innerWidth,h=innerHeight;if(mouseX<m)yaw+=k*(1-mouseX/m);if(mouseX>w-m)yaw-=k*(1-(w-mouseX)/m);if(mouseY<m*.6)pitch=Math.min(1.57,pitch+k*.6);if(mouseY>h-m*.4)pitch=Math.max(-1.57,pitch-k*.6)}
    if(playing()&&!pl.dead){const k=ms*.0024,q=c=>keys.has(c)?1:0;yaw+=(q('ArrowLeft')-q('ArrowRight'))*k;pitch=clamp(pitch+(q('ArrowUp')-q('ArrowDown'))*k,-1.57,1.57)}}catch(e){oops(e)}
  try{drawFrame(alpha,now)}catch(e){oops(e);GHOST=false;SINK=null;dyN=0}
  msAvg+=(ms-msAvg)*.05;fpsN++;if(now-fpsT>1000){fps=Math.round(fpsN*1000/(now-fpsT));fpsN=0;fpsT=now}tune(ms);
  if(now-dbgT>120){dbgT=now;dbgDraw();resumeEl.hidden=!(playing()&&!locked&&!touchMode&&!padOn&&!pl.dead);const v=title||pl.dead||!survival()?'':pl.hp<=4?'low':'',cold=title||pl.dead?0:clamp((pl.froz||0)/140,0,1);if(cold!==coldT){coldT=cold;$('frost').style.opacity=cold}if(v!==vigT){vigT=v;$('vig').className=v}}
  if(world&&!world.temp&&!title&&!loading&&now-lastSave>20000&&(worldTouched||now-lastSave>60000))saveWorld()}
// a fault must not stop the game: it is told once, the rest goes on
const oopsL=new Set();function oops(e){const m=String(e&&e.message||e);if(oopsL.has(m))return;oopsL.add(m);console.error(e);if(oopsL.size<4)note('게임 안에서 문제가 생겼어요: '+m,'bad')}
document.addEventListener('visibilitychange',()=>{if(document.hidden){releaseKeys();if(!title&&!loading)saveWorld();if(AC&&AC.state==='running')AC.suspend().catch(()=>{})}else{lastF=performance.now();acc=0;if(everSound)soundUp()}});
addEventListener('pagehide',()=>{if(!title&&!loading)saveWorld()});{const f=()=>{sizeUI();layPad();if(padEd)padEd.sync()};addEventListener('resize',f);addEventListener('orientationchange',()=>setTimeout(f,120))}let everSound=false;addEventListener('pointerup',()=>{if(!everSound||AC&&AC.state!=='running'){everSound=true;audioOn()}},{capture:true});
// iPhones can leave the page pushed up after the keys on the screen have gone
addEventListener('focusout',()=>setTimeout(()=>{const a=document.activeElement;if(!a||!/^(INPUT|TEXTAREA)$/.test(a.tagName))scrollTo(0,0)},80));
// ---------- the browser took the graphics away (a phone that was in another app, say): make everything again ----------
let glLost=false,lostT=0;
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();glLost=true;releaseKeys();if(!title&&!loading)saveWorld();setLoad('그래픽을 되살리는 중',0);clearTimeout(lostT);lostT=setTimeout(()=>setLoad('그래픽이 멈췄어요. 여기를 누르면 새로고침하고 이어서 할 수 있어요.',1),6000)});
cv.addEventListener('webglcontextrestored',()=>{clearTimeout(lostT);for(const f of GLI)f();gpuBytes=0;shOn=false;for(const c of chunks.values()){c.m.fill(null);c.dirty=255;c.shown=0}dirtyC.clear();urgent.clear();mi=0;setLoad('그래픽을 되살리는 중',0);loading=true;glLost=false});
loadEl.addEventListener('click',()=>{if(glLost)location.reload()});
if('serviceWorker' in navigator&&window.top===window&&(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1'))navigator.serviceWorker.register('sw.js').catch(()=>{});
// ---------- Start ----------
(async()=>{applyOpts();setLoad('준비하는 중',0);document.body.classList.add('title');try{await document.fonts.load('12px CubePixel')}catch(e){}await kvOpen();let old=null;try{old=await moveOld()}catch(e){console.error(e)}await loadList();await titleScene();
  // the land behind the title comes first, for a moment at most
  for(const t=performance.now();nearProgress()<.8&&performance.now()-t<2500;){streamWorld(40);setLoad('준비하는 중',nearProgress());await new Promise(r=>setTimeout(r))}
  scr='title';paintMenu();setLoad(null);requestAnimationFrame(t=>{lastF=t;frame(t)});if(old)note('예전에 하던 세계를 ‘내 월드’로 옮겨 왔어요')})();
