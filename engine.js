'use strict';
/* =========================================================
   ГОД ЖИЗНИ
   ========================================================= */
function yearTick(p,w,ev){
  p.year++; p.age++;
  const b=p.bal, C=CITIES[p.city];
  const say=(t,k)=>ev.push({y:p.year,t:L(t),k:k||''});
  const due=p.later.filter(x=>p.age>=x.age); p.later=p.later.filter(x=>p.age<x.age);
  due.forEach(x=>{ const fn=DELAYED[x.key]; if(!fn) return; const r=fn(p,x.data); if(r){ const o=typeof r==='string'?{t:r,k:''}:r; say(o.t,o.k); } });
  const TT=TRACKS[p.track], jailed=p.track==='prison';
  let dc=(b.car-2)*0.6+p.st.edu/100*0.8+(p.tal.grit-2)*0.2+(C.carg||0);
  if(dc>0) dc*=Math.max(0.15,1.15-p.st.car/100);
  if(p.track==='none'||jailed) dc=-1.5;
  if(p.track==='retired'||p.track==='rentier') dc=-0.3;
  if(p.age>60) dc-=0.6;
  ad(p,{car:dc});
  if(p.married) ad(p,{fam:(b.fam-2)*0.8+kidsHome(p)*0.15*(b.fam>=2?1:-1)-(jailed?2:0)});
  else ad(p,{fam:(b.fam-3)*0.4+(p.partner?0.3:0)-(jailed?1:0)});
  const dec=p.age<35?0.1:p.age<50?0.55:p.age<60?0.9:1.3;
  ad(p,{hea:(b.hea-2)*0.42-dec+(p.tal.body-2)*0.12-(F(p,'smoker')?1:0)-(F(p,'drinker')?0.7:0)-(F(p,'addict')?2:0)-(p.st.str>65?0.8:0)+(F(p,'sporty')?0.4:0)-(F(p,'injury')?0.2:0)});
  ad(p,{soc:(b.soc-2)*0.7-(p.age>45?0.25:0)-(jailed?1.5:0), edu:b.hob*0.2});
  const tgtS=22+TT.stress+(b.car-3)*6-(b.hea+b.hob+b.soc-5)*2.5+(p.cash<0?14:0)+kidsHome(p)*3-(p.tal.grit-2)*3+(F(p,'addict')?15:0)+(p.track==='none'?10:0)+(F(p,'bigHouse')&&p.mort>0?5:0)+(F(p,'crime')?10:0);
  p.st.str=clamp(p.st.str+(tgtS-p.st.str)*0.35,0,100);
  // деньги
  const inc=income(p); p.lastIncome=inc;
  const hh=inc*(p.married?(F(p,'wifeEdu')?1.6:1.45):1);
  let rate=0.22+(C.save||0)+(F(p,'thrifty')?0.06:0)-kidsHome(p)*0.045-(F(p,'addict')?0.12:0)-(F(p,'cityLife')?0.03:0)-(w.oil?0.04:0)+(b.car>=6?0.02:0)-(F(p,'sportscar')?0.02:0);
  if(!p.house) rate-=0.14;
  p.cash+=hh*rate;
  if(p.track==='none') p.cash+=2500;
  if(p.track==='rentier') p.cash-=9000;
  if(p.house>0 && p.mort>0){ const pay=Math.min(p.mort,p.mortP); p.cash-=pay+p.mort*(F(p,'highRate')?0.055:0.035); p.mort-=pay; }
  if(F(p,'rental')) p.cash+=1800;
  if(F(p,'retire') && inc>0){ p.inv[0]+=hh*0.05; p.cash-=hh*0.03; }
  for(let k=0;k<3 && p.cash<0;k++){ const take=Math.min(p.inv[k],-p.cash); p.inv[k]-=take; p.cash+=take; }
  if(p.cash<0) p.cash*=1.07;
  if(netWorth(p) < -Math.max(inc,6000)*3){
    if(p.house>0){ p.house=0; p.mort=0; p.mortP=0; setF(p,'rental',false); }
    p.cash=-Math.max(inc,6000)*0.5; ad(p,{hap:-12,str:10,soc:-4}); setF(p,'bankrupt'); bio(p,["объявил себя банкротом","declared bankruptcy"]);
    say(T('Долги стали неподъёмными. Ты объявил себя банкротом: банк забрал всё, что мог, остальное списали.','The debt became crushing. You declared bankruptcy: the bank took what it could and wrote off the rest.'),'bad');
  }
  p.inv[0]*=1+w.r0; p.inv[1]*=Math.max(0.3,1+w.r1);
  if(p.inv[2]>1){ const x=p.rng(); let r2=0.03+(p.rng()*2-1)*0.35+w.mkt*1.6; if(x<0.035){ r2=-0.9; say(T('Компания, в которую ты вложился, обанкротилась. Деньги сгорели.','A company you invested in went bankrupt. The money is gone.'),'bad'); } else if(x>0.97){ r2=3; say(T('Рискованная инвестиция выстрелила: вложения выросли вчетверо!','A risky investment paid off: it quadrupled!'),'good'); } p.inv[2]*=Math.max(0.02,1+r2); }
  if(p.house>0) p.house*=1+w.house;
  // бизнес
  if(p.track==='biz'){
    p.biz*=1+(b.car-3)*0.03+(p.tal.int+p.tal.cre+p.tal.grit-6)*0.012+(p.rng()-0.45)*0.22+w.biz;
    p.biz=clamp(p.biz,0.2,40);
    if(p.biz<0.45 && p.rng()<0.5){ say(T('Бизнес не выдержал и закрылся. Ты остался с долгами.','The business could not survive and closed. You are left with debt.'),'bad'); p.cash-=2000; p.biz=0; job(p,'none'); ad(p,{hap:-10,car:-8}); p.jobLosses++; bio(p,["потерял свой бизнес","lost his business"]); }
  }
  // кризисы
  if(w.rec||w.epi){
    let v=(TRACKS[p.track].vuln||0)*(1-p.st.car/250)*(F(p,'union')?0.5:1)*(p.degree>=2?0.8:1)+(F(p,'exCon')?0.05:0);
    if(p.track==='factory' && C.fac) v+=0.08;
    if(w.epi && (p.track==='service'||p.track==='creative')) v+=0.25;
    if(!IDLE_T.includes(p.track)){
      if(v>0 && p.rng()<v){ job(p,'none'); ad(p,{car:-6,hap:-8}); p.jobLosses++; bio(p,["потерял работу в кризис","lost his job in a crisis"]); say(T('Кризис ударил и по тебе: ты потерял работу.','The crisis hit you too: you lost your job.'),'bad'); }
      else p.crises++;
    }
  }
  if(w.epi) ad(p,{hea:-Math.max(1,6-p.tal.body)});
  if(w.tech && p.track==='tech'){ ad(p,{car:5}); p.cash+=2000; say(T('Технологический бум: тебе подняли зарплату и дали бонус.','Tech boom: you got a raise and a bonus.'),'good'); }
  if(p.track==='none' && p.age<64 && p.rng()<0.35+(p.tal.grit-2)*0.06+p.st.edu/300-(F(p,'exCon')?0.15:0)){
    const t=p.prevTrack && !IDLE_T.includes(p.prevTrack)?p.prevTrack:(p.degree>=2?'office':'service');
    job(p,t,true); ad(p,{car:-4}); say(T(`Ты нашёл новую работу: ${titleFor(p)}.`,`You found a new job: ${titleFor(p)}.`),'good');
  }
  // криминал
  if(F(p,'crime') && !jailed){ p.cash+=2000; if(p.rng()<0.09){ toPrison(p,3); say(T('За тобой пришли. Старые дела всплыли, и суд дал три года.','They came for you. Old crimes caught up with you, and the court gave you three years.'),'bad'); } }
  if(jailed && p.married && p.rng()<0.2){ divorce(p); say(T(`${p.exName} не стала ждать и подала на развод.`,`${p.exName} did not wait and filed for divorce.`),'bad'); }
  if(F(p,'gambler') && p.cash>0 && p.rng()<0.08){ p.cash*=0.85; say(T('Снова проигрался в казино.','Lost big at the casino again.'),'bad'); }
  if(F(p,'addict') && p.rng()<0.08+(p.tal.grit-2)*0.03){ setF(p,'addict',false); setF(p,'quit'); say(T('Ты сам справился с зависимостью. Самая трудная победа в жизни.','You beat the addiction on your own. The hardest win of your life.'),'good'); }
  if(p.married && !jailed){
    const risk=0.012+(p.st.fam<35?0.07:0)+(p.st.fam<20?0.08:0)+(F(p,'rush')?0.02:0)+(F(p,'affair')?0.04:0)+(F(p,'kidConflict')?0.03:0)+(F(p,'addict')?0.05:0)-(F(p,'therapy')?0.01:0);
    if(p.rng()<risk){ divorce(p); say(T(`Ты и ${p.exName} развелись. Пришлось делить имущество.`,`You and ${p.exName} got divorced and split everything.`),'bad'); }
  } else if(p.partner && !p.married && b.fam<=1 && p.rng()<0.2){ say(T(`${p.partner} ушла от тебя: ты совсем не уделял ей времени.`,`${p.partner} left you: you never made time for her.`),'bad'); p.partner=null; ad(p,{hap:-8}); }
  if(p.st.hea<28 && p.rng()<0.22){ ad(p,{hap:-8,car:-4,str:8}); p.cash-=TRACKS[p.track].ins?600:3500; setF(p,'illness'); say(T('Серьёзные проблемы со здоровьем: больница, операции, долгая реабилитация.','Serious health problems: hospital, surgery, a long recovery.'),'bad'); }
  if(p.st.hea<5) p.st.hea=5;
  if(!jailed && p.rng()<0.11) randomEvent(p,say);
  const nw=netWorth(p);
  const comfort=nw<=0?clamp(30+nw/400,0,30):30+70*nw/(nw+40000);
  const ic=100*inc/(inc+15000);
  const tgtH=0.22*p.st.fam+0.18*p.st.soc+0.18*p.st.hea+0.12*comfort+0.08*ic+0.1*p.st.car+b.hob*2.5-0.25*p.st.str+12+(p.married?4:0)+(F(p,'dog')?3:0)-(jailed?12:0);
  p.st.hap=clamp(p.st.hap+(tgtH-p.st.hap)*0.15,0,100);
}
function snap(p){ return {age:p.age, nw:netWorth(p)*INFL[p.year], hap:p.st.hap, hea:p.st.hea, car:p.st.car, fam:p.st.fam, soc:p.st.soc}; }

/* =========================================================
   СИМУЛЯЦИЯ: всё пересчитывается из выборов, одинаково на всех устройствах и в любом языке
   ========================================================= */
function slotsFor(m){ return SLOTS.filter(s=>s.m.includes(m)); }
function isCheckpoint(slots,r){ if(r===0||r>=slots.length-1) return false; const a=slots[r].year-1960, b=slots[r-1].year-1960; const d=Math.floor(a/10)*10; return d>=30 && Math.floor(b/10)*10<d; }
const useAlt=(seed,slot)=>!!slot.alt && rngFor(seed,'alt',slot.id)()<0.5;
function buildScenario(slot,p,ctx,r){
  const ok=x=>!x.cond||x.cond(p,ctx);
  /* если альтернативная ситуация не подходит игроку (например, солдату за океаном), берётся обычная */
  let v=[PRISON].concat(useAlt(ctx.g.seed,slot)?slot.alt:slot.v).find(ok);
  if(!v) v=[PRISON].concat(slot.v).find(ok);
  const vars=v.prep?v.prep(p,ctx,rngFor(ctx.g.seed,p.idx,r,'s')):{};
  const fn=x=>L(typeof x==='function'?x(p,ctx,vars):x);
  return {id:slot.id, vk:v.k, title:fn(v.title), text:fn(v.text), fact:L(slot.fact), o:v.o.map(o=>({...o,t:fn(o.t),h:fn(o.h),b:fn(o.b)})), vars, checkpoint:isCheckpoint(ctx.slots,r)};
}
function simulate(g){
  const slots=slotsFor(g.mode);
  const world=genWorld(g.seed);
  const S=g.order.map((pid,i)=>newState(g.players[pid],i,g.seed));
  const n=S.length, reveals=[];
  let R=slots.length, next=null;
  for(let r=0;r<slots.length;r++){
    const slot=slots[r];
    const ctx={g,round:r,slot,slots,world,all:S,n,iso:!!g.isolated};
    const scen=S.map(p=>buildScenario(slot,p,ctx,r));
    if(!g.order.every(pid=>((g.players[pid].picks)||[]).length>r)){ R=r; next=scen; break; }
    const picks=g.order.map(pid=>{ const pk=g.players[pid].picks[r]||{}; return {...pk, c:clamp(Math.round(+pk.c)||0,0,3)}; });
    const G={...ctx,scen,picks,cross:[],shared:tag=>rngFor(g.seed,'shared',r,tag)()};
    const rv={year:slot.year, age:slot.year-1960, players:[], world:[]};
    S.forEach((p,i)=>{
      p.rng=rngFor(g.seed,i,r,'c');
      const pk=picks[i], sc=scen[i];
      let balInfo=null;
      if(sc.checkpoint){ if(pk.bal) p.bal=sanitizeBal(pk.bal); if(pk.tp && p.tal[pk.tp]!==undefined && p.tal[pk.tp]<TAL_CAP) p.tal[pk.tp]++; balInfo={bal:{...p.bal}, tp:pk.tp||null}; }
      const opt=sc.o[pk.c];
      let res=opt.fx(p,G,sc.vars)||'';
      if(typeof res==='string') res={t:res,k:''};
      if(opt.b && !p.bio.some(x=>x.age===p.age && x.text===L(opt.b))) p.bio.push({age:p.age,text:L(opt.b)});
      rv.players.push({c:pk.c, label:opt.t, title:sc.title, out:L(res.t), kind:res.k, ev:[], bal:balInfo});
    });
    G.cross.forEach(c=>{ const q=S[c.to]; if(!q) return; if(c.cash) q.cash+=c.cash; if(c.car) ad(q,{car:c.car}); if(c.soc) ad(q,{soc:c.soc}); if(c.biz && q.track==='biz') q.biz=clamp(q.biz*c.biz,0.2,40); if(c.findJob && q.track==='none'){ const t=q.prevTrack&&!IDLE_T.includes(q.prevTrack)?q.prevTrack:'office'; job(q,t,true); } rv.players[c.to].ev.push({y:slot.year,t:L(c.t),k:c.k}); });
    const nextYear=r+1<slots.length?slots[r+1].year:slot.year;
    for(let y=slot.year+1;y<=nextYear;y++){
      const w=world[y];
      if(w.ev) rv.world.push({y, t:L(WORLD_EV[w.ev].news), k:w.bad?'bad':'good'});
      S.forEach((p,i)=>{ p.rng=rngFor(g.seed,i,y,'y'); yearTick(p,w,rv.players[i].ev); });
    }
    S.forEach((p,i)=>{ p.hist.push(snap(p)); rv.players[i].now={title:titleFor(p), fam:famText(p)}; });
    reveals.push(rv);
  }
  return {slots,S,reveals,R,next,total:slots.length};
}

/* описания состояния без цифр (цифры только в финале) */
function famText(p){
  let s=p.married?T(`женат, жена — ${p.partner}`,`married to ${p.partner}`):p.partner?T(`встречается с девушкой, её зовут ${p.partner}`,`dating ${p.partner}`):p.divorces?T('разведён','divorced'):T('холост','single');
  if(p.kids) s+=`, ${p.kids} ${pl(p.kids,['ребёнок','ребёнка','детей'],['child','children'])}`;
  return s;
}
function moneyText(p){ const w=netWorth(p); if(w<-500) return T('в долгах','in debt'); if(w<2500) return T('от зарплаты до зарплаты','paycheck to paycheck'); if(w<15000) return T('есть небольшие сбережения','some savings'); if(w<60000) return T('крепкий средний класс','solid middle class'); if(w<250000) return T('состоятельный человек','well-off'); return T('богач','rich'); }
function healthText(p){ const h=p.st.hea; return h>80?T('отличное','excellent'):h>62?T('хорошее','good'):h>45?T('бывало и лучше','could be better'):h>28?T('часто болеешь','often sick'):T('плохое','poor'); }
function moodText(p){ const h=p.st.hap; return h>78?T('счастлив','happy'):h>62?T('доволен жизнью','content'):h>45?T('по-разному','up and down'):h>30?T('часто грустно','often sad'):T('тоска','miserable'); }
function stressText(p){ const s=p.st.str; return s>70?T('на пределе','at the limit'):s>50?T('много стресса','a lot of stress'):s>30?T('терпимо','manageable'):T('спокойно','calm'); }

/* =========================================================
   ФИНАЛ
   ========================================================= */
function results(S){
  return S.map(p=>{
    const st=p.st, nw78=netWorth(p), nw=nw78*INFL[p.year];
    let le=62+st.hea*0.26+(p.tal.body-2)*0.8-(F(p,'smoker')?4:0)-(F(p,'drinker')?2:0)-(F(p,'addict')?5:0)+(F(p,'sporty')?2:0)+(p.married?1.5:0)+st.soc*0.03-st.str*0.05-(F(p,'heart')?3:0);
    le=Math.round(clamp(le,66,99));
    const wealth=nw78<=0?0:100*nw78/(nw78+150000);
    const balance=Math.min(st.hap,st.hea,st.fam,st.soc)/10;
    const score=0.22*st.hap+0.13*st.hea+0.13*st.fam+0.11*st.soc+0.14*st.car+0.17*wealth+0.10*st.edu+balance;
    return {p,nw,le,score,wealth,car:st.car,hap:st.hap,hea:st.hea,fam:st.fam,soc:st.soc,edu:st.edu,calm:100-st.str,luckR:p.wins-p.losses,risks:p.risks};
  });
}
const CATS=[
  {k:'score', n:["Прожил лучшую жизнь","Lived the best life"], s:["общий балл","overall score"], f:x=>Math.round(x.score)},
  {k:'nw',    n:["Богатство","Wealth"], s:["состояние в 2025","net worth in 2025"], f:x=>fmtShort(x.nw)},
  {k:'car',   n:["Карьера","Career"], s:["из 100","out of 100"], f:x=>Math.round(x.car)},
  {k:'hap',   n:["Счастье","Happiness"], s:["из 100","out of 100"], f:x=>Math.round(x.hap)},
  {k:'hea',   n:["Здоровье","Health"], s:["из 100","out of 100"], f:x=>Math.round(x.hea)},
  {k:'le',    n:["Проживёт до","Will live to"], s:["прогноз","forecast"], f:x=>x.le+T(' лет','')},
  {k:'fam',   n:["Семья","Family"], s:["из 100","out of 100"], f:x=>Math.round(x.fam)},
  {k:'soc',   n:["Друзья","Friends"], s:["из 100","out of 100"], f:x=>Math.round(x.soc)},
  {k:'edu',   n:["Образование","Education"], s:["из 100","out of 100"], f:x=>Math.round(x.edu)},
  {k:'calm',  n:["Спокойствие","Calm"], s:["меньше стресса","less stress"], f:x=>Math.round(x.calm)},
  {k:'luckR', n:["Везение","Luck"], s:["удачи минус неудачи","wins minus losses"], f:x=>(x.luckR>0?'+':'')+x.luckR},
  {k:'risks', n:["Риск","Risk"], s:["рискованных решений","risky decisions"], f:x=>x.risks},
];
function achievements(x){
  const p=x.p,a=[]; const A=(c,ru,en)=>{ if(c) a.push(T(ru,en)); };
  A(x.nw>=1e6,'Миллионер','Millionaire');
  A(x.nw<0,'Весь в долгах','Drowning in debt');
  A(F(p,'bankrupt'),'Пережил банкротство','Survived bankruptcy');
  A(F(p,'jailed'),'Сидел в тюрьме','Did time');
  A(F(p,'crime'),'Так и не завязал с криминалом','Never left the crime life');
  A(p.st.soc>=80,'Душа компании','Life of the party');
  A(p.st.hea>=80,'Железное здоровье','Iron health');
  A(p.married && p.kids>=2 && p.st.fam>=70,'Образцовый семьянин','Model family man');
  A(!F(p,'everMarried'),'Вечный холостяк','Eternal bachelor');
  A(p.marriages>=2,'Женат не в первый раз','Married more than once');
  A(p.divorces>=1,'Пережил развод','Survived divorce');
  A(F(p,'gambler'),'Азартный игрок','Gambler');
  A(p.wins>=4 && p.wins>p.losses,'Везунчик','Lucky dog');
  A(p.losses>=4 && p.losses>p.wins,'Вечно не везёт','Born unlucky');
  A(p.risks>=7,'Рисковый парень','Risk taker');
  A(p.degree>=3,'Магистр','Master\'s degree');
  A(p.degree===0 && p.st.car>=65,'Самоучка','Self-made');
  A(F(p,'everBiz'),'Предприниматель','Entrepreneur');
  A(F(p,'army'),'Ветеран армии','Army veteran');
  A(F(p,'star'),'Звезда','Star');
  A(p.crises>=3 && p.jobLosses===0,'Пережил все кризисы','Survived every crisis');
  A(p.jobLosses>=2,'Терял работу не раз','Lost his job more than once');
  A(F(p,'quit'),'Победил вредные привычки','Beat his bad habits');
  A(F(p,'grandpa'),'Дедушка','Grandpa');
  A(F(p,'council'),'Политик','Politician');
  A(F(p,'book'),'Писатель','Author');
  A(F(p,'lottery'),'Выиграл в лотерею','Lottery winner');
  A(F(p,'garageWin'),'Поверил в компьютеры','Believed in computers');
  A(F(p,'contestWin'),'Победитель конкурса','Contest winner');
  A(F(p,'snitch'),'Пойман на подставе','Caught cheating');
  A(F(p,'scammed'),'Жертва мошенника','Got scammed');
  A(F(p,'volunteer')||F(p,'charity')||F(p,'mentor'),'Помогал людям','Helped others');
  A(F(p,'heart'),'Пережил инфаркт','Survived a heart attack');
  return a;
}
function headline(x,rs){
  const p=x.p, nm=p.name; const many=rs.length>1;
  const lead=k=>many && rs.every(y=>y===x||x[k]>y[k]);
  if(lead('nw') && x.nw>=1e6) return T(`${nm}: из бедной семьи в миллионеры`,`${nm}: from a poor family to millionaire`);
  if(lead('hap')) return T(`${nm} — самый счастливый человек на своей улице`,`${nm} is the happiest man on his block`);
  if(lead('hea')) return T(`В 65 лет ${nm} бегает быстрее собственных внуков`,`At 65, ${nm} outruns his own grandkids`);
  if(lead('fam')) return T(`${nm}: «Главное богатство — моя семья»`,`${nm}: "My family is my greatest wealth"`);
  if(lead('car')) return T(`${nm} сделал карьеру, о которой мечтал в 18`,`${nm} built the career he dreamed of at 18`);
  if(lead('soc')) return T(`${nm} собрал на юбилей полгорода друзей`,`Half the town came to ${nm}'s birthday`);
  if(lead('edu')) return T(`${nm}: учиться никогда не поздно`,`${nm}: it is never too late to learn`);
  if(F(p,'jailed')) return T(`${nm}: падение и второй шанс`,`${nm}: a fall and a second chance`);
  if(x.nw<0) return T(`${nm}: жизнь в долгах, но не без приключений`,`${nm}: a life in debt, but never boring`);
  if(x.nw>=1e6) return T(`${nm} заработал миллион, начав с нуля`,`${nm} made a million starting from nothing`);
  return T(`${nm}: обычная жизнь обычного американца`,`${nm}: an ordinary life of an ordinary American`);
}
/* судьбы детей и эпилог */
const KID_F=[
  [["врач","a doctor"],["адвокат","a lawyer"],["инженер в космической компании","an engineer at a space company"],["основатель своей компании","the founder of a company"]],
  [["учитель","a teacher"],["программист","a programmer"],["медсестра","a nurse"],["полицейский","a police officer"],["архитектор","an architect"]],
  [["продавец","a salesperson"],["музыкант в баре","a bar musician"],["водитель грузовика","a truck driver"],["повар","a cook"]],
  [["до сих пор живёт у тебя в подвале","still living in your basement"],["ищет своё призвание уже 15 лет","still searching for a calling after 15 years"],["почти не звонит тебе","hardly ever calls you"]],
];
function kidFates(x,seed){
  const p=x.p, r=rngFor(seed,'kids',p.idx), out=[];
  for(let k=0;k<p.kids;k++){
    const nm=L(KID_N[Math.floor(r()*KID_N.length)]);
    const sc=p.st.fam*0.5+p.st.edu*0.15+x.wealth*0.2+(F(p,'proudParent')?15:0)-(F(p,'toughDad')?8:0)+r()*40;
    const tier=sc>72?0:sc>52?1:sc>34?2:3;
    const list=KID_F[tier]; out.push({nm, job:L(list[Math.floor(r()*list.length)]), tier});
  }
  return out;
}
function epilogue(x){
  const p=x.p;
  const mourners=Math.round(20+p.st.soc*2.5+p.st.fam*1.2+p.kids*15+(F(p,'council')?150:0)+(F(p,'star')?300:0));
  const cand=[['hap',x.hap],['hea',x.hea],['fam',x.fam],['soc',x.soc],['car',x.car],['nw',x.wealth]].sort((a,b)=>b[1]-a[1])[0][0];
  let ep;
  if(p.risks>=8) ep=T('Он рисковал и ни о чём не жалел.','He took risks and regretted nothing.');
  else if(cand==='nw') ep=T('Он заработал всё, кроме времени.','He earned everything except more time.');
  else if(cand==='hap') ep=T('Он умел радоваться каждому дню.','He knew how to enjoy every day.');
  else if(cand==='hea') ep=T('Он пробежал свой последний марафон.','He ran his last marathon.');
  else if(cand==='fam') ep=(p.married||p.kids)?T('Любимый муж, отец и дед.','Beloved husband, father and grandfather.'):T('Любимый сын и брат.','Beloved son and brother.');
  else if(cand==='car') ep=T('Он работал до последнего дня.','He worked until his very last day.');
  else ep=T('Друг всех, кто его знал.','A friend to everyone who knew him.');
  return T(`${p.name} прожил до ${x.le} лет. Проститься с ним пришли ${mourners} ${pl(mourners,['человек','человека','человек'],['person','people'])}. На надгробии написали: «${ep}»`,`${p.name} lived to ${x.le}. ${mourners} people came to say goodbye. His headstone reads: "${ep}"`);
}
