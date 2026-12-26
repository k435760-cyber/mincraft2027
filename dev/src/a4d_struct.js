// ---------- Buildings of the fourth generator ----------
// Where they stand and how they look comes from the seed and the shape of the land alone. A plan keeps, for every chunk it touches,
// a list of pairs: the cell, then block | state << 9 | rule << 17. Rule 1: only where nothing solid stands, 2: only into solid ground, 3: only into air
const PLANS=new Map(),FRONT=0,BACK=1,RIGHT=2,LEFT=3,HELDBY=[2,1,4,3];
const newPlan=(k,x,z)=>({k,x,z,c:new Map(),loot:new Map(),folk:[],wild:[],beds:[],works:[],occ:null});
function op(P,x,y,z,b,m=0,q=0){if(x<0||z<0||x>=W||z>=W||y<1||y>H-2)return;const k=ckey(x>>4,z>>4);let L=P.c.get(k);if(!L)P.c.set(k,L=[]);L.push(y<<8|(z&15)<<4|x&15,b|m<<9|q<<17)}
// a building is drawn in a frame of its own: u to the right along the front, v away from the door, y up from the floor. f is the way the door looks
function plot(P,ox,y0,oz,f,st,r){
  const R=CCW4[f],d=[f,OP4[f],R,OP4[R]],ux=F4[R][0],uz=F4[R][1],vx=F4[d[1]][0],vz=F4[d[1]][1],X=(u,v)=>ox+ux*u+vx*v,Z=(u,v)=>oz+uz*u+vz*v;
  const T={P,y0,d,st,r,X,Z,s(u,y,v,b,m=0,q=0){op(P,X(u,v),y0+y,Z(u,v),b,m,q)},p(u,y,v,a,q=0){op(P,X(u,v),y0+y,Z(u,v),a[0],a[1],q)},
    fill(u0,a,v0,u1,b,v1,k,q=0){for(let y=a;y<=b;y++)for(let v=v0;v<=v1;v++)for(let u=u0;u<=u1;u++)op(P,X(u,v),y0+y,Z(u,v),k[0],k[1],q)},
    h:(u,v)=>height2(X(u,v),Z(u,v)),ax:l=>(d[l]<2?1:2)<<3,
    stair(u,y,v,l,a,top=0){T.s(u,y,v,a[0],d[l]|(top?4:0)|a[1]<<3)},slab(u,y,v,a,top=0){T.s(u,y,v,a[0],a[1]<<2|top)},
    door(u,y,v,l,w,hinge=0){T.s(u,y,v,DOOR,d[l]|w<<4|hinge);T.s(u,y+1,v,DOOR,d[l]|8|w<<4|hinge)},
    bed(u,y,v,l,c){const e=[[0,-1],[0,1],[1,0],[-1,0]][l];T.s(u,y,v,BED2,d[l]|c<<3);T.s(u+e[0],y,v+e[1],BED2,d[l]|4|c<<3);P.beds.push([X(u,v),y0+y,Z(u,v)])},
    torch(u,y,v,l){T.s(u,y,v,TORCH,l<0?0:HELDBY[d[l]])},ladder(u,y,v,l){T.s(u,y,v,LADDER,HELDBY[d[l]])},
    chest(u,y,v,l,t){T.s(u,y,v,CHEST,F2D[d[l]]|32);P.loot.set(gk(X(u,v),y0+y,Z(u,v)),t)},
    face(u,y,v,l,b){T.s(u,y,v,b,F2D[d[l]])},turn(u,y,v,l,b){T.s(u,y,v,b,d[l])},
    work(u,y,v,job,own){P.works.push({p:[X(u,v),y0+y,Z(u,v)],job,own:own?P.beds.length-1:-1})},
    // the ground of a house: built up where the land falls away, cut where it rises
    ground(w,h,m=1,a=st.base){for(let v=-m;v<h+m;v++)for(let u=-m;u<w+m;u++){const g=T.h(u,v),x=X(u,v),z=Z(u,v),inn=u>=0&&v>=0&&u<w&&v<h;for(let y=y0+1;y<=g+2;y++)op(P,x,y,z,AIR);if(inn)for(let y=y0-1;y>g||y>=y0-1;y--)op(P,x,y,z,a[0],a[1]);else if(g>y0)op(P,x,y0,z,st.top,0)}}};
  return T}
// what villages are made of, by the land they stand on. Pairs are block and state (for stairs and slabs the bare material)
const WD=(w,o)=>({top:GRASS,road:[PATH,0],step:[STAIRS_S,2],base:[COBBLE,0],stone:[STONEBRICK,0],post:[LOG,w],floor:[PLANKS,w],walls:[[PLANKS,w]],roofs:[[STAIRS_W,w]],w,fence:w,door:w,lamp:LANTERN,crops:[WHEAT,WHEAT,CARROTS,POTATOES,BEETROOTS],beasts:['cow','sheep','pig','chicken'],cols:[14,11,4],...o});
const STYLE={
  plains:WD(0,{walls:[[PLANKS,0],[TERRA_D,0],[TERRA_D,0]],roofs:[[STAIRS_W,2],[STAIRS_W,0]],beasts:['cow','sheep','pig','chicken','horse'],cols:[14,4,13]}),
  desert:WD(4,{top:SAND,road:[STONEV,18],step:[STAIRS_S,19],base:[SANDSTONE,0],stone:[STONEV,8],post:[STONEV,8],floor:[STONEV,18],walls:[[STONEV,18],[SANDSTONE,0]],roofs:null,door:4,cols:[9,1,11],crops:[WHEAT,WHEAT,BEETROOTS],beasts:['rabbit','chicken']}),
  savanna:WD(4,{step:[STAIRS_S,23],base:[STONEV,20],stone:[STONEV,20],walls:[[TERRA_D,1],[TERRA_D,4],[PLANKS,4]],cols:[1,4,14],beasts:['cow','sheep','horse','chicken']}),
  taiga:WD(2,{step:[STAIRS_S,10],base:[MOSSY,0],walls:[[PLANKS,2],[STRIPPED,2]],roofs:[[STAIRS_W,2],[STAIRS_S,9]],cols:[11,13,12],crops:[WHEAT,POTATOES,BEETROOTS],beasts:['sheep','pig','chicken']}),
  snowy:WD(2,{top:SNOWGRASS,step:[STAIRS_S,8],base:[STONEV,2],stone:[STONEV,1],walls:[[STRIPPED,2],[TERRA_D,0]],roofs:[[STAIRS_S,17],[STAIRS_W,2]],cols:[3,11,0],crops:[WHEAT,POTATOES],beasts:['sheep','rabbit']})};
STYLE.meadow=STYLE.flower=STYLE.plains;STYLE.staiga=STYLE.snowy;
// ---------- Walls and roofs ----------
const slabOf=a=>[a[0]===STAIRS_W?SLAB_P:SLAB_S,a[1]];
// ax 'u': the ridge runs along the front, 'v': it runs from front to back
function gable(T,w,d,h,ax,a,wall){const A=ax==='u',n=A?d:w,m=A?w:d,lo=A?BACK:RIGHT,hi=A?FRONT:LEFT,at=(t,k)=>A?[k,t]:[t,k];
  for(let t=-1;t<=n-1-t;t++){const y=h+1+t,q=n-1-t;for(let k=-1;k<=m;k++){const[u,v]=at(t,k),[u2,v2]=at(q,k);if(t===q)T.slab(u,y,v,slabOf(a));else{T.stair(u,y,v,lo,a);T.stair(u2,y,v2,hi,a)}}
    if(t>=0)for(let j=t+1;j<q;j++)for(const k of[0,m-1]){const[u,v]=at(j,k);T.p(u,y,v,j*2===n-1&&t===0?[PANE,0]:wall)}}}
function flatRoof(T,w,d,h){const{st}=T;T.fill(0,h+1,0,w-1,h+1,d-1,st.floor);for(let v=0;v<d;v++)for(let u=0;u<w;u++){const c=(u===0||u===w-1)&&(v===0||v===d-1);if(c)T.p(u,h+2,v,st.post);else if(u===0||v===0||u===w-1||v===d-1)T.slab(u,h+2,v,[SLAB_S,19])}}
// four walls with a door in front, windows, floor and roof. Inside, u runs from 1 to w-2 and v from 1 to d-2
function shell(T,o){const{w,d,h=3,door=w>>1,ax='u'}=o,{st,r}=T,wall=o.wall||st.walls[r()*st.walls.length|0],base=o.base||st.base;T.wall=wall;T.ground(w,d);T.fill(0,0,0,w-1,0,d-1,o.floor||st.floor);
  for(let y=1;y<=h;y++)for(let v=0;v<d;v++)for(let u=0;u<w;u++){const eu=u===0||u===w-1,ev=v===0||v===d-1;if(!eu&&!ev)continue;T.p(u,y,v,eu&&ev?st.post:y===1?base:wall)}
  const pane=o.pane||[PANE,0];for(let y=2;y<=(o.tall?3:2);y++){for(let u=2;u<w-2;u+=2)for(const v of[0,d-1])if(!(v===0&&Math.abs(u-door)<2)&&(w<8||u%4===2||v===0))T.p(u,y,v,pane);for(let v=2;v<d-2;v+=2)if(d<8||v%4===2)for(const u of[0,w-1])T.p(u,y,v,pane)}
  T.door(door,1,0,FRONT,st.door,r()<.5?128:0);T.torch(door,3,1,FRONT);
  if(st.roofs)gable(T,w,d,h,ax,o.roof||st.roofs[r()*st.roofs.length|0],wall);else flatRoof(T,w,d,h);
  // a light beside the door, on the outside
  T.torch(door+1,3,-1,BACK)}
const seat=(T,u,v)=>{T.s(u,1,v,FENCE,T.st.fence);T.s(u,2,v,WPLATE,T.st.w)},chair=(T,u,v,l)=>T.stair(u,1,v,l,[STAIRS_W,T.st.w]);
const chimney=(T,u,v,h)=>{for(let y=1;y<=h;y++)T.p(u,y,v,T.st.stone);T.s(u,h+1,v,WALL,T.st===STYLE.desert?4:T.st===STYLE.savanna?14:0)};
// ---------- Homes ----------
const HOMES={
  hut:{door:2,w:6,d:6,make(T){const{r,st}=T,c=st.cols[r()*3|0];shell(T,{w:6,d:6,h:r()<.6?3:4,door:2,ax:r()<.5?'u':'v'});T.bed(4,1,3,BACK,c);T.s(1,1,4,TABLE);if(r()<.5)T.chest(1,1,3,RIGHT,'home');T.torch(2,3,4,BACK);T.s(3,1,4,POT,1+(r()*5|0));for(const[u,v]of[[2,2],[3,2],[2,3],[3,3]])T.s(u,1,v,CARPET,c)}},
  pair:{door:3,w:8,d:6,make(T){const{r,st}=T,c=st.cols[r()*3|0];shell(T,{w:8,d:6,h:4,door:3});T.bed(1,1,3,BACK,c);T.bed(6,1,3,BACK,c);T.torch(3,3,4,BACK);seat(T,4,4);chair(T,3,4,LEFT);chair(T,5,4,RIGHT);T.chest(6,1,1,LEFT,'home');if(r()<.6)T.face(1,1,1,RIGHT,FURNACE);T.s(3,1,2,CARPET,c);T.s(4,1,2,CARPET,c)}},
  family:{door:3,w:10,d:7,make(T){const{r,st}=T,c=st.cols[r()*3|0];shell(T,{w:10,d:7,h:4,door:3});for(let v=1;v<6;v++)for(let y=1;y<5;y++)if(v!==3||y>2)T.p(6,y,v,T.wall);T.bed(7,1,4,BACK,c);T.bed(8,1,4,BACK,c);T.torch(7,2,1,FRONT);T.s(8,1,1,BOOKSHELF);T.chest(8,1,2,LEFT,'home');
    T.bed(1,1,4,BACK,st.cols[0]);T.s(4,1,5,TABLE);T.face(5,1,5,FRONT,FURNACE);seat(T,2,2);chair(T,1,2,LEFT);T.torch(3,3,5,BACK);T.s(5,1,1,POT,1+(r()*5|0))}},
  tower:{door:3,w:6,d:6,make(T){const{r,st}=T,c=st.cols[r()*3|0];shell(T,{w:6,d:6,h:7,door:3,ax:'v'});T.fill(1,4,1,4,4,4,st.floor);for(let i=0;i<3;i++){T.stair(1,1+i,4-i,FRONT,[STAIRS_W,st.w]);T.s(1,4,4-i,AIR)}T.bed(4,5,3,BACK,c);T.bed(4,5,1,FRONT,c);T.torch(2,7,4,BACK);T.torch(3,7,1,FRONT);T.s(4,1,4,TABLE);T.face(3,1,4,FRONT,FURNACE);T.chest(1,1,1,RIGHT,'home');for(const u of[2,3])for(const v of[0,5])T.s(u,6,v,PANE);T.s(4,1,1,POT,2)}}};
// ---------- Workshops: a bed, a chest, a light and the place where the owner works ----------
const shop=(T,o)=>{shell(T,{w:7,d:7,h:4,door:3,...o});const w=o.w||7,d=o.d||7;T.bed(1,1,d-3,BACK,T.st.cols[T.r()*3|0]);T.torch(3,2,d-2,BACK);T.chest(w-2,1,1,LEFT,o.loot||'home')};
const SHOPS={
  2:{w:7,d:7,make(T){shop(T,{loot:'food'});T.face(5,1,4,LEFT,SMOKER);T.work(5,1,4,2,1);T.slab(5,1,5,[SLAB_S,0],1);T.slab(4,1,5,[SLAB_S,0],1);T.s(5,1,3,BARREL,2)}},
  3:{w:7,d:7,make(T){shop(T,{loot:'smith',wall:T.st.stone});T.turn(5,1,4,LEFT,GRINDSTONE);T.work(5,1,4,3,1);T.face(5,1,5,FRONT,FURNACE);T.s(5,1,2,ANVIL,CW4[T.d[LEFT]]);chimney(T,5,6,7)}},
  4:{w:7,d:7,make(T){shop(T,{loot:'smith',wall:T.st.stone});T.face(5,1,4,LEFT,BLAST);T.work(5,1,4,4,1);T.face(5,1,5,FRONT,FURNACE);T.s(4,1,5,CAULDRON,3);chimney(T,5,6,7)}},
  5:{w:7,d:7,make(T){shop(T,{wall:T.st.stone});T.turn(5,1,4,LEFT,CUTTER);T.work(5,1,4,5,1);T.s(5,1,5,STONEV,0);T.s(4,1,5,STONEV,2);T.s(5,2,5,GLAZED,T.r()*16|0);T.s(5,1,3,CLAY)}},
  6:{w:7,d:9,make(T){shop(T,{d:9,h:5,ax:'v',tall:1,wall:T.st.stone,pane:[SPANE,10],loot:'shrine'});T.s(5,1,6,BREWER);T.work(5,1,6,6,1);for(const v of[3,4])for(const u of[2,4])chair(T,u,v,FRONT);for(let v=1;v<6;v++)T.s(3,1,v,CARPET,14);T.p(4,1,7,T.st.stone);T.s(4,2,7,CANDLE,2|4);T.p(5,1,7,T.st.stone);T.s(5,2,7,POT,3)}},
  7:{w:7,d:7,make(T){shop(T,{});T.s(5,1,4,FLETCH);T.work(5,1,4,7,1);T.s(5,1,5,HAY);T.s(5,2,5,TARGET);T.s(4,1,5,HAY)}},
  8:{w:7,d:7,make(T){shop(T,{loot:'fish'});T.s(5,1,4,BARREL,2);T.work(5,1,4,8,1);T.s(5,1,5,BARREL,2);T.s(5,2,5,BARREL,2);T.s(4,1,5,CAULDRON,3)}},
  9:{w:7,d:7,make(T){shop(T,{});T.s(5,1,4,CAULDRON,3);T.work(5,1,4,9,1);T.s(5,1,5,WOOL,12);T.s(4,1,5,TABLE);T.s(5,2,5,CARPET,1)}},
  10:{w:9,d:7,make(T){shop(T,{w:9,loot:'books'});T.turn(6,1,4,LEFT,LECTERN);T.work(6,1,4,10,1);for(let v=2;v<6;v++)for(let y=1;y<4;y++)T.s(7,y,v,v===3&&y>1?AIR:BOOKSHELF);for(const y of[1,2,3])for(const u of[4,5])T.s(u,y,5,BOOKSHELF);T.torch(7,2,3,RIGHT);T.s(7,1,3,CANDLE,1|4|11<<3);T.s(7,1,3,SLAB_P,T.st.w<<2|1);T.s(3,1,3,CARPET,11);T.s(4,1,3,CARPET,11)}},
  11:{w:7,d:7,make(T){shop(T,{loot:'map'});T.s(5,1,4,CARTO);T.work(5,1,4,11,1);seat(T,5,5);chair(T,4,5,LEFT);T.s(5,1,3,BOOKSHELF);T.s(5,2,3,POT,4)}},
  12:{w:7,d:7,make(T){shop(T,{loot:'smith',wall:T.st.stone});T.s(5,1,4,SMITH);T.work(5,1,4,12,1);T.face(5,1,5,FRONT,FURNACE);T.s(4,1,5,TABLE);chimney(T,5,6,7)}},
  13:{w:7,d:7,make(T){const c=T.r()*16|0;shop(T,{});T.turn(5,1,4,LEFT,LOOM);T.work(5,1,4,13,1);T.s(5,1,5,WOOL,c);T.s(5,2,5,WOOL,(c+5)%16);T.s(4,1,5,WOOL,(c+9)%16)}}};
// ---------- Fields, pens and small things ----------
const LOTS={
  farm:{door:6,w:9,d:8,farm:1,make(T){const{st,r}=T,rim=st.post[0]===LOG?u=>[LOG,st.w|T.ax(u?RIGHT:BACK)]:()=>st.post;T.ground(9,8,1,[DIRT,0]);const A=st.crops[r()*st.crops.length|0],B_=st.crops[r()*st.crops.length|0];
    for(let v=0;v<8;v++)for(let u=0;u<9;u++){if(u===0||v===0||u===8||v===7){T.p(u,0,v,rim(v===0||v===7));continue}if(u===4){T.s(u,0,v,WATER);continue}T.s(u,0,v,FARMLAND,7);const c=u<4?A:B_;T.s(u,1,v,c,c===BEETROOTS?r()*4|0:Math.min(7,r()*10|0))}
    T.s(4,0,0,COMPOSTER);T.s(4,0,0,rim(1)[0],rim(1)[1]);T.s(8,1,0,COMPOSTER,r()*7|0);T.work(8,1,0,1);for(const[u,v]of[[0,0],[8,7]]){T.s(u,1,v,FENCE,st.fence);T.torch(u,2,v,-1)}if(r()<.4){T.s(0,1,7,FENCE,st.fence);T.s(0,2,7,HAY);T.s(0,3,7,PUMPKIN,1+F2D[T.d[FRONT]])}}},
  pen:{w:9,d:8,make(T){const{st,r,P}=T;T.ground(9,8,1,[DIRT,0]);T.fill(0,0,0,8,0,7,[st.top,0]);for(let v=0;v<8;v++)for(let u=0;u<9;u++)if(u===0||v===0||u===8||v===7)T.s(u,1,v,FENCE,st.fence);T.s(4,1,0,GATE,T.d[FRONT]|st.fence<<3);T.s(7,1,6,HAY);T.s(6,1,6,HAY);T.s(7,2,6,HAY);T.s(1,1,6,CAULDRON,3);for(const[u,v]of[[0,0],[8,0]])T.torch(u,2,v,-1);
    const k=st.beasts[r()*st.beasts.length|0],n=2+(r()*3|0);for(let i=0;i<n;i++)P.wild.push({k,p:[T.X(2+i,3)+.5,T.y0+1,T.Z(2+i,3)+.5],pen:1,age:i===3?-20000:0})}},
  hay:{w:3,d:3,small:1,make(T){T.ground(3,3,0,[DIRT,0]);T.fill(0,0,0,2,0,2,[T.st.top,0]);T.s(0,1,1,HAY);T.s(1,1,1,HAY);T.s(1,1,0,HAY,T.d[0]<2?1:2);T.s(1,2,1,HAY);if(T.r()<.5)T.s(2,1,2,PUMPKIN)}},
  stall:{w:5,d:4,small:1,make(T){const{st,r}=T,c=st.cols[r()*3|0];T.ground(5,4,0,[DIRT,0]);T.fill(0,0,0,4,0,3,st.road);for(const[u,v]of[[0,0],[4,0],[0,3],[4,3]])for(let y=1;y<4;y++)T.s(u,y,v,FENCE,st.fence);for(let v=0;v<4;v++)for(let u=0;u<5;u++)T.s(u,4,v,WOOL,u&1?0:c);for(let u=1;u<4;u++)T.slab(u,1,1,[SLAB_P,st.w],1);T.s(1,2,1,POT,2);T.s(3,1,3,BARREL,2);T.s(1,1,3,PUMPKIN);T.s(2,3,2,LANTERN,1)}},
  garden:{w:5,d:5,small:1,make(T){const{st,r}=T;T.ground(5,5,0,[DIRT,0]);T.fill(0,0,0,4,0,4,[st.top,0]);T.fill(2,0,0,2,0,4,st.road);for(let v=0;v<5;v++)for(const u of[0,1,3,4]){if(st.top===GRASS||st.top===SNOWGRASS){if(r()<.75){const f=r()*12|0;T.s(u,1,v,f>9?f===10?FLOWER_Y:FLOWER_R:FLOWERS,f>9?0:f)}}else if(r()<.2)T.s(u,1,v,DEADBUSH)}T.stair(2,1,4,BACK,[STAIRS_W,st.w])}}};
// ---------- A village: a square with a well and a bell, roads that follow the ground, houses along the roads ----------
function village(cx,cz,r){
  const S=88,N=S*2+1;let best=null;
  for(let k=0;k<9;k++){const x=cx*16+8+(k%3-1)*18,z=cz*16+8+((k/3|0)-1)*18,st=STYLE[BIO[biome2(x,z)].k];if(!st)continue;let lo=255,hi=0,bad=0;for(let c=-24;c<=24;c+=8)for(let a=-24;a<=24;a+=8){const h=height2(x+a,z+c);if(h<=SEA)bad++;if(STYLE[BIO[biome2(x+a,z+c)].k]!==st)bad+=.5;if(ravine(x+a,z+c)>0)bad+=2;lo=Math.min(lo,h);hi=Math.max(hi,h)}const q=hi-lo+bad*1.5;if(!best||q<best.q)best={x,z,q,st,k:BIO[biome2(x,z)].k}}
  if(!best||best.q>13)return null;const{x:X0,z:Z0,st}=best,P=newPlan('village',X0,Z0),occ=new Uint8Array(N*N),at=(x,z)=>(z-Z0+S)*N+x-X0+S,inn=(x,z,m=6)=>Math.abs(x-X0)<S-m&&Math.abs(z-Z0)<S-m;P.st=st;P.occ={a:occ,N,S};
  const lone=P.lone=r()<.03; // now and then nobody but the undead lives there
  // the square
  const hs=[];for(let c=-5;c<=5;c++)for(let a=-5;a<=5;a++)hs.push(height2(X0+a,Z0+c));hs.sort((a,b)=>a-b);const y0=Math.max(SEA+1,hs[60]);if(hs[120]-hs[0]>7)return null;P.y=y0;
  const lay=(x,z,y,a,deep=st.top===SAND?[SANDSTONE,0]:[DIRT,0])=>{const h=height2(x,z);for(let q=y+1;q<=Math.max(h+2,y+2);q++)op(P,x,q,z,AIR);op(P,x,y,z,a[0],a[1]);for(let q=y-1;q>h||q===y-1;q--)op(P,x,q,z,deep[0],deep[1])};
  for(let c=-5;c<=5;c++)for(let a=-5;a<=5;a++){const e=Math.max(Math.abs(a),Math.abs(c));if(e===5&&Math.abs(a)===5&&Math.abs(c)===5)continue;lay(X0+a,Z0+c,y0,e===2||(a+c&1)&&r()<.12?st.base:st.road,e>3?st.base:undefined);occ[at(X0+a,Z0+c)]=1}
  for(let c=-1;c<=1;c++)for(let a=-1;a<=1;a++){const x=X0+a,z=Z0+c;for(let q=y0-3;q<=y0;q++)op(P,x,q,z,...(a||c?st.base:q<y0-2?st.base:[WATER,0]));if(a||c)op(P,x,y0+1,z,...st.base);if(a&&c)for(const q of[2,3])op(P,x,y0+q,z,FENCE,st.fence);op(P,x,y0+4,z,...(a||c?[SLAB_P,st.w<<2]:[PLANKS,st.w]))}
  const bx=X0+3,bz=Z0-3;op(P,bx,y0+1,bz,...st.stone);op(P,bx,y0+2,bz,BELL,2);P.bell=[bx,y0+2,bz];
  for(const[a,c]of[[-4,-4],[4,4],[-4,4]]){op(P,X0+a,y0+1,Z0+c,FENCE,st.fence);op(P,X0+a,y0+2,Z0+c,FENCE,st.fence);op(P,X0+a,y0+3,Z0+c,st.lamp,0)}
  for(const[a,c,f]of[[-3,0,1],[0,3,2]])op(P,X0+a,y0+1,Z0+c,STAIRS_W,f|st.w<<3);
  // roads: three wide, never steeper than one step at a time
  const roads=[],road=(x,z,d,len,y,gen)=>{const[dx,dz]=F4[d],p=[];let wet=0;for(let i=0;i<len;i++){const X=x+dx*i,Z=z+dz*i;if(!inn(X,Z,14))break;let hit=false;const g=[];for(let s=-1;s<=1;s++){const a=X+dz*s,c=Z+dx*s;if(occ[at(a,c)])hit=true;g.push(height2(a,c))}if(hit)break;g.sort((a,b)=>a-b);let h=g[1],w=false;if(h<SEA+1){w=h<SEA;h=SEA+1;if(w&&++wet>12)break}else if(!w)wet=0;const last=i?p[i-1].y:y,q=clamp(h,last-1,last+1);if(Math.abs(q-h)>3)break;p.push({x:X,z:Z,y:q,w})}
    while(p.length&&p[p.length-1].w)p.pop();if(p.length<9)return null;
    for(let i=0;i<p.length;i++){const c=p[i],up=(i?p[i-1].y:y)<c.y,dn=i+1<p.length&&p[i+1].y<c.y,a=up===dn?null:up?d:OP4[d];for(let s=-1;s<=1;s++){const X=c.x+dz*s,Z=c.z+dx*s;occ[at(X,Z)]=1;
        if(c.w){for(let q=c.y+1;q<=c.y+2;q++)op(P,X,q,Z,AIR);op(P,X,c.y,Z,PLANKS,st.w);if(s&&i%4===0)for(let q=c.y-1;q>height2(X,Z);q--)op(P,X,q,Z,...st.post)}
        else if(a!==null)lay(X,Z,c.y,[st.step[0],a|st.step[1]<<3]);else if(s&&r()<.1&&height2(X,Z)===c.y)continue;else lay(X,Z,c.y,st.road)}
      for(const s of[-2,2]){const X=c.x+dz*s,Z=c.z+dx*s;if(c.w)op(P,X,c.y+1,Z,FENCE,st.fence),op(P,X,c.y,Z,PLANKS,st.w);if(!occ[at(X,Z)])occ[at(X,Z)]=3}}
    const R={d,p,gen};roads.push(R);return R};
  const dirs=[0,1,2,3];for(const d of dirs){const[dx,dz]=F4[d],R=road(X0+dx*6,Z0+dz*6,d,26+(r()*34|0),y0,0);if(!R)continue;const L=R.p.length;
    for(const t of[.45,.95]){const i=Math.min(L-2,fl(L*t)+(r()*3|0));if(L<16||r()<.25)continue;const e=r()<.5?CW4[d]:CCW4[d],c=R.p[i];for(const q of t>.9?[e,OP4[e]]:[e])if(r()<.75)road(c.x+F4[q][0]*2,c.z+F4[q][1]*2,q,16+(r()*22|0),c.y,1)}}
  if(!roads.length)return null;
  // houses: the most needed first, then a mix; each takes the first place along a road where it fits
  const jobs=Object.keys(SHOPS).map(Number);for(let i=jobs.length-1;i>0;i--){const j=r()*(i+1)|0;[jobs[i],jobs[j]]=[jobs[j],jobs[i]]}
  const want=[HOMES.hut,LOTS.farm,HOMES.pair],pick=[HOMES.hut,HOMES.pair,HOMES.family,HOMES.tower,LOTS.pen,LOTS.farm],nj=5+(r()*5|0);for(let i=0;i<nj;i++){want.push(SHOPS[jobs[i]]);if(i&1)want.push(pick[r()*6|0]);if(i===3)want.push(LOTS.farm,LOTS.pen)}for(let i=0;i<8;i++)want.push(pick[r()*6|0]);
  const small=[LOTS.hay,LOTS.stall,LOTS.garden];
  const fits=(R,i,s,K)=>{const{w,d}=K,e=s>0?CW4[R.d]:CCW4[R.d],f=OP4[e],Rr=CCW4[f],same=Rr===R.d,[ex,ez]=F4[e],[dx,dz]=F4[R.d];if(i+w>=R.p.length+2)return null;
    const j=same?i:i+w-1,b0=R.p[Math.min(j,R.p.length-1)],o=K.small?2:3,ox=b0.x+(j-Math.min(j,R.p.length-1))*dx+ex*o,oz=b0.z+(j-Math.min(j,R.p.length-1))*dz+ez*o,door=K.door??K.w>>1,mid=R.p[Math.min(R.p.length-1,same?i+door:i+w-1-door)];if(mid.w)return null;
    let lo=255,hi=0,sum=0,n=0;const ux=F4[Rr][0],uz=F4[Rr][1];for(let v=-1;v<=d;v++)for(let u=-1;u<=w;u++){const x=ox+ux*u+ex*v,z=oz+uz*u+ez*v;if(!inn(x,z,3))return null;const q=occ[at(x,z)];if(q&&!(v===-1&&q!==2)&&!(q===3&&K.small&&GEN>5))return null;if(v<0||u<0||v>=d||u>=w)continue;const h=height2(x,z);if(h<SEA)return null;lo=Math.min(lo,h);hi=Math.max(hi,h);sum+=h;n++}
    if(hi-lo>5)return null;const y=clamp(Math.round(sum/n),mid.y,mid.y+1);if(hi-y>5||y-lo>5)return null;return{ry:mid.y,du:door,ox,oz,f,y,w,d,e,ux,uz,ex,ez}};
  const put=(K,q)=>{const{ox,oz,f,y,w,d,ux,uz,ex,ez}=q,T=plot(P,ox,y,oz,f,st,r);K.make(T);for(let v=0;v<d;v++)for(let u=0;u<w;u++)occ[at(ox+ux*u+ex*v,oz+uz*u+ez*v)]=2;for(let v=-1;v<=d;v++)for(let u=-1;u<=w;u++){const k=at(ox+ux*u+ex*v,oz+uz*u+ez*v);if(!occ[k])occ[k]=3}return T};
  const homes=[];let left=want.length;const lots=[];for(let g=0;g<2;g++)for(const R of roads)if(R.gen===g)for(const s of[1,-1])lots.push({R,s,i:g?1:0});
  for(let turn=0;turn<60&&want.length;turn++){let any=false;for(const L of lots){if(!want.length)break;if(L.i>=L.R.p.length)continue;any=true;
      let ok=false;for(let t=0;t<Math.min(4,want.length)&&!ok;t++){const K=want[t],q=fits(L.R,L.i,L.s,K);if(!q)continue;want.splice(t,1);const T=put(K,q);ok=true;
        // from the door to the road
        if(!K.small){const{du,ry}=q,x=T.X(du,-1),z=T.Z(du,-1);
          if(q.y>ry)lay(x,z,q.y,[st.step[0],q.e|st.step[1]<<3]);else lay(x,z,q.y,st.road);occ[at(x,z)]=4;homes.push({K,T,q})}
        L.i+=K.w+1+(r()*2|0)}
      if(!ok)L.i+=2}if(!any)break}
  // small things where a gap is left (from the sixth generator on: before, the free strip beside the road kept them all away), lamps along the roads
  for(const L of lots)for(let i=2;i<L.R.p.length-3;i+=3){if(r()<.55)continue;const K=small[r()*3|0],q=fits(L.R,i,L.s,K);if(q&&q.y===q.ry)put(K,q)}
  for(const R of roads){const[dx,dz]=F4[R.d];for(let i=5,s=2;i<R.p.length;i+=9,s=-s){const c=R.p[i],x=c.x+dz*s,z=c.z+dx*s,h=height2(x,z);if(c.w||occ[at(x,z)]!==3||Math.abs(h-c.y)>1||h<SEA)continue;for(let q=1;q<=3;q++)op(P,x,h+q,z,q<3?FENCE:st.lamp,q<3?st.fence:0);occ[at(x,z)]=4}}
  if(P.beds.length<3)return null;
  // who lives here: every workshop has its owner, the fields are worked from the homes, the others have no trade yet
  const own=new Set(),used=new Set();for(const w of P.works)if(w.own>=0){own.add(w.own);P.folk.push({job:w.job,home:P.beds[w.own],work:w.p})}
  for(const w of P.works)if(w.own<0){let b=-1,bd=1e9;P.beds.forEach((q,i)=>{if(own.has(i))return;const d=Math.hypot(q[0]-w.p[0],q[2]-w.p[2]);if(d<bd){bd=d;b=i}});if(b<0)break;own.add(b);P.folk.push({job:w.job,home:P.beds[b],work:w.p})}
  P.beds.forEach((q,i)=>{if(own.has(i))return;if(r()<.2)return;P.folk.push({job:r()<.12?14:0,home:q,work:null,baby:r()<.18})});
  if(!lone){P.wild.push({k:'golem',p:[X0-2.5,y0+1,Z0+3.5]});for(let i=0;i<Math.min(4,P.beds.length>>2);i++)P.wild.push({k:'cat',p:[X0+(i-1)*1.5+.5,y0+1,Z0-3.5]})}
  P.n={houses:homes.length,roads:roads.length,left:want.length,of:left};return seal(P)}
// done: the lists become compact, people and beasts are sorted by chunk
function seal(P){for(const[k,L]of P.c)P.c.set(k,Int32Array.from(L));P.live=new Map();const put=(p,o)=>{const k=ckey(fl(p[0])>>4,fl(p[2])>>4);(P.live.get(k)||P.live.set(k,[]).get(k)).push(o)};for(const f of P.folk)put(f.home,{folk:f});for(const w of P.wild)put(w.p,{wild:w});return P}
// ---------- Which building stands where ----------
// one try in every square of sp chunks, at least sep chunks apart; R = how many chunks a plan can reach from its middle
const STRUCT={village:{n:'마을',sp:22,sep:8,salt:101,R:6,make:village}};
const candOf=(S,rx,rz)=>{const n=S.sp-S.sep;return[rx*S.sp+fl(ih(rx,rz,S.salt,seed)*n),rz*S.sp+fl(ih(rx,rz,S.salt+1,seed)*n)]};
function planOf(k,rx,rz){const id=k+rx+','+rz;let p=PLANS.get(id);if(p===undefined){const S=STRUCT[k],[cx,cz]=candOf(S,rx,rz),R=S.R;p=cx<R||cz<R||cx>=NC-R||cz>=NC-R?null:S.make(cx,cz,rng(ih(cx,cz,S.salt+2,seed)*4294967295));PLANS.set(id,p)}return p}
// the nearest one of a kind
function findPlan(k,x,z){const S=STRUCT[k],n=Math.ceil(NC/S.sp),L=[];for(let c=0;c<n;c++)for(let a=0;a<n;a++){const[X,Z]=candOf(S,a,c);L.push([Math.hypot(X*16+8-x,Z*16+8-z),a,c])}L.sort((a,b)=>a[0]-b[0]);for(const[,a,c]of L){const p=planOf(k,a,c);if(p)return p}return null}
const plansNear=(cx,cz)=>plansNearOf(null,cx,cz);
function plansNearOf(only,cx,cz){const L=[];if(GEN<4)return L;for(const k in STRUCT){if(only&&k!==only)continue;const S=STRUCT[k],R=S.R;for(let rz=fl((cz-R)/S.sp);rz<=fl((cz+R)/S.sp);rz++)for(let rx=fl((cx-R)/S.sp);rx<=fl((cx+R)/S.sp);rx++){if(rx<0||rz<0)continue;const[x,z]=candOf(S,rx,rz);if(Math.abs(x-cx)>R||Math.abs(z-cz)>R)continue;const p=planOf(k,rx,rz);if(p)L.push(p)}}return L}
// trees keep away from houses and roads
function treeFree(P,x,z,ty){const o=P.occ;if(!o)return P.k==='mine'||P.k==='wreck'||P.k==='ruin'||Math.max(Math.abs(x-P.x),Math.abs(z-P.z))>(P.k==='tomb'?14:9);const R=ty===15||ty===20||ty===3||ty===4?5:3,X=x-P.x+o.S,Z=z-P.z+o.S;if(X<-R||Z<-R||X>=o.N+R||Z>=o.N+R)return true;for(let c=Math.max(0,Z-R);c<=Math.min(o.N-1,Z+R);c++)for(let a=Math.max(0,X-R);a<=Math.min(o.N-1,X+R);a++){const v=o.a[c*o.N+a];if(v===2||v&&Math.abs(a-X)<3&&Math.abs(c-Z)<3)return false}return true}
function structs(cx,cz,b,w,R){const k=ckey(cx,cz);for(const P of plansNear(cx,cz)){const L=P.c.get(k);if(!L)continue;const cold=P.st===STYLE.snowy,seen_=cold?new Uint8Array(256):null;
    for(let j=0;j<L.length;j+=2){const i=L[j],v=L[j+1],q=v>>17,o=b[i];if(q){const s=SOLID[o]===1&&!PLANT[o];if(q===1?s:q===2?!s:o!==AIR)continue}b[i]=v&511;w[i]=v>>9&255;for(let u=i+256;b[u]===BAMBOO;u+=256)b[u]=AIR;if((v&511)&&(i>>8)>R.maxY)R.maxY=i>>8;if(cold)seen_[i&255]=1;if(MACH[v&511])(R.mw||(R.mw=new Set())).add(i)}
    // nothing that grew there before stays hanging
    for(let j=0;j<L.length;j+=2){const i=L[j];if(b[i]!==AIR)continue;const u=b[i+256];if(PLANT[u]||u===SNOWLAYER)b[i+256]=AIR;for(const d of[256,-256,i&15?-1:0,(i&15)<15?1:0,i&240?-16:0,(i&240)<240?16:0])if(d&&b[i+d]===AMCLUST)b[i+d]=AIR}
    // snow lies on what is flat and closed
    if(cold)for(let c=0;c<256;c++)if(seen_[c]){let y=R.maxY;while(y>1&&b[y<<8|c]===AIR)y--;const q=b[y<<8|c];if(OPQ[q]&&FULLC[q]&&y+1<H&&ih(cx*16+(c&15),41,cz*16+(c>>4),seed)<.8&&q!==ICE&&q!==PACKED_ICE&&q!==STONEV){b[(y+1)<<8|c]=SNOWLAYER;w[(y+1)<<8|c]=0;if(y+1>R.maxY)R.maxY=y+1}}}}
