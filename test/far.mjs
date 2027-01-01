// Walks from anywhere to anywhere at real walking speed, the way the police and the people find their way   (must say stuck 0)
import{g,b}from'./lib.mjs';await g.waitForFunction('window.__rs.town&&__rs.rooms()',{timeout:120000});
let n=0,stuck=0,ms=0;const list=[];for(let f=0;f<+(process.env.N||25);f++){const r=await g.evaluate(()=>{const r=__rs,V=r.P.constructor,L=r.LANES.filter(l=>l.x0<330),out={n:0,bad:[],ms:0},pt=()=>{for(;;){const l=L[Math.floor(Math.random()*L.length)],x=l.x0+Math.random()*(l.x1-l.x0),z=l.z0+Math.random()*(l.z1-l.z0);if(r.inside(x,z,.42)&&r.cover.free(x,z))return{x,z}}};
  for(let i=0;i<20;i++){const a=pt(),t=pt(),p=new V(a.x,0,a.z);let w=t,h=null,j=0,ox=a.x,oz=a.z,ok=0;for(;j<40000;j++){if(Math.hypot(p.x-t.x,p.z-t.z)<1){ok=1;break}if(j%400===399){if(Math.hypot(p.x-ox,p.z-oz)<1)break;ox=p.x;oz=p.z}
      if(j%20===0)h=r.route(p,t);if(j%5===0){const q=h||t,t0=performance.now();w=r.cover.way(p,q.x,q.z);out.ms=Math.max(out.ms,performance.now()-t0)}const d=Math.hypot(w.x-p.x,w.z-p.z)||1;r.walk(p,(w.x-p.x)/d*4.3,(w.z-p.z)/d*4.3,.0167)}
    out.n++;if(!ok)out.bad.push([p.x,p.z,t.x,t.z].map(v=>+v.toFixed(2)).join(' '))}return out});n+=r.n;stuck+=r.bad.length;ms=Math.max(ms,r.ms);list.push(...r.bad)}
console.log(JSON.stringify({walks:n,stuck,slowest:+ms.toFixed(1),list:list.slice(0,40)}));await b.close();process.exit(stuck?1:0)
