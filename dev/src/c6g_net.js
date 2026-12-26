// ---------- Screens for what is kept online ----------
const NETS={new:'아직 온라인에 올리지 않았어요',ahead:'아직 온라인에 올리지 않았어요',same:'온라인에도 저장돼 있어요',behind:'다른 기기에서 더 했어요. 열면 받아 와요',both:'두 기기에서 따로 했어요. 열 때 고를 수 있어요',far:'온라인에 있어요. 열면 받아 와요',off:'이 기기에만 있어요',gone:'온라인에서 지워져서 이 기기에만 있어요'};
const NETW={net:'온라인 저장소에 연결하지 못했어요.',busy:'오늘 쓸 수 있는 만큼 다 썼어요. 내일 다시 할 수 있어요.',code:'이 코드로 저장한 것을 찾지 못했어요.',gone:'이 세계는 온라인에서 지워졌어요.',newer:'더 새로운 큐브랜드에서 저장한 세계예요. 게임을 새로 고친 뒤에 다시 해 주세요.',format:'온라인에 있는 세계가 망가져 있어요.',big:'세계가 너무 커서 온라인에 올릴 수 없어요.',mine:'온라인 자리가 모자라요. 안 쓰는 세계를 온라인에서 지우면 자리가 나요.',full:'지금은 온라인 저장소가 가득 찼어요.',room:'이 기기에 저장 공간이 모자라요.',open:'이 세계는 다른 창에서 하고 있어요.',bad:'온라인에 저장하지 못했어요.'};
const agoText=t=>{const m=fl((Date.now()-t)/6e4);return m<1?'방금':m<60?m+'분 전':m<1440?fl(m/60)+'시간 전':dateOf(t)},whenText=t=>{const d=new Date(t||0);return`${dateOf(t)} ${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`},sizeText=n=>n<1e6?Math.max(1,Math.round(n/1e3))+'KB':(n/1e6).toFixed(1).replace('.0','')+'MB';
// what stands behind each data-net: * how it goes, # how much there is, @ the world that is played, or how the world of that name stands
function netText(k){const n=net.list?net.list.size:0;if(k==='*')return!net.code?'꺼져 있어요':net.doing?'온라인에 저장하는 중':net.err?NETW[net.err]+(net.err==='net'?' 이 기기에는 저장돼 있고, 연결되면 저절로 올려요.':''):net.bad.size?'온라인에 올리지 못한 세계가 있어요':net.okAt?`온라인 저장: ${agoText(net.okAt)}`:'온라인 저장이 켜져 있어요';
  if(k==='#'){let s=0;if(net.list)for(const O of net.list.values())s+=O.size;return net.list?`온라인에 있는 세계 ${n}개 · ${sizeText(s)} (모두 ${net.most}개, ${sizeText(net.room)}까지)`:'온라인에 무엇이 있는지 아직 몰라요'}
  const id=k==='@'?world&&world.id||'':k;if(net.doing===id)return'온라인에 올리는 중';const O=farWorld(id);if(k==='@'){const r=recOf(id);return r&&r.x?NETS.off:net.told===id?NETS.both:O?`온라인 저장: ${agoText(O.at)}`:net.err?NETW[net.err]:NETS.new}
  const w=worlds.find(q=>q.id===id),b=net.bad.get(id),s=stateOf(w,O);return b&&(s==='new'||s==='ahead')?NETW[b.e]:NETS[s]}
// what is on the screen follows, and the two lists of worlds are painted anew when others are in them
let netSeen='';const farKey=()=>JSON.stringify(allWorlds().map(w=>[w.id,w.name,w.played])),netEl=(t,k)=>{const o=el(t,{},netText(k));o.dataset.net=k;return o};
function netSay(){for(const e of menuEl.querySelectorAll('[data-net]')){const t=netText(e.dataset.net);if(e.textContent!==t)e.textContent=t}if(title&&!halt()&&(scr==='title'||scr==='worlds')&&farKey()!==netSeen)paintMenu();else if(scr==='net'&&!halt()&&scrA[1]!==net.code)paintMenu()}
// ---- a question with more than two answers: [what, in small letters, its value, look]. null: none of them
for(const k of['pick','net','code','far'])PAUSES.add(k);
SCR.pick=(tt,tx,L,res)=>card(tt,el('p',{},tx),el('div.stack',{},L.map(([t,s,v,c])=>btn(s?[el('span',{},t),el('small',{},s)]:t,()=>res(v),c||''))),btn('취소',()=>res(null),'plain',{autofocus:true}));
const choose=(t,x,L)=>new Promise(r=>show('pick',t,x,L,v=>{back();r(v)}));
// whoever goes back from a question says no
const sayNo=()=>{if(scr==='ask')scrA[4](false);else if(scr==='pick')scrA[3](null);else return false;return true};
// ---- switching it on and off
SCR.net=open_=>{scrA=[open_,net.code];const shut=btn('닫기',back,'plain'),no=t=>card('온라인 저장',el('p',{},t),shut);
  if(netNo())return no(window.claude?'이 링크 안에서는 밖으로 연결할 수 없어서 온라인 저장을 쓸 수 없어요. 게임 파일(index.html)을 받아서 열거나 게임이 올라간 주소에서 하면 쓸 수 있어요. 여기서 하던 세계는 세계 목록의 ‘관리’에서 파일로 내보내 옮길 수 있어요.':'다른 페이지 안에서 열려 있어서 온라인 저장을 쓸 수 없어요. 게임을 새 창에서 열어 주세요.');
  if(!canGz())return no('이 브라우저는 오래돼서 온라인 저장을 쓸 수 없어요. 새 버전으로 바꾸거나 다른 브라우저에서 해 주세요.');
  if(!net.code)return card('온라인 저장',el('p',{},'세계를 온라인에도 저장해 두면 이 기기에서 지워져도 남아 있고, 다른 기기에서 이어서 할 수 있어요. 가입은 없고 ‘이어하기 코드’ 하나면 돼요.'),el('div.stack',{},btn([el('span',{},'새로 시작하기'),el('small',{},'코드를 만들고 이 기기의 세계를 모두 올려요')],netNew,'big'),btn([el('span',{},'코드가 있어요'),el('small',{},'다른 기기에서 쓰던 코드를 넣어요')],()=>show('code'))),el('p.dim',{},'건물과 물건은 물론 표지판과 책에 쓴 글도 올라가니, 이름이나 전화번호 같은 개인 정보는 적지 마세요.'),shut);
  const c=codeText(net.code);return card('온라인 저장',el('div.netb.scroll',{},el('p.code',{},open_?c:c.replace(/\w(?=.{4})/g,'•')),row(btn(open_?'가리기':'보기',()=>{scrA=[!open_];paintMenu()}),btn('복사하기',()=>copyText(c,'코드를 복사했어요'))),
      el('p.clash',{},'‘이어하기 코드’예요. 꼭 적어 두세요! 잃어버리면 다시 찾을 수 없고, 아는 사람은 누구나 세계를 열고 지울 수 있어요.'),el('p',{},'다른 기기의 ‘온라인 저장’에 이 코드를 넣으면 이어서 할 수 있어요.'),netEl('p','*'),netEl('p.dim','#')),
    row(btn('이 기기에서 끄기',netOff,'plain'),btn('온라인에서 모두 지우기',netForget,'bad')),row(shut,btn('지금 저장하기',netNow,'go')))};
const toWorlds=()=>{scrStack=scrStack.filter(q=>!/^(net|code|far|edit|worlds)$/.test(q[0]));scr='';show('worlds')};
async function copyText(s,t){const a=el('textarea',{value:s,readOnly:true,style:'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0'});menuEl.append(a);await copyAll(a,t);a.remove()}
const keepCode=c=>{if(!netKeep(c))note('이 브라우저는 코드를 기억하지 못해요. 다음에 할 때 코드를 다시 넣어 주세요.','bad')};
async function netNew(){let c='',e_='';await during('코드를 만드는 중',async()=>{try{const v=await netCall('start',{},9000);if(v.ok&&codeOf(v.code)===v.code)c=v.code;else e_=v.error||'bad'}catch(e){e_='net'}},0);if(!c){note(NETW[e_]||NETW.net,'bad');return}netUse(c);keepCode(c);scrA=[true];paintMenu();netSync()}
SCR.code=()=>{const t=el('input',{id:'ncode',placeholder:'XXXX-XXXX-XXXX-XXXX',maxLength:80,autocomplete:'off',autocapitalize:'characters',spellcheck:false,enterKeyHint:'go'}),why=el('p.clash',{role:'status',hidden:true}),say=s=>{why.textContent=s;why.hidden=!s};
  const go=async()=>{const c=codeOf(t.value);if(!c){say('코드는 영어 글자와 숫자 16자리예요.'+(/[ㄱ-ㅎㅏ-ㅣ가-힣]/.test(t.value)?' 한글로 써지면 한/영 키를 눌러 주세요.':' 빠지거나 더 들어간 글자가 없는지 봐 주세요.'));return}say('');let e_='';await during('코드를 확인하는 중',async()=>{netUse(c);try{await netList(9000);await netRecs()}catch(e){e_=netWhy(e);netUse('')}},0);if(e_){say(e_==='code'?'그런 코드가 없어요. 글자를 다시 확인해 주세요.':NETW[e_]);return}keepCode(c);
    const mine=worlds.filter(w=>stateOf(w,farWorld(w.id))==='new');if(mine.length){const a=await choose(`이 기기에도 세계가 ${mine.length}개 있어요`,'이 코드로 함께 온라인에 올릴까요?',[['함께 올리기','다른 기기에서도 보이게 돼요','all','go'],['이 기기에만 두기','나중에 ‘관리’에서 하나씩 올릴 수 있어요','none']]);if(a!=='all')for(const w of mine)await recKeep(w.id,{a:net.tag,x:1})}
    toWorlds();note(net.list&&net.list.size?`온라인에 있는 세계 ${net.list.size}개를 찾았어요`:'코드를 넣었어요. 온라인에는 아직 세계가 없어요.');netSync()};
  t.onkeydown=e=>{e.stopPropagation();if(halt())return;if(e.key==='Enter')go();if(e.key==='Escape')back()};return card('코드 넣기',el('p',{},'다른 기기의 ‘온라인 저장’에 나오는 이어하기 코드를 넣으세요.'),t,why,row(btn('취소',back,'plain'),btn('이어하기',go,'go')))};
// everything at once, because somebody asked for it. true: all of it is there
async function netAll(t){await during(t,()=>netSync(true),0);if(net.err)note(NETW[net.err],'bad');return!net.err}
async function netNow(){if(!await netAll('온라인에 저장하는 중'))return;const n=worlds.filter(w=>net.bad.has(w.id)).length;if(n)note(`세계 ${n}개를 올리지 못했어요. ${NETW[[...net.bad.values()][0].e]}`,'bad');else note('모두 온라인에 저장했어요')}
async function netOff(){const a=await choose('이 기기에서 끌까요?',['온라인에 있는 세계는 그대로 남아요. 다시 켜려면 이 코드가 있어야 해요.',el('br'),el('span',{style:'white-space:nowrap'},codeText(net.code))],[['끄기','받아 둔 세계는 이 기기에도 남아요','off'],['끄고 세계도 이 기기에서 지우기','여럿이 쓰는 컴퓨터라면 이렇게 하세요. 온라인에 저장된 세계만 지워요','wipe','bad']]);if(!a)return;let left=0;
  if(a==='wipe'){if(!await netAll('마지막으로 저장하는 중'))return;await during('이 기기에서 지우는 중',async()=>{await loadList();for(const w of[...worlds])if(!/^(same|behind)$/.test(stateOf(w,farWorld(w.id)))||await busyWorld(w.id)||!await dropWorld(w))left++;await loadList()},0)}
  netUse('');netKeep('');if(a==='wipe'){titleScene();note(left?`온라인 저장을 껐어요. 온라인에 없는 세계 ${left}개는 지우지 않았어요.`:'온라인 저장을 끄고 세계를 이 기기에서 지웠어요')}else note('온라인 저장을 껐어요');if(scr==='net')paintMenu()}
async function netForget(){const n=net.list?[...net.list.keys()].filter(id=>!worlds.some(w=>w.id===id)).length:0;if(!await ask('온라인에 저장한 것을 모두 지울까요?',`이 코드와 이 코드로 저장한 세계가 온라인에서 모두 사라지고 되돌릴 수 없어요.${n?` 이 기기에 없는 세계 ${n}개는 완전히 없어져요.`:''} 이 기기에 있는 세계는 남아요.`,'모두 지우기'))return;let e_='';
  await during('온라인에서 지우는 중',async()=>{if(syncQ)await inTime(syncQ,2e4);try{const v=await netCall('forget',{p_code:net.code},15e3);if(!v.ok&&v.error!=='code')e_=v.error}catch(e){e_='net'}},0);if(e_){note(NETW[e_]||NETW.net,'bad');return}netUse('');netKeep('');if(scr==='net')paintMenu();note('온라인에 저장한 것을 모두 지웠어요')}
// ---- one world that is only there
SCR.far=id=>{const O=farWorld(id);if(!O||worlds.some(w=>w.id===id))return SCR.worlds();const w=O.w;return card('온라인에 있는 세계',el('div.form',{},el('label',{},'이름'),el('p',{},w.name),el('label',{},'게임 모드'),el('p',{},modeOf(w)),el('label',{},'한 날'),el('p',{},`${w.day||1}일째`),el('label',{},'저장한 때'),el('p',{},whenText(O.at)),el('label',{},'크기'),el('p',{},sizeText(O.size))),
  row(btn('온라인에서 지우기',async()=>{if(await ask('세계를 지울까요?',`‘${w.name}’은(는) 온라인에만 있어요. 지우면 완전히 사라지고 되돌릴 수 없어요.`,'지우기')&&await farDrop(id))toWorlds()},'bad'),btn('받아서 열기',()=>play(id),'go')),btn('뒤로',back,'plain'))};
async function farDrop(id){let e_='';await during('온라인에서 지우는 중',async()=>{if(syncQ)await inTime(syncQ,2e4);const O=farWorld(id);if(!O)return;try{const v=await netCall('delete',{p_code:net.code,p_id:id,p_base:O.rev},15e3);net.no++;if(v.ok){if(net.list)net.list.delete(id);if(worlds.some(w=>w.id===id))await recKeep(id,{a:net.tag,x:1})}else{e_=v.error;if(e_==='old')await netList()}}catch(e){e_=e_||netWhy(e)}},0);
  if(e_)note(e_==='old'?'방금 다른 기기에서 더 했어요. 다시 확인하고 지워 주세요.':NETW[e_]||NETW.net,'bad');return!e_}
// one world of this device is to go there now
async function netUp(id){let a='';await during('온라인에 올리는 중',async()=>{if(syncQ)await inTime(syncQ,2e4);try{if(!net.list)await netList();const r=recOf(id);if(!farWorld(id)||r&&r.x)await recKeep(id,{a:net.tag});a=await netPush(id)}catch(e){a=netWhy(e)}},0);if(a==='ok'||a==='same'){net.bad.delete(id);note('온라인에 저장했어요')}else note(a==='both'?NETS.both:NETW[a]||NETW.bad,'bad')}
// ---- before a world is opened: is there a newer one? false: it is not to be opened. (Without an answer it goes on with what is here)
async function getWorld(id){let e_='';await during('온라인에서 받는 중',async()=>{if(!await takeWorld(id)){e_='open';return}try{await bringHome(id);await netPull(id)}catch(e){console.warn(e);e_=netWhy(e)}finally{freeWorld()}if(!e_&&world&&world.id===id){world=null;titleWorldFor=''}await loadList()},0);return e_}
// (a copy of what is here, under a name of its own)
async function twinWorld(id){try{await during('복사하는 중',async()=>{const q=readWorld((await keptText(id)).text),n=newId();q.meta={...q.meta,id:n,name:text(32)(q.meta.name).slice(0,27)+' (사본)'};await kvPut(rowsOf(n,q))},0);return true}catch(e){console.warn(e);note('복사하지 못했어요. '+NETW[netWhy(e)==='room'?'room':'format'],'bad');return false}}
async function netFirst(id){const here=()=>worlds.find(w=>w.id===id),T=()=>performance.now();if(unsaved()&&world.id===id||here()&&await busyWorld(id))return true;
  await during('온라인을 확인하는 중',async()=>{if(T()-net.at>1500&&(!here()||navigator.onLine!==false))await inTime(netList().catch(e=>netWent(netWhy(e))),here()?3500:9000);await netRecs()},0);const O=farWorld(id),w=here(),s=stateOf(w,O);
  if(s==='both'){const a=await choose('두 기기에서 따로 했어요',`‘${w.name}’을(를) 이 기기에서도 하고 다른 기기에서도 했어요. 어느 쪽으로 이어서 할까요? 고르지 않은 쪽은 사라져요.`,[['이 기기에서 한 것',`${w.day||1}일째 · ${whenText(w.played)}까지`,'here'],['온라인에 있는 것',`${O.w.day||1}일째 · ${whenText(O.w.played)}까지`,'far'],['둘 다 남기기','온라인에 있는 것으로 이어서 하고, 이 기기에서 한 것은 사본으로 남겨요','all','go']]);
    if(!a)return false;net.told='';if(a==='here'){await recKeep(id,{a:net.tag,r:O.rev,p:''});return true}if(a==='all'&&!await twinWorld(id))return false}
  else if(s!=='far'&&s!=='behind')return true;
  const e_=await getWorld(id);if(!e_)return true;if(!here()){note('세계를 받지 못했어요. '+(NETW[e_]||''),'bad');return false}if(e_==='open'||e_==='gone')return true;
  return ask('온라인에 있는 것을 받지 못했어요',`${NETW[e_]||''} 다른 기기에서 더 한 것 없이, 이 기기에 있는 것으로 할까요? 나중에 어느 쪽을 남길지 고를 수 있어요.`,'이 기기에 있는 것으로 하기',false)}
// ---- the game comes back into sight: has somebody gone on with this world on another device?
async function netBack(){const may=()=>netOn()&&!title&&!halt()&&world&&!world.temp&&!unsaved()&&!pl.dead&&!ui.open&&!chatOn&&(!scr||scr==='pause');if(!may()||performance.now()-net.at<2e4)return;const id=world.id;try{await netList(6000)}catch(e){return}if(!may()||world.id!==id)return;const O=farWorld(id);if(!O||stateOf(world,O)!=='behind'||net.told===id+O.rev)return;net.told=id+O.rev;
  if(!await ask('다른 기기에서 더 했어요',`‘${world.name}’을(를) 다른 기기에서 이어서 했어요. 그것을 받아서 할까요? 취소하면 여기 있는 것으로 계속해요.`,'받아서 하기',false)||!world||world.id!==id||title)return;world.temp=true;await quitWorld();titleWorldFor='';world=null;await play(id)}
