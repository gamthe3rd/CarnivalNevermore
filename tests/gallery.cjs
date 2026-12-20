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
      "setup(true);leaveStage();S.plays=1;intro(1);menu.fn(0);game.perk=12;game.age=.88;game.reels=3",
    );
    await p.screenshot({ path: "work/Reels.png" });
    await ev("intro(3);menu.fn(0);game.ready=0");
    await p.waitForTimeout(360);
    await p.screenshot({ path: "work/Cove.png" });
    console.log(
      await ev(`(()=>{
function check(ok,msg){if(!ok)throw Error(msg)}
let a=game
a.x=a.blocks[0].x;a.y=a.blocks[0].y;seaTap(a);check(!a.combo&&!a.score,'block')
a.blocks=[];a.targets=[]
let k=seaAdd(a,1,5,300);k.y=180;a.x=300;a.y=180
for(let j=0;j<4;j++)seaTap(a)
check(!a.score&&k.hp===1,'armor');seaTap(a);check(a.score===975,'multiplier')
k=seaAdd(a,1,6,300);k.y=180;seaTap(a);check(!a.combo&&a.score===825,'skull')
let out=[]
for(let rank=0;rank<3;rank++){
 start();a=game;a.ready=0
 let speeds=0,count=0,avg=0,types=new Set()
 for(let j=0;j<10800;j++){
 if(j===10799){check(mode==='play','early');a.score=quota[rank]}
 seaTick(a,1/60)
 if(j%60===0){
 let bs=a.targets.filter(o=>o.x>12&&o.x<628);count+=bs.length
 for(let o of bs){types.add(o.type);speeds+=o.speed}
 }
 }
 check(mode==='menu'&&S.best[3]===rank+1&&loadGame().cove===(rank+1)%3,'round')
 out.push([rank,count/180,speeds/count,types.size])
}
S.cove=2;start();game.ready=0;seaTick(game,180);check(S.cove===2,'loss')
start();game.ready=0;game.score=48000;seaTick(game,180);check(S.best[3]===4,'obsidian')
id=1;course=2;start();a=game
for(let i=0;i<13;i++){
 a.perk=i;a.echoes=[];a.phase='spin';fortunePanel(a);a.phase='aim';pitGuide(a);strikePit(a,0,300,.5);pitBurst(a.fx.at(-1),.1);pitFx(a,a.b[1],'hit');pitBurst(a.fx.at(-1),.2)
}
a.debts=[[],[]];a.bot=false
let set=new Set()
for(let i=0;i<500;i++){spinPit(a);set.add(a.perk);if(a.perk>=10){let v=a.perk;a.bot=!a.bot;spinPit(a);check(pact(a,v)&&a.perk!==v,'pact')}}
check(set.size===13,'outcomes')
return out
})()`),
    );
  } finally {
    await b.close();
  }
})();
