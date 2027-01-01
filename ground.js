/* Kivora ground: one surface for all paving and grass of the town, its kerb stones, the low fence, and where one may walk.
   Everything comes from one list of shapes (SQUARE = big stones, ROAD = small stones). They melt into each other with round corners,
   and paving, kerb, fence and collision all follow the same line, so a place that cannot be entered always has a fence before it.
   To change the town plan: change the shapes, nothing else. Distances: negative = on the paving, metres. */
window.KGROUND=function(K,H){
'use strict';
const {T,scene,mat,rand}=K,{loadTex,aniso,box,cyl,sphere}=H;
const rect=(x0,z0,x1,z1,r=.6)=>({x:(x0+x1)/2,z:(z0+z1)/2,w:(x1-x0)/2,d:(z1-z0)/2,r,c:1,s:0}),turned=(x,z,w,d,a,r=.7)=>({x,z,w:w/2,d:d/2,r,c:Math.cos(a),s:Math.sin(a)}),disc=(x,z,r)=>({x,z,R:r});
const SQUARE=[disc(0,0,12.8),rect(-19.4,-13.2,22.4,-6,1.4),rect(-6,-24,6,-9,.8),rect(-14,-16.4,14.6,-10,1),turned(-10.2,-17.2,8.2,8.4,.34),turned(10.2,-17.2,8.2,8.4,-.34),turned(18.4,-14.6,8.2,8,-.3)];
const ROAD=[rect(-28,2.9,-10,7.1),rect(-23.6,-.5,-11.6,5,.9),rect(10,2.9,36.4,7.1),rect(-2.1,10,2.1,29),disc(0,26.4,3.7),rect(-52.5,2.9,-44,7.1),rect(20,-9.9,28,-6.1),disc(32.5,-10,7),rect(-18,-35.6,-14,-12),disc(-36,5,9.7),turned(27.2,-15,2,6,.42,.5),rect(31.9,-19,34.1,-14,.5),turned(38.4,-15.2,2,6,-.5,.5)];
const sd=(o,x,z)=>{if(o.R)return Math.hypot(x-o.x,z-o.z)-o.R;const a=x-o.x,b=z-o.z,u=Math.abs(a*o.c-b*o.s)-o.w+o.r,v=Math.abs(a*o.s+b*o.c)-o.d+o.r;return Math.hypot(Math.max(u,0),Math.max(v,0))+Math.min(Math.max(u,v),0)-o.r};
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
const melt=(L,x,z,k)=>{let d=99;for(const o of L)d=smin(d,sd(o,x,z),k);return d};
const square=(x,z)=>melt(SQUARE,x,z,2.4),paved=(x,z)=>smin(square(x,z),melt(ROAD,x,z,2.2),2.6);
/* ---------- picture of the distances: red = paved, green = big stones ---------- */
const X0=-56,Z0=-38,W=104,D=70,Q=5,nx=W*Q,nz=D*Q,data=new Uint8Array(nx*nz*4),enc=d=>Math.max(0,Math.min(255,Math.round((d/4+.5)*255)));
for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=X0+(i+.5)/Q,z=Z0+(j+.5)/Q,k=(j*nx+i)*4;data[k]=enc(paved(x,z));data[k+1]=enc(square(x,z));data[k+3]=255}
const map=new T.DataTexture(data,nx,nz);map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true;
const raw=u=>{const t=loadTex(u,1,1);return t},norm=u=>{const t=loadTex(u,1,1);t.colorSpace=T.NoColorSpace;return t};
const U={uMap:{value:map},uBig:{value:raw('assets/paving.jpg')},uSmall:{value:raw('assets/cobble.webp')},uBigN:{value:norm('assets/paving_n.webp')},uSmallN:{value:norm('assets/cobble_n.webp')},uGrass:{value:raw('assets/grass3.webp')},uT:{value:0},uBoy:{value:new T.Vector2(999,999)}};
/* the colour of the grass at a place. The ground and every blade ask the same question, so blades grow out of the ground without an edge.
   Two shifted copies of the painting are mixed by a slow noise, so the eye finds no repeating square */
const GRASS=`uniform sampler2D uGrass;
float gh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh(i),gh(i+vec2(1,0)),f.x),mix(gh(i+vec2(0,1)),gh(i+vec2(1,1)),f.x),f.y);}
vec3 grassAt(vec2 p){vec2 u=vec2(p.x,-p.y)/3.7;float w=smoothstep(.38,.62,gn(p*.31+4.));vec3 a=PICK(u),b=PICK(u*.93+vec2(.41,.23));vec3 c=mix(a,b,w);
 float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,.90)*vec3(1.06,.96,.96);/* calmer than the painting, closer to a real lawn */
 float big=gn(p*.085),mid=gn(p*.36+9.);c*=.74+.42*big;c=mix(c,c*vec3(1.30,1.10,.70),smoothstep(.55,.9,mid)*.55);return mix(c,c*vec3(.80,.95,.92),smoothstep(.5,.1,mid)*.5);}
`;
function lawnMat(town){const m=new T.MeshStandardMaterial({color:'#fff',roughness:1});m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='varying vec2 vG;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvG=(modelMatrix*vec4(position,1.)).xz;');
 const top='#define PICK(u) texture2D(uGrass,u).rgb\nvarying vec2 vG;uniform sampler2D uMap,uBig,uSmall,uBigN,uSmallN;\n'+GRASS+'vec3 stoneN=vec3(0.,0.,1.);float onStone=0.;\n';
 s.fragmentShader=top+s.fragmentShader.replace('#include <map_fragment>',!town?'diffuseColor.rgb*=grassAt(vG);':`
vec2 mu=(vG-vec2(${X0}.,${Z0}.))/vec2(${W}.,${D}.);vec2 dd=vec2(9.);if(mu.x>0.&&mu.x<1.&&mu.y>0.&&mu.y<1.)dd=(texture2D(uMap,mu).rg-.5)*4.;
float far1=gn(vG*.13),far2=gn(vG*.47+9.),fine=gn(vG*3.1);vec3 grass=grassAt(vG);
vec2 bu=vec2(vG.x,-vG.y)/3.2,su=vec2(vG.x,-vG.y)/3.3;vec3 big=texture2D(uBig,bu).rgb,small_=texture2D(uSmall,su).rgb,sn=texture2D(uSmallN,su).xyz;
/* path stones: worn lighter in the middle, soil and moss in the joints toward the edge */
float rim=smoothstep(-1.5,-.1,dd.x+(far2-.5)*1.1),joint=1.-smoothstep(.15,.75,sn.z);small_*=(.90+.20*gn(vG*1.7))*vec3(1.05,1.,.92);/* warm, like the plaza */small_=mix(small_,mix(vec3(.17,.12,.07),vec3(.12,.17,.045),smoothstep(.35,.7,fine)),joint*(.18+.62*rim));
/* a border course of small stones runs round the plaza */
float isBig=1.-smoothstep(-.62,-.58,dd.y),line=smoothstep(.07,.03,abs(dd.y+.6));vec3 st=mix(small_,big,isBig);st=mix(st,vec3(.30,.22,.14),line*.75);
st*=.87+.16*far1+.07*far2;st*=mix(.66,1.,smoothstep(.02,-.42,dd.x));/* soft shade by the kerb */
stoneN=mix(vec3(sn.xy,1.),texture2D(uBigN,bu).xyz,isBig)*2.-1.;stoneN.xy*=mix(1.05,.75,isBig);
/* bare soil shows between the kerb and the lawn, in an uneven line */
float edge=dd.x;onStone=1.-smoothstep(-.02,.02,edge);float soil=smoothstep(.62,.30,edge+(gn(vG*2.3)-.5)*.42)*step(0.,edge);grass=mix(grass,vec3(.13,.088,.045)*(.75+.5*fine),soil*.85);grass*=mix(.72,1.,smoothstep(.1,.8,edge));
diffuseColor.rgb*=mix(grass,st,onStone);`).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize((viewMatrix*vec4(stoneN.x*onStone,1.,-stoneN.y*onStone,0.)).xyz);')};
 m.customProgramCacheKey=()=>'ground'+(town?1:0);return m}
const m=lawnMat(true),lawn=lawnMat(false);
const g=new T.Mesh(new T.PlaneGeometry(420,420),m);g.rotation.x=-Math.PI/2;g.position.y=-.02;g.receiveShadow=true;scene.add(g);
/* ---------- the edge line, by marching squares ---------- */
const S=.5,segs=new Map(),key=p=>Math.round(p[0]*200)+','+Math.round(p[1]*200),gx=Math.round(W/S),gz=Math.round(D/S),F=[];for(let j=0;j<=gz;j++)for(let i=0;i<=gx;i++)F.push(paved(X0+i*S,Z0+j*S));
const at=(i,j)=>F[j*(gx+1)+i],ends=[];
for(let j=0;j<gz;j++)for(let i=0;i<gx;i++){const a=at(i,j),b=at(i+1,j),c=at(i+1,j+1),d=at(i,j+1),x=X0+i*S,z=Z0+j*S,pt=[];const cut=(p,q,x0,z0,x1,z1)=>{if((p<0)!==(q<0)){const t=p/(p-q);pt.push([x0+(x1-x0)*t,z0+(z1-z0)*t])}};cut(a,b,x,z,x+S,z);cut(b,c,x+S,z,x+S,z+S);cut(c,d,x+S,z+S,x,z+S);cut(d,a,x,z+S,x,z);if(pt.length===2)ends.push([pt[0],pt[1]])}
for(const e of ends)for(const p of e){const k=key(p);(segs.get(k)||segs.set(k,[]).get(k)).push(e)}
const used=new Set(),LINES=[];for(const e0 of ends){if(used.has(e0))continue;used.add(e0);const L=[e0[0],e0[1]];for(const dir of [1,0])for(;;){const p=dir?L[L.length-1]:L[0],n=(segs.get(key(p))||[]).find(e=>!used.has(e));if(!n)break;used.add(n);const o=key(n[0])===key(p)?n[1]:n[0];dir?L.push(o):L.unshift(o)}if(L.length>5)LINES.push(L)}
/* equal steps along a line, moved d metres outward */
const grad=(f,x,z)=>{const e=.04,a=f(x+e,z)-f(x-e,z),b=f(x,z+e)-f(x,z-e),l=Math.hypot(a,b)||1;return [a/l,b/l]};
function steps(L,len,d){const o=[];let acc=0,prev=L[0];o.push(prev);for(let i=1;i<L.length;i++){let p=L[i],l=Math.hypot(p[0]-prev[0],p[1]-prev[1]);while(acc+l>=len){const t=(len-acc)/l;prev=[prev[0]+(p[0]-prev[0])*t,prev[1]+(p[1]-prev[1])*t];o.push(prev);l=Math.hypot(p[0]-prev[0],p[1]-prev[1]);acc=0}acc+=l;prev=p}
 return o.map(([x,z])=>{for(let k=0;k<3;k++){const v=paved(x,z)-d,n=grad(paved,x,z);x-=n[0]*v;z-=n[1]*v}return [x,z]})}
/* no kerb or fence: on bridges and water, at the way to the digs, at the forest and west gates, behind the houses */
const HOUSES=[[-10.2,-17.4,4.4],[10.2,-17.4,4.4],[0,-20.4,5.4],[18.4,-14.8,4.2],[26,-18.6,3.6],[33,-20.4,3.6],[40,-18,3.6]];
const open_=(x,z)=>(Math.abs(x)<3.4&&z>16.4&&z<22.2)||x>33.9&&z>1&&z<9||x<-51.4||z<-34.4||z<-17.4&&Math.abs(x)<24&&x>-13||HOUSES.some(h=>z<h[1]+1.2&&Math.hypot(x-h[0],z-h[1])<h[2]);
const M=new T.Matrix4,Qn=new T.Quaternion,Y=new T.Vector3(0,1,0),V=(x,y,z)=>new T.Vector3(x,y,z),put=(A,x,y,z,a,sx,sy,sz)=>A.push(new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromAxisAngle(Y,a),V(sx,sy,sz)));
const kerb=[],post=[],cap=[],rail=[];
/* a kerb stone with softened top edges */
const ks=(()=>{const s=new T.Shape();s.moveTo(-.5,-.6);s.lineTo(.5,-.6);s.lineTo(.5,.2);s.quadraticCurveTo(.49,.44,.3,.49);s.lineTo(-.26,.5);s.quadraticCurveTo(-.49,.46,-.5,.16);s.closePath();const e=new T.ExtrudeGeometry(s,{depth:.84,bevelEnabled:true,bevelThickness:.07,bevelSize:.07,bevelSegments:2,curveSegments:3});e.translate(0,0,-.42);return e})();
/* weathered stone: spots, a pale worn top, dark damp foot, moss here and there; every stone has its own tone */
const kerbM=new T.MeshStandardMaterial({color:'#cdbb9b',roughness:.95});kerbM.onBeforeCompile=s=>{s.vertexShader='varying vec3 vK;varying float vTop;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvK=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;vTop=position.y;');
 s.fragmentShader='#define PICK(u) texture2D(uGrass,u).rgb\nvarying vec3 vK;varying float vTop;\n'+GRASS+s.fragmentShader.replace('#include <map_fragment>','vec2 q=vK.xz+vK.y*vec2(.7,1.3);float a=gn(q*5.),b=gn(q*19.),c=gn(q*47.);diffuseColor.rgb*=(.74+.26*a+.16*b)*(.93+.14*c);diffuseColor.rgb*=mix(.42,1.,smoothstep(-.5,.36,vTop));float ms=smoothstep(.62,.8,gn(q*1.9+7.))*smoothstep(.35,.7,b+.2);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.15,.20,.055),ms*.6);')};kerbM.customProgramCacheKey=()=>'kerb';
kerbM.onBeforeCompile=(f=>s=>{Object.assign(s.uniforms,U);f(s)})(kerbM.onBeforeCompile);
for(const L of LINES){const a=steps(L,.58,.11);const on=[];for(let i=0;i<a.length-1;i++){const [x,z]=a[i],[u,v]=a[i+1];on.push(Math.hypot(u-x,v-z)<=1.2&&!open_((x+u)/2,(z+v)/2))}/* a short run of stones standing alone is left out */for(let i=0,j;i<on.length;i=j+1){j=i;if(!on[i])continue;while(on[j+1])j++;if(j-i<3)for(let k=i;k<=j;k++)on[k]=false}
 for(let i=0;i<a.length-1;i++){const [x,z]=a[i],[u,v]=a[i+1],cx=(x+u)/2,cz=(z+v)/2,l=Math.hypot(u-x,v-z);if(!on[i])continue;put(kerb,cx+(rand()-.5)*.02,.05,cz+(rand()-.5)*.02,Math.atan2(u-x,v-z)+(rand()-.5)*.07,.29+rand()*.03,.19+rand()*.045,l*(.93+rand()*.05))}
 const b=steps(L,1.55,.5);let was=false;for(let i=0;i<b.length;i++){const [x,z]=b[i],ok=!open_(x,z);const n=b[i+1],go=ok&&n&&!open_(n[0],n[1])&&Math.hypot(n[0]-x,n[1]-z)<2.2;if(ok&&(go||was)){put(post,x,.27,z,0,.062,.6,.062);put(cap,x,.6,z,0,.085,.085,.085)}if(go){const l=Math.hypot(n[0]-x,n[1]-z),q=Math.atan2(n[0]-x,n[1]-z);for(const y of [.24,.46])put(rail,(x+n[0])/2,y,(z+n[1])/2,q,.05,.065,l)}was=go}}
/* one drawing per kind and part of the town, so what is behind the camera costs nothing */
function many(geo,m,L,tone){for(const f of [x=>x<-22,x=>x>=-22&&x<20,x=>x>=20]){const P=L.filter(k=>f(k.elements[12]));if(!P.length)continue;const o=new T.InstancedMesh(geo,m,P.length);P.forEach((k,i)=>{o.setMatrixAt(i,k);if(tone)o.setColorAt(i,tone())});o.receiveShadow=true;o.computeBoundingSphere();scene.add(o)}}
const tc=new T.Color;many(ks,kerbM,kerb,()=>{const v=.86+rand()*.26,w=rand();return tc.setRGB(v*(1+.05*w),v,v*(1-.10*w))});many(new T.CylinderGeometry(1,1.15,1,8),mat('#7a4d2b'),post);many(new T.SphereGeometry(1,10,7),mat('#d9a94a',.5),cap);many(box,mat('#9a6638'),rail);
/* ---------- living grass ---------- real blades in small tufts: thick by the kerb, thinner further off. They take the colour of the ground under them,
   sway in the wind and bend away from the boy's feet. Drawn in squares of 7 m; only squares near the boy are drawn. GROUND.lawnAt(x,z,r,n) adds grass to another place */
let seed=20261222;const rg=()=>(seed=(seed*48271)%2147483647)/2147483647;const LAWNS=[];const blade=(()=>{const v=[],h=[],I=[];const B=9;for(let k=0;k<B;k++){const a=k*2.4+.3,r=.02+.085*Math.sqrt(k/B),x=Math.cos(a)*r,z=Math.sin(a)*r,t=a+(k%3-1)*.7,H=.15+(k*7%5)*.028,l=.05+(k*5%4)*.028,w=.0125,cx=-Math.sin(t)*w,cz=Math.cos(t)*w,n=v.length/3,dx=Math.cos(t),dz=Math.sin(t);
  v.push(x-cx,-.02,z-cz,x+cx,-.02,z+cz,x-cx*.8+dx*l*.35,H*.58,z-cz*.8+dz*l*.35,x+cx*.8+dx*l*.35,H*.58,z+cz*.8+dz*l*.35,x+dx*l,H,z+dz*l);h.push(0,0,.6,.6,1);I.push(n,n+1,n+2,n+1,n+3,n+2,n+2,n+3,n+4)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('normal',new T.Float32BufferAttribute(v.map((_,i)=>i%3===1?1:0),3));g.setAttribute('tip',new T.Float32BufferAttribute(h,1));g.setIndex(I);return g})();
const bladeM=new T.MeshStandardMaterial({color:'#fff',roughness:1,side:T.DoubleSide});bladeM.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
 s.vertexShader='#define PICK(u) textureLod(uGrass,u,4.).rgb\nattribute float tip;uniform float uT;uniform vec2 uBoy;varying vec3 vC;\n'+GRASS+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);').replace('#include <project_vertex>',`
vec4 root=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.),wp=modelMatrix*instanceMatrix*vec4(transformed,1.);float bend=tip*tip;
float gust=sin(uT*1.5+root.x*.45+root.z*.3)*.6+sin(uT*2.7+root.x*1.3-root.z*.8)*.4;wp.x+=gust*.045*bend;wp.z+=gust*.018*bend;
vec2 aw=wp.xz-uBoy;float dw=length(aw);float push=smoothstep(.62,.12,dw)*bend;wp.xz+=aw/max(dw,.05)*push*.2;wp.y-=push*.09;
vC=grassAt(root.xz)*mix(.58,1.42,tip)*(.86+.28*gh(root.xz));vC=mix(vC,vC*vec3(1.22,1.08,.7),step(.8,gh(root.zx))*tip);
vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;`).replace('#include <worldpos_vertex>','vec4 worldPosition=wp;');
 s.fragmentShader='varying vec3 vC;\n'+s.fragmentShader.replace('#include <map_fragment>','diffuseColor.rgb*=vC;').replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);')};bladeM.customProgramCacheKey=()=>'blade';
function plant(L){const C=new Map();for(const k of L){const x=k.elements[12],z=k.elements[14],q=Math.floor(x/7)+','+Math.floor(z/7);(C.get(q)||C.set(q,[]).get(q)).push(k)}for(const P of C.values()){const o=new T.InstancedMesh(blade,bladeM,P.length);P.forEach((k,i)=>o.setMatrixAt(i,k));o.receiveShadow=true;o.computeBoundingSphere();o.visible=false;scene.add(o);LAWNS.push(o)}}
function lawnAt(x,z,r,n,ok){const L=[];for(let i=0;i<n;i++){const a=rg()*6.283,q=Math.sqrt(rg())*r,u=x+Math.cos(a)*q,w=z+Math.sin(a)*q;if(ok&&!ok(u,w))continue;const s=.75+rg()*.6;put(L,u,-.01,w,rg()*6.283,s,s*(.7+rg()*.6),s)}plant(L)}
let look=0;function live(t,p){U.uT.value=t;U.uBoy.value.set(p.x,p.z);if(--look>0)return;look=12;for(const o of LAWNS){const c=o.boundingSphere.center,dz=c.z-p.z;o.visible=Math.abs(c.x-p.x)<17&&dz<13&&dz>-21}}
{const T1=[],T2=[];const free=(x,z)=>Math.abs(z-19.8)>=3.4&&!(x>33&&z>-3)&&Math.hypot(x+36,z-5)>=9.8&&!HOUSES.some(h=>Math.hypot(x-h[0],z-h[1])<h[2]);
 for(let i=0;i<90000&&T1.length<11000;i++){const x=X0+2+rg()*(W-4),z=-30+rg()*62,d=paved(x,z);if(d<.3||d>6.5||!free(x,z))continue;if(rg()>(d<.75?1:Math.exp(-(d-.75)*.42)))continue;const s=.72+rg()*.55,h=s*(d<.6?1.15:.75+rg()*.5);put(T1,x,-.01,z,rg()*6.283,s,h,s);if(d>.75&&rg()<.022)put(T2,x+.12,-.02,z,rg()*6,.8+rg()*.5,.8+rg()*.5,.8+rg()*.5)}
 plant(T1);
 const dv=[],dc=[];const tri=(a,b,e,col)=>{dv.push(...a,...b,...e);for(let i=0;i<3;i++)dc.push(...col)};for(let i=0;i<8;i++){const a=i*.785,b=a+.62;tri([0,.12,0],[Math.sin(a)*.055,.125,Math.cos(a)*.055],[Math.sin(b)*.055,.125,Math.cos(b)*.055],[.95,.93,.88])}for(let i=0;i<5;i++){const a=i*1.257,b=a+1.257;tri([0,.137,0],[Math.sin(a)*.019,.13,Math.cos(a)*.019],[Math.sin(b)*.019,.13,Math.cos(b)*.019],[.95,.62,.08])}tri([-.006,0,0],[.006,0,0],[0,.12,0],[.12,.25,.05]);
 const dg=new T.BufferGeometry();dg.setAttribute('position',new T.Float32BufferAttribute(dv,3));dg.setAttribute('color',new T.Float32BufferAttribute(dc,3));many(dg,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),T2)}
/* ---------- walking ---------- negative = may stand here. The ring of water round the tree is closed by garden.js */
const IN=.34,WEST=-48.3;function walk(x,z){if(x<X0||x>X0+W||z<Z0||z>Z0+D)return 99;return Math.max(paved(x,z)+IN,WEST-x)}/* WEST: the locked gate beyond the garden */
/* moves a point back onto the paving; returns null when that is far */
function back(x,z,m=0){x=Math.max(x,WEST+m);for(let k=0;k<5;k++){const d=walk(x,z)+m;if(d<=.001)break;const n=grad(paved,x,z);x-=n[0]*d;z-=n[1]*d}return walk(x,z)+m<.05?[x,z]:null}
return {lawn,lawnAt,live,ground:g,paved,square,walk,back,LINES};
};
