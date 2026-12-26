// ---------- Older buildings: mines, temples, ice houses, huts, wrecks, ruins under the sea ----------
const PLAIN={top:STONE,base:[COBBLE,0],w:2,fence:2,door:2,post:[LOG,2],floor:[PLANKS,2]};
const biAt=(x,z)=>BIO[biome2(x,z)].k,clearOf=(x,z)=>!plansNearOf('village',x>>4,z>>4).some(P=>Math.hypot(P.x-x,P.z-z)<110);
// how even the land is around a place: lowest and highest ground
function evenness(x,z,R){let lo=255,hi=0;for(let c=-R;c<=R;c+=3)for(let a=-R;a<=R;a+=3){const h=height2(x+a,z+c);lo=Math.min(lo,h);hi=Math.max(hi,h)}return[lo,hi]}
// the best of some places near the middle of a chunk
function spot(cx,cz,r,want,R,max,wet){for(let k=0;k<12;k++){const x=cx*16+8+(k?ri2(r,49)-24:0),z=cz*16+8+(k?ri2(r,49)-24:0);if(!want.includes(biAt(x,z)))continue;const[lo,hi]=evenness(x,z,R);if(hi-lo>max||!wet&&lo<=SEA||wet&&hi>SEA-wet)continue;if(!wet&&!groundOk(x,z))continue;return[x,lo,z,hi]}return null}
const ri2=(r,n)=>r()*n|0;
// ---- an old mine: galleries held by timber, rails half gone, webs, a nest of cave spiders now and then
function mineAt(cx,cz,r){if(r()>.62)return null;const X0=cx*16+8,Z0=cz*16+8,y0=17+ri2(r,16);const P=newPlan('mine',X0,Z0),S=74;const deep=(x,z)=>height2(x,z);if(deep(X0,Z0)<y0+16)return null;
  // galleries cross: first all is dug, then the timber and the rest is set where ground is left
  const late=[],dug=new Set(),laid=new Set(),pick=(x,y,z,b,m=0,q=3)=>late.push([x,y,z,b,m,q]),dig=(x,y,z)=>{const k=gk(x,y,z);dug.add(k);laid.delete(k);op(P,x,y,z,AIR,0,2)},lay=(x,y,z)=>{laid.add(gk(x,y,z));op(P,x,y,z,...plank,1)},used=new Set(),plank=[PLANKS,r()<.75?0:2],fc=plank[1];let halls=0,nests=0,chests=0;
  const ok=(x,y,z)=>Math.abs(x-X0)<S&&Math.abs(z-Z0)<S&&y>6&&deep(x,z)>y+9;
  // the room where it began
  for(let c=-4;c<=4;c++)for(let a=-4;a<=4;a++)for(let y=0;y<5;y++)if(Math.max(Math.abs(a),Math.abs(c))+y*.6<5.4)dig(X0+a,y0+y,Z0+c);for(let c=-4;c<=4;c++)for(let a=-4;a<=4;a++)op(P,X0+a,y0-1,Z0+c,DIRT,0,2);
  const hall=(x,y,z,d,len,gen)=>{if(halls>46||gen>7)return;const[dx,dz]=F4[d],cells=[];const slope=gen>0&&r()<.22?(r()<.5?1:-1):0;let Y=y;for(let i=0;i<len;i++){const X=x+dx*i,Z=z+dz*i;if(slope&&i>1&&i<7)Y+=slope;if(!ok(X,Y,Z))break;if(i>2&&used.has((X>>1)+','+(Y>>2)+','+(Z>>1)))break;cells.push([X,Y,Z])}
    if(cells.length<5)return;halls++;for(const[X,Yy,Z]of cells)used.add((X>>1)+','+(Yy>>2)+','+(Z>>1));const nest=!slope&&!nests&&gen>1&&cells.length>10&&r()<.35;if(nest)nests++;const rails=!slope&&r()<.4,webs=nest?.55:.06;
    cells.forEach(([X,Yy,Z],i)=>{const ex=slope&&i?1:0;for(let s=-1;s<=1;s++){const a=X+dz*s,c=Z+dx*s;for(let q=0;q<3+ex;q++)dig(a,Yy+q,c);lay(a,Yy-1,c)}
      if(!slope&&i%5===2){for(const s of[-1,1]){const a=X+dz*s,c=Z+dx*s;pick(a,Yy,c,FENCE,fc);pick(a,Yy+1,c,FENCE,fc)}const whole=r()<.9;for(let s=-1;s<=1;s++)if(whole||s)pick(X+dz*s,Yy+2,Z+dx*s,...plank);if(whole&&r()<.12)pick(X+dx,Yy+2,Z+dz,TORCH,HELDBY[OP4[d]])}
      else if(!slope){if(rails&&r()<.7)pick(X,Yy,Z,RAIL,d<2?1:0);for(const s of[-1,1])if(r()<webs)pick(X+dz*s,Yy+2-(r()<.3?1:0),Z+dx*s,COBWEB);
        if(!nest&&i>2&&i%5!==1&&i%5!==3&&r()<.028&&chests<9){const s=r()<.5?1:-1,a=X+dz*s,c=Z+dx*s,k=r()<.5?d:OP4[d];chests++;pick(a,Yy,c,CHEST,F2D[k]|32)}}});
    if(nest){const[X,Yy,Z]=cells[cells.length>>1];pick(X,Yy,Z,SPAWNER,SPAWNK.indexOf('cavespider'),0);for(let i=0;i<34;i++)pick(X+ri2(r,7)-3,Yy+ri2(r,3),Z+ri2(r,7)-3,COBWEB)}
    const[ex,ey,ez]=cells[cells.length-1],n=1+ri2(r,3),D=[d,CW4[d],CCW4[d]];if(r()<.35)for(let c=-2;c<=2;c++)for(let a=-2;a<=2;a++)for(let q=0;q<4;q++)dig(ex+a,ey+q,ez+c),q||lay(ex+a,ey-1,ez+c);
    for(let i=0;i<n;i++){const q=D.splice(ri2(r,D.length),1)[0];hall(ex+F4[q][0]*2,ey,ez+F4[q][1]*2,q,9+ri2(r,18),gen+1)}
    if(cells.length>12&&r()<.5){const c=cells[cells.length>>1],q=r()<.5?CW4[d]:CCW4[d];hall(c[0]+F4[q][0]*2,c[1],c[2]+F4[q][1]*2,q,9+ri2(r,16),gen+1)}};
  for(let d=0;d<4;d++)hall(X0+F4[d][0]*5,y0,Z0+F4[d][1]*5,d,14+ri2(r,14),0);if(halls<8)return null;
  const set=new Map();for(const[x,y,z,b,m,q]of late){const k=gk(x,y,z),u=gk(x,y-1,z);if(set.has(k)&&q||q&&(!dug.has(k)||laid.has(k)))continue;if((b===RAIL||b===CHEST||b===FENCE)&&dug.has(u)&&!laid.has(u)&&set.get(u)!==FENCE)continue;if(b===TORCH&&late.some(l=>l[3]===SPAWNER&&Math.abs(l[0]-x)+Math.abs(l[1]-y)+Math.abs(l[2]-z)<20))continue;if(b===TORCH&&set.get(gk(x+[0,-1,1,0,0][m],y,z+[0,0,0,-1,1][m]))!==PLANKS)continue;set.set(k,b);op(P,x,y,z,b,m,q);if(b===CHEST)P.loot.set(k,'mine')}
  P.y=y0;return seal(P)}
// ---- a stepped tomb in the desert; under its floor a shaft with four chests, and a plate one should not tread on
function tombAt(cx,cz,r){const q=spot(cx,cz,r,['desert'],11,6);if(!q||!clearOf(q[0],q[2]))return null;const[x,lo,z,hi]=q,P=newPlan('tomb',x,z),y0=Math.min(hi,lo+2),T=plot(P,x-10,y0,z-10,3,STYLE.desert,r),S=[SANDSTONE,0],C=[STONEV,8],E=[STONEV,9],O=[TERRA_D,1],Bl=[TERRA_D,11];
  // front to -z: u runs one way or the other, all is symmetric
  const at=(a,y,c,k)=>op(P,x+a,y0+y,z+c,...k),ring=(R,y,k)=>{for(let c=-R;c<=R;c++)for(let a=-R;a<=R;a++)if(Math.max(Math.abs(a),Math.abs(c))===R)at(a,y,c,k)};
  for(let c=-11;c<=11;c++)for(let a=-11;a<=11;a++){const g=height2(x+a,z+c),m=Math.max(Math.abs(a),Math.abs(c));if(m<=10){for(let y=y0-1;y>g-1;y--)op(P,x+a,y,z+c,...S);at(a,0,c,m<8&&(a+c&1)?C:S)}for(let y=y0+1;y<=g+1;y++)if(m<=10||y>y0)op(P,x+a,y,z+c,AIR)}
  for(let i=0;i<9;i++){const R=10-i;ring(R,i+1,i===4?O:S);if(i>5)for(let c=1-R;c<R;c++)for(let a=1-R;a<R;a++)at(a,i+1,c,S)}
  for(let y=1;y<=6;y++)for(let R=0;R<10-(y-1);R++)ring(R,y,[AIR,0]);
  // columns, a frieze, light from above
  for(const a of[-4,4])for(const c of[-4,4])for(let y=1;y<=6;y++)at(a,y,c,y===3?O:C);for(const[a,c]of F4)for(let i=1;i<4;i++)at(a*i,0,c*i,O);at(0,0,0,Bl);for(const[a,c]of[[1,1],[1,-1],[-1,1],[-1,-1]])at(a,0,c,O);
  // the way in
  for(let c=-10;c<=-4;c++)for(let a=-1;a<=1;a++)for(let y=1;y<=3;y++)at(a,y,c,[AIR,0]);for(const a of[-2,2]){for(let y=1;y<=4;y++)at(a,y,-10,E);at(a,5,-10,O)}for(let a=-1;a<=1;a++)at(a,4,-10,E);at(0,5,-10,Bl);
  // four slender stones at the corners
  for(const a of[-11,11])for(const c of[-11,11]){const g=height2(x+a,z+c);for(let y=g;y<=y0+5;y++)op(P,x+a,y,z+c,...(y===y0+4?O:C));op(P,x+a,y0+6,z+c,WALL,4)}
  // the shaft
  const d=13;for(let y=1;y<=d;y++)for(let c=-2;c<=2;c++)for(let a=-2;a<=2;a++)at(a,-y,c,y===d||Math.max(Math.abs(a),Math.abs(c))===2?(y>d-5&&y<d&&y===d-2?O:S):[AIR,0]);
  for(let y=d-3;y<d;y++)for(const[a,c]of F4)at(a*2,-y,c*2,[AIR,0]);for(let y=d-4;y<=d;y++)for(const[a,c]of F4){at(a*3,-y,c*3,S);for(const s of[-1,1])at(a*2+c*s,-y,c*2+a*s,C)}
  F4.forEach(([a,c],f)=>{at(a*2,-d+1,c*2,[CHEST,F2D[OP4[f]]|32]);P.loot.set(gk(x+a*2,y0-d+1,z+c*2),'tomb')});at(0,-d+1,0,[PLATE,0]);for(let c=-1;c<=1;c++)for(let a=-1;a<=1;a++){at(a,-d-1,c,[TNT,0]);at(a,-d-2,c,S)}
  P.y=y0;return seal(P)}
// ---- a mossy house in the jungle: a hall, a gallery, a cellar with a thread across the way and arrows behind it
function shrineAt(cx,cz,r){const q=spot(cx,cz,r,['jungle'],7,7);if(!q)return null;const[x,lo,z,hi]=q,f=ri2(r,4),P=newPlan('shrine',x,z),y0=Math.min(hi,lo+3),w=11,d=13,R=CCW4[f],o=[x-F4[R][0]*5+F4[f][0]*6,z-F4[R][1]*5+F4[f][1]*6],T=plot(P,o[0],y0,o[1],f,{...PLAIN,top:GRASS},r),M=()=>r()<.45?[MOSSY,0]:[COBBLE,0];
  P.occ=null;T.ground(w,d,1);const box=(u0,a,v0,u1,b,v1)=>{for(let y=a;y<=b;y++)for(let v=v0;v<=v1;v++)for(let u=u0;u<=u1;u++)T.p(u,y,v,M())};box(0,0,0,w-1,0,d-1);
  for(let y=1;y<=9;y++){const i=y>5?1:0;for(let v=i;v<d-i;v++)for(let u=i;u<w-i;u++){const e=u===i||v===i||u===w-1-i||v===d-1-i;T.p(u,y,v,y===5||y===9||e?M():[AIR,0])}}
  // battlements, windows, the door, stairs up on the left side
  for(let u=1;u<w-1;u+=2)for(const v of[1,d-2])T.p(u,10,v,M());for(let v=1;v<d-1;v+=2)for(const u of[1,w-2])T.p(u,10,v,M());for(const v of[4,8])for(const u of[0,w-1])T.s(u,3,v,AIR);for(const u of[3,5,7])for(const v of[1,d-2])T.s(u,7,v,AIR);
  for(let u=4;u<=6;u++)for(let y=1;y<=3;y++)T.s(u,y,0,AIR);for(let i=0;i<5;i++){T.stair(1,1+i,9-i,FRONT,[STAIRS_S,10]);for(let y=0;y<i;y++)T.p(1,1+y,9-i,M())}for(const v of[9,8,7,6])T.s(1,5,v,AIR);
  T.chest(8,6,10,FRONT,'jungle');for(const[u,v]of[[2,2],[8,2],[2,10]])T.s(u,8,v,COBWEB);
  // the cellar
  for(let y=-4;y<=-1;y++)for(let v=0;v<d;v++)for(let u=0;u<w;u++)T.p(u,y,v,M());T.fill(7,-3,2,9,-1,10,[AIR,0]);T.fill(2,-3,9,8,-1,10,[AIR,0]);T.fill(1,-3,2,3,-1,9,[AIR,0]);
  for(let i=0;i<4;i++){T.stair(8,-i,6-i,BACK,[STAIRS_S,2]);T.s(8,-i+1,6-i,AIR);if(i)T.s(8,0,6-i,AIR);for(let y=-3;y<-i;y++)T.p(8,y,6-i,M())}
  // the thread between two hooks and the box of arrows it wakes, both in the narrow way at the back
  const u=5;T.s(u,-3,9,TRIPW,4);T.s(u,-3,10,TRIPW,4);T.s(u,-3,8,HOOK,T.d[BACK]|4);T.s(u,-3,11,HOOK,T.d[FRONT]|4);T.p(u,-3,7,M());T.s(u,-3,12,COBBLE);
  T.s(u,-2,11,DISPENSER,F2D[T.d[FRONT]]|32);P.loot.set(gk(T.X(u,11),y0-2,T.Z(u,11)),'darts');
  T.s(1,-3,2,CHEST,F2D[T.d[BACK]]|32);P.loot.set(gk(T.X(1,2),y0-3,T.Z(1,2)),'jungle');T.torch(3,-2,2,FRONT);
  for(let i=0;i<40;i++){const a=ri2(r,4),h=1+ri2(r,8),k=ri2(r,11),[U,V,l]=[[k%w,-1,BACK],[k%w,d,FRONT],[-1,k%d,RIGHT],[w,k%d,LEFT]][a];if(h<9&&h!==5&&!(a>1&&h===3&&(V===4||V===8))&&!(a===0&&U>2&&U<8))T.s(U,h>4?4:h,V,VINE,1<<T.d[l],3)}
  P.hut=1;P.y=y0;return seal(P)}
// ---- a dome of snow; under the carpet of some a ladder leads down to someone who needs help
function domeAt(cx,cz,r){const q=spot(cx,cz,r,['snowy','staiga'],5,3);if(!q||!clearOf(q[0],q[2]))return null;const[x,,z]=q,y0=q[1],f=ri2(r,4),P=newPlan('dome',x,z),R=CCW4[f],T=plot(P,x-F4[R][0]*4+F4[f][0]*4,y0,z-F4[R][1]*4+F4[f][1]*4,f,{...STYLE.snowy},r),S=[SNOWBLOCK,0];
  T.ground(9,9,1,S);for(let v=0;v<9;v++)for(let u=0;u<9;u++){const d=Math.hypot(u-4,v-4);T.p(u,0,v,S);if(d>4.4)continue;for(let y=1;y<=4;y++){const k=Math.hypot(d,(y-.4)*1.12);T.p(u,y,v,k<3.5?[AIR,0]:k<4.6?S:[AIR,0])}}
  for(let v=-1;v<=1;v++){for(let y=1;y<=2;y++){T.s(4,y,v,AIR);T.p(3,y,v,S);T.p(5,y,v,S)}for(let u=3;u<=5;u++)T.p(u,3,v,S);T.p(4,0,v,S)}T.s(7,2,4,ICE);T.s(1,2,4,ICE);
  T.bed(6,1,5,BACK,14);T.face(2,1,3,RIGHT,FURNACE);T.s(2,1,5,TABLE);for(const[u,v]of[[3,3],[4,3],[5,3],[3,4],[4,4],[5,4],[3,5],[4,5],[5,5]])T.s(u,1,v,CARPET,(u+v)&1?0:8);T.s(3,1,6,REDTORCH,0);P.beds.length=0;
  if(r()<.5){const d=11+ri2(r,8);if(y0-d>14){T.s(4,0,5,TRAPDOOR,T.d[BACK]|8|2<<4);for(let y=1;y<=d;y++){for(let v=4;v<=6;v++)for(let u=3;u<=5;u++)if(y<d-3)T.p(u,-y,v,[STONEBRICK,0]);T.ladder(4,-y,5,BACK);T.p(4,-y,6,[STONEBRICK,0])}
      const b=-d-1,B1=()=>r()<.3?[STONEV,r()<.5?4:5]:[STONEBRICK,0];for(let y=0;y<=4;y++)for(let v=1;v<=8;v++)for(let u=0;u<=8;u++){const e=!y||y===4||u===0||u===8||v===1||v===8;if(u===4&&v===5&&y===4)continue;if(u===4&&v===6&&y)continue;T.p(u,b+y,v,e?B1():[AIR,0])}T.p(4,b+4,6,[STONEBRICK,0]);for(let y=1;y<4;y++){T.p(4,b+y,6,B1());T.ladder(4,b+y,5,BACK)}T.ladder(4,b+4,5,BACK);
      // two cells
      for(const u of[1,7]){for(let y=1;y<4;y++){T.p(u===1?2:6,b+y,6,B1());T.p(u===1?2:6,b+y,7,B1())}T.s(u,b+3,6,STONEBRICK);T.s(u,b+1,6,IRONBARS);T.s(u,b+2,6,IRONBARS)}
      T.s(1,b+1,3,BREWER);T.s(1,b+1,4,CAULDRON,2);T.chest(7,b+1,3,LEFT,'cure');T.s(7,b+1,4,STAIRS_W,T.d[RIGHT]|2<<3);T.torch(3,b+3,2,FRONT);T.torch(5,b+3,2,FRONT);T.s(7,b+2,2,POT,6);T.p(7,b+1,2,B1());T.s(1,b+3,2,COBWEB);
      P.wild.push({k:'villager',p:[T.X(1,7)+.5,y0+b+1,T.Z(1,7)+.5],o:{job:6}},{k:'zvillager',p:[T.X(7,7)+.5,y0+b+1,T.Z(7,7)+.5],o:{job:6}})}}
  P.y=y0;return seal(P)}
// ---- a hut on stilts in the swamp
function hutAt(cx,cz,r){let q=null;for(let k=0;k<14&&!q;k++){const x=cx*16+8+(k?ri2(r,49)-24:0),z=cz*16+8+(k?ri2(r,49)-24:0);if(biAt(x,z)==='swamp'&&Math.abs(height2(x,z)-SEA)<=3&&biAt(x+5,z+5)==='swamp'&&biAt(x-5,z-5)==='swamp')q=[x,z]}if(!q)return null;
  const[x,z]=q,f=ri2(r,4),P=newPlan('hut',x,z),y0=SEA+3,R=CCW4[f],T=plot(P,x-F4[R][0]*3+F4[f][0]*4,y0,z-F4[R][1]*3+F4[f][1]*4,f,{...PLAIN},r),L=[LOG,2],W2=[PLANKS,2];
  for(let v=0;v<9;v++)for(let u=0;u<7;u++){const g=T.h(u,v);for(let y=Math.max(g,SEA)+1;y<y0;y++)op(P,T.X(u,v),y,T.Z(u,v),AIR);for(let y=1;y<6;y++)T.s(u,y,v,AIR);T.p(u,0,v,W2)}
  for(const[u,v]of[[1,2],[5,2],[1,7],[5,7]]){for(let y=y0-1;y>=T.h(u,v);y--)op(P,T.X(u,v),y,T.Z(u,v),...L);for(let y=1;y<4;y++)T.p(u,y,v,L)}
  for(let v=2;v<=7;v++)for(let u=1;u<=5;u++){const c=(u===1||u===5)&&(v===2||v===7),e=u===1||u===5||v===2||v===7;if(e&&!c)for(let y=1;y<4;y++)T.p(u,y,v,W2)}
  T.s(3,1,2,AIR);T.s(3,2,2,AIR);T.s(1,2,4,AIR);T.s(5,2,5,AIR);T.s(3,2,7,AIR);for(let k=0;k<3;k++)for(let u=0;u<7;u++){T.stair(u,4+k,1+k,BACK,[STAIRS_W,2]);T.stair(u,4+k,8-k,FRONT,[STAIRS_W,2])}for(const u of[1,5]){T.p(u,4,3,W2);T.fill(u,4,2,u,4,7,W2);T.fill(u,5,3,u,5,6,W2);T.fill(u,6,4,u,6,5,W2)}for(let u=0;u<7;u++){T.slab(u,7,4,[SLAB_P,2]);T.slab(u,7,5,[SLAB_P,2])}
  for(let u=1;u<=5;u+=4)T.s(u,1,0,FENCE,2);T.s(2,1,0,FENCE,2);T.s(4,1,0,FENCE,2);for(const u of[0,6])T.s(u,1,0,FENCE,2);T.s(3,-1,-1,LADDER,HELDBY[T.d[BACK]]);for(let y=y0-1;y>Math.max(SEA-1,T.h(3,-1));y--){op(P,T.X(3,-1),y,T.Z(3,-1),LADDER,HELDBY[T.d[BACK]]);op(P,T.X(3,0),y,T.Z(3,0),...W2)}T.s(3,0,-1,LADDER,HELDBY[T.d[BACK]]);op(P,T.X(3,0),y0-1,T.Z(3,0),...W2);
  T.s(4,1,6,CAULDRON,1+ri2(r,3));T.s(2,1,6,TABLE);T.s(2,1,3,POT,11);T.s(2,3,6,COBWEB);T.s(4,1,3,CANDLE,1|15<<3);P.wild.push({k:'witch',p:[T.X(3,4)+.5,y0+1,T.Z(3,4)+.5]},{k:'cat',p:[T.X(3,5)+.5,y0+1,T.Z(3,5)+.5],o:{col:0}});P.hut=1;P.y=y0;return seal(P)}
// ---- a ship that did not arrive
function wreckAt(cx,cz,r){const shore=r()<.2,q=spot(cx,cz,r,shore?['beach']:['ocean','focean'],7,shore?4:6,shore?0:9);if(!q)return null;const[x,lo,z]=q,f=ri2(r,4),P=newPlan('wreck',x,z),y0=lo-1,n=20+ri2(r,5),w=[0,2,5,1][ri2(r,4)],R=CCW4[f],T=plot(P,x-F4[R][0]*4+F4[f][0]*(n>>1),y0,z-F4[R][1]*4+F4[f][1]*(n>>1),f,{...PLAIN},r),pl_=[PLANKS,w],air=y=>y0+y<=SEA&&!shore?[WATER,0]:[AIR,0];
  const half=v=>v<5?1.2+v*.62:v>n-3?3.4:4,part_=1-(r()<.45?.42+r()*.2:0),gone_=(u,v,y)=>v>n*part_+(u*7+y*3)%3||ih(x+u*3+y,y,z+v,seed+61)<.05+y*.018;
  for(let v=0;v<n;v++){const h=half(v),up=v<4?2:v>n-7?3:0;for(let u=0;u<9;u++){const a=Math.abs(u-4),k=(y,b)=>{if(!gone_(u,v,y))T.p(u,y,v,b)};if(a<h-1.2)k(0,a<.5?[LOG,w|T.ax(BACK)]:pl_);if(a<=h&&a>h-1.4){for(let y=1;y<=4+up;y++)k(y,y===4?[LOG,w|T.ax(BACK)]:pl_)}else if(a<h){for(let y=1;y<=8;y++)T.p(u,y,v,air(y));k(4,v>7&&v<12&&a<2?air(4):pl_);if(up===3)k(7,pl_)}}
    if(v===0||v===n-1)for(let u=0;u<9;u++)if(Math.abs(u-4)<=h)for(let y=1;y<=4+up;y++)if(!gone_(u,v,y)&&(v||Math.abs(u-4)<1.3))T.p(u,y,v,pl_)}
  if(part_===1||r()<.5)for(let y=1;y<=9+ri2(r,5);y++)T.p(4,y,9,[LOG,w]);if(part_===1){for(let u=1;u<8;u++)if(r()<.8)T.p(u,10,9,[LOG,w|T.ax(RIGHT)])}
  const ch=(u,y,v,l,t)=>{if(v>n*part_-2)return;T.p(u,y-1,v,pl_);T.chest(u,y,v,l,t)};ch(4,1,3,BACK,'supply');ch(3,5,n-3,FRONT,'treasure');ch(5,1,n-4,FRONT,'supply');P.y=y0;return seal(P)}
// ---- walls on the bottom of the sea, and those who drowned there
function ruinAt(cx,cz,r){const q=spot(cx,cz,r,['ocean','focean'],6,5,7);if(!q)return null;const[x0,,z0]=q,P=newPlan('ruin',x0,z0),warm=biAt(x0,z0)==='ocean'&&r()<.4,n=1+ri2(r,4),A=warm?[[SANDSTONE,0],[STONEV,8],[STONEV,9]]:[[STONEBRICK,0],[STONEV,4],[STONEV,5],[COBBLE,0]],box=[];
  for(let k=0;k<n;k++){const x=x0+(k?ri2(r,31)-15:0),z=z0+(k?ri2(r,31)-15:0),w=5+ri2(r,k?3:5),d=5+ri2(r,k?3:5),y=height2(x+(w>>1),z+(d>>1)),h=3+ri2(r,3);if(y>SEA-6)continue;const ds=ri2(r,w-2)+1;
    for(let c=0;c<d;c++)for(let a=0;a<w;a++){const g=height2(x+a,z+c),e=a===0||c===0||a===w-1||c===d-1,b=()=>A[ri2(r,A.length)];for(let q=g;q<=y;q++)op(P,x+a,q,z+c,...b());if(e){const m=Math.max(1,h-ri2(r,h));if(c===0&&a===ds)continue;for(let q=1;q<=m;q++)if(r()<.92)op(P,x+a,y+q,z+c,...b())}else{for(let q=y+1;q<=Math.min(SEA-1,y+h);q++)op(P,x+a,q,z+c,WATER);if(r()<.05)op(P,x+a,y+1,z+c,MAGMA)}}
    if(!k||r()<.3){const a=x+1+ri2(r,w-2),c=z+1+ri2(r,d-2);box.push([a,y+1,c,k?'ruin':'ruinb'])}P.wild.push({k:'drowned',p:[x+w/2,y+1,z+d/2]})}
  for(const[a,y,c,t]of box){op(P,a,y,c,CHEST,F2D[ri2(r,4)]|32);op(P,a,y+1,c,WATER);P.loot.set(gk(a,y,c),t)}
  P.y=height2(x0,z0);return P.c.size?seal(P):null}
Object.assign(STRUCT,{mine:{n:'폐광',sp:14,sep:4,salt:211,R:5,make:mineAt},tomb:{n:'사막 신전',sp:12,sep:4,salt:221,R:1,make:tombAt},shrine:{n:'정글 사원',sp:12,sep:4,salt:231,R:1,make:shrineAt},dome:{n:'얼음집',sp:12,sep:4,salt:241,R:1,make:domeAt},hut:{n:'마녀 오두막',sp:11,sep:3,salt:251,R:1,make:hutAt},wreck:{n:'난파선',sp:10,sep:3,salt:261,R:1,make:wreckAt},ruin:{n:'바다 유적',sp:9,sep:3,salt:271,R:2,make:ruinAt}});
for(const k of['tomb','shrine','dome','hut','wreck'])STRUCT[k].R=3;STRUCT.ruin.R=3;
// what lies in the chest at this place
const lootKind=(x,y,z)=>{for(const P of plansNear(x>>4,z>>4)){const t=P.loot.get(gk(x,y,z));if(t)return t}return null};
