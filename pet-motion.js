/* Race-only pose overlay. The mixer owns the base pose. Restore before every
   mixer update, including a paused or repeated race. No game state is written. */
window.KPetMotion=function(T,model,clips,id,calm=false){
  const bow=clips.find(c=>c.name==='bow'),bones=new Map(),binds=[],saved=new Map();
  model.traverse(b=>{if(b.isBone)bones.set(b.name,b)});
  const head=bones.get('head'),neck=bones.get('neck1'),tail=bones.get('tail_01');
  if(!head||!bow)return null;
  const wolf=id==='wolf2',panda=id==='panda';
  // A low, front-paws-forward section of each pet's own bow. Sample once.
  for(const track of bow.tracks){
    const [key,field]=track.name.split('.'),b=bones.get(key);
    if(!b||!['position','quaternion'].includes(field))continue;
    const live=b[field],target=live.clone().fromArray(track.createInterpolant().evaluate(bow.duration*.55));
    binds.push({live,target,rot:field==='quaternion'});
    saved.set(live,live.clone());
  }
  if(!binds.length)return null;
  for(const b of [head,neck,tail])if(b&&!saved.has(b.quaternion))saved.set(b.quaternion,b.quaternion.clone());
  const pairs=Array.from(saved),basis=new T.Quaternion(),inv=basis.clone(),delta=basis.clone();
  const x=new T.Vector3(1,0,0),y=new T.Vector3(0,1,0),z=new T.Vector3(0,0,1);
  // The skeleton axes differ across pets. Apply angles in model space.
  function turn(b,axis,angle){
    if(!b||Math.abs(angle)<.0001)return;
    basis.identity();
    for(let p=b.parent;p&&p!==model;p=p.parent)basis.premultiply(p.quaternion);
    inv.copy(basis).invert();
    delta.setFromAxisAngle(axis,angle).premultiply(inv).multiply(basis);
    b.quaternion.premultiply(delta);
  }
  let changed=false,elapsed=0,level=0,pass=0,side=1;
  const smooth=t=>t*t*(3-2*t);
  function restore(){
    if(!changed)return;
    for(const pair of pairs)pair[0].copy(pair[1]);
    changed=false;
  }
  const api={low:0,lift:0,restore,
    reset(){restore();elapsed=level=pass=api.low=api.lift=0},
    overtake(dir){if(!calm&&!pass){pass=.42;side=dir<0?-1:1}},
    pose(dt,slide,hitAge=Infinity,winAge=Infinity){
      restore();
      elapsed=slide?elapsed+dt:level?elapsed:0;
      level=slide?Math.min(1,level+dt/.085):Math.max(0,level-dt/.13);
      const low=api.low=smooth(level);
      pass=Math.max(0,pass-dt);
      const hit=hitAge>=0&&hitAge<.34?Math.sin(Math.PI*hitAge/.34)*(1-hitAge/.34):0;
      const win=winAge>=0&&winAge<.82;
      const air=win&&!calm?Math.max(0,Math.min(1,(winAge-.09)/.49)):0;
      api.lift=.34*4*air*(1-air);
      if(!(low||pass||hit||win))return;
      for(const pair of pairs)pair[1].copy(pair[0]);
      changed=true;
      if(low){
        for(const p of binds){
          if(p.rot)p.live.slerp(p.target,low);
          else p.live.lerp(p.target,low);
        }
        turn(neck,x,low*(wolf?.56:.58));
        turn(head,x,low*(panda?.69:wolf?.22:.28));
        if(!calm){turn(tail,y,low*.11*Math.sin(elapsed*9));turn(head,x,low*.036*Math.sin(elapsed*10))}
        turn(tail,x,-low*(wolf?.95:panda?.85:.50));
      }
      const free=1-low;
      if(!free)return;
      if(win){
        const cheer=Math.sin(winAge*Math.PI/.82)*free;
        turn(head,x,-.26*cheer);
        turn(tail,y,Math.sin(winAge*19)*cheer*(calm?.08:.34));
      }else if(hit){
        turn(head,x,hit*free*(calm?.13:.34));
        if(!calm)turn(head,z,-hit*free*.19);
      }else if(pass){
        const glance=side*Math.sin(Math.PI*pass/.42)*free;
        turn(head,y,glance*.28);
        turn(tail,y,-glance*.23);
      }
    }
  };
  return api;
};
