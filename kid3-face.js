/* The living face of the boy (kid3): he blinks, smiles a little, his eyes shine, and while he stands he turns his head to the animal beside him.
   Made by ChatGPT (branch kid3-polish-lab, labs/kid3-polish), joined 31.12. The numbers belong to this kid3.glb only (20,230 points, with _FAR): another model gets nothing.
   Kid3Polish(root) after vivid() -> {update(dt, clip, side), reset()} or null. engine.js calls it round mixer.update. ?plainface switches it off, only to compare. */
window.Kid3Polish=function(root){
 const T=THREE;let mesh,head
 root.traverse(o=>{if(o.isSkinnedMesh&&o.material.name==='kid3')mesh=o;if(o.isBone&&/Head$/.test(o.name))head=o})
 if(!mesh||!head||mesh.geometry.attributes.position.count!==20230||!mesh.geometry.attributes._far)return null
 const mat=mesh.material,geo=mesh.geometry
 if(mat.userData.k3Applied)return null
 const deltas=[[9123,-11,121,61,0],[9124,-12,37,7,0],[12083,7,54,24,0],[12084,7,22,4,0],[12085,4,13,2,0],[17292,-52,166,33,0],[17293,-12,37,7,0],[17294,-11,121,61,0],[17295,-54,163,28,0],[17297,-106,447,134,0],[17298,0,317,198,-1],[17299,0,141,88,0],[17302,0,1,1,-16],[17303,0,3,2,-39],[17304,0,32,20,-32],[17305,0,204,128,-29],[17306,-20,493,281,0],[17307,-256,868,191,0],[17308,-190,578,100,0],[17309,-5,14,2,0],[17313,-15,45,8,0],[17314,-121,367,63,0],[17315,-28,84,15,0],[17316,-45,139,25,0],[17317,-169,517,91,0],[17318,-276,871,165,0],[17319,-271,838,151,0],[17320,-10,251,144,-1],[17321,0,266,166,-29],[17322,0,108,68,-69],[17323,0,44,28,-68],[17324,0,12,7,-43],[17325,0,2,1,-37],[17326,0,0,0,-40],[17327,0,0,0,-46],[17328,0,1,1,-58],[17329,0,3,2,-79],[17330,0,0,0,-101],[17331,0,0,0,-77],[17332,0,0,0,-121],[17333,0,6,4,-256],[17334,0,132,82,-78],[17335,0,28,17,-39],[17336,-2,84,50,-1],[17337,-20,130,53,0],[17338,-22,93,28,0],[17339,-6,23,6,0],[17340,16,49,9,0],[17341,-6,33,12,0],[17342,-2,17,7,0],[17343,-8,55,23,0],[17344,-1,33,20,0],[17345,0,8,5,0],[17346,0,10,6,-2],[17347,0,12,7,0],[17348,0,12,8,0],[17349,1,26,14,0],[17350,1,31,19,0],[17351,0,22,14,-1],[17352,1,70,42,-1],[17353,0,2,1,-6],[17354,0,5,3,-1],[17356,0,0,0,-12],[17357,0,0,0,-5],[17359,0,1,1,-17],[17360,0,6,3,-112],[17361,0,29,18,-93],[17362,0,5,3,-289],[17363,0,0,0,-148],[17364,0,0,0,-128],[17365,0,0,0,-191],[17366,0,1,0,-168],[17367,0,0,0,-103],[17368,0,0,0,-74],[17369,0,0,0,-10],[17370,0,0,0,-53],[17371,0,0,0,-80],[17372,0,0,0,-39],[17373,0,0,0,-9],[17376,0,0,0,-8],[17406,0,0,0,-10],[17407,0,0,0,-34],[17704,2,6,1,0],[17705,-15,45,8,0],[17706,25,76,13,0],[17707,-28,84,15,0],[17708,-45,139,25,0],[17709,16,49,9,0],[17710,131,400,70,0],[17711,9,39,12,0],[17712,-6,23,6,0],[17713,2,14,5,0],[17714,-2,17,7,0],[17715,1,26,14,0],[17716,0,8,5,0],[17717,13,62,21,0],[17718,5,26,9,0],[17719,16,100,41,0],[17720,1,31,19,0],[17721,1,70,42,-1],[17722,25,248,120,0],[17723,283,912,182,0],[17724,132,403,70,0],[17725,18,56,9,0],[17726,7,22,4,0],[17730,4,13,2,0],[17732,52,162,30,0],[17733,7,22,4,0],[17734,7,54,24,0],[17735,14,99,43,0],[17736,32,234,103,0],[17737,0,130,82,0],[17771,0,0,0,-15],[17772,0,38,24,-37],[17773,0,202,126,-2],[17774,0,248,155,-26],[17775,31,458,244,0],[17776,244,751,133,0],[17777,269,830,149,0],[17778,0,274,171,-28],[17779,0,77,48,-50],[17780,0,11,7,-53],[17781,0,2,1,-48],[17782,0,0,0,-10],[17790,0,0,0,-7],[17791,0,0,0,-25],[17792,0,0,0,-10],[17797,0,0,0,-93],[17798,0,0,0,-59],[17799,0,0,0,-50],[17800,0,0,0,-41],[17801,0,0,0,-44],[17802,0,0,0,-51],[17803,0,1,1,-46],[17804,0,0,0,-54],[17805,0,0,0,-101],[17806,0,0,0,-131],[17807,0,0,0,-156],[17808,0,5,3,-85],[17809,0,0,0,-12],[17810,0,2,1,-6],[17811,0,29,18,-37],[17812,0,155,97,-68],[17813,0,88,55,-74],[17814,0,5,3,-83],[17815,0,0,0,-69],[17816,0,0,0,-133],[17817,0,0,0,-173],[17818,0,2,2,-164],[17819,0,25,16,-87],[17820,0,5,3,-286],[17821,0,6,4,-260],[17822,0,0,0,-114],[17935,0,0,0,-5],[18041,0,0,0,-5],[18073,0,0,0,-5]],delta=new Int16Array(20230*4)
 for(const [i,x,y,z,l] of deltas)delta.set([x,y,z,l],4*i)
 geo.setAttribute('kSmile',new T.BufferAttribute(delta,4))
 const state=new T.Vector3(0,0,1),before=mat.onBeforeCompile,key=mat.customProgramCacheKey()
 mat.userData.k3Applied=true
 mat.customProgramCacheKey=()=>key+'-k3v2'
 mat.onBeforeCompile=function(s,r){
  before.call(this,s,r)
  s.uniforms.kState={value:state}
  s.vertexShader='attribute vec4 kSmile;uniform vec3 kState;varying vec3 kRest;\n'+s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nkRest=position;transformed+=(kSmile.xyz*kState.y+vec3(0.,0.,kSmile.w*kState.x))*.00001;')
  const marker='diffuseColor*=kC;'
  if(!s.fragmentShader.includes(marker))return
  s.fragmentShader='uniform vec3 kState;varying vec3 kRest;\n'+s.fragmentShader.replace(marker,`
  float kR=.85;float kClose=0.;
  vec3 P=vec3(kRest.x,1.-kRest.y,kRest.z)*1000.;
  float kAA=clamp(fwidth(P.x)*.65,.85,4.);
  vec2 kDx=dFdx(vMapUv),kDy=dFdy(vMapUv);
  if(kState.z>.5){
    if(P.y<260.) kR=.62;
    if(P.y>470. && P.y<870.) kR=.92;
    if(P.z>97. && P.y>266. && P.y<452. && abs(P.x)<113.){
      kR=.74;
      vec2 E=vec2(abs(P.x+1.)-67.,P.y-315.);
      float x=E.x;
      float shape=sqrt(max(0.,1.-pow(min(abs(x)/38.,1.),2.)));
      float top= -32.*shape-.24*x;
      float bot= 25.*shape-.14*x+2.;
      float skinDist=max(abs(x)-37.,max(top-E.y,E.y-bot));
      float eye=1.-smoothstep(-2.,3.,skinDist);
      vec3 original=textureGrad(map,vMapUv,kDx*.51,kDy*.51).rgb;
      kC.rgb=mix(kC.rgb,original,eye*.88);
      float iris=length(E-vec2(-8.,1.));
      float sparkle=1.-smoothstep(2.,3.5+kAA,length(E-vec2(-8.+sign(P.x)*8.,-10.)));
      kC.rgb+=eye*(.31*sparkle+vec3(.088,.04,.005)*smoothstep(5.,19.,E.y)*(1.-smoothstep(15.,21.,iris)));
      kR=mix(kR,.32,eye);
      float mouth=abs(P.y-(411.-.0047*P.x*P.x));
      float lip=(1.-smoothstep(.55,1.45+kAA,mouth))*(1.-smoothstep(46.,54.,abs(P.x)));
      kC.rgb*=1.-vec3(.28,.50,.48)*lip;
      float blush=1.-smoothstep(.1,1.,length(vec2((abs(P.x)-73.)/38.,(P.y-365.)/23.)));
      kC.rgb*=vec3(1.,1.-.12*blush,1.-.098*blush);
      float blink=kState.x;
      if(blink>.001 && abs(x)<46.){
       float lid=16.-.007*x*x-.09*x;
       float edge=mix(top-6.,lid,blink);
       float lower=mix(bot+5.,lid,blink);
       float cover=1.-smoothstep(-1.,1.+kAA,min(E.y-edge,lower-E.y));
       float mask=(1.-smoothstep(3.,8.,skinDist))*smoothstep(0.,.18,blink);
       vec3 skin=vec3(.955,.536,.37)*(1.-.14*smoothstep(-21.,16.,E.y));
       float stroke=(1.-smoothstep(1.4,2.35+kAA,abs(E.y-edge)))*(1.-smoothstep(31.,39.,abs(x)));
       kC.rgb=mix(kC.rgb,skin,mask*cover);
       kC.rgb=mix(kC.rgb,vec3(.042,.016,.014),mask*stroke);
       kClose=mask*cover;kR=mix(kR,.76,kClose);
      }
    }
  }
  diffuseColor*=kC;`).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(mix(normal,nonPerturbedNormal,kClose));').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nif(kState.z>.5)roughnessFactor=kR;')
 }
 mat.needsUpdate=true
 const rest=new T.Quaternion(),applied=new T.Quaternion(),offset=new T.Quaternion(),e=new T.Euler()
 let t=0,idle=0,tilt=0,blinkAt=2.6,has=false
 function reset(){if(has&&head.quaternion.equals(applied))head.quaternion.copy(rest);has=false}
 function update(dt,active,side=0){
  reset();t+=Math.min(.1,dt);idle=active==='Idle_9'?idle+dt:0
  const u=t-blinkAt
  state.x=u<0?0:u<.085?u/.085:u<.12?1:Math.max(0,1-(u-.12)/.135)
  if(u>.26)blinkAt=t+2.6+1.9*Math.random()
  const f=(idle+5)%9,look=idle>0?T.MathUtils.smoothstep(f,7,7.65)*(1-T.MathUtils.smoothstep(f,8.25,9)):0
  tilt=T.MathUtils.damp(tilt,look*Math.sign(side),9,dt)
  state.y=active?.includes('Wave') ? .96:.36+.12*Math.sin(t*1.65)+.44*Math.abs(tilt)
  rest.copy(head.quaternion)
  offset.setFromEuler(e.set(.09*Math.abs(tilt),.24*tilt,-.035*tilt,'YXZ'))
  applied.copy(head.quaternion.multiply(offset));has=true
 }
 return {state,update,reset}
};
