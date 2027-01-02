/* Kivora: the animals' plaza (approved by Ben 30.12; brief and picture by ChatGPT: branch city-plaza-plan, docs/city-plaza).
   The first view of the town: the boy and the wolf south of the fountain. The two race gates and the card table left on 31.12: all the games start in the games court (court.js).
   Loaded before town.js. KPLAZA(K,H) builds it and gives back STATIONS (what the town's one button and a tap use; the court adds its own), step(dt), start and view.
   Only looks and places: the races, the coins and the windows are theirs. H: {mesh,box,cyl,sphere,BUSHES,fader,prop} */
window.KPLAZA=function(K,H){
'use strict';
const {T,scene,renderer,camera}=K,{BUSHES,fader,prop}=H,HP=Math.PI/2,V=T.Vector3,aniso=Math.min(8,renderer.capabilities.getMaxAnisotropy());
let sd=11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const std=o=>new T.MeshStandardMaterial(Object.assign({roughness:.85},o));
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');f(x,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=aniso;return t};
/* painted wood: long uneven lines, a few knots */
const woodT=cv(256,256,x=>{x.fillStyle='#8a5a33';x.fillRect(0,0,256,256);for(let i=0;i<150;i++){x.fillStyle=['#6b4023','#a87245','#7b4c2a','#b98352'][rnd()*4|0];x.globalAlpha=.16+rnd()*.22;x.fillRect(rnd()*256,0,1+rnd()*5,256)}x.globalAlpha=.55;for(let i=0;i<4;i++){const a=rnd()*256,b=rnd()*256;x.strokeStyle='#56321a';x.lineWidth=2;for(let r=3;r<13;r+=4){x.beginPath();x.ellipse(a,b,r*.6,r,0,0,7);x.stroke()}}});woodT.wrapS=woodT.wrapT=T.RepeatWrapping;
const wood=std({map:woodT}),dark=std({map:woodT,color:'#b79a86'}),gold=std({color:'#e3ac3c',metalness:.45,roughness:.34,emissive:'#6b4300',emissiveIntensity:.35}),brass=std({color:'#d9a044',metalness:.35,roughness:.36,emissive:'#5a3600',emissiveIntensity:.3});
const add=(g,geo,m,x,y,z,sh=true)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;g.add(o);return o};
/* ---------- pictures ---------- */
function paw(x,X,Y,k,col){x.fillStyle=col;const e=(a,b,rx,ry,r)=>{x.beginPath();x.ellipse(X+a*k,Y+b*k,rx*k,ry*k,r,0,7);x.fill()};e(-104,-18,35,48,-.45);e(-42,-92,38,54,-.12);e(42,-92,38,54,.12);e(104,-18,35,48,.45);x.beginPath();x.moveTo(X,Y-18*k);x.bezierCurveTo(X+72*k,Y-18*k,X+122*k,Y+62*k,X+108*k,Y+106*k);x.bezierCurveTo(X+90*k,Y+154*k,X+42*k,Y+124*k,X,Y+124*k);x.bezierCurveTo(X-42*k,Y+124*k,X-90*k,Y+154*k,X-108*k,Y+106*k);x.bezierCurveTo(X-122*k,Y+62*k,X-72*k,Y-18*k,X,Y-18*k);x.fill()}
function laurel(x,X,Y,r,col){x.fillStyle=col;for(const s of [-1,1])for(let i=0;i<8;i++){const a=.45+i*.27,px=X+s*Math.sin(a)*r,py=Y+Math.cos(a)*r;for(const q of [-1,1]){x.save();x.translate(px,py);x.rotate(s*(-a+HP*0)+q*.75*s);x.beginPath();x.ellipse(0,-r*.09,r*.045,r*.12,0,0,7);x.fill();x.restore()}}}
function leaf(x,X,Y,k,col,vein){x.save();x.translate(X,Y);x.rotate(.5);x.fillStyle=col;x.beginPath();x.moveTo(0,-110*k);x.bezierCurveTo(86*k,-56*k,74*k,60*k,0,104*k);x.bezierCurveTo(-74*k,60*k,-86*k,-56*k,0,-110*k);x.fill();x.strokeStyle=vein;x.lineWidth=8*k;x.lineCap='round';x.beginPath();x.moveTo(0,-74*k);x.lineTo(0,136*k);for(const [a,b] of [[-40,30],[0,40],[40,34]]){x.moveTo(0,(a+26)*k);x.lineTo(b*k,(a-8)*k);x.moveTo(0,(a+26)*k);x.lineTo(-b*k,(a-8)*k)}x.stroke();x.restore()}
/* a round sign: painted face, thick gold rim, seen from both sides */
function medal(g,r,x,y,z,draw){const c=new T.Group;c.position.set(x,y,z);g.add(c);const b=add(c,new T.CylinderGeometry(r,r,.1,40),gold,0,0,0);b.rotation.x=HP;const m=std({map:cv(512,512,draw),roughness:.6});for(const s of [0,Math.PI]){const f=add(c,new T.CircleGeometry(r*.93,40),m,0,0,s?-.056:.056,false);f.rotation.y=s}const t=add(c,new T.TorusGeometry(r*.97,.052,10,44),gold,0,0,0);t.scale.z=1.5;return c}
const beam=(g,w,h,d,x,y,z,m=wood)=>add(g,new T.BoxGeometry(w,h,d),m,x,y,z);
const toWorld=(g,x,z)=>{const a=g.rotation.y;return [g.position.x+x*Math.cos(a)+z*Math.sin(a),g.position.z-x*Math.sin(a)+z*Math.cos(a)]};
const SWAY=[];
/* all still parts of a gate that share a material become one: fewer things to draw */
function weld(g){g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),sets=new Map(),skip=new Set([...SWAY.map(q=>q[0])]);const walk=o=>{if(skip.has(o))return;if(o.isMesh&&!o.isInstancedMesh){if(!sets.has(o.material))sets.set(o.material,[]);sets.get(o.material).push(o)}for(const c of o.children)walk(c)};walk(g);
 for(const [m,L] of sets){if(L.length<2)continue;const P=[],N=[],U=[];for(const o of L){let q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();q.applyMatrix4(o.matrixWorld.clone().premultiply(inv));P.push(...q.attributes.position.array);N.push(...q.attributes.normal.array);U.push(...(q.attributes.uv?q.attributes.uv.array:new Float32Array(q.attributes.position.count*2)));q.dispose();o.parent.remove(o)}
  const b=new T.BufferGeometry;b.setAttribute('position',new T.Float32BufferAttribute(P,3));b.setAttribute('normal',new T.Float32BufferAttribute(N,3));b.setAttribute('uv',new T.Float32BufferAttribute(U,2));const o=new T.Mesh(b,m);o.receiveShadow=true;g.add(o)}}
/* leaves: one flat leaf, drawn many times; petals the same way */
const leafG=(()=>{const s=new T.Shape;s.moveTo(0,0);s.quadraticCurveTo(.1,.1,0,.24);s.quadraticCurveTo(-.1,.1,0,0);const g=new T.ShapeGeometry(s,4),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,-Math.abs(p.getX(i))*.5+p.getY(i)*.12);g.computeVertexNormals();return g})();
const petalG=(()=>{const s=new T.Shape;for(let i=0;i<3;i++){const a=i*2.094,c=Math.cos(a),q=Math.sin(a);const r=(x,y)=>[x*c-y*q,x*q+y*c];s[i?'lineTo':'moveTo'](0,0);s.quadraticCurveTo(...r(.075,.05),...r(0,.13));s.quadraticCurveTo(...r(-.075,.05),0,0)}return new T.ShapeGeometry(s,3)})();
const _o=new T.Object3D,_c=new T.Color;function many(g,geo,list,cols,cast=false){const m=new T.InstancedMesh(geo,std({color:'#fff',side:T.DoubleSide,roughness:.8}),list.length);list.forEach(([x,y,z,nx,ny,nz,s],i)=>{_o.position.set(x,y,z);_o.lookAt(x+nx,y+ny,z+nz);_o.rotateZ(rnd()*6.28);_o.rotateX((rnd()-.5)*1.1);_o.scale.setScalar(s);_o.updateMatrix();m.setMatrixAt(i,_o.matrix);m.setColorAt(i,_c.set(cols[rnd()*cols.length|0]).multiplyScalar(.85+rnd()*.3))});m.castShadow=cast;m.receiveShadow=true;m.computeBoundingSphere();g.add(m);return m}
const GREEN=['#5f9a3c','#79b24a','#4a8236','#8cc05a'],PINK=['#e0468f','#f065a6','#c9347c','#f58fbe'];
/* ---------- pots of bougainvillea ---------- beside the fountain and at the edge of the first view */
const potM=std({color:'#c8764a'}),potG=new T.LatheGeometry([[0,0],[.26,0],[.3,.06],[.4,.34],[.43,.52],[.5,.56],[.5,.64],[.41,.64],[.39,.56],[0,.54]].map(p=>new T.Vector2(p[0],p[1])),26);
function pot(x,z,s=1){const g=new T.Group;g.position.set(x,0,z);g.scale.setScalar(s);scene.add(g);add(g,potG,potM,0,0,0);const L=[],P=[];for(let i=0;i<120;i++){const a=rnd()*6.28,u=rnd()*1.5-.35,c=Math.sqrt(Math.max(0,1-u*u)),n=[Math.cos(a)*c,u,Math.sin(a)*c];(i%5<2?L:P).push([n[0]*.56,.86+n[1]*.36,n[2]*.56,...n,.8+rnd()*.5])}add(g,new T.SphereGeometry(.5,12,8),std({color:'#3f6f2e'}),0,.86,0).scale.set(1,.62,1);many(g,leafG,L,GREEN);many(g,petalG,P,PINK).castShadow=true;fader(g);BUSHES.push([x,z,.52*s])}
for(const s of [-1,1]){pot(s*1.95,-3.8,.95);pot(s*2.5,-14.2,.95)}pot(-6.1,3.2,1.05);pot(6.3,2.9,1.05);pot(6.9,-6.1,.9);
let RIB=null,PAWM=null;
/* ---------- the two ways, laid into the stones ---------- a teal band between two gold ones, from the first place round the fountain to each gate */
{const flat=o=>std(Object.assign({polygonOffset:true,polygonOffsetFactor:-1},o)),tm=flat({color:'#2f9c90',roughness:.5}),gm=flat({color:'#cf9a3a',metalness:.3,roughness:.45});
 const ribbon=(c,off,w,m)=>{const N=70,p=[],q=[];for(let i=0;i<=N;i++){const a=c.getPointAt(i/N),t=c.getTangentAt(i/N),nx=-t.z,nz=t.x;for(const s of [-1,1])p.push(a.x+nx*(off+s*w/2),-.007,a.z+nz*(off+s*w/2))}for(let i=0;i<N;i++){const a=i*2;q.push(a,a+1,a+2,a+1,a+3,a+2)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(q);g.computeVertexNormals();if(g.attributes.normal.getY(0)<0){g.setIndex(q.map((_,i)=>q[i-i%3+[0,2,1][i%3]]));g.computeVertexNormals()}const o=new T.Mesh(g,m);o.receiveShadow=true;scene.add(o)};
 const bronze=flat({map:cv(256,256,x=>{x.clearRect(0,0,256,256);paw(x,128,122,.86,'#6b431a');paw(x,128,118,.8,'#c08a3c')}),transparent:true,roughness:.5,metalness:.3,depthWrite:false,polygonOffsetFactor:-3});
 RIB=(c,off,w,g)=>ribbon(c,off,w,g?gm:tm);PAWM=bronze; /* both begin at a round stone with a paw */const c0=add(scene,new T.CircleGeometry(.74,48),flat({map:cv(512,512,x=>{x.fillStyle='#cf9a3a';x.fillRect(0,0,512,512);const d=(r,k)=>{x.fillStyle=k;x.beginPath();x.arc(256,256,r,0,7);x.fill()};d(236,'#2f9c90');d(196,'#cf9a3a');d(184,'#efdcb8');laurel(x,256,256,148,'#cf9a3a');paw(x,256,252,.66,'#8a5a24')}),roughness:.6,polygonOffsetFactor:-4}),0,-.004,7.1,false);c0.rotation.x=-HP}
/* ---------- the town hall: a small flag with a paw and two banners ---------- put on after its model has come, where its walls really are */
let flag=null;function dress(hall){const rc=new T.Raycaster,hit=(o,d)=>{rc.set(o,d);return rc.intersectObject(hall,true)[0]};
 const ban=cv(256,512,x=>{x.fillStyle='#12666a';x.fillRect(0,0,256,512);x.strokeStyle='#e3ac3c';x.lineWidth=16;x.strokeRect(14,-20,228,600);laurel(x,128,220,82,'#fff0cd');paw(x,128,216,.36,'#fff0cd')}),bm=std({map:ban,side:T.DoubleSide,roughness:.95,emissive:'#fff',emissiveMap:ban,emissiveIntensity:.14});
 const s=new T.Shape;/* a banner */s.moveTo(-.42,.85);s.lineTo(.42,.85);s.lineTo(.42,-.6);s.lineTo(0,-.9);s.lineTo(-.42,-.6);s.closePath();const bg=new T.ShapeGeometry(s),p=bg.attributes.position,u=bg.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)+.42)/.84,(p.getY(i)+.9)/1.75);
 for(const q of [-1,1]){let z=-99;for(const dx of [-.4,0,.4])for(const y of [2.5,3.4,4.2]){const h=hit(new V(q*1.95+dx,y,-8),new V(0,0,-1));if(h)z=Math.max(z,h.point.z)}if(z<-50)continue;const g=new T.Group;g.position.set(q*1.95,4.6,z+.08);g.scale.setScalar(1.3);scene.add(g);add(g,new T.CylinderGeometry(.03,.03,1.05,8),gold,0,0,0,false).rotation.z=HP;add(g,bg,bm,0,-.86,.02,false);SWAY.push([g,.02,q])}
 let top=null;for(let x=-1.5;x<=1.5;x+=.25)for(let z=-22.4;z<=-18;z+=.25){const h=hit(new V(x,20,z),new V(0,-1,0));if(h&&(!top||h.point.y>top.y))top=h.point}if(!top)return;
 const g=new T.Group;g.position.copy(top);scene.add(g);add(g,new T.CylinderGeometry(.035,.045,1.7,8),gold,0,.75,0,false);add(g,new T.SphereGeometry(.08,10,8),gold,0,1.63,0,false);
 const ft=cv(384,256,x=>{x.fillStyle='#167a74';x.fillRect(0,0,384,256);x.strokeStyle='#e3ac3c';x.lineWidth=16;x.strokeRect(8,8,368,240);paw(x,192,124,.62,'#fff0cd')}),fg=new T.PlaneGeometry(1.25,.82,12,1);fg.translate(.66,1.15,0);flag=add(g,fg,std({map:ft,side:T.DoubleSide,emissive:'#fff',emissiveMap:ft,emissiveIntensity:.15}),0,0,0,false);flag.userData.x=[...Array(fg.attributes.position.count)].map((_,i)=>fg.attributes.position.getX(i))}
/* Plaza garden. Reuse the two planter collision discs and keep the route west
   of the fountain clear. Static vertex colours, no new live lights or shadows. */
function plazaGarden(){
 const root=new T.Group();root.name='Kipiloo plaza garden';scene.add(root);
 let seed=1414;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 const tau=Math.PI*2;
 // One mesh per lamp, so the existing camera fade affects just one side.
 function lantern(x,z){
  const positions=[],normals=[],colors=[];
  const bronze='#57382e',rim='#e9b451',teal='#177c77';
  function part(geometry,hex,px,py,pz,sx=1,sy=1,sz=1,turn=0){
   const g=geometry.index?geometry.toNonIndexed():geometry;
   g.scale(sx,sy,sz);g.rotateY(turn);g.translate(px,py,pz);
   const c=new T.Color(hex);
   const {position,normal}=g.attributes;
   positions.push(...position.array);normals.push(...normal.array);
   for(let i=0;i<position.count;i++)colors.push(c.r,c.g,c.b);
   if(g!==geometry)g.dispose();
   geometry.dispose();
  }
  const drum=(b,t,y,h,c,n=12)=>part(new T.CylinderGeometry(t,b,h,n),c,0,y,0);
  drum(1.18,1.21,.135,.29,'#c69b71',28);
  drum(1.23,1.26,.30,.11,'#ffe0a9',28);
  drum(1.12,1.12,.36,.04,'#43723d',24);
  for(let i=0;i<20;i++){
   const a=tau*i/20;
   part(new T.BoxGeometry(.354,.13,.18),i%2?'#f8dab1':'#ebc896',
     Math.sin(a)*1.16,.37,Math.cos(a)*1.16,1,1,1,a);
  }
  drum(.32,.17,.75,.83,bronze);
  drum(.2,.2,1.13,.11,rim);
  drum(.14,.09,1.77,1.23,teal);
  drum(.14,.14,2.29,.09,rim);
  drum(.13,.36,2.42,.18,bronze,6);
  drum(.36,.36,2.52,.06,rim,6);
  drum(.29,.35,2.85,.62,'#ffe5a2',6);
  for(let i=0;i<6;i++){
   const a=tau*i/6;
   part(new T.CylinderGeometry(.029,.035,.68,5),bronze,.32*Math.sin(a),2.85,.32*Math.cos(a));
  }
  drum(.45,.45,3.18,.09,rim,6);
  drum(.46,.09,3.37,.32,teal,6);
  part(new T.OctahedronGeometry(.12),rim,0,3.6,0,1,1.6,1);
  const foliage=['#347446','#569143','#78ae45','#99be58'];
  const bloom=['#fb648b','#ffedf1','#ffb535','#ff8fb9'];
  for(let i=0;i<38;i++){
   const a=i*2.4,r=.28+.73*Math.sqrt(random()),u=r*Math.sin(a),v=r*Math.cos(a);
   const h=.22+.21*random()+(1-r)*.23;
   part(new T.IcosahedronGeometry(1),foliage[i%4],u,.4,v,.26,h,.25,a);
   if(i%3===0)continue;
   const col=bloom[i%4],y=.4+h*.91;
   for(let k=0;k<5;k++){
    const t=tau*k/5;
    part(new T.OctahedronGeometry(.074),col,u+.081*Math.sin(t),y,v+.081*Math.cos(t),1,.74,1);
   }
   part(new T.OctahedronGeometry(.065),'#ffcd54',u,y+.034,v);
  }
  const mesh=new T.BufferGeometry();
  for(const [key,values] of [['position',positions],['normal',normals],['color',colors]])
   mesh.setAttribute(key,new T.Float32BufferAttribute(values,3));
  const lamp=add(root,mesh,std({vertexColors:true}),x,0,z,false);
  lamp.name='Garden lantern';fader(lamp);
 }
 for(const side of [-1,1])lantern(side*10,-5.4);

 // Paint medallions directly over the existing ring, not over the route.
 const badge=cv(256,256,c=>{
  for(const [r,col] of [[128,'#895222'],[120,'#ffd372'],[103,'#146963']]){
   c.fillStyle=col;c.beginPath();c.arc(128,128,r,0,tau);c.fill();
  }
  paw(c,128,129,.55,'#ffe09a');
 });
 const seals=new T.InstancedMesh(new T.CircleGeometry(.35,32),
  std({map:badge,roughness:.54,polygonOffset:true,polygonOffsetFactor:-2}),4);
 for(let i=0;i<4;i++){
  const a=i*HP,m=new T.Matrix4().makeRotationX(-HP);
  m.setPosition(2.97*Math.sin(a),-.002,2.97*Math.cos(a));
  seals.setMatrixAt(i,m);
 }
 seals.name='Fountain paw inlays';seals.receiveShadow=true;root.add(seals);

 // Contact shade in one transparent ground pass.
 const shade=cv(768,768,(c,w)=>{
  c.scale(w/28,w/28);c.translate(14,14);
  function soft(x,z,rx,rz,opacity){
   c.save();c.translate(x,z);c.scale(rx,rz);
   const g=c.createRadialGradient(0,0,0,0,0,1);
   g.addColorStop(0,'rgba(53,37,57,'+opacity+')');
   g.addColorStop(.62,'rgba(53,37,57,'+opacity*.64+')');
   g.addColorStop(1,'rgba(53,37,57,0)');
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  soft(-.28,-.18,3,2.7,.42);
  for(const side of [-1,1]){
   soft(side*10,-5.4,1.85,1.63,.50);
   soft(side*8.4,-2.6,1.18,1.75,.31);
   soft(side*1.95,-3.8,.78,.64,.34);
   /* without the scattered leaf shadows: on the phone they looked like stains, and the trees cast real ones */
  }
 });
 const shadow=add(root,new T.PlaneGeometry(28,28),new T.MeshBasicMaterial({
  map:shade,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1
 }),0,-.015,0,false);
 shadow.rotation.x=-HP;shadow.receiveShadow=false;shadow.name='Plaza shade';
 // Existing instanced props, on the grass behind the facades and benches.
 for(const [kind,x,z,h] of [
  ['blossom',-12.5,-21.8,7.6],['blossom',12.1,-22.1,7.9],
  ['tree',7.8,-24,8.9],
  ['tree',-14,-3.6,6.2],['blossom',13.8,-2.7,5.8],

 ]){
  if(!window.KCOURT.sight(x,z))prop(kind,x,z,h,x*.8);
 }
 /* The low-poly flower border of the draft was left out (Claude, 2.1.2027): beside the painted bushes it looked like green stones. */
 return root;
}
const gardenDetails=plazaGarden();
let time=0;function step(dt,p){time+=dt;const far=Math.hypot(p.x,p.z)>34;gardenDetails.visible=!far;if(far)return;for(const [o,a,k] of SWAY)o.rotation.x=Math.sin(time*1.1+k*1.7)*a;if(flag){const q=flag.geometry.attributes.position,X=flag.userData.x;for(let i=0;i<q.count;i++)q.setZ(i,Math.sin(time*2.6-X[i]*4.2)*.1*X[i]);q.needsUpdate=true}}
/* ---------- the first view ---------- seen while the boy stands south of the fountain; it lets go as he walks on. A tall screen gets a wider lens, so both gates fit */
const ease=(v,a,b)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)};
const VIEW={tall:{R:7.9,pitch:.235,y:2.6,x:.32,fov:58},wide:{R:8.6,pitch:.22,y:1.9,x:.3,fov:42}};
return {kit:{std,cv,paw,medal,add,weld,many,leafG,petalG,pot,wood,dark,gold,GREEN,PINK,leaf,ribbon:RIB,bronze:PAWM},START:[-.35,9.5],VIEW,view(x,z){const w=window.KCOURT.view(x,z,camera);if(w)return w;const v=camera.aspect<.8?VIEW.tall:VIEW.wide;v.k=ease(z,2.5,7)*(1-ease(z,12,17))*(1-ease(Math.abs(x),5,10));return v},dress,step,
 STATIONS:[]};
};
