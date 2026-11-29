'use strict';
/* =========================================================
   РЕЖИМ «КОМПЬЮТЕР — ЭКРАН, ТЕЛЕФОНЫ — ПУЛЬТЫ»
   Компьютер хранит партию и показывает общий экран. Телефоны подключаются по коду
   напрямую к компьютеру (WebRTC через PeerJS), без аккаунтов. Каждый телефон получает
   всю партию и сам пересчитывает её, поэтому видит свою ситуацию на своём языке.
   ========================================================= */
const PEER_SRC='https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';
const QR_SRC='https://unpkg.com/qrcode-generator@1.4.4/qrcode.js';
const PARTY_PREFIX='am78-life-';
const SITE='https://mv-isco.github.io/Life-simulation/';
const HOST_KEY='am78-party-host';
const PARTY={role:null, code:null, peer:null, game:null, conns:{}, status:'idle', err:'', myId:null, myPid:null, conn:null, retry:null, qr:'', edit:false};

const inArtifact=()=>!!(window.claude && typeof window.claude.use==='function');
function loadScript(src){
  return new Promise((res,rej)=>{
    if(document.querySelector(`script[data-src="${src}"]`)){ res(); return; }
    const s=document.createElement('script'); s.src=src; s.async=true; s.dataset.src=src;
    s.onload=()=>res(); s.onerror=()=>rej(new Error('load '+src)); document.head.appendChild(s);
  });
}
function joinUrl(code){ const base=/^https?:$/.test(location.protocol)?location.origin+location.pathname:SITE; return base+'?join='+code; }
function partyCid(code){
  const fromUrl=new URLSearchParams(location.search).get('cid');
  if(fromUrl && /^[a-z0-9]{4,12}$/.test(fromUrl)) return fromUrl;
  const k='am78-party-cid-'+code; let id=lsGet(k);
  if(!id){ id=Math.random().toString(36).slice(2,10); lsSet(k,id); }
  return id;
}
const cleanCid=c=>typeof c==='string'&&/^[a-z0-9]{4,12}$/.test(c)?c:null;
function cleanPlayer(pl){
  if(!pl||typeof pl!=='object') return null;
  const tal={}, bal={}; let ts=0, bs=0;
  for(const t of TALENTS){ const v=Math.round(+((pl.tal||{})[t.k])); if(!(v>=0&&v<=TAL_MAX)) return null; tal[t.k]=v; ts+=v; }
  for(const s of SPHERES){ const v=Math.round(+((pl.bal||{})[s.k])); if(!(v>=0&&v<=BAL_MAX)) return null; bal[s.k]=v; bs+=v; }
  if(ts!==TAL_TOTAL||bs!==BAL_TOTAL) return null;
  return {name:String(pl.name||'').trim().slice(0,20)||T('Игрок','Player'), city:CITIES[pl.city]?pl.city:'detroit', tal, bal};
}
function cleanPick(pk){
  const o={c:clamp(Math.round(+((pk||{}).c))||0,0,3)};
  if(pk && pk.bal) o.bal=sanitizeBal(pk.bal);
  if(pk && TALENTS.some(t=>t.k===pk.tp)) o.tp=pk.tp;
  return o;
}

/* ---------- компьютер ---------- */
function saveHost(){ if(PARTY.role==='host') lsSet(HOST_KEY,{code:PARTY.code, game:PARTY.game}); }
async function partyHostStart(mode,isolated,resume){
  partyLeave();
  PARTY.role='host'; PARTY.status='connecting'; PARTY.err=''; PARTY.conns={}; PARTY.qr='';
  UI.ctx='party-host'; UI.screen='party-host'; UI.draft=null;
  if(resume){ PARTY.code=resume.code; PARTY.game=resume.game; }
  else { PARTY.code=genCode(); PARTY.game={code:PARTY.code, seed:(Math.random()*4294967296)>>>0, mode, isolated:!!isolated, status:'lobby', joined:[], order:[], players:{}, seen:0, startedAt:Date.now()}; }
  render();
  try{ await loadScript(PEER_SRC); }catch(e){ PARTY.status='error'; PARTY.err=T('Не удалось загрузить модуль связи. Проверь интернет и попробуй ещё раз.','Could not load the connection module. Check your internet and try again.'); render(); return; }
  loadScript(QR_SRC).then(()=>{ makeQr(); render(); }).catch(()=>{});
  hostOpen(0,!!resume);
}
function makeQr(){ try{ const q=window.qrcode(0,'M'); q.addData(joinUrl(PARTY.code)); q.make(); PARTY.qr=q.createSvgTag({cellSize:6,margin:2,scalable:true}); }catch(e){ PARTY.qr=''; } }
function hostOpen(attempt,resumed){
  if(PARTY.role!=='host') return;
  const peer=new window.Peer(PARTY_PREFIX+PARTY.code,{debug:0});
  PARTY.peer=peer;
  peer.on('open',()=>{ PARTY.status='ready'; saveHost(); render(); });
  peer.on('connection',conn=>hostConn(conn));
  peer.on('disconnected',()=>{ if(PARTY.role==='host' && !peer.destroyed){ PARTY.status='offline'; render(); setTimeout(()=>{ try{ if(!peer.destroyed) peer.reconnect(); }catch(e){} },2000); } });
  peer.on('error',e=>{
    if(PARTY.role!=='host'||PARTY.peer!==peer) return;
    if(e.type==='unavailable-id'){
      try{ peer.destroy(); }catch(_){}
      if(!resumed && PARTY.game.status==='lobby' && !PARTY.game.joined.length && attempt<3){ PARTY.code=genCode(); PARTY.game.code=PARTY.code; makeQr(); hostOpen(attempt+1,false); }
      else if(attempt<12){ PARTY.status='connecting'; render(); setTimeout(()=>hostOpen(attempt+1,resumed),3000); }
      else { PARTY.status='error'; PARTY.err=T('Код игры занят. Создай новую игру.','The game code is taken. Create a new game.'); render(); }
      return;
    }
    if(['network','server-error','socket-error','socket-closed','disconnected'].includes(e.type)){ PARTY.status='offline'; render(); setTimeout(()=>{ try{ if(!peer.destroyed && peer.disconnected) peer.reconnect(); }catch(_){} },3000); }
  });
}
function hostConn(conn){
  conn.on('data',msg=>hostMsg(conn,msg));
  conn.on('close',()=>{ if(conn._cid && PARTY.conns[conn._cid]===conn){ delete PARTY.conns[conn._cid]; render(); } });
  conn.on('error',()=>{});
}
function sendState(conn){ try{ if(conn.open) conn.send({type:'state', game:PARTY.game}); }catch(e){} }
function broadcast(){ Object.values(PARTY.conns).forEach(sendState); }
function hostChanged(){ saveHost(); broadcast(); render(); }
function hostMsg(conn,msg){
  if(!msg||typeof msg!=='object'||PARTY.role!=='host') return;
  const cid=cleanCid(msg.cid); if(!cid) return;
  if(msg.type==='hello'){ const old=PARTY.conns[cid]; if(old&&old!==conn){ try{ old.close(); }catch(e){} } conn._cid=cid; PARTY.conns[cid]=conn; sendState(conn); render(); return; }
  if(conn._cid!==cid) return;
  const g=PARTY.game, pid='c'+cid;
  if(msg.type==='join'){
    if(g.status!=='lobby'){ conn.send({type:'error',code:'started'}); return; }
    if(!g.players[pid] && g.joined.length>=MAX_PLAYERS){ conn.send({type:'error',code:'full'}); return; }
    const pl=cleanPlayer(msg.player); if(!pl){ conn.send({type:'error',code:'bad'}); return; }
    g.players[pid]={...pl,pid,picks:[]}; if(!g.joined.includes(pid)) g.joined.push(pid);
    hostChanged(); return;
  }
  if(msg.type==='pick'){
    if(g.status!=='playing'||!g.order.includes(pid)){ sendState(conn); return; }
    const sim=simulate(g), r=+msg.r;
    if(r!==sim.R || g.seen!==sim.R || g.players[pid].picks.length!==r){ sendState(conn); return; }
    g.players[pid].picks.push(cleanPick(msg.pick));
    hostChanged(); return;
  }
}
function partyStartGame(){ const g=PARTY.game; if(!g||g.status!=='lobby'||!g.joined.length) return; g.order=g.joined.filter(pid=>g.players[pid]).slice(0,MAX_PLAYERS); g.status='playing'; g.seen=0; g.startedAt=Date.now(); hostChanged(); }
function partyKick(pid){ const g=PARTY.game; if(!g||g.status!=='lobby') return; delete g.players[pid]; g.joined=g.joined.filter(x=>x!==pid); hostChanged(); }
function partyAdvance(next){ const g=PARTY.game; if(!g) return; const sim=simulate(g); if(next<=sim.R && next>g.seen){ g.seen=next; hostChanged(); } }
function partyLeave(){
  clearTimeout(PARTY.retry);
  try{ if(PARTY.peer && !PARTY.peer.destroyed) PARTY.peer.destroy(); }catch(e){}
  Object.assign(PARTY,{role:null, peer:null, conn:null, conns:{}, status:'idle', err:'', game:null, edit:false});
}

/* ---------- телефон ---------- */
async function partyJoin(code){
  partyLeave();
  PARTY.role='phone'; PARTY.code=code; PARTY.status='connecting'; PARTY.err='';
  UI.ctx='party-phone'; UI.screen='party-join'; UI.draft=null; UI.create=null;
  PARTY.myId=partyCid(code); PARTY.myPid='c'+PARTY.myId;
  lsSet('am78-party-last',code);
  render();
  try{ await loadScript(PEER_SRC); }catch(e){ PARTY.status='error'; PARTY.err=T('Не удалось загрузить модуль связи. Проверь интернет.','Could not load the connection module. Check your internet.'); render(); return; }
  phoneOpen();
}
function phoneOpen(){
  if(PARTY.role!=='phone') return;
  if(PARTY.peer && !PARTY.peer.destroyed && PARTY.peer.open){ phoneConnect(); return; }
  try{ if(PARTY.peer) PARTY.peer.destroy(); }catch(e){}
  const peer=new window.Peer({debug:0}); PARTY.peer=peer;
  peer.on('open',()=>phoneConnect());
  peer.on('disconnected',()=>{ try{ if(!peer.destroyed) peer.reconnect(); }catch(e){} });
  peer.on('error',e=>{ if(PARTY.peer!==peer||PARTY.role!=='phone') return; PARTY.status=e.type==='peer-unavailable'?'nohost':'offline'; render(); phoneRetry(); });
}
function phoneConnect(){
  if(PARTY.role!=='phone') return;
  const conn=PARTY.peer.connect(PARTY_PREFIX+PARTY.code,{reliable:true,serialization:'json'});
  PARTY.conn=conn;
  conn.on('open',()=>{ if(PARTY.conn!==conn) return; PARTY.status='ready'; conn.send({type:'hello',cid:PARTY.myId}); render(); });
  conn.on('data',msg=>{ if(PARTY.conn===conn) phoneMsg(msg); });
  conn.on('close',()=>{ if(PARTY.conn===conn && PARTY.role==='phone'){ PARTY.status='offline'; render(); phoneRetry(); } });
  conn.on('error',()=>{});
}
function phoneRetry(){ clearTimeout(PARTY.retry); PARTY.retry=setTimeout(()=>{ if(PARTY.role==='phone' && PARTY.status!=='ready') phoneOpen(); },3000); }
function phoneMsg(msg){
  if(!msg||typeof msg!=='object') return;
  if(msg.type==='state' && msg.game && typeof msg.game==='object' && msg.game.players){
    PARTY.game=msg.game; UI.busy=false;
    if(UI.saved && msg.game.players[PARTY.myPid]){ PARTY.edit=false; UI.saved=false; UI.create=null; }
    if(UI.screen==='party-join') render();
    return;
  }
  if(msg.type==='error'){
    UI.busy=false; UI.saved=false;
    const t={started:T('Игра уже началась, присоединиться нельзя.','The game has already started.'), full:T('В игре уже 8 игроков.','The game already has 8 players.'), bad:T('Персонаж не сохранился. Проверь очки талантов и время.','Character was not saved. Check talents and time.')}[msg.code]||T('Ошибка','Error');
    toast(t); render();
  }
}
function phoneSend(m){ if(PARTY.conn && PARTY.conn.open){ try{ PARTY.conn.send({...m,cid:PARTY.myId}); return true; }catch(e){} } toast(T('Нет связи с компьютером. Переподключаемся…','No connection to the computer. Reconnecting…')); return false; }
function partySubmitChar(data){ if(phoneSend({type:'join',player:data})){ UI.busy=true; UI.saved=true; render(); } }
function partyPick(pid,pick,R){ if(phoneSend({type:'pick',r:R,pick})){ UI.busy=true; render(); } }

/* ---------- экраны ---------- */
function partyBlock(){
  const saved=lsGet(HOST_KEY); const canResume=saved&&saved.game&&saved.game.status!=='lobby'?true:saved&&saved.game&&saved.game.joined&&saved.game.joined.length>0;
  const last=lsGet('am78-party-last');
  return `<section class="block">
    <h2 class="h2">${T('Компьютер — экран, телефоны — пульты','Computer screen, phone controllers')}</h2>
    <p class="note">${T('Создай игру на компьютере: на экране появятся код и QR-код. Друзья открывают ссылку на телефонах, создают персонажей и выбирают там, а кто что выбрал, видно на большом экране. Аккаунты не нужны. Лучше всего работает, когда все в одной Wi-Fi сети.','Create a game on the computer and it shows a code and a QR code. Friends open the link on their phones, create characters and make their choices there, and the big screen shows who chose what. No accounts needed. Works best when everyone is on the same Wi-Fi.')}</p>
    <div class="row">
      ${canResume?`<button class="btn" data-a="party-resume">${T('Вернуться к игре','Back to game')} ${esc(saved.code)}</button>`:''}
      <button class="btn${canResume?' ghost':''}" data-a="party-new">${T('Создать игру на этом экране','Host a game on this screen')}</button>
    </div>
    <div class="field"><label class="label" for="pcode">${T('Подключиться с телефона','Join from a phone')}</label>
      <div class="joinrow"><input class="input" id="pcode" maxlength="4" autocomplete="off" placeholder="ABCD" value="${esc(UI.codeInput||last||'')}" style="text-transform:uppercase;letter-spacing:.12em"><button class="btn ghost" data-a="party-join-code">${T('Войти','Join')}</button></div>
    </div>
  </section>`;
}
function vPartyNew(){
  return `${topbar()}${stripes()}
  <section class="block">
    <h2 class="h2">${T('Игра на этом экране','Host on this screen')}</h2>
    <p class="note">${T('Этот компьютер будет общим экраном. Сам он не играет: играют телефоны.','This computer becomes the shared screen. It does not play itself: the phones do.')}</p>
    <div class="field"><span class="label">${T('Длина партии','Game length')}</span>${modePicker(UI.newMode,'set-newmode')}</div>
    <div class="field"><span class="label">${T('Встречаетесь ли вы в игре','Do your lives cross?')}</span>${isoPicker(UI.newIso,'set-newiso')}</div>
    <button class="btn wide" data-a="party-create">${T('Создать игру и показать код','Create the game and show the code')}</button>
  </section>`;
}
function connNote(){
  if(PARTY.status==='connecting') return `<p class="warn">${T('Подключаемся к сети…','Connecting…')}</p>`;
  if(PARTY.status==='offline') return `<p class="warn">${T('Связь прервалась. Переподключаемся…','Connection lost. Reconnecting…')}</p>`;
  if(PARTY.status==='nohost') return `<p class="warn">${T('Компьютер с этим кодом не найден. Проверь код: на компьютере должна быть открыта игра. Пробуем снова…','No computer found with this code. Check the code: the game must be open on the computer. Retrying…')}</p>`;
  if(PARTY.status==='error') return `<p class="warn">${esc(PARTY.err)}</p>`;
  return '';
}
function vPartyHost(){
  const g=PARTY.game;
  if(!g) return `${topbar()}<p class="note">${T('Загрузка…','Loading…')}</p>`;
  if(g.status!=='lobby') return (PARTY.status!=='ready'?connNote():'')+vPlay();
  const M=MODES[g.mode]||MODES.M; const url=joinUrl(PARTY.code);
  const players=g.joined.filter(pid=>g.players[pid]);
  return `${topbar()}${stripes()}
  ${connNote()}
  <section class="block host-join">
    <div class="host-code">
      <span class="label">${T('Код игры','Game code')}</span>
      <div class="codebig">${esc(PARTY.code)}</div>
      <p class="note">${T('Открой на телефоне','Open on your phone')} <b class="mono">${esc(url.replace(/^https?:\/\//,''))}</b> ${T('или отсканируй QR-код.','or scan the QR code.')}</p>
    </div>
    ${PARTY.qr?`<div class="qr" aria-label="${T('QR-код для подключения','QR code to join')}">${PARTY.qr}</div>`:''}
  </section>
  <section class="block">
    <span class="label">${T('Игроки','Players')} · ${players.length} ${T('из','of')} ${MAX_PLAYERS}</span>
    ${players.length?`<div class="lobby-list">${players.map((pid,i)=>{ const p=g.players[pid]; const on=!!PARTY.conns[pid.slice(1)]; return `<div class="lrow"><div class="who">${dot(i)}<span><b>${esc(p.name)}</b> <span class="note">· ${esc(L((CITIES[p.city]||CITIES.detroit).n))}</span></span></div><span class="row" style="gap:8px">${on?'':`<span class="tag">${T('нет связи','offline')}</span>`}<button class="linkbtn" data-a="party-kick" data-pid="${esc(pid)}">${T('убрать','remove')}</button></span></div>`; }).join('')}</div>`:`<p class="note">${T('Пока никого. Пусть друзья подключатся с телефонов.','Nobody yet. Ask your friends to join from their phones.')}</p>`}
  </section>
  <section class="block">
    <span class="label">${T('Длина партии','Game length')}</span>${modePicker(g.mode,'party-mode')}
    <span class="label">${T('Встречаетесь ли вы в игре','Do your lives cross?')}</span>${isoPicker(g.isolated,'party-iso')}
    <button class="btn wide" data-a="party-start" ${players.length?'':'disabled'}>${players.length?T('Начать игру','Start the game')+` (${players.length} ${pl(players.length,['игрок','игрока','игроков'],['player','players'])})`:T('Ждём игроков','Waiting for players')}</button>
  </section>`;
}
function vPartyPhone(){
  const g=PARTY.game, me=g&&g.players?g.players[PARTY.myPid]:null;
  if(!g) return `${topbar()}${stripes()}<section class="block"><h2 class="h2">${T('Игра','Game')} ${esc(PARTY.code||'')}</h2>${connNote()||`<p class="note">${T('Подключаемся…','Connecting…')}</p>`}</section>`;
  if(g.status==='lobby'){
    if(!me||PARTY.edit){ if(!UI.create) UI.create=me?{name:me.name,city:me.city,tal:{...me.tal},bal:{...me.bal}}:newChar(g.joined.length); return connNote()+vCreate(); }
    const players=g.joined.filter(pid=>g.players[pid]);
    return `${topbar()}${stripes()}${connNote()}
    <section class="block wait">
      <span class="pulse" aria-hidden="true"></span>
      <h2 class="h2">${T('Ты в игре!','You are in!')}</h2>
      <p class="note">${T('Ждём, пока все подключатся и на компьютере нажмут «Начать игру».','Waiting for everyone to join and for the computer to start the game.')}</p>
      <button class="btn ghost" data-a="party-edit">${T('Изменить персонажа','Edit character')}</button>
    </section>
    <section class="block"><span class="label">${T('Игроки','Players')} · ${players.length}</span><div class="lobby-list">${players.map((pid,i)=>`<div class="lrow"><div class="who">${dot(i)}<b>${esc(g.players[pid].name)}</b></div>${pid===PARTY.myPid?`<span class="tag">${T('это ты','you')}</span>`:''}</div>`).join('')}</div></section>`;
  }
  if(!g.order.includes(PARTY.myPid)) return `${topbar()}${stripes()}<section class="block"><h2 class="h2">${T('Игра уже идёт','The game is already running')}</h2><p class="note">${T('Присоединиться можно только до начала партии.','You can only join before the game starts.')}</p></section>`;
  return connNote()+vPlay();
}
/* на телефоне после хода: свой результат, а все ответы — на экране компьютера */
function vPhoneReveal(g,sim,r){
  const rv=sim.reveals[r], slot=sim.slots[r], i=g.order.indexOf(PARTY.myPid), x=rv.players[i];
  document.getElementById('app').dataset.era=eraOf(slot.year);
  return `${topbar()}
  ${eraHeader(slot.year,slot.year-1960,r,sim.total)}
  <section class="block wait">
    <h2 class="h2">${T('Смотрите на экран компьютера','Look at the big screen')}</h2>
    <p class="note">${T('Там видно, кто что выбрал. Следующий ход начнётся, когда на компьютере нажмут «Дальше».','It shows what everyone chose. The next turn starts when the computer moves on.')}</p>
  </section>
  ${x?`<section class="block"><article class="rv-p">
    <div class="rv-pick"><span class="opt-l">${'ABCD'[x.c]}</span><b>${esc(x.label)}</b></div>
    <p class="rv-out">${x.kind?`<span class="badge ${x.kind}">${x.kind==='good'?T('повезло','lucky'):T('не повезло','unlucky')}</span>`:''}${esc(x.out)}</p>
    ${x.ev.length?`<ul class="evs">${x.ev.map(e=>`<li class="ev ${e.k}">${e.y?`<span class="mono muted">${e.y}</span> `:''}${esc(e.t)}</li>`).join('')}</ul>`:''}
    <p class="now">${T('Теперь','Now')}: <b>${esc(cap(x.now.title))}</b> · ${esc(x.now.fam)}</p>
  </article></section>`:''}`;
}
