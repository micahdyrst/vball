/* ---------- Learn: Quiz tab ----------
   In each question the first answer is the right one; they are shuffled on screen.
   Fields: id, topic, lesson that teaches it, question, answers, explanation.
   made() and spots() below add questions that are worked out from the court model. */
const TOPICS=[['basics','Basketball basics','Scoring, fouls and counts'],['court','Court and positions','Names of spots and who plays where'],['off','Offense','Spacing, cutting and screens'],['def','Defense','Help, zones and boxing out'],['spot','Find your spot','Tap where you go when the ball moves']];
const BANK=[
["r1","basics","rules","You shoot with your toe on the three-point line and it goes in. How many points?",["2", "3", "1", "It doesn\u2019t count"],"Your whole foot has to be behind the line when you jump. Touching the line makes it a 2."],
["r2","basics","rules","How long can you stand in the lane on offense without shooting?",["3 seconds", "5 seconds", "10 seconds", "As long as you like"],"Step out, or keep moving. The count starts over once both feet are out."],
["r3","basics","rules","How long do you have to get the ball over half court?",["10 seconds", "5 seconds", "8 seconds", "15 seconds"],"That\u2019s why presses work: they use up your time as well as your energy."],
["r4","basics","rules","How many personal fouls until you\u2019re out of a high school game?",["5", "6", "4", "3"],"With four fouls, move your feet instead of reaching."],
["r5","basics","rules","You stop dribbling, then start again without passing. What\u2019s the call?",["Double dribble", "Travel", "Carry", "Nothing"],"Once you pick it up, you can only pass or shoot."],
["r6","basics","rules","Your pivot foot lifts and comes back down while you still have the ball. What is it?",["A travel", "A double dribble", "A foul", "Legal"],"You can lift it to pass or shoot, but the ball has to leave your hands before it comes back down."],
["r7","basics","rules","In high school, when does the other team start shooting two free throws on every defensive foul?",["From the fifth team foul in a quarter", "From the first foul", "From the tenth team foul in a half", "Only in overtime"],"Team fouls start over each quarter, so the count goes back to zero."],
["r8","basics","rules","How long is a high school varsity quarter?",["8 minutes", "10 minutes", "12 minutes", "6 minutes"],"Four 8-minute quarters, with 4-minute overtimes if it\u2019s tied."],
["r9","basics","rules","How long do you have to throw the ball in from out of bounds?",["5 seconds", "3 seconds", "10 seconds", "There\u2019s no limit"],"If nobody\u2019s open by three, call a timeout if your team has one."],
["r10","basics","rules","You\u2019re over half court with the ball and step back over the line. What happens?",["It\u2019s the other team\u2019s ball", "Nothing", "It\u2019s a foul", "The clock stops and you keep it"],"That\u2019s a backcourt violation. Once you\u2019re over, stay over."],
["r11","basics","rules","Two players grab the ball at the same time and neither lets go. What decides who gets it?",["The possession arrow", "A jump ball every time", "Whoever is taller", "The home team gets it"],"There\u2019s one jump ball to start the game. After that the arrow takes turns."],
["r12","basics","rules","You\u2019re guarding someone and beat them to a spot. They run into your chest. Whose foul is it?",["Theirs, it\u2019s a charge", "Yours, it\u2019s a block", "Nobody\u2019s", "Both"],"You have to get there first and be facing them. Then you can move straight back or sideways."],
["r13","basics","rules","How far is the free throw line from the backboard?",["15 feet", "12 feet", "19 feet", "10 feet"],"The rim is 10 feet high, and the line is 15 feet from the backboard."],
["r14","basics","rules","Can you catch a pass, take off from one foot and shoot a layup without dribbling?",["Yes, if you don\u2019t take extra steps", "No, you always have to dribble", "Only on a fast break", "Only if you\u2019re fouled"],"That\u2019s a catch and finish. Dribble only when it gets you somewhere."],
["c1","court","court","What are the blocks?",["The spots beside the basket", "The corners of the free throw line", "The corners of the floor", "The seats on the bench"],"Post players set up there to score close in."],
["c2","court","court","What are the elbows?",["The two ends of the free throw line", "The spots beside the basket", "Both corners of the floor", "Where the arc meets the baseline"],"A lot of plays start with a pass to the elbow."],
["c3","court","court","The ball is on the right wing. Where\u2019s the weak side?",["The left half of the floor", "The right half", "The lane", "Behind half court"],"The weak side is always the half without the ball. That\u2019s where help comes from."],
["c4","court","jobs","Who usually brings the ball up and starts the offense?",["The point guard", "The center", "The power forward", "Whoever got the rebound"],"Everyone should be able to, but it\u2019s the point guard\u2019s main job."],
["c5","court","jobs","Why should the center talk the most on defense?",["They\u2019re closest to the rim and see everyone", "They\u2019re the tallest", "They don\u2019t have anyone to guard", "The rules say so"],"Everyone in front of them has their back to the rim."],
["c6","court","jobs","Who\u2019s usually first back on defense when a shot goes up?",["The point guard", "The center", "The power forward", "Nobody goes back"],"Guards get back while the others rebound."],
["o1","off","space","About how far apart should teammates be on offense?",["15 to 18 feet", "5 feet", "25 to 30 feet", "It doesn\u2019t matter"],"Close enough to pass quickly, far enough that one defender can\u2019t guard two."],
["o2","off","space","Your teammate is driving to the basket from the top and you\u2019re in the corner. What do you do?",["Stay wide and get ready to shoot", "Run to the rim", "Go stand next to them", "Go to the bench side"],"If your defender helps on the drive, you\u2019re open for a kick-out."],
["o3","off","space","Why is standing close to the ball handler a problem?",["One defender can guard both of you", "It\u2019s against the rules", "You can\u2019t rebound from there", "It makes the shot clock run"],"Bad spacing gives the defense a free helper."],
["o4","off","pcf","You just passed from the top to the wing. What next?",["Cut hard to the rim", "Stand still and watch", "Run toward the ball", "Go back on defense"],"Your defender usually relaxes right after your pass."],
["o5","off","pcf","A teammate cuts from the top and doesn\u2019t get the ball. What should the next player do?",["Fill the empty spot at the top", "Cut at the same time", "Stay where they are", "Set a screen on the wing"],"Filling keeps the spacing right and gives the ball a way back."],
["o6","off","pcf","What\u2019s a give and go?",["Pass, cut, and get it back", "Pass and stay", "A screen and a roll", "A handoff"],"It\u2019s the oldest play in basketball because defenders still fall asleep."],
["o7","off","screens","When should you run off a screen?",["After the screener is set", "As soon as you see them coming", "While they\u2019re moving", "When the shot clock hits 5"],"Go early and the screener is still moving, and that\u2019s a foul on your team."],
["o8","off","screens","You run off a screen and your defender chases right behind you. What\u2019s the best cut?",["Curl toward the rim", "Pop out for a three", "Stop behind the screen", "Go back the other way"],"They\u2019re behind you, so the way to the rim is open."],
["o9","off","screens","Your defender goes under the screen. What\u2019s open?",["The outside shot", "The layup", "Nothing", "The lob"],"They took the short way, so pop out behind the screen and shoot."],
["o10","off","screens","What makes a screen illegal?",["The screener is still moving when contact happens", "The screener stands still", "The screener has their arms in", "It\u2019s set away from the ball"],"Get there early, stop, and hold it."],
["o11","off","pnr","You\u2019re using a ball screen. How close should you be to the screener?",["Shoulder to hip", "An arm\u2019s length", "Three feet away", "It doesn\u2019t matter"],"Leave a gap and your defender walks right through it."],
["o12","off","pnr","The big\u2019s defender jumps out to stop you. Who\u2019s most likely open?",["The screener rolling to the rim", "The player who passed to you", "Nobody", "The inbounder"],"Two defenders are on you, so your screener is free behind them."],
["o13","off","pnr","On the roll, a defender leaves the corner to help. Where does the ball go?",["Out to that corner", "Back to half court", "To the roller anyway", "Off the backboard"],"Find the player the helper left."],
["o14","off","post","Where\u2019s the best place to pass into the post from?",["The wing or corner on that side", "The far corner", "Half court", "Under the basket"],"You need an angle around the defender."],
["o15","off","post","Which side do you pass to when you feed the post?",["Away from the defender", "Right at the defender", "Always the baseline", "At their feet"],"The post shows a hand. Hit it."],
["o16","off","post","You feed the post and your defender turns to help. What do you do?",["Move to an open spot or cut", "Stand still", "Ask for it back right there", "Go set a screen at half court"],"The moment they turn their head, you\u2019re open."],
["o17","off","zoneoff","How can you tell it\u2019s a zone?",["Nobody follows your cutter through", "They press full court", "They switch jerseys", "Everyone guards one player closely"],"Send a cutter through the lane and watch who goes with them."],
["o18","off","zoneoff","What\u2019s the softest spot in a 2-3 zone?",["The high post", "The top of the arc", "Under the basket", "Half court"],"It\u2019s right behind the two guards, and a pass there bends the whole zone."],
["o19","off","zoneoff","What beats a zone more than anything?",["Quick ball movement from side to side", "Dribbling in place", "Standing in front of a defender", "Shooting right away every time"],"The ball moves faster than feet do."],
["d1","def","defidea","You\u2019re guarding the ball. Where do you stand?",["Between the ball and the basket", "Beside the ball handler", "Behind them", "In the passing lane"],"Make the straight line to the rim go through you."],
["d2","def","defidea","The ball is two passes away from your player. Where should you be?",["Sagging toward the middle of the lane", "Right next to your player", "On the ball", "At half court"],"You have time to get back, and your team needs help near the rim."],
["d3","def","defidea","When should you move on a pass?",["While the ball is in the air", "After it\u2019s caught", "When your coach says so", "Only if it goes to your player"],"If you\u2019re moving when it\u2019s caught, you\u2019re early. If you start then, you\u2019re late."],
["d4","def","defidea","You\u2019re one pass away. What do you do with your hand?",["Put it in the passing lane", "Keep it on your player\u2019s back", "Hold it behind you", "Wave it at the ball handler"],"You\u2019re making that pass look hard."],
["d5","def","help","The wing drives the baseline. Who\u2019s the first helper?",["The low player on the weak side", "The player guarding the top", "The point guard", "Nobody"],"They\u2019re already near the rim, so they get there first."],
["d6","def","help","Where should the helper meet the driver?",["Outside the lane, before the block", "Under the rim", "At the three-point line", "It doesn\u2019t matter"],"If you wait at the rim, it\u2019s a layup or a foul."],
["d7","def","help","You helped, and the ball is kicked out. What now?",["Sprint to the closest open player", "Stand in the lane", "Go back to your player no matter what", "Try to steal the pass from behind"],"Cover the ball first. Sort out who has who on the next pass."],
["d8","def","z23","In a 2-3, the ball goes to the corner. Who takes it?",["The back wing on that side", "A top guard", "The middle", "The far wing"],"The middle slides behind them to cover the block."],
["d9","def","z23","In a 2-3, the ball is on the right wing. What does the other guard do?",["Drop into the high post", "Go to the ball too", "Go to the left corner", "Stay at the top"],"The high post is the spot the offense wants most."],
["d10","def","z23","What\u2019s hardest about playing a zone?",["Rebounding, because you have no one to box out", "Guarding the rim", "Staying out of foul trouble", "Getting back"],"Find the nearest body when the shot goes up."],
["d11","def","otherz","Which zone is best against a team that only shoots threes?",["3-2", "2-3", "1-3-1", "They\u2019re all the same"],"It puts three defenders out on the arc."],
["d12","def","otherz","In a 1-3-1, who covers both corners?",["The baseline player", "The top player", "The middle", "The wings"],"That\u2019s why you put somebody quick there."],
["d13","def","otherz","What\u2019s the main reason to play a 1-3-1?",["To get steals and rushed passes", "To rebound better", "To slow the game down", "To protect the corners"],"It gives up some corners and rebounds in return."],
["d14","def","boxout","A shot goes up. What do you do first?",["Find your player and make contact", "Watch the ball", "Run to the rim", "Run the other way"],"Hit, turn, hold, then go get it."],
["d15","def","boxout","A shot from the right corner misses. Where does it usually come off?",["The left side", "The right side", "Straight back to the shooter", "It\u2019s random"],"Most misses go long, so the weak side is the place to be."],
["d16","def","boxout","How should you hold a box out?",["Low and wide, moving your feet", "Standing tall", "Holding their jersey", "With your arms around them"],"Holding is a foul. Use your hips and your feet."],
["o20","off","brk","On a fast break, where should the wings run?",["Wide, near the sidelines", "Next to the ball", "Straight down the middle", "Behind the ball"],"Width makes one defender guard a lot of floor."],
["o21","off","brk","You have the ball on a 3 on 2 and nobody stops you. What do you do?",["Keep going and score", "Pass right away", "Pull it out", "Shoot a three"],"Make them stop the ball. If they don\u2019t, it\u2019s a layup."],
["o22","off","brk","Who\u2019s often open late on a fast break?",["The trailer", "The point guard", "The rim runner", "The inbounder"],"Every defender ran to the rim, so the last player down has space."],
["d17","def","back","You\u2019re the first one back on defense. Where do you go?",["The lane, to protect the rim", "Half court", "The three-point line", "To your own player"],"Rim first, then the ball, then shooters."],
["d18","def","back","You\u2019re the second one back. What\u2019s your job?",["Stop the ball", "Go to the corner", "Protect the rim too", "Guard your own player"],"Make them pick it up or change direction around the top of the arc."],
["d19","def","back","You can\u2019t find your own player in transition. What do you do?",["Take the closest open player and point", "Keep looking", "Go to the bench side", "Stand in the lane"],"Match up with anyone and switch back later."],
["o23","off","press","What\u2019s the best place to attack a press?",["The middle", "The corners", "The baseline", "Next to the inbounder"],"From the middle you can pass to either side."],
["o24","off","press","You catch the inbound pass against a press. What do you do first?",["Turn and look up the floor", "Dribble right away", "Pass it straight back", "Call a timeout"],"One look usually shows you the open player."],
["o25","off","press","You\u2019re trapped by two defenders. Who\u2019s your safest pass?",["The inbounder, behind the ball", "The farthest teammate", "A player across the court through both defenders", "Over the top to the rim"],"Someone should always stay behind the ball as a way out."]
].map(q=>({id:q[0],tp:q[1],l:q[2],q:q[3],a:q[4],e:q[5]}));

const QZ = (() => {
  const LEN=10; let run=null,B=null,who='guest',spotRole=null;
  const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const PLACES=['top','rw','lw','rc','lc','hp','rb','lb'],near=u=>PLACES.map(k=>[k,Math.hypot(u[0]-HB.AT[k][0],u[1]-HB.AT[k][1])]).sort((a,b)=>a[1]-b[1])[0];
  /* questions made from the court model */
  function made(){
    const o=[];PLACES.forEach(k=>o.push({id:'tap-'+k,tp:'court',l:'court',tap:'place',z:k,q:`Tap ${HB.NAME[k]}.`,view:{},e:{top:'The top is straight out from the basket, behind the arc.',hp:'The high post is around the free throw line, between the elbows.'}[k]||(k[1]==='w'?'The wings are outside the arc, about level with the free throw line.':k[1]==='c'?'The corners are where the arc meets the baseline.':'The blocks are right beside the basket, on the edge of the lane.')+' Right and left are as you face the basket.'}));
    HB.BALLS.slice(0,5).forEach(([b])=>{const s=HB.scene('def','man',b,true),bi=HB.MAN.indexOf(b),far=HB.SPOTS5.map(i=>[i,HB.dist(HB.AT[HB.MAN[i]],HB.AT[b])]).sort((x,y)=>y[1]-x[1]);
      o.push({id:'on-'+b,tp:'def',l:'defidea',tap:'player',i:bi,q:`The ball is at ${HB.NAME[b]}. Tap the defender who\u2019s on the ball.`,view:s,e:'The on-ball defender stands between the ball and the basket.'});
      if(b!=='top')o.push({id:'low-'+b,tp:'def',l:'help',tap:'player',i:far[0][0],q:`The ball is at ${HB.NAME[b]}. If it\u2019s driven to the rim, who\u2019s the low helper? Tap them.`,view:s,e:'It\u2019s the defender nearest the rim, whose own player is farthest from the ball.'});
      const w=far[b==='top'?2:1][0],bad=s.mine.map(p=>[...p]),m=HB.AT[HB.MAN[w]];bad[w]=[m[0]+(25-m[0])*.12,m[1]+(5-m[1])*.12];
      o.push({id:'ok-'+b,tp:'def',l:'defidea',q:`Everyone\u2019s playing man-to-man. Is the ringed defender in the right place?`,a:['Yes','No'],view:{...s,me:w},e:'Yes. '+s.job(w)});
      o.push({id:'no-'+b,tp:'def',l:'defidea',q:`Everyone\u2019s playing man-to-man. Is the ringed defender in the right place?`,a:['No','Yes'],view:{...s,mine:bad,me:w},fix:[w,s.mine[w]],e:'No, they\u2019re too close to their own player. '+s.job(w)});});
    [['z23','2-3'],['z32','3-2'],['z131','1-3-1']].forEach(([z,n])=>o.push({id:'sh-'+z,tp:'def',l:z==='z23'?'z23':'otherz',q:'Which defense is this?',a:[n+' zone',...['2-3 zone','3-2 zone','1-3-1 zone','Man-to-man'].filter(x=>x!==n+' zone')],view:{...HB.scene('def',z,'top',true),opp:[]},e:`Count the rows from the top of the floor to the basket: ${n.split('-').join(', then ')}.`}));
    return o;
  }
  function spots(){const L=HB.store(),o=[],i=spotRole===null?L.me:spotRole;
    Object.keys(HB.DEF).forEach(d=>HB.ballsFor(d).forEach(([b])=>{const s=HB.scene('def',d,b,true);
      o.push({id:['sp',d,b,i].join('-'),tp:'spot',l:d==='man'?(HB.dist(HB.AT[HB.MAN[i]],HB.AT[b])>24?'help':'defidea'):d==='z23'?'z23':'otherz',tap:'spot',i,q:`${HB.DEF[d].n}. ${d==='man'?`You\u2019re guarding the player at ${HB.NAME[HB.MAN[i]]}`:`You\u2019re the ${HB.ROLE[i].toLowerCase()}`}, and the ball is at ${HB.NAME[b]}. Tap where you go.`,view:s,d,b,e:s.job(i)});}));
    return o;}
  const pool=t=>[...BANK,...made(),...spots()].filter(q=>t==='mix'||q.tp===t);
  const mine=()=>{const Q=HB.store().quiz;return Q[who]=Q[who]||{};};
  function record(id,ok){const m=mine(),r=m[id]=m[id]||[0,0,0];r[1]++;if(ok)r[0]++;r[2]=ok?1:0;PH.answered(who);save();}
  /* misses come back first, then new questions, then ones already learned */
  function choose(t){const m=mine();let p=t==='miss'?pool('mix').filter(q=>m[q.id]&&!m[q.id][2]):pool(t);const rank=q=>m[q.id]?(m[q.id][2]?2:0):1;
    p=shuffle(p).sort((a,b)=>rank(a)-rank(b));
    if(t==='mix'||t==='miss'){const by={};p.forEach(q=>(by[q.tp]=by[q.tp]||[]).push(q));p=[];while(Object.values(by).some(x=>x.length))Object.values(by).forEach(x=>x.length&&p.push(x.shift()));}
    return shuffle(p.slice(0,LEN));}
  const learned=(w,t)=>{const m=HB.store().quiz[w]||{},p=pool(t);return[p.filter(q=>m[q.id]&&m[q.id][2]).length,p.length,p.filter(q=>m[q.id]).length];};
  function picker(id){return state.players.length&&!document.body.classList.contains('as-player')?`<label class="lwho">Who\u2019s learning?<select id="${id}"><option value="guest">Just practicing</option>${state.players.map(p=>`<option value="${esc(p.id)}" ${p.id===who?'selected':''}>${esc((p.num!=null?'#'+p.num+' ':'')+p.name)}</option>`).join('')}</select></label>`:'';}
  function setWho(v){who=player(v)?v:'guest';const p=player(who);if(p){const c=HB.cast(),k=HB.SPOTS5.find(i=>c[i]===who),i=HB.ROLE.indexOf(p.pos);spotRole=k!==undefined?k:i>=0?i:null;}else spotRole=null;}
  function home(){
    run=null;B=null;if(who!=='guest'&&!player(who))setWho('guest');const m=mine(),miss=pool('mix').filter(q=>m[q.id]&&!m[q.id][2]).length,L=HB.store(),role=spotRole===null?L.me:spotRole;
    const kids=state.players.filter(p=>Object.keys(L.quiz[p.id]||{}).length);
    $('#quiz').innerHTML=`<div class="panel lrn-head"><h2>Quiz</h2><p class="empty">Ten questions at a time. Anything you miss comes back until you get it.</p>${picker('qzWho')}
      <div class="row"><button type="button" class="btn go" data-qz="mix">Mixed quiz</button>${miss?`<button type="button" class="btn alt" data-qz="miss">Practice my misses (${miss})</button>`:''}</div></div>
      <div class="panel"><h2>Topics</h2><div class="qtopics">${TOPICS.map(([id,n,d])=>{const[a,b]=learned(who,id);return`<button type="button" class="lcard qtopic" data-qz="${id}"><b>${n}</b><span>${d}</span><span class="lprog"><i style="width:${a/b*100}%"></i></span><span>${a} of ${b} learned</span></button>`;}).join('')}</div>
      <label class="lwho">Position for \u201cFind your spot\u201d<select id="qzRole">${HB.ROLE.map((x,i)=>`<option value="${i}" ${role===i?'selected':''}>${x}</option>`).join('')}</select></label></div>
      ${kids.length&&!document.body.classList.contains('as-player')?`<div class="panel"><h2>Team results</h2><p class="empty">Share of each topic learned. A dash means not started.</p><div class="totals-scroll"><table class="qtab"><tr><th>Player</th>${TOPICS.map(t=>`<th>${t[1]}</th>`).join('')}<th>Lessons</th></tr>${kids.map(p=>{const keep=[who,spotRole];setWho(p.id);const row=TOPICS.map(t=>{const[a,b,c]=learned(p.id,t[0]);return`<td>${c?Math.round(a/b*100)+'%':'\u2013'}</td>`;}).join('');[who,spotRole]=keep;return`<tr><td>${esc(p.name)}</td>${row}<td>${LESSONS.filter(l=>(L.done[p.id]||{})[l.id]).length} of ${LESSONS.length}</td></tr>`;}).join('')}</table></div></div>`:''}`;
  }
  function start(t){const qs=choose(t);if(!qs.length){home();return;}run={t,qs,n:0,ok:0,miss:[],ans:null};
    $('#quiz').innerHTML=`<div class="row lsp lbar"><b id="qzN"></b><button type="button" class="btn alt" data-qza="quit">End quiz</button></div><div class="lrn-two" id="qzGrid"><div id="qzCourt"></div><div class="panel" id="qzSide" aria-live="polite"></div></div>`;
    B=HB.board($('#qzCourt'),39);B.svg.addEventListener('click',tap);show();scrollTo(0,0);}
  function show(){
    const q=run.qs[run.n],done=run.ans!==null;$('#qzN').textContent=`Question ${run.n+1} of ${run.qs.length}`;
    const v=q.view,hasCourt=!!v;$('#qzGrid').classList.toggle('solo',!hasCourt);$('#qzCourt').hidden=!hasCourt;
    if(v){const w={...v,over:''};B.svg.classList.toggle('tapme',!!q.tap&&!done);if(v.key&&(q.tap!=='spot'||done))w.under=v.opp.length?HB.overlay(B,v):'';
      if(q.tap==='spot'){if(!done)w.hide=[q.i];else w.me=q.i;if(q.d==='man'&&!done){const m=HB.AT[HB.MAN[q.i]];w.under=`<circle cx="${m[0]}" cy="${m[1]}" r="3" fill="none" stroke="#c4500a" stroke-width=".5"/>`;}}
      if(q.tap==='player'&&done)w.me=q.i;
      if(done&&q.fix)w.over=HB.D.line(v.mine[q.fix[0]],q.fix[1],'#12281f')+HB.D.ring(q.fix[1][0],q.fix[1][1],2.4,'#15803d');
      if(done&&q.tap==='place'){const p=HB.AT[q.z];w.under=HB.D.ring(p[0],p[1],3.2,'#15803d');}
      if(done&&run.ans.u&&!run.ans.ok)w.over+=HB.D.x(run.ans.u)+(q.tap==='spot'?HB.D.line(run.ans.u,v.mine[q.i],'#12281f'):'');
      B.draw(w);}
    q.opts=q.a?(q.opts||(q.a.length===2?[...q.a.map((t,i)=>({t,ok:!i}))].sort((a,b)=>a.t<b.t?1:-1):shuffle(q.a.map((t,i)=>({t,ok:!i}))))):null;
    $('#qzSide').innerHTML=`<h3 class="lname">${q.q}</h3>${q.opts?`<div class="qopts">${q.opts.map((o,i)=>`<button type="button" class="qopt ${!done?'':o.ok?'ok':i===run.ans.i?'no':''}" data-qo="${i}" ${done?'disabled':''}>${o.t}</button>`).join('')}</div>`:done?'':q.tap==='place'?`<div class="qkeys" role="group" aria-label="Or choose a place">${PLACES.map(z=>`<button type="button" class="qopt" data-qplace="${z}">${HB.NAME[z][0].toUpperCase()+HB.NAME[z].slice(1)}</button>`).join('')}</div><p class="empty">Tap the court, or use these buttons.</p>`:'<p class="empty">Tap the court to answer.</p>'}
      ${done?`<div class="qfb ${run.ans.ok?'ok':'no'}"><b>${run.ans.ok?'Right':'Not quite'}</b><p>${q.e}</p></div><div class="row"><button type="button" class="btn go" data-qza="next">${run.n+1<run.qs.length?'Next question':'See your score'}</button><button type="button" class="btn alt" data-qza="lesson" data-l="${q.l}">Read the lesson</button></div>`:''}<p class="empty">${run.ok} right so far</p>`;
  }
  function answer(ok,x){const q=run.qs[run.n];run.ans={ok,...x};if(ok)run.ok++;else run.miss.push(q);record(q.id,ok);show();const b=$('#qzSide [data-qza=next]');if(b){b.focus({preventScroll:true});if(innerWidth<900)b.scrollIntoView({block:'nearest',behavior:'smooth'});}}
  function tap(e){if(!run||run.ans||run.end)return;const q=run.qs[run.n];if(!q.tap)return;const u=B.pt(e);
    if(q.tap==='player'){const g=e.target.closest('.tk');if(g)answer(+g.dataset.i===q.i,{});return;}
    if(u[0]<0||u[0]>50||u[1]<0||u[1]>38)return;
    if(q.tap==='place'){const[k,d]=near(u);answer(k===q.z&&d<8,{u});}else{const t=q.view.mine[q.i];answer(Math.hypot(u[0]-t[0],u[1]-t[1])<6,{u});}}
  function finish(){const n=run.qs.length,s=run.ok;run.end=true;$('#quiz').innerHTML=`<div class="panel qend"><h2>${s} of ${n}</h2><p class="ljob">${s===n?'Perfect. Try another topic, or a different position in Find your spot.':s>=n*.7?'Strong work. Clean up the misses and you\u2019ve got it.':'Good start. Read the lessons below, then go again.'}</p><div class="row"><button type="button" class="btn go" data-qz="${run.t==='miss'?'miss':run.t}">Go again</button><button type="button" class="btn alt" data-qza="quit">All topics</button></div></div>
      ${run.miss.length?`<div class="panel"><h2>What to review</h2>${run.miss.map(q=>`<div class="qmiss"><b>${q.q}</b><p>${q.a?`Answer: ${q.a[0]}. `:''}${q.e}</p><button type="button" class="btn alt" data-qza="lesson" data-l="${q.l}">Read the lesson</button></div>`).join('')}</div>`:''}`;scrollTo(0,0);}
  $('#quiz').addEventListener('click',e=>{const t=e.target.closest('[data-qz]'),a=e.target.closest('[data-qza]'),o=e.target.closest('[data-qo]'),z=e.target.closest('[data-qplace]');
    if(t)start(t.dataset.qz);
    else if(o&&run&&!run.ans){const i=+o.dataset.qo;answer(run.qs[run.n].opts[i].ok,{i});}
    else if(z&&run&&!run.ans)answer(z.dataset.qplace===run.qs[run.n].z,{});
    else if(a){const x=a.dataset.qza;if(x==='quit'){home();scrollTo(0,0);}else if(x==='lesson')LS.open(a.dataset.l);else{run.n++;run.ans=null;if(run.n>=run.qs.length)finish();else{show();if(innerWidth<900)scrollTo({top:0,behavior:'smooth'});}}}});
  $('#quiz').addEventListener('change',e=>{if(e.target.id==='qzWho'){setWho(e.target.value);home();}if(e.target.id==='qzRole'){spotRole=+e.target.value;home();}});
  return{render(){if(!run)home();},start,shuffle,record,picker,setWho,who:()=>player(who)?who:'guest',missed(){const m=mine();return pool('mix').filter(q=>m[q.id]&&!m[q.id][2]).length;},forLesson:id=>shuffle(BANK.filter(q=>q.l===id)).slice(0,3).map(q=>({...q})),pool};
})();
