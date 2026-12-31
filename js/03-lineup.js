/* ---------- Lineup ---------- */
// Slots are indexed 0-5 for positions 1-6. Court shows front row 4,3,2 and back row 5,6,1.
const ORDER = [3,2,1,4,5,0];
function renderLineup(){
  $('#lineupHint').textContent = state.players.length ? 'Pick a player for each position. Save named starting sixes so you can switch between formations.' : 'Add players on the Roster tab first.';
  const opts = id => '<option value="">Empty</option>' + state.players.map(p => `<option value="${p.id}" ${p.id===id?'selected':''}>${esc(p.num!=null?'#'+p.num+' ':'')}${esc(p.name)}</option>`).join('');
  $('#court').innerHTML = ORDER.map(i => `<div class="slot ${i===0?'server':''}"><b>Position ${i+1}</b><div class="ldot">${state.lineup[i] && player(state.lineup[i]) ? jerseyHTML(player(state.lineup[i])) : '<span class="circ none"></span>'}</div><select data-slot="${i}" aria-label="Position ${i+1}">${opts(state.lineup[i])}</select></div>`).join('');
  $('#rotNum').textContent = state.rot + 1;
  const select=$('#savedLineupSelect');
  select.innerHTML='<option value="">Current lineup (unsaved)</option>'+state.savedLineups.map(l=>`<option value="${esc(l.id)}" ${l.id===state.activeLineupId?'selected':''}>${esc(l.name)}</option>`).join('');
  $('#deleteLineup').disabled=!state.activeLineupId;
}
/* renderRotations() lives in js/27-rotation-court.js */
$('#savedLineupSelect').addEventListener('change',e=>{
  const saved=state.savedLineups.find(l=>l.id===e.target.value);
  if(!saved){state.activeLineupId=null;save();renderLineup();return;}
  state.lineup=[...saved.lineup];state.rot=0;state.activeLineupId=saved.id;
  save();renderLineup();renderRotations();renderMatch();$('#lineupMessage').textContent=`Loaded ${saved.name}.`;
});
$('#saveLineup').onclick=()=>{
  const name=$('#lineupName').value.trim();
  if(!name){$('#lineupMessage').textContent='Enter a name for this starting lineup.';$('#lineupName').focus();return;}
  if(state.lineup.filter(Boolean).length!==6 || new Set(state.lineup.filter(Boolean)).size!==6){$('#lineupMessage').textContent='Assign six different players before saving a starting lineup.';return;}
  const id='lineup-'+Date.now();
  state.savedLineups.push({id,name,lineup:[...state.lineup]});state.activeLineupId=id;
  save();renderLineup();$('#lineupName').value='';$('#lineupMessage').textContent=`Saved ${name}.`;
};
$('#deleteLineup').onclick=()=>{
  if(!state.activeLineupId)return;
  state.savedLineups=state.savedLineups.filter(l=>l.id!==state.activeLineupId);state.activeLineupId=null;
  save();renderLineup();$('#lineupMessage').textContent='Saved lineup deleted. Current court lineup was left unchanged.';
};
$('#court').addEventListener('change', e => {
  if (e.target.dataset.slot === undefined) return;
  const v = e.target.value || null;
  if (v) state.lineup = state.lineup.map(x => x === v ? null : x);
  state.lineup[+e.target.dataset.slot] = v;
  save(); renderLineup();renderRotations();renderMatch();
});
$('#rotate').onclick = () => {
  const o = state.lineup;
  state.lineup = [o[1],o[2],o[3],o[4],o[5],o[0]];
  state.rot = (state.rot + 1) % 6;
  save(); renderLineup();renderRotations();renderMatch();
};
$('#clearLineup').onclick = () => { state.lineup = [null,null,null,null,null,null]; state.rot = 0; state.activeLineupId=null; save(); renderLineup();renderRotations();renderMatch(); };
