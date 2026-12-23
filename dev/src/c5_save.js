// ---------- Settings ----------
const touchDev=matchMedia('(pointer:coarse)').matches||('ontouchstart' in window&&navigator.maxTouchPoints>0&&!matchMedia('(any-pointer:fine)').matches);
const LSget=k=>{try{return localStorage.getItem(k)}catch(e){return null}},LSset=(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}},LSdel=k=>{try{localStorage.removeItem(k)}catch(e){}};
const OPT0={rd:touchDev?5:8,fov:70,sens:.5,tsens:.5,invert:false,vol:LSget('cubeland-sound')==='0'?0:.7,music:.4,gamma:.5,bob:true,tilt:1,flash:true,autoJump:touchDev,shadow:!touchDev,blob:true,parts:1,rainR:touchDev?5:8,shR:72,coords:false,adv:false,book:false,ui:0,touch:'cross',left:false,holdSneak:true,holdSprint:true,haptic:true,quality:'auto',nick:'나',keys:{},stick:'float',tsensY:.9,taccel:.5,smooth:.35,assist:.6,padS:1,padO:.9,pad:{},gyro:'off',gsens:.5,psens:.5,fastBox:true,fastInv:false,hints:{}};
const opt={...OPT0};try{Object.assign(opt,JSON.parse(LSget('cubeland-options')||'{}'))}catch(e){}
const saveOpt=()=>LSset('cubeland-options',JSON.stringify(opt));
const buzz=(n,s)=>{if(padOn){rumble(n,s);return}if(opt.haptic&&touchMode&&navigator.vibrate)try{navigator.vibrate(n)}catch(e){}};
// ---------- Where worlds are kept: a browser database, else local storage, else only memory ----------
const KV={kind:'mem',m:new Map(),db:null};
const b64=a=>{const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)},unb64=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Uint16Array(u.buffer)};
const enc=v=>v instanceof Uint16Array?'#'+b64(v):JSON.stringify(v),dec=s=>s[0]==='#'?unb64(s.slice(1)):JSON.parse(s),LP_='cubeland:';
const openDb=()=>new Promise((y,n)=>{const r=indexedDB.open('cubeland',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>{const db=r.result;db.onversionchange=()=>db.close();y(db)};r.onerror=()=>n(r.error);r.onblocked=()=>n(new Error('blocked'))});
// a browser may close the database behind our back (a phone that was put away, for one): then it is opened again and asked once more
async function withDb(f){try{return await f(KV.db)}catch(e){KV.db=await openDb();return f(KV.db)}}
const rq=r=>new Promise((y,n)=>{r.onsuccess=()=>y(r.result);r.onerror=()=>n(r.error)});
async function kvOpen(){
  try{const db=await Promise.race([openDb(),new Promise((_,n)=>setTimeout(()=>n(new Error('slow')),4000))]);
    // a write that really arrives
    const t=db.transaction('kv','readwrite');t.objectStore('kv').put(1,'test');await new Promise((y,n)=>{t.oncomplete=y;t.onerror=t.onabort=()=>n(t.error)});KV.db=db;KV.kind='idb';return}catch(e){}
  if(LSset(LP_+'test','1')){LSdel(LP_+'test');KV.kind='ls'}else KV.kind='mem'}
async function kvAll(pre){if(KV.kind==='idb')return withDb(async db=>{const s=db.transaction('kv').objectStore('kv'),r=IDBKeyRange.bound(pre,pre+'\uffff'),[k,v]=await Promise.all([rq(s.getAllKeys(r)),rq(s.getAll(r))]);return k.map((q,i)=>[q,v[i]])});
  if(KV.kind==='ls'){const L=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith(LP_+pre))try{L.push([k.slice(LP_.length),dec(localStorage.getItem(k))])}catch(e){}}return L}
  return[...KV.m].filter(([k])=>k.startsWith(pre))}
async function kvGet(k){if(KV.kind==='idb')return withDb(db=>rq(db.transaction('kv').objectStore('kv').get(k)));if(KV.kind==='ls'){const s=LSget(LP_+k);return s?dec(s):undefined}return KV.m.get(k)}
// all or nothing; undefined deletes
function kvPut(L){if(KV.kind==='idb')return withDb(db=>new Promise((y,n)=>{const t=db.transaction('kv','readwrite',{durability:'relaxed'}),s=t.objectStore('kv');for(const[k,v]of L)v===undefined?s.delete(k):s.put(v,k);t.oncomplete=()=>y();t.onerror=t.onabort=()=>n(t.error||new Error('write'))}));
  if(KV.kind==='ls'){for(const[k,v]of L)if(v===undefined)LSdel(LP_+k);else if(!LSset(LP_+k,enc(v)))return Promise.reject(new Error('full'));return Promise.resolve()}
  for(const[k,v]of L)v===undefined?KV.m.delete(k):KV.m.set(k,v);return Promise.resolve()}
// ---------- One world ----------
let world=null,saving=null,saveAgain=false,lastSave=0,worldTouchedAt=0,saveBad=false;
const packSt=s=>s?{...s}:0,packL=L=>L.map(packSt),un1=s=>s&&s.id&&(IT[bs(s.id)]||B[bs(s.id)])&&s.n>0?s:null,unL=(L,n)=>Array.from({length:n},(_,i)=>un1(L&&L[i]));
const packT=t=>{const o={...t};for(const k of['in','fuel','out'])if(k in o)o[k]=packSt(o[k]);if(o.s)o.s=packL(o.s);return o};
function stateNow(){const L=[];for(const m of mobs)if(keeps(m)||!m.dead&&plDist(m)<64)L.push(packMob(m));
  return{v:10,p:[...pos.map(v=>+v.toFixed(4)),+yaw.toFixed(4),+pitch.toFixed(4)],pl:{hp:pl.hp,food:pl.food,sat:pl.sat,exh:pl.exh,air:pl.air,fire:pl.fire,xp:pl.xp,lvl:pl.lvl,ef:pl.ef,abs:pl.abs,spawn:pl.spawn,spawnB:pl.spawnB,fly:pl.fly,score:pl.score,xpSeed:pl.xpSeed,lastDeath:pl.lastDeath,dead:pl.dead,ftick:pl.ftick,froz:pl.froz||undefined,bedBack:pl.sleep?pl.bedBack:undefined},
    inv:packL(inv),arm:packL(arm),off:packL(off),sel,extra:heldBack(),tiles:[...tiles].map(([k,t])=>[k,packT(t)]),mobs:L,store:[...mobStore],ents:entsNow().map(packEnt),es:[...entStore],pop:[...popC],falls:ents.filter(e=>e.t==='fall').map(e=>[e.b,e.m,...e.p]),tnt:ents.filter(e=>e.t==='tnt').map(e=>[e.fuse,...e.p]),
    rules:{...rules},stats:{...stats},w:[isRain,isThun,rainT,thunT,rainK,thunK],day:dayT,spawn:worldSpawn,adv:[...advDone]}}
// when very many things lie around only the newest are kept; boats, carts and stands always
function entsNow(){const A=[],L=[];for(const e of ents)if(keepEnt(e))(e.t==='item'||e.t==='xp'||e.t==='arrow'?L:A).push(e);if(L.length>800)L.sort((a,b)=>a.age-b.age).length=800;return[...A,...L]}
// things that lie on a crafting grid or on the cursor belong to the player
const heldBack=()=>{const L=[];if(ui.cur&&!creative())L.push({...ui.cur});for(const A of[craft4,craft9,enchS,anvS,grS,cutS,trS,loomS,cartoS])for(const s of A)if(s)L.push({...s});return L};
// two numbers for each changed cell: its place (15 bits, the top bit is the ninth bit of the block) and block | meta << 8
const packC=M=>{const a=new Uint16Array(M.size*2);let i=0;for(const[k,v]of M){a[i++]=k|(v&256)<<7;a[i++]=v&255|v>>9<<8}return a},unpackC=a=>{const M=new Map();for(let i=0;i<a.length;i+=2)M.set(a[i]&32767,a[i+1]&255|(a[i]>>15)<<8|(a[i+1]>>8)<<9);return M};
const metaNow=()=>({...world,mode:MODE,diff:DIFF,played:Date.now(),day:fl(dayT/24000)+1,ver:VER});
function saveWorld(all){if(!world||world.temp)return Promise.resolve();if(saving){saveAgain=true;return saving}const L=[],ks=all?[...mods.keys()]:[...saveC];for(const k of ks){const M=mods.get(k);L.push(['c:'+world.id+':'+k,M&&M.size?packC(M):undefined])}saveC.clear();const mk_=[...MAPD];for(const n of mk_)if(MAPS.has(n))L.push(['m:'+world.id+':'+n,packMap(MAPS.get(n))]);MAPD.clear();worldTouched=false;lastSave=performance.now();L.push(['s:'+world.id,stateNow()]);world=metaNow();L.push(['w:'+world.id,world]);
  saving=kvPut(L).then(()=>{saveBad=false},e=>{for(const k of ks)saveC.add(k);for(const n of mk_)MAPD.add(n);if(!saveBad){saveBad=true;note('저장하지 못했어요. 저장 공간이 가득 찼는지 확인해 주세요.','bad')}}).then(()=>{saving=null;if(saveAgain){saveAgain=false;return saveWorld()}});return saving}
// everything of the running world is thrown away
function clearWorld(){for(const c of[...chunks.values()]){for(let s=0;s<8;s++)freeSec(c,s)}chunks.clear();lcK=-1;lcC=null;dirtyC.clear();urgent.clear();saveC.clear();mods=new Map();tiles.clear();MT.clear();RODS.clear();OBS.clear();bells.clear();pisT.clear();afterMach.length=0;for(const k of[...DSC.keys()])stopDisc(k);rayT=1200;mobs.length=0;mobStore.clear();popC.clear();entStore.clear();ents.length=0;PT.length=0;takeA.length=0;newC.length=0;planQ.clear();planP.clear();updQ.length=0;colCache.clear();RTOP.clear();signL=[];burnt.clear();
  inv.fill(null);arm.fill(null);off[0]=null;craft4.fill(null);craft9.fill(null);enchS.fill(null);anvS.fill(null);grS.fill(null);cutS.fill(null);trS.fill(null);loomS.fill(null);cartoS.fill(null);MAPS.clear();MAPD.clear();mapN=0;for(const q of mapTx.values())gl.deleteTexture(q.t);mapTx.clear();picL=[];setL=[];frameMaps=[];brushN=0;holdOff=false;travT=24000;travP=25;clT=-99;sel=0;bob=null;aim=aimMob=null;later.length=0;lastPow.clear();afterPower.length=0;mine.p=null;mine.k=0;swing=pswing=0;swingOn=false;shown=null;shownO=0;equip=pequip=eoff=poff=1;for(const k in stats)delete stats[k];Object.assign(rules,{keepInventory:false,noDrops:false,noMobs:false,noFire:false,stopTime:false,stopWeather:false});advDone.clear();
  Object.assign(pl,{hp:20,food:20,sat:5,exh:0,air:300,fire:0,inv:0,last:0,hurtT:0,abs:0,ef:{},fallD:0,ftick:0,xp:0,lvl:0,score:0,dead:false,pose:0,h:1.8,eye:1.62,peye:1.62,water:0,lava:0,ladder:false,sneak:false,sprint:false,swim:false,fly:false,spawn:null,spawnB:0,sleep:0,atkT:100,useT:0,blockT:0,web:false,ride:null,lastDeath:null,xpSeed:1+ri(1e9),headW:false,headL:false,froz:0,inSnow:false});endUse();
  isRain=isThun=false;rainK=thunK=flashK=0;bolt=null;newWeather();dayT=1000;pendingSpawn=null;awaitGround=true;mood=0;third=0;hideUI=false;hudDirty=true;pcx=-99;mi=0}
// a place to start: dry ground near the middle of the map
function findSpawn(){const C=W>>1;for(let r=0;r<900;r+=14)for(let k=0;k<Math.max(1,fl(r/7));k++){const a=k/Math.max(1,fl(r/7))*6.283,x=fl(C+Math.cos(a)*r),z=fl(C+Math.sin(a)*r),h=heightAt(x,z),b=biomeAt(x,z);if(h<=SEA||h>SEA+26)continue;if(GEN>1?!/^(plains|forest|birch|taiga|savanna|meadow|flower|cherry|swamp|jungle)$/.test(b.k)||!groundOk(x,z)||plansNear(x>>4,z>>4).some(P=>!treeFree(P,x,z,0)):b.k==='desert')continue;let flat=true;for(const[u,v]of F4)if(Math.abs(heightAt(x+u*3,z+v*3)-h)>2)flat=false;if(flat)return[x,h+1,z]}return[C,Math.max(SEA,heightAt(C,C))+1,C]}
function startWorld(meta){world=meta;seed=meta.seed;GEN=meta.gen||2;SEA=GEN===1?24:48;MODE=meta.mode|0;DIFF=meta.diff??2;initNoise()}
async function openWorld(id){const meta=await kvGet('w:'+id);if(!meta)throw new Error('missing');const s=await kvGet('s:'+id),C=await kvAll('c:'+id+':');clearWorld();startWorld(meta);const cut=('c:'+id+':').length;for(const[k,a]of C)mods.set(+k.slice(cut),unpackC(a));for(const[k,a]of await kvAll('m:'+id+':')){const n=+k.split(':')[2];if(n>0&&a.length>MSZ*MSZ){MAPS.set(n,unMap(a));mapN=Math.max(mapN,n)}}if(s)applyState(s);else freshWorld();return meta}
function freshWorld(){worldSpawn=findSpawn();placePlayer(worldSpawn[0]+.5,worldSpawn[1]+.1,worldSpawn[2]+.5);yaw=Math.random()*6.28;pitch=-.1;awaitGround=true;if(world.bonus)give0(CHEST)}
const give0=id=>{addStack({id,n:1})};
function applyState(s){const P=s.pl||{};Object.assign(pl,P);pl.ef=P.ef||{};pl.sleep=0;for(const k of['hp','food','sat','exh','xp','lvl','air','fire','abs'])if(!isFinite(pl[k]))pl[k]=k==='hp'||k==='food'?20:0;const q=s.p||[];if(q.length>4&&q.every(isFinite)){placePlayer(clamp(q[0],.5,W-.5),clamp(q[1],-10,H+80),clamp(q[2],.5,W-.5));yaw=q[3];pitch=clamp(q[4],-1.57,1.57)}
  if(P.bedBack)placePlayer(...P.bedBack);unL(s.inv,36).forEach((v,i)=>inv[i]=v);unL(s.arm,4).forEach((v,i)=>arm[i]=v);off[0]=un1(s.off&&s.off[0]);sel=clamp(s.sel|0,0,8);for(const x of s.extra||[])if(un1(x)){const n=addStack(x);if(n)later.push({...x,n})}
  for(const[k,t]of s.tiles||[]){if(t.s&&t.t!=='c')t.s=unL(t.s,t.t==='k'||t.t==='i'?clamp(t.s.length||27,1,27):27);if(t.t==='c'){t.s=unL(t.s,4);t.c=t.c||[0,0,0,0]}if(t.t==='f')for(const j of['in','fuel','out'])t[j]=un1(t[j]);tiles.set(k,t)}
  for(const[k,L]of s.store||[])mobStore.set(k,L);const put=(M,p,q)=>{const k=ckey(fl(p[0])>>4,fl(p[2])>>4);(M.get(k)||M.set(k,[]).get(k)).push(q)};for(const m of s.mobs||[])if(MK[m.k])put(mobStore,m.p,m);for(const[k,L]of s.es||[])entStore.set(k,L);for(const e of s.ents||[])put(entStore,e.p,e);for(const k of s.pop||[])popC.add(k);
  for(const[b,m,x,y,z]of s.falls||[])later.push({fall:[b,m,x,y,z]});for(const[f,x,y,z]of s.tnt||[])later.push({tnt:[f,x,y,z]});Object.assign(rules,s.rules||{});Object.assign(stats,s.stats||{});if(s.w)[isRain,isThun,rainT,thunT,rainK,thunK]=s.w;dayT=isFinite(s.day)?s.day:1000;worldSpawn=s.spawn||findSpawn();for(const k of s.adv||[])advDone.add(k);awaitGround=true;
  if(pl.dead||pl.hp<=0){pl.dead=true;pl.hp=0}hudDirty=true}
// what could not be placed while the ground was still missing
const later=[];
function placeLater(){while(later.length){const q=later.pop();if(q.fall){const[b,m,x,y,z]=q.fall;mkE('fall',[x,y,z],[0,0,0],FALLBOX,.98,{b,m})}else if(q.tnt){primeTNT(fl(q.tnt[1]),fl(q.tnt[2]),fl(q.tnt[3]),q.tnt[0])}else spawnItem(q,[pos[0],pos[1]+1,pos[2]],[0,.1,0],40)}}
// ---------- Worlds of earlier versions ----------
const V9KEY='cubeland-save-v2',V1KEY='cubeland-save-v1';
const wornOld=(id,r)=>{const t=IT[id];return t&&t.dur&&r>=0?Math.max(0,t.dur-r):0},fromOld=a=>{if(!a||!a[0]||!(IT[a[0]]||B[bs(a[0])]))return null;const s={id:a[0],n:Math.max(1,a[1]|0)},d=wornOld(a[0],a[2]??-1);if(d)s.d=d;return s};
function convertOld(s){const id='old'+(s.seed>>>0).toString(36),meta={id,name:'내 월드',seed:s.seed,gen:1,mode:s.mode==='creative'?1:0,diff:s.diff??2,created:Date.now(),played:Date.now(),from:9,ver:VER},L=[],T0=[];
  // leaves set by hand must not decay now: those without a placed or grown trunk close by
  const logs=new Set(),each=f=>{for(const ck in s.mods||{}){const o=s.mods[ck],cx=ck%NC,cz=Math.floor(ck/NC);for(const k in o)f(o[k]&255,cx*16+(k&15),k>>8,cz*16+(k>>4&15),o,k)}};each((b,x,y,z)=>{if(b===LOG)logs.add(gk(x,y,z))});
  each((b,x,y,z,o,k)=>{if(b!==LEAVES)return;for(let dy=-4;dy<=2;dy++)for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++)if(logs.has(gk(x+dx,y+dy,z+dz)))return;o[k]=LEAVES|8<<8});
  for(const ck in s.mods||{}){const o=s.mods[ck],n=Object.keys(o);if(n.length){const a=new Uint16Array(n.length*2);n.forEach((k,i)=>{a[i*2]=+k;a[i*2+1]=o[k]});L.push(['c:'+id+':'+ck,a])}}
  for(const[k,q,b,bm,c]of s.furn||[])T0.push([k,{t:'f',in:fromOld(q[0])||0,fuel:fromOld(q[1])||0,out:fromOld(q[2])||0,burn:Math.round(b*20),max:Math.round(bm*20),cook:Math.round(c*20),xp:0}]);for(const[k,c]of s.chests||[])T0.push([k,{t:'k',s:c.map(q=>fromOld(q)||0)}]);
  const AK={get_4:'wood',craft_14:'table',craft_101:'pick',get_11:'stone',craft_102:'pick2',craft_16:'furnace',get_114:'iron',get_129:'diamond',craft_armor:'armor',kill_monster:'hunter',craft_137:'bread',breed:'breed',sleep:'sleep',craft_149:'shoot',get_133:'water',get_130:'gold',craft_151:'gapple'};
  const day=(s.days||0)*24000+Math.round((s.time??.05)*24000),ent=(s.drops||[]).map(q=>({t:'item',p:[q[3],q[4],q[5]],a:Math.min(5000,(q[6]||0)*20),s:fromOld(q)})).filter(e=>e.s);
  const st={v:10,p:s.p||[],pl:{hp:s.hp??20,food:s.food??20,sat:s.sat??5,exh:0,air:300,fire:0,xp:s.xp?Math.round(s.xp[0]):0,lvl:s.xp?s.xp[1]:0,ef:{},abs:0,spawn:s.spawn&&s.spawn.every(isFinite)?s.spawn.map(Math.floor):null,spawnB:0,fly:!!s.fly,score:0,xpSeed:1+ri(1e9),dead:!!s.dead},
    inv:(s.inv||[]).map(q=>fromOld(q)||0),arm:(s.armor||[]).map(q=>fromOld(q)||0),off:[0],sel:0,tiles:T0,mobs:(s.mobs||[]).map(m=>({k:m[0],p:[m[1],m[2],m[3]],hp:m[4],a:m[5]>0?-Math.round(m[5]*20):0,sh:m[6],y:m[7],c:m[0]==='sheep'?0:undefined})),ents:ent,falls:(s.falls||[]).map(f=>[f[0],0,f[1],f[2],f[3]]),
    rules:{},stats:{},day,spawn:null,adv:(s.adv||[]).map(k=>AK[k]).filter(Boolean)};
  return{meta,st,L}}
async function moveOld(){if(LSget('cubeland-moved')==='10')return null;let s=null;try{s=JSON.parse(LSget(V9KEY)||'null')}catch(e){}
  if(!s||!s.seed){try{const q=JSON.parse(LSget(V1KEY)||'null');if(q&&q.seed)s={seed:q.seed,mode:q.inv?q.mode:'creative',time:q.time,inv:q.inv?q.inv.map(v=>v?[v.id??v[0],v.n??v[1],v.d??v[2]??-1]:0):Array.from({length:9},(_,i)=>[[GRASS,DIRT,STONE,PLANKS,LOG,GLASS,BRICK,COBBLE,TORCH][i],64,-1])}}catch(e){}}
  if(!s||!s.seed)return null;const{meta,st,L}=convertOld(s);await kvPut([...L,['s:'+meta.id,st],['w:'+meta.id,meta]]);LSset('cubeland-moved','10');return meta}
// ---------- Files ----------
async function exportWorld(id){if(world&&world.id===id)await saveWorld();const meta=await kvGet('w:'+id),s=await kvGet('s:'+id),C=await kvAll('c:'+id+':'),o={cubeland:VER,meta,state:s,chunks:{}};const cut=('c:'+id+':').length;for(const[k,a]of C)o.chunks[k.slice(cut)]=b64(a);const Mp=await kvAll('m:'+id+':');if(Mp.length){o.maps={};for(const[k,a]of Mp)o.maps[k.split(':')[2]]=b64(a)}return JSON.stringify(o)}
async function importWorld(txt){const o=JSON.parse(txt);let meta,st,L;if(o.cubeland>=10&&o.cubeland<=VER&&o.meta&&o.meta.seed!==undefined){const q=o.meta,N=(v,d)=>isFinite(+v)?+v:d;meta={id:newId(),name:String(q.name||'가져온 월드').slice(0,32),seed:N(q.seed,1)|0,gen:clamp(N(q.gen,2)|0,1,NEWGEN),mode:q.mode===3?3:q.mode?1:0,hard:q.hard?1:undefined,diff:clamp(N(q.diff??2,2)|0,0,3),created:N(q.created,Date.now()),played:Date.now(),day:Math.max(1,N(q.day,1)|0),ver:VER,pic:/^data:image\/(jpeg|png);base64,[\w+/=]+$/.test(q.pic||'')?q.pic:undefined};st=o.state;L=Object.entries(o.chunks||{}).filter(([k])=>/^\d+$/.test(k)).map(([k,a])=>['c:'+meta.id+':'+k,unb64(a)]);for(const[k,a]of Object.entries(o.maps||{}))if(/^\d+$/.test(k)){const u=unb64(a);if(u.length===6+MSZ*MSZ)L.push(['m:'+meta.id+':'+k,u])}}
  else if(o.seed&&o.mods){const c=convertOld(o);meta={...c.meta,id:newId()};st=c.st;L=c.L.map(([k,a])=>['c:'+meta.id+':'+k.split(':')[2],a])}else throw new Error('format');await kvPut([...L,...(st?[['s:'+meta.id,st]]:[]),['w:'+meta.id,meta]]);return meta}
const newId=()=>Date.now().toString(36)+ri(1e6).toString(36);
async function deleteWorld(id){const C=[...await kvAll('c:'+id+':'),...await kvAll('m:'+id+':')];await kvPut([...C.map(([k])=>[k,undefined]),['s:'+id,undefined],['w:'+id,undefined]])}
const listWorlds=async()=>(await kvAll('w:')).map(w=>w[1]).filter(w=>w&&w.id).sort((a,b)=>(b.played||0)-(a.played||0));
