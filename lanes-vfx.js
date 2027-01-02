/* Kivora — read-only effects for Liri's lane race.
   One streaming triangle batch. Coordinates: +x forward, +z right, y up.
   No simulation callbacks, random draws, render targets or per-use GPU objects. */
window.KLaneVFX = function (T, scene, calm) {
  'use strict';
  const max = 16384, stride = 8;
  const data = new Float32Array(max * stride);
  const stream = new T.InterleavedBuffer(data, stride).setUsage(T.DynamicDrawUsage);
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.InterleavedBufferAttribute(stream, 3, 0));
  geo.setAttribute('tint', new T.InterleavedBufferAttribute(stream, 4, 3));
  geo.setAttribute('edge', new T.InterleavedBufferAttribute(stream, 1, 7));
  const mat = new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: `
      attribute vec4 tint;
      attribute float edge;
      varying vec4 col;
      varying float d;
      void main(){
        col=tint; d=edge;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec4 col;
      varying float d;
      void main(){
        float e=max(0.,1.-abs(d));
        float hot=smoothstep(.78,1.,e);
        gl_FragColor=vec4(mix(col.rgb,vec3(1.),hot*.85),
                          col.a*smoothstep(.0,.72,e));
      }`
  });
  mat.forceSinglePass = true;
  const mesh = new T.Mesh(geo, mat);
  mesh.name = 'Kivora race energy';
  mesh.frustumCulled = false;
  mesh.renderOrder = 5;
  mesh.visible = false;
  scene.add(mesh);
  const ice=[.05,.94,1], blue=[.04,.53,1], mint=[.63,1,1],
        gold=[1,.72,.05], flame=[1,.39,.02], ivory=[1,.93,.57], lime=[.63,.91,.11];
  const {sin,cos,PI}=Math;
  let cursor=0;
  function vertex(x,y,z,c,a,e) {
    data[cursor++]=x; data[cursor++]=y; data[cursor++]=z;
    data[cursor++]=c[0]; data[cursor++]=c[1]; data[cursor++]=c[2];
    data[cursor++]=a; data[cursor++]=e;
  }
  // Width perpendicular to the projected segment for the rear chase camera.
  function stroke(x,y,z,X,Y,Z,w,c,a,tip=1) {
    if(cursor+6*stride>data.length || a<.008)return;
    const u=Z-z,v=Y-y+.28*(X-x),s=w/Math.max(.0001,Math.hypot(u,v));
    const dy=u*s,dz=-v*s;
    vertex(x,y-dy,z-dz,c,a,-1); vertex(x,y+dy,z+dz,c,a,1);
    vertex(X,Y+dy*tip,Z+dz*tip,c,a,1);
    vertex(x,y-dy,z-dz,c,a,-1); vertex(X,Y+dy*tip,Z+dz*tip,c,a,1);
    vertex(X,Y-dy*tip,Z-dz*tip,c,a,-1);
  }
  function halo(x,y,z,r,c,a) {
    for(let i=0;i<30;i++){
      const t=2*PI*i/30,b=2*PI*(i+1)/30;
      stroke(x+r*cos(t),y,z+r*sin(t),x+r*cos(b),y,z+r*sin(b),.065,c,a);
    }
  }
  // Split slipstream, tied to the actual hind paw trail history on lane changes.
  function jet(o,b,t) {
    for(let j=0;j<2;j++){
      const dir=o.trail[j].s,pts=o.trail[j].pts;
      if(pts.length<2)continue;
      for(let k=0;k<3;k++){
        let px,py,pz;
        for(let i=0;i<=14;i++){
          const f=i/14,q=f*(pts.length-1),l=Math.min(q|0,pts.length-2);
          const p=pts[l],n=pts[l+1],h=q-l;
          const x=p[0]+h*(n[0]-p[0]);
          const y=Math.max(.06,p[1]+h*(n[1]-p[1])+.09*f*sin(f*5+k*2-t*7));
          const z=p[2]+h*(n[2]-p[2])+dir*f*(.73+k*.24);
          if(i)stroke(px,py,pz,x,y,z,(k===0?.15:.046)*(1-f*.7),
                      k===0?ice:k===1?blue:mint,b*(1-f*f)*.94);
          px=x; py=y; pz=z;
        }
      }
      if(calm)continue;
      for(let i=0;i<13;i++){
        const f=(t*2.3+i*.38197)%1,p=pts[Math.floor(f*(pts.length-1))];
        const x=p[0],z=p[2]+dir*f*(.85+.52*sin(i*8)),y=p[1]+f*(.32+.31*cos(i*7));
        stroke(x,y,z,x-.32*f,y+.07,z+dir*.07,.035,i%3?gold:mint,b*(1-f),.08);
      }
    }
  }
  // Rising spiral and orbiting leaf accents. Leave gaps across faces.
  function vortex(g,a,t) {
    const {x,y,z}=g.position,s=g.scale.x;
    const phase=calm?0:-t*6.3;
    for(let k=0;k<2;k++){
      let X,Y,Z;
      for(let i=0;i<=54;i++){
        const f=i/54,angle=phase+PI*k+f*10.6,r=s*(.22+f*f*.84);
        const u=x+r*cos(angle),v=y+s*(.09+f*2.9),w=z+r*sin(angle);
        if(i)stroke(X,Y,Z,u,v,w,s*(.085+.085*f),k?ivory:flame,
                    a*sin(PI*f)*(.72+.24*cos(angle)));
        X=u;Y=v;Z=w;
      }
    }
    for(let i=0;i<14;i++){
      const f=(t*(calm?0:.72)+i*.618)%1,ang=phase+f*3+i*4.2,r=s*(.46+.91*f);
      const u=x+cos(ang)*r,v=y+.14+f*2.64*s,w=z+sin(ang)*r;
      stroke(u,v,w,u+.23*sin(ang),v+.10,w-.23*cos(ang),.095,
             i%3?gold:lime,a*sin(PI*f),.08);
    }
  }
  // Forked lightning from the warning cloud. Non-flashing, seeded by ground position.
  function lightning(x,y,z,life) {
    const a=Math.min(1,life*6)*(calm ? .64 : 1),t=1-life/.34;
    let X=x,Y=y+4.55,Z=z;
    for(let i=1;i<=12;i++){
      const u=x+.13*sin(i*3.8+x),v=y+4.55*(1-i/12);
      const w=z+(i===12?0:.29*sin(i*7.9+x)+.09*cos(i*4.6+t*6));
      stroke(X,Y,Z,u,v,w,.34,gold,.39*a);
      stroke(X,Y,Z,u,v,w,.114,ivory,a);
      if(i===3||i===6||i===8){
        const side=i===6?-1:1;
        let bx=u,by=v,bz=w;
        for(let j=1;j<=5;j++){
          const nx=bx+.12,ny=by-.18,nz=w+side*(.18*j+.13*sin(j*4+i));
          stroke(bx,by,bz,nx,ny,nz,.068-j*.009,ivory,a,.68);
          bx=nx;by=ny;bz=nz;
        }
      }
      X=u;Y=v;Z=w;
    }
    halo(x,y+.07,z,.26+t*.81,gold,a);
    for(let i=0;i<12;i++){
      const dir=i*2.4,r=.23+t*.75;
      stroke(x+r*cos(dir),y+.08,z+r*sin(dir),x+1.7*r*cos(dir),
        y+.16+sin(PI*t)*(.62+.4*sin(i*4)),z+1.22*r*sin(dir),.062,ivory,a,.02);
    }
  }
  const emerald=[.08,1,.46], violet=[.55,.23,1], rose=[1,.38,.91], red=[1,.16,.03];
  // Two angled bands around the existing leaf shell; open at the centre.
  function shell({x,y,z},t,a){
    for(const s of [-1,1]){
      for(let j=0;j<36;j++){
        const p=j*PI/18+t,q=p+PI/18;
        stroke(x+1.08*cos(p),y+s*.66*sin(p),z+.86*sin(p),
               x+1.08*cos(q),y+s*.66*sin(q),z+.86*sin(q),
               .045+.04*(1+cos(j*PI/9)),s<0?emerald:lime,a);
      }
    }
  }
  // Rear-facing gauge on the outside of the shell. The empty arc is not drawn.
  function gauge({x,y,z},left){
    const n=Math.ceil(32*left),c=left<.25?gold:mint;
    for(let i=0;i<n;i++){
      const p=PI*i/16,q=PI*Math.min(left*2,(i+1)/16);
      stroke(x,y+1.14*cos(p),z+1.14*sin(p),x,y+1.14*cos(q),z+1.14*sin(q),.055,c,.88);
    }
  }
  // World effects use simulation time, including after a network replay.
  function contact(o,r,now){
    const {x,y,z}=o.g.position;
    const block=now-r.blockAt,hit=now-r.impactAt;
    if(block>=0&&block<.38){
      const u=block/.38;
      for(let i=0;i<12;i++){
        const a=PI*i/6,b=a+.16*(1-u),d=.85+.95*u;
        stroke(x-.14,y+.8+d*cos(a)-u*u,z+d*sin(a),
               x-.14,y+.8+d*cos(b)-u*u,z+d*sin(b),.105,i%2?emerald:lime,1-u,.1);
      }
    }
    if(hit>=0&&hit<.34){
      const u=hit/.34,c=impact[r.impactKind]||gold;
      for(let j=0;j<9;j++){
        const a=j*2*PI/9,p=.42+.85*u,d=p+.48*(1-u);
        stroke(x-.1,y+.75+p*cos(a),z+p*sin(a),x-.1,y+.75+d*cos(a),z+d*sin(a),.09,c,1-u,.12);
      }
    }
    if(!r.me)return;
    if(now>0&&now<.7&&r.launched&&r.dash>0){
      const u=now/.7;
      for(const side of [-1,1])for(let i=0;i<3;i++){
        const edge=z+side*(.42+i*.15);
        stroke(x-.2,y+.14+i*.09,edge,x-.5-2*u,y+.08,edge+side*.5,.09,i?mint:gold,1-u,.08);
      }
    }
    if(r.done&&now>=r.done&&now-r.done<.88){
      const u=(now-r.done)/.88;
      for(const side of [-1,1])for(let i=0;i<12;i++){
        const h=.16+u*(6+i%4)-6*u*u,d=side*(1.15+u*(.4+i*.13)),a=i+u*8;
        stroke(x+.3,h,z+d,x+.3,h+.25*cos(a),z+d+.25*sin(a),.095,i%3?gold:mint,1-u*u,.22);
      }
    }
  }
  function snare({x,y,z},t,a,h){
    for(let j=0;j<8;j++){
      const p=j*PI/4,r=.61+.28*sin(3*t+j*PI/2);
      const Y=y+1.12+sin(p)*r*h,Z=z+cos(p)*r;
      stroke(x-.04,y+1.12,z,x-.04,Y,Z,.042,violet,a,.4);
      stroke(x-.05,Y-.14*h,Z,x-.05,Y+.14*h,Z,.072,rose,a,.1);
      stroke(x-.05,Y,Z-.11,x-.05,Y,Z+.11,.044,rose,a,.45);
    }
  }
  function freeze(g,w,t,a){
    const {x,y,z}=g.position,L=w.len*g.scale.x/2;
    for(const s of [-1,1]){
      stroke(x-L,y+.07,z+s*.96,x+L,y+.07,z+s*.96,.065,blue,a);
      for(let i=0;i<6;i++){
        const X=x+L*(i-2.5)/3,Z=z+s*.92;
        stroke(X,y+.06,Z,X+.12,y+(.36+.13*sin(i*4+s+t*3))*g.scale.y,Z-s*.07,.135,ice,a,0);
      }
    }
    for(let k=-1;k<=1;k++)for(let i=0;i<6;i++){
      const p=i*PI/3+k*.35,dx=.74*cos(p)*g.scale.x,dz=.62*sin(p),X=x+k*L*.63;
      stroke(X,y+.09,z,X+dx,y+.09,z+dz,.07,mint,a,.5);
      for(const s of [-1,1])stroke(X+dx*.52,y+.09,z+dz*.52,
        X+.74*dx-s*dz*.23,y+.09,z+.74*dz+s*dx*.23,.043,ice,a,.25);
    }
  }
  function comet(g,w,t,a){
    const {x,y,z}=g.position;
    const L=w.wait>0?0:Math.min(3.6,Math.max(0,x-w.by.x));
    for(let i=0;i<3;i++)for(let j=0;j<20;j++){
      const u=j/20,v=(j+1)/20,p=t*7+i*PI*2/3+u*2.1,q=p+2.1/20;
      const r=.42*g.scale.x*(w.wait>0?1:1-u),R=.42*g.scale.x*(w.wait>0?1:1-v);
      stroke(x-L*u,y+r*cos(p),z+r*sin(p),x-L*v,y+R*cos(q),z+R*sin(q),
         .15*(1-u),i===0?gold:i===1?flame:red,a,(1-v)/(1-u));
    }
  }
  // Draw the last third of a bounce from the same two keyframes as the model.
  function bounce(n,b,at,radius,a){
    const {x,y,z}=n.m.position;
    const start=b.n?at[0]:[0,0],end=at[b.n];
    if(!end)return;
    const u=Math.min(1,Math.max(0,(b.t-start[0])/(end[0]-start[0])));
    const height=v=>sin(v*PI)*(b.n?1.3:2)+(b.n?0:.5*(1-v));
    const base=y-height(u),span=end[1]-start[1];
    for(let i=0;i<10;i++){
      const p=u-Math.min(.32,u)*i/10,q=u-Math.min(.32,u)*(i+1)/10;
      stroke(x+span*(u-p),base+height(p),z,x+span*(u-q),base+height(q),z,
             .15*(1-i/10),gold,a,.74);
    }
    // Rim remains visible when the arc points directly at the camera.
    for(let i=0;i<32;i++){
      const p=i*PI/16,q=p+PI/16;
      stroke(x,y+.48*cos(p),z+.44*sin(p),x,y+.48*cos(q),z+.44*sin(q),
        .056,i<16?gold:flame,a*.9);
    }
    for(let j=b.n;j<n.c.length;j++){
      if(!n.c[j].visible)continue;
      const p=n.c[j].position,opacity=a*(j===b.n?1:.38);
      halo(p.x,p.y+.02,p.z,radius,flame,opacity);
      for(let i=0;i<8;i++){
        const dx=cos(i*PI/4)*radius,dz=sin(i*PI/4)*radius;
        stroke(p.x+dx,p.y+.03,p.z+dz,p.x+.7*dx,p.y+.03,p.z+.7*dz,.086,gold,opacity,0);
      }
    }
  }
  const impact={web:violet,frost:ice,star:flame,acorn:lime,bolt:gold,gust:flame,storm:mint};
  function powers(t,px,W,runners,gates,iceSheets,stars,nuts,nets,ices,pow){
    const a=calm?.46:.93;
    if(calm)t=0;
    for(let i=0;i<runners.length;i++){
      const o=runners[i],r=W.R[i];
      if(!o.g.visible || Math.abs(r.x-px)>32)continue;
      const alpha=a*(r.me?1:.72);
      if(r.shield>0 && o.bub.visible)shell(o.bub.position,t,alpha*Math.min(1,r.shield*4));
      if(r.me&&r.shield>0&&o.bub.visible)gauge(o.bub.position,Math.min(1,r.shield/pow.shield.t));
      if(!calm)contact(o,r,W.t);
      if(r.slow>0 && impact[r.how]){
        const {x,y,z}=o.g.position;
        halo(x,y+.12,z,.77,impact[r.how],alpha*Math.min(1,r.slow*4));
      }
    }
    for(let i=0;i<gates.length;i++){
      const g=gates[i],w=nets[i];
      if(w && g.g.visible && g.g.position.x<px+32)
        snare(g.g.position,t,a*Math.min(1,w.t*2)*g.n.scale.y,g.n.scale.y);
    }
    for(let i=0;i<iceSheets.length;i++){
      const g=iceSheets[i],w=ices[i];
      if(w && g.visible && g.position.x<px+32)freeze(g,w,t,a*g.scale.y);
    }
    for(let i=0;i<stars.length;i++){
      const g=stars[i];
      if(g.visible && g.position.x<px+32)comet(g,W.shots[i],t,a);
    }
    for(let i=0;i<nuts.length;i++){
      const n=nuts[i];
      if(n.m.visible && Math.abs(n.m.position.x-px)<32)
        bounce(n,W.nuts[i],pow.acorn.at,pow.acorn.r,a);
    }
  }
  return function update(time,runner,boost,tornados,marks,flashes,pending,playerX,W,runners,gates,iceSheets,stars,nuts,nets,ices,pow){
    cursor=0;
    if(boost>.02 && runner.g.visible)jet(runner,boost*(calm?.42:1),time);
    for(let j=1;j<tornados.length;j++){
      const q=tornados[j];
      if(q.g.visible && Math.abs(q.g.position.x-playerX)<35)
        vortex(q.g,q.o*(calm?.5:1),time);
    }
    for(let i=0;i<flashes.length;i++){
      const m=marks[pending+i];
      if(!m || !m.visible)continue;
      const {x,y,z}=m.position;
      lightning(x,y,z,flashes[i].t);
    }
    powers(time,playerX,W,runners,gates,iceSheets,stars,nuts,nets,ices,pow);
    mesh.visible=cursor>0;
    geo.setDrawRange(0,cursor/stride);
    if(cursor){
      if(stream.addUpdateRange && stream.clearUpdateRanges){stream.clearUpdateRanges();stream.addUpdateRange(0,cursor)}
      stream.needsUpdate=true;
    }
  };
};
