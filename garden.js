/* Kivora garden, stream and small life. KGARDEN(K,H) is called by world-city.js.
   Garden: west of the plaza, the ancient tree on an island in a ring of water, two bridges, a round path, bands of flowers.
   Stream: runs south of the plaza, with a bridge on the way in. Everything south of a walking area is low, because the camera stands there. */
window.KGARDEN=function(K,H){
'use strict';
const {T,scene,mat,rand}=K,{mesh,box,cyl,sphere,prop,pave,loadTex,BUSHES,WALK,label}=H;
const G=[-36,5],uT={value:0};
/* ---------- water ---------- aE = distance to the bank in metres: light and foamy at the edge, deep in the middle */
const water=new T.MeshStandardMaterial({color:'#ffffff',roughness:.35,metalness:0});
water.onBeforeCompile=s=>{s.uniforms.uT=uT;s.uniforms.cD={value:new T.Color('#1b8f9f')};s.uniforms.cL={value:new T.Color('#63d3cb')};s.vertexShader='attribute float aE;varying float vE;varying vec2 vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvE=aE;vP=(modelMatrix*vec4(position,1.)).xz;');
 s.fragmentShader=`varying float vE;varying vec2 vP;uniform float uT;uniform vec3 cD,cL;
vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
float cell(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=h2(i+g);o=.5+.42*sin(uT*.9+6.28*o);float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
`+s.fragmentShader.replace('#include <map_fragment>',`vec2 q=vP+vec2(uT*.22,sin(uT*.5+vP.x*.6)*.12);float c1=cell(q*.95),c2=cell(q*1.9+7.);
float wob=sin(vP.x*2.3+uT*1.4)*.05+sin(vP.y*3.1-uT*1.1)*.05;float e=vE+wob;vec3 w=mix(cL,cD,smoothstep(.15,1.5,e));
w=mix(w,vec3(.72,.97,.95),(1.-smoothstep(.02,.1,c1))*.5);w=mix(w,vec3(.8,1.,.97),(1.-smoothstep(.02,.09,c2))*.18);
w=mix(w,vec3(.93,1.,.98),1.-smoothstep(.1,.17,e));w=mix(w,vec3(.85,.98,.95),(smoothstep(.27,.3,e)-smoothstep(.33,.37,e))*.55);diffuseColor.rgb=w;`)};
water.customProgramCacheKey=()=>'water';
const sand=mat('#cdb98c'),wood=mat('#9a6638'),wood2=mat('#7a4d2b'),gold=mat('#d9a94a',.5);
function strip(pts,wid,y,m,ring){/* pts: middle line; wid(i): width */const N=pts.length,A=6,v=[],e=[],ix=[];for(let i=0;i<N;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(N-1,i+1)],l=Math.hypot(b.x-a.x,b.z-a.z),nx=-(b.z-a.z)/l,nz=(b.x-a.x)/l,w=wid(i);for(let k=0;k<=A;k++){const u=k/A*2-1;v.push(pts[i].x+nx*u*w/2,y,pts[i].z+nz*u*w/2);e.push((1-Math.abs(u))*w/2);if(i<N-1&&k<A){const p=i*(A+1)+k;ix.push(p,p+1,p+A+1,p+1,p+A+2,p+A+1)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('normal',new T.Float32BufferAttribute(v.map((_,i)=>i%3===1?1:0),3));g.setAttribute('aE',new T.Float32BufferAttribute(e,1));g.setIndex(ix);m.side=T.DoubleSide;const o=new T.Mesh(g,m);o.receiveShadow=true;scene.add(o);return o}
const curve=new T.CatmullRomCurve3([[-64,25],[-51,20.5],[-39,21.6],[-27,20.6],[-14,19.9],[0,19.4],[12,19.8],[22,21.8],[33,26],[46,31],[66,34]].map(p=>new T.Vector3(p[0],0,p[1]))),RP=curve.getSpacedPoints(110);
const rw=i=>3.7+.5*Math.sin(i*.35)+.35*Math.sin(i*.83+1);strip(RP,i=>rw(i)+1.1+.3*Math.sin(i*1.7),-.010,sand);strip(RP,rw,.004,water);
const ringPts=[];for(let i=0;i<=80;i++){const a=i/80*6.2832;ringPts.push(new T.Vector3(G[0]+Math.sin(a)*5.7,0,G[1]+Math.cos(a)*5.7))}
/* the ring closes on itself, so its two ends are given the same direction */
function closed(w,y,m){const o=strip(ringPts,()=>w,y,m),p=o.geometry.attributes.position;for(let k=0;k<7;k++){const u=k/6*2-1,r=5.7-u*w/2;for(const i of [0,80])p.setXYZ(i*7+k,G[0],y,G[1]+r)}return o}
closed(2.9,-.006,mat('#cdb98c'));closed(2.3,.004,water);
/* ---------- bridges: flat boards (the boy walks at floor height) between two bowed rails ---------- */
function bridge(x,z,len,w,rot){const g=new T.Group;g.position.set(x,0,z);g.rotation.y=rot;scene.add(g);const n=Math.round(len/.34);for(let i=0;i<n;i++)mesh(box,i%3===1?wood2:wood,g,0,.022+(i%2)*.004,-len/2+(i+.5)*len/n,w,.05,len/n-.04,false);
 for(const s of [-1,1]){const c=new T.QuadraticBezierCurve3(new T.Vector3(s*w/2,.34,-len/2-.15),new T.Vector3(s*w/2,1.02,0),new T.Vector3(s*w/2,.34,len/2+.15)),t=new T.Mesh(new T.TubeGeometry(c,14,.065,7),wood2);g.add(t);mesh(box,wood2,g,s*w/2,.06,0,.14,.14,len+.2,false);
  for(let i=0;i<=4;i++){const p=c.getPoint(i/4),end=i%4===0;mesh(cyl,end?wood2:wood,g,p.x,p.y/2+(end?.08:0),p.z,end?.1:.045,p.y+(end?.16:0),end?.1:.045,false);if(end)mesh(sphere,gold,g,p.x,p.y+.22,p.z,.1,.1,.1,false)}}}
bridge(.0,19.4,5.2,3.5,0);bridge(G[0],G[1]+5.7,3.3,2.5,0);bridge(G[0]+5.7,G[1],3.3,2.5,Math.PI/2);
for(let i=0;i<44;i++){const a=i/44*6.2832,near=q=>Math.abs(Math.atan2(Math.sin(a-q),Math.cos(a-q)))<.29;if(near(0)||near(Math.PI/2))continue;BUSHES.push([G[0]+Math.sin(a)*5.7,G[1]+Math.cos(a)*5.7,.92])}
/* ---------- garden ground ---------- */
const disc=(r0,r1,y,m)=>{const o=new T.Mesh(r0?new T.RingGeometry(r0,r1,72):new T.CircleGeometry(r1,72),m);o.rotation.x=-Math.PI/2;o.position.set(G[0],y,G[1]);o.receiveShadow=true;scene.add(o);return o};
const isle=disc(0,4.35,-.008,H.lawn);H.lawnAt(G[0],G[1],4.25,420,(x,z)=>Math.hypot(x-G[0],z-G[1])>2.4);
for(const r of [4.35,7.05]){const o=new T.Mesh(new T.TorusGeometry(r,.1,6,72),mat('#d9c6a2'));o.rotation.x=Math.PI/2;o.position.set(G[0],.03,G[1]);o.receiveShadow=true;scene.add(o)}
/* ---------- flowers: bands of colour round the path, swaying a little ---------- */
function merge(parts){/* [geometry, colour, matrix] into one coloured geometry */const P=[],N=[],C=[],c=new T.Color();for(const [g0,col,m] of parts){const g=(g0.index?g0.toNonIndexed():g0.clone());if(m)g.applyMatrix4(m);c.set(col);P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)C.push(c.r,c.g,c.b)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));return g}
const M4=(x,y,z,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz));
/* every clump is one picture of Ben's flower model, taken from the game camera's angle (flowers.webp: 8 looks). The camera never turns, so it reads as the model at a thousandth of the cost */
{const FL=[],D=Math.PI*2,put=(x,z,h)=>{if(H.paved(x,z)>1)FL.push([x,z,h*1.75])};/* never on the paving or through the fence */
 /* six beds behind the fence of the round path */
 for(const [r,n] of [[10.75,62],[11.55,66],[12.35,70]])for(let i=0;i<n;i++){const a=(i+(r*7%1))/n*D,q=(a*6/D)%1,e=Math.min(Math.abs(Math.atan2(Math.sin(a-D/4),Math.cos(a-D/4))),Math.abs(Math.atan2(Math.sin(a+D/4),Math.cos(a+D/4))));if(e<.3||q<.07||q>.93)continue;put(G[0]+Math.sin(a)*r,G[1]+Math.cos(a)*r,.5+rand()*.16)}
 /* along the plaza (outside its fence) and the stream */
 for(const s of [-1,1]){for(let i=0;i<22;i++){const a=s*(.3+i*.045),r=14.1+(i%3)*.62;put(Math.sin(a)*r,Math.cos(a)*r,.46+rand()*.14)}for(let i=0;i<7;i++)put(s*(4.4+i*.72),16.9+rand()*.35,.45+rand()*.12)}
 const g=new T.PlaneGeometry(1,1);g.translate(0,.43,0);g.rotateX(-.22);{const n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,.94,.34)}
 const m=new T.MeshStandardMaterial({map:loadTex('assets/flowers.webp',1,1,T.ClampToEdgeWrapping),alphaTest:.45,roughness:1,emissive:'#ffffff',emissiveIntensity:.13});m.emissiveMap=m.map;m.onBeforeCompile=q=>{q.uniforms.uT=uT;q.vertexShader='attribute float aK;uniform float uT;\n'+q.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n{float fl=fract(aK)>.25?1.-uv.x:uv.x;float kk=floor(aK);vec2 o=vec2((mod(kk,4.)+fl)/4.,((kk<4.?1.:0.)+uv.y)/2.);vMapUv=o;vEmissiveMapUv=o;}').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.x+=sin(uT*1.4+instanceMatrix[3].x*.8+instanceMatrix[3].z*.5)*position.y*.045;')};
 const sh=new T.MeshBasicMaterial({color:'#1d3310',transparent:true,opacity:.3,depthWrite:false}),sg=new T.CircleGeometry(.36,14);sg.rotateX(-Math.PI/2);
 for(const f of [q=>q[0]<-22,q=>q[0]>=-22]){const P=FL.filter(f).sort((a,b)=>b[1]-a[1]),o=new T.InstancedMesh(g.clone(),m,P.length),c=new T.InstancedMesh(sg,sh,P.length),k=new Float32Array(P.length);P.forEach(([x,z,h],i)=>{k[i]=((rand()*8)|0)+(rand()<.5?.5:.0);const w=h*(.95+rand()*.12);o.setMatrixAt(i,new T.Matrix4().makeScale(w,h,w).setPosition(x,-.03,z));c.setMatrixAt(i,new T.Matrix4().makeScale(h,1,h*.6).setPosition(x-.04,-.013,z-.05))});o.geometry.setAttribute('aK',new T.InstancedBufferAttribute(k,1));m.side=T.DoubleSide;o.receiveShadow=false;o.computeBoundingSphere();c.computeBoundingSphere();scene.add(c,o)}}
/* reeds and water lilies */
{const bl=new T.ConeGeometry(.03,1,4),R=[];for(const [x,z] of [[-21,18.2],[-17.5,22.3],[-10.5,21.9],[5.4,17.4],[13.5,17.7],[18.5,22.7],[-31,23.6],[-44,19],[27,21.6]])for(let i=0;i<9;i++)R.push([x+(rand()-.5)*1.5,z+(rand()-.5)*.6,.5+rand()*.6]);const o=new T.InstancedMesh(bl,mat('#6c9a43'),R.length);R.forEach(([x,z,h],i)=>o.setMatrixAt(i,M4(x,h/2-.02,z,1,h,1,(rand()-.5)*.25,0,(rand()-.5)*.25)));o.computeBoundingSphere();scene.add(o);
 const pad=new T.CircleGeometry(.24,14,.3,5.7);pad.rotateX(-Math.PI/2);const P=[];for(const [x,z] of [[-7,20.4],[-6.3,19.9],[-12.4,19.2],[7.3,20.2],[8,19.5],[14.5,20.9],[-24,21.2]])P.push([x,z]);for(const a of [.75,.95,2.3,2.6,3.6,4.4,5.3,5.5])P.push([G[0]+Math.sin(a)*(5.5+rand()*.5),G[1]+Math.cos(a)*(5.5+rand()*.5)]);
 const pi=new T.InstancedMesh(pad,mat('#4f9f4a'),P.length);P.forEach(([x,z],i)=>pi.setMatrixAt(i,M4(x,.022,z,.9+rand()*.5,1,.9+rand()*.5,0,rand()*6,0)));pi.computeBoundingSphere();scene.add(pi);
 const lp=[];const pt=new T.SphereGeometry(.07,5,4);for(let i=0;i<7;i++){const a=i*.898;lp.push([pt,i%2?'#ffd0e4':'#ff9fc6',M4(Math.sin(a)*.075,.05,Math.cos(a)*.075,.7,.55,1.3,-.6,a,0)])}lp.push([pt,'#ffdf6b',M4(0,.08,0,.7)]);const lg=merge(lp),lm=new T.MeshStandardMaterial({vertexColors:true,roughness:.8}),Q=P.filter((_,i)=>i%2===0),li=new T.InstancedMesh(lg,lm,Q.length);Q.forEach(([x,z],i)=>li.setMatrixAt(i,M4(x+.05,.03,z,1.25)));li.computeBoundingSphere();scene.add(li)}
/* ready props */
for(const a of [2.35,3.93]){const x=G[0]+Math.sin(a)*10.6,z=G[1]+Math.cos(a)*10.6;prop('bench',x,z,1.15,a+Math.PI);BUSHES.push([x,z,.8])}
for(const a of [2.0,2.75,3.53,4.28])prop('lantern',G[0]+Math.sin(a)*13.1,G[1]+Math.cos(a)*13.1,3.3,0);
for(let i=0;i<26;i++){const a=1.95+i/25*2.4;prop(i%4===2?'blooms':'bush',G[0]+Math.sin(a)*13.4,G[1]+Math.cos(a)*13.4,i%4===2?.7:.95+rand()*.3,rand()*6)}
[[-46.5,-10,4.4],[-41,-12.6,5],[-35.6,-11.6,4.3],[-29.8,-12.8,4.8],[-25,-9.6,4.2]].forEach(([x,z,h],i)=>prop(i%2?'tree':'blossom',x,z,h,i*1.9));[[-51,-6,5.2],[-38,-17,6],[-32.4,-17.5,5.6],[-44,-17,6]].forEach(([x,z,h],i)=>prop('pine',x,z,h,i));
for(const [x,z,h] of [[-19.6,18,.45],[-3.2,17.2,.4],[3.3,21.9,.42],[10.4,22,.5],[16.8,18.6,.45],[-13.2,17.5,.4],[-34.6,19.2,.5],[-40.8,23.8,.6],[22.4,24.6,.5],[-26.6,18.3,.4]])prop('rocks',x,z,h,x);
label('גן העץ העתיק',G[0],10.6,G[1],null,'#4b7a3a').userData.mapOnly=true;
/* ---------- ducks ---------- */
const DM=new T.MeshStandardMaterial({vertexColors:true,roughness:.8});
function duck(a,b,k){const s=new T.SphereGeometry(1,10,8),g=merge([[s,a,M4(0,.1,0,.17,.13,.26)],[s,a,M4(0,.17,-.24,.07,.06,.1,.6)],[s,b,M4(0,.33,.17,.1,.1,.105)],[s,b,M4(0,.22,.16,.065,.12,.065)],[new T.ConeGeometry(.05,.13,6),'#f39a2b',M4(0,.31,.3,1,1,.6,1.57)],[s,'#1c1c22',M4(.075,.36,.23,.016)],[s,'#1c1c22',M4(-.075,.36,.23,.016)],[s,b,M4(.15,.13,-.03,.04,.08,.17)],[s,b,M4(-.15,.13,-.03,.04,.08,.17)]]);const o=new T.Mesh(g,DM);o.scale.setScalar(k);scene.add(o);return o}
const DUCKS=[{o:duck('#fffaf0','#fffaf0',1.25),l:[.36,.485],s:.012},{o:duck('#b98a5a','#3f8f63',1.2),l:[.37,.48],s:.01,p:2},{o:duck('#ffdf63','#ffdf63',.75),l:[.375,.478],s:.01,p:2.35},{o:duck('#fffaf0','#fffaf0',1.2),l:[.525,.66],s:.011,p:1},{o:duck('#ffdf63','#ffdf63',.75),l:[.53,.65],s:.011,p:1.4},{o:duck('#b98a5a','#3f8f63',1.15),ring:[2.05,5.85],s:.05},{o:duck('#ffdf63','#ffdf63',.72),ring:[2.05,5.8],s:.05,p:.3}];
const _p=new T.Vector3,_n=new T.Vector3;
function ducks(t){for(const d of DUCKS){const u=t*d.s*(d.ring?1:6)+(d.p||0),k=.5-.5*Math.cos(u),dir=Math.sin(u);let a;if(d.ring){a=d.ring[0]+(d.ring[1]-d.ring[0])*k;_p.set(G[0]+Math.sin(a)*5.7,0,G[1]+Math.cos(a)*5.7);a=a+(dir>0?Math.PI/2:-Math.PI/2)}else{const q=d.l[0]+(d.l[1]-d.l[0])*k;curve.getPointAt(q,_p);curve.getTangentAt(q,_n);a=Math.atan2(_n.x,_n.z)+(dir>0?0:Math.PI);_p.z+=.5*Math.sin(u*3)}
 d.a=d.a===undefined?a:d.a+Math.atan2(Math.sin(a-d.a),Math.cos(a-d.a))*.05;d.o.position.set(_p.x,.0+Math.sin(t*2+(d.p||0)*5)*.012,_p.z);d.o.rotation.set(0,d.a,Math.sin(t*2.6+(d.p||0))*.05)}}
/* ---------- small birds on the plaza: they peck, and fly off when the boy comes close ---------- */
const BIRDS=[];{const s=new T.SphereGeometry(1,8,6);const wing=new T.Shape();wing.moveTo(0,-.06);wing.quadraticCurveTo(.2,-.1,.3,.02);wing.quadraticCurveTo(.14,.1,0,.08);const wg=new T.ShapeGeometry(wing,4);wg.rotateX(-Math.PI/2);
 ['#6fa8d8','#f3a35b','#fff3df','#6fa8d8','#f07f7f','#fff3df','#f3a35b'].forEach((c,i)=>{const g=new T.Group,b=new T.Mesh(merge([[s,c,M4(0,.13,0,.085,.085,.13)],[s,c,M4(0,.225,.085,.07,.07,.07)],[s,'#fff8ea',M4(0,.105,.04,.06,.055,.09)],[new T.ConeGeometry(.02,.06,5),'#f2a02f',M4(0,.22,.165,1,1,1,1.57)],[box,c,M4(0,.15,-.17,.05,.02,.14,.25)],[s,'#1c1c22',M4(.05,.245,.12,.012)],[s,'#1c1c22',M4(-.05,.245,.12,.012)],[box,'#d98a3a',M4(.03,.03,0,.012,.07,.012)],[box,'#d98a3a',M4(-.03,.03,0,.012,.07,.012)]]),DM);g.add(b);const m=new T.MeshStandardMaterial({color:c,side:T.DoubleSide,roughness:.9}),L=new T.Mesh(wg,m),R=new T.Mesh(wg,m);R.scale.x=-1;L.position.set(.05,.17,.02);R.position.set(-.05,.17,.02);g.add(L,R);g.scale.setScalar(1.25);scene.add(g);BIRDS.push({g,b,L,R,st:'back',t:-i*.35,home:[0,0],a:0})})}
function spot(B,i){const near=i<4?[-6.2,7.2]:[6.8,-6.4];return [near[0]+(Math.random()-.5)*3.4,near[1]+(Math.random()-.5)*2.6]}
function birds(dt,t){const p=K.player.position;BIRDS.forEach((B,i)=>{B.t+=dt;const g=B.g;let flap=0;
 if(B.st==='sit'){const d=Math.hypot(p.x-g.position.x,p.z-g.position.z);if(d<2.5){B.st='go';B.t=-Math.random()*.18;const a=Math.atan2(g.position.x-p.x,g.position.z-p.z)+(Math.random()-.5)*.8;B.v=[Math.sin(a)*4.2,3.2+Math.random()*1.3,Math.cos(a)*4.2];B.from=[g.position.x,g.position.z];g.rotation.y=a;if(H.chirp)H.chirp()}
  else{const c=(t*.7+i*1.37)%3;B.b.rotation.x=c<.9?Math.max(0,Math.sin(c*14))*.75:0;if(c>2.4&&c<2.75){g.position.x+=Math.sin(g.rotation.y)*dt*.9;g.position.z+=Math.cos(g.rotation.y)*dt*.9;g.position.y=Math.sin((c-2.4)/.35*Math.PI)*.12}else g.position.y=0;if(c>2.95)g.rotation.y+=dt*9*(i%2?1:-1)}}
 else if(B.st==='go'){const u=Math.max(0,B.t);B.b.rotation.x=-.2;g.position.set(B.from[0]+B.v[0]*u*(1+u*.4),B.v[1]*u,B.from[1]+B.v[2]*u*(1+u*.4));flap=u>0?1:0;if(u>3.2){B.st='away';B.t=0;g.visible=false}}
 else if(B.st==='away'){if(B.t>7+i*.8){B.st='back';B.t=0}}
 else{const u=Math.min(1,B.t/2.1);if(B.t<0){g.visible=false;return}if(!g.visible||B.a===0){B.home=spot(B,i);for(let k=0;k<5&&Math.hypot(p.x-B.home[0],p.z-B.home[1])<3.4;k++)B.home=spot(B,i);B.a=.001+Math.random()*6;g.visible=true}const e=(1-u)*(1-u);g.position.set(B.home[0]+Math.sin(B.a)*9*e,6*e,B.home[1]+Math.cos(B.a)*9*e);g.rotation.y=B.a+Math.PI;B.b.rotation.x=.2*(1-u);flap=1;if(u>=1){B.st='sit';B.t=0;B.a=0;g.position.y=0}}
 const w=flap?Math.sin(t*34+i)*.95:-1.25;B.L.rotation.z=w;B.R.rotation.z=-w;B.L.visible=B.R.visible=!!flap})}
/* walking: the round path, the island and the lawn between the flowers */
let tt=0;return {G,R:9.7,curve,step(dt){tt+=dt;uT.value=tt;ducks(tt);birds(dt,tt)},birds:BIRDS,ducks:DUCKS};
};
