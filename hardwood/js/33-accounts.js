/* ---------- Accounts ----------
   Coaches: the whole team is saved to their account and shared between their devices.
   Players: only their own stats, the shared lineup, and their own to-do list and quiz results ever reach their device.
   The database decides who gets what (accounts/setup.sql). Hiding tabs here is only for tidiness, not protection. */
const AC = (() => {
  const C=window.HARDWOOD_CLOUD||{},on=!!(C.url&&C.key&&window.supabase),PL=document.body.classList.contains('as-player');
  const RECOVER=/type=recovery/.test(location.hash);   // read before the client clears the address
  const sb=on?supabase.createClient(C.url,C.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'implicit',storageKey:'hardwood-session'}}):null;
  const LK={who:'hardwood-who',meta:'hardwood-cloud',solo:'hardwood-solo'},get=k=>{try{return JSON.parse(localStorage.getItem(k));}catch(e){return null;}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}},rm=k=>{try{localStorage.removeItem(k);}catch(e){}};
  let me=null,user=null,status='',timer=null,busy=null,frozen=false,info=null,sent={};
  const MSG={signin:'Please sign in again.',wait:'Too many tries. Wait an hour, then try again.',code:'That code isn\u2019t right, or it has already been used. Ask your coach for a new one.',already:'You\u2019re already on that team.',forbidden:'Your account doesn\u2019t have access to that.',conflict:'This team was changed on another device.',taken:'That player already has an account.',player:'Save the roster first, then try again.',size:'This team is too large to save online. Try removing some photos.',limit:'You\u2019ve reached the limit of 20 teams.',offline:'You\u2019re offline. Try again when you\u2019re connected.'};
  const uuid=()=>crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(+c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>+c/4).toString(16));
  async function rpc(f,a){let r;try{r=await sb.rpc(f,a);}catch(e){return{error:'offline'};}if(r.error)return{error:/fetch|network|load failed/i.test(r.error.message||'')?'offline':r.status===401?'signin':'server',detail:r.error.message};return r.data||{};}
  const say=r=>MSG[r.error]||'Something went wrong. Try again in a minute.';
  const meta=()=>{const m=get(LK.meta)||{};m.revs=m.revs||{};m.dirty=m.dirty||[];return m;};
  function setStatus(s){status=s;document.querySelectorAll('.ac-status').forEach(e=>e.textContent=s);}

  /* ----- sign-in screen ----- */
  function gate(view='in',note=''){
    let g=$('#gate');if(!g){g=document.createElement('div');g.id='gate';document.body.append(g);g.addEventListener('submit',submit);g.addEventListener('click',e=>{const b=e.target.closest('[data-gate]');if(!b)return;const v=b.dataset.gate;if(v==='solo'){put(LK.solo,1);close();}else if(v==='out')signOut(true);else gate(v);});}
    document.body.classList.add('gated');const F=(id,l,t,x='')=>`<label>${l}<input id="${id}" type="${t}" required ${x}></label>`;
    const V={in:['Sign in',F('gE','Email','email','autocomplete="email"')+F('gP','Password','password','autocomplete="current-password"'),'Sign in',`<button type="button" data-gate="up">Create an account</button><button type="button" data-gate="forgot">Forgot your password?</button>`],
      up:['Create an account',F('gE','Email','email','autocomplete="email"')+F('gP','Password, at least 8 characters','password','autocomplete="new-password" minlength="8"')+F('gC','Code from your coach','text','autocomplete="off" autocapitalize="characters" maxlength="12"'),'Create account',`<p>Starting a new team as its coach? Use your coach setup code.</p><button type="button" data-gate="in">I already have an account</button>`],
      join:['Join your team',F('gC','Code from your coach','text','autocomplete="off" autocapitalize="characters" maxlength="12"'),'Join',`<p>Your code connects you to your spot on the roster.</p><button type="button" data-gate="out">Use a different account</button>`],
      forgot:['Reset your password',F('gE','Email','email','autocomplete="email"'),'Email me a link',`<p><b>Players:</b> ask your coach to reset your sign-in instead. It\u2019s faster, and you keep all your progress.</p><button type="button" data-gate="in">Back to sign in</button>`],
      newpass:['Choose a new password',F('gP','New password, at least 8 characters','password','autocomplete="new-password" minlength="8"'),'Save password','']}[view];
    g.dataset.v=view;g.innerHTML=`<form class="gcard"><p class="glogo">Hardwood <a class="gswap" href="../index.html">Switch to Courtside</a></p><h1>${V[0]}</h1>${V[1]}<p class="gmsg" role="alert">${esc(note)}</p><button class="btn go" id="gGo">${V[2]}</button><div class="glinks">${V[3]}</div>${view==='in'?'<div class="glinks gsolo"><button type="button" data-gate="solo">Use Hardwood without an account on this device</button></div>':''}</form>`;const f=g.querySelector('input');if(f)f.focus();
  }
  function close(){const g=$('#gate');if(g)g.remove();document.body.classList.remove('gated');}
  async function submit(e){e.preventDefault();const v=$('#gate').dataset.v,b=$('#gGo'),m=document.querySelector('.gmsg'),val=i=>$('#'+i)?$('#'+i).value.trim():'',pw=$('#gP')?$('#gP').value:'',err=t=>{m.textContent=t;b.disabled=false;};b.disabled=true;m.textContent='';
    const net=x=>/fetch|network|load failed/i.test(x.message||'')?MSG.offline:null;
    if(v==='in'){const r=await sb.auth.signInWithPassword({email:val('gE'),password:pw});if(r.error)return err(net(r.error)||(/invalid/i.test(r.error.message)?'That email and password don\u2019t match.':r.error.message));rm(LK.solo);await start(r.data.user);}
    else if(v==='up'){const c=val('gC'),r=await sb.auth.signUp({email:val('gE'),password:pw});if(r.error)return err(net(r.error)||(/already/i.test(r.error.message)?'That email already has an account. Sign in instead.':r.error.message));
      if(!r.data.session)return err('Check your email for a link to confirm your account, then sign in and enter your code.');rm(LK.solo);user=r.data.user;const j=await rpc('hw_join',{p_code:c});if(j.error){gate('join','Your account is ready, but '+say(j).replace(/^./,x=>x.toLowerCase()));return;}await start(r.data.user);}
    else if(v==='join'){const j=await rpc('hw_join',{p_code:val('gC')});if(j.error)return err(say(j));await start(user);}
    else if(v==='forgot'){const r=await sb.auth.resetPasswordForEmail(val('gE'),{redirectTo:location.origin+location.pathname});if(r.error&&net(r.error))return err(MSG.offline);gate('in','If that email has an account, a link is on its way.');}
    else if(v==='newpass'){const r=await sb.auth.updateUser({password:pw});if(r.error)return err(r.error.message);close();if(typeof toast==='function')toast('Password saved');await start(r.data.user);}
  }

  /* ----- after sign-in ----- */
  async function start(u){
    user=u;const r=await rpc('hw_me');if(r.error){if(r.error==='offline'){close();offline();return;}if(r.error==='signin'){await sb.auth.signOut({scope:'local'});gate('in',MSG.signin);return;}gate('in',say(r));return;}
    me=r;const asP=r.teams.find(t=>t.role==='player'),coachTeams=r.teams.filter(t=>t.role==='coach');
    if(r.coach||coachTeams.length)return startCoach(coachTeams);if(asP)return startPlayer();if(PL){wipePlayer();location.reload();return;}gate('join');
  }
  function offline(){setStatus('Offline. Changes save here and sync later.');if(PL)playerScreens();}

  /* ----- players ----- */
  function mergeLearn(a,b){const o={quiz:{...(a.quiz||{})},done:{...(b.done||{}),...(a.done||{})},todo:{...(b.todo||{})}};Object.entries(b.quiz||{}).forEach(([q,v])=>{const w=o.quiz[q];if(!w||(v[1]||0)>(w[1]||0))o.quiz[q]=v;});Object.entries(a.todo||{}).forEach(([d,v])=>{const w=o.todo[d];if(!w||(v.done||[]).length+(v.wk||[]).length+(v.q||0)>=(w.done||[]).length+(w.wk||[]).length+(w.q||0))o.todo[d]=v;});return o;}
  async function startPlayer(){
    const h=await rpc('hw_player_home');if(h.error){if(h.error==='offline'){close();offline();return;}if(PL){wipePlayer();location.reload();}return;}
    const who=get(LK.who),same=PL&&who&&who.uid===user.id,old=same?state:{learn:{}},L=old.learn||{},id=h.player_key,pk=h.stats||{v:1,p:{id,name:'Player',num:null,pos:'Small forward'},matches:[],att:[0,0],focus:'',gone:true};
    const mine=mergeLearn({quiz:(L.quiz||{})[id],done:(L.done||{})[id],todo:(L.todo||{})[id]},mergeLearn(h.learning||{},pk.learn||{})),sl=(h.shared||{}).learn||{};
    const S={players:(h.shared||{}).players||[],lineup:(h.shared||{}).lineup||[null,null,null,null,null],guideSeen:true,feedback:false,teams:{list:[{id:'t1',name:h.name}],active:'t1',store:{}},pack:pk,shared:h.shared||{},
      learn:{forms:sl.forms||{},ink:sl.ink||{},cast:sl.cast||{},me:same?L.me:undefined,quiz:{[id]:mine.quiz},done:{[id]:mine.done},todo:{[id]:mine.todo}}};
    if(!same){try{localStorage.setItem('hardwood-p',JSON.stringify(S));}catch(e){}put(LK.who,{role:'player',uid:user.id,team:h.team,pid:id});location.reload();return;}
    put(LK.who,{role:'player',uid:user.id,team:h.team,pid:id});
    if(state.learn.me===undefined||!same)delete S.learn.me;const D=DEFAULTS();Object.keys(state).forEach(k=>delete state[k]);Object.assign(state,D,S);HB.store();localSave();close();playerScreens();setStatus('Up to date');queue();RM.check();
  }
  const DEFAULTS=()=>({customDrills:[],hiddenDrills:[],favoriteDrills:[],gameInfo:{},practicePlans:[],seasonMatches:[],board:{},strokes:[],ratings:{},ratingLog:[],savedLineups:[],activeLineupId:null,schedule:[],game:freshGame(),gameSet:{...HS_RULES},subPlan:{},simRatings:[],boardView:'half',pm:state.pm,practiceMatches:[],savedTeams:[],focus:{}});
  const wipePlayer=()=>{rm('hardwood-p');rm(LK.who);};
  function playerScreens(){
    const w=get(LK.who);if(!w||!state.pack)return;const id=w.pid;QZ.setWho(id);
    /* first time: start the Sets tab on their own spot */
    if(!state.learn.placed){const c=HB.cast(),s=Object.keys(c).find(x=>c[x]===id);if(s!==undefined)state.learn.me=+s;else{const i=HB.ROLE.indexOf(state.pack.p.pos);if(i>=0)state.learn.me=i;}state.learn.placed=1;}
    $('#teamSide').innerHTML='';const t=TABS.find(([x])=>!$('#'+x).hidden);showTab(t&&PAGES.includes(t[0])?t[0]:'today');
  }
  const PAGES=['today','mystats','lessons','rotations','quiz','account'];
  function renderPlayer(id){if(!state.pack)return;if(id==='today'){if(state.pack.gone){$('#today').innerHTML='<div class="panel"><h2>You\u2019re not on the roster right now</h2><p>Ask your coach to add you back. Your lessons and quizzes still work.</p></div>';return;}PH.drawToday($('#today'),state.pack,state.shared||{},false);localSave();}if(id==='mystats')PH.drawStats($('#mystats'),state.pack);}
  async function pushLearning(){const w=get(LK.who);if(!w||!state.learn)return;const id=w.pid,d={quiz:state.learn.quiz[id]||{},done:state.learn.done[id]||{},todo:(state.learn.todo||{})[id]||{}},j=JSON.stringify(d);if(sent.l===j)return{ok:true};const r=await rpc('hw_save_learning',{p_team:w.team,p_data:d});if(r.ok)sent.l=j;return r;}

  /* ----- coaches ----- */
  const teamOf=id=>state.teams.list.find(t=>t.id===id),snapOf=t=>t.id===state.teams.active?teamSnapshot():state.teams.store[t.id]||{};
  const empty=S=>!(S.players||[]).length&&!(S.seasonMatches||[]).length;
  async function startCoach(cloud){
    put(LK.who,{role:'coach',uid:user.id});let m=meta(),T=state.teams,reload=false;
    if(m.uid&&m.uid!==user.id){/* another coach was signed in here */m={uid:user.id,revs:{},dirty:[]};}m.uid=user.id;
    const local=T.list.filter(t=>!t.cloud||!cloud.some(c=>c.id===t.cloud)),real=local.filter(t=>!empty(snapOf(t)));
    const gone=real.filter(t=>t.cloud&&m.revs[t.cloud]),fresh=real.filter(t=>!gone.includes(t));
    let keep=fresh;if(cloud.length&&fresh.length&&!await ask(`This device has ${fresh.length===1?'a team':fresh.length+' teams'} that ${fresh.length===1?'isn\u2019t':'aren\u2019t'} in your account: ${fresh.map(t=>t.name).join(', ')}`,'Add to my account','Remove from this device'))keep=[];
    const next=[];
    for(const c of cloud){const t=T.list.find(t=>t.cloud===c.id);if(t&&(m.dirty.includes(c.id)||m.revs[c.id]===c.rev)){next.push(t);if(m.dirty.includes(c.id)&&m.revs[c.id]!==c.rev){const mine=await ask(`${t.name} was changed on another device, and this device has changes that weren\u2019t saved online`,'Keep this device\u2019s version','Use the online version');if(mine)m.revs[c.id]=c.rev;else m.dirty=m.dirty.filter(x=>x!==c.id);}if(m.dirty.includes(c.id)||m.revs[c.id]===c.rev)continue;next.pop();}
      const r=await rpc('hw_load_team',{p_team:c.id});if(r.error){if(t)next.push(t);continue;}const id=t?t.id:'c'+c.id.slice(0,8);T.store[id]=r.data;m.revs[c.id]=r.rev;next.push({id,name:r.name,cloud:c.id});if(id===T.active||t&&t.id===T.active)reload=true;}
    keep.forEach(t=>{if(!t.cloud||gone.includes(t))t.cloud=uuid();next.push(t);if(!m.dirty.includes(t.cloud))m.dirty.push(t.cloud);});
    if(!next.length){const t=T.list[0];t.cloud=t.cloud||uuid();next.push(t);}
    const ids=next.map(t=>t.id),act=ids.includes(T.active)?T.active:next[0].id;
    if(act!==T.active||reload){Object.keys(state).forEach(k=>{if(!TEAM_GLOBAL.includes(k))delete state[k];});Object.assign(state,T.store[act]||{});delete T.store[act];T.active=act;reload=true;}
    Object.keys(T.store).forEach(k=>{if(!ids.includes(k))delete T.store[k];});T.list=next;put(LK.meta,m);localSave();
    if(reload){frozen=true;location.reload();return;}
    close();renderTeams();setStatus('Saved online');document.body.classList.add('signed-in');refreshAccounts();queue(0);
  }
  function ask(q,yes,no){return new Promise(res=>{close();const d=document.createElement('div');d.className='pm-modal';d.style.zIndex=400;d.innerHTML=`<div class="ms-panel" role="alertdialog" aria-label="${esc(q)}"><p class="ms-prompt"><b>${esc(q)}.</b></p><div class="ms-buttons"><button type="button" class="btn">${yes}</button><button type="button" class="btn alt">${no}</button></div></div>`;const[b,c]=d.querySelectorAll('button');b.onclick=()=>{d.remove();res(true);};c.onclick=()=>{d.remove();res(false);};document.body.append(d);b.focus();});}
  let ready=false;   // ignore the housekeeping saves the app makes while it loads
  function mark(){const w=get(LK.who);if(!on||!ready||PL||!w||w.role!=='coach')return;const t=teamOf(state.teams.active),m=meta();if(!t.cloud){t.cloud=uuid();localSave();}if(!m.dirty.includes(t.cloud)){m.dirty.push(t.cloud);put(LK.meta,m);}}
  async function push(){
    if(PL)return pushLearning();if(!me)return meta().dirty.length?{error:'offline'}:{ok:true};
    for(const cid of [...meta().dirty]){const t=state.teams.list.find(x=>x.cloud===cid);let m=meta();if(!t){m.dirty=m.dirty.filter(x=>x!==cid);put(LK.meta,m);continue;}
      const S=JSON.parse(JSON.stringify(snapOf(t))),stats={};(S.players||[]).forEach(p=>stats[p.id]=PH.pack(S,p.id));const sh=PH.shared(S),body=JSON.stringify([t.name,S]);
      m.dirty=m.dirty.filter(x=>x!==cid);put(LK.meta,m);if(sent[cid]===body)continue;setStatus('Saving\u2026');
      const r=await rpc('hw_save_team',{p_team:cid,p_name:t.name,p_data:S,p_shared:sh,p_stats:stats,p_rev:m.revs[cid]??null});m=meta();
      if(r.ok){m.revs[cid]=r.rev;sent[cid]=body;put(LK.meta,m);continue;}
      if(r.error==='forbidden'&&!m.revs[cid]&&me.coach){/* a backup from someone else's account: save it as a new team */t.cloud=uuid();m.dirty.push(t.cloud);put(LK.meta,m);localSave();return push();}
      if(!m.dirty.includes(cid))m.dirty.push(cid);put(LK.meta,m);
      if(r.error==='conflict'){const mine=await ask(`${t.name} was changed on another device`,'Keep this device\u2019s version','Use the online version');m=meta();if(mine){m.revs[cid]=r.rev;put(LK.meta,m);return push();}m.dirty=m.dirty.filter(x=>x!==cid);delete m.revs[cid];put(LK.meta,m);frozen=true;location.reload();return{error:'conflict'};}
      setStatus(r.error==='offline'?'Offline. Changes save here and sync later.':say(r));return r;}
    setStatus('Saved online');return{ok:true};
  }
  function queue(ms=4000){if(!on||!user)return;clearTimeout(timer);timer=setTimeout(flush,ms);}
  async function flush(){clearTimeout(timer);while(busy)await busy;busy=push();let r;try{r=await busy;}finally{busy=null;}if(r&&r.error==='offline')queue(30000);return r;}
  onSave=()=>{if(frozen||!on)return;mark();queue();};

  async function signOut(force){
    if(PL&&typeof RM!=='undefined')await RM.forget();
    if(user&&!force){setStatus('Saving\u2026');const r=await flush();if(r&&r.error){const go=await ask('Your latest changes aren\u2019t saved online yet, so signing out now would lose them','Stay signed in','Sign out and lose them');if(go)return;}}
    frozen=true;await sb.auth.signOut({scope:'local'}).catch(()=>{});
    /* a team that was never in an account stays on the device */if((get(LK.who)||{}).role==='coach')rm('hardwood');['hardwood-p','hardwood-sub','hardwood-session',LK.who,LK.meta,LK.solo,'hardwood-remind'].forEach(rm);location.href=location.pathname;
  }

  /* ----- account page, for everyone ----- */
  function renderAccount(){const h=$('#account');if(!on){h.innerHTML='';return;}
    h.innerHTML=user?`<div class="panel"><h2>Your account</h2><p>${esc(user.email||'')}</p><p class="empty">${PL?`${esc(state.teams.list[0].name)}. You can see your own stats. Your coaches can see everyone\u2019s, plus your quiz results and to-do list.`:'You\u2019re signed in as a coach.'}</p><p class="empty ac-status" role="status">${esc(status)}</p><div class="row"><button type="button" class="btn" data-ac="out">Sign out</button></div><p class="empty">Signing out also clears this device, so the next person can\u2019t see your information.</p></div>
      <div class="panel"><h2>Delete account</h2><p class="empty">${PL?'This removes your sign-in, quiz results and to-do history. Your coach keeps the team\u2019s game stats.':'This removes your sign-in and permanently deletes every team you created, for all coaches and players on it.'}</p><button type="button" class="btn del" data-ac="del">Delete my account</button></div>`
      :`<div class="panel"><h2>Account</h2><p>You\u2019re using Hardwood without an account. Everything is saved on this device only.</p><button type="button" class="btn go" data-ac="gate">Sign in or create an account</button></div>`;}

  /* ----- Roster > Player accounts ----- */
  const code=c=>c.slice(0,4)+'-'+c.slice(4),link=()=>location.origin+location.pathname;
  const invite=(p,c)=>`${p?p.name.split(' ')[0]+', here\u2019s':'Here\u2019s'} your Hardwood sign-up for ${curTeam().name}.\n${link()}\nTap \u201cCreate an account\u201d and use this code: ${code(c)}\nIt works once and is only for you.`;
  function renderAccounts(){
    const h=$('#acPanel');if(!h)return;const live=on&&me&&!PL,M=info&&info.members||[],K=info&&info.codes||[];
    h.innerHTML=`<h2>Player accounts</h2>${on?live?'<p class="empty">Each player gets their own code. It connects them to their roster spot, so they see their own stats and nobody else\u2019s.</p>':'<p>Sign in as a coach to give players accounts.</p><button type="button" class="btn go" data-ac="gate">Sign in</button>':'<p>Accounts aren\u2019t turned on yet. Follow <b>accounts/SETUP.md</b> in the Hardwood folder, then players can sign in and see only their own stats. You can preview each player\u2019s screen now.</p>'}
      <label class="ms-check"><input type="checkbox" id="acRate" ${state.shareRatings?'checked':''}> Show players the drill ratings you give them</label>
      ${state.players.length?`<div class="aclist">${state.players.map(p=>{const m=M.find(x=>x.player_key===p.id),c=K.find(x=>x.player_key===p.id);return`<div class="acrow"><div><b>${esc((p.num!=null?'#'+p.num+' ':'')+p.name)}</b><span class="empty">${live?m?`${esc(m.email)}. ${PH.daysThisWeek(p.id)} active days this week`:c?`Code: <b class="accode">${code(c.code)}</b>`:'No account yet':''}</span></div>
        <div class="row">${live?m?`<button type="button" class="btn alt" data-ac="reset" data-u="${esc(m.id)}" data-p="${esc(p.id)}">Reset sign-in</button>`:c?`<button type="button" class="btn alt" data-ac="copy" data-p="${esc(p.id)}">Copy invite</button>`:`<button type="button" class="btn" data-ac="make" data-p="${esc(p.id)}">Make a code</button>`:''}<button type="button" class="btn alt" data-ph="preview" data-pid="${esc(p.id)}">See their home screen</button></div>
        <label>Note on their to-do list<input data-focus="${esc(p.id)}" id="fo-${esc(p.id)}" maxlength="200" value="${esc(state.focus[p.id]||'')}" placeholder="e.g. Call every ball this week"></label></div>`;}).join('')}</div>`:'<p class="empty">Add players first.</p>'}
      ${live?`<h3>Coaches</h3>${M.filter(m=>m.role==='coach').map(m=>`<p>${esc(m.email)}${m.me?' (you)':info.owner?` <button type="button" class="btn alt" data-ac="rmcoach" data-u="${esc(m.id)}">Remove</button>`:''}</p>`).join('')}<div class="row"><button type="button" class="btn alt" data-ac="coach">Invite another coach</button></div><p class="empty">Coaches can see everyone\u2019s stats, so only invite people who should.</p>`:''}<p class="empty" id="acMsg" role="status"></p>`;
  }
  async function refreshAccounts(){const t=curTeam();if(!me||PL||!t.cloud||!meta().revs[t.cloud]){renderAccounts();return;}const r=await rpc('hw_accounts',{p_team:t.cloud});if(r.error)return;info=r;const L=HB.store();
    Object.entries(r.learning).forEach(([id,d])=>{if(!player(id)||!d||typeof d!=='object')return;const c=clean(d),x=mergeLearn({quiz:L.quiz[id],done:L.done[id],todo:(L.todo||{})[id]},c);L.quiz[id]=x.quiz;L.done[id]=x.done;(L.todo=L.todo||{})[id]=x.todo;});localSave();renderAccounts();}
  /* results come from players' devices, so keep only the shapes we expect */
  function clean(d){const q={},dn={},td={},n=v=>Math.max(0,Math.min(1e5,Math.trunc(+v)||0));Object.entries(d.quiz||{}).slice(0,600).forEach(([k,v])=>{if(/^[\w-]{1,40}$/.test(k)&&Array.isArray(v))q[k]=[n(v[0]),n(v[1]),v[2]?1:0];});Object.keys(d.done||{}).forEach(k=>{if(LESSONS.some(l=>l.id===k)||VIDEOS.some(v=>v.id===k))dn[k]=1;});Object.entries(d.todo||{}).slice(-60).forEach(([k,v])=>{if(/^\d{4}-\d\d-\d\d$/.test(k)&&v)td[k]={done:(Array.isArray(v.done)?v.done:[]).slice(0,10).map(x=>String(x).replace(/\W/g,'').slice(0,20)),q:n(v.q),wk:(Array.isArray(v.wk)?v.wk:[]).slice(0,12).map(n)};});return{quiz:q,done:dn,todo:td};}
  const note=t=>{const m=$('#acMsg');if(m)m.textContent=t;};
  async function clip(t,ok){try{await navigator.clipboard.writeText(t);note(ok);}catch(e){note('Copy this: '+t);}}
  document.addEventListener('click',async e=>{const b=e.target.closest('[data-ac]');if(!b||b.disabled)return;const a=b.dataset.ac,p=b.dataset.p,cid=on&&!PL&&me?curTeam().cloud:null;
    if(a==='gate'){rm(LK.solo);gate('in');}
    else if(a==='out')signOut();
    else if(a==='del'){if(await ask(PL?'Delete your account? This can\u2019t be undone':'Delete your account and every team you created? This can\u2019t be undone','Keep my account','Delete it'))return;frozen=true;const r=await rpc('hw_delete_me');if(r.error){frozen=false;setStatus(say(r));return;}signOut(true);}
    else if(a==='make'||a==='coach'){b.disabled=true;await flush();const r=await rpc('hw_make_code',{p_team:cid,p_role:a==='make'?'player':'coach',p_player:p||null});await refreshAccounts();if(r.error)note(say(r));else if(a==='coach')clip(invite(null,r.code),'Coach invite copied. Send it to that coach only: whoever uses it can see the whole team.');else clip(invite(player(p),r.code),`Invite for ${player(p).name} copied. Send it to them privately.`);}
    else if(a==='copy'){const c=info.codes.find(x=>x.player_key===p);clip(invite(player(p),c.code),`Invite for ${player(p).name} copied. Send it to them privately.`);}
    else if(a==='reset'||a==='rmcoach'){if(await ask(a==='reset'?`Reset ${player(p).name}\u2019s sign-in? They\u2019ll sign up again with a new code and keep all their progress`:'Remove this coach from the team',a==='reset'?'Cancel':'Keep them',a==='reset'?'Reset it':'Remove'))return;const r=await rpc('hw_remove_member',{p_team:cid,p_user:b.dataset.u});if(!r.error&&a==='reset')await rpc('hw_make_code',{p_team:cid,p_role:'player',p_player:p});await refreshAccounts();note(r.error?say(r):a==='reset'?'Done. Send them the new invite.':'Removed.');}
  });
  document.addEventListener('change',e=>{const t=e.target;if(t.id==='acRate'){state.shareRatings=t.checked;save();}if(t.dataset.focus){const v=t.value.trim();if(v)state.focus[t.dataset.focus]=v;else delete state.focus[t.dataset.focus];save();}});

  /* ----- wire into the app ----- */
  {const d=document.createElement('div');d.className='panel';d.id='acPanel';d.innerHTML='<h2>Player accounts</h2>';document.querySelector('#roster .team-panel').after(d);SUBTABS.roster.splice(2,0,['Player accounts',['Player accounts']]);const bar=document.querySelector('#roster .subtabs');bar.children[1].insertAdjacentHTML('afterend','<button type="button" role="tab" data-sub="Player accounts">Player accounts</button>');bar.addEventListener('click',e=>{if(e.target.dataset.sub==='Player accounts'){renderAccounts();refreshAccounts();}});showSub('roster',subMemory().roster||(state.players.length?'Roster':'Add players'));renderAccounts();}
  {const _s=showTab;showTab=function(id){if(PL&&!PAGES.includes(id))id='today';_s(id);if(PL)renderPlayer(id);if(id==='account')renderAccount();if(id==='roster'&&!PL)renderAccounts();document.body.classList.toggle('learn-on',['lessons','rotations','quiz','today','mystats','account'].includes(id));};}
  {const _r=renderBackupBanner;renderBackupBanner=function(){if(on&&user){const b=$('#backupBanner');if(b)b.remove();return;}return _r.apply(this,arguments);};}
  {const _d=$('#teamDel').onclick;$('#teamDel').onclick=async()=>{const t=curTeam(),armed=Date.now()-teamDelArm<=4000&&state.teams.list.length>1;if(armed&&me&&t.cloud&&meta().revs[t.cloud]){const r=await rpc('hw_delete_team',{p_team:t.cloud});if(r.error){teamMsg(r.error==='forbidden'?'Only the coach who created this team can delete it.':say(r));return;}const m=meta();delete m.revs[t.cloud];m.dirty=m.dirty.filter(x=>x!==t.cloud);put(LK.meta,m);}_d();};}
  if(!on)document.body.classList.add('no-cloud');
  async function boot(){if(!on)return;
    let recovery=RECOVER;sb.auth.onAuthStateChange(ev=>{if(ev==='PASSWORD_RECOVERY'){recovery=true;gate('newpass');}});
    if(!get(LK.solo)&&!get(LK.who))gate('in');if(PL)playerScreens();
    let s=null,er=null;try{const r=await sb.auth.getSession();s=r.data.session;er=r.error;}catch(e){er=e;}
    if(recovery){gate('newpass');return;}
    if(!s){if(get(LK.who)&&(er||!navigator.onLine)){offline();return;}if(PL){wipePlayer();location.reload();return;}if(get(LK.who)){/* a coach whose sign-in ended */gate('in',MSG.signin);return;}return;}
    await start(s.user);
  }
  window.addEventListener('load',()=>{setTimeout(()=>ready=true,300);boot();});
  let lastPull=Date.now();document.addEventListener('visibilitychange',async()=>{if(!on||!user)return;if(document.hidden){flush();return;}if(Date.now()-lastPull<60000)return;lastPull=Date.now();if(PL)startPlayer();else{await flush();const r=await rpc('hw_me');const t=curTeam(),c=!r.error&&r.teams.find(x=>x.id===t.cloud);if(c&&c.rev!==meta().revs[t.cloud]&&!meta().dirty.length)start(user);else refreshAccounts();}});
  window.addEventListener('online',()=>{if(user&&(me||PL))queue(0);else if(get(LK.who))boot();});
  return{on,flush,rpc,refresh:refreshAccounts,get status(){return status;},get me(){return me;},clean,PL};
})();
