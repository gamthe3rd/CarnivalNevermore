const rules = [
  [
    "Aim with mouse or ← →. Hold E / A or click, release to putt.",
    "Three holes per course. Finish in 16 / 11 / 7 strokes.",
  ],
  [
    "Hold to shoot. Shift + arrows for fine aim. Up / down for spin.",
    "Play for solids. Clear your group, then pocket the eight.",
  ],
  [
    "Hold E then release on gold. Shift + arrows to aim.",
    "Adjust stance and hook. Aim just off the head pin. Medals at 75 / 130 / 185.",
  ],
  [
    "Mouse or stick to aim. Click or E / A to tag ducks.",
    "Clear the quota in 3 minutes. Avoid skulls and barrels.",
  ],
  [
    "Score right. Shift boosts. E triggers your element.",
    "Three rounds. Win a round to advance.",
  ],
  [
    "Remember the notes. Repeat with directions or click the lights.",
    "Complete 2 / 4 / 6 sequences. Two mistakes end the concert.",
  ],
];
let course = 0;
function intro(i) {
  if (i === 3) return coveMenu();
  if (i === 1) return pitMenu();
  if (i === 4) return garage();
  id = i;
  select(
    titles[i],
    (i === 0
      ? ["Rose Garden", "Pendulum Park", "Midnight Switchbacks"]
      : ["Play"]
    ).concat("How to play", "Leave"),
    (j) => {
      if (j === menu.items.length - 1) return world();
      if (j === menu.items.length - 2)
        return say(
          [
            [3, rules[i][0]],
            [3, rules[i][1]],
          ],
          () => intro(i),
        );
      course = j;
      start();
    },
    world,
    rules[i][0],
  );
}
function start() {
  mode = "play";
  ttl = 0;
  particles = [];
  game = {
    t: 0,
    score: 0,
    power: 0,
    shots: 0,
    stage: 0,
    x: 320,
    y: 180,
    v: 0,
    w: 0,
  };
  beat = 0;
  [hole, rack, bowl, ducks, cars, echo][id](game);
}
function end(score, limits, desc) {
  let tier = limits.filter((a) => score >= a).length,
    pay = [0, 1, 3, 5, 15][tier],
    first = !S.plays;
  if (first) S.pending = true;
  S.plays++;
  S.coins += pay;
  S.best[id] = max(tier, S.best[id]);
  S.records[id] = max(score, S.records[id] ?? -999);
  if (!S.clear)
    for (let h of S.heroes) {
      h.water = max(0, h.water - 3);
      h.food = max(0, h.food - 2);
    }
  save();
  sound(tier ? "win" : "lost");
  let done = () => (first ? encounter() : world());
  select(
    (tier ? medals[tier] : "Try again") + "    •    +" + pay + " tokens",
    first ? ["Walk back to the gate"] : ["Play again", "Return to midway"],
    (j) => (j || first ? done() : start()),
    done,
    desc + "    |    Passport  " + pts() + " / 7",
  );
}
function header(s, help) {
  box(0, 0, 640, 29, ink);
  txt(titles[id], 13, 20, 14, gold, "left");
  txt(s, 625, 19, 12, ice, "right");
  box(0, 332, 640, 28, ink);
  txt(help, 320, 351);
}
function ball(x, y, r, f) {
  dot(x, y + 2, r + 1, "#0d0b2255");
  dot(x, y, r, ink);
  dot(x, y - 1, r - 1, f);
  dot(x - 2, y - 3, max(1, r / 4), "#ffffffbd");
}
function aim(a, b) {
  if (moved) a.angle = atan2(mouse.y - b.y, mouse.x - b.x);
  a.angle += dx() * D * (held("run") ? 0.002 : 0.016);
  let u = cos(a.angle),
    v = sin(a.angle);
  for (let k = 12; k < 127; k += 7) dot(b.x + k * u, b.y + k * v, 1.25, white);
  line(
    b.x - u * (12 + a.power * 0.24),
    b.y - v * (12 + a.power * 0.24),
    b.x - u * (62 + a.power * 0.24),
    b.y - v * (62 + a.power * 0.24),
    gold,
    3,
  );
  if (held("click") || held("e") || hit("click") || hit("e"))
    a.power = min(100, a.power + 1.05 * D);
  else if (a.power) {
    let s = 1 + a.power * 0.103;
    b.v = u * s;
    b.w = v * s;
    a.power = 0;
    a.shots++;
    sound("putt");
  }
  bar(240, 24, 160, a.power, gold);
}
function border(b, r, l, t, x, y) {
  if (b.x < l + r || b.x > x - r) {
    b.x = cl(b.x, l + r, x - r);
    b.v *= -0.83;
    sound("rail", 0.5);
  }
  if (b.y < t + r || b.y > y - r) {
    b.y = cl(b.y, t + r, y - r);
    b.w *= -0.83;
    sound("rail", 0.5);
  }
}
function hole(a) {
  let n = a.stage + course * 3;
  a.x = 87;
  a.y = [180, 261, 90][n % 3];
  a.goal = { x: 552, y: [180, 90, 266][n % 3] };
  a.angle = atan2(a.goal.y - a.y, 465);
  a.v = a.w = 0;
  a.walls = arr(1 + (n % 3), (j) => [
    205 + j * 112,
    0,
    19,
    100 + (n % 2) * 23,
    (n + j) % 2,
  ]);
  a.gate = n > 0;
  if (course === 2) a.walls.forEach((w, i) => (w[3] += 19 + i * 6));
  if (course === 1) a.walls.forEach((w) => (w[0] -= 47));
}
function golf(a) {
  scene(3);
  panel(45, 43, 550, 276, "#ce9065");
  for (let i = 0; i < 27; i++)
    box(50 + i * 20, 48, 20, 266, ["#196152", "#246e58"][i % 2]);
  for (let j = 0; j < 80; j++) {
    let x = 60 + ((j * 233) % 518),
      y = 56 + ((j * 91) % 250);
    box(x, y, 2, 2, "#ffffff14");
  }
  for (let j = 0; j < 34; j++)
    for (let y of [46, 315])
      dot(56 + j * 16, y, 1.6, sin(T * 4 + j) > 0 ? gold : pink);
  let h = a.goal;
  dot(h.x, h.y, 11, ink);
  line(h.x, h.y, h.x, h.y - 35, white, 2);
  box(h.x, h.y - 35, 23, 13, pink);
  txt(a.stage + 1, h.x + 11, h.y - 25, 9);
  let walls = a.walls.map(([x, y, w, b, f]) => [x, f ? 48 : 314 - b, w, b]);
  if (a.gate)
    walls.push([487, 155 + sin(a.t * (1.7 + course * 0.5)) * 86, 16, 54]);
  for (let [x, y, w, b] of walls) {
    box(x, y, w, b, "#4a1b39");
    box(x + 2, y + 2, w - 4, b - 5, "#ca5362");
    for (let i = 6; i < b; i += 14) dot(x + w / 2, y + i, 2, gold);
  }
  header(
    "Hole " + (a.stage + 1) + " / 3     •     " + a.shots + " strokes",
    "Aim  ← →  /  mouse      Hold & release E or click      Shift  fine aim      Esc  pause",
  );
  if (!a.v && !a.w) {
    aim(a, a);
    if (a.power)
      txt(round((1 + a.power * 0.103) * 55) + " px", 320, 319, 10, gold);
  }
  for (let i = 0; i < 4; i++) {
    a.x += (a.v * D) / 4;
    a.y += (a.w * D) / 4;
    border(a, 6, 50, 48, 590, 314);
    for (let [x, y, w, b] of walls) {
      let u = a.x - cl(a.x, x, x + w),
        v = a.y - cl(a.y, y, y + b),
        d = hypot(u, v);
      if (d < 6 && d) {
        u /= d;
        v /= d;
        a.x += u * (6 - d);
        a.y += v * (6 - d);
        let k = min(0, a.v * u + a.w * v) * 1.9;
        a.v -= k * u;
        a.w -= k * v;
      }
    }
    if (dist(a, h) < 11 && hypot(a.v, a.w) < 6) {
      spark(h.x, h.y);
      if (++a.stage === 3)
        return end(
          30 - a.shots,
          [14, 19, 23, 26],
          a.shots + " strokes  •  " + (30 - a.shots) + " points",
        );
      hole(a);
      break;
    }
  }
  a.v *= 0.982 ** D;
  a.w *= 0.982 ** D;
  if (hypot(a.v, a.w) < 0.085) a.v = a.w = 0;
  ball(a.x, a.y, 6, white);
}
function collide(b, c, r) {
  let d = dist(b, c);
  if (!d || d >= r) return 0;
  let u = (c.x - b.x) / d,
    v = (c.y - b.y) / d,
    m = (r - d) / 2,
    k = max(0, (b.v - c.v) * u + (b.w - c.w) * v) * 0.98;
  b.x -= u * m;
  b.y -= v * m;
  c.x += u * m;
  c.y += v * m;
  b.v -= k * u;
  b.w -= k * v;
  c.v += k * u;
  c.w += k * v;
  return k;
}
function orb(x, y, n) {
  return { x, y, v: 0, w: 0, n };
}
function echo(a) {
  a.seq = [floor(R() * 4), floor(R() * 4)];
  a.life = 2;
  a.timer = 0;
  a.pos = 0;
  a.light = -1;
}
function vault(a) {
  scene(3);
  a.timer += D;
  let idx = floor(a.timer / 40),
    show = idx < a.seq.length;
  if (show && idx !== a.last) {
    a.last = idx;
    tone([330, 440, 550, 660][a.seq[idx]], 0.45);
  }
  let input = ["a", "w", "s", "d"].findIndex((k) => hit(k));
  for (let i = 0; i < 4; i++) {
    let x = 143 + 118 * i,
      y = 183;
    if (hit("click") && hypot(mouse.x - x, mouse.y - y) < 45) input = i;
    let lit = show
      ? i === a.seq[idx] && a.timer % 40 < 30
      : a.light === i && a.t < a.until;
    dot(x, y, 45, ink);
    dot(x, y, 40, [pink, ice, gold, "#b08bff"][i]);
    dot(x, y, 36, lit ? white : vio);
    txt("←↑↓→"[i], x, y + 10, 32, lit ? pink : white);
  }
  txt(show ? "LISTEN" : "YOUR TURN", 320, 93, 20, gold);
  if (!show && input >= 0) {
    a.light = input;
    a.until = a.t + 0.23;
    tone([330, 440, 550, 660][input], 0.35);
    if (input !== a.seq[a.pos]) {
      a.life--;
      a.timer = a.pos = 0;
      a.last = -1;
      tone(90, 0.4);
      if (!a.life) return end(a.score, [2, 4, 6, 8], a.score + " sequences");
    } else if (++a.pos === a.seq.length) {
      a.score++;
      a.seq.push(floor(R() * 4));
      a.timer = a.pos = 0;
      a.last = -1;
      spark(320, 130);
      if (a.score === 8) return end(8, [2, 4, 6, 8], "Perfect concert");
    }
  }
  header(
    a.score + " rounds     •     " + a.life + " lives",
    "Repeat the sequence with the arrow keys, stick or mouse",
  );
}
