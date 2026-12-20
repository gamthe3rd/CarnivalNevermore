const { chromium } = require("playwright-core");
require("fs").mkdirSync("work", { recursive: true });
(async () => {
  let b = await chromium.launch();
  try {
    let p = await b.newPage({ viewport: { width: 1280, height: 720 } });
    p.on("pageerror", (e) => {
      console.log("ERROR", e.message);
      process.exitCode = 1;
    });
    await p.goto(
      require("url").pathToFileURL(
        __dirname + "/../outputs/CarnivalNevermore06.html",
      ).href,
    );
    await p.waitForFunction("T>0");
    await p.keyboard.press("Enter");
    await p.waitForTimeout(160);
    console.log(
      await p.evaluate(`(()=>{
function assert(x,s){if(!x)throw Error(s)}
let flags={}
let k={x:0,y:0},dt=1/120
for(let i=0;i<4;i++){
 carPick=i;let a={t:0};cars(a);a.b[0].x=270;a.b[1].x=338
 let [l,r]=a.b;assert(ability(a,l,r),'cast')
 for(let t=0;t<70;t++)spells(a,dt)
 assert(r.stun>0&&r.immune>0,'stun');assert(!ability(a,l,r),'cooldown');flags[fleet[i].name]=r.stun
}
let a={t:0};cars(a);a.wait=0;a.puck.v=140;a.puck.w=-85
for(let j=0;j<120;j++)glide(a,dt)
assert(a.puck.v>110,'glide');a.puck.y=62;a.puck.w=-155;glide(a,dt);assert(a.puck.w>0,'rail')
a.puck.x=612;a.puck.y=190;glide(a,dt);assert(a.goal&&a.b[0].points===1,'score')
let n=0
for(let t=0;t<60000&&!a.finished;t++){if(a.wait<=0&&a.goal<=0&&!a.ot)n++;a.t+=dt;rinkStep(a,dt,k);a.events=[]}
flags.regulationTicks=n;assert(n===21600,'clock');assert(a.finished,'end')
cars(a);a.finished=false;a.time=dt;a.wait=0;rinkStep(a,dt,k);assert(a.ot,'tie')
a.wait=0;a.puck.x=25;a.puck.y=190;rinkStep(a,dt,k)
for(let t=0;t<130;t++)rinkStep(a,dt,k)
assert(a.finished&&a.b[1].points===1,'OT')
S.plays=1;S.coins=20;S.x=514;S.y=815;save();setup(false);assert(S.y===945&&S.coins===20,'legacy location')
for(let i=0;i<3;i++){
 cupTier=i;cars(a);a.b[0].points=4;finishCup(a);assert(S.cupRound===(i+1)%3,'round')
}
assert(S.best[4]===4&&S.cups===1,'tournament')
for(let x of [511,1024]){
 S.x=x;S.y=945;placePair(false);down={w:true};D=1
 for(let i=0;i<320;i++)updateWorld()
 assert(S.y<285,'lane '+x);down={}
}
flags.free=sites.map(s=>free(s.x,s.y));assert(flags.free.every(Boolean),'all sites')
world();window.meter=ac.createAnalyser();mix.connect(window.meter)
return flags})()`),
    );
    for (let id of [0, 1, 2, 3, 4, 5]) {
      await p.evaluate((i) => {
        id = i;
        course = 0;
        start();
      }, id);
      await p.waitForTimeout(450);
      console.log(
        await p.evaluate(
          `(()=>{let x=new Float32Array(meter.fftSize);meter.getFloatTimeDomainData(x);return [track,Math.max(...x)]})()`,
        ),
      );
    }
  } finally {
    await b.close();
  }
})();
