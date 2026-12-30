/* ---------- Season schedule and practice calendar ---------- */
state.schedule = state.schedule || [];
const sortedSchedule = () => state.schedule.slice().sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999'));
function nextGame(){ const t=todayStr(); return sortedSchedule().find(g=>g.date&&g.date>=t&&!g.result)||null; }

/* A saved match fills in the schedule: same date first, then the same opponent within a week. */
function linkScheduleResult(m){
  const result={matchId:m.id,winner:m.winner,sets:`${m.ourSets}\u2013${m.oppSets}`};
  const opp=(m.opponent||'').trim().toLowerCase();
  let e=state.schedule.find(g=>!g.result&&g.date===m.date&&(!opp||(g.opponent||'').trim().toLowerCase()===opp||!g.opponent));
  if(!e) e=state.schedule.filter(g=>!g.result&&opp&&(g.opponent||'').trim().toLowerCase()===opp&&g.date&&Math.abs(daysBetween(g.date,m.date))<=7)[0];
  if(e){ e.result=result; if(!e.date) e.date=m.date; }
  else state.schedule.push({id:'g'+Date.now(),date:m.date,opponent:m.opponent,location:'',result});
}
function renderSchedule(){
  const el=$('#scheduleList'); if(!el) return;
  const t=todayStr(), list=sortedSchedule(), nx=nextGame();
  el.innerHTML=list.length?list.map(g=>{
    const r=g.result, chip=r?`<span class="mres ${r.winner==='Courtside'?'win':r.winner==='Draw'?'draw':'loss'}">${r.winner==='Courtside'?'W':r.winner==='Draw'?'D':'L'} ${esc(r.sets)}</span>`:(g.date&&g.date<t?'<span class="empty">no result saved</span>':(nx&&nx.id===g.id?'<span class="chip next">Next game</span>':'<span class="empty">upcoming</span>'));
    return `<div class="sch-row ${r?'done':''}"><b>${g.date?esc(niceDate(g.date)):'Date not set'}</b><span>vs ${esc(g.opponent||'TBD')}${g.location?` <small>${esc(g.location)}</small>`:''}</span>${chip}${r?'':`<button type="button" class="btn alt" data-sch-use="${g.id}">Start match</button>`}<button type="button" class="btn alt" data-sch-del="${g.id}" aria-label="Remove game">Remove</button></div>`;
  }).join(''):'<p class="empty">No games scheduled. Add your season above and results fill in as you save matches.</p>';
}
$('#schAdd').onclick=()=>{
  const date=$('#schDate').value, opp=$('#schOpp').value.trim(); if(!date&&!opp) return;
  state.schedule.push({id:'g'+Date.now(),date,opponent:opp,location:$('#schLoc').value.trim()});
  $('#schOpp').value='';$('#schLoc').value=''; save(); renderSchedule(); renderHome(); renderCalendar();
};
$('#scheduleList').addEventListener('click',e=>{
  const d=e.target.closest('[data-sch-del]'), u=e.target.closest('[data-sch-use]');
  if(d){ state.schedule=state.schedule.filter(g=>g.id!==d.dataset.schDel); }
  else if(u){ const g=state.schedule.find(x=>x.id===u.dataset.schUse); if(!g) return;
    state.gameInfo={opponent:g.opponent||'',date:g.date||'',location:g.location||''};
    if(!match.history.length&&!match.results.length){ match.opponent=g.opponent||''; match.date=g.date||''; } }
  else return;
  save(); renderSchedule(); renderGameDay(); renderHome(); renderMatch(); renderCalendar();
});
{ const _rg=renderGameDay; renderGameDay=function(){ _rg(); renderSchedule(); }; }

/* ----- practice calendar ----- */
let calMonth={y:new Date().getFullYear(),m:new Date().getMonth()};
function renderCalendar(){
  const el=$('#practiceCalendar'); if(!el) return;
  const first=new Date(calMonth.y,calMonth.m,1), days=new Date(calMonth.y,calMonth.m+1,0).getDate(), pad=first.getDay();
  const iso=d=>`${calMonth.y}-${String(calMonth.m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
  const ev={};
  state.practicePlans.forEach(p=>{ if(p.date)(ev[p.date]=ev[p.date]||{p:0,g:[]}).p++; });
  state.schedule.forEach(g=>{ if(g.date)(ev[g.date]=ev[g.date]||{p:0,g:[]}).g.push(g); });
  const sel=$('#practiceDate').value, today=todayStr();
  let cells=''; for(let i=0;i<pad;i++) cells+='<span></span>';
  for(let d=1;d<=days;d++){
    const k=iso(d), e=ev[k];
    cells+=`<button type="button" class="cal-day ${k===today?'today':''} ${k===sel?'sel':''}" data-cal="${k}" aria-label="${k}${e?`, ${e.p?e.p+' practice ':''}${e.g.length?e.g.length+' game':''}`:''}"><span>${d}</span><i class="cal-dots">${e&&e.p?'<em class="cal-dot p"></em>':''}${e&&e.g.length?'<em class="cal-dot g"></em>':''}</i></button>`;
  }
  const name=first.toLocaleString(undefined,{month:'long',year:'numeric'});
  el.innerHTML=`<div class="cal-head"><button type="button" class="btn alt" data-cal-nav="-1" aria-label="Previous month">&#9664;</button><b>${name}</b><button type="button" class="btn alt" data-cal-nav="1" aria-label="Next month">&#9654;</button></div><div class="cal-grid"><small>Sun</small><small>Mon</small><small>Tue</small><small>Wed</small><small>Thu</small><small>Fri</small><small>Sat</small>${cells}</div><p class="empty cal-legend"><em class="cal-dot p"></em> practice &nbsp; <em class="cal-dot g"></em> game &nbsp; Tap a day to plan a practice for it.</p><div id="calDay"></div>`;
}
function showCalDay(k){
  const pr=state.practicePlans.filter(p=>p.date===k), gm=state.schedule.filter(g=>g.date===k);
  $('#calDay').innerHTML=(pr.length||gm.length)?`<div class="cal-day-list"><b>${esc(k)}</b>${gm.map(g=>`<div>Match vs ${esc(g.opponent||'TBD')}${g.result?`, ${esc(g.result.sets)}`:''}</div>`).join('')}${pr.map(p=>`<div>Practice: ${esc(p.focus)}, ${p.drills.length} drills</div>`).join('')}</div>`:'';
}
$('#practiceCalendar').addEventListener('click',e=>{
  const n=e.target.closest('[data-cal-nav]'), d=e.target.closest('[data-cal]');
  if(n){ const m=calMonth.m+(+n.dataset.calNav); calMonth={y:calMonth.y+Math.floor(m/12),m:((m%12)+12)%12}; renderCalendar(); }
  else if(d){ $('#practiceDate').value=d.dataset.cal; renderCalendar(); showCalDay(d.dataset.cal); }
});
$('#practiceDate').addEventListener('change',renderCalendar);

/* ----- copy the last practice / use any saved practice as a template ----- */
function loadPlanIntoPlanner(plan){
  $('#practiceDuration').value=plan.duration||90; $('#practiceFocus').value=plan.focus; $('#practiceNotes').value=plan.notes||''; $('#practiceDate').value='';
  $('#practiceMessage').textContent='Practice copied. Pick a date, adjust anything you like, then save.';
  renderPractice(); $('#practiceDate').scrollIntoView({behavior:'smooth',block:'center'});
}
$('#copyLastPractice').onclick=()=>{ const p=state.practicePlans[state.practicePlans.length-1]; if(!p){ $('#practiceMessage').textContent='No saved practice to copy yet.'; return; } loadPlanIntoPlanner(p); };
$('#savedPractice').addEventListener('click',e=>{ const b=e.target.closest('[data-tpl]'); if(!b) return; const p=state.practicePlans[+b.dataset.tpl]; if(p) loadPlanIntoPlanner(p); });
$('#weakBelow').value=state.weakBelow||6;
$('#weakBelow').addEventListener('input',e=>{ state.weakBelow=Math.max(2,Math.min(9,+e.target.value||6)); save(); renderRecs(); });
