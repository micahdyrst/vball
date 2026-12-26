/* ---------- First-run card and bulk roster entry ---------- */
const POS_ALIASES = [
  [/^(oh|outside|outside hitter|ls|left side)$/i,'Outside hitter'],
  [/^(mb|middle|middle blocker|mh|middle hitter)$/i,'Middle blocker'],
  [/^(s|setter|set)$/i,'Setter'],
  [/^(opp|opposite|rs|right side)$/i,'Opposite'],
  [/^(l|lib|libero)$/i,'Libero'],
  [/^(ds|defensive specialist|defense|def)$/i,'Defensive specialist']
];
function parsePos(t){ const x=(t||'').trim(); const m=POS_ALIASES.find(([re])=>re.test(x)); return m?m[1]:null; }
$('#bulkAdd').onclick = () => {
  const lines = $('#bulkText').value.split(/\r?\n/).map(l=>l.trim()).filter(Boolean);
  let added=0, skipped=[];
  lines.forEach(line => {
    const parts = line.split(/[,\t;]+/).map(x=>x.trim()).filter(Boolean);
    let name = parts.shift(), num = null, pos = null;
    parts.forEach(x => { if (/^\d{1,2}$/.test(x) && num===null) num = +x; else if (parsePos(x) && !pos) pos = parsePos(x); });
    if (name && !/^\d+$/.test(name)){            // "Jordan Kim 7 OH" with no commas
      const tk = name.split(/\s+/); let strippedNum = false;
      while (tk.length > 1){
        const t = tk[tk.length-1];
        if (/^\d{1,2}$/.test(t) && num===null){ num = +t; tk.pop(); strippedNum = true; }
        else if (parsePos(t) && !pos && (strippedNum || tk.length >= 3)){ pos = parsePos(t); tk.pop(); }
        else break;
      }
      name = tk.join(' ');
    }
    if (!name || /^\d+$/.test(name)){ skipped.push(line); return; }
    state.players.push({id:'p'+Date.now()+'_'+added, name, num, pos: pos || 'Outside hitter'});
    added++;
  });
  if (added){ save(); renderRoster(); renderHome(); $('#bulkText').value=''; renderStarter(); }
  $('#bulkMsg').textContent = added ? `Added ${added} player${added===1?'':'s'}.` + (skipped.length?` Skipped ${skipped.length} line${skipped.length===1?'':'s'} with no name.`:'') : (lines.length?'No names found. Start each line with the player\'s name.':'Type at least one player first.');
};
let _numWarn = 0;
function renderStarter(){
  let c = $('#starterCard'); const home = $('#home');
  if (state.players.length){ if (c) c.remove(); return; }
  if (!c){ c = document.createElement('div'); c.id='starterCard'; c.className='starter-card'; home.prepend(c); }
  c.innerHTML = `<h2>Welcome to Courtside</h2>
    <p>Set up your team in a minute, then track your first match.</p>
    <ol class="starter-steps">
      <li><strong>Name your team.</strong> <button class="btn alt" data-go="roster" type="button">Open Teams</button></li>
      <li><strong>Add your players.</strong> One at a time with a photo, or paste a whole list. <button class="btn" data-go="roster" type="button">Add players</button></li>
      <li><strong>Track a match or plan a practice.</strong> Use Match stats on game day.</li>
    </ol>
    <div class="row"><button class="btn alt" id="starterDemo" type="button">Look around with a demo season</button><button class="btn alt" id="starterRestore" type="button">Restore a backup</button></div>`;
  $('#starterDemo').onclick = () => $('#loadSim').click();
  $('#starterRestore').onclick = () => $('#importBtn').click();
}
renderStarter();
{ const _rh = renderHome; renderHome = function(){ const r=_rh.apply(this,arguments); renderStarter(); return r; }; }
