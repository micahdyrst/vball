/* ---------- Organize long tabs into sub-tabs ----------
   Each long tab is split into a few groups of panels. Only one group shows at a time.
   Panels are matched by their heading; a panel that matches nothing stays visible. */
const SUBTABS = {
  roster: [
    ['Roster',        ['Roster','Player profile']],
    ['Add players',   ['Add a player','Add several players']],
    ['Teams',         ['Teams']],
    ['Backup & about',['Backup and restore','About Courtside']]
  ],
  gameday: [
    ['Match day', ['Game-day hub','Match details','Starting six','Match-day shortcuts']],
    ['Schedule',  ['Season schedule']]
  ],
  practice: [
    ['Plan',            ['Practice planner','Add a player']],
    ['Saved practices', ['Saved practice']]
  ],
  analytics: [
    ['Overview', ['Season overview','What’s costing points','Trends']],
    ['Matches',  ['Match history']],
    ['Players',  ['Player totals']],
    ['Scouting', ['Opponent scouting']],
    ['Tools',    ['Export','Simulated season']]
  ]
};
const SUB_KEY = 'courtside-sub';
function subMemory(){ try { return JSON.parse(localStorage.getItem(SUB_KEY)) || {}; } catch(e){ return {}; } }
function subRemember(sec, name){ try { const m = subMemory(); m[sec] = name; localStorage.setItem(SUB_KEY, JSON.stringify(m)); } catch(e){} }
function panelTitle(el){ const h = el.querySelector(':scope > h2, :scope > .profile-heading h2, :scope > div > h2'); return h ? h.textContent.trim() : ''; }

function showSub(sec, name){
  const groups = SUBTABS[sec], root = document.getElementById(sec); if (!groups || !root) return;
  const g = groups.find(x => x[0] === name) || groups[0];
  const titles = g[1];
  [...root.children].forEach(el => {
    if (el.classList.contains('subtabs')) return;
    const t = panelTitle(el);
    const known = groups.some(x => x[1].some(n => t === n || (t && t.startsWith(n))));
    el.classList.toggle('st-off', known && !titles.some(n => t === n || t.startsWith(n)));
  });
  root.querySelectorAll('.subtabs button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.sub === g[0])));
  subRemember(sec, g[0]);
}
function buildSubtabs(sec){
  const root = document.getElementById(sec), groups = SUBTABS[sec]; if (!root) return;
  let bar = root.querySelector(':scope > .subtabs');
  if (!bar){
    bar = document.createElement('div'); bar.className = 'subtabs'; bar.setAttribute('role','tablist');
    bar.innerHTML = groups.map(g => `<button type="button" role="tab" data-sub="${esc(g[0])}">${esc(g[0])}</button>`).join('');
    bar.addEventListener('click', e => { const b = e.target.closest('button[data-sub]'); if (b) showSub(sec, b.dataset.sub); });
    root.prepend(bar);
  }
  const first = (sec === 'roster' && !state.players.length) ? 'Add players' : (subMemory()[sec] || groups[0][0]);
  showSub(sec, first);
}
Object.keys(SUBTABS).forEach(buildSubtabs);

/* The sidebar already has every shortcut, so drop the duplicate "Quick access" panel on Home. */
document.querySelectorAll('#home > .panel').forEach(p => { if (panelTitle(p) === 'Quick access') p.classList.add('st-off'); });

/* Send buttons to the right sub-tab. */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-go]'); if (!b) return;
  if (b.dataset.go === 'roster' && b.closest('#starterCard')) {
    setTimeout(() => showSub('roster', /Open Teams/.test(b.textContent) ? 'Teams' : 'Add players'), 0);
  } else if (b.dataset.go === 'roster' && b.closest('.empty-court')) {
    setTimeout(() => showSub('roster', 'Add players'), 0);
  }
});
/* Re-open the first group if the roster was empty and now has players, so "Roster" is the landing view. */
const _afterBulk = $('#bulkAdd'); if (_afterBulk) _afterBulk.addEventListener('click', () => setTimeout(() => { if (state.players.length) showSub('roster', 'Roster'); }, 0));
{ const _lp = loadPlanIntoPlanner; loadPlanIntoPlanner = function(p){ showSub('practice','Plan'); return _lp.apply(this, arguments); }; }
