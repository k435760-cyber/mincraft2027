// ---------- Skins of the newer creatures ----------
// a bucket with a fish in it: the fish looks out of the water
for(const[k,a,b]of[['cod','#b2946c','#8a6c48'],['salmon','#be524a','#7c3a34'],['tropical','#f68e30','#ffffff'],['puffer','#f0c23c','#b88a20']])tile('bucket_'+k,p=>{p.copy('water_bucket');art(p,k==='puffer'?['.aaaa.','aakaka','aaaaaa','.bbbb.']:['..aaa.b','aakaabb','.aaaa.b'],{a,b,k:'#141210'},k==='puffer'?5:4,k==='puffer'?1:2);outline(p,'#17181a')});
tile('scute',p=>{art(p,['...11...','..1221..','.122321.','12233221','12333221','.122321.','..1221..','...11...'],{1:'#5e8a3e',2:'#8cc05a',3:'#b6e07e'},4,4);outline(p,'#17240e')});
tile('turtle_helmet',p=>{art(p,ARMART.helmet,{1:'#a4d06c',2:'#6ca044',3:'#45702a'},1,1);outline(p,'#17240e')});tile('arm_turtle',(p,r)=>each((x,y)=>p(x,y,sh(x%5===0||y%5===0?[62,98,40]:[108,160,68],(r()-.5)*16))));
faceT('horse_side','wolf',['.......','...k...','.......','.......','.......'],{k:'#17120f'});faceT('horse_nose','wolf',['....','....','....','n..n','....'],{n:'#3a2a26'});
faceT('cat_face','wolf',['.....','g...g','.www.','.wpw.'],{g:'#6ec04a',w:'#f4efe6',p:'#e08a8a'});
skin('fox',[224,122,46],20);faceT('fox_face','fox',['........','........','.k....k.','w......w','ww....ww','www..www'],{k:'#1a120e',w:'#f4eee4'});skin('fox_w',[242,236,226],12);skin('fox_k',[58,40,34],14);
skin('bat',[84,68,56],20);faceT('bat_face','bat',['......','......','.k..k.','......','..nn..','..w.w.'],{k:'#0e0a0a',n:'#4a342e',w:'#f4f0ea'});skin('bat_w',[58,46,42],14);
tile('bee_s',(p,r)=>{const f=field(r,1,1);each((x,y)=>p(x,y,sh(x%4<2?[238,190,64]:[66,44,34],(f[y*16+x]-.5)*18)))});tile('bee_t',(p,r)=>{const f=field(r,1,1);each((x,y)=>p(x,y,sh(y%4<2?[238,190,64]:[66,44,34],(f[y*16+x]-.5)*18)))});skin('bee',[238,190,64],16);faceT('bee_face','bee',['.......','.......','kk...kk','kw...wk','.......','..mmm..','.......'],{k:'#241a1a',w:'#ffffff',m:'#a87830'});tile('bee_w',p=>{for(let y=0;y<10;y++)for(let x=0;x<10;x++)p(x,y,(x+y)%5===0?'#ffffff':'#dcecf8',130)});
faceT('goat_side','wolf',['..........','..........','....k.....','..........','..........'],{k:'#1c1614'});faceT('goat_nose','wolf',['.....','.....','.....','.....','n...n','.....','.....'],{n:'#8a5a52'});
faceT('bird_face','wolf',['....','k..k','w..w'],{k:'#141418',w:'#f4f4f0'});skin('bird_b',[70,68,70],12);
faceT('bear_face','wolf',['.......','.......','.k...k.','.......','.......','.......','.......'],{k:'#16120f'});faceT('bear_nose','wolf',['.nnn.','..n..','.....'],{n:'#201a18'});
skin('dolph',[132,150,174],14);skin('dolph_b',[214,222,230],10);faceT('dolph_side','dolph',['......','......','...k..','......','......','......','......'],{k:'#12161c'});
tile('shell',(p,r)=>{const f=field(r,1,1);each((x,y)=>{const e=x%6===0||y%6===0;p(x,y,sh(e?[52,82,44]:[84,124,62],(f[y*16+x]-.5)*18))})});skin('turtle',[118,164,90],16);faceT('turtle_face','turtle',['......','.k..k.','......','......','......'],{k:'#141a10'});skin('turtle_b',[214,206,160],12);
skin('cod_s',[178,148,108],16);faceT('cod_side','cod_s',['.......','.k.....','.......','.......'],{k:'#161210'});skin('salm_s',[190,82,74],16);skin('salm_h',[104,120,96],14);
faceT('trop_side','wolf',['..ww....','k.ww..w.','..ww..w.','..ww....'],{w:'#f6f2ea',k:'#14141a'});
tile('puffy',(p,r)=>{const f=field(r,1,1);each((x,y)=>p(x,y,sh(y>8?[238,232,212]:[226,176,56],(f[y*16+x]-.5)*16+((x*7+y*5)%11===0?-50:0))))});faceT('puffy_face','puffy',['........','.kw..wk.','.kk..kk.','........','...mm...'],{k:'#1a4a7a',w:'#ffffff',m:'#8a5a30'});
skin('husk',[184,156,110],0,[[.2,-22],[.4,-4],[.4,10]]);faceT('husk_face','husk',['........','........','........','.kk..kk.','.ky..yk.','...nn...','..kkkk..','........'],{k:'#2a2016',y:'#ffd23a',n:'#9a7c50'});skin('husk_c',[132,108,74],26);skin('husk_w',[206,186,146],20);
faceT('drown_face','drown',['........','........','........','.kk..kk.','.kc..ck.','........','..k.kk..','..kkk...'],{k:'#0c2226',c:'#5af4ec'});skin('drown_c',[52,84,88],26);skin('weed',[60,120,60],24);
skin('stray',[196,208,216],0,[[.2,-26],[.4,-4],[.4,10]]);faceT('stray_face','stray',['........','........','.kk..kk.','.kb..bk.','...kk...','........','.kwkwkw.','........'],{k:'#16202a',b:'#7ad0ff',w:'#eef6fa'});skin('stray_c',[92,112,126],30);
faceT('witch_face','villager',['hhhhhhhh','hhhhhhhh','h......h','.kk..kk.','.wg..gw.','...nnt..','..mmmm..','........'],{h:'#3a2a50',k:'#2a1c16',w:'#ffffff',g:'#8a3ac0',n:'#b47c5c',m:'#7a2a3a',t:'#5a8a3a'});skin('witch_c',[74,48,92],22);skin('witch_h',[34,28,42],14);
skin('ray',[62,76,136],20);skin('ray_b',[126,140,190],14);faceT('ray_face','ray',['.......','g.....g','.......'],{g:'#9aff8a'});tile('ray_w',(p,r)=>{const f=field(r,1,1);each((x,y)=>p(x,y,sh(x%4===0?[38,48,96]:[70,86,150],(f[y*16+x]-.5)*18)))});
tile('steel',(p,r)=>{const f=field(r,2,1);each((x,y)=>{const e=y%8===0;p(x,y,sh(e?[120,124,130]:[190,194,198],(f[y*16+x]-.5)*22));if((x%8===1)&&(y%8===2))p(x,y,'#7c8086')})});faceT('steel_face','steel',['........','kkkkkkkk','k.aa.aa.','kkkkkkkk','........','..k..k..','..k..k..','........'],{k:'#4a4e56',a:'#ffb83a'});skin('moss_p',[96,142,62],30);
faceT('zvil_face','zombie',['hhhhhhhh','h......h','........','.bb..bb.','.kr..rk.','...nn...','..kkkk..','........'],{h:'#3a2c20',b:'#26331f',k:'#1c2818',r:'#ff6a3a',n:'#7ca06c'});
faceT('trader_face','villager',['cccccccc','cccccccc','cc....cc','.bb..bb.','.wk..kw.','...nn...','...mm...','........'],{c:'#2c4f9c',b:'#3a2a1c',w:'#ffffff',k:'#2a4a8a',n:'#b47c5c',m:'#8a4a3a'});
lump('ray_skin',[92,106,166],.8);
skin('saddle_s',[142,78,42],22);
