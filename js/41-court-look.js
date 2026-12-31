/* ---------- On the court ----------
   Home opens on the starting six, standing where they play. Each team picks its color, which the jerseys and the frame use. */
const COURT_LOOK = (() => {
  const COLORS = [['#0f6c72','Teal'],['#12306b','Navy'],['#1546c0','Royal blue'],['#7a1236','Maroon'],['#b3202a','Red'],['#14603f','Green'],['#4a2a86','Purple'],['#26292e','Black']];
  const dark = (h, k) => '#' + [1,3,5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  function paint(){
    const c = COLORS.some(x => x[0] === state.teamColor) ? state.teamColor : COLORS[0][0], r = document.documentElement.style;
    r.setProperty('--navy', c); r.setProperty('--navy2', dark(c, .68));
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = c;
    document.querySelectorAll('[data-tcolor]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tcolor === c));
  }
  /* color choice, with the other team settings */
  $('.team-panel').insertAdjacentHTML('beforeend', `<h3 style="margin-top:22px">Team color</h3><div class="tcolors" role="group" aria-label="Team color">${COLORS.map(([h, n]) => `<button type="button" data-tcolor="${h}"><i style="background:${h}"></i>${n}</button>`).join('')}</div>`);
  $('.team-panel').addEventListener('click', e => { const b = e.target.closest('[data-tcolor]'); if (b){ state.teamColor = b.dataset.tcolor; save(); paint(); } });

  /* home */
  const hero = document.createElement('div'); hero.id = 'homeCourt'; $('#home').prepend(hero);
  const isLive = () => !match.ended && (match.our + match.opp > 0 || !!(match.history && match.history.length));
  function draw(){
    const n = state.players.length; hero.hidden = !n; $('#home').classList.toggle('has-court', !!n); if (!n) return;
    const six = state.lineup.slice(0, 6).filter(id => player(id)).length, g = nextGame(), live = isLive();
    const main = live ? ['Continue the match', 'live'] : six === 6 ? ['Start match with this six', 'start'] : [six ? 'Finish your lineup' : 'Pick your starting six', 'lineup'];
    hero.innerHTML = `<div class="hc-side"><p class="hc-next">${live ? `<b>${match.our}\u2013${match.opp}</b>Set ${match.set}${match.opponent ? ' vs ' + esc(match.opponent) : ''}` : g ? `<b>${esc(g.opponent || 'Next match')}</b>${niceDate(g.date)}${g.location ? ', ' + esc(g.location) : ''}` : `<b>Starting six</b>No match scheduled yet`}</p>
      <div class="hc-btns"><button type="button" class="hc-go" data-hc="${main[1]}">${main[0]}</button><button type="button" data-hc="lineup">Change lineup</button><button type="button" data-hc="plan">Plan practice</button></div></div>
      <div class="hc-court"><div class="c-net" aria-hidden="true"></div><div class="c-floor">${ORDER.map(i => { const p = player(state.lineup[i]); return p ? `<button type="button" class="c-p" data-hc-p="${p.id}" aria-label="${esc(p.name)}, position ${i + 1}">${jerseyHTML(p)}</button>` : `<button type="button" class="c-p" data-hc="lineup"><span class="circ none"></span><span class="lbl">Position ${i + 1}</span></button>`; }).join('')}</div></div>`;
    const nc = $('#nextCard'); if (nc && hero.nextElementSibling !== nc) hero.after(nc); if (nc) nc.hidden = live || !!(g && daysBetween(todayStr(), g.date) <= 3);
    $('#homeGame').closest('.panel').hidden = !!g; $('#homeTop').classList.toggle('one', !!g);
  }
  hero.addEventListener('click', e => {
    const b = e.target.closest('[data-hc],[data-hc-p]'); if (!b) return;
    if (b.dataset.hcP){ selectedRosterPlayer = b.dataset.hcP; renderRoster(); showTab('roster'); showSub('roster', 'Roster'); scrollTo(0, 0); return; }
    const k = b.dataset.hc, g = nextGame();
    if (k === 'live') showTab('stats');
    else if (k === 'start'){ if (g) startFromGame(g); else { if (match.ended) startNewMatch(); showTab('stats'); } }
    else if (k === 'plan'){ showTab('practice'); showSub('practice', 'Plan'); }
    else showTab('lineup');
    scrollTo(0, 0);
  });
  { const _h = renderHome; renderHome = function(){ const r = _h.apply(this, arguments); draw(); return r; }; }
  { const _s = showTab; showTab = function(id){ _s.apply(this, arguments); document.body.dataset.tab = ([...$('main').children].find(x => x.tagName === 'SECTION' && !x.hidden) || {}).id || id; if (id === 'home') draw(); }; }
  paint(); draw(); document.body.dataset.tab = 'home';
  return { paint, draw };
})();
