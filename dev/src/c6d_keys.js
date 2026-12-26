// ---------- Keys that can be changed, and the whole screen ----------
// Every action keeps the name of its first key; kc() turns the key that was pressed into that name ('' = has no use any more).
const BIND=[['이동'],['KeyW','앞으로'],['KeyS','뒤로'],['KeyA','왼쪽으로'],['KeyD','오른쪽으로'],['Space','점프'],['ShiftLeft','웅크리기'],['ControlLeft','달리기'],
  ['하기'],['Mouse0','캐기 · 공격'],['Mouse2','놓기 · 쓰기'],['Mouse1','보는 블록 고르기'],['KeyQ','버리기'],['KeyF','양손 바꾸기'],['KeyE','가방'],
  ['칸 고르기'],...Array.from({length:9},(_,i)=>['Digit'+(i+1),(i+1)+'번 칸']),
  ['그 밖에'],['KeyT','채팅'],['Slash','명령어'],['KeyL','발전 과제'],['F5','시점 바꾸기'],['F1','화면 요소 숨기기'],['F2','사진 찍기'],['F3','정보'],['F11','전체 화면']];
let keyM=new Map(),bindFor='',modK=false;
const keyFor=a=>(opt.keys&&opt.keys[a])??a;
function mapKeys(){keyM=new Map();const own=new Set();for(const[a,t]of BIND)if(t){own.add(a);if(keyFor(a)!==a)keyM.set(a,'')}if(keyFor('ShiftLeft')!=='ShiftLeft')keyM.set('ShiftRight','');if(keyFor('ControlLeft')!=='ControlLeft'){keyM.set('ControlRight','');keyM.set('MetaLeft','')}for(const a of own)if(keyFor(a)&&keyFor(a)!==a)keyM.set(keyFor(a),a)}
const kc=c=>keyM.get(c)??c;
const KNAME={Space:'스페이스',ShiftLeft:'왼쪽 Shift',ShiftRight:'오른쪽 Shift',ControlLeft:'왼쪽 Ctrl',ControlRight:'오른쪽 Ctrl',AltLeft:'왼쪽 Alt',AltRight:'오른쪽 Alt',MetaLeft:'왼쪽 Meta',MetaRight:'오른쪽 Meta',CapsLock:'Caps Lock',Enter:'Enter',Backspace:'Backspace',Tab:'Tab',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Slash:'/',Backslash:'\\',Period:'.',Comma:',',Semicolon:';',Quote:"'",Backquote:'`',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Mouse0:'왼쪽 버튼',Mouse1:'가운데 버튼',Mouse2:'오른쪽 버튼',Mouse3:'버튼 4',Mouse4:'버튼 5','':'없음'};
const keyName=c=>KNAME[c]??c.replace(/^Key|^Digit/,'').replace(/^Numpad/,'숫자판 '),kn=a=>keyName(keyFor(a));
// a key was pressed while an action waits for its new one
function bindKey(c){const a=bindFor;if(!a)return false;bindFor='';if(c!==null){const k={...opt.keys};if(c===a)delete k[a];else k[a]=c;opt.keys=k;mapKeys();saveOpt()}if(scr==='keys')paintKeys();return true}
let paintKeys=()=>{};
SCR.keys=()=>{const F=el('div.opts.scroll',{}),B=[];for(const[a,t]of BIND){if(!t){F.append(el('h3',{},a));continue}const b=btn('',()=>{bindFor=bindFor===a?'':a;paintKeys()},'small',{id:'k_'+a});B.push([a,b]);F.append(el('div.o',{},el('span',{},t),b))}
  paintKeys=()=>{const N={};for(const[a]of B)N[keyFor(a)]=(N[keyFor(a)]||0)+1;for(const[a,b]of B){const k=keyFor(a);b.textContent=bindFor===a?'키를 누르세요…':keyName(k);b.classList.toggle('on',bindFor===a);b.classList.toggle('clash',bindFor!==a&&!!k&&N[k]>1)}};paintKeys();
  return card('키 바꾸기',el('p.dim',{},'바꿀 칸을 누르고 새 키나 마우스 버튼을 누르세요. Esc를 누르면 그 칸을 비워요. 겹치는 키는 빨갛게 보여요.'),F,row(btn('처음 값으로',()=>{opt.keys={};bindFor='';mapKeys();saveOpt();paintKeys()},'plain'),btn('완료',()=>{bindFor='';back()},'go')))};
let eatClick=false,sideB=false; // the press that chose a mouse button must not press the button under it as well
// waiting for a key: caught before anything else sees it
addEventListener('keydown',e=>{if(!bindFor)return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)bindKey(e.code==='Escape'?'':e.code)},true);
addEventListener('mousedown',e=>{eatClick=false;sideB=e.button>2&&(!!bindFor||playing());if(!bindFor)return;e.preventDefault();e.stopImmediatePropagation();eatClick=true;bindKey('Mouse'+e.button)},true);
addEventListener('click',e=>{if(eatClick){eatClick=false;e.preventDefault();e.stopImmediatePropagation()}},true);
// ---------- the whole screen ----------
const fullEl=()=>document.fullscreenElement||document.webkitFullscreenElement||null,canFull=()=>!!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
function toggleFull(){const d=document.documentElement;try{if(fullEl()){(document.exitFullscreen||document.webkitExitFullscreen).call(document);return}const r=(d.requestFullscreen||d.webkitRequestFullscreen).call(d,{navigationUI:'hide'});if(r&&r.then&&touchDev)r.then(()=>{const o=screen.orientation;if(o&&o.lock)return o.lock('landscape')}).catch(()=>{});if(r&&r.catch)r.catch(()=>note('전체 화면으로 바꾸지 못했어요','bad'))}catch(e){note('전체 화면으로 바꾸지 못했어요','bad')}}
// inside the whole screen some browsers also hand over Esc, Ctrl+W and the like
function fullNow(){const on=!!fullEl(),k=navigator.keyboard;if(k&&k.lock)try{if(on)k.lock(['Escape','Tab','KeyW','KeyQ','KeyS','KeyD','KeyA','KeyE','KeyF','KeyR','KeyT','KeyN','KeyL','F1','F2','F3','F5','F11']).catch(()=>{});else k.unlock()}catch(e){}const b=$('o_full');if(b)b.textContent=on?'켬':'끔'}
document.addEventListener('fullscreenchange',fullNow);document.addEventListener('webkitfullscreenchange',fullNow);
mapKeys();
