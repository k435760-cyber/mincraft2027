// node cov.js FOLDER [LEAST]: which parts of the game no test has ever run (made with COV=FOLDER ./all.sh). LEAST: shortest piece worth telling
const fs=require('fs'),path=require('path'),D=process.argv[2],least=+(process.argv[3]||24),up=fs.existsSync(__dirname+'/test.html')?__dirname:__dirname+'/..';
const html=fs.readFileSync(up+'/test.html','utf8'),S=[...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]).sort((a,b)=>b.length-a.length)[0],N=S.length,all=new Uint8Array(N);let runs=0;
for(const f of fs.readdirSync(D).filter(f=>f.endsWith('.json'))){const L=JSON.parse(fs.readFileSync(path.join(D,f),'utf8'));if(Math.max(...L.map(r=>r[1]))!==N)continue;runs++;const a=new Uint8Array(N);L.sort((p,q)=>p[0]-q[0]||q[1]-p[1]);for(const[s,e,c]of L)a.fill(c,s,e);for(let i=0;i<N;i++)all[i]|=a[i]}
// where each source file stands in the page
const src=[__dirname+'/../src',__dirname+'/../../src'].find(d=>fs.existsSync(d)),F=fs.readdirSync(src).filter(f=>f.endsWith('.js')).sort(),at=[];let k=0;for(const f of F){const t=fs.readFileSync(path.join(src,f),'utf8'),head=t.split('\n').find(l=>l.trim().length>12)||'';const i=S.indexOf(head,k);at.push([i<0?k:i,f]);if(i>=0)k=i}
let miss=0;const out=[];for(let i=0;i<N;){if(all[i]){i++;continue}let j=i;while(j<N&&!all[j])j++;miss+=j-i;if(S.slice(i,j).trim().length>=least)out.push([i,j]);i=j}
console.log(`runs ${runs}, page ${N}, never run ${miss} (${(miss/N*100).toFixed(1)}%), pieces ${out.length}`);let last='';
for(const[i,j]of out){const f=(at.filter(q=>q[0]<=i).pop()||[0,'?'])[1];if(f!==last){console.log('=== '+f);last=f}console.log(`  ..${S.slice(Math.max(0,i-46),i).replace(/\s+/g,' ')} [[ ${S.slice(i,Math.min(j,i+230)).replace(/\s+/g,' ')}${j-i>230?' … '+(j-i):''} ]]`)}
