// ---------- Touch: looking around, the stick, the buttons ----------
let tapHold=null,tapQ=null;
// direction through a point of the screen
function dirAt(x,y){const t=Math.tan(fovNow/2),a=(x/innerWidth*2-1)*t*innerWidth/innerHeight,b=(1-y/innerHeight*2)*t,f=dirOf(yaw,pitch),r=[Math.cos(yaw),0,-Math.sin(yaw)],u=cross(r,f),d=[0,1,2].map(i=>f[i]+r[i]*a+u[i]*b),n=Math.hypot(...d);return d.map(v=>v/n)}
function setTouch(on,press){if(touchMode===on)return;touchMode=on;if(on){padOff();unlockPtr();resumeEl.hidden=true}const look=()=>{touchLook();sizeUI();if(scr==='help'||scr==='opts')paintMenu()};if(!press||!ui.open&&!scr){look();return}
  // with a window or a screen open the new look waits for the end of this press, so that nothing moves away under it
  let over=false;for(const t of['pointerup','pointercancel'])addEventListener(t,()=>{over=true},{capture:true,once:true});const t0=performance.now(),go=()=>{if(over)setTimeout(look,120);else if(performance.now()-t0>6000)look();else setTimeout(go,50)};go()}
function touchLook(){const c=document.body.classList;c.toggle('tm',touchMode);c.toggle('tap',opt.touch==='tap');c.toggle('left',opt.left);c.toggle('fixed',opt.stick==='fixed'||opt.touch==='tap');layPad()}
// a tablet can have a mouse as well: a press with it changes over, a touch changes back
const hasMouse=()=>matchMedia('(any-pointer:fine)').matches;
addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.pointerType==='pen')setTouch(true,1);else if(e.pointerType==='mouse'&&touchMode&&(!touchDev||hasMouse())&&e.isTrusted)setTouch(false,1)},{capture:true,passive:true});
// which fingers are down now. A finger whose end was never told (a call came in, say) must not keep a button for itself
const ptrs=new Set();addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;if(e.isPrimary){ptrs.clear();if(fing.size)fingLost()}ptrs.add(e.pointerId)},{capture:true,passive:true});
for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{ptrs.delete(e.pointerId)},{capture:true,passive:true});
// no click is made up after a touch here: it would fall on the window that the touch has just opened
for(const q of[$('touch'),$('bar'),cv,uiEl])q.addEventListener('touchend',e=>{if(e.cancelable&&!(q===uiEl&&e.target.closest('button,input,.scroll')))e.preventDefault()},{passive:false});
addEventListener('touchmove',e=>{const t=e.target;if(!(t.closest&&t.closest('.scroll,textarea,input,#menu,#chatlog'))||document.body.classList.contains('pad'))if(e.cancelable)e.preventDefault()},{passive:false});addEventListener('gesturestart',e=>e.preventDefault());addEventListener('dblclick',e=>e.preventDefault());
// How far a finger turns the view. Turns are collected here and handed out picture by picture: fingers and pictures
// do not keep the same time, and passing the steps on as they come makes the view tremble.
const lookQ=[0,0],zoomK=()=>fovM<1?Math.max(.12,fovM):1,ease=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
let lookAt=-1e9; // when the player last turned the view by hand
const fingerK=v=>1+opt.taccel*(.95*ease(.3,2.4,v)-.4*(1-ease(0,.3,v))); // v: pixels per millisecond; slow fingers aim, fast ones turn
function turnBy(f,e){const t=e.timeStamp||performance.now(),dx=e.clientX-f.x,dy=e.clientY-f.y,dt=Math.max(1,t-(f.t||t-16));f.x=e.clientX;f.y=e.clientY;f.t=t;if(!playing()||pl.dead||pl.sleep)return;
  const v=Math.min(8,Math.hypot(dx,dy)/dt),w=Math.min(1,dt/40);f.v=(f.v||0)+(v-(f.v||0))*w;const k=(.0022+.0076*opt.tsens)*fingerK(f.v)*zoomK()*stickyK();lookQ[0]+=dx*k;lookQ[1]+=dy*k*opt.tsensY*(opt.invert?-1:1);lookAt=performance.now()}
// once a picture, before the steps, so that what is aimed at and what is seen agree
function lookFrame(ms){padFrame(ms);gyroFrame();
  if(lookQ[0]||lookQ[1]){let k=opt.smooth>0?1-Math.exp(-ms/(opt.smooth*32)):1;if(Math.abs(lookQ[0])+Math.abs(lookQ[1])<.0004)k=1;const a=lookQ[0]*k,b=lookQ[1]*k;lookQ[0]-=a;lookQ[1]-=b;yaw-=a;pitch=clamp(pitch-b,-Math.PI/2,Math.PI/2);if(yaw>1e4||yaw<-1e4)yaw%=Math.PI*2}
  helpAim()}
// ---------- help with aiming, for fingers and sticks ----------
let hTgt=null,hTick=-9,hDir=null;
const helpFoe=m=>!!m.i&&(m.i.evil||m.tgt==='me'),helpOn=()=>opt.assist>0&&(touchMode||padOn)&&!gone()&&!pl.sleep&&third!==2;
// creatures that want to harm are a little easier to hit
const helpBox=m=>helpOn()&&helpFoe(m)?.1+.22*opt.assist:.1;
const toM=(m,e)=>{const x=lerp(m.pp[0],m.p[0],alpha)-e[0],y=lerp(m.pp[1],m.p[1],alpha)+m.h*.6-e[1],z=lerp(m.pp[2],m.p[2],alpha)-e[2],d=Math.hypot(x,y,z)||1;return{y:Math.atan2(-x,-z),p:Math.asin(clamp(y/d,-1,1)),d,v:[x/d,y/d,z/d]}};
const offBy=(m,q)=>Math.max(0,Math.hypot(angDiff(q.y,yaw)*Math.cos(pitch),(q.p-pitch)*.7)-Math.atan(Math.max(m.w,m.h*.35)/q.d));
// over a target the view turns a little slower
const stickyK=()=>{if(!hTgt||!helpOn())return 1;const o=offBy(hTgt,toM(hTgt,camPos()));return 1-.42*opt.assist*(1-ease(.01,.07,o))};
function helpAim(){if(!helpOn()||!playing()||pl.dead){hTgt=null;hDir=null;return}const e=camPos();
  if(tickN-hTick>2||tickN<hTick){hTick=tickN;let best=.11,b=null;const far=useKind==='bow'||useKind==='cross'?32:12;for(const m of mobs){if(m.dead||m===pl.ride||!helpFoe(m))continue;const q=toM(m,e);if(q.d>far)continue;const o=offBy(m,q)+(m===hTgt?-.02:0);if(o<best&&!rayBlock(e,q.v,Math.max(.1,q.d-m.w),0)){best=o;b=m}}if(b!==hTgt){hTgt=b;hDir=null}}
  if(!hTgt)return;if(hTgt.dead){hTgt=null;hDir=null;return}const q=toM(hTgt,e);
  // while the player is busy, the view goes a part of the way with a target that moves
  if(hDir){const dy=angDiff(q.y,hDir.y),dp=q.p-hDir.p,busy=joy.x||joy.y||pj.x||pj.y||mL||mR||performance.now()-lookAt<250;if(busy&&Math.abs(dy)<.2&&Math.abs(dp)<.2){const k=.45*opt.assist*(1-ease(.03,.1,offBy(hTgt,q)));yaw+=dy*k;pitch=clamp(pitch+dp*k*.6,-1.57,1.57)}}hDir=q}
// ---------- fingers on the picture ----------
const fing=new Map(),holdUse=()=>{for(const h of[0,1]){const s=held(h),t=s&&IT[bs(s.id)];if(t&&(bs(s.id)===POTION||s.id===SPYGLASS||t.hold||t.food&&(pl.food<20||t.always||creative())||t.drink||s.id===BOW&&(creative()||countOf(ARROW))||s.id===SHIELD&&h===0))return true}return false};
cv.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;e.preventDefault();audioOn();if(!playing()||pl.dead)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}const f={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:e.timeStamp,mv:opt.touch!=='tap'};fing.set(e.pointerId,f);
  if(opt.touch==='tap')f.tm=setTimeout(()=>{if(f.mv||tapHold||!playing())return;f.hold=true;buzz(10);if(holdUse()&&!aimAt(f)){mR=true;mRn++;f.use=true}else{tapHold=f;mL=true;mLn++}},280)});
const aimAt=f=>{tapDir=dirAt(f.x,f.y);findAim();const m=aimMob;tapDir=null;return !!m};
cv.addEventListener('pointermove',e=>{const f=fing.get(e.pointerId);if(!f)return;if(!f.mv){if(Math.hypot(e.clientX-f.x0,e.clientY-f.y0)<=9)return;f.mv=true;f.x=e.clientX;f.y=e.clientY;f.t=e.timeStamp;return}if(f===tapHold){f.x=e.clientX;f.y=e.clientY;return}turnBy(f,e)});
const fingEnd=e=>{const f=fing.get(e.pointerId);if(!f)return;fing.delete(e.pointerId);clearTimeout(f.tm);if(f===tapHold){tapHold=null;mL=false}else if(f.use)mR=false;else if(opt.touch==='tap'&&!f.mv&&!f.hold&&e.type==='pointerup'&&playing())tapQ={x:f.x,y:f.y}};
const fingLost=()=>{for(const f of fing.values()){clearTimeout(f.tm);if(f===tapHold){tapHold=null;mL=false}else if(f.use)mR=false}fing.clear()};
cv.addEventListener('pointerup',fingEnd);cv.addEventListener('pointercancel',fingEnd);
// ---------- the stick ----------
// It comes to the finger: wherever the thumb lands in the lower corner is the middle. The further it is pushed the faster
// one walks; at the rim one runs. Pushed on up to the lock, running goes on without the thumb.
const joyEl=$('joy'),knobEl=$('knob'),lockEl=$('jlock');let jB=[0,0],jR=62;
const DEADZ=.12,FULLZ=.86;
function stickOff(){joy.x=joy.y=0;joy.run=joy.lock=false;knobEl.style.transform='';joyEl.style.translate='';joyEl.classList.remove('run','on');lockEl.className=''}
{ const Z=$('joyz');let home=null,at=false;
  const mv=e=>{let dx=e.clientX-jB[0],dy=e.clientY-jB[1];
    if(!document.body.classList.contains('fixed')){const lim=jR*1.35;let sx=0,sy=0;if(Math.abs(dx)>lim)sx=dx-Math.sign(dx)*lim;if(dy>lim)sy=dy-lim;else if(dy<-jR*2.9)sy=dy+jR*2.9;if(sx||sy){jB[0]+=sx;jB[1]+=sy;dx-=sx;dy-=sy;place()}}
    let x=dx/jR,y=dy/jR;const m=Math.hypot(x,y);let q=m<DEADZ?0:Math.min(1,(m-DEADZ)/(FULLZ-DEADZ));x=m?x/m:0;y=m?y/m:0;knobEl.style.transform=`translate(${x*Math.min(1,m)*jR*.62}px,${y*Math.min(1,m)*jR*.62}px)`;
    // nearly straight counts as straight
    if(Math.abs(x)<.13)x=0;if(Math.abs(y)<.1)y=0;joy.x=x*q;joy.y=y*q;
    const was=joy.run;if(m>.95&&y<-.55)joy.run=true;else if(y>-.3||m<.6)joy.run=false;if(joy.run&&!was)buzz(5);
    const lk=y<-.8&&m>2;if(lk!==at){at=lk;if(lk)buzz(14)}joyEl.classList.toggle('run',joy.run);lockEl.className=joy.run?at?'on hit':'on':''};
  const place=()=>{joyEl.style.translate=`${jB[0]-home[0]}px ${jB[1]-home[1]}px`};
  Z.addEventListener('pointerdown',e=>{e.preventDefault();audioOn();if(joy.id!==null&&ptrs.has(joy.id))return;joy.id=e.pointerId;try{Z.setPointerCapture(e.pointerId)}catch(_){}stickOff();at=false;const r=joyEl.getBoundingClientRect();jR=r.width/2;home=[r.left+jR,r.top+jR];jB=document.body.classList.contains('fixed')?home.slice():[e.clientX,e.clientY];place();joyEl.classList.add('on');mv(e)});
  Z.addEventListener('pointermove',e=>{if(e.pointerId===joy.id)mv(e)});
  const up=e=>{if(e.pointerId!==joy.id)return;joy.id=null;const k=at&&e.type==='pointerup'&&playing();at=false;stickOff();if(k){joy.lock=joy.run=true;joy.y=-1;joyEl.classList.add('run');lockEl.className='on hit';knobEl.style.transform=`translate(0,${-jR*.62}px)`}};Z.addEventListener('pointerup',up);Z.addEventListener('pointercancel',up);Z.addEventListener('lostpointercapture',up)}
// ---------- the buttons ----------
{ const hold=(id,dn,up)=>{const b=$(id);let on=null,f=null;b.addEventListener('pointerdown',e=>{if(padEd)return;e.preventDefault();e.stopPropagation();audioOn();if(on!==null){if(ptrs.has(on))return;up(b)}on=e.pointerId;f={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:e.timeStamp,mv:false};try{b.setPointerCapture(on)}catch(_){}b.classList.add('dn');buzz(6);dn(b)});
      const q=e=>{if(e.pointerId!==on)return;on=null;b.classList.remove('dn');up(b)};b.addEventListener('pointerup',q);b.addEventListener('pointercancel',q);
      // the finger that holds a button looks around as well; the first little slip does not count
      b.addEventListener('pointermove',e=>{if(e.pointerId!==on)return;if(!f.mv){if(Math.hypot(e.clientX-f.x0,e.clientY-f.y0)<5)return;f.mv=true;f.x=e.clientX;f.y=e.clientY;f.t=e.timeStamp;return}turnBy(f,e)})};
  let jt=-999;hold('tJump',()=>{const n=performance.now();if(creative()&&n-jt<300){toggleFly();jt=-999}else jt=n;tb.jump=true;tb.jq=2},()=>tb.jump=false);
  hold('tSneak',()=>{if(pl.fly||pl.ride||pl.water>0)tb.down=true;else{tb.sneak=!tb.sneak;touchState()}},()=>tb.down=false);
  hold('tBreak',()=>{mL=true;mLn++},()=>mL=false);hold('tPlace',()=>{mR=true;mRn++},()=>mR=false);
  hold('tRun',()=>{if(joy.lock)stickOff();else if(sprintT)sprintT=false;else{sprintT=true;joy.run=true}},()=>{});
  let dt=0;hold('tDrop',()=>{dt=setTimeout(()=>{dt=0;if(playing()){dropHeld(true);buzz(20)}},420)},()=>{if(dt){clearTimeout(dt);dt=0;if(playing())dropHeld(false)}});
  hold('tSwap',()=>{if(playing()&&!pl.dead)swapHands()},()=>{});hold('tPick',()=>{if(playing()&&!pl.dead)pickBlock()},()=>{});
  // these answer to any finger, not only to the first: a click is made only of a finger that is alone on the screen
  const tap=(id,f)=>{const b=$(id);let on=null,at=-1e9;b.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||padEd)return;e.preventDefault();audioOn();on=e.pointerId;b.classList.add('dn');try{b.setPointerCapture(on)}catch(_){}});
    b.addEventListener('pointerup',e=>{if(e.pointerId!==on)return;on=null;at=performance.now();b.classList.remove('dn');const r=b.getBoundingClientRect(),m=22;if(e.clientX>r.left-m&&e.clientX<r.right+m&&e.clientY>r.top-m&&e.clientY<r.bottom+m){buzz(6);f()}});
    b.addEventListener('pointercancel',e=>{if(e.pointerId===on){on=null;b.classList.remove('dn')}});b.addEventListener('click',e=>{e.preventDefault();if(padEd||performance.now()-at<800)return;buzz(6);f()})};tap('tMenu',()=>{if(playing())show('pause')});tap('tInv',()=>{if(playing()&&!pl.dead&&!pl.sleep)openBag()});tap('tChat',()=>openChat(''));tap('tCam',()=>third=(third+1)%3);tap('wake',wake);
  const B0=$('bar');let bt=0,bi=-1,bid=null;const at=e=>{const r=B0.getBoundingClientRect();return clamp(fl((e.clientX-r.left)/r.width*9),0,8)};
  B0.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||bid!==null&&ptrs.has(bid))return;clearTimeout(bt);bid=null;e.preventDefault();audioOn();if(!playing())return;bid=e.pointerId;try{B0.setPointerCapture(bid)}catch(_){}bi=at(e);pickSlot(bi);buzz(6);bt=setTimeout(()=>{if(bi===sel&&held(0)&&playing()){dropHeld(true);buzz(25)}},520)});
  B0.addEventListener('pointermove',e=>{if(e.pointerId!==bid)return;const i=at(e);if(i!==bi){bi=i;clearTimeout(bt);pickSlot(i);buzz(4)}});const up=e=>{if(e.pointerId===bid){bid=null;clearTimeout(bt)}};B0.addEventListener('pointerup',up);B0.addEventListener('pointercancel',up)}
// ---------- where the buttons are ----------
// every button may be moved, sized and hidden, once for the upright and once for the lying screen
const PADS={joy:'이동 스틱',tBreak:'캐기·공격',tPlace:'놓기·쓰기',tJump:'점프',tSneak:'웅크리기',tRun:'달리기',tDrop:'버리기',tSwap:'양손 바꾸기',tPick:'블록 고르기',tInv:'가방',tCam:'시점',tChat:'채팅',tMenu:'메뉴'},EXTRAB=new Set(['tRun','tDrop','tSwap','tPick']);
let padEd=null;const padWay=()=>innerWidth>innerHeight?'l':'p',padOf=()=>{const w=padWay();return opt.pad[w]||(opt.pad={...opt.pad,[w]:{}})[w]};
const padShown=id=>{const q=padOf()[id];return q&&q.on!==undefined?q.on:!EXTRAB.has(id)};
function layPad(){const S=document.documentElement.style,L=padOf(),w=innerWidth,h=innerHeight;S.setProperty('--tk',opt.padS);S.setProperty('--to',opt.padO);
  for(const id in PADS){const e=$(id),s=e.style,q=L[id]||{};e.classList.toggle('off',!padShown(id));if(q.s)s.setProperty('--k',opt.padS*q.s);else s.removeProperty('--k');
    if(q.x===undefined)s.left=s.top=s.right=s.bottom='';else{const b=(id==='joy'?124:e.classList.contains('s')?42:BTNW[id]||58)*opt.padS*(q.s||1),r=b/2,X=clamp(q.h==='l'?q.x:q.h==='r'?w-q.x:w/2+q.x,r,w-r),Y=clamp(q.v==='t'?q.y:h-q.y,r,h-r);s.right=s.bottom='auto';s.left=X-r+'px';s.top=Y-r+'px'}}}
const BTNW={tBreak:76,tPlace:62,tJump:66,tSneak:54};
const touchState=()=>{$('tSneak').classList.toggle('on',tb.sneak&&!pl.fly);$('tJump').classList.toggle('fly',pl.fly);$('tRun').classList.toggle('on',pl.sprint)};
// rings around the two big buttons: digging and the strength of the next blow, and how far a bow is drawn or a meal eaten
let ringA='',ringB='';
function ringTick(){if(!touchMode)return;const a=mine.p?mine.k:pl.atkT<cool()&&held(0)&&curTool()?charge():0,b=pl.useT>0&&pl.useMax>0&&useKind!=='block'&&useKind!=='spy'?useKind==='bow'?Math.min(1,(pl.useMax-pl.useT)/20):(pl.useMax-pl.useT)/pl.useMax:0,p=clamp(a,0,1).toFixed(2),q=clamp(b,0,1).toFixed(2);if(p!==ringA)$('tBreak').style.setProperty('--c',ringA=p);if(q!==ringB)$('tPlace').style.setProperty('--c',ringB=q)}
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
  $('tRun').innerHTML=S(ring(16,16,(x,y)=>[1,6].some(q=>{const d=Math.abs(y-7.5);return x>=Math.round(q+7-d-3)&&x<Math.round(q+7-d)&&d<6})?'w':0),W0);
  $('tDrop').innerHTML=S(ring(16,16,(x,y)=>x>=6&&x<10&&y>=1&&y<7||y>=6&&y<11&&Math.abs(x-7.5)<10.6-y||y>=13&&y<15&&x>1&&x<14?'w':0),W0);
  $('tSwap').innerHTML=S(ring(16,16,(x,y)=>{const f=(X,Y)=>Y>=4&&Y<6&&X>=1&&X<11||X>=9&&X<14&&Math.abs(Y-4.5)<14-X;return f(x,y)?'w':f(15-x,15-y)?'g':0}),{...W0,g:'#c8b48e'});
  $('tPick').innerHTML=S(ring(16,16,(x,y)=>{const e=x===2||x===13,f=y===2||y===13;return e&&(y>=2&&y<6||y>9&&y<=13)||f&&(x>=2&&x<6||x>9&&x<=13)?'w':x>5&&x<10&&y>5&&y<10?'g':0}),{...W0,g:'#7ccc46'});
  $('tInv').innerHTML=S(ring(16,16,(x,y)=>[2,7,12].some(q=>x>=q&&x<q+2)&&y>=7&&y<9?'w':0),W0);$('tMenu').innerHTML=S(ring(16,16,(x,y)=>[4,9].some(q=>x>=q&&x<q+3)&&y>=3&&y<13?'w':0),W0);
  $('tChat').innerHTML=S(ring(16,16,(x,y)=>x>=2&&x<14&&y>=3&&y<11?(y===7&&(x===5||x===8||x===11)?'K':'w'):x===4&&y<13&&y>10||x===5&&y===11?'w':0),{...W0,K:'#17110d'});
  $('tCam').innerHTML=S(ring(16,16,(x,y)=>{const w=7-Math.abs(y-7.5)*1.6;return y>=4&&y<12&&x>=8-Math.round(w)&&x<8+Math.round(w)?(x>=6&&x<10&&y>=6&&y<10?'b':'w'):0}),{...W0,b:'#3a6ae0'})}
