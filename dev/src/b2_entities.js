// ---------- Particles ----------
const PT=[];let partK=1; // partK: share of particles to show (settings)
const PINFO={crumb:{g:.04,s:.1},smoke:{g:-.004,s:.18,t:'smoke',sh:1},puff:{g:-.002,s:.17,t:'puff',sh:1},flame:{g:0,s:.12,t:'flame',k:3,sh:1},crit:{g:.02,s:.13,t:'crit',k:3},heart:{g:0,s:.7,t:'heart',k:3,f:.86},dmgh:{g:.02,s:.38,t:'heart_d',k:3,f:.7},angry:{g:0,s:.2,t:'angry',k:3},bubble:{g:-.002,s:.09,t:'bubble'},splash:{g:.04,s:.1,t:'splash'},spark:{g:0,s:.06,t:'spark',k:3},happy:{g:-.001,s:.13,t:'spark',k:3},note:{g:-.004,s:.22,t:'note_p',k:3},lava:{g:.03,s:.12,t:'spark',k:3},sweep:{g:0,s:1,t:'sweep',k:3},boom:{g:0,s:1.6,t:'puff',k:3},redp:{g:-.0005,s:.11,t:'spark',k:3},ench:{g:0,s:.1,t:'crit',k:3},drip:{g:.02,s:.09,t:'splash'},snow:{g:.02,s:.09,t:'flake'},fw:{g:.0045,s:.32,t:'fwsp',k:3,f:.9},flash:{g:0,s:3,t:'orb',k:3,sh:1}};
function part(n,x,y,z,vx=0,vy=0,vz=0,life=16,o){if(PT.length>1400||(partK<1&&Math.random()>partK))return null;const i=PINFO[n],q={n,x,y,z,px:x,py:y,pz:z,vx,vy,vz,a:0,l:Math.max(2,life*(.7+Math.random()*.6)|0),g:i.g,s:i.s*(.8+Math.random()*.4),t:i.t?T[i.t]:0,u:0,v:0,w:16,k:i.k||0,sh:i.sh||0,f:i.f||0,tn:WHITE,...o};PT.push(q);return q}
const crumbTile=(b,m)=>{const t=FT[(b<<8|m)*6];return t};
const tintAt=(ti,x,z)=>{if(!ti)return WHITE;const b=ti<4?biomeAt(x,z):null,c=ti===1?b.g:ti===2?b.l:ti===3?WATC.def:TCOL[ti];return[c[0]/255,c[1]/255,c[2]/255,1]};
function crumb(b,m,x,y,z,vx,vy,vz,life=18){const u=Math.random()*12|0,v=Math.random()*12|0,ti=TI[b<<8|m];return part('crumb',x,y,z,vx,vy,vz,life,{t:crumbTile(b,m),u,v,w:4,tn:b===GRASS?WHITE:tintAt(ti,x,z),s:.055+Math.random()*.05})}
// a block bursts into pieces that fill its shape
function burst(b,m,x,y,z){if(b===AIR||LIQ[b]||b===FIRE)return;const S=selBoxes(b,m,exW(b,m,x,y,z));for(const a of S){const nx=Math.max(1,Math.ceil((a[3]-a[0])*4)),ny=Math.max(1,Math.ceil((a[4]-a[1])*4)),nz=Math.max(1,Math.ceil((a[5]-a[2])*4));
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)for(let k=0;k<nz;k++){if(partK<1&&Math.random()>partK)continue;const fx=(i+.5)/nx,fy=(j+.5)/ny,fz=(k+.5)/nz;crumb(b,m,x+lerp(a[0],a[3],fx),y+lerp(a[1],a[4],fy),z+lerp(a[2],a[5],fz),(fx-.5)*.14+rr(-.04,.04),(fy-.5)*.14+rr(.02,.12),(fz-.5)*.14+rr(-.04,.04),20)}}}
function chips(b,m,h){const[x,y,z]=h.p,n=h.n,a=h.box||[0,0,0,1,1,1],q=[x+lerp(a[0],a[3],Math.random()),y+lerp(a[1],a[4],Math.random()),z+lerp(a[2],a[5],Math.random())];for(let i=0;i<3;i++)if(n[i])q[i]=[x,y,z][i]+(n[i]>0?a[i+3]+.06:a[i]-.06);crumb(b,m,q[0],q[1],q[2],n[0]*.02+rr(-.02,.02),.05+n[1]*.02,n[2]*.02+rr(-.02,.02),16)}
function puffs(b,p,n){if(!b||LIQ[b])return;for(let i=0;i<n;i++)crumb(b,0,p[0]+rr(-.3,.3),p[1]+.05,p[2]+rr(-.3,.3),rr(-.08,.08),rr(.04,.12),rr(-.08,.08),14)}
const smokeAt=(x,y,z,n=6,s=.4,k='smoke')=>{for(let i=0;i<n;i++)part(k,x+rr(-s,s),y+rr(-s,s),z+rr(-s,s),rr(-.02,.02),rr(.01,.05),rr(-.02,.02),20)};
function partTick(){for(let i=PT.length-1;i>=0;i--){const q=PT[i];if(++q.a>=q.l){PT[i]=PT[PT.length-1];PT.pop();continue}q.px=q.x;q.py=q.y;q.pz=q.z;if(q.n==='sweep'||q.n==='boom')continue;if(q.n==='fw'){const k=q.a/q.l;if(q.fc&&k>.5){q.tn=q.fc;q.fc=null}if(k>.7)q.s*=.84;if(q.tw&&k>.55)q.k=q.a&1?3:0;if(q.tr&&q.a%3===0&&k<.8)part('fw',q.x,q.y,q.z,0,0,0,10,{tn:q.tn,s:q.s*.6})}q.vy-=q.g;
    let nx=q.x+q.vx,ny=q.y+q.vy,nz=q.z+q.vz;if(q.g>.01){const b=get(fl(nx),fl(ny),fl(nz));if(SOLID[b]){const S=solidBoxes(fl(nx),fl(ny),fl(nz)),lx=nx-fl(nx),ly=ny-fl(ny),lz=nz-fl(nz);if(S&&S.some(a=>lx>a[0]&&lx<a[3]&&ly>a[1]&&ly<a[4]&&lz>a[2]&&lz<a[5])){ny=q.y;q.vy=0;q.vx*=.6;q.vz*=.6;nx=q.x+q.vx;nz=q.z+q.vz;if(SOLID[get(fl(nx),fl(ny),fl(nz))]){nx=q.x;nz=q.z}}}}
    if(q.n==='bubble'&&!WLOG[get(fl(nx),fl(ny),fl(nz))]){q.a=q.l;continue}q.x=nx;q.y=ny;q.z=nz;if(q.f){q.vx*=q.f;q.vy*=q.f;q.vz*=q.f}else{q.vx*=.96;q.vy*=.98;q.vz*=.96}}}
// ---------- Entities other than creatures ----------
const ents=[];const mkE=(t,p,v,w,h,o)=>{const e={t,p:p.slice(),pp:p.slice(),v:v?v.slice():[0,0,0],w,h,ground:false,age:0,...o};ents.push(e);return e};
const chunkIn=p=>chunkAt(fl(p[0]),fl(p[2]))!==null;
// a dropped stack: {id,n,d?,e?,nm?}
function spawnItem(s,p,v,delay=10){if(!s||s.n<=0)return null;return mkE('item',p,v||[rr(-.1,.1),.2,rr(-.1,.1)],.125,.25,{s:{...s},delay,rot:Math.random()*6.28,bob:Math.random()*6.28})}
const dropAt=(id,n,x,y,z)=>{const m=maxStack(id),nm=nameAt(id,x,y,z);while(n>0){const k=Math.min(n,m);spawnItem(bear({id,n:k},nm),[x+.5+rr(-.25,.25),y+.4,z+.5+rr(-.25,.25)]);n-=k}};
// a thing bears the name it was given
const bear=(s,nm)=>{if(nm)s.nm=nm;return s};
function spawnXP(p,n){while(n>0){const k=n>=149?149:n>=73?73:n>=37?37:n>=17?17:n>=7?7:n>=3?3:1;n-=k;mkE('xp',p,[rr(-.1,.1),rr(.1,.25),rr(-.1,.1)],.15,.3,{n:k})}}
const same=(a,b)=>a&&b&&a.id===b.id&&!a.d&&!b.d&&!a.e&&!b.e&&!a.nm&&!b.nm&&exEq(a,b);
const FALLBOX=.49;
// how a ray meets boxes: distance and side
function rayBox(o,d,a,max){let t0=0,t1=max,f=-1;for(let i=0;i<3;i++){if(Math.abs(d[i])<1e-9){if(o[i]<a[i]||o[i]>a[i+3])return null;continue}let u=(a[i]-o[i])/d[i],v=(a[i+3]-o[i])/d[i],s=i*2+1;if(u>v){const q=u;u=v;v=q;s=i*2}if(u>t0){t0=u;f=s}if(v<t1)t1=v;if(t0>t1)return null}return[t0,f]}
// first block along a ray; mode: 0 aim (shapes, no fluids), 1 aim including fluid sources, 2 solid boxes only
function rayBlock(o,d,max,mode=0){let x=fl(o[0]),y=fl(o[1]),z=fl(o[2]);const st=d.map(v=>v>0?1:-1),dt=d.map(v=>v?Math.abs(1/v):1e9),c=[x,y,z],tm=d.map((v,i)=>v?((v>0?c[i]+1:c[i])-o[i])/v:1e9);let t=0;
  for(let k=0;k<400&&t<=max;k++){if(y>=0&&y<H){const b=get(x,y,z);if(b!==AIR){let S=null;if(LIQ[b])S=mode===1&&metaAt(x,y,z)===0?FULL1:null;else if(mode===2)S=solidBoxes(x,y,z);else S=selBoxes(b,metaAt(x,y,z),exW(b,metaAt(x,y,z),x,y,z));
      if(S){let best=null;for(const a of S){const r=rayBox(o,d,[a[0]+x,a[1]+y,a[2]+z,a[3]+x,a[4]+y,a[5]+z],max);if(r&&(!best||r[0]<best.t))best={t:r[0],f:r[1],box:a}}if(best){const f=best.f<0?2:best.f;return{p:[x,y,z],b,m:metaAt(x,y,z),t:best.t,f,n:DIRS[f],at:[o[0]+d[0]*best.t,o[1]+d[1]*best.t,o[2]+d[2]*best.t],box:S.length===1?S[0]:hull(S)}}}}}
    else if(y<0&&d[1]<=0)return null;const i=tm[0]<tm[1]?(tm[0]<tm[2]?0:2):(tm[1]<tm[2]?1:2);t=tm[i];tm[i]+=dt[i];if(i===0)x+=st[0];else if(i===1)y+=st[1];else z+=st[2]}return null}
const hull=S=>S.reduce((a,b)=>[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.min(a[2],b[2]),Math.max(a[3],b[3]),Math.max(a[4],b[4]),Math.max(a[5],b[5])]);
const seeThrough=(a,b)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],n=Math.hypot(...d);if(n<.01)return true;return !rayBlock(a,d.map(v=>v/n),n-.05,2)};
// ---------- projectiles ----------
const SPR={potion:{g:.05,w:.125,h:.25},arrow:{g:.05,w:.25,h:.5},snowball:{g:.03,w:.125,h:.25},egg:{g:.03,w:.125,h:.25},bobber:{g:.03,w:.125,h:.25}};
function shoot(kind,from,dir,speed,spread,o){const n=Math.hypot(...dir)||1,g=()=>(Math.random()+Math.random()+Math.random()-1.5)*1.15*.0172*spread,v=dir.map(q=>(q/n+g())*speed);const i=SPR[kind];return mkE(kind,from,v,i.w,i.h,{g:i.g,...o})}
const entBox=(m,g=0)=>[m.p[0]-m.w-g,m.p[1]-g,m.p[2]-m.w-g,m.p[0]+m.w+g,m.p[1]+m.h+g,m.p[2]+m.w+g];
function flyTick(e){ // arrows, snowballs, eggs
  if(e.stuck){const s=e.stuck;if(get(s[0],s[1],s[2])!==s[3]){e.stuck=null;e.v=[rr(-.05,.05),.05,rr(-.05,.05)];e.sage=0}else{if(++e.sage>1200)e.dead=true;return}}
  if(e.t==='arrow'&&e.fire>0&&!(e.fire=e.fire-1))e.fire=0;
  const sp=Math.hypot(...e.v);if(sp>1e-4){const d=e.v.map(v=>v/sp);let hit=rayBlock(e.p,d,sp,2),best=hit?hit.t:sp,who=null;
    for(const m of mobs){if(m.dead||m===e.by&&e.age<5||e.hs&&e.hs.includes(m))continue;const r=rayBox(e.p,d,entBox(m,.3),best);if(r&&r[0]<best){best=r[0];who=m}}
    if(e.by!=='me'||e.age>4){if(!gone()){const r=rayBox(e.p,d,[pos[0]-.6,pos[1]-.3,pos[2]-.6,pos[0]+.6,pos[1]+pl.h+.3,pos[2]+.6],best);if(r&&r[0]<best&&!(e.by==='me'&&e.t!=='arrow')){best=r[0];who='me'}}}
    if(who){hitWith(e,who,sp);if(e.dead)return}else if(hit){const at=hit.at;
        if(e.t==='arrow'){e.p=[at[0]-d[0]*.05,at[1]-d[1]*.05,at[2]-d[2]*.05];e.stuck=[...hit.p,hit.b];e.dir=d;e.sage=0;e.shake=7;sfx('arrowhit',e.p);if(hit.b===TNT&&e.fire){setBlock(...hit.p,AIR);primeTNT(hit.p[0],hit.p[1],hit.p[2])}if(hit.b===TARGET)hitTarget(hit.p,at,20);const q=e.p.map(fl);if(get(...q)===WBUTTON)pressButton(...q);return}
        if(hit.b===TARGET)hitTarget(hit.p,at,8);
        smash(e,at);return}
    for(let i=0;i<3;i++)e.p[i]+=e.v[i];e.dir=d}
  const wet=WLOG[get(fl(e.p[0]),fl(e.p[1]),fl(e.p[2]))],k=wet?e.t==='arrow'?.6:.8:.99;if(wet&&tickN%2===0)part('bubble',e.p[0],e.p[1],e.p[2],0,.02,0,10);if(wet)e.fire=0;for(let i=0;i<3;i++)e.v[i]*=k;e.v[1]-=e.g;if(e.crit&&!wet)part('crit',e.p[0],e.p[1],e.p[2],0,0,0,5);if(e.fire)part('flame',e.p[0],e.p[1],e.p[2],0,.01,0,8);if(e.p[1]<-30||e.age>1200)e.dead=true}
function smash(e,at,who){e.dead=true;if(e.xpb){spawnXP(at,3+ri(5)+ri(5));splashAt(at,0,null,null)}else if(e.t==='potion')splashAt(at,e.k||0,who,e.by==='me'?'me':e.by&&e.by.i?e.by:null);if(e.t==='snowball')for(let i=0;i<8;i++)part('snow',at[0],at[1],at[2],rr(-.1,.1),rr(0,.15),rr(-.1,.1),12);if(e.t==='egg'){for(let i=0;i<8;i++)part('crumb',at[0],at[1],at[2],rr(-.1,.1),rr(0,.15),rr(-.1,.1),12,{t:T.egg,u:6,v:7,w:3,s:.05});if(Math.random()<1/8){const n=Math.random()<1/32?4:1;for(let i=0;i<n;i++){spawnMob('chicken',at[0],at[1]+.05,at[2],{age:-24000})}}}}
function hitWith(e,who,sp){const from=[e.p[0]-e.v[0]*3,e.p[1],e.p[2]-e.v[2]*3];
  if(e.t==='arrow'){let n=Math.ceil(sp*e.dmg);if(e.crit)n+=ri(fl(n/2)+2);const kb=.4+(e.punch||0)*.5;
    if(who==='me'){const r=hurt(n,'arrow',from,{kb,by:e.nm,scale:e.nm?1:0});if(r==='block'){e.v=e.v.map(v=>-v*.1);e.by='x';e.age=0;return}if(r)prick(e.by);if(r&&e.fire)pl.fire=Math.max(pl.fire,100);if(r&&e.slow)addEf('slow',30,0);if(e.by&&e.by.i)petsHelp(e.by);sfx('arrowhit',e.p);e.dead=true}
    else{if(hurtMob(who,n,from,e.by==='me'?'me':e.by&&e.by.i?e.by:null,kb,{arrow:1})){if(e.fire)who.fire=Math.max(who.fire||0,100);if(e.by==='me')sfx('ding',pos,.35)}sfx('arrowhit',e.p);if(e.prc>0){e.prc--;(e.hs||(e.hs=[])).push(who)}else e.dead=true}}
  else if(e.t==='potion')smash(e,e.p.slice(),who);else{if(who!=='me'){hurtMob(who,0,from,e.by==='me'?'me':e.by&&e.by.i?e.by:null,.4,{soft:1})}else knock((pos[0]-from[0])*.3,(pos[2]-from[2])*.3,.4);smash(e,e.p)}}
// ---------- every other thing ----------
// a dropped thing that touches a cactus is lost
const pricked=p=>{for(const y of[p[1]-.07,p[1]+.2])for(const x of[p[0]-.145,p[0]+.145])for(const z of[p[2]-.145,p[2]+.145])if(get(fl(x),fl(y),fl(z))===CACTUS)return true;return false};
const takeA=[]; // picked things flying towards the player
function itemTick(e){const s=e.s;if(e.delay>0)e.delay--;if(e.age>=6000){e.dead=true;return}
  const w=surf(fl(e.p[0]),fl(e.p[1]+.1),fl(e.p[2]),false),la=get(fl(e.p[0]),fl(e.p[1]+.1),fl(e.p[2]))===LAVA;
  const hot=la?4:get(fl(e.p[0]),fl(e.p[1]),fl(e.p[2]))===FIRE?1:0,hit=hot+(pricked(e.p)?1:0);if(hit&&(e.burn=(e.burn||0)+hit)>=5){if(hot){smokeAt(e.p[0],e.p[1]+.2,e.p[2],4,.1);sfx('fizz',e.p,.5)}e.dead=true;return}
  if(w>0&&e.p[1]+.1<fl(e.p[1]+.1)+w){fluidIn(e,false,.014);e.v[0]*=.99;e.v[2]*=.99;if(e.v[1]<.06)e.v[1]+=.0205;e.v[1]*=.9}else e.v[1]-=.04;
  if(SOLID[get(fl(e.p[0]),fl(e.p[1]+.12),fl(e.p[2]))]&&FULLC[get(fl(e.p[0]),fl(e.p[1]+.12),fl(e.p[2]))])pushOut(e);
  if(!e.ground||Math.abs(e.v[0])+Math.abs(e.v[2])>1e-3||(e.age+e.uid)%4===0){const vy=e.v[1];moveBox(e,e.v[0],e.v[1],e.v[2]);if(e.hitX)e.v[0]=0;if(e.hitZ)e.v[2]=0;if(e.ground||e.hitY)e.v[1]=e.ground&&vy<-.1?-vy*bounceOf(e.p)*.8:0;const k=e.ground?slipOf(get(fl(e.p[0]),fl(e.p[1]-.1),fl(e.p[2])))*.98:.98;e.v[0]*=k;e.v[2]*=k;e.v[1]*=.98}
  if((e.age+e.uid)%20===0&&s.n<maxStack(s.id)&&maxStack(s.id)>1)for(const o of ents){if(o===e||o.t!=='item'||o.dead||!same(o.s,s)||o.s.n+s.n>maxStack(s.id)||o.delay>9999)continue;if(Math.abs(o.p[0]-e.p[0])<.75&&Math.abs(o.p[2]-e.p[2])<.75&&Math.abs(o.p[1]-e.p[1])<.5){const[a,b]=o.s.n>s.n?[o,e]:[e,o];a.s.n+=b.s.n;a.age=Math.min(a.age,b.age);a.delay=Math.max(a.delay,b.delay);b.dead=true;if(e.dead)return}}
  if(e.delay<=0&&!gone()&&e.p[0]+.125>pos[0]-1.3&&e.p[0]-.125<pos[0]+1.3&&e.p[2]+.125>pos[2]-1.3&&e.p[2]-.125<pos[2]+1.3&&e.p[1]+.25>pos[1]-.5&&e.p[1]<pos[1]+pl.h+.5){const n=s.n,left=addStack(s);if(left<n){takeA.push({s:{...s,n:1},p:e.p.slice(),a:0,rot:e.rot});sfx('pop',pos,.4);stats.picked=(stats.picked||0)+n-left;onGet(s.id);s.n=left;if(!left)e.dead=true}}}
function pushOut(e){const x=fl(e.p[0]),y=fl(e.p[1]+.12),z=fl(e.p[2]);let b=-1,bd=9;for(const f of[0,1,4,5,2]){const n=get(x+DIRS[f][0],y+DIRS[f][1],z+DIRS[f][2]);if(FULLC[n])continue;const d=f===0?x+1-e.p[0]:f===1?e.p[0]-x:f===4?z+1-e.p[2]:f===5?e.p[2]-z:y+1-e.p[1];if(d<bd){bd=d;b=f}}if(b>=0){const d=DIRS[b];e.v[0]+=d[0]*.05;e.v[2]+=d[2]*.05;if(d[1])e.v[1]=.12;e.p[0]+=d[0]*.1;e.p[1]+=d[1]*.1;e.p[2]+=d[2]*.1}}
function xpTick(e){if(e.age>6000){e.dead=true;return}const w=WLOG[get(fl(e.p[0]),fl(e.p[1]),fl(e.p[2]))];if(w){e.v[1]=Math.min(e.v[1]+.0205,.06);e.v[0]*=.99;e.v[2]*=.99}else e.v[1]-=.03;
  const dx=pos[0]-e.p[0],dy=pos[1]+pl.eye/2-e.p[1],dz=pos[2]-e.p[2],d=Math.hypot(dx,dy,dz);if(d<8&&!gone()){const k=(1-d/8)**2*.1/(d||1);e.v[0]+=dx*k;e.v[1]+=dy*k;e.v[2]+=dz*k}
  moveBox(e,e.v[0],e.v[1],e.v[2]);const k=e.ground?.6*.98:.98;e.v[0]*=k;e.v[2]*=k;e.v[1]*=.98;if(e.ground)e.v[1]*=-.9;
  if(!gone()&&d<1.3&&e.age>4&&tickN>=(pl.xpT||0)){pl.xpT=tickN+2;let n=e.n;n=mendWith(n);if(n)addXP(n);sfx('orb',pos,.5);e.dead=true}
  if(e.age%20===0)for(const o of ents)if(o!==e&&o.t==='xp'&&!o.dead&&Math.hypot(o.p[0]-e.p[0],o.p[1]-e.p[1],o.p[2]-e.p[2])<.5&&e.n+o.n<2000){e.n+=o.n;o.dead=true}}
// loose concrete sets where it meets water
const wetAt=(x,y,z)=>{if(WLOG[get(x,y,z)]===1)return true;for(const d of DIRS)if(d[1]>=0&&WLOG[get(x+d[0],y+d[1],z+d[2])]===1)return true;return false};
function fallTick(e){if(e.b===CPOWDER){const x=fl(e.p[0]),y=fl(e.p[1]+.2),z=fl(e.p[2]);if(WLOG[get(x,y,z)]===1&&REPL[get(x,y,z)]){e.dead=true;setBlock(x,y,z,CONCRETE,e.m&15);blockSound('place',CONCRETE,[x+.5,y+.5,z+.5]);return}}
  e.v[1]-=.04;const vy=e.v[1];moveBox(e,e.v[0],e.v[1],e.v[2]);e.v[0]*=.98;e.v[1]*=.98;e.v[2]*=.98;e.fd=(e.fd||0)+Math.max(0,e.pp[1]-e.p[1]);
  if(e.ground){const x=fl(e.p[0]),y=fl(e.p[1]+.01),z=fl(e.p[2]),b=get(x,y,z);e.dead=true;if(e.b===ANVIL){sfx('anvil',e.p);const k=Math.ceil(e.fd-1),n=Math.min(40,k*2);if(n>0){const by=(p,w,h)=>Math.abs(p[0]-e.p[0])<w+.49&&Math.abs(p[2]-e.p[2])<w+.49&&p[1]<e.p[1]+1&&p[1]+h>e.p[1]-.1;if(by(pos,.3,pl.h))hurt(n,'anvil');for(const m of mobs)if(by(m.p,m.w,m.h))hurtMob(m,n,null,null,0);
      if(Math.random()<.05+k*.05){if((e.m>>2&3)>1){sfx('toolbreak',e.p);return}e.m+=4}}}
    if(e.b===CPOWDER&&wetAt(x,y,z)){e.b=CONCRETE;e.m&=15}
    if((b===AIR||REPL[b])&&y>0){setBlock(x,y,z,e.b,e.m);blockSound('place',e.b,[x+.5,y+.5,z+.5])}else if(!rules.noDrops)dropAt(e.b+1000*itemVar(e.b,e.m),1,x,y,z)}else if(e.age>600||e.p[1]<-30){e.dead=true;if(e.p[1]>0&&!rules.noDrops)dropAt(e.b+1000*itemVar(e.b,e.m),1,fl(e.p[0]),fl(e.p[1]),fl(e.p[2]))}}
function primeTNT(x,y,z,fuse=80,p){const a=Math.random()*6.28;sfx('fuse',[x+.5,y+.5,z+.5]);return mkE('tnt',p||[x+.5,y,z+.5],[-Math.sin(a)*.02,.2,-Math.cos(a)*.02],.49,.98,{fuse})}
function tntTick(e){e.v[1]-=.04;moveBox(e,e.v[0],e.v[1],e.v[2]);const k=.98*(e.ground?.7:1);e.v[0]*=k;e.v[1]*=e.ground?-.5*.98:.98;e.v[2]*=k;if(tickN%2===0)part('smoke',e.p[0],e.p[1]+1,e.p[2],0,.03,0,12);if(--e.fuse<=0){if(boomN>39){e.fuse=1;return}boomN++;e.dead=true;explode(e.p[0],e.p[1]+.06,e.p[2],4)}}
// a thousand at the same moment would stop the game for seconds: so many go off in one tick, the others in the next ones
let boomN=0;
let uidN=0;
function entStep(e){if(e.uid===undefined)e.uid=uidN++;if(e.dead)return;e.pp[0]=e.p[0];e.pp[1]=e.p[1];e.pp[2]=e.p[2];if(!chunkIn(e.p)){if(ready(fl(e.p[0]),fl(e.p[2])))e.dead=true;return} /* an arrow that flew out of the world is gone */e.age++;if(e.hp<4)e.hp=Math.min(4,e.hp+.1);
    switch(e.t){case'item':itemTick(e);break;case'xp':xpTick(e);break;case'arrow':case'snowball':case'egg':case'potion':flyTick(e);break;case'bobber':bobTick(e);break;case'fall':fallTick(e);break;case'tnt':tntTick(e);break;case'boat':boatTick(e);break;case'cart':cartTick(e);break;case'stand':standTick(e);break;case'rocket':rocketTick(e);break}
    if(e.p[1]<-40)e.dead=true;if(!e.dead&&e.t!=='xp'&&e.t!=='bobber'){const y=fl(e.p[1]+.01),x1=fl(e.p[0]+e.w-.001),z1=fl(e.p[2]+e.w-.001);for(let z=fl(e.p[2]-e.w+.001);z<=z1;z++)for(let x=fl(e.p[0]-e.w+.001);x<=x1;x++){const b=get(x,y,z);if(b===WPLATE||b===GPLATE||b===PLATE&&e.t==='stand')pressPlate(x,y,z);else if(b===TRIPW)pullTrip(x,y,z)}}}
function entTick(){if(ents.length>AWAKE)sleepRest();boomN=0;for(let i=0;i<ents.length;i++)lone(entStep,ents[i]);
  for(let i=ents.length-1;i>=0;i--)if(ents[i].dead){ents[i]=ents[ents.length-1];ents.pop()}
  for(let i=takeA.length-1;i>=0;i--)if(++takeA[i].a>3)takeA.splice(i,1)}
// ---------- explosions ----------
function exposure(c,x0,y0,z0,x1,y1,z1){let n=0,k=0;const nx=Math.ceil((x1-x0)*2+1),ny=Math.ceil((y1-y0)*2+1),nz=Math.ceil((z1-z0)*2+1);for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)for(let l=0;l<nz;l++){n++;if(seeThrough([lerp(x0,x1,nx>1?i/(nx-1):.5),lerp(y0,y1,ny>1?j/(ny-1):.5),lerp(z0,z1,nz>1?l/(nz-1):.5)],c))k++}return n?k/n:0}
function explode(x,y,z,pw,o={}){const c=[x,y,z],S=new Set(),wet=WLOG[get(fl(x),fl(y),fl(z))];sfx('boom',c,1.6);
  if(!o.noBlocks&&!wet)for(let i=0;i<16;i++)for(let j=0;j<16;j++)for(let k=0;k<16;k++){if(i>0&&i<15&&j>0&&j<15&&k>0&&k<15)continue;let dx=i/7.5-1,dy=j/7.5-1,dz=k/7.5-1;const n=Math.hypot(dx,dy,dz);dx/=n;dy/=n;dz/=n;let s=pw*(.7+Math.random()*.6),X=x,Y=y,Z=z;
    while(s>0){const bx=fl(X),by=fl(Y),bz=fl(Z),b=get(bx,by,bz);if(b!==AIR){s-=(resOf(b,metaAt(bx,by,bz))+.3)*.3;if(s>0&&by>0&&by<H&&!LIQ[b])S.add(gk(bx,by,bz))}X+=dx*.3;Y+=dy*.3;Z+=dz*.3;s-=.225}}
  const R=pw*2,hit=(p,w,h,f)=>{const d=Math.hypot(p[0]-x,p[1]-y,p[2]-z)/R;if(d>1)return;const e=exposure(c,p[0]-w,p[1],p[2]-w,p[0]+w,p[1]+h,p[2]+w),im=(1-d)*e;if(im<=0)return;let dx=p[0]-x,dy=p[1]+h*.85-y,dz=p[2]-z,n=Math.hypot(dx,dy,dz)||1;f(fl((im*im+im)/2*7*R+1),[dx/n*im,dy/n*im,dz/n*im])};
  if(!gone())hit(pos,.3,pl.h,(n,v)=>{const r=hurt(n,'explosion',c,{mob:o.mob,scale:o.mob,by:o.by,kb:0});if(r!=='block'&&!(creative()&&pl.fly))for(let i=0;i<3;i++)vel[i]+=v[i]});
  for(const m of mobs)if(m!==o.self)hit(m.p,m.w,m.h,(n,v)=>{hurtMob(m,n,null,o.mine?'me':null,0);for(let i=0;i<3;i++)m.v[i]+=v[i]});for(const e of ents)if(e.t!=='xp')hit(e.p,e.w,e.h,(n,v)=>{if(e.t==='item'&&n>5){e.dead=true;return}if(e.t==='stand'){if(n>4)breakStand(e);return}for(let i=0;i<3;i++)e.v[i]+=v[i]});
  const L=[...S];for(let i=L.length-1;i>0;i--){const j=ri(i+1),q=L[i];L[i]=L[j];L[j]=q}
  const got=new Map();for(const k of L){const[bx,by,bz]=unpack(k),b=get(bx,by,bz),m=metaAt(bx,by,bz);if(b===AIR)continue;if(b===TNT){setBlock(bx,by,bz,AIR);primeTNT(bx,by,bz,10+ri(20));continue}
    if(!rules.noDrops&&Math.random()<(o.keep?1:1/pw))for(const[id,n]of dropsOf(b,m,{tool:'pick',tier:4},{}))if(nameAt(id,bx,by,bz))dropAt(id,n,bx,by,bz);else got.set(id,(got.get(id)||0)+n);setBlock(bx,by,bz,AIR);if(Math.random()<.12)smokeAt(bx+.5,by+.5,bz+.5,1,.3)}
  for(const[id,n]of got){const[bx,by,bz]=unpack(L[ri(L.length)]);dropAt(id,n,bx,by,bz)}
  if(o.fire)for(const k of L)if(Math.random()<.33){const[bx,by,bz]=unpack(k);if(get(bx,by,bz)===AIR&&OPQ[get(bx,by-1,bz)])setBlock(bx,by,bz,FIRE)}
  const d=Math.hypot(pos[0]-x,pos[1]-y,pos[2]-z);if(d<24)shake=Math.max(shake,(1-d/24)*.6);for(let i=0;i<14;i++)part('boom',x+rr(-1,1)*pw*.5,y+rr(-1,1)*pw*.5,z+rr(-1,1)*pw*.5,0,0,0,9,{s:rr(.8,2.2)});for(let i=0;i<26;i++){const a=rr(0,6.28),q=rr(.05,.3);part('smoke',x+rr(-1,1),y+rr(-.6,1),z+rr(-1,1),Math.cos(a)*q,rr(0,.18),Math.sin(a)*q,26,{s:.3})}}
let shake=0;
