/* The other animals in "my yard" (Ben, 31.12): whoever walks with us in the city lives here too. The same handles as the wolf (yard-wolf2.js), so yard.js does not know who it is.
   The dragon and the new panda came with the wolf's motions: they use the wolf's own file, with the names of their bones (KYARDRIG). The fox, the leopard and the rabbit have only walk, run and stand,
   so their poses are bent by numbers, as the first wolf's were: hips, back, neck, head, ears and tail, and last the four legs are solved so the paws stay where they stand.
   Nobody but the wolf has a mouth that opens. All of them blink. */
/* where the eyes are, in the model's own numbers (measured from the front): x0 = the middle of the face, x y = the middle of an eye, rx ry = its size, z = in front of this, c = the colour of the lid */
window.KYARDRIG={
 dragon:{eye:{x0:0,x:.130,y:.366,rx:.068,ry:.086,z:.66,c:[.2,.56,.3]},tip:[0,.19,.97],near:-.08,pace:{walk:1.25,run:5.5},map:{spine_02:'spine2',neck_04:'neck2',rearLegL_02:'rearUprL',rearLegR_02:'rearUprR'},neck:['neck1','neck2'],ear:['earR_01','earL_01'],tail:['tail_01','tail_02','tail1','tail2','tail_05','tail3','tail4']},
 panda:{eye:{x0:0,x:.128,y:.136,rx:.07,ry:.07,z:.66,c:[.42,.05,.008]},tip:[0,-.03,.93],near:.12,pace:{walk:1.22,run:5.2},map:{spine_02:'spine_03',neck1:'head',neck_04:'head',head:'head_01',frontUprL:'clavicleL',frontUprR:'clavicleR',rearLegL_02:'rearLegL_01',rearLegR_02:'rearLegR_01'},neck:['head'],ear:['head_04','head_06'],tail:['tail_01','tail1','tail2','tail3','tail_05']}};
/* eyelids painted over the eyes: from above when he blinks or sleeps, a little from below when he is happy */
window.KYARDLID=function(m,U,e){const f=v=>v.toFixed(4),n=v=>'vec3('+v.map(q=>q.toFixed(3)).join()+')';
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='uniform mat4 uBind;varying vec3 vB;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvB=(uBind*vec4(position,1.)).xyz;');
  s.fragmentShader='varying vec3 vB;uniform float uBlink,uSquint;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 if(vB.z>${f(e.z)}){vec2 e=vec2((abs(vB.x-(${f(e.x0)}))-${f(e.x)})/${f(e.rx)},(vB.y-(${f(e.y)}))/${f(e.ry)});if(dot(e,e)<1.){float arc=1.-e.x*e.x,top=mix(1.02,-.52,uBlink)+.1*arc,bot=mix(-1.05,-.46,uSquint)+.3*arc*uSquint;bool hi=uBlink>.03&&e.y>top,lo=uSquint>.03&&e.y<bot;
  if(hi||lo){float d=min(uBlink>.03?abs(e.y-top):1.,uSquint>.03?abs(e.y-bot):1.);diffuseColor.rgb=mix(vec3(.012,.01,.014),${n(e.c)}*mix(.8,1.08,smoothstep(-.6,.8,e.y)),smoothstep(.03,.1,d));}}}`)};m.customProgramCacheKey=()=>'yardlid'+e.x+e.y};
window.KYARDPET=function(T,gltf,pet){
'use strict';
const D=window.KYARDRIG[pet.id];if(gltf.animations.some(c=>c.name==='sit'))return window.KYARDWOLF2(T,gltf,{rig:D,scale:pet.scale*1.393});
const V=T.Vector3,Q=T.Quaternion,root=gltf.scene,g=new T.Group,in_=new T.Group,B={};let skin=null;g.add(in_);in_.add(root);root.traverse(e=>{if(e.isBone)B[e.name.replace(/[^A-Za-z0-9_]/g,'')]=e;if(e.isSkinnedMesh)skin=e});
{const s=pet.scale*1.393;in_.updateMatrixWorld(true);const b=new T.Box3().setFromObject(root,true);in_.scale.setScalar(s);in_.position.y=-.665-b.min.y*s}
const b=n=>B[n]||(console.warn('yard: no bone',n),new T.Bone);
const N={root:b('root'),hips:b('hips'),spine:b('spine_02'),chest:b('chest'),n1:b('neck1'),n2:b('neck2'),head:b('head'),earR:b('earR_01'),earL:b('earL_01'),tail:['tail_01','tail1','tail2','tail4','tail_05'].map(b)};
const LEG=[['frontLwrL','frontLegL_03','frontHorselinkL','frontToeL',1],['frontLwrR','frontLegR_03','frontHorselinkR','frontToeR',1],['rearUprL','rearLwrL','rearHorselinkL','rearFootL',0],['rearUprR','rearLwrR','rearHorselinkR','rearFootR',0]].map(l=>({a:b(l[0]),b:b(l[1]),c:b(l[2]),d:b(l[3]),front:l[4]}));
const m=skin.material,U={uBlink:{value:0},uSquint:{value:0},uBind:{value:new T.Matrix4().copy(skin.bindMatrix)}};m.metalness=0;m.metalnessMap=null;m.roughnessMap=null;m.roughness=.82;skin.frustumCulled=false;skin.castShadow=skin.receiveShadow=true;window.KYARDLID(m,U,D.eye);
/* ---------- moving ---------- */
const mx=new T.AnimationMixer(root),act={};for(const c of gltf.animations)act[c.name]=mx.clipAction(c);let cur='';
const wt={};let fadeT=.25;/* the weights are ours: with crossFadeTo two quick changes (walk, stand, walk) left almost no weight on anything, and the head jumped for one picture */
function play(n,rate=1,fade=.25){const a=act[n];if(!a)return;a.setEffectiveTimeScale(rate);if(cur===n)return;if(!(wt[n]>.01)){a.reset().setEffectiveTimeScale(rate).play();wt[n]=cur&&fade>0?.001:1}if(!fade)for(const k in wt)if(k!==n)wt[k]=0;cur=n;fadeT=fade||.25}
function weigh(dt){let sum=0;for(const k in wt){const v=wt[k];wt[k]=k===cur?Math.min(1,v+dt/fadeT):Math.max(0,v-dt/fadeT);sum+=wt[k]}for(const k in wt){if(wt[k]>0)act[k].setEffectiveWeight(wt[k]/(sum||1));else if(act[k].isRunning()){act[k].stop();delete wt[k]}}}
const _q=new Q,_q2=new Q,_q3=new Q,_a=new V,_b=new V,_c=new V,_t=new V,_n=new V,X=new V(1,0,0),Y=new V(0,1,0),Z=new V(0,0,1),gq=new Q;
/* turn a bone by q given in the world */
function turnW(e,q){e.parent.getWorldQuaternion(_q2);_q3.copy(_q2).invert();e.quaternion.premultiply(_q2).premultiply(q).premultiply(_q3);e.updateWorldMatrix(false,true)}
/* turn a bone around an axis of the animal: X nod, Y turn, Z tilt */
const _ax=new V,bend=(e,ax,a)=>{if(!a)return;_ax.copy(ax).applyQuaternion(gq);turnW(e,_q.setFromAxisAngle(_ax,a))};
/* what the body should do now. Numbers are eased toward the goal, so every change is soft */
const ZERO={down:0,back:0,pitch:0,arch:0,chest:0,look:0,nod:0,tilt:0,tailUp:.0,wag:0,wagSpeed:9,ears:0,jaw:0,lids:0,soft:0,ffwd:0,fwide:0,rfwd:0,rwide:0,lean:0,paw:0,even:0,plant:1,breath:1},now={...ZERO},goal={...ZERO},SPEED={wag:4,look:6,nod:6,tilt:5,plant:9,jaw:7,soft:5};let time=0,phase=0,blinkT=1.5;
function pose(p,snap){Object.assign(goal,ZERO,p);if(p.sad){/* no motion of their own for it: the head, the ears and the tail go down */goal.nod+=.55*p.sad;goal.ears+=.7*p.sad;goal.tailUp-=.7*p.sad;goal.wag*=1-p.sad}if(snap)Object.assign(now,goal)}
const foot=LEG.map(()=>({p:new V,q:new Q,h:new V,d:0}));
/* when the chest comes down the elbow must go back and up, or the forearm has no room and the paw is pushed off the ground. The upper arm turns until the forearm keeps most of its length; the same when the paw is far in front */
function elbow(l,f){const u=l.a.parent;u.getWorldPosition(_a);l.a.getWorldPosition(_b);const e=_b.distanceTo(f.h),r=Math.min(Math.max(e,f.d*.94),f.d*1.0);if(r===e)return;const lu=_a.distanceTo(_b),D=_a.distanceTo(f.h),an=Math.acos(Math.max(-1,Math.min(1,(lu*lu+D*D-r*r)/(2*lu*D))));_c.copy(f.h).sub(_a).normalize().applyAxisAngle(_n.copy(X).applyQuaternion(gq),an);turnW(u,_q.setFromUnitVectors(_b.sub(_a).normalize(),_c))}
function solve(l,f,hold){/* two bones and the angle between them; the lower part keeps its slope */l.a.getWorldPosition(_a);l.b.getWorldPosition(_b);l.c.getWorldPosition(_c);const la=_a.distanceTo(_b),lb=_b.distanceTo(_c),d=Math.min(_a.distanceTo(f.h),(la+lb)*.998);const u=_n.copy(_a).sub(_b),w=_t.copy(_c).sub(_b),th0=u.angleTo(w),th1=Math.acos(Math.max(-1,Math.min(1,(la*la+lb*lb-d*d)/(2*la*lb))));const ax=new V().crossVectors(u,w).normalize();if(ax.lengthSq()<.5)ax.copy(X).applyQuaternion(gq);turnW(l.b,_q.setFromAxisAngle(ax,th1-th0));l.c.getWorldPosition(_c);turnW(l.a,_q.setFromUnitVectors(_c.sub(_a).normalize(),_t.copy(f.h).sub(_a).normalize()));
 if(hold){l.c.parent.getWorldQuaternion(_q2);l.c.quaternion.copy(_q2.invert().multiply(f.q));l.c.updateWorldMatrix(false,true)}}
/* the mixer writes a bone only when its clip moves it, so the bones are first put back as the clip left them; otherwise the bending would pile up from picture to picture */
const PURE=skin.skeleton.bones.map(b=>({b,p:b.position.clone(),q:b.quaternion.clone()}));
function update(dt){time+=dt;for(const e of PURE){e.b.position.copy(e.p);e.b.quaternion.copy(e.q)}weigh(dt);mx.update(dt);for(const e of PURE){e.p.copy(e.b.position);e.q.copy(e.b.quaternion)}for(const k in now)now[k]+=(goal[k]-now[k])*(1-Math.exp(-dt*(SPEED[k]||4.5)));const n=now;g.updateWorldMatrix(true,true);g.getWorldQuaternion(gq);
 /* where the paws stand in the animation, before the body is bent */
 LEG.forEach((l,i)=>{const f=foot[i];l.c.getWorldPosition(f.h);l.c.getWorldQuaternion(f.q);f.d=l.a.getWorldPosition(_a).distanceTo(f.h);const s=i%2?-1:1;_t.set((l.front?n.fwide:n.rwide)*s,0,l.front?n.ffwd:n.rfwd).applyQuaternion(gq);f.h.add(_t);if(l.front&&i===1&&n.paw>0){_t.set(.02,.34*n.paw,.26*n.paw).applyQuaternion(gq);f.h.add(_t)}});
 /* even: in the animation one paw stands ahead of the other; for sitting and lying they come side by side */if(n.even>.01)for(const k of [0,2]){const a=foot[k].h,c=foot[k+1].h;_n.copy(Z).applyQuaternion(gq);const d=_t.copy(a).sub(c).dot(_n)*.5*n.even;a.addScaledVector(_n,-d);c.addScaledVector(_n,d);const lo=a.y<=c.y?foot[k]:foot[k+1],hi=lo===foot[k]?foot[k+1]:foot[k];hi.h.y+=(lo.h.y-hi.h.y)*n.even;hi.q.slerp(lo.q,n.even)}
 const breath=Math.sin(time*2.3)*n.breath;
 N.root.parent.worldToLocal(N.root.getWorldPosition(_a).add(_t.set(n.lean,-n.down+breath*.003,n.back).applyQuaternion(gq)));N.root.position.copy(_a);N.root.updateWorldMatrix(false,true);
 bend(N.hips,X,n.pitch);bend(N.spine,X,n.arch*.6+breath*.008);bend(N.chest,X,n.chest+breath*.012);
 bend(N.n1,Y,n.look*.3);bend(N.n1,X,n.nod*.35);bend(N.n2,Y,n.look*.3);bend(N.n2,X,n.nod*.3);bend(N.head,Y,n.look*.4);bend(N.head,X,n.nod*.35);bend(N.n2,Z,n.tilt*.35);bend(N.head,Z,n.tilt*.65);
 blinkT-=dt;if(blinkT<-.16)blinkT=2+Math.random()*3.5;U.uBlink.value=Math.max(n.lids,blinkT<0?Math.sin(-blinkT/.16*Math.PI):0);U.uSquint.value=n.lids>.05?Math.min(1,n.lids*1.1):0;
 const tw=Math.sin(time*1.7)*Math.max(0,Math.sin(time*.63)-.7)*.5;bend(N.earR,Z,n.ears+tw);bend(N.earL,Z,-n.ears);bend(N.earR,X,-Math.abs(n.ears)*.5);bend(N.earL,X,-Math.abs(n.ears)*.5);
 phase+=dt*n.wagSpeed;N.tail.forEach((e,i)=>{bend(e,X,n.tailUp*[.5,.35,.25,.12,.05][i]);bend(e,Y,Math.sin(phase-i*.62)*n.wag*[.34,.3,.3,.3,.32][i])});if(n.wag>.05)bend(N.hips,Y,Math.sin(phase+.6)*n.wag*.045);
 if(n.plant>.01)LEG.forEach((l,i)=>{if(l.front)elbow(l,foot[i]);solve(l,foot[i],true)})}
/* the end of the muzzle, carried by the head: where a ball or a cookie sits */
const mouth=new T.Group,TIP=new V(...D.tip);mouth.matrixAutoUpdate=false;mouth.matrix.copy(skin.skeleton.boneInverses[skin.skeleton.bones.indexOf(N.head)]);N.head.add(mouth);
return {g,root,skin,shells:[],bones:N,LEG,mx,play,pose,update,now,goal,U,get clip(){return cur},at(n,v){return N[n].getWorldPosition(v)},grip(v){mouth.updateWorldMatrix(true,false);return mouth.localToWorld(v.copy(TIP))},headQ(q){return N.head.getWorldQuaternion(q)}}};
