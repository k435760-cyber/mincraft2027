// ---------- World storage ----------
let seed=1,GEN=2,SEA=48,mods=new Map(); // mods: chunk key -> Map(cell -> block | meta << 9), everything that differs from the generated ground
const chunks=new Map();let lcK=-1,lcC=null;
const ckey=(cx,cz)=>cz*NC+cx,gk=(x,y,z)=>(y*W+z)*W+x,unpack=k=>[k%W,k/(W*W)|0,(k/W|0)%W],li=(x,y,z)=>(y<<8)|((z&15)<<4)|(x&15);
function chunkAt(x,z){if(x<0||z<0||x>=W||z>=W)return null;const k=(z>>4)*NC+(x>>4);if(k!==lcK){lcK=k;lcC=chunks.get(k)||null}return lcC}
function get(x,y,z){if(y<0)return BEDROCK;if(y>=H)return AIR;const c=chunkAt(x,z);return c?c.b[(y<<8)|((z&15)<<4)|(x&15)]:AIR}
function metaAt(x,y,z){if(y<0||y>=H)return 0;const c=chunkAt(x,z);return c?c.w[(y<<8)|((z&15)<<4)|(x&15)]:0}
const loaded=(x,z)=>chunkAt(x,z)!==null,ready=(x,z)=>x<0||z<0||x>=W||z>=W||loaded(x,z); // ready: nothing more will come there, as it is beyond the end of the world or here already
function lightAt(x,y,z){x=fl(x);y=fl(y);z=fl(z);if(y>=H)return 240;if(y<0)return 0;const c=chunkAt(x,z);return c&&c.lit?c.l[(y<<8)|((z&15)<<4)|(x&15)]:240}
// highest block that stops the sky light in a column (kept per chunk for rain, spawning and spreading)
function topAt(x,z){const c=chunkAt(x,z);if(!c)return 0;let y=Math.min(H-1,c.maxY),i=(y<<8)|((z&15)<<4)|(x&15);while(y>0&&(c.b[i]===AIR||(!SOLID[c.b[i]]&&!LIQ[c.b[i]]))){y--;i-=256}return y}

// ---------- First generator (worlds made before version 10) ----------
const G1={};
function initG1(){const n=k=>noise2(seed+k);G1.H=noise2(seed);G1.M=n(77);G1.C=n(191);G1.T=n(313);G1.F=n(457);G1.Cl=n(599);G1.a=noise3(seed+11);G1.b=noise3(seed+23)}
const height1=(x,z)=>{const land=sstep(.35,.52,fbm(G1.C,x/520,z/520,3)),cn=fbm(G1.C,x/520,z/520,3),hills=fbm(G1.H,x/64,z/64,5),mt=Math.pow(G1.M(x/130,z/130),2.2)*36*sstep(.48,.62,cn);return Math.max(3,Math.min(56,fl(9+land*13+hills*22+mt)))};
const desert1=(x,z)=>fbm(G1.T,x/380,z/380,2)>.6,cold1=(x,z)=>fbm(G1.T,x/380,z/380,2)<.36;
const cave1=(x,y,z)=>{const a=G1.a(x/28,y/18,z/28)-.5,b=G1.b(x/28,y/18,z/28)-.5;return a*a+b*b<.0025};
function gen1(cx,cz,b,w){
  const HO=64,x0=cx*CS,z0=cz*CS,hm=new Int16Array(400),des=new Uint8Array(400),bio=new Uint8Array(256);
  for(let zz=0;zz<20;zz++)for(let xx=0;xx<20;xx++){const gx=x0+xx-2,gz=z0+zz-2;hm[zz*20+xx]=height1(gx,gz);des[zz*20+xx]=desert1(gx,gz)?1:0}
  let maxY=SEA;
  for(let lz=0;lz<CS;lz++)for(let lx=0;lx<CS;lx++){
    const gx=x0+lx,gz=z0+lz,ci=(lz+2)*20+lx+2,h=hm[ci],sandy=h<=SEA+1||des[ci],col=(lz<<4)|lx;
    if(h>maxY)maxY=h;const cd=!des[ci]&&cold1(gx,gz);bio[col]=h<SEA?(cd?BI.focean:BI.ocean):des[ci]?BI.desert:cd?BI.snowy:h<=SEA+1?BI.beach:fbm(G1.F,gx/90,gz/90,2)>.56?BI.forest:BI.plains;
    for(let y=0,top=Math.max(h,SEA);y<=top;y++){let v;
      if(y===0)v=BEDROCK;else if(y<h-3)v=STONE;else if(y<h)v=sandy?SAND:DIRT;else if(y===h)v=sandy?SAND:h>46?STONE:cd?SNOWGRASS:GRASS;else v=cd&&y===SEA?ICE:WATER;
      b[(y<<8)|col]=v}
    if(h<SEA-1&&G1.Cl(gx/18,gz/18)>.66){b[(h<<8)|col]=CLAY;b[((h-1)<<8)|col]=CLAY}
    else if(h<SEA&&G1.Cl(gx/15+40,gz/15)>.68){b[(h<<8)|col]=GRAVEL;b[((h-1)<<8)|col]=GRAVEL}
    for(let y=2;y<h-4;y++)if(cave1(gx,y,gz))b[(y<<8)|col]=AIR}
  const r=rng(ih(cx,cz,7,seed)*4294967296);
  const vein=(ore,count,a,bb,ymax)=>{for(let i=0;i<count;i++){let x=r()*16|0,z=r()*16|0,y=1+(r()*(ymax-1)|0);const n=a+(r()*(bb-a+1)|0);
    for(let k=0;k<n;k++){const j=(y<<8)|(z<<4)|x;if(b[j]===STONE)b[j]=ore;const d=r()*6|0;
      if(d===0)x=Math.min(15,x+1);else if(d===1)x=Math.max(0,x-1);else if(d===2)y=Math.min(HO-2,y+1);else if(d===3)y=Math.max(1,y-1);else if(d===4)z=Math.min(15,z+1);else z=Math.max(0,z-1)}}};
  vein(COAL_ORE,16,4,10,58);vein(IRON_ORE,7,3,7,38);vein(GRAVEL,3,8,18,50);vein(GOLD_ORE,2,3,6,32);if(r()<.75)vein(DIAMOND_ORE,1,2,5,16);
  const T=[];
  for(let zz=0;zz<20;zz++)for(let xx=0;xx<20;xx++){const gx=x0+xx-2,gz=z0+zz-2,h=hm[zz*20+xx];
    if(h<=SEA+1||h>44||des[zz*20+xx])continue;const dens=fbm(G1.F,gx/90,gz/90,2)>.56?.05:.007;
    if(ih(gx,3,gz,seed)>=dens)continue;T.push([xx-2,zz-2,h,4+(ih(gx,7,gz,seed)*3|0),gx,gz])}
  const inC=(x,z)=>x>=0&&z>=0&&x<CS&&z<CS;
  for(const[lx,lz,h,th,gx,gz]of T)for(let dy=-2;dy<=1;dy++){const rad=dy>=0?1:2,y=h+th+dy;if(y>=HO)continue;
    for(let dx=-rad;dx<=rad;dx++)for(let dz=-rad;dz<=rad;dz++){
      if(Math.abs(dx)===rad&&Math.abs(dz)===rad&&(dy>=0||ih(gx+dx,y,gz+dz,seed)<.5))continue;
      const x=lx+dx,z=lz+dz;if(!inC(x,z))continue;const j=(y<<8)|(z<<4)|x;if(b[j]===AIR){b[j]=LEAVES;if(y>maxY)maxY=y}}}
  for(const[lx,lz,h,th]of T){if(!inC(lx,lz))continue;for(let y=h+1;y<=h+th;y++)b[(y<<8)|(lz<<4)|lx]=LOG;b[(h<<8)|(lz<<4)|lx]=DIRT;if(h+th>maxY)maxY=h+th}
  for(let lz=0;lz<CS;lz++)for(let lx=0;lx<CS;lx++){const ci=(lz+2)*20+lx+2,h=hm[ci],col=(lz<<4)|lx,top=b[(h<<8)|col],up=((h+1)<<8)|col;
    if(h+3>=HO||b[up]!==AIR)continue;const gx=x0+lx,gz=z0+lz,q=ih(gx,11,gz,seed);
    if(top===GRASS){if(q<.1)b[up]=TALLGRASS;else if(q<.108)b[up]=FLOWER_Y;else if(q<.114)b[up]=FLOWER_R}
    else if(top===SAND&&des[ci]&&q<.005&&lx>0&&lz>0&&lx<15&&lz<15){const n=1+(ih(gx,12,gz,seed)*3|0);for(let k=1;k<=n;k++)b[((h+k)<<8)|col]=CACTUS;if(h+n>maxY)maxY=h+n}}
  return{maxY,bio}}

// ---------- Biomes ----------
// t temperature (snow below .15), g grass and l leaf colour, trees per chunk, tall grass and flower chance
const BIO=[],BI={};
const bio=(k,n,t,g,l,o={})=>{BI[k]=BIO.length;BIO.push({k,n,t,g:hex(g),l:hex(l),tr:0,gr:0,fw:0,...o})};
bio('ocean','바다',.5,'#8EB971','#71A74D');bio('focean','얼어붙은 바다',0,'#80B497','#60A17B');bio('river','강',.5,'#8EB971','#71A74D');bio('friver','얼어붙은 강',0,'#80B497','#60A17B');
bio('beach','해변',.8,'#91BD59','#77AB2F');bio('plains','평원',.8,'#91BD59','#77AB2F',{tr:.12,gr:.24,fw:.012});bio('forest','숲',.7,'#79C05A','#59AE30',{tr:8.5,gr:.09,fw:.012});bio('birch','자작나무 숲',.6,'#88BB67','#6BA941',{tr:8.5,gr:.09,fw:.012});
bio('taiga','타이가',.25,'#86B783','#68A464',{tr:8,gr:.16,fw:.004});bio('snowy','눈 덮인 평원',0,'#80B497','#60A17B',{tr:.3,gr:.02});bio('staiga','눈 덮인 타이가',-.5,'#80B497','#60A17B',{tr:7,gr:.05});
bio('desert','사막',2,'#BFB755','#AEA42A');bio('savanna','사바나',2,'#BFB755','#AEA42A',{tr:1.3,gr:.42,fw:.003});bio('jungle','정글',.95,'#59C93C','#30BB0B',{tr:11,gr:.3,fw:.01});bio('swamp','늪',.8,'#6A7039','#6A7039',{tr:3.2,gr:.2,fw:.008});
bio('badlands','악지',2,'#90814D','#9E814D');bio('meadow','목초지',.5,'#83BB6D','#63A948',{tr:.15,gr:.32,fw:.09});bio('cherry','벚꽃 숲',.5,'#B6DB61','#B6DB61',{tr:3,gr:.25,fw:.02});bio('stony','돌 봉우리',1,'#9ABE4B','#82AC1E');bio('peaks','눈 봉우리',-.7,'#80B497','#60A17B');
bio('flower','꽃 숲',.7,'#79C05A','#59AE30',{tr:4,gr:.08,fw:.2});
// ---------- Second generator ----------
const G2={};
function initG2(){for(const[k,i]of[['c',1],['e',2],['v',3],['t',4],['h',5],['n',6],['r',7],['p',8],['q',9],['a',10],['b',11],['d',12],['w',13],['g',14]])G2[k]=perlin(seed*31+i)}
const cdf=(v,s)=>1/(1+Math.exp(-1.75*v/s)); // noise value -> share between 0 and 1
function spline(L,v){if(v<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(v<=L[i][0]){const a=L[i-1],b=L[i];return a[1]+(b[1]-a[1])*smooth((v-a[0])/(b[0]-a[0]))}return L[L.length-1][1]}
const S_BASE=[[0,-24],[.1,-20],[.2,-13],[.27,-5],[.32,1.6],[.4,4],[.6,7],[.8,11],[1,16]],S_AMP=[[0,30],[.2,26],[.35,14],[.5,7],[.65,3.5],[1,2]];
const colCache=new Map();
// heights and biomes of one chunk; broad fields are sampled every 4 blocks and blended
function columns(cx,cz){
  const k=(cz+8)*4096+cx+8;let c=colCache.get(k);if(c)return c;
  const x0=cx*16,z0=cz*16,N=5,F=[];for(let j=0;j<6;j++)F.push(new Float32Array(25));
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=x0+i*4,z=z0+j*4,q=j*N+i;
    F[0][q]=cdf(G2.c.o2(x/640,z/640,4),.27);F[1][q]=cdf(G2.e.o2(x/470,z/470,3),.29);F[2][q]=G2.v.o2(x/250,z/250,3);
    F[3][q]=cdf(G2.t.o2(x/560,z/560,3)+G2.w.n2(x/60,z/60)*.055,.3);F[4][q]=cdf(G2.h.o2(x/450,z/450,3)+G2.w.n2(x/60+50,z/60)*.055,.3);F[5][q]=G2.r.o2(x/420+G2.w.n2(x/120,z/120+9)*.09,z/420,2)}
  const h=new Uint8Array(256),b=new Uint8Array(256);
  for(let z=0;z<16;z++)for(let x=0;x<16;x++){const i=x>>2,j=z>>2,u=(x&3)/4,v=(z&3)/4,q=j*N+i,L=f=>{const a=f[q]+(f[q+1]-f[q])*u,d=f[q+N]+(f[q+N+1]-f[q+N])*u;return a+(d-a)*v};
    const cn=L(F[0]),er=L(F[1]),rg=L(F[2]),gx=x0+x,gz=z0+z,jt=G2.w.n2(gx/15,gz/15+70)*.022,t=L(F[3])+jt,hu=L(F[4])-jt,rv=Math.abs(L(F[5]));
    const land=sstep(.3,.42,cn),nz=G2.n.o2(gx/78,gz/78,4),amp=spline(S_AMP,er)*(.3+.7*land);
    let y=spline(S_BASE,cn)+nz*amp;
    const mt=sstep(.34,.12,er)*sstep(.4,.56,cn);if(mt>0){const p=1-Math.abs(rg)*2.6;y+=mt*(Math.max(0,p)**1.6*46+12+G2.p.o2(gx/34,gz/34,3)*9)} // mountain ranges along the ridges
    let bi=-1;
    const wet=hu>.84&&er>.5&&t>.3&&t<.8;if(wet&&y>-1)y=lerp(y,-.2+nz*3.2,sstep(.84,.9,hu)*sstep(.5,.58,er)); // swamps lie at sea level
    if(cn>.3){const w=.0085+.0075*er,k1=sstep(w,w+.04+mt*.05,rv);if(k1<1){const bed=-4.5+nz*1.5;y=y>bed?lerp(bed,y,k1):y;if(rv<w+.018&&y<0)bi=t<.17?BI.friver:BI.river}}
    if(t>.85&&hu<.5&&cn>.36)y+=Math.abs(G2.q.n2(gx/26,gz/40))*5*sstep(.85,.9,t); // dunes
    let Y=clamp(Math.round(SEA+y),4,H-14);
    if(t>.8&&hu>=.5&&hu<.7&&cn>.42&&bi<0){const k2=sstep(.8,.84,t)*sstep(.5,.53,hu)*sstep(.7,.67,hu),s=G2.q.o2(gx/46,gz/46,3);if(s>0)Y=clamp(Math.round(Y+k2*(Math.min(1,s*7)*13+Math.min(1,Math.max(0,s-.16)*9)*10)),4,H-14)} // mesas
    if(bi<0){const e=Y-SEA;
      if(Y<SEA)bi=wet&&Y>SEA-5?BI.swamp:t<.17?BI.focean:BI.ocean;
      else if(cn<.355&&e<=2)bi=t<.17?BI.snowy:BI.beach;
      else if(e>44)bi=t>.62?BI.stony:BI.peaks;
      else if(e>27&&mt>.3)bi=t<.3?BI.peaks:t<.75?(hu>.5?BI.cherry:BI.meadow):BI.stony;
      else if(wet&&e<4)bi=BI.swamp;
      else if(t<.17)bi=hu<.52?BI.snowy:BI.staiga;
      else if(t<.36)bi=hu<.34?BI.plains:BI.taiga;
      else if(t<.68)bi=hu<.36?BI.plains:hu<.66?(G2.g.n2(gx/170,gz/170+30)>.32?BI.flower:BI.forest):hu<.82?BI.birch:BI.forest;
      else if(t<.8)bi=hu<.38?BI.savanna:hu<.64?BI.plains:BI.jungle;
      else bi=hu<.5?BI.desert:hu<.7?BI.badlands:BI.jungle}
    h[z<<4|x]=Y;b[z<<4|x]=bi}
  c={h,b,g:null,t:null};if(colCache.size>1500){let n=0;for(const q of colCache.keys()){colCache.delete(q);if(++n>500)break}}
  colCache.set(k,c);return c}
const height2=(x,z)=>columns(x>>4,z>>4).h[(z&15)<<4|x&15],biome2=(x,z)=>columns(x>>4,z>>4).b[(z&15)<<4|x&15];
// cave noise on a 4-block grid: two tunnel fields and one cavern field
const GY=27;
function caveGrid(cx,cz){const c=columns(cx,cz);if(c.g)return c.g;const g=new Float32Array(25*GY*3);let o=0;
  for(let y=0;y<GY;y++)for(let z=0;z<5;z++)for(let x=0;x<5;x++){const X=cx*16+x*4,Y=y*4,Z=cz*16+z*4;g[o++]=G2.a.n3(X/52,Y/30,Z/52);g[o++]=G2.b.n3(X/52,Y/30,Z/52);g[o++]=G2.d.n3(X/74,Y/40,Z/74)+.35*G2.d.n3(X/24+9,Y/18,Z/24)}
  return c.g=g}
function carved(g,lx,y,lz){if(y>=(GY-1)*4)return false;
  const xi=lx>>2,yi=y>>2,zi=lz>>2,u=(lx&3)/4,v=(y&3)/4,w=(lz&3)/4,o=(yi*25+zi*5+xi)*3;
  const s=k=>{const a=g[o+k]+(g[o+k+3]-g[o+k])*u,b=g[o+k+15]+(g[o+k+18]-g[o+k+15])*u,c=g[o+k+75]+(g[o+k+78]-g[o+k+75])*u,d=g[o+k+90]+(g[o+k+93]-g[o+k+90])*u,p=a+(b-a)*w,q=c+(d-c)*w;return p+(q-p)*v};
  const a=s(0);if(a*a<.012){const b=s(1);if(a*a+b*b<.0068)return true}
  return y<44&&s(2)>.5+y*.0035}
const ravine=(x,z)=>{const m=G2.g.n2(x/310+40,z/310);if(m<.32)return 0;const a=Math.abs(G2.g.n2(x/150,z/150));return a<.03?1-a/.03:0};
const inlandMin=(cx,cz,x,z)=>{let m=255;for(let dz=-3;dz<=3;dz+=3)for(let dx=-3;dx<=3;dx+=3)m=Math.min(m,height2(cx*16+x+dx,cz*16+z+dz));return m};
// is the ground at the top of this column still there after the caves were dug
function groundOk(x,z){const cx=x>>4,cz=z>>4,h=height2(x,z);return !carved(caveGrid(cx,cz),x&15,h,z&15)&&ravine(x,z)<.05}
const TREEOF={forest:[[.72,0],[1,1]],birch:[[.95,1],[1,0]],taiga:[[1,2]],staiga:[[1,2]],snowy:[[1,2]],plains:[[.9,0],[1,1]],savanna:[[.85,4],[1,0]],jungle:[[.55,5],[.72,15],[.86,0],[1,25]],swamp:[[1,10]],cherry:[[.92,3],[1,0]],meadow:[[.5,0],[1,1]],flower:[[.6,0],[1,1]]};
function treesOf(cx,cz){const c=columns(cx,cz);if(c.t)return c.t;const L=[],r=rng(ih(cx,cz,31,seed)*4294967295),x0=cx*16,z0=cz*16,near=plansNear(cx,cz);
  for(let k=0;k<13;k++){const x=r()*16|0,z=r()*16|0,b=BIO[c.b[z<<4|x]],p=r(),kind=r(),s=(r()*4294967295)>>>0;if(k>=Math.floor(b.tr)+(p<b.tr%1?1:0))continue;
    const h=c.h[z<<4|x];if(h<SEA||(h===SEA&&b.k!=='swamp')||h>SEA+46)continue;if(L.some(t=>Math.abs(t[0]-x0-x)+Math.abs(t[2]-z0-z)<3))continue;
    if(!groundOk(x0+x,z0+z))continue;let ty=0;for(const[q,t]of TREEOF[b.k]||[[1,0]])if(kind<q){ty=t;break}if(ty===0&&p*7%1<.1&&b.k!=='plains')ty=20;if(near.length&&!near.every(P=>treeFree(P,x0+x,z0+z,ty)))continue;L.push([x0+x,h,z0+z,ty,s])}
  return c.t=L}
// tree shapes; type 0-5 = the six woods, 10 swamp oak, 15 giant jungle tree, 20 big oak, 25 bush; put(x,y,z,block,meta)
function growTree(ty,x,y,z,s,put){const r=rng(s||7),w=ty===12?2:ty%5===0&&ty>5?(ty===15||ty===25?5:0):ty,L=(X,Y,Z)=>put(X,Y,Z,LEAVES,w),T=(X,Y,Z,a=0)=>put(X,Y,Z,LOG,w|a<<3);
  const disc=(X,Y,Z,R,cut=.5)=>{for(let dz=-R;dz<=R;dz++)for(let dx=-R;dx<=R;dx++){if(Math.abs(dx)===R&&Math.abs(dz)===R&&R>0&&r()<cut)continue;L(X+dx,Y,Z+dz)}};
  const round=(X,Y,Z,R)=>{const q=Math.ceil(R);for(let dz=-q;dz<=q;dz++)for(let dx=-q;dx<=q;dx++)if(dx*dx+dz*dz<=R*R+.6)L(X+dx,Y,Z+dz)};
  put(x,y,z,DIRT,0);
  if(ty===0||ty===1||ty===10){const th=(ty===1?5:4)+(r()*3|0)+(ty===10?1:0),R=ty===10?3:2;for(let dy=-2;dy<=1;dy++){const q=dy>=0?1:R;for(let dz=-q;dz<=q;dz++)for(let dx=-q;dx<=q;dx++){if(Math.abs(dx)===q&&Math.abs(dz)===q&&(dy>=0?dy===1||r()<.7:r()<.5))continue;L(x+dx,y+th+dy,z+dz)}}
    for(let i=1;i<=th;i++)T(x,y+i,z);
    if(ty===10)for(let k=0;k<14;k++){const a=r()*4|0,o=(r()*5|0)-2,n=1+(r()*4|0),[fx,fz]=F4[a],X=x+fx*4+(fx?0:o),Z=z+fz*4+(fz?0:o);for(let i=0;i<n;i++)put(X,y+th-1-i,Z,VINE,1<<OP4[a])}}
  else if(ty===2){const th=6+(r()*4|0),b=1+(r()*2|0);let R=0,mx=1;L(x,y+th+1,z);for(let i=th;i>b;i--){if(R)round(x,y+i,z,R+.2);else L(x,y+i,z);if(R>=mx){R=mx>1?1:0;mx=Math.min(3,mx+1)}else R++}for(let i=1;i<=th;i++)T(x,y+i,z)}
  else if(ty===12){const th=13+(r()*3|0)+(r()*8|0),n=12+(r()*4|0);for(let i=0;i<=th;i++)for(const[a,c]of[[0,0],[1,0],[0,1],[1,1]])if(i)T(x+a,y+i,z+c);else put(x+a,y,z+c,DIRT,0);
    for(let k=0;k<=n;k++){const R=.8+k*.24+(k%3===2?1:0);for(let c=-6;c<=7;c++)for(let a=-6;a<=7;a++)if((a-.5)**2+(c-.5)**2<=R*R+.5)L(x+a,y+th+1-k,z+c)}}
  else if(ty===3){const th=5+(r()*2|0),a=r()*4|0,[dx,dz]=F4[a];for(let i=1;i<=th;i++)T(x,y+i,z);const two=r()<.6;const arm=(ex,ez,y0)=>{for(let i=1;i<4;i++)T(x+ex*i,y0,z+ez*i,ex?1:2);for(let i=1;i<3;i++)T(x+ex*3,y0+i,z+ez*3);top(x+ex*3,y0+2,z+ez*3)};
    const top=(X,Y,Z)=>{round(X,Y-1,Z,2.6);round(X,Y,Z,3.4);round(X,Y+1,Z,3);round(X,Y+2,Z,1.8);for(let k=0;k<9;k++){const q=r()*6.28;L(X+Math.round(Math.cos(q)*3),Y-2,Z+Math.round(Math.sin(q)*3))}};
    arm(dx,dz,y+th-2);if(two)arm(-dx,-dz,y+th-1);else top(x,y+th,z)}
  else if(ty===4){const th=5+(r()*3|0),b=2+(r()*2|0),[dx,dz]=F4[r()*4|0];let X=x,Z=z;for(let i=1;i<=th;i++){if(i>b&&i<=b+2+(th>6?1:0)){X+=dx;Z+=dz}T(X,y+i,Z)}round(X,y+th,Z,3.2);round(X,y+th+1,Z,2);
    if(r()<.7){const[ex,ez]=F4[r()*4|0];if(ex!==dx||ez!==dz){let X2=x,Z2=z;const y2=y+b;for(let i=1;i<4;i++){X2+=ex;Z2+=ez;T(X2,y2+i,Z2)}round(X2,y2+3,Z2,2.2);round(X2,y2+4,Z2,1)}}}
  else if(ty===5){const th=5+(r()*5|0);for(let dy=-2;dy<=1;dy++)disc(x,y+th+dy,z,dy>=0?1:2);for(let i=1;i<=th;i++){T(x,y+i,z);for(let a=0;a<4;a++)if(r()<.3)put(x+F4[a][0],y+i,z+F4[a][1],VINE,1<<OP4[a])}}
  else if(ty===15){const th=12+(r()*9|0);for(let i=0;i<=th;i++)for(const[dx,dz]of[[0,0],[1,0],[0,1],[1,1]]){if(!i){put(x+dx,y,z+dz,DIRT,0);continue}T(x+dx,y+i,z+dz)}
    for(let i=2;i<th;i++)for(const[X,Z,a]of[[2,0,0],[2,1,0],[-1,0,1],[-1,1,1],[0,2,2],[1,2,2],[0,-1,3],[1,-1,3]])if(r()<.35)put(x+X,y+i,z+Z,VINE,1<<OP4[a]);
    round(x,y+th-1,z,4.2);round(x+1,y+th-1,z+1,4.2);round(x,y+th,z,3.6);round(x+1,y+th,z+1,3.6);round(x+.5|0,y+th+1,z,2.4);
    for(let k=0;k<3;k++){const h=th*.45+r()*th*.35|0,a=r()*6.28;let X=x+.5,Z=z+.5;for(let i=0;i<4;i++){X+=Math.cos(a);Z+=Math.sin(a);T(Math.round(X),y+h+(i>>1),Math.round(Z),Math.abs(Math.cos(a))>.7?1:2)}round(Math.round(X),y+h+2,Math.round(Z),2.3);round(Math.round(X),y+h+3,Math.round(Z),1.4)}}
  else if(ty===20){const th=7+(r()*4|0);for(let k=0;k<4+(r()*3|0);k++){const h=3+r()*(th-3)|0,a=r()*6.28,l=2+r()*2;let X=x,Z=z,Y=y+h;for(let i=1;i<=l;i++){X=x+Math.round(Math.cos(a)*i);Z=z+Math.round(Math.sin(a)*i);Y=y+h+(i>>1);T(X,Y,Z,Math.abs(Math.cos(a))>.7?1:2)}round(X,Y,Z,2.3);round(X,Y+1,Z,2.3);round(X,Y+2,Z,1.3);round(X,Y-1,Z,1.3)}
    for(let i=1;i<=th;i++)T(x,y+i,z);round(x,y+th,z,2.3);round(x,y+th+1,z,2.3);round(x,y+th+2,z,1.3);round(x,y+th-1,z,1.3)}
  else if(ty===25){T(x,y+1,z);round(x,y+1,z,2);round(x,y+2,z,1.3)}}
const DEEPY=(x,y,z)=>y<14||(y<19&&ih(x,y,z,seed+5)<(19-y)/5);
const VEINS=[ // ore, veins per chunk, size, height picker
  [COAL_ORE,15,13,r=>14+(r()+r())*.5*78],[COAL_ORE,5,10,r=>60+r()*50],[IRON_ORE,5,7,r=>12+(r()+r())*.5*42],[IRON_ORE,3,4,r=>3+r()*60],[COPPER_ORE,5,8,r=>16+(r()+r())*.5*52],[GOLD_ORE,1.5,7,r=>2+(r()+r())*.5*36],
  [LAPIS_ORE,1.5,6,r=>2+(r()+r())*.5*46],[REDSTONE_ORE,3.6,6,r=>1+Math.min(r(),r())*28],[DIAMOND_ORE,1.3,4,r=>1+Math.min(r(),r())*27],[DIAMOND_ORE,.2,8,r=>1+Math.min(r(),r())*22]];
const BLOBS=[[GRANITE,1.6],[DIORITE,1.6],[ANDESITE,1.6],[DIRT,1.4],[GRAVEL,1.3]];
const BANDS=[1,1,8,1,4,1,14,14,1,0,1,1,12,1,4,4,1,14,1,1,8,0,1,1,12,12,1,14,4,1,1,1]; // colours of the badlands layers (1 = orange terracotta)
function gen2(cx,cz,b,w){
  const x0=cx*16,z0=cz*16,C=columns(cx,cz),hm=C.h,bi=C.b,g=caveGrid(cx,cz),r=rng(ih(cx,cz,7,seed)*4294967295);let maxY=SEA;const post=[];
  const at=(x,y,z)=>(y<<8)|(z<<4)|x;
  for(let z=0;z<16;z++)for(let x=0;x<16;x++){const col=z<<4|x,h=hm[col],B0=BIO[bi[col]],k=B0.k,gx=x0+x,gz=z0+z;if(h>maxY)maxY=h;
    const dp=3+(ih(gx,1,gz,seed)*2|0),sn=G2.p.n2(gx/11,gz/11);let top=GRASS,fil=DIRT,sub=0;
    const steep=Math.max(Math.abs(hm[z<<4|Math.min(15,x+1)]-hm[z<<4|Math.max(0,x-1)]),Math.abs(hm[Math.min(15,z+1)<<4|x]-hm[Math.max(0,z-1)<<4|x]));
    if(k==='desert'){top=fil=SAND;sub=SANDSTONE}else if(k==='beach'){top=fil=SAND;sub=SANDSTONE}else if(k==='badlands'){top=h<SEA+5?RED_SAND:0;fil=0}
    else if(k==='ocean'||k==='focean'||k==='river'||k==='friver'){const q=G2.p.n2(gx/23+70,gz/23);top=fil=k[0]==='o'||k==='focean'?(h<SEA-14?GRAVEL:q>.3?CLAY:q<-.35?GRAVEL:SAND):q>.32?CLAY:q<-.2?GRAVEL:h>=SEA-1?SAND:DIRT;if(h>=SEA)top=GRASS}
    else if(k==='swamp'){if(h<SEA){const q=G2.p.n2(gx/14+70,gz/14);top=q>.2?CLAY:DIRT}}
    else if(k==='snowy'||k==='staiga')top=SNOWGRASS;
    else if(k==='peaks'){top=steep>3?(sn>.15?PACKED_ICE:STONE):SNOWBLOCK;fil=steep>3?STONE:SNOWBLOCK}else if(k==='stony'){top=fil=sn>.45?GRAVEL:STONE}
    else if(k==='taiga'&&sn>.28)top=PODZOL;
    else if((k==='meadow'||k==='cherry'||h>SEA+24)&&steep>4)top=fil=STONE;
    for(let y=1;y<=h;y++){let v;if(y<4&&ih(gx,y,gz,seed+9)<(4-y)/3.6)v=BEDROCK;
      else if(y===h&&top)v=top;else if(y>h-dp&&fil)v=fil;else if(sub&&y>h-dp-3)v=sub;
      else if(k==='badlands'&&y>SEA-6)v=0;else v=DEEPY(gx,y,gz)?DEEPSLATE:STONE;
      if(v===0){const q=BANDS[(y+Math.round(sn*1.5)+32)&31];if(y===h&&h<SEA+12&&sn>.1){v=RED_SAND}else if(q===1&&(y&3))v=TERRACOTTA;else{v=TERRA_D;w[(y<<8)|col]=q}}
      b[(y<<8)|col]=v}
    b[col]=BEDROCK;const ice=B0.t<.15;for(let y=h+1;y<=SEA;y++)b[(y<<8)|col]=ice&&y===SEA?ICE:WATER;
    // caves, ravines and the lava at the bottom
    const mn=h<=SEA+4?inlandMin(cx,cz,x,z):h,lim=mn<=SEA?mn-7:h,rv=mn>SEA+1?ravine(gx,gz):0;
    for(let y=1;y<=lim;y++){const i=(y<<8)|col;if(b[i]===BEDROCK)continue;if(carved(g,x,y,z)||(rv>0&&y>h-34*Math.min(1,rv*2.2)+(ih(gx>>1,y>>2,gz>>1,seed)*3|0)&&y>12)){b[i]=y<=9?LAVA:AIR;w[i]=0}}
    if(b[(h<<8)|col]===AIR&&h>SEA&&b[((h-1)<<8)|col]===DIRT)b[((h-1)<<8)|col]=GRASS}
  // stone blobs and ore veins, also those that start in a neighbouring chunk
  const put=(x,y,z,o)=>{if(x<x0||z<z0||x>=x0+16||z>=z0+16||y<1||y>=H)return;const i=at(x-x0,y,z-z0),q=b[i];if(q===STONE)b[i]=o;else if(q===DEEPSLATE&&o!==DIRT&&o!==GRAVEL||q===DEEPSLATE&&o===GRAVEL){b[i]=o;if(o>=COAL_ORE&&B[o].hm)w[i]=1}else if((q===GRANITE||q===DIORITE||q===ANDESITE)&&B[o].hm)b[i]=o};
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const q=rng(ih(cx+dx,cz+dz,17,seed)*4294967295),X=(cx+dx)*16,Z=(cz+dz)*16;
    for(const[o,n]of BLOBS)for(let k=0;k<n;k++){const x=X+q()*16,y=2+q()*80,z=Z+q()*16,rx=1.6+q()*2.4,ry=1.4+q()*2,rz=1.6+q()*2.4,f=q();if(k+1>n&&f>n%1)continue;if(x+rx<x0||x-rx>x0+16||z+rz<z0||z-rz>z0+16)continue;
      for(let yy=fl(y-ry);yy<=y+ry;yy++)for(let zz=fl(z-rz);zz<=z+rz;zz++)for(let xx=fl(x-rx);xx<=x+rx;xx++)if(((xx-x)/rx)**2+((yy-y)/ry)**2+((zz-z)/rz)**2<1)put(xx,yy,zz,o)}
    const mnt=BIO[columns(cx+dx,cz+dz).b[136]].k,ex=mnt==='peaks'||mnt==='stony'||mnt==='meadow'||mnt==='cherry';
    for(const[o,n,s,yf]of ex?[...VEINS,[EMERALD_ORE,4,2,r=>30+r()*70],[IRON_ORE,5,7,r=>70+r()*45]]:VEINS)for(let k=0;k<n;k++){let x=X+q()*16,y=yf(q),z=Z+q()*16;const f=q(),a=q()*6.28,e=(q()-.5)*1.2,m=Math.max(1,Math.round(s*(.6+q()*.7)));if(k+1>n&&f>n%1)continue;if(x<x0-6||z<z0-6||x>x0+22||z>z0+22)continue;
      for(let i=0;i<m;i++){put(fl(x+(q()-.5)*2),fl(y+(q()-.5)*2),fl(z+(q()-.5)*2),o);if(i&1){x+=Math.cos(a)*.7;z+=Math.sin(a)*.7;y+=e*.5}}}}
  // small rooms with a spawner and a chest or two
  if(r()<.09){const rx=2+(r()*2|0),rz=2+(r()*2|0),x=4+(r()*8|0),z=4+(r()*8|0),y=8+(r()*(SEA-22)|0);let sld=0;for(let dz=-rz-1;dz<=rz+1;dz++)for(let dx=-rx-1;dx<=rx+1;dx++)if(b[at(x+dx,y-1,z+dz)]!==AIR&&b[at(x+dx,y+4,z+dz)]!==AIR)sld++;
    if(x-rx>0&&x+rx<15&&z-rz>0&&z+rz<15&&sld===(2*rx+3)*(2*rz+3)&&hm[z<<4|x]>y+7){for(let dy=-1;dy<=3;dy++)for(let dz=-rz-1;dz<=rz+1;dz++)for(let dx=-rx-1;dx<=rx+1;dx++){const X=x+dx,Z=z+dz;if(X<0||Z<0||X>15||Z>15)continue;const i=at(X,y+dy,Z),wall=dy<0||Math.abs(dx)>rx||Math.abs(dz)>rz;w[i]=0;if(!wall)b[i]=AIR;else if(b[i]!==AIR)b[i]=dy<0&&r()<.7||r()<.3?MOSSY:COBBLE}
      b[at(x,y,z)]=SPAWNER;w[at(x,y,z)]=r()*4|0;const cn=1+(r()<.5?1:0);for(let k=0;k<cn;k++){const s=r()*4|0,X=x+(s===0?rx:s===1?-rx:(r()*3|0)-1),Z=z+(s===2?rz:s===3?-rz:(r()*3|0)-1),i=at(X,y,Z);if(b[i]===AIR){b[i]=CHEST;w[i]=F2D[OP4[s]]|32}}}}
  // springs in cave walls
  for(let k=0;k<3;k++){const x=1+(r()*14|0),z=1+(r()*14|0),y=12+(r()*(SEA-6)|0),i=at(x,y,z);if(b[i]!==STONE&&b[i]!==DEEPSLATE)continue;if(b[i-256]!==STONE&&b[i-256]!==DEEPSLATE||b[i+256]!==STONE&&b[i+256]!==DEEPSLATE)continue;let a=0;for(const o of[1,-1,16,-16])if(b[i+o]===AIR)a++;if(a===1){b[i]=y<24&&r()<.6?LAVA:WATER;w[i]=0;post.push(i)}}
  // trees, also those rooted next door
  const PT=(x,y,z,o,m)=>{const X=x-x0,Z=z-z0;if(X<0||Z<0||X>15||Z>15||y<1||y>=H-1)return;const i=at(X,y,Z),q=b[i];
    if(o===LOG||o===DIRT){if(o===LOG&&q!==AIR&&q!==LEAVES&&q!==VINE&&!PLANT[q]&&q!==WATER)return;if(o===DIRT&&q!==GRASS&&q!==SNOWGRASS&&q!==PODZOL)return}else if(q!==AIR&&!(q===VINE&&o===LEAVES))return;
    b[i]=o;w[i]=m;if(y>maxY)maxY=y};
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)for(const t of treesOf(cx+dx,cz+dz))growTree(t[3],t[0],t[1],t[2],t[4],PT);
  // plants and snow
  for(let z=0;z<16;z++)for(let x=0;x<16;x++){const col=z<<4|x,h=hm[col],i=(h<<8)|col,up=i+256,B0=BIO[bi[col]],k=B0.k,gx=x0+x,gz=z0+z;if(h+4>=H)continue;const q=ih(gx,11,gz,seed),q2=ih(gx,12,gz,seed),pt=G2.p.n2(gx/17+31,gz/17);
    if(b[up]===WATER){if(B0.t<.15||h>SEA-2)continue;if(k==='swamp'||k==='river'||k==='ocean'){if(k==='ocean'&&h<SEA-5&&pt>.2&&q<.22){const n=Math.min(SEA-h-1,2+(q2*14|0));for(let y=1;y<=n;y++)b[up+(y-1)*256]=KELP}else if(q<(k==='ocean'?.16:.3))b[up]=SEAGRASS}continue}
    if(k==='swamp'&&h===SEA-1&&b[up]===WATER)continue;
    if(b[up]!==AIR)continue;const tp=b[i];
    if(tp===GRASS||tp===PODZOL){
      if(h===SEA||h===SEA+1){let wt=0;for(const[dx,dz]of F4){const X=x+dx,Z=z+dz;if(X>=0&&Z>=0&&X<16&&Z<16&&b[i+dx+dz*16]===WATER)wt=1}if(wt&&q2<.16){const n=2+(q*31%1*3|0);for(let j=0;j<n;j++)b[up+j*256]=SUGARCANE;maxY=Math.max(maxY,h+n);continue}}
      const gr=B0.gr*(k==='plains'||k==='meadow'?clamp(.7+pt*1.6,.15,2):1);
      if(q<gr)b[up]=k==='taiga'&&q2<.6||k==='jungle'&&q2<.25?FERN:TALLGRASS;
      else if(q<gr+B0.fw*(k==='plains'?clamp(pt*4,0,4):1)){if(k==='swamp'){b[up]=FLOWERS;w[up]=0}else{const u=fl((G2.q.n2(gx/21,gz/21)+1)*.5*12.99),v=k==='flower'?u%12:k==='plains'?[10,11,2,7,9,10,3,4][u%8]:k==='meadow'?[1,10,11,2,7,9][u%6]:[10,11,8,10][u%4];if(v>=10)b[up]=v===10?FLOWER_Y:FLOWER_R;else{b[up]=FLOWERS;w[up]=v}}}
      else if(q>.9985&&(k==='plains'||k==='savanna'||k==='forest'||k==='taiga')&&q2<.25){b[up]=PUMPKIN;w[up]=0}else if(q>.997&&k==='jungle')b[up]=MELON;
      else if(q>.9965&&(k==='forest'||k==='taiga'||k==='swamp'||k==='birch'))b[up]=q2<.6?MUSH_B:MUSH_R}
    else if(tp===SAND||tp===RED_SAND){if((k==='desert'||k==='badlands')){if(q<.0035&&x>0&&z>0&&x<15&&z<15&&b[up+1]===AIR&&b[up-1]===AIR&&b[up+16]===AIR&&b[up-16]===AIR){const n=1+(q2*3|0);for(let j=0;j<n;j++)b[up+j*256]=CACTUS;maxY=Math.max(maxY,h+n)}else if(q<.013)b[up]=DEADBUSH}
      else if(h<=SEA+1&&q<.05){let wt=0;for(const[dx,dz]of F4){const X=x+dx,Z=z+dz;if(X>=0&&Z>=0&&X<16&&Z<16&&b[i+dx+dz*16]===WATER)wt=1}if(wt){const n=2+(q2*3|0);for(let j=0;j<n;j++)b[up+j*256]=SUGARCANE;maxY=Math.max(maxY,h+n)}}}}
  for(let z=0;z<16;z++)for(let x=0;x<16;x++){const col=z<<4|x,B0=BIO[bi[col]];
    if(B0.t<.15){let y=maxY;while(y>1&&b[(y<<8)|col]===AIR)y--;const i=(y<<8)|col,q=b[i];if(y+1<H&&(OPQ[q]||q===LEAVES)&&q!==ICE&&q!==PACKED_ICE){b[i+256]=SNOWLAYER;w[i+256]=0;if(q===GRASS)b[i]=SNOWGRASS;if(y+1>maxY)maxY=y+1}}
    if(B0.k==='swamp'&&hm[col]<SEA&&b[(SEA<<8)|col]===WATER&&b[((SEA+1)<<8)|col]===AIR&&ih(x0+x,13,z0+z,seed)<.07){b[((SEA+1)<<8)|col]=LILYPAD}}
  // mushrooms on dark cave floors
  for(let k=0;k<5;k++){const x=r()*16|0,z=r()*16|0,y=4+(r()*36|0),i=at(x,y,z);if(b[i]===AIR&&(b[i-256]===STONE||b[i-256]===DEEPSLATE)&&hm[z<<4|x]>y+4)b[i]=r()<.6?MUSH_B:MUSH_R}
  // glowing clusters hang from the ceilings of deep caverns
  for(let k=0;k<6;k++){const x=1+(r()*14|0),z=1+(r()*14|0),y=11+(r()*18|0),i=at(x,y,z);if(b[i]===AIR&&b[i-256]===AIR&&b[i-512]===AIR&&(b[i+256]===STONE||b[i+256]===DEEPSLATE)&&hm[z<<4|x]>y+6&&r()<.5){b[i]=GLOWSTONE;for(let j=0;j<5;j++){const o=[1,-1,16,-16,-256][r()*5|0];if(b[i+o]===AIR)b[i+o]=GLOWSTONE}}}
  return{maxY,bio:bi,post}}
function initNoise(){if(GEN===1)initG1();else initG2();colCache.clear();PLANS.clear()}
const heightAt=(x,z)=>GEN===1?height1(x,z):height2(x,z);
function biomeAt(x,z){x=clamp(fl(x),0,W-1);z=clamp(fl(z),0,W-1);const c=chunkAt(x,z);if(c)return BIO[c.bio[(z&15)<<4|x&15]];
  if(GEN>1)return BIO[biome2(x,z)];const h=height1(x,z);return BIO[h<SEA?BI.ocean:desert1(x,z)?BI.desert:cold1(x,z)?BI.snowy:BI.plains]}
// is it cold enough for snow at this height
const snowsAt=(x,y,z)=>{const t=biomeAt(x,z).t;return t-(y>SEA+16?(y-SEA-16)*.006:0)<.15};
// what lost its hold when a building, a cave or another tree came: no half flowers, no weed that hangs in the water, no vines on nothing
const TIDY=new Uint8Array(NB);
function tidyLand(b,w,maxY){if(!TIDY[DPLANT])for(const[v,n]of[[DPLANT,1],[KELP,2],[SEAGRASS,2],[VINE,3],[SUGARCANE,4],[CACTUS,4],[BAMBOO,4],[MUSH_B,6],[MUSH_R,6],[SNOWLAYER,7],[AMCLUST,8],...[TALLGRASS,FERN,FLOWERS,FLOWER_Y,FLOWER_R,DEADBUSH,SAPLING].map(v=>[v,5])])TIDY[v]=n;
  const top=Math.min(H-1,maxY+2)<<8;let vines=0;const off=(i,v=AIR)=>{b[i]=v;w[i]=0};
  // the four cells beside: is there one that will do? What lies in the next chunk is not known here and counts as yes
  const side=(i,ok)=>F4.some(([dx,dz])=>{const X=(i&15)+dx,Z=(i>>4&15)+dz;return X<0||Z<0||X>15||Z>15||ok(b[i+dx+dz*16])});
  for(let i=256;i<top;i++){const v=b[i],q=TIDY[v];if(!q)continue;const g=b[i-256];
    if(q===1){if(w[i]&8?g!==DPLANT||w[i-256]&8:b[i+256]!==DPLANT||!(w[i+256]&8)||!PLANTSOIL(g))off(i)}else if(q===2){if(!(v===KELP&&g===KELP||fullSolid(g)))off(i,WATER)}else if(q===3)vines++;
    else if(q===4){if(g!==v&&!(PLANTSOIL(g)&&v!==CACTUS||g===SAND||g===RED_SAND||v===BAMBOO&&g===GRAVEL)||v===SUGARCANE&&g!==v&&!side(i-256,q=>WLOG[q]===1||q===ICE))off(i)}
    else if(q===5){if(!PLANTSOIL(g)&&!(v===DEADBUSH&&(g===SAND||g===RED_SAND||g===TERRACOTTA||g===TERRA_D)))off(i)}else if(q===6){if(!fullSolid(g))off(i)}else if(q===7){if(g===AIR||g===PSNOW||LIQ[g])off(i)}
    else{const d=DIRS[w[i]&7]||DIRS[2],X=(i&15)-d[0],Z=(i>>4&15)-d[2];if(X>=0&&Z>=0&&X<16&&Z<16&&!FULLC[b[i-d[0]-d[2]*16-d[1]*256]])off(i)}}
  if(vines)for(let i=top-1;i>=256;i--)if(b[i]===VINE){const m=w[i],x=i&15,z=i>>4&15;let k=0;for(let f=0;f<4;f++)if(m>>f&1){const X=x+F4[f][0],Z=z+F4[f][1];if(X<0||Z<0||X>15||Z>15||FULLC[b[i>>8<<8|Z<<4|X]]||b[i+256]===VINE&&w[i+256]>>f&1)k|=1<<f}if(k!==m){if(k)w[i]=k;else off(i)}}}
function genChunk(cx,cz){
  const b=new Uint16Array(CV),w=new Uint8Array(CV),r=GEN===1?gen1(cx,cz,b,w):gen2(cx,cz,b,w);if(GEN>2)nature(cx,cz,b,w,r);if(GEN>3)structs(cx,cz,b,w,r);if(GEN>4)newland(cx,cz,b,w,r);if(GEN>1)tidyLand(b,w,r.maxY);
  const c={cx,cz,k:ckey(cx,cz),b,w,l:new Uint8Array(CV),lit:false,src:new Set(),tick:new Uint8Array(8),bio:r.bio,maxY:Math.min(H-1,r.maxY+1),dirty:0,m:new Array(8).fill(null),shown:0,col:null,post:r.post||[],mw:r.mw};
  const md=mods.get(c.k);if(md)for(const[i,v]of md){b[i]=v&511;w[i]=v>>9;if((v&511)&&(i>>8)>=c.maxY)c.maxY=Math.min(H-1,(i>>8)+1)}
  const top=(c.maxY+1)<<8;for(let i=0;i<top;i++){const v=b[i];if(EMIT[v])c.src.add(i);if(RTICK[v]&&c.tick[i>>12]<255)c.tick[i>>12]++;if(v===SPAWNER)(c.sp||(c.sp=[])).push(i);else if(POI[v]&&!(v===BED2&&w[i]&4))(c.poi||(c.poi=new Set())).add(i);else if(v===HIVE)(c.hv||(c.hv=[])).push(i)}
  return c}
