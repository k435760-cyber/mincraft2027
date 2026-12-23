// two fingers at once, sent as real touches: one holds the stick, the other taps a button
const{open}=require('./lib.js');(async()=>{const g=await open({ctx:{viewport:{width:844,height:390},hasTouch:true,isMobile:true}});const{e,ok,p}=g;await g.start({mode:0,diff:0,seed:77});await e('setTouch(true)');await p.waitForTimeout(400);
const c=await g.ctx.newCDPSession(p);const box=async id=>{const r=await p.evaluate(i=>{const b=document.getElementById(i).getBoundingClientRect();return[b.left+b.width/2,b.top+b.height/2]},id);return r};
const T=(type,pts)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y,id])=>({x,y,id}))});
const j=await box('joy');const out={};
for(const id of['tInv','tChat','tCam','tMenu']){const b=await box(id);await T('touchStart',[[j[0],j[1],1]]);await T('touchMove',[[j[0],j[1]-40,1]]);await p.waitForTimeout(150);const before=await e('[ui.open,third,scr,chatOn,joy.y]');
 await T('touchStart',[[j[0],j[1]-40,1],[b[0],b[1],2]]);await p.waitForTimeout(60);await T('touchEnd',[[b[0],b[1],2]]);await p.waitForTimeout(250);const after=await e('[ui.open,third,scr,chatOn]');await T('touchEnd',[[j[0],j[1]-40,1]]);await p.waitForTimeout(150);out[id]=[before,after];
 await e('(()=>{if(ui.open)closeUI();if(chatOn)closeChat();if(scr)hideMenu();third=0})()');await p.waitForTimeout(100)}
const R=(id,i)=>out[id][1][i];ok('the stick was in use each time',Object.values(out).map(o=>o[0][4]<-.3),[true,true,true,true]);ok('bag, chat, view, menu open with the second finger',[R('tInv',0),R('tChat',3),R('tCam',1),R('tMenu',2)],['inv',true,1,'pause']);await g.end()})().catch(e=>{console.log('CRASH',e.message.slice(0,600));process.exit(1)});
