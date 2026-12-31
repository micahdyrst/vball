/* ---------- Game-day, match centre, practice planner, season analytics ---------- */
state.match = state.match || {our:0,opp:0,set:1,ourSets:0,oppSets:0,results:[],history:[],opponent:'',date:'',format:5,servingSide:'our'};
state.match.servingSide=state.match.servingSide||'our';
state.match.history=state.match.history||[];
state.seasonMatches=state.seasonMatches||[];
state.practicePlans=state.practicePlans||[];
state.gameInfo=state.gameInfo||{opponent:'',date:'',location:''};
const match=state.match;
state.undoLog=state.undoLog||[];
if(state.autoScore===undefined)state.autoScore=true;
function matchTarget(){return match.set===Number(match.format)?15:25;}
function currentServer(){const p=player(state.lineup[0]);return p?statPlayerLabel(p):'Position 1, no player assigned';}
const needServe=()=>match.our===0&&match.opp===0&&!match.history.length&&!match.serveChosen&&match.set===1;
function startNewMatch(){
  Object.assign(match,{our:0,opp:0,set:1,ourSets:0,oppSets:0,results:[],history:[],ended:false,serveChosen:false,servingSide:'our'});
  state.stats={};state.history=[];state.errorEvents=[];state.undoLog=[];state.rot=0;selPlayer=null;pendingAction=null;closeEnd();
  if(state.activeLineupId){const sv=state.savedLineups.find(l=>l.id===state.activeLineupId);if(sv)state.lineup=[...sv.lineup];}
  save();renderMatch();renderStats();renderLineup();renderRotations();renderGameDay();
}
function askNewMatch(){
  if(document.getElementById('newMatchModal'))return;
  const d=document.createElement('div');d.id='newMatchModal';d.className='pm-modal';
  d.innerHTML='<div class="ms-panel"><p class="ms-prompt"><b>This match has ended and was saved.</b><br>Start a new match? The live score, stats and errors will be cleared. The saved match stays in Season analytics.</p><div class="ms-buttons"><button class="btn" type="button" data-nm="yes">Start new match</button><button class="btn alt" type="button" data-nm="no">Not now</button></div></div>';
  d.addEventListener('click',e=>{const b=e.target.closest('[data-nm]');if(e.target===d||(b&&b.dataset.nm==='no')){d.remove();return;}if(b){d.remove();startNewMatch();}});
  document.body.appendChild(d);
}
$('#serverBanner').addEventListener('click',()=>{if(match.ended)askNewMatch();});
function liveBox(side){
  if(match.ended){askNewMatch();return;}
  if(needServe()){match.servingSide=side;match.serveChosen=true;$('#firstServer').value=side;save();renderMatch();renderStats();renderGameDay();return;}
  manualPoint(side);
}
function renderMatch(){
  const opp=match.opponent||'Opponent', ourServing=match.servingSide==='our';
  $('#ourScore').textContent=match.our;$('#oppScore').textContent=match.opp;
  $('#oppTeamLabel').textContent=opp;
  $('#statOpponent').value=match.opponent||'';$('#statMatchDate').value=match.date||'';$('#matchFormat').value=String(match.format||5);
  $('#setsScore').textContent=`Sets ${match.ourSets} – ${match.oppSets}`;
  $('#setStatus').textContent=`Set ${match.set}, first to ${matchTarget()}`;
  $('#setResults').innerHTML=match.results.map((r,i)=>`<span class="set-chip">Set ${i+1}: ${r.our}–${r.opp}</span>`).join('');
  $('#serverBanner').classList.toggle('opp',!ourServing&&!needServe()&&!match.ended);$('#serverBanner').classList.toggle('ask',needServe()||!!match.ended);$('#ourPoint').classList.toggle('pick',needServe());$('#oppPoint').classList.toggle('pick',needServe());
  $('#serverName').textContent=match.ended?`Match saved. Tap here to start a new match.`:needServe()?`Who serves first? Tap that team's score box.`:ourServing?`Courtside serving, ${currentServer()}`:`${opp} serving`;
  $('#rotationStatus').textContent=`Rotation ${state.rot+1}`;
  $('#firstServer').value=match.servingSide;
  $('#autoScore').checked=state.autoScore!==false;
  const w=match.format===3?2:3;
  $('#matchMessage').textContent=match.ended?'Match ended and saved. Tap a score box to start a new match.':match.ourSets>=w?'Courtside won the match. Tap End match to save the result.':match.oppSets>=w?'Opponent won the match. Tap End match to save the result.':'';
}
function rotateTeam(){const o=state.lineup;state.lineup=[o[1],o[2],o[3],o[4],o[5],o[0]];state.rot=(state.rot+1)%6;}
function awardPoint(side){
  if(match.ended)return;
  if(match.ourSets>=(match.format===3?2:3)||match.oppSets>=(match.format===3?2:3))return;
  const before={our:match.our,opp:match.opp,set:match.set,ourSets:match.ourSets,oppSets:match.oppSets,results:match.results.map(r=>({...r})),lineup:[...state.lineup],rot:state.rot,servingSide:match.servingSide};
  match.history.push({side,before});
  // Side-out: receiving team wins the rally, takes serve, and rotates once.
  if(side!==match.servingSide){
    if(side==='our')rotateTeam();
    match.servingSide=side;
  }
  match[side]++;
  const target=matchTarget();
  if(match[side]>=target&&Math.abs(match.our-match.opp)>=2){
    match.results.push({our:match.our,opp:match.opp});
    if(match.our>match.opp)match.ourSets++;else match.oppSets++;
    if(match.ourSets<(match.format===3?2:3)&&match.oppSets<(match.format===3?2:3)){
      match.set++;match.our=0;match.opp=0;
      // First serve alternates at the start of each new set.
      match.servingSide=match.servingSide==='our'?'opp':'our';
    }
  }
  save();renderMatch();renderStats();renderGameDay();
}

function manualPoint(side){const n=match.history.length;awardPoint(side);if(match.history.length>n){state.undoLog.push('p');save();}}
$('#ourPoint').onclick=()=>liveBox('our');$('#oppPoint').onclick=()=>liveBox('opp');
$('#firstServer').addEventListener('change',e=>{if(match.history.length){$('#matchMessage').textContent='First server can only be changed before the first point. Use Reset score to restart the match.';renderMatch();return;}match.servingSide=e.target.value;match.serveChosen=true;save();renderMatch();renderStats();});
function undoPointOnly(){
  const last=match.history.pop();if(!last)return false;
  if(typeof last==='string'){
    const side=last;
    if(match.results.length&&match.our===0&&match.opp===0){const r=match.results.pop();match.our=r.our;match.opp=r.opp;if(r.our>r.opp)match.ourSets--;else match.oppSets--;match.set=Math.max(1,match.set-1);}
    match[side]=Math.max(0,match[side]-1);
  }else{
    const b=last.before;Object.assign(match,{our:b.our,opp:b.opp,set:b.set,ourSets:b.ourSets,oppSets:b.oppSets,results:b.results,servingSide:b.servingSide});state.lineup=[...b.lineup];state.rot=b.rot;
  }
  return true;
}
function undoStatOnly(){
  const last=state.history.pop();if(!last)return false;
  if(state.stats[last[0]]&&state.stats[last[0]][last[1]]>0)state.stats[last[0]][last[1]]--;
  if(last[1]==='error'){
    let idx=-1;for(let i=(state.errorEvents||[]).length-1;i>=0;i--){const ev=state.errorEvents[i];if(ev.playerId===last[0]&&ev.category===last[2]&&ev.type===last[3]){idx=i;break;}}
    if(idx>=0)state.errorEvents.splice(idx,1);
  }
  return true;
}
state.rotLog=state.rotLog||[];
function manualRotate(dir){
  if(state.lineup.every(x=>!x)&&state.rot===0)return;
  state.rotLog.push({lineup:[...state.lineup],rot:state.rot});
  const o=state.lineup;
  if(dir>0){state.lineup=[o[1],o[2],o[3],o[4],o[5],o[0]];state.rot=(state.rot+1)%6;}
  else{state.lineup=[o[5],o[0],o[1],o[2],o[3],o[4]];state.rot=(state.rot+5)%6;}
  state.undoLog.push('r');
  selPlayer=null;pendingAction=null;
  save();renderMatch();renderStats();renderLineup();renderRotations();renderGameDay();
}
$('#rotFwd').onclick=()=>manualRotate(1);
$('#rotBack').onclick=()=>manualRotate(-1);
$('#undoBtn').onclick=()=>{
  const t=state.undoLog.pop();
  if(t==='r'){const r=state.rotLog.pop();if(r){state.lineup=[...r.lineup];state.rot=r.rot;}}
  else if(t==='sp'){undoPointOnly();undoStatOnly();}
  else if(t==='s')undoStatOnly();
  else if(t==='p')undoPointOnly();
  else if(!undoStatOnly())undoPointOnly();
  selPlayer=null;pendingAction=null;save();renderMatch();renderStats();renderLineup();renderGameDay();
};
$('#resetMatch').onclick=()=>{if(!armReset('#resetMatch','Reset score'))return;Object.assign(match,{our:0,opp:0,set:1,ourSets:0,oppSets:0,results:[],history:[],ended:false,serveChosen:false,servingSide:$('#firstServer').value||'our'});closeEnd();state.rot=0;state.undoLog=[];if(state.activeLineupId){const saved=state.savedLineups.find(l=>l.id===state.activeLineupId);if(saved)state.lineup=[...saved.lineup];}save();renderMatch();renderStats();renderLineup();};
$('#resetStats').onclick=()=>{if(!armReset('#resetStats','Reset stats'))return;state.stats={};state.history=[];state.errorEvents=[];state.undoLog=[];selPlayer=null;pendingAction=null;save();renderStats();};
$('#statOpponent').addEventListener('input',e=>{match.opponent=e.target.value;save();$('#oppTeamLabel').textContent=match.opponent||'Opponent';if(!needServe())$('#serverName').textContent=match.servingSide==='our'?`Courtside serving, ${currentServer()}`:`${match.opponent||'Opponent'} serving`;});
$('#statMatchDate').addEventListener('change',e=>{match.date=e.target.value;save();});
$('#matchFormat').addEventListener('change',e=>{match.format=+e.target.value;save();renderMatch();});
$('#autoScore').onchange=e=>{state.autoScore=e.target.checked;save();};
let endStep=0;
function closeEnd(){endStep=0;$('#endPanel').hidden=true;}
function openEnd(){
  if(match.ended){$('#matchMessage').textContent='This match has already been ended and saved. Tap a score box to start a new match.';return;}
  endStep=1;
  const live=match.our+match.opp>0&&Math.max(match.ourSets,match.oppSets)<(match.format===3?2:3);
  $('#endTitle').textContent='End this match?';
  $('#endText').textContent=`Current score: sets ${match.ourSets}\u2013${match.oppSets}`+(live?`, set ${match.set} ${match.our}\u2013${match.opp}`:'')+'. The result will be saved to season history.';
  $('#endYes').textContent='Yes, end the match';
  $('#endPanel').hidden=false;$('#endPanel').scrollIntoView({block:'nearest'});
}
$('#finishMatch').onclick=openEnd;
$('#endNo').onclick=()=>{closeEnd();$('#matchMessage').textContent='';};
$('#endYes').onclick=()=>{
  if(endStep===1){
    endStep=2;
    $('#endTitle').textContent='Are you absolutely sure?';
    $('#endText').textContent='This ends scoring for this match and cannot be undone. Tap the button below to confirm.';
    $('#endYes').textContent='Confirm: end the match now';
    return;
  }
  if(endStep!==2)return;
  const setsToWin=match.format===3?2:3;
  const results=match.results.map(r=>({...r}));
  const inProgress=Math.max(match.ourSets,match.oppSets)<setsToWin&&match.our+match.opp>0;
  if(inProgress)results.push({our:match.our,opp:match.opp,partial:true});
  let winner;
  if(match.ourSets!==match.oppSets)winner=match.ourSets>match.oppSets?'Courtside':'Opponent';
  else if(inProgress&&match.our!==match.opp)winner=match.our>match.opp?'Courtside':'Opponent';
  else winner='Draw';
  const playerSummary=state.players.map(p=>({id:p.id,name:p.name,num:p.num,pos:p.pos,stats:{...(state.stats[p.id]||{})},errors:(state.errorEvents||[]).filter(ev=>ev.playerId===p.id).map(ev=>({...ev}))}));
  state.seasonMatches.push({id:'m'+Date.now(),opponent:match.opponent||'Opponent',date:match.date||new Date().toISOString().slice(0,10),ourSets:match.ourSets,oppSets:match.oppSets,results,winner,ended:inProgress||undefined,playerSummary});
  match.ended=true;
  closeEnd();selPlayer=null;pendingAction=null;
  save();renderMatch();renderStats();renderAnalytics();renderHome();
  $('#matchMessage').textContent='Match ended. The result and player stats were saved to season history.';
};

/* ---- one-screen entry: tiles, actions, errors ---- */
const TILE_KEYS=[['kill','K'],['ace','A'],['block','B'],['dig','D'],['assist','As'],['error','E']];
const tileStats=id=>TILE_KEYS.filter(([k])=>getStat(id,k)>0).map(([k,l])=>getStat(id,k)+l).join(' ')||'No stats yet';
const BENCH_SVG='<svg viewBox="0 0 64 34" aria-hidden="true"><rect x="6" y="2" width="52" height="6" rx="2.5" fill="#b9783a"/><rect x="4" y="11" width="56" height="8" rx="3" fill="#d79a5b"/><rect x="9" y="19" width="5" height="13" rx="1.5" fill="#7a4a22"/><rect x="50" y="19" width="5" height="13" rx="1.5" fill="#7a4a22"/></svg>';
let liveEdit=null,benchOpen=false;
function renderStats(){
  const playerEl=$('#statPlayers');
  if(!state.players.length){playerEl.innerHTML='<div class="empty-court"><p>No players yet.</p><p>Add your players to start tracking this match.</p><button class="btn" type="button" data-go="roster">Add players</button></div>';$('#statActions').innerHTML='';$('#errorWorkflow').hidden=true;$('#statPrompt').textContent='Your roster will appear here.';$('#statTotals').innerHTML='';renderErrorSummary();renderMatch();return;}
  const activeIds=state.lineup.filter(id=>id&&player(id));
  const bench=state.players.filter(p=>!activeIds.includes(p.id)).sort((a,b)=>(a.num??999)-(b.num??999));
  const ourServing=match.servingSide==='our';
  const netLeft=state.netEnd==='bottom';
  const ORD=netLeft?[0,5,4,1,2,3]:[3,2,1,4,5,0];$('.live-fit').classList.toggle('flip',netLeft);
  const tiles=ORD.map(pos=>{
    const p=player(state.lineup[pos]);
    const edit='';
    if(!p)return `<div class="pm-slot"><div class="ms-tile ms-empty" data-lpos="${pos}"><small class="pos">Position ${pos+1}</small><span>Empty</span><span class="ms-st">Drag a player here</span></div>${edit}</div>`;
    const srv=pos===0&&ourServing&&!needServe();
    return `<div class="pm-slot"><button type="button" class="ms-tile ${selPlayer===p.id?'sel':''} ${srv?'srv':''}" data-lpos="${pos}" data-stat-player="${p.id}" aria-pressed="${selPlayer===p.id}"><small class="pos">Pos ${pos+1}${srv?', serve':''}</small>${jerseyHTML(p)}<span class="ms-st">${roleHTML(p)} ${tileStats(p.id)}</span></button>${edit}</div>`;
  }).join('');
  const chips=bench.map(p=>`<button type="button" class="ms-chip ${selPlayer===p.id?'sel':''}" data-lbench="${p.id}" data-stat-player="${p.id}">${esc(statPlayerLabel(p))}</button>`).join('');
  const benchRow=`<div class="bench-area">${benchOpen&&bench.length?`<div class="bench-list">${chips}</div>`:''}<button type="button" class="bench-btn" data-bench-toggle aria-expanded="${benchOpen&&bench.length>0}" title="Show or hide the bench players">${BENCH_SVG}<span>Bench, ${bench.length}${typeof nextInLabel==='function'?nextInLabel():''}</span></button></div>`;
  const net=`<div class="vb-vnet" data-net tabindex="0" role="slider" aria-label="Net. Drag it to the other end of the court to flip the view" aria-orientation="vertical" aria-valuetext="${netLeft?'Bottom':'Top'}" title="Drag the net to the other end to flip the court"><span>&#9664; NET &#9654;</span></div>`;
  const halfHTML=`<div class="vb-half"><div class="vb-grid">${tiles}</div></div>`;
  playerEl.innerHTML=`<div class="vb-floor">${netLeft?halfHTML+net:net+halfHTML}</div>${benchRow}`;
  const le=liveEdit,lp=le!==null&&player(state.lineup[le]);
  const pick=(id,tag)=>`<button class="ms-chip" type="button" data-live-pick="${id}">${esc(statPlayerLabel(player(id)))}${tag}</button>`;
  $('#liveSwap').innerHTML=le===null?'':`<div class="pm-modal"><div class="ms-panel"><p class="ms-prompt">${lp?'Who plays in place of '+esc(statPlayerLabel(lp))+'?':'Who plays in position '+(le+1)+'?'}</p><div class="ms-errrow">${state.lineup.filter((id,k)=>id&&k!==le&&player(id)).map(id=>pick(id,' (swap spots)')).join('')}${bench.map(p=>pick(p.id,' (bench)')).join('')}<button class="btn alt" type="button" data-live-pick="">Cancel</button></div></div></div>`;
  $('#statActions').innerHTML=statActions().map(([k,l])=>`<button type="button" class="ms-act ${k==='error'?'err':''} ${pendingAction===k?'on':''}" data-stat-action="${k}" aria-pressed="${pendingAction===k}">${l}</button>`).join('');
  const selP=selPlayer&&player(selPlayer), actLabel=pendingAction?statActions().find(a=>a[0]===pendingAction)[1].toLowerCase():'';
  $('#statPrompt').textContent=selP?(pendingAction==='error'?`${statPlayerLabel(selP)}: which error?`:`${statPlayerLabel(selP)}: what happened?`):pendingAction?`Tap the player who had the ${actLabel}.`:'Tap a player, then what happened.';
  const ew=$('#errorWorkflow');ew.hidden=!(pendingAction==='error'&&selP);
  ew.innerHTML=ew.hidden?'':Object.keys(ERROR_TYPES).map(c=>`<div class="ms-errrow"><span class="ms-errlabel">${c}</span>${ERROR_TYPES[c].map(t=>`<button type="button" class="ms-chip" data-error-cat="${c}" data-error-type="${esc(t)}">${esc(t)}</button>`).join('')}</div>`).join('')+'<button type="button" class="ms-chip" id="errCancel">Cancel</button>';
  const last=state.history[state.history.length-1];
  $('#lastStatEvent').textContent=last?`Last: ${statPlayerLabel(player(last[0])||{name:'Unknown'})}, ${last[1]==='error'?(last[2]+' error, '+last[3]):(STAT_KEYS.find(k=>k[0]===last[1])?.[1]||'Stat')}`:'No stats recorded yet.';
  {const boxList=state.players.map(p=>({id:p.id,name:p.name,num:p.num,pos:p.pos,stats:state.stats[p.id]||{},errors:(state.errorEvents||[]).filter(ev=>ev.playerId===p.id)}));$('#statTotals').innerHTML=costHTML(boxList,sumPts(match.results,'our')+match.our,sumPts(match.results,'opp')+match.opp)+playersHTML(boxList);}
  renderErrorSummary();renderMatch();
}
function commitStat(id,key,cat,type){
  if(match.ended){selPlayer=null;pendingAction=null;renderStats();askNewMatch();return;}
  if(needServe()){selPlayer=null;pendingAction=null;renderStats();$('#matchMessage').textContent='First tap a score box to choose who is serving.';return;}
  selPlayer=null;pendingAction=null;
  (state.stats[id]=state.stats[id]||{})[key]=getStat(id,key)+1;
  if(key==='error'){state.errorEvents=state.errorEvents||[];state.errorEvents.push({playerId:id,category:cat,type});state.history.push([id,'error',cat,type]);}
  else state.history.push([id,key]);
  let pt=false;
  if(state.autoScore!==false&&['kill','ace','block','error'].includes(key)){const n=match.history.length;awardPoint(key==='error'?'opp':'our');pt=match.history.length>n;}
  state.undoLog.push(pt?'sp':'s');
  save();renderStats();
}
$('#statActions').addEventListener('click',e=>{
  const b=e.target.closest('[data-stat-action]');if(!b)return;const k=b.dataset.statAction;
  if(selPlayer){if(k==='error'){pendingAction='error';renderStats();}else commitStat(selPlayer,k);}
  else{pendingAction=pendingAction===k?null:k;renderStats();}
});
$('#statPlayers').addEventListener('click',e=>{
  const bb=e.target.closest('[data-bench-toggle]');
  if(bb){benchOpen=!benchOpen;renderStats();return;}
  const b=e.target.closest('[data-stat-player]');if(!b)return;const id=b.dataset.statPlayer;
  if(pendingAction){if(pendingAction==='error'){selPlayer=id;renderStats();}else commitStat(id,pendingAction);}
  else{selPlayer=selPlayer===id?null:id;renderStats();}
});
let netDrag=null;
$('#statPlayers').addEventListener('pointerdown',e=>{
  const n=e.target.closest('[data-net]');if(!n)return;
  const fl=n.parentElement.getBoundingClientRect();
  netDrag={n,fl,y0:e.clientY,h:n.offsetHeight,base:n.getBoundingClientRect().top-fl.top};
  if(n.setPointerCapture)try{n.setPointerCapture(e.pointerId);}catch(_){}
  e.preventDefault();
});
document.addEventListener('pointermove',e=>{
  const d=netDrag;if(!d)return;
  const y=Math.max(0,Math.min(d.fl.height-d.h,d.base+(e.clientY-d.y0)));
  d.n.style.transform=`translateY(${y-d.base}px)`;d.cy=y+d.h/2;
});
document.addEventListener('pointerup',()=>{
  const d=netDrag;if(!d)return;netDrag=null;
  if(d.cy!==undefined){state.netEnd=d.cy>d.fl.height/2?'bottom':'top';save();}
  renderStats();
});
document.addEventListener('pointercancel',()=>{if(netDrag){netDrag=null;renderStats();}});
$('#statPlayers').addEventListener('keydown',e=>{
  if(!e.target.matches('[data-net]'))return;
  if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();state.netEnd=e.key==='ArrowDown'?'bottom':'top';save();renderStats();$('[data-net]').focus();}
});
dragify($('#statPlayers'),'[data-lpos],[data-lbench]',(a,b)=>b.dataset.lpos!==undefined,(a,b)=>{
  const L=state.lineup,j=+b.dataset.lpos;
  if(a.dataset.lpos!==undefined){const i=+a.dataset.lpos;[L[i],L[j]]=[L[j],L[i]];}else L[j]=a.dataset.lbench;
  selPlayer=null;pendingAction=null;save();renderStats();renderLineup();renderRotations();renderGameDay();
});
$('#liveSwap').addEventListener('click',e=>{
  const b=e.target.closest('[data-live-pick]');if(!b&&!e.target.classList.contains('pm-modal'))return;
  const id=b?b.dataset.livePick:'',pos=liveEdit;
  if(id&&pos!==null){const j=state.lineup.indexOf(id);if(j>=0)[state.lineup[pos],state.lineup[j]]=[state.lineup[j],state.lineup[pos]];else state.lineup[pos]=id;selPlayer=null;pendingAction=null;save();}
  liveEdit=null;renderStats();renderLineup();renderRotations();renderGameDay();
});
$('#errorWorkflow').addEventListener('click',e=>{
  if(e.target.id==='errCancel'){selPlayer=null;pendingAction=null;renderStats();return;}
  const b=e.target.closest('[data-error-type]');if(!b||!selPlayer)return;
  commitStat(selPlayer,'error',b.dataset.errorCat,b.dataset.errorType);
});
[['boxToggle','boxPanel'],['logToggle','logPanel'],['scoutToggle','scoutPanel'],['setupToggle','setupPanel']].forEach(([btn,pnl])=>{$('#'+btn).onclick=()=>{const el=$('#'+pnl),open=el.hidden;['boxPanel','logPanel','scoutPanel','setupPanel'].forEach(x=>$('#'+x).hidden=true);el.hidden=!open;if(!el.hidden)el.scrollIntoView({behavior:'smooth',block:'nearest'});};});
