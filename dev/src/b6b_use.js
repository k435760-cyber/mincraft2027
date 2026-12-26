// ---------- Putting down and using the newer blocks ----------
// the state a block gets when it is put down; -1: not one of these, false: not here, true: already done
function placeMore(b,x,y,z,f,lf,v,h,upper){const nw=placeNew(b,x,y,z,f,lf,v,h);if(nw!==-1)return nw;const ax=f<2?1:f>3?2:0,w=OP4[lf],side=f<2||f>3;switch(b){
  case WOODB:case STRIPPED:case STRIPWOOD:return v|ax<<3;case QUARTZB:return v===2?2|ax<<3:v;case BONEB:case CHAIN:return ax;
  case CSLAB:return v<<2|(upper?1:0);case CSTAIRS:return lf|(upper?4:0)|v<<3;case GLAZED:return v|w<<4;case ANVIL:return CW4[lf]|v<<2;case HIVE:return F2D[w]|(v?64:0);
  case HOPPER:return side?OPP[f]:3;case DISPENSER:case DROPPER:return OPP[lookD()];case OBSERVER:return lookD();case COMPARATOR:return lf;case LECTERN:case CUTTER:case LOOM:return w;
  case HOOK:return side?D2F[f]:false;case GRINDSTONE:return side?D2F[f]|4:f===3?w|8:w;case CROD:return f;case AMCLUST:return v<<3|f;case WBUTTON:return f|v<<4;
  case BELL:{if(f===2)return lf;if(f===3)return lf|4;const o=D2F[f],d=OP4[o];return sturdy(x+F4[o][0],y,z+F4[o][1],F2D[d])?d|12:d|8}
  case COCOA:return side?D2F[OPP[f]]:false;case FRAME:if(!stays(x,y,z,b,f))return false;if(!put(h,x,y,z,b,f))return false;tiles.set(gk(x,y,z),{t:'i',s:[null],r:0});return true;
  case DPLANT:if(y+1>=H||get(x,y+1,z)!==AIR||!PLANTSOIL(get(x,y-1,z)))return false;setBlock(x,y+1,z,b,v|8,3);setBlock(x,y,z,b,v,2);doneP(h,b,x,y,z);return true}
  return-1}
// the first blow only takes the thing out of a frame
function frameOut(x,y,z){const t=tiles.get(gk(x,y,z)),s=t&&t.s&&t.s[0];if(!s)return false;t.s[0]=null;t.r=0;exT=-99;if(survival())spawnItem(s,mid(x,y,z));sfx('pop',mid(x,y,z),.5);worldTouched=true;return true}
function useMore(x,y,z,b,m,s,id,f){const c=mid(x,y,z),k=gk(x,y,z);if(isFence(b))return tieHere(x,y,z);const nw=useNew(x,y,z,b,m,s,id,f);if(nw!==undefined)return nw;switch(b){
  case HOPPER:case DISPENSER:case DROPPER:openUI('chest',{at:k});return true;case GRINDSTONE:openUI('grind',{at:k});return true;case CUTTER:openUI('cut',{at:k});return true;case BREWER:openUI('brew',{at:k});return true;
  case WBUTTON:pressButton(x,y,z);return true;case CTRAP:setBlock(x,y,z,b,m^4,3);sfx(m&4?'irondoorc':'irondoor',c,.8);return true;case CDOOR:{const y0=m&8?y-1:y;swingDoor(x,y0,z,!(metaAt(x,y0,z)&4));return true}
  case COMPARATOR:setBlock(x,y,z,b,m^4);sfx('click',c,.3,{hi:m&4?.9:1.1});return true;case DAYSENS:setBlock(x,y,z,b,~m&16|dayPower(x,y,z,~m&16));powerFrom(x,y,z,3);return true;
  case CANDLE:if(m&4&&!id){setBlock(x,y,z,b,m&~4,2);sfx('fizz',c,.15);return true}if(!(m&4)&&id===FLINTSTEEL){setBlock(x,y,z,b,m|4,2);sfx('flint',c);wearHand(0);return true}return false;
  case POT:{const it=POTP[m];if(it){if(POTP.indexOf(id)>0)return true;setBlock(x,y,z,b,0,3);const l=addStack(mk(it));if(l)throwOut(mk(it));sfx('pop',c,.4);return true}const i=id?POTP.indexOf(id):-1;if(i<1)return false;setBlock(x,y,z,b,i,3);useUp(0);sfx('place',c,.5,{b:LEAVES});return true}
  case FRAME:{let t=tiles.get(k);if(!t)tiles.set(k,t={t:'i',s:[null],r:0});if(!t.s[0]){if(!s)return false;t.s[0]={...s,n:1};t.r=0;useUp(0)}else t.r=(t.r+1)%8;exT=-99;sfx('place',c,.4,{b:WOOL});worldTouched=true;return true}
  case JUKEBOX:{const t=chestRec(x,y,z);if(t.s[0]){spawnItem(t.s[0],[x+.5,y+1.1,z+.5]);t.s[0]=null;stopDisc(k);worldTouched=true;return true}if(bs(id)!==DISC)return false;t.s[0]={...s,n:1};useUp(0);playDisc(x,y,z,vr(id));adv('disc');return true}
  case BELL:ringBell(x,y,z);return true;
  case HIVE:if((m>>3&7)<5||id!==SHEARS&&id!==BOTTLE)return false;setBlock(x,y,z,b,m&~56,2);if(id===SHEARS){dropAt(HONEYC,3,x,y+.6,z);wearHand(0);sfx('shear',c)}else{turnInto(0,HONEYB);sfx('fill',c)}adv('honey');robHive(x,y,z);return true;
  case BERRY:{const a=m&3;if(a<2||id===BONEMEAL&&a<3)return false;dropAt(BERRIES,1+ri(2)+(a===3?1:0),x,y,z);setBlock(x,y,z,b,1,2);sfx('pop2',c,.6);return true}
  case CAULDRON:if(id===BOTTLE&&m>0){setBlock(x,y,z,b,m-1,2);turnInto(0,POTION);sfx('fill',c);return true}if(id===POTION&&m<3){setBlock(x,y,z,b,m+1,2);turnInto(0,BOTTLE);sfx('empty',c);return true}return false}
  return false}
// things used on a block; undefined: nothing special
function useOnMore(h,s,a){const[x,y,z]=a.p,b=a.b,m=a.m,id=s.id,k=bs(id),t=isTool(id),c=mid(x,y,z),up=get(x,y+1,z),nw=useOnNew(h,s,a);if(nw!==undefined)return nw;
  if(t&&t.tool==='axe'){const to=b===LOG?STRIPPED:b===WOODB?STRIPWOOD:0;if(to){setBlock(x,y,z,to,m,2);sfx('strip',c);wearHand(h);return true}if(isCop(b,m)&&cuOf(b,m)){const v=cuOf(b,m);cuSet(x,y,z,v&4?v&3:v-1,2);scrapings(x,y,z,v&4?[1,.75,.3]:[.4,.85,.7]);sfx('scrape',c);wearHand(h);return true}}
  if(t&&t.tool==='hoe'&&b===COARSE&&a.f!==3&&up===AIR){setBlock(x,y,z,DIRT,0,2);sfx('till',c);wearHand(h);return true}if(t&&t.tool==='shovel'&&b===COARSE&&a.f!==3&&up===AIR){setBlock(x,y,z,PATH,0,2);sfx('till',c);wearHand(h);return true}
  if(id===HONEYC&&isCop(b,m)&&cuOf(b,m)<4){cuSet(x,y,z,cuOf(b,m)|4,2);scrapings(x,y,z,[1,.75,.3]);sfx('place',c,.6,{b:WOOL});useUp(h);adv('wax');return true}
  if(id===POTION&&(b===DIRT||b===COARSE)&&a.f!==3){setBlock(x,y,z,MUD,0,2);sfx('empty',c);turnInto(h,BOTTLE);return true}
  if(isCart(id)&&isRail(b)){const q=railM(x,y,z);mkCart([x+.5,y+.0625,z+.5],q===1||q===2||q===3?Math.PI/2:0,CARTK(id)).tag=s.nm;useUp(h);sfx('place',c,.8,{b:IRONBARS});return true}}
const scrapings=(x,y,z,tn)=>{for(let i=0;i<18;i++){const d=DIRS[ri(6)];part('spark',x+.5+(d[0]?d[0]*.55:rr(-.5,.5)),y+.5+(d[1]?d[1]*.55:rr(-.5,.5)),z+.5+(d[2]?d[2]*.55:rr(-.5,.5)),0,.01,0,16,{tn:[...tn,1]})}};
// looking through the spyglass
const spying=()=>useKind==='spy'&&pl.useT>0&&third===0&&!title;
// things used in the air
function useItemMore(h,s){const id=s.id,k=bs(id),nw=useItemNew(h,s);if(nw!==undefined)return nw;
  if(k===BOAT||k===CBOAT){const r=rayBlock(eyePos(),dirOf(yaw,pitch),5,1);if(!r)return false;const P=[r.at[0],r.at[1]+(LIQ[r.b]?-.1:0),r.at[2]];if(!isFree(...P,.6875,.5625)){const n=r.n||[0,0,0];for(let i=0;i<3;i+=2)P[i]+=n[i]*.69;if(!isFree(...P,.6875,.5625))return false}mkBoat(P,yaw,vr(id),k===CBOAT).tag=s.nm;useUp(h);doSwing();sfx('place',r.at,.8,{b:PLANKS});return true}
  if(k===SPAWNEGG){const r=rayBlock(eyePos(),dirOf(yaw,pitch),reachB(),1);if(!r||r.b!==WATER)return false;const m=spawnMob(FR[vr(id)],r.p[0]+.5,r.p[1]+.05,r.p[2]+.5,{yaw:yaw+Math.PI,nm:s.nm});if(m){useUp(h);doSwing()}return !!m}
  if(id===CARROD){const m=pl.ride;if(!m||m.k!=='pig'||m.boost>0)return false;m.boost=m.boostN=140+ri(841);const d=(s.d||0)+7;if(survival()&&d>=IT[CARROD].dur)turnInto(h,ROD,{...(s.e?{e:s.e}:0),...(s.nm?{nm:s.nm}:0)});else wearHand(h,7);doSwing();return true}
  if(id===SPYGLASS){startUse(h,1200,'spy');sfx('spy',pos,.6);return true}
  if(id===BOTTLE){const r=rayBlock(eyePos(),dirOf(yaw,pitch),reachB(),1);if(!r||r.b!==WATER)return false;turnInto(h,POTION);sfx('fill',r.at);doSwing();return true}
  if(k===XPB){const e=eyePos(),d=dirOf(yaw,pitch);shoot('potion',[e[0],e[1]-.1,e[2]],[d[0],d[1]+.2,d[2]],.7,1,{by:'me',k:0,xpb:1});sfx('throw',pos,.5);useUp(h);doSwing();return true}
  if(k===SPLASH){const e=eyePos(),d=dirOf(yaw,pitch);shoot('potion',[e[0],e[1]-.1,e[2]],[d[0],d[1]+.2,d[2]],.5,1,{by:'me',k:vr(id)});sfx('throw',pos,.5);useUp(h);doSwing();return true}
  if(k===POTION){startUse(h,32,'drink');return true}
  if(id===HONEYB){startUse(h,40,'drink');return true}if(id===DKELP){if(pl.food>=20&&!creative())return false;startUse(h,16,'eat');return true}}
// a sheep loses its wool
function shearOff(q){q.shorn=1;const n=1+ri(3);for(let i=0;i<n;i++)spawnItem(mk(WOOL+1000*q.col),[q.p[0],q.p[1]+1,q.p[2]],[rr(-.1,.1),.25,rr(-.1,.1)]);sfx('shear',q.p)}
// bees come out when their honey is taken, unless smoke keeps them calm
const smoky=(x,y,z)=>{for(let i=1;i<6;i++){const b=get(x,y-i,z);if(b===CAMPFIRE)return true;if(SOLID[b]&&b!==HIVE)return false}return false};
function robHive(x,y,z){if(!smoky(x,y,z))beesOut(x,y,z,true)}
// ---------- boats and carts of every kind ----------
const CARTK=id=>id===MINECART?0:id-CCART+1,CARTI=[MINECART,CCART,FCART,TCART,HCART],CARTN=['','상자가 실린 광차','','','깔때기가 실린 광차'];
// one more thing to know about a cart: what is on it, and what that does every tick
function cartMore(e){if(e.k===4&&!e.off&&!e.dead){if(e.cd>0)e.cd--;else{const x=fl(e.p[0]),y=fl(e.p[1]+.1),z=fl(e.p[2]),I=boxOf(x,y+1,z)||boxOf(x,y,z);if(e.s.some(s=>!s||s.n<maxStack(s.id))&&(I?pullOne(I,e.s,3):suckIn(e.s,e.p[0]-.74,e.p[1],e.p[2]-.74,e.p[0]+.74,e.p[1]+1.2,e.p[2]+.74))){e.cd=4;worldTouched=true}}}
  if(e.k===3){const v=Math.hypot(e.v[0],e.v[2]);if(e.fuse>0){if(--e.fuse===0){blastCart(e,v);return}if(tickN%2===0)part('smoke',e.p[0],e.p[1]+1.1,e.p[2],0,.03,0,12)}const hard=e.bump>.1;e.bump=0;if(hard||e.fallen>3){blastCart(e,Math.max(v,hard?.2:0));return}}
  if(e.k===2&&e.fuel>0){e.fuel--;if(tickN%3===0)part('smoke',e.p[0],e.p[1]+1.15,e.p[2],0,.03,0,18,{s:.2})}}
function blastCart(e,v){e.dead=true;if(pl.ride===e)dismount();explode(e.p[0],e.p[1]+.3,e.p[2],4+Math.random()*1.5*Math.min(5,v*10))}
// an activator rail under a cart
function railAct(e,on){if(!on){if(e.k===4)e.off=false;return}if(e.k===3){if(!(e.fuse>0)){e.fuse=80;sfx('fuse',e.p)}}else if(e.k===4)e.off=true;else if(pl.ride===e)dismount()}
const boxedE=e=>e.s&&(e.t==='cart'||e.t==='boat');
// right button on a cart or a boat
function useThing(e,h){if(e.dead)return false;if(e.t==='stand')return useStand(e,h);if(h||pl.ride)return false;const s=held(0),id=s?s.id:0;
  if(boxedE(e)&&(e.t==='cart'||pl.sneak)){openUI('chest',{box:e});return true}
  if(e.k===2){if(id===COAL||id===CHARCOAL){useUp(0);e.fuel=Math.min(32000,(e.fuel||0)+3600)}const dx=e.p[0]-pos[0],dz=e.p[2]-pos[2],l=Math.hypot(dx,dz)||1;e.push=[dx/l,dz/l];return true}if(e.k===3){if(id===FLINTSTEEL&&!(e.fuse>0)){e.fuse=80;sfx('fuse',e.p);wearHand(0);return true}return false}
  if(pl.sneak)return false;pl.ride=e;pl.sprint=false;pl.fly=false;vel.fill(0);say('웅크리기로 내릴 수 있어요');return true}
// a cart or a boat falls apart
function breakThing(e){if(pl.ride===e)dismount();e.dead=true;if(ui.box===e)closeUI();const p=[e.p[0],e.p[1]+.3,e.p[2]];if(e.s)for(const q of e.s)if(q)spawnItem(q,p);if(survival())spawnItem(bear(mk(e.t==='boat'?(e.s?CBOAT:BOAT)+1000*(e.wv||0):CARTI[e.k||0]),e.tag),p)}
