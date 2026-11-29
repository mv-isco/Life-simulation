'use strict';
/* =========================================================
   СОСТОЯНИЕ ИНТЕРФЕЙСА, ХРАНЕНИЕ, ОНЛАЙН
   ========================================================= */
const LS_KEY='am78-local-v2', HALL_KEY='am78-hall';
let LOCAL=lsGet(LS_KEY);
const UI={screen:'home', ctx:'local', setup:{mode:'M',count:3,iso:false}, create:null, createIdx:0, draft:null, passOk:null, chart:'nw', busy:false, specSeen:0, codeInput:'', newMode:'M', newIso:false};
const ON={status:'wait', db:null, user:null, uid:null, canWrite:false, list:[], listLoaded:false, listSlow:false, hall:[], code:null, game:undefined, players:{}, unsub:[], gLoaded:false, slow:false};
const REACTS=[['lol','😂'],['facepalm','🤦'],['clap','👏'],['wow','😮']];

function saveLocal(){ lsSet(LS_KEY,LOCAL); }
function setLang(l){ LANG=l; lsSet('am78-lang',l); render(); }
function newChar(i){ return {name:'', city:CITY_KEYS[i%CITY_KEYS.length], tal:{int:2,cha:2,body:2,cre:2,grit:2,luck:2}, bal:{car:3,fam:2,hea:2,soc:2,hob:1}}; }
function toast(msg){ const t=document.getElementById('toast'); t.textContent=msg; t.hidden=false; clearTimeout(toast._t); toast._t=setTimeout(()=>{ t.hidden=true; },3800); }
function writeErr(e){ const c=e&&e.code; if(c==='invalid_argument') return T('Не удалось сохранить: похоже, у тебя нет прав на запись. Попроси владельца дать доступ «Редактор».','Could not save: you do not seem to have write access. Ask the owner for Editor access.'); if(c==='quota_exceeded') return T('Хранилище игры переполнено.','Game storage is full.'); return T('Не удалось сохранить. Проверь интернет и попробуй ещё раз.','Could not save. Check your connection and try again.'); }
const safeId=s=>String(s||'anon').replace(/[^A-Za-z0-9_\-.~:@+]/g,'_').slice(0,80);
function genCode(){ const A='ABCDEFGHJKLMNPQRSTUVWXYZ'; let s=''; for(let i=0;i<4;i++) s+=A[Math.floor(Math.random()*A.length)]; return s; }

async function initOnline(){
  const c=window.claude;
  if(!c||typeof c.use!=='function'){ ON.status='off'; render(); return; }
  try{
    const [db,user]=await Promise.all([c.use('db'),c.use('user')]);
    if(!db){ ON.status='off'; render(); return; }
    ON.db=db; ON.user=user;
    ON.uid=user?await user.id():null;
    const cw=user?await user.can('data.write'):null;
    ON.canWrite=!!ON.uid && cw!==false;
    ON.status='on';
    subscribeLists();
  }catch(e){ ON.status='off'; }
  render();
}
function subscribeLists(){
  const t=setTimeout(()=>{ if(!ON.listLoaded){ ON.listSlow=true; if(UI.screen==='home') render(); } },10000);
  try{
    ON.db.collection('games').orderBy('createdAt','desc').limit(12).onSnapshot(snap=>{
      ON.list=snap.docs.map(d=>({id:d.id,...d.data()}));
      if(!snap.metadata.fromCache){ ON.listLoaded=true; ON.listSlow=false; clearTimeout(t); }
      if(UI.screen==='home') render();
    },err=>{ clearTimeout(t); ON.listLoaded=true; if(UI.screen==='home') render(); });
    ON.db.collection('hall').orderBy('at','desc').limit(300).onSnapshot(snap=>{ ON.hall=snap.docs.map(d=>d.data()); if(UI.screen==='home') render(); },()=>{});
  }catch(e){}
}
function enterOnline(code){
  leaveOnline();
  ON.code=code; ON.game=undefined; ON.players={}; ON.gLoaded=false; ON.slow=false;
  lsSet('am78-online',code);
  UI.ctx='online'; UI.screen='online'; UI.draft=null; UI.specSeen=0;
  const t=setTimeout(()=>{ if(!ON.gLoaded){ ON.slow=true; render(); } },10000);
  ON.unsub.push(ON.db.doc('games/'+code).onSnapshot(s=>{ ON.gLoaded=true; ON.slow=false; clearTimeout(t); ON.game=s.exists?s.data():null; onOnline(); },()=>{ clearTimeout(t); ON.gLoaded=true; ON.game=null; toast(T('Не удалось загрузить игру.','Could not load the game.')); onOnline(); }));
  ON.unsub.push(ON.db.collection('games/'+code+'/players').onSnapshot(s=>{ const m={}; s.docs.forEach(d=>{ m[d.id]=d.data(); }); ON.players=m; onOnline(); },()=>{ toast(T('Не удалось загрузить игроков.','Could not load the players.')); }));
  render();
}
function leaveOnline(){ ON.unsub.forEach(u=>{ try{u();}catch(e){} }); ON.unsub=[]; ON.code=null; ON.game=undefined; ON.players={}; }
function onOnline(){ if(UI.screen==='create') return; if(UI.screen!=='online') return; render(); }
async function createOnline(mode,isolated){
  UI.busy=true; render();
  try{
    let code=genCode();
    for(let i=0;i<6;i++){ const s=await ON.db.doc('games/'+code).get(); if(!s.exists) break; code=genCode(); }
    await ON.db.doc('games/'+code).set({code,mode,isolated:!!isolated,seed:(Math.random()*4294967296)>>>0,status:'lobby',order:[],host:ON.uid,createdAt:Date.now()});
    UI.busy=false;
    enterOnline(code);
    startCreate('online');
  }catch(e){ UI.busy=false; toast(writeErr(e)); render(); }
}
function startCreate(ctx){ UI.ctx=ctx; UI.create=newChar(ctx==='local'?UI.createIdx:Object.keys(ON.players).length); UI.screen='create'; render(); }
async function saveChar(){
  const c=UI.create; const num=UI.ctx==='local'?UI.createIdx+1:Object.keys(ON.players).length+1;
  const name=(c.name||'').trim().slice(0,20)||T(`Игрок ${num}`,`Player ${num}`);
  const data={name,city:c.city,tal:{...c.tal},bal:{...c.bal}};
  if(UI.ctx==='party-phone'){ partySubmitChar(data); return; }
  if(UI.ctx==='local'){
    const pid='p'+(UI.createIdx+1);
    LOCAL.players[pid]={pid,...data,picks:[]}; LOCAL.order.push(pid); UI.createIdx++;
    if(UI.createIdx<UI.setup.count){ UI.create=newChar(UI.createIdx); saveLocal(); render(); return; }
    LOCAL.status='playing'; saveLocal(); UI.screen='play'; UI.create=null; render(); return;
  }
  if(ON.game && ON.game.status!=='lobby'){ toast(T('Игра уже началась, присоединиться нельзя.','The game has started, you can not join now.')); UI.screen='online'; render(); return; }
  if(Object.keys(ON.players).length>=MAX_PLAYERS){ toast(T('В игре уже 8 игроков.','The game already has 8 players.')); UI.screen='online'; render(); return; }
  const pid=safeId(ON.uid)+'-'+Date.now().toString(36);
  UI.busy=true; render();
  try{
    await ON.db.doc(`games/${ON.code}/players/${pid}`).set({pid,owner:ON.uid,...data,picks:[],seen:0,rx:{},joinedAt:Date.now()});
    UI.busy=false; UI.create=null; UI.screen='online'; render();
  }catch(e){ UI.busy=false; toast(writeErr(e)); render(); }
}
async function startOnline(){
  const ids=Object.values(ON.players).sort((a,b)=>(a.joinedAt-b.joinedAt)||(a.pid<b.pid?-1:1)).map(p=>p.pid).slice(0,MAX_PLAYERS);
  if(!ids.length) return;
  try{ await ON.db.doc('games/'+ON.code).update({status:'playing',order:ids,startedAt:Date.now()}); }catch(e){ toast(writeErr(e)); }
}

/* данные текущей партии в общем виде */
function curGame(){
  if(UI.ctx==='local') return LOCAL&&LOCAL.status==='playing'?LOCAL:null;
  if(UI.ctx==='party-host'||UI.ctx==='party-phone'){ const g=PARTY.game; return g&&g.status==='playing'&&Array.isArray(g.order)&&g.order.every(id=>g.players[id])?g:null; }
  const g=ON.game; if(!g||g.status!=='playing'||!Array.isArray(g.order)) return null;
  if(!g.order.every(id=>ON.players[id])) return null;
  return {seed:g.seed, mode:g.mode, isolated:!!g.isolated, order:g.order, players:ON.players, startedAt:g.startedAt||g.createdAt||0, code:g.code};
}
function minePids(g){ if(UI.ctx==='local') return g.order; if(UI.ctx==='party-host') return []; if(UI.ctx==='party-phone') return g.order.includes(PARTY.myPid)?[PARTY.myPid]:[]; return g.order.filter(id=>ON.players[id]&&ON.players[id].owner===ON.uid); }
function seenOf(g,mine){ if(UI.ctx==='local') return LOCAL.seen||0; if(UI.ctx==='party-host'||UI.ctx==='party-phone') return +g.seen||0; if(!mine.length) return UI.specSeen; return Math.min(...mine.map(id=>+ON.players[id].seen||0)); }

async function doPick(pid,pick,R){
  if(UI.ctx==='party-phone'){ partyPick(pid,pick,R); return; }
  if(UI.ctx==='local'){ const pl=LOCAL.players[pid]; if(pl.picks.length!==R) return; pl.picks.push(pick); saveLocal(); UI.draft=null; UI.passOk=null; render(); return; }
  const pl=ON.players[pid]; const picks=(pl.picks||[]).slice(); if(picks.length!==R) return; picks.push(pick);
  UI.busy=true; render();
  try{ await ON.db.doc(`games/${ON.code}/players/${pid}`).update({picks}); UI.draft=null; }catch(e){ toast(writeErr(e)); }
  UI.busy=false; render();
}
async function doSeen(next){
  const g=curGame();
  if(g){ const sim=simulate(g); if(next>=sim.total) recordHall(g,sim); }
  if(UI.ctx==='party-host'){ partyAdvance(next); return; }
  if(UI.ctx==='local'){ LOCAL.seen=next; saveLocal(); render(); return; }
  const mine=g?minePids(g):[];
  if(!mine.length){ UI.specSeen=next; render(); return; }
  UI.busy=true; render();
  for(const pid of mine){ try{ await ON.db.doc(`games/${ON.code}/players/${pid}`).update({seen:next}); }catch(e){ toast(writeErr(e)); break; } }
  UI.busy=false; render();
}
/* реакции на выбор друзей (онлайн): хранятся в документе своего игрока */
async function doReact(key,code){
  const g=curGame(); if(!g) return; const mine=minePids(g); if(!mine.length) return;
  const pid=mine[0]; const cur=((ON.players[pid].rx)||{})[key]||'';
  try{ await ON.db.doc(`games/${ON.code}/players/${pid}`).update({rx:{[key]:cur===code?'':code}}); }catch(e){ toast(writeErr(e)); }
}
/* зал славы: записывается один раз, когда игрок переходит к итогам */
function recordHall(g,sim){
  const rs=results(sim.S); const mx=Math.max(...rs.map(x=>x.score));
  const rec={id:String(g.code||g.seed), at:g.startedAt||Date.now(), mode:g.mode, names:rs.map(x=>x.p.name), winners:rs.filter(x=>x.score===mx).map(x=>x.p.name), scores:rs.map(x=>Math.round(x.score))};
  if(UI.ctx!=='online'){ const h=lsGet(HALL_KEY)||[]; if(!h.some(e=>e.id===rec.id)){ h.unshift(rec); lsSet(HALL_KEY,h.slice(0,200)); } return; }
  if(ON.db && ON.canWrite){ ON.db.doc('hall/'+safeId(rec.id)).set(rec).catch(()=>{}); }
}
function hallStats(){
  const all=[...(lsGet(HALL_KEY)||[]), ...ON.hall]; const seen=new Set(); const m={};
  all.forEach(e=>{ if(!e||!Array.isArray(e.names)||seen.has(e.id)) return; seen.add(e.id);
    e.names.forEach(n=>{ const k=String(n).trim().toLowerCase(); if(!k) return; m[k]=m[k]||{name:String(n).trim(),games:0,wins:0}; m[k].games++; });
    (e.winners||[]).forEach(n=>{ const k=String(n).trim().toLowerCase(); if(m[k]) m[k].wins++; }); });
  return {rows:Object.values(m).sort((a,b)=>b.wins-a.wins||b.games-a.games).slice(0,10), games:seen.size};
}
