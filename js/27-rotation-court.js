/* ---------- Learn: Rotations tab ----------
   Interactive court with your own players: every rotation, every phase, each player's job, overlap warnings,
   draggable formations, drawing, and a rally you can play step by step. */
const RC = (() => {
  const UI={k:0,ph:'receive',opt:'base',draw:false,play:0}; let B=null,drag=null,timer=null;const PLR=()=>document.body.classList.contains('as-player');   // players can look, coaches can change
  const key=()=>[VB.store().sys,UI.k,UI.ph,UI.opt].join('|');
  const layout=()=>VB.store().forms[key()]||VB.stock(VB.store().sys,UI.k,UI.ph,UI.opt);
  const names=()=>{const c=VB.cast(),o={};Object.keys(c).forEach(s=>o[s]=VB.fname(c[s]).slice(0,11));return o;};
  const seg=(a,cur,items,label)=>`<div class="lseg" role="group" aria-label="${label}">${items.map(([v,t,l])=>`<button type="button" data-rc="${a}" data-v="${v}" aria-pressed="${String(v)===String(cur)}"${l?` aria-label="${l}"`:''}>${t}</button>`).join('')}</div>`;
  const mySlot=()=>{const L=VB.store();if(L.me!=='L')return+L.me;const p=VB.ROTS.map(i=>VB.person(i,UI.k,UI.ph==='serve')).find(p=>p.lib);return p?p.i:null;};
  function build(){
    $('#rotations').innerHTML=`<div class="lrn-two"><div><div id="rcCtl" class="lctl"></div><div id="rcCourt"></div></div><div class="panel" id="rcSide"></div></div>`;
    B=VB.board($('#rcCourt'));B.tk.forEach(g=>{g.setAttribute('tabindex','0');g.setAttribute('role','button');});
    B.svg.addEventListener('pointerdown',down);B.svg.addEventListener('pointermove',move);['pointerup','pointercancel'].forEach(e=>B.svg.addEventListener(e,up));
    B.svg.addEventListener('keydown',keys);$('#rotations').addEventListener('click',click);
    $('#rcSide').addEventListener('change',e=>{const L=VB.store(),t=e.target;
      if(t.id==='rcMe')L.me=t.value==='L'?'L':+t.value;
      else if(t.id==='rcLib'){L.lib=t.checked;if(!L.lib&&L.me==='L')L.me=0;}
      else if(t.dataset.cast){const c=VB.cast(),s=t.dataset.cast,was=c[s],other=Object.keys(c).find(x=>x!==s&&c[x]===t.value);Object.assign(L.cast,c);if(t.value){if(other){if(was)L.cast[other]=was;else delete L.cast[other];}L.cast[s]=t.value;}else delete L.cast[s];}
      save();draw();const r=document.getElementById(t.id);if(r)r.focus();});
  }
  function draw(){
    if(!B)build();const L=VB.store(),sys=L.sys,{k,ph,opt}=UI,sv=ph==='serve',pos=drag&&drag.pos||layout(),me=mySlot();
    $('#rcCtl').innerHTML=`<div class="lrow"><span>Setter in</span>${seg('k',k,VB.ROTS.map(r=>[r,VB.setZ(r),'Setter in position '+VB.setZ(r)]),'Rotation')}</div>${seg('ph',ph,Object.entries(VB.PH),'Phase')}${VB.OPT[ph]?seg('opt',opt,VB.OPT[ph],ph==='attack'?'Who gets the set':'Where they attack from'):''}`;
    const bad=(sv||ph==='receive')?VB.overlaps(pos,k,sv):[],ov=VB.overlay(B,sys,k,ph,opt,pos);
    const ink=[...(L.ink[key()]||[]),...(drag&&drag.ink?[drag.ink]:[])].map(s=>`<polyline points="${s.map(p=>VB.X(+p[0]).toFixed(1)+','+VB.Y(+p[1]).toFixed(1)).join(' ')}" fill="none" stroke="#0b1b3a" stroke-width="1.400" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
    B.draw({pos,k,serving:sv,names:names(),me,under:ov.under,over:ov.over+bad.map(([a,b])=>VB.D.line(pos[a],pos[b])).join('')+ink});
    B.svg.style.touchAction=UI.draw?'none':'';if(!drag)side(bad,pos);
  }
  function side(bad,pos){
    const L=VB.store(),{k,ph,opt}=UI,sv=ph==='serve',c=VB.cast(),r=VB.SYS[L.sys].r,i=mySlot(),p=i===null?null:VB.person(i,k,sv),off=L.me!=='L'&&p&&p.lib;
    const nm=(s,role)=>VB.fname(c[s])||VB.ROLE[role],who=n=>{const q=VB.person(n,k,sv);return esc(nm(q.lib?'L':n,q.role));},role=L.me==='L'?'L':r[L.me];
    const opts=r.map((x,n)=>`<option value="${n}" ${L.me===n?'selected':''}>${esc((VB.fname(c[n])||'No player')+', '+VB.ROLE[x].toLowerCase())}</option>`).join('')+(L.lib?`<option value="L" ${L.me==='L'?'selected':''}>${esc((VB.fname(c.L)||'No player')+', libero')}</option>`:'');
    const lim=(sv||ph==='receive')&&p&&!off?VB.limits(i,k,sv):[];
    const pick=(s,x)=>`<label>${VB.ROLE[x]}<select data-cast="${s}" id="cast${s}"><option value="">Not set</option>${state.players.map(q=>`<option value="${esc(q.id)}" ${c[s]===q.id?'selected':''}>${esc((q.num!=null?'#'+q.num+' ':'')+q.name)}</option>`).join('')}</select></label>`;
    const castOpen=$('#rcCast')&&$('#rcCast').open;
    $('#rcSide').innerHTML=`<label>Show me what to do as<select id="rcMe">${opts}</select></label>
      ${bad.length?`<div class="lwarn" role="alert"><b>Overlap fault.</b> ${bad.map(([a,b,w])=>`${who(a)} has to be ${w} ${who(b)}.`).join(' ')}</div>`:''}
      <h3 class="lname">${esc(nm(L.me,role))}${p&&!off?`, position ${p.z}`:''}</h3>
      <p class="ljob">${off?`You\u2019re on the bench here. ${esc(nm('L','L'))} plays the back row for you. Use the time to watch their blockers.`:p?VB.jobText(i,L.sys,k,ph,opt,pos):'You\u2019re on the bench here. The middle is serving, so you go back in when your team loses the serve.'}</p>
      ${lim.length?`<div><b>Until the serve is hit</b><ul class="llist">${lim.map(([w,q])=>`<li>Stay ${w} <b>${who(q)}</b></li>`).join('')}</ul></div>`:''}
      <div class="row"><button class="btn go" type="button" data-rc="play">${UI.play?'Stop':'Play the rally'}</button>${PLR()?'':`<button class="btn alt" type="button" data-rc="draw" aria-pressed="${UI.draw}">${UI.draw?'Stop drawing':'Draw'}</button>`}${!PLR()&&(L.forms[key()]||L.ink[key()])?'<button class="btn alt" type="button" data-rc="reset">Reset this one</button>':''}<button class="btn alt" type="button" data-rc="quiz">Quiz me</button></div>
      <p class="empty">${PLR()?'Tap anyone to see their job. These are your team\u2019s formations.':'Tap a player to see their job. Drag anyone to change the formation, and it saves itself.'}</p>
      ${PLR()?'':`<div><b>System</b>${seg('sys',L.sys,[['51','5-1'],['62','6-2'],['42','4-2']],'System')}<p class="empty">${VB.SYS[L.sys].d}</p></div>`}
      ${PLR()?'':`<details id="rcCast" ${castOpen?'open':''}><summary>Players on this court</summary><p class="empty">${state.players.length?'Filled in from your starting lineup and roster. Change anyone here.':'Add players on the Roster tab to see names here. The court works without them.'}</p><div class="lcast">${r.map((x,n)=>pick(String(n),x)).join('')}${L.lib?pick('L','L'):''}</div><label class="ms-check"><input type="checkbox" id="rcLib" ${L.lib?'checked':''}> Libero plays back row for the middles</label></details>`}`;
  }
  const stop=()=>{clearTimeout(timer);UI.play=0;};
  function down(e){if(drag||e.button)return;const u=B.pt(e);if(UI.play)stop();
    if(UI.draw){drag={ink:[u],id:e.pointerId};B.svg.setPointerCapture(e.pointerId);return;}
    const g=e.target.closest('.tk');if(!g)return;if(PLR()){focus(+g.dataset.i);draw();return;}const i=+g.dataset.i,pos=layout().map(p=>[...p]);drag={i,pos,from:u,o:[...pos[i]],id:e.pointerId,mv:false};B.svg.setPointerCapture(e.pointerId);}
  function move(e){if(!drag||e.pointerId!==drag.id)return;const u=B.pt(e);if(drag.ink){drag.ink.push(u);draw();return;}
    if(!drag.mv&&Math.hypot(u[0]-drag.from[0],u[1]-drag.from[1])<.022)return;if(!drag.mv){drag.mv=true;B.tk[drag.i].classList.add('drag');}
    drag.pos[drag.i]=[VB.cl(drag.o[0]+u[0]-drag.from[0],0,1),VB.cl(drag.o[1]+u[1]-drag.from[1],.06,1.1)];draw();}
  function up(e){if(!drag||e.pointerId!==drag.id)return;const d=drag,L=VB.store(),ok=e.type==='pointerup';drag=null;B.tk.forEach(g=>g.classList.remove('drag'));
    if(d.ink){if(ok&&d.ink.length>2){(L.ink[key()]=L.ink[key()]||[]).push(d.ink.map(p=>p.map(n=>+n.toFixed(3))));save();}}
    else if(!d.mv){if(ok)focus(d.i);}else if(ok){L.forms[key()]=d.pos.map(p=>p.map(n=>+n.toFixed(3)));save();}draw();}
  function focus(i){VB.store().me=VB.person(i,UI.k,UI.ph==='serve').lib?'L':i;save();}
  function keys(e){const g=e.target.closest('.tk');if(!g)return;const i=+g.dataset.i,d={ArrowLeft:[-.02,0],ArrowRight:[.02,0],ArrowUp:[0,-.02],ArrowDown:[0,.02]}[e.key];
    if(e.key==='Enter'||e.key===' '){e.preventDefault();focus(i);draw();}
    if(d&&!PLR()){e.preventDefault();const pos=layout().map(p=>[...p]);pos[i]=[VB.cl(pos[i][0]+d[0],0,1),VB.cl(pos[i][1]+d[1],.06,1.1)];VB.store().forms[key()]=pos;save();draw();}}
  function play(){const seq=UI.ph==='serve'?[['serve','base'],['defend','base'],['defend','l'],['attack','base'],['attack','o']]:[['receive','base'],['attack','base'],['attack','o'],['defend','base'],['defend','l']];let n=0;UI.play=1;UI.draw=false;
    const f=()=>{if(!UI.play||$('#rotations').hidden){stop();return;}[UI.ph,UI.opt]=seq[n++];if(n>=seq.length)UI.play=0;draw();if(UI.play)timer=setTimeout(f,1900);};f();if(innerWidth<900)$('#rcCtl').scrollIntoView({behavior:'smooth',block:'start'});}
  function click(e){const b=e.target.closest('[data-rc]');if(!b)return;const a=b.dataset.rc,v=b.dataset.v,L=VB.store();
    if(a!=='play')stop();
    if(a==='sys'){L.sys=v;save();}else if(a==='k')UI.k=+v;else if(a==='ph'){UI.ph=v;UI.opt='base';}else if(a==='opt')UI.opt=v;
    else if(a==='play'){if(UI.play)stop();else{play();return;}}else if(a==='draw')UI.draw=!UI.draw;
    else if(a==='reset'){delete L.forms[key()];delete L.ink[key()];save();if(typeof toast==='function')toast('Back to the standard formation');}
    else if(a==='quiz'){showTab('quiz');QZ.start('spot');return;}
    draw();const again=[...document.querySelectorAll(`#rotations [data-rc="${a}"]`)].find(x=>x.dataset.v===v);if(again)again.focus({preventScroll:true});}
  return{draw,open(k,ph,opt){stop();UI.k=k;UI.ph=ph||'receive';UI.opt=opt||'base';showTab('rotations');}};
})();
function renderRotations(){ if(!$('#rotations').hidden) RC.draw(); }
