// ---------- The newest land: loose snow on the peaks, old places half buried in the ground ----------
const NEWGEN=6; // 6: villages have their hay, stalls and gardens
function newland(cx,cz,b,w,R){const x0=cx*16,z0=cz*16,C=columns(cx,cz),hm=C.h,bi=C.b,at=(x,y,z)=>(y<<8)|(z<<4)|x,r=rng(ih(cx,cz,97,seed)*4294967295);
  // patches of loose snow, two or three deep
  for(let z=0;z<16;z++)for(let x=0;x<16;x++){const c=z<<4|x,k=BIO[bi[c]].k;if(k!=='peaks')continue;const n=G2.p.n2((x0+x)/9+31,(z0+z)/9);if(n<.42)continue;const h=hm[c];for(let q=0;q<(n>.55?3:2);q++){const i=at(x,h-q,z);if(b[i]===SNOWBLOCK){b[i]=PSNOW;w[i]=0}}if(b[at(x,h+1,z)]===SNOWLAYER){b[at(x,h+1,z)]=AIR;w[at(x,h+1,z)]=0}}
  const P=plansNear(cx,cz);
  // around ruins under the sea and tombs some of the sand hides something
  for(const p of P)if(p.k==='ruin'||p.k==='tomb')for(let i=0;i<5;i++){const x=ri2(r,16),z=ri2(r,16);if(Math.hypot(x0+x-p.x,z0+z-p.z)>15)continue;for(let y=Math.min(H-2,hm[z<<4|x]+2);y>4;y--){const j=at(x,y,z),v=b[j];if(v===AIR||v===WATER)continue;if((v===SAND||v===GRAVEL)&&b[at(x,y-1,z)]!==AIR){b[j]=SUSP;w[j]=8|(v===GRAVEL?1:0)}break}}
  // mushrooms whose floor was dug away
  if(P.length)for(let i=256;i<b.length;i++)if((b[i]===MUSH_B||b[i]===MUSH_R)&&b[i-256]===AIR)b[i]=AIR;
  // an old place of work: broken walls, a floor under gravel
  if(P.length||r()>.03)return;const X=8,Z=8,k=BIO[bi[Z<<4|X]].k;let lo=255,hi=0;for(let z=1;z<15;z++)for(let x=1;x<15;x++){const h=hm[z<<4|x];lo=Math.min(lo,h);hi=Math.max(hi,h)}if(lo<=SEA||hi-lo>3||!groundOk(x0+X,z0+Z))return;
  const dry=k==='desert'||k==='badlands',wall=dry?[[SANDSTONE,0],[STONEV,8],[TERRACOTTA,0]]:[[COBBLE,0],[MOSSY,0],[BRICK,0],[TERRACOTTA,0]],fil=dry?SAND:GRAVEL,put=(x,y,z,v,m=0)=>{const j=at(x,y,z);b[j]=v;w[j]=m;if(y>R.maxY)R.maxY=y},any=()=>wall[ri2(r,wall.length)];
  for(let z=2;z<14;z++)for(let x=2;x<14;x++){const h=hm[z<<4|x],e=x===2||z===2||x===13||z===13,in_=x===8&&z>4&&z<12;const o=b[at(x,h+1,z)];if(o!==AIR&&!SOLID[o]&&!LIQ[o])put(x,h+1,z,AIR);
    if(e||in_){const t=h+(r()<.24?1+ri2(r,2):r()<.6?0:-1);for(let y=lo-2;y<=t;y++)put(x,y,z,...any())}else{put(x,lo-3,z,...any());for(let y=lo-2;y<=h;y++){const s=y>lo-3&&r()<.055;s?put(x,y,z,SUSP,8|(fil===GRAVEL?1:0)):y<h||r()<.45?put(x,y,z,fil):0}}}}
