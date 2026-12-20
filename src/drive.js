const goalTop = 147,
  goalBottom = 233,
  jetSeconds = 0.215,
  jetWait = 2.3;
function ignite(b, dir) {
  b.dir = dir;
  b.v = cos(dir) * 535;
  b.w = sin(dir) * 535;
  b.jet = b.dash = jetSeconds;
  b.cool = jetWait;
  sound("boost");
}
function impactCars(a, b, o) {
  let d = dist(b, o);
  if (d >= 39) return;
  let nx = (o.x - b.x) / (d || 1),
    ny = (o.y - b.y) / (d || 1);
  let f = b.v * nx + b.w * ny,
    r = -o.v * nx - o.w * ny,
    hit = collide(b, o, 39);
  if (hit <= 0) return;
  let u = b.jet > 0 && f > 100,
    v = o.jet > 0 && r > 100;
  if (u || v) {
    let kick = cl((f + r) * 0.68, 180, 380);
    if (u) {
      o.v = nx * (380 + kick * 0.43);
      o.w = ny * (380 + kick * 0.43);
      o.knock = 0.154;
      b.jet = b.dash = 0;
    }
    if (v) {
      b.v = -nx * (380 + kick * 0.43);
      b.w = -ny * (380 + kick * 0.43);
      b.knock = 0.154;
      o.jet = o.dash = 0;
    }
    if (u !== v) {
      let hitter = u ? b : o;
      hitter.v *= 0.28;
      hitter.w *= 0.28;
    }
    spray(a, (b.x + o.x) / 2, (b.y + o.y) / 2, white, 24, 246);
    sound("ram");
  } else if (hit > 95) {
    sound("crash");
    spray(a, (b.x + o.x) / 2, (b.y + o.y) / 2, gold, 11);
  }
}
function poly(pts, color) {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fillStyle = color;
  g.fill();
}
function jets(b) {
  let k = b.jet / jetSeconds;
  g.save();
  g.translate(b.x, b.y);
  g.rotate(b.dir);
  for (let y of [-9, 9]) {
    let l = 29 + 31 * k + 6 * sin(T * 94 + y);
    halo(-22, y, 26, "#2acbffbc");
    poly(
      [
        [-13, y - 6],
        [-32, y - 5],
        [-l - 18, y],
        [-29, y + 5],
        [-13, y + 6],
      ],
      "#197cffb0",
    );
    poly(
      [
        [-15, y - 4],
        [-l, y],
        [-15, y + 4],
      ],
      ice,
    );
    poly(
      [
        [-15, y - 3],
        [-l * 0.77, y],
        [-15, y + 3],
      ],
      white,
    );
    for (let i = 0; i < 7; i++) {
      let p = (T * 7 + i / 7) % 1;
      box(-20 - p * l, y + sin(i * 4) * 9 * p, 4, 1, ice);
    }
  }
  g.restore();
}
function arcBolt(x, y, X, Y, seed) {
  let u = x,
    v = y,
    frame = floor(T * 24) + seed;
  for (let i = 1; i <= 15; i++) {
    let h = i / 15,
      j = sin(h * pi) * 12,
      U = x + (X - x) * h + j * sin(i * 67 + frame * 83),
      V = y + (Y - y) * h + j * cos(i * 33 + frame * 41);
    line(u, v, U, V, "#ff71153d", 9);
    line(u, v, U, V, "#ffdc39", 3);
    line(u, v, U, V, "#fffef4", 1.4);
    if (i % 4 === 2) {
      let w = U + cos(i + frame) * 23,
        z = V + sin(i) * 16;
      line(U, V, w, z, gold, 1.3);
      line(w, z, w + 8, z - 9, white, 0.8);
    }
    u = U;
    v = V;
  }
}
function drawCast(s) {
  let { f, b, X, Y, x, y, left } = s,
    k = 1 - max(0, left / f.delay),
    fade = cl(1 + left / 0.47, 0, 1),
    c = f.color;
  g.save();
  g.globalAlpha = fade;
  if (b.n === 0) {
    let r = 12 + 113 * k;
    halo(b.x, b.y, r, "#39ecffa6");
    ring(b.x, b.y, r, ice, 2.2);
    ring(b.x, b.y, r * 0.9, "#c6feff80");
    for (let i = 0; i < 24; i++) {
      g.save();
      g.translate(b.x, b.y);
      g.rotate((i * pi) / 12);
      let h = 9 + 17 * abs(sin(i * 31));
      poly(
        [
          [r - 14, -7],
          [r + h, 0],
          [r - 8, 8],
        ],
        "#2c9adbe6",
      );
      poly(
        [
          [r - 14, -7],
          [r + h, 0],
          [r - 6, 1],
        ],
        "#c5faff",
      );
      line(r - 2, 1, r + h, 0, white);
      g.restore();
    }
  } else if (b.n === 1) {
    let ex = left > 0 ? b.x : s.ex,
      ey = left > 0 ? b.y : s.ey;
    let len = hypot(ex - x, ey - y);
    g.save();
    g.translate(x, y);
    g.rotate(atan2(ey - y, ex - x));
    for (let i = 0; i <= 18; i++) {
      let q = i / 18,
        w = 10 + 9 * q,
        off = sin(T * 25 + q * 8) * 5;
      halo(q * len, off, 26, "#ff4106cb");
      dot(q * len, off, w, "#fc4214b0");
      dot(q * len, off, w * 0.66, "#ffbc1b");
      if (i % 2) {
        let side = i % 4 === 1 ? 1 : -1;
        poly(
          [
            [q * len - 10, off],
            [q * len + 6, off],
            [q * len - 21, off + side * (23 + sin(i + T * 20) * 10)],
          ],
          "#ff7519",
        );
      }
    }
    line(0, 0, len, 0, "#ffee99", 6);
    g.restore();
    if (left < 0) {
      halo(ex, ey, 68, "#ff83179a");
      ring(ex, ey, 15 + 43 * (1 - fade), gold, 1.7);
    }
  } else if (b.n === 2) {
    if (left > 0) {
      ring(X, Y, 65, gold, 1.5);
      ring(X, Y, 65 * (1 - k), white);
      txt("!", X, Y + 6, 17, gold);
    } else {
      halo(X, Y, 65, "#ffcb0177");
      arcBolt(x, y, X, Y, 0);
      arcBolt(X + 17, 43, X, Y, 3);
      ring(X, Y, 8 + 58 * (1 - fade), gold, 1.4);
    }
  } else {
    halo(X, Y, 92, "#763bffbb");
    ring(X, Y, 81, "#fbaaffab");
    for (let j = 0; j < 4; j++) {
      let u = X,
        v = Y;
      for (let i = 0; i < 28; i++) {
        let r = i * 2.85,
          t = (j * pi) / 2 + r * 0.046 - T * 10,
          U = X + cos(t) * r,
          V = Y + sin(t) * r;
        line(u, v, U, V, i % 3 ? "#b971ff" : "#fac3ff", (28 - i) * 0.18);
        u = U;
        v = V;
      }
    }
    dot(X, Y, 25 * k, "#0c0327");
    ring(X, Y, 25 * k, white, 2);
  }
  g.restore();
}
