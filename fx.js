/* Kivora effects kit: energy, magic and hit effects drawn with small shaders, no picture files.
   const FX=KFX({T,scene,camera});  FX.update(dt) once a frame.
   Colours are mixed "premultiplied": part light, part paint, so an effect keeps its colour on a bright sunny floor
   (plain additive light turned pale and looked washed out). */
(function(){
window.KFX=function(env){
'use strict';const {T,scene,camera}=env;
const V=T.Vector3,uT={value:0};
const NOISE=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.6+vn(p*2.1+7.)*.28+vn(p*4.3+3.)*.12;}`;
const mix=o=>Object.assign(o,{transparent:true,depthWrite:false,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,side:T.DoubleSide,toneMapped:false});
/* every shader ends by calling out_(colour, strength, how much it covers what is behind) */
const OUT='void out_(vec3 c,float a,float k){a=clamp(a,0.,1.);if(a<.004)discard;gl_FragColor=vec4(c*a,a*k);}\n';
function shader(frag,uni,vert){return new T.ShaderMaterial(mix({uniforms:Object.assign({uT,uA:{value:0},uP:{value:0},uC:{value:new T.Color('#a985ff')},uS:{value:0}},uni||{}),
 vertexShader:vert||'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 vUv;uniform float uT,uA,uP,uS;uniform vec3 uC;\n'+NOISE+OUT+frag}))}
/* colours are written as they should look on the screen */
const C=h=>{const c=new T.Color();c.setStyle(h,T.LinearSRGBColorSpace);return c};
const PAL={moon:C('#9a6bff'),lilac:C('#cdb0ff'),ice:C('#46d8ff'),gold:C('#ffb52e'),white:C('#ffffff'),water:C('#bff4ff'),stone:C('#ffd9a0')};
const quad=new T.PlaneGeometry(1,1),flat=new T.PlaneGeometry(1,1);flat.rotateX(-Math.PI/2);
const put=(geo,m,order)=>{const o=new T.Mesh(geo,m);o.frustumCulled=false;o.visible=false;o.renderOrder=order||6;scene.add(o);return o};

/* ---- sparks: one draw call for all of them ---- */
const N=520,pp=new Float32Array(N*3),pc=new Float32Array(N*4),ps=new Float32Array(N*2),P=Array.from({length:N},()=>({on:false,p:new V,v:new V}));let pi=0;
const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pp,3));pg.setAttribute('aC',new T.BufferAttribute(pc,4));pg.setAttribute('aS',new T.BufferAttribute(ps,2));
const uH={value:800};
const pm=new T.ShaderMaterial(mix({uniforms:{uH},vertexShader:'attribute vec4 aC;attribute vec2 aS;varying vec4 vC;varying float vK;uniform float uH;void main(){vC=aC;vK=aS.y;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=aC.a<=0.?0.:clamp(aS.x*uH/max(.2,-m.z),1.,160.);}',
 fragmentShader:'varying vec4 vC;varying float vK;\n'+OUT+`void main(){vec2 q=gl_PointCoord*2.-1.;float d=length(q);if(d>1.)discard;float core=smoothstep(.34,0.,d),halo=pow(1.-d,2.4);
 float star=max(0.,1.-abs(q.x*q.y)*26.)*pow(1.-d,1.6);float a=mix(core+halo*.55,core+star*.9+halo*.3,vK);out_(mix(vC.rgb,vec3(1.),core*.85),a*vC.a,.55);}`}));
const points=new T.Points(pg,pm);points.frustumCulled=false;points.renderOrder=8;scene.add(points);
/* o: v velocity, g gravity, s size in metres, life, star 0..1, drag, pull (point it flies to) */
function spark(x,y,z,col,o={}){const q=P[pi];pi=(pi+1)%N;q.on=true;q.p.set(x,y,z);const v=o.v||[0,0,0];q.v.set(v[0],v[1],v[2]);q.g=o.g||0;q.s=o.s||.12;q.L=q.t=o.life||.6;q.c=col;q.star=o.star||0;q.drag=o.drag||0;q.pull=o.pull||null;q.y0=o.floor}
function burst(at,cols,n,o={}){for(let i=0;i<n;i++){const a=Math.random()*6.283,e=Math.random(),r=(o.pow||2)*(.35+.65*Math.random()),up=(o.up??1)*(.3+.9*Math.random());
 spark(at.x+Math.cos(a)*(o.r||.1),at.y+(Math.random()-.5)*(o.h||.2),at.z+Math.sin(a)*(o.r||.1),cols[i%cols.length],{v:[Math.cos(a)*r,up,Math.sin(a)*r],g:o.g??-3,s:(o.s||.14)*(.5+e),life:(o.life||.6)*(.6+.6*Math.random()),star:i%3?0:1,drag:o.drag??2.2,floor:o.floor})}}
function stepSparks(dt){let any=false;for(let i=0;i<N;i++){const q=P[i];if(!q.on){pc[i*4+3]=0;continue}any=true;q.t-=dt;if(q.t<=0){q.on=false;pc[i*4+3]=0;continue}
  const u=1-q.t/q.L;if(q.pull){q.p.lerp(q.pull,Math.min(1,dt*(2+u*16)))}q.v.y+=q.g*dt;if(q.drag)q.v.multiplyScalar(Math.exp(-q.drag*dt));q.p.addScaledVector(q.v,dt);if(q.y0!==undefined&&q.p.y<q.y0){q.p.y=q.y0;q.v.y*=-.35}
  pp[i*3]=q.p.x;pp[i*3+1]=q.p.y;pp[i*3+2]=q.p.z;pc[i*4]=q.c.r;pc[i*4+1]=q.c.g;pc[i*4+2]=q.c.b;pc[i*4+3]=Math.min(1,u*8)*(1-u*u);ps[i*2]=q.s*(1-.45*u);ps[i*2+1]=q.star}
 points.visible=any;if(any)for(const k in pg.attributes)pg.attributes[k].needsUpdate=true}

/* ---- ribbon: a strip that always turns its flat side to the camera (energy beam, trail behind the wolf) ---- */
const BEAM=`void main(){float x=abs(vUv.y*2.-1.),L=vUv.x;float n=fbm(vec2(L*uS-uT*5.,vUv.y*2.+uT*.7)),n2=fbm(vec2(L*uS*2.3-uT*9.,vUv.y*5.));
 float core=smoothstep(.2+.1*n2,0.,x),body=smoothstep(1.,.12,x+(n-.5)*.85),ends=smoothstep(0.,.05,L)*smoothstep(0.,.05,1.-L);
 vec3 c=mix(uC*.75,uC*1.25,n);c=mix(c,vec3(1.),core*.8);out_(c,(body*.95*(.5+n)+core)*ends*uA,.72);}`;
const TRAIL=`void main(){float x=abs(vUv.y*2.-1.),L=max(0.,1.-vUv.x/max(.06,uS));float n=fbm(vec2(L*3.+uT*2.6,vUv.y*3.));float w=smoothstep(1.,.05,x+(n-.5)*.7+vUv.x*.35);
 float core=smoothstep(.22,0.,x)*L*L;vec3 c=mix(uC,vec3(1.),core*.9);out_(c,(w*.75*(.4+n)+core)*L*uA,.5);}`;
function ribbon(n,frag,len){const g=new T.BufferGeometry(),pos=new Float32Array(n*6),uv=new Float32Array(n*4),ix=[];for(let i=0;i<n;i++){const u=i/(n-1);uv.set([u,0,u,1],i*4);if(i<n-1)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)}
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(ix);const m=shader(frag);m.uniforms.uS.value=len||3;const o=put(g,m,7),a=new V,b=new V,s=new V;
 o.userData.lay=(pts,w)=>{for(let i=0;i<n;i++){a.subVectors(pts[Math.min(n-1,i+1)],pts[Math.max(0,i-1)]);b.subVectors(camera.position,pts[i]);s.crossVectors(a,b);const l=s.length();s.multiplyScalar(l>1e-6?(typeof w==='function'?w(i/(n-1)):w)/2/l:0);const p=pts[i];pos.set([p.x-s.x,p.y-s.y,p.z-s.z,p.x+s.x,p.y+s.y,p.z+s.z],i*6)}g.attributes.position.needsUpdate=true};return o}

/* ---- flat and standing shapes ---- */
/* the moon seal on the floor: rings, ticks, an eight-point star and a crescent; it draws itself as uP goes 0..1 */
const SEAL=`float ln(float d,float w){return smoothstep(w,w*.25,abs(d));}
void main(){vec2 p=vUv*2.-1.;float r=length(p),a=atan(p.y,p.x);if(r>1.)discard;float g=uP;
 float draw=smoothstep(0.,.12,g*1.15-fract(a/6.2832+.25));
 float s=ln(r-.92,.028)+ln(r-.8,.014)*.8;float k=a+uT*.7;s+=step(.62,fract(k*3.8197))*smoothstep(.82,.835,r)*smoothstep(.905,.89,r)*.75;
 float st=0.;for(int i=0;i<2;i++){float o=float(i)*.7854-uT*.45;for(int j=0;j<4;j++){float b=o+float(j)*1.5708;st=max(st,ln(dot(p,vec2(cos(b),sin(b)))-.557,.014)*step(r,.79));}}
 s+=st*.75;vec2 q=p;float m=smoothstep(.3,.28,length(q))*smoothstep(.235,.26,length(q-vec2(.11,.05)));s+=m*.95;
 float fill=(1.-smoothstep(0.,.95,r))*.22+smoothstep(.55,.95,r)*.16;vec3 c=mix(uC,vec3(1.),clamp(s,0.,1.)*.55);out_(c,(clamp(s,0.,1.)*draw+fill)*uA,.75);}`;
const WAVE=`void main(){vec2 p=vUv*2.-1.;float r=length(p),a=atan(p.y,p.x);if(r>1.)discard;float n=fbm(vec2(a*3.,uP*3.))+.0;float R=.16+.8*(1.-pow(1.-uP,2.6)),w=.24*(1.-uP)+.03;
 float d=r-R+(n-.5)*.1;float ring=smoothstep(w,0.,abs(d))*step(d,w),edge=smoothstep(w*.28,0.,abs(d)),inn=smoothstep(R,0.,r)*.22;out_(mix(uC,vec3(1.),edge*.85),(ring*.75+edge+inn)*(1.-uP)*(1.-uP*.3)*uA*1.3,.6);}`;
/* a claw or moon slash: thick in the middle, pointed at the ends, drawn from one end to the other */
const SLASH=`void main(){vec2 p=vUv*2.-1.;float r=length(p),a=atan(p.y,p.x)/3.14159;/* arc on the right side, a in -.62...62 */
 float t=(a+.62)/1.24;if(t<0.||t>1.||r>1.)discard;float shape=sin(3.14159*t),w=uS*pow(shape,.8)+.004;float d=(.86-r);
 float in_=smoothstep(0.,.02,d)*smoothstep(w,w*.35,d);float head=smoothstep(uP*2.4-.0,uP*2.4-.25,t),tail=smoothstep(uP*2.2-1.35,uP*2.2-.75,t);
 float n=fbm(vec2(t*7.-uT*3.,d*18.));float core=smoothstep(w*.5,0.,d)*smoothstep(0.,.015,d);vec3 c=mix(uC,vec3(1.),core*.95);out_(c,in_*head*tail*(.55+.6*n+core)*uA,.7);}`;
const FLASH=`void main(){vec2 p=vUv*2.-1.;float r=length(p);if(r>1.)discard;float a=atan(p.y,p.x);float rays=pow(max(0.,sin(a*4.+uS)),14.)*.8+pow(max(0.,sin(a*7.-uS*2.)),20.)*.5;
 float g=pow(1.-r,2.2),core=smoothstep(.3*(1.-uP)+.02,0.,r);out_(mix(uC,vec3(1.),clamp(core+g*.45,0.,1.)),(core+g*.7+rays*pow(1.-r,1.5))*(1.-uP)*uA,.55);}`;
const PILLAR=`varying vec3 vN,vE,vO;void main(){float y=vUv.y,side=pow(abs(dot(normalize(vN),normalize(vE))),1.5);float n=fbm(vec2(abs(vUv.x-.5)*28.,y*2.2-uT*3.6)),n2=vn(vec2(abs(vUv.x-.5)*80.,y*3.-uT*7.));float a=pow(1.-y,1.5)*(.25+.75*smoothstep(.35,.8,n)+.4*smoothstep(.75,1.,n2));
 out_(mix(uC,vec3(1.),smoothstep(.6,.95,n)*.7+(1.-y)*.15),a*side*uA*1.25,.45);}`;
/* the energy ball: bright rim, light swirling inside, white heart */
const BALLV='varying vec2 vUv;varying vec3 vN,vE,vO;void main(){vUv=uv;vO=normalize(position);vec4 m=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vE=normalize(-m.xyz);gl_Position=projectionMatrix*m;}';
const BALL=`varying vec3 vN,vE,vO;void main(){float f=1.-max(0.,dot(normalize(vN),normalize(vE)));float s=vO.y*3.+atan(vO.z,vO.x)*1.6;
 float n=fbm(vec2(s-uT*1.8,vO.y*2.6+uT*.9)),v=smoothstep(.52,.72,n);float rim=pow(f,2.2),heart=smoothstep(.45,.0,f)*.4;
 vec3 c=mix(uC*.55,uC*1.15,n);c=mix(c,vec3(1.),clamp(v*.6+rim*.45+heart,0.,1.));out_(c,.72+.28*max(rim,v),1.);}`;
const GLOW=`void main(){vec2 p=vUv*2.-1.;float r=length(p);if(r>1.)discard;float g=pow(1.-r,2.);out_(mix(uC,vec3(1.),g*g*.5),g*uA,.4);}`;

const make=(geo,frag,n,order,v)=>Array.from({length:n},()=>put(geo,shader(frag,null,v),order));
const pools={seal:make(flat,SEAL,2,5),wave:make(flat,WAVE,6,5),slash:make(quad,SLASH,9,9),flash:make(quad,FLASH,4,9)};
const cylG=new T.CylinderGeometry(.62,.8,1,40,1,true);pools.pillar=make(cylG,PILLAR,2,7,BALLV);
const live=[];
/* starts a one-time shape; step(o,u) runs while u goes 0..1 */
function shot(kind,o){const L=pools[kind];let m=L.find(x=>!x.visible);if(!m){m=L.reduce((a,b)=>a.userData.u>b.userData.u?a:b);const i=live.findIndex(q=>q.m===m);if(i>=0)live.splice(i,1)}
 const U=m.material.uniforms;U.uC.value.copy(o.col||PAL.moon);U.uP.value=0;U.uA.value=o.a??1;U.uS.value=o.s??0;m.position.copy(o.at);m.rotation.set(0,0,0);m.scale.setScalar(o.size||1);if(o.flat)m.scale.x*=o.flat;m.visible=!o.wait;m.userData.u=0;
 live.push({m,U,t:-(o.wait||0),life:o.life||.5,roll:o.roll,face:kind==='slash'||kind==='flash',a:o.a??1,step:o.step});return m}
function stepShots(dt){for(let i=live.length-1;i>=0;i--){const q=live[i];q.t+=dt;if(q.t<0)continue;const u=q.t/q.life;if(u>=1){q.m.visible=false;live.splice(i,1);continue}q.m.visible=true;q.m.userData.u=u;q.U.uP.value=u;if(q.face){q.m.quaternion.copy(camera.quaternion);if(q.roll)q.m.rotateZ(q.roll)}q.step&&q.step(q.m,u,q.U)}}

/* ---- ready-made moments ---- */
const at_=new V;
/* the wolf's hit: three claw marks, a flash, a low wave and sparks. kind: 'hit' | 'crit' | 'skill' */
function hit(p,kind){
 const col=kind==='crit'?PAL.gold:kind==='skill'?PAL.moon:PAL.ice,big=kind==='skill'?1.9:kind==='crit'?1.45:1.1,flip=Math.random()<.5?1:-1;
 at_.set(p.x,.72,p.z);const toCam=new V().subVectors(camera.position,at_).setY(0).normalize().multiplyScalar(.75);at_.add(toCam);
 if(kind==='skill'){at_.y=1.3;shot('slash',{at:at_,size:2.75,s:.42,col,life:.55,roll:.5*flip,a:1});shot('slash',{at:at_,size:2.3,s:.34,col:PAL.lilac,life:.5,roll:.5*flip+Math.PI,wait:.09});
  const f=new V(p.x,1.6,p.z);const pl=shot('pillar',{at:f,col,life:.95,a:.95,step:(m,u,U)=>{m.scale.set(1.1+u*.5,3.4,1.1+u*.5);U.uA.value=Math.min(1,u*9)*(1-u)*1.1}});pl.scale.set(1.1,3.4,1.1);
  const s=new V(p.x,.035,p.z);shot('seal',{at:s,size:3.6,col,life:1.25,a:1,step:(m,u,U)=>{U.uP.value=Math.min(1,u*3.2);U.uA.value=1-Math.pow(u,3)}});
  shot('wave',{at:s.clone().setY(.05),size:5.6,col,life:.7});shot('wave',{at:s.clone().setY(.055),size:4,col:PAL.lilac,life:.6,wait:.14});
  burst(at_,[PAL.moon,PAL.lilac,PAL.white],46,{pow:4.6,up:3.4,g:-5,s:.2,life:.95,floor:.04});for(let i=0;i<22;i++){const a=Math.random()*6.28,r=.3+Math.random()*1.1;spark(p.x+Math.cos(a)*r,.1,p.z+Math.sin(a)*r,i%2?PAL.moon:PAL.lilac,{v:[0,1.4+Math.random()*2.6,0],s:.13,life:.9+Math.random()*.5,star:i%2})}}
 else{for(let i=0;i<3;i++){const side=new V(1,0,0).applyQuaternion(camera.quaternion).multiplyScalar((i-1)*.27*big*flip);shot('slash',{at:at_.clone().add(side).add(new V(0,(1-i)*.07,0)),size:1.55*big,flat:.42,s:.36,col,life:kind==='crit'?.42:.34,roll:.55*flip+(flip<0?Math.PI:0),wait:i*.028})}
  shot('wave',{at:new V(p.x,.05,p.z),size:2.9*big,col,life:.5,a:.85});burst(at_,[col,PAL.white,kind==='crit'?PAL.stone:PAL.ice],kind==='crit'?30:16,{pow:3.1*big,up:2.3*big,g:-7,s:.13*big,life:.55,floor:.04})}
 shot('flash',{at:at_,size:2.3*big,col,life:kind==='skill'?.34:.22,s:Math.random()*6});
}
function puff(p,col,n=14){at_.copy(p);burst(at_,[col,PAL.white],n,{pow:1.7,up:1.7,g:-3,s:.13,life:.6});shot('flash',{at:at_,size:1.5,col,life:.3,s:Math.random()*6})}

/* the stream from the boy's hands to the wolf. on 0..1 strength; reach 0..1 how far the head has flown */
const BN=34,main=ribbon(BN,BEAM,4),twins=[ribbon(BN,BEAM,3),ribbon(BN,BEAM,3)],mp=Array.from({length:BN},()=>new V),tp=Array.from({length:BN},()=>new V),midp=new V;
main.material.uniforms.uC.value.copy(PAL.moon);twins[0].material.uniforms.uC.value.copy(PAL.lilac);twins[1].material.uniforms.uC.value.copy(PAL.ice);
const hand=put(quad,shader(GLOW),8),ballM=shader(BALL,null,BALLV),ballG=new T.IcosahedronGeometry(1,3);ballM.uniforms.uC.value.copy(PAL.moon);
const handBall=put(ballG,ballM,7);hand.material.uniforms.uC.value.copy(PAL.moon);let bAcc=0;
function charge(p,k){handBall.visible=hand.visible=k>.01;if(!hand.visible)return;handBall.position.copy(p);handBall.scale.setScalar(.145*k*(1+.08*Math.sin(uT.value*22)));hand.position.copy(p);hand.quaternion.copy(camera.quaternion);hand.scale.setScalar(1.15*k);hand.material.uniforms.uA.value=.85*k}
function gather(p,dt){bAcc+=dt*60;while(bAcc>1){bAcc--;const a=Math.random()*6.28,e=(Math.random()-.3)*1.6,r=.8+Math.random()*.4;spark(p.x+Math.cos(a)*r,p.y+e*.6,p.z+Math.sin(a)*r,Math.random()<.5?PAL.moon:PAL.lilac,{s:.1,life:.42,pull:p,star:Math.random()<.3?1:0})}}
function beam(from,to,on,reach){const vis=on>.01;main.visible=twins[0].visible=twins[1].visible=vis;if(!vis)return;const t=uT.value;midp.copy(from).add(to).multiplyScalar(.5);midp.y=Math.max(from.y,to.y)+.24;
 for(let i=0;i<BN;i++){const u=i/(BN-1)*Math.max(.03,reach),a=1-u;mp[i].set(a*a*from.x+2*a*u*midp.x+u*u*to.x,a*a*from.y+2*a*u*midp.y+u*u*to.y,a*a*from.z+2*a*u*midp.z+u*u*to.z);const w=Math.sin(Math.PI*u);mp[i].y+=Math.sin(u*9-t*11)*.045*w}
 main.material.uniforms.uA.value=on;main.userData.lay(mp,.5*on);
 twins.forEach((o,k)=>{for(let i=0;i<BN;i++){const u=i/(BN-1),w=.13*Math.sin(Math.PI*u),f=u*7.5-t*10+k*Math.PI;tp[i].copy(mp[i]);tp[i].y+=Math.sin(f)*w;const x=Math.cos(f)*w;tp[i].x+=x*.8;tp[i].z+=x*.6}o.material.uniforms.uA.value=on;o.userData.lay(tp,.1*on)});
 if(Math.random()<.8){const q=mp[(Math.random()*BN)|0];spark(q.x,q.y,q.z,Math.random()<.5?PAL.lilac:PAL.moon,{v:[(Math.random()-.5)*1.2,(Math.random()-.2)*1.2,(Math.random()-.5)*1.2],s:.12,life:.45,star:1})}}

/* the light trail behind the leaping wolf */
const TN=18,trail=ribbon(TN,TRAIL),hist=Array.from({length:TN},()=>new V);let tA=0,tOn=false,tN=0;
function follow(p,on,col,w=.62){if(on){if(!tOn){tN=0;hist.forEach(h=>h.copy(p));trail.material.uniforms.uC.value.copy(col)}hist.unshift(hist.pop().copy(p));tN=Math.min(TN-1,tN+1);trail.material.uniforms.uS.value=tN/(TN-1);tA=1;if(Math.random()<.7)spark(p.x+(Math.random()-.5)*.4,p.y+(Math.random()-.5)*.5,p.z+(Math.random()-.5)*.4,col,{v:[0,.5,0],s:.13,life:.5,star:Math.random()<.4?1:0})}
 tOn=on;trail.visible=tA>.01;if(trail.visible){trail.material.uniforms.uA.value=tA;trail.userData.lay(hist,u=>w*(1-u*.75)*Math.min(1,.25+u*7))}}

/* the seal under the wolf while it is charged */
const under=put(flat,shader(SEAL),5);under.material.uniforms.uC.value.copy(PAL.moon);let uk=0;
function seal(p,want,dt){uk+=(want-uk)*(1-Math.exp(-dt*(want>uk?7:9)));under.visible=uk>.01;if(!under.visible)return;under.position.set(p.x,.034,p.z);under.scale.setScalar(2.5*(.6+.4*uk));const U=under.material.uniforms;U.uA.value=uk;U.uP.value=Math.min(1,uk*1.05);
 if(want>.5&&Math.random()<.55){const a=Math.random()*6.28,r=.9+Math.random()*.3;spark(p.x+Math.cos(a)*r,.05,p.z+Math.sin(a)*r,Math.random()<.6?PAL.moon:PAL.lilac,{v:[0,1+Math.random()*1.3,0],s:.11,life:.8,star:Math.random()<.4?1:0})}}

/* an energy ball for the boy to pick up */
function orb(){const g=new T.Group;g.visible=false;scene.add(g);const b=new T.Mesh(ballG,ballM);b.scale.setScalar(.17);b.renderOrder=7;g.add(b);const m=shader(GLOW);m.uniforms.uC.value.copy(PAL.moon);const h=new T.Mesh(quad,m);h.renderOrder=6;h.scale.setScalar(1.15);g.add(h);
 const r=put(flat,shader(`void main(){vec2 p=vUv*2.-1.;float r=length(p);if(r>1.)discard;float k=abs(r-.72),s=smoothstep(.09,0.,k);float a=atan(p.y,p.x);s*=.55+.45*step(0.,sin(a*3.+uT*2.));out_(mix(uC,vec3(1.),s*.4),(s+pow(1.-r,1.6)*.55)*uA,.7);}`),5);r.material.uniforms.uC.value.copy(PAL.moon);
 let acc=0;return {g,b,h,ring:r,tick(dt,fly){const t=uT.value;h.quaternion.copy(camera.quaternion);m.uniforms.uA.value=.8+.2*Math.sin(t*5);h.scale.setScalar(1.15+.1*Math.sin(t*5));b.scale.setScalar(.17*(1+.07*Math.sin(t*6)));
  acc+=dt*(fly?70:9);while(acc>1){acc--;const p=g.position,a=Math.random()*6.28;spark(p.x+Math.cos(a)*.2,p.y+(Math.random()-.5)*.3,p.z+Math.sin(a)*.2,Math.random()<.5?PAL.moon:PAL.lilac,{v:[0,fly?.1:.45,0],s:fly?.15:.09,life:fly?.4:.8,star:Math.random()<.4?1:0})}}}}

function update(dt){uT.value+=dt;uH.value=innerHeight*Math.min(2,devicePixelRatio||1)/(2*Math.tan(camera.fov*Math.PI/360));if(!tOn)tA=Math.max(0,tA-dt*3.2);stepSparks(dt);stepShots(dt)}
return {PAL,C,uT,spark,burst,shot,hit,puff,charge,gather,beam,follow,seal,orb,update};
};
/* a soft edge light on a character, in any colour: KFX.rim(material) returns {power,color}. Works together with the engine's vivid() */
KFX.rim=function(T,root){const u={uRimA:{value:0},uRimC:{value:new T.Color('#8a55ff')}};root.traverse(o=>{if(!o.isMesh)return;const m=o.material,old=m.onBeforeCompile,key=m.customProgramCacheKey();m.onBeforeCompile=sh=>{old(sh);Object.assign(sh.uniforms,u);sh.fragmentShader='uniform float uRimA;uniform vec3 uRimC;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float rf=1.-max(0.,dot(normalize(vViewPosition),normal));totalEmissiveRadiance+=uRimC*uRimA*(pow(rf,1.7)*2.6+.16);}')};m.customProgramCacheKey=()=>key+'rim';m.needsUpdate=true});return u};
})();
