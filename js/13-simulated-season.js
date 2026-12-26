/* ---------- Simulated season ---------- */
const SIM_OPPONENTS = ['Lincoln High','Westview','Riverside','North Ridge','Oak Park','Eastside','Hillcrest','Valley Prep','Summit','Central'];
const SIM_ROSTER = [['Maya Lopez',3,'Setter'],['Jordan Reed',7,'Outside hitter'],['Priya Shah',12,'Middle blocker'],['Taylor Brooks',9,'Opposite'],['Sam Nguyen',5,'Libero'],['Chloe Martin',14,'Outside hitter'],['Alex Rivera',11,'Middle blocker'],['Riley Kim',2,'Defensive specialist']];
const SIM_KEYS = ['kill','ace','block','dig','assist','error'];
const SIM_PROFILE = { // average per set, in SIM_KEYS order
  'Outside hitter':[3.2,.5,.4,2.2,.3,1.4], 'Middle blocker':[2.2,.3,1.2,.6,.1,.9], 'Setter':[.4,.6,.4,1.6,9,1],
  'Opposite':[3.4,.4,.7,1.1,.2,1.5], 'Libero':[0,.2,0,4.5,.5,.7], 'Defensive specialist':[.1,.5,0,3,.3,.8]
};
function seasonStat(id, k){
  return state.seasonMatches.reduce((n,m) => { const ps = (m.playerSummary||[]).find(x => x.id === id); return n + ((ps && ps.stats && ps.stats[k]) || 0); }, 0);
}
function simRng(seed){ return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function simSet(rnd, weWin, toWin){
  const close = rnd() < .25, lose = close ? toWin-1 : Math.floor(toWin * (.45 + .4*rnd()));
  const win = lose >= toWin-1 ? lose+2 : toWin;
  return weWin ? {our:win, opp:lose} : {our:lose, opp:win};
}
function simMatch(rnd, i, date){
  const results = []; let o = 0, q = 0;
  while (o < 3 && q < 3){ const we = rnd() < .68; results.push(simSet(rnd, we, o+q === 4 ? 15 : 25)); we ? o++ : q++; }
  const sets = results.length;
  const playerSummary = state.players.map(pl => {
    const prof = SIM_PROFILE[pl.pos] || SIM_PROFILE['Outside hitter'], stats = {};
    SIM_KEYS.forEach((k,n) => { stats[k] = Math.max(0, Math.round(prof[n] * sets * (.6 + .8*rnd()))); });
    const cats = pl.pos === 'Setter' ? ['Assist','Assist','Dig','Ace'] : (pl.pos === 'Libero' || pl.pos === 'Defensive specialist') ? ['Dig','Dig','Ace'] : pl.pos === 'Middle blocker' ? ['Block','Kill','Ace'] : ['Kill','Kill','Ace','Dig'];
    const errors = [];
    for (let n = 0; n < stats.error; n++){ const category = cats[Math.floor(rnd()*cats.length)], types = ERROR_TYPES[category]; errors.push({playerId:pl.id, category, type:types[Math.floor(rnd()*types.length)]}); }
    return {id:pl.id, name:pl.name, num:pl.num, pos:pl.pos, stats, errors};
  });
  const setStats = results.map(() => ({}));
  ['kill','ace','block','dig','assist','error'].forEach(k => {
    const total = playerSummary.reduce((n,p) => n + (p.stats[k]||0), 0);
    results.forEach((r,n) => { setStats[n][k] = Math.floor(total/sets) + (n < total % sets ? 1 : 0); });
  });
  const scout = {};
  [4, 9, 15].forEach(j => { scout[j] = {kill:Math.floor(rnd()*6), ace:Math.floor(rnd()*3), block:Math.floor(rnd()*3), error:Math.floor(rnd()*4)}; });
  return {setStats, scout, id:'sim'+i, opponent:SIM_OPPONENTS[i % SIM_OPPONENTS.length], date, ourSets:o, oppSets:q, results, winner:o > q ? 'Courtside' : 'Opponent', playerSummary, sim:true};
}
function clearSimData(){
  state.schedule = (state.schedule||[]).filter(g => !g.sim);
  state.seasonMatches = state.seasonMatches.filter(m => !m.sim);
  state.practicePlans = state.practicePlans.filter(x => !x.sim);
  (state.simRatings || []).forEach(([name,id]) => { if (state.ratings[name]){ delete state.ratings[name][id]; if (!Object.keys(state.ratings[name]).length) delete state.ratings[name]; } });
  state.simRatings = [];
  state.ratingLog = state.ratingLog.filter(e => !e.sim);
}
function refreshAll(){
  renderRoster(); renderHome(); renderLineup(); renderAnalytics(); renderPractice(); renderGameDay();
}
$('#loadSim').onclick = () => {
  const rnd = simRng(2026);
  clearSimData();
  if (!state.players.length) state.players = SIM_ROSTER.map(([name,num,pos],i) => ({id:'sim'+(i+1), name, num, pos}));
  if (!state.lineup.some(Boolean)){
    const used = new Set();
    ['Setter','Outside hitter','Middle blocker','Opposite','Middle blocker','Libero'].forEach((pos,slot) => {
      const p = state.players.find(x => x.pos === pos && !used.has(x.id)) || state.players.find(x => !used.has(x.id));
      if (p){ used.add(p.id); state.lineup[slot] = p.id; }
    });
  }
  for (let i = 0; i < 10; i++){
    const d = new Date(); d.setDate(d.getDate() - 7*(9-i));
    const sm = simMatch(rnd, i, d.toISOString().slice(0,10)); state.seasonMatches.push(sm);
    state.schedule.push({id:'gs'+i, date:sm.date, opponent:sm.opponent, location:'', sim:true, result:{matchId:sm.id, winner:sm.winner, sets:`${sm.ourSets}\u2013${sm.oppSets}`}});
  }
  state.simRatings = state.simRatings || [];
  const picks = DRILLS.map(x => x[0]).sort(() => rnd() - .5).slice(0, 10);
  picks.forEach(name => state.players.forEach(p => {
    if (state.ratings[name] && state.ratings[name][p.id]) return;
    const age = Math.floor(rnd()*70), when = new Date(); when.setDate(when.getDate() - age);
    const rating = Math.min(10, 4 + Math.floor(rnd()*5) + (age < 28 ? 1 : 0));
    (state.ratings[name] = state.ratings[name] || {})[p.id] = rating;
    state.ratingLog.push({p:p.id, d:name, r:rating, t:new Date(when.getTime()-when.getTimezoneOffset()*60000).toISOString().slice(0,10), sim:true});
    state.simRatings.push([name, p.id]);
  }));
  ['Serving','Hitting','Defense','Team systems'].forEach((focus,i) => {
    const d = new Date(); d.setDate(d.getDate() - 7*(3-i) - 2);
    state.practicePlans.push({date:d.toISOString().slice(0,10), duration:90, focus, notes:'', drills:picks.slice(i, i+3), att:{absent:state.players.filter(()=>rnd()<.12).map(p=>p.id)}, sim:true});
  });
  save(); refreshAll();
  const w = state.seasonMatches.filter(m => m.sim && m.winner === 'Courtside').length;
  $('#simMsg').textContent = 'Loaded 10 simulated matches (' + w + ' wins, ' + (10-w) + ' losses), plus player stats, drill ratings, and 4 practices.';
};
$('#clearSim').onclick = () => {
  if (!armReset('#clearSim', 'Clear simulated season')) return;
  clearSimData(); save(); refreshAll();
  $('#simMsg').textContent = 'Simulated matches, ratings, and practices removed. Your roster was left as is.';
};
