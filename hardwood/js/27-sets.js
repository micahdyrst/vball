/* ---------- Learn: Sets tab ----------
   Your own five players in every offense and defense. On defense, move the ball and everyone shifts.
   On offense, step through the play. Coaches can drag players to change a formation, and draw on it. */
const RC = (() => {
  const UI={kind:'def',set:'man',o:'top',draw:false,play:0};let B=null,drag=null,timer=null;const PLR=()=>document.body.classList.contains('as-player');
  const sc=()=>HB.scene(UI.kind,UI.set,UI.o),list=()=>UI.kind==='off'?HB.OFF:HB.DEF;
  const names=()=>{const c=HB.cast(),o={};HB.SPOTS5.forEach(s=>o[s]=HB.fname(c[s]).slice(0,11));return o;};
  const seg=(a,cur,items,label)=>`<div class="lseg" role="group" aria-label="${label}">${items.map(([v,t])=>`<button type="button" data-rc="${a}" data-v="${v}" aria-pressed="${String(v)===String(cur)}">${t}</button>`).join('')}</div>`;
  function build(){
    $('#rotations').innerHTML='<div class="lrn-two"><div><div id="rcCtl" class="lctl"></div><div id="rcCourt"></div></div><div class="panel" id="rcSide"></div></div>';
    B=HB.board($('#rcCourt'),42);B.tk.forEach(g=>{g.setAttribute('tabindex','0');g.setAttribute('role','button');});
    B.svg.addEventListener('pointerdown',down);B.svg.addEventListener('pointermove',move);['pointerup','pointercancel'].forEach(e=>B.svg.addEventListener(e,up));
    B.svg.addEventListener('keydown',keys);$('#rotations').addEventListener('click',click);
    $('#rotations').addEventListener('change',e=>{const L=HB.store(),t=e.target;
      if(t.id==='rcSet'){UI.set=t.value;UI.o=UI.kind==='off'?0:'top';stop();}
      else if(t.id==='rcMe')L.me=+t.value;
      else if(t.dataset.cast){const c=HB.cast(),s=t.dataset.cast,was=c[s],other=Object.keys(c).find(x=>x!==s&&c[x]===t.value);Object.assign(L.cast,c);if(t.value){if(other){if(was)L.cast[other]=was;else delete L.cast[other];}L.cast[s]=t.value;}else delete L.cast[s];}
      save();draw();const r=document.getElementById(t.id);if(r)r.focus();});
  }
  function draw(){
    if(!B)build();const L=HB.store(),s=sc();if(drag&&drag.pos)s.mine=drag.pos;const S=list();
    $('#rcCtl').innerHTML=`${seg('kind',UI.kind,[['def','Defense'],['off','Offense']],'Offense or defense')}<label>${UI.kind==='off'?'Offense':'Defense'}<select id="rcSet">${Object.entries(S).map(([k,x])=>`<option value="${k}" ${k===UI.set?'selected':''}>${x.n}</option>`).join('')}</select></label>${UI.kind==='def'?seg('o',UI.o,HB.ballsFor(UI.set),'Where the ball is'):`<div class="lseg steps" role="group" aria-label="Steps">${S[UI.set].f.map((f,i)=>`<button type="button" data-rc="o" data-v="${i}" aria-pressed="${i===UI.o}" aria-label="Step ${i+1}: ${f.t}">${i+1}</button>`).join('')}</div>`}`;
    const ink=[...(L.ink[s.key]||[]),...(drag&&drag.ink?[drag.ink]:[])].map(p=>`<polyline points="${p.map(q=>(+q[0]).toFixed(1)+','+(+q[1]).toFixed(1)).join(' ')}" fill="none" stroke="#12281f" stroke-width=".5" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
    B.draw({...s,names:names(),me:L.me,under:HB.overlay(B,s),over:ink});B.svg.style.touchAction=UI.draw?'none':'';if(!drag)side(s);
  }
  function side(s){
    const L=HB.store(),c=HB.cast(),i=L.me,nm=n=>HB.fname(c[n]),S=list()[UI.set],n=UI.kind==='off'?S.f.length:0,open=$('#rcCast')&&$('#rcCast').open;
    $('#rcSide').innerHTML=`<p class="empty">${S.d}</p><h3 class="lname">${UI.kind==='off'?`Step ${UI.o+1} of ${n}: ${s.title.toLowerCase()}`:s.title}</h3>
      <label>Show me what to do as<select id="rcMe">${HB.ROLE.map((x,k)=>`<option value="${k}" ${k===i?'selected':''}>${esc((nm(k)?nm(k)+', ':'')+x.toLowerCase())}</option>`).join('')}</select></label>
      <p class="ljob">${s.job(i)}</p>
      <div class="row">${UI.kind==='off'?`<button class="btn alt" type="button" data-rc="step" data-v="-1" ${UI.o?'':'disabled'}>Back</button><button class="btn ${UI.o<n-1?'go':'alt'}" type="button" data-rc="step" data-v="1" ${UI.o<n-1?'':'disabled'}>Next step</button>`:''}<button class="btn ${UI.kind==='def'?'go':'alt'}" type="button" data-rc="play">${UI.play?'Stop':UI.kind==='off'?'Run the play':'Move the ball around'}</button><button class="btn alt" type="button" data-rc="quiz">Quiz me</button></div>
      <p class="empty">${UI.kind==='def'?'Tap a white circle to pass them the ball. ':''}Tap one of your players to see their job.${PLR()?'':' Drag them to change the formation. It saves itself.'}</p>
      ${PLR()?'':`<div class="row"><button class="btn alt" type="button" data-rc="draw" aria-pressed="${UI.draw}">${UI.draw?'Stop drawing':'Draw on it'}</button>${L.forms[s.key]||L.ink[s.key]?'<button class="btn alt" type="button" data-rc="reset">Reset this one</button>':''}</div>
      <details id="rcCast" ${open?'open':''}><summary>Players on this court</summary><p class="empty">${state.players.length?'Filled in from your starting five. Change anyone here.':'Add players on the Roster tab to see names here. It works without them too.'}</p><div class="lcast">${HB.ROLE.map((x,k)=>`<label>${x}<select data-cast="${k}" id="cast${k}"><option value="">Not set</option>${state.players.map(q=>`<option value="${esc(q.id)}" ${c[k]===q.id?'selected':''}>${esc(pName(q))}</option>`).join('')}</select></label>`).join('')}</div></details>`}`;
  }
  const stop=()=>{clearTimeout(timer);UI.play=0;};
  const spotOf=i=>UI.set==='man'?HB.MAN[i]:['top','rw','lw','hp',UI.o==='lw'||UI.o==='lc'?'lc':'rc'][i];
  function down(e){if(drag||e.button)return;const u=B.pt(e);if(UI.play)stop();
    if(UI.draw){drag={ink:[u],id:e.pointerId};B.svg.setPointerCapture(e.pointerId);return;}
    const o=e.target.closest('.op'),g=e.target.closest('.tk');if(o&&UI.kind==='def'){UI.o=spotOf(+o.dataset.i);draw();return;}if(!g)return;const i=+g.dataset.i;if(PLR()){HB.store().me=i;save();draw();return;}
    const pos=sc().mine;drag={i,pos,from:u,o:[...pos[i]],id:e.pointerId,mv:false};B.svg.setPointerCapture(e.pointerId);}
  function move(e){if(!drag||e.pointerId!==drag.id)return;const u=B.pt(e);if(drag.ink){drag.ink.push(u);draw();return;}
    if(!drag.mv&&Math.hypot(u[0]-drag.from[0],u[1]-drag.from[1])<1.2)return;if(!drag.mv){drag.mv=true;B.tk[drag.i].classList.add('drag');}
    drag.pos[drag.i]=[HB.cl(drag.o[0]+u[0]-drag.from[0],1,49),HB.cl(drag.o[1]+u[1]-drag.from[1],-2,40)];draw();}
  function up(e){if(!drag||e.pointerId!==drag.id)return;const d=drag,L=HB.store(),ok=e.type==='pointerup',k=sc().key;drag=null;B.tk.forEach(g=>g.classList.remove('drag'));
    if(d.ink){if(ok&&d.ink.length>2){(L.ink[k]=L.ink[k]||[]).push(d.ink.map(p=>p.map(n=>+n.toFixed(1))));save();}}
    else if(!d.mv){if(ok){L.me=d.i;save();}}else if(ok){L.forms[k]=d.pos.map(p=>p.map(n=>+n.toFixed(1)));save();}draw();}
  function keys(e){const g=e.target.closest('.tk');if(!g)return;const i=+g.dataset.i,d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(e.key==='Enter'||e.key===' '){e.preventDefault();HB.store().me=i;save();draw();}
    if(d&&!PLR()){e.preventDefault();const s=sc();s.mine[i]=[HB.cl(s.mine[i][0]+d[0],1,49),HB.cl(s.mine[i][1]+d[1],-2,40)];HB.store().forms[s.key]=s.mine;save();draw();}}
  function play(){const seq=UI.kind==='off'?HB.OFF[UI.set].f.map((_,i)=>i):['top','rw','rc','rw','top','lw','lc'].concat(UI.set==='man'?['top']:['lw','hp','top']);let n=0;UI.play=1;UI.draw=false;
    const f=()=>{if(!UI.play||$('#rotations').hidden){stop();return;}UI.o=seq[n++];if(n>=seq.length)UI.play=0;draw();if(UI.play)timer=setTimeout(f,UI.kind==='off'?2400:1700);};f();if(innerWidth<900)$('#rcCourt').scrollIntoView({behavior:'smooth',block:'start'});}
  function click(e){const b=e.target.closest('[data-rc]');if(!b||b.disabled)return;const a=b.dataset.rc,v=b.dataset.v,L=HB.store(),k=sc().key;
    if(a==='play'){if(UI.play){stop();draw();}else play();return;}stop();
    if(a==='kind'){UI.kind=v;UI.set=v==='off'?'motion':'man';UI.o=v==='off'?0:'top';}else if(a==='o')UI.o=UI.kind==='off'?+v:v;else if(a==='step')UI.o=HB.cl(UI.o+ +v,0,HB.OFF[UI.set].f.length-1);
    else if(a==='draw')UI.draw=!UI.draw;else if(a==='reset'){delete L.forms[k];delete L.ink[k];save();toast('Back to the standard spots');}
    else if(a==='quiz'){showTab('quiz');QZ.start('spot');return;}
    draw();const again=[...document.querySelectorAll(`#rotations [data-rc="${a}"]`)].find(x=>x.dataset.v===v&&!x.disabled);if(again)again.focus({preventScroll:true});}
  return{draw,open(kind,set,o){stop();UI.kind=kind;UI.set=set;UI.o=o??(kind==='off'?0:'top');showTab('rotations');}};
})();
function renderRotations(){ if(!$('#rotations').hidden) RC.draw(); }
