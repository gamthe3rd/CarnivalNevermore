let mix,
  fx,
  band,
  hiss,
  track = "",
  soundStep = 0,
  nextNote = 0,
  footAt = 0,
  voices = {};
function audio() {
  if (!ac) {
    ac = new AudioContext();
    mix = ac.createGain();
    fx = ac.createGain();
    band = ac.createGain();
    let limiter = ac.createDynamicsCompressor();
    limiter.threshold.value = -13;
    limiter.ratio.value = 5;
    fx.connect(mix);
    band.connect(mix);
    mix.connect(limiter);
    limiter.connect(ac.destination);
    hiss = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    let a = hiss.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = R() * 2 - 1;
  }
  if (ac.state === "suspended") ac.resume();
}
function env(node, bus, s, d, v, attack = 0.003) {
  let b = ac.createGain();
  b.gain.setValueAtTime(0.00001, s);
  b.gain.linearRampToValueAtTime(v, s + attack);
  b.gain.exponentialRampToValueAtTime(0.00001, s + d);
  node.connect(b).connect(bus);
}
function voice(bus, f, d, w, v, t, end = f, rise = 0.004) {
  if (!ac || mute || v < 0.0001) return;
  let o = ac.createOscillator(),
    s = ac.currentTime + max(0, t);
  o.type = w;
  o.frequency.setValueAtTime(f, s);
  o.frequency.exponentialRampToValueAtTime(end, s + d);
  env(o, bus, s, d, v, rise);
  o.start(s);
  o.stop(s + d + 0.01);
}
function tone(f, d = 0.1, type = "triangle", v = 0.045, t = 0, end = f) {
  voice(fx, f, d, type, v, t, end);
}
function noise(d, cut, v, t = 0, bus = fx) {
  if (!ac || mute) return;
  let o = ac.createBufferSource(),
    filter = ac.createBiquadFilter(),
    s = ac.currentTime + max(0, t);
  o.buffer = hiss;
  o.loop = true;
  filter.type = "bandpass";
  filter.frequency.value = cut;
  filter.Q.value = 0.85;
  o.connect(filter);
  env(filter, bus, s, d, v);
  o.start(s);
  o.stop(s + d);
}
function sound(k, p = 1) {
  if (!ac || mute) return;
  let now = ac.currentTime;
  if (now < (voices[k] || 0)) return;
  voices[k] = now + 0.032;
  switch (k) {
    case "step":
      noise(0.098, 440 + R() * 290, 0.073);
      noise(0.045, 2100, 0.033, 0.039);
      tone(96, 0.06, "sine", 0.033, 0, 62);
      break;
    case "move":
      tone(740, 0.074, "triangle", 0.063, 0, 520);
      break;
    case "enter":
      noise(0.085, 1480, 0.065);
      break;
    case "coin":
      noise(0.085, 1480, 0.065);
      break;
    case "talk":
      tone(
        [176, 294, 98, 392][p],
        0.13,
        "triangle",
        0.052,
        0,
        [226, 392, 64, 440][p],
      );
      break;
    case "puck":
      noise(0.045, 3400, 0.14 * p);
      tone(460, 0.09, "triangle", 0.125 * p, 0, 173);
      tone(1230, 0.045, "sine", 0.07 * p);
      break;
    case "rail":
      tone(820, 0.115, "triangle", 0.067 * p, 0, 412);
      noise(0.07, 1300, 0.091 * p);
      break;
    case "crash":
      noise(0.23, 640, 0.33);
      tone(142, 0.2, "triangle", 0.21, 0, 32);
      break;
    case "boost":
      noise(0.28, 830, 0.29);
      noise(0.23, 2900, 0.14, 0.055);
      tone(54, 0.34, "triangle", 0.16, 0, 470);
      tone(420, 0.19, "sine", 0.052, 0.08, 87);
      break;
    case "ram":
      noise(0.31, 810, 0.41);
      tone(174, 0.27, "triangle", 0.25, 0, 37);
      tone(820, 0.11, "sine", 0.054, 0.065, 216);
      break;
    case "smash":
      tone(112, 0.28, "sine", 0.24, 0, 31);
      noise(0.15, 2600, 0.18);
      tone(360, 0.32, "triangle", 0.071, 0.045, 970);
      break;
    case "frost":
      noise(0.085, 1480, 0.065);
      noise(0.4, 4400, 0.12);
      break;
    case "blaze":
      noise(0.54, 850, 0.42);
      tone(127, 0.42, "sawtooth", 0.051, 0, 32);
      break;
    case "bolt":
      for (let i = 0; i < 5; i++) {
        noise(0.069, 5000, 0.34, i * 0.04);
        tone(1400, 0.066, "sawtooth", 0.042, i * 0.04, 80);
      }
      break;
    case "void":
      tone(450, 0.63, "triangle", 0.19, 0, 33);
      tone(79, 0.48, "sine", 0.13, 0.12, 666);
      break;
    case "stun":
      noise(0.085, 1480, 0.065);
      break;
    case "goal":
      noise(1.42, 640, 0.23, 0.15);
      noise(0.78, 2500, 0.069, 0.26);
      noise(0.95, 1400, 0.14);
      noise(0.085, 1480, 0.065);
      tone(164, 0.84, "sawtooth", 0.047, 0, 197);
      break;
    case "lost":
      noise(0.085, 1480, 0.065);
      noise(0.52, 850, 0.12);
      break;
    case "win":
      noise(0.085, 1480, 0.065);
      break;
    case "putt":
      noise(0.045, 1700, 0.13);
      tone(730, 0.08, "sine", 0.083, 0, 266);
      break;
    case "splash":
      noise(0.1, 2700, 0.12);
      tone(480, 0.11, "triangle", 0.074, 0, 940);
      break;
    case "bowling":
      noise(0.26, 350, 0.24);
      for (let j = 0; j < 17; j++)
        noise(0.24, 170 + j * 13, 0.08, (j * p) / 17);
      break;
    case "pin":
      noise(0.105, 1900, 0.14);
      tone(644, 0.11, "triangle", 0.052, 0, 290);
      break;
  }
}
function soundtrack() {
  if (mode === "title") return "title";
  if (mode === "garage") return "garage";
  if (mode === "cupResult") return game.won ? "win" : "loss";
  if (mode === "map") return "map";
  if (mode === "play")
    return [
      "golf",
      "felt",
      "alley",
      "ducks",
      game.time < 30 || game.ot ? "rush" : "cup",
      "vault",
    ][id];
  if (street) return "date";
  if (meeting) return phase > 0 && phase < 4 ? "devil" : "date";
  if (mode === "menu") return menu.title.includes("tokens") ? "win" : "market";
  if (mode === "talk" && dialog[0][0] === 2) return "devil";
  return "walk";
}

let ambienceAt = 0;
function spaceSound() {
  if (T < ambienceAt) return;
  ambienceAt = T + 1.6 + R() * 2.4;
  if (street) {
    noise(2.9, 460, 0.024);
    noise(1.7, 850, 0.017, 0.4);
  }
  if (mode === "world") {
    let near = sites.find((o) => dist(o, S) < 146);
    if (near) {
      switch (near.i) {
        case 0:
        case 11:
          for (let i = 0; i < 3; i++)
            tone(1160 + R() * 350, 0.12, "sine", 0.017, i * 0.16, 1900);
          break;
        case 1:
          tone(890, 0.056, "sine", 0.038);
          tone(705, 0.07, "triangle", 0.037, 0.15);
          break;
        case 2:
          noise(0.94, 180, 0.095);
          noise(0.24, 1580, 0.06, 0.71);
          break;
        case 3:
          tone(730, 0.12, "triangle", 0.041, 0, 420);
          tone(676, 0.11, "triangle", 0.04, 0.17, 375);
          break;
        case 4:
          noise(0.73, 512, 0.075);
          tone(139, 0.8, "triangle", 0.027, 0, 268);
          break;
        case 6:
          tone(520, 1.52, "sine", 0.04);
          tone(1041, 1.13, "sine", 0.016);
          break;
        case 7:
          noise(1.4, 4300, 0.054);
          for (let i = 0; i < 5; i++) noise(0.06, 1900, 0.049, i * 0.19);
          break;
        default:
          noise(2.22, 372, 0.04);
      }
    }
    noise(2.2, 710, 0.022);
  }
  if (mode === "play" && id === 4) {
    noise(1.7, 440, 0.039);
    noise(0.82, 860, 0.029, 0.55);
  }
  if (mode === "play" && id === 0) noise(2.4, 960, 0.017);
}

function updateAudio() {
  if (!ac || mode === "closed") return;
  mix.gain.setTargetAtTime(mute ? 0 : 0.79, ac.currentTime, 0.024);
  if (paused || mute) return;
  track = soundtrack();
  spaceSound();
}
