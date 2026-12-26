// ---------- Camera ----------
let third=0,CAM=[0,60,0],fovM=1,pfovM=1,caveK=1,hideUI=false,armY=0,armP=0,parmY=0,parmP=0,frameI=0,title=true,deadT=0,underK=0,mvpM=null,shotCb=null;
const SUN=[0,1,0],to4=m=>new Float32Array([m[0],m[4],m[8],0,m[1],m[5],m[9],0,m[2],m[6],m[10],0,m[3],m[7],m[11],1]);
function sunAt(t){const a=sunAngle((t%24000+24000)%24000)*Math.PI*2,x=-Math.sin(a),y=Math.cos(a),n=Math.hypot(x,y,.25);SUN[0]=x/n;SUN[1]=y/n;SUN[2]=.25/n}
// things of the camera that change with the 20 steps a second
function camTick(){pfovM=fovM;let t=1;if(!pl.dead&&!title){t=((pl.sprint?1.3:1)*(1+.2*hasEf('speed'))*Math.max(0,1-.15*hasEf('slow'))+1)/2;if(pl.fly)t*=1.1;if(useKind==='bow'&&pl.useT>0){const p=Math.min(1,(pl.useMax-pl.useT)/20);t*=1-p*p*.15}if(spying())t=.1}fovM+=(clamp(t,.1,1.5)-fovM)*.5;
  parmY=armY;parmP=armP;armY+=angDiff(yaw,armY)*.5;armP+=(pitch-armP)*.5;deadT=pl.dead?Math.min(20,deadT+1):0;
  const l=lightAt(CAM[0],CAM[1],CAM[2])>>4,deep=CAM[1]<topAt(fl(CAM[0]),fl(CAM[2]))-3,k=deep?clamp(l/9,.0,1):1;caveK+=(k-caveK)*.08}
let fovNow=1.2,autoQ=0; // field of view of the last picture (up and down), steps taken to draw faster
function camSet(al){const e=title?titleCam():camPos();let y=title?titleY:yaw,p=title?-.13:pitch;if(pl.sleep)e[1]=pos[1]+.35;if(third===2){y+=Math.PI;p=-p}const f=dirOf(y,p),r=[Math.cos(y),0,-Math.sin(y)],u=cross(r,f);CAM=e;
  if(third){let d=4;const b=[-f[0],-f[1],-f[2]];for(let i=0;i<8;i++){const o=[e[0]+(i&1?.1:-.1),e[1]+(i&2?.1:-.1),e[2]+(i&4?.1:-.1)],h=rayBlock(o,b,4,2);if(h&&h.t<d)d=h.t}d=Math.max(.2,d-.08);CAM=[e[0]+b[0]*d,e[1]+b[1]*d,e[2]+b[2]*d]}
  CAMF=f;CAMR=r;CAMU=u;let V=viewM(CAM,r,u,f),B=null;const ht=pl.hurtT-al;
  if(deadT>0)B=mRz(B||mId(),(40-8000/(deadT+al+200))*DEG);if(ht>0){const q=Math.sin((ht/10)**4*Math.PI)*14*DEG*opt.tilt;B=mRy(mRz(mRy(B||mId(),-pl.hurtDir),-q),pl.hurtDir)}
  if(opt.bob&&!third&&!pl.ride){const a=-lerp(pl.pwalk,pl.walk,al)*Math.PI,b=lerp(pl.pbob,pl.bob,al);if(b>1e-4)B=mRx(mRz(mTr(B||mId(),Math.sin(a)*b*.5,-Math.abs(Math.cos(a)*b),0),Math.sin(a)*b*3*DEG),Math.abs(Math.cos(a-.2)*b)*5*DEG)}
  if(B)V=mul(to4(B),V);skyAx=[[-V[2],-V[6],-V[10]],[V[0],V[4],V[8]],[V[1],V[5],V[9]]];return V}
let skyAx=[[0,0,-1],[1,0,0],[0,1,0]]; // axes of the camera with its sway, for the sky
// ---------- pictures with writing on them: signs and names ----------
const TP=prog(`#version 300 es
layout(location=0) in vec3 p;layout(location=1) in vec2 uv;uniform mat4 mvp;out vec2 v;void main(){v=uv;gl_Position=mvp*vec4(p,1.);}`,`#version 300 es
precision highp float;in vec2 v;uniform sampler2D tex;uniform vec3 col;out vec4 o;void main(){vec4 t=texture(tex,v);if(t.a<.05)discard;o=vec4(t.rgb*col,t.a);}`);
const wrote=new Map();let tpVao,tpB;onGL(()=>{wrote.clear();tpVao=gl.createVertexArray();tpB=gl.createBuffer();gl.bindVertexArray(tpVao);gl.bindBuffer(gl.ARRAY_BUFFER,tpB);gl.bufferData(gl.ARRAY_BUFFER,80,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);gl.vertexAttribPointer(1,2,gl.FLOAT,false,20,12);gl.bindVertexArray(null)});
function textTex(key,w,h,paint){let q=wrote.get(key);if(q){q.f=frameI;return q}const c=mkCv(w,h);paint(c.getContext('2d'));const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  wrote.set(key,q={t,f:frameI,w,h});if(wrote.size>90)for(const[k,v]of wrote)if(v.f<frameI-300){gl.deleteTexture(v.t);wrote.delete(k)}gl.bindTexture(gl.TEXTURE_2D,tex);return q}
function textQuad(q,P,L){gl.bindTexture(gl.TEXTURE_2D,q.t);const u=[0,1,1,1,1,0,0,0],a=new Float32Array(20);for(let i=0;i<4;i++){a.set(P[i],i*5);a[i*5+3]=u[i*2];a[i*5+4]=u[i*2+1]}gl.bindBuffer(gl.ARRAY_BUFFER,tpB);gl.bufferSubData(gl.ARRAY_BUFFER,0,a);gl.uniform3f(TP.u.col,L,L,L);gl.drawElements(gl.TRIANGLES,6,gl.UNSIGNED_INT,0)}
const FONT=n=>n+'px CubePixel,Silkscreen,sans-serif';
let signL=[],signT=-99;
function signCorners(x,y,z,m){let P;if(m&16){const q=turnQ([{p:[16,4.5,13.92,0,4.5,13.92,0,12.5,13.92,16,12.5,13.92],f:-1,c:-1}],m&3)[0].p;P=[0,3,6,9].map(i=>[q[i],q[i+1],q[i+2]])}else{const a=(m&15)/16*Math.PI*2,c=Math.cos(a),n=Math.sin(a);P=[[0,8.5],[16,8.5],[16,16.5],[0,16.5]].map(([X,Y])=>{const Z=.88;return[8+(X-8)*c-Z*n,Y,8+(X-8)*n+Z*c]})}return P.map(p=>[x+p[0]/16,y+p[1]/16,z+p[2]/16])}
const shine=(x,y,z)=>{const l=lightAt(x,y,z),d=clamp((SUN[1]+.16)/.36,.12,1);return clamp(.18+.9*Math.max((l>>4)/15*d,(l&15)/15),.18,1)};
function drawTexts(mvp){if(tickN-signT>10||tickN<signT){signT=tickN;signL=[];for(const[k,t]of tiles)if(t.t==='s'&&t.x.some(Boolean)){const p=unpack(k);if(Math.hypot(p[0]-CAM[0],p[1]-CAM[1],p[2]-CAM[2])<32)signL.push([p,t,k])}}
  if(!signL.length&&!NAMES.length)return;gl.useProgram(TP.p);gl.uniformMatrix4fv(TP.u.mvp,false,mvp);gl.uniform1i(TP.u.tex,0);gl.bindVertexArray(tpVao);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,QIB);
  for(const[p,t,k]of signL){if(get(...p)!==SIGN)continue;const q=textTex('s'+k+'|'+t.x.join('\n')+t.c,220,110,g=>{g.font=FONT(24);g.textAlign='center';g.textBaseline='middle';const c=t.c?DYES[t.c-1].c:[26,18,14];g.fillStyle=`rgb(${c})`;t.x.forEach((s,i)=>g.fillText(s,110,19+i*24,212))});textQuad(q,signCorners(...p,metaAt(...p)),t.c?shine(...p):1)}
  for(const[n,x,y,z]of NAMES){const w=Math.max(32,n.length*26+16),q=textTex('n'+n,w,32,g=>{g.fillStyle='rgba(0,0,0,.4)';g.fillRect(0,0,w,32);g.font=FONT(24);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(n,w/2,17,w-6)}),h=.16,s=h*w/32,r=CAMR,u=CAMU,P=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+r[0]*a*s+u[0]*b*h,y+r[1]*a*s+u[1]*b*h,z+r[2]*a*s+u[2]*b*h]);textQuad(q,P,1)}
  gl.bindVertexArray(null);gl.bindTexture(gl.TEXTURE_2D,tex)}
// ---------- outline of the block in view: only the edges of the whole shape ----------
const outC=new Map();
function outlineOf(S){const ax=i=>[...new Set(S.flatMap(a=>[a[i],a[i+3]]))].sort((a,b)=>a-b),A=[ax(0),ax(1),ax(2)],n=A.map(a=>a.length-1),O=(i,j,k)=>{if(i<0||j<0||k<0||i>=n[0]||j>=n[1]||k>=n[2])return 0;const x=(A[0][i]+A[0][i+1])/2,y=(A[1][j]+A[1][j+1])/2,z=(A[2][k]+A[2][k+1])/2;return S.some(a=>x>a[0]&&x<a[3]&&y>a[1]&&y<a[4]&&z>a[2]&&z<a[5])?1:0},L=[];
  for(let d=0;d<3;d++){const u=(d+1)%3,v=(d+2)%3;for(let j=0;j<A[u].length;j++)for(let k=0;k<A[v].length;k++){let from=-1;for(let i=0;i<=n[d];i++){let on=false;if(i<n[d]){const q=(a,b)=>{const c=[0,0,0];c[d]=i;c[u]=j+a;c[v]=k+b;return O(...c)},a=q(-1,-1),b=q(0,-1),c=q(-1,0),e=q(0,0),s=a+b+c+e;on=s===1||s===3||s===2&&a===e}
        if(on&&from<0)from=i;if(!on&&from>=0){const p=[0,0,0],r=[0,0,0];p[d]=A[d][from];r[d]=A[d][i];p[u]=r[u]=A[u][j];p[v]=r[v]=A[v][k];L.push([p,r]);from=-1}}}}return L}
function drawOutline(){const h=aim;if(!h||title||hideUI||pl.dead)return;const[x,y,z]=h.p,b=get(x,y,z);if(!b)return;const m=metaAt(x,y,z),ex=exW(b,m,x,y,z),k=(b*256+m)*256+ex;let L=outC.get(k);if(!L)outC.set(k,L=outlineOf(selBoxes(b,m,ex)));
  const c=[x+.5,y+.5,z+.5],d=Math.hypot(c[0]-CAM[0],c[1]-CAM[1],c[2]-CAM[2]),w=Math.max(.0022,d*Math.tan(opt.fov*DEG/2)/cv.height*2.1*Math.min(devicePixelRatio||1,2)*.55),q=(p,i)=>p+(p-.5)*.005+[x,y,z][i];LS=15;LB=0;for(const[a,e]of L)strip(a.map(q),e.map(q),w,[0,0,0,.5],12)}
const crC=new Map();
function drawCracks(al){if(!mine.p)return;const s=fl(lerp(mine.pk,mine.k,al)*10)-1;if(s<0)return;const[x,y,z]=mine.p,b=get(x,y,z);if(!b)return;const m=metaAt(x,y,z),ex=exW(b,m,x,y,z),k=((b*256+m)*256+ex)*10+Math.min(9,s);let L=crC.get(k);
  if(!L){L=[];for(const a of selBoxes(b,m,ex))for(const q of boxQ(a.map((v,i)=>v*16+(i<3?-.03:.03)),T.crack0+Math.min(9,s))){const p=q.p.map(v=>v/16);L.push({p:[p.slice(0,3),p.slice(3,6),p.slice(6,9),p.slice(9,12)],t:q.t,uv:q.uv.map(v=>clamp(v,0,16)),k:12,tn:[1,1,1,.72]})}crC.set(k,L)}
  lightFor(x+.5,y+1.02,z+.5);LK=0;drawQ(mTr(mId(),x,y,z),L)}
// round shadow under a creature or a thing
function spotShadow(x,y,z,r,a){const X=fl(x),Z=fl(z);let g=-1;for(let Y=fl(y+.01),i=0;i<4&&g<0;i++,Y--){const S=solidBoxes(X,Y,Z);if(!S)continue;for(const b of S)if(b[4]+Y<=y+.06&&b[4]+Y>g)g=b[4]+Y}if(g<0||y-g>3)return;const k=a*(1-(y-g)/3);if(k<.03)return;lightFor(x,g+.1,z);g+=.012;emitQ([x-r,g,z+r],[x+r,g,z+r],[x+r,g,z-r],[x-r,g,z-r],T.blob,0,0,16,16,12,LS,LB,1,[0,0,0,k],7)}
// ---------- rain, snow, lightning ----------
const RTOP=new Map();let rtT=0;
function precip(sec){if(rainK<=.01)return;if(tickN-rtT>12||tickN<rtT||RTOP.size>900){RTOP.clear();rtT=tickN}const R=opt.rainR,cx=fl(CAM[0]),cz=fl(CAM[2]),cy=CAM[1];
  for(let dz=-R;dz<=R;dz++)for(let dx=-R;dx<=R;dx++){const d=dx*dx+dz*dz;if(d>R*R+1)continue;const X=cx+dx,Z=cz+dz,k=Z*W+X;let q=RTOP.get(k);if(q===undefined){if(!loaded(X,Z))q=[999,0];else{const t=topAt(X,Z)+1;q=[t,rainsAt(X,t,Z)?1:snowsAt(X,t,Z)?2:0]}RTOP.set(k,q)}
    if(!q[1])continue;const y0=Math.max(q[0],fl(cy)-R),y1=cy+R;if(y0>=y1)continue;const snow=q[1]===2,h=ih(X,5,Z,17),ex=X+.5-CAM[0],ez=Z+.5-CAM[2],n=Math.hypot(ex,ez)||1,rx=-ez/n*.5,rz=ex/n*.5,s=(sec*(snow?1.1+h*.5:13+h*3)+h*16)%16,u=snow?Math.sin(sec*.7+h*20)*.15:0,a=((1-d/(R*R+1))*.5+.3)*rainK;lightFor(X+.5,Math.max(cy,y0)+.5,Z+.5);LB=Math.max(LB,2);const tn=snow?[1.25,1.25,1.25,a]:[1,1,1,a];
    const st=snow?1:2;for(let y=Math.floor((y0+s)/st)*st;y<y1+s;y+=st){const a0=Math.max(y0,y-s),b0=Math.min(y1,y+st-s);if(b0-a0<.02)continue;const v0=(1-(b0+s-y)/st)*16,v1=(1-(a0+s-y)/st)*16,x=X+.5+u,z=Z+.5;if(snow)emitQ([x-rx,a0,z-rz],[x+rx,a0,z+rz],[x+rx,b0,z+rz],[x-rx,b0,z-rz],T.snowf,0,v0,16,v1,12,LS,LB,1,tn,7);else{emitQ([x-rx,a0,z-rz],[x,a0,z],[x,b0,z],[x-rx,b0,z-rz],T.rain,0,v0,16,v1,12,LS,LB,1,tn,7);emitQ([x,a0,z],[x+rx,a0,z+rz],[x+rx,b0,z+rz],[x,b0,z],T.rain,16,v0,0,v1,12,LS,LB,1,tn,7)}}}}
// drops on the ground, sound of the rain (every step)
let rainV=0;
function rainTick(){let v=0;if(rainK>.05&&!title){const n=Math.ceil(26*rainK*rainK*partK),X=fl(CAM[0]),Z=fl(CAM[2]);for(let i=0;i<n;i++){const x=X+ri(21)-10,z=Z+ri(21)-10;if(!loaded(x,z))continue;const y=topAt(x,z);if(y>CAM[1]+10||y<CAM[1]-10||!rainsAt(x,y+1,z))continue;const S=solidBoxes(x,y,z),h=S&&S.length?Math.max(...S.map(a=>a[4])):8/9;if(get(x,y,z)===LAVA||get(x,y,z)===MAGMA||get(x,y,z)===CAMPFIRE)part('smoke',x+Math.random(),y+h+.05,z+Math.random(),0,.02,0,12);else part('splash',x+Math.random(),y+h+.05,z+Math.random(),0,.05,0,7)}
    const t=topAt(X,Z),b=rainsAt(X,t+1,Z);v=b?rainK*(CAM[1]>t?1:.35):0}rainV+=(v-rainV)*.1;ambRain(rainV)}
function drawBolt(){if(!bolt)return;const r=rng(bolt.s);LS=LB=15;for(let w=0;w<3;w++){let x=bolt.x,z=bolt.z,y=bolt.y;const top=Math.min(H+60,y+70);while(y<top){const h=5+r()*7,X=x+(r()-.5)*5,Z=z+(r()-.5)*5,Y=y+h;for(const q of[.32,.13])strip([x,y,z],[X,Y,Z],q*(1+w*.3),q>.2?[.55,.6,1,.35]:[1,1,1,1],q>.2?12:3);x=X;z=Z;y=Y}}}
// ---------- the hand ----------
const PI=Math.PI;
function posedL(m,id){const q=POSE.hand1[isFlat(id)?isHandy(id)?'tool':'flat':'block'],[r,t,s]=q;m=mTr(m,-t[0]/16,t[1]/16,t[2]/16);if(isFlat(id))m=mRz(mRy(m,-90*DEG),25*DEG);else m=mRy(m,135*DEG);return mTr(mSc(m,s),-.5,-.5,-.5)}
function drawHand(al){if(hideUI||spec()||third||pl.sleep||pl.dead||title||spying())return;const C=[CAMR[0],CAMU[0],-CAMF[0],CAM[0],CAMR[1],CAMU[1],-CAMF[1],CAM[1],CAMR[2],CAMU[2],-CAMF[2],CAM[2]];lightFor(...CAM);LK=0;LT=WHITE;if(pl.fire>0)LB=15;
  const B=mRy(mRx(C,(lerp(parmP,armP,al)-pitch)*.1),angDiff(parmY+angDiff(armY,parmY)*al,yaw)*.1),using=pl.useT>0;
  if(!hideUI)for(const h of[0,1]){if(using&&(useKind==='bow'||useKind==='cross')&&h!==useHand)continue;const id=h?shownO:shown||0,s0=held(h),it=id?(s0&&s0.id===id?s0:{id}):null,i=h?-1:1;if(!it&&(h||riding()||pl.ef.invis))continue;const eq=1-(h?lerp(poff,eoff,al):lerp(pequip,equip,al)),sw=h?0:lerp(pswing,swing,al),q=Math.sqrt(sw),s1=Math.sin(q*PI);let M=B;
    if(!it){M=mTr(M,.64-.3*s1,-.6+.4*Math.sin(q*2*PI)-.6*eq,-.72-.4*Math.sin(sw*PI));M=mRy(M,45*DEG);M=mRy(M,s1*70*DEG);M=mRz(M,-Math.sin(sw*sw*PI)*20*DEG);M=mRz(mTr(M,-1,3.6,3.5),120*DEG);M=mTr(mRy(mRx(M,200*DEG),-135*DEG),5.6,0,0);M=mSc(mTr(mSc(M,1/16),-5,2,0),1,-1,1);const v=T.p_sleeve;bx(M,-3,-10,-2,1,2,2,[v,v,v,T.p_skin,v,v]);const a=arm[1];if(a)bx(M,-3,-3.5,-2,1,2,2,armTile(IT[a.id].mt),{g:.95});continue}
    const use=using&&h===useHand?useKind:'',t=pl.useMax-pl.useT+al;
    if(id===MAP&&it.mp&&MAPS.has(it.mp)){holdMap(M,h,it,i,eq,sw);continue}
    if(id===CROSSBOW||isSpear(id)){drawItem(heldOwn(M,id,it,use,t,i,sw,eq),dispId(it,{use,draw:t}),{ench:shiny(it)});continue}
    if(id===SHIELD){const k=use==='block'?clamp((pl.blockT+al)/4,0,1):0;M=mTr(M,i*lerp(.62,.34,k),lerp(-.62,-.38,k)-.6*eq,lerp(-.86,-.8,k));M=mRz(mRy(mRx(M,lerp(-6,4,k)*DEG),i*lerp(-32,-14,k)*DEG),i*lerp(4,-7,k)*DEG);shieldModel(mSc(mRy(M,PI),1/22));continue}
    if(use==='eat'||use==='drink'){const f=pl.useT-al+1,g=f/pl.useMax;if(g<.8)M=mTr(M,0,Math.abs(Math.cos(f/4*PI)*.1),0);const k=1-Math.pow(clamp(g,0,1),27);M=mRz(mRx(mRy(mTr(M,k*.6*i,-k*.5,0),i*k*90*DEG),k*10*DEG),i*k*30*DEG)}
    else if(sw)M=mTr(M,-.4*s1*i,.2*Math.sin(q*2*PI),-.2*Math.sin(sw*PI));
    M=mTr(M,i*.56,-.52-.6*eq,-.72);
    if(use==='bow'){M=mRz(mRy(mRx(mTr(M,-.2785682*i,.18344387,.15731531),-13.935*DEG),35.3*i*DEG),-9.785*i*DEG);let p=t/20;p=Math.min(1,(p*p+p*2)/3);if(p>.1)M=mTr(M,0,Math.sin((t-.1)*1.3)*(p-.1)*.004,0);M=mRy(mSc(mTr(M,0,0,p*.04),1,1,1+p*.2),-45*i*DEG)}
    else if(use==='brush')M=mRz(mRx(mTr(M,-.2*i+Math.sin(t*.63)*.1,.08,-.1),-18*DEG),Math.sin(t*.63)*24*DEG);
    else if(!use&&sw){M=mRy(M,i*(45-20*Math.sin(sw*sw*PI))*DEG);M=mRy(mRx(mRz(M,-20*s1*i*DEG),-80*s1*DEG),-45*i*DEG)}
    drawItem(h?posedL(M,id):posed(M,'hand1',id),dispId(it,{use,draw:t,cast:bob&&!bob.dead&&bob.hd===h}),{ench:shiny(it)})}
  // flames in front of the eyes
  if(pl.fire>0&&survival()&&!pl.ef.fireres){LS=LB=15;for(let i=0;i<2;i++){const s=i*2-1,M=mRy(mTr(C,-s*.24,-.3,0),s*10*DEG),q=(tickN+i*2>>1)%4,p=(a,b)=>mPt(M,a,b,-.5);emitQ(p(-.5,-.55),p(.5,-.55),p(.5,.3),p(-.5,.3),T.fire0+q,0,0,16,16,3,15,15,1,WHITE,7)}}}
const riding=()=>pl.ride&&pl.ride.t==='boat'&&(inp.f||inp.s);
// ---------- the player seen from outside ----------
function drawSelf(al){if(!third||spec()||title||pl.sleep)return;let x=lerp(ppos[0],pos[0],al),y=lerp(ppos[1],pos[1],al),z=lerp(ppos[2],pos[2],al);if(pl.ride){const e=pl.ride;x=lerp(e.pp[0],e.p[0],al);y=lerp(e.pp[1],e.p[1],al)+seatY(e);z=lerp(e.pp[2],e.p[2],al)}lightFor(x,y+1,z);if(pl.fire>0)LB=15;LK=pl.hurtT>0||pl.dead?4:0;LT=WHITE;const by=pl.pbody+angDiff(pl.bodyYaw,pl.pbody)*al;let M=mRy(mTr(mId(),x,y,z),by);if(deadT)M=mRz(M,Math.min(1,Math.sqrt((deadT+al)/20*1.6))*PI/2);
  const s=lerp(pl.plimb,pl.limb,al),a=pl.limbA,us=pl.useT>0?useKind:'';GHOST=!!pl.ef.invis;drawFigure(mSc(M,1/16*.9375),{low:lerp(pl.plow||0,pl.low||0,al),wet:pl.water>0,A:[Math.cos(s*.6662)*1.4*a,Math.cos(s*.6662+PI)*1.4*a],hy:clamp(angDiff(yaw,by),-1.4,1.4),hp:pitch,t:tickN+al,pose:pl.pose,item:[held(0),held(1)],arm,sw:lerp(pswing,swing,al),use:us==='drink'?'eat':us,useHand,draw:pl.useMax-pl.useT,ride:pl.ride?pl.ride.t||'mob':'',lm:s,cast:!!bob&&!bob.dead});GHOST=false;LK=0;if(pl.fire>0)drawFlames(x,y,z,1.3,2)}
// ---------- shadow map ----------
let shM=new Float32Array(16),shOn=false;
function shadowPass(){const S=SUN,f=[-S[0],-S[1],-S[2]];let r=cross(f,[0,0,1]);const n=Math.hypot(...r);r=r.map(v=>v/n);const u=cross(r,f),R=opt.shR,D=180,dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],st=2*R/SHN,cr=Math.round(dot(r,CAM)/st)*st,cu=Math.round(dot(u,CAM)/st)*st,cf=dot(f,CAM);
  shM=new Float32Array([r[0]/R,u[0]/R,f[0]/D,0,r[1]/R,u[1]/R,f[1]/D,0,r[2]/R,u[2]/R,f[2]/D,0,-cr/R,-cu/R,-cf/D,1]);
  gl.bindFramebuffer(gl.FRAMEBUFFER,shFb);gl.viewport(0,0,SHN,SHN);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(ZP.p);gl.uniformMatrix4fv(ZP.u.mvp,false,shM);gl.uniform1i(ZP.u.tex,0);gl.uniform2f(ZP.u.scl,1/256,1/32768);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);
  const cx=fl(CAM[0]/16),cz=fl(CAM[2]/16),N=Math.ceil(R/16)+1;for(let z=-N;z<=N;z++)for(let x=-N;x<=N;x++){const c=inW(cx+x,cz+z)?chunks.get(ckey(cx+x,cz+z)):null;if(!c||!c.shown)continue;for(let s=0;s<8;s++){const m=c.m[s];if(!m||!m.n)continue;const q=[c.cx*16+8,s*16+8,c.cz*16+8],a=dot(r,q)-cr,b=dot(u,q)-cu;if(Math.abs(a)>R+14||Math.abs(b)>R+14)continue;gl.bindVertexArray(m.vao);gl.uniform3f(ZP.u.org,c.cx*16,s*16,c.cz*16);gl.drawElements(gl.TRIANGLES,m.n*6,gl.UNSIGNED_INT,0)}}
  gl.disable(gl.POLYGON_OFFSET_FILL)}
// ---------- one picture ----------
function common(P,sec){gl.useProgram(P.p);const U=P.u;if(U.sunDir)gl.uniform3fv(U.sunDir,SUN);if(U.uTime)gl.uniform1f(U.uTime,sec);if(U.cloudX)gl.uniform1f(U.cloudX,performance.now()*7e-4%1e6);if(U.rain)gl.uniform1f(U.rain,rainK);if(U.flash)gl.uniform1f(U.flash,opt.flash?flashK:0);if(U.gammaK)gl.uniform1f(U.gammaK,opt.gamma);if(U.cam)gl.uniform3fv(U.cam,CAM);if(U.caveF)gl.uniform1f(U.caveF,caveK);if(U.under)gl.uniform1i(U.under,underK)}
const setMvp=m=>gl.uniformMatrix4fv(P_.u.mvp,false,m);
function drawFrame(al,now){
  resize();frameI++;const sec=now/1000%7200,w=cv.width,h=cv.height,V=camSet(al);sunAt(dayT+al);const X=fl(CAM[0]),Y=fl(CAM[1]),Z=fl(CAM[2]);underK=surf(X,Y,Z,false)>CAM[1]-Y?1:surf(X,Y,Z,true)>CAM[1]-Y?2:0;if(pl.ef.blind&&!title)underK=3;
  const F=opt.fov*DEG*lerp(pfovM,fovM,al)*(underK===1?.87:1),asp=w/h,fv=fovNow=asp<1?2*Math.atan(Math.tan(F/2)*Math.min(1.25,1/Math.sqrt(asp))):F,mvp=mul(persp(fv,asp,.05,RD*16*2+260),V);mvpM=mvp;frameMaps=[];findVisible(mvp,CAM);triN=0;drawN=0;
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
  const sh=opt.shadow&&!(opt.quality==='auto'&&autoQ)&&SUN[1]>.06&&rainK<.9&&underK<2;if(sh&&(!shOn||frameI%2===0))shadowPass();shOn=sh;
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  common(P_,sec);const U=P_.u,nv=pl.ef.night?Math.min(1,pl.ef.night.t/100):0;setMvp(mvp);gl.uniform1i(U.tex,0);gl.uniform1i(U.shm,1);gl.uniform1f(U.shOn,sh?1:0);gl.uniformMatrix4fv(U.shMat,false,shM);gl.uniform1f(U.fogEnd,Math.max(40,RD*16-4));gl.uniform1f(U.nv,title?0:nv);gl.uniform4fv(U.fireUV,tuv(T.fire0));gl.uniform4fv(U.lavaUV,tuv(T.lava));
  drawSections(P_,false);
  common(SP,sec);gl.uniform3fv(SP.u.camF,skyAx[0]);gl.uniform3fv(SP.u.camR,skyAx[1]);gl.uniform3fv(SP.u.camU,skyAx[2]);gl.uniform1f(SP.u.tanH,Math.tan(fv/2));gl.uniform1f(SP.u.aspect,asp);if(SP.u.moonP)gl.uniform1f(SP.u.moonP,fl(dayT/24000)%8);gl.bindVertexArray(skyVao);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  gl.useProgram(P_.p);NAMES.length=0;const far=Math.min(96,RD*16)**2;
  if(opt.blob){gl.depthMask(false);for(const m of mobs)if((m.p[0]-CAM[0])**2+(m.p[2]-CAM[2])**2<1600&&!m.dead&&!mobFx(m,'invis'))spotShadow(lerp(m.pp[0],m.p[0],al),lerp(m.pp[1],m.p[1],al),lerp(m.pp[2],m.p[2],al),m.w*1.25*(m.age<0?.5:1),.5);const nr=nearLots()*2.4;for(const e of ents)if((e.t==='item'||e.t==='xp')&&(e.p[0]-CAM[0])**2+(e.p[2]-CAM[2])**2<nr)spotShadow(lerp(e.pp[0],e.p[0],al),lerp(e.pp[1],e.p[1],al),lerp(e.pp[2],e.p[2],al),.16,.6);if(third&&!title&&!pl.sleep&&!pl.ef.invis&&!spec())spotShadow(lerp(ppos[0],pos[0],al),lerp(ppos[1],pos[1],al),lerp(ppos[2],pos[2],al),.42,.5);flushDyn(P_);gl.depthMask(true)}
  for(const m of mobs)if((m.p[0]-CAM[0])**2+(m.p[2]-CAM[2])**2<far&&seen(m.p,m.h+1))try{drawMob(m,al)}catch(e){oops(e);GHOST=false;SINK=null}drawEnts(al);drawExtras(al);drawSelf(al);flushDyn(P_);
  drawTexts(mvp);drawPics(mvp,al);gl.useProgram(P_.p);gl.depthMask(false);drawCracks(al);drawOutline();flushDyn(P_);gl.depthMask(true);if(underK===1)drawParts(al),flushDyn(P_);
  drawSections(P_,true);gl.depthMask(false);if(underK!==1)drawParts(al);if(underK<1)precip(sec);drawBolt();flushDyn(P_);gl.depthMask(true);
  drawHand(al);if(dyN){gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniform1f(U.shOn,0);const HM=mul(persp(70*DEG,asp,.05,100),V);flushDyn(P_,HM);drawHandMaps(HM)}
  gl.disable(gl.BLEND);gl.bindVertexArray(null);if(shotCb){const f=shotCb;shotCb=null;f()}}
// the slow look around behind the title: above the ground where the player stands
let ttlY=0;function titleCam(){const x=fl(pos[0]),z=fl(pos[2]);let t=SEA;for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)t=Math.max(t,topAt(x+i*5,z+j*5)-Math.max(0,Math.hypot(i,j)*5-8)*.35);t+=4;ttlY=Math.abs(ttlY-t)>20||!ttlY?t:lerp(ttlY,t,.03);return[pos[0],ttlY,pos[2]]}
// a creature behind the camera is not drawn
const seen=(p,r)=>{const x=p[0]-CAM[0],y=p[1]+r*.5-CAM[1],z=p[2]-CAM[2];return x*CAMF[0]+y*CAMF[1]+z*CAMF[2]>-r-1};
