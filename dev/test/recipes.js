// every recipe by hand: a tap on it lays the goods out, the result goes into the bag, the next portion follows, the rest at once
const {open,D}=require('./lib.js');(async()=>{const g=await open({ctx:{viewport:{width:900,height:700}}}),{e,ok}=g;await g.start({mode:0,diff:0,seed:77});await g.arena(8);
const run=(tag,setup)=>e(`(()=>{const rnd=(s=>()=>(s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0,(s>>>0)/4294967296))(${tag==='bag'?5:9});${setup}
 const IDS=[...new Set([...Object.keys(B).map(Number),...Object.keys(IT).map(Number)])].filter(i=>i>0);const cache=new Map(),opts=g=>{const k=JSON.stringify(g);if(!cache.has(k)){const L=typeof g==='number'&&g>0?[g]:allIds.filter(id=>ingOk(g,id));cache.set(k,L)}return cache.get(k)};
 const allIds=[...new Set([...TABS.slice(0,6).flatMap(t=>t[1]()).map(q=>typeof q==='number'?q:q.id),...IDS])];
 const bad=[];let n=0,runs=0;for(const r of RECIPES){if(recSize(r)>${tag==='bag'?2:3})continue;n++;for(let v=0;v<3;v++){runs++;const pick=recIng(r).map(g=>{const L=opts(g);return L.length?L[v===0?0:v===1?L.length-1:rnd()*L.length|0]:0});if(pick.some(p=>!p)){bad.push([r.o[0],nameOf(r.o[0]),'no goods',JSON.stringify(recIng(r))]);break}
   if(ui.open)closeUI();inv.fill(null);ents.length=0;const need=new Map();for(const p of pick)need.set(p,(need.get(p)||0)+3);for(const[id,c]of need){let l=c;while(l>0){const k=Math.min(l,maxStack(id));const i=9+(rnd()*27|0);let j=i;while(inv[j])j=(j+1)%36;inv[j]=mk(id,k);l-=k}}
   const total=()=>{const M={};for(const s of[...inv,...(ui.grid?ui.grid.A:[]),ui.cur])if(s)M[s.id]=(M[s.id]||0)+s.n;for(const t of ents)if(t.s)M[t.s.id]=(M[t.s.id]||0)+t.s.n;return M};
   OPEN();const say=(w,x)=>bad.push([r.o[0],nameOf(r.o[0]),w,pick.map(nameOf).join('+'),x]);fillRecipe(r,false,r.o[0]);const o=craftRes();if(!o){say('nothing comes of it');continue}if(o.id!==r.o[0]||o.n!==r.o[1]){say('something else',nameOf(o.id)+' '+o.n);continue}
   if(ui.grid.A.some(s=>s&&s.n!==1)&&new Set(pick).size===pick.length){say('more than one portion');continue}
   const self=need.get(r.o[0])||0,out=ui.slots.find(s=>s.out),c0=countOf(r.o[0]);takeOut(out);if(countOf(r.o[0])-c0!==r.o[1]+0&&!self){say('one portion',countOf(r.o[0])-c0);continue}
   const o2=craftRes();if(!self&&(!o2||o2.id!==r.o[0])){say('not laid out again');continue}takeAll(out);closeUI();const M=total(),left=new Map();for(const p of pick){const l=leftOf(p);if(l)left.set(l,(left.get(l)||0)+3)}
   if(!self&&(M[r.o[0]]||0)!==3*r.o[1]+(left.get(r.o[0])||0)){say('all',(M[r.o[0]]||0)+' of '+3*r.o[1]);continue}
   for(const[id]of need)if(!self&&id!==r.o[0]&&(M[id]||0)!==(left.get(id)||0)){say('goods left',nameOf(id)+' '+M[id])}
   for(const[id,c]of left)if((M[id]||0)<c)say('vessels lost',nameOf(id)+' '+(M[id]||0)+' of '+c);if(ents.length)say('on the ground',ents.length)}}
 return JSON.stringify({n,runs,bad})})()`).then(JSON.parse);
for(const[tag,setup]of[['table',"$s(0,1,-2,TABLE);const OPEN=()=>openUI('craft',{at:gk($o[0],$o[1]+1,$o[2]-2)});"],['bag',"const OPEN=()=>openUI('inv');"]]){const r=await run(tag,setup);console.log(tag,r.n,'recipes',r.runs,'runs');for(const b of r.bad.slice(0,40))console.log('  ',JSON.stringify(b));ok(tag+': every recipe can be made by a tap',r.bad.length,0)}
await g.end()})().catch(e=>{console.log('CRASH',e.message.slice(0,1500));process.exit(1)});
