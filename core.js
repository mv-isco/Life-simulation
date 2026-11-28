'use strict';
/* =========================================================
   УТИЛИТЫ И ЯЗЫК
   ========================================================= */
function lsGet(k){ try{ const v=localStorage.getItem(k); return v?JSON.parse(v):null; }catch(e){ return null; } }
function lsSet(k,v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
let LANG=(function(){ const s=lsGet('am78-lang'); if(s==='ru'||s==='en') return s; try{ return (navigator.language||'').toLowerCase().indexOf('ru')===0?'ru':'en'; }catch(e){ return 'ru'; } })();
const EN=()=>LANG==='en';
const T=(ru,en)=>EN()?en:ru;
function L(x){ return Array.isArray(x)?(EN()?x[1]:x[0]):x; }
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const cap=s=>s?s.charAt(0).toUpperCase()+s.slice(1):s;
function pl(n,ru,en){ if(EN()) return n===1?en[0]:en[1]; const m10=n%10,m100=n%100; if(m10===1&&m100!==11) return ru[0]; if(m10>=2&&m10<=4&&(m100<10||m100>=20)) return ru[1]; return ru[2]; }
function joinNames(arr){ if(arr.length<=1) return arr.join(''); return arr.slice(0,-1).join(', ')+T(' и ',' and ')+arr[arr.length-1]; }
function hashStr(s){ let h=2166136261>>>0; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619)>>>0; } return h>>>0; }
function mulberry(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
const rngFor=(...parts)=>mulberry(hashStr(parts.join('|')));

/* Внутри игры деньги считаются в долларах 1978 года, на экран выводятся в долларах текущего года */
const INFL={};
(function(){ let v=1; for(let y=1978;y<=2032;y++){ INFL[y]=v; const r=y<1982?0.105:y<1991?0.04:y<2021?0.025:0.05; v*=1+r; } })();
function fmtUSD(n){
  const neg=n<0; n=Math.abs(n); let s;
  if(n>=1e6){ s='$'+(n/1e6).toFixed(n>=1e7?0:1); if(!EN()) s=s.replace('.',','); s+=T(' млн','M'); }
  else if(n>=1e4) s='$'+(Math.round(n/100)*100).toLocaleString(T('ru-RU','en-US'));
  else s='$'+Math.round(n).toLocaleString(T('ru-RU','en-US'));
  return (neg?'−':'')+s;
}
function fmtShort(n){
  const neg=n<0; n=Math.abs(n); let s;
  if(n>=1e6){ s='$'+(n/1e6).toFixed(n>=1e7?0:1); if(!EN()) s=s.replace('.',','); s+=T(' млн','M'); }
  else if(n>=1e3) s='$'+Math.round(n/1e3)+T(' тыс.','K');
  else s='$'+Math.round(n);
  return (neg?'−':'')+s;
}

/* =========================================================
   ДАННЫЕ
   ========================================================= */
const TALENTS=[
  {k:'int',  n:["Ум","Brains"],         d:["учёба, технологии, деньги","school, technology, money"]},
  {k:'cha',  n:["Харизма","Charisma"],  d:["продажи, отношения, связи","sales, relationships, connections"]},
  {k:'body', n:["Тело","Body"],         d:["здоровье, спорт, тяжёлая работа","health, sports, hard labor"]},
  {k:'cre',  n:["Творчество","Creativity"], d:["искусство, идеи, своё дело","art, ideas, your own business"]},
  {k:'grit', n:["Упорство","Grit"],     d:["карьера, стресс, вредные привычки","career, stress, bad habits"]},
  {k:'luck', n:["Удача","Luck"],        d:["случайности и рискованные решения","chance events and risky choices"]},
];
const talName=k=>L((TALENTS.find(t=>t.k===k)||{n:[k,k]}).n);
const SPHERES=[
  {k:'car', n:["Карьера","Career"],   d:["рост и деньги, но больше стресса","growth and money, but more stress"]},
  {k:'fam', n:["Семья","Family"],     d:["крепкий брак, близость с родными","a strong marriage, close family"]},
  {k:'hea', n:["Здоровье","Health"],  d:["спорт, сон, врачи","exercise, sleep, doctors"]},
  {k:'soc', n:["Друзья","Friends"],   d:["связи, поддержка, веселье","connections, support, fun"]},
  {k:'hob', n:["Хобби","Hobbies"],    d:["радость, развитие, меньше стресса","joy, growth, less stress"]},
];
const TAL_TOTAL=15, TAL_MAX=5, TAL_CAP=7, BAL_TOTAL=10, BAL_MAX=6, MAX_PLAYERS=8;
const CITIES={
  detroit:{n:["Детройт, Мичиган","Detroit, Michigan"], in:["Детройте","Detroit"], d:["Работа на автозаводах есть всегда… пока заводы не начнут закрываться.","There is always work at the car plants… until the plants start closing."], fac:true},
  houston:{n:["Хьюстон, Техас","Houston, Texas"], in:["Хьюстоне","Houston"], d:["Нефть, деньги и предприниматели. Своё дело здесь начать проще.","Oil, money and hustlers. Starting a business is easier here."], biz:0.06},
  queens:{n:["Квинс, Нью-Йорк","Queens, New York"], in:["Квинсе","Queens"], d:["Рядом огромный город с кучей возможностей, но жизнь дорогая.","A huge city full of chances next door, but life is expensive."], carg:0.15, save:-0.03, soc:4},
  kansas:{n:["Городок в Канзасе","Small town, Kansas"], in:["маленьком городке в Канзасе","a small town in Kansas"], d:["Все друг друга знают. Дёшево и душевно, но перспектив мало.","Everybody knows everybody. Cheap and warm, but few prospects."], soc:8, fam:8, carg:-0.15, save:0.03},
  oakland:{n:["Окленд, Калифорния","Oakland, California"], in:["Окленде","Oakland"], d:["Рядом появляются первые компьютерные фирмы, а ещё музыка и солнце.","The first computer companies are popping up nearby, plus music and sun."], cre:0.06, save:-0.02},
};
const CITY_KEYS=Object.keys(CITIES);
const NAMES_F=[["Дженнифер","Jennifer"],["Лиза","Lisa"],["Мишель","Michelle"],["Карен","Karen"],["Сьюзан","Susan"],["Линда","Linda"],["Донна","Donna"],["Синди","Cindy"],["Дебби","Debbie"],["Келли","Kelly"],["Эми","Amy"],["Тина","Tina"],["Николь","Nicole"],["Стефани","Stephanie"],["Джули","Julie"],["Лори","Laurie"],["Тереза","Teresa"],["Анджела","Angela"],["Бренда","Brenda"],["Шэрон","Sharon"]];
const KID_N=[["Эмили","Emily"],["Джейк","Jake"],["Сара","Sarah"],["Тайлер","Tyler"],["Эшли","Ashley"],["Райан","Ryan"],["Меган","Megan"],["Кевин","Kevin"],["Рэйчел","Rachel"],["Брэндон","Brandon"],["Хлоя","Chloe"],["Джастин","Justin"]];
const BIZ_IDEAS=[
  {acc:"сеть автомоек", nom:"Сеть автомоек", f:true, a:"a car wash chain", en:"The car wash chain"},
  {acc:"магазин компьютеров", nom:"Магазин компьютеров", f:false, a:"a computer store", en:"The computer store"},
  {acc:"пиццерию", nom:"Пиццерия", f:true, a:"a pizzeria", en:"The pizzeria"},
  {acc:"фирму по ремонту домов", nom:"Фирма по ремонту домов", f:true, a:"a home repair company", en:"The home repair company"},
  {acc:"видеопрокат", nom:"Видеопрокат", f:false, a:"a video rental store", en:"The video store"},
  {acc:"фитнес-клуб", nom:"Фитнес-клуб", f:false, a:"a fitness club", en:"The fitness club"},
];
const ideaA=i=>T(i.acc,i.a), ideaN=i=>T(i.nom,i.en), ideaV=(i,f,m,en)=>T(i.f?f:m,en);
const TR=(ru,en)=>ru.map((r,i)=>[r,en[i]]);
const TRACKS={
  none:    {base:0,     mult:0,   stress:6,  vuln:0,    ins:false, titles:TR(['без работы'],['unemployed'])},
  student: {base:3000,  mult:0,   stress:8,  vuln:0,    ins:false, titles:TR(['студент'],['student'])},
  factory: {base:11000, mult:0.9, stress:8,  vuln:0.32, ins:true,  titles:TR(['рабочий на конвейере','опытный рабочий','бригадир','мастер цеха','начальник цеха'],['assembly line worker','experienced worker','crew leader','shop foreman','plant supervisor'])},
  army:    {base:9500,  mult:1.3, stress:10, vuln:0,    ins:true,  titles:TR(['рядовой','сержант','лейтенант','капитан','майор','полковник'],['private','sergeant','lieutenant','captain','major','colonel'])},
  public:  {base:11500, mult:1.3, stress:9,  vuln:0.03, ins:true,  titles:TR(['патрульный полицейский','сержант полиции','детектив','капитан полиции','шеф полиции'],['patrol officer','police sergeant','detective','police captain','chief of police'])},
  teacher: {base:10500, mult:1.0, stress:7,  vuln:0.02, ins:true,  titles:TR(['учитель','старший учитель','завуч','директор школы'],['teacher','senior teacher','vice principal','school principal'])},
  service: {base:7500,  mult:0.9, stress:6,  vuln:0.25, ins:false, titles:TR(['официант','бармен','администратор','управляющий рестораном'],['waiter','bartender','shift manager','restaurant manager'])},
  trades:  {base:12000, mult:1.5, stress:6,  vuln:0.18, ins:true,  titles:TR(['подмастерье электрика','электрик','мастер-электрик','владелец бригады электриков'],['apprentice electrician','electrician','master electrician','owner of an electrical crew'])},
  sales:   {base:9000,  mult:2.6, stress:12, vuln:0.22, ins:true,  titles:TR(['продавец','торговый представитель','лучший продавец региона','директор по продажам','вице-президент по продажам'],['salesman','sales rep','top salesman in the region','sales director','VP of sales'])},
  office:  {base:10500, mult:2.0, stress:10, vuln:0.18, ins:true,  titles:TR(['младший клерк','специалист','менеджер','старший менеджер','директор отдела','вице-президент компании'],['junior clerk','specialist','manager','senior manager','department director','company vice president'])},
  tech:    {base:13000, mult:3.0, stress:12, vuln:0.18, ins:true,  titles:TR(['младший программист','программист','ведущий программист','руководитель разработки','технический директор'],['junior programmer','programmer','lead programmer','head of engineering','chief technology officer'])},
  pro:     {base:16000, mult:3.4, stress:14, vuln:0.04, ins:true,  titles:TR(['младший юрист','юрист','старший юрист','партнёр юридической фирмы'],['junior lawyer','lawyer','senior lawyer','law firm partner'])},
  creative:{base:5000,  mult:5.0, stress:6,  vuln:0.12, ins:false, titles:TR(['начинающий музыкант','музыкант в клубах','сессионный музыкант','известный музыкант','звезда эстрады'],['aspiring musician','club musician','session musician','well-known musician','pop star'])},
  biz:     {base:0,     mult:0,   stress:14, vuln:0,    ins:false, titles:TR(['владелец маленькой фирмы','владелец компании','глава растущей компании','крупный бизнесмен','бизнес-магнат'],['small business owner','company owner','head of a growing company','big businessman','business tycoon'])},
  retired: {base:0,     mult:0,   stress:2,  vuln:0,    ins:true,  titles:TR(['на пенсии'],['retired'])},
  rentier: {base:0,     mult:0,   stress:3,  vuln:0,    ins:true,  titles:TR(['рантье, живёт на свои капиталы'],['living off investments'])},
  prison:  {base:0,     mult:0,   stress:15, vuln:0,    ins:true,  titles:TR(['заключённый'],['prisoner'])},
};
const MODES={
  S:{n:["Короткая","Short"],  d:["12 ходов · ~25 минут","12 turns · ~25 minutes"]},
  M:{n:["Средняя","Medium"],  d:["20 ходов · ~45 минут","20 turns · ~45 minutes"]},
  L:{n:["Длинная","Long"],    d:["30 ходов · ~70 минут","30 turns · ~70 minutes"]},
};
const PCOL=['var(--p1)','var(--p2)','var(--p3)','var(--p4)','var(--p5)','var(--p6)','var(--p7)','var(--p8)'];

/* Карты судьбы: случайная особенность детства у каждого игрока */
const FATES=[
  {k:'aunt', n:["Богатая тётя","A rich aunt"], d:["Тётя из Чикаго иногда присылает деньги и обещает наследство.","Your aunt in Chicago sends money now and then and promises you an inheritance."], fx:p=>{ p.cash+=1500; p.later.push({age:40,key:'auntWill',data:{}}); }},
  {k:'asthma', n:["Астма","Asthma"], d:["С детства тяжело бегать, зато ты прочитал все книги в библиотеке.","Running has always been hard, but you read every book in the library."], fx:p=>{ ad(p,{hea:-10,edu:8}); }},
  {k:'jock', n:["Звезда школьной команды","High school sports star"], d:["Капитан футбольной команды. Тебя знает весь город.","Captain of the football team. The whole town knows you."], fx:p=>{ ad(p,{soc:10,hea:5,edu:-5}); }},
  {k:'nerd', n:["Отличник","Straight-A student"], d:["Лучшие оценки в школе, но на вечеринки тебя не звали.","Top grades in school, but nobody invited you to parties."], fx:p=>{ ad(p,{edu:12,soc:-5}); }},
  {k:'drunkdad', n:["Отец пьёт","Dad drinks"], d:["Тяжёлое детство закалило тебя, но оставило след.","A hard childhood made you tough, but it left a mark."], fx:p=>{ ad(p,{fam:-12}); p.tal.grit=Math.min(TAL_CAP,p.tal.grit+1); p.later.push({age:24,key:'dadGene',data:{}}); }},
  {k:'bigfam', n:["Пятеро братьев и сестёр","Five siblings"], d:["Дома всегда шумно, тесно и весело.","Home is always loud, crowded and fun."], fx:p=>{ ad(p,{fam:10,soc:4}); p.cash-=200; }},
  {k:'lucky', n:["Родился в рубашке","Born lucky"], d:["Тебе везёт с самого детства.","Luck has been on your side since you were a kid."], fx:p=>{ p.tal.luck=Math.min(TAL_CAP,p.tal.luck+1); }},
  {k:'only', n:["Единственный ребёнок","Only child"], d:["Родители вложили в тебя всё, что могли.","Your parents gave you everything they could."], fx:p=>{ ad(p,{fam:6}); p.cash+=600; }},
  {k:'immig', n:["Семья иммигрантов","Immigrant family"], d:["Бабушка до сих пор не говорит по-английски. Тебя с детства приучили много работать.","Grandma still speaks no English. You were raised to work hard."], fx:p=>{ p.tal.grit=Math.min(TAL_CAP,p.tal.grit+1); ad(p,{fam:6}); }},
  {k:'stutter', n:["Заикание","A stutter"], d:["Говорить на людях трудно, зато ты отлично рисуешь и сочиняешь.","Public speaking is hard, but you draw and write beautifully."], fx:p=>{ p.tal.cha=Math.max(0,p.tal.cha-1); p.tal.cre=Math.min(TAL_CAP,p.tal.cre+1); }},
  {k:'mentor', n:["Сосед-наставник","A mentor next door"], d:["Старый инженер с соседней улицы учил тебя всему, что знал.","An old engineer down the street taught you everything he knew."], fx:p=>{ ad(p,{edu:6,car:4}); }},
  {k:'mechanic', n:["Отец — механик","Dad is a mechanic"], d:["Ты с детства умеешь чинить всё, что ломается.","You have been fixing everything since you were a kid."], fx:p=>{ p.tal.body=Math.min(TAL_CAP,p.tal.body+1); p.cash+=300; }},
];

/* =========================================================
   МИР: кризисы и бумы случайны в каждой партии
   ========================================================= */
const WORLD_EV={
  recession:{bad:true, news:["Рецессия: по всей стране закрываются заводы и сокращают офисы.","Recession: factories are closing and offices are laying people off nationwide."], fx:w=>{w.mkt-=0.15;w.biz-=0.18;w.rec=true;w.house-=0.03;}},
  crash:{bad:true, news:["Обвал на бирже: акции за несколько дней потеряли треть стоимости.","Stock market crash: shares lost a third of their value in days."], fx:w=>{w.mkt-=0.32;w.biz-=0.05;}},
  housing:{bad:true, news:["Ипотечный кризис: цены на дома рухнули, банки разоряются.","Mortgage crisis: home prices collapsed and banks are failing."], fx:w=>{w.house-=0.22;w.mkt-=0.18;w.rec=true;w.biz-=0.1;}},
  epidemic:{bad:true, news:["Эпидемия нового гриппа: больницы переполнены, многие бизнесы закрыты.","A new flu epidemic: hospitals are full and many businesses are shut."], fx:w=>{w.epi=true;w.mkt-=0.12;w.biz-=0.15;}},
  oil:{bad:true, news:["Нефтяной шок: бензин подорожал вдвое, всё дорожает.","Oil shock: gas prices doubled and everything is getting pricier."], fx:w=>{w.oil=true;w.mkt-=0.08;w.biz-=0.08;}},
  bull:{bad:false, news:["Бычий рынок: акции растут весь год.","Bull market: stocks climb all year long."], fx:w=>{w.mkt+=0.25;}},
  tech:{bad:false, news:["Технологический бум: компьютерные компании нанимают всех подряд.","Tech boom: computer companies are hiring everyone they can find."], fx:w=>{w.mkt+=0.2;w.tech=true;w.biz+=0.08;}},
  hboom:{bad:false, news:["Бум недвижимости: цены на дома растут как на дрожжах.","Housing boom: home prices are shooting up."], fx:w=>{w.house+=0.1;}},
};
function genWorld(seed){
  const r=rngFor(seed,'world'); const W={};
  for(let y=1978;y<=2032;y++) W[y]={mkt:0,house:0.012,biz:0,r0:0,r1:0,rec:false,epi:false,oil:false,tech:false,ev:null,bad:false};
  const crises=[]; let t=0;
  while(crises.length<4 && t++<400){ const y=1980+Math.floor(r()*45); if(crises.every(c=>Math.abs(c-y)>=6)) crises.push(y); }
  const booms=[]; t=0;
  while(booms.length<3 && t++<400){ const y=1981+Math.floor(r()*43); if(crises.every(c=>Math.abs(c-y)>=2) && booms.every(c=>Math.abs(c-y)>=5)) booms.push(y); }
  const ct=['recession','crash','housing','epidemic','oil']; for(let i=ct.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [ct[i],ct[j]]=[ct[j],ct[i]]; }
  const bt=['bull','tech','hboom']; for(let i=bt.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [bt[i],bt[j]]=[bt[j],bt[i]]; }
  crises.forEach((y,i)=>{ WORLD_EV[ct[i]].fx(W[y]); W[y].ev=ct[i]; W[y].bad=true; });
  booms.forEach((y,i)=>{ WORLD_EV[bt[i]].fx(W[y]); W[y].ev=bt[i]; W[y].bad=false; if(bt[i]==='hboom' && W[y+1]) W[y+1].house+=0.06; });
  for(let y=1978;y<=2032;y++){ const w=W[y]; w.r0=0.035+(r()*2-1)*0.04+w.mkt*0.35; w.r1=0.06+(r()*2-1)*0.13+w.mkt; w.house+=(r()*2-1)*0.02; }
  return W;
}
