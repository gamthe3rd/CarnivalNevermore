const fs = require("fs");
process.chdir(__dirname);
fs.mkdirSync("outputs", { recursive: true });
const license = fs.readFileSync("vendor/Cannon-LICENSE.txt", "utf8");
const html =
  "<!doctype html><meta charset=utf-8><title>Carnival Nevermore</title><style>*{margin:0;background:#070518}body{display:grid;place-items:center;height:100vh}canvas{width:min(100vw,177.77777778vh);height:min(56.25vw,100vh);image-rendering:auto}</style><canvas width=640 height=360></canvas><script>" +
  license +
  " const CANNON={};(function(exports){" +
  fs.readFileSync("vendor/physics.cjs", "utf8") +
  "\n})(CANNON);const assets=" +
  JSON.stringify(
    [
      "title",
      "map",
      "cast",
      "scenes",
      "demon",
      "lane",
      "arena",
      "rides",
      "idle",
      "sets",
      "infernal",
      "icons",
      "cove",
    ].map(
      (n) =>
        "data:image/png;base64," +
        fs.readFileSync("assets/" + n + ".png").toString("base64"),
    ),
  ) +
  ".map(s=>{let i=new Image;i.src=s;return i});\n" +
  [
    "core",
    "stage",
    "world",
    "arcade",
    "lanes",
    "hell",
    "dealer",
    "brimstone",
    "entry",
    "audio",
    "hockey",
    "rink",
    "show",
    "drive",
    "fortunes",
    "cove",
    "main",
  ]
    .map((n) => fs.readFileSync("src/" + n + ".js", "utf8"))
    .join("\n") +
  "</script>";
fs.writeFileSync("outputs/CarnivalNevermore06.html", html);
