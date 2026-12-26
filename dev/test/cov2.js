// node cov2.js OLDPAGE OLDFOLDER NEWPAGE NEWFOLDER [LEAST]: pieces of the new page that neither the old runs (by their text) nor the new runs have ever run
const fs=require('fs'),path=require('path'),[,,oP,oD,nP,nD,l]=process.argv,least=+(l||24);
const scr=p=>[...fs.readFileSync(p,'utf8').matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]).sort((a,b)=>b.length-a.length)[0];
const load=(S,D)=>{const N=S.length,all=new Uint8Array(N);let runs=0;for(const f of fs.readdirSync(D).filter(f=>f.endsWith('.json'))){const L=JSON.parse(fs.readFileSync(path.join(D,f),'utf8'));if(Math.max(...L.map(r=>r[1]))!==N)continue;runs++;const a=new Uint8Array(N);L.sort((p,q)=>p[0]-q[0]||q[1]-p[1]);for(const[s,e,c]of L)a.fill(c,s,e);for(let i=0;i<N;i++)all[i]|=a[i]}return{all,runs,N}};
const O=scr(oP),S=scr(nP),o=load(O,oD),n=load(S,nD);
// lines of the new page that stood in the old one too take over what was run there
const oL=new Map();let k=0;for(const t of O.split('\n')){if(!oL.has(t))oL.set(t,k);k+=t.length+1}
const all=n.all;k=0;let same=0,diff=0;const old=S.split('\n');
for(const t of old){let q=oL.get(t);if(q!==undefined){for(let i=0;i<t.length;i++)all[k+i]|=o.all[q+i];same+=t.length}else{ // changed line: words around it that are the same
  diff+=t.length;const W=40;for(let i=0;i+W<=t.length;){const j=O.indexOf(t.slice(i,i+W));if(j<0||O.indexOf(t.slice(i,i+W),j+1)>=0){i++;continue}let m=W;while(i+m<t.length&&O[j+m]===t[i+m])m++;for(let z=0;z<m;z++)all[k+i+z]|=o.all[j+z];i+=m}}
  k+=t.length+1}
const src=__dirname+'/../src',F=fs.readdirSync(src).filter(f=>f.endsWith('.js')).sort(),at=[];k=0;for(const f of F){const t=fs.readFileSync(path.join(src,f),'utf8'),head=t.split('\n').find(l=>l.trim().length>12)||'';const i=S.indexOf(head,k);at.push([i<0?k:i,f]);if(i>=0)k=i}
let miss=0;const out=[];for(let i=0;i<n.N;){if(all[i]){i++;continue}let j=i;while(j<n.N&&!all[j])j++;miss+=j-i;if(S.slice(i,j).trim().length>=least)out.push([i,j]);i=j}
console.log(`old runs ${o.runs}, new runs ${n.runs}, same lines ${same}, others ${diff}, never run ${miss} (${(miss/n.N*100).toFixed(1)}%), pieces ${out.length}`);let last='';
for(const[i,j]of out){const f=(at.filter(q=>q[0]<=i).pop()||[0,'?'])[1];if(f!==last){console.log('=== '+f);last=f}console.log(`  ..${S.slice(Math.max(0,i-70),i).replace(/\s+/g,' ')} [[ ${S.slice(i,Math.min(j,i+330)).replace(/\s+/g,' ')}${j-i>330?' … '+(j-i):''} ]]`)}
