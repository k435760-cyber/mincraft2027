// ---------- Recipes ----------
// an ingredient is an exact item id, a negative id (any variant of that item) or a list of those
const RECIPES=[];
const sp=(p,k,o,n=1)=>RECIPES.push({p,k,o:[o,n]}),sl=(s,o,n=1)=>RECIPES.push({s,o:[o,n]}); // shaped, shapeless
const ingOk=(g,id)=>Array.isArray(g)?g.some(q=>ingOk(q,id)):g<0?bs(id)===-g:g===id;
const ingShow=g=>Array.isArray(g)?ingShow(g[0]):Math.abs(g);
// what slabs, stairs and walls are made of, in the order of SMAT and WMAT
const SSRC=[[STONEV,3],[STONE],[COBBLE],[STONEBRICK],[BRICK],[SANDSTONE],[GRANITE],[DIORITE],[ANDESITE],[COBDEEP],[MOSSY],[STONEV,4],[STONEV,0],[STONEV,1],[STONEV,2],[STONEV,10],[STONEV,7],[STONEV,11],[STONEV,15],[STONEV,18],[STONEV,19],[QUARTZB],[QUARTZB,3],[STONEV,20],[STONEV,22],[STONEV,23],[STONEV,24],[STONEV,8],[STONEV,16]].map(([b,v=0])=>b+1000*v),
  WSRC=[[COBBLE],[MOSSY],[STONEBRICK],[BRICK],[SANDSTONE],[GRANITE],[DIORITE],[ANDESITE],[COBDEEP],[STONEV,4],[STONEV,10],[STONEV,7],[STONEV,11],[STONEV,15],[STONEV,20],[STONEV,22],[STONEV,23],[STONEV,24]].map(([b,v=0])=>b+1000*v);
{const P=-PLANKS,S=STICK,CB=[COBBLE,COBDEEP],V=(b,v)=>b+1000*v;
const LG=[-LOG,-WOODB,-STRIPPED,-STRIPWOOD];WOOD.forEach((w,v)=>{sl([[LOG,WOODB,STRIPPED,STRIPWOOD].map(b=>V(b,v))],V(PLANKS,v),4);sp(['LL','LL'],{L:V(LOG,v)},V(WOODB,v),3);sp(['LL','LL'],{L:V(STRIPPED,v)},V(STRIPWOOD,v),3)});
sp(['P','P'],{P},STICK,4);sp(['PP','PP'],{P},TABLE);sp(['C','S'],{C:[COAL,CHARCOAL],S},TORCH,4);sp(['CCC','C C','CCC'],{C:CB},FURNACE);sp(['PPP','P P','PPP'],{P},CHEST);
WOOD.forEach((w,v)=>{const p=V(PLANKS,v);sp(['PPP'],{P:p},V(SLAB_P,v),6);sp(['P  ','PP ','PPP'],{P:p},V(STAIRS_W,v),4);sp(['PP','PP','PP'],{P:p},V(DOOR,v),3);sp(['PSP','PSP'],{P:p,S},V(FENCE,v),3);sp(['SPS','SPS'],{P:p,S},V(GATE,v));sp(['PPP','PPP'],{P:p},V(TRAPDOOR,v),2)});
WOOD.forEach((w,v)=>sp(['PPP','PPP',' S '],{P:V(PLANKS,v),S},V(SIGN,v),3));sp(['S S','SSS','S S'],{S},LADDER,3);sp(['P P',' P '],{P},BOWL,4);WOOD.forEach((w,v)=>{sp(['P P','PPP'],{P:V(PLANKS,v)},V(BOAT,v));sl([V(BOAT,v),CHEST],V(CBOAT,v));sl([V(PLANKS,v)],V(WBUTTON,v));sp(['PP'],{P:V(PLANKS,v)},V(WPLATE,v))});sp(['PSP','P P','PSP'],{P,S:-SLAB_P},BARREL);sp(['PPP','BBB','PPP'],{P,B:BOOK},BOOKSHELF);
sp(['S S','S S','SSS'],{S:-SLAB_P},COMPOSTER);
// stone
SMAT.forEach(([,,],i)=>{const S=SSRC[i];sp(['SSS'],{S:i===5?[SANDSTONE,V(STONEV,9)]:i===18?[V(STONEV,15),V(STONEV,17)]:i===21?[QUARTZB,V(QUARTZB,1),V(QUARTZB,2)]:S},V(SLAB_S,i),6);if(!ONLYSLAB.has(i))sp(['S  ','SS ','SSS'],{S:i===5?[SANDSTONE,V(STONEV,8),V(STONEV,9)]:i===18?[V(STONEV,15),V(STONEV,16),V(STONEV,17)]:i===21?[QUARTZB,V(QUARTZB,1),V(QUARTZB,2)]:S},V(STAIRS_S,i),4)});
WSRC.forEach((s,i)=>sp(['SSS','SSS'],{S:s},V(WALL,i),6));
sp(['SS','SS'],{S:STONE},STONEBRICK,4);sp(['BB','BB'],{B:BRICKI},BRICK);sp(['SS','SS'],{S:SAND},SANDSTONE);sp(['SS','SS'],{S:SANDSTONE},V(STONEV,8),4);sp(['S','S'],{S:V(SLAB_S,5)},V(STONEV,9));sp(['S','S'],{S:V(SLAB_S,3)},V(STONEV,6));
sp(['SS','SS'],{S:GRANITE},V(STONEV,0),4);sp(['SS','SS'],{S:DIORITE},V(STONEV,1),4);sp(['SS','SS'],{S:ANDESITE},V(STONEV,2),4);sp(['SS','SS'],{S:COBDEEP},V(STONEV,10),4);sp(['SS','SS'],{S:V(STONEV,10)},V(STONEV,7),4);sp(['SS','SS'],{S:V(STONEV,7)},V(STONEV,11),4);sp(['S','S'],{S:V(SLAB_S,9)},V(STONEV,12));
sp(['SS','SS'],{S:RED_SAND},V(STONEV,15));sp(['SS','SS'],{S:V(STONEV,15)},V(STONEV,16),4);sp(['S','S'],{S:V(SLAB_S,18)},V(STONEV,17));sl([MUD,WHEATI],V(STONEV,21));sp(['SS','SS'],{S:V(STONEV,21)},V(STONEV,20),4);sp(['SS','SS'],{S:V(STONEV,22)},V(STONEV,23),4);sp(['SS','SS'],{S:V(STONEV,23)},V(STONEV,24),4);sp(['S','S'],{S:V(SLAB_S,24)},V(STONEV,25));
sp(['SS','SS'],{S:QUARTZ},QUARTZB);sp(['S','S'],{S:V(SLAB_S,21)},V(QUARTZB,1));sp(['S','S'],{S:QUARTZB},V(QUARTZB,2),2);sp(['SS','SS'],{S:QUARTZB},V(QUARTZB,4),4);sp(['DG','GD'],{D:DIRT,G:GRAVEL},COARSE,4);sp(['SS','SS'],{S:SHARD},AMETHYST);sl([STONEBRICK,VINE],V(STONEV,4));sl([COBBLE,VINE],MOSSY);
sl([DIORITE,COBBLE],ANDESITE,2);sp(['CD','DC'],{C:COBBLE,D:[QUARTZ,BONEMEAL]},DIORITE,2);
sl([DIORITE,[QUARTZ,BONEMEAL]],GRANITE);sp(['CC','CC'],{C:CLAYBALL},CLAY);sp(['SS','SS'],{S:SNOWBALL},SNOWBLOCK);sp(['SSS'],{S:SNOWBLOCK},SNOWLAYER,6);sp(['III','III','III'],{I:ICE},PACKED_ICE);sp(['III','III','III'],{I:PACKED_ICE},BLUEICE);
// tools and armour
[[P,WPICK,WAXE,WSHOV,WSWORD,WHOE],[CB,SPICK,SAXE,SSHOV,SSWORD,SHOE],[IRON,IPICK,IAXE,ISHOV,ISWORD,IHOE],[GOLD,GPICK,GAXE,GSHOV,GSWORD,GHOE],[DIAMOND,DPICK,DAXE,DSHOV,DSWORD,DHOE],[COPPER,CPICK,CAXE,CSHOV,CSWORD,CHOE]].forEach(([M,pk,ax,sv,sw,ho])=>{
  sp(['MMM',' S ',' S '],{M,S},pk);sp(['MM','MS',' S'],{M,S},ax);sp(['M','S','S'],{M,S},sv);sp(['M','M','S'],{M,S},sw);sp(['MM',' S',' S'],{M,S},ho)});
[[LEATHER,ARMOR0],[IRON,ARMOR0+4],[DIAMOND,ARMOR0+8],[GOLD,GARMOR0],[COPPER,CARMOR0]].forEach(([M,a])=>{sp(['MMM','M M'],{M},a);sp(['M M','MMM','MMM'],{M},a+1);sp(['MMM','M M','M M'],{M},a+2);sp(['M M','M M'],{M},a+3)});
sp(['PIP','PPP',' P '],{P,I:IRON},SHIELD);sp([' TS','T S',' TS'],{T:STICK,S:STRING},BOW);sp(['F','S','E'],{F:FLINT,S,E:FEATHER},ARROW,4);sp(['  T',' TS','T S'],{T:STICK,S:STRING},ROD);sp([' I','I '],{I:IRON},SHEARS);sl([IRON,FLINT],FLINTSTEEL);
sp(['I I',' I '],{I:IRON},BUCKET);sp([' I ','IRI',' I '],{I:IRON,R:REDSTONE},COMPASS);sp([' G ','GRG',' G '],{G:GOLD,R:REDSTONE},CLOCK);sp(['I I','III'],{I:IRON},MINECART);sl([CHEST,MINECART],CCART);sl([FURNACE,MINECART],FCART);sl([TNT,MINECART],TCART);sl([HOPPER,MINECART],HCART);sp(['III','IPI','IRI'].map((s,i)=>i?s:'I I'),{I:IRON,P:PLATE,R:REDSTONE},DRAIL,6);sp(['ISI','ITI','ISI'],{I:IRON,S,T:REDTORCH},ARAIL,6);sp(['I I','ISI','I I'],{I:IRON,S},RAIL,16);sp(['G G','GSG','GRG'],{G:GOLD,S,R:REDSTONE},GRAIL,6);
// minerals
[COAL,IRON,GOLD,DIAMOND,LAPIS,REDSTONE,EMERALD,COPPER].forEach((it,i)=>{sp(['XXX','XXX','XXX'],{X:it},V(MINERAL,i));sl([V(MINERAL,i)],it,9)});
sl([IRON],NUGI,9);sl([GOLD],NUGG,9);sl([COPPER],NUGC,9);sp(['XXX','XXX','XXX'],{X:NUGC},COPPER);[RAWIRON,RAWGOLD,RAWCOPPER].forEach((it,i)=>{sp(['XXX','XXX','XXX'],{X:it},V(RAWB,i));sl([V(RAWB,i)],it,9)});
sp(['XXX','XXX','XXX'],{X:NUGI},IRON);sp(['XXX','XXX','XXX'],{X:NUGG},GOLD);
sp(['II','II','II'],{I:IRON},IRONDOOR,3);sp(['III','III'],{I:IRON},IRONBARS,16);sp(['NNN','NTN','NNN'],{N:NUGI,T:TORCH},LANTERN);sp([' S ','SCS','LLL'],{S,C:[COAL,CHARCOAL],L:LG},CAMPFIRE);sp(['II','II'],{I:IRON},ITRAP);sp(['N','I','N'],{N:NUGI,I:IRON},CHAIN);
sp(['GG','GG'],{G:GLOWDUST},GLOWSTONE);sp([' L ','LFL',' L '],{L:LG,F:FURNACE},SMOKER);sp(['III','IFI','SSS'],{I:IRON,F:FURNACE,S:V(STONEV,3)},BLAST);sp([' B ','DOD','OOO'],{B:BOOK,D:DIAMOND,O:OBSIDIAN},ENCHTABLE);sp(['BBB',' I ','III'],{B:V(MINERAL,1),I:IRON},ANVIL);sp(['I I','I I','III'],{I:IRON},CAULDRON);
sp(['GSG','SGS','GSG'],{G:GUNPOWDER,S:[SAND,RED_SAND]},TNT);
// cloth, glass and colours
sp(['SS','SS'],{S:STRING},WOOL);sp(['GGG','GGG'],{G:GLASS},PANE,16);sp([' S ','SGS',' S '],{S:SHARD,G:GLASS},TGLASS,2);sp(['S','H'],{S:STRING,H:HONEYC},CANDLE);
DYES.forEach((d,v)=>{const D=V(DYE,v);sp(['WW'],{W:V(WOOL,v)},V(CARPET,v),3);sp(['WWW','PPP'],{W:V(WOOL,v),P},V(BED2,v));sl([DYES.map((_,j)=>V(WOOL,j)).filter((_,j)=>j!==v),D],V(WOOL,v));sl([DYES.map((_,j)=>V(CARPET,j)).filter((_,j)=>j!==v),D],V(CARPET,v));sp(['GGG','GDG','GGG'],{G:GLASS,D},V(STAINED,v),8);sp(['GGG','GDG','GGG'],{G:TERRACOTTA,D},V(TERRA_D,v),8);sl([D,SAND,SAND,SAND,SAND,GRAVEL,GRAVEL,GRAVEL,GRAVEL],V(CPOWDER,v),8);sp(['GGG','GGG'],{G:V(STAINED,v)},V(SPANE,v),16);sp(['GGG','GDG','GGG'],{G:PANE,D},V(SPANE,v),8);sl([CANDLE,D],V(CANDLE,v+1));sl([DYES.map((_,j)=>V(BED2,j)).filter((_,j)=>j!==v),D],V(BED2,v))});
const Y=(v,...s)=>sl(s,V(DYE,v)),Dy=v=>V(DYE,v),Y2=(n,v,...s)=>sl(s,V(DYE,v),n);
Y(0,BONEMEAL);Y(0,V(FLOWERS,8));Y(1,V(FLOWERS,4));Y2(2,1,Dy(14),Dy(4));Y(2,V(FLOWERS,1));Y2(2,2,Dy(10),Dy(6));Y2(3,2,Dy(11),Dy(14),Dy(6));Y2(4,2,Dy(11),Dy(14),Dy(14),Dy(0));Y(3,V(FLOWERS,0));Y2(2,3,Dy(11),Dy(0));Y(4,FLOWER_Y);Y2(2,5,Dy(13),Dy(0));Y(6,V(FLOWERS,6));Y2(2,6,Dy(14),Dy(0));Y2(2,7,Dy(15),Dy(0));Y(8,V(FLOWERS,2));Y(8,V(FLOWERS,9));Y(8,V(FLOWERS,5));Y2(2,8,Dy(7),Dy(0));Y2(3,8,Dy(15),Dy(0),Dy(0));Y2(2,9,Dy(11),Dy(13));Y2(2,10,Dy(14),Dy(11));Y(11,V(FLOWERS,7));Y(11,LAPIS);Y(12,Dy(1),Dy(15));Y(12,MUSH_B);Y(14,FLOWER_R);Y(14,V(FLOWERS,3));Y(14,BEETROOT);Y(15,INK);Y(12,COCOAB);Y2(2,4,V(DPLANT,2));Y2(2,2,V(DPLANT,3));Y2(2,14,V(DPLANT,4));Y2(2,6,V(DPLANT,5));
// food and farming
sp(['WWW'],{W:WHEATI},BREAD);sl([BONE],BONEMEAL,3);sp(['GGG','GAG','GGG'],{G:GOLD,A:APPLE},GAPPLE);sp(['NNN','NCN','NNN'],{N:NUGG,C:CARROT},GCARROT);sl([MUSH_B,MUSH_R,BOWL],MSTEW);sl([BEETROOT,BEETROOT,BEETROOT,BEETROOT,BEETROOT,BEETROOT,BOWL],BEETSOUP);sl([PUMPKIN,SUGAR,EGG],PIE);
sp(['MMM','SES','WWW'],{M:MILK,S:SUGAR,E:EGG,W:WHEATI},CAKE);sp(['WDW'],{W:WHEATI,D:COCOAB},COOKIE,8);sp(['NNN','NMN','NNN'],{N:NUGG,M:MELONS},GMELON);sl([SPIDEREYE,MUSH_B,SUGAR],FSEYE);sl([BAKEDPOTATO,CRABBIT,BOWL,CARROT,[MUSH_B,MUSH_R]],RSTEW);sl([HONEYB],SUGAR,3);sp(['BBB','BBB','BBB'],{B:BONEMEAL},BONEB);sl([BONEB],BONEMEAL,9);sp(['BBB','BBB','BBB'],{B:DKELP},KELPB);sl([KELPB],DKELP,9);sp(['BBB','BBB','BBB'],{B:SLIMEBALL},SLIMEB);sl([SLIMEB],SLIMEBALL,9);sl([SUGARCANE],SUGAR);sp(['CCC'],{C:SUGARCANE},PAPER,3);sl([PAPER,PAPER,PAPER,LEATHER],BOOK);sp(['HH','HH'],{H:HIDE},LEATHER);
sp(['WWW','WWW','WWW'],{W:WHEATI},HAY);sl([HAY],WHEATI,9);sl(Array(9).fill(MELONS),MELON);sl([MELONS],MELONSEEDS);sl([PUMPKIN],PUMPSEEDS,4);sp(['P','T'],{P:V(PUMPKIN,1),T:TORCH},JACKO);
// red stone parts
sp(['R','S'],{R:REDSTONE,S},REDTORCH);sp(['S','C'],{S,C:COBBLE},LEVER);sl([STONE],BUTTON);sp(['SS'],{S:STONE},PLATE);sp(['TRT','SSS'],{T:REDTORCH,R:REDSTONE,S:STONE},REPEATER);sp([' R ','RGR',' R '],{R:REDSTONE,G:GLOWSTONE},LAMP);
sp(['PPP','CIC','CRC'],{P,C:COBBLE,I:IRON,R:REDSTONE},PISTON);sp(['S','P'],{S:SLIMEBALL,P:PISTON},V(PISTON,1));sp(['PPP','PRP','PPP'],{P,R:REDSTONE},NOTE);
sp(['GG'],{G:GOLD},GPLATE);sp(['GG'],{G:IRON},V(GPLATE,1));sp(['I I','ICI',' I '],{I:IRON,C:CHEST},HOPPER);sp(['CCC','CBC','CRC'],{C:COBBLE,B:BOW,R:REDSTONE},DISPENSER);sp(['CCC','C C','CRC'],{C:COBBLE,R:REDSTONE},DROPPER);sp([' T ','TQT','SSS'],{T:REDTORCH,Q:QUARTZ,S:STONE},COMPARATOR);
sp(['CCC','RRQ','CCC'],{C:COBBLE,R:REDSTONE,Q:QUARTZ},OBSERVER);sp(['GGG','QQQ','SSS'],{G:GLASS,Q:QUARTZ,S:-SLAB_P},DAYSENS);sp([' R ','RHR',' R '],{R:REDSTONE,H:HAY},TARGET);sp(['I','S','P'],{I:IRON,S,P},HOOK,2);
// workplaces and things for the house
sp(['SSS',' B ',' S '],{S:-SLAB_P,B:BOOKSHELF},LECTERN);sp(['PPP','PDP','PPP'],{P,D:DIAMOND},JUKEBOX);sp(['SLS','P P'],{S,L:V(SLAB_S,1),P},GRINDSTONE);sp([' I ','SSS'],{I:IRON,S:STONE},CUTTER);sp(['SS','PP'],{S:STRING,P},LOOM);sp(['AA','PP','PP'],{A:PAPER,P},CARTO);sp(['AA','PP','PP'],{A:FLINT,P},FLETCH);sp(['AA','PP','PP'],{A:IRON,P},SMITH);
sp([' G ','CCC'],{G:MAGMA,C:CB},BREWER);sl([MAGMA],EMBER,4);sl([EMBER,SLIMEBALL],MCREAM);sl([LBUCKET,COBBLE,COBBLE,COBBLE,COBBLE],MAGMA);sp(['PPP','HHH','PPP'],{P,H:HONEYC},HIVE);sp(['B B',' B '],{B:BRICKI},POT);sp(['SSS','SLS','SSS'],{S,L:LEATHER},FRAME);sp(['G G',' G '],{G:GLASS},BOTTLE,3);sp([' L ','LIL'],{L:LEATHER,I:IRON},SADDLE);sp(['SS ','SS ','  S'],{S:STRING},LEAD,2);sp(['R ',' C'],{R:ROD,C:CARROT},CARROD);
sp(['S','C','C'],{S:SHARD,C:COPPER},SPYGLASS);sp(['L L','LLL','L L'],{L:LEATHER},HARMOR);
// copper: every stage, bare and waxed
sp(['C','C','C'],{C:COPPER},CROD);sp(['CC','CC','CC'],{C:COPPER},CDOOR,3);sp(['CC','CC'],{C:COPPER},CTRAP);
for(let v=0;v<8;v++){const bl=v?V(COPPERB,v):V(MINERAL,7),cut=V(COPPERB,8+v);sp(['CC','CC'],{C:bl},cut,4);sp(['C','C'],{C:V(CSLAB,v)},V(COPPERB,16+v));sp(['CCC'],{C:cut},V(CSLAB,v),6);sp(['C  ','CC ','CCC'],{C:cut},V(CSTAIRS,v),4);sp([' C ','C C',' C '],{C:bl},V(CGRATE,v),4);sp([' C ','CGC',' R '],{C:bl,G:GLOWSTONE,R:REDSTONE},V(CBULB,v),4);
  if(v<4){sl([bl,HONEYC],V(COPPERB,v|4));for(const[b,o]of[[COPPERB,8],[COPPERB,16],[CSTAIRS,0],[CSLAB,0],[CGRATE,0],[CBULB,0],[CDOOR,0],[CTRAP,0]])sl([V(b,o+v),HONEYC],V(b,o+v+4))}}}
// ---------- the stone cutter: what a block can be cut into ----------
const CUTS=(()=>{const V=(b,v)=>b+1000*v,M=new Map(),add=(a,o,n)=>{if(!M.has(a))M.set(a,[]);M.get(a).push([o,n])},own=(a,s,q)=>{SSRC.forEach((k,i)=>{if(k===s){if(!ONLYSLAB.has(i))add(a,V(STAIRS_S,i),1);add(a,V(SLAB_S,i),2)}});WSRC.forEach((k,i)=>{if(k===s)add(a,V(WALL,i),1)})},S=i=>V(STONEV,i);
  for(const F of[[STONE,STONEBRICK,S(6)],[COBBLE],[MOSSY],[S(4)],[BRICK],[GRANITE,S(0)],[DIORITE,S(1)],[ANDESITE,S(2)],[COBDEEP,S(10),S(7),S(11),S(12)],[SANDSTONE,S(8),S(9)],[S(15),S(16),S(17)],[S(18)],[S(19)],[S(3)],[QUARTZB,V(QUARTZB,1),V(QUARTZB,2),V(QUARTZB,4)],[V(QUARTZB,3)],[S(20)],[S(22),S(23),S(24),S(25)]])
    F.forEach((a,i)=>{if(i&&(a===S(6)||a===S(12)||a===S(9)||a===S(17)||a===S(25)||bs(a)===QUARTZB))return;for(let j=i;j<F.length;j++){if(j>i&&!(F[j]===S(12)&&i))add(a,F[j],1);own(a,F[j])}});
  for(let v=0;v<8;v++){const bl=v?V(COPPERB,v):V(MINERAL,7),cut=V(COPPERB,8+v);add(bl,cut,4);add(bl,V(CSTAIRS,v),4);add(bl,V(CSLAB,v),8);add(bl,V(COPPERB,16+v),4);add(bl,V(CGRATE,v),4);add(cut,V(CSTAIRS,v),1);add(cut,V(CSLAB,v),2);add(cut,V(COPPERB,16+v),1)}
  return M})();
// trimmed pattern of a crafting grid (w wide) → matching recipe
function matchRecipe(cells,w){
  const n=cells.length/w;let x0=9,x1=-1,y0=9,y1=-1,cnt=0;
  for(let y=0;y<n;y++)for(let x=0;x<w;x++)if(cells[y*w+x]){cnt++;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  if(!cnt)return null;const W2=x1-x0+1,H2=y1-y0+1;
  for(const r of RECIPES){
    if(r.p){const pw=Math.max(...r.p.map(s=>s.length));if(r.p.length!==H2||pw!==W2)continue;
      for(const flip of[0,1]){let ok=true;for(let y=0;ok&&y<H2;y++)for(let x=0;x<W2;x++){const ch=r.p[y][flip?W2-1-x:x]||' ',c=cells[(y+y0)*w+x+x0];if(ch===' '?!!c:!c||!ingOk(r.k[ch],c.id)){ok=false;break}}if(ok)return r}}
    else{if(r.s.length!==cnt)continue;const L=cells.filter(Boolean).map(c=>c.id),used=r.s.map(()=>0);let ok=true;
      for(const id of L){const j=r.s.findIndex((g,i)=>!used[i]&&ingOk(g,id));if(j<0){ok=false;break}used[j]=1}if(ok)return r}}
  // two worn tools of the same kind repair each other (+5%)
  const L=cells.filter(Boolean);if(L.length===2&&L[0].id===L[1].id&&IT[L[0].id]&&IT[L[0].id].dur&&!L[0].e&&!L[1].e){const mx=IT[L[0].id].dur;return{rep:1,o:[L[0].id,1],d:Math.max(0,(L[0].d||0)+(L[1].d||0)-mx-(mx*.05|0))}}
  return null}
// what stays in the grid after crafting
const leftOf=id=>id===MILK||id===WBUCKET||id===LBUCKET?BUCKET:id===HONEYB?BOTTLE:0;
// ---------- Smelting: result and experience ----------
const SMELT={[SAND]:[GLASS,.1],[RED_SAND]:[GLASS,.1],[COBBLE]:[STONE,.1],[STONE]:[STONEV+3000,.1],[COBDEEP]:[DEEPSLATE,.1],[IRON_ORE]:[IRON,.7],[GOLD_ORE]:[GOLD,1],[COPPER_ORE]:[COPPER,.7],[RAWIRON]:[IRON,.7],[RAWGOLD]:[GOLD,1],[RAWCOPPER]:[COPPER,.7],
  [COAL_ORE]:[COAL,.1],[DIAMOND_ORE]:[DIAMOND,1],[LAPIS_ORE]:[LAPIS,.2],[REDSTONE_ORE]:[REDSTONE,.7],[EMERALD_ORE]:[EMERALD,1],[CLAYBALL]:[BRICKI,.3],[CLAY]:[TERRACOTTA,.35],[STONEBRICK]:[STONEV+5000,.1],[CACTUS]:[DYE+13000,1],[STONEV+7000]:[STONEV+13000,.1],[STONEV+11000]:[STONEV+14000,.1],[SANDSTONE]:[STONEV+18000,.1],[STONEV+15000]:[STONEV+19000,.1],[QUARTZB]:[QUARTZB+3000,.1],[QUARTZ_ORE]:[QUARTZ,.2],[KELP]:[DKELP,.1],[SPONGE+1000]:[SPONGE,.15],
  [RAWMEAT]:[COOKED,.35],[BEEF]:[STEAK,.35],[MUTTON]:[CMUTTON,.35],[CHICK]:[CCHICK,.35],[RABBIT]:[CRABBIT,.35],[COD]:[CCOD,.35],[SALMON]:[CSALMON,.35],[POTATO]:[BAKEDPOTATO,.35]};
WOOD.forEach((w,v)=>{for(const b of[LOG,WOODB,STRIPPED,STRIPWOOD])SMELT[b+1000*v]=[CHARCOAL,.15]});DYES.forEach((d,v)=>SMELT[TERRA_D+1000*v]=[GLAZED+1000*v,.1]);for(const t of[CPICK,CAXE,CSHOV,CSWORD,CHOE,CARMOR0,CARMOR0+1,CARMOR0+2,CARMOR0+3])SMELT[t]=[NUGC,.1];for(const t of[IPICK,IAXE,ISHOV,ISWORD,IHOE,ARMOR0+4,ARMOR0+5,ARMOR0+6,ARMOR0+7])SMELT[t]=[NUGI,.1];for(const t of[GPICK,GAXE,GSHOV,GSWORD,GHOE,GARMOR0,GARMOR0+1,GARMOR0+2,GARMOR0+3])SMELT[t]=[NUGG,.1];
const isFoodSmelt=id=>{const s=SMELT[id];return!!(s&&IT[s[0]]&&IT[s[0]].food)},isOreSmelt=id=>[IRON_ORE,GOLD_ORE,COPPER_ORE,RAWIRON,RAWGOLD,RAWCOPPER,COAL_ORE,DIAMOND_ORE,LAPIS_ORE,REDSTONE_ORE,EMERALD_ORE,QUARTZ_ORE].includes(id)||SMELT[id]&&(SMELT[id][0]===NUGI||SMELT[id][0]===NUGG||SMELT[id][0]===NUGC);
// what each compost item is worth (chance to raise the level)
const compostOf=id=>{const b=bs(id);return b===CAKE||b===PIE?1:[BREAD,BAKEDPOTATO,COOKIE,HAY].includes(b)?.85:[APPLE,CARROT,POTATO,BEETROOT,WHEATI,PUMPKIN,MELON,LILYPAD,FERN,FLOWERS,FLOWER_R,FLOWER_Y,MUSH_B,MUSH_R,COCOAB].includes(b)||b===DPLANT&&id>=1000?.65:[CACTUS,SUGARCANE,VINE,MELONS,KELPB,DPLANT].includes(b)?.5:[BERRIES,DKELP,SEEDS,MELONSEEDS,PUMPSEEDS,BEETSEEDS,SAPLING,LEAVES,TALLGRASS,KELP,SEAGRASS].includes(b)?.3:0};
// ---------- Drops: list of [item, count], every entry rolled on its own ----------
const rint=(a,b)=>a+(Math.random()*(b-a+1)|0);
const fortN=(n,f)=>f?n*Math.max(1,(Math.random()*(f+2)|0)):n; // how fortune multiplies ore drops
function dropsOf(b,m,t,o={}){
  const V=(i,v)=>i+1000*v,sh=t&&t.tool==='shears',silk=o.silk,f=o.fort||0,R=Math.random;
  if(silk&&b===SNOWLAYER)return[[b,(m&7)+1]];if(silk&&(!B[b].sh||[COBWEB,PANE,SPANE,CAMPFIRE,AMCLUST,SLIMEB,MUD,CHSHELF].includes(b))&&![PSNOW,SUSP,FARMLAND,DSLAB_S,DSLAB_P,DCSLAB,SPAWNER,TNT,FURNACE_ON,SMOKER_ON,BLAST_ON,LAMP_ON].includes(b)){if(b===AMETHYST&&m)return[];const v=B[b].iv?itemVar(b,m):b===LOG||b===LEAVES?m&7:b===PLANKS||b===WOOL||b===TERRA_D||b===CONCRETE||b===STAINED||b===STONEV||b===MINERAL?m:b===PUMPKIN?(m?1:0):0;return[[V(b,v),1]]}
  switch(b){
    case GRASS:case SNOWGRASS:case FARMLAND:case PATH:case PODZOL:return[[DIRT,1]];case STONE:return[[COBBLE,1]];case DEEPSLATE:return[[COBDEEP,1]];
    case COAL_ORE:return[[COAL,fortN(1,f)]];case DIAMOND_ORE:return[[DIAMOND,fortN(1,f)]];case EMERALD_ORE:return[[EMERALD,fortN(1,f)]];case IRON_ORE:return[[RAWIRON,fortN(1,f)]];case GOLD_ORE:return[[RAWGOLD,fortN(1,f)]];case COPPER_ORE:return[[RAWCOPPER,fortN(rint(2,5),f)]];
    case LAPIS_ORE:return[[LAPIS,fortN(rint(4,9),f)]];case REDSTONE_ORE:return[[REDSTONE,rint(4,5+f)]];
    case QUARTZ_ORE:return[[QUARTZ,fortN(1,f)]];case AMETHYST:return m?[]:[[b,1]];case AMCLUST:return(m>>3&3)<3?[]:t&&t.tool==='pick'?[[SHARD,fortN(4,f)]]:[[SHARD,2]];case DCSLAB:return[[V(CSLAB,m>>2&7),2]];case CDOOR:return m&8?[]:[[V(b,m>>4&7),1]];case CANDLE:return[[V(b,m>>3),(m&3)+1]];case POT:return POTP[m]?[[POT,1],[POTP[m],1]]:[[POT,1]];
    case DPLANT:return m&8?[]:(m&7)<2?sh?[[m&7?FERN:TALLGRASS,2]]:R()<.125?[[SEEDS,1]]:[]:[[V(b,m&7),1]];case BERRY:return(m&3)<2?[]:[[BERRIES,rint(1,2)+((m&3)===3?1:0)+(f?rint(0,f):0)]];case COCOA:return[[COCOAB,(m>>2&3)>1?3:1]];case TRIPW:return[[STRING,1]];case HIVE:return m&64?[]:[[b,1]];
    case CLAY:return[[CLAYBALL,4]];case FURNACE_ON:return[[FURNACE,1]];case SMOKER_ON:return[[SMOKER,1]];case BLAST_ON:return[[BLAST,1]];case LAMP_ON:return[[LAMP,1]];case REDTORCH_OFF:return[[REDTORCH,1]];
    case GRAVEL:return[[R()<[.1,.14,.25,1][Math.min(3,f)]?FLINT:GRAVEL,1]];case GLOWSTONE:return[[GLOWDUST,Math.min(4,rint(2,4)+(f?rint(0,f):0))]];
    case LEAVES:{const w=m&7;if(sh)return[[V(LEAVES,w),1]];const L=[],k=[1,1.25,1.5,2][Math.min(3,f)];if(R()<(w===5?.025:.05)*k)L.push([V(SAPLING,w),1]);if(R()<.02*k)L.push([STICK,rint(1,2)]);if(w===0&&R()<.005*k)L.push([APPLE,1]);return L}
    case TALLGRASS:case FERN:return sh?[[b,1]]:R()<.125?[[SEEDS,1+(f?rint(0,f*2):0)]]:[];case DEADBUSH:return sh?[[b,1]]:[[STICK,rint(0,2)]];case VINE:case SEAGRASS:return sh?[[b,1]]:[];
    case WHEAT:{if(m<7)return[[SEEDS,1]];let n=1;for(let i=0;i<3+f;i++)if(R()<.5714286)n++;return[[WHEATI,1],[SEEDS,n]]}
    case CARROTS:case POTATOES:{const it=b===CARROTS?CARROT:POTATO;if(m<7)return[[it,1]];let n=1;for(let i=0;i<4+f;i++)if(R()<.5714286)n++;const L=[[it,n]];if(b===POTATOES&&R()<.02)L.push([BADPOTATO,1]);return L}
    case BEETROOTS:{if(m<3)return[[BEETSEEDS,1]];let n=1;for(let i=0;i<3+f;i++)if(R()<.5714286)n++;return[[BEETROOT,1],[BEETSEEDS,n]]}
    case PUMPKIN_STEM:case MELON_STEM:return R()<.2?[[b===PUMPKIN_STEM?PUMPSEEDS:MELONSEEDS,1]]:[];case MELON:return[[MELONS,Math.min(9,rint(3,7)+(f?rint(0,f):0))]];case PUMPKIN:return[[V(PUMPKIN,m?1:0),1]];
    case GLASS:case PANE:case SPANE:case BLUEICE:case STAINED:case ICE:case FROSTED:case PACKED_ICE:case BEDROCK:case WATER:case LAVA:case SPAWNER:case FIRE:case CAKE:case PISTON_HEAD:case PSNOW:case SUSP:case BANNER:case PAINT:case DPOT:return[];case CHSHELF:return[];case BOOKSHELF:return[[BOOK,3]];case COBWEB:return sh?[[COBWEB,1]]:[[STRING,1]];
    case SNOWLAYER:return[[SNOWBALL,(m&7)+1]];case SNOWBLOCK:return[[SNOWBALL,4]];case CAMPFIRE:return[[CHARCOAL,2]];case REDWIRE:return[[REDSTONE,1]];case MAGMA:return[[MAGMA,1]];
    case LOG:return[[V(LOG,m&7),1]];case PLANKS:case WOOL:case CARPET:case TERRA_D:case CONCRETE:case STONEV:case FLOWERS:case WALL:case FENCE:case MINERAL:return[[V(b,m),1]];case SAPLING:return[[V(SAPLING,m&7),1]];
    case SLAB_S:case SLAB_P:return[[V(b,m>>2),1]];case DSLAB_S:return[[V(SLAB_S,m>>2),2]];case DSLAB_P:return[[V(SLAB_P,m>>2),2]];case STAIRS_W:case STAIRS_S:case GATE:return[[V(b,m>>3),1]];
    case TRAPDOOR:return[[V(b,m>>4),1]];case DOOR:return m&8?[]:[[V(DOOR,m>>4&7),1]];case IRONDOOR:return m&8?[]:[[IRONDOOR,1]];case BED2:return m&4?[]:[[V(BED2,m>>3&15),1]];case PISTON:return[[V(PISTON,m&16?1:0),1]];case COMPOSTER:return m>=7?[[COMPOSTER,1],[BONEMEAL,1]]:[[COMPOSTER,1]];
  }
  return[[V(b,itemVar(b,m)),1]]}
const oreXP=b=>b===COAL_ORE?rint(0,2):b===DIAMOND_ORE||b===EMERALD_ORE?rint(3,7):b===LAPIS_ORE||b===QUARTZ_ORE?rint(2,5):b===REDSTONE_ORE?rint(1,5):b===SPAWNER?rint(15,43):0;
