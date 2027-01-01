/* Liri's forest race: the RULES, without any drawing (forest.js draws). Brief: COLLAB.md 29.12, "מרוץ היער של לירי".
   Four animals run from left to right to a finish line. Everyone, the player too, obeys exactly the same rules: same speed, same jump, same powers.
   No hidden help for the rivals, no catching up by magic, nobody blocks anybody. Places: x = metres along the track, y = height. */
window.KFCORE=(()=>{
'use strict';
const V=9,G=-26,JUMP=9,FALL=1.15,SLIDE=.72,L=650,TALL=1.45,FLAT=.72;
/* the track "the bell path". Sections in seconds: meadow 0-12, stream 12-30, old tree 30-50, bell straight 50-73 */
/* a wooden bridge crosses the stream at the height of the path, for everybody (until 30.12 there was a wet way below and stones above it, and whoever ran below passed through the stones) */
const STREAM=[126,178];
const ROOT=[300,325,386,415];/* step up at the start, climb, flat, down */
/* a springboard. up = the jump, k = speed until landing, hop = the small hop of one who only steps on it. SLIP = the lit strip of the tunnel: a slide that begins on it, or just before it, gives the same speed for a moment */
const SPRING={x:[368,372],up:10.2,k:1.25,hop:5.2,early:.15},SLIP={x:[367,371],k:1.25,t:.7,early:.2};
const T={L,V,STREAM,ROOT,SPRING,SLIP,
 logs:[[28,0],[72,0],[200,0],[241,0],[249.5,0],[355,1],[432,0],[470,0],[478,0],[486,0],[530,0],[552,0],[566,0]],/* [x, 1 = on the root] */
 lows:[[50,0],[93,0],[224,0],[313,0],[336,0],[359,0],[382,0],[502,0],[541,0]],
 flowers:[107,190,212,264,284,398,444,514,582],pads:[],slips:[]};
const ground=x=>0;/* the bed of the stream, only for the eye */const bed=x=>{const [a,b]=STREAM;return x<=a||x>=b?0:-1.7*Math.min(1,(x-a)/2.2,(b-x)/2.2)};
const root=x=>{const [a,b,c,d]=ROOT;return x<a||x>d?null:x<b?1.15+2.25*(x-a)/(b-a):x<c?3.4:3.4*(d-x)/(d-c)};
const ROOT_Y0=root(ROOT[0]);
/* the highest thing that carries an animal whose feet are at y (a little above the feet still counts, so slopes can be run).
   way = 'high' or 'low' for one who already chose at the fork: the two ways lie beside each other, so nobody changes between them, and nobody passes through the one above */
const floor=(x,y,tol,way)=>{const q=root(x);if(q!==null&&way==='high')return [q,'root'];if(way==='low')return [ground(x),'ground'];let f=ground(x),k='ground';const r=root(x);if(r!==null&&y>=r-tol&&r>f){f=r;k='root'}return [f,k]};
/* powers. All times and strengths in one place */
const POW={wind:{name:'רוח גבית',tip:'לחצו להאצה',what:'מאיצה אתכם',k:1.25,t:1.6},shield:{name:'מגן עלים',tip:'חוסם מתקפה אחת',what:'חוסם מתקפה אחת של יריב',t:4},web:{name:'קורי יער',tip:'השאירו מלכודת מאחור',what:'משאירים מלכודת מאחור',stay:3,k:.7,t:1},/* warn = the wave flies; out = the one it caught is gone for a moment; kick = then he is back at full speed in this time */gust:{name:'משב רוח',tip:'מפיל יריב לפניכם',what:'מפיל יריב לפניכם',range:8,warn:.35,out:.55,kick:.2}},KINDS=Object.keys(POW),SAFE=2;
const RIVALS=[{name:'סהר',style:'careful',miss:.16},{name:'ענבר',style:'short',miss:.26},{name:'גל',style:'saver',miss:.2}];
/* coins of a track. The same number on both, and one who never jumps still reaches the same number on the bridge */
function lay(play){const C=[],c=(x,y,up=0)=>C.push([x,y,x>ROOT[0]&&x<ROOT[3]?up?'high':'low':null]),line=(x,n,y=.75,d=1.6)=>{for(let i=0;i<n;i++)c(x+i*d,y)},arc=(x,b=0)=>{for(let i=-2;i<=2;i++)c(x+i*1.35,b+.8+1.25*(1-(i/2.6)**2),b)},/* over a springboard: n coins along the flight of one who jumped in the middle of it */fly=(x,n)=>{for(let i=0;i<n;i++){const t=.13+.5*i/(n-1);c(x+10.4*t,10.2*t-13*t*t+.75)}};
 line(12,5);arc(28.6);line(48,3,.45);play?fly(68,5):arc(72.6);line(91.5,3,.45);line(129.5,5);line(140,4);play?fly(152,6):[-2.5,-1.5,-.5,.5,1.5,2.5].forEach(i=>c(155+i*1.3,2.05-.02*i*i));line(168,5);arc(200.6);line(222.5,3,.45);arc(250.1);line(270,4);
 for(let x=304;x<352;x+=6)c(x,root(x)+.75,1);arc(355.6,3.4);for(let x=364;x<412;x+=6)c(x,root(x)+.75,1);for(const x of [313,336,359,382])line(x-1.6,3,.45);arc(432.6);for(const x of [470,486])arc(x+.6);line(500.5,3,.45);arc(530.6);line(539.5,3,.45);arc(566.6);if(play){fly(604,5);line(618,5,.75,4)}else line(592,10,.75,3);return C}
const COINS=T.coins=lay(false);
/* the track that is being tried (docs/forest/phone.md, 30.12): three springboards for everybody, a fourth on the high way and a lit strip on the low one, a first power after 40 m and a last one at 624. It keeps no record */
const PLAY={...T,logs:T.logs.filter(l=>l[0]!==72),flowers:[40,190,264,284,398,444,514,582,624],pads:[{id:'meadow',x:[66,70],way:null},{id:'water',x:[150,154],way:null},{id:'high',x:SPRING.x,way:'high'},{id:'bell',x:[602,606],way:null}],slips:[{id:'low',x:SLIP.x,way:'low'}],coins:lay(true)};
const rng=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
function race(seed,opt={}){const TR=opt.play?PLAY:opt.spring?{...T,pads:[PLAY.pads[2]]}:T,rnd=rng(seed>>>0),R=[],webs=[],W={t:0,R,webs,events:[],track:TR,play:!!opt.play,/* a try-out: no records */trial:!!(opt.play||opt.spring),pads:TR.pads,coins:TR.coins.map(c=>({x:c[0],y:c[1],way:c[2],got:false})),seed,
  /* each flower shows its power from far away; the four kinds are spread evenly */
  flowers:(()=>{let bag=[];return TR.flowers.map((x,n)=>{/* the last one must be of use to the leader too; everybody gets the same */if(opt.play&&n===TR.flowers.length-1)return {x,kind:rnd()<.6?'wind':'web'};if(!bag.length){bag=KINDS.slice();for(let i=3;i>0;i--){const k=rnd()*(i+1)|0;[bag[i],bag[k]]=[bag[k],bag[i]]}}return {x,kind:bag.pop()}})})()};
 const say=(type,o)=>W.events.push({type,...o});
 for(let i=0;i<4;i++)R.push({i,me:i===0,name:i?RIVALS[i-1].name:'אתם',x:0,y:0,vy:0,v:0,ground:true,on:'ground',slide:0,buf:0,down:0,coy:0,trip:0,wind:0,shield:0,slow:0,slowK:1,warn:0,warnBy:null,safe:0,/* way: null | 'low' | 'high'. out: knocked out for this long. kick: getting back to speed. back: a power that must return to the pocket */way:null,out:0,kick:0,dbuf:0,spr:0,sprung:{},/* glide: speed from the lit strip. duckX: where the last slide began. swap: change the power at the next flower */glide:0,slid:{},duckX:-9,swap:false,pocket:null,took:{},hit:{},coins:0,trips:0,tlog:0,tlow:0,done:0,ai:i?{...RIVALS[i-1],plan:{},think:0}:opt.pilot?{name:'pilot',style:opt.pilot,miss:opt.miss??.1,plan:{},think:0}:null});
 /* seen: whom a gust may choose. One who is already knocked out is passed over; one with a shield is not, that is what a shield is for. Two animals see each other unless each is already on a different way */const open=(a,b)=>!a.way||!b.way||a.way===b.way;W.open=open;
 const near=(r,ahead,seen)=>{let b=null;for(const o of R)if(o!==r&&!o.done&&(!seen||open(r,o)&&o.out<=0)){const d=(o.x-r.x)*(ahead?1:-1);if(d>0&&(!b||d<b.d))b={o,d}}return b};
 const rank=r=>1+R.filter(o=>o!==r&&(o.done?(!r.done||o.done<r.done-1e-9):!r.done&&o.x>r.x)).length;
 W.rank=rank;
 /* the gust arrives: the rival is gone in a whirl of leaves for POW.gust.out seconds, and comes back at the same place, on the ground. Nobody else is stopped */
 function fell(r,by){r.out=POW.gust.out;r.v=0;r.vy=0;r.trip=0;r.slide=0;r.slow=0;r.down=0;r.buf=0;r.dbuf=0;r.spr=0;r.glide=0;say('hurt',{r,by,how:'gust'})}
 function hurt(r,k,t,by,how){if(r.done||r.safe>0||r.out>0)return 'safe';if(r.shield>0){r.shield=0;r.safe=SAFE;say('blocked',{r,by,how});return 'blocked'}if(how==='gust'){fell(r,by);return 'hit'}r.slow=t;r.slowK=k;r.safe=SAFE;say('hurt',{r,by,how});return 'hit'}
 /* the next flower ahead. With a full pocket the player may ask, up to 18 m before it, to change what he holds for what it gives; nothing is lost before the moment of the change */
 W.next=r=>{const i=W.flowers.findIndex((f,i)=>!r.took[i]&&f.x+.5>r.x);return i<0?null:{i,f:W.flowers[i],d:W.flowers[i].x-r.x}};
 W.swap=r=>{const n=W.next(r);if(!r.pocket||r.done||r.out>0||!n||n.d>18)return false;r.swap=!r.swap;say('swap',{r,on:r.swap});return true};
 W.jump=r=>{r.buf=.15;r.down=0};
 /* a slide that began as a slow swipe may first have been taken for a tap: a jump younger than .22 s is taken back */
 W.duck=r=>{r.buf=0;if(r.out>0){r.dbuf=.15;return}if(!r.ground&&r.vy>0&&W.t-r.jumped<.22){r.y=floor(r.x,r.y0??r.y,.2,r.way)[0];r.vy=0;r.ground=true;r.spr=0;/* the board's speed ends with the jump, however it ends; it was still used up */r.slide=SLIDE;r.duckX=r.x;say('undo',{r});return}if(r.ground){r.slide=SLIDE;r.duckX=r.x}else{r.down=1;r.vy=Math.min(r.vy,-13)}};
 /* whom a gust would reach: the nearest one ahead. why = '' ready, 'none' nobody within reach, 'safe' still protected when it would arrive, 'busy' another gust is already on its way */
 W.target=r=>{const P=POW.gust,n=near(r,true,true);if(!n||n.d>P.range)return [null,'none'];return [n.o,n.o.warn>0?'busy':Math.max(n.o.safe,n.o.shield)>P.warn?'safe':'']};
 W.use=r=>{const k=r.pocket;if(!k||r.done||r.out>0||W.t<=0)return false;const P=POW[k];
  if(k==='wind')r.wind=P.t;else if(k==='shield')r.shield=P.t;else if(k==='web')webs.push({x:r.x-1.1,y:floor(r.x-1.1,r.y+.2,.4,r.x-1.1>ROOT[0]?r.way:null)[0],way:r.x-1.1>ROOT[0]?r.way:null,by:r,t:P.stay});
  else{const [n,why]=W.target(r);if(why){say('nogust',{r,why,to:n});return false}/* no fair target: the power stays in the pocket */n.warn=P.warn;n.warnBy=r;r.aims=n}
  r.pocket=null;r.swap=false;say('use',{r,kind:k,to:r.aims});return true};
 /* what lies at the place of return, or too near to react to, is forgiven once */
 const forgive=r=>{for(const [list,kind] of [[TR.logs,'log'],[TR.lows,'low']])list.forEach(([ox],i)=>{if(ox+.6>r.x&&ox-r.x<2.7)r.hit[kind+i]=1})};
 function arrive(r,dt){/* the wave reaches him inside this step. Who crosses the line before that is out of reach; a wall that came between them turns it back */const u=Math.max(0,r.warn),by=r.warnBy;r.warn=0;r.warnBy=null;by.aims=null;if(!open(by,r)||r.x+r.v*u>=L){const kept=!by.pocket&&!by.done;if(kept){by.pocket='gust';by.got=W.t}say('missed',{r,by,kept});return}hurt(r,1,0,by,'gust')}
 function body(r,dt){const x0=r.x,y0=r.y;if(r.ground)r.spr=0;/* the board's speed lives only in the air */
  if(r.out>0){r.x0=x0;r.y0=y0;r.buf=Math.max(0,r.buf-dt);r.dbuf=Math.max(0,r.dbuf-dt);if((r.out-=dt)>1e-9)return;r.out=0;r.safe=SAFE;r.kick=POW.gust.kick;[r.y,r.on]=floor(r.x,r.y,.3,r.way);r.vy=0;r.ground=true;r.v=0;forgive(r);if(r.dbuf>0&&!r.buf)r.slide=SLIDE;say('back',{r});return}
  if(r.warn>0){if(r.warn<=dt)arrive(r,dt);else r.warn-=dt;if(r.out>0){r.x0=x0;r.y0=y0;return}}
  for(const k of ['buf','slide','trip','wind','shield','slow','safe','kick','glide'])r[k]=Math.max(0,r[k]-dt);
  /* speed */const rt=r.on==='root'&&r.ground?(r.x<ROOT[1]?.86:r.x>ROOT[2]?1.07:1):1;
  const goal=V*(r.trip>0?.36:1)*Math.max(r.wind>0?POW.wind.k:1,r.spr?SPRING.k:1,r.glide>0?SLIP.k:1)*(r.slow>0?r.slowK:1)*rt;r.v+=(goal-r.v)*(1-Math.exp(-dt*(r.kick>0?18:r.v<goal?6:14)));r.x+=r.v*dt;
  /* the fork. A jump that is already on its way up counts too */if(x0<ROOT[0]&&r.x>=ROOT[0]){const up=ROOT_Y0;r.way=r.y>=.8||r.vy>0&&r.y>.45?'high':'low';if(r.way==='high'&&r.vy<=0)r.y=Math.max(r.y,up);say('way',{r})}if(r.way&&r.x>ROOT[3])r.way=null;
  /* up and down */if(r.ground)r.coy=.1;else r.coy=Math.max(0,r.coy-dt);
  /* a springboard: a jump on it, or one that began just before it, flies farther; one who only steps on it makes a small hop; one who slides stays down. Each board once for each racer */
  for(const b of TR.pads){if(r.sprung[b.id]||(b.way||null)!==r.way)continue;const [p,q]=b.x;if(r.x<p||x0>=q)continue;if(!r.ground&&x0<p&&r.vy>0&&W.t-r.jumped<=SPRING.early+dt){r.sprung[b.id]=1;r.spr=1;say('spring',{r,id:b.id})}else if(r.ground){if(r.buf>0){r.buf=0;r.sprung[b.id]=1;r.spr=1;r.vy=SPRING.up;r.jumped=W.t;r.ground=false;r.coy=0;r.slide=0;say('jump',{r});say('spring',{r,id:b.id})}else if(r.x>=q-.15){r.sprung[b.id]=1;if(r.slide<=0){r.vy=SPRING.hop;r.ground=false;r.coy=0;say('jump',{r,hop:b.id})}}}}
  /* the lit strip: only a slide that began here counts, not one that was still going on */
  for(const b of TR.slips)if(!r.slid[b.id]&&r.way===b.way&&r.ground&&r.slide>0&&r.x>=b.x[0]&&x0<b.x[1]&&r.duckX>=b.x[0]-V*SLIP.early-.3){r.slid[b.id]=1;r.glide=SLIP.t;say('slip',{r,id:b.id})}
  if(r.buf>0&&(r.ground||r.coy>0)&&r.vy<=0){r.vy=JUMP;r.jumped=W.t;r.ground=false;r.coy=0;r.buf=0;r.slide=0;say('jump',{r})}
  if(!r.ground){r.vy+=G*(r.vy<0?FALL:1)*dt;r.y+=r.vy*dt;const [f,k]=floor(r.x,Math.max(y0,r.y),.05,r.way);if(r.vy<=0&&r.y<=f){r.y=f;r.vy=0;r.ground=true;r.on=k;say('land',{r,spr:r.spr});r.spr=0;if(r.down){r.down=0;r.slide=SLIDE;r.duckX=r.x}}}
  else{const [f,k]=floor(r.x,r.y,.14,r.way);if(r.y-f>.22){r.ground=false;r.vy=0}else{r.y=f;r.on=k}}
  /* things in the way: a stumble costs about half a second, never the race */
  for(const [list,kind] of [[TR.logs,'log'],[TR.lows,'low']])for(let i=0;i<list.length;i++){const [ox,up]=list[i],key=kind+i,h=kind==='log'?.5:.3;if(r.hit[key]||ox+h<x0||ox-h>r.x||ox>ROOT[0]&&ox<ROOT[3]&&(up?'high':'low')!==(r.way||'low'))continue;const b=up?root(ox):0,y=r.y-b;
   if(kind==='log'?y>-.6&&y<.5:y>-.6&&y<2.05&&y+(r.slide>0?FLAT:TALL)>1){r.hit[key]=1;r.trip=.5;r.trips++;r[kind==='log'?'tlog':'tlow']++;r.wind=0;r.glide=0;say('trip',{r,kind,i})}}
  r.x0=x0;r.y0=y0;
  W.flowers.forEach((f,i)=>{if(r.took[i]||x0>f.x+.5||r.x<f.x-.5||r.y>=4.6)return;/* one flower, one power for each racer. A full pocket keeps what it has, unless he asked to change */if(r.pocket&&!r.swap){if(!r.passed||r.passed!==i+1){r.passed=i+1;say('kept',{r,i})}return}const old=r.pocket;r.took[i]=1;r.pocket=f.kind;r.swap=false;r.got=W.t;say('flower',{r,kind:f.kind,i,old})});
  if(r.me)for(const c of W.coins)if(!c.got&&(!c.way||!r.way||c.way===r.way)&&c.x>x0-.7&&c.x<r.x+.7&&c.y>r.y-.35&&c.y<r.y+1.6){c.got=true;r.coins++;say('coin',{r,c})}
  if(r.x>=L){r.done=W.t+dt*(L-x0)/(r.x-x0);/* exact moment, also when two cross in one picture */if(r.warnBy)r.warnBy.aims=null,!r.warnBy.pocket&&!r.warnBy.done&&(r.warnBy.pocket='gust',r.warnBy.got=W.t),r.warnBy=null,r.warn=0;say('finish',{r})}}
 /* ---------- the rivals: they press the same three buttons as the player, with human timing and human slips ---------- */
 function think(r,dt){const a=r.ai,high=a.high=a.high||{root:a.style==='short'?rnd()<.25:a.style==='careful'?rnd()<.85:rnd()<.5};
  const see=(key,x,act,lead)=>{const p=a.plan[key]=a.plan[key]||{miss:rnd()<a.miss,off:(rnd()+rnd()-1)*.75};const d=x-r.x;if(!p.did&&d<lead+p.off&&d>-.4){p.did=1;if(!p.miss)act()}};
  if(r.out>0)return;const onRoot=r.way==='high';
  TR.logs.forEach(([x,up],i)=>{if(!!up===onRoot&&Math.abs(x-r.x)<8)see('l'+i,x,()=>W.jump(r),2.5)});
  TR.lows.forEach(([x],i)=>{if(!onRoot&&Math.abs(x-r.x)<8)see('w'+i,x,()=>W.duck(r),1.9)});
  for(const b of TR.pads)if((b.way||null)===r.way&&!r.sprung[b.id]&&Math.abs(b.x[0]-r.x)<8)see('p'+b.id,b.x[0]+1.4,()=>W.jump(r),.4);for(const b of TR.slips)if(b.way===r.way&&Math.abs(b.x[0]-r.x)<8)see('q'+b.id,b.x[0]+1.2,()=>W.duck(r),.5);if(high.root&&r.x<ROOT[0])see('root',ROOT[0],()=>W.jump(r),1.9);
  /* a power that is of no use now is changed at the flower, as a player would */{const n=r.pocket&&!r.swap&&W.next(r);if(n&&n.d<14&&a.sw!==n.i){a.sw=n.i;const k=r.pocket;if(k!==n.f.kind&&(k==='gust'&&W.target(r)[1]==='none'||k==='web'&&!near(r,false))&&rnd()<.7)W.swap(r)}}
  /* powers */a.think-=dt;const k=r.pocket;
  if(k==='shield'&&r.warn>0&&!a.saw){a.saw=1;if(rnd()<.65)a.think=.1+rnd()*.2;else a.think=2;a.def=1}if(r.warn<=0)a.saw=0;
  if(!k||a.think>0||W.t-r.got<.7)return;const ah=near(r,true),be=near(r,false),clear=![...TR.logs,...TR.lows].some(o=>o[0]>r.x-1&&o[0]<r.x+10);let go=false;
  if(k==='wind')go=clear&&(a.style!=='saver'||ah&&ah.d<7||r.x>560);else if(k==='shield')go=r.warn>0||a.style!=='saver'&&be&&be.d<5&&W.t-r.got>4;else if(k==='web')go=be&&be.d>1.5&&be.d<8;else go=!W.target(r)[1];
  if(go){a.think=.6+rnd()*1.2;if(rnd()<.6)W.use(r)}else a.think=.15}
 W.step=dt=>{for(const r of R)if(!r.done&&r.ai)think(r,dt);for(const r of R)if(!r.done)body(r,dt);
  /* a web catches the one who reached it first WITHIN the step, not the first in the list */
  for(const w of webs){const c=R.filter(r=>r!==w.by&&r.x0<w.x&&r.x>=w.x&&r.x>r.x0&&(!r.done||r.x0<L)&&r.safe<=0&&(!w.way||!r.way||w.way===r.way)).map(r=>({r,u:(w.x-r.x0)/(r.x-r.x0)})).filter(q=>Math.abs(q.r.y0+(q.r.y-q.r.y0)*q.u-w.y)<.55).sort((a,b)=>a.u-b.u)[0];if(c){w.t=0;hurt(c.r,POW.web.k,POW.web.t,w.by,'web')}for(const r of R)if(r.done)r.x0=r.x}
  for(const w of webs)w.t-=dt;for(let i=webs.length-1;i>=0;i--)if(webs[i].t<=0)webs.splice(i,1);W.t+=dt};
 /* order of arrival by exact time; equal times share a place */
 W.order=()=>R.slice().sort((a,b)=>(a.done||1e9)-(b.done||1e9)||b.x-a.x);
 return W}
return {T,PLAY,V,L,POW,KINDS,RIVALS,COINS,ground,bed,root,floor,race,FLAT,TALL};
})();
