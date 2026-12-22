// ---------- Blocks and items ----------
// block ids 1-99 and 200-255; item ids 100-199 and 300-999; a variant (wood, colour, material) adds 1000 per step
const AIR=0,GRASS=1,DIRT=2,STONE=3,LOG=4,LEAVES=5,SAND=6,WATER=7,PLANKS=8,GLASS=9,BRICK=10,COBBLE=11,BEDROCK=12,TABLE=14,
  TORCH=15,FURNACE=16,FURNACE_ON=17,COAL_ORE=18,IRON_ORE=19,CLAY=20,GRAVEL=21,GOLD_ORE=22,DIAMOND_ORE=23,TALLGRASS=24,FLOWER_Y=25,FLOWER_R=26,
  CACTUS=27,SNOWGRASS=28,ICE=29,CHEST=30,BED=31,DOOR=32,LADDER=33,STONEBRICK=34,WOOL=35,FARMLAND=36,WHEAT=37,SAPLING=38,SLAB_S=39,SLAB_P=40,
  LAVA=41,OBSIDIAN=42,GRANITE=43,DIORITE=44,ANDESITE=45,DEEPSLATE=46,COBDEEP=47,MOSSY=48,SANDSTONE=49,TERRA_D=50,TERRACOTTA=51,CONCRETE=52,SNOWBLOCK=53,SNOWLAYER=54,PACKED_ICE=55,
  LAPIS_ORE=56,REDSTONE_ORE=57,EMERALD_ORE=58,COPPER_ORE=59,STAIRS_W=60,STAIRS_S=61,FENCE=62,GATE=63,TRAPDOOR=64,PANE=65,IRONBARS=66,WALL=67,CARPET=68,STAINED=69,
  SIGN=70,BOOKSHELF=71,LANTERN=72,CAMPFIRE=73,TNT=74,HAY=75,PUMPKIN=76,JACKO=77,MELON=78,PUMPKIN_STEM=79,MELON_STEM=80,CARROTS=81,POTATOES=82,BEETROOTS=83,SUGARCANE=84,
  MUSH_B=85,MUSH_R=86,DEADBUSH=87,FERN=88,FLOWERS=89,LILYPAD=90,VINE=91,COBWEB=92,GLOWSTONE=93,MINERAL=94,ENCHTABLE=95,ANVIL=96,BARREL=97,COMPOSTER=98,FIRE=99,
  REDWIRE=200,REDTORCH=201,REDTORCH_OFF=202,LEVER=203,BUTTON=204,PLATE=205,REPEATER=206,LAMP=207,LAMP_ON=208,PISTON=209,PISTON_HEAD=210,RAIL=211,BED2=212,STONEV=213,CAKE=214,
  SPAWNER=215,SMOKER=216,SMOKER_ON=217,DSLAB_S=218,DSLAB_P=219,IRONDOOR=220,PATH=221,NOTE=222,BLAST=224,BLAST_ON=225,MAGMA=226,RED_SAND=227,PODZOL=229,SEAGRASS=230,KELP=231,CAULDRON=232,GRAIL=233;
// directions: face index 0..5 = +x -x +y -y +z -z, facing index 0..3 = +x -x +z -z
const DIRS=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],F4=[[1,0],[-1,0],[0,1],[0,-1]],F2D=[0,1,4,5],D2F=[0,1,-1,-1,2,3],OPP=[1,0,3,2,5,4],CW4=[2,3,1,0],CCW4=[3,2,0,1],OP4=[1,0,3,2];
const FYAW=[-Math.PI/2,Math.PI/2,Math.PI,0]; // camera yaw that looks along each facing
const SMAT=[['smooth_stone','smooth_side','매끄러운 돌'],['stone','stone','돌'],['cobble','cobble','조약돌'],['stone_bricks','stone_bricks','돌 벽돌'],['bricks','bricks','벽돌'],['sandstone_top','sandstone','사암'],
  ['granite','granite','화강암'],['diorite','diorite','섬록암'],['andesite','andesite','안산암'],['cobdeep','cobdeep','심층암 조약돌'],['mossy_cobble','mossy_cobble','이끼 낀 조약돌']];
const WMAT=[['cobble','조약돌'],['mossy_cobble','이끼 낀 조약돌'],['stone_bricks','돌 벽돌'],['bricks','벽돌'],['sandstone','사암'],['granite','화강암'],['diorite','섬록암'],['andesite','안산암'],['cobdeep','심층암 조약돌']];
const SV=[['polished_granite','윤나는 화강암'],['polished_diorite','윤나는 섬록암'],['polished_andesite','윤나는 안산암'],['smooth_stone','매끄러운 돌'],['mossy_bricks','이끼 낀 돌 벽돌'],['cracked_bricks','금 간 돌 벽돌'],['chiseled_bricks','조각된 돌 벽돌'],['deep_bricks','심층암 벽돌'],['sandstone_cut','깎인 사암'],['sandstone_chis','조각된 사암']];
const FLW=[['orchid','파란 난초'],['allium','알리움'],['daisy','데이지'],['tulip_r','빨간 튤립'],['tulip_o','주황 튤립'],['tulip_w','하얀 튤립'],['tulip_p','분홍 튤립'],['cornflower','수레국화'],['lily','은방울꽃'],['azure','삼백초']];
const MINR=[['coal_block','석탄 블록',5,1],['iron_block','철 블록',5,2],['gold_block','금 블록',3,3],['diamond_block','다이아몬드 블록',5,3],['lapis_block','청금석 블록',3,2],['redstone_block','붉은돌 블록',5,1],['emerald_block','에메랄드 블록',5,3],['copper_block','구리 블록',3,2]];
const wn=s=>WOOD.map(w=>w.n+' '+s),cn=s=>DYES.map(d=>d.n+' '+s);
const B=[];
const def=(id,name,tex,o={})=>{B[id]={id,name,tex,h:0,...o}};
const SHV={tool:'shovel'},PK=t=>({tool:'pick',tier:t}),AX={tool:'axe',mat:'wood'};
def(GRASS,'잔디 블록',['grass_top','dirt','grass_side'],{h:.6,...SHV,mat:'grass',tint:1});def(DIRT,'흙','dirt',{h:.5,...SHV,mat:'gravel'});def(STONE,'돌','stone',{h:1.5,...PK(1),res:6});
def(LOG,'통나무',m=>{const w=WOOD[m&7]||WOOD[0],a=m>>3&3,t=w.k+'_top',s=w.k+'_side';return a===1?[t,t,s,s,s,s]:a===2?[s,s,s,s,t,t]:[t,t,s]},{h:2,...AX,vn:wn('통나무'),fl:[5,5]});
def(LEAVES,'나뭇잎',m=>(WOOD[m&7]||WOOD[0]).k+'_leaves',{h:.2,tool:'shears',mat:'grass',tr:1,op:1,vn:wn('잎'),fl:[30,60],kind:1});
def(SAND,'모래','sand',{h:.5,...SHV,mat:'sand',grav:1});def(RED_SAND,'붉은 모래','red_sand',{h:.5,...SHV,mat:'sand',grav:1});
def(WATER,'물','water',{h:100,sh:'fluid',liquid:1,op:1,rep:1,tint:3});def(LAVA,'용암','lava',{h:100,sh:'fluid',liquid:1,op:1,em:15,rep:1});
def(PLANKS,'나무 판자',m=>(WOOD[m&7]||WOOD[0]).k+'_planks',{h:2,...AX,res:3,vn:wn('판자'),fl:[5,20]});def(GLASS,'유리','glass',{h:.3,tr:1,op:0,mat:'glass'});
def(BRICK,'벽돌','bricks',{h:2,...PK(1),res:6});def(COBBLE,'조약돌','cobble',{h:2,...PK(1),res:6});def(BEDROCK,'기반암','bedrock',{h:-1,res:3.6e6});
def(TABLE,'제작대',['table_front','table_side','table_top','oak_planks','table_front','table_side'],{h:2.5,...AX});
def(TORCH,'횃불','torch',{sh:'torch',em:14,mat:'wood',frag:1,flat:1});
const fr=(front,side,top,bot)=>m=>{const f=[side,side,top,bot??top,side,side];if(m<6)f[m]=front;return f};
def(FURNACE,'화로',fr('furnace_front','furnace_side','furnace_top'),{h:3.5,...PK(1)});def(FURNACE_ON,'화로',fr('furnace_on','furnace_side','furnace_top'),{h:3.5,...PK(1),em:13});
def(SMOKER,'훈연기',fr('smoker_front','smoker_side','smoker_top'),{h:3.5,...PK(1)});def(SMOKER_ON,'훈연기',fr('smoker_on','smoker_side','smoker_top'),{h:3.5,...PK(1),em:13});
def(BLAST,'용광로',fr('blast_front','blast_side','blast_side'),{h:3.5,...PK(1)});def(BLAST_ON,'용광로',fr('blast_on','blast_side','blast_side'),{h:3.5,...PK(1),em:13});
const oreD=(id,name,k,t)=>def(id,name,m=>k+(m&1?'_deep':''),{h:3,...PK(t),hm:m=>m&1?4.5:3,res:3});
oreD(COAL_ORE,'석탄 광석','coal_ore',1);oreD(IRON_ORE,'철 광석','iron_ore',2);oreD(GOLD_ORE,'금 광석','gold_ore',3);oreD(DIAMOND_ORE,'다이아몬드 광석','diamond_ore',3);
oreD(LAPIS_ORE,'청금석 광석','lapis_ore',2);oreD(REDSTONE_ORE,'붉은돌 광석','redstone_ore',3);oreD(EMERALD_ORE,'에메랄드 광석','emerald_ore',3);oreD(COPPER_ORE,'구리 광석','copper_ore',2);
def(CLAY,'점토','clay',{h:.6,...SHV,mat:'gravel'});def(GRAVEL,'자갈','gravel',{h:.6,...SHV,mat:'gravel',grav:1});
const PLT={sh:'cross',mat:'grass',frag:1,flat:1,plant:1};
def(TALLGRASS,'풀','tallgrass',{...PLT,rep:1,tint:1,tool:'shears',fl:[60,100]});def(FERN,'고사리','fern',{...PLT,rep:1,tint:1,tool:'shears',fl:[60,100]});def(DEADBUSH,'마른 덤불','deadbush',{...PLT,rep:1,tool:'shears',fl:[60,100]});
def(FLOWER_Y,'민들레','flower_y',{...PLT,fl:[60,100]});def(FLOWER_R,'양귀비','flower_r',{...PLT,fl:[60,100]});def(FLOWERS,'꽃',m=>(FLW[m]||FLW[0])[0],{...PLT,fl:[60,100],vn:FLW.map(f=>f[1])});
def(MUSH_B,'갈색 버섯','mush_b',{...PLT,em:1});def(MUSH_R,'빨간 버섯','mush_r',PLT);def(SAPLING,'묘목',m=>(WOOD[m&7]||WOOD[0]).k+'_sapling',{...PLT,vn:wn('묘목')});
def(SUGARCANE,'사탕수수','cane',{...PLT,icon:'cane_item'});def(SEAGRASS,'해초','seagrass',{...PLT,wl:1,rep:1,op:1,tool:'shears'});def(KELP,'켈프','kelp',{...PLT,wl:1,op:1});
def(COBWEB,'거미줄','cobweb',{sh:'cross',h:4,tool:'sword',tier:1,op:1,mat:'cloth',flat:1,frag:1});
def(CACTUS,'선인장',['cactus_top','cactus_top','cactus_side'],{sh:'cactus',h:.4,mat:'cloth'});def(SNOWGRASS,'눈 덮인 잔디',['snow','dirt','snow_side'],{h:.6,...SHV,mat:'snow'});
def(SNOWBLOCK,'눈 블록','snow',{h:.2,...SHV,tier:1,mat:'snow'});def(SNOWLAYER,'눈','snow',{sh:'layer',h:.1,...SHV,tier:1,mat:'snow',rep:1,frag:1});
def(ICE,'얼음','ice',{h:.5,tool:'pick',tr:1,op:1,mat:'glass',kind:5});def(PACKED_ICE,'단단한 얼음','packed_ice',{h:.5,tool:'pick',mat:'glass'});
def(CHEST,'상자',['chest_top','chest_top','chest_side'],{sh:'chest',h:2.5,...AX});def(BARREL,'통',m=>{const f=Array(6).fill('barrel_side');f[m%6]='barrel_top';f[OPP[m%6]]='barrel_bottom';return f},{h:2.5,...AX});
def(BED,'간이 침대',['cot_top','oak_planks','cot_side'],{sh:'cot',h:.2,mat:'wood',flat:1,icon:'bed_item',tint:20});def(BED2,'침대','bed_top_head',{sh:'bed',h:.2,mat:'wood',flat:1,icon:'bed_item',vn:cn('침대')});
def(DOOR,'나무 문',m=>{const w=WOOD[m>>4&7]||WOOD[0];return w.k+(m&8?'_door_t':'_door_b')},{sh:'door',h:3,...AX,flat:1,vn:wn('문'),icon:v=>WOOD[v].k+'_door_i'});
def(IRONDOOR,'철 문',m=>m&8?'iron_door_t':'iron_door_b',{sh:'door',h:5,...PK(1),mat:'metal',flat:1,icon:'iron_door_i'});
def(LADDER,'사다리','ladder',{sh:'ladder',h:.4,...AX,flat:1});def(STONEBRICK,'돌 벽돌','stone_bricks',{h:1.5,...PK(1),res:6});
def(WOOL,'양털','wool',{h:.8,tool:'shears',mat:'cloth',vn:cn('양털'),fl:[30,60],dye:1});def(CARPET,'양탄자','wool',{sh:'layer',h:.1,mat:'cloth',vn:cn('양탄자'),fl:[60,20],dye:1});
def(FARMLAND,'경작지',m=>[(m&7)===7?'farm_wet':'farm_dry','dirt','dirt'],{sh:'low',h:.6,...SHV,mat:'gravel'});def(PATH,'흙길',['path_top','dirt','path_side'],{sh:'low',h:.65,...SHV,mat:'grass'});
def(PODZOL,'회백토',['podzol','dirt','podzol_side'],{h:.5,...SHV,mat:'gravel'});
const CR={sh:'crop',mat:'grass',frag:1,flat:1,plant:1};
def(WHEAT,'밀 작물',m=>'wheat'+Math.min(7,m),CR);def(CARROTS,'당근 작물',m=>'carrots'+[0,0,1,1,2,2,2,3][m&7],CR);def(POTATOES,'감자 작물',m=>'potatoes'+[0,0,1,1,2,2,2,3][m&7],CR);def(BEETROOTS,'비트 작물',m=>'beets'+Math.min(3,m),CR);
def(PUMPKIN_STEM,'호박 줄기',m=>m&8?'stem_bent':'stem'+((m&7)>>1),{...PLT,sh:'stem'});def(MELON_STEM,'수박 줄기',m=>m&8?'stem_bent':'stem'+((m&7)>>1),{...PLT,sh:'stem'});
def(SLAB_S,'돌 반 블록',m=>{const s=SMAT[m>>2]||SMAT[0];return[s[0],s[0],s[1]]},{sh:'slab',h:2,...PK(1),res:6,vn:SMAT.map(s=>s[2]+' 반 블록')});
def(SLAB_P,'나무 반 블록',m=>(WOOD[m>>2&7]||WOOD[0]).k+'_planks',{sh:'slab',h:2,...AX,res:3,vn:wn('반 블록'),fl:[5,20]});
def(DSLAB_S,'겹친 돌 반 블록',m=>{const s=SMAT[m>>2]||SMAT[0];return[s[0],s[0],s[1]]},{h:2,...PK(1),res:6});def(DSLAB_P,'겹친 나무 반 블록',m=>(WOOD[m>>2&7]||WOOD[0]).k+'_planks',{h:2,...AX,res:3,fl:[5,20]});
def(STAIRS_W,'나무 계단',m=>(WOOD[m>>3&7]||WOOD[0]).k+'_planks',{sh:'stairs',h:2,...AX,res:3,vn:wn('계단'),fl:[5,20]});
def(STAIRS_S,'돌 계단',m=>{const s=SMAT[m>>3]||SMAT[1];return[s[0],s[0],s[1]]},{sh:'stairs',h:2,...PK(1),res:6,vn:SMAT.map(s=>s[2]+' 계단')});
def(OBSIDIAN,'흑요석','obsidian',{h:50,...PK(4),res:1200});def(GRANITE,'화강암','granite',{h:1.5,...PK(1),res:6});def(DIORITE,'섬록암','diorite',{h:1.5,...PK(1),res:6});def(ANDESITE,'안산암','andesite',{h:1.5,...PK(1),res:6});
def(DEEPSLATE,'심층암',m=>m===1?['deepslate_top','deepslate_top','deepslate','deepslate','deepslate','deepslate']:m===2?['deepslate','deepslate','deepslate','deepslate','deepslate_top','deepslate_top']:['deepslate_top','deepslate_top','deepslate'],{h:3,...PK(1),res:6});
def(COBDEEP,'심층암 조약돌','cobdeep',{h:3.5,...PK(1),res:6});def(MOSSY,'이끼 낀 조약돌','mossy_cobble',{h:2,...PK(1),res:6});def(SANDSTONE,'사암',['sandstone_top','sandstone_top','sandstone'],{h:.8,...PK(1)});
def(TERRACOTTA,'테라코타','terracotta',{h:1.25,...PK(1),res:4.2});def(TERRA_D,'물들인 테라코타','terra_dyed',{h:1.25,...PK(1),res:4.2,vn:cn('테라코타'),dye:2});def(CONCRETE,'콘크리트','concrete',{h:1.8,...PK(1),vn:cn('콘크리트'),dye:1});
def(STONEV,'장식 돌',m=>m===8||m===9?['sandstone_top','sandstone_top',SV[m][0]]:(SV[m]||SV[0])[0],{h:1.5,...PK(1),res:6,vn:SV.map(s=>s[1])});
def(MINERAL,'광물 블록',m=>(MINR[m]||MINR[0])[0],{h:5,tool:'pick',tierm:m=>(MINR[m]||MINR[0])[3],hm:m=>(MINR[m]||MINR[0])[2],mat:'metal',res:6,vn:MINR.map(s=>s[1])});
def(FENCE,'울타리',m=>(WOOD[m]||WOOD[0]).k+'_planks',{sh:'fence',h:2,...AX,res:3,vn:wn('울타리'),fl:[5,20]});def(GATE,'울타리 문',m=>(WOOD[m>>3&7]||WOOD[0]).k+'_planks',{sh:'gate',h:2,...AX,res:3,vn:wn('울타리 문'),fl:[5,20]});
def(TRAPDOOR,'다락문',m=>(WOOD[m>>4&7]||WOOD[0]).k+'_trapdoor',{sh:'trap',h:3,...AX,vn:wn('다락문')});
def(PANE,'유리판','glass',{sh:'pane',h:.3,mat:'glass',icon:'glass',flat:1});def(IRONBARS,'철창','bars',{sh:'pane',h:5,...PK(1),mat:'metal',res:6,flat:1});
def(WALL,'담장',m=>(WMAT[m]||WMAT[0])[0],{sh:'wall',h:2,...PK(1),res:6,vn:WMAT.map(s=>s[1]+' 담장')});
def(STAINED,'색유리','stained',{h:.3,tr:1,op:0,mat:'glass',vn:cn('색유리'),dye:1,kind:9});
def(SIGN,'표지판',m=>(WOOD[m>>5]||WOOD[0]).k+'_planks',{sh:'sign',h:1,...AX,flat:1,icon:'sign_item',nc:1});
def(BOOKSHELF,'책장',['oak_planks','oak_planks','bookshelf'],{h:1.5,...AX,fl:[30,20]});def(LANTERN,'랜턴','lantern',{sh:'lantern',h:3.5,...PK(1),em:15,mat:'metal',flat:1,icon:'lantern_i'});
def(CAMPFIRE,'모닥불','campfire_log',{sh:'campfire',h:2,...AX,em:15,flat:1,icon:'campfire_i'});
def(TNT,'폭약통(TNT)',['tnt_top','tnt_bottom','tnt_side'],{h:0,mat:'grass',fl:[15,100]});def(HAY,'건초 더미',m=>m===1?['hay_top','hay_top','hay_side','hay_side','hay_side','hay_side']:m===2?['hay_side','hay_side','hay_side','hay_side','hay_top','hay_top']:['hay_top','hay_top','hay_side'],{h:.5,mat:'grass',fl:[60,20]});
def(PUMPKIN,'호박',m=>m?fr('jack','pumpkin_side','pumpkin_top')(m-1):['pumpkin_top','pumpkin_top','pumpkin_side'],{h:1,...AX,vn:['호박','조각된 호박']});def(JACKO,'호박등',m=>fr('jack_on','pumpkin_side','pumpkin_top')(m||4),{h:1,...AX,em:15});def(MELON,'수박',['melon_top','melon_top','melon_side'],{h:1,...AX});
def(LILYPAD,'연잎','lilypad',{sh:'lily',mat:'grass',flat:1,tint:2,frag:1});def(VINE,'덩굴','vine',{sh:'vine',h:.2,mat:'grass',flat:1,tint:2,tool:'shears',rep:1,frag:1,fl:[15,100]});
def(GLOWSTONE,'발광석','glowstone',{h:.3,mat:'glass',em:15});def(ENCHTABLE,'마법 부여대',['ench_top','obsidian','ench_side'],{sh:'h12',h:5,...PK(1),res:1200,em:7});
def(ANVIL,'모루','anvil',{sh:'anvil',h:5,...PK(1),res:1200,mat:'metal',grav:1});def(COMPOSTER,'퇴비통',['composter_top','composter_side','composter_side'],{sh:'composter',h:.6,...AX});def(CAULDRON,'가마솥',['cauldron_top','cauldron','cauldron'],{sh:'cauldron',h:2,...PK(1),mat:'metal'});
def(FIRE,'불','fire0',{sh:'fire',em:15,rep:1,flat:1,frag:1,mat:'cloth'});def(MAGMA,'마그마 블록','magma',{h:.5,...PK(1),em:3});
def(REDWIRE,'붉은돌 가루','wire_dot',{sh:'wire',flat:1,frag:1});def(REDTORCH,'붉은돌 횃불','redtorch',{sh:'torch',em:7,mat:'wood',frag:1,flat:1});def(REDTORCH_OFF,'붉은돌 횃불','redtorch_off',{sh:'torch',mat:'wood',frag:1,flat:1});
def(LEVER,'레버','lever',{sh:'lever',h:.5,flat:1,frag:1,icon:'lever_i'});def(BUTTON,'버튼','stone',{sh:'button',h:.5,frag:1});def(PLATE,'압력판','stone',{sh:'plate',h:.5,...PK(1),frag:1});
def(REPEATER,'중계기',m=>m&16?'repeater1':'repeater0',{sh:'repeater',flat:1,frag:1,icon:'repeater_i'});def(LAMP,'붉은돌 램프','lamp_off',{h:.3,mat:'glass'});def(LAMP_ON,'붉은돌 램프','lamp_on',{h:.3,mat:'glass',em:15});
const pst=m=>{const d=m&7,f=Array(6).fill('piston_side');f[d]=m&8?'piston_inner':m&16?'piston_sticky':'piston_top';f[OPP[d]]='piston_bottom';return f};
def(PISTON,'피스톤',pst,{sh:'piston',h:1.5,tool:'pick',vn:['피스톤','끈끈이 피스톤']});def(PISTON_HEAD,'피스톤 머리',m=>m&16?'piston_sticky':'piston_top',{sh:'phead',h:1.5,tool:'pick'});
def(RAIL,'레일','rail',{sh:'rail',h:.7,tool:'pick',mat:'metal',flat:1,frag:1});def(GRAIL,'전동 레일','grail',{sh:'rail',h:.7,tool:'pick',mat:'metal',flat:1,frag:1});def(NOTE,'소리 블록','note',{h:.8,...AX});
def(CAKE,'케이크',['cake_top','cake_side','cake_side'],{sh:'cake',h:.5,mat:'cloth',flat:1,icon:'cake_item'});def(SPAWNER,'몬스터 생성기','spawner',{h:5,...PK(1),tr:1,op:1,mat:'metal',kind:0});

const STICK=100,WPICK=101,SPICK=102,WAXE=103,SAXE=104,WSHOV=105,SSHOV=106,IPICK=107,IAXE=108,ISHOV=109,WSWORD=110,SSWORD=111,ISWORD=112,
  COAL=113,IRON=114,CLAYBALL=115,BRICKI=116,RAWMEAT=117,COOKED=118,APPLE=119,ROTTEN=120,DPICK=121,DAXE=122,DSHOV=123,DSWORD=124,WHOE=125,SHOE=126,IHOE=127,DHOE=128,DIAMOND=129,GOLD=130,FLINT=131,BUCKET=132,WBUCKET=133,SHEARS=134,
  SEEDS=135,WHEATI=136,BREAD=137,BEEF=138,STEAK=139,MUTTON=140,CMUTTON=141,CHICK=142,CCHICK=143,LEATHER=144,FEATHER=145,STRING=146,BONE=147,BONEMEAL=148,BOW=149,ARROW=150,GAPPLE=151,ARMOR0=152,
  GPICK=164,GAXE=165,GSHOV=166,GSWORD=167,GHOE=168,GARMOR0=169,LAPIS=173,REDSTONE=174,EMERALD=175,COPPER=176,RAWIRON=177,RAWGOLD=178,RAWCOPPER=179,CHARCOAL=180,NUGI=181,NUGG=182,PAPER=183,BOOK=184,SUGAR=185,EGG=186,MILK=187,LBUCKET=188,FLINTSTEEL=189,
  GUNPOWDER=190,SLIMEBALL=191,CARROT=192,POTATO=193,BAKEDPOTATO=194,BEETROOT=195,BEETSEEDS=196,BEETSOUP=197,GCARROT=198,BADPOTATO=199,
  BOWL=300,MSTEW=301,MELONS=302,MELONSEEDS=303,PUMPSEEDS=304,PIE=305,COOKIE=306,GLOWDUST=307,DYE=309,SHIELD=310,ROD=311,COD=312,CCOD=313,SALMON=314,CSALMON=315,SPIDEREYE=316,RABBIT=317,CRABBIT=318,HIDE=319,
  SNOWBALL=321,BOAT=322,MINECART=323,COMPASS=326,CLOCK=327,EBOOK=329,SPAWNEGG=330,PUFFER=332,TROPICAL=333;
const IT={},reg=(id,name,tile,o={})=>{IT[id]={id,name,tile,...o}};
reg(STICK,'막대기','stick',{fuel:5});
// tool tiers: 1 wood and gold, 2 stone, 3 iron, 4 diamond; damage and swing speed follow the usual tables
const TDMG={pick:[2,2,3,4,5],axe:[7,7,9,9,9],shovel:[2.5,2.5,3.5,4.5,5.5],hoe:[1,1,1,1,1],sword:[4,4,5,6,7]},TSPD={pick:[1.2,1.2,1.2,1.2,1.2],axe:[.8,1,.8,.9,1],shovel:[1,1,1,1,1],hoe:[1,1,2,3,4],sword:[1.6,1.6,1.6,1.6,1.6]};
[['나무','wood',WPICK,WAXE,WSHOV,WSWORD,WHOE,59,1,2,15],['금','gold',GPICK,GAXE,GSHOV,GSWORD,GHOE,32,1,12,22],['돌','stone',SPICK,SAXE,SSHOV,SSWORD,SHOE,131,2,4,5],['철','iron',IPICK,IAXE,ISHOV,ISWORD,IHOE,250,3,6,14],['다이아몬드','diamond',DPICK,DAXE,DSHOV,DSWORD,DHOE,1561,4,8,10]]
 .forEach(([nm,k,pk,ax,sv,sw,ho,dur,tier,speed,ench],i)=>{const f=k==='wood'?10:0;for(const[id,t,n]of[[pk,'pick','곡괭이'],[ax,'axe','도끼'],[sv,'shovel','삽'],[ho,'hoe','괭이'],[sw,'sword','검']])
  reg(id,nm+' '+n,k+'_'+t,{tool:t,tier,speed:t==='sword'?1.5:speed,dur,dmg:TDMG[t][i],aspd:TSPD[t][i],fuel:f,mt:k,ench})});
reg(COAL,'석탄','coal',{fuel:80});reg(CHARCOAL,'숯','charcoal',{fuel:80});reg(IRON,'철 주괴','iron_ingot');reg(GOLD,'금 주괴','gold_ingot');reg(COPPER,'구리 주괴','copper_ingot');reg(CLAYBALL,'점토 덩이','clay_ball');reg(BRICKI,'벽돌 조각','brick');
reg(RAWIRON,'철 원석','raw_iron');reg(RAWGOLD,'금 원석','raw_gold');reg(RAWCOPPER,'구리 원석','raw_copper');reg(NUGI,'철 조각','nugget_iron');reg(NUGG,'금 조각','nugget_gold');
reg(DIAMOND,'다이아몬드','diamond');reg(EMERALD,'에메랄드','emerald');reg(LAPIS,'청금석','lapis');reg(REDSTONE,'붉은돌 가루','redstone');reg(FLINT,'부싯돌','flint');reg(GUNPOWDER,'화약','gunpowder');reg(GLOWDUST,'발광석 가루','glow_dust');reg(SLIMEBALL,'슬라임 덩어리','slimeball');
reg(BUCKET,'양동이','bucket',{stack:16});reg(WBUCKET,'물 양동이','water_bucket',{stack:1});reg(LBUCKET,'용암 양동이','lava_bucket',{stack:1,fuel:1000});reg(MILK,'우유 양동이','milk_bucket',{stack:1,drink:1});
reg(SHEARS,'가위','shears',{tool:'shears',tier:1,speed:5,dur:238,dmg:1,aspd:4});reg(FLINTSTEEL,'부싯돌과 부시','flintsteel',{tool:'flint',tier:0,speed:1,dur:64,dmg:1,aspd:4});
reg(SEEDS,'밀 씨앗','wheat_seeds');reg(MELONSEEDS,'수박 씨앗','melon_seeds');reg(PUMPSEEDS,'호박 씨앗','pumpkin_seeds');reg(BEETSEEDS,'비트 씨앗','beet_seeds');reg(WHEATI,'밀','wheat');
const FD=(food,sat,o)=>({food,sat,...o});
reg(BREAD,'빵','bread',FD(5,6));reg(RAWMEAT,'익히지 않은 돼지고기','pork',FD(3,1.8));reg(COOKED,'익힌 돼지고기','cooked_pork',FD(8,12.8));reg(BEEF,'익히지 않은 소고기','beef',FD(3,1.8));reg(STEAK,'스테이크','steak',FD(8,12.8));
reg(MUTTON,'익히지 않은 양고기','mutton',FD(2,1.2));reg(CMUTTON,'익힌 양고기','cooked_mutton',FD(6,9.6));reg(CHICK,'익히지 않은 닭고기','chicken',FD(2,1.2,{bad:['hunger',30,.3]}));reg(CCHICK,'익힌 닭고기','cooked_chicken',FD(6,7.2));
reg(RABBIT,'익히지 않은 토끼고기','rabbit',FD(3,1.8));reg(CRABBIT,'익힌 토끼고기','cooked_rabbit',FD(5,6));reg(COD,'생대구','cod',FD(2,.4));reg(CCOD,'익힌 대구','cooked_cod',FD(5,6));reg(SALMON,'생연어','salmon',FD(2,.4));reg(CSALMON,'익힌 연어','cooked_salmon',FD(6,9.6));
reg(PUFFER,'복어','puffer',FD(1,.2,{bad:['poison',60,1],bad2:['hunger',15,1]}));reg(TROPICAL,'열대어','tropical',FD(1,.2));
reg(APPLE,'사과','apple',FD(4,2.4));reg(GAPPLE,'황금 사과','gold_apple',FD(4,9.6,{always:1,good:[['regen',5,1],['absorb',120,0]]}));reg(ROTTEN,'썩은 살점','rotten',FD(4,.8,{bad:['hunger',30,.8]}));reg(SPIDEREYE,'거미 눈','spider_eye',FD(2,3.2,{bad:['poison',5,1]}));
reg(CARROT,'당근','carrot',FD(3,3.6));reg(GCARROT,'황금 당근','gold_carrot',FD(6,14.4));reg(POTATO,'감자','potato',FD(1,.6));reg(BAKEDPOTATO,'구운 감자','baked_potato',FD(5,6));reg(BADPOTATO,'독이 있는 감자','bad_potato',FD(2,1.2,{bad:['poison',5,.6]}));
reg(BEETROOT,'비트','beetroot',FD(1,1.2));reg(BEETSOUP,'비트 수프','beet_soup',FD(6,7.2,{stack:1,left:BOWL}));reg(MSTEW,'버섯 스튜','mushroom_stew',FD(6,7.2,{stack:1,left:BOWL}));reg(BOWL,'그릇','bowl',{fuel:5});
reg(MELONS,'수박 조각','melon_slice',FD(2,1.2));reg(PIE,'호박 파이','pie',FD(8,4.8));reg(COOKIE,'쿠키','cookie',FD(2,.4));
reg(LEATHER,'가죽','leather');reg(HIDE,'토끼 가죽','hide');reg(FEATHER,'깃털','feather');reg(STRING,'실','string');reg(BONE,'뼈','bone');reg(BONEMEAL,'뼛가루','bone_meal');reg(PAPER,'종이','paper');reg(BOOK,'책','book');reg(SUGAR,'설탕','sugar');
reg(EGG,'달걀','egg',{stack:16,throw:1});reg(SNOWBALL,'눈덩이','snowball',{stack:16,throw:1});
reg(BOW,'활','bow0',{tool:'bow',tier:0,speed:1,dur:384,dmg:1,aspd:4,fuel:15,ench:1});reg(ARROW,'화살','arrow');reg(ROD,'낚싯대','rod0',{tool:'rod',tier:0,speed:1,dur:64,dmg:1,aspd:4,fuel:15,ench:1});
reg(SHIELD,'방패','shield',{tool:'shield',tier:0,speed:1,dur:336,dmg:1,aspd:4,fuel:15});reg(DYE,'염료','dye',{vn:DYES.map(d=>d.n+' 염료')});
reg(BOAT,'보트','boat',{stack:1,fuel:60});reg(MINECART,'광차','minecart',{stack:1});reg(COMPASS,'나침반','compass');reg(CLOCK,'시계','clock');reg(EBOOK,'마법이 부여된 책','ench_book',{stack:1});reg(SPAWNEGG,'소환 알','spawn_egg');
const ARP={leather:[[1,3,2,1],[55,80,75,65],0,15],iron:[[2,6,5,2],[165,240,225,195],0,9],diamond:[[3,8,6,3],[363,528,495,429],2,10],gold:[[2,5,3,1],[77,112,105,91],0,25]},ARN=['투구','흉갑','레깅스','부츠'],ART=['helmet','chest','legs','boots'];
[['가죽','leather',ARMOR0],['철','iron',ARMOR0+4],['다이아몬드','diamond',ARMOR0+8],['금','gold',GARMOR0]].forEach(([n,k,a])=>ARN.forEach((p,j)=>reg(a+j,(k==='leather'?['가죽 모자','가죽 조끼','가죽 바지','가죽 장화'][j]:n+' '+p),k+'_'+ART[j],{armor:j,pts:ARP[k][0][j],dur:ARP[k][1][j],tough:ARP[k][2],mt:k,ench:ARP[k][3]})));

const isBlk=id=>{id%=1000;return id>0&&(id<100||id>=200&&id<256)},vr=id=>id/1000|0,bs=id=>id%1000;
const info=id=>isBlk(id)?B[id%1000]:IT[id%1000];
function nameOf(id){const d=info(id);return d?d.vn&&d.vn[vr(id)]||d.name:'?'}
function maxStack(id){const b=bs(id),d=IT[b];if(d)return d.stack||(d.tool||d.armor!==undefined?1:64);return b===BED||b===BED2||b===CAKE?1:b===SIGN?16:64}
const isTool=id=>{const d=IT[id];return d&&d.tool?d:null};
// ---------- lookup tables for the engine ----------
const u8=(f=0)=>new Uint8Array(256).fill(f);
const OPQ=u8(),SOLID=u8(),FULLC=u8(),OPA=u8(),EMIT=u8(),SHP=u8(),REPL=u8(),FRAG=u8(),GRAV=u8(),PLANT=u8(),LIQ=u8(),KIND=u8(),TRC=u8(),WLOG=u8(),FLAM=u8(),FBURN=u8(),RTICK=u8();
const MAT=new Array(256).fill('stone'),HARDN=new Float32Array(256),RESI=new Float32Array(256);
const NOCOL=new Set(['cross','crop','fluid','torch','stem','sign','wire','lever','button','plate','rail','fire','vine']);
for(let i=1;i<256;i++){const b=B[i];if(!b)continue;const s=b.sh;
  SHP[i]=!s?0:s==='cross'?1:s==='crop'?2:s==='fluid'?3:4;OPQ[i]=!s&&!b.tr?1:0;TRC[i]=!s&&b.tr?1:0;SOLID[i]=s&&NOCOL.has(s)?0:1;FULLC[i]=!s?1:0;
  OPA[i]=b.op??(OPQ[i]?15:0);EMIT[i]=b.em||0;REPL[i]=b.rep?1:0;FRAG[i]=b.frag?1:0;GRAV[i]=b.grav?1:0;PLANT[i]=b.plant?1:0;LIQ[i]=b.liquid?1:0;WLOG[i]=b.wl||i===WATER?1:0;
  KIND[i]=b.kind||0;MAT[i]=b.mat||'stone';HARDN[i]=b.h;RESI[i]=b.res??b.h;if(b.fl){FLAM[i]=b.fl[0];FBURN[i]=b.fl[1]}}
REPL[AIR]=1;KIND[WATER]=2;KIND[LAVA]=7;OPA[FARMLAND]=OPA[PATH]=15;
for(const b of[GRASS,SAPLING,WHEAT,CARROTS,POTATOES,BEETROOTS,PUMPKIN_STEM,MELON_STEM,CACTUS,SUGARCANE,LEAVES,FARMLAND,ICE,SNOWLAYER,FIRE,LAVA,VINE,MUSH_B,MUSH_R,KELP])RTICK[b]=1;
// which face shows which tile, and its colour, for every block state
const FT=new Uint16Array(65536*6),TI=new Uint8Array(65536),FROT=new Uint8Array(65536);
// tint list: 0 none, 1 grass, 2 leaves, 3 water, 4 spruce, 5 birch, 6..21 dyes, 22..37 wire power, 38..45 stem age
const EGGC=[[240,160,160],[96,70,54],[236,232,222],[226,226,226],[176,140,96],[216,208,200],[58,92,140],[74,140,92],[206,206,196],[74,62,58],[196,72,60],[120,176,224]]; // spawn eggs, one per creature
const TCOL=[[255,255,255],[255,255,255],[255,255,255],[255,255,255],[108,152,100],[150,186,96],...DYES.map(d=>d.c.map(v=>Math.min(255,v*1.08))),...Array.from({length:16},(_,i)=>[90+i*11,i>10?(i-10)*10:0,i>13?12:0]),...Array.from({length:8},(_,i)=>[90+i*14,170-i*4,60]),...EGGC];
const tex6=t=>typeof t==='string'?Array(6).fill(T[t]):(t.length===3?[t[2],t[2],t[0],t[1],t[2],t[2]]:t).map(n=>T[n]);
for(let i=1;i<256;i++){const b=B[i];if(!b)continue;for(let m=0;m<256;m++){const k=i<<8|m;
  if(m&&typeof b.tex!=='function')for(let f=0;f<6;f++)FT[k*6+f]=FT[(i<<8)*6+f];else{const t=tex6(typeof b.tex==='function'?b.tex(m):b.tex);for(let f=0;f<6;f++)FT[k*6+f]=t[f]}
  let c=b.tint||0;if(i===LEAVES){const w=m&7;c=w===1?5:w===2?4:w===3?0:2}else if(b.dye)c=6+(m&15);else if(i===REDWIRE)c=22+(m&15);else if(i===PUMPKIN_STEM||i===MELON_STEM)c=0;else if(i===BED2)c=6+(m>>3&15);TI[k]=c;
  if(i===LOG){const a=m>>3&3;FROT[k]=a===1?0b111100:a===2?0b000011:0}else if(i===HAY||i===DEEPSLATE)FROT[k]=m===1?0b111100:m===2?0b000011:0;
  else if(i===PISTON){const d=m&7;FROT[k]=d<2?0b111100:d>3?0b000011:0}else if(i===BARREL){const d=m%6;FROT[k]=d<2?0b111100:d>3?0b000011:0}}}
for(const n in T)if(T[n]===undefined)throw Error('tile '+n);
const tileOf=id=>{const d=info(id),v=vr(id);if(!d)return 0;if(IT[bs(id)])return T[d.tile];return T[typeof d.icon==='function'?d.icon(v):d.icon]??FT[(bs(id)<<8|itemMeta(id))*6+4]};
// block state used to picture an item, and the tint of an item
function itemMeta(id){const b=bs(id),v=vr(id);switch(b){case SLAB_S:case SLAB_P:return v<<2;case STAIRS_W:case STAIRS_S:return v<<3|1;case GATE:return v<<3|2;case TRAPDOOR:return v<<4;case DOOR:return v<<4;case BED2:return v<<3;case PISTON:return 2|(v?16:0);case PUMPKIN:return v?5:0;case JACKO:return 4;
  case FURNACE:case CHEST:case SMOKER:case BLAST:return 4;case BARREL:return 2;case LEVER:return 2;case BUTTON:return 4;case SNOWLAYER:return 0;case REDWIRE:return 15;default:return v}}
const tintOf=id=>{const b=bs(id),v=vr(id);if(b===DYE)return 6+v;if(b===SPAWNEGG)return 46+v;if(isBlk(id))return TI[b<<8|itemMeta(id)];return 0};
const PLANTSOIL=b=>b===GRASS||b===DIRT||b===FARMLAND||b===SNOWGRASS||b===PODZOL;
const fullSolid=b=>FULLC[b]===1&&b!==LEAVES&&b!==ICE&&b!==GLASS&&b!==STAINED||b===SPAWNER; // can hold torches and the like
const holdsTorch=b=>FULLC[b]===1&&b!==LEAVES&&b!==ICE;
const fuelOf=id=>{const b=bs(id);if(IT[b])return IT[b].fuel||0;switch(b){case LOG:case PLANKS:case TABLE:case CHEST:case BARREL:case BOOKSHELF:case LADDER:case FENCE:case GATE:case TRAPDOOR:case STAIRS_W:case NOTE:case COMPOSTER:return 15;case SLAB_P:return 7.5;case DOOR:case SIGN:return 10;case SAPLING:case WOOL:return 5;case CARPET:return 3.35;case MINERAL:return vr(id)===0?800:0;default:return 0}};
// ---------- mining rules ----------
const tierOf=(b,m)=>B[b].tierm?B[b].tierm(m):B[b].tier||0,hardOf=(b,m)=>B[b].hm?B[b].hm(m):B[b].h;
const NEEDTOOL=(b,m)=>B[b].tier>0||B[b].tierm;
const canHarvest=(b,m,t)=>!NEEDTOOL(b,m)||!!(t&&(t.tool===B[b].tool&&t.tier>=tierOf(b,m)||b===COBWEB&&(t.tool==='shears'||t.tool==='sword')));
function toolSpeed(b,m,t){if(!t)return 1;
  if(t.tool==='shears')return b===LEAVES||b===COBWEB?15:b===WOOL?5:b===VINE?2:1;
  if(t.tool==='sword')return b===COBWEB?15:b===LEAVES||b===PUMPKIN||b===MELON||b===JACKO||b===VINE||b===LILYPAD?1.5:1;
  if(t.tool==='hoe')return b===LEAVES||b===HAY?t.speed:1;
  if(b===PUMPKIN||b===MELON||b===LILYPAD||B[b].tool===t.tool)return t.speed;return 1}
// share of the block broken per tick (1 = at once)
function breakRate(b,m,t,o={}){const h=hardOf(b,m);if(h<0||LIQ[b])return 0;if(h===0)return 1;
  let s=toolSpeed(b,m,t);if(s>1&&o.eff)s+=o.eff*o.eff+1;if(o.haste)s*=1+.2*o.haste;if(o.water)s/=5;if(o.air)s/=5;
  return s/h/(canHarvest(b,m,t)?30:100)}
const UNBREAK=b=>B[b]&&B[b].h<0;
