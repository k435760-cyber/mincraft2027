// --- item pictures ---
const METAL={wood:[[204,166,106],[164,126,74],[110,80,44]],stone:[[178,180,182],[134,136,138],[86,88,92]],iron:[[250,250,250],[214,216,220],[140,144,152]],gold:[[255,246,150],[246,208,60],[178,132,24]],diamond:[[204,255,250],[92,222,214],[32,134,140]]};
const TOOLART={
pick:['................','.....11111......','....1222221.....','.....33332221...','.........hH321..','........hH..321.','.......hH...321.','......hH.....321','.....hH......321','....hH.......321','...hH........32.','..hH.........3..','.hH.............','.H..............'],
axe:['................','........11......','.......1221.....','......12222h....','......1222hH21..','......322hH2221.','.......3hH.3221.','.......hH...331.','......hH........','.....hH.........','....hH..........','...hH...........','..hH............','.hH.............','.H..............'],
shovel:['................','...........111..','..........12221.','.........122221.','.........122223.','.........h2223..','........hH333...','.......hH.......','......hH........','.....hH.........','....hH..........','...hH...........','..hH............','.hH.............','.H..............'],
hoe:['................','................','......1111......','.....122221h....','......3332hH....','.........hH2....','........hH.32...','.......hH...3...','......hH........','.....hH.........','....hH..........','...hH...........','..hH............','.hH.............','.H..............'],
sword:['.............111','............1223','...........1223.','..........1223..','.........1223...','........1223....','.......1223.....','..g...1223......','..gg.1223.......','...gg223........','....gg3.........','...hHgg.........','..hH..gg........','.hH.............','.H..............']};
for(const m in METAL)for(const t in TOOLART)tile(m+'_'+t,p=>{const[a,b,c]=METAL[m];art(p,TOOLART[t],{1:a,2:b,3:c,h:'#8e6636',H:'#5a3c1e',g:m==='wood'?'#6a4824':dk(c,.7)});outline(p,'#17120e')});
tile('stick',p=>{for(let i=0;i<10;i++){p(3+i,13-i,'#9a7040');p(4+i,13-i,'#64441f')}outline(p,'#17120e')});
const ingot=(n,a,b,c)=>tile(n,(p,r)=>{for(let x=5;x<14;x++){p(x,5,a);p(x-1,6,a)}for(let y=7;y<11;y++)for(let x=2;x<12;x++)p(x,y,sh(hex(b),(r()-.5)*12+(y===7?18:y===10?-34:0)));for(let i=0;i<4;i++){p(12,6+i,c);p(13,5+i,c)}p(3,6,a);outline(p,'#17120e')});
ingot('iron_ingot','#ffffff','#d4d6da','#94989e');ingot('gold_ingot','#fff8b0','#f4cc3c','#b8861c');ingot('copper_ingot','#ffd2b0','#de8458','#9a5232');ingot('brick','#d88a70','#b05a44','#7a382a');
const lump=(n,c,s=1)=>tile(n,(p,r)=>{const f=field(r,1,1);blob(p,8,8.5,5.8*s,5.2*s,(x,y,d)=>sh(c,(d>.74?-46:x+y<13?26:0)+(f[y*16+x]-.5)*50));outline(p,'#141214')});
lump('coal',[52,52,58]);lump('charcoal',[74,62,54]);lump('clay_ball',[162,170,188],.84);lump('raw_iron',[218,176,146]);lump('raw_gold',[238,196,66]);lump('raw_copper',[206,120,84]);lump('slimeball',[120,170,230],.84);lump('flint_',[70,70,78]);
tile('flint',p=>{art(p,['......11','.....1223','....12223','...122233','..1222233','.12222333','.1222333.','.322333..','..3333...'],{1:'#8a8a94',2:'#4c4c56',3:'#2a2a32'},3,3);outline(p,'#0e0e12')});
const gem=(n,a,b,c)=>tile(n,p=>{art(p,['..1111111..','.121222213.','12122222133','32222222233','.322222233.','..3222233..','...32233...','....333....'],{1:a,2:b,3:c},2,4);outline(p,'#10181a')});
gem('diamond','#e4fffc','#66e6e0','#2a9aa0');
tile('emerald',p=>{art(p,['..111..','.12223.','1222233','1212233','1212233','1212233','1222233','.32233.','..333..'],{1:'#d0ffe0',2:'#36da74',3:'#128a44'},4,3);outline(p,'#0a1c10')});
tile('lapis',(p,r)=>{blob(p,8,8.5,5.4,4.6,(x,y,d)=>r()<.1?'#d8c060':sh([48,88,200],(d>.7?-40:x+y<13?34:0)+(r()-.5)*36));outline(p,'#0c1228')});
const dust=(n,c)=>tile(n,(p,r)=>{blob(p,8,10.5,6.2,3.9,(x,y,d)=>sh(c,(d>.72?-46:y<9?26:0)+(r()-.5)*44));for(const[x,y]of[[4,5],[11,5],[8,4]])p(x,y,sh(c,14));outline(p,'#181414')});
dust('redstone',[210,30,20]);dust('gunpowder',[110,112,116]);dust('sugar',[240,242,248]);dust('bone_meal',[232,230,216]);dust('glow_dust',[244,206,104]);
tile('dye',(p,r)=>{each((x,y)=>{const d=((x+.5-8)/6)**2+((y+.5-10)/4)**2;if(d<1)p(x,y,sh([206,206,206],(d>.72?-50:y<9?30:0)+(r()-.5)*30),TINT)});for(const[x,y]of[[5,5],[11,6]])p(x,y,[220,220,220],TINT);outline(p,'#181418')});
tile('nugget_iron',p=>{art(p,['.111.','12223','12233','.333.'],{1:'#ffffff',2:'#d4d6da',3:'#94989e'},5,6);outline(p,'#17120e')});
tile('nugget_gold',p=>{art(p,['.111.','12223','12233','.333.'],{1:'#fff8b0',2:'#f4cc3c',3:'#b8861c'},5,6);outline(p,'#17120e')});
tile('leather',(p,r)=>{each((x,y)=>{if((x>3&&x<12&&y>1&&y<14)||(y>2&&y<6&&x>1&&x<14)||(y>9&&y<13&&x>1&&x<14))p(x,y,sh([162,92,50],(r()-.5)*26+(x+y<12?16:0)))});outline(p,'#2c160a')});
tile('hide',(p,r)=>{each((x,y)=>{if((x>4&&x<11&&y>2&&y<13)||(y>3&&y<6&&x>2&&x<13)||(y>9&&y<12&&x>2&&x<13))p(x,y,sh([198,158,110],(r()-.5)*26))});outline(p,'#3a2614')});
tile('feather',p=>{for(let i=0;i<9;i++){p(4+i,12-i,'#cfd3d8');p(5+i,12-i,'#ffffff');if(i>1){p(5+i,13-i,'#f0f2f4');p(4+i,11-i,'#f6f8fa')}}p(3,13,'#8a8e94');p(2,14,'#8a8e94');outline(p,'#2a2c30')});
tile('string',p=>{let y=4;for(let x=2;x<14;x++){y=8+Math.round(Math.sin(x*.95)*2.4);p(x,y,'#f4f4f4');p(x,y+1,'#b8babc')}outline(p,'#2a2c30')});
tile('bone',p=>{for(let i=0;i<7;i++){p(4+i,11-i,'#f4efe0');p(5+i,11-i,'#cfc7b2')}for(const[x,y]of[[3,10],[2,11],[3,12],[4,13],[5,12],[11,3],[12,2],[13,3],[12,4],[11,4],[4,12],[3,11],[12,3]])p(x,y,'#f4efe0');outline(p,'#2e2a22')});
tile('paper',(p)=>{for(let y=2;y<14;y++)for(let x=4;x<12;x++)p(x,y,y%3===1&&x>5&&x<11?'#c4c0b0':'#f4f1e6');outline(p,'#4a463c')});
const book=(n,c)=>tile(n,p=>{for(let y=2;y<14;y++)for(let x=3;x<13;x++)p(x,y,y>11&&x>4?(y===12?'#f0ead8':sh(c,-30)):sh(c,x<5?-26:x===5?20:0));for(let x=7;x<11;x++){p(x,5,sh(c,50));p(x,8,sh(c,50))}outline(p,'#1a100a')});
book('book',[142,66,44]);book('ench_book',[124,52,150]);
tile('bow0',p=>bowT(p,0));tile('bow1',p=>bowT(p,1));tile('bow2',p=>bowT(p,2));tile('bow3',p=>bowT(p,3));
function bowT(p,k){ // wooden arc at the upper left, string pulled towards the lower right
  for(let a=0;a<=44;a++){const q=Math.PI*.5+a/44*Math.PI*.98+.01,R=10.6,x=12.4+Math.cos(q)*R*.98,y=12.4-Math.sin(q)*R*.98;p(x,y,'#9a6a34');p(x+1,y+1,'#6a4420')}
  const A=[12,2],B=[2,12],C=[7+k*2,7+k*2],ln=(a,b)=>{const n=Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]));for(let i=0;i<=n;i++)p(Math.round(a[0]+(b[0]-a[0])*i/n),Math.round(a[1]+(b[1]-a[1])*i/n),'#e6e8ea')};ln(A,C);ln(C,B);
  if(k){for(let i=0;i<9;i++)p(C[0]-i,C[1]-i,i>7?'#c4c8ce':'#a88450');p(C[0]-8,C[1]-7,'#c4c8ce');p(C[0]-7,C[1]-8,'#c4c8ce')}outline(p,'#17120e')}
tile('arrow',p=>{for(let i=0;i<9;i++)p(4+i,11-i,'#a07c48');for(const[x,y]of[[12,2],[13,2],[13,3],[11,2],[13,4]])p(x,y,'#c4c8ce');for(const[x,y]of[[2,12],[3,13],[2,13],[3,12],[4,12],[3,11],[4,13],[2,11]])p(x,y,'#eef0f2');outline(p,'#17120e')});
tile('arrow_ent',p=>{for(let x=2;x<14;x++)p(x,7,x>11?'#c4c8ce':'#a07c48');p(12,6,'#c4c8ce');p(12,8,'#c4c8ce');p(13,7,'#e4e8ee');for(let x=1;x<5;x++){p(x,6,'#eef0f2');p(x,8,'#d0d2d6')}});
const bucketT=(n,c)=>tile(n,(p,r)=>{for(let y=4;y<14;y++){const w=6-((y-4)/3|0);for(let x=8-w;x<8+w;x++)p(x,y,y<7&&x>8-w&&x<7+w?(c?sh(hex(c),(r()-.5)*24):'#3a3c40'):sh([198,200,206],(x<6?24:x>10?-40:0)+(y===13?-40:0)))}for(let x=4;x<12;x++)p(x,2,'#8a8c92');p(3,3,'#8a8c92');p(12,3,'#8a8c92');outline(p,'#17181a')});
bucketT('bucket',null);bucketT('water_bucket','#4a7cf0');bucketT('lava_bucket','#ff8a24');bucketT('milk_bucket','#fbfbfb');
tile('shears',p=>{for(let i=0;i<7;i++){p(7+i,8-i,'#f0f2f4');p(8+i,8-i,'#a4a8ae')}for(let i=0;i<6;i++){p(8,9+(i>>1),'#a4a8ae')}for(const[cx,cy]of[[4,10],[9,12]])for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++)if(x||y)p(cx+x,cy+y,'#3e78c2');outline(p,'#17120e')});
tile('flintsteel',p=>{art(p,['.1111.','12..23','12..23','12....','12..23','.2223.'],{1:'#e8eaec',2:'#b4b8be',3:'#7a7e86'},2,7);art(p,['..11','.122','1223','223.'],{1:'#8a8a94',2:'#4c4c56',3:'#2a2a32'},10,2);outline(p,'#17120e')});
tile('rod0',p=>rodT(p,0));tile('rod1',p=>rodT(p,1));
function rodT(p,cast){for(let i=0;i<11;i++){p(2+i,13-i,'#9a7040');p(3+i,13-i,'#64441f')}if(!cast)for(let y=3;y<12;y++)p(14,y,'#e0e2e6');p(13,2,'#e0e2e6');if(!cast)p(13,12,'#d03a2a');outline(p,'#17120e')}
tile('shield',(p,r)=>{for(let y=1;y<15;y++){const w=y<9?6:6-(y-8)*.9;for(let x=0;x<16;x++)if(Math.abs(x-7.5)<w)p(x,y,Math.abs(x-7.5)>w-1.1||y===1?'#9a9ea6':x===7||x===8?sh([190,150,70],(r()-.5)*10):sh([58,92,138],(r()-.5)*16))}outline(p,'#141a22')});
// the shield's two sides, drawn over the whole tile (it is 12 wide and 22 tall)
tile('shield_f',(p,r)=>each((x,y)=>{const e=x<1||x>14||y<1||y>14,s=Math.abs(x-7.5)<1.6||Math.abs(y-5.5)<1;p(x,y,e?sh([150,155,164],(x<1||y<1?18:-22)+(r()-.5)*10):s?sh([206,164,76],(r()-.5)*18-(y>5&&y<7&&Math.abs(x-7.5)>=1.6?26:0)):sh([54,86,136],(x<8===y<6?14:-6)+(r()-.5)*16))}));
tile('shield_b',(p,r)=>each((x,y)=>{const e=x<1||x>14||y<1||y>14;p(x,y,e?sh([122,127,136],(r()-.5)*12):sh(WOOD[0].plank,(x%5===0?-34:0)+(y===3||y===12?-46:0)+(r()-.5)*16))}));
tile('boat',(p,r)=>{for(let y=7;y<13;y++)for(let x=1+(y-7)/2|0;x<15-((y-7)/2|0);x++)p(x,y,sh(WOOD[0].plank,(y===7?20:y%3===0?-24:0)+(r()-.5)*12));for(let x=3;x<13;x++)p(x,7,'#6a4824');outline(p,'#2a1a0c')});
tile('minecart',(p,r)=>{for(let y=5;y<12;y++)for(let x=1;x<15;x++)p(x,y,y<8&&x>2&&x<13?'#2e3034':sh([136,140,148],(x<4?20:x>11?-30:0)+(r()-.5)*10));for(const x of[4,11])for(let y=12;y<14;y++)for(let i=-1;i<1;i++)p(x+i,y,'#5a5e66');outline(p,'#17181a')});
tile('compass',(p,r)=>{blob(p,8,8,6.4,6.4,(x,y,d)=>d>.66?'#8a8e96':'#3a3e46');for(let i=0;i<4;i++){p(8+(i>>1),7-i,'#e23a2a');p(7-(i>>1),8+i,'#c8ccd4')}outline(p,'#141618')});
tile('clock',p=>{blob(p,8,8,6.4,6.4,(x,y,d)=>d>.66?'#c8981e':y<8?'#5a9ae8':'#1e2a58');p(8,5,'#ffe070');p(7,5,'#ffe070');p(8,10,'#e4e8f0');p(7,8,'#fff');p(8,8,'#fff');outline(p,'#2a1c08')});
tile('snowball',(p,r)=>{blob(p,8,8,4.8,4.8,(x,y,d)=>sh([238,244,252],(d>.7?-34:x+y<13?8:-6)+(r()-.5)*8));outline(p,'#5a6a80')});
tile('spawn_egg',(p,r)=>{blob(p,8,8.4,5,6.2,(x,y,d)=>[...sh([226,226,226],(d>.72?-40:x+y<14?26:0)+(r()-.5)*10),TINT]);for(const[x,y]of[[6,5],[7,5],[6,6],[10,7],[10,8],[9,8],[5,10],[6,10],[6,11],[9,12],[10,12],[8,3]])p(x,y,'#3c3430');outline(p,'#2a241f')});
tile('egg',(p,r)=>{blob(p,8,8.6,4.2,5.4,(x,y,d)=>sh([232,214,180],(d>.72?-36:x+y<14?14:0)+(r()-.5)*8));outline(p,'#4a3a24')});
tile('bowl',(p,r)=>{for(let y=8;y<13;y++){const w=6.4-(y-8)*.9;for(let x=0;x<16;x++)if(Math.abs(x-7.5)<w)p(x,y,y===8?'#5a3c1e':sh([140,98,52],(r()-.5)*14+(x<6?14:0)))}outline(p,'#24160a')});
const stew=(n,c,d)=>tile(n,(p,r)=>{for(let y=7;y<13;y++){const w=6.4-Math.max(0,y-8)*.9;for(let x=0;x<16;x++)if(Math.abs(x-7.5)<w)p(x,y,y<9?(r()<.3?d:c):sh([140,98,52],(r()-.5)*14+(x<6?14:0)))}outline(p,'#24160a')});
stew('mushroom_stew','#c09068','#d84a3a');stew('beet_soup','#a8243c','#d05060');stew('rabbit_stew','#b8743c','#ee9a3a');
// food
const steakT=(n,c,f)=>tile(n,(p,r)=>{blob(p,8.4,7.6,6,4.8,(x,y,d)=>d>.76?sh(c,-50):d>.5&&d<.63?f:sh(c,(r()-.5)*26+(x+y<13?14:0)));for(const[x,y]of[[3,11],[2,12],[3,12],[2,13]])p(x,y,'#f2ecdc');outline(p,'#22100a')});
steakT('pork',[236,130,130],'#ffd8d0');steakT('cooked_pork',[186,118,66],'#e8c490');steakT('beef',[204,52,48],'#f4b8a8');steakT('steak',[128,70,40],'#bc8456');steakT('mutton',[218,98,88],'#fcdcd2');steakT('cooked_mutton',[148,90,52],'#d8a870');
const legT=(n,c)=>tile(n,(p,r)=>{blob(p,9.6,6.4,4.8,4.4,(x,y,d)=>sh(c,(d>.74?-46:x+y<14?20:0)+(r()-.5)*20));for(const[x,y]of[[5,10],[4,11],[3,12],[5,11],[4,12],[2,12],[3,13]])p(x,y,'#f2ecdc');outline(p,'#22140a')});
legT('chicken',[242,190,170]);legT('cooked_chicken',[190,122,60]);legT('rabbit',[232,150,140]);legT('cooked_rabbit',[170,104,60]);
const fishT=(n,c,b)=>tile(n,(p,r)=>{blob(p,8.6,7.6,5.6,3,(x,y,d)=>sh(y>8?hex(b):hex(c),(d>.7?-28:0)+(r()-.5)*16));for(const[x,y]of[[2,5],[2,6],[3,6],[3,7],[2,9],[2,10],[3,8],[3,9]])p(x,y,sh(hex(c),-16));p(12,7,'#101010');outline(p,'#161a20')});
fishT('cod','#b89a70','#e2d2b0');fishT('cooked_cod','#c88e4c','#e8c088');fishT('salmon','#c24a44','#7e9a84');fishT('cooked_salmon','#d8763e','#eaa468');fishT('puffer','#f0c840','#f6efd8');fishT('tropical','#f08a30','#f8f8f4');
const appleT=(n,c,hl)=>tile(n,(p,r)=>{blob(p,8,9.4,5.2,4.9,(x,y,d)=>sh(c,(d>.74?-52:0)+(r()-.5)*18));for(const[x,y]of[[5,7],[5,8],[6,6]])p(x,y,hl);p(8,4,'#5c3c1c');p(8,3,'#5c3c1c');p(9,3,'#4aaa34');p(10,2,'#4aaa34');p(10,3,'#328222');outline(p,'#200a06')});
appleT('apple',[216,42,38],'#ffb8b0');appleT('gold_apple',[250,212,52],'#fffbd0');
tile('bread',(p,r)=>{for(let i=0;i<10;i++)for(let k=-2;k<=2;k++){const x=3+i+(k>0?k:0)*.5,y=12-i+k*.9;p(x,y,sh([206,142,66],(k<-1?24:k>1?-40:0)+(i%3===1&&k<1?22:0)+(r()-.5)*12))}outline(p,'#3a1e0a')});
tile('rotten',(p,r)=>{blob(p,8,8,6,4.4,(x,y,d)=>d>.76?'#4a3a20':r()<.16?'#5a2c1c':sh([142,120,66],(r()-.5)*50));outline(p,'#1a140a')});
const rootT=(n,c,leaf)=>tile(n,(p,r)=>{for(let i=0;i<9;i++){const w=(9-i)*.32+.5;for(let k=-3;k<=3;k++)if(Math.abs(k)<=w)p(11-i+k*.7,5+i+k*.7,sh(c,(k<0?20:k>0?-22:0)+(i%3===1?-18:0)))}for(const[x,y]of[[12,3],[13,2],[11,2],[13,4],[12,2],[14,3]])p(x,y,leaf);outline(p,'#2a1206')});
rootT('carrot',[242,136,36],'#4cae3a');rootT('gold_carrot',[252,214,64],'#e8d060');rootT('beetroot',[168,36,60],'#4a8a34');
const potT=(n,c)=>tile(n,(p,r)=>{blob(p,8,8.4,5.6,4.4,(x,y,d)=>sh(c,(d>.74?-46:x+y<13?16:0)+(r()-.5)*18));for(const[x,y]of[[6,7],[10,9],[8,10],[9,6]])p(x,y,sh(c,-44));outline(p,'#2a1a0a')});
potT('potato',[206,166,92]);potT('baked_potato',[186,122,54]);potT('bad_potato',[150,176,84]);
tile('melon_slice',p=>{for(let y=3;y<13;y++)for(let x=2;x<14;x++){const d=Math.hypot(x-13,y-3);if(d<10.4)p(x,y,d>9?'#3e7a2a':d>8?'#cde6a0':'#e84a40')}for(const[x,y]of[[9,6],[11,8],[8,9],[12,5]])p(x,y,'#2a1410');outline(p,'#1a240e')});
tile('cookie',(p,r)=>{blob(p,8,8.5,5.4,5,(x,y,d)=>sh([206,144,78],(d>.74?-44:0)+(r()-.5)*16));for(const[x,y]of[[6,6],[10,7],[7,10],[10,11],[5,9]]){p(x,y,'#5a3018');p(x+1,y,'#4a2612')}outline(p,'#2c180a')});
tile('pie',(p,r)=>{for(let y=6;y<13;y++){const w=y<9?6.4:6.4-(y-8)*.7;for(let x=0;x<16;x++)if(Math.abs(x-7.5)<w)p(x,y,y<8?sh([232,150,56],(r()-.5)*16):sh([214,160,90],(x%2?-14:0)+(r()-.5)*10))}outline(p,'#3a1e0a')});
tile('cake_item',(p,r)=>{for(let y=5;y<13;y++)for(let x=2;x<14;x++)p(x,y,y<8?'#f8f4ec':y===8&&r()<.5?'#f8f4ec':sh([184,120,62],(r()-.5)*14));for(const x of[4,7,10])p(x,5,'#d42a2a');outline(p,'#3a2210')});
tile('spider_eye',(p,r)=>{blob(p,8,8.5,5,4.6,(x,y,d)=>d>.74?'#5a1420':d<.2?'#1a060a':sh([178,34,52],(r()-.5)*26));p(6,6,'#f4a0a8');outline(p,'#16060a')});
const seedT=(n,a,b)=>tile(n,p=>{for(const[x,y]of[[4,6],[8,4],[11,7],[6,10],[10,11],[13,10],[7,7],[4,12]]){p(x,y,a);p(x+1,y,b);p(x,y+1,b)}outline(p,'#1a1a0c')});
seedT('wheat_seeds','#8ac04c','#4c8a2c');seedT('melon_seeds','#4a4038','#2a221c');seedT('pumpkin_seeds','#f0e8cc','#c8bc94');seedT('beet_seeds','#c49468','#8a5c38');
tile('wheat',p=>{for(let k=0;k<4;k++)for(let i=0;i<11;i++){const x=3+k*2+i*.45,y=14-i;p(x,y,i>6?'#ecc858':'#c09a40');if(i>6)p(x+1,y,'#d8ac3c')}for(let x=4;x<12;x++)p(x,10,'#8a6420');outline(p,'#2e220a')});
tile('cane_item',p=>{for(let k=0;k<3;k++)for(let y=2;y<14;y++){const x=4+k*3;p(x,y+k-1,y%4===0?'#5e8e3e':'#a0cc6c');p(x+1,y+k-1,y%4===0?'#4a7430':'#74a848')}outline(p,'#1c2c10')});
tile('saddle',(p,r)=>{for(let y=5;y<12;y++)for(let x=3;x<13;x++)if(y<8||x<6||x>9)p(x,y,sh([142,76,40],(r()-.5)*16));p(4,12,'#b0b4ba');p(11,12,'#b0b4ba');outline(p,'#24100a')});
tile('bottle',p=>{for(let y=3;y<6;y++){p(7,y,'#c8dce4');p(8,y,'#c8dce4')}blob(p,8,10,4.2,4.2,(x,y,d)=>d>.66?'#c8dce4':[180,206,216,90]);outline(p,'#28343a')});
tile('potion',p=>{for(let y=3;y<6;y++){p(7,y,'#c8dce4');p(8,y,'#c8dce4')}each((x,y)=>{const d=((x+.5-8)/4.2)**2+((y+.5-10)/4.2)**2;if(d<1)d>.66?p(x,y,'#c8dce4'):p(x,y,y<8?[236,236,236]:[206,206,206],TINT)});p(6,9,'#ffffff');outline(p,'#28343a')});
// door, bed and other blocks that show a drawn picture in the inventory
for(const w of WOOD)tile(w.k+'_door_i',(p,r)=>{for(let y=1;y<15;y++)for(let x=4;x<12;x++)p(x,y,sh(w.plank,x===4||x===11||y===1||y===14||y===7?-34:(r()-.5)*12));for(const a of[6,9])for(let y=3;y<6;y++)p(a,y,'#33260f');p(10,9,'#d0d2d6');outline(p,'#1e140a')});
tile('iron_door_i',(p,r)=>{for(let y=1;y<15;y++)for(let x=4;x<12;x++)p(x,y,sh([208,210,212],x===4||x===11||y===1||y===14?-46:(r()-.5)*8));for(const a of[6,9])for(let y=3;y<6;y++)p(a,y,'#33363a');p(10,9,'#3a3a3c');outline(p,'#1a1c1e')});
tile('bed_item',(p,r)=>{for(let y=6;y<11;y++)for(let x=1;x<15;x++)x<5?p(x,y,sh([242,240,234],(r()-.5)*8-(y>9?20:0))):p(x,y,sh([212,212,212],(r()-.5)*20-(y>9?30:0)),TINT);for(let x=1;x<15;x++)p(x,11,'#8a6034');for(const x of[1,2,13,14])for(let y=12;y<14;y++)p(x,y,'#64441f');outline(p,'#24160a')});
tile('sign_item',(p,r)=>{for(let y=3;y<10;y++)for(let x=2;x<14;x++)p(x,y,sh(WOOD[0].plank,(y%3===2?-26:0)+(r()-.5)*12));for(const y of[5,7])for(let x=4;x<12;x++)if(x%4)p(x,y,'#33240f');for(let y=10;y<15;y++){p(7,y,'#8e6636');p(8,y,'#64441f')}outline(p,'#24160a')});
tile('repeater_i',p=>{for(let y=9;y<12;y++)for(let x=1;x<15;x++)p(x,y,y===11?'#76777a':'#a8a9ab');for(const x of[4,11]){for(let y=5;y<9;y++)p(x,y,'#8e6636');p(x,4,'#ff4a30')}outline(p,'#17181a')});
tile('lever_i',p=>{for(let i=0;i<8;i++){p(7+(i>>1),10-i,'#9a7040');p(8+(i>>1),10-i,'#64441f')}for(let y=11;y<14;y++)for(let x=4;x<12;x++)p(x,y,(x+y)%3?'#808286':'#a0a2a6');outline(p,'#17120e')});
tile('lantern_i',p=>{for(let y=6;y<14;y++)for(let x=5;x<11;x++)p(x,y,x===5||x===10||y===6||y===13?'#3c4048':y<10?'#ffd66a':'#ffae3a');for(let x=6;x<10;x++)p(x,5,'#565b66');for(const[x,y]of[[7,2],[8,2],[6,3],[9,3],[7,4],[8,4]])p(x,y,'#565b66');outline(p,'#101216')});
tile('campfire_i',p=>{for(let i=0;i<10;i++){p(3+i,13-(i>>2),'#7a5430');p(3+i,14-(i>>2),'#54381e');p(12-i,13-(i>>2),'#8a6238')}for(let y=3;y<11;y++)for(let x=5;x<11;x++){const w=(y-2)*.45;if(Math.abs(x-7.5)<w)p(x,y,y<6?'#ff8a24':y<9?'#ffb63a':'#fff0a0')}outline(p,'#1c0e06')});
// armour
const ARMART={helmet:['................','................','................','....111111......','...12222223.....','..1222222223....','..1222222223....','..122....223....','..12......23....','..12......23....','..13......33....'],
 chest:['................','..111....111....','.12223..12223...','.122222222223...','.122222222223...','..1222222223....','...12222223.....','...12222223.....','...12222223.....','...12222223.....','...12222223.....','...12222233.....','...33333333.....'],
 legs:['................','...11111111.....','...12222223.....','...12222223.....','...12233223.....','...1223.1223....','...1223.1223....','...1223.1223....','...1223.1223....','...1223.1223....','...1223.1223....','...3333.3333....'],
 boots:['................','................','................','................','................','..111...111.....','..123...123.....','..123...123.....','..1223..1223....','.12223..12223...','.12223..12223...','.33333..33333...']};
const ARMC={leather:[[196,120,72],[158,88,48],[106,54,28]],iron:METAL.iron,gold:METAL.gold,diamond:METAL.diamond};
for(const m in ARMC)for(const t in ARMART)tile(m+'_'+t,p=>{const[a,b,c]=ARMC[m];art(p,ARMART[t],{1:a,2:b,3:c},t==='boots'||t==='chest'?1:1,1);outline(p,'#17120e')});
for(const m in ARMC)tile('arm_'+m,(p,r)=>{const[a,b,c]=ARMC[m];each((x,y)=>p(x,y,sh(b,(y===0?26:y===1?10:y===5||y===11?-30:y===6||y===12?12:0)+(x===3||x===4?8:0)+(r()-.5)*14)))});
for(const[n,t]of[['helmet','투구'],['chest','흉갑'],['legs','레깅스'],['boots','부츠'],['shield','방패']])if(n!=='shield')tile('ph_'+n,p=>{art(p,ARMART[n],{1:'#6a5a4a',2:'#4c4036',3:'#6a5a4a'},1,1)});
tile('ph_shield',p=>{for(let y=1;y<15;y++){const w=y<9?6:6-(y-8)*.9;for(let x=0;x<16;x++)if(Math.abs(x-7.5)<w)p(x,y,Math.abs(x-7.5)>w-1.1||y===1?'#6a5a4a':'#4c4036')}});
tile('ph_lapis',p=>{blob(p,8,8.5,5.4,4.6,(x,y,d)=>d>.7?'#6a5a4a':'#4c4036')});
// particles and small sprites
tile('rain',(p,r)=>{for(const x of[2,7,12]){const y0=r()*16|0,n=6+(r()*6|0);for(let i=0;i<n;i++)p(x,(y0+i)%16,[150,178,232,i<2?80:165])}},1);
tile('snowf',(p,r)=>{for(let k=0;k<6;k++){const x=r()*15|0,y=r()*15|0,b=r()<.35;p(x,y,[250,252,255,235]);if(b){p(x+1,y,[240,246,255,200]);p(x,y+1,[240,246,255,200])}}},1);
tile('blob',p=>each((x,y)=>{const d=Math.hypot(x-7.5,y-7.5)/7.6;p(x,y,[0,0,0,d<1?Math.round(255*(1-d*d)):0])}),1);
tile('flake',p=>{for(const[x,y]of[[7,7],[8,7],[7,8],[8,8],[6,7],[9,8],[7,6],[8,9]])p(x,y,'#ffffff')});
tile('orb',p=>{blob(p,8,8,5.4,5.4,(x,y,d)=>d>.68?'#4a9a14':x+y<14?'#f0ff80':'#90ec2c')});
tile('crit',p=>{for(let i=3;i<13;i++){p(i,7,'#fff4a0');p(7,i,'#fff4a0')}for(const[x,y]of[[5,5],[10,10],[5,10],[10,5]])p(x,y,'#ffe060');p(7,7,'#ffffff')});
tile('puff',(p,r)=>{blob(p,8,8,6,6,(x,y,d)=>r()<d*.5?[0,0,0,0]:sh([232,232,232],(r()-.5)*30))});
tile('smoke',(p,r)=>{blob(p,8,8,6,6,(x,y,d)=>r()<d*.5?[0,0,0,0]:sh([86,84,84],(r()-.5)*40))});
for(const[n,k,r,w,d]of[['heart','#4a0408','#ff1616','#ffd0d0','#b80f12'],['heart_d','#1c0204','#7a0a0e','#a83a3a','#4a0608']])tile(n,p=>art(p,['.kk...kk.','krrk.krrk','krwrkrrrk','krrrrrrrk','krrrrrrdk','.krrrrdk.','..krrdk..','...kdk...','....k....'],{k,r,w,d},3,3));
tile('angry',p=>art(p,['..kk..kk..','.k..kk..k.','.k......k.','..k....k..','.k......k.','.k..kk..k.','..kk..kk..'],{k:'#5a6470'},3,4));
tile('flame',p=>{for(let y=3;y<13;y++)for(let x=4;x<12;x++){const w=y<8?(y-2)*.55:(13-y)*.8;if(Math.abs(x-7.5)<w)p(x,y,y<6?'#ff8a24':y<9?'#ffc23a':'#fff6c0')}});
tile('bubble',p=>{for(let a=0;a<24;a++){const q=a/24*6.283;p(7.5+Math.cos(q)*4.5+.5,7.5+Math.sin(q)*4.5+.5,'#cfe8ff')}p(6,5,'#ffffff');p(5,6,'#ffffff')});
tile('splash',p=>{for(const[x,y]of[[7,7],[8,7],[7,8],[8,8],[7,6]])p(x,y,'#9cc4ff')});
tile('sweep',p=>{for(let a=0;a<60;a++){const q=-.4+a/60*2.4;for(let k=0;k<3;k++)p(3+Math.cos(q)*(10-k),13-Math.sin(q)*(10-k),k?'#ffffff':'#d8dce0')}});
tile('spark',p=>{p(7,7,'#ffffff');p(8,8,'#ffffff');p(7,8,'#fff');p(8,7,'#fff')});
tile('note_p',p=>{art(p,['..kkk','..k.k','..k..','.kk..','kkk..','.k...'],{k:[220,220,220]},5,5);each((x,y)=>{if(p.has(x,y))p(x,y,[230,230,230],TINT)})});
tile('white',p=>each((x,y)=>p(x,y,'#ffffff')));
tile('gray',p=>each((x,y)=>p(x,y,[214,214,214],TINT)));
tile('glint',(p,r)=>{const f=field(r,3,3);each((x,y)=>p(x,y,[f[y*16+x]*255,f[y*16+x]*255,f[y*16+x]*255]))});
// --- creatures: faces are drawn at one pixel per 1/16 block ---
const skin=(n,c,a=22,L)=>tile(n,(p,r)=>{const f=field(r,1,1);each((x,y)=>p(x,y,sh(c,L?pick(f[y*16+x],L):(f[y*16+x]-.5)*a)))});
const skinT=(n,c,a=22)=>tile(n,(p,r)=>{const f=field(r,1,1);each((x,y)=>p(x,y,sh(c,(f[y*16+x]-.5)*a),TINT))});
const faceT=(n,base,rows,pal)=>tile(n,p=>{p.copy(base);art(p,rows,pal)});
skin('pig',[240,170,168]);faceT('pig_face','pig',['........','........','........','wk....kw','..ssss..','..sNNs..','..ssss..','........'],{w:'#ffffff',k:'#2a1a1c',s:'#f8c4c2',N:'#a85a5c'});skin('hoof',[150,96,92],16);
tile('cow',(p,r)=>{const cs=[];for(let k=0;k<4;k++)cs.push([r()*16,r()*16,2+r()*2.6]);const f=field(r,1,1);each((x,y)=>p(x,y,cs.some(([a,b,q])=>{let dx=Math.abs(x-a),dy=Math.abs(y-b);dx=Math.min(dx,16-dx);dy=Math.min(dy,16-dy);return dx*dx+dy*dy<q*q})?sh([238,232,222],(f[y*16+x]-.5)*14):sh([110,66,40],(f[y*16+x]-.5)*24)))});
skin('cow_h',[110,66,40],20);faceT('cow_face','cow_h',['...ww...','...ww...','wk.ww.kw','...ww...','..pppp..','.pppppp.','.pkppkp.','..pppp..'],{w:'#eee8de',k:'#1c1210',p:'#e4b4a4'});skin('horn',[226,216,190],14);skin('udder',[240,180,176],10);
tile('fleece',(p,r)=>{const f=field(r,1,1);each((x,y)=>p(x,y,sh([232,232,232],((x*3+y*5)%7===0?-26:0)+(f[y*16+x]-.5)*24),TINT))});
skin('sheep_s',[226,206,186],14);faceT('sheep_face','sheep_s',['........','........','wk....kw','........','........','...pp...','........','........'],{w:'#ffffff',k:'#1c1614',p:'#d08a8a'});
skin('chick',[246,246,242],14);faceT('chick_face','chick',['....','....','k..k','yyyy','yyyy','.rr.'],{k:'#16161a',y:'#f0b428',r:'#d42c24'});skin('beak',[240,178,40],14);skin('wattle',[212,44,36],10);skin('chick_leg',[232,164,44],16);
skin('zombie',[104,152,92],0,[[.2,-20],[.4,-4],[.4,10]]);faceT('zombie_face','zombie',['........','........','........','.kk..kk.','.kr..rk.','...nn...','..kkkk..','..k..k..'],{k:'#1c2818',r:'#ffb02e',n:'#7ca06c'});
skin('zomb_shirt',[122,96,66],0,[[.24,-20],[.4,-3],[.36,9]]);skin('zomb_pants',[70,66,60],0,[[.24,-14],[.4,-2],[.36,8]]);
skin('bone_s',[212,210,200],0,[[.2,-26],[.4,-4],[.4,10]]);faceT('skel_face','bone_s',['........','........','.kk..kk.','.kk..kk.','...kk...','........','.kwkwkw.','........'],{k:'#1c1c20',w:'#f0eee4'});tile('ribs',(p,r)=>{p.copy('bone_s');for(let y=1;y<12;y+=3)for(let x=1;x<7;x++)p(x,y,x===3||x===4?'#d4d2c8':'#3a3a40')});
skin('spider',[66,52,60],0,[[.2,-18],[.4,-3],[.4,12]]);tile('spider_back',(p,r)=>{p.copy('spider');for(let y=2;y<12;y+=3)for(let x=3;x<8;x++)p(x,y,sh([196,150,60],(r()-.5)*26))});faceT('spider_face','spider',['........','.g....g.','........','gg.gg.gg','gg.gg.gg','........','..f..f..','..f..f..'],{g:'#8cf060',f:'#d8d4c8'});
skinT('wolf',[214,214,214],26);faceT('wolf_face','wolf',['......','kw..wk','......','.nkkn.','......','......'],{k:'#1a1614',w:'#ffffff',n:'#d8d0c4'});skin('wolf_n',[226,218,206],14);
skinT('rabbit_s',[214,214,214],26);faceT('rabbit_face','rabbit_s',['.....','k...k','..p..','.www.'],{k:'#1a1210',p:'#f0a0a8',w:'#f4f0ea'});
skin('squid',[52,92,128],0,[[.2,-16],[.4,-3],[.4,12]]);faceT('squid_face','squid',['............','............','............','............','............','............','.ww......ww.','.wk......kw.','............'],{k:'#0e1418',w:'#e8f4f4'});
skin('puff_s',[156,96,168],0,[[.2,-20],[.4,-3],[.4,12]]);
tile('puff_cap',(p,r)=>{p.copy('puff_s');for(const[x,y]of[[2,2],[7,1],[11,4],[4,7],[9,9],[13,11],[2,12],[7,13]])for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])p(x+a,y+b,sh([244,226,170],(r()-.5)*20))});
skin('puff_stem',[232,218,196],18);faceT('puff_face','puff_stem',['........','.kk..kk.','.kg..gk.','........','..k..k..','...kk...','........','........'],{k:'#3a2440',g:'#ff6ad0'});skin('puff_foot',[126,96,84],16);
tile('slime',(p,r)=>{const f=field(r,2,2);each((x,y)=>p(x,y,sh([112,176,236],(f[y*16+x]-.5)*24),150))},1);skin('slime_core',[78,132,206],22);faceT('slime_face','slime_core',['kk..kk','kw..kw','......','......','..kk..','......'],{k:'#122038',w:'#ffffff'});
skin('villager',[206,150,116],14);faceT('villager_face','villager',['........','.bb..bb.','.wk..kw.','...nn...','...nn...','..mmmm..','........','........'],{b:'#5a3c24',w:'#ffffff',k:'#3a6a2a',n:'#b47c5c',m:'#8a4a3a'});
skinT('robe',[212,212,212],24);skin('villager_h',[118,78,44],20);
skin('drown',[92,150,140],0,[[.2,-20],[.4,-4],[.4,10]]);
// the player: an explorer with an orange jacket, dark navy hair and a striped scarf
skin('p_skin',[232,184,148],12);skin('p_hair',[44,50,82],0,[[.24,-14],[.4,-2],[.36,10]]);
faceT('p_face','p_skin',['hhhhhhhh','hhhhhhhh','hh.h..hh','h......h','.wg..gw.','........','...mm...','........'],{h:'#2e3456',w:'#ffffff',g:'#4a8a3a',m:'#b06a54'});
faceT('p_side','p_hair',['........','........','........','..sss...','.ssss...','.sssss..','ssssss..','sssssss.'],{s:'#e8b894'});
tile('p_shirt',(p,r)=>{const f=field(r,1,1);each((x,y)=>p(x,y,y<2?((x>>1)%2?'#f4efe2':'#c23a34'):y===9?'#4a3222':sh([232,132,46],(x===3||x===4?-34:0)+(f[y*16+x]-.5)*20)));p(3,9,'#e8c64a');p(4,9,'#e8c64a')});
tile('p_sleeve',(p,r)=>{const f=field(r,1,1);each((x,y)=>p(x,y,y>8?sh([232,184,148],(f[y*16+x]-.5)*10):y===8?'#f4efe2':sh([232,132,46],(f[y*16+x]-.5)*20)))});
tile('p_pants',(p,r)=>{const f=field(r,1,1);each((x,y)=>p(x,y,y>8?sh([92,62,40],(y===9?20:0)+(f[y*16+x]-.5)*16):sh([72,82,74],(f[y*16+x]-.5)*18)))});
tile('p_foot',(p,r)=>each((x,y)=>p(x,y,sh([70,46,30],(r()-.5)*14))));
