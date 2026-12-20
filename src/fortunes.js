const pact = (a, i) => a.perk === i || a.echoes.includes(i);
let tiles = [];
function token(i, x, y, s) {
  if (!tiles.length) cutTokens();
  let [img, w, h] = tiles[i],
    k = s / max(w, h);
  g.drawImage(img, x - (w * k) / 2, y - (h * k) / 2, w * k, h * k);
}
function fortuneBurst(p, t, launch) {
  let f = boons[p][2],
    r = 8 + t * (launch ? 53 : 79);
  g.save();
  if (launch) {
    halo(0, 0, r * 1.8, f);
    ring(0, 0, r, f, 1.5);
  }
  if (launch || p > 4) {
    for (let j = 0; j < 10; j++) {
      g.rotate(pi / 5);
      if (p === 5) ring(0, r, 3, f, 1.5);
      else if (p === 6) line(-5, r, 5, r + 2, pink, 2);
      else if (p === 7) dot(0, r * (1 + 0.25 * sin(j * 7)), 3, f);
      else if (p === 8) {
        line(0, r, 3, r - 5, f, 1.6);
        line(3, r - 5, 0, r - 8, gold);
      } else if (p === 9) diamond(0, r - t * 18, 4, f);
      else if (p === 10) diamond(0, r + 4 * sin(t * 19 + j), 6, pink);
      else if (p === 11) line(0, r, 0, r * 0.46, ice, 1.7);
      else if (p === 12) {
        g.rotate(t * 0.8);
        line(0, r, -8, r * 0.6, f, 2);
      } else diamond(0, r, 2.7, f);
    }
  }
  g.restore();
  token(p, 0, -13 - 44 * t, launch ? 17 : 23);
}
function reelBank(a, x, y, w) {
  let h = w * 0.91;
  box(x - 4, y - 4, 3 * w + 8, h + 8, "#591429");
  box(
    x - 2,
    y - 2,
    3 * w + 4,
    h + 4,
    grad(x, y, x, y + h, "#fff6aa", "#9c481d", "#ffdc7a"),
  );
  for (let j = 0; j < 3; j++) {
    let X = x + w * j;
    box(
      X + 1,
      y,
      w - 2,
      h,
      grad(X, y, X, y + h, "#100924", "#441542", "#1e0b28", "#0b0516"),
    );
    g.save();
    g.beginPath();
    g.rect(X + 1, y, w - 2, h);
    g.clip();
    if (a.phase === "spin" && j >= a.reels) {
      let q = a.age * (16 - j * 1.5) + j * 4;
      for (let k = -1; k < 2; k++)
        token(
          (26 + floor(q) - k) % 13,
          X + w / 2,
          y + h * (0.5 + (q % 1) + k),
          h * 0.85,
        );
    } else token(a.perk, X + w / 2, y + h / 2, h * 0.87);
    box(
      X + 1,
      y,
      w - 2,
      h,
      grad(X, y, X, y + h, "#0a001993", "#ffffff12", "#ffffff00", "#0a00197f"),
    );
    g.restore();
  }
}
function fortunePanel(a) {
  let [name, desc, f] = boons[a.perk],
    rolling = a.phase === "spin",
    label = a.perk < 5 ? "BLESSING" : a.perk < 10 ? "CURSE" : "PACT",
    color = a.perk < 5 ? ice : a.perk < 10 ? pink : gold;
  box(3, 322, 262, 38, "#13051dfb");
  line(4, 322, 265, 322, gold);
  reelBank(a, 10, 328, 28);
  txt(rolling && a.reels < 3 ? "SPINNING" : name, 103, 338, 10, f, "left");
  txt(rolling && a.reels < 3 ? "" : label, 257, 338, 8.5, color, "right");
  txt(
    rolling && a.reels < 3 ? "The house decides" : desc,
    103,
    352,
    9,
    white,
    "left",
  );
  if (a.phase !== "place" && a.echoes.length) {
    box(233, 3, 174, 20, "#180819ef");
    txt("PACT", 241, 16, 9, gold, "left");
    a.echoes.forEach((i, j) => token(i, 291 + 36 * j, 13, 17));
    if (a.echoes.length === 1) txt(boons[a.echoes[0]][1], 352, 16, 8.5, white);
  }
  if (!rolling) return;
  let lit = a.reels === 3;
  g.save();
  g.translate(320, 178);
  let k = 0.92 + 0.08 * min(1, a.age * 8);
  g.scale(k, k);
  for (let side of [-1, 1]) {
    g.save();
    g.scale(side, 1);
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.moveTo(90, -39 + i * 18);
      g.lineTo(161 - i * 11, -63 + i * 22);
      g.quadraticCurveTo(153 - i * 12, -36 + i * 22, 105, -9 + i * 18);
      g.fillStyle = grad(95, 0, 155, 0, "#170619", "#ae1030", "#380e25");
      g.fill();
      g.strokeStyle = "#ffb34c";
      g.lineWidth = 1.3;
      g.stroke();
    }
    g.restore();
  }
  g.save();
  g.beginPath();
  g.moveTo(-116, -66);
  g.lineTo(-110, -88);
  g.lineTo(-65, -96);
  g.lineTo(-34, -104);
  g.lineTo(34, -104);
  g.lineTo(65, -96);
  g.lineTo(110, -88);
  g.lineTo(116, -66);
  g.closePath();
  g.clip();
  g.drawImage(assets[10], 494, 0, 685, 114, -116, -104, 232, 39);
  g.restore();
  box(-119, -69, 238, 138, "#23091d");
  box(
    -116,
    -66,
    232,
    132,
    grad(0, -66, 0, 66, "#ffe483", "#863418", "#ffca53", "#75241c"),
  );
  box(
    -113,
    -63,
    226,
    126,
    grad(0, -62, 0, 62, "#831342", "#230828", "#160521", "#5e1331"),
  );
  for (let i = -5; i <= 5; i++)
    for (let j of [-1, 1]) {
      let x = 109 * j,
        y = i * 11;
      dot(x, y, 2.4, (i + floor(T * 10)) % 3 ? gold : white);
    }
  token(10, -86, -48, 25);
  token(10, 86, -48, 25);
  txt(
    a.bot
      ? pitRivals[a.tier].toUpperCase() + "   /   STRIPES"
      : a.duel
        ? "YOU   /   SOLIDS"
        : "SOLO",
    0,
    -45,
    11,
    gold,
  );
  reelBank(a, -90, -35, 60);
  txt(
    lit ? label + "   /   " + name : "DEVIL’S DRAW",
    0,
    40,
    12,
    lit ? color : gold,
  );
  txt(lit ? desc : a.status || "Three reels, one fate", 0, 55, 10, white);
  g.restore();
}
