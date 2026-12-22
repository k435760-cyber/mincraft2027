// ---------- Recipes ----------
// an ingredient is an exact item id, a negative id (any variant of that item) or a list of those
const RECIPES=[];
const sp=(p,k,o,n=1)=>RECIPES.push({p,k,o:[o,n]}),sl=(s,o,n=1)=>RECIPES.push({s,o:[o,n]}); // shaped, shapeless
const ingOk=(g,id)=>Array.isArray(g)?g.some(q=>ingOk(q,id)):g<0?bs(id)===-g:g===id;
const ingShow=g=>Array.isArray(g)?ingShow(g[0]):Math.abs(g);
{const P=-PLANKS,S=STICK,CB=[COBBLE,COBDEEP],V=(b,v)=>b+1000*v;
WOOD.forEach((w,v)=>{const p=V(PLANKS,v);sl([V(LOG,v)],p,4)});
sp(['P','P'],{P},STICK,4);sp(['PP','PP'],{P},TABLE);sp(['C','S'],{C:[COAL,CHARCOAL],S},TORCH,4);sp(['CCC','C C','CCC'],{C:CB},FURNACE);sp(['PPP','P P','PPP'],{P},CHEST);
WOOD.forEach((w,v)=>{const p=V(PLANKS,v);sp(['PPP'],{P:p},V(SLAB_P,v),6);sp(['P  ','PP ','PPP'],{P:p},V(STAIRS_W,v),4);sp(['PP','PP','PP'],{P:p},V(DOOR,v),3);sp(['PSP','PSP'],{P:p,S},V(FENCE,v),3);sp(['SPS','SPS'],{P:p,S},V(GATE,v));sp(['PPP','PPP'],{P:p},V(TRAPDOOR,v),2)});
sp(['PPP','PPP',' S '],{P,S},SIGN,3);sp(['S S','SSS','S S'],{S},LADDER,3);sp(['P P',' P '],{P},BOWL,4);sp(['P P','PPP'],{P},BOAT);sp(['PSP','P P','PSP'],{P,S:-SLAB_P},BARREL);sp(['PPP','BBB','PPP'],{P,B:BOOK},BOOKSHELF);
sp(['S S','S S','SSS'],{S:-SLAB_P},COMPOSTER);
// stone
SMAT.forEach(([,,],i)=>{const src=[V(STONEV,3),STONE,COBBLE,STONEBRICK,BRICK,SANDSTONE,GRANITE,DIORITE,ANDESITE,COBDEEP,MOSSY][i];sp(['SSS'],{S:src},V(SLAB_S,i),6);if(i)sp(['S  ','SS ','SSS'],{S:src},V(STAIRS_S,i),4)});
[COBBLE,MOSSY,STONEBRICK,BRICK,SANDSTONE,GRANITE,DIORITE,ANDESITE,COBDEEP].forEach((s,i)=>sp(['SSS','SSS'],{S:s},V(WALL,i),6));
sp(['SS','SS'],{S:STONE},STONEBRICK,4);sp(['BB','BB'],{B:BRICKI},BRICK);sp(['SS','SS'],{S:SAND},SANDSTONE);sp(['SS','SS'],{S:SANDSTONE},V(STONEV,8),4);sp(['S','S'],{S:V(SLAB_S,5)},V(STONEV,9));sp(['S','S'],{S:V(SLAB_S,3)},V(STONEV,6));
sp(['SS','SS'],{S:GRANITE},V(STONEV,0),4);sp(['SS','SS'],{S:DIORITE},V(STONEV,1),4);sp(['SS','SS'],{S:ANDESITE},V(STONEV,2),4);sp(['SS','SS'],{S:COBDEEP},V(STONEV,7),4);sl([STONEBRICK,VINE],V(STONEV,4));sl([COBBLE,VINE],MOSSY);
sl([DIORITE,COBBLE],ANDESITE,2);sp(['CD','DC'],{C:COBBLE,D:BONEMEAL},DIORITE,2);
sl([DIORITE,BONEMEAL],GRANITE);sp(['CC','CC'],{C:CLAYBALL},CLAY);sp(['SS','SS'],{S:SNOWBALL},SNOWBLOCK);sp(['SSS'],{S:SNOWBLOCK},SNOWLAYER,6);sp(['III','III','III'],{I:ICE},PACKED_ICE);
// tools and armour
[[P,WPICK,WAXE,WSHOV,WSWORD,WHOE],[CB,SPICK,SAXE,SSHOV,SSWORD,SHOE],[IRON,IPICK,IAXE,ISHOV,ISWORD,IHOE],[GOLD,GPICK,GAXE,GSHOV,GSWORD,GHOE],[DIAMOND,DPICK,DAXE,DSHOV,DSWORD,DHOE]].forEach(([M,pk,ax,sv,sw,ho])=>{
  sp(['MMM',' S ',' S '],{M,S},pk);sp(['MM','MS',' S'],{M,S},ax);sp(['M','S','S'],{M,S},sv);sp(['M','M','S'],{M,S},sw);sp(['MM',' S',' S'],{M,S},ho)});
[[LEATHER,ARMOR0],[IRON,ARMOR0+4],[DIAMOND,ARMOR0+8],[GOLD,GARMOR0]].forEach(([M,a])=>{sp(['MMM','M M'],{M},a);sp(['M M','MMM','MMM'],{M},a+1);sp(['MMM','M M','M M'],{M},a+2);sp(['M M','M M'],{M},a+3)});
sp(['PIP','PPP',' P '],{P,I:IRON},SHIELD);sp([' TS','T S',' TS'],{T:STICK,S:STRING},BOW);sp(['F','S','E'],{F:FLINT,S,E:FEATHER},ARROW,4);sp(['  T',' TS','T S'],{T:STICK,S:STRING},ROD);sp([' I','I '],{I:IRON},SHEARS);sl([IRON,FLINT],FLINTSTEEL);
sp(['I I',' I '],{I:IRON},BUCKET);sp([' I ','IRI',' I '],{I:IRON,R:REDSTONE},COMPASS);sp([' G ','GRG',' G '],{G:GOLD,R:REDSTONE},CLOCK);sp(['I I','III'],{I:IRON},MINECART);sp(['I I','ISI','I I'],{I:IRON,S},RAIL,16);sp(['G G','GSG','GRG'],{G:GOLD,S,R:REDSTONE},GRAIL,6);
// minerals
[COAL,IRON,GOLD,DIAMOND,LAPIS,REDSTONE,EMERALD,COPPER].forEach((it,i)=>{sp(['XXX','XXX','XXX'],{X:it},V(MINERAL,i));sl([V(MINERAL,i)],it,9)});
sl([IRON],NUGI,9);sl([GOLD],NUGG,9);sp(['XXX','XXX','XXX'],{X:NUGI},IRON);sp(['XXX','XXX','XXX'],{X:NUGG},GOLD);
sp(['II','II','II'],{I:IRON},IRONDOOR,3);sp(['III','III'],{I:IRON},IRONBARS,16);sp(['NNN','NTN','NNN'],{N:NUGI,T:TORCH},LANTERN);sp([' S ','SCS','LLL'],{S,C:[COAL,CHARCOAL],L:-LOG},CAMPFIRE);
sp(['GG','GG'],{G:GLOWDUST},GLOWSTONE);sp([' L ','LFL',' L '],{L:-LOG,F:FURNACE},SMOKER);sp(['III','IFI','SSS'],{I:IRON,F:FURNACE,S:V(STONEV,3)},BLAST);sp([' B ','DOD','OOO'],{B:BOOK,D:DIAMOND,O:OBSIDIAN},ENCHTABLE);sp(['BBB',' I ','III'],{B:V(MINERAL,1),I:IRON},ANVIL);sp(['I I','I I','III'],{I:IRON},CAULDRON);
sp(['GSG','SGS','GSG'],{G:GUNPOWDER,S:[SAND,RED_SAND]},TNT);
// cloth, glass and colours
sp(['SS','SS'],{S:STRING},WOOL);sp(['GGG','GGG'],{G:GLASS},PANE,16);
DYES.forEach((d,v)=>{const D=V(DYE,v);sp(['WW'],{W:V(WOOL,v)},V(CARPET,v),3);sp(['WWW','PPP'],{W:V(WOOL,v),P},V(BED2,v));if(v)sl([WOOL,D],V(WOOL,v));sp(['GGG','GDG','GGG'],{G:GLASS,D},V(STAINED,v),8);sp(['GGG','GDG','GGG'],{G:TERRACOTTA,D},V(TERRA_D,v),8);sl([D,SAND,SAND,SAND,SAND,GRAVEL,GRAVEL,GRAVEL,GRAVEL],V(CONCRETE,v),8);if(v)sl([BED2,D],V(BED2,v))});
const Y=(v,...s)=>sl(s,V(DYE,v)),Dy=v=>V(DYE,v);
Y(0,BONEMEAL);Y(0,V(FLOWERS,8));Y(1,V(FLOWERS,4));Y(1,Dy(14),Dy(4));Y(2,V(FLOWERS,1));Y(3,V(FLOWERS,0));Y(3,Dy(11),Dy(0));Y(4,FLOWER_Y);Y(5,Dy(13),Dy(0));Y(6,V(FLOWERS,6));Y(6,Dy(14),Dy(0));Y(7,Dy(15),Dy(0));Y(8,V(FLOWERS,2));Y(8,V(FLOWERS,9));Y(8,V(FLOWERS,5));Y(9,Dy(11),Dy(13));Y(10,Dy(14),Dy(11));Y(11,V(FLOWERS,7));Y(11,LAPIS);Y(12,Dy(1),Dy(15));Y(12,MUSH_B);Y(14,FLOWER_R);Y(14,V(FLOWERS,3));Y(14,BEETROOT);Y(15,COAL);
// food and farming
sp(['WWW'],{W:WHEATI},BREAD);sl([BONE],BONEMEAL,3);sp(['GGG','GAG','GGG'],{G:GOLD,A:APPLE},GAPPLE);sp(['NNN','NCN','NNN'],{N:NUGG,C:CARROT},GCARROT);sl([MUSH_B,MUSH_R,BOWL],MSTEW);sp(['BBB','BBB',' O '],{B:BEETROOT,O:BOWL},BEETSOUP);sl([PUMPKIN,SUGAR,EGG],PIE);
sp(['MMM','SES','WWW'],{M:MILK,S:SUGAR,E:EGG,W:WHEATI},CAKE);sp(['WDW'],{W:WHEATI,D:V(DYE,12)},COOKIE,8);sl([SUGARCANE],SUGAR);sp(['CCC'],{C:SUGARCANE},PAPER,3);sl([PAPER,PAPER,PAPER,LEATHER],BOOK);sp(['HH','HH'],{H:HIDE},LEATHER);
sp(['WWW','WWW','WWW'],{W:WHEATI},HAY);sl([HAY],WHEATI,9);sl(Array(9).fill(MELONS),MELON);sl([MELONS],MELONSEEDS);sl([PUMPKIN],PUMPSEEDS,4);sp(['P','T'],{P:V(PUMPKIN,1),T:TORCH},JACKO);
// red stone parts
sp(['R','S'],{R:REDSTONE,S},REDTORCH);sp(['S','C'],{S,C:COBBLE},LEVER);sl([STONE],BUTTON);sp(['SS'],{S:STONE},PLATE);sp(['TRT','SSS'],{T:REDTORCH,R:REDSTONE,S:STONE},REPEATER);sp([' R ','RGR',' R '],{R:REDSTONE,G:GLOWSTONE},LAMP);
sp(['PPP','CIC','CRC'],{P,C:COBBLE,I:IRON,R:REDSTONE},PISTON);sp(['S','P'],{S:SLIMEBALL,P:PISTON},V(PISTON,1));sp(['PPP','PRP','PPP'],{P,R:REDSTONE},NOTE);}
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
const leftOf=id=>id===MILK||id===WBUCKET||id===LBUCKET?BUCKET:0;
// ---------- Smelting: result and experience ----------
const SMELT={[SAND]:[GLASS,.1],[RED_SAND]:[GLASS,.1],[COBBLE]:[STONE,.1],[STONE]:[STONEV+3000,.1],[COBDEEP]:[DEEPSLATE,.1],[IRON_ORE]:[IRON,.7],[GOLD_ORE]:[GOLD,1],[COPPER_ORE]:[COPPER,.7],[RAWIRON]:[IRON,.7],[RAWGOLD]:[GOLD,1],[RAWCOPPER]:[COPPER,.7],
  [COAL_ORE]:[COAL,.1],[DIAMOND_ORE]:[DIAMOND,1],[LAPIS_ORE]:[LAPIS,.2],[REDSTONE_ORE]:[REDSTONE,.7],[EMERALD_ORE]:[EMERALD,1],[CLAYBALL]:[BRICKI,.3],[CLAY]:[TERRACOTTA,.35],[STONEBRICK]:[STONEV+5000,.1],[CACTUS]:[DYE+13000,1],
  [RAWMEAT]:[COOKED,.35],[BEEF]:[STEAK,.35],[MUTTON]:[CMUTTON,.35],[CHICK]:[CCHICK,.35],[RABBIT]:[CRABBIT,.35],[COD]:[CCOD,.35],[SALMON]:[CSALMON,.35],[POTATO]:[BAKEDPOTATO,.35]};
WOOD.forEach((w,v)=>SMELT[LOG+1000*v]=[CHARCOAL,.15]);for(const t of[IPICK,IAXE,ISHOV,ISWORD,IHOE,ARMOR0+4,ARMOR0+5,ARMOR0+6,ARMOR0+7])SMELT[t]=[NUGI,.1];for(const t of[GPICK,GAXE,GSHOV,GSWORD,GHOE,GARMOR0,GARMOR0+1,GARMOR0+2,GARMOR0+3])SMELT[t]=[NUGG,.1];
const isFoodSmelt=id=>{const s=SMELT[id];return!!(s&&IT[s[0]]&&IT[s[0]].food)},isOreSmelt=id=>[IRON_ORE,GOLD_ORE,COPPER_ORE,RAWIRON,RAWGOLD,RAWCOPPER,COAL_ORE,DIAMOND_ORE,LAPIS_ORE,REDSTONE_ORE,EMERALD_ORE].includes(id)||SMELT[id]&&(SMELT[id][0]===NUGI||SMELT[id][0]===NUGG);
// what each compost item is worth (chance to raise the level)
const compostOf=id=>{const b=bs(id);return b===CAKE||b===PIE?1:[BREAD,BAKEDPOTATO,COOKIE,HAY].includes(b)?.85:[APPLE,CARROT,POTATO,BEETROOT,WHEATI,PUMPKIN,MELON,LILYPAD,FERN,FLOWERS,FLOWER_R,FLOWER_Y,MUSH_B,MUSH_R].includes(b)?.65:[CACTUS,SUGARCANE,VINE,MELONS].includes(b)?.5:[SEEDS,MELONSEEDS,PUMPSEEDS,BEETSEEDS,SAPLING,LEAVES,TALLGRASS,KELP,SEAGRASS].includes(b)?.3:0};
// ---------- Drops: list of [item, count], every entry rolled on its own ----------
const rint=(a,b)=>a+(Math.random()*(b-a+1)|0);
const fortN=(n,f)=>f?n*Math.max(1,(Math.random()*(f+2)|0)):n; // how fortune multiplies ore drops
function dropsOf(b,m,t,o={}){
  const V=(i,v)=>i+1000*v,sh=t&&t.tool==='shears',silk=o.silk,f=o.fort||0,R=Math.random;
  if(silk&&(!B[b].sh||b===COBWEB)&&![FARMLAND,DSLAB_S,DSLAB_P,SPAWNER,TNT,FURNACE_ON,SMOKER_ON,BLAST_ON,LAMP_ON].includes(b)){const v=b===LOG||b===LEAVES?m&7:b===PLANKS||b===WOOL||b===TERRA_D||b===CONCRETE||b===STAINED||b===STONEV||b===MINERAL?m:b===PUMPKIN?(m?1:0):0;return[[V(b,v),1]]}
  switch(b){
    case GRASS:case SNOWGRASS:case FARMLAND:case PATH:case PODZOL:return[[DIRT,1]];case STONE:return[[COBBLE,1]];case DEEPSLATE:return[[COBDEEP,1]];
    case COAL_ORE:return[[COAL,fortN(1,f)]];case DIAMOND_ORE:return[[DIAMOND,fortN(1,f)]];case EMERALD_ORE:return[[EMERALD,fortN(1,f)]];case IRON_ORE:return[[RAWIRON,fortN(1,f)]];case GOLD_ORE:return[[RAWGOLD,fortN(1,f)]];case COPPER_ORE:return[[RAWCOPPER,fortN(rint(2,5),f)]];
    case LAPIS_ORE:return[[LAPIS,fortN(rint(4,9),f)]];case REDSTONE_ORE:return[[REDSTONE,rint(4,5+f)]];
    case CLAY:return[[CLAYBALL,4]];case FURNACE_ON:return[[FURNACE,1]];case SMOKER_ON:return[[SMOKER,1]];case BLAST_ON:return[[BLAST,1]];case LAMP_ON:return[[LAMP,1]];case REDTORCH_OFF:return[[REDTORCH,1]];
    case GRAVEL:return[[R()<[.1,.14,.25,1][Math.min(3,f)]?FLINT:GRAVEL,1]];case GLOWSTONE:return[[GLOWDUST,Math.min(4,rint(2,4)+(f?rint(0,f):0))]];
    case LEAVES:{const w=m&7;if(sh)return[[V(LEAVES,w),1]];const L=[],k=[1,1.25,1.5,2][Math.min(3,f)];if(R()<(w===5?.025:.05)*k)L.push([V(SAPLING,w),1]);if(R()<.02*k)L.push([STICK,rint(1,2)]);if(w===0&&R()<.005*k)L.push([APPLE,1]);return L}
    case TALLGRASS:case FERN:return sh?[[b,1]]:R()<.125?[[SEEDS,1+(f?rint(0,f*2):0)]]:[];case DEADBUSH:return sh?[[b,1]]:[[STICK,rint(0,2)]];case VINE:case SEAGRASS:return sh?[[b,1]]:[];
    case WHEAT:{if(m<7)return[[SEEDS,1]];let n=1;for(let i=0;i<3+f;i++)if(R()<.5714286)n++;return[[WHEATI,1],[SEEDS,n]]}
    case CARROTS:case POTATOES:{const it=b===CARROTS?CARROT:POTATO;if(m<7)return[[it,1]];let n=1;for(let i=0;i<4+f;i++)if(R()<.5714286)n++;const L=[[it,n]];if(b===POTATOES&&R()<.02)L.push([BADPOTATO,1]);return L}
    case BEETROOTS:{if(m<3)return[[BEETSEEDS,1]];let n=1;for(let i=0;i<3+f;i++)if(R()<.5714286)n++;return[[BEETROOT,1],[BEETSEEDS,n]]}
    case PUMPKIN_STEM:case MELON_STEM:return R()<.2?[[b===PUMPKIN_STEM?PUMPSEEDS:MELONSEEDS,1]]:[];case MELON:return[[MELONS,Math.min(9,rint(3,7)+(f?rint(0,f):0))]];case PUMPKIN:return[[V(PUMPKIN,m?1:0),1]];
    case GLASS:case PANE:case STAINED:case ICE:case PACKED_ICE:case BEDROCK:case WATER:case LAVA:case SPAWNER:case FIRE:case CAKE:case PISTON_HEAD:return[];case BOOKSHELF:return[[BOOK,3]];case COBWEB:return sh?[[COBWEB,1]]:[[STRING,1]];
    case SNOWLAYER:return[[SNOWBALL,(m&7)+1]];case SNOWBLOCK:return[[SNOWBALL,4]];case CAMPFIRE:return[[CHARCOAL,2]];case REDWIRE:return[[REDSTONE,1]];case MAGMA:return[[MAGMA,1]];
    case LOG:return[[V(LOG,m&7),1]];case PLANKS:case WOOL:case CARPET:case TERRA_D:case CONCRETE:case STONEV:case FLOWERS:case WALL:case FENCE:case MINERAL:return[[V(b,m),1]];case SAPLING:return[[V(SAPLING,m&7),1]];
    case SLAB_S:case SLAB_P:return[[V(b,m>>2),1]];case DSLAB_S:return[[V(SLAB_S,m>>2),2]];case DSLAB_P:return[[V(SLAB_P,m>>2),2]];case STAIRS_W:case STAIRS_S:case GATE:return[[V(b,m>>3),1]];
    case TRAPDOOR:return[[V(b,m>>4),1]];case DOOR:return m&8?[]:[[V(DOOR,m>>4&7),1]];case IRONDOOR:return m&8?[]:[[IRONDOOR,1]];case BED2:return m&4?[]:[[V(BED2,m>>3&15),1]];case PISTON:return[[V(PISTON,m&16?1:0),1]];case COMPOSTER:return m>=7?[[COMPOSTER,1],[BONEMEAL,1]]:[[COMPOSTER,1]];
  }
  return[[b,1]]}
const oreXP=b=>b===COAL_ORE?rint(0,2):b===DIAMOND_ORE||b===EMERALD_ORE?rint(3,7):b===LAPIS_ORE?rint(2,5):b===REDSTONE_ORE?rint(1,5):b===SPAWNER?rint(15,43):0;
