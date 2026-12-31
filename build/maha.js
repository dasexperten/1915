// The two outer quarters. East: Armenian stone terraces with flat roofs. West: wooden houses, gardens, the fire watch.
// Seven streets and seven cross lanes each; no two of one width, none quite in line. Some blocks are open squares.
// The plan here is only numbers, so that walking, map, police and roofs all read the same; outer() puts the houses on it.
const E=Math.PI/2,RF=8.92;
const SIDE=[
 {s:1,xs:[[130,5],[153,4.4],[176.5,6],[199.5,4.6],[222,5],[245.5,4.2],[267.5,5.4]],zs:[[-12,4.6],[-38,4.2],[-65.5,5],[-93.7,5],[-123.3,5],[-149.5,5],[-185.5,5]],open:{'0|2':'post','2|3':'court','4|1':'wire','3|5':'garden','5|3':'bath','1|4':'spring'}},
 {s:-1,xs:[[-59.5,5],[-83,4.4],[-106,5.6],[-129.5,4.6],[-152,4.2],[-175.5,5.2],[-198,4.6]],zs:[[-20.8,4.4],[-54.6,4.4],[-82,4.8],[-109,4.2],[-134,5],[-159,4.4],[-183.6,5]],open:{'0|2':'mosque','2|1':'fire','3|3':'mansion','1|4':'coffee','4|4':'oven','5|2':'orchard'}}];
const CH='HIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvw';
export const LANES2=[],ROOFS2=[],KEMER2=[],PLANKS2=[],LADDERS2=[],HIDES2=[],ZONES={},SQ={},STREETS2=[],NODES2=[];
const jog=(i,r)=>[0,.7,-.6,.4,-.8,.5][(i*5+r*3)%6];            // each stretch of a street stands a little to one side
export const sx=(q,i,r)=>q.xs[i][0]+jog(i,r);
const blocks=[];
for(const q of SIDE){const e=q.s>0,n=7;
 for(let i=0;i<n;i++){const w=q.xs[i][1]/2;STREETS2.push({d:(e?'e':'w')+i,x:q.xs[i][0],h:w-.7,z0:q.zs[6][0],z1:q.zs[0][0],n:1});
  for(let r=0;r<6;r++){const x=sx(q,i,r);LANES2.push({d:(e?'e':'w')+i,x0:x-w,x1:x+w,z0:q.zs[r+1][0]-q.zs[r+1][1]/2,z1:q.zs[r][0]+q.zs[r][1]/2,o:1});NODES2.push([x,(q.zs[r][0]+q.zs[r+1][0])/2])}}
 const xa=Math.min(q.xs[0][0],q.xs[6][0])-3,xb=Math.max(q.xs[0][0],q.xs[6][0])+3;
 q.zs.forEach(([z,w],r)=>{let a=xa,b=xb;if(e&&r>=3)a=r===6?84.5:106.5;if(!e&&(r===0||r===1))b=-30.6;if(!e&&r===6)b=-19;LANES2.push({d:(e?'x':'y')+r,x0:a,x1:b,z0:z-w/2,z1:z+w/2,o:1});for(let i=0;i<7;i++){NODES2.push([q.xs[i][0],z]);if(i<6)NODES2.push([(q.xs[i][0]+q.xs[i+1][0])/2,z])}for(let x=a+2;x<b&&(e?x<128:0);x+=8)NODES2.push([x,z]);if(!e)for(let x=b-2;x>-58;x-=8)NODES2.push([x,z])});
 for(let j=0;j<6;j++)for(let r=0;r<6;r++){const lo=e?j:j+1,hi=e?j+1:j,x0=sx(q,lo,r)+q.xs[lo][1]/2,x1=sx(q,hi,r)-q.xs[hi][1]/2,z1=q.zs[r][0]-q.zs[r][1]/2,z0=q.zs[r+1][0]+q.zs[r+1][1]/2,k=q.open[j+'|'+r],B={e,j,r,x0,x1,z0,z1,k,x:(x0+x1)/2,z:(z0+z1)/2};blocks.push(B);
  if(k){SQ[k]={x:B.x,z:B.z,x0,x1,z0,z1};if(k==='court')LANES2.push({d:'q'+k,x0:x0+4.6,x1:x1-4.6,z0:z0-1.6,z1:z1+1.6,o:1,sq:1});else LANES2.push({d:'q'+k,x0:x0-1.6,x1:x1+1.6,z0:z0-1.6,z1:z1+1.6,o:1,sq:1});NODES2.push([B.x,z1-3],[B.x,z0+3]);if(k!=='court')NODES2.push([B.x-5,B.z],[B.x+5,B.z])}
  else if(e){ROOFS2.push([x0,x1,z0,z1]);const v=(j*7+r*5)%4;
   if(v<3)LADDERS2.push(v%2?[x0+1.4+v,z1+.05,0,1]:[x1-1.5-v,z0-.05,0,-1]);
   if(q.xs[j][1]<=5&&j>0&&!q.open[(j-1)+'|'+r]&&(j+r)%2)PLANKS2.push([sx(q,j,r),B.z+3,0]);if(r<5&&!q.open[j+'|'+(r+1)]&&(j+r)%3===0)PLANKS2.push([B.x+2,q.zs[r+1][0],1]);
   if(q.xs[j][1]<=5&&j>0&&!q.open[(j-1)+'|'+r]&&(j*2+r)%5===0)KEMER2.push([sx(q,j,r),B.z-4,0])}}
 for(let i=0;i<7;i++)for(let b=0;b<3;b++){const k=CH[(e?0:21)+i*3+b];ZONES[k]={x0:q.xs[i][0]-12,x1:q.xs[i][0]+12,z0:q.zs[b*2+2][0]-(b===2?14:0),z1:q.zs[b*2][0]+(b?0:14)}}}
ROOFS2.push([119.5,127.4,-91.2,-68],[110.5,127.4,-120.8,-96.2],[110.5,127.4,-147,-125.8],[110.5,127.4,-183,-152],[97,110.5,-183,-175],[89,276,-196,-188]);
export const zoneAt=(x,z)=>{const e=x>60,q=SIDE[e?0:1];let i=0,b=1e9;q.xs.forEach(([X],n)=>{const d=Math.abs(X-x);if(d<b){b=d;i=n}});const r=z>q.zs[2][0]?0:z>q.zs[4][0]?1:2;return CH[(e?0:21)+i*3+r]};
// carts of hay, never in a doorway: in squares and at the wide streets
for(const[k,dx,dz]of[['post',-6,-8],['wire',6,8],['garden',-6,9],['spring',5,-7],['bath',7,9],['fire',-6,-8],['coffee',6,7],['oven',-6,-6],['orchard',6,8],['mansion',-7,11]])HIDES2.push([SQ[k].x+dx,SQ[k].z+dz]);
export function outer(h){
 const{T,box,cyl,ball,place,KW,way,obst,gh,rnd,R,pick,ribbon,crown,solid,crate,barrel,cart,stall,pot,wash,vine,light,prop,setZone,ROOF,grp,THREE,cv,tex,patch,plane}=h;
 const Zn=(x,z)=>setZone(zoneAt(x,z));let n0=0,c0=0;const Y=gh;
 const WS=[0xf0dcb8,0xe2b99a,0xd3a08c,0xbfcabb,0xe8d4bd,0xc3cad6,0xe6c07e,0xd9b9b4,0xcdbb9c],WT=[0xc98f5c,0xa8714e,0xdcc294,0x93a596,0xb8705a,0x8f8274,0xcfae86,0x7f9aa0,0xb59a4e,0xa85f4c];
 const KD={ter1:['home','cake','tail'],ter2:['sofa','home'],ter3:['press','groc','home'],ter4:['book','farm','foto','home'],ahsap1:['home','sofa'],ahsap2:['sofa','home'],ahsap3:['groc','cafe','tail'],konak:['sofa']},ORD=['ter1','ter3','ter4','ter2','ter4','ter1','ter2','ter3'],WOR=['ahsap1','ahsap3','ahsap2','ahsap1','ahsap2','ahsap3','ahsap1'];
 const put=(n,x,z,ry,w)=>{Zn(x-Math.sin(ry)*4,z-Math.cos(ry)*4);const wood=n==='ter2'||/ahsap|konak/.test(n);place(n,T(x,Y(z),z,ry),w,wood?WT[(n0*3+1)%10]:WS[(n0*4)%9],[0,2,4,3,1][n0%5]);n0++;
  const U={ter1:[[2.1,6.8,.42]],ter2:[[-1.7,6.7,.42]],ter3:[[-1.9,4.1,.42],[2.1,6.6,.62]],ter4:[[1.8,6.9,.42]]}[n];if(U)for(const[u,v,q]of U){const a=new THREE.Vector3(u*w/KW[n],0,-v).applyMatrix4(T(x,0,z,ry));obst.push({x:a.x,z:a.z,hx:q,hz:q,y0:Y(z)+ROOF-.2,y1:Y(z)+ROOF+1.9,up:1})}
  const L=KD[n];if(L)way(n,T(x,0,z,ry),w,L[c0++%L.length])};
 const run=(L0,fix,a,b,ry,along)=>{const L=[];let q=0;while(b-a-q>2.6){const n=L0[(n0+L.length)%L0.length],w=KW[n];if(q+w>b-a+1.6&&L.length)break;L.push(n);q+=w}const k=(b-a)/q;let u=a;for(const n of L){const w=KW[n]*k;along?put(n,fix,u+w/2,ry,w):put(n,u+w/2,fix,ry,w);u+=w}};
 const gable=(xa,xb,z,ry)=>{const n=Math.max(1,Math.round((xb-xa)/8.6)),w=(xb-xa)/n;for(let i=0;i<n;i++){const x=xa+(i+.5)*w;Zn(x,z);place('flanks',T(x,Y(z),z+(ry?-.02:.02),ry),w,WS[(n0++*5)%9],5,.62)}};
 const wall=(xa,xb,z,ry)=>{const n=Math.max(1,Math.round((xb-xa)/5.6)),w=(xb-xa)/n;for(let i=0;i<n;i++){const x=xa+(i+.5)*w;Zn(x,z);place('bahce',T(x,Y(z),z,ry),w,WS[(n0++*2)%9])}};
 const vwall=(x,za,zb,ry)=>{const n=Math.max(1,Math.round((zb-za)/5.6)),w=(zb-za)/n;for(let i=0;i<n;i++){const z=za+(i+.5)*w;Zn(x,z);place('bahce',T(x,Y(z),z,ry),w,WS[(n0++*2)%9])}};
 // ---- blocks
 for(const B of blocks){const{e,x0,x1,z0,z1,k}=B;if(k)continue;
  if(e){run(ORD,x0,z0,z1,-E,1);run(ORD,x1,z0,z1,E,1);gable(x0,x1,z1,0);gable(x0,x1,z0,Math.PI);if(x1-x0>16.1)for(let z=z1-3;z>z0;z-=6){Zn(B.x,z);const l=Math.min(6,z-z0+3);box('ash',x1-x0-15.8,3,l,B.x,Y(z)+ROOF-3,z+3-l/2,0xa89a88)}
   const dz=B.z+((B.j+B.r)%2?5:-1);Zn(B.x,dz);if((B.j+B.r)%2){place('deck',T(B.x,Y(dz)+ROOF,dz,0),5);for(const u of[-2.4,0,2.4])for(const v of[.1,3.3])obst.push({x:B.x+u,z:dz-v,r:.07,y0:Y(dz)+ROOF-.2,y1:Y(dz)+ROOF+2.3,up:1})}}
  else{run(WOR,x0,z0,z1,-E,1);run(WOR,x1,z0,z1,E,1);wall(x0+8.4,x1-8.4,z1,0);wall(x0+8.4,x1-8.4,z0,Math.PI);if((B.j+B.r)%2){Zn(B.x,z1-4);plane(B.x,z1-3.6,7.5)}}}
 // ---- the rims of both quarters
 const[P,Q]=SIDE;
 for(const q of SIDE){const e=q.s>0,o=e?ORD:WOR,N=q.zs[0][0]+q.zs[0][1]/2,S=q.zs[6][0]-q.zs[6][1]/2;
  for(let r=0;r<6;r++){const a=q.zs[r+1][0]+q.zs[r+1][1]/2,b=q.zs[r][0]-q.zs[r][1]/2;if(e){run(o,sx(q,6,r)+q.xs[6][1]/2,a,b,-E,1);run(o,sx(q,0,r)-q.xs[0][1]/2,a,b,E,1)}else{run(o,sx(q,6,r)-q.xs[6][1]/2,a,b,E,1);run(o,sx(q,0,r)+q.xs[0][1]/2,a,b,-E,1)}}
  const xa=Math.min(q.xs[0][0],q.xs[6][0])-3,xb=Math.max(q.xs[0][0],q.xs[6][0])+3;if(e){run(o,N,xa-6,xb+6,Math.PI,0);run(o,S,89,xb+6,0,0)}else{run(o,N,xa-6,-36,Math.PI,0);run(o,S,xa-6,-24,0,0)}
  for(let r=0;r<7;r++){const[z,w]=q.zs[r],x=e?xb:xa;put(e?'ter2':'ahsap1',x,z,e?-E:E,w+1);if(!(e&&r>=3)&&!(!e&&(r<2||r===6)))put(e?'ter2':'ahsap1',e?xa:xb,z,e?E:-E,w+1)}}
 // the lanes that lead over from the old quarters
 for(const[a,b]of[[-91.2,-96.2],[-120.8,-125.8],[-147,-152]]){gable(110.5,127.4,a,Math.PI);gable(110.5,127.4,b,0)}run(ORD,-183,97,127.4,Math.PI,0);wall(-56.9,-34,-52.4,Math.PI);run(WOR,-56.8,-56.9,-33,0,0);wall(-56.9,-33,-23,0);run(WOR,-181.1,-56.9,-24,Math.PI,0);
 for(const x of[-21.4])for(const z of[-179.6,-187.7]){Zn(x,z);place('gwall',T(x,Y(z),z,E),z<-181?3.4:2.6)}
 // ---- streets: paving, gutters, lamps, washing, what people leave at their doors
 for(const q of SIDE){const e=q.s>0;for(let i=0;i<7;i++)for(let r=0;r<6;r++){const x=sx(q,i,r),w=q.xs[i][1]/2,a=q.zs[r][0]+q.zs[r][1]/2,b=q.zs[r+1][0]-q.zs[r+1][1]/2,m=(a+b)/2;Zn(x,m);ribbon('pave',a,b,()=>x-.28,()=>x+.28,.012,0xa9a196,1.1);for(const s of[-1,1])ribbon('pave',a,b,()=>x+s*(w-.42)-.4,()=>x+s*(w-.42)+.4,.02,e?0xcfc5b6:0xb7b0a2,1.6);
   const sq=(s)=>{const j=e?(s<0?i-1:i):(s<0?i:i-1);return q.open[j+'|'+r]},za=q.zs[r][0]-q.zs[r][1]/2-1.6,zb=q.zs[r+1][0]+q.zs[r+1][1]/2+1.6;let t=0;
   for(let z=za-2;z>zb;z-=R(3.4,4.6)){const s=t++%2?1:-1;if(sq(s))continue;const X=x+s*(w-.5),v=Math.floor(rnd()*9);Zn(x,z);if(v<3)pot(X,z,R(.26,.4),pick([0xd8465a,0xf0e6d8,0xe58a3a,0xc05a9a]));else if(v<5)barrel(X,z);else if(v<6)crate(X-s*.1,z,.95,1+(t%2));else if(v<8)vine(x+s*(w-.06),z,R(4,6),1);else{prop('wicker_basket_01',X,Y(z),z,rnd()*6,1.5)}}
   for(const f of[.27,.72]){const z=za+(zb-za)*f,s=(i+r+(f>.5?1:0))%2?1:-1;if(!sq(s)){Zn(x,z);light(x+s*w,z,-s,0,2.9,.95)}}
   if(!sq(1)&&!sq(-1)&&(i+r)%3!==1){Zn(x,m+3);wash(x-w+.1,x+w-.1,m+3+R(-2,2),R(5,6),4)}
   if(e&&i===2&&(r===3||r===2))for(let z=za-1;z-4.2>zb;z-=4.2){Zn(x,z);place('bazar',T(x,Y(z),z,0),6);if(Math.round(z)%3===0)stall(x+(Math.round(z)%2?1:-1)*1.55,z-2,pick([0x9c3329,0x2f6a5c,0xc09a48,0x2f5f8a]))}}
  q.zs.forEach(([z,w],r)=>{const xa=Math.min(q.xs[0][0],q.xs[6][0])-3,xb=Math.max(q.xs[0][0],q.xs[6][0])+3;for(let i=0;i<6;i++){const a=Math.min(q.xs[i][0],q.xs[i+1][0]),b=a+Math.abs(q.xs[i][0]-q.xs[i+1][0]),m=(a+b)/2;Zn(m,z);ribbon('pave',z+w/2,z-w/2,()=>a,()=>b,.011,e?0xd2c6b2:0xb9b09f,1.4);const s=(i+r)%2?1:-1,j=i,up=q.open[j+'|'+(r-1)],dn=q.open[j+'|'+r];if(!(s>0?up:dn)&&r>0&&r<6||s>0&&r===0||s<0&&r===6)light(m+3,z+s*w/2,0,-s,2.9,.95);
    if(!(s>0?dn:up)){const Z=z-s*(w/2-.55);if((i*3+r)%4===1&&w>4.3)barrel(m-4,Z);else if((i*3+r)%4===2)pot(m-3,Z,.38);else if((i+r)%4===3)crate(m-5,Z,1)}}void xa;void xb})}
 for(const[x,z]of KEMER2){Zn(x,z);place('kemer',T(x,Y(z),z+2.1,0),5.4,WT[n0++%10]);h.lamps.push([x,Y(z)+3,z])}
 for(const[x,z,a]of PLANKS2){Zn(x,z);place('plank',T(x,Y(z)+ROOF+.02,z,a?E:0),5.8)}for(const[x,z,nx,nz]of LADDERS2){Zn(x,z);place('ladder',T(x,Y(z),z,Math.atan2(nx,nz)),1)}
 // ---- the squares
 const S=SQ,at=(n,x,z,ry,w,c)=>{Zn(x,z);place(n,T(x,Y(z),z,ry),w,c)},tree=(x,z,q=8)=>{Zn(x,z);plane(x,z,q);obst.push({x,z,r:.42,y0:Y(z)-1,y1:Y(z)+4})},bench=(x,z,a)=>{Zn(x,z);prop('painted_wooden_bench',x,Y(z),z,a,1.15);const f=Math.abs(Math.sin(a))>.5;solid(x,z,f?.7:1.7,f?1.7:.7,.9)},floorS=(q,c)=>{Zn(q.x,q.z);ribbon('pave',q.z1,q.z0,()=>q.x0,()=>q.x1,.013,c,1.5)};
 const spring=(x,z,ry)=>{at('cesme',x,z,ry,undefined,0xffffff);const c=Math.cos(ry),s=Math.sin(ry);solid(x-s*.7,z-c*.7,Math.abs(c)>.5?3.9:2.0,Math.abs(c)>.5?2.0:3.9,4)};
 for(const k in S)if(k!=='mansion'&&k!=='orchard')floorS(S[k],S[k].x>0?0xd6cab6:0xb9b1a0);
 {const q=S.post;at('karakol',q.x,q.z+3.5,Math.PI,undefined,0xefe7d6);way('konak',T(q.x,0,q.z+1.4,Math.PI),1,'karak');solid(q.x,q.z+7.5,9.2,8.2,9);solid(q.x,q.z+2.4,5.2,2.3,.5);spring(q.x+6.6,q.z0+6,-E);tree(q.x-6.5,q.z+4,8);tree(q.x+6.8,q.z+10,7);bench(q.x-6.8,q.z-2,E);crate(q.x+3.6,q.z0+3,1.1,2);for(const s of[-1,1])light(q.x+s*3.2,q.z+3.4,0,-1,2.6)}
 {const q=S.court;const n=5,L=(q.z1-q.z0)/n;for(let i=0;i<n;i++){const z=q.z0+(i+.5)*L;at('dukkan',q.x0+4.6,z,E,L,WS[i]);at('dukkan',q.x1-4.6,z,-E,L,WS[i+3]);if(i%2){light(q.x0+4.6,z+L/2,1,0,3);light(q.x1-4.6,z-L/2,-1,0,3)}}
  for(const e of[-1,1])for(let z=q.z0+1.4;z<q.z1-1;z+=2.6){const X=q.x+e*((q.x1-q.x0)/2+.06);Zn(X,z);vine(X,z,R(2.6,4.4),1);if(Math.floor(z)%3===0)crate(X+e*.5,z,.9,1+(Math.floor(z)%2?1:0))}Zn(q.x,q.z);
  spring(q.x,q.z,0);stall(q.x-1.5,q.z+6.5,0x9c3329);stall(q.x+1.6,q.z-7,0xc09a48);for(let i=0;i<5;i++)prop('wicker_basket_01',q.x-3+i*.7,Y(q.z+9),q.z+9.4,rnd()*6,1.7);barrel(q.x+3.4,q.z+9)}
 {const q=S.wire;at('ptt',q.x,q.z-2,0,undefined,0xe9dfca);way('konak',T(q.x,0,q.z-2,0),1,'post');solid(q.x,q.z-6,10.2,8.2,9);tree(q.x-7,q.z+3,8);tree(q.x+7,q.z+1,7.5);bench(q.x-3.5,q.z+6,0);bench(q.x+3.5,q.z+6,0);for(const s of[-1,1])light(q.x+s*2.4,q.z-2,0,1,2.8)}
 {const q=S.garden;for(const[x,z,h2]of[[-6,-9,9],[5.5,-8,8],[-5,2,8.5],[6,4,9],[0,11,8]])tree(q.x+x,q.z+z,h2);spring(q.x,q.z-3,0);bench(q.x-3,q.z+4,0);bench(q.x+3,q.z+4,0);at('cardak',q.x,q.z0+6.5,0,undefined);for(const[x,z]of[[-2.4,-.1],[0,-.1],[2.4,-.1],[-2.4,-3.9],[0,-3.9],[2.4,-3.9]])obst.push({x:q.x+x,z:q.z0+6.5+z,r:.12,y0:Y(q.z)-1,y1:Y(q.z)+3});for(let i=0;i<8;i++)pot(q.x-6+i*1.7,q.z1-2,.36,pick([0xd8465a,0xf0e6d8,0xe9a0b0]))}
 {const q=S.bath;at('hamam',q.x,q.z+1,0,undefined,0xeee2cc);way('konak',T(q.x,0,q.z+1.3,0),1,'bath');solid(q.x,q.z-4.4,15,11,8);tree(q.x-6,q.z1-5,7.5);bench(q.x+4,q.z1-4,0);for(let i=0;i<9;i++)prop('wicker_basket_02',q.x-5+i,Y(q.z1-8),q.z1-8.6,rnd()*6,1.4)}
 {const q=S.spring;spring(q.x,q.z+5,Math.PI);tree(q.x-5.5,q.z-4,9.5);tree(q.x+5.5,q.z+2,8);bench(q.x-5.5,q.z+4,E);stall(q.x+4,q.z-3,0x2f6a5c);barrel(q.x-2,q.z-6.5);at('well',q.x-1,q.z-3,0,1);obst.push({x:q.x-1,z:q.z-3,r:1.05,y0:Y(q.z)-1,y1:Y(q.z)+.9})}
 {const q=S.mosque;at('masjid',q.x,q.z-1,0,undefined,0xeee2cc);way('konak',T(q.x-1.25,0,q.z-1,0),1,'masj');solid(q.x,q.z-6.2,10,10,8);spring(q.x-6.8,q.z+5,E);tree(q.x+6.5,q.z+6,9.5);tree(q.x-7,q.z-4,7);bench(q.x+4,q.z+8,0)}
 {const q=S.fire;at('kule',q.x,q.z+1,0,undefined,0xb98a5c);way('konak',T(q.x,0,q.z+1.4,0),1,'kule');solid(q.x,q.z-2,6.2,6.2,18);tree(q.x-7,q.z+5,7.5);bench(q.x+5.5,q.z+4,-E);barrel(q.x+3.6,q.z+.4);barrel(q.x+3.6,q.z-.6);barrel(q.x-3.6,q.z+.2);spring(q.x+6.6,q.z-7,-E);cart(q.x+3,q.z+8)}
 {const q=S.mansion;Zn(q.x,q.z);at('konak',q.x,q.z-1,0,undefined,0xb8604a);solid(q.x,q.z-6,12,10.2,9);way('konak',T(q.x,0,q.z-1,0),12,'sofa');for(const[x,z,h2]of[[-7,6,8],[6.5,7,9],[-7.4,-5,7],[7.5,-7,7.5]])tree(q.x+x,q.z+z,h2);for(let i=0;i<8;i++)pot(q.x-5.4+i*1.55,q.z+.5+(i>2&&i<5?3:0),.4,pick([0xd8465a,0xe9a0b0,0xf0e6d8]));bench(q.x-3.5,q.z+6,0)}
 {const q=S.coffee;for(const[x,z]of[[-3.4,7],[3.4,1],[-3.4,-4]]){at('cardak',q.x+x,q.z+z,0,undefined);for(const a of[-2.4,0,2.4])for(const b of[-.1,-3.9])obst.push({x:q.x+x+a,z:q.z+z+b,r:.12,y0:Y(q.z)-1,y1:Y(q.z)+3});light(q.x+x,q.z+z-2,0,1,2.4)}tree(q.x+6.6,q.z+7,9);stall(q.x+5,q.z-7,0xc09a48)}
 {const q=S.oven;at('firin',q.x,q.z+1,0,undefined,0xc98a6a);solid(q.x,q.z-.5,3.4,3.4,3);solid(q.x+2.2,q.z,.9,2.4,.9);at('firin',q.x-5,q.z+3,E,undefined,0xb87a5a);solid(q.x-6.5,q.z+3,3.4,3.4,3);h.lamps.push([q.x,Y(q.z)+1.6,q.z+2],[q.x-4,Y(q.z)+1.6,q.z+3]);for(let i=0;i<6;i++)crate(q.x+5.6,q.z-6+i*1.15,1,1+i%2);tree(q.x+6,q.z+6,7);cart(q.x+1,q.z-7)}
 {const q=S.orchard;for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2||i===0)tree(q.x-6.6+i*4.4,q.z-8+j*5.2,5.2+((i*3+j)%3)*.6);at('well',q.x-.6,q.z+1,.3,1);obst.push({x:q.x-.6,z:q.z+1,r:1.05,y0:Y(q.z)-1,y1:Y(q.z)+.9});bench(q.x+2.6,q.z+3,0);for(let i=0;i<5;i++)prop('wicker_basket_01',q.x+3+i*.8,Y(q.z),q.z-3.4,rnd()*6,1.6)}
 // shop signs, one set of pictures for all
 const TR=[['ՈՍԿԵՐԻՉ','ORFÈVRE'],['ԺԱՄԱԳՈՐԾ','HORLOGER'],['ՏՊԱՐԱՆ','IMPRIMERIE'],['ԴԵՐՁԱԿ','TAILLEUR'],['ԿՕՇԿԱԿԱՐ','CORDONNIER'],['ԳՐԱՏՈՒՆ','LIBRAIRIE'],['ՀԱՑԱԳՈՐԾ','BOULANGER'],['ԴԱՐԲԻՆ','FORGERON'],['ԼՈՒՍԱՆԿԱՐԻՉ','PHOTOGRAPHE'],['ԴԵՂԱՐԱՆ','PHARMACIE']],BG=['#5c1c18','#17382f','#1b2c50','#3a2414'];
 const mat=(L,bg,w)=>{const[c,g]=cv(768,w);g.fillStyle=bg;g.fillRect(0,0,768,w);g.strokeStyle='#d9b464';g.lineWidth=6;g.strokeRect(9,9,750,w-18);g.fillStyle='#f0d79a';g.textAlign='center';g.textBaseline='middle';L.forEach(([t,f,k])=>{g.font=f;g.fillText(t,384,w*k,700)});return patch(new THREE.MeshStandardMaterial({map:tex(c,1,0),roughness:.6}),.4)};
 const M=TR.map((t,i)=>mat([[t[0],"700 88px 'Noto Serif Armenian',Sylfaen,serif",.36],[t[1],'56px Federo,serif',.78]],BG[i%4],176)),G=new THREE.PlaneGeometry(2.7,.62),sign=(x,y,z,ry,m,g=G,w=2.7,q=.62)=>{const k=zoneAt(x,z),o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.y=ry;grp(k).add(o);setZone(k);box('plank',w+.12,q+.12,.05,0,-q/2-.06,-.04,0x4a3222,T(x,y,z,ry))};let t=0;
 for(const q of SIDE){const e=q.s>0;for(let i=0;i<7;i++)for(let r=0;r<6;r++){if((i*3+r)%2)continue;const s=(i+r)%4<2?1:-1,j=e?(s<0?i-1:i):(s<0?i:i-1);if(q.open[j+'|'+r])continue;const x=sx(q,i,r)+s*(q.xs[i][1]/2-(e?.32:.95)),z=(q.zs[r][0]+q.zs[r+1][0])/2-2;sign(x,Y(z)+(e?3.42:3.2),z,-s*E,M[t++%10])}}
 const G2=new THREE.PlaneGeometry(4.4,.8);sign(S.wire.x,Y(S.wire.z)+4.9+.2,S.wire.z-1.72,0,mat([['POSTES ET TÉLÉGRAPHES','58px Federo,serif',.36],['ՆԱՄԱԿԱՏՈՒՆ · ՀԵՌԱԳԻՐ',"600 44px 'Noto Serif Armenian',Sylfaen,serif",.76]],'#17382f',140),G2,4.4,.8);
 setZone('')}
