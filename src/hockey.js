// Voltage Cup: fixed 120 Hz rink physics. Positions in rink pixels, times in seconds.
const fleet = [
  {
    name: "Glacier",
    skill: "Frost ring",
    fx: "frost",
    color: "#54faff",
    range: 112,
    delay: 0.17,
    hold: 1.32,
    cd: 8.2,
    pace: 204,
    desc: "Freeze a nearby rival in a ring of ice.",
  },
  {
    name: "Cinder",
    skill: "Fire rush",
    fx: "blaze",
    color: "#ff614e",
    range: 162,
    delay: 0.28,
    hold: 1.12,
    cd: 7,
    pace: 216,
    desc: "Burst toward the rival and ignite the lane.",
  },
  {
    name: "Arc",
    skill: "Lightning",
    fx: "bolt",
    color: "#ffe04f",
    range: 245,
    delay: 0.35,
    hold: 0.83,
    cd: 9,
    pace: 198,
    desc: "Mark a distant spot. Lightning hits after a delay.",
  },
  {
    name: "Umbra",
    skill: "Gravity well",
    fx: "void",
    color: "#cf92ff",
    range: 196,
    delay: 0.52,
    hold: 1.08,
    cd: 8,
    pace: 209,
    desc: "Pull the rival toward a collapsing vortex.",
  },
];
const league = ["Qualifier", "Semifinal", "Final"],
  rivals = ["Pip", "Vesper", "Malverik"];
let carPick = 0,
  cupTier = 0,
  garagePage = false;
function garage() {
  id = 4;
  mode = "garage";
  carPick = S.ride ?? 0;
  cupTier = S.cupRound || 0;
  garagePage = false;
  ttl = 0;
}
function vehicle(n, x, y, size, angle = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.drawImage(
    rides,
    ((n % 2) * rides.width) / 2,
    (floor(n / 2) * rides.height) / 2,
    rides.width / 2,
    rides.height / 2,
    -size / 2,
    -size / 2,
    size,
    size,
  );
  g.restore();
}
function drawGarage() {
  g.drawImage(arena, 0, 0, 640, 360);
  box(0, 0, 640, 360, "#06051c99");
  txt("V O L T A G E    C U P", 320, 34, 20, gold);
  txt(
    "BUMPER HOCKEY    /    ONE ON ONE    /    3:00 PER ROUND",
    320,
    52,
    10,
    white,
  );
  if (hit("esc")) return world();
  if (hit("q")) garagePage = !garagePage;
  if (hit("a") || hit("d")) {
    carPick = (carPick + (hit("a") ? 3 : 1)) % 4;
    sound("move");
  }
  if (
    hit("click") &&
    mouse.y > 67 &&
    mouse.y < 197 &&
    mouse.x > 44 &&
    mouse.x < 596
  ) {
    carPick = floor((mouse.x - 44) / 138);
    sound("move");
  }
  fleet.forEach((r, i) => {
    let x = 113 + i * 138,
      on = i === carPick;
    panel(x - 64, 68, 128, 127, on ? r.color : "#53486d");
    halo(x, 125, on ? 61 : 38, r.color + (on ? "80" : "35"));
    txt(r.name.toUpperCase(), x, 88, 12, on ? r.color : white);
    vehicle(i, x, 129, on ? 88 : 72, -0.15);
    txt(r.skill, x, 183, 10, r.color);
  });
  let f = fleet[carPick];
  txt(f.desc, 320, 213, 12, white);
  txt(
    "STUN   " +
      f.hold +
      " s       RECHARGE   " +
      f.cd +
      " s       RANGE   " +
      f.range,
    320,
    231,
    10,
    f.color,
  );
  if (garagePage) {
    txt(
      "Defend left. Thrusters power shots and shove rivals. Ties go to sudden death.",
      320,
      255,
      11,
      gold,
    );
    txt(
      "Win for bronze, silver and gold. Win the final by 3+ with at most 1 conceded for Obsidian.",
      320,
      276,
      10,
      white,
    );
  } else
    league.forEach((s, i) =>
      txt(
        (i < cupTier ? "✓  " : "") + s + "  /  " + rivals[i],
        140 + 180 * i,
        264,
        11,
        i === cupTier ? gold : i < cupTier ? ice : muted,
      ),
    );
  box(186, 287, 268, 30, "#9a2752");
  txt("E   /   A     Start " + league[cupTier], 320, 307, 13, white);
  txt(
    "← →  Pick      Q / X  Rules      Shift / LB  Thrust      E / A  Stun      Esc  Leave",
    320,
    345,
    10,
  );
  if (hit("e") || (hit("click") && mouse.y >= 287 && mouse.y < 318)) {
    S.ride = carPick;
    save();
    sound("enter");
    start();
  }
}
function cars(a) {
  Object.assign(a, {
    tier: cupTier,
    time: 180,
    ot: false,
    acc: 0,
    flash: 0,
    cast: [],
    trails: [],
    wait: 2.7,
    goal: 0,
    events: [],
    b: [carPick, (carPick + 1 + cupTier) % 4].map((n, i) => ({
      n,
      i,
      points: 0,
      stuns: 0,
    })),
    launch: 0,
  });
  resetRink(a, 0);
}
function resetRink(a, side) {
  a.b.forEach((b, i) =>
    Object.assign(b, {
      x: i ? 481 : 159,
      y: 190,
      v: 0,
      w: 0,
      dir: i ? pi : 0,
      cd: 0,
      dash: 0,
      jet: 0,
      knock: 0,
      cool: 0,
      stun: 0,
      immune: 0,
      think: 0,
      u: 0,
      z: 0,
    }),
  );
  a.puck = { x: 320, y: 190, v: 0, w: 0, spin: 0, angle: 0 };
  a.cast = [];
  a.trails = [];
  a.launch = side;
  a.still = 0;
  a.corner = 0;
  a.call = false;
}
function spray(a, x, y, color, n = 12, energy = 110) {
  for (let j = 0; j < n; j++) {
    let t = R() * pi * 2,
      s = energy * (0.28 + R());
    a.events.push({
      x,
      y,
      v: cos(t) * s,
      w: sin(t) * s,
      color,
      life: 0.15 + R() * 0.24,
    });
  }
}
function ability(a, b, o) {
  let f = fleet[b.n],
    d = dist(b, o);
  if (b.stun > 0 || b.cd > 0 || o.immune > 0 || d > f.range) return false;
  b.cd = f.cd;
  a.cast.push({
    b,
    o,
    f,
    x: b.x,
    y: b.y,
    X: o.x,
    Y: o.y,
    left: f.delay,
    done: false,
  });
  if (b.n === 1) {
    let k = 335 / (d || 1);
    b.v = (o.x - b.x) * k;
    b.w = (o.y - b.y) * k;
    b.dash = 0.2;
  }
  sound(f.fx);
  return true;
}
function spells(a, h) {
  for (let s of a.cast) {
    let { b, o, f } = s;
    s.left -= h;
    if (!s.done) {
      s.ex = b.x;
      s.ey = b.y;
    }
    if (s.left > 0 && b.n === 3) {
      o.v += (s.X - o.x) * h * 23;
      o.w += (s.Y - o.y) * h * 23;
    }
    if (s.left <= 0 && !s.done) {
      s.done = true;
      let d = dist(b, o),
        area = hypot(o.x - s.X, o.y - s.Y);
      let ok = [d < 125, d < 88 || area < 47, area < 65, area < 81][b.n];
      if (ok && o.immune <= 0) {
        o.stun = f.hold;
        o.immune = f.hold + 1.45;
        o.jet = o.dash = 0;
        o.v *= 0.18;
        o.w *= 0.18;
        b.stuns++;
        o.burn = b.n;
        sound("stun");
        spray(a, o.x, o.y, f.color, 26, 139);
      } else spray(a, s.X, s.Y, f.color);
    }
  }
  a.cast = a.cast.filter((s) => s.left > -0.47);
}
function cpu(a, h) {
  let b = a.b[1],
    p = a.puck,
    o = a.b[0],
    k = a.tier;
  b.think -= h;
  if (b.think > 0 || b.stun > 0) return;
  b.think = [0.21, 0.125, 0.068][k];
  let d = dist(p, b),
    lead = min(d / 245, [0.08, 0.22, 0.34][k]),
    X = cl(p.x + p.v * lead, 51, 589),
    Y = reflectY(p.y + p.w * lead);
  let defend = p.v > 45 && p.x > 233,
    noise = [31, 15, 5][k],
    speed = [0.68, 0.85, 1][k];
  let tx, ty;
  if (b.x < p.x - 5 && p.x > 410 && abs(p.y - 190) < 110) {
    // Return around the puck, then approach from the goal side.
    let side = p.y < 190 ? -1 : 1;
    if (abs(b.y - p.y) < 47 && p.x - b.x > 18) {
      tx = b.x - 24;
      ty = p.y + side * 74;
    } else if (p.x < 554) {
      tx = p.x + 42;
      ty = p.y + side * 56;
    } else {
      tx = 581;
      ty = p.y + side * 8;
    }
  } else if (defend && p.x < b.x - 30) {
    tx = cl(b.x, 453, 551);
    ty = cl(reflectY(p.y + (p.w * (tx - p.x)) / p.v), 90, 292);
    if (d < 106) {
      tx = p.x;
      ty = p.y;
    }
  } else if (p.x < 205 && p.v < -85 && k > 0) {
    tx = 409;
    ty = cl(p.y, 129, 251);
  } else if (b.x < p.x - 6 && p.x < 547) {
    tx = cl(X + 56, 62, 572);
    ty = cl(Y + (p.y > 190 ? -49 : 49), 80, 300);
  } else {
    let targetY = 190 + (o.y < 190 ? 28 : -28),
      theta = atan2(Y - targetY, X - 32);
    let aim = d < 60 ? 3 : 26;
    tx = X + cos(theta) * aim;
    ty = Y + sin(theta) * aim;
    if (p.x > 548) {
      tx = p.x;
      ty = p.y + (p.y > 190 ? 9 : -9);
    }
  }
  tx = cl(tx, 59, 581);
  ty = cl(ty + (R() - 0.5) * noise, 74, 305);
  let u = tx - b.x,
    v = ty - b.y,
    r = max(hypot(u, v), 15);
  b.u = (u / r) * speed;
  b.z = (v / r) * speed;
  if (
    !b.cool &&
    d < 102 &&
    d > 34 &&
    b.x > p.x &&
    abs(p.y - b.y) < 33 &&
    R() < [0.12, 0.38, 0.7][k]
  )
    b.fireBoost = true;
  if (
    b.x >= p.x - 12 &&
    !b.cd &&
    o.stun <= 0 &&
    dist(o, p) < [62, 103, 170][k] &&
    R() < [0.065, 0.19, 0.33][k]
  )
    ability(a, b, o);
}
function reflectY(y) {
  let m = (((y - 61) % 500) + 500) % 500;
  return 61 + min(m, 500 - m);
}
function propel(a, b, h) {
  for (let key of ["stun", "immune", "cd", "cool", "dash", "jet", "knock"])
    b[key] = max(0, b[key] - h);
  let x = b.u,
    y = b.z,
    d = hypot(x, y);
  if (b.knock > 0) {
    b.v *= 0.987;
    b.w *= 0.987;
    b.fireBoost = false;
  } else if (b.stun > 0) {
    b.v *= 0.944;
    b.w *= 0.944;
    b.fireBoost = false;
  } else {
    if (d > 0.05 && !b.jet) {
      let gap = atan2(y, x) - b.dir;
      b.dir += atan2(sin(gap), cos(gap)) * min(1, h * 18);
    }
    if (b.fireBoost && !b.cool) ignite(b, d > 0.05 ? atan2(y, x) : b.dir);
    b.fireBoost = false;
    if (b.dash <= 0) {
      let k = fleet[b.n].pace / max(1, d),
        grip = 1 - Math.exp(-h * (d ? 10 : 7));
      b.v += (x * k - b.v) * grip;
      b.w += (y * k - b.w) * grip;
    }
  }
  b.x += b.v * h;
  b.y += b.w * h;
  if (b.x < 58 || b.x > 582) {
    b.x = cl(b.x, 58, 582);
    b.v *= -0.35;
    b.jet = b.dash = 0;
  }
  if (b.y < 73 || b.y > 306) {
    b.y = cl(b.y, 73, 306);
    b.w *= -0.35;
    b.jet = b.dash = 0;
  }
}
function bumpPuck(a, b, r, post = false) {
  let p = a.puck,
    d = dist(p, b);
  if (d >= r) return;
  let x = d ? (p.x - b.x) / d : 1,
    y = d ? (p.y - b.y) / d : 0;
  p.x = b.x + x * r;
  p.y = b.y + y * r;
  let v = p.v - b.v,
    w = p.w - b.w,
    approach = v * x + w * y;
  if (approach >= 0) return;
  let impulse = -approach * (post ? 1.88 : b.jet ? 1.87 : 1.66),
    drag = cl(
      (w * x - v * y - p.spin * 8) * 0.09,
      -impulse * 0.14,
      impulse * 0.14,
    );
  p.v += x * impulse + y * drag;
  p.w += y * impulse - x * drag;
  p.spin += drag * 0.125;
  if (!post && b.jet > 0 && impulse > 185) {
    p.hot = 0.54;
    p.tint = fleet[b.n].color;
    spray(a, p.x, p.y, p.tint, 14, 174);
    sound("smash");
  }
  if (!post) {
    b.v -= x * impulse * 0.105;
    b.w -= y * impulse * 0.105;
  }
  if (impulse > 48) {
    sound(post ? "rail" : "puck", min(1, impulse / 270));
    spray(a, p.x - x * 8, p.y - y * 8, post ? gold : fleet[b.n].color, 7);
  }
}
function rinkGoal(a, index) {
  a.b[index].points++;
  a.goal = 1.05;
  a.lastGoal = index;
  a.flash = 0.24;
  sound(index ? "lost" : "goal");
  spray(a, index ? 51 : 589, 190, index ? pink : ice, 52, 207);
  a.puck.v = a.puck.w = 0;
}
function glide(a, h) {
  let p = a.puck;
  let speed = hypot(p.v, p.w),
    drag = max(0, 1 - h * (0.088 + 3.5 / max(speed, 0.1)));
  p.v *= drag;
  p.w *= drag;
  p.spin *= Math.exp(-h * 0.95);
  p.angle += p.spin * h;
  p.x += p.v * h;
  p.y += p.w * h;
  for (let b of a.b) bumpPuck(a, b, 28);
  for (let x of [38, 602])
    for (let y of [goalTop, goalBottom])
      bumpPuck(a, { x, y, v: 0, w: 0 }, 13, true);
  if (p.y < 61 || p.y > 318) {
    p.y = cl(p.y, 61, 318);
    p.w *= -0.935;
    p.v += p.spin * 0.65;
    p.spin *= 0.74;
    sound("rail", min(1, abs(p.w) / 250));
  }
  if (p.y > goalTop && p.y < goalBottom) {
    if (p.x < 29 || p.x > 611) return rinkGoal(a, p.x > 320 ? 0 : 1);
  } else if (p.x < 46 || p.x > 594) {
    p.x = cl(p.x, 46, 594);
    p.v *= -0.935;
    p.w += p.spin * 0.65;
    p.spin *= 0.74;
    sound("rail", min(1, abs(p.v) / 250));
  }
  speed = hypot(p.v, p.w);
  p.hot = max(0, (p.hot || 0) - h);
  let limit = 560 + 174 * min(1, p.hot * 3);
  if (speed > limit) {
    p.v *= limit / speed;
    p.w *= limit / speed;
  }
  a.still = speed < 14 ? a.still + h : 0;
  a.corner =
    (p.x < 62 || p.x > 578) && (p.y < 79 || p.y > 300) ? a.corner + h : 0;
  if (a.still > 2.6 || a.corner > 1.1) {
    p.v = p.x < 320 ? 157 : -157;
    p.w = p.y < 190 ? 112 : -112;
    a.still = a.corner = 0;
    sound("rail");
  }
}
function rinkStep(a, h, control) {
  if (a.finished) return;
  if (a.goal > 0) {
    a.goal = max(0, a.goal - h);
    if (!a.goal) {
      if (a.ot) {
        a.finished = true;
        return;
      }
      resetRink(a, a.lastGoal === 0 ? 1 : -1);
      a.wait = 1.15;
    }
    return;
  }
  if (a.wait > 0) {
    let before = a.wait;
    a.wait = max(0, a.wait - h);
    if (Math.ceil(before) !== Math.ceil(a.wait))
      tone(a.wait ? 490 : 980, 0.19, "triangle", 0.11);
    if (!a.wait) {
      a.puck.v = 85 * a.launch;
      a.puck.w = R() * 120 - 60;
    }
    return;
  }
  if (!a.ot) {
    a.time = max(0, a.time - h);
    if (a.time < 1e-7) {
      a.time = 0;
      if (a.b[0].points !== a.b[1].points) {
        a.finished = true;
        return;
      }
      a.ot = true;
      resetRink(a, 0);
      a.wait = 2;
      sound("enter");
      return;
    }
  }
  let [player, bot] = a.b;
  player.u = control.x;
  player.z = control.y;
  player.fireBoost = control.boost;
  if (control.cast && !ability(a, player, bot)) {
    a.message = player.cd
      ? "RECHARGING"
      : bot.immune
        ? "IMMUNE"
        : player.stun
          ? "STUNNED"
          : "OUT OF RANGE";
    a.until = a.t + 0.68;
  }
  cpu(a, h);
  spells(a, h);
  for (let b of a.b) propel(a, b, h);
  impactCars(a, player, bot);
  glide(a, h);
}
