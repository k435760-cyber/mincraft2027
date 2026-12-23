// ---------- What the third generator adds to the second: more stones, crystal caves, bones, ice hills, bushes, nests ----------
const NESTP={plains:.05,meadow:1,flower:.03,forest:.004,birch:.004,cherry:.05};
function nature(cx,cz,b,w,R){
  const x0=cx*16,z0=cz*16,C=columns(cx,cz),hm=C.h,bi=C.b,at=(x,y,z)=>(y<<8)|(z<<4)|x,r=rng(ih(cx,cz,53,seed)*4294967295),rock=v=>v===STONE||v===DEEPSLATE||v===GRANITE||v===DIORITE||v===ANDESITE,up1=y=>{if(y>R.maxY)R.maxY=y};
  // tuff in the deep and veins of quartz, also those that start next door
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const q=rng(ih(cx+dx,cz+dz,59,seed)*4294967295),X=(cx+dx)*16,Z=(cz+dz)*16;
    for(let k=0;k<3;k++){const x=X+q()*16,y=1+q()*19,z=Z+q()*16,a=1.8+q()*2.6,h=1.5+q()*1.8;for(let yy=Math.max(1,fl(y-h));yy<=y+h;yy++)for(let zz=Math.max(z0,fl(z-a));zz<=Math.min(z0+15,z+a);zz++)for(let xx=Math.max(x0,fl(x-a));xx<=Math.min(x0+15,x+a);xx++)if(((xx-x)/a)**2+((yy-y)/h)**2+((zz-z)/a)**2<1){const i=at(xx-x0,yy,zz-z0);if(b[i]===STONE||b[i]===DEEPSLATE){b[i]=STONEV;w[i]=22}}}
    for(let k=0;k<5;k++){let x=X+q()*16,y=19+(q()+q())*25,z=Z+q()*16;const a=q()*6.28,m=4+(q()*6|0);for(let i=0;i<m;i++){const xx=fl(x+(q()-.5)*2)-x0,yy=fl(y+(q()-.5)*2),zz=fl(z+(q()-.5)*2)-z0;if(xx>=0&&zz>=0&&xx<16&&zz<16&&yy>0){const j=at(xx,yy,zz);if(b[j]===STONE||b[j]===GRANITE||b[j]===DIORITE||b[j]===ANDESITE){b[j]=QUARTZ_ORE;w[j]=0}}if(i&1){x+=Math.cos(a)*.7;z+=Math.sin(a)*.7}}}}
  // a hollow ball of crystals: basalt, calcite, then crystal that goes on growing
  let geo=false;if(r()<.042){const X=7+r(),Y=15+r()*19,Z=7+r(),a=r()*6.28,e=(r()-.3)*1.2,cv=[Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e)],open=r()<.75,bud=[];
    geo=hm[119]>Y+10;if(geo)for(let y=fl(Y-7);y<=Y+7;y++)for(let z=1;z<15;z++)for(let x=1;x<15;x++){const p=[x+.5-X,y+.5-Y,z+.5-Z],d=Math.hypot(...p)+(ih(x0+x,y,z0+z,seed+3)-.5)*.45,i=at(x,y,z);if(d>6.1||b[i]===BEDROCK||b[i]===LAVA||b[i]===WATER)continue;
        const s=p[0]*cv[0]+p[1]*cv[1]+p[2]*cv[2],gap=open&&s>1&&Math.hypot(p[0]-cv[0]*s,p[1]-cv[1]*s,p[2]-cv[2]*s)<1.1;w[i]=0;
        if(d<3.3||gap)b[i]=AIR;else if(d<4.3){b[i]=AMETHYST;if(ih(x0+x,y,z0+z,seed+4)<.1){w[i]=1;bud.push([x,y,z])}}else if(d<5.2){b[i]=STONEV;w[i]=26}else if(b[i]!==AIR){b[i]=STONEV;w[i]=28}}
    for(const[x,y,z]of bud)for(let d=0;d<6;d++){const i=at(x+DIRS[d][0],y+DIRS[d][1],z+DIRS[d][2]);if(b[i]===AIR&&r()<.45){b[i]=AMCLUST;w[i]=d|(r()*4|0)<<3}}}
  const mk0=BIO[bi[119]].k;
  // old bones under deserts and swamps
  if((mk0==='desert'||mk0==='swamp')&&r()<.05&&!geo){const y=22+(r()*14|0),ax=r()<.5,n=8+(r()*4|0),put=(u,v,s,o)=>{const x=ax?u:s,z=ax?s:u;if(x<0||z<0||x>15||z>15)return;const i=at(x,v,z);if(b[i]===BEDROCK)return;const c=r()<.1;b[i]=c?COAL_ORE:BONEB;w[i]=c?0:o};
    if(hm[119]>y+8){for(let i=0;i<n;i++){put(2+i,y+4,7,ax?1:2);if(i%2===0){for(const s of[4,10])for(let j=1;j<4;j++)put(2+i,y+j,s,0);for(const s of[5,6,8,9])put(2+i,y+4,s,ax?2:1);for(const s of[5,9])put(2+i,y,s,ax?2:1)}}}}
  // hills of ice in frozen seas
  if(mk0==='focean'&&r()<.2){const X=7+r()*2,Z=7+r()*2,a=3+r()*3.4,h=3+r()*7;for(let y=SEA-6;y<=SEA+h;y++)for(let z=0;z<16;z++)for(let x=0;x<16;x++){const t=y>SEA?1-(y-SEA)/(h+1):1-(SEA-y)/9,d=Math.hypot(x+.5-X,z+.5-Z)+(ih(x0+x,y>>1,z0+z,seed+6)-.5)*1.3;if(d>a*t)continue;const i=at(x,y,z);if(b[i]!==WATER&&b[i]!==ICE&&b[i]!==AIR&&b[i]!==SNOWLAYER)continue;b[i]=d<a*t*.42&&y<=SEA+1?BLUEICE:y>SEA&&t<.45?SNOWBLOCK:PACKED_ICE;w[i]=0;up1(y)}}
  // the surface: bare spots, mud, tall flowers, bushes, bamboo
  for(let z=0;z<16;z++)for(let x=0;x<16;x++){const col=z<<4|x,h=hm[col],k=BIO[bi[col]].k,i=(h<<8)|col,up=i+256,gx=x0+x,gz=z0+z;if(h+16>=H)continue;const tp=b[i],cur=b[up],free=b[up+256]===AIR,q=ih(gx,21,gz,seed),q2=ih(gx,22,gz,seed);
    if(k==='stony'&&G2.q.n2(gx/8+40,gz/44)>.42){for(let y=h-5;y<=h;y++){const j=(y<<8)|col;if(b[j]===STONE||b[j]===GRAVEL){b[j]=STONEV;w[j]=26}}continue}
    if(tp===GRASS&&(k==='savanna'||k==='taiga')&&G2.p.n2(gx/9+15,gz/9)>.52){b[i]=COARSE;if(cur===TALLGRASS&&q<.6)b[up]=AIR;continue}
    if(k==='swamp'&&h<SEA&&tp===DIRT&&G2.p.n2(gx/10+44,gz/10)>-.1)b[i]=MUD;
    const two=(v,m)=>{b[up]=DPLANT;w[up]=v;b[up+256]=DPLANT;w[up+256]=v|8;up1(h+2)};if(!free)continue;
    if(cur===TALLGRASS){if(q<(k==='savanna'?.25:k==='plains'||k==='meadow'||k==='forest'||k==='flower'?.12:0))two(0);continue}
    if(cur===FERN){if(k==='taiga'&&q<.3)two(1);continue}
    if(cur!==AIR||tp!==GRASS&&tp!==PODZOL)continue;
    if(k==='plains'){if(G2.q.n2(gx/70+9,gz/70+5)>.56&&q<.14)two(2)}
    else if(k==='forest'||k==='birch'||k==='flower'){if(q<(k==='flower'?.035:.0045))two(3+(q2*3|0))}
    else if(k==='taiga'){if(G2.q.n2(gx/12+77,gz/12)>.58&&q<.3){b[up]=BERRY;w[up]=2+(q2*2|0)}}
    else if(k==='jungle'&&G2.q.n2(gx/15+33,gz/15)>.46&&q<.17){let n=4+(q2*11|0),j=0;while(j<n&&b[up+j*256]===AIR)j++;n=j;if(n>2){for(j=0;j<n;j++){b[up+j*256]=BAMBOO;w[up+j*256]=j===n-1?2:j>=n-3?1:0}up1(h+n)}}}
  // cocoa pods on the trunks of the jungle
  if(mk0==='jungle')for(let y=SEA+1;y<Math.min(H-1,R.maxY);y++)for(let z=0;z<16;z++)for(let x=0;x<16;x++){const i=at(x,y,z);if(b[i]!==LOG||w[i]!==5)continue;for(let a=0;a<4;a++){const X=x+F4[a][0],Z=z+F4[a][1];if(X<0||Z<0||X>15||Z>15)continue;const j=at(X,y,Z);if(b[j]===AIR&&ih(x0+X,y,z0+Z,seed+8)<.03){b[j]=COCOA;w[j]=OP4[a]|(ih(x0+X,y,z0+Z,seed+9)*3|0)<<2}}}
  // nests of bees hang under the leaves
  for(const[tx,ty,tz,kd]of treesOf(cx,cz)){if(kd!==0&&kd!==1&&kd!==3&&kd!==20)continue;const x=tx-x0,z=tz-z0,p=NESTP[BIO[bi[z<<4|x]].k];if(!p||ih(tx,23,tz,seed)>=p||z>13||x<1||x>14)continue;let y=ty+1;const leaf=()=>NEST_.some(([a,c])=>b[at(x+a,y,z+c)]===LEAVES);while(y<ty+12&&!leaf())y++;y--;if(y<ty+2||b[at(x,y,z)]!==LOG)continue;
    for(const[a,c]of NEST_){const j=at(x+a,y,z+c);if(b[j]===AIR&&b[at(x+a,y,z+c+1)]===AIR){b[j]=HIVE;w[j]=4|64|(ih(tx,24,tz,seed)*6|0)<<3;break}}}}
const NEST_=[[0,1],[1,0],[-1,0]];
