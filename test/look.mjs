// A critical walk through the game as the player sees it, without the signs on the screen
import{g,b}from'./lib.mjs';import fs from'fs';fs.mkdirSync('tmp',{recursive:true});await g.waitForFunction('window.__rs.town&&__rs.rooms()',{timeout:120000});
await g.evaluate(()=>{const r=__rs;r.hold=1;r.plain=1;r.start();r.show('play');for(let i=0;i<9;i++)r.S.done[i]=1;r.S.got=1;r.S.hold=-1;r.S.card=['press','church','tower','stairs','quay'];document.getElementById('hud').style.opacity=0});
const V=JSON.parse(process.env.V||'null')||[['a',0,-12,0],['b',-4,-60,.5],['c',4,-104,-1.57],['d',43,-112,0],['e',-5,-150,.1],['f',3,-186,.25],['g',0,-240,0],['h',7,-280,.2],['i',-6,-345,0],['j',10,-380,.6]];
for(const[n,x,z,y]of V){await g.evaluate((x,z,y)=>{const r=__rs;r.P.set(x,r.base(x,z),z);r.view(y,.02);for(let i=0;i<150;i++){r.S.hp=100;r.step(1/30)}},x,z,y);await g.screenshot({path:`tmp/lk_${n}.jpg`,type:'jpeg',quality:88})}
await b.close();process.exit(0)
