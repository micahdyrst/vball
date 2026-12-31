/* ---------- Practice builder and timer ----------
   Gives saved practices a drill list with minutes (chosen from your drill library), and runs them with a countdown. */
const PR = (() => {
  const FOCUS={'Ball control':['Ball Control'],'Serving':['Serving'],'Serve receive':['Receiving'],'Setting':['Setting'],'Hitting':['Hitting'],'Blocking':['Blocking'],'Defense':['Defense'],'Team systems':['Defense','Receiving','Hitting']};
  const say=t=>{if(typeof toast==='function')toast(t);};
  const lib=()=>DRILLS.filter(d=>!isHiddenDrill(d)),find=n=>DRILLS.find(d=>d[0]===n);
  /* a warm-up on ball control, mostly the focus, one other skill, then something close to a game */
  function build(plan){
    const used={};state.practicePlans.forEach(p=>p.drills.forEach(n=>used[n]=(used[n]||0)+1));
    const cats=FOCUS[plan.focus]||['Ball Control'],all=lib().sort((a,b)=>(used[a[0]]||0)-(used[b[0]]||0)||(state.favoriteDrills.includes(b[0])-state.favoriteDrills.includes(a[0]))),out=[],add=d=>{if(d&&!out.includes(d))out.push(d);};
    const n=Math.max(3,Math.min(8,Math.round(plan.duration/14))),big=d=>/^(9|10|12|[4-8]\+?$)/.test(d[3])||/6v6|6 vs|2v2|court/i.test(d[0]+d[4]);
    add(all.find(d=>d[1]==='Ball Control'&&d[2]==='Beginner')||all.find(d=>d[2]==='Beginner'));const focus=all.filter(d=>cats.includes(d[1]));focus.slice(0,Math.max(1,n-2)).forEach(add);
    for(const s of SKILLS){if(out.length>=n-1)break;add(all.find(d=>d[1]===s&&!out.includes(d)));}
    add(all.find(d=>big(d)&&!out.includes(d))||all.find(d=>!out.includes(d)));
    plan.drills=out.map(d=>d[0]);plan.mins={};spread(plan);
  }
  function spread(plan){const n=plan.drills.length;if(!n)return;const b=Math.floor(plan.duration/n);let r=plan.duration-b*n;plan.drills.forEach(x=>{plan.mins[x]=b+(r-->0?1:0);});}
  const total=p=>p.drills.reduce((a,n)=>a+planMin(p,n),0);

  function edit(i){
    const plan=state.practicePlans[i];if(!plan)return;let d=$('#prModal');if(!d){d=document.createElement('div');d.id='prModal';d.className='pm-modal';document.body.append(d);
      d.addEventListener('click',e=>{const p=state.practicePlans[+d.dataset.i],b=e.target.closest('button');if(e.target===d){close();return;}if(!b)return;const a=b.dataset.pr,x=+b.dataset.x;
        if(a==='close')close();else if(a==='build'){build(p);paint();}else if(a==='even'){p.mins=p.mins||{};spread(p);paint();}
        else if(a==='del'){const n=p.drills.splice(x,1)[0];if(p.mins)delete p.mins[n];paint();}
        else if(a==='up'){[p.drills[x-1],p.drills[x]]=[p.drills[x],p.drills[x-1]];paint();}
        else if(a==='run'){close();run(+d.dataset.i);}});
      d.addEventListener('change',e=>{const p=state.practicePlans[+d.dataset.i],t=e.target;p.mins=p.mins||{};if(t.id==='prAdd'&&t.value){p.drills.push(t.value);p.mins[t.value]=10;paint();}else if(t.dataset.m){p.mins[t.dataset.m]=VB.cl(Math.round(+t.value)||1,1,120);paint();}});
      d.addEventListener('keydown',e=>{if(e.key==='Escape')close();});}
    const close=()=>{d.remove();renderPractice();};
    const paint=()=>{const p=state.practicePlans[+d.dataset.i],t=total(p);save();
      d.innerHTML=`<div class="ms-panel wide" role="dialog" aria-label="Drills for this practice"><h2>${esc(p.focus)} practice</h2><p class="empty">${t} of ${p.duration} minutes planned</p>
      ${p.drills.map((n,x)=>`<div class="prow"><b>${esc(n)}</b><label class="prm"><input type="number" min="1" max="120" inputmode="numeric" data-m="${esc(n)}" value="${planMin(p,n)}" aria-label="Minutes for ${esc(n)}"> min</label><button type="button" class="btn alt" data-pr="up" data-x="${x}" ${x?'':'disabled'} aria-label="Move ${esc(n)} up">\u2191</button><button type="button" class="btn alt" data-pr="del" data-x="${x}" aria-label="Remove ${esc(n)}">\u00d7</button></div>`).join('')||'<p>No drills yet. Build a list from your library, or add them one at a time.</p>'}
      <label>Add a drill<select id="prAdd"><option value="">Choose from your library</option>${SKILLS.map(s=>`<optgroup label="${s}">${lib().filter(x=>x[1]===s&&!p.drills.includes(x[0])).map(x=>`<option>${esc(x[0])}</option>`).join('')}</optgroup>`).join('')}</select></label>
      <div class="row"><button type="button" class="btn" data-pr="build">${p.drills.length?'Build a new list':'Build it for me'}</button>${p.drills.length?'<button type="button" class="btn alt" data-pr="even">Fit to time</button><button type="button" class="btn go" data-pr="run">Run practice</button>':''}<button type="button" class="btn alt" data-pr="close">Done</button></div></div>`;};
    d.dataset.i=i;paint();
  }

  /* ----- countdown ----- */
  let R=null,iv,AC=null;
  function beep(f,s){try{const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=f;g.gain.setValueAtTime(.25,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+s);o.connect(g).connect(AC.destination);o.start();o.stop(AC.currentTime+s);}catch(e){}}
  const left=()=>R.on?Math.max(0,R.end-Date.now()):R.left,ms=()=>planMin(R.p,R.p.drills[R.i])*6e4;
  function run(i){const p=state.practicePlans[i];if(!p||!p.drills.length)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume();}catch(e){}
    const el=document.createElement('dialog');el.id='runner';document.body.append(el);R={p,i:0,on:false,el};R.left=ms();el.addEventListener('cancel',e=>{e.preventDefault();stop();});
    el.addEventListener('click',e=>{const b=e.target.closest('[data-run]');if(!b)return;const a=b.dataset.run;if(a==='toggle'){if(R.on){R.left=left();R.on=false;}else{R.end=Date.now()+R.left;R.on=true;}draw();}else if(a==='next')go(R.i+1);else if(a==='back')go(Math.max(0,R.i-1));else stop();});
    el.showModal();if('wakeLock' in navigator)navigator.wakeLock.request('screen').then(w=>{if(R)R.w=w;else w.release();}).catch(()=>{});
    R.end=Date.now()+R.left;R.on=true;draw();iv=setInterval(beat,250);}
  function go(n){if(n>=R.p.drills.length){stop();say('Practice finished');return;}R.i=n;R.left=ms();R.end=Date.now()+R.left;draw();}
  function beat(){if(!R)return;const r=left(),s=Math.ceil(r/1000);if(R.on&&s!==R.s&&s>0&&s<=3)beep(660,.15);R.s=s;$('#runClock').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');$('#runBar').style.width=100-r/ms()*100+'%';if(R.on&&r<=0){beep(990,.7);go(R.i+1);}}
  function draw(){const n=R.p.drills[R.i],d=find(n),nx=R.p.drills[R.i+1];R.el.innerHTML=`<div class="runin"><div class="row lsp"><b>Drill ${R.i+1} of ${R.p.drills.length}</b><button type="button" class="btn alt" data-run="stop">End practice</button></div><div><h2>${esc(n)}</h2><div id="runClock" role="timer"></div><div class="lprog"><i id="runBar"></i></div><p>${esc(DETAILS[n]||(d&&d[4])||'')}</p>${coachHTML(n)}</div><div><div class="row"><button type="button" class="btn alt" data-run="back" ${R.i?'':'disabled'}>Back</button><button type="button" class="btn alt" data-run="toggle">${R.on?'Pause':'Resume'}</button><button type="button" class="btn go" data-run="next">${nx?'Next drill':'Finish'}</button></div><p>${nx?'Up next: '+esc(nx):'Last drill. Finish strong.'}</p></div></div>`;beat();}
  function stop(){if(!R)return;clearInterval(iv);if(R.w)R.w.release().catch(()=>{});R.el.close();R.el.remove();R=null;}

  { const _rp=renderPractice; renderPractice=function(){ _rp.apply(this,arguments);
    document.querySelectorAll('#savedPractice .tpl-btn').forEach(b=>{const i=b.dataset.tpl,p=state.practicePlans[+i];if(!p)return;b.insertAdjacentHTML('beforebegin',`${p.drills.length?`<button type="button" class="btn go tpl-btn" data-prrun="${i}">Run practice</button> `:''}<button type="button" class="btn alt tpl-btn" data-predit="${i}">${p.drills.length?'Edit drills':'Add drills'}</button> `);}); }; }
  $('#savedPractice').addEventListener('click',e=>{const a=e.target.closest('[data-prrun]'),b=e.target.closest('[data-predit]');if(a)run(+a.dataset.prrun);if(b)edit(+b.dataset.predit);});
  /* one tap from the planner: save what's filled in, choose drills, open the list */
  $('#savePractice').insertAdjacentHTML('afterend','<button class="btn go" id="buildPractice" type="button">Save and build drills</button>');
  $('#buildPractice').onclick=()=>{const n=state.practicePlans.length;$('#savePractice').onclick();if(state.practicePlans.length>n){build(state.practicePlans[n]);edit(n);}};
  return{build,run,edit,total};
})();
