/* The score board of Kivora (Ben approved 29.12; layout by ChatGPT, branch upgrades-plan/docs/ui-handoff, in our dark look).
   Three parts that do not know each other's insides:
   DATA   where results come from. Today only this device's save. When there is a server, change only DATA (async answers can call the page's draw again).
   VIEW   the page inside the race window (runner.js calls KBOARD.page) and the small pieces the race menu shares with it.
   STAND  the board in the plaza: the ready Meshy board with a painted panel and a gold cup.
   A new mini game = one more line in GAMES; it keeps {top:[{s,d,pet}], pets:{id:{s,d}}} under its own key in the save. No invented players or results, ever. */
window.KBOARD=(()=>{
'use strict';
const fmt=n=>Math.max(0,Math.floor(Number(n)||0)).toLocaleString('en-US'),time=ms=>{const t=Math.floor(Math.max(0,ms)/10);return Math.floor(t/6000)+':'+String(Math.floor(t/100)%60).padStart(2,'0')+'.'+String(t%100).padStart(2,'0')};
/* val = the number that decides, as text; by = the field that is compared; low = a smaller one is better (a time) */
const GAMES=[{id:'market',key:'race',name:'דרך השוק',icon:'coin',by:'s',val:t=>fmt(t.s),sub:t=>fmt(t.d)+' מטרים'},
 {id:'lanes',key:'lanes',name:'מרוץ היער',icon:'bell',by:'t',low:true,time,val:t=>time(t.t),sub:t=>'מקום '+['','ראשון','שני','שלישי','רביעי'][t.p]},
 {id:'memory',key:'memory',name:'זיכרון הלהקה',icon:'cards',by:'s',val:t=>fmt(t.s),sub:t=>t.n+' קלפים'+(t.solo?' · לבד':'')},
 /* the race before the lanes: closed on 30.12, its results stay for whoever has some */{id:'forest',key:'forest',old:true,name:'היער הישן',icon:'bell',by:'t',low:true,time,val:t=>time(t.t),sub:t=>'מקום '+['','ראשון','שני','שלישי','רביעי'][t.p]}];
const DATA={where:window.KFAMILY?'השיאים שלי':'במכשיר הזה',top:(S,g)=>((S[g.key]||{}).top||[]),best:(S,g)=>DATA.top(S,g)[0]||null,pet:(S,g,id)=>(((S[g.key]||{}).pets||{})[id])||null,
 /* puts a finished run in its place; the best with each animal is kept apart. Old runs have no animal and stay without one */
 add(S,g,run){const r=S[g.key]=S[g.key]||{best:0,runs:0};r.top=r.top||[];r.top.push(run);const up=(a,b)=>g.low?a[g.by]-b[g.by]:b[g.by]-a[g.by];r.top.sort(up);r.top.length=Math.min(5,r.top.length);if(run.d!=null)r.best=Math.max(r.best||0,run.d);r.runs=(r.runs||0)+1;r.pets=r.pets||{};const o=r.pets[run.pet];if(run.pet&&(!o||up(run,o)<0))r.pets[run.pet]=g.low?{t:run.t}:{s:run.s,d:run.d};return r}};
/* the best of a player in every way to play, for the score board of the family: S.hi[way] = {v, at, pet, ...}. One for each way, never mixed: market · lanes · mem:solo:<cards> (fewest turns) · mem:pet:<cards> (points). Written together with the result itself; the caller saves */
const LOWER=k=>k==='lanes'||k.startsWith('mem:solo');function hi(S,k,o){S.hi=S.hi||{};const b=S.hi[k];if(b&&(LOWER(k)?o.v>=b.v:o.v<=b.v))return false;S.hi[k]={...o,at:Date.now()};return true}
const ART='assets/art/',HAVE={wolf2:1,dragon:1,panda:1,dragon2:1},face=(id,cls='')=>HAVE[id]?'<span class="pf '+cls+'"><img src="'+ART+'pet_'+id+'.webp" alt=""></span>':'<span class="pf none '+cls+'"><img src="'+(window.KASSETS||'../shared/assets/')+'ui/paw.webp" alt=""></span>',ico=n=>'<img class="oi" src="'+ART+'ic_'+n+'.webp" alt="">';
const css=document.createElement('style');css.textContent=`
#race .pf{display:block;width:38px;height:38px;flex:none;border-radius:50%;overflow:hidden;border:2px solid #d9b56a;background:#12303d}#race .pf img{width:100%;height:100%;display:block;object-fit:cover}#race .pf.none img{padding:7px;box-sizing:border-box;opacity:.55}
#race .oi{width:24px;height:24px;object-fit:contain;vertical-align:middle}
#race .sec{display:flex;justify-content:space-between;align-items:baseline;margin:10px 4px 6px;font:bold 16px Arial;color:#ffdc90}#race .sec small{font:13px Arial;color:#a9cfca}
#race .rows{display:grid;gap:5px}#race .rw{display:flex;align-items:center;gap:9px;padding:4px 12px 4px 14px;min-height:46px;box-sizing:border-box;border-radius:14px;background:#0a1c2699;border:1px solid #ffffff14;text-align:right}
#race .rw>b{width:26px;height:26px;flex:none;border-radius:50%;display:grid;place-items:center;font:bold 14px Arial;color:#10283a;background:#6f8b98}#race .rw.p1{border-color:#f3b34c;background:linear-gradient(90deg,#0a1c2699,#6d4a1688)}#race .rw.p1>b{background:#ffd35a}#race .rw.p2>b{background:#d6dee8}#race .rw.p3>b{background:#e0a06a}
#race .rw div{flex:1;min-width:0;font:bold 15px Arial;color:#fff}#race .rw small{display:block;font:13px Arial;color:#a9cfca}#race .rw strong{font:bold 19px Arial;color:#ffe6a6;direction:ltr}
#race .none_{padding:18px 10px;border-radius:14px;background:#0a1c2666;font:15px/1.6 Arial;color:#cfe6e2}
#race .seg{display:flex;gap:4px;padding:4px;border-radius:16px;background:#0a1c26aa;margin:10px 0}#race .seg button{flex:1;min-height:44px;border:0;border-radius:13px;background:none;color:#cfe6e2;font:bold 15px Arial;box-shadow:none}#race .seg .on{background:linear-gradient(#1f8f86,#14635f);color:#fff;box-shadow:inset 0 0 0 1px #ffd77a99}
#race .games{display:flex;gap:8px;justify-content:center;margin:0 0 4px}#race .games button{flex:1 1 0;min-width:0;min-height:48px;padding:6px 6px;border-radius:14px;display:flex;align-items:center;justify-content:center;gap:5px;font:bold 14px/1.15 Arial;color:#fff;background:#0a1c2688;border:2px solid #ffffff22}#race .games .on{border-color:#ffd77a}
@media(max-width:350px){#race .games{gap:5px}#race .games button{padding:4px 3px;font-size:13px}#race .games .oi{width:19px;height:19px}}#race .go[hidden]{display:none}#race .cup{display:block;height:96px;width:auto;margin:-4px auto 2px;filter:drop-shadow(0 4px 6px #0008)}`;document.head.appendChild(css);
const CUP='<img class="cup" src="'+ART+'trophy.webp" alt="">';
const row=(g,t,i,name,sub)=>'<div class="rw p'+(i+1)+'"><b>'+(i+1)+'</b>'+face(t.pet)+'<div>'+name+'<small>'+sub+'</small></div><strong>'+g.val(t)+'</strong></div>';
const list=(S,g,n)=>{const r=DATA.top(S,g).slice(0,n);return r.length?'<div class="rows">'+r.map((t,i)=>row(g,t,i,i?(g.id==='memory'?'משחק טוב':'ריצה טובה'):'השיא שלי',g.sub(t))).join('')+'</div>':'<div class="none_">עוד אין תוצאות.<br>הריצה הראשונה תופיע כאן!</div>'};
/* o: {box, save, sfx, fromCity, go(), exit()} */
const safe=t=>String(t).replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';');
/* ---------- the family's board ---------- (docs/kipiloo, part 7): who is first, where am I, what do I need to pass the next one. Real players and results only; one best for each player in each way to play (S.hi); equal results share a place: 1, 1, 3 */
const WAYS=[{id:'market',icon:'coin',name:'דרך השוק'},{id:'lanes',icon:'bell',name:'מרוץ היער'},{id:'memory',icon:'cards',name:'זיכרון הלהקה'}],SZ=[[12,'קל'],[24,'רגיל'],[36,'קשה'],[48,'אלוף']],PL=['','הראשון','השני','השלישי'];
const kind=k=>k==='market'?'pts':k==='lanes'?'time':k.startsWith('mem:solo')?'turns':'pts',shown_=(k,v)=>kind(k)==='time'?Math.floor(v/10):Math.round(v),val=(k,v)=>kind(k)==='time'?time(v):kind(k)==='turns'?fmt(v)+' ניסיונות':fmt(v);
const sub=(k,h)=>k==='market'?fmt(h.d)+' מ׳ · תקרה \u2066×'+(+h.cap||5)+'\u2069':k==='lanes'?'הגיע '+['','ראשון','שני','שלישי','רביעי'][+h.p||0]:k.startsWith('mem:pet')?(+h.k||0)+' זוגות':fmt(h.s)+' נקודות';
/* F: [{name, me, hi}] -> places. gap() says in words what is missing */
function places(F,k){const L=F.filter(p=>p.hi&&p.hi[k]&&Number.isFinite(+p.hi[k].v)).map(p=>({p,h:p.hi[k],v:shown_(k,+p.hi[k].v)})).sort((a,b)=>(LOWER(k)?a.v-b.v:b.v-a.v)||(a.h.at||0)-(b.h.at||0));L.forEach((x,i)=>x.r=i&&L[i-1].v===x.v?L[i-1].r:i+1);return L}
function gap(L,k){const me=L.find(x=>x.p.me);if(!me)return '';if(me.r===1){const n=LOWER(k)?kind(k)==='time'?'מתחת ל־'+val(k,me.h.v):'ב־'+fmt(me.v-1)+' ניסיונות':'ב־'+fmt(me.v+1);return (L.filter(x=>x.r===1).length>1?'אתם במקום הראשון, יחד עם עוד אחד! ':'אתם במקום הראשון! ')+'השיא הבא שלכם: '+n}
 const up=L.filter(x=>x.r<me.r),to=me.r>3?up.filter(x=>x.r<=3).pop():up[up.length-1],d=Math.abs(me.v-to.v)+1,where=me.r>3?'ואתם בשלישייה!':'ואתם במקום '+PL[to.r]+'!';return kind(k)==='time'?'עוד '+(d/100).toFixed(2)+' שניות פחות '+where:kind(k)==='turns'?'עוד '+(d===1?'ניסיון אחד':d+' ניסיונות')+' פחות '+where:'עוד '+fmt(d)+' נקודות '+where}
const css2=document.createElement('style');css2.textContent=`#race .pod{display:grid;grid-template-columns:1fr 1.18fr 1fr;align-items:end;gap:7px;margin:12px 0 9px}#race .pod>div{min-width:0;position:relative;padding:8px 4px 9px;border-radius:18px 18px 12px 12px;background:linear-gradient(#24566a,#123040);border:2px solid #9fb6c4;text-align:center}#race .pod .n1{padding-top:14px;padding-bottom:20px;border-color:#ffd35a;background:linear-gradient(#7a5a1c,#2a3a3c)}#race .pod .n3{border-color:#d99a63}#race .pod .no_{opacity:.45;border-style:dashed}#race .pod .pf{margin:0 auto 4px;width:52px;height:52px}#race .pod .n1 .pf{width:68px;height:68px;border:3px solid #ffd35a}#race .pod b{display:block;font:bold 15px/1.2 Arial;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#race .pod strong{display:block;margin-top:2px;font:bold 17px Arial;color:#ffe6a6;direction:rtl}#race .pod em{position:absolute;top:-13px;left:50%;transform:translateX(-50%);min-width:26px;height:26px;border-radius:13px;display:grid;place-items:center;font:bold 15px Arial;background:#d6dee8;color:#10283a}#race .pod .n1 em{background:#ffd35a}#race .pod .n3 em{background:#e0a06a}#race .pod svg{display:block;width:38px;height:24px;margin:0 auto 1px}#race .pod .me_{box-shadow:0 0 0 2px #5fe6d6}#race .rw.me_{box-shadow:0 0 0 2px #5fe6d6}
#race .mybar{position:sticky;bottom:78px;z-index:2;margin:10px 0 0;padding:10px 12px;border-radius:18px;border:2px solid #5fe6d6;background:#0f3b47f7;text-align:right;color:#fff;font:15px/1.4 Arial}#race .mybar b{font:bold 18px Arial;color:#fff}#race .mybar strong{float:left;font:bold 19px Arial;color:#ffe6a6}#race .mybar div{color:#aef3e8;font-weight:bold}#race .mybar i{font-style:normal;color:#ffd66e;font-weight:bold;display:block}#race .seg.sm{margin:6px 0}#race .seg.sm button{min-height:40px;font-size:14px;padding:0 4px}#race .upd{font:13px Arial;color:#a9cfca;margin:2px 0 0}
#race .card.scores{padding-top:12px}
#race .scores .cup{height:65px;margin:0 auto 3px}
#race .scores .seg{background:none;border-radius:0;border-bottom:1px solid #ffffff30;gap:0;margin:3px 0 10px;padding:0}
#race .scores .seg button{border-radius:0;box-shadow:none;color:#b5c4e3}
#race .scores .seg .on{color:var(--gold);background:none;box-shadow:inset 0 -3px var(--gold)}
#race .scores .games{gap:5px}
#race .scores .games button{background:none;box-shadow:none;color:#cfdbf7;padding:4px 1px;border:1px solid transparent;border-radius:15px;flex-direction:column;gap:2px;font-size:13px}
#race .scores .games button.on{background:#355082;color:#fff;border-color:#88b5da}
#race .scores .pod{margin:10px 0 12px;gap:0;padding-top:5px;background:radial-gradient(ellipse at bottom,#65499499,transparent 74%)}
#race .scores .pod>div{padding:0 0 13px;border:0;background:none;box-shadow:none;isolation:isolate;--rim:#c2daf0;--block:#465e8d}
#race .scores .pod .n1{padding-bottom:30px;--rim:#ffda76;--block:#a05928}
#race .scores .pod .n3{--rim:#ffa97c;--block:#814258}
#race .scores .pod>div:before{content:'';position:absolute;inset:auto 0 0;height:66px;border-radius:12px 12px 4px 4px;box-shadow:inset 0 4px var(--rim),inset 0 8px #ffffff38,0 4px #0003;background:linear-gradient(var(--block),#152345);z-index:-1}
#race .scores .pod .n1:before{height:83px}
#race .scores .pod .pf{width:clamp(48px,15vw,64px);height:auto;aspect-ratio:1;margin:0 auto 9px;border:3px solid var(--rim);box-shadow:0 4px 0 #0d1a39,0 0 20px #6697df66}
#race .scores .pod .n1 .pf{width:clamp(58px,18vw,80px);box-shadow:0 4px #8c451e,0 0 22px #ffb73399}
#race .scores .pod em{background:var(--rim);top:auto;bottom:58px;left:27%;min-width:23px;height:23px;box-shadow:0 2px #101837}
#race .scores .pod .n1 em{bottom:75px}
#race .scores .pod svg{margin-bottom:-4px;transform:rotate(-9deg)}
#race .scores .pod b{padding-inline:4px;font-size:14px}
#race .scores .pod strong{font:900 clamp(13px,4vw,17px)/20px system-ui;overflow-wrap:anywhere;color:var(--rim)}
#race .scores .pod .me_ b{color:#95fff5}
#race .scores .pod .me_:after{content:'אני';position:absolute;right:5%;bottom:60px;background:#94f6e9;color:#092747;font:bold 12px Arial;border-radius:10px;padding:2px 5px}
#race .scores .pod .n1.me_:after{bottom:77px}
#race .scores .rw{background:none;border-radius:0;border-bottom:1px solid #ffffff20}
#race .scores .rw.me_{box-shadow:none;background:#255372}
#race .scores .rw div{overflow-wrap:anywhere}
#race .scores .mybar{position:static;background:linear-gradient(90deg,#1d4964,#153555);border:0;border-right:4px solid #70e6db;border-radius:6px;padding:8px 10px}
#race .scores .upd{font-size:12px;margin-top:6px}
#race .scores .row{margin-top:9px}

#race .scores .pod .no_{opacity:.6}
#race .scores .pod .no_ b{color:#d6e6ff}
#race .scores .pod .no_ .pf{border-color:#94aed0;box-shadow:none}
#race .scores .vacant{margin:14px auto;padding:12px 0;background:radial-gradient(ellipse,#2b4671,transparent 75%);color:#cdf1ff;font:15px/1.5 system-ui}
#race .scores .vacant b{display:block;font:900 19px system-ui;color:#ffe3a2}
#race .scores .vacant .oi{width:56px;height:56px;filter:drop-shadow(0 3px 3px #0b1234)}
#race .scores .pod strong{white-space:nowrap;font-size:clamp(12px,3.8vw,17px)}
#race .scores .pod strong.long{font-size:clamp(11px,3.1vw,14px)}
#race .scores .pod .n1.no_:before{background:linear-gradient(#516886,#152345)}
#race .scores .pod .no_:before{box-shadow:inset 0 3px #9ab0c4}
#race .scores .rw strong{max-width:46%;overflow-wrap:anywhere}
@media(max-width:360px){#race .scores .games button{font-size:12px}#race .scores .pod .pf{width:45px}}
`;document.head.appendChild(css2);
const CROWN='<svg viewBox="0 0 38 24" aria-hidden="true"><path d="M3 21 1 5l9 7 9-11 9 11 9-7-2 16z" fill="#ffd35a" stroke="#8a5a14" stroke-width="1.5" stroke-linejoin="round"/></svg>';
let KEEP=null;const RK=()=>'kipiloo.rank.'+(window.KPLAYER||''),ranks_=()=>{try{return JSON.parse(localStorage.getItem(RK())||'{}')}catch(e){return {}}};
/* o: {box, save, sfx, fromCity, game (market|lanes|memory), way, go(), exit(), goText} */
function page(o){const net=!!window.KCLOUD;let fam=net,all=false,F=net&&KEEP&&KEEP.F||null,off=false,busy=false,dead=false,g=GAMES.find(k=>k.id===o.game)||GAMES[0],mw=(o.way||'').split(':'),solo=mw[1]==='solo',size=+mw[2]||12,rose='';
 const key=()=>g.id==='memory'?'mem:'+(solo?'solo':'pet')+':'+size:g.id;
 const family=()=>{const k=key();if(!F)return '<div class="none_">'+(off?'השיא שלכם שמור במכשיר.<br>נעדכן את המקום כשתחזרו לרשת.':'טוענים…')+'</div>';const L=places(F,k),me=L.find(x=>x.p.me),row_=x=>'<div class="rw p'+x.r+(x.p.me?' me_':'')+'"><b>'+x.r+'</b>'+face(HAVE[x.h.pet]?x.h.pet:'')+'<div>'+safe(x.p.name)+(x.p.me?' (אני)':'')+'<small>'+sub(k,x.h)+'</small></div><strong style="direction:rtl">'+val(k,x.h.v)+'</strong></div>';
  if(!L.length&&!off&&!busy)return '<div class="vacant">'+ico(g.icon)+'<b>מי יעלה ראשון לדוכן?</b>סיימו משחק כדי לקבוע את השיא הראשון</div>';
  const pod=[1,0,2].map(i=>{const x=L[i];return x?'<div class="n'+Math.min(3,x.r)+(x.p.me?' me_':'')+'"><em>'+x.r+'</em>'+(x.r===1?CROWN:'')+face(HAVE[x.h.pet]?x.h.pet:'')+'<b title="'+safe(x.p.name)+'">'+safe(x.p.name)+'</b><strong class="'+(val(k,x.h.v).length>9?'long':'')+'">'+val(k,x.h.v)+'</strong></div>':'<div class="n'+(i+1)+' no_"><em>'+(i+1)+'</em>'+face('')+'<b>פנוי</b><strong>—</strong></div>'}).join('');
  if(me&&!busy){const R=ranks_(),was=R[k];if(was&&was>me.r)rose='עליתם ממקום '+was+' ל־'+me.r+'!';if(was!==me.r){R[k]=me.r;try{localStorage.setItem(RK(),JSON.stringify(R))}catch(e){}}}
  return '<div class="pod">'+pod+'</div>'+(L.length>3?'<div class="rows">'+L.slice(3,10).map(row_).join('')+'</div>':'')+'<div class="mybar">'+(me?'<strong>'+val(k,me.h.v)+'</strong><b>מקום '+me.r+' מתוך '+L.length+'</b>'+(rose?'<i>'+rose+'</i>':'')+'<div>'+gap(L,k)+'</div>':'<b>עוד לא בלוח</b><div>סיימו סיבוב כדי להיכנס ללוח!</div>')+'</div><div class="upd">'+(off?'אין חיבור. השיא שלכם שמור במכשיר ויעודכן כשתחזרו לרשת':busy?'מעדכנים…':KEEP?'עודכן ב־'+new Date(KEEP.at).toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit'}):'')+'</div>'};
 const mineL=S=>{const L=WAYS.flatMap(w=>w.id==='memory'?['solo','pet'].flatMap(x=>SZ.map(([n,t])=>({k:'mem:'+x+':'+n,icon:w.icon,t:w.name+' · '+(x==='solo'?'לבד':'מול החיה')+' · '+t}))):[{k:w.id,icon:w.icon,t:w.name}]).filter(x=>(S.hi||{})[x.k]);return L.length?'<div class="rows">'+L.map(x=>{const h=S.hi[x.k];return '<div class="rw p1"><b>★</b>'+face(HAVE[h.pet]?h.pet:'')+'<div>'+x.t+'<small>'+sub(x.k,h)+'</small></div><strong style="direction:rtl">'+val(x.k,h.v)+'</strong></div>'}).join('')+'</div>':'<div class="none_">עוד אין שיאים. צאו לסיבוב ראשון!</div>'};
 const draw=()=>{if(dead)return;const more_=!window.KMODES||KMODES();if(!more_)solo=false;const S=o.save,top=o.box.scrollTop;rose='';
  o.box.innerHTML='<div class="card scores">'+CUP+'<h2>לוח השיאים</h2><div class="seg">'+(net?'<button data-fam class="'+(fam?'on':'')+'" aria-pressed="'+fam+'">כולם</button>':'<button data-all="" class="'+(all?'':'on')+'" aria-pressed="'+!all+'">לפי משחק</button>')+'<button data-all="1" class="'+(all?'on':'')+'" aria-pressed="'+all+'">השיאים שלי</button></div>'+
  (all?mineL(S):'<div class="games">'+GAMES.filter(k=>!k.old||!net&&DATA.best(S,k)).map(k=>'<button data-g="'+k.id+'" class="'+(k===g?'on':'')+'">'+ico(k.icon)+k.name+'</button>').join('')+'</div>'+(fam?(g.id==='memory'?(more_?'<div class="seg sm">'+[[1,'לבד'],[0,'מול החיה']].map(([v,t])=>'<button data-w="'+v+'" class="'+(!!v===solo?'on':'')+'">'+t+'</button>').join('')+'</div>':'')+'<div class="seg sm">'+SZ.map(([n,t])=>'<button data-s="'+n+'" class="'+(n===size?'on':'')+'">'+t+'</button>').join('')+'</div>':'')+family():'<div class="sec"><span>'+(g.id==='memory'?'המשחקים הטובים שלי':'הריצות הטובות שלי')+'</span><small>'+DATA.where+'</small></div>'+list(S,g,5)))+
  '<div class="row"><button class="back panel">'+(o.fromCity?'חזרה לעיר':'חזרה')+'</button><button class="go">'+(fam&&api.play?((S.hi||{})[key()]?'לנסות שוב':'לשחק'):o.goText||(o.fromCity?'לדרך השוק':'לבחירת חיה'))+'</button></div></div>';
  o.box.scrollTop=top;const on=(s,f)=>o.box.querySelectorAll(s).forEach(b=>b.onclick=()=>{o.sfx('tap');f(b);draw()});
  on('[data-all]',b=>{all=!!b.dataset.all;fam=net&&!all});on('[data-fam]',()=>{fam=true;all=false;load()});on('[data-g]',b=>g=GAMES.find(k=>k.id===b.dataset.g));on('[data-w]',b=>solo=b.dataset.w==='1');on('[data-s]',b=>size=+b.dataset.s);
  o.box.querySelector('.back').onclick=()=>{dead=true;o.exit()};o.box.querySelector('.go').onclick=()=>{dead=true;if(fam&&api.play)api.play(key());else o.go()}};
 /* what was seen last is shown at once; then the save goes up, and the board comes after it. When the window is closed nothing more is asked or drawn */
 function load(){if(busy)return;busy=true;KCLOUD.push().then(()=>KCLOUD.board()).then(x=>{KEEP={F:Array.isArray(x)?x:[],at:Date.now()};F=KEEP.F;off=KCLOUD.state==='net'},()=>{off=true}).then(()=>{busy=false;if(!dead&&o.box.querySelector('.scores'))draw()})}
 if(net)load();draw()}

/* ---------- the board in the plaza ---------- [x,z,turn] of the 'board' prop in world-city.js */
const AT=KCOURT.BOARD,SIZE=0.95;/* in the games court (court.js) */
function stand(K){const {T,scene,renderer}=K,g=new T.Group;g.position.set(AT[0],0,AT[1]);g.rotation.y=AT[2];g.scale.setScalar(SIZE);scene.add(g);
 /* gold needs something to mirror: a small painted sky with a warm horizon and lamps */
 const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
 const env=(()=>{const sc=new T.Scene,m=cv(256,128,x=>{const b=x.createLinearGradient(0,0,0,128);b.addColorStop(0,'#fffdf2');b.addColorStop(.4,'#cfe2ee');b.addColorStop(.5,'#fff1cf');b.addColorStop(.58,'#a86f35');b.addColorStop(1,'#4a3218');x.fillStyle=b;x.fillRect(0,0,256,128);x.fillStyle='#fff';for(const [a,c,w,h] of [[20,12,30,34],[112,20,16,38],[190,8,38,26]])x.fillRect(a,c,w,h)});sc.add(new T.Mesh(new T.SphereGeometry(10,24,12),new T.MeshBasicMaterial({map:m,side:T.BackSide})));const pm=new T.PMREMGenerator(renderer),t=pm.fromScene(sc,.03).texture;pm.dispose();return t})();
 const std=o=>new T.MeshStandardMaterial(o),gold=std({color:'#f2ae2c',metalness:.82,roughness:.24,envMap:env,envMapIntensity:1.25}),navy=std({color:'#14375a',metalness:.2,roughness:.35,envMap:env,envMapIntensity:.6}),teal=std({color:'#1c7d77',roughness:.6}),gem=std({color:'#3fe8d6',emissive:'#1fa79b',emissiveIntensity:.5,roughness:.15,envMap:env,envMapIntensity:.9});
 const add=(geo,m,x,y,z,to=g)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);to.add(o);return o},W=1.62,H=.886,Y=1.3,Z=.26;
 /* the panel: a big paw and the games beside it. No small words: those are in the window */
 const im=(u,f)=>{const i=new Image;i.onload=()=>f(i);i.src=u},c=document.createElement('canvas');c.width=1024;c.height=560;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;{const x=c.getContext('2d'),b=x.createRadialGradient(512,280,40,512,280,560);b.addColorStop(0,'#24687a');b.addColorStop(1,'#0e2a3c');x.fillStyle=b;x.fillRect(0,0,1024,560);
  const disc=(X,Y_,r)=>{x.fillStyle='#0b2233';x.beginPath();x.arc(X,Y_,r,0,7);x.fill();x.lineWidth=r*.1;x.strokeStyle='#e6b04a';x.stroke()};disc(512,280,216);x.fillStyle='#ffd873';const e=(a,b,rx,ry,r)=>{x.beginPath();x.ellipse(512+a,280+b,rx,ry,r,0,7);x.fill()};e(-104,-18,35,48,-.45);e(-42,-92,38,54,-.12);e(42,-92,38,54,.12);e(104,-18,35,48,.45);x.beginPath();x.moveTo(512,262);x.bezierCurveTo(584,262,634,342,620,386);x.bezierCurveTo(602,434,554,404,512,404);x.bezierCurveTo(470,404,422,434,404,386);x.bezierCurveTo(390,342,440,262,512,262);x.fill();
  GAMES.filter(q=>!q.old).forEach((q,i)=>{const X=[150,874][i];if(X==null)return;disc(X,280,112);im(ART+'ic_'+q.icon+'.webp',p=>{x.drawImage(p,X-78,280-78,156,156);t.needsUpdate=true})})}
 add(new T.PlaneGeometry(W,H),std({map:t,roughness:.7,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.18}),0,Y,Z+.032);add(new T.BoxGeometry(W+.12,H+.12,.05),teal,0,Y,Z);for(const s of [-1,1]){add(new T.BoxGeometry(.04,H+.13,.08),gold,s*(W/2+.045),Y,Z);add(new T.BoxGeometry(W+.13,.04,.08),gold,0,Y+s*(H/2+.045),Z);for(const k of [-1,1])add(new T.OctahedronGeometry(.055),gem,s*(W/2+.045),Y+k*(H/2+.045),Z+.05)}
 /* the cup, after trophy.webp: dark blue eight-sided foot, gold bands, thick handles, a rolled lip, and a paw with a stone on both sides */
 const cup=new T.Group;cup.position.set(0,2.5,.05);cup.scale.setScalar(1.3);g.add(cup);const L=(p,m,n=32)=>{const o=new T.Mesh(new T.LatheGeometry(p.map(q=>new T.Vector2(q[0],q[1])),n),m);o.castShadow=true;cup.add(o);return o},oct=(r0,r1,h,y,m)=>{const o=add(new T.CylinderGeometry(r1,r0,h,8),m,0,y,0,cup);o.rotation.y=Math.PI/8;o.castShadow=true};
 oct(.27,.265,.03,.015,gold);oct(.26,.225,.13,.095,navy);oct(.232,.232,.022,.17,gold);oct(.215,.195,.045,.203,navy);L([[0,.225],[.15,.225],[.158,.24],[.15,.258],[.1,.275],[.06,.32],[.05,.36],[.075,.385],[.082,.4],[.07,.415],[.09,.44],[.17,.49],[.235,.57],[.265,.68],[.272,.77],[.29,.785],[.297,.8],[.288,.815],[.265,.815],[.25,.79],[.243,.69],[.215,.59],[.14,.51],[0,.49]],gold);
 for(const s of [-1,1]){const p=new T.CatmullRomCurve3([[.25,.75],[.33,.8],[.42,.77],[.435,.68],[.37,.6],[.3,.55],[.235,.545]].map(q=>new T.Vector3(q[0]*s,q[1],0))),h=add(new T.TubeGeometry(p,26,.032,9),gold,0,0,0,cup);h.castShadow=true;add(new T.SphereGeometry(.045,10,8),gold,s*.255,.75,0,cup);add(new T.SphereGeometry(.045,10,8),gold,s*.225,.545,0,cup)}
 for(const f of [0,Math.PI]){const w=new T.Group;w.rotation.y=f;cup.add(w);for(const [a,b,r] of [[-.075,.7,.028],[-.028,.735,.031],[.028,.735,.031],[.075,.7,.028]]){const o=add(new T.SphereGeometry(r,10,8),gold,a,b,.262,w);o.scale.set(.85,1.15,.55)}const j=add(new T.IcosahedronGeometry(.058,0),gem,0,.648,.25,w);j.scale.set(1.15,.92,.6)}
 /* soft shadow where the foot stands on the roof */{const q=add(new T.PlaneGeometry(.95,.7),new T.MeshBasicMaterial({map:cv(64,64,x=>{const b=x.createRadialGradient(32,32,4,32,32,32);b.addColorStop(0,'#000');b.addColorStop(1,'#0000');x.fillStyle=b;x.fillRect(0,0,64,64)}),transparent:true,opacity:.5,depthWrite:false}),0,2.515,.05);q.rotation.x=-HP}
 /* one gold name above it, always turned to the eye; hidden from far away, while a window is open and when a building is in between */
 const name=(t,w=640)=>new T.Sprite(new T.SpriteMaterial({map:cv(w,150,x=>{x.font='bold 96px Arial';x.textAlign='center';x.direction='rtl';x.lineJoin='round';x.shadowColor='#000a';x.shadowBlur=14;x.shadowOffsetY=5;x.lineWidth=20;x.strokeStyle='#0e2b40';x.strokeText(t,w/2,106);x.shadowColor='#0000';const b=x.createLinearGradient(0,30,0,116);b.addColorStop(0,'#fff0b8');b.addColorStop(.55,'#ffdc90');b.addColorStop(1,'#eda93a');x.fillStyle=b;x.fillText(t,w/2,106)}),transparent:true,depthTest:true,depthWrite:false,fog:false,toneMapped:false})),lab=name('לוח השיאים');lab.scale.set(1.92,.45,1);lab.position.set(0,3.93,.1);lab.renderOrder=6;g.add(lab);
 const inv=new T.Matrix4,box=new T.Box3(new T.Vector3(-1.25,.35,-.35),new T.Vector3(1.25,3.7,.6)),ry=new T.Ray,hit=new T.Vector3;
 return {x:AT[0],z:AT[1],kit:{gold,navy,teal,gem,std,cv,name},lab,cup,/* a finger anywhere on the board, its frame, roof or cup */touched(r){g.updateMatrixWorld();inv.copy(g.matrixWorld).invert();return !!ry.copy(r).applyMatrix4(inv).intersectBox(box,hit)},
  step(dt,p,busy){cup.rotation.y+=dt*.45;const d=Math.hypot(p.x-AT[0],p.z-AT[1]),want=!busy&&d<17?1:0,m=lab.material;m.opacity+=(want-m.opacity)*(1-Math.exp(-dt*6));lab.visible=m.opacity>.02}}}
const HP=Math.PI/2;
const api={hi,LOWER,places,gap,val,/* set by world-city.js: opens the game of one way to play */play:null,show:null,GAMES,DATA,page,list,face,ico,fmt,stand,AT,SIZE};return api;
})();
