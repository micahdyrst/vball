/* ---------- Scrimmage: two teams from your own roster, stats for both sides ----------
   It uses the same event list as a live game. Scrimmages are kept apart from season stats. */
state.pm = state.pm && state.pm.ev ? state.pm : {on:false,names:['Team 1','Team 2'],t:[[],[]],ev:[],target:21,last:null};
state.practiceMatches = state.practiceMatches || []; state.savedTeams = state.savedTeams || [];
let pmMsg = '', pmUI = {sel:null,act:null,ask:null,out:null,sub:false,end:false,box:false};
const pmTeam = id => state.pm.t[0].includes(id) ? 0 : 1;
/* first five in each list are on the floor, the rest are on that team's bench */
function pmClean(){ const q = state.pm, seen = new Set(); q.t = q.t.map(l => l.map(id => { if (!id || !player(id) || seen.has(id)) return null; seen.add(id); return id; })); q.t = q.t.map(l => { const f = Array.from({length:5},(_,i) => l[i]||null), b = l.slice(5).filter(Boolean); while (f.includes(null) && b.length && q.on) f[f.indexOf(null)] = b.shift(); return [...f,...b]; }); }
function pmCompute(){ const q = state.pm, S = {}, sc = [0,0]; q.t.flat().filter(Boolean).forEach(id => S[id] = {stats:{},to:[],pf:[],shots:[]}); q.ev.forEach(e => { if (e.k === 'sub') return; const r = S[e.p] = S[e.p] || {stats:{},to:[],pf:[],shots:[]}; r.stats[e.k] = (r.stats[e.k]||0)+1; if (PTS[e.k]) sc[e.t] += PTS[e.k]; if (e.k === 'to') r.to.push(e.ty||'Not set'); if (e.k === 'pf') r.pf.push(e.ty||'Not set'); }); return {S,sc}; }
function pmApplyLists(lists){ state.pm.t = lists.map(l => [...l.slice(0,5),...Array(Math.max(0,5-l.length)).fill(null),...l.slice(5)]); }
function pmRandomTeams(){ const ids = state.players.map(p => p.id); for (let i = ids.length-1; i > 0; i--){ const j = Math.floor(Math.random()*(i+1)); [ids[i],ids[j]] = [ids[j],ids[i]]; } pmApplyLists([ids.filter((_,i) => i%2 === 0),ids.filter((_,i) => i%2 === 1)]); }
function pmBalancedTeams(){
  const avg = {}, rated = []; state.players.forEach(p => { const r = getPlayerDrillRecords(p.id).map(x => x.rating); if (r.length){ avg[p.id] = r.reduce((a,b) => a+b,0)/r.length; rated.push(avg[p.id]); } });
  const mean = rated.length ? rated.reduce((a,b) => a+b,0)/rated.length : 5, big = p => p.pos === 'Center' || p.pos === 'Power forward' ? 1 : 0;
  /* bigs are dealt out first so both teams get size, then everyone else, best to worst, 1-2-2-1 */
  const sorted = [...state.players].sort((a,b) => big(b)-big(a) || (avg[b.id]??mean)-(avg[a.id]??mean) || Math.random()-.5), L = [[],[]]; sorted.forEach((p,i) => L[[0,1,1,0][i%4]].push(p.id)); pmApplyLists(L); return rated.length;
}
function pmRecord(){ const q = state.pm, {S,sc} = pmCompute(); return {id:'pm'+Date.now(),date:todayStr(),names:[...q.names],score:sc,teams:[0,1].map(t => q.t[t].filter(id => id && player(id)).map(id => { const p = player(id); return {id,name:p.name,num:p.num,pos:p.pos,...S[id]}; }))}; }
function pmCardHTML(m,open){ return `<details class="match-card" ${open?'open':''}><summary><span class="mdate">${esc(niceDate(m.date))}</span><span class="mopp">${esc(m.names[0])} vs ${esc(m.names[1])}</span><span class="mscore">${m.score[0]}\u2013${m.score[1]}</span></summary><div class="match-body">${[0,1].map(t => `<h3>${esc(m.names[t])}, ${m.score[t]}</h3>${boxTable(m.teams[t],1)}`).join('')}</div></details>`; }
const pmHistory = skip => { const l = state.practiceMatches.filter(m => m.id !== skip).slice(-10).reverse(); return l.length ? `<div class="panel"><h2>Past scrimmages</h2>${l.map(m => pmCardHTML(m)).join('')}</div>` : ''; };
function pmSetup(){
  const q = state.pm, used = new Set(q.t.flat().filter(Boolean)), pool = state.players.filter(p => !used.has(p.id)), chip = (p,t,i) => `<button type="button" class="ms-chip pmc" data-sk="p" data-id="${esc(p.id)}" ${t != null ? `data-st="${t}"` : ''} data-pm="move" aria-label="${esc(p.name)}. Tap to move to ${t == null ? q.names[0] : t === 0 ? q.names[1] : 'the pool'}"><i style="background:${POS_COLOR[p.pos]||'#5d6f66'}"></i>${esc(statPlayerLabel(p))}</button>`;
  if (state.players.length < 2) return '<p>You need at least two players on the roster.</p><button type="button" class="btn go" data-go="roster">Add players</button>';
  return `<div class="ms-buttons">${[['bal','Balance the teams'],['rand','Random teams'],['clear','Start over']].map(([k,t]) => `<button class="btn alt" data-pm="${k}" type="button">${t}</button>`).join('')}</div>
    <p class="empty" role="status">${esc(pmMsg || 'Tap a player to move them between teams, or press and drag. The first five on each team start.')}</p>
    <div class="pmteams">${[0,1].map(t => `<div class="pmteam" data-sk="team" data-st="${t}" data-nodrag><label>Team name<input data-pm-name="${t}" value="${esc(q.names[t])}"></label><div class="pmlist">${q.t[t].filter(Boolean).map((id,i) => (i === 5 ? '<span class="empty pmb">Bench</span>' : '')+chip(player(id),t,i)).join('') || '<span class="empty">Nobody yet</span>'}</div></div>`).join('')}</div>
    ${pool.length ? `<div class="pmteam" data-sk="pool" data-nodrag><b>Not playing</b><div class="pmlist">${pool.map(p => chip(p)).join('')}</div></div>` : ''}
    <div class="row"><label>Play to<input data-pm-target type="number" min="0" max="100" value="${q.target||0}" style="width:110px"></label><span class="empty" style="align-self:center">Set it to 0 to play by time.</span></div>
    <button class="btn go" data-pm="start" type="button" style="margin-top:14px">Start scrimmage</button>
    <details class="pmsave"><summary>Save these teams for later</summary><div class="row"><label>Name<input id="teamSaveName" placeholder="e.g. Tuesday teams"></label><button class="btn alt" data-pm="tsave" type="button">Save teams</button></div>${state.savedTeams.length ? `<div class="row"><label>Saved teams<select id="teamLoad">${state.savedTeams.map(x => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('')}</select></label><button class="btn alt" data-pm="tload" type="button">Load</button><button class="btn alt" data-pm="tdel" type="button">Delete</button></div>` : ''}</details>`;
}
function pmLive(){
  const q = state.pm, U = pmUI, {S,sc} = pmCompute(), nm = id => statPlayerLabel(player(id)), a = U.ask, won = q.target && Math.max(...sc) >= q.target && sc[0] !== sc[1];
  const tile = id => { const p = player(id), s = line((S[id]||{}).stats), c = POS_COLOR[p.pos]; return `<button type="button" class="lgp" data-pm="pl" data-id="${esc(id)}" aria-pressed="${U.sel === id || U.out === id}" style="--pc:${c};--pt:${c === '#facc15' ? '#12281f' : '#fff'}"><i>${esc(p.num ?? p.name[0])}</i><b>${esc(p.name.split(' ')[0])}</b><span>${s.pts} pts</span></button>`; };
  const ask = a ? {ast:'Who got the assist?',reb:'Who got the rebound?',to:'What kind of turnover?',pf:'What kind of foul?'}[a.t] : U.sub ? (U.out ? `Who comes in for ${nm(U.out)}?` : 'Tap who comes out') : U.sel ? `${nm(U.sel)}: what happened?` : U.act ? `${STATS[U.act]}: who was it?` : 'Tap a player, then what happened';
  const chips = !a ? '' : a.t === 'ast' ? q.t[a.tm].slice(0,5).filter(id => id && id !== a.by).map(id => `<button type="button" class="ms-chip" data-pm="pl" data-id="${esc(id)}">${esc(nm(id))}</button>`).join('') : a.t === 'reb' ? '' : (a.t === 'to' ? TO_TYPES : FOUL_TYPES).map(t => `<button type="button" class="ms-chip" data-pm="ty" data-ty="${esc(t)}">${esc(t)}</button>`).join('');
  const last = q.ev[q.ev.length-1], undo = last ? `Undo: ${last.k === 'sub' ? 'substitution' : esc(player(last.p) ? player(last.p).name.split(' ')[0] : '')+' '+STATS[last.k].toLowerCase()}` : 'Nothing to undo';
  return `<div class="pmrow">${[0,1].map(t => { const b = q.t[t].slice(5).filter(Boolean); return `<div class="pmside"><div class="pmhead"><h2>${esc(q.names[t])}</h2><strong>${sc[t]}</strong></div><div class="lgfloor">${q.t[t].slice(0,5).filter(Boolean).map(tile).join('')}</div>${U.sub && U.out && pmTeam(U.out) === t ? `<div class="lgq">${b.map(id => `<button type="button" class="ms-chip" data-pm="in" data-id="${esc(id)}">${esc(nm(id))}</button>`).join('') || '<span class="empty">Nobody is on this bench.</span>'}</div>` : ''}</div>`; }).join('')}</div>
    <div class="lgright" aria-live="polite"><p class="lgsay">${esc(ask)}</p>${a ? `<div class="lgq">${chips}<button type="button" class="ms-chip ghost" data-pm="skip">${a.t === 'ast' ? 'No assist' : 'Skip'}</button></div>` : ''}
    <div class="lgacts six">${RAW.map(k => `<button type="button" class="lga ${PTS[k] ? 'mk' : k === 'to' || k === 'pf' ? 'bad' : ''}" data-pm="act" data-k="${k}" aria-pressed="${U.act === k}">${STATS[k].replace('ensive','.').replace('Missed free throw','Missed FT')}</button>`).join('')}</div></div>
    <div class="lgtools"><button type="button" class="btn alt lgundo" data-pm="undo" ${last ? '' : 'disabled'}>${undo}</button><button type="button" class="btn alt" data-pm="sub" aria-pressed="${U.sub}">${U.sub ? 'Done subbing' : 'Subs'}</button><button type="button" class="btn alt" data-pm="box" aria-expanded="${U.box}">Box score</button><button type="button" class="btn ${won || U.end ? 'go' : 'alt'}" data-pm="end">${U.end ? 'Tap again to save it' : won ? `${esc(q.names[sc[0] > sc[1] ? 0 : 1])} wins. Save it` : 'End scrimmage'}</button></div>
    ${U.box ? `<div class="panel">${[0,1].map(t => `<h3>${esc(q.names[t])}</h3>${boxTable(q.t[t].filter(id => id && player(id)).map(id => ({...player(id),stats:(S[id]||{}).stats||{}})),1)}`).join('')}</div>` : ''}`;
}
function pmRender(){
  const q = state.pm, el = $('#pmBody'); pmClean(); document.body.classList.toggle('pm-running',!!q.on);
  if (q.on) el.innerHTML = pmLive(); else if (q.last) el.innerHTML = pmCardHTML(q.last,true)+'<button class="btn go" data-pm="new" type="button" style="margin:12px 0 26px">New scrimmage</button>'+pmHistory(q.last.id); else el.innerHTML = pmSetup()+pmHistory();
}
function pmStat(k,id){ const q = state.pm, t = pmTeam(id); if (pmUI.ask && pmUI.ask.t === 'reb' && !k) k = t === pmUI.ask.tm ? 'or' : 'dr'; const e = {k,p:id,t}; q.ev.push(e); Object.assign(pmUI,{sel:k === 'ft' || k === 'fx' ? id : null,act:null,ask:state.askNext === false ? null : k === 'm2' || k === 'm3' ? {t:'ast',by:id,tm:t} : k === 'x2' || k === 'x3' ? {t:'reb',tm:t} : k === 'to' || k === 'pf' ? {t:k,e} : null}); tick(PTS[k] ? 700 : 560); save(); pmRender(); }
function pmSwap(out,inn){ const l = state.pm.t[pmTeam(out)], i = l.indexOf(out), j = l.indexOf(inn); if (i < 0 || j < 0) return; [l[i],l[j]] = [l[j],l[i]]; state.pm.ev.push({k:'sub',t:pmTeam(out),out,in:inn}); pmUI.out = null; save(); pmRender(); }
$('#pmBody').addEventListener('click',e => {
  const b = e.target.closest('[data-pm]'); if (!b || b.disabled) return; const q = state.pm, U = pmUI, k = b.dataset.pm, id = b.dataset.id;
  if (k === 'move'){ const t = b.dataset.st; q.t = q.t.map(l => l.map(x => x === id ? null : x).filter(Boolean)); if (t === undefined) q.t[0].push(id); else if (t === '0') q.t[1].push(id); save(); return pmRender(); }
  if (k === 'rand'){ pmRandomTeams(); pmMsg = 'Random teams made.'; } else if (k === 'bal'){ pmMsg = pmBalancedTeams() ? 'Split evenly by size and by your drill ratings.' : 'Split evenly by size. Rate players in Drills to balance by skill too.'; } else if (k === 'clear'){ q.t = [[],[]]; pmMsg = ''; }
  else if (k === 'tsave'){ const n = $('#teamSaveName').value.trim() || 'Teams '+(state.savedTeams.length+1); state.savedTeams.push({id:'t'+Date.now(),name:n,names:[...q.names],t:q.t.map(l => l.filter(Boolean))}); pmMsg = `Saved ${n}.`; }
  else if (k === 'tload'){ const s = state.savedTeams.find(x => x.id === $('#teamLoad').value); if (s){ q.names = [...s.names]; pmApplyLists(s.t); pmMsg = `Loaded ${s.name}.`; } } else if (k === 'tdel') state.savedTeams = state.savedTeams.filter(x => x.id !== $('#teamLoad').value);
  else if (k === 'start'){ if (!q.t[0].some(Boolean) || !q.t[1].some(Boolean)) pmMsg = 'Put at least one player on each team.'; else { q.t = q.t.map(l => l.filter(Boolean)); Object.assign(q,{on:true,ev:[],last:null}); pmMsg = ''; pmUI = {}; scrollTo(0,0); } }
  else if (k === 'new') q.last = null;
  else if (k === 'pl'){ if (U.sub){ U.out = U.out === id ? null : id; return pmRender(); } if (U.ask && U.ask.t === 'ast' && id !== U.ask.by && pmTeam(id) === U.ask.tm) return pmStat('ast',id); if (U.ask && U.ask.t === 'reb') return pmStat(null,id); if (U.act) return pmStat(U.act,id); U.ask = null; U.sel = U.sel === id ? null : id; return pmRender(); }
  else if (k === 'act'){ if (U.sel) return pmStat(b.dataset.k,U.sel); U.ask = null; U.act = U.act === b.dataset.k ? null : b.dataset.k; return pmRender(); }
  else if (k === 'in') return pmSwap(U.out,id); else if (k === 'ty'){ U.ask.e.ty = b.dataset.ty; U.ask = null; } else if (k === 'skip') U.ask = null;
  else if (k === 'sub'){ U.sub = !U.sub; U.out = null; U.sel = null; } else if (k === 'box') U.box = !U.box;
  else if (k === 'undo'){ const x = q.ev.pop(); if (x && x.k === 'sub'){ const l = q.t[x.t], i = l.indexOf(x.in), j = l.indexOf(x.out); if (i >= 0 && j >= 0) [l[i],l[j]] = [l[j],l[i]]; } U.ask = null; }
  else if (k === 'end'){ if (!U.end){ U.end = true; setTimeout(() => { if (pmUI.end){ pmUI.end = false; if (state.pm.on) pmRender(); } },4000); } else { const r = pmRecord(); if (q.ev.length) state.practiceMatches.push(r); Object.assign(q,{on:false,last:q.ev.length ? r : null,ev:[]}); pmUI = {}; } }
  save(); pmRender();
});
/* the pool, the two teams and every player can be dropped on */
dragify($('#pmBody'),'[data-sk]',() => true,(a,b) => { const q = state.pm, id = a.dataset.id; if (!id) return; let t = b.dataset.st, at = b.dataset.id; q.t = q.t.map(l => l.filter(x => x && x !== id)); if (t !== undefined){ const l = q.t[+t], i = at ? l.indexOf(at) : -1; if (i >= 0) l.splice(i,0,id); else l.push(id); } save(); pmRender(); });
$('#pmBody').addEventListener('input',e => { const q = state.pm, t = e.target; if (t.dataset.pmName !== undefined){ q.names[+t.dataset.pmName] = t.value || 'Team '+(+t.dataset.pmName+1); save(); } else if (t.hasAttribute('data-pm-target')){ q.target = Math.max(0,Math.min(100,+t.value||0)); save(); } });

/* ----- quick add: new players go straight onto the roster ----- */
document.querySelectorAll('.qa-pos').forEach(sel=>sel.innerHTML=$('#pPos').innerHTML);
function quickAdd(panel){
  const name=panel.querySelector('.qa-name').value.trim(), n=panel.querySelector('.qa-num').value.trim(), msg=panel.querySelector('.qa-msg');
  if(!name){ msg.textContent='Enter a name first.'; return; }
  const dup=n!==''&&state.players.some(p=>p.num===+n);
  state.players.push({id:'p'+Date.now()+Math.floor(Math.random()*100), name, num:n===''?null:+n, pos:panel.querySelector('.qa-pos').value});
  save(); panel.querySelector('.qa-name').value=''; panel.querySelector('.qa-num').value='';
  renderRoster(); renderLineup(); renderStats(); renderGameDay(); renderHome(); pmRender();
  document.querySelectorAll('.quick-add .qa-msg').forEach(m=>m.textContent='');
  msg.textContent=`${name} was added to the roster.`+(dup?' Another player already uses that number.':'');
}
document.addEventListener('click',e=>{ const b=e.target.closest('.qa-add'); if(b) quickAdd(b.closest('.quick-add')); });
document.addEventListener('keydown',e=>{ if(e.key==='Enter'&&e.target.classList&&e.target.classList.contains('qa-name')){ e.preventDefault(); quickAdd(e.target.closest('.quick-add')); } });
