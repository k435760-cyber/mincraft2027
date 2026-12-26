// ---------- Moving boxes through the world (20 steps a second; speeds are blocks per step) ----------
let tickN=0,dayT=1000,DIFF=2,MODE=0,alpha=0; // DIFF 0 peaceful 1 easy 2 normal 3 hard; MODE 0 survival 1 creative 3 only watching
const creative=()=>MODE===1||MODE===3,survival=()=>MODE===0,spec=()=>MODE===3,gone=()=>pl.dead||MODE===3; // gone: nothing touches the player
const EPS=1e-7,HAIR=.006; // HAIR: so deep in a wall a box still counts as standing at it (older versions have saved places rounded)
const exact=p=>p.map(v=>+v.toFixed(7)); // a place as it is saved: any coarser and it may lie inside a wall
function boxesIn(x0,y0,z0,x1,y1,z1){const L=[];if(!(x1-x0+y1-y0+z1-z0<2e3))return L; // never without end
  for(let y=fl(y0-.51);y<=fl(y1);y++)for(let z=fl(z0);z<=fl(z1);z++)for(let x=fl(x0);x<=fl(x1);x++){const S=solidBoxes(x,y,z);if(!S)continue;for(const a of S){const b=[a[0]+x,a[1]+y,a[2]+z,a[3]+x,a[4]+y,a[5]+z];if(b[0]<x1&&b[3]>x0&&b[1]<y1&&b[4]>y0&&b[2]<z1&&b[5]>z0)L.push(b)}}return L}
const isFree=(x,y,z,w,h)=>boxesIn(x-w+EPS,y+EPS,z-w+EPS,x+w-EPS,y+h-EPS,z+w-EPS).length===0;
function clip(L,b,ax,d){if(!d)return 0;const u=(ax+1)%3,v=(ax+2)%3;for(const q of L){if(q[u]>=b[u+3]-EPS||q[u+3]<=b[u]+EPS||q[v]>=b[v+3]-EPS||q[v+3]<=b[v]+EPS)continue;if(d>0){if(q[ax]>=b[ax+3]-HAIR)d=Math.min(d,q[ax]-b[ax+3])}else if(q[ax+3]<=b[ax]+HAIR)d=Math.max(d,q[ax+3]-b[ax])}return Math.abs(d)<EPS?0:d}
function sweep(b,dx,dy,dz,L){b=b.slice();const mv=(ax,d)=>{d=clip(L,b,ax,d);b[ax]+=d;b[ax+3]+=d;return d};const y=mv(1,dy);let x,z;if(Math.abs(dx)<Math.abs(dz)){z=mv(2,dz);x=mv(0,dx)}else{x=mv(0,dx);z=mv(2,dz)}return[x,y,z,b]}
// nothing leaves the world: what would stand beyond its end stands at the end (w: half its width)
const keepIn=(p,w)=>{p[0]=clamp(p[0],w,W-w);p[2]=clamp(p[2],w,W-w)};
// e: p position (feet), v speed, w half width, h height; sets ground, hitX, hitZ, hitY
function moveBox(e,dx,dy,dz,step=0){const p=e.p,w=e.w,b=[p[0]-w,p[1],p[2]-w,p[0]+w,p[1]+e.h,p[2]+w];
  const L=boxesIn(b[0]+Math.min(dx,0)-.01,b[1]+Math.min(dy,0)-.01,b[2]+Math.min(dz,0)-.01,b[3]+Math.max(dx,0)+.01,b[4]+Math.max(dy,0)+step+.01,b[5]+Math.max(dz,0)+.01);
  let r=sweep(b,dx,dy,dz,L);const hx=Math.abs(r[0]-dx)>EPS,hz=Math.abs(r[2]-dz)>EPS;let gr=dy<0&&r[1]>dy+EPS;
  if(step&&(hx||hz)&&(e.ground||gr)){ // walk up small steps
    // the full step first; under a low beam only as high as the beam allows
    const base=gr?r[1]:0,wide=[Math.min(b[0],b[0]+dx),b[1],Math.min(b[2],b[2]+dz),Math.max(b[3],b[3]+dx),b[4],Math.max(b[5],b[5]+dz)],low=sweep(wide,0,step,0,L)[1];let ny=null;for(const st of low<step-EPS&&low>EPS?[step,low]:[step]){const u=sweep(b,0,st,0,L),s=sweep(u[3],dx,0,dz,L),d=sweep(s[3],0,-st+Math.min(0,base),0,L);if(s[0]*s[0]+s[2]*s[2]>r[0]*r[0]+r[2]*r[2]+1e-9){ny=d[3][1]-b[1];r=[s[0],ny,s[2],d[3]]}}if(ny!==null){gr=true;e.stepped=(e.stepped||0)+ny}}
  p[0]+=r[0];p[1]+=r[1];p[2]+=r[2];keepIn(p,w);e.hitX=Math.abs(r[0]-dx)>EPS;e.hitZ=Math.abs(r[2]-dz)>EPS;e.hitY=Math.abs(r[1]-dy)>EPS&&!(step&&r[1]>dy&&gr&&dy>0);e.ground=gr;return r}
// ---------- fluids around a box ----------
const surf=(x,y,z,lava)=>{const b=get(x,y,z);if(lava?b!==LAVA:!WLOG[b])return 0;const u=get(x,y+1,z);if(lava?u===LAVA:WLOG[u])return 1;return b===WATER||lava?lvlH(metaAt(x,y,z)):8/9};
function flowVec(x,y,z,lava){const h0=surf(x,y,z,lava);let X=0,Z=0;for(let f=0;f<4;f++){const nx=x+F4[f][0],nz=z+F4[f][1],b=get(nx,y,nz),h=surf(nx,y,nz,lava);let d=0;if(h>0)d=h0-h;else if(!SOLID[b]){const u=surf(nx,y-1,nz,lava);if(u>0)d=h0-(u-8/9)}X+=F4[f][0]*d;Z+=F4[f][1]*d}
  const n=Math.hypot(X,Z);const f=metaAt(x,y,z)>=8?-6:0;if(!n&&!f)return null;const m=Math.hypot(X/(n||1),f,Z/(n||1))||1;return n?[X/n/(f?m:1),f/m,Z/n/(f?m:1)]:null}
// depth of the fluid above the feet, and its push
function fluidIn(e,lava,push){const p=e.p,w=e.w-.001,x0=fl(p[0]-w),x1=fl(p[0]+w),z0=fl(p[2]-w),z1=fl(p[2]+w),y0=fl(p[1]+.001),y1=fl(p[1]+e.h-.001);let d=0,X=0,Y=0,Z=0,n=0;
  for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const s=surf(x,y,z,lava);if(!s)continue;const t=y+s-p[1];if(t<=.001)continue;if(t>d)d=t;if(push){const f=flowVec(x,y,z,lava);if(f){X+=f[0];Y+=f[1];Z+=f[2];n++}}}
  if(push&&n){const k=push/n;e.v[0]+=X*k;e.v[1]+=Y*k;e.v[2]+=Z*k}return d}
// ---------- the player ----------
const pos=[0,60,0],vel=[0,0,0],ppos=[0,60,0],pl={p:pos,v:vel,w:.3,h:1.8,ground:false,hp:20,food:20,sat:5,exh:0,air:300,fire:0,inv:0,last:0,hurtT:0,abs:0,ef:{},fallD:0,ftick:0,xp:0,lvl:0,xpTot:0,score:0,dead:false,pose:0,eye:1.62,peye:1.62,water:0,lava:0,ladder:false,sneak:false,sprint:false,swim:false,fly:false,jumpT:0,walk:0,pwalk:0,bob:0,pbob:0,spawn:null,sleep:0,atkT:100,useT:0,useMax:0,blockT:0,bodyYaw:0,pbody:0,limb:0,limbA:0,plimb:0,step:0,lookPitch:0,web:false,ride:null,hurtDir:0,xpSeed:1};
let yaw=0,pitch=0;const inp={f:0,s:0,jump:false,sneak:false,sprint:false};
const eyeY=()=>pos[1]+pl.eye,dirOf=(y,p)=>[-Math.sin(y)*Math.cos(p),Math.sin(p),-Math.cos(y)*Math.cos(p)];
// camera yaw 0 looks along -z; positive yaw turns left
const camPos=()=>{if(pl.ride&&pl.ride.pp)return ridePos();return[lerp(ppos[0],pos[0],alpha),lerp(ppos[1],pos[1],alpha)+lerp(pl.peye,pl.eye,alpha),lerp(ppos[2],pos[2],alpha)]};
const eyePos=()=>[pos[0],pos[1]+pl.eye,pos[2]];
const hasEf=k=>pl.ef[k]?pl.ef[k].l+1:0,addEf=(k,sec,l=0)=>{const e=pl.ef[k];if(!e||e.l<l||(e.l===l&&e.t<sec*20))pl.ef[k]={t:sec*20,l,m:sec*20};if(k==='absorb')pl.abs=Math.max(pl.abs,4*(l+1))};
const exhaust=n=>{if(survival())pl.exh=Math.min(40,pl.exh+n)};
function placePlayer(x,y,z){pos[0]=x;pos[1]=ppos[1]=y;pos[2]=z;keepIn(pos,.3);ppos[0]=pos[0];ppos[2]=pos[2];vel.fill(0);pl.fallD=0;pl.ground=false}
function moveRel(v,a,f,s){let n=f*f+s*s;if(n<1e-7)return;n=n>1?a/Math.sqrt(n):a;const S=Math.sin(yaw),C=Math.cos(yaw);v[0]+=(-S*f+C*s)*n;v[2]+=(-C*f-S*s)*n}
const HTS=[1.8,1.5,.6],EYES=[1.62,1.27,.4];
// whoever has no room to stand crouches, and crawls where there is no room for that either: under a trapdoor that shuts, in a low tunnel in which the game was saved
const roomy=h=>isFree(pos[0],pos[1]+HAIR,pos[2],.3-HAIR,h-2*HAIR);
function setPose(w){if(spec()){pl.pose=0;pl.h=HTS[0];return}let k=w;if(!roomy(HTS[k]))k=roomy(HTS[2])?roomy(HTS[1])?1:2:HTS[w]>pl.h?pl.pose:w;pl.pose=k;pl.h=HTS[k]}
function climbable(){const x=fl(pos[0]),y=fl(pos[1]),z=fl(pos[2]),b=get(x,y,z);if(b===LADDER||(b===VINE&&metaAt(x,y,z)))return true;return b===TRAPDOOR&&(metaAt(x,y,z)&4)&&get(x,y-1,z)===LADDER}
const heavy=()=>pl.ground&&get(fl(pos[0]),fl(pos[1]-.2),fl(pos[2]))===HONEYBL;
const slipOf=b=>b===ICE||b===PACKED_ICE||b===FROSTED?.98:b===BLUEICE?.989:b===SLIMEB?.8:.6;
function jumpNow(){vel[1]=.42+.1*hasEf('jump');if(pl.sprint){vel[0]-=Math.sin(yaw)*.2;vel[2]-=Math.cos(yaw)*.2}exhaust(pl.sprint?.2:.05)}
// one move; a web around the body holds it back and takes the speed away
function mvPl(){snowTop=softBoots()&&!inp.sneak?pos[1]+1e-4:-9;if(spec()){for(let i=0;i<3;i++)pos[i]+=vel[i];pl.ground=pl.hitX=pl.hitZ=pl.hitY=pl.web=pl.thorn=false;return}if(pl.thorn){pl.thorn=false;pl.fallD=0;moveBox(pl,vel[0]*.8,vel[1]*.75,vel[2]*.8,.6);vel.fill(0);return}if(pl.inSnow&&!pl.fly){moveBox(pl,vel[0]*.9,vel[1]*1.5>0?vel[1]:vel[1]*.6,vel[2]*.9,.6);vel[0]*=.8;vel[2]*=.8;if(vel[1]<-.12)vel[1]=-.12;pl.fallD=0;return}const hv=heavy();if(pl.ground&&!pl.sneak&&Math.abs(vel[1])<.1&&get(fl(pos[0]),fl(pos[1]-.2),fl(pos[2]))===SLIMEB){const k=.4+Math.abs(vel[1])*.2;vel[0]*=k;vel[2]*=k}if(!pl.web){moveBox(pl,vel[0],vel[1],vel[2],.6);if(hv){vel[0]*=.4;vel[2]*=.4}return}pl.web=false;moveBox(pl,vel[0]*.25,vel[1]*.05,vel[2]*.25,.6);vel.fill(0)}
function playerTick(){
  ppos[0]=pos[0];ppos[1]=pos[1];ppos[2]=pos[2];pl.peye=pl.eye;pl.pwalk=pl.walk;pl.pbob=pl.bob;pl.plimb=pl.limb;pl.pbody=pl.bodyYaw;pl.plow=pl.low||0;pl.low=clamp(pl.plow+(pl.pose===2?.09:-.09),0,1);pl.stepped=0;
  if(pl.dead)return;const c0=chunkAt(fl(pos[0]),fl(pos[2]));if(!c0)return; // wait for the ground
  if(pl.sleep){vel.fill(0);return}
  if(pl.ride){rideTick();return}
  let f=inp.f,s=inp.s,jump=inp.jump;const busy=pl.useT>0;
  // fluids
  if(spec()){pl.fly=true;pl.fire=0}const was=pl.water>0;pl.water=spec()?0:pl.fly?fluidIn(pl,false,0):fluidIn(pl,false,.014);pl.lava=spec()?0:fluidIn(pl,true,pl.fly?0:.0023);if(pl.water>0){if(!was&&!pl.fly&&tickN>40)splashIn(pos,vel,true);pl.fallD=0;if(pl.fire>0){pl.fire=0;sfx('fizz',pos,.5)}}if(pl.lava>0)pl.fallD*=.5;
  const ey=pos[1]+pl.eye,ex=fl(pos[0]),eyI=fl(ey),ez=fl(pos[2]),hs=surf(ex,eyI,ez,false);pl.headW=hs>0&&ey<eyI+hs+.02;const hl=surf(ex,eyI,ez,true);pl.headL=hl>0&&ey<eyI+hl;
  // sneaking, sprinting, swimming
  const canSprint=f>.1&&!busy&&(pl.food>6||creative())&&!pl.ef.blind;
  if(pl.sprint&&(!canSprint||(inp.sneak&&!pl.fly&&!pl.swim)||((pl.hitX||pl.hitZ)&&!pl.soft&&!pl.swim)))pl.sprint=false;else if(inp.sprint&&canSprint&&!(inp.sneak&&!pl.fly)&&!(pl.water>0&&!pl.headW&&!pl.swim))pl.sprint=true;
  pl.swim=pl.swim?pl.sprint&&pl.water>0&&!pl.fly:pl.sprint&&pl.headW&&!pl.fly&&pl.water>0;
  pl.sneak=inp.sneak&&!pl.fly&&!pl.swim;setPose(pl.swim?2:pl.sneak?1:0);const slow=(pl.pose===1||pl.pose===2&&!pl.swim)&&!pl.fly;pl.crawl=pl.pose===2&&!pl.swim;
  pl.eye+=(EYES[pl.pose]-pl.eye)*.5;
  f*=.98;s*=.98;if(slow){f*=.3;s*=.3}if(busy){f*=.2;s*=.2}
  pl.ladder=!pl.fly&&climbable();if(pl.jumpT>0)pl.jumpT--;
  if(opt.autoJump&&!jump&&!pl.fly&&pl.water>0&&(pl.hitX||pl.hitZ)&&(f||s)&&!inp.sneak&&!pl.swim)jump=true; // swimming against a bank lifts the player up
  if(pl.fly){vel[1]+=((jump?1:0)-(inp.sneak?1:0))*.15}
  else if(jump){if(pl.water>0&&(!pl.ground||pl.water>.4)||pl.lava>.4)vel[1]+=.04;else if(pl.ground&&pl.jumpT===0){jumpNow();pl.jumpT=10}}else pl.jumpT=0;
  if(!pl.fly&&pl.water>0&&inp.sneak)vel[1]-=.04;
  const spd=.1*(pl.sprint?1.3:1)*(1+.2*hasEf('speed'))*Math.max(0,1-.15*hasEf('slow'));
  const x0=pos[0],y0=pos[1],z0=pos[2];
  if(pl.fly){const vy=vel[1];moveRel(vel,pl.sprint?.1:.05,f,s);const vyy=vel[1];mvPl();hitStop(vyy);vel[0]*=.91;vel[2]*=.91;vel[1]=vy*.6;if(pl.ground){pl.fly=false}pl.fallD=0}
  else if(pl.water>0){let k=pl.sprint?.9:.8,a=.02,g=bootE('depth')/3;if(!pl.ground)g*=.5;k+=(.54600006-k)*g;a+=(spd-a)*g;if(hasEf('grace'))k=.96;moveRel(vel,a,f,s);
    if(pl.swim){const d=dirOf(yaw,pitch)[1],q=d<-.2?.085:.06;if(d<=0||jump||WLOG[get(fl(pos[0]),fl(pos[1]+.9),fl(pos[2]))])vel[1]+=(d-vel[1])*q}
    const vy=vel[1];mvPl();hitStop(vy);if((pl.hitX||pl.hitZ)&&pl.ladder)vel[1]=.2;vel[0]*=k;vel[1]*=.8;vel[2]*=k;if(!pl.swim)vel[1]-=.005;hopOut(y0)}
  else if(pl.lava>0){moveRel(vel,.02,f,s);const vy=vel[1];mvPl();hitStop(vy);vel[0]*=.5;vel[2]*=.5;vel[1]*=pl.lava>.4?.5:.8;vel[1]-=.02;hopOut(y0)}
  else{const under=get(fl(pos[0]),fl(pos[1]-.5),fl(pos[2])),k=pl.ground?slipOf(under)*.91:.91;moveRel(vel,pl.ground?spd*.16277137/(k*k*k):pl.sprint?.026:.02,f,s);
    if(pl.ladder){vel[0]=clamp(vel[0],-.15,.15);vel[2]=clamp(vel[2],-.15,.15);vel[1]=Math.max(vel[1],-.15);if(vel[1]<0&&inp.sneak)vel[1]=0;pl.fallD=0}
    let dx=vel[0],dz=vel[2];if(pl.sneak&&pl.ground&&vel[1]<=0){ // do not walk off an edge
      const ok=(a,b)=>boxesIn(pos[0]+a-.3,pos[1]-.6,pos[2]+b-.3,pos[0]+a+.3,pos[1]-.001,pos[2]+b+.3).length>0,st=v=>Math.abs(v)<.05?0:v-Math.sign(v)*.05;while(dx&&!ok(dx,0))dx=st(dx);while(dz&&!ok(0,dz))dz=st(dz);while(dx&&dz&&!ok(dx,dz)){dx=st(dx);dz=st(dz)}vel[0]=dx;vel[2]=dz}
    const vy=vel[1];autoJump(dx,dz,f,s);mvPl();hitStop(vy);if((pl.hitX||pl.hitZ||jump)&&(pl.ladder||climbable()))vel[1]=.2;
    vel[1]-=GRV();vel[1]*=.98;vel[0]*=k;vel[2]*=k;if(pl.ef.glide)pl.fallD=0}
  for(let i=0;i<3;i++)if(Math.abs(vel[i])<.003)vel[i]=0;
  // the world ends at its border
  const lim=v=>clamp(v,.5,W-.5);pos[0]=lim(pos[0]);pos[2]=lim(pos[2]);
  const dx=pos[0]-x0,dy=pos[1]-y0,dz=pos[2]-z0,d=Math.hypot(dx,dz);
  // falling and landing
  if(pl.ground){if(pl.fallD>0){if(!(fluidIn(pl,false,0)>0))landed(pl.fallD);pl.fallD=0}}else if(dy<0&&!pl.fly&&!(pl.water>0))pl.fallD-=dy;
  // effort
  if(pl.swim||pl.headW)exhaust(.01*Math.hypot(dx,dy,dz));else if(pl.water>0)exhaust(.01*d);else if(pl.ground&&pl.sprint)exhaust(.1*d);
  stats.dist=(stats.dist||0)+d;
  // walking animation, footsteps
  if(pl.ground&&!pl.fly){pl.walk+=d*.6;pl.bob+=(Math.min(.1,d)-pl.bob)*.4;pl.step+=d;const bl=get(fl(pos[0]),fl(pos[1]-.2),fl(pos[2]));if(pl.step>(pl.sprint?2:1.6)&&!pl.sneak){pl.step=0;stepSound(bl)}}else{pl.bob*=.6;if(pl.water>0&&(pl.step+=Math.hypot(dx,dy,dz))>2.2){pl.step=0;sfx('swim',pos,.4)}}
  if(pl.ladder&&Math.abs(dy)>.05&&(pl.step+=Math.abs(dy))>1.1){pl.step=0;stepSound(LADDER)}
  const lim2=Math.min(1,d*4);pl.limbA+=(lim2-pl.limbA)*.4;pl.limb+=pl.limbA;
  if(d>.01){const a=Math.atan2(-dx,-dz);let q=angDiff(a,yaw);if(Math.abs(q)>Math.PI*.55)q=angDiff(a+Math.PI,yaw);pl.bodyYaw+=angDiff(yaw+clamp(q,-.9,.9),pl.bodyYaw)*.3}
  const q=angDiff(pl.bodyYaw,yaw);if(Math.abs(q)>.9)pl.bodyYaw=yaw+Math.sign(q)*.9;
  if(spec()){if(pos[1]<-20)pos[1]=-20;return}touchBlocks();if(pl.ground&&!pl.fly)frostWalk();if(pos[1]<-20)hurt(4,'void')}
// how fast one falls: slower with the potion of slow falling
const GRV=()=>pl.ef.glide&&vel[1]<=0?.01:.08;
function hitStop(vy){if(pl.hitX)vel[0]=0;if(pl.hitZ)vel[2]=0;pl.soft=Math.hypot(vel[0],vel[2])>.12;if(vy!==0&&(pl.ground||pl.hitY&&vy>0)){vel[1]=0;if(vy<0&&pl.ground&&!pl.sneak)vel[1]=-vy*bounceOf(pos)}}
// slime blocks and beds throw back what lands on them
const bounceOf=p=>{const u=get(fl(p[0]),fl(p[1]-.2),fl(p[2]));return u===SLIMEB?1:u===BED||u===BED2?.66:0};
function hopOut(y0){if(!(pl.hitX||pl.hitZ))return;const y=y0+vel[1]+.6;if(isFree(pos[0],y,pos[2],.3,pl.h)&&!wetBox(pos[0],y,pos[2],.3,pl.h))vel[1]=.3}
const wetBox=(x,y,z,w,h)=>{for(let Y=fl(y);Y<=fl(y+h-.001);Y++)for(let Z=fl(z-w);Z<=fl(z+w-.001);Z++)for(let X=fl(x-w);X<=fl(x+w-.001);X++){const b=get(X,Y,Z);if(WLOG[b]||b===LAVA)return true}return false};
function autoJump(dx,dz,f,s){if(!opt.autoJump||!pl.ground||pl.sneak||pl.jumpT>0||(!f&&!s)||inp.jump)return;const n=Math.hypot(dx,dz);if(n<.02)return;const X=dx/n*.45,Z=dz/n*.45;
  const low=boxesIn(pos[0]+X-.28,pos[1]+.61,pos[2]+Z-.28,pos[0]+X+.28,pos[1]+1,pos[2]+Z+.28);if(!low.length)return;let top=0;for(const b of low)top=Math.max(top,b[4]-pos[1]);if(top>1.2)return;if(isFree(pos[0]+X,pos[1]+top+.01,pos[2]+Z,.28,1.75)&&isFree(pos[0],pos[1]+top+.01,pos[2],.28,1.75)){jumpNow();pl.jumpT=10}}
function landed(d){const x=fl(pos[0]),y=fl(pos[1]-.2),z=fl(pos[2]),b=get(x,y,z);let n=Math.ceil(d-3-hasEf('jump')-1e-4);if(b===HAY||b===HONEYBL)n=Math.ceil(n*.2);if(b===BED2||b===BED)n=Math.ceil(n*.5);if(b===SLIMEB&&!pl.sneak)n=0;
  if(d>1.2)puffs(b,[pos[0],pos[1]+.05,pos[2]],Math.min(20,d*3|0));if(n>0&&survival()){sfx(n>4?'fallbig':'fall',pos);hurt(n,'fall')}else if(d>.9)stepSound(b);if(b===FARMLAND&&d>.75&&Math.random()<d-.5)setBlock(x,y,z,DIRT)}
// shoes that freeze the water one walks over
const bootE=k=>arm[3]&&arm[3].e&&arm[3].e[k]||0;let frostAt=0;
function frostWalk(){const l=bootE('frost');if(!l)return;const x=fl(pos[0]),y=fl(pos[1]),z=fl(pos[2]),k=gk(x,y,z);if(k===frostAt)return;frostAt=k;const R=Math.min(16,2+l);
  for(let dz=-R;dz<=R;dz++)for(let dx=-R;dx<=R;dx++){const X=x+dx,Z=z+dz;if((X+.5-pos[0])**2+(Z+.5-pos[2])**2+(y-.5-pos[1])**2>=R*R||get(X,y-1,Z)!==WATER||metaAt(X,y-1,Z)||get(X,y,Z)!==AIR||mobs.some(m=>!m.dead&&Math.abs(m.p[0]-X-.5)<.5+m.w&&Math.abs(m.p[2]-Z-.5)<.5+m.w&&m.p[1]<y&&m.p[1]+m.h>y-1))continue;setBlock(X,y-1,Z,FROSTED,0,1);plan(X,y-1,Z,FROSTED,60+ri(61))}}
// blocks that do something to whoever stands in them
function touchBlocks(){const x0=fl(pos[0]-.299),x1=fl(pos[0]+.299),y0=fl(pos[1]),y1=fl(pos[1]+pl.h-.01),z0=fl(pos[2]-.299),z1=fl(pos[2]+.299);let fireIn=false;
  for(let y=y0-1;y<=y1;y++)for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const b=get(x,y,z);if(!b)continue;if(y<y0){if(b===MAGMA&&pl.ground&&!pl.sneak&&pos[1]-y<=1.01&&!bootE('frost'))hurt(1,'hot');else if(b===CACTUS&&pl.ground&&pos[1]-y<1)hurt(1,'cactus');continue}
    if(b===PSNOW){if(pos[1]<y+.9){pl.inSnow=true;pl.fallD=0}}else if(b===COBWEB){pl.web=true;pl.fallD=0}else if(b===FIRE){fireIn=true}else if(b===CAMPFIRE){if(pos[1]<y+.5)hurt(1,'fire')}else if(isPlt(b)){if(pos[1]<y+.25)pressPlate(x,y,z)}else if(b===TRIPW)pullTrip(x,y,z);else if(b===BERRY){const m=metaAt(x,y,z)&3;pl.thorn=true;if(m&&Math.hypot(pos[0]-ppos[0],pos[2]-ppos[2])>.003)hurt(1,'berry')}}
  const cx0=fl(pos[0]-.32),cx1=fl(pos[0]+.32),cz0=fl(pos[2]-.32),cz1=fl(pos[2]+.32);for(let y=y0;y<=y1;y++)for(let z=cz0;z<=cz1;z++)for(let x=cx0;x<=cx1;x++)if(get(x,y,z)===CACTUS)hurt(1,'cactus');
  if(fireIn){hurt(1,'fire');if(!pl.ef.fireres&&survival())pl.fire=Math.max(pl.fire,160)}if(pl.lava>0){hurt(4,'lava');if(!pl.ef.fireres&&survival())pl.fire=Math.max(pl.fire,300)}}
// ---------- health ----------
// thorns: whoever hurts you is pricked, and the armour wears
function prick(m){if(!m||m.dead||!m.i)return;for(let i=0;i<4;i++){const s=arm[i],l=s&&s.e&&s.e.thorns||0;if(!l||Math.random()>=.15*l)continue;hurtMob(m,1+ri(5),null,'me',0,{soft:0});sfx('hitweak',m.p,.6);if(!creative())wearPiece(i,2);hudDirty=true}}
const armourPts=()=>{let d=0,t=0;for(const s of arm)if(s){const i=IT[s.id];d+=i.pts;t+=i.tough||0}return[d,t]};
const armEnch=k=>{let n=0;for(const s of arm)if(s&&s.e&&s.e[k])n+=s.e[k];return n};
const TIRES=new Set(['mob','arrow','explosion','lava','fire','hot','cactus','anvil','berry']); // kinds of damage that cost effort
const NOARM=new Set(['burn','freeze','drown','starve','fall','wall','void','magic','kill','wither']),NAMED={mob:'몬스터에게 당했어요',arrow:'화살에 맞았어요',fall:'높은 곳에서 떨어졌어요',drown:'물속에서 숨이 막혔어요',lava:'용암에 빠졌어요',fire:'불에 탔어요',burn:'불에 타 버렸어요',starve:'굶어 쓰러졌어요',wall:'벽 속에 끼었어요',cactus:'선인장에 찔렸어요',void:'세계 밖으로 떨어졌어요',explosion:'폭발에 휘말렸어요',anvil:'모루에 깔렸어요',berry:'가시덤불에 찔렸어요',magic:'독에 당했어요',wither:'시들어 버렸어요',hot:'뜨거운 바닥에 데였어요',kill:'쓰러졌어요',freeze:'꽁꽁 얼어붙었어요'};
function hurt(n,type,src,o={}){if(spec()&&type!=='kill')return false;
  if(pl.dead||n<=0||(creative()&&type!=='void'&&type!=='kill')||pl.sleep&&type==='wall')return false;if(DIFF===0&&(type==='mob'||type==='arrow'||type==='explosion'&&o.mob))return false;
  if((type==='fire'||type==='burn'||type==='lava'||type==='hot')&&pl.ef.fireres)return false;
  if(o.scale){if(DIFF===1)n=Math.min(n/2+1,n);else if(DIFF===3)n*=1.5}
  if(src&&pl.blockT>4&&type!=='magic'&&blocksFrom(src)){const s=held(1)&&held(1).id===SHIELD?1:0;if(n>=3)wearHand(s,1+fl(n));sfx('shield',pos);return'block'}
  let k=n;const fresh=pl.inv<=10;if(!fresh){if(n<=pl.last)return false;k=n-pl.last}else{pl.inv=20;pl.hurtT=10}pl.last=n;
  if(!NOARM.has(type)){const[d,t]=armourPts();wearArmour(k);k*=1-Math.min(20,Math.max(d/5,d-4*k/(t+8)))/25}
  if(type!=='starve'&&type!=='void'&&type!=='kill'){const p=Math.min(20,armEnch('prot')+(type==='explosion'?armEnch('blast')*2:0)+(type==='fire'||type==='burn'||type==='lava'?armEnch('fireprot')*2:0)+(type==='arrow'?armEnch('proj')*2:0)+(type==='fall'?armEnch('feather')*3:0));k*=1-p/25}
  if(hasEf('resist'))k*=Math.max(0,1-.2*hasEf('resist'));
  const a=Math.min(pl.abs,k);pl.abs-=a;k-=a;pl.hp-=k;if(TIRES.has(type))exhaust(.1);
  if(src){const dx=pos[0]-src[0],dz=pos[2]-src[2],d=Math.hypot(dx,dz)||1,kb=o.kb??.4;if(fresh&&kb)knock(dx/d,dz/d,kb);pl.hurtDir=angDiff(Math.atan2(-dx,-dz),yaw)}else pl.hurtDir=Math.PI/2*(Math.random()<.5?1:-1);
  if(pl.sleep)wake();if(fresh){sfx('hurt',pos);buzz(k>=5?45:24)}hudDirty=true;if(pl.hp<=0)die(type,o);return true}
function knock(dx,dz,s){vel[0]=vel[0]/2+dx*s;vel[2]=vel[2]/2+dz*s;vel[1]=pl.ground?Math.min(.4,vel[1]/2+s):vel[1]}
const blocksFrom=src=>{const f=dirOf(yaw,0),dx=src[0]-pos[0],dz=src[2]-pos[2];return f[0]*dx+f[2]*dz>0};
const heal=n=>{pl.hp=Math.min(20,pl.hp+n);hudDirty=true};
function healthTick(){
  if(pl.dead)return;if(pl.inv>0)pl.inv--;if(pl.hurtT>0)pl.hurtT--;
  // breath
  if(arm[0]&&arm[0].id===THELM&&!pl.headW&&tickN%10===0)addEf('breath',10,0);
  if(pl.headW&&survival()&&!pl.ef.breath){const r=armEnch('resp');if(!r||Math.random()<1/(r+1))pl.air--;if(pl.air<=-20){pl.air=0;hurt(2,'drown');for(let i=0;i<8;i++)part('bubble',pos[0]+rr(-.4,.4),eyeY()+rr(-.4,.4),pos[2]+rr(-.4,.4),0,.03,0,20)}}else if(pl.air<300)pl.air=Math.min(300,pl.air+4);
  // burning
  if(pl.fire>0){if(pl.water>0||(raining()&&skyOpen(pos[0],pos[1]+1.5,pos[2])&&rainsAt(pos[0],pos[1],pos[2]))){pl.fire=0;sfx('fizz',pos,.5)}else{if(pl.fire%20===0&&pl.lava<=0)hurt(1,'burn');pl.fire--}}
  // stuck in a wall
  if(survival()&&!pl.sleep){const e=eyePos();let w=false;for(let i=0;i<8&&!w;i++){const x=e[0]+((i&1)-.5)*.24,z=e[2]+((i>>1&1)-.5)*.24,y=e[1]+((i>>2&1)-.5)*.1;if(OPQ[get(fl(x),fl(y),fl(z))])w=true}if(w)hurt(1,'wall')}
  // hunger
  if(survival()){if(pl.exh>4){pl.exh-=4;if(pl.sat>0)pl.sat=Math.max(0,pl.sat-1);else if(DIFF)pl.food=Math.max(0,pl.food-1);hudDirty=true}
    if(DIFF===0){if(pl.hp<20&&tickN%20===0)heal(1);if(pl.food<20&&tickN%10===0)pl.food++}
    if(pl.sat>0&&pl.hp<20&&pl.food>=20){if(++pl.ftick>=10){const f=Math.min(pl.sat,6);heal(f/6);pl.exh+=f;pl.ftick=0}}
    else if(pl.food>=18&&pl.hp<20){if(++pl.ftick>=80){heal(1);pl.exh+=6;pl.ftick=0}}
    else if(pl.food<=0){if(++pl.ftick>=80){if(pl.hp>10||DIFF===3||(pl.hp>1&&DIFF===2))hurt(1,'starve');pl.ftick=0}}else pl.ftick=0}
  for(const k in pl.ef){const e=pl.ef[k];if(--e.t<=0){delete pl.ef[k];if(k==='absorb')pl.abs=0;hudDirty=true;continue}
    if(k==='poison'&&e.t%Math.max(1,25>>e.l)===0&&pl.hp>1){pl.inv=0;hurt(1,'magic')}else if(k==='wither'&&e.t%Math.max(1,40>>e.l)===0){pl.inv=0;hurt(1,'wither');if(pl.dead)return}else if(k==='regen'&&e.t%Math.max(1,50>>e.l)===0&&pl.hp<20)heal(1);else if(k==='hunger')exhaust(.005*(e.l+1))}
  if(pl.atkT<200)pl.atkT++}
function eat(it){pl.food=Math.min(20,pl.food+it.food);pl.sat=Math.min(pl.food,pl.sat+it.sat);for(const b of[it.bad,it.bad2])if(b&&Math.random()<b[2])addEf(b[0],b[1]);if(it.good)for(const g of it.good)addEf(...g);hudDirty=true}
// ---------- experience ----------
const xpNeed=l=>l<16?2*l+7:l<31?5*l-38:9*l-158;
function addXP(n){pl.score+=n;const up=pl.lvl;pl.xp+=n;while(pl.xp>=xpNeed(pl.lvl)){pl.xp-=xpNeed(pl.lvl);pl.lvl++}if(pl.lvl>up)sfx(pl.lvl%5===0?'level':'xp',pos);hudDirty=true}
const takeLevels=n=>{pl.lvl=Math.max(0,pl.lvl-n);if(!pl.lvl&&n)pl.xp=Math.min(pl.xp,xpNeed(0)-1);hudDirty=true};
function die(type,o={}){pl.hp=0;pl.dead=true;pl.sleep=0;releaseUse(true);if(pl.ride)dismount();closeUI();const at=[pos[0],pos[1]+.9,pos[2]];
  if(!rules.keepInventory){for(const L of[inv,arm,[off[0]]])for(const s of L)if(s&&!(s.e&&s.e.vanish))spawnItem(s,at,[rr(-.18,.18),rr(.1,.3),rr(-.18,.18)],40);inv.fill(null);arm.fill(null);off[0]=null;let n=Math.min(100,pl.lvl*7);if(n)spawnXP(at,n);pl.lvl=0;pl.xp=0}
  stats.deaths=(stats.deaths||0)+1;pl.lastDeath=[fl(pos[0]),fl(pos[1]),fl(pos[2])];showDeath((o.by?jo(o.by,'에게','에게')+' 당했어요':NAMED[type])||'쓰러졌어요')}
function respawn(){pl.dead=false;pl.hp=20;pl.food=20;pl.sat=5;pl.exh=0;pl.air=300;pl.fire=0;pl.ef={};pl.abs=0;pl.inv=70;pl.last=999;pl.score=0;pl.fly=false;pl.sprint=false;vel.fill(0);
  let s=pl.spawn,ok=null;if(s){pendingSpawn=s;placePlayer(s[0]+.5,s[1]+1,s[2]+.5);awaitGround=true}else{const w=worldSpawn;placePlayer(w[0]+.5,w[1]+.1,w[2]+.5);awaitGround=true}hudDirty=true}
