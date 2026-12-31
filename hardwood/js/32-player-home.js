/* ---------- The player's own home screen: a daily to-do list and their own stats ----------
   PH.pack(S, id) collects everything about ONE player. It is what gets sent to that player's account, so anything
   added here is something the player can see. Keep other players' numbers out of it. */
state.focus = state.focus || {};
const PH = (() => {
  const AREAS={shoot:{n:'Shooting',rate:['Shooting']},finish:{n:'Finishing',rate:['Finishing']},handle:{n:'Ball handling',rate:['Ball handling']},pass:{n:'Passing',rate:['Passing']},reb:{n:'Rebounding',rate:['Rebounding']},def:{n:'Defense',rate:['Defense','Team play']}};
  const ORDER_BY_POS={'Point guard':['handle','pass','shoot'],'Shooting guard':['shoot','handle','def'],'Small forward':['shoot','finish','def'],'Power forward':['reb','finish','def'],'Center':['finish','reb','def']};
  /* one fix for each turnover and foul a coach can record */
  const TIP={'Bad pass':'Fake a pass to make a pass, and step toward your target.','Lost ball':'Stay low and keep your body between the ball and the defender.','Travel':'Land on two feet, and know which foot is your pivot before you move.','Double dribble':'Don\u2019t pick up your dribble until you know where you\u2019re passing.','Out of bounds':'Catch with two hands and look at your feet near the lines.','3 seconds':'Step out of the lane when the ball changes sides.','Shot clock':'Look up at the clock when the ball swings.','10 seconds':'Get it in and go. Don\u2019t wait for the trap.','Offensive foul':'Stop on two feet when a defender is set in front of you.',
    'Shooting':'Jump straight up with your arms up. Don\u2019t swing down.','Reach':'Move your feet first, and show your hands.','Push':'Use your legs and hips to hold your spot, not your arms.','Block':'Get to the spot early. If you\u2019re late, slide and contest.','Loose ball':'Get inside position before the ball comes off.','Technical':'Take a breath and move to the next play.'};
  /* things a player can do alone: [name, minutes, how, goal] */
  const TASKS={
    shoot:[['Form shots',8,'Start 3 feet from the rim and shoot with one hand. Hold your follow-through until the ball lands. Make 5, step back, repeat to the free throw line.','25 makes with no rim on at least 5'],['Free throw routine',8,'Shoot two at a time with the same routine: breathe, dribbles, eyes on the rim, shoot. Walk away between pairs.','14 of 20'],['Five-spot shooting',12,'Pick five spots inside your range. Make 4 at each before you move. Write down how many shots it took.','20 makes in 40 shots or fewer'],['Shoot lying down',5,'No hoop? Lie on your back and shoot the ball straight up. It should come back to your hand without moving sideways.','30 shots with a straight spin']],
    finish:[['Mikan drill',6,'Alternate layups on each side of the rim without letting the ball hit the floor. Keep it above your shoulders.','20 makes in a minute and a half'],['Weak-hand layups',8,'Start at the wing on your weaker side. Drive, take off from the inside foot, and use the top corner of the square.','15 makes'],['Two-foot finishes',8,'Drive, stop on two feet in the lane, fake once, and finish strong.','15 makes, landing balanced'],['Layup footwork, no ball',5,'Walk it, then jog it: right, left, jump from the right side. Left, right, jump from the left side.','15 each side without thinking']],
    handle:[['Pound series',8,'30 seconds each: right hand, left hand, crossover, between the legs, behind the back. Stay low and look at a spot on the wall.','Twice through with 5 mistakes or fewer'],['Two moves, one change of speed',8,'Dribble slowly at a cone or a shoe, make a move, and explode for three dribbles. Do 10 each side.','20 moves with your eyes up'],['Weak hand only',6,'Do everything with your weaker hand: pound, zigzag, and walk while you dribble.','6 minutes without switching'],['Two balls',6,'Pound two balls together, then alternate. One ball? Do figure eights around your legs.','30 seconds of each without losing one']],
    pass:[['Wall passes',6,'Stand 12 feet from a wall. Make chest passes to a taped spot, then bounce passes, then overhead.','30 of each, 25 on target'],['One-hand push passes',6,'Passing off the dribble: two dribbles, then push it with one hand to a spot on the wall. Both hands.','15 each hand'],['Pivot and pass',6,'Catch your own toss, land on two feet, pivot away from an imaginary defender, and pass to the wall.','20 without lifting your pivot foot'],['Fake, then pass',5,'Fake high and pass low, then fake low and pass high.','20 with a good fake']],
    reb:[['Toss and rip',6,'Toss the ball high, jump and take it at the top with two hands. Land wide and chin it.','20 with two hands'],['Box out the wall',5,'Face a wall, step, turn and sit back against it, low and wide. Hold for 5 seconds.','12, turning both ways'],['Quick second jump',5,'Jump and touch a high spot on a wall twice in a row, landing softly each time.','3 sets of 6'],['Outlet turns',6,'Rebound your own toss, turn away from the middle, and throw a strong pass to a wall.','10 each side']],
    def:[['Slides',6,'Mark two spots 12 feet apart. Slide between them for 30 seconds, rest for 30. Don\u2019t let your feet touch.','6 rounds without standing up'],['Closeouts',6,'Sprint toward a chair, then chop your feet and stop an arm\u2019s length away with one hand high.','15 without leaning forward'],['Drop steps',6,'Slide three steps, open your hips and slide the other way.','10 each way'],['Watch and point',5,'Watch 10 possessions of any game. Pick one defender off the ball, and say how many passes away they are.','10 possessions']]};
  const day=()=>todayStr(),shift=(d,n)=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`;};
  const hash=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7),num=v=>Number.isFinite(+v)?+v:0;

  function pack(S,id){
    const p=(S.players||[]).find(x=>x.id===id);if(!p)return null;
    const matches=(S.seasonMatches||[]).map(m=>{const s=(m.playerSummary||[]).find(x=>x.id===id);return s&&{id:m.id,date:m.date||'',opp:m.opponent||'Opponent',us:m.our,them:m.opp,stats:s.stats||{},to:s.to||[],pf:s.pf||[],shots:s.shots||[]};}).filter(Boolean).sort((a,b)=>a.date.localeCompare(b.date));
    let n=0,here=0;(S.practicePlans||[]).forEach(q=>{if(q.att){n++;if(!q.att.absent.includes(id))here++;}});
    const out={v:1,wk:WK.has(S,id),p:{id,name:p.name,num:p.num??null,pos:p.pos,photo:p.photo||''},matches,att:[here,n],focus:(S.focus||{})[id]||'',learn:{quiz:((S.learn||{}).quiz||{})[id]||{},done:((S.learn||{}).done||{})[id]||{}}};
    if(S.shareRatings){out.skills={};Object.entries(AREAS).forEach(([k,a])=>{const v=[];DRILLS.forEach(d=>{const r=(S.ratings||{})[d[0]];if(a.rate.includes(d[1])&&r&&r[id])v.push(r[id]);});if(v.length)out.skills[k]=[v.reduce((x,y)=>x+y,0)/v.length,v.length];});}
    return out;
  }
  /* what every player on the team may see: names, positions, lineup, formations and upcoming dates. No stats. */
  function shared(S){const t=day(),L=S.learn||{};return{players:(S.players||[]).map(p=>({id:p.id,name:p.name,num:p.num??null,pos:p.pos})),lineup:S.lineup||[],learn:{forms:L.forms||{},ink:L.ink||{},cast:L.cast||{}},
    games:(S.schedule||[]).filter(g=>g.date&&g.date>=t&&!g.result).map(g=>({date:g.date,opp:g.opponent||'',loc:g.location||''})),practices:(S.practicePlans||[]).filter(p=>p.date&&p.date>=t).map(p=>({date:p.date,focus:p.focus||''}))};}

  const totals=k=>line(sumStats(k.matches.map(m=>m.stats)));
  /* how much each skill needs work, from the last five games and from coach ratings if they\u2019re shared. Bigger is more. */
  function needs(k){
    const last=k.matches.slice(-5),n=last.length,T=line(sumStats(last.map(m=>m.stats))),of=n===1?'last game':`last ${n} games`,all=last.flatMap(m=>m.to||[]),top=(l,want)=>{const t=tally(l.filter(x=>want.includes(x)))[0];return t||null;},o={};
    const put=(a,w,why,t)=>{const r=k.skills&&k.skills[a];if(r&&r[0]<6)w+=(6-r[0])*.6;o[a]={a,w:Math.max(0,w),why:w>0&&why?why:r&&r[0]<6?`Your coach\u2019s ratings average ${r[0].toFixed(1)} out of 10 here.`:'',top:t&&t[0],rate:r&&r[0]};};
    const HAND=['Lost ball','Travel','Double dribble','Offensive foul','10 seconds'],h=all.filter(x=>HAND.includes(x)).length,p=all.filter(x=>x==='Bad pass').length,th=top(all,HAND),rim=last.flatMap(m=>m.shots||[]).filter(s=>Math.hypot(s[0]-25,s[1]-5.25)<6),rm=rim.filter(s=>s[2]).length;
    put('shoot',n&&T.fta>=4&&T.ftp<.6?(.6-T.ftp)*6+.4:n&&T.a3>=6&&T.p3<.25?1:0,T.fta>=4&&T.ftp<.6?`You made ${T.ftm} of ${T.fta} free throws in your ${of}.`:`You made ${T.m3} of ${T.a3} threes in your ${of}.`);
    put('finish',rim.length>=5&&rm/rim.length<.5?(.5-rm/rim.length)*5+.4:0,`You made ${rm} of ${rim.length} shots near the rim in your ${of}.`);
    put('handle',n&&h>=2?h/n*1.2:0,`${plural(h,'turnover')} with the ball in your ${of}${th?`, mostly \u201c${th[0].toLowerCase()}\u201d`:''}.`,th);
    put('pass',n&&p>=2?p/n*1.2:0,`${plural(p,'bad pass').replace('passs','passes')} in your ${of}.`,['Bad pass']);
    const big=/forward|Center/.test(k.p.pos);put('reb',n>=2&&T.reb/n<(big?3.5:1.2)?.7:0,`${(T.reb/Math.max(1,n)).toFixed(1)} rebounds a game in your ${of}. There\u2019s room for more.`);
    const tf=top(last.flatMap(m=>m.pf||[]),FOUL_TYPES);put('def',n&&T.pf/n>=3?(T.pf/n-2)*.7:0,`${(T.pf/Math.max(1,n)).toFixed(1)} fouls a game in your ${of}${tf?`, mostly \u201c${tf[0].toLowerCase()}\u201d`:''}.`,tf);
    const base=ORDER_BY_POS[k.p.pos]||ORDER_BY_POS['Small forward'];return Object.values(o).sort((x,y)=>y.w-x.w||(base.indexOf(x.a)+9)%9-(base.indexOf(y.a)+9)%9);
  }
  const why=(x,pos)=>x.why||`A key skill for a ${pos.toLowerCase()}.`;

  /* the saved record for one player and day: {items, done, q (questions answered)} */
  function rec(id,d=day()){const L=HB.store();L.todo=L.todo||{};const T=L.todo[id]=L.todo[id]||{};return T[d]=T[d]||{done:[],q:0};}
  const peek=(id,d)=>(((HB.store().todo||{})[id]||{})[d])||{done:[],q:0};
  function plan(k,sh,quiet){
    const id=k.p.id,t=day(),r=quiet?{...peek(id,t)}:rec(id,t);if(r.items&&(r.done.length||(r.wk||[]).length||r.q||quiet))return r;
    const seed=hash(id)+Math.floor(Date.parse(t+'T12:00:00')/864e5),game=(sh.games||[]).find(g=>g.date===t),prac=(sh.practices||[]).find(p=>p.date===t),N=needs(k),base=ORDER_BY_POS[k.p.pos]||ORDER_BY_POS['Small forward'];
    const first=N[0].w>0?N[0]:N.find(x=>x.a===base[0]),second=N.find(x=>x!==first&&x.w>.4)||N.find(x=>x.a===base.find(b=>b!==first.a));
    const work=(x,slot)=>{const T=TASKS[x.a][(seed+slot)%TASKS[x.a].length];return{id:'work'+slot,k:AREAS[x.a].n,t:T[0],m:T[1],how:T[2],goal:T[3],why:why(x,k.p.pos),tip:x.top&&TIP[x.top]||''};};
    let hard=0;for(let i=1;i<=5;i++)if(peek(id,shift(t,-i)).done.some(d=>d.startsWith('work')))hard++;
    const wk=k.wk!==false,items=wk?[WK.item(t,!!game,!!prac)]:[],tip=first.top&&TIP[first.top];
    if(game)items.push({id:'game',k:'Game day',t:`Pick one thing to focus on${game.opp?` against ${game.opp}`:' today'}`,m:2,how:tip||'Choose one thing you can control, such as boxing out on every shot.',why:first.w>0?why(first,k.p.pos):'One clear focus beats five.'});
    else if(prac){items.push({id:'prac',k:'Practice today',t:'Take one goal to practice',m:2,how:tip||`Ask your coach for one thing to work on in ${AREAS[first.a].n.toLowerCase()}.`,why:why(first,k.p.pos)});items.push(work(first,1));}
    else if(hard>=5)items.push({id:'easy',k:'Easy day',t:'Take a break from drills',m:0,how:'You\u2019ve trained five days in a row. Stretch if you like, and do the short items below.',why:'Rest is how the work sinks in.'});
    else{items.push(work(first,1));if(!wk)items.push(work(second,2));}
    const keep=QZ.who();QZ.setWho(id);const miss=QZ.missed(),Q=HB.store().quiz[id]||{};QZ.setWho(keep);
    const dn=HB.store().done[id]||{},less=LESSONS.find(l=>!dn[l.id]),vid=VIDEOS.find(v=>!dn[v.id]&&v.sk===first.a)||VIDEOS.find(v=>!dn[v.id]),next=vid&&(!less||Object.keys(dn).length%2)?{id:vid.id,n:vid.n,m:2,v:1}:less;
    if(!game&&next)items.push({id:'lesson',k:'Learn',t:`${next.v?'Watch':'Lesson'}: ${next.n}`,m:next.m,go:'lesson:'+next.id,why:'Short, with a quick check at the end.'});
    const reads=!game&&miss<3&&seed%3===0;if(reads)items.push({id:'call',k:'Read the play',t:'You make the call, 5 plays',m:3,go:'quiz:call',why:'Watch the ball move, then tap where you should be.'});
    else if(miss>=3)items.push({id:'quiz',k:'Quiz',t:'Practice your misses',m:4,go:'quiz:miss',why:`You have ${plural(miss,'question')} to clear.`});
    else items.push(game||(next&&seed%2)?{id:'quiz',k:'Sets',t:'Find your spot, 10 questions',m:4,go:'quiz:spot',why:'Know where you go every time the ball moves.'}:{id:'quiz',k:'Quiz',t:'Mixed quiz, 10 questions',m:4,go:'quiz:mix',why:Object.keys(Q).length?'Keep it fresh.':'See what you already know.'});
    r.items=items;if(!quiet)trim(id);return r;
  }
  function trim(id){const T=HB.store().todo[id];Object.keys(T).sort().slice(0,-60).forEach(d=>delete T[d]);}
  const isDone=(id,r,it)=>it.id==='workout'?WK.isDone(r):r.done.includes(it.id)||(it.id==='quiz'&&r.q>=10)||(it.id==='lesson'&&!!((HB.store().done[id]||{})[it.go.slice(7)]));
  const daysThisWeek=id=>{const d=new Date(day()+'T12:00:00'),b=(d.getDay()+6)%7;let n=0;for(let i=0;i<=b;i++){const r=peek(id,shift(day(),-i));if(r.done.some(x=>x!=='wkskip')||(r.wk||[]).length||r.q>=10)n++;}return n;};

  const nice=d=>d===day()?'today':d===shift(day(),1)?'tomorrow':'on '+new Date(d+'T12:00:00').toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'});
  let cur=null;   // what is on screen: {k, sh, preview}
  function drawToday(host,k,sh,preview){
    cur={k,sh,preview,host};const id=k.p.id,r=plan(k,sh,preview),done=r.items.filter(i=>isDone(id,r,i)).length,all=done===r.items.length,hr=new Date().getHours(),g=(sh.games||[])[0];
    const up=[g&&`Next game ${nice(g.date)}${g.opp?' vs '+esc(g.opp):''}${g.loc?', '+esc(g.loc):''}.`,(sh.practices||[]).sort((a,b)=>a.date.localeCompare(b.date))[0]&&`Next practice ${nice(sh.practices[0].date)}.`].filter(Boolean).join(' ');
    host.innerHTML=`${preview?`<div class="lwhy pvbar"><b>This is what ${esc(k.p.name.split(' ')[0])} sees.</b><button type="button" class="btn alt" data-ph="exit">Back to coaching</button></div>`:''}
      <div class="today-top"><h2>Good ${hr<12?'morning':hr<18?'afternoon':'evening'}, ${esc(k.p.name.split(' ')[0])}</h2><p>${all?'You finished today\u2019s list. Nice work.':done?`${done} of ${r.items.length} done today.${r.items[0].id==='workout'&&!isDone(id,r,r.items[0])?' Your workout is still to do.':''}`:`${r.items.length} things for today, about ${r.items.reduce((n,i)=>n+i.m,0)} minutes.`}</p><span class="lprog"><i style="width:${done/r.items.length*100}%"></i></span></div>
      ${k.focus?`<div class="lwhy"><b>From your coach</b><p>${esc(k.focus)}</p></div>`:''}
      <ul class="todo">${r.items.map(i=>{const d=isDone(id,r,i);if(i.id==='workout')return WK.html(i,r,d,preview);return`<li class="${d?'done':''}"><button type="button" class="tick" role="checkbox" aria-checked="${d}" aria-label="${esc(i.t)}" data-ph="tick" data-id="${i.id}" ${preview||(i.go&&d&&!r.done.includes(i.id))?'disabled':''}></button><div><span class="tk-k">${esc(i.k)}${i.m?`, ${i.m} min`:''}</span><b>${esc(i.t)}</b><p>${esc(i.why)}</p>${i.go?(d?'':`<button type="button" class="btn go" data-ph="go" data-go2="${i.go}" ${preview?'disabled':''}>Start</button>`):`<details><summary>${i.id==='easy'?'Why':'How to do it'}</summary><p>${esc(i.how)}</p>${i.goal?`<p><b>Goal:</b> ${esc(i.goal)}.</p>`:''}${i.tip?`<p><b>Think:</b> ${esc(i.tip)}</p>`:''}</details>`}</div></li>`;}).join('')}</ul>
      <p class="empty">${plural(daysThisWeek(id),'day')} active this week. Your list changes every day, based on your own games, quizzes and lessons.${up?' '+up:''}</p>${preview||k.wk===false?'':RM.card()}`;
  }
  function drawStats(host,k){
    const n=k.matches.length,L=totals(k),N=needs(k),per=[['pts','Points'],['reb','Rebounds'],['ast','Assists'],['stl','Steals'],['blk','Blocks'],['to','Turnovers']],best=n?per.slice(0,5).map(([x,l],i)=>[l,L[x]/n,L[x]/n/[8,5,3,1.5,1][i]]).sort((a,b)=>b[2]-a[2])[0]:null,shots=k.matches.flatMap(m=>m.shots||[]);
    host.innerHTML=`<div class="panel"><h2>My stats</h2>${n?`<div class="metric-grid">${per.map(([x,l])=>`<div class="metric"><small>${l} a game</small><strong>${(L[x]/n).toFixed(1)}</strong><small>${L[x]} total</small></div>`).join('')}</div><p>${L.fgm} of ${L.fga} from the field (${pct(L.fg)}), ${L.m3} of ${L.a3} from three (${pct(L.p3)}), ${L.ftm} of ${L.fta} at the line (${pct(L.ftp)}).</p>`:'<p class="empty">Your numbers show up here after your coach saves a game.</p>'}</div>
      ${n?`<div class="panel"><h2>What to know</h2>${best&&best[1]?`<p><b>Going well:</b> ${best[0].toLowerCase()}, ${best[1].toFixed(1)} a game.</p>`:''}${N[0].w>0?`<p><b>Work on next:</b> ${AREAS[N[0].a].n.toLowerCase()}. ${esc(why(N[0],k.p.pos))} ${esc(TIP[N[0].top]||'')}</p>`:''}</div>${shots.length?`<div class="panel"><h2>My shot chart</h2>${shotChartHTML(shots,'My shots')}</div>`:''}
      <div class="panel"><h2>Game by game</h2><div class="totals-scroll"><table class="box"><tr><th>Game</th><th>Score</th><th>Pts</th><th>FG</th><th>3PT</th><th>FT</th><th>Reb</th><th>Ast</th><th>Stl</th><th>Blk</th><th>TO</th><th>Fouls</th></tr>${k.matches.slice().reverse().map(m=>{const l=line(m.stats);return`<tr><td>${esc(m.opp)}<br><small>${esc(niceDate(m.date))}</small></td><td>${num(m.us)}\u2013${num(m.them)}</td>${['pts','fgm','m3','ftm','reb','ast','stl','blk','to','pf'].map(x=>`<td class="${x==='pts'?'b':''}">${boxCell(l,x)}</td>`).join('')}</tr>`;}).join('')}</table></div></div>`:''}
      ${k.skills&&Object.keys(k.skills).length?`<div class="panel"><h2>Coach\u2019s ratings</h2>${Object.entries(k.skills).map(([a,v])=>`<div class="cost-row"><span>${AREAS[a]?AREAS[a].n:''}</span><div class="cost-bar"><i class="mid" style="width:${num(v[0])*10}%"></i></div><b>${num(v[0]).toFixed(1)}</b></div>`).join('')}</div>`:''}
      ${k.att&&k.att[1]?`<div class="panel"><h2>Practice attendance</h2><p>${num(k.att[0])} of ${plural(num(k.att[1]),'practice')}.</p></div>`:''}`;
  }
  const redraw=()=>{if(cur&&!$('#today').hidden)drawToday(cur.host,cur.k,cur.sh,cur.preview);};
  document.addEventListener('click',e=>{const b=e.target.closest('[data-ph]');if(!b||b.disabled)return;const a=b.dataset.ph;
    if(a==='exit'){showTab('roster');return;}if(!cur||cur.preview&&a!=='preview')if(a!=='preview')return;
    if(a==='tick'){const r=rec(cur.k.p.id),i=b.dataset.id;r.done=r.done.includes(i)?r.done.filter(x=>x!==i):[...r.done,i];save();redraw();const f=document.querySelector(`#today [data-id="${i}"]`);if(f)f.focus();}
    if(a==='go'){const[t,v]=b.dataset.go2.split(':');if(t==='lesson')LS.open(v);else{showTab('quiz');QZ.start(v);}}
    if(a==='preview')preview(b.dataset.pid);});
  function preview(id){const k=pack(state,id);if(!k)return;showTab('today');drawToday($('#today'),k,shared(state),true);const s=document.createElement('div');$('#today').append(s);drawStats(s,k);scrollTo(0,0);}
  /* answering quiz questions counts toward today's quiz item */
  function answered(id){if(id!=='guest'){rec(id).q++;}}
  /* coaches: open a player's screen from their roster profile */
  {const c=$('#closePlayerProfile');const b=document.createElement('button');b.type='button';b.className='btn alt';b.id='seeHome';b.textContent='See their home screen';b.onclick=()=>selectedRosterPlayer&&preview(selectedRosterPlayer);c.before(b);}
  return{now:()=>cur,rec,pack,shared,needs,plan,drawToday,drawStats,preview,answered,redraw,daysThisWeek,isDone,peek,day};
})();
