// ---------- Small pictures painted on 2D canvases: items in slots, the figure in the bag, hearts and other signs ----------
const mkCv=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const tileCv=new Map();
// one tile as a 16 x 16 canvas; tn colours the texels marked for it (all of them when full), s darkens
function tileC(t,tn,s=1,full=false){const S=Math.round(clamp(s,0,1.2)*24),k=t+'|'+(tn===WHITE||!tn?'':(tn[0]*99|0)+','+(tn[1]*99|0)+','+(tn[2]*99|0)+','+((tn[3]??1)*20|0))+'|'+S+(full?'f':'');let c=tileCv.get(k);if(c)return c;
  c=mkCv(16);const g=c.getContext('2d'),im=g.createImageData(16,16),D=im.data,X=(t%AW)*16,Y=(t/AW|0)*16,q=S/24;for(let y=0;y<16;y++)for(let x=0;x<16;x++){const i=((Y+y)*APX+X+x)*4,o=(y*16+x)*4,a=AT[i+3],m=tn&&(full||a>200&&a<245);for(let j=0;j<3;j++)D[o+j]=AT[i+j]*(m?tn[j]:1)*q;D[o+3]=full?a*(tn[3]??1):a>200?255:a}
  g.putImageData(im,0,0);if(tileCv.size>4000)tileCv.clear();tileCv.set(k,c);return c}
// quads collected by the model code, x to the right, y up, z towards the viewer
function facing(L){const P=[];for(const q of L){const[a,b,c,d]=q,ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const n=Math.hypot(nx,ny,nz);if(nz<=n*1e-3)continue;P.push([q,(a[2]+b[2]+c[2]+d[2])/4,clamp(.3-.1414*nx/n+.3231*ny/n+.8404*nz/n,.35,1)])}
  return P.sort((a,b)=>a[1]-b[1])}
const uvOf=q=>Array.isArray(q[5])?q[5]:[q[5],q[8],q[7],q[8],q[7],q[6],q[5],q[6]];
function paintQuads(g,L,ox,oy,S){g.save();g.imageSmoothingEnabled=false;const base=g.getTransform();
  for(const[q,,sh]of facing(L)){const[a,b,,d,t]=q,uv=uvOf(q),k=q[9],full=k===9||k===12,tn=q[10],im=tileC(t,tn===WHITE?null:tn,k===3||k===8?1:sh,full);
    const ua=uv[0],va=uv[1],d1=uv[2]-ua,e1=uv[3]-va,d2=uv[6]-ua,e2=uv[7]-va,D=d1*e2-d2*e1;if(!D)continue;const xa=ox+a[0]*S,ya=oy-a[1]*S,xb=(b[0]-a[0])*S,yb=-(b[1]-a[1])*S,xd=(d[0]-a[0])*S,yd=-(d[1]-a[1])*S;
    const m11=(xb*e2-xd*e1)/D,m12=(xd*d1-xb*d2)/D,m21=(yb*e2-yd*e1)/D,m22=(yd*d1-yb*d2)/D;g.setTransform(base);g.transform(m11,m21,m12,m22,xa-m11*ua-m12*va,ya-m21*ua-m22*va);
    const u0=Math.min(uv[0],uv[2],uv[4],uv[6]),v0=Math.min(uv[1],uv[3],uv[5],uv[7]),w=Math.max(uv[0],uv[2],uv[4],uv[6])-u0,h=Math.max(uv[1],uv[3],uv[5],uv[7])-v0,px=Math.hypot(m11,m21)||1,py=Math.hypot(m12,m22)||1,ex=.3/px,ey=.3/py;g.drawImage(im,u0,v0,w,h,u0-ex,v0-ey,w+2*ex,h+2*ey)}
  g.restore()}
// the same with a depth for every point: for a body whose parts reach into each other
let zCv=null,zIm=null,zBuf=null;
function paintSolid(g,L,w,h,ox,oy,S){const n=w<260?2:1,zw=w*n,zh=h*n;ox*=n;oy*=n;S*=n;if(!zCv||zCv.width!==zw||zCv.height!==zh){zCv=mkCv(zw,zh);zIm=zCv.getContext('2d').createImageData(zw,zh);zBuf=new Float32Array(zw*zh)}const D=zIm.data;D.fill(0);zBuf.fill(-1e9);
  for(const[q,,sh]of facing(L)){const[a,b,,d,t]=q,uv=uvOf(q),k=q[9],full=k===9||k===12,tn=q[10]===WHITE?null:q[10],li=k===3||k===8?1:sh,X=(t%AW)*16,Y=(t/AW|0)*16,ta=full&&tn?tn[3]??1:1;
    const xa=ox+a[0]*S,ya=oy-a[1]*S,xb=(b[0]-a[0])*S,yb=(a[1]-b[1])*S,xd=(d[0]-a[0])*S,yd=(a[1]-d[1])*S,det=xb*yd-xd*yb;if(Math.abs(det)<1e-6)continue;const ds=yd/det,dr=-yb/det;
    const x0=Math.max(0,fl(xa+Math.min(0,xb)+Math.min(0,xd))),x1=Math.min(zw-1,fl(xa+Math.max(0,xb)+Math.max(0,xd))),y0=Math.max(0,fl(ya+Math.min(0,yb)+Math.min(0,yd))),y1=Math.min(zh-1,fl(ya+Math.max(0,yb)+Math.max(0,yd))),za=a[2],zb=b[2]-a[2],zd=d[2]-a[2],ua=uv[0],va=uv[1],ub=uv[2]-ua,vb=uv[3]-va,ud=uv[6]-ua,vd=uv[7]-va;
    for(let y=y0;y<=y1;y++){const px=x0+.5-xa,py=y+.5-ya,s0=(px*yd-py*xd)/det,r0=(py*xb-px*yb)/det;let lo=0,hi=x1-x0; // where this row is inside the face
     if(ds){const p=-s0/ds,q=(1-s0)/ds;lo=Math.max(lo,Math.min(p,q));hi=Math.min(hi,Math.max(p,q))}else if(s0<0||s0>1)continue;if(dr){const p=-r0/dr,q=(1-r0)/dr;lo=Math.max(lo,Math.min(p,q));hi=Math.min(hi,Math.max(p,q))}else if(r0<0||r0>1)continue;
     for(let x=Math.ceil(lo-1e-6),e=hi+1e-6;x<=e;x++){const s=s0+ds*x,r=r0+dr*x,i=y*zw+x0+x,z=za+s*zb+r*zd;if(z<zBuf[i])continue;
      const j=((Y+clamp(fl(va+s*vb+r*vd),0,15))*APX+X+clamp(fl(ua+s*ub+r*ud),0,15))*4,al=AT[j+3];if(al<8)continue;const m=tn&&(full||al>200&&al<245),o=i*4,A=full?al*ta/255:al>200?1:al/255,c0=AT[j]*(m?tn[0]:1)*li,c1=AT[j+1]*(m?tn[1]:1)*li,c2=AT[j+2]*(m?tn[2]:1)*li;
      if(A>.95){D[o]=c0;D[o+1]=c1;D[o+2]=c2;D[o+3]=255;zBuf[i]=z}else{const B=D[o+3]/255*(1-A),T0=A+B;D[o]=(c0*A+D[o]*B)/T0;D[o+1]=(c1*A+D[o+1]*B)/T0;D[o+2]=(c2*A+D[o+2]*B)/T0;D[o+3]=T0*255}}}}
  zCv.getContext('2d').putImageData(zIm,0,0);g.imageSmoothingEnabled=true;g.drawImage(zCv,0,0,w,h)}
const collect=f=>{const L=[],o=SINK;SINK=L;try{f()}finally{SINK=o}return L};
// ---------- item icons ----------
const icons=new Map();
function icon(id,S){const k=id*1024+S;let c=icons.get(k);if(c)return c;c=mkCv(S);const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  if(isFlat(id)){const ti=tintOf(id),tn=ti?ti===1?[.57,.74,.35,1]:ti===2?[.47,.67,.18,1]:TCOL[ti].map(v=>v/255):null;g.drawImage(tileC(tileOf(id),tn),0,0,S,S)}
  else{const m=mTr(mSc(mRy(mRx(mId(),30*DEG),45*DEG),.625),-.5,-.5,-.5);paintQuads(g,collect(()=>drawQ(m,itemQuads(id))),S/2,S/2,S)}
  if(icons.size>3000)icons.clear();icons.set(k,c);return c}
// needles of the compass and the clock are drawn on top
function needle(g,id,x,y,S,lo){const u=S/16;let a;if(id===CLOCK)a=(sunAngle(dayT)*Math.PI*2);else{const w=lo||worldSpawn,dx=w[0]+.5-pos[0],dz=w[2]+.5-pos[2];a=-angDiff(Math.atan2(-dx,-dz),yaw)}
  g.save();g.translate(x+S/2,y+S/2);g.rotate(a);g.fillStyle=id===CLOCK?'#ffe27a':'#e23a2e';g.fillRect(-u*.75,-u*4,u*1.5,u*4);g.fillStyle=id===CLOCK?'#3a4a8a':'#d8d8d8';g.fillRect(-u*.75,0,u*1.5,u*3);g.restore()}
const glintC=new Map();
function glint(S){let c=glintC.get(S);if(c)return c;c=mkCv(S);const g=c.getContext('2d'),q=g.createLinearGradient(0,0,S,S);for(let i=0;i<=8;i++)q.addColorStop(i/8,i%2?'rgba(190,110,255,.62)':'rgba(120,60,220,.22)');g.fillStyle=q;g.fillRect(0,0,S,S);glintC.set(S,c);return c}
const shineC=new Map();
const shiny=s=>!!s.e||s.id===EGAPPLE||!!s.lo;
// things whose picture depends on what they carry
function ownIcon(s,S){const b=bs(s.id);if(b===BANNER){const c=mkCv(S),g=c.getContext('2d'),u=S/16;g.imageSmoothingEnabled=false;g.fillStyle='#17120e';g.fillRect(u*3,0,u*10,u*15);g.fillStyle='#8a6234';g.fillRect(u*3,0,u*10,u);g.drawImage(flagCv(vr(s.id),s.pt),u*4,u,u*8,u*13);return c}if(b===STAR&&s.fw){const q=DYES[s.fw.c[0]].c;return tileC(T.fw_star,[q[0]/200,q[1]/200,q[2]/200,1])}return null}
const ownIc=new Map(),iconOf=(s,S)=>{const b=bs(s.id);if(b===CROSSBOW&&s.ld)return icon(dispId(s),S);if(b!==BANNER&&!(b===STAR&&s.fw))return icon(s.id,S);const k=s.id+'|'+S+'|'+JSON.stringify(s.pt||s.fw&&s.fw.c[0]||0);let c=ownIc.get(k);if(!c){if(ownIc.size>400)ownIc.clear();ownIc.set(k,c=ownIcon(s,S))}return c};
// a stack at x,y in size S: picture, wear, count
function drawStack(g,s,x,y,S,f){if(!s)return;const ic=iconOf(s,S);g.drawImage(ic,x,y,S,S);if(shiny(s)){const k=(s.ld?dispId(s):s.id)*1024+S;let c=shineC.get(k);if(!c){c=mkCv(S);const q=c.getContext('2d');q.drawImage(ic,0,0);q.globalCompositeOperation='source-atop';q.drawImage(glint(S),0,0);shineC.set(k,c)}g.drawImage(c,x,y)}
  if(s.id===COMPASS||s.id===CLOCK)needle(g,s.id,x,y,S,s.lo);if(s.c&&bs(s.id)===BUNDLE){const u=S/16,k=clamp(bundleW(s)/64,0,1);g.fillStyle='#000';g.fillRect(x+2*u,y+13*u,13*u,2*u);g.fillStyle=k>=1?'#e2553a':'#5a8cf0';g.fillRect(x+2*u,y+13*u,Math.max(1,Math.round(13*k))*u,u)}const u=S/16,t=IT[s.id];if(t&&t.dur&&s.d>0){const r=clamp(1-s.d/t.dur,0,1);g.fillStyle='#000';g.fillRect(x+2*u,y+13*u,13*u,2*u);g.fillStyle=`hsl(${r*120|0} 100% 48%)`;g.fillRect(x+2*u,y+13*u,Math.max(1,Math.round(13*r))*u,u)}
  if(s.n>1||f&&f.n){const T0=f&&f.n!==undefined?String(f.n):String(s.n),fs=Math.max(8,Math.round(S*(S>=40*(devicePixelRatio||1)?.5:.42)/12)*12)||12;g.font=fs+'px CubePixel,Silkscreen,sans-serif';g.textAlign='right';g.textBaseline='alphabetic';const X=x+S+u*.8,Y=y+S+u*.2,o=Math.max(1,Math.round(fs/12));g.fillStyle='#242427';for(const[a,b]of[[1,1],[1,0],[0,1],[-1,0],[0,-1]])g.fillText(T0,X+a*o,Y+b*o);g.fillStyle=f&&f.col||'#fff';g.fillText(T0,X,Y)}}
// ---------- the player's figure in the bag ----------
function paintDoll(c,mx,my){const g=c.getContext('2d'),w=c.width,h=c.height;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);const S=h/2.5/16,hy=clamp(mx,-1.2,1.2),hp=clamp(my,-.7,.7);
  const L=collect(()=>{LK=0;LT=WHITE;let M=mRy(mRx(mId(),-hp*.35),Math.PI+hy*.5);drawFigure(M,{A:[Math.sin(tickN*.03)*.02,-Math.sin(tickN*.03)*.02],hy:hy*.5,hp:hp*.8,t:tickN,pose:0,item:[held(0),held(1)],arm,sw:0,lm:0})});paintSolid(g,L,w,h,w/2,h*.93,S)}
// ---------- signs of the status bars, 9 x 9 pixels ----------
const sprite=(rows,pal)=>{const c=mkCv(rows[0].length,rows.length),g=c.getContext('2d');rows.forEach((r,y)=>[...r].forEach((ch,x)=>{const q=typeof pal==='function'?pal(ch,x,y):pal[ch];if(q){g.fillStyle=q;g.fillRect(x,y,1,1)}}));return c};
const SPR_={};
// hearts: r red, p poisoned, w withering, z frozen, g golden (absorption), m of the animal you ride. x in the name: a world with one life, l: light one for the blinking, h: left half, k: right half
const HEARTC={r:['#ff1616','#ffd0d0','#b80f12'],p:['#949a1c','#e6ec8c','#5f640e'],w:['#171415','#8d8789','#070606'],z:['#86dcfa','#f2fdff','#4a9fca'],g:['#ffcf2e','#fff8cc','#c08a12'],m:['#ea5a30','#ffd9bc','#a5371a']};
{const HEART=['.kk...kk.','kRRk.kRRk','kRWRkRRRk','kRRRRRRRk','kRRRRRRDk','.kRRRRDk.','..kRRDk..','...kDk...','....k....'],ANGRY=['.kk...kk.','kRRk.kRRk','kRERkRERk','kRYEREYRk','kRRRRRRDk','.kRRRRDk.','..kRRDk..','...kDk...','....k....'];
 const mixW=(c,f)=>'#'+[1,3,5].map(i=>Math.round(lerp(parseInt(c.slice(i,i+2),16),255,f)).toString(16).padStart(2,'0')).join('');
 SPR_.hb=sprite(HEART,ch=>ch==='.'?null:ch==='k'?'#000000':'#373234');SPR_.hbw=sprite(HEART,ch=>ch==='.'?null:ch==='k'?'#ffffff':'#373234');
 for(const k in HEARTC)for(const hard of[0,1])for(const li of[0,1]){const f=li?.56:0,[R,W2,D]=HEARTC[k].map(c=>mixW(c,f)),P={R,W:W2,D,E:mixW(k==='w'?'#000000':k==='z'?'#14506e':k==='g'?'#6a3c06':'#4a0408',f),Y:mixW(k==='w'?'#e04040':'#fff2c0',f)},n='h'+k+(hard?'x':'')+(li?'l':''),A=hard?ANGRY:HEART;SPR_[n]=sprite(A,P);SPR_[n+'h']=sprite(A,(ch,x)=>x<=4?P[ch]:null);SPR_[n+'k']=sprite(A,(ch,x)=>x>=4?P[ch]:null)}
 // digits of the level, 5 x 7
 const DG=['.###.#...##..###.#.###..##...#.###.','..#...##....#....#....#....#..#####','.###.#...#....#..##..#...#...######','.###.#...#....#..##.....##...#.###.','...##..#.#.#..##...######....#....#','######....####.....#....##...#.###.','..##..#...#....####.#...##...#.###.','#####....#....#...#...#....#....#..','.###.#...##...#.###.#...##...#.###.','.###.#...##...#.####....#...#..##..'];
 DG.forEach((d,i)=>{const R=[0,1,2,3,4,5,6].map(y=>d.slice(y*5,y*5+5));for(const[k,c]of[['n','#80ff20'],['o','#000000']])SPR_[k+i]=sprite(R,{'#':c})});
 const MEAT=['....kkkk.','...kMMMMk','..kMWMMDk','..kMMMMDk','..kMMMDk.','.kkkMDk..','kBBkkk...','kBk......','.k.......'],mt=(M,W2,D,B2)=>ch=>ch==='M'?M:ch==='W'?W2:ch==='D'?D:ch==='B'?B2:null;SPR_.fb=sprite(MEAT,ch=>ch==='k'?'#1a0f08':ch==='.'?null:'#3a2416');
 for(const[k,a]of[['f',['#b8662e','#f2ba80','#8a4818','#efe6d6']],['u',['#7a8a3a','#c4d082','#566420','#d6dcae']]]){SPR_[k]=sprite(MEAT,mt(...a));SPR_[k+'h']=sprite(MEAT,(ch,x,y)=>x-y>=1?mt(...a)(ch):null)}
 const BUB=['..kkkk...','.kWw..k..','kWw....k.','kw.....k.','k......k.','.k....k..','..kkkk...'];SPR_.b=sprite(BUB,{k:'#2a5a9a',W:'#ffffff',w:'#9fd2ff','.':null});SPR_.bp=sprite(['..k..k...','.k....k..','k..kk..k.','..k..k...','k..kk..k.','.k....k..','..k..k...'],{k:'#6aa2da'});
 const ARM=['kk.....kk','kSkkkkkSk','kSWSSSDSk','.kSSSSDk.','.kSSSSDk.','.kSSSSDk.','.kSSSSDk.','.kkkkkkk.'],AR=(S,W2,D)=>ch=>ch==='k'?'#1a1714':ch==='S'?S:ch==='W'?W2:ch==='D'?D:null;SPR_.a=sprite(ARM,AR('#cfcfd2','#ffffff','#94949a'));SPR_.ab=sprite(ARM,AR('#3a3632','#3a3632','#3a3632'));SPR_.ah=sprite(ARM,(ch,x)=>x<=4||ch==='k'?AR('#cfcfd2','#ffffff','#94949a')(ch):ch==='.'?null:'#3a3632')}
