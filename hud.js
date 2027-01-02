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
const fold=on=>{document.body.classList.toggle('menu',on);menu.classList.toggle('on',on);menu.setAttribute('aria-expanded',String(!!on))};
/* the friendship under the name of the yard; a star when he waits to greet */const bond=()=>{const e=dock.querySelector('em'),B_=window.KBOND;if(!e||!B_)return;const y=B_.data(A.save);e.textContent=B_.say(y.bond.hi===1?'הזאב מחכה לכם!':'הזאב · דרגה '+B_.level(y.fr),A.mate.id);e.style.cssText='display:block;font:normal 12px/1.2 Arial;white-space:nowrap;color:'+(y.bond.hi===1?'#ffd66e':'#7ff0e2')};bond();
menu.setAttribute('aria-controls','dock');menu.setAttribute('aria-expanded','false');menu.onclick=()=>{bond();fold(!document.body.classList.contains('menu'));A.SFX('tap')};
const win=document.createElement('div');win.id='win';win.hidden=true;win.innerHTML='<div class="wbox panel"><div class="wh"><b></b><button class="x" aria-label="סגירה">✕</button></div><div class="wb"></div></div>';document.body.appendChild(win);
const T=win.querySelector('.wh b'),B=win.querySelector('.wb');let open='';
function show(id){fold(false);if(open===id){close();return}open=id;draw();win.hidden=false;A.lock(true);A.SFX('open');for(const b of dock.children)b.classList.toggle('on',b.id==='d_'+id)}
function close(){if(!open)return;open='';win.hidden=true;A.lock(false);A.SFX('close');for(const b of dock.children)b.classList.remove('on')}
function draw(){if(open==='games'){T.textContent='היכל המשחקים';win.querySelector('.wbox').scrollTop=0;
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
 B.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{if(b.classList.contains('on')||B.classList.contains('wait'))return;if(mine&&b.dataset.k==='mate'&&!O_.has(A.save,b.dataset.id)){const id=b.dataset.id;O_.shop(id,ok=>{if(open!=='pets')return;draw();if(ok){const n=B.querySelector('[data-id='+id+']');if(n)n.click()}});return}A.SFX('tap');B.classList.add('wait');B.querySelector('.info').textContent='מחליפים…';A.change(b.dataset.k,b.dataset.id,ok=>{B.classList.remove('wait');if(open!=='pets')return;draw();if(ok){const face=header&&header.querySelector('.portrait');if(face&&b.dataset.k==='hero')face.src='assets/art/hero_'+A.hero.id+'.webp';A.SFX('win')}else B.querySelector('.info').textContent='לא הצלחנו להחליף. נסו שוב.'})})}}
win.onclick=e=>{if(e.target===win)close()};win.querySelector('.x').onclick=close;
const D_=id=>dock.querySelector('#'+id);D_('d_games').onclick=()=>{fold(false);hall()};D_('d_shop').onclick=()=>{fold(false);close();A.SFX('tap');o.shop()};D_('d_pets').onclick=()=>show('pets');D_('d_bag').onclick=()=>{fold(false);close();A.SFX('tap');KBOUTIQUE.go('',true)};/* something new waits in the bag */const news=()=>{const n=((A.save.fresh||[]).length)+'',on=n!=='0';for(const e of [dock.querySelector('.nw'),menu.querySelector('.nw')])if(e&&(e.hidden===on||e.textContent!==n)){e.hidden=!on;e.textContent=n}};setInterval(news,900);setTimeout(news,0);D_('d_yard').onclick=()=>{fold(false);close();o.yard()};D_('mapBtn').onclick=()=>{fold(false);close();A.SFX('tap');o.map()};
/* one place for all the games (docs/city-ux, 1.1): whoever is far from it gets there in a moment, then the same window as at its gate opens */function hall(){o.hall?o.hall(()=>{if(open!=='games')show('games')}):show('games')}
/* the window at the end of a game: one more button that closes the game and opens the list of games. leave() closes the game */
function more(ui,leave,way){if(window.KBOUTIQUE)KBOUTIQUE.line(A,ui,leave);const r=ui.querySelector('.row');if(!r)return;const b=document.createElement('button');b.className='panel allg';b.textContent='לכל המשחקים';r.after(b);b.onclick=()=>{A.SFX('tap');leave();hall()};/* and the board of the family, open at what was just played */if(window.KCLOUD&&way){const c=document.createElement('button');c.className='panel allg';c.textContent='לוח השיאים';b.before(c);c.onclick=()=>{A.SFX('tap');leave();KBOARD.show(way)}}}
return {show,hall,close,more,dot(){},dock,fold,get open(){return open}};
};
