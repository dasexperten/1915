// Several views of the running game: node shot2.mjs outdir '[["name",x,z,yaw,pitch,got,enemies,seconds]]'
import{g,b,sv,w}from'./lib.mjs';import fs from'fs';
const out=process.argv[2];fs.mkdirSync(out,{recursive:true});await g.waitForFunction('window.__rs.town',{timeout:40000}).catch(()=>console.log('town not loaded'));
if(!process.argv[4]){await w(1500);await g.screenshot({path:out+'/menu.png'})}
await g.evaluate(()=>{__rs.start();__rs.show('play')});
for(const[n,x,z,y,pt,got=1,en=0,sec=2]of JSON.parse(process.argv[3])){await g.evaluate((x,z,y,pt,got,en)=>{const s=__rs.S;s.hp=100;s.got=got;for(let i=0;i<9;i++)s.done[i]=1;s.hold=-1;s.boat=0;__rs.P.set(x,0,z);__rs.view(y,pt);document.getElementById('say').style.visibility='hidden';__rs.foes.forEach(f=>f.r.root.removeFromParent());__rs.foes.length=0;if(en){__rs.spawn('polis',z-7,x-1.8);__rs.spawn('jandarma',z-10,x+2.4);__rs.spawn('komiser',z-6,x+1.3);__rs.foes.forEach(f=>{f.see=1;f.cd=9})}},x,z,y,pt,got,en);await w(sec*1000);await g.screenshot({path:`${out}/${n}.png`})}
console.log(await g.evaluate(async()=>{let n=0,t=performance.now();await new Promise(r=>{const f=()=>{n++;performance.now()-t>2000?r():requestAnimationFrame(f)};f()});const i=__rs.R.info.render;return'fps '+(n/2)+' px '+__rs.R.getPixelRatio()}));
await b.close();process.exit(0);
