// ---------- What hands do in the windows ----------
// Mouse: as everywhere. Fingers: a tap takes or lays a whole stack, and in a window with two sides it sends the stack
// across at once; a finger that rests chooses how many; one that moves carries the stack, or spreads what is in hand over
// the places it crosses. What comes out of a workplace goes straight into the bag.
const HOLDMS=430,slip=()=>Math.max(9,5*G),amtEl=$('amt'),hintEl=$('uihint');
const TWOSIDE=new Set(['chest','furnace','enchant','anvil','grind','cut','brew','horse','loom','carto']);
const canFast=()=>ui.open==='inv'||ui.open==='craft'||ui.open==='creative'||TWOSIDE.has(ui.open),fastKey=()=>TWOSIDE.has(ui.open)?'fastBox':'fastInv',fastOn=()=>canFast()&&!!opt[fastKey()];
let lastC={s:null,t:0},lastT={s:null,t:0},tch=null,hintT=0,fingerT=-9999;
// a line of text below the window
function uiSay(t,sec=2.4){hintEl.textContent=t;hintEl.hidden=false;clearTimeout(hintT);hintT=setTimeout(()=>hintEl.hidden=true,sec*1000)}
// how much of a stack a place still takes
const room=(s,q)=>{if(!s||s.out||s.cr||s.trash||!s.ok(q))return 0;const p=s.A[s.i];return p?canMerge(p,q)?Math.max(0,cap(s,p)-p.n):0:cap(s,q)};
const bagFirst=()=>[...zone('bag'),...zone('bar')],barFirst=()=>[...zone('bar'),...zone('bag')];
const bagRoom=q=>{let n=0;for(let i=0;i<36&&n<q.n;i++){const s=inv[i];if(!s)n+=maxStack(q.id);else if(canMerge(s,q))n+=maxStack(q.id)-s.n}return Math.min(n,q.n)};
// ---------- what a workplace gives ----------
const full_=()=>uiSay('가방이 가득 찼어요');
let popT=0;function gained(id,n0){const n=countOf(id)-n0,t=performance.now();if(n>0){if(t-popT>70){popT=t;sfx('pop',pos,.25)}uiSay(`${nameOf(id)} +${n} · 모두 ${countOf(id)}개`)}}
// one portion, straight into the bag
function takeOut(s){const q=s.get();if(!q)return;if(s.can&&!s.can()){uiSay('레벨이 모자라요');return}const k=s.part?bagRoom(q):fits(q)?q.n:0,n0=countOf(q.id);if(!k){if(!ui.cur){press(s,0);ui.rest=s}full_();return}const w={...q,n:k};s.take(k);moveTo(w,barFirst());if(w.n>0)throwOut(w);refill();refresh();gained(q.id,n0)}
// as much as there are goods for: what lies there, and when that is one portion from the recipe book all that the bag still holds
function takeAll(s){const q=s.get();if(!q)return;if(s.can&&!s.can()){uiSay('레벨이 모자라요');return}const n0=countOf(q.id),r=ui.auto,one=!!r&&!!ui.grid&&ui.grid.A.every(c=>!c||c.n===1);let a=n0;quick(s);
  for(let k=0;one&&k<64;k++){const b=countOf(q.id);if(b===a||stillLaid(r)||!canMake(r,stock()))break;a=b;fillRecipe(r,true,q.id,true);quick(s)}
  refill();refresh();if(countOf(q.id)===n0)full_();else gained(q.id,n0)}
// goods lie there, not just the empty buckets and bottles that a piece has left behind
const stillLaid=r=>ui.grid.A.some(q=>q&&(q.id!==BUCKET&&q.id!==BOTTLE||recIng(r).includes(q.id)));
// a finger that stays on what comes out goes on making, faster and faster, until it is lifted
function goOn(t,id,k){if(tch!==t||!ui.open)return;const s=t.s,q=s.get();if(!q||q.id!==id)return;const n=countOf(id);takeOut(s);if(countOf(id)===n)return;t.tm=setTimeout(()=>goOn(t,id,k+1),Math.max(35,170-22*k))}
// what was laid out from the recipe book is laid out again for the next piece
function refill(){const r=ui.auto;if(!r||!ui.grid||stillLaid(r))return;const A=ui.grid.A;for(let i=0;i<A.length;i++)if(A[i]){const n=addStack(A[i]);A[i]=n?{...A[i],n}:null}if(canMake(r,stock()))fillRecipe(r,false,r.o[0],true)}
// ---------- the buttons above a window ----------
function headLook(){const box=ui.open==='chest';$('pIn').hidden=$('pOut').hidden=!box;$('pSort').hidden=!box&&ui.open!=='inv';const f=$('pFast');f.hidden=!canFast();f.classList.toggle('on',fastOn());f.setAttribute('aria-pressed',String(fastOn()))}
function sendAll(from,to){let n=0,left=0;for(const s of zone(from)){const q=s.A[s.i];if(!q||cursed(s))continue;const a=q.n;moveTo(q,to);n+=a-q.n;left+=q.n;if(q.n<=0)putS(s,null)}hudDirty=true;refresh();if(n)sfx('pop',pos,.3);if(left)uiSay(from==='box'?'가방이 가득 찼어요':'더 들어갈 자리가 없어요');else if(!n)uiSay(from==='box'?'비어 있어요':'가방에 넣을 물건이 없어요. 아래 칸의 물건은 그대로 두어요')}
// equal things together, tools first, then food and stuff, then blocks in the order of the creative list
let ordM=null;const ordOf=id=>{if(!ordM){ordM=new Map();let n=0;for(const t of[4,5,0,1,2,3])for(const q of TABS[t][1]()){const i=typeof q==='number'?q:q.id;if(!ordM.has(i))ordM.set(i,n++)}}return ordM.get(id)??ordM.get(bs(id))??1e6+id};
function tidy(L){const S=[];for(const s of L){const q=s.A[s.i];if(!q)continue;let n=q.n;for(const o of S)if(n>0&&canMerge(o,q)){const k=Math.min(n,maxStack(o.id)-o.n);if(k>0){o.n+=k;n-=k}}if(n>0)S.push({...q,n})}
  const k=S.map(q=>[ordOf(q.id),q.id,JSON.stringify([q.nm,q.e,exOfS(q)]),q.d||0,-q.n,q]).sort((a,b)=>{for(let i=0;i<5;i++)if(a[i]!==b[i])return a[i]<b[i]?-1:1;return 0});L.forEach((s,i)=>putS(s,k[i]?k[i][5]:null))}
{ const on=(id,f)=>$(id).addEventListener('click',()=>{if(!ui.open)return;sfx('uiclick',pos,.4);f()});
  on('pOut',()=>sendAll('box',bagFirst()));on('pIn',()=>sendAll('bag',zone('box')));
  on('pSort',()=>{tidy(zone(ui.open==='chest'?'box':'bag'));refresh()});
  on('pFast',()=>{const k=fastKey();opt[k]=!opt[k];saveOpt();headLook();uiSay(opt[k]?'바로 옮기기 켬: 누르면 반대쪽으로 가요':'바로 옮기기 끔: 누르면 집고, 다시 누르면 놓아요',3)})}
// ---------- choosing how many ----------
function amtOpen(s,put,x,y){const q=put?ui.cur:inS(s);if(!q)return false;const max=put?Math.min(q.n,room(s,q)):q.n;if(max<2)return false;const c=amtEl.firstElementChild,m=iconPx();ui.amt={s,put,max,x,base:put?max:Math.ceil(max/2),n:0};c.width=c.height=m;c.style.width=c.style.height=16*G+'px';const g=c.getContext('2d');g.imageSmoothingEnabled=false;drawStack(g,{...q,n:1},0,0,m);amtEl.hidden=false;tipEl.hidden=true;amtSet(ui.amt.base);
  const r=amtEl.getBoundingClientRect(),top=y-r.height-26*G;amtEl.style.transform=`translate(${clamp(x-r.width/2,4,Math.max(4,innerWidth-r.width-4))}px,${top>4?top:Math.min(innerHeight-r.height-4,y+24*G)}px)`;return true}
function amtSet(n){const a=ui.amt;if(n===a.n)return;if(a.n)buzz(3);a.n=n;amtEl.querySelector('b').textContent=`${n} / ${a.max}`;amtEl.querySelector('u').style.width=n/a.max*100+'%'}
// to the right more, to the left fewer; near one the steps are finer
function amtMove(x){const a=ui.amt,d=x-a.x,far=Math.max(80,38*G),t=v=>clamp((Math.abs(d)-5)/Math.max(24,Math.min(far,v-10)),0,1);amtSet(clamp(Math.round(d>0?a.base+(a.max-a.base)*t(innerWidth-a.x):1+(a.base-1)*Math.pow(1-t(a.x),1.4)),1,a.max))}
function amtDone(){const a=ui.amt,s=a.s,q=inS(s),c=ui.cur;amtOff();if(a.put){const k=c?Math.min(a.n,c.n,room(s,c)):0;if(k>0){if(q)q.n+=k;else putS(s,{...c,n:k});c.n-=k;if(c.n<=0)ui.cur=null;else ui.rest=s}}
  else if(q&&!c){const k=Math.min(a.n,q.n);if(fastOn()&&sendSome(s,k)){}else{ui.cur={...q,n:k};ui.own=true;q.n-=k;putS(s,q);ui.rest=s}}if(s.z==='grid')ui.auto=null;hudDirty=true;refresh()}
function amtOff(){ui.amt=null;amtEl.hidden=true}
// a part of a stack to the other side; false when nothing went
function sendSome(s,k){const q=s.A[s.i],rest=q.n-k;putS(s,{...q,n:k});quick(s,TWOSIDE.has(ui.open));const l=s.A[s.i]?s.A[s.i].n:0;putS(s,rest+l>0?{...q,n:rest+l}:null);return l<k}
// ---------- fingers ----------
function fingerOff(){if(!tch)return;clearTimeout(tch.tm);if(tch.el)tch.el.classList.remove('dn');tch=null}
const markEl=el=>{if(!tch||tch.el===el)return;if(tch.el)tch.el.classList.remove('dn');tch.el=el;if(el)el.classList.add('dn')};
function fingerDown(e,s,x,y){fingerT=performance.now();const rc=e.target.closest('.rc');const a=document.activeElement;if(a&&a!==document.body&&a.blur)a.blur();
  if(!rc&&!(s&&s.cr))try{uiEl.setPointerCapture(e.pointerId)}catch(_){}
  tch={id:e.pointerId,s,rc,x,y,had:!!ui.cur,mv:false,el:null};markEl(s?s.el:rc);if(s&&!s.cr||rc)tch.tm=setTimeout(fingerRests,HOLDMS);drawCur()}
function fingerRests(){const t=tch;if(!t||t.mv||!ui.open)return;const s=t.s,c=ui.cur;if(t.rc){t.done=true;buzz(14);fillRecipe(t.rc._r,true,t.rc._r.o[0]);return}if(!s||s.trash||cursed(s))return;const q=inS(s);
  if(s.out){if(q){t.done=true;buzz(14);goOn(t,q.id,0)}return}
  if(q&&!c&&q.c&&bs(q.id)===BUNDLE||c&&!q&&c.c&&bs(c.id)===BUNDLE){t.done=true;buzz(12);press(s,2);ui.rest=s;refresh();return}
  if(amtOpen(s,!!c,t.x,t.y)){t.done=true;buzz(12)}}
function fingerMove(x,y){const t=tch;if(ui.amt){amtMove(x);return}if(t.done)return;if(!t.mv){if(Math.hypot(x-t.x,y-t.y)<=slip())return;t.mv=true;clearTimeout(t.tm);tipEl.hidden=true;const s=t.s;if(t.rc||s&&s.cr){markEl(null);return}
    if(t.had){if(s&&!s.out&&!s.trash){ui.drag={b:0,list:[]};if(mayDrag(s))ui.drag.list.push(s)}else t.carry=true}else if(s&&inS(s)&&!cursed(s)&&!(s.can&&!s.can())){press(s,0);if(ui.cur){t.from=s;t.carry=true}}}
  if(t.rc||t.s&&t.s.cr)return;ui.mouse=[x,y];const s=slotAt(x,y);if(ui.drag&&ui.cur&&s&&!ui.drag.list.includes(s)&&mayDrag(s)){ui.drag.list.push(s);spreadPlan();drawSlots();buzz(3)}markEl(t.carry&&ui.cur&&s&&!s.cr&&!s.out?s.el:null);drawCur()}
// a carried stack goes back where it came from, or into the bag
function goBack(f){const c=ui.cur;if(!c)return;if(f&&!f.out&&!inS(f)&&f.ok(c)&&c.n<=cap(f,c)){putS(f,c);ui.cur=null}else if(f&&f.out){moveTo(c,barFirst());if(c.n<=0)ui.cur=null}}
function fingerUp(e,x,y){fingerT=performance.now();const t=tch;fingerOff();if(ui.amt){if(e.type==='pointercancel')amtOff();else amtDone();return}
  if(e.type==='pointercancel'){if(t.from)goBack(t.from);ui.drag=null;ui.prev=null;return refresh()}if(t.done)return refresh();if(!t.mv)return tapped(t,x,y);
  if(ui.drag){const l=ui.drag.list;if(ui.prev)spreadDo();else if(l.length)press(l[0],0);if(l.length)ui.rest=l[l.length-1];ui.drag=null;ui.prev=null;return refresh()}
  if(t.carry&&ui.cur){const s=slotAt(x,y),f=t.from;if(s&&!s.cr&&!s.out){press(s,0);ui.rest=s;if(f&&f!==s&&ui.cur)goBack(f)}else if(outside(x,y))throwCur(true);else goBack(f)}refresh()}
function tapped(t,x,y){const s=t.s,now=performance.now();if(t.rc){fillRecipe(t.rc._r,false,t.rc._r.o[0]);return}
  if(!s){if(outside(x,y)){if(ui.cur)throwCur(true);else closeUI()}return}if(s.out){takeOut(s);return}
  const two=lastT.s===s&&now-lastT.t<330;lastT={s:null,t:0};ui.rest=s;
  if(s.cr){if(two||fastOn()){ui.cur=null;crQuick(s.id,s.e,s.A[0])}else{press(s,0);if(ui.cur)lastT={s,t:now}}}
  else if(two){if(ui.cur&&!inS(s))press(s,0);if(inS(s))quick(s)}
  else if(!ui.cur&&fastOn()&&inS(s)&&!s.trash&&!cursed(s)){const q=inS(s),n=q.n,id=q.id;ui.rest=null;quick(s,TWOSIDE.has(ui.open));const l=inS(s);if(l&&l.n===n&&l.id===id){ui.rest=s;press(s,0)}else{refresh();return}}
  else{const c=ui.cur;press(s,0,false);if(!c&&ui.cur)lastT={s,t:now}}
  refresh();showTip(s,true)}
// ---------- the mouse ----------
function mouseDown(e,s,x,y){const now=performance.now(),b=e.button;e.preventDefault();const a=document.activeElement;if(a&&a!==document.body)a.blur();ui.lift=null;if(!s){const rc=e.target.closest('.rc');if(rc){if(b===2)fillRecipe(rc._r,true,rc._r.o[0]);return}if(outside(x,y))ui.cur?throwCur(b===0):b===0&&closeUI();return}
  if(b===1){if(creative()){const q=inS(s);if(ui.cur&&!s.cr){ui.drag={b:1,list:[s]};return}if(q)ui.cur={...q,n:maxStack(q.id)}}return refresh()}
  const dbl=b===0&&lastC.s===s&&now-lastC.t<260;lastC={s,t:dbl?0:now};
  if(dbl&&e.shiftKey&&ui.sent&&!(inS(s)&&inS(s).id!==ui.sent)){const mine=s.z==='bag'||s.z==='bar';for(const o of ui.slots)if(!o.out&&!o.cr&&!o.trash&&!cursed(o)&&(mine?o.z===s.z:o.z===s.z)&&inS(o)&&inS(o).id===ui.sent)quick(o);return refresh()}
  if(dbl&&ui.cur&&!e.shiftKey&&!s.cr&&!s.out){gather();return}
  if(!ui.cur||e.shiftKey||s.out||s.cr||s.trash){const q=inS(s),was=ui.cur;if(e.shiftKey)ui.sent=q&&!s.out&&!s.cr?q.id:0;press(s,b,e.shiftKey);if(s.out&&!e.shiftKey)refill();if(e.shiftKey)ui.drag={shift:1,last:s};else if(!was&&ui.cur&&!s.cr)ui.lift={s,t:now};if(s.out)refresh();return}
  ui.drag={b,list:[s]}}
function mouseMove(e,x,y){ui.mouse=[x,y];ui.touch=false;const s=slotAt(x,y);if(s!==ui.hov){ui.hov=s;tipNow()}const d=ui.drag;
  if(d&&e.isTrusted&&!e.buttons)mouseUp(x,y); // the button was let go outside the page
  else if(d&&s){if(d.shift){if(d.last!==s){d.last=s;quick(s);refresh()}}else if(!d.list.includes(s)&&ui.cur){if(d.list.length===1&&!dragOk(d.list[0]))d.list.length=0;if(mayDrag(s)){d.list.push(s);spreadPlan();drawSlots()}}}drawCur();moveTip()}
function mouseUp(x,y){const d=ui.drag,l=ui.lift;ui.lift=null;ui.drag=null;
  if(d){if(!d.shift){if(ui.prev){ui.drag=d;spreadDo();ui.drag=null}else if(d.b!==1){const s=d.list[0]||slotAt(x,y);if(s&&!s.out&&!s.cr)press(s,d.b,false)}}ui.prev=null;refresh();return}
  // a stack that was pulled to another place with the button held down
  if(l&&ui.cur&&performance.now()-l.t>250){const s=slotAt(x,y);if(s&&s!==l.s&&!s.out&&!s.cr){press(s,0,false);refresh()}}}
// ---------- both ----------
uiEl.addEventListener('pointerdown',e=>{const el=e.target;if(el.closest('button,input,.scroll')&&!el.closest('.slot'))return;const x=e.clientX,y=e.clientY,s=slotAt(x,y);if(e.pointerType==='mouse'){ui.touch=false;ui.mouse=[x,y];mouseDown(e,s,x,y);return}
  if(tch&&!e.isPrimary&&ptrs.has(tch.id))return;if(tch)fingerUp({type:'pointercancel'},x,y);/* its end was never told */ui.touch=true;ui.mouse=[x,y];fingerDown(e,s,x,y)});
uiEl.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')mouseMove(e,e.clientX,e.clientY);else if(tch&&e.pointerId===tch.id)fingerMove(e.clientX,e.clientY)});
{ const up=e=>{if(e.pointerType==='mouse')mouseUp(e.clientX,e.clientY);else if(tch&&e.pointerId===tch.id)fingerUp(e,e.clientX,e.clientY)};uiEl.addEventListener('pointerup',up);uiEl.addEventListener('pointercancel',up)}
uiEl.addEventListener('contextmenu',e=>e.preventDefault());
