// ---------- Light: sky and block light 0..15, kept up to date by flooding only where something changed ----------
// cells of a 3 x 3 chunk window are numbered y<<12 | z<<6 | x with x and z in 0..47
const WC=new Array(9).fill(null),LQM=(1<<19)-1,LQ=new Int32Array(LQM+1),RQ=new Int32Array(LQM+1),RV=new Uint8Array(LQM+1),DP=[1,-1,4096,-4096,64,-64];
function win(cx,cz){for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const x=cx+dx,z=cz+dz;WC[(dz+1)*3+dx+1]=x<0||z<0||x>=NC||z>=NC?null:chunks.get(ckey(x,z))||null}}
const dirtyC=new Set(),urgent=new Set(); // chunks with sections to draw again
function mark(c,s,now){if(!c||s<0||s>7)return;c.dirty|=1<<s;dirtyC.add(c);if(now)urgent.add(c)}
// a cell changed: every section that can see it (its own and the ones it touches) has to be drawn again
function touch(p,now){const x=p&63,z=p>>6&63,y=p>>12,x0=(x-1)>>4,x1=(x+1)>>4,z0=(z-1)>>4,z1=(z+1)>>4,y0=(y-1)>>4,y1=(y+1)>>4;
  for(let cz=z0;cz<=z1;cz++)for(let cx=x0;cx<=x1;cx++){if(cx<0||cz<0||cx>2||cz>2)continue;const c=WC[cz*3+cx];if(c){mark(c,y0,now);if(y1!==y0)mark(c,y1,now)}}}
function spread(sh,qt,mk,tgt){
  const keep=sh?15:240;let qh=0;
  while(qh!==qt){const p=LQ[qh];qh=(qh+1)&LQM;
    const x=p&63,z=p>>6&63,y=p>>12,ci=(z>>4)*3+(x>>4),c=WC[ci],i=(y<<8)|((z&15)<<4)|(x&15),v=c.l[i]>>sh&15;if(v<2)continue;
    for(let d=0;d<6;d++){let c2=c,j;
      if(d===0){if(x===47)continue;if((x&15)===15){c2=WC[ci+1];j=i-15}else j=i+1}
      else if(d===1){if(x===0)continue;if((x&15)===0){c2=WC[ci-1];j=i+15}else j=i-1}
      else if(d===2){if(y===H-1)continue;j=i+256}else if(d===3){if(y===0)continue;j=i-256}
      else if(d===4){if(z===47)continue;if((z&15)===15){c2=WC[ci+3];j=i-240}else j=i+16}
      else{if(z===0)continue;if((z&15)===0){c2=WC[ci-3];j=i+240}else j=i-16}
      if(!c2||!(c2.lit||c2===tgt))continue;
      const o=OPA[c2.b[j]];if(o===15)continue;const nv=sh&&d===3&&v===15&&o===0?15:v-(o||1),q=c2.l[j];
      if(nv>(q>>sh&15)){c2.l[j]=q&keep|nv<<sh;const n=p+DP[d];LQ[qt]=n;qt=(qt+1)&LQM;if(mk)touch(n)}}}}
// a vine at the edge of a chunk holds on to something in the next one: only now, when that is there, one can see whether it does
function edgeVines(c){const b=c.b,w=c.w;for(let q=0;q<60;q++){const x=q<32?q&15:q<46?0:15,z=q<16?0:q<32?15:(q-32)%14+1;for(let y=Math.min(H-2,c.maxY);y>0;y--){const i=y<<8|z<<4|x;if(b[i]!==VINE)continue;const m=w[i],k=vineKeep(c.cx<<4|x,y,c.cz<<4|z,m);if(k===m)continue;if(k)w[i]=k;else{b[i]=AIR;w[i]=0;if(c.tick[y>>4]>0&&c.tick[y>>4]<255)c.tick[y>>4]--}}}}
// first light of a new chunk; its eight neighbours exist, the ones that are lit already exchange light with it
function lightChunk(c){
  if(GEN>1)edgeVines(c);win(c.cx,c.cz);const l=c.l,b=c.b,top=c.maxY;l.fill(0);l.fill(240,(top+1)<<8);
  for(let col=0;col<256;col++){let v=15;for(let i=(top<<8)|col;i>=0;i-=256){const o=OPA[b[i]];if(o===15)break;if(o||v<15){v-=o||1;if(v<=0)break}l[i]=v<<4}}
  let qt=0;const push=(x,y,z)=>{LQ[qt++]=y<<12|z<<6|x};
  for(let y=0;y<=top;y++)for(let z=0;z<16;z++){let i=(y<<8)|(z<<4);for(let x=0;x<16;x++,i++){const v=l[i]>>4;if(v<2)continue;const t=(v-1)<<4;
    if((x<15&&l[i+1]<t&&OPA[b[i+1]]<15)||(x>0&&l[i-1]<t&&OPA[b[i-1]]<15)||(z<15&&l[i+16]<t&&OPA[b[i+16]]<15)||(z>0&&l[i-16]<t&&OPA[b[i-16]]<15))push(x+16,y,z+16)}}
  // the light of a lamp reaches fourteen cells above the highest block, also over a chunk where everything is lower
  let high=0;for(const n of WC)if(n&&n.maxY>high)high=n.maxY;
  const NB=[[1,0],[-1,0],[0,1],[0,-1]],border=sh=>{for(const[dx,dz]of NB){const n=WC[(dz+1)*3+dx+1];if(!n||!n.lit)continue;const T=Math.min(H-1,sh?Math.max(top,n.maxY)+1:high+15);
    for(let y=0;y<=T;y++)for(let k=0;k<16;k++){const ax=dx>0?15:dx<0?0:k,az=dz>0?15:dz<0?0:k,bx=dx>0?0:dx<0?15:k,bz=dz>0?0:dz<0?15:k,p=l[(y<<8)|(az<<4)|ax]>>sh&15,q=n.l[(y<<8)|(bz<<4)|bx]>>sh&15;
      if(p>q+1)push(ax+16,y,az+16);else if(q>p+1)push(bx+16+dx*16,y,bz+16+dz*16)}}};
  border(4);spread(4,qt,false,c);qt=0;
  for(const i of c.src){const e=EML[b[i]<<8|c.w[i]];if(e>(l[i]&15)){l[i]=l[i]&240|e;push((i&15)+16,i>>8,(i>>4&15)+16)}}
  border(0);spread(0,qt,false,c);c.lit=true;litN++}
// is all light here that can reach this chunk? Only when the eight around it are lit as well; before that nothing that goes by the light may act
let litN=0;
function litRing(c){if(c.ringN===litN)return c.ringOk;c.ringN=litN;let ok=true;for(let i=0;i<9&&ok;i++){const x=c.cx+i%3-1,z=c.cz+(i/3|0)-1;if(inW(x,z)){const n=chunks.get(ckey(x,z));ok=!!n&&n.lit}}return c.ringOk=ok}
const litHere=(x,z)=>{const c=chunkAt(x,z);return !!c&&litRing(c)};
// a block changed from ob to nb: take the old light back, then let the remaining light flow in again
function relight(x,y,z,ob,nb,now,oe,ne){
  const c=chunkAt(x,z);if(!c||!c.lit)return;win(c.cx,c.cz);const p0=y<<12|((z&15)+16)<<6|((x&15)+16);touch(p0,now);
  const oo=OPA[ob],no=OPA[nb];
  for(const sh of[4,0]){if(oo===no&&(sh||oe===ne))continue;
    const keep=sh?15:240,i0=li(x,y,z);let qt=0,rh=0,rt=0;const em=[];
    RQ[rt]=p0;RV[rt++]=c.l[i0]>>sh&15;c.l[i0]&=keep;
    while(rh!==rt){const p=RQ[rh],v=RV[rh];rh=(rh+1)&LQM;const X=p&63,Z=p>>6&63,Y=p>>12;
      for(let d=0;d<6;d++){const nx=X+DIRS[d][0],ny=Y+DIRS[d][1],nz=Z+DIRS[d][2];if(nx<0||nz<0||nx>47||nz>47||ny<0||ny>=H)continue;const k=WC[(nz>>4)*3+(nx>>4)];if(!k||!k.lit)continue;
        const j=(ny<<8)|((nz&15)<<4)|(nx&15),q=k.l[j]>>sh&15;if(!q)continue;const n=p+DP[d];
        if(q<v||(sh&&d===3&&v===15&&q===15)){k.l[j]&=keep;touch(n);if(!sh&&EML[k.b[j]<<8|k.w[j]])em.push(n);RQ[rt]=n;RV[rt]=q;rt=(rt+1)&LQM}else{LQ[qt]=n;qt=(qt+1)&LQM}}}
    if(!sh){if(ne)em.push(p0);for(const p of em){const k=WC[(p>>10&3)*3+(p>>4&3)],j=(p>>12<<8)|((p>>6&15)<<4)|(p&15),e=EML[k.b[j]<<8|k.w[j]];if(e>(k.l[j]&15)){k.l[j]=k.l[j]&240|e;LQ[qt]=p;qt=(qt+1)&LQM}}}
    else if(y===H-1&&no<15){c.l[i0]=c.l[i0]&15|Math.max(0,15-no)<<4;LQ[qt]=p0;qt=(qt+1)&LQM}
    spread(sh,qt,true,null)}}

// ---------- Loading ground around the player: the nearest unfinished chunk always goes first ----------
let RD=7,OFFS=[],mi=0,pcx=-99,pcz=-99,genN=0;
function setRD(r){RD=r;OFFS=[];const q=Math.ceil(r);for(let z=-q;z<=q;z++)for(let x=-q;x<=q;x++){const d=Math.hypot(x,z);if(d<=r+.3)OFFS.push([x,z,d])}OFFS.sort((a,b)=>a[2]-b[2]);mi=0;pcx=-99}
const inW=(cx,cz)=>cx>=0&&cz>=0&&cx<NC&&cz<NC;
function addChunk(cx,cz){const c=genChunk(cx,cz);chunks.set(c.k,c);lcK=-1;genN++;let ms=0;for(let s=0;s<=c.maxY>>4;s++)ms|=1<<s;c.dirty=ms;c.full=ms;onChunk(c);return c}
function dropChunk(c){for(let s=0;s<8;s++)freeSec(c,s);chunks.delete(c.k);dirtyC.delete(c);urgent.delete(c);lcK=-1;litN++;onUnload(c)}
// one step towards showing chunk c; false when nothing is left to do for it
function advance(cx,cz){const c=chunks.get(ckey(cx,cz));if(c&&c.shown)return false;
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(!inW(cx+dx,cz+dz))continue;const n=chunks.get(ckey(cx+dx,cz+dz));if(n&&n.lit)continue;
    for(let ez=-1;ez<=1;ez++)for(let ex=-1;ex<=1;ex++){const x=cx+dx+ex,z=cz+dz+ez;if(inW(x,z)&&!chunks.has(ckey(x,z))){addChunk(x,z);return true}}
    lightChunk(n);return true}
  let s=0;while(s<8&&!(c.dirty>>s&1))s++;if(s<8){meshSec(c,s);c.dirty&=~(1<<s)}if(!c.dirty){c.shown=1;dirtyC.delete(c);urgent.delete(c)}return true}
function meshDirty(c,all){do{let s=0;const py=clamp(eyeY()>>4,0,7);let best=99;for(let k=0;k<8;k++)if(c.dirty>>k&1&&Math.abs(k-py)<best){best=Math.abs(k-py);s=k}if(best===99)break;meshSec(c,s);c.dirty&=~(1<<s)}while(all&&c.dirty);if(!c.dirty){dirtyC.delete(c);urgent.delete(c)}}
function streamWorld(budget){
  const t0=performance.now(),cx=fl(pos[0]/16),cz=fl(pos[2]/16);
  if(cx!==pcx||cz!==pcz){pcx=cx;pcz=cz;mi=0;for(const c of chunks.values())if(Math.max(Math.abs(c.cx-cx),Math.abs(c.cz-cz))>RD+4)dropChunk(c)}
  for(const c of urgent)if(c.shown)meshDirty(c,true);urgent.clear();
  for(;;){let c=null,bd=1e9;for(const q of dirtyC){if(!q.shown)continue;const d=Math.hypot(q.cx-cx,q.cz-cz);if(d<bd){bd=d;c=q}}
    if(mi<OFFS.length&&OFFS[mi][2]<=bd+(performance.now()-t0<budget*.5?0:3)){const o=OFFS[mi];if(!inW(cx+o[0],cz+o[1])||!advance(cx+o[0],cz+o[1])){mi++;continue}}
    else if(c)meshDirty(c,false);else break;
    if(performance.now()-t0>budget)break}}
function nearProgress(){const cx=fl(pos[0]/16),cz=fl(pos[2]/16);let n=0,k=0;const R=Math.min(3,RD);for(const[x,z,d]of OFFS){if(d>R)break;if(!inW(cx+x,cz+z))continue;n++;const c=chunks.get(ckey(cx+x,cz+z));if(c)k+=c.shown?1:c.lit?.6:.3}return n?k/n:1}

// ---------- Changing blocks ----------
const saveC=new Set();let worldTouched=false;
function modOf(k){let m=mods.get(k);if(!m)mods.set(k,m=new Map());return m}
// q: 1 = leave the neighbours alone, 2 = draw at once (the player did it)
function setBlock(x,y,z,b,m=0,q=0){
  if(x<0||z<0||x>=W||z>=W||y<1||y>=H)return false;const c=chunkAt(x,z);if(!c)return false;
  const i=(y<<8)|((z&15)<<4)|(x&15),ob=c.b[i],om=c.w[i];if(ob===b&&om===m)return false;
  c.b[i]=b;c.w[i]=m;modOf(c.k).set(i,b|m<<9);saveC.add(c.k);worldTouched=true;
  if(b&&y>=c.maxY)c.maxY=Math.min(H-1,y+1);
  if(ob!==b){if(EMIT[ob])c.src.delete(i);if(EMIT[b])c.src.add(i);const s=y>>4;if(RTICK[ob]&&c.tick[s]>0&&c.tick[s]<255)c.tick[s]--;if(RTICK[b]&&c.tick[s]<255)c.tick[s]++}
  const oe=EML[ob<<8|om],ne=EML[b<<8|m];if(c.lit){if(OPA[ob]!==OPA[b]||oe!==ne)relight(x,y,z,ob,b,!!(q&2),oe,ne);else{win(c.cx,c.cz);touch(y<<12|((z&15)+16)<<6|((x&15)+16),!!(q&2))}}else mark(c,y>>4);
  if(POI[ob]&&c.poi)c.poi.delete(i);if(POI[b]&&!(b===BED2&&m&4))(c.poi||(c.poi=new Set())).add(i);
  if(ob!==b)onReplaced(x,y,z,ob,om,b);if(OBS.size)obsSee(x,y,z);
  if(!(q&1))updateAround(x,y,z);
  return true}
