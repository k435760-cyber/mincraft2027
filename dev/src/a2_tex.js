// ---------- Textures: every 16 x 16 tile is drawn by code into one atlas ----------
const TS=16,AW=32,APX=AW*TS,AT=new Uint8ClampedArray(APX*APX*4),T={},TN=[],SOFT=new Set();
const HEXC={};
const hex=c=>HEXC[c]||(HEXC[c]=[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16),c.length>7?parseInt(c.slice(7,9),16):255]);
const sh=(c,v)=>[c[0]+v,c[1]+v,c[2]+v],dk=(c,k)=>[c[0]*k,c[1]*k,c[2]*k],mixc=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const each=f=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++)f(x,y)};
const TINT=230; // texels with this alpha are coloured by the biome or the dye
function tile(name,fn,soft){
  const t=T[name]=TN.length;TN.push(name);if(soft)SOFT.add(t);
  const ox=(t%AW)*TS,oy=(t/AW|0)*TS,r=rng(strSeed(name)),at=(x,y)=>((oy+y)*APX+ox+x)*4;
  const p=(x,y,c,a)=>{x|=0;y|=0;if(x<0||y<0||x>15||y>15)return;if(typeof c==='string')c=hex(c);const j=at(x,y);AT[j]=c[0];AT[j+1]=c[1];AT[j+2]=c[2];AT[j+3]=a??c[3]??255};
  p.at=(x,y)=>{const j=at(x,y);return[AT[j],AT[j+1],AT[j+2]]};
  p.clr=(x,y)=>{if(x>=0&&y>=0&&x<16&&y<16)AT[at(x,y)+3]=0};
  p.has=(x,y)=>x>=0&&y>=0&&x<16&&y<16&&AT[at(x,y)+3]>0;
  p.copy=n=>{const s=T[n],sx=(s%AW)*TS,sy=(s/AW|0)*TS;each((x,y)=>{const a=((sy+y)*APX+sx+x)*4,b=at(x,y);for(let k=0;k<4;k++)AT[b+k]=AT[a+k]})};
  fn(p,r);return t}
// tileable random field, blurred along x and y, turned into ranks 0..1
function field(r,bx=0,by=0){let a=Float32Array.from({length:256},r);
  const blur=(dx,dy)=>{const b=new Float32Array(256);each((x,y)=>{b[y*16+x]=(a[y*16+x]*2+a[((y+dy)&15)*16+((x+dx)&15)]+a[((y-dy)&15)*16+((x-dx)&15)])/4});a=b};
  for(let i=0;i<bx;i++)blur(1,0);for(let i=0;i<by;i++)blur(0,1);
  const o=Array.from({length:256},(_,i)=>i).sort((i,j)=>a[i]-a[j]),k=new Float32Array(256);o.forEach((i,n)=>k[i]=n/256);return k}
const pick=(v,L)=>{for(const[s,c]of L){if(v<s)return c;v-=s}return L[L.length-1][1]};
const paint=(p,f,c,L,al)=>each((x,y)=>{const v=pick(f[y*16+x],L);if(v===null)p.clr(x,y);else p(x,y,sh(c,v),al)});
// jittered cells, for cobblestone and friends
function cells(r,n){const s=16/n,P=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++)P.push([(i+.2+r()*.6+(j%2)*.5)*s,(j+.2+r()*.6)*s,r()]);
  return(x,y)=>{let b=null,d1=99,d2=99,vx=0,vy=0;for(const q of P){let dx=x+.5-q[0],dy=y+.5-q[1];dx-=Math.round(dx/16)*16;dy-=Math.round(dy/16)*16;const d=Math.hypot(dx,dy*1.15);if(d<d1){d2=d1;d1=d;b=q;vx=dx;vy=dy}else if(d<d2)d2=d}return{g:d2-d1,vx,vy,q:b[2]}}}
const cobbleT=(p,r,c,n=4)=>{const f=cells(r,n);each((x,y)=>{const q=f(x,y),e=q.g<1.05;p(x,y,sh(c,e?-46+r()*8:(q.q-.5)*26+(q.vx+q.vy<-1.6?18:q.vx+q.vy>1.8?-14:2)+(r()-.5)*10))})};
const blob=(p,cx,cy,rx,ry,fn)=>each((x,y)=>{const d=((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2;if(d<1)p(x,y,fn(x,y,d))});
const outline=(p,c)=>{const L=[];each((x,y)=>{if(!p.has(x,y)&&(p.has(x-1,y)||p.has(x+1,y)||p.has(x,y-1)||p.has(x,y+1)))L.push([x,y])});for(const q of L){const[x,y]=q,n=[[-1,0],[1,0],[0,-1],[0,1]].filter(([a,b])=>p.has(x+a,y+b)).map(([a,b])=>p.at(x+a,y+b)),k=typeof c==='string'?hex(c):c;q[2]=[0,1,2].map(i=>n.reduce((s,v)=>s+v[i],0)/n.length*.36+k[i]*.55)}for(const[x,y,v]of L)p(x,y,v)};
const art=(p,rows,pal,ox=0,oy=0)=>rows.forEach((row,y)=>[...row].forEach((ch,x)=>{const c=pal[ch];if(c)p(x+ox,y+oy,c)}));

const WOOD=[{k:'oak',n:'참나무',bark:[106,82,52],plank:[180,144,92]},{k:'birch',n:'자작나무',bark:[224,222,214],plank:[214,198,148]},
  {k:'spruce',n:'가문비나무',bark:[66,48,32],plank:[122,90,56]},{k:'cherry',n:'벚나무',bark:[74,46,56],plank:[230,184,178]},
  {k:'acacia',n:'아카시아나무',bark:[112,106,98],plank:[186,104,60]},{k:'jungle',n:'정글나무',bark:[96,78,40],plank:[172,124,90]}];
const DYES=[['하얀색',240,240,235],['주황색',236,124,38],['자홍색',198,78,186],['하늘색',86,170,226],['노란색',246,208,58],['연두색',128,200,48],['분홍색',240,150,180],['회색',84,88,92],
  ['밝은 회색',160,162,158],['청록색',32,144,150],['보라색',128,62,180],['파란색',56,72,178],['갈색',122,80,50],['초록색',78,118,42],['빨간색',184,48,42],['검은색',34,34,40]].map(([n,...c])=>({n,c}));

// --- ground ---
const DIRTC=[128,92,62],STONEC=[126,127,130],DEEPC=[78,78,86];
const DIRTP=[[.14,-30],[.3,-12],[.34,2],[.17,14],[.05,30]],STONEP=[[.13,-20],[.3,-7],[.37,3],[.2,13]];
const dirtT=(p,r)=>paint(p,field(r,1,1),DIRTC,DIRTP);
tile('dirt',dirtT);
tile('grass_top',(p,r)=>paint(p,field(r,1,0),[158,158,158],[[.16,-30],[.34,-10],[.3,6],[.2,24]],TINT));
const fringe=(p,r,fn,mn=2)=>{for(let x=0;x<16;x++){const d=mn+(r()*3|0);for(let y=0;y<d;y++)fn(x,y,y===d-1)}};
tile('grass_side',(p,r)=>{dirtT(p,r);fringe(p,r,(x,y,l)=>p(x,y,sh([158,158,158],l?-34:(r()-.5)*44),TINT))});
tile('snow_side',(p,r)=>{dirtT(p,r);fringe(p,r,(x,y,l)=>p(x,y,sh([240,246,252],l?-20:(r()-.5)*10)),3)});
tile('snow',(p,r)=>paint(p,field(r,2,2),[240,246,252],[[.2,-9],[.5,-2],[.3,4]]));
tile('podzol',(p,r)=>paint(p,field(r,1,1),[104,72,40],[[.18,-26],[.3,-8],[.32,6],[.2,24]]));
tile('podzol_side',(p,r)=>{dirtT(p,r);fringe(p,r,(x,y,l)=>p(x,y,sh([104,72,40],l?-24:(r()-.5)*34)))});
tile('path_top',(p,r)=>{paint(p,field(r,1,1),[156,124,72],[[.16,-22],[.3,-6],[.34,5],[.2,16]]);for(let i=0;i<16;i++)for(const[x,y]of[[i,0],[i,15],[0,i],[15,i]])if(r()<.6)p(x,y,sh([156,124,72],-26))});
tile('path_side',(p,r)=>{dirtT(p,r);fringe(p,r,(x,y)=>p(x,y,sh([150,118,68],(r()-.5)*24)))});
tile('farm_dry',(p,r)=>{const f=field(r,2,0);each((x,y)=>p(x,y,sh([142,104,72],(y%4===0?-34:y%4===1?-10:6)+(f[y*16+x]-.5)*24)))});
tile('farm_wet',(p,r)=>{const f=field(r,2,0);each((x,y)=>p(x,y,sh([84,56,36],(y%4===0?-26:y%4===1?-8:6)+(f[y*16+x]-.5)*20)))});
tile('sand',(p,r)=>paint(p,field(r,1,1),[222,208,158],[[.14,-16],[.3,-5],[.38,3],[.18,11]]));
tile('red_sand',(p,r)=>paint(p,field(r,1,1),[196,108,46],[[.14,-16],[.3,-5],[.38,3],[.18,11]]));
tile('gravel',(p,r)=>{const f=cells(r,6);each((x,y)=>{const q=f(x,y);p(x,y,sh(q.q<.3?[150,140,134]:q.q<.65?[128,122,120]:[108,102,102],q.g<.7?-34:(r()-.5)*18+(q.vx+q.vy<0?8:-4)))})});
tile('clay',(p,r)=>paint(p,field(r,3,1),[158,165,180],[[.2,-11],[.4,-2],[.4,7]]));
tile('mud',(p,r)=>paint(p,field(r,2,2),[70,64,66],[[.2,-14],[.4,-3],[.4,8]]));
// --- stone family ---
const stoneT=(p,r,c=STONEC)=>paint(p,field(r,3,1),c,STONEP);
tile('stone',stoneT);
const speck=(c,L)=>(p,r)=>{const f=field(r,1,1);each((x,y)=>{const e=pick(f[y*16+x],L);p(x,y,Array.isArray(e)?sh(e,(r()-.5)*8):sh(c,e))})};
tile('granite',speck([156,108,88],[[.14,-24],[.32,-6],[.3,8],[.12,[188,148,130]],[.12,[120,78,66]]]));
tile('diorite',speck([186,186,188],[[.16,-34],[.24,-14],[.36,8],[.24,26]]));
tile('andesite',speck([134,136,136],[[.16,-20],[.34,-6],[.32,6],[.18,18]]));
const polish=n=>(p,r)=>{p.copy(n);for(let i=0;i<16;i++)for(const[x,y,v]of[[i,0,1],[0,i,1],[i,15,-1],[15,i,-1]]){const c=n==='granite'?[156,108,88]:n==='diorite'?[186,186,188]:[134,136,136];p(x,y,sh(c,v>0?22:-30))}};
tile('polished_granite',polish('granite'));tile('polished_diorite',polish('diorite'));tile('polished_andesite',polish('andesite'));
tile('deepslate',(p,r)=>{const f=field(r,5,0);each((x,y)=>p(x,y,sh(DEEPC,pick(f[y*16+x],[[.16,-20],[.34,-7],[.32,4],[.18,16]])+(y%5===4?-8:0))))});
tile('deepslate_top',(p,r)=>paint(p,field(r,2,2),DEEPC,[[.16,-18],[.34,-6],[.32,5],[.18,15]]));
tile('cobble',(p,r)=>cobbleT(p,r,[128,129,131]));
tile('mossy_cobble',(p,r)=>{cobbleT(p,r,[128,129,131]);const f=field(r,2,2);each((x,y)=>{if(f[y*16+x]>.62)p(x,y,sh([84,116,58],(r()-.5)*36))})});
tile('cobdeep',(p,r)=>cobbleT(p,r,[82,82,90]));
tile('bedrock',(p,r)=>{const f=field(r,2,2);each((x,y)=>p(x,y,sh([70,70,72],pick(f[y*16+x],[[.25,-42],[.25,-14],[.25,14],[.25,48]]))))});
tile('obsidian',(p,r)=>{const f=field(r,2,2);each((x,y)=>p(x,y,pick(f[y*16+x],[[.42,'#120e1c'],[.3,'#1e1630'],[.18,'#2e2148'],[.1,'#4a3578']])))});
tile('sandstone_top',(p,r)=>paint(p,field(r,2,2),[224,212,164],[[.2,-9],[.4,-2],[.4,5]]));
tile('sandstone',(p,r)=>{const f=field(r,5,0);each((x,y)=>p(x,y,sh([222,208,158],y<2?9:y===2?-22:y===13?-16:(f[y*16+x]-.5)*22)))});
tile('sandstone_cut',(p,r)=>{const f=field(r,3,1);each((x,y)=>{const e=x===0||y===0||x===15||y===15;p(x,y,sh([222,208,158],e?-20:x===1||y===1?14:(f[y*16+x]-.5)*10))})});
tile('sandstone_chis',(p,r)=>{const f=field(r,3,1);each((x,y)=>{const e=x===0||y===0||x===15||y===15,d=Math.abs(x-7.5)+Math.abs(y-7.5);p(x,y,sh([222,208,158],e?-20:(d>4&&d<6)||d<2?-30:(f[y*16+x]-.5)*10))})});
tile('terracotta',(p,r)=>paint(p,field(r,3,2),[152,94,68],[[.2,-7],[.5,0],[.3,6]]));
tile('terra_dyed',(p,r)=>paint(p,field(r,3,2),[214,214,214],[[.2,-10],[.5,0],[.3,8]],TINT));
tile('concrete',(p,r)=>paint(p,field(r,1,1),[232,232,232],[[.3,-4],[.4,0],[.3,3]],TINT));
tile('wool',(p,r)=>{const f=field(r,1,1);each((x,y)=>p(x,y,sh([226,226,226],((x+y*3)%5===0?-22:(x*3+y)%4===0?10:0)+(f[y*16+x]-.5)*22),TINT))});
tile('ice',(p,r)=>{const f=field(r,3,3);each((x,y)=>p(x,y,sh([150,192,246],(f[y*16+x]-.5)*24),176));for(let k=0;k<4;k++){const y0=r()*16|0;for(let x=0;x<6;x++)p((k*4+x)&15,(y0+x)&15,[236,248,255],214)}},1);
tile('packed_ice',(p,r)=>{const f=field(r,3,3);each((x,y)=>p(x,y,sh([146,184,242],(f[y*16+x]-.5)*30)));for(let k=0;k<5;k++){const y0=r()*16|0;for(let x=0;x<7;x++)p((k*4+x)&15,(y0+x)&15,[206,226,255])}});
// --- ores: gem clusters set into stone or deep stone ---
const GEMS=[[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[1,1]],[[0,0],[0,1],[1,1],[-1,1]],[[0,0],[1,0],[2,0],[1,1]],[[0,0],[0,1]],[[0,0],[1,0],[0,1],[1,1],[2,1]]];
const ore=(nm,c,deep)=>tile(nm+(deep?'_deep':''),(p,r)=>{p.copy(deep?'deepslate':'stone');
  for(const[cx,cy]of[[3,2],[10,3],[6,7],[12,9],[2,11],[8,12]]){const g=GEMS[r()*6|0],x0=cx+(r()*2|0),y0=cy+(r()*2|0);
    for(const[a,b]of g)for(const[da,db]of[[1,0],[0,1],[1,1]])p(x0+a+da,y0+b+db,sh(deep?DEEPC:STONEC,-34));
    g.forEach(([a,b],i)=>p(x0+a,y0+b,i===0?c[0]:i===g.length-1?c[2]:c[1]))}});
const OREC={coal:['#4a4a4e','#2a2a2e','#18181a'],iron:['#f0cdb0','#d8a884','#b07e5c'],gold:['#fff4a0','#f6d23c','#c89a18'],diamond:['#d4fffb','#62e4e0','#2fa7ac'],
  lapis:['#7fa0ff','#345fd4','#1c3a96'],redstone:['#ff8a7a','#e02418','#94100a'],emerald:['#b4ffce','#2fd46c','#108a40'],copper:['#ffb48a','#d8744a','#5fae8c']};
for(const k in OREC){ore(k+'_ore',OREC[k].map(hex));ore(k+'_ore',OREC[k].map(hex),1)}
const gemBlock=(c,style)=>(p,r)=>{const f=field(r,2,2);each((x,y)=>{const e=x===0||y===0||x===15||y===15,i=x===1||y===1,o=x===14||y===14;
  let v=(f[y*16+x]-.5)*14;if(style===1&&!e){v+=((x+y)%6<2?16:0)-((x-y+32)%8===0?12:0)}if(style===2&&!e&&!i&&!o)v+=y%4===0?-14:y%4===1?10:0;if(style===3)v=(f[y*16+x]-.5)*52;
  p(x,y,sh(c,e?-44:i?26:o?-18:v))})};
[['coal',[38,38,42],3],['iron',[220,220,218],2],['gold',[248,212,64],2],['diamond',[106,226,220],1],['lapis',[44,82,190],3],['redstone',[176,28,18],3],['emerald',[52,206,104],1],['copper',[204,116,82],2]].forEach(([k,c,s])=>tile(k+'_block',gemBlock(c,s)));
// --- bricks ---
const brickT=(c,m,w,h)=>(p,r)=>each((x,y)=>{const row=y/h|0,X=(x+(row%2)*(w>>1))%w,mt=y%h===h-1||X===w-1;p(x,y,mt?sh(m,(r()-.5)*10):sh(c,((row*7+((x+(row%2)*(w>>1))/w|0)*13)%5-2)*5+(r()-.5)*14+(y%h===0||X===0?12:0)))});
tile('bricks',brickT([158,74,56],[186,176,166],8,4));
const sb=brickT([132,133,136],[86,87,90],16,8);
tile('stone_bricks',sb);tile('mossy_bricks',(p,r)=>{sb(p,r);const f=field(r,2,2);each((x,y)=>{if(f[y*16+x]>.64)p(x,y,sh([84,116,58],(r()-.5)*36))})});
tile('cracked_bricks',(p,r)=>{sb(p,r);for(let k=0;k<4;k++){let x=r()*16|0,y=r()*16|0;for(let i=0;i<7;i++){p(x,y,'#4a4b4e');p(x+1,y,'#9a9b9e');x+=(r()*3|0)-1;y+=r()<.7?1:0}}});
tile('chiseled_bricks',(p,r)=>each((x,y)=>{const d=Math.max(Math.abs(x-7.5),Math.abs(y-7.5));p(x,y,sh([132,133,136],d>7?-40:d>6?16:d>5?-34:d>3.5?10:d>2.5?-34:(r()-.5)*14))}));
tile('deep_bricks',brickT([80,80,88],[44,44,50],8,4));
tile('smooth_stone',(p,r)=>{const f=field(r,2,2);each((x,y)=>p(x,y,x===0||y===0||x===15||y===15?'#8b8c8e':sh([166,167,169],(f[y*16+x]-.5)*12)))});
tile('smooth_side',(p,r)=>{const f=field(r,2,2);each((x,y)=>p(x,y,x===0||x===15||y===0||y===7||y===8||y===15?'#8b8c8e':sh([166,167,169],(f[y*16+x]-.5)*12)))});
// --- wood sets ---
const JX=[6,13,3,10];
const planksT=(p,r,c)=>{const f=field(r,5,0);each((x,y)=>{const b=y>>2;let v=pick(f[y*16+x],[[.2,-14],[.35,-4],[.33,5],[.12,14]]);if(y%4===3)v=-36;else if(x===JX[b])v-=26;else if(y%4===0)v+=9;p(x,y,sh(c,v))})};
for(const w of WOOD){
  tile(w.k+'_planks',(p,r)=>planksT(p,r,w.plank));
  tile(w.k+'_side',(p,r)=>{const f=field(r,0,5);
    if(w.k==='birch'){paint(p,f,w.bark,[[.2,-14],[.5,-3],[.3,6]]);for(let k=0;k<9;k++){const x=r()*16|0,y=r()*16|0,l=2+(r()*4|0);for(let i=0;i<l;i++){p((x+i)&15,y,'#3a3632');if(r()<.4)p((x+i)&15,(y+1)&15,'#6a645c')}}}
    else paint(p,f,w.bark,[[.17,-28],[.3,-11],[.36,3],[.17,18]])});
  tile(w.k+'_top',(p,r)=>each((x,y)=>{const d=Math.max(Math.abs(x-7.5),Math.abs(y-7.5)),q=Math.hypot(x-7.5,y-7.5)*.5+d*.5;p(x,y,d>6.6?sh(w.bark,(r()-.5)*24):sh(w.plank,((q*1.0|0)%2?-18:6)+(r()-.5)*12))}));
  tile(w.k+'_leaves',(p,r)=>{const f=field(r,1,1),ck=w.k==='cherry',c=ck?[242,172,202]:w.k==='spruce'?[140,140,140]:[150,150,150];
    paint(p,f,c,[[w.k==='spruce'?.12:.19,null],[.2,ck?-52:-46],[.27,ck?-18:-14],[.22,8],[.12,ck?13:32]],ck?255:TINT)});
  tile(w.k+'_sapling',(p,r)=>{for(let y=8;y<16;y++){p(7,y,sh(w.bark,-6));if(y>11)p(8,y,sh(w.bark,-26))}const ck=w.k==='cherry',c=ck?[240,166,198]:w.k==='spruce'?[60,98,58]:w.k==='birch'?[122,164,74]:w.k==='acacia'?[126,150,48]:w.k==='jungle'?[54,136,38]:[76,140,50];
    if(w.k==='spruce')for(let y=1;y<11;y++){const q=1+((y%4)*1.3|0)+(y>>2);for(let x=8-q;x<7+q;x++)p(x,y,sh(c,(r()-.5)*44))}
    else for(let y=1;y<10;y++)for(let x=2;x<14;x++){const d=((x-7.5)/5.4)**2+((y-5)/4.4)**2;if(d<1&&r()<.86)p(x,y,sh(c,(r()-.5)*50-(d>.7?20:0)))}});
  const door=(up)=>(p,r)=>{each((x,y)=>{const fr=x<2||x>13||(up?y<2:y>13)||(up&&y>8&&y<11)||(!up&&y>5&&y<8);p(x,y,sh(w.plank,fr?-34+(r()-.5)*8:(x===2||x===7||x===8?-20:4)+(r()-.5)*12))});
    if(up)for(const a of[3,9])for(let y=3;y<8;y++)for(let x=a;x<a+4;x++)p.clr(x,y)};
  tile(w.k+'_door_t',door(1));tile(w.k+'_door_b',(p,r)=>{door(0)(p,r);p(12,1,'#2e2e30');p(12,2,'#b0b2b6');p(13,2,'#6a6c70')});
  tile(w.k+'_trapdoor',(p,r)=>{each((x,y)=>{const fr=x<2||x>13||y<2||y>13,m=x===7||x===8||y===7||y===8;p(x,y,sh(w.plank,fr?-22+(r()-.5)*8:m?-10:4+(r()-.5)*10))});for(const a of[3,10])for(const b of[3,10])for(let y=b;y<b+3;y++)for(let x=a;x<a+3;x++)p.clr(x,y)})}
// --- glass ---
tile('glass',p=>{for(let i=0;i<16;i++){p(i,0,'#e4f2f7');p(i,15,'#a6ccd2');p(0,i,'#e4f2f7');p(15,i,'#a6ccd2')}for(const[x,y]of[[3,5],[4,4],[5,3],[4,6],[5,5],[6,4],[10,12],[11,11],[12,10]])p(x,y,'#ffffff')});
tile('stained',p=>each((x,y)=>p(x,y,x===0||y===0||x===15||y===15?[235,235,235]:[210,210,210],x===0||y===0||x===15||y===15?225:112)),1);
tile('pane_edge',p=>each((x,y)=>p(x,y,'#c4dde4')));
tile('bars',p=>{for(const x of[2,3,7,8,12,13])for(let y=0;y<16;y++)p(x,y,x%5===2?'#8d9094':'#5c5f64');for(const y of[1,14])for(let x=0;x<16;x++)p(x,y,'#74777c')});
tile('iron_door_t',(p,r)=>{each((x,y)=>{const e=x===0||x===15||y===0;p(x,y,sh([206,208,210],e?-50:x===1||y===1?20:(r()-.5)*8))});for(const a of[3,9])for(let y=3;y<7;y++)for(let x=a;x<a+4;x++)p.clr(x,y)});
tile('iron_door_b',(p,r)=>{each((x,y)=>{const e=x===0||x===15||y===15;p(x,y,sh([206,208,210],e?-50:x===1?20:y===7?-26:(r()-.5)*8))});p(12,1,'#3a3a3c');p(12,2,'#3a3a3c')});
// --- workstations and furniture ---
tile('table_top',(p,r)=>{const f=field(r,3,0);each((x,y)=>{const e=x<1||y<1||x>14||y>14,g=x===5||x===10||y===5||y===10;p(x,y,sh(e?[98,70,40]:g?[126,92,54]:[192,156,102],(f[y*16+x]-.5)*(g||e?8:22)))})});
const tside=(p,r)=>{planksT(p,r,WOOD[0].plank);for(let x=0;x<16;x++)for(let y=0;y<3;y++)p(x,y,sh([132,96,56],(r()-.5)*14+(y===2?-24:0)))};
tile('table_side',(p,r)=>{tside(p,r);for(let y=5;y<12;y++)p(3,y,'#5a3c20');for(let x=2;x<6;x++){p(x,4,'#8a8c90');p(x,5,'#606266')}for(let i=0;i<6;i++){p(8+i,11-i,'#d8dadc');p(8+i,12-i,'#94969a')}p(7,12,'#5a3c20');p(7,13,'#5a3c20')});
tile('table_front',(p,r)=>{tside(p,r);for(let x=3;x<9;x++){p(x,7,'#d8dadc');p(x,8,x%2?'#94969a':'#c2c4c8')}for(const[x,y]of[[2,7],[2,8],[1,7]])p(x,y,'#5a3c20');for(let y=7;y<13;y++)p(11,y,'#5a3c20');for(let x=9;x<14;x++){p(x,5,'#808286');p(x,6,'#5a5c60')}});
const stoneFrame=(p,r)=>{cobbleT(p,r,[118,119,121],4);for(let i=0;i<16;i++){p(i,0,'#58595b');p(i,15,'#4c4d4f')}};
tile('furnace_side',stoneFrame);
tile('furnace_top',(p,r)=>{cobbleT(p,r,[136,137,139],4);for(let i=0;i<16;i++)for(const[x,y]of[[i,0],[i,15],[0,i],[15,i]])p(x,y,'#5c5d5f')});
const mouth=(p,r,on,x0=3,x1=13,y0=7,y1=14)=>{for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const q=(y-y0)/(y1-y0-1)+(r()-.5)*.5;p(x,y,on?(q>.78?'#ffe878':q>.45?'#ff9e2c':q>.2?'#d6521c':'#3c1c0c'):y===y1-3?'#48494b':'#141416')}};
for(const on of[0,1])tile(on?'furnace_on':'furnace_front',(p,r)=>{stoneFrame(p,r);for(let x=2;x<14;x++){p(x,2,'#5c5d5f');p(x,6,'#3a3b3d')}for(let x=3;x<13;x+=3)p(x,4,'#2a2b2d');mouth(p,r,on);for(let y=7;y<14;y++){p(2,y,'#3a3b3d');p(13,y,'#8e8f91')}});
for(const on of[0,1])tile(on?'smoker_on':'smoker_front',(p,r)=>{planksT(p,r,[96,72,46]);for(let i=0;i<16;i++){p(0,i,'#4a3420');p(15,i,'#4a3420');p(i,0,'#6a6b6d');p(i,15,'#6a6b6d')}for(let y=3;y<6;y++)for(let x=3;x<13;x++)p(x,y,y===4?'#2a2b2d':'#5c5d5f');mouth(p,r,on,4,12,8,14)});
tile('smoker_side',(p,r)=>{planksT(p,r,[96,72,46]);for(let i=0;i<16;i++){p(0,i,'#4a3420');p(15,i,'#4a3420')}for(let x=0;x<16;x++)for(const y of[0,1,14,15])p(x,y,sh([112,113,115],(r()-.5)*16))});
tile('smoker_top',(p,r)=>{cobbleT(p,r,[120,121,123],4);for(let y=5;y<11;y++)for(let x=5;x<11;x++)p(x,y,(x+y)%2?'#1c1c1e':'#3a3a3c')});
for(const on of[0,1])tile(on?'blast_on':'blast_front',(p,r)=>{each((x,y)=>p(x,y,sh([146,148,152],(x%8===0||y%8===0?-34:x%8===1||y%8===1?18:0)+(r()-.5)*10)));for(let y=2;y<6;y++)for(let x=3;x<13;x++)p(x,y,y%2?'#3a3b3d':'#606266');mouth(p,r,on,4,12,8,14)});
tile('blast_side',(p,r)=>each((x,y)=>p(x,y,sh([146,148,152],(x%8===0||y%8===0?-34:x%8===1||y%8===1?18:0)+(r()-.5)*10))));
const woodPanel=(p,r,c)=>{const f=field(r,4,0);each((x,y)=>{const e=x===0||y===0||x===15||y===15;p(x,y,e?dk(c,.42):sh(c,(f[y*16+x]-.5)*26+(y%5===4?-22:0)))})};
tile('chest_side',(p,r)=>{woodPanel(p,r,[166,116,54]);for(let x=1;x<15;x++){p(x,5,'#402c14');p(x,4,sh([166,116,54],-26))}});
tile('chest_top',(p,r)=>woodPanel(p,r,[172,122,58]));
tile('chest_front',(p,r)=>{p.copy('chest_side');for(let y=3;y<8;y++)for(let x=7;x<9;x++)p(x,y,y===3||y===7?'#5a5c60':x===7?'#e4e6e8':'#aeb0b4')});
tile('chest_lock',p=>each((x,y)=>p(x,y,x<2?'#e4e6e8':'#aeb0b4')));
tile('barrel_side',(p,r)=>{const f=field(r,0,4);each((x,y)=>p(x,y,y===3||y===12?sh([92,94,98],(r()-.5)*10):sh([150,112,66],(x%4===0?-34:0)+(f[y*16+x]-.5)*24)))});
tile('barrel_top',(p,r)=>{planksT(p,r,[150,112,66]);each((x,y)=>{const d=Math.max(Math.abs(x-7.5),Math.abs(y-7.5));if(d>6.6)p(x,y,sh([96,68,38],(r()-.5)*12))});for(let y=6;y<10;y++)for(let x=6;x<10;x++)p(x,y,'#3a2814')});
tile('barrel_bottom',(p,r)=>{planksT(p,r,[132,98,58]);each((x,y)=>{const d=Math.max(Math.abs(x-7.5),Math.abs(y-7.5));if(d>6.6)p(x,y,sh([96,68,38],(r()-.5)*12))})});
tile('bookshelf',(p,r)=>{planksT(p,r,WOOD[0].plank);for(const y0 of[2,9]){for(let y=y0;y<y0+5;y++)for(let x=1;x<15;x++)p(x,y,'#33230f');let x=1;while(x<15){const w=1+(r()*2|0),h=4+(r()*2|0),c=[[150,48,40],[52,84,140],[66,112,56],[190,150,60],[110,64,130],[180,170,150]][r()*6|0];for(let i=0;i<w&&x<15;i++,x++)for(let y=y0+5-h;y<y0+5;y++)p(x,y,sh(c,(y===y0+6-h?26:0)+(i?-16:0)));if(r()<.2)x++}}});
tile('ench_top',(p,r)=>{each((x,y)=>{const d=Math.max(Math.abs(x-7.5),Math.abs(y-7.5));p(x,y,d>6.6?'#201634':d>5?sh([150,36,52],(r()-.5)*16):sh([178,42,60],(r()-.5)*16))});for(const[x,y]of[[2,2],[13,2],[2,13],[13,13]])p(x,y,'#7af0ea')});
tile('ench_side',(p,r)=>{p.copy('obsidian');for(let x=0;x<16;x++)for(let y=4;y<7;y++)p(x,y,sh([170,40,56],(r()-.5)*18+(y===6?-40:0)));for(const x of[1,2,13,14])for(const y of[4,5])p(x,y,'#7af0ea')});
tile('book_cover',(p,r)=>each((x,y)=>p(x,y,x<8?sh([120,52,40],(r()-.5)*14):sh([238,230,206],(y%3===1&&x>9&&x<15?-60:0)+(r()-.5)*8))));
tile('anvil',(p,r)=>{const f=field(r,3,3);each((x,y)=>p(x,y,sh([70,71,76],(f[y*16+x]-.5)*28)))});
tile('anvil_top',(p,r)=>{const f=field(r,3,3);each((x,y)=>{const e=x<3||x>12;p(x,y,sh([88,90,96],e?-26:(f[y*16+x]-.5)*24+(x===3?20:0)))})});
for(const k of[1,2])tile('anvil_top'+k,(p,r)=>{p.copy('anvil_top');for(let q=0;q<k*3;q++){let x=3+(r()*9|0),y=r()*14|0;for(let i=0;i<4+k;i++){p(x,y,'#2c2d31');p(x+1,y,'#77797f');x+=(r()*3|0)-1;y+=1}}});
tile('composter_side',(p,r)=>{const f=field(r,0,3);each((x,y)=>p(x,y,sh([138,96,52],(x%4===0?-34:(f[y*16+x]-.5)*20)+(y<2||y>13?-22:0))))});
tile('composter_top',(p,r)=>each((x,y)=>{const e=x<2||y<2||x>13||y>13;p(x,y,e?sh([138,96,52],(r()-.5)*14):'#241810')}));
tile('compost',(p,r)=>paint(p,field(r,1,1),[84,66,36],[[.2,-24],[.3,-6],[.3,8],[.2,28]]));
tile('cauldron',(p,r)=>each((x,y)=>p(x,y,sh([68,69,74],(y<2?22:x%8===0?-14:0)+(r()-.5)*12))));
tile('cauldron_top',(p,r)=>each((x,y)=>{const e=x<2||y<2||x>13||y>13;p(x,y,e?sh([86,87,92],(r()-.5)*10):'#1c1c20')}));
tile('spawner',(p,r)=>{for(let i=0;i<16;i++)for(const k of[0,5,10,15]){p(i,k,sh([44,52,62],(r()-.5)*20));p(k,i,sh([44,52,62],(r()-.5)*20))}});
tile('note',(p,r)=>{woodPanel(p,r,[122,82,54]);art(p,['....kkk','....k.k','....k.k','....k.k','..kkk.k','..kkkkk','....kkk'],{k:'#2a1a10'},4,4)});
tile('juke_top',(p,r)=>{woodPanel(p,r,[122,82,54]);for(let x=3;x<13;x++){p(x,7,'#1a1008');p(x,8,'#3a2616')}});
tile('bed_top_head',(p,r)=>{const f=field(r,1,1);each((x,y)=>{if(y<7)p(x,y,x<1||x>14||y<1?'#c9c4b6':sh([240,238,232],(f[y*16+x]-.5)*12-(y===6?24:0)));else p(x,y,sh([214,214,214],y<9?26:(f[y*16+x]-.5)*20),TINT)})});
tile('bed_top_foot',(p,r)=>{const f=field(r,1,1);each((x,y)=>p(x,y,sh([214,214,214],(x===0||x===15||y===15?-34:0)+(f[y*16+x]-.5)*20),TINT))});
tile('bed_side_head',(p,r)=>{each((x,y)=>{if(y<7||y>12)return;if(y<10)x<7?p(x,y,sh([240,238,232],y===9?-24:0)):p(x,y,sh([200,200,200],(r()-.5)*16),TINT);else p(x,y,sh([150,108,62],(r()-.5)*14+(y===12?-26:0)))});for(let y=13;y<16;y++)for(let x=0;x<3;x++)p(x,y,'#6a4826')});
tile('bed_side_foot',(p,r)=>{each((x,y)=>{if(y<7||y>12)return;if(y<10)p(x,y,sh([200,200,200],(r()-.5)*16),TINT);else p(x,y,sh([150,108,62],(r()-.5)*14+(y===12?-26:0)))});for(let y=13;y<16;y++)for(let x=13;x<16;x++)p(x,y,'#6a4826')});
tile('bed_end',(p,r)=>{each((x,y)=>{if(y<7||y>12)return;if(y<10)p(x,y,sh([200,200,200],(r()-.5)*16),TINT);else p(x,y,sh([150,108,62],(r()-.5)*14+(y===12?-26:0)))});for(let y=13;y<16;y++)for(const x of[0,1,2,13,14,15])p(x,y,'#6a4826')});
tile('cot_top',(p,r)=>each((x,y)=>p(x,y,y<5?(x<2||x>13?'#c9c2b0':sh([236,232,224],(r()-.5)*10)):sh([178,34,34],(r()-.5)*24+(y===5?-30:0)))));
tile('cot_side',(p,r)=>{for(let y=7;y<16;y++)for(let x=0;x<16;x++){if(y<10)p(x,y,sh([178,34,34],(r()-.5)*24));else if(y<13)p(x,y,sh([160,112,60],(r()-.5)*14));else if(x<3||x>12)p(x,y,'#5a3a1a')}});
tile('cake_top',(p,r)=>{each((x,y)=>p(x,y,sh([246,240,232],(r()-.5)*8)));for(const[x,y]of[[3,3],[9,2],[12,6],[5,8],[10,10],[3,12],[12,13],[7,5]]){p(x,y,'#d42a2a');p(x+1,y,'#a81c1c')}});
tile('cake_side',(p,r)=>each((x,y)=>{if(y<8)return;p(x,y,y<11||(y===11&&r()<.5)?sh([246,240,232],(r()-.5)*8):sh([176,112,56],(r()-.5)*18))}));
tile('cake_in',(p,r)=>each((x,y)=>{if(y<8)return;p(x,y,y<10?sh([246,240,232],(r()-.5)*8):sh([222,176,104],y===12?-60:(r()-.5)*20))}));
tile('sign',(p,r)=>planksT(p,r,WOOD[0].plank));
tile('ladder',p=>{for(let y=0;y<16;y++){p(2,y,'#9a7038');p(3,y,'#6e4c24');p(12,y,'#9a7038');p(13,y,'#6e4c24')}for(const y of[1,5,9,13])for(let x=1;x<15;x++){p(x,y,'#ae8246');p(x,y+1,'#6e4c24')}});
// --- light sources ---
tile('torch',p=>{for(let y=8;y<16;y++){p(7,y,y<10?'#a87c3c':'#8e6636');p(8,y,'#5e4020')}p(7,6,'#fff9d0');p(8,6,'#ffd84e');p(7,7,'#ffc83e');p(8,7,'#ff9c28')});
tile('redtorch',p=>{for(let y=8;y<16;y++){p(7,y,y<10?'#a87c3c':'#8e6636');p(8,y,'#5e4020')}p(7,6,'#ffb0a0');p(8,6,'#ff4a30');p(7,7,'#ff3a22');p(8,7,'#c81808')});
tile('redtorch_off',p=>{for(let y=8;y<16;y++){p(7,y,y<10?'#a87c3c':'#8e6636');p(8,y,'#5e4020')}p(7,6,'#6a2018');p(8,6,'#54140e');p(7,7,'#5a1810');p(8,7,'#40100a')});
tile('lantern',p=>{each((x,y)=>{const e=x===0||x===15||y===0||y===15;p(x,y,e?'#3c4048':x<3||x>12||y<3||y>12?'#565b66':y<8?'#ffd66a':'#ffae3a')})});
tile('lantern_top',p=>each((x,y)=>p(x,y,Math.max(Math.abs(x-7.5),Math.abs(y-7.5))>5?'#3c4048':'#565b66')));
tile('glowstone',(p,r)=>{const f=cells(r,4);each((x,y)=>{const q=f(x,y);p(x,y,q.g<1?'#9a6a2c':sh(q.q<.5?[252,216,128]:[232,176,84],(r()-.5)*26+(q.g>2.4?22:0)))})});
tile('lamp_off',(p,r)=>each((x,y)=>{const e=x===0||y===0||x===15||y===15,g=x%5===0||y%5===0;p(x,y,e?'#3a2418':g?'#54361f':sh([104,68,42],(r()-.5)*18))}));
tile('lamp_on',(p,r)=>each((x,y)=>{const e=x===0||y===0||x===15||y===15,g=x%5===0||y%5===0;p(x,y,e?'#8a5a2a':g?'#d0903e':sh([255,222,142],(r()-.5)*22))}));
tile('jack',(p,r)=>{});tile('jack_on',(p,r)=>{}); // filled in below once the pumpkin exists
tile('campfire_log',(p,r)=>{const f=field(r,4,0);each((x,y)=>p(x,y,sh([86,62,40],(f[y*16+x]-.5)*34+(y%4===3?-20:0))))});
tile('campfire_lit',(p,r)=>{const f=field(r,2,2);each((x,y)=>p(x,y,pick(f[y*16+x],[[.3,'#3a2414'],[.3,'#a83a14'],[.25,'#ff8a24'],[.15,'#ffd45a']])))});
for(let k=0;k<4;k++)tile('fire'+k,(p,r)=>{for(let x=0;x<16;x++){const h=6+5*Math.sin(x*.9+k*1.7)+3*Math.sin(x*2.3-k*2.1)+r()*3;for(let y=16-h|0;y<16;y++){const q=(16-y)/h;if(r()<.08&&q>.5)continue;p(x,y,q>.82?'#c8380e':q>.55?'#ff7a1c':q>.28?'#ffb63a':'#fff2a0')}}});
tile('lava',(p,r)=>{const f=field(r,2,2);each((x,y)=>p(x,y,pick(f[y*16+x],[[.3,'#a82c08'],[.3,'#d8560e'],[.25,'#f68a1e'],[.15,'#ffc84a']])))});
tile('water',(p,r)=>paint(p,field(r,3,1),[54,102,206],[[.3,-12],[.4,0],[.3,12]]));
tile('magma',(p,r)=>{const f=cells(r,4);each((x,y)=>{const q=f(x,y);p(x,y,q.g<1.1?(r()<.5?'#ffa030':'#f06a14'):sh([84,36,24],(r()-.5)*22))})});
// --- plants ---
const blade=(p,r,n,h0,h1,c,al)=>{for(let k=0;k<n;k++){let x=1+k*(14/(n-1||1))+(r()-.5)*1.4,h=h0+r()*(h1-h0),l=(r()-.5)*.35;for(let i=0;i<h;i++)p(clamp(Math.round(x+l*i*i/8),0,15),15-i,sh(c,(i/h)*44-26+(r()-.5)*18),al)}};
tile('tallgrass',(p,r)=>blade(p,r,11,6,14,[150,150,150],TINT));
tile('fern',(p,r)=>{for(let y=2;y<16;y++)p(7,y,[120,120,120],TINT);for(let y=3;y<15;y+=2){const w=Math.min(6,(y-1)*.6+1)|0;for(let i=1;i<=w;i++){p(7-i,y+(i>>1)-1,sh([156,156,156],(r()-.5)*40),TINT);p(7+i,y+(i>>1)-1,sh([156,156,156],(r()-.5)*40),TINT)}}});
tile('deadbush',(p,r)=>{for(let y=9;y<16;y++)p(7,y,'#6a4a26');for(const[dx,dy,l]of[[-1,-1,6],[1,-1,6],[-1,-2,4],[1,-2,3],[0,-1,7]]){let x=7,y=10;for(let i=0;i<l;i++){p(x,y,i%2?'#8a6434':'#6a4a26');x+=i%2?dx:0;y+=dy<-1||i%2===0?-1:0}}});
const STEM=['#4c8a30','#3a6e24'];
const flower=(nm,pet,ctr,sty=0)=>tile(nm,(p,r)=>{for(let y=sty===2?3:7;y<16;y++)p(7,y,STEM[y&1]);for(const[x,y]of[[6,12],[5,11],[8,13],[9,12]])p(x,y,'#569a38');const c=hex(pet);
  if(sty===0){for(const[a,b]of[[0,-1],[-1,0],[1,0],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]])p(7+a,5+b,sh(c,(a+b)*-9));for(const[a,b]of[[0,-2],[-2,0],[2,0],[0,2]])p(7+a,5+b,sh(c,-20));p(7,5,ctr)}
  else if(sty===1){for(let y=2;y<7;y++)for(let x=5;x<10;x++)if(!(y===2&&x%2)&&!(y===6&&(x===5||x===9)))p(x,y,sh(c,x<7?14:x>8?-22:0));p(7,3,ctr)}
  else if(sty===2){for(let y=1;y<9;y++)for(const x of[6,7,8])if(r()<.86)p(x+(y%2&&x===8?1:0),y,sh(c,(r()-.5)*40))}
  else for(const[x,y]of[[4,6],[7,4],[10,6],[6,8],[9,9]]){p(x,y,ctr);for(const[a,b]of[[0,-1],[-1,0],[1,0],[0,1]])p(x+a,y+b,sh(c,a+b<0?10:-10))}});
flower('flower_y','#f8dc30','#d29218');flower('flower_r','#d8322a','#2c1a12');
flower('orchid','#4ac0ec','#f4f4d0');flower('allium','#b46ae0','#e2b4ff',2);flower('daisy','#f4f4f0','#f2c62c',3);flower('tulip_r','#e2442e','#ffb09a',1);flower('tulip_o','#f08a2a','#ffd6a0',1);
flower('tulip_w','#f2f2f0','#ffffff',1);flower('tulip_p','#f0a6c8','#ffe0ee',1);flower('cornflower','#4a68d8','#9ab0ff');flower('lily','#fbfbf6','#f4d050',1);flower('azure','#dfe8f4','#f0d860',3);
tile('mush_b',p=>{for(let y=10;y<16;y++){p(7,y,'#e6dcc8');p(8,y,'#c4b8a0')}for(let y=6;y<11;y++)for(let x=3;x<13;x++)if(((x-7.5)/5)**2+((y-10)/4.4)**2<1)p(x,y,y===10?'#7a5c40':(x+y)%4===0?'#b48c68':'#9a7452')});
tile('mush_r',p=>{for(let y=9;y<16;y++){p(7,y,'#ece4d4');p(8,y,'#cac0ac')}for(let y=4;y<10;y++)for(let x=3;x<13;x++)if(((x-7.5)/5)**2+((y-9)/5)**2<1)p(x,y,'#cc2c24');for(const[x,y]of[[5,7],[8,5],[10,8],[6,8],[7,7]])p(x,y,'#f6eee4')});
tile('cactus_top',(p,r)=>each((x,y)=>{const e=x===0||y===0||x===15||y===15,g=x===1||x===14||y===1||y===14;p(x,y,e?'#164a1c':g?'#357e32':sh([76,146,64],(r()-.5)*20))}));
tile('cactus_side',(p,r)=>{each((x,y)=>p(x,y,x===0||x===15?'#164a1c':x%4===1?sh([44,108,46],(r()-.5)*10):sh([80,154,66],(r()-.5)*20)));for(let k=0;k<13;k++)p(1+(r()*14|0),r()*16|0,'#e4eec0')});
tile('cane',(p,r)=>{for(const[x,o]of[[3,0],[7,5],[11,2]])for(let y=0;y<16;y++){const n=(y+o)%6===0;p(x,y,n?'#5a8a3a':sh([140,186,88],(r()-.5)*20));p(x+1,y,n?'#4a7430':sh([112,160,68],(r()-.5)*20));if(n)p(x+2,y-1,'#8cc258')}});
tile('vine',(p,r)=>{const f=field(r,1,1);each((x,y)=>{if(f[y*16+x]>.42)p(x,y,sh([140,140,140],(r()-.5)*56),TINT)})});
tile('lilypad',(p,r)=>each((x,y)=>{const d=Math.hypot(x-7.5,y-7.5);if(d<7.3&&!(x>7&&Math.abs(y-7.5)<(x-7)*.45))p(x,y,sh([112,112,112],(d>6.2?-26:0)+((x+y)%5===0?16:0)+(r()-.5)*16),TINT)}));
tile('cobweb',p=>{for(let i=0;i<16;i++){p(i,i,'#e8eaec');p(i,15-i,'#e8eaec')}for(let i=1;i<15;i++){p(i,7,'#dcdee0');p(7,i,'#dcdee0')}for(const q of[3,6])for(let i=-q;i<=q;i++){const a=q-Math.abs(i)*.35|0;p(7+i,7-a,'#cfd1d4');p(7+i,8+a,'#cfd1d4');p(7-a,7+i,'#cfd1d4');p(8+a,7+i,'#cfd1d4')}});
tile('seagrass',(p,r)=>blade(p,r,8,7,14,[52,128,62]));
tile('kelp',(p,r)=>{for(let y=0;y<16;y++){const x=7+Math.round(Math.sin(y*.8)*1.3);p(x,y,'#3c7a34');p(x+1,y,'#2c5e28');if(y%4===1){for(let i=1;i<5;i++)p(x-i,y+(i>>1),sh([82,142,58],(r()-.5)*20))}if(y%4===3){for(let i=2;i<6;i++)p(x+i,y+(i>>1),sh([82,142,58],(r()-.5)*20))}}});
const pumpSide=(p,r)=>each((x,y)=>{const g=x%4===0;p(x,y,sh([224,132,34],(g?-40:x%4===1?14:0)+(y<1||y>14?-26:0)+(r()-.5)*16))});
tile('pumpkin_side',pumpSide);
tile('pumpkin_top',(p,r)=>{each((x,y)=>{const a=Math.atan2(y-7.5,x-7.5),g=Math.abs(Math.sin(a*4))<.22;p(x,y,sh([214,124,32],(g?-34:0)+(r()-.5)*16))});for(let y=6;y<10;y++)for(let x=6;x<10;x++)p(x,y,sh([110,120,50],(r()-.5)*26))});
const face=(p,on)=>art(p,['..aa........aa..','..aaaa....aaaa..','...aaa....aaa...','................','.......aa.......','................','..a..........a..','..aaaaaaaaaaaa..','...a.aa..aa.a...','....a..aa..a....'],{a:on?'#ffe27a':'#5a2c0c'},0,3);
{const back=TN.length;for(const[n,on]of[['jack',0],['jack_on',1]]){const t=T[n];TN[t]=n;const ox=(t%AW)*TS,oy=(t/AW|0)*TS,r=rng(77);const p=(x,y,c)=>{if(typeof c==='string')c=hex(c);const j=((oy+y)*APX+ox+x)*4;if(x<0||y<0||x>15||y>15)return;AT[j]=c[0];AT[j+1]=c[1];AT[j+2]=c[2];AT[j+3]=255};pumpSide(p,r);face(p,on)}}
tile('melon_side',(p,r)=>each((x,y)=>{const s=(x+Math.round(Math.sin(y*.7)*.8)+16)%5;p(x,y,sh(s<2?[70,116,36]:[124,160,52],(r()-.5)*22))}));
tile('melon_top',(p,r)=>each((x,y)=>{const a=Math.atan2(y-7.5,x-7.5),g=Math.sin(a*5)>.2;p(x,y,sh(g?[74,120,38]:[124,160,52],(r()-.5)*22))}));
tile('hay_side',(p,r)=>{const f=field(r,0,3);each((x,y)=>p(x,y,x===3||x===12?sh([150,52,36],(r()-.5)*16):sh([206,170,56],(f[y*16+x]-.5)*52)))});
tile('hay_top',(p,r)=>each((x,y)=>{const d=Math.max(Math.abs(x-7.5),Math.abs(y-7.5))|0;p(x,y,sh([206,170,56],(d%2?-26:10)+(r()-.5)*24))}));
for(let s=0;s<8;s++)tile('wheat'+s,(p,r)=>{const h=2+s*1.7;for(let k=0;k<7;k++){const x=1+k*2.1|0;for(let i=0;i<h;i++){const top=i>h-5&&s>4,c=s===7?(top?[224,186,74]:[186,152,66]):s>4?(top?[176,180,78]:[118,154,54]):[70+s*8,146,52];p(x,15-i,sh(c,(r()-.5)*30))}if(s>4)for(let i=0;i<4;i++){const c=s===7?[232,196,88]:[172,178,80];p(x+(i%2?1:-1),16-h+i,sh(c,(r()-.5)*24))}}});
const leafCrop=(nm,n,c,root)=>{for(let s=0;s<n;s++)tile(nm+s,(p,r)=>{const h=3+s*(9/(n-1));for(const x0 of[3,8,12]){for(let i=0;i<h;i++)p(x0+(i>h*.5?(r()*3|0)-1:0),15-i,sh(c,(r()-.5)*36));for(let i=0;i<s*2+1;i++)p(x0+(r()*5|0)-2,15-h*.5-(r()*h*.5|0),sh(c,10+(r()-.5)*40))}if(s===n-1&&root)for(const x0 of[3,8,12]){p(x0,15,root);p(x0+1,15,root);p(x0,14,sh(hex(root),24))}})};
leafCrop('carrots',4,[62,142,42],'#ee8420');leafCrop('potatoes',4,[78,150,58],'#caa45a');leafCrop('beets',4,[74,130,54],'#a02638');
for(let s=0;s<4;s++)tile('stem'+s,(p,r)=>{const h=3+s*3.4;for(let i=0;i<h;i++){const x=7+Math.round(Math.sin(i*.8));p(x,15-i,s===3?'#a8983a':'#5c9a38');if(i%3===2){p(x-1,15-i,'#6cae44');p(x+1,14-i,'#6cae44')}}});
tile('stem_bent',p=>{for(let y=9;y<16;y++)p(8,y,'#a8983a');for(let x=8;x<16;x++)p(x,9-((x-8)>>2),'#a8983a');p(7,11,'#8aa03c');p(10,7,'#8aa03c')});
// --- redstone parts ---
tile('wire_dot',(p,r)=>each((x,y)=>{if(Math.abs(x-7.5)+Math.abs(y-7.5)<3.4)p(x,y,sh([214,214,214],(r()-.5)*60),TINT)}));
tile('wire_line',(p,r)=>each((x,y)=>{if(y>5&&y<10&&(y>6&&y<9||r()<.5))p(x,y,sh([214,214,214],(r()-.5)*60),TINT)}));
tile('lever',p=>each((x,y)=>p(x,y,x<8?'#8e6a3c':'#6a4c28')));
for(const on of[0,1])tile('repeater'+on,(p,r)=>{const f=field(r,2,2);each((x,y)=>p(x,y,x===0||y===0||x===15||y===15?'#8b8c8e':sh([166,167,169],(f[y*16+x]-.5)*12)));for(let y=2;y<14;y++){p(7,y,on?'#ff4a34':'#6e1a12');p(8,y,on?'#c82414':'#4e120c')}});
tile('piston_top',(p,r)=>{planksT(p,r,WOOD[0].plank);for(let i=0;i<16;i++)for(const[x,y]of[[i,0],[i,15],[0,i],[15,i]])p(x,y,'#7c5c34')});
tile('piston_sticky',(p,r)=>{p.copy('piston_top');const f=field(r,2,2);each((x,y)=>{if(x>1&&y>1&&x<14&&y<14&&f[y*16+x]>.3)p(x,y,sh([126,188,92],(r()-.5)*30))});});
tile('piston_side',(p,r)=>{cobbleT(p,r,[124,125,127],4);for(let x=0;x<16;x++)for(let y=0;y<4;y++)p(x,y,sh(WOOD[0].plank,y===3?-50:x===0||x===15||y===0?-40:(r()-.5)*14))});
tile('piston_bottom',(p,r)=>{cobbleT(p,r,[118,119,121],4);for(let i=0;i<16;i++)for(const[x,y]of[[i,0],[i,15],[0,i],[15,i]])p(x,y,'#5c5d5f')});
tile('piston_inner',(p,r)=>{cobbleT(p,r,[104,105,107],4);for(let y=5;y<11;y++)for(let x=5;x<11;x++)p(x,y,'#3a3b3d')});
tile('piston_rod',(p,r)=>each((x,y)=>p(x,y,sh(WOOD[0].plank,(x%4===0?-34:0)+(r()-.5)*14))));
tile('tnt_side',(p,r)=>each((x,y)=>p(x,y,y===3||y===12?'#4c4038':y>5&&y<10?((x+y)%8<4?'#2a2622':'#f2c230'):sh([176,54,60],(x%4===0?-40:x%4===1?16:0)+(r()-.5)*12))));
tile('tnt_top',(p,r)=>{each((x,y)=>{const d=Math.hypot(x-7.5,y-7.5);p(x,y,d>7.6?dk([176,54,60],.5):d>6?'#4c4038':sh([186,60,64],(x%4===0?-30:0)+(r()-.5)*12))});for(const[x,y,c]of[[7,7,'#e8dcc0'],[8,7,'#c8b890'],[8,6,'#e8dcc0'],[9,5,'#ff9a30'],[9,4,'#ffe070']])p(x,y,c)});
tile('tnt_bottom',(p,r)=>each((x,y)=>{const d=Math.hypot(x-7.5,y-7.5);p(x,y,d>7.6?dk([176,54,60],.5):d>6?'#4c4038':sh([150,46,50],(x%4===0?-26:0)+(r()-.5)*12))}));
const railT=(curve)=>(p,r)=>{if(!curve){for(const y of[1,5,9,13])for(let x=1;x<15;x++){p(x,y,'#8a6232');p(x,y+1,'#64441f')}for(let y=0;y<16;y++)for(const x of[3,12]){p(x,y,'#c4c6ca');p(x-1,y,'#84868c')}}
  else{for(let a=0;a<5;a++){const q=a/4*Math.PI/2;for(let d=2;d<15;d++)p(16-Math.cos(q)*d,16-Math.sin(q)*d,'#8a6232')}for(let a=0;a<=40;a++){const q=a/40*Math.PI/2;for(const[R,c]of[[3.5,'#84868c'],[4.4,'#c4c6ca'],[12.4,'#84868c'],[13.3,'#c4c6ca']])p(16-Math.cos(q)*R,16-Math.sin(q)*R,c)}}};
tile('rail',railT(0));tile('rail_curve',railT(1));
// the pushing rail: golden bars and a strip in the middle that lights up
const grailT=on=>(p,r)=>{for(const y of[1,5,9,13])for(let x=1;x<15;x++){p(x,y,'#8a6232');p(x,y+1,'#64441f')}for(let y=0;y<16;y++){for(const x of[3,12]){p(x,y,y%4===0?'#ffe98a':'#e8b93a');p(x-1,y,'#a8791e')}for(const x of[7,8])p(x,y,on?(y%4<2?'#ff5a3c':'#e02a1c'):(y%4<2?'#6a2622':'#4e1a18'))}for(const y of[3,11])for(let x=5;x<11;x++)p(x,y,on?'#ff8a5c':'#7c5a24')};
tile('grail',grailT(0));tile('grail_on',grailT(1));
// --- cracks: thin lines growing out from the middle ---
{const cr=rng(4242),rays=[];for(let k=0;k<9;k++){let a=k/9*6.283+cr()*.5,x=7.5+Math.cos(a)*(k%3),y=7.5+Math.sin(a)*(k%3);const L=[];for(let i=0;i<10;i++){L.push([x|0,y|0]);a+=(cr()-.5)*1.3;x+=Math.cos(a);y+=Math.sin(a)}rays.push(L);
   if(k%2){const L2=[];let[bx,by]=L[4],b=a+1.4;for(let i=0;i<6;i++){b+=(cr()-.5);bx+=Math.cos(b);by+=Math.sin(b);L2.push([bx|0,by|0])}rays.push(L2)}}
 for(let s=0;s<10;s++)tile('crack'+s,p=>{rays.forEach((L,k)=>{const n=k%3===0?s+1:k%3===1?s-1:s-3;for(let i=0;i<n&&i<L.length;i++)p(L[i][0],L[i][1],'#101014')})})}
