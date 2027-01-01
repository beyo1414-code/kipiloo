/* The forest race with friends (Ben, 1.1.2027). Every phone runs the whole race by the same rules (lanes-core.js) from the same seed and the same moment; only the touches travel.
   A touch has the number of the small step (1/120 s) in which it counts. One that comes late takes the race back to that step and runs it again, in a blink, so all the phones end with the same table. Nobody waits for anybody, and who leaves simply runs on.
   KRACE.make(view of the room, KLCORE) -> {W, clock(), run(), press(code, arg), sure(), ...}. The line is KNET "race-CODE": k {s seat, r round, T my step, c how many touches, l the last ones} · n {s, have} "tell me what I miss" · g {of, from, l}. */
window.KRACE=(()=>{
'use strict';
const SNAP=30,LATE=4,KEEP={i:1,me:1,name:1,stat:1,human:1};
/* ---------- a picture of the race that one can go back to ---------- racers and ramps are named by number, everything else is copied */
function save(W){const S=W.seats,enc=v=>{if(v===null||typeof v!=='object')return v;let i=S.indexOf(v);if(i>=0)return {_r:i};i=W.track.pads.indexOf(v);if(i>=0)return {_p:i};if(Array.isArray(v))return v.map(enc);const o={};for(const k in v)o[k]=enc(v[k]);return o};
 return {t:W.t,rnd:W.rnd.get(),R:S.map(r=>{const o={};for(const k in r)if(!KEEP[k])o[k]=enc(r[k]);return o}),webs:W.webs.map(enc),shots:W.shots.map(enc),bolts:W.bolts.map(enc),nuts:W.nuts.map(enc),storms:W.storms.map(enc),rows:W.rows.map(w=>({gone:w.gone.slice(),who:w.who?w.who.map(enc):null}))}}
function load(W,s){const S=W.seats,dec=v=>{if(v===null||typeof v!=='object')return v;if('_r'in v)return S[v._r];if('_p'in v)return W.track.pads[v._p];if(Array.isArray(v))return v.map(dec);const o={};for(const k in v)o[k]=dec(v[k]);return o};
 W.t=s.t;W.rnd.set(s.rnd);S.forEach((r,i)=>{for(const k in r)if(!KEEP[k]&&!(k in s.R[i]))delete r[k];for(const k in s.R[i])r[k]=dec(s.R[i][k])});W.webs.length=0;W.webs.push(...s.webs.map(dec));W.shots.length=0;W.shots.push(...s.shots.map(dec));W.bolts=s.bolts.map(dec);W.nuts=s.nuts.map(dec);s.storms.forEach((q,i)=>Object.assign(W.storms[i],q));s.rows.forEach((q,i)=>{W.rows[i].gone=q.gone.slice();if(q.who)W.rows[i].who=q.who.map(dec);else delete W.rows[i].who})}
/* ---------- the touches ---------- 0 left · 1 right · 2 jump · 3 duck · 4 power (arg: at whom, or -1) · 5 the start (arg: how long before the word go, in ms) */
function play(W,F,r,k,a){if(r.done)return;if(k===0)W.steer(r,-1);else if(k===1)W.steer(r,1);else if(k===2){if(W.t<F.LAUNCH.late&&!r.launched)W.launch(r,W.t);else W.jump(r)}else if(k===3)W.duck(r);else if(k===4)W.use(r,a>=0?W.seats[a]:undefined);else if(k===5)W.launch(r,-a/1000)}
/* the race itself, without any net: for the game and for the tests */
function core(F,seed,names,me){const n=names.length,W=F.race(seed,{human:names}),S=W.seats=W.R.slice(),log=names.map(()=>[]),at=new Map;let N=0,snaps=[],dirty=Infinity;const shown=new Map;
 W.R=[S[me],...S.filter((r,i)=>i!==me)];W.R.forEach((r,k)=>{r.i=k;r.me=k===0;r.human=S.indexOf(r)<n});
 const put=(s,i,e)=>{log[s][i]=e;const L=at.get(e[0])||[];L.push([s,i,e[1],e[2]]);L.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);at.set(e[0],L);if(e[0]<N)dirty=Math.min(dirty,e[0])};
 /* what is heard and seen only once: a second run over the same steps is silent, unless something new happened in it */
 const one=old=>{if(N%SNAP===0&&(!snaps.length||snaps[snaps.length-1].n<N))snaps.push({n:N,s:save(W)});for(const q of at.get(N)||[])play(W,F,S[q[0]],q[2],q[3]);const a=W.events.length?W.events.splice(0):[];W.one();a.push(...W.events.splice(0));for(const e of a){const k=e.type+(e.r?S.indexOf(e.r):'')+(e.kind||''),b=shown.get(k);if(N<old&&(b!==undefined&&Math.abs(b-N)<36||old-N>70))continue;shown.set(k,N);out.push(e)}N++};
 let out=[];const back=[];function run(to){back.length=0;if(dirty<N){const old=N,was=S.map(r=>[r.x,r.y,r.z]);let k=snaps.length-1;while(k>0&&snaps[k].n>dirty)k--;load(W,snaps[k].s);N=snaps[k].n;snaps.length=k+1;dirty=Infinity;W.events.length=0;while(N<old)one(old);S.forEach((r,i)=>{if(i!==me)back.push([r.i,was[i][0]-r.x,was[i][1]-r.y,was[i][2]-r.z])})}dirty=Infinity;while(N<to)one(0);W.events.push(...out);out=[];if(W.events.length>160)W.events.splice(0,W.events.length-160);return back}
 return {W,log,put,run,get n(){return N}}}
function make(v,F){const me=v.me,n=v.p.length,C=core(F,v.seed,v.p.map(p=>p.name),me),{W,log}=C,round=v.round,far=v.p.map(()=>0),heard=v.p.map(()=>performance.now()),out=v.p.map(p=>!!p.out),zero=(v.at||performance.now())-v.ago*1000;let asked=0,line=null,gone=false;
 const msg=()=>({s:me,r:round,T:C.n,c:log[me].length,l:log[me].slice(-8)}),tell=()=>line&&line.send('k',msg()),miss=s=>{let i=0;while(log[s][i])i++;return i};
 function merge(s,from,L){let bad=false;L.forEach((e,j)=>{const i=from+j;if(!Array.isArray(e)||!(e[0]>=0)||!(e[1]>=0&&e[1]<=5)||log[s][i])return;C.put(s,i,[e[0]|0,e[1]|0,+e[2]||0])});return bad}
 function need(){const t=performance.now();if(t-asked<350)return;asked=t;line.send('n',{s:me,r:round,have:log.map((l,s)=>miss(s))})}
 const say=(e,m)=>{if(gone||m.r!==round)return;const s=m.s;if(!Number.isInteger(s)||s<0||s>=n)return;
  if(e==='k'&&s!==me){heard[s]=performance.now();if(!Array.isArray(m.l)||!(m.c>=0))return;merge(s,m.c-m.l.length,m.l);if(miss(s)>=m.c)far[s]=Math.max(far[s],+m.T||0);else need()}
  else if(e==='n'&&s!==me&&Array.isArray(m.have)){/* each tells his own; what the asker himself once did (his page was loaded again) comes from the first of the others */for(const q of [me,...(v.p.findIndex((p,i)=>i!==s&&!out[i])===me?[s]:[])]){const from=m.have[q]|0;for(let i=from;i<miss(q);i+=40)line.send('g',{s:me,r:round,of:q,from:i,l:log[q].slice(i,i+40)})}tell()}
  else if(e==='g'&&Number.isInteger(m.of)&&m.of>=0&&m.of<n&&Array.isArray(m.l))merge(m.of,m.from|0,m.l)};
 line=window.KNET?KNET.join('race-'+v.code,{join(){if(v.ago>1)need();tell()},say}):null;const beat=setInterval(()=>{if(gone)return;tell();/* the picture stands still in the background; the race does not */if(document.hidden)X.run()},650);
 const bots=['wolf2','dragon','panda','dragon2'].filter(b=>!v.p.some(p=>p.pet===b)).concat(['dragon2','dragon','panda','wolf2']);
 const seatOf=k=>W.seats.indexOf(W.R[k]),X={W,key:v.code+':'+round,code:v.code,clock:()=>(performance.now()-zero)/1000,run:()=>C.run(Math.max(0,Math.floor(X.clock()/F.H))),
  press(k,a=0){const e=[k===5&&X.clock()<0?0:Math.max(0,C.n)+(C.n?LATE:0),k,a],L=log[me];if(L.length&&L[L.length-1][0]>e[0])e[0]=L[L.length-1][0];C.put(me,L.length,e);tell()},
  /* is everything known that can still change my place? */sure(){const r=W.R[0];if(!r.done)return false;const T=r.done/F.H+2,t=performance.now();return v.p.every((p,s)=>s===me||out[s]||far[s]>=T||t-heard[s]>6000)},
  pet:k=>{const s=seatOf(k);return s<n?v.p[s].pet||'wolf2':bots[s-n]},hero:k=>{const s=seatOf(k);return s<n?v.p[s].hero||'kid3':''},gear:k=>{const s=seatOf(k);return s<n?String(v.p[s].g||'').split(',').filter(Boolean):[]},seat:seatOf,
  got(q){q.p.forEach((p,s)=>{if(s<n&&p.out)out[s]=true})},end(){gone=true;clearInterval(beat);if(line)line.leave()}};return X}
return {make,core,save,load}})();

/* an invitation from the street to the race: crowd.js asks for the button, and brings what arrives */
window.KPARTY=(()=>{
'use strict';
let L=null,A=null;const send=(p,code)=>KCROWD.send('inv',{to:p.i,c:code});
return {ready(a,lanes){A=a;L=lanes},button:()=>'<button class="b" data-race style="color:#3b2208;background:linear-gradient(#ffe6a6,#f3b34c);border:2px solid #fff3cf">להזמין למרוץ היער</button>',
 wire(e,p,shut){const b=e.querySelector('[data-race]');if(!b)return;
 b.onclick=()=>{
  A.SFX('tap');
  const d=document.createElement('div');
  d.innerHTML='<p></p><button class="b" data-send style="background:#ffda83;color:#362214">לפתוח ולהזמין</button><button class="b panel" data-cancel>ביטול</button>';
  d.querySelector('p').textContent='לפתוח חדר במרוץ היער ולשלוח הזמנה ל'+p.n+'?';
  b.replaceWith(d);
  d.querySelector('[data-cancel]').onclick=()=>{A.SFX('tap');d.replaceWith(b);b.focus()};
  d.querySelector('[data-send]').onclick=ev=>{ev.currentTarget.disabled=true;A.SFX('tap');shut();L.party(null,()=>send(p,KROOM.code))}
 }},
 say(e,m,p){if(e!=='inv'||m.to!==KCROWD.me||!/^[A-Z0-9]{6}$/.test(m.c))return;if(KROOM.on&&KROOM.code===m.c)return;A.SFX('win');if(A.away||A.locked||KROOM.on){KCROWD.note(p.n+' מזמין אתכם למרוץ היער. קוד: '+m.c);return}
  const esc=t=>t.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),w=KCROWD.win('<div class="big"><img src="assets/art/hero_'+p.h+'.webp" alt=""><img src="assets/art/pet_'+p.pet+'.webp" alt=""></div><h2>'+esc(p.n)+' מזמין אתכם</h2><p>מרוץ היער ביחד, כל אחד בטלפון שלו.</p><button class="b" data-yes style="color:#3b2208;background:linear-gradient(#ffe6a6,#f3b34c);border:2px solid #fff3cf">מצטרפים!</button>','inv');w.querySelector('[data-x]').textContent='לא עכשיו';w.querySelector('[data-yes]').onclick=()=>{A.SFX('tap');KCROWD.shut();L.party(m.c)}},
 /* in the waiting room: whoever is here now and not in the room yet */list(v){if(!window.KCROWD||!KCROWD.on||v.p.length>3)return '';const P=KCROWD.all.filter(p=>!v.p.some(q=>q.name===p.n));return P.length?'<p style="margin:10px 0 4px">מי עוד כאן? נגיעה שולחת הזמנה:</p><div class="rinv">'+P.slice(0,6).map(p=>'<button class="panel" data-inv="'+p.i.replace(/[^\w-]/g,'')+'">'+p.n.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';')+' +</button>').join('')+'</div>':''},
 hook(ui,v){ui.querySelectorAll('[data-inv]').forEach(b=>b.onclick=()=>{const p=KCROWD.get(b.dataset.inv);if(!p)return;A.SFX('tap');send(p,v.code);b.textContent='נשלח ✓';b.disabled=true})}}})();
