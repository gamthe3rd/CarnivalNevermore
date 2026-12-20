function pitClear(a, p, q, o) {
  let x = q.x - p.x,
    y = q.y - p.y;
  return a.b.every((b) => {
    if (b.out || !b.n || b === o) return true;
    let u = cl(
      ((b.x - p.x) * x + (b.y - p.y) * y) / (x * x + y * y || 1),
      0,
      1,
    );
    return hypot(b.x - p.x - u * x, b.y - p.y - u * y) > BD - 0.01;
  });
}
function pitPlan(a) {
  let c = a.b[0],
    plans = [],
    tier = a.tier;
  for (let o of legalPit(a)) {
    let e = dist(o, c),
      base = atan2(o.y - c.y, o.x - c.x);
    if (pitClear(a, c, o, o))
      plans.push({ angle: base, power: 295, rank: -e / 10, spin: 0 });
    for (let h of pits) {
      let d = dist(o, h),
        x = (h.x - o.x) / d,
        y = (h.y - o.y) / d;
      let p = { x: o.x - BD * x, y: o.y - BD * y },
        l = dist(c, p),
        cut = ((p.x - c.x) * x + (p.y - c.y) * y) / (l || 1);
      if (
        cut < 0.22 ||
        p.x < 86 ||
        p.x > 554 ||
        p.y < 66 ||
        p.y > 294 ||
        !pitClear(a, c, p, o) ||
        !pitClear(a, o, h, o)
      )
        continue;
      let power = cl(
        Math.sqrt(80 * l + (d * 115 + 5500) / cut ** 2) * 1.37,
        168,
        510,
      );
      plans.push({
        angle: atan2(p.y - c.y, p.x - c.x),
        power,
        rank: 300 * cut - d * 0.21 - l * 0.23 + 180,
        spin: 0.14,
      });
    }
  }
  if (!plans.length) {
    let o = legalPit(a)[0];
    for (let [x, y] of [
      [173 - o.x, o.y],
      [1107 - o.x, o.y],
      [o.x, 133 - o.y],
      [o.x, 587 - o.y],
    ])
      plans.push({
        angle: atan2(y - c.y, x - c.x),
        power: 390,
        rank: 0,
        spin: 0,
      });
  }
  plans.sort((a, b) => b.rank - a.rank);
  let best = plans[0],
    value = -Infinity;
  // Evaluate candidate shots on private copies using live cloth and jaw physics.
  for (let i = 0; i < [0, 3, 8][tier]; i++) {
    let p = plans[i % plans.length],
      j = floor(i / plans.length);
    let q = {
      ...p,
      angle: p.angle + (j ? [0, 0.004, -0.004, 0.009, -0.009][j % 5] : 0),
      spin: j % 2 ? -0.36 : p.spin,
    };
    let t = { ...a, sim: true, b: a.b.map((b) => ({ ...b })) };
    strikePit(t, q.angle, q.power, q.spin);
    for (let k = 0; k < 1152 && pitStep(t, 1 / 240); k++);
    let score =
      q.rank * 0.1 +
      (a.targets.includes(t.first) ? 100 : -250) +
      t.pots.reduce(
        (s, n) =>
          s +
          (a.targets.includes(n)
            ? 260
            : n === 8
              ? -1500
              : n === 0 && a.perk === 4
                ? 0
                : -155),
        0,
      );
    if (!t.pots.length && !t.rail) score -= 180;
    if (score > value) {
      value = score;
      best = q;
    }
  }
  best.angle +=
    (R() - 0.5) *
    [0.064, 0.025, 0.009][tier] *
    (a.perk === 3 ? 0.45 : a.perk === 6 ? 3.6 : 1);
  best.power *= 1 + (R() - 0.5) * [0.32, 0.16, 0.06][tier];
  return best;
}
function pitUpdate(a) {
  a.age += D / 60;
  let c = a.b[0];
  if (a.phase === "place") {
    if (moved || dx() || dy()) {
      let x = cl(moved ? mouse.x : c.x + dx() * D * 2, 88, 552),
        y = cl(moved ? mouse.y : c.y + dy() * D * 2, 68, 292);
      if (
        a.b
          .slice(1)
          .every((o) => o.out || hypot(x - o.x, y - o.y) > BD + 0.1) &&
        pits.every((h) => hypot(x - h.x, y - h.y) > 14)
      ) {
        c.x = x;
        c.y = y;
      }
    }
    if (hit("e") || hit("click")) spinPit(a);
  } else if (a.phase === "spin") {
    if (a.age > 0.39 + 0.21 * a.reels && a.reels < 3) {
      tone([392, 494, 587][a.reels++], 0.14, "triangle", 0.12);
      noise(0.04, 1200, 0.08);
    }
    if (a.age > 1.5) {
      a.phase = "aim";
      a.age = 0;
      if (a.bot) a.plan = pitPlan(a);
    }
  } else if (a.phase === "aim") {
    if (a.bot) {
      let p = a.plan;
      a.angle = p.angle;
      a.english = p.spin;
      a.power = (min(1, a.age / 0.88) * p.power) / 6;
      if (a.age > 1.02) strikePit(a, p.angle, p.power, p.spin);
    } else {
      if (!a.power) {
        if (
          moved &&
          dist(mouse, c) > 10 &&
          !held("run") &&
          (!hit("click") || !a.fine)
        )
          a.angle = atan2(mouse.y - c.y, mouse.x - c.x);
        if (dx()) a.fine = true;
        else if (moved && !hit("click")) a.fine = false;
        a.angle += dx() * D * (held("run") ? 0.00068 : 0.0105);
        a.english = a.perk === 5 ? 0 : cl(a.english - dy() * D * 0.023, -1, 1);
      }
      if (held("click") || held("e") || hit("click") || hit("e"))
        a.power = min(100, a.power + D * 1.18);
      else if (a.power) strikePit(a, a.angle, 52 + a.power * 5.65, a.english);
    }
  } else if (a.phase === "roll") {
    a.acc += D / 60;
    while (a.acc >= 1 / 240) {
      a.acc -= 1 / 240;
      if (!pitStep(a, 1 / 240)) {
        a.phase = "settle";
        a.age = 0;
        break;
      }
    }
  } else if (a.age > 0.48) resolvePit(a);
}
function pitGuide(a) {
  let b = a.b[0],
    u = cos(a.angle),
    v = sin(a.angle),
    len = 800,
    obj = null;
  for (let o of a.b.slice(1))
    if (!o.out) {
      let x = o.x - b.x,
        y = o.y - b.y,
        p = x * u + y * v,
        h = x * v - y * u;
      if (p > 0 && abs(h) < BD) {
        let l = p - Math.sqrt(BD * BD - h * h);
        if (l < len) {
          len = l;
          obj = o;
        }
      }
    }
  for (let m of [
    (LX + BR - b.x) / u,
    (RX - BR - b.x) / u,
    (TY + BR - b.y) / v,
    (BY - BR - b.y) / v,
  ])
    if (m >= 0 && m < len) {
      len = m;
      obj = null;
    }
  if (a.perk === 6) {
    len = min(len, 27);
    obj = null;
  }
  let x = b.x + u * len,
    y = b.y + v * len,
    f = boons[a.perk][2];
  g.save();
  g.beginPath();
  g.rect(80, 60, 480, 240);
  g.clip();
  g.setLineDash([3, 3]);
  line(b.x, b.y, x, y, "#fff3ebbf", 0.74);
  g.setLineDash([]);
  ring(x, y, BR, "#fff6ceac", 0.7);
  if (obj) {
    let p = (obj.x - x) / BD,
      q = (obj.y - y) / BD,
      k = u * p + v * q,
      l = a.perk === 3 ? 600 : 55;
    line(
      obj.x,
      obj.y,
      obj.x + p * l,
      obj.y + q * l,
      a.duel && !a.targets.includes(obj.n) ? pink : gold,
      0.94,
    );
    line(x, y, x + (u - k * p) * 42, y + (v - k * q) * 42, ice, 0.9);
  }
  g.restore();
  g.save();
  g.translate(b.x, b.y);
  g.rotate(a.angle);
  g.translate(-10 - a.power * 0.34, 0);
  line(0, 2, -148, 2, "#09071495", 5);
  line(-149, 0, -87, 0, "#260d2c", 6);
  line(-145, 0, -87, 0, "#bd1832", 3.7);
  line(-105, 0, -8, 0, "#ffca83", 3);
  line(-12, 0, -1, 0, white, 2.3);
  line(-2, 0, 0, 0, f, 2.3);
  for (let j of [-147, -130, -110, -106, -98, -93])
    line(j, -2.3, j, 2.3, gold, 1.4);
  for (let j of [-139, -121, -115]) dot(j, 0, 1.2, f);
  halo(0, 0, 8, f);
  g.restore();
}
