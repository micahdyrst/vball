/* ---------- Flow: fewer taps, less setup, quick payoff ---------- */
const firstName = id => { const p = player(id); return p ? p.name.split(' ')[0] : 'player'; };

/* 1. Keep the player selected after a stat, so repeat actions are one tap */
{
  const _cs = commitStat;
  commitStat = function(id){
    const before = JSON.stringify(state.stats[id] || {});
    const r = _cs.apply(this, arguments);
    if (state.keepSel !== false && !match.ended && JSON.stringify(state.stats[id] || {}) !== before){
      selPlayer = id; pendingAction = null; renderStats();
    }
    return r;
  };
}
/* settings in Match setup */
{
  const lab = $('#autoScore') && $('#autoScore').closest('label');
  if (lab) lab.insertAdjacentHTML('afterend',
    `<label class="ms-check"><input type="checkbox" id="keepSel" ${state.keepSel!==false?'checked':''}> Keep the player selected after each stat (one tap for repeat actions)</label>
     <label class="ms-check"><input type="checkbox" id="tapFeedback" ${state.feedback!==false?'checked':''}> Tap feedback: soft click and vibration when the score changes</label>`);
  const k = $('#keepSel'), f = $('#tapFeedback');
  if (k) k.onchange = e => { state.keepSel = e.target.checked; save(); };
  if (f) f.onchange = e => { state.feedback = e.target.checked; save(); };
}

/* 2. Tap feedback on score changes */
let _ac = null;
function tick(freq){
  if (state.feedback === false) return;
  try { _ac = _ac || new (window.AudioContext || window.webkitAudioContext)();
    const o = _ac.createOscillator(), g = _ac.createGain(); o.frequency.value = freq || 640; g.gain.value = .06;
    o.connect(g); g.connect(_ac.destination); o.start(); o.stop(_ac.currentTime + .06); } catch(e){}
  try { navigator.vibrate && navigator.vibrate(12); } catch(e){}
}
document.querySelectorAll('#ourPoint strong, #oppPoint strong, #pmBody .pm-sb strong').forEach(el => {
  new MutationObserver(() => tick(el.closest('#oppPoint') ? 520 : 700)).observe(el, {childList:true, characterData:true, subtree:true});
});

/* 3. Undo button names the action it will reverse */
function undoLabel(){
  const t = (state.undoLog || [])[(state.undoLog || []).length - 1];
  const last = [...(state.playLog || [])].reverse().find(e => e.kind === 'stat');
  if (!t) return 'Undo';
  if (t === 'r') return 'Undo rotation';
  if (t === 'p') return 'Undo point';
  if (last && player(last.pid)) return `Undo ${firstName(last.pid)}\u2019s ${last.key}`;
  return 'Undo';
}
function paintUndo(){ const b = $('#undoBtn'); if (b) b.textContent = undoLabel(); }
document.addEventListener('click', () => setTimeout(paintUndo, 0), true);
{ const _rs = renderStats; renderStats = function(){ const r = _rs.apply(this, arguments); paintUndo(); return r; }; }
paintUndo();

/* 4. Start a match from a scheduled game */
function startFromGame(g){
  if (match.ended && typeof startNewMatch === 'function') startNewMatch();
  state.gameInfo = {opponent:g.opponent || '', date:g.date || '', location:g.location || ''};
  if (!match.history.length && !match.results.length){ match.opponent = g.opponent || ''; match.date = g.date || ''; }
  save(); renderGameDay(); renderMatch(); renderStats(); showTab('stats');
}
$('#scheduleList').addEventListener('click', e => {
  const u = e.target.closest('[data-sch-use]'); if (u) setTimeout(() => showTab('stats'), 0);
});

/* 5. Home: one clear next step */
function renderNext(){
  const home = $('#home'); if (!home) return;
  let c = $('#nextCard');
  if (!state.players.length){ if (c) c.remove(); return; }
  const t = todayStr(), live = !match.ended && (match.our + match.opp > 0 || (match.history && match.history.length));
  const ng = typeof nextGame === 'function' ? nextGame() : null;
  const soon = ng && daysBetween(t, ng.date) <= 3;
  const unatt = [...state.practicePlans].reverse().find(p => p.date && p.date <= t && !p.att);
  const plannedSoon = state.practicePlans.some(p => p.date && p.date >= t && daysBetween(t, p.date) <= 3);
  let title, sub, label, act, alt = null;
  if (live){ title = 'Match in progress' + (match.opponent ? ' vs ' + match.opponent : ''); sub = `Sets ${match.ourSets}\u2013${match.oppSets}, current set ${match.our}\u2013${match.opp}`; label = 'Continue tracking'; act = () => showTab('stats'); }
  else if (soon){ title = `Match ${ng.date === t ? 'today' : 'on ' + niceDate(ng.date)}${ng.opponent ? ' vs ' + ng.opponent : ''}`; sub = ng.location || 'Your lineup and match details are filled in for you.'; label = 'Start match'; act = () => startFromGame(ng); }
  else if (unatt){ title = 'Take attendance for ' + niceDate(unatt.date); sub = 'It takes a few seconds and shows up in each player\u2019s profile.'; label = 'Take attendance'; act = () => { showTab('practice'); showSub('practice','Saved practices'); }; }
  else if (!plannedSoon){ title = 'Plan your next practice'; sub = typeof teamSkillSummary === 'function' && teamSkillSummary().some(x => x.n) ? 'Build one around your team\u2019s weakest skill in one tap.' : 'Pick a date and a focus.'; label = 'Plan a practice'; act = () => { showTab('practice'); showSub('practice','Plan'); }; }
  else { title = 'Next practice is planned'; sub = ng ? `Next match: ${niceDate(ng.date)}${ng.opponent ? ' vs ' + ng.opponent : ''}.` : 'Add your match schedule so it shows up here.'; label = ng ? 'Open game day' : 'Open schedule'; act = () => { showTab('gameday'); showSub('gameday', ng ? 'Match day' : 'Schedule'); }; }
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
    d.innerHTML = `<div class="ms-panel wide" role="dialog" aria-label="Search"><input id="searchBox" type="search" placeholder="Search players, drills, lessons, matches" autocomplete="off" style="width:100%"><div id="searchOut" class="search-out"></div><div class="row"><button class="btn alt" id="searchClose" type="button">Close</button></div></div>`;
    document.body.appendChild(d);
    const box = $('#searchBox'), out = $('#searchOut'); box.focus();
    const close = () => d.remove();
    d.addEventListener('click', e => { if (e.target === d || e.target.id === 'searchClose') close(); });
    d.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    const go = {
      player: id => { showTab('roster'); showSub('roster','Roster'); renderPlayerProfile(id); },
      drill: n => { showTab('drills'); setTimeout(() => { const el = [...document.querySelectorAll('#drillList .drill, #drillList details')].find(x => x.textContent.includes(n)); if (el){ if (el.tagName === 'DETAILS') el.open = true; const dd = el.closest('details'); if (dd) dd.open = true; el.scrollIntoView({block:'center'}); } }, 60); },
      match: () => { showTab('analytics'); showSub('analytics','Matches'); },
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
      state.seasonMatches.filter(m => ((m.opponent || '') + ' ' + (m.date || '')).toLowerCase().includes(q)).slice(0,6).forEach(m => rows.push(['Match', 'vs ' + (m.opponent || 'Opponent'), `${m.date}, sets ${m.ourSets}\u2013${m.oppSets}`, go.match]));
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
  const live = !match.ended && (match.our + match.opp > 0 || (match.history && match.history.length));
  if (live && state.players.length) showTab('stats');
  else if (state.pm && state.pm.on) showTab('pmatch');
});

/* 9. Post-match summary */
const pl = (n,w) => n + ' ' + w + (n === 1 ? '' : 's');
function showMatchSummary(m){
  if ($('#summaryModal') || !m) return;
  const ps = m.playerSummary || [];
  const score = p => { const s = p.stats || {}; return (s.kill||0) + (s.ace||0) + (s.block||0) + (s.dig||0) + (s.assist||0) * .5; };
  const stars = ps.filter(p => score(p) > 0).sort((a,b) => score(b) - score(a)).slice(0,3);
  const leaks = {}; ps.forEach(p => (p.errors || []).forEach(e => { const k = (e.category || 'Error') + ': ' + (e.type || 'other'); leaks[k] = (leaks[k] || 0) + 1; }));
  const top = Object.entries(leaks).sort((a,b) => b[1] - a[1]).slice(0,3);
  const tot = k => ps.reduce((n,p) => n + ((p.stats||{})[k]||0), 0);
  const won = m.winner === 'Courtside', draw = m.winner === 'Draw';
  const line = s => { const k = Object.entries(s.stats||{}).filter(([k,v]) => v && k !== 'error').map(([k,v]) => v + ' ' + k + (v>1&&k!=='ace'?'s':v>1?'s':'')).slice(0,3).join(', '); return k; };
  const d = document.createElement('div'); d.id = 'summaryModal'; d.className = 'pm-modal';
  d.innerHTML = `<div class="ms-panel wide" role="dialog" aria-label="Match summary">
    <h2>${won ? 'Win' : draw ? 'Draw' : 'Loss'} vs ${esc(m.opponent)}</h2>
    <p class="empty">Sets ${m.ourSets}\u2013${m.oppSets}. ${(m.results||[]).map((r,i) => 'Set ' + (i+1) + ': ' + r.our + '\u2013' + r.opp + (r.partial ? ' (unfinished)' : '')).join('. ')}</p>
    <div class="sum-grid">
      <div><h3>Standouts</h3>${stars.length ? stars.map(p => `<div class="sum-row"><b>${esc(p.name)}</b><span>${esc(line(p))}</span></div>`).join('') : '<p class="empty">No player stats recorded.</p>'}</div>
      <div><h3>What cost you points</h3>${top.length ? top.map(([k,n]) => `<div class="sum-row"><b>${esc(k)}</b><span>${n}</span></div>`).join('') : '<p class="empty">No errors recorded.</p>'}<p class="empty">Team totals: ${pl(tot('kill'),'kill')}, ${pl(tot('ace'),'ace')}, ${pl(tot('block'),'block')}, ${pl(tot('error'),'error')}.</p></div>
    </div>
    <div class="row"><button class="btn" id="sumDone" type="button">Done</button><button class="btn alt" id="sumBackup" type="button">Back up now</button><button class="btn alt" id="sumAnalytics" type="button">Full match report</button></div></div>`;
  document.body.appendChild(d);
  const close = () => d.remove();
  $('#sumDone').onclick = close;
  $('#sumBackup').onclick = () => { close(); if (typeof backupNow === 'function') backupNow(); };
  $('#sumAnalytics').onclick = () => { close(); showTab('analytics'); showSub('analytics','Matches'); };
}
{
  const _ey = $('#endYes').onclick;
  $('#endYes').onclick = function(){
    const was = endStep, n = state.seasonMatches.length;
    const r = _ey.apply(this, arguments);
    if (was === 2 && state.seasonMatches.length > n) showMatchSummary(state.seasonMatches[state.seasonMatches.length - 1]);
    return r;
  };
}

/* 10. Shareable player card (PNG) */
function seasonTotalsFor(id){
  const t = {kill:0, ace:0, block:0, dig:0, assist:0, error:0, matches:0};
  state.seasonMatches.forEach(m => { const p = (m.playerSummary || []).find(x => x.id === id); if (!p) return; t.matches++; Object.keys(t).forEach(k => { if (k !== 'matches') t[k] += (p.stats||{})[k] || 0; }); });
  return t;
}
async function makePlayerCard(id){
  const p = player(id), t = seasonTotalsFor(id), W = 900, H = 520;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = '#0b1b3a'; g.fillRect(0,0,W,H); g.fillStyle = '#e8590c'; g.fillRect(0,0,W,12);
  const cx = 170, cy = 200, r = 110;
  g.save(); g.beginPath(); g.arc(cx,cy,r,0,Math.PI*2); g.closePath(); g.clip();
  if (p.photo){ await new Promise(res => { const im = new Image(); im.onload = () => { g.drawImage(im, cx-r, cy-r, r*2, r*2); res(); }; im.onerror = res; im.src = p.photo; }); }
  else { g.fillStyle = '#e8590c'; g.fillRect(cx-r, cy-r, r*2, r*2); g.fillStyle = '#fff'; g.font = '700 110px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText((p.name||'?').slice(0,1).toUpperCase(), cx, cy+6); }
  g.restore(); g.lineWidth = 6; g.strokeStyle = '#fff'; g.beginPath(); g.arc(cx,cy,r,0,Math.PI*2); g.stroke();
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff';
  g.font = '800 54px system-ui, sans-serif'; g.fillText(p.name, 320, 150);
  g.font = '600 30px system-ui, sans-serif'; g.fillStyle = '#c3cee6'; g.fillText(`${p.num != null ? '#' + p.num + '  ' : ''}${p.pos}`, 320, 200);
  g.fillText(`${curTeam ? curTeam().name : 'Courtside'}  \u2022  ${t.matches} match${t.matches===1?'':'es'} tracked`, 320, 246);
  const items = [['Kills',t.kill],['Aces',t.ace],['Blocks',t.block],['Digs',t.dig],['Assists',t.assist],['Errors',t.error]];
  items.forEach(([l,v],i) => { const x = 60 + i*140; g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(x, 340, 125, 120);
    g.fillStyle = '#fff'; g.font = '800 54px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText(String(v), x+62, 408);
    g.fillStyle = '#c3cee6'; g.font = '600 22px system-ui, sans-serif'; g.fillText(l, x+62, 445); });
  g.textAlign = 'right'; g.fillStyle = '#8798bd'; g.font = '600 20px system-ui, sans-serif'; g.fillText('Courtside', W-30, H-16);
  return new Promise(res => c.toBlob(res, 'image/png'));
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
