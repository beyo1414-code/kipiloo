/* "The pack's memory" (memory.js): the rules only. No screen, no clock, no save; the same seed gives the same board, so later a friend can get the same one.
   KMEMC.make({size,seed,players:[{kind:'me'|'pet'|'kid'}],faces}) -> W
   W.flip(i) -> 'up' (first card) | 'pair' | 'miss' | null (not allowed). After 'pair' and 'miss' the screen shows both cards for a moment and calls W.settle().
   W.think() -> the card the animal turns now. It only knows what was really seen; how much it remembers depends on the size of the board (REMEMBER). */
(function(root){
'use strict';
/* 31.12 (Ben: 12, 16 and 20 felt the same). Each step adds 12 cards, as in other memory games: 6, 12, 18 and 24 pairs */
const SIZES={s:{n:12,name:'קל'},m:{n:24,name:'רגיל'},l:{n:36,name:'קשה'},x:{n:48,name:'אלוף'}},
 /* keep: chance to notice a card that was turned; lose: chance to forget each one when a turn ends */
 REMEMBER={s:{keep:.36,lose:.38},m:{keep:.5,lose:.23},l:{keep:.62,lose:.145},x:{keep:.72,lose:.1}},
 /* silver (Ben, 31.12): by the time a level takes, so no level is worth more only because it is short. Measured with a simulated player of a fair memory: 1, 2, 2.7 and 3.3 minutes against the animal; .9, 2.1, 3.7 and 5.6 alone.
    win: against the animal; a loss pays half, a draw three quarters. solo: alone, and friends together on one phone */
 PAY={s:{win:45,solo:40},m:{win:100,solo:85},l:{win:155,solo:140},x:{win:220,solo:200}}/* 1.1.2027: a little more for all, Ben approved a moderate rise */,
 PAIR=100,STREAK=50,MAXSTREAK=3,SAVED=20;
function make(o){let sd=(o.seed>>>0)||1;const rnd=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296},mix=a=>{for(let i=a.length-1;i>0;i--){const k=rnd()*(i+1)|0;[a[i],a[k]]=[a[k],a[i]]}return a};
 const size=SIZES[o.size]?o.size:'m',n=SIZES[size].n,pairs=n/2,faces=mix(o.faces.slice()).slice(0,pairs);if(faces.length<pairs)throw new Error('not enough pictures');
 const cards=mix([...faces,...faces]).map(f=>({f,up:false,done:false,seen:0})),P=o.players.map(p=>({kind:p.kind,name:p.name||'',pairs:0,score:0,turns:0,streak:0,best:0})),R=REMEMBER[size],mem=new Map();
 const W={size,n,pairs,cards,P,turn:0,open:[],over:false,left:pairs,moves:0,mem,
  get who(){return P[W.turn]},
  flip(i){const c=cards[i];if(W.over||W.open.length>1||!c||c.up||c.done)return null;c.up=true;c.seen++;W.open.push(i);if(P.some(p=>p.kind==='pet')&&(W.who.kind==='pet'||rnd()<R.keep))mem.set(i,c.f);if(W.open.length<2)return 'up';W.moves++;W.who.turns++;return cards[W.open[0]].f===c.f?'pair':'miss'},
  /* what the two open cards give. {pair, by, points, streak, next, over} */
  settle(){if(W.open.length<2)return null;const [a,b]=W.open,p=W.who,by=W.turn,pair=cards[a].f===cards[b].f;W.open=[];let points=0;
   if(pair){cards[a].up=cards[b].up=false;cards[a].done=cards[b].done=true;cards[a].by=cards[b].by=by;mem.delete(a);mem.delete(b);p.pairs++;p.streak++;p.best=Math.max(p.best,p.streak);points=PAIR+STREAK*Math.min(MAXSTREAK,p.streak-1);p.score+=points;if(--W.left===0){W.over=true;/* alone: every turn that was saved counts too */if(P.length===1){const s=Math.max(0,pairs*2-W.moves);p.saved=s;p.score+=s*SAVED}}}
   else{cards[a].up=cards[b].up=false;p.streak=0;W.turn=(W.turn+1)%P.length}
   if(!pair)for(const k of [...mem.keys()])if(rnd()<R.lose)mem.delete(k);
   return {pair,by,a,b,points,streak:p.streak,next:W.turn,over:W.over}},
  think(){const free=cards.map((c,i)=>i).filter(i=>!cards[i].up&&!cards[i].done),known=i=>mem.has(i);
   if(!W.open.length){const at={};for(const i of free)if(known(i)){const f=mem.get(i);if(at[f]!==undefined)return at[f];at[f]=i}/* nothing sure: a new card */const nu=free.filter(i=>!known(i));return (nu.length?nu:free)[rnd()*(nu.length||free.length)|0]}
   const f=cards[W.open[0]].f,m=free.find(i=>known(i)&&mem.get(i)===f);if(m!==undefined)return m;const nu=free.filter(i=>!known(i));return (nu.length?nu:free)[rnd()*(nu.length||free.length)|0]},
  /* places from the best: equal pairs stand together, the points decide nothing between players (they show who had a streak) */
  ranks(){return P.map((p,i)=>i).sort((a,b)=>P[b].pairs-P[a].pairs||P[b].score-P[a].score)},
  get winner(){const m=Math.max(...P.map(p=>p.pairs)),w=P.map((p,i)=>i).filter(i=>P[i].pairs===m);return w.length===1?w[0]:-1}};
 return W}
/* what a finished game gives. Nothing before the last pair */
function pay(W){if(!W.over)return 0;const p=PAY[W.size];if(!W.P.some(q=>q.kind==='pet'))return p.solo;const w=W.winner;return Math.round(p.win*(w<0?.75:W.P[w].kind==='pet'?.5:1))}
root.KMEMC={PAY,pay,SIZES,REMEMBER,make};if(typeof module!=='undefined')module.exports=root.KMEMC})(typeof window!=='undefined'?window:globalThis);
