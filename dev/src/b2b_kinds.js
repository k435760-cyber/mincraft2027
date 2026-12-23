// ---------- More creatures ----------
// lure: only tempts, neu: fights back, nox: leaves no experience, pet: listens to its owner, sm: small ones are half as big
const RAYSKIN=530,FBUCKET=567,SCUTE=568,THELM=569,FISHK=['cod','salmon','tropical','pufferfish'];reg(RAYSKIN,'밤가오리 막','ray_skin');BREWS.delete(1000+FEATHER);BREWS.set(1000+RAYSKIN,34);BREWI.add(RAYSKIN);BREWI.delete(FEATHER);
reg(HARMOR,'가죽 말 갑옷','harmor_leather',{stack:1,vn:['가죽','철','금','다이아몬드','구리'].map(n=>n+' 말 갑옷'),tv:['leather','iron','gold','diamond','copper'].map(n=>'harmor_'+n)});
reg(FBUCKET,'대구가 든 양동이','bucket_cod',{stack:1,vn:['대구','연어','열대어','복어'].map(n=>jo(n,'이','가')+' 든 양동이'),tv:['bucket_cod','bucket_salmon','bucket_tropical','bucket_puffer']});
reg(SCUTE,'거북 등딱지','scute');reg(THELM,'거북 등딱지 투구','turtle_helmet',{armor:0,pts:2,dur:275,tough:0,mt:'turtle',ench:9});sp(['CCC','C C'],{C:SCUTE},THELM);
const BLOOMS=[FLOWER_Y,FLOWER_R,...FLW.map((_,i)=>FLOWERS+1000*i),DPLANT+2000,DPLANT+3000,DPLANT+4000,DPLANT+5000],SEEDL=[SEEDS,MELONSEEDS,PUMPSEEDS,BEETSEEDS];
const MORE={
 horse:{n:'말',w:.7,h:1.6,hp:15,s:.225,food:[GCARROT,GAPPLE],drop:[[LEATHER,0,2]],snd:'horse',eye:1.52,step:1,mount:.844,panic:1.2},
 donkey:{n:'당나귀',w:.7,h:1.5,hp:15,s:.175,food:[GCARROT,GAPPLE],drop:[[LEATHER,0,2]],snd:'donkey',eye:1.42,step:1,mount:.5125,panic:1.2},
 mule:{n:'노새',w:.7,h:1.6,hp:15,s:.175,food:[],drop:[[LEATHER,0,2]],snd:'donkey',eye:1.52,step:1,mount:.6125,panic:1.2},
 cat:{n:'고양이',w:.3,h:.7,hp:10,s:.3,food:[COD,SALMON],drop:[[STRING,0,2]],snd:'cat',eye:.35,pet:1,nofall:1,panic:1.5},
 fox:{n:'여우',w:.3,h:.7,hp:10,s:.3,food:[BERRIES],drop:[],snd:'fox',eye:.4,berry:1,panic:2.2},
 bat:{n:'박쥐',w:.25,h:.9,hp:6,s:.1,drop:[],snd:'bat',eye:.45,nofall:1,nox:1,amb:1},
 cod:{n:'대구',w:.25,h:.3,hp:3,s:.7,drop:[[COD,1,1],[BONEMEAL,1,1,.05]],snd:'fish',water:1,fish:1},
 salmon:{n:'연어',w:.35,h:.4,hp:3,s:.7,drop:[[SALMON,1,1],[BONEMEAL,1,1,.05]],snd:'fish',water:1,fish:1},
 tropical:{n:'열대어',w:.25,h:.4,hp:3,s:.7,drop:[[TROPICAL,1,1],[BONEMEAL,1,1,.05]],snd:'fish',water:1,fish:1},
 pufferfish:{n:'복어',w:.175,h:.35,hp:3,s:.7,drop:[[PUFFER,1,1],[BONEMEAL,1,1,.05]],snd:'fish',water:1,fish:1},
 bee:{n:'벌',w:.35,h:.6,hp:10,s:.3,food:BLOOMS,drop:[],snd:'bee',eye:.3,neu:1,dmg:[2,2,3],nofall:1},
 goat:{n:'염소',w:.45,h:1.3,hp:10,s:.2,food:[WHEATI],drop:[],snd:'goat',eye:1.1,panic:2},
 parrot:{n:'앵무새',w:.25,h:.9,hp:6,s:.2,food:[],lure:SEEDL,drop:[[FEATHER,1,2]],snd:'parrot',eye:.54,pet:1,nofall:1,panic:1.25},
 bear:{n:'북극곰',w:.7,h:1.4,hp:30,s:.25,food:[],drop:[[COD,0,2,.75],[SALMON,0,2,.25]],snd:'bear',eye:1.2,neu:1,dmg:[4,6,9]},
 dolphin:{n:'돌고래',w:.45,h:.6,hp:10,s:1.2,food:[],lure:[COD,SALMON],drop:[[COD,0,1]],snd:'dolphin',water:1,neu:1,dmg:[2,3,4],eye:.3},
 turtle:{n:'거북',w:.6,h:.4,hp:30,s:.12,food:[SEAGRASS],drop:[[SEAGRASS,0,2]],snd:'turtle',eye:.34,swims:1,small:.3,panic:1.2},
 cavespider:{n:'동굴거미',w:.35,h:.5,hp:12,s:.3,dmg:[2,2,3],xp:5,evil:1,drop:[[STRING,0,2],[SPIDEREYE,0,1,.5]],snd:'spider',eye:.45,climb:1,like:'spider'},
 husk:{n:'사막 좀비',w:.3,h:1.95,hp:20,s:.23,dmg:[2.5,3,4.5],xp:5,evil:1,drop:[[ROTTEN,0,2]],rare:[IRON,CARROT,POTATO],snd:'zombie',eye:1.74,arm:2,undead:1,noburn:1,like:'zombie'},
 drowned:{n:'물 좀비',w:.3,h:1.95,hp:20,s:.23,dmg:[2.5,3,4.5],xp:5,evil:1,undead:1,drop:[[ROTTEN,0,2]],snd:'drowned',eye:1.74,arm:2,like:'zombie',deep:1},
 stray:{n:'얼음 궁수',w:.3,h:1.99,hp:20,s:.25,xp:5,evil:1,undead:1,drop:[[BONE,0,2],[ARROW,0,2]],snd:'skeleton',eye:1.74,bow:1,like:'skeleton',cold:1},
 witch:{n:'마녀',w:.3,h:1.95,hp:26,s:.25,xp:5,evil:1,drop:[],snd:'witch',eye:1.62},
 phantom:{n:'밤가오리',w:.45,h:.5,hp:20,s:.3,dmg:[4,6,9],xp:5,evil:1,undead:1,drop:[[RAYSKIN,0,1]],snd:'phantom',eye:.17,nofall:1},
 snowman:{n:'눈사람',w:.35,h:1.9,hp:4,s:.2,drop:[[SNOWBALL,0,15]],snd:'snowman',eye:1.7,nox:1,nofall:1,calm:1},
 golem:{n:'마을 지킴이',w:.7,h:2.7,hp:100,s:.25,drop:[[IRON,3,5],[FLOWER_R,0,2]],snd:'golem',eye:2.4,nox:1,nofall:1,neu:1,dmg:[14,14,14],calm:1,step:1},
 villager:{n:'마을 사람',w:.3,h:1.95,hp:20,s:.5,drop:[],snd:'villager',eye:1.62,nox:1,folk:1},
 trader:{n:'떠돌이 상인',w:.3,h:1.95,hp:20,s:.35,drop:[],snd:'villager',eye:1.62,nox:1,folk:1},
 zvillager:{n:'좀비가 된 마을 사람',w:.3,h:1.95,hp:20,s:.23,dmg:[2.5,3,4.5],xp:5,evil:1,undead:1,drop:[[ROTTEN,0,2]],rare:[IRON,CARROT,POTATO],snd:'zombie',eye:1.74,arm:2,like:'zombie'}};
