// ---------- Nothing that comes out of a file is trusted ----------
// A saved world is built up again here, piece by piece, out of what can really be in one. What is real passes unchanged, all the rest is left out:
// a broken file, or one that was made to do harm, can then at most hold strange things.
const okBlock=b=>Number.isInteger(b)&&b>0&&b<NB&&!!B[b],okId=id=>{if(!Number.isInteger(id)||id<1)return false;const b=bs(id),d=b>0&&(IT[b]||B[b]);return!!d&&(id<1000||vr(id)<(d.vn||[]).length)};
// a point in the world, and the place of a block (far below or above it is possible for the place where somebody died)
const at3=(a,b)=>v=>Array.isArray(v)&&[0,1,2].every(i=>Number.isFinite(v[i]))?[clamp(v[0],0,W-.01),clamp(v[1],a,b),clamp(v[2],0,W-.01)]:undefined,P3=at3(-300,2000),I3=v=>{const p=P3(v);return p&&p.map(fl)};
// ---- things
const dyeL=v=>asL(v).filter(c=>Number.isInteger(c)&&c>=0&&c<16).slice(0,16),star=v=>{const o=isO(v)?takeOnly(v,{s:iIn(0,4,0),c:dyeL,f:dyeL,w:yes,t:yes}):null;return o&&o.c&&o.c.length?o:undefined},some=L=>L.length?L:undefined,starL=v=>some(asL(v).slice(0,16).map(star).filter(Boolean));
const potSides=v=>Array.isArray(v)?[0,1,2,3].map(i=>Number.isInteger(v[i])&&v[i]>=0&&v[i]<SHPAT.length?v[i]:-1):undefined;
const ITX={d:iIn(0,1e5),rc:iIn(0,1e9),nm:text(40),fl:iIn(1,3),fx:starL,fw:star,mp:iIn(1,1e6),cp:iIn(0,3),zo:iIn(1,2),ti:text(40),au:text(40),lo:I3,f:potSides,
  e:v=>{const o={};if(isO(v))for(const k of Object.keys(v)){const E=own(ENCH,k);if(E&&Number.isFinite(v[k])&&v[k]>=1)o[k]=Math.min(Math.trunc(v[k]),Math.max(5,E[1]))}return Object.keys(o).length?o:undefined},
  pt:v=>some(asL(v).filter(q=>Array.isArray(q)&&Number.isInteger(q[0])&&!!BPAT[q[0]]&&Number.isInteger(q[1])&&q[1]>=0&&q[1]<16).slice(0,16).map(q=>[q[0],q[1]])),
  pg:v=>some(asL(v).slice(0,100).map(q=>text(1000,1)(q)||'')),ld:v=>isO(v)?takeOnly(v,{a:yes,r:yes,fl:iIn(1,3),fx:starL,nm:text(40)}):undefined};
function cItem(s,deep=0){if(!isO(s)||deep>17||!okId(s.id)||!(s.n>=1)||!Number.isFinite(s.n))return null;const o={id:s.id,n:Math.min(64,Math.trunc(s.n)),...takeOnly(s,ITX)},t=IT[bs(s.id)];
  if(o.d!==undefined&&t&&t.dur)o.d=Math.min(o.d,t.dur-1);if(Array.isArray(s.c)){const c=s.c.slice(0,64).map(q=>cItem(q,deep+1)).filter(Boolean);if(c.length)o.c=c}return o}
const itemL=(L,n)=>asL(L).slice(0,n).map(q=>cItem(q)||0),fitsArm=(s,j)=>!!s&&!!IT[s.id]&&IT[s.id].armor===j,armL=L=>[0,1,2,3].map(j=>{const s=cItem(asL(L)[j]);return fitsArm(s,j)?s:0});
// ---- creatures
const offer=v=>{if(!isO(v))return null;const a=cItem(v.a),r=cItem(v.r),b=v.b?cItem(v.b):0;return!a||!r||b===null?null:{a,...(b?{b}:{}),r,x:iIn(1,999,1)(v.x),p:nIn(0,1000,0)(v.p),m:nIn(0,9,0)(v.m),u:iIn(0,999,0)(v.u),d:nIn(0,1e6,0)(v.d)}};
const MOBX={mk:iIn(0,4),mhp:nIn(1,200),spd:nIn(.01,1),jmp:nIn(.01,2),temp:nIn(0,100),sad:yes,ha:iIn(0,5),stung:iIn(0,1e6),dust:yes,hive:iIn(0,W*W*H-1),job:iIn(0,14),made:yes,bare:yes,ramT:nIn(-1,1e6),keep:yes,
  gear:v=>Array.isArray(v)?[0,1,2,3].map(i=>okId(v[i])&&IT[v[i]]&&IT[v[i]].pts!==undefined?v[i]:0):undefined,hold:v=>okId(v)?v:undefined,hs:v=>cItem(v)||undefined,home:I3,lead:v=>v==='me'?v:I3(v),heal:nIn(0,1e6),work:I3,bell:I3,tr:v=>Array.isArray(v)?v.slice(0,40).map(offer).filter(Boolean):undefined,
  lvl:iIn(1,5),txp:nIn(0,1e6),gos:v=>Array.isArray(v)?[0,1,2,3,4].map(i=>nIn(0,1000,0)(v[i])):undefined,food:nIn(0,1e6),slept:nIn(0,1e10),rs:iIn(0,9),rsD:iIn(0,1e7),pack:iIn(0,1e9),stay:nIn(-1,1e7),love:nIn(0,600),fire:nIn(0,1e5),angry:nIn(0,1e5),egg:nIn(0,12000),crops:iIn(0,10),big:yes,sn:text(40),hn:text(40),
  fx:v=>{const o={};if(isO(v))for(const k of Object.keys(v)){const q=own(EFN,k)&&v[k];if(Array.isArray(q)&&q[0]>0&&Number.isFinite(q[0]))o[k]=[Math.min(q[0],1e7),iIn(0,255,0)(q[1])]}return Object.keys(o).length?o:undefined},bx:v=>Array.isArray(v)?itemL(v,15):undefined,rd:yes};
const MOBS={y:nIn(-1e6,1e6),a:nIn(-1e7,1e10),o:iIn(0,1),s:yes,c:iIn(0,15),sh:yes,z:iIn(0,4),b:yes,cd:nIn(-1,1e7),nm:text(40),x:v=>isO(v)?takeOnly(v,MOBX):undefined};
function cMob(q){const i=isO(q)&&typeof q.k==='string'?own(MK,q.k):null,p=i&&P3(q.p);if(!p)return null;const o={k:q.k,p,hp:nIn(.01,200,i.hp)(q.hp),...takeOnly(q,MOBS)};if(q.k==='slime'&&!(o.z>=1))o.z=1;return o}
// ---- things in the world: lying, floating, rolling, standing
const two2=v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite)?v.map(x=>clamp(x,-2,2)):undefined;
function cEnt(q){const p=isO(q)&&P3(q.p);if(!p)return null;const o={t:q.t,p,a:nIn(-1e10,1e10,0)(q.a),...takeOnly(q,{y:nIn(-1e6,1e6),rd:yes,tag:text(40)})};switch(q.t){
  case'item':o.s=cItem(q.s);return o.s?o:null;case'xp':o.n=nIn(1,1e6,1)(q.n);return o;case'stand':{const h=cItem(q.h);o.arm=armL(q.arm);if(h)o.h=h;return o}
  case'boat':o.q=iIn(0,5,0)(q.q);if(Array.isArray(q.s))o.s=itemL(q.s,27);return o;
  case'cart':{const f=nIn(0,1e7)(q.f);o.q=iIn(0,4,0)(q.q);if(Array.isArray(q.s))o.s=itemL(q.s,o.q===4?5:27);if(f)o.f=f;return Object.assign(o,takeOnly(q,{v:two2,pu:two2,of:yes,fu:iIn(1,200)}))}
  case'arrow':{const k=I3(q.k),d=asL(q.d).slice(0,3);if(!k||!okBlock(q.k[3])||d.length<3||!d.every(Number.isFinite))return null;o.k=[...k,q.k[3]];o.d=d.map(v=>clamp(v,-1,1));o.g=nIn(0,1e10,0)(q.g);return o}default:return null}}
// ---- what a block holds: s sign, k box, f furnace, c campfire, i one thing on show, b hive, n nothing but a name
const pot1=v=>cItem(v)||0,TILE_={s:t=>({t:'s',x:[0,1,2,3].map(i=>text(40)(asL(t.x)[i])||''),...takeOnly(t,{c:iIn(0,16),v:nIn(0,1e10)})}),
  k:t=>({t:'k',s:itemL(t.s,27),...takeOnly(t,{cd:nIn(-1,1e4),pn:iIn(0,99),f:potSides,l:iIn(0,6),r:iIn(0,7),wb:nIn(0,1e12),tt:nIn(0,1e12),fu:nIn(0,99),bt:nIn(0,1e4),bi:v=>okId(v)?v:undefined,br:yes,nd:yes,nm:text(40)})}),n:t=>({t:'n',nm:text(40)(t.nm)||''}),
  f:t=>({t:'f',in:pot1(t.in),fuel:pot1(t.fuel),out:pot1(t.out),burn:nIn(-1,1e6,0)(t.burn),max:nIn(0,1e6,0)(t.max),cook:nIn(0,1e5,0)(t.cook),xp:nIn(0,1e7,0)(t.xp),...takeOnly(t,{nm:text(40)})}),
  c:t=>({t:'c',s:[0,1,2,3].map(i=>pot1(asL(t.s)[i])),c:[0,1,2,3].map(i=>nIn(-1,1e5,0)(asL(t.c)[i]))}),i:t=>({t:'i',s:[pot1(asL(t.s)[0])],...takeOnly(t,{r:iIn(0,7),a:v=>Number.isInteger(v)&&ARTS[v]?v:undefined,br:yes,nd:yes})}),
  b:t=>({t:'b',n:asL(t.n).filter(isO).slice(0,9).map(q=>({t:nIn(-1e4,1e7,600)(q.t),d:yes(q.d)||0,a:nIn(-1e7,1e10,0)(q.a),h:nIn(.01,200,10)(q.h),...takeOnly(q,{nm:text(40),c:nIn(0,1e7)})}))})};
const cTile=t=>{const f=isO(t)&&typeof t.t==='string'&&own(TILE_,t.t);return f?f(t):null},okCell=(k,n)=>Number.isInteger(k)&&k>=0&&k<n;
// which kind belongs to a block; asked when the land around it is there
const TILEB={};{const s=(k,...L)=>{for(const b of L)TILEB[b]=k};s('s',SIGN);s('f',FURNACE,FURNACE_ON,SMOKER,SMOKER_ON,BLAST,BLAST_ON);s('c',CAMPFIRE);s('i',FRAME,BANNER,PAINT);s('b',HIVE);s('n',ENCHTABLE);s('k',CHEST,CCHEST,BARREL,HOPPER,DISPENSER,DROPPER,BREWER,JUKEBOX,LECTERN,CHSHELF,WSHELF,DPOT)}
const tileQ=new Map();
function fitTiles(c){const L=tileQ.get(c.k);if(!L)return;tileQ.delete(c.k);for(const k of L){const t=tiles.get(k);if(!t)continue;const[x,y,z]=unpack(k),b=c.b[li(x,y,z)],w=TILEB[b];if(!w)continue;if(t.t!==w)tiles.delete(k);else if(w==='k'){const n=BOXN[b]||27;if(t.s.length>n)t.s.length=n;while(t.s.length<n)t.s.push(null)}}}
// ---- the player and the rest of the state
const effL=v=>{const o={};if(isO(v))for(const k of Object.keys(v)){const q=own(EFN,k)&&v[k];if(isO(q)&&q.t>0&&Number.isFinite(q.t))o[k]={t:Math.min(q.t,1e9),l:iIn(0,255,0)(q.l),m:nIn(1,1e9,q.t)(q.m)}}return o},maybe=f=>v=>v===null?null:f(v);
const PLAYER={hp:nIn(0,20),food:nIn(0,20),sat:nIn(0,20),exh:nIn(0,1e3),air:nIn(-100,300),fire:nIn(-100,1e5),xp:nIn(0,1e6),lvl:iIn(0,3e4),ef:effL,abs:nIn(0,200),spawn:maybe(I3),spawnB:v=>v===0||okBlock(v)?v:0,fly:yes,score:nIn(0,1e15),xpSeed:iIn(0,4294967295),lastDeath:maybe(I3),dead:yes,ftick:nIn(0,1e4),froz:nIn(0,1e4),bedBack:P3};
const statL=v=>{const o={};if(isO(v))for(const k of Object.keys(v).slice(0,300)){if(k in{}||!/^\w{1,30}$/.test(k))continue;if(k==='bio'){if(isO(v.bio)){o.bio={};for(const b of BIO)if(own(v.bio,b.k))o.bio[b.k]=1}}else if(Number.isFinite(v[k]))o[k]=clamp(v[k],0,1e15)}return o};
const chunkL=(L,f)=>asL(L).filter(q=>Array.isArray(q)&&okCell(q[0],NC*NC)&&Array.isArray(q[1])).map(q=>[q[0],q[1].map(f).filter(Boolean)]).filter(q=>q[1].length);
function cleanState(s){if(!isO(s))return null;const o={v:10},p=asL(s.p),P=P3(p),w=asL(s.w),lost=[];if(P&&Number.isFinite(p[3])&&Number.isFinite(p[4]))o.p=[...P,p[3]%62831.853,clamp(p[4],-1.5708,1.5708)];
  o.pl=isO(s.pl)?takeOnly(s.pl,PLAYER):{};o.inv=Array.from({length:36},(_,i)=>pot1(asL(s.inv)[i]));o.arm=armL(s.arm);o.arm.forEach((v,i)=>{const q=!v&&cItem(asL(s.arm)[i]);if(q)lost.push(q)});o.off=[pot1(asL(s.off)[0])];o.sel=iIn(0,8,0)(s.sel);o.extra=[...asL(s.extra).slice(0,500).map(v=>cItem(v)).filter(Boolean),...lost];
  o.tiles=asL(s.tiles).filter(q=>Array.isArray(q)&&okCell(q[0],W*W*H)).map(q=>[q[0],cTile(q[1])]).filter(q=>q[1]);o.mobs=asL(s.mobs).map(cMob).filter(Boolean);o.store=chunkL(s.store,cMob);o.ents=asL(s.ents).map(cEnt).filter(Boolean);o.es=chunkL(s.es,cEnt);o.pop=asL(s.pop).filter(k=>okCell(k,NC*NC));
  o.falls=asL(s.falls).filter(q=>Array.isArray(q)&&okBlock(q[0])&&P3(q.slice(2,5))).slice(0,5e4).map(q=>[q[0],iIn(0,255,0)(q[1]),...P3(q.slice(2,5))]);o.tnt=asL(s.tnt).filter(q=>Array.isArray(q)&&P3(q.slice(1,4))).slice(0,2e4).map(q=>[nIn(1,1e4,80)(q[0]),...P3(q.slice(1,4))]);
  o.rules=isO(s.rules)?takeOnly(s.rules,Object.fromEntries(Object.keys(rules).map(k=>[k,yes]))):{};o.stats=statL(s.stats);o.w=[!!w[0],!!w[1],...[2,3].map(i=>nIn(-1e4,1e9,12000)(w[i])),...[4,5].map(i=>nIn(0,1,0)(w[i]))];o.day=nIn(0,1e12,1000)(s.day);o.spawn=I3(s.spawn)||null;o.adv=asL(s.adv).filter(k=>typeof k==='string'&&!!own(goalOf,k));if(Array.isArray(s.pw))o.pw=s.pw.filter(k=>okCell(k,W*W*H));if(Array.isArray(s.ow))o.ow=s.ow.filter(k=>okCell(k,W*W*H)).slice(0,1e5);if(Array.isArray(s.pt)){o.pt=[];for(let i=0;i<Math.min(s.pt.length,2e5);i+=2)if(okCell(s.pt[i],W*W*H*512)&&LATER[s.pt[i]%512])o.pt.push(s.pt[i],iIn(1,200,1)(s.pt[i+1]))}if(Array.isArray(s.trav))o.trav=[nIn(0,24000,24000)(s.trav[0]),iIn(25,75,25)(s.trav[1])];return o}
// ---- the short record that the list of worlds is made of
// a picture is only kept when it is as small as those that are made here: a tiny file can hold a picture that takes gigabytes to open
function picOk(s){if(typeof s!=='string'||s.length>60000||!/^data:image\/(jpeg|png);base64,[\w+/]+=*$/.test(s))return false;try{const b=atob(s.slice(s.indexOf(',')+1)),u=i=>b.charCodeAt(i)<<8|b.charCodeAt(i+1),ok=(w,h)=>w>0&&h>0&&w<=640&&h<=640;if(s[11]==='p')return b.slice(1,4)==='PNG'&&u(16)===0&&u(20)===0&&ok(u(18),u(22));
  if(u(0)!==0xffd8)return false;for(let i=2,n=0;i<b.length-9&&n<99;n++){if(b.charCodeAt(i)!==255)return false;const m=b.charCodeAt(i+1);if(m>=0xc0&&m<=0xcf&&m!==0xc4&&m!==0xc8&&m!==0xcc)return ok(u(i+7),u(i+5));i+=2+u(i+2)}return false}catch(e){return false}}
function cleanMeta(q){const T=nIn(0,8.64e15),md=q.mode===3?3:q.mode?1:0,o={id:String(q.id||''),name:(text(32)(typeof q.name==='number'?String(q.name):q.name)||'').trim()||'이름 없는 세계',seed:(Number.isFinite(+q.seed)?+q.seed:1)|0,gen:iIn(1,99,2)(q.gen),mode:md,diff:iIn(0,3,2)(q.diff),created:T(q.created)??Date.now(),played:T(q.played)??Date.now(),day:iIn(1,1e9,1)(q.day),ver:nIn(1,1e6,10)(q.ver)};
  if(q.hard)o.hard=1;if(picOk(q.pic))o.pic=q.pic;if(Number.isFinite(q.from))o.from=q.from;if(q.bonus)o.bonus=1;return o}
// ---- blocks: what this version does not know is air, and a direction or a kind that does not exist becomes the first one
const DIR6=new Set([CHEST,CCHEST,PISTON,PISTON_HEAD,DISPENSER,DROPPER,OBSERVER,HOPPER,BARREL,FURNACE,FURNACE_ON,HIVE]),TORCH_=new Set([TORCH,CTORCH,REDTORCH,REDTORCH_OFF]);
const VBAD=new Map(),noKind=(b,m)=>{const k=b<<8|m;let q=VBAD.get(k);if(q===undefined){const i=itemOfB(b,m);VBAD.set(k,q=i>999&&!okId(i))}return q}; // a seventh kind of wood would leave a thing without a name behind when it breaks
const okCellV=(b,m)=>b===0||!B[b]?0:(TORCH_.has(b)&&m>4||noKind(b,m)?0:DIR6.has(b)&&(m&7)>5?m&~7:m)<<9|b;
