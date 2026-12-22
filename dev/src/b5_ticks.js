// ---------- Rules of the world ----------
const rules={keepInventory:false,noDrops:false,noMobs:false,noFire:false,stopTime:false,stopWeather:false},stats={};
// planned ticks: one per place and block, handled when their time comes
const planQ=new Map(),planP=new Map();
function plan(x,y,z,b,d){if(y<0||y>=H||!loaded(x,z))return;const k=gk(x,y,z)*256+b;if(planP.has(k))return;const t=tickN+Math.max(1,d);planP.set(k,t);let L=planQ.get(t);if(!L)planQ.set(t,L=[]);L.push(k)}
const near5=(x,z)=>loaded(x-6,z-6)&&loaded(x+6,z-6)&&loaded(x-6,z+6)&&loaded(x+6,z+6);
function runPlans(){const L=planQ.get(tickN);if(!L)return;planQ.delete(tickN);const lim=2500;if(L.length>lim){const r=L.splice(lim);let N=planQ.get(tickN+1);if(!N)planQ.set(tickN+1,N=[]);for(const k of r){planP.set(k,tickN+1);N.push(k)}}
  for(const k of L){planP.delete(k);const b=k%256,[x,y,z]=unpack(Math.floor(k/256));if(!loaded(x,z)||get(x,y,z)!==b)continue;if(!near5(x,z)){plan(x,y,z,b,20);continue}planned(x,y,z,b,metaAt(x,y,z))}}
function planned(x,y,z,b,m){switch(b){
  case WATER:case LAVA:fluidTick(x,y,z,b);break;case KELP:case SEAGRASS:flowOut(x,y,z,WATER,0);break;
  case FIRE:fireTick(x,y,z,m);break;case CACTUS:if(!cactusOk(x,y,z))popBlock(x,y,z);break;case SUGARCANE:if(!caneOk(x,y,z))popBlock(x,y,z);break;
  case BUTTON:if(m&8){setBlock(x,y,z,BUTTON,m&7);sfx('click',[x+.5,y+.5,z+.5],.4,{hi:.8});powerFrom(x,y,z,OPP[m&7])}break;case PLATE:plateTick(x,y,z,m);break;
  case REDTORCH:case REDTORCH_OFF:torchTick(x,y,z,b,m);break;case REPEATER:repTick(x,y,z,m);break;case LAMP_ON:if(!powered(x,y,z))setBlock(x,y,z,LAMP);break;
  default:if(GRAV[b]&&canFall(x,y,z)){setBlock(x,y,z,AIR);mkE('fall',[x+.5,y,z+.5],[0,0,0],FALLBOX,.98,{b,m})}}}
const canFall=(x,y,z)=>{if(y<=1)return false;const b=get(x,y-1,z);return b===AIR||b===FIRE||LIQ[b]===1||REPL[b]===1};
// ---------- changes next to a block ----------
const updQ=[];let updBusy=false;
function updateAround(x,y,z){updQ.push(gk(x,y,z));for(const d of DIRS){const nx=x+d[0],ny=y+d[1],nz=z+d[2];if(ny>=0&&ny<H&&nx>=0&&nz>=0&&nx<W&&nz<W)updQ.push(gk(nx,ny,nz))}if(!updBusy)runUpd()}
function runUpd(){updBusy=true;let i=0;try{for(;i<updQ.length&&i<60000;i++){const[x,y,z]=unpack(updQ[i]);if(loaded(x,z))changed(x,y,z)}}finally{updQ.length=0;updBusy=false}}
const under=(x,y,z)=>get(x,y-1,z);
const plantOk=(b,x,y,z)=>{const g=under(x,y,z);if(b===DEADBUSH)return PLANTSOIL(g)||g===SAND||g===RED_SAND||g===TERRACOTTA||g===TERRA_D;if(b===MUSH_B||b===MUSH_R)return fullSolid(g)&&(g===PODZOL||(lightAt(x,y,z)&15)<13&&(lightAt(x,y,z)>>4)<13||!loaded(x,z));return PLANTSOIL(g)};
const caneOk=(x,y,z)=>{const g=under(x,y,z);if(g===SUGARCANE)return true;if(!PLANTSOIL(g)&&g!==SAND&&g!==RED_SAND)return false;for(let f=0;f<4;f++){const b=get(x+F4[f][0],y-1,z+F4[f][1]);if(WLOG[b]||b===ICE||!loaded(x+F4[f][0],z+F4[f][1]))return true}return false};
const cactusOk=(x,y,z)=>{const g=under(x,y,z);if(g!==CACTUS&&g!==SAND&&g!==RED_SAND)return false;for(let f=0;f<4;f++){const b=get(x+F4[f][0],y,z+F4[f][1]);if(SOLID[b]||b===LAVA)return false}return !LIQ[get(x,y+1,z)]};
const vineKeep=(x,y,z,m)=>{let k=0;const up=get(x,y+1,z),um=metaAt(x,y+1,z);for(let f=0;f<4;f++)if(m>>f&1&&(FULLC[get(x+F4[f][0],y,z+F4[f][1])]||up===VINE&&um>>f&1||!loaded(x+F4[f][0],z+F4[f][1])))k|=1<<f;return k};
// may the block stay where it is
function stays(x,y,z,b,m){switch(b){
  case TORCH:case REDTORCH:case REDTORCH_OFF:{const s=TSUP[m]||TSUP[0];return sturdy(x+s[0],y+s[1],z+s[2],m?F2D[[0,1,2,3][m-1]]:2)}
  case LADDER:{const s=TSUP[m]||TSUP[1];return sturdy(x+s[0],y+s[1],z+s[2],F2D[m-1]??0)}
  case LEVER:case BUTTON:{const d=DIRS[OPP[m&7]]||DIRS[3];return sturdy(x+d[0],y+d[1],z+d[2],m&7)}
  case SIGN:return m&16?SOLID[get(x-F4[m&3][0],y,z-F4[m&3][1])]===1||get(x-F4[m&3][0],y,z-F4[m&3][1])===SIGN:SOLID[under(x,y,z)]===1||under(x,y,z)===SIGN;
  case RAIL:case GRAIL:{const q=RWAY[b===GRAIL?m&7:m],u=q&&(q[0][1]?q[0]:q[1][1]?q[1]:null);return(sturdy(x,y-1,z,2)||under(x,y,z)===GLOWSTONE)&&(!u||sturdy(x+u[0],y,z+u[2],2)||!loaded(x+u[0],z+u[2]))}
  case PLATE:case REDWIRE:case REPEATER:return sturdy(x,y-1,z,2)||under(x,y,z)===GLOWSTONE;case CARPET:return under(x,y,z)!==AIR;case SNOWLAYER:{const g=under(x,y,z);return FULLC[g]===1&&g!==ICE&&g!==PACKED_ICE||g===SNOWLAYER&&(metaAt(x,y-1,z)&7)===7||sturdy(x,y-1,z,2)}
  case LANTERN:return m&1?SOLID[get(x,y+1,z)]===1:SOLID[under(x,y,z)]===1;case CAKE:return SOLID[under(x,y,z)]===1;case CACTUS:return cactusOk(x,y,z);case SUGARCANE:return caneOk(x,y,z);
  case WHEAT:case CARROTS:case POTATOES:case BEETROOTS:case PUMPKIN_STEM:case MELON_STEM:return under(x,y,z)===FARMLAND;case LILYPAD:return get(x,y-1,z)===WATER||under(x,y,z)===ICE;case KELP:return under(x,y,z)===KELP||fullSolid(under(x,y,z));case SEAGRASS:return fullSolid(under(x,y,z));
  case VINE:return vineKeep(x,y,z,m)>0;case FIRE:return OPQ[under(x,y,z)]===1||sturdy(x,y-1,z,2)||fuelNear(x,y,z);
  case DOOR:case IRONDOOR:return m&8?get(x,y-1,z)===b:get(x,y+1,z)===b&&(sturdy(x,y-1,z,2)||SOLID[under(x,y,z)]===1&&OPQ[under(x,y,z)]===1);
  case BED2:{const f=F4[m&3],s=m&4?-1:1,n=get(x+f[0]*s,y,z+f[1]*s);return n===BED2||!loaded(x+f[0]*s,z+f[1]*s)}
  case PISTON_HEAD:{const d=DIRS[OPP[m&7]];return get(x+d[0],y+d[1],z+d[2])===PISTON}}
  if(PLANT[b])return plantOk(b,x,y,z);return true}
function changed(x,y,z){const b=get(x,y,z);if(b===AIR)return;const m=metaAt(x,y,z);
  if(LIQ[b]){if(b===LAVA&&lavaMeets(x,y,z,m))return;plan(x,y,z,b,b===LAVA?30:5);return}
  if(WLOG[b])plan(x,y,z,b,5);
  if((FRAG[b]||b===LADDER||b===SIGN||b===CARPET||b===LANTERN||b===CAKE||b===DOOR||b===IRONDOOR||b===BED2||b===PISTON_HEAD)&&!stays(x,y,z,b,m)){
    if(b===DOOR||b===IRONDOOR){if(m&8)setBlock(x,y,z,AIR);else popBlock(x,y,z);return}
    if(b===BED2){if(m&4)setBlock(x,y,z,AIR);else popBlock(x,y,z);return}if(b===FIRE||b===PISTON_HEAD){setBlock(x,y,z,AIR);return}popBlock(x,y,z);return}
  switch(b){
    case CACTUS:if(!cactusOk(x,y,z))plan(x,y,z,CACTUS,1);break;
    case VINE:{const k=vineKeep(x,y,z,m);if(k!==m)setBlock(x,y,z,VINE,k);break}
    case FARMLAND:case PATH:{const u=get(x,y+1,z);if(OPQ[u]||u===STAIRS_W||u===STAIRS_S||u===SLAB_P||u===SLAB_S)setBlock(x,y,z,DIRT);break}
    case SNOWGRASS:if(GEN===2){const u=get(x,y+1,z);if(u!==SNOWLAYER&&u!==SNOWBLOCK)setBlock(x,y,z,GRASS,0,1)}break;case GRASS:{const u=get(x,y+1,z);if(u===SNOWLAYER||u===SNOWBLOCK)setBlock(x,y,z,SNOWGRASS,0,1);break}
    case PUMPKIN_STEM:case MELON_STEM:if(m&8){const f=F4[m>>4&3];if(get(x+f[0],y,z+f[1])!==(b===PUMPKIN_STEM?PUMPKIN:MELON)&&loaded(x+f[0],z+f[1]))setBlock(x,y,z,b,7)}break;
    case CHEST:{const p=m&24;if(p){const[dx,dz]=chestSide(m);if(loaded(x+dx,z+dz)&&!(get(x+dx,y,z+dz)===CHEST&&(metaAt(x+dx,y,z+dz)&24)===(24-p)&&(metaAt(x+dx,y,z+dz)&7)===(m&7)))setBlock(x,y,z,CHEST,m&~24)}break}
    case REDWIRE:wireAt(x,y,z);break;case REDTORCH:case REDTORCH_OFF:if(torchWant(x,y,z,m)!==(b===REDTORCH))plan(x,y,z,b,2);break;
    case REPEATER:if(repIn(x,y,z,m)!==!!(m&16))plan(x,y,z,b,((m>>2&3)+1)*2);break;case LAMP:if(powered(x,y,z))setBlock(x,y,z,LAMP_ON);break;case LAMP_ON:if(!powered(x,y,z))plan(x,y,z,b,4);break;
    case TNT:if(powered(x,y,z)){setBlock(x,y,z,AIR);primeTNT(x,y,z)}break;case NOTE:{const p=powered(x,y,z)?1:0;if(p!==(m>>5&1)){setBlock(x,y,z,NOTE,m&31|p<<5,1);if(p)playNote(x,y,z,m&31)}break}
    case PISTON:pistonAt(x,y,z,m);break;case GRAIL:{const p=railOn(x,y,z,m&7);if(p!==!!(m&8)){setBlock(x,y,z,GRAIL,m^8);for(const f of F4)for(const q of[-1,1])if(get(x+f[0],y+q,z+f[1])===GRAIL)updQ.push(gk(x+f[0],y+q,z+f[1]))}break}
    case RAIL:{const p=powered(x,y,z),k=gk(x,y,z);if(p!==lastPow.has(k)){p?lastPow.add(k):lastPow.delete(k);turnRail(x,y,z,p)}break}
    case TRAPDOOR:case GATE:{const p=powered(x,y,z),k=gk(x,y,z);if(p!==lastPow.has(k)){p?lastPow.add(k):lastPow.delete(k);if(p!==!!(m&4)){setBlock(x,y,z,b,m^4,1);sfx(p?'dooropen':'doorclose',[x+.5,y+.5,z+.5],.7)}}break}
    case DOOR:case IRONDOOR:{const y0=m&8?y-1:y,p=powered(x,y0,z)||powered(x,y0+1,z),k=gk(x,y0,z);if(p!==lastPow.has(k)){p?lastPow.add(k):lastPow.delete(k);if(p!==!!(m&4))swingDoor(x,y0,z,p)}break}
    default:if(GRAV[b])plan(x,y,z,b,2)}}
const lastPow=new Set();
const chestSide=m=>{const f=D2F[m&7]<0?2:D2F[m&7],q=m&8?CW4[f]:CCW4[f];return F4[q]};
function swingDoor(x,y,z,open){const b=get(x,y,z),m=metaAt(x,y,z),u=metaAt(x,y+1,z);setBlock(x,y,z,b,open?m|4:m&~4,1);if(get(x,y+1,z)===b)setBlock(x,y+1,z,b,open?u|4:u&~4,1);sfx(b===IRONDOOR?(open?'irondoor':'irondoorc'):open?'dooropen':'doorclose',[x+.5,y+1,z+.5],.8)}
// a block that breaks on its own leaves its items
function popBlock(x,y,z,quiet){const b=get(x,y,z),m=metaAt(x,y,z);if(b===AIR)return;const wl=WLOG[b]&&b!==WATER;if(!rules.noDrops&&canHarvest(b,m,null))for(const[id,n]of dropsOf(b,m,null,{}))if(n>0)dropAt(id,n,x,y,z);if(!quiet){burst(b,m,x,y,z);blockSound('break',b,[x+.5,y+.5,z+.5],.6)}setBlock(x,y,z,wl?WATER:AIR)}
// things kept beside a block: chests, furnaces, signs
const tiles=new Map(),tk=(x,y,z)=>gk(x,y,z);
const KEEPT={[FURNACE]:1,[FURNACE_ON]:1,[SMOKER]:2,[SMOKER_ON]:2,[BLAST]:3,[BLAST_ON]:3,[CHEST]:4,[BARREL]:5,[SIGN]:6,[CAMPFIRE]:7};
function onReplaced(x,y,z,ob,om,nb){const k=gk(x,y,z);if(nb===FIRE&&ob!==FIRE)plan(x,y,z,FIRE,30+ri(10));if(KEEPT[ob]&&KEEPT[ob]!==KEEPT[nb]){const t=tiles.get(k);if(t||ob===CHEST&&om&32){const L=ob===CHEST&&om&32&&!t?lootChest(x,y,z):t.s||[t.in,t.fuel,t.out].filter(v=>v!==undefined);for(const s of L)if(s)spawnItem(s,[x+.5,y+.5,z+.5],[rr(-.06,.06),.2,rr(-.06,.06)]);if(t&&t.xp>=1)spawnXP([x+.5,y+.5,z+.5],fl(t.xp));tiles.delete(k);if(typeof ui!=='undefined'&&ui.at===k)closeUI()}}
  if(ob===FURNACE_ON||ob===SMOKER_ON||ob===BLAST_ON||ob===SPAWNER)if(nb!==ob&&!KEEPT[nb])lastPow.delete(k);
  if(ob===REDWIRE||ob===REDTORCH||ob===LEVER||ob===BUTTON||ob===PLATE||ob===REPEATER||ob===MINERAL&&om===5){if(nb!==REDTORCH&&nb!==REDTORCH_OFF)afterPower.push([x,y,z])}
  if(ob===PISTON&&om&8&&nb!==PISTON){const d=DIRS[om&7];if(get(x+d[0],y+d[1],z+d[2])===PISTON_HEAD)setBlock(x+d[0],y+d[1],z+d[2],AIR)}
  if(ob===PISTON_HEAD&&nb===AIR){const d=DIRS[OPP[om&7]],a=x+d[0],b=y+d[1],c=z+d[2];if(get(a,b,c)===PISTON&&metaAt(a,b,c)&8){setBlock(a,b,c,PISTON,metaAt(a,b,c)&~8,1);popBlock(a,b,c)}}
  if(nb===REDTORCH&&ob!==REDTORCH_OFF||nb===MINERAL||nb===REPEATER&&ob!==REPEATER)afterPower.push([x,y,z]);
  // leaves near a removed log or leaf may start to decay
  if((ob===LOG||ob===LEAVES)&&nb!==LOG&&nb!==LEAVES)for(const[a,b]of[[0,0],[7,0],[-7,0],[0,7],[0,-7]]){const c=chunkAt(x+a,z+b);if(c)c.decay=true}}
const afterPower=[];
// ---------- fluids ----------
const amtOf=m=>m===0||m>=8?8:8-m; // how full a cell is, 8 = source or falling
const isFl=(b,L)=>L===WATER?WLOG[b]===1:b===L,flM=(b,m)=>b===WATER||b===LAVA?m:0;
const holdsFl=b=>b===AIR||!SOLID[b]&&!LIQ[b]&&!WLOG[b]&&b!==SIGN&&b!==SUGARCANE||b===SNOWLAYER;
// what level a cell should have, -1 for none
function wantLevel(x,y,z,L){let mx=0,src=0;for(let f=0;f<4;f++){const nx=x+F4[f][0],nz=z+F4[f][1],b=get(nx,y,nz);if(!isFl(b,L))continue;const m=flM(b,metaAt(nx,y,nz));if(m===0)src++;const a=amtOf(m);if(a>mx)mx=a}
  if(L===WATER&&src>=2){const d=get(x,y-1,z);if(SOLID[d]&&FULLC[d]||isFl(d,L)&&flM(d,metaAt(x,y-1,z))===0)return 0}
  if(isFl(get(x,y+1,z),L))return 8;const k=mx-(L===WATER?1:2);return k<=0?-1:8-k}
const hole=(x,y,z,L)=>{const b=get(x,y-1,z);return y>0&&(isFl(b,L)||holdsFl(b))};
function slope(x,y,z,L,d,from){let best=1000;const lim=L===WATER?4:2;for(let f=0;f<4;f++){if(f===from)continue;const nx=x+F4[f][0],nz=z+F4[f][1],b=get(nx,y,nz);if(!(holdsFl(b)||isFl(b,L)&&flM(b,metaAt(nx,y,nz))!==0))continue;if(hole(nx,y,nz,L))return d;if(d<lim){const q=slope(nx,y,nz,L,d+1,OP4[f]);if(q<best)best=q}}return best}
function putFluid(x,y,z,L,m,down){const b=get(x,y,z);if(b!==AIR&&!LIQ[b]){if(L===LAVA)fizz(x,y,z);else popBlock(x,y,z,true)}
  if(L===LAVA&&down&&b===WATER){setBlock(x,y,z,STONE);fizz(x,y,z);return}setBlock(x,y,z,L,m)}
const fizz=(x,y,z)=>{sfx('fizz',[x+.5,y+.5,z+.5],.5);for(let i=0;i<8;i++)part('smoke',x+Math.random(),y+1.1,z+Math.random(),0,.02,0,14)};
const srcAround=(x,y,z,L)=>{let n=0;for(let f=0;f<4;f++){const b=get(x+F4[f][0],y,z+F4[f][1]);if(isFl(b,L)&&flM(b,metaAt(x+F4[f][0],y,z+F4[f][1]))===0)n++}return n};
function flowOut(x,y,z,L,m){const b=get(x,y-1,z),down=y>1&&(holdsFl(b)||L===LAVA&&b===WATER&&amtOf(m)>=4);
  if(down){const w=wantLevel(x,y-1,z,L);putFluid(x,y-1,z,L,w<0?8:w,true);if(srcAround(x,y,z,L)>=3)sides(x,y,z,L,m)}
  else if(m===0||!hole(x,y,z,L))sides(x,y,z,L,m)}
function sides(x,y,z,L,m){const a=m>=8?7:amtOf(m)-(L===WATER?1:2);if(a<=0)return;let best=1000;const G=[];
  for(let f=0;f<4;f++){const nx=x+F4[f][0],nz=z+F4[f][1],b=get(nx,y,nz),same=isFl(b,L);if(!(holdsFl(b)||same&&flM(b,metaAt(nx,y,nz))!==0))continue;const d=hole(nx,y,nz,L)?0:slope(nx,y,nz,L,1,OP4[f]);if(d<best){best=d;G.length=0}if(d<=best)G.push([nx,nz,same])}
  for(const[nx,nz,same]of G){if(same)continue;const w=wantLevel(nx,y,nz,L);if(w>=0)putFluid(nx,y,nz,L,w,false)}}
function fluidTick(x,y,z,L){let m=metaAt(x,y,z);if(m!==0){const w=wantLevel(x,y,z,L);if(w<0){setBlock(x,y,z,AIR);return}if(w!==m){m=w;setBlock(x,y,z,L,m);plan(x,y,z,L,L===WATER?5:30)}}flowOut(x,y,z,L,m)}
// lava touching water turns to stone
function lavaMeets(x,y,z,m){for(const d of[[0,1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]])if(WLOG[get(x+d[0],y+d[1],z+d[2])]){setBlock(x,y,z,m===0?OBSIDIAN:COBBLE);fizz(x,y,z);return true}return false}
// ---------- fire ----------
const fuelNear=(x,y,z)=>{for(const d of DIRS)if(FLAM[get(x+d[0],y+d[1],z+d[2])])return true;return false};
const rainNear=(x,y,z)=>{if(rainK<.2)return false;for(const[a,b]of[[0,0],...F4])if(skyOpen(x+a,y,z+b)&&rainsAt(x+a,y,z+b))return true;return false};
function burnBlock(x,y,z,ch,age){const b=get(x,y,z);if(!FBURN[b]||ri(ch)>=FBURN[b])return;if(b===TNT){setBlock(x,y,z,AIR);primeTNT(x,y,z);return}if(ri(age+10)<5&&!rainNear(x,y,z))setBlock(x,y,z,FIRE,Math.min(15,age+(ri(5)>>2)));else setBlock(x,y,z,AIR)}
function fireTick(x,y,z,age){if(rules.noFire){plan(x,y,z,FIRE,40);return}plan(x,y,z,FIRE,30+ri(10));const g=get(x,y-1,z);if(!stays(x,y,z,FIRE,age)){setBlock(x,y,z,AIR);return}if(g===MAGMA)return;
  if(rainNear(x,y,z)&&Math.random()<.2+age*.03){setBlock(x,y,z,AIR);sfx('fizz',[x,y,z],.3);return}const na=Math.min(15,age+(ri(3)>>1));if(na!==age){setBlock(x,y,z,FIRE,na,1)}
  if(!fuelNear(x,y,z)){if(!OPQ[g]||na>3)setBlock(x,y,z,AIR);return}if(na===15&&ri(4)===0&&!FLAM[g]){setBlock(x,y,z,AIR);return}
  for(const[d,c]of[[0,300],[1,300],[3,250],[2,250],[4,300],[5,300]])burnBlock(x+DIRS[d][0],y+DIRS[d][1],z+DIRS[d][2],c,na);
  for(let dy=-1;dy<=4;dy++)for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy&&!dz)continue;const X=x+dx,Y=y+dy,Z=z+dz;if(get(X,Y,Z)!==AIR)continue;let o=0;for(const d of DIRS)o=Math.max(o,FLAM[get(X+d[0],Y+d[1],Z+d[2])]);if(!o)continue;const c=dy>1?100+(dy-1)*100:100,l=(o+40+DIFF*7)/(na+30)|0;if(l>0&&ri(c)<=l&&!rainNear(X,Y,Z))light(X,Y,Z,Math.min(15,na+(ri(5)>>2)))}}
const light=(x,y,z,age=0)=>setBlock(x,y,z,FIRE,age);
// ---------- random ticks: grass, crops, trees, ice ----------
const MOIST=(x,y,z)=>{for(let dy=0;dy<=1;dy++)for(let dz=-4;dz<=4;dz++)for(let dx=-4;dx<=4;dx++)if(WLOG[get(x+dx,y+dy,z+dz)])return true;return false};
function growChance(b,x,y,z){let f=1;for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){let q=0;if(get(x+dx,y-1,z+dz)===FARMLAND)q=metaAt(x+dx,y-1,z+dz)>0?3:1;if(dx||dz)q/=4;f+=q}
  const X=get(x+1,y,z)===b||get(x-1,y,z)===b,Z=get(x,y,z+1)===b||get(x,y,z-1)===b;let D=X&&Z;if(!D)for(const a of[-1,1])for(const c of[-1,1])if(get(x+a,y,z+c)===b)D=true;return D?f/2:f}
const lit9=(x,y,z)=>lightNow(x,y,z)>=9||(lightAt(x,y,z)&15)>=9;
function treeAt(x,y,z,t,s){ // room first, then the tree
  const P=[];let ok=true;const put=(X,Y,Z,b,m)=>{if(Y>=H-1||Y<1){ok=false;return}P.push([X,Y,Z,b,m])};growTree(t,x,y-1,z,s,put);if(!ok)return false;const free=b=>b===AIR||b===LEAVES||b===VINE||b===SAPLING||REPL[b]===1&&!LIQ[b]||PLANT[b]===1;
  for(const[X,Y,Z,b]of P){if(!loaded(X,Z))return false;if(b===LOG&&!free(get(X,Y,Z))&&get(X,Y,Z)!==LOG)return false}const base=t===15?[[0,0],[1,0],[0,1],[1,1]]:[[0,0]];for(const[a,c]of base)setBlock(x+a,y,z+c,AIR,0,1);
  for(const[X,Y,Z,b,m]of P){const q=get(X,Y,Z);if(b===DIRT){if(q===GRASS||q===SNOWGRASS||q===FARMLAND||q===PODZOL)setBlock(X,Y,Z,DIRT)}else if(b===LOG){if(q!==LOG)setBlock(X,Y,Z,LOG,m)}else if(q===AIR||REPL[q]&&!LIQ[q])setBlock(X,Y,Z,b,m)}return true}
function growSapling(x,y,z,m,force){const w=m&7;if(!(m&8)){setBlock(x,y,z,SAPLING,m|8,1);if(!force)return true;return true}
  const s=ri(2**31)+1;if(w===5||w===2)for(const[a,c]of[[0,0],[-1,0],[0,-1],[-1,-1]]){const q=(i,j)=>get(x+a+i,y,z+c+j)===SAPLING&&(metaAt(x+a+i,y,z+c+j)&7)===w;if(q(0,0)&&q(1,0)&&q(0,1)&&q(1,1)&&w===5)return treeAt(x+a,y,z+c,15,s)}
  return treeAt(x,y,z,w===0&&Math.random()<.1?20:w,s)}
function leafAlive(x,y,z){ // is a log within six steps through leaves
  const seen=new Set([gk(x,y,z)]);let Q=[[x,y,z]];for(let d=0;d<6;d++){const N=[];for(const[a,b,c]of Q)for(const k of DIRS){const X=a+k[0],Y=b+k[1],Z=c+k[2],q=get(X,Y,Z);if(q===LOG||!loaded(X,Z))return true;if(q!==LEAVES)continue;const g=gk(X,Y,Z);if(seen.has(g))continue;seen.add(g);N.push([X,Y,Z])}Q=N}return false}
function cropTick(b,x,y,z,m,mx){if(m>=mx||!lit9(x,y,z))return;if(ri(fl(25/growChance(b,x,y,z))+1)===0)setBlock(x,y,z,b,m+1,1)}
function randomTick(x,y,z,b,m){switch(b){
  case GRASS:case SNOWGRASS:{const u=get(x,y+1,z);if(OPQ[u]||LIQ[u]||WLOG[u]||lightNow(x,y+1,z)<4&&OPA[u]>2){setBlock(x,y,z,DIRT);return}if(lightNow(x,y+1,z)<9)return;for(let i=0;i<4;i++){const X=x+ri(3)-1,Y=y+ri(5)-3,Z=z+ri(3)-1;if(get(X,Y,Z)===DIRT){const v=get(X,Y+1,Z);if(!OPQ[v]&&!LIQ[v]&&!WLOG[v]&&lightNow(X,Y+1,Z)>=4)setBlock(X,Y,Z,v===SNOWLAYER?SNOWGRASS:GRASS)}}return}
  case SAPLING:if(lit9(x,y,z)&&ri(7)===0)growSapling(x,y,z,m);return;case WHEAT:case CARROTS:case POTATOES:cropTick(b,x,y,z,m,7);return;case BEETROOTS:if(ri(3))cropTick(b,x,y,z,m,3);return;
  case PUMPKIN_STEM:case MELON_STEM:{if(m&8||!lit9(x,y,z)||ri(fl(25/growChance(b,x,y,z))+1))return;if(m<7){setBlock(x,y,z,b,m+1,1);return}const f=ri(4),X=x+F4[f][0],Z=z+F4[f][1],g=get(X,y-1,Z);if(get(X,y,Z)===AIR&&(PLANTSOIL(g))){setBlock(X,y,Z,b===PUMPKIN_STEM?PUMPKIN:MELON);setBlock(x,y,z,b,15|f<<4)}return}
  case FARMLAND:{if(MOIST(x,y,z)||rainK>.2&&skyOpen(x,y+1,z)&&rainsAt(x,y,z)){if(m<7)setBlock(x,y,z,b,7,1)}else if(m>0)setBlock(x,y,z,b,m-1,1);else{const u=get(x,y+1,z);if(!PLANT[u])setBlock(x,y,z,DIRT)}return}
  case CACTUS:case SUGARCANE:{if(!(b===CACTUS?cactusOk:caneOk)(x,y,z)){plan(x,y,z,b,1);return}if(get(x,y+1,z)!==AIR)return;let h=1;while(get(x,y-h,z)===b)h++;if(h>=3)return;if(m>=15){setBlock(x,y+1,z,b);setBlock(x,y,z,b,0,1)}else setBlock(x,y,z,b,m+1,1);return}
  case LEAVES:if(!(m&8)&&chunkAt(x,z).decay&&!leafAlive(x,y,z)){for(const[id,n]of dropsOf(LEAVES,m,null,{}))dropAt(id,n,x,y,z);setBlock(x,y,z,AIR)}return;
  case ICE:if((lightAt(x,y,z)&15)>11)setBlock(x,y,z,WATER);return;case SNOWLAYER:if((lightAt(x,y,z)&15)>11)popMelt(x,y,z);return;
  case LAVA:{if(rules.noFire)return;const n=ri(3);if(n>0){let X=x,Y=y,Z=z;for(let i=0;i<n;i++){X+=ri(3)-1;Y++;Z+=ri(3)-1;const q=get(X,Y,Z);if(q===AIR){if(fuelNear(X,Y,Z)){light(X,Y,Z);return}}else if(SOLID[q])return}}else for(let i=0;i<3;i++){const X=x+ri(3)-1,Z=z+ri(3)-1;if(get(X,y+1,Z)===AIR&&FLAM[get(X,y,Z)])light(X,y+1,Z)}return}
  case VINE:{if(ri(4))return;const f=ri(5);if(f===4&&get(x,y-1,z)===AIR)setBlock(x,y-1,z,VINE,m);return}
  case MUSH_B:case MUSH_R:{if(ri(25))return;let n=5;for(let dy=-1;dy<=1;dy++)for(let dz=-4;dz<=4;dz++)for(let dx=-4;dx<=4;dx++)if(get(x+dx,y+dy,z+dz)===b&&--n<=0)return;let X=x,Y=y,Z=z;for(let i=0;i<4;i++){const a=X+ri(3)-1,c=Y+ri(2)-ri(2),e=Z+ri(3)-1;if(get(a,c,e)===AIR&&plantOk(b,a,c,e)){X=a;Y=c;Z=e}}if(get(X,Y,Z)===AIR&&plantOk(b,X,Y,Z))setBlock(X,Y,Z,b);return}
  case KELP:if(Math.random()<.14&&get(x,y+1,z)===WATER&&metaAt(x,y+1,z)===0&&get(x,y+2,z)===WATER)setBlock(x,y+1,z,KELP);return}}
const popMelt=(x,y,z)=>setBlock(x,y,z,AIR);
function worldTick(){runPlans();
  // power that was cut when a part was removed
  while(afterPower.length){const[x,y,z]=afterPower.pop();powerFrom(x,y,z)}
  const cx=fl(pos[0])>>4,cz=fl(pos[2])>>4,R=Math.min(RD,8);for(const c of chunks.values()){if(!c.lit||Math.abs(c.cx-cx)>R||Math.abs(c.cz-cz)>R)continue;const bxx=c.cx<<4,bz=c.cz<<4;
    for(let s=0;s<8;s++)if(c.tick[s])for(let k=0;k<3;k++){const i=s<<12|ri(4096),b=c.b[i];if(RTICK[b])randomTick(bxx|i&15,i>>8,bz|i>>4&15,b,c.w[i])}
    if(ri(16)===0){const x=bxx+ri(16),z=bz+ri(16),y=topAt(x,z);if(y+1<H&&snowsAt(x,y,z)){if(get(x,y,z)===WATER&&metaAt(x,y,z)===0&&(lightAt(x,y,z)&15)<10&&edgeOf(x,y,z))setBlock(x,y,z,ICE);else if(rainK>.2&&(lightAt(x,y+1,z)&15)<10&&get(x,y+1,z)===AIR&&stays(x,y+1,z,SNOWLAYER,0))setBlock(x,y+1,z,SNOWLAYER)}else if(rainK>.2&&get(x,y,z)===CAULDRON&&rainsAt(x,y,z)&&metaAt(x,y,z)<3&&ri(20)===0)setBlock(x,y,z,CAULDRON,metaAt(x,y,z)+1)}
    if(thunK>.9&&Math.random()<1/100000)strike(bxx+ri(16),bz+ri(16))}
  furnTick()}
const edgeOf=(x,y,z)=>{for(const[a,b]of F4)if(get(x+a,y,z+b)!==WATER)return true;return false};
// ---------- furnaces and camp fires ----------
const FSPD=b=>b===FURNACE||b===FURNACE_ON?1:2,ONOF={[FURNACE]:FURNACE_ON,[SMOKER]:SMOKER_ON,[BLAST]:BLAST_ON},OFFOF={[FURNACE_ON]:FURNACE,[SMOKER_ON]:SMOKER,[BLAST_ON]:BLAST};
function smeltOf(b,s){if(!s)return null;const r=SMELT[s.id];if(!r)return null;const k=KEEPT[b];if(k===2&&!isFoodSmelt(s.id))return null;if(k===3&&!isOreSmelt(s.id))return null;return r}
function furnTick(){for(const[k,t]of tiles){if(t.t!=='f'&&t.t!=='c')continue;const[x,y,z]=unpack(k);if(!loaded(x,z))continue;const b=get(x,y,z);
    if(t.t==='c'){for(let i=0;i<4;i++){const s=t.s[i];if(!s)continue;if(++t.c[i]>=600){const r=SMELT[s.id];spawnItem({id:r?r[0]:s.id,n:1},[x+.5,y+.6,z+.5],[rr(-.05,.05),.15,rr(-.05,.05)]);t.s[i]=null;t.c[i]=0}}continue}
    if(!KEEPT[b])continue;const was=t.burn>0,sp=FSPD(b);if(t.burn>0)t.burn-=1;const r=smeltOf(b,t.in),fits=r&&(!t.out||t.out.id===r[0]&&!t.out.d&&t.out.n<maxStack(r[0]));
    if(t.burn<=0&&fits&&t.fuel){const f=fuelOf(t.fuel.id);if(f){t.burn=t.max=Math.round(f*20/sp);const lv=t.fuel.id===LBUCKET?BUCKET:0;if(--t.fuel.n<=0)t.fuel=lv?{id:lv,n:1}:null}}
    if(t.burn>0&&fits){t.cook+=1;if(t.cook>=200/sp){t.cook=0;if(t.out)t.out.n++;else t.out={id:r[0],n:1};t.xp=(t.xp||0)+r[1];if(--t.in.n<=0)t.in=null}}else if(t.cook>0)t.cook=t.burn>0?0:Math.max(0,t.cook-2);
    if(was!==t.burn>0){const nb=t.burn>0?ONOF[b]||b:OFFOF[b]||b;if(nb!==b)setBlock(x,y,z,nb,metaAt(x,y,z))}}}
// ---------- power ----------
// what a cell gives to its neighbour in direction d (0..15); strong = through the block it is fixed to
function gives(b,m,d){switch(b){case REDTORCH:return m===0?(d===3?0:15):(d===F2D[OP4[m-1]]?0:15);case LEVER:case BUTTON:return m&8?15:0;case PLATE:return m&8?15:0;case MINERAL:return m===5?15:0;case REPEATER:return m&16&&F2D[m&3]===d?15:0}return 0}
function givesStrong(b,m,d){switch(b){case REDTORCH:return d===2?15:0;case LEVER:case BUTTON:return m&8&&d===OPP[m&7]?15:0;case PLATE:return m&8&&d===3?15:0;case REPEATER:return m&16&&F2D[m&3]===d?15:0}return 0}
const strongIn=(x,y,z)=>{let p=0;for(let d=0;d<6;d++){const X=x+DIRS[d][0],Y=y+DIRS[d][1],Z=z+DIRS[d][2],b=get(X,Y,Z);if(b)p=Math.max(p,givesStrong(b,metaAt(X,Y,Z),OPP[d]))}return p};
// power a wire puts into the block next to it: the one below, and those it points at
function wirePoints(x,y,z,d){if(d===3)return true;if(d===2)return false;const ex=exW(REDWIRE,0,x,y,z)&15,f=D2F[d];if(!ex)return true;if(ex>>f&1)return true;const c=ex===1||ex===2||ex===4||ex===8;return c&&(ex>>OP4[f]&1)===1}
function blockPower(x,y,z,wires=true){let p=strongIn(x,y,z);if(wires)for(let d=0;d<6;d++){const X=x+DIRS[d][0],Y=y+DIRS[d][1],Z=z+DIRS[d][2];if(get(X,Y,Z)===REDWIRE){const m=metaAt(X,Y,Z)&15;if(m>p&&wirePoints(X,Y,Z,OPP[d]))p=m}}return p}
// power arriving from the cell in direction d
function fromDir(x,y,z,d,wires=true){const X=x+DIRS[d][0],Y=y+DIRS[d][1],Z=z+DIRS[d][2],b=get(X,Y,Z);if(!b)return 0;const m=metaAt(X,Y,Z);if(b===REDWIRE)return wires&&wirePoints(X,Y,Z,OPP[d])?m&15:0;let p=gives(b,m,OPP[d]);if(OPQ[b])p=Math.max(p,blockPower(X,Y,Z,wires));return p}
const powered=(x,y,z,skip=-1)=>{for(let d=0;d<6;d++)if(d!==skip&&fromDir(x,y,z,d)>0)return true;return false};
const torchWant=(x,y,z,m)=>{const s=TSUP[m]||TSUP[0],d=m===0?3:F2D[OP4[m-1]];return fromDir(x,y,z,d)===0||!SOLID[get(x+s[0],y+s[1],z+s[2])]};
const burnt=new Map();
function torchTick(x,y,z,b,m){const w=torchWant(x,y,z,m);if(w===(b===REDTORCH))return;const k=gk(x,y,z);if(w){const L=(burnt.get(k)||[]).filter(t=>tickN-t<60);if(L.length>=8){fizz(x,y,z);plan(x,y,z,b,160);return}}else{const L=(burnt.get(k)||[]).filter(t=>tickN-t<60);L.push(tickN);burnt.set(k,L);if(burnt.size>500)burnt.clear()}setBlock(x,y,z,w?REDTORCH:REDTORCH_OFF,m);powerFrom(x,y,z,2)}
const repIn=(x,y,z,m)=>fromDir(x,y,z,OPP[F2D[m&3]])>0;
function repLocked(x,y,z,m){for(const f of[CW4[m&3],CCW4[m&3]]){const X=x+F4[f][0],Z=z+F4[f][1];if(get(X,y,Z)===REPEATER){const q=metaAt(X,y,Z);if(q&16&&(q&3)===OP4[f])return true}}return false}
function repTick(x,y,z,m){if(repLocked(x,y,z,m))return;const w=repIn(x,y,z,m),on=!!(m&16);if(on&&!w)setBlock(x,y,z,REPEATER,m&~16);else if(!on){setBlock(x,y,z,REPEATER,m|16);if(!w)plan(x,y,z,REPEATER,((m>>2&3)+1)*2)}else return;powerFrom(x,y,z,F2D[m&3])}
// a source changed: the cells around it and around the block it is fixed to look again
function powerFrom(x,y,z,d){const A=[[x,y,z]];if(d!==undefined)A.push([x+DIRS[d][0],y+DIRS[d][1],z+DIRS[d][2]]);else for(const q of DIRS)A.push([x+q[0],y+q[1],z+q[2]]);for(const a of A)updateAround(...a)}
// the whole net of connected wires is worked out at once
let wireBusy=false;
function wireAt(x,y,z){if(wireBusy)return;const S=new Map(),Q=[[x,y,z]];S.set(gk(x,y,z),0);const link=(a,b,c)=>{const L=[];const up=OPQ[get(a,b+1,c)];for(let f=0;f<4;f++){const X=a+F4[f][0],Z=c+F4[f][1],n=get(X,b,Z);if(n===REDWIRE)L.push([X,b,Z]);else{if(!up&&SOLID[n]&&get(X,b+1,Z)===REDWIRE)L.push([X,b+1,Z]);if(!OPQ[n]&&get(X,b-1,Z)===REDWIRE)L.push([X,b-1,Z])}}return L};
  const N=[];while(Q.length){const c=Q.pop();N.push(c);if(N.length>1200)break;for(const q of link(...c)){const k=gk(...q);if(!S.has(k)){S.set(k,0);Q.push(q)}}}
  const B=Array.from({length:16},()=>[]);for(const c of N){let p=0;for(let d=0;d<6&&p<15;d++){const X=c[0]+DIRS[d][0],Y=c[1]+DIRS[d][1],Z=c[2]+DIRS[d][2],b=get(X,Y,Z);if(!b||b===REDWIRE)continue;p=Math.max(p,gives(b,metaAt(X,Y,Z),OPP[d]));if(OPQ[b])p=Math.max(p,strongIn(X,Y,Z))}if(p){S.set(gk(...c),p);B[p].push(c)}}
  for(let p=15;p>1;p--)for(const c of B[p]){if(S.get(gk(...c))!==p)continue;for(const q of link(...c)){const k=gk(...q);if(S.has(k)&&S.get(k)<p-1){S.set(k,p-1);B[p-1].push(q)}}}
  const ch=[];wireBusy=true;for(const c of N){const p=S.get(gk(...c));if(metaAt(...c)!==p){setBlock(...c,REDWIRE,p,1);ch.push(c)}}wireBusy=false;
  for(const c of ch){for(const d of DIRS){const X=c[0]+d[0],Y=c[1]+d[1],Z=c[2]+d[2];updQ.push(gk(X,Y,Z));if(OPQ[get(X,Y,Z)])for(const e of DIRS)if(Y+e[1]>=0&&Y+e[1]<H)updQ.push(gk(X+e[0],Y+e[1],Z+e[2]))}}if(ch.length&&!updBusy)runUpd()}
function pressPlate(x,y,z){const m=metaAt(x,y,z);if(!(m&8)){setBlock(x,y,z,PLATE,m|8);sfx('click',[x+.5,y,z+.5],.3,{hi:.8});powerFrom(x,y,z,3);plan(x,y,z,PLATE,20)}}
function plateTick(x,y,z,m){if(!(m&8))return;const on=p=>p[0]>x-.2&&p[0]<x+1.2&&p[2]>z-.2&&p[2]<z+1.2&&p[1]<y+.3&&p[1]>y-.2;if(on(pos)&&!pl.fly||mobs.some(q=>on(q.p)&&!q.dead))plan(x,y,z,PLATE,20);else{setBlock(x,y,z,PLATE,m&7);sfx('click',[x+.5,y,z+.5],.3,{hi:.7});powerFrom(x,y,z,3)}}
function pressButton(x,y,z){const m=metaAt(x,y,z);if(m&8)return;setBlock(x,y,z,BUTTON,m|8);sfx('click',[x+.5,y+.5,z+.5],.4);powerFrom(x,y,z,OPP[m&7]);plan(x,y,z,BUTTON,20)}
function pullLever(x,y,z){const m=metaAt(x,y,z);setBlock(x,y,z,LEVER,m^8);sfx('click',[x+.5,y+.5,z+.5],.4,{hi:m&8?.8:1});powerFrom(x,y,z,OPP[m&7])}
// ---------- pistons (at once, up to twelve blocks) ----------
const stuck=(b,x,y,z)=>b===BEDROCK||b===OBSIDIAN||b===PISTON_HEAD||b===PISTON&&metaAt(x,y,z)&8||b===SPAWNER||b===ENCHTABLE||b===ANVIL||KEEPT[b]||HARDN[b]<0,crush=b=>FRAG[b]===1||b===LEAVES||b===DOOR||b===BED2||b===CAKE||b===PUMPKIN||b===JACKO||b===MELON||b===CACTUS||b===LADDER||b===LANTERN;
function pistonAt(x,y,z,m){const f=m&7,d=DIRS[f],on=powered(x,y,z,f)||powered(x,y+1,z,3)&&f!==2;
  if(on&&!(m&8)){const L=[];let X=x+d[0],Y=y+d[1],Z=z+d[2];for(;;){const b=get(X,Y,Z);if(!loaded(X,Z)||Y<1||Y>=H)return;if(b===AIR||LIQ[b]||REPL[b])break;if(crush(b)){popBlock(X,Y,Z);break}if(stuck(b,X,Y,Z)||L.length>=12)return;L.push([X,Y,Z,b,metaAt(X,Y,Z)]);X+=d[0];Y+=d[1];Z+=d[2]}
    for(let i=L.length-1;i>=0;i--){const[a,b,c,q,w]=L[i];setBlock(a+d[0],b+d[1],c+d[2],q,w,1)}setBlock(x+d[0],y+d[1],z+d[2],PISTON_HEAD,m&23,1);setBlock(x,y,z,PISTON,m|8,1);for(const[a,b,c]of L)updateAround(a+d[0],b+d[1],c+d[2]);updateAround(x+d[0],y+d[1],z+d[2]);sfx('piston',[x+.5,y+.5,z+.5],.6);
    const hit=(p,w,h,mv)=>{for(let i=0;i<=L.length;i++){const a=x+d[0]*(i+1),b=y+d[1]*(i+1),c=z+d[2]*(i+1);if(p[0]+w>a&&p[0]-w<a+1&&p[1]+h>b&&p[1]<b+1&&p[2]+w>c&&p[2]-w<c+1){mv();return}}};hit(pos,.3,pl.h,()=>{for(let i=0;i<3;i++)pos[i]+=d[i]});for(const q of mobs)hit(q.p,q.w,q.h,()=>{for(let i=0;i<3;i++)q.p[i]+=d[i]});for(const q of ents)hit(q.p,q.w,q.h,()=>{for(let i=0;i<3;i++)q.p[i]+=d[i]})}
  else if(!on&&m&8){const hx=x+d[0],hy=y+d[1],hz=z+d[2];setBlock(x,y,z,PISTON,m&~8,1);if(get(hx,hy,hz)===PISTON_HEAD)setBlock(hx,hy,hz,AIR,0,1);sfx('piston',[x+.5,y+.5,z+.5],.6,{hi:.85});if(m&16){const a=hx+d[0],b=hy+d[1],c=hz+d[2],q=get(a,b,c);if(q!==AIR&&!LIQ[q]&&!crush(q)&&!stuck(q,a,b,c)&&SOLID[q]){const w=metaAt(a,b,c);setBlock(a,b,c,AIR,0,1);setBlock(hx,hy,hz,q,w,1);updateAround(a,b,c)}}updateAround(hx,hy,hz)}}
// ---------- weather and the sky ----------
let rainK=0,thunK=0,isRain=false,isThun=false,rainT=0,thunT=0,flashK=0,bolt=null;
const raining=()=>rainK>.2,rainsAt=(x,y,z)=>{const b=biomeAt(x,z);return b.t<1.9&&b.k!=='savanna'&&!snowsAt(x,y,z)};
const sunAngle=t=>{const f=((t/24000-.25)%1+1)%1,a=.5-Math.cos(f*Math.PI)/2;return f+(a-f)/3};
function newWeather(){rainT=isRain?12000+ri(12000):12000+ri(168000);thunT=isThun?3600+ri(12000):12000+ri(168000)}
function skyTick(){if(!rules.stopTime)dayT++;if(!rules.stopWeather){if(--rainT<=0){isRain=!isRain;rainT=isRain?12000+ri(12000):12000+ri(168000)}if(--thunT<=0){isThun=!isThun;thunT=isThun?3600+ri(12000):12000+ri(168000)}}
  rainK=clamp(rainK+(isRain?.01:-.01),0,1);thunK=clamp(thunK+(isRain&&isThun?.01:-.01),0,1);darkN=skyDark();if(flashK>0)flashK=Math.max(0,flashK-.12);if(bolt&&--bolt.t<=0)bolt=null}
function strike(x,z){const y=topAt(x,z)+1;if(!rainsAt(x,y,z))return;bolt={x:x+.5,y,z:z+.5,t:8,s:ri(1e9)};flashK=1;const d=Math.hypot(x-pos[0],z-pos[2]);sfx('thunder',[x,y,z],clamp(1.6-d/160,.4,1.4),{far:d>40});if(get(x,y,z)===AIR&&!rules.noFire&&DIFF>1)light(x,y,z);const P=[x+.5,y,z+.5];for(const m of mobs)if(dist3(m.p,P)<4){hurtMob(m,5,null,null,0,{fire:1});m.fire=160;if(m.i.boom)m.big=1}if(dist3(pos,P)<4)hurt(5,'fire')}
// ---------- loading and leaving ----------
function onChunk(c){const x0=c.cx<<4,z0=c.cz<<4;for(const i of c.post)plan(x0|i&15,i>>8,z0|i>>4&15,c.b[i],5+ri(20));const md=mods.get(c.k);if(md)c.decay=true;if(md)for(const[i,v]of md){const b=v&255;if(LIQ[b]||b===FIRE||b===REPEATER||b===REDTORCH||b===REDTORCH_OFF||b===LAMP_ON||b===PLATE&&v>>8&8||b===BUTTON&&v>>8&8||GRAV[b]||b===KELP)plan(x0|i&15,i>>8,z0|i>>4&15,b,b===FIRE?30:10+ri(10))}wakeMobs(c);if(GEN===2||c.k!==undefined)newC.push(c)}
const newC=[];
function onUnload(c){storeMobs(c);for(let i=ents.length-1;i>=0;i--){const e=ents[i];if(fl(e.p[0])>>4===c.cx&&fl(e.p[2])>>4===c.cz&&keepEnt(e)){(entStore.get(c.k)||entStore.set(c.k,[]).get(c.k)).push(packEnt(e));ents.splice(i,1)}}}
const entStore=new Map(),keepEnt=e=>!e.dead&&(e.t==='item'||e.t==='boat'||e.t==='cart'||e.t==='xp'||e.t==='arrow'&&!!e.stuck&&!!e.pick),packEnt=e=>({t:e.t,p:e.p.map(v=>+v.toFixed(2)),a:e.age,s:e.s,y:e.yaw,n:e.n,k:e.stuck||undefined,d:e.stuck?e.dir.map(v=>+v.toFixed(3)):undefined,g:e.sage});
function unpackEnt(q){if(q.t==='item'){const e=spawnItem(q.s,q.p,[0,0,0]);if(e)e.age=q.a||0}else if(q.t==='xp'){if(q.n>0)mkE('xp',q.p,[0,0,0],.15,.3,{n:q.n,age:q.a||0})}else if(q.t==='arrow'){if(q.k&&q.d)mkE('arrow',q.p,[0,0,0],SPR.arrow.w,SPR.arrow.h,{g:SPR.arrow.g,stuck:q.k,dir:q.d,sage:q.g||0,age:q.a||9,pick:true,by:'me',dmg:2})}else if(q.t==='boat')mkBoat(q.p,q.y||0);else if(q.t==='cart')mkCart(q.p,q.y||0)}
// herds appear once the ground around is lit
function settle(){for(let i=newC.length-1;i>=0;i--){const c=newC[i];if(!chunks.has(c.k)){newC.splice(i,1);continue}if(!c.lit)continue;newC.splice(i,1);populate(c);const L=entStore.get(c.k);if(L){entStore.delete(c.k);L.forEach(unpackEnt)}}}
