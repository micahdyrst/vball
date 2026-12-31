/* ---------- Drills ---------- */
const DRILLS = [
  ['Partner pass and set','Receiving','Beginner','2+','Partners stand 3 meters apart. One tosses, the other passes to a target, catches, and swaps. Focus on platform angle and moving to the ball.'],
  ['Serve and receive 6v6','Serving','Intermediate','12','One team serves, the other passes to a target at the net. Score a point for each pass that reaches the setter in the target zone.'],
  ['Target serving','Serving','Beginner','Any','Place cones or towels in zones 1, 5, and 6. Each player serves 10 balls and tracks how many hit a zone.'],
  ['Wall setting','Setting','Beginner','1','Set to a spot on the wall above head height. Do 20 clean contacts, then step back one stride and repeat.'],
  ['Hitting lines','Hitting','Intermediate','6+','Hitters line up at position 4. A coach or setter tosses, the hitter takes a full approach and swings to the open court.'],
  ['Block and cover','Blocking','Advanced','8','Middle and outside block a live hitter while back-row players cover tips and deflections. Rotate roles every 5 attacks.'],
  ['Pepper','Defense','Beginner','2-3','Pass, set, hit in a continuous rally with control. Keep the ball alive as long as you can.'],
  ['Queen of the court','Defense','Intermediate','9+','One side defends against a stream of attackers. Win a rally to stay on court, lose and rotate out.'],
  ['Transition footwork','Hitting','Advanced','6','From a block at the net, players backpedal off the net and take the approach on a free ball. Work on three-step and four-step timing.'],
  ['Serve receive triangle','Receiving','Intermediate','3','Three passers in a triangle receive serves from the opposite side. Call "mine" and communicate on every ball.'],
  ['Down Ball Hitting Drill','Hitting','Beginner','Any','Warm up your players’ hitting hands with this simple drill. Athletes position the ball in front of their hitting shoulder, then strike the ball against the floor using the entire area of their hitting hand.'],
  ['Toss Up Setting Drill','Setting','Beginner','Any','Train players on proper ball and body position while setting. Athletes place one foot slightly ahead of the other, then toss the ball above their heads and catch it with fingers spread.'],
  ['Fizzles Setting Drill','Setting','Beginner','Any','Help players get a feel for the ball in their hands with "fizzles." Players toss the ball above their heads, then set a low ball to themselves for three reps.'],
  ['Four Sets Drill','Setting','Beginner','Any','Work on low-to-high ball control with this basic setting drill. Players set a low ball to themselves for three reps, then finish with one high set.'],
  ['Low Catch Passing Drill','Receiving','Beginner','Any','Get players used to handling the ball in a low body position with this beginner passing drill. Athletes toss the ball high into the air, allow it to bounce once, then catch it just before it hits the floor a second time while in a low base.'],
  ['Volleyball Burpee Passing Drill','Receiving','Beginner','Any','A progression of the low catch passing drill that teaches players to move with the ball. After catching the ball in a low position, players tap it on the floor to the right, middle, and left of their bodies, then pop up to a standing position.'],
  ['Deliver and Pop Serve Drill','Serving','Beginner','Any','Get players comfortable with the overhand serve toss by teaching them to "deliver" the ball at the top of their reach, then drop the ball to the floor. Next, have them add a small toss at the delivery point, then contact the ball with a "pop" from their serving hand.'],
  ['10 to Kill Ball Control Drill','Ball Control','Intermediate','12','Practice ball control with this cooperative 6 vs. 6 drill that encourages both teams to work together. Once the ball has crossed the net 10 times, either side can attempt a kill to win a big point. The first team to score five big points wins!'],
  ['Popcorn Ball Control Drill','Ball Control','Beginner','Any','Get athletes comfortable with ball control using "long and strong" arms. Players bounce a volleyball from arm to arm using a single bounce, then progress to a double bounce.'],
  ['Big Kernel Little Kernel Ball Control Drill','Ball Control','Beginner','Any','In this variation on the popcorn drill, players practice control by bouncing a ball from arm to arm using a little bounce, big bounce pattern.'],
  ['Five-Second Rule Ball Control Drill','Ball Control','Intermediate','Any','Challenge your players with this variation on the popcorn drill that requires them to touch the floor on alternating high bounces.'],
  ['Muscle Memory Throws Drill','Hitting','Beginner','2','In this partner drill, players practice four muscle memory throws that help them develop proper hitting and serving technique.'],
  ['Serve Receive Wave Drill','Receiving','Intermediate','Any','Servers send balls across the net and opposing passers return the ball to a target player. After 10 good passes, servers and passers swap positions and the drill repeats for another 10 points.'],
  ['Flip Flop Passing Drill','Receiving','Beginner','3','Two players take turns tossing balls to a passer between them. After passing the ball to the first tosser, the passer rotates 180° to receive and return the ball to the second tosser.'],
  ['Movement Circuit Drill','Defense','Beginner','2+','Partners move side by side down the court: shuffle, crossover steps, blocking footwork and a three-step approach, finishing each lap by tossing a ball back and forth. Coach every rep for balanced, quiet feet before adding speed.'],
  ['Toss to Pass Drill','Receiving','Beginner','2','A partner tosses an easy ball to the middle of the passer\'s body and the passer returns it with a steady platform. Start with balls right at the passer, then add one shuffle to either side. Swap after ten good passes.'],
  ['Toss Pass Target Triangle Drill','Receiving','Beginner','3','A tosser stands across the net, a passer in the middle and a target player near the net. The passer sends each ball to the target, alternating left and right tosses. Aim high and toward the middle of the court, not at the net.'],
  ['Two Passer Seam Drill','Receiving','Beginner','4','Add a second passer next to the first so they share the court. Tosser sends balls into the gap between them. Players call "mine" early and learn who takes the ball in the seam.'],
  ['Cooperative 2v2 Mini Game','Ball Control','Beginner','4','Two players per side play a simple game: first contact passes up, second contact sends it over. Start by counting how many times the pair can keep the ball going, then move to playing for points.'],
  ['Serving Progression Drill','Serving','Beginner','4+','Partners serve back and forth across the net, starting close to the net. Move back one step each time both players serve three in a row. Technique comes first, distance second.'],
  ['Self Toss to Set Drill','Setting','Beginner','1','Toss the ball above the forehead, set it to a high spot, and catch it. Once that is steady, toss farther in front or to the side so the player has to move and square up to the ball.'],
  ['Setting Triangle Drill','Setting','Beginner','3','A tosser feeds a setter, who sets to a target player near the net. Begin with the setter standing still, then toss to different spots so the setter has to move. Later the tosser becomes a passer.'],
  ['Self Toss Hitting Drill','Hitting','Beginner','1','Toss the ball up, then hit it with a full arm swing over the net or into a back-row target. Start standing still, then add a short approach. Everyone hits in the same direction for safety.'],
  ['Hit From a Set Drill','Hitting','Beginner','2','A setter or coach gives a gentle set and the hitter attacks it. Begin with standing swings, then add the approach. Use a toss if the sets are too inconsistent.'],
  ['Wall Passing Drill','Receiving','Beginner','1','Pass the ball off a wall at head height and keep it going with platform contacts. Count clean passes in a row, then step back or move side to side between contacts.'],
  ['Shadow Blocking Drill','Blocking','Beginner','2','Partners face each other on opposite sides of the net. One mirrors the other\'s side-to-side moves, then both jump with hands up and over the tape. Practice shuffle steps, a quiet landing and pressing the hands over.'],
];
DRILLS.push(...state.customDrills.filter(d=>Array.isArray(d)&&d.length>=5));
const SKILLS = ['Serving','Receiving','Setting','Hitting','Blocking','Defense','Ball Control'];
const DETAILS = {
  "Partner pass and set": "Partners start 3 meters apart. The tosser feeds an easy ball, the passer sends it to a target with a steady platform, then the partner sets it back. Swap roles every 10 reps. Coach the feet first: get behind the ball and stay low.",
  "Serve and receive 6v6": "Split into two teams of six. Servers rotate through the back row while the receiving team passes to the setter at the net. Play to a set number of good passes, such as 15. Coach target-zone awareness and clear communication on the seams.",
  "Target serving": "Place cones or towels in zones 1, 5, and 6 on the far side. Each player serves 10 balls and tracks how many land in a zone. Have players call their target before each serve and use the same routine every time.",
  "Wall setting": "Stand a stride from the wall and set to a spot above head height for 20 clean contacts. Step back one stride and repeat. Coach a stable base, hands shaped like a window above the forehead, and full leg and arm extension.",
  "Hitting lines": "Hitters line up at position 4 and take turns. A setter or coach tosses, and the hitter takes a full approach, jumps, and swings to the open court. Start with a three-step approach and watch the last two steps, the arm swing, and a balanced landing on two feet.",
  "Block and cover": "The middle and outside blockers face a live hitter while back-row players cover tips and deflections. Run 5 attacks per round, then rotate roles. Coach hands over the net, jumping after the hitter, and covering behind the block.",
  "Pepper": "Partners pass, set, and hit in a continuous controlled rally. The hit should be easy enough for the partner to dig. Count total contacts and try to beat the record. Coach quiet hands and keeping every ball playable.",
  "Queen of the court": "One side defends against a stream of attackers. Win a rally to stay on the court, lose and rotate out. Coach reading the hitter, staying low, and moving quickly into attack after a dig.",
  "Transition footwork": "Start at the net in a blocking posture. After the block, backpedal off the net, turn, and take the approach on a free ball from the setter. Coach opening up to the court on the way back and balanced timing into the three- or four-step approach.",
  "Serve receive triangle": "Three passers stand in a triangle across from a server. Passers call 'mine' on every serve and pass to a target. Coach seam communication, angled platforms, and a stable base before contact.",
  "Down Ball Hitting Drill": "Stand with the ball in front of your hitting shoulder, then strike it down to the floor with the whole palm of your hitting hand. Do 15 reps. Coach a high elbow, a quick wrist snap, and a full follow-through.",
  "Toss Up Setting Drill": "Take a stance with one foot slightly ahead of the other. Toss the ball above your forehead and catch it with your fingers spread in a window shape. Do 10 reps. Coach getting under the ball and bending the knees.",
  "Fizzles Setting Drill": "Toss the ball above your head, then set a low ball to yourself three times in a row. Coach soft hands, bent knees, and keeping the ball in the same spot above the forehead.",
  "Four Sets Drill": "Set a low ball to yourself three times, then finish with one high set. Repeat for 5 rounds. Coach even control on the low sets and extending the legs on the high one.",
  "Low Catch Passing Drill": "Toss the ball high, let it bounce once, then catch it just before the second bounce while in a low base with your arms out front. Coach staying low, quick feet, and watching the ball all the way into the hands.",
  "Volleyball Burpee Passing Drill": "After the low catch, tap the ball on the floor to your right, middle, and left, then pop up to a standing position. Move your feet to the ball each time. Coach moving with the ball and keeping a low base.",
  "Deliver and Pop Serve Drill": "First, hold the ball at the top of your reach and let it drop to the floor to practice the delivery. Next, add a small toss at that delivery point. Finally, contact the ball with a pop from your serving hand. Coach a consistent toss and contact out in front.",
  "10 to Kill Ball Control Drill": "Two teams of six keep the ball in play over the net with controlled contacts. After 10 crossings, either side may attack for a kill and a big point. First team to five big points wins. Coach controlled three-contact sequences and talking.",
  "Popcorn Ball Control Drill": "Bounce the ball from forearm to forearm with a single bounce, keeping your arms long and strong, then progress to a double bounce. Coach a flat platform and small, controlled bounces.",
  "Big Kernel Little Kernel Ball Control Drill": "Bounce the ball arm to arm with a little bounce, then a big bounce, and repeat the pattern. Coach arm angle and a steady platform for each size of bounce.",
  "Five-Second Rule Ball Control Drill": "Bounce the ball arm to arm and touch the floor on alternating high bounces. Coach getting back up quickly and regaining control of the ball.",
  "Muscle Memory Throws Drill": "Partners take turns with each of the four throws, copying the arm motion of a hit or serve. Switch after each throw. Coach elbow height and a full follow-through.",
  "Serve Receive Wave Drill": "Servers send balls across the net and the passers send each one to a target player. After 10 good passes, servers and passers swap and the drill starts again. Coach target accuracy and stable platforms.",
  "Flip Flop Passing Drill": "Two tossers stand opposite each other with a passer between them. The passer returns a pass to the first tosser, turns 180 degrees, then receives and returns a ball to the second tosser. Coach quick turns and resetting the platform."
};
let drillSkill = SKILLS[0], openDrill = null;
function isHiddenDrill(d){return state.hiddenDrills.includes(d[0]);}
function visibleDrills(){return DRILLS.filter(d=>!isHiddenDrill(d));}
function ratingHTML(idx){
  if (!state.players.length) return '<p class="empty">Add players on the Roster tab to rate them.</p>';
  const r = state.ratings[DRILLS[idx][0]] || {};
  const sorted = [...state.players].sort((a,b) => (a.num??999)-(b.num??999));
  return sorted.map(p => `<div class="rate"><div class="rname">${esc(p.num != null ? '#'+p.num+' ' : '')}${esc(p.name)}<small class="rdate">${ratedNote(DRILLS[idx][0],p.id)}</small></div><div class="scale" role="group" aria-label="Rating for ${esc(p.name)}">` +
    [1,2,3,4,5,6,7,8,9,10].map(n => `<button class="sc ${r[p.id]===n?'on':''}" data-rate="${idx}" data-p="${p.id}" data-n="${n}" aria-pressed="${r[p.id]===n}">${n}</button>`).join('') + '</div></div>').join('') +
    `<button class="btn alt" data-clearrate="${idx}">Clear ratings</button>`;
}
function drillCard(d,idx){
  const open=openDrill===idx, favorite=state.favoriteDrills.includes(d[0]), custom=state.customDrills.some(x=>x[0]===d[0]);
  return `<div class="drill"><button class="dhead" data-open="${idx}" aria-expanded="${open}"><span class="dname">${esc(d[0])}</span><span class="tag">${d[3]==='Any'?'Any number':esc(d[3])+(d[3]==='1'?' player':' players')}</span></button><p style="margin:8px 0 0">${esc(d[4])}</p>${coachHTML(d[0])}<div class="drill-actions"><button type="button" class="btn alt favorite-btn ${favorite?'active':''}" data-fav="${idx}" aria-pressed="${favorite}">${favorite?'★ Favorited':'☆ Favorite'}</button>${custom?`<button type="button" class="btn del" data-remove="${idx}">Remove drill</button>`:`<button type="button" class="btn del" data-hide="${idx}">Remove from library</button>`}</div>`+
    (open ? `<div class="dmore"><h4>How to run it</h4><p style="margin:0 0 14px">${esc(DETAILS[d[0]] || d[4])}</p><h4>Rate each player (1 to 10)</h4>${ratingHTML(idx)}</div>` : '') + '</div>';
}
/* inside a skill, the five basics come first, in teaching order */
function drillGroups(l){
  const card=d=>drillCard(d,DRILLS.indexOf(d)),b=drillSkill==='Favorites'?[]:l.filter(d=>basicOf(d[0])).sort((x,y)=>basicOf(x[0]).i-basicOf(y[0]).i),rest=l.filter(d=>!b.includes(d));
  return b.length?`<h3 class="dsub">The basics, in order</h3>${b.map(card).join('')}${rest.length?`<h3 class="dsub">More drills</h3>${rest.map(card).join('')}`:''}`:l.map(card).join('');
}
function renderDrills(){
  const q=$('#dSearch').value.toLowerCase(), all=visibleDrills(), list=all.filter(d=>!q||(d[0]+d[4]).toLowerCase().includes(q));
  const favorites=list.filter(d=>state.favoriteDrills.includes(d[0]));
  $('#drillPills').innerHTML=`<button class="pill" role="tab" data-s="Favorites" aria-selected="${drillSkill==='Favorites'}">★ Favorites<small>${favorites.length}</small></button>`+SKILLS.map(skill=>`<button class="pill" role="tab" data-s="${skill}" aria-selected="${skill===drillSkill}">${skill}<small>${list.filter(d=>d[1]===skill).length}</small></button>`).join('');
  const shown=drillSkill==='Favorites'?favorites:list.filter(d=>d[1]===drillSkill);
  const heading=drillSkill==='Favorites'?'★ Favorite drills':drillSkill;
  $('#drillList').innerHTML=`<div class="group"><h2>${heading}</h2>`+(shown.length?drillGroups(shown):drillSkill==='Favorites'?'<p class="empty">No favorites yet. Select ☆ Favorite on any drill to add it here.</p>':'<p class="empty">No drills in this skill match your search.</p>')+'</div>';
}
function toggleFavorite(idx){const name=DRILLS[idx][0];state.favoriteDrills=state.favoriteDrills.includes(name)?state.favoriteDrills.filter(x=>x!==name):[...state.favoriteDrills,name];save();renderDrills();}
$('#drillList').addEventListener('click', e => handleDrillAction(e));
function handleDrillAction(e){
  const t=e.target.closest('button');if(!t)return;const d=t.dataset,idx=Number(d.open??d.rate??d.clearrate??d.fav??d.hide??d.remove);
  if(d.fav!==undefined){toggleFavorite(idx);return;}
  if(d.hide!==undefined||d.remove!==undefined){const name=DRILLS[idx][0];if(!confirm(`Remove “${name}” from the drill library?`))return;state.hiddenDrills.push(name);state.favoriteDrills=state.favoriteDrills.filter(x=>x!==name);save();renderDrills();return;}
  if(d.open!==undefined){openDrill=openDrill===idx?null:idx;}
  else if(d.rate!==undefined){const name=DRILLS[idx][0],r=(state.ratings[name]=state.ratings[name]||{});if(r[d.p]===+d.n){const last=[...state.ratingLog].reverse().find(x=>x.d===name&&x.p===d.p);if(last&&last.t===todayStr())delete r[d.p];else logRating(d.p,name,+d.n);}else{r[d.p]=+d.n;logRating(d.p,name,+d.n);}save();}
  else if(d.clearrate!==undefined){delete state.ratings[DRILLS[idx][0]];save();}else return;
  renderDrills();
}
$('#dSearch').addEventListener('input',renderDrills);
$('#drillPills').addEventListener('click',e=>{const b=e.target.closest('.pill');if(!b)return;drillSkill=b.dataset.s;renderDrills();});
$('#toggleDrillForm').onclick=()=>{$('#drillFormWrap').hidden=!$('#drillFormWrap').hidden;};
$('#cancelDrillForm').onclick=()=>{$('#newDrillForm').reset();$('#drillFormWrap').hidden=true;};
$('#newDrillSkill').innerHTML=SKILLS.map(x=>`<option>${x}</option>`).join('');
$('#newDrillForm').addEventListener('submit',e=>{e.preventDefault();const name=$('#newDrillName').value.trim();if(!name)return;if(DRILLS.some(d=>d[0].toLowerCase()===name.toLowerCase())){alert('A drill with that name already exists.');return;}const d=[name,$('#newDrillSkill').value,$('#newDrillLevel').value,$('#newDrillPlayers').value.trim()||'Any',$('#newDrillDescription').value.trim()];state.customDrills.push(d);DRILLS.push(d);save();drillSkill=d[1];$('#dSearch').value='';$('#newDrillForm').reset();$('#drillFormWrap').hidden=true;renderDrills();});
