// Native-resolution title, layered subtle marquee highlights and keyboard / mouse navigation.
function launch() {
  g.drawImage(titleArt, 0, 0, 640, 360);
  g.save();
  g.globalCompositeOperation = "screen";
  for (let i = 0; i < 13; i++) {
    let t = T * 0.65 + i * 0.385;
    halo(
      83 + sin(i * 7) * 71,
      82 + i * 8,
      14,
      "rgba(255,154,56," + (0.07 + 0.065 * cos(t * 6)) + ")",
    );
    let q = (i * pi) / 6.5;
    halo(
      543 + cos(q) * 53,
      84 + sin(q) * 53,
      6,
      "rgba(255,205,112," + (0.22 + 0.2 * sin(t * 5)) + ")",
    );
  }
  for (let i = 0; i < 24; i++) {
    let x = 15 + ((i * 151) % 610),
      y = 232 - ((T * 7 + i * 137) % 224);
    halo(x, y, 2.3, "rgba(255,220,127," + (0.3 + 0.28 * cos(i + T * 2)) + ")");
  }
  g.restore();
  box(0, 219, 269, 141, grad(0, 219, 0, 328, "#09082300", "#080720f7"));
  let list = profile
      ? ["Play opening", "Continue", fullLabel(), "Quit game"]
      : ["Start story", fullLabel(), "Quit game"],
    n = list.length;
  let y0 = profile ? 235 : 247;
  if (hit("w") || hit("s")) {
    titleIndex = (titleIndex + n + (hit("s") ? 1 : -1)) % n;
    sound("move");
  }
  let j = floor((mouse.y - y0) / 24),
    over = mouse.x >= 22 && mouse.x < 224 && j >= 0 && j < n;
  if (moved && over && j !== titleIndex) {
    titleIndex = j;
    sound("move");
  }
  list.forEach((s, i) => {
    let y = y0 + i * 24,
      active = i === titleIndex;
    if (active) {
      box(
        18,
        y,
        212,
        22,
        grad(18, y, 230, y, "#5d133d00", "#a92952fa", "#60112d00"),
      );
      for (let sign of [-1, 1]) {
        let x = 124 + sign * (88 + 2 * sin(4 * T));
        txt("✦", x, y + 15, 13, gold);
      }
    }
    txt(s, 124, y + 15, 12, active ? gold : white);
  });
  txt(
    profile && titleIndex === 0
      ? "Replay the date and keep progress"
      : "↑ ↓   Select      Enter / A   Confirm",
    124,
    347,
    9,
    muted,
  );
  if (hit("e") || (hit("click") && over)) {
    if (titleIndex === n - 1) {
      quitGame();
      return;
    }
    if (titleIndex === n - 2) {
      full();
      return;
    }
    sound("enter");
    setup(false, titleIndex === 0);
  }
}
function quitGame() {
  if (window.chrome?.webview) {
    chrome.webview.postMessage("quit");
    return;
  }
  mode = "closed";
  if (ac) ac.suspend();
  if (document.fullscreenElement) document.exitFullscreen();
  if (window.opener) window.close();
}
function closed() {
  box(0, 0, 640, 360, ink);
  txt("CARNIVAL NEVERMORE", 320, 152, 23, gold);
  txt("Game closed. You can close this tab.", 320, 185, 12);
  txt("Press Enter to return", 320, 212, 10, ice);
  if (hit("e") || hit("click")) {
    mode = "title";
    titleIndex = 0;
    audio();
  }
}
function stageFloor(x, y, w) {
  ellipse(x, y, w, 5.6, "#08041957");
  ellipse(x, y, w * 0.74, 3.3, "#08041685");
}
function drawStage() {
  let t = T - stageTime,
    devil = meeting && phase > 0 && phase < 4;
  let sh = floor(sets.height / 2);
  g.drawImage(sets, 0, street ? 0 : sh, sets.width, sh, 0, 0, 640, 254);
  box(0, 245, 640, 115, "#0c081e");
  box(
    0,
    0,
    640,
    248,
    grad(0, 0, 0, 248, "#08062384", "#13051c25", "#0a062036"),
  );
  let speaker = mode === "talk" ? dialog[0][0] : -1;
  if (meeting && phase === 0 && dialog[0][1].includes("earring through")) {
    let k = cl(t * 1.15, 0, 1);
    ring(390 - 74 * k, 148 - 59 * sin(k * pi), 3.8, gold, 1.7);
  }
  let X = devil ? 156 : 241,
    Y = devil ? 250 : 399;
  for (let i = 0; i < 2; i++) {
    let x = i ? Y : X,
      y = 218;
    if (speaker === i) halo(x, 162, 76, "#ffbb5733");
    stageFloor(x, y, 34);
    g.save();
    g.translate(x, y);
    if (!devil && i) g.scale(-1, 1);
    let size = (131 * idle.width) / (2 * idle.height);
    for (let f of [-1, 1])
      ellipse((i ? 4 : -2) + f * 14, 0, 10, 2.3, "#100b19cd");
    g.drawImage(
      idle,
      (i * idle.width) / 2,
      0,
      idle.width / 2,
      idle.height,
      -size / 2,
      -129,
      size,
      131,
    );
    g.restore();
  }
  if (devil) {
    let k = phase === 1 ? cl(t * 2.4, 0, 1) : 1;
    stageFloor(431, 218, 55);
    halo(431, 212, 77, "#ff3c415f");
    g.save();
    g.translate(431, 218);
    g.scale(1, 0.135);
    ring(0, 0, 49, "#ff8249ac", 2);
    ring(0, 0, 41, "#ff432492", 1.8);
    g.restore();
    for (let i = 0; i < 40; i++) {
      let h = (i * 13 + T * 42) % 102,
        x = 431 + sin(i * 17 + T * 0.85) * 51;
      halo(x, 217 - h, 4, "#ff59178a");
      box(x, 217 - h, 1, 2, i % 2 ? pink : gold);
    }
    let w = (146 * demon.width) / demon.height;
    g.save();
    g.globalAlpha = k;
    g.drawImage(demon, 431 - w / 2, 218 - 146 - 5 + sin(T * 3) * 1.6, w, 146);
    g.restore();
    if (phase === 3 && t < 0.8) {
      g.save();
      g.translate(375 - t * 109, 112 + t * 53);
      g.rotate(-0.19);
      box(-18, -10, 36, 20, gold);
      box(-16, -8, 32, 16, "#8d2634");
      txt("SIGN", 0, 3, 8, gold);
      g.restore();
    }
  }
  box(201, 9, 238, 19, "#0b0624b0");
  txt(
    street ? "RIVERSIDE   /   9:17 PM" : "NEVERMORE   /   SOUTH GATE",
    320,
    22,
    10,
    gold,
  );
  if (mode === "reply") reply();
}
