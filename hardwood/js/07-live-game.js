/* ---------- Live game ----------
   Tap a player and what happened, in either order. Tap the court to mark where a shot came from.
   After a shot, foul or turnover the next question (who assisted, who got the rebound, what kind) shows up as one
   row of buttons. It never blocks: record anything else and it goes away. */
const HS_RULES = {periods:4,mins:8,ot:4,bonus:5,tos:5,out:5};   // high school: 8-minute quarters, two shots from the 5th team foul each quarter
state.gameSet = Object.assign({}, HS_RULES, state.gameSet || {});
const freshGame = () => ({id:'g'+Date.now(),ev:[],start:[],n:0,set:{...state.gameSet},opp:(state.gameInfo||{}).opponent||'',date:(state.gameInfo||{}).date||'',loc:(state.gameInfo||{}).location||'',nums:[],note:'',clock:null,run:0,arrow:null});
state.game = state.game || freshGame();
const LG = (() => {
  const UI = {sel:null,act:null,spot:null,ask:null,sub:false,out:null,inn:null,end:false,panel:null,edit:null};
  const G = () => state.game, live = () => G().ev.length > 0;
  const view = () => { const g = G(); return runGame({...g,start:g.ev.length ? g.start : lineupIds(),clock:g.clock == null ? null : left()}); };
  const left = () => { const g = G(); return g.clock == null ? null : Math.max(0,g.run ? g.clock-(Date.now()-g.run)/1000 : g.clock); };
  const mmss = s => { s = Math.ceil(s); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };
  const us = () => curTeam().name, them = () => G().opp || 'Opponent';
  const reset = () => Object.assign(UI,{sel:null,act:null,spot:null,ask:null});
  const say = t => toast(t);
  let R = null, timer = null;

  function add(e){
    const g = G(); if (!g.ev.length){ g.start = lineupIds(); if (!g.date) g.date = todayStr(); }
    e.i = ++g.n; if (g.clock != null) e.c = Math.round(left()); g.ev.push(e); save(); return e;
  }
  /* one stat for one player */
  function stat(k,id){
    const e = {k,p:id}; if (UI.spot && 'm2x2m3x3'.includes(k)) [e.x,e.y] = UI.spot; const keep = (k === 'ft' || k === 'fx') ? id : null; add(e); reset(); UI.sel = keep;
    if (state.askNext !== false){ if (k === 'm2' || k === 'm3') UI.ask = {t:'ast',by:id}; else if (k === 'x2' || k === 'x3') UI.ask = {t:'reb'}; else if (k === 'to' || k === 'pf') UI.ask = {t:k,e}; }
    if (k === 'pf'){ const n = view().pl[id].stats.pf, o = G().set.out; if (n >= o){ say(`${player(id).name.split(' ')[0]} has ${n} fouls and is out.`); UI.sub = true; UI.out = id; } }
    tick(PTS[k] ? 700 : 560); draw();
  }
  function theirs(k){ const e = add({k}); reset(); if (state.askNext !== false && G().nums.length && k !== 'ot') UI.ask = {t:'who',e}; tick(480); draw(); }
  function swap(){ if (!UI.out || !UI.inn) return; const g = G();
    if (!g.ev.length){ const i = state.lineup.indexOf(UI.out); if (i >= 0) state.lineup[i] = UI.inn; save(); } else add({k:'sub',out:UI.out,in:UI.inn});
    UI.out = UI.inn = null; UI.sel = null; draw(); }
  function pick(id){
    if (UI.ask && UI.ask.t === 'ast' && id !== UI.ask.by) return stat('ast',id);
    if (UI.ask && UI.ask.t === 'reb') return stat('or',id);
    if (UI.act) return stat(UI.act,id);
    UI.ask = null; UI.sel = UI.sel === id ? null : id; draw();
  }
  function act(k){ if (UI.sel) return stat(k,UI.sel); UI.ask = null; UI.act = UI.act === k ? null : k; draw(); }
  function undo(){ const g = G(); if (!g.ev.length) return; const e = g.ev.pop(); if (e.k === 'per'){ g.clock = g.clock == null ? null : 0; g.run = 0; } if (!g.ev.length && !g.scored) g.start = []; reset(); save(); draw(); }
  const nameOf = id => { const p = player(id); return p ? p.name.split(' ')[0] : 'Removed player'; };
  function words(e){
    const S = {m2:'made a 2',x2:'missed a 2',m3:'made a 3',x3:'missed a 3',ft:'made a free throw',fx:'missed a free throw',or:'offensive rebound',dr:'defensive rebound',ast:'assist',stl:'steal',blk:'block',to:'turnover',pf:'foul'};
    if (STATS[e.k]) return `${nameOf(e.p)}: ${S[e.k]}${e.ty ? ', '+e.ty.toLowerCase() : ''}`;
    const who = e.n != null ? `${them()} #${e.n}` : them();
    return {o1:`${who}: free throw`,o2:`${who}: 2 points`,o3:`${who}: 3 points`,of:`${who}: foul`,tm:`${us()}: timeout`,ot:`${them()}: timeout`,sub:e.five ? 'New five on the floor' : `${nameOf(e.in)} in for ${nameOf(e.out)}`,per:'Next period',adj:`Score fixed: ${e.s === 'our' ? us() : them()} ${e.v > 0 ? '+' : ''}${e.v}`}[e.k] || e.k;
  }

  /* ----- drawing ----- */
  const btn = (a,t,c = '',x = '') => `<button type="button" class="btn ${c}" data-lg="${a}" ${x}>${t}</button>`;
  const big = (k,t,c = '') => `<button type="button" class="lga ${c}" data-act="${k}" aria-pressed="${UI.act === k}">${t}</button>`;
  function tile(id){ const p = player(id), s = line((R.pl[id]||{}).stats), f = s.pf, o = G().set.out; return `<button type="button" class="lgp" data-pl="${esc(id)}" aria-pressed="${UI.sel === id || UI.out === id}" style="--pc:${POS_COLOR[p.pos]||'#5d6f66'};--pt:${POS_COLOR[p.pos]==='#facc15'?'#12281f':'#fff'}"><i>${esc(p.num ?? p.name[0])}</i><b>${esc(p.name.split(' ')[0])}</b><span>${s.pts} pts</span><span class="${f >= o ? 'fo' : f >= o-1 ? 'ft' : ''}">${f >= o ? 'Fouled out' : plural(f,'foul')}</span></button>`; }
  function prompt(){
    const a = UI.ask, floor = R.five.filter(player), chips = (l,f) => `<div class="lgq">${l.map(f).join('')}</div>`, chip = (d,t,c = '') => `<button type="button" class="ms-chip ${c}" ${d}>${esc(t)}</button>`;
    if (UI.spot){ const w = HOOP.is3(...UI.spot) ? 3 : 2; return UI.sel ? `<p class="lgsay">${esc(nameOf(UI.sel))}, from ${w === 3 ? 'three' : 'two'}</p><div class="lgq two">${btn('made','Made','go')}${btn('miss','Missed')}${btn('nospot','Cancel','alt')}</div>` : `<p class="lgsay">Who took the shot?</p>${chips(floor,id => chip(`data-pl="${esc(id)}"`,statPlayerLabel(player(id))))}`; }
    if (a && a.t === 'ast') return `<p class="lgsay">Who got the assist?</p><div class="lgq">${floor.filter(id => id !== a.by).map(id => chip(`data-pl="${esc(id)}"`,statPlayerLabel(player(id)))).join('')}${chip('data-lg="skip"','No assist','ghost')}</div>`;
    if (a && a.t === 'reb') return `<p class="lgsay">Who got the rebound?</p><div class="lgq">${floor.map(id => chip(`data-pl="${esc(id)}"`,statPlayerLabel(player(id)))).join('')}${chip('data-lg="skip"','They did','ghost')}</div>`;
    if (a && (a.t === 'to' || a.t === 'pf')) return `<p class="lgsay">What kind of ${a.t === 'to' ? 'turnover' : 'foul'}?</p><div class="lgq">${(a.t === 'to' ? TO_TYPES : FOUL_TYPES).map(t => chip(`data-ty="${esc(t)}"`,t)).join('')}${chip('data-lg="skip"','Skip','ghost')}</div>`;
    if (a && a.t === 'who') return `<p class="lgsay">Which of their players?</p><div class="lgq">${G().nums.map(n => chip(`data-nm="${n}"`,'#'+n)).join('')}${chip('data-lg="skip"','Skip','ghost')}</div>`;
    return `<p class="lgsay">${UI.sel ? `${esc(nameOf(UI.sel))}: what happened?` : UI.act ? `${STATS[UI.act]}: who was it?` : 'Tap a player, then what happened'}</p>`;
  }
  function subs(){
    const on = new Set(R.five), ps = state.players.filter(p => !on.has(p.id)).sort((a,b) => (a.num??999)-(b.num??999)), o = G().set.out, f = id => ((R.pl[id]||{}).stats||{}).pf||0;
    return `<div class="lgsub"><p class="lgsay">${UI.out ? `Who comes in for ${esc(nameOf(UI.out))}?` : UI.inn ? `Who does ${esc(nameOf(UI.inn))} replace?` : 'Tap who comes out, then who goes in'}</p>
      <div class="lgbench">${ps.map(p => `<button type="button" class="ms-chip ${UI.inn === p.id ? 'sel' : ''}" data-in="${esc(p.id)}" ${f(p.id) >= o ? 'disabled' : ''}>${esc(statPlayerLabel(p))}<small>${line((R.pl[p.id]||{}).stats).pts} pts, ${plural(f(p.id),'foul')}</small></button>`).join('') || '<p class="empty">Nobody is on the bench.</p>'}</div>
      ${state.savedLineups.length ? `<div class="lgq"><span class="empty">Or put in a saved five:</span>${state.savedLineups.map(l => `<button type="button" class="ms-chip" data-five="${esc(l.id)}">${esc(l.name)}</button>`).join('')}</div>` : ''}${btn('subdone','Done')}</div>`;
  }
  function draw(){
    const el = $('#lg'); if (!el) return; const g = G(), S = g.set; R = view();
    if (!state.players.length){ el.innerHTML = '<div class="lgempty"><h2>Track a game live</h2><p>Add your players first. Then tap who did what, and the score, fouls and box score keep themselves.</p><button class="btn go" type="button" data-go="roster">Add players</button></div>'; panels(); return; }
    if (R.five.filter(player).length < 5 && !live() && state.players.length >= 5){ el.innerHTML = `<div class="lgempty"><h2>Who\u2019s starting?</h2><p>You have ${lineupIds().length} of 5 starters.</p><div class="row">${btn('auto','Pick them by position','go')}<button class="btn alt" type="button" data-go="lineup">Choose them myself</button></div></div>`; panels(); return; }
    const q = periodName(R.q,S.periods), f = R.foul[R.q], bo = i => R.bonus(i) >= S.bonus-1, c = left(), over = c === 0, last = R.q >= S.periods-1, tie = R.our === R.opp;
    el.innerHTML = `<div class="lgs">
      <div class="lgt us"><h2>${esc(us())}</h2><strong id="ourPts">${R.our}</strong><p><span class="${f[0] >= S.bonus ? 'bn' : ''}">${plural(f[0],'foul')}</span><span>${Math.max(0,S.tos-R.tm[0])} timeouts left</span></p>${bo(1) ? '<em>Next foul, we shoot two</em>' : ''}<div class="lgk">${btn('tm','Timeout','alt')}</div></div>
      <div class="lgm"><b>${q}</b><button type="button" class="lgc" data-lg="clock" aria-label="${c == null ? 'Start the game clock' : g.run ? 'Stop the clock' : 'Start the clock'}"><span id="lgClock">${c == null ? mmss(60*S.mins) : mmss(c)}</span><small>${g.run ? 'Stop' : 'Start'}</small></button>
        ${over || (c == null && live()) || c != null && c < 3 ? '' : ''}${btn('per',last && !tie ? 'Final' : `Start ${periodName(R.q+1,S.periods)}`,over ? 'go' : 'alt')}
        <button type="button" class="lgarrow ${g.arrow || ''}" data-lg="arrow" aria-label="Possession arrow: ${g.arrow ? (g.arrow === 'us' ? us() : them()) : 'not set'}. Tap to change"><svg viewBox="0 0 48 16" aria-hidden="true"><path d="M2 8H40M32 2l9 6-9 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg><small>${g.arrow ? 'Possession' : 'Set the arrow'}</small></button></div>
      <div class="lgt"><h2>${esc(them())}</h2><strong id="oppPts">${R.opp}</strong><p><span class="${f[1] >= S.bonus ? 'bn' : ''}">${plural(f[1],'foul')}</span><span>${Math.max(0,S.tos-R.tm[1])} timeouts left</span></p>${bo(0) ? '<em>Next foul, they shoot two</em>' : ''}<div class="lgk">${[1,2,3].map(n => btn('o'+n,'+'+n,'alt',`aria-label="${esc(them())} plus ${n}"`)).join('')}${btn('of','Foul','alt')}${btn('ot','Timeout','alt')}</div></div></div>
      <div class="lgfloor">${R.five.filter(player).map(tile).join('')}<button type="button" class="lgsubs" data-lg="sub" aria-pressed="${UI.sub}">Subs</button></div>
      <div class="lgmain"><div class="lgcourt">${HOOP.svg(R.shots.map(s => shotMark(s,'opacity=".55"')).join('')+(UI.spot ? `<circle cx="${UI.spot[0]}" cy="${UI.spot[1]}" r="1.700" fill="#d9500a" stroke="#fff" stroke-width=".4"/>` : ''),'Tap where the shot came from',34,'tap')}</div>
        <div class="lgright" aria-live="polite">${UI.sub ? subs() : prompt()+`<div class="lgacts">${big('m2','Made 2','mk')}${big('m3','Made 3','mk')}${big('ft','Free throw','mk')}${big('x2','Missed 2')}${big('x3','Missed 3')}${big('fx','Missed FT')}${big('or','Off. rebound')}${big('dr','Def. rebound')}${big('ast','Assist')}${big('stl','Steal','h')}${big('blk','Block','h')}${big('to','Turnover','h bad')}${big('pf','Foul','h bad')}</div>`}</div></div>
      <div class="lgtools">${btn('undo',g.ev.length ? 'Undo '+esc(words(g.ev[g.ev.length-1]).replace(': ',', ')) : 'Nothing to undo','alt lgundo',g.ev.length ? '' : 'disabled')}${[['box','Box score'],['log','Play log'],['scout','Scout'],['setup','Setup']].map(([k,t]) => btn('p-'+k,t,'alt',`aria-expanded="${UI.panel === k}"`)).join('')}${btn('end','End game','alt',live() ? '' : 'disabled')}</div>
      ${UI.end ? `<div class="lgend" role="alertdialog" aria-label="End the game"><b>${tie ? `It\u2019s tied at ${R.our}.` : `Final: ${esc(us())} ${R.our}, ${esc(them())} ${R.opp}?`}</b><div class="row">${tie ? btn('ot-go','Play overtime','go') : ''}${btn('save',tie ? 'Save as a tie' : 'Save the game',tie ? 'alt' : 'go')}${btn('noend','Keep playing','alt')}${btn('toss','Throw this game away','del')}</div></div>` : ''}`;
    panels(); ticker();
  }
  function ticker(){ clearInterval(timer); if (!G().run) return; timer = setInterval(() => { const n = $('#lgClock'), c = left(); if (n) n.textContent = mmss(c); if (c <= 0){ G().clock = 0; G().run = 0; clearInterval(timer); save(); tick(300); draw(); } },250); }

  /* ----- panels under the game ----- */
  function panels(){
    ['box','log','scout','setup'].forEach(k => { const e = $('#'+k+'Panel'); if (e) e.hidden = UI.panel !== k; }); const g = G(), S = g.set;
    if (UI.panel === 'box'){ const L = Object.entries(R.pl).filter(([id]) => player(id)).map(([id,r]) => ({...player(id),stats:r.stats})).sort((a,b) => R.five.includes(b.id)-R.five.includes(a.id) || line(b.stats).pts-line(a.stats).pts), tt = tally(Object.values(R.pl).flatMap(r => r.to));
      $('#boxPanel').innerHTML = `<h2>Box score</h2>${live() ? periodTable(R.per,us(),them(),S.periods)+boxTable(L)+(tt.length ? `<p><b>Turnovers:</b> ${tt.map(([t,n]) => `${esc(t.toLowerCase())} ${n}`).join(', ')}</p>` : '')+unitsHTML(R.units)+'<h3>Shot chart</h3>'+shotChartHTML(R.shots) : '<p class="empty">Stats show up here as you record them.</p>'}`; }
    if (UI.panel === 'log'){ const rows = g.ev.map((e,i) => [e,R.rows[i]]).reverse();
      $('#logPanel').innerHTML = `<h2>Play log</h2><p class="empty">Tap a play to fix it. The score and stats update to match.</p>${rows.length ? `<ol class="lglog">${rows.map(([e,r]) => `<li><button type="button" data-ed="${e.i}" aria-expanded="${UI.edit === e.i}"><span>${periodName(r[2],S.periods)}${e.c != null ? ' '+mmss(e.c) : ''}</span><b>${esc(words(e))}</b><i>${r[0]}\u2013${r[1]}</i></button>${UI.edit === e.i ? editor(e) : ''}</li>`).join('')}</ol>` : '<p class="empty">Nothing yet.</p>'}<div class="row lgfix"><span>Score off?</span>${btn('fix-our-1',`${esc(us())} +1`,'alt')}${btn('fix-our--1',`${esc(us())} \u22121`,'alt')}${btn('fix-opp-1',`${esc(them())} +1`,'alt')}${btn('fix-opp--1',`${esc(them())} \u22121`,'alt')}</div>`; }
    if (UI.panel === 'scout'){ $('#scoutPanel').innerHTML = `<h2>Scout ${esc(them())}</h2><p class="empty">Add their jersey numbers. When they score or foul, you\u2019ll be asked who it was.</p><div class="row"><label>Jersey number<input id="scNum" type="number" min="0" max="99" inputmode="numeric" style="width:120px"></label>${btn('addnum','Add number')}</div>${g.nums.length ? `<table class="ptable"><tr><th>Number</th><th>Points</th><th>Threes</th><th>Fouls</th><th></th></tr>${g.nums.map(n => { const s = R.scout[n] || {pts:0,m3:0,pf:0}; return `<tr><td>#${n}</td><td>${s.pts}</td><td>${s.m3}</td><td>${s.pf}</td><td>${btn('rm-'+n,'Remove','alt sm',`aria-label="Remove number ${n}"`)}</td></tr>`; }).join('')}</table>` : ''}<label>Notes on this opponent<textarea id="scNote" rows="3" placeholder="They press after makes. #12 only goes right.">${esc(g.note||'')}</textarea></label>`; }
    if (UI.panel === 'setup'){ const n = (k,l,a,b) => `<label>${l}<input type="number" data-set="${k}" value="${S[k]}" min="${a}" max="${b}" inputmode="numeric"></label>`, ck = (k,l) => `<label class="ms-check"><input type="checkbox" data-opt="${k}" ${state[k] !== false ? 'checked' : ''}> ${l}</label>`;
      $('#setupPanel').innerHTML = `<h2>Game setup</h2><div class="game-setup-grid"><label>Opponent<input id="suOpp" value="${esc(g.opp)}" placeholder="Opponent name"></label><label>Date<input id="suDate" type="date" value="${esc(g.date||'')}"></label><label>Format<select data-set="periods"><option value="4" ${S.periods === 4 ? 'selected' : ''}>4 quarters</option><option value="2" ${S.periods === 2 ? 'selected' : ''}>2 halves</option></select></label>${n('mins','Minutes in each',1,30)}${n('ot','Overtime minutes',1,10)}${n('bonus','Team fouls until two shots',1,15)}${n('tos','Timeouts a game',0,12)}${n('out','Fouls until a player is out',3,8)}</div>
        <div class="row">${btn('hs','Use high school settings','alt')}</div><p class="empty">High school settings: four 8-minute quarters, 4-minute overtimes, two free throws from the fifth team foul in each quarter, and out on five fouls. Illinois varsity games also use a 35-second shot clock this season.</p>
        ${ck('askNext','Ask the follow-up question after shots, fouls and turnovers')}${ck('feedback','Soft click and vibration when you record something')}`; }
  }
  const editor = e => `<div class="lged">${STATS[e.k] ? `<label>What happened<select data-edk>${RAW.map(k => `<option value="${k}" ${k === e.k ? 'selected' : ''}>${STATS[k]}</option>`).join('')}</select></label><label>Player<select data-edp>${state.players.map(p => `<option value="${esc(p.id)}" ${p.id === e.p ? 'selected' : ''}>${esc(pName(p))}</option>`).join('')}</select></label>` : ''}${btn('del','Delete this play','del')}</div>`;
  function unitsHTML(U){ const l = Object.entries(U).filter(([,v]) => v[0]+v[1] > 0).map(([k,v]) => [k.split('|'),v]).filter(([ids]) => ids.every(player)).sort((a,b) => (b[1][0]-b[1][1])-(a[1][0]-a[1][1])); return l.length > 1 ? `<h3>Fives on the floor</h3><div class="totals-scroll"><table><tr><th>Five</th><th>For</th><th>Against</th><th>+/\u2212</th></tr>${l.slice(0,6).map(([ids,v]) => `<tr><td>${ids.map(id => esc(nameOf(id))).join(', ')}</td><td>${v[0]}</td><td>${v[1]}</td><td class="b">${v[0]-v[1] > 0 ? '+' : ''}${v[0]-v[1]}</td></tr>`).join('')}</table></div>` : ''; }

  /* ----- saving ----- */
  function record(){ const g = G(); R = view(); return {id:'m'+Date.now(),date:g.date || todayStr(),opponent:g.opp || 'Opponent',loc:g.loc||'',our:R.our,opp:R.opp,winner:R.our > R.opp ? 'us' : R.our < R.opp ? 'opp' : 'draw',periods:R.per,np:g.set.periods,
    playerSummary:Object.entries(R.pl).filter(([id]) => player(id)).map(([id,r]) => { const p = player(id); return {id,name:p.name,num:p.num,pos:p.pos,stats:r.stats,to:r.to,pf:r.pf,shots:r.shots}; }),units:R.units,scout:R.scout,note:g.note||'',starters:g.start}; }
  function finish(){ const m = record(); state.seasonMatches.push(m); linkScheduleResult(m); state.gameInfo = {}; state.game = freshGame(); Object.assign(UI,{end:false,panel:null,sub:false}); reset(); save(); draw(); renderGameDay(); renderHome(); showMatchSummary(m); }
  function nextPeriod(){ const g = G(), n = R.q+1; add({k:'per'}); if (g.clock != null){ g.clock = 60*(n < g.set.periods ? g.set.mins : g.set.ot); g.run = 0; } if (g.arrow) g.arrow = g.arrow === 'us' ? 'opp' : 'us'; UI.end = false; reset(); save(); draw(); }

  document.querySelector('#stats').addEventListener('click',e => {
    const g = G(), h = s => e.target.closest(s); let b;
    if (b = h('.hc.tap')){ const u = new DOMPoint(e.clientX,e.clientY).matrixTransform(b.getScreenCTM().inverse()); if (u.x < 0 || u.x > 50 || u.y < 0 || u.y > 34) return; const was = UI.act; UI.spot = [+u.x.toFixed(1),+u.y.toFixed(1)]; UI.ask = null; UI.act = null; UI.sub = false; if (UI.sel && was && 'm2x2m3x3'.includes(was)) return stat(was,UI.sel); return draw(); }
    if (b = h('[data-pl]')){ const id = b.dataset.pl; if (UI.sub){ UI.out = UI.out === id ? null : id; return UI.inn ? swap() : draw(); } return pick(id); }
    if (b = h('[data-in]')){ UI.inn = UI.inn === b.dataset.in ? null : b.dataset.in; return UI.out ? swap() : draw(); }
    if (b = h('[data-five]')){ const l = state.savedLineups.find(x => x.id === b.dataset.five); if (!l || l.lineup.some(id => !player(id))) return say('Someone in that lineup isn\u2019t on the roster any more.'); if (g.ev.length) add({k:'sub',five:[...l.lineup]}); else state.lineup = [...l.lineup]; save(); return draw(); }
    if (b = h('[data-act]')) return act(b.dataset.act);
    if (b = h('[data-ty]')){ if (UI.ask){ UI.ask.e.ty = b.dataset.ty; UI.ask = null; save(); draw(); } return; }
    if (b = h('[data-nm]')){ if (UI.ask){ UI.ask.e.n = +b.dataset.nm; UI.ask = null; save(); draw(); } return; }
    if (b = h('[data-ed]')){ UI.edit = UI.edit === +b.dataset.ed ? null : +b.dataset.ed; return panels(); }
    if (!(b = h('[data-lg]')) || b.disabled) return; const a = b.dataset.lg;
    if (a === 'made' || a === 'miss') return stat((a === 'made' ? 'm' : 'x')+(HOOP.is3(...UI.spot) ? 3 : 2),UI.sel);
    if (a === 'nospot' || a === 'skip'){ UI.spot = null; UI.ask = null; return draw(); }
    if (/^o[123ft]$/.test(a)) return theirs(a); if (a === 'tm'){ add({k:'tm'}); reset(); if (g.run){ g.clock = left(); g.run = 0; } return draw(); }
    if (a === 'undo') return undo(); if (a === 'auto'){ autoFive(); save(); return draw(); }
    if (a === 'sub' || a === 'subdone'){ UI.sub = a === 'sub' ? !UI.sub : false; UI.out = UI.inn = null; reset(); return draw(); }
    if (a === 'arrow'){ g.arrow = g.arrow === 'us' ? 'opp' : 'us'; save(); return draw(); }
    if (a === 'clock'){ if (g.clock == null) g.clock = 60*(R.q < g.set.periods ? g.set.mins : g.set.ot); if (g.run){ g.clock = left(); g.run = 0; } else if (g.clock > 0) g.run = Date.now(); save(); return draw(); }
    if (a === 'per'){ if (R.q >= g.set.periods-1 && R.our !== R.opp){ UI.end = true; draw(); $('.lgend').scrollIntoView({block:'nearest'}); return; } if (!g.ev.length) g.start = lineupIds(); return nextPeriod(); }
    if (a === 'ot-go') return nextPeriod(); if (a === 'end'){ UI.end = !UI.end; draw(); const x = $('.lgend'); if (x) x.scrollIntoView({block:'nearest'}); return; }
    if (a === 'noend'){ UI.end = false; return draw(); } if (a === 'save') return finish();
    if (a === 'toss'){ if (b.dataset.sure){ state.game = freshGame(); UI.end = false; reset(); save(); draw(); } else { b.dataset.sure = 1; b.textContent = 'Tap again to throw it away'; } return; }
    if (a.startsWith('p-')){ const k = a.slice(2); UI.panel = UI.panel === k ? null : k; draw(); if (UI.panel) $('#'+k+'Panel').scrollIntoView({behavior:'smooth',block:'nearest'}); return; }
    if (a.startsWith('fix-')){ const m = /^fix-(our|opp)-(-?1)$/.exec(a); if (+m[2] < 0 && R[m[1]] < 1) return; add({k:'adj',s:m[1],v:+m[2]}); return draw(); }
    if (a === 'del'){ g.ev = g.ev.filter(x => x.i !== UI.edit); UI.edit = null; reset(); save(); return draw(); }
    if (a === 'addnum'){ const v = $('#scNum').value; if (v === '') return; const n = Math.max(0,Math.min(99,Math.floor(+v)||0)); if (!g.nums.includes(n)) g.nums = [...g.nums,n].sort((x,y) => x-y); save(); panels(); $('#scNum').focus(); return; }
    if (a.startsWith('rm-')){ g.nums = g.nums.filter(n => n !== +a.slice(3)); save(); return panels(); }
    if (a === 'hs'){ Object.assign(g.set,HS_RULES); state.gameSet = {...g.set}; save(); return draw(); }
  });
  $('#stats').addEventListener('change',e => { const t = e.target, g = G();
    if (t.dataset.set){ const k = t.dataset.set, v = Math.max(+t.min||1,Math.min(+t.max||99,Math.round(+t.value)||g.set[k])); g.set[k] = v; if (k === 'mins' && g.clock != null && !g.run) g.clock = 60*v; state.gameSet = {...g.set}; save(); draw(); }
    else if (t.dataset.opt){ state[t.dataset.opt] = t.checked; save(); }
    else if (t.id === 'suOpp' || t.id === 'suDate'){ g[t.id === 'suOpp' ? 'opp' : 'date'] = t.value.trim(); save(); draw(); }
    else if (t.id === 'scNote'){ g.note = t.value.trim(); save(); }
    else if ('edk' in t.dataset || 'edp' in t.dataset){ const x = g.ev.find(q => q.i === UI.edit); if (!x) return; if ('edk' in t.dataset){ x.k = t.value; delete x.ty; if (!'m2x2m3x3'.includes(x.k)){ delete x.x; delete x.y; } } else x.p = t.value; save(); draw(); }
  });
  $('#stats').addEventListener('keydown',e => { if (e.key === 'Enter' && e.target.id === 'scNum'){ e.preventDefault(); $('[data-lg=addnum]').click(); } });
  dragify($('#lg'),'[data-pl],[data-in]',(a,b) => UI.sub && !!a.dataset.pl !== !!b.dataset.pl,(a,b) => { UI.out = a.dataset.pl || b.dataset.pl; UI.inn = a.dataset.in || b.dataset.in; swap(); });
  return {draw,live,view,unitsHTML,record,add,get ui(){ return UI; },score(){ const v = view(); return [v.our,v.opp,periodName(v.q,G().set.periods)]; },discard(){ state.game = freshGame(); save(); }};
})();
function renderStats(){ if (!$('#stats').hidden) LG.draw(); }

/* a soft click when something is recorded */
let _ac = null;
function tick(freq){
  if (state.feedback === false) return;
  try { _ac = _ac || new (window.AudioContext || window.webkitAudioContext)(); const o = _ac.createOscillator(), g = _ac.createGain(); o.frequency.value = freq || 640; g.gain.value = .05; o.connect(g); g.connect(_ac.destination); o.start(); o.stop(_ac.currentTime + .06); } catch(e){}
  try { if (navigator.userActivation && navigator.userActivation.hasBeenActive && navigator.vibrate) navigator.vibrate(12); } catch(e){}
}
