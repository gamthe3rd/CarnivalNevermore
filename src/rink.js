function driver(b) {
  let { x, y, n } = b,
    f = fleet[n],
    color = b.i ? pink : ice;
  ellipse(x, y + 7, 21, 14, "#040512a0");
  halo(x, y, 36, f.color + "6a");
  ring(x, y, 23, color, 1.45);
  if (b.jet > 0) jets(b);
  vehicle(n, x, y, 48, b.dir + (b.stun ? sin(T * 66) * 0.17 : 0));
  if (b.stun > 0) {
    let c = fleet[b.burn].color;
    halo(x, y, 40, c + "be");
    if (b.burn === 0) {
      for (let i = 0; i < 6; i++) {
        let t = (i * pi) / 3;
        line(x, y, x + 23 * cos(t), y + 23 * sin(t), "#bcfaffbf", 1.5);
      }
      ring(x, y, 20, c, 2);
    }
    if (b.burn === 1)
      for (let i = 0; i < 8; i++) {
        let h = (T * 60 + i * 4) % 29;
        dot(
          x + sin(i * 7 + h * 0.13) * 14,
          y + 4 - h,
          4 - h * 0.12,
          i % 2 ? gold : c,
        );
      }
    if (b.burn === 2)
      for (let i = 0; i < 3; i++) {
        let t = T * 24 + i * 2;
        line(
          x + cos(t) * 20,
          y + sin(t) * 20,
          x + R() * 22 - 11,
          y + R() * 22 - 11,
          gold,
          1.8,
        );
      }
    if (b.burn === 3)
      for (let i = 0; i < 8; i++)
        dot(
          x + sin(T * 9 + i * 0.45) * 24,
          y + cos(T * 9 + i * 0.45) * 14,
          3 - i * 0.3,
          c,
        );
    for (let i = 0; i < 5; i++) {
      let t = i * pi * 0.4 + T * 6;
      txt(i % 2 ? "✦" : "★", x + cos(t) * 19, y - 17 + sin(t) * 9, 11, c);
    }
    box(x - 30, y + 23, 60, 13, ink);
    txt("STUN " + b.stun.toFixed(1), x, y + 33, 9, c);
  } else if (b.immune > 0) ring(x, y, 26, "#ffffff99");
}
function drawRink(a) {
  let [p, b] = a.b,
    f = fleet[p.n],
    q = a.puck;
  g.drawImage(arena, 0, 0, 640, 360);
  g.save();
  g.beginPath();
  g.rect(39, 53, 562, 274);
  g.clip();
  g.setLineDash([6, 5]);
  line(320, 53, 320, 327, "#b2d8ff66", 1.4);
  g.setLineDash([]);
  ring(320, 190, 64, "#96dcff66", 1.5);
  ring(320, 190, 19, "#96dcff88");
  for (let x of [38, 602]) {
    let col = x === 38 ? ice : pink;
    ring(x, 190, 91, col + "99", 1.5);
    ring(x, 190, 66, col + "50", 1);
    for (let y of [109, 271]) {
      ring(x === 38 ? 180 : 460, y, 26, col + "55", 1.5);
      dot(x === 38 ? 180 : 460, y, 3, col + "99");
    }
  }
  g.restore();
  for (let x of [38, 602]) {
    let col = x === 38 ? ice : pink;
    box(x - 10, goalTop, 20, goalBottom - goalTop, "#07091d");
    for (let i = 0; i < 10; i++)
      line(
        x - 9,
        goalTop + i * 8.6,
        x + 9,
        goalTop + (i + 1) * 8.6,
        col + "66",
      );
    line(x, goalTop, x, goalBottom, col, 2);
    for (let y of [goalTop, goalBottom]) {
      halo(x, y, 24, col);
      dot(x, y, 6, col);
      dot(x, y, 3, white);
    }
  }
  if (a.b[0].cd === 0 && dist(p, b) <= f.range && !b.immune)
    ring(b.x, b.y, 27, f.color, 1);
  a.trails.push({ x: q.x, y: q.y, t: a.t });
  a.trails = a.trails.filter((v) => a.t - v.t < 0.115);
  for (let v of a.trails)
    dot(
      v.x,
      v.y,
      7 * (1 - (a.t - v.t) / 0.115),
      q.hot > 0 ? q.tint + "b0" : "#fff0c443",
    );
  for (let s of a.cast) drawCast(s);
  a.b.forEach(driver);
  halo(q.x, q.y, q.hot > 0 ? 35 : 22, q.hot > 0 ? q.tint : "#ffe986ca");
  dot(q.x, q.y + 2, 10, ink);
  dot(q.x, q.y, 9, white);
  dot(q.x, q.y, 7, "#ffb32e");
  dot(q.x, q.y, 5, "#322041");
  line(
    q.x - 4 * cos(q.angle),
    q.y - 4 * sin(q.angle),
    q.x + 4 * cos(q.angle),
    q.y + 4 * sin(q.angle),
    white,
    1.6,
  );
  for (let v of a.events) {
    v.x += (v.v * D) / 60;
    v.y += (v.w * D) / 60;
    v.life -= D / 60;
    dot(v.x, v.y, max(0.2, v.life * 6), v.color);
  }
  a.events = a.events.filter((v) => v.life > 0);
  let secs = Math.ceil(a.time);
  box(0, 0, 640, 30, "#0c0920f5");
  txt("YOU   /   " + f.name, 13, 20, 12, ice, "left");
  txt(p.points, 228, 22, 19, ice);
  txt(
    a.ot ? "OT" : floor(secs / 60) + ":" + String(secs % 60).padStart(2, "0"),
    320,
    22,
    19,
    secs <= 30 ? pink : white,
  );
  txt(b.points, 412, 22, 19, pink);
  txt(rivals[a.tier] + "   /   " + league[a.tier], 627, 20, 12, pink, "right");
  box(0, 331, 640, 29, ink);
  txt("E  " + f.skill, 12, 349, 11, f.color, "left");
  bar(106, 343, 73, 100 * (1 - p.cd / f.cd), f.color);
  txt(
    p.cd ? p.cd.toFixed(1) + "s" : "READY",
    205,
    350,
    9,
    p.cd ? muted : white,
  );
  txt("Shift  Thruster", 279, 349, 10, ice);
  bar(325, 343, 62, 100 * (1 - p.cool / jetWait), ice);
  txt(p.cool ? p.cool.toFixed(1) + "s" : "GO", 406, 350, 9, ice);
  txt("Defend left    /    Score right  →", 623, 349, 11, white, "right");
  if (a.goal > 0 || a.wait > 0) {
    box(164, 91, 312, 56, "#0e0928ef");
    txt(
      a.goal > 0
        ? a.lastGoal
          ? "RIVAL SCORES"
          : "GOAL!"
        : a.ot
          ? "SUDDEN DEATH"
          : "FACE-OFF    " + Math.ceil(a.wait),
      320,
      117,
      18,
      a.goal && a.lastGoal ? pink : gold,
    );
    txt(
      a.goal > 0
        ? p.points + "     –     " + b.points
        : "WASD  Drive      Shift  Thruster      E  Stun",
      320,
      136,
      10,
    );
  } else if (a.t < a.until) txt(a.message, 320, 54, 11, gold);
}
function finishCup(a) {
  let [p, b] = a.b;
  a.won = p.points > b.points;
  let medal = a.won
    ? a.tier === 2 && p.points - b.points >= 3 && b.points <= 1
      ? 4
      : a.tier + 1
    : 0;
  let pay = [0, 2, 5, 9, 18][medal],
    first = !S.plays;
  if (first) S.pending = true;
  S.plays++;
  S.coins += pay;
  S.best[4] = max(S.best[4], medal);
  S.hockeyHigh = max(S.hockeyHigh || 0, p.points);
  S.records[4] = S.hockeyHigh;
  S.cupRound = a.won ? (a.tier + 1) % 3 : a.tier;
  if (a.won && a.tier === 2) S.cups = (S.cups || 0) + 1;
  if (!S.clear)
    for (let h of S.heroes) {
      h.food = max(0, h.food - 2);
      h.water = max(0, h.water - 3);
    }
  save();
  sound(a.won ? "win" : "lost");
  a.pay = pay;
  a.medal = medal;
  a.first = first;
  mode = "cupResult";
  choice = 0;
  pressed = {};
}
function cupResult() {
  let a = game,
    [p, b] = a.b;
  g.drawImage(arena, 0, 0, 640, 360);
  box(0, 0, 640, 360, "#08071aa0");
  panel(117, 36, 406, 285, a.won ? gold : pink);
  txt(
    a.won
      ? a.tier === 2
        ? "VOLTAGE CUP CHAMPION"
        : "ROUND WON"
      : "ROUND LOST",
    320,
    72,
    19,
    a.won ? gold : pink,
  );
  vehicle(p.n, 200, 128, 84, 0);
  vehicle(b.n, 440, 128, 84, pi);
  txt(p.points + "   –   " + b.points, 320, 140, 27);
  txt(
    (a.medal
      ? medals[a.medal] + "    +" + a.pay + " tokens"
      : "Retry this tier") +
      "     /     " +
      p.stuns +
      " stuns",
    320,
    183,
    12,
    ice,
  );
  let labels = [
    a.first
      ? "Go to the gate"
      : a.won
        ? a.tier === 2
          ? "Start another cup"
          : "Next match"
        : "Rematch",
    "Change car",
    "Return to midway",
  ];
  if (a.first) labels = ["Go to the gate   /   Cup progress saved"];
  let j = floor((mouse.y - 199) / 30),
    over = mouse.x > 144 && mouse.x < 496 && j >= 0 && j < labels.length;
  if (moved && over) choice = j;
  if (hit("w") || hit("s"))
    choice = (choice + (hit("s") ? 1 : -1) + labels.length) % labels.length;
  labels.forEach((s, i) => {
    box(144, 199 + 30 * i, 352, 27, i === choice ? "#833452" : "#362144");
    txt(s, 320, 217 + 30 * i, 12, i === choice ? gold : white);
  });
  if (hit("esc") || hit("e") || (hit("click") && over)) {
    if (a.first) return encounter();
    if (hit("esc") || choice === 2) return world();
    garage();
    if (choice === 0) start();
  }
}
function havoc(a) {
  if (hit("run")) a.boostQueued = true;
  if (hit("e") || hit("click")) a.castQueued = true;
  a.acc += rinkElapsed;
  while (a.acc >= 1 / 120 && !a.finished) {
    rinkStep(a, 1 / 120, {
      x: dx(),
      y: dy(),
      boost: a.boostQueued,
      cast: a.castQueued,
    });
    a.boostQueued = a.castQueued = false;
    a.acc -= 1 / 120;
  }
  drawRink(a);
  if (a.finished) finishCup(a);
}
