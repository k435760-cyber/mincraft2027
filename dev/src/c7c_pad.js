// ---------- Game controllers ----------
let padOn=false,padSeen=false,padT=0,padRim=0,padBt=[],padRep=0,padDrop=0,padCurT=0;const pj={x:0,y:0},pcur=$('pcur');
const padRest=()=>{pj.x=pj.y=0};
// whatever is held on it at that moment (it ran out of power, or was pulled out) is let go
function padOff(){if(!padOn)return;padOn=false;padRest();padDrop=0;tb.down=false;if(padBt[0])tb.jump=false;if(padBt[6])mR=false;if(padBt[7])mL=false;document.body.classList.remove('gp');pcur.hidden=true;tb.sneak=false}
function padTake(){if(padOn)return;padOn=true;if(touchMode){touchMode=false;touchLook();sizeUI()}unlockPtr();document.body.classList.add('gp');resumeEl.hidden=true;if(!padSeen){padSeen=true;if(!title)say('게임패드를 쓰고 있어요',3)}if(scr)padFocus(0,0);if(ui.open&&!ui.mouse)ui.mouse=[innerWidth/2,innerHeight/2]}
const rumble=(n,s=.4)=>{const g=padOn&&opt.haptic&&padNow();if(g&&g.vibrationActuator&&g.vibrationActuator.playEffect)try{const r=g.vibrationActuator.playEffect('dual-rumble',{duration:n*4,strongMagnitude:s*.6,weakMagnitude:s});if(r&&r.catch)r.catch(()=>{})}catch(e){}};
function padNow(){let L=[];try{L=navigator.getGamepads?navigator.getGamepads():[]}catch(e){return null}let b=null;for(const g of L)if(g&&g.connected&&(!b||g.timestamp>b.timestamp))b=g;return b}
// a stick with a round dead middle; far from the middle it answers more strongly
const stickCurve=(x,y,dz,pw)=>{const m=Math.hypot(x,y);if(m<dz)return[0,0];const q=Math.pow(Math.min(1,(m-dz)/(.96-dz)),pw);return[x/m*q,y/m*q]};
function padFrame(ms){const g=padNow();if(!g){if(padOn)padOff();padBt=[];return}const A=g.axes,on=i=>{const b=g.buttons[i];return !!b&&(b.pressed||b.value>.35)},was=padBt,now=[];for(let i=0;i<17;i++)now[i]=on(i);padBt=now;
  if(!padOn&&(now.some((v,i)=>v&&!was[i])||Math.hypot(A[0],A[1])>.45||Math.hypot(A[2]||0,A[3]||0)>.45))padTake();if(!padOn)return;const hit=i=>now[i]&&!was[i],let_=i=>!now[i]&&was[i],T=performance.now();
  const L=stickCurve(A[0]||0,A[1]||0,.16,1.15),R=stickCurve(A[2]||0,A[3]||0,.1,1.9);
  if(!now[13]&&!was[13]||!playing())padDrop=0;if(playing()){pcur.hidden=true;pj.x=L[0];pj.y=L[1];
    if(pl.dead)return;if(pl.sleep){if(hit(0)||hit(1))wake();return}
    if(R[0]||R[1]){padRim=Math.hypot(...R)>.93?Math.min(1,padRim+ms/450):0;const k=(1+opt.psens*4.6)*(1+padRim*.6)*zoomK()*stickyK()*ms/1000;lookAt=T;yaw-=R[0]*k;pitch=clamp(pitch-R[1]*k*.68*(opt.invert?-1:1),-Math.PI/2,Math.PI/2)}else padRim=0;
    if(hit(0)){if(creative()&&T-padT<300){toggleFly();padT=-999}else padT=T;tb.jump=true;tb.jq=2}if(let_(0))tb.jump=false;
    for(const i of[1,11])if(hit(i)){if(pl.fly||pl.ride||pl.water>0)tb.down=true;else tb.sneak=!tb.sneak}else if(let_(i))tb.down=false;
    if(hit(2))swapHands();if(hit(3)){openBag();return}if(hit(4))pickSlot(sel-1);if(hit(5))pickSlot(sel+1);
    if(hit(6)){mR=true;mRn++}else if(let_(6))mR=false;if(hit(7)){mL=true;mLn++}else if(let_(7))mL=false;
    if(hit(8)||hit(14))third=(third+1)%3;if(hit(9)){show('pause');return}if(hit(10))sprintT=true;if(hit(12))pickBlock();if(hit(15))show('goals');
    if(hit(13))padDrop=T;if(padDrop&&T-padDrop>450){dropHeld(true);padDrop=0}if(let_(13)&&padDrop){dropHeld(false);padDrop=0}return}
  pj.x=pj.y=0;
  if(chatOn){if(hit(1)||hit(9))closeChat();return}
  // steps of the cross buttons, and of the stick pushed like one; held down they repeat
  let sx=(now[15]?1:0)-(now[14]?1:0),sy=(now[13]?1:0)-(now[12]?1:0);const fresh=hit(12)||hit(13)||hit(14)||hit(15);
  if(ui.open){pcur.hidden=false;const m=ui.mouse||(ui.mouse=[innerWidth/2,innerHeight/2]);if(L[0]||L[1]){const k=ms*.62;m[0]=clamp(m[0]+L[0]*k,2,innerWidth-2);m[1]=clamp(m[1]+L[1]*k,2,innerHeight-2);padMove(m)}
    if((sx||sy)&&(fresh||T>padRep)){padRep=T+(fresh?340:110);padHop(m,sx,sy)}if(R[1]){const q=document.elementFromPoint(m[0],m[1]),s=q&&q.closest&&q.closest('.scroll');if(s)s.scrollTop+=R[1]*ms*.8}
    pcur.style.transform=`translate(${m[0]}px,${m[1]}px)`;if(hit(1)||hit(3)||hit(9)){pcur.hidden=true;closeUI();return}
    if(hit(0))padClick(m,0,false);if(let_(0))padPoint('pointerup',m,0,false);if(hit(2))padClick(m,2,false);if(let_(2))padPoint('pointerup',m,2,false);if(hit(4)||hit(5)||hit(10)){padClick(m,0,true);padPoint('pointerup',m,0,true)}return}
  pcur.hidden=true;if(!scr||halt())return;if(!sx&&!sy&&Math.hypot(...L)>.6){sx=Math.abs(L[0])>Math.abs(L[1])?Math.sign(L[0]):0;sy=sx?0:Math.sign(L[1])}
  if(sx||sy){if(fresh||T>padRep){padRep=T+(padHeld?120:340);padHeld=true;padFocus(sx,sy)}}else{padHeld=false;if(!fresh)padRep=0}
  if(R[1]){const s=menuEl.querySelector('.scroll');(s||menuEl).scrollTop+=R[1]*ms*.8}
  if(hit(0)){const f=document.activeElement;if(f&&menuEl.contains(f)&&f.tagName==='BUTTON')f.click();else padFocus(0,0)}
  if(hit(1)||hit(9)){if(scr==='ask')scrA[4](false);else if(scr==='sign'||scr==='book')SCR[scr].done();else if(scr!=='dead'&&scr!=='title')back();if(scr)padFocus(0,0)}}
let padHeld=false;
const padPoint=(t,m,b,sh)=>{const e=document.elementFromPoint(m[0],m[1])||uiEl;e.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:1,pointerType:'mouse',button:b,buttons:t==='pointerup'?0:b?2:1,clientX:m[0],clientY:m[1],shiftKey:!!sh}));return e},padMove=m=>padPoint('pointermove',m,0,false);
function padClick(m,b,sh){const e=padPoint('pointerdown',m,b,sh),q=e.closest&&e.closest('button,.copt,.rc');if(q&&!b&&!(e.closest('.slot')&&e.closest('.slot')._s))q.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,shiftKey:!!sh}))}
// the nearest thing in a direction
function nearIn(L,x,y,sx,sy,hw=0,hh=0){let b=null,bd=1e9;for(const e of L){const r=e.getBoundingClientRect();if(!r.width)continue;const X=r.left+r.width/2-x,Y=r.top+r.height/2-y,a=X*sx+Y*sy,c=Math.abs(X*sy)+Math.abs(Y*sx),gap=Math.max(0,c-(sy?r.width/2+hw:r.height/2+hh));if(a<4)continue;const d=a+gap*2.4+c*.15;if(d<bd){bd=d;b=e}}return b}
function padHop(m,sx,sy){const e=nearIn(uiEl.querySelectorAll('.slot,button,input'),m[0],m[1],sx,sy);if(!e)return;const r=e.getBoundingClientRect();m[0]=r.left+r.width/2;m[1]=r.top+r.height/2;e.scrollIntoView&&e.closest('.scroll')&&e.scrollIntoView({block:'nearest'});padMove(m);sfx('uiclick',pos,.12)}
function padFocus(sx,sy){const f=document.activeElement,all=[...menuEl.querySelectorAll('button:not(:disabled),input')];if(!all.length)return;if(!f||!menuEl.contains(f)){(menuEl.querySelector('[autofocus]')||all[0]).focus();return}if(!sx&&!sy)return;
  if(sx&&f.type==='range'){f.value=+f.value+sx*(+f.step||1);f.dispatchEvent(new Event('input',{bubbles:true}));return}const r=f.getBoundingClientRect(),e=nearIn(all.filter(q=>q!==f),r.left+r.width/2,r.top+r.height/2,sx,sy,r.width/2,r.height/2);if(e){e.focus();e.scrollIntoView({block:'nearest'});sfx('uiclick',pos,.12)}}
addEventListener('mousemove',e=>{if(padOn&&e.isTrusted&&Math.hypot(e.movementX,e.movementY)>6){padOff();if(playing())resumeEl.hidden=false}},{capture:true});
// ---------- turning the view by turning the device ----------
// yaw follows the turn around the vertical of the room, so it does not matter how far the device is tipped
const gyQ=[0,0];let gyAt=0,gyGot=0,gyAsk=0,gyG=[0,0,0],gyG0=null,gyErr=[0,0],gyOn=false;
const gyroWant=()=>opt.gyro==='on'||opt.gyro==='aim'&&pl.useT>0&&(useKind==='bow'||useKind==='spy'||useKind==='cross')||opt.gyro==='aim'&&held(0)&&held(0).id===CROSSBOW&&held(0).ld;
function gyroMove(e){const r=e.rotationRate,g=e.accelerationIncludingGravity,t=performance.now(),dt=clamp((t-gyAt)/1000,0,.05);gyAt=t;if(!r||r.alpha===null&&r.beta===null&&r.gamma===null)return;gyGot=t;let w=[r.alpha||0,r.beta||0,r.gamma||0].map(v=>v*DEG);
  // some browsers name the axes in another order (z, x, y): the pull of the earth, which turns the other way round in the device, tells which
  if(g&&g.x!==null){const q=[g.x,g.y,g.z],k=gyG0?.25:1;gyG=gyG.map((v,i)=>v+(q[i]-v)*k);if(gyG0&&dt>0){const d=gyG.map((v,i)=>(v-gyG0[i])/dt),f=u=>{const c=cross(gyG,u);return Math.hypot(d[0]-c[0],d[1]-c[1],d[2]-c[2])};if(Math.hypot(...d)>2){gyErr[0]=gyErr[0]*.98+f(w);gyErr[1]=gyErr[1]*.98+f([w[1],w[2],w[0]])}}gyG0=gyG.slice()}
  if(gyErr[1]<gyErr[0]*.7)w=[w[1],w[2],w[0]];
  if(!playing()||pl.dead||pl.sleep||!gyroWant())return;const a=((screen.orientation?screen.orientation.angle:window.orientation)||0)*DEG,R=[Math.cos(a),-Math.sin(a),0],U=[Math.sin(a),Math.cos(a),0],dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2];
  let up=U,n=Math.hypot(...gyG);if(n>4){up=gyG.map(v=>v/n);const s=dot(up,U);if(Math.abs(s)>.25?s<0:up[2]<0)up=up.map(v=>-v)}
  const calm=v=>{const m=Math.abs(v),o=.02;return m<o?v*m/o:v};let y=calm(dot(w,up)),p=calm(dot(w,R));const lim=Math.hypot(dot(w,U),w[2])*1.2;y=clamp(y,-lim,lim);const k=opt.gsens*2.4*zoomK()*dt;gyQ[0]+=y*k;gyQ[1]+=p*k*.9}
function gyroFrame(){if(gyQ[0]||gyQ[1]){yaw+=gyQ[0];pitch=clamp(pitch+gyQ[1],-Math.PI/2,Math.PI/2);gyQ[0]=gyQ[1]=0}}
async function gyroSet(tell){const want=opt.gyro!=='off'&&touchDev||opt.gyro!=='off'&&tell;if(!want){if(gyOn){removeEventListener('devicemotion',gyroMove);gyOn=false}return}const D=window.DeviceMotionEvent;if(!D){if(tell)note('이 기기에서는 기울기를 읽을 수 없어요','bad');return}
  if(D.requestPermission)try{if(await D.requestPermission()!=='granted'){if(tell)note('기울기를 쓰려면 동작 센서를 허락해 주세요','bad');return}}catch(e){if(tell)note('기울기를 쓰려면 동작 센서를 허락해 주세요','bad');return}
  if(!gyOn){gyOn=true;gyGot=0;addEventListener('devicemotion',gyroMove)}if(tell){clearTimeout(gyAsk);gyAsk=setTimeout(()=>{if(!gyGot&&opt.gyro!=='off')note('이 화면에서는 기울기를 읽을 수 없어요. 앱으로 설치하거나 새 창에서 열어 보세요','bad')},1500)}}
// a phone that asks for leave asks again after every start: the first touch is the moment for it
addEventListener('click',()=>{if(opt.gyro!=='off'&&!gyOn)gyroSet(false)},{capture:true});
// ---------- the screen stays on while one plays ----------
let wakeL=null;async function keepOn(){if(!touchDev||!navigator.wakeLock)return;const on=playing()&&!document.hidden;if(on&&!wakeL){wakeL=1;try{wakeL=await navigator.wakeLock.request('screen');wakeL.addEventListener('release',()=>wakeL=null)}catch(e){wakeL=2}}else if(!on&&wakeL===2)wakeL=null;else if(!on&&wakeL&&wakeL.release){const w=wakeL;wakeL=null;w.release().catch(()=>{})}}
