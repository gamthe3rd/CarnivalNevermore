// Pocket Demons. Cloth coordinates are in pixels, velocities in pixels per second.
const BR = 6.65,
  BD = 2 * BR,
  LX = 80,
  RX = 560,
  TY = 60,
  BY = 300;
const pits = [80, 320, 560].flatMap((x) => [60, 300].map((y) => ({ x, y })));
const rails = [
  ...[60, 300].flatMap((y) => [
    [94, y, 309, y],
    [331, y, 546, y],
  ]),
  [80, 74, 80, 286],
  [560, 74, 560, 286],
];
const pitRivals = ["Fizz", "Lilith", "Malverik"],
  pitStages = ["Qualifier", "Semifinal", "Final"];
const boons = [
  ["HELLFIRE", "Power +25%", "#ff7446"],
  ["FROST", "Less roll after impact", "#71ebff"],
  ["VOLT", "Lively banks", "#ffe560"],
  ["ORACLE", "Long aim guide", "#e4a2ff"],
  ["WRAITH", "Scratch shield", "#86ffc3"],
  ["SHACKLES", "Spin locked", "#a7b5de"],
  ["BLINDFOLD", "Short sight", "#ff6092"],
  ["TAR", "Heavy cloth", "#d785ff"],
  ["FRACTURE", "Dead cushions", "#ff9a63"],
  ["BALLAST", "Power -25%", "#d3aadf"],
  ["BLOOD PACT", "Power +15%", "#ff6243"],
  ["BLACK ICE", "Longer roll", "#7ce3ff"],
  ["RIFT", "Reverse spin", "#cd91ff"],
];
function pitMenu() {
  id = 1;
  let n = S.pit || 0;
  select(
    "POCKET DEMONS",
    [
      pitStages[n] + "   /   " + pitRivals[n],
      "Solo   /   Open table",
      "Solo   /   Nine in order",
      "House rules",
      "Leave",
    ],
    (j) => {
      if (j === 4) return world();
      if (j === 3)
        return say(
          [
            [
              2,
              "You get solids, 1 to 7. My staff gets stripes, 9 to 15. Clear your group, then sink the 8 on its own shot. Drop it early or foul on it and you lose. An 8 on the break gets spotted.",
            ],
            [
              2,
              "Hit your group first, then sink a ball or reach a cushion. Miss or scratch and your rival gets a new cue position. Sink one of yours legally to shoot again.",
            ],
            [
              2,
              "The reels enchant every shot, even mine. Wraith cancels a scratch. Frost stops the cue sooner. Volt livens up the cushions. Oracle reveals more of the shot. Hellfire adds power.",
            ],
            [
              3,
              "Five blessings help you. Five curses fight you. Three pacts apply now and on the next opposing shot, even if you keep the table. In solo, pacts carry to your next shot.",
            ],
            [
              3,
              "Aim with mouse or left and right. Shift for precision. Up and down for follow or draw. Hold E or click, then release. After a foul, move the cue with your mouse and click to place, or press E to accept.",
            ],
            [
              3,
              "Beat all three opponents for Gold. Win the final with at least four rival balls left for Obsidian. Solo modes award medals by net balls. In Nine, pocket balls in ascending order.",
            ],
          ],
          pitMenu,
        );
      course = j === 0 ? 2 : j - 1;
      start();
    },
    world,
    "Win three racks to claim the crown. Each shot spins the reels.",
  );
}
function pitBall(x, y, n) {
  return { ...orb(x, y, n), turn: 0, sx: 0, sy: 0, out: false };
}
function rack(a) {
  Object.assign(a, {
    tier: S.pit || 0,
    duel: course === 2,
    nine: course === 1,
    b: [pitBall(200, 180, 0)],
    angle: 0,
    english: 0,
    acc: 0,
    bot: false,
    fx: [],
    status: "",
    perk: -1,
    debts: [[], []],
  });
  let order = a.nine
    ? [1, 2, 3, 4, 9, 5, 6, 7, 8]
    : [1, 10, 4, 7, 8, 13, 12, 3, 14, 6, 5, 15, 2, 11, 9];
  for (let i = 0; i < 5; i++) {
    let m = a.nine ? min(i, 4 - i) : i;
    for (let j = 0; j <= m; j++)
      a.b.push(
        pitBall(
          440 + i * (BD + 0.015) * 0.86603,
          180 + (j - m / 2) * (BD + 0.015),
          order.shift(),
        ),
      );
  }
  spinPit(a);
}
function groupLeft(a, bot) {
  return a.b.filter((b) => !b.out && b.n && b.n !== 8 && b.n > 8 === bot);
}
function legalPit(a) {
  if (!a.duel) {
    let bs = a.b.filter((b) => !b.out && b.n);
    return a.nine ? bs.sort((x, y) => x.n - y.n).slice(0, 1) : bs;
  }
  let bs = groupLeft(a, a.bot);
  return bs.length ? bs : a.b.filter((b) => b.n === 8 && !b.out);
}
function spinPit(a) {
  a.phase = "spin";
  a.age = 0;
  a.reels = 0;
  a.power = 0;
  a.english = 0;
  a.plan = null;
  let side = +a.bot;
  a.echoes = a.debts[side];
  a.debts[side] = [];
  let picks = boons
    .map((_, i) => i)
    .filter((i) => i !== a.perk && !a.echoes.includes(i));
  a.perk = picks[floor(R() * picks.length)];
  if (a.perk >= 10) {
    let due = a.debts[a.duel ? 1 - side : side];
    if (!due.includes(a.perk)) due.push(a.perk);
  }
  a.targets = legalPit(a).map((b) => b.n);
  a.angle = a.shots ? closestAim(a) : 0;
}
function closestAim(a) {
  let b = a.b[0],
    o = legalPit(a).sort((x, y) => dist(b, x) - dist(b, y))[0];
  return o ? atan2(o.y - b.y, o.x - b.x) : 0;
}
function strikePit(a, angle, speed, spin) {
  let b = a.b[0];
  if (a.perk === 5) spin = 0;
  else if (pact(a, 12)) spin = -spin;
  speed *=
    (a.perk === 0 ? 1.25 : a.perk === 9 ? 0.75 : 1) *
    (pact(a, 10) ? 1.15 : 1) *
    (a.shots === 0 && a.b.length >= 10 ? 1.48 : 1);
  b.v = cos(angle) * speed;
  b.w = sin(angle) * speed;
  b.sx = b.v * spin;
  b.sy = b.w * spin;
  a.phase = "roll";
  a.shots++;
  a.age = 0;
  a.first = 0;
  a.rail = false;
  a.pots = [];
  a.power = 0;
  a.status = "";
  a.acc = 0;
  if (!a.sim) {
    pitFx(a, b, "launch", 0);
    tone(760, 0.06, "triangle", 0.1, 0, 230);
    noise(0.038, 2600, 0.09);
  }
}
function pitFx(a, b, k, n = b.n) {
  if (a.sim) return;
  a.fx.push({ x: b.x, y: b.y, t: a.t, k, n, p: a.perk });
  if (k === "pit") {
    noise(0.55, 510, 0.23);
    noise(0.29, 1900, 0.12, 0.06);
    tone(126, 0.44, "sine", 0.21, 0, 32);
    [330, 495, 660].forEach((f, i) =>
      tone(n ? f : f / 2, 0.25, "triangle", 0.073, 0.055 * i),
    );
  } else if (k === "hit") {
    let f = [143, 915, 610, 523, 370, 188, 272, 113, 344, 92, 222, 840, 433][
      a.perk
    ];
    tone(
      f,
      0.24,
      "triangle",
      0.072,
      0,
      f *
        [0.32, 2, 0.5, 1.5, 0.67, 0.4, 0.65, 1.4, 0.32, 0.51, 1.8, 1.21, 0.5][
          a.perk
        ],
    );
    noise(0.13, f * 2, 0.065);
  }
}
function pitStep(a, dt) {
  let sub = 1;
  for (let b of a.b)
    sub = max(sub, Math.ceil((max(abs(b.v), abs(b.w)) * dt) / 0.95));
  let live = false;
  for (let j = 0; j < sub; j++) live = pitTick(a, dt / sub) || live;
  return live;
}
function pitTick(a, dt) {
  let live = false;
  for (let b of a.b) {
    if (b.out) continue;
    b.x += b.v * dt;
    b.y += b.w * dt;
    let speed = hypot(b.v, b.w);
    b.turn += (speed * dt) / BR;
    if (speed || b.sx || b.sy) live = true;
    else if (b.x > 101 && b.x < 539 && b.y > 81 && b.y < 279) continue;
    // Sliding friction acts on the contact point. I = 2mr²/5 for a uniform sphere.
    let ux = b.v - b.sx,
      uy = b.w - b.sy,
      slip = hypot(ux, uy);
    if (slip > 0.001) {
      let k = min(2 / 7, (420 * dt) / slip);
      b.v -= ux * k;
      b.w -= uy * k;
      b.sx += 2.5 * ux * k;
      b.sy += 2.5 * uy * k;
    } else {
      let k = max(
        0,
        1 -
          ((32 + 0.017 * speed) *
            (a.perk === 7 ? 1.85 : 1) *
            (pact(a, 11) ? 0.72 : 1) *
            (b.n === 0 && a.first && a.perk === 1 ? 3.6 : 1) *
            dt) /
            (speed || 1),
      );
      b.sx = b.v *= k;
      b.sy = b.w *= k;
    }
    if (b.x > 101 && b.x < 539 && b.y > 81 && b.y < 279) continue;
    let hole = pits.find((h) => dist(h, b) < (h.x === 320 ? 9.5 : 11.4));
    if (hole || b.x < LX || b.x > RX || b.y < TY || b.y > BY) {
      hole ??= pits.reduce((p, h) => (dist(h, b) < dist(p, b) ? h : p));
      a.pots.push(b.n);
      b.out = true;
      b.v = b.w = b.sx = b.sy = 0;
      pitFx(a, hole, "pit", b.n);
      continue;
    }
    for (let [x, y, X, Y] of rails) {
      let dx = b.x - cl(b.x, x, X),
        dy = b.y - cl(b.y, y, Y),
        d = hypot(dx, dy);
      if (d >= BR || !d) continue;
      dx /= d;
      dy /= d;
      b.x += dx * (BR - d);
      b.y += dy * (BR - d);
      let un = dx * b.v + dy * b.w;
      if (un >= 0) continue;
      let e = a.perk === 2 ? 0.97 : a.perk === 8 ? 0.41 : 0.785;
      b.v -= dx * un * (1 + e);
      b.w -= dy * un * (1 + e);
      let tang = (b.w * dx - b.v * dy) * 0.035;
      b.v += dy * tang;
      b.w -= dx * tang;
      b.sx = b.v * 0.77;
      b.sy = b.w * 0.77;
      if (a.first) a.rail = true;
      if (!a.sim && un < -40) {
        tone(148, 0.071, "triangle", 0.063, 0, 69);
        if (a.perk === 2) pitFx(a, b, "hit");
      }
    }
  }
  for (let i = 0; i < a.b.length; i++) {
    let b = a.b[i];
    if (b.out) continue;
    for (let j = i + 1; j < a.b.length; j++) {
      let o = a.b[j],
        dx = o.x - b.x,
        dy = o.y - b.y;
      if (o.out || abs(dx) >= BD || abs(dy) >= BD) continue;
      let d = hypot(dx, dy);
      if (d >= BD || !d) continue;
      dx /= d;
      dy /= d;
      let sep = (BD - d) * 0.5;
      b.x -= dx * sep;
      b.y -= dy * sep;
      o.x += dx * sep;
      o.y += dy * sep;
      let rel = (b.v - o.v) * dx + (b.w - o.w) * dy;
      if (rel <= 0) continue;
      let impulse = rel * 0.978,
        tang = cl(
          ((b.w - o.w) * dx - (b.v - o.v) * dy) * 0.035,
          -rel * 0.023,
          rel * 0.023,
        );
      let vx = impulse * dx - tang * dy,
        vy = impulse * dy + tang * dx;
      b.v -= vx;
      b.w -= vy;
      o.v += vx;
      o.w += vy;
      if (!i && !a.first) {
        a.first = o.n;
        pitFx(a, o, "hit");
      } else if (rel > 54 && !a.sim && a.fx.length < 36) pitFx(a, o, "spark");
      if (!a.sim && rel > 13 && a.t >= (a.clickAt || 0)) {
        a.clickAt = a.t + 0.019;
        tone(1340, 0.035, "sine", min(0.125, rel * 0.0006), 0, 580);
        noise(0.029, 3400, 0.055);
      }
    }
  }
  return live;
}
function spotPit(a, b, x = 200, y = 180) {
  for (let i = 0; i < 500; i++) {
    let X = i ? 102 + (i % 30) * 15 : x,
      Y = i ? 75 + floor(i / 30) * 15 : y;
    if (
      a.b.every((o) => o === b || o.out || hypot(o.x - X, o.y - Y) > BD + 0.1)
    ) {
      Object.assign(b, pitBall(X, Y, b.n));
      return;
    }
  }
}
function resolvePit(a) {
  let scratch = a.pots.includes(0) && a.perk !== 4,
    c = a.b[0],
    potted = a.pots.filter(Boolean);
  if (c.out) spotPit(a, c);
  if (!a.duel) {
    if (scratch) a.score--;
    for (let n of potted) {
      if (
        a.nine &&
        a.b.some(
          (o) =>
            o.n &&
            o.n < n &&
            (!o.out || a.pots.indexOf(o.n) > a.pots.indexOf(n)),
        )
      )
        spotPit(
          a,
          a.b.find((o) => o.n === n),
          440,
        );
      else a.score++;
    }
    if (a.shots >= (a.nine ? 20 : 12) || a.b.slice(1).every((o) => o.out))
      return end(
        a.score,
        a.nine ? [2, 4, 7, 9] : [2, 5, 8, 12],
        a.score + " balls net",
      );
    return spinPit(a);
  }
  let foul = scratch
    ? "Scratch"
    : !a.first
      ? "Miss"
      : !a.targets.includes(a.first)
        ? "Wrong ball"
        : !potted.length && !a.rail
          ? "No rail"
          : "";
  if (potted.includes(8)) {
    if (a.shots === 1)
      spotPit(
        a,
        a.b.find((o) => o.n === 8),
        440,
      );
    else {
      let good = !foul && a.targets.includes(8);
      return finishPit(
        a,
        good !== a.bot,
        good ? "Eight pocketed" : foul || "Early eight",
      );
    }
  }
  let keep = !foul && potted.some((n) => a.targets.includes(n));
  if (!keep) a.bot = !a.bot;
  a.status = foul
    ? foul + "  /  Ball in hand"
    : keep
      ? "Shoot again"
      : a.pots.includes(0)
        ? "Scratch blocked"
        : "Turn over";
  if (foul) {
    spotPit(a, c);
    if (!a.bot) {
      a.targets = legalPit(a).map((b) => b.n);
      a.phase = "place";
      a.power = 0;
      return;
    }
    let goal = legalPit(a)[0];
    for (let h of pits) {
      let d = dist(h, goal),
        x = goal.x + ((goal.x - h.x) * 54) / d,
        y = goal.y + ((goal.y - h.y) * 54) / d;
      if (
        x > 95 &&
        x < 545 &&
        y > 76 &&
        y < 284 &&
        pitClear(a, goal, h, goal) &&
        pitClear(a, goal, { x, y }, goal)
      ) {
        spotPit(a, c, x, y);
        break;
      }
    }
  }
  spinPit(a);
}
function finishPit(a, win, why) {
  let tier = win ? a.tier + 1 : 0,
    left = groupLeft(a, true).length;
  if (tier === 3 && left >= 4) tier = 4;
  if (win) S.pit = (a.tier + 1) % 3;
  let first = !S.plays;
  end(
    tier * 10 + (win ? left : 0),
    [10, 20, 30, 40],
    (win ? "Win" : "Loss") + " vs " + pitRivals[a.tier] + "  /  " + why,
  );
  if (!first) {
    menu.items[0] = win
      ? a.tier === 2
        ? "New tournament"
        : "Next opponent"
      : "Rematch";
    menu.fn = (j) => (j ? world() : start());
  }
}
