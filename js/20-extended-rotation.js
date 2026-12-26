/* ---------- 7 or 8 player rotation (live match) ----------
   With a rotation of 7 or 8, the extra players wait on the bench. Each time the team rotates, the server
   (position 1) goes to the end of the bench queue and the next player in the queue comes in at position 6.
   Rotating back reverses it. Libero swaps and substitution counts are unaffected. */
state.rotSize = state.rotSize || 6;
state.rotQueue = state.rotQueue || [];
const rotExtended = () => state.rotSize > 6;
function cleanQueue(){
  const L=state.lineup, lib=state.liberoMode&&typeof liberoPlayer==='function'&&liberoPlayer(), skip=id=>id===(lib&&lib.id)||id===state.liberoMb;
  let q=(state.rotQueue||[]).filter((id,i,a)=>player(id)&&!L.includes(id)&&!skip(id)&&a.indexOf(id)===i);
  const want=Math.max(0,state.rotSize-6);
  const pool=state.players.filter(p=>!L.includes(p.id)&&!q.includes(p.id)&&!skip(p.id)).sort((a,b)=>(a.num??999)-(b.num??999));
  while(q.length<want&&pool.length) q.push(pool.shift().id);
  state.rotQueue=q.slice(0,want); return state.rotQueue;
}
function extendedStep(){
  const o=state.lineup, q=cleanQueue(), out=o[0], inc=q.shift();
  skipSubCount=true;
  if(inc){ state.lineup=[o[1],o[2],o[3],o[4],o[5],inc]; if(out) q.push(out); }
  else state.lineup=[o[1],o[2],o[3],o[4],o[5],o[0]];
  state.rotQueue=q; state.rot=(state.rot+1)%6;
}
function extendedBack(){
  const o=state.lineup, q=cleanQueue(); skipSubCount=true;
  if(q.length){ const back=q.pop(); state.lineup=[back,o[0],o[1],o[2],o[3],o[4]]; if(o[5]) q.unshift(o[5]); }
  else state.lineup=[o[5],o[0],o[1],o[2],o[3],o[4]];
  state.rotQueue=q; state.rot=(state.rot+5)%6;
}
function nextInLabel(){
  if(!rotExtended()) return '';
  const id=cleanQueue()[0], p=id&&player(id);
  return p?` \u00b7 next in ${p.num!=null?'#'+p.num+' ':''}${esc(p.name)}`:'';
}
const _rotateTeam2 = rotateTeam;
rotateTeam = function(){ if(!rotExtended()){ _rotateTeam2(); return; } extendedStep(); applyLibero(); };
const _manualRotate2 = manualRotate;
manualRotate = function(dir){
  if(!rotExtended()){ _manualRotate2(dir); return; }
  if(state.lineup.every(x=>!x)&&state.rot===0) return;
  state.rotLog=state.rotLog||[]; state.rotLog.push({lineup:[...state.lineup],rot:state.rot,queue:[...(state.rotQueue||[])]});
  dir>0?extendedStep():extendedBack(); applyLibero();
  state.undoLog.push('r'); selPlayer=null; pendingAction=null;
  save(); renderMatch(); renderStats(); renderLineup(); renderRotations(); renderGameDay();
};
/* keep the bench queue in step with Undo */
const _awardPoint3 = awardPoint;
awardPoint = function(side){
  const q=[...(state.rotQueue||[])], h0=match.history.length; _awardPoint3(side);
  if(match.history.length>h0){ const e=match.history[match.history.length-1]; if(e&&e.before) e.before.queue=q; }
};
const _undoPointOnly3 = undoPointOnly;
undoPointOnly = function(){
  const last=match.history[match.history.length-1], r=_undoPointOnly3();
  if(r&&last&&last.before&&last.before.queue) state.rotQueue=[...last.before.queue];
  return r;
};
{ const _u=$('#undoBtn').onclick;
  $('#undoBtn').onclick=()=>{
    const t=state.undoLog[state.undoLog.length-1], rl=state.rotLog&&state.rotLog[state.rotLog.length-1];
    _u(); if(t==='r'&&rl&&rl.queue){ state.rotQueue=[...rl.queue]; save(); renderStats(); }
  };
}
const _startNewMatch2 = startNewMatch;
startNewMatch = function(){ _startNewMatch2(); state.rotQueue=[]; cleanQueue(); save(); renderMatch(); renderStats(); };
const _renderMatch2 = renderMatch;
renderMatch = function(){ _renderMatch2(); $('#rotSize').value=String(state.rotSize||6); };
$('#rotSize').onchange=e=>{ state.rotSize=+e.target.value; state.rotQueue=[]; cleanQueue(); save(); renderMatch(); renderStats(); };
