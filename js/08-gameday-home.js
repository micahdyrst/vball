const niceDate=d=>{const x=new Date(d+'T12:00:00');return isNaN(x)?d:x.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});};
function renderGameDay(){
  $('#gameOpponent').value=state.gameInfo.opponent||'';$('#gameDate').value=state.gameInfo.date||'';$('#gameLocation').value=state.gameInfo.location||'';
  $('#gameHeroTitle').textContent=state.gameInfo.opponent?`Courtside vs ${state.gameInfo.opponent}`:'Game-day hub';
  $('#gameHeroSub').textContent=[state.gameInfo.date,state.gameInfo.location].filter(Boolean).join(', ')||'Set the match details, confirm your six, then start tracking.';
  $('#gameStartingSix').innerHTML=ORDER.map(slot=>{const p=player(state.lineup[slot]);return `<div class="starting-card"><span>Position ${slot+1}</span><b>${p?esc((p.num!=null?'#'+p.num+' ':'')+p.name):'Unassigned'}</b><span>${p?esc(p.pos):'No player selected'}</span></div>`;}).join('');
}
function renderHome(){
  {const list=state.players.map(p=>{
    if(!getPlayerDrillRecords(p.id).length)return {p,w:9999,msg:'Not evaluated yet'};
    const d=lastEval(p.id);if(!d)return null;const age=daysBetween(d,todayStr());
    return age>EVAL_DAYS?{p,w:age,msg:`Last evaluated ${age} days ago`}:null;}).filter(Boolean).sort((a,b)=>b.w-a.w);
  const el=$('#homeEval');
  if(el)el.innerHTML=!state.players.length?'<p class="empty">Add players on the Roster tab to track their development.</p>':list.length?list.slice(0,8).map(x=>`<div class="summary-item"><small>${esc(x.msg)}</small><b>${esc((x.p.num!=null?'#'+x.p.num+' ':'')+x.p.name)}</b></div>`).join('')+(list.length>8?`<p class="empty">+${list.length-8} more</p>`:''):`<p class="empty">Everyone has been evaluated in the last ${Math.round(EVAL_DAYS/7)} weeks.</p>`;}
  const ng=(typeof nextGame==='function'&&nextGame())||state.gameInfo||{},set=state.lineup.slice(0,6).filter(x=>player(x)).length;
  $('#homeGame').innerHTML=ng.opponent||ng.date?`<p class="hm-opp">${esc(ng.opponent?'vs '+ng.opponent:'Opponent not set')}</p><p class="hm-facts">${[ng.date?niceDate(ng.date):'No date yet',ng.location].filter(Boolean).map(esc).join(', ')}<br>${set===6?'Starting six is set':`${set} of 6 starters set`}</p><div class="row"><button class="btn alt" type="button" data-go="gameday">Match details</button><button class="btn alt" type="button" data-go="lineup">Edit lineup</button></div>`:'<p class="hm-facts">Nothing scheduled yet.</p><button class="btn alt" type="button" data-go="gameday">Add a match</button>';
  const last=[...state.seasonMatches].sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,5);
  $('#homeRecent').innerHTML=last.length?last.map(m=>{const r=m.winner==='Courtside'?'W':m.winner==='Opponent'?'L':'D';return`<button type="button" data-go="analytics" aria-label="${r==='W'?'Won':r==='L'?'Lost':'Tied'} against ${esc(m.opponent||'opponent')}, ${m.ourSets} to ${m.oppSets}"><i class="${r.toLowerCase()}">${r}</i><b>${esc(m.opponent||'Opponent')}</b><strong>${m.ourSets}\u2013${m.oppSets}</strong><span>${niceDate(m.date).replace(/^\w+, /,'')}</span></button>`;}).join(''):'<p class="empty">Finish a match and it shows up here.</p>';
}
$('#saveGameInfo').onclick=()=>{state.gameInfo={opponent:$('#gameOpponent').value.trim(),date:$('#gameDate').value,location:$('#gameLocation').value.trim()};match.opponent=state.gameInfo.opponent;match.date=state.gameInfo.date;save();renderGameDay();renderHome();renderMatch();};
$('#goStats').onclick=()=>showTab('stats');
