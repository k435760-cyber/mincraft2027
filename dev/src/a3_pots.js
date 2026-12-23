// ---------- Potions: name, colour, effects [what, seconds, level] ----------
const EMBER=528,MCREAM=529;
const PTS=[['물이 든 병','#3a62d8',[]],['밋밋한 물약','#4a72e0',[]],
  ['신속의 물약','#7cc8e8',[['speed',180,0]]],['오래가는 신속의 물약','#7cc8e8',[['speed',480,0]]],['강한 신속의 물약','#7cc8e8',[['speed',90,1]]],
  ['도약의 물약','#6ae08a',[['jump',180,0]]],['오래가는 도약의 물약','#6ae08a',[['jump',480,0]]],['강한 도약의 물약','#6ae08a',[['jump',90,1]]],
  ['치유의 물약','#f0384a',[['heal',0,0]]],['강한 치유의 물약','#f0384a',[['heal',0,1]]],['독 물약','#6aa040',[['poison',45,0]]],['오래가는 독 물약','#6aa040',[['poison',90,0]]],['강한 독 물약','#6aa040',[['poison',21.6,1]]],
  ['수중 호흡의 물약','#4a90e0',[['breath',180,0]]],['오래가는 수중 호흡의 물약','#4a90e0',[['breath',480,0]]],['야간 투시의 물약','#4450d0',[['night',180,0]]],['오래가는 야간 투시의 물약','#4450d0',[['night',480,0]]],
  ['화염 저항의 물약','#f08a2c',[['fireres',180,0]]],['오래가는 화염 저항의 물약','#f08a2c',[['fireres',480,0]]],['힘의 물약','#b8302c',[['strength',180,0]]],['오래가는 힘의 물약','#b8302c',[['strength',480,0]]],['강한 힘의 물약','#b8302c',[['strength',90,1]]],
  ['재생의 물약','#e070c0',[['regen',45,0]]],['오래가는 재생의 물약','#e070c0',[['regen',90,0]]],['강한 재생의 물약','#e070c0',[['regen',22.5,1]]],['나약함의 물약','#7a7a80',[['weak',90,0]]],['오래가는 나약함의 물약','#7a7a80',[['weak',240,0]]],
  ['느려짐의 물약','#66789c',[['slow',90,0]]],['오래가는 느려짐의 물약','#66789c',[['slow',240,0]]],['강한 느려짐의 물약','#66789c',[['slow',20,3]]],['고통의 물약','#5c1a22',[['harm',0,0]]],['강한 고통의 물약','#5c1a22',[['harm',0,1]]],
  ['투명의 물약','#c4ccd8',[['invis',180,0]]],['오래가는 투명의 물약','#c4ccd8',[['invis',480,0]]],['느린 낙하의 물약','#f0e8c8',[['glide',90,0]]],['오래가는 느린 낙하의 물약','#f0e8c8',[['glide',240,0]]]];
reg(POTION,'물약','potion',{stack:1,vn:PTS.map(p=>p[0]),tint:v=>TPOT+v});reg(SPLASH,'투척용 물약','splash',{stack:1,vn:PTS.map(p=>'던지는 '+p[0]),tint:v=>TPOT+v});reg(EMBER,'불씨 가루','ember');reg(MCREAM,'마그마 크림','mcream');
// what a bottle turns into with an ingredient
const BREWS=(()=>{const M=new Map(),a=(p,i,q)=>M.set(p*1000+i,q);a(0,MUSH_R,1);a(0,FSEYE,25);for(const[i,q]of[[SUGAR,2],[RFOOT,5],[GMELON,8],[SPIDEREYE,10],[PUFFER,13],[GCARROT,15],[MCREAM,17],[EMBER,19],[SHARD,22],[FEATHER,34]])a(1,i,q);
  for(const[p,q]of[[2,3],[5,6],[10,11],[13,14],[15,16],[17,18],[19,20],[22,23],[25,26],[27,28],[32,33],[34,35]])a(p,REDSTONE,q);for(const[p,q]of[[2,4],[5,7],[8,9],[10,12],[19,21],[22,24],[27,29],[30,31]])a(p,GLOWDUST,q);
  for(const[p,q]of[[2,27],[3,28],[4,29],[5,27],[6,28],[8,30],[9,31],[10,30],[11,30],[12,31],[15,32],[16,33]])a(p,FSEYE,q);return M})();
const BREWI=new Set([GUNPOWDER,...[...BREWS.keys()].map(k=>k%1000)]),isBrewStuff=id=>BREWI.has(id),isBottle=id=>id===BOTTLE||bs(id)===POTION||bs(id)===SPLASH;
const brewTo=(id,i)=>{const b=bs(id);if(b!==POTION&&b!==SPLASH)return 0;if(i===GUNPOWDER)return b===POTION?SPLASH+(id-POTION):0;const q=BREWS.get(vr(id)*1000+i);return q===undefined?0:b+1000*q};
