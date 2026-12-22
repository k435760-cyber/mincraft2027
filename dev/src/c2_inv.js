// ---------- Windows with slots: bag, crafting, chests, furnaces, enchanting, anvil, creative list ----------
const ui={open:'',at:null,cur:null,slots:[],grid:null,rec:null,prev:null,mouse:[0,0],tab:0,ghost:null};
const craft4=[null,null,null,null],craft9=new Array(9).fill(null),enchS=[null,null],anvS=[null,null];let G=2; // G: css pixels per picture pixel
const uiEl=$('ui'),pan=$('pan'),ptop=$('ptop'),pinv=$('pinv'),curC=$('cur'),tipEl=$('tip');
const mkEl=(t,c,p,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;if(p)p.append(e);return e};
const cap=(s,q)=>Math.min(s.max||64,maxStack(q.id)),inS=s=>s.out?s.get():s.A[s.i];
function putS(s,v){s.A[s.i]=v&&v.n>0?v:null;hudDirty=true}
// slots: A list or record, i place, ok what may lie there, out result only, z group for quick moves
const mkS=(A,i,z,o={})=>({A,i,z,ok:()=>true,...o});
const slotPx=()=>18*G,iconPx=()=>Math.round(16*G*(devicePixelRatio||1));
function addSlot(s,box,cls=''){const e=mkEl('div','slot '+cls,box),n=iconPx(),c=mkCv(n);e.append(c);s.el=e;s.g=c.getContext('2d');s.g.imageSmoothingEnabled=false;s.key='';e._s=s;ui.slots.push(s);return s}
const keyOf=q=>q?q.id+'x'+q.n+(q.d?'d'+q.d:'')+(q.e?'e':'')+(q.id===COMPASS||q.id===CLOCK?tickN>>2:''):'';
function drawSlots(){if(!ui.open)return;const n=iconPx();for(const s of ui.slots){let q=inS(s),f=null;if(ui.prev&&ui.prev.has(s)){q=ui.prev.get(s);f={n:q.n,col:q.n>=cap(s,q)?'#ffe27a':'#fff'}}const gh=!q&&ui.ghost&&s.z==='grid'?ui.ghost[s.i]:0,k=keyOf(q)+(f?'p':'')+(gh?'g'+gh:'');if(k===s.key)continue;s.key=k;if(s.g.canvas.width!==n){s.g.canvas.width=s.g.canvas.height=n;s.g.imageSmoothingEnabled=false}s.g.clearRect(0,0,n,n);
    if(q)drawStack(s.g,q,0,0,n,f);else if(gh){s.g.globalAlpha=.35;s.g.drawImage(icon(gh,n),0,0);s.g.globalAlpha=1}s.el.classList.toggle('has',!!q)}drawCur()}
function drawCur(){const q=ui.cur;if(!q||!ui.open){curC.style.display='none';ui.curK='';return}let n=q.n;if(ui.prev)n=ui.left;const k=keyOf(q)+'|'+n+'|'+G;if(k!==ui.curK){ui.curK=k;const m=iconPx();curC.width=curC.height=m;const g=curC.getContext('2d');g.imageSmoothingEnabled=false;if(n>0)drawStack(g,{...q,n},0,0,m,n===1&&ui.prev?{n:1}:null)}
  curC.style.display='block';const z=16*G,up=ui.touch?z*.9:0;curC.style.width=curC.style.height=z+'px';curC.style.transform=`translate(${ui.mouse[0]-z/2}px,${ui.mouse[1]-z/2-up}px)`}
// ---------- opening and closing ----------
const TITLES={inv:'가방',craft:'제작대',chest:'상자',furnace:'화로',enchant:'마법 부여',anvil:'모루',creative:'크리에이티브'};
function chestRec(x,y,z){const k=gk(x,y,z);let t=tiles.get(k);if(!t){const s=metaAt(x,y,z)&32&&get(x,y,z)===CHEST?lootChest(x,y,z):[];while(s.length<27)s.push(null);tiles.set(k,t={t:'k',s})}else if(t.t!=='k'&&!t.s)t.s=new Array(27).fill(null);return t}
function furnRec(k){let t=tiles.get(k);if(!t)tiles.set(k,t={t:'f',in:null,fuel:null,out:null,burn:0,max:0,cook:0,xp:0});return t}
function openUI(kind,o={}){if(pl.dead||pl.sleep)return;if(ui.open)closeUI(true);if(kind==='inv'&&creative())kind='creative';endUse();ui.open=kind;ui.at=o.at??null;ui.ghost=null;ui.cur=null;ui.slots=[];ui.grid=null;ui.rec=null;ptop.replaceChildren();pinv.replaceChildren();pan.className='pan k-'+kind;let title=TITLES[kind];const P=o.at!=null?unpack(o.at):null;$('bookB').hidden=!(kind==='inv'||kind==='craft');
  const row=(c,p=ptop)=>mkEl('div',c,p);
  if(kind==='inv'||kind==='craft'){const w=kind==='craft'?3:2,A=w===3?craft9:craft4;ui.grid={A,w};
    if(kind==='inv'){const a=row('acol');for(let j=0;j<4;j++)addSlot(mkS(arm,j,'arm',{max:1,ok:q=>IT[q.id]&&IT[q.id].armor===j}),a,'a'+j);const d=mkEl('canvas','doll',ptop);ui.doll=d;const b=row('ocol');addSlot(mkS(off,0,'off'),b,'aoff')}
    const g=row('cgrid c'+w);for(let i=0;i<w*w;i++)addSlot(mkS(A,i,'grid'),g);row('carrow');addSlot({out:1,z:'res',get:craftRes,take:craftUse},row('cres'),'big')}
  else if(kind==='chest'){const L=[];const[x,y,z]=P,b=get(x,y,z),m=metaAt(x,y,z);const get1=(X,Z)=>{const r=chestRec(X,y,Z);if(metaAt(X,y,Z)&32)setBlock(X,y,Z,CHEST,metaAt(X,y,Z)&~32,1);return r};if(b===CHEST&&m&24){const[dx,dz]=chestSide(m),q=[get1(x,z),get1(x+dx,z+dz)];L.push(...(m&16?q:q.reverse()));title='큰 상자'}else L.push(get1(x,z));if(b===BARREL)title='통';const g=row('rows'+(L.length>1?' two':''));for(const r of L)for(let i=0;i<27;i++)addSlot(mkS(r.s,i,'box'),g);sfx(b===BARREL?'barrel':'chest',[x+.5,y+.5,z+.5],.5);adv('chest')}
  else if(kind==='furnace'){const r=ui.rec=furnRec(o.at),b=get(...P),kt=KEEPT[b];title=['','화로','훈연기','용광로'][kt]||'화로';const c=row('fcol');addSlot(mkS(r,'in','in'),c);ui.flame=mkEl('div','flame',c);ui.flame.append(mkEl('i'));addSlot(mkS(r,'fuel','fuel',{ok:q=>fuelOf(q.id)>0||q.id===BUCKET}),c);ui.arrow=row('carrow fill');ui.arrow.append(mkEl('i'));
    addSlot({out:1,z:'res',get:()=>r.out,take:n=>{const o=r.out;r.out=o.n>n?{...o,n:o.n-n}:null;if(r.xp){const x=fl(r.xp)+(Math.random()<r.xp%1?1:0);r.xp=0;if(x)spawnXP([pos[0],pos[1]+.6,pos[2]],x)}onGet(o.id);if(IT[o.id]&&IT[o.id].food)adv('cook')}},row('cres'),'big')}
  else if(kind==='enchant'){const c=row('ecol');addSlot(mkS(enchS,0,'eit',{max:1,ok:q=>!!enchVal(q.id)&&!q.e}),c);addSlot(mkS(enchS,1,'elap',{ok:q=>q.id===LAPIS}),c,'lap');ui.shelf=shelves(...P);const l=row('elist');ui.off=[0,1,2].map(i=>{const b=mkEl('button','eopt',l);b.append(mkEl('b'),mkEl('span'),mkEl('i'));b.onclick=()=>enchPick(i);return b});row('enote').textContent=`책장 ${Math.min(15,ui.shelf)}개`}
  else if(kind==='anvil'){const n=mkEl('input','aname',ptop);n.maxLength=30;n.placeholder='이름 바꾸기';n.oninput=()=>{ui.nm=n.value;refresh()};n.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'||e.key==='Escape')n.blur()};ui.nameIn=n;ui.nm=undefined;const c=row('arow');addSlot(mkS(anvS,0,'an0'),c);row('plus',c).textContent='+';addSlot(mkS(anvS,1,'an1'),c);row('carrow',c);addSlot({out:1,z:'res',get:()=>{const r=ui.anv;return r&&!r.far?r.out:null},take:anvilTake,can:()=>creative()||ui.anv&&pl.lvl>=ui.anv.cost},c,'big');ui.cost=row('acost')}
  else if(kind==='creative')creativeUI();
  if(kind!=='creative')bagRows(pinv,true);
  $('ptt').textContent=title;uiEl.hidden=false;document.body.classList.add('ui');releaseKeys();unlockPtr();if(ui.grid)showBook(opt.book);else{bookEl.hidden=true;uiEl.classList.remove('bk')}refresh()}
function bagRows(p,bag){if(bag){const g=mkEl('div','rows',p);for(let i=9;i<36;i++)addSlot(mkS(inv,i,'bag'),g)}const h=mkEl('div','rows bar',p);for(let i=0;i<9;i++)addSlot(mkS(inv,i,'bar'),h)}
function closeUI(quiet){if(!ui.open)return;const k=ui.open;if(ui.drag)ui.drag=null;ui.prev=null;const back=q=>{if(q){const n=addStack(q);if(n)throwOut({...q,n})}};
  if(ui.grid)for(let i=0;i<ui.grid.A.length;i++){back(ui.grid.A[i]);ui.grid.A[i]=null}for(const A of k==='enchant'?[enchS]:k==='anvil'?[anvS]:[])for(let i=0;i<2;i++){back(A[i]);A[i]=null}if(ui.cur){if(!creative())back(ui.cur);ui.cur=null}
  if(k==='chest'&&ui.at!=null){const p=unpack(ui.at);sfx('chestc',[p[0]+.5,p[1]+.5,p[2]+.5],.5)}ui.open='';ui.at=null;ui.slots=[];ui.grid=null;ui.rec=null;ui.doll=null;uiEl.hidden=true;document.body.classList.remove('ui');tipEl.hidden=true;drawCur();hudDirty=true;worldTouched=true;if(!quiet)relock()}
// everything that depends on what lies in the slots
function refresh(){if(!ui.open)return;if(ui.open==='anvil'){const a=anvS[0];if(a!==ui.anA){ui.anA=a;ui.nm=undefined;ui.nameIn.value=a?a.nm||nameOf(a.id):''}ui.anv=anvilOut(a,anvS[1],ui.nm);const r=ui.anv;ui.cost.textContent=!r?'':r.far?'비용이 너무 커요 (39레벨까지)':`비용 ${r.cost}레벨`;ui.cost.className='acost'+(r&&(r.far||!creative()&&pl.lvl<r.cost)?' bad':'')}
  if(ui.open==='enchant'){const L=offers(enchS[0],ui.shelf),lp=enchS[1]?enchS[1].n:0;ui.offL=L;ui.off.forEach((b,i)=>{const o=L[i],k=o&&Object.keys(o.e)[0];b.disabled=!o||!creative()&&(pl.lvl<o.c||lp<=i);b.children[0].textContent=i+1;b.children[1].textContent=o?enchName(k,o.e[k])+' …?':'';b.children[2].textContent=o?o.c:''})}
  if(ui.grid&&ui.ghost&&ui.grid.A.some(Boolean))ui.ghost=null;if(!$('book').hidden&&ui.grid)bookSoon();drawSlots();tipNow()}
function enchPick(i){const o=ui.offL&&ui.offL[i],s=enchS[0];if(!o||!s)return;if(!creative()){if(pl.lvl<o.c||!enchS[1]||enchS[1].n<=i)return;takeLevels(i+1);enchS[1].n-=i+1;if(!enchS[1].n)enchS[1]=null}enchS[0]=s.id===BOOK?{id:EBOOK,n:1,e:o.e}:{...s,e:o.e};if(s.id===BOOK&&s.n>1){s.n--;const l=addStack(s);if(l)throwOut({...s,n:l})}pl.xpSeed=1+ri(1e9);sfx('enchant',pos);adv('enchant');stats.ench=(stats.ench||0)+1;refresh()}
function anvilTake(){const r=ui.anv;if(!r)return;if(!creative())takeLevels(r.cost);anvS[0]=null;const b=anvS[1];if(b&&r.use){b.n-=r.use;if(b.n<=0)anvS[1]=null}ui.nm=undefined;sfx('anvil',pos,.6);adv('anvil');if(!creative()&&Math.random()<.04&&ui.at!=null){const p=unpack(ui.at);setBlock(...p,AIR);sfx('toolbreak',pos)}}
// ---------- crafting ----------
function craftRes(){const g=ui.grid;if(!g)return null;const r=matchRecipe(g.A,g.w);if(!r)return null;const o={id:r.o[0],n:r.o[1]};if(r.rep&&r.d)o.d=r.d;return o}
function craftUse(){const o=craftRes(),A=ui.grid.A;for(let i=0;i<A.length;i++){const q=A[i];if(!q)continue;const l=leftOf(q.id);if(--q.n<=0)A[i]=l?mk(l):null;else if(l){const n=addStack(mk(l));if(n)throwOut(mk(l))}}if(o){stats.made=(stats.made||0)+o.n;onCraft(o.id)}}
// room for a whole stack in the bag
function fits(q){let n=q.n;const mx=maxStack(q.id);for(let i=0;i<36&&n>0;i++){const s=inv[i];if(!s)n-=mx;else if(canMerge(s,q))n-=mx-s.n}return n<=0}
// ---------- what clicks do ----------
const plainKey=q=>{const o={...q};return o};
function press(s,b,shift){const c=ui.cur;if(s.cr){crPress(s,b,shift);return refresh()}if(s.trash){if(shift&&creative()){inv.fill(null);arm.fill(null);off[0]=null;hudDirty=true}ui.cur=null;return refresh()}
  if(shift){quick(s);return refresh()}
  if(s.out){const q=s.get();if(!q||s.can&&!s.can())return refresh();if(!c){ui.cur=plainKey(q);s.take(q.n)}else if(canMerge(c,q)&&c.n+q.n<=maxStack(q.id)){c.n+=q.n;s.take(q.n)}return refresh()}
  const q=s.A[s.i];
  if(b===0){if(!c){if(q){ui.cur=q;putS(s,null)}}
    else if(!q){if(s.ok(c)){const k=Math.min(c.n,cap(s,c));putS(s,{...c,n:k});c.n-=k;if(c.n<=0)ui.cur=null}}
    else if(canMerge(c,q)&&s.ok(c)){const k=Math.min(c.n,Math.max(0,cap(s,q)-q.n));q.n+=k;c.n-=k;if(c.n<=0)ui.cur=null}
    else if(s.ok(c)&&c.n<=cap(s,c)){putS(s,c);ui.cur=q}}
  else if(b===2){if(!c){if(q){const k=Math.ceil(q.n/2);ui.cur={...q,n:k};q.n-=k;putS(s,q)}}
    else if(!q||canMerge(c,q)){if(s.ok(c)&&(q?q.n:0)<cap(s,c)){if(q)q.n++;else putS(s,{...c,n:1});if(--c.n<=0)ui.cur=null}}
    else if(s.ok(c)&&c.n<=cap(s,c)){putS(s,c);ui.cur=q}}
  hudDirty=true;refresh()}
// moves a stack into a row of slots: first onto equal stacks, then into empty places
function moveTo(q,L){for(const s of L){if(q.n<=0)break;const p=s.A[s.i];if(p&&canMerge(p,q)&&s.ok(q)){const k=Math.min(q.n,cap(s,p)-p.n);if(k>0){p.n+=k;q.n-=k}}}for(const s of L){if(q.n<=0)break;if(!s.A[s.i]&&s.ok(q)){const k=Math.min(q.n,cap(s,q));putS(s,{...q,n:k});q.n-=k}}return q.n}
const zone=(...z)=>ui.slots.filter(s=>z.includes(s.z)&&!s.out);
function quick(s){if(s.out){if(s.can&&!s.can())return;const first=s.get();if(!first)return;for(let k=0;k<64;k++){const q=s.get();if(!q||q.id!==first.id||!fits(q))break;const w={...q};s.take(q.n);moveTo(w,[...zone('bag'),...zone('bar')].reverse());if(w.n>0)throwOut(w);if(s.z==='res'&&ui.open==='anvil')break;if(ui.open==='anvil')refresh()}return}
  const q=s.A[s.i];if(!q)return;const mine=s.z==='bag'||s.z==='bar';let n=q.n;const go=L=>{moveTo(q,L);if(q.n<=0)putS(s,null);return q.n<n&&q.n<=0||q.n<n&&(n=q.n,false)};
  if(!mine){go(s.z==='box'?[...zone('bag'),...zone('bar')].reverse():[...zone('bag'),...zone('bar')]);hudDirty=true;return}
  if(ui.open==='chest'){go(zone('box'));hudDirty=true;return}
  if(ui.open==='inv'||ui.open==='creative'){const t=IT[q.id];if(t&&t.armor!==undefined&&zone('arm').length&&!arm[t.armor]){go(zone('arm'));onArmour();return}if(q.id===SHIELD&&!off[0]&&zone('off').length){go(zone('off'));return}}
  if(ui.open==='craft'&&go(zone('grid')))return;
  if(ui.open==='furnace'){if(smeltOf(get(...unpack(ui.at)),q)&&go(zone('in')))return;if(q.n>0&&fuelOf(q.id)&&go(zone('fuel')))return}
  if(ui.open==='enchant'){if(q.id===LAPIS){if(go(zone('elap')))return}else if(enchVal(q.id)&&!q.e&&go(zone('eit')))return}
  if(ui.open==='anvil'){if(go(zone(anvS[0]?'an1':'an0')))return}
  if(q.n>0)go(zone(s.z==='bag'?'bar':'bag'));hudDirty=true}
// a double click gathers equal items onto the cursor
function gather(){const c=ui.cur;if(!c)return;const mx=maxStack(c.id);for(const full of[0,1])for(const s of ui.slots){if(c.n>=mx)break;if(s.out||s.cr||s.trash)continue;const q=s.A[s.i];if(!q||!canMerge(q,c)||(q.n>=mx)!==!!full)continue;const k=Math.min(q.n,mx-c.n);c.n+=k;q.n-=k;if(q.n<=0)putS(s,null)}refresh()}
// spreading the cursor stack over the slots that were dragged across
function spreadPlan(){const d=ui.drag,c=ui.cur;ui.prev=null;if(!d||d.shift||!c||d.list.length<2)return;const k=d.b===0?fl(c.n/d.list.length):d.b===1?maxStack(c.id):1;ui.prev=new Map();let left=c.n;for(const s of d.list){const q=s.A[s.i],n0=q?q.n:0,a=Math.min(k,cap(s,c)-n0);ui.prev.set(s,{...c,n:n0+a});left-=a}ui.left=d.b===1?c.n:left}
function spreadDo(){const c=ui.cur;if(!ui.prev||!c)return;for(const[s,q]of ui.prev)putS(s,{...q});if(ui.drag.b!==1){c.n=ui.left;if(c.n<=0)ui.cur=null}ui.prev=null;hudDirty=true}
const mayDrag=s=>s&&!s.out&&!s.cr&&!s.trash&&s.ok(ui.cur)&&(!s.A[s.i]||canMerge(s.A[s.i],ui.cur))&&ui.drag.list.length<(ui.drag.b===1?99:ui.cur.n);
const slotAt=(x,y)=>{const e=document.elementFromPoint(x,y),q=e&&e.closest?e.closest('.slot'):null;return q&&q._s&&ui.slots.includes(q._s)?q._s:null},outside=(x,y)=>{const e=document.elementFromPoint(x,y);return !e||!e.closest||!e.closest('.pan')&&!e.closest('#book')};
function throwCur(all){const c=ui.cur;if(!c)return;if(all){throwOut(c);ui.cur=null}else{throwOut({...c,n:1});if(--c.n<=0)ui.cur=null}refresh()}
let lastC={s:null,t:0},tch=null;
uiEl.addEventListener('pointerdown',e=>{if(e.target.closest('button,input,.scroll')&&!e.target.closest('.slot'))return;const x=e.clientX,y=e.clientY,s=slotAt(x,y);ui.mouse=[x,y];ui.touch=e.pointerType!=='mouse';const now=performance.now();
  if(!ui.touch){e.preventDefault();if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();if(!s){if(outside(x,y))ui.cur?throwCur(e.button===0):e.button===0&&closeUI();return}
    if(e.button===1){if(creative()){const q=inS(s);if(ui.cur&&!s.cr){ui.drag={b:1,list:[s]};return}if(q)ui.cur={...q,n:maxStack(q.id)}}return refresh()}
    const dbl=e.button===0&&lastC.s===s&&now-lastC.t<260;lastC={s,t:dbl?0:now};if(dbl&&ui.cur&&!e.shiftKey&&!s.cr&&!s.out){gather();return}
    if(!ui.cur||e.shiftKey||s.out||s.cr||s.trash){press(s,e.button,e.shiftKey);if(e.shiftKey)ui.drag={shift:1,last:s};return}
    ui.drag={b:e.button,list:[s]};return}
  if(tch)return;try{uiEl.setPointerCapture(e.pointerId)}catch(_){}
  tch={id:e.pointerId,s,x,y,had:!!ui.cur,mv:false};if(s&&!s.cr)tch.tm=setTimeout(function lp(){if(!tch||tch.mv)return;tch.done=true;if(ui.cur&&!tch.took){press(s,2);tch.tm=setTimeout(lp,140)}else if(!ui.cur&&inS(s)&&!s.out){press(s,2);tch.took=true;buzz(12)}},340);drawCur()});
uiEl.addEventListener('pointermove',e=>{const x=e.clientX,y=e.clientY;if(e.pointerType==='mouse'){ui.mouse=[x,y];ui.touch=false;const s=slotAt(x,y);if(s!==ui.hov){ui.hov=s;tipNow()}const d=ui.drag;if(d&&s){if(d.shift){if(d.last!==s){d.last=s;quick(s);refresh()}}else if(!d.list.includes(s)&&ui.cur&&mayDrag(s)){d.list.push(s);spreadPlan();drawSlots()}}drawCur();moveTip();return}
  if(!tch||e.pointerId!==tch.id)return;if(!tch.mv&&Math.hypot(x-tch.x,y-tch.y)>9){tch.mv=true;clearTimeout(tch.tm);if(tch.s&&tch.s.cr)return;if(!tch.done&&!ui.cur&&tch.s&&!tch.s.out&&inS(tch.s)){tch.from=tch.s;press(tch.s,0)}else if(tch.had&&!tch.done&&tch.s&&ui.cur){ui.drag={b:0,list:[]};if(mayDrag(tch.s))ui.drag.list.push(tch.s)}}
  if(tch.mv){ui.mouse=[x,y];if(ui.drag&&ui.cur){const s=slotAt(x,y);if(s&&!ui.drag.list.includes(s)&&mayDrag(s)){ui.drag.list.push(s);spreadPlan();drawSlots()}}drawCur()}});
const uiUp=e=>{const x=e.clientX,y=e.clientY;if(e.pointerType==='mouse'){const d=ui.drag;ui.drag=null===d?null:d;if(!d)return;if(!d.shift){if(ui.prev)spreadDo();else if(d.list.length&&d.b!==1)press(d.list[0],d.b,false)}ui.drag=null;ui.prev=null;refresh();return}
  if(!tch||e.pointerId!==tch.id)return;const t=tch;tch=null;clearTimeout(t.tm);const now=performance.now();if(e.type==='pointercancel'){ui.drag=null;ui.prev=null;return refresh()}
  if(t.done&&!t.mv){lastC={s:null,t:0};return refresh()}
  if(!t.mv){const s=t.s;if(!s){if(outside(x,y)){if(ui.cur)throwCur(true);else closeUI()}return}if(lastC.s===s&&now-lastC.t<320){lastC={s:null,t:0};if(s.cr){ui.cur=null;crQuick(s.id,s.e)}else if(!s.out){if(ui.cur&&!inS(s))press(s,0);if(inS(s))quick(s)}else quick(s);return refresh()}lastC={s,t:now};press(s,0,false);showTip(s,true);return}
  if(ui.drag){const l=ui.drag.list;if(ui.prev)spreadDo();else if(l.length)press(l[0],0);ui.drag=null;ui.prev=null;return refresh()}
  if(ui.cur&&(t.from||t.took)){const s=slotAt(x,y);if(s&&!s.cr)press(s,0);else if(outside(x,y))throwCur(true);else if(t.from&&!inS(t.from))press(t.from,0);refresh()}};
uiEl.addEventListener('pointerup',uiUp);uiEl.addEventListener('pointercancel',uiUp);uiEl.addEventListener('contextmenu',e=>e.preventDefault());
// keys while a window is open; true when used
function uiKey(e){const s=ui.hov,c=e.code;if(c.startsWith('Digit')&&c!=='Digit0'){const i=+c[5]-1;if(!s)return true;if(s.cr){inv[i]={id:s.id,n:maxStack(s.id),...(s.e?{e:s.e}:{})};hudDirty=true}else swapWith(s,inv,i);refresh();return true}if(c==='KeyF'){if(s&&!s.cr){swapWith(s,off,0);refresh()}return true}
  if(c==='KeyQ'){if(s&&!s.cr&&!ui.cur){const q=inS(s);if(q){if(s.out){if(!s.can||s.can()){const w={...q};s.take(q.n);throwOut(w)}}else{const n=e.ctrlKey||e.metaKey?q.n:1;throwOut({...q,n});q.n-=n;putS(s,q)}}refresh()}return true}return false}
function swapWith(s,A,i){const h=A[i];if(s.cr)return;if(s.trash){A[i]=null;hudDirty=true;return}if(s.out){const q=s.get();if(!q||s.can&&!s.can()||h)return;const w={...q};s.take(q.n);A[i]=w;hudDirty=true;return}const q=s.A[s.i];if(!q&&!h)return;if(h&&!s.ok(h))return;if(h&&h.n>cap(s,h)){return}if(s.A===A&&s.i===i)return;putS(s,h);A[i]=q;hudDirty=true}
// ---------- tips ----------
const tipLines=(q)=>{const t=IT[q.id],L=[];if(q.e)for(const k in q.e)L.push(['en',enchName(k,q.e[k])]);if(t&&t.tool&&t.dmg>1)L.push(['bl',`공격력 ${t.dmg} · 공격 속도 ${t.aspd}`]);if(t&&t.armor!==undefined)L.push(['bl',`방어력 +${t.pts}`+(t.tough?` · 방어 강도 +${t.tough}`:'')]);if(t&&t.dur&&(q.d||opt.adv))L.push(['gr',`내구도 ${t.dur-(q.d||0)} / ${t.dur}`]);if(opt.adv)L.push(['gr','#'+q.id]);return L};
function showTip(s,touch){const q=s&&(s.cr?{id:s.id,n:1,e:s.e}:inS(s)||(touch?ui.cur:null));if(!q||ui.cur&&!touch){tipEl.hidden=true;return}tipEl.replaceChildren();const n=mkEl('b',q.e||q.id===GAPPLE?'rare':'',tipEl,q.nm||nameOf(q.id));if(q.nm)n.style.fontStyle='italic';for(const[c,t]of tipLines(q))mkEl('div',c,tipEl,t);tipEl.hidden=false;moveTip();clearTimeout(ui.tipT);if(touch)ui.tipT=setTimeout(()=>tipEl.hidden=true,1600)}
const tipNow=()=>{if(!ui.touch)showTip(ui.hov)};
function moveTip(){if(tipEl.hidden)return;const r=tipEl.getBoundingClientRect(),x=ui.mouse[0]+(ui.touch?-r.width/2:14),y=ui.mouse[1]-(ui.touch?r.height+22*G:18);tipEl.style.transform=`translate(${clamp(x,4,Math.max(4,innerWidth-r.width-4))}px,${clamp(y,4,Math.max(4,innerHeight-r.height-4))}px)`}
// ---------- the creative list ----------
const V_=(b,n)=>Array.from({length:n},(_,i)=>b+1000*i),TABS=[
  ['건축',()=>[...V_(PLANKS,6),...V_(LOG,6),...V_(STAIRS_W,6),...V_(SLAB_P,6),...V_(FENCE,6),...V_(GATE,6),...V_(DOOR,6),...V_(TRAPDOOR,6),STONE,COBBLE,MOSSY,STONEBRICK,BRICK,SANDSTONE,GRANITE,DIORITE,ANDESITE,DEEPSLATE,COBDEEP,...V_(STONEV,SV.length),...V_(STAIRS_S,SMAT.length),...V_(SLAB_S,SMAT.length),...V_(WALL,WMAT.length),OBSIDIAN,...V_(MINERAL,MINR.length),GLASS,PANE,IRONBARS,IRONDOOR,BOOKSHELF,SNOWBLOCK,PACKED_ICE,HAY,BEDROCK]],
  ['색깔',()=>[...V_(WOOL,16),...V_(CARPET,16),...V_(BED2,16),...V_(CONCRETE,16),TERRACOTTA,...V_(TERRA_D,16),...V_(STAINED,16),...V_(DYE,16)]],
  ['자연',()=>[GRASS,SNOWGRASS,PODZOL,PATH,DIRT,FARMLAND,SAND,RED_SAND,GRAVEL,CLAY,STONE,DEEPSLATE,COAL_ORE,COPPER_ORE,IRON_ORE,GOLD_ORE,LAPIS_ORE,REDSTONE_ORE,DIAMOND_ORE,EMERALD_ORE,ICE,SNOWLAYER,MAGMA,...V_(LEAVES,6),...V_(SAPLING,6),TALLGRASS,FERN,DEADBUSH,FLOWER_Y,FLOWER_R,...V_(FLOWERS,FLW.length),MUSH_B,MUSH_R,CACTUS,SUGARCANE,VINE,LILYPAD,SEAGRASS,KELP,...V_(PUMPKIN,2),JACKO,MELON,COBWEB,SPAWNER,SEEDS,CARROT,POTATO,BEETSEEDS,PUMPSEEDS,MELONSEEDS]],
  ['기능',()=>[TORCH,LANTERN,GLOWSTONE,CAMPFIRE,TABLE,FURNACE,SMOKER,BLAST,CHEST,BARREL,BED,ENCHTABLE,ANVIL,COMPOSTER,CAULDRON,LADDER,...V_(SIGN,6),CAKE,REDSTONE,REDTORCH,V_(MINERAL,6)[5],REPEATER,LEVER,BUTTON,PLATE,LAMP,...V_(PISTON,2),NOTE,TNT,RAIL,GRAIL,MINECART,BOAT]],
  ['도구',()=>[WPICK,WAXE,WSHOV,WHOE,WSWORD,SPICK,SAXE,SSHOV,SHOE,SSWORD,IPICK,IAXE,ISHOV,IHOE,ISWORD,GPICK,GAXE,GSHOV,GHOE,GSWORD,DPICK,DAXE,DSHOV,DHOE,DSWORD,BOW,ARROW,SHIELD,...Array.from({length:12},(_,i)=>ARMOR0+i),...Array.from({length:4},(_,i)=>GARMOR0+i),ROD,SHEARS,FLINTSTEEL,BUCKET,WBUCKET,LBUCKET,MILK,COMPASS,CLOCK,...Object.keys(ENCH).map(k=>({id:EBOOK,e:{[k]:ENCH[k][1]}}))]],
  ['음식·재료',()=>[APPLE,GAPPLE,BREAD,COOKIE,PIE,CAKE,RAWMEAT,COOKED,BEEF,STEAK,MUTTON,CMUTTON,CHICK,CCHICK,RABBIT,CRABBIT,COD,CCOD,SALMON,CSALMON,TROPICAL,PUFFER,CARROT,GCARROT,POTATO,BAKEDPOTATO,BADPOTATO,BEETROOT,BEETSOUP,MSTEW,MELONS,ROTTEN,SPIDEREYE,STICK,BOWL,COAL,CHARCOAL,RAWCOPPER,COPPER,RAWIRON,IRON,NUGI,RAWGOLD,GOLD,NUGG,LAPIS,REDSTONE,DIAMOND,EMERALD,FLINT,CLAYBALL,BRICKI,WHEATI,SUGAR,EGG,PAPER,BOOK,LEATHER,HIDE,FEATHER,STRING,BONE,BONEMEAL,GUNPOWDER,SLIMEBALL,SNOWBALL,GLOWDUST,...V_(SPAWNEGG,FR.length)]],
  ['찾기',()=>{const L=[],S=new Set();for(let i=0;i<6;i++)for(const q of TABS[i][1]()){const k=typeof q==='number'?q:JSON.stringify(q);if(!S.has(k)){S.add(k);L.push(q)}}return L}],['내 가방',null]];
function creativeUI(){const t=mkEl('div','tabs',ptop);TABS.forEach((q,i)=>{const b=mkEl('button','tab'+(i===ui.tab?' on':''),t,q[0]);b.onclick=()=>{ui.tab=i;[...t.children].forEach((c,j)=>c.classList.toggle('on',i===j));sfx('uiclick',pos,.4);fill()}});const box=mkEl('div','crbox',ptop);
  const fill=()=>{ui.slots=[];ui.hov=null;box.replaceChildren();pinv.replaceChildren();ui.doll=null;if(ui.tab===TABS.length-1){const w=mkEl('div','crinv',box),a=mkEl('div','acol',w);for(let j=0;j<4;j++)addSlot(mkS(arm,j,'arm',{max:1,ok:q=>IT[q.id]&&IT[q.id].armor===j}),a,'a'+j);ui.doll=mkEl('canvas','doll',w);const o=mkEl('div','ocol',w);addSlot(mkS(off,0,'off'),o,'aoff');addSlot({trash:1,A:[null],i:0,z:'trash'},mkEl('div','ocol',w),'trash');bagRows(pinv,true)}
    else{const all=TABS[ui.tab][1]();let inp=null;if(ui.tab===6){inp=mkEl('input','crsearch',box);inp.placeholder='이름으로 찾기';inp.value=ui.q||'';inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')closeUI()};inp.oninput=()=>{ui.q=inp.value;list()};if(!touchMode)setTimeout(()=>inp.focus(),0)}
      const L=mkEl('div','rows scroll crlist',box);const list=()=>{ui.slots=ui.slots.filter(s=>!s.cr);L.replaceChildren();const q=(ui.tab===6?ui.q||'':'').replace(/\s/g,'').toLowerCase();for(const it of all){const id=typeof it==='number'?it:it.id,e=it.e;if(q&&!(nameOf(id)+(e?enchName(Object.keys(e)[0],1):'')).replace(/\s/g,'').toLowerCase().includes(q))continue;addSlot({cr:1,id,e,z:'cr',A:[{id,n:1,...(e?{e}:{})}],i:0},L)}drawSlots()};list();const h=mkEl('div','rowt',pinv);bagRows(h,false);addSlot({trash:1,A:[null],i:0,z:'trash'},h,'trash')}
    refresh()};fill()}
const crStack=(s,n)=>({id:s.id,n,...(s.e?{e:{...s.e}}:{})});
function crPress(s,b,shift){const c=ui.cur,mx=maxStack(s.id),eq=c&&c.id===s.id&&JSON.stringify(c.e||0)===JSON.stringify(s.e||0);if(ui.touch){ui.cur=c?null:crStack(s,mx);return}if(shift){ui.cur=crStack(s,mx);return}if(!c)ui.cur=crStack(s,b===1?mx:1);else if(eq){if(b===2){if(--c.n<=0)ui.cur=null}else c.n=Math.min(mx,c.n+1)}else ui.cur=null}
function crQuick(id,e){const s={id,n:maxStack(id),...(e?{e:{...e}}:{})};let i=inv.findIndex((q,j)=>j<9&&!q);if(i<0)i=sel;inv[i]=s;hudDirty=true;sfx('pop',pos,.3)}
// ---------- recipe book ----------
const bookEl=$('book'),bookL=$('bookL'),bookQ=$('bookQ');let bookT=0,bookOnly=false;
const recG=(()=>{const M=new Map();for(const r of RECIPES){const k=r.o[0];if(!M.has(k))M.set(k,[]);M.get(k).push(r)}return M})();
const recIng=r=>r.p?r.p.flatMap(s=>[...s].filter(c=>c!==' ').map(c=>r.k[c])):r.s,recSize=r=>r.p?Math.max(r.p.length,...r.p.map(s=>s.length)):r.s.length>4?3:r.s.length>1?2:1;
function stock(){const M=new Map();for(const L of[inv,ui.grid?ui.grid.A:[]])for(const s of L)if(s&&!s.d&&!s.e)M.set(s.id,(M.get(s.id)||0)+s.n);return M}
const wide=g=>Array.isArray(g)?2+g.length:g<0?9:1;
// how many times the bag can pay for a recipe (up to lim); fills use with the chosen item of every ingredient
function canMake(r,M,lim=1,use){const I=recIng(r).map((g,i)=>[g,i]).sort((a,b)=>wide(a[0])-wide(b[0])),C=new Map(M);const pick=[];for(const[g,i]of I){let best=0,bn=0;if(typeof g==='number'&&g>0){best=g;bn=C.get(g)||0}else for(const[id,n]of C)if(n>bn&&ingOk(g,id)){best=id;bn=n}if(!best||bn<1)return 0;C.set(best,bn-1);pick[i]=best}if(use)use.push(...pick);let k=1;const need=new Map();for(const p of pick)need.set(p,(need.get(p)||0)+1);if(lim>1){k=lim;for(const[id,n]of need)k=Math.min(k,fl((M.get(id)||0)/n),maxStack(id))}return Math.max(1,k)}
function bookSoon(){clearTimeout(bookT);bookT=setTimeout(bookFill,60)}
function showBook(on){bookEl.hidden=!on;uiEl.classList.toggle('bk',on);opt.book=on;saveOpt();if(on)bookFill()}
function bookFill(){if(bookEl.hidden||!ui.grid)return;const M=stock(),w=ui.grid.w,q=bookQ.value.replace(/\s/g,''),L=[];for(const[id,rs]of recG){const f=rs.filter(r=>recSize(r)<=w);if(!f.length||q&&!nameOf(id).replace(/\s/g,'').includes(q))continue;const ok=f.find(r=>canMake(r,M));if(bookOnly&&!ok)continue;L.push([id,ok||f[0],!!ok])}L.sort((a,b)=>b[2]-a[2]);const key=L.map(l=>l[0]+(l[2]?'y':'n')).join()+w+G;if(key===ui.bookK)return;ui.bookK=key;const n=iconPx(),F=document.createDocumentFragment();
  for(const[id,r,ok]of L){const e=mkEl('div','slot rc'+(ok?'':' no'),F),c=mkCv(n);e.append(c);const g=c.getContext('2d');drawStack(g,{id,n:r.o[1]},0,0,n);e.title=nameOf(id);e.onclick=ev=>fillRecipe(r,ev.shiftKey,id)}bookL.replaceChildren(F);$('bookN').hidden=L.length>0}
function fillRecipe(r,all,id){const A=ui.grid.A,w=ui.grid.w;ui.ghost=null;const same=craftRes(),again=same&&same.id===r.o[0]&&A.some(Boolean);const back=()=>{for(let i=0;i<A.length;i++)if(A[i]){const n=addStack(A[i]);if(n)throwOut({...A[i],n});A[i]=null}};const had=again?Math.max(...A.map(s=>s?s.n:0)):0;back();const M=stock(),use=[];const max=canMake(r,M,64,use);
  const cells=[];if(r.p){let k=0;r.p.forEach((s,y)=>[...s].forEach((c,x)=>{if(c!==' ')cells.push([y*w+x,k++])}))}else r.s.forEach((_,k)=>cells.push([k,k]));
  if(!max){ui.ghost=[];const I=recIng(r);for(const[c,k]of cells)ui.ghost[c]=ingShow(I[k]);say(jo(nameOf(id),'을','를')+' 만들 재료가 모자라요');for(const s of ui.slots)s.key='';refresh();return}
  const n=all?max:Math.min(max,had+1);for(const[c,k]of cells){let need=n;for(const S of[inv])for(let i=35;i>=0&&need>0;i--){const s=S[i];if(!s||s.id!==use[k]||s.d||s.e)continue;const t=Math.min(need,s.n);s.n-=t;need-=t;if(!s.n)S[i]=null;if(A[c])A[c].n+=t;else A[c]={id:use[k],n:t}}}sfx('uiclick',pos,.4);hudDirty=true;refresh()}
$('bookB').onclick=()=>{sfx('uiclick',pos,.4);showBook(bookEl.hidden)};$('pX').onclick=()=>closeUI();bookQ.oninput=()=>bookFill();bookQ.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape'){bookQ.blur();closeUI()}};$('bookO').onclick=()=>{bookOnly=!bookOnly;$('bookO').classList.toggle('on',bookOnly);bookFill()};$('bookX').onclick=()=>showBook(false);
// ---------- every tick while a window is open ----------
function uiTick(){if(!ui.open)return;if(ui.at!=null){const[x,y,z]=unpack(ui.at);if(Math.hypot(x+.5-pos[0],y+.5-pos[1]-1,z+.5-pos[2])>8||get(x,y,z)===AIR){closeUI();return}}
  if(ui.rec){const r=ui.rec,sp=FSPD(get(...unpack(ui.at)));ui.flame.firstChild.style.height=r.burn>0?Math.ceil(r.burn/Math.max(1,r.max)*14)/14*100+'%':'0';ui.arrow.firstChild.style.width=Math.min(1,r.cook*sp/200)*100+'%'}
  if(ui.doll&&tickN%2===0){const c=ui.doll,r=c.getBoundingClientRect(),d=devicePixelRatio||1,w=Math.round(r.width*d),h=Math.round(r.height*d);if(w>0){if(c.width!==w||c.height!==h){c.width=w;c.height=h}paintDoll(c,Math.atan((ui.mouse[0]-r.left-r.width/2)/40),Math.atan((r.top+r.height*.2-ui.mouse[1])/40))}}
  if(ui.rec||ui.open==='anvil'||ui.open==='enchant'||tickN%4===0)drawSlots()}
// ---------- loot of chests found in the ground ----------
const LOOTS={room:[[1,3,[[GAPPLE,15,1,1],['book',10],[IRON,20,1,4],[GOLD,8,1,4],[DIAMOND,3,1,2],[LAPIS,8,2,6]]],[1,4,[[IRON,10,1,4],[BREAD,20,1,1],[WHEATI,20,1,4],[BUCKET,10,1,1],[REDSTONE,15,1,4],[COAL,15,1,4],[MELONSEEDS,10,2,4],[PUMPSEEDS,10,2,4],[BEETSEEDS,10,2,4],[APPLE,15,1,3]]],[3,3,[[BONE,10,1,8],[GUNPOWDER,10,1,8],[ROTTEN,10,1,8],[STRING,10,1,8]]]],
  house:[[3,8,[[BREAD,15,1,4],[APPLE,15,1,5],[WHEATI,12,1,6],[SEEDS,8,1,5],[CARROT,8,1,4],[POTATO,8,1,4],[COAL,10,1,4],[STICK,8,1,6],[SAPLING,6,1,3],[IRON,5,1,3],[EMERALD,4,1,3],[BOOK,5,1,2],[ARROW,5,2,6],[WPICK,3,1,1],[SAXE,3,1,1],[LEATHER,6,1,3],[STRING,6,1,3],[TORCH,10,2,8]]]]};
function lootOf(kind,r){const L=new Array(27).fill(null);for(const[a,b,P]of LOOTS[kind]||LOOTS.room){const n=a+(r()*(b-a+1)|0);for(let i=0;i<n;i++){const p=wpickR(P,r);const s=p[0]==='book'?{id:EBOOK,n:1,e:rollEnch(BOOK,10+(r()*20|0),r)||{unbreak:1}}:{id:p[0],n:p[2]+(r()*(p[3]-p[2]+1)|0)};for(let k=0;k<20;k++){const j=r()*27|0;if(!L[j]){L[j]=s;break}}}}return L}
function lootChest(x,y,z){return lootOf(y>=SEA-1&&GEN===2?'house':'room',rng(ih(x,y,z,seed+77)*4294967295))}
