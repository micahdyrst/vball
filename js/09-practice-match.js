/* ---------- Practice match: both teams, stats for each side ---------- */
state.pm=state.pm||{on:false,names:['Team 1','Team 2'],assign:{},target:25,t:[[],[]],score:[0,0],sets:[0,0],set:1,res:[],stats:{},serve:0,sel:null,act:null,hist:[],last:null};
state.practiceMatches=state.practiceMatches||[];state.savedTeams=state.savedTeams||[];state.pm.errors=state.pm.errors||[];
const PMA=[['kill','Kill'],['ace','Ace'],['block','Block'],['dig','Dig'],['assist','Assist'],['error','Error']];
let pmEnd=false,pmEndTimer=null,pmMsg='';
const pmNeed=()=>{const q=state.pm;return q.on&&!q.serveChosen&&q.score[0]+q.score[1]===0&&q.set===1;};
const pmList=t=>state.pm.t[t].filter(player).map(id=>{const p=player(id);return {id,name:p.name,num:p.num,pos:p.pos,stats:{...(state.pm.stats[id]||{})},errors:(state.pm.errors||[]).filter(e=>e.playerId===id).map(e=>({...e}))};});
const pmTeam=id=>state.pm.t[0].includes(id)?0:1;
const pmStat=(id,k)=>(state.pm.stats[id]&&state.pm.stats[id][k])||0;
const pmTile=id=>PMA.filter(([k])=>pmStat(id,k)).map(([k])=>pmStat(id,k)+k[0].toUpperCase()+(k==='assist'?'s':'')).join(' ')||'No stats yet';
function pmSnap(){const q=state.pm;q.hist.push(JSON.stringify({score:q.score,sets:q.sets,set:q.set,res:q.res,stats:q.stats,t:q.t,serve:q.serve,errors:q.errors}));if(q.hist.length>300)q.hist.shift();}
function pmRotate(t,d){
  const ids=state.pm.t[t];
  if(state.pm.bigRot&&ids.slice(6).some(Boolean)){
    /* 7 or 8 player rotation: the server leaves to the end of the bench, the next bench player enters at position 6 */
    const court=ids.slice(0,6),bench=ids.slice(6).filter(Boolean);
    if(d>0){ const out=court.shift(); court.push(bench.shift()); if(out) bench.push(out); }
    else { const back=bench.pop(), back6=court.pop(); court.unshift(back); if(back6) bench.unshift(back6); }
    ids.splice(0,ids.length,...court,...bench); return;
  }
  const n=Math.min(6,ids.length),a=ids.slice(0,n);if(d>0)a.push(a.shift());else a.unshift(a.pop());ids.splice(0,n,...a);
}
function pmPoint(t){
  const q=state.pm;
  if(q.serve!==t){pmRotate(t,1);q.serve=t;}
  q.score[t]++;
  if(q.score[t]>=q.target&&q.score[t]-q.score[1-t]>=2){q.res.push([q.score[0],q.score[1]]);q.sets[t]++;q.score=[0,0];q.set++;}
}
function pmAct(id,k){
  const q=state.pm;if(pmNeed())return;
  if(k==='error'){q.errFor=id;q.sel=null;q.act=null;pmRender();return;}
  pmCommit(id,k);
}
function pmCommit(id,k,cat,type){
  if(pmNeed())return;
  const q=state.pm,t=pmTeam(id);pmSnap();
  (q.stats[id]=q.stats[id]||{})[k]=pmStat(id,k)+1;
  if(k==='error')(q.errors=q.errors||[]).push({playerId:id,category:cat,type});
  if(k==='kill'||k==='ace'||k==='block')pmPoint(t);else if(k==='error')pmPoint(1-t);
  q.sel=null;q.act=null;save();pmRender();
}
function pmFinish(){
  const q=state.pm,res=q.res.map(r=>[...r]);if(q.score[0]+q.score[1]>0)res.push([...q.score]);
  const sum={id:'pm'+Date.now(),date:new Date().toISOString().slice(0,10),names:[...q.names],sets:[...q.sets],res,
    teams:[0,1].map(pmList)};
  state.practiceMatches.push(sum);
  Object.assign(q,{on:false,errors:[],errFor:null,box:false,last:sum,score:[0,0],sets:[0,0],set:1,res:[],stats:{},serve:0,sel:null,act:null,hist:[]});
  pmEnd=false;save();pmRender();
}
function pmTable(name,rows){
  return `<h3 class="pm-h">${esc(name)}</h3><div class="totals-scroll"><table><tr><th>Player</th>${PMA.map(([,l])=>`<th>${l}</th>`).join('')}</tr>${rows.map(r=>`<tr><td>${esc(r.name)}</td>${PMA.map(([k])=>`<td>${r.s[k]||0}</td>`).join('')}</tr>`).join('')||'<tr><td colspan="7" class="empty">No players</td></tr>'}</table></div>`;
}
function pmEditHTML(t){
  const q=state.pm;if(!q.edit||!player(q.edit)||pmTeam(q.edit)!==t)return '';
  const mates=q.t[t].filter(x=>x!==q.edit&&player(x)),out=state.players.filter(p=>!q.t[0].includes(p.id)&&!q.t[1].includes(p.id));
  const btn=(id,tag)=>`<button class="ms-chip" type="button" data-pm="repl" data-id="${id}">${esc(statPlayerLabel(player(id)))}${tag}</button>`;
  return `<div class="ms-panel" data-pm="noop"><p class="ms-prompt">Who plays in place of ${esc(statPlayerLabel(player(q.edit)))}?</p><div class="ms-errrow">${mates.map(x=>btn(x,' (swap spots)')).join('')}${out.map(p=>btn(p.id,' (sitting out)')).join('')}<button class="btn alt" type="button" data-pm="editx">Cancel</button></div></div>`;
}
function pmDraft(){
  const q=state.pm,ids=new Set(state.players.map(p=>p.id));
  if(!q.draft||!q.draft.t)q.draft={t:[Array(6).fill(null),Array(6).fill(null)],b:[[],[]]};
  const d=q.draft,seen=new Set();
  for(let t=0;t<2;t++){
    d.t[t]=Array.from({length:6},(_,i)=>{const id=d.t[t][i];if(id&&ids.has(id)&&!seen.has(id)){seen.add(id);return id;}return null;});
    d.b[t]=(d.b[t]||[]).filter(id=>ids.has(id)&&!seen.has(id)&&seen.add(id));
  }
  return d;
}
/* ----- team maker: random, balanced by ratings, and saved teams ----- */
function pmApplyLists(lists){
  const d=pmDraft(); d.t=[Array(6).fill(null),Array(6).fill(null)]; d.b=[[],[]];
  lists.forEach((ids,t)=>ids.forEach(id=>{ const s=d.t[t].indexOf(null); if(s>=0) d.t[t][s]=id; else d.b[t].push(id); }));
}
function pmRandomTeams(){
  const ids=state.players.map(p=>p.id);
  for(let i=ids.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [ids[i],ids[j]]=[ids[j],ids[i]]; }
  pmApplyLists([ids.filter((_,i)=>i%2===0),ids.filter((_,i)=>i%2===1)]);
}
function pmBalancedTeams(){
  const avg={},rated=[];
  state.players.forEach(p=>{ const r=getPlayerDrillRecords(p.id).map(x=>x.rating); if(r.length){ avg[p.id]=r.reduce((a,b)=>a+b,0)/r.length; rated.push(avg[p.id]); } });
  const mean=rated.length?rated.reduce((a,b)=>a+b,0)/rated.length:5;
  const sorted=state.players.slice().sort((a,b)=>((avg[b.id]??mean)-(avg[a.id]??mean))||(Math.random()-.5));
  const lists=[[],[]],snake=[0,1,1,0]; sorted.forEach((p,i)=>lists[snake[i%4]].push(p.id));
  pmApplyLists(lists); return rated.length;
}
function pmSetupHTML(){
  const q=state.pm,d=pmDraft(),used=new Set([...d.t[0],...d.t[1],...d.b[0],...d.b[1]].filter(Boolean));
  const LO=[4,3,5,2,0,1],RO=[1,0,2,5,3,4];
  const tile=(t,pos)=>{
    const id=d.t[t][pos],p=id&&player(id);
    return p?`<div class="pm-slot"><div class="ms-tile" data-sk="slot" data-st="${t}" data-spos="${pos}" data-sid="${id}"><small class="pos">Pos ${pos+1}</small>${jerseyHTML(p)}</div></div>`
            :`<div class="pm-slot"><div class="ms-tile ms-empty" data-nodrag data-sk="slot" data-st="${t}" data-spos="${pos}"><small class="pos">Pos ${pos+1}</small><span>Drop here</span></div></div>`;
  };
  const half=t=>`<div class="vb-half"><div class="vb-grid">${(t===0?LO:RO).map(pos=>tile(t,pos)).join('')}</div></div>`;
  const chip=(p,kind,t)=>`<button type="button" class="ms-chip" data-sk="${kind}" ${t!==undefined?`data-st="${t}"`:''} data-sid="${p.id}">${esc(statPlayerLabel(p))}</button>`;
  const bench=t=>`<div class="setup-bench" data-nodrag data-sk="bench" data-st="${t}"><b>${esc(q.names[t])} bench</b>${d.b[t].filter(player).map(id=>chip(player(id),'bench',t)).join('')||'<span class="empty">Drop extra players here</span>'}</div>`;
  const pool=state.players.filter(p=>!used.has(p.id));
  return `<p class="empty">Drag players from the roster onto the court to build both teams. Each spot is a court position, and the serving spot is Pos 1. Practice matches are kept separate from your season stats.</p>
  <div class="row"><label>Team 1 name<input data-pm-name="0" value="${esc(q.names[0])}"></label><label>Team 2 name<input data-pm-name="1" value="${esc(q.names[1])}"></label><label>Play sets to<input data-pm-target type="number" min="5" max="50" value="${q.target}"></label></div>
  <div class="vb-court vb-h setup-court"><div class="vb-floor">${half(0)}<div class="vb-vnet"><span>NET</span></div>${half(1)}</div></div>
  <div class="setup-benches">${bench(0)}${bench(1)}</div>
  <div class="setup-pool" data-nodrag data-sk="pool"><b>Roster (${pool.length})</b>${pool.map(p=>chip(p,'pool')).join('')||'<span class="empty">Everyone is placed. Drag a player here to remove them.</span>'}</div>
  <div class="team-maker"><b>Make teams</b><div class="ms-buttons"><button class="btn alt" data-pm="rand" type="button">Random teams</button><button class="btn alt" data-pm="bal" type="button">Balance by ratings</button></div><div class="row"><label>Save these teams as<input id="teamSaveName" placeholder="e.g. Tuesday scrimmage"></label><button class="btn alt" data-pm="tsave" type="button">Save teams</button></div>${state.savedTeams.length?`<div class="row"><label>Saved teams<select id="teamLoad">${state.savedTeams.map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select></label><button class="btn alt" data-pm="tload" type="button">Load</button><button class="btn alt" data-pm="tdel" type="button">Delete</button></div>`:''}</div>
  <label class="ms-check"><input type="checkbox" id="pmBigRot" ${q.bigRot?'checked':''}> 7 or 8 player rotation: when a team rotates, the server goes to the end of the bench and the next bench player comes in at position 6</label>
  <div class="ms-buttons" style="margin-top:12px"><button class="btn" data-pm="start" type="button">Start practice match</button><button class="btn alt" data-pm="split" type="button">Split roster evenly</button><button class="btn alt" data-pm="clear" type="button">Clear courts</button></div><p class="empty" role="status">${esc(pmMsg)}</p>${pmHistory()}`;
}
dragify($('#pmBody'),'[data-sk]',(a,b)=>a!==b,(a,b)=>{
  const q=state.pm,d=pmDraft(),id=a.dataset.sid;if(!id)return;
  const kind=a.dataset.sk,ft=+a.dataset.st,fp=+a.dataset.spos;
  let occ=null;
  const tk=b.dataset.sk,tt=+b.dataset.st,tp=+b.dataset.spos;
  if(kind==='slot')d.t[ft][fp]=null;else if(kind==='bench')d.b[ft]=d.b[ft].filter(x=>x!==id);
  if(tk==='slot'){occ=d.t[tt][tp];d.t[tt][tp]=id;if(occ){if(kind==='slot')d.t[ft][fp]=occ;else if(kind==='bench')d.b[ft].push(occ);}}
  else if(tk==='bench')d.b[tt].push(id);
  save();pmRender();
});
function pmHistory(skip){
  const l=state.practiceMatches.filter(m=>m.id!==skip).slice(-10).reverse();
  return l.length?`<h3 class="pm-h" style="margin-top:18px">Past practice matches</h3>${l.map(m=>pmCardHTML(m,false)).join('')}`:'';
}
function pmErrModal(){
  const q=state.pm;if(!q.errFor||!player(q.errFor))return '';
  return `<div class="pm-modal" data-pm="errx"><div class="ms-panel wide" data-pm="noop"><p class="ms-prompt">${esc(statPlayerLabel(player(q.errFor)))}: which error?</p>${Object.keys(ERROR_TYPES).map(c=>`<div class="ms-errrow"><span class="ms-errlabel">${c}</span>${ERROR_TYPES[c].map(t=>`<button type="button" class="ms-chip" data-pm="errpick" data-c="${c}" data-ty="${esc(t)}">${esc(t)}</button>`).join('')}</div>`).join('')}<button class="btn alt" type="button" data-pm="errx">Cancel</button></div></div>`;
}
function pmBoxModal(){
  const q=state.pm;
  return `<div class="pm-modal" data-pm="boxx"><div class="ms-panel wide" data-pm="noop"><h2>Box score</h2><h3 class="pm-h">${esc(q.names[0])}</h3>${costHTML(pmList(0),sumPts(q.res,'our')+q.score[0],sumPts(q.res,'opp')+q.score[1])}${playersHTML(pmList(0))}<h3 class="pm-h" style="margin-top:14px">${esc(q.names[1])}</h3>${costHTML(pmList(1),sumPts(q.res,'opp')+q.score[1],sumPts(q.res,'our')+q.score[0])}${playersHTML(pmList(1))}<button class="btn" type="button" data-pm="boxx" style="margin-top:12px">Close</button></div></div>`;
}
function pmRender(){
  const q=state.pm,el=$('#pmBody');el.parentElement.classList.toggle('pm-live',!!q.on);{const t=document.getElementById('pmatch');if(t)t.classList.toggle('pm-running',!!q.on);}
  if(!q.on&&q.last){
    el.innerHTML=pmCardHTML(q.last,true)+'<button class="btn" data-pm="new" type="button" style="margin-top:12px">New practice match</button>'+pmHistory(q.last.id);
    return;
  }
  if(!q.on){
    el.innerHTML=pmSetupHTML();
    return;
  }
  const slot=(t,ids,pos)=>{
    const id=ids[pos],srv=pos===0&&q.serve===t&&!pmNeed();
    if(!id)return `<div class="pm-slot"><div class="ms-tile ms-empty" data-pm="empty" data-t="${t}" data-pos="${pos}"><small class="pos">Pos ${pos+1}</small><span>Empty</span></div></div>`;
    return `<div class="pm-slot"><button type="button" class="ms-tile ${q.sel===id?'sel':''} ${srv?'srv':''}" data-pm="pl" data-t="${t}" data-id="${id}"><small class="pos">Pos ${pos+1}${srv?', serve':''}</small>${jerseyHTML(player(id))}<span class="ms-st">${pmTile(id)}</span></button></div>`;
  };
  const LO=[4,3,5,2,0,1],RO=[1,0,2,5,3,4];
  const half=t=>{
    const ids=q.t[t].slice(0,6).map(id=>player(id)?id:null),bn=q.t[t].slice(6).filter(player);
    return `<div class="vb-half"><div class="vb-grid">${(t===0?LO:RO).map(pos=>slot(t,ids,pos)).join('')}</div><div class="vb-strip">${bn.length?`<button type="button" class="bench-btn sm" data-pm="bench" data-t="${t}" aria-expanded="${!!(q.benchOpen&&q.benchOpen[t])}" title="Show or hide the bench players">${BENCH_SVG}<span>${bn.length}</span></button>`:''}${(q.benchOpen&&q.benchOpen[t])?bn.map(id=>`<button type="button" class="ms-chip ${q.sel===id?'sel':''}" data-pm="pl" data-t="${t}" data-id="${id}">${esc(statPlayerLabel(player(id)))}</button>`).join(''):''}<span class="pm-rots"><button class="pm-rot" type="button" data-pm="rot" data-t="${t}" data-d="-1" title="Rotate back" aria-label="Rotate ${esc(q.names[t])} back">&#8630;</button><button class="pm-rot" type="button" data-pm="rot" data-t="${t}" data-d="1" title="Rotate forward" aria-label="Rotate ${esc(q.names[t])} forward">&#8631;</button></span></div></div>`;
  };
  const need=pmNeed();
  const sb=(t,right)=>`<button type="button" class="pm-box ${right?'right':''} ${need?'pick':''}" data-pm="pt" data-t="${t}" aria-label="${esc(q.names[t])}: ${q.score[t]}. Tap to ${need?'choose as first server':'add a point'}"><span class="pm-sbn"><b>${esc(q.names[t])}</b><small>${q.serve===t&&!need?'&#9679; serving':'&nbsp;'}</small></span><strong class="pm-pts">${q.score[t]}</strong></button>`;
  const who=q.sel&&player(q.sel);
  el.innerHTML=`<div class="pm-fit"><div class="pm-score">${sb(0,false)}<div class="pm-mid">${need?'<b class="pm-ask">Who serves first? Tap that team&rsquo;s score box.</b>':''}<span>Set ${q.set}, first to ${q.target}</span><b>Sets ${q.sets[0]} – ${q.sets[1]}</b>${q.res.length?`<span>${q.res.map((r,i)=>`S${i+1} ${r[0]}–${r[1]}`).join(', ')}</span>`:''}<div class="pm-btns"><button class="btn alt" type="button" data-pm="undo">Undo</button><button class="btn alt" type="button" data-pm="box">Box score</button><button class="btn ${pmEnd?'del':''}" type="button" data-pm="end">${pmEnd?'Tap again to end and save':'End match'}</button></div></div>${sb(1,true)}</div>
  <div class="vb-court vb-h"><div class="vb-floor">${half(0)}<div class="vb-vnet"><span>NET</span></div>${half(1)}</div></div>
  <div class="pm-actbar"><p class="ms-prompt" role="status">${need?'Choose the serving team first.':who?'Selected '+esc(statPlayerLabel(who))+'. What happened?':q.act?'Now tap the player.':'Tap a player, then what happened.'}</p><div class="ms-actions">${PMA.map(([k,l])=>`<button type="button" class="ms-act ${k==='error'?'err':''} ${q.act===k?'on':''}" data-pm="act" data-k="${k}">${l}</button>`).join('')}</div></div></div>${q.edit&&player(q.edit)?`<div class="pm-modal" data-pm="editx">${pmEditHTML(pmTeam(q.edit))}</div>`:''}${pmErrModal()}${q.box?pmBoxModal():''}`;
}
$('#pmBody').addEventListener('click',e=>{
  const b=e.target.closest('[data-pm]');if(!b)return;const q=state.pm,k=b.dataset.pm;
  if(k==='split'){
    const d=pmDraft();d.t=[Array(6).fill(null),Array(6).fill(null)];d.b=[[],[]];
    state.players.forEach((p,i)=>{const t=i%2,slot=d.t[t].indexOf(null);if(slot>=0)d.t[t][slot]=p.id;else d.b[t].push(p.id);});
    save();pmRender();
  }
  else if(k==='rand'){pmRandomTeams();pmMsg='Random teams made. Drag players to adjust.';save();pmRender();}
  else if(k==='bal'){const n=pmBalancedTeams();pmMsg=n?'Teams balanced by average rating. Players with no rating count as average.':'No ratings yet, so these teams are random. Rate players in Drills to balance them.';save();pmRender();}
  else if(k==='tsave'){const nm=($('#teamSaveName').value||'').trim()||('Teams '+(state.savedTeams.length+1)),d=pmDraft();state.savedTeams.push({id:'t'+Date.now(),name:nm,names:[...q.names],t:d.t.map(a=>[...a]),b:d.b.map(a=>[...a])});pmMsg='Saved "'+nm+'".';save();pmRender();}
  else if(k==='tload'){const sv=state.savedTeams.find(x=>x.id===($('#teamLoad')||{}).value);if(!sv)return;q.draft={t:sv.t.map(a=>[...a]),b:sv.b.map(a=>[...a])};q.names=[...sv.names];pmDraft();pmMsg='Loaded "'+sv.name+'".';save();pmRender();}
  else if(k==='tdel'){const id=($('#teamLoad')||{}).value;state.savedTeams=state.savedTeams.filter(x=>x.id!==id);save();pmRender();}
  else if(k==='clear'){q.draft=null;pmDraft();save();pmRender();}
  else if(k==='start'){
    const d=pmDraft();
    if(!d.t[0].some(Boolean)||!d.t[1].some(Boolean)){pmMsg='Put at least one player on the court for each team.';pmRender();return;}
    const t=[0,1].map(n=>[...d.t[n],...d.b[n]]);
    pmMsg='';Object.assign(q,{on:true,errors:[],errFor:null,box:false,serveChosen:false,edit:null,last:null,t,score:[0,0],sets:[0,0],set:1,res:[],stats:{},serve:0,sel:null,act:null,hist:[]});save();pmRender();window.scrollTo(0,0);
  }
  else if(k==='new'){q.last=null;save();pmRender();}
  else if(k==='edit'){q.edit=q.edit===b.dataset.id?null:b.dataset.id;pmRender();}
  else if(k==='editx'){q.edit=null;pmRender();}
  else if(k==='errx'){q.errFor=null;pmRender();}
  else if(k==='errpick'){const id=q.errFor;q.errFor=null;if(id)pmCommit(id,'error',b.dataset.c,b.dataset.ty);else pmRender();}
  else if(k==='bench'){q.benchOpen=q.benchOpen||[false,false];q.benchOpen[+b.dataset.t]=!q.benchOpen[+b.dataset.t];pmRender();}
  else if(k==='box'){q.box=true;pmRender();}
  else if(k==='boxx'){q.box=false;pmRender();}
  else if(k==='repl'){
    const a=q.t[pmTeam(q.edit)],i=a.indexOf(q.edit),j=a.indexOf(b.dataset.id);pmSnap();
    if(j>=0){a[i]=b.dataset.id;a[j]=q.edit;}else a[i]=b.dataset.id;
    q.edit=null;q.sel=null;save();pmRender();
  }
  else if(k==='pt'){if(pmNeed()){q.serve=+b.dataset.t;q.serveChosen=true;save();pmRender();return;}pmSnap();pmPoint(+b.dataset.t);save();pmRender();}
  else if(k==='rot'){pmSnap();pmRotate(+b.dataset.t,+b.dataset.d);save();pmRender();}
  else if(k==='pl'){const id=b.dataset.id;if(q.act)pmAct(id,q.act);else{q.sel=q.sel===id?null:id;pmRender();}}
  else if(k==='act'){if(q.sel)pmAct(q.sel,b.dataset.k);else{q.act=q.act===b.dataset.k?null:b.dataset.k;pmRender();}}
  else if(k==='undo'){const h=q.hist.pop();if(h){Object.assign(q,JSON.parse(h));q.sel=null;q.act=null;q.edit=null;save();pmRender();}}
  else if(k==='end'){
    if(!pmEnd){pmEnd=true;clearTimeout(pmEndTimer);pmEndTimer=setTimeout(()=>{pmEnd=false;pmRender();},4000);pmRender();}
    else{clearTimeout(pmEndTimer);pmFinish();}
  }
});
dragify($('#pmBody'),'[data-pm=pl],[data-pm=empty]',(a,b)=>a.dataset.t===b.dataset.t,(a,b)=>{
  const arr=state.pm.t[+a.dataset.t],i=arr.indexOf(a.dataset.id);if(i<0)return;
  pmSnap();
  if(b.dataset.pm==='empty'){const j=+b.dataset.pos;if(i<6)arr[i]=null;else arr.splice(i,1);arr[j]=a.dataset.id;}
  else{const j=arr.indexOf(b.dataset.id);if(j<0)return;[arr[i],arr[j]]=[arr[j],arr[i]];}
  save();pmRender();
});
$('#pmBody').addEventListener('input',e=>{
  const q=state.pm;
  if(e.target.dataset.pmName!==undefined){q.names[+e.target.dataset.pmName]=e.target.value||('Team '+(+e.target.dataset.pmName+1));save();}
  else if(e.target.hasAttribute('data-pm-target')){q.target=Math.max(5,Math.min(50,+e.target.value||25));save();}
});
$('#pmBody').addEventListener('change',e=>{
  const id=e.target.dataset.pmAssign;if(id===undefined)return;
  state.pm.assign[id]=e.target.value;save();
});

$('#pmBody').addEventListener('change',e=>{ if(e.target.id==='pmBigRot'){ state.pm.bigRot=e.target.checked; save(); } });

/* ----- quick add: new players go straight onto the roster ----- */
document.querySelectorAll('.qa-pos').forEach(sel=>sel.innerHTML=$('#pPos').innerHTML);
function quickAdd(panel){
  const name=panel.querySelector('.qa-name').value.trim(), n=panel.querySelector('.qa-num').value.trim(), msg=panel.querySelector('.qa-msg');
  if(!name){ msg.textContent='Enter a name first.'; return; }
  const dup=n!==''&&state.players.some(p=>p.num===+n);
  state.players.push({id:'p'+Date.now()+Math.floor(Math.random()*100), name, num:n===''?null:+n, pos:panel.querySelector('.qa-pos').value});
  save(); panel.querySelector('.qa-name').value=''; panel.querySelector('.qa-num').value='';
  renderRoster(); renderLineup(); renderStats(); renderGameDay(); renderHome(); pmRender();
  document.querySelectorAll('.quick-add .qa-msg').forEach(m=>m.textContent='');
  msg.textContent=`${name} was added to the roster.`+(dup?' Another player already uses that number.':'');
}
document.addEventListener('click',e=>{ const b=e.target.closest('.qa-add'); if(b) quickAdd(b.closest('.quick-add')); });
document.addEventListener('keydown',e=>{ if(e.key==='Enter'&&e.target.classList&&e.target.classList.contains('qa-name')){ e.preventDefault(); quickAdd(e.target.closest('.quick-add')); } });
