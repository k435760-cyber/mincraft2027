// the browser takes the graphics away and gives them back: the game goes on by itself
const {open}=require('./lib.js');(async()=>{const g=await open({ctx:{viewport:{width:640,height:400}}}),{e,ok,p}=g;
await e(`(()=>{window.$x=gl.getExtension('WEBGL_lose_context');window.$pic=()=>{let r;shotCb=()=>{const c=mkCv(64,40),q=c.getContext('2d');q.drawImage(cv,0,0,64,40);r=q.getImageData(0,0,64,40).data};drawFrame(1,5000);return[...r].filter((_,i)=>i%4<3)}})()`);
const wait=(s,ms=25000)=>p.waitForFunction(s=>window.__e(s),s,{timeout:ms}),J=async s=>JSON.parse(await e(`JSON.stringify((()=>{${s}})()??null)`));
const fix=`rules.noMobs=true;mobs.length=0;ents.length=0;PT.length=0;dayT=6000;darkN=skyDark();yaw=.6;pitch=-.2;isRain=false;rainK=0;opt.shadow=true;opt.quality='high';pl.fly=true;pos[1]=ppos[1]=window.$Y;$('chatlog').replaceChildren()`;
const diff=(a,b)=>a.reduce((s,v,i)=>s+Math.abs(v-b[i]),0)/a.length,vary=a=>{const m=a.reduce((s,v)=>s+v,0)/a.length;return Math.sqrt(a.reduce((s,v)=>s+(v-m)**2,0)/a.length)};
await g.start({mode:1,diff:0});await e(`window.$Y=pos[1]+9;setRD(4);${fix}`);await wait('nearProgress()>=1&&![...dirtyC].some(c=>c.shown)&&mi>=OFFS.length');
const pic=async()=>{await p.evaluate(()=>{window.__hold=true});await p.waitForTimeout(80);await e(fix);const a=await e('$pic(),$pic()');await p.evaluate(()=>{window.__hold=false});return a};
// a sign gives writing on a picture too
await e(`(()=>{const x=fl(pos[0])-2,y=fl(pos[1])-1,z=fl(pos[2])-4;for(let i=-1;i<2;i++)setBlock(x+i,y-1,z,PLANKS);setBlock(x,y,z,SIGN,2);tiles.set(gk(x,y,z),{t:'s',x:['가나다','','ABC',''],c:0});signT=-99})()`);await p.waitForTimeout(300);await wait('![...dirtyC].some(c=>c.shown)');const A=await pic();ok('there is a picture',vary(A),v=>v>20);
const lose=async()=>{await e('$x.loseContext()');await wait('glLost')},back=async()=>{await e('$x.restoreContext()');await wait('!glLost&&!loading')};
const t0=await e('tickN');await lose();ok('it says what is going on',await J(`return [!$('load').hidden,$('loadT').textContent]`),[true,'그래픽을 되살리는 중']);await p.waitForTimeout(500);const t1=await e('tickN');await p.waitForTimeout(500);ok('time stands still meanwhile',await e('tickN')-t1,0);
await back();await wait('![...dirtyC].some(c=>c.shown)&&mi>=OFFS.length');ok('goes on by itself',await J(`return [$('load').hidden,title,scr]`),[true,false,'']);const B=await pic();ok('the same picture as before',diff(A,B),v=>v<1.2);await p.waitForTimeout(400);ok('time runs again',await e('tickN')-t1,v=>v>3);
await lose();await back();await wait('![...dirtyC].some(c=>c.shown)&&mi>=OFFS.length');const C=await pic();ok('a second time as well',diff(A,C),v=>v<1.2);
// digging still draws: the section is made again
await e(`(()=>{for(let i=0;i<3;i++)for(let j=0;j<3;j++)setBlock(fl(pos[0])-3+i,fl(pos[1])+j-1,fl(pos[2])-5,WOOL,14)})()`);await p.waitForTimeout(300);await wait('![...dirtyC].some(c=>c.shown)');const D_=await pic();ok('new blocks show',diff(C,D_),v=>v>3);
// while a menu is open, and on the title screen
await e(`show('pause')`);await p.waitForTimeout(200);const s0=await e('scr');await lose();await back();ok('an open menu stays open',await J(`return [scr,$('menu').hidden,$('load').hidden]`),[s0,false,true]);
await p.click('text=저장하고 나가기');await wait('title&&!loading');await p.waitForTimeout(300);await lose();await back();ok('title screen comes back',await J(`return [title,$('menu').hidden,$('load').hidden]`),[true,false,true]);
// never given back: a tap loads the page again, and the world is still there
const n=await e('worlds.length');await lose();await p.waitForTimeout(6300);ok('after a while: tap to load again',await e(`$('loadT').textContent`),v=>v.includes('누르면'));await Promise.all([p.waitForNavigation({timeout:20000}),p.click('#load')]);await p.waitForFunction(()=>window.__e&&window.__e('$("load").hidden'),null,{timeout:40000});ok('the world is in the list',await e('worlds.length'),n);
await g.end()})().catch(e=>{console.log('CRASH',e.message.slice(0,1500));process.exit(1)});
