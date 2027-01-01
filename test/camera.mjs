// Puts the hero against the walls along the whole route, looks in eight directions and checks that the camera never leaves the street. bad must be 0.
import{g,b}from'./lib.mjs';
await g.evaluate(()=>{__rs.start?.()});
console.log(await g.evaluate(async()=>{const c=await import('./city.js'),r=__rs,out=[];r.reset(Object.assign({},r.S,{z:-10,x:0,got:1}));let n=0,bad=0,worst=0;r.dry=1;
 for(let z=-6;z>-325;z-=9)for(const s of[-1,0,1])for(let y=0;y<6.28;y+=.785){const w=c.wid(z,s||1);r.P.set(c.cx(z)+s*(w-.5),0,z);r.P.y=r.base(r.P.x,z);r.view(y,0);r.S.hp=100;r.S.got=1;r.foes.forEach(f=>f.r.root.visible=false);for(let i=0;i<3;i++)r.step(1/20);const k=r.cam.position,kx=k.x-c.cx(k.z),lim=c.wid(k.z,Math.sign(kx)||1);n++;const o=Math.abs(kx)-lim;if(o>.3&&!r.inside(k.x,k.z,0)){/* a side street is a street too */bad++;worst=Math.max(worst,o);if(out.length<40&&Math.random()<.2)out.push([z,s,+y.toFixed(2),+o.toFixed(2),+(r.P.x-c.cx(r.P.z)).toFixed(1),+lim.toFixed(1)].join(' '))}}
 return JSON.stringify({n,bad,worst,mode:r.mode,out},null,1)}));await b.close();process.exit(0);
