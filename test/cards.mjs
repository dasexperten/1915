import{g,b,sv,w}from'./lib.mjs';await g.evaluate('__rs.plain=0');const m=()=>g.evaluate('__rs.mode');const out=[];
await g.click('#pp');await w(1800);await g.screenshot({path:'g1.png'});await g.click('#pb');await w(200);
await g.click('#go');await w(900);out.push('start '+await m());await g.screenshot({path:'g2.png'});await g.mouse.click(600,300);await w(500);out.push('after click '+await m());
await g.evaluate(()=>{const s=__rs.S;s.got=1;for(let i=0;i<9;i++)s.done[i]=1;s.hold=-1;__rs.P.set(3,0,-176)});await w(1100);out.push('square '+await m());await g.screenshot({path:'g3.png'});await g.keyboard.press('KeyW');await w(400);out.push('after key '+await m());
await g.waitForFunction('window.__rs.town',{timeout:40000});await w(1500);out.push(await g.evaluate(async()=>{let n=0,t=performance.now();await new Promise(r=>{const f=()=>{n++;performance.now()-t>3000?r():requestAnimationFrame(f)};f()});return'fps '+(n/3).toFixed(0)+' px '+__rs.R.getPixelRatio()+' crowd '+__rs.crowd()+' tris '+__rs.R.info.render.triangles}));
await g.evaluate(()=>{__rs.show('end')});await w(1500);await g.screenshot({path:'g4.png'});console.log(out.join('\n'));await b.close();process.exit(0);
