// ---------- Keyboard, mouse, touch ----------
let locked=false,softLock=false,everLocked=false,menuAt=0,mL=false,mR=false,mLn=0,mRn=0,wheelA=0,wheelT=0,sprintT=false,wTap=-999,spTap=-999,lastHeld=0,mouseX=0,mouseY=0;
const keys=new Set(),joy={x:0,y:0,run:false,id:null},tb={jump:false,down:false,sneak:false},resumeEl=$('resume');
const playing=()=>!title&&!loading&&!scr&&!ui.open&&!chatOn;
function releaseKeys(){keys.clear();mL=mR=false;mLn=mRn=0;sprintT=false;joy.x=joy.y=0;joy.run=false;tb.jump=tb.down=false;tapHold=null;tapQ=null;tapDir=null;const k=$('knob');if(k)k.style.transform='';for(const b of document.querySelectorAll('#touch .dn'))b.classList.remove('dn')}
// ---------- holding the mouse pointer ----------
function lockFail(){if(everLocked||softLock||document.pointerLockElement||touchMode)return;softLock=true;document.body.classList.add('soft');if(playing()){locked=true;say('마우스를 움직이거나 방향키로 둘러보세요. Esc는 메뉴예요',5)}}
function relock(){if(touchMode)return;if(softLock){locked=true;return}try{const r=cv.requestPointerLock();if(r&&r.catch)r.catch(lockFail)}catch(e){lockFail()}}
function unlockPtr(){if(document.pointerLockElement)try{document.exitPointerLock()}catch(e){}locked=false}
document.addEventListener('pointerlockerror',lockFail);
document.addEventListener('pointerlockchange',()=>{if(softLock)return;locked=document.pointerLockElement===cv;if(locked){everLocked=true;skipM=2}else if(playing()&&!touchMode){menuAt=performance.now();show('pause')}});
let skipM=0;
const look=(dx,dy,k)=>{yaw-=dx*k;pitch=clamp(pitch-dy*k*(opt.invert?-1:1),-Math.PI/2,Math.PI/2);if(yaw>1e4||yaw<-1e4)yaw%=Math.PI*2};
const mouseK=()=>{const f=opt.sens*.6+.2;return f*f*f*(spying()?.15:1.2)*DEG};
document.addEventListener('mousemove',e=>{mouseX=e.clientX;mouseY=e.clientY;if(!locked||!playing()||pl.dead||pl.sleep)return;if(skipM>0){skipM--;return}if(Math.abs(e.movementX)>700||Math.abs(e.movementY)>700)return;look(e.movementX,e.movementY,mouseK())});
cv.addEventListener('mousedown',e=>{audioOn();if(touchMode)return;e.preventDefault();if(!playing()||pl.dead)return;if(!locked){relock();return}const c=kc('Mouse'+e.button);if(!mouseAct(c,true))keyDown(c,e)});
// the three things that mouse buttons do; also when a key was chosen for them
function mouseAct(c,down){if(c==='Mouse0'){mL=down;if(down)mLn++}else if(c==='Mouse2'){mR=down;if(down)mRn++}else if(c==='Mouse1'){if(down)pickBlock()}else return false;return true}
document.addEventListener('mouseup',e=>{const c=kc('Mouse'+e.button);if(!mouseAct(c,false))keys.delete(c)});
document.addEventListener('contextmenu',e=>{if(!/^(INPUT|TEXTAREA)$/.test(e.target.tagName||''))e.preventDefault()});cv.addEventListener('auxclick',e=>e.preventDefault());
document.addEventListener('wheel',e=>{if(!playing()||!e.deltaY)return;const n=performance.now();if(n-wheelT>220)wheelA=0;wheelT=n;wheelA+=e.deltaMode?Math.sign(e.deltaY)*50:e.deltaY;while(Math.abs(wheelA)>=40){const s=Math.sign(wheelA);pickSlot(sel+s);wheelA=Math.abs(wheelA)>=90?0:wheelA-s*40}},{passive:true});
// ---------- keys ----------
const typing=e=>e.target&&(e.target.tagName==='TEXTAREA'||e.target.tagName==='INPUT'&&e.target.type!=='range'&&e.target.type!=='file');
document.addEventListener('keydown',e=>{modK=e.ctrlKey||e.metaKey;if(typing(e))return;if(/^F([1-5]|11)$/.test(e.code)&&!title&&!loading)e.preventDefault();const c=kc(e.code);if(c)keyDown(c,e)});
function keyDown(c,e){
  if(/^F\d+$/.test(c)){if(c==='F11'&&canFull()){e.preventDefault();if(!e.repeat)toggleFull();return}if(c==='F1'||c==='F2'||c==='F3'||c==='F5'){e.preventDefault();if(e.repeat)return;if(c==='F2')takeShot();else if(title||loading)return;else if(c==='F1'){hideUI=!hideUI;document.body.classList.toggle('nohud',hideUI)}else if(c==='F3')dbgOn=!dbgOn;else third=(third+1)%3}return}
  if(loading){if(c==='Space'||c.startsWith('Arrow'))e.preventDefault();return}
  if(scr){if(c==='Escape'&&!e.repeat&&performance.now()-menuAt>250){e.preventDefault();if(scr==='ask')scrA[4](false);else if(scr==='sign')SCR.sign.done();else if(scr!=='dead'&&scr!=='title')back()}return}
  if(ui.open){if(c==='Escape'||c==='KeyE'){e.preventDefault();if(!e.repeat)closeUI()}else if(uiKey(e,c))e.preventDefault();return}
  if(title||chatOn)return;
  if(c==='Space'||c.startsWith('Arrow')||c==='Tab'||c==='AltLeft'||c==='Slash'||c==='Quote'||(e.ctrlKey||e.metaKey)&&!e.altKey)e.preventDefault();
  if(c==='Escape'){if(!e.repeat){menuAt=performance.now();show('pause')}return}
  if(pl.dead)return;if(pl.sleep){if(c==='ShiftLeft'||c==='KeyE'||c==='Space')wake();return}
  if(playing()&&/^Mouse/.test(c)){e.preventDefault();if(!e.repeat)mouseAct(c,true);return}if(e.repeat){if(c==='KeyQ')dropHeld(e.ctrlKey||e.metaKey);return}
  const now=e.timeStamp||performance.now();switch(c){
    case'KeyE':openBag();return;case'KeyT':openChat('');return;case'Slash':openChat('/');return;case'KeyL':show('goals');return;case'KeyQ':dropHeld(e.ctrlKey||e.metaKey);return;case'KeyF':swapHands();return;
    case'KeyW':if(now-wTap<300)sprintT=true;wTap=now;break;case'KeyR':sprintT=true;break;case'Space':if(creative()&&now-spTap<300){toggleFly();spTap=-999}else spTap=now;break}
  if(c.startsWith('Digit')&&c!=='Digit0')pickSlot(+c[5]-1);keys.add(c)}
document.addEventListener('keyup',e=>{modK=e.ctrlKey||e.metaKey;const c=kc(e.code);if(!mouseAct(c,false))keys.delete(c);if(e.code==='AltLeft')e.preventDefault()});
addEventListener('blur',releaseKeys);
addEventListener('beforeunload',e=>{if(!title&&!loading){saveWorld();if(modK||keys.has('ControlLeft')||keys.has('MetaLeft')){e.preventDefault();e.returnValue=''}}});
// ---------- what keys do ----------
function pickSlot(i){i=(i%9+9)%9;if(i===sel)return;sel=i;if(useHand===0)endUse();mine.p=null;mine.k=0;hudDirty=true}
function toggleFly(){if(MODE!==1||pl.ride)return;pl.fly=!pl.fly;if(pl.fly&&pl.ground)vel[1]=.12;tb.sneak=false;touchState()}
function dropHeld(all){const s=held(0);if(!s||gone())return;const n=all?s.n:1;throwOut({...s,n});s.n-=n;if(s.n<=0)setHeld(0,null);hudDirty=true;if(!swingOn)doSwing()}
function swapHands(){const a=inv[sel];inv[sel]=off[0];off[0]=a;endUse();hudDirty=true;sfx('equip',pos,.4)}
// the item that a block in the world would be
function itemOfB(b,m){switch(b){case LOG:case LEAVES:case SAPLING:return b+1000*(m&7);case SLAB_S:case SLAB_P:return b+1000*(m>>2);case DCSLAB:return CSLAB+1000*(m>>2&7);case TRIPW:return STRING;case COCOA:return COCOAB;case BERRY:return BERRIES;case POT:return POTP[m]||POT;case FRAME:{const t=aim&&tiles.get(gk(...aim.p));return t&&t.s[0]?t.s[0].id:FRAME}case DSLAB_S:return SLAB_S+1000*(m>>2);case DSLAB_P:return SLAB_P+1000*(m>>2);case STAIRS_W:case STAIRS_S:case GATE:case BED2:return b+1000*(m>>3);case TRAPDOOR:case DOOR:return b+1000*(m>>4&7);case SIGN:return b+1000*(m>>5);
  case PLANKS:case FENCE:case WALL:case WOOL:case CARPET:case TERRA_D:case CONCRETE:case STAINED:case STONEV:case MINERAL:case FLOWERS:return b+1000*m;case PUMPKIN:return b+(m?1000:0);case PISTON:return b+(m&16?1000:0);case PISTON_HEAD:return PISTON+(m&16?1000:0);
  case FURNACE_ON:return FURNACE;case SMOKER_ON:return SMOKER;case BLAST_ON:return BLAST;case LAMP_ON:return LAMP;case REDTORCH_OFF:return REDTORCH;case REDWIRE:return REDSTONE;case WHEAT:return SEEDS;case CARROTS:return CARROT;case POTATOES:return POTATO;case BEETROOTS:return BEETSEEDS;case PUMPKIN_STEM:return PUMPSEEDS;case MELON_STEM:return MELONSEEDS;case WATER:case LAVA:case FIRE:return 0;default:return b+1000*itemVar(b,m)}}
function pickBlock(){let id=0;if(aimMob)id=aimMob.t==='boat'?(aimMob.s?CBOAT:BOAT)+1000*(aimMob.wv||0):aimMob.t==='cart'?CARTI[aimMob.k||0]:SPAWNEGG+1000*FR.indexOf(aimMob.k);else if(aim)id=itemOfB(aim.b,aim.m);if(!id)return;const i=inv.findIndex(s=>s&&s.id===id);if(i>=0&&i<9){pickSlot(i);return}let j=sel;if(inv[j])for(let k=0;k<9;k++)if(!inv[k]){j=k;break}
  if(i>=9){const a=inv[j];inv[j]=inv[i];inv[i]=a}else if(creative())inv[j]={id,n:maxStack(id)};else return;pickSlot(j);bump[j]=tickN;hudDirty=true}
// ---------- once a step: keys become wishes ----------
function inputTick(){const on=playing()&&!pl.dead&&!pl.sleep,k=c=>keys.has(c)?1:0;const id=held(0)?held(0).id:0;if(id!==lastHeld){lastHeld=id;pl.atkT=0}
  if(!on){inp.f=inp.s=0;inp.jump=inp.sneak=inp.sprint=false;mLn=mRn=0;tapQ=null;return}
  inp.f=clamp(k('KeyW')-k('KeyS')-joy.y,-1,1);inp.s=clamp(k('KeyD')-k('KeyA')+joy.x,-1,1);inp.jump=!!k('Space')||tb.jump;inp.sneak=!!(k('ShiftLeft')||k('ShiftRight'))||tb.down||tb.sneak&&!pl.fly&&!pl.ride;
  if(inp.f<.3)sprintT=joy.run=false;inp.sprint=!!(k('ControlLeft')||k('ControlRight')||k('MetaLeft'))||sprintT||joy.run;if(sprintT&&(pl.food<=6&&survival()))sprintT=false}
// attacks, mining, placing
let mLt=0,mRt=0;
function actTick(){const on=playing()&&!pl.dead&&!pl.sleep;tapDir=tapHold?dirAt(tapHold.x,tapHold.y):null;findAim();if(!on){mineTick(false);useTick(false,false);return}
  if(tapQ){const q=tapQ;tapQ=null;tapDir=dirAt(q.x,q.y);findAim();if(aimMob&&!aimMob.t){if(!useMob(aimMob,0))attack();else doSwing()}else{useWait=0;doUse()}tapDir=tapHold?dirAt(tapHold.x,tapHold.y):null;findAim()}
  const cl=mLn>0,cr=mRn>0,T1=performance.now();mLn=mRn=0;if(cl)mLt=T1;if(cr)mRt=T1; // on a slow picture several ticks pass at once: a short press must still count once
  if(!mL&&!cl)missT=0; // a blow into the air holds the arm back only while the button stays down
  if(cl){mine.wait=0;if(pl.useT<=0&&missT<=0&&(aimMob||!aim))attack()}
  mineTick(mL||cl,cl||T1-mLt>230);useTick(mR||cr,cr,T1-mRt>190)}
// ---------- touch ----------
let tapHold=null,tapQ=null;
// direction through a point of the screen
function dirAt(x,y){const t=Math.tan(fovNow/2),a=(x/innerWidth*2-1)*t*innerWidth/innerHeight,b=(1-y/innerHeight*2)*t,f=dirOf(yaw,pitch),r=[Math.cos(yaw),0,-Math.sin(yaw)],u=cross(r,f),d=[0,1,2].map(i=>f[i]+r[i]*a+u[i]*b),n=Math.hypot(...d);return d.map(v=>v/n)}
function setTouch(on){if(touchMode===on)return;touchMode=on;if(on){unlockPtr();resumeEl.hidden=true}touchLook();sizeUI();if(scr==='help'||scr==='opts')paintMenu()}
function touchLook(){const c=document.body.classList;c.toggle('tm',touchMode);c.toggle('tap',opt.touch==='tap');c.toggle('left',opt.left)}
addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.pointerType==='pen')setTouch(true);else if(e.pointerType==='mouse'&&touchMode&&!touchDev)setTouch(false)},{capture:true,passive:true});
addEventListener('touchmove',e=>{const t=e.target;if(!(t.closest&&t.closest('.scroll,textarea,input,#menu,#chatlog')))e.preventDefault()},{passive:false});addEventListener('gesturestart',e=>e.preventDefault());addEventListener('dblclick',e=>e.preventDefault());
const fing=new Map(),holdUse=()=>{for(const h of[0,1]){const s=held(h),t=s&&IT[bs(s.id)];if(t&&(bs(s.id)===POTION||s.id===SPYGLASS||t.food&&(pl.food<20||t.always||creative())||t.drink||s.id===BOW&&(creative()||countOf(ARROW))||s.id===SHIELD&&h===0))return true}return false};
cv.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;e.preventDefault();audioOn();if(!playing()||pl.dead)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}const f={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,mv:false};fing.set(e.pointerId,f);
  if(opt.touch==='tap')f.tm=setTimeout(()=>{if(f.mv||tapHold||!playing())return;f.hold=true;buzz(10);if(holdUse()&&!aimAt(f)){mR=true;mRn++;f.use=true}else{tapHold=f;mL=true;mLn++}},280)});
const aimAt=f=>{tapDir=dirAt(f.x,f.y);findAim();const m=aimMob;tapDir=null;return !!m};
cv.addEventListener('pointermove',e=>{const f=fing.get(e.pointerId);if(!f)return;const dx=e.clientX-f.x,dy=e.clientY-f.y;if(!f.mv&&Math.hypot(e.clientX-f.x0,e.clientY-f.y0)>(opt.touch==='tap'?9:3))f.mv=true;f.x=e.clientX;f.y=e.clientY;if(!f.mv||f===tapHold||!playing()||pl.dead||pl.sleep)return;look(dx,dy,.0022+.0076*opt.tsens)});
const fingEnd=e=>{const f=fing.get(e.pointerId);if(!f)return;fing.delete(e.pointerId);clearTimeout(f.tm);if(f===tapHold){tapHold=null;mL=false}else if(f.use)mR=false;else if(opt.touch==='tap'&&!f.mv&&!f.hold&&e.type==='pointerup'&&playing())tapQ={x:f.x,y:f.y}};
cv.addEventListener('pointerup',fingEnd);cv.addEventListener('pointercancel',fingEnd);
{ // the stick on the left
  const J=$('joy'),K=$('knob'),mv=e=>{const r=J.getBoundingClientRect(),R=r.width/2;let x=(e.clientX-r.left-R)/R,y=(e.clientY-r.top-R)/R;const m=Math.hypot(x,y);if(y<-1.25&&Math.abs(x)<1.2)joy.run=true;const q=Math.max(1,m);x/=q;y/=q;joy.x=Math.abs(x)<.14?0:x;joy.y=Math.abs(y)<.14?0:y;if(m>.95&&y<-.55)joy.run=true;K.style.transform=`translate(${x*R*.62}px,${y*R*.62}px)`;J.classList.toggle('run',joy.run)};
  J.addEventListener('pointerdown',e=>{e.preventDefault();audioOn();if(joy.id!==null)return;joy.id=e.pointerId;try{J.setPointerCapture(e.pointerId)}catch(_){}mv(e)});J.addEventListener('pointermove',e=>{if(e.pointerId===joy.id)mv(e)});
  const up=e=>{if(e.pointerId!==joy.id)return;joy.id=null;joy.x=joy.y=0;joy.run=false;K.style.transform='';J.classList.remove('run')};J.addEventListener('pointerup',up);J.addEventListener('pointercancel',up);J.addEventListener('lostpointercapture',up)}
{ // buttons
  const hold=(id,dn,up)=>{const b=$(id);let on=null;b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();audioOn();if(on!==null)return;on=e.pointerId;try{b.setPointerCapture(on)}catch(_){}b.classList.add('dn');buzz(6);dn(b)});
      const q=e=>{if(e.pointerId!==on)return;on=null;b.classList.remove('dn');up(b)};b.addEventListener('pointerup',q);b.addEventListener('pointercancel',q);
      // looking around with the finger that holds the button
      let px=0,py=0;b.addEventListener('pointerdown',e=>{px=e.clientX;py=e.clientY});b.addEventListener('pointermove',e=>{if(e.pointerId!==on||id==='tSneak')return;const dx=e.clientX-px,dy=e.clientY-py;px=e.clientX;py=e.clientY;if(playing()&&!pl.dead&&!pl.sleep)look(dx,dy,.0022+.0076*opt.tsens)})};
  let jt=-999;hold('tJump',()=>{const n=performance.now();if(creative()&&n-jt<300){toggleFly();jt=-999}else jt=n;tb.jump=true},()=>tb.jump=false);
  hold('tSneak',()=>{if(pl.fly||pl.ride||pl.water>0)tb.down=true;else{tb.sneak=!tb.sneak;touchState()}},()=>tb.down=false);
  hold('tBreak',()=>{mL=true;mLn++},()=>mL=false);hold('tPlace',()=>{mR=true;mRn++},()=>mR=false);
  const tap=(id,f)=>$(id).addEventListener('click',e=>{e.preventDefault();buzz(6);f()});tap('tMenu',()=>{if(playing())show('pause')});tap('tInv',()=>{if(playing()&&!pl.dead&&!pl.sleep)openBag()});tap('tChat',()=>openChat(''));tap('tCam',()=>third=(third+1)%3);tap('wake',wake);
  const B0=$('bar');let bt=0,bi=-1,bid=null;const at=e=>{const r=B0.getBoundingClientRect();return clamp(fl((e.clientX-r.left)/r.width*9),0,8)};
  B0.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||bid!==null)return;e.preventDefault();audioOn();if(!playing())return;bid=e.pointerId;try{B0.setPointerCapture(bid)}catch(_){}bi=at(e);pickSlot(bi);buzz(6);bt=setTimeout(()=>{if(bi===sel&&held(0)){dropHeld(true);buzz(25)}},520)});
  B0.addEventListener('pointermove',e=>{if(e.pointerId!==bid)return;const i=at(e);if(i!==bi){bi=i;clearTimeout(bt);pickSlot(i)}});const up=e=>{if(e.pointerId===bid){bid=null;clearTimeout(bt)}};B0.addEventListener('pointerup',up);B0.addEventListener('pointercancel',up)}
const touchState=()=>{$('tSneak').classList.toggle('on',tb.sneak&&!pl.fly);$('tJump').classList.toggle('fly',pl.fly)};
// ---------- pictures on the buttons ----------
{ const S=(rows,pal)=>{const w=rows[0].length;let s=`<svg viewBox="0 0 ${w} ${rows.length}" shape-rendering="crispEdges" aria-hidden="true">`;rows.forEach((r,y)=>{for(let x=0;x<w;){const c=pal[r[x]];let n=1;while(x+n<w&&r[x+n]===r[x])n++;if(c)s+=`<rect x="${x}" y="${y}" width="${n}.02" height="1.02" fill="${c}"/>`;x+=n}});return s+'</svg>'},W0={k:'#17110d',w:'#fff'};
  const ring=(w,h,f)=>{const g=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>f(x,y)||'.'));return g.map((r,y)=>r.map((c,x)=>c==='.'&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>g[y+b]&&g[y+b][x+a]&&g[y+b][x+a]!=='.')?'k':c).join(''))};
  const sw=ring(16,16,(x,y)=>{const d=x+y;if(x>=6&&x<=14&&d===15&&x<14)return'w';if(x===14&&y===1)return'w';if(x>=7&&x<=14&&d===16)return's';if(x>=8&&x<=14&&d===17)return'd';for(const[a,b]of[[3,8],[4,9],[5,10],[6,11],[7,12],[1,14],[1,13]])if(x===a&&y===b)return'g';for(const[a,b]of[[4,11],[3,12],[2,13]])if(x===a&&y===b)return'h';for(const[a,b]of[[5,11],[4,12],[3,13],[2,14]])if(x===a&&y===b)return'H'});
  $('tBreak').innerHTML=S(sw,{...W0,s:'#d2d6dc',d:'#8e949c',g:'#d0a640',h:'#a8743c',H:'#6e4620'});
  const bl=ring(16,16,(x,y)=>{const X=x+.5,Y=y+.5;if(Math.abs(X-8)/7+Math.abs(Y-4.6)/3.6<=1)return(x*7+y*13)%5?'g':'G';if(X>=1&&X<=8&&Y>=4.6+(X-1)*.5&&Y<=11.4+(X-1)*.5)return Y<6.6+(X-1)*.5?'L':(x*5+y*3)%4?'d':'D';if(X>=8&&X<=15&&Y>=8.1-(X-8)*.5&&Y<=14.9-(X-8)*.5)return Y<10.1-(X-8)*.5?'R':(x*5+y*3)%4?'e':'E'});
  $('tPlace').innerHTML=S(bl,{k:'#17110d',g:'#7ccc46',G:'#6ab83a',L:'#58a232',d:'#9a6a44',D:'#87593a',R:'#3e7c22',e:'#6c4a30',E:'#5c3f28'});
  const up=ring(16,16,(x,y)=>{const d=Math.abs(x-7.5);return x>0&&x<15&&y>=Math.round(3+d)&&y<Math.round(3+d)+3?'w':0});$('tJump').innerHTML=S(up,W0);
  // two feet pressed together: crouching
  const sn=ring(16,16,(x,y)=>{const d=Math.abs(x-7.5);return x>1&&x<14&&y<=Math.round(8-d)+1&&y>Math.round(8-d)-2&&y>0?'w':y>=12&&y<14&&x>2&&x<13?'w':0});$('tSneak').innerHTML=S(sn,W0);
  $('tInv').innerHTML=S(ring(16,16,(x,y)=>[2,7,12].some(q=>x>=q&&x<q+2)&&y>=7&&y<9?'w':0),W0);$('tMenu').innerHTML=S(ring(16,16,(x,y)=>[4,9].some(q=>x>=q&&x<q+3)&&y>=3&&y<13?'w':0),W0);
  $('tChat').innerHTML=S(ring(16,16,(x,y)=>x>=2&&x<14&&y>=3&&y<11?(y===7&&(x===5||x===8||x===11)?'K':'w'):x===4&&y<13&&y>10||x===5&&y===11?'w':0),{...W0,K:'#17110d'});
  $('tCam').innerHTML=S(ring(16,16,(x,y)=>{const w=7-Math.abs(y-7.5)*1.6;return y>=4&&y<12&&x>=8-Math.round(w)&&x<8+Math.round(w)?(x>=6&&x<10&&y>=6&&y<10?'b':'w'):0}),{...W0,b:'#3a6ae0'})}
