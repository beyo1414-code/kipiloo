/* The first minutes (docs/kipiloo, part 9): one task at a time in the city, and one short lesson before the first time of every game. Only in the version with players.
   S.tut = {n: the task now (5 = finished), off: skipped}; S.demo = {game: 1} = the lessons that were seen. Both are in the save, so nothing comes back on another device. A task that was already done passes by itself. No prizes here. */
window.KTUT=(()=>{
'use strict';
let A=null,H=null,el=null,shown='',ask=null,compact=false;const on=()=>!!window.KOWN&&KOWN.on(),T=()=>A.save.tut=A.save.tut||{n:0},pet=()=>'ה'+((window.KBOND.NAME||{})[A.mate.id]||'חיה'),runs=k=>((A.save[k]||{}).runs||0)>0||k==='memory'&&!!(A.save.tut&&A.save.tut.mem);
const STEPS=[
 {t:()=>'ברוכים הבאים לקיפילו! בואו ללטף את '+pet()+' בחצר שלכם.',b:'לחצר',go:()=>H.yard(),ok:()=>{const y=A.save.yard;return !!(y&&y.by&&Object.values(y.by).some(o=>o.bond&&o.bond.pet))}},
 {t:()=>'כל הכבוד! עכשיו למשחקים. כולם בהיכל המשחקים. סימני הכף מובילים אליו, או בקיצור:',b:'להיכל המשחקים',go:()=>A.hud.hall(),ok:()=>A.hud&&A.hud.open==='games'||runs('race')||runs('memory')||runs('lanes')},
 {t:()=>'המרוץ הראשון שלכם! רצים בשוק ואוספים מטבעות.',b:'לדרך השוק',go:()=>H.race.menu(),ok:()=>runs('race')},
 {t:()=>'משחק הזיכרון: מוצאים שני קלפים זהים. מתחילים בלוח קל.',b:'לזיכרון',go:()=>H.memory.go('pet','s'),ok:()=>runs('memory')},
 {t:()=>KTRAIN.goal(A.save)+(/!$/.test(KTRAIN.goal(A.save))?'':'.')+' משדרגים אצל פסל הזאב, מימין לשער המשחקים.',b:'לראות שדרוגים',go(){T().n=5;save();H.race.train()},ok:()=>false,end:1}];
const save=()=>A.writeSave(),css=document.createElement('style');css.textContent=`
#tut{position:fixed;z-index:3;left:50%;top:calc(max(14px,env(safe-area-inset-top)) + 100px);transform:translateX(-50%);width:min(92vw,400px);box-sizing:border-box;padding:12px 14px;border-radius:22px;border:2px solid #ffd77a;background:linear-gradient(#17505ef5,#10283af7);box-shadow:0 8px 24px #0008;color:#fff;font:bold 16px/1.4 Arial;text-align:right;direction:rtl;animation:tutin .3s ease-out}@keyframes tutin{from{opacity:0;transform:translate(-50%,-12px)}}#tut small{display:block;font:bold 13px Arial;color:#8fe6da;margin-bottom:2px}#tut .r{display:flex;gap:9px;margin-top:9px}#tut .g{flex:1;min-height:46px;border-radius:16px;font:bold 17px Arial;color:#3b2208;background:linear-gradient(#ffe6a6,#f3b34c);border:2px solid #fff3cf}#tut .s{min-height:46px;padding:0 14px;border-radius:16px;font:bold 14px Arial;color:#cfe6e2;background:#0a1c2688;border:1px solid #ffffff2e}body.held #tut,body.racing #tut,body.yard #tut,body.mem #tut{display:none}
#demo{position:fixed;inset:0;z-index:35;display:grid;place-items:center;padding:14px;background:#06121ad9;direction:rtl;font-family:Arial;touch-action:none}#demo .b{width:min(100%,380px);max-height:94vh;overflow:auto;box-sizing:border-box;padding:18px 16px;border-radius:26px;border:2px solid #d9b56a;background:linear-gradient(#1a3f4ef7,#10283afa);color:#fff;text-align:center;touch-action:pan-y}#demo h2{margin:0 0 10px;font:bold 24px Arial;color:#ffdc90}#demo .l{display:grid;gap:8px}#demo .l div{display:flex;align-items:center;gap:12px;padding:8px 12px;border-radius:18px;background:#0a1c26aa;border:1px solid #7ff0e233;font:bold 16px/1.35 Arial;text-align:right}#demo .l span{flex:1}#demo .l img{width:52px;height:52px;object-fit:contain;flex:none}#demo .go{width:100%;min-height:56px;margin-top:14px;border-radius:19px;font:bold 20px Arial;color:#3b2208;background:linear-gradient(#ffe6a6,#f3b34c);border:2px solid #fff3cf}#demo .no{width:100%;min-height:46px;margin-top:8px;border-radius:16px;font:bold 15px Arial;color:#cfe6e2;background:#0a1c2688;border:1px solid #ffffff2e}
#demo svg{width:58px;height:58px;flex:none;overflow:visible}#demo svg g{animation:dm 1.5s ease-in-out infinite}#demo .sw g{--x:15px;--x0:-15px}#demo .up g{--y:-14px;--y0:13px}#demo .dn g{--y:14px;--y0:-13px}#demo .tp g{animation:dt 1.1s ease-in-out infinite;transform-origin:32px 36px}@keyframes dm{0%{transform:translate(var(--x0,0),var(--y0,0));opacity:0}20%{opacity:1}65%,75%{transform:translate(var(--x,0),var(--y,0));opacity:1}100%{transform:translate(var(--x,0),var(--y,0));opacity:0}}@keyframes dt{50%{transform:scale(.8)}}@media(prefers-reduced-motion:reduce){#demo svg g{animation:none!important}}
#tut{font-family:system-ui,Arial,sans-serif;max-height:calc(100dvh - 130px - env(safe-area-inset-top) - env(safe-area-inset-bottom));overflow-y:auto;overscroll-behavior:contain}
#tut .tHead{display:flex;align-items:center;justify-content:space-between;gap:8px}
#tut .tHead small{margin:0}
#tut .toggle{min-height:44px;min-width:54px;padding:0 10px;border-radius:14px;background:#0a283b;color:#d7f6ff;border:1px solid #85c7df6b;font:bold 14px Arial}
#tut .track{display:flex;gap:4px;margin:6px 0 9px}
#tut .track i{flex:1;height:5px;border-radius:6px;background:#ffffff35}
#tut .track .done{background:#80f2dc}
#tut .track .current{background:#ffcd6d}
#tut.compact{width:auto;padding:3px 8px;border-radius:18px;white-space:nowrap}
#tut.compact .tDetails,body.menu #tut,body.cityMap #tut{display:none}
#tut .tHead small{font-size:14px}
#demo .b{max-height:calc(100dvh - 32px - env(safe-area-inset-top) - env(safe-area-inset-bottom));overscroll-behavior:contain}
#demo .l [data-l]{min-height:52px;cursor:pointer}
#demo .l [data-l]:focus-visible{outline:3px solid #ffdf8b}
@media(max-height:500px){
 #tut{top:max(8px,env(safe-area-inset-top));width:min(340px,calc(100vw - 20px));max-height:calc(100dvh - 26px - env(safe-area-inset-top));padding:7px 12px;font-size:15px}
 #tut:not(.compact){top:max(61px,env(safe-area-inset-top));max-height:calc(100dvh - 80px - env(safe-area-inset-bottom))}
 #tut.compact{top:calc(56px + env(safe-area-inset-top))}
 #demo .b{width:min(620px,100%);padding:10px}
 #demo .l{grid-template-columns:repeat(2,minmax(0,1fr))}
 #demo .l div{padding:6px;font-size:14px}
 #demo .l img,#demo svg{width:40px;height:40px}
 #demo .go{min-height:46px;margin-top:9px}
}
`;document.head.appendChild(css);
const HAND=(c,ar)=>'<svg class="'+c+'" viewBox="0 0 64 64" aria-hidden="true">'+(ar?'<path d="'+ar+'" fill="none" stroke="#5fe6d6" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>':'<circle cx="32" cy="20" r="14" fill="none" stroke="#5fe6d6" stroke-width="4"/>')+'<g><path d="M27 23a5 5 0 0 1 10 0v14l9 3c3 1 4 4 3 7l-3 11H28l-9-13c-2-3 2-6 5-4l3 3z" fill="#fff3d6" stroke="#7a4d12" stroke-width="2.4" stroke-linejoin="round"/></g></svg>',
 SIDE=HAND('sw','M6 12h52M14 4 6 12l8 8M50 4l8 8-8 8'),UP=HAND('up','M10 56V8M2 17l8-9 8 9'),DOWN=HAND('dn','M10 8v48M2 47l8 9 8-9'),TAP=HAND('tp','');
const HEART='<svg viewBox="0 0 32 32"><path d="M16 29C6 21 2 16 2 10.500a7 7 0 0 1 14-2 7 7 0 0 1 14 2C30 16 26 21 16 29z" fill="#50dccb" stroke="#e9bd62" stroke-width="2.2"/></svg>',LOCK='<svg viewBox="0 0 32 32"><path d="M9 14v-4a7 7 0 0 1 14 0v4" fill="none" stroke="#ffe2a0" stroke-width="3.4"/><rect x="6" y="13" width="20" height="15" rx="4" fill="#e6b04a" stroke="#6b4410" stroke-width="1.6"/><path d="M16 17v5" stroke="#3b2208" stroke-width="3" stroke-linecap="round"/><circle cx="16" cy="25" r="1.7" fill="#3b2208"/></svg>';
const im=n=>'<img src="assets/'+n+'.webp" alt="">',LESSON={market:['איך רצים?',[[SIDE,'מחליקים לצד: עוברים נתיב'],[UP,'מחליקים למעלה: קופצים'],[DOWN,'מחליקים למטה: מתכופפים'],[im('art/ic_coin'),'כשרצים בלי להיפגע המכפיל עולה לאט, והניקוד גדל']]],lanes:['מרוץ נגד שלוש חיות',[[SIDE,'מחליקים לצד: עוברים נתיב'],[UP,'למעלה קופצים, למטה גולשים'],[im('art/ln_wind'),'אוספים כוח ולוחצים על הכפתור שלו למטה'],[im('art/ic_bell'),'הראשון שמגיע לפעמון זוכה ב־100']]],memory:['מוצאים זוגות',[[TAP,'הופכים שני קלפים'],[im('art/ic_cards'),'שני קלפים זהים? הזוג שלכם, וממשיכים'],[im('art/ic_bell'),'למעלה רואים של מי התור']]],yard:['החצר שלכם',[[TAP,'מלטפים, משחקים ומאכילים'],[HEART,'כל פעולה נותנת לבבות. הרבה לבבות מעלים דרגה'],[LOCK,'דברים עם מנעול נפתחים בדרגה גבוהה יותר. נוגעים בהם כדי לראות מה חסר']]]};
/* the lesson before the first time; again = from the help button */const need=g=>on()&&!!A&&!(A.save.demo||{})[g];
function demo(g,then,back){const L=LESSON[g],d=document.createElement('div');if(ask)ask.remove();ask=d;d.id='demo';d.setAttribute('role','dialog');d.setAttribute('aria-labelledby','lessonHeading');d.innerHTML='<div class="b"><h2 id="lessonHeading">'+L[0]+'</h2><div class="l">'+L[1].map(([i,t])=>'<div>'+i+'<span>'+t+'</span></div>').join('')+'</div><button class="go">'+(then?'בואו ננסה!':back?'חזרה לעזרה':'הבנתי')+'</button></div>';document.body.appendChild(d);
 d.querySelector('.go').focus({preventScroll:true});
 if(back)d.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();d.querySelector('.go').click()}};
 d.querySelector('.go').onclick=()=>{A.SFX('tap');d.remove();ask=null;if(back){back();return}A.save.demo={...A.save.demo,[g]:1};save();if(then)then()}}
/* the help button of the city: what is left, the lessons again, the tasks again */
function help(){if(ask)ask.remove();const t=T(),d=ask=document.createElement('div');d.id='demo';d.setAttribute('role','dialog');d.setAttribute('aria-labelledby','lessonHeading');d.innerHTML='<div class="b"><h2 id="lessonHeading">עזרה</h2><div class="l">'+[['market','דרך השוק','art/game_market'],['lanes','מרוץ היער','art/game_forest'],['memory','זיכרון הלהקה','art/game_memory'],['yard','החצר שלי','art/game_yard']].map(x=>'<div role="button" tabindex="0" data-l="'+x[0]+'">'+im(x[2])+'<span>'+x[1]+': איך משחקים?</span></div>').join('')+'</div>'+(on()?'<button class="no" data-t>'+(t.off||t.n>4?'להתחיל שוב את משימות ההתחלה':'לדלג על משימות ההתחלה')+'</button>':'')+'<button class="go">סגירה</button></div>';document.body.appendChild(d);
 const shut=()=>{d.remove();ask=null;document.getElementById('helpBtn')?.focus({preventScroll:true})};d.querySelector('.go').onclick=()=>{A.SFX('close');shut()};
 d.querySelector('[data-l]').focus({preventScroll:true});
 d.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();shut()}};d.querySelectorAll('[data-l]').forEach(b=>{
  b.onclick=()=>{A.SFX('tap');demo(b.dataset.l,null,help)};
  b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();b.click()}};
 });const b=d.querySelector('[data-t]');if(b)b.onclick=()=>{A.SFX('tap');if(t.off||t.n>4){compact=false;A.save.tut={n:0,again:1}}else t.off=1;save();shut();step()}}
function step(){if(!on()||!A||KOWN.need(A.save))return;const t=T();if(t.off||t.n>=STEPS.length){if(el)el.remove();el=null;shown='';return}
 /* done before counts too; when the tasks were asked for again, every one is shown */while(t.n<STEPS.length&&!t.again&&STEPS[t.n].ok()){t.n++;save()}if(t.again&&A.hud.open==='games'&&t.n===1){t.n=2;save()}const s=STEPS[t.n];if(!s)return;const k=t.n+'|'+s.t();if(k===shown)return;shown=k;if(el)el.remove();el=document.createElement('div');el.id='tut';el.setAttribute('role','status');const progress=STEPS.map((_,i)=>'<i class="'+(i<t.n?'done':i===t.n?'current':'')+'"></i>').join('');
 el.innerHTML='<div class="tHead"><small>משימה '+(t.n+1)+' מתוך '+STEPS.length+'</small><button class="toggle" aria-controls="tDetails"></button></div>'+
 '<div class="tDetails" id="tDetails"><div class="track" aria-hidden="true">'+progress+'</div>'+s.t()+'<div class="r"><button class="g">'+s.b+'</button><button class="s">'+(s.end?'סיימתי':'לדלג')+'</button></div></div>';
 const toggle=el.querySelector('.toggle');
 function size(){
  el.classList.toggle('compact',compact);
  toggle.textContent=compact?'הצגה':'מזעור';
  toggle.setAttribute('aria-expanded',String(!compact));
 }
 toggle.onclick=()=>{A.SFX('tap');compact=!compact;size()};
 size();document.body.appendChild(el);
 el.querySelector('.g').onclick=()=>{A.SFX('tap');if(t.again&&t.n!==4){t.n++;save()}s.go();step()};el.querySelector('.s').onclick=()=>{A.SFX('close');t.n++;save();step()}}
/* h: {yard(), race, memory} */function start(a,h){A=a;H=h;const n=document.querySelector('nav');if(n&&!document.getElementById('helpBtn')){const b=document.createElement('button');b.id='helpBtn';b.textContent='?';b.setAttribute('aria-label','עזרה');b.style.fontWeight='bold';b.onclick=()=>{A.SFX('tap');help()};n.appendChild(b)}if(on()){step();setInterval(()=>{if(!document.hidden&&(!A.save.tut||(!A.save.tut.off&&A.save.tut.n<STEPS.length)||el))step()},600)}}
return {start,step,need,demo,help,get open(){return !!ask}}})();
