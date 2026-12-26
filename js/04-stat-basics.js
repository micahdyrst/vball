/* ---------- Match stats: one-screen courtside entry ---------- */
const STAT_ACTIONS = [['kill','Kill'],['ace','Ace'],['block','Block'],['dig','Dig'],['assist','Assist'],['error','Error']];
const DETAIL_ACTIONS = [['att','Attack try'],['srv','Serve in'],['r3','Pass 3'],['r2','Pass 2'],['r1','Pass 1'],['r0','Pass 0']];
function statActions(){ return state.detailed ? STAT_ACTIONS.concat(DETAIL_ACTIONS) : STAT_ACTIONS; }
let selPlayer = null, pendingAction = null;
const ERROR_TYPES = {
  Kill:['Attack out','Attack into net','Hit blocked out','Illegal back-row attack'],
  Ace:['Serve out','Serve into net','Foot fault','Wrong server'],
  Dig:['Shanked pass','Dig out of bounds','Free-ball control error','Coverage error'],
  Block:['Net touch','Over-the-net fault','Block out','Blocking assignment error'],
  Assist:['Double contact','Lift / carry','Set out of bounds','Poor set location']
};
const getStat = (id,k) => (state.stats[id] && state.stats[id][k]) || 0;
function statPlayerLabel(p){ return `${p.num != null ? '#'+p.num+' ' : ''}${p.name}`; }
function renderErrorSummary(){
  const rows=state.players.map(p=>{
    const events=(state.errorEvents||[]).filter(ev=>ev.playerId===p.id);
    const detail=events.length?events.map(ev=>`${ev.category}: ${ev.type}`).reduce((acc,x)=>{acc[x]=(acc[x]||0)+1;return acc;},{}):{};
    const text=Object.entries(detail).map(([label,n])=>`${label}${n>1?' ×'+n:''}`).join(' · ');
    return `<tr><td>${esc(statPlayerLabel(p))}</td><td>${events.length}</td><td>${text?esc(text):'<span class="empty">—</span>'}</td></tr>`;
  });
  $('#errorSummary').innerHTML=rows.length?`<div class="totals-scroll"><table><tr><th>Player</th><th>Errors</th><th>Error details</th></tr>${rows.join('')}</table></div>`:'<p class="empty">No players on the roster.</p>';
}
