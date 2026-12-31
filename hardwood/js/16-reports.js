/* ---------- Reports: printable game report, share summary, CSV, lineup card ---------- */
function toast(msg){ document.querySelectorAll('.toast').forEach(t => t.remove()); const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; t.setAttribute('role','status'); document.body.appendChild(t); setTimeout(() => t.remove(),3200); }
const PRINT_CSS = 'body{font:13px/1.45 -apple-system,Segoe UI,Arial,sans-serif;color:#111;margin:28px}h1{margin:0 0 2px;font-size:24px}h2,h3{font-size:16px;margin:20px 0 6px;border-bottom:2px solid #111;padding-bottom:3px}table{border-collapse:collapse;width:100%;margin:6px 0}th,td{border:1px solid #bbb;padding:4px 7px;text-align:left}th{background:#eee}.tot td,.b{font-weight:700}.empty,.sub{color:#555}svg{width:320px}.shotc{display:flex;gap:24px;align-items:flex-start}.shotc table{width:auto}.skey{display:none}.sig{margin-top:36px;display:flex;gap:40px}.sig span{flex:1;border-top:1px solid #111;padding-top:4px;color:#555}@media print{body{margin:12mm}}';
/* Prints a report from this page rather than a hidden frame, because iPads can print the wrong page or a blank one from a frame. */
function printHTML(title,body){
  const clear=()=>{const o=$('#printOut');if(o)o.remove();document.body.classList.remove('printing');};
  clear();
  const p=document.createElement('div');p.id='printOut';p.setAttribute('aria-hidden','true');document.body.appendChild(p);
  p.attachShadow({mode:'open'}).innerHTML=`<style>h1,h2,h3{break-after:avoid}svg,tr{break-inside:avoid}${PRINT_CSS.replace(/(^|[{}])body\{/g,'$1:host{')}</style>${body}`;
  document.body.classList.add('printing');
  const old=document.title;document.title=title;
  try{window.print();}catch(e){toast('This browser can\u2019t print.');}
  setTimeout(()=>{document.title=old;},1500);
  /* the iPad draws the pages after print() returns, so keep the report until the next tap */
  setTimeout(()=>document.addEventListener('pointerdown',clear,{once:true,capture:true}),300);
}
const resultWord = m => ({W:'Win',L:'Loss',T:'Tie'})[WL(m)];
function shareText(m){
  const T = teamLine(m), best = k => [...(m.playerSummary||[])].map(p => [p,line(p.stats)[k]]).sort((a,b) => b[1]-a[1])[0], say = (k,l) => { const b = best(k); return b && b[1] ? `${b[0].name} ${b[1]} ${l}` : ''; };
  return `${curTeam().name} vs ${m.opponent}, ${niceDate(m.date)}\n${resultWord(m)}, ${m.our}\u2013${m.opp} (${(m.periods||[]).map(p => p.join('\u2013')).join(', ')})\nShooting: ${T.fgm} of ${T.fga}, ${T.m3} of ${T.a3} from three, ${T.ftm} of ${T.fta} at the line.\n${[say('pts','points'),say('reb','rebounds'),say('ast','assists')].filter(Boolean).join(', ')}.`;
}
const reportBody = m => `<h1>${esc(curTeam().name)} vs ${esc(m.opponent)}</h1><p class="sub">${esc(niceDate(m.date))}${m.loc ? ', '+esc(m.loc) : ''}. ${resultWord(m)}, ${m.our}\u2013${m.opp}.</p>${gameBody(m)}`;
function csvEsc(v){ v = String(v ?? ''); if (/^[=+\-@]/.test(v) && isNaN(v)) v = "'"+v; return /[",\n]/.test(v) ? '"'+v.replace(/"/g,'""')+'"' : v; }
/* On an iPad or phone this opens the share sheet (Files, Mail, AirDrop). On a computer it downloads. */
async function saveFile(file,done){
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare&&navigator.canShare({files:[file]})){
    try{await navigator.share({files:[file]});return;}catch(e){if(e&&e.name==='AbortError')return;}
  }
  const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1500);if(done)toast(done);
}
const downloadFile=(name,text,done)=>saveFile(new File([text],name,{type:'text/csv'}),done);
const CSV = [['pts','Points'],['fgm','FG made'],['fga','FG tries'],['m3','3P made'],['a3','3P tries'],['ftm','FT made'],['fta','FT tries'],['or','Off rebounds'],['dr','Def rebounds'],['reb','Rebounds'],['ast','Assists'],['stl','Steals'],['blk','Blocks'],['to','Turnovers'],['pf','Fouls'],['pm','Plus minus']];
const csvRows = m => (m.playerSummary||[]).map(p => { const L = line(p.stats); return [m.date,m.opponent,resultWord(m),m.our,m.opp,p.num,p.name,p.pos||'',mins(L.min),...CSV.map(([k]) => L[k]),tally(p.to||[]).map(([t,n]) => `${t} ${n}`).join('; ')]; });
const toCSV = rows => [['Date','Opponent','Result','Our score','Their score','Number','Player','Position','Minutes',...CSV.map(c => c[1]),'Turnover detail'],...rows].map(r => r.map(csvEsc).join(',')).join('\n');
const fileSafe = s => String(s||'game').replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'').toLowerCase();
$('#seasonHistory').addEventListener('click',e => {
  const b = e.target.closest('[data-report]'); if (!b) return; const m = state.seasonMatches.find(x => x.id === b.dataset.mid), k = b.dataset.report; if (!m) return;
  if (k === 'print') printHTML(`${curTeam().name} vs ${m.opponent} ${m.date}`,reportBody(m));
  else if (k === 'csv'){ downloadFile(`hardwood-${fileSafe(m.opponent)}-${m.date}.csv`,toCSV(csvRows(m)),'CSV saved to your downloads'); }
  else if (k === 'del'){ if (!b.dataset.sure){ b.dataset.sure = 1; b.textContent = 'Tap again to delete'; return; } state.seasonMatches = state.seasonMatches.filter(x => x !== m); state.schedule.forEach(g => { if (g.result && g.result.matchId === m.id) delete g.result; }); save(); renderAnalytics(); renderHome(); renderSchedule(); toast('Game deleted'); }
  else { const text = shareText(m); if (navigator.share) navigator.share({title:`${curTeam().name} vs ${m.opponent}`,text}).catch(() => {}); else if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => toast('Summary copied. Paste it into a message.'),() => toast('This browser wouldn\u2019t copy it.')); }
});
$('#exportSeasonCsv').onclick = () => { if (!state.seasonMatches.length){ toast('Save a game first'); return; } downloadFile(`hardwood-season-${todayStr()}.csv`,toCSV(state.seasonMatches.flatMap(csvRows)),'Season CSV saved to your downloads'); };
/* ----- lineup card for the scorer's table ----- */
function lineupCardBody(){ const g = nextGame() || state.gameInfo || {}, s = new Set(lineupIds()), ps = [...state.players].sort((a,b) => (a.num??999)-(b.num??999));
  return `<h1>${esc(curTeam().name)} lineup</h1><p class="sub">${[g.opponent && 'vs '+g.opponent,g.date && niceDate(g.date),g.location].filter(Boolean).map(esc).join(', ')}</p><table><tr><th>Number</th><th>Player</th><th>Position</th><th>Starter</th><th>Fouls</th></tr>${ps.map(p => `<tr><td>${p.num ?? ''}</td><td>${esc(p.name)}</td><td>${esc(p.pos||'')}</td><td>${s.has(p.id) ? 'Yes' : ''}</td><td>1 &nbsp; 2 &nbsp; 3 &nbsp; 4 &nbsp; 5</td></tr>`).join('')}</table><div class="sig"><span>Head coach</span><span>Scorer</span></div>`; }
$('#printLineupCard').onclick = () => printHTML('Lineup card',lineupCardBody());
