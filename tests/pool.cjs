const { chromium } = require("playwright-core");
require("fs").mkdirSync("work", { recursive: true });
(async () => {
  let b = await chromium.launch();
  try {
    let p = await b.newPage({ viewport: { width: 1280, height: 720 } }),
      ev = (s) => p.evaluate(s);
    p.on("pageerror", (e) => {
      console.error(e);
      process.exitCode = 1;
    });
    await p.goto(
      require("url").pathToFileURL(
        __dirname + "/../outputs/CarnivalNevermore06.html",
      ).href,
    );
    await p.waitForFunction("T>0");
    await ev(
      "setup(true);leaveStage();S.plays=1;intro(1);menu.fn(0);game.perk=0;game.echoes=[]",
    );
    await p.waitForFunction("game.phase==='aim'");
    await p.screenshot({ path: "work/table.png" });
    await p.keyboard.down("e");
    await p.waitForTimeout(1440);
    await p.keyboard.up("e");
    await p.waitForFunction("game.shots>0 && game.phase!=='roll'", null, {
      timeout: 20000,
    });
    console.log(
      await ev(
        "[game.first,game.pots,game.rail,game.t,game.b.map(o=>[round(o.x),round(o.y)])]",
      ),
    );
    console.log(
      await ev(`(()=>{
function test(ok,msg){if(!ok)throw Error(msg)}
let a;function reset(){start();a=game;a.perk=0;a.shots=3;a.first=1;a.pots=[];a.rail=true}
reset();a.pots=[1];resolvePit(a);test(!a.bot,'repeat')
reset();a.pots=[0];resolvePit(a);test(a.bot,'scratch')
reset();a.bot=true;a.targets=[10];a.first=1;resolvePit(a);test(a.phase==='place','placement')
reset();a.pots=[8];resolvePit(a);test(mode==='menu'&&!S.pit&&!S.best[1],'early')
for(let j=0;j<3;j++){
reset();a.targets=[8];a.first=8;a.pots=[8];resolvePit(a);test(S.pit===(j+1)%3&&loadGame().pit===S.pit,'save')
}
test(S.best[1]===4,'obsidian')
reset();a.pots=[0,1];a.perk=4;resolvePit(a);test(!a.bot,'shield')
for(let j=0;j<13;j++){
reset();a.b=[pitBall(320,207,0),pitBall(320,126,1)];a.perk=j;a.echoes=[]
strikePit(a,-pi/2,340,0)
for(let k=0;k<3000&&pitStep(a,1/240);k++);
test(a.pots.includes(1)&&a.fx.some(e=>e.k==='pit'),'pot '+j)
}
let reports=[]
for(let j=0;j<3;j++){
S.pit=j;start();a=game;a.sim=true;let k=0,ms=0
while(mode==='play'&&k++<100){
if(a.phase==='place')spinPit(a)
let st=performance.now(),p=k===1?{angle:0,power:600,spin:0}:pitPlan(a)
ms=max(ms,performance.now()-st)
strikePit(a,p.angle,p.power,p.spin)
let h=0;while(pitStep(a,1/240)&&++h<5000){}
test(h<5000,'stuck')
resolvePit(a)
}
reports.push([j,k,ms,menu.sub])
}
return reports
})()`),
    );
    await ev(
      "S.pit=2;start();game.phase='aim';game.perk=2;game.b[1].x=320;game.b[1].y=82;game.b[0].x=320;game.b[0].y=149;game.angle=-pi/2;strikePit(game,game.angle,354,0)",
    );
    await p.waitForFunction("game.pots.length>0");
    await p.waitForTimeout(120);
    await p.screenshot({ path: "work/pot.png" });
  } finally {
    await b.close();
  }
})();
