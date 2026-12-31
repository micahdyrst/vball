/* ---------- The frame around every page ----------
   One heading per page with its main action, and a five-tab bar on phones. */
const SHELL=(()=>{
  const PL=()=>document.body.classList.contains('as-player'),main=$('main');
  const ph=document.createElement('header');ph.id='ph';main.prepend(ph);
  const btn=(t,to,go)=>`<button type="button" class="btn ${go?'go':'alt'}" data-sh="${to}">${t}</button>`;
  const P={
    home:()=>{const m=state.seasonMatches,w=m.filter(x=>x.winner==='us').length,l=m.filter(x=>x.winner==='opp').length,n=state.players.length;return[curTeam().name,m.length?`${w} win${w===1?'':'s'}, ${l} loss${l===1?'':'es'} this season`:n?`${n} player${n===1?'':'s'}, no games yet`:'',''];},
    roster:()=>['Roster',state.players.length?`${state.players.length} players`:'',''],
    drills:()=>['Drills','',btn('Add a drill','click:toggleDrillForm')],
    practice:()=>['Practice planner','',''],
    pmatch:()=>['Scrimmage','Two teams from your own roster. It doesn\u2019t count toward season stats.',''],
    board:()=>['Whiteboard','',''],
    lineup:()=>['Lineup','',btn('Back to game day','tab:gameday')],
    lessons:()=>['Lessons','Watch a skill or a play, then check what you learned.',''],
    rotations:()=>['Sets','Tap a spot to move the ball and see where everyone goes.',''],
    quiz:()=>['Quiz','Anything you miss comes back until you get it.',''],
    gameday:()=>{const g=state.gameInfo||{};return[g.opponent?'vs '+g.opponent:'Game day',[g.date&&niceDate(g.date),g.location].filter(Boolean).join(', '),btn('Start live game','click:goStats',1)];},
    analytics:()=>['Season','',''],
    mystats:()=>['My stats','',''],
    account:()=>['Account','','']};
  let cur='home';
  function head(id=cur){cur=id;const f=P[id];if(!f){ph.hidden=true;return;}const[t,s,a]=f();ph.hidden=false;ph.innerHTML=`<div><h1>${esc(t)}</h1>${s?`<p>${esc(s)}</p>`:''}</div>${a?`<div class="row">${a}</div>`:''}`;}
  ph.addEventListener('click',e=>{const b=e.target.closest('[data-sh]');if(!b)return;const[k,v]=b.dataset.sh.split(':');if(k==='tab')showTab(v);else $('#'+v).click();});
  /* phone tabs */
  const bar=document.createElement('nav');bar.id='tabbar';bar.setAttribute('aria-label','Main tabs');document.body.append(bar);
  const tabs=()=>PL()?[['today','Today'],['lessons','Lessons'],['quiz','Quiz'],['mystats','Stats']]:[['home','Home'],['roster','Roster'],['lessons','Learn'],['stats','Game']];
  function paint(){const t=tabs(),open=document.body.classList.contains('menu'),on=t.some(x=>x[0]===cur);bar.innerHTML=t.map(([i,n])=>`<button type="button" data-t="${i}" class="${PL()?'pl-only':''}" aria-current="${!open&&i===cur?'page':'false'}">${n}</button>`).join('')+`<button type="button" data-t="more" class="${PL()?'pl-only':''}" aria-expanded="${open}" aria-current="${open||!on?'page':'false'}">${open?'Close':'More'}</button>`;}
  const menu=v=>{document.body.classList.toggle('menu',v);paint();};
  bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.t==='more')menu(!document.body.classList.contains('menu'));else{menu(false);showTab(b.dataset.t);scrollTo(0,0);}});
  $('aside').addEventListener('click',e=>{if(e.target.closest('nav button,.search-btn,.guide-btn'))menu(false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('menu'))menu(false);});
  /* the first section under the tabs needs no rule above it */
  {const _b=showSub;showSub=function(sec){_b.apply(this,arguments);const r=document.getElementById(sec);if(!r)return;if(sec==='roster')r.classList.toggle('on-list',(r.querySelector('.subtabs [aria-selected=true]')||{dataset:{}}).dataset.sub==='Roster');let f=1;[...r.children].forEach(x=>{if(x.matches('.panel')&&x.id!=='playerProfile'){const v=!x.classList.contains('st-off')&&!x.hidden;x.classList.toggle('p1',!!(v&&f));if(v)f=0;}});};Object.keys(SUBTABS).forEach(s=>showSub(s,subMemory()[s]));}
  {const _s=showTab;showTab=function(id){if(id==='roster'&&cur!=='roster'&&state.players.length&&subMemory().roster==='Add players')showSub('roster','Roster');_s(id);const v=[...main.children].find(x=>x.tagName==='SECTION'&&!x.hidden);cur=v?v.id:id;if(cur==='drills')renderRecs();head();paint();};}
  {const _h=renderHome;renderHome=function(){_h.apply(this,arguments);if(cur==='home')head();};}
  $('#saveGameInfo').addEventListener('click',()=>head());
  return{head,paint};
})();
