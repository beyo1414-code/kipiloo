/* The new wolf (31.12, made in Meshy from the approved pictures) for "my yard". (The old wolf and yard-wolf.js left on 31.12.)
   KYARDWOLF2(T,gltf,o) -> {g, update(dt), pose, act, play, at, grip, headQ, LEG, ...}.
   The old wolf had three motions, so every pose was bent by numbers. This one came with real motions (sit, bow, eat, sniff, howl, sleep...): the pose is a mix of them,
   and on top of it only the head, the tail, the eyelids and the lifted paw are moved. */
window.KYARDWOLF2=function(T,gltf,o){
'use strict';
const RIG=o.rig||null/* another animal with the same motions: yard-pet.js */,V=T.Vector3,Q=T.Quaternion,S=o.scale||1.95,GROUND=.665,FWD=.37,root=gltf.scene,g=new T.Group,in_=new T.Group;g.add(in_);in_.add(root);in_.scale.setScalar(S);in_.position.set(0,-GROUND,FWD);
const B={};let skin=null;root.traverse(e=>{if(e.isBone)B[e.name.replace(/[^A-Za-z0-9_]/g,'')]=e;if(e.isSkinnedMesh)skin=e});const b=k=>{const n=RIG&&RIG.map[k]||k;return B[n]||(console.warn('yard: no bone',n),new T.Bone)};
const N={root:b('root'),hips:b('hips'),spine:b('spine_02'),chest:b('chest'),n1:b('neck1'),n2:b('neck_04'),head:b('head')},NECK=RIG?RIG.neck.map(n=>B[n]):[b('neck_01'),N.n1,b('neck2'),N.n2],NK=4/NECK.length,EAR=RIG?RIG.ear.map(n=>B[n]):[b('head_04'),b('head_08')],TAIL=RIG?RIG.tail.map(n=>B[n]):['tail_01','tail1','tail_03','tail2','tail3','tail4','tail_07'].map(b);
const LEG=['L','R'].map(s=>({a:b('frontUpr'+s),b:b('frontLwr'+s),c:b('frontHorselink'+s),d:b('frontToe'+s),front:1})).concat(['L','R'].map(s=>({a:b('rearLeg'+s+'_02'),b:b('rearLwr'+s),c:b('rearHorselink'+s),d:b('rearFoot'+s),front:0})));
/* ---------- the skin: the sharp pictures, and eyelids painted over the eyes ---------- */
const m=skin.material;if(!RIG){m.map=o.map;m.normalMap=o.normal}m.normalScale=new T.Vector2(.8,.8);m.metalness=0;m.roughness=.8;skin.frustumCulled=false;skin.castShadow=skin.receiveShadow=true;
const U={uSad:{value:0},uBlink:{value:0},uSquint:{value:0},uBind:{value:new T.Matrix4().copy(skin.bindMatrix)}};
/* places on the face in the model's own metres (measured from the front; the body stands .073 to the side in its own file, so .073 is added): the middle of an eye is .064 from the middle line, .512 high */
m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='uniform mat4 uBind;uniform float uSad;varying vec3 vB;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvB=(uBind*vec4(position,1.)).xyz;\n /* sad (31.12): his face is made with a smile, so the corners of the mouth are pulled down and its middle up, and the brows rise toward each other */\n if(uSad>.001&&vB.z>.12){float X=abs(vB.x+.078),dy=0.;vec2 a=vec2(X-MX,vB.y-MY)/vec2(.032,.027),b=vec2(X,vB.y-.402)/vec2(.026,.016),c=vec2(X-.034,vB.y-.563)/vec2(.026,.022),d=vec2(X-.098,vB.y-.556)/vec2(.026,.026);float k=smoothstep(.12,.2,vB.z);\n  dy=-MD*exp(-dot(a,a))+.007*exp(-dot(b,b))+.013*exp(-dot(c,c))-.015*exp(-dot(d,d));transformed+=(inverse(mat3(uBind))*vec3(0.,dy*k*uSad,0.));}'.replace(/MX/g,'.066').replace(/MY/g,'.438').replace(/MD/g,'.033'));
 s.fragmentShader='varying vec3 vB;uniform float uBlink,uSquint,uSad;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 {/* the dark hair keeps its blue in the warm light of the yard */float L=dot(diffuseColor.rgb,vec3(.3,.5,.2));diffuseColor.rgb=mix(diffuseColor.rgb*vec3(1.05,1.25,1.75)+vec3(.0,.002,.012),diffuseColor.rgb,smoothstep(.03,.16,L));}
 {vec2 e=vec2(abs(vB.x+.078)-.0645,vB.y-.512);if(vB.z>.19&&e.x*e.x/.00137+e.y*e.y/.00122<1.){float k=e.x/.037,arc=1.-k*k,top=mix(.036-uSad*(.013+.42*e.x),-.021,uBlink)*1.+.004*arc-.004*k*uBlink,bot=mix(-.04,-.017,uSquint)+.012*arc*uSquint;bool hi=(uBlink>.03||uSad>.03)&&e.y>top,lo=uSquint>.03&&e.y<bot;
  if(hi||lo){float d=min(uBlink>.03||uSad>.03?abs(e.y-top):1.,uSquint>.03?abs(e.y-bot):1.);vec3 lid=mix(vec3(.62,.5,.4),vec3(.78,.68,.56),smoothstep(-.02,.03,e.y));diffuseColor.rgb=mix(vec3(.01,.01,.02),lid,smoothstep(.0014,.0042,d));}}}`)};
m.customProgramCacheKey=()=>'yardwolf2';if(RIG)window.KYARDLID(m,U,RIG.eye);
/* ---------- motions ---------- */
const mx=new T.AnimationMixer(root),act={},wt={},gw={};for(const c of gltf.animations){if(c.name==='Pant')continue;/* only the face, see below */const a=act[c.name]=mx.clipAction(c);a.play();a.setEffectiveWeight(0);wt[c.name]=0}
/* one pose = motions with weights. hold: the motion stands between two of its moments (a deep bow, not the way into it) */
const HOLD={bow:[1.0,1.75]},MOOD={bow:{bow:1},sit:{sit:1},lie:{sit:1},sniff:{sniff:1},eat:{bow:1},push:{bow:1},pick:{bow:1},howl:{howl:1},cute:{cute:1},petted:{petted:1}},/* how far the chest goes down (the front legs give way, the paws stay), and how far the head does */LOW={eat:.5,push:.6,pick:.68,lie:.92},DOWN={eat:0,push:0,pick:.05,lie:-.75},/* the neck goes forward while the head stays level */OUT={eat:.7,push:1,pick:1.1},LVL=[1,0],ONCE={howl:1,cute:1,sniff:1};
/* 31.12, a trial: the model from ChatGPT with a mouth that opens and a tongue (branch wolf-mouth-lab, wolf-mouth.js). Without it (wolf2.glb) face is null and all stays as it was */
const face=!RIG&&window.createWolfMouth?createWolfMouth(skin,gltf.animations):null;let busy=false;
let base='',rate=1,fade=.25,mood='stand',mood0='',ref={},cur='',time=0,phase=0,blinkT=1.5,down=0,low=0,out=0,aim=0,high=.12;const TIP=RIG?new V(...RIG.tip):face?new V(-.077,.405,.316)/* between the jaws */:new V(-.077,.418,.335);
function play(n,r=1,f=.25){base=n;rate=r;fade=f||0;if(!f)snapW=true}let snapW=true;
/* what he is doing (the posture of yard.js) and the numbers that already belong to that posture; only what is added to them is bent here */
function act_(name,own){mood=name;ref=own||{}}
const ZERO={down:0,pitch:0,arch:0,chest:0,look:0,nod:0,tilt:0,tailUp:0,sad:0,wag:0,wagSpeed:9,ears:0,jaw:0,lids:0,lean:0,back:0,paw:0},now={...ZERO},goal={...ZERO},SPEED={wag:4,sad:2.6,look:6,nod:6,tilt:5,jaw:7};
function pose(p,snap){Object.assign(goal,ZERO,p);if(snap)Object.assign(now,goal)}
function mix(dt){for(const k in act)gw[k]=0;const walk=base==='Walking'||base==='Running';let M=null,k=1;{if(mood==='dip'){k=Math.min(1,Math.max(0,(goal.pitch||0)/.42));M=MOOD.pick}else if(!walk)M=RIG&&goal.sad>.3&&act.sad?{sad:1}:MOOD[mood]}/* dip: also on the run, when he takes the ball */
 const e_=1-Math.exp(-dt*(mood==='lie'?3.5:8)),to=L=>M===MOOD.pick?L.pick*k:!walk&&L[mood]||0;down+=(to(DOWN)-down)*e_;low+=(to(LOW)-low)*e_;out+=(to(OUT)-out)*e_;
 if(M){for(const n in M)gw[n]=M[n]*k*(walk?.65:1);const r=base||'wolf_idle';gw[r]=(gw[r]||0)+1-k*(walk?.65:1)}else gw[base||'wolf_idle']=1;
 if(mood!==mood0){if(ONCE[mood]&&act[Object.keys(MOOD[mood])[0]])act[Object.keys(MOOD[mood])[0]].time=0;mood0=mood}
 let sum=0,top='';const q=snapW?1:1-Math.exp(-dt*(walk?9:6.5));snapW=false;for(const n in act){wt[n]+=(gw[n]-wt[n])*q;if(wt[n]<.004&&!gw[n])wt[n]=0;sum+=wt[n];if(!top||wt[n]>wt[top])top=n}
 cur=top;for(const n in act){const a=act[n];a.setEffectiveWeight(wt[n]/(sum||1));a.setEffectiveTimeScale(HOLD[n]?0:n===base?rate:1);if(HOLD[n]){const [u,w]=HOLD[n];a.time=u+(w-u)*(.5-.5*Math.cos(time*.9))}}
 mx.update(dt)}
/* ---------- bending ---------- */
const _q=new Q,_q2=new Q,_q3=new Q,_ax=new V,_v=new V,_w=new V,gq=new Q,X=new V(1,0,0),Y=new V(0,1,0),Z=new V(0,0,1);
function bend(e,ax,a){if(!a)return;_ax.copy(ax).applyQuaternion(gq);_q.setFromAxisAngle(_ax,a);e.parent.getWorldQuaternion(_q2);_q3.copy(_q2).invert();e.quaternion.premultiply(_q2).premultiply(_q).premultiply(_q3);e.updateWorldMatrix(false,true)}
const PURE=skin.skeleton.bones.map(e=>({b:e,p:e.position.clone(),q:e.quaternion.clone()}));
function update(dt){time+=dt;for(const e of PURE){e.b.position.copy(e.p);e.b.quaternion.copy(e.q)}mix(dt);for(const e of PURE){e.p.copy(e.b.position);e.q.copy(e.b.quaternion)}
 for(const k in now)now[k]+=(goal[k]-now[k])*(1-Math.exp(-dt*(SPEED[k]||4.5)));const n=now,d=k=>n[k]-(ref[k]||0);g.updateWorldMatrix(true,true);g.getWorldQuaternion(gq);
 const free=1-(wt.sleep||0)-(wt.howl||0)*.8-(wt.cute||0)*.9-(wt.sniff||0)*.8,nod=(mood==='dip'?0:Math.max(-.6,Math.min(.6,d('nod')*.8)))*free+down,look=n.look*free,tilt=n.tilt*free;
 bend(N.chest,X,(mood==='dip'?0:d('chest'))*.5+Math.sin(time*2.3)*.01);bend(N.spine,X,(mood==='dip'?0:d('arch'))*.6);
 if(low>.01){/* the paws keep their height: each front leg turns forward until its paw is where it was */const y=[0,1].map(i=>LEG[i].d.getWorldPosition(_v).y);bend(N.spine,X,low);for(let i=0;i<2;i++){const l=LEG[i];if(i===1&&n.paw>.01)continue;let a=0;bend(l.a,X,-low*1.15);for(let q=0;q<7;q++){l.d.getWorldPosition(_v);const er=_v.y-y[i];if(Math.abs(er)<.004)break;l.a.getWorldPosition(_w);const arm=Math.max(.12,Math.abs(_w.distanceTo(_v)));a=Math.max(-.35,Math.min(.35,er/arm));bend(l.a,X,a)}/* the paw itself stays flat */bend(l.d,X,low*.55)}}
 for(const e of NECK){bend(e,X,(nod*.2+out*.25)*NK);bend(e,Y,look*.15*NK)}bend(N.head,X,nod*.2-out*.75-LVL[mood==='lie'?1:0]*low);bend(N.head,Y,look*.4);bend(N.n2,Z,tilt*.35);bend(N.head,Z,tilt*.6);
 /* the mouth comes exactly to the height of the thing on the ground: the neck gives the last bit */
 const need=mood==='dip'?Math.min(1,Math.max(0,(goal.pitch||0)/.42)):mood==='pick'?1:0;aim+=(need>.45?Math.min(1-aim,dt*5):-Math.min(aim,dt*2.6));{const to=need>.45?mood==='pick'?.12:.07+(1.05-need)*.62:high;high=aim<.05?to:to<high?to:Math.min(to,high+dt*1.6)}
 if(aim>.02){let all=0;for(let q=0;q<4;q++){mouth.updateWorldMatrix(true,false);mouth.localToWorld(_v.copy(TIP));N.n1.getWorldPosition(_w);const a=Math.max(-.7-all,Math.min(.9-all,(_v.y-high)/Math.max(.18,Math.hypot(_v.x-_w.x,_v.z-_w.z))));if(Math.abs(a)<.01)break;all+=a;bend(N.n1,X,a)}/* coming and going softly: only a part of it */const s_=aim*aim*(3-2*aim);bend(N.n1,X,-all*(1-s_))}
 const tw=Math.sin(time*1.7)*Math.max(0,Math.sin(time*.63)-.7)*.5;bend(EAR[0],Z,-n.ears*.8-tw);bend(EAR[1],Z,n.ears*.5);bend(EAR[0],X,-Math.abs(n.ears)*.4);/* sad: both ears lie back and to the sides */if(n.sad>.01){bend(EAR[1],Z,.62*n.sad);bend(EAR[1],X,-.4*n.sad);bend(EAR[0],Z,-.3*n.sad);TAIL.forEach((e,i)=>bend(e,X,-.09*n.sad))}U.uSad.value=n.sad;
 phase+=dt*n.wagSpeed;TAIL.forEach((e,i)=>bend(e,Y,Math.sin(phase-i*.45)*n.wag*(.2-.012*i)*(1-(wt.sleep||0))));if(n.wag>.05)bend(N.hips,Y,Math.sin(phase+.6)*n.wag*.03*(1-(wt.sleep||0)));
 if(n.paw>.01){const l=LEG[1];bend(l.a,X,-1.25*n.paw);bend(l.b,X,-.35*n.paw);bend(l.c,X,.55*n.paw)}
 blinkT-=dt;if(blinkT<-.16)blinkT=2+Math.random()*3.5;U.uBlink.value=Math.max(n.lids,wt.sleep>.5?1:0,blinkT<0?Math.sin(-blinkT/.16*Math.PI):0);U.uSquint.value=Math.min(1,Math.max(0,n.lids-.05)*1.1);
 /* he howls with an open mouth while his head is up; asleep it is shut; no panting while he eats, holds or takes something */
 if(face){const h=act.howl?act.howl.time/5:0,cry=(wt.howl||0)*Math.max(0,Math.min(1,(h-.42)*9,(.86-h)*9))*.5,shut=(wt.sleep||0)>.4;face.update(dt,shut?0:Math.max(n.jaw,cry),busy||shut||(wt.howl||0)>.3||DOWN[mood]!==undefined||mood==='dip'||n.lids>.5)}}
/* the end of the muzzle, carried by the head: where a ball or a cookie sits */
const mouth=new T.Group;mouth.matrixAutoUpdate=false;mouth.matrix.copy(skin.skeleton.boneInverses[skin.skeleton.bones.indexOf(N.head)]);N.head.add(mouth);
return {face,set busy(v){busy=v},/* metres a second that his steps are made for */pace:RIG?RIG.pace:{walk:1.37,run:5.9},/* his neck is shorter: he stands this much nearer to the bowl */near:RIG?RIG.near:.13,g,root,skin,shells:[],bones:N,LEG,mx,play,pose,act:act_,update,now,goal,U,wt,sink:0,extra:['howl','cute'],get clip(){return cur},at(n,v){return N[n].getWorldPosition(v)},grip(v){mouth.updateWorldMatrix(true,false);return mouth.localToWorld(v.copy(TIP))},headQ(q){return N.head.getWorldQuaternion(q)}}};
