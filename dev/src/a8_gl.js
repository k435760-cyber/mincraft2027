// ---------- Drawing ----------
const cv=$('gl'),gl=cv.getContext('webgl2',{antialias:false,powerPreference:'high-performance'});
if(!gl){$('load').textContent='이 브라우저는 WebGL2를 지원하지 않아요. 다른 브라우저로 열어 주세요.';throw new Error('no webgl2')}
// everything that lives in the graphics chip is made by such a function, so that it can be made again when the browser took it away
const GLI=[],onGL=f=>{GLI.push(f);f()};
function prog(vs,fs){const P={p:null,u:null};onGL(()=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const q=gl.createShader(t);gl.shaderSource(q,s);gl.compileShader(q);if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(q));gl.attachShader(p,q)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}P.p=p;P.u=u});return P}
// sky and light model shared by the ground and the sky (linear colours, tone mapped at the end)
const SKYLIB=`
uniform vec3 sunDir;uniform float uTime,rain,flash,gammaK;
float dayAmt(){return smoothstep(-.16,.2,sunDir.y)*(1.-.4*rain);}
vec3 sunColor(){float h=sunDir.y;return mix(vec3(1.,.42,.18),vec3(1.,.94,.84),smoothstep(0.,.42,h))*smoothstep(-.06,.12,h)*.66*(1.-.85*rain);}
vec3 skyCol(vec3 d){
  float da=dayAmt();vec3 zen=mix(vec3(.003,.005,.016),vec3(.14,.34,.86),da),hor=mix(vec3(.013,.019,.045),vec3(.5,.68,.95),da);
  float sunset=smoothstep(.42,0.,abs(sunDir.y))*smoothstep(-.3,0.,sunDir.y),toward=dot(normalize(sunDir.xz+1e-4),normalize(d.xz+1e-4))*.5+.5;
  hor=mix(hor,vec3(1.05,.42,.14),sunset*toward*toward*.9);zen=mix(zen,vec3(.16,.13,.32),sunset*.45);
  vec3 c=mix(hor,zen,pow(clamp(d.y,0.,1.),.45));c=mix(c,hor*.86,smoothstep(0.,-.3,d.y));
  float sd=max(dot(d,sunDir),0.);c+=sunColor()*(pow(sd,6.)*.16+pow(sd,60.)*.4);
  c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*.75,rain*.88);return c+vec3(.5,.55,.7)*flash;}
// colours keep their value up to .62, brighter ones roll off softly; textures are squared on the way in, so the root brings them back
vec4 outCol(vec3 c,float a){c*=1.1;vec3 s=max(c-.62,0.);c=min(c,.62)+.38*(1.-exp(-s/.38));c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.07);return vec4(sqrt(clamp(c,0.,1.)),a);}
// brightness of a light level 0..15 with the brightness setting (gammaK 0..1)
float lit(float l){l=clamp(l/15.,0.,1.);float c=l/(4.-3.*l),d=1.-c;d*=d;c=mix(c,1.-d*d,gammaK);return c*c;}
`;
// position (1/256 block or block units), face | kind << 3 | extra << 7, texture position, light, tint
const VS=`#version 300 es
layout(location=0) in vec4 p;layout(location=1) in vec2 uv;layout(location=2) in vec4 lt;layout(location=3) in vec4 tn;
uniform mat4 mvp;uniform vec3 org,cam;uniform vec2 scl;uniform float uTime,rain;
out vec2 vuv;out vec3 vp;out vec3 vr;out vec3 vl;out vec4 vt;flat out int vk;flat out int vf;flat out int ve;
void main(){int w=int(p.w+.5);vf=w&7;vk=(w>>3)&15;ve=w>>7;vec3 q=p.xyz*scl.x+org;float s=1.+rain*1.4;
  if(vk==1){q.x+=sin(uTime*1.7+q.z*.6+q.y*.8)*.03*s;q.z+=cos(uTime*1.3+q.x*.7+q.y*.5)*.025*s;}
  else if(vk==6&&ve==1){q.x+=sin(uTime*2.1+floor(q.z)*.7+floor(q.x)*.3)*.06*s;q.z+=cos(uTime*1.7+floor(q.x)*.8)*.05*s;}
  else if(vk==2&&vf==2)q.y-=.012+.012*sin(uTime*1.6+q.x*.9+q.z*.7);
  vuv=uv*scl.y;vp=q;vr=q-cam;vl=lt.xyz*vec3(15.,15.,1.);vt=tn;gl_Position=mvp*vec4(q,1.);}`;
const P_=prog(VS,`#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec2 vuv;in vec3 vp;in vec3 vr;in vec3 vl;in vec4 vt;flat in int vk;flat in int vf;flat in int ve;
uniform sampler2D tex;uniform sampler2DShadow shm;uniform mat4 shMat;uniform float shOn;uniform vec3 cam;uniform float fogEnd,caveF,nv;uniform int under;uniform vec4 fireUV,lavaUV;
out vec4 o;
const vec3 NS[6]=vec3[6](vec3(1,0,0),vec3(-1,0,0),vec3(0,1,0),vec3(0,-1,0),vec3(0,0,1),vec3(0,0,-1));
${SKYLIB}
float shade(vec3 n){if(shOn<.5)return 1.;vec4 q=shMat*vec4(vp+n*.06,1.);vec3 s=q.xyz*.5+.5;vec2 e=abs(q.xy);float r=max(e.x,e.y);if(r>.97||s.z>1.)return 1.;
  float a=0.;vec2 px=vec2(1./2048.);for(int i=0;i<4;i++){vec2 d=vec2(float(i&1),float(i>>1))*1.5-.75;a+=texture(shm,vec3(s.xy+d*px,s.z-.0007));}return mix(a*.25,1.,smoothstep(.8,.97,r));}
void main(){
  vec3 V=-vr;float dist=length(V);V/=dist;
  // the slope of a free face comes from the place relative to the eye: world places are too large for such small steps
  vec3 vn;if(vf<6)vn=NS[vf];else{vn=cross(dFdx(vr),dFdy(vr));float k=dot(vn,vn);vn=k>0.?vn*inversesqrt(k):V;if(dot(vn,V)<0.)vn=-vn;}
  vec2 uv=vuv;
  if(vk==8)uv.x+=floor(mod(uTime*9.,4.))*fireUV.z;
  else if(vk==7){vec2 g=(abs(vn.y)>.5?vp.xz:abs(vn.x)>.5?vp.zy:vp.xy);float t=uTime*.12;if(ve>0&&ve<33){float a=float(ve-1)*.19635;g-=vec2(cos(a),sin(a))*uTime*.25;}else if(ve==33)g.y+=uTime*.35;
    g+=vec2(sin(g.y*1.3+t*3.)*.12,cos(g.x*1.1+t*2.3)*.12);uv=lavaUV.xy+(fract(g*.5+t*.2)*.96+.02)*lavaUV.zw;}
  vec4 t=vk==7||vk==8?textureLod(tex,uv,0.):texture(tex,uv);
  vec3 sc=sunColor();float da=dayAmt();vec3 md=-sunDir;float moonUp=smoothstep(-.05,.2,md.y);
  float ng=(.15+.33*gammaK)/.315;ng*=ng;vec3 skyAmb=mix(vec3(.05,.06,.115)*ng,vec3(.46,.5,.58),da)+vec3(.4,.45,.6)*flash; // the brightness setting also lifts the night
  float skyF=lit(vl.x),torF=lit(vl.y),sunF=smoothstep(12.6,15.,vl.x);
  vec3 torch=vec3(1.,.82,.56)*(torF+.12*torF*torF);vec3 col;float a=1.,vao=.2+.8*pow(vl.z,1.3);
  if(vk==2){
    vec3 N=vn;if(vn.y>.5){vec2 q=vp.xz;float tt=uTime;if(ve>0&&ve<33){float an=float(ve-1)*.19635;q-=vec2(cos(an),sin(an))*tt*1.3;}
      float w=cos((q.x+q.y)*2.1+tt*2.3)*.04,dx=cos(q.x*1.3+tt*1.6)*.06+w+cos(q.x*3.7-q.y*1.1+tt*3.1)*.02,dz=cos(q.y*1.5+tt*1.3)*.06+w+cos(q.y*3.3+q.x*.7+tt*2.7)*.02;N=normalize(vec3(-dx,1.,-dz));}
    else if(ve==33){float w=cos((vp.x+vp.z)*5.+sin(vp.y*2.+uTime*7.)*.8)*.10+cos(vp.y*3.+uTime*9.)*.05;N=normalize(vn+vec3(w,0.,w));}
    if(dot(N,V)<0.)N=-N;float fres=.02+.98*pow(1.-max(dot(N,V),0.),5.);vec3 R=reflect(-V,N);R.y=abs(R.y);
    vec3 refl=skyCol(normalize(R))*vec3(.8,.9,1.),body=vt.rgb*vt.rgb*vec3(.55,.75,.62)*(.6+.8*t.b)*(skyAmb*1.1+sc*max(sunDir.y,0.)*.7);
    float spec=pow(max(dot(R,sunDir),0.),220.)*8.+pow(max(dot(R,md),0.),300.)*1.5*moonUp;a=mix(.66,.95,fres);fres=min(fres,.62);
    col=(mix(body,refl,fres)+sc*spec*3.*sunF)*max(skyF,.02)+vt.rgb*vt.rgb*.5*torch;
  }else{
    if(vk==5||vk==9||vk==12)a=t.a;else if(t.a<.5)discard;
    vec3 tint=vk==9||vk==12?vt.rgb:mix(vec3(1.),vt.rgb,clamp((1.-t.a)*10.2,0.,1.));
    vec3 alb=t.rgb*tint;alb*=alb;
    if(vk==3||vk==7||vk==8)col=alb*1.25;
    else{
      if(vk==4)alb=mix(alb,vec3(.85,.04,.03),.5);if(vk==11)alb=mix(alb,vec3(1.),vt.a);
      float diff=max(dot(vn,sunDir),0.);if(vk==1||vk==6)diff=diff*.6+.3*max(sunDir.y,0.);diff*=sunF;if(diff>0.)diff*=shade(vn);
      float mdiff=max(dot(vn,md),0.)*moonUp;vec3 hemi=skyAmb;float fs=1.;if(vf<6)fs=vf<2?.72:vf==3?.5:vf>3?.86:1.;else if(vk!=6)fs=vn.y>0.?mix(vn.z*vn.z*.86+vn.x*vn.x*.72,1.,vn.y*vn.y):mix(vn.z*vn.z*.86+vn.x*vn.x*.72,.5,vn.y*vn.y);hemi*=fs;
      vec3 L=hemi*vao*skyF+(sc*diff+vec3(.05,.065,.12)*ng*mdiff*sunF)*(.35+.65*vao)+torch*fs*vao+vec3(.0022,.0024,.003)*(.4+gammaK*1.6)*vao*fs+vec3(.45)*nv*vao*fs;
      col=alb*L;
      if(vk==10){float g=sin((vp.x+vp.y*1.7+vp.z)*9.+uTime*3.)*.5+.5;col+=vec3(.35,.12,.6)*pow(g,4.)*.5;}
    }
    if(vk==12)a*=vt.a;
  }
  float f;vec3 fc;
  if(under==1){col*=vec3(.45,.72,.9);fc=vec3(.02,.09,.17)*(.25+da*.9)*caveF;f=1.-exp(-dist*.085);}
  else if(under==2){fc=vec3(1.,.28,.03);f=1.-exp(-dist*1.6);}
  else if(under==3){fc=vec3(0.);f=smoothstep(1.,5.,dist);}
  else{f=smoothstep(fogEnd*.62,fogEnd,max(length(V.xz),abs(V.y)*.8)*dist);fc=f>0.?skyCol(-V)*caveF:col;}
  o=outCol(mix(col,fc,f),a);if(vk==11&&vt.a>1.5)o.a=.5;}`);
const SP=prog(`#version 300 es
out vec2 ndc;void main(){vec2 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;ndc=q;gl_Position=vec4(q,.99999,1.);}`,`#version 300 es
precision highp float;in vec2 ndc;out vec4 o;uniform vec3 camF,camR,camU,cam;uniform float tanH,aspect,caveF,moonP,cloudX;uniform int under;
${SKYLIB}
float hash(vec2 p){p=fract(p*vec2(.1031,.103));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float cloud(vec2 c){return step(.62-.4*rain,vn(c*.17)*.68+vn(c*.43+7.3)*.32);}
void main(){
  vec3 d=normalize(camF+ndc.x*tanH*aspect*camR+ndc.y*tanH*camU);float da=dayAmt();
  if(under==1){o=outCol(vec3(.02,.09,.17)*(.25+da*.9)*caveF,1.);return;}if(under==2){o=outCol(vec3(1.,.28,.03),1.);return;}if(under==3){o=vec4(0,0,0,1);return;}
  vec3 c=skyCol(d);
  // axes that turn with the sun, so that stars, sun and moon stay square and move together
  vec3 X=normalize(vec3(-sunDir.y,sunDir.x,0.)),Z=normalize(cross(sunDir,X));
  float night=1.-smoothstep(-.3,-.02,sunDir.y);
  if(night>0.){vec3 q=vec3(dot(d,sunDir),dot(d,X),dot(d,Z)),m=abs(q);vec2 fv=m.x>m.y&&m.x>m.z?q.yz/q.x:m.y>m.z?q.xz/q.y+9.:q.xy/q.z+19.;vec2 g=fv*70.,i=floor(g);float h=hash(i+.5);vec2 l=abs(fract(g)-.5);float sz=.12+.16*fract(h*317.);
    if(h>.985&&max(l.x,l.y)<sz)c+=vec3(.9,.95,1.)*(.55+.45*sin(uTime*2.+h*900.))*night*(1.-rain)*smoothstep(-.02,.2,d.y)*.8;}
  float sd=dot(d,sunDir);
  if(sd>0.){vec2 q=vec2(dot(d,X),dot(d,Z))/sd;float r=max(abs(q.x),abs(q.y));c+=(vec3(1.,.95,.75)*4.*step(r,.075)+vec3(1.,.8,.4)*step(r,.105)*.8)*(1.-rain)*smoothstep(-.14,0.,sunDir.y+.05);}
  else{vec2 q=vec2(dot(d,X),dot(d,Z))/sd;float r=max(abs(q.x),abs(q.y));if(r<.06){vec2 k=floor((q+.06)/.12*8.);float ph=moonP;float x=k.x;bool on=ph<.5?true:ph<4.?x<8.-ph*2.:ph<4.5?false:x>=16.-ph*2.;float spot=hash(k+3.)*.3;c=mix(c,on?vec3(.82,.85,.95)*(1.-spot)*1.1:vec3(.03,.035,.06),(1.-rain)*(1.-da*.75)*smoothstep(-.1,.05,-sunDir.y+.05));}
    c+=vec3(.05,.06,.09)*pow(max(-sd,0.),40.)*(1.-da)*(1.-rain);}
  // block clouds: a few layers of one thick sheet
  if(abs(d.y)>.004){float hgt=150.-cam.y,s=sign(d.y);float al=0.;vec3 cc=vec3(0.);for(int i=0;i<5;i++){float y=(hgt>0.?hgt+float(i):hgt+4.-float(i));float t=y/d.y;if(t<0.||t>1500.)continue;vec2 w=(cam.xz+d.xz*t+vec2(cloudX,0.))/12.;if(cloud(floor(w))>.5){float k=float(hgt>0.?i:4-i)/4.;
      cc=(mix(vec3(.02,.024,.036),vec3(.68,.74,.84),da)+sunColor()*.45)*mix(.78,1.04,k)*(1.-.5*rain);al=.82*smoothstep(1500.,500.,t);break;}}c=mix(c,cc,al);}
  o=outCol(c*caveF,1.);}`);
const ZP=prog(`#version 300 es
layout(location=0) in vec4 p;layout(location=1) in vec2 uv;uniform mat4 mvp;uniform vec3 org;uniform vec2 scl;out vec2 vuv;void main(){vuv=uv*scl.y;gl_Position=mvp*vec4(p.xyz*scl.x+org,1.);}`,`#version 300 es
precision highp float;in vec2 vuv;uniform sampler2D tex;void main(){if(texture(tex,vuv).a<.5)discard;}`);
let skyVao;onGL(()=>{skyVao=gl.createVertexArray()});
// one index buffer serves every mesh: quads in order
let QIB;onGL(()=>{QIB=gl.createBuffer();const q=new Uint32Array(BUFQ*6);for(let i=0;i<BUFQ;i++){const o=i*6,v=i*4;q[o]=v;q[o+1]=v+1;q[o+2]=v+2;q[o+3]=v;q[o+4]=v+2;q[o+5]=v+3}gl.bindVertexArray(null);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,QIB);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,q,gl.STATIC_DRAW)});
let gpuBytes=0,triN=0,drawN=0;
function uploadSec(c,s){const n=OUT.n,m=OUTT.n;let q=c.m[s];if(!n&&!m){if(q)freeSec(c,s);return}
  if(!q){q=c.m[s]={vao:gl.createVertexArray(),vb:gl.createBuffer(),n:0,t:0};gl.bindVertexArray(q.vao);gl.bindBuffer(gl.ARRAY_BUFFER,q.vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,QIB);
    for(let i=0;i<4;i++)gl.enableVertexAttribArray(i);gl.vertexAttribPointer(0,4,gl.SHORT,false,20,0);gl.vertexAttribPointer(1,2,gl.UNSIGNED_SHORT,false,20,8);gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,true,20,12);gl.vertexAttribPointer(3,4,gl.UNSIGNED_BYTE,true,20,16)}
  gpuBytes+=(n+m-q.n-q.t)*80;gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,q.vb);gl.bufferData(gl.ARRAY_BUFFER,(n+m)*80,gl.STATIC_DRAW);if(n)gl.bufferSubData(gl.ARRAY_BUFFER,0,new Uint8Array(OB,0,n*80));if(m)gl.bufferSubData(gl.ARRAY_BUFFER,n*80,new Uint8Array(TB,0,m*80));q.n=n;q.t=m}
function freeSec(c,s){const q=c.m[s];if(!q)return;gl.deleteBuffer(q.vb);gl.deleteVertexArray(q.vao);gpuBytes-=(q.n+q.t)*80;c.m[s]=null}
// ---------- atlas texture with its own mip levels, so tiles never bleed into each other ----------
let tex;onGL(()=>{tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);let S=APX,A=AT,ts=16;gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,S,S,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(A.buffer));
  for(let lv=1;lv<=4;lv++){const N=S/2,B2=new Uint8ClampedArray(N*N*4),nt=ts/2;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const soft=SOFT.has((y/nt|0)*AW+(x/nt|0));let r=0,g=0,b=0,w=0,a=0,tn=0,op=0;
      for(let j=0;j<2;j++)for(let i=0;i<2;i++){const o=((y*2+j)*S+x*2+i)*4,al=A[o+3];a+=al;if(al<8)continue;const k=soft?al:1;r+=A[o]*A[o]*k;g+=A[o+1]*A[o+1]*k;b+=A[o+2]*A[o+2]*k;w+=k;op++;if(al>200&&al<245)tn++}
      const o=(y*N+x)*4;if(w){B2[o]=Math.sqrt(r/w);B2[o+1]=Math.sqrt(g/w);B2[o+2]=Math.sqrt(b/w);B2[o+3]=soft?a/4:op>=2?(tn*2>=op?TINT:255):0}}
    gl.texImage2D(gl.TEXTURE_2D,lv,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(B2.buffer));A=B2;S=N;ts=nt}
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LEVEL,4);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)});
const tuv=t=>[(t%AW)/AW,(t/AW|0)/AW,1/AW,1/AW];
// ---------- shadow map ----------
let shTex=null,shFb=null;const SHN=2048;
function initShadow(){shTex=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,shTex);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SHN,SHN);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  shFb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,shFb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shTex,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE0)}
onGL(initShadow);
// ---------- moving geometry: 14 floats a corner, rebuilt every frame ----------
let DY=new Float32Array(56*4096),dyN=0,dyVao,dyVb;
onGL(()=>{dyVao=gl.createVertexArray();dyVb=gl.createBuffer();gl.bindVertexArray(dyVao);gl.bindBuffer(gl.ARRAY_BUFFER,dyVb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,QIB);
for(const[i,n,o]of[[0,4,0],[1,2,16],[2,4,24],[3,4,40]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,56,o)}gl.bindVertexArray(null)});
const WHITE=[1,1,1,1];
// one quad: corners a b c d (lower left, lower right, upper right, upper left), tile, texel rectangle, light 0..15
function quad(a,b,c,d,t,u0,v0,u1,v1,kind,ls,lb,ao=1,tn=WHITE,face=7){if(dyN*56+56>DY.length){const n=new Float32Array(DY.length*2);n.set(DY);DY=n}
  let o=dyN*56;dyN++;const X=(t%AW)*16,Y=(t/AW|0)*16,k=1/APX,e=.015,U0=(X+u0+(u1>u0?e:-e))*k,U1=(X+u1+(u1>u0?-e:e))*k,V0=(Y+v0+(v1>v0?e:-e))*k,V1=(Y+v1+(v1>v0?-e:e))*k,w=face|kind<<3,s=ls/15,l=lb/15,ta=tn[3]??1;
  const P=(q,u,v)=>{DY[o]=q[0];DY[o+1]=q[1];DY[o+2]=q[2];DY[o+3]=w;DY[o+4]=u;DY[o+5]=v;DY[o+6]=s;DY[o+7]=l;DY[o+8]=ao;DY[o+9]=0;DY[o+10]=tn[0];DY[o+11]=tn[1];DY[o+12]=tn[2];DY[o+13]=ta;o+=14};P(a,U0,V1);P(b,U1,V1);P(c,U1,V0);P(d,U0,V0)}
function flushDyn(P,mvp){if(!dyN)return;gl.bindVertexArray(dyVao);gl.bindBuffer(gl.ARRAY_BUFFER,dyVb);gl.bufferData(gl.ARRAY_BUFFER,DY.subarray(0,dyN*56),gl.DYNAMIC_DRAW);gl.uniform3f(P.u.org,0,0,0);gl.uniform2f(P.u.scl,1,1);if(mvp)gl.uniformMatrix4fv(P.u.mvp,false,mvp);
  for(let i=0;i<dyN;i+=BUFQ)gl.drawElements(gl.TRIANGLES,Math.min(BUFQ,dyN-i)*6,gl.UNSIGNED_INT,0);drawN++;triN+=dyN*2;dyN=0}
// ---------- which sections can be seen ----------
let frameN=0,visL=[],visN=0;const VC=[],VSs=[],VF=[],VD=[];
function planesOf(m){const P=[];for(const[i,s]of[[0,1],[0,-1],[1,1],[1,-1],[2,-1]]){const a=m[3]+s*m[i],b=m[7]+s*m[4+i],c=m[11]+s*m[8+i],d=m[15]+s*m[12+i];P.push([a,b,c,d])}return P}
const inFr=(P,x,y,z)=>{for(const p of P)if(p[0]*(p[0]>0?x+16.3:x-.3)+p[1]*(p[1]>0?y+16.3:y-.3)+p[2]*(p[2]>0?z+16.3:z-.3)+p[3]<0)return false;return true};
// walk outwards from the camera through sections that are open to each other
function findVisible(mvp,cam){frameN++;visN=0;const P=planesOf(mvp),cx=fl(cam[0]/16),cz=fl(cam[2]/16),cs=clamp(fl(cam[1]/16),0,7),c0=chunks.get(ckey(cx,cz)),R=RD+1;let t=0,h=0;
  const add=(c,s,f,d)=>{if(c.vf!==frameN){c.vf=frameN;c.vm=0}if(c.vm>>s&1)return;c.vm|=1<<s;VC[t]=c;VSs[t]=s;VF[t]=f;VD[t++]=d};
  if(!c0||cam[1]>=H||cam[1]<0){for(const c of chunks.values())if(c.shown)for(let s=0;s<8;s++)if(inFr(P,c.cx*16,s*16,c.cz*16))add(c,s,-1,0);visN=t;return}
  add(c0,cs,-1,0);
  while(h<t){const c=VC[h],s=VSs[h],f=VF[h],dm=VD[h],v=c.vis&&c.vis[s];h++;
    for(let d=0;d<6;d++){if(dm>>OPP[d]&1)continue;if(f>=0&&v&&!(v[f]>>d&1))continue;const ns=s+DIRS[d][1];if(ns<0||ns>7)continue;let n=c;if(d!==2&&d!==3){const x=c.cx+DIRS[d][0],z=c.cz+DIRS[d][2];if(Math.abs(x-cx)>R||Math.abs(z-cz)>R)continue;n=chunks.get(ckey(x,z));if(!n||!inW(x,z))continue}
      if(n.vf===frameN&&n.vm>>ns&1)continue;if(!inFr(P,n.cx*16,ns*16,n.cz*16))continue;add(n,ns,OPP[d],dm|1<<d)}}
  visN=t}
function drawSections(P,trans){gl.uniform2f(P.u.scl,1/256,1/32768);
  for(let j=0;j<visN;j++){const i=trans?visN-1-j:j,c=VC[i],m=c.m[VSs[i]];if(!m)continue;const n=trans?m.t:m.n;if(!n)continue;gl.bindVertexArray(m.vao);gl.uniform3f(P.u.org,c.cx*16,VSs[i]*16,c.cz*16);gl.drawElements(gl.TRIANGLES,n*6,gl.UNSIGNED_INT,trans?m.n*24:0);drawN++;triN+=n*2}}
let resK=1;
function resize(){const d=Math.min(window.devicePixelRatio||1,2)*resK,w=Math.max(1,Math.round(innerWidth*d)),h=Math.max(1,Math.round(innerHeight*d));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}}
