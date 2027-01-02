/* Kivora menu: one button that opens the choices: games, animals, my yard, map. KHUD(A,o) builds it after loading. o: {map(), yard()}.
   The health and energy bars, the bag and the bone collection left with the fights and the digs (29.12). */
window.KHUD=function(A,o){
'use strict';
const navStyle=document.createElement('style');navStyle.textContent=`
/* City destinations. Same handlers as the places in town. */
body.menu #dock{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;direction:rtl;box-sizing:border-box;width:min(324px,calc(100vw - 26px));max-height:calc(100dvh - 105px - env(safe-area-inset-bottom));overflow:auto;touch-action:pan-y;padding:10px;background:linear-gradient(160deg,#294979,#141e40 62%,#102443);border:2px solid #ffdc86;box-shadow:0 4px 0 #061a33,0 10px 35px #03102870}
body.menu #dock button{width:auto;min-width:0;height:auto;min-height:83px;padding:5px 1px 7px;border:1px solid #88c9ff25;border-radius:16px;background:#ffffff08;color:#fff;gap:2px;font:800 15px/1.15 system-ui}
body.menu #dock img{width:38px;height:38px}
body.menu #dock :is(small,em){font:500 12px/1.25 system-ui;color:#c5e3fa}
body.menu #dock #d_games{background:linear-gradient(140deg,#91512e,#603037);border-color:#ffdb88;color:#fff3bc}
body.menu #dock #d_shop{background:linear-gradient(125deg,#6a3873,#3b3166);border-color:#cf94ec}
body.menu #dock #d_games small{color:#ffedcd}
body.menu #dock button:active,#win .dest:active{transform:scale(.97)}
#win .wbox{box-sizing:border-box;background:radial-gradient(ellipse 85% 210px at 65% 0,#365e8b,transparent),linear-gradient(#232751,#101f3e);border-color:#ffdc8b;box-shadow:inset 0 0 0 3px #162039,0 6px 0 #09142a;overscroll-behavior:contain}
#win .wh b{font:900 24px/1.25 system-ui;color:#fff0bb;text-shadow:0 2px #17203a}
#win .wh .x{background:#162644;border:1px solid #b9d3ef;color:white}
#win .ways{display:grid;gap:10px;direction:rtl}
#win .dest{display:flex;align-items:center;gap:12px;width:100%;min-height:90px;height:auto;overflow:hidden;padding:0 0 0 10px;text-align:right;background:linear-gradient(105deg,#213657,#284774);border-radius:18px;border:1px solid #79a8dc80;color:white;box-shadow:0 3px #09152b}
#win .dest img{width:31%;align-self:stretch;object-fit:cover;pointer-events:none}
#win .dest span{flex:1;min-width:0;padding:10px 0}
#win .dest b{display:block;font:900 18px/1.25 system-ui;color:#fff2c4}
#win .dest small,#win .dest em{display:block;font:500 14px/1.4 system-ui;color:#daedff}
#win .dest em{color:#89f3e2;font-size:12px}
#win .dest:after{content:'‹';direction:ltr;font:30px Arial;color:#ffdf8b}
#win .dest.friends{background:linear-gradient(110deg,#184956,#136962);border-color:#68edcf}
#win .dest.friends b{color:white}
#win .ways h3{margin:2px 2px 0;font:800 15px/1.4 system-ui;color:#ffdf8b}
#win .ways h3 small{font-size:13px;color:#c1ddfa;font-weight:500;margin-inline-start:8px}
#win .dest.friends img{width:56px;height:56px;border-radius:50%;margin:auto 10px auto 0;box-shadow:0 0 0 2px #ffdb80}
@media(max-width:355px){#win .wbox{padding:10px}#win .dest{gap:8px}#win .dest b{font-size:16px}#win .dest small{font-size:13px}}
@media(max-height:480px) and (min-width:540px){body.menu #dock{width:470px;grid-template-columns:repeat(3,minmax(0,1fr))}body.menu #dock button{min-height:74px}body.menu #dock img{height:28px}}
@media(max-height:660px){
 #win .ways{gap:6px}
 #win .dest{min-height:70px}
 #win .dest img{height:72px;align-self:center}
 #win .dest span{padding:5px 0}
 #win .dest b{font-size:16px}
 #win .dest small{font-size:13px}
 #win .wh{margin-bottom:4px}
}
/* Kipiloo enamel controls. Retain the existing handlers and mode visibility. */
:root{--kip-ink:#101e3d;--kip-gold:#ffe299;--kip-mint:#92f8df;--kip-type:system-ui,"Arial Hebrew",Arial,sans-serif;--kip-surface:linear-gradient(150deg,#305884,#152a50 72%);--kip-depth:0 3px 0 #0b1935bb,inset 0 1px #ffffff36,0 5px 13px #07132b33}
body header.panel,body nav button,body #wallet,body #crowd,body #menuBtn{background:var(--kip-surface);border:1.5px solid #ffdb8a;color:white;box-shadow:var(--kip-depth);font-family:var(--kip-type)}
body header.panel,body nav{top:max(10px,env(safe-area-inset-top))}
body header.panel{left:max(10px,env(safe-area-inset-left));border-radius:25px 16px 16px 25px;padding:3px 10px 3px 4px;height:48px;gap:6px;max-width:calc(100vw - 216px)}
body header .portrait{height:37px;width:37px;object-fit:cover;border:1.5px solid #ffdc80;border-radius:50%;background:#284271}
body header.panel div{min-width:0}
body header.panel b{display:block;font:900 13px/1.3 var(--kip-type);color:var(--kip-gold);letter-spacing:1px}
body header.panel small{font:700 12px/1.35 var(--kip-type);white-space:nowrap;text-overflow:ellipsis;overflow:hidden;direction:rtl;max-width:145px}
body nav{right:max(10px,env(safe-area-inset-right));gap:4px}
body nav button{display:grid;place-items:center;border-radius:16px;width:44px;height:44px;padding:0;min-width:44px;font-size:19px}
body #wallet,body #crowd{height:38px;top:calc(max(10px,env(safe-area-inset-top)) + 56px);font:800 15px var(--kip-type);border-radius:22px}
body #wallet{left:max(10px,env(safe-area-inset-left));padding:0 9px 0 4px}
body #wallet img{width:28px;height:28px}
body #crowd{left:auto;right:max(10px,env(safe-area-inset-right));padding:0 11px;gap:6px;min-height:44px}
body #crowd:after{content:'מי כאן';font:700 13px var(--kip-type);color:var(--kip-mint)}
body #menuBtn{font-weight:800;font-size:12px;border-radius:21px;width:66px;height:66px}
body #menuBtn.on{background:linear-gradient(#5d458c,#30305c)}
body #ctx:not(.dim){background:linear-gradient(#ffeaa0,#ffb340);border:2px solid #fff3cf;box-shadow:0 4px #995019,0 8px 18px #08152b55;color:#412311;font:850 16px var(--kip-type);max-width:94vw;white-space:normal;min-height:50px;height:auto;padding:9px 17px}
body #cwin .c,body #race .card.room-entry,body #race .card.lob{background:radial-gradient(ellipse 95% 220px at 65% 0,#365e8b,transparent),linear-gradient(#232751,#101f3e);border:2px solid var(--kip-gold);box-shadow:inset 0 0 0 3px #162039,0 6px #09142a;border-radius:26px;font-family:var(--kip-type)}
body #cwin .c h2,body #race :is(.lob,.room-entry) h2{font:900 24px/1.25 var(--kip-type);color:#fff0bb;text-shadow:0 2px #17203a}
body #race :is(.lob,.room-entry) button{font-family:var(--kip-type);font-weight:800}
body #race :is(.lob,.room-entry) .go{border:2px solid #ffefb6;background:linear-gradient(#ffe58b,#ffaf3d);box-shadow:0 3px #a45323;color:#48251b;border-radius:23px}
body #race :is(.lob,.room-entry) button:disabled{background:#2c4261;color:#bfd0de;box-shadow:none;border-color:#546a8b;opacity:1}
body #race :is(.lob,.room-entry) .back{border:1px solid #7993b3;color:white;background:#192e50}
body #race .room-entry .rin::placeholder{color:#98b1c6}
body #race.menu .card.lob{margin:auto;width:min(100%,440px);padding:14px}
body #race .lob .lhead{display:flex;justify-content:space-between;align-items:center;gap:4px}
body #race .lob .lhead .back{padding:0 10px;min-height:44px;flex:none;font-size:14px}
body #race .lob .lhead h2{font-size:21px;margin:0}
body #race .lob .rcode{background:#101e3d;border:1px solid #ffdb85;margin:6px 0 12px;padding:6px 9px}
body #race .lob .rcode div{flex:1;min-width:0}
body #race .lob .rcode small{display:block;color:#bccfe9;font-weight:650;font-size:12px}
body #race .lob .rcode b{display:block;letter-spacing:4px;font:900 clamp(22px,7vw,30px)/1.2 var(--kip-type);letter-spacing:3px}
body #race .lob .rcode button{color:var(--kip-mint);background:#1d3c58;border:1px solid #498795}
body #race .lob .count{display:flex;justify-content:space-between;align-items:center;font-size:14px;color:#d4ddf4}
body #race .lob .count strong{color:var(--kip-mint)}
body #race .lob .rseats{gap:6px;margin:8px 0}
body #race .lob .rs{padding:6px 9px;border-radius:18px;background:#20385a;border:1px solid #456182}
body #race .lob .rs.ok{background:linear-gradient(95deg,#16434e,#175857);border-color:#4fbfaa}
body #race .lob .rs.ok em{color:#a5ffe0}
body #race .lob .rs.no{opacity:1;background:none;color:#c0cfe7;border:1px dashed #7187aa;min-height:42px}
body #race .lob .rs span{font:800 16px/1.35 var(--kip-type);text-align:right}
body #race .lob .rs em{color:#ffdc93;font:750 13px var(--kip-type)}
body #race .lob .rs small{font:600 12px var(--kip-type);color:#c1dbf6}
body #race .lob .rmsg{font:750 15px/1.35 var(--kip-type);color:#ffe2a1;overflow-wrap:anywhere}
body #race .lob .row{position:sticky;bottom:0;margin:5px -6px -8px;background:linear-gradient(transparent,#101f3e 18%);padding:11px 5px 10px}
body #race .lob .row button{flex:1;min-height:50px;font-size:16px;border-radius:22px;padding:0 5px}
body #race .lob button[data-ready][aria-pressed=true]{background:#194759;color:#a2ffe4;box-shadow:none;border:1px solid #5fc3b9}
@media(max-width:365px){body header .portrait{display:none}body header.panel{padding:4px 8px}body header.panel b{font-size:12px;letter-spacing:.3px}body #race.menu .card.lob{padding:10px}body #race .lob .rs span{font-size:14px}body #race .lob .rs img{width:33px;height:33px}}
@media(prefers-reduced-motion:no-preference){#win:not([hidden]) .wbox,body.menu #dock{animation:kipArrive .16s ease-out}body nav button,body #menuBtn{transition:transform .12s}@keyframes kipArrive{from{opacity:.35;transform:translateY(7px)}}}

/* Small touch screens: keep close and navigation reachable when the content scrolls. */
#win{padding:max(10px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr)}
#win .wbox{padding:0;display:flex;flex-direction:column;max-height:100%;overflow:hidden;min-height:0}
#win .wh{flex:none;padding:9px 14px;margin:0;gap:10px;border-bottom:1px solid #aedfff36}
#win .wh .x{flex:0 0 44px;height:44px}
#win .wb{overflow-y:auto;min-height:0;overscroll-behavior:contain;padding:12px 14px 16px;touch-action:pan-y}
#win .ways{gap:8px}
#win .dest img{width:29%;height:86px;align-self:center;border-radius:14px}
#win .dest.friends img{width:52px;height:52px}
#win .choice button[aria-pressed=true]{border-color:#72f4ce;background:linear-gradient(145deg,#17645b,#123954);box-shadow:inset 0 0 0 1px #72f4ce}
#win .choice button[aria-pressed=true] span:before{content:'✓ ';color:#91ffe1}
#win .info{margin:12px 0 0;line-height:1.45;color:#d8ebfa}
#win .choice button,#win .allg{min-height:46px}
#win button:focus-visible,#dock button:focus-visible,#mapui button:focus-visible,#menuBtn:focus-visible{outline:3px solid #fff1a9;outline-offset:-4px}
#dock button,#win button,#mapui button{touch-action:manipulation}
body.menu #dock{overscroll-behavior:contain;width:min(334px,calc(100vw - 24px - env(safe-area-inset-left) - env(safe-area-inset-right)));max-height:calc(100dvh - 98px - env(safe-area-inset-bottom) - env(safe-area-inset-top))}
body.menu #dock button{padding:6px 2px;line-height:1.2}
body.menu #dock img{object-fit:contain}
body.menu #dock #d_yard{background:linear-gradient(135deg,#15544e,#163d51);border-color:#6ee3c080}
body.menu #dock em{max-width:100%;overflow:hidden;text-overflow:ellipsis}
body.menu #menuBtn span{font-size:13px}
body:has(#win:not([hidden])) #notice,body.menu #ctx,body.cityMap :is(#menuBtn,#ctx,#crowd,#wallet,header,nav,#notice,#tut),body.menu #tut{display:none!important}
#mapui.on{background:linear-gradient(180deg,#0b1e4252,transparent 28%,transparent 65%,#0b1e4288)}
#mapui .mapTools{left:50%;transform:translateX(-50%);display:flex;gap:6px;pointer-events:auto;bottom:max(12px,env(safe-area-inset-bottom));padding:6px;border:1px solid #ffde9c;border-radius:24px;background:#132447f5;box-shadow:var(--kip-depth)}
#mapui .mapTools button{position:static;transform:none;min-height:48px;padding:0 clamp(8px,3vw,18px);border-radius:17px;border:1px solid #7798bc;font:800 15px var(--kip-type);background:#284470;color:white;white-space:nowrap}
#mapui .mapTools .walk{color:#41310a;background:linear-gradient(#ffe7a3,#ffc252);border-color:#fff2d1}
#mapui .mapTools button:active{transform:scale(.96)}
#mapui .mapTools [hidden]{display:none!important}
#mapui .hall{max-width:208px;box-shadow:var(--kip-depth)}
#mapui .me{box-shadow:0 2px 6px #09143588}
@media(max-height:500px) and (min-width:530px){
 body.menu #dock{width:min(492px,calc(100vw - 30px - env(safe-area-inset-left) - env(safe-area-inset-right)));grid-template-columns:repeat(3,minmax(0,1fr))}
 body.menu #dock button{min-height:72px;padding:3px}
 body.menu #dock img{height:28px}
 #win .wbox{width:min(690px,100%)}
 #win .wh{padding:5px 12px}
 #win .wh b{font-size:20px}
 #win .wb{padding:7px 10px 10px}
 #win .ways{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
 #win .ways h3,#win .dest.friends{grid-column:1/-1}
 #win .dest:not(.friends){display:flex;flex-direction:column;gap:2px;padding:5px;justify-content:flex-start;text-align:center}
 #win .dest:not(.friends) img{width:90px;height:80px;object-fit:contain;border-radius:12px}
 #win .dest:not(.friends):after{display:none}
 #win .dest.friends{min-height:54px}
 #win .dest.friends img{width:38px;height:38px}
 #win .dest span{padding:2px}
 #win .choice{grid-template-columns:repeat(auto-fit,minmax(107px,1fr))}
 #win .choice img{max-width:62px}
 #win .choice button{padding:4px 3px;gap:2px}
 #win h4{margin:5px 0;font-size:15px}
 #win .wb:has(.choice.hero) .choice button{flex-direction:row;justify-content:center;gap:7px}
 #win .wb:has(.choice.hero) .choice img{max-width:52px}
 #win .wb:has(.choice.hero) .info{margin-top:5px;font-size:13px}
}
@media(max-width:355px){#mapui .mapTools button{font-size:14px;padding:0 8px}}
@media(prefers-reduced-motion:reduce){#tut,#win .wbox,#dock,#menuBtn{animation:none!important;transition:none!important}}
`;document.head.appendChild(navStyle);
const header=document.querySelector('header.panel');
if(header&&A.hero){
 const face=document.createElement('img');face.className='portrait';face.alt='';
 face.src='assets/art/hero_'+A.hero.id+'.webp';face.onerror=()=>face.remove();header.prepend(face);/* a new player chooses after the header is there */addEventListener('kip-hero',e=>{face.src='assets/art/hero_'+e.detail+'.webp';if(!face.isConnected)header.prepend(face)})
}

const hints={games:'מעבר לשער',shop:'מודדים וקונים',bag:'לובשים מה שיש',map:'איפה אני?',pets:'בחירת חיה'};
const U=A.assets+'ui/',D=[['games','היכל המשחקים','games'],['shop','בוטיק לחיות','crown'],['bag','התיק שלי','bag'],['pets',window.KOWN&&KOWN.on()?'החיות שלי':'דמות וחיה','paw'],['yard','החצר שלי','yard'],['map','מפה','map']];
const dock=document.createElement('div');dock.id='dock';dock.innerHTML=D.map(([id,n,i])=>'<button id="'+(id==='map'?'mapBtn':'d_'+id)+'"><img src="'+(id==='shop'?'assets/art/gear_crown':id==='bag'?'assets/art/gear_satchel':id==='yard'?'assets/yard/ic_kennel':id==='games'?'assets/art/trophy':U+i)+'.webp" alt=""><span>'+n+'</span>'+(hints[id]?'<small>'+hints[id]+'</small>':'')+(id==='yard'?'<em></em>':id==='bag'?'<i class="nw" hidden></i>':'')+'</button>').join('');document.body.appendChild(dock);
/* the menu button opens the buttons in a column above it; it shuts again after a choice */
const menu=document.createElement('button');menu.id='menuBtn';menu.setAttribute('aria-label','תפריט');menu.innerHTML='<img src="'+U+'paw.webp" alt=""><span>תפריט</span><i class="nw" hidden></i>';document.body.appendChild(menu);
const menuText=menu.querySelector('span');
dock.setAttribute('aria-label','יעדים בעיר');dock.setAttribute('role','group');
const fold=on=>{
 menuText.textContent=on?'סגירה':'תפריט';
 menu.setAttribute('aria-label',on?'סגירת התפריט':'תפריט');
 if(on)dock.scrollTop=0;
 document.body.classList.toggle('menu',on);menu.classList.toggle('on',on);menu.setAttribute('aria-expanded',String(!!on))};
/* the friendship under the name of the yard; a star when he waits to greet */const bond=()=>{const e=dock.querySelector('em'),B_=window.KBOND;if(!e||!B_)return;const y=B_.data(A.save);e.textContent=B_.say(y.bond.hi===1?'הזאב מחכה לכם!':'הזאב · דרגה '+B_.level(y.fr),A.mate.id);e.style.cssText='display:block;font:normal 12px/1.2 Arial;white-space:nowrap;color:'+(y.bond.hi===1?'#ffd66e':'#7ff0e2')};bond();
menu.addEventListener('keydown',e=>{
 if(e.key==='Tab'&&!e.shiftKey&&document.body.classList.contains('menu')){
  e.preventDefault();dock.querySelector('button').focus();
 }
});
menu.setAttribute('aria-controls','dock');menu.setAttribute('aria-expanded','false');menu.onclick=()=>{bond();fold(!document.body.classList.contains('menu'));A.SFX('tap')};
const win=document.createElement('div');win.id='win';win.hidden=true;win.innerHTML='<div class="wbox panel"><div class="wh"><b></b><button class="x" aria-label="סגירה">✕</button></div><div class="wb"></div></div>';document.body.appendChild(win);
win.setAttribute('role','dialog');
win.setAttribute('aria-labelledby','kipPanelTitle');
win.querySelector('.wh b').id='kipPanelTitle';
const closeBtn=win.querySelector('.x');
const T=win.querySelector('.wh b'),B=win.querySelector('.wb');let open='';
function show(id){fold(false);if(open===id){close();return}open=id;draw();win.hidden=false;B.scrollTop=0;A.lock(true);closeBtn.focus({preventScroll:true});A.SFX('open');for(const b of dock.children)b.classList.toggle('on',b.id==='d_'+id)}
function close(){if(!open)return;open='';win.hidden=true;A.lock(false);A.SFX('close');for(const b of dock.children)b.classList.remove('on')}
function draw(){if(open==='games'){T.textContent='היכל המשחקים';B.scrollTop=0;
 const friends=o.games.find(g=>g.friends&&window.KCLOUD);
 const solo=o.games.map((g,i)=>{
  const best=g.best();
  return '<button class="dest" data-g="'+i+'"><img src="'+g.img+'" alt=""><span><b>'+g.name+'</b><small>'+g.line+'</small>'+(best?'<em>'+best+'</em>':'')+'</span></button>'
 }).join('');
 B.innerHTML='<div class="ways">'+(friends?'<h3>עם חברים<small>2–4 שחקנים</small></h3><button class="dest friends" data-friends><img src="'+friends.img+'" alt=""><span><b>מרוץ היער עם חברים</b><small>יצירת חדר או כניסה עם קוד</small></span></button><h3>משחקים לבד</h3>':'')+solo+'</div>';
 B.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{close();o.games[+b.dataset.g].go()});
 if(friends)B.querySelector('[data-friends]').onclick=()=>{close();friends.friends()}
 }
 if(open==='pets'){T.textContent=D_('d_pets').querySelector('span').textContent;const O_=window.KOWN,mine=O_&&O_.on(),row=(k,L,now)=>'<div class="choice '+k+'">'+L.map(q=>'<button data-k="'+k+'" data-id="'+q.id+'" aria-pressed="'+(q===now)+'" class="'+(q===now?'on':'')+(mine&&k==='mate'?O_.cls(A.save,q.id):'')+'">'+(mine&&k==='mate'?O_.tag(A.save,q.id):'')+'<img src="assets/art/'+(k==='hero'?'hero_':'pet_')+q.id+'.webp" alt=""><span>'+q.name+(mine&&k==='mate'&&!O_.has(A.save,q.id)?'<br><small>'+O_.PRICE.toLocaleString('en-US')+'</small>':'')+'</span></button>').join('')+'</div>';
 B.innerHTML=(mine?'':'<h4>מי אני?</h4>'+row('hero',A.heroes,A.hero))+'<h4>מי הולך איתי?</h4>'+row('mate',A.mates,A.mate)+(window.KGEAR?'<button class="panel allg" data-shop>מה לובשים? לתיק שלי ‹</button>':'')+'<p class="info" role="status">החיה שתבחרו תרוץ איתכם במרוצים ותגור איתכם בחצר.</p>';
 {const s=B.querySelector('[data-shop]');if(s)s.onclick=()=>{A.SFX('tap');close();KBOUTIQUE.go('',true)}}
 B.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{if(b.classList.contains('on')||B.classList.contains('wait'))return;if(mine&&b.dataset.k==='mate'&&!O_.has(A.save,b.dataset.id)){const id=b.dataset.id;O_.shop(id,ok=>{if(open!=='pets')return;draw();if(ok){const n=B.querySelector('[data-id='+id+']');if(n)n.click()}});return}A.SFX('tap');B.classList.add('wait');B.querySelector('.info').textContent='מחליפים…';A.change(b.dataset.k,b.dataset.id,ok=>{B.classList.remove('wait');if(open!=='pets')return;const top=B.scrollTop;draw();B.scrollTop=top;B.querySelector('[aria-pressed=true].on[data-k='+b.dataset.k+']')?.focus({preventScroll:true});if(ok){const face=header&&header.querySelector('.portrait');if(face&&b.dataset.k==='hero')face.src='assets/art/hero_'+A.hero.id+'.webp';A.SFX('win')}else B.querySelector('.info').textContent='לא הצלחנו להחליף. נסו שוב.'})})}}
function dismiss(){close();menu.focus({preventScroll:true})}
win.onclick=e=>{if(e.target===win)dismiss()};closeBtn.onclick=dismiss;
document.addEventListener('pointerdown',e=>{
 if(document.body.classList.contains('menu')&&!dock.contains(e.target)&&!menu.contains(e.target)){
  fold(false);
  if(e.target.tagName==='CANVAS')e.stopPropagation();
 }
},true);
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.isComposing||window.KOWN?.open||window.KTUT?.open)return;
 if(open&&(win.contains(document.activeElement)||document.activeElement===document.body)){
  if(e.key==='Tab'){
   const buttons=[...win.querySelectorAll('button:not(:disabled)')].filter(b=>b.getClientRects().length);
   const last=buttons[buttons.length-1];
   if(e.shiftKey&&document.activeElement===closeBtn){e.preventDefault();last.focus()}
   else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();closeBtn.focus()}
  }
  if(e.key==='Escape'){e.preventDefault();dismiss()}
 }else if(e.key==='Escape'){
  if(document.body.classList.contains('menu')){fold(false);menu.focus()}
  else if(document.body.classList.contains('cityMap'))document.querySelector('#mapui .bk')?.click();
 }
});
const D_=id=>dock.querySelector('#'+id);D_('d_games').onclick=()=>{fold(false);hall()};D_('d_shop').onclick=()=>{fold(false);close();A.SFX('tap');o.shop()};D_('d_pets').onclick=()=>show('pets');D_('d_bag').onclick=()=>{fold(false);close();A.SFX('tap');KBOUTIQUE.go('',true)};/* something new waits in the bag */const news=()=>{const n=((A.save.fresh||[]).length)+'',on=n!=='0';for(const e of [dock.querySelector('.nw'),menu.querySelector('.nw')])if(e&&(e.hidden===on||e.textContent!==n)){e.hidden=!on;e.textContent=n}};setInterval(news,900);setTimeout(news,0);D_('d_yard').onclick=()=>{fold(false);close();o.yard()};D_('mapBtn').onclick=()=>{fold(false);close();A.SFX('tap');o.map()};
/* one place for all the games (docs/city-ux, 1.1): whoever is far from it gets there in a moment, then the same window as at its gate opens */function hall(){o.hall?o.hall(()=>{if(open!=='games')show('games')}):show('games')}
/* the window at the end of a game: one more button that closes the game and opens the list of games. leave() closes the game */
function more(ui,leave,way){if(window.KBOUTIQUE)KBOUTIQUE.line(A,ui,leave);const r=ui.querySelector('.row');if(!r)return;const b=document.createElement('button');b.className='panel allg';b.textContent='לכל המשחקים';r.after(b);b.onclick=()=>{A.SFX('tap');leave();hall()};/* and the board of the family, open at what was just played */if(window.KCLOUD&&way){const c=document.createElement('button');c.className='panel allg';c.textContent='לוח השיאים';b.before(c);c.onclick=()=>{A.SFX('tap');leave();KBOARD.show(way)}}}
return {show,hall,close,more,dot(){},dock,fold,get open(){return open}};
};
