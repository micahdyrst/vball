/* ---------- Flow: fewer taps, less setup, quick payoff ---------- */
const firstName = id => { const p = player(id); return p ? p.name.split(' ')[0] : 'player'; };

/* Start a live game from a scheduled one */
function startFromGame(g){
  state.gameInfo = {opponent:g.opponent || '', date:g.date || '', location:g.location || ''};
  if (!LG.live()) Object.assign(state.game,{opp:g.opponent||'',date:g.date||'',loc:g.location||''});
  save(); renderGameDay(); showTab('stats');
}

/* 5. Home: one clear next step */
function renderNext(){
  const home = $('#home'); if (!home) return;
  let c = $('#nextCard');
  if (!state.players.length){ if (c) c.remove(); return; }
  const t = todayStr(), live = LG.live();
  const ng = typeof nextGame === 'function' ? nextGame() : null;
  const soon = ng && daysBetween(t, ng.date) <= 3;
  const unatt = [...state.practicePlans].reverse().find(p => p.date && p.date <= t && !p.att);
  const plannedSoon = state.practicePlans.some(p => p.date && p.date >= t && daysBetween(t, p.date) <= 3);
  let title, sub, label, act, alt = null;
  if (live){ const [a,b,q] = LG.score(); title = 'Game in progress' + (state.game.opp ? ' vs ' + state.game.opp : ''); sub = `${q}, ${a}\u2013${b}`; label = 'Continue tracking'; act = () => showTab('stats'); }
  else if (soon){ title = `Game ${ng.date === t ? 'today' : 'on ' + niceDate(ng.date)}${ng.opponent ? ' vs ' + ng.opponent : ''}`; sub = ng.location || 'Your lineup and game details are filled in for you.'; label = 'Start game'; act = () => startFromGame(ng); }
  else if (unatt){ title = 'Take attendance for ' + niceDate(unatt.date); sub = 'It takes a few seconds and shows up in each player\u2019s profile.'; label = 'Take attendance'; act = () => { showTab('practice'); showSub('practice','Saved practices'); }; }
  else if (!plannedSoon){ title = 'Plan your next practice'; sub = typeof teamSkillSummary === 'function' && teamSkillSummary().some(x => x.n) ? 'Build one around your team\u2019s weakest skill in one tap.' : 'Pick a date and a focus.'; label = 'Plan a practice'; act = () => { showTab('practice'); showSub('practice','Plan'); }; }
  else { title = 'Next practice is planned'; sub = ng ? `Next game: ${niceDate(ng.date)}${ng.opponent ? ' vs ' + ng.opponent : ''}.` : 'Add your game schedule so it shows up here.'; label = ng ? 'Open game day' : 'Open schedule'; act = () => { showTab('gameday'); showSub('gameday', ng ? 'Game day' : 'Schedule'); }; }
  if (!c){ c = document.createElement('div'); c.id = 'nextCard'; c.className = 'next-card'; home.prepend(c); }
  c.innerHTML = `<div><span class="next-kicker">What\u2019s next</span><strong>${esc(title)}</strong><span>${esc(sub)}</span></div><div class="row"><button class="btn go" id="nextGo" type="button">${esc(label)}</button></div>`;
  $('#nextGo').onclick = act;
}
{ const _rh = renderHome; renderHome = function(){ const r = _rh.apply(this, arguments); renderNext(); return r; }; }
renderNext();

/* 6. Search: players, drills, matches, practices */
(function(){
  function open(){
    if ($('#searchModal') || document.body.classList.contains('as-player')) return;
    const d = document.createElement('div'); d.id = 'searchModal'; d.className = 'pm-modal';
    d.innerHTML = `<div class="ms-panel wide" role="dialog" aria-label="Search"><input id="searchBox" type="search" placeholder="Search players, drills, lessons, games" autocomplete="off" style="width:100%"><div id="searchOut" class="search-out"></div><div class="row"><button class="btn alt" id="searchClose" type="button">Close</button></div></div>`;
    document.body.appendChild(d);
    const box = $('#searchBox'), out = $('#searchOut'); box.focus();
    const close = () => d.remove();
    d.addEventListener('click', e => { if (e.target === d || e.target.id === 'searchClose') close(); });
    d.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    const go = {
      player: id => { showTab('roster'); showSub('roster','Roster'); renderPlayerProfile(id); },
      drill: n => { showTab('drills'); setTimeout(() => { const el = [...document.querySelectorAll('#drillList .drill, #drillList details')].find(x => x.textContent.includes(n)); if (el){ if (el.tagName === 'DETAILS') el.open = true; const dd = el.closest('details'); if (dd) dd.open = true; el.scrollIntoView({block:'center'}); } }, 60); },
      match: () => { showTab('analytics'); showSub('analytics','Games'); },
      practice: () => { showTab('practice'); showSub('practice','Saved practices'); }
    };
    function run(){
      const q = box.value.trim().toLowerCase();
      if (!q){ out.innerHTML = '<p class="empty">Type a name, a drill, a lesson, an opponent or a date.</p>'; return; }
      const rows = [];
      state.players.filter(p => (p.name + ' ' + (p.num ?? '') + ' ' + p.pos).toLowerCase().includes(q)).slice(0,8).forEach(p => rows.push(['Player', `${p.num != null ? '#' + p.num + ' ' : ''}${p.name}`, p.pos, () => go.player(p.id)]));
      DRILLS.filter(x => (x[0] + ' ' + x[1]).toLowerCase().includes(q)).slice(0,8).forEach(x => rows.push(['Drill', x[0], x[1] + ', ' + x[2], () => go.drill(x[0])]));
      VIDEOS.filter(v => (v.n + ' ' + v.d + ' video').toLowerCase().includes(q)).forEach(v => rows.push(['Video', v.n, v.d, () => LS.open(v.id)]));
      LESSONS.filter(l => (l.n + ' ' + l.g + ' lesson').toLowerCase().includes(q)).slice(0,6).forEach(l => rows.push(['Lesson', l.n, l.g, () => LS.open(l.id)]));
      state.seasonMatches.filter(m => ((m.opponent || '') + ' ' + (m.date || '')).toLowerCase().includes(q)).slice(0,6).forEach(m => rows.push(['Game', 'vs ' + (m.opponent || 'Opponent'), `${niceDate(m.date)}, ${m.our}\u2013${m.opp}`, go.match]));
      state.practicePlans.filter(p => ((p.focus || '') + ' ' + (p.date || '') + ' ' + (p.notes || '')).toLowerCase().includes(q)).slice(0,6).forEach(p => rows.push(['Practice', p.focus || 'Practice', p.date || '', go.practice]));
      out.innerHTML = rows.length ? rows.map((r,i) => `<button type="button" class="search-row" data-i="${i}"><span class="search-kind">${r[0]}</span><b>${esc(r[1])}</b><small>${esc(r[2])}</small></button>`).join('') : '<p class="empty">Nothing found. Try a shorter word.</p>';
      out.querySelectorAll('.search-row').forEach(b => b.onclick = () => { const r = rows[+b.dataset.i]; close(); r[3](); });
    }
    box.addEventListener('input', run); run();
  }
  $('#openSearch').onclick = open;
  document.addEventListener('keydown', e => { if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((e.target.tagName || ''))){ e.preventDefault(); open(); } });
})();

/* 7. Undo after removing a player */
$('#rosterList').addEventListener('click', e => {
  const b = e.target.closest('[data-del]'); if (!b) return;
  const snap = JSON.stringify(state), pl = player(b.dataset.del);
  setTimeout(() => {
    if (!pl || player(pl.id)) return;       // nothing was removed
    const old = $('#undoBar'); if (old) old.remove();
    const bar = document.createElement('div'); bar.id = 'undoBar'; bar.className = 'undo-bar'; bar.setAttribute('role','status');
    bar.innerHTML = `<span>Removed ${esc(pl.name)}.</span><button type="button" class="btn alt" id="undoDel">Undo</button>`;
    document.body.appendChild(bar);
    $('#undoDel').onclick = () => {
      const s = JSON.parse(snap);
      Object.keys(state).forEach(k => delete state[k]); Object.assign(state, s); save(); location.reload();
    };
    setTimeout(() => bar.remove(), 9000);
  }, 0);
}, true);

/* 8. Reopen into a match in progress; support ?go= shortcuts */
window.addEventListener('load', () => {
  const go = new URLSearchParams(location.search).get('go');
  const valid = ['lessons','rotations','quiz','home','roster','drills','practice','pmatch','board','gameday','stats','analytics'];
  if (go === 'add-player'){ showTab('roster'); showSub('roster','Add players'); return; }
  if (go && valid.includes(go)){ showTab(go); return; }
  const live = LG.live();
  if (live && state.players.length) showTab('stats');
  else if (state.pm && state.pm.on) showTab('pmatch');
});

/* 9. After a game: the short version */
function showMatchSummary(m){
  if ($('#summaryModal') || !m) return;
  const L = (m.playerSummary||[]).map(p => [p,line(p.stats)]), T = teamLine(m), top = [...L].sort((a,b) => (b[1].pts+b[1].reb+1.5*b[1].ast+2*(b[1].stl+b[1].blk)-b[1].to)-(a[1].pts+a[1].reb+1.5*a[1].ast+2*(a[1].stl+a[1].blk)-a[1].to)).slice(0,3).filter(x => x[1].pts+x[1].reb+x[1].ast);
  const say = l => [[l.pts,'point'],[l.reb,'rebound'],[l.ast,'assist'],[l.stl,'steal'],[l.blk,'block']].filter(x => x[0]).sort((a,b) => b[0]-a[0]).slice(0,3).map(x => plural(...x)).join(', '), to = tally(L.flatMap(x => x[0].to||[]).filter(x => x !== 'Not set'))[0];
  const d = document.createElement('div'); d.id = 'summaryModal'; d.className = 'pm-modal';
  d.innerHTML = `<div class="ms-panel wide" role="dialog" aria-label="Game summary"><h2>${({W:'Win',L:'Loss',T:'Tie'})[WL(m)]} against ${esc(m.opponent)}, ${m.our}\u2013${m.opp}</h2>${periodTable(m.periods,curTeam().name,m.opponent,m.np)}
    <div class="sum-grid"><div><h3>Standouts</h3>${top.length ? top.map(([p,l]) => `<div class="sum-row"><b>${esc(p.name)}</b><span>${say(l)}</span></div>`).join('') : '<p class="empty">No player stats recorded.</p>'}</div>
    <div><h3>As a team</h3><div class="sum-row"><b>Field goals</b><span>${T.fgm} of ${T.fga}, ${pct(T.fg)}</span></div><div class="sum-row"><b>Free throws</b><span>${T.ftm} of ${T.fta}</span></div><div class="sum-row"><b>Turnovers</b><span>${T.to}${to ? `, mostly ${esc(to[0].toLowerCase())}` : ''}</span></div></div></div>
    <div class="row"><button class="btn go" id="sumDone" type="button">Done</button><button class="btn alt" id="sumAnalytics" type="button">Full report</button><button class="btn alt" id="sumBackup" type="button">Back up now</button></div></div>`;
  document.body.appendChild(d); const close = () => d.remove(); $('#sumDone').onclick = close; $('#sumDone').focus(); $('#sumBackup').onclick = () => { close(); backupNow(); }; $('#sumAnalytics').onclick = () => { close(); showTab('analytics'); showSub('analytics','Games'); const c = document.querySelector(`[data-gid="${m.id}"]`); if (c) c.open = true; };
}

/* 10. Shareable player card (PNG) */
async function makePlayerCard(id){
  const p = player(id), G = state.seasonMatches.map(m => (m.playerSummary||[]).find(x => x.id === id)).filter(Boolean), t = line(sumStats(G.map(x => x.stats))), n = Math.max(1,G.length), W = 900, H = 520; try { await Promise.all([document.fonts.load('800 54px "Sofia Sans XC"'),document.fonts.load('600 24px "Sofia Sans"')]); } catch(e){}
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), f = (s,x,y,font,col,al) => { g.font = font; g.fillStyle = col; g.textAlign = al||'left'; g.fillText(s,x,y); }, X = '"Sofia Sans XC","Arial Narrow",sans-serif', B = '"Sofia Sans",Arial,sans-serif';
  g.fillStyle = '#143528'; g.fillRect(0,0,W,H); const cx = 150, cy = 170, r = 96; g.save(); g.beginPath(); g.arc(cx,cy,r,0,7); g.clip();
  if (p.photo) await new Promise(ok => { const im = new Image(); im.onload = () => { g.drawImage(im,cx-r,cy-r,r*2,r*2); ok(); }; im.onerror = ok; im.src = p.photo; }); else { g.fillStyle = POS_COLOR[p.pos]||'#d9500a'; g.fillRect(cx-r,cy-r,r*2,r*2); f(String(p.num ?? p.name[0]),cx,cy+36,'800 110px '+X,POS_COLOR[p.pos] === '#facc15' ? '#12281f' : '#fff','center'); }
  g.restore(); let fs = 76; g.font = `800 ${fs}px ${X}`; while (g.measureText(p.name).width > 560 && fs > 34){ fs -= 4; g.font = `800 ${fs}px ${X}`; } f(p.name,290,160,`800 ${fs}px ${X}`,'#fff'); f([p.num != null && 'Number '+p.num,p.pos].filter(Boolean).join(', '),290,204,'500 28px '+B,'#b9cfc4'); f(`${curTeam().name}, ${plural(G.length,'game')}`,290,242,'500 28px '+B,'#b9cfc4');
  [['Points',t.pts],['Rebounds',t.reb],['Assists',t.ast],['Steals',t.stl],['Blocks',t.blk]].forEach(([l,v],i) => { const x = 54+i*162; if (i){ g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(x-22,320,2,130); } f((v/n).toFixed(1),x,402,'800 84px '+X,'#fff'); f(l,x,442,'500 24px '+B,'#b9cfc4'); });
  f('Averages per game',54,492,'500 20px '+B,'#8fae9f'); f('Hardwood',W-40,492,'700 20px '+B,'#8fae9f','right'); return new Promise(ok => c.toBlob(ok,'image/png'));
}
{
  const close = $('#closePlayerProfile');
  if (close && !$('#shareCard')){ const b = document.createElement('button'); b.type = 'button'; b.id = 'shareCard'; b.className = 'btn alt'; b.textContent = 'Share player card'; close.before(b);
    b.onclick = async () => {
      const id = selectedRosterPlayer; if (!id || !player(id)) return;
      const blob = await makePlayerCard(id); const f = new File([blob], player(id).name.replace(/[^\w ]+/g,'').trim().replace(/ +/g,'-') + '-card.png', {type:'image/png'});
      try { if (navigator.canShare && navigator.canShare({files:[f]})){ await navigator.share({files:[f], title: player(id).name}); return; } } catch(e){ if (e && e.name === 'AbortError') return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      toast('Player card saved');
    }; }
}

/* 11. Plan a practice around the weakest skill */
{
  const panel = [...document.querySelectorAll('#practice > .panel')].find(p => p.querySelector('h2') && p.querySelector('h2').textContent.trim() === 'Practice planner');
  if (panel){
    const h = panel.querySelector('h2'); const row = document.createElement('div'); row.className = 'row weak-row';
    row.innerHTML = '<button class="btn" id="weakPlan" type="button">Plan around our weakest skill</button><span class="empty" id="weakMsg" role="status"></span>';
    h.after(row);
    $('#weakPlan').onclick = () => {
      const sum = teamSkillSummary().filter(x => x.n > 0).sort((a,b) => a.avg - b.avg);
      if (!sum.length){ $('#weakMsg').textContent = 'Rate players on drills first, then this can find your weakest skill.'; return; }
      const w = sum[0], used = {};
      state.practicePlans.forEach(pl => (pl.drills || []).forEach(d => { const n = d.name || d; used[n] = (used[n] || 0) + 1; }));
      const pool = DRILLS.filter(d => w.skill.categories.includes(d[1]) && !isHiddenDrill(d)).sort((a,b) => (used[a[0]]||0) - (used[b[0]]||0) || (a[2]==='Beginner'?-1:1) - (b[2]==='Beginner'?-1:1));
      const picks = pool.slice(0,3).map(d => d[0]);
      const watch = w.low.slice(0,4).map(p => p.name.split(' ')[0]).concat(w.unrated.slice(0,2).map(p => p.name.split(' ')[0] + ' (not rated)'));
      const opt = [...$('#practiceFocus').options].find(o => o.textContent.toLowerCase() === w.skill.name.toLowerCase());
      if (opt) $('#practiceFocus').value = opt.value;
      if (!$('#practiceDate').value) $('#practiceDate').value = todayStr();
      $('#practiceNotes').value = `Weakest skill: ${w.skill.name} (team average ${w.avg.toFixed(1)}/10).\nDrills to run: ${picks.join('; ') || 'none found'}.` + (watch.length ? `\nPlayers to watch: ${watch.join(', ')}.` : '');
      ['practiceFocus','practiceDate','practiceNotes'].forEach(i => $('#' + i).dispatchEvent(new Event('input', {bubbles:true})));
      $('#weakMsg').textContent = `Filled in for ${w.skill.name}. Review it, then save the practice.`;
    };
  }
}
