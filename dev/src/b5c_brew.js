// ---------- Brewing and what potions do ----------
function brewLook(x,y,z){const t=tiles.get(gk(x,y,z)),m=metaAt(x,y,z);if(!t||get(x,y,z)!==BREWER)return;const n=(t.s[0]?1:0)|(t.s[1]?2:0)|(t.s[2]?4:0);if(n!==(m&7))setBlock(x,y,z,BREWER,n,1)}
function brewTick(x,y,z,m){const t=chestRec(x,y,z),L=t.s;if(!(t.fu>0)&&L[4]&&L[4].id===EMBER){t.fu=20;L[4]=lessOne(L[4]);worldTouched=true}
  const can=L[3]&&[0,1,2].some(i=>L[i]&&brewTo(L[i].id,L[3].id));
  if(t.bt>0){if(!can||t.bi!==L[3].id)t.bt=0;else if(--t.bt===0){for(let i=0;i<3;i++){const n=L[i]&&brewTo(L[i].id,L[3].id);if(n)L[i]=mk(n)}L[3]=lessOne(L[3]);sfx('brew',mid(x,y,z));worldTouched=true;adv('brew')}}
  else if(can&&t.fu>0){t.fu--;t.bt=400;t.bi=L[3].id}brewLook(x,y,z)}
// effects reach the player ...
function potOn(v,k=1){for(const[n,s,l]of PTS[v]?PTS[v][2]:[]){if(n==='heal')heal(Math.round((4<<l)*k));else if(n==='harm')hurt(Math.round((6<<l)*k),'magic');else if(s*k>=1)addEf(n,s*k,l)}}
function drinkPot(h,v){potOn(v);turnInto(h,BOTTLE);stats.drunk=(stats.drunk||0)+1;if(PTS[v][2].length)adv('potion')}
// ... and creatures: m.fx = {effect:[ticks,level]}
function potMob(m,v,k,by){for(const[n,s,l]of PTS[v]?PTS[v][2]:[]){const und=m.i.undead;if(n==='heal'||n==='harm'){if((n==='heal')!==!!und)m.hp=Math.min(maxHp(m),m.hp+Math.round((4<<l)*k));else if(by!==m)hurtMob(m,Math.round((6<<l)*k)*(m.k==='witch'?.15:1),null,by,0,{fire:1,soft:0})}
    else if(!(und&&(n==='poison'||n==='regen'))&&s*k>=1){const f=m.fx||(m.fx={}),t=s*k*20|0;if(!f[n]||f[n][1]<l||f[n][0]<t)f[n]=[t,l]}}}
const mobFx=(m,k)=>m.fx&&m.fx[k]?m.fx[k][1]+1:0;
function fxTick(m){let any=false;for(const k in m.fx){const f=m.fx[k];if(--f[0]<=0){delete m.fx[k];continue}any=true;if(k==='poison'&&f[0]%Math.max(1,25>>f[1])===0&&m.hp>1)hurtMob(m,m.k==='witch'?.15:1,null,null,0,{fire:1});if(k==='regen'&&f[0]%Math.max(1,50>>f[1])===0)m.hp=Math.min(maxHp(m),m.hp+1)}
  if(!any){m.fx=null;return}if(tickN%6===0){const k=Object.keys(m.fx),c=(EFN[k[ri(k.length)]]||[0,'#888'])[1];swirl(m.p,m.w,m.h,c)}}
const swirl=(p,w,h,c)=>{const q=hex(c);part('ench',p[0]+rr(-w,w),p[1]+Math.random()*h,p[2]+rr(-w,w),0,.02,0,16,{tn:[q[0]/255,q[1]/255,q[2]/255,1],s:.1})};
// a thrown bottle breaks: the nearer, the stronger
function splashAt(p,v,hit,by){const c=hex(PTS[v][1]);for(let i=0;i<40;i++)part('ench',p[0]+rr(-.3,.3),p[1]+.1+rr(0,.3),p[2]+rr(-.3,.3),rr(-.14,.14),rr(0,.12),rr(-.14,.14),22,{tn:[c[0]/255,c[1]/255,c[2]/255,1],s:.12});for(let i=0;i<10;i++)part('spark',p[0],p[1]+.1,p[2],rr(-.1,.1),rr(0,.16),rr(-.1,.1),12,{tn:[.8,.9,.95,1]});sfx('glassbreak',p);
  if(v===0){const[x,y,z]=p.map(fl);for(const[a,b]of[[0,0],...F4])for(const d of[0,-1,1])if(get(x+a,y+d,z+b)===FIRE){setBlock(x+a,y+d,z+b,AIR);fizz(x+a,y+d,z+b)}for(const m of mobs)if(dist3(m.p,p)<3)m.fire=0;if(dist3(pos,p)<3)pl.fire=0;return}
  for(const m of[...mobs]){if(m.dead)continue;const d=m===hit?0:Math.hypot(m.p[0]-p[0],clamp(p[1],m.p[1],m.p[1]+m.h)-p[1],m.p[2]-p[2]);if(d<4)potMob(m,v,1-d/4,by)}if(!pl.dead){const d=hit==='me'?0:Math.hypot(pos[0]-p[0],clamp(p[1],pos[1],pos[1]+pl.h)-p[1],pos[2]-p[2]);if(d<4)potOn(v,1-d/4)}}
