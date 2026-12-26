/* ---------- Scout the opponent by jersey number ---------- */
let scoutSel = null;
function renderScout(){
  const el=$('#scoutChips'); if(!el) return;
  const nums=Object.keys(match.scout||{}).sort((a,b)=>a-b);
  el.innerHTML=nums.map(n=>{const s=match.scout[n];return `<button type="button" class="ms-chip ${scoutSel===n?'sel':''}" data-sn="${n}">#${n} · ${s.kill||0}K ${s.ace||0}A ${s.block||0}B ${s.error||0}E</button>`;}).join('')||'<span class="empty">No opponent numbers added yet.</span>';
  $('#scoutActions').innerHTML=[['kill','Kill'],['ace','Ace'],['block','Block'],['error','Error']].map(([k,l])=>`<button type="button" class="ms-act ${k==='error'?'err':''}" data-scout-act="${k}">${l}</button>`).join('');
  $('#scoutHint').textContent=scoutSel?`Selected #${scoutSel}. Tap what they did.`:'Tap a number first.';
}
function addScoutNumber(){
  const v=$('#scoutNum').value.trim(); if(v==='') return;
  const n=String(Math.max(0,Math.min(99,Math.floor(+v)||0)));
  match.scout[n]=match.scout[n]||{kill:0,ace:0,block:0,error:0}; scoutSel=n; $('#scoutNum').value=''; save(); renderScout();
}
function scoutAct(key){
  if(!scoutSel){ $('#scoutHint').textContent='Tap a number first.'; return; }
  if(match.ended){ askNewMatch(); return; }
  if(needServe()){ $('#scoutHint').textContent='First tap a score box to choose who is serving.'; return; }
  const s=match.scout[scoutSel]; s[key]=(s[key]||0)+1;
  let pt=false;
  if(state.autoScore!==false){ const h=match.history.length; awardPoint(key==='error'?'our':'opp'); pt=match.history.length>h; }
  match.scoutLog.push({num:scoutSel,key,pt}); state.undoLog.push('sc');
  save(); renderScout(); renderMatch(); renderStats();
}
function undoScout(){
  const l=match.scoutLog.pop(); if(!l) return;
  const s=match.scout[l.num]; if(s&&s[l.key]>0) s[l.key]--;
  if(l.pt) undoPointOnly();
  renderScout();
}
$('#scoutAdd').onclick=addScoutNumber;
$('#scoutNum').addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); addScoutNumber(); } });
$('#scoutChips').addEventListener('click',e=>{ const b=e.target.closest('[data-sn]'); if(!b) return; scoutSel=scoutSel===b.dataset.sn?null:b.dataset.sn; renderScout(); });
$('#scoutActions').addEventListener('click',e=>{ const b=e.target.closest('[data-scout-act]'); if(b) scoutAct(b.dataset.scoutAct); });
{ const _st=$('#scoutToggle').onclick; $('#scoutToggle').onclick=()=>{ _st(); renderScout(); }; }
/* season view: totals by opponent and jersey number */
function renderScoutSeason(){
  const el=$('#scoutSeason'); if(!el) return;
  const by={};
  state.seasonMatches.forEach(m=>{ if(!m.scout) return; const o=(m.opponent||'Opponent');
    Object.entries(m.scout).forEach(([n,s])=>{ const r=((by[o]=by[o]||{})[n]=by[o][n]||{kill:0,ace:0,block:0,error:0,m:0}); ['kill','ace','block','error'].forEach(k=>r[k]+=s[k]||0); r.m++; }); });
  const opps=Object.keys(by).sort();
  el.innerHTML=opps.length?opps.map(o=>`<h4 class="cost-h">${esc(o)}</h4><div class="totals-scroll"><table><tr><th>Jersey</th><th>Kills</th><th>Aces</th><th>Blocks</th><th>Errors</th><th>Matches</th></tr>${Object.entries(by[o]).sort((a,b)=>(b[1].kill+b[1].ace+b[1].block)-(a[1].kill+a[1].ace+a[1].block)).map(([n,r])=>`<tr><td>#${n}</td><td>${r.kill}</td><td>${r.ace}</td><td>${r.block}</td><td>${r.error}</td><td>${r.m}</td></tr>`).join('')}</table></div>`).join(''):'<p class="empty">Use the Scout panel during a match to track opponent players by jersey number. Totals by opponent will show here.</p>';
}
