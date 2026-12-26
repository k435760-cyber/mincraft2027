// ---------- Transforms: twelve numbers, applied to points in blocks (creatures use 1/16 block) ----------
const mId=()=>[1,0,0,0,0,1,0,0,0,0,1,0];
const mTr=(m,x,y,z)=>[m[0],m[1],m[2],m[0]*x+m[1]*y+m[2]*z+m[3],m[4],m[5],m[6],m[4]*x+m[5]*y+m[6]*z+m[7],m[8],m[9],m[10],m[8]*x+m[9]*y+m[10]*z+m[11]];
const mSc=(m,x,y=x,z=x)=>[m[0]*x,m[1]*y,m[2]*z,m[3],m[4]*x,m[5]*y,m[6]*z,m[7],m[8]*x,m[9]*y,m[10]*z,m[11]];
function mRx(m,a){if(!a)return m;const c=Math.cos(a),s=Math.sin(a);return[m[0],m[1]*c+m[2]*s,m[2]*c-m[1]*s,m[3],m[4],m[5]*c+m[6]*s,m[6]*c-m[5]*s,m[7],m[8],m[9]*c+m[10]*s,m[10]*c-m[9]*s,m[11]]}
function mRy(m,a){if(!a)return m;const c=Math.cos(a),s=Math.sin(a);return[m[0]*c-m[2]*s,m[1],m[0]*s+m[2]*c,m[3],m[4]*c-m[6]*s,m[5],m[4]*s+m[6]*c,m[7],m[8]*c-m[10]*s,m[9],m[8]*s+m[10]*c,m[11]]}
function mRz(m,a){if(!a)return m;const c=Math.cos(a),s=Math.sin(a);return[m[0]*c+m[1]*s,m[1]*c-m[0]*s,m[2],m[3],m[4]*c+m[5]*s,m[5]*c-m[4]*s,m[6],m[7],m[8]*c+m[9]*s,m[9]*c-m[8]*s,m[10],m[11]]}
const mPt=(m,x,y,z)=>[m[0]*x+m[1]*y+m[2]*z+m[3],m[4]*x+m[5]*y+m[6]*z+m[7],m[8]*x+m[9]*y+m[10]*z+m[11]];
const DEG=Math.PI/180;
// where quads go: the dynamic buffer, or a list (icons and the figure in the inventory are painted from it)
let SINK=null;const emitQ=(a,b,c,d,t,u0,v0,u1,v1,k,ls,lb,ao,tn,f)=>{if(SINK)SINK.push([a,b,c,d,t,u0,v0,u1,v1,k,tn||WHITE]);else quad(a,b,c,d,t,u0,v0,u1,v1,k,ls,lb,ao,tn,f)};
// light, look and colour of whatever is drawn at the moment
let LS=15,LB=0,LK=0,LT=WHITE;
const lightFor=(x,y,z)=>{const l=lightAt(x,y,z);LS=l>>4;LB=l&15};
// a box in the current unit; t: one tile or six (+x -x +y -y +z -z), null leaves a side out; o.uv texture corner, o.g grow
// GHOST: the body of somebody invisible is not drawn, only the armour and what they hold
let GHOST=false;const armT=new Set();
function bx(m,x0,y0,z0,x1,y1,z1,t,o={}){if(GHOST&&!armT.has(t))return;const g=o.g||0,w=x1-x0,h=y1-y0,l=z1-z0;x0-=g;y0-=g;z0-=g;x1+=g;y1+=g;z1+=g;const P=[];for(let i=0;i<8;i++)P.push(mPt(m,i&1?x1:x0,i&2?y1:y0,i&4?z1:z0));const k=o.k??LK,tn=o.tn||LT,U=o.u||0,V=o.v||0;
  for(let f=0;f<6;f++){const q=Array.isArray(t)?t[f]:t;if(q===null||q===undefined)continue;const c=FACES[f].c,a=i=>P[c[i][0]|c[i][1]<<1|c[i][2]<<2],W1=f<2?l:w,H1=f===2||f===3?l:h,fu=o.fit?16:Math.min(16-U,W1),fv=o.fit?16:Math.min(16-V,H1);emitQ(a(0),a(1),a(2),a(3),q,U,V,U+Math.max(.5,fu),V+Math.max(.5,fv),k,LS,LB,1,tn,7)}}
const faceOn=(t,f)=>[t,t,t,t,t,f]; // a skin with a face at the front (-z)
// ---------- items as things: blocks as small models, everything else as an extruded picture ----------
const isFlat=id=>!isBlk(id)||!!B[bs(id)].flat;
const itQ=new Map();
function itemQuads(id){let L=itQ.get(id);if(L)return L;L=[];
  if(isFlat(id)){const t=tileOf(id),tn=TCOL[tintOf(id)].map(v=>v/255),X=(t%AW)*16,Y=(t/AW|0)*16,A=(x,y)=>x>=0&&y>=0&&x<16&&y<16&&AT[((Y+y)*APX+X+x)*4+3]>100,z0=7.5/16,z1=8.5/16,q=(p,u0,v0,u1,v1)=>L.push({p,t,u:[u0,v0,u1,v1],k:0,tn});tn.push(1);
    q([[0,0,z1],[1,0,z1],[1,1,z1],[0,1,z1]],0,0,16,16);q([[1,0,z0],[0,0,z0],[0,1,z0],[1,1,z0]],16,0,0,16);
    // the rim, joined into runs
    for(let y=0;y<16;y++){for(const[dy,s]of[[-1,1],[1,0]]){let x=0;while(x<16){if(!A(x,y)||A(x,y+dy)){x++;continue}let e=x;while(e<16&&A(e,y)&&!A(e,y+dy))e++;const Yy=(16-y-(dy>0?1:0))/16,a=x/16,b=e/16;q(s?[[a,Yy,z1],[b,Yy,z1],[b,Yy,z0],[a,Yy,z0]]:[[a,Yy,z0],[b,Yy,z0],[b,Yy,z1],[a,Yy,z1]],x,y,e,y+1);x=e}}}
    for(let x=0;x<16;x++)for(const[dx,s]of[[-1,1],[1,0]]){let y=0;while(y<16){if(!A(x,y)||A(x+dx,y)){y++;continue}let e=y;while(e<16&&A(x,e)&&!A(x+dx,e))e++;const Xx=(x+(dx>0?1:0))/16,a=(16-e)/16,b=(16-y)/16;q(s?[[Xx,a,z0],[Xx,a,z1],[Xx,b,z1],[Xx,b,z0]]:[[Xx,a,z1],[Xx,a,z0],[Xx,b,z0],[Xx,b,z1]],x,y,x+1,e);y=e}}}
  else{const b=bs(id);L=blockQuads(b,itemMeta(id),ICONEX[B[b].sh]||0)}
  itQ.set(id,L);return L}
const ICONEX={fence:12,wall:16|12,pane:12};
const blQ=new Map();
function blockQuads(b,m,ex=0){const k=(b*256+m)*256+ex;let L=blQ.get(k);if(L)return L;const q0=TI[b<<8|m],w=i=>{const c=i===1?[145,189,89]:i===2?[119,171,47]:i===3?WATC.def:TCOL[i]||TCOL[0];return[c[0]/255,c[1]/255,c[2]/255,1]};
  const Q=SHP[b]===0?boxQ([0,0,0,16,16,16],[0,1,2,3,4,5].map(f=>FT[(b<<8|m)*6+f])).map(q=>{const r=FROT[b<<8|m]>>q.f*2&3;return r?{...q,uv:q.uv.map((_,i)=>q.uv[(i+r*2)&7])}:q}):b===FENCE?[...boxQ([6,0,1,10,16,5],FT[(b<<8|m)*6]),...boxQ([6,0,11,10,16,15],FT[(b<<8|m)*6]),...boxQ([7,6,0,9,9,16],FT[(b<<8|m)*6]),...boxQ([7,12,0,9,15,16],FT[(b<<8|m)*6])]:modelQ(b,m,ex);
  L=Q.map(q=>{const p=q.p.map(v=>v/16);return{p:[p.slice(0,3),p.slice(3,6),p.slice(6,9),p.slice(9,12)],t:q.t,uv:q.uv,k:KIND[b]===9?9:q.k===6||q.k===8?0:q.k,tn:w(SHP[b]===0||q.ti<0?q0:q.ti)}});blQ.set(k,L);return L}
// draws a list of quads in a transform (points 0..1)
function drawQ(m,L,o={}){for(let i=0,n=o.n||L.length;i<n;i++){const q=L[i],[A,B_,C,D]=q.p,k=o.k??(q.k||LK),tn=o.tn||q.tn,a=mPt(m,A[0],A[1],A[2]),b=mPt(m,B_[0],B_[1],B_[2]),c=mPt(m,C[0],C[1],C[2]),d=mPt(m,D[0],D[1],D[2]);if(q.u)emitQ(a,b,c,d,q.t,q.u[0],q.u[1],q.u[2],q.u[3],k,LS,LB,1,tn,7);else quadUV(a,b,c,d,q.t,q.uv,k,tn)}}
// like quad, with free texture corners
function quadUV(a,b,c,d,t,uv,k,tn){if(SINK){SINK.push([a,b,c,d,t,uv,0,0,0,k,tn]);return}const n=dyN;quad(a,b,c,d,t,0,0,16,16,k,LS,LB,1,tn,7);const X=(t%AW)*16,Y=(t/AW|0)*16;for(let i=0;i<4;i++){const o=n*56+i*14;DY[o+4]=(X+clamp(uv[i*2],.02,15.98))/APX;DY[o+5]=(Y+clamp(uv[i*2+1],.02,15.98))/APX}}
const drawItem=(m,id,o={})=>{const L=itemQuads(id);drawQ(m,L,o);if(o.ench)drawQ(m,L,{k:10,tn:WHITE,n:o.n})};
// how an item sits in a hand, on the ground or in a frame: turn (degrees), shift (1/16), size
const POSE={hand1:{flat:[[0,-90,25],[1.13,3.2,1.13],.68],tool:[[0,-90,25],[1.13,3.2,1.13],.68],block:[[0,45,0],[0,0,0],.4]},hand3:{flat:[[0,0,0],[0,3,1],.55],tool:[[0,-90,55],[0,4,.5],.85],block:[[75,45,0],[0,2.5,0],.375]},ground:{flat:[[0,0,0],[0,2,0],.5],tool:[[0,0,0],[0,2,0],.5],block:[[0,0,0],[0,3,0],.25]}};
const isHandy=id=>{const t=IT[id];return !!(t&&(t.tool&&t.tool!=='shears'&&t.tool!=='flint'&&t.tool!=='shield')||id===STICK||id===BONE)};
function posed(m,how,id){const p=POSE[how][isFlat(id)?isHandy(id)?'tool':'flat':'block'],[r,t,s]=p;m=mTr(m,t[0]/16,t[1]/16,t[2]/16);m=mRz(mRy(mRx(m,r[0]*DEG),r[1]*DEG),r[2]*DEG);return mTr(mSc(m,s),-.5,-.5,-.5)}
// ---------- creatures (1/16 block, looking towards -z) ----------
const TT=n=>T[n];
const walkA=(m,al)=>{const s=lerp(m.plimb,m.limb,al),a=lerp(m.plimbA,m.limbA,al);return[Math.cos(s*.6662)*1.4*a,Math.cos(s*.6662+Math.PI)*1.4*a]};
const legs4=(M,h,w,xs,zs,t,A,ft,o)=>{const L=[[-1,-1,0],[1,-1,1],[-1,1,1],[1,1,0]];for(const[x,z,k]of L){const q=mRx(mTr(M,x*xs,h,z<0?zs[0]:zs[1]),A[k]);bx(q,-w/2,-h,-w/2,w/2,0,w/2,t,o);if(ft)bx(q,-w/2,-h,-w/2,w/2,-h+(ft[1]||2),w/2,ft[0],{g:.06})}};
const WC2=[[118,86,58],[214,206,196],[58,54,56],[196,164,112]]; // rabbit coats
const colr=(c,a=1)=>[c[0]/255,c[1]/255,c[2]/255,a];
const armTile=mt=>{const t=TT('arm_'+mt);armT.add(t);return t};
const MODEL={
 pig(M,m,A,hy,hp){const b=TT('pig');bx(M,-5,6,-8,5,14,8,b);const H=mRx(mRy(mTr(M,0,12,-6),hy),hp);bx(H,-4,-4,-8,4,4,0,faceOn(b,TT('pig_face')));bx(H,-2,-3,-9,2,0,-8,faceOn(b,TT('pig')));bx(H,-5,2,-6,-3,4.5,-3,b);bx(H,3,2,-6,5,4.5,-3,b);legs4(M,6,4,3,[-5,7],b,A,[TT('hoof'),1.5])},
 cow(M,m,A,hy,hp){const b=TT('cow'),h=TT('cow_h');bx(M,-6,11,-8,6,21,10,b);bx(M,-2,10,4,2,11,9,TT('udder'));const H=mRx(mRy(mTr(M,0,20,-8),hy),hp);bx(H,-4,-4,-6,4,4,0,faceOn(h,TT('cow_face')));bx(H,-5,3,-4,-4,6,-3,TT('horn'));bx(H,4,3,-4,5,6,-3,TT('horn'));bx(H,-6,1,-3.5,-4,3,-2.5,h);bx(H,4,1,-3.5,6,3,-2.5,h);legs4(M,12,4,4,[-6,7],h,A,[TT('hoof'),2])},
 sheep(M,m,A,hy,hp){const s=TT('sheep_s'),f=TT('fleece'),c=colr(DYES[m.col].c),e=m.eat>0?clamp(Math.min(m.eat,40-m.eat)/6,0,1):0;bx(M,-4,12,-8,4,18,8,s);const H=mRx(mRy(mTr(M,0,18-e*8,-8),hy),hp-e*.9+(e?Math.sin(m.eat*.9)*.12:0));bx(H,-3,-4,-6,3,4,2,faceOn(s,TT('sheep_face')),{fit:1});legs4(M,12,4,3,[-5,7],s,A,[TT('hoof'),1.5]);
   if(!m.shorn){bx(M,-4,12,-8,4,18,8,f,{g:1.75,tn:c});bx(H,-3,-1,-3.6,3,4,2,f,{g:.6,tn:c});const L=[[-1,-1,0],[1,-1,1],[-1,1,1],[1,1,0]];for(const[x,z,k]of L){const q=mRx(mTr(M,x*3,12,z<0?-5:7),A[k]);bx(q,-2,-6,-2,2,0,2,f,{g:.5,tn:c})}}},
 chicken(M,m,A,hy,hp,al){const b=TT('chick'),l=TT('chick_leg');bx(M,-3,5,-4,3,11,4,b);const H=mRx(mRy(mTr(M,0,9,-4),hy),hp);bx(H,-2,0,-2,2,6,1,faceOn(b,TT('chick_face')));bx(H,-2,2,-4,2,4,-2,TT('beak'));bx(H,-1,0,-3,1,2,-1,TT('wattle'));
   for(const s of[-1,1]){const q=mRx(mTr(M,s*1.5,5,1),A[s>0?1:0]);bx(q,-.5,-5,-.5,.5,0,.5,l);bx(q,-1.5,-5,-2.5,1.5,-4.4,.5,l);const w=m.ground?0:.6+Math.sin((m.age+tickN+al)*1.6)*.6,W1=mRz(mTr(M,s*3,11,0),s*w);bx(W1,s>0?0:-1,-4,-3,s>0?1:0,0,3,b)}},
 rabbit(M,m,A,hy,hp){const b=TT('rabbit_s'),c=colr(WC2[m.col&3]),o={tn:c},j=m.ground?0:.4;bx(mRx(mTr(M,0,3.5,1),-.35-j*.4),-3,-1.5,-5,3,3.5,5,b,o);const H=mRx(mRy(mTr(M,0,6,-4),hy),hp);bx(H,-2.5,-1,-5,2.5,3,0,[b,b,b,b,b,TT('rabbit_face')],o);bx(H,-2.4,3,-1.5,-.4,8,-.5,b,o);bx(H,.4,3,-1.5,2.4,8,-.5,b,o);bx(M,-1.5,3,6,1.5,6,8,b,{tn:WHITE});for(const s of[-1,1]){bx(mRx(mTr(M,s*2.3,4,3),A[0]*.6+j),-1,-4,-1,1,0,3,b,o);bx(mRx(mTr(M,s*2,3.2,-3),A[1]*.6-j),-1,-3.2,-1,1,0,1,b,o)}},
 wolf(M,m,A,hy,hp,al){const b=TT('wolf'),ang=m.tgt==='me',o={tn:m.owner?[.86,.84,.82,1]:[.8,.8,.82,1]},s=m.sit;let R=M;if(s){R=mRx(mTr(M,0,3,5),.7);bx(R,-3,-1,-9,3,6,1,b,o);bx(mRx(mTr(M,0,9,-3),.5),-4,-3.5,-3.5,4,3.5,3.5,b,o)}else{bx(M,-3,8,-3,3,14,7,b,o);bx(M,-4,7.5,-7,4,14.5,-1,b,o)}
   const H=mRx(mRy(mTr(M,0,s?12.5:13.5,-7),hy),hp);bx(H,-3,-3,-4,3,3,0,faceOn(b,TT('wolf_face')),o);bx(H,-1.5,-3,-7,1.5,0,-4,TT('wolf_n'));bx(H,-3,3,-1.5,-1,5,-.5,b,o);bx(H,1,3,-1.5,3,5,-.5,b,o);if(m.owner)bx(H,-3.3,-3.4,-.6,3.3,-2,.8,TT('wool'),{tn:colr(DYES[14].c)});
   const tl=ang?1.5:m.owner?.5+clamp(m.hp/maxHp(m),0,1)*.9:.6,Q=mRx(mRy(mTr(M,0,s?3.5:12.5,s?7:7),m.owner?Math.sin((tickN+al)*.5)*.3:0),tl-1.57+.4);bx(Q,-1,-1,0,1,1,8,b,o);
   if(s){for(const x of[-1.6,1.6]){bx(mTr(M,x,0,3),-1,0,-2,1,2,6,b,o);bx(mTr(M,x,0,-5),-1,0,-1,1,8,1,b,o)}}else legs4(M,8,2,1.6,[-4.5,6],b,A.map(a=>a),0)},
 squid(M,m,A,hy,hp,al){const b=TT('squid'),t=tickN+al+m.uid*7,sp=Math.hypot(...m.v);let R=mTr(M,0,8,0);if(m.wet)R=mRx(R,-clamp(Math.hypot(m.v[0],m.v[2])*14,0,1.3));bx(R,-6,-6,-6,6,8,6,faceOn(b,TT('squid_face')),{fit:0});for(let i=0;i<8;i++){const a=i*Math.PI/4,q=mRx(mRy(mTr(R,Math.sin(a)*4.6,-6,Math.cos(a)*4.6),a),-(.35+Math.sin(t*.22)*.35)*(m.wet?1:.3));bx(q,-1,-13,-1,1,0,1,b)}},
 zombie(M,m,A,hy,hp,al){human(M,m,A,hy,hp,al,{b:'zombie',f:'zombie_face',body:'zomb_shirt',arm:'zombie',sleeve:'zomb_shirt',leg:'zomb_pants',reach:1})},
 skeleton(M,m,A,hy,hp,al){human(M,m,A,hy,hp,al,{b:'bone_s',f:'skel_face',body:'ribs',arm:'bone_s',leg:'bone_s',thin:1,hold:BOW,aim:m.tgt==='me'})},
 spider(M,m,A,hy,hp,al){const b=TT('spider');bx(M,-3,6,-3,3,12,3,b);bx(M,-5,5,3,5,13,15,[b,b,TT('spider_back'),b,b,b]);const H=mRx(mRy(mTr(M,0,9,-3),hy),hp);bx(H,-4,-4,-8,4,4,0,faceOn(b,TT('spider_face')));const s=lerp(m.plimb,m.limb,al)*.6662,a=lerp(m.plimbA,m.limbA,al);
   for(let i=0;i<8;i++){const sd=i&1?1:-1,k=i>>1,ya=[-.785,-.39,.39,.785][k],za=[.785,.58,.58,.785][k],sw=Math.cos(s*2+[Math.PI,Math.PI/2,Math.PI*1.5,0][k])*.4*a,li=Math.abs(Math.sin(s+[0,Math.PI,Math.PI/2,Math.PI*1.5][k])*.4)*a;const q=mRz(mRy(mTr(M,sd*4,9,[-1,0,1,2][k]),-sd*(ya)+sd*sw),-sd*(za-li));bx(q,sd>0?-1:-15,-1,-1,sd>0?15:1,1,1,b)}},
 puff(M,m,A,hy,hp){const s=TT('puff_stem'),c=TT('puff_cap'),f=TT('puff_foot');bx(M,-4,4,-3,4,15,3,s);const H=mRx(mRy(mTr(M,0,15,0),hy),hp);bx(H,-4,0,-4,4,7,4,faceOn(s,TT('puff_face')));bx(H,-7,6,-7,7,10,7,c);bx(H,-5,10,-5,5,13,5,c);for(const[x,z,k]of[[-2.6,-2,0],[2.6,-2,1],[-2.6,2.2,1],[2.6,2.2,0]])bx(mRx(mTr(M,x,4,z),A[k]*.8),-2,-4,-2,2,.4,2,f)},
 slime(M,m,A,hy,hp,al){const s=m.size,sq=clamp(m.ground?m.sq||0:-m.v[1]*.4,-.5,.6),R=mSc(M,s*(1+sq*.35),s*(1-sq*.4),s*(1+sq*.35));bx(R,-3,1.3,-3,3,6.7,3,faceOn(TT('slime_core'),TT('slime_face')));bx(R,-4,.2,-4,4,8,4,TT('slime'),{k:12,tn:[1,1,1,.62]})}
};
// two-legged creatures and the player
function human(M,m,A,hy,hp,al,o){const b=TT(o.b),bd=TT(o.body),w=o.thin?2:4,sw=lerp(Math.min(8,(m.swing||0)+1),m.swing||0,al)/8,t=tickN+al,ho=m.gear||[];const H=mRx(mRy(mTr(M,0,24,0),hy),hp);bx(H,-4,0,-4,4,8,4,faceOn(b,TT(o.f)));bx(M,-4,12,-2,4,24,2,bd);
  for(const s of[-1,1]){const i=s<0?0:1;let ax=A[i?0:1]*.7,az=s*(Math.cos(t*.09)*.05+.05),ay=0;if(o.reach){const f=m.swing?Math.sin(sw*Math.PI):0;ax=1.57-f*1.2+Math.sin(t*.067)*.05;ay=0;az=s*.05}if(o.hold&&o.aim){ax=1.57+hp;ay=s>0?.1-hy*-1:.6*-1*-1+hy;ay=hy+(s<0?.1:-.6)*-1*-1;az=0}
    const q=mRx(mRz(mRy(mTr(M,s*(o.thin?5:6),22,0),ay),az),ax);bx(q,-w/2,-10,-2+(o.thin?1:0),w/2,2,2-(o.thin?1:0),TT(o.arm));if(o.sleeve)bx(q,-w/2,-3,-2,w/2,2,2,TT(o.sleeve),{g:.12});if(ho[1])bx(q,-w/2,-4,-2,w/2,2,2,armTile(IT[ho[1]].mt),{g:.9});
    if(o.hold&&s<0){drawItem(posed(mRx(mRy(mSc(mTr(q,0,-9,-1),16),Math.PI),-Math.PI/2),'hand3',o.hold),o.hold)}
    const l=mRx(mTr(M,s*(o.thin?2:2),12,0),A[i]);bx(l,-w/2,-12,-w/2,w/2,0,w/2,TT(o.leg));if(ho[2])bx(l,-w/2,-10,-w/2,w/2,0,w/2,armTile(IT[ho[2]].mt),{g:.45});if(ho[3])bx(l,-w/2,-12,-w/2,w/2,-6,w/2,armTile(IT[ho[3]].mt),{g:.8})}
  if(ho[0])helmet(H,armTile(IT[ho[0]].mt));if(ho[1])bx(M,-4,12,-2,4,24,2,armTile(IT[ho[1]].mt),{g:.8})}
function drawMob(m,al){const x=lerp(m.pp[0],m.p[0],al),y=lerp(m.pp[1],m.p[1],al),z=lerp(m.pp[2],m.p[2],al);lightFor(x,y+m.h*.6,z);if(m.fire>0)LB=15;LK=m.hurtT>0||m.dead?4:0;LT=WHITE;
  let s=1/16;if(m.baby||m.age<0)s*=m.i.small||.5;let M;if(m.sleep&&m.home&&get(...m.home)===BED2){const f=bedDir(m.home);M=mRx(mRy(mTr(mId(),x-f[0]*.95,y+.16,z-f[1]*.95),Math.atan2(f[0],f[1])),Math.PI/2)}else M=mRy(mTr(mId(),x,y,z),m.pyaw+angDiff(m.yaw,m.pyaw)*al+(m.heal>0||m.sunk>600?Math.cos((tickN+al)*3.25)*.022:0));if(m.dead)M=mRz(M,Math.min(1,Math.sqrt((m.deadT+al)/20*1.6))*Math.PI/2);
  if(m.i.boom&&m.fuse>0){const f=lerp(m.pfuse||0,m.fuse,al)/28,w=1+Math.sin(f*100)*f*.01,k=clamp(f,0,1)**4,sx=(1+k*.4)*w,sy=(1+k*.1)/w;M=mSc(M,sx,sy,sx);if((f*10|0)%2){LK=11;LT=[1,1,1,clamp(f,.5,1)]}}
  M=mSc(M,s);const A=walkA(m,al),hy=lerp(m.phy,m.hy,al),hp=m.hpt;GHOST=mobFx(m,'invis')>0;MODEL[m.k](M,m,A,hy,hp,al);GHOST=false;LK=0;LT=WHITE;if(m.fire>0)drawFlames(x,y,z,m.w*2.2,m.h*1.1);if(m.nm)NAMES.push([m.nm,x,y+m.h+.45,z])}
const NAMES=[];
function drawFlames(x,y,z,w,h){const r=CAMR,s=w/2;LB=15;for(let i=0;i<2;i++){const q=(tickN+i*3>>1)%4,k=.12*(i?1:-1);const a=[x-r[0]*s,y,z-r[2]*s],b=[x+r[0]*s,y,z+r[2]*s],f=[CAMF[0]*k,0,CAMF[2]*k],u=h*1.15;emitQ([a[0]+f[0],a[1],a[2]+f[2]],[b[0]+f[0],b[1],b[2]+f[2]],[b[0]+f[0],b[1]+u,b[2]+f[2]],[a[0]+f[0],a[1]+u,a[2]+f[2]],T.fire0+q,i?16:0,0,i?0:16,16,3,15,15,1,WHITE,7)}}
// one arm while swimming: reach forward, sweep to the side, pull back in; 26 units of way for one stroke
function stroke(M,l,rgt){const f=(l%26+26)%26,P=Math.PI,s=rgt?1:-1;let x=0,z=P;if(f<14)z=P-s*1.8707964*(f*f-65*f)/-714;else if(f<22){const k=(f-14)/8;x=P/2*k;z=P-s*1.8707964*(1-k)}else x=P/2*(1-(f-22)/4);return mRx(mRy(mRz(M,z),-P),-x)}
// ---------- the player's figure ----------
// o: head turn and tilt, limb swing, pose, item in each hand, armour; units 1/16, looking towards -z
function drawFigure(M,o){const A=o.A,S=TT('p_skin'),pose=o.pose||0;const sn=pose===1,bA=sn?-.5:0;let Y=sn?-2:0;
  // lying flat to swim or to crawl: low goes from 0 to 1 while the body tips over; in water it points where you look
  const lw=pose===2||o.low?o.low??1:0,flat=lw>.5;if(lw>0)M=mRx(M,lw*(-Math.PI/2+(o.wet?o.hp:0)));if(pose===2)M=mTr(M,0,-17.07,5.12);
  const H=mRx(mRy(mTr(M,0,24+Y-(sn?1.2:0),sn?-5.2:0),o.hy*(flat?.6:1)),lerp(o.hp,Math.PI/4,lw)),hr=TT('p_hair');bx(H,-4,0,-4,4,8,4,[TT('p_side'),TT('p_side'),hr,S,hr,TT('p_face')]);bx(H,-4,4.6,-4,4,8,4,[hr,hr,hr,null,hr,null],{g:.45});
  const B0=mRx(mTr(M,0,24+Y,sn?-5:0),bA);bx(B0,-4,-12,-2,4,0,2,TT('p_shirt'));const ar=o.arm||[];if(ar[1])bx(B0,-4,-12,-2,4,0,2,armTile(IT[ar[1].id].mt),{g:.9});
  for(const s of[-1,1]){const i=s<0?0:1,it=o.item?o.item[s>0?0:1]:null,rgt=s>0;let ax=A[i?0:1]*.7,ay=0,az=s*(Math.cos(o.t*.09)*.05+.05);if(sn)ax-=.4*-1;if(it)ax=ax*.5+.31;
    const sw=rgt?o.sw:0;if(sw){const f=Math.sin(Math.sqrt(sw)*Math.PI*2)*.2;let g=1-sw;g*=g;g*=g;g=1-g;const a=Math.sin(g*Math.PI),b=Math.sin(sw*Math.PI)*.75;ax+=a*1.2+b;ay-=f*2;az-=Math.sin(sw*Math.PI)*-.4}
    if(o.use==='bow'||o.use==='cross'){ax=1.57+o.hp;ay=o.hy+(rgt?.1:-.5);az=0}else if(o.use==='block'&&(rgt?o.useHand===0:o.useHand===1)){ax=.94+ax*.2;ay=s*.52}else if(o.use==='eat'&&rgt){ax=1.15+Math.sin(o.t*1.6)*.12;ay=.35}else if(o.use==='rod'&&rgt)ax=1;else if(o.use==='spear'&&rgt){ax=1.25+o.hp*.7;ay=-.15}else if(o.use==='brush'&&rgt){ax=1.1+Math.sin(o.t*.6)*.12;ay=Math.sin(o.t*.6)*.3}if(o.ride)ax+=.6;
    const sho=mTr(M,s*5,22+Y,sn?-4.4:0),q=flat&&!(sw||o.use&&o.use!=='')?stroke(sho,o.lm,rgt):mRx(mRz(mRy(sho,ay),az),ax);bx(q,s>0?-1:-3,-10,-2,s>0?3:1,2,2,[TT('p_sleeve'),TT('p_sleeve'),TT('p_sleeve'),S,TT('p_sleeve'),TT('p_sleeve')]);if(ar[1])bx(q,s>0?-1:-3,-3.5,-2,s>0?3:1,2,2,armTile(IT[ar[1].id].mt),{g:.95});
    if(it){if(it.id===SHIELD)shieldModel(o.use==='block'&&(rgt?0:1)===o.useHand?mRx(mTr(M,s*2.6,14+Y,-8.5),-.12):mRy(mTr(q,s*2.2,-6,0),-s*Math.PI/2));else drawItem(posed(mRx(mSc(mTr(q,s,-10,0),16),-Math.PI/2),'hand3',it.id),dispId(it,o),{ench:shiny(it)})}
    if(o.ride==='cart')continue; // hidden inside the cart
    const l=mRx(mTr(M,s*1.95,12+(sn?.2:0),sn?4*.9:0),o.ride?1.45:lerp(A[i],.3*Math.cos(o.lm/3+(i?0:Math.PI)),lw));const L1=o.ride?mRy(l,-s*.15):l;bx(L1,-2,-12,-2,2,0,2,[TT('p_pants'),TT('p_pants'),TT('p_pants'),TT('p_foot'),TT('p_pants'),TT('p_pants')]);if(ar[2])bx(L1,-2,-10,-2,2,0,2,armTile(IT[ar[2].id].mt),{g:.45});if(ar[3])bx(L1,-2,-12,-2,2,-6,2,armTile(IT[ar[3].id].mt),{g:.9})}
  if(ar[0])helmet(H,armTile(IT[ar[0].id].mt))}
// a bow shows how far it is drawn, a rod whether its line is out
const dispId=(it,o)=>{if(it.id===BOW&&o&&o.use==='bow'){const f=o.draw||0;return f>17?BOWP+2:f>13?BOWP+1:BOWP}if(it.id===ROD&&o&&o.cast)return RODC;if(it.id===CROSSBOW){if(it.ld)return it.ld.r?XBP+3:XBP+2;if(o&&o.use==='cross'&&o.draw>3)return o.draw>12?XBP+1:XBP}return it.id};
const BOWP=990,RODC=993;for(let i=0;i<3;i++)IT[BOWP+i]={id:BOWP+i,name:'',tile:'bow'+(i+1),tool:'bow'};IT[RODC]={id:RODC,name:'',tile:'rod1',tool:'rod'};const XBP=994;for(let i=0;i<4;i++)IT[XBP+i]={id:XBP+i,name:'',tile:'xbow'+(i+1),tool:'cross'};
function shieldModel(m){const gh=GHOST;GHOST=false;const e=TT('shield_b');bx(m,-6,-11,-2,6,11,-1,[e,e,e,e,e,TT('shield_f')],{fit:1});bx(m,-1,-3,-1,1,3,4,TT('oak_side'));GHOST=gh}
// a helmet leaves the eyes free
function helmet(H,t){bx(H,-4,5,-4,4,8,4,t,{g:.95});bx(H,-4.95,.5,-2.6,-4.05,4.1,4.95,t);bx(H,4.05,.5,-2.6,4.95,4.1,4.95,t);bx(H,-4.05,.5,4.05,4.05,4.1,4.95,t);bx(H,-4.95,.5,-4.95,-2.7,2.6,-2.6,t);bx(H,2.7,.5,-4.95,4.95,2.6,-2.6,t)}
// ---------- particles, picked-up things, projectiles ----------
let CAMR=[1,0,0],CAMU=[0,1,0],CAMF=[0,0,-1];
function bill(x,y,z,s,t,u0,v0,u1,v1,k,tn){const r=CAMR,u=CAMU;emitQ([x-r[0]*s-u[0]*s,y-r[1]*s-u[1]*s,z-r[2]*s-u[2]*s],[x+r[0]*s-u[0]*s,y+r[1]*s-u[1]*s,z+r[2]*s-u[2]*s],[x+r[0]*s+u[0]*s,y+r[1]*s+u[1]*s,z+r[2]*s+u[2]*s],[x-r[0]*s+u[0]*s,y-r[1]*s+u[1]*s,z-r[2]*s+u[2]*s],t,u0,v0,u1,v1,k,LS,LB,1,tn,7)}
function drawParts(al){for(const q of PT){const x=lerp(q.px,q.x,al),y=lerp(q.py,q.y,al),z=lerp(q.pz,q.z,al);if(q.k!==3)lightFor(x,y,z);else{LS=15;LB=15}const s=q.sh?q.s*(1-q.a/q.l*.7):q.n==='sweep'?1:q.n==='boom'?q.s*(1+q.a/q.l):q.s;bill(x,y,z,s*(q.n==='crumb'?1:.5)*(q.n==='sweep'||q.n==='boom'?1.6:1),q.t,q.u,q.v,q.u+q.w,q.v+q.w,q.n==='boom'?0:q.k,q.tn)}}
const nCopies=n=>n>48?5:n>32?4:n>16?3:n>1?2:1,JIT=[[0,0,0],[.09,.05,.08],[-.1,.09,-.06],[.05,.14,-.1],[-.07,.18,.09]];
// far things lie there without their rim, farther ones as a single one; with very many of them that begins nearer
let itN=0;const nearLots=()=>256*Math.min(1,150/(itN||1));
function drawEnts(al){const nr=nearLots();itN=0;
  for(const e of ents){const x=lerp(e.pp[0],e.p[0],al),y=lerp(e.pp[1],e.p[1],al),z=lerp(e.pp[2],e.p[2],al),small=e.t==='item'||e.t==='xp',d2=(x-CAM[0])**2+(z-CAM[2])**2;if(d2>(small?2304:9216)||small&&(x-CAM[0])*CAMF[0]+(y-CAM[1])*CAMF[1]+(z-CAM[2])*CAMF[2]<-1)continue;lightFor(x,y+.2,z);LK=0;LT=WHITE;
    if(e.t==='item'){itN++;const id=e.s.id,t=e.age+al,b=Math.sin(t/10+e.bob)*.1+.1,fl2=isFlat(id);let M=mRy(mTr(mId(),x,y+b+(fl2?.0:.0),z),t/20+e.rot);const n=d2>nr*4?1:nCopies(e.s.n),o={ench:shiny(e.s),n:fl2&&d2>nr?2:0};for(let i=0;i<n;i++){const j=JIT[i],q=fl2?mTr(M,j[0]*.2,j[1]*.2,(i-(n-1)/2)*.07):mTr(M,j[0],j[1],j[2]);drawItem(posed(mTr(q,0,.125,0),'ground',id),id,o)}}
    else if(e.t==='xp'){const s=.1+Math.min(.16,Math.log2(e.n+1)*.028),t=(e.age+al)*.5,g=[.55+.45*Math.sin(t),1,.2+.15*Math.sin(t+4),1];LS=LB=15;bill(x,y+.15,z,s,T.orb,2,2,14,14,3,g)}
    else if(e.t==='arrow'){const d=e.dir||[0,0,-1],n=Math.hypot(...d)||1,f=d.map(v=>v/n),s1=Math.abs(f[1])>.99?[1,0,0]:cross(f,[0,1,0]),l1=Math.hypot(...s1),r=s1.map(v=>v/l1),u=cross(r,f),L=.45,w=.16;if(e.shake>0)e.shake-=.05;const pt=(k,a,b)=>[x+f[0]*k+a[0]*b,y+f[1]*k+a[1]*b,z+f[2]*k+a[2]*b];const o1=e.stuck?.12:0;for(const a of[r,u])for(const s of[1])emitQ(pt(-L+o1,a,-w),pt(L+o1,a,-w),pt(L+o1,a,w),pt(-L+o1,a,w),T.arrow_ent,0,4.5,16,10.5,0,LS,LB,1,WHITE,7)}
    else if(e.t==='snowball'||e.t==='egg')bill(x,y+.12,z,.2,T[e.t],0,0,16,16,0,WHITE);else if(e.t==='potion')drawItem(mSc(mRy(mTr(mId(),x-.2,y,z),e.age*.3),.5),e.xpb?XPB:SPLASH+1000*(e.k||0));
    else if(e.t==='bobber'){bx(mTr(mSc(mId(),1),x,y,z),-.06,.02,-.06,.06,.14,.06,T.wool,{tn:colr(DYES[14].c)});bx(mTr(mId(),x,y,z),-.045,.14,-.045,.045,.2,.045,T.white);ropeTo(x,y+.2,z)}
    else if(e.t==='fall')drawQ(mTr(mId(),x-.5,y,z-.5),blockQuads(e.b,e.m));
    else if(e.t==='tnt'){const f=e.fuse-al+1;let s=1;if(f<10){const g=clamp(1-f/10,0,1);s=1+g**4*.3}const M=mTr(mSc(mTr(mId(),x,y+.49,z),s),-.5,-.5,-.5);drawQ(M,blockQuads(TNT,0),(e.fuse/5|0)%2===0?{k:11,tn:[1,1,1,.75]}:{})}
    else if(e.t==='boat')drawBoat(e,x,y,z,al);else if(e.t==='cart')drawCart(e,x,y,z,al);else if(e.t==='stand')drawStand(e,x,y,z,al);else if(e.t==='rocket'){LS=LB=15;const d=e.dir||[0,1,0],up=!e.str;let M=mTr(mId(),x,y,z);M=mRy(M,up?tickN*.3:Math.atan2(-d[0],-d[2]));if(!up)M=mRx(M,Math.asin(clamp(d[1],-1,1))-Math.PI/2);M=mRz(M,45*DEG);drawItem(mTr(mSc(M,.5),-.5,-.5,-.5),ROCKET)}}
  for(const q of takeA){const k=(q.a+al)/3,s=q.s,x=lerp(q.p[0],pos[0],k),y=lerp(q.p[1],pos[1]+.7,k),z=lerp(q.p[2],pos[2],k);lightFor(x,y,z);drawItem(posed(mRy(mTr(mId(),x,y+.1,z),q.rot),'ground',s.id),s.id)}}
function ropeTo(x,y,z){const c=third?[lerp(ppos[0],pos[0],alpha),lerp(ppos[1],pos[1],alpha)+1.3,lerp(ppos[2],pos[2],alpha)]:[CAM[0]+CAMF[0]*.7+CAMR[0]*.42+CAMU[0]*-.05,CAM[1]+CAMF[1]*.7-.05*CAMU[1]+CAMR[1]*.42,CAM[2]+CAMF[2]*.7+CAMR[2]*.42];let a=[x,y,z];const N=12;for(let i=1;i<=N;i++){const k=i/N,b=[lerp(x,c[0],k),lerp(y,c[1],k*k*.5+k*.5),lerp(z,c[2],k)];strip(a,b,.008,[.05,.05,.05,1],0);a=b}}
// a thin line that always faces the camera
function strip(a,b,w,tn,k){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],e=[a[0]-CAM[0],a[1]-CAM[1],a[2]-CAM[2]],n=cross(d,e),l=Math.hypot(...n)||1,s=n.map(v=>v/l*w);emitQ([a[0]-s[0],a[1]-s[1],a[2]-s[2]],[b[0]-s[0],b[1]-s[1],b[2]-s[2]],[b[0]+s[0],b[1]+s[1],b[2]+s[2]],[a[0]+s[0],a[1]+s[1],a[2]+s[2]],T.white,2,2,14,14,k,LS,LB,1,tn,7)}
function drawBoat(e,x,y,z,al){const M=mSc(mRy(mTr(mId(),x,y+.2+(e.wet?Math.sin((tickN+al)*.08)*.02:0),z),e.pyaw+angDiff(e.yaw,e.pyaw)*al),1/16),wk=WOOD[e.wv||0].k,p=T[wk+'_planks'],oar=T[wk+'_side'];if(e.s)drawQ(mTr(mSc(mTr(M,0,.1,5.5),13),-.5,0,-.5),blockQuads(CHEST,2));bx(M,-8,-3,-14,8,0,14,p);bx(M,-10,-3,-14,-8,3,14,p);bx(M,8,-3,-14,10,3,14,p);bx(M,-8,-3,-16,8,3,-14,p);bx(M,-9,-3,14,9,3,16,p);for(const s of[-1,1]){const t=e.row?Math.sin((tickN+al)*.35):0,q=mRy(mRz(mTr(M,s*9,4,2),s*(-.45+Math.cos((tickN+al)*.35)*(e.row?.25:0))),s*t*.6);bx(q,s>0?-2:-18,-.5,-.5,s>0?18:2,.5,.5,oar);bx(q,s>0?12:-18,-1.5,-.3,s>0?18:-12,1.5,.3,p)}}
function drawCart(e,x,y,z,al){const M=mSc(mRx(mRy(mTr(mId(),x,y+.32,z),e.pyaw+angDiff(e.yaw,e.pyaw)*al),e.tilt||0),1/16),g=T.iron_block,o={tn:[.55,.56,.6,1]};bx(M,-8,-4,-10,8,-2,10,g,{...o});bx(M,-8,-4,-10,-6,6,10,g,o);bx(M,6,-4,-10,8,6,10,g,o);bx(M,-6,-4,-10,6,6,-8,g,o);bx(M,-6,-4,8,6,6,10,g,o);
  if(e.k){const f=e.k===3&&e.fuse>0;let s=11.9;if(f&&e.fuse<10)s*=1+(1-(e.fuse-al)/10)**4*.3;drawQ(mTr(mSc(mTr(M,0,e.k===4?-1:-1.9,0),s),-.5,0,-.5),blockQuads(e.k===1?CHEST:e.k===2?e.fuel>0?FURNACE_ON:FURNACE:e.k===3?TNT:HOPPER,e.k<3?0:e.k===4?3:0),f&&(e.fuse/5|0)%2===0?{k:11,tn:[1,1,1,.75]}:{})}}
