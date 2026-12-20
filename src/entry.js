let titleIndex = 0,
  profile = null,
  hostFull = false,
  trail = [],
  mapSharp,
  canopies;
function fullLabel() {
  return document.fullscreenElement || hostFull ? "Windowed" : "Fullscreen";
}
function full() {
  if (window.chrome?.webview) {
    chrome.webview.postMessage("fullscreen");
    return;
  }
  if (document.fullscreenElement) document.exitFullscreen();
  else
    document.documentElement
      .requestFullscreen()
      .catch(() => note("Use F11 for browser fullscreen"));
}
window.chrome?.webview?.addEventListener(
  "message",
  (e) => (hostFull = e.data === "full"),
);
function prepareTown() {
  // One native-resolution pass strengthens fine mortar and sign edges without changing sprite sampling.
  let make = () => {
    let b = document.createElement("canvas");
    b.width = 1536;
    b.height = 1024;
    return b;
  };
  mapSharp = make();
  let ctx = mapSharp.getContext("2d");
  ctx.drawImage(mapArt, 0, 0);
  let im = ctx.getImageData(0, 0, 1536, 1024),
    out = im.data,
    src = out.slice();
  for (let y = 1; y < 1023; y++)
    for (let x = 1; x < 1535; x++) {
      let k = (y * 1536 + x) * 4;
      for (let j = k; j < k + 3; j++)
        out[j] += cl(
          0.145 *
            (4 * src[j] -
              src[j - 4] -
              src[j + 4] -
              src[j - 6144] -
              src[j + 6144]),
          -15,
          15,
        );
    }
  ctx.putImageData(im, 0, 0);
  canopies = make();
  let mask = canopies.getContext("2d");
  mask.beginPath();
  for (let points of [
    [
      [453, 792],
      [466, 775],
      [484, 768],
      [499, 771],
      [506, 763],
      [516, 774],
      [524, 788],
      [536, 794],
      [541, 813],
      [533, 825],
      [516, 838],
      [492, 836],
      [472, 844],
      [459, 828],
    ],
    [
      [995, 795],
      [1000, 775],
      [1012, 778],
      [1028, 765],
      [1040, 765],
      [1048, 778],
      [1062, 776],
      [1078, 792],
      [1080, 811],
      [1061, 827],
      [1053, 838],
      [1025, 835],
      [1016, 824],
      [1001, 822],
    ],
    [
      [470, 371],
      [481, 375],
      [500, 387],
      [511, 384],
      [535, 373],
      [536, 386],
      [519, 397],
      [514, 411],
      [503, 404],
      [497, 396],
      [470, 386],
    ],
    [
      [988, 372],
      [1016, 381],
      [1024, 388],
      [1038, 382],
      [1066, 374],
      [1066, 386],
      [1045, 395],
      [1033, 409],
      [1024, 398],
      [989, 385],
    ],
  ]) {
    points.forEach(([x, y], i) => (i ? mask.lineTo(x, y) : mask.moveTo(x, y)));
    mask.closePath();
  }
  mask.clip("evenodd");
  mask.drawImage(mapSharp, 0, 0);
}
function townLayer(art) {
  g.imageSmoothingEnabled = true;
  g.drawImage(art, 0, 0);
}
function placePair(atGate) {
  if (
    atGate ||
    !free(S.x, S.y) ||
    (abs(S.y - 815) < 83 && min(abs(S.x - 512), abs(S.x - 1024)) < 50)
  ) {
    S.x = 786;
    S.y = 945;
  }
  let places = [
    [-42, 0],
    [42, 0],
    [0, 42],
    [0, -42],
    [-29, 0],
    [29, 0],
  ];
  let [u, v] = places.find(([x, y]) => free(S.x + x, S.y + y)) || [0, 0];
  friend = { x: S.x + u, y: S.y + v };
  trail = [{ ...friend }, { x: S.x, y: S.y }];
  facing = otherFace = 0;
  leaderMoving = otherMoving = false;
  walk = otherWalk = 0;
}
function followPath() {
  if (dist(friend, S) > 95) {
    placePair(false);
    return;
  }
  trail.push({ x: S.x, y: S.y });
  let left = 41;
  for (let i = trail.length - 1; i > 0; i--) {
    let to = trail[i],
      from = trail[i - 1],
      d = dist(to, from);
    if (d >= left) {
      friend.x = to.x + ((from.x - to.x) * left) / d;
      friend.y = to.y + ((from.y - to.y) * left) / d;
      trail.splice(0, i - 1);
      break;
    }
    left -= d;
  }
}
function walkingSpace(x, y) {
  if (x < 31 || x > 1505 || y < 255 || y > 980) return false;
  if (y < 309 || (y >= 574 && y < 636) || y >= 929) return true;
  let lane = x < 768 ? 1 : 2,
    center = y >= 636 ? (lane === 1 ? 511 : 1023) : lane === 1 ? 504 : 1030;
  return abs(x - center) < (y > 835 ? 13 : 19);
}
