/* ---------- Multiple teams ----------
   The active team's data lives directly in `state`, exactly as before, so every other file works unchanged.
   Other teams are parked in state.teams.store until you switch to them. Switching saves, swaps and reloads. */
const TEAM_GLOBAL = ['teams','guideSeen'];
(function(){
  if (!state.teams || !state.teams.list || !state.teams.list.length)
    state.teams = {list:[{id:'t1',name:'My team'}], active:'t1', store:{}};
  state.teams.store = state.teams.store || {};
  if (!state.teams.list.some(t => t.id === state.teams.active)) state.teams.active = state.teams.list[0].id;
})();
const curTeam = () => state.teams.list.find(t => t.id === state.teams.active);
function teamSnapshot(){ const o={}; Object.keys(state).forEach(k => { if (!TEAM_GLOBAL.includes(k)) o[k]=state[k]; }); return o; }
function switchTeam(id){
  const T = state.teams; if (id === T.active) return;
  T.store[T.active] = teamSnapshot();
  Object.keys(state).forEach(k => { if (!TEAM_GLOBAL.includes(k)) delete state[k]; });
  const next = T.store[id]; delete T.store[id];
  if (next) Object.assign(state, next);
  T.active = id;
  save(); location.reload();
}
function teamMsg(t){ const m=$('#teamMsg'); if (m) m.textContent = t; }
function renderTeams(){
  const opts = state.teams.list.map(t => `<option value="${t.id}" ${t.id===state.teams.active?'selected':''}>${esc(t.name)}</option>`).join('');
  $('#teamSel').innerHTML = opts; $('#teamSide').innerHTML = opts;
  $('#teamName').value = curTeam().name;
  $('#teamDel').hidden = state.teams.list.length < 2;
}
$('#teamSel').onchange = e => switchTeam(e.target.value);
$('#teamSide').onchange = e => switchTeam(e.target.value);
$('#teamRename').onclick = () => {
  const n = $('#teamName').value.trim(); if (!n){ $('#teamName').focus(); return; }
  curTeam().name = n; save(); renderTeams(); teamMsg('Renamed to ' + n + '.');
};
$('#teamAdd').onclick = () => {
  const T = state.teams; let n = $('#teamName').value.trim();
  if (!n || n === curTeam().name) n = 'Team ' + (T.list.length + 1);
  const id = 't' + Date.now();
  T.list.push({id, name:n});
  const seed = {};
  if ($('#teamCopy').checked) seed.players = state.players.map(p => ({...p}));
  T.store[id] = seed;
  switchTeam(id);
};
let teamDelArm = 0;
$('#teamDel').onclick = () => {
  const T = state.teams;
  if (T.list.length < 2) return;
  const others = T.list.filter(t => t.id !== T.active);
  if (Date.now() - teamDelArm > 4000){
    teamDelArm = Date.now();
    teamMsg('Tap Delete team again within 4 seconds to permanently delete "' + curTeam().name + '" and all of its data. Export a backup first if unsure.');
    return;
  }
  // delete the active team: move to another team first, then drop this one's data
  const gone = T.active;
  T.list = T.list.filter(t => t.id !== gone);
  const next = others[0].id;
  Object.keys(state).forEach(k => { if (!TEAM_GLOBAL.includes(k)) delete state[k]; });
  Object.assign(state, T.store[next] || {}); delete T.store[next];
  T.active = next; save(); location.reload();
};
renderTeams();
