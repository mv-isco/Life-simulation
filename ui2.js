'use strict';
/* =========================================================
   ОТРИСОВКА
   ========================================================= */
const eraOf=y=>y<1980?'70':y<1990?'80':y<2000?'90':y<2010?'00':'10';
const stripes=()=>`<div class="stripes" aria-hidden="true"><i></i><i></i><i></i></div>`;
const dot=i=>`<span class="dot" style="background:${PCOL[i%PCOL.length]}"></span>`;
const langBtn=()=>`<button class="linkbtn" data-a="lang" aria-label="${T('Switch to English','Переключить на русский')}">${T('EN','RU')}</button>`;
function topbar(){ return `<div class="top"><span class="logo">${T('Американская мечта','American Dream')} <span>'78</span></span><span class="row" style="gap:14px">${langBtn()}<button class="linkbtn" data-a="home">${T('Меню','Menu')}</button></span></div>`; }

function vHome(){
  const hasLocal=LOCAL&&LOCAL.status==='playing';
  const lastOnline=lsGet('am78-online');
  const hall=hallStats();
  return `
  <div class="top"><span></span>${langBtn()}</div>
  <header class="hero">
    ${stripes()}
    <p class="kicker">${T('Игра для друзей · 1–8 игроков · США 1978–2025','A game for friends · 1–8 players · USA 1978–2025')}</p>
    <h1 class="h-hero">${T('Американская мечта','American Dream')} <span class="yr">'78</span></h1>
    <p class="lede">${T('Вы родились в 1960 году в небогатых семьях. Денег на колледж нет. Вам по 18, и впереди 47 лет жизни. Кто проживёт её лучше?','You were born in 1960 to working-class families. There is no money for college. You are 18, with 47 years of life ahead. Who will live it best?')}</p>
  </header>
  <section class="block">
    <h2 class="h2">${T('На одном устройстве','On one device')}</h2>
    <p class="note">${T('Передаёте телефон или ноутбук по кругу. Работает у всех, вход в аккаунт не нужен.','Pass the phone or laptop around. Works for everyone, no account needed.')}</p>
    <div class="row">
      ${hasLocal?`<button class="btn" data-a="local-continue">${T('Продолжить партию','Continue game')}</button>`:''}
      <button class="btn${hasLocal?' ghost':''}" data-a="local-new">${T('Новая партия','New game')}</button>
    </div>
  </section>
  ${inArtifact()?`<section class="block">
    <h2 class="h2">${T('Онлайн: каждый со своего телефона','Online: everyone on their own phone')}</h2>
    ${onlineBlock(lastOnline)}
    <p class="note">${T('Режим «компьютер — экран, телефоны — пульты» без аккаунтов работает на сайте игры:','The "computer screen, phone controllers" mode with no accounts works on the game website:')} <a href="${SITE}" target="_blank" rel="noopener">${SITE.replace(/^https:\/\//,'').replace(/\/$/,'')}</a></p>
  </section>`:partyBlock()}
  ${hall.rows.length?`<section class="block">
    <h2 class="h2">${T('Зал славы','Hall of fame')}</h2>
    <p class="note">${T(`Сыграно партий: ${hall.games}. Победа — главный приз «Прожил лучшую жизнь».`,`Games played: ${hall.games}. A win means taking the "Lived the best life" prize.`)}</p>
    <div class="lobby-list">${hall.rows.map((r,i)=>`<div class="lrow"><span><b>${i+1}. ${esc(r.name)}</b></span><span class="mono small">${r.wins} ${pl(r.wins,['победа','победы','побед'],['win','wins'])} · ${r.games} ${pl(r.games,['игра','игры','игр'],['game','games'])}</span></div>`).join('')}</div>
  </section>`:''}
  <section class="block">
    <h2 class="h2">${T('Как играть','How to play')}</h2>
    <ol class="rules">
      ${T(`<li>Каждый создаёт персонажа: имя, родной город, 15 очков талантов и распределение времени между карьерой, семьёй, здоровьем, друзьями и хобби. Ещё каждому выпадает случайная карта судьбы.</li>
      <li>Каждый ход — новый год жизни, ситуация и 4 варианта. Все выбирают, потом смотрят, кто что выбрал и чем это кончилось, и ставят реакции.</li>
      <li>У любого решения есть плюсы и минусы, а часть последствий проявится только через годы. Можно скатиться в криминал и сесть в тюрьму.</li>
      <li>Кризисы, бумы и многие ситуации в каждой партии случайные: знание истории не поможет.</li>
      <li>При создании партии выбираете мир. В общем мире ваши жизни пересекаются: общий бизнес, долги, конкурсы, работа у друга. Если у каждого свой мир, вы ни разу не встречаетесь в игре и сравниваете только итоги.</li>
      <li>Раз в десять лет можно заново распределить время и получить +1 очко таланта.</li>
      <li>Точные цифры скрыты до конца. В финале будет видно, кто богаче, счастливее и здоровее, кем стали ваши дети и кто прожил лучшую жизнь.</li>`,
      `<li>Everyone creates a character: a name, a hometown, 15 talent points and how you split your time between career, family, health, friends and hobbies. Everyone also draws a random fate card.</li>
      <li>Each turn is a new year of life with a situation and 4 choices. Everyone picks, then you see what everyone chose, how it turned out, and react.</li>
      <li>Every choice has upsides and downsides, and some consequences show up years later. You can even slide into crime and end up in prison.</li>
      <li>Crises, booms and many situations are random in every game: knowing history will not help.</li>
      <li>When you set up a game, you pick a world. In a shared world your lives cross paths: a joint business, loans, contests, working for a friend. In separate worlds you never meet in the game and only compare the results.</li>
      <li>Once a decade you can rebalance your time and gain +1 talent point.</li>
      <li>Exact numbers stay hidden until the end. In the finale you see who is richest, happiest and healthiest, what became of your kids, and who lived the best life.</li>`)}
    </ol>
  </section>`;
}
function onlineBlock(lastOnline){
  if(ON.status==='wait') return `<p class="note">${T('Подключаемся…','Connecting…')}</p>`;
  if(ON.status==='off') return `<p class="note">${T('Онлайн-режим работает, когда игра открыта на claude.ai и ты вошёл в аккаунт. Сейчас он недоступен, но можно играть на одном устройстве.','Online mode works when the game is open on claude.ai and you are signed in. It is unavailable right now, but you can play on one device.')}</p>`;
  const list=ON.list.filter(g=>g&&g.code);
  const rows=list.map(g=>`<div class="lrow"><div class="l"><span class="code">${esc(g.code)}</span><span class="note">${esc(L((MODES[g.mode]||MODES.M).n))} · ${g.status==='lobby'?T('набор игроков','waiting for players'):T('идёт игра','in progress')} · ${esc(new Date(+g.createdAt||0).toLocaleDateString(T('ru-RU','en-US')))}</span></div><button class="btn ghost" data-a="open-online" data-code="${esc(g.code)}">${T('Открыть','Open')}</button></div>`).join('');
  return `
    <p class="note">${T('Один создаёт игру, остальные открывают эту же страницу на своих телефонах и входят по коду. Каждому нужен аккаунт claude.ai и доступ «Редактор» к этой странице.','One person creates a game, the others open this same page on their phones and join with the code. Everyone needs a claude.ai account and Editor access to this page.')}</p>
    ${!ON.canWrite?`<p class="warn">${T('У тебя доступ только на просмотр: смотреть игры можно, а играть нельзя. Попроси владельца страницы пригласить тебя через «Поделиться» с правами «Редактор».','You have view-only access: you can watch games but not play. Ask the page owner to invite you via Share with Editor access.')}</p>`:''}
    ${lastOnline&&list.some(g=>g.code===lastOnline)?`<button class="btn" data-a="open-online" data-code="${esc(lastOnline)}">${T('Вернуться в игру','Back to game')} ${esc(lastOnline)}</button>`:''}
    <div class="row">${ON.canWrite?`<button class="btn${lastOnline?' ghost':''}" data-a="online-new">${T('Создать онлайн-игру','Create an online game')}</button>`:''}</div>
    <div class="field"><label class="label" for="codein">${T('Войти по коду','Join with a code')}</label>
      <div class="joinrow"><input class="input" id="codein" maxlength="4" autocomplete="off" placeholder="ABCD" value="${esc(UI.codeInput)}" style="text-transform:uppercase;letter-spacing:.12em"><button class="btn ghost" data-a="join-code">${T('Войти','Join')}</button></div>
    </div>
    ${list.length?`<div><p class="label" style="margin-bottom:4px">${T('Последние игры','Recent games')}</p><div class="lobby-list">${rows}</div></div>`:(ON.listSlow?`<p class="note">${T('Список игр пока не загрузился. Можно войти по коду.','The game list has not loaded yet. You can join with a code.')}</p>`:ON.listLoaded?`<p class="note">${T('Пока нет ни одной онлайн-игры.','No online games yet.')}</p>`:`<p class="note">${T('Загружаем список игр…','Loading games…')}</p>`)}`;
}

function isoPicker(cur,act){
  const opts=[
    [false,T('Общий мир','Shared world'),T('Ваши жизни пересекаются: общий бизнес, долги, конкурсы, работа у друга.','Your lives cross paths: a joint business, loans, contests, working for a friend.')],
    [true,T('У каждого свой мир','Separate worlds'),T('Никаких пересечений: каждый живёт свою жизнь, сравниваете только итоги.','No crossovers: everyone lives their own life and you only compare the results.')],
  ];
  return `<div class="seg">${opts.map(([v,n,d])=>`<button class="segb" data-a="${act}" data-v="${v?1:0}" aria-pressed="${!!cur===v}"><b>${n}</b><span>${d}</span></button>`).join('')}</div>`;
}
const isoLabel=iso=>iso?T('У каждого свой мир','Separate worlds'):T('Общий мир','Shared world');
function modePicker(cur,act){ return `<div class="seg">${Object.entries(MODES).map(([k,m])=>`<button class="segb" data-a="${act}" data-v="${k}" aria-pressed="${cur===k}"><b>${L(m.n)}</b><span>${L(m.d)}</span></button>`).join('')}</div>`; }
function vLocalSetup(){
  return `${topbar()}${stripes()}
  <section class="block">
    <h2 class="h2">${T('Новая партия','New game')}</h2>
    <div class="field"><span class="label">${T('Сколько игроков','Number of players')}</span><div class="numrow">${[1,2,3,4,5,6,7,8].map(n=>`<button class="numb" data-a="set-count" data-v="${n}" aria-pressed="${UI.setup.count===n}">${n}</button>`).join('')}</div></div>
    <div class="field"><span class="label">${T('Длина партии','Game length')}</span>${modePicker(UI.setup.mode,'set-mode')}</div>
    ${UI.setup.count>1?`<div class="field"><span class="label">${T('Встречаетесь ли вы в игре','Do your lives cross?')}</span>${isoPicker(UI.setup.iso,'set-iso')}</div>`:''}
    <button class="btn wide" data-a="local-start">${T('Создать персонажей','Create characters')}</button>
  </section>`;
}
function vOnlineNew(){
  return `${topbar()}${stripes()}
  <section class="block">
    <h2 class="h2">${T('Онлайн-игра','Online game')}</h2>
    <div class="field"><span class="label">${T('Длина партии','Game length')}</span>${modePicker(UI.newMode,'set-newmode')}</div>
    <div class="field"><span class="label">${T('Встречаетесь ли вы в игре','Do your lives cross?')}</span>${isoPicker(UI.newIso,'set-newiso')}</div>
    <button class="btn wide" data-a="online-create" ${UI.busy?'disabled':''}>${UI.busy?T('Создаём…','Creating…'):T('Создать игру и получить код','Create the game and get a code')}</button>
  </section>`;
}

function stepperRows(list,obj,total,max,act){
  const used=Object.values(obj).reduce((a,b)=>a+b,0);
  return list.map(x=>`<div class="stp"><div><div class="stp-n">${L(x.n)}</div><div class="stp-d">${L(x.d)}</div><div class="pips">${Array.from({length:max},(_,i)=>`<i class="${i<obj[x.k]?'on':''}"></i>`).join('')}</div></div>
    <div class="stp-c"><button data-a="${act}" data-k="${x.k}" data-d="-1" aria-label="${T('Меньше','Less')}: ${L(x.n)}" ${obj[x.k]<=0?'disabled':''}>−</button><span class="stp-v">${obj[x.k]}</span><button data-a="${act}" data-k="${x.k}" data-d="1" aria-label="${T('Больше','More')}: ${L(x.n)}" ${(obj[x.k]>=max||used>=total)?'disabled':''}>+</button></div></div>`).join('');
}
function vCreate(){
  const c=UI.create; const tu=Object.values(c.tal).reduce((a,b)=>a+b,0), bu=Object.values(c.bal).reduce((a,b)=>a+b,0);
  const num=UI.ctx==='local'?UI.createIdx+1:null;
  const ok=tu===TAL_TOTAL && bu===BAL_TOTAL;
  const party=UI.ctx==='party-phone';
  const ci=UI.ctx==='local'?UI.createIdx:party?(PARTY.game?Math.max(0,PARTY.game.joined.indexOf(PARTY.myPid)>=0?PARTY.game.joined.indexOf(PARTY.myPid):PARTY.game.joined.length):0):Object.keys(ON.players).length;
  const code=party?PARTY.code:ON.code;
  return `${topbar()}${stripes()}
  <div class="who">${dot(ci)}<span class="nm">${num?T(`Игрок ${num} из ${UI.setup.count}`,`Player ${num} of ${UI.setup.count}`):T('Твой персонаж','Your character')+(code?' · '+esc(code):'')}</span></div>
  <section class="block">
    <div class="field"><label class="label" for="cname">${T('Имя','Name')}</label><input class="input" id="cname" maxlength="20" autocomplete="off" placeholder="${T('Как тебя зовут?','What is your name?')}" value="${esc(c.name)}"></div>
  </section>
  <section class="block">
    <h2 class="h3">${T('Родной город','Hometown')}</h2>
    <div class="cities">${CITY_KEYS.map(k=>`<button class="city" data-a="set-city" data-v="${k}" aria-pressed="${c.city===k}"><b>${L(CITIES[k].n)}</b><span>${L(CITIES[k].d)}</span></button>`).join('')}</div>
  </section>
  <section class="block">
    <div class="row" style="justify-content:space-between"><h2 class="h3">${T('Таланты','Talents')}</h2><span class="pts ${tu===TAL_TOTAL?'ok':''}">${T('Осталось','Left')} <b>${TAL_TOTAL-tu}</b> ${T('из','of')} ${TAL_TOTAL}</span></div>
    <p class="note">${T(`Таланты повышают шансы, когда решение рискованное. Максимум ${TAL_MAX} в одном.`,`Talents raise your odds on risky choices. Max ${TAL_MAX} each.`)}</p>
    <div>${stepperRows(TALENTS,c.tal,TAL_TOTAL,TAL_MAX,'tal')}</div>
  </section>
  <section class="block">
    <div class="row" style="justify-content:space-between"><h2 class="h3">${T('Время на ближайшие годы','Your time for the coming years')}</h2><span class="pts ${bu===BAL_TOTAL?'ok':''}">${T('Осталось','Left')} <b>${BAL_TOTAL-bu}</b> ${T('из','of')} ${BAL_TOTAL}</span></div>
    <p class="note">${T('Куда уходят твои силы каждый год. Перекос в одну сторону бьёт по другим сферам. Раз в десять лет это можно поменять.','Where your energy goes each year. Going all-in on one thing hurts the others. You can change this once a decade.')}</p>
    <div>${stepperRows(SPHERES,c.bal,BAL_TOTAL,BAL_MAX,'bal')}</div>
  </section>
  <div class="confirm"><button class="btn wide" data-a="save-char" ${(!ok||UI.busy)?'disabled':''}>${!ok?(tu!==TAL_TOTAL?T('Распредели все очки талантов','Spend all talent points'):T('Распредели всё время','Assign all your time')):(UI.busy?T('Сохраняем…','Saving…'):T('Готово','Done'))}</button></div>`;
}

function vLobby(){
  const g=ON.game; const pls=Object.values(ON.players).sort((a,b)=>(a.joinedAt-b.joinedAt)||(a.pid<b.pid?-1:1));
  const mine=pls.filter(p=>p.owner===ON.uid);
  const isHost=g.host===ON.uid; const M=MODES[g.mode]||MODES.M;
  return `${topbar()}${stripes()}
  <section class="block">
    <span class="label">${T('Код игры','Game code')}</span>
    <div class="codebig">${esc(g.code)}</div>
    <p class="note">${T('Друзья открывают эту страницу у себя и вводят код или нажимают «Открыть» в списке игр.','Friends open this page on their devices and enter the code, or tap Open in the game list.')}</p>
  </section>
  <section class="block">
    <span class="label">${T('Длина партии','Game length')}</span>
    ${isHost?modePicker(g.mode,'lobby-mode'):`<p><b>${esc(L(M.n))}</b> · ${esc(L(M.d))}</p>`}
    <span class="label">${T('Встречаетесь ли вы в игре','Do your lives cross?')}</span>
    ${isHost?isoPicker(g.isolated,'lobby-iso'):`<p><b>${esc(isoLabel(g.isolated))}</b></p>`}
  </section>
  <section class="block">
    <span class="label">${T('Игроки','Players')} · ${pls.length} ${T('из','of')} ${MAX_PLAYERS}</span>
    ${pls.length?`<div class="lobby-list">${pls.map((p,i)=>`<div class="lrow"><div class="who">${dot(i)}<span><b>${esc(p.name)}</b> <span class="note">· ${esc(L((CITIES[p.city]||CITIES.detroit).n))}</span></span></div>${p.owner===ON.uid?`<span class="tag">${T('это ты','you')}</span>`:''}</div>`).join('')}</div>`:`<p class="note">${T('Пока никого. Создай персонажа.','Nobody yet. Create your character.')}</p>`}
    ${ON.canWrite&&pls.length<MAX_PLAYERS?`<button class="btn ${mine.length?'ghost':''}" data-a="online-addchar">${mine.length?T('Добавить ещё игрока с этого устройства','Add another player on this device'):T('Создать персонажа','Create a character')}</button>`:''}
  </section>
  ${ON.canWrite&&pls.length?`<section class="block"><p class="note">${T('Начинайте, когда все друзья создадут персонажей. После старта присоединиться будет нельзя.','Start once all friends have made their characters. Nobody can join after the start.')}</p><button class="btn wide" data-a="online-start">${T('Начать игру','Start the game')} (${pls.length} ${pl(pls.length,['игрок','игрока','игроков'],['player','players'])})</button></section>`:''}`;
}

function eraHeader(year,age,r,total){
  return `<header class="era-h">${stripes()}<div class="era-row"><span class="era-year">${year}</span><span class="era-meta">${T('Возраст','Age')} <b>${age}</b><br>${T('Ход','Turn')} <b>${r+1}</b> ${T('из','of')} ${total}</span></div></header>`;
}
function chipsRow(g,sim){
  return `<div class="chips">${g.order.map((pid,i)=>{ const done=((g.players[pid].picks)||[]).length>sim.R; const off=UI.ctx==='party-host'&&!done&&!PARTY.conns[pid.slice(1)]; return `<span class="chip">${dot(i)}${esc(g.players[pid].name)} <span class="st ${done?'done':''}">${done?T('готов','ready'):off?T('нет связи','offline'):T('думает','thinking')}</span></span>`; }).join('')}</div>`;
}
function lifeCard(p){
  return `<dl class="life">
    <dt>${T('Детство','Childhood')}</dt><dd>${esc(L(FATES[p.fate].n))}</dd>
    <dt>${T('Работа','Job')}</dt><dd>${esc(cap(titleFor(p)))}</dd>
    <dt>${T('Семья','Family')}</dt><dd>${esc(cap(famText(p)))}</dd>
    <dt>${T('Деньги','Money')}</dt><dd>${esc(cap(moneyText(p)))}</dd>
    <dt>${T('Здоровье','Health')}</dt><dd>${esc(cap(healthText(p)))}</dd>
    <dt>${T('Настроение','Mood')}</dt><dd>${esc(cap(moodText(p)))}</dd>
    <dt>${T('Нагрузка','Stress')}</dt><dd>${esc(cap(stressText(p)))}</dd>
  </dl>`;
}

function vPlay(){
  const g=curGame();
  if(!g) return `${topbar()}<p class="note">${T('Загружаем партию…','Loading the game…')}</p>`;
  const sim=simulate(g);
  const mine=minePids(g);
  const seen=seenOf(g,mine);
  const total=sim.total;
  if(seen<sim.R) return UI.ctx==='party-phone'?vPhoneReveal(g,sim,seen):vReveal(g,sim,seen);
  if(sim.R>=total) return vFinal(g,sim);
  const need=mine.filter(pid=>((g.players[pid].picks)||[]).length===sim.R);
  const slot=sim.slots[sim.R];
  document.getElementById('app').dataset.era=eraOf(slot.year);
  if(!need.length) return vWait(g,sim,mine);
  const pid=need[0], i=g.order.indexOf(pid), p=sim.S[i], sc=sim.next[i];
  if(UI.ctx==='local' && g.order.length>1 && UI.passOk!==pid){
    return `${topbar()}${eraHeader(slot.year,slot.year-1960,sim.R,total)}
    <section class="pass"><span class="label">${T('Ход игрока','Player up')}</span><span class="big" style="color:${PCOL[i%PCOL.length]}">${esc(p.name)}</span><p class="note">${T('Передай устройство. Остальные, не подглядывайте до раскрытия ответов!','Pass the device. Everyone else, no peeking until the reveal!')}</p><button class="btn" data-a="pass-ok" data-pid="${esc(pid)}">${T(`Я ${esc(p.name)}, показать ситуацию`,`I am ${esc(p.name)}, show me`)}</button></section>`;
  }
  const key=pid+':'+sim.R;
  if(!UI.draft||UI.draft.key!==key) UI.draft={key, sel:null, bal:{...p.bal}, tp:null};
  const d=UI.draft;
  const bu=Object.values(d.bal).reduce((a,b)=>a+b,0);
  const tpNeeded=sc.checkpoint && TALENTS.some(t=>p.tal[t.k]<TAL_CAP);
  const canGo=d.sel!==null && (!sc.checkpoint || (bu===BAL_TOTAL && (!tpNeeded||d.tp)));
  const cp=sc.checkpoint?`
    <section class="block cp">
      <h2 class="h3">${T(`Новое десятилетие: тебе ${slot.year-1960}`,`A new decade: you are ${slot.year-1960}`)}</h2>
      <p class="note">${T(`Заново распредели время на ближайшие десять лет и получи +1 к одному таланту (максимум ${TAL_CAP}).`,`Rebalance your time for the next ten years and get +1 to one talent (max ${TAL_CAP}).`)}</p>
      <div class="row" style="justify-content:space-between"><span class="label">${T('Время','Time')}</span><span class="pts ${bu===BAL_TOTAL?'ok':''}">${T('Осталось','Left')} <b>${BAL_TOTAL-bu}</b> ${T('из','of')} ${BAL_TOTAL}</span></div>
      <div>${stepperRows(SPHERES,d.bal,BAL_TOTAL,BAL_MAX,'dbal')}</div>
      <span class="label">${T('+1 к таланту','+1 talent')}</span>
      <div class="tpgrid">${TALENTS.map(t=>`<button class="tpb" data-a="tp" data-k="${t.k}" aria-pressed="${d.tp===t.k}" ${p.tal[t.k]>=TAL_CAP?'disabled':''}>${L(t.n)}<span>${p.tal[t.k]}${d.tp===t.k?' → '+(p.tal[t.k]+1):''}</span></button>`).join('')}</div>
    </section>`:'';
  const fate=sim.R===0?`<p class="fact"><b>${T('Карта судьбы','Fate card')}: ${esc(L(FATES[p.fate].n))}.</b> ${esc(L(FATES[p.fate].d))}</p>`:'';
  return `${topbar()}
  ${eraHeader(slot.year,slot.year-1960,sim.R,total)}
  ${sc.fact?`<p class="fact"><span class="label">${T('Тем временем в Америке','Meanwhile in America')}</span> ${esc(sc.fact)}</p>`:''}
  ${(UI.ctx==='online'||UI.ctx==='party-phone')&&g.order.length>1?chipsRow(g,sim):''}
  <section class="block">
    <div class="who">${dot(i)}<span class="nm">${esc(p.name)}</span><span class="note">· ${esc(L(CITIES[p.city].n))}</span></div>
    ${fate}
    ${lifeCard(p)}
  </section>
  ${cp}
  <section style="display:flex;flex-direction:column;gap:10px">
    <h2 class="scn-title">${esc(sc.title)}</h2>
    <p class="scn-text">${esc(sc.text)}</p>
  </section>
  <div class="opts" role="group" aria-label="${T('Варианты','Choices')}">
    ${sc.o.map((o,k)=>`<button class="opt" data-a="sel" data-v="${k}" aria-pressed="${d.sel===k}"><span class="opt-l">${'ABCD'[k]}</span><span class="opt-b"><b>${esc(o.t)}</b>${o.h?`<span class="h">${esc(o.h)}</span>`:''}${(o.risk||o.tal)?`<span class="tags">${o.risk?`<span class="tag risk">${T('риск','risk')}</span>`:''}${(o.tal||[]).map(t=>`<span class="tag">${esc(talName(t))}</span>`).join('')}</span>`:''}</span></button>`).join('')}
  </div>
  <div class="confirm"><button class="btn wide" data-a="go" data-pid="${esc(pid)}" data-r="${sim.R}" ${(!canGo||UI.busy)?'disabled':''}>${UI.busy?T('Сохраняем…','Saving…'):d.sel===null?T('Выбери вариант','Pick a choice'):(sc.checkpoint&&bu!==BAL_TOTAL)?T('Распредели всё время','Assign all your time'):(tpNeeded&&!d.tp)?T('Выбери талант для +1','Pick a talent for +1'):T('Выбрать вариант ','Choose ')+'ABCD'[d.sel]}</button></div>`;
}
function vWait(g,sim,mine){
  const slot=sim.slots[sim.R];
  const waiting=g.order.filter(pid=>((g.players[pid].picks)||[]).length<=sim.R).map(pid=>g.players[pid].name);
  const myI=mine.length?g.order.indexOf(mine[0]):-1;
  const host=UI.ctx==='party-host';
  return `${topbar()}
  ${eraHeader(slot.year,slot.year-1960,sim.R,sim.total)}
  ${host&&sim.next&&sim.next[0]&&sim.next[0].fact?`<p class="fact"><span class="label">${T('Тем временем в Америке','Meanwhile in America')}</span> ${esc(sim.next[0].fact)}</p>`:''}
  ${chipsRow(g,sim)}
  <section class="block wait">
    <span class="pulse" aria-hidden="true"></span>
    <h2 class="h2">${host?T('Игроки выбирают на телефонах','Players are choosing on their phones'):mine.length?T('Твой выбор принят','Your choice is in'):T('Ты наблюдаешь за игрой','You are watching')}</h2>
    <p class="note">${T('Ждём','Waiting for')}: ${esc(joinNames(waiting))}. ${T('Как только все выберут, откроются ответы.','Once everyone picks, the answers are revealed.')}</p>
  </section>
  ${myI>=0?`<section class="block"><div class="who">${dot(myI)}<span class="nm">${esc(sim.S[myI].name)}</span></div>${lifeCard(sim.S[myI])}</section>`:''}
  ${host?`<section class="block"><span class="label">${T('Ситуации в этом году','This year\'s situations')}</span><div class="lobby-list">${g.order.map((pid,i)=>`<div class="lrow"><div class="who">${dot(i)}<b>${esc(g.players[pid].name)}</b></div><span class="note">${esc(sim.next[i].title)}</span></div>`).join('')}</div></section>`:''}`;
}
function reactRow(g,r,i,mine){
  if(UI.ctx!=='online') return '';
  const key=r+'_'+i; const counts={}; let myR='';
  g.order.forEach(pid=>{ const v=((g.players[pid].rx)||{})[key]; if(v){ counts[v]=(counts[v]||0)+1; } });
  if(mine.length) myR=((g.players[mine[0]].rx)||{})[key]||'';
  const own=mine.includes(g.order[i]);
  return `<div class="reacts">${REACTS.map(([c,e])=>own?(counts[c]?`<span class="react">${e} ${counts[c]}</span>`:''):`<button class="react" data-a="react" data-k="${key}" data-v="${c}" aria-pressed="${myR===c}" ${mine.length?'':'disabled'}>${e}${counts[c]?' '+counts[c]:''}</button>`).join('')}</div>`;
}
function vReveal(g,sim,r){
  const rv=sim.reveals[r]; const slot=sim.slots[r];
  const mine=minePids(g);
  document.getElementById('app').dataset.era=eraOf(slot.year);
  const nextLabel=r+1>=sim.total?T('К итогам жизни','To the final results'):T('Дальше','Next');
  const spanTo=r+1<sim.total?sim.slots[r+1].year:null;
  return `${topbar()}
  ${eraHeader(slot.year,slot.year-1960,r,sim.total)}
  <h1 class="h2">${T(`Что выбрали в ${slot.year}-м`,`What everyone chose in ${slot.year}`)}</h1>
  ${rv.world.length?`<section class="news"><h3>${T('Новости','News')}${spanTo&&spanTo-slot.year>1?` ${slot.year+1}–${spanTo}`:''}</h3>${rv.world.map(w=>`<p><span class="y">${w.y}</span>${esc(w.t)}</p>`).join('')}</section>`:''}
  <section class="block rv-list" style="gap:0">
    ${rv.players.map((x,i)=>`<article class="rv-p">
      <div class="who">${dot(i)}<span class="nm">${esc(g.players[g.order[i]].name)}</span><span class="note">· ${esc(x.title)}</span></div>
      ${x.bal?`<p class="balline">${T('Время','Time')}: ${SPHERES.map(s=>`${L(s.n)} ${x.bal.bal[s.k]}`).join(' · ')}${x.bal.tp?` · +1 ${esc(talName(x.bal.tp))}`:''}</p>`:''}
      <div class="rv-pick"><span class="opt-l">${'ABCD'[x.c]}</span><b>${esc(x.label)}</b></div>
      <p class="rv-out">${x.kind?`<span class="badge ${x.kind}">${x.kind==='good'?T('повезло','lucky'):T('не повезло','unlucky')}</span>`:''}${esc(x.out)}</p>
      ${x.ev.length?`<ul class="evs">${x.ev.map(e=>`<li class="ev ${e.k}">${e.y?`<span class="mono muted">${e.y}</span> `:''}${esc(e.t)}</li>`).join('')}</ul>`:''}
      <p class="now">${T('Теперь','Now')}: <b>${esc(cap(x.now.title))}</b> · ${esc(x.now.fam)}</p>
      ${reactRow(g,r,i,mine)}
    </article>`).join('')}
  </section>
  <div class="confirm"><button class="btn wide" data-a="seen" data-v="${r+1}" ${UI.busy?'disabled':''}>${nextLabel}</button></div>`;
}

function niceStep(x){ if(x<=0) return 1; let m=1; while(m*10<=x) m*=10; for(const k of [1,2,2.5,5,10]) if(k*m>=x) return k*m; return 10*m; }
function chartSVG(sim,metric){
  const W=640,H=270,Lp=metric==='nw'?70:40,Rp=16,Tp=14,Bp=34;
  const series=sim.S.map(p=>p.hist.map(h=>({x:h.age,y:h[metric]})));
  let lo=0,hi=100;
  if(metric==='nw'){ const all=series.flat().map(s=>s.y); lo=Math.min(0,...all); hi=Math.max(1000,...all); }
  const step=metric==='nw'?niceStep((hi-lo)/4):25;
  if(metric==='nw'){ lo=Math.floor(lo/step)*step; hi=Math.ceil(hi/step)*step; }
  const X=a=>Lp+(a-18)/(65-18)*(W-Lp-Rp), Y=v=>Tp+(1-(v-lo)/(hi-lo||1))*(H-Tp-Bp);
  let grid='';
  for(let v=lo;v<=hi+1e-6;v+=step){ grid+=`<line x1="${Lp}" x2="${W-Rp}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="var(--line)" stroke-width="1"/><text x="${Lp-8}" y="${(Y(v)+4).toFixed(1)}" text-anchor="end" font-size="11" font-family="IBM Plex Mono, monospace" fill="var(--muted)">${metric==='nw'?esc(fmtShort(v)):v}</text>`; }
  [18,30,40,50,65].forEach(a=>{ grid+=`<text x="${X(a).toFixed(1)}" y="${H-12}" text-anchor="middle" font-size="11" font-family="IBM Plex Mono, monospace" fill="var(--muted)">${a}</text>`; });
  const lines=series.map((s,i)=>{ const pts=s.map(q=>`${X(q.x).toFixed(1)},${Y(q.y).toFixed(1)}`).join(' '); const e=s[s.length-1]; const c=PCOL[i%PCOL.length]; return `<polyline points="${pts}" fill="none" stroke="${c}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(e.x).toFixed(1)}" cy="${Y(e.y).toFixed(1)}" r="4.5" fill="${c}" stroke="var(--surface)" stroke-width="2"/>`; }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${T('График по возрасту','Chart by age')}">${grid}<text x="${W-Rp}" y="${H-1}" text-anchor="end" font-size="10.5" font-family="IBM Plex Mono, monospace" fill="var(--muted)">${T('ВОЗРАСТ','AGE')}</text>${lines}</svg>`;
}

function vFinal(g,sim){
  document.getElementById('app').dataset.era='10';
  const rs=results(sim.S);
  const mxS=Math.max(...rs.map(x=>x.score)); const w=rs.filter(x=>x.score===mxS); const solo=rs.length===1;
  const cats=CATS.map(c=>{ const mx=Math.max(...rs.map(x=>x[c.k])); return `<tr><td class="cat">${L(c.n)}<span>${L(c.s)}</span></td>${rs.map(x=>`<td class="v ${!solo&&x[c.k]===mx?'win':''}">${esc(String(c.f(x)))}</td>`).join('')}</tr>`; }).join('');
  const metrics=[['nw',T('Деньги','Money')],['hap',T('Счастье','Happiness')],['hea',T('Здоровье','Health')],['car',T('Карьера','Career')],['fam',T('Семья','Family')],['soc',T('Друзья','Friends')]];
  return `${topbar()}
  <header class="era-h">${stripes()}<div class="era-row"><span class="era-year">2025</span><span class="era-meta">${T('Вам по','You are all')} <b>65</b><br>${T('Жизнь прожита','A life lived')}</span></div></header>
  <section class="block winner">
    <span class="crown">${solo?T('Итог жизни','Your life in sum'):T('Лучшую жизнь прожил','Best life award goes to')}</span>
    <span class="nm" style="color:${PCOL[w[0].p.idx%PCOL.length]}">${esc(w.map(x=>x.p.name).join(T(' и ',' and ')))}</span>
    <span class="sc">${Math.round(w[0].score)} ${T('баллов из 110 · счастье, здоровье, семья, друзья, карьера, деньги и образование вместе','points out of 110 · happiness, health, family, friends, career, money and education combined')}</span>
  </section>
  <section class="block">
    <h2 class="h2">${T('Кто в чём лучший','Who is best at what')}</h2>
    <div class="tbl-wrap"><table><thead><tr><th></th>${rs.map(x=>`<th><span class="who" style="justify-content:flex-end">${dot(x.p.idx)}${esc(x.p.name)}</span></th>`).join('')}</tr></thead><tbody>${cats}</tbody></table></div>
  </section>
  <section class="block chart">
    <h2 class="h2">${T('Жизнь на графике','Life on a chart')}</h2>
    <div class="tabs">${metrics.map(([k,n])=>`<button class="tab" data-a="chart" data-v="${k}" aria-pressed="${UI.chart===k}">${n}</button>`).join('')}</div>
    ${chartSVG(sim,UI.chart)}
    <div class="legend">${rs.map(x=>`<span>${dot(x.p.idx)}${esc(x.p.name)}</span>`).join('')}</div>
  </section>
  ${rs.map(x=>{ const p=x.p; const ach=achievements(x); const kids=kidFates(x,g.seed); return `<section class="block pcard">
    <div class="who">${dot(p.idx)}<span class="nm">${esc(p.name)}</span><span class="note">· ${esc(L(CITIES[p.city].n))}</span></div>
    <p class="headline">«${esc(headline(x,rs))}»</p>
    <dl class="life">
      <dt>${T('Детство','Childhood')}</dt><dd>${esc(L(FATES[p.fate].n))}</dd>
      <dt>${T('Сейчас','Now')}</dt><dd>${esc(cap(titleFor(p)))}</dd>
      <dt>${T('Семья','Family')}</dt><dd>${esc(cap(famText(p)))}</dd>
      ${kids.length?`<dt>${T('Дети','Kids')}</dt><dd>${kids.map(k=>`${esc(k.nm)} — ${esc(k.job)}`).join('; ')}</dd>`:''}
      <dt>${T('Состояние','Net worth')}</dt><dd>${esc(fmtUSD(x.nw))}</dd>
    </dl>
    ${ach.length?`<div class="ach">${ach.map(a=>`<span>${esc(a)}</span>`).join('')}</div>`:''}
    <p class="epi">${esc(epilogue(x))}</p>
    <details><summary>${T('Биография','Life story')}</summary><dl class="bio">${p.bio.map(l=>`<dt>${l.age}</dt><dd>${esc(l.text)}</dd>`).join('')}</dl></details>
  </section>`; }).join('')}
  <div class="row"><button class="btn" data-a="home">${T('В меню','Main menu')}</button>${UI.ctx==='local'?`<button class="btn ghost" data-a="local-new">${T('Новая партия','New game')}</button>`:''}</div>`;
}

function vOnline(){
  if(!ON.gLoaded) return `${topbar()}<p class="note">${ON.slow?T('Игра пока не загрузилась. Проверь интернет.','The game has not loaded yet. Check your connection.'):T('Загружаем игру…','Loading the game…')}</p>`;
  if(ON.game===null) return `${topbar()}<section class="block"><h2 class="h2">${T('Игра не найдена','Game not found')}</h2><p class="note">${T('Проверь код и попробуй снова.','Check the code and try again.')}</p><button class="btn" data-a="home">${T('В меню','Main menu')}</button></section>`;
  if(ON.game.status==='lobby') return vLobby();
  return vPlay();
}

let lastKey='';
function render(){
  const app=document.getElementById('app');
  document.documentElement.lang=LANG;
  let html='';
  app.dataset.era='70';
  if(UI.screen==='home') html=vHome();
  else if(UI.screen==='local-setup') html=vLocalSetup();
  else if(UI.screen==='online-new') html=vOnlineNew();
  else if(UI.screen==='create') html=vCreate();
  else if(UI.screen==='play') html=vPlay();
  else if(UI.screen==='online') html=vOnline();
  else if(UI.screen==='party-new') html=vPartyNew();
  else if(UI.screen==='party-host') html=vPartyHost();
  else if(UI.screen==='party-join') html=vPartyPhone();
  app.dataset.host=UI.ctx==='party-host'?'1':'';
  const active=document.activeElement&&document.activeElement.id;
  app.innerHTML=html;
  if(active){ const el=document.getElementById(active); if(el&&el.tagName==='INPUT'){ el.focus(); try{ const n=el.value.length; el.setSelectionRange(n,n); }catch(e){} } }
  const key=UI.screen+'|'+(app.querySelector('.era-year')?.textContent||'')+'|'+(app.querySelector('.rv-p')?'r':'')+(app.querySelector('.pass')?'p':'')+(app.querySelector('.winner')?'f':'')+(UI.ctx==='local'?UI.createIdx:'');
  if(key!==lastKey){ lastKey=key; window.scrollTo(0,0); }
}

/* =========================================================
   СОБЫТИЯ
   ========================================================= */
document.addEventListener('input',e=>{
  if(e.target.id==='cname' && UI.create) UI.create.name=e.target.value;
  if(e.target.id==='codein'||e.target.id==='pcode') UI.codeInput=e.target.value.toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Enter' && e.target.id==='codein'){ e.preventDefault(); joinCode(); }
  if(e.key==='Enter' && e.target.id==='pcode'){ e.preventDefault(); partyJoinCode(); }
});
function partyJoinCode(){ const c=(UI.codeInput||'').toUpperCase(); if(!/^[A-Z]{4}$/.test(c)){ toast(T('Код состоит из 4 букв.','The code is 4 letters.')); return; } partyJoin(c); }
function joinCode(){ const c=UI.codeInput; if(c.length!==4){ toast(T('Код состоит из 4 букв.','The code is 4 letters.')); return; } if(ON.status!=='on'){ toast(T('Онлайн-режим недоступен.','Online mode is unavailable.')); return; } enterOnline(c); }
function step(obj,k,d,total,max){ const used=Object.values(obj).reduce((x,y)=>x+y,0); const nv=obj[k]+d; if(nv<0||nv>max||(d>0&&used>=total)) return false; obj[k]=nv; return true; }
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-a]'); if(!el) return;
  const a=el.dataset.a, v=el.dataset.v;
  switch(a){
    case 'lang': setLang(EN()?'ru':'en'); break;
    case 'home': if(UI.ctx==='online') leaveOnline(); if(PARTY.role) partyLeave(); UI.screen='home'; UI.ctx='local'; UI.draft=null; UI.passOk=null; UI.busy=false; UI.create=null; render(); break;
    case 'party-new': UI.screen='party-new'; UI.ctx='local'; UI.newMode='M'; UI.newIso=false; render(); break;
    case 'party-create': partyHostStart(UI.newMode,UI.newIso,null); break;
    case 'party-resume': { const s=lsGet('am78-party-host'); if(s&&s.code&&s.game) partyHostStart(s.game.mode,s.game.isolated,s); break; }
    case 'party-start': partyStartGame(); break;
    case 'party-kick': partyKick(el.dataset.pid); break;
    case 'party-mode': if(PARTY.game&&PARTY.game.status==='lobby'){ PARTY.game.mode=v; hostChanged(); } break;
    case 'party-iso': if(PARTY.game&&PARTY.game.status==='lobby'){ PARTY.game.isolated=v==='1'; hostChanged(); } break;
    case 'party-join-code': partyJoinCode(); break;
    case 'party-edit': PARTY.edit=true; UI.create=null; render(); break;
    case 'local-new': UI.setup={mode:UI.setup.mode||'M',count:UI.setup.count||3,iso:!!UI.setup.iso}; UI.screen='local-setup'; UI.ctx='local'; render(); break;
    case 'set-iso': UI.setup.iso=v==='1'; render(); break;
    case 'set-newiso': UI.newIso=v==='1'; render(); break;
    case 'lobby-iso': ON.db.doc('games/'+ON.code).update({isolated:v==='1'}).catch(err=>toast(writeErr(err))); break;
    case 'local-continue': UI.ctx='local'; UI.screen='play'; render(); break;
    case 'set-count': UI.setup.count=+v; render(); break;
    case 'set-mode': UI.setup.mode=v; render(); break;
    case 'local-start': LOCAL={seed:(Math.random()*4294967296)>>>0, mode:UI.setup.mode, isolated:UI.setup.count>1&&!!UI.setup.iso, order:[], players:{}, seen:0, status:'setup', startedAt:Date.now()}; saveLocal(); UI.createIdx=0; startCreate('local'); break;
    case 'set-city': UI.create.city=v; render(); break;
    case 'tal': if(step(UI.create.tal,el.dataset.k,+el.dataset.d,TAL_TOTAL,TAL_MAX)) render(); break;
    case 'bal': if(step(UI.create.bal,el.dataset.k,+el.dataset.d,BAL_TOTAL,BAL_MAX)) render(); break;
    case 'save-char': saveChar(); break;
    case 'online-new': UI.screen='online-new'; UI.newMode='M'; UI.newIso=false; render(); break;
    case 'set-newmode': UI.newMode=v; render(); break;
    case 'online-create': if(!UI.busy) createOnline(UI.newMode,UI.newIso); break;
    case 'open-online': if(ON.status==='on') enterOnline(el.dataset.code); break;
    case 'join-code': joinCode(); break;
    case 'lobby-mode': ON.db.doc('games/'+ON.code).update({mode:v}).catch(err=>toast(writeErr(err))); break;
    case 'online-addchar': startCreate('online'); break;
    case 'online-start': startOnline(); break;
    case 'pass-ok': UI.passOk=el.dataset.pid; render(); break;
    case 'sel': if(UI.draft){ UI.draft.sel=+v; render(); } break;
    case 'dbal': if(UI.draft && step(UI.draft.bal,el.dataset.k,+el.dataset.d,BAL_TOTAL,BAL_MAX)) render(); break;
    case 'tp': if(UI.draft){ UI.draft.tp=UI.draft.tp===el.dataset.k?null:el.dataset.k; render(); } break;
    case 'go': { const d=UI.draft; if(!d||d.sel===null||UI.busy) break; const g=curGame(); if(!g) break; const pick={c:d.sel}; const R=+el.dataset.r; const sim=simulate(g); const i=g.order.indexOf(el.dataset.pid); if(sim.next&&sim.next[i]&&sim.next[i].checkpoint){ pick.bal={...d.bal}; if(d.tp) pick.tp=d.tp; } doPick(el.dataset.pid,pick,R); break; }
    case 'seen': if(!UI.busy) doSeen(+v); break;
    case 'react': doReact(el.dataset.k,v); break;
    case 'chart': UI.chart=v; render(); break;
  }
});

/* =========================================================
   ЗАПУСК
   ========================================================= */
function start(data){
  try{
    if(data && data.LOCAL) LOCAL=data.LOCAL;
    if(data && data.UI && data.UI.ctx==='local'){ Object.assign(UI,{screen:data.UI.screen||'home', setup:data.UI.setup||UI.setup, create:data.UI.create||null, createIdx:data.UI.createIdx||0, chart:data.UI.chart||'nw', passOk:data.UI.passOk||null}); if(UI.screen==='create'&&!UI.create) UI.screen='home'; }
  }catch(e){}
  render();
  initOnline();
  /* вход по ссылке из QR-кода: ?join=ABCD */
  try{ const j=(new URLSearchParams(location.search).get('join')||'').toUpperCase(); if(/^[A-Z]{4}$/.test(j) && !inArtifact()) partyJoin(j); }catch(e){}
}
try{ window.claude?.hot?.snapshot?.(()=>({LOCAL, UI:{screen:UI.ctx==='local'?UI.screen:'home', ctx:'local', setup:UI.setup, create:UI.create, createIdx:UI.createIdx, chart:UI.chart, passOk:UI.passOk}})); }catch(e){}
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
