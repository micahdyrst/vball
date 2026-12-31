/* ---------- Game day and home ---------- */
function renderGameDay(){
  const g = state.gameInfo || {}; $('#gameOpponent').value = g.opponent||''; $('#gameDate').value = g.date||''; $('#gameLocation').value = g.location||'';
  $('#gameStartingSix').innerHTML = FIVE.map((n,i) => { const p = player(state.lineup[i]); return `<div class="starting-card"><span>${n}</span><b>${p ? esc(pName(p)) : 'Not set'}</b></div>`; }).join('');
}
function renderHome(){
  const list = state.players.map(p => { if (!getPlayerDrillRecords(p.id).length) return {p,w:9999,msg:'Not evaluated yet'}; const d = lastEval(p.id); if (!d) return null; const age = daysBetween(d,todayStr()); return age > EVAL_DAYS ? {p,w:age,msg:`Last evaluated ${age} days ago`} : null; }).filter(Boolean).sort((a,b) => b.w-a.w);
  $('#homeEval').innerHTML = !state.players.length ? '<p class="empty">Add players on the Roster tab to track how they develop.</p>' : list.length ? list.slice(0,8).map(x => `<div class="summary-item"><small>${esc(x.msg)}</small><b>${esc(pName(x.p))}</b></div>`).join('')+(list.length > 8 ? `<p class="empty">+${list.length-8} more</p>` : '') : `<p class="empty">Everyone has been evaluated in the last ${Math.round(EVAL_DAYS/7)} weeks.</p>`;
  const ng = nextGame() || state.gameInfo || {}, n = lineupIds().length;
  $('#homeGame').innerHTML = ng.opponent || ng.date ? `<p class="hm-opp">${esc(ng.opponent ? 'vs '+ng.opponent : 'Opponent not set')}</p><p class="hm-facts">${[ng.date ? niceDate(ng.date) : 'No date yet',ng.location].filter(Boolean).map(esc).join(', ')}<br>${n === 5 ? 'Starting five is set' : `${n} of 5 starters set`}</p><div class="row"><button class="btn alt" type="button" data-go="gameday">Game details</button><button class="btn alt" type="button" data-go="lineup">Edit lineup</button></div>` : '<p class="hm-facts">Nothing scheduled yet.</p><button class="btn alt" type="button" data-go="gameday">Add a game</button>';
  const last = [...state.seasonMatches].sort((a,b) => String(b.date).localeCompare(String(a.date))).slice(0,5);
  $('#homeRecent').innerHTML = last.length ? last.map(m => { const r = WL(m); return `<button type="button" data-go="analytics" aria-label="${r === 'W' ? 'Won' : r === 'L' ? 'Lost' : 'Tied'} against ${esc(m.opponent||'opponent')}, ${m.our} to ${m.opp}"><i class="${r === 'T' ? 'd' : r.toLowerCase()}">${r}</i><b>${esc(m.opponent||'Opponent')}</b><strong>${m.our}\u2013${m.opp}</strong><span>${niceDate(m.date).replace(/^\w+, /,'')}</span></button>`; }).join('') : '<p class="empty">Finish a game and it shows up here.</p>';
}
$('#saveGameInfo').onclick = () => { state.gameInfo = {opponent:$('#gameOpponent').value.trim(),date:$('#gameDate').value,location:$('#gameLocation').value.trim()}; if (!LG.live()) Object.assign(state.game,{opp:state.gameInfo.opponent,date:state.gameInfo.date,loc:state.gameInfo.location}); save(); renderGameDay(); renderHome(); toast('Game details saved'); };
$('#goStats').onclick = () => showTab('stats');
