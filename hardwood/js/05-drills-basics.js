/* ---------- The basics: five drills for each skill, first lesson to game speed ----------
   [name, coach this, move on when] for a drill already in 05-drills.js.
   New drills add [level, players, one line, how to run it]. Sources are listed in README.md. */
const BASICS = {
  'Ball handling': [
    ['Stationary dribble series', 'Pound it, and keep the ball around knee height.', '30 seconds with each hand, no loss'],
    ['Two-ball dribbling', 'Eyes on the wall, not the balls.', 'Both rounds without a loss'],
    ['Heads-up dribbling', 'Keep your eyes up all the time.', '10 signals in a row', 'Beginner','1+',"Dribble and follow the coach\u2019s silent hand signals.","The coach stands in front and points: left, right, forward, back, or switch hands. Dribblers follow without a word being said, so they have to look up. Go 45 seconds, rest, and repeat. Later, hold up fingers and have them call the number."],
    ['Zigzag dribble', 'Change your speed as well as your direction.', 'Two clean trips at game speed'],
    ['Shadow defender', 'Scan the floor before each move.', '4 of 5 trips under control', 'Intermediate','2',"Go to the rim with a defender one step behind who can\u2019t steal.","Start at half court with a defender trailing one step behind. The defender mirrors your hips but can\u2019t reach. Get to the rim with changes of speed and direction. After five trips each, let the defender play live."]
  ],
  'Passing': [
    ['Partner passing', 'Step to your target and finish with your thumbs down.', '20 without a drop'],
    ['Quick back and forth', 'Have your hands ready before the ball arrives.', 'One full trip around with no drops', 'Beginner','4+',"One passer works around an arc. Every pass comes straight back.","One player stands in the middle and the rest spread around an arc. Pass to the first, who passes right back, then on to the next. The return has to match the pass: chest for chest, bounce for bounce. Go around both ways, then change the middle."],
    ['Give and go', 'Pass, then move.', '8 of 10 clean catches on the cut', 'Beginner','2+',"Pass, cut hard to the rim, catch the return and finish.","Dribble in from the wing and pass to a coach or teammate at the elbow. Cut hard to the rim with a target hand up, catch the return and finish. Switch sides after five. Later, put a defender on the cutter."],
    ['Pass it down the line', 'Lead the runner with the pass.', 'The full floor with no drops', 'Beginner','5+',"Run the floor, passing to each teammate on the sideline and getting it back.","Space four or more teammates along the sideline. The runner passes to each one and gets it back on the move, with no dribbling, then finishes with a layup. The runner joins the end of the line and everyone moves up one."],
    ['Monkey in the middle', 'Fake one way, pass another.', '10 straight passes']
  ],
  'Shooting': [
    ['Form shooting', 'Your shooting arm makes an L. Your elbow finishes above your eyes.', '8 of 10 with one hand at each of 5 spots, 3 to 5 feet out'],
    ['Add the guide hand', 'Keep your guide hand still.', '8 of 10 at each of 5 spots, 3 to 5 feet out', 'Beginner','1',"One-hand shots with the other hand beside the ball, not touching it.","Shoot 10 from each of five spots, 3 to 5 feet from the rim. Hold your guide hand at the side of the ball, fingers up, without touching it. If the guide hand moves during the shot, that shot doesn\u2019t count."],
    ['Set to go', 'Legs and arm go together, with no pause.', '28 of 40', 'Beginner','1',"Start with the ball at your shoulder and shoot in one smooth motion.","Take 10 shots each from 3, 6, 9 and 12 feet. Start with the ball at your shoulder and your arm bent at about 90 degrees. Extend your legs and shoot together, with little or no jump. Only step back while your form stays the same."],
    ['Step in and shoot', 'The ball starts up just before you jump.', '60 shots with smooth form', 'Intermediate','1',"Step into the shot from 8 to 10 feet with both footwork patterns.","From 8 to 10 feet, step into your shot. Do three sets of 20, with 10 stepping in off each foot. Your legs push as your foot hits the floor and the ball keeps moving. Move back about 5 feet only if every set stays smooth."],
    ['Shooting off the pass', 'Feet and hands ready before the catch.', 'Half your shots with good form', 'Intermediate','2',"Catch and shoot from 10 feet, off each lead foot.","A partner passes from under the rim. Catch in rhythm and shoot, 30 off each lead foot from 10 feet. Get ready before the ball arrives, not after. Stronger shooters can move back to 15 feet or more."]
  ],
  'Finishing': [
    ['Mikan drill', 'Keep the ball above your shoulders.', '10 makes in 30 seconds'],
    ['Reverse Mikan', 'Find the backboard with your eyes early.', '8 makes in 30 seconds', 'Beginner','1',"The Mikan rhythm, with a reverse finish on each side.","Start under the rim with your back to the baseline side you\u2019re finishing on. Step across, reach back and lay it in off the glass, catch it, and go the other way. Keep the ball high the whole time. Go for 30 seconds."],
    ['Weak-hand Mikan', 'Soft touch, high on the glass.', '8 makes in 30 seconds', 'Beginner','1',"Every finish with your weaker hand, on both sides of the rim.","Run the Mikan drill for 30 seconds using only your weaker hand, on both sides. Catch with two hands and finish with one. Count makes and write the number down so you can beat it next time."],
    ['Half-court layups', 'Full speed, then under control at the rim.', '8 of 10 on each side', 'Beginner','1+',"Attack from half court, finish, rebound and dribble back.","Dribble in from half court at full speed, slow your last two steps and finish. Get your own rebound and dribble back with the other hand. Take 10 from the right with your right hand, then 10 from the left with your left."],
    ['Head fake and go', 'Sell it with your upper body.', '6 of 10 against a defender', 'Intermediate','2',"Fake the shot, then finish or drive past.","Catch near the block or the wing. Show the ball and lift your head and shoulders without straightening your legs. If the defender rises, drive past. If not, shoot. Learn it with no defender, then add one who reacts honestly."]
  ],
  'Rebounding': [
    ['Self-toss rebound', 'Two hands, at the top of your jump.', '8 of 8 with a strong catch', 'Beginner','1',"Toss it up, jump, and catch it at your highest point.","Toss the ball up in front of you, or off the backboard. Jump and catch it with two hands as high as you can, land wide and bring it to your chin. Do three sets of eight."],
    ['Box out on \u201cshot\u201d', 'Contact first, ball second.', '5 straight box-outs held', 'Beginner','4+',"On the call, find your player and box out. No ball at first.","Pair up around the lane, offense and defense. When the coach yells \u201cshot,\u201d each defender finds their player, makes contact, turns and holds them off for 3 seconds. When that\u2019s solid, use a real shot and play the rebound."],
    ['Foul-shot box-out', 'Know your spot and your player.', 'The inside player gets 4 of 5 misses', 'Beginner','4+',"Line up as for a free throw, box out and rebound.","Fill the lane spots as you would for a free throw. On the release, the inside players step in and box out. Whoever gets the rebound shoots next. Everyone moves over one spot after each shot."],
    ['Find and seek', 'Find the nearest player fast.', 'The inside group wins 7 of 10', 'Intermediate','6+',"One group crashes from the arc. The other has to find them and box out.","One group starts under the rim and the other starts outside the arc. The coach shoots and calls \u201cshot.\u201d The outside group crashes, and each inside player finds the nearest one and boxes out. Switch after five shots."],
    ['One on one on one', 'Box out, even in a crowd.', 'Three rebounds in one round', 'Intermediate','3+',"One shoots, everyone else fights for the rebound.","One player shoots from outside the lane and nobody guards the shot. Everyone else boxes out and goes for the ball. Whoever gets it becomes the next shooter. Play 2-minute rounds and count rebounds. Stop it if it gets rough."]
  ],
  'Defense': [
    ['Stance and slide', 'Knees bent, and your feet never cross.', 'Two trips across without standing up'],
    ['Mirror drill', 'Stay low and balanced.', '20 seconds without losing them', 'Beginner','2',"Copy every move your partner makes.","Face a partner about 6 feet away. One leads with slides, drop steps and short sprints, and the other copies. Go for 20 seconds, rest, then switch. Watch the leader\u2019s hips, not their feet or head."],
    ['Closeout one on one', 'Sprint, hands up, and no straight drive.', '3 stops out of 5'],
    ['Man in the hole', "If you\u2019re beaten, turn and sprint to cut them off.", 'Turn the ball twice on each trip', 'Advanced','4',"One defender guards three ball handlers in a row.","Work in an alley about a third of the floor wide. The defender guards the first ball handler up the floor, a second one back and a third one up again, then rotates out. Turn the ball, stay in front, and sprint to recover."],
    ['Shell drill, 4 on 4', 'Jump to the ball on every pass.', '3 stops in a row']
  ]
};
Object.entries(BASICS).forEach(([skill, l]) => l.forEach(([name,,, level, players, line, how]) => { if (level && !DRILLS.some(d => d[0].toLowerCase() === name.toLowerCase())){ DRILLS.push([name, skill, level, players, line]); DETAILS[name] = how; } }));
const basicOf = n => { for (const l of Object.values(BASICS)){ const i = l.findIndex(x => x[0] === n); if (i >= 0) return {i, cue:l[i][1], next:l[i][2]}; } return null; };
const coachHTML = n => { const b = basicOf(n); return b ? `<dl class="dcoach"><div><dt>Coach this</dt><dd>${esc(b.cue)}</dd></div><div><dt>Move on when</dt><dd>${esc(b.next)}</dd></div></dl>` : ''; };
