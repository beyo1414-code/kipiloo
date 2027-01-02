/* Kivora town life: the people, the action button, the clothes shop from the inside (a room to visit, nothing is sold), and wishes at the fountain.
   Loaded before world-city.js, which calls KTOWN(K,H) and hands the result on to the engine.
   Rules by Ben (29.12): no fights, no digs, no change of clothes, no quests. See DIRECTION.md */
window.KTOWN=function(K,H){
'use strict';
const {T,$,scene,mat}=K,{mesh,box,cyl,sphere,BUSHES,BOXES,WALK}=H,V=T.Vector3,el=(tag,id,cls)=>{const e=document.createElement(tag);e.id=id;if(cls)e.className=cls;document.body.appendChild(e);return e};
let A=null,inside=null,busy=false;
/* ---------- people ---------- models from the old game (made by Ben in Meshy), 10K triangles each.
   walk = points it strolls between; line = what it says, one tap for the next */
const FOLK=[
 /* the mayor (Ben, Meshy). No Meshy rig yet: his bones and the clips Idle, Talk and Wave come from labs/shared/rig_simple.py, so he cannot walk */
 {id:'mayor',short:'אלדור',name:'אלדור, ראש העיר',x:3.4,z:-14.5,face:-.25,h:1,line:['ברוכים הבאים לקיפילו! אני אלדור, ראש העיר.','עקבו אחרי סימני הכף לשער המשחקים, או עברו אליו מהתפריט.'],ask:[['הראו לי את הדרך',()=>guide()],['להתראות',null]],again:()=>['טוב לראות אתכם שוב! להראות לכם את הדרך להיכל המשחקים?']},
 /* his daughter (Ben, Meshy), about 11. The names Eldor and Liri are temporary, Ben may change them. She will guide the player in the opening */
 {id:'daughter',short:'לירי',name:'לירי',x:-9.3,z:-44.9,face:-.72,h:1,line:['היי! אני לירי, הבת של אלדור. הגעתם לכיכר המשחקים!','רוצים לשחק יחד? בשער בחרו מרוץ היער עם חברים.'],again:()=>['רוצים לשחק יחד? בשער בחרו מרוץ היער עם חברים.']},
 /* Noga, Ruti, Shaked and the seller (Ben, Meshy, 22.12): new models, bones from labs/shared/rig_simple.py; Noga with its 'walk'. */
 {id:'noga',short:'נוגה',name:'נוגה הדוורית',x:0,z:-11,face:.3,h:1,walk:[[-12,-10.6],[-4,-11],[1.5,-10.4],[12,-10.8],[7,-11.6],[-5,-12]],line:['שלום! אני נוגה, הדוורית של קיפילו.','אני עוברת כאן כל היום בין החנויות, אז אני מכירה את כולם. עכשיו גם אתכם!'],again:()=>['ראיתם את הבוטיק של סביון? אפשר למדוד שם הכול על החיה שלכם, בחינם.','היום עברתי ליד היכל המשחקים. מישהו שם צחק כל כך חזק!']},
 {id:'tamar',short:'תמר',name:'פרופסור תמר',x:-3.3,z:-14.9,face:.3,h:1.02,line:['שלום, חוקרים צעירים! אני פרופסור תמר.','אני מאמנת את החיות של קיפילו לדרך השוק. משדרגים אצל פסל הזאב, מימין לשער המשחקים.'],ask:[['לראות שדרוגים',()=>H.race.train()],['אחר כך',null]],again:()=>[window.KTRAIN&&KTRAIN.goal(A.save)?KTRAIN.goal(A.save)+'.':'החיה שלכם כבר יודעת הכול!']},
 {id:'ruti',short:'רותי',name:'דודה רותי האופה',x:-16,z:2.75,face:.2,h:.97,line:['שלום, מתוקים! אני דודה רותי, האופה.','הדוכנים בשוק עוד מתארגנים. כשהתנור יידלק, הריח יגיע עד המזרקה!'],again:()=>['איזה יום יפה! מתאים לעוגיות.','החיה שלכם מריחה את הקמח, נכון?']},
 {id:'shaked',short:'שקד',name:'שקד הגנן',x:-33,z:13.3,face:-.4,h:.98,line:['שלום לכם. אני שקד, הגנן של העיר.','העץ הזה היה כאן הרבה לפני הבתים, והגן נבנה סביבו. עברו בגשר ותראו את הניצוצות ליד השורשים.'],again:()=>['הניצוצות ליד השורשים הכי יפים כשעומדים בשקט על הגשר.','הפרפרים בדרך להיכל המשחקים אוהבים כשרצים לידם.']},
 {id:'helper',short:'סביון',name:'סביון התופרת',x:400,z:397.45,face:0,h:.98,room:1,line:['ברוכים הבאים! אני סביון, התופרת.','אני עוד מסדרת את החנות. בינתיים אתם מוזמנים להסתכל על הבדים!']}];
for(const f of FOLK){f.spot=[f.x,f.z,f.room?.1:.42];BUSHES.push(f.spot)}
function loadFolk(L){for(const f of FOLK)L.load('assets/npc/'+f.id+'.glb',g=>{const r=g.scene;r.scale.setScalar(f.h);K.vivid(r,.22,1.15);f.g=new T.Group;f.g.add(r);f.g.position.set(f.x,0,f.z);f.g.rotation.y=f.face;scene.add(f.g);f.m=[];r.traverse(o=>{if(o.isMesh){o.receiveShadow=true;o.frustumCulled=false;f.m.push(o)}});
  f.mx=new T.AnimationMixer(r);f.act={};for(const c of g.animations)f.act[/Idle/.test(c.name)?'idle':c.name]=f.mx.clipAction(c);f.cur='idle';f.act.idle.play();f.mx.update(Math.random()*3);f.i=0;f.wait=2},()=>console.warn('person failed',f.id))}
function clip(f,n){if(f.cur===n||!f.act[n])return;const a=f.act[n];a.reset().setEffectiveWeight(1).play();f.act[f.cur].crossFadeTo(a,.25,false);f.cur=n}
const ang=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
function stepFolk(dt){const p=A.player.position;for(const f of FOLK){if(!f.g)continue;if(f.d<9)fetchFace(f);const q=f.g.position,d=Math.hypot(p.x-q.x,p.z-q.z);f.d=d;const c=A.camera.position,cd=Math.hypot(c.x-q.x,c.z-q.z);f.g.visible=d<34&&!(cd<1.7&&talking!==f);/* a person right at the camera would fill the screen, so is not drawn then */if(!f.g.visible)continue;for(const m of f.m)m.castShadow=d<8;
  let look=f.face,sp=0;const near=d<(f.walk?2.2:3.4)||talking===f;if(near)look=Math.atan2(p.x-q.x,p.z-q.z);
  else if(f.walk){if(f.wait>0)f.wait-=dt;else{const [tx,tz]=f.walk[f.i],dx=tx-q.x,dz=tz-q.z;if(Math.hypot(dx,dz)<.25){f.i=(f.i+1)%f.walk.length;f.wait=1.5+Math.random()*3;f.face=f.g.rotation.y}else{look=Math.atan2(dx,dz);sp=1.15}}}
  f.g.rotation.y+=ang(f.g.rotation.y,look)*(1-Math.exp(-dt*(near?5:4)));
  if(sp){q.x+=Math.sin(f.g.rotation.y)*sp*dt;q.z+=Math.cos(f.g.rotation.y)*sp*dt;f.spot[0]=q.x;f.spot[1]=q.z}
  /* those who can, wave when the boy comes near and move their hands while talking */
  if(f.act.Wave){f.hi=(f.hi||0)-dt;f.wv=(f.wv||0)-dt;if(d<6&&f.hi<=0&&talking!==f){f.wv=2.75;f.hi=45}else if(d<6)f.hi=Math.max(f.hi,8)}
  clip(f,sp?'Walking':talking===f&&f.act.Talk?'Talk':f.wv>0?'Wave':'idle');f.mx.update(dt)}}
/* ---------- talk ---------- the person's picture comes up close, as if standing before you, and the words write themselves.
   FACE: 'big' = cut-out painting from head to waist (assets/faces, 1024 px wide), 'small' = square portrait in a frame. A new big picture: save it there and change the word */
const FACE={mayor:'big',daughter:'big',noga:'big',tamar:'big',ruti:'big',shaked:'big',helper:'big'};
let L=[];const talkX=el('button','talkX','panel');talkX.hidden=true;talkX.textContent='✕';talkX.setAttribute('aria-label','לסיים את השיחה');talkX.onclick=()=>{if(!talking)return;A.SFX('close');endTalk();A.lock(false);after=null};let talking=null,ti=0,after=null,typing=0,words='';const closeUp=el('div','stage');closeUp.innerHTML='<div class="who"><img alt=""></div>';const who=closeUp.firstChild,pic=who.firstChild,talk=el('button','talk','panel');talk.hidden=true;
function say(f,then){/* nobody opens a game by himself (docs/city-ux, 1.1): only a button does. The second time: one short line, another each time */const S_=f.met&&f.again&&f.again();L=S_?[S_[(f.turn=(f.turn||0)+1)%S_.length]]:f.line;f.met=1;stopGuide();if(A.hud)A.hud.fold(false);talkX.hidden=false;talking=f;ti=0;after=then||null;A.lock(true);const p=A.player.position,q=f.g?f.g.position:f,k=FACE[f.id];A.turn(Math.atan2(q.x-p.x,q.z-p.z));
 if(k){pic.src='assets/faces/'+f.id+'.webp';who.className='who '+k;closeUp.className='on'}talk.classList.toggle('faced',!!k);line()}
/* pictures are fetched when the boy is near, so they are there at once */
const got={};function fetchFace(f){if(FACE[f.id]&&!got[f.id]){got[f.id]=new Image;got[f.id].src='assets/faces/'+f.id+'.webp'}}
/* a person with ask: the last line stays, with buttons. A talk that already has something to do after it (then) gets no buttons */
const asks=el('div','asks');asks.hidden=true;function showAsk(f){asks.innerHTML='';for(const [t,go] of f.ask){const b=document.createElement('button');b.textContent=t;b.className=go?'yes':'panel';b.onclick=()=>{A.SFX('tap');endTalk();A.lock(false);if(go)go()};asks.appendChild(b)}asks.hidden=false;talk.classList.add('asking')}
function endTalk(){talking=null;talkX.hidden=true;asks.hidden=true;talk.hidden=true;talk.classList.remove('asking');closeUp.className='';clearInterval(typing);typing=0}
function line(){const f=talking;if(typing){clearInterval(typing);typing=0;talk.querySelector('span').textContent=words;talk.classList.remove('typing');return}
 if(ti>=L.length&&f.ask&&!after){return}
 if(ti>=L.length){endTalk();A.lock(false);const t=after;after=null;if(t)t();return}
 words=L[ti++];talk.hidden=false;talk.innerHTML='<b>'+f.name+'</b><div class="tx"><em>'+words+'</em><span></span></div><i>'+(ti<L.length||after?'המשך ‹':f.ask?'':'סיום')+'</i>';talk.classList.add('typing');if(ti>=L.length&&f.ask&&!after)showAsk(f);
 who.classList.remove('nod');void who.offsetWidth;who.classList.add('nod');A.SFX('talk');let n=0;const out=talk.querySelector('span');typing=setInterval(()=>{n+=2;out.textContent=words.slice(0,n);if(n%16===0)A.SFX('talk');if(n>=words.length){clearInterval(typing);typing=0;talk.classList.remove('typing')}},38)}
talk.onclick=line;closeUp.onclick=()=>{if(talking)line()};
/* ---------- the clothes shop from the inside ---------- one room far outside the map; the front wall is open to the camera.
   build it once more with other colours and shelves for the carpentry and the animal house */
const RX=400,RZ=400,PAL_={wall:'#f3dfc2',low:'#2f8d86',floor:'#a8713f',rug:'#e08a45',gold:'#d9a94a'};
{const g=new T.Group;g.position.set(RX,0,RZ);scene.add(g);const W=7.6,D=6.4,HH=3.9;
 const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=H.aniso;return t};
 let sd=5;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const planks=cv(512,512,x=>{for(let r=0;r<8;r++){let px=-rnd()*200;while(px<512){const w=170+rnd()*130;x.fillStyle=['#b27a47','#a9713f','#bb8450','#a06a3a'][rnd()*4|0];x.fillRect(px,r*64,w,64);x.strokeStyle='#6d4524';x.lineWidth=3;x.strokeRect(px,r*64,w,64);x.globalAlpha=.16;for(let k=0;k<7;k++){x.fillStyle=k%2?'#5f3b1c':'#e2b27c';x.fillRect(px+4,r*64+5+rnd()*54,w-8,1+rnd()*2)}x.globalAlpha=1;px+=w}}});planks.repeat.set(2,3.3);
 const paper=cv(256,256,x=>{x.fillStyle=PAL_.wall;x.fillRect(0,0,256,256);x.fillStyle='#ecd2ad';for(let i=0;i<4;i++)x.fillRect(i*64,0,30,256);x.fillStyle='#dcb67f';for(let i=0;i<4;i++)for(let j=0;j<2;j++){const cx=i*64+47,cy=j*128+(i%2?96:32);x.beginPath();x.ellipse(cx-5,cy,4,10,.6,0,7);x.ellipse(cx+5,cy,4,10,-.6,0,7);x.fill()}});
 const std=(o)=>new T.MeshStandardMaterial(Object.assign({roughness:.9},o)),paperM=w=>{const t=paper.clone();t.repeat.set(w/2,1.6);t.needsUpdate=true;return std({map:t})};
 const wood=mat('#7a4d2b'),wood2=mat('#9a6638'),gold=mat(PAL_.gold,.5),low=mat(PAL_.low),cream=mat('#fbeeda');
 const M=(m,x,y,z,sx,sy,sz,geo=box)=>mesh(geo,m,g,x,y,z,sx,sy,sz,false);
 M(std({map:planks}),0,-.1,3,W+.4,.2,D+6);/* runs on toward the camera, so no black edge is seen */
 M(paperM(W),0,HH/2,-D/2-.1,W+.4,HH,.2);for(const s of [-1,1])M(paperM(D),s*(W/2+.1),HH/2,0,.2,HH,D);
 /* wainscot, rail, crown */
 M(low,0,.55,-D/2+.03,W,1.1,.08);M(gold,0,1.12,-D/2+.06,W,.07,.12);M(wood,0,HH-.1,-D/2+.08,W,.24,.2);M(wood,0,.08,-D/2+.08,W,.16,.12);
 for(const s of [-1,1]){M(low,s*(W/2-.03),.55,0,.08,1.1,D);M(gold,s*(W/2-.06),1.12,0,.12,.07,D);M(wood,s*(W/2-.08),HH-.1,0,.2,.24,D);M(wood,s*(W/2-.1),HH/2,D/2-.06,.24,HH,.24)}
 for(let i=-4;i<=4;i++)M(mat('#3aa79e'),i*.86,.56,-D/2+.08,.6,.72,.04);
 /* rug */
 {const t=cv(256,256,x=>{x.fillStyle='#fff0';x.clearRect(0,0,256,256);const c=(r,k)=>{x.fillStyle=k;x.beginPath();x.arc(128,128,r,0,7);x.fill()};c(126,'#c96f2f');c(116,'#f0c47c');c(108,'#2f8d86');c(78,'#f0c47c');c(72,'#e08a45');x.fillStyle='#f7dba6';for(let i=0;i<12;i++){x.save();x.translate(128,128);x.rotate(i*Math.PI/6);x.beginPath();x.ellipse(0,-93,6,11,0,0,7);x.fill();x.beginPath();x.ellipse(0,-40,9,24,0,0,7);x.fill();x.restore()}});const r=new T.Mesh(new T.PlaneGeometry(3.6,3.6),std({map:t,transparent:true}));r.rotation.x=-Math.PI/2;r.position.set(0,.012,.75);r.receiveShadow=true;g.add(r)}
 /* counter with rolls of cloth, scissors-gold bell */
 M(wood2,0,.5,-1.75,2.9,1,.7);M(wood,0,1.04,-1.75,3.15,.1,.88);for(let i=-1;i<=1;i++)M(low,i*.93,.5,-1.39,.76,.7,.04);M(gold,0,.95,-1.38,2.9,.05,.05);BOXES.push([RX-1.55,RZ-3.2,RX+1.55,RZ-1.3]);
 const CLOTH=['#e2574c','#f0a03c','#f3d36b','#58b48c','#3f8fc4','#8a63c9','#e58aae','#f2ead8'];
 [[-1.1,2],[-.86,4],[-.98,5]].forEach(([x,c],i)=>{const r=M(mat(CLOTH[c]),x,i===2?1.36:1.19,-1.72,.115,.62,.115,cyl);r.rotation.x=Math.PI/2;const e=M(cream,x,i===2?1.36:1.19,-1.72,.035,.66,.035,cyl);e.rotation.x=Math.PI/2});
 M(gold,1.05,1.14,-1.6,.09,.09,.09,sphere);M(wood,1.05,1.1,-1.6,.13,.03,.13,cyl);
 /* shelves behind the counter, full of folded cloth */
 for(const x of [-2.55,2.55]){M(wood,x,1.75,-2.95,1.75,3,.08);for(const s of [-1,1])M(wood,x+s*.87,1.75,-2.72,.08,3.1,.52);for(let r=0;r<4;r++){M(wood2,x,.62+r*.78,-2.72,1.75,.07,.52);for(let k=0;k<4;k++){const n=2+(rnd()*3|0);for(let j=0;j<n;j++)M(mat(CLOTH[(rnd()*8)|0]),x-.62+k*.41,.72+r*.78+j*.115,-2.68,.35,.1,.4)}}}
 /* sign on the back wall: a scarf, painted */
 {const t=cv(512,256,x=>{x.fillStyle='#8a5a30';x.fillRect(0,0,512,256);x.fillStyle='#fff4de';x.beginPath();x.roundRect(20,20,472,216,30);x.fill();x.lineWidth=9;x.strokeStyle='#d9a94a';x.stroke();x.fillStyle='#2f8d86';x.font='bold 74px Arial';x.textAlign='center';x.direction='rtl';x.fillText('סביון',256,112);x.strokeStyle='#e08a45';x.lineWidth=26;x.lineCap='round';x.beginPath();x.moveTo(90,185);x.bezierCurveTo(190,140,300,225,420,175);x.stroke();x.strokeStyle='#f0c47c';x.lineWidth=5;x.setLineDash([12,16]);x.stroke()});M(std({map:t}),0,2.75,-D/2+.07,2.1,1.05,.06)}
 /* mirror on the left, dress stand on the right */
 {const m=new T.Group;m.position.set(-2.95,0,.1);m.rotation.y=.95;g.add(m);const q=(mm,x,y,z,sx,sy,sz,geo=box)=>mesh(geo,mm,m,x,y,z,sx,sy,sz,false);const fr=q(gold,0,1.25,0,.62,1.02,.05,cyl);fr.geometry=new T.CylinderGeometry(1,1,1,40);fr.rotation.x=Math.PI/2;fr.scale.set(.62,.07,1.05);
  const sky=cv(64,128,x=>{const a=x.createLinearGradient(0,0,64,128);a.addColorStop(0,'#e9fbff');a.addColorStop(.45,'#a9d6e0');a.addColorStop(.5,'#d8f3f7');a.addColorStop(1,'#8fbfcb');x.fillStyle=a;x.fillRect(0,0,64,128)});const gl=new T.Mesh(new T.CircleGeometry(1,40),new T.MeshBasicMaterial({map:sky}));gl.scale.set(.54,.96,1);gl.position.set(0,1.25,.045);m.add(gl);for(const s of [-1,1]){const l=q(wood,s*.5,.45,-.12,.07,1,.07);l.rotation.z=s*.12}q(wood,0,.05,-.12,1.2,.08,.5);BUSHES.push([RX-2.95,RZ+.1,.55])}
 {const x=2.85,z=.2;M(wood,x,.04,z,.34,.08,.34,cyl);M(gold,x,.5,z,.035,1,.035,cyl);const b=new T.Mesh(new T.LatheGeometry([[0,0],[.2,0],[.23,.12],[.17,.34],[.25,.6],[.2,.74],[.07,.8],[.06,.9],[0,.9]].map(p=>new T.Vector2(...p)),24),cream);b.position.set(x,.95,z);g.add(b);const s=new T.Mesh(new T.TorusGeometry(.15,.065,10,24),mat('#8a63c9'));s.rotation.x=Math.PI/2+.12;s.position.set(x,1.74,z);g.add(s);const e=M(mat('#8a63c9'),x+.06,1.47,z+.22,.15,.5,.05);e.rotation.z=.1;M(gold,x,1.9,z,.06,.06,.06,sphere);BUSHES.push([RX+x,RZ+z,.45])}
 /* scarves on a rail in front, hanging lamps */
 for(const s of [-1,1]){const x=s*3.35;M(wood,x,.9,1.75,.06,1.8,.06);M(wood,x,.9,2.75,.06,1.8,.06);M(gold,x,1.8,2.25,.05,.05,1.15);for(let i=0;i<4;i++){M(mat(CLOTH[(i*3+(s>0?1:0))%8]),x,1.42,1.9+i*.24,.07,.76,.17)}BUSHES.push([RX+x+s*.2,RZ+2.25,.55])}
 for(const x of [-1.7,1.7]){M(wood,x,3.45,-.9,.03,.9,.03);const l=M(new T.MeshStandardMaterial({color:'#ffe2a0',emissive:'#ffbf52',emissiveIntensity:.9}),x,2.95,-.9,.19,.22,.19,sphere);M(gold,x,3.16,-.9,.14,.06,.14,cyl)}
 /* the mat of the way out */
 M(mat('#5b7d3c'),0,.014,2.85,1.5,.03,.6);
 WALK.push([RX-3.5,RZ-2.6,RX+3.5,RZ+2.95])}
/* ---------- in and out ---------- */
const fade=el('div','fade');function through(fn,done){busy=true;A.lock(true);fade.className='on';setTimeout(()=>{fn();setTimeout(()=>{fade.className='';A.lock(false);busy=false;if(done)done()},120)},300)}
function setInside(id){inside=id;document.body.classList.toggle('inroom',!!id);H.sky.visible=!id;scene.background.set(id?'#2a1c14':'#7fb3e6');scene.fog=id?null:H.cityFog}
function enter(d){A.SFX('door');through(()=>{setInside(d.id);A.put(RX,RZ+1.75,Math.PI);A.say('החנות של סביון התופרת')})}
function leave(){A.SFX('door');const d=DOORS.find(x=>x.id===inside);through(()=>{setInside(null);A.put(d.x,d.z+.9,0)})}
const DOORS=[{id:'clothes',x:8.8,z:-13.2,text:'הבוטיק נמצא בתפריט',open:1},{id:'animals',x:-8.8,z:-13.2,text:'בית החיות',soon:'בית החיות ייפתח בקרוב'},{id:'hall',x:0,z:-16,text:'העירייה',soon:'העירייה תיפתח בקרוב. בינתיים אלדור שמח לדבר כאן בחוץ'},{id:'carpentry',x:17.2,z:-10.4,text:'הנגרייה',soon:'הנגרייה תיפתח בקרוב, עם רהיטים לבית'}];
/* ---------- wishes: throw a coin into the fountain ---------- three free throws a day; the prize is only a little silver.
   No paid throws: silver for a chance at silver would be gambling. When real prizes exist, change it here */
const WISH={free:3,prizes:[[.70,5,12],[.22,15,25],[.07,35,50],[.01,100,100]]};
/* one day for every device of the same player: the date in Israel */const today=()=>new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Jerusalem'}),used=()=>{const w=A.save.wish;return w&&(w.day===today()||w.day===new Date().toDateString())?w.n:0},left=()=>WISH.free-used(),LEFT=n=>n<=0?'כל המשאלות להיום הושלמו':n===1?'נשארה משאלה אחת':'נשארו '+n+' משאלות';
let coin=null,wishT=-1,wFrom=new V,wTo=new V,won=0,rare=0;
{const g=new T.Group,m=new T.MeshStandardMaterial({color:'#f2c14e',metalness:.35,roughness:.32,emissive:'#a86a00',emissiveIntensity:.5});const b=new T.Mesh(new T.CylinderGeometry(.13,.13,.03,28),m);b.rotation.x=Math.PI/2;g.add(b);g.add(new T.Mesh(new T.TorusGeometry(.13,.017,8,28),m));
 const s=new T.Shape();for(let i=0;i<8;i++){const r=i%2?.03:.095,a=i*Math.PI/4;s[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}s.closePath();const st=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.044,bevelEnabled:false}),new T.MeshStandardMaterial({color:'#fff1b0',roughness:.4,emissive:'#c08a00',emissiveIntensity:.5}));st.position.z=-.022;g.add(st);g.visible=false;scene.add(g);coin=g}
function wish(){if(busy||wishT>=0||talking)return;if(left()<=0){A.say('המשאלות של היום נגמרו. חזרו מחר!');A.SFX('no');return}
 const old=A.save.wish,n=used();A.save.wish={day:today(),n:n+1};let r=Math.random(),i=0;while(i<3&&r>=WISH.prizes[i][0])r-=WISH.prizes[i++][0];const [,a,b]=WISH.prizes[i];won=a+Math.floor(Math.random()*(b-a+1));rare=i;A.save.silver+=won;/* saved at once, so closing the page loses nothing. Could not save: as if nothing was thrown */if(!A.writeSave()){A.save.silver-=won;A.save.wish=old;A.SFX('no');A.say('לא הצלחנו לשמור את המשאלה. נסו שוב.');return}
 busy=true;A.lock(true);const p=A.player.position,k=Math.atan2(p.x,p.z);A.turn(k+Math.PI);A.toss();wTo.set(Math.sin(k)*1.5,.62,Math.cos(k)*1.5);wishT=0;stage=0}
let stage=0;const wCol=()=>[A.FX.PAL.water,A.FX.PAL.ice,A.FX.PAL.moon,A.FX.PAL.gold][rare],sp=new V;
function stepWish(dt){if(wishT<0)return;wishT+=dt;const F=A.FX,P=F.PAL,t=wishT;
 /* in the palm of the right hand until it lets go; the place is read after the bones moved */if(stage===0&&t>.06){coin.visible=true;A.hand(coin.position);coin.position.y+=.05;coin.scale.setScalar(Math.min(1,(t-.06)*9)*.8);coin.rotation.set(1.2,0,0);if(t>.48){stage=1;wFrom.copy(coin.position);coin.scale.setScalar(1);A.SFX('toss')}}
 if(stage===1){const u=Math.min(1,(t-.48)/.66);coin.position.lerpVectors(wFrom,wTo,u);coin.position.y+=Math.sin(Math.PI*u)*.95;coin.rotation.x=t*13;coin.rotation.y=t*4;if(Math.random()<.7)F.spark(coin.position.x,coin.position.y,coin.position.z,P.gold,{v:[0,.2,0],s:.1,life:.45,star:1});
  if(u>=1){stage=2;coin.visible=false;A.SFX('splash');F.burst(sp.copy(wTo).setY(.7),[P.water,P.white],30,{pow:1.3,up:3.2,g:-9,s:.13,life:.7,r:.08});for(let i=0;i<3;i++)F.shot('wave',{at:wTo,size:1.7,col:P.water,life:.8,wait:i*.17,a:.8})}}
 if(stage===2&&t>1.5){stage=3;A.SFX('wish');const big=1+rare*.35;F.shot('seal',{at:new V(wTo.x,.64,wTo.z),size:1.5,col:wCol(),life:1.7,step:(m,u,U)=>{U.uP.value=Math.min(1,u*3);U.uA.value=1-u*u*u}});F.shot('pillar',{at:new V(wTo.x,1.9,wTo.z),col:wCol(),life:1.6,step:(m,u,U)=>{m.scale.set(.55*big,2.7,.55*big);U.uA.value=Math.min(1,u*5)*(1-u)}});for(let i=0;i<24+rare*16;i++){const a=Math.random()*6.28,q=Math.random()*.6;F.spark(wTo.x+Math.cos(a)*q,.7,wTo.z+Math.sin(a)*q,i%2?wCol():P.white,{v:[0,1+Math.random()*2.4,0],s:.13,life:.8+Math.random()*.8,star:i%2})}}
 if(t>1.55&&busy&&stage<5){busy=false;A.lock(false);stones()/* the hand is down: he may walk, the rest goes on */}
 if(stage===3&&t>2.05){stage=4;A.SFX('coin');const h=A.player.position.clone().setY(1.2);for(let i=0;i<14;i++)F.spark(wTo.x+(Math.random()-.5)*.5,2.2+Math.random()*.5,wTo.z+(Math.random()-.5)*.5,i%2?P.gold:wCol(),{s:.17,life:.55+i*.025,pull:h,star:1});
  A.card(['המזרקה מודה לכם','משאלה טובה!','משאלה נדירה!','משאלה נוצצת!'][rare],won,LEFT(left()));A.showWallet();if(left()===0)stars=2.4}
 if(stage===4&&t>2.4)wishT=-1}
/* three paws of stone beside the basin: one lights up for every wish of today. After the third, a paw of stars stands over the water for a moment */
let lit=-1,stars=0;const PAWS=[-.42,0,.42].map(a=>{const k=H.plaza.kit,c=(bg,fg)=>k.cv(128,128,x=>{x.fillStyle='#b98a3e';x.beginPath();x.arc(64,64,63,0,7);x.fill();x.fillStyle=bg;x.beginPath();x.arc(64,64,53,0,7);x.fill();k.paw(x,64,64,.3,fg)}),m=new T.Mesh(new T.CircleGeometry(.3,32),new T.MeshStandardMaterial({map:c('#d9c7a4','#9a8463'),transparent:true,roughness:.7,polygonOffset:true,polygonOffsetFactor:-6}));m.rotation.x=-Math.PI/2;m.position.set(Math.sin(a)*3.35,.004,Math.cos(a)*3.35);m.receiveShadow=true;scene.add(m);m.userData.on=c('#1f9c93','#fff3c4');m.userData.off=m.material.map;return m});
function stones(){const n=Math.min(3,used());if(n===lit)return;PAWS.forEach((m,i)=>{const on=i<n;m.material.map=on?m.userData.on:m.userData.off;m.material.emissive.set(on?'#2bb5a8':'#000');m.material.emissiveIntensity=on?.35:0;if(on&&lit>=0&&i>=lit)A.FX.burst(sp.copy(m.position).setY(.1),[A.FX.PAL.gold,A.FX.PAL.white],14,{pow:.7,up:1.6,g:-3,s:.11,life:.6})});lit=n}
function starPaw(dt){if(stars<=0)return;stars-=dt;if(stars<.5)return;const a=Math.atan2(A.player.position.x,A.player.position.z),c=Math.cos(a),q=Math.sin(a);for(const [x,y,s] of [[0,-.2,.34],[-.17,-.08,.26],[.17,-.08,.26],[-.46,.2,.24],[-.17,.44,.26],[.17,.44,.26],[.46,.2,.24]])if(Math.random()<.35)A.FX.spark(x*c+q*.9+(Math.random()-.5)*.07,2.1+y,-x*q+c*.9+(Math.random()-.5)*.07,Math.random()<.5?A.FX.PAL.gold:A.FX.PAL.white,{s,life:.45,star:1})}
/* ---------- the way to the games ---------- paws of light run ahead along the path, until he is there or a minute and a half passed. hall(then): a short fade and he stands in the square, his animal beside him */
const WAY=[[-3.5,4.6],[-4.1,1],[-4.5,-4.4],[-9.6,-7.6],[-13.2,-8.9],[-15.8,-11],[-16,-15],[-16,-25],[-15.8,-35],[-14,-44],[-14,-50]],HALL=[-14,-46.2],near=()=>Math.hypot(A.player.position.x-HALL[0],A.player.position.z-HALL[1])<9.5,WP=[];for(let i=1;i<WAY.length;i++){const [a,b]=WAY[i-1],[c,d]=WAY[i],n=Math.ceil(Math.hypot(c-a,d-b)/.8);for(let k=0;k<n;k++)WP.push([a+(c-a)*k/n,b+(d-b)*k/n])}
let gT=0,gK=0,gN=0;function guide(){gT=90;gK=0;A.say('עקבו אחרי האורות עד היכל המשחקים')}function stopGuide(){gT=0}
function stepGuide(dt){if(gT<=0)return;gT-=dt;if(near()){gT=0;return}gK-=dt;if(gK>0)return;gK=.09;const p=A.player.position;let b=0,bd=1e9;WP.forEach(([x,z],i)=>{const d=Math.hypot(x-p.x,z-p.z);if(d<bd){bd=d;b=i}});gN=(gN+1)%12;const w=WP[Math.min(WP.length-1,b+1+gN)];A.FX.spark(w[0]+(gN%2?.14:-.14),.22,w[1],gN%3?A.FX.PAL.gold:A.FX.PAL.white,{v:[0,.25,0],s:.26,life:.75,star:1})}
const free_=()=>!!A&&!busy&&!talking&&!H.playing();
function hall(then){if(!free_())return;stopGuide();if(H.overview())H.map();if(near()&&!inside){then();return}A.SFX('door');through(()=>{if(inside)setInside(null);A.put(HALL[0],HALL[1],Math.PI)},()=>{if(free_())then()})}
function home(){if(!free_())return;stopGuide();A.SFX('door');through(()=>A.put(H.plaza.START[0],H.plaza.START[1],Math.PI))}
/* the sign of the way back is seen only by whoever stands in the square and looks at it */const BACK=H.label('לכיכר המרכזית',-14.8,3.3,-37.3,null,'#b8572a');BACK.visible=false;
/* ---------- the map ---------- where the games are, where he is, and a way out. The trophy stays on the screen also when its place is outside the picture */
function shop(){if(!free_())return;stopGuide();if(H.overview())H.map();H.boutique()}
const mapui=el('div','mapui');
mapui.innerHTML='<div class="me">אתם כאן</div><button class="hall"><img src="assets/art/trophy.webp" alt="">היכל המשחקים <b aria-hidden="true"></b></button>'+
 '<div class="mapTools"><button class="walk">מסלול להיכל</button><button class="square">לכיכר</button><button class="bk">סגירה</button></div>';
const mq=s=>mapui.querySelector(s),mv=new V,mc=new T.PerspectiveCamera;
const marker=mq('.me'),hallPin=mq('.hall'),arrow=hallPin.querySelector('b'),walk=mq('.walk');
function leaveMap(){if(!H.overview())return false;A.SFX('tap');H.map();return true}
mq('.bk').onclick=leaveMap;
mq('.square').onclick=()=>{if(!free_()||!leaveMap())return;stopGuide();if(inside)setInside(null);home()};
mq('.hall').onclick=()=>{if(H.overview()){A.SFX('tap');A.hud.hall()}};
walk.onclick=()=>{
 if(!free_()||!leaveMap())return;
 if(gT>0){stopGuide();A.say('ההכוונה הופסקה');return}
 if(near()){A.say('כבר הגעתם להיכל המשחקים');return}
 guide();
};
let snapshot=null;
function stepMap(){
 BACK.visible=!H.overview()&&A.camera.position.z<-43&&!H.playing();
 const on=H.overview()&&!H.playing()&&!!A.hud;
 if(on!==mapui.classList.contains('on')){
  mapui.classList.toggle('on',on);document.body.classList.toggle('cityMap',on);
  ctx.hidden=on||!act;snapshot=null;
 }
 if(!on)return;
 const w=innerWidth,h=innerHeight,{x,z}=A.player.position,{fov,aspect}=A.camera;
 const guiding=gT>0,here=near();
 if(snapshot&&snapshot.w===w&&snapshot.h===h&&snapshot.fov===fov&&snapshot.aspect===aspect&&
    snapshot.x===x&&snapshot.z===z&&snapshot.guiding===guiding&&snapshot.here===here)return;
 snapshot={w,h,x,z,fov,aspect,guiding,here};
 const map=A.mapCam;
 mc.fov=fov;mc.aspect=aspect;mc.position.set(...map[0]);mc.lookAt(...map[1]);
 mc.updateProjectionMatrix();mc.updateMatrixWorld(true);
 const at=(x,z)=>{mv.set(x,1,z).project(mc);return [(mv.x*.5+.5)*w,(.5-mv.y*.5)*h]};
 const g=at(HALL[0],HALL[1]-6),p=at(x,z);
 const X=Math.max(106,Math.min(w-106,g[0])),Y=Math.max(h<480?58:122,Math.min(h-144,g[1]));
 hallPin.style.left=Math.round(X)+'px';hallPin.style.top=Math.round(Y)+'px';
 const off=Math.hypot(X-g[0],Y-g[1])>24;
 arrow.textContent=off?(Math.abs(g[1]-Y)>=Math.abs(g[0]-X)?(g[1]<Y?'↑':'↓'):(g[0]<X?'←':'→')):'';
 const mx=Math.max(50,Math.min(w-50,p[0]));
 let y=Math.max(48,Math.min(h-107,p[1]));
 if(Math.abs(y-Y)<52&&Math.abs(mx-X)<151)y=Y+52<h-96?Y+52:Y-52;
 marker.style.left=Math.round(mx)+'px';marker.style.top=Math.round(y)+'px';
 walk.hidden=here||!!inside;
 walk.textContent=guiding?'הפסקת הכוונה':'מסלול להיכל';
}
/* what the gate of the games court (court.js) and the lines of the games window open */
const GO={market:()=>H.race.menu(),forest:()=>H.forest.menu(),court:()=>A.hud.hall()},GATE=H.plaza.STATIONS;
/* the games window of the menu (hud.js): every game opens from anywhere in the city; a new game is one more line here */
const REC=id=>{const g=KBOARD.GAMES.find(g=>g.id===id),t=g&&KBOARD.DATA.best(A.save,g);return t?'השיא שלכם: '+g.val(t):''},from=go=>()=>{if(busy||talking||H.playing())return;if(H.overview())H.map();go()};
const GAMES=[{id:'market',name:'דרך השוק',line:'רצים, קופצים ואוספים מטבעות',go:from(GO.market),best:()=>REC('market')},{id:'forest',name:'מרוץ היער',line:'מול שלוש חיות של המחשב',friends:from(()=>KLANES_.friends(()=>A.hud.hall())),go:from(GO.forest),best:()=>REC('lanes')},{id:'memory',name:'זיכרון הלהקה',get line(){return !window.KFAMILY?'מוצאים זוגות, לבד או ביחד':KMODES()?'מצבי זיכרון נוספים':'מוצאים זוגות, מול החיה שלכם'},go:from(()=>H.memory.menu()),best:()=>REC('memory')}].map(g=>({...g,img:'assets/art/game_'+g.id+'.webp'}));
/* the score board in the games court (board.js): it shows the best runs and opens the full list */
const BOARD=KBOARD.stand(K);const openBoard=()=>H.race.board();
/* the upgrades have a place of their own on the other side of the gate (Ben, 1.1.2027): station.js */const STATION=KSTATION(K,BOARD.kit);const openStation=()=>H.race.train();
/* ---------- the action button ---------- shows the one thing that can be done here */
const ctx=el('button','ctx');ctx.hidden=true;let act=null,shown='';
function around(){if(busy||talking||H.playing()||H.overview())return null;const p=A.player.position;
 if(inside){const s=FOLK.find(f=>f.id==='helper');if(Math.hypot(p.x-RX,p.z-RZ+1.2)<1.75)return ['👑 למדוד אצל '+s.short,()=>H.boutique()];return ['🚪 לצאת לכיכר',leave]}
 let best=null,bd=9;/* of two who stand together: the one the boy looks at */for(const f of FOLK)if(f.g&&f.d<2.5){const q=f.g.position,k=f.d+.6*Math.abs(ang(A.player.rotation.y,Math.atan2(q.x-p.x,q.z-p.z)));if(k<bd){bd=k;best=['💬 לדבר עם '+f.short,()=>say(f)]}}{const dx=BOARD.x-p.x,dz=BOARD.z-p.z,d=Math.hypot(dx,dz);if(d<2.7&&d+.6*Math.abs(ang(A.player.rotation.y,Math.atan2(dx,dz)))<bd){bd=d+.6*Math.abs(ang(A.player.rotation.y,Math.atan2(dx,dz)));best=['🏆 לוח השיאים',openBoard]}}{const dx=STATION.x-p.x,dz=STATION.z-p.z,d=Math.hypot(dx,dz),k=d+.6*Math.abs(ang(A.player.rotation.y,Math.atan2(dx,dz)));if(d<2.7&&k<bd){bd=k;best=['⬆ לשדרוגים',openStation]}}for(const g of GATE){const dx=g.x-p.x,dz=g.z-p.z,d=Math.hypot(dx,dz),k=(d<.9?0:d-.9)+.6*(d<.9?0:Math.abs(ang(A.player.rotation.y,Math.atan2(dx,dz))));if(d<(g.reach||2.9)&&k<bd){bd=k;best=[g.text,GO[g.id]]}}if(best)return best;
 for(const d of DOORS)if(Math.hypot(p.x-d.x,p.z-d.z)<1.9)return d.open?[d.text,()=>A.say('הבוטיק נמצא בתפריט, ליד התיק שלי'),1]:['🔒 '+d.text+' · בקרוב',()=>{A.say(d.soon);A.SFX('tap')},1];
 if(Math.hypot(p.x,p.z)<3.7){const n=left();return n>0?['✨ לבקש משאלה בחינם · '+(n===1?'נותרה 1':'נותרו '+n),wish]:['✓ כל המשאלות להיום הושלמו',()=>{},1]}
 if(Math.hypot(p.x+14,p.z+38.2)<2.4)return ['⛲ לכיכר המרכזית',home];
 return null}
/* a finger on the person himself works too */
const _a=new T.Vector3,_b=new T.Vector3;
function tapFolk(ray){if(busy||talking||H.playing()||H.overview())return false;let hit=null,bd=.55*.55;for(const f of FOLK){if(!f.g||!f.g.visible)continue;_a.copy(f.g.position).setY(.25);_b.copy(_a).setY(1.6);const d=ray.distanceSqToSegment(_a,_b);if(d<bd){bd=d;hit=f}}
 /* the board wins over a person who stands further away behind it */const bd_=Math.hypot(A.player.position.x-BOARD.x,A.player.position.z-BOARD.z);if(!hit||hit.d>bd_){if(BOARD.touched(ray)){if(Math.hypot(A.player.position.x-BOARD.x,A.player.position.z-BOARD.z)>8){A.say('התקרבו אל לוח השיאים')}else{A.SFX('tap');openBoard()}return true}if(STATION.touched(ray)){if(Math.hypot(A.player.position.x-STATION.x,A.player.position.z-STATION.z)>8)A.say('התקרבו אל פסל השדרוגים');else{A.SFX('tap');openStation()}return true}}
 if(!hit)for(const g of GATE){const c=Math.cos(g.turn),q=Math.sin(g.turn);_a.set(g.x,0,g.z);let on=!!g.touched&&g.touched(ray);if(!g.touched)for(const x of [-1.5,-.75,0,.75,1.5]){_a.set(g.x+x*c,x?.2:2.6,g.z-x*q);_b.set(g.x+x*c,2.9,g.z-x*q);if(ray.distanceSqToSegment(_a,_b)<.2)on=true}if(on){if(Math.hypot(A.player.position.x-g.x,A.player.position.z-g.z)>(g.far||7))guide();else{A.SFX('tap');GO[g.id]()}return true}}
 if(!hit&&!inside&&ray.distanceSqToSegment(_a.set(0,.3,0),_b.set(0,2.2,0))<1.9){const d=Math.hypot(A.player.position.x,A.player.position.z);if(d<3.9){A.SFX('tap');wish()}else if(d<16)A.say('התקרבו אל המזרקה כדי לבקש משאלה');else return false;return true}
 if(!hit)return false;if(hit.id==='helper'){A.SFX('tap');H.boutique();return true}if(hit.d>7){A.say('התקרבו אל '+hit.short);return true}A.SFX('tap');say(hit);return true}
ctx.onclick=()=>{const a=act;if(a){A.SFX('tap');a[1]()}};
function stepButton(){act=around();const t=act?act[0]:'';if(t!==shown){shown=t;ctx.hidden=!act;ctx.textContent=t;ctx.classList.toggle('dim',!!(act&&act[2]))}}
return {preload:loadFolk,ready(api){A=api;A.hud=window.KHUD(A,{map:H.map,yard:()=>{if(!busy&&!talking)H.yard()},hall,shop,games:GAMES});stones()},
 tick(dt){STATION.step(dt,A.player.position,!!talking||busy||H.playing()||!!inside);stepFolk(dt);H.plaza.step(dt,A.player.position);BOARD.step(dt,A.player.position,!!talking||busy||H.playing()||!!inside);H.garden.step(dt);stepWish(dt);starPaw(dt);stepGuide(dt);stepButton();stepMap()},canHome:free_,tap:tapFolk,keepPos:()=>!inside&&!busy&&!H.playing(),camR:x=>x>300?1.22:1,
 reset(){if(!A)return;stopGuide();stars=0;if(A.hud)A.hud.close();endTalk();after=null;busy=false;wishT=-1;coin.visible=false;A.cam(null);A.lock(false);if(inside)setInside(null)},
 test:{FOLK,guide,hall,home,WAY,enter:()=>enter(DOORS[0]),leave,wish,left,get inside(){return inside},get act(){return shown},get busy(){return busy},get wishing(){return wishT>=0}}};
};
