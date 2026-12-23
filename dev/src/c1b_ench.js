// ---------- Enchantments: name, highest level, weight, what they fit, lowest cost of a level, width of its range, group ----------
const ENCH={prot:['보호',4,10,'armor',l=>1+(l-1)*11,11,'p'],fireprot:['화염 보호',4,5,'armor',l=>10+(l-1)*8,8,'p'],feather:['가벼운 착지',4,5,'feet',l=>5+(l-1)*6,6],blast:['폭발 보호',4,2,'armor',l=>5+(l-1)*8,8,'p'],proj:['발사체 보호',4,5,'armor',l=>3+(l-1)*6,6,'p'],
  resp:['호흡',3,2,'head',l=>10*l,30],aqua:['친수성',1,2,'head',()=>1,40],sharp:['날카로움',5,10,'edge',l=>1+(l-1)*11,20,'s'],smite:['강타',5,5,'edge',l=>5+(l-1)*8,20,'s'],bane:['살충',5,5,'edge',l=>5+(l-1)*8,20,'s'],
  knock:['밀치기',2,5,'sword',l=>5+20*(l-1),50],fire:['발화',2,2,'sword',l=>10+20*(l-1),50],loot:['약탈',3,2,'sword',l=>15+(l-1)*9,50],sweep:['휩쓸기',3,2,'sword',l=>5+(l-1)*9,15],
  eff:['효율',5,10,'dig',l=>1+10*(l-1),50],silk:['섬세한 손길',1,1,'dig',()=>15,50,'m'],unbreak:['내구성',3,5,'dur',l=>5+(l-1)*8,50],fortune:['행운',3,2,'dig',l=>15+(l-1)*9,50,'m'],
  power:['힘',5,10,'bow',l=>1+(l-1)*10,15],punch:['밀어내기',2,2,'bow',l=>12+(l-1)*20,25],flame:['화염',1,2,'bow',()=>20,30],inf:['무한',1,1,'bow',()=>20,30,'i'],quick:['빠른 장전',3,5,'cross',l=>12+(l-1)*20,50],multi:['여러 발',1,2,'cross',()=>20,30,'x'],pierce:['꿰뚫기',4,10,'cross',l=>1+(l-1)*10,50,'x'],lunge:['돌진',3,2,'spear',l=>5+(l-1)*8,20],luck:['바다의 행운',3,2,'rod',l=>15+(l-1)*9,50],lure:['미끼',3,2,'rod',l=>15+(l-1)*9,50],mend:['수선',1,2,'dur',()=>25,50,'i',1],
  thorns:['가시',3,1,'chest',l=>10+20*(l-1),50],depth:['물갈퀴',3,2,'feet',l=>10*l,15,'w'],frost:['차가운 걸음',2,2,'feet',l=>10*l,15,'w',1],bind:['귀속 저주',1,1,'armor',()=>25,25,'',1],vanish:['소실 저주',1,1,'dur',()=>25,25,'',1]};
const CURSE=new Set(['bind','vanish']);
const ROMAN=['','I','II','III','IV','V'],enchName=(k,l)=>ENCH[k]?ENCH[k][0]+(ENCH[k][1]>1?' '+(ROMAN[l]||l):''):k;
const clash=(a,b)=>a!==b&&ENCH[a][6]&&ENCH[a][6]===ENCH[b][6];
// may the enchantment sit on this item; far: through an anvil, which allows a few more
function enchFits(k,id,far){if(id===BOOK||id===EBOOK)return true;const t=IT[id],c=ENCH[k][3];if(!t||!t.dur)return false;switch(c){case'armor':return t.armor!==undefined;case'feet':return t.armor===3;case'chest':return t.armor===1||!!far&&t.armor!==undefined;case'head':return t.armor===0;case'edge':return t.tool==='sword'||t.tool==='spear'||!!far&&t.tool==='axe';case'sword':return t.tool==='sword'||t.tool==='spear'&&k!=='sweep';case'cross':case'spear':return t.tool===c;case'dig':return['pick','axe','shovel','hoe'].includes(t.tool)||!!far&&k==='eff'&&t.tool==='shears';case'bow':return t.tool==='bow';case'rod':return t.tool==='rod'}return true}
const enchVal=id=>id===BOOK?1:IT[id]?IT[id].ench||0:0;
function wpickR(L,r){let t=0;for(const l of L)t+=l[1];t*=r();for(const l of L)if((t-=l[1])<0)return l;return L[L.length-1]}
// enchantments for an item at a table level
function rollEnch(id,lv,r=Math.random,tre){const v=enchVal(id);if(!v)return null;lv+=1+(r()*(fl(v/4)+1)|0)+(r()*(fl(v/4)+1)|0);lv=Math.max(1,Math.round(lv+lv*(r()+r()-1)*.15));
  let L=[];for(const k in ENCH){const e=ENCH[k];if(e[7]&&!tre||!enchFits(k,id))continue;for(let l=e[1];l>0;l--){const a=e[4](l);if(lv>=a&&lv<=a+e[5]){L.push([k,e[2],l]);break}}}if(!L.length)return null;
  const o={};let p=wpickR(L,r);o[p[0]]=p[2];while((r()*50|0)<=lv){L=L.filter(q=>q[0]!==p[0]&&!clash(q[0],p[0]));if(!L.length)break;p=wpickR(L,r);o[p[0]]=p[2];lv=lv>>1}return o}
const enchBook=(lv,tre)=>({id:EBOOK,n:1,e:rollEnch(BOOK,lv,Math.random,tre)||{unbreak:1}}),
  anyEnch=r=>{const K=Object.keys(ENCH),k=K[r()*K.length|0];return{[k]:1+(r()*ENCH[k][1]|0)}}; // one enchantment of any kind
// the three offers of a table with sh book shelves around it
function offers(s,sh){if(!s||s.e||!enchVal(s.id)||s.n>1&&s.id!==BOOK)return[];const r=rng(Math.imul(pl.xpSeed,7919)+s.id*31+sh+1),b=Math.min(15,sh),L=[];for(let i=0;i<3;i++){const j=1+(r()*8|0)+(b>>1)+(r()*(b+1)|0);let c=i===0?Math.max(fl(j/3),1):i===1?fl(j*2/3)+1:Math.max(j,b*2);if(c<i+1)c=0;const e=c?rollEnch(s.id,c,rng(Math.imul(pl.xpSeed+i,104729)+s.id)):null;L.push(e?{c,e}:null)}return L}
function shelves(x,y,z){let n=0;for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){if(Math.abs(dx)<2&&Math.abs(dz)<2)continue;for(let dy=0;dy<2;dy++)if(get(x+dx,y+dy,z+dz)===BOOKSHELF&&get(x+(dx/2|0),y+dy,z+(dz/2|0))===AIR)n++}return n}
// ---------- anvil ----------
const REPM={wood:-PLANKS,stone:[COBBLE,COBDEEP],iron:IRON,gold:GOLD,diamond:DIAMOND,leather:LEATHER,copper:COPPER,turtle:SCUTE};
const repairWith=id=>{const t=IT[id];return !t?null:t.tool==='shield'?-PLANKS:REPM[t.mt]||null};
// result, price in levels and how much of the second stack is used
function anvilOut(a,b,nm){if(!a)return null;const t=IT[a.id],o={...a};if(a.e)o.e={...a.e};let c=0,use=0,ren=0;const rc=(a.rc||0)+(b?b.rc||0:0);
  if(b){const mt=repairWith(a.id),book=b.id===EBOOK;if(mt&&t.dur&&ingOk(mt,b.id)){let d=a.d||0,n=0;if(!d)return null;while(d>0&&n<b.n){d=Math.max(0,d-fl(t.dur/4));n++}c+=n;use=n;o.d=d}
    else{if(!book&&(b.id!==a.id||!t||!t.dur)||a.n>1)return null;use=1;if(!book){const l=2*t.dur-(a.d||0)-(b.d||0)+fl(t.dur*.12),d=Math.max(0,t.dur-l);if(d<(a.d||0)){o.d=d;c+=2}}
      const E=o.e||{};let ok=0,no=0;for(const k in b.e||{}){const h=E[k]||0;let l=b.e[k];l=l===h?l+1:Math.max(l,h);let f=a.id===EBOOK||enchFits(k,a.id,1);for(const q in E)if(clash(q,k)){f=false;c++}if(!f){no++;continue}ok++;l=Math.min(l,ENCH[k][1]);E[k]=l;const w=ENCH[k][2];let m=w>=10?1:w>=5?2:w>=2?4:8;if(book)m=Math.max(1,m>>1);c+=m*l}if(no&&!ok)return null;if(Object.keys(E).length)o.e=E}}
  if(!o.d)delete o.d;if(nm!==undefined&&nm!==(a.nm||nameOf(a.id))&&nm!==(a.nm||'')){ren=1;c++;if(nm.trim())o.nm=nm.trim().slice(0,30);else delete o.nm}
  if(c<=0)return null;let cost=rc+c;if(ren===c&&cost>=40)cost=39;if(ren!==c)o.rc=Math.max(a.rc||0,b?b.rc||0:0)*2+1;return{out:o,cost,use,far:cost>=40&&!creative()}}
