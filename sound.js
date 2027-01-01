/* Kivora sound: everything is made in code (no files), so it is light and works offline. KSOUND.play('hit').
   Browsers allow sound only after the first touch: wake() is called on every touch. music/sound can be switched off and the choice is kept. */
window.KSOUND=(()=>{
let c=null,out,mus,env,noiseBuf,step=0,next=0,water=null,on=true;
try{on=localStorage.getItem('kivora.sound')!=='0'}catch(e){}
function wake(){if(c){if(c.state!=='running'&&on)c.resume().catch(()=>{});return}if(!on)return;const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{c=new A()}catch(e){return}
 const lim=c.createDynamicsCompressor();lim.connect(c.destination);out=c.createGain();out.gain.value=.55;out.connect(lim);mus=c.createGain();mus.gain.value=.085;mus.connect(lim);
 const n=c.sampleRate;noiseBuf=c.createBuffer(1,n*2,n);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 /* the fountain: soft filtered noise, louder as the boy comes near */
 const s=c.createBufferSource();s.buffer=noiseBuf;s.loop=true;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=1500;f.Q.value=.5;env=c.createGain();env.gain.value=0;s.connect(f).connect(env).connect(lim);s.start()}
function tone(f,t,len,type,v,to,bus){const o=c.createOscillator(),g=c.createGain(),s=c.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,s);if(to)o.frequency.exponentialRampToValueAtTime(to,s+len);g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(v,s+Math.min(.012,len*.2));g.gain.exponentialRampToValueAtTime(.0001,s+len);o.connect(g).connect(bus||out);o.start(s);o.stop(s+len+.03)}
function noise(t,len,v,f0,f1,type='lowpass',q=.8){const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),a=c.currentTime+t;s.buffer=noiseBuf;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,a);f.frequency.exponentialRampToValueAtTime(f1,a+len);g.gain.setValueAtTime(.0001,a);g.gain.linearRampToValueAtTime(v,a+Math.min(.02,len*.25));g.gain.exponentialRampToValueAtTime(.0001,a+len);s.connect(f).connect(g).connect(out);s.start(a,Math.random());s.stop(a+len+.03)}
const S={
 tap(){tone(660,0,.07,'triangle',.16)},open(){tone(523,0,.1,'triangle',.18);tone(784,.07,.16,'triangle',.18)},close(){tone(659,0,.09,'triangle',.15);tone(440,.06,.13,'triangle',.15)},no(){tone(260,0,.12,'triangle',.22);tone(208,.12,.18,'triangle',.22)},
 door(){noise(0,.16,.25,500,180);tone(140,0,.14,'triangle',.25,80);tone(1319,.14,.5,'sine',.1);tone(1760,.22,.6,'sine',.08)},
 leap(){noise(0,.34,.3,500,2600,'bandpass',.9)},
 hit(){noise(0,.13,.65,2600,300);tone(190,0,.17,'triangle',.5,62);tone(84,0,.2,'sine',.5,42)},
 crit(){S.hit();noise(.02,.3,.4,5200,700,'bandpass',1.2);[880,1319,1760].forEach((f,i)=>tone(f,.04+i*.05,.24,'triangle',.13))},
 charge(){tone(196,0,1,'sine',.22,784);tone(294,.05,.95,'triangle',.1,1175);noise(0,.95,.1,400,4200,'bandpass',3)},
 skill(){noise(0,.55,.6,3400,120);tone(110,0,.6,'sine',.6,38);[523,659,784,1047,1319].forEach((f,i)=>tone(f,.05+i*.06,.65,'sine',.13))},
 orb(){tone(620,0,.12,'sine',.22,1240);tone(1568,.09,.3,'sine',.15);tone(2093,.15,.35,'sine',.09)},full(){[784,988,1319].forEach((f,i)=>tone(f,i*.09,.4,'sine',.14))},
 coin(){tone(988,0,.08,'square',.06);tone(1319,.07,.24,'square',.06);tone(2637,.07,.2,'sine',.06)},buy(){S.coin();[659,784,1047].forEach((f,i)=>tone(f,.16+i*.09,.3,'triangle',.16))},
 win(){[523,659,784,1047].forEach((f,i)=>tone(f,i*.1,.28,'triangle',.2));tone(1319,.42,.5,'sine',.14)},
 throw1(){noise(0,.16,.05,500,1100,'bandpass',1.4)},throw2(){noise(0,.26,.1,500,1900,'bandpass',1.4)},throw3(){noise(0,.42,.17,450,2900,'bandpass',1.3);tone(300,0,.22,'sine',.05,620)},grass1(){noise(0,.09,.09,1500,700,'bandpass',.8)},grass2(){noise(0,.13,.2,1700,500,'bandpass',.8);tone(150,0,.09,'sine',.14,80)},
 toss(){tone(1760,0,.25,'sine',.1,2349);noise(0,.25,.08,900,2400,'bandpass',2)},splash(){noise(0,.35,.45,2600,500,'bandpass',.7);tone(520,.02,.13,'sine',.18,180);tone(760,.14,.1,'sine',.1,300)},
 wish(){[523,587,659,784,880,1047,1319,1568].forEach((f,i)=>tone(f,i*.07,.5,'sine',.13))},
 dig(){noise(0,.16,.5,1500,260);tone(130,0,.12,'triangle',.3,60)},digGood(){S.dig();[988,1319,1760].forEach((f,i)=>tone(f,.05+i*.05,.25,'triangle',.13))},rumble(){noise(0,2.3,.6,240,70);tone(48,0,2.2,'sine',.45,34);noise(.6,1.6,.2,900,200)},
 chirp(){for(let i=0;i<3;i++)tone(2300+Math.random()*900,i*.09,.07,'sine',.09,3300)},
 rock(){noise(0,.3,.55,900,90);tone(75,0,.28,'sine',.5,36)},growl(){tone(95,0,.45,'sawtooth',.11,62);noise(0,.45,.12,320,140)},hurt(){tone(330,0,.2,'triangle',.3,150)},
 talk(){for(let i=0;i<4;i++)tone(330+Math.random()*170,i*.07,.06,'triangle',.1)}};
let last={};
function play(n){if(!on||!c||c.state!=='running'||!S[n])return;const t=c.currentTime;if(t-(last[n]??-1)<.05)return;last[n]=t;S[n]()}
/* a quiet music-box tune, five friendly notes, made half a second ahead. fight: a little faster with a soft drum */
function tick(near,fight){if(!c||!on||c.state!=='running')return;env.gain.setTargetAtTime(.05*near*near,c.currentTime,.25);if(document.hidden)return;if(next<c.currentTime)next=c.currentTime+.1;
 while(next<c.currentTime+.4){const beat=fight?.23:.36,s=step++,bar=(s>>3)%4,root=[0,-3,5,-5][bar],sc=[0,2,4,7,9],f=n=>261.6*2**(n/12),t=next-c.currentTime;
  if(s%4===0)tone(f(root-12),t,beat*3.6,'triangle',.5,null,mus);if(s%8===4)tone(f(root-5),t,beat*3,'sine',.35,null,mus);const k=(s*7+(s>>3)*3+(s>>5)*2)%11;if(k%3!==1)tone(f(sc[k%5]+(k>6?12:0)+12),t,beat*2.6,'sine',.42,null,mus);if(fight&&s%2===0)tone(82,t,.1,'sine',.9,45,mus);next+=beat}}
function toggle(){on=!on;try{localStorage.setItem('kivora.sound',on?'1':'0')}catch(e){}if(on)wake();else if(c)c.suspend().catch(()=>{});return on}
document.addEventListener('visibilitychange',()=>{if(!c)return;if(document.hidden)c.suspend().catch(()=>{});else if(on)c.resume().catch(()=>{})});
for(const e of ['pointerdown','pointerup','keydown'])addEventListener(e,wake,{passive:true,capture:true});
return {play,tick,toggle,get on(){return on},get state(){return c?c.state:'none'},names:Object.keys(S)};
})();
