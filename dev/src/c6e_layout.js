// ---------- Putting the buttons where the thumbs like them ----------
SCR.pad=function(){const nm=el('b',{},''),sz=el('input',{type:'range',min:.6,max:1.8,step:.05,id:'pdSize'}),shw=btn('',()=>{const id=padEd.id;if(!id||id==='joy'||id==='tMenu')return;padSetQ(id,{on:!padShown(id)});sync()},'small',{id:'pdShow'}),out=el('output',{});
  const sync=()=>{if(!padEd)return;const id=padEd.id;for(const q of document.querySelectorAll('#touch .pick'))q.classList.remove('pick');if(id)$(id).classList.add('pick');nm.textContent=id?PADS[id]:'단추를 끌어서 옮기세요';sz.disabled=!id;const q=id&&padOf()[id]||{};sz.value=q.s||1;out.textContent=id?Math.round((q.s||1)*100)+'%':'';shw.textContent=!id||padShown(id)?'숨기기':'보이기';shw.disabled=!id||id==='joy'||id==='tMenu'};
  sz.oninput=()=>{if(!padEd.id)return;padSetQ(padEd.id,{s:+sz.value});sync()};padEd={id:null,sync};document.body.classList.add('pad','tm');layPad();setTimeout(sync);
  return el('div.card.padc',{},el('div.padh',{},nm,out),el('label.o',{htmlFor:'pdSize'},el('span',{},'크기'),sz),row(shw,btn('되돌리기',()=>{opt.pad={...opt.pad,[padWay()]:{}};layPad();saveOpt();sync()},'small',{id:'pdReset'}),btn('완료',padDone,'go.small',{id:'pdDone'})))};
function padSetQ(id,o){const L=padOf();L[id]={...L[id],...o};layPad();saveOpt()}
function padDone(){padEnd();back()}
function padEnd(){if(!padEd)return;padEd=null;document.body.classList.remove('pad');for(const q of document.querySelectorAll('#touch .pick'))q.classList.remove('pick');touchLook()}
{ let d=null;const T=$('touch'),stop=e=>{if(!padEd)return false;e.preventDefault();e.stopImmediatePropagation();return true};
  T.addEventListener('pointerdown',e=>{if(!stop(e)||d)return;const b=e.target.closest('.tb,#joy');if(!b){padEd.id=null;padEd.sync();return}const r=b.getBoundingClientRect();d={id:e.pointerId,b,ox:r.left+r.width/2-e.clientX,oy:r.top+r.height/2-e.clientY,x0:e.clientX,y0:e.clientY,mv:false};try{b.setPointerCapture(e.pointerId)}catch(_){}padEd.id=b.id;padEd.sync()},true);
  T.addEventListener('pointermove',e=>{if(!stop(e)||!d||e.pointerId!==d.id)return;if(!d.mv&&Math.hypot(e.clientX-d.x0,e.clientY-d.y0)<4)return;d.mv=true;const w=innerWidth,h=innerHeight,x=Math.round((e.clientX+d.ox)/4)*4,y=Math.round((e.clientY+d.oy)/4)*4;
    padSetQ(d.b.id,{h:x<w*.38?'l':x>w*.62?'r':'c',x:x<w*.38?x:x>w*.62?w-x:x-w/2,v:y<h*.5?'t':'b',y:y<h*.5?y:h-y})},true);
  const up=e=>{if(!stop(e))return;if(d&&d.id===e.pointerId)d=null};T.addEventListener('pointerup',up,true);T.addEventListener('pointercancel',up,true)}
