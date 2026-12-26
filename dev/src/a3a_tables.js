const isBlk=id=>B[id%1000]!==undefined,vr=id=>id/1000|0,bs=id=>id%1000;
const info=id=>isBlk(id)?B[id%1000]:IT[id%1000];
function nameOf(id){const d=info(id);return d?d.vn&&d.vn[vr(id)]||d.name:'?'}
function maxStack(id){const b=bs(id),d=IT[b];if(d)return d.stack||(d.tool||d.armor!==undefined?1:64);return b===BED||b===BED2||b===CAKE?1:b===SIGN?16:B[b]&&B[b].stack||64}
const isTool=id=>{const d=IT[id];return d&&d.tool?d:null};
// ---------- lookup tables for the engine ----------
const u8=(f=0)=>new Uint8Array(NB).fill(f);
const OPQ=u8(),SOLID=u8(),FULLC=u8(),OPA=u8(),EMIT=u8(),SHP=u8(),REPL=u8(),FRAG=u8(),GRAV=u8(),PLANT=u8(),LIQ=u8(),KIND=u8(),TRC=u8(),WLOG=u8(),FLAM=u8(),FBURN=u8(),RTICK=u8();
const MAT=new Array(NB).fill('stone'),HARDN=new Float32Array(NB),RESI=new Float32Array(NB);
const NOCOL=new Set(['cross','crop','fluid','torch','stem','sign','wire','lever','button','plate','rail','fire','vine','hook','trip','frame','banner','paint']);
const EML=new Uint8Array(NB*256); // light by block state; EMIT holds the most a block can give
for(let i=1;i<NB;i++){const b=B[i];if(!b)continue;const s=b.sh;
  SHP[i]=!s?0:s==='cross'?1:s==='crop'?2:s==='fluid'?3:4;OPQ[i]=!s&&!b.tr?1:0;TRC[i]=!s&&b.tr?1:0;SOLID[i]=s&&NOCOL.has(s)?0:1;FULLC[i]=!s?1:0;
  OPA[i]=b.op??(OPQ[i]?15:0);EMIT[i]=b.em||0;REPL[i]=b.rep?1:0;FRAG[i]=b.frag?1:0;GRAV[i]=b.grav?1:0;PLANT[i]=b.plant?1:0;LIQ[i]=b.liquid?1:0;WLOG[i]=b.wl||i===WATER?1:0;
  if(b.emm){let mx=0;for(let m=0;m<256;m++)mx=Math.max(mx,EML[i<<8|m]=b.emm(m));EMIT[i]=mx}else EML.fill(EMIT[i],i<<8,i+1<<8);KIND[i]=b.kind||0;MAT[i]=b.mat||'stone';HARDN[i]=b.h;RESI[i]=b.res??b.h;if(b.fl){FLAM[i]=b.fl[0];FBURN[i]=b.fl[1]}}
REPL[AIR]=1;KIND[WATER]=2;KIND[LAVA]=7;OPA[FARMLAND]=OPA[PATH]=OPA[MUD]=15;FULLC[SLIMEB]=1;SOLID[BERRY]=SOLID[DPLANT]=SOLID[PSNOW]=FULLC[PSNOW]=0;OPQ[CHSHELF]=FULLC[CHSHELF]=1;
for(const b of[GRASS,SAPLING,WHEAT,CARROTS,POTATOES,BEETROOTS,PUMPKIN_STEM,MELON_STEM,CACTUS,SUGARCANE,LEAVES,FARMLAND,ICE,SNOWLAYER,FIRE,LAVA,VINE,MUSH_B,MUSH_R,KELP,BERRY,COCOA,BAMBOO,COPPERB,CSTAIRS,CSLAB,DCSLAB,CDOOR,CTRAP,CGRATE,CBULB,AMCLUST,MINERAL,CBARS,CCHAIN,CLANT,CCHEST])RTICK[b]=1;
// which face shows which tile, and its colour, for every block state
const FT=new Uint16Array(NB*256*6),TI=new Uint8Array(NB*256),FROT=new Uint16Array(NB*256); // FROT: quarter turns, two bits for each face
// tint list: 0 none, 1 grass, 2 leaves, 3 water, 4 spruce, 5 birch, 6..21 dyes, 22..37 wire power, 38..45 stem age
const EGGC=[[240,160,160],[96,70,54],[236,232,222],[226,226,226],[176,140,96],[216,208,200],[58,92,140],[74,140,92],[206,206,196],[74,62,58],[196,72,60],[120,176,224],...EGGM]; // spawn eggs, one per creature
const TCOL=[[255,255,255],[255,255,255],[255,255,255],[255,255,255],[108,152,100],[150,186,96],...DYES.map(d=>d.c.map(v=>Math.min(255,v*1.08))),...Array.from({length:16},(_,i)=>[90+i*11,i>10?(i-10)*10:0,i>13?12:0]),...Array.from({length:8},(_,i)=>[90+i*14,170-i*4,60]),...EGGC];
TDISC=TCOL.length;TCOL.push(...DISCS.map(d=>hex(d[1]).slice(0,3)));TPOT=TCOL.length;TCOL.push(...PTS.map(d=>hex(d[1]).slice(0,3)));
const tex6=t=>typeof t==='string'?Array(6).fill(T[t]):(t.length===3?[t[2],t[2],t[0],t[1],t[2],t[2]]:t).map(n=>T[n]);
for(let i=1;i<NB;i++){const b=B[i];if(!b)continue;for(let m=0;m<256;m++){const k=i<<8|m;
  if(m&&typeof b.tex!=='function')for(let f=0;f<6;f++)FT[k*6+f]=FT[(i<<8)*6+f];else{const t=tex6(typeof b.tex==='function'?b.tex(m):b.tex);for(let f=0;f<6;f++)FT[k*6+f]=t[f]}
  let c=b.ti?b.ti(m):b.tint||0;if(i===LEAVES){const w=m&7;c=w===1?5:w===2?4:w===3?0:2}else if(b.dye)c=6+(m&15);else if(i===REDWIRE)c=22+(m&15);else if(i===PUMPKIN_STEM||i===MELON_STEM)c=0;else if(i===BED2)c=6+(m>>3&15);TI[k]=c;
  const a=i===LOG?m>>3&3:i===HAY||i===DEEPSLATE?m:i===PISTON||i===BARREL?[1,1,0,0,2,2,0,0][i===PISTON?m&7:m%6]:b.axm?b.axm(m):0;FROT[k]=b.rot?b.rot(m):a===1?0b010101010000:a===2?0b000000000101:0}}
for(const n in T)if(T[n]===undefined)throw Error('tile '+n);
const tileOf=id=>{const d=info(id),v=vr(id);if(!d)return 0;if(IT[bs(id)])return T[d.tv?d.tv[v]||d.tile:d.tile];return T[typeof d.icon==='function'?d.icon(v):d.icon]??FT[(bs(id)<<8|itemMeta(id))*6+4]};
// block state used to picture an item, and the tint of an item
function itemMeta(id){const b=bs(id),v=vr(id);switch(b){case SLAB_S:case SLAB_P:return v<<2;case STAIRS_W:case STAIRS_S:return v<<3|1;case GATE:return v<<3|2;case TRAPDOOR:return v<<4;case DOOR:return v<<4;case BED2:return v<<3;case PISTON:return 2|(v?16:0);case PUMPKIN:return v?5:0;case JACKO:return 4;
  case FURNACE:case CHEST:case SMOKER:case BLAST:return 4;case BARREL:return 2;case LEVER:return 2;case BUTTON:return 4;case SNOWLAYER:return 0;case REDWIRE:return 15;default:return B[b]&&B[b].im?B[b].im(v):v}}
// variant of the item that stands for a block state
const itemVar=(b,m)=>B[b].iv?B[b].iv(m):0;
const tintOf=id=>{const b=bs(id),v=vr(id);if(b===DYE||b===BANNER)return 6+v;if(b===BUNDLE)return 6+(v?v-1:12);if(IT[b]&&IT[b].tint)return IT[b].tint(v);if(b===SPAWNEGG)return 46+v;if(isBlk(id))return TI[b<<8|itemMeta(id)];return 0};
const PLANTSOIL=b=>b===GRASS||b===DIRT||b===FARMLAND||b===SNOWGRASS||b===PODZOL||b===COARSE||b===MUD;
const fullSolid=b=>FULLC[b]===1&&b!==LEAVES&&b!==ICE&&b!==FROSTED&&b!==GLASS&&b!==STAINED&&b!==TGLASS&&b!==CGRATE&&b!==SLIMEB||b===SPAWNER||b===MUD; // can hold torches and the like
const holdsTorch=b=>FULLC[b]===1&&b!==LEAVES||b===MUD;
const fuelOf=id=>{const b=bs(id);if(IT[b])return IT[b].fuel||0;switch(b){case LOG:case PLANKS:case TABLE:case CHEST:case BARREL:case BOOKSHELF:case CHSHELF:case WSHELF:case LADDER:case FENCE:case GATE:case TRAPDOOR:case STAIRS_W:case NOTE:case COMPOSTER:case WOODB:case STRIPPED:case STRIPWOOD:case LECTERN:case JUKEBOX:case LOOM:case CARTO:case FLETCH:case SMITH:case DAYSENS:case WPLATE:return 15;case WBUTTON:return 5;case BAMBOO:return 2.5;case KELPB:return 200;case SLAB_P:return 7.5;case DOOR:case SIGN:case BANNER:return 10;case SAPLING:case WOOL:return 5;case CARPET:return 3.35;case MINERAL:return vr(id)===0?800:0;default:return 0}};
// ---------- mining rules ----------
const tierOf=(b,m)=>B[b].tierm?B[b].tierm(m):B[b].tier||0,hardOf=(b,m)=>B[b].hm?B[b].hm(m):B[b].h,resOf=(b,m)=>B[b].rm?B[b].rm(m):RESI[b];
const NEEDTOOL=(b,m)=>B[b].tier>0||B[b].tierm;
const canHarvest=(b,m,t)=>!NEEDTOOL(b,m)||!!(t&&(t.tool===B[b].tool&&t.tier>=tierOf(b,m)||b===COBWEB&&(t.tool==='shears'||t.tool==='sword')));
function toolSpeed(b,m,t){if(!t)return 1;
  if(t.tool==='shears')return b===LEAVES||b===COBWEB?15:b===WOOL?5:b===VINE?2:1;if(b===BAMBOO&&t.tool==='sword')return 1e4;
  if(t.tool==='sword')return b===COBWEB?15:b===LEAVES||b===PUMPKIN||b===MELON||b===JACKO||b===VINE||b===LILYPAD?1.5:1;
  if(t.tool==='hoe')return b===LEAVES||b===HAY||B[b].tool==='hoe'?t.speed:1;
  if(b===PUMPKIN||b===MELON||b===LILYPAD||B[b].tool===t.tool)return t.speed;return 1}
// share of the block broken per tick (1 = at once)
function breakRate(b,m,t,o={}){const h=hardOf(b,m);if(h<0||LIQ[b])return 0;if(h===0)return 1;
  let s=toolSpeed(b,m,t);if(s>1&&o.eff)s+=o.eff*o.eff+1;if(o.haste)s*=1+.2*o.haste;if(o.water)s/=5;if(o.air)s/=5;
  return s/h/(canHarvest(b,m,t)?30:100)}
const UNBREAK=b=>B[b]&&B[b].h<0;
