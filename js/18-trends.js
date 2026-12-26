/* ---------- Set-by-set tables, advanced (detailed-mode) stats and season trends ---------- */
function setTableHTML(m){
  const ss=m.setStats||[]; if(!(m.results||[]).length) return '';
  return `<h4 class="cost-h">Set by set</h4><div class="totals-scroll"><table><tr><th>Set</th><th>Score</th><th>Kills</th><th>Aces</th><th>Blocks</th><th>Digs</th><th>Errors</th></tr>${m.results.map((r,i)=>{const s=ss[i];return `<tr><td>${i+1}${r.partial?' (unfinished)':''}</td><td>${r.our}\u2013${r.opp}</td>${s?`<td>${s.kill||0}</td><td>${s.ace||0}</td><td>${s.block||0}</td><td>${s.dig||0}</td><td>${s.error||0}</td>`:'<td colspan="5" class="empty">Not tracked for this match</td>'}</tr>`;}).join('')}</table></div>`;
}
const pct=(n,d)=>d?(n/d):null, fmtPct=v=>v===null?'\u2014':(v*100).toFixed(0)+'%', fmtHit=v=>v===null?'\u2014':(v<0?'-':'')+Math.abs(v).toFixed(3).replace(/^0/,'');
function advancedStats(st,errs){
  const E=(errs||[]).filter(e=>e.category==='Kill').length, SE=(errs||[]).filter(e=>e.category==='Ace').length;
  const k=st.kill||0, att=st.att||0, TA=k+E+att;
  const rec=(st.r3||0)+(st.r2||0)+(st.r1||0)+(st.r0||0), serves=(st.ace||0)+(st.srv||0)+SE;
  return {TA,hit:TA&&(att>0)?(k-E)/TA:null,rec,avg:rec?((3*(st.r3||0)+2*(st.r2||0)+(st.r1||0))/rec):null,good:pct((st.r3||0)+(st.r2||0),rec),serves,inPct:(st.srv>0)?pct((st.ace||0)+(st.srv||0),serves):null,acePct:(st.srv>0)?pct(st.ace||0,serves):null};
}
function detailHTML(st,errs){
  if(!((st.att||0)+(st.srv||0)+(st.r3||0)+(st.r2||0)+(st.r1||0)+(st.r0||0))) return '';
  const a=advancedStats(st,errs);
  return `<h4>Detailed stats</h4><table class="pl-sheet"><tr><td>Hitting % (kills &minus; attack errors) / attempts</td><td>${fmtHit(a.hit)}${a.TA?` <small>(${a.TA} attempts)</small>`:''}</td></tr><tr><td>Serve receive average (0 to 3)</td><td>${a.avg===null?'\u2014':a.avg.toFixed(2)}${a.rec?` <small>(${a.rec} passes)</small>`:''}</td></tr><tr><td>Good passes (2 or 3)</td><td>${fmtPct(a.good)}</td></tr><tr><td>Serves in play</td><td>${fmtPct(a.inPct)}${a.serves?` <small>(${a.serves} serves)</small>`:''}</td></tr><tr><td>Ace %</td><td>${fmtPct(a.acePct)}</td></tr></table>`;
}
function teamDetailLine(players){
  const st={}, errs=[]; players.forEach(p=>{ Object.entries(p.stats||p.s||{}).forEach(([k,v])=>st[k]=(st[k]||0)+v); (p.errors||[]).forEach(e=>errs.push(e)); });
  if(!((st.att||0)+(st.srv||0)+(st.r3||0)+(st.r2||0)+(st.r1||0)+(st.r0||0))) return '';
  const a=advancedStats(st,errs);
  return `<p class="cost-top"><b>Team detail:</b> hitting ${fmtHit(a.hit)} · pass average ${a.avg===null?'\u2014':a.avg.toFixed(2)} · good passes ${fmtPct(a.good)} · serves in ${fmtPct(a.inPct)}</p>`;
}
{ const _costHTML=costHTML; costHTML=function(p,f,a){ return _costHTML(p,f,a)+teamDetailLine(p); }; }

/* ----- season trends ----- */
function trendSVG(vals,labels,color,bars,fmt){
  const w=320,h=120,px=26,py=18,n=vals.length;
  const lo=Math.min(0,...vals), hi=Math.max(0,...vals), span=(hi-lo)||1, y=v=>h-py-((v-lo)/span)*(h-2*py), x=i=>px+(n===1?0:i*(w-2*px)/(n-1));
  const zero=y(0);
  const body=bars
    ? vals.map((v,i)=>{const bw=Math.min(26,(w-2*px)/n*.6),yy=Math.min(y(v),zero);return `<rect x="${(x(i)-bw/2).toFixed(1)}" y="${yy.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(1,Math.abs(y(v)-zero)).toFixed(1)}" rx="3" fill="${v>=0?'#22a06b':'#d64545'}"/>`;}).join('')
    : `<polyline points="${vals.map((v,i)=>x(i).toFixed(1)+','+y(v).toFixed(1)).join(' ')}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round"/>${vals.map((v,i)=>`<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="3.5" fill="${color}"/>`).join('')}`;
  return `<svg viewBox="0 0 ${w} ${h}" class="trend-svg" role="img" aria-label="Trend across ${n} matches"><line x1="${px}" y1="${zero.toFixed(1)}" x2="${w-px}" y2="${zero.toFixed(1)}" stroke="#d5dbea"/>${body}<text x="${px}" y="${h-3}" font-size="10" fill="currentColor">${esc(labels[0])}</text><text x="${w-px}" y="${h-3}" font-size="10" text-anchor="end" fill="currentColor">${esc(labels[n-1])}</text><text x="${w-px}" y="11" font-size="11" font-weight="700" text-anchor="end" fill="currentColor">${fmt(vals[n-1])}</text></svg>`;
}
function renderTrends(){
  const el=$('#trendPanel'); if(!el) return;
  const ms=state.seasonMatches.slice().sort((a,b)=>(a.date||'').localeCompare(b.date||'')||String(a.id).localeCompare(String(b.id)));
  if(ms.length<2){ el.innerHTML='<p class="empty">Save at least two matches to see trends across the season.</p>'; return; }
  const labels=ms.map(m=>(m.date||'').slice(5)), tot=ms.map(matchTotals);
  const card=(title,note,svg)=>`<div class="trend-card"><h5>${title}</h5>${svg}<p class="empty">${note}</p></div>`;
  const charts=[
    card('Point differential','Points scored minus points allowed',trendSVG(tot.map(x=>x.pf-x.pa),labels,'#6d4aff',true,v=>(v>0?'+':'')+v)),
    card('Errors per match','Lower is better',trendSVG(tot.map(x=>x.t.error),labels,'#d64545',false,v=>v)),
    card('Kills per match','Higher is better',trendSVG(tot.map(x=>x.t.kill),labels,'#22a06b',false,v=>v))
  ];
  const hit=ms.map(m=>{ const st={},errs=[]; (m.playerSummary||[]).forEach(p=>{Object.entries(p.stats||{}).forEach(([k,v])=>st[k]=(st[k]||0)+v);(p.errors||[]).forEach(e=>errs.push(e));}); return st.att>0?advancedStats(st,errs).hit:null; });
  const idx=hit.map((v,i)=>v===null?-1:i).filter(i=>i>=0);
  if(idx.length>=2) charts.push(card('Team hitting %','Matches tracked in detailed mode',trendSVG(idx.map(i=>hit[i]),idx.map(i=>labels[i]),'#0ea5e9',false,v=>fmtHit(v))));
  el.innerHTML=`<div class="trend-grid">${charts.join('')}</div>`;
}
{ const _ra=renderAnalytics; renderAnalytics=function(){ _ra(); renderTrends(); renderScoutSeason(); }; }
