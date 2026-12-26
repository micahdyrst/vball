/* ---------- Live match extras ----------
   Auto libero, timeouts and substitutions, play log, detailed stats.
   These extend functions from 07-live-match.js by wrapping them, so the core
   scoring code stays small. Loaded after the core modules. */
state.playLog = state.playLog || [];
state.subLimit = state.subLimit || 12;
match.to = match.to || [0,0]; match.subs = match.subs || [0,0];
match.setStats = match.setStats || []; match.scout = match.scout || {}; match.scoutLog = match.scoutLog || [];

/* ----- per-set team totals (feeds the set-by-set table) ----- */
const STAT_TOTAL_KEYS = ['kill','ace','block','dig','assist','error','att','srv','r3','r2','r1','r0'];
function teamTotals(){ const t={}; STAT_TOTAL_KEYS.forEach(k=>t[k]=0); Object.values(state.stats).forEach(s=>STAT_TOTAL_KEYS.forEach(k=>t[k]+=(s[k]||0))); return t; }
function setDelta(){
  const cur=teamTotals(), prev={}; STAT_TOTAL_KEYS.forEach(k=>prev[k]=0);
  match.setStats.forEach(d=>STAT_TOTAL_KEYS.forEach(k=>prev[k]+=(d[k]||0)));
  const out={}; STAT_TOTAL_KEYS.forEach(k=>out[k]=Math.max(0,cur[k]-prev[k])); return out;
}
function resetLiveExtras(){ match.to=[0,0]; match.subs=[0,0]; match.setStats=[]; match.scout={}; match.scoutLog=[]; state.playLog=[]; state.liberoMb=null; prevLineupIds=null; }

/* ----- auto libero ----- */
let prevLineupIds = null, skipSubCount = false;
function liberoPlayer(){ return state.players.find(p=>p.id===state.liberoId&&p.pos==='Libero') || state.players.find(p=>p.pos==='Libero') || null; }
function applyLibero(){
  if(!state.liberoMode) return false;
  const lib=liberoPlayer(); if(!lib) return false;
  const L=state.lineup; let changed=false, li=L.indexOf(lib.id);
  // Libero rotated into the front row (or serving spot): the middle blocker returns.
  const back=(state.liberoMb&&player(state.liberoMb)&&!L.includes(state.liberoMb))?state.liberoMb:((state.players.find(p=>p.pos==='Middle blocker'&&!L.includes(p.id))||{}).id||null);
  if(li>=0 && li<=3 && back){ L[li]=back; state.liberoMb=null; li=-1; changed=true; }
  // Libero on the bench: replace a middle blocker who is in position 5 or 6.
  if(li<0){ const idx=[4,5].find(i=>{ const p=player(L[i]); return p && p.pos==='Middle blocker'; }); if(idx!==undefined){ state.liberoMb=L[idx]; L[idx]=lib.id; changed=true; } }
  if(changed) skipSubCount=true;
  return changed;
}
const _rotateTeam = rotateTeam;
rotateTeam = function(){ _rotateTeam(); applyLibero(); };
const _manualRotate = manualRotate;
manualRotate = function(dir){ _manualRotate(dir); if(applyLibero()){ save(); renderStats(); renderLineup(); renderRotations(); } };

/* ----- substitutions are counted when a new player enters the lineup ----- */
function trackSubs(){
  const cur=state.lineup.filter(Boolean);
  if(prevLineupIds && !skipSubCount && (match.our+match.opp+match.results.length>0) && !match.ended){
    const entering=cur.filter(id=>!prevLineupIds.includes(id)).length;
    if(entering>0){ match.subs[0]+=entering; save(); }
  }
  prevLineupIds=cur; skipSubCount=false;
}
const _renderStats = renderStats;
renderStats = function(){ trackSubs(); _renderStats(); if(!$('#logPanel').hidden) renderLog(); };

/* ----- set transitions: snapshot the set's stats and reset timeouts/subs ----- */
const _awardPoint = awardPoint;
awardPoint = function(side){
  const rs=match.results.length; _awardPoint(side);
  if(match.results.length>rs){ match.setStats.push(setDelta()); match.to=[0,0]; match.subs=[0,0]; save(); renderMatch(); }
};
const _undoPointOnly = undoPointOnly;
undoPointOnly = function(){ const r=_undoPointOnly(); while(match.setStats.length>match.results.filter(x=>!x.partial).length) match.setStats.pop(); return r; };

/* ----- play log ----- */
const _commitStat = commitStat;
commitStat = function(id,key,cat,type){
  const n=state.history.length, h0=match.history.length, set=match.set;
  _commitStat(id,key,cat,type);
  if(state.history.length>n){
    const pt=match.history.length>h0, last=match.history[match.history.length-1];
    state.playLog.push({set,kind:'stat',pid:id,key,cat:cat||null,typ:type||null,award:pt?last.side:null});
    save(); if(!$('#logPanel').hidden) renderLog();
  }
};
const _manualPoint = manualPoint;
manualPoint = function(side){
  const h0=match.history.length, set=match.set; _manualPoint(side);
  if(match.history.length>h0){ state.playLog.push({set,kind:'point',award:side}); save(); if(!$('#logPanel').hidden) renderLog(); }
};
const _undo = $('#undoBtn').onclick;
$('#undoBtn').onclick = () => {
  const t=state.undoLog[state.undoLog.length-1];
  if(t==='sc'){ state.undoLog.pop(); undoScout(); selPlayer=null; pendingAction=null; save(); renderMatch(); renderStats(); return; }
  _undo();
  if(t==='s'||t==='p'||t==='sp') state.playLog.pop();
  save(); if(!$('#logPanel').hidden) renderLog();
};
function logAdjustScore(set,side,d){
  if(set===match.set && !match.results[set-1]) match[side]=Math.max(0,match[side]+d);
  else if(match.results[set-1]) match.results[set-1][side]=Math.max(0,match.results[set-1][side]+d);
}
function lastIdx(arr,fn){ for(let i=arr.length-1;i>=0;i--) if(fn(arr[i])) return i; return -1; }
function afterLogEdit(){ match.history=[]; state.undoLog=[]; state.rotLog=[]; selPlayer=null; pendingAction=null; save(); renderMatch(); renderStats(); renderLog(); }
function logLabel(e){ const a=STAT_ACTIONS.concat(DETAIL_ACTIONS).find(x=>x[0]===e.key); return a?a[1]:e.key; }
function renderLog(){
  const el=$('#logList'); if(!el) return;
  const L=state.playLog;
  if(!L.length){ el.innerHTML='<p class="empty">No plays recorded in this match yet.</p>'; return; }
  const opp=esc(match.opponent||'Opponent');
  el.innerHTML=L.map((e,i)=>({e,i})).reverse().slice(0,80).map(({e,i})=>{
    const who=e.kind==='stat'
      ? `<select data-log-pl="${i}" aria-label="Player">${state.players.map(p=>`<option value="${p.id}" ${p.id===e.pid?'selected':''}>${esc(statPlayerLabel(p))}</option>`).join('')}</select> <b>${esc(logLabel(e))}</b>${e.cat?` <span class="empty">· ${esc(e.cat)}: ${esc(e.typ)}</span>`:''}`
      : '<b>Point added by hand</b>';
    const pt=e.award?`<span class="log-pt ${e.award}">+1 ${e.award==='our'?'Courtside':opp}</span>`:'<span class="empty">no point</span>';
    return `<div class="log-row"><span class="log-set">Set ${e.set}</span>${who}${pt}${e.kind==='point'?`<button type="button" class="btn alt" data-log-flip="${i}">Give to other team</button>`:''}<button type="button" class="btn alt" data-log-del="${i}">Delete</button></div>`;
  }).join('');
}
$('#logList').addEventListener('change',e=>{
  const i=e.target.dataset.logPl; if(i===undefined) return;
  const en=state.playLog[+i], to=e.target.value; if(!en||to===en.pid) return;
  const from=en.pid;
  if(state.stats[from]&&state.stats[from][en.key]>0) state.stats[from][en.key]--;
  (state.stats[to]=state.stats[to]||{})[en.key]=getStat(to,en.key)+1;
  const ev=lastIdx(state.errorEvents||[],x=>x.playerId===from&&x.category===en.cat&&x.type===en.typ); if(en.key==='error'&&ev>=0) state.errorEvents[ev].playerId=to;
  const h=lastIdx(state.history,x=>x[0]===from&&x[1]===en.key&&x[2]===en.cat&&x[3]===en.typ); if(h>=0) state.history[h][0]=to;
  en.pid=to; afterLogEdit();
});
$('#logList').addEventListener('click',e=>{
  const d=e.target.closest('[data-log-del]'), f=e.target.closest('[data-log-flip]');
  if(d){
    const i=+d.dataset.logDel, en=state.playLog[i]; if(!en) return;
    if(en.kind==='stat'){
      const s=state.stats[en.pid]; if(s&&s[en.key]>0) s[en.key]--;
      if(en.key==='error'){ const k=lastIdx(state.errorEvents||[],x=>x.playerId===en.pid&&x.category===en.cat&&x.type===en.typ); if(k>=0) state.errorEvents.splice(k,1); }
      const h=lastIdx(state.history,x=>x[0]===en.pid&&x[1]===en.key&&x[2]===en.cat&&x[3]===en.typ); if(h>=0) state.history.splice(h,1);
      const ss=match.setStats[en.set-1]; if(ss&&ss[en.key]>0) ss[en.key]--;
    }
    if(en.award) logAdjustScore(en.set,en.award,-1);
    state.playLog.splice(i,1); afterLogEdit();
  } else if(f){
    const en=state.playLog[+f.dataset.logFlip]; if(!en||!en.award) return;
    const other=en.award==='our'?'opp':'our';
    logAdjustScore(en.set,en.award,-1); logAdjustScore(en.set,other,+1); en.award=other; afterLogEdit();
  }
});
{ const _lt=$('#logToggle').onclick; $('#logToggle').onclick=()=>{ _lt(); renderLog(); }; }

/* ----- timeouts and substitutions ----- */
function renderCounters(){
  const el=$('#setCounters'); if(!el) return;
  const dots=(name,i)=>[0,1].map(k=>`<button type="button" class="to-dot ${match.to[i]>k?'on':''}" data-to="${i}" data-k="${k}" aria-label="${name} timeout ${k+1}"></button>`).join('');
  const sub=(name,i)=>`<span class="sub-box ${match.subs[i]>state.subLimit?'over':''}"><button type="button" data-sub="${i}" data-d="-1" aria-label="${name} substitution minus">&minus;</button><b>${match.subs[i]}</b><small>/${state.subLimit}</small><button type="button" data-sub="${i}" data-d="1" aria-label="${name} substitution plus">+</button></span>`;
  el.innerHTML=`<div><small>Timeouts</small><span class="cn-row">${dots('Courtside',0)}<i></i>${dots('Opponent',1)}</span></div><div><small>Subs</small><span class="cn-row">${sub('Courtside',0)}${sub('Opponent',1)}</span></div>`;
}
$('#setCounters').addEventListener('click',e=>{
  const t=e.target.closest('[data-to]'), s=e.target.closest('[data-sub]');
  if(t){ const i=+t.dataset.to,k=+t.dataset.k; match.to[i]=match.to[i]>k?k:k+1; }
  else if(s){ const i=+s.dataset.sub; match.subs[i]=Math.max(0,match.subs[i]+(+s.dataset.d)); }
  else return;
  save(); renderCounters();
});

/* ----- setup panel wiring ----- */
function syncExtrasUI(){
  const lib=state.players.filter(p=>p.pos==='Libero');
  const sel=$('#liberoSelect'), opts=lib.map(p=>`<option value="${p.id}" ${liberoPlayer()&&liberoPlayer().id===p.id?'selected':''}>${esc(statPlayerLabel(p))}</option>`).join('')||'<option value="">No Libero on roster</option>';
  if(sel.innerHTML!==opts) sel.innerHTML=opts;
  $('#liberoMode').checked=!!state.liberoMode; $('#detailedMode').checked=!!state.detailed; $('#subLimit').value=state.subLimit;
}
$('#liberoMode').onchange=e=>{ state.liberoMode=e.target.checked; if(state.liberoMode&&!liberoPlayer()){ $('#matchMessage').textContent='Add a player with the Libero position on the Roster tab first.'; } applyLibero(); save(); renderStats(); renderLineup(); renderRotations(); };
$('#liberoSelect').onchange=e=>{ state.liberoId=e.target.value; save(); };
$('#detailedMode').onchange=e=>{ state.detailed=e.target.checked; save(); renderStats(); };
$('#subLimit').onchange=e=>{ state.subLimit=Math.max(1,Math.min(30,+e.target.value||12)); save(); renderCounters(); };

/* ----- wrappers that tie everything to the match lifecycle ----- */
const _renderMatch = renderMatch;
renderMatch = function(){ _renderMatch(); renderCounters(); syncExtrasUI(); };
const _startNewMatch = startNewMatch;
startNewMatch = function(){ _startNewMatch(); resetLiveExtras(); applyLibero(); save(); renderMatch(); renderStats(); renderLog(); };
{ const _rm=$('#resetMatch').onclick; $('#resetMatch').onclick=()=>{ _rm(); if(match.our===0&&match.opp===0&&!match.results.length&&!match.history.length){ resetLiveExtras(); save(); renderMatch(); renderLog(); } }; }
{ const _rs=$('#resetStats').onclick; $('#resetStats').onclick=()=>{ _rs(); if(!Object.keys(state.stats).length){ state.playLog=[]; match.setStats=[]; save(); renderLog(); } }; }
{ const _end=$('#endYes').onclick;
  $('#endYes').onclick=()=>{
    const n=state.seasonMatches.length; _end();
    if(state.seasonMatches.length>n){
      const m=state.seasonMatches[state.seasonMatches.length-1];
      m.setStats=match.setStats.map(d=>({...d}));
      if(m.results.length&&m.results[m.results.length-1].partial) m.setStats.push(setDelta());
      m.scout=JSON.parse(JSON.stringify(match.scout||{})); m.detailed=!!state.detailed;
      if(typeof linkScheduleResult==='function') linkScheduleResult(m);
      save(); renderAnalytics(); if(typeof renderSchedule==='function') renderSchedule(); renderHome();
    }
  };
}
