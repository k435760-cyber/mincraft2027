// the mouse pointer: the browser answers late, and things may have changed by then. node lock.js [real]
const{open}=require('./lib.js');(async()=>{const g=await open({ctx:{viewport:{width:900,height:600}}});const{e,p,ok,end}=g;const wait=n=>p.waitForTimeout(n),J=s=>e(`(()=>{${s}})()`);
await e('delete cv.requestPointerLock;delete document.exitPointerLock;0');
if(process.argv[2]==='real'){ // the pointer of the browser itself
 await g.start({mode:0});await wait(500);const S=()=>J('return[scr,!!locked,document.pointerLockElement===cv,softLock]');console.log('  after starting:',JSON.stringify(await S()));await p.mouse.click(450,300);await wait(500);ok('a click holds the pointer',await S(),['',true,true,false]);
 for(let i=0;i<6;i++){await p.keyboard.press('KeyE');if(i%2)await wait(30*i);await p.keyboard.press('KeyE');await wait(400);ok('bag open and shut '+i,(await S())[0],'')}
 // the pointer has come, but the word of it is still under way when the bag is opened and shut again
 for(const two of[false,true]){await p.evaluate(two=>new Promise(y=>{const E=()=>{for(const t of['keydown','keyup'])document.dispatchEvent(new KeyboardEvent(t,{code:'KeyE',key:'e',bubbles:true}))};const c=new MessageChannel();let k=0;c.port1.onmessage=()=>{if(!document.pointerLockElement&&k++<200000)return c.port2.postMessage(0);E();if(two)document.addEventListener('pointerlockchange',()=>E(),{once:true});else E();y()};E();E();c.port2.postMessage(0)}),two);await wait(300);for(let i=0;i<20&&JSON.stringify(await S())!=='["",true,true,false]';i++)await wait(100);ok('the word of the pointer comes late'+(two?', the bag is shut between two words':''),await S(),['',true,true,false])}
 await p.keyboard.press('KeyT');await wait(200);ok('chat: free',(await S())[2],false);await p.keyboard.press('Enter');await wait(500);ok('and held again',(await S()).slice(0,3),['',true,true]);
 await e('document.exitPointerLock()');await wait(300);ok('let go from outside: the menu',(await S())[0],'pause');await p.mouse.click(5,5);await e('hideMenu()');await wait(600);console.log('  after the menu:',JSON.stringify(await S()));return end()}
await p.evaluate(()=>{let el=null;window.__late=120;window.__asked=0;Object.defineProperty(document,'pointerLockElement',{configurable:true,get:()=>el});const tell=()=>document.dispatchEvent(new Event('pointerlockchange'));
 HTMLCanvasElement.prototype.requestPointerLock=function(){window.__asked++;if(window.__saf&&el===this){Promise.resolve().then(tell);return Promise.resolve()}const c=this;return new Promise(y=>setTimeout(()=>{if(el!==c){el=c;tell()}y()},window.__late))};
 document.exitPointerLock=()=>setTimeout(()=>{if(el){el=null;tell()}},window.__late);window.__esc=()=>{el=null;tell()}});
const S0=()=>J('return[scr,!!locked,!!document.pointerLockElement,ui.open||"",chatOn]');
// on a busy computer the answers come later still: what is expected may take up to four seconds more
let want=null;const S=async()=>{let s=await S0();if(want)for(let i=0;i<40&&JSON.stringify(s)!==JSON.stringify(want);i++){await wait(100);s=await S0()}return s},ok_=(n,x)=>{want=x;return S().then(v=>{want=null;ok(n,v,x)})};
await g.start({mode:0});await wait(400);await ok_('in the world the pointer is held',['',true,true,'',false]);
await p.keyboard.press('KeyE');await p.keyboard.press('KeyE');await wait(500);ok('bag opened and closed at once: no menu',(await S()).slice(0,1).concat((await S())[3]),['','']);
await p.keyboard.press('KeyE');await wait(300);ok('the bag has the pointer free',await S(),v=>v[1]===false&&v[2]===false&&v[3]!=='');
await p.keyboard.press('KeyE');await p.keyboard.press('KeyT');await wait(500);await ok_('chat opened before the pointer came: it is given back',['',false,false,'',true]);
await p.keyboard.press('Escape');await wait(400);await ok_('chat closed: no menu, held again',['',true,true,'',false]);
await p.evaluate(()=>window.__esc());await wait(200);await ok_('the player lets go: the menu',['pause',false,false,'',false]);
await e('hideMenu()');await wait(400);await ok_('back in the game',['',true,true,'',false]);
// Safari: asked for while our letting go is still under way it says "you have it" at once, and lets go of it then
await p.evaluate(()=>window.__saf=true);await p.keyboard.press('KeyE');await p.keyboard.press('KeyE');await wait(600);await ok_('Safari, bag opened and shut at once: no menu, and held',['',true,true,'',false]);await p.evaluate(()=>window.__esc());await wait(200);await ok_('… the player lets go: the menu',['pause',false,false,'',false]);await p.evaluate(()=>window.__saf=false);await e('hideMenu()');await wait(400);await ok_('… and back',['',true,true,'',false]);
await e('hideMenu();relock();ask("a","b","c")&&0');await wait(400);ok('a question can be clicked',await S(),v=>v[0]==='ask'&&!v[1]&&!v[2]);await e('scrA[4](false)');await wait(300);
await e('quitWorld()');await p.waitForFunction(()=>window.__e('title&&!leaving&&!loading&&scr==="title"'),null,{timeout:20000});await wait(300);ok('on the first screen it is free',(await S()).slice(1,3),[false,false]);
// a world that cannot be opened
await p.evaluate(()=>window.__e('window.$ow=openWorld;0'));const id=await J('return worlds[0]&&worlds[0].id||""');await e('titleWorldFor="";world=null');await p.evaluate(()=>window.__e("kvPut([['s:'+worlds[0].id,undefined],['w:'+worlds[0].id,{...worlds[0],gen:99}]]).then(()=>play(worlds[0].id)).then(()=>{window.$fin=1}),0"));await p.waitForFunction(()=>window.$fin&&window.__e('!halt()'),null,{timeout:30000});await wait(300);await p.waitForFunction(()=>window.__e('!locked&&!document.pointerLockElement'),null,{timeout:4000}).catch(()=>0);await wait(200);ok('a world that does not open leaves it free',await S(),v=>!v[1]&&!v[2]);
await end()})().catch(e=>{console.log('CRASH',e.message.slice(0,700));process.exit(1)});
