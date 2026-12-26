/* ---------- Learn: court model ----------
   Where all six players stand in every rotation, for serve, receive, attack and defense, in a 5-1, 6-2 or 4-2,
   plus the overlap check and the words that explain each job. Everything is on the VB object.
   Coordinates: x 0 (left) to 1 (right), y 0 (net) to 1 (end line).
   Players are listed in serving order: slot 0 starts in position 1, slot 1 in position 2, and so on.
   k is how many times the team has rotated. */
const VB = (() => {
const mod=(a,n)=>((a%n)+n)%n;
const SYS={'51':{n:'5-1',d:'One setter plays all six rotations.',r:['S','OH','MB','OPP','OH','MB']},'62':{n:'6-2',d:'Two setters. The back-row setter sets, so there are always three front-row hitters.',r:['S','OH','MB','S','OH','MB']},'42':{n:'4-2',d:'Two setters. The front-row setter sets. Simplest to learn.',r:['S','OH','MB','S','OH','MB']}};
const zone=(i,k)=>mod(i-k,6)+1,isFront=z=>z>=2&&z<=4;
const ROTS=[0,1,2,3,4,5],setZ=k=>zone(0,k);
const norm=(sys,k)=>sys==='51'?{kk:k,sh:0}:sys==='62'?{kk:k%3,sh:k>=3?3:0}:{kk:3+k%3,sh:k<3?3:0};
const RECV=[ // normalized: S, OH1, MB1, OPP, OH2, MB2 (back-row MB = libero)
[[.9,.82],[.8,.6],[.34,.12],[.12,.13],[.2,.66],[.5,.72]],
[[.63,.3],[.82,.68],[.84,.12],[.6,.12],[.18,.58],[.46,.72]],
[[.1,.3],[.5,.72],[.82,.66],[.88,.14],[.26,.6],[.08,.12]],
[[.1,.1],[.2,.66],[.5,.72],[.9,.82],[.8,.6],[.3,.12]],
[[.58,.09],[.18,.58],[.47,.7],[.65,.88],[.83,.66],[.8,.12]],
[[.86,.1],[.24,.58],[.1,.12],[.1,.84],[.52,.7],[.82,.66]]];
const SERVE={4:[.22,.14],3:[.5,.12],2:[.78,.14],5:[.2,.62],6:[.5,.8],1:[.86,1.075]};
const DEF={base:{LF:[.16,.12],MF:[.5,.1],RF:[.84,.12],LB:[.16,.62],CB:[.5,.85],RB:[.84,.62]},
l:{RF:[.89,.08],MF:[.75,.08],LF:[.26,.34],LB:[.12,.58],CB:[.54,.88],RB:[.92,.68]},
m:{MF:[.5,.08],LF:[.36,.1],RF:[.64,.1],LB:[.14,.54],RB:[.86,.54],CB:[.5,.86]},
r:{LF:[.11,.08],MF:[.25,.08],RF:[.74,.34],RB:[.88,.58],CB:[.46,.88],LB:[.08,.68]}};
const ATK={base:{S:[.62,.09],LH:[.07,.4],MH:[.43,.3],RH:[.93,.4],L:[.29,.64],BR:[.52,.68],BO:[.84,.6]},
o:{LH:[.09,.1],S:[.37,.15],MH:[.22,.27],L:[.08,.42],BR:[.36,.48],RH:[.64,.4],BO:[.66,.6]},
m:{MH:[.5,.09],S:[.67,.13],LH:[.25,.24],RH:[.87,.26],L:[.38,.38],BR:[.58,.44],BO:[.8,.52]},
r:{RH:[.92,.1],S:[.67,.14],MH:[.77,.28],L:[.92,.4],BR:[.63,.48],LH:[.36,.4],BO:[.9,.38]},
b:{BR:[.5,.38],S:[.63,.12],MH:[.38,.18],LH:[.18,.36],L:[.36,.6],RH:[.8,.34],BO:[.74,.58]}};
ATK.rBO={...ATK.r,S:[.64,.18],MH:[.7,.34],L:[.86,.6],BR:[.62,.58]};
const HITJOB={o:'LH',m:'MH',r:'RH',b:'BR'};
const PH={serve:'Serve',receive:'Receive',attack:'Attack',defend:'Defend'};
const OPT={attack:[['base','Ready'],['o','Outside'],['m','Middle'],['r','Right'],['b','Back row']],defend:[['base','Base'],['l','Their left'],['m','Middle'],['r','Their right']]};
function jobs(sys,k,phase){const{kk,sh}=norm(sys,k);return ROTS.map(i=>{const j=mod(i+sh,6),f=isFront(zone(i,k)),t=j===0?'S':j===3?'O':(j===1||j===4)?'H':'M';
 if(phase==='defend')return f?{S:'RF',O:'RF',H:'LF',M:'MF'}[t]:{S:'RB',O:'RB',H:'CB',M:'LB'}[t];
 if(kk===0&&j===3)return'LH';if(kk===0&&j===1)return'RH';
 return t==='S'?'S':f?{O:'RH',H:'LH',M:'MH'}[t]:{O:'BO',H:'BR',M:'L'}[t]})}
function stock(sys,k,phase,opt){const{kk,sh}=norm(sys,k);
 if(phase==='serve')return ROTS.map(i=>SERVE[zone(i,k)]);
 if(phase==='receive')return ROTS.map(i=>RECV[kk][mod(i+sh,6)]);
 const J=jobs(sys,k,phase);if(phase==='defend')return J.map(j=>DEF[opt][j]);
 const key=opt==='r'&&!J.includes('RH')?'rBO':opt;return J.map(j=>ATK[key][j])}
/* returns pairs that break the alignment rule; the server is exempt */
function overlaps(pos,k,serving){const at={};ROTS.forEach(i=>at[zone(i,k)]=i);const bad=[];
 const chk=(a,b,ax,w)=>{if(serving&&(a===1||b===1))return;if(pos[at[a]][ax]>=pos[at[b]][ax])bad.push([at[a],at[b],w])};
 chk(4,3,0,'left of');chk(3,2,0,'left of');chk(5,6,0,'left of');chk(6,1,0,'left of');chk(4,5,1,'in front of');chk(3,6,1,'in front of');chk(2,1,1,'in front of');return bad}
const SPOT={LF:'left front',MF:'middle front',RF:'right front',LB:'left back',CB:'middle back',RB:'right back'};
const JT={attack:{
S:{base:'Get to the target, just right of middle at the net. Feet stopped, facing left front, before you set.',o:'Set high to the left pin, then follow your set and cover, low and close.',m:'Set the quick just above the net, then stay close for the block-back.',r:'Set behind you to the right pin, then turn and cover.',b:'Set the ball about 5 to 8 feet off the net so your back-row hitter can broad jump into it.'},
LH:{base:'Get outside the sideline, behind the 10-foot line, and wait. Start your approach after the set.',o:'It’s yours. Approach from outside in and swing high. Line, angle or off the block.',m:'Pinch in and cover the left side of the middle.',r:'You’re far from the ball. Drop in to cover the deep middle.',b:'Fake your approach, then cover the left side.'},
MH:{base:'Get off the net and be ready to approach. You go first, so you’re moving as the pass reaches the setter.',o:'Jump like it’s coming to you, then turn left and cover short.',m:'It’s yours. Be in the air as the setter touches it.',r:'Jump to hold their middle, then turn right and cover.',b:'Jump to hold their middle blocker, then land and cover.'},
RH:{base:'Get wide right, behind the 10-foot line. You’re the back-set option.',o:'Slide to the middle and cover the deep right side.',m:'Pinch in and cover the right side of the middle.',r:'It’s yours. Approach straight on and swing deep, or down the line.',b:'Fake your approach, then cover the right side.'},
L:{base:'Watch the pass and get ready to cover. If the setter can’t reach it, you take the second ball.',o:'Cover right behind the hitter, low, eyes on the block.',m:'Cover close behind the middle on the left.',r:'Cover right behind the hitter, low, eyes on the block.',b:'Cover behind the back-row hitter.'},
BR:{base:'You’re the back-row option through the middle. Load up behind the 10-foot line.',o:'Cover the middle gap, about 15 feet back.',m:'Cover behind the middle on the right.',r:'Cover the middle gap, about 15 feet back.',b:'It’s yours. Take off from behind the 10-foot line, broad jump, swing deep.'},
BO:{base:'You’re the back-row option on the right. Stay behind the 10-foot line.',o:'Cover the deep middle.',m:'Cover deep on the right.',r:'It’s yours. Take off from behind the 10-foot line on the right.',b:'Cover the right side, behind the play.'}},
defend:{
LF:{base:'Hands up at the left pin. Watch their right-side hitter first, and be ready to help middle.',l:'You’re the off-blocker. Drop off the net to about 10 feet and take the sharp angle and tips.',m:'Step in and help on the middle if you can get there.',r:'You set the block. Line up on the hitter and take away the line.'},
MF:{base:'Hands up in the middle. You’re in on every block, so read the setter.',l:'Move right, close to your teammate and seal the angle. No gap.',m:'It’s your block. Go up with the hitter and press over.',r:'Move left, close to your teammate and seal the angle. No gap.'},
RF:{base:'Hands up at the right pin, across from their best hitter most nights. Watch for a setter dump.',l:'You set the block. Line up on the hitter and take away the line.',m:'Step in and help on the middle if you can get there.',r:'You’re the off-blocker. Drop off the net to about 10 feet and take the sharp angle and tips.'},
LB:{base:'Left back, about 18 feet deep. Low, weight forward.',l:'You have the angle. Most swings from their left come at you.',m:'Take one step in and dig what comes past the block on your side.',r:'You have the line. Stay just inside it, and be first to a tip over the block.'},
CB:{base:'Middle back, near the end line. You see the whole court, so talk.',l:'Stay deep. Take the seam in the block and anything high off hands.',m:'Stay deep and read the hitter’s shoulder.',r:'Stay deep. Take the seam in the block and anything high off hands.'},
RB:{base:'Right back, about 18 feet deep. Setters: dig first, set second.',l:'You have the line. Stay just inside it, and be first to a tip over the block.',m:'Take one step in and dig what comes past the block on your side.',r:'You have the angle. Most swings from their right come at you.'}}};

const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
/* saved with the team, so it is backed up and switches with it */
function store(){ const L=state.learn=state.learn||{}; L.sys=SYS[L.sys]?L.sys:'51'; L.forms=L.forms||{}; L.ink=L.ink||{}; L.cast=L.cast||{}; L.quiz=L.quiz||{}; L.done=L.done||{}; if(L.lib===undefined)L.lib=true; if(L.me===undefined)L.me=1; return L; }
/* put real players into the six roles: starting lineup first, then the rest of the roster */
const ROLE={S:'Setter',OH:'Outside hitter',MB:'Middle blocker',OPP:'Opposite',L:'Libero'};
function cast(){
  const L=store(),r=SYS[L.sys].r,pool=[...new Set([...state.lineup.filter(Boolean),...state.players.map(p=>p.id)])].map(player).filter(Boolean),used=new Set(),out={};
  ['0','1','2','3','4','5','L'].forEach(s=>{const id=L.cast[s];if(id&&player(id)&&!used.has(id)){out[s]=id;used.add(id);}});
  [...r.map((x,i)=>[String(i),x]),['L','L']].forEach(([s,x])=>{if(out[s])return;const p=pool.find(p=>!used.has(p.id)&&p.pos===ROLE[x]);if(p){out[s]=p.id;used.add(p.id);}});
  return out;
}
/* who is standing in slot i right now. The libero plays back row for the middles, who come back in to serve */
function person(i,k,serving,lib=store().lib){const z=zone(i,k),r=SYS[store().sys].r[i],L=lib&&r==='MB'&&!isFront(z)&&!(serving&&z===1);return{i,z,front:isFront(z),lib:L,role:L?'L':r};}
const fname=id=>{const p=player(id);return p?p.name.split(' ')[0]:'';};
function passers(sys,k,pos){const{sh}=norm(sys,k);return ROTS.filter(a=>{const n=mod(a+sh,6);return n===1||n===4||((n===2||n===5)&&!isFront(zone(a,k)));}).sort((a,b)=>pos[a][0]-pos[b][0]);}
function jobText(i,sys,k,ph,opt,pos){
  const z=zone(i,k),f=isFront(z),J=jobs(sys,k,'defend')[i];
  if(ph==='serve')return z===1?`You\u2019re serving. Pick a zone, serve it, then get to ${SPOT[J]}.`:f?`Start at the net with your hands up, but no higher than your head until the ball crosses. When the serve is hit, switch to ${SPOT[J]}.`:`Hold your spot until the serve is hit, then get to ${SPOT[J]}.`;
  if(ph==='receive'){const j=mod(i+norm(sys,k).sh,6),x=passers(sys,k,pos).indexOf(i);
    if(x>=0)return`You pass the ${['left','middle','right'][x]} third. Call it early and pass high to the target, just right of middle at the net.`+(f?' Then get out wide and hit.':'');
    if(j===0)return'You don\u2019t pass. As soon as the server hits the ball, go to the target at the net and get ready to set.';
    return f?'You don\u2019t pass. Stay out of the passers\u2019 way, then get ready to hit.':'You don\u2019t pass. Stay out of the passers\u2019 way, then load up for a back-row attack or cover.';}
  return JT[ph][jobs(sys,k,ph)[i]][opt];
}
/* what one player has to respect until the serve is hit: [words, neighbour's slot] */
function limits(i,k,serving){const z=zone(i,k);if(serving&&z===1)return[];const at={};ROTS.forEach(a=>at[zone(a,k)]=a);
  const N={4:[['left of',3],['in front of',5]],3:[['right of',4],['left of',2],['in front of',6]],2:[['right of',3],['in front of',1]],5:[['left of',6],['behind',4]],6:[['right of',5],['left of',1],['behind',3]],1:[['right of',6],['behind',2]]}[z];
  return N.filter(([,q])=>!(serving&&q===1)).map(([w,q])=>[w,at[q]]);}

/* ----- the drawn court, shared by Lessons, Rotations and Quiz ----- */
const X=x=>8+84*x,Y=y=>22+84*y;let nid=0;
function board(host,H=127){
  const id='vbc'+(++nid);
  host.innerHTML=`<svg class="lc" viewBox="0 0 100 ${H}" role="group" aria-label="Your half of the court, net at the top"><defs><clipPath id="${id}"><rect x="8" y="22" width="84" height="84"/></clipPath><marker id="${id}a" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="4.200" markerHeight="4.200" orient="auto-start-reverse"><path d="M0 0L8 4L0 8Z" fill="#0b1b3a"/></marker></defs>
  <rect width="100" height="${H}" rx="3" fill="#0b1b3a"/><rect x="8" y="0" width="84" height="106" fill="#f0ae63"/><rect x="8" y="22" width="84" height="28" fill="#e89c4a"/><g fill="none" stroke="#fff" stroke-width=".9"><path d="M8 0V106H92V0M8 50H92"/></g><g class="u"></g><path d="M4 22H96" stroke="#fff" stroke-width="2.200"/><path d="M4 22H96" stroke="#0b1b3a" stroke-width="2.200" stroke-dasharray="1.100 1.100"/><circle cx="4" cy="22" r="1.800" fill="#e8590c"/><circle cx="96" cy="22" r="1.800" fill="#e8590c"/>
  <g class="t">${ROTS.map(i=>`<g class="tk" data-i="${i}"><path class="dm" d="M0-10.500L10.500 0L0 10.500L-10.500 0Z"/><circle class="rg" r="7.900"/><circle class="cc" r="6.100"/><text class="rl" y="2"></text><text class="nm" y="10.800"></text></g>`).join('')}</g><g class="o" pointer-events="none"></g></svg>`;
  const svg=host.querySelector('svg'),tk=[...svg.querySelectorAll('.tk')];
  const api={svg,tk,id,
    pt(e){const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());return[(p.x-8)/84,(p.y-22)/84];},
    /* view: {pos, k, sys, serving, lib, lab:'role'|'zone', names, hi:[slots], me, hide:[slots], blank, under, over} */
    draw(v){tk.forEach((g,i)=>{g.style.display=v.blank||(v.hide||[]).includes(i)?'none':'';if(v.blank)return;const p=person(i,v.k,v.serving,v.lib),q=v.pos[i];
      g.style.transform=`translate(${X(q[0])}px,${Y(q[1])}px)`;const c=g.classList;c.toggle('bk',!p.front&&!p.lib);c.toggle('lb',p.lib);c.toggle('me',v.me===i);c.toggle('dim',!!v.hi&&!v.hi.includes(i));c.toggle('sv',!!v.serving&&p.z===1);
      g.querySelector('.rl').textContent=v.lab==='zone'?p.z:p.role==='OPP'?'OP':p.role;g.querySelector('.nm').textContent=v.names?v.names[p.lib?'L':i]||'':'';
      g.setAttribute('aria-label',`${v.names&&v.names[p.lib?'L':i]?v.names[p.lib?'L':i]+', ':''}${ROLE[p.role]}, position ${p.z}`);});
      svg.querySelector('.u').innerHTML=(typeof v.under==='function'?v.under(api):v.under)||'';svg.querySelector('.o').innerHTML=(typeof v.over==='function'?v.over(api):v.over)||'';}};
  return api;
}
/* drawing helpers, all in court coordinates */
const n1=n=>(+n).toFixed(1);
const D={
  arrow:(b,a,c,dash)=>`<path d="M${n1(X(a[0]))} ${n1(Y(a[1]))}L${n1(X(c[0]))} ${n1(Y(c[1]))}" stroke="#0b1b3a" stroke-width="1.300" fill="none" ${dash?'stroke-dasharray="2.200 1.600"':''} marker-end="url(#${b.id}a)"/>`,
  area:(x,y,w,h,t,c='#fff')=>`<rect x="${n1(X(x))}" y="${n1(Y(y))}" width="${n1(84*w)}" height="${n1(84*h)}" rx="1.500" fill="${c}" fill-opacity=".38" stroke="${c}" stroke-width=".6"/>${t?D.text(x+w/2,y+h/2+.02,t):''}`,
  text:(x,y,t,c='#0b1b3a',s=4.4)=>`<text x="${n1(X(x))}" y="${n1(Y(y))}" text-anchor="middle" font-size="${s}" font-weight="700" fill="${c}">${esc(t)}</text>`,
  hitter:(x,t='Their hitter')=>`<g transform="translate(${n1(X(x))} ${n1(Y(-.13))})"><circle r="5" fill="#c62828"/><path d="M-1.800-1.800L1.800 1.800M1.800-1.800L-1.800 1.800" stroke="#fff" stroke-width="1.300" stroke-linecap="round"/></g><text x="${n1(X(x)+(x>.6?-7:7))}" y="${n1(Y(-.13)+1.5)}" font-size="4.200" font-weight="700" fill="#0b1b3a" text-anchor="${x>.6?'end':'start'}">${esc(t)}</text>`,
  /* the part of the court a block takes away, seen from the hitter */
  shadow:(b,hx,l,r)=>{const f=e=>{const t=8;return[hx+(e-hx)*t,-.12+.18*t];},p=[[hx,-.12],f(l),f(r)];return`<polygon clip-path="url(#${b.id})" points="${p.map(q=>n1(X(q[0]))+','+n1(Y(q[1]))).join(' ')}" fill="#0b1b3a" opacity=".3"/>`;},
  set:(a,c)=>{const A=[X(a[0]),Y(a[1])-7],C=[X(c[0]),Y(c[1])-8.5],up=Math.max(3,Math.min(A[1],C[1])-15);return`<path d="M${n1(A[0])} ${n1(A[1])}Q${n1((A[0]+C[0])/2)} ${n1(up)} ${n1(C[0])} ${n1(C[1])}" fill="none" stroke="#0b1b3a" stroke-width="1.200" stroke-dasharray="2.400 1.600"/>`+D.ball(C[0],C[1]);},
  ball:(x,y)=>`<circle cx="${n1(x)}" cy="${n1(y)}" r="2.400" fill="#fff" stroke="#0b1b3a" stroke-width=".8"/>`,
  target:()=>`<circle cx="${n1(X(.62))}" cy="${n1(Y(.09))}" r="9.500" fill="none" stroke="#fff" stroke-width="1.100" stroke-dasharray="2.200 1.500"/>`,
  line:(a,c,col='#c62828')=>`<path d="M${n1(X(a[0]))} ${n1(Y(a[1]))}L${n1(X(c[0]))} ${n1(Y(c[1]))}" stroke="${col}" stroke-width="1.700" stroke-dasharray="3 1.500"/>`,
  grid:()=>[[4,0,0],[3,1,0],[2,2,0],[5,0,1],[6,1,1],[1,2,1]].map(([z,c,r])=>`<rect x="${n1(X(c/3))}" y="${n1(Y(r/2))}" width="28" height="42" fill="none" stroke="#fff" stroke-width=".5" stroke-dasharray="1.500 1.500"/>`).join('')
};
const HX={l:.9,m:.5,r:.1};
/* standard overlays for the attack and defend phases */
function overlay(b,sys,k,ph,opt,pos){let u='',o='';
  if(ph==='defend'&&opt!=='base'){const S={l:[.69,.95],m:[.44,.56],r:[.05,.31]}[opt];u=D.shadow(b,HX[opt],S[0],S[1])+D.hitter(HX[opt]);}
  if(ph==='attack'){const J=jobs(sys,k,'attack'),s=J.indexOf('S');if(opt==='base')u=D.target();else{let h=J.indexOf(HITJOB[opt]);if(h<0)h=J.indexOf('BO');o=D.set(pos[s],pos[h]);}}
  return{under:u,over:o};}
return{SYS,ROTS,PH,OPT,ROLE,SPOT,JT,HX,HITJOB,mod,cl,zone,isFront,setZ,norm,jobs,stock,overlaps,store,cast,person,fname,passers,jobText,limits,board,D,overlay,X,Y};
})();
