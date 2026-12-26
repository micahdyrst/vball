/* ---------- Points by rotation, Illinois match settings, and the team code ---------- */

/* ----- points won and lost with the setter in each position -----
   Counted from the match history, so Undo stays right. A play-log fix clears that history, so what was
   counted so far is kept in match.rotBase first. */
function rotTally(){
  const t=(match.rotBase||[]).length===6?match.rotBase.map(x=>[...x]):[0,1,2,3,4,5].map(()=>[0,0]);
  const s=state.players.find(p=>p.pos==='Setter'&&(match.history||[]).some(h=>h.before&&h.before.lineup.includes(p.id)));if(!s)return t;
  match.history.forEach(h=>{if(!h.before)return;const i=h.before.lineup.indexOf(s.id);if(i>=0)t[i][h.side==='our'?0:1]++;});return t;
}
function rotBars(t,links){
  const mx=Math.max(3,...t.map(r=>Math.abs(r[0]-r[1])));
  return [0,5,4,3,2,1].map(i=>{const[w,l]=t[i],d=w-l,tag=links?'button type="button"':'div';return `<${tag} class="rotrow" ${links?`data-rotopen="${i}"`:''} aria-label="Setter in ${i+1}: won ${w}, lost ${l}"><b>${i+1}</b><span class="rottrk"><i class="${d<0?'neg':''}" style="width:${Math.abs(d)/mx*50}%;${d<0?'right':'left'}:50%"></i></span><em>${d>0?'+':''}${d}</em><small>${w} won, ${l} lost</small></${links?'button':'div'}>`;}).join('');
}
{ const _al=afterLogEdit; afterLogEdit=function(){ match.rotBase=rotTally(); return _al.apply(this,arguments); }; }
{ const _rx=resetLiveExtras; resetLiveExtras=function(){ match.rotBase=null; return _rx.apply(this,arguments); }; }
{ const p=$('#boxPanel'); p.insertAdjacentHTML('beforeend','<div class="error-summary-wrap"><h3>Points by rotation</h3><p class="empty">The number is where your setter is.</p><div id="liveRot"></div></div>');
  const _rs=renderStats; renderStats=function(){ const r=_rs.apply(this,arguments); $('#liveRot').innerHTML=rotBars(rotTally(),false); return r; }; }
{ const _ey=$('#endYes').onclick; $('#endYes').onclick=function(){ const n=state.seasonMatches.length,t=rotTally(); const r=_ey.apply(this,arguments); if(state.seasonMatches.length>n){ if(t.some(x=>x[0]+x[1])) state.seasonMatches[n].rotPts=t; save(); renderAnalytics(); } return r; }; }
function renderRotSeason(){
  let p=$('#rotSeason'); if(!p){ p=document.createElement('div'); p.className='panel'; p.id='rotSeason'; const c=$('#costPanel').closest('.panel'); c.after(p);
    p.addEventListener('click',e=>{ const b=e.target.closest('[data-rotopen]'); if(b) RC.open((6-(+b.dataset.rotopen))%6,'receive'); }); }
  const t=[0,1,2,3,4,5].map(()=>[0,0]); let n=0;
  state.seasonMatches.forEach(m=>{ if(Array.isArray(m.rotPts)){ n++; m.rotPts.forEach((r,i)=>{ t[i][0]+=r[0]||0; t[i][1]+=r[1]||0; }); } });
  const w=t.map((r,i)=>[i,r[0]-r[1],r[0]+r[1]]).filter(r=>r[2]>3).sort((a,b)=>a[1]-b[1])[0];
  p.innerHTML='<h2>Points by rotation</h2>'+(n?`<p class="empty">${w&&w[1]<0?`You lose the most ground with the setter in ${w[0]+1}. `:''}Tap a row to walk through that rotation on the court.</p>${rotBars(t,true)}`:'<p class="empty">Track a match with your lineup set and a Setter in it, and this shows which rotations win and lose points.</p>');
}
{ const _ra=renderAnalytics; renderAnalytics=function(){ const r=_ra.apply(this,arguments); renderRotSeason(); return r; }; }
SUBTABS.analytics[0][1].push('Points by rotation');

/* ----- deciding set and Illinois high school settings ----- */
matchTarget=function(){ return match.set===Number(match.format)?(state.decider===25?25:15):25; };
{ const f=$('#matchFormat').closest('.match-fields');
  f.insertAdjacentHTML('beforeend','<label>Deciding set<select id="deciderSel"><option value="15">To 15</option><option value="25">To 25</option></select></label>');
  f.insertAdjacentHTML('afterend','<div class="row" style="margin-top:10px"><button class="btn alt" id="ihsaBtn" type="button">Use Illinois high school settings</button><span class="empty">Best of 3, every set to 25, 18 subs</span></div>');
  $('#deciderSel').onchange=e=>{ state.decider=+e.target.value; save(); renderMatch(); };
  $('#ihsaBtn').onclick=()=>{ match.format=3; state.decider=25; state.subLimit=18; save(); renderMatch(); if(typeof toast==='function') toast('Illinois settings on'); };
  const _rm=renderMatch; renderMatch=function(){ const r=_rm.apply(this,arguments); $('#deciderSel').value=String(state.decider===25?25:15); return r; }; }

/* ----- team code: roster, lineup and formations as text, with no stats, photos or quiz results -----
   Loading one always makes a new team, so nothing you have is replaced. */
const TeamCode = (() => {
  const enc=s=>btoa(Array.from(new TextEncoder().encode(s),c=>String.fromCharCode(c)).join('')),dec=s=>new TextDecoder().decode(Uint8Array.from(atob(s),c=>c.charCodeAt(0)));
  function make(){ const L=VB.store(),ix=id=>{const i=state.players.findIndex(p=>p.id===id);return i<0?null:i;};
    return 'COURTSIDE1.'+enc(JSON.stringify({n:curTeam().name,p:state.players.map(p=>[p.name,p.num??null,p.pos]),l:state.lineup.map(ix),c:Object.fromEntries(Object.entries(L.cast).map(([k,v])=>[k,ix(v)])),s:L.sys,b:L.lib,f:L.forms,i:L.ink})); }
  function read(t){ const m=t.replace(/\s/g,'').match(/^COURTSIDE1\.(.+)$/); if(!m) throw new Error('code'); const o=JSON.parse(dec(m[1])); if(!Array.isArray(o.p)) throw new Error('code');
    const stamp=Date.now(),num=v=>Number.isFinite(+v)?+v:0,xy=q=>[num(q&&q[0]),num(q&&q[1])],K=/^(51|62|42)\|[0-5]\|(serve|receive|attack|defend)\|(base|o|m|r|b|l)$/;
    const players=o.p.slice(0,60).filter(Array.isArray).map((p,i)=>({id:'p'+stamp+'_'+i,name:String(p[0]||'Player').slice(0,60),num:p[1]===null||p[1]===''||!Number.isFinite(+p[1])?null:Math.max(0,Math.min(99,Math.trunc(+p[1]))),pos:POSITIONS.includes(p[2])?p[2]:'Outside hitter'})),id=i=>Number.isInteger(i)&&players[i]?players[i].id:null;
    const forms={},ink={},cast={};Object.entries(o.f||{}).forEach(([k,v])=>{if(K.test(k)&&Array.isArray(v)&&v.length===6)forms[k]=v.map(xy);});Object.entries(o.i||{}).forEach(([k,v])=>{if(K.test(k)&&Array.isArray(v))ink[k]=v.filter(Array.isArray).map(s=>s.map(xy));});
    Object.entries(o.c||{}).forEach(([k,v])=>{if(/^([0-5]|L)$/.test(k)&&id(v))cast[k]=id(v);});
    const seen=new Set(),lineup=[0,1,2,3,4,5].map(i=>{const x=id((o.l||[])[i]);if(!x||seen.has(x))return null;seen.add(x);return x;});
    return{name:String(o.n||'Team').slice(0,40),data:{players,lineup,rot:0,learn:{sys:VB.SYS[o.s]?o.s:'51',lib:o.b!==false,forms,ink,cast}}}; }
  const panel=document.createElement('div'); panel.className='panel'; panel.innerHTML=`<h2>Share with players</h2><p class="empty">A team code carries your roster, lineup and formations, so players can study on their own device. It leaves out stats, photos and quiz results. It does include names, so share it only with your team.</p><div class="row"><button class="btn" id="tcCopy" type="button">Copy team code</button></div><label style="margin-top:14px">Got a team code? Paste it here<textarea id="tcText" rows="3" autocomplete="off"></textarea></label><div class="row" style="margin-top:8px"><button class="btn alt" id="tcLoad" type="button">Add this team</button></div><p class="empty" id="tcMsg" role="status"></p>`;
  document.querySelector('.team-panel').after(panel);
  $('#tcCopy').onclick=async()=>{ const c=make(); try{ await navigator.clipboard.writeText(c); $('#tcMsg').textContent='Team code copied. Paste it into a message to your players.'; }catch(e){ $('#tcText').value=c; $('#tcText').select(); $('#tcMsg').textContent='Your code is in the box above. Select all of it and copy it.'; } };
  $('#tcLoad').onclick=()=>{ let r; try{ r=read($('#tcText').value); }catch(e){ $('#tcMsg').textContent='That isn\u2019t a complete team code. Copy the whole thing, starting with COURTSIDE1.'; return; }
    const id='t'+Date.now(); state.teams.list.push({id,name:r.name}); state.teams.store[id]=r.data; switchTeam(id); };
  return{make,read};
})();
SUBTABS.roster[2][1].push('Share with players');
showSub('roster',subMemory().roster||(state.players.length?'Roster':'Add players'));

/* ----- connect the Learn tabs ----- */
{ const _st=showTab; showTab=function(id){ _st(id); document.body.classList.toggle('learn-on',['lessons','rotations','quiz'].includes(id)); if(id==='lessons') LS.render(); if(id==='quiz') QZ.render();
  const n=$('#tabs'),b=n.querySelector('[aria-current=page]'); if(b&&n.scrollWidth>n.clientWidth) n.scrollLeft=b.offsetLeft-(n.clientWidth-b.offsetWidth)/2; }; }
