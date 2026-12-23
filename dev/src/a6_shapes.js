// ---------- Shapes: blocks that are not plain cubes, as quads (drawing) and boxes (collision, aiming), in 1/16 block ----------
const FACES=[{d:[1,0,0],c:[[1,0,1],[1,0,0],[1,1,0],[1,1,1]]},{d:[-1,0,0],c:[[0,0,0],[0,0,1],[0,1,1],[0,1,0]]},{d:[0,1,0],c:[[0,1,1],[1,1,1],[1,1,0],[0,1,0]]},
  {d:[0,-1,0],c:[[0,0,0],[1,0,0],[1,0,1],[0,0,1]]},{d:[0,0,1],c:[[0,0,1],[1,0,1],[1,1,1],[0,1,1]]},{d:[0,0,-1],c:[[1,0,0],[0,0,0],[0,1,0],[1,1,0]]}];
const FULLBOX=[[0,0,0,16,16,16]],RF=[4,5,2,3,1,0],STEP=[1,3,2,0];
const autoUV=(a,f)=>f===0?[16-a[5],16-a[4],16-a[2],16-a[1]]:f===1?[a[2],16-a[4],a[5],16-a[1]]:f===2?[a[0],a[2],a[3],a[5]]:f===3?[a[0],16-a[5],a[3],16-a[2]]:f===4?[a[0],16-a[4],a[3],16-a[1]]:[16-a[3],16-a[4],16-a[0],16-a[1]];
// box -> quads; t: one tile or six (null = leave out); o: uv {face:[u0,v0,u1,v1]}, k kind, ti tint, only: faces to keep
function boxQ(a,t,o={}){const L=[];for(let f=0;f<6;f++){const n=Array.isArray(t)?t[f]:t;if(n===null||n===undefined||(o.only&&!o.only.includes(f)))continue;const uv=o.uv&&o.uv[f]||autoUV(a,f),p=[];
    for(const c of FACES[f].c)p.push(c[0]?a[3]:a[0],c[1]?a[4]:a[1],c[2]?a[5]:a[2]);const ax=f>>1,pos=!(f&1),e=pos?a[3+(ax===0?0:ax===1?1:2)]:a[ax===0?0:ax===1?1:2];
    L.push({p,uv:[uv[0],uv[3],uv[2],uv[3],uv[2],uv[1],uv[0],uv[1]],t:typeof n==='string'?T[n]:n,f,c:(pos?e>=16:e<=0)?f:-1,k:o.k||0,ti:o.ti??-1})}return L}
const flat=(p,t,f,uv,o={})=>({p,uv:uv||[0,16,16,16,16,0,0,0],t:typeof t==='string'?T[t]:t,f,c:-1,k:o.k||0,ti:o.ti??-1});
const mapQ=(Q,fp,ff)=>Q.map(q=>{const p=[];for(let i=0;i<12;i+=3)p.push(...fp(q.p[i],q.p[i+1],q.p[i+2]));return{...q,p,f:ff?ff(q.f):q.f,c:q.c<0?-1:ff?ff(q.c):q.c}});
// turn a model drawn for facing 3 (north, -z) towards facing f
const turnQ=(Q,f)=>{for(let i=0;i<STEP[f];i++)Q=mapQ(Q,(x,y,z)=>[16-z,y,x],k=>RF[k]);return Q};
const turnB=(L,f)=>L.map(a=>{for(let i=0;i<STEP[f];i++)a=[16-a[5],a[1],a[0],16-a[2],a[4],a[3]];return a});
// tip a model that stands on the floor so that its up axis points along face n
const TIP=[(x,y,z)=>[y,16-x,z],(x,y,z)=>[16-y,x,z],(x,y,z)=>[x,y,z],(x,y,z)=>[x,16-y,16-z],(x,y,z)=>[x,16-z,y],(x,y,z)=>[x,z,16-y]];
const tipF=(n,f)=>{const o=TIP[n](8,8,8),v=TIP[n](8+DIRS[f][0],8+DIRS[f][1],8+DIRS[f][2]).map((q,i)=>q-o[i]);return DIRS.findIndex(d=>d[0]===v[0]&&d[1]===v[1]&&d[2]===v[2])};
const tipQ=(Q,n)=>n===2||n>5?Q:mapQ(Q,TIP[n],f=>tipF(n,f)),tipB=(L,n)=>L.map(a=>{const t=TIP[n]||TIP[2],p=t(a[0],a[1],a[2]),q=t(a[3],a[4],a[5]);return[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.min(p[2],q[2]),Math.max(p[0],q[0]),Math.max(p[1],q[1]),Math.max(p[2],q[2])]});
const TSUP=[[0,-1,0],[-1,0,0],[1,0,0],[0,0,-1],[0,0,1]],TLEAN=[[0,0],[1,0],[-1,0],[0,1],[0,-1]]; // torch and ladder meta: 0 floor, 1..4 on a wall
// ---------- what the neighbours do to a shape ----------
let gM=0; // metadata of the block the getter returned last
const isStairs=b=>b===STAIRS_W||b===STAIRS_S||b===CSTAIRS;
const joins=b=>FULLC[b]===1&&b!==LEAVES&&b!==PUMPKIN&&b!==JACKO&&b!==MELON;
const wireSrc=(b,m,d)=>b===REDWIRE||b===REDTORCH||b===REDTORCH_OFF||b===LEVER||isBtn(b)||isPlt(b)||b===COMPARATOR||b===DAYSENS||b===TARGET||b===DRAIL||b===HOOK||b===CROD||b===LECTERN||(b===MINERAL&&m===5)||(b===REPEATER&&(F2D[m&3]===d||F2D[m&3]===OPP[d]))||b===OBSERVER&&(m&7)===d;
const EXN={fence:1,wall:1,pane:1,stairs:1,wire:1,gate:1,door:1,trip:1};
function exOf(b,m,g){const s=B[b].sh;
  if(s==='fence'||s==='pane'||s==='wall'){let k=0;for(let f=0;f<4;f++){const n=g(F4[f][0],0,F4[f][1]),q=gM;
      if(s==='fence'?n===FENCE||joins(n)||(n===GATE&&((q&3)>>1)!==(f>>1)):s==='pane'?isPane(n)||n===WALL||joins(n):n===WALL||isPane(n)||joins(n)||(n===GATE&&((q&3)>>1)!==(f>>1)))k|=1<<f}
    if(s==='wall'){const u=g(0,1,0),st=k===3||k===12;if(!st||(u!==AIR&&SOLID[u]))k|=16;if(u===WALL||OPQ[u])k|=32}return k}
  if(s==='gate'){let w=0;const a=m&3,L=a<2?[2,3]:[0,1];for(const f of L)if(g(F4[f][0],0,F4[f][1])===WALL)w=1;return w}
  if(s==='stairs'){const f=m&3,h=m&4,[dx,dz]=F4[f];
    const same=(q)=>{const n=g(F4[q][0],0,F4[q][1]);return !isStairs(n)||(gM&3)!==f||(gM&4)!==h};
    let n=g(dx,0,dz),q=gM;if(isStairs(n)&&(q&4)===h&&((q&3)>>1)!==(f>>1)&&same(OP4[q&3]))return(q&3)===CCW4[f]?1:2;
    n=g(-dx,0,-dz);q=gM;if(isStairs(n)&&(q&4)===h&&((q&3)>>1)!==(f>>1)&&same(q&3))return(q&3)===CCW4[f]?3:4;return 0}
  if(s==='trip'){let k=0;for(let f=0;f<4;f++){const n=g(F4[f][0],0,F4[f][1]);if(n===TRIPW||n===HOOK&&(gM&3)===OP4[f])k|=1<<f}return k}
  if(s==='wire'){let k=0;const up=g(0,1,0),cl=OPQ[up];for(let f=0;f<4;f++){const[dx,dz]=F4[f],n=g(dx,0,dz),q=gM;if(wireSrc(n,q,F2D[f]))k|=1<<f;
      else if(!cl&&g(dx,1,dz)===REDWIRE&&(SOLID[n]))k|=17<<f;else if(!OPQ[n]&&g(dx,-1,dz)===REDWIRE)k|=1<<f}return k}
  return 0}
const WX=[0,0,0],worldG=(dx,dy,dz)=>{const x=WX[0]+dx,y=WX[1]+dy,z=WX[2]+dz;gM=metaAt(x,y,z);return get(x,y,z)};
const exW=(b,m,x,y,z)=>{if(!EXN[B[b].sh])return 0;WX[0]=x;WX[1]=y;WX[2]=z;return exOf(b,m,worldG)};
// feet height of somebody whose boots carry them over loose snow; -9 while nobody like that moves
let snowTop=-9;
// ---------- boxes ----------
// stairs: the solid half plus the step; the result is built for facing 3 (step at -z)
function stairB(m,ex){const top=m&4,lo=top?[0,8,0,16,16,16]:[0,0,0,16,8,16],y0=top?0:8,y1=top?8:16,L=[lo];
  if(ex===0)L.push([0,y0,0,16,y1,8]);else if(ex===1)L.push([0,y0,0,8,y1,8]);else if(ex===2)L.push([8,y0,0,16,y1,8]);
  else{L.push([0,y0,0,16,y1,8]);L.push(ex===3?[0,y0,8,8,y1,16]:[8,y0,8,16,y1,16])}return turnB(L,m&3)}
const DOORB=(m)=>{const open=m&4,h=m&128;return turnB([open?(h?[13,0,0,16,16,16]:[0,0,0,3,16,16]):[0,0,0,16,16,3]],m&3)};
const layerH=(b,m)=>b===CARPET?1:Math.min(16,((m&7)+1)*2);
function chestB(m){const f=D2F[m&7]<0?2:D2F[m&7],a=[m&16?0:1,0,1,m&8?16:15,14,15];return turnB([a],f)}
const armB=(k,w,y0,y1)=>{const a=8-w/2,b=8+w/2,L=[];if(k&1)L.push([b,y0,a,16,y1,b]);if(k&2)L.push([0,y0,a,a,y1,b]);if(k&4)L.push([a,y0,b,b,y1,16]);if(k&8)L.push([a,y0,0,b,y1,a]);return L};
const CANDP=[[[7,7,6]],[[9,6,6],[5,7,5]],[[8,6,6],[5,7,5],[7,9,3]],[[8,5,6],[5,5,5],[9,8,5],[6,8,3]]],CANDB=[[7,0,7,9,6,9],[5,0,6,11,6,9],[5,0,6,10,6,11],[5,0,5,11,6,10]]; // candles: x, z, height
const HOPB=[[4,4,4,12,10,12],[0,10,0,16,11,16],[0,11,0,2,16,16],[14,11,0,16,16,16],[2,11,0,14,16,2],[2,11,14,14,16,16]],hopB=m=>[...((m&7)===3?[[6,0,6,10,4,10]]:turnB([[6,4,0,10,8,4]],Math.max(0,D2F[m&7]))),...HOPB];
const GRB=[[[4,4,2,12,16,14],[2,7,5,4,13,11],[12,7,5,14,13,11],[2,0,6,4,7,10],[12,0,6,14,7,10]],[[4,2,0,12,14,12],[2,5,3,4,11,9],[12,5,3,14,11,9],[2,6,9,4,10,16],[12,6,9,14,10,16]],[[4,0,2,12,12,14],[2,3,5,4,9,11],[12,3,5,14,9,11],[2,9,6,4,16,10],[12,9,6,14,16,10]]]; // floor, wall, ceiling
const BELB=[[[0,0,6,2,16,10],[14,0,6,16,16,10],[2,13,7,14,15,9]],[[7,13,7,9,16,9]],[[7,13,0,9,15,13]],[[7,13,0,9,15,16]]],COCB=[[6,7,1,10,12,5],[5,5,1,11,12,7],[4,3,1,12,12,9]];
// collision boxes; fences, walls and gates are half a block higher than they look
function colB(b,m,ex){const s=B[b].sh;switch(s){
  case undefined:return FULLBOX;case'slab':return[(m&1)?[0,8,0,16,16,16]:[0,0,0,16,8,16]];case'stairs':return stairB(m,ex);case'low':return[[0,0,0,16,15,16]];case'chshelf':return FULLBOX;case'honeyb':return[[1,0,1,15,15,15]];case'dpot':return[[1,0,1,15,13,15],[3,13,3,13,16,13]];case'wshelf':return turnB([[0,0,11,16,16,16]],m&3);case'h12':return[[0,0,0,16,12,16]];
  case'layer':{const h=b===CARPET?1:(m&7)*2;return h?[[0,0,0,16,h,16]]:[]}case'cactus':return[[1,0,1,15,15,15]];case'chest':return chestB(m);case'cot':case'bed':return[[0,0,0,16,9,16]];
  case'door':return DOORB(m);case'trap':return m&4?turnB([[0,0,0,16,16,3]],m&3):[(m&8)?[0,13,0,16,16,16]:[0,0,0,16,3,16]];case'gate':return m&4?[]:turnB([[0,0,6,16,24,10]],m&3);
  case'fence':return[[6,0,6,10,24,10],...armB(ex,4,0,24)];case'wall':return[...(ex&16?[[4,0,4,12,24,12]]:[]),...armB(ex,ex&16?8:6,0,24),...(ex&16?[]:[[5,0,5,11,24,11]])];case'pane':return[[7,0,7,9,16,9],...armB(ex,2,0,16)];
  case'ladder':{const p=TSUP[m]||TSUP[1];return[p[0]<0?[0,0,0,3,16,16]:p[0]>0?[13,0,0,16,16,16]:p[2]<0?[0,0,0,16,16,3]:[0,0,13,16,16,16]]}
  case'lantern':return m&1?[[5,1,5,11,8,11],[6,8,6,10,10,10]]:[[5,0,5,11,7,11],[6,7,6,10,9,10]];
  case'slimeb':return FULLBOX;case'mud':return[[0,0,0,16,14,16]];case'rod':return tipB([[6,0,6,10,16,10]],m&7);case'chain':if(b===CCHAIN)m&=3;return[m===1?[0,6.5,6.5,16,9.5,9.5]:m===2?[6.5,6.5,0,9.5,9.5,16]:[6.5,0,6.5,9.5,16,9.5]];case'candle':return[CANDB[m&3]];
  case'cluster':{const k=m>>3&3,i=k?3:4;return tipB([[i,0,i,16-i,[3,4,5,7][k],16-i]],m&7)}case'cocoa':return turnB([COCB[Math.min(2,m>>2&3)]],m&3);case'bamboo':return[[6.5,0,6.5,9.5,16,9.5]];case'pot':return[[5,0,5,11,6,11]];
  case'hopper':return hopB(m);case'comp':return[[0,0,0,16,2,16]];case'half':return[[0,0,0,16,6,16]];case'lectern':return[[0,0,0,16,2,16],[4,2,4,12,14,12]];case'grind':return turnB(GRB[Math.min(2,m>>2&3)],m&3);case'cutter':return[[0,0,0,16,9,16]];
  case'brewer':return[[1,0,1,15,2,15],[7,2,7,9,14,9]];case'bell':return m>>2&3?turnB([[4,4,4,12,6,12],[5,6,5,11,13,11],...BELB[m>>2&3]],m&3):turnB([[0,0,4,16,16,12]],m&3);case'campfire':return[[0,0,0,16,7,16]];case'cake':return[[1+2*(m&7),0,1,15,8,15]];case'lily':return[[1,0,1,15,1.5,15]];
  case'anvil':return turnB([[2,0,2,14,4,14],[4,4,3,12,5,13],[6,5,4,10,10,12],[3,10,0,13,16,16]],m&3);case'composter':case'cauldron':return[[0,0,0,16,b===CAULDRON?4:2,16],[0,0,0,2,16,16],[14,0,0,16,16,16],[0,0,0,16,16,2],[0,0,14,16,16,16]];
  case'repeater':return[[0,0,0,16,2,16]];case'piston':return m&8?tipB([[0,0,0,16,12,16]],m&7):FULLBOX;case'phead':return tipB([[0,12,0,16,16,16],[6,0,6,10,12,10]],m&7);
  default:return[]}}
// what the crosshair can hit
function selB(b,m,ex){const s=B[b].sh;switch(s){
  case'cross':case'stem':return b===TALLGRASS||b===FERN||b===DEADBUSH?[[2,0,2,14,13,14]]:b===SAPLING?[[2,0,2,14,12,14]]:b===SUGARCANE?[[2,0,2,14,16,14]]:b===COBWEB?FULLBOX:b===MUSH_B||b===MUSH_R?[[5,0,5,11,6,11]]:b===KELP||b===SEAGRASS?[[2,0,2,14,12,14]]:b===DPLANT?FULLBOX:b===BERRY?[m&3?[1,0,1,15,16,15]:[3,0,3,13,8,13]]:s==='stem'?[[6,0,6,10,Math.min(16,3+(m&7)*2),10]]:[[5,0,5,11,10,11]];
  case'crop':return[[0,0,0,16,b===WHEAT?2+m*2:3+Math.min(7,m)*1.4,16]];case'torch':return m?tipB([[5.5,0,5.5,10.5,5,10.5]],2).map(()=>{const l=TLEAN[m]||TLEAN[0];return[5.5-l[0]*5.5,3,5.5-l[1]*5.5,10.5-l[0]*5.5,13,10.5-l[1]*5.5]}):[[6,0,6,10,10,10]];
  case'layer':return[[0,0,0,16,layerH(b,m),16]];case'gate':return turnB([[0,0,6,16,16,10]],m&3);case'fence':return[[6,0,6,10,16,10],...armB(ex,4,0,16)];case'wall':return[...(ex&16?[[4,0,4,12,16,12]]:[[5,0,5,11,14,11]]),...armB(ex,6,0,14)];
  case'sign':return m&16?turnB([[0,4.5,14,16,12.5,16]],m&3):[[4,0,4,12,16,12]];case'vine':{const L=[];for(let f=0;f<4;f++)if(m>>f&1)L.push(...turnB([[0,0,0,16,16,1]],f));return L.length?L:FULLBOX}
  case'banner':return m&16?turnB([[0,0,14,16,12.5,16]],m&3):[[4,0,4,12,16,12]];case'paint':return turnB([[0,0,15,16,16,16]],m&3);
  case'wire':return[[1,0,1,15,1,15]];case'lever':return tipB([[5,0,4,11,6,12]],m&7);case'button':return tipB([[5,0,6,11,m&8?1:2,10]],m&7);case'plate':return[[1,0,1,15,1,15]];case'hook':return turnB([[5,0,10,11,10,16]],m&3);case'trip':return[m&4?[0,1,0,16,2.5,16]:[0,0,0,16,8,16]];case'frame':return tipB([[2,0,2,14,1,14]],m&7);case'rail':return[[0,0,0,16,2,16]];case'fire':return[[0,0,0,16,1,16]];
  case'composter':case'cauldron':case'hopper':return FULLBOX;case'cactus':return[[1,0,1,15,16,15]];
  default:return colB(b,m,ex)}}
const colC=new Map(),selC=new Map();
const cached=(C,fn)=>(b,m,ex)=>{const k=(b*256+m)*256+ex;let v=C.get(k);if(!v)C.set(k,v=fn(b,m,ex).map(a=>a.map(q=>q/16)));return v};
const colBoxes=cached(colC,colB),selBoxes=cached(selC,selB),FULL1=[[0,0,0,1,1,1]];
// boxes at a world position; ground that is not loaded and the world border count as solid
function solidBoxes(x,y,z){if(y<0)return FULL1;if(y>=H)return null;const c=chunkAt(x,z);if(!c)return FULL1;const i=(y<<8)|((z&15)<<4)|(x&15),b=c.b[i];if(!SOLID[b])return b===PSNOW&&snowTop>=y+1?FULL1:null;if(FULLC[b])return FULL1;return colBoxes(b,c.w[i],exW(b,c.w[i],x,y,z))}
// does this side of the block carry a torch, a lever, a fence end and so on
function sturdy(x,y,z,f){const b=get(x,y,z);if(holdsTorch(b))return true;const m=metaAt(x,y,z);if(isSlab(b))return f===2?(m&1)===1:f===3?(m&1)===0:false;if(isStairs(b))return f===2?!!(m&4):f===3?!(m&4):f===F2D[m&3];if(b===SNOWLAYER)return f===2&&(m&7)===7;if((b===FENCE||b===WALL)&&(f===2||f===3))return true;return(b===COMPOSTER||b===HOPPER)&&f===2||b===PISTON&&f!==(m&7)}
// ---------- quads ----------
// the head of a sunflower looks east and a little up
const SUNH=[[.3,'sunf_f'],[-.3,'sunf_r']].map(([d,t])=>{const X=y=>9.4+d+(8-y)*.41;return{p:[X(-1),-1,1,X(-1),-1,15,X(14),14,15,X(14),14,1],uv:[0,16,16,16,16,0,0,0],t:T[t],f:2,c:-1,k:0,ti:-1}});
const crossQ=(t,o={})=>{const a=o.a??1.6,b=16-a,h=o.h||16,y=o.y||0;return[flat([a,y,a,b,y,b,b,y+h,b,a,y+h,a],t,2,null,o),flat([b,y,a,a,y,b,a,y+h,b,b,y+h,a],t,2,null,o)]};
function modelQ(b,m,ex){const s=B[b].sh,k6=(b<<8|m)*6,ft=[0,1,2,3,4,5].map(f=>FT[k6+f]),ti=TI[b<<8|m],c1=ft[0];
  switch(s){
    case'cross':return b===DPLANT&&m===10?[...crossQ(c1,{k:6,ti}),...SUNH]:crossQ(c1,{k:b===COBWEB?0:6,ti});
    case'crop':{const L=[],o={k:6,ti};for(const q of[4,12]){L.push(flat([q,-1,0,q,-1,16,q,15,16,q,15,0],c1,2,null,o),flat([0,-1,q,16,-1,q,16,15,q,0,15,q],c1,2,null,o))}return L}
    case'stem':{if(m&8)return turnQ([flat([8,-1,16,8,-1,0,8,15,0,8,15,16],T.stem_bent,2,null,{k:6})],m>>4&3).concat(crossQ('stem3',{k:6,h:6}).map(q=>({...q,uv:[0,16,16,16,16,10,0,10]})));return crossQ(c1,{k:6,y:-1})}
    case'torch':{const t=c1,on=b!==REDTORCH_OFF,sd={uv:{0:[7,8,9,16],1:[7,8,9,16],4:[7,8,9,16],5:[7,8,9,16]},only:[0,1,4,5]};let Q=boxQ([7,0,7,9,8,9],t,sd).concat(boxQ([7,8,7,9,10,9],t,{uv:{0:[7,6,9,8],1:[7,6,9,8],4:[7,6,9,8],5:[7,6,9,8],2:[7,6,9,8]},only:[0,1,2,4,5],k:on?3:0}));Q.forEach(q=>q.c=-1);
      if(m){const[lx,lz]=TLEAN[m]||[0,0];Q=mapQ(Q,(x,y,z)=>[x+lx*(y*.4-6.7),y+3.5,z+lz*(y*.4-6.7)])}return Q}
    case'slab':return boxQ(m&1?[0,8,0,16,16,16]:[0,0,0,16,8,16],ft);
    case'stairs':return stairB(m,ex).flatMap(a=>boxQ(a,ft));
    case'low':return boxQ([0,0,0,16,15,16],ft);case'h12':return boxQ([0,0,0,16,12,16],ft);
    case'layer':return boxQ([0,0,0,16,layerH(b,m),16],ft,{ti});
    case'cactus':return[...boxQ([0,0,0,16,16,16],ft,{only:[2,3]}),...boxQ([1,0,0,15,16,16],ft,{only:[0,1]}),...boxQ([0,0,1,16,16,15],ft,{only:[4,5]})];
    case'chest':{const f=D2F[m&7]<0?2:D2F[m&7],a=[m&16?0:1,0,1,m&8?16:15,14,15],Q=boxQ(a,ft).filter(q=>!(q.f===0&&m&8)&&!(q.f===1&&m&16));Q.push(...boxQ(m&8?[15,7,0,16,11,1]:m&16?[0,7,0,1,11,1]:[7,7,0,9,11,1],'chest_lock',{uv:{5:[0,0,4,4],2:[0,0,2,1],0:[0,0,1,4],1:[2,0,3,4],3:[2,0,4,1]}}));Q.forEach(q=>{if(q.c!==3)q.c=-1});return turnQ(Q,f)}
    case'chshelf':{const Q=boxQ([0,0,0,16,16,16],['chs_s','chs_s','chs_s','chs_s','chs_s',null]),X=[0,5,10,16];for(let i=0;i<6;i++){const c=i%3,u0=X[c],u1=X[c+1],y0=i<3?8:0;Q.push(...boxQ([16-u1,y0,0,16-u0,y0+8,16],m>>2>>i&1?'chs_f':'chs_e',{only:[5]}))}return turnQ(Q,m&3)}
    case'honeyb':return[...boxQ([4,3,4,12,11,12],T.honeyb_in,{}).map(q=>({...q,c:-1})),...boxQ([1,0,1,15,15,15],c1,{k:9,ti:0}).map(q=>q.c===3?q:{...q,c:-1})];
    case'dpot':return turnQ([...boxQ([1,0,1,15,13,15],[c1,c1,T.dpot_t,T.dpot_t,c1,c1]),...boxQ([5,13,5,11,14,11],c1,{only:[0,1,4,5]}),...boxQ([3,14,3,13,16,13],[c1,c1,T.dpot_t,T.dpot_t,c1,c1])],m&3);
    case'wshelf':return turnQ([...boxQ([0,0,14,16,16,16],ft),...boxQ([0,0,11,16,2,14],ft,{only:[0,1,2,3,5]}),...boxQ([0,14,11,16,16,14],ft,{only:[0,1,2,3,5]}),...boxQ([0,2,12,1,14,14],ft,{only:[0,5]}),...boxQ([15,2,12,16,14,14],ft,{only:[1,5]})],m&3);
    case'banner':{const Q=m&16?boxQ([1,11.5,14.5,15,13,16],T.oak_side):[...boxQ([7.3,0,7.3,8.7,28,8.7],T.oak_side,{uv:{0:[4,0,6,16],1:[4,0,6,16],4:[4,0,6,16],5:[4,0,6,16]}}),...boxQ([1,27,7.2,15,28.5,8.8],T.oak_side)];if(m&16)return turnQ(Q,m&3).map(q=>({...q,c:-1}));const a=(m&15)/16*Math.PI*2,c=Math.cos(a),n=Math.sin(a);Q.forEach(q=>q.c=-1);return mapQ(Q,(x,y,z)=>[8+(x-8)*c-(z-8)*n,y,8+(x-8)*n+(z-8)*c])}
    case'paint':return turnQ(boxQ([0,0,15,16,16,16],c1),m&3);
    case'cot':return boxQ([0,0,0,16,9,16],ft).map(q=>q.f===2?q:({...q}));
    case'bed':{const hd=m&4,sd=hd?'bed_side_head':'bed_side_foot',Q=[...boxQ([0,3,0,16,9,16],[null,null,hd?'bed_top_head':'bed_top_foot','oak_planks',null,null],{ti}),...boxQ([0,0,0,16,9,16],[sd,sd,null,null,hd?null:'bed_end',hd?'bed_end':null],{ti,uv:{0:[16,7,0,16],1:[0,7,16,16],4:[0,7,16,16],5:[0,7,16,16]}})];Q.forEach(q=>{q.c=-1;if(q.f===3)q.ti=0});return turnQ(Q,m&3)}
    case'door':{const open=m&4,h=m&128,a=open?(h?[13,0,0,16,16,16]:[0,0,0,3,16,16]):[0,0,0,16,16,3],N=[0,0,16,16],F=[16,0,0,16],E=[0,0,3,16];return turnQ(boxQ(a,c1,{uv:open?{0:F,1:N,4:E,5:E,2:[0,13,16,16],3:[0,13,16,16]}:{5:h?N:F,4:h?F:N,0:E,1:E,2:[0,13,16,16],3:[0,13,16,16]}}),m&3)}
    case'trap':return m&4?turnQ(boxQ([0,0,0,16,16,3],c1),m&3):turnQ(boxQ(m&8?[0,13,0,16,16,16]:[0,0,0,16,3,16],c1,{uv:{0:[0,0,16,3],1:[0,0,16,3],4:[0,0,16,3],5:[0,0,16,3]}}),m&3);
    case'ladder':{const f=TSUP[m]||TSUP[1],q=f[0]<0?0:f[0]>0?1:f[2]<0?2:3;return turnQ([flat([16,0,15,0,0,15,0,16,15,16,16,15],'ladder',5)],q)}
    case'fence':return[...boxQ([6,0,6,10,16,10],ft),...armB(ex,2,6,9).flatMap(a=>boxQ(a,ft)),...armB(ex,2,12,15).flatMap(a=>boxQ(a,ft))];
    case'gate':{const d=ex?-3:0,L=m&4?[[0,5,7,2,16,9],[14,5,7,16,16,9],[0,6,1,2,15,3],[14,6,1,16,15,3],[0,6,3,2,9,7],[0,12,3,2,15,7],[14,6,3,16,9,7],[14,12,3,16,15,7]]:[[0,5,7,2,16,9],[14,5,7,16,16,9],[6,6,7,10,15,9],[2,6,7,6,9,9],[2,12,7,6,15,9],[10,6,7,14,9,9],[10,12,7,14,15,9]];return turnQ(L.flatMap(a=>boxQ([a[0],a[1]+d,a[2],a[3],a[4]+d,a[5]],ft)),m&3)}
    case'wall':{const t=ex&32?16:14;return[...(ex&16?boxQ([4,0,4,12,16,12],ft):[]),...(ex&16?armB(ex,6,0,t):(ex&3?[[0,0,5,16,t,11]]:[[5,0,0,11,t,16]])).flatMap(a=>boxQ(a,ft))]}
    case'pane':{const e=b===PANE?T.pane_edge:b===SPANE?T.stained_edge:c1,o={k:KIND[b]===9?9:0,ti},L=[[7,0,7,9,16,9],...armB(ex,2,0,16)],Q=[];L.forEach((a,i)=>{const x=a[3]-a[0]>2,z=a[5]-a[2]>2;Q.push(...boxQ(a,i?[z?c1:e,z?c1:e,e,e,x?c1:e,x?c1:e]:[ex&1?null:e,ex&2?null:e,e,e,ex&4?null:e,ex&8?null:e],i?{...o,uv:{2:[0,0,2,2],3:[0,0,2,2]}}:o))});return Q.map(q=>q.t===c1?q:{...q,uv:[7,16,9,16,9,0,7,0]})}
    case'sign':{const t=c1,Q=m&16?boxQ([0,4.5,14,16,12.5,16],t):[...boxQ([7.25,0,7.25,8.75,9,8.75],T.oak_side),...boxQ([0,8.5,7.2,16,16.5,8.8],t)];if(m&16)return turnQ(Q,m&3);const a=(m&15)/16*Math.PI*2,c=Math.cos(a),n=Math.sin(a);Q.forEach(q=>q.c=-1);return mapQ(Q,(x,y,z)=>[8+(x-8)*c-(z-8)*n,y,8+(x-8)*n+(z-8)*c])}
    case'lantern':{const LT_=b===CLANT?T['cop'+(m>>1&3)+'_lant_t']:T.lantern_top,y=m&1?1:0,Q=[...boxQ([5,y,5,11,y+7,11],[c1,c1,LT_,LT_,c1,c1],{k:3,uv:{0:[0,0,16,16],1:[0,0,16,16],4:[0,0,16,16],5:[0,0,16,16],2:[0,0,16,16],3:[0,0,16,16]}}),...boxQ([6,y+7,6,10,y+9,10],LT_,{})];Q.push(...boxQ(m&1?[7.5,10,7.5,8.5,16,8.5]:[7,9,7.5,9,10,8.5],LT_));return Q}
    case'campfire':{const L=[[1,0,0,5,4,16],[11,0,0,15,4,16],[0,3,11,16,7,15],[0,3,1,16,7,5]].flatMap(a=>boxQ(a,c1));return[...L,...boxQ([5,0,0,11,1,16],T.campfire_lit,{k:3}),...crossQ('fire0',{k:8,y:1,a:2})]}
    case'lily':return[flat([0,.25,16,16,.25,16,16,.25,0,0,.25,0],c1,2,null,{ti,k:0})];
    case'vine':{const L=[];for(let f=0;f<4;f++)if(m>>f&1)L.push(...turnQ([flat([16,0,.8,0,0,.8,0,16,.8,16,16,.8],c1,5,null,{ti,k:6})],f));return L}
    case'wire':{let k=ex&15;const L=[],y=.25,o={ti,k:m?3:0};if(k===1||k===2)k=3;if(k===4||k===8)k=12;const st=k===3||k===12;if(!st)L.push(flat([0,y,16,16,y,16,16,y,0,0,y,0],T.wire_dot,2,null,o));
      if(k&1)L.push(flat([8,y,16,16,y,16,16,y,0,8,y,0],T.wire_line,2,[8,16,16,16,16,0,8,0],o));if(k&2)L.push(flat([0,y,16,8,y,16,8,y,0,0,y,0],T.wire_line,2,[0,16,8,16,8,0,0,0],o));
      if(k&4)L.push(flat([0,y,8,0,y,16,16,y,16,16,y,8],T.wire_line,2,[8,16,16,16,16,0,8,0],o));if(k&8)L.push(flat([0,y,0,0,y,8,16,y,8,16,y,0],T.wire_line,2,[0,16,8,16,8,0,0,0],o));
      for(let f=0;f<4;f++)if(ex>>4>>f&1)L.push(...turnQ([flat([0,16,y,0,0,y,16,0,y,16,16,y],T.wire_line,5,null,o)],f));return L}
    case'lever':{const on=m&8,a=on?.6:-.6,c=Math.cos(a),n=Math.sin(a),St=mapQ(boxQ([7,0,7,9,10,9],'lever',{uv:{0:[7,6,9,16],1:[7,6,9,16],4:[7,6,9,16],5:[7,6,9,16],2:[7,6,9,8]}}),(x,y,z)=>[x,1+y*c-(z-8)*n,8+y*n+(z-8)*c]);St.forEach(q=>q.c=-1);return tipQ([...boxQ([5,0,4,11,3,12],'cobble'),...St],m&7)}
    case'button':return tipQ(boxQ([5,0,6,11,m&8?1:2,10],ft),m&7);case'plate':return boxQ([1,0,1,15,(b===GPLATE?m&15:m&8)?.5:1,15],ft);
    case'mud':return boxQ([0,0,0,16,16,16],ft);case'slimeb':return[...boxQ([3,3,3,13,13,13],c1,{k:9,ti:0}).map(q=>({...q,c:-1})),...boxQ([0,0,0,16,16,16],c1,{k:9,ti:0})];case'half':return boxQ([0,0,0,16,6,16],ft);
    case'rod':{const k=m&8?3:0;return tipQ([...boxQ([7,0,7,9,12,9],c1,{k}),...boxQ([6,12,6,10,16,10],c1,{k})],m&7)}
    case'chain':{if(b===CCHAIN)m&=3;const o={k:0},Q=[flat([5.6,0,5.6,10.4,0,10.4,10.4,16,10.4,5.6,16,5.6],c1,2,[5,16,11,16,11,0,5,0],o),flat([10.4,0,5.6,5.6,0,10.4,5.6,16,10.4,10.4,16,5.6],c1,2,[5,16,11,16,11,0,5,0],o)];return m===1?tipQ(Q,0):m===2?tipQ(Q,4):Q}
    case'candle':{const L=[];for(const[x,z,h]of CANDP[m&3]){L.push(...boxQ([x,0,z,x+2,h,z+2],c1,{ti}).map(q=>({...q,c:q.f===3?3:-1})),...boxQ([x+.75,h,z+.75,x+1.25,h+1,z+1.25],T.anvil,{only:[0,1,2,4,5]}));if(m&4)L.push(...boxQ([x+.5,h+.8,z+.5,x+1.5,h+2.6,z+1.5],T.torch,{k:3,only:[0,1,2,4,5],uv:{0:[7,6,8,8],1:[7,6,8,8],2:[7,6,8,7],4:[7,6,8,8],5:[7,6,8,8]}}))}return L.map(q=>q.c===3?q:{...q,c:-1})}
    case'cluster':return tipQ(crossQ(c1,{a:2,h:16}),m&7);
    case'cocoa':{const a=Math.min(2,m>>2&3),B0=COCB[a];return turnQ([...boxQ(B0,c1),flat([8,B0[4],0,8,B0[4],4,8,16,4,8,16,0],T.cocoa_stem,0,[6,4,10,4,10,0,6,0])],m&3)}
    case'bamboo':{const L=boxQ([6.5,0,6.5,9.5,16,9.5],c1);if(m&3)L.push(...crossQ(T.bamboo_l,{k:6}));return L}
    case'pot':{const Q=[...boxQ([5,0,5,6,6,11],c1),...boxQ([10,0,5,11,6,11],c1),...boxQ([6,0,5,10,6,6],c1,{only:[2,3,4,5]}),...boxQ([6,0,10,10,6,11],c1,{only:[2,3,4,5]}),...boxQ([6,0,6,10,4,10],[null,null,T.dirt,c1,null,null])],pl=POTP[m]||0;if(!pl)return Q;const pb=pl%1000,pm=pl/1000|0,pt=FT[(pb<<8|pm)*6],pi=TI[pb<<8|pm];
      if(pb===CACTUS)return[...Q,...boxQ([6,4,6,10,16,10],[pt,pt,FT[(pb<<8)*6+2],null,pt,pt])];if(pb===BAMBOO)return[...Q,...boxQ([7,4,7,9,16,9],T.bamboo),...crossQ(T.bamboo_l,{y:2,h:14,a:3})];return[...Q,...crossQ(pt,{a:2.6,y:4,ti:pi})]}
    case'frame':return tipQ([...boxQ([3,0,3,13,.5,13],T.frame_b,{only:[2,3]}),...boxQ([2,0,2,3,1,14],c1),...boxQ([13,0,2,14,1,14],c1),...boxQ([3,0,2,13,1,3],c1,{only:[2,3,4,5]}),...boxQ([3,0,13,13,1,14],c1,{only:[2,3,4,5]})],m&7);
    case'hopper':{const o=T.hop_out,n=T.hop_in,sp=(m&7)===3?boxQ([6,0,6,10,4,10],o,{only:[0,1,3,4,5]}):turnQ(boxQ([6,4,0,10,8,4],o,{only:[0,1,2,3,5]}),Math.max(0,D2F[m&7]));return[...sp,...boxQ([4,4,4,12,10,12],o,{only:[0,1,3,4,5]}),...boxQ([0,10,0,16,16,16],o,{only:[0,1,3,4,5]}),...boxQ([2,11,2,14,11,14],n,{only:[2]}),...boxQ([2,11,2,14,16,14],n,{only:[0,1,4,5]}).map(q=>({...q,c:-1})),
      ...[[0,16,0,2,16,16],[14,16,0,16,16,16],[2,16,0,14,16,2],[2,16,14,14,16,16]].flatMap(a=>boxQ(a,o,{only:[2]}))]}
    case'comp':{const on=m&8,ss=T.smooth_stone,tc=(x,z,l,h)=>{const t=l?'redtorch':'redtorch_off';return[...boxQ([x,2,z,x+2,h,z+2],t,{uv:{0:[7,8,9,11],1:[7,8,9,11],4:[7,8,9,11],5:[7,8,9,11]},only:[0,1,4,5]}),...boxQ([x,h,z,x+2,h+2,z+2],t,{uv:{0:[7,6,9,8],1:[7,6,9,8],4:[7,6,9,8],5:[7,6,9,8],2:[7,6,9,8]},only:[0,1,2,4,5],k:l?3:0})]};
      return turnQ([...boxQ([0,0,0,16,2,16],[ss,ss,c1,ss,ss,ss]),...tc(4,11,on,5),...tc(10,11,on,5),...tc(7,2,m&4,3)],m&3)}
    case'hook':{const w=T.oak_planks,i=T.anvil_top,y=m&8?-1.5:0;return turnQ([...boxQ([6,1,14,10,9,16],w),...boxQ([7.3,5,10,8.7,6.4,14],w),...[[6.2,4.9+y,8,9.8,5.7+y,8.8],[6.2,4.9+y,5,9.8,5.7+y,5.8],[6.2,4.9+y,5.8,7,5.7+y,8],[9,4.9+y,5.8,9.8,5.7+y,8]].flatMap(a=>boxQ(a,i))],m&3)}
    case'trip':{const y=m&4?1.6:.3,L=[];let k=ex&15;if(!k)k=3;if(k===1||k===2)k=3;if(k===4||k===8)k=12;for(let f=0;f<4;f++)if(k>>f&1)L.push(...turnQ([flat([7.6,y,8,8.4,y,8,8.4,y,0,7.6,y,0],c1,2,[8,7,8,9,0,9,0,7])],f));return L}
    case'lectern':{const w=T.oak_planks,A=-.3927,c=Math.cos(A),n=Math.sin(A),Tp=mapQ(boxQ([.2,12.4,3,15.8,15.6,16],[c1,c1,T.lectern_top,w,c1,c1]),(x,y,z)=>[x,8+(y-8)*c-(z-8)*n,8+(y-8)*n+(z-8)*c]);Tp.forEach(q=>q.c=-1);return turnQ([...boxQ([0,0,0,16,2,16],w),...boxQ([4,2,4,12,14,12],c1,{only:[0,1,4,5]}),...Tp],m&3)}
    case'grind':{const w=T.spruce_planks,p=T.smooth_stone;return turnQ(GRB[Math.min(2,m>>2&3)].flatMap((a,i)=>boxQ(a,i===0?c1:i<3?p:w)),m&3)}
    case'cutter':return turnQ([...boxQ([0,0,0,16,9,16],ft),flat([1,9,8,15,9,8,15,16,8,1,16,8],T.saw,5,[1,13,15,13,15,6,1,6])],m&3);
    case'brewer':{const Q=[[9,0,5,15,2,11],[1,0,1,7,2,7],[1,0,9,7,2,15]].flatMap(a=>boxQ(a,c1));Q.push(...boxQ([7,0,7,9,14,9],T.brew_rod,{only:[0,1,2,4,5]}));for(let i=0;i<3;i++){const a=i*2.0944,c=Math.cos(a),n=Math.sin(a);Q.push(flat([8,0,8,8+8*c,0,8+8*n,8+8*c,16,8+8*n,8,16,8],m>>i&1?T.brew_b:T.brew_e,2,[8,16,16,16,16,0,8,0]))}return Q}
    case'bell':{const a=m>>2&3,s=T.stone,w=T.spruce_planks;return turnQ([...(m&32?[]:[...boxQ([5,6,5,11,13,11],c1),...boxQ([4,4,4,12,6,12],c1)]),...BELB[a].flatMap((q,i)=>boxQ(q,a===0&&i<2?s:w))],m&3)}
    case'repeater':{const on=m&16,t=on?'redtorch':'redtorch_off',tc=(z)=>[...boxQ([7,2,z,9,5,z+2],t,{uv:{0:[7,8,9,11],1:[7,8,9,11],4:[7,8,9,11],5:[7,8,9,11]},only:[0,1,4,5]}),...boxQ([7,5,z,9,7,z+2],t,{uv:{0:[7,6,9,8],1:[7,6,9,8],4:[7,6,9,8],5:[7,6,9,8],2:[7,6,9,8]},only:[0,1,2,4,5],k:on?3:0})];
      return turnQ([...boxQ([0,0,0,16,2,16],['smooth_stone','smooth_stone',on?'repeater1':'repeater0','smooth_stone','smooth_stone','smooth_stone']),...tc(2),...tc(6+(m>>2&3)*2)],m&3)}
    case'piston':{if(!(m&8))return boxQ([0,0,0,16,16,16],ft);const sd=T.piston_side,Q=boxQ([0,0,0,16,12,16],[sd,sd,T.piston_inner,T.piston_bottom,sd,sd],{uv:{0:[0,4,16,16],1:[0,4,16,16],4:[0,4,16,16],5:[0,4,16,16]}});return tipQ(Q,m&7)}
    case'phead':{const t=c1,sd=T.piston_side;return tipQ([...boxQ([0,12,0,16,16,16],[sd,sd,t,T.piston_top,sd,sd],{uv:{0:[0,0,16,4],1:[0,0,16,4],4:[0,0,16,4],5:[0,0,16,4]}}),...boxQ([6,-4,6,10,12,10],T.piston_rod,{only:[0,1,4,5]}).map(q=>({...q,c:-1}))],m&7)}
    case'rail':{const y=1,gr=isSRail(b),n0=b===DRAIL?'drail':b===ARAIL?'arail':'grail',t=gr?T[n0+(m&8?'_on':'')]:m>5?T.rail_curve:T.rail;if(gr)m&=7;let Q=[flat([0,y,16,16,y,16,16,y,0,0,y,0],t,2)];if(m>5)Q=turnQ(Q,[3,0,2,1][m-6]);else if(m===1)Q=turnQ(Q,0);else if(m>1){Q=turnQ(mapQ(Q,(a,b,c)=>[a,b+16-c,c]),m-2)}return Q}
    case'fire':{const L=[],o={k:8};for(let f=0;f<4;f++)L.push(...turnQ([flat([16,0,.2,0,0,.2,0,20,.2,16,20,.2],'fire0',5,null,o)],f));L.push(...crossQ('fire0',{k:8,h:20,a:3}));return L}
    case'cake':{const x=1+2*(m&7);return boxQ([x,0,1,15,8,15],['cake_side',m?'cake_in':'cake_side','cake_top','cake_side','cake_side','cake_side'])}
    case'anvil':return turnQ([[2,0,2,14,4,14],[4,4,3,12,5,13],[6,5,4,10,10,12],[3,10,0,13,16,16]].flatMap((a,i)=>boxQ(a,i===3?['anvil','anvil','anvil_top','anvil','anvil','anvil']:'anvil')),m&3);
    case'composter':case'cauldron':{const c=b===CAULDRON,sd=ft[0],ins=c?'cauldron':'composter_side',Q=[...boxQ([0,c?3:0,0,16,16,16],[sd,sd,null,c?T.cauldron:T.barrel_bottom,sd,sd]),...boxQ([0,0,0,16,16,16],[null,null,ft[2],null,null,null]).map(q=>({...q,c:-1})),...boxQ([2,2,2,14,16,14],ins,{only:[0,1,4,5]}).map(q=>({...q,p:q.p.slice(),c:-1}))];
      if(c)for(const[x,z]of[[0,0],[12,0],[0,12],[12,12]])Q.push(...boxQ([x,0,z,x+4,3,z+4],T.cauldron));const lv=c?(m&3?6+(m&3)*3:0):m?(m>=8?15:1+m*2):0;if(lv)Q.push(...boxQ([2,0,2,14,lv,14],c?T.water:T.compost,{only:[2],ti:c?3:0,k:0}).map(q=>({...q,c:-1})));return Q}
  }
  return boxQ([0,0,0,16,16,16],ft)}
// the cut-out hole of the composter and cauldron tops
for(const n of['composter_top','cauldron_top']){const t=T[n],ox=(t%AW)*16,oy=(t/AW|0)*16;for(let y=2;y<14;y++)for(let x=2;x<14;x++)AT[((oy+y)*APX+ox+x)*4+3]=0}
if((T.fire0%AW)+3>=AW)throw Error('fire frames must share a row');
const modC=new Map();
// quads packed for the mesher: 12 positions (1/256 block), 8 uv (1/64 texel), tile, face, cull face, kind, tint
function modelOf(b,m,ex){const k=(b*256+m)*256+ex;let v=modC.get(k);if(v)return v;const Q=modelQ(b,m,ex);v=new Int16Array(Q.length*25);
  Q.forEach((q,i)=>{const o=i*25;for(let j=0;j<12;j++)v[o+j]=Math.round(q.p[j]*16);const tx=(q.t%AW)*1024,ty=(q.t/AW|0)*1024;for(let j=0;j<4;j++){v[o+12+j*2]=Math.round(clamp(q.uv[j*2]*64,1,1023))+tx;v[o+13+j*2]=Math.round(clamp(q.uv[j*2+1]*64,1,1023))+ty}v[o+20]=q.t;v[o+21]=q.f;v[o+22]=q.c;v[o+23]=q.k;v[o+24]=q.ti<0?0:q.ti});
  modC.set(k,v);return v}
