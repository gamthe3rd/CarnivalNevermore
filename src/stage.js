// Logical coordinates keep a 16:9 composition. Draw at physical display density.
let density = 0,
  meeting = false,
  stageTime = 0,
  phase = 0,
  leaderMoving = false,
  otherMoving = false,
  otherFace = 0,
  otherWalk = 0;
function resizeGame() {
  let r = c.getBoundingClientRect(),
    n = cl(round(r.width * devicePixelRatio) / 640, 1, 6);
  if (n === density) return;
  density = n;
  c.width = n * 640;
  c.height = round(n * 360);
  g.setTransform(n, 0, 0, c.height / 360, 0, 0);
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = "high";
}
function ellipse(x, y, w, h, f) {
  g.beginPath();
  g.ellipse(x, y, w, h, 0, 0, 7);
  g.fillStyle = f;
  g.fill();
}
function halo(x, y, r, f) {
  let a = g.createRadialGradient(x, y, 0, x, y, r);
  a.addColorStop(0, f);
  a.addColorStop(1, "transparent");
  g.fillStyle = a;
  g.fillRect(x - r, y - r, r * 2, r * 2);
}
function ring(x, y, r, f, w = 1) {
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.strokeStyle = f;
  g.lineWidth = w;
  g.stroke();
}
function grad(x, y, X, Y, ...colors) {
  let a = g.createLinearGradient(x, y, X, Y);
  colors.forEach((f, i) => a.addColorStop(i / (colors.length - 1), f));
  return a;
}
function person(p, i, f, moving, scale = 1, stride = walk) {
  let side = abs(f) === 1,
    col = side ? 1 : f === 3 ? 3 : 0,
    step = moving ? sin(stride * 0.21) : 0;
  g.save();
  g.translate(p.x, p.y);
  g.scale((f === -1 ? -1 : 1) * scale, scale);
  ellipse(0, 0, 16, 4, "#08082499");
  // Feet stay planted at rest. Only the hips bob, with a fixed atlas origin in each direction.
  let bob = moving ? -round(abs(step) * 1.5) : 0;
  for (let sign of [-1, 1]) {
    let swing = sign * step,
      foot = side ? round(7 * swing + sign * 3) : sign * 5,
      lift = round(max(0, swing) * 3),
      knee = side ? round(foot * 0.68 + 1 + lift) : foot;
    let hip = side ? sign * 2 : sign * 4;
    for (let [w, color] of [
      [7, "#120e21"],
      [5, sign === 1 ? "#3a3049" : "#252033"],
    ]) {
      line(hip, -15 + bob, knee, -9 - lift, color, w);
      line(knee, -9 - lift, foot, -3 - lift, color, w - 1);
    }
    box(foot - 3, -7 - lift, 6, 6, "#171121");
    box(foot - 3, -4 - lift, side ? 9 : 7, 4, "#0f0d1c");
    box(foot - 2, -3 - lift, 5, 1, "#635974");
    box(foot - 3, -1 - lift, side ? 9 : 7, 1, "#09071a");
    box(foot - 1, -5 - lift, 3, 1, "#54475e");
    box(foot - 2, -7 - lift, 4, 1, i ? "#ce9059" : "#893b46");
  }
  let x = col * 384 + (side ? 196 : 192),
    y = i ? 695 : 368,
    sh = i ? 222 : 201,
    k = i ? 0.192 : 0.207;
  if (S.heroes[i].coat) g.filter = "hue-rotate(75deg)";
  g.drawImage(
    cast,
    x - 115,
    y,
    230,
    sh,
    -115 * k,
    bob - 13 - sh * k,
    230 * k,
    sh * k,
  );
  g.restore();
}
function opening() {
  street = true;
  meeting = false;
  say(
    [
      [1, "You booked the noodle place. Same table and everything."],
      [0, "Same waiter. He still thinks you proposed to me."],
      [1, "I got down on one knee to fish my earring out of the drain."],
      [0, "He cried, Mio. I wasn't going to ruin that for him."],
      [1, "Hold up. That Ferris wheel is where I parked."],
      [0, "Admission free. Let's go find the car."],
      [1, "Fine print says ‘Exit subject to management approval.’"],
      [
        0,
        "We just ate soup over an open sewer. How much worse can this date get?",
      ],
    ],
    () => {
      street = false;
      phase = 0;
      meeting = true;
      stageTime = T;
      say(
        [
          [
            1,
            "One game. If I win, you tell the insurance company a Ferris wheel ate my car.",
          ],
          [0, "Deal. I'm asking for the wheel's policy number."],
          [
            1,
            "Pick any lit sign. Move with WASD or the stick. E or A to enter, M for the map.",
          ],
        ],
        leaveStage,
      );
    },
  );
}
function leaveStage() {
  meeting = false;
  street = false;
  if (S.pending) return encounter();
  world();
}
let replayFlag = false;
function encounter(replay = false) {
  replayFlag = replay;
  street = false;
  meeting = true;
  phase = 0;
  stageTime = T;
  ttl = 0;
  if (!replay) {
    placePair(true);
    facing = otherFace = 3;
  }
  say(
    [
      [1, "Wait. Watch the gate. I'm throwing my earring through."],
      [0, "Ow."],
      [1, "It came out of the back of your head."],
      [0, "Good news. Found your earring."],
    ],
    () => {
      phase = 1;
      stageTime = T;
      tone(89, 1.5, "sawtooth", 0.06, 0, 36);
      say(
        [
          [
            2,
            "Oh, for fuck's sake. That's the third time tonight. The exit is supposed to loop around. Not through.",
          ],
          [1, "Who the hell are you?"],
          [
            2,
            "Malverik Nevermore. Owner, operator and, thanks to a very specific court order, the entire fire department.",
          ],
          [0, "Great. We'd like to leave."],
          [
            2,
            "Wonderful. I'll just need both signatures on this voluntary soul surrender.",
          ],
        ],
        () => {
          phase = 2;
          mode = "reply";
          choice = 0;
        },
      );
    },
  );
}
const answers = [
  "Kage   /   Ask for a pen",
  "Mio   /   Read the fine print",
  "Kage   /   Set the contract on fire",
];
function reply() {
  panel(36, 238, 568, 111);
  txt("THE CONTRACT", 320, 258, 11, gold);
  if (hit("s") || hit("w")) choice = (choice + (hit("s") ? 1 : 2)) % 3;
  let j = floor((mouse.y - 264) / 25),
    over = mouse.x > 46 && mouse.x < 594 && j >= 0 && j < 3;
  if (moved && over) choice = j;
  answers.forEach((v, i) => {
    box(46, 264 + 25 * i, 548, 23, choice === i ? "#793653" : "#282042");
    txt(v, 320, 280 + 25 * i, 12, i === choice ? gold : white);
  });
  if (hit("e") || (hit("click") && over)) {
    phase = 3;
    stageTime = T;
    let branch = choice;
    if (!replayFlag) S.contract = choice;
    say(
      [
        ...[
          [
            [0, "Got a pen?"],
            [1, "Kage."],
            [0, "Relax. I'm changing ‘our souls’ to ‘his left testicle.’"],
            [2, "That is a binding amendment. Give me the goddamn pen."],
          ],
          [
            [1, "Clause nine. ‘By signing, I certify I am a horse.’"],
            [2, "Oh. Wrong clipboard."],
            [0, "How many horses have you got down here?"],
            [2, "Legally? Nine hundred and twelve."],
          ],
          [
            [0, "You're the fire department, right?"],
            [2, "Yes. Why are you—"],
            [1, "He's setting your contract on fire."],
            [2, "Excellent. Now I have to get the little hat."],
          ],
        ][branch],
        [1, "We're keeping our souls. What's the other way out?"],
        [
          2,
          "Win your way up ten floors. Beat me at the top. Until then the games pay tokens. Food, water, a bed ... all yours for a price.",
        ],
        [1, "And if we can't pay?"],
        [2, "See that smiling horse on the carousel? He used to do my taxes."],
        [0, "Mio. Your hand's shaking."],
        [1, "Yeah. Hold it a second."],
        [0, "As long as you want."],
        [1, "Okay. Give us the damn tickets."],
        [
          2,
          "Five games here. A medal in each. Seven points opens the lift. Bronze is one, silver two, gold three. I look forward to your quarterly neigh.",
        ],
      ],
      () => {
        phase = 4;
        stageTime = T;
        say(
          [
            [1, "He left the clipboard. The back has a map."],
            [0, "Keep it. We're getting out of here."],
            [1, "And we're coming back for that accountant."],
          ],
          () => {
            S.pending = false;
            S.met = true;
            leaveStage();
          },
        );
      },
    );
  }
}
