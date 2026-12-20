// One atlas for the mechanical reels and the painted gallery standees.
function cutTokens() {
  let img = assets[11],
    ys = [0, 249, 497, 736, 991, 1254];
  for (let i = 0; i < 25; i++) {
    let el = document.createElement("canvas"),
      row = floor(i / 5),
      x = round(((i % 5) * img.width) / 5),
      y = ys[row];
    let w = (el.width = round((((i % 5) + 1) * img.width) / 5) - x),
      h = (el.height = ys[row + 1] - y),
      ctx = el.getContext("2d");
    ctx.drawImage(img, x, y, w, h, 0, 0, w, h);
    let data = ctx.getImageData(0, 0, w, h),
      d = data.data;
    for (let k = 0; k < d.length; k += 4) {
      let top = max(d[k], d[k + 2]);
      if (d[k + 1] > top * 1.3 + 23) d[k + 3] = 0;
      else if (d[k + 1] > top + 12) d[k + 1] = top;
    }
    ctx.putImageData(data, 0, 0);
    tiles.push([el, w, h]);
  }
}
const coveRounds = ["Dead Man’s Pier", "Siren Strait", "Kraken’s Crown"],
  quota = [11000, 21000, 32000];
const standees = [
  // sprite, points, radius, hits, speed, trim
  [15, 40, 18, 1, 53, "#ffe5af"],
  [16, 80, 15, 1, 89, ice],
  [17, 120, 13, 1, 117, "#ff9bc5"],
  [18, 300, 13, 1, 164, gold],
  [19, 210, 20, 3, 71, "#c1caff"],
  [20, 650, 24, 5, 96, "#ff815a"],
  [21, -150, 16, 1, 81, pink],
  [23, 450, 17, 3, 126, gold],
  [24, 900, 24, 6, 135, gold],
];
function coveMenu() {
  id = 3;
  let j = S.cove || 0;
  select(
    "MIDWAY MARKSMAN",
    ["Round " + (j + 1) + "   /   " + coveRounds[j], "Target guide", "Leave"],
    (i) => {
      if (i === 2) return world();
      if (i === 1)
        return say(
          [
            [
              3,
              "Three rounds. Three minutes each. Clear the displayed quota to advance. Win the final with 48,000 points for Obsidian.",
            ],
            [
              3,
              "Click or tap E / A to tag a moving cutout. Follow the little diamonds above armored targets. They pay out on the last hit. Gold ducks are fast and worth 300.",
            ],
            [
              3,
              "Barrels block your shots. Pirate skulls cost 150. A miss breaks your chain. Land five hits for a bonus and twelve for double points. Watch for the treasure rush!",
            ],
          ],
          coveMenu,
        );
      start();
    },
    world,
    "3:00    /    Clear " + quota[j].toLocaleString("en-US") + " points to win",
  );
}
function seaAdd(a, lane, type, x) {
  let [icon, value, r, hp, speed, color] = standees[type],
    dir = lane % 2 ? -1 : 1;
  let b = {
    icon,
    value,
    r,
    hp,
    maxhp: hp,
    speed: speed * (1 + 0.21 * a.rank) * (1 + R() * 0.1),
    color,
    lane,
    type,
    x: x ?? (dir > 0 ? -r : 640 + r),
    dir,
    seed: R() * 6.28,
    flash: 0,
  };
  a.targets.push(b);
  return b;
}
function ducks(a) {
  Object.assign(a, {
    rank: S.cove || 0,
    clock: 180,
    elapsed: 0,
    targets: [],
    blocks: [],
    flecks: [],
    combo: 0,
    chain: 0,
    delay: 0,
    hitCount: 0,
    shots: 0,
    wave: 0,
    bonusAt: 15,
    ready: 1.4,
  });
  for (let j = 0; j < 4; j++)
    for (let k = 0; k < 4; k++)
      seaAdd(
        a,
        j,
        [
          [1, 2, 3, 1],
          [4, 0, 1, 6],
          [2, 0, 4, 3],
          [0, 5, 0, 7],
        ][j][k],
        94 + 149 * k,
      );
  for (let j = 0; j < 2 + a.rank; j++)
    a.blocks.push({ lane: j, r: 20, x: 226 + j * 152, seed: j * 1.91 });
  seaMove(a, 0);
}
function seaMove(a, dt) {
  let t = a.elapsed,
    rush = t >= 150,
    wave = floor(t / 45);
  a.wave = wave;
  for (let j = 0; j < 4; j++) {
    let dir = j % 2 ? -1 : 1,
      front = null;
    let row = a.targets
      .filter((b) => b.lane === j)
      .sort((b, c) => dir * (c.x - b.x));
    for (let b of row) {
      let surge = wave >= 2 ? 1 + 0.28 * sin(t * 3.4 + j) : 1;
      let step = b.speed * (1 + 0.08 * wave) * dt * surge;
      if (front)
        step = min(step, max(0, (front.x - b.x) * dir - front.r - b.r - 18));
      b.x += step * dir;
      b.y =
        78 +
        68 * j +
        sin(b.seed + t * (b.type === 2 ? 4 : 2.6)) * (b.type === 2 ? 13 : 6) +
        sin(t * 1.9 + j) * (wave === 1 ? 10 : 3);
      b.flash = max(0, b.flash - dt);
      front = b;
    }
    let gap = front ? (dir > 0 ? front.x : 640 - front.x) : 1000;
    if (gap > 130 - a.rank * 9 - wave * 6) {
      let n = R(),
        type =
          n < 0.14 + 0.025 * a.rank
            ? 6
            : n < 0.23
              ? 4
              : n < (rush ? 0.46 : 0.29)
                ? 3
                : n < 0.58
                  ? 2
                  : n < 0.78
                    ? 1
                    : 0;
      if (type !== 6) {
        // Fast lane for rare crowns, alternating armored and airborne formations.
        if (j === 0) type = n < (rush ? 0.51 : 0.32) ? 3 : 2;
        if (j === 1) type = n < 0.37 ? 4 : 1;
        if (j === 3) type = n < 0.28 ? 4 : 0;
      }
      if (t >= a.bonusAt) {
        type = t >= 150 ? 8 : [5, 7, 8][floor(t / 15) % 3];
        a.bonusAt = t + (rush ? 4 : 12);
      }
      let b = seaAdd(a, j, type);
      b.y = 78 + j * 68;
    }
  }
  a.targets = a.targets.filter((b) => b.x >= -35 && b.x <= 675 && !b.done);
  for (let b of a.blocks) {
    b.x = 320 + 264 * sin(b.seed + t * (0.48 + a.rank * 0.13 + b.lane * 0.052));
    b.y = 78 + 68 * b.lane + sin(t * 3 + b.seed) * 8;
  }
}
function seaFlash(a, x, y, msg, f) {
  a.flecks.push({ x, y, msg, f, t: 0 });
}
function seaTap(a) {
  a.shots++;
  a.delay = 0.115;
  tone(670, 0.056, "triangle", 0.09, 0, 142);
  noise(0.057, 1750, 0.08);
  let block = a.blocks.find((b) => dist(b, a) < b.r);
  let b =
    !block &&
    a.targets
      .slice()
      .reverse()
      .find((o) => !o.done && dist(o, a) <= o.r + 2);
  if (!b || b.value < 0) {
    a.combo = 0;
    a.chain = 0;
    if (b) {
      b.done = true;
      a.score = max(0, a.score - 150);
      sound("lost");
    } else tone(block ? 87 : 160, 0.11, "triangle", 0.09, 0, 50);
    seaFlash(a, a.x, a.y, b ? "-150" : block ? "BLOCK" : "MISS", pink);
    return;
  }
  a.hitCount++;
  a.combo++;
  a.chain = 2.65;
  b.flash = 0.115;
  if (--b.hp) {
    tone(432 + 60 * (b.maxhp - b.hp), 0.12, "square", 0.035);
    seaFlash(a, a.x, a.y, b.hp + " LEFT", white);
    return;
  }
  b.done = true;
  let v = round(b.value * seaMultiplier(a));
  a.score += v;
  seaFlash(a, b.x, b.y, "+" + v, b.color);
  let key = 523 * 2 ** ((a.combo % 8) / 12);
  tone(key, 0.17, "triangle", 0.09);
  tone(key * 1.5, 0.23, "sine", 0.08, 0.045);
  if (b.value >= 300) {
    tone(1046, 0.3, "triangle", 0.08, 0.09);
    tone(1568, 0.4, "sine", 0.08, 0.16);
  }
}
function seaMultiplier(a) {
  return a.combo >= 12 ? 2 : a.combo >= 5 ? 1.5 : 1;
}
function seaFinish(a) {
  let r = a.rank,
    pass = a.score >= quota[r],
    first = !S.plays;
  if (pass) S.cove = (r + 1) % 3;
  let tier = pass ? (r === 2 && a.score >= 48000 ? 4 : r + 1) : 0;
  end(
    a.score,
    arr(4, (i) => (i < tier ? 0 : Infinity)),
    "R" +
      (r + 1) +
      "   " +
      a.score +
      " / " +
      quota[r] +
      "   " +
      round((a.hitCount * 100) / max(1, a.shots)) +
      "% hits",
  );
  if (!first) {
    menu.items[0] = pass
      ? r === 2
        ? "New tour"
        : "Next round"
      : "Retry round";
    menu.fn = (i) => (i ? world() : start());
  }
}
function seaTick(a, dt) {
  if (a.ready > 0) {
    a.ready = max(0, a.ready - dt);
    return;
  }
  a.elapsed = min(180, a.elapsed + dt);
  a.clock = 180 - a.elapsed;
  if (a.clock < 0.00001) return seaFinish(a);
  a.chain = max(0, a.chain - dt);
  if (!a.chain) a.combo = 0;
  a.delay = max(0, a.delay - dt);
  seaMove(a, dt);
  let fast = held("run") ? 130 : 365;
  if (moved) {
    a.x = mouse.x;
    a.y = mouse.y;
  }
  a.x = cl(a.x + dx() * dt * fast, 2, 638);
  a.y = cl(a.y + dy() * dt * fast, 36, 321);
  if ((hit("click") || hit("e")) && !a.delay) seaTap(a);
  a.flecks = a.flecks.filter((e) => (e.t += dt) < 0.54);
}
function seaObject(b, t) {
  let { r, x, y, type, color } = b;
  g.save();
  g.translate(x, y);
  if ([3, 7, 8].includes(type)) {
    halo(0, 0, r * 1.9, "#ffa91aab");
    for (let j = 0; j < 3; j++)
      diamond(
        cos(t * 3 + j * 2) * r,
        sin(t * 3 + j * 2) * r,
        2 + sin(t * 8 + j),
        gold,
      );
  }
  if (b.flash) {
    halo(0, 0, r * 1.6, "#ffffff");
    ring(0, 0, r, white, 1.4);
  }
  g.save();
  g.rotate(0.075 * sin(t * 4 + b.seed));
  g.scale(-b.dir, 1);
  token(b.icon, 0, 0, r * 2.17 * (1 - b.flash * 1.45));
  g.restore();
  if (b.maxhp > 1)
    for (let j = 0; j < b.maxhp; j++) {
      let X = (j - (b.maxhp - 1) / 2) * 6;
      diamond(X, -r - 1, 4, ink);
      diamond(X, -r - 1, 3, j < b.hp ? color : "#73486e");
    }
  let w = b.value < 0 ? 31 : 25;
  box(-w / 2, r - 3, w, 11, "#130820ee");
  line(-w / 2, r - 3, w / 2, r - 3, color, 0.8);
  txt(String(b.value), 0, r + 6, 8.4, color);
  g.restore();
}
function gallery(a) {
  seaTick(a, rinkElapsed);
  if (mode !== "play") return;
  let t = a.elapsed;
  g.drawImage(assets[12], 0, 0, 640, 360);
  box(0, 32, 640, 294, "#14032133");
  g.save();
  g.beginPath();
  g.rect(0, 32, 640, 294);
  g.clip();
  for (let j = 0; j < 4; j++) {
    let y = 110 + j * 68;
    line(0, y, 640, y, "#1c0729", 2.8);
    line(0, y - 1, 640, y - 1, "#ffa35c8a", 0.75);
    for (let i = 0; i < 22; i++)
      dot(
        i * 31 + sin(t * 2 + j) * 4,
        y,
        1,
        i % 3 === floor(t * 3) % 3 ? gold : "#c57459",
      );
  }
  for (let b of a.targets) if (!b.done) seaObject(b, t);
  for (let b of a.blocks) {
    g.save();
    g.translate(b.x, b.y);
    g.rotate(0.12 * sin(t * 4));
    token(22, 0, 0, 45);
    g.restore();
  }
  for (let e of a.flecks) {
    g.save();
    g.globalAlpha = cl(1.6 - e.t * 3, 0, 1);
    for (let j = 0; j < 8; j++)
      diamond(
        e.x + cos((j * pi) / 4) * e.t * 67,
        e.y + sin((j * pi) / 4) * e.t * 67,
        2,
        e.f,
      );
    txt(e.msg, e.x, e.y - 13 - 40 * e.t, 12, e.f);
    g.restore();
  }
  let d = 6 + a.delay * 30;
  ring(a.x, a.y, d + 3, ink, 2);
  ring(a.x, a.y, d + 3, ice, 1);
  for (let j of [-1, 1]) {
    line(a.x + j * d, a.y, a.x + j * (d + 9), a.y, white, 1.4);
    line(a.x, a.y + j * d, a.x, a.y + j * (d + 9), white, 1.4);
  }
  dot(a.x, a.y, 1.7, pink);
  g.restore();
  box(0, 0, 640, 33, "#130920f7");
  line(0, 32, 640, 32, gold);
  txt(
    "0" + (a.rank + 1) + "   " + coveRounds[a.rank].toUpperCase(),
    12,
    20,
    11,
    gold,
    "left",
  );
  let n = Math.ceil(a.clock);
  txt(
    floor(n / 60) + ":" + String(n % 60).padStart(2, "0"),
    320,
    23,
    19,
    n <= 30 ? pink : white,
  );
  txt(
    a.score.toLocaleString("en-US") +
      "   /   " +
      quota[a.rank].toLocaleString("en-US"),
    623,
    17,
    12,
    a.score >= quota[a.rank] ? ice : gold,
    "right",
  );
  bar(458, 22, 165, (a.score * 100) / quota[a.rank], ice);
  box(0, 327, 640, 33, "#14061df7");
  line(0, 327, 640, 327, gold);
  txt(
    t >= 150
      ? "TREASURE RUSH"
      : ["OPEN WATER", "HIGH TIDE", "RIP CURRENT", "GALE FORCE"][a.wave],
    13,
    348,
    11,
    gold,
    "left",
  );
  txt("Click or E / A    •    Dodge barrels & skulls", 300, 348, 10, white);
  txt(a.combo + " CHAIN   ×" + seaMultiplier(a), 623, 345, 11, ice, "right");
  bar(510, 350, 113, (a.chain * 100) / 2.65, ice);
  if (a.ready > 0) {
    panel(186, 145, 268, 63);
    txt(coveRounds[a.rank], 320, 172, 17, gold);
    txt("3 MINUTES     /     " + quota[a.rank] + " POINTS", 320, 192, 11, ice);
  }
}
