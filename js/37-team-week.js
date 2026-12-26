/* ---------- The coach's week ----------
   Home > This week: who did the workout, who is keeping up with lessons, and what the team keeps getting wrong. */
const WEEK=(()=>{
  const back=n=>{const x=new Date(PH.day()+'T12:00:00');x.setDate(x.getDate()-n);return`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`;},DAYS=[0,1,2,3,4,5,6];
  const tag=p=>(p.num!=null?'#'+p.num+' ':'')+p.name;let all=false;
  /* the words for any question a player can miss: [question, where it is taught] */
  function ask(id){
    if(id.startsWith('call-')){const t=CALL.label(id);return t&&[t,{out:'v-outside',opp:'v-right',mid:'v-middle'}[id.split('-')[1]]||'v-depth'];}
    let m=/^(v-.+)-(\d+)$/.exec(id);if(m){const v=VIDEOS.find(x=>x.id===m[1]);return v&&v.q[m[2]]?[v.q[m[2]][0],v.id]:null;}
    m=/^sp-(\w+)-(\w+)-(\d)-(\w+)-(\w+)$/.exec(id);if(m){const[,sys,r,k,ph,o]=m;if(!VB.SYS[sys])return null;const nm=r==='L'?'libero':(VB.ROLE[VB.SYS[sys].r[r]]||'player').toLowerCase();return[`Find your spot: the ${nm}, setter in ${VB.setZ(+k)}, ${ph==='receive'?'on serve receive':o==='base'?'in base defense':o==='l'?'when their left side hits':'when their right side hits'}`,ph==='receive'?'v-recvrot':o==='base'?'v-base':o==='l'?'v-outside':'v-right'];}
    const q=BANK.find(x=>x.id===id);if(q)return[q.q,q.l];const g=ask.made=ask.made||Object.fromEntries(QZ.pool('mix').filter(x=>x.tp!=='spot').map(x=>[x.id,x]));return g[id]?[g[id].q,g[id].l]:null;}
  function data(){
    const L=VB.store(),total=LESSONS.length+VIDEOS.length,ids=new Set([...LESSONS,...VIDEOS].map(x=>x.id));
    const rows=state.players.map(p=>{const d=DAYS.map(i=>PH.peek(p.id,back(i))),q=L.quiz[p.id]||{};return{p,on:WK.has(state,p.id),wk:d.filter(r=>r.done.includes('workout')).length,skip:d.filter(r=>r.done.includes('wkskip')).length,act:d.filter(r=>r.done.some(x=>x!=='wkskip')||(r.wk||[]).length||r.q>0).length,done:Object.keys(L.done[p.id]||{}).filter(x=>ids.has(x)).length,ans:Object.values(q).reduce((n,r)=>n+(r[1]||0),0)};});
    const miss={};state.players.forEach(p=>Object.entries(L.quiz[p.id]||{}).forEach(([id,r])=>{const w=(r[1]||0)-(r[0]||0);if(w>0){const m=miss[id]=miss[id]||{id,now:0,wrong:0};m.wrong+=w;if(!r[2])m.now++;}}));
    const top=Object.values(miss).filter(m=>m.now).sort((a,b)=>b.now-a.now||b.wrong-a.wrong).map(m=>({...m,t:ask(m.id)})).filter(m=>m.t).slice(0,5);
    return{rows:rows.sort((a,b)=>a.wk-b.wk||a.act-b.act||a.done-b.done),top,total,any:rows.some(r=>r.act||r.done||r.ans)};}
  const nameOf=id=>{const x=LESSONS.find(l=>l.id===id)||VIDEOS.find(v=>v.id===id);return x?x.n:'';};
  function render(){
    let h=$('#weekPanel');if(!h){h=document.createElement('div');h.id='weekPanel';h.className='panel';document.querySelector('#home .home-hero').after(h);}
    if(!state.players.length){h.hidden=true;return;}h.hidden=false;const D=data(),quiet=D.rows.filter(r=>!r.act),on=D.rows.filter(r=>r.on),w=on.reduce((n,r)=>n+r.wk,0);
    if(!D.any){h.innerHTML=`<h2>This week</h2><p>Nothing yet. Once players sign in and use their to-do lists, you\u2019ll see who did the workout, who\u2019s behind on lessons, and which questions the team misses.</p><button type="button" class="btn alt" data-wkgo="accounts">Set up player accounts</button>`;return;}
    const show=all?D.rows:D.rows.slice(0,8);
    h.innerHTML=`<h2>This week</h2><p class="empty">The last 7 days, fewest workouts first.</p><p>${on.length?`Players did <b>${w}</b> workout${w===1?'':'s'}, about ${(w/on.length).toFixed(1)} each. `:''}${quiet.length?`<b>Check in with:</b> ${quiet.slice(0,6).map(r=>esc(r.p.name.split(' ')[0])).join(', ')}${quiet.length>6?`, and ${quiet.length-6} more`:''}. Nothing from them this week.`:'Everyone was active.'}</p>
      <div class="totals-scroll"><table class="qtab"><tr><th>Player</th><th>Workouts</th><th>Active days</th><th>Lessons and videos</th></tr>${show.map(r=>`<tr><td>${esc(tag(r.p))}</td><td>${r.on?`${r.wk} of 7${r.skip?`<br><small>${r.skip} skipped, sick or hurt</small>`:''}`:'Off'}</td><td>${r.act} of 7</td><td>${r.done} of ${D.total}</td></tr>`).join('')}</table></div>${D.rows.length>8?`<button type="button" class="btn alt" data-wkgo="all">${all?'Show fewer':`Show all ${D.rows.length} players`}</button>`:''}
      ${D.top.length?`<h3>Go over at practice</h3><p class="empty">Questions the most players still have wrong.</p><ol class="wkmiss">${D.top.map(m=>`<li><b>${m.t[0]}</b><span>${m.now} player${m.now===1?'':'s'}${nameOf(m.t[1])?`. Taught in: ${nameOf(m.t[1])}`:''}</span>${nameOf(m.t[1])?`<button type="button" class="linkish" data-wkgo="open:${m.t[1]}">Open it</button>`:''}</li>`).join('')}</ol>`:''}
      <div class="row"><button type="button" class="btn alt" data-wkgo="copy">Copy this summary</button></div><p class="empty" id="wkMsg" role="status"></p>`;}
  const plain=s=>s.replace(/<[^>]+>/g,'');
  function text(){const D=data();return[`${curTeam().name}, last 7 days`,'',...D.rows.map(r=>`${tag(r.p)}: ${r.on?r.wk+' of 7 workouts':'workout off'}, active ${r.act} of 7 days, ${r.done} of ${D.total} lessons and videos`),...(D.top.length?['','Go over at practice:',...D.top.map(m=>`- ${plain(m.t[0])} (${m.now} still have it wrong)`)]:[])].join('\n');}
  document.addEventListener('click',async e=>{const b=e.target.closest('[data-wkgo]');if(!b)return;const a=b.dataset.wkgo;
    if(a==='all'){all=!all;render();}else if(a==='accounts'){showTab('roster');showSub('roster','Player accounts');}else if(a.startsWith('open:'))LS.open(a.slice(5));
    else if(a==='copy'){const t=text();try{await navigator.clipboard.writeText(t);$('#wkMsg').textContent='Copied. It has players\u2019 names in it, so share it with your coaches only.';}catch(x){$('#wkMsg').textContent='This browser wouldn\u2019t copy it. Take a screenshot instead.';}}});
  if(!document.body.classList.contains('as-player')){const _h=renderHome;renderHome=function(){_h.apply(this,arguments);render();};if(typeof AC!=='undefined'){const _s=showTab;showTab=function(id){_s(id);if(id==='home'&&AC.on&&AC.me)AC.refresh().then(render);};}render();}
  return{data,render,text,ask};
})();
