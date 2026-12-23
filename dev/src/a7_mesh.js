// ---------- Meshing: one 16 x 16 x 16 section at a time, from a copy with a one-block border ----------
const PN=18,PA=PN*PN,PB=new Uint16Array(PN*PA),PM=new Uint8Array(PN*PA),PL=new Uint8Array(PN*PA),OF=[1,-1,PA,-PA,PN,-PN];
// per face and corner: the two side cells and the diagonal cell next to the cell in front of the face
const CORN=FACES.map(f=>f.c.map(c=>{const ax=[0,1,2].filter(i=>f.d[i]===0),mk=(a,b)=>{const v=[0,0,0];if(a)v[ax[0]]=c[ax[0]]?1:-1;if(b)v[ax[1]]=c[ax[1]]?1:-1;return v[0]+v[2]*PN+v[1]*PA};return[mk(1,0),mk(0,1),mk(1,1)]}));
const VBYTES=20,BUFQ=60000,OB=new ArrayBuffer(BUFQ*80),TB=new ArrayBuffer(16000*80);
const mkOut=b=>({b,i:new Int16Array(b),u:new Uint16Array(b),c:new Uint8Array(b),n:0,max:b.byteLength/80|0});
const OUT=mkOut(OB),OUTT=mkOut(TB);
const WATC={def:[63,118,228],swamp:[84,120,96],cold:[61,87,214],warm:[50,172,214]};
// grass, leaf and water colours of a chunk, blended over the neighbouring columns
function columnColours(c){const o=c.col=new Uint8Array(256*9),q=new Float32Array(9);
  for(let z=0;z<16;z++)for(let x=0;x<16;x++){q.fill(0);let n=0;for(let dz=-4;dz<=4;dz+=2)for(let dx=-4;dx<=4;dx+=2){const X=c.cx*16+x+dx,Z=c.cz*16+z+dz,k=chunkAt(X,Z)||c,b=BIO[k.bio[(Z&15)<<4|X&15]],w=b.k==='swamp'?WATC.swamp:b.t<.15?WATC.cold:b.t>.9?WATC.warm:WATC.def;for(let i=0;i<3;i++){q[i]+=b.g[i];q[3+i]+=b.l[i];q[6+i]+=w[i]}n++}
    const j=(z<<4|x)*9;for(let i=0;i<9;i++)o[j+i]=q[i]/n}}
function fillPad(c,s){win(c.cx,c.cz);
  for(let py=0;py<PN;py++){const y=s*16+py-1,o0=py*PA;if(y<0){PB.fill(BEDROCK,o0,o0+PA);PM.fill(0,o0,o0+PA);PL.fill(0,o0,o0+PA);continue}if(y>=H){PB.fill(0,o0,o0+PA);PM.fill(0,o0,o0+PA);PL.fill(240,o0,o0+PA);continue}
    for(let pz=0;pz<PN;pz++){const z=pz-1,cz=z<0?0:z>15?2:1,r=(y<<8)|((z&15)<<4),o=o0+pz*PN;const m=WC[cz*3+1],a=WC[cz*3],e=WC[cz*3+2];
      if(m){PB.set(m.b.subarray(r,r+16),o+1);PM.set(m.w.subarray(r,r+16),o+1);PL.set(m.l.subarray(r,r+16),o+1)}else{PB.fill(STONE,o+1,o+17);PM.fill(0,o+1,o+17);PL.fill(0,o+1,o+17)}
      if(a){PB[o]=a.b[r+15];PM[o]=a.w[r+15];PL[o]=a.l[r+15]}else{PB[o]=STONE;PM[o]=0;PL[o]=0}
      if(e){PB[o+17]=e.b[r];PM[o+17]=e.w[r];PL[o+17]=e.l[r]}else{PB[o+17]=STONE;PM[o+17]=0;PL[o+17]=0}}}}
let pgI=0;const padG=(dx,dy,dz)=>{const j=pgI+dx+dz*PN+dy*PA;gM=PM[j];return PB[j]};
// ---------- fluids ----------
const isWat=b=>WLOG[b]===1;
const lvlH=m=>m===0||m>=8?8/9:(8-m)/9;
function fluidH(i,lava){const b=PB[i],same=lava?b===LAVA:isWat(b);if(!same)return SOLID[b]?-1:0;const u=PB[i+PA];if(lava?u===LAVA:isWat(u))return 1;return lava||b===WATER?lvlH(PM[i]):8/9}
// height of the surface at one corner: the average of the four cells that meet there, deep cells count more
function cornerH(i,dx,dz,lava){let s=0,n=0;for(const o of[0,dx,dz*PN,dx+dz*PN]){const h=fluidH(i+o,lava);if(h>=1)return 1;if(h<0)continue;if(h>=.8){s+=h*10;n+=10}else{s+=h;n++}}return n?s/n:8/9}
function flowOf(i,lava){const h0=fluidH(i,lava);let x=0,z=0;for(let f=0;f<4;f++){const o=F4[f][0]+F4[f][1]*PN,h=fluidH(i+o,lava);let d=0;if(h<0)continue;if(h===0){if(!SOLID[PB[i+o]]){const u=fluidH(i+o-PA,lava);d=u>0?h0-(u-8/9):0}}else d=h0-h;x+=F4[f][0]*d;z+=F4[f][1]*d}
  if(Math.abs(x)+Math.abs(z)<.001)return 0;return 1+((Math.round(Math.atan2(z,x)/6.28319*32)+32)&31)}
const NOTINT=[255,255,255];
function meshSec(c,s){
  if(!c.col)columnColours(c);fillPad(c,s);OUT.n=OUTT.n=0;
  const CC=c.col,aos=[0,0,0,0],sl=[0,0,0,0],bl=[0,0,0,0];let solidN=0;
  const tr=(ti,j)=>ti===0?NOTINT:ti===1?[CC[j],CC[j+1],CC[j+2]]:ti===2?[CC[j+3],CC[j+4],CC[j+5]]:ti===3?[CC[j+6],CC[j+7],CC[j+8]]:TCOL[ti];
  for(let y=0;y<16;y++)for(let z=0;z<16;z++){let i=(y+1)*PA+(z+1)*PN+1;for(let x=0;x<16;x++,i++){
    const b=PB[i];if(!b)continue;const m=PM[i],sh=SHP[b],k0=b<<8|m,cj=(z<<4|x)*9;
    if(OPQ[b])solidN++;
    if(sh===0){
      const kind=KIND[b],O=kind===5||kind===9?OUTT:OUT,ti=TI[k0],col=tr(ti,cj),rot=FROT[k0];
      for(let f=0;f<6;f++){const n=i+OF[f],nb=PB[n];if(OPQ[nb])continue;if(TRC[b]&&nb===b&&(b===LEAVES?f&1:b!==STAINED||PM[n]===m))continue;
        const fs=PL[n]>>4,fb=PL[n]&15,CR=CORN[f];
        for(let k=0;k<4;k++){const q=CR[k],a=n+q[0],e=n+q[1],d=n+q[2],oa=OPQ[PB[a]],oe=OPQ[PB[e]],od=OPQ[PB[d]];let ss=fs,sb=fb,cn=1;
          if(!oa){ss+=PL[a]>>4;sb+=PL[a]&15;cn++}if(!oe){ss+=PL[e]>>4;sb+=PL[e]&15;cn++}if(!od&&!(oa&&oe)){ss+=PL[d]>>4;sb+=PL[d]&15;cn++}
          aos[k]=oa&&oe?0:3-oa-oe-od;sl[k]=ss*17/cn|0;bl[k]=sb*17/cn|0}
        const t=FT[k0*6+f],u0=(t%AW)*1024+1,v0=(t/AW|0)*1024+1,u1=u0+1022,v1=v0+1022,r=rot>>f*2&3,st=aos[0]+aos[2]+(sl[0]+sl[2]+bl[0]+bl[2])*.004>=aos[1]+aos[3]+(sl[1]+sl[3]+bl[1]+bl[3])*.004?0:1;
        let o=O.n*40,cb=O.n*80;if(O.n>=O.max)continue;O.n++;const w=f|kind<<3,C=FACES[f].c;
        for(let kk=0;kk<4;kk++){const k=(kk+st)&3,cc=C[k];O.i[o]=(x+cc[0])*256;O.i[o+1]=(y+cc[1])*256;O.i[o+2]=(z+cc[2])*256;O.i[o+3]=w;
          const uk=k+r&3;O.u[o+4]=uk===0||uk===3?u0:u1;O.u[o+5]=uk<2?v1:v0;const cc0=cb+12;O.c[cc0]=sl[k];O.c[cc0+1]=bl[k];O.c[cc0+2]=aos[k]*85;O.c[cc0+3]=0;O.c[cc0+4]=col[0];O.c[cc0+5]=col[1];O.c[cc0+6]=col[2];O.c[cc0+7]=255;o+=10;cb+=20}}
      continue}
    if(sh!==3){ // model
      let ex=0;if(EXN[B[b].sh]){pgI=i;ex=exOf(b,m,padG)}
      const Q=modelOf(b,m,ex),own=PL[i],low=OPA[b]===15,O=KIND[b]===9?OUTT:OUT,sway=sh===1||sh===2,lit=EML[k0]>9?1:0;let jx=0,jz=0;
      if(sh===1&&(b===TALLGRASS||b===FERN||b===FLOWERS||b===FLOWER_Y||b===FLOWER_R||b===DPLANT)){const h=ih(c.cx*16+x,0,c.cz*16+z,3);jx=((h*16|0)-7.5)*6;jz=((h*256|0)%16-7.5)*6}
      for(let q=0;q<Q.length;q+=25){const f=Q[q+21],cf=Q[q+22];let L=own;if(cf>=0){const n=i+OF[cf];if(OPQ[PB[n]]||(b===SLIMEB||b===HONEYBL)&&PB[n]===b)continue;L=PL[n]}else if(low)L=PL[i+PA];
        const kind=Q[q+23],col=tr(Q[q+24],cj),ls=(L>>4)*17,lb=lit?Math.max(220,(L&15)*17):(L&15)*17;if(O.n>=O.max)break;let o=O.n*40,cb=O.n*80;O.n++;
        for(let k=0;k<4;k++){const sw=kind===6&&(sway?k>1:1)?1:0;O.i[o]=x*256+Q[q+k*3]+jx;O.i[o+1]=y*256+Q[q+k*3+1];O.i[o+2]=z*256+Q[q+k*3+2]+jz;O.i[o+3]=f|kind<<3|sw<<7;O.u[o+4]=Q[q+12+k*2];O.u[o+5]=Q[q+13+k*2];
          const c0=cb+12;O.c[c0]=ls;O.c[c0+1]=lb;O.c[c0+2]=255;O.c[c0+3]=0;O.c[c0+4]=col[0];O.c[c0+5]=col[1];O.c[c0+6]=col[2];O.c[c0+7]=255;o+=10;cb+=20}}
      if(!WLOG[b])continue}
    // water and lava
    const lava=b===LAVA,O=lava?OUT:OUTT,kind=lava?7:2,col=lava?NOTINT:tr(3,cj),t=lava?T.lava:T.water,u0=(t%AW)*1024+1,v0=(t/AW|0)*1024+1;
    const up=PB[i+PA],full=lava?up===LAVA:isWat(up),h=full?[1,1,1,1]:[cornerH(i,-1,-1,lava),cornerH(i,1,-1,lava),cornerH(i,-1,1,lava),cornerH(i,1,1,lava)],fw=flowOf(i,lava)||(m>=8?33:0);
    for(let f=0;f<6;f++){const n=i+OF[f],nb=PB[n];if(lava?nb===LAVA:isWat(nb))continue;if(f===2?full:OPQ[nb])continue;if(f===2&&OPQ[nb]&&h[0]>=1)continue;
      const L=f===2&&OPQ[nb]?PL[i]:PL[n],ls=(Math.max(L>>4,f===2?PL[i]>>4:0))*17,lb=lava?255:(L&15)*17,C=FACES[f].c;if(O.n>=O.max)break;let o=O.n*40,cb=O.n*80;O.n++;const fx=f===2?fw:fw?33:0;
      for(let k=0;k<4;k++){const cc=C[k],hh=cc[1]?h[cc[0]+cc[2]*2]:0;let X=x+cc[0],Z=z+cc[2];if(f!==2&&f!==3){X-=DIRS[f][0]*.002;Z-=DIRS[f][2]*.002}O.i[o]=X*256;O.i[o+1]=(y+hh)*256;O.i[o+2]=Z*256;O.i[o+3]=f|kind<<3|fx<<7;O.u[o+4]=u0+(k===1||k===2?1022:0);O.u[o+5]=v0+(f===2||f===3?(k<2?1022:0):(1-hh)*1022);
        const c0=cb+12;O.c[c0]=ls;O.c[c0+1]=lb;O.c[c0+2]=255;O.c[c0+3]=0;O.c[c0+4]=col[0];O.c[c0+5]=col[1];O.c[c0+6]=col[2];O.c[c0+7]=255;o+=10;cb+=20}}
  }}
  uploadSec(c,s);if(!c.vis)c.vis=new Array(8).fill(null);c.vis[s]=solidN<256?null:openFaces()}
// which sides of the section can see each other through it (for skipping hidden caves): one byte per side
const VQ=new Int16Array(4096),VSTD=new Uint8Array(PN*PA);
function openFaces(){const r=new Uint8Array(6);VSTD.fill(0);
  for(let y=0;y<16;y++)for(let z=0;z<16;z++)for(let x=0;x<16;x++){const s=(y+1)*PA+(z+1)*PN+x+1;if(VSTD[s]||OPQ[PB[s]])continue;let h=0,t=0,mk=0;VQ[t++]=s;VSTD[s]=1;
    while(h<t){const i=VQ[h++],Y=i/PA|0,q=i-Y*PA,Z=q/PN|0,X=q-Z*PN;for(let f=0;f<6;f++){if(f===0?X===16:f===1?X===1:f===2?Y===16:f===3?Y===1:f===4?Z===16:Z===1){mk|=1<<f;continue}const n=i+OF[f];if(!VSTD[n]&&!OPQ[PB[n]]){VSTD[n]=1;VQ[t++]=n}}}
    for(let f=0;f<6;f++)if(mk>>f&1)r[f]|=mk;if(r[0]===63)return null}
  return r}
