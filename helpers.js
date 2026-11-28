'use strict';
/* =========================================================
   ПЕРСОНАЖ И ПОМОЩНИКИ
   ========================================================= */
function sanitizeBal(b){ const o={}; let s=0; SPHERES.forEach(x=>{ o[x.k]=clamp(Math.round(+((b||{})[x.k])||0),0,BAL_MAX); s+=o[x.k]; }); if(s!==BAL_TOTAL) return {car:3,fam:2,hea:2,soc:2,hob:1}; return o; }
function fateIndex(seed,idx){ const r=rngFor(seed,'fates'); const a=FATES.map((_,i)=>i); for(let i=a.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a[idx%a.length]; }
function newState(pl,idx,seed){
  const t={}; TALENTS.forEach(x=>t[x.k]=clamp(Math.round(+((pl.tal||{})[x.k])||0),0,TAL_MAX));
  const c=CITIES[pl.city]||CITIES.detroit;
  const p={
    idx, pid:pl.pid, name:String(pl.name||'Player').slice(0,20), city:CITIES[pl.city]?pl.city:'detroit',
    tal:t, bal:sanitizeBal(pl.bal), age:18, year:1978,
    st:{car:5, hea:clamp(62+t.body*5,0,100), hap:55, fam:clamp(55+(c.fam||0),0,100), soc:clamp(38+t.cha*4+(c.soc||0),0,100), edu:clamp(18+t.int*4,0,100), str:25},
    cash:400, inv:[0,0,0], house:0, mort:0, mortP:0, biz:0,
    track:'none', prevTrack:'none', degree:0,
    married:false, partner:null, exName:null, kids:0, kidBorn:[], divorces:0, marriages:0,
    flags:{}, later:[], bio:[], hist:[], risks:0, wins:0, losses:0, jobLosses:0, crises:0, pension78:0, lastIncome:0,
    fate:fateIndex(seed,idx), rng:Math.random
  };
  FATES[p.fate].fx(p);
  p.hist.push(snap(p));
  return p;
}
const F=(p,k)=>!!p.flags[k];
function setF(p,k,v=true){ p.flags[k]=v; }
function ad(p,d){ for(const k in d) p.st[k]=clamp(p.st[k]+d[k],0,100); }
const usd=(p,x)=>fmtUSD(x*INFL[p.year]);
const OK=t=>({t,k:'good'}), BAD=t=>({t,k:'bad'});
function roll(p,base,...tals){ let pr=base; tals.forEach(t=>pr+=(p.tal[t]-2)*0.06); return p.rng()<clamp(pr,0.05,0.95); }
function ch(p,base,...tals){ let pr=base; tals.forEach(t=>pr+=(p.tal[t]-2)*0.06); if(!tals.includes('luck')) pr+=(p.tal.luck-2)*0.025; pr=clamp(pr,0.05,0.95); p.risks++; const ok=p.rng()<pr; if(ok) p.wins++; else p.losses++; return ok; }
function later(p,years,key,data){ p.later.push({age:p.age+years,key,data:data||{}}); }
function bio(p,text){ p.bio.push({age:p.age,text:L(text)}); }
function pickName(r){ return L(NAMES_F[Math.floor(r()*NAMES_F.length)]); }
const IDLE_T=['none','student','biz','army','retired','rentier','prison'];
function job(p,t,keep){
  if(t===p.track) return;
  if(t==='none'){ if(p.track==='biz'){ if(p.biz>=1){ p.cash+=p.biz*12000*0.7; bio(p,["продал свой бизнес","sold his business"]); } p.biz=0; } p.prevTrack=p.track; p.track='none'; return; }
  if(!keep && !['none','student','prison'].includes(p.track)) p.st.car=Math.round(p.st.car*0.7);
  /* уходя из своего бизнеса на другую работу, игрок продаёт его, а не теряет */
  if(p.track==='biz' && t!=='biz'){ if(p.biz>0){ p.cash+=p.biz*12000*0.7; bio(p,["продал свой бизнес","sold his business"]); } p.biz=0; }
  p.track=t;
  if(t==='biz') setF(p,'everBiz');
  if(t==='army') setF(p,'army');
}
function toPrison(p,years){ if(p.track==='biz') p.biz=0; p.prevTrack=p.track; p.track='prison'; p.st.car=Math.round(p.st.car*0.5); setF(p,'jailed'); setF(p,'crime',false); later(p,years,'release'); ad(p,{hap:-15,fam:-10,soc:-8,str:15}); bio(p,["попал в тюрьму","went to prison"]); }
function titleFor(p){
  const TT=TRACKS[p.track];
  if(p.track==='biz'){ const lv=p.biz<1.5?0:p.biz<4?1:p.biz<9?2:p.biz<20?3:4; return L(TT.titles[lv]); }
  const n=TT.titles.length; return L(TT.titles[Math.min(n-1,Math.floor(p.st.car/100*n))]);
}
function titleUp(p){ const TT=TRACKS[p.track]; const n=TT.titles.length; return L(TT.titles[Math.min(n-1,Math.floor(p.st.car/100*n)+1)]); }
function income(p){
  const TT=TRACKS[p.track];
  if(p.track==='biz') return 5500*p.biz*(0.75+p.st.car/250);
  if(p.track==='retired') return p.pension78;
  if(p.track==='rentier'||p.track==='prison') return 0;
  let v=TT.base*(0.7+p.st.car/100*TT.mult)*(1+p.degree*0.1);
  if(p.track==='factory' && CITIES[p.city].fac) v*=1.1;
  if(F(p,'exCon')) v*=0.85;
  return v;
}
const kidsHome=p=>p.kidBorn.filter(y=>p.year-y<20).length;
function netWorth(p){ return p.cash+p.inv[0]+p.inv[1]+p.inv[2]+p.house-p.mort+(p.track==='biz'?p.biz*12000:0); }
function marry(p,name){ if(name) p.partner=name; if(!p.partner) p.partner=pickName(p.rng); p.married=true; p.marriages++; setF(p,'everMarried'); bio(p,["женился","got married"]); }
function addKid(p){ p.kids++; p.kidBorn.push(p.year); ad(p,{fam:4}); }
function divorce(p){
  p.married=false; p.divorces++; p.exName=p.partner; p.partner=null;
  if(p.cash>0) p.cash*=0.5; p.inv=p.inv.map(v=>v*0.5); p.house*=0.5; p.mort*=0.5; p.mortP*=0.5;
  ['rush','affair','kidConflict','wifeEdu'].forEach(k=>setF(p,k,false));
  ad(p,{fam:-18,hap:-15,str:10}); bio(p,["развёлся","got divorced"]);
}
function clearVices(p){ setF(p,'smoker',false); setF(p,'drinker',false); setF(p,'addict',false); setF(p,'quit'); }
function vices(p){ const v=[]; if(F(p,'smoker')) v.push(T('курение','smoking')); if(F(p,'drinker')) v.push(T('алкоголь','drinking')); if(F(p,'addict')) v.push(T('наркотики','drugs')); return v; }
function buyHouse(p,price){ const down=price*0.15; let hr=false; if(p.cash>=down){ p.cash-=down; p.mort+=price-down; } else { const pay=Math.max(0,p.cash); p.cash-=pay; p.mort+=price-pay; hr=true; setF(p,'highRate'); } p.house+=price; p.mortP=p.mort/25; return hr; }
function startBiz(p,cost,base){
  p.cash-=cost; const ok=ch(p,base+(CITIES[p.city].biz||0),'cre','int','grit');
  if(p.track==='biz'){ p.biz=clamp(p.biz*(ok?1.5:0.8),0.2,40); ad(p,ok?{car:6,hap:4,str:6}:{hap:-4,str:10}); return ok; }
  job(p,'biz'); p.st.car=Math.max(p.st.car,20);
  if(ok){ p.biz=2.2; ad(p,{car:8,hap:6,str:8}); } else { p.biz=0.7; ad(p,{hap:-4,str:12}); }
  return ok;
}
const sib=p=>FATES[p.fate].k!=='only';
function breakUp(p){ if(p.married){ divorce(p); return; } if(p.partner){ p.exName=p.partner; p.partner=null; ad(p,{hap:-8,fam:-6}); } }
const PUBLIC_T=['public','army','teacher'];
const studyLabel=p=>p.degree>=3?T('Пройти курсы повышения квалификации','Take advanced training courses'):p.degree>=2?T('Получить степень магистра по вечерам',"Earn a master's degree at night"):T('Получить высшее образование по вечерам','Get a degree at night school');
function study(p){
  if(p.degree>=3){ p.cash-=800; ad(p,{edu:6,car:6,str:4}); bio(p,["прошёл курсы повышения квалификации","took advanced training"]); return T('Ты прошёл курсы повышения квалификации. Начальство это оценило.','You completed advanced training. Your bosses noticed.'); }
  const cost=(F(p,'gibill')&&!F(p,'gibillUsed'))?0:1500; if(!cost) setF(p,'gibillUsed');
  p.cash-=cost;
  p.degree=p.degree<2?2:Math.min(3,p.degree+1);
  ad(p,{edu:12,str:6});
  const names=[['',''],['диплом колледжа','a college diploma'],['диплом бакалавра',"a bachelor's degree"],['степень магистра',"a master's degree"]];
  const dn=L(names[p.degree]);
  let extra='';
  if(['factory','service','army','trades','none'].includes(p.track)){ job(p,'office',true); p.st.car=Math.max(p.st.car,25); extra=T(` С дипломом ты перешёл в офис: теперь ты ${titleFor(p)}.`,` With the degree you moved to an office job: you are now a ${titleFor(p)}.`); }
  else if(p.degree>=3 && ['office','sales','teacher'].includes(p.track) && p.tal.int>=3){ job(p,'pro',true); p.st.car=Math.max(p.st.car,30); extra=T(' С новым дипломом тебя взяли в юридическую фирму.',' With the new degree a law firm hired you.'); }
  else { ad(p,{car:6}); extra=T(' Начальство это оценило.',' Your bosses noticed.'); }
  bio(p,[`получил ${names[p.degree][0]}`,`earned ${names[p.degree][1]}`]);
  return cost?T(`Ты учился по вечерам и получил ${dn}.${extra}`,`You studied at night and earned ${dn}.${extra}`):T(`Армия оплатила учёбу, и ты получил ${dn}.${extra}`,`The Army paid for school and you earned ${dn}.${extra}`);
}
function friendNames(G,p){
  /* в режиме «у каждого свой мир» другие игроки в жизни персонажа не появляются */
  const o=G.iso?[]:G.all.filter(q=>q!==p).map(q=>q.name);
  if(!o.length) return {real:false, many:true, cap:T('Твои старые друзья Майк и Тони','Your old friends Mike and Tony'), list:T('Майк и Тони','Mike and Tony')};
  const list=o.length>4?T(`${o.slice(0,3).join(', ')} и ещё ${o.length-3}`,`${o.slice(0,3).join(', ')} and ${o.length-3} more`):joinNames(o);
  return {real:true, many:o.length>1, list, cap:o.length===1?T(`Твой друг ${o[0]}`,`Your friend ${o[0]}`):T(`Твои друзья ${list}`,`Your friends ${list}`)};
}
const sameVar=(G,i,k)=>G.scen[i] && G.scen[i].vk===k;
/* общее дело: исход один на всех участников, шанс растёт с числом вложившихся */
function shared(G,tag,vk,optA,optB,p){
  const idx=G.iso?[p.idx]:G.all.map((q,i)=>i).filter(i=>sameVar(G,i,vk));
  const A=idx.filter(i=>G.picks[i].c===optA), B=optB>=0?idx.filter(i=>G.picks[i].c===optB):[];
  const real=G.n>1 && !G.iso;
  let pr=real?0.22+0.12*Math.min(A.length,4)+0.05*Math.min(B.length,4):0.42+(A.length?0.08:0);
  if(A.length){ const avg=A.reduce((s,i)=>{ const t=G.all[i].tal; return s+(t.int+t.cre+t.grit+t.cha)/4; },0)/A.length; pr+=(avg-2)*0.08; }
  if(real && !A.length) pr=0.12+0.05*Math.min(B.length,4);
  pr=clamp(pr,0.08,0.88);
  return {ok:G.shared(G.iso?tag+':'+p.idx:tag)<pr, A, B};
}
/* конкурс: все участники соревнуются, можно подставить соперников или объединиться */
function contest(G,p){
  const key=G.iso?p.idx:'all';
  G._contest=G._contest||{}; if(G._contest[key]) return G._contest[key];
  const idx=G.iso?[p.idx]:G.all.map((q,i)=>i).filter(i=>sameVar(G,i,'contest'));
  const base={}; idx.forEach(i=>{ const q=G.all[i], t=q.tal; base[i]=(t.int+t.cre+t.cha+t.grit)/4*10+q.st.car*0.3+rngFor(G.g.seed,'contest',G.round,i)()*25; });
  const sab=idx.filter(i=>G.picks[i].c===1);
  const caught=sab.filter(i=>rngFor(G.g.seed,'sab',G.round,i)()<0.35);
  const okSab=sab.filter(i=>!caught.includes(i));
  const score=i=>base[i]-15*okSab.filter(j=>j!==i).length;
  const entries=[];
  idx.forEach(i=>{ const c=G.picks[i].c; if((c===0||c===1) && !caught.includes(i)) entries.push({m:[i],s:score(i)}); });
  const team=idx.filter(i=>G.picks[i].c===2);
  if(team.length) entries.push({m:team, s:team.reduce((s,i)=>s+score(i),0)/team.length+10*(team.length-1), team:true});
  entries.push({m:[], npc:true, s:35+rngFor(G.g.seed,'npc',G.round,G.iso?p.idx:'')()*25});
  let win=entries[0]; entries.forEach(e=>{ if(e.s>win.s) win=e; });
  return G._contest[key]={win, caught, okSab, team};
}
