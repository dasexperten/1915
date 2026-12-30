// Recordings: all load, each place has its own loop, events trigger the right sound, the mix never clips. Nothing is heard; levels are read from the page.
import{g,b,w}from'./lib.mjs';const E=(f,...a)=>g.evaluate(f,...a);let ok=true;const need=(c,t)=>{if(!c){ok=false;console.log('FAILED',t)}};
await g.waitForFunction('window.__rs.town',{timeout:90000});await g.mouse.click(5,5);
await E(()=>{const s=__rs;self.log={};const o=s.snd.play;s.snd.play=function(k,...a){const q=o.call(this,k,...a);if(q)log[k]=(log[k]||0)+1;return q};s.start();s.show('play')});
await g.waitForFunction('__rs.snd.L.organ&&__rs.snd.B.dry',{timeout:30000});
await E(()=>{const n=__rs.audio().createAnalyser();n.fftSize=2048;__rs.mix().connect(n);self.lv=async ms=>{const d=new Float32Array(2048);let p=0,s=0,k=0;const t=performance.now();while(performance.now()-t<ms){n.getFloatTimeDomainData(d);for(const x of d){p=Math.max(p,Math.abs(x));s+=x*x;k++}await new Promise(r=>setTimeout(r,40))}return[+(20*Math.log10(Math.sqrt(s/k)+1e-9)).toFixed(1),+p.toFixed(2)]}});
need(await E('__rs.audio().state')==='running','audio not running');const got={};
for(const[n,x,z]of[['pera',0,-10],['fountain',4.5,-263],['quay',0,-388]]){await E((x,z)=>{const s=__rs.S;s.hp=100;s.got=1;s.hold=-1;for(let i=0;i<9;i++)s.done[i]=1;__rs.P.set(x,0,z)},x,z);await w(2600);const l=await E(()=>lv(2500));got[n]=await E(()=>Object.fromEntries(Object.entries(__rs.snd.L).map(([k,l])=>[k,+l.g.gain.value.toFixed(2)]).filter(x=>x[1]>.01)));console.log(n.padEnd(9),'dB, peak',l.join('  '),JSON.stringify(got[n]));need(l[1]<1,'clipping at '+n)}
need(got.pera.crowd>.05&&got.pera.crowd<.2&&!got.pera.sea,'street');need(got.fountain.spring>.1,'fountain');need(got.quay.sea>.3&&!got.quay.crowd,'quay');
await E(()=>{const s=__rs;s.S.hp=1e6;s.P.set(0,0,-20);s.spawn('polis',-28,1);s.spawn('jandarma',-34,-2);s.foes.forEach(f=>f.see=1)});await g.keyboard.down('KeyW');await w(1200);await g.keyboard.up('KeyW');
const m=E(()=>lv(6000));for(let i=0;i<8;i++){await E(()=>{__rs.S.hp=1e6;__rs.shoot()});await w(420)}await g.keyboard.press('KeyR');await w(1800);await E(()=>__rs.kill());const gf=await m;console.log('gunfight  dB, peak',gf.join('  '));need(gf[1]>.4&&gf[1]<1.2,'gunfight level');await w(1500);
const L=await E(()=>log);console.log('played by events',JSON.stringify(L));for(const k of['pistol','reload','die','fall','stone'])need(L[k],'no '+k);need(L.run||L.step,'no steps');
await E(()=>{for(const k in __rs.snd.B)__rs.snd.play(k,.01)});const B=await E(()=>Object.keys(__rs.snd.B).filter(k=>!log[k]));need(!B.length,'silent: '+B);
console.log(ok?'OK':'FAILED',await E(()=>Object.values(__rs.snd.B).reduce((a,l)=>a+l.length,0)),'recordings');await b.close();process.exit(ok?0:1);
