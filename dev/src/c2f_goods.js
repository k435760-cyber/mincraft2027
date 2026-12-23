// ---------- Where the newest things turn up: trades and chests ----------
TRADES[11][0].push(sells(EMAP,1,7,12,1));TRADES[11][4].push(sells(PATN+4000,1,8,12,30));TRADES[13][3].push(allCol(BANNER,1,3,12,15));TRADES[13][4].push(sells(PAINT,3,2,12,30));TRADES[7][2].push(sells(CROSSBOW,1,3,12,10));TRADES[10][4].push(sells(WBOOK,1,3,12,30));
WARES.push([PSBUCKET,1,1,6],[ROCKET,3,1,12],[HONEYBL,1,3,6]);
const addLoot=(k,i,...L)=>{if(LOOTS[k]&&LOOTS[k][i])LOOTS[k][i][2].push(...L)};
addLoot('map',0,[EMAP,10,1,3]);addLoot('books',0,[WBOOK,3,1,1]);addLoot('ruin',0,[SHERD,3,1,1],[SHERD+3000,3,1,1]);addLoot('ruinb',0,[SHERD+1000,3,1,1],[SHERD+5000,3,1,1]);addLoot('supply',0,[ROCKET,4,2,6]);addLoot('tomb',0,[SHERD+6000,6,1,1],[PATN+5000,4,1,1]);addLoot('jungle',0,[SHERD+2000,4,1,1],[PATN,4,1,1]);addLoot('mine',1,[BUNDLE,2,1,1],[COPPER,6,2,5]);addLoot('treasure',0,[PATN+2000,3,1,1]);addLoot('smith',0,[SPEAR0+3,5,1,1]);
