/* Kivora animal race (Ben, 29.12): an endless run on the market road that leaves the city. In the spirit of Subway Surfers, in our own world.
   The road is straight and three lanes wide; it only LOOKS as if it winds (the bend is done in the shader, see bend()). No corners to turn.
   Big market wagons stand or roll on the lanes: a wagon with a ramp can be climbed, and the animal runs and jumps along the roofs.
   Barriers are jumped, banners are ducked, crate stacks are passed. Three bones start the moon run: a few seconds up in the air, over everything.
   KRUNNER(K) is called by world-city.js; town.js opens the menu after a talk with the mayor. The race has a scene and a camera of its own
   and takes the drawing over from the engine (API.takeover), so the city costs nothing while it runs.
   Places: s = metres along the road (world z = -s), x = metres to the right, y = height. Lanes are -1, 0, 1.
   The look follows Ben's target picture docs/race/target.jpg: a flat teal deck = you can run on it; an orange covered wagon = go round it.
   TEMPORARY: wagons, barriers and banners are built here in code (makeWagon, makeBar, makeBan) until there are Meshy models: swap the geometry, keep the sizes. */
window.KRUNNER=function(K){
'use strict';
const {T,$,renderer}=K,V=T.Vector3;
const LANE=2.3,HALF=3.7,ROOF=1.7,COVER=2,STEP=.36,WLEN=8.6,WGAP=.35,RAMP=6,WIDE=1.1,VIEW=135;/* ROOF = the deck, COVER = top of a covered wagon, STEP = how far below an edge the feet may be and still get on it (only when the jump began up there, see up()) */
/* the feel of the game, all in one place */
const RUN={v0:10,v1:22,ramp:.0085,jump:9.5,grav:-27,fall:1.25,slide:.62,lane:10.5,superT:6.5,magT:9,stumbleT:4};
const ROLL=34;/* a rolling wagon starts when the animal is this near */
/* the animals. file = model in labs/shared/assets; the four that wait have no skeleton yet (see DIRECTION.md) */
const PETS=[
 /* 31.12: the new wolf, made for this game in Meshy (labs/shared/rig/wolf2). calm: his ears move only with his motions, and the tail springs less; sit: what he does when we stand for a while; pace: metres a second his walk and his run are made for, and from where he runs */
 {id:'wolf2',name:'הזאב',file:'wolf2.glb',scale:1.4,y:0,sink:0,calm:1,sit:'sit',pace:[1,4.2,2.3],run:'Running',idle:'wolf_idle',leap:'leopard_skill_feipu'},
 /* 31.12: the dragon and the new red panda (it took the place, and the records, of the first one): Meshy, with the wolf's motions; labs/shared/rig/four. The dragon's wings move in every motion */
 {id:'dragon',name:'דרקון היער',file:'dragon.glb',scale:1.42,y:0,sink:0,calm:1,sit:'sit',pace:[.9,3.9,2.2],run:'Running',idle:'wolf_idle',leap:'leopard_skill_feipu'},
 {id:'panda',name:'פנדה אדומה',file:'redpanda.glb',scale:1.3,y:0,sink:0,calm:1,sit:'sit',pace:[.88,3.7,2.1],run:'Running',idle:'wolf_idle',leap:'leopard_skill_feipu'},
 /* 31.12 (Ben): the star fox, the snow leopard and the cloud rabbit left. rival: only runs against us, nobody can choose it: the forest dragon in violet (labs/shared/rig/four/hue.mjs), so that there are still three rivals */
 {id:'dragon2',rival:1,name:'הדרקון הסגול',file:'dragon2.glb',scale:1.42,y:0,sink:0,calm:1,sit:'sit',pace:[.9,3.9,2.2],run:'Running',idle:'wolf_idle',leap:'leopard_skill_feipu'}];
let A=null,scene=null,cam=null,state='off',pet=PETS[0],seed=1,known=false;/* the animal that was chosen last is kept in the save */const mine_=()=>{if(!known&&A&&A.save){known=true;pet=PETS.find(p=>p.id===A.save.racePet&&p.file&&!p.rival&&KOWN.has(A.save,p.id))||pet}return pet},choose=p=>{if(!p)return;known=true;pet=p;A.save.racePet=p.id};
const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296},pick=a=>a[rnd()*a.length|0],shuffle=a=>{for(let i=a.length-1;i>0;i--){const k=rnd()*(i+1)|0;[a[i],a[k]]=[a[k],a[i]]}return a};
/* ---------- the screen ---------- */
const css=document.createElement('style');css.textContent=`
#race{position:fixed;inset:0;z-index:6;display:none;touch-action:none}#race.on{display:block}#race.menu{background:#06121899;display:grid;place-items:center;padding:14px}
#race .top{position:absolute;top:max(12px,env(safe-area-inset-top));left:12px;right:12px;display:grid;grid-template-columns:1fr auto 1fr;align-items:start;pointer-events:none}
#race .top .x{pointer-events:auto;width:44px;height:44px;border-radius:50%;font-size:18px;padding:0;justify-self:start}
#race .top .c{justify-self:end;height:40px;padding:0 14px;border-radius:20px;display:flex;align-items:center;gap:6px;font:bold 18px Arial;direction:ltr}
#race .score{text-align:center;color:#fff;font:bold 40px/1 Arial;direction:ltr;text-shadow:0 2px 0 #10283a,0 0 14px #10283acc;font-variant-numeric:tabular-nums}
#race .mult{display:inline-block;margin-top:5px;padding:3px 12px;border-radius:14px;font:bold 16px Arial;color:#3b2208;background:linear-gradient(#ffe6a6,#f3b34c);text-shadow:none}#race .mult{position:relative;overflow:hidden}#race .mult i{all:unset;position:absolute;left:0;bottom:0;height:4px;background:#1f9c93}#race .mult.up{animation:mup .35s ease-out}@keyframes mup{40%{transform:scale(1.35)}}
#race .low{position:absolute;left:12px;right:12px;bottom:max(16px,env(safe-area-inset-bottom));display:flex;justify-content:space-between;align-items:flex-end;pointer-events:none}
#race .bones{display:flex;gap:7px;padding:9px 12px;border-radius:18px}#race .bones{align-items:center;padding:4px 10px}#race .bones i{all:unset;display:block;box-sizing:border-box;width:34px;height:34px;background:url(assets/art/ic_bone.webp) center/contain no-repeat;filter:grayscale(1) brightness(.75);opacity:.4;transition:.25s}#race .bones i.on{filter:drop-shadow(0 0 5px #b9a2ff);opacity:1;transform:scale(1.12)}#race .bones.super i.on{filter:drop-shadow(0 0 7px #c9b6ff) hue-rotate(20deg)}
#race .pw{display:flex;gap:8px}#race .pw div{width:54px;height:54px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(#6ff0e0 var(--p,100%),#0b1d2a 0);box-shadow:0 2px 8px #0006}#race .pw img{width:46px;height:46px;border-radius:50%;background:radial-gradient(circle at 50% 35%,#2f6b7c,#12303d);padding:5px;box-sizing:border-box}
#race .big{position:absolute;left:0;right:0;top:27%;text-align:center;font:bold 84px Arial;color:#fff6db;text-shadow:0 4px 0 #7a4310,0 0 22px #000a;pointer-events:none}#race .big.s{font-size:38px;top:24%}
#race .tip{position:absolute;left:0;right:0;bottom:calc(max(18px,env(safe-area-inset-bottom)) + 74px);text-align:center;font:bold 17px Arial;color:#fff6db;text-shadow:0 2px 4px #000c;pointer-events:none}
#race .card{width:min(100%,430px);border-radius:26px;border:2px solid #d9b56a;padding:16px 16px 18px;background:linear-gradient(#1a3f4ef7,#10283af7);text-align:center;color:#fff}
#race.end .card{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(92vw,400px);max-height:94vh;overflow:auto;box-sizing:border-box}
#race .host{display:block;margin:0 auto -4px;height:min(30vh,210px);max-width:100%;object-fit:contain;object-position:bottom;pointer-events:none;-webkit-mask:linear-gradient(#000 82%,#0000);mask:linear-gradient(#000 82%,#0000)}#race.menu .card{padding-top:0;overflow:visible}#race.menu .host{margin-top:-74px;height:min(34vh,250px)}
#race .said{display:flex;align-items:center;gap:10px;margin:8px 0;text-align:right}#race .said span{flex:0 0 66px;height:66px;border-radius:50%;overflow:hidden;border:2px solid #ffd77a;background:radial-gradient(circle at 50% 35%,#4f97a3,#163847)}#race .said img{width:190%;margin:-2% -45% 0;display:block}#race .said div{flex:1;border-radius:14px 14px 4px 14px;background:#f8edd2;color:#33261a;padding:8px 12px;font:15px/1.4 Arial}#race .said b{display:block;font-size:13px;color:#8a5a1c}
#race.menu{overflow:auto;touch-action:pan-y;align-items:start}#race.menu{box-sizing:border-box}#race.menu .card{margin:auto;box-sizing:border-box}#race.menu .card.pick{margin-top:52px}#race .pick .row,#race .train .row:last-child{position:sticky;bottom:-14px;margin:8px -16px -18px;padding:10px 16px calc(14px + env(safe-area-inset-bottom));border-radius:0 0 24px 24px;background:linear-gradient(#10283a00,#10283a 30%);z-index:1}#race.menu .pick .host{height:min(21vh,170px);margin-top:-52px}#race .link{border:0;background:none;box-shadow:none;color:#8fe6da;font:bold 15px Arial;min-height:44px;padding:0 4px;margin:-12px 0}#race .link .oi{width:20px;height:20px;margin-bottom:3px}#race .links{display:flex;justify-content:space-around;margin:4px 0 -10px}#race .links .link{margin:0}#race .totrain{width:100%;min-height:44px;margin-top:8px;padding:0 14px;display:flex;align-items:center;gap:8px;border-radius:14px;border:1px solid #5de6d655;background:#0a1c2688;color:#fff;font:bold 15px Arial}#race .totrain b{margin-right:auto;color:#8fe6da;font:bold 14px Arial}#race .totrain *{white-space:nowrap}#race .totrain em{font:bold 13px Arial;color:#3b2208;background:#ffd77a;border-radius:10px;padding:3px 8px}
#race .pick .pets{margin:4px 0 8px}#race .pick .pets button{aspect-ratio:auto;padding:6px 2px;gap:4px;background:#0a1c2688}#race .pick .pets .pf{width:min(100%,50px);height:auto;aspect-ratio:1;box-sizing:border-box}#race .pick .pets img{border-radius:0;background:none}#race .pick .pets :disabled{opacity:1}#race .pick .pets :disabled .pf{filter:grayscale(.9) brightness(.6)}#race .pick .pets :disabled span{color:#9fb6bf}
#race .mine{display:flex;align-items:center;justify-content:space-around;gap:8px;padding:8px 12px;border-radius:18px;border:1px solid #d9b56a88;background:linear-gradient(110deg,#17606a,#0e3140)}#race .mine .pf.xl{width:62px;height:62px;border-width:3px}#race .mine small{display:block;font:13px Arial;color:#bfe9e2}#race .mine b{font:bold 25px Arial;color:#ffe6a6;direction:ltr}#race .pick p{margin:8px 0 2px;font-size:13.5px}
#race h2{margin:2px 0 4px;font:bold 26px Arial;color:#ffdc90}#race p{margin:4px 0 12px;font:15px/1.5 Arial;color:#cfe6e2}
#race .pets{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:12px 0}#race .pets button{aspect-ratio:.72;height:auto;min-width:0;padding:4px 2px;border-radius:14px;border:2px solid #ffffff2a;display:flex;flex-direction:column;align-items:center;justify-content:space-between;font:bold 11px Arial;color:#fff}
#race .pets img,#race .pets i{width:100%;aspect-ratio:1;border-radius:10px;background:radial-gradient(circle at 50% 40%,#3f7f8c,#12303d);object-fit:contain;font:normal 26px Arial;display:grid;place-items:center}#race .pets .on{border-color:#ffd77a;box-shadow:0 0 12px #ffd77a88}#race .pets :disabled{opacity:.5}
#race .row{display:flex;gap:10px;justify-content:center;margin-top:12px}#race .go{flex:1;min-height:52px;border-radius:18px;font:bold 18px Arial;color:#3b2208;background:linear-gradient(#ffe6a6,#f3b34c);border:2px solid #fff3cf}#race .back{flex:1;min-height:52px;border-radius:18px;font:bold 16px Arial}
#race .nums{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin:10px 0}#race .nums div{border-radius:14px;background:#0a1c26aa;padding:8px 2px;font:13px Arial;color:#a9cfca}#race .nums b{display:block;font:bold 21px Arial;color:#fff;direction:ltr}#race .rec{color:#ffd35a;font:bold 17px Arial}
#race .total{font:bold 56px/1.05 Arial;direction:ltr;color:#fff}#race .medal{display:inline-block;padding:4px 14px;border-radius:14px;font:bold 15px Arial;color:#10283a}
#race ol{list-style:none;margin:4px 0 0;padding:0;font:15px Arial}#race li{display:flex;justify-content:space-between;padding:6px 12px;border-radius:10px;margin-top:4px;background:#0a1c2688}#race li.me{background:#f3b34c;color:#3b2208;font-weight:bold}#race li b{direction:ltr}
/* The wayfinder uses the emblem of the destination arch. Keep the skyline clear. */
#race .top{inset:0 0 auto;padding:max(12px,env(safe-area-inset-top)) 14px 26px;background:linear-gradient(#10133291,transparent)}
#race .top .x,#race .top .c{background:linear-gradient(#30556b,#12263e);border:2px solid #ffe39d;color:#fff6db;box-shadow:0 3px #142539, inset 0 2px #ffffff40;box-sizing:border-box}
#race .top .x{display:grid;place-items:center}
#race .top .x:before{content:'';width:5px;height:17px;border-radius:2px;box-shadow:5px 0 #ffebae,-5px 0 #ffebae}
#race .top .c{height:32px;margin-top:6px;padding:0 10px 0 0;font-size:16px;justify-self:end;gap:3px}
#race .top .c img{width:35px;height:35px;margin-left:-6px;filter:drop-shadow(0 2px 2px #001d38)}
#race .score{font:1000 clamp(27px,8.4vw,38px)/1.1 'Arial Rounded MT Bold',system-ui,sans-serif;letter-spacing:-1px;color:ivory;-webkit-text-stroke:4px #16293e;paint-order:stroke fill;text-shadow:0 4px #16293e}
#race .mult{font:900 16px/1.1 system-ui;color:#40240d;border-radius:0;clip-path:polygon(0 6%,50% 0,100% 6%,91% 52%,100% 95%,50% 100%,0 95%,9% 52%);padding:3px 18px 6px;letter-spacing:0;-webkit-text-stroke:0}
#race .mult i{background:#66f2db;height:3px}
#race .low{inset:auto 0 0;padding:40px 14px max(13px,env(safe-area-inset-bottom));background:linear-gradient(transparent,#081632d9);align-items:center}
#race .low .bones{border:0;background:none;box-shadow:none;padding:0;gap:3px}
#race .low .bones i{width:30px;height:30px;border-radius:50%;background-color:#122e4a;box-shadow:inset 0 0 0 1px #dfedff;opacity:.67}
#race .low .bones i.on{opacity:1;box-shadow:inset 0 0 0 2px #ffda78}
#race .pw{position:absolute;bottom:calc(100% - 29px);left:14px}
#race .pw div{width:42px;height:42px}#race .pw img{width:35px;height:35px}
#journey{display:flex;gap:8px;align-items:center;text-align:right;color:#fff;font:800 17px/1.25 system-ui,sans-serif;text-shadow:0 2px 3px #071325}
#journey small{display:block;color:#ffdf96;font-size:13px;font-weight:700}
#journey svg{width:50px;height:50px;filter:drop-shadow(0 2px 2px #091831)}
#journey circle{stroke-linecap:round}
#race .tip{bottom:calc(max(18px,env(safe-area-inset-bottom)) + 99px)}
@media(max-width:365px),(max-height:490px){
 #journey svg{width:39px;height:39px}#journey{font-size:14px;gap:5px}#journey small{font-size:12px}
 #race .low .bones i{width:25px;height:25px}
 #race .top .c{font-size:13px;padding-right:6px}
 #race .score{font-size:25px}#race .low{padding:12px 10px 7px}
 #race .pw{bottom:100%}#race .tip{bottom:64px;left:98px;font-size:14px}
}
/* Night sky, cut ribbon and enamel buttons shared by the record book and race. */
#race .card:is(.scores,.finish,.pick){
 --gold:#ffdf8b;--ice:#a6f6ee;
 background:radial-gradient(ellipse 80% 210px at 50% 0,#376fa3,transparent),linear-gradient(#232751,#112043 48%,#0b1c35);
 border:2px solid #ffdb87;box-shadow:inset 0 0 0 3px #162039,inset 0 0 0 4px #e8ae574a,0 6px 0 #081328,0 15px 44px #020d218c;
 border-radius:30px;padding:15px 14px 17px;isolation:isolate;font-family:system-ui,sans-serif
}
#race :is(.scores,.finish,.pick) h2{font:900 26px/1.2 system-ui,sans-serif;color:#fff0bb;letter-spacing:-.6px;text-shadow:0 3px #422755}
#race :is(.scores,.finish,.pick) h2:before,#race :is(.scores,.finish,.pick) h2:after{content:'✦';display:inline-block;margin:0 12px;color:#ffcb70;font:18px system-ui;vertical-align:middle}
#race :is(.scores,.finish,.pick) .go{font:900 18px system-ui;background:linear-gradient(#ffe896 0%,#ffc24d 53%,#fda837 54%,#ffbf50);border:2px solid #fff2bc;box-shadow:0 4px #a24f21,0 7px #08142f;color:#4d2718;border-radius:24px}
#race :is(.scores,.finish,.pick) .back{background:#203960;border:1px solid #6485a5;box-shadow:0 3px #0b142e;border-radius:24px;color:#fff}
#race :is(.scores,.finish,.pick) button:active{transform:translateY(2px)}
#race .card.pick .row{margin-inline:-10px;background:linear-gradient(transparent,#0b1c35 20%)}
#race .pick .mine{background:none;border:0;border-block:1px solid #ffdc824f;border-radius:0}
#race .pick .pets button.on{background:radial-gradient(ellipse at top,#5374a9,#213862);border-color:var(--gold)}
#race.end:has(.finish){background:#0b133664;touch-action:pan-y}
#race .card.finish{touch-action:pan-y;overscroll-behavior:contain}
#race .finish .crest{display:flex;align-items:center;justify-content:center;gap:14px;margin:10px auto}
#race .finish .crest .pf{width:72px;height:72px;border:3px solid var(--gold);box-shadow:0 3px 0 #925526}
#race .finish .total{font:1000 clamp(29px,9vw,42px)/1.12 system-ui;color:ivory;text-shadow:0 3px #09132a;letter-spacing:-1px}
#race .finish .land{color:var(--ice);font-size:14px;font-weight:700}
#race .finish .medal{border-radius:0;clip-path:polygon(0 0,100% 0,94% 50%,100% 100%,0 100%,6% 50%);padding:4px 24px}
#race .finish .nums{gap:0;margin-bottom:0;padding-block:8px;border-block:1px solid #ffffff30}
#race .finish .nums div{background:none;border-radius:0;padding:0;color:#c9daee}
#race .finish .nums div+div{border-right:1px solid #ffffff24}
#race .finish .nums b{font:800 clamp(15px,4.6vw,20px) system-ui;color:var(--gold)}
#race .finish .said span{flex-basis:48px;height:48px}
#race .finish .said div{background:none;color:#e1ecff;padding:3px}
#race .finish .said b{color:var(--gold)}
#race .finish .totrain *{white-space:normal}
#race .finish .goal{color:var(--ice);text-align:right;background:none;border:0;margin:0;padding:0 5px}
#race .finish .bond{margin:5px 0}
#race .finish details{font:bold 15px Arial}
#race .finish summary{cursor:pointer;color:#ffdf95;line-height:42px}
#race .finish .row{margin:4px 0 9px}
#race .finish .links{gap:6px;flex-wrap:wrap}
#race .finish .links button{flex:1;min-height:44px;background:none;box-shadow:none;border:0;width:auto;margin:0;font:bold 14px Arial;padding:0;color:#acefe8}
@media(max-width:360px){
 #race .card:is(.scores,.finish,.pick){padding-inline:9px}
 #race .finish .crest{gap:7px}
 #race .finish .crest .pf{width:56px;height:56px}
}
body.racing header,body.racing #wallet,body.racing nav,body.racing #menuBtn,body.racing #dock,body.racing #ctx,body.racing #notice{display:none!important}`;
document.head.appendChild(css);
const ui=document.createElement('div');ui.id='race';document.body.appendChild(ui);
const q=s=>ui.querySelector(s),fmt=n=>Math.floor(n).toLocaleString('en-US'),coinImg=()=>'<img class="coin" src="assets/art/ic_coin.webp" alt="">';
/* pictures of the real models in the race, made by tests/make_race_icons.py */
const pic=n=>'<img src="assets/art/ic_'+n+'.webp" alt="">',ICON={mag:pic('mag'),shield:pic('shield')};
let shown={};const put=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}};
function hud(){document.body.classList.add('racing');ui.className='on';ui.innerHTML='<div class="top"><button class="x panel" aria-label="השהיה"></button><div class="score"><span id="rS">0</span><br><span class="mult" id="rM"><span>×1</span><i></i></span></div><span class="c panel">'+coinImg()+'<b id="rCoins">0</b></span></div><div class="big"></div><div class="tip"></div><div class="low"><div id="journey"></div><div class="bones panel" aria-label="עצמות לריצת ירח"><i></i><i></i><i></i></div><div class="pw"></div></div>';
 q('.x').onclick=()=>KPAUSE.open();shown={};KPAUSE.set({running:()=>state==='run'||state==='count',solo:()=>true,restart(){bank()?start(true):unsaved(()=>start(true))},leave(){bank()?close():unsaved(close)},text:()=>P.coins?'המטבעות שאספתם ('+P.coins+') יישמרו.':''})}
/* leaving in the middle: the silver on the way is his, once; no record, no medal, no hearts */
function bank(){if(state!=='run'&&state!=='count'&&state!=='gone')return true;state='gone';const c=P.coins;if(!c)return true;A.save.silver+=c;if(!A.writeSave()){A.save.silver-=c;return false}P.coins=0;return true}
/* could not save what was collected: try again, or go on without it. Paid once at most, because the coins leave the pocket only with a good save */
function unsaved(go){KPAUSE.set(null);ui.className='on end';ui.innerHTML='<div class="card"><h2>המטבעות לא נשמרו</h2><p>אין מקום לשמירה במכשיר. '+P.coins+' מטבעות מחכים.</p><div class="row"><button class="back panel">להמשיך בלעדיהם</button><button class="go">לנסות שוב</button></div></div>';q('.back').onclick=()=>{A.SFX('close');P.coins=0;go()};q('.go').onclick=()=>{if(bank()){A.SFX('tap');go()}else A.SFX('no')}}
function drawHud(){
 const d=Math.floor(P.s),z=zone(d),here=WORLDS[z],next=WORLDS[z+1];
 put('world',z,()=>{
  const panel=$('journey');if(!panel)return;
  const icon=[null,
   '<g fill="#ffa2c8">'+Array.from({length:5},(_,i)=>'<ellipse cx="25" cy="17" rx="5" ry="7" transform="rotate('+i*72+' 25 25)"/>').join('')+'<circle cx="25" cy="25" r="5" fill="#ffe294"/></g>',
   '<path fill="#7fffee" d="M33 12a15 15 0 1 0 6 21A13 13 0 0 1 33 12"/><path fill="#fff6ba" d="m33 18 2 5 4 2-4 1-2 5-2-5-4-1 4-2z"/>',
   '<g fill="#ffcd5b">'+Array.from({length:8},(_,i)=>'<path d="M25 8l3 7h-6z" transform="rotate('+i*45+' 25 25)"/>').join('')+'<circle cx="25" cy="25" r="8"/></g>'
  ];
  panel.innerHTML='<svg viewBox="0 0 50 50" aria-hidden="true"><circle cx="25" cy="25" r="22" stroke="#47607a" fill="#142840" stroke-width="5"/><circle class="arc" cx="25" cy="25" r="22" stroke="#ffe195" stroke-width="3.5" fill="none" pathLength="100" transform="rotate(-90 25 25)"/>'+icon[next?z+1:z]+'</svg><div>'+(next||here).name+'<small></small></div>'
 });
 put('journey',Math.floor(d/5),()=>{
  const panel=$('journey');if(!panel)return;
  panel.querySelector('small').textContent=next?'בעוד '+fmt(next.at-d)+' מ׳':fmt(d)+' מ׳ בריצה';
  panel.querySelector('.arc').setAttribute('stroke-dasharray',(next?(d-here.at)/(next.at-here.at)*100:100)+' 100')
 });
 put('s',Math.floor(P.score),v=>$('rS').textContent=fmt(v));put('c',P.coins,v=>$('rCoins').textContent=v);
 {const e=$('rM').lastChild;e.style.width=(P.mult>=P.up.cap?100:P.mt*100)+'%'}put('m',P.mult,v=>{const e=$('rM');e.firstChild.textContent='×'+v;e.classList.remove('up');void e.offsetWidth;e.classList.add('up')});
 const n=P.super>0?Math.ceil(P.super/(RUN.superT+P.up.bone)*3):P.bones;put('b',(P.super>0?'s':'')+n,()=>{const e=q('.bones');e.classList.toggle('super',P.super>0);[...e.children].forEach((b,i)=>b.classList.toggle('on',i<n))});
 put('p',(P.mag>0?'m':'')+(P.shield?'s':''),()=>{q('.pw').innerHTML=(P.mag>0?'<div class="m" aria-label="מגנט">'+ICON.mag+'</div>':'')+(P.shield?'<div class="guard" aria-label="מגן">'+ICON.shield+'</div>':'')});if(P.shield)q('.pw .guard').style.setProperty('--p',P.shield/12*100+'%');if(P.mag>0)q('.pw .m').style.setProperty('--p',P.mag/(RUN.magT+P.up.mag)*100+'%')}
const big=(t,s)=>{const b=q('.big');if(b){b.textContent=t;b.className='big'+(s?' s':'')}};let tipT=0,bigT=0;const tip=(t,d=1.6)=>{const b=q('.tip');if(b)b.textContent=t;tipT=d},shout=t=>{big(t,1);bigT=1.1};
/* the window before a run: choose an animal, see the records. menu('scores') = the score board (board.js); the board in the plaza opens it through board() */
const GAME=KBOARD.GAMES[0];
function menu(page,fromCity,way){if(state==='run'||state==='count'||state==='dead'||state==='end'||loading)return;if(state==='off'){state='menu';A.lock(true);A.SFX('open')}ui.className='on menu';const S=A.save,out=()=>{A.SFX('close');close()};ui.scrollTop=0;
 if(page==='scores'){KBOARD.page({box:ui,save:S,sfx:A.SFX,fromCity,game:way?way.split(':')[0].replace(/^mem$/,'memory'):'market',way,go(){A.SFX('tap');menu()},exit(){if(fromCity)out();else{A.SFX('tap');menu()}}});return}
 if(page==='train'){KTRAIN.page({box:ui,save:S,pet,sfx:A.SFX,write:A.writeSave,fromCity,go(){A.SFX('tap');menu()},exit(){if(fromCity)out();else{A.SFX('tap');menu()}}});return}
 mine_();const best=KBOARD.DATA.best(S,GAME),mine=KBOARD.DATA.pet(S,GAME,pet.id);
 ui.innerHTML='<div class="card pick"><img class="host" src="assets/faces/mayor.webp" alt="אלדור, ראש העיר"><h2>דרך השוק</h2><div class="sec"><span>בוחרים חיה</span><button class="link">'+KBOARD.ico('coin')+' לוח השיאים ‹</button></div><div class="pets">'+PETS.filter(p=>!p.rival).map(p=>'<button data-p="'+p.id+'" '+(p.file?'':'disabled ')+'aria-pressed="'+(p===pet)+'" aria-label="'+p.name+(p.file?'':', בקרוב')+'" class="'+(p===pet?'on':'')+KOWN.cls(S,p.id)+'">'+KOWN.tag(S,p.id)+KBOARD.face(p.id)+'<span>'+(p.file?p.name:'בקרוב')+'</span></button>').join('')+'</div>'+window.KBOND.before(S,pet.id,'market')+
 '<div class="mine">'+KBOARD.face(pet.id,'xl')+'<div><small>שיא עם '+pet.name+'</small><b>'+(mine?fmt(mine.s):'—')+'</b></div><div><small>השיא האישי</small><b>'+(best?fmt(best.s):'—')+'</b></div></div>'+
 '<p>החליקו לצדדים, למעלה לקפיצה, למטה להתכופפות</p>'+(best?'<div class="sec"><span>הריצות הטובות שלי</span><small>'+KBOARD.DATA.where+'</small></div>'+KBOARD.list(S,GAME,3):'<div class="none_">'+KBOARD.ico('bone')+' שלוש עצמות מפעילות ריצת ירח<br>'+KBOARD.ico('shield')+' מגן ל־12 שניות או עד פגיעה<br>עלו ברמפות ורוצו על גגות העגלות!</div>')+
 (window.KTRYALL?'<div class="sec"><span>ניסיון: מאיפה מתחילים?</span></div><div class="seg" style="display:grid;grid-template-columns:1fr 1fr;gap:6px">'+WORLDS.map(w=>'<button data-from="'+w.at+'" class="'+(w.at===FROM?'on':'')+'">'+w.name+'</button>').join('')+'</div>':'')+
 '<div class="row"><button class="back panel">לא עכשיו</button><button class="go">יוצאים לדרך!</button></div></div>';ui.querySelectorAll('[data-from]').forEach(b=>b.onclick=()=>{FROM=+b.dataset.from;A.SFX('tap');const t=ui.scrollTop;menu();ui.scrollTop=t});
 ui.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{if(!KOWN.may(b.dataset.p,menu))return;choose(PETS.find(p=>p.id===b.dataset.p));A.SFX('tap');menu()});q('.link').onclick=()=>{A.SFX('tap');menu('scores')};
 {const w=q('[data-wolf]');if(w)w.onclick=()=>{choose(PETS.find(p=>p.id==='wolf2'));A.SFX('tap');menu()}}q('.back').onclick=out;q('.go').onclick=()=>{A.SFX('tap');start()}}
function close(){state='off';KPAUSE.set(null);document.body.classList.remove('racing');ui.className='';ui.innerHTML='';A.takeover(null);A.lock(false);A.showWallet();if(K.onRaceEnd)K.onRaceEnd()}
/* ---------- the bend: everything far away is moved sideways and down on the screen, so a straight road winds and has a horizon ---------- */
const BEND={value:new T.Vector2(0,-.0008)};
function bend(m){const old=m.onBeforeCompile;m.onBeforeCompile=sh=>{if(old)old(sh);sh.uniforms.uBend=BEND;sh.vertexShader='uniform vec2 uBend;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{float bz=mvPosition.z*mvPosition.z;mvPosition.x+=uBend.x*bz;mvPosition.y+=uBend.y*bz;gl_Position=projectionMatrix*mvPosition;}')};
 const key=m.type+(old?old.toString().length:'')+'bend';m.customProgramCacheKey=()=>key;m.needsUpdate=true;return m}
/* town houses: lighter walls, and about half of them get teal roofs instead of red ones (chosen by the place of the house, so it never changes) */
function teal(m){m.onBeforeCompile=sh=>{sh.vertexShader='varying float vTeal;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvTeal=step(.5,fract(sin(instanceMatrix[3].z*12.9898+instanceMatrix[3].x*3.1)*437.5));');
 sh.fragmentShader='varying float vTeal;\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{vec3 c=diffuseColor.rgb;float l=dot(c,vec3(.35,.5,.15)),red=smoothstep(.55,.75,(c.r-c.g)/max(c.r,.02))*smoothstep(.09,.2,c.r);vec3 roof=mix(c*vec3(1.35,1.7,1.5),vec3(.22,1.25,1.18)*(l*1.5+.02),vTeal);diffuseColor.rgb=mix(pow(c,vec3(.8))*1.12,roof,red);}')}}
/* ---------- building with coloured parts: many small shapes become one mesh with one drawing call ---------- */
function Kit(){const pos=[],nor=[],col=[],uv=[],c=new T.Color,m=new T.Matrix4,e=new T.Euler,qt=new T.Quaternion;return {
 add(g,color,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){g=(g.index?g.toNonIndexed():g.clone());m.compose(new V(x,y,z),qt.setFromEuler(e.set(rx,ry,rz)),new V(sx,sy,sz));g.applyMatrix4(m);c.set(color);const p=g.attributes.position,n=g.attributes.normal;
  for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i);pos.push(X,Y,Z);nor.push(nx,ny,nz);col.push(c.r,c.g,c.b);uv.push(...(Math.abs(ny)>.6?[X*.55,Z*.55]:Math.abs(nx)>.6?[Y*.55,Z*.55]:[Y*.55,X*.55]))}return this},
 geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return g}}}
/* a box with soft edges, so wood catches the light like in the city */
const boxes={};function sbox(w,h,d,b=.035){const k=[w,h,d,b].join();if(boxes[k])return boxes[k];const s=new T.Shape,x=w/2-b,y=h/2-b;s.moveTo(-x,-y);s.lineTo(x,-y);s.lineTo(x,y);s.lineTo(-x,y);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:1,steps:1});g.translate(0,0,-(d-2*b)/2);return boxes[k]=g}
const cyl=(r,h,n=12)=>new T.CylinderGeometry(r,r,h,n),HP=Math.PI/2;
const WOOD=['#a8713f','#94602f','#b57f4b','#8a5a34'],DARKW='#6b4322',GOLD='#e0b04a',CLOTHS=[['#e0702e','#f7e6c4'],['#1f8f86','#f3e7cf'],['#b8403a','#f3dcb4'],['#4a6fb5','#f2e6cc']];
/* the sign of Kivora's market: a sprig of three leaves, flat, about 1 high */
function leaf(k,col,x,y,z,sc,ry=0){const g=(rz,l,ox,oy)=>{const b=new T.SphereGeometry(.5,6,4);b.scale(.34*sc*l,.62*sc*l,.09);b.translate(0,.42*sc*l,0);b.rotateZ(rz);b.translate(ox*sc,oy*sc,0);if(ry)b.rotateY(ry);k.add(b,col,x,y,z)};g(0,1,0,-.05);g(.85,.75,0,-.2);g(-.85,.75,0,-.2);const st=new T.BoxGeometry(.06*sc,.42*sc,.06);st.translate(0,-.32*sc,0);if(ry)st.rotateY(ry);k.add(st,col,x,y,z)}
const TEAL=['#23807a','#2b8f87','#1e746f'],CLOTHD='#1c7d77';
function wheels(k,L,r,xs,big){for(const z of xs)for(const s of [-1,1]){const x=s*1.0;k.add(new T.TorusGeometry(r,.08,4,16),DARKW,x,r+.07,z,0,HP);k.add(cyl(.13,.18,10),GOLD,x+s*.02,r+.07,z,0,0,HP);for(let i=0;i<4;i++)k.add(sbox(.055,r*1.9,.07,.014),WOOD[2],x,r+.07,z,i*Math.PI/4)}}
/* the deck wagon: its front is at z 0 and it goes back to z -WLEN; planks to run on at height ROOF */
function makeDeck(ramp){const k=Kit(),W=2.1,L=WLEN,mid=-L/2;
 wheels(k,L,.46,[-1.3,mid,-L+1.3]);k.add(sbox(W-.5,.2,L-.2),DARKW,0,.62,mid);
 for(const s of [-1,1]){k.add(sbox(.1,.5,L-.1),WOOD[0],s*(W/2-.12),1.22,mid);for(let i=0;i<5;i++)k.add(sbox(.13,1,.13),DARKW,s*(W/2-.1),1.1,-.16-i*(L-.32)/4);k.add(sbox(.14,.16,L+.06),TEAL[2],s*(W/2),ROOF-.1,mid);
  /* hanging cloths with the sprig */for(let i=0;i<4;i++){const z=-1.2-i*(L-2.4)/3;k.add(sbox(.05,.62,.66,.02),CLOTHD,s*(W/2+.09),ROOF-.46,z);k.add(sbox(.052,.05,.7,.015),GOLD,s*(W/2+.092),ROOF-.18,z);const t=new T.CylinderGeometry(.33,.0,.3,4,1);t.rotateY(Math.PI/4);t.scale(.075,1,1.4);k.add(t,CLOTHD,s*(W/2+.09),ROOF-.9,z);leaf(k,GOLD,s*(W/2+.13),ROOF-.5,z,.34,s*HP)}}
 const n=20,st=L/n;for(let i=0;i<n;i++)k.add(sbox(W-.04,.1,st-.025,.025),TEAL[i%3],0,ROOF-.05,-st*(i+.5));
 k.add(sbox(W+.06,.2,.12),TEAL[2],0,ROOF-.11,0);k.add(sbox(W+.06,.2,.12),TEAL[2],0,ROOF-.11,-L);for(const s of [-1,1])for(const z of [0,-L])k.add(sbox(.24,.28,.24,.04),GOLD,s*(W/2-.02),ROOF-.1,z);
 k.add(sbox(W-.2,.85,.08),WOOD[1],0,1.05,-.06);leaf(k,GOLD,0,1.05,.02,.5);
 if(ramp){const len=Math.hypot(RAMP,ROOF),a=Math.atan2(ROOF,RAMP);for(let i=0;i<12;i++){const u=(i+.5)/12;k.add(sbox(W-.3,.1,len/12-.03,.025),WOOD[[0,2,1,2][i%4]],0,ROOF*u-.05,RAMP*(1-u),a);for(const s of [-1,1])k.add(new T.BoxGeometry(.06,.03,.06),'#d9d2c4',s*(W/2-.32),ROOF*u+.01,RAMP*(1-u))}
  for(const s of [-1,1]){k.add(sbox(.15,.24,len,.035),WOOD[0],s*(W/2-.08),ROOF/2-.03,RAMP/2,a);k.add(sbox(.2,.2,.3,.04),GOLD,s*(W/2-.08),.1,RAMP-.14,a);k.add(sbox(.12,.9,.12),DARKW,s*(W/2-.16),.45,RAMP*.36)}}
 return k.geo()}
/* the covered wagon: a wooden body with a vaulted orange cloth, iron hoops and a sprig on the front board */
function makeCover(ci){const k=Kit(),W=1.96,L=WLEN,mid=-L/2,[c1,c2,rim]=[['#e8803a','#ee9148','#c4621f'],['#e06a34','#e87c44','#b84e20'],['#e79c3c','#efb052','#bf7a22']][ci];
 wheels(k,L,.46,[-1.2,mid,-L+1.2]);k.add(sbox(W-.4,.2,L-.2),DARKW,0,.6,mid);
 for(const s of [-1,1]){for(let i=0;i<3;i++)k.add(sbox(.08,.22,L-.1),WOOD[i],s*(W/2-.05),.72+i*.235,mid);for(let i=0;i<5;i++)k.add(sbox(.13,.95,.13),DARKW,s*(W/2-.03),1,-.1-i*(L-.2)/4)}
 /* front board */for(let i=0;i<4;i++)k.add(sbox(W-.06,.235,.09),WOOD[[0,1,0,3][i]],0,.7+i*.24,-.03);k.add(sbox(W+.06,.13,.16),DARKW,0,.58,0);k.add(sbox(W+.06,.11,.14),DARKW,0,1.56,0);for(const s of [-1,1])k.add(sbox(.14,1.1,.15),DARKW,s*(W/2-.04),1.05,0);leaf(k,GOLD,0,1.06,.06,.62);k.add(sbox(W-.06,.95,.09),WOOD[1],0,1.05,-L+.03);
 /* the cloth: a half round vault in nine panels, with hoops between them */
 const vault=(r,z0,z1)=>{const g=new T.CylinderGeometry(r,r,z1-z0,12,1,true,-HP,Math.PI);g.rotateX(-HP);g.scale(1,.52,1);g.translate(0,1.46,(z0+z1)/2);return g},R0=W/2+.12,n=8,st=(L+.2)/n;
 for(let i=0;i<n;i++)k.add(vault(R0-(i%2)*.012,.1-st*(i+1),.1-st*i),i%2?c2:c1);for(let i=0;i<=n;i+=2)k.add(vault(R0+.03,.1-st*i-.05,.1-st*i+.05),'#7d6a58');
 for(const z of [.1,-L-.1]){const g=new T.CircleGeometry(R0,16,0,Math.PI);g.scale(1,.52,1);if(z<0)g.rotateY(Math.PI);k.add(g,rim,0,1.46,z)}
 for(const s of [-1,1])for(let i=0;i<14;i++)k.add(cyl(.33,.05,8),i%2?c1:c2,s*(R0+.0),1.46,-.2-i*(L-.4)/13,0,0,HP,.72);for(let i=0;i<5;i++)k.add(cyl(.24,.05,12),i%2?c2:c1,-R0+.24+i*(2*R0-.48)/4,1.46,.13,HP,0,0,1,1,.85);
 for(const s of [-1,1]){k.add(sbox(.2,.3,.2,.04),GOLD,s*(R0-.04),1.5,.08);/* lanterns */k.add(cyl(.05,.12,6),DARKW,s*.76,1.3,.2);k.add(cyl(.14,.07,6),DARKW,s*.76,1.22,.2);k.add(cyl(.14,.06,6),DARKW,s*.76,.9,.2)}
 return k.geo()}
/* two lit lanterns on a wagon that rolls toward us */
function makeGlow(){const k=Kit();for(const s of [-1,1])k.add(cyl(.12,.27,6),'#fff',s*.76,1.06,.2);return k.geo()}
/* a barrier to jump over, .74 high */
function makeBar(){const k=Kit(),W=2.1;for(const s of [-1,1]){k.add(sbox(.2,.86,.2,.04),WOOD[1],s*(W/2-.1),.43,0);k.add(sbox(.26,.14,.26,.04),GOLD,s*(W/2-.1),.84,0);k.add(sbox(.28,.12,.5,.04),DARKW,s*(W/2-.1),.06,0)}k.add(sbox(W-.3,.36,.13,.03),WOOD[2],0,.52,0);k.add(sbox(W-.44,.22,.15,.03),CLOTHD,0,.52,0);for(let i=-1;i<=1;i++)leaf(k,GOLD,i*.5,.54,.09,.2);k.add(sbox(W-.3,.1,.1,.03),WOOD[0],0,.18,0);return k.geo()}
/* a cloth banner to duck under: its edge hangs about 1 m above the ground */
function makeBan(ci){const k=Kit(),W=2.16,[c1,c2]=[[CLOTHD,'#efe2c4'],['#d96a2c','#f3e5c6'],['#b8403a','#f3dcb4']][ci];for(const s of [-1,1]){k.add(cyl(.1,2.6,10),WOOD[1],s*W/2,1.3,0);k.add(new T.SphereGeometry(.16,10,8),GOLD,s*W/2,2.68,0);k.add(cyl(.19,.2,10),DARKW,s*W/2,.1,0);k.add(cyl(.13,.1,10),GOLD,s*W/2,1.05,0)}k.add(cyl(.07,W,10),DARKW,0,2.5,0,0,0,HP);
 k.add(sbox(W-.16,1.02,.06,.02),c1,0,1.96,0);k.add(sbox(W-.14,.16,.08,.02),c2,0,2.4,0);for(let i=0;i<6;i++){const w=(W-.16)/6,x=-(W-.16)/2+w*(i+.5);k.add(cyl(w/2,.06,12),c1,x,1.44,0,HP);k.add(new T.TorusGeometry(w/2-.01,.02,4,10,Math.PI),GOLD,x,1.44,.03,0,0,Math.PI)}leaf(k,GOLD,0,1.95,.06,.6);return k.geo()}
/* things to collect. One look for all: smooth, shiny, gold edges and a teal crystal, like the rest of Kivora */
const flat=(pts,d,b=.03)=>{const g=new T.ExtrudeGeometry(new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1]))),{depth:d-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:2,steps:1});g.translate(0,0,-(d-2*b)/2);return g};
/* a raised paw, about sc wide */
function paw(k,col,x,y,z,sc){for(const [a,b,w,h,r] of [[-.42,.1,.15,.2,.4],[-.17,.38,.16,.23,.1],[.17,.38,.16,.23,-.1],[.42,.1,.15,.2,-.4],[0,-.17,.34,.27,0]])k.add(new T.SphereGeometry(1,10,7),col,x+a*sc,y+b*sc,z,0,0,r,w*sc,h*sc,.05)}
function makeBone(){const k=Kit(),C='#f3c987',pr=[];for(let i=0;i<=10;i++){const u=i/10*2-1;pr.push(new T.Vector2(.082+.05*u*u*u*u,u*.27))}k.add(new T.LatheGeometry(pr,14),C,0,0,0,0,0,HP);for(const a of [-1,1])for(const t of [-1,1])k.add(new T.SphereGeometry(.135,14,10),C,a*.31,t*.1,0);
 k.add(cyl(.108,.2,14),'#16756f',0,0,0,0,0,HP);for(const x of [-.11,.11])k.add(new T.TorusGeometry(.1,.022,6,18),GOLD,x,0,0,0,HP);paw(k,'#ffd873',0,0,.112,.15);return k.geo()}
function makeMagnet(){const k=Kit(),U=(a0,a1,y1)=>{const o=[],n=14;for(let i=0;i<=n;i++){const a=Math.PI+i/n*Math.PI;o.push([Math.cos(a)*.36,Math.sin(a)*.36])}o.push([.36,y1],[.16,y1]);for(let i=0;i<=n;i++){const a=-i/n*Math.PI;o.push([Math.cos(a)*.16,Math.sin(a)*.16])}o.push([-.16,y1],[-.36,y1]);return o};
 k.add(flat(U(0,0,.17),.2),'#e0281f',0,-.04,0);for(const a of [-1,1]){k.add(sbox(.27,.17,.25,.035),'#c9d3df',a*.26,.28,0);k.add(sbox(.275,.05,.255,.02),GOLD,a*.26,.165,0)}k.add(new T.OctahedronGeometry(.1),'#7ff0e2',0,-.3,.1,0,0,0,.85,1.1,.6);return k.geo()}
function makeShield(){const k=Kit(),S=z=>{const o=[[0,-.46]];const side=[[.2,-.3],[.33,-.1],[.37,.12],[.37,.33],[.18,.35],[0,.43]];for(const p of side)o.push(p);for(const p of side.slice(0,5).reverse())o.push([-p[0],p[1]]);return o.map(p=>[p[0]*z,p[1]*z])};
 k.add(flat(S(1),.13,.04),GOLD);k.add(flat(S(.8),.2,.03),'#1fae9f');k.add(flat(S(.55),.23,.03),'#35d0bf');paw(k,'#ffd873',0,.02,.115,.42);return k.geo()}
/* the silver coin: a round disc with a slanted edge; the rim and the sprig are raised by a normal map made here */
function coinGeo(){const pr=[[0,.045],[.31,.045],[.36,.018],[.36,-.018],[.31,-.045],[0,-.045]].map(p=>new T.Vector2(...p)),g=new T.LatheGeometry(pr,26).toNonIndexed();g.rotateX(HP);const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;
 for(let i=0;i<p.count;i+=3){const face=[0,1,2].every(k=>Math.abs(p.getZ(i+k))>.04);for(let k=i;k<i+3;k++){const x=p.getX(k),y=p.getY(k),z=p.getZ(k),d=Math.hypot(x,y)||1,s_=Math.sign(z)||1;if(face){n.setXYZ(k,0,0,s_);u.setXY(k,.5+x*s_/.64,.5+y/.64)}else{const w=Math.abs(z)>.04?.75:.2;n.setXYZ(k,x/d*(1-w*.5),y/d*(1-w*.5),s_*w);u.setXY(k,.5,.02)}}}return g}
/* a normal map from a grey height picture */
function relief(c,pow){const w=c.width,x=c.getContext('2d'),a=x.getImageData(0,0,w,w).data,o=x.createImageData(w,w),H=(i,j)=>a[(((j+w)%w)*w+(i+w)%w)*4]/255;for(let j=0;j<w;j++)for(let i=0;i<w;i++){const dx=(H(i-1,j)-H(i+1,j))*pow,dy=(H(i,j+1)-H(i,j-1))*pow,l=Math.hypot(dx,dy,1),k=(j*w+i)*4;o.data[k]=(dx/l*.5+.5)*255;o.data[k+1]=(dy/l*.5+.5)*255;o.data[k+2]=(1/l*.5+.5)*255;o.data[k+3]=255}x.putImageData(o,0,0)}
/* ---------- the scene: built once ---------- */
/* ChatGPT's paintings, cut out by labs/shared/cut_art.py. Each is one flat picture that looks at the runner: very light. [file, width/height] */
const ART={fl_blue:320/311,fl_gold:320/289,fl_pink:320/271,fox:329/448,bear:448/435,spool:448/423,baskets:512/423,statue:213/448,bell:574/640};
/* city buildings and props, light versions (assets/props/lite). front = the model's front looks at the road */
const KINDS={cottage:{cap:16,front:1},carpentry:{cap:12,front:1},clothes_shop:{cap:12,front:1},animal_house:{cap:10,front:1},stall:{cap:16,front:1},lantern:{cap:26},planter:{cap:16},crates:{cap:16},barrel:{cap:22},pot:{cap:22},fence:{cap:40,front:1},well:{cap:4},tree:{cap:34},pine:{cap:30},blossom:{cap:16},bush:{cap:36},mush:{cap:30},rocks:{cap:30},cr_aqua:{cap:14},gate:{cap:3}};
const GLOW={};
let road=[],coins=null,coinSh=null,wood=null,glowM=null,shadeM=null,itemM=null,blob=null,halo=null,skin=null,skyM=null,hillM=null,mixer=null,acts={},curClip='',loaded=false,loading=false,crateSrc=[];
const _m=new T.Matrix4(),_m2=new T.Matrix4(),_p=new V,_q=new T.Quaternion,_s=new V,UP=new V(0,1,0);
const BITS=[];/* dust, sparks, splinters: one pool */
function bit(x,y,z,vx,vy,vz,col,size,life,grav=0){const b=BITS.find(b=>b.t<=0);if(!b)return;b.s.position.set(x,y,z);b.v.set(vx,vy,vz);b.s.material.color.set(col);b.size=size;b.t=b.life=life;b.g=grav;b.s.visible=true}
function bits(dt){for(const b of BITS){if(b.t<=0)continue;b.t-=dt;if(b.t<=0){b.s.visible=false;continue}b.v.y+=b.g*dt;b.s.position.addScaledVector(b.v,dt);const u=b.t/b.life;b.s.material.opacity=Math.min(1,u*2);b.s.scale.setScalar(b.size*(1.3-u*.5))}}
const burst=(n,cols,pow=4)=>{for(let i=0;i<n;i++)bit(P.x+(Math.random()-.5),P.y+.3+Math.random()*.9,-P.s+(Math.random()-.5),(Math.random()-.5)*pow,1.5+Math.random()*pow*.7,(Math.random()-.5)*pow-P.v*.4,cols[i%cols.length],.4+Math.random()*.4,.6,-9)};
/* meshes of what stands on the road are kept and used again */
const POOL={},GEO={},MAKE={bar:makeBar,ban0:()=>makeBan(0),ban1:()=>makeBan(1),ban2:()=>makeBan(2),bone:makeBone,mag:makeMagnet,shield:makeShield};
/* a model's shape as plain numbers, moved by a matrix */
const GETS=['getX','getY','getZ','getW'];function plain_(src,mx){const fl=new T.BufferGeometry();for(const n of ['position','normal','uv']){const a=src.attributes[n];if(!a)continue;const arr=new Float32Array(a.count*a.itemSize);for(let i=0;i<a.count;i++)for(let c=0;c<a.itemSize;c++)arr[i*a.itemSize+c]=a[GETS[c]](i)/* packed files have no getComponent: until 1.1.2027 the crates failed here, without a word, and were hit unseen */;fl.setAttribute(n,new T.BufferAttribute(arr,a.itemSize))}fl.setIndex(src.index);return fl.applyMatrix4(mx)}
/* the crates did not load: crates of our own, so nothing is ever hit without being seen */
function spare(){const k=Kit(),box=(x,y,z,w)=>{k.add(sbox(w,w,w,.04),'#b8793f',x,y+w/2,z);for(const e of [-1,1]){k.add(sbox(w+.06,.1,w+.06,.02),'#6b4020',x,y+w/2+e*(w/2-.05),z);k.add(sbox(.1,w,w+.06,.02),'#6b4020',x+e*(w/2-.05),y+w/2,z)}};box(-.46,0,0,.86);box(.46,0,.05,.86);box(.02,.87,0,.84);return k.geo()}
function get(type){const p=POOL[type]=POOL[type]||[];let o=p.pop();if(!o){o=new T.Group;const add=(g,m)=>{const k=new T.Mesh(g,m);k.frustumCulled=false;o.add(k);return k},shade=(w,l,z)=>{const s=add(new T.PlaneGeometry(w,l,1,6),shadeM);s.rotation.x=-HP;s.position.set(0,.022,z);s.renderOrder=1};
  if(type[0]==='w'){const g=type.slice(0,3);GEO[g]=GEO[g]||(type[1]==='d'?makeDeck(type[2]==='r'):makeCover(+type[1]));add(GEO[g],wood);if(type[1]!=='d')add(GEO.glow=GEO.glow||makeGlow(),glowM);shade(3,WLEN+1.2,-WLEN/2);if(type[2]==='r')shade(2.7,RAMP,RAMP/2-.6)}
  else if(MAKE[type]){GEO[type]=GEO[type]||MAKE[type]();const it=type==='bone'||type==='mag'||type==='shield';if(it){const h=add(new T.PlaneGeometry(1.9,1.9),GLOW[type]);h.position.z=-.25;h.renderOrder=2}add(GEO[type],it?itemM:wood);if(!it)shade(2.6,1.3,0)}
  else{if(crateSrc.length)for(const c of crateSrc)add(c.g,c.m);else add(GEO.spare=GEO.spare||spare(),wood);shade(2.6,2.2,0)}
  o.type_=type;scene.add(o)}o.visible=true;return o}
function give(o){o.visible=false;POOL[o.type_].push(o)}
function build(done){
 scene=new T.Scene;scene.background=new T.Color('#8fc3e8');scene.fog=new T.Fog('#b4d3dc',48,VIEW);
 cam=new T.PerspectiveCamera(62,innerWidth/innerHeight,.1,300);
 /* the light of the city, so both places belong together */
 scene.add(new T.HemisphereLight(0xc9e9ff,0xc2ae77,2.2));const sun=new T.DirectionalLight(0xffe0a9,3);sun.position.set(6,10,7);scene.add(sun);const fill=new T.DirectionalLight(0xb5e5f6,.6);fill.position.set(-5,3,-5);scene.add(fill);
 const tl=new T.TextureLoader(),tex=(u,a,b,col=true)=>{const t=tl.load(u);if(col)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(a,b);t.anisotropy=8;return t};
 skyM=new T.Mesh(new T.CylinderGeometry(190,190,198,48,1,true),new T.MeshBasicMaterial({map:tex('assets/sky.jpg?v=2',2,1),side:T.BackSide,fog:false,depthWrite:false}));skyM.renderOrder=-2;scene.add(skyM);
 const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t};
 /* green hills behind the town, painted once in code: three rows, the near ones brighter, with groves, bushes and a path */
 {const W=2048,H=320,wave=(a,b,c,x)=>Math.sin(x/W*Math.PI*2*a)*b+Math.sin(x/W*Math.PI*2*(a*2+1)+c)*b*.45,hills=cv(W,H,x=>{let q=7;const rn=()=>(q=(q*16807)%2147483647)/2147483647;
   for(const [base,a,amp,c,top,bot,trees] of [[120,3,34,1,'#8fc0a4','#a9d0a6',60],[170,4,30,3,'#7db862','#a2d07c',90],[222,5,24,5,'#74b544','#a4d468',110]]){const y=i=>base+wave(a,amp,c,i),g=x.createLinearGradient(0,base-amp*1.5,0,H);g.addColorStop(0,top);g.addColorStop(1,bot);x.fillStyle=g;x.beginPath();x.moveTo(0,H);for(let i=0;i<=W;i+=4)x.lineTo(i,y(i));x.lineTo(W,H);x.fill();
    x.lineWidth=5;x.strokeStyle='#f5f3c055';x.beginPath();for(let i=0;i<=W;i+=4)x[i?'lineTo':'moveTo'](i,y(i)+3);x.stroke();
    const k=base/222;for(let i=0;i<trees;i++){const X=rn()*W,Y=y(X)+rn()*rn()*70,r=(5+rn()*8)*k;if(rn()<.35){x.fillStyle=base<150?'#7fae9a':'#4f8a55';x.beginPath();x.ellipse(X,Y-r*1.1,r*.42,r*1.7,0,0,7);x.fill()}else for(const [dx,dy,m,cl] of [[0,0,1,base<150?'#86b59c':'#5c9a48'],[-r*.3,-r*.4,.62,base<150?'#97c4a8':'#7fb95a']]){x.fillStyle=cl;x.beginPath();x.arc(X+dx,Y-r*.6+dy,r*m,0,7);x.fill()}}}});
  hillM=new T.Mesh(new T.CylinderGeometry(172,172,58,64,1,true),new T.MeshBasicMaterial({map:hills,side:T.BackSide,transparent:true,fog:false,depthWrite:false}));hills.repeat.set(2,1);hills.wrapT=T.ClampToEdgeWrapping;hillM.renderOrder=-1;scene.add(hillM)}
 /* long strips that stay with the animal; only their pictures move. Many cuts along the length, so they can bend */
 const strip=(w,x,y,url,tw,tl_,col,nurl,turn)=>{const L=VIEW+22,t=turn?tex(url,L/tl_,1):tex(url,w/tw,L/tl_),m=new T.MeshStandardMaterial({map:t,roughness:.95,color:col});if(nurl)m.normalMap=tex(nurl,w/tw,L/tl_,false);const g=new T.PlaneGeometry(w,L,1,90);if(turn){/* the stripe picture lies along x: turn it along the road */const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getY(i),u.getX(i))}const o=new T.Mesh(g,bend(m));o.rotation.x=-HP;o.position.set(x,y,0);o.frustumCulled=false;scene.add(o);road.push({o,t,n:m.normalMap,tl:tl_,L,turn})};
 strip(240,0,-.03,'assets/grass3.webp',5,5,'#c3dba0');strip(HALF*2+5.4,0,-.012,'assets/paver.webp',3.4,3.4,'#e9dcc6');strip(HALF*2,0,0,'assets/paving.jpg',3.6,3.6,'#f4eee2');for(const x of [-1.5,-.5,.5,1.5])strip(.3,x*LANE,.012,'assets/stripe.png',.3,3.2,'#ffffff',null,1);
 {const k=Kit(),n=Math.ceil((VIEW+22)/1.1);for(let i=0;i<n;i++)k.add(sbox(.42,.3,1.04,.06),['#d8cbb0','#cbbd9f','#e0d5bd'][i%3],0,.08,-i*1.1);const g=k.geo(),m=bend(new T.MeshStandardMaterial({vertexColors:true,roughness:.95}));for(const s of [-1,1]){const o=new T.Mesh(g,m);o.position.x=s*(HALF+.2);o.frustumCulled=false;scene.add(o);road.push({o,step:3.3})}}
 /* a light wood grain that is multiplied with the colour of each part */
 const grain=cv(256,256,x=>{x.fillStyle='#f4f1ec';x.fillRect(0,0,256,256);for(let i=0;i<150;i++){x.globalAlpha=.1+Math.random()*.2;x.fillStyle=i%3?'#b59f86':'#ffffff';x.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*2.2,50+Math.random()*150)}});
 wood=bend(new T.MeshStandardMaterial({vertexColors:true,map:grain,roughness:.88}));itemM=bend(new T.MeshStandardMaterial({vertexColors:true,roughness:.4,emissive:'#ffffff',emissiveIntensity:.16}));glowM=bend(new T.MeshBasicMaterial({color:'#ffe9a8'}));
 const soft=cv(128,128,x=>{const d=x.createImageData(128,128);for(let j=0;j<128;j++)for(let i=0;i<128;i++){const e=v=>{const u=Math.min(1,Math.max(0,Math.min(v,127-v)/26));return u*u*(3-2*u)};d.data[(j*128+i)*4+3]=255*e(i)*e(j)}x.putImageData(d,0,0)});shadeM=bend(new T.MeshBasicMaterial({map:soft,transparent:true,opacity:.42,depthWrite:false}));
 /* what shiny things mirror: a small painted sky, a warm horizon and a few bright lamps */
 const env=(()=>{const sc=new T.Scene,m=cv(256,128,x=>{const g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,'#ffffff');g.addColorStop(.42,'#a9d2f2');g.addColorStop(.5,'#fff3d8');g.addColorStop(.56,'#b98f5e');g.addColorStop(1,'#5e6a78');x.fillStyle=g;x.fillRect(0,0,256,128);x.fillStyle='#fff';for(const [a,b,w,h] of [[24,14,34,30],[120,22,18,34],[196,10,40,24]])x.fillRect(a,b,w,h)});sc.add(new T.Mesh(new T.SphereGeometry(10,24,12),new T.MeshBasicMaterial({map:m,side:T.BackSide})));const pm=new T.PMREMGenerator(renderer),t=pm.fromScene(sc,.03).texture;pm.dispose();return t})();
 itemM.envMap=env;itemM.envMapIntensity=.3;itemM.roughness=.28;itemM.metalness=.15;itemM.emissiveIntensity=0;
 /* the paw of Kivora, as on the screen icons */{const sprig=(x,f)=>{x.fillStyle=f;const e=(a,b,rx,ry,r)=>{x.beginPath();x.ellipse(a,b,rx,ry,r,0,7);x.fill()};e(75,118,15,21,-.45);e(106,82,17,25,-.12);e(150,82,17,25,.12);e(181,118,15,21,.45);x.beginPath();x.moveTo(128,116);x.bezierCurveTo(160,116,182,152,176,172);x.bezierCurveTo(168,194,146,180,128,180);x.bezierCurveTo(110,180,88,194,80,172);x.bezierCurveTo(74,152,96,116,128,116);x.fill()},ring=(x,r,w,f)=>{x.strokeStyle=f;x.lineWidth=w;x.beginPath();x.arc(128,128,r,0,7);x.stroke()};
  const face=cv(256,256,x=>{x.fillStyle='#b4c1d4';x.fillRect(0,0,256,256);const g=x.createRadialGradient(128,110,10,128,128,120);g.addColorStop(0,'#e6edf6');g.addColorStop(1,'#a3b3c9');x.fillStyle=g;x.beginPath();x.arc(128,128,110,0,7);x.fill();ring(x,100,7,'#60728f');ring(x,117,14,'#d6e0ec');x.shadowColor='#50627c';x.shadowBlur=9;sprig(x,'#45597a')});
  const bump=cv(256,256,x=>{x.fillStyle='#666';x.fillRect(0,0,256,256);ring(x,116,18,'#fff');x.shadowColor='#bbb';x.shadowBlur=6;sprig(x,'#eee');});relief(bump.image,3);bump.colorSpace=T.NoColorSpace;bump.needsUpdate=true;
  const coinM=bend(new T.MeshStandardMaterial({map:face,normalMap:bump,metalness:.62,roughness:.22,envMap:env,envMapIntensity:1,emissive:'#ffffff',emissiveMap:face,emissiveIntensity:.13}));
  coins=new T.InstancedMesh(coinGeo(),coinM,240);coins.frustumCulled=false;coins.count=0;scene.add(coins);
  const sg=new T.PlaneGeometry(.95,.7);sg.rotateX(-HP);coinSh=new T.InstancedMesh(sg,bend(new T.MeshBasicMaterial({map:cv(64,64,x=>{const g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(0,0,64,64)}),transparent:true,opacity:.42,depthWrite:false})),240);coinSh.frustumCulled=false;coinSh.count=0;coinSh.renderOrder=1;scene.add(coinSh);
  /* a soft light behind each thing to collect, in its own colour */
  const gl=cv(128,128,x=>{const g=x.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,'#ffff');g.addColorStop(.35,'#fff9');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,128,128)});for(const [k,c] of [['bone','#cdbcff'],['mag','#ffb27a'],['shield','#7ff5e4']])GLOW[k]=bend(new T.MeshBasicMaterial({map:gl,color:c,transparent:true,opacity:.8,depthWrite:false}))}
 const round=cv(64,64,x=>{const g=x.createRadialGradient(32,32,4,32,32,32);g.addColorStop(0,'#000');g.addColorStop(.55,'#000a');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(0,0,64,64)});blob=new T.Mesh(new T.PlaneGeometry(1.15,1.9),new T.MeshBasicMaterial({map:round,transparent:true,opacity:.5,depthWrite:false}));blob.renderOrder=2;scene.add(blob);
 const bm=cv(32,32,x=>{const g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'#fff');g.addColorStop(.5,'#fffc');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,32,32)});
 for(let i=0;i<70;i++){const sp=new T.Sprite(new T.SpriteMaterial({map:bm,transparent:true,depthWrite:false}));sp.visible=false;scene.add(sp);BITS.push({s:sp,v:new V,t:0,life:1,size:1,g:0})}
 halo=new T.Mesh(new T.SphereGeometry(1.05,20,14),/* a bubble: clear in the middle, bright at its edge */new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying float r;void main(){vec4 p=modelViewMatrix*vec4(position,1.);r=1.-abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz)));gl_Position=projectionMatrix*p;}',fragmentShader:'varying float r;void main(){gl_FragColor=vec4(.56,1.,.92,.06+.75*pow(r,2.6));}'}));halo.visible=false;scene.add(halo);
 skin=new T.Group;skin.rotation.order='YXZ';scene.add(skin);
 /* an orange street banner on a pole, like in the target picture */
 {const k=Kit();k.add(cyl(.075,4.2,8),DARKW,0,2.1,0);k.add(new T.SphereGeometry(.14,8,6),GOLD,0,4.25,0);k.add(cyl(.05,1,8),GOLD,0,3.95,.45,HP);k.add(sbox(.05,1.9,.74,.02),'#dc6d2a',0,2.95,.5);k.add(sbox(.056,1.9,.07,.02),GOLD,0,2.95,.16);k.add(sbox(.056,1.9,.07,.02),GOLD,0,2.95,.84);const t=new T.CylinderGeometry(.37,0,.4,4,1);t.rotateY(Math.PI/4);t.scale(.07,1,1.42);k.add(t,'#dc6d2a',0,1.8,.5);for(const x of [.04,-.04])leaf(k,GOLD,x,3,.5,.5,HP);
  const K_=KINDS.flag={cap:14,h:4.4,w:1,d:.2,front:0,code:1};const inst=new T.InstancedMesh(k.geo(),wood,K_.cap);inst.frustumCulled=false;inst.count=0;scene.add(inst);K_.parts=[{inst,base:new T.Matrix4()}]}
 for(const n in ART){const t=tl.load('assets/art/'+n+'.webp');t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const w=ART[n],g=new T.PlaneGeometry(w,1);g.translate(0,.485,0);{const a=g.attributes.normal;for(let i=0;i<a.count;i++)a.setXYZ(i,0,.8,.6)}
  const inst=new T.InstancedMesh(g,bend(new T.MeshStandardMaterial({map:t,alphaTest:.45,roughness:1,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.12,side:T.DoubleSide})),n[2]==='_'?40:n==='bell'?3:6);inst.frustumCulled=false;inst.count=0;scene.add(inst);KINDS[n]={cap:inst.instanceMatrix.count,h:1,wide:27/* the bell tower: its feet stand 4.2 from the middle */,w,d:.1,front:0,code:1,pic:1,parts:[{inst,base:new T.Matrix4()}]}}
 let left=Object.values(KINDS).filter(k=>!k.code).length+1;/* the models and the animal */const one=()=>{if(--left===0)done()};
 for(const k in KINDS)if(!KINDS[k].code)A.loader().load('assets/props/lite/'+k+'.glb',g=>{const root=g.scene;root.updateMatrixWorld(true);const b=new T.Box3().setFromObject(root),sz=b.getSize(new V),N=new T.Matrix4().makeTranslation(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2),K_=KINDS[k];
  K_.h=sz.y;K_.w=sz.x;K_.d=sz.z;K_.parts=[];root.traverse(o=>{if(!o.isMesh)return;const m=o.material;m.metalness=0;m.roughness=Math.max(m.roughness??1,.85);if(m.map)m.map.anisotropy=4;if(K_.front&&K_.cap<17&&k!=='stall')teal(m);bend(m);const inst=new T.InstancedMesh(o.geometry,m,K_.cap);inst.frustumCulled=false;inst.count=0;scene.add(inst);const base=N.clone().multiply(o.matrixWorld);K_.parts.push({inst,base});
   if(k==='gate'){/* the gate was made narrower than our road: its feet stood in the side lanes. Opened to 4.2 on each side (the outer lanes reach 3.4 with the animal), and what lies lower than the arch is moved out of the way */const sx=4.2/1.86*9.4/sz.y,g=plain_(o.geometry,base),a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i)*sx;a.setX(i,a.getY(i)<sz.y*.47&&Math.abs(x)<4.2?(x<0?-4.2:4.2):x)}/* its threshold lay across the road like a bar: gone */{const ix=g.index?g.index.array:[...Array(a.count).keys()],out=[];for(let i=0;i<ix.length;i+=3){const t=[ix[i],ix[i+1],ix[i+2]];if(t.every(v=>a.getY(v)<sz.y*.47)&&Math.min(...t.map(v=>a.getX(v)))<0&&Math.max(...t.map(v=>a.getX(v)))>0)continue;out.push(...t)}g.setIndex(out)}inst.geometry=g;K_.parts[K_.parts.length-1].base=new T.Matrix4();K_.wide=1}
   if(k==='crates'){/* the crate stack on a lane is the same model, unpacked to plain numbers so it can be scaled */const s=Math.min(1.75/sz.y,2.1/sz.x);for(const [x,t] of [[-.43,0],[.43,Math.PI]])/* two stacks: as wide as what one runs into */{const fl=plain_(o.geometry,new T.Matrix4().makeTranslation(x,0,0).multiply(new T.Matrix4().makeRotationY(t)).multiply(new T.Matrix4().makeScale(s,s,s)).multiply(base));crateSrc.push({g:fl,m})}}});one()},null,e=>{console.warn('market race: '+k+' did not load',e);one()});
 paintWorld=makeWorlds(sun);loadPet(one)}
function loadPet(done){A.loader().load(A.assets+pet.file,g=>{while(skin.children.length)skin.remove(skin.children[0]);skin.add(g.scene);g.scene.scale.setScalar(pet.scale);g.scene.position.y=pet.y;g.scene.traverse(o=>{if(o.isMesh)o.frustumCulled=false});A.vivid(g.scene,.2,1.3);
  g.scene.userData.board=2;if(window.KGEAR)KGEAR.dress(T,g.scene,pet.id,KGEAR.of(A.save,pet.id)).catch(()=>{});
  mixer=new T.AnimationMixer(g.scene);acts={};for(const c of g.animations)acts[c.name]=mixer.clipAction(c);curClip='';skin.userData.pet=pet.id;done()},null,done)}
/* on the storm board he stands; the jumps and the turns are the same */const rides=()=>!!(skin&&skin.children[0]&&skin.children[0].userData.ride);
function clip(n,once,rate=1){if(rides()){n=pet.idle;once=false;rate=1.5}const a=acts[n];if(!a||(curClip===n&&!once))return;a.reset().setEffectiveTimeScale(rate).setEffectiveWeight(1).setLoop(once?T.LoopOnce:T.LoopRepeat,once?1:Infinity);a.clampWhenFinished=!!once;a.play();if(curClip&&curClip!==n&&acts[curClip])acts[curClip].crossFadeTo(a,.09,false);curClip=n}
/* ---------- the sides of the road: three places that follow each other, market street, gardens, forest ---------- */
let stallN=-1,side=[],sideS=[0,0],backS=0,zoneS=0,sideN=0;
/* Two continuous crossings. Distances are metres from the market start.
   Scenery uses its own deterministic layout, never the obstacle seed. */
const WORLDS=[{at:0,name:'דרך השוק'},{at:2500,name:'עמק הפריחה'},{at:6000,name:'היער הקסום'},{at:10500,name:'קניון השמש'}];
const zone=s=>WORLDS.reduce((z,w,i)=>s>=w.at?i:z,0);
const gates=WORLDS.slice(1).map(x=>x.at);
let paintWorld;
function makeWorlds(sun){
 const gold='#ffc358',teal='#195465',cream='#fff4ba';
 const addMesh=(k,lit=false)=>{
  const m=lit?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshStandardMaterial({vertexColors:true,roughness:.72});
  const o=new T.Mesh(k.geo(),bend(m));scene.add(o);return o
 };
 const gem=new T.OctahedronGeometry(1),ball=new T.SphereGeometry(1,7,5);
 const arches=gates.map((at,i)=>{
  const k=Kit(),glow=Kit(),jewel=['#ff8bb8','#51ffe8','#ffb039'][i],stone=['#9f4169','#273963','#9b3827'][i];
  for(const side of [-1,1]){
   const x=5.35*side;
   k.add(new T.CylinderGeometry(.62,.88,4.8,10),stone,x,2.4);
   for(const [y,w,h,c] of [[.4,1.05,.8,teal],[.9,.97,.25,gold],[4.45,.85,.3,gold],[4.88,1,.55,teal],[5.25,.98,.22,gold]])
    k.add(new T.CylinderGeometry(w,w,h,10),c,x,y);
   for(const dx of [-.36,.36])k.add(sbox(.12,3.3,.16),gold,x+dx,2.7,.69);
   glow.add(gem,jewel,x,2.8,.82,0,0,0,.34,.86,.31);
   k.add(new T.ConeGeometry(.81,1.5,8),stone,x,6.08);
   glow.add(gem,cream,x,6.94,0,0,0,0,.19,.45,.19);
  }
  for(const [r,w,c] of [[5.35,.58,teal],[5.81,.15,gold],[4.86,.12,gold]]){
   k.add(new T.TorusGeometry(r,w,8,36,Math.PI),c,0,5,0,0,0,0,1,.69,1);
  }
  for(let j=1;j<16;j++){
   const a=Math.PI*j/16;
   glow.add(gem,j%2?cream:jewel,5.34*Math.cos(a),5+3.68*Math.sin(a),.58,0,0,a-HP,.13,.26,.14);
  }
  k.add(new T.CylinderGeometry(1.22,1.22,.56,24),gold,0,8.6,.58,HP);
  k.add(new T.CylinderGeometry(1.08,1.08,.6,24),stone,0,8.6,.62,HP);
  if(i===2){
   for(let j=0;j<12;j++){
    const a=j*Math.PI/6;
    glow.add(gem,j%2?cream:jewel,.73*Math.cos(a),8.6+.73*Math.sin(a),1,0,0,a,.23,.09,.14);
    k.add(gem,gold,1.48*Math.cos(a),8.6+1.48*Math.sin(a),.6,0,0,a,.48,.19,.18);
   }
   glow.add(ball,'#ffde62',0,8.6,1,0,0,0,.47,.47,.18);
  }else if(i)glow.add(new T.TorusGeometry(.65,.21,8,24,Math.PI*1.45),jewel,0,8.6,1,0,0,.9);
  else for(let j=0;j<5;j++){const a=j*2*Math.PI/5;glow.add(ball,'#ffd2e8',.5*Math.cos(a),8.6+.5*Math.sin(a),1,0,0,a,.43,.26,.12)}
  glow.add(gem,cream,0,8.6,1.16,0,0,0,.25,.3,.16);
  const meshes=[addMesh(k),addMesh(glow,true)];
  for(const o of meshes)o.position.z=-at;
  return {at,meshes}
 });
 /* One repeating stretch of roadside flowers or lantern mushrooms per biome. */
 const banks=[1,2,3].map(z=>{
  const k=Kit(),glow=Kit();
  for(let i=0;i<32;i++)for(const side of [-1,1]){
   const x=side*(4.65+.75*(1+Math.sin(i*42+side))),y=.55+.52*(1+Math.sin(i*13+side)),d=-i*5-side;
   if(z===1){
    for(let j=0;j<3;j++)k.add(ball,['#ee68a3','#fff6f0','#ffa6bf'][j],x+.36*(j-1),.33+.09*j,d+j*.28,0,0,0,.42,.39,.5);
   }else if(z===3){
    // Layered sandstone mesas. Even the tips of the tilted crystals stay outside the road.
    const H=6+6*(1+Math.sin(143*i+side)),X=side*(10+2*Math.cos(i+side));
    const slab=(r,b,h,base,c)=>k.add(new T.CylinderGeometry(r,b,h,7),c,X,base+h/2,d,0,i);
    slab(2.55,3.9,H*.64,0,'#b95438');
    slab(2.58,2.7,H*.09,H*.64,'#ffae5b');
    slab(2.17,2.52,H*.24,H*.73,'#d66b3e');
    slab(2.46,2.48,H*.04,H*.97,'#ffbd6c');
    for(let j=-1;j<=1;j++){
     const h=(j?.63:1.25)*y;
     k.add(gem,j?'#ea6529':'#ffb32d',side*5.4+j*.48,h*.38,d,0,0,-j*.36,.48,h*.75,.52);
     glow.add(gem,'#fff2ac',side*5.4+j*.54,h*.77,d+.28,0,0,-j*.36,.06,h*.18,.07);
    }
   }else{
    k.add(new T.CylinderGeometry(.12,.24,y,7),'#ad91cf',x,y/2,d);
    k.add(ball,i%3?'#6063c2':'#219e9e',x,y,d,0,0,0,.66,.39,.66);
    glow.add(new T.TorusGeometry(.58,.055,5,14),i%3?'#94fff0':'#fff7ab',x,y-.14,d,HP);
    glow.add(gem,'#fff3a1',x,y+.57,d,0,0,0,.08,.16,.08)
   }
  }
  const group=[addMesh(k),...(z>=2?[addMesh(glow,true)]:[])];
  return group.flatMap(o=>{const other=o.clone();scene.add(other);return [o,other]})
 });
 const palettes=[['#b4d3dc','#ffffff','#ffffff','#f4eee2','#e9dcc6','#c3dba0','#ffe0a9'],['#ffcada','#ffe1f2','#ffdacb','#ffe3d6','#ffcabf','#acc878','#ffe6ce'],['#397887','#334473','#326885','#91b0b2','#617e95','#46657a','#cbc9ff'],['#ffb165','#ff985b','#e47151','#ffddbb','#f2ba88','#dd8549','#ffd599']].map(p=>p.map(c=>new T.Color(c)));
 const targets=[scene.fog.color,skyM.material.color,hillM.material.color,...road.slice(0,3).map(r=>r.o.material.color),sun.color];
 return s=>{
  for(const a of arches)for(const o of a.meshes)o.visible=a.at>s-10&&a.at<s+VIEW;
  const next=Math.min(gates.length,zone(s-43)+1),blend=T.MathUtils.smoothstep(s,gates[next-1]-42,gates[next-1]+42);
  targets.forEach((c,j)=>c.copy(palettes[next-1][j]).lerp(palettes[next][j],blend));
  for(let i=0;i<banks.length;i++)for(let j=0;j<banks[i].length;j++){
   const o=banks[i][j],start=gates[i]+12;
   const at=start+160*(Math.max(0,Math.floor((s-start-8)/160))+j%2);
   o.visible=s+VIEW>at&&at+168>s&&(!gates[i+1]||at+160<gates[i+1]);
   if(o.visible)o.position.z=-at;
  }
 }
}

function dressSides(to){let ch=false;
 for(let i=0;i<2;i++){const sd=i?1:-1;while(sideS[i]<to){ch=true;const s=sideS[i],z=zone(s),put=(k,ds,off,h,rot)=>side.push([k,s+ds,sd,off,h,rot]),flower=(ds,off,h)=>put(pick(['fl_blue','fl_gold','fl_pink']),ds,off,h*(.85+rnd()*.3));
   if(z===0){const k=pick(['cottage','carpentry','clothes_shop','cottage','animal_house','stall']);if(k==='stall'&&(stallN=(stallN+1)%4)<3){const a=['baskets','spool','bear'][stallN];put(a,2.6,.5,a==='baskets'?3.1:2.5);flower(1,.35,.95);flower(4.6,.35,.95);put('tree',4,6.5,6);sideS[i]+=6.4}
     else if(k==='stall'){put('stall',2.4,1.1,3.2);put(pick(['barrel','crates']),5,1.2,1.05);put('tree',3,6.5,6.4);sideS[i]+=7}else{const w=KINDS[k].w/KINDS[k].h*6.6;put(k,w/2,1.5,6.3+rnd());flower(.3,.3,.95);if(rnd()<.6)flower(w*.55,.25,.85);if(rnd()<.35)put('barrel',.9,.75,.85);if(rnd()<.6)put('pot',w-.5,.75,.8);if(rnd()<.3){put('tree',w+1.1,2.6,4.8+rnd()*.8,rnd()*6);sideS[i]+=w+2.1}else{put('flag',w+.35,.7,4.3);sideS[i]+=w+.8}}if((sideN++)%2)put('lantern',0,.55,3.5);else if(rnd()<.5)put('cr_aqua',0,.6,1.7,rnd()*6)}
   else if(z===1){put('fence',1.2,.9,.95);put('fence',3.5,.9,.95);put(pick(['blossom','tree','blossom']),2,3.6+rnd()*3,5+rnd()*1.6,rnd()*6);flower(.6,.15,.9);flower(2.4,.1,.85);if(rnd()<.6)flower(3.8,1.6,1.15);else put('bush',3.6,1.9,.9,rnd()*6);if(rnd()<.1)put('statue',1.4,1.6,3.2);if(rnd()<.12)put('well',2,4.6,2.6);if(rnd()<.35)put('lantern',0,.5,3.5);if(rnd()<.2)put('cottage',3,9,6.4);sideS[i]+=4.7}
   else if(z===3){put('rocks',1,.74,1.1,rnd()*6);if(rnd()<.37)put('bush',2,.55,.75);sideS[i]+=4.5+rnd()*3}
   else{put(rnd()<.6?'pine':'tree',1,1.6+rnd()*2.4,5.6+rnd()*2.4,rnd()*6);put(rnd()<.7?'pine':'blossom',2.6,5+rnd()*5,6+rnd()*3,rnd()*6);put(pick(['mush','rocks','bush','bush']),2.2,.9+rnd()*.8,.6+rnd()*.7,rnd()*6);if(rnd()<.45)flower(.8,.25,.9);if(rnd()<.07)put('fox',2.8,.6,3.4);sideS[i]+=3.4+rnd()*1.6}}}
 while(backS<to){ch=true;if(zone(backS)<3)for(const sd of [-1,1])side.push([rnd()<.5?'pine':'tree',backS+rnd()*4,sd,13+rnd()*10,7+rnd()*3.5,rnd()*6]);backS+=8.5}
 while(zoneS<to){ch=true;
  if(zoneS&&zoneS<2300)side.push([zoneS%1120?'bell':'gate',zoneS,0,0,zoneS%1120?21:15,0]);
  zoneS+=560}
 if(!ch)return;side=side.filter(o=>o[1]>P.s-14);
 for(const k in KINDS){const K_=KINDS[k];if(!K_.parts)continue;let n=0;for(const [kind,s,sd,off,h,rot] of side){if(kind!==k||n>=K_.cap||h<1.8&&s>P.s+75)continue;/* small things only when near */const sc=h/K_.h,r=K_.front?(sd<0?HP:-HP):k==='flag'?(sd<0?HP:-HP):K_.pic?0:rot||0,half=K_.front?K_.d*sc/2:K_.pic&&k!=='bell'?K_.w*sc/2:0;
   _m.compose(_p.set(k==='gate'||k==='bell'?0:sd*(HALF+.35+off+half),0,-s),_q.setFromAxisAngle(UP,r),_s.set(k==='gate'||k==='bell'?K_.wide:sc,sc,sc));for(const p of K_.parts)p.inst.setMatrixAt(n,_m2.multiplyMatrices(_m,p.base));n++}for(const p of K_.parts){p.inst.count=n;p.inst.instanceMatrix.needsUpdate=true}}}
/* ---------- what is on the road ---------- */
let obs=[],coinL=[],items=[],nextS=0,sinceItem=0,lastPat='';
const ZERO={s:0,x:0,lane:0,y:0,vy:0,air:0,jumped:false,slide:0,dist:0,coins:0,score:0,mult:1,mt:0,age:0,maxMult:1,lvl:1,bones:0,allBones:0,super:0,mag:0,shield:0,safe:0,stum:0,v:RUN.v0,roll:0,pitch:0,land:0,wob:0,shake:0,buf:'',bufT:0,dust:0,dead:0,hold:0,base:0,cy:0,ry:0,why:''},P={...ZERO};
const speedAt=d=>Math.min(RUN.v1,RUN.v0+d*RUN.ramp)+Math.min(2,Math.max(0,(d-1500)/2250))+Math.min(2,Math.max(0,(d-6000)/7500));
/* a wagon: a = where its front (near end) is now. mv: it rolls toward the animal, and its front meets it exactly at the planned place */
function wagon(l,a,o={}){obs.push({t:'wagon',l,a,at:a,len:WLEN,ramp:!!o.ramp,mv:o.mv||0,h:o.deck?ROOF:COVER,key:'w'+(o.deck?'d':rnd()*3|0)+(o.ramp?'r':'-')})}
const train=(l,a,n,o={})=>{for(let i=0;i<n;i++)wagon(l,a+i*(WLEN+WGAP),{...o,ramp:o.ramp&&!i});return a+n*(WLEN+WGAP)};
const bar=(l,s)=>obs.push({t:'bar',l,s,key:'bar'}),ban=(l,s)=>obs.push({t:'ban',l,s,key:'ban'+(rnd()*3|0)}),crate=(l,s)=>obs.push({t:'crate',l,s,key:'crate'});
const coin=(s,l,y=.75,g=y<2.3?0:y<3?ROOF:-1)=>coinL.push({s,x:l*LANE,y,g}),line=(s,l,n,y=.75,d=1.9)=>{for(let i=0;i<n;i++)coin(s+i*d,l,y)},arc=(s,l,b=0)=>{for(let i=-2;i<=2;i++)coin(s+i*1.75,l,b+.75+1.2*(1-(i/2.5)**2))},climb=(s,l)=>{for(let i=0;i<4;i++)coin(s+.8+i*1.5,l,ROOF*(.8+i*1.5)/RAMP+.75,-1)};
const item=(k,s,l,y=1)=>{
 if(k==='bone'){
  if(s-lastBone<260||s<boneAfter)return;
  lastBone=s;
 }
 items.push({k,s,x:l*LANE,y})
};
let lastBone=-Infinity,boneAfter=0;
function restBones(){
 boneAfter=P.s+15*speedAt(P.s+390);
 for(const c of items)if(c.k==='bone'&&c.s<boneAfter){c.got=true;if(c.m){give(c.m);c.m=null}}
}
/* ready made pieces of road. Each gets its start s, the metres that pass in one second r and the level q 0..1, and gives back where it ends.
   Rule: there is always a way through, and always time to see it (tests/race_sim_test.js plays whole races) */
const PATS={
 rowJump(s,r,q){const L=shuffle([-1,0,1]),n=q<.25?2:3;for(let i=0;i<n;i++)bar(L[i],s);arc(s,L[0]);return s+3},
 rowDuck(s,r,q){const L=shuffle([-1,0,1]);ban(L[0],s);ban(L[1],s);/* the third lane stays free (1.1.2027, the children's trial) */line(s-3,L[0],4,.5);return s+3},
 rowMix(s,r,q){const L=shuffle([-1,0,1]);crate(L[0],s);bar(L[1],s);if(q>.35)ban(L[2],s);arc(s,L[1]);return s+3},
 /* a train of decks with a ramp; below, one lane is closed and one is open with something to jump */
 roofs(s,r,q,L=shuffle([-1,0,1]),easy){const n=easy?2:2+(rnd()*2|0),e=train(L[0],s+RAMP,n,{ramp:true,deck:true});climb(s,L[0]);line(s+RAMP+1.5,L[0],Math.floor((e-s-RAMP-2)/1.9),ROOF+.75);if(!easy){train(L[1],s+RAMP+4,n-1);bar(L[2],s+RAMP+r*.9)}if(easy||rnd()<.55)item('bone',e-2,L[0],ROOF+1.1);return e},
 /* from deck to deck and back, across the road; on the ground the far lane stays open */
 hop(s,r,q){const d=pick([-1,1]),a=-d,e=train(a,s+RAMP,2,{ramp:true,deck:true}),e2=train(0,e-WLEN*.75,2,{deck:true}),e3=q>.4?train(a,e2-WLEN*.75,2,{deck:true}):e2;climb(s,a);line(s+RAMP+1.5,a,6,ROOF+.75);line(e+1,0,5,ROOF+.75);if(e3>e2)line(e2+1,a,5,ROOF+.75);item('bone',e3-2,e3>e2?a:0,ROOF+1.1);bar(d,s+RAMP+r);if(e3-s>r*2.6)bar(d,s+RAMP+r*2.1);return e3+2},
 /* change lanes between standing wagons */
 slalom(s,r,q){let l=pick([-1,1]),a=s;const n=3+(q>.5?1:0);for(let i=0;i<n;i++){for(const k of [-1,0,1])if(k!==l&&(k===0||Math.abs(k-l)===1||rnd()<.6))wagon(k,a);line(a+.5,l,4);a+=WLEN+r*1.05+2;l=l===0?pick([-1,1]):0}return a-r},
 /* wagons that roll toward us */
 rolling(s,r,q){const L=q>.3?[...shuffle([-1,1]),0]:shuffle([-1,0,1]);/* when two roll, the middle is the free one: one move is always enough */wagon(L[0],s,{mv:.45});if(q>.3)wagon(L[1],s+r*.55,{mv:.45});line(s-6,L[2],7);bar(L[2],s+WLEN*.6+r*.8);if(q<=.3)bar(L[1],s+WLEN*.6+r*.8);return s+WLEN*.6+r*.9},
 /* a narrow way between two trains: jump, then duck */
 gauntlet(s,r,q){const l=pick([-1,0,1]);for(const k of [-1,0,1])if(k!==l)train(k,s,3);bar(l,s+r*.8+2);arc(s+r*.8+2,l);ban(l,s+r*1.75+4);line(s+r*1.75+2,l,3,.5);return Math.max(s+3*(WLEN+WGAP),s+r*1.9+5)},
 calm(s,r,q){const l=pick([-1,0,1]),k=l===0?pick([-1,1]):0;line(s,l,5);line(s+11,k,5);return s+21}};
/* the first half minute is always the same and teaches one thing at a time: coins, a ramp on the left with the middle free, jump, duck, a wagon that rolls toward us */
const OPEN=[(s,r)=>{line(s,0,3);line(s+7,-1,3);return s+12},(s,r)=>PATS.roofs(s,r,0,[-1,1,0],true),(s,r)=>{bar(0,s);bar(1,s);arc(s,0);return s+3},(s,r)=>{ban(0,s);ban(-1,s);line(s-3,0,4,.5);return s+3},(s,r)=>{wagon(1,s,{mv:.45});line(s-6,0,7);return s+r*1.3},(s,r)=>PATS.roofs(s,r,0)];
let opened=0;
function addRoad(){while(nextS<P.s+VIEW){if(opened<OPEN.length){const r=speedAt(nextS),k=opened++;nextS=OPEN[k](nextS,r)+(k?r*1.25:4);continue}
  const r=speedAt(P.dist+nextS-P.s),lv=Math.min(1,nextS/1500),list=['rowJump','rowJump','rowDuck','rowMix','roofs','roofs','calm'];if(nextS>220)list.push('rolling','slalom','hop','rolling');if(nextS>500)list.push('gauntlet','hop','slalom');
  // Reserve the approach before selecting a pattern (even a full train must fit).
  const crossing=gates.find(at=>nextS>=at-175&&nextS<at+70);
  if(crossing){
   line(nextS,0,Math.floor((crossing+62-nextS)/2.8),.75,2.8);
   nextS=crossing+70;lastPat='';continue
  }
  if(nextS>=2500)list.push('rowMix','slalom');
  if(nextS>=6000)list.push('gauntlet','rolling');
  let k;do k=pick(list);while(k===lastPat);lastPat=k;const s=nextS,e=PATS[k](s,r,lv);
  sinceItem+=e-s;if(sinceItem>230){sinceItem=0;item(pick(['mag','shield','bone']),e+r*.55,pick([-1,0,1]),1.05)}
  nextS=e+r*(1.05-.3*lv)+2}}
/* from the ground no jump is high enough for a wagon: the ramp is the way up */
const up=()=>P.base>.3?STEP:-.1;
/* a wagon that closes lane l at place s for feet at height y */
const wall=(l,s,y,not)=>obs.find(o=>o!==not&&o.t==='wagon'&&!o.gone&&o.l===l&&s>=o.a-.35&&s<=o.a+o.len&&y<o.h-up());
/* two closed things side by side have no crack between them: they touch in the middle */
const beside=(o,sd)=>obs.some(k=>k!==o&&!k.gone&&k.l===o.l+sd&&(k.t==='wagon'?o.s>=k.a-.6&&o.s<=k.a+k.len+.3:Math.abs(k.s-o.s)<.6));
function floorAt(s,x,y){let f=0;for(const o of obs){if(o.t!=='wagon'||o.gone||Math.abs(x-o.l*LANE)>WIDE)continue;const a=o.a;if(s>=a-.1&&s<=a+o.len+.1){if(y>=o.h-up())f=Math.max(f,o.h)}else if(o.ramp&&s>=a-RAMP&&s<a){const h=ROOF*(s-a+RAMP)/RAMP;if(y>=h-.6)f=Math.max(f,h)}}return f}
/* ---------- a run ---------- */
function reset(sd){for(const o of [...obs,...items])if(o.m)give(o.m);obs=[];coinL=[];items=[];seed=sd>>>0;Object.assign(P,ZERO);P.up=KTRAIN.kit(A.save);P.lvl=P.up.cap;nextS=9;opened=0;lastBone=-Infinity;boneAfter=0;swept=0;lastX=0;sinceItem=0;lastPat='';side=[];sideS=[-12,-12];backS=-12;zoneS=0;sideN=0;stallN=-1;tipT=bigT=0}
function start(again){if(KTUT.need('market')&&!sim){KTUT.demo('market',()=>start(again));return}if(!scene||!loaded){if(loading)return;loading=true;q('.go').textContent='טוען…';const go=()=>{loaded=true;loading=false;start()};if(!scene)build(go);else loadPet(go);return}
 if(skin.userData.pet!==pet.id){loaded=false;start();return}
 runNo++;reset(seed_=Math.floor(Math.random()*4294967296));if(window.KTRYALL&&FROM){/* only in the try-out: begin a little before the gate of a world */P.s=P.dist=FROM-130;nextS=P.s+9;sideS=[P.s-12,P.s-12];backS=P.s-12;swept=P.s}dressSides(P.s+VIEW);addRoad();for(const b of BITS){b.t=0;b.s.visible=false}
 hud();state='count';count=again?.45:1.9;clip(pet.idle);A.takeover(tick);place(1,0);if(!again)tip('החליקו: לצדדים, למעלה, למטה',4)}
let count=0,runNo=0,FROM=0;
function jump(){P.vy=RUN.jump;P.slide=0;P.jumped=true;P.air=.01;A.SFX('leap');const up=RUN.jump/-RUN.grav,h=RUN.jump*up/2,dn=Math.sqrt(2*h/(-RUN.grav*RUN.fall));if(pet.leap&&acts[pet.leap])clip(pet.leap,true,acts[pet.leap].getClip().duration/(up+dn+.12))}
function input(k){if(state!=='run')return;const d=k==='left'?-1:k==='right'?1:0;
 if(d){const l=Math.max(-1,Math.min(1,P.lane+d));if(l!==P.lane){P.lane=l;A.SFX('tap')}else P.wob=Math.max(P.wob,.18)}
 else if(P.super>0)return;
 else if(k==='up'){if(!P.jumped&&P.air<.13)jump();else{P.buf='up';P.bufT=.17}}
 else if(k==='down'){if(P.air>.05||P.jumped){P.vy=Math.min(P.vy,-15);P.buf='down';P.bufT=.35}else P.slide=RUN.slide}}
addEventListener('keydown',e=>{if(state!=='run'&&state!=='count')return;const k={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',Space:'up',ArrowDown:'down',KeyS:'down'}[e.code];if(k&&!e.repeat){e.preventDefault();input(k)}});
/* swipes: ONE swipe is ONE action, however long it is. Without lifting the finger a new action needs another direction, or a short rest of the finger */
{let p=null;ui.addEventListener('pointerdown',e=>{if(state==='run'&&!e.target.closest('button'))p={id:e.pointerId,x:e.clientX,y:e.clientY,k:'',t:0}});
 ui.addEventListener('pointermove',e=>{if(!p||e.pointerId!==p.id)return;const now=performance.now();if(p.k&&now-p.t>140)p.k='';p.t=now;
  const dx=e.clientX-p.x,dy=e.clientY-p.y,far=Math.hypot(dx,dy);if(far<(p.k?6:22))return;const k=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');
  if(k===p.k){p.x=e.clientX;p.y=e.clientY;return}/* still the same swipe */if(far<22)return;input(k);p.k=k;p.x=e.clientX;p.y=e.clientY});
 for(const n of ['pointerup','pointercancel'])ui.addEventListener(n,()=>p=null)}
/* who speaks at the end of a run, and what they say: the people of the town, with their portraits (assets/faces) */
const WHY={bar:['shaked','שקד הגנן','נתקעתם במחסום! החליקו למעלה כדי לקפוץ מעליו.'],ban:['helper','סביון התופרת','היריעה שלי הייתה נמוכה! החליקו למטה כדי להתכופף.'],crate:['noga','נוגה הדוורית','אופס, הארגזים! עוברים נתיב כדי לעקוף אותם.'],wagon:['ruti','דודה רותי','זהירות מהעגלה! על עגלה בצבע טורקיז אפשר לעלות מהרמפה.'],side:['tamar','פרופסור תמר','שתי מכות מהצד ברצף. חכו רגע לפני שעוברים נתיב.'],rec:['mayor','אלדור, ראש העיר','שיא חדש! כל הכיכר דיברה על הריצה הזאת.'],out:['daughter','לירי','כבר חוזרים? נתראה בריצה הבאה!']};
/* a straight hit: the shield takes it once, otherwise the run ends */
function lose(o,why){if(P.safe>0||P.super>0){if(!o.gone&&o.t!=='wagon'){o.gone=true;burst(12,['#b57f4b','#8a5a34','#f0d9a8'])}return false}
 if(P.shield){P.shield=0;P.safe=P.up.shield;P.shake=.6;P.mt=0;P.mult=KTRAIN.down(P.mult);A.SFX('skill');shout('המגן הציל אתכם!');burst(16,['#8ff5e6','#ffffff','#b57f4b'],6);o.gone=true;return false}
 note_(o,why);crash(why);return true}
/* what ended the last runs, only on this device and with nothing about the child: to understand a hit that looked wrong */
let seed_=0;function note_(o,why){if(sim)return;try{const k='kipiloo.hits',a=JSON.parse(localStorage.getItem(k)||'[]');a.unshift({seed:seed_,d:+P.dist.toFixed(1),why,at:+((o.t==='wagon'?o.a:o.s)-P.s).toFixed(2),lane:o.l,x:+P.x.toFixed(2),y:+P.y.toFixed(2),seen:!!o.m,crates:crateSrc.length>0,v:26});localStorage.setItem(k,JSON.stringify(a.slice(0,20)))}catch(e){}}
/* Work in fractions of a second, carrying the remainder across levels. */
const seconds=[0,2,3,4,5,7,9];
function beat(dt){
 P.age+=dt;
 const rate=1+Math.max(0,P.up.cap-7)*.05;
 let budget=dt*rate;
 while(P.mult<P.up.cap){
  const span=seconds[P.mult]||9,need=(1-P.mt)*span;
  if(budget+1e-9<need){P.mt+=budget/span;return}
  budget=Math.max(0,budget-need);P.mt=0;P.mult++;P.maxMult=Math.max(P.maxMult,P.mult);A.SFX('wish')
 }
 P.mt=0
}
function step(dt){if(auto)pilot();beat(dt);
 const sup=P.super>0;P.v=speedAt(P.dist)*(sup?1.3:1)*(P.stum>RUN.stumbleT-.5?.72:1);const s0=P.s,ds=P.v*dt;P.s+=ds;P.dist+=ds;if(!sim&&zone(s0)!==zone(P.s)){shout(WORLDS[zone(P.s)].name);A.SFX('wish')}P.score+=ds*P.mult*(sup?2:1);
 for(const k of ['slide','bufT','safe','stum','mag','shield'])P[k]=Math.max(0,P[k]-dt);
 {const to=P.lane*LANE-P.x,mv=Math.max(-RUN.lane,Math.min(RUN.lane,to*14))*dt;P.x+=Math.abs(mv)>Math.abs(to)?to:mv}
 if(sup){P.super=Math.max(0,P.super-dt);if(!P.super&&P.hold<2.5&&obs.some(o=>!o.gone&&Math.abs(o.l*LANE-P.x)<1.3&&(o.t==='wagon'?o.a+o.len>P.s-1&&o.a-(o.ramp?RAMP:0)<P.s+P.v*.9:o.s>P.s-1&&o.s<P.s+P.v*.9))){P.super=.02;P.hold+=dt}
  if(!P.super){restBones();P.hold=0;P.safe=1.5;P.vy=0;P.air=.2;coinL=coinL.filter(c=>c.y<3.5)}}
 for(const o of obs)if(o.mv)o.a=o.at+o.mv*Math.min(ROLL,Math.max(-60,o.at-P.s));
 /* up and down */
 const fl=P.super>0?3.1:floorAt(P.s,P.x,P.y);
 if(P.super>0){P.y+=(fl-P.y)*(1-Math.exp(-dt*7));P.vy=0;P.air=0;P.jumped=false;P.base=3}
 else if(P.vy>0||P.y>fl+.03){P.air+=dt;P.vy+=RUN.grav*(P.vy<0?RUN.fall:1)*dt;P.y+=P.vy*dt;if(P.vy<=0&&P.y<=fl){P.y=P.base=fl;const hard=P.air>.16;P.vy=0;P.air=0;P.jumped=false;clip(pet.run);if(hard){P.land=1;P.shake=Math.max(P.shake,.2);for(let i=0;i<6;i++)bit(P.x+(Math.random()-.5)*.8,P.y+.12,-P.s,(Math.random()-.5)*2.4,1+Math.random(),-P.v*.5,'#e0d0ae',.5,.4,-3)}
   if(P.bufT>0){if(P.buf==='up')jump();else P.slide=RUN.slide;P.bufT=0}}}
 else{P.y=P.base=fl;P.vy=0;P.air=0;P.jumped=false;if(P.bufT>0&&P.buf==='down'){P.slide=RUN.slide;P.bufT=0}if(curClip!==pet.run)clip(pet.run)}
 /* what stands on the road */
 for(const o of obs){if(o.gone)continue;const dx=Math.abs(P.x-o.l*LANE);
  if(o.t==='wagon'){const a=o.a,b=a+o.len,over=dx<WIDE,low=P.y<o.h-up();
   if(over&&P.super<=0){if(P.safe>0&&P.s>=a-1.5&&P.s<=b&&low)P.safe=Math.max(P.safe,.12);const body=P.s>=a-.35&&P.s<=b&&low,slope=o.ramp&&P.s>a-RAMP+2.2&&P.s<a-.35&&P.y<ROOF*(P.s-a+RAMP)/RAMP-.6;
    if(body||slope){if(o.was){if(lose(o,'wagon'))return}
     else if(P.safe<=0&&wall(o.l+(Math.sign(P.x-o.l*LANE)||1),P.s,P.y,o)){/* between two wagons: there is no way */if(lose(o,'wagon'))return}
     else if(P.safe<=0){/* from the side: bumped back to the next lane; twice in a short time ends the run */if(P.stum>0&&P.stum<RUN.stumbleT-.35){if(lose(o,'side'))return}else if(!P.stum){P.stum=RUN.stumbleT;P.mult=Math.max(1,P.mult-2);P.mt=0;P.shake=.5;P.wob=.5;A.SFX('hit');tip('אוי! היזהרו מהצד של העגלה')}const sd=Math.sign(P.x-o.l*LANE)||1;P.x=o.l*LANE+sd*WIDE;P.lane=Math.max(-1,Math.min(1,o.l+sd))}}}
   o.was=Math.abs(P.x-o.l*LANE)<WIDE;if(!o.done&&P.s>b)o.done=true;continue}
  if(P.s>o.s+.6)o.done=true;
  if(dx>(beside(o,Math.sign(P.x-o.l*LANE)||1)?LANE/2+.01:1.02)||o.s<s0-.35||o.s>P.s+.35||P.super>0)continue;
  if(o.t==='bar'&&P.y>.38||o.t==='crate'&&P.y>1.69||o.t==='ban'&&(P.slide>0&&P.y<.35||P.y>1.95))continue;if(lose(o,o.t))return}
 /* coins and things to pick up; the magnet and the moon run pull coins */
 const pull=P.mag>0||P.super>0;for(const c of coinL){if(c.got)continue;const d=c.s-P.s;if(pull&&d<13&&d>-3){const k=1-Math.exp(-dt*(d<7?11:3.5));c.s+=(P.s+.6-c.s)*k;c.x+=(P.x-c.x)*k;c.y+=(P.y+.7-c.y)*k}
  if(c.s>s0-.9&&c.s<P.s+.95&&Math.abs(c.x-P.x)<.95&&Math.abs(c.y-.65-P.y)<1.15){c.got=true;P.coins++;P.score+=10*P.mult;A.SFX('coin');for(let i=0;i<3;i++)bit(P.x+(Math.random()-.5)*.5,P.y+.8,-P.s-.8,(Math.random()-.5)*2.6,1.4+Math.random()*1.8,-P.v*.55,i%2?'#ffffff':'#ffe9b0',.32,.34,-4)}}
 for(const c of items){if(c.got||c.s<s0-.9||c.s>P.s+1||Math.abs(c.x-P.x)>1||Math.abs(c.y-.6-P.y)>1.35)continue;c.got=true;if(c.m){give(c.m);c.m=null}burst(10,['#fff3d6','#8ff5e6','#ffe08a'],3);
  if(c.k==='bone'){P.allBones++;P.score+=100*P.mult;if(P.super<=0){P.bones++;A.SFX('orb');if(P.bones>=3){P.bones=0;restBones();P.super=RUN.superT+P.up.bone;P.slide=0;A.SFX('skill');shout('ריצת ירח!');clip(pet.run);line(P.s+20,P.lane,5,3.8);for(let i=0,l=P.lane;i<7;i++){l=l===0?pick([-1,1]):0;line(P.s+34+i*14,l,5,3.85)}}else tip(P.bones===2?'עוד עצם אחת לריצת ירח!':'עצם! שלוש מפעילות ריצת ירח')}else A.SFX('coin')}
  else if(c.k==='mag'){P.mag=RUN.magT+P.up.mag;A.SFX('full');tip('מגנט! המטבעות באים אליכם')}else{P.shield=12;A.SFX('full');tip('מגן ל־12 שניות או עד פגיעה')}}
 P.dust-=dt;if(P.dust<=0){P.dust=.06;if(P.super>0)bit(P.x+(Math.random()-.5)*.7,P.y+.1+Math.random()*.5,-P.s+.6,0,-.4,0,Math.random()<.5?'#c9b6ff':'#8ff5e6',.5,.6,0);else if(P.air<=0)bit(P.x+(Math.random()-.5)*.3,P.y+.08,-P.s+.4,(Math.random()-.5)*.6,.5+Math.random()*.5,-P.v*.3,'#e0d0ae',P.slide>0?.5:.3,.3,0)}
 if(tipT>0&&(tipT-=dt)<=0)tip('',0);if(bigT>0&&(bigT-=dt)<=0)big('');
 addRoad();if(P.s>swept+20||P.s<swept){swept=P.s;const drop=o=>{if(o.m){give(o.m);o.m=null}return false};obs=obs.filter(o=>(o.t==='wagon'?o.a+o.len:o.s)>P.s-10||drop(o));coinL=coinL.filter(c=>!c.got&&c.s>P.s-6);items=items.filter(c=>!c.got&&c.s>P.s-6||drop(c))}}
let swept=0;
/* for tests only (?dev): plays by itself. Looks at the lanes it can reach and takes the one that stays open longest */
let auto=false;function pilot(){const up=P.y>=ROOF-.6,wall=l=>{let d=99;for(const o of obs){if(o.gone||o.l!==l)continue;if(o.t==='wagon'){if(o.a+o.len<P.s-.6)continue;const a=(o.a-P.s)/(1+o.mv);if(up&&a<9||o.ramp&&a>RAMP*.95)continue;d=Math.min(d,Math.max(0,a))}else if(o.t==='crate'&&o.s>P.s-.8)d=Math.min(d,Math.max(0,o.s-P.s))}return d};
 if(P.super<=0&&Math.abs(P.x-P.lane*LANE)<.3){const need=P.v*1.25,here=wall(P.lane);if(here<need){let best=P.lane,bd=here+1;for(const l of [P.lane-1,P.lane+1])if(l>=-1&&l<=1){let d=wall(l);if(d<P.v*.3+1||obs.some(o=>!o.gone&&o.l===l&&(o.t==='bar'||o.t==='ban')&&o.s>P.s-.6&&o.s<P.s+P.v*.5))d=-1;else{const far=l===0?Math.max(wall(-1),wall(1)):wall(0);if(d<need&&far>d+P.v*.5)d+=P.v*.2}if(d>bd){bd=d;best=l}}if(best!==P.lane)input(best>P.lane?'right':'left')}}
 for(const o of obs){if(o.gone||o.t==='wagon'||o.t==='crate'||Math.abs(P.x-o.l*LANE)>1.1&&o.l!==P.lane)continue;const d=o.s-P.s;if(d<-.4)continue;if(o.t==='bar'&&d<P.v*.2+.3&&P.y<1&&P.air<=0)input('up');if(o.t==='ban'&&d<P.v*.3+.3&&P.slide<.25)input('down')}}
let sim=false;
function crash(why){state='dead';P.why=why;P.dead=.001;P.shake=1;if(!sim)KPAUSE.set(null);A.SFX('hit');clip(pet.idle);burst(14,['#e8d7b0','#b57f4b','#ffffff'],5);if(!sim){const n=runNo;setTimeout(()=>{if(n===runNo&&state==='dead')finish(why)},800)}}/* only for this run: leaving and starting again quickly must not end the new one */
const MEDAL=[[3000,'זהב','#ffd35a'],[1500,'כסף','#d6dee8'],[500,'ארד','#e0a06a']];/* metres, not points: training must not buy a medal (Ben, 29.12) */
function finish(why){if(why==='out'){bank()?close():unsaved(close);return}if(state==='off'||state==='menu'||state==='end')return;state='end';KPAUSE.set(null);const d=Math.floor(P.dist),sc=Math.floor(P.score),S=A.save,me={s:sc,d,pet:pet.id,l:P.up.cap},R_=KBOARD.DATA.add(S,GAME,me),rec=R_.top[0]===me&&sc>150,paid=true;S.silver+=P.coins;KBOARD.hi(S,'market',{v:sc,d,pet:pet.id,cap:P.up.cap});if(rec)A.SFX('win');
 const sp=WHY[rec&&why!=='out'?'rec':why]||WHY.out,m=MEDAL.find(m=>d>=m[0]),nx=[...MEDAL].reverse().find(m=>d<m[0]),tr=KTRAIN.can(S);
 ui.className='on end';
 ui.innerHTML='<div class="card finish"><h2>'+(rec?'שיא חדש!':'סוף המרוץ')+'</h2>'+
  '<div class="crest">'+KBOARD.face(pet.id)+'<div><div class="total">'+fmt(sc)+'</div><div class="land">'+WORLDS[zone(d)].name+'</div></div></div>'+
  (m?'<div class="medal" style="background:'+m[2]+'">מדליית '+m[1]+'</div>':'')+
  '<div class="nums"><div><b>'+fmt(d)+'</b>מטרים</div><div><b>'+fmt(P.coins)+'</b>מטבעות</div><div><b>'+P.allBones+'</b>עצמות</div><div><b>×'+P.maxMult+'</b>מכפיל</div></div>'+
  '<div class="said"><span><img src="assets/faces/'+sp[0]+'.webp" alt=""></span><div><b>'+sp[1]+'</b>'+sp[2]+'</div></div>'+
  (nx?'<p>עוד '+fmt(nx[0]-d)+' מטרים למדליית '+nx[1]+'</p>':'')+
  '<div class="bondbox"></div><button class="totrain goal" data-go="train"><span>'+KTRAIN.goal(S)+'</span><b>‹</b></button>'+
  '<div class="row"><button class="back panel">חזרה לעיר</button><button class="go">שוב לדרך!</button></div>'+
  '<div class="links"><button class="link" data-go="train">'+(tr?'שדרוג זמין':'שדרוגים')+'</button>'+(window.KCLOUD?'':'<button class="link" data-go="scores">לוח השיאים</button>')+'</div>'+
  '<details><summary>הריצות הטובות שלי</summary><ol>'+R_.top.map((t,i)=>'<li'+(t===me?' class="me"':'')+'><span>'+(i+1)+'. '+(t===me?'עכשיו':fmt(t.d)+' מטרים')+'</span><b>'+fmt(t.s)+'</b></li>').join('')+'</ol></details></div>';
 if(paid)window.KBOND.finish(A,ui,{game:'market',pet:pet.id,d:P.dist});
 A.hud.more(ui,close,'market');ui.querySelectorAll('.allg').forEach(b=>q('.links').appendChild(b));q('.back').onclick=()=>{A.SFX('close');close()};q('.go').onclick=()=>{A.SFX('tap');start(true)};ui.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{A.SFX('tap');A.takeover(null);document.body.classList.remove('racing');state='menu';menu(b.dataset.go)})}
/* ---------- drawing ---------- */
const _c=new V,_l=new V;let spin=0,lastX=0;
function place(snap,dt){paintWorld(P.s);const k=snap?1:1-Math.exp(-dt*12),fl=P.super>0?0:floorAt(P.s,P.x,P.y);
 /* the body: turns its nose into a lane change and leans, lifts the nose on the way up and on a ramp, squashes on landing, goes low under a banner */
 const lat=snap||!dt?0:(P.x-lastX)/dt;lastX=P.x;const duck=P.slide>0&&P.air<=.02?1:0,slope=P.air<=0&&fl>.05&&fl<ROOF-.05;
 P.land=Math.max(0,P.land-dt*7);P.wob=Math.max(0,P.wob-dt);P.dead=P.dead?Math.min(1,P.dead+dt*3):0;
 const roll=Math.max(-.42,Math.min(.42,lat*.036))+Math.sin(P.wob*26)*P.wob*.35,pitch=(P.air>0?-Math.max(-.5,Math.min(.45,P.vy*.045)):0)+(slope?-.38:0)+(P.super>0?-.1:0)+duck*.1-P.dead*.5;
 P.roll+=(roll-P.roll)*k;P.pitch+=(pitch-P.pitch)*k;const sq=P.land*.2,sy=duck?.55:1-sq,sxz=duck?1.12:1+sq*.5;
 skin.scale.set(sxz,sy,duck?1.22:sxz);P.ry=snap||P.air>0?P.y:P.ry+(P.y-P.ry)*(1-Math.exp(-dt*22));skin.position.set(P.x,P.ry-P.dead*.1+(P.super>0?Math.sin(spin*1.3)*.08:0),-P.s);skin.rotation.set(P.pitch,Math.PI-Math.atan2(lat,Math.max(5,P.v))*.75,P.roll);
 blob.position.set(P.x,fl+.05,-P.s);blob.rotation.set(-HP+(slope?.38:0),0,0);blob.scale.setScalar(Math.max(.4,1-(P.y-fl)*.25));
 halo.visible=(P.shield>3||P.shield>0&&Math.sin(spin*5)>0)||P.safe>0&&Math.sin(spin*7)>0;halo.position.set(P.x,P.y+.65,-P.s);
 /* the camera: behind and above, follows most of the side movement, rises with the animal, opens with speed */
 const sp=(P.v-RUN.v0)/(RUN.v1-RUN.v0);P.cy=snap?P.y:P.cy+(P.y-P.cy)*(1-Math.exp(-dt*(P.air>0?3:7)));
 _c.set(P.x*.72,3.25+P.cy*.9,-P.s+4.25+sp*.7);cam.position.x=snap?_c.x:cam.position.x+(_c.x-cam.position.x)*(1-Math.exp(-dt*10));cam.position.y=_c.y;cam.position.z=_c.z;
 P.shake=Math.max(0,P.shake-dt*3.2);const sh=P.shake*P.shake*.2;_l.set(cam.position.x*.9+P.x*.06,.75+P.cy*.8,-P.s-6.5);cam.position.x+=(Math.random()-.5)*sh;cam.position.y+=(Math.random()-.5)*sh;cam.lookAt(_l);cam.rotation.z-=P.roll*.05;
 const fov=(cam.aspect<.8?66:56)+Math.max(0,sp)*7+(P.super>0?6:0);if(Math.abs(cam.fov-fov)>.2){cam.fov+=(fov-cam.fov)*(snap?1:.08);cam.updateProjectionMatrix()}
 /* the road winds slowly from side to side */
 const w=Math.sin(P.s*.0062);BEND.value.x=w*.00095*Math.min(1,P.s/120);skyM.position.set(cam.position.x,48,-P.s);skyM.rotation.y=2.4+w*.12;hillM.position.set(cam.position.x,1.5,-P.s);hillM.rotation.y=.6+w*.16;
 for(const r of road){if(r.step)r.o.position.z=-Math.floor(P.s/r.step)*r.step+13.2;else{r.o.position.z=-P.s-r.L/2+12;const o=((P.s-12)/r.tl)%1;r.t.offset[r.turn?'x':'y']=o;if(r.n)r.n.offset.y=o}}
 /* meshes for what is in sight */
 for(const o of obs){const z=o.t==='wagon'?o.a:o.s,vis=!o.gone&&z<P.s+VIEW-8&&z+(o.len||0)>P.s-6;if(vis&&!o.m)o.m=get(o.key);if(!vis&&o.m){give(o.m);o.m=null}if(o.m)o.m.position.set(o.l*LANE,o.mv&&o.at-P.s<ROLL?Math.abs(Math.sin(P.s*.9))*.03:0,-z)}
 for(const o of items){if(o.got)continue;if(!o.m&&o.s<P.s+90)o.m=get(o.k);if(o.m){o.m.position.set(o.x,o.y+Math.sin(spin+o.s)*.1,-o.s);/* it swings and never turns its thin side to the runner; the light behind it stays still */const b=o.m.children;b[1].rotation.set(0,Math.sin(spin*.45+o.s)*.75,o.k==='bone'?.5:0);b[0].scale.setScalar(1+Math.sin(spin)*.08);o.m.scale.setScalar(1.35)}}}
function tick(dt){dt=Math.min(dt,.1);if(window.KSOUND&&state!=='menu')KSOUND.tick(0,state==='run');
 if(cam.aspect!==innerWidth/innerHeight){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
 if(state==='count'){count-=dt;big(count>1.3?'3':count>.85?'2':count>.4?'1':'צאו!');if(count<=0){state='run';big('');clip(pet.run)}}
 else if(state==='run'){/* small steps, so a slow phone does not jump through things */const n=Math.max(1,Math.ceil(dt/.025));for(let i=0;i<n&&state==='run';i++)step(dt/n);if(state==='run'){drawHud();dressSides(P.s+VIEW)}}
 if(state==='off'||state==='menu')return;
 if(acts[curClip]&&curClip===pet.run)acts[curClip].setEffectiveTimeScale(Math.max(.85,Math.min(1.75,P.v/8.2))*(P.slide>0?1.25:1)*(P.super>0?.8:1));
 if(mixer&&state!=='end')mixer.update(dt);spin+=dt*4.5;place(false,dt);bits(dt);
 let n=0,sh=0;const pulled=P.mag>0||P.super>0;for(const c of coinL){if(c.got||c.s<P.s-4||c.s>P.s+95||n>=240)continue;_q.setFromAxisAngle(UP,spin+c.s*.4);_m.compose(_p.set(c.x,c.y,-c.s),_q,_s.set(1,1,1));coins.setMatrixAt(n++,_m);if(c.g>=0&&c.s<P.s+60&&!(pulled&&c.s<P.s+13)){_m.makeTranslation(c.x,c.g+.035,-c.s);coinSh.setMatrixAt(sh++,_m)}}coins.count=n;coinSh.count=sh;coinSh.instanceMatrix.needsUpdate=true;coins.instanceMatrix.needsUpdate=true;
 renderer.render(scene,cam)}
/* tests: a whole run without drawing, to see that the road can always be passed */
/* looks for things that must never happen: inside a wagon, squeezed between two wagons, or through a closed row */
function wrong(s0,x0){if(P.super>0||P.safe>0||state!=='run')return '';const side=obs.filter(o=>o.t==='wagon'&&!o.gone&&P.s>o.a+.4&&P.s<o.a+o.len-.4&&P.y<o.h-up()-.05);
 for(const o of side)if(Math.abs(P.x-o.l*LANE)<WIDE-.05)return 'inside a wagon';for(const o of side)for(const k of side)if(k.l===o.l+1&&P.x>o.l*LANE&&P.x<k.l*LANE)return 'between two wagons';
 const row=obs.filter(o=>o.t!=='wagon'&&!o.gone&&o.s>s0-.4&&o.s<=P.s-.5&&!o.seen);for(const o of row){o.seen=true;const n=row.find(k=>k!==o&&Math.abs(k.s-o.s)<.5&&Math.abs(k.l-o.l)===1&&(P.x-o.l*LANE)*(P.x-k.l*LANE)<0);if(n&&Math.abs(P.x-o.l*LANE)>1.02&&Math.abs(P.x-n.l*LANE)>1.02&&P.y<.45&&P.slide<=0)return 'between two obstacles'}return ''}
function simulate(sd,metres,wild,lvl=5){const a=A,st=state;A={SFX(){},save:{train:{market:{cap:lvl}}}};sim=true;auto=true;reset(sd);addRoad();state='run';let t=0,bumps=0,was=0;const bad={};while(state==='run'&&P.s<metres&&t<4000){if(wild&&Math.random()<wild)input(['left','right','left','right','up','down'][Math.random()*6|0]);const s0=P.s;step(1/60);t+=1/60;if(wild){const w=wrong(s0-1);if(w)bad[w]=(bad[w]||0)+1}if(P.stum>was)bumps++;was=P.stum}
 const at=o=>(o.t==='wagon'?o.a:o.s)-P.s,r={bad,seed:sd,m:Math.floor(P.dist),why:P.why,bumps,coins:P.coins,bones:P.allBones,mult:P.maxMult,score:Math.floor(P.score),lane:P.lane,x:+P.x.toFixed(2),y:+P.y.toFixed(2),near:P.why?obs.filter(o=>Math.abs(at(o))<18).map(o=>o.t+(o.ramp?'/ramp':o.mv?'/roll':'')+' lane '+o.l+' at '+at(o).toFixed(1)):[]};reset(1);A=a;state=st;sim=false;auto=false;return r}
/* builds roads and asks for every rolling wagon: does its way, from its first place to its meeting place, touch something else on the lane */
function overlaps(n,m){const a=A;A={SFX(){},save:{}};const out=[];for(let i=1;i<=n;i++){reset(i*7919);const all=[];for(let k=0;k<m;k+=40){P.s=P.dist=k;addRoad();}for(const at of gates)for(const o of obs){
  const near=o.t==='wagon'?o.at-(o.ramp?RAMP:0):o.s;
  const far=o.t==='wagon'?o.at+o.len:near;
  if(near<at+60&&far>at-40)out.push('seed '+i+' '+o.t+' in gate buffer at '+at)
 }for(const o of obs)if(o.mv)for(const k of obs)if(k!==o&&k.l===o.l){const f=k.t==='wagon'?k.at-(k.ramp?RAMP:0):k.s,b=k.t==='wagon'?k.at+k.len:k.s;if(b>o.at&&f<o.at+ROLL*o.mv+o.len)out.push('seed '+i+' '+k.t+' '+(f-o.at).toFixed(1)+' after a rolling one at '+o.at.toFixed(0))}}reset(1);A=a;return out}
/* one prepared situation: set(road) puts things on an empty road, moves = [[place s, swipe]...]. Tells whether the animal got past the given place */
function scene_(o){const a=A,st=state,sv=[RUN.v0];A={SFX(){},save:{}};sim=true;reset(1);nextS=1e9;RUN.v0=o.v||12;P.lane=o.lane;P.x=o.lane*LANE;obs=[];coinL=[];items=[];o.set({wagon,train,bar,ban,crate,item});state='run';const mv=o.moves.slice(),bad={};let t=0,gap=0;
 while(state==='run'&&P.s<o.to&&t<30){while(mv.length&&P.s>=mv[0][0])input(mv.shift()[1]);const s0=P.s;step(o.dt||1/60);t+=o.dt||1/60;const w=wrong(s0-1);if(w)bad[w]=(bad[w]||0)+1}
 const r={shield:P.shield,bones:P.bones,past:state==='run',why:P.why,s:+P.s.toFixed(1),lane:P.lane,bad};RUN.v0=sv[0];reset(1);A=a;state=st;sim=false;return r}
return {ready(api){A=api},/* shared with the other mini games (forest.js): the window, the animals and the building tools */ui,pets:PETS,get pet(){return mine_()},set pet(p){choose(p)},kit:{Kit,sbox,cyl,leaf,coinGeo,HP,WOOD,DARKW,GOLD},menu:()=>menu(),/* the station by the gate */train(){if(state==='off')menu('train',true)},board(way){if(state==='off')menu('scores',true,way)},train(){if(state==='off')menu('train',true)},close(){if(state!=='off')close()},get on(){return state!=='off'},
 test:{get s(){return {state,dist:P.dist,coins:P.coins,s:P.s,x:P.x,y:P.y,v:P.v,score:P.score,mult:P.mult,why:P.why}},input,start,finish,set auto(v){auto=v},sizes(){const o={wolf:0};for(const k in GEO)o[k]=GEO[k].attributes.position.count/3;for(const k in KINDS)o[k]=KINDS[k].parts.reduce((a,p)=>a+(p.inst.geometry.index||p.inst.geometry.attributes.position).count/3,0)+'x'+KINDS[k].parts[0].inst.count;skin.traverse(m=>{if(m.isMesh)o.wolf+=(m.geometry.index||m.geometry.attributes.position).count/3});return o},/* a transparent picture of one of the things, for the screen (tests/make_race_icons.py) */icon(k){const sc=new T.Scene,c=new T.PerspectiveCamera(24,1,.1,20),plain=m=>{const n=m.clone();n.onBeforeCompile=()=>{};n.customProgramCacheKey=()=>'icon';return n},m=k==='coin'?new T.Mesh(coins.geometry,plain(coins.material)):new T.Mesh(GEO[k]||(GEO[k]=MAKE[k]()),plain(itemM));m.rotation.set(0,k==='coin'?-.25:-.3,k==='bone'?.5:0);sc.add(m,new T.HemisphereLight(0xe6f3ff,0xc2ae77,1.7));const l=new T.DirectionalLight(0xffeccc,2.3);l.position.set(3,5,6);sc.add(l);c.position.z=k==='coin'?1.85:2.45;const S=192,rt=new T.WebGLRenderTarget(S,S,{samples:4});rt.texture.colorSpace=T.SRGBColorSpace;const bg=renderer.getClearAlpha();renderer.setClearAlpha(0);renderer.setRenderTarget(rt);renderer.clear();renderer.render(sc,c);const px=new Uint8Array(S*S*4);renderer.readRenderTargetPixels(rt,0,0,S,S,px);renderer.setRenderTarget(null);renderer.setClearAlpha(bg);rt.dispose();const cn=document.createElement('canvas');cn.width=cn.height=S;const x=cn.getContext('2d'),d=x.createImageData(S,S);for(let j=0;j<S;j++)d.data.set(px.subarray((S-1-j)*S*4,(S-j)*S*4),j*S*4);x.putImageData(d,0,0);return cn.toDataURL('image/png')},get side(){return side},get tris(){return renderer.info.render.triangles},get calls(){return renderer.info.render.calls},P,get obs(){return obs},clearRoad(){for(const o of [...obs,...items])if(o.m)give(o.m);obs=[];coinL=[];items=[];nextS=P.s+400},item,wagon,bar,simulate,/* the multiplier alone: its value after 0, 1, 2 ... seconds */beat(cap,secs,fps){const o={...P};Object.assign(P,ZERO);P.up=KTRAIN.kit({train:{market:{cap}}});const a=A;A={SFX(){}};const r=[P.mult];for(let s=1;s<secs;s++){for(let i=0;i<fps;i++)beat(1/fps);r.push(P.mult)}A=a;Object.assign(P,o);return r},scene:scene_,overlaps,/* for pictures: run ahead without drawing */skip(m){const a=A;A={...a,SFX(){}};while(state==='run'&&P.s<m)step(1/60);A=a;return P.why||P.s}}};
};
