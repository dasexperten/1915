import{g,b,sv,w}from'./lib.mjs';
console.log((await g.evaluate(()=>{const r=__rs;r.start();r.show('play');r.dry=1;const log=[],P=r.P,step=.045,t0=performance.now();let t=0,deaths=0,side=0,lx=0,lz=0;
 const pts=[[0,0],[-55,0],[-86,-7],[-126,-7],[-155,0],[-180,3],[-228,2],[-246,0],[-275,9],[-312,0],[-340,-1]];
 for(let i=0;i<16000;i++){t+=step;if(performance.now()-t0>50000){log.push('time limit z='+P.z);break}const S=r.S,K0=r.keys();for(const k in K0)K0[k]=0;
  if(r.mode==='dead'){deaths++;log.push('dead z='+P.z.toFixed(0)+' t='+t.toFixed(0));if(deaths>12)break;document.getElementById('ag').click();r.show('play');continue}
  if(r.mode==='sail'||r.mode==='end'){log.push('FINISHED t='+t.toFixed(0)+' kills='+S.kills+' deaths='+deaths);r.dry=0;return log}
  const K=r.keys(),e=r.foes.filter(f=>!f.dead&&f.vis).sort((a,b)=>a.p.distanceTo(P)-b.p.distanceTo(P))[0],D=e?e.p.distanceTo(P):99;
  let gl=!S.got?(P.z<-103?[10.2,-106]:[-6.8,-106]):S.boat?[-6,-394]:S.hold>0?[-6,-349]:[0,-345],[tx,tz]=gl;
  if(Math.abs(P.z-tz)>14){tz=P.z+(tz<P.z?-9:9);let a=pts[0];for(let q=1;q<pts.length;q++){const c=pts[q];if(tz>=c[0]){const u=Math.max(0,(tz-a[0])/(c[0]-a[0]));tx=a[1]+(c[1]-a[1])*u;break}a=c}}
  if(i%45===0){side=Math.hypot(P.x-lx,P.z-lz)<.4?(side?-side:1):0;lx=P.x;lz=P.z}
  if(e&&D<45){r.view(Math.atan2(-(e.p.x-P.x),-(e.p.z-P.z))+.62/D+(Math.random()-.5)*.05,Math.atan2(e.p.y+1.2-(P.y+1.62),D));K.ads=1;if(i%4===0)r.shoot();if(D<6)K.KeyS=1;else if(i%60<30)K.KeyA=1;else K.KeyD=1}
  else{r.view(Math.atan2(-(tx-P.x),-(tz-P.z)),0);const U=document.getElementById('use'),q=document.getElementById('ut').textContent;if(U.style.display==='block'&&!/Go into|Talk|cartridges/.test(q))K.KeyE=1;else if(Math.hypot(tx-P.x,tz-P.z)>1.2){K.KeyW=1;K.ShiftLeft=1}if(side)K[side>0?'KeyD':'KeyA']=1}
  r.step(step);if(i%1500===0)log.push(`t${t.toFixed(0)} z${P.z.toFixed(0)} hp${S.hp.toFixed(0)} got${S.got} hold${S.hold.toFixed(0)} foes${r.foes.length}`)}
 r.dry=0;return log})).join('\n'));await w(2500);await g.screenshot({path:'e1.png'});await b.close();process.exit(0);
