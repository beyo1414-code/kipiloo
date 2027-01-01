/* The friendship with the wolf, one place for its rules (docs/yard/next/first-bond.md on branch yard-plan, the first part only: until level 3).
   Used by the yard, by the market race and by the lane race, also when the yard was never opened. Nothing here draws, and nothing here saves: the caller writes the save once, together with its own result.
   save.yard: v, fr (points), seq, own, put, best, first, and bond = {pet, ball, pair (petting + ball, once), n (races that gave points, up to five), m (metres of short market runs), hi (0 = not met, 1 = waits for the next visit, 2 = was shown)}. */
window.KBOND=(()=>{
'use strict';
const LV=[0,15,45,90,150,230,340,480,660,900],GOAL=LV[2],RUN=10,RACES=5,METRES=100;
/* 1.1.2027 (Ben, 31.12): every animal has a friendship of its own: hearts, level, tricks, records. A race gives its hearts to the animal that ran. The texts are written for the wolf: say() puts the name of the animal in, and for the panda also "she" */
const NAME={wolf2:'זאב',dragon:'דרקון',panda:'פנדה'},SHE={'הוא':'היא','למד':'למדה','יושב':'יושבת','ירוץ':'תרוץ','נותן':'נותנת','מקבל':'מקבלת','מביא':'מביאה','תפס':'תפסה','לו':'לה','בו':'בה'};
const say=(t,id)=>{const n=NAME[id];if(!n||id==='wolf2')return t;t=t.replace(/זאב/g,n);return id==='panda'?t.replace(/[א-ת]+/g,w=>SHE[w]||w):t};
const level=f=>{let l=1;for(let i=1;i<LV.length;i++)if(f>=LV[i])l=i+1;return l};
/* save.yard: own and put (the things in the yard) belong to the player; by[animal] = {fr, seq, first, best, bond} belongs to one animal. data(S) is the yard of the animal that lives with him now: y.fr and the others read and write its own part, so the yard does not have to know. data(S,pet) is the same for another animal.
   An older yard had one friendship for all: it goes, once, to the animal that is with the player at that moment; every other animal starts at level 1 */
const PART=['fr','seq','first','best','bond'],now=S=>S.mate||'wolf2',fill=o=>{if(typeof o.fr!=='number')o.fr=0;o.seq=o.seq||['',0];o.first=o.first||{};o.best=o.best||{};if(!o.bond)o.bond={pet:0,ball:0,pair:0,n:0,m:0,hi:o.fr>=GOAL?2:0};return o};
const wrap=(y,at)=>{for(const k of PART)Object.defineProperty(y,k,{enumerable:false,configurable:true,get:()=>fill(y.by[at()]=y.by[at()]||{})[k],set:v=>{(y.by[at()]=y.by[at()]||{})[k]=v}});return y};
function data(S,pet){if(pet==='wolf')pet='wolf2';let y=S.yard;if(!y||typeof y!=='object')y=S.yard={};if(!y.by){y.by={};const o={};for(const k of PART)if(Object.getOwnPropertyDescriptor(y,k)&&y[k]!==undefined){o[k]=y[k]}for(const k of PART)delete y[k];if(typeof o.fr==='number')y.by[now(S)]=fill(o)}y.v=3;y.own=y.own||{};y.put=y.put||{};
 const d=Object.getOwnPropertyDescriptor(y,'fr');if(!d||!d.get||y.at_!==S){for(const k of PART)if(d&&!d.get)delete y[k];wrap(y,()=>now(S));Object.defineProperty(y,'at_',{enumerable:false,configurable:true,value:S})}
 if(!pet||pet===now(S))return y;const v={by:y.by,own:y.own,put:y.put};return wrap(v,()=>pet)}
const open=(S,p)=>data(S,p).fr<GOAL,left=(S,p)=>open(S,p)&&data(S,p).bond.n<RACES;
/* petting or a ball round was just paid for: the two together give five more, once, in any order and on any day */
function pair(S,kind){const y=data(S),b=y.bond;if(kind!=='pet'&&kind!=='ball'||!(kind in b))return 0;if(b.pair)return 0;b[kind]=1;if(!b.pet||!b.ball)return 0;b.pair=1;return 5}
/* how much the next race gives: 10 for each of the first three; the fourth and the fifth only fill what is missing */
const worth=(S,p)=>{if(!left(S,p))return 0;const y=data(S,p),n=y.bond.n;return n<3?RUN:Math.min(n===3?10:5,GOAL-y.fr)};
/* a race that ended by itself. game: 'market' (needs 100 m, short runs add up) or 'lanes' (the bell). Returns what to tell */
function race(S,r){const y=data(S,r.pet),b=y.bond;if(!left(S,r.pet))return {pts:0};if(r.game==='market'){b.m+=Math.max(0,Math.floor(r.d));if(b.m<METRES)return {pts:0,m:b.m};b.m=0}const p=worth(S,r.pet),l0=level(y.fr);b.n++;y.fr+=p;const l=level(y.fr);if(y.fr>=GOAL&&b.hi===0)b.hi=1;return {pts:p,up:l>l0?l:0,miss:Math.max(0,GOAL-y.fr)}}
/* the one thing to suggest now. Never an order: everything else stays open */
function offer(S){const y=data(S),b=y.bond;if(!open(S))return null;if(level(y.fr)>=2&&!y.first.sit)return {id:'sit',t:'הזאב למד לשבת! לנסות'};if(!b.pair){if(!b.pet)return {id:'pet',t:'לטפו את הזאב'};if(!b.ball)return {id:'ball',t:'עכשיו זרקו לו כדור'}}if(left(S))return {id:'race',t:'צאו למרוץ עם הזאב'};return b.last==='pet'?{id:'ball',t:'זרקו לו כדור'}:{id:'pet',t:'לטפו את הזאב'}}
const hearts='<svg class="bh" viewBox="0 0 32 32"><path d="M16 29C6 21 2 16 2 10.500a7 7 0 0 1 14-2 7 7 0 0 1 14 2C30 16 26 21 16 29z" fill="#50dccb" stroke="#e9bd62" stroke-width="2.200"/></svg>';
/* a line in the window before a race */
function before(S,pet){if(!left(S,pet))return '';return '<div class="bond">'+hearts+'<span>'+say('עם הזאב',pet)+' תקבלו <bdi>'+worth(S,pet)+'</bdi> לבבות</span></div>'}
/* a line in the results; ok=false: the save failed */
function after(r,ok,id){if(!r)return '';if(ok===false)return '<div class="bond bad">'+hearts+'<span>הלבבות לא נשמרו</span><button data-again>לנסות שוב</button></div>';if(r.m)return '<div class="bond">'+hearts+'<span>רצתם יחד <bdi>'+r.m+'</bdi> מתוך <bdi>'+METRES+'</bdi> מ׳</span></div>';if(!r.pts)return '';if(r.up>=3)return '<div class="bond up">'+hearts+'<span><b>דרגה 3!</b> '+say('הזאב למד לברך אתכם',id)+'</span><button data-yard>לחצר</button></div>';return '<div class="bond">'+hearts+'<span><bdi dir="ltr">+'+r.pts+'</bdi> לבבות'+(r.up?' · <b>דרגה '+r.up+'!</b>':'')+' · עוד <bdi>'+r.miss+'</bdi> לדרגה 3</span></div>'}
/* pays for a race, saves once, puts the line in its place; if the save fails everything is taken back and one more try is offered */
function finish(A,box,r,extra){const pay=()=>{const S=A.save,old=JSON.stringify(data(S)),o=race(S,r),ok=A.writeSave();if(!ok)S.yard=JSON.parse(old);const e=box&&box.querySelector('.bondbox');if(e){e.innerHTML=after(o,ok||!(o.pts||o.m)?undefined:false,r.pet);const a=e.querySelector('[data-again]'),y=e.querySelector('[data-yard]');if(a)a.onclick=()=>{a.onclick=null;A.SFX('tap');pay()};if(y)y.onclick=()=>{A.SFX('tap');api.go.yard()}}if(ok&&o.up)A.SFX('win');return o};return pay()}
const css=`.bond{display:flex;align-items:center;gap:9px;margin:9px 0;padding:8px 12px;border-radius:16px;background:#0a1c26cc;border:1.5px solid #50dccb66;color:#e9fffb;font:16px/1.35 Arial;text-align:right}.bond span{flex:1}.bond b{color:#ffe2a0}.bond .bh{width:28px;height:28px;flex:none}.bond button{height:44px;padding:0 15px;border-radius:15px;border:2px solid #ffe6a0;background:linear-gradient(#ffdf8c,#e9a93a);color:#3a2204;font:bold 15px Arial;flex:none}.bond.up{border-color:#ffd66e;background:#17606a}.bond.bad{border-color:#ff8d6b}`;
if(typeof document!=='undefined'&&document.head){const e=document.createElement('style');e.textContent=css;document.head.appendChild(e)}
const api={say,NAME,LV,GOAL,RACES,METRES,level,data,open,left,pair,worth,race,offer,before,after,finish,hearts,/* set by world-city.js */go:{yard(){},race(){}}};return api})();
