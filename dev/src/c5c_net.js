// ---------- Worlds that are kept online, too ----------
// Off until somebody switches it on, and then this one address is the only one that is ever asked. A world is always saved here first; what goes online is a copy of that.
// There are no accounts: a code of 16 letters and numbers opens what was saved with it, on any device. (The other side of it: supabase/install.sql in the sources.)
const NETU='https://dbneonomwrqwlbitwdtr.supabase.co',NETP='sb_publishable_Smg0o4U5qYTkrLygwhVUSA_YM7HwKjM',NETK='cubeland-online',BYEK='cubeland-bye',NETMAX=3e6,FARID=/^[0-9a-z]{1,40}$/;
// code: what opens it ('': off). dev: a word made up for this device. list: what is there (id -> {id, rev, mark, was: marks that other devices left behind before, size, at, w: its short record}), null as long as nobody has told.
// recs: what this device remembers of each world. a: for which code, r: the number of the version that the one here was made from, p: its mark, q: marks that were sent, but perhaps the answer got lost, x: it stays here only
const net={code:'',dev:'',tag:'',list:null,at:-1e9,no:0,room:12e6,most:30,recs:new Map(),bad:new Map(),doing:'',err:'',errN:0,errAt:-1e9,next:Infinity,okAt:0,sentAt:-1e9,pz:false,here:null,told:'',bye:''};
const netNo=()=>framed||!!window.claude,netOn=()=>!!net.code&&!netNo(),canGz=()=>typeof CompressionStream==='function'&&typeof DecompressionStream==='function'; // (inside another page there is no way out)
// a code as somebody may write it: small letters, spaces and dashes in it, the letter O for a zero
const codeOf=s=>{const c=String(s||'').normalize('NFKC').toUpperCase().replace(/[^0-9A-Z]/g,'').replace(/[IL]/g,'1').replace(/O/g,'0');return/^[0-9A-HJKMNP-TV-Z]{16}$/.test(c)?c:''},codeText=c=>c.replace(/(.{4})(?=.)/g,'$1-');
function netUse(c){Object.assign(net,{code:c,tag:c?strSeed('cubeland '+c).toString(36):'',list:null,at:-1e9,no:net.no+1,doing:'',err:'',errN:0,errAt:-1e9,next:c?0:Infinity,okAt:0,here:null,told:'',bye:''});net.bad.clear();net.recs.clear()}
const netKeep=c=>{if(!net.dev)net.dev=newId();if(c)return LSset(NETK,JSON.stringify({code:c,dev:net.dev}));LSdel(NETK);return true};
function netRead(){let c='',d='';try{const q=JSON.parse(LSget(NETK)||'null');if(isO(q)){c=codeOf(q.code);if(typeof q.dev==='string'&&FARID.test(q.dev))d=q.dev}}catch(e){}if(d)net.dev=d;if(c!==net.code)netUse(c);if(c&&!d)netKeep(c)}
// ---- what this device remembers. (net.here: the same for a world that could not be saved here and lives in memory only)
const recOf=id=>{const h=net.here,r=h&&h.id===id?h:net.recs.get(id);return isO(r)&&r.a===net.tag?r:null},moreQ=(r,m)=>[...asL(r&&r.q).filter(v=>v!==m),m].slice(-20);
const recKeep=async(id,r)=>{net.recs.set(id,r);try{await kvPut([['n:'+id,r]],'w:'+id,isO)}catch(e){if(e&&e.message==='taken')net.recs.delete(id);else console.warn(e)}}; // (only of a world that is still here)
async function netRecs(){if(!net.code)return;const t=net.tag,M=new Map((await kvAll('n:')).filter(([,r])=>isO(r)).map(([k,r])=>[k.slice(2),r]));if(t!==net.tag)return;net.recs=M;const b=LSget(BYEK);if(!b)return;LSdel(BYEK);
  try{const[a,id,m]=JSON.parse(b),r=recOf(id);if(a===t&&FARID.test(id)&&typeof m==='string'&&!(r&&r.p===m))await recKeep(id,{...(r||{a}),q:moreQ(r,m)})}catch(e){}} // (what was sent when the page was closed)
// a world as it is now in one short word: it changes with every save that has something new in it, and with its name and mode
const markOf=w=>{const q=cleanMeta({...w,pic:''});return Math.trunc(q.played).toString(36)+'.'+strSeed([q.name,q.mode,q.diff,q.hard||0].join('\n')).toString(36)};
// is the one here (m) one of those that somebody has gone on with there? 2: yes, only that its name or mode was changed here since. Then the newer one can be taken, and the new name goes along
const cameFrom=(m,r,O)=>{const L=[r&&r.r&&r.p,...O.was].filter(Boolean),t=m.split('.')[0];return L.includes(m)?1:L.some(v=>v.split('.')[0]===t)?2:0};
// how the world here (w) stands to the one there (O). new, ahead: it is to go online; same; behind: the one there is newer; both: each of them was played on; far: only there; off, gone: only here, by wish or because it was deleted there
// (the numbers only ever grow: a lower one than we know of is old news)
function stateOf(w,O,r=w&&recOf(w.id)){if(!w)return'far';if(r&&r.x&&!O)return'off';const m=markOf(w);if(!net.list)return r&&r.r?r.p===m?'same':'ahead':'new';if(!O)return r&&r.r?'gone':'new';
  if(r&&r.r>=O.rev)return r.p===m?'same':'ahead';if(O.mark===m)return'same';if(r&&asL(r.q).includes(O.mark))return'ahead';return cameFrom(m,r,O)?'behind':'both'}
const farWorld=id=>net.list?net.list.get(id):undefined;
// the worlds of this device and those that are only there, the last one played first
function allWorlds(){if(!netOn())return worlds;const L=worlds.map(w=>{const O=farWorld(w.id);return O&&stateOf(w,O)==='behind'?{...w,...(cameFrom(markOf(w),recOf(w.id),O)>1?{}:{name:O.w.name,mode:O.w.mode}),day:O.w.day,played:Math.max(w.played,O.w.played)}:w});if(net.list)for(const O of net.list.values())if(!worlds.some(w=>w.id===O.id))L.push(O.w);return L.sort((a,b)=>b.played-a.played)}
// ---- asking and answering
async function readAll(s,max){const r=s.getReader(),L=[];let n=0;for(;;){const{done,value}=await r.read();if(done)break;n+=value.length;if(n>max){r.cancel().catch(()=>{});throw new Error('large')}L.push(value)}return new Blob(L).text()}
const gz=async t=>new Uint8Array(await new Response(new Blob([t]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
// (it may also have come unpacked. A small packet can hold a huge text: that is stopped on the way)
async function ungz(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u[0]===123?new TextDecoder().decode(u):readAll(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip')),1.5e8)}
// comes back with the answer or throws 'net': nobody there, no answer in time, or something that is none. (bye: the page is about to go, the call must outlive it)
async function netCall(f,q,ms,bye){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms),body=JSON.stringify(q);
  try{const r=await fetch(NETU+'/rest/v1/rpc/cubeland_'+f,{method:'POST',headers:{apikey:NETP,'Content-Type':'application/json'},body,signal:c.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',keepalive:!!bye&&body.length<6e4});if(!r.ok)throw new Error('status '+r.status);
    const v=JSON.parse(await readAll(r.body,2e7));if(!isO(v)||typeof v.ok!=='boolean'||!v.ok&&typeof v.error!=='string')throw new Error('answer');return v}catch(e){console.warn('online',f,String(e&&e.message||e));throw new Error('net')}finally{clearTimeout(t)}}
const farOf=q=>isO(q)&&typeof q.id==='string'&&FARID.test(q.id)&&Number.isSafeInteger(q.rev)&&typeof q.mark==='string'&&isO(q.meta)?{id:q.id,rev:q.rev,mark:q.mark,was:asL(q.was).filter(v=>typeof v==='string').slice(0,50),size:nIn(0,1e9,0)(q.size),at:Date.parse(q.at)||0,w:{...cleanMeta({...q.meta,seed:0,pic:''}),id:q.id}}:null;
const metaFar=w=>{const{name,mode,diff,hard,day,played,created,gen,ver}=cleanMeta({...w,pic:''});return{name,mode,diff,hard,day,played,created,gen,ver}};
const nowFar=(id,rev,mark,size,w)=>{const O=farWorld(id);if(net.list)net.list.set(id,{id,rev,mark,was:O?[O.mark,...O.was].slice(0,50):[],size,at:Date.now(),w:{...metaFar(w),seed:0,id}})};
// what is there. (Whoever asks while it is being asked waits for the same answer. And what came to be there meanwhile is not in it: then it is asked once more)
let listQ=null;
function netList(ms=8000){return listQ||(listQ=(async()=>{for(let i=0;;i++){const c=net.code,n=net.no,v=await netCall('list',{p_code:c},ms);if(c!==net.code)throw new Error('net');if(!v.ok)throw new Error(v.error);if(n!==net.no&&i<3)continue;
  net.list=new Map(asL(v.worlds).map(farOf).filter(Boolean).map(q=>[q.id,q]));net.at=performance.now();net.room=nIn(1,1e12,12e6)(v.room);net.most=nIn(1,1e6,30)(v.most);return}})().finally(()=>{listQ=null}))}
// how it went: '' well, else why not. After a failure it is tried again, later and later
function netWent(e){const n=performance.now();net.err=e;if(!e){net.errN=0;net.errAt=-1e9;net.okAt=Date.now()}else{net.errAt=n;net.next=e==='code'?Infinity:n+(e==='busy'?36e5:Math.min(6e5,3e4*2**net.errN++))}return e}
const netWhy=e=>{const m=e&&e.message;return/^(net|busy|code|gone|newer|format|big|mine)$/.test(m)?m:m==='taken'?'open':e&&e.name==='QuotaExceededError'||m==='full'||m==='write'?'room':'net'};
// ---- up: ok, same (nothing new), '' (it is not here any more), or why not
async function netPush(id){
  // (one that could not be saved here is taken out of memory: then it is safe at least there)
  const mem=unsaved()&&world.id===id,mw=mem?title?world:metaNow():null,A=mem?{w:mw,text:hereText(mw)}:await keptText(id);if(!isO(A.w)||!FARID.test(id))return'';
  const m=markOf(A.w),t=net.tag;let r=recOf(id)||{a:t};if(r.r&&r.p===m)return'same';const z=await gz(A.text);if(z.length>NETMAX)return'big';const data=b64(z),keep=async q=>{if(mem)net.here={...q,id};else{if(net.here&&net.here.id===id)net.here=null;await recKeep(id,q)}};
  for(let base=r.r||0,i=0;i<4;i++){if(t!==net.tag)return'';r={a:t,r:r.r,p:r.p,q:moreQ(r,m)};await keep(r);if(t!==net.tag)return'';
    const v=await netCall('put',{p_code:net.code,p_id:id,p_base:base,p_mark:m,p_dev:net.dev,p_meta:metaFar(A.w),p_data:data},Math.min(15e4,2e4+data.length/25));if(t!==net.tag)return'';net.no++;
    if(v.ok&&Number.isSafeInteger(v.rev)){nowFar(id,v.rev,m,z.length,A.w);await keep({a:t,r:v.rev,p:m});return'ok'}
    if(v.error==='gone'){if(net.list)net.list.delete(id);await keep({a:t,x:1});return'gone'}if(v.error!=='old')return v.error||'bad';
    const O=farOf(v.world);if(!O)return'bad';if(net.list)net.list.set(id,O);if(O.mark===m){await keep({a:t,r:O.rev,p:m});return'ok'}
    // something else is there. Is it from here after all, only that the answer was lost (perhaps that of another window)?
    if(!mem){await netRecs();r=recOf(id)||r}if(!asL(r.q).includes(O.mark))return'both';base=O.rev}return'both'}
// ---- down: the version from there takes the place of the one here, whole or not at all, and only when nobody has gone on with that one meanwhile
async function netPull(id){const O=farWorld(id),t=net.tag,was=await kvGet('w:'+id),P=m=>isO(m)?m.played:-1,v=await netCall('get',{p_code:net.code,p_id:id},Math.min(15e4,2e4+(O?O.size:1e6)/20));if(t!==net.tag)throw new Error('net');if(!v.ok){if(v.error==='gone'&&net.list){net.no++;net.list.delete(id)}throw new Error(v.error)}
  if(!Number.isSafeInteger(v.rev)||typeof v.data!=='string')throw new Error('format');let q;try{q=readWorld(await ungz(v.data))}catch(e){throw e&&e.message==='newer'?e:new Error('format')}if(!q.st)throw new Error('format');
  q.meta.id=id;const r={a:t,r:v.rev,p:markOf(q.meta)};if(isO(was)&&O&&cameFrom(markOf(was),recOf(id),O)>1){const c=cleanMeta(was);Object.assign(q.meta,{name:c.name,mode:c.mode,diff:c.diff})}const rows=rowsOf(id,q),K=new Set(rows.map(k=>k[0])),old=[...await kvAll('c:'+id+':'),...await kvAll('m:'+id+':')].filter(([k])=>!K.has(k));
  await kvPut([...old.map(([k])=>[k,undefined]),...rows,['n:'+id,r]],'w:'+id,m=>P(m)===P(was));LSdel(LASTK+id);net.recs.set(id,r)}
// ---- all that has changed goes there, one world after the other. (fresh: it is asked first what is there, even if we have asked a moment ago)
let syncQ=null,syncMore=0;
function netSync(fresh){if(!netOn()||!canGz())return Promise.resolve();if(syncQ){syncMore=syncMore||(fresh?2:1);return syncQ}const code=net.code,ask_=async()=>{net.doing='*';netSay();await netList();net.doing=''};net.next=Infinity;net.sentAt=performance.now();
  return syncQ=(async()=>{let why='';do{fresh=fresh||syncMore>1;syncMore=0;try{if(fresh||!net.list)await ask_();fresh=false;await netRecs();
      const W=await listWorlds(),lone_=unsaved()?world.id:'',cur=!title&&world?world.id:lone_;if(lone_&&!W.some(w=>w.id===lone_))W.push(world);W.sort((a,b)=>(b.id===cur)-(a.id===cur)); // the one that is played comes first
      for(const w of W){if(code!==net.code)return;const id=w.id,O=farWorld(id),s=stateOf(w,O),m=markOf(w),b=net.bad.get(id);if(id!==lone_){if(s==='same'){net.bad.delete(id);const r=recOf(id);if(O&&(!r||!(r.r>=O.rev)))await recKeep(id,{a:net.tag,r:O.rev,p:m});continue}if(s!=='new'&&s!=='ahead'||b&&b.m===m&&performance.now()-b.t<6e5)continue}
        net.doing=id;netSay();const a=await netPush(id);if(code!==net.code)return;if(a==='busy'||a==='code'){why=a;break}if(/^(big|mine|full|bad)$/.test(a))net.bad.set(id,{m,e:a,t:performance.now()});else net.bad.delete(id);
        if(a==='both'&&id===cur&&!title&&net.told!==id){net.told=id;note('다른 기기에서도 이 세계를 하고 있어서 온라인에 올리지 못했어요. 나갔다가 다시 열 때 어느 쪽으로 이어서 할지 고를 수 있어요.','bad')}}
      if(!why&&title&&performance.now()-net.at>6e4)await ask_()} // (what others have done can wait until ours is safe)
    catch(e){if(code!==net.code)return;why=netWhy(e);if(why!=='code'&&why!=='busy')why='net'}}while(syncMore&&!why);netWent(why)})().catch(oops).finally(()=>{syncQ=null;if(code===net.code)net.doing='';netSay()})}
// (a small world goes every two minutes while it is played, a big one every five)
const netGap=()=>{const O=world&&farWorld(world.id);return O&&O.size>1e5?3e5:12e4},netSoon=(ms=0)=>{if(netOn())net.next=Math.min(net.next,performance.now()+ms)};
// once a second: is it time? (Whoever opens the menu may be about to leave)
function netTick(now){if(!netOn()||syncQ||halt())return;const z=scr==='pause',hit=z&&!net.pz&&now-net.sentAt>2e4&&!net.err;net.pz=z;if(title){if(now>=net.next)netSync();return}if(!world||world.temp)return;if(net.next===Infinity&&!net.err)net.next=now+netGap();if(hit||now>=net.next){net.next=now+netGap();Promise.resolve(saveWorld()).then(()=>netSync())}}
// ---- the page is put away or closed: nothing that takes a moment may come to its end any more. A small world is sent as it is, not packed, in a call that outlives the page. true: it is there or on its way
function netBye(){if(!netOn()||loading||going||!world||world.temp||unsaved()||!FARID.test(world.id))return false;const w=world,id=w.id,t=net.tag,r=recOf(id)||{a:t},m=markOf(w);if(r.x||r.r&&r.p===m||net.bye===m)return true;let n=0,u=null;for(const M of mods.values())n+=M.size;if(n>8000)return false;
  try{u=new TextEncoder().encode(hereText(w))}catch(e){}if(!u||u.length>43e3)return false;net.bye=m;LSset(BYEK,JSON.stringify([t,id,m]));
  netCall('put',{p_code:net.code,p_id:id,p_base:r.r||0,p_mark:m,p_dev:net.dev,p_meta:metaFar(w),p_data:b64(u)},2e4,true).then(async v=>{if(t!==net.tag)return;net.no++;const q=recOf(id);if(v.ok&&Number.isSafeInteger(v.rev)&&!(q&&q.r>v.rev)){nowFar(id,v.rev,m,u.length,w);net.okAt=Date.now();await recKeep(id,{a:t,r:v.rev,p:m});netSay()}}).catch(()=>{if(net.bye===m)net.bye=''});return true}
const netHide=()=>{if(!netBye()&&netOn()&&!title&&!loading&&world&&!world.temp)Promise.resolve(saving).then(()=>netSync())};
addEventListener('storage',e=>{if(e.key===NETK||e.key===null){netRead();netSay()}});addEventListener('online',()=>{if(net.err==='net'){net.errN=0;net.errAt=-1e9;net.next=0}});
