// Cost of a frame: script, figures, drawing
import{g,b,sv,w}from'./lib.mjs';await g.waitForFunction('window.__rs.town',{timeout:60000});await w(1500);
await g.evaluate(()=>{__rs.start();__rs.show('play')});
for(const z of[-14,-60,-150,-215,-262,-350]){await g.evaluate(z=>{const s=__rs.S;s.hp=100;s.got=1;for(let i=0;i<9;i++)s.done[i]=1;s.hold=-1;__rs.P.set(0,0,z);__rs.view(0,0)},z);await w(2500);
console.log(z,JSON.stringify(await g.evaluate(async()=>{const s=__rs;let n=0,t=performance.now(),worst=0,l=t;await new Promise(r=>{const f=()=>{const q=performance.now();worst=Math.max(worst,q-l);l=q;n++;q-t>2000?r():requestAnimationFrame(f)};requestAnimationFrame(f)});const P=s.people(),a=performance.now();for(let i=0;i<20;i++)for(const c of P)s.pose(c.r,.0001,c.sp,0);const pose=(performance.now()-a)/20;s.R.info.autoReset=false;s.R.info.reset();s.step(.001);const gl=s.R.getContext();const i=s.R.info.render,o={fps:n/2,worst:+worst.toFixed(0),px:s.R.getPixelRatio(),people:P.length,poseMs:+pose.toFixed(2),calls:i.calls,tris:+(i.triangles/1e6).toFixed(2)};s.R.info.autoReset=true;return o})))}
await b.close();sv.close();
