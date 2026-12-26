/* ---------- Learn: Quiz tab ----------
   Topics stay on the basics of volleyball and rotations. Defense and offense questions (topic 'lesson') are only
   used as the check at the end of a lesson. In each question the first answer is the right one; they are shuffled on screen.
   Fields: id, tp topic, l lesson that teaches it, q question, a answers, e explanation, v court view (a lesson step). */
const TOPICS=[['basics','Volleyball basics','Contacts, scoring and calls'],['court','Court and positions','Position numbers and who plays where'],['rot','Rotations','Who moves, who serves, front or back'],['over','Overlaps','Legal or not before the serve'],['spot','Find your spot','Tap where your position stands']];
const BANK=[
['b1','basics','rally','How many contacts can your team use to send the ball back?',['Three','Two','Four','As many as you need'],'Three contacts. A block doesn\u2019t count as one of them.'],
['b2','basics','rally','A ball hits your block, then lands on your side of the net and stays up. How many contacts do you have left?',['Three','Two','One','None'],'A block doesn\u2019t count, so you still get a full pass, set and hit.'],
['b3','basics','court','The ball lands so that it just touches the line. Is it in?',['Yes, any part of the line is in','No, it has to land inside the line','Only if most of the ball is inside','Only on a serve'],'The lines are part of the court. If the ball touches a line, it\u2019s in.'],
['b4','basics','rally','A serve clips the top of the net and drops in on the other side. What happens?',['Play continues','Serve it again','Point for the receiving team','The server gets one more try'],'This is called a let serve, and it\u2019s a live ball. Always be ready for one to drop short.'],
['b5','basics','rally','Who can score a point in rally scoring?',['Whichever team wins the rally','Only the team that\u2019s serving','Only the team that\u2019s receiving','The team that touched it last'],'Every rally is worth a point, no matter who served.'],
['b6','basics','rally','It\u2019s 25 to 24 in a set to 25. What happens next?',['Keep playing until someone leads by 2','The team with 25 wins','One last rally decides it','Restart from 20 to 20'],'You have to win by two. There\u2019s no cap in Illinois high school play, so a set can go well past 25.'],
['b7','basics','rally','What do we call winning a rally when the other team served?',['A side-out','An ace','A kill','A rotation fault'],'You take the serve away from them. After a side-out, your team rotates.'],
['b8','basics','rally','What\u2019s an ace?',['A serve that wins the point directly','A hit that lands on the line','A block that lands in','A perfect pass to the setter'],'The serve lands in, or the passer can\u2019t keep it playable.'],
['b9','basics','rally','You pass the ball straight up. Can you touch it again right away?',['No, someone else has to touch it','Yes, if you use a set','Yes, if it\u2019s the second contact','Yes, if it\u2019s above the net'],'One player can\u2019t play the ball twice in a row. The exception is after a block: that touch doesn\u2019t count.'],
['b10','basics','rally','What are the three contacts in the order most teams want them?',['Pass, set, hit','Set, pass, hit','Dig, block, set','Pass, hit, set'],'The pass controls it, the set places it, and the hit tries to score.'],
['b11','basics','rally','What\u2019s a dig?',['Passing a ball the other team attacked','A serve that lands short','A hit into the net','Stopping a ball at the net with your hands'],'A dig keeps their attack off the floor. Stay low and send it high to the middle.'],
['b12','basics','rally','A hitter touches the net while swinging at the ball. What\u2019s the call?',['A net fault, point for the other team','Play on, the ball was still in play','Replay the point','A warning the first time'],'Touching the net while playing the ball is a fault.'],
['b13','basics','rally','Where does the server have to be when they hit the ball?',['Behind the end line','Anywhere in position 1','Behind the 10-foot line','With one foot on the end line'],'If you step on or over the end line before you hit it, that\u2019s a foot fault. After contact you can run in.'],
['b14','basics','rally','What makes a pass easy to set?',['High, to the target near the net','Low and fast to the setter\u2019s chest','Straight over the net','As close to the net as possible'],'Height gives the setter time to get there. Too tight to the net and the other team can play it.'],
['b15','basics','rally','How do you win a standard Illinois high school match?',['Win two sets','Win three sets','Score the most total points','Win one set to 25'],'It\u2019s the best two out of three.'],
['b16','basics','rally','What should you call when the ball is yours?',['\u201cMine!\u201d, early and loud','Nothing, just move','\u201cYours!\u201d to be safe','\u201cGot it\u201d after you pass it'],'Call it before the ball crosses the net if you can. Silence is how balls drop between two good players.'],
['c1','court','court','Which three positions are in the front row?',['4, 3 and 2','1, 2 and 3','1, 6 and 5','4, 5 and 6'],'From left to right across the net: 4, 3, 2.'],
['c2','court','court','Which three positions are in the back row?',['5, 6 and 1','4, 5 and 6','1, 2 and 3','4, 3 and 2'],'From left to right: 5, 6, 1.'],
['c3','court','court','What\u2019s special about position 1?',['The server comes from there','The setter always plays there','It\u2019s the only front-row passing spot','The libero can\u2019t go there'],'Position 1 is right back. When your team is serving, that player serves.'],
['c4','court','court','How far is the attack line from the net?',['10 feet','15 feet','6 feet','20 feet'],'Most people just call it the 10-foot line.'],
['c5','court','court','You\u2019re in the back row and want to attack a ball above the net. Where do you jump from?',['Behind the 10-foot line','Anywhere on the court','As close to the net as you can','Outside the sideline'],'You can land in front of the line, but your takeoff has to be behind it.'],
['c6','court','jobs','Who usually takes the second contact?',['The setter','The libero','The middle blocker','Whoever is closest to the net'],'The setter runs to the target on every pass so they can choose who hits.'],
['c7','court','jobs','What can\u2019t the libero do?',['Block','Pass a serve','Dig an attack','Play the back row'],'The libero is a back-row specialist. They can\u2019t block, or attack a ball that\u2019s completely above the net.'],
['c8','court','jobs','Why does the libero wear a different jersey?',['So officials can track them going in and out','To show who the captain is','Because they\u2019re the best player','It\u2019s only a tradition'],'The libero can go in for back-row players without using a normal substitution, so officials need to see them easily.'],
['c9','court','jobs','Who is part of the block on almost every attack?',['The middle blocker','The libero','The player in position 6','The server'],'The middle starts in the center of the net and moves to wherever the set goes.'],
['c10','court','jobs','Which side does the outside hitter usually attack from?',['The left','The right','The middle','Behind the setter'],'Outsides hit from the left front. The opposite usually hits from the right.'],
['c11','court','jobs','Who plays across from the setter in the rotation in a 5-1?',['The opposite','The libero','The other middle','An outside hitter'],'That\u2019s where the name comes from. When the setter is in the back row, the opposite is in the front row.'],
['c12','court','jobs','In a 5-1, how many setters run the offense?',['One','Two','Five','Six'],'Five hitters and one setter, who sets in all six rotations.'],
['r1','rot','rotate','When does your team rotate?',['When you win a rally the other team served','After every point','When you win a rally you served','When the other team calls timeout'],'Only on a side-out. If you\u2019re already serving and win, you stay put.'],
['r2','rot','rotate','Which way does your team rotate?',['Clockwise','Counterclockwise','Whichever way the coach picks','It switches every set'],'Always clockwise: 2 to 1, 1 to 6, 6 to 5 and around.'],
['r3','rot','rotate','Your team is serving and wins the rally. Who serves next?',['The same player','The player in position 2','The player in position 6','The setter'],'No side-out means no rotation. Keep serving until you lose a rally.'],
['r4','rot','rotate','You\u2019re in position 2 and your team is receiving. If you win this rally, what\u2019s your job?',['Move to 1 and serve','Stay in 2 and block','Move to 3','Go to the bench'],'Everyone moves one spot clockwise, so 2 becomes 1. Know it before the rally starts so you\u2019re ready.'],
['r5','rot','rotate','How many rotations are there before everyone is back where they started?',['Six','Three','Four','Twelve'],'One for each position.'],
['r6','rot','rotate','The other team serves first and you win the first rally. Which starter serves first for your team?',['The one who started in 2','The one who started in 1','The setter, always','The one who started in 6'],'You rotate before you serve, so your position 1 player doesn\u2019t get the first serve. The player from 2 does.'],
['r7','rot','rotate','You lose a rally while you\u2019re serving. Does your team rotate?',['No, the other team gets the serve and rotates','Yes, one spot clockwise','Yes, back one spot','Only if it was a serving error'],'The team that wins the side-out is the one that rotates.'],
['r8','rot','switch','You start on the right but you play on the left. When can you switch?',['As soon as the serve is hit','Before the whistle','Only after your team touches the ball','Only on a timeout'],'Hold your rotation order until the serve is hit, then run to your spot.'],
['r9','rot','rotate','You\u2019re in position 5. How many more rotations until you\u2019re in the front row?',['One','Two','Three','Four'],'From 5 you go to 4, which is left front.'],
['r10','rot','rotate','You just rotated from 4 to 3. Are you still in the front row?',['Yes, for this one and the next','No, 3 is in the back row','Yes, for three more','Only if you\u2019re a middle'],'The front row is 4, 3, 2. After 2 you go back to 1 and serve.'],
['r11','rot','rotate','In a 5-1, when does the team have three front-row hitters?',['When the setter is in the back row','When the setter is in the front row','Always','Only when the libero is in'],'With the setter in 1, 6 or 5, all three front-row players can attack.'],
['o1','over','overlap','When do you have to be in your correct rotation order?',['Until the serve is hit','For the whole rally','Only when you\u2019re serving','Until your team touches the ball'],'The moment the server contacts the ball, you can go anywhere.'],
['o2','over','overlap','You\u2019re in position 6. Who do you have to stay behind?',['The player in position 3','The player in position 2','The player in position 4','Nobody'],'3 is directly in front of 6. The other pairs are 4 and 5, and 2 and 1.'],
['o3','over','overlap','You\u2019re in position 3. Which two players do you have to stay between?',['4 and 2','5 and 1','4 and 6','2 and 1'],'4 on your left, 2 on your right. You also have to be in front of 6.'],
['o4','over','overlap','You\u2019re in position 5. Do you have to stay behind the player in position 2?',['No, only the players next to you count','Yes, all front-row players','Yes, but only on serve receive','Only if you\u2019re the setter'],'You compare yourself only with 4, who is in front of you, and 6, who is beside you.'],
['o5','over','overlap','What happens if your team overlaps?',['The other team gets the point','You replay the rally','You get a warning','You lose a timeout'],'It\u2019s a fault as soon as the serve is hit, so the rally is lost before it starts.'],
['o6','over','hide','Why does the setter in position 1 stand right behind the outside in 2 on serve receive?',['To stay legal and still have a short run to the net','To help pass short serves','To block the server\u2019s view','Because the setter serves next'],'The setter must stay behind 2 until the serve is hit, so they start as close as they can to a clear path.'],
['o7','over','overlap','Your team is serving. Which player doesn\u2019t have to worry about overlapping?',['The server','The libero','The setter','The player in 3'],'The server is behind the end line and can be anywhere along it.'],
['o8','over','overlap','You\u2019re in position 1 on serve receive. Which side of the player in 6 are you on?',['To their right','To their left','It doesn\u2019t matter','Directly in front'],'The back row goes 5, 6, 1 from left to right.'],
/* checks at the end of lessons */
['d1','lesson','defidea','Two blockers are up in front of the hitter. Where should the diggers go?',['Around the edges of the block\u2019s shadow','Directly behind the blockers','All the way to the end line','Evenly spread across the court'],'The block already takes away the area behind it. Dig the shots it can\u2019t stop.'],
['d2','lesson','defidea','What happens if a digger stands right behind the block?',['Two people guard the same shot and another area is open','The block gets stronger','The hitter has nowhere to go','It\u2019s an overlap fault'],'Every player you waste behind the block is a hole somewhere else.'],
['d3','lesson','base','What does base position protect you from first?',['Fast plays: dumps, quicks and overpasses','High outside sets','Deep serves','Free balls'],'You have time to move on a high set. You don\u2019t on a dump, so base covers that first.'],
['d4','lesson','base','Why does middle back do so much of the talking?',['They can see the whole court','They never have to move','They\u2019re always the captain','They\u2019re closest to the net'],'Everything is in front of you, so you can call hitters, tips and free balls first.'],
['d5','lesson','wing','Their outside hitter is swinging on your right side. What does your left front do?',['Drop off the net for sharp angles and tips','Stay at the net and wait','Run over to make a third block','Go to the end line'],'With nobody to block, the off-blocker becomes an extra defender.'],
['d6','lesson','wing','What should your body be doing when the hitter swings?',['Stopped, low and balanced','Running to your spot','Standing tall to see over the block','Leaning back on your heels'],'If you\u2019re still moving, you can only dig balls that come right to you.'],
['d7','lesson','mid','Which ball do you get ready for first?',['The hard, fast one','The tip','The free ball','Whichever is closest'],'You can chase a soft ball after you see it. You can\u2019t react late to a hard one.'],
['d8','lesson','mid','The other team can\u2019t attack and just sends it over. What do you do?',['Yell \u201cfree\u201d and get ready to run your offense','Stay at the net to block','Stay deep in defense','Send it straight back over'],'A free ball is your best chance to score. The setter goes to the target and the hitters back off.'],
['d9','lesson','pass3','Why do passers start deep?',['Moving forward is easier than moving back','To see the setter better','So the serve lands in front','To stay out of the hitters\u2019 way'],'You can step up to a short serve. A deep one over your head is much harder.'],
['d10','lesson','pass3','Where do most aces land?',['In the seam between two passers','Right at the libero','On the 10-foot line','Behind the setter'],'Both players hesitate. Decide who has the seam before the serve.'],
['d11','lesson','hide','Which setter position has the longest run on serve receive?',['5, because it\u2019s far from the target','2, because it\u2019s at the net','3, because it\u2019s in the middle','6, because it\u2019s behind 3'],'From left back the setter has to cross most of the court.'],
['f1','lesson','space','Why should every hitter approach, even without the set?',['So the blockers can\u2019t tell who\u2019s getting it','To stay warm','It\u2019s a rule','To be ready to serve'],'If three hitters go hard, the block has to guess. If one goes, it doesn\u2019t.'],
['f2','lesson','space','What does a good middle approach do for the outside hitter?',['Holds the other middle, so the outside sees one blocker','Moves the set closer to the net','Gives the outside more time to rest','Nothing, they\u2019re separate plays'],'Their middle has to respect the quick, which makes them late to the pin.'],
['f3','lesson','offnet','Why do hitters back off the net before attacking?',['To get a run-up and see the block','To get out of the setter\u2019s way','To cover the back row','To avoid a net fault'],'You need room for a full approach to jump high and swing hard.'],
['f4','lesson','offnet','Who starts their approach first?',['The quick middle','The outside on a high set','The back-row hitter','Everyone goes together'],'The quick is timed off the pass. High sets give you time to wait and see the ball.'],
['f5','lesson','choices','The pass is bad and the setter is running. What\u2019s the smart set?',['High and off the net to the outside','A quick to the middle','A fast back set','Tip it over right away'],'Give your hitter time and space. Fancy sets need a good pass.'],
['f6','lesson','choices','Why does the setter stand a little right of middle?',['Most of the hitters are in front of them, on the left','It\u2019s closest to position 1','To hide from the blockers','Because setters are right-handed'],'Setting forward is easier than setting backward, so the bigger side is in front.'],
['f7','lesson','cover','Your teammate is about to hit. What do you do?',['Move in close and get low','Get ready to celebrate','Go to the end line','Stand still so you don\u2019t distract them'],'Blocked balls drop fast and close. Being near gives you another chance.'],
['f8','lesson','cover','The hit gets past the block and they dig it. Where do you go?',['Straight to your defensive base','Stay and keep covering','To the serving line','To your starting rotation spot'],'The rally isn\u2019t over. Get to base before their setter touches the ball.']
].map(q=>({id:q[0],tp:q[1],l:q[2],q:q[3],a:q[4],e:q[5]}));

const QZ = (() => {
  const LEN=10; let run=null,B=null,who='guest',spotRole=null;
  const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const zoneAt=u=>{const c=Math.min(2,Math.max(0,Math.floor(u[0]*3))),r=u[1]>=.5?1:0;return[[4,3,2],[5,6,1]][r][c];};
  const C={1:[.83,.75],2:[.83,.25],3:[.5,.25],4:[.17,.25],5:[.17,.75],6:[.5,.75]},grid=k=>VB.ROTS.map(i=>C[VB.zone(i,k)]);
  const PLACE={1:'right back',2:'right front',3:'middle front',4:'left front',5:'left back',6:'middle back'};
  const next=z=>z===1?6:z-1;
  /* questions made from the court model, so they cover every rotation */
  function made(){
    const o=[];
    for(let z=1;z<=6;z++){
      o.push({id:'tz'+z,tp:'court',l:'court',tap:'zone',q:`Tap position ${z}.`,z,view:{blank:1,under:VB.D.grid()},e:`Position ${z} is ${PLACE[z]}.`});
      o.push({id:'tp'+z,tp:'court',l:'court',tap:'zone',q:`Tap ${PLACE[z]}.`,z,view:{blank:1,under:VB.D.grid()},e:`${PLACE[z][0].toUpperCase()+PLACE[z].slice(1)} is position ${z}.`});
      o.push({id:'nx'+z,tp:'rot',l:'rotate',tap:'zone',q:`You\u2019re in position ${z}. Your team wins the serve back. Tap where you go next.`,z:next(z),view:{blank:1,under:VB.D.grid()+VB.D.text(C[z][0],C[z][1]+.02,'You')},e:`One spot clockwise takes you from ${z} to ${next(z)}.`+(z===2?' You\u2019re the new server.':'')});
    }
    VB.ROTS.forEach(k=>{const sz=VB.setZ(k),f=VB.isFront(sz),r=VB.SYS['51'].r,s2=VB.ROTS.find(i=>VB.zone(i,k)===2),opz=VB.zone(3,k),g={pos:grid(k),k,lib:false};
      o.push({id:'sv'+k,tp:'rot',l:'rotate',tap:'player',q:'Your team is receiving and wins the rally. Tap the player who serves next.',i:s2,view:g,e:'The player in position 2, right front, rotates to position 1 and serves.'});
      o.push({id:'fb'+k,tp:'rot',l:'court',q:`The setter is in position ${sz}. Is the setter in the front row or the back row?`,a:f?['Front row','Back row']:['Back row','Front row'],view:g,e:f?`Position ${sz} is in the front row, so the setter can attack or dump the second ball, and you have two other front-row hitters.`:`Position ${sz} is in the back row, so you have three front-row hitters.`});
      o.push({id:'op'+k,tp:'rot',l:'jobs',tap:'zone',q:`In a 5-1, the setter is in position ${sz}. Tap the position where the opposite is.`,z:opz,view:{blank:1,under:VB.D.grid()+VB.D.text(C[sz][0],C[sz][1]+.02,'Setter')},e:`The opposite is always three spots away. Setter in ${sz} means opposite in ${opz}.`});
      const legal=VB.stock('51',k,'receive','base');
      o.push({id:'lg'+k,tp:'over',l:'overlap',q:'The serve is about to be hit. Is this legal?',a:['Legal','Overlap fault'],view:{pos:legal,k,lib:false,lab:'zone'},e:'Legal. Check the neighbors: 4, 3, 2 in order in front, 5, 6, 1 in order in back, and each front-row player ahead of the one behind them.'});
      const bad=broken(k,legal);
      o.push({id:'il'+k,tp:'over',l:'overlap',q:'The serve is about to be hit. Is this legal?',a:['Overlap fault','Legal'],view:{pos:bad.pos,k,lib:false,lab:'zone'},fix:bad.pair,e:`Overlap. The player in ${VB.zone(bad.pair[0],k)} has to be ${bad.pair[2]} the player in ${VB.zone(bad.pair[1],k)}.`});
    });
    return o;
  }
  /* swap one pair of neighbours to make a clear fault, keeping everyone on the court */
  function broken(k,legal){const at=z=>VB.ROTS.find(i=>VB.zone(i,k)===z),P=[[4,3],[2,1],[6,1],[3,2],[5,6],[4,5]];
    for(let n=0;n<6;n++){const[a,b]=P[(k+n)%6].map(at),pos=legal.map(p=>[...p]);[pos[a],pos[b]]=[pos[b],pos[a]];const f=VB.overlaps(pos,k,false);if(f.length)return{pos,pair:f.find(x=>x.includes(a)&&x.includes(b))||f[0]};}}
  function spots(){const L=VB.store(),sys=L.sys,o=[],role=spotRole===null?L.me:spotRole;
    VB.ROTS.forEach(k=>[['receive','base'],['defend','base'],['defend','l'],['defend','r']].forEach(([ph,opt])=>{
      let i=role==='L'?(VB.ROTS.map(a=>VB.person(a,k,false,true)).find(p=>p.lib)||{}).i:+role;if(i===undefined||(role!=='L'&&VB.person(i,k,false).lib))return;
      const pos=VB.stock(sys,k,ph,opt),z=VB.zone(i,k),w=ph==='receive'?'They\u2019re about to serve':opt==='base'?'The ball is on their side and they haven\u2019t set it yet':opt==='l'?'Their left side is hitting, on your right':'Their right side is hitting, on your left';
      o.push({id:['sp',sys,role,k,ph,opt].join('-'),tp:'spot',l:ph==='receive'?'pass3':opt==='base'?'base':'wing',tap:'spot',i,q:`Setter in ${VB.setZ(k)}, and you\u2019re in ${z}. ${w}. Tap where you stand.`,k,ph,opt,view:{pos,k,sys},e:VB.jobText(i,sys,k,ph,opt,pos)});}));
    return o;}
  const pool=t=>[...BANK.filter(q=>q.tp!=='lesson'),...made(),...spots()].filter(q=>t==='mix'||q.tp===t);
  const mine=()=>{const Q=VB.store().quiz;return Q[who]=Q[who]||{};};
  function record(id,ok){const m=mine(),r=m[id]=m[id]||[0,0,0];r[1]++;if(ok)r[0]++;r[2]=ok?1:0;PH.answered(who);save();}
  /* misses come back first, then new questions, then ones already learned */
  function choose(t){const m=mine();let p=t==='miss'?pool('mix').filter(q=>m[q.id]&&!m[q.id][2]):pool(t);const rank=q=>m[q.id]?(m[q.id][2]?2:0):1;
    p=shuffle(p).sort((a,b)=>rank(a)-rank(b));
    if(t==='mix'||t==='miss'){const by={};p.forEach(q=>(by[q.tp]=by[q.tp]||[]).push(q));p=[];while(Object.values(by).some(x=>x.length))Object.values(by).forEach(x=>x.length&&p.push(x.shift()));}
    return shuffle(p.slice(0,LEN));}
  const learned=(w,t)=>{const m=VB.store().quiz[w]||{},p=pool(t);return[p.filter(q=>m[q.id]&&m[q.id][2]).length,p.length,p.filter(q=>m[q.id]).length];};
  function picker(id){return state.players.length&&!document.body.classList.contains('as-player')?`<label class="lwho">Who\u2019s learning?<select id="${id}"><option value="guest">Just practicing</option>${state.players.map(p=>`<option value="${esc(p.id)}" ${p.id===who?'selected':''}>${esc((p.num!=null?'#'+p.num+' ':'')+p.name)}</option>`).join('')}</select></label>`:'';}
  function setWho(v){who=player(v)?v:'guest';const p=player(who);if(p){const c=VB.cast(),s=Object.keys(c).find(s=>c[s]===who),i=VB.SYS[VB.store().sys].r.findIndex(r=>VB.ROLE[r]===p.pos);spotRole=s!==undefined?(s==='L'?'L':+s):p.pos==='Libero'||p.pos==='Defensive specialist'?'L':i>=0?i:null;}else spotRole=null;}
  function home(){
    run=null;B=null;if(who!=='guest'&&!player(who))setWho('guest');const m=mine(),miss=pool('mix').filter(q=>m[q.id]&&!m[q.id][2]).length,L=VB.store(),role=spotRole===null?L.me:spotRole,r=VB.SYS[L.sys].r;
    const labels=r.map((x,i)=>r.indexOf(x)!==i?VB.ROLE[x]+' 2':VB.ROLE[x]);
    const kids=state.players.filter(p=>Object.keys(L.quiz[p.id]||{}).length);
    $('#quiz').innerHTML=`<div class="panel lrn-head"><h2>Quiz</h2><p class="empty">Ten questions at a time. Anything you miss comes back until you get it.</p>${picker('qzWho')}
      <div class="row"><button type="button" class="btn go" data-qz="mix">Mixed quiz</button>${miss?`<button type="button" class="btn alt" data-qz="miss">Practice my misses (${miss})</button>`:''}</div></div>
      <div class="panel"><h2>Topics</h2><div class="qtopics">${TOPICS.map(([id,n,d])=>{const[a,b]=learned(who,id);return`<button type="button" class="lcard qtopic" data-qz="${id}"><b>${n}</b><span>${d}</span><span class="lprog"><i style="width:${a/b*100}%"></i></span><span>${a} of ${b} learned</span></button>`;}).join('')}</div>
      <label class="lwho">Position for \u201cFind your spot\u201d<select id="qzRole">${labels.map((x,i)=>`<option value="${i}" ${role===i?'selected':''}>${x}</option>`).join('')}<option value="L" ${role==='L'?'selected':''}>Libero</option></select></label></div>
      ${kids.length&&!document.body.classList.contains('as-player')?`<div class="panel"><h2>Team results</h2><p class="empty">Share of each topic learned. A dash means not started.</p><div class="totals-scroll"><table class="qtab"><tr><th>Player</th>${TOPICS.map(t=>`<th>${t[1]}</th>`).join('')}<th>Lessons</th></tr>${kids.map(p=>{const keep=[who,spotRole];setWho(p.id);const row=TOPICS.map(t=>{const[a,b,c]=learned(p.id,t[0]);return`<td>${c?Math.round(a/b*100)+'%':'\u2013'}</td>`;}).join('');[who,spotRole]=keep;return`<tr><td>${esc(p.name)}</td>${row}<td>${LESSONS.filter(l=>(L.done[p.id]||{})[l.id]).length} of ${LESSONS.length}</td></tr>`;}).join('')}</table></div></div>`:''}`;
  }
  function start(t){const qs=choose(t);if(!qs.length){home();return;}run={t,qs,n:0,ok:0,miss:[],ans:null};
    $('#quiz').innerHTML=`<div class="row lsp lbar"><b id="qzN"></b><button type="button" class="btn alt" data-qza="quit">End quiz</button></div><div class="lrn-two" id="qzGrid"><div id="qzCourt"></div><div class="panel" id="qzSide" aria-live="polite"></div></div>`;
    B=VB.board($('#qzCourt'),110);B.svg.addEventListener('click',tap);show();scrollTo(0,0);}
  function show(){
    const q=run.qs[run.n],done=run.ans!==null;$('#qzN').textContent=`Question ${run.n+1} of ${run.qs.length}`;
    const v=q.view,hasCourt=!!v;$('#qzGrid').classList.toggle('solo',!hasCourt);$('#qzCourt').hidden=!hasCourt;
    if(v){const w={...v,over:''};B.svg.classList.toggle('tapme',!!q.tap&&!done);
      if(q.tap==='spot'){w.names=null;if(!done)w.hide=[q.i];else w.me=q.i;const ov=VB.overlay(B,v.sys,q.k,q.ph,q.opt,v.pos);w.under=ov.under;w.over=ov.over;}
      if(q.tap==='player'&&done)w.me=q.i;
      if(done&&q.fix)w.over=VB.D.line(v.pos[q.fix[0]],v.pos[q.fix[1]]);
      if(done&&q.tap==='zone')w.under=(v.under||'')+VB.D.area(C[q.z][0]-1/6+.01,C[q.z][1]-.24,1/3-.02,.48,run.ans.u?String(q.z):'','#13804e');
      if(done&&run.ans.u&&!run.ans.ok)w.over+=`<g transform="translate(${VB.X(run.ans.u[0])} ${VB.Y(run.ans.u[1])})"><circle r="3" fill="#c62828"/><path d="M-1.200-1.200L1.200 1.200M1.200-1.200L-1.200 1.200" stroke="#fff" stroke-width=".9"/></g>`+(q.tap==='spot'?VB.D.line(run.ans.u,v.pos[q.i],'#0b1b3a'):'');
      B.draw(w);}
    q.opts=q.a?(q.opts||(q.a.length===2?[...q.a.map((t,i)=>({t,ok:!i}))].sort((a,b)=>a.t<b.t?1:-1):shuffle(q.a.map((t,i)=>({t,ok:!i}))))):null;
    $('#qzSide').innerHTML=`<h3 class="lname">${q.q}</h3>${q.opts?`<div class="qopts">${q.opts.map((o,i)=>`<button type="button" class="qopt ${!done?'':o.ok?'ok':i===run.ans.i?'no':''}" data-qo="${i}" ${done?'disabled':''}>${o.t}</button>`).join('')}</div>`:done?'':q.tap==='zone'?`<div class="qkeys" role="group" aria-label="Or choose a position">${[4,3,2,5,6,1].map(z=>`<button type="button" class="qopt" data-qzone="${z}" aria-label="${PLACE[z]}">${z}</button>`).join('')}</div><p class="empty">Tap the court, or use these buttons.</p>`:'<p class="empty">Tap the court to answer.</p>'}
      ${done?`<div class="qfb ${run.ans.ok?'ok':'no'}"><b>${run.ans.ok?'Right':'Not quite'}</b><p>${q.e}</p></div><div class="row"><button type="button" class="btn go" data-qza="next">${run.n+1<run.qs.length?'Next question':'See your score'}</button><button type="button" class="btn alt" data-qza="lesson" data-l="${q.l}">Read the lesson</button></div>`:''}<p class="empty">${run.ok} right so far</p>`;
  }
  function answer(ok,x){const q=run.qs[run.n];run.ans={ok,...x};if(ok)run.ok++;else run.miss.push(q);record(q.id,ok);show();const b=$('#qzSide [data-qza=next]');if(b){b.focus({preventScroll:true});if(innerWidth<900)b.scrollIntoView({block:'nearest',behavior:'smooth'});}}
  function tap(e){if(!run||run.ans||run.end)return;const q=run.qs[run.n];if(!q.tap)return;const u=B.pt(e);
    if(q.tap==='player'){const g=e.target.closest('.tk');if(g)answer(+g.dataset.i===q.i,{});return;}
    if(u[0]<0||u[0]>1||u[1]<0||u[1]>1.05)return;
    if(q.tap==='zone')answer(zoneAt(u)===q.z,{u});else{const t=q.view.pos[q.i];answer(Math.hypot(u[0]-t[0],u[1]-t[1])<.19,{u});}}
  function finish(){const n=run.qs.length,s=run.ok;run.end=true;$('#quiz').innerHTML=`<div class="panel qend"><h2>${s} of ${n}</h2><p class="ljob">${s===n?'Perfect. Try another topic, or a different position in Find your spot.':s>=n*.7?'Strong work. Clean up the misses and you\u2019ve got it.':'Good start. Read the lessons below, then go again.'}</p><div class="row"><button type="button" class="btn go" data-qz="${run.t==='miss'?'miss':run.t}">Go again</button><button type="button" class="btn alt" data-qza="quit">All topics</button></div></div>
      ${run.miss.length?`<div class="panel"><h2>What to review</h2>${run.miss.map(q=>`<div class="qmiss"><b>${q.q}</b><p>${q.a?`Answer: ${q.a[0]}. `:''}${q.e}</p><button type="button" class="btn alt" data-qza="lesson" data-l="${q.l}">Read the lesson</button></div>`).join('')}</div>`:''}`;scrollTo(0,0);}
  $('#quiz').addEventListener('click',e=>{const t=e.target.closest('[data-qz]'),a=e.target.closest('[data-qza]'),o=e.target.closest('[data-qo]'),z=e.target.closest('[data-qzone]');
    if(t)start(t.dataset.qz);
    else if(o&&run&&!run.ans){const i=+o.dataset.qo;answer(run.qs[run.n].opts[i].ok,{i});}
    else if(z&&run&&!run.ans)answer(+z.dataset.qzone===run.qs[run.n].z,{});
    else if(a){const x=a.dataset.qza;if(x==='quit'){home();scrollTo(0,0);}else if(x==='lesson')LS.open(a.dataset.l);else{run.n++;run.ans=null;if(run.n>=run.qs.length)finish();else{show();if(innerWidth<900)scrollTo({top:0,behavior:'smooth'});}}}});
  $('#quiz').addEventListener('change',e=>{if(e.target.id==='qzWho'){setWho(e.target.value);home();}if(e.target.id==='qzRole'){spotRole=e.target.value==='L'?'L':+e.target.value;home();}});
  return{render(){if(!run)home();},start,shuffle,record,picker,setWho,who:()=>player(who)?who:'guest',missed(){const m=mine();return pool('mix').filter(q=>m[q.id]&&!m[q.id][2]).length;},forLesson:id=>shuffle(BANK.filter(q=>q.l===id)).slice(0,3).map(q=>({...q})),pool};
})();
