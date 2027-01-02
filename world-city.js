/* Kivora world: the first city. Loaded before ../shared/engine.js; the engine calls KWORLD(K) once and gets back what it needs.
   K holds the engine parts the world may use (three.js as T, scene, helpers). K.player is filled in a moment later. */
window.KWORLD=function(K){
'use strict';
const {T,$,scene,renderer,camera,add,mat,rand,texture,OLDLOOK,trim,wood,leaf,stone,moss}=K;
let overview=/[?&]map/.test(location.search);
/* CLAUDE-BEGIN city: sketch of the first city. Paving and sky are Ben's images; buildings are simple placeholders (box + roof + sign) only to see places and sizes.
   North is -z (up on screen). Plaza 32 x 28 m. */
const ico=new T.IcosahedronGeometry(1,1), sphere=new T.SphereGeometry(1,16,12),cyl=new T.CylinderGeometry(1,1,1,12),box=new T.BoxGeometry(1,1,1);
function mesh(geo,m,g,x,y,z,sx,sy,sz,cast=true){let o=add(geo,m,x,y,z,g,cast);o.scale.set(sx,sy,sz);return o;}
/* a stone wolf by the animal house: our own wolf, standing proud, cut as a statue (statue_wolf.glb). Swap for a Meshy model when there is one */
const STATUE=[-13,-10.9,.5];function loadStatue(L){const g=new T.Group;g.position.set(STATUE[0],0,STATUE[1]);g.rotation.y=STATUE[2];scene.add(g);const st=mat('#d8ccb4'),st2=mat('#bfb197'),gd=mat('#d9a94a',.45),gem=new T.MeshStandardMaterial({color:'#55cfc6',emissive:'#1f8f8a',emissiveIntensity:.6,roughness:.25});
 const rd=(r,h,y,m)=>{const o=new T.Mesh(new T.CylinderGeometry(r,r*1.05,h,8),m);o.rotation.y=Math.PI/8;o.position.y=y;o.castShadow=o.receiveShadow=true;g.add(o)};rd(.98,.2,.1,st2);rd(.8,.62,.5,st);rd(.9,.12,.86,st2);rd(.82,.05,.93,gd);
 for(const a of [0,Math.PI/2,-Math.PI/2]){const o=new T.Mesh(new T.OctahedronGeometry(.13),gem);o.scale.set(1,1.35,.5);o.position.set(Math.sin(a)*.76,.5,Math.cos(a)*.76);o.rotation.y=a;g.add(o)}
 L.load('assets/statue_wolf.glb',q=>{q.scene.traverse(o=>{if(o.isMesh){o.geometry.computeVertexNormals();o.material=new T.MeshStandardMaterial({color:'#cfc6b4',roughness:.95});o.castShadow=o.receiveShadow=true}});q.scene.position.y=.94;q.scene.scale.setScalar(1.15);g.add(q.scene)})}
/* CLAUDE props: ready models from the old game (labs/city-lab/assets/props). Every kind is loaded once and drawn as instances.
   A placement is [x, z, height in metres, turn]. Trees and other tall kinds cast no live shadow (see fader) */
const GATES=[],NOTHING=new T.Matrix4().makeScale(0,0,0);let TRIS=0;const PROPS={},NOSHADOW={fence:1,ironrock:1,tent:1,bush:1,blooms:1,mush:1,tree:1,pine:1,blossom:1,gate:1,stall:1,well:1,board:1};
function prop(kind,x,z,h,rot=0){(PROPS[kind]=PROPS[kind]||[]).push([x,z,h,rot])}
function loadProps(L,done){const kinds=Object.keys(PROPS);let left=kinds.length;if(!left)return done();const one=()=>{if(--left===0)done()};
 for(const kind of kinds)L.load('assets/props/'+kind+'.glb',g=>{const root=g.scene;root.updateMatrixWorld(true);const b=new T.Box3().setFromObject(root),sz=b.getSize(new T.Vector3()),cx=(b.min.x+b.max.x)/2,cz=(b.min.z+b.max.z)/2;
  const N=new T.Matrix4().makeTranslation(-cx,-b.min.y,-cz),P=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),M=new T.Matrix4();
  root.traverse(o=>{if(!o.isMesh)return;const m=o.material;m.metalness=0;m.roughness=Math.max(m.roughness??1,.8);if(m.map)m.map.anisotropy=aniso;
   const cells={};for(const q of PROPS[kind]){const k=Math.floor(q[0]/16)+'_'+Math.floor(q[1]/16);(cells[k]=cells[k]||[]).push(q)}
   for(const list of Object.values(cells))/* squares of 16 m (29.12; were four big parts): what is behind the camera or off to the side is not drawn, and only the squares near the boy go through the shadow pass */{const inst=new T.InstancedMesh(o.geometry,m,list.length);inst.castShadow=!NOSHADOW[kind];inst.receiveShadow=true;
   list.forEach(([x,z,h,rot],i)=>{const k=h/sz.y;P.compose(new T.Vector3(x,0,z),q.setFromAxisAngle(up,rot),new T.Vector3(k,k,k));M.copy(P).multiply(N).multiply(o.matrixWorld);inst.setMatrixAt(i,M);if(kind==='gate')GATES.push({inst,i,m:M.clone(),x,z,off:false})});
   inst.instanceMatrix.needsUpdate=true;inst.computeBoundingSphere();scene.add(inst);TRIS+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3*list.length}});one()},one)}
/* the butterfly meadow (it was the training field until 29.12): a big round meadow beyond the forest gate. nearField = the meadow and the strip south of it where the camera stands */
const FIELD=[-16,-57,22];
function nearField(x,z){const t=Math.min(10,Math.max(0,z-FIELD[1]));return Math.hypot(x-FIELD[0],z-FIELD[1]-t)<FIELD[2]+1.6}
function tree(x,z,s){if(nearField(x,z))return;if(KCOURT.sight(x,z)){rand();rand();return}if(z>-34&&z<-19&&Math.abs(x+16)<4.5)return;if(z>9&&z<42&&x>-52&&x<30)return;if(Math.hypot(x+36,z-5)<16||(x>-52&&x<-20&&z<5&&z>-20))return;if(x>18&&x<46&&z>-25&&z<8)return;/* no trees where the camera stands (south of the plaza, south of the clearing) */
 const r=rand();if(x>32&&x<65&&z>-4&&z<36){rand();return}/* the dig site */prop(r<.5?'tree':r<.85?'pine':'blossom',x,z,(r<.5?4.6:r<.85?5.2:4)*s*.8,rand()*6.28)}
const BUSHES=[],BOXES=[],FADERS=[];
/* CLAUDE city: anything that stands between the camera and the boy fades out so he is always seen */
function fader(g,back){g.updateMatrixWorld(true);const ms=[];g.traverse(o=>{if(o.isMesh||o.isLineSegments){o.material=o.material.clone();o.material.userData.op=o.material.opacity;o.castShadow=false;o.userData.cs=false;/* big things cast no live shadow: the sun's shadow box is small and follows the boy, so their shadows appeared and vanished as he passed */ms.push(o)}});FADERS.push({ms,box:new T.Box3().setFromObject(g).expandByScalar(.2),a:1,back})}
const _rc=new T.Raycaster(),_fr=new T.Ray(),_fh=new T.Vector3(),_fp=new T.Vector3();
function updateFaders(dt){live(dt);const player=K.player;_fp.copy(player.position);_fp.y=1;_fr.origin.copy(camera.position);_fr.direction.subVectors(_fp,camera.position);const len=_fr.direction.length();_fr.direction.normalize();
 _rc.set(_fr.origin,_fr.direction);_rc.far=len-.4;
 for(const f of FADERS){const inside=f.box.containsPoint(camera.position),hit=!overview&&!!_fr.intersectBox(f.box,_fh)&&(inside||_fh.distanceTo(camera.position)<len-.4)&&_rc.intersectObjects(f.hit||f.ms.filter(o=>o.isMesh),false).length>0;/* back: a gate. When the boy walks behind it, it stands between the camera and the street and its leaves cover the picture, even when it doesn't cover him */const past=!overview&&f.back&&player.position.z<f.back[1]-.25&&player.position.z>f.back[1]-7.5&&Math.abs(player.position.x-f.back[0])<(f.back[3]||4.6);const goal_=hit?(inside?.1:.2):past?.14:1,goal=f.back&&f.back[2]&&(past||hit)?f.back[2]:goal_;if(Math.abs(f.a-goal)<.01&&f.a===goal)continue;f.a+=(goal-f.a)*(1-Math.exp(-dt*10));if(Math.abs(f.a-goal)<.01)f.a=goal;
  for(const o of f.ms){const m=o.material,op=m.userData.op*f.a;m.opacity=op;const t=op<.999;if(m.transparent!==t||(!t&&m.depthWrite===false)){m.transparent=t;m.depthWrite=!t;m.needsUpdate=true}o.castShadow=!t&&o.userData.cs}}}
const LABELS=[],cityFog=new T.Fog('#8fb2ab',34,125);function setOverview(on){overview=on;$('mapBtn')&&$('mapBtn').classList.toggle('on',on);sky.visible=!on;scene.fog=on?null:cityFog;for(const l of LABELS){l.scale.copy(l.userData.s).multiplyScalar(on?2.6:1);if(l.userData.mapOnly)l.visible=on}}
const dark=mat('#3e5550'),gold=mat('#c2a264',.65),glass=new T.MeshStandardMaterial({color:'#ffe4a0',emissive:'#c59139',emissiveIntensity:.45,roughness:.8});
function lamp(x,z){prop('lantern',x,z,3.3,0);BUSHES.push([x+.35,z,.3]);}
const crystalMat=new T.MeshStandardMaterial({color:'#55adad',roughness:.28,metalness:.2,emissive:'#257c83',emissiveIntensity:.25});
const CITY={x0:-19,x1:19,z0:-14,z1:14,tile:3};/* all fronts face south, toward the camera; nothing tall on the south side */
const texL=new T.TextureLoader(),aniso=Math.min(8,renderer.capabilities.getMaxAnisotropy());
function loadTex(url,rx,ry,wrap=T.RepeatWrapping){const t=texL.load(url);t.colorSpace=T.SRGBColorSpace;t.wrapS=wrap;t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=aniso;return t}
/* sky: Ben's seamless panorama, twice round a big cylinder in its true proportions */
scene.background=new T.Color('#7fb3e6');scene.fog=cityFog;
const sky=new T.Mesh(new T.CylinderGeometry(90,90,94,64,1,true),new T.MeshBasicMaterial({map:loadTex('assets/sky.jpg?v=2',2,1),side:T.BackSide,fog:false,depthWrite:false}));sky.position.y=30;sky.rotation.y=Math.PI*.82;sky.renderOrder=-1;scene.add(sky);
/* ground, paving, kerbs, fences: ground.js */const GROUND=window.KGROUND(K,{loadTex,aniso,box,cyl,sphere});
const pave=(w,d,x,z,y=-.018,road)=>{const t=road?loadTex('assets/paver.webp',w/3.4,d/3.4):loadTex('assets/paving.jpg',w/CITY.tile,d/CITY.tile);const o=add(new T.PlaneGeometry(w,d),new T.MeshStandardMaterial({map:t,roughness:.9,color:OLDLOOK?'#e3d9cc':'#f1ede8'}),x,y,z,scene,false);o.rotation.x=-Math.PI/2;return o};/* paving toned down a little so the characters stand out */
{const c=add(new T.CircleGeometry(FIELD[2]+.4,72),GROUND.lawn,FIELD[0],-.012,FIELD[1],scene,false);c.rotation.x=-Math.PI/2}
/* teal stripes only where they mark the way: to the city hall, round the fountain, east-west between the gates */
const stripeT=new T.TextureLoader().load('assets/stripe.png');stripeT.colorSpace=T.SRGBColorSpace;stripeT.wrapS=T.RepeatWrapping;stripeT.anisotropy=aniso;
function stripe(x1,z1,x2,z2){const len=Math.hypot(x2-x1,z2-z1),t=stripeT.clone();t.repeat.set(len/3.2,1);t.needsUpdate=true;const o=add(new T.PlaneGeometry(len,.32),new T.MeshStandardMaterial({map:t,roughness:.5,metalness:.1}),(x1+x2)/2,-.006,(z1+z2)/2,scene,false);o.rotation.x=-Math.PI/2;o.rotation.z=-Math.atan2(z2-z1,x2-x1);}
for(const s of [-1.9,1.9])stripe(s,-4.6,s,-16.4);/* the ways from the first place to the two gates: plaza.js */
{const r1=add(new T.RingGeometry(2.86,3.08,96),new T.MeshStandardMaterial({color:'#3aa89a',roughness:.4}),0,-.006,0,scene,false);r1.rotation.x=-Math.PI/2;for(const r of [2.8,3.14]){const g=add(new T.RingGeometry(r-.04,r+.04,96),gold,0,-.005,0,scene,false);g.rotation.x=-Math.PI/2}}
/* labels: a floating sign over every place */
function label(text,x,y,z,sub,col='#2a5a63'){const c=document.createElement('canvas'),g=c.getContext('2d');c.width=512;c.height=sub?168:110;g.font='bold 58px Arial';const w=Math.min(500,Math.max(g.measureText(text).width,sub?(g.font='34px Arial',g.measureText(sub).width):0)+56);g.fillStyle='rgba(255,250,238,.93)';g.beginPath();g.roundRect((512-w)/2,6,w,c.height-12,26);g.fill();g.strokeStyle=col;g.lineWidth=5;g.stroke();g.direction='rtl';g.textAlign='center';g.fillStyle=col;g.font='bold 58px Arial';g.fillText(text,256,74);if(sub){g.fillStyle='#6b6458';g.font='34px Arial';g.fillText(sub,256,134)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,depthWrite:false,fog:false}));s.scale.set(3.6,3.6*c.height/512,1);s.position.set(x,y,z);s.renderOrder=5;scene.add(s);s.userData.s=s.scale.clone();LABELS.push(s);return s}
/* a placeholder building: walls, a pitched roof, a door and a sign board. face = which way the door looks */
function building(o){const g=new T.Group;g.position.set(o.x,0,o.z);g.rotation.y=o.face;scene.add(g);const W=o.w,D=o.d,H=o.h;
 const wall=mat(o.wall),roof=mat(o.roof,.8);
 if(o.ghost){const m=new T.MeshStandardMaterial({color:o.wall,transparent:true,opacity:.28,depthWrite:false});mesh(box,m,g,0,H/2,0,W,H,D,false);const e=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(W,H,D)),new T.LineBasicMaterial({color:'#6d6a60'}));e.position.y=H/2;g.add(e);}
 else{mesh(box,mat('#a99b85'),g,0,.2,0,W+.3,.4,D+.3);mesh(box,wall,g,0,H/2+.2,0,W,H,D);
  const rh=o.roofH||W*.32,sh=new T.Shape();sh.moveTo(-W/2-.35,0);sh.lineTo(W/2+.35,0);sh.lineTo(0,rh);sh.closePath();const rg=new T.ExtrudeGeometry(sh,{depth:D+.5,bevelEnabled:false});rg.translate(0,0,-(D+.5)/2);add(rg,roof,0,H+.2,0,g);
  mesh(box,mat('#5a4030'),g,0,1.1,D/2+.03,1.3,2.2,.12);mesh(box,gold,g,0,2.35,D/2+.05,1.6,.12,.14);
  for(const s of [-1,1])if(W>4)mesh(box,glass,g,s*W*.3,1.9,D/2+.04,1,1,.08);
  mesh(box,mat(o.sign||'#e8d9b5'),g,0,H*.78+.2,D/2+.08,Math.min(W*.6,3.4),.7,.1);}
 const cos=Math.abs(Math.cos(o.face)),sin=Math.abs(Math.sin(o.face)),hw=(W*cos+D*sin)/2+.15,hd=(W*sin+D*cos)/2+.15;BOXES.push([o.x-hw,o.z-hd,o.x+hw,o.z+hd]);
 if(!o.ghost)fader(g);if(o.key)PLACES[o.key]={g,o,bi:BOXES.length-1};
 const lb=o.name?label(o.name,o.x,H+(o.roofH||W*.32)+1.6,o.z,o.sub,o.col):null;if(o.key)PLACES[o.key].label=lb;return g}
const PLACES={};
/* real models from Meshy replace the placeholder box of a place. fit = the width (m) the model is scaled to; its front faces +z */
const MODELS=[{key:'animals',url:'assets/animal_house.glb',fit:6.2,sink:.06},
 {key:'hall',url:'assets/city_hall.glb',fit:8.6,sink:.04},{key:'clothes',url:'assets/clothes_shop.glb',fit:6.2,sink:.05},{key:'carpentry',url:'assets/carpentry.glb',fit:6.4,sink:.05},
 {keys:['home0','home1','home2'],url:'assets/cottage.glb',fit:5.5,sink:.05,after:paintHome}];
/* the same cottage three times: the middle one is mirrored, and the teal of the door and shutters gets another colour */
function paintHome(P,F,i){if(i===1)P.g.scale.x=-1;const col=[null,'#3f74c8','#d9822e'][i];if(!col)return;const c=new T.Color(col);for(const o of F.ms){o.material.onBeforeCompile=sh=>{sh.uniforms.uDoor={value:c};sh.fragmentShader='uniform vec3 uDoor;\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{vec3 q=diffuseColor.rgb;float t=smoothstep(.015,.07,min(q.g,q.b)-q.r);diffuseColor.rgb=mix(q,uDoor*max(q.g,q.b)*2.6,t);}')};o.material.customProgramCacheKey=()=>'home';o.material.needsUpdate=true}}
function swapModel(L,m){L.load(m.url,g=>{const ks=m.keys||[m.key],roots=ks.map((k,i)=>i?g.scene.clone():g.scene);/* copies are made before the first one is scaled */ks.forEach((key,i)=>{if(PLACES[key])putModel(PLACES[key],m,roots[i],i)})})}
function putModel(P,m,root,nth){const b=new T.Box3().setFromObject(root),sz=b.getSize(new T.Vector3());const k=m.fit/sz.x;
 /* the Meshy mesh has real holes in its front wall (you could see the grass through the door); a plain dark box inside closes them. Model units */
 if(m.back){const B=m.back,bx=new T.Mesh(new T.BoxGeometry(B.x[1]-B.x[0],B.y[1]-B.y[0],B.z[1]-B.z[0]),new T.MeshStandardMaterial({color:B.col,roughness:1}));bx.position.set((B.x[0]+B.x[1])/2,(B.y[0]+B.y[1])/2,(B.z[0]+B.z[1])/2);root.add(bx)}root.scale.setScalar(k);root.position.set(-(b.min.x+b.max.x)/2*k,-b.min.y*k-(m.sink||0),-(b.min.z+b.max.z)/2*k);
 root.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;if(o.material){if(o.material.map){o.material.map.anisotropy=aniso;o.material.map.needsUpdate=true}o.material.metalness=0;o.material.roughness=Math.max(o.material.roughness??1,.8)}}});
 const f=FADERS.find(f=>f.ms.length&&f.ms[0].parent===P.g||f.ms.some(x=>x.parent===P.g));if(f)FADERS.splice(FADERS.indexOf(f),1);
 for(const c of [...P.g.children])P.g.remove(c);if(P.extra)scene.remove(P.extra);P.g.add(root);fader(P.g);P.g.userData.model=m.url;{P.g.updateMatrixWorld(true);const bb=new T.Box3().setFromObject(root);BOXES[P.bi]=[bb.min.x+.1,bb.min.z+.1,bb.max.x-.1,bb.max.z-.25]}if(P.label){P.label.userData.mapOnly=true;P.label.visible=overview}if(m.key==='hall')PLAZA.dress(root);if(m.after)m.after(P,FADERS[FADERS.length-1],nth)}
const S=0,N=Math.PI,E=Math.PI/2,Wd=-Math.PI/2;/* door facing: S = toward the player (south) */
building({key:'hall',name:'עירייה',sub:'בקרוב',x:0,z:-20.4,w:9.6,d:6.5,h:6.4,face:S,wall:'#efe3cc',roof:'#3f9a91',sign:'#f3d98d',col:'#1f6d75',roofH:3});
{const g=new T.Group;g.position.set(0,0,-16.9);scene.add(g);PLACES.hall.extra=g;for(let i=0;i<3;i++)mesh(box,mat('#d8cbb3'),g,0,.1+i*.2,.9-i*.45,6-i*.6,.2,.5);const clk=mesh(new T.CylinderGeometry(.75,.75,.15,32),mat('#fff6df'),g,0,7.6,-3.15,1,1,1);clk.rotation.x=Math.PI/2;mesh(box,mat('#3f9a91'),g,0,8.4,-3.5,1.8,2.6,1.4);}
building({key:'carpentry',name:'נגרייה',sub:'בקרוב',x:18.4,z:-14.8,w:6.4,d:5.6,h:4.2,face:-.3,wall:'#b98b5e',roof:'#8a5a34',sign:'#e0b878',col:'#7a4a22'});
building({key:'animals',name:'בית החיות',sub:'בקרוב',x:-10.2,z:-17.4,w:7.6,d:6,h:4.8,face:.34,wall:'#e9f3ef',roof:'#38a7a0',sign:'#bfe8e2',col:'#1f7d77'});
building({key:'clothes',name:'בוטיק סביון',sub:'אביזרים לחיות',x:10.2,z:-17.4,w:7.6,d:6,h:4.6,face:-.34,wall:'#f6e4cf',roof:'#e37a3a',sign:'#ffd2a8',col:'#b8572a'});
/* the museum (later) gets a place north of the garden */
/* the choosing of the first animal happens inside the animal house (opening scene), not on stands in the plaza */
/* market stalls with orange awnings */
function stall(x,z){prop('stall',x,z,3.1,0);BOXES.push([x-1.4,z-.8,x+1.4,z+.8]);}
for(const x of [-14.2,-17.9,-21.4])stall(x,1);label('שוק',-17.9,4.6,1,null,'#b8572a').userData.mapOnly=true;prop('cart',-11.9,1.2,1.2,.6);prop('barrel',-16.1,.9,.95,0);prop('barrel',-19.7,1.1,.95,1);prop('barrel',-19.9,.2,.8,1);prop('fruit',-12.6,2.5,.55,.4);prop('fruit',-19.5,2.4,.55,1.4);prop('crates',-23.3,-.6,1.5,.4);

/* gates: an arch over every road out of the plaza */
function gate(x,z,face,name,sub,col,locked){prop('gate',x,z,5.4,face);if(locked){const g=new T.Group;g.position.set(x,0,z);g.rotation.y=face;scene.add(g);for(const y of [.7,1.4,2.1])mesh(box,mat('#6d5a44'),g,-.15,y,0,2.7,.2,.14)}label(name,x,6.6,z,sub,col)}
gate(-16,-14.2,0,'להיכל המשחקים','משחקים ושיאים','#1f7d77');
gate(15.6,5,Math.PI/2,'אזור נוסף','בקרוב','#77746b',true);BOXES.push([14.6,2.3,15.4,7.7]);/* the dig site left (29.12): the east gate is shut for now */
gate(-49.4,5,Math.PI/2,'אזור שלישי','בקרוב','#77746b',true);
/* the ancient tree, in the middle of its garden, on an island. It turns see-through when it stands before the boy (tested on two simple shapes, not on its 33K triangles) */
const TREE={x:-36,z:5,h:9.6},treeG=new T.Group;treeG.position.set(TREE.x,0,TREE.z);scene.add(treeG);BUSHES.push([TREE.x,TREE.z,2.3]);
const treeGlow=[];function loadTree(L){L.load('assets/ancient_tree.glb',g=>{const r=g.scene,b=new T.Box3().setFromObject(r),k=TREE.h/(b.max.y-b.min.y);r.scale.setScalar(k);r.position.y=-b.min.y*k-.12;r.traverse(o=>{if(o.isMesh){o.receiveShadow=false;o.material.map.anisotropy=aniso;o.material.metalness=0}});treeG.add(r);fader(treeG);
 const F=FADERS[FADERS.length-1],hm=new T.MeshBasicMaterial({side:T.DoubleSide});F.hit=[new T.Mesh(new T.CylinderGeometry(1.1,1.7,6,10),hm),new T.Mesh(new T.SphereGeometry(1,14,10),hm)];F.hit[0].position.set(TREE.x,2.8,TREE.z);F.hit[1].position.set(TREE.x,6.7,TREE.z);F.hit[1].scale.set(4.4,2.7,3.7);F.hit.forEach(o=>o.updateMatrixWorld(true));
 /* light round the hanging crystal and lanterns, and small sparks that rise from the roots */
 const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'#ffffffff');gr.addColorStop(.3,'#ffffff77');gr.addColorStop(1,'#ffffff00');x.fillStyle=gr;x.fillRect(0,0,64,64);const map=new T.CanvasTexture(c);
 const put=(col,px,py,pz,s,o)=>{const m=new T.Sprite(new T.SpriteMaterial({map,color:col,transparent:true,opacity:o,depthWrite:false}));m.position.set(px,py,pz);m.scale.setScalar(s);treeG.add(m);const q={m,s,o,p:rand()*6};treeGlow.push(q);return q};
 put('#5ff0e0',.42*k,(.70)*k,.05*k,2.1,.55);put('#ffc86a',.18*k,1.27*k,0,1.2,.5);put('#ffc86a',-.47*k,.86*k,.1*k,1.2,.5);
 for(let i=0;i<12;i++){const q=put(i%3?'#ffe08a':'#7ff0e2',0,0,0,.16,.95);q.a=rand()*6.28;q.r=1.9+rand()*2.6;q.v=.1+rand()*.12}},()=>{})}
for(const [x,z] of [[-6.4,-14.4],[6.4,-14.4],[-19.2,-13.9],[13.4,-14.2],[14.6,1.6],[-23.9,1.4],[23.4,-12.6]]/* lamps stand only outside the walking area (north verge and the sides), never between the camera and the boy */)lamp(x,z);
/* homes: a small street of houses east of the plaza (outside, fronts only), lit windows */
{[[26,-18.6,.42],[33,-20.4,0],[40,-18,-.5]].forEach(([x,z,face],i)=>building({key:'home'+i,name:'',x,z,w:5.2,d:2.8,h:3,face,wall:'#f0e2c6',roof:'#c96b3b'}));
 label('שכונת המגורים',33,7.6,-20,null,'#5a5040').userData.mapOnly=true;}
/* a forest ring around the town; north-west beyond the forest gate it gets thick */
for(let i=0;i<52;i++){const a=rand()*Math.PI*2,r=27+rand()*20,x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(x)<3.5&&z>14)continue;if(x>19&&x<41&&z>-17&&z<7)continue;if(x>-30&&x<24&&z<-13&&z>-25)continue;tree(x,z,1.1+rand()*1.2);}
/* trees round the training field (west, north and east; the south side stays open for the camera) and a few along the path */
for(let i=0;i<34;i++){const a=(i/34)*Math.PI*1.5+Math.PI*.25+(rand()-.5)*.1,r=FIELD[2]+3+(i%2)*4+rand()*2;tree(FIELD[0]+Math.sin(a)*r,FIELD[1]+Math.cos(a)*r,1.1+rand()*1.1);}
for(let i=0;i<8;i++){const sd=i%2?1:-1;tree(-16+sd*(6+rand()*5),-21-rand()*8,1+rand()*.7);}
/* bushes and flowers along the edge of the plaza (not in front of doors, roads and gates) */
for(let i=0;i<0;i++){const side=i%4,x=side<2?(side?18.4:-18.4):(rand()-.5)*35,z=side<2?(rand()-.5)*25:(side===2?-13.5:13.5);if(side<2&&(Math.abs(z-5)<3||(side===1&&Math.abs(z+8)<2.4)||(side===0&&z>6)))continue;if(side===3&&Math.abs(x)<3.5)continue;if(side===2&&[-16,-9.2,0,9.2,16.3].some(d=>Math.abs(x-d)<1.6))continue;prop(i%3?'bush':'blooms',x,z,i%3?.75+rand()*.3:.6,rand()*6);}
/* things that make the plaza feel lived in */
{const l=add(new T.CircleGeometry(3,48),GROUND.lawn,32.5,-.008,-10,scene,false);l.rotation.x=-Math.PI/2;const k=add(new T.TorusGeometry(3.05,.11,6,48),mat('#d9c6a2'),32.5,.02,-10,scene,false);k.rotation.x=Math.PI/2}prop('well',32.5,-10,2.6,.4);BUSHES.push([32.5,-10,3.05]);
for(const [x,z] of [[-7,8.4],[6.4,9.2],[-8.4,-2.6],[8.4,-2.6]]){prop('bench',x,z,1.15,Math.atan2(x,z)+Math.PI);BUSHES.push([x,z,.8])}
{const [x,z,a]=KBOARD.AT,k=KBOARD.SIZE;prop('board',x,z,2.7*k,a);BUSHES.push([x,z,.95*k])}BUSHES.push([-9.1,-52.3,1.2]);/* the upgrades station: station.js */BUSHES.push([STATUE[0],STATUE[1],1]);prop('post',2.9,20.2,2.2,-.3);BUSHES.push([2.9,20.2,.4]);
for(const [x,z] of [[-10,-5.4],[10,-5.4]]){/* raised gardens in plaza.js */BUSHES.push([x,z,1.3])}
for(const [x,z] of [[-3.9,-16.7],[3.9,-16.7],[-13.3,-13.4],[13,-13.1],[14.3,-11.6],[20.6,-10.7]])prop('pot',x,z,.85,x);
prop('table',10.2,1.4,.95,.3);BUSHES.push([10.2,1.4,1.1]);prop('table',9.2,8,.95,2);BUSHES.push([9.2,8,1.1]);prop('mail',23.6,-10.4,1.5,0);
for(const [x,z,h] of [[29.4,-20.6,.9],[36.7,-21,.9],[29.7,-16.2,.7],[36.2,-16.4,.7],[43.6,-14.6,.9],[22.6,-17,.9]])prop(h>.8?'bush':'blooms',x,z,h,x);for(const [x,z,h] of [[22,-22,4.6],[29.6,-25,5],[37,-25.4,4.8],[45.4,-20.6,4.6]])prop('tree',x,z,h,x);
/* trees behind the high street, so the roofs have green behind them */for(const [k,x,z,h] of [['pine',-2.6,-26,6.4],['tree',5.8,-26.4,5.6],['pine',14.6,-22,6],['blossom',17.4,-20.4,4.4],['pine',-20.8,-20,5.6]])prop(k,x,z,h,x);
/* the lawn between the plaza and the stream */for(const s of [-1,1]){prop('bush',s*5.4,14.6,.75,s);prop('bush',s*12.6,13.4,.85,s*2);prop('blooms',s*14.6,11,.6,s);prop('bush',s*16.4,14.2,.8,s);prop('mush',s*13.6,16.8,.7,s)}prop('bush',-3.6,26.6,.7,1);prop('blooms',3.8,27,.6,1);
/* the forest path: mushrooms, rocks and blossom trees beside it */
for(let z=-17;z>-33;z-=2.3){const sd=(Math.round(z)%2?1:-1);prop(z%3<1?'mush':'rocks',-16+sd*(2.9+rand()),z,.7+rand()*.5,z);}
prop('blossom',-22.4,-15.6,4.4,1);prop('blossom',-12.6,-24.5,4,2.2);
/* the meadow: rocks to walk round, mushrooms and flowers at the edge, a sign and a fence at the way in */
for(const [x,z,h] of [[-22,-50.5,1],[-8.6,-55.5,1.15],[-17,-61,1.05],[-29.5,-59.5,.95],[-5,-67.5,1.1],[-20.5,-71,.9]]){if((KCOURT.inside(x,z)||Math.hypot(x-KCOURT.HALL[0],z-KCOURT.HALL[1])<9))continue;prop('rocks',x,z,h,x);BUSHES.push([x,z,h*.95])}
for(let i=0;i<30;i++){const a=(i+.5)/30*Math.PI*2;if(Math.abs(Math.sin(a))<.22&&Math.cos(a)>0)continue;const x=FIELD[0]+Math.sin(a)*(FIELD[2]+.9),z=FIELD[1]+Math.cos(a)*(FIELD[2]+.9),south=Math.cos(a)>.35;if(south)prop(i%2?'blooms':'bush',x,z,.6,a);else prop(['rocks','mush','bush','rocks','blooms'][i%5],x,z,[1.2,1.2,.9,.9,.6][i%5],a*3);}
prop('post',-12.9,-33.2,2.2,.5);BUSHES.push([-12.9,-33.2,.4]);for(const x of [-19.2,-20.8,-22.4,-11.2,-9.6])prop('fence',x,-35.2-Math.abs(x+16)*.12,.75,x<-16?.12:-.12);
/* grass tufts in the wind and butterflies */
GROUND.lawnAt(FIELD[0],FIELD[1],FIELD[2],6000,(x,z)=>!KCOURT.inside(x,z));GROUND.lawnAt(32.5,-10,2.95,150,(x,z)=>Math.hypot(x-32.5,z+10)>1.5);
const FLIES=[];{const wing=new T.Shape();wing.moveTo(0,-.05);wing.quadraticCurveTo(.2,-.16,.2,0);wing.quadraticCurveTo(.24,.2,0,.06);const wg=new T.ShapeGeometry(wing,5);wg.rotateX(-Math.PI/2);
 for(let i=0;i<9;i++){const g=new T.Group,m=new T.MeshBasicMaterial({color:['#ff9a4a','#6fd8cf','#f6d95c','#c79bff'][i%4],side:T.DoubleSide}),L=new T.Mesh(wg,m),R=new T.Mesh(wg,m);R.scale.x=-1;g.add(L,R);scene.add(g);const a=rand()*6.28,r=4+rand()*(FIELD[2]-7);FLIES.push({g,L,R,x:FIELD[0]+Math.cos(a)*r,z:FIELD[1]+Math.sin(a)*r,p:rand()*9,s:.5+rand()*.5})}}
let liveT=0;function live(dt){liveT+=dt;/* while the camera itself passes through an arch, the arch is not drawn */for(const g of GATES){const c=camera.position,off=!overview&&Math.abs(c.x-g.x)<3&&Math.abs(c.z-g.z)<1.7;if(off!==g.off){g.off=off;g.inst.setMatrixAt(g.i,off?NOTHING:g.m);g.inst.instanceMatrix.needsUpdate=true}}for(const q of treeGlow){if(q.v){const h=(liveT*q.v+q.p)%1,a=q.a+liveT*.25;q.m.position.set(Math.cos(a)*q.r,.2+h*4.2,Math.sin(a)*q.r);q.m.material.opacity=Math.sin(Math.PI*h)*q.o}else{const w=.85+.15*Math.sin(liveT*1.7+q.p);q.m.scale.setScalar(q.s*w);q.m.material.opacity=q.o*w}}GROUND.live(liveT,K.player.position);// Lift the painted hills behind the square, easing back to the original skyline outside town.
 sky.position.y=30+6*Math.max(0,Math.min(1,(32-Math.hypot(K.player.position.x,K.player.position.z))/16));
 sky.position.x=K.player.position.x;sky.position.z=K.player.position.z;/* the sky goes with the boy, so its painted edge is always far away */
 const near=K.player.position.z<-22;for(const f of FLIES){f.g.visible=near;if(!near)continue;const t=liveT*f.s+f.p,x=f.x+Math.sin(t)*2.6+Math.sin(t*2.3)*.7,z=f.z+Math.cos(t*.8)*2.2;f.g.rotation.y=Math.atan2(x-f.g.position.x,z-f.g.position.z);f.g.position.set(x,.95+Math.sin(t*1.7)*.4,z);const w=.25+Math.abs(Math.sin(liveT*13+f.p))*1.05;f.L.rotation.z=w;f.R.rotation.z=-w}}
/* where you may walk: the plaza and the road through the forest gate to the meadow */
/* the road ends (ground.js, with its .34 inner margin) at z -35.26, the field's round area begins at -35.6: this joins them, or the boy got stuck a little off the middle of the path */
const WALK=[[-17.66,-36.1,-14.34,-35]];
/* ways that are still closed: bumping into them says why, so the player is never just stuck */
const CLOSED=[[-48.6,5,'האזור הזה ייפתח בהמשך'],[15,5,'האזור הזה ייפתח בהמשך'],[0,28,'הדרך הזאת עוד סגורה. העיר מחכה לכם!']];let closedT=0;
/* CLAUDE-END city */
/* how much the camera should lift its eyes (0..1): in front of the ancient tree fully, in front of the houses partly, so roofs and the crown are seen */
const ease=(v,a,b)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)};
function gaze(x,z){const tree=ease(z,TREE.z+1.5,TREE.z+4)*(1-ease(z,TREE.z+13,TREE.z+16))*(1-ease(Math.abs(x-TREE.x),6,11)),row=ease(-z,3,8)*(1-ease(-z,17.5,19))*(1-ease(Math.abs(x-2),19,22)),homes=ease(x,22,26)*ease(-z,2,5)*(1-ease(-z,18,20));return Math.max(tree,row*.5,homes*.4)}
/* people, shop, wishes: town.js */
const GARDEN=window.KGARDEN(K,{lawn:GROUND.lawn,lawnAt:GROUND.lawnAt,mesh,box,cyl,sphere,prop,pave,loadTex,BUSHES,WALK,label,paved:GROUND.paved,chirp:()=>window.KSOUND&&KSOUND.play('chirp')});
window.KTRYALL=!window.KFAMILY;/* the try-out says so beside the friendship meter */const RACE=window.KRUNNER(K);/* the animal race: runner.js */const FOREST=window.KFOREST(K,RACE);/* Liri's forest race: forest.js */const LANES=window.KLANES_=window.KLANES(K,RACE,FOREST);/* her lane race, a trial: lanes.js */const YARD=window.KYARD(K,{/* the try-out opens everything in the yard too; delete it together with test: below */all:!window.KFAMILY&&(!/[?&]dev/.test(location.search)||/[?&]all/.test(location.search)),busy:()=>RACE.on||FOREST.on||LANES.on||(window.KMEM_&&window.KMEM_.on)});/* my yard: yard.js, opened from the menu */
const BTQ=window.KBOUTIQUE(K,{busy:()=>RACE.on||FOREST.on||LANES.on||YARD.on||MEMORY.on});window.KBOUTIQUE.go=(id,bag)=>{RACE.close();LANES.close();MEMORY.close();YARD.close();BTQ.close();BTQ.open(id,bag)};/* Savyon's shop: boutique.js */
const MEMORY=window.KMEM_=window.KMEMORY(K,RACE);/* the first small game: memory.js */
const PLAZA=window.KPLAZA(K,{BUSHES,fader,prop});const COURT=KCOURT.build(K,{kit:PLAZA.kit,BUSHES,BOXES,fader,prop,lawnAt:GROUND.lawnAt,loadTex});{PLAZA.STATIONS.push(COURT.station);const st=PLAZA.step;PLAZA.step=(dt,p)=>{st(dt,p);COURT.step(dt,p)};label('כיכר המשחקים',KCOURT.C[0],11.5,KCOURT.C[1],'כל המשחקים','#1f7d77').userData.mapOnly=true}/* the plaza and the two gates: plaza.js */
const TOWN=window.KTOWN(K,{plaza:PLAZA,mesh,box,cyl,sphere,BUSHES,BOXES,WALK,sky,cityFog,aniso,overview:()=>overview,garden:GARDEN,race:RACE,forest:FOREST,playing:()=>RACE.on||FOREST.on||LANES.on||YARD.on||MEMORY.on||BTQ.on,boutique:()=>BTQ.open(),memory:MEMORY,yard:()=>{if(overview)setOverview(false);YARD.open()},map:()=>setOverview(!overview),label,mapOnly:l=>l.userData.mapOnly=true});
/* from a window of a race to the yard and back: one place is closed before the other opens */window.KBOND.go={yard(){RACE.close();FOREST.close();LANES.close();YARD.open()},race(w){YARD.close();w==='market'?RACE.menu():LANES.open()}};
{const shut=()=>{RACE.close();LANES.close();MEMORY.close();YARD.close()};KBOARD.play=k=>{shut();if(k==='market')RACE.menu();else if(k==='lanes')LANES.open();else{const [,w,n]=k.split(':');MEMORY.go(w,{12:'s',24:'m',36:'l',48:'x'}[n]||'s')}};KBOARD.show=k=>{shut();RACE.board(k)}}
return {id:'city',ready(api){KOWN.ready(api);BTQ.ready(api);TOWN.ready(api);RACE.ready(api);FOREST.ready(api);LANES.ready(api);YARD.ready(api);MEMORY.ready(api);const go=()=>KTUT.start(api,{yard:()=>YARD.open(),race:RACE,memory:MEMORY});KOWN.need(api.save)?KOWN.choose(go):go()},tick:TOWN.tick,tap:TOWN.tap,canHome:TOWN.canHome,keepPos:TOWN.keepPos,camR:TOWN.camR,reset(){RACE.close();FOREST.close();LANES.close();YARD.close();MEMORY.close();BTQ.close();if(overview)setOverview(false);TOWN.reset()},town:TOWN.test,race:RACE,forest:FOREST,lanes:LANES,yard:YARD,memory:MEMORY,boutique:BTQ,gaze,plaza:PLAZA,court:COURT,view:PLAZA.view,ROUND:[[FIELD[0],FIELD[1],FIELD[2]-.6],[-36,5,4.55]],garden:GARDEN,
 get propTris(){return Math.round(TRIS)},init(L0){for(const l of LABELS)if(l.userData.mapOnly)l.visible=overview;/* the loading screen waits for every model (buildings, tree, people, props), so nothing pops in or is sent to the graphics card during the walk */let pend=1;const fin=()=>{if(--pend===0)L0.done()},L={load(u,ok,err){pend++;L0.load(u,g=>{try{ok(g)}finally{fin()}},()=>{try{err&&err()}finally{fin()}})}};for(const m of MODELS)swapModel(L,m);loadTree(L);loadStatue(L);TOWN.preload(L);loadProps(L,()=>{});fin()},BUSHES,BOXES,WALK,CLOSED,updateFaders,setOverview,get overview(){return overview},
 /* BEN'S TRY-OUT, 30.12, until he says otherwise: money without end and a start in the plaza every time (30.12 evening; before: beside the mayor, who now stands in the same view). To end it, delete this line */test:window.KFAMILY?null/* the family version plays by the real rules */:{money:999999,start:PLAZA.START},
 start:PLAZA.START,fountain:[0,0],get mapCam(){return K.player.position.z<-26?[[-16,46,-26],[-16,0,-56]]:K.player.position.x>26&&K.player.position.z>0?[[47,36,36],[47,0,7]]:K.player.position.x<-24?[[-36,36,34],[-36,0,5]]:(m=>[[m,58,34],[m,0,-4]])(camera.aspect<.8?Math.max(-12,Math.min(20,K.player.position.x)):0)},ground:GROUND,walk:GROUND.walk,back:GROUND.back,welcome:'ברוכים הבאים לקיפילו!'};
};
