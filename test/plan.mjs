// Every street and lane of the city can be walked from end to end, every square can be crossed, and every road point is linked: node plan.mjs
import{g,b}from'./lib.mjs';await g.waitForFunction('window.__rs.town&&__rs.rooms()',{timeout:120000});
console.log(await g.evaluate(async()=>{const r=__rs,OB=(await import('/city.js')).obst,out=[];let len=0;for(const L of r.LANES){if(L.d==='R')continue;const w=L.x1-L.x0,h=L.z1-L.z0,al=h>w;len+=Math.max(w,h);let bad=[];
 // a man of 0.4 m finds his way: flood over a grid of 0.25 m
 const S=.3,nx=Math.ceil(w/S),nz=Math.ceil(h/S),f=new Uint8Array(nx*nz);for(let i=0;i<nx;i++)for(let k=0;k<nz;k++){const x=L.x0+(i+.5)*S,z=L.z0+(k+.5)*S;f[k*nx+i]=r.inside(x,z,.38)&&!OB.some(o=>!o.up&&(o.r?Math.hypot(o.x-x,o.z-z)<o.r+.38:Math.abs(o.x-x)<o.hx+.38&&Math.abs(o.z-z)<o.hz+.38))?1:0}
 const q=[];for(let i=0;i<nx*nz;i++){const a=al?Math.floor(i/nx):i%nx;if(a<3&&f[i]){f[i]=2;q.push(i)}}let far=0;while(q.length){const i=q.pop(),x=i%nx,z=Math.floor(i/nx);far=Math.max(far,al?z:x);for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Z=z+c;if(X<0||Z<0||X>=nx||Z>=nz)continue;const j=Z*nx+X;if(f[j]===1){f[j]=2;q.push(j)}}}if(far<(al?nz:nx)-4)out.push('blocked '+L.d+' '+[L.x0,L.x1,L.z0,L.z1].map(v=>v.toFixed(1))+' reaches '+((al?L.z0:L.x0)+far*S).toFixed(1))}
 const N=r.NAV.N,D=r.NAV.D;let lone=0;for(let i=0;i<N.length;i++)if(D[0][i]>=1e9&&!r.LANES.some(L=>L.d==='R'&&N[i].x>L.x0&&N[i].x<L.x1)){lone++;if(lone<9)out.push('no way to '+N[i].x.toFixed(1)+' '+N[i].z.toFixed(1))}
 out.push('streets and lanes '+len.toFixed(0)+' m, road points '+N.length+', not linked '+lone+', doors to enter '+(r.town.ways?.length??''));return out.join('\n')}));
await b.close();process.exit(0)
