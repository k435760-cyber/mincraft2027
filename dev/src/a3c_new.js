// ---------- Making the newest things ----------
{const PRISM_=[COD,SALMON],P=-PLANKS,S=STICK,V=(b,v)=>b+1000*v,CO=[COAL,CHARCOAL];
sp(['PPP','HHH','PPP'],{P,H:-SLAB_P},CHSHELF);sp([' B ','B B',' B '],{B:BRICKI},DPOT);sp(['CCC','CCC'],{C:COPPER},CBARS,16);sp(['N','I','N'],{N:NUGC,I:COPPER},CCHAIN);sp(['NNN','NTN','NNN'],{N:NUGC,T:CTORCH},CLANT);sp(['N','C','S'],{N:NUGC,C:CO,S},CTORCH,4);sp(['CCC','CHC','CCC'],{C:COPPER,H:CHEST},CCHEST);
WOOD.forEach((w,v)=>sp(['LLL','   ','LLL'],{L:V(STRIPPED,v)},V(WSHELF,v),6));DYES.forEach((d,v)=>sp(['WWW','WWW',' S '],{W:V(WOOL,v),S},V(BANNER,v)));
sp(['SSS','SWS','SSS'],{S,W:-WOOL},PAINT);sp(['S','L'],{S:STRING,L:LEATHER},BUNDLE);sp(['SSS',' S ','SPS'],{S,P:V(SLAB_S,1)},ASTAND);sp(['SIS','THT',' S '],{S,I:IRON,T:STRING,H:HOOK},CROSSBOW);
[P,[COBBLE,COBDEEP],COPPER,IRON,GOLD,DIAMOND].forEach((M,i)=>sp(['  M',' S ','S  '],{M,S},SPEAR0+i));
sp(['F','C','S'],{F:FEATHER,C:COPPER,S},BRUSH);sp(['BBB','BIB','BBB'],{B:V(STONEV,6),I:IRON},LODE);sp(['HH','HH'],{H:HONEYB},HONEYBL);sl([HONEYBL,BOTTLE,BOTTLE,BOTTLE,BOTTLE],HONEYB,4);sl([BOOK,INK,FEATHER],WBOOK);sl([PAPER,GUNPOWDER],ROCKET,3);sl([GUNPOWDER,-DYE],STAR);sp(['PPP','PCP','PPP'],{P:PAPER,C:COMPASS},EMAP);
sl([PAPER,FLOWERS],PATN);sl([PAPER,V(MINERAL,0)],V(PATN,1));sl([PAPER,PRISM_],V(PATN,2));sl([PAPER,V(MINERAL,7)],V(PATN,3));sl([PAPER,COMPASS],V(PATN,4));sl([PAPER,V(MINERAL,2)],V(PATN,5));
for(const b of[CBARS,CCHAIN,CLANT,CCHEST])for(let v=0;v<4;v++)sl([V(b,v),HONEYC],V(b,v+4));
SMELT[SPEAR0+2]=[NUGC,.1];SMELT[SPEAR0+3]=[NUGI,.1];SMELT[SPEAR0+4]=[NUGG,.1]}
// ---------- stacks that carry something of their own ----------
// fl gunpowder in a rocket, fx its stars, fw one star, pt pattern of a banner, f sides of a pot, mp number of a map, c what is in a bundle, pg/ti/au/cp a book, lo a lodestone, ld what a crossbow is loaded with
const XF=['fl','fx','fw','pt','f','mp','c','pg','ti','au','cp','lo','ld','zo'];
const exEq=(a,b)=>{for(const k of XF){const p=a[k],q=b[k];if(p===q)continue;if(p===undefined||q===undefined||JSON.stringify(p)!==JSON.stringify(q))return false}return true};
const hasEx=s=>XF.some(k=>s[k]!==undefined),exOfS=s=>{const o={};for(const k of XF)if(s[k]!==undefined)o[k]=s[k];return o};
// crafting where the result depends on what lies in the grid; keep: places that are not used up
const FWSH=['작은 공','큰 공','별','흩날림'];
function specialOf(A,w){const L=[];A.forEach((s,i)=>{if(s)L.push([s,i])});if(!L.length)return null;const of=f=>L.filter(([s])=>f(s.id)),n=L.length,cl=s=>({...s,n:1});
  const gp=of(q=>q===GUNPOWDER),dy=of(q=>bs(q)===DYE),st=of(q=>q===STAR),pa=of(q=>q===PAPER);
  if(pa.length===1&&gp.length>=1&&gp.length<=3&&st.length+gp.length+1===n){const o={id:ROCKET,n:3,...(gp.length>1?{fl:gp.length}:{})},fx=st.map(([s])=>s.fw).filter(Boolean);if(fx.length)o.fx=fx;return{o}}
  if(gp.length===1&&dy.length>0&&!st.length){const sh_=of(q=>q===EMBER||q===NUGG||q===FEATHER),tr=of(q=>q===DIAMOND),tw=of(q=>q===GLOWDUST);if(sh_.length<2&&tr.length<2&&tw.length<2&&1+dy.length+sh_.length+tr.length+tw.length===n){const f={s:sh_.length?{[EMBER]:1,[NUGG]:2,[FEATHER]:3}[sh_[0][0].id]:0,c:dy.map(([s])=>vr(s.id))};if(tr.length)f.t=1;if(tw.length)f.w=1;return{o:{id:STAR,n:1,fw:f}}}}
  if(st.length===1&&st[0][0].fw&&dy.length>0&&dy.length+1===n)return{o:{id:STAR,n:1,fw:{...st[0][0].fw,f:dy.map(([s])=>vr(s.id))}}};
  const bu=of(q=>bs(q)===BUNDLE);if(bu.length===1&&dy.length===1&&n===2&&vr(bu[0][0].id)!==vr(dy[0][0].id)+1)return{o:{...cl(bu[0][0]),id:BUNDLE+1000*(vr(dy[0][0].id)+1)}};
  const sb=of(q=>q===SBOOK),wb=of(q=>q===WBOOK);if(sb.length===1&&wb.length>0&&wb.length+1===n&&(sb[0][0].cp||0)<2)return{o:{...cl(sb[0][0]),n:wb.length,cp:(sb[0][0].cp||0)+1},keep:sb[0][1]};
  const ba=of(q=>bs(q)===BANNER);if(ba.length===2&&n===2&&ba[0][0].id===ba[1][0].id&&!!ba[0][0].pt!==!!ba[1][0].pt){const k=ba[0][0].pt?0:1;return{o:cl(ba[k][0]),keep:ba[k][1]}}
  const mp=of(q=>q===MAP),em=of(q=>q===EMAP);if(mp.length===1&&mp[0][0].mp){if(em.length>0&&em.length+1===n)return{o:{...cl(mp[0][0]),n:em.length+1}};if(w===3&&n===9&&pa.length===8&&mp[0][1]===4&&mapScale(mp[0][0].mp)<4)return{o:{id:MAP,n:1,mp:mp[0][0].mp,zo:1},zoom:1}}
  if(w===3&&n===4&&[1,3,5,7].every(i=>A[i]&&(A[i].id===BRICKI||bs(A[i].id)===SHERD))&&L.some(([s])=>bs(s.id)===SHERD))return{o:{id:DPOT,n:1,f:[7,3,5,1].map(i=>A[i].id===BRICKI?-1:vr(A[i].id))}};
  return null}
