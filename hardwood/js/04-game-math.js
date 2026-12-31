/* ---------- The numbers ----------
   Every game is one list of events. The score, box score, fouls, minutes and shot chart are all worked out from
   that list, so undoing or fixing one event fixes everything that depends on it. */
const STATS = {m2:'Made 2',x2:'Missed 2',m3:'Made 3',x3:'Missed 3',ft:'Free throw',fx:'Missed free throw',or:'Offensive rebound',dr:'Defensive rebound',ast:'Assist',stl:'Steal',blk:'Block',to:'Turnover',pf:'Foul'};
const RAW = Object.keys(STATS), PTS = {m2:2,m3:3,ft:1};
const TO_TYPES = ['Bad pass','Lost ball','Travel','Double dribble','Out of bounds','3 seconds','Shot clock','10 seconds','Offensive foul'];
const FOUL_TYPES = ['Shooting','Reach','Push','Block','Loose ball','Offensive foul','Technical'];

/* a box score line from raw counts */
function line(s = {}){
  const g = k => +s[k] || 0, fgm = g('m2')+g('m3'), fga = fgm+g('x2')+g('x3'), fta = g('ft')+g('fx');
  return {pts:2*g('m2')+3*g('m3')+g('ft'),fgm,fga,m3:g('m3'),a3:g('m3')+g('x3'),ftm:g('ft'),fta,or:g('or'),dr:g('dr'),reb:g('or')+g('dr'),ast:g('ast'),stl:g('stl'),blk:g('blk'),to:g('to'),pf:g('pf'),min:g('min'),pm:g('pm'),
    fg:fga?fgm/fga:null,p3:g('m3')+g('x3')?g('m3')/(g('m3')+g('x3')):null,ftp:fta?g('ft')/fta:null,efg:fga?(fgm+.5*g('m3'))/fga:null,poss:fga+.44*fta-g('or')+g('to')};
}
const addStats = (a,b) => { [...RAW,'min','pm'].forEach(k => { if (b && b[k]) a[k] = (a[k]||0) + b[k]; }); return a; };
const sumStats = list => list.reduce((t,s) => addStats(t,s), {});
const pct = v => v == null ? '\u2013' : Math.round(v*100) + '%';
const mins = s => s ? Math.round(s/60) : 0;
const pName = p => (p.num != null ? '#'+p.num+' ' : '') + p.name;
const statPlayerLabel = p => (p.num != null ? '#'+p.num+' ' : '') + p.name.split(' ')[0];
const plural = (n,w) => n + ' ' + (n === 1 ? w : /[^aeiou]y$/.test(w) ? w.slice(0,-1)+'ies' : w+'s');
const niceDate = d => { const x = new Date(d+'T12:00:00'); return isNaN(x) ? d : x.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}); };
const WL = m => m.winner === 'us' ? 'W' : m.winner === 'opp' ? 'L' : 'T';
const periodName = (i,n = 4) => i < n ? (n === 2 ? `Half ${i+1}` : `Q${i+1}`) : i === n ? 'OT' : `OT${i-n+1}`;
function seasonStat(id,k){ const t = {}; state.seasonMatches.forEach(m => { const p = (m.playerSummary||[]).find(x => x.id === id); if (p) addStats(t,p.stats); }); return line(t)[k] || 0; }

/* ----- the half court, in feet. x runs 0 to 50 across, y from the baseline out ----- */
const HOOP = {
  at:[25,5.25],
  is3:(x,y) => y <= 5.25 ? Math.abs(x-25) >= 19.75 : Math.hypot(x-25,y-5.25) >= 19.75,
  /* shot chart areas */
  zone(x,y){ const d = Math.hypot(x-25,y-5.25); if (HOOP.is3(x,y)) return y < 13 ? 'Corner 3' : 'Above the break 3'; if (d < 5) return 'At the rim'; if (Math.abs(x-25) <= 6 && y <= 19) return 'In the lane'; return 'Mid-range'; },
  lines:`<g fill="none" stroke="#9fb0a8" stroke-width=".32"><rect x="19" y="0" width="12" height="19" fill="#e4ece7"/><path d="M19 19A6 6 0 0 0 31 19"/><path d="M5.250 0V5.250A19.750 19.750 0 0 0 44.750 5.250V0"/><path d="M18 7H19M18 11H19M18 14.200H19M31 7H32M31 11H32M31 14.200H32"/></g><path d="M22 4H28" stroke="#12281f" stroke-width=".5"/><circle cx="25" cy="5.250" r=".9" fill="none" stroke="#d9500a" stroke-width=".4"/>`,
  svg:(inner,label,h = 40,cls = '') => `<svg class="hc ${cls}" viewBox="-.5 -.5 51 ${h+1}" role="img" aria-label="${esc(label)}"><rect width="50" height="${h}" fill="#f1f5f2" stroke="#9fb0a8" stroke-width=".32"/>${HOOP.lines}${inner}</svg>`
};
const shotMark = (s,o = '') => s[2] ? `<circle cx="${s[0]}" cy="${s[1]}" r=".95" fill="#15803d" stroke="#fff" stroke-width=".25" ${o}/>` : `<path d="M${s[0]-.8} ${s[1]-.8}l1.600 1.600m0-1.600l-1.600 1.600" stroke="#c62828" stroke-width=".5" stroke-linecap="round" ${o}/>`;
const ZONES = ['At the rim','In the lane','Mid-range','Corner 3','Above the break 3'];
function shotChartHTML(shots,label = 'Shot chart'){
  if (!shots.length) return '<p class="empty">No shot spots yet. Tap the court during a live game to mark where shots come from.</p>';
  const z = {}; ZONES.forEach(n => z[n] = [0,0]); shots.forEach(s => { const r = z[HOOP.zone(s[0],s[1])]; r[1]++; if (s[2]) r[0]++; });
  return `<div class="shotc"><div>${HOOP.svg(shots.map(s => shotMark(s)).join(''),`${label}: ${shots.filter(s => s[2]).length} of ${shots.length} made`,34)}<p class="empty skey"><i class="mk"></i>Made <i class="ms"></i>Missed</p></div><table><tr><th>Where</th><th>Made</th><th>FG%</th></tr>${ZONES.filter(n => z[n][1]).map(n => `<tr><td>${n}</td><td>${z[n][0]} of ${z[n][1]}</td><td>${pct(z[n][0]/z[n][1])}</td></tr>`).join('')}</table></div>`;
}

/* ----- work a game out from its events -----
   Event: {k kind, p player, q period (from 0), c seconds left (if the clock was used), x,y shot spot, ty detail, n their jersey}
   Kinds: any key of STATS; o1 o2 o3 their points; of their foul; tm / ot timeouts; sub {out,in}; per next period; adj {s,v} score fix */
function runGame(g){
  const S = g.set, R = {our:0,opp:0,per:[[0,0]],foul:[[0,0]],tm:[0,0],five:[...g.start],q:0,pl:{},scout:{},units:{},shots:[],rows:[]};
  const P = id => R.pl[id] = R.pl[id] || {stats:{},to:[],pf:[],shots:[]}, len = q => 60*(q < S.periods ? S.mins : S.ot), timed = g.ev.some(e => e.c != null);
  let since = len(0), ukey = '', u = null; g.start.forEach(P);
  const unit = () => { const k = R.five.length === 5 ? [...R.five].sort().join('|') : ''; if (k !== ukey){ ukey = k; u = k ? R.units[k] = R.units[k] || [0,0,0] : null; } };
  const credit = c => { if (!timed) return; const d = Math.max(0,since-c); R.five.forEach(id => { const s = P(id).stats; s.min = (s.min||0)+d; }); if (u) u[2] += d; since = c; };
  const score = (us,v) => { R[us?'our':'opp'] += v; R.per[R.q][us?0:1] += v; R.five.forEach(id => { const s = P(id).stats; s.pm = (s.pm||0)+(us?v:-v); }); if (u) u[us?0:1] += v; };
  unit();
  g.ev.forEach(e => {
    if (STATS[e.k]){ const r = P(e.p), s = r.stats; s[e.k] = (s[e.k]||0)+1; if (PTS[e.k]) score(1,PTS[e.k]);
      if (e.x != null){ const h = [e.x,e.y,e.k[0] === 'm' ? 1 : 0]; r.shots.push(h); R.shots.push(h); }
      if (e.k === 'to') r.to.push(e.ty || 'Not set');
      if (e.k === 'pf'){ r.pf.push(e.ty || 'Not set'); R.foul[R.q][0]++; if (e.ty === 'Offensive foul'){ s.to = (s.to||0)+1; r.to.push('Offensive foul'); } } }
    else if (e.k === 'o1' || e.k === 'o2' || e.k === 'o3') score(0,+e.k[1]);
    else if (e.k === 'of') R.foul[R.q][1]++;
    else if (e.k === 'tm') R.tm[0]++; else if (e.k === 'ot') R.tm[1]++;
    else if (e.k === 'adj') score(e.s === 'our',e.v);
    else if (e.k === 'sub'){ credit(e.c ?? since); R.five = e.five ? [...e.five] : R.five.map(id => id === e.out ? e.in : id); if (e.in) P(e.in); R.five.forEach(P); unit(); }
    else if (e.k === 'per'){ credit(0); R.q++; R.per.push([0,0]); R.foul.push([0,0]); since = len(R.q); }
    if (e.n != null){ const t = R.scout[e.n] = R.scout[e.n] || {pts:0,m3:0,pf:0}; if (e.k[0] === 'o' && +e.k[1]){ t.pts += +e.k[1]; if (e.k === 'o3') t.m3++; } if (e.k === 'of') t.pf++; }
    R.rows.push([R.our,R.opp,R.q]);
  });
  if (g.clock != null && timed) credit(Math.max(0,Math.min(since,g.clock)));
  /* a new quarter resets team fouls; overtime carries on from the last quarter */
  R.bonus = i => { let n = R.foul[R.q][i]; for (let q = R.q; q >= S.periods; q--) n += R.foul[q-1][i]; return n; };
  return R;
}

/* ----- box score tables ----- */
const BOX = [['pts','Pts'],['fgm','FG'],['m3','3PT'],['ftm','FT'],['or','Off'],['dr','Def'],['reb','Reb'],['ast','Ast'],['stl','Stl'],['blk','Blk'],['to','TO'],['pf','Fouls'],['pm','+/\u2212']];
const boxCell = (L,k) => k === 'fgm' ? L.fgm+'\u2013'+L.fga : k === 'm3' ? L.m3+'\u2013'+L.a3 : k === 'ftm' ? L.ftm+'\u2013'+L.fta : k === 'pm' ? (L.pm > 0 ? '+' : '')+L.pm : L[k];
function boxTable(list,noPm){
  const min = list.some(p => (p.stats||{}).min), C = BOX.filter(c => !(noPm && c[0] === 'pm')), T = line(sumStats(list.map(p => p.stats)));
  return `<div class="totals-scroll"><table class="box"><tr><th>Player</th>${min?'<th>Min</th>':''}${C.map(c => `<th>${c[1]}</th>`).join('')}</tr>${list.map(p => { const L = line(p.stats); return `<tr><td>${esc(pName(p))}</td>${min?`<td>${mins(L.min)}</td>`:''}${C.map(([k]) => `<td class="${k==='pts'?'b':''}">${boxCell(L,k)}</td>`).join('')}</tr>`; }).join('')}<tr class="tot"><td>Team</td>${min?'<td></td>':''}${C.map(([k]) => `<td>${k==='pm'?'':boxCell(T,k)}</td>`).join('')}</tr></table></div><p class="empty">Shooting: ${pct(T.fg)} from the field, ${pct(T.p3)} from three, ${pct(T.ftp)} at the line. Effective FG ${pct(T.efg)}, which counts a three as worth more than a two.</p>`;
}
const periodTable = (per,us,them,n = 4) => `<table class="ptable"><tr><th></th>${per.map((_,i) => `<th>${periodName(i,n)}</th>`).join('')}<th>Final</th></tr>${[[us,0],[them,1]].map(([t,i]) => `<tr><td>${esc(t)}</td>${per.map(p => `<td>${p[i]}</td>`).join('')}<td class="b">${per.reduce((s,p) => s+p[i],0)}</td></tr>`).join('')}</table>`;
const tally = a => Object.entries(a.reduce((o,x) => (o[x] = (o[x]||0)+1,o),{})).sort((x,y) => y[1]-x[1]);
