/* ---------- Practice planner (date, focus, notes, attendance) and drill suggestions ---------- */
function teamSkillSummary(){
  return PROFILE_SKILLS.map(skill=>{
    const per=state.players.map(p=>{const v=getPlayerDrillRecords(p.id).filter(r=>skill.categories.includes(r.category)).map(r=>r.rating);return {p,avg:v.length?v.reduce((a,b)=>a+b,0)/v.length:null};});
    const rated=per.filter(x=>x.avg!==null);
    return {skill,n:rated.length,avg:rated.length?rated.reduce((a,x)=>a+x.avg,0)/rated.length:null,low:rated.filter(x=>x.avg<(state.weakBelow||6)).map(x=>x.p),unrated:per.filter(x=>x.avg===null).map(x=>x.p)};
  });
}
/* Suggestions now live at the top of the Drills tab. Tapping one opens that drill. */
function renderRecs(){
  const el=$('#practiceRecs');if(!el)return;
  if(!state.players.length){el.innerHTML='<p class="empty">Add players on the Roster tab first.</p>';return;}
  const sum=teamSkillSummary().filter(x=>x.n>0).sort((a,b)=>a.avg-b.avg);
  if(!sum.length){el.innerHTML='<p class="empty">Rate players on drills below and this will suggest drills for the skills your team needs most.</p>';return;}
  const usage={};state.practicePlans.forEach(pl=>pl.drills.forEach(n=>usage[n]=(usage[n]||0)+1));
  const names=l=>l.slice(0,4).map(p=>esc(p.name)).join(', ')+(l.length>4?` +${l.length-4}`:'');
  el.innerHTML=sum.slice(0,2).map(x=>{
    const drills=visibleDrills().filter(d=>x.skill.categories.includes(d[1])).sort((a,b)=>(usage[a[0]]||0)-(usage[b[0]]||0)).slice(0,4);
    return `<div class="rec"><div><b>${x.skill.name}</b>, team average ${x.avg.toFixed(1)} / 10 (${x.n} rated)${x.low.length?`, <span class="down">${x.low.length} below ${state.weakBelow||6}</span>: ${names(x.low)}`:''}${x.unrated.length?`, <span class="empty">${x.unrated.length} not evaluated yet</span>`:''}</div><div class="rec-drills">${drills.map(d=>{const i=DRILLS.indexOf(d);return `<button type="button" class="rec-drill" data-rec="${i}">${esc(d[0])}<small>${esc(d[2])}</small></button>`;}).join('')||'<span class="empty">No drills for this skill in your library.</span>'}</div></div>`;
  }).join('');
}
{ const _rd=renderDrills; renderDrills=function(){ _rd(); renderRecs(); }; }
$('#practiceRecs').addEventListener('click',e=>{
  const b=e.target.closest('[data-rec]');if(!b)return;
  const i=+b.dataset.rec; drillSkill=DRILLS[i][1]; openDrill=i; renderDrills();
  const card=document.querySelector('#drillList details[open], #drillList .open'); if(card) card.scrollIntoView({block:'center',behavior:'smooth'});
});

const planMin=(plan,n)=>(plan.mins&&plan.mins[n])||10;
function planEffect(plan){
  if(!plan.date)return '';
  const skills=[...new Set(plan.drills.map(skillOfDrill).filter(Boolean))],out=[];
  skills.forEach(skill=>{
    const diffs=[];
    state.players.forEach(p=>{
      const ent=state.ratingLog.filter(e=>e.p===p.id&&e.t&&skillOfDrill(e.d)===skill);
      const b=ent.filter(e=>e.t<plan.date).map(e=>e.r),a=ent.filter(e=>e.t>plan.date).map(e=>e.r);
      if(b.length&&a.length)diffs.push(a.reduce((x,y)=>x+y,0)/a.length-b.reduce((x,y)=>x+y,0)/b.length);
    });
    if(diffs.length>=2){const m=diffs.reduce((x,y)=>x+y,0)/diffs.length;out.push(`${skill.name} ${m>=0?'+':''}${m.toFixed(1)} (${diffs.length} players)`);}
  });
  return out.length?`<p class="empty">Ratings since this practice: ${out.join(', ')}</p>`:'';
}
function renderPractice(){
  pmRender();
  if(typeof renderCalendar==='function')renderCalendar();
  $('#savedPractice').innerHTML=state.practicePlans.length?state.practicePlans.map((plan,i)=>({plan,i})).reverse().map(({plan,i})=>{
    const att=plan.att,pres=att?state.players.filter(p=>!att.absent.includes(p.id)).length:0,tot=plan.drills.reduce((n,x)=>n+planMin(plan,x),0);
    return `<div class="practice-entry"><b>${plan.date?niceDate(plan.date):'Date not set'}, ${esc((plan.focus||'').toLowerCase())}</b><p class="empty">${plan.duration} minutes${plan.drills.length?`, ${plural(plan.drills.length,'drill')}, planned ${tot} min`:''}</p>${plan.drills.length?`<p>${plan.drills.map(n=>esc(n)+' ('+planMin(plan,n)+' min)').join(', ')}</p>`:''}${plan.notes?`<p>${esc(plan.notes)}</p>`:''}${planEffect(plan)}<button type="button" class="btn alt tpl-btn" data-tpl="${i}">Use as template</button><details class="att"><summary>${att?`Attendance: ${pres} of ${state.players.length} present`:'Take attendance'}</summary><div class="att-list">${state.players.map(p=>`<label><input type="checkbox" data-attp="${p.id}" ${att&&att.absent.includes(p.id)?'':'checked'}> ${esc((p.num!=null?'#'+p.num+' ':'')+p.name)}</label>`).join('')||'<span class="empty">No players yet.</span>'}</div><button type="button" class="btn alt" data-attsave="${i}">Save attendance</button></details></div>`;
  }).join(''):'<p class="empty">No saved practices yet.</p>';
}
$('#savedPractice').addEventListener('click',e=>{
  const b=e.target.closest('[data-attsave]');if(!b)return;
  const plan=state.practicePlans[+b.dataset.attsave];if(!plan)return;
  plan.att={absent:[...b.closest('details').querySelectorAll('[data-attp]')].filter(x=>!x.checked).map(x=>x.dataset.attp)};
  save();renderPractice();if(selectedRosterPlayer)renderPlayerProfile(selectedRosterPlayer);
});
$('#savePractice').onclick=()=>{
  const duration=Math.max(15,Math.min(240,+$('#practiceDuration').value||90));
  state.practicePlans.push({date:$('#practiceDate').value, duration, focus:$('#practiceFocus').value, notes:$('#practiceNotes').value.trim(), drills:[]});
  save();$('#practiceNotes').value='';$('#practiceMessage').textContent='Practice saved.';renderPractice();
};
$('#clearPractice').onclick=()=>{$('#practiceNotes').value='';$('#practiceDate').value='';$('#practiceMessage').textContent='Cleared.';renderPractice();};
