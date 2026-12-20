function render() {
  box(0, 0, 640, 360, ink);
  if (mode === "closed") return closed();
  if (mode === "title") return launch();
  if (mode === "garage") return drawGarage();
  if (mode === "cupResult") return cupResult();
  if (mode === "play") {
    game.t += D / 60;
    [golf, pool, bowling, gallery, havoc, vault][id](game);
    particles = particles.filter((p) => {
      p.x += p.v * D;
      p.y += p.w * D;
      p.w += 0.16 * D;
      box(p.x, p.y, 3, 3, p.f);
      return (p.t -= D) > 0;
    });
    if (hit("esc") && mode === "play") paused = true;
  } else if (mode === "map") {
    g.drawImage(mapArt, 80, 10, 480, 320);
    for (let { x, y, i } of sites) {
      if (i === 5 && S.quest !== 2) continue;
      let X = x * 0.3125 + 80,
        Y = y * 0.3125 + 4;
      if (i === 12 || i === 5) Y += 17;
      X = cl(X, 98, 540);
      let w = titles[i].length * 6.7 + 10;
      box(X - w / 2, Y - 11, w, 15, "#0e0824eb");
      txt(titles[i], X, Y, 10, i < 5 ? gold : white);
    }
    dot(80 + S.x * 0.3125, 18 + S.y * 0.3125, 5, ice);
    txt(
      "● You     •     Follow the vertical alleys between stalls     •     M / Esc  Close",
      320,
      350,
      11,
      ice,
    );
    if (hit("m") || hit("esc") || hit("e") || hit("click")) world();
  } else {
    if (mode === "world") {
      updateWorld();
      pressed = {};
      moved = false;
    }
    let skipUI = mode === "reply";
    drawWorld();
    if ((mode === "menu" || mode === "talk") && !skipUI) ui();
  }
}
let pauseChoice = 0,
  confirmReset = false;
function pauseScreen() {
  let opts =
    mode === "play"
      ? ["Resume", "Restart game", "Leave attraction"]
      : [
          "Resume",
          "Arcade Passport",
          "Map",
          mute ? "Sound on" : "Sound off",
          "Save & title",
          "Replay the contract",
          confirmReset ? "Confirm erase & restart" : "New story",
        ];
  opts.push(fullLabel() + "   [F]");
  panel(182, 26, 276, 309);
  txt("INTERMISSION", 320, 58, 18, gold);
  let slot = floor((mouse.y - 66) / 26),
    over = slot >= 0 && slot < opts.length && mouse.x > 182 && mouse.x < 458;
  if (moved && over) pauseChoice = slot;
  if (hit("s") || hit("w"))
    pauseChoice =
      (pauseChoice + opts.length + (hit("s") ? 1 : -1)) % opts.length;
  opts.forEach((s, i) =>
    txt(s, 320, 83 + i * 26, 13, pauseChoice === i ? ice : white),
  );
  txt("↑ ↓    E to choose    Esc to resume", 320, 316, 10, muted);
  if (hit("esc") || hit("e") || (hit("click") && over)) {
    let k = hit("esc") ? 0 : pauseChoice;
    if (k === opts.length - 1) {
      full();
      return;
    }
    paused = false;
    pauseChoice = 0;
    if (mode === "play") {
      if (k === 1) start();
      if (k === 2) world();
    } else if (k === 1) passport();
    else if (k === 2) mode = "map";
    else if (k === 3) mute = !mute;
    else if (k === 4) {
      save();
      titleIndex = 0;
      profile = loadGame();
      mode = "title";
    } else if (k === 5) encounter(true);
    else if (k === 6) {
      if (confirmReset) setup(true);
      else {
        confirmReset = paused = true;
        return;
      }
    }
    confirmReset = false;
  }
}
let rinkElapsed = 0;
function frame(t) {
  rinkElapsed = cl((t - last) / 1000, 0, 0.25);
  resizeGame();
  D = cl((t - last) * 0.06, 0.05, 3);
  last = t;
  controller();
  if (hit("f")) full();
  if (hit("n")) mute = !mute;
  c.style.cursor = mode === "play" && id === 3 && !paused ? "none" : "default";
  updateAudio();
  if (paused) pauseScreen();
  else {
    T += D / 60;
    render();
    if (mode === "world" && floor(T / 8) !== floor((T - D / 60) / 8)) save();
  }
  if (T < ttl || !saveOK) {
    box(111, 33, 418, 23, ink);
    txt(
      saveOK ? toast : "Storage unavailable • progress will not persist",
      320,
      49,
      12,
      gold,
    );
  }
  pressed = {};
  moved = false;
  requestAnimationFrame(frame);
}
let [titleArt, mapArt, cast, scenes, demon, lane, arena, rides, idle, sets] =
  assets;
Promise.all(assets.map((a) => a.decode())).then(() => {
  let tmp = document.createElement("canvas");
  tmp.width = 1536;
  tmp.height = 1024;
  let ctx = tmp.getContext("2d");
  ctx.drawImage(cast, 0, 0, 1536, 1024);
  let im = ctx.getImageData(0, 0, 1536, 1024),
    p = im.data;
  for (let i = 0; i < p.length; i += 4)
    if (p[i + 1] > 120 && p[i + 1] > max(p[i], p[i + 2]) * 1.48) p[i + 3] = 0;
  ctx.putImageData(im, 0, 0);
  cast = tmp;
  prepareTown();
  profile = loadGame();
  if (window.chrome?.webview) audio();
  requestAnimationFrame(frame);
});
onpagehide = () => {
  if (S && !street && !meeting) save();
};
