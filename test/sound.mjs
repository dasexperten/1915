// Place-based sound: stand at the fountain, by a watch fire, on the quay and in Pera, and read which loops are audible. Nothing is heard; the levels are read from the page.
import{g,b,w}from'./lib.mjs';const E=(f,...a)=>g.evaluate(f,...a);
await g.waitForFunction('window.__rs',{timeout:60000});await g.mouse.click(180,407);await E(()=>{__rs.snd.init();__rs.show('play');__rs.S.hold=-1;__rs.S.got=1;for(let i=0;i<9;i++)__rs.S.done[i]=1});
const at={pera:[0,-10],fountain:[4.5,-263],quay:[0,-388]};let ok=true;const got={};
for(const k in at){await E(p=>{__rs.P.set(p[0],0,p[1])},at[k]);await w(1500);got[k]=await E(()=>Object.fromEntries(Object.entries(__rs.snd.L).map(([k,l])=>[k,+l.g.gain.value.toFixed(3)])));console.log(k,JSON.stringify(got[k]))}
const st=await E(()=>__rs.audio()?.state);ok=st==='running'&&!(got.pera.spring>.005)&&got.fountain.spring>.02&&got.quay.sea>.02&&!(got.quay.spring>.005);console.log('state',st,ok?'OK':'FAILED');await b.close();process.exit(ok?0:1);
