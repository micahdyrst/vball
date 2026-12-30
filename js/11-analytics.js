const KEY_BY_POS={'Outside hitter':['kill','ace','error'],'Opposite':['kill','ace','error'],'Setter':['assist','ace','error'],'Middle blocker':['kill','block','error'],'Libero':['dig','error'],'Defensive specialist':['dig','error']};
const STAT_LABEL={kill:'Kills',ace:'Aces',block:'Blocks',dig:'Digs',assist:'Assists',error:'Errors'};
function radarSVG(st){
  const ax=['kill','dig','ace','block','assist','error'],vals=ax.map(k=>st[k]||0),mx=Math.max(1,...vals),cx=150,cy=130,R=90;
  const pt=(i,f)=>{const a=-Math.PI/2+i*Math.PI/3;return [cx+Math.cos(a)*R*f,cy+Math.sin(a)*R*f];};
  const fmt=p=>p.map(n=>n.toFixed(1)).join(',');
  return `<svg viewBox="0 0 300 260" class="radar" role="img" aria-label="Spider chart of kills, digs, aces, blocks, assists and errors">${[.33,.66,1].map(f=>`<polygon points="${ax.map((_,i)=>fmt(pt(i,f))).join(' ')}" fill="none" stroke="#d5dbea"/>`).join('')}${ax.map((_,i)=>{const p=pt(i,1);return `<line x1="${cx}" y1="${cy}" x2="${p[0].toFixed(1)}" y2="${p[1].toFixed(1)}" stroke="#d5dbea"/>`;}).join('')}<polygon points="${vals.map((v,i)=>fmt(pt(i,v/mx))).join(' ')}" fill="rgba(109,74,255,.28)" stroke="#6d4aff" stroke-width="2"/>${ax.map((k,i)=>{const p=pt(i,1.2),c=Math.cos(-Math.PI/2+i*Math.PI/3);return `<text x="${p[0].toFixed(1)}" y="${p[1].toFixed(1)}" text-anchor="${Math.abs(c)<.2?'middle':c>0?'start':'end'}" dominant-baseline="middle" font-size="12" fill="currentColor">${STAT_LABEL[k]} ${vals[i]}</text>`;}).join('')}</svg>`;
}
function playersHTML(list){
  if(!list||!list.length)return '<p class="empty">No players.</p>';
  return list.map(p=>{
    const st=p.stats||p.s||{},errs=p.errors||[],pos=p.pos||(player(p.id)||{}).pos||'';
    const keys=KEY_BY_POS[pos]||['kill','ace','dig','error'],g={};
    errs.forEach(e=>{g[e.category]=g[e.category]||{};g[e.category][e.type]=(g[e.category][e.type]||0)+1;});
    const errHTML=Object.keys(g).length?Object.keys(g).map(c=>'<div class="err-cat"><span class="err-label">'+esc(c)+'</span>'+Object.entries(g[c]).map(([t,n])=>'<span class="chip">'+esc(t)+(n>1?' ×'+n:'')+'</span>').join('')+'</div>').join(''):'<p class="empty">No errors recorded.</p>';
    return `<details class="pl-card"><summary><span class="pl-name">${esc((p.num!=null?'#'+p.num+' ':'')+p.name)}</span><span class="pl-role">${esc(POS_ABBR[pos]||pos)}</span><span class="kchips">${keys.map(k=>`<span class="kchip ${k==='error'?'err':''}"><b>${st[k]||0}</b> ${STAT_LABEL[k]}</span>`).join('')}</span></summary><div class="pl-body"><div><table class="pl-sheet"><tr><th>Stat</th><th>Total</th></tr>${['kill','ace','block','dig','assist','error'].map(k=>`<tr><td>${STAT_LABEL[k]}</td><td>${st[k]||0}</td></tr>`).join('')}</table><h4>Errors by type</h4>${errHTML}${detailHTML(st,errs)}</div><div>${radarSVG(st)}</div></div></details>`;
  }).join('');
}
const setLine=r=>(r||[]).map(x=>Array.isArray(x)?x[0]+'–'+x[1]:x.our+'–'+x.opp).join(', ');
const sumPts=(res,side)=>(res||[]).reduce((n,r)=>n+(Array.isArray(r)?(side==='our'?r[0]:r[1]):(r[side]||0)),0);
function costHTML(players,pf,pa){
  if(!(pf+pa))return '<p class="empty">No points yet.</p>';
  const sum=k=>players.reduce((n,p)=>n+(((p.stats||p.s||{})[k])||0),0);
  const K=sum('kill'),A=sum('ace'),B=sum('block'),E=sum('error'),other=Math.max(0,pf-K-A-B),oppOwn=Math.max(0,pa-E);
  const byCat={},byType={};
  players.forEach(p=>(p.errors||[]).forEach(e=>{byCat[e.category]=(byCat[e.category]||0)+1;const k=e.category+': '+e.type.charAt(0).toLowerCase()+e.type.slice(1);byType[k]=(byType[k]||0)+1;}));
  const row=(l,n,tot,c)=>`<div class="cost-row"><span>${esc(l)}</span><div class="cost-bar"><i class="${c}" style="width:${tot?Math.min(100,Math.round(n/tot*100)):0}%"></i></div><b>${n}</b></div>`;
  const cats=Object.entries(byCat).sort((a,b)=>b[1]-a[1]);
  const top=Object.entries(byType).sort((a,b)=>b[1]-a[1]).slice(0,5);
  return `<div class="cost-grid"><div><h5>Points we won (${pf})</h5>${row('Kills',K,pf,'good')}${row('Aces',A,pf,'good')}${row('Blocks',B,pf,'good')}${row('Opponent errors and other',other,pf,'mid')}</div><div><h5>Points we lost (${pa})</h5>${cats.map(([c,n])=>row(c+' errors',n,pa,'bad')).join('')||row('Our errors',E,pa,'bad')}${row('Opponent winners and other',oppOwn,pa,'mid')}</div></div>${top.length?`<p class="cost-top"><b>Biggest leaks:</b> ${top.map(([k,n])=>esc(k)+' ×'+n).join(', ')}</p>`:''}<p class="empty cost-note">&ldquo;Other&rdquo; is any point not credited to one of our recorded kills, aces, blocks or errors, so it includes opponent errors and points added by hand.</p>`;
}
function renderCost(){
  const ms=state.seasonMatches,el=$('#costPanel');if(!el)return;
  el.innerHTML=ms.length?costHTML(ms.flatMap(m=>m.playerSummary||[]),ms.reduce((n,m)=>n+sumPts(m.results,'our'),0),ms.reduce((n,m)=>n+sumPts(m.results,'opp'),0)):'<p class="empty">Save a match to see where your points come from and where they go.</p>';
}
function matchCardHTML(m){
  const res=m.winner==='Courtside'?'Win':m.winner==='Draw'?'Draw':'Loss';
  const total=(m.playerSummary||[]).reduce((n,p)=>n+((p.stats&&p.stats.error)||(p.errors||[]).length||0),0);
  return '<details class="match-card"><summary><span class="mdate">'+esc(niceDate(m.date))+'</span><span class="mopp">'+esc(m.opponent)+'</span><span class="mscore">'+m.ourSets+'–'+m.oppSets+'</span><span class="mres '+res.toLowerCase()+'">'+res+'</span><span class="merr">'+total+(total===1?' error':' errors')+'</span></summary><div class="match-body"><p class="set-line"><b>Sets:</b> '+esc(setLine(m.results))+'</p><p class="empty">Tap a player for the full stat sheet.</p>'+setTableHTML(m)+'<h4 class="cost-h">Where the points went</h4>'+costHTML(m.playerSummary||[],sumPts(m.results,'our'),sumPts(m.results,'opp'))+playersHTML(m.playerSummary)+reportButtonsHTML(m)+'</div></details>';
}
function pmCardHTML(m,open){
  const tot=t=>(m.teams[t]||[]).reduce((n,p)=>n+(((p.stats||p.s||{}).error)||0),0),e=tot(0)+tot(1);
  return `<details class="match-card" ${open?'open':''}><summary><span class="mdate">${esc(niceDate(m.date))}</span><span class="mopp">${esc(m.names[0])} vs ${esc(m.names[1])}</span><span class="mscore">${m.sets[0]}–${m.sets[1]}</span><span class="merr">${e}${e===1?' error':' errors'}</span></summary><div class="match-body"><p class="set-line"><b>Sets:</b> ${esc(setLine(m.res))}</p><p class="empty">Tap a player for the full stat sheet.</p><h3 class="pm-h">${esc(m.names[0])}</h3>${costHTML(m.teams[0],sumPts(m.res,'our'),sumPts(m.res,'opp'))}${playersHTML(m.teams[0])}<h3 class="pm-h" style="margin-top:14px">${esc(m.names[1])}</h3>${costHTML(m.teams[1],sumPts(m.res,'opp'),sumPts(m.res,'our'))}${playersHTML(m.teams[1])}</div></details>`;
}
function renderAnalytics(){
  renderCost();
  const matches=state.seasonMatches, wins=matches.filter(m=>m.winner==='Courtside').length, losses=matches.filter(m=>m.winner==='Opponent').length;
  const pointsFor=matches.reduce((n,m)=>n+m.results.reduce((a,r)=>a+r.our,0),0),pointsAgainst=matches.reduce((n,m)=>n+m.results.reduce((a,r)=>a+r.opp,0),0);
  $('#seasonOverview').innerHTML=[['Matches',matches.length],['Wins',wins],['Losses',losses],['Win rate',matches.length?Math.round(wins/matches.length*100)+'%':'—'],['Points for',pointsFor],['Points against',pointsAgainst]].map(([k,v])=>`<div class="metric"><small>${k}</small><strong>${v}</strong></div>`).join('');
  $('#seasonHistory').innerHTML=matches.length?matches.slice().reverse().map(matchCardHTML).join(''):'<p class="empty">Save a match result to start building your season history.</p>';
  $('#seasonPlayerStats').innerHTML=state.players.length?`<table><tr><th>Player</th>${STAT_KEYS.map(k=>`<th>${k[1]}</th>`).join('')}</tr>${state.players.map(p=>`<tr><td>${esc(p.name)}</td>${STAT_KEYS.map(([k])=>`<td>${seasonStat(p.id,k)}</td>`).join('')}</tr>`).join('')}</table>`:'<p class="empty">Add players to see season player totals.</p>';
}
