/* ---------- The player's own home screen: a daily to-do list and their own stats ----------
   PH.pack(S, id) collects everything about ONE player. It is what gets sent to that player's account, so anything
   added here is something the player can see. Keep other players' numbers out of it. */
state.focus = state.focus || {};
const PH = (() => {
  const AREAS={serve:{n:'Serving',cat:'Ace',rate:['Serving']},hit:{n:'Hitting',cat:'Kill',rate:['Hitting']},pass:{n:'Passing and digging',cat:'Dig',rate:['Receiving','Defense','Ball Control']},set:{n:'Setting',cat:'Assist',rate:['Setting']},block:{n:'Blocking',cat:'Block',rate:['Blocking']}};
  const ORDER_BY_POS={'Setter':['set','serve','pass'],'Outside hitter':['pass','hit','serve'],'Middle blocker':['block','hit','serve'],'Opposite':['hit','block','serve'],'Libero':['pass','serve','set'],'Defensive specialist':['pass','serve','set']};
  /* one fix for each error a coach can record */
  const TIP={'Attack out':'Contact the ball in front of your shoulder and snap over the top.','Attack into net':'Reach higher. Hit the ball at full stretch, not beside your ear.','Hit blocked out':'See the block early. Swing high off the hands or around them.','Illegal back-row attack':'Start your jump behind the 10-foot line.',
    'Serve out':'Keep the same swing and aim a few feet shorter than the end line.','Serve into net':'Toss a little higher and in front, and hit through the middle of the ball.','Foot fault':'Start one full step farther back.','Wrong server':'Know who\u2019s in position 2. They serve after the next side-out.',
    'Shanked pass':'Beat the ball to the spot, then hold your platform still.','Dig out of bounds':'Dig it high to the middle of your own court, not at the net.','Free-ball control error':'Slow down. Set your feet and pass it high.','Coverage error':'Move in close and low as soon as the set goes up.',
    'Net touch':'Jump straight up, and land where you took off.','Over-the-net fault':'Wait for the hitter to swing, then press.','Block out':'Turn your outside hand in toward the court.','Blocking assignment error':'Call out your hitter before the serve.',
    'Double contact':'Get your feet under the ball so both hands touch it together.','Lift / carry':'Quick hands. Touch and release.','Set out of bounds':'Square your shoulders to where you\u2019re setting.','Poor set location':'Set higher and off the net, and let the hitter come to it.'};
  /* things a player can do alone: [name, minutes, how, goal] */
  const TASKS={
    serve:[['Toss and freeze',6,'Take your serving stance and toss without hitting. Let the ball drop. It should land just in front of your hitting shoulder.','8 of 10 tosses land on the spot'],['Serve to a wall target',10,'Stand 20 to 30 feet from a wall. Mark a spot a little above 8 feet, about net height, and serve at it.','15 of 20 above net height'],['Same routine, 15 times',8,'Pick your routine: breathe, choose a spot, toss, go. Do it the same way every serve, with or without a net.','15 serves with an identical routine'],['Contact practice',6,'Hold the ball up in your other hand and hit it out of your hand into a wall with a firm palm.','20 solid contacts through the middle']],
    hit:[['Approach footwork',8,'Right-handers go left, right-left. Left-handers go right, left-right. Walk 5, jog 5, then 10 at full speed.','10 balanced landings on two feet'],['Wall hits',8,'Stand 10 feet from a wall. Hit the ball down so it bounces off the floor, off the wall and back to you.','20 in a row, hitting elbow high'],['Toss and swing',10,'Toss to yourself and swing at full reach, standing still. Catch or chase, and repeat.','15 contacts in front of your shoulder'],['Arm swing in a mirror',5,'Draw your elbow back high, then reach up and through. Go slowly, then at speed.','20 swings with a high elbow']],
    pass:[['Wall passing',8,'Stand 6 to 8 feet from a wall and pass to one spot, about 10 feet up. Reset your feet every time.','50 in a row to the same spot'],['Pass and move',8,'Toss the ball a step or two away from you, get behind it, and pass it straight up.','20 passes, feet stopped first'],['Low and still',6,'Hold your ready position for 20 seconds, then shuffle three steps each way without standing up.','6 rounds without popping up'],['Platform hold',6,'Toss the ball up, pass it once, and freeze your arms where they finished. Check that they\u2019re level.','20 passes with level arms']],
    set:[['Wall setting',8,'Set quick, short touches 2 feet from a wall for 30 seconds, then high ones from 6 feet. Repeat 4 times.','30 clean touches in 30 seconds'],['Footwork to the target',8,'Start in each back-row spot and run to the target. Finish stopped, right foot forward.','15 releases, stopped before you set'],['Set to yourself on the move',8,'Set the ball high to yourself while walking the length of a room, then back.','3 trips without a drop'],['Catch and check',5,'Toss, take the ball in your setting hands, and freeze. Look for a window above your forehead.','20 catches in the right spot']],
    block:[['Block footwork',8,'Along a wall or a line, shuffle two steps and jump, both ways. Then do a crossover step both ways.','10 each way, hands high the whole time'],['Hands over',6,'Face a wall and jump with your hands up, pressing your thumbs and fingers wide. Land softly.','3 sets of 6 quiet landings'],['Read and go',8,'Have someone point left or right, or roll a die. Move to that side and jump.','12 reps with no false starts'],['Eyes sequence',5,'Watch 10 rallies of any match. Say it out loud: ball, setter, ball, hitter.','10 rallies in the right order']]};
  const RUN=['Body check: 8 squats, 8 lunges each side and 10 small jumps, landing quietly.'];
  const day=()=>todayStr(),shift=(d,n)=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`;};
  const hash=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7),num=v=>Number.isFinite(+v)?+v:0,plural=(n,w)=>n+' '+w+(n===1?'':'s');

  function pack(S,id){
    const p=(S.players||[]).find(x=>x.id===id);if(!p)return null;
    const matches=(S.seasonMatches||[]).map(m=>{const s=(m.playerSummary||[]).find(x=>x.id===id);return s&&{id:m.id,date:m.date||'',opp:m.opponent||'Opponent',us:m.ourSets,them:m.oppSets,stats:s.stats||{},errors:(s.errors||[]).map(e=>[e.category,e.type])};}).filter(Boolean).sort((a,b)=>a.date.localeCompare(b.date));
    let n=0,here=0;(S.practicePlans||[]).forEach(q=>{if(q.att){n++;if(!q.att.absent.includes(id))here++;}});
    const out={v:1,wk:WK.has(S,id),p:{id,name:p.name,num:p.num??null,pos:p.pos,photo:p.photo||''},matches,att:[here,n],focus:(S.focus||{})[id]||'',learn:{quiz:((S.learn||{}).quiz||{})[id]||{},done:((S.learn||{}).done||{})[id]||{}}};
    if(S.shareRatings){out.skills={};Object.entries(AREAS).forEach(([k,a])=>{const v=[];DRILLS.forEach(d=>{const r=(S.ratings||{})[d[0]];if(a.rate.includes(d[1])&&r&&r[id])v.push(r[id]);});if(v.length)out.skills[k]=[v.reduce((x,y)=>x+y,0)/v.length,v.length];});}
    return out;
  }
  /* what every player on the team may see: names, positions, lineup, formations and upcoming dates. No stats. */
  function shared(S){const t=day(),L=S.learn||{};return{players:(S.players||[]).map(p=>({id:p.id,name:p.name,num:p.num??null,pos:p.pos})),lineup:S.lineup||[],learn:{sys:L.sys,lib:L.lib,forms:L.forms||{},ink:L.ink||{},cast:L.cast||{}},
    games:(S.schedule||[]).filter(g=>g.date&&g.date>=t&&!g.result).map(g=>({date:g.date,opp:g.opponent||'',loc:g.location||''})),practices:(S.practicePlans||[]).filter(p=>p.date&&p.date>=t).map(p=>({date:p.date,focus:p.focus||''}))};}

  function totals(k){const t={kill:0,ace:0,block:0,dig:0,assist:0,error:0,att:0,srv:0,r3:0,r2:0,r1:0,r0:0};k.matches.forEach(m=>Object.keys(t).forEach(x=>t[x]+=num(m.stats[x])));return t;}
  /* how much each skill needs work: errors in the last five matches, weak passes, and coach ratings if they are shared */
  function needs(k){
    const last=k.matches.slice(-5),o={};Object.entries(AREAS).forEach(([a,A])=>{const e=last.flatMap(m=>m.errors.filter(x=>x[0]===A.cat).map(x=>x[1])),c={};e.forEach(x=>c[x]=(c[x]||0)+1);const top=Object.entries(c).sort((x,y)=>y[1]-x[1])[0];
      let w=last.length?e.length/last.length:0;if(a==='pass')w+=last.reduce((n,m)=>n+num(m.stats.r0)+num(m.stats.r1)*.5,0)/Math.max(1,last.length)*.5;const r=k.skills&&k.skills[a];if(r&&r[0]<6)w+=(6-r[0])*.6;
      o[a]={a,w,n:e.length,top:top&&top[0],topN:top?top[1]:0,rate:r&&r[0],of:last.length};});
    const base=ORDER_BY_POS[k.p.pos]||ORDER_BY_POS['Outside hitter'];
    return Object.values(o).sort((x,y)=>y.w-x.w||(base.indexOf(x.a)+9)%9-(base.indexOf(y.a)+9)%9);
  }
  const why=(x,pos)=>x.n?`${plural(x.n,AREAS[x.a].n.toLowerCase().replace('passing and digging','passing')+' error')} in your last ${x.of===1?'match':x.of+' matches'}${x.topN>1?`, mostly \u201c${x.top.toLowerCase()}\u201d`:''}.`:x.rate&&x.rate<6?`Your coach\u2019s ratings average ${x.rate.toFixed(1)} out of 10 here.`:`A key skill for ${/^[aeiou]/i.test(pos)?'an':'a'} ${pos.toLowerCase()}.`;

  /* the saved record for one player and day: {items, done, q (questions answered)} */
  function rec(id,d=day()){const L=VB.store();L.todo=L.todo||{};const T=L.todo[id]=L.todo[id]||{};return T[d]=T[d]||{done:[],q:0};}
  const peek=(id,d)=>(((VB.store().todo||{})[id]||{})[d])||{done:[],q:0};
  function plan(k,sh,quiet){
    const id=k.p.id,t=day(),r=quiet?{...peek(id,t)}:rec(id,t);if(r.items&&(r.done.length||(r.wk||[]).length||r.q||quiet))return r;
    const seed=hash(id)+Math.floor(Date.parse(t+'T12:00:00')/864e5),game=(sh.games||[]).find(g=>g.date===t),prac=(sh.practices||[]).find(p=>p.date===t),N=needs(k),base=ORDER_BY_POS[k.p.pos]||ORDER_BY_POS['Outside hitter'];
    const first=N[0].w>0?N[0]:N.find(x=>x.a===base[0]),second=N.find(x=>x!==first&&x.w>.4)||N.find(x=>x.a===base.find(b=>b!==first.a));
    const work=(x,slot)=>{const T=TASKS[x.a][(seed+slot)%TASKS[x.a].length];return{id:'work'+slot,k:AREAS[x.a].n,t:T[0],m:T[1],how:T[2],goal:T[3],why:why(x,k.p.pos),tip:x.top&&TIP[x.top]||''};};
    let hard=0;for(let i=1;i<=5;i++)if(peek(id,shift(t,-i)).done.some(d=>d.startsWith('work')))hard++;
    const wk=k.wk!==false,items=wk?[WK.item(t,!!game,!!prac)]:[],tip=first.top&&TIP[first.top];
    if(game)items.push({id:'game',k:'Game day',t:`Pick one thing to focus on${game.opp?` against ${game.opp}`:' today'}`,m:2,how:tip||'Choose one thing you can control, such as calling \u201cmine\u201d early on every ball.',why:first.n?why(first,k.p.pos):'One clear focus beats five.'});
    else if(prac){items.push({id:'prac',k:'Practice today',t:'Take one goal to practice',m:2,how:tip||`Ask your coach for one thing to work on in ${AREAS[first.a].n.toLowerCase()}.`,why:why(first,k.p.pos)});items.push(work(first,1));}
    else if(hard>=5)items.push({id:'easy',k:'Easy day',t:'Take a break from drills',m:0,how:'You\u2019ve trained five days in a row. Stretch if you like, and do the short items below.',why:'Rest is how the work sinks in.'});
    else{items.push(work(first,1));if(!wk)items.push(work(second,2));}
    const keep=QZ.who();QZ.setWho(id);const miss=QZ.missed(),Q=VB.store().quiz[id]||{};QZ.setWho(keep);
    const dn=VB.store().done[id]||{},less=LESSONS.find(l=>!dn[l.id]),vid=VIDEOS.find(v=>!dn[v.id]&&v.sk===first.a)||VIDEOS.find(v=>!dn[v.id]),next=vid&&(!less||Object.keys(dn).length%2)?{id:vid.id,n:vid.n,m:2,v:1}:less;
    if(!game&&next)items.push({id:'lesson',k:'Learn',t:`${next.v?'Watch':'Lesson'}: ${next.n}`,m:next.m,go:'lesson:'+next.id,why:'Short, with a quick check at the end.'});
    const reads=!game&&miss<3&&seed%3===0;if(reads)items.push({id:'call',k:'Read the play',t:'You make the call, 5 plays',m:3,go:'quiz:call',why:'See the set, then tap where you should be.'});
    else if(miss>=3)items.push({id:'quiz',k:'Quiz',t:'Practice your misses',m:4,go:'quiz:miss',why:`You have ${plural(miss,'question')} to clear.`});
    else items.push(game||(next&&seed%2)?{id:'quiz',k:'Rotations',t:'Find your spot, 10 questions',m:4,go:'quiz:spot',why:'Know where you stand in all six rotations.'}:{id:'quiz',k:'Quiz',t:'Mixed quiz, 10 questions',m:4,go:'quiz:mix',why:Object.keys(Q).length?'Keep it fresh.':'See what you already know.'});
    r.items=items;if(!quiet)trim(id);return r;
  }
  function trim(id){const T=VB.store().todo[id];Object.keys(T).sort().slice(0,-60).forEach(d=>delete T[d]);}
  const isDone=(id,r,it)=>it.id==='workout'?WK.isDone(r):r.done.includes(it.id)||(it.id==='quiz'&&r.q>=10)||(it.id==='lesson'&&!!((VB.store().done[id]||{})[it.go.slice(7)]));
  const daysThisWeek=id=>{const d=new Date(day()+'T12:00:00'),b=(d.getDay()+6)%7;let n=0;for(let i=0;i<=b;i++){const r=peek(id,shift(day(),-i));if(r.done.some(x=>x!=='wkskip')||(r.wk||[]).length||r.q>=10)n++;}return n;};

  const nice=d=>d===day()?'today':d===shift(day(),1)?'tomorrow':'on '+new Date(d+'T12:00:00').toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'});
  let cur=null;   // what is on screen: {k, sh, preview}
  function drawToday(host,k,sh,preview){
    cur={k,sh,preview,host};const id=k.p.id,r=plan(k,sh,preview),done=r.items.filter(i=>isDone(id,r,i)).length,all=done===r.items.length,hr=new Date().getHours(),g=(sh.games||[])[0];
    const up=[g&&`Next match ${nice(g.date)}${g.opp?' vs '+esc(g.opp):''}${g.loc?', '+esc(g.loc):''}.`,(sh.practices||[]).sort((a,b)=>a.date.localeCompare(b.date))[0]&&`Next practice ${nice(sh.practices[0].date)}.`].filter(Boolean).join(' ');
    host.innerHTML=`${preview?`<div class="lwhy pvbar"><b>This is what ${esc(k.p.name.split(' ')[0])} sees.</b><button type="button" class="btn alt" data-ph="exit">Back to coaching</button></div>`:''}
      <div class="today-top"><h2>Good ${hr<12?'morning':hr<18?'afternoon':'evening'}, ${esc(k.p.name.split(' ')[0])}</h2><p>${all?'You finished today\u2019s list. Nice work.':done?`${done} of ${r.items.length} done today.${r.items[0].id==='workout'&&!isDone(id,r,r.items[0])?' Your workout is still to do.':''}`:`${r.items.length} things for today, about ${r.items.reduce((n,i)=>n+i.m,0)} minutes.`}</p><span class="lprog"><i style="width:${done/r.items.length*100}%"></i></span></div>
      ${k.focus?`<div class="lwhy"><b>From your coach</b><p>${esc(k.focus)}</p></div>`:''}
      <ul class="todo">${r.items.map(i=>{const d=isDone(id,r,i);if(i.id==='workout')return WK.html(i,r,d,preview);return`<li class="${d?'done':''}"><button type="button" class="tick" role="checkbox" aria-checked="${d}" aria-label="${esc(i.t)}" data-ph="tick" data-id="${i.id}" ${preview||(i.go&&d&&!r.done.includes(i.id))?'disabled':''}></button><div><span class="tk-k">${esc(i.k)}${i.m?`, ${i.m} min`:''}</span><b>${esc(i.t)}</b><p>${esc(i.why)}</p>${i.go?(d?'':`<button type="button" class="btn go" data-ph="go" data-go2="${i.go}" ${preview?'disabled':''}>Start</button>`):`<details><summary>${i.id==='easy'?'Why':'How to do it'}</summary><p>${esc(i.how)}</p>${i.goal?`<p><b>Goal:</b> ${esc(i.goal)}.</p>`:''}${i.tip?`<p><b>Think:</b> ${esc(i.tip)}</p>`:''}</details>`}</div></li>`;}).join('')}</ul>
      <p class="empty">${plural(daysThisWeek(id),'day')} active this week. Your list changes every day, based on your own matches, quizzes and lessons.${up?' '+up:''}</p>${preview||k.wk===false?'':RM.card()}`;
  }
  function drawStats(host,k){
    const t=totals(k),n=k.matches.length,N=needs(k),adv=typeof advancedStats==='function'?advancedStats(t,k.matches.flatMap(m=>m.errors.map(e=>({category:e[0],type:e[1]})))):{},best=[['kill','Kills'],['ace','Aces'],['block','Blocks'],['dig','Digs'],['assist','Assists']];
    const top=n?best.map(([x,l])=>[l,t[x]/n]).sort((a,b)=>b[1]-a[1])[0]:null;
    host.innerHTML=`<div class="panel"><h2>My stats</h2>${n?`<div class="metric-grid">${[...best,['error','Errors']].map(([x,l])=>`<div class="metric"><small>${l}</small><strong>${t[x]}</strong><small>${(t[x]/n).toFixed(1)} a match</small></div>`).join('')}</div>${adv.hit!=null||adv.avg!=null||adv.inPct!=null?`<p>${[adv.hit!=null&&`Hitting ${fmtHit(adv.hit)}`,adv.avg!=null&&`Pass average ${adv.avg.toFixed(2)} out of 3`,adv.inPct!=null&&`Serves in ${fmtPct(adv.inPct)}`].filter(Boolean).join('. ')}.</p>`:''}`:'<p class="empty">Your numbers show up here after your coach saves a match.</p>'}</div>
      ${n?`<div class="panel"><h2>What to know</h2>${top&&top[1]?`<p><b>Going well:</b> ${top[0].toLowerCase()}, ${top[1].toFixed(1)} a match.</p>`:''}${N[0].w>0?`<p><b>Work on next:</b> ${AREAS[N[0].a].n.toLowerCase()}. ${esc(why(N[0],k.p.pos))} ${esc(TIP[N[0].top]||'')}</p>`:''}</div>
      <div class="panel"><h2>Match by match</h2><div class="totals-scroll"><table><tr><th>Match</th><th>Sets</th>${best.map(b=>`<th>${b[1]}</th>`).join('')}<th>Errors</th></tr>${k.matches.slice().reverse().map(m=>`<tr><td>${esc(m.opp)}<br><small>${esc(niceDate(m.date))}</small></td><td>${num(m.us)}\u2013${num(m.them)}</td>${[...best,['error']].map(([x])=>`<td>${num(m.stats[x])}</td>`).join('')}</tr>`).join('')}</table></div></div>`:''}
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
