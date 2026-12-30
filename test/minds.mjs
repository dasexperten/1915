// How clever the police are: time spent behind cover, seen by Levon, flanking; what bullets do to passers-by; what is shouted
import{g,b}from'./lib.mjs';await g.waitForFunction('window.__rs.town',{timeout:90000});
const r=await g.evaluate(()=>{const r=__rs,out=[];r.plain=1;const D0=Math.PI;let hits=0,grazed=0,down=0,dead=0;
 for(const[name,x,z,sp]of[['Grande Rue',0,-26,[['polis',-52,3],['polis',-58,-3],['jandarma',-66,1],['sabre',-60,-1]]],['square',4,-184,[['polis',-206,8],['jandarma',-214,12],['komiser',-210,3],['jandarma',-198,14]]],['stairs',0,-252,[['polis',-276,1],['polis',-282,-1],['jandarma',-292,0]]],['quay',0,-344,[['polis',-366,-8],['jandarma',-376,10],['polis',-370,4],['sabre',-372,0]]]]){
  r.start();r.show('play');r.dry=1;const S=r.S;for(let i=0;i<9;i++)S.done[i]=1;S.got=1;S.hold=-1;r.P.set(x+r.cx(z),0,z);r.view(0,0);for(let i=0;i<40;i++)r.step(1/20);r.dry=0;for(const q of sp)r.spawn(...q);r.foes.forEach(f=>f.see=.3);
  const st={},T=45*30;let vis=0,n=0,shots=0,cov=0,nan=0,stuck=0;const last=new Map;const sh=r.snd.shot;r.snd.shot=function(p){if(p)shots++};r.dry=1;const ang=new Map;
  for(let i=0;i<T;i++){S.hp=1e6;r.step(1/30);r.crowdStep?.(1/30);for(const f of r.foes)if(!f.dead){n++;st[f.kind==='sabre'?'sabre '+(f.rush?'rush':'wait'):f.st]=(st[f.kind==='sabre'?'sabre '+(f.rush?'rush':'wait'):f.st]||0)+1;if(f.vis)vis++;if(!isFinite(f.p.x+f.p.z))nan++;const a=Math.atan2(f.p.x-r.P.x,f.p.z-r.P.z),m=ang.get(f)||[a,a];ang.set(f,[Math.min(m[0],a),Math.max(m[1],a)]);
     if(f.st==='go'){const l=last.get(f)||{x:f.p.x,z:f.p.z,t:0};if(Math.hypot(f.p.x-l.x,f.p.z-l.z)>.4){l.x=f.p.x;l.z=f.p.z;l.t=0}else l.t++;if(l.t>60)stuck++;last.set(f,l)}else last.delete(f)}}
  r.dry=0;r.snd.shot=sh;for(const k in st)st[k]=Math.round(st[k]/n*100)+'%';out.push(name.padEnd(11)+' in Levon\'s sight '+Math.round(vis/n*100)+'%  shots '+shots+' in 45 s  '+JSON.stringify(st)+'  widest turn '+Math.max(...[...ang.values()].map(m=>(m[1]-m[0])*57.3)).toFixed(0)+'°  stuck '+(stuck/30).toFixed(1)+' s'+(nan?' NaN '+nan:''));r.foes.forEach(f=>f.r.root.removeFromParent());r.foes.length=0}
 return out});console.log(r.join('\n'));
// bullets and passers-by, conversations, informers: real time, everything on
console.log(await g.evaluate(async()=>{const r=__rs,w=ms=>new Promise(q=>setTimeout(q,ms));r.start();r.show('play');for(let i=0;i<9;i++)r.S.done[i]=1;r.S.hold=-1;r.P.set(0,0,-20);await w(12000);const people=r.people().length;
 // 200 imaginary shots down the street
 const P=r.P.clone();let met=0;const V=r.THREE.Vector3;for(let i=0;i<200;i++){const m=new V((Math.random()-.5)*8,P.y+1.4,-50-Math.random()*15),t=new V(P.x,P.y+1.25,P.z);if(r.stray(m,t,Math.random()<.6))met++}
 const L=r.people().slice(0,14);const res={graze:0,lies:0,dead:0};for(const c of L){r.civHit(c,new V(0,0,1),c.p.clone().add(new V(0,1.2,0)));c.down===1?res.lies++:c.down===2?res.dead++:res.graze++}for(let i=0;i<170;i++){r.S.hp=100;r.step(1/30);if(i%8===0)await w(1)}const low=L.filter(c=>c.down).every(c=>c.r.b.Head.getWorldPosition(new V).y-r.base(c.p.x,c.p.z)<.55);
 return'people around '+people+', shots that meet somebody '+met/2+'%, of '+L.length+' hit: '+JSON.stringify(res)+', all lying '+low+', still hobbling '+L.filter(c=>c.hurt&&!c.down&&c.sp>.2).length}));
await b.close();process.exit(0);
