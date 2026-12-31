/* ---------- Reports: printable match report, share summary, CSV export, lineup card ---------- */
function toast(msg){
  const t=document.createElement('div'); t.className='toast'; t.textContent=msg; t.setAttribute('role','status'); document.body.appendChild(t);
  setTimeout(()=>t.remove(),3200);
}
const PRINT_CSS='body{font:14px/1.45 -apple-system,Segoe UI,Arial,sans-serif;color:#111;margin:28px}h1{margin:0 0 2px;font-size:24px}h2{font-size:16px;margin:20px 0 6px;border-bottom:2px solid #111;padding-bottom:3px}table{border-collapse:collapse;width:100%;margin:6px 0}th,td{border:1px solid #bbb;padding:5px 8px;text-align:left}th{background:#eee}.sub{color:#555;margin:0 0 10px}.pos{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.pos div{border:2px solid #111;border-radius:8px;padding:12px;text-align:center}.pos small{display:block;color:#555}.pos b{font-size:22px}.sig{margin-top:36px;display:flex;gap:40px}.sig span{flex:1;border-top:1px solid #111;padding-top:4px;color:#555}@media print{body{margin:14mm}}';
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

/* ----- numbers shared by the report, summary and CSV ----- */
const REPORT_COLS=[['kill','Kills'],['ace','Aces'],['block','Blocks'],['dig','Digs'],['assist','Assists'],['error','Errors']];
const DETAIL_COLS=[['att','Attack tries'],['srv','Serves in'],['r3','Pass 3'],['r2','Pass 2'],['r1','Pass 1'],['r0','Pass 0']];
function matchTotals(m){
  const t={}; REPORT_COLS.concat(DETAIL_COLS).forEach(([k])=>t[k]=0);
  (m.playerSummary||[]).forEach(p=>Object.keys(t).forEach(k=>t[k]+=((p.stats||{})[k]||0)));
  return {t,pf:sumPts(m.results,'our'),pa:sumPts(m.results,'opp')};
}
function resultWord(m){ return m.winner==='Courtside'?'Win':m.winner==='Draw'?'Draw':'Loss'; }
function shareText(m){
  const {t,pf,pa}=matchTotals(m);
  const top=(m.playerSummary||[]).slice().sort((a,b)=>((b.stats||{}).kill||0)-((a.stats||{}).kill||0))[0];
  return `Courtside vs ${m.opponent}, ${m.date}\n${resultWord(m)} ${m.ourSets}\u2013${m.oppSets} (sets: ${setLine(m.results)})\nPoints ${pf}\u2013${pa}. Kills ${t.kill}, aces ${t.ace}, blocks ${t.block}, digs ${t.dig}, errors ${t.error}.`+(top&&((top.stats||{}).kill||0)?`\nMost kills: ${top.num!=null?'#'+top.num+' ':''}${top.name} (${top.stats.kill}).`:'');
}
function matchReportBody(m){
  const {t,pf,pa}=matchTotals(m), detail=m.detailed||DETAIL_COLS.some(([k])=>t[k]>0);
  const cols=REPORT_COLS.concat(detail?DETAIL_COLS:[]);
  const setRows=(m.results||[]).map((r,i)=>{const s=(m.setStats||[])[i]||{};return `<tr><td>Set ${i+1}${r.partial?' (unfinished)':''}</td><td>${r.our}\u2013${r.opp}</td><td>${s.kill||0}</td><td>${s.ace||0}</td><td>${s.block||0}</td><td>${s.error||0}</td></tr>`;}).join('');
  const rows=(m.playerSummary||[]).map(p=>{const s=p.stats||{},e=(p.errors||[]).map(x=>x.category+': '+x.type).join('; ');return `<tr><td>${p.num!=null?'#'+esc(p.num)+' ':''}${esc(p.name)}</td><td>${esc(POS_ABBR[p.pos]||p.pos||'')}</td>${cols.map(([k])=>`<td>${s[k]||0}</td>`).join('')}<td>${esc(e)}</td></tr>`;}).join('');
  return `<h1>Courtside vs ${esc(m.opponent)}</h1><p class="sub">${esc(m.date)}, ${resultWord(m)} ${m.ourSets}\u2013${m.oppSets}, points ${pf}\u2013${pa}</p><h2>Sets</h2><table><tr><th>Set</th><th>Score</th><th>Kills</th><th>Aces</th><th>Blocks</th><th>Errors</th></tr>${setRows}</table><h2>Team totals</h2><p>Kills ${t.kill}, Aces ${t.ace}, Blocks ${t.block}, Digs ${t.dig}, Assists ${t.assist}, Errors ${t.error}</p><h2>Players</h2><table><tr><th>Player</th><th>Pos</th>${cols.map(([,l])=>`<th>${l}</th>`).join('')}<th>Error detail</th></tr>${rows}</table>`;
}
function reportButtonsHTML(m){
  return `<div class="report-actions"><button type="button" class="btn alt" data-report="print" data-mid="${esc(m.id)}">Print report</button><button type="button" class="btn alt" data-report="share" data-mid="${esc(m.id)}">Share summary</button><button type="button" class="btn alt" data-report="csv" data-mid="${esc(m.id)}">Download CSV</button></div>`;
}

/* ----- CSV ----- */
function csvEsc(v){ v=String(v==null?'':v); return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v; }
/* On an iPad or phone this opens the share sheet (Files, Mail, AirDrop). On a computer it downloads. */
async function saveFile(file,done){
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare&&navigator.canShare({files:[file]})){
    try{await navigator.share({files:[file]});return;}catch(e){if(e&&e.name==='AbortError')return;}
  }
  const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1500);if(done)toast(done);
}
const downloadFile=(name,text,done)=>saveFile(new File([text],name,{type:'text/csv'}),done);
const CSV_COLS=REPORT_COLS.concat(DETAIL_COLS);
function csvRows(m){ return (m.playerSummary||[]).map(p=>[m.date,m.opponent,resultWord(m),`${m.ourSets}-${m.oppSets}`,p.num,p.name,p.pos||''].concat(CSV_COLS.map(([k])=>(p.stats||{})[k]||0)).concat([(p.errors||[]).map(e=>e.category+': '+e.type).join('; ')])); }
const CSV_HEAD=['Date','Opponent','Result','Sets','Number','Player','Position'].concat(CSV_COLS.map(c=>c[1])).concat(['Error detail']);
const toCSV=rows=>[CSV_HEAD].concat(rows).map(r=>r.map(csvEsc).join(',')).join('\n');
const fileSafe=s=>String(s||'match').replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'').toLowerCase();
$('#seasonHistory').addEventListener('click',e=>{
  const b=e.target.closest('[data-report]'); if(!b) return;
  const m=state.seasonMatches.find(x=>x.id===b.dataset.mid); if(!m) return;
  if(b.dataset.report==='print') printHTML(`Courtside vs ${m.opponent} ${m.date}`,matchReportBody(m));
  else if(b.dataset.report==='csv'){ downloadFile(`courtside-${fileSafe(m.opponent)}-${m.date}.csv`,toCSV(csvRows(m)),'CSV saved to your downloads.'); }
  else {
    const text=shareText(m);
    if(navigator.share) navigator.share({title:`Courtside vs ${m.opponent}`,text}).catch(()=>{});
    else if(navigator.clipboard) navigator.clipboard.writeText(text).then(()=>toast('Summary copied. Paste it into a message.'),()=>toast('Could not copy the summary.'));
    else toast('Sharing is not available in this browser.');
  }
});
$('#exportSeasonCsv').onclick=()=>{
  if(!state.seasonMatches.length){ toast('Save a match first.'); return; }
  downloadFile(`courtside-season-${todayStr()}.csv`,toCSV(state.seasonMatches.flatMap(csvRows)),'Season CSV saved to your downloads.');
};

/* ----- lineup card for the referee ----- */
function lineupCardBody(){
  const g=(typeof nextGame==='function'&&nextGame())||state.gameInfo||{};
  const cell=pos=>{const p=player(state.lineup[pos]);return `<div><small>Position ${pos+1}</small><b>${p?(p.num!=null?'#'+esc(p.num):''):'&nbsp;'}</b><span>${p?esc(p.name):'&nbsp;'}</span></div>`;};
  const inSix=new Set(state.lineup.filter(Boolean));
  const libs=state.players.filter(p=>p.pos==='Libero'), rest=state.players.filter(p=>!inSix.has(p.id)).sort((a,b)=>(a.num??999)-(b.num??999));
  return `<h1>Lineup card</h1><p class="sub">Courtside${g.opponent?' vs '+esc(g.opponent):''}${g.date?', '+esc(g.date):''}${g.location?', '+esc(g.location):''}</p><h2>Starting six (server in position 1)</h2><div class="pos">${[3,2,1,4,5,0].map(cell).join('')}</div><p class="sub">Front row: positions 4, 3, 2 &nbsp; Back row: positions 5, 6, 1</p><h2>Libero</h2><p>${libs.length?libs.map(p=>(p.num!=null?'#'+esc(p.num)+' ':'')+esc(p.name)).join(', '):'None listed'}</p><h2>Roster</h2><table><tr><th>#</th><th>Player</th><th>Position</th></tr>${rest.map(p=>`<tr><td>${p.num!=null?esc(p.num):''}</td><td>${esc(p.name)}</td><td>${esc(p.pos||'')}</td></tr>`).join('')}</table><div class="sig"><span>Head coach</span><span>Captain</span><span>Referee</span></div>`;
}
$('#printLineupCard').onclick=()=>printHTML('Lineup card',lineupCardBody());
