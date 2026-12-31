/* ---------- The daily workout ----------
   A beginner workout that sits first on every player's to-do list. It needs a ball on two days, nothing else, and changes with the day:
   strength, ball work, jumping, core and shoulders, quick feet. Jumping is on Wednesday and Saturday only, Sunday is
   recovery, and it gets shorter on practice and game days. Coaches turn it on or off, and see who did it. */
state.workout = state.workout || {on:true, off:{}};
const WK = (() => {
  const UP={n:'Warm up',r:'2 minutes',h:'Jog in place, then 10 arm circles each way, 10 leg swings each side and 5 slow squats.'};
  const X={
    squat:{n:'Squats',r:'2 sets of 10',h:'Feet shoulder width. Sit back like there\u2019s a chair behind you. Knees point the same way as your toes.',e:'Sit down onto a real chair and stand back up.'},
    lunge:{n:'Reverse lunges',r:'2 sets of 6 each leg',h:'Step one foot back, lower slowly, then push through your front heel to stand.',e:'Hold a wall and go halfway down.'},
    bridge:{n:'Glute bridges',r:'2 sets of 12',h:'Lie on your back, knees bent. Lift your hips until your body is straight, pause, then lower.',e:'Do 8 instead.'},
    calf:{n:'Calf raises',r:'2 sets of 15',h:'Rise onto your toes, pause, and lower slowly.',e:'Hold a wall for balance.'},
    snap:{n:'Snap-down landings',r:'2 sets of 5',h:'Stand tall on your toes with arms up. Drop fast into a low, quiet landing and hold for 3 seconds. Don\u2019t let your knees cave in.',e:'Drop only halfway.'},
    one:{n:'One-leg balance',r:'2 times, 20 seconds each leg',h:'Stand on one foot with your knee slightly bent. Stay still.',e:'Touch a wall with one finger.'},
    plank:{n:'Plank',r:'2 times, 20 seconds',h:'Forearms on the floor, body straight from head to heels. Keep breathing.',e:'Put your knees down.'},
    side:{n:'Side plank',r:'2 times, 15 seconds each side',h:'On one forearm, lift your hips so your body makes a straight line.',e:'Bend your knees and keep them down.'},
    bug:{n:'Dead bugs',r:'2 sets of 6 each side',h:'On your back, arms and knees up. Lower one arm and the opposite leg, then switch. Keep your lower back on the floor.',e:'Move only your legs.'},
    push:{n:'Push-ups',r:'2 sets of 6',h:'Hands just wider than your shoulders, body straight. Lower slowly.',e:'Put your knees down, or use a wall.'},
    ytw:{n:'Y, T, W raises',r:'2 sets of 6 of each',h:'Lie face down. Lift your arms into a Y, then a T, then a W, squeezing your shoulder blades. No weights.',e:'Do 4 of each.'},
    taps:{n:'Shoulder taps',r:'2 sets of 8 each side',h:'Start at the top of a push-up. Tap one shoulder, then the other, without rocking your hips.',e:'Put your knees down.'},
    drib:{n:'Pound dribbles',r:'30 seconds each hand, twice',h:'Stay low with your chest up. Dribble hard, below your waist, and look straight ahead.',e:'Go slower. No ball? Hold your low stance for 20 seconds, 4 times.'},
    pass:{n:'Wall passes',r:'40 passes',h:'Stand 10 to 12 feet from a wall. Step into a chest pass and hit one spot.',e:'Stand closer. No ball? Do 10 wall push-ups, twice.'},
    jump:{n:'Squat jumps',r:'2 sets of 5',h:'Jump as high as you can and land softly. Reset fully before each one.',e:'Do small, quiet jumps.'},
    line:{n:'Side-to-side line jumps',r:'2 sets of 10',h:'Two feet together, hop over a line. Light and quiet.',e:'Step over it instead.'},
    lay:{n:'Layup jumps',r:'6 each side',h:'Two steps and jump off one foot, knee up, reaching high. From the right it\u2019s right, left, jump. Land softly on two feet.',e:'Walk through the steps and leave out the jump.'},
    shuf:{n:'Low shuffles',r:'6 trips, 10 feet each way',h:'Stay low and don\u2019t cross your feet. Your head stays at one height.',e:'Go slower.'},
    split:{n:'Read and go',r:'10 times',h:'Hop into your ready position, then take two quick steps left or right. Mix it up.',e:'Step into it instead of hopping.'},
    walk:{n:'Easy walk',r:'5 minutes',h:'Anywhere you like.'},
    hip:{n:'Hip stretch',r:'30 seconds each side',h:'Kneel on one knee and gently push your hips forward.'},
    ham:{n:'Hamstring stretch',r:'30 seconds each side',h:'Put one heel out in front, keep that leg straight, and lean forward with a flat back.'},
    chest:{n:'Chest and shoulder stretch',r:'30 seconds each side',h:'Put your forearm on a doorway and gently turn away from it.'},
    child:{n:'Child\u2019s pose',r:'1 minute',h:'Kneel, sit back on your heels, and reach your arms forward. Breathe slowly.'}};
  const DAYS=[{n:'Recovery day',m:9,x:['walk','hip','ham','chest','child'],rest:1},{n:'Strong legs',m:15,x:['squat','lunge','bridge','calf','snap']},{n:'Ball handling and core',m:15,x:['drib','pass','plank','side']},{n:'Jump and land',m:14,x:['snap','jump','line','lay','one']},{n:'Core and shoulders',m:14,x:['push','bug','ytw','taps']},{n:'Quick feet',m:14,x:['shuf','split','squat','bridge','one']},{n:'Jump and ball',m:14,x:['snap','jump','lay','drib','plank']}];
  const NAMES=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],dow=d=>new Date(d+'T12:00:00').getDay();
  const NOJUMP={jump:'calf',line:'one',lay:'one',snap:'squat'};   // no extra jumping on a day with practice
  /* the workout for one date. kind: '' | 'practice' | 'game' */
  function get(d,kind){const D=DAYS[dow(d)],ks=kind==='game'?['one','ham','chest']:kind==='practice'&&!D.rest?[...new Set(D.x.map(k=>NOJUMP[k]||k))].slice(0,3):D.x;
    return{n:kind==='game'?'Game-day warm-up':kind==='practice'&&D.n.includes('Jump')?'Legs and balance':D.n,m:kind==='game'?5:kind==='practice'&&!D.rest?8:D.m,one:kind==='practice'&&!D.rest,x:(D.rest&&kind!=='game'?[]:[UP]).concat(ks.map(k=>X[k]))};}
  const has=(S,id)=>{const w=S.workout||{};return w.on!==false&&!(w.off||{})[id];};
  function item(d,game,prac){const kind=game?'game':prac?'practice':'',w=get(d,kind);return{id:'workout',k:'Daily workout',t:w.n,m:w.m,d,kind};}
  const total=it=>get(it.d,it.kind).x.length;
  function html(i,r,done,preview){
    const w=get(i.d,i.kind),got=r.wk||[],skip=r.done.includes('wkskip'),n=done&&!skip?w.x.length:got.length;
    return`<li class="wk ${done?'done':''}"><span class="tick" role="img" aria-label="${skip?'Skipped today':done?'Workout finished':'Workout not finished'}" aria-checked="${done&&!skip}"></span><div><span class="tk-k"><em class="must">Every day</em> Daily workout, ${i.m} min</span><b>${esc(w.n)}</b><p>${skip?'Skipped today. Tell your coach, and rest up.':done?'Finished. See you tomorrow.':got.length?`${n} of ${w.x.length} done. Tick each one as you finish it.`:(i.kind!=='game'&&w.x.includes(X.pass)?'You\u2019ll want a ball and a wall.':w.x.includes(X.drib)?'You\u2019ll want a ball.':'No equipment needed.')+' Tick each one as you finish it.'}</p>
      ${skip?`<button type="button" class="btn alt" data-wk="unskip" ${preview?'disabled':''}>I can do it after all</button>`:`<details ${done?'':got.length||preview||WK.open?'open':''}><summary>${done?'See the workout':got.length?'Show or hide the list':'Start the workout'}</summary>${i.kind==='game'?'<p>Keep it light today. Save your legs for the game.</p>':w.one?'<p>You have practice today, so do 1 set of each instead of 2.</p>':''}<ol class="wklist">${w.x.map((x,j)=>{const ok=done||got.includes(j),ex=x===UP?'warm':Object.keys(X).find(q=>X[q]===x);return`<li><label><input type="checkbox" data-wkx="${j}" ${ok?'checked':''} ${preview?'disabled':''}><span><b>${x.n}</b><span>${w.one?x.r.replace(/^2 sets of/,'1 set of').replace(/^2 times/,'1 time'):x.r}</span></span></label><video class="exv" data-ex="videos/ex/${ex}.mp4" poster="videos/ex/${ex}.jpg" muted loop playsinline preload="none" width="480" height="360" aria-label="${x.n}, shown on a loop"></video><p>${x.h}${x.e?` <i>Easier: ${x.e.charAt(0).toLowerCase()+x.e.slice(1)}</i>`:''}</p></li>`;}).join('')}</ol><p>Stop if something hurts, and tell your coach or a parent.</p>${done?'':`<button type="button" class="linkish" data-wk="skip" ${preview?'disabled':''}>Sick or hurt today? Skip it</button>`}</details>`}</div></li>`;
  }
  /* the clips load and play only while they're on screen. With reduced motion on, they stay still until tapped */
  const io='IntersectionObserver'in window?new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(!e.isIntersecting){v.pause();return;}if(!v.src)v.src=v.dataset.ex;if(!matchMedia('(prefers-reduced-motion: reduce)').matches){const p=v.play();if(p)p.catch(()=>{});}}),{threshold:.25}):null;
  const watch=()=>{if(!io)return;io.disconnect();document.querySelectorAll('.exv').forEach(v=>io.observe(v));};
  document.addEventListener('click',e=>{const v=e.target.closest('.exv');if(!v)return;if(!v.src)v.src=v.dataset.ex;if(v.paused){const p=v.play();if(p)p.catch(()=>{});}else v.pause();});
  new MutationObserver(watch).observe($('#today'),{childList:true});
  const isDone=r=>r.done.includes('workout')||r.done.includes('wkskip');
  document.addEventListener('change',e=>{const b=e.target.closest('[data-wkx]');if(!b)return;const c=PH.now();if(!c||c.preview)return;const r=PH.rec(c.k.p.id),i=r.items.find(x=>x.id==='workout'),j=+b.dataset.wkx,n=total(i);
    let g=r.done.includes('workout')?[...Array(n).keys()]:r.wk||[];g=b.checked?[...new Set([...g,j])]:g.filter(x=>x!==j);r.wk=g;r.done=r.done.filter(x=>x!=='workout');if(g.length===n)r.done.push('workout');WK.open=true;save();PH.redraw();const f=document.querySelector(`[data-wkx="${j}"]`);if(f&&f.offsetParent)f.focus({preventScroll:true});});
  document.addEventListener('click',e=>{const b=e.target.closest('[data-wk]');if(!b||b.disabled)return;const c=PH.now();if(!c||c.preview)return;const r=PH.rec(c.k.p.id);r.done=r.done.filter(x=>x!=='wkskip');if(b.dataset.wk==='skip')r.done.push('wkskip');save();PH.redraw();});

  /* coaches: who does it, who has done it, and what is in it */
  const back=n=>{const x=new Date(PH.day()+'T12:00:00');x.setDate(x.getDate()-n);return`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`;};
  function panel(){const h=$('#wkPanel');if(!h)return;const w=state.workout;w.off=w.off||{};
    h.innerHTML=`<h2>Daily workout</h2><p>A beginner workout for new high school players, about 15 minutes. All it needs is a ball on two of the days, and a wall on one of them. It\u2019s first on each player\u2019s to-do list every day, and it stays there until they finish it.</p>
      <label class="ms-check"><input type="checkbox" id="wkOn" ${w.on!==false?'checked':''}> Put the workout on players\u2019 to-do lists</label>
      ${w.on===false?'':state.players.length?`<div class="aclist">${state.players.map(p=>{const t=PH.peek(p.id,PH.day()),n=[0,1,2,3,4,5,6].filter(i=>PH.peek(p.id,back(i)).done.includes('workout')).length,off=w.off[p.id];return`<div class="acrow wkrow"><div><b>${esc((p.num!=null?'#'+p.num+' ':'')+p.name)}</b><span class="empty">${off?'Not on their list':`${t.done.includes('workout')?'Done today':t.done.includes('wkskip')?'Skipped today (sick or hurt)':(t.wk||[]).length?`Started today, ${t.wk.length} ticked`:'Not done yet today'}. ${n} of the last 7 days`}</span></div><label class="ms-check"><input type="checkbox" data-wkp="${esc(p.id)}" ${off?'':'checked'}> On their list</label></div>`;}).join('')}</div><p class="empty">Players tick it off in their own accounts, and that\u2019s where these updates come from. Turn it off for anyone who\u2019s injured or has been told to rest.</p>`:'<p class="empty">Add players first.</p>'}
      <details><summary>See the whole week</summary>${[1,2,3,4,5,6,0].map(i=>`<h3>${NAMES[i]}: ${DAYS[i].n.toLowerCase()}, ${DAYS[i].m} min</h3><p>${(DAYS[i].rest?[]:[UP]).concat(DAYS[i].x.map(k=>X[k])).map(x=>`${x.n} (${x.r})`).join(', ')}.</p>`).join('')}<p class="empty">On practice days it drops to about 8 minutes with no jumping. On game days it\u2019s a 5-minute warm-up.</p></details>`;}
  document.addEventListener('change',e=>{if(e.target.id==='wkOn'){state.workout.on=e.target.checked;save();panel();}else if(e.target.dataset&&e.target.dataset.wkp){const id=e.target.dataset.wkp;if(e.target.checked)delete state.workout.off[id];else state.workout.off[id]=1;save();panel();}});
  return{get,has,item,html,isDone,panel,open:false,DAYS,X};
})();
if(!document.body.classList.contains('as-player')){
  const d=document.createElement('div');d.className='panel';d.id='wkPanel';$('#roster').append(d);WK.panel();
  const at=SUBTABS.roster.findIndex(x=>x[0]==='Player accounts')+1,bar=$('#roster .subtabs');SUBTABS.roster.splice(at,0,['Daily workout',['Daily workout']]);
  bar.children[at-1].insertAdjacentHTML('afterend','<button type="button" role="tab" data-sub="Daily workout">Daily workout</button>');showSub('roster',subMemory().roster);
  const _s=showSub;showSub=function(a,b){if(a==='roster')WK.panel();_s(a,b);};
}
