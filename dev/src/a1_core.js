{
// ---------- Core helpers ----------
const VER=15;
const CS=16,H=128,NC=142,W=CS*NC,CV=CS*CS*H; // the world is 2272 x 2272 x 128 blocks, stored in 16 x 16 columns
const fl=Math.floor,rnd=()=>Math.random(),ri=n=>Math.random()*n|0,rr=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,$=id=>document.getElementById(id);
// runs one part of the game; when it fails that is told once and everything else goes on
const lone=(f,a)=>{try{return f(a)}catch(e){oops(e)}};
function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296}}
const strSeed=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
// Korean particle: picks 을/를, 이/가 ... from the last syllable
function jo(w,a,b){const c=w.charCodeAt(w.length-1)-0xAC00;return w+(c>=0&&c<11172&&c%28?a:b)}
// hashing and value noise (the first world generator uses exactly these, so old worlds keep their shape)
const ih=(x,y,z,s)=>{let h=(Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,1103515245)+Math.imul(s,1442695041))|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
const smooth=t=>t*t*(3-2*t),sstep=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
function noise2(s){return(x,y)=>{const xi=fl(x),yi=fl(y),u=smooth(x-xi),v=smooth(y-yi);
  const a=ih(xi,yi,0,s),b=ih(xi+1,yi,0,s),c=ih(xi,yi+1,0,s),d=ih(xi+1,yi+1,0,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}}
function noise3(s){return(x,y,z)=>{const xi=fl(x),yi=fl(y),zi=fl(z),u=smooth(x-xi),v=smooth(y-yi),w=smooth(z-zi);const l=(a,b,t)=>a+(b-a)*t;
  const x00=l(ih(xi,yi,zi,s),ih(xi+1,yi,zi,s),u),x10=l(ih(xi,yi+1,zi,s),ih(xi+1,yi+1,zi,s),u),x01=l(ih(xi,yi,zi+1,s),ih(xi+1,yi,zi+1,s),u),x11=l(ih(xi,yi+1,zi+1,s),ih(xi+1,yi+1,zi+1,s),u);
  return l(l(x00,x10,v),l(x01,x11,v),w)}}
const fbm=(n,x,z,o)=>{let s=0,a=1,f=1,t=0;for(let i=0;i<o;i++){s+=a*n(x*f+i*17.3,z*f-i*9.1);t+=a;a*=.5;f*=2.03}return s/t};
// gradient noise for the second generator, roughly -1..1
function perlin(seed){
  const p=new Uint8Array(512),r=rng(Math.imul(seed|0,7919)+101),a=Array.from({length:256},(_,i)=>i);
  for(let i=255;i>0;i--){const j=r()*(i+1)|0,q=a[i];a[i]=a[j];a[j]=q}for(let i=0;i<512;i++)p[i]=a[i&255];
  const f=t=>t*t*t*(t*(t*6-15)+10);
  const g2=(h,x,y)=>{switch(h&7){case 0:return x+y;case 1:return x-y;case 2:return y-x;case 3:return -x-y;case 4:return 1.414*x;case 5:return -1.414*x;case 6:return 1.414*y;default:return -1.414*y}};
  const g3=(h,x,y,z)=>{h&=15;const u=h<8?x:y,v=h<4?y:h===12||h===14?x:z;return(h&1?-u:u)+(h&2?-v:v)};
  const n2=(x,y)=>{const xf=fl(x),yf=fl(y),X=xf&255,Y=yf&255;x-=xf;y-=yf;const u=f(x),v=f(y),A=p[X]+Y,B=p[X+1]+Y;
    const a=g2(p[A],x,y),b=g2(p[B],x-1,y),c=g2(p[A+1],x,y-1),d=g2(p[B+1],x-1,y-1),q=a+u*(b-a);return q+v*(c+u*(d-c)-q)};
  const n3=(x,y,z)=>{const xf=fl(x),yf=fl(y),zf=fl(z),X=xf&255,Y=yf&255,Z=zf&255;x-=xf;y-=yf;z-=zf;const u=f(x),v=f(y),w=f(z);
    const A=p[X]+Y,AA=p[A]+Z,AB=p[A+1]+Z,B=p[X+1]+Y,BA=p[B]+Z,BB=p[B+1]+Z,L=(t,a,b)=>a+t*(b-a);
    return L(w,L(v,L(u,g3(p[AA],x,y,z),g3(p[BA],x-1,y,z)),L(u,g3(p[AB],x,y-1,z),g3(p[BB],x-1,y-1,z))),
      L(v,L(u,g3(p[AA+1],x,y,z-1),g3(p[BA+1],x-1,y,z-1)),L(u,g3(p[AB+1],x,y-1,z-1),g3(p[BB+1],x-1,y-1,z-1))))};
  const o2=(x,y,o)=>{let s=0,a=1,q=1,t=0;for(let i=0;i<o;i++){s+=a*n2(x*q+i*31.7,y*q-i*17.9);t+=a;a*=.5;q*=2.01}return s/t};
  return{n2,n3,o2}}

// ---------- Math ----------
function persp(f,a,n,fr){const t=1/Math.tan(f/2),nf=1/(n-fr);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(fr+n)*nf,-1,0,0,2*fr*n*nf,0])}
function mul(a,b){const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o}
// view matrix from a position and three orthonormal camera axes (right, up, forward)
function viewM(e,r,u,f){const d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];return new Float32Array([r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-d(r,e),-d(u,e),d(f,e),1])}
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const angDiff=(a,b)=>{const d=a-b;return Math.atan2(Math.sin(d),Math.cos(d))};
// ---------- Reading what may be wrong or was made to do harm (files, settings) ----------
const own=(o,k)=>o&&Object.prototype.hasOwnProperty.call(o,k)?o[k]:undefined,isO=v=>!!v&&typeof v==='object'&&!Array.isArray(v),asL=v=>Array.isArray(v)?v:[];
// numbers and whole numbers from a to b (d when it is none), yes or no, a text of at most n letters without signs that turn or hide it
const nIn=(a,b,d)=>v=>Number.isFinite(v)?clamp(v,a,b):d,iIn=(a,b,d)=>v=>Number.isFinite(v)?clamp(Math.trunc(v),a,b):d,yes=v=>v===true||v===false||v===0||v===1?v:undefined;
const CTRL=/[\u0000-\u0008\u000b-\u001f\u007f-\u009f\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,
  text=(n,lines)=>v=>{if(typeof v!=='string')return undefined;v=v.slice(0,n*4).replace(CTRL,'');if(!lines)v=v.replace(/[\t\n]/g,' ');return v.length>n?v.slice(0,n).replace(/[\ud800-\udbff]$/,''):v};
// the entries of v that S knows, each through its own check, in the order they had
const takeOnly=(v,S)=>{const o={};for(const k of Object.keys(v)){const f=own(S,k),r=f&&v[k]!==undefined?f(v[k]):undefined;if(r!==undefined)o[k]=r}return o};
const okKey=k=>/^\w{1,30}$/.test(k)&&!(k in{}),among=(...L)=>v=>L.includes(v)?v:undefined;
