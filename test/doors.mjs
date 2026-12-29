import{g,b,sv,w}from'./lib.mjs';
await g.waitForFunction('window.__rs.town',{timeout:30000});const E=(f,...a)=>g.evaluate(f,...a);
await E(()=>{__rs.start();__rs.show('play');const s=__rs.S;for(let i=0;i<9;i++)s.done[i]=1;s.got=1;s.hold=-1});
for(const i of[0]){await E(async i=>{const c=await import('./city.js'),d=c.doors[i],m=c.cx(d.z)>d.x?1:-1;__rs.P.set(d.x+m*.7,0,d.z);__rs.view(m>0?Math.PI/2:-Math.PI/2,-.02);window.__m=m;window.__d=d;for(let k=0;k<4;k++)__rs.step(.03);__rs.keys().KeyE=1;for(let k=0;k<90;k++)__rs.step(.03);__rs.keys().KeyE=0;for(let k=0;k<33;k++)__rs.step(.03);__rs.P.x=d.x+m*2.6;__rs.P.z=d.z+.6},i);await w(900);await g.screenshot({path:`k${i}.png`})}
console.log('warned',await E(()=>__rs.S.warned.length));
await E(()=>{__rs.S.boat=1;__rs.P.set(-6,0,-393.5);for(let k=0;k<3;k++)__rs.step(.03);__rs.keys().KeyE=1;for(let k=0;k<32;k++)__rs.step(.03)});await w(3500);await g.screenshot({path:'k9.png'});console.log(await E(()=>__rs.mode));
await b.close();process.exit(0);
