// Metres, seconds, kilograms. Positive Z points down the lane.
const V3 = (x, y, z) => new CANNON.Vec3(x, y, z);
const pinProfile = [
  [-0.15, 0.025],
  [-0.127, 0.04],
  [-0.092, 0.055],
  [-0.055, 0.061],
  [-0.021, 0.059],
  [0.035, 0.041],
  [0.067, 0.029],
  [0.082, 0.026],
  [0.096, 0.024],
  [0.105, 0.024],
  [0.12, 0.024],
  [0.146, 0.026],
  [0.169, 0.032],
  [0.19, 0.032],
  [0.21, 0.026],
  [0.224, 0.016],
  [0.23, 0.003],
];
function pinPhysics(a) {
  const C = CANNON,
    w = (a.sim = new C.World({ gravity: V3(0, -9.81, 0), allowSleep: true }));
  w.solver.iterations = 14;
  w.defaultContactMaterial.friction = 0.24;
  w.defaultContactMaterial.restitution = 0.31;
  let wood = new C.Material(),
    resin = new C.Material(),
    floorMat = new C.Material();
  w.addContactMaterial(
    new C.ContactMaterial(wood, wood, { friction: 0.22, restitution: 0.47 }),
  );
  w.addContactMaterial(
    new C.ContactMaterial(resin, wood, { friction: 0.15, restitution: 0.64 }),
  );
  w.addContactMaterial(
    new C.ContactMaterial(floorMat, wood, {
      friction: 0.29,
      restitution: 0.08,
    }),
  );
  w.addContactMaterial(
    new C.ContactMaterial(floorMat, resin, {
      friction: 0.09,
      restitution: 0.03,
    }),
  );
  w.addBody(
    new C.Body({
      mass: 0,
      material: floorMat,
      shape: new C.Box(V3(0.545, 0.1, 2)),
      position: V3(0, -0.1, -0.88),
    }),
  );
  let lastSound = -1;
  for (let p of a.pins) {
    let b = (p.body = new C.Body({
      material: wood,
      mass: 1.58,
      position: V3(p.x, 0.15, p.z),
      linearDamping: 0.08,
      angularDamping: 0.12,
    }));
    b.addShape(new C.Cylinder(0.038, 0.027, 0.036, 10), V3(0, -0.132, 0));
    for (let [y, r] of [
      [-0.088, 0.053],
      [-0.043, 0.06],
      [0.011, 0.05],
      [0.068, 0.029],
      [0.124, 0.024],
      [0.183, 0.034],
    ])
      b.addShape(new C.Sphere(r), V3(0, y, 0));
    b.inertia.set(0.015, 0.0022, 0.015);
    b.invInertia.set(1 / 0.015, 1 / 0.0022, 1 / 0.015);
    b.updateInertiaWorld(true);
    b.addEventListener("collide", (e) => {
      let speed = abs(e.contact.getImpactVelocityAlongNormal());
      if (speed > 0.45 && w.time - lastSound > 0.009) {
        lastSound = w.time;
        sound("pin");
        tone(
          290 + R() * 350,
          0.115,
          "triangle",
          min(0.15, speed * 0.045),
          0,
          109,
        );
        tone(1200 + R() * 600, 0.04, "sine", 0.035);
      }
    });
    w.addBody(b);
  }
  let b = (a.rock = new C.Body({
    mass: a.heavy ? 7.25 : 5.9,
    shape: new C.Sphere(0.108),
    position: V3(a.bx, 0.108, -0.5),
    material: resin,
    linearDamping: 0.012,
  }));
  b.velocity.set(a.vx, 0, a.speed);
  b.angularVelocity.set(a.speed / 0.108, a.hook * 14, -a.vx / 0.108);
  w.addBody(b);
}
function total(rolls) {
  let j = 0,
    s = 0;
  for (let i = 0; i < 10 && j < rolls.length; i++) {
    let x = rolls[j],
      y = rolls[j + 1] || 0;
    s += x + y + (x + y >= 10 ? rolls[j + 2] || 0 : 0);
    j += x === 10 ? 1 : 2;
  }
  return s;
}
function bowl(a) {
  a.rolls = [];
  a.frames = [[]];
  a.hook = 0;
  a.heavy = false;
  a.lateral = 0;
  a.bearing = 0;
  a.oil = 1;
  resetPins(a);
}
function resetPins(a) {
  a.pins = [];
  for (let i = 0; i < 4; i++)
    for (let j = 0; j <= i; j++)
      a.pins.push({ x: (j - i / 2) * 0.305, z: i * 0.264 });
  resetRoll(a);
}
function resetRoll(a) {
  a.sim = null;
  a.rock = null;
  a.state = "ready";
  a.power = 0;
  a.track = 0;
  a.gutter = false;
  a.pause = 0;
  a.bx = a.lateral;
  a.result = "";
  a.spin = 0;
  a.zoom = 1;
}
function fallen(p) {
  if (!p.body) return false;
  let b = p.body;
  return (
    b.position.y < 0.099 ||
    abs(b.position.x) > 0.543 ||
    b.position.z > 1.11 ||
    b.quaternion.vmult(V3(0, 1, 0)).y < 0.7
  );
}
function countPins(a) {
  let f = a.frames.at(-1),
    n = a.frames.length,
    up = a.pins.filter((p) => !fallen(p)),
    k = a.pins.length - up.length;
  f.push(k);
  a.rolls.push(k);
  a.result =
    k === 10
      ? "STRIKE"
      : !up.length
        ? "SPARE"
        : a.gutter
          ? "GUTTER"
          : k + "  DOWN";
  a.pinsLeft = up.map((p) => ({
    x: p.body ? p.body.position.x : p.x,
    z: p.body ? p.body.position.z : p.z,
  }));
  a.state = "settle";
  a.pause = 0;
  if (!up.length)
    [392, 494, 587, 784].forEach((v, i) =>
      tone(v, 0.42, "triangle", 0.08, i * 0.09),
    );
}
function advanceFrame(a) {
  let f = a.frames.at(-1),
    n = a.frames.length;
  if (n === 10 && (f.length === 3 || (f.length === 2 && f[0] + f[1] < 10))) {
    let s = total(a.rolls);
    return end(s, [75, 130, 185, 240], s + " points");
  }
  if (n < 10 && (!a.pinsLeft.length || f.length === 2)) {
    a.frames.push([]);
    a.oil = [1, 0.88, 1.12, 0.93, 1.06][n % 5];
    resetPins(a);
  } else if (!a.pinsLeft.length) resetPins(a);
  else {
    a.pins = a.pinsLeft;
    resetRoll(a);
  }
}
function lanePath(a, k) {
  return (
    a.lateral +
    a.slope * k +
    a.hook *
      a.oil *
      0.47 *
      Math.pow(max(0, (k - 0.43) / 0.57), 2) *
      (7.6 / a.speed) ** 2
  );
}
function laneStep(a, dt) {
  if (a.state === "settle") {
    a.pause += dt;
    if (a.pause > 0.94) advanceFrame(a);
    return;
  }
  if (a.state === "ready") {
    if (held("run")) a.bearing = cl(a.bearing + dx() * dt * 0.38, -0.92, 0.92);
    else a.lateral = cl(a.lateral + dx() * dt * 0.39, -0.424, 0.424);
    a.bx = a.lateral;
    a.hook = cl(a.hook - dy() * dt * 0.93, -1, 1);
    if (hit("q")) a.heavy = !a.heavy;
    if (hit("e") || hit("click")) {
      a.state = "swing";
      a.wind = 0;
    }
  } else if (a.state === "swing") {
    a.wind += dt;
    a.power = 100 * sin((min(1, a.wind / 1.18) * pi) / 2);
    if (!(held("e") || held("click")) || a.wind > 1.35) {
      a.speed = (a.heavy ? 4.7 : 5.15) + a.power * 0.044;
      a.slope = a.bearing + cl((a.wind - 0.71) * 0.48, -0.39, 0.39);
      a.state = "rolling";
      sound("bowling", 18 / a.speed);
      tone(135, 0.23, "sine", 0.14, 0, 47);
      tone(62, 18 / a.speed, "triangle", 0.055, 0, 108);
    }
  } else if (a.state === "rolling") {
    a.track = min(17.79, a.track + a.speed * dt);
    a.spin = a.track / 0.108;
    let k = a.track / 18.29;
    if (!a.gutter) {
      a.bx = lanePath(a, k);
      if (abs(a.bx) > 0.547) {
        a.gutter = true;
        a.bx = Math.sign(a.bx) * 0.64;
        tone(122, 0.33, "triangle", 0.12, 0, 53);
      }
    }
    a.zoom = 1 + 1.24 * Math.pow(k, 3);
    if (a.track >= 17.79) {
      if (a.gutter) return countPins(a);
      a.vx = ((lanePath(a, k + 0.001) - a.bx) * 1000 * a.speed) / 18.29;
      pinPhysics(a);
      a.state = "impact";
      a.acc = 0;
    }
  } else if (a.state === "impact") {
    a.acc += dt * (a.sim.time < 0.36 ? 0.59 : 1);
    while (a.acc >= 1 / 240) {
      a.sim.step(1 / 240);
      a.acc -= 1 / 240;
    }
    a.zoom = min(2.5, a.zoom + dt * 1.7);
    a.spin += (a.speed * dt) / 0.108;
    if (a.sim.time > 1.8) countPins(a);
  }
}
function drawPin(p) {
  let b = p.body,
    v = b ? b.position : V3(p.x, 0.15, p.z);
  if (v.y < -0.2 || v.z > 1.36 || abs(v.x) > 0.82) return;
  let axis = b ? b.quaternion.vmult(V3(0, 1, 0)) : V3(0, 1, 0);
  let x = 320 + v.x * 71,
    y = 135 - v.z * 9 - v.y * 72;
  ellipse(x, 135 - v.z * 9, 5 + abs(axis.x) * 7, 1.7, "#22082088");
  g.save();
  g.translate(x, y);
  g.rotate(atan2(axis.x, axis.y + 0.15 * axis.z));
  let len = hypot(axis.x, axis.y + 0.15 * axis.z);
  let color = grad(
    -4,
    0,
    4,
    0,
    "#765491",
    "#e9c7f5",
    "#fffdf4",
    "#fafaff",
    "#8392db",
  );
  for (let j = 0; j < pinProfile.length - 1; j++) {
    let [h, r] = pinProfile[j],
      [H, q] = pinProfile[j + 1],
      y0 = -h * len * 72,
      y1 = -H * len * 72;
    g.beginPath();
    g.moveTo(-r * 72, y0 + 0.16);
    g.lineTo(r * 72, y0 + 0.16);
    g.lineTo(q * 72, y1);
    g.lineTo(-q * 72, y1);
    g.closePath();
    g.fillStyle = j === 7 || j === 9 ? "#dc104b" : color;
    g.fill();
    if (len < 0.8) ellipse(0, y0, r * 72, r * 72 * (1 - len), g.fillStyle);
  }
  g.restore();
}
function rollingBall(x, y, r, a) {
  ellipse(x, y + r * 0.88, r * 1.14, r * 0.25, "#160e29b0");
  g.save();
  g.translate(x, y);
  g.scale(r, r);
  g.beginPath();
  g.arc(0, 0, 1, 0, 7);
  g.clip();
  let base = a.heavy
    ? ["#ff90bc", "#da195d", "#450c58"]
    : ["#8ffbff", "#2062da", "#190f59"];
  g.fillStyle = grad(-0.7, -0.8, 0.45, 0.8, ...base);
  g.fillRect(-1, -1, 2, 2);
  for (let i = 0; i < 11; i++) {
    g.beginPath();
    for (let j = -40; j <= 40; j++) {
      let u = j / 40,
        v =
          Math.sqrt(1 - u * u) *
          sin(a.spin + i * 0.6 + u * 1.8 + sin(u * 4 + i * 0.36) * 0.42);
      g.lineTo(u, v);
    }
    g.lineWidth = i % 2 ? 0.035 : 0.071;
    g.strokeStyle = i % 2 ? "#f3e9ff40" : "#13076a44";
    g.stroke();
  }
  for (let [u, f] of [
    [-0.23, 0],
    [0.1, 0.01],
    [0, 0.43],
  ])
    if (cos(a.spin + f) > 0)
      ellipse(u, sin(a.spin + f), 0.115, 0.115 * cos(a.spin + f), "#0a0827");
  let shade = g.createRadialGradient(-0.18, -0.24, 0.3, 0, 0, 1);
  shade.addColorStop(0, "#26074400");
  shade.addColorStop(0.88, "#040423aa");
  shade.addColorStop(1, "#dfbafa99");
  g.fillStyle = shade;
  g.fillRect(-1, -1, 2, 2);
  ellipse(-0.33, -0.52, 0.27, 0.09, "#ffffffaa");
  ellipse(0.54, -0.4, 0.06, 0.24, "#fee4ff77");
  g.restore();
}
function bowling(a) {
  laneStep(a, D / 60);
  if (mode !== "play") return;
  g.save();
  g.translate(320, 127);
  g.scale(a.zoom, a.zoom);
  g.translate(-320, -127);
  g.drawImage(lane, 0, 0, 640, 360);
  let ready = ["ready", "swing"].includes(a.state);
  if (ready) {
    for (let j = 0; j < 17; j++) {
      let q = j / 17,
        z = 1 / (1 + 3.84 * q),
        s = 342 * z;
      dot(
        320 + (a.lateral + a.bearing * q) * s,
        90 + 235 * z,
        1.7 * z + 0.45,
        "#fff1bbdd",
      );
    }
  }
  let b = a.rock?.position;
  function showBall() {
    if (b) {
      if (b.z < 1.1 && b.y > 0)
        rollingBall(320 + b.x * 71, 135 - b.z * 9 - b.y * 72, 7.7, a);
    } else {
      let z = 1 / (1 + (3.84 * a.track) / 18.29);
      rollingBall(
        320 + a.bx * 342 * z,
        90 + 235 * z - 37 * z + (a.gutter ? 22 * z : 0),
        37 * z,
        a,
      );
    }
  }
  if (b && b.z > 0) showBall();
  for (let p of a.pins
    .slice()
    .sort((l, r) => (r.body?.position.z ?? r.z) - (l.body?.position.z ?? l.z)))
    drawPin(p);
  if (!b || b.z <= 0) showBall();
  g.restore();
  box(0, 0, 640, 32, "#09081cf2");
  for (let i = 0; i < 10; i++) {
    let r = a.frames[i],
      x = 7 + i * 47;
    box(x, 4, 45, 24, r === a.frames.at(-1) ? "#843054" : "#231935");
    txt(i + 1, x + 8, 19, 8, muted);
    if (r)
      txt(
        r
          .map((v, j) =>
            j &&
            r[j - 1] !== 10 &&
            (j === 1 || r[0] === 10) &&
            r[j - 1] + v === 10
              ? "/"
              : v === 10
                ? "X"
                : v || "–",
          )
          .join(" "),
        x + 28,
        20,
        8,
        gold,
      );
  }
  txt("HELLSTRIKE", 485, 20, 10, pink, "left");
  txt(total(a.rolls), 626, 22, 16, white, "right");
  if (ready) {
    box(14, 143, 124, 76, "#09081ce8");
    for (let j = 0; j < 4; j++)
      for (let i = 0; i <= j; i++)
        ring(76 + (i - j / 2) * 19, 202 - j * 14, 4, "#726387", 0.7);
    for (let p of a.pins)
      dot(76 + (p.x * 19) / 0.305, 202 - (p.z * 14) / 0.264, 4.5, white);
    box(14, 219, 124, 98, "#09081ce8");
    txt("FRAME  " + a.frames.length, 26, 238, 12, gold, "left");
    txt(
      (a.heavy ? "16" : "13") + " LB    /    Oil " + round(100 * a.oil) + "%",
      26,
      256,
      10,
      white,
      "left",
    );
    txt("Hook   " + round(a.hook * 100) + "%", 26, 275, 11, ice, "left");
    txt("Line   " + round(a.bearing * 100) + " cm", 26, 295, 11, white, "left");
    box(489, 251, 137, 66, "#09081cee");
    txt(
      a.state === "swing" ? "RELEASE ON GOLD" : "HOLD TO ROLL",
      557,
      269,
      10,
      gold,
    );
    bar(501, 285, 112, a.power, ice);
    box(588, 281, 8, 13, gold);
    txt("Speed  " + round(a.power) + "%", 557, 307, 10);
  } else if (a.result) txt(a.result, 320, 228, 31, gold);
  else
    txt(
      a.gutter ? "GUTTER" : (a.speed * 2.237).toFixed(1) + " MPH",
      320,
      312,
      14,
      gold,
    );
  box(0, 333, 640, 27, ink);
  txt(
    "← →  Stance     Shift + ← →  Aim     ↑ ↓  Hook     Q  Weight     Hold & release E / A",
    320,
    351,
    11,
  );
}
