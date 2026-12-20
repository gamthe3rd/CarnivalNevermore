const names = ["KAGE", "MIO", "MALVERIK NEVERMORE", "LILA  /  GUEST SERVICES"],
  titles = [
    "Midnight Mini Golf",
    "Pocket Demons",
    "Hellstrike Bowling",
    "Midway Marksman",
    "Bumper Hockey",
    "Echo Vault",
    "Clockwork Lift",
    "Midnight Deli",
    "Black Bat Hotel",
    "Admission",
    "Lila’s Outfitters",
    "Wish Well",
    "Lost & Found",
  ],
  medals = ["—", "Bronze", "Silver", "Gold", "Obsidian"],
  pts = () => S.best.slice(0, 5).reduce((n, b) => n + min(b, 3), 0),
  key = "nevermore.midway.1";
let S,
  friend,
  street = false,
  walk = 0,
  facing = 0,
  camX = 0,
  camY = 0,
  saveOK = true;
const sites = [
    [260, 270],
    [1300, 270],
    [254, 586],
    [1300, 586],
    [1290, 936],
    [1490, 950],
    [768, 270],
    [768, 586],
    [250, 936],
    [768, 940],
    [1030, 760],
    [500, 430],
    [54, 284],
  ].map(([x, y], i) => ({ x, y, i })),
  stars = [
    [85, 608],
    [100, 959],
    [1480, 278],
    [510, 813],
    [1033, 403],
  ];
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(S));
  } catch {
    saveOK = false;
  }
}
function loadGame() {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}
function setup(fresh, showIntro = false) {
  S = fresh ? null : loadGame();
  let start = !S;
  S ??= {
    x: 768,
    y: 989,
    who: 0,
    coins: 0,
    bond: 1,
    heroes: arr(2, () => ({
      food: 95,
      water: 94,
      energy: 100,
      hp: 100,
      shoes: 0,
      coat: 0,
    })),
    best: Array(6).fill(0),
    records: {},
    found: [],
    plays: 0,
    quest: 0,
    clear: false,
    dates: 0,
  };
  placePair(start || showIntro);
  street = start;
  paused = false;
  meeting = false;
  phase = 0;
  ttl = 0;
  if (!start && showIntro) return opening();
  if (!start) {
    if (S.pending) return encounter();
    return world();
  }
  opening();
}
function portrait(i, x, y, s) {
  g.drawImage(cast, i * 384 + 24, 2, 336, 336, x, y, s, s);
}
function scene(i) {
  let w = scenes.width / 2,
    h = scenes.height / 2;
  g.drawImage(scenes, (i % 2) * w, floor(i / 2) * h, w, h, 0, 0, 640, 360);
}
function near() {
  return sites.find((a) => dist(S, a) < 68 && (a.i !== 5 || S.quest === 2));
}
function free(x, y) {
  return walkingSpace(x, y);
}
function updateWorld() {
  let prev = { x: S.x, y: S.y },
    prior = { ...friend };
  leaderMoving = otherMoving = false;
  let h = S.heroes[S.who];
  if (S.clear) h.energy = 100;
  let u = dx(),
    v = dy(),
    run = held("run") && (u || v) && h.energy > 1,
    speed = ((run ? 3.9 : 2.1) * D * (1 + h.shoes * 0.1)) / (hypot(u, v) || 1);
  for (let [i, a] of S.heroes.entries()) {
    if (S.clear) continue;
    a.water = max(0, a.water - (D * (i === S.who ? 1.1 : 1)) / 2700);
    a.food = max(0, a.food - D / 3600);
    a.energy = cl(a.energy + D * (run && a === h ? -0.23 : 0.13), 0, 100);
    if (!a.water || !a.food) a.hp -= D / 50;
    if (a.hp <= 0) {
      a.hp = 55;
      a.water = a.food = 35;
      S.coins = max(0, S.coins - 2);
      S.x = 250;
      S.y = 956;
      placePair(false);
      return say([
        [
          3,
          "You fainted. We took up a collection. Management collected it. Here’s some soup.",
        ],
      ]);
    }
  }
  if (u || v) {
    if (free(S.x + u * speed, S.y)) S.x += u * speed;
    if (free(S.x, S.y + v * speed)) S.y += v * speed;
    let step = dist(S, prev);
    if (step > 0.001) {
      facing = u || (v < 0 ? 3 : 0);
      walk += step;
      leaderMoving = true;
    }
    if (step > 0.001) followPath();
  }
  if (dist(prior, friend) > 0.01) {
    otherMoving = true;
    otherWalk += dist(prior, friend);
    let x = friend.x - prior.x,
      y = friend.y - prior.y;
    otherFace = abs(x) > abs(y) ? Math.sign(x) : y < 0 ? 3 : 0;
  }
  stars.forEach(([x, y], i) => {
    if (!S.found.includes(i) && hypot(S.x - x, S.y - y) < 27) {
      sound("coin");
      S.found.push(i);
      S.coins++;
      note("Lost star  " + S.found.length + " / 5     +1 token");
      save();
    }
  });
  if (hit("q")) {
    S.who = 1 - S.who;
    note(names[S.who] + " takes the lead");
  }
  if (hit("m")) mode = "map";
  else if (hit("p")) passport();
  else if (hit("esc")) paused = true;
  else if (hit("e")) {
    let a = near();
    if (a) visit(a.i);
    else note("Approach a sign to interact   •   M for map");
  }
}
function drawWorld() {
  if (street || meeting) return drawStage();
  camX = cl(S.x - 400, 0, 736);
  camY = cl(S.y - 253, 0, 574);
  g.save();
  g.scale(0.8, 0.8);
  g.translate(-camX, -camY);
  g.imageSmoothingEnabled = false;
  townLayer(mapSharp);
  g.imageSmoothingEnabled = true;
  for (let i = 0; i < 120; i++) {
    let x = (i * 673 + T * 9) % 1536,
      y = (i * 391 + T * 16) % 1024;
    box(x + sin(T + i) * 7, y, 3, 2, i % 2 ? "#ffafdc99" : "#ffda7799");
  }
  stars.forEach(([x, y], i) => {
    if (!S.found.includes(i)) txt("★", x, y + sin(T * 4) * 4, 21, gold);
  });
  let a = near();
  for (let o of sites) {
    let { x, y, i } = o;
    if (i === 5 && S.quest !== 2) continue;
    let active = a === o,
      s = (active ? "[E]  " : "") + titles[i],
      w = s.length * 8 + 21,
      Y = y - (i > 9 ? 58 : 81);
    if (
      (!active && x > camX + 586 && Y < camY + 137) ||
      Y > camY + 387 ||
      x < camX - 3 ||
      x > camX + 803
    )
      continue;
    x = cl(x, camX + w / 2 + 2, camX + 798 - w / 2);
    box(x - w / 2, Y, w, 19, "#0f0824ee");
    box(x - w / 2, Y + 18, w, 1, active ? ice : gold);
    txt(s, x, Y + 14, 12, active ? ice : white);
    txt("▼", x, Y + 31 + sin(T * 4) * 2, 11, active ? ice : gold);
    x = o.x;
    if (i >= 10 || i === 5) {
      dot(x, y - 18, 14, ink);
      txt(
        i === 10 ? "♛" : i === 11 ? "♥" : i === 12 ? "?" : "♫",
        x,
        y - 12,
        18,
        ice,
      );
    }
  }
  let moving = mode === "world" && !paused;
  let drawA = () => person(S, S.who, facing, moving && leaderMoving, 1.12),
    drawB = () =>
      person(
        friend,
        1 - S.who,
        otherFace,
        moving && otherMoving,
        1.12,
        otherWalk,
      );
  if (S.y < friend.y) {
    drawA();
    drawB();
  } else {
    drawB();
    drawA();
  }
  g.imageSmoothingEnabled = false;
  g.globalAlpha = 0.64;
  townLayer(canopies);
  g.restore();
  box(0, 0, 640, 32, "#100d26ed");
  txt("01   TWILIGHT MIDWAY", 10, 20, 12, gold, "left");
  txt(names[S.who], 202, 20, 10);
  bar(226, 14, 60, S.heroes[S.who].energy, ice);
  txt(
    "★ " + pts() + " / 7     ● " + S.coins + "    ♥ " + S.bond,
    397,
    21,
    12,
    gold,
  );
  box(519, 36, 117, 74, "#0e0a22bd");
  for (let o of sites)
    if (o.i !== 5 || S.quest === 2)
      dot(523 + o.x / 15, 38 + o.y / 15, 3, o.i < 5 ? gold : ice);
  dot(523 + S.x / 15, 38 + S.y / 15, 4, white);
  if (mode === "world") {
    box(0, 335, 640, 25, "#100d26ef");
    txt(
      S.heroes.some((h) => min(h.food, h.water) < 30)
        ? "Low supplies! Visit the deli."
        : a
          ? "E  /  A    " + titles[a.i]
          : S.clear
            ? "Midway cleared  •  Keep playing"
            : !S.plays
              ? "Play your first attraction"
              : pts() >= 7 && S.best.slice(0, 5).every(Boolean)
                ? "Return to the Clockwork Lift"
                : "Earn a medal in all five games",
      12,
      352,
      11,
      gold,
      "left",
    );
    txt(
      "Q  Switch     M  Map     Tab  Passport     Esc  Menu",
      628,
      352,
      10,
      white,
      "right",
    );
  }
}
function passport() {
  let h = S.heroes[S.who];
  select(
    "Arcade Passport   •   " + pts() + " / 15",
    titles
      .slice(0, 6)
      .map((s, i) => s + "    ·    " + medals[S.best[i]])
      .concat(["Quest log", "Switch to " + names[1 - S.who], "Back to midway"]),
    (i) => {
      if (i === 6)
        return select(
          "Midway errands",
          [
            "Lost stars   •   " +
              S.found.length +
              " / 5   •   " +
              (S.quest === 2 ? "Vault open" : "Return to Lost & Found"),
            "Silver wager   •   " +
              (S.rival === 2
                ? "Paid"
                : S.rival
                  ? "Bowling + Marksman"
                  : "Visit Admission after a game"),
            "Wish well   •   " +
              (S.wish ? "Paid" : "Visit after games to reach bond 4"),
            "Back",
          ],
          passport,
          passport,
          "Clockwork Lift  /  Medal in all five games  +  7 points",
        );
      if (i === 7) {
        S.who = 1 - S.who;
        passport();
      } else if (i === 8) world();
      else if (i === 5 && S.quest !== 2)
        note("Return five stars to Lost & Found");
      else
        note(
          "Record   " +
            (S.records[i] ?? "—") +
            "     •     Find this game on the map",
        );
    },
    world,
    names[S.who] +
      "     HP " +
      round(h.hp) +
      "     Food " +
      round(h.food) +
      "     Water " +
      round(h.water) +
      "     Stamina " +
      round(h.energy),
    S.who,
  );
}
function visit(i) {
  if (i === 4) return garage();
  if (i < 6) return intro(i);
  if (i === 6) {
    if (!S.plays)
      return say([
        [1, "Five blank stamps on this thing. Let’s try a game first."],
      ]);
    if (pts() < 7 || !S.best.slice(0, 5).every(Boolean))
      return say([
        [
          2,
          "Five attractions. A medal in each. Seven points total. Bronze pays one point, silver two, gold three. Spending tokens won’t touch them.",
        ],
        [
          1,
          "Check the passport with Tab. We’ve got " + pts() + " points so far.",
        ],
      ]);
    S.clear = true;
    save();
    return say([
      [
        2,
        "The lift is yours. The next stop is the Clockwork District. We’re still putting out the last tour group.",
      ],
      [1, "Kage. There are names scratched inside the doors. Hundreds."],
      [0, "Give me your pin."],
      [1, "You want to add ours?"],
      [0, "I’m writing down how we got through."],
      [
        1,
        "First floor down. That clipboard says we get free play here now. Let’s see how much we can cost this bastard.",
      ],
    ]);
  }
  if (i === 9 && S.plays && !S.met) return encounter();
  if (i === 9 && S.plays && !S.rival) {
    S.rival = 1;
    return say([
      [
        2,
        [
          "Before you ask, no. You may not borrow my pen again.",
          "I checked. Nine hundred and thirteen horses. Payroll was off by one.",
          "The little hat is dry-clean only. You owe me four tokens.",
        ][S.contract] || "Back so soon?",
      ],
      [
        2,
        "A little wager. Bring me silver or better at both bowling and the duck gallery. I’ll pay ten tokens.",
      ],
      [
        1,
        "We get paid for playing games on our date? I’m putting this on my résumé.",
      ],
    ]);
  }
  if (i === 9 && S.rival === 1) {
    if (S.best[2] >= 2 && S.best[3] >= 2) {
      S.coins += 10;
      S.rival = 2;
      return say([
        [
          2,
          "Two silvers. Ten tokens. Your overperformance has been reported to the appropriate department.",
        ],
      ]);
    }
    return say([
      [
        2,
        "Silver in bowling and the duck gallery. I’m still holding those ten tokens.",
      ],
    ]);
  }
  if (i === 9)
    return say(
      S.plays
        ? [
            [
              1,
              "That’s the third time we’ve walked through that gate and come back here.",
            ],
            [0, "At least the parking meter’s outside."],
          ]
        : [[1, "One game first. You promised."]],
    );
  if (i === 12) {
    if (S.quest === 2)
      return say([
        [3, "The Echo Vault is east of Bumper Havoc. Listen closely."],
      ]);
    if (S.found.length === 5) {
      S.quest = 2;
      S.coins += 5;
      return say([
        [
          3,
          "All five stars! My constellation looks like a tax deduction again. Take five tokens. I opened the Echo Vault east of the cars.",
        ],
      ]);
    }
    S.quest = 1;
    return say([
      [
        3,
        "Five gold stars fell out of my pocket. Walk over them and bring them here to open a secret game. You have " +
          S.found.length +
          " so far.",
      ],
    ]);
  }
  if (i === 11 && S.bond >= 4 && !S.wish) {
    S.wish = true;
    S.coins += 6;
    return say([
      [1, "Hey. The well’s giving us our coins back. Six of them."],
      [0, "Even the well wants us to get out."],
    ]);
  }
  if (i === 11) {
    if (S.dates >= S.plays) return say([[1, "Win me another round first."]]);
    S.dates = S.plays;
    S.bond++;
    for (let h of S.heroes) h.hp = min(100, h.hp + 15);
    return say([
      [1, "If we get out, can we go back to that noodle place?"],
      [0, "When. And I’m ordering two bowls."],
      [1, "I’m still stealing yours.   ♥ +1 bond   +15 HP each"],
    ]);
  }
  shop(i);
}
function shop(i) {
  let h = S.heroes[S.who],
    list =
      i === 7
        ? [
            ["Fountain water", 0, "water", 15],
            ["Emergency crackers", 0, "food", 10],
            ["Mostly hot dog", 2, "food", 28],
            ["Slushie", 3, "water", 45],
            ["Regret platter", 8, "food", 100],
          ]
        : i === 10
          ? [
              ["Carnival sneakers", 8, "shoes", 1],
              ["Running shoes", 18, "shoes", 2],
              ["Prism jacket", 6, "coat", 1],
            ]
          : [
              ["Lobby bench", 0, "hp", 12],
              ["Moon suite • both guests", 4, "hp", 100],
            ];
  select(
    titles[i],
    list
      .map(
        ([s, p, k, v]) =>
          s +
          "   " +
          (k === "shoes"
            ? "+" + v * 10 + "% speed"
            : k === "coat"
              ? "color shift"
              : "+" + v + " " + k) +
          "    /    " +
          (p ? p + " tokens" : "free"),
      )
      .concat(["Switch guest", "Leave"]),
    (j) => {
      if (j === list.length) {
        S.who = 1 - S.who;
        return shop(i);
      }
      if (j > list.length) return world();
      let [s, p, k, v] = list[j],
        gear = k === "coat" || k === "shoes";
      if (
        h[k] >= (gear ? v : 100) &&
        !(s.startsWith("Moon") && S.heroes.some((a) => a.hp < 100))
      )
        return note("Already full or equipped");
      if (S.coins < p) return note("Short on tokens");
      sound("coin");
      S.coins -= p;
      h[k] = gear ? v : min(100, h[k] + v);
      if (i === 8)
        for (let a of S.heroes) {
          a.energy = 100;
          if (p) a.hp = 100;
        }
      save();
      shop(i);
      choice = j;
      note(s + "   ✓");
    },
    world,
    names[S.who] +
      "    ● " +
      S.coins +
      "     Food " +
      round(h.food) +
      "     Water " +
      round(h.water) +
      "     HP " +
      round(h.hp),
    3,
  );
}
