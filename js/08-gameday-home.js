function renderGameDay(){
  $('#gameOpponent').value=state.gameInfo.opponent||'';$('#gameDate').value=state.gameInfo.date||'';$('#gameLocation').value=state.gameInfo.location||'';
  $('#gameHeroTitle').textContent=state.gameInfo.opponent?`Courtside vs ${state.gameInfo.opponent}`:'Game-day hub';
  $('#gameHeroSub').textContent=[state.gameInfo.date,state.gameInfo.location].filter(Boolean).join(' · ')||'Set the match details, confirm your six, then start tracking.';
  $('#gameStartingSix').innerHTML=ORDER.map(slot=>{const p=player(state.lineup[slot]);return `<div class="starting-card"><span>Position ${slot+1}</span><b>${p?esc((p.num!=null?'#'+p.num+' ':'')+p.name):'Unassigned'}</b><span>${p?esc(p.pos):'No player selected'}</span></div>`;}).join('');
}
function renderHome(){
  {const list=state.players.map(p=>{
    if(!getPlayerDrillRecords(p.id).length)return {p,w:9999,msg:'Not evaluated yet'};
    const d=lastEval(p.id);if(!d)return null;const age=daysBetween(d,todayStr());
    return age>EVAL_DAYS?{p,w:age,msg:`Last evaluated ${age} days ago`}:null;}).filter(Boolean).sort((a,b)=>b.w-a.w);
  const el=$('#homeEval');
  if(el)el.innerHTML=!state.players.length?'<p class="empty">Add players on the Roster tab to track their development.</p>':list.length?list.slice(0,8).map(x=>`<div class="summary-item"><small>${esc(x.msg)}</small><b>${esc((x.p.num!=null?'#'+x.p.num+' ':'')+x.p.name)}</b></div>`).join('')+(list.length>8?`<p class="empty">+${list.length-8} more</p>`:''):`<p class="empty">Everyone has been evaluated in the last ${Math.round(EVAL_DAYS/7)} weeks.</p>`;}
  const wins=state.seasonMatches.filter(m=>m.winner==='Courtside').length,losses=state.seasonMatches.filter(m=>m.winner==='Opponent').length;
  $('#homePlayers').textContent=state.players.length;$('#homeRecord').textContent=`${wins}–${losses}`;
  const all=visibleDrills();$('#homeDrills').textContent=all.length;$('#homeFavorites').textContent=state.favoriteDrills.filter(n=>all.some(d=>d[0]===n)).length;
  const ng=(typeof nextGame==='function'&&nextGame())||state.gameInfo;
  $('#homeGame').innerHTML=[['Opponent',ng.opponent||'Not set'],['Date',ng.date||'Not set'],['Location',ng.location||'Not set']].map(([k,v])=>`<div class="summary-item"><small>${k}</small><b>${esc(v)}</b></div>`).join('');
}
$('#saveGameInfo').onclick=()=>{state.gameInfo={opponent:$('#gameOpponent').value.trim(),date:$('#gameDate').value,location:$('#gameLocation').value.trim()};match.opponent=state.gameInfo.opponent;match.date=state.gameInfo.date;save();renderGameDay();renderHome();renderMatch();};
$('#goStats').onclick=()=>showTab('stats');
