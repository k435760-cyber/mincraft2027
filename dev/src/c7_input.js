// ---------- Keyboard, mouse, touch ----------
let locked=false,softLock=false,everLocked=false,menuAt=0,mL=false,mR=false,mLn=0,mRn=0,wheelA=0,wheelT=0,sprintT=false,wTap=-999,spTap=-999,lastHeld=0,mouseX=0,mouseY=0;
const keys=new Set(),joy={x:0,y:0,run:false,lock:false,id:null},tb={jump:false,down:false,sneak:false,jq:0},resumeEl=$('resume');
const playing=()=>!title&&!loading&&!scr&&!ui.open&&!chatOn;
function releaseKeys(){keys.clear();mL=mR=false;mLn=mRn=0;sprintT=false;stickOff();tb.jump=tb.down=false;tb.jq=0;tapHold=null;tapQ=null;tapDir=null;lookQ[0]=lookQ[1]=0;padRest();for(const b of document.querySelectorAll('#touch .dn'))b.classList.remove('dn')}
// ---------- holding the mouse pointer ----------
function lockFail(){if(everLocked||softLock||document.pointerLockElement||touchMode||padOn)return;softLock=true;document.body.classList.add('soft');if(playing()){locked=true;say('마우스를 움직이거나 방향키로 둘러보세요. Esc는 메뉴예요',5)}}
function askLock(){try{const r=cv.requestPointerLock();if(r&&r.catch)r.catch(lockFail)}catch(e){lockFail()}}
function relock(){if(touchMode||padOn)return;if(softLock){locked=true;return}askLock()}
let softN=0; // it may have failed for the moment only: the first clicks on the picture ask again
let ownOut=0; // till when a word that the pointer is free is the answer to our own letting go
function unlockPtr(){if(document.pointerLockElement)try{ownOut=performance.now()+4000;document.exitPointerLock()}catch(e){ownOut=0}locked=false}
document.addEventListener('pointerlockerror',lockFail);
// The browser answers late. The pointer may come when a window, the chat or a question is open already: it is given back at once, else nothing could be clicked there.
// And that we let it go may be told when the game goes on again, even twice (that it came is told when it is gone already, then that it went): only when the game
// still counted on it and had not let go of it was it the player's own Esc, and that means the menu. In Safari our letting go may also undo what was asked for right after it.
document.addEventListener('pointerlockchange',()=>{if(softLock){if(document.pointerLockElement!==cv)return;softLock=false;document.body.classList.remove('soft')}const had=locked;
  if(document.pointerLockElement===cv){locked=true;everLocked=true;skipM=2;if(touchMode||padOn||!loading&&!playing())unlockPtr();return}
  const own=performance.now()<ownOut;ownOut=0;locked=false;if(!had||!playing()||touchMode||padOn)return;if(own)askLock();else{menuAt=performance.now();show('pause')}});
let skipM=0;
const look=(dx,dy,k)=>{yaw-=dx*k;pitch=clamp(pitch-dy*k*(opt.invert?-1:1),-Math.PI/2,Math.PI/2);if(yaw>1e4||yaw<-1e4)yaw%=Math.PI*2};
const mouseK=()=>{const f=opt.sens*.6+.2;return f*f*f*(spying()?.15:1.2)*DEG};
// (not every browser of a tablet tells how far the mouse went: then the place it had before tells it)
document.addEventListener('mousemove',e=>{const dx=e.movementX??e.clientX-mouseX,dy=e.movementY??e.clientY-mouseY;mouseX=e.clientX;mouseY=e.clientY;if(!locked||!playing()||pl.dead||pl.sleep)return;if(skipM>0){skipM--;return}if(!(Math.abs(dx)<=700&&Math.abs(dy)<=700))return;look(dx,dy,mouseK())});
cv.addEventListener('mousedown',e=>{audioOn();if(touchMode)return;padOff();e.preventDefault();if(!playing()||pl.dead)return;if(!locked){relock();return}if(softLock&&softN<3){softN++;askLock()}const c=kc('Mouse'+e.button);if(!mouseAct(c,true))keyDown(c,e)});
// the three things that mouse buttons do; also when a key was chosen for them
function mouseAct(c,down){if(c==='Mouse0'){mL=down;if(down)mLn++}else if(c==='Mouse2'){mR=down;if(down)mRn++}else if(c==='Mouse1'){if(down)pickBlock()}else return false;return true}
// (the two buttons at the side are "back" and "forward" for the browser, when they are let go. One that was pressed for the game is none of that)
document.addEventListener('mouseup',e=>{if(e.button>2&&sideB){sideB=false;e.preventDefault()}const c=kc('Mouse'+e.button);if(!mouseAct(c,false))keys.delete(c)});
document.addEventListener('contextmenu',e=>{if(!/^(INPUT|TEXTAREA)$/.test(e.target.tagName||''))e.preventDefault()});cv.addEventListener('auxclick',e=>e.preventDefault());
// With Shift (one crouches with it) a Mac and Safari turn the wheel sideways. And with Ctrl (one runs with it) the browser would make the whole page bigger or smaller
document.addEventListener('wheel',e=>{if(!playing())return;e.preventDefault();const d=e.deltaY||(e.shiftKey?e.deltaX:0);if(!d)return;const n=performance.now();if(n-wheelT>220)wheelA=0;wheelT=n;wheelA+=e.deltaMode?Math.sign(d)*50:d;while(Math.abs(wheelA)>=40){const s=Math.sign(wheelA);pickSlot(sel+s);wheelA=Math.abs(wheelA)>=90?0:wheelA-s*40}},{passive:false});
// ---------- keys ----------
// a Korean letter that is still being put together: its keys belong to the browser. Without this an Enter counted twice there, and took the last letter along into the next line.
// (Safari ends the letter first and then sends such a key with the number 229.)
addEventListener('keydown',e=>{if((e.isComposing||e.keyCode===229)&&/^(INPUT|TEXTAREA)$/.test(e.target.tagName))e.stopImmediatePropagation()},true);
const typing=e=>e.target&&(e.target.tagName==='TEXTAREA'||e.target.tagName==='INPUT'&&e.target.type!=='range'&&e.target.type!=='file');
document.addEventListener('keydown',e=>{modK=e.ctrlKey||e.metaKey;if(typing(e))return;if(/^F([1-5]|11)$/.test(e.code)&&!title&&!loading)e.preventDefault();const c=kc(e.code);if(c)keyDown(c,e)});
function keyDown(c,e){
  if(/^F\d+$/.test(c)){if(c==='F11'&&canFull()){e.preventDefault();if(!e.repeat)toggleFull();return}if(c==='F1'||c==='F2'||c==='F3'||c==='F5'){e.preventDefault();if(e.repeat)return;if(c==='F2')takeShot();else if(title||loading)return;else if(c==='F1'){hideUI=!hideUI;document.body.classList.toggle('nohud',hideUI)}else if(c==='F3')dbgOn=!dbgOn;else third=(third+1)%3}return}
  if(loading){if(c==='Space'||c.startsWith('Arrow'))e.preventDefault();return}
  if(scr){if(c==='Escape'&&!e.repeat&&!halt()&&performance.now()-menuAt>250){e.preventDefault();if(scr==='ask')scrA[4](false);else if(scr==='sign'||scr==='book')SCR[scr].done();else if(scr!=='dead'&&scr!=='title')back()}return}
  if(ui.open){if(c==='Escape'||c==='KeyE'){e.preventDefault();if(!e.repeat)closeUI()}else if(uiKey(e,c))e.preventDefault();return}
  if(title||chatOn)return;
  if(/^(Space|Arrow|Tab|Alt|Slash|Quote)/.test(c)||(e.ctrlKey||e.metaKey||/^(Key|Digit)/.test(c))&&!e.altKey)e.preventDefault(); // letters too: Firefox brings the letter a moment after its key, and the T that opens the chat would stand in it
  if(c==='Escape'){if(!e.repeat){menuAt=performance.now();show('pause')}return}
  if(pl.dead)return;if(pl.sleep){if(c==='ShiftLeft'||c==='KeyE'||c==='Space')wake();return}
  if(playing()&&/^Mouse/.test(c)){e.preventDefault();if(!e.repeat)mouseAct(c,true);return}if(e.repeat){if(c==='KeyQ')dropHeld(e.ctrlKey||e.metaKey);else if(metaT&&/^Key[WASD]$/.test(c))keys.add(c);return}
  const now=e.timeStamp||performance.now();switch(c){
    case'KeyE':openBag();return;case'KeyT':openChat('');return;case'Slash':openChat('/');return;case'KeyL':show('goals');return;case'KeyQ':dropHeld(e.ctrlKey||e.metaKey);return;case'KeyF':swapHands();return;
    case'KeyW':if(now-wTap<300)sprintT=true;wTap=now;break;case'KeyR':sprintT=true;break;case'Space':tb.jq=1;if(creative()&&now-spTap<300){toggleFly();spTap=-999}else spTap=now;break}
  if(c.startsWith('Digit')&&c!=='Digit0')pickSlot(+c[5]-1);keys.add(c)}
// a Mac does not tell that a key goes up while Cmd is held: with Cmd all are let go, one that is really still down says so again
let metaT=false;document.addEventListener('keyup',e=>{modK=e.ctrlKey||e.metaKey;if(/^Meta/.test(e.code)){metaT=true;keys.clear()}const c=kc(e.code);if(!mouseAct(c,false))keys.delete(c);if(/^Alt/.test(e.code))e.preventDefault()});
addEventListener('blur',releaseKeys);
// (also asked when the world could be written nowhere: with the window it would be gone)
addEventListener('beforeunload',e=>{const on=!title&&!loading;if(on)saveWorld(false,true);if(on&&(modK||keys.has('ControlLeft')||keys.has('MetaLeft'))||saveBad&&!inWords&&!loading&&world&&!world.temp){e.preventDefault();e.returnValue=''}});
// ---------- the back key of a phone, a swipe from the edge, the back button of a mouse ----------
// It must not throw anybody out of a game: outside the first screen one step of our own lies on the history, and the key only uses up that one.
// An iPhone has no such key, only the swipe, and that only when there is a page to go back to: there the step would only make the swipe possible.
const backOn=!framed&&!window.claude&&!(iosDev&&history.length<2);let stepOn=false;try{stepOn=!!(history.state&&history.state.cube)}catch(e){}
function layStep(){if(!backOn||stepOn||title&&(scr==='title'||!scr))return;try{history.pushState({cube:1},'');stepOn=true}catch(e){}}
function stepBack(){if(bindFor){bindKey(null);return}if(chatOn)closeChat();else if(ui.open)closeUI();else if(halt()||scr==='dead')return;else if(scr==='ask')scrA[4](false);else if(scr==='sign'||scr==='book')SCR[scr].done();else if(scr==='title')note('한 번 더 누르면 게임에서 나가요');else if(scr)back();else if(!title){menuAt=performance.now();show('pause')}}
addEventListener('popstate',e=>{const was=stepOn;stepOn=!!(e.state&&e.state.cube);if(!backOn||stepOn||!was)return;stepBack();layStep()});
for(const n of['pointerup','keyup'])addEventListener(n,()=>setTimeout(layStep,0),{capture:true,passive:true});
for(const n of['pointerdown','pointerup','keydown','input','change','drop'])addEventListener(n,()=>{quickN=-1},{capture:true,passive:true}); // what is done now is not in the save of a moment ago
// ---------- what keys do ----------
function pickSlot(i){i=(i%9+9)%9;if(i===sel)return;sel=i;if(useHand===0)endUse();mine.p=null;mine.k=0;hudDirty=true}
function toggleFly(){if(MODE!==1||pl.ride)return;pl.fly=!pl.fly;if(pl.fly&&pl.ground)vel[1]=.12;tb.sneak=false;touchState()}
function dropHeld(all){const s=held(0);if(!s||gone())return;const n=all?s.n:1;throwOut({...s,n});s.n-=n;if(s.n<=0)setHeld(0,null);hudDirty=true;if(!swingOn)doSwing()}
function swapHands(){const a=inv[sel];inv[sel]=off[0];off[0]=a;endUse();hudDirty=true;sfx('equip',pos,.4)}
// the item that a block in the world would be
function itemOfB(b,m){switch(b){case LOG:case LEAVES:case SAPLING:return b+1000*(m&7);case SLAB_S:case SLAB_P:return b+1000*(m>>2);case DCSLAB:return CSLAB+1000*(m>>2&7);case TRIPW:return STRING;case COCOA:return COCOAB;case BERRY:return BERRIES;case POT:return POTP[m]||POT;case FRAME:{const t=aim&&tiles.get(gk(...aim.p));return t&&t.s[0]?t.s[0].id:FRAME}case DSLAB_S:return SLAB_S+1000*(m>>2);case DSLAB_P:return SLAB_P+1000*(m>>2);case STAIRS_W:case STAIRS_S:case GATE:case BED2:return b+1000*(m>>3);case TRAPDOOR:case DOOR:return b+1000*(m>>4&7);case SIGN:return b+1000*(m>>5);
  case PLANKS:case FENCE:case WALL:case WOOL:case CARPET:case TERRA_D:case CONCRETE:case STAINED:case STONEV:case MINERAL:case FLOWERS:return b+1000*m;case PUMPKIN:return b+(m?1000:0);case PISTON:return b+(m&16?1000:0);case PISTON_HEAD:return PISTON+(m&16?1000:0);
  case FURNACE_ON:return FURNACE;case SMOKER_ON:return SMOKER;case BLAST_ON:return BLAST;case LAMP_ON:return LAMP;case REDTORCH_OFF:return REDTORCH;case REDWIRE:return REDSTONE;case WHEAT:return SEEDS;case CARROTS:return CARROT;case POTATOES:return POTATO;case BEETROOTS:return BEETSEEDS;case PUMPKIN_STEM:return PUMPSEEDS;case MELON_STEM:return MELONSEEDS;case WATER:case LAVA:case FIRE:return 0;default:return b+1000*itemVar(b,m)}}
function pickBlock(){let id=0;if(aimMob)id=aimMob.t==='boat'?(aimMob.s?CBOAT:BOAT)+1000*(aimMob.wv||0):aimMob.t==='cart'?CARTI[aimMob.k||0]:aimMob.t?aimMob.t==='stand'?ASTAND:0:SPAWNEGG+1000*FR.indexOf(aimMob.k);else if(aim)id=itemOfB(aim.b,aim.m);if(!id)return;const i=inv.findIndex(s=>s&&s.id===id);if(i>=0&&i<9){pickSlot(i);return}let j=sel;if(inv[j])for(let k=0;k<9;k++)if(!inv[k]){j=k;break}
  if(i>=9){const a=inv[j];inv[j]=inv[i];inv[i]=a}else if(creative()){const q=inv[j]?inv.findIndex(s=>!s):-1;if(q>=0)inv[q]=inv[j];inv[j]={id,n:maxStack(id)}}else return;pickSlot(j);bump[j]=tickN;hudDirty=true}
// ---------- once a step: keys become wishes ----------
function inputTick(){const on=playing()&&!pl.dead&&!pl.sleep,k=c=>keys.has(c)?1:0;const id=held(0)?held(0).id:0;if(id!==lastHeld){lastHeld=id;pl.atkT=0}
  if(!on){inp.f=inp.s=0;inp.jump=inp.sneak=inp.sprint=false;mLn=mRn=0;tapQ=null;return}
  inp.f=clamp(k('KeyW')-k('KeyS')-joy.y-pj.y,-1,1);inp.s=clamp(k('KeyD')-k('KeyA')+joy.x+pj.x,-1,1);inp.jump=!!k('Space')||tb.jump||tb.jq>0;if(tb.jq>0)tb.jq--;inp.sneak=!!(k('ShiftLeft')||k('ShiftRight'))||tb.down||tb.sneak&&!pl.fly&&!pl.ride;
  if(inp.f<.3){sprintT=false;joy.run=false}inp.sprint=!!(k('ControlLeft')||k('ControlRight')||k('MetaLeft'))||sprintT||joy.run;if(sprintT&&(pl.food<=6&&survival()))sprintT=false}
// attacks, mining, placing
let mLt=0,mRt=0;
function actTick(){const on=playing()&&!pl.dead&&!pl.sleep;tapDir=tapHold?dirAt(tapHold.x,tapHold.y):null;findAim();if(!on){mineTick(false);useTick(false,false);return}
  if(tapQ){const q=tapQ;tapQ=null;tapDir=dirAt(q.x,q.y);findAim();if(aimMob&&!aimMob.t){if(!useMob(aimMob,0))attack();else doSwing()}else{useWait=0;doUse()}tapDir=tapHold?dirAt(tapHold.x,tapHold.y):null;findAim()}
  const cl=mLn>0,cr=mRn>0,T1=performance.now();mLn=mRn=0;if(cl)mLt=T1;if(cr)mRt=T1; // on a slow picture several ticks pass at once: a short press must still count once
  if(!mL&&!cl)missT=0; // a blow into the air holds the arm back only while the button stays down
  if(cl){mine.wait=0;if(pl.useT<=0&&missT<=0&&(aimMob||!aim))attack()}
  mineTick(mL||cl,cl||T1-mLt>230);useTick(mR||cr,cr,T1-mRt>(touchMode?260:190))} // a slow tap of a finger is still one block
