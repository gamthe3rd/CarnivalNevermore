const c = document.querySelector("canvas"),
  g = c.getContext("2d"),
  pi = Math.PI,
  { sin, cos, hypot, atan2, random: R, abs, min, max, round, floor } = Math,
  gold = "#ffda77",
  ice = "#66fff3",
  pink = "#ff6386",
  ink = "#100e26",
  white = "#fff3df",
  muted = "#b7acca",
  vio = "#443060",
  cl = (x, a, b) => max(a, min(b, x)),
  box = (x, y, w, h, f) => {
    g.fillStyle = f;
    g.fillRect(round(x), round(y), round(w), round(h));
  },
  dot = (x, y, r, f) => {
    g.fillStyle = f;
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
  },
  line = (x, y, X, Y, f, w = 1) => {
    g.strokeStyle = f;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(X, Y);
    g.stroke();
  },
  txt = (s, x, y, n = 11, f = white, a = "center", font = "Verdana") => {
    g.font = "bold " + n + "px " + font + ", Arial";
    g.textAlign = a;
    g.fillStyle = "#090619";
    g.fillText(s, round(x), round(y) + 1);
    g.fillStyle = f;
    g.fillText(s, round(x), round(y));
  },
  panel = (x, y, w, h, b = gold) => {
    box(x, y, w, h, ink);
    box(x + 2, y + 2, w - 4, h - 4, b);
    box(x + 3, y + 3, w - 6, h - 6, "#1e1735");
    for (let X of [x, x + w - 5])
      for (let Y of [y, y + h - 5]) box(X, Y, 5, 5, b);
  },
  bar = (x, y, w, v, f) => {
    box(x, y, w, 5, "#0a091a");
    box(x, y, w * cl(v / 100, 0, 1), 4, f);
  },
  dist = (a, b) => hypot(a.x - b.x, a.y - b.y),
  arr = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
g.imageSmoothingEnabled = true;
let mode = "title",
  T = 0,
  D = 1,
  last = 0,
  down = {},
  pad = {},
  pressed = {},
  mouse = { x: 0, y: 0 },
  moved = false,
  menu,
  choice = 0,
  dialog,
  after,
  paused = false,
  game,
  id = 0,
  particles = [],
  toast = "",
  ttl = 0,
  ac,
  beat = 0,
  next = 0,
  mute = false;
const codes = {
    ArrowUp: "w",
    ArrowDown: "s",
    ArrowLeft: "a",
    ArrowRight: "d",
    Enter: "e",
    " ": "e",
    Escape: "esc",
    Shift: "run",
    Tab: "p",
  },
  held = (k) => down[k] || pad[k],
  hit = (k) => pressed[k],
  dx = () => +!!held("d") - !!held("a"),
  dy = () => +!!held("s") - !!held("w");
onkeydown = (e) => {
  let k = codes[e.key] || e.key.toLowerCase();
  if (e.key === "F11") {
    e.preventDefault();
    k = "f";
  }
  if (e.key === "Tab" || k === "e") e.preventDefault();
  if (!e.repeat) pressed[k] = true;
  down[k] = true;
  audio();
};
onkeyup = (e) => (down[codes[e.key] || e.key.toLowerCase()] = false);
onblur = () => {
  down = {};
  pressed = {};
  if (mode === "play" || mode === "world") paused = true;
};
function pointer(e) {
  let r = c.getBoundingClientRect();
  mouse = {
    x: ((e.clientX - r.left) * 640) / r.width,
    y: ((e.clientY - r.top) * 360) / r.height,
  };
  moved = true;
}
c.onpointermove = pointer;
c.onpointerdown = (e) => {
  pointer(e);
  audio();
  pressed.click = down.click = true;
};
onpointerup = () => (down.click = false);
function controller() {
  let p = navigator.getGamepads?.()[0];
  if (!p) {
    pad = {};
    return;
  }
  let z = {};
  [
    "e",
    "esc",
    "q",
    "p",
    "run",
    "x",
    "run",
    "e",
    "m",
    "esc",
    "",
    "",
    "w",
    "s",
    "a",
    "d",
  ].forEach((k, i) => {
    if (p.buttons[i]?.pressed) z[k] = true;
  });
  let [a, b] = p.axes;
  if (a < -0.35) z.a = true;
  if (a > 0.35) z.d = true;
  if (b < -0.35) z.w = true;
  if (b > 0.35) z.s = true;
  for (let k in z)
    if (!pad[k]) {
      pressed[k] = true;
      audio();
    }
  pad = z;
}
function spark(x, y, f = gold, n = 12) {
  for (let i = 0; i < n; i++)
    particles.push({ x, y, v: R() * 6 - 3, w: -R() * 5, f, t: 20 + R() * 16 });
  tone(540, 0.14, "triangle", 0.08, 0, 1100);
}
function note(s) {
  toast = s;
  ttl = T + 2.5;
  tone(680);
}
function select(title, items, fn, back, sub = "", face = -1) {
  mode = "menu";
  choice = 0;
  menu = { title, items, fn, back, sub, face };
}
function say(lines, fn = world) {
  mode = "talk";
  dialog = lines;
  after = fn;
}
function world() {
  mode = "world";
  save();
}
function ui() {
  if (mode === "talk") {
    let [i, s] = dialog[0];
    g.save();
    if (!meeting && !street && (max(S.y, friend.y) - camY) * 0.8 > 228)
      g.translate(0, -227);
    panel(12, 238, 616, 111);
    portrait(i, 20, 246, 94);
    txt(names[i], 126, 261, 13, gold, "left");
    let y = 282,
      l = "";
    for (let w of s.split(" ")) {
      if (g.measureText(l + w).width > 464) {
        txt(l, 126, y, 13, white, "left");
        y += 18;
        l = "";
      }
      l += w + " ";
    }
    txt(l, 126, y, 13, white, "left");
    txt("NEXT   ›", 610, 337, 10, ice, "right");
    g.restore();
    if (hit("click") || hit("e") || hit("esc")) {
      dialog.shift();
      if (meeting && phase === 0) stageTime = T;
      sound("talk", i);
      if (!dialog.length) after();
    }
  } else if (mode === "menu") {
    let { title, items, fn, back, sub, face } = menu,
      n = items.length,
      h = 98 + n * 26,
      y = 180 - h / 2;
    box(0, 0, 640, 360, "#080418a1");
    panel(114, y, 412, h);
    txt(title, 320, y + 27, 18, gold);
    txt(sub, 320, y + 46, sub.length > 64 ? 8.5 : 10, ice);
    if (face >= 0) portrait(face, 12, y + 8, 100);
    if (hit("w") || hit("s")) {
      choice = (choice + n + (hit("s") ? 1 : -1)) % n;
      sound("move");
    }
    let k = floor((mouse.y - y - 56) / 26),
      valid = k >= 0 && k < n && mouse.x > 132 && mouse.x < 508;
    if (moved && valid) choice = k;
    items.forEach((s, i) => {
      let Y = y + 56 + i * 26;
      box(132, Y, 376, 24, i === choice ? "#894058" : "#302346");
      txt(
        (i === choice ? "›  " : "") + s,
        320,
        Y + 16,
        12,
        i === choice ? gold : white,
      );
    });
    txt(
      "↑ ↓   SELECT       E / A   CONFIRM       ESC / B   BACK",
      320,
      y + h - 13,
      9,
      muted,
    );
    if (hit("esc")) back();
    else if (hit("e") || (hit("click") && valid)) {
      sound("enter");
      fn(choice);
    }
  }
}
