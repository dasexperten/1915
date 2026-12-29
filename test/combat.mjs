import{g,b,sv,w}from'./lib.mjs';
await g.waitForFunction('window.__rs.town',{timeout:30000}).catch(()=>console.log('town not loaded'));await w(1500);await g.screenshot({path:'menu.png'});
const E=f=>g.evaluate(f);await E(()=>{__rs.start();__rs.show('play');document.getElementById('say').style.visibility='hidden';const s=__rs.S;for(let i=0;i<9;i++)s.done[i]=1;__rs.P.set(2.6,0,-2);__rs.view(.12,0)});await w(3500);await g.screenshot({path:'c1.png'});
await g.keyboard.down('KeyW');await w(900);await g.screenshot({path:'c2.png'});await g.keyboard.up('KeyW');
await E(()=>{__rs.P.set(1,0,-52);__rs.view(.05,.0);__rs.spawn('polis',-59,2.4);__rs.spawn('jandarma',-62,-1);__rs.spawn('sabre',-64,1);__rs.foes.forEach(f=>{f.see=1;f.cd=1.2});__rs.keys().KeyQ=1});await w(900);await g.screenshot({path:'c3.png'});
await E(()=>{const S=__rs.S;S.has=1;S.am.rifle=5});await g.keyboard.press('Digit2');await w(700);await g.screenshot({path:'c4.png'});
await E(()=>{__rs.keys().KeyQ=0;__rs.foes.forEach(f=>{f.hp=0})});await E(()=>__rs.kill?.());await w(1500);await g.screenshot({path:'c5.png'});
await b.close();process.exit(0);
