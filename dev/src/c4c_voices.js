// ---------- Voices of the newer creatures (h = pitch, s = 'idle' | 'hurt' | 'die') ----------
Object.assign(VOICE,{
  horse:(h,s)=>{if(s==='idle'){nz(.5,520*h,1.2,.2,0,'bandpass',360);if(Math.random()<.4)tn_(640*h,420*h,.75,.2,'sawtooth',.12,.05,18)}else tn_((s==='die'?620:820)*h,(s==='die'?190:470)*h,s==='die'?1:.45,.28,'sawtooth',0,.03,20)},
  donkey:(h,s)=>{const n=s==='idle'?2:1;for(let i=0;i<n;i++){tn_(520*h,390*h,.2,.22,'sawtooth',i*.55,.03,26);tn_(265*h,200*h,.3,.24,'sawtooth',i*.55+.22,.03,34)}if(s==='die')tn_(200*h,90*h,.6,.2,'sawtooth',.5,.03,20)},
  cat:(h,s)=>{if(s==='idle'){if(Math.random()<.35){for(let i=0;i<8;i++)nz(.05,170*h,3,.2,i*.075);return}tn_(600*h,880*h,.16,.16,'triangle',0,.04);tn_(880*h,510*h,.34,.18,'triangle',.15,.02,5)}else{tn_(980*h,(s==='die'?300:620)*h,s==='die'?.6:.24,.2,'sawtooth',0,.02,26);nz(.16,3400,.8,.1)}},
  fox:(h,s)=>{for(let i=0;i<(s==='idle'?2:1);i++){tn_(880*h,1320*h,.07,.16,'triangle',i*.19,.01);tn_(1320*h,(s==='die'?380:760)*h,s==='die'?.5:.1,.18,'sawtooth',i*.19+.06,.01,30)}},
  bat:(h,s)=>{for(let i=0;i<(s==='idle'?3:2);i++)tn_((3100+Math.random()*500)*h,(s==='die'?1800:4100)*h,.045,.07,'sine',i*.075,.004)},
  fish:(h,s)=>{tn_(420*h,170*h,.09,.18,'sine');nz(.1,(s==='idle'?700:1200)*h,1,.2,.02,'bandpass',420)},
  bee:(h,s)=>{const f=s==='idle'?190:255;tn_(f*h,f*h*(s==='die'?.5:1.06),s==='idle'?.75:.42,.1,'sawtooth',0,.08,38);tn_(f*1.5*h,f*1.48*h,s==='idle'?.75:.42,.05,'square',0,.08,43)},
  goat:(h,s)=>tn_((s==='idle'?500:640)*h,(s==='die'?210:390)*h,s==='idle'?.6:.42,.24,'sawtooth',0,.03,23),
  parrot:(h,s)=>{if(s==='idle'){const n=1+ri(3);for(let i=0;i<n;i++){const a=1500+Math.random()*900;tn_(a*h,a*(Math.random()<.5?1.5:.7)*h,.1,.12,'triangle',i*.14,.01)}tn_(2400*h,1700*h,.16,.1,'sine',n*.14)}else{tn_(1900*h,(s==='die'?700:1300)*h,s==='die'?.45:.2,.2,'sawtooth',0,.01,45)}},
  bear:(h,s)=>{tn_((s==='idle'?128:190)*h,(s==='die'?52:82)*h,s==='idle'?.8:s==='die'?1:.4,.3,'sawtooth',0,.08,s==='idle'?9:22);nz(.5,260*h,1,.2,.03)},
  dolphin:(h,s)=>{if(s==='idle'){for(let i=0;i<7;i++)nz(.014,(3000+i*160)*h,8,.3,i*.045);tn_(1900*h,3000*h,.2,.08,'sine',.34,.03)}else tn_(2600*h,(s==='die'?900:1500)*h,s==='die'?.6:.24,.13,'triangle',0,.02,30)},
  turtle:(h,s)=>{if(s==='idle')nz(.34,300*h,1.4,.16,0,'bandpass',210);else tn_(230*h,(s==='die'?90:150)*h,s==='die'?.6:.25,.2,'triangle',0,.03,12)},
  drowned:(h,s)=>{tn_((s==='hurt'?140:96)*h,(s==='die'?44:70)*h,s==='idle'?1.1:s==='die'?1.1:.36,.28,'sawtooth',0,.12,s==='idle'?5:16);for(let i=0;i<3;i++)tn_((150+Math.random()*120)*h,(300+Math.random()*120)*h,.07,.14,'sine',.1+i*.16+Math.random()*.06)},
  witch:(h,s)=>{const n=s==='idle'?4:s==='die'?5:2;for(let i=0;i<n;i++)tn_((720-i*(s==='die'?70:22))*h,(520-i*(s==='die'?60:16))*h,.11,.2,'triangle',i*.125,.01,14);if(s!=='idle')nz(.12,1700*h,1.4,.14)},
  phantom:(h,s)=>{tn_((s==='idle'?900:1250)*h,(s==='die'?150:320)*h,s==='idle'?1:s==='die'?.9:.35,.17,'sawtooth',0,.09,13);nz(s==='idle'?.8:.3,2300*h,1.2,.12,0,'bandpass',800)},
  snowman:(h,s)=>{nz(s==='die'?.4:.16,(s==='idle'?1500:2300)*h,.7,.34);if(s!=='idle')nz(.14,900*h,.9,.24,.07)},
  golem:(h,s)=>{nz(.11,1300*h,5,.36);tn_(225*h,(s==='die'?70:190)*h,s==='die'?.9:.3,.2,'square');tn_(610*h,(s==='die'?220:560)*h,s==='die'?.7:.22,.07,'triangle')},
  villager:(h,s)=>{if(s==='idle'){const q=[[1,1.18],[1.22,.94],[.96,1.1]][ri(3)];tn_(196*h,196*q[0]*h,.17,.2,'triangle',0,.04,6);tn_(196*q[0]*h,196*q[1]*h,.24,.2,'triangle',.16,.03,7)}else tn_(300*h,(s==='die'?110:200)*h,s==='die'?.6:.24,.24,'triangle',0,.02,14)}});
Object.assign(SND,{
  puffup(o){tn_(210*(o.hi||1),470*(o.hi||1),.2,.2,'sine',0,.03);nz(.18,900,.8,.14)},ram(){nz(.11,430,.9,.8);tn_(150,62,.14,.4,'triangle');nz(.05,1700,2,.3,.02)},
  gallop(){for(let i=0;i<3;i++){nz(.05,560*(.9+Math.random()*.25),1.3,.42,i*.085);tn_(120,74,.05,.12,'triangle',i*.085)}},
  ray(){nz(.55,2100,.8,.3,0,'bandpass',500);tn_(760,240,.5,.14,'sawtooth',0,.05,16)}});
