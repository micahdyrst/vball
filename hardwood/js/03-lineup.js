/* ---------- Lineup: the starting five and the minutes plan ---------- */
const FIVE = ['Point guard','Shooting guard','Small forward','Power forward','Center'];
/* where each starter stands on the lineup court, in feet: x from the left sideline, y from the baseline */
const FIVE_AT = [[25,34],[44,24],[6,24],[33,9],[17,13]];
state.lineup = Array.from({length:5}, (_,i) => (state.lineup||[])[i] || null);
const lineupIds = () => state.lineup.filter(id => id && player(id));
/* fill empty spots by position first, then with whoever is left */
function autoFive(){
  const used = new Set(lineupIds()), take = f => { const p = state.players.find(x => !used.has(x.id) && f(x)); if (p) used.add(p.id); return p && p.id; };
  state.lineup = state.lineup.map((id,i) => id && player(id) ? id : take(p => p.pos === FIVE[i]) || null);
  state.lineup = state.lineup.map(id => id || take(() => true) || null);
}
/* the starting five standing on the floor. tap: each spot is a button (Home) */
function fiveCourt(tap){
  return `<div class="five">${HOOP.svg('','Your starting five on the court',41,'wood')}${state.lineup.map((id,i) => { const p = player(id), [x,y] = FIVE_AT[i], T = tap ? 'button type="button"' : 'div';
    return `<${T} class="c-p" style="left:${x*2}%;top:${(y/41*100).toFixed(1)}%" ${!tap ? '' : p ? `data-hc-p="${esc(p.id)}" aria-label="${esc(p.name)}, ${FIVE[i].toLowerCase()}"` : 'data-hc="lineup"'}>${p ? jerseyHTML(p) : `<span class="circ none"></span><span class="lbl">${POS_ABBR[FIVE[i]]}</span>`}</${tap ? 'button' : 'div'}>`; }).join('')}</div>`;
}
function renderLineup(){
  const ps = [...state.players].sort((a,b) => (a.num??999)-(b.num??999));
  $('#lineupHint').textContent = ps.length ? 'Choose who starts at each spot. Save as many lineups as you like and switch between them.' : 'Add players on the Roster tab first.';
  $('#court').innerHTML = fiveCourt();
  $('#lineupPick').innerHTML = FIVE.map((n,i) => `<label>${n}<select data-slot="${i}"><option value="">Nobody yet</option>${ps.map(p => `<option value="${esc(p.id)}" ${p.id===state.lineup[i]?'selected':''}>${esc((p.num!=null?'#'+p.num+' ':'')+p.name)}</option>`).join('')}</select></label>`).join('') + (ps.length && state.lineup.some(x => !x) ? '<button type="button" class="btn alt" id="fillFive">Fill the empty spots for me</button>' : '');
  $('#savedLineupSelect').innerHTML = '<option value="">Current lineup (unsaved)</option>' + state.savedLineups.map(l => `<option value="${esc(l.id)}" ${l.id===state.activeLineupId?'selected':''}>${esc(l.name)}</option>`).join('');
  $('#deleteLineup').disabled = !state.activeLineupId; renderSubPlan();
}
const lineupChanged = () => { save(); renderLineup(); if (typeof renderStats === 'function') renderStats(); };
$('#lineupPick').addEventListener('change', e => {
  if (e.target.dataset.slot === undefined) return; const v = e.target.value || null, i = +e.target.dataset.slot, was = state.lineup[i];
  state.lineup = state.lineup.map(x => v && x === v ? was : x); state.lineup[i] = v; state.activeLineupId = null; lineupChanged();
  const f = document.querySelector(`#lineupPick [data-slot="${i}"]`); if (f) f.focus();
});
$('#lineupPick').addEventListener('click', e => { if (e.target.id === 'fillFive'){ autoFive(); lineupChanged(); } });
$('#savedLineupSelect').addEventListener('change', e => {
  const s = state.savedLineups.find(l => l.id === e.target.value); state.activeLineupId = s ? s.id : null;
  if (s) state.lineup = Array.from({length:5}, (_,i) => player(s.lineup[i]) ? s.lineup[i] : null);
  lineupChanged(); $('#lineupMessage').textContent = s ? `Loaded ${s.name}.` : '';
});
$('#saveLineup').onclick = () => {
  const name = $('#lineupName').value.trim(), M = $('#lineupMessage');
  if (!name){ M.textContent = 'Give this lineup a name first.'; $('#lineupName').focus(); return; }
  if (lineupIds().length !== 5){ M.textContent = 'Choose five players before saving.'; return; }
  const id = 'lineup-' + Date.now(); state.savedLineups.push({id, name, lineup:[...state.lineup]}); state.activeLineupId = id;
  lineupChanged(); $('#lineupName').value = ''; M.textContent = `Saved ${name}.`;
};
$('#deleteLineup').onclick = () => { if (!state.activeLineupId) return; state.savedLineups = state.savedLineups.filter(l => l.id !== state.activeLineupId); state.activeLineupId = null; lineupChanged(); $('#lineupMessage').textContent = 'Deleted. The five on the court stayed the same.'; };
$('#clearLineup').onclick = () => { state.lineup = [null,null,null,null,null]; state.activeLineupId = null; lineupChanged(); };

/* ----- minutes plan: eight half-quarters. state.subPlan[playerId] is a string of 0s and 1s ----- */
state.subPlan = state.subPlan || {};
function renderSubPlan(){
  const el = $('#subPlan'); if (!el) return; const cols = [0,1,2,3,4,5,6,7];
  if (!state.players.length){ el.innerHTML = '<p class="empty">Add players first.</p>'; return; }
  const row = id => (state.subPlan[id] || '00000000').padEnd(8,'0').split(''), five = new Set(lineupIds());
  const ps = [...state.players].sort((a,b) => five.has(b.id)-five.has(a.id) || (a.num??999)-(b.num??999));
  const sum = cols.map(c => ps.reduce((n,p) => n + (+row(p.id)[c]), 0));
  el.innerHTML = `<div class="totals-scroll"><table class="subplan"><tr><th>Player</th>${[1,2,3,4].map(q => `<th colspan="2">Quarter ${q}</th>`).join('')}<th>Minutes</th></tr>${ps.map(p => { const r = row(p.id); return `<tr><td>${esc((p.num!=null?'#'+p.num+' ':'')+p.name.split(' ')[0])}</td>${cols.map(c => `<td class="${c%2?'':'q'}"><button type="button" data-sp="${esc(p.id)}" data-c="${c}" aria-pressed="${r[c]==='1'}" aria-label="${esc(p.name)}, quarter ${c/2+1|0}, ${c%2?'second':'first'} half"></button></td>`).join('')}<td>${r.filter(x => x==='1').length*4}</td></tr>`; }).join('')}<tr class="spsum"><td>On the floor</td>${sum.map((n,c) => `<td class="${c%2?'':'q'} ${n===5?'ok':n?'no':''}">${n}</td>`).join('')}<td></td></tr></table></div><div class="row"><button type="button" class="btn alt" data-spx="fill">Fill in a balanced plan</button><button type="button" class="btn alt" data-spx="clear">Clear</button></div>`;
}
/* starters open and close each half; everyone else shares the middle */
function balancedPlan(){
  const s = lineupIds(), b = state.players.map(p => p.id).filter(id => !s.includes(id)), out = {}; if (s.length < 5) return false;
  [...s,...b].forEach(id => out[id] = Array(8).fill('0')); let k = 0;
  for (let c = 0; c < 8; c++){ const rest = b.length ? [0,2,3,1,0,2,2,0][c] : 0, sit = new Set(); for (let i = 0; i < Math.min(rest,b.length); i++) sit.add(s[(c+i*2)%5]);
    s.filter(id => !sit.has(id)).forEach(id => out[id][c] = '1'); for (let i = 0; i < sit.size; i++) out[b[k++%b.length]][c] = '1'; }
  state.subPlan = Object.fromEntries(Object.entries(out).map(([id,a]) => [id,a.join('')])); return true;
}
$('#subPlan').addEventListener('click', e => {
  const b = e.target.closest('[data-sp]'), x = e.target.closest('[data-spx]');
  if (b){ const r = (state.subPlan[b.dataset.sp] || '00000000').split(''); r[+b.dataset.c] = r[+b.dataset.c] === '1' ? '0' : '1'; state.subPlan[b.dataset.sp] = r.join(''); save(); renderSubPlan(); const f = document.querySelector(`[data-sp="${b.dataset.sp}"][data-c="${b.dataset.c}"]`); if (f) f.focus({preventScroll:true}); }
  if (x){ if (x.dataset.spx === 'clear') state.subPlan = {}; else if (!balancedPlan()){ toast('Choose your starting five first.'); return; } save(); renderSubPlan(); }
});
