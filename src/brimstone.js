const jewels = [
  "#fff4da",
  "#ffbf00",
  "#1c6fff",
  "#ed1937",
  "#a447f3",
  "#ff7514",
  "#00b975",
  "#a2174d",
  "#100b23",
];
function diamond(x, y, r, f) {
  g.beginPath();
  g.moveTo(x, y - r);
  g.lineTo(x + r * 0.7, y);
  g.lineTo(x, y + r);
  g.lineTo(x - r * 0.7, y);
  g.fillStyle = f;
  g.fill();
}
function pitFloor(a) {
  let art = assets[10],
    w = art.width,
    h = art.height;
  g.drawImage(art, 0, 0, w * 0.107, h, 0, 4, 80, 362);
  g.drawImage(art, w * 0.107, 0, w * 0.786, h, 80, 4, 480, 362);
  g.drawImage(art, w * 0.893, 0, w * 0.107, h, 560, 4, 80, 362);
  for (let j = 0; j < 40; j++) {
    let v = (j * 0.613 + a.t * (0.21 + (j % 4) * 0.05)) % 1,
      x = (j % 2 ? 622 : 18) + sin(j * 19 + v * 4) * 13;
    g.globalAlpha = sin(v * pi);
    diamond(x, 289 - 204 * v, 1 + (j % 3) * 0.46, j % 3 ? gold : "#ff6c36");
  }
  g.globalAlpha = 1;
  let velvet = g.createRadialGradient(306, 160, 5, 320, 180, 262);
  velvet.addColorStop(0, "#732561");
  velvet.addColorStop(0.64, "#541649");
  velvet.addColorStop(1, "#2c0936");
  box(80, 60, 480, 240, velvet);
  g.save();
  g.translate(320, 180);
  g.globalAlpha = 0.115;
  for (let r of [45, 56, 60, 74]) ring(0, 0, r, gold, 0.64);
  for (let i = 0; i < 24; i++) {
    g.rotate(pi / 12);
    diamond(0, -67, i % 3 ? 2 : 5, gold);
    line(0, -59, 0, -56, gold);
    if (i % 3 === 0) {
      line(0, -55, 39, 39, gold, 0.8);
      line(0, -55, -39, 39, gold, 0.8);
    }
  }
  for (let i of [-1, 1]) {
    g.save();
    g.scale(i, 1);
    g.beginPath();
    g.moveTo(0, 17);
    g.quadraticCurveTo(9, 3, 21, 9);
    g.lineTo(25, -4);
    g.quadraticCurveTo(44, -4, 37, -30);
    g.quadraticCurveTo(35, -12, 12, -15);
    g.lineTo(0, -9);
    g.fillStyle = gold;
    g.fill();
    line(5, -4, 16, -9, "#290530", 4);
    g.restore();
  }
  g.restore();
  for (let [x, y, X, Y] of rails) {
    let dx = x === X ? (x === 80 ? -1 : 1) : 0,
      dy = y === Y ? (y === 60 ? -1 : 1) : 0;
    for (let [s, w, f] of [
      [3, 8, "#19091f"],
      [3, 6, "#a13467"],
      [2, 4, "#751043"],
      [0.45, 0.7, "#ed5c91"],
    ])
      line(x + s * dx, y + s * dy, X + s * dx, Y + s * dy, f, w);
    for (let i = 1; i < 4; i++)
      diamond(
        x + ((X - x) * i) / 4 + 3 * dx,
        y + ((Y - y) * i) / 4 + 3 * dy,
        1.36,
        gold,
      );
  }
  for (let { x, y } of pits) {
    let f = 0.55 + 0.15 * sin(a.t * 4 + x);
    dot(x, y, 13.9, "#2a071c");
    ring(x, y, 13.2, "#e88b38", 1);
    dot(x, y, 10.7, "#080312");
    g.save();
    g.globalAlpha = f;
    ring(x, y, 9, "#f74c17", 1.1);
    for (let j = 0; j < 12; j++)
      diamond(
        x + cos((j * pi) / 6) * 10,
        y + sin((j * pi) / 6) * 10,
        j % 2 ? 1 : 1.6,
        gold,
      );
    g.restore();
  }
}
function pitMarble(b) {
  let { x, y, n, turn } = b,
    r = BR,
    f = jewels[n > 8 ? n - 8 : n];
  ellipse(x + 0.8, y + 1.7, r + 0.5, r, "#0b001f99");
  g.save();
  g.translate(x, y);
  g.beginPath();
  g.arc(0, 0, r, 0, 7);
  g.clip();
  g.fillStyle = n > 8 ? "#fff9e8" : f;
  g.fillRect(-7, -7, 14, 14);
  g.save();
  g.rotate(0.22 + 0.25 * sin(turn));
  if (n > 8) {
    box(-8, -2, 16, 4, f);
    for (let k of [-2, 2]) line(-7, k, 7, k, "#ffca71", 0.45);
  }
  if (n)
    for (let i of [-1, 1]) {
      g.beginPath();
      g.moveTo(i * 2, -2);
      g.quadraticCurveTo(i * 6, 0, i * 5, -5.5);
      g.lineTo(i * 3.2, -3.8);
      g.lineTo(i * 1, -3);
      g.fillStyle = n === 8 ? pink : "#ffdf86";
      g.fill();
    }
  g.restore();
  let glass = g.createRadialGradient(-2, -3, 0, 0, 0, 6.7);
  glass.addColorStop(0, "#ffffff42");
  glass.addColorStop(0.66, "#08031c00");
  glass.addColorStop(1, "#0c031c9e");
  g.fillStyle = glass;
  g.fillRect(-7, -7, 14, 14);
  let z = sin(turn) * min(3, hypot(b.v, b.w) * 0.14);
  if (n) {
    dot(0, z, 3.52, n === 8 ? "#ff395d" : "#fff6da");
    ring(0, z, 3.46, "#310b22", 0.38);
    g.font = "900 " + (n > 9 ? 5 : 6.4) + "px Arial";
    g.fillStyle = "#160317";
    g.textAlign = "center";
    g.fillText(n, 0, z + (n > 9 ? 1.75 : 2.2));
  } else {
    ellipse(0, z, 3.1, 2, "#cb192d");
    diamond(0, z, 2, "#180320");
  }
  ellipse(-2.5, -4.35, 1.85, 0.74, "#ffffffcf");
  dot(-4.4, -2.8, 0.54, white);
  g.restore();
}
function pitBurst(e, t) {
  let { x, y, k, n, p } = e,
    f = boons[p][2],
    color = jewels[n > 8 ? n - 8 : n];
  g.save();
  g.translate(x, y);
  g.globalAlpha = max(0, 1 - t / (k === "pit" ? 0.78 : 0.42));
  if (k === "launch" || k === "hit") fortuneBurst(p, t, k === "launch");
  if (k === "launch") {
    g.restore();
    return;
  }
  if (k === "pit") {
    halo(0, -9, 44, "#ff6000");
    ring(0, 0, 11 + 23 * t, gold, 1.3);
    for (let i = -3; i <= 3; i++) {
      let height = (55 - 9 * abs(i) + sin(t * 29 + i) * 7) * min(1, t * 9),
        x = i * 3;
      for (let j = 0; j < 3; j++) {
        let w = 6 - j * 1.5,
          h = height * (1 - j * 0.22),
          dx = sin(i + t * 22) * 6;
        g.beginPath();
        g.moveTo(x - w, 2);
        g.quadraticCurveTo(x - w * 1.5, -h * 0.5, x + dx, -h);
        g.quadraticCurveTo(x + dx * 0.3, -h * 0.45, x + w, 2);
        g.fillStyle = ["#ff3300", "#ff9800", "#fff393"][j];
        g.fill();
      }
    }
    for (let i = 0; i < 11; i++) {
      let z = (t * 2.3 + i * 0.237) % 1,
        h = (24 + 39 * abs(sin(i * 37))) * min(1, t * 12),
        u = sin(i * 8) * 10 * (1 - z) + sin(z * 7 + i) * 4;
      for (let j = 0; j < 4; j++)
        diamond(
          u,
          -h * z + j * 2,
          (1 - z) * (5 - j * 0.89),
          ["#ed1533", "#ff6306", "#ffcf26", "#fff7ae"][j],
        );
    }
    for (let i = 0; i < 18; i++)
      diamond(
        sin(i * 34) * t * 72,
        -t * (63 + i * 5) + t * t * 120,
        1.6,
        i % 2 ? gold : f,
      );
  } else {
    let r = 6 + t * (k === "spark" ? 31 : 79);
    for (let i = 0; i < 12; i++) {
      g.rotate(pi / 6);
      if (k === "spark") {
        dot(0, -r, 0.93, i % 2 ? color : gold);
        continue;
      }
      if (!p) {
        diamond(0, -r, 7, "#ff4100");
        diamond(0, -r, 4, gold);
      }
      if (p === 1) {
        diamond(0, -r, 6, f);
        line(0, -r + 5, 0, -r - 4, white, 0.7);
      }
      if (p === 2) {
        line(0, -5, 4, -r * 0.6, f, 1.4);
        line(4, -r * 0.6, -2, -r * 0.7, white);
        line(-2, -r * 0.7, 0, -r, f, 1.4);
      }
      if (p === 3) diamond(0, -r, i % 3 ? 2 : 6, f);
      if (p === 4) {
        g.beginPath();
        g.arc(0, 0, r, i + t * 8, i + 0.41 + t * 8);
        g.strokeStyle = f;
        g.lineWidth = 1.7;
        g.stroke();
      }
    }
    if (k === "hit") {
      if (n > 8) g.setLineDash([4, 3]);
      ring(0, 0, r * 0.83, f);
      ring(0, 0, r * 0.72, color, 1.4);
      g.setLineDash([]);
      if (n === 8) {
        halo(0, 0, r * 1.3, "#ff174d");
        for (let i of [-1, 1]) line(i * 3, -2, i * 13, -9, pink, 3);
      }
    }
  }
  g.restore();
}
function pitHUD(a) {
  let [name, desc, f] = boons[a.perk],
    spin = a.phase === "spin",
    bot = a.bot;
  for (let i of [0, 1]) {
    let x = i ? 415 : 5,
      active = !!i === bot;
    box(x, 2, 220, 24, "#10061ef5");
    line(x, 26, x + 220, 26, active ? gold : "#81415b", 1.2);
    let s = i ? (a.duel ? pitRivals[a.tier].toUpperCase() : "SOLO") : "YOU";
    txt(s, x + 9, 18, 11, active ? gold : muted, "left");
    if (a.duel) {
      let left = groupLeft(a, !!i);
      if (!left.length) txt("ON THE 8", x + 151, 18, 10, pink);
      else
        for (let j = 0; j < 7; j++) {
          let n = j + 1 + 8 * i,
            X = x + 98 + 18 * j;
          if (left.some((b) => b.n === n)) pitMarble(pitBall(X, 14, n));
          else ring(X, 14, 3, "#693652");
        }
    } else
      txt(
        i
          ? a.score +
              " net   /   " +
              ((a.nine ? 20 : 12) - a.shots) +
              " shots left"
          : a.nine
            ? "Next ball   " + a.targets[0]
            : "Open table",
        x + 207,
        18,
        10,
        ice,
        "right",
      );
  }
  fortunePanel(a);
  box(395, 328, 241, 30, "#14071ff7");
  line(395, 328, 636, 328, gold);
  txt("POWER", 402, 341, 9, gold, "left");
  bar(448, 335, 95, a.power, f);
  txt(
    abs(a.english) < 0.02
      ? "Center"
      : (a.english < 0 ? "Draw " : "Follow ") + round(abs(a.english) * 100),
    589,
    341,
    9,
    ice,
  );
  txt(
    a.phase === "place"
      ? "Move + click to place   /   E accepts"
      : bot
        ? "House plays   /   " + pitStages[a.tier]
        : a.phase === "roll"
          ? "Shot in play"
          : "Shift  Fine    Up / Down  Spin    Hold E / click",
    515,
    353,
    8.6,
  );
  if (a.phase === "place") {
    box(205, 90, 230, 38, "#130823ef");
    line(205, 90, 435, 90, gold);
    txt(
      a.phase === "place"
        ? "BALL IN HAND"
        : bot
          ? pitRivals[a.tier].toUpperCase() + "   /   STRIPES"
          : a.duel
            ? "YOUR SHOT   /   SOLIDS"
            : "YOUR SHOT",
      320,
      106,
      11,
      gold,
    );
    txt(
      a.status || (a.duel ? pitStages[a.tier] : "Pocket Demons"),
      320,
      120,
      9,
      white,
    );
  }
}
function pool(a) {
  pitUpdate(a);
  if (mode !== "play") return;
  pitFloor(a);
  if (a.phase === "aim") pitGuide(a);
  for (let b of a.b)
    if (!b.out) {
      if ((a.nine || a.targets.length === 1) && a.targets.includes(b.n))
        ring(b.x, b.y, 8.7, gold, 0.76);
      pitMarble(b);
    }
  a.fx = a.fx.filter((e) => a.t - e.t < (e.k === "pit" ? 0.78 : 0.42));
  for (let e of a.fx) pitBurst(e, a.t - e.t);
  pitHUD(a);
}
