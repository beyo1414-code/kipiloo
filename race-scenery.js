/* Kipiloo. Distant silhouettes are texture layers, near scenery is solid geometry.
   No game random source, no image requests and no per-frame generation. */
window.KRaceScenery=(()=>{
 const PI=Math.PI,TAU=2*PI;
 function paint(i){
  const c=document.createElement('canvas');c.width=1280;c.height=512;
  const g=c.getContext('2d');
  let seed=479+i;
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  function circle(x,y,r,col,h=r){g.fillStyle=col;g.beginPath();g.ellipse(x,y,r,h,0,0,TAU);g.fill()}
  function shape(col,...p){g.fillStyle=col;g.beginPath();for(let k=0;k<p.length;k+=2)g.lineTo(p[k],p[k+1]);g.closePath();g.fill()}
  function box(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
  function line(x,y,a,b,col,w=1){g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()}
  function haze(x,y,r,col){const q=g.createRadialGradient(x,y,1,x,y,r);q.addColorStop(0,col);q.addColorStop(1,col.slice(0,7)+'00');circle(x,y,r,q)}
  const sky=g.createLinearGradient(0,0,0,443);
  const colors=[['#6ebae9','#ffe0a7'],['#f397bc','#ffe6bc'],['#193370','#60d6ce'],['#ed643c','#ffce72']][i];
  sky.addColorStop(0,colors[0]+'00');sky.addColorStop(.58,colors[0]+(i===3?'da':'88'));sky.addColorStop(1,colors[1]);
  box(0,0,1280,512,sky);
  if(i===2){
   for(let k=0;k<340;k++){
    const x=rnd()*1280,y=36+rnd()*302,r=.45+rnd()*1.45;
    circle(x,y,r,'#ddffffbf');
    if(k%10===0){haze(x,y,12,'#a5ffffb0');shape('#feffde',x-4,y,x-.9,y-1,x,y-7,x+1,y-1,x+4,y,x+1,y+1,x,y+7,x-1,y+1)}
   }
   haze(734,205,134,'#64faffae');haze(734,205,70,'#d5ffffae');
   g.save();g.translate(734,205);g.rotate(-.65);g.beginPath();g.arc(0,0,43,-1.264,1.264,true);g.arc(26,0,43,Math.PI-1.264,Math.PI+1.264);g.fillStyle='#eefff7';g.fill();g.restore()
  }else if(i===3){
   haze(648,246,200,'#ffd46aff');circle(648,246,62,'#ffe7a2');circle(648,246,56,'#fff8d5');
   for(let j=0;j<4;j++)circle(670+j*6,262+10*j,54-j*9,'#ffcb7399',1.7);
  }
  if(i!==2)for(let j=0;j<18;j++){
   const x=rnd()*1280,y=130+rnd()*185;
   for(let l=0;l<6;l++)circle(x+rnd()*108,y+rnd()*11,14+rnd()*35,'#fff9ee32',3+rnd()*5)
  }
  function range(base,amp,col,light){
   let x=-40;
   while(x<1320){
    const w=70+rnd()*121,y=base-amp*(.27+.73*rnd()),p=x+w*.47;
    shape(col,x,base+18,p-w*.16,y+22,p,y,p+w*.14,y+15,x+w,base+20,x+w,512,x,512);
    shape(light,p,y,p+w*.14,y+15,x+w,base+20,p+w*.09,y+42,p+w*.04,y+46);
    x+=w*.62
   }
  }
  if(i!==3){
   range(381,106,['#97c6c8','#bf98b8','#4274a0'][i],['#cde6db','#ffd5dc','#6995b5'][i]);
   range(404,86,['#79b6aa','#ad93b5','#335a82'][i],['#a5d3b3','#e6b0bd','#518aa1'][i]);
  }
  if(i===0){
   // Hill town with a clock tower, copper roofs and pennants.
   function tower(x,y,w,roof){
    box(x-w/2,y,w,442-y,'#ffe1a4');box(x-w/2,y,w*.32,442-y,'#d09173');
    for(let j=y+14;j<397;j+=23)for(const a of [-.22,.18]){box(x+w*a-2,j,4,8,'#746476');circle(x+w*a,j,2,'#746476')}
    box(x-w*.58,y,w*1.16,6,'#c47a52');box(x-w*.58,y,w*1.16,2,'#ffe89d');
    shape(roof,x-w*.68,y,x,y-1.6*w,x+w*.65,y);shape('#ffffff4d',x,y-1.6*w,x+w*.65,y,x+w*.18,y);
    line(x,y-1.6*w,x,y-1.6*w-18,'#965139',1.8);shape('#e85943',x,y-1.6*w-18,x+18,y-1.6*w-13,x,y-1.6*w-8);
   }
   for(const [x,y,w] of [[540,350,25],[574,308,25],[607,287,36],[649,332,28],[677,304,23],[715,360,16],[525,315,18]])tower(x,y,w,'#238291');
   tower(625,324,34,'#bc5340');circle(625,341,13,'#af6341');circle(625,341,10,'#fff2b4');line(625,341,630,338,'#754f54',2);line(625,341,625,334,'#754f54',2)
  }else if(i===1){
   for(const [x,y,s,col] of [[536,205,1,'#df4777'],[719,270,.6,'#299fa1'],[802,156,.42,'#9f67c6'],[426,277,.4,'#d8686b']]){
    g.save();g.translate(x,y);g.scale(s,s);
    for(const sign of [-1,1])line(sign*12,29,sign*6,52,'#855068',1.5);
    box(-7,50,14,10,'#ac5f3b');box(-8,49,16,3,'#ffe493');
    for(const [r,c] of [[36,col],[25,'#ffe9b2'],[12,col]]){
     g.beginPath();g.moveTo(0,-38);g.bezierCurveTo(r*1.3,-38,r*1.35,6,r*.29,40);g.lineTo(-r*.29,40);g.bezierCurveTo(-r*1.35,6,-r*1.3,-38,0,-38);g.fillStyle=c;g.fill()
    }
    circle(-13,-19,6,'#ffffff75',10);box(-11,38,22,4,'#ffbb50');g.restore()
   }
  }else if(i===2){
   for(let k=0;k<90;k++){
    const x=rnd()*1280,h=24+rnd()*92;
    for(let j=0;j<4;j++)shape('#245473',x-8-4*j,405-h*.56+j*h*.19,x,405-h+j*h*.19,x+8+4*j,405-h*.56+j*h*.19)
   }
  }else{
   for(let j=0;j<2;j++)for(let k=0;k<26;k++){
    const x=k*54+rnd()*28,w=14+rnd()*32,y=259+rnd()*106+60*j+Math.max(0,96-Math.abs(x-640));
    const a=j?'#aa4e40':'#d97144',b=j?'#df7641':'#f69b54';
    shape(a,x-w*1.5,480,x-w*.67,y,x+w*.66,y,x+w*1.45,480);
    shape(b,x+w*.23,y,x+w*.66,y,x+w*1.45,480,x+w*.5,480);
    box(x-w*.7,y,w*1.4,5,'#ffba66');box(x-w*.8,y+21,w*1.6,4,b)
   }
  }
  for(let j=0;j<2;j++)for(let k=0;k<128;k++){
   const x=k*11,y=410+j*31+13*Math.sin(k*.16+j*3),r=13+rnd()*21;
   circle(x,y,r,[['#63a883','#428366'],['#e796af','#c66f99'],['#184363','#123a56'],['#c06237','#97452c']][i][j],r*.84);
  }
  // Feather the boundaries on tablets in landscape.
  const edge=g.createLinearGradient(0,0,1280,0);
  edge.addColorStop(0,'transparent');edge.addColorStop(.19,'black');
  edge.addColorStop(.81,'black');edge.addColorStop(1,'transparent');
  g.globalCompositeOperation='destination-in';box(0,0,1280,512,edge);
  return c
 }
 function horizon(T,scene){
  const geo=new T.PlaneGeometry(176,70.4),layers=[];
  // Paint all four before they are needed, one at a time: no stop at a gate (Claude, 2.1.2027).
  for(let i=0;i<4;i++)setTimeout(()=>{if(!layers[i]){make(i).visible=false}},400+i*350);
  function make(i){
   let layer=layers[i];
   if(!layer){
    const tex=new T.CanvasTexture(paint(i));tex.colorSpace=T.SRGBColorSpace;
    tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;
    layer=layers[i]=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,fog:false}));
    layer.renderOrder=-.9+i*.05;scene.add(layer)
   }
   return layer
  }
  function show(i,alpha,s){
   const layer=make(i);
   layer.position.set(5*Math.sin(.004*s),18.5,-s-146);
   layer.material.opacity=alpha;layer.visible=true
  }
  return (s,next,mix)=>{
   for(const l of layers)if(l)l.visible=false;
   if(mix<1)show(next-1,1-mix,s);
   if(mix>0)show(next,mix,s)
  }
 }
 function roadside(T,k,lit,zone){
  const peb=new T.DodecahedronGeometry(1),bud=new T.OctahedronGeometry(1),gem=new T.OctahedronGeometry(1);
  const rock=(x,y,z,w,h,d,c,a=0)=>k.add(peb,c,x,y,z,.12,a,.05,w,h,d);
  if(zone===0){
   // Bunting hangs above the highest jump, with no low poles at the curbs.
   for(const z of [-5,-74,-116]){
    for(const side of [-1,1]){
     k.add(new T.CylinderGeometry(.073,.115,7,6),'#75452a',side*6,3.5,z);
     k.add(gem,'#ffd871',side*6,7.11,z,0,0,0,.17,.33,.17)
    }
    const curve=new T.QuadraticBezierCurve3(new T.Vector3(-6,7,z),new T.Vector3(0,4.6,z),new T.Vector3(6,7,z));
    k.add(new T.TubeGeometry(curve,20,.035,4,false),'#673431');
    for(let j=1;j<16;j++){
     const p=curve.getPoint(j/16);
     k.add(new T.ConeGeometry(.35,.86,4),['#ee6240','#ffcc50','#178f95','#f9edd6'][j%4],p.x,p.y-.38,z,Math.PI,0,(j-8)*.04,1,1,.19)
    }
   }
   return
  }
  for(let j=0;j<26;j++)for(const side of [-1,1]){
   const z=-3-j*6+side*1.4,x=side*((zone===2?5.62:5.22)+.42*Math.cos(7*j+side)),a=j*2.39+side;
   if(zone===1){
    if(j%2===0)rock(x,.13,z,.62,.47,.68,'#80916d',a);
    for(let l=0;l<2;l++){
     const X=x+.36*Math.sin(l*3.7+j),Z=z+l*.46,Y=.48+.21*(1+Math.cos(l*13+a));
     k.add(new T.CylinderGeometry(.028,.042,Y,4,1,true),'#578c42',X,Y*.5,Z);
     k.add(bud,'#84bd48',X+.1,Y*.47,Z,0,a,-.87,.09,.33,.09);
     for(let p=0;p<5;p++){
      const b=p*TAU/5;
      k.add(bud,['#fb6d98','#fff0cf','#ffaabe'][(j+l)%3],X+.18*Math.sin(b),Y+.18*Math.cos(b),Z,0,0,-b,.13,.19,.11)
     }
     k.add(bud,'#ffb739',X,Y,Z+.08,0,0,0,.14,.14,.11)
    }
   }
   if(zone===2){
    const h=1.12+.55*(1+Math.sin(a)),r=.68+h*.21;
    rock(x,.14,z,.79,.36,.94,'#306975',a);
    k.add(new T.CylinderGeometry(.12,.29,h,6,1,true),'#b4abc6',x,h*.5,z);
    k.add(new T.SphereGeometry(1,9,4,0,TAU,0,1.7),j%3?'#7756b4':'#177f92',x,h,z,0,a,0,r,r*.74,r);
    lit.add(new T.CylinderGeometry(r*.97,r*.74,.14,9),j%3?'#8df9ff':'#ffe4a0',x,h-.09,z);
    for(let l=0;l<5;l++){
     const b=l*2.4,t=.2+(l%3)*.24;
     lit.add(bud,'#e5fffa',x+Math.cos(b)*r*t,h+r*.74*Math.sqrt(1-t*t),z+Math.sin(b)*r*t,0,0,0,.13,.08,.13)
    }
    for(let l=0;l<5;l++)lit.add(gem,l%2?'#5fffe0':'#ffdf83',x+Math.cos(a+l)*.71,h+.55+l*.61,z+Math.sin(l+a)*2,0,0,0,.043,.084,.043);
   }
   if(zone===3){
    const H=4+5*(1+Math.cos(a*3.3)),X=side*(10.8+2.3*Math.sin(j+side));
    // Chipped, offset ledges with differently sized outcrops and shadowed seams.
    const palette=['#9b4539','#c65a38','#ed8c46','#ffba66'];
    let y=-.9;
    for(let l=0;l<5;l++){
     const ht=H*[.40,.22,.10,.26,.09][l],w=[4.1,3.65,3.7,3,3.2][l];
     k.add(new T.CylinderGeometry(w*.94,w,ht,7,1,l<4&&l!==2),palette[[0,1,2,1,3][l]],X+.35*Math.cos(a+l),y+ht/2,z,0,a+.04*l,0,1,1,1.24);
     y+=ht
    }
    for(let l=0;l<3;l++){
     const size=.43+.35*l;
     rock(side*(5.35+l*.68),size*.24,z-1.1+l,size,size*(.56+.3*Math.sin(l+a)),size*1.14,palette[(l+j)%3],a+l)
    }
    if(j%3===1)for(let l=-1;l<=1;l++){
     const h=l?.85:1.54;
     k.add(gem,l?'#f8862b':'#ffbd37',side*5.22+l*.48,h*.44,z+2,0,0,-l*.44,.37,h*.72,.41);
     lit.add(gem,'#fff1a3',side*5.22+l*.56,h*.84,z+2.18,0,0,-l*.44,.07,.26,.08)
    }
   }
  }
 }
 function river(T,at,scene){
  // All four lips share a flowing, ribbon-shaped surface in one draw call.
  const pos=[],uv=[],idx=[],sheet=document.createElement('canvas');
  sheet.width=sheet.height=256;
  const g=sheet.getContext('2d');
  g.fillStyle='#46cbd6';g.fillRect(0,0,256,256);
  for(let i=0;i<83;i++){
   const x=i*137%256,y=i*53%256;
   g.fillStyle=['#b6fffa55','#116e9630','#f0ffffa6','#75e9ff70'][i%4];
   for(const dy of [-256,0])g.fillRect(x,y+dy,1+i%5,11+i*13%95)
  }
  const tex=new T.CanvasTexture(sheet);tex.colorSpace=T.SRGBColorSpace;
  tex.wrapT=T.RepeatWrapping;
  function falls(x,side){
   const n=pos.length/3,lip=4.65+.3*Math.sin(x);
   for(let i=0;i<=8;i++)for(let j=0;j<=12;j++){
    const u=j/12,v=i/8;
    const z=8.6-2.5*u-1.02*Math.sqrt(v)+.1*Math.sin(u*25);
    pos.push(x+4.1*u,(lip+.22*Math.cos(j*2))*(1-v)-.76,side*z);
    uv.push(u,1-v);
    const a=n+i*13+j;
    if(i&&j)idx.push(a-14,a-1,a,a-14,a,a-13)
   }
  }
  const boulder=new T.DodecahedronGeometry(1),foam=new T.IcosahedronGeometry(1);
  for(const side of [-1,1]){
   for(let i=0;i<15;i++){
    const x=136+i*2.6,k=at(x),z=side*(13+1.9*Math.cos(i)),h=4+2.1*Math.sin(i*1.65+side);
    k.add(boulder,'#506875',x,h*.45-1,z,.16,i,.13,3.4,h,3.8);
    k.add(boulder,'#64a458',x,h*1.29-1,z,0,i,.09,3.14,h*.2,3.61);
    k.add(boulder,'#738996',x,-.68,side*(6.5+Math.cos(i)),0,i,.1,1.18,.9,1.1);
   }
   for(const x of [58,247,423,509]){
    const k=at(x),z=side*5.65;
    // Split basalt waystones with a carved sun. Geometry stays outside the shoulders.
    for(let j=0;j<3;j++)k.add(boulder,['#465668','#71817c','#98ac5e'][j],x,.3+j*.32,z,.08,j,.07,1.25-j*.12,.67,1.17-j*.13);
    k.add(new T.CylinderGeometry(.66,1,4.3,6),'#516c75',x,2.91,z,0,.46);
    k.add(new T.CylinderGeometry(.77,.8,.16,6),'#e5bd61',x,4.3,z,0,.46);
    k.add(boulder,'#80af46',x,5,z,0,.46,0,.87,.46,.93);
    k.add(new T.TorusGeometry(.44,.064,5,12),'#f4c755',x-.77,3.3,z,0,-PI/2);
    k.add(new T.OctahedronGeometry(.32),'#5ffff1',x-.82,3.3,z,0,0,0,.6,1,.7);
   }
   for(const x of [143,163]){
    const k=at(x),z=side*8;
    falls(x,side);
    for(let j=0;j<=10;j++){
     const X=x+j*.41,Z=side*(8.6-.25*j);
     k.add(foam,'#e0fff8',X,-.58+.13*Math.sin(7*j),Z-side*1.15,0,j,0,.67,.56,.81);
     k.add(foam,'#ddffff',X,3.92+.29*Math.sin(x)+.14*Math.cos(j),Z,0,j,0,.58,.25,.51);
    }
    for(let j=0;j<6;j++)k.add(boulder,'#436272',x+.64*j,1.72,z+side*(1.4-.35*j),0,j,0,1.7,2.7,1.3)
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(idx);
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));
  scene.add(mesh);
  return (x,t)=>{mesh.visible=x>19&&x<177;if(mesh.visible)tex.offset.y=t*.74%1}
 }
 return {horizon,roadside,river}
})();
