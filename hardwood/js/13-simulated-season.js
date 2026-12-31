/* ---------- Simulated season ---------- */
const SIM_OPPONENTS = ['Lincoln High','Westview','Riverside','North Ridge','Oak Park','Eastside','Hillcrest','Valley Prep','Summit','Central'];
const SIM_ROSTER = [['Maya Lopez',3,'Point guard'],['Jordan Reed',7,'Shooting guard'],['Priya Shah',12,'Small forward'],['Taylor Brooks',24,'Power forward'],['Sam Nguyen',33,'Center'],['Chloe Martin',10,'Shooting guard'],['Alex Rivera',21,'Small forward'],['Riley Kim',2,'Point guard'],['Dana Wells',42,'Power forward'],['Imani Cole',15,'Center']];
/* chance weights per position: 2s, 3s, trips to the line, rebounds, assists, steals, blocks, turnovers, fouls. s = shooting touch */
const SIM_PROFILE = {'Point guard':{t2:3,t3:3,ft:2,rb:2,as:6,st:3,bl:0,to:4,pf:2,s:.02},'Shooting guard':{t2:3,t3:5,ft:2,rb:2,as:3,st:3,bl:0,to:3,pf:2,s:.03},'Small forward':{t2:4,t3:3,ft:2,rb:4,as:2,st:2,bl:1,to:2,pf:3,s:0},'Power forward':{t2:5,t3:1,ft:3,rb:6,as:1,st:1,bl:2,to:2,pf:3,s:0},'Center':{t2:5,t3:0,ft:3,rb:8,as:1,st:1,bl:4,to:2,pf:4,s:.03}};
function simRng(seed){ return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15,1 | seed); t = t + Math.imul(t ^ t >>> 7,61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
/* play one game possession by possession through the same event list a real game uses */
function simGame(rnd,i,date,skill){
  const g = {ev:[],start:lineupIds(),n:0,set:{...HS_RULES},clock:0}, prof = id => SIM_PROFILE[(player(id)||{}).pos] || SIM_PROFILE['Small forward'], bench = state.players.map(p => p.id).filter(id => !g.start.includes(id));
  let five = [...g.start], c = 480; const fouls = {}, add = e => { e.i = ++g.n; e.c = Math.max(0,Math.round(c)); g.ev.push(e); }, pickBy = k => { const w = five.map(id => .15+prof(id)[k]); let r = rnd()*w.reduce((a,b) => a+b,0); for (let j = 0; j < 5; j++) if ((r -= w[j]) <= 0) return five[j]; return five[4]; }, choice = a => a[Math.floor(rnd()*a.length)], nums = [4,11,23,30];
  const spot = three => { if (three){ const a = (rnd()*150+15)*Math.PI/180, d = 20.2+rnd()*2.5, y = 5.25+Math.sin(a)*d, x = 25+Math.cos(a)*d; return rnd() < .3 ? [rnd() < .5 ? 3.5 : 46.5,+(4+rnd()*6).toFixed(1)] : [+Math.max(2,Math.min(48,x)).toFixed(1),+y.toFixed(1)]; } const rim = rnd() < .55, d = rim ? 1+rnd()*3.5 : 6+rnd()*11, a = (rnd()*160+10)*Math.PI/180; return [+(25+Math.cos(a)*d).toFixed(1),+(5.25+Math.sin(a)*d).toFixed(1)]; };
  const sub = () => { const out = choice(five), pool = bench.filter(id => !five.includes(id) && (fouls[id]||0) < 5).concat(g.start.filter(id => !five.includes(id) && (fouls[id]||0) < 5)); if (!pool.length) return; const inn = choice(pool); add({k:'sub',out,in:inn}); five = five.map(id => id === out ? inn : id); };
  for (let q = 0; q < 4; q++){ c = 480; if (q) { add({k:'per'}); g.ev[g.ev.length-1].c = 0; }
    while ((c -= 12+rnd()*14) > 4){
      if (rnd() < .16) sub();
      /* ours */
      const r = rnd(); if (r < .17){ add({k:'to',p:pickBy('to'),ty:choice(['Bad pass','Bad pass','Bad pass','Lost ball','Lost ball','Travel','Travel','Double dribble','3 seconds'])}); }
      else if (r < .27){ add({k:'of',n:choice(nums)}); const p = pickBy('ft'); for (let j = 0; j < 2; j++) add({k:rnd() < .66+prof(p).s ? 'ft' : 'fx',p}); }
      else { const three = rnd() < .3, p = pickBy(three ? 't3' : 't2'), [x,y] = spot(three), rim = Math.hypot(x-25,y-5.25) < 5, ok = rnd() < (three ? .34 : rim ? .58 : .38)+prof(p).s+skill; add({k:(ok ? 'm' : 'x')+(three ? 3 : 2),p,x,y}); if (ok){ if (rnd() < .56){ let a = pickBy('as'); if (a !== p) add({k:'ast',p:a}); } } else if (rnd() < .3){ add({k:'or',p:pickBy('rb')}); if (rnd() < .5){ const p2 = pickBy('t2'); add({k:rnd() < .5 ? 'm2' : 'x2',p:p2,x:+(23+rnd()*4).toFixed(1),y:+(6+rnd()*3).toFixed(1)}); } } }
      if ((c -= 12+rnd()*14) <= 2) break;
      /* theirs */
      const s = rnd(); if (s < .1) add({k:'stl',p:pickBy('st')}); else if (s < .17){} else if (s < .37){ const p = pickBy('pf'); add({k:'pf',p,ty:choice(['Reach','Reach','Shooting','Shooting','Block','Push','Loose ball'])}); fouls[p] = (fouls[p]||0)+1; if (fouls[p] >= 5){ const pool = bench.concat(g.start).filter(id => !five.includes(id) && (fouls[id]||0) < 5); if (pool.length){ add({k:'sub',out:p,in:pool[0]}); five = five.map(id => id === p ? pool[0] : id); } } if (rnd() < .5) for (let j = 0; j < 2; j++) if (rnd() < .62) add({k:'o1',n:choice(nums)}); }
      else { const three = rnd() < .27, ok = rnd() < (three ? .35 : .56)-skill*.6; if (ok) add({k:three ? 'o3' : 'o2',n:choice(nums)}); else { if (rnd() < .12) add({k:'blk',p:pickBy('bl')}); if (rnd() < .72) add({k:'dr',p:pickBy('rb')}); } }
    } }
  c = 0; let R = runGame(g); if (R.our === R.opp){ add({k:'ft',p:pickBy('ft')}); R = runGame(g); }
  return {id:'sim'+i,sim:true,date,opponent:SIM_OPPONENTS[i % 10],our:R.our,opp:R.opp,winner:R.our > R.opp ? 'us' : 'opp',periods:R.per,np:4,playerSummary:Object.entries(R.pl).filter(([id]) => player(id)).map(([id,r]) => { const p = player(id); return {id,name:p.name,num:p.num,pos:p.pos,stats:r.stats,to:r.to,pf:r.pf,shots:r.shots}; }),units:R.units,scout:R.scout,note:i === 2 ? 'They press after makes. #23 only drives right.' : '',starters:g.start};
}
function clearSimData(){
  state.schedule = (state.schedule||[]).filter(g => !g.sim); state.seasonMatches = state.seasonMatches.filter(m => !m.sim); state.practicePlans = state.practicePlans.filter(x => !x.sim);
  (state.simRatings||[]).forEach(([name,id]) => { if (state.ratings[name]){ delete state.ratings[name][id]; if (!Object.keys(state.ratings[name]).length) delete state.ratings[name]; } }); state.simRatings = []; state.ratingLog = state.ratingLog.filter(e => !e.sim);
}
function refreshAll(){ renderRoster(); renderHome(); renderLineup(); renderAnalytics(); renderPractice(); renderGameDay(); renderStats(); }
$('#loadSim').onclick = () => {
  const rnd = simRng(2027); clearSimData();
  if (!state.players.length) state.players = SIM_ROSTER.map(([name,num,pos],i) => ({id:'sim'+(i+1),name,num,pos}));
  if (state.players.length < 5){ $('#simMsg').textContent = 'You need at least five players for a simulated season.'; toast('You need at least five players first'); return; }
  autoFive();
  for (let i = 0; i < 10; i++){ const d = new Date(); d.setDate(d.getDate()-4*(9-i)-1); const iso = new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10), m = simGame(rnd,i,iso,-.02+i*.006); state.seasonMatches.push(m); state.schedule.push({id:'gs'+i,date:iso,opponent:m.opponent,location:'',sim:true,result:{matchId:m.id,winner:m.winner,score:`${m.our}\u2013${m.opp}`}}); }
  const up = new Date(); up.setDate(up.getDate()+3); state.schedule.push({id:'gsnext',date:new Date(up.getTime()-up.getTimezoneOffset()*6e4).toISOString().slice(0,10),opponent:'Jefferson',location:'Home gym',sim:true});
  const picks = [...new Set(SKILLS.flatMap(s => DRILLS.filter(d => d[1] === s).slice(0,2).map(d => d[0])))]; state.simRatings = [];
  picks.forEach(name => state.players.forEach(p => { if (state.ratings[name] && state.ratings[name][p.id]) return; const age = Math.floor(rnd()*70), w = new Date(); w.setDate(w.getDate()-age); const rating = Math.min(10,4+Math.floor(rnd()*5)+(age < 28 ? 1 : 0)); (state.ratings[name] = state.ratings[name] || {})[p.id] = rating; state.ratingLog.push({p:p.id,d:name,r:rating,t:new Date(w.getTime()-w.getTimezoneOffset()*6e4).toISOString().slice(0,10),sim:true}); state.simRatings.push([name,p.id]); }));
  ['Ball handling','Shooting','Defense','Team play'].forEach((focus,i) => { const d = new Date(); d.setDate(d.getDate()-7*(3-i)-2); state.practicePlans.push({date:d.toISOString().slice(0,10),duration:90,focus,notes:'',drills:[...DRILLS.filter(x => x[1] === focus).slice(0,3),DRILLS.find(x => x[1] === 'Team play')].map(x => x[0]).filter((x,j,a) => a.indexOf(x) === j),att:{absent:state.players.filter(() => rnd() < .12).map(p => p.id)},sim:true}); });
  save(); refreshAll(); const w = state.seasonMatches.filter(m => m.sim && m.winner === 'us').length;
  $('#simMsg').textContent = `Loaded 10 simulated games (${w} wins, ${10-w} losses), player stats, drill ratings and 4 practices.`;
};
$('#clearSim').onclick = () => { if (!armReset('#clearSim','Clear simulated season')) return; clearSimData(); save(); refreshAll(); $('#simMsg').textContent = 'Simulated games, ratings and practices removed. Your roster is unchanged.'; };
