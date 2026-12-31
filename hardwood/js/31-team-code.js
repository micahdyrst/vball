/* ----- team code: roster, lineup and formations as text, with no stats, photos or quiz results -----
   Loading one always makes a new team, so nothing you have is replaced. */
const TeamCode = (() => {
  const enc=s=>btoa(Array.from(new TextEncoder().encode(s),c=>String.fromCharCode(c)).join('')),dec=s=>new TextDecoder().decode(Uint8Array.from(atob(s),c=>c.charCodeAt(0)));
  function make(){ const L=HB.store(),ix=id=>{const i=state.players.findIndex(p=>p.id===id);return i<0?null:i;};
    return 'HARDWOOD1.'+enc(JSON.stringify({n:curTeam().name,p:state.players.map(p=>[p.name,p.num??null,p.pos]),l:state.lineup.map(ix),c:Object.fromEntries(Object.entries(L.cast).map(([k,v])=>[k,ix(v)])),f:L.forms,i:L.ink})); }
  function read(t){ const m=t.replace(/\s/g,'').match(/^HARDWOOD1\.(.+)$/); if(!m) throw new Error('code'); const o=JSON.parse(dec(m[1])); if(!Array.isArray(o.p)) throw new Error('code');
    const stamp=Date.now(),num=v=>Number.isFinite(+v)?+v:0,xy=q=>[num(q&&q[0]),num(q&&q[1])],K=/^(off|def)\|\w{2,8}\|(\d|top|rw|rc|lw|lc|hp)$/;
    const players=o.p.slice(0,60).filter(Array.isArray).map((p,i)=>({id:'p'+stamp+'_'+i,name:String(p[0]||'Player').slice(0,60),num:p[1]===null||p[1]===''||!Number.isFinite(+p[1])?null:Math.max(0,Math.min(99,Math.trunc(+p[1]))),pos:POSITIONS.includes(p[2])?p[2]:'Small forward'})),id=i=>Number.isInteger(i)&&players[i]?players[i].id:null;
    const forms={},ink={},cast={};Object.entries(o.f||{}).forEach(([k,v])=>{if(K.test(k)&&Array.isArray(v)&&v.length===5)forms[k]=v.map(xy);});Object.entries(o.i||{}).forEach(([k,v])=>{if(K.test(k)&&Array.isArray(v))ink[k]=v.filter(Array.isArray).map(s=>s.map(xy));});
    Object.entries(o.c||{}).forEach(([k,v])=>{if(/^[0-4]$/.test(k)&&id(v))cast[k]=id(v);});
    const seen=new Set(),lineup=[0,1,2,3,4].map(i=>{const x=id((o.l||[])[i]);if(!x||seen.has(x))return null;seen.add(x);return x;});
    return{name:String(o.n||'Team').slice(0,40),data:{players,lineup,learn:{forms,ink,cast}}}; }
  const panel=document.createElement('div'); panel.className='panel'; panel.innerHTML=`<h2>Share with players</h2><p class="empty">A team code carries your roster, lineup and formations, so players can study on their own device. It leaves out stats, photos and quiz results. It does include names, so share it only with your team.</p><div class="row"><button class="btn" id="tcCopy" type="button">Copy team code</button></div><label style="margin-top:14px">Got a team code? Paste it here<textarea id="tcText" rows="3" autocomplete="off"></textarea></label><div class="row" style="margin-top:8px"><button class="btn alt" id="tcLoad" type="button">Add this team</button></div><p class="empty" id="tcMsg" role="status"></p>`;
  document.querySelector('.team-panel').after(panel);
  $('#tcCopy').onclick=async()=>{ const c=make(); try{ await navigator.clipboard.writeText(c); $('#tcMsg').textContent='Team code copied. Paste it into a message to your players.'; }catch(e){ $('#tcText').value=c; $('#tcText').select(); $('#tcMsg').textContent='Your code is in the box above. Select all of it and copy it.'; } };
  $('#tcLoad').onclick=()=>{ let r; try{ r=read($('#tcText').value); }catch(e){ $('#tcMsg').textContent='That isn\u2019t a complete team code. Copy the whole thing, starting with HARDWOOD1.'; return; }
    const id='t'+Date.now(); state.teams.list.push({id,name:r.name}); state.teams.store[id]=r.data; switchTeam(id); };
  return{make,read};
})();
SUBTABS.roster[2][1].push('Share with players');
showSub('roster',subMemory().roster||(state.players.length?'Roster':'Add players'));

/* ----- connect the Learn tabs ----- */
{ const _st=showTab; showTab=function(id){ _st(id); document.body.classList.toggle('learn-on',['lessons','rotations','quiz'].includes(id)); if(id==='lessons') LS.render(); if(id==='quiz') QZ.render();
  const n=$('#tabs'),b=n.querySelector('[aria-current=page]'); if(b&&n.scrollWidth>n.clientWidth) n.scrollLeft=b.offsetLeft-(n.clientWidth-b.offsetWidth)/2; }; }
