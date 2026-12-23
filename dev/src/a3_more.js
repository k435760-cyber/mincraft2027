// ---------- More blocks ----------
// im: item variant -> block state, iv: block state -> item variant, emm: light by state, ti: tint by state, axm: axis by state, stack: how many fit in one slot
const WOODB=13,STRIPPED=223,STRIPWOOD=228,COPPERB=234,CSTAIRS=235,CSLAB=236,DCSLAB=237,SPANE=238,CPOWDER=239,GLAZED=240,CHAIN=241,POT=242,CANDLE=243,FRAME=244,SLIMEB=245,BLUEICE=246,BONEB=247,KELPB=248,RAWB=249,
  ITRAP=250,WBUTTON=251,WPLATE=252,GPLATE=253,HOPPER=254,DISPENSER=255,DROPPER=256,COMPARATOR=257,OBSERVER=258,DAYSENS=259,TARGET=260,DRAIL=261,ARAIL=262,HOOK=263,TRIPW=264,CGRATE=265,QUARTZ_ORE=266,QUARTZB=267,DPLANT=268,BERRY=269,COCOA=270,
  BAMBOO=271,LECTERN=272,JUKEBOX=273,GRINDSTONE=274,CUTTER=275,LOOM=276,CARTO=277,FLETCH=278,SMITH=279,BREWER=280,BELL=281,CDOOR=282,CTRAP=283,COARSE=284,MUD=285,SPONGE=286,CROD=287,HIVE=288,CBULB=289,AMETHYST=290,AMCLUST=291,TGLASS=292,FROSTED=293;
const INK=308,COCOAB=320,QUARTZ=324,BOTTLE=325,NAMETAG=328,SADDLE=331,POTION=512,SPLASH=513,LEAD=514,BERRIES=515,DKELP=516,RSTEW=517,GMELON=518,DISC=519,CCART=520,FCART=521,TCART=522,HCART=523,HONEYC=525,HONEYB=526,FSEYE=527,SHARD=531,SPYGLASS=532,
  EMAP=534,MAP=535,ROCKET=536,HARMOR=540,CPICK=552,CAXE=553,CSHOV=554,CSWORD=555,CHOE=556,CARMOR0=557,RFOOT=561,CARROD=562,NUGC=565,CBOAT=566;
const axisT=(top,side)=>(m,a)=>a===1?[top,top,side,side,side,side]:a===2?[side,side,side,side,top,top]:[top,top,side],wood_=v=>(WOOD[v]||WOOD[0]).k;
def(WOODB,'껍질 블록',m=>wood_(m&7)+'_side',{h:2,...AX,vn:WOOD.map(w=>w.n+' 껍질 블록'),fl:[5,5],iv:m=>m&7,axm:m=>m>>3&3});
def(STRIPPED,'껍질 벗긴 통나무',m=>axisT(wood_(m&7)+'_stript',wood_(m&7)+'_strip')(m,m>>3&3),{h:2,...AX,vn:WOOD.map(w=>'껍질 벗긴 '+w.n+' 통나무'),fl:[5,5],iv:m=>m&7,axm:m=>m>>3&3});
def(STRIPWOOD,'껍질 벗긴 나무 블록',m=>wood_(m&7)+'_strip',{h:2,...AX,vn:WOOD.map(w=>'껍질 벗긴 '+w.n+' 블록'),fl:[5,5],iv:m=>m&7,axm:m=>m>>3&3});
// copper: 0..3 how green it is, 4 waxed
const CST=['','노출된 ','풍화된 ','산화된 '],copN=(v,s)=>(v&4?'밀랍 바른 ':'')+CST[v&3]+s,c8=s=>[0,1,2,3,4,5,6,7].map(v=>copN(v,s)),CPR={h:3,...PK(2),mat:'metal',res:6};
def(COPPERB,'구리 블록',m=>'cop'+(m&3)+['','_cut','_chis'][m>>3&3],{...CPR,vn:[...c8('구리 블록'),...c8('깎인 구리'),...c8('조각된 구리')],iv:m=>m&31});
def(CSTAIRS,'깎인 구리 계단',m=>'cop'+(m>>3&3)+'_cut',{...CPR,sh:'stairs',vn:c8('깎인 구리 계단'),im:v=>v<<3|1,iv:m=>m>>3&7});def(CSLAB,'깎인 구리 반 블록',m=>'cop'+(m>>2&3)+'_cut',{...CPR,sh:'slab',vn:c8('깎인 구리 반 블록'),im:v=>v<<2,iv:m=>m>>2&7});def(DCSLAB,'겹친 구리 반 블록',m=>'cop'+(m>>2&3)+'_cut',CPR);
def(CGRATE,'구리 격자',m=>'cop'+(m&3)+'_grate',{...CPR,tr:1,op:0,vn:c8('구리 격자'),iv:m=>m&7});def(CBULB,'구리 전구',m=>'cop'+(m&3)+'_bulb'+(m&8?'_on':''),{...CPR,vn:c8('구리 전구'),iv:m=>m&7,emm:m=>m&8?[15,12,8,4][m&3]:0});
def(CDOOR,'구리 문',m=>'cop'+(m>>4&3)+(m&8?'_door_t':'_door_b'),{h:3,res:6,tool:'pick',mat:'metal',sh:'door',flat:1,vn:c8('구리 문'),icon:v=>'cop'+(v&3)+'_door_i',im:v=>v<<4,iv:m=>m>>4&7});def(CTRAP,'구리 다락문',m=>'cop'+(m>>4&3)+'_trapdoor',{...CPR,sh:'trap',vn:c8('구리 다락문'),im:v=>v<<4,iv:m=>m>>4&7});
def(CROD,'피뢰침',m=>m&8?'rod_on':'rod_c',{...CPR,sh:'rod',im:()=>2});def(RAWB,'원석 블록',m=>['rawb_iron','rawb_gold','rawb_copper'][m]||'rawb_iron',{h:5,...PK(2),res:6,vn:['철 원석 블록','금 원석 블록','구리 원석 블록'],iv:m=>m});
def(ITRAP,'철 다락문','iron_trapdoor',{sh:'trap',h:5,...PK(1),mat:'metal'});def(CHAIN,'사슬','chain',{sh:'chain',h:5,...PK(1),res:6,mat:'metal',flat:1,icon:'chain_i'});
// glass, colours, cloth
def(SPANE,'색유리판','stained',{sh:'pane',h:.3,mat:'glass',icon:'stained',flat:1,dye:1,vn:cn('색유리판'),iv:m=>m&15,kind:9});def(CPOWDER,'콘크리트 가루','conc_powder',{h:.5,...SHV,mat:'sand',grav:1,dye:1,vn:cn('콘크리트 가루'),iv:m=>m&15});
def(GLAZED,'유약 바른 테라코타',m=>'glaze'+(m&15),{h:1.4,...PK(1),vn:cn('유약 바른 테라코타'),iv:m=>m&15,rot:m=>{const r=[1,3,2,0][m>>4&3];return r|r<<2|r<<4|r<<6|r<<8|r<<10}});
def(TGLASS,'어두운 유리','tinted_glass',{h:.3,tr:1,op:15,mat:'glass',kind:9});def(SLIMEB,'슬라임 블록','slimeb',{sh:'slimeb',h:0,mat:'cloth',op:1,kind:9});def(BLUEICE,'푸른 얼음','blue_ice',{h:2.8,tool:'pick',mat:'glass'});
def(CANDLE,'양초',m=>m>>3?'wax':'wax_plain',{sh:'candle',h:.1,mat:'cloth',flat:1,vn:['양초',...cn('양초')],icon:v=>v?'candle_i':'candle_pi',im:v=>v<<3,iv:m=>m>>3,ti:m=>m>>3?5+(m>>3):0,emm:m=>m&4?((m&3)+1)*3:0});
// ground
def(COARSE,'거친 흙','coarse_dirt',{h:.5,...SHV,mat:'gravel'});def(MUD,'진흙','mud',{sh:'mud',h:.5,...SHV,mat:'gravel'});def(BONEB,'뼈 블록',m=>axisT('bone_top','bone_side')(m,m&3),{h:2,...PK(1),axm:m=>m&3});def(KELPB,'말린 켈프 블록',['kelpb_top','kelpb_top','kelpb_side'],{h:.5,res:2.5,tool:'hoe',mat:'grass',fl:[30,60]});
def(SPONGE,'스펀지',m=>m?'sponge_wet':'sponge',{h:.6,tool:'hoe',mat:'grass',vn:['스펀지','젖은 스펀지'],iv:m=>m&1});
oreD(QUARTZ_ORE,'석영 광석','quartz_ore',1);def(QUARTZB,'석영 블록',m=>{const k=m&7;return k===2?axisT('quartz_ptop','quartz_pillar')(m,m>>3&3):[['quartz_top','quartz_top','quartz_side'],['quartz_top','quartz_top','quartz_chis'],0,'quartz_top','quartz_bricks'][k]||'quartz_top'},{h:.8,...PK(1),hm:m=>(m&7)===3?2:.8,rm:m=>(m&7)===3?6:.8,vn:['석영 블록','조각된 석영 블록','석영 기둥','매끄러운 석영','석영 벽돌'],iv:m=>m&7,axm:m=>(m&7)===2?m>>3&3:0});
def(AMETHYST,'자수정 블록','ameth',{h:1.5,...PK(1),mat:'glass',vn:['자수정 블록','싹트는 자수정'],iv:m=>m&1});def(AMCLUST,'자수정 결정',m=>'ameth'+(m>>3&3),{sh:'cluster',h:1.5,...PK(1),tool:'pick',tier:0,mat:'glass',flat:1,vn:['작은 자수정 싹','자수정 싹','큰 자수정 싹','자수정 결정'],icon:v=>'ameth'+v,im:v=>v<<3|2,iv:m=>m>>3&3,emm:m=>[1,2,4,5][m>>3&3]});
// plants
const DPN=[['dgrass','키 큰 풀'],['dfern','큰 고사리'],['sunf','해바라기'],['lilac','라일락'],['roseb','장미 덤불'],['peony','모란']];
def(DPLANT,'키 큰 식물',m=>(DPN[m&7]||DPN[0])[0]+(m&8?'_t':'_b'),{...PLT,fl:[60,100],vn:DPN.map(d=>d[1]),icon:v=>(DPN[v]||DPN[v=0])&&v===2?'sunf_i':v<2?DPN[v][0]+'_t':DPN[v][0]+'_i',iv:m=>m&7,ti:m=>(m&7)<2?1:0});
def(FROSTED,'서리 얼음',m=>'frost'+(m&3),{h:.5,tool:'pick',tr:1,op:1,mat:'glass',kind:5});def(BERRY,'달콤한 열매 덤불',m=>'berry'+(m&3),{...PLT,fl:[60,100]});def(COCOA,'코코아',m=>'cocoa'+Math.min(2,m>>2&3),{sh:'cocoa',h:.2,res:3,tool:'axe',mat:'wood'});def(BAMBOO,'대나무','bamboo',{sh:'bamboo',h:1,tool:'axe',mat:'wood',flat:1,icon:'bamboo_i',fl:[60,60]});
// pots hold one of these
const POTP=[0,FLOWER_Y,FLOWER_R,...FLW.map((_,i)=>FLOWERS+1000*i),...WOOD.map((_,i)=>SAPLING+1000*i),MUSH_B,MUSH_R,FERN,DEADBUSH,CACTUS,BAMBOO];
def(POT,'화분','potc',{sh:'pot',h:0,mat:'stone',flat:1,icon:'pot_i'});def(FRAME,'액자','frame_w',{sh:'frame',h:0,mat:'wood',flat:1,icon:'frame_i',frag:1});
// parts that work with power
def(WBUTTON,'나무 버튼',m=>wood_(m>>4&7)+'_planks',{sh:'button',h:.5,...AX,frag:1,vn:wn('버튼'),im:v=>v<<4|4,iv:m=>m>>4&7});def(WPLATE,'나무 압력판',m=>wood_(m&7)+'_planks',{sh:'plate',h:.5,...AX,frag:1,vn:wn('압력판'),iv:m=>m&7});
def(GPLATE,'무게 압력판',m=>m>>4?'iron_block':'gold_block',{sh:'plate',h:.5,tool:'pick',mat:'metal',frag:1,vn:['금 무게 압력판','철 무게 압력판'],im:v=>v<<4,iv:m=>m>>4&1});
const dirF=(f,fv,b)=>m=>{const d=m&7,L=d===2||d===3?Array(6).fill('furnace_top'):['furnace_side','furnace_side','furnace_top','furnace_top','furnace_side','furnace_side'];if(d<6)L[d]=d===2||d===3?fv:f;return L};
def(HOPPER,'깔때기','hop_out',{sh:'hopper',h:3,...PK(1),res:4.8,mat:'metal',flat:1,icon:'hopper_i',im:()=>3});def(DISPENSER,'발사기',dirF('disp_front','disp_front_v'),{h:3.5,...PK(1),im:()=>4});def(DROPPER,'공급기',dirF('drop_front','drop_front_v'),{h:3.5,...PK(1),im:()=>4});
def(COMPARATOR,'비교기',m=>m&8?'comp1':'comp0',{sh:'comp',flat:1,frag:1,icon:'comp_i'});
def(OBSERVER,'관측기',m=>{const d=m&7,L=d<4&&d>1?['obs_top','obs_top','obs_side','obs_side','obs_side','obs_side']:['obs_side','obs_side','obs_top','obs_top','obs_side','obs_side'];if(d<6){L[d]='obs_front';L[OPP[d]]='obs_back'+(m&8?1:0)}return L},{h:3,...PK(1),im:()=>4});
def(DAYSENS,'일광 센서',m=>[m&16?'day_inv':'day_top','day_side','day_side'],{sh:'half',h:.2,...AX});def(TARGET,'과녁 블록',['target_top','target_top','target_side'],{h:.5,tool:'hoe',mat:'grass',fl:[15,20]});
const RLS={sh:'rail',h:.7,tool:'pick',mat:'metal',flat:1,frag:1};def(DRAIL,'감지 레일','drail',RLS);def(ARAIL,'활성화 레일','arail',RLS);
def(HOOK,'철사덫 갈고리','oak_planks',{sh:'hook',mat:'wood',flat:1,frag:1,icon:'hook_i',im:()=>3});def(TRIPW,'철사덫 줄','trip',{sh:'trip',flat:1,frag:1,icon:'string',mat:'cloth'});
// workplaces
def(LECTERN,'독서대','lectern_side',{sh:'lectern',h:2.5,...AX,fl:[30,20],im:()=>3});def(JUKEBOX,'주크박스',['juke_top','note','note'],{h:2,res:6,...AX});def(GRINDSTONE,'숫돌','grind',{sh:'grind',h:2,...PK(1),res:6,im:()=>3});def(CUTTER,'석재 절단기',['cutter_top','cutter_side','cutter_side'],{sh:'cutter',h:3.5,...PK(1),im:()=>3});
def(LOOM,'베틀',m=>{const f=['loom_side','loom_side','loom_top','oak_planks','loom_side','loom_side'];f[F2D[m&3]]='loom_front';return f},{h:2.5,...AX,im:()=>2});def(CARTO,'지도 제작대',['carto_front','carto_side','carto_top','spruce_planks','carto_side','carto_front'],{h:2.5,...AX});
def(FLETCH,'화살 제작대',['fletch_front','fletch_front','fletch_top','birch_planks','fletch_front','fletch_front'],{h:2.5,...AX});def(SMITH,'대장간 작업대',['smith_side','smith_side','smith_top','spruce_planks','smith_front','smith_front'],{h:2.5,...AX});
def(BREWER,'양조기','brew_base',{sh:'brewer',h:.5,tool:'pick',mat:'metal',flat:1,icon:'brew_i',em:1});def(BELL,'종','bell',{sh:'bell',h:5,tool:'pick',mat:'metal',flat:1,icon:'bell_i'});
def(HIVE,'벌통',m=>{const n=m&64,f=n?['nest_side','nest_side','nest_top','nest_top','nest_side','nest_side']:['hive_side','hive_side','hive_top','hive_top','hive_side','hive_side'];f[(m&7)<6?m&7:4]=(n?'nest_front':'hive_front')+((m>>3&7)>=5?'_f':'');return f},{h:.6,hm:m=>m&64?.3:.6,...AX,fl:[5,20],vn:['벌통','벌집'],im:v=>v?68:4,iv:m=>m&64?1:0});

// ---------- More items ----------
const EGAPPLE=570;reg(EGAPPLE,'마법이 부여된 황금 사과','gold_apple',FD(4,9.6,{always:1,good:[['regen',20,1],['absorb',120,3],['resist',300,0],['fireres',300,0]]}));reg(INK,'먹물 주머니','ink');reg(COCOAB,'코코아 콩','cocoa_beans');reg(QUARTZ,'석영','quartz');reg(BOTTLE,'유리병','bottle');reg(NAMETAG,'이름표','nametag');reg(SADDLE,'안장','saddle',{stack:1});reg(LEAD,'끈','lead');reg(SHARD,'자수정 조각','shard');reg(NUGC,'구리 조각','nugget_copper');
reg(BERRIES,'달콤한 열매','berries',FD(2,.4));reg(DKELP,'말린 켈프','dkelp',FD(1,.6,{fast:1}));reg(RSTEW,'토끼 스튜','rabbit_stew',FD(10,12,{stack:1,left:BOWL}));reg(GMELON,'반짝이는 수박 조각','gmelon');reg(HONEYC,'벌집 조각','honeycomb');reg(HONEYB,'꿀이 든 병','honey_b',FD(6,1.2,{stack:16,left:BOTTLE,drink:1,always:1,cure:'poison'}));reg(FSEYE,'발효된 거미 눈','fseye');reg(RFOOT,'토끼 발','rfoot');
reg(CCART,'상자가 실린 광차','cart_chest',{stack:1});reg(FCART,'화로가 실린 광차','cart_furn',{stack:1});reg(TCART,'폭약이 실린 광차','cart_tnt',{stack:1});reg(HCART,'깔때기가 실린 광차','cart_hop',{stack:1});reg(CBOAT,'상자가 실린 보트','cboat_oak',{stack:1,fuel:60,vn:WOOD.map(w=>'상자가 실린 '+w.n+' 보트'),tv:WOOD.map(w=>'cboat_'+w.k)});
reg(SPYGLASS,'망원경','spyglass',{stack:1});reg(CARROD,'당근 낚싯대','carrod',{tool:'carrod',tier:0,speed:1,dur:25,dmg:1,aspd:4});
// copper tools and armour lie between stone and iron
[[CPICK,'pick','곡괭이'],[CAXE,'axe','도끼'],[CSHOV,'shovel','삽'],[CHOE,'hoe','괭이'],[CSWORD,'sword','검']].forEach(([id,t,n])=>reg(id,'구리 '+n,'copper_'+t,{tool:t,tier:2,speed:t==='sword'?1.5:5,dur:190,dmg:{pick:3,axe:9,shovel:3.5,hoe:1,sword:5}[t],aspd:{pick:1.2,axe:.8,shovel:1,hoe:2,sword:1.6}[t],fuel:0,mt:'copper',ench:13}));
ARN.forEach((p,j)=>reg(CARMOR0+j,'구리 '+p,'copper_'+ART[j],{armor:j,pts:ARP.copper[0][j],dur:ARP.copper[1][j],tough:0,mt:'copper',ench:8}));
// music discs: every one plays a tune written by the same rules as the background music, each from its own seed
const DISCS=[['새벽','#ffd27a'],['깊은 굴','#6a7ad8'],['바람개비','#8ae0a0'],['비 오는 마을','#7ab8e8'],['모닥불','#ff8a4a'],['눈길','#e8f4ff'],['별똥별','#c89aff'],['녹슨 태엽','#5ac0a0']];
reg(DISC,'음반','disc',{stack:1,vn:DISCS.map(d=>'음반 - '+d[0]),tint:v=>TDISC+v});
let TDISC=0,TPOT=0; // where the colours of discs and potions start in the tint list
// ---------- families of blocks that follow the same rules ----------
const isDoor=b=>b===DOOR||b===IRONDOOR||b===CDOOR,isTrap=b=>b===TRAPDOOR||b===ITRAP||b===CTRAP,isBtn=b=>b===BUTTON||b===WBUTTON,isPlt=b=>b===PLATE||b===WPLATE||b===GPLATE,isSlab=b=>b===SLAB_S||b===SLAB_P||b===CSLAB,isPane=b=>b===PANE||b===IRONBARS||b===CBARS||b===SPANE,
  isLog=b=>b===LOG||b===WOODB||b===STRIPPED||b===STRIPWOOD,isDuo=b=>b===DOOR||b===IRONDOOR||b===CDOOR||b===DPLANT,isSRail=b=>b===GRAIL||b===DRAIL||b===ARAIL,isRail=b=>b===RAIL||isSRail(b),isCart=id=>id===MINECART||id>=CCART&&id<=HCART;
const DSLABOF={[SLAB_S]:DSLAB_S,[SLAB_P]:DSLAB_P,[CSLAB]:DCSLAB};
