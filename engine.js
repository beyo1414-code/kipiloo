(()=>{
'use strict';
const A=window.KASSETS||'../shared/assets/';/* CLAUDE: shared models live in labs/shared/assets */
const T=THREE, $=id=>document.getElementById(id), viewport=$('viewport');
const scene=new T.Scene(); scene.background=new T.Color('#a5ccd2'); scene.fog=new T.FogExp2('#a5ccd2',.018);
let renderer; try { renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'}); } catch(e) { $('loadtext').textContent='הדפדפן הזה אינו מאפשר תלת־ממד (WebGL). פתחו את הקישור ב-Chrome או Safari עם תמיכה ב-WebGL.'; $('progress').style.width='100%'; $('loading').classList.add('unsupported'); const img=document.createElement('img');img.src='assets/model-preview.webp';img.alt='הילד והזאב רצים בעיר החיות';img.className='fallback-model';$('loadtext').before(img); return; }
/* CLAUDE perf */const MOBILE=matchMedia('(pointer:coarse)').matches;let DPR=Math.min(devicePixelRatio,MOBILE?2:1.75);/* 29.12: 1.5 on phones (was 2): a third fewer pixels, hardly seen on a small screen */renderer.setPixelRatio(DPR); renderer.setSize(innerWidth,innerHeight); renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;/* CLAUDE city: linear tone keeps the characters' colours rich (ACES greyed them); ?look=0 shows the old look */const OLDLOOK=/[?&]look=0/.test(location.search);if(!OLDLOOK){renderer.toneMapping=T.LinearToneMapping;renderer.toneMappingExposure=.84}
viewport.appendChild(renderer.domElement);
const camera=new T.PerspectiveCamera(39,innerWidth/innerHeight,.05,200);
const hemi=new T.HemisphereLight(0xc9e9ff,0xc2ae77,2.25);scene.add(hemi);
const sun=new T.DirectionalLight(0xffe0a9,3.1);sun.position.set(6,10,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.1,far:40});sun.shadow.normalBias=.025;scene.add(sun);
const fill=new T.DirectionalLight(0xb5e5f6,.65);fill.position.set(-5,3,-5);scene.add(fill);
let seed=7341;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
const mat=(c,r=.92)=>new T.MeshStandardMaterial({color:c,roughness:r});
const moss=mat('#8caa65'),stone=mat('#a1a89b'),trim=mat('#d6c6a5'),wood=mat('#7d5a3b'),leaf=[mat('#416f58'),mat('#6a9565'),mat('#8caf6c'),mat('#bad08a')];
const add=(geo,m,x,y,z,p=scene,cast=true)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);p.add(o);o.castShadow=cast;o.receiveShadow=true;return o;};
function texture(kind){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');if(kind==='grass'){g.fillStyle='#8fa66a';g.fillRect(0,0,512,512);for(let i=0;i<5000;i++){const x=rand()*512,y=rand()*512;g.fillStyle=['#9bb374','#79985f','#b1c481','#87a064'][Math.floor(rand()*4)];g.globalAlpha=.26;g.fillRect(x,y,1+rand()*6,1+rand()*5);}g.globalAlpha=1;}else{g.fillStyle='#a29b82';g.fillRect(0,0,512,512);const rows=7,cols=7,h=512/rows,w=512/cols;for(let j=-1;j<=rows;j++)for(let i=-1;i<=cols;i++){const x=i*w+(j%2)*w/2,y=j*h;g.fillStyle=['#c9c2ac','#d3c7a8','#b9b5a1','#c4bda5','#d9d0b6'][Math.floor(rand()*5)];g.beginPath();g.roundRect(x+2,y+2,w-4,h-4,9+rand()*8);g.fill();}}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;}

/* CLAUDE: the world (scenery, buildings, where you may walk) comes from the world file loaded before the engine, e.g. world-city.js */
const K={T,$,scene,renderer,camera,add,mat,rand,texture,OLDLOOK,trim,wood,leaf,stone,moss,vivid,player:null};
const FX=K.FX=KFX({T,scene,camera}),SFX=n=>window.KSOUND&&KSOUND.play(n);/* CLAUDE: effects kit (fx.js) and sounds (sound.js) */let lock=false,camOver=null;/* a world may hold the player (shop, talk) and take the camera */
const W=window.KWORLD(K);const {BUSHES,BOXES}=W;let closedT=0;
/* CLAUDE-BEGIN save: progress kept on this device (silver, bag, wins, where the boy stood). ?fresh starts over */
const SAVE_KEY='kivora.save.'+W.id+(window.KPLAYER?'.'+window.KPLAYER:'')/* the family version: a save for each player, cloud.js */;let save={v:1,silver:0,gold:0,bag:{},names:{},kills:0,pos:null};
try{if(!window.KFAMILY&&/[?&]fresh/.test(location.search))localStorage.removeItem(SAVE_KEY);const o=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');if(o&&o.v===1)save=Object.assign(save,o)}catch(e){}
/* trying the game out (W.test, set by the place; off with ?dev, so the tests run as usual). money: the purse always shows this much and buying takes nothing; the real purse is kept aside, still grows with what is won, and is what is written to the device. start: where the boy stands every time */
const TRY=W.test&&!/[?&]dev/.test(location.search)?W.test:null,REAL={},KEPT={};
if(TRY&&TRY.money)for(const k of ['silver','gold']){REAL[k]=KEPT[k]=save[k];Object.defineProperty(save,k,{enumerable:true,get:()=>TRY.money,set:v=>{if(v>TRY.money)REAL[k]+=v-TRY.money}})}
if(TRY&&TRY.start)W.start=TRY.start;
function writeSave(){if(window.KFROZEN)return true;/* a newer save has come from the server and the page is about to start again: do not write the old one over it (cloud.js) */if(window.KPLAYER&&window.KCLOUD&&!KCLOUD.mayWrite())return false;try{localStorage.setItem(SAVE_KEY,JSON.stringify(Object.assign({},save,REAL)));Object.assign(KEPT,REAL);return true}catch(e){Object.assign(REAL,KEPT);return false}}
const COIN=n=>'<img class="coin" src="'+A+'ui/'+n+'.webp" alt="">';
function showWallet(){if(API.hud)API.hud.dot();$('wallet').innerHTML=COIN('silver')+'<b>'+save.silver+'</b>'+(save.gold?COIN('gold')+'<b>'+save.gold+'</b>':'')}
/* CLAUDE-END save */

// Batch repeated static meshes to reduce draw calls on mobile.
scene.updateMatrixWorld(true);
const batches=new Map();scene.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!Array.isArray(o.material)){const k=o.geometry.uuid+'|'+o.material.uuid+'|'+o.castShadow; if(!batches.has(k))batches.set(k,[]);batches.get(k).push(o);}});
for(const items of batches.values()){if(items.length<3)continue;const first=items[0],inst=new T.InstancedMesh(first.geometry,first.material,items.length);inst.castShadow=first.castShadow;inst.receiveShadow=true;for(let i=0;i<items.length;i++){inst.setMatrixAt(i,items[i].matrixWorld);items[i].removeFromParent();}inst.instanceMatrix.needsUpdate=true;inst.computeBoundingSphere();scene.add(inst);}
const player=new T.Group();scene.add(player);K.player=player;const modelRoot=new T.Group();player.add(modelRoot);
const targetRing=new T.Mesh(new T.RingGeometry(.19,.25,32),new T.MeshBasicMaterial({color:'#f7d78a',transparent:true,opacity:.85,depthWrite:false,side:T.DoubleSide}));targetRing.rotation.x=-Math.PI/2;targetRing.position.y=.003;targetRing.visible=false;scene.add(targetRing);
const keys=new Set(),joy={x:0,y:0},velocity=new T.Vector3(),desired=new T.Vector3(),lookAt=new T.Vector3(0,1,0);
let slowT=0,snapCam=true,ready=false,mixer,actions={},active=null,manual=null,oneShot=false,run=false,waypoint=null,camAngle=.28,camDistance=5.2,camHeight=2.7,camMode=0,night=false,ambientTime=0;
const labels={Idle_9:'עמידה',Walking:'הליכה',Running:'ריצה',Regular_Jump:'קפיצה',Wave_for_Help_4:'נפנוף',Walking_Woman:'הליכה נוספת'};
function setStatus(s){$('state').textContent=s}
function play(name,once=false){if(!actions[name]||active===name)return;const prev=active&&actions[active],a=actions[name];a.reset();a.enabled=true;a.setEffectiveTimeScale(1);a.setEffectiveWeight(1);a.setLoop(once?T.LoopOnce:T.LoopRepeat,once?1:Infinity);a.clampWhenFinished=once;a.play();const loco=n=>n==='Walking'||n==='Running';if(prev&&loco(name)&&loco(active))a.time=(prev.time/prev.getClip().duration%1)*a.getClip().duration;if(prev)prev.crossFadeTo(a,loco(name)&&loco(active)?.24:.18,false);active=name;oneShot=once;setStatus(labels[name]||name);}
function selectManual(name){if(!ready)return;waypoint=null;targetRing.visible=false;manual=name;velocity.set(0,0,0);oneShot=false;active=null; for(const a of Object.values(actions))a.stop();play(name,name==='Regular_Jump'||name==='Wave_for_Help_4');document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('active',b.dataset.clip===name));player.rotation.y=camAngle;}
function free(){manual=null;document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('active',b.id==='free'));}
function special(name){if(!ready||oneShot)return;free();play(name,true);}
/* CLAUDE: models are compressed (meshopt + webp, ~1.7MB for both instead of 25MB) */
/* CLAUDE city: Meshy maps carry some metal that turns dark with no sky reflection; drop it, lift the colours a little and add saturation */
/* the player's body: the boy, in his own clothes (Ben, 29.12). The teen, the hats and the scarf left together with the wardrobe system */
/* 31.12 (Ben): the player chooses who he is and who walks with him. A new body = one more line here; clips keep these names: Idle_9, Walking, Running, Regular_Jump, Wave_for_Help_4 */
const HEROES=[{id:'kid3',name:'הילד',file:'kid3.glb',scale:1,y:.018},{id:'girl',name:'הילדה',file:'girl.glb',tall:1.4},{id:'pilot',name:'הטייס',file:'pilot.glb',tall:1.4}];
const MATES=(W.race&&W.race.pets||[]).filter(p=>p.file&&!p.rival),MATE0={id:'wolf2',name:'הזאב',file:'wolf2.glb',scale:1.4,calm:1};if(!MATES.length)MATES.push(MATE0);
const heroOf=id=>HEROES.find(h=>h.id===id)||HEROES[0],mateOf=id=>MATES.find(m=>m.id===id)||MATES[0];/* 31.12 (Ben): the two old boys and the old wolf left the game. A save that still holds them gets the boy and the wolf of today, and the records of the old wolf stay, as the wolf's */
if(W.race){if(save.hero&&!HEROES.some(h=>h.id===save.hero))save.hero='kid3';for(const k of ['mate','racePet'])if(save[k]&&!MATES.some(m=>m.id===save[k]))save[k]='wolf2';/* also the adventurer, the fox, the leopard and the rabbit, who left on 31.12 */for(const k of ['pair2','boy3','oldMouth'])delete save[k];
 for(const k of ['race','forest','lanes','memory']){const r=save[k];if(!r)continue;for(const t of r.top||[])if(t.pet==='wolf')t.pet='wolf2';const P=r.pets;if(P&&P.wolf){const a=P.wolf,b=P.wolf2,low=k==='forest'||k==='lanes';if(!b||(low?a.t<b.t:a.s>b.s))P.wolf2=a;delete P.wolf}}}
/* for the tests: ?dev&mate=wolf2 starts with that animal */{const q=new URLSearchParams(location.search);if(q.has('dev')&&q.get('mate')&&W.race){save.mate=q.get('mate');save.racePet=save.mate}}if(W.race&&window.KOWN){KOWN.migrate(save,HEROES,MATES);if(KOWN.on()&&save.own&&!save.own.includes(save.racePet))save.racePet=save.mate}let hero=heroOf(save.hero),mate=mateOf(save.mate),changing=false;
function vivid(root,lift,sat){root.traverse(o=>{if(!o.isMesh||!o.material)return;const m=o.material,far=!!o.geometry.attributes._far,dark=/^wolf2$/.test(m.name),leak=!far&&/^(wolf2|kid3)$/.test(m.name);m.metalness=0;m.metalnessMap=null;m.roughness=Math.max(m.roughness,.75);m.emissive=new T.Color(1,1,1);m.emissiveMap=m.map;m.emissiveIntensity=lift;
 /* the picture of a Meshy model has hundreds of small patches; from far away the light ones leak into the dark hair and clothes. far: every point also keeps its own clean colour (rig/common/far.py), read when one pixel covers several dots of the picture. dark: the wolf's navy hair is lifted a little and gets a soft light on its edge */
 m.onBeforeCompile=sh=>{if(far){sh.vertexShader='attribute vec4 _far;varying vec3 vFar;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFar=_far.rgb*_far.rgb;');sh.fragmentShader='varying vec3 vFar;\n'+sh.fragmentShader}
  let F=sh.fragmentShader.replace('#include <map_fragment>','vec4 kC=texture2D(map,vMapUv'+(leak?',-1.7':far?',-.6':'')+');'+(far?'{vec2 kS=vec2(textureSize(map,0)),kx=dFdx(vMapUv)*kS,ky=dFdy(vMapUv)*kS;kC.rgb=mix(kC.rgb,vFar,smoothstep(FAR0,FAR1,.5*log2(max(min(dot(kx,kx),dot(ky,ky)),1e-6))));}':'')+(dark?'{float kd=1.-smoothstep(.0,.16,dot(kC.rgb,vec3(.299,.587,.114)));kC.rgb+=vec3(.012,.02,.045)*kd;}':'')+'\ndiffuseColor*=kC;{float L=dot(diffuseColor.rgb,vec3(.299,.587,.114));diffuseColor.rgb=max(mix(vec3(L),diffuseColor.rgb,'+sat.toFixed(2)+'),0.);}').replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=kC.rgb;').replace('FAR0','.9').replace('FAR1','2.1');
  if(dark)F=F.replace('#include <opaque_fragment>','{float kr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);outgoingLight+=vec3(.24,.34,.52)*kr*(.35+.65*clamp(normal.y+.4,0.,1.));}\n#include <opaque_fragment>');sh.fragmentShader=F};
 m.customProgramCacheKey=()=>'vivid'+sat+leak+far+dark;m.needsUpdate=true})}
const gltfLoader=()=>{const l=new KGLTF.GLTFLoader();if(KGLTF.MeshoptDecoder)l.setMeshoptDecoder(KGLTF.MeshoptDecoder);return l};
/* feet on the ground, whatever the model's own middle is */
function stand(root,box){box.updateMatrixWorld(true);const b=new T.Box3().setFromObject(root,true);return b}
const DPR0=DPR;let avgR=1/60,fineT=0,keepT=0,upT=99,calmT=10,tryD=null;const pixels=v=>{DPR=v;renderer.setPixelRatio(v);renderer.setSize(innerWidth,innerHeight)};
let face3=null;const PLAIN=/[?&]plainface/.test(location.search);
function dressHero(g,h){face3=null;for(const c of [...modelRoot.children])modelRoot.remove(c);if(mixer)mixer.stopAllAction();for(const k in actions)delete actions[k];
 modelRoot.add(g.scene);g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false; if(o.material){o.material.envMapIntensity=.6; o.material.normalScale?.set(.85,.85);}}});vivid(g.scene,.3,1.3);if(h.id==='kid3'&&window.Kid3Polish&&!PLAIN)face3=window.Kid3Polish(g.scene);
 modelRoot.scale.setScalar(1);modelRoot.position.y=0;if(h.tall){const turn=player.rotation.y,py=player.position.y;player.rotation.y=0;player.position.y=0;let b=stand(g.scene,player);modelRoot.scale.setScalar(h.tall/(b.max.y-b.min.y));b=stand(g.scene,player);modelRoot.position.y=-b.min.y;player.rotation.y=turn;player.position.y=py}else{modelRoot.scale.setScalar(h.scale);modelRoot.position.y=h.y}/* the boy: 1.84 m with the ears, 1.76 to the hair */
 mixer=new T.AnimationMixer(g.scene);g.animations.forEach(c=>actions[c.name]=mixer.clipAction(c));mixer.addEventListener('finished',e=>{if(e.action!==actions[active])return;oneShot=false;if(manual){manual='Idle_9';play('Idle_9');document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('active',b.dataset.clip==='Idle_9'));}else play('Idle_9');});
 boySprings=makeSprings(g.scene,g.animations,[{test:/^tail_/,stiff:170,fall:.62,damp:11,grav:.6,max:.38,leaf:.2,wag:.16,wagHz:.55},{test:/^ear_/,stiff:420,damp:17,grav:0,max:.22,leaf:.15},/* the girl's ponytail and side locks */{test:/^hair_/,stiff:210,fall:.72,damp:10,grav:.4,max:.3,leaf:.09},{test:/^lock_/,stiff:260,damp:12,grav:.2,max:.22,leaf:.04}]);
 {const find=re=>{let r=null;g.scene.traverse(o=>{if(!r&&o.isBone&&re.test(o.name))r=o});return r};ARMS=['Left','Right'].map(n=>({right:n==='Right',hand:find(new RegExp(n+'Hand$')),fore:find(new RegExp(n+'ForeArm$')),arm:find(new RegExp(n+'Arm$'))})).filter(a=>a.hand)}
 active=null;oneShot=false;play('Idle_9');window.__kivora={springs:()=>[boySprings,wolfSprings],clips:g.animations.map(c=>({name:c.name,duration:c.duration})),player,model:g.scene,actions,renderer,camera}}
gltfLoader().load(A+hero.file,g=>{dressHero(g,hero);loaded()},e=>{if(e.total)$('progress').style.width=Math.max(10,e.loaded/e.total*100)+'%';},e=>{console.error(e);$('loadtext').textContent='טעינת הדמות נכשלה. רעננו את העמוד.';});
window.addEventListener('keydown',e=>{
 const target=e.target;
 if(window.KTUT?.open||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.isComposing||
    target.isContentEditable||target.closest?.('input,textarea,select,[role="textbox"]'))return;
 if(lock||document.body.classList.contains('menu')||W.overview||
    (e.code==='Space'&&target.closest?.('button,[role="button"]')))return;
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight'].includes(e.code))e.preventDefault();keys.add(e.code);if(e.code==='KeyE'&&!e.repeat)special('Wave_for_Help_4');});
window.addEventListener('keyup',e=>keys.delete(e.code));
const j=$('joystick'),knob=j.querySelector('.knob');let jid=null;
let boost=false;
let moved=false;
function readJoy(e){
 const x=e.clientX-drag.x,y=e.clientY-drag.y,d=Math.hypot(x,y);
 if(d>12)moved=true;
 const m=d>12?Math.min(1,(d-12)/64)/d:0;
 joy.x=x*m;joy.y=y*m;boost=d>(boost?54:64);/* no run button: a small push walks, a full push runs. Keyboard runs, Shift walks */
 j.classList.toggle('boost',boost);
 const q=Math.min(1,43/Math.max(1,d));
 knob.style.transform='translate('+x*q+'px,'+y*q+'px)';
}
function clearJoy(e){
 if(e&&e.pointerId!==jid)return;
 jid=null;drag=null;joy.x=joy.y=0;boost=moved=false;j.hidden=true;
 j.classList.toggle('boost',false);knob.style.transform='';
}
// Invalidate the complete gesture on app switch, even if no pointerup arrives.
function forgetInput(){keys.clear();touches.clear();pinch0=0;clearJoy()}
window.addEventListener('blur',forgetInput);
document.addEventListener('visibilitychange',()=>{if(document.hidden)forgetInput()});
// Safari can smart-zoom on repeated taps, especially over a disabled attack button.
// Handle touch actions on press before suppressing synthesized clicks. Keep keyboard clicks.
for(const id of ['reset','wave']){
 const b=$(id);
 b.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch'&&!b.disabled){e.preventDefault();b.onclick()}
 });
 b.addEventListener('click',e=>{
  if(e.pointerType==='touch'||e.sourceCapabilities?.firesTouchEvents)e.stopImmediatePropagation();
 },true);
}
for(const name of ['touchstart','touchmove','touchend','gesturestart','gesturechange','dblclick']){
 window.addEventListener(name,e=>{if(e.cancelable)e.preventDefault()},{capture:true,passive:false});
}
/* CLAUDE: the lines above stop the phone from zooming, and with it they also stop its own 'click' after a finger tap.
   So every button and window (action button, talk, menu, coins...) gets its click from here when the finger lifts.
   Mouse and keyboard go the usual way; the two top buttons have their own press above. Windows with a long text scroll by hand. */
{let t=null,at=-1e9,glide=0;const own='#reset,#wave',click=n=>{const b=n.closest('button');if(b&&b.disabled)return;at=performance.now();n.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}))};
 addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||!e.target.closest||e.target===renderer.domElement||e.target.closest(own))return;const n=e.target;
  let sc=n;while(sc&&sc!==document.body&&!(sc.scrollHeight>sc.clientHeight+2&&/auto|scroll/.test(getComputedStyle(sc).overflowY)))sc=sc.parentElement;/* a shelf that goes sideways is moved by hand too, with a little run after the finger left (Ben could not drag the boutique's shelf, 1.1) */let sx=n;while(sx&&sx!==document.body&&!(sx.scrollWidth>sx.clientWidth+2&&/auto|scroll/.test(getComputedStyle(sx).overflowX)))sx=sx.parentElement;if(sx===document.body)sx=null;cancelAnimationFrame(glide);if(sx)sx.style.scrollSnapType='none';t={sx,left:sx?sx.scrollLeft:0,v:0,px:e.clientX,pt:performance.now(),way:'',id:e.pointerId,n,x:e.clientX,y:e.clientY,sc:sc===document.body?null:sc,top:sc?sc.scrollTop:0,ok:true}});
 addEventListener('pointermove',e=>{if(!t||e.pointerId!==t.id)return;if(Math.hypot(e.clientX-t.x,e.clientY-t.y)>14)t.ok=false;if(!t.ok&&!t.way)t.way=t.sx&&(!t.sc||Math.abs(e.clientX-t.x)>Math.abs(e.clientY-t.y))?'x':'y';if(t.way==='x'){t.sx.scrollLeft=t.left+t.x-e.clientX;const now=performance.now(),d=now-t.pt;if(d>8){t.v=t.v*.4+.6*(t.px-e.clientX)/d;t.px=e.clientX;t.pt=now}}else if(t.sc&&!t.ok)t.sc.scrollTop=t.top+t.y-e.clientY});
 addEventListener('pointerup',e=>{if(!t||e.pointerId!==t.id)return;const k=t;t=null;if(k.way==='x'&&performance.now()-k.pt<90){let v=k.v,at=performance.now();const go=n=>{const d=Math.min(40,n-at);at=n;k.sx.scrollLeft+=v*d;v*=Math.exp(-d/260);if(Math.abs(v)>.03&&k.sx.isConnected)glide=requestAnimationFrame(go)};glide=requestAnimationFrame(go)}if(k.ok&&k.n.isConnected)click(k.n)});
 const cancelTap=()=>{t=null;cancelAnimationFrame(glide)};
 addEventListener('pointercancel',e=>{if(t&&t.id===e.pointerId)cancelTap()});
 addEventListener('blur',cancelTap);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelTap()});
 addEventListener('click',e=>{if(e.isTrusted&&performance.now()-at<700){e.stopImmediatePropagation();e.preventDefault()}},true)}
const cvs=renderer.domElement;let drag=null;const ray=new T.Raycaster(), plane=new T.Plane(new T.Vector3(0,1,0),0);
let yawGoal=0,baseYaw=0,steering=false,returning=false;
/* CLAUDE-BEGIN move: the old game's feel. Fixed camera angle, the stick moves where you push, the boy turns at once. */
const MOVE={walk:2.8,run:5.6,turn:13,accel:11,stop:14,arena:14.2,wolfRun:7.4};
let gazeK=0,viewK=0,moveSpeed=0,face=Math.PI,faceGoal=Math.PI,lean=0,lastFace=Math.PI,camZoom=1;
const wolfVel=new T.Vector3(),camLook=new T.Vector3(0,1,0);
const dampAngle=(a,b,k,dt)=>a+wrap(b-a)*(1-Math.exp(-k*dt));
const ROCKS=[...BUSHES];
function collide(p,r,m=0){/* m: extra metres kept from the edge of the paving (the wolf is long) */
 // Most rocks are far away. Reject those before computing the exact distance.
 for(const [x,z,R] of ROCKS){
  const dx=p.x-x,dz=p.z-z,limit=R+r;
  if(Math.abs(dx)>=limit||Math.abs(dz)>=limit)continue;
  const d=Math.hypot(dx,dz);
  if(d<limit&&d>1e-4){p.x=x+dx/d*limit;p.z=z+dz/d*limit}
 }
 let boxed=false;for(const [a,b,c,e] of BOXES){if(p.x>a-r&&p.x<c+r&&p.z>b-r&&p.z<e+r){boxed=true;const l=p.x-(a-r),R=c+r-p.x,u=p.z-(b-r),D=e+r-p.z,m=Math.min(l,R,u,D);if(m===l)p.x=a-r;else if(m===R)p.x=c+r;else if(m===u)p.z=b-r;else p.z=e+r}}
 /* CLAUDE city: stay inside the walkable areas */
 let best=null,bd=1e9;for(const [a,b,c,e] of W.WALK){const x=Math.min(Math.max(p.x,a),c),z=Math.min(Math.max(p.z,b),e),d=(x-p.x)**2+(z-p.z)**2;if(d<bd){bd=d;best=[x,z]}if(!d)break}
 if(bd)for(const [a,b,R] of W.ROUND||[]){const dx=p.x-a,dz=p.z-b,l=Math.hypot(dx,dz);if(l<=R){bd=0;best=[p.x,p.z];break}const d=(l-R)**2;if(d<bd){bd=d;best=[a+dx/l*R,b+dz/l*R]}}/* CLAUDE: round walking areas */
 if(bd&&W.walk){/* CLAUDE: the paving of the town (ground.js) */if(W.walk(p.x,p.z)<=-m){bd=0;best=[p.x,p.z]}else{const q=W.back(p.x,p.z,m);if(q){const d=(q[0]-p.x)**2+(q[1]-p.z)**2;if(d<bd){bd=d;best=q}}}}
 if((bd>1e-6||boxed)&&p===player.position&&performance.now()>closedT)/* also a shut gate (a box across the road) says why */for(const [x,z,t] of W.CLOSED)if(Math.hypot(p.x-x,p.z-z)<3.2){say(t);notice=2.2;closedT=performance.now()+2500;break}
 p.x=best[0];p.z=best[1];
}
/* two fingers on the screen zoom the camera in and out (the mouse wheel on a computer) */
const touches=new Map();let pinch0=0,zoom0=1;
function setZoom(z){camZoom=T.MathUtils.clamp(z,.62,1.45)}
renderer.domElement.addEventListener('wheel',e=>{if(!lock&&!W.overview&&!over&&!document.body.classList.contains('menu'))setZoom(camZoom*(e.deltaY>0?1.08:.93))},{passive:true});
/* CLAUDE-END move (setup) */
/* CLAUDE-BEGIN springs: ears and tail follow the body with a soft delay (secondary motion).
   Each bone's tip is a small weight on a spring in the world: when the body moves, turns or stops, the tip lags and swings. */
let boySprings=null,wolfSprings=null;
function makeSprings(root,clips,specs){
 const animated=new Set();for(const c of clips)for(const t of c.tracks)animated.add(t.name.split('.')[0]);
 const list=[];root.updateMatrixWorld(true);
 root.traverse(b=>{
  if(!b.isBone)return;const sp=specs.find(x=>x.test.test(b.name));if(!sp)return;
  const child=b.children.find(c=>c.isBone);
  const tip=child?child.position.clone():sp.leaf?new T.Vector3(0,sp.leaf,0):null;if(!tip||tip.length()<1e-4)return;
  let depth=0;for(let a=b.parent;a&&a.isBone&&sp.test.test(a.name);a=a.parent)depth++;
  list.push({b,sp,tip,depth,k:sp.stiff*Math.pow(sp.fall||1,depth),q0:b.quaternion.clone(),anim:animated.has(b.name),p:new T.Vector3(),v:new T.Vector3(),on:false});
 });
 let clock=0;const side=new T.Vector3(),h=new T.Vector3(),t=new T.Vector3(),d0=new T.Vector3(),d1=new T.Vector3(),q=new T.Quaternion(),wq=new T.Quaternion(),pq=new T.Quaternion(),acc=new T.Vector3();
 return {list,reset(){for(const s of list)s.on=false},step(dt){
  const n=Math.max(1,Math.ceil(dt/(1/60))),h_=dt/n;clock+=dt;
  for(const s of list){
   const b=s.b,sp=s.sp;
   if(!s.anim)b.quaternion.copy(s.q0);
   b.updateMatrixWorld(true);
   b.getWorldPosition(h);t.copy(s.tip).applyMatrix4(b.matrixWorld);
   const len=t.distanceTo(h);
   if(sp.wag){side.setFromMatrixColumn(b.matrixWorld,0).normalize();t.addScaledVector(side,Math.sin(clock*sp.wagHz*6.283-s.depth*.9)*sp.wag*len*(s.depth+1)/3)}
   if(!s.on||s.p.distanceTo(t)>1.5){s.p.copy(t);s.v.set(0,0,0);s.on=true}
   for(let i=0;i<n;i++){
    acc.subVectors(t,s.p).multiplyScalar(s.k);acc.y-=sp.grav;
    s.v.addScaledVector(acc,h_).multiplyScalar(Math.exp(-sp.damp*h_));s.p.addScaledVector(s.v,h_);
    d1.subVectors(s.p,h).setLength(len);s.p.copy(h).add(d1);
   }
   d0.subVectors(t,h).normalize();d1.subVectors(s.p,h).normalize();
   const ang=d0.angleTo(d1);if(ang<1e-4)continue;
   if(ang>sp.max){d1.lerp(d0,1-sp.max/ang).normalize();s.p.copy(h).addScaledVector(d1,len)}
   q.setFromUnitVectors(d0,d1);b.getWorldQuaternion(wq);b.parent.getWorldQuaternion(pq);
   b.quaternion.copy(pq.invert().multiply(q.multiply(wq)));b.updateMatrixWorld(true);
  }
 }};
}
/* CLAUDE-END springs */
let ARMS=null;/* the boy's hands: a coin thrown into the fountain leaves from them */
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
/* throwing a coin from below with the right hand (docs/city-ux, 1.1): laid over whatever clip plays, on the bones of any body. Where the upper arm and the forearm point at each moment: [time, weight, arm (side, up, front), forearm] in the boy's own directions; between two rows it goes smoothly */
let armT=-1;const TOSS=[[0,0,[.25,-1,0],[.1,-.8,.5]],[.2,1,[.28,-1,.1],[-.1,.12,1]],[.34,1,[.3,-.95,-.4],[.05,-.65,.7]],[.48,1,[.2,-.75,.62],[0,.35,1]],[.68,1,[.15,-.35,.9],[0,.85,.75]],[.95,.8,[.2,-.8,.5],[0,.2,1]],[1.3,0,[.25,-1,0],[.1,-.8,.5]]],_ta=new T.Vector3,_tb=new T.Vector3,_td=new T.Vector3,_tq=new T.Quaternion,_tw=new T.Quaternion,_tp=new T.Quaternion;
function aim(bone,end,x,y,z,w){player.updateMatrixWorld(true);bone.getWorldPosition(_ta);end.getWorldPosition(_tb);const s=Math.sin(player.rotation.y),c=Math.cos(player.rotation.y);_td.set(-x*c+z*s,y,x*s+z*c).normalize();_tb.sub(_ta).normalize();_tq.setFromUnitVectors(_tb,_td);bone.getWorldQuaternion(_tw);bone.parent.getWorldQuaternion(_tp).invert();_tw.premultiply(_tq).premultiply(_tp);bone.quaternion.slerp(_tw,w)}
function tossArm(dt){armT+=dt;const a=ARMS&&ARMS.find(a=>a.right);if(!a||!a.arm||!a.fore||armT>=1.3){armT=-1;return}let i=0;while(armT>TOSS[i+1][0])i++;const [p,q]=[TOSS[i],TOSS[i+1]],u=(armT-p[0])/(q[0]-p[0]),e=u*u*(3-2*u),m=(k,j)=>p[k][j]+(q[k][j]-p[k][j])*e,w=p[1]+(q[1]-p[1])*e;aim(a.arm,a.fore,m(2,0),m(2,1),m(2,2),w);aim(a.fore,a.hand,m(3,0),m(3,1),m(3,2),w)}
/* a tap on the world: a person starts to talk (town.js) */
function tapWorld(x,y){if(lock)return;if(window.KCROWD&&KCROWD.tap(x,y))return;if(!W.tap)return;ray.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),camera);W.tap(ray.ray)}
cvs.addEventListener('pointerdown',e=>{
 if(lock||W.overview||document.body.classList.contains('menu'))return;
 touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(touches.size>2){forgetInput();return}
 if(touches.size===2){const [a,b]=[...touches.values()];pinch0=Math.hypot(a.x-b.x,a.y-b.y);zoom0=camZoom;if(jid!==null){const id=jid;moved=true;clearJoy({pointerId:id})}return}
 if(!ready||jid!==null||e.button!==0)return;
 jid=e.pointerId;drag={x:e.clientX,y:e.clientY};moved=false;
 cvs.setPointerCapture(jid);
 j.style.left=drag.x+'px';j.style.top=drag.y+'px';j.hidden=false;
});
cvs.addEventListener('pointermove',e=>{
 if(touches.has(e.pointerId))touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(touches.size===2&&pinch0){const [a,b]=[...touches.values()];setZoom(zoom0*pinch0/Math.max(20,Math.hypot(a.x-b.x,a.y-b.y)));return}
 if(e.pointerId===jid)readJoy(e)});
for(const name of ['pointerup','pointercancel','lostpointercapture'])cvs.addEventListener(name,e=>{touches.delete(e.pointerId);if(touches.size<2)pinch0=0});
cvs.addEventListener('pointerup',e=>{
 if(e.pointerId!==jid)return;
 const tap=!moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<=12;
 clearJoy(e);
 if(tap)tapWorld(e.clientX,e.clientY);
});
for(const name of ['lostpointercapture','pointercancel'])cvs.addEventListener(name,clearJoy);
/* CLAUDE fix: the phone's address bar can resize the page while a finger is on the stick; that no longer stops the boy */
let pendingResize=0,screenW=innerWidth,screenH=innerHeight;
window.addEventListener('resize',()=>{
 if(pendingResize)return;
 pendingResize=requestAnimationFrame(()=>{
  pendingResize=0;
  if(screenW===innerWidth&&screenH===innerHeight)return;
  screenW=innerWidth;screenH=innerHeight;
  camera.aspect=screenW/Math.max(1,screenH);camera.updateProjectionMatrix();
  renderer.setSize(screenW,screenH);
  if(over&&halt)over(0);
 });
});
const showFPS=/[?&]fps/.test(location.search);const clock=new T.Clock();let fpsTime=0,fpsFrames=0;
let count=0,wm,wa={},current='',notice=0;
const V=T.Vector3,wolf=new T.Group,skin=new T.Group;
scene.add(wolf);wolf.add(skin);
/* CLAUDE: what a world may use after loading (people, shop, wishes) */
let over=null,halt=false;/* halt: the pause (pause.js): the game's clock is not called, its last picture stays *//* a mini game may take the drawing over (runner.js): the city then stands still and costs nothing */
const API={hud:null,change,heroes:HEROES,mates:MATES,get hero(){return hero},get mate(){return mate},pause(v){halt=!!v},takeover(f){over=f||null;if(!f)halt=false;if(!f)snapCam=true},FX,SFX,COIN,player,wolf,modelRoot,camera,scene,get save(){return save},writeSave,showWallet,say,vivid,loader:gltfLoader,assets:A,get moving(){return moveSpeed>.3},/* crowd.js: is another game drawing now, is he waving */get away(){return !!over},get locked(){return lock},get W(){return W},get waving(){return active==='Wave_for_Help_4'},wave(){special('Wave_for_Help_4')},
 play:(n,once)=>play(n,once),get mapCam(){return W.mapCam},card(title,silver,more){const L=$('loot');L.innerHTML='<b>'+title+'</b><div>'+COIN('silver')+' '+silver+' כסף</div>'+(more?'<small style="display:block;margin-top:3px;font:14px Arial;color:#bff0e8">'+more+'</small>':'');L.classList.remove('on');void L.offsetWidth;L.classList.add('on')},wave:()=>special('Wave_for_Help_4'),toss:()=>{if(oneShot){oneShot=false;play('Idle_9')}armT=0},hand(v){const a=ARMS&&ARMS.find(a=>a.right);if(a)a.hand.getWorldPosition(v);else v.copy(player.position).setY(1);return v},hands(v){if(ARMS&&ARMS[0])ARMS[0].hand.getWorldPosition(v);else v.copy(player.position).setY(1.3);return v},
 lock(on){lock=on;document.body.classList.toggle('held',on);if(on)forgetInput()},cam(f){camOver=f;if(!f)snapCam=true},turn(a){face=faceGoal=a},
 put(x,z,a,wx=-1.1,wz=.35){clearJoy();player.position.set(x,0,z);wolf.position.set(x+wx,0,z+wz);wolfVel.set(0,0,0);velocity.set(0,0,0);moveSpeed=0;face=faceGoal=lastFace=a;camLook.set(x,1,z);snapCam=true;if(boySprings)boySprings.reset();if(wolfSprings)wolfSprings.reset()}};
function loaded(){if(++count===3+(W.init?1:0)){ready=true;resetGame();if(save.pos&&!(TRY&&TRY.start)){player.position.set(save.pos[0],0,save.pos[1]);collide(player.position,.32);wolf.position.set(player.position.x-1.15,0,player.position.z+.48);camLook.set(player.position.x,1,player.position.z);snapCam=true}showWallet();addEventListener('pagehide',keepPos);setInterval(keepPos,3000);if(/[?&]dev/.test(location.search))window.__k={get face(){return face3},W,renderer,camera,player,wolf,camLook,get save(){return save},keepPos};if(window.KPAUSE)KPAUSE.ready(API);if(W.ready)W.ready(API);if(window.KCROWD)KCROWD.ready(API);if(window.KSTAT)KSTAT.ready(API);if(W.overview)W.setOverview(true);warmUp();$('loading').classList.add('hidden')}}
function keepPos(){if(!ready||W.keepPos&&!W.keepPos())return;save.pos=[+player.position.x.toFixed(2),+player.position.z.toFixed(2)];writeSave()}
/* everything is drawn once, tiny and off screen, while the loading screen is still up: all shaders are built and every texture and shape is sent to the graphics card now, not in the middle of a walk (that was the stutter on phones) */
function warmUp(){const hid=[],cull=[];scene.traverse(o=>{if(!o.visible){hid.push(o);o.visible=true}if(o.frustumCulled){cull.push(o);o.frustumCulled=false}});
 try{renderer.compile(scene,camera);const rt=new T.WebGLRenderTarget(8,8);renderer.setRenderTarget(rt);renderer.render(scene,camera);renderer.setRenderTarget(null);rt.dispose()}catch(e){}
 hid.forEach(o=>o.visible=false);cull.forEach(o=>o.frustumCulled=true)}
function wolfClip(n,once=false){
 if(n===current&&!once)return;let a=wa[n];a.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).setLoop(once?T.LoopOnce:T.LoopRepeat,once?1:Infinity);a.clampWhenFinished=once;a.play();if(current&&current!==n)wa[current].crossFadeTo(a,.12,false);current=n;
}
let mateY=.53,still=0;
function dressMate(g,m){for(const c of [...skin.children])skin.remove(c);if(wm)wm.stopAllAction();wa={};current='';
 skin.add(g.scene);skin.scale.setScalar(m.scale);skin.position.y=0;
 g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false}});vivid(g.scene,.2,1.3);
 if(window.KGEAR)g.scene.userData.board=1,KGEAR.dress(T,g.scene,m.id,KGEAR.of(save,m.id)).catch(()=>{});
 wm=new T.AnimationMixer(g.scene);for(let c of g.animations)wa[c.name]=wm.clipAction(c);
 wolfClip('wolf_idle');{wm.update(0);const turn=wolf.rotation.y;wolf.rotation.y=0;skin.position.y=wolf.position.y-stand(g.scene,wolf).min.y;wolf.rotation.y=turn}
 mateY=skin.position.y;
 wolfSprings=makeSprings(g.scene,g.animations,[{test:/tail/i,stiff:150,fall:.7,damp:10,grav:m.calm?.3:.8,max:m.calm?.22:.5,wag:.2,wagHz:.8}].concat(m.calm?[]:[{test:/^ear/i,stiff:280,damp:14,grav:0,max:.4}]))}
gltfLoader().load(A+mate.file,g=>{dressMate(g,mate);loaded()},null,()=>{$('loadtext').textContent='טעינת החיה נכשלה. רעננו את העמוד.'});
/* the change while playing: the new body is loaded first, the old one stays until it is here; without a network or room in the save, nothing changes */
function change(kind,id,then,first){const L=kind==='hero'?HEROES:MATES,x=L.find(q=>q.id===id);/* a player's child is his for good, and an animal must be his (own.js) */if(!x||changing||!ready||!first&&window.KOWN&&KOWN.on()&&(kind==='hero'||!KOWN.has(save,id))){then&&then(false);return}if(x===(kind==='hero'?hero:mate)){then&&then(true);return}changing=true;
 gltfLoader().load(A+x.file,g=>{changing=false;const o=kind==='hero'?modelRoot:skin,gone=[...o.children];if(kind==='hero'){dressHero(g,x);hero=x;dispatchEvent(new CustomEvent('kip-hero',{detail:x.id}))}else{dressMate(g,x);mate=x;if(W.race)W.race.pet=x}save[kind]=x.id;writeSave();
  for(const r of gone)r.traverse(m=>{if(!m.isMesh)return;m.geometry.dispose();for(const t of [m.material.map,m.material.normalMap,m.material.roughnessMap])if(t)t.dispose();m.material.dispose()});then&&then(true)},null,e=>{changing=false;console.warn(e);say('לא הצלחנו להחליף. נסו שוב');then&&then(false)})}
const texCanvas=document.createElement('canvas');texCanvas.width=texCanvas.height=128;
const ctx=texCanvas.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64);
for(let [p,c] of [[0,'#ffffff'],[.17,'#cffcffdd'],[.47,'#38eaff77'],[1,'#009dff00']])grad.addColorStop(p,c);
ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
const haloMap=new T.CanvasTexture(texCanvas);
function resetGame(){
 if(W.reset)W.reset();clearJoy();
 player.position.set(W.start[0],0,W.start[1]);player.rotation.y=wolf.rotation.y=Math.PI;
 velocity.set(0,0,0);moveSpeed=0;wolfVel.set(0,0,0);face=faceGoal=lastFace=Math.PI;lean=0;waypoint=null;targetRing.visible=false;wolf.position.set(W.start[0]+1.05,0,W.start[1]+.3);
 oneShot=false;play('Idle_9');wolfClip('wolf_idle');say(W.welcome);notice=3;camLook.set(W.start[0],1,W.start[1]);snapCam=true
}
/* CLAUDE: three quick taps on the KIVORA sign show frames per second */
{let n=0,t0=0;document.querySelector('header').style.pointerEvents='auto';document.querySelector('header').addEventListener('pointerdown',()=>{const t=performance.now();n=t-t0<500?n+1:1;t0=t;if(n>=3&&/[?&](dev|fps)/.test(location.search)){const f=$('fps');f.style.cssText=f.style.display==='block'?'':'display:block;position:fixed;top:70px;right:14px;z-index:9;background:#0008;padding:4px 8px;border-radius:8px';n=0}})}
function say(t){$('notice').textContent=t;notice=3}
$('reset').onclick=()=>ready&&(!W.canHome||W.canHome())&&resetGame();$('wave').onclick=()=>special('Wave_for_Help_4');
if($('snd')&&window.KSOUND){const b=$('snd'),f=()=>b.textContent=KSOUND.on?'🔊':'🔇';f();b.onclick=()=>{KSOUND.toggle();f()}}

/* CLAUDE-BEGIN fountain: the wishing fountain (Meshy, reduced from 3M to 21K triangles) at the north of the plaza.
   Its central crystal is cut out in code so it can float and turn; the crystals glow and the water sparkles */
const FOUNTAIN={x:W.fountain[0],z:W.fountain[1],scale:2.4,lift:.64*2.4,radius:2.25};
ROCKS.push([FOUNTAIN.x,FOUNTAIN.z,FOUNTAIN.radius]);
const fountain=new T.Group;fountain.position.set(FOUNTAIN.x,0,FOUNTAIN.z);scene.add(fountain);
let fCrystal=null,fCrystalY=0;const fSparks=[],fRipples=[],fDrops=[];
function cyanMask(img){const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const x=c.getContext('2d');x.drawImage(img,0,0);
 const d=x.getImageData(0,0,c.width,c.height),p=d.data,e=new Uint8ClampedArray(p.length);
 for(let i=0;i<p.length;i+=4){const r=p[i],g=p[i+1],b=p[i+2];const m=Math.max(0,Math.min(1,(Math.min(g,b)-r-70)/50));e[i]=p[i]*m;e[i+1]=p[i+1]*m;e[i+2]=p[i+2]*m;e[i+3]=255}
 const c2=document.createElement('canvas');c2.width=c.width;c2.height=c.height;c2.getContext('2d').putImageData(new ImageData(e,c.width,c.height),0,0);
 const t=new T.CanvasTexture(c2);t.flipY=false;t.colorSpace=T.SRGBColorSpace;return {tex:t,data:p,w:c.width,h:c.height}}
gltfLoader().load(A+'fountain.glb',g=>{
 const root=g.scene;root.scale.setScalar(FOUNTAIN.scale);root.position.y=FOUNTAIN.lift;fountain.add(root);
 let mesh=null;root.traverse(o=>{if(o.isMesh)mesh=o});
 const mat=mesh.material,mask=cyanMask(mat.map.image);mat.emissive=new T.Color('#ffffff');mat.emissiveMap=mask.tex;mat.emissiveIntensity=.55;
 /* cut the central crystal out: every triangle inside the crystal's ellipsoid (measured from its cyan triangles) */
 const geo=mesh.geometry,pos=geo.attributes.position,uv=geo.attributes.uv,idx=geo.index.array,keep=[],cut=[];
 const cyan=(u,v)=>{const px=Math.min(mask.w-1,Math.max(0,(u%1)*mask.w|0)),py=Math.min(mask.h-1,Math.max(0,(v%1)*mask.h|0)),i=(py*mask.w+px)*4,p=mask.data;return Math.min(p[i+1],p[i+2])-p[i]>20};
 for(let i=0;i<idx.length;i+=3){let x=0,y=0,z=0,u=0,v=0;for(let k=0;k<3;k++){const j=idx[i+k];x+=pos.getX(j);y+=pos.getY(j);z+=pos.getZ(j);u+=uv.getX(j);v+=uv.getY(j)}x/=3;y/=3;z/=3;
  /* CLAUDE fix: the ellipsoid alone also took pieces of the stone arch that passes by the crystal (they turned with it) and missed the crystal's back. Now: bluish triangles (crystal, by texture colour; stone is never bluish) near the ellipsoid, below the arch's top gem */
  u/=3;v/=3;const d2=((x-.04)/.114)**2+((y-.311)/.252)**2+((z+.113)/.11)**2,inOval=d2<1.6&&y<.56&&cyan(u,v);(inOval?cut:keep).push(idx[i],idx[i+1],idx[i+2])}
 if(cut.length>60){
  geo.setIndex(keep);const cg=new T.BufferGeometry();for(const k in geo.attributes)cg.setAttribute(k,geo.attributes[k]);cg.setIndex(cut);
  cg.computeBoundingBox();const ctr=new V;cg.boundingBox.getCenter(ctr);cg.translate(-ctr.x,-ctr.y,-ctr.z);
  const cm=mat.clone();cm.emissiveIntensity=1.1;fCrystal=new T.Mesh(cg,cm);fCrystal.position.copy(ctr);fCrystalY=ctr.y;mesh.parent.add(fCrystal);
 }
 /* CLAUDE fountain-alive: cut the water and the falling streams out of the model and give them motion */
 {const keep2=[],water=[],streams=[],sp={L:[0,0,0],R:[0,0,0]},nA=new V,nB=new V,nC=new V,col=(u,v)=>{const px=Math.min(mask.w-1,Math.max(0,(u%1)*mask.w|0)),py=Math.min(mask.h-1,Math.max(0,(v%1)*mask.h|0)),i=(py*mask.w+px)*4,p=mask.data;return [p[i],p[i+1],p[i+2]]};
  const ix=geo.index.array;
  for(let i=0;i<ix.length;i+=3){const a=ix[i],b=ix[i+1],c=ix[i+2];
   nA.fromBufferAttribute(pos,a);nB.fromBufferAttribute(pos,b);nC.fromBufferAttribute(pos,c);
   const cx=(nA.x+nB.x+nC.x)/3,cy=(nA.y+nB.y+nC.y)/3,cz=(nA.z+nB.z+nC.z)/3;
   const ny=new V().subVectors(nB,nA).cross(new V().subVectors(nC,nA)).normalize().y;
   const [r,g,bl]=col((uv.getX(a)+uv.getX(b)+uv.getX(c))/3,(uv.getY(a)+uv.getY(b)+uv.getY(c))/3);
   const teal=g>r+30&&bl>r+30,white=g>=r+5&&bl>=r+5&&r>140;
   if(teal&&ny>.85&&Math.hypot(cx,cz)<.92&&cy<.25)water.push(a,b,c);
   else if(white&&Math.abs(ny)<.7&&Math.abs(cx)>.42&&Math.abs(cx)<.8&&cy>-.41&&cy<.2&&Math.abs(cz)<.25){streams.push(a,b,c);const s=cx<0?sp.L:sp.R;s[0]+=cx;s[1]+=cz;s[2]++}
   else keep2.push(a,b,c)}
  geo.setIndex(keep2);
  const part=(list,m)=>{const gg=new T.BufferGeometry();for(const k in geo.attributes)gg.setAttribute(k,geo.attributes[k]);gg.setIndex(list);const o=new T.Mesh(gg,m);o.receiveShadow=true;mesh.parent.add(o);return o};
  const fU={uTime:{value:0}};fountain.userData.u=fU;
  const shade=(m,kind)=>{m.onBeforeCompile=sh=>{sh.uniforms.uTime=fU.uTime;
   sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vPos;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPos=position;');
   const body=kind==='water'
    ?`vec2 wq=vMapUv+vec2(sin(vPos.x*40.+uTime*1.9)+sin(vPos.z*33.-uTime*1.4),cos(vPos.z*37.+uTime*1.6)+cos(vPos.x*29.-uTime*2.1))*.0011;
      diffuseColor*=texture2D(map,wq);
      float c1=sin(vPos.x*38.+uTime*1.3+sin(vPos.z*23.+uTime))*sin(vPos.z*35.-uTime*1.1+sin(vPos.x*21.-uTime*.8));
      diffuseColor.rgb+=vec3(.35,.55,.55)*smoothstep(.55,.95,abs(c1))*.32;`
    :`diffuseColor*=texture2D(map,vMapUv);
      float s=fract(vPos.y*16.+uTime*2.6+sin(vPos.x*90.)*.3);
      diffuseColor.rgb+=vec3(.55,.68,.7)*(smoothstep(.62,1.,s)*.75+.12);`;
   sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uTime;\nvarying vec3 vPos;').replace('#include <map_fragment>',body)};m.customProgramCacheKey=()=>'kfount-'+kind};
  if(water.length){const wm=mat.clone();wm.roughness=.12;wm.metalness=.05;shade(wm,'water');part(water,wm)}
  if(streams.length){const smt=mat.clone();smt.roughness=.2;smt.emissiveIntensity=.35;shade(smt,'stream');part(streams,smt)}
  /* splashes where each stream hits the basin: ripples and jumping drops */
  const ringGeo=new T.RingGeometry(.8,1,36);
  for(const k of ['L','R']){const s=sp[k];if(!s[2])continue;const x=s[0]/s[2],z=s[1]/s[2],y=-.395;
   for(let i=0;i<3;i++){const m=new T.Mesh(ringGeo,new T.MeshBasicMaterial({color:0xe9ffff,transparent:true,depthWrite:false,side:T.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.set(x,y+.004,z);m.userData={ph:i/3};mesh.parent.add(m);fRipples.push(m)}
   for(let i=0;i<7;i++){const d=new T.Sprite(new T.SpriteMaterial({map:haloMap,color:0xeaffff,transparent:true,depthWrite:false}));d.userData={x,z,y,ph:Math.random(),a:Math.random()*6.28,sp:.03+Math.random()*.05,h:.05+Math.random()*.07};mesh.parent.add(d);fDrops.push(d)}}
 }
 root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
 const glowLight=new T.PointLight(0x5ff3ff,2.2,6);glowLight.position.set(0,2.3,0);fountain.add(glowLight);fountain.userData.light=glowLight;
 const sMat=()=>new T.SpriteMaterial({map:haloMap,color:0xbffaff,transparent:true,depthWrite:false,opacity:0});
 for(let i=0;i<14;i++){const s=new T.Sprite(sMat());const a=rand()*6.28,r=.55+rand()*1.25;s.position.set(Math.cos(a)*r,.8,Math.sin(a)*r*.95);s.userData.ph=rand()*6.28;s.userData.sp=.8+rand()*1.6;fountain.add(s);fSparks.push(s)}
 loaded();
},null,()=>{$('loadtext').textContent='טעינת המזרקה נכשלה. רעננו את העמוד.'});
function updateFountain(t){
 if(fCrystal){fCrystal.rotation.y=t*.9;fCrystal.position.y=fCrystalY+.035*Math.sin(t*1.6);fCrystal.material.emissiveIntensity=.95+.3*Math.sin(t*2.2)}
 if(fountain.userData.light)fountain.userData.light.intensity=1.9+.5*Math.sin(t*2.2);
 if(fountain.userData.u)fountain.userData.u.uTime.value=t;
 for(const r of fRipples){const u=(t*.9+r.userData.ph)%1;r.scale.setScalar(.02+u*.13);r.material.opacity=(1-u)*.8}
 for(const d of fDrops){const D=d.userData,u=(t*1.6+D.ph)%1;d.position.set(D.x+Math.cos(D.a)*D.sp*u*1.6,D.y+4*D.h*u*(1-u),D.z+Math.sin(D.a)*D.sp*u*1.6);d.scale.setScalar(.035*(1-u*.5));d.material.opacity=1-u;if(u<.04)D.a=Math.random()*6.28}
 for(const s of fSparks){const k=Math.max(0,Math.sin(t*s.userData.sp+s.userData.ph));s.material.opacity=k*k*.9;s.scale.setScalar(.12+.16*k)}
}
/* CLAUDE-END fountain */

/* the animal that goes with the boy: it runs to a spot at his left and a little behind, at its own speed, and turns where it goes */
function companion(dt){
 if(notice>0&&(notice-=dt)<=0)$('notice').textContent='';
 const p=wolf.position;
 const a=player.rotation.y,aim=new V(player.position.x-Math.cos(a)*1.05-Math.sin(a)*.55,0,player.position.z+Math.sin(a)*1.05-Math.cos(a)*.55);
 const to=aim.sub(p);to.y=0;const gap=to.length();
 if(gap>12){p.copy(player.position).addScaledVector(to.normalize(),-1);wolfVel.set(0,0,0)}
 else{
  const top=gap<.22?0:Math.min(MOVE.wolfRun,gap*3.4+velocity.length()*.85);
  const want=gap>1e-4?to.multiplyScalar(top/gap):to.set(0,0,0);
  wolfVel.lerp(want,1-Math.exp(-dt*(top?7:10)));
  if(wolfVel.lengthSq()<4e-4)wolfVel.set(0,0,0);
  p.addScaledVector(wolfVel,dt);
  {const dx=p.x-player.position.x,dz=p.z-player.position.z,d=Math.hypot(dx,dz),m=.85;if(d<m){const ux=d>1e-3?dx/d:Math.cos(player.rotation.y),uz=d>1e-3?dz/d:-Math.sin(player.rotation.y);p.x=player.position.x+ux*m;p.z=player.position.z+uz*m}}
  collide(p,.4,.3);/* CLAUDE: after the push away from the boy, so the push cannot put the wolf through a fence */
 }
 const ws=wolfVel.length();
 wolf.rotation.y=ws>.3?dampAngle(wolf.rotation.y,Math.atan2(wolfVel.x,wolfVel.z),10,dt):dampAngle(wolf.rotation.y,a,3,dt);
 still=ws<.2?still+dt:0;wolfClip(skin.children[0]&&skin.children[0].userData.ride?'wolf_idle':ws<.2?(mate.sit&&still>9&&wa[mate.sit]?mate.sit:'wolf_idle'):ws<(mate.pace?mate.pace[2]+(current==='Walking'?.3:0):3.3)?'Walking':'Running');
  if(current==='Walking')wa.Walking.setEffectiveTimeScale(mate.pace?T.MathUtils.clamp(ws/mate.pace[0],.5,2.4):T.MathUtils.clamp(ws/1.9,.6,1.45));
  if(current==='Running')wa.Running.setEffectiveTimeScale(T.MathUtils.clamp(ws/(mate.pace?mate.pace[1]:5.4),mate.pace?.65:.75,1.35));
 skin.position.y=mateY-(current==='Walking'||current==='Running'?mate.sink??.055:0);
 wm.update(dt);
 wolf.updateMatrixWorld(true);if(wolfSprings)wolfSprings.step(dt);
 updateFountain(ambientTime);
}
function frame(){requestAnimationFrame(frame);const raw=clock.getDelta();let dt=Math.min(raw,.10);ambientTime+=dt;fpsTime+=raw;fpsFrames++;if(fpsTime>.65){if(showFPS||$('fps').style.display==='block')$('fps').textContent=Math.round(fpsFrames/fpsTime)+' FPS';fpsTime=0;fpsFrames=0;}
 if(over){if(!halt)over(dt);return}
 if(ready){
 /* CLAUDE-BEGIN move */
 const x=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)+joy.x,y=(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-(keys.has('KeyW')||keys.has('ArrowUp')?1:0)+joy.y;
 const n=Math.hypot(x,y),input=n>.015&&!lock&&!W.overview&&!document.body.classList.contains('menu');
 let top=0;desired.set(0,0,0);
 if(input){
  if(manual)free();waypoint=null;targetRing.visible=false;
  const fast=boost||(!drag&&!(keys.has('ShiftLeft')||keys.has('ShiftRight')));
  top=fast?MOVE.run:MOVE.walk*Math.min(1,n+.2);
  faceGoal=Math.atan2(x,y);
 }
 /* CLAUDE fix: speed and direction are kept apart. Before, a fast turn of the stick shrank the
    velocity almost to zero and the boy stopped for a moment in the middle of the turn. */
 let off=0;
 if(input){off=Math.abs(wrap(faceGoal-face));face=dampAngle(face,faceGoal,off>2.2?24:MOVE.turn,dt)}
 moveSpeed+=(top-moveSpeed)*(1-Math.exp(-dt*(top>moveSpeed?MOVE.accel:MOVE.stop)));
 if(moveSpeed<.02&&!top)moveSpeed=0;
 const keep=input?Math.max(.55,Math.cos(Math.min(off,Math.PI/2)*.9)):1;
 velocity.set(Math.sin(face),0,Math.cos(face)).multiplyScalar(moveSpeed*keep);
 player.position.addScaledVector(velocity,dt);collide(player.position,.32);
 player.rotation.y=face;
 /* a small lean into turns, as in the old game */
 const turnRate=wrap(face-lastFace)/Math.max(dt,1e-3);lastFace=face;
 lean=T.MathUtils.lerp(lean,T.MathUtils.clamp(-turnRate*.018*Math.min(1,velocity.length()/MOVE.walk),-.16,.16),1-Math.exp(-dt*10));
 modelRoot.rotation.z=lean;
 /* a wave (after a wish, or the button) gives way as soon as he walks: before, it kept playing for its 4.7 s and he slid along the ground */
 if(oneShot&&!manual&&active==='Wave_for_Help_4'&&velocity.length()>=.12)oneShot=false;
 if(!manual&&!oneShot){
  const pace=velocity.length(),running=pace>(active==='Running'?3.4:4.1);
  play(pace<.12?'Idle_9':running?'Running':'Walking');
  if(pace>=.12)actions[active].setEffectiveTimeScale(T.MathUtils.clamp(pace/(running?4.45:2.25),.7,1.3));
 }
 if(face3)face3.reset();mixer.update(dt);
 /* where the animal is, seen from the boy: he looks at it only when it stands beside or before him, near */if(face3){const x=wolf.position.x-player.position.x,z=wolf.position.z-player.position.z,s=Math.sin(player.rotation.y),c=Math.cos(player.rotation.y),right=x*c-z*s;face3.update(dt,active,wolf.visible&&x*s+z*c>-.85&&x*x+z*z<9&&Math.abs(right)>.18?right:0)}
 if(armT>=0)tossArm(dt);player.updateMatrixWorld(true);if(boySprings)boySprings.step(dt);
 companion(dt);
 /* CLAUDE-END move */
 }
 /* CLAUDE-BEGIN perf: the sun's shadow box moves with the boy (small box = sharp shadow, cheap); if the phone is slow, draw fewer pixels */
 sun.position.set(camLook.x+6,10,camLook.z+5);sun.target.position.set(camLook.x,0,camLook.z);sun.target.updateMatrixWorld();
 /* 31.12: fewer pixels only if it helps. A phone that saves its battery draws 30 pictures a second whatever we do: then the sharp picture comes back and stays. After a calm time one step comes back too. A long pause (a new animal is loaded) does not count */
 if(raw<.2){avgR+=(raw-avgR)*Math.min(1,raw*1.5);slowT=raw>1/42?slowT+raw:Math.max(0,slowT-raw*.5);fineT=raw<1/50?fineT+raw:Math.max(0,fineT-raw*2);keepT=Math.max(0,keepT-raw);upT+=raw;
  if(tryD){if((tryD.t+=raw)>3){if(avgR>tryD.r*.9){pixels(tryD.from);keepT=90}tryD=null;slowT=0}}
  else if(slowT>2.5&&DPR>1&&!keepT){if(upT<12)calmT=Math.min(120,calmT*2);tryD={t:0,r:avgR,from:DPR};pixels(Math.max(1,DPR-.5))}
  else if(fineT>calmT&&DPR<DPR0){pixels(Math.min(DPR0,DPR+.5));fineT=0;upT=0}}
 /* CLAUDE-END perf */
 /* CLAUDE-BEGIN camera: fixed angle from above and behind, follows with a short delay and looks a little ahead */
 gazeK+=((W.gaze?W.gaze(player.position.x,player.position.z):0)-gazeK)*(snapCam?1:1-Math.exp(-dt*2.2));
 const tall=camera.aspect<.8,R=(tall?8.4:7.6)*camZoom*(1+.5*gazeK)*(W.camR?W.camR(player.position.x):1),pitch0=T.MathUtils.lerp(.27,.5,(camZoom-.62)/.83);/* CLAUDE city: lower camera, so the fronts of the buildings and the sky are seen, not only the floor */
 const pitch=T.MathUtils.lerp(pitch0,.1,gazeK);/* CLAUDE: the world may ask the camera to look up (W.gaze) */
 /* a place may ask for a view of its own (W.view, 30.12: the plaza): {k 0..1, R, pitch, y, x, fov} */const vw=W.view?W.view(player.position.x,player.position.z):null;if(vw)viewK+=(vw.k-viewK)*(snapCam?1:1-Math.exp(-dt*2.2));{const f=vw?39+(vw.fov-39)*viewK:39;if(Math.abs(camera.fov-f)>.01){camera.fov=f;camera.updateProjectionMatrix()}}
 const k=snapCam?1:1-Math.exp(-dt*6);snapCam=false;
 camLook.x+=(player.position.x+velocity.x*.18-camLook.x)*k;camLook.z+=(player.position.z+velocity.z*.18-camLook.z)*k;camLook.y=1+1.9*gazeK;
 lookAt.copy(camLook);let R_=R,pi_=pitch;if(vw){R_+=(vw.R*camZoom-R)*viewK;pi_+=(vw.pitch+(pitch0-.4)*.6-pitch)*viewK;lookAt.y+=(vw.y-lookAt.y)*viewK;lookAt.x+=vw.x*viewK}
 camera.position.set(lookAt.x,lookAt.y+Math.sin(pi_)*R_,lookAt.z+Math.cos(pi_)*R_);
 camera.lookAt(lookAt);
 if(camOver)camOver(camera,Math.min(raw,.1));
 W.updateFaders(Math.min(raw,.1));if(ready&&W.tick)W.tick(Math.min(raw,.1));if(ready&&window.KCROWD)KCROWD.tick(Math.min(raw,.1));FX.update(dt);if(window.KSOUND)KSOUND.tick(Math.max(0,1-Math.max(0,player.position.distanceTo(fountain.position)-2.5)/9),false);
 /* CLAUDE city: map view from high above, to see where everything is */if(W.overview){const map=W.mapCam;camera.position.set(...map[0]);camera.lookAt(...map[1])}
 /* CLAUDE-END camera */






 renderer.render(scene,camera);
}
/* CLAUDE: a world may load its own models (buildings) after the engine is ready; they do not hold the loading screen */
if(W.init)W.init({load:(u,ok,err)=>gltfLoader().load(u,ok,null,()=>{console.warn('model failed',u);err&&err()}),done:loaded});/* the loading screen also waits for the world's props */
camera.position.set(0,2.7,5);frame();
})();