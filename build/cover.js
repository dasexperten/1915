// Where to hide: finds places behind crates, carts, walls and pillars from which a man can shoot and get down again.
import {obst,cx,wid,base,LANES,QUAY,Z0} from './city.js';
const V2=(x,z)=>({x,z});
export function makeCover(THREE,{inside,cast}){const a=new THREE.Vector3(),d=new THREE.Vector3();
  const free=(x,z,m=.36)=>{if(!inside(x,z,.42))return false;for(const o of obst){if(o.up)continue;const dx=Math.abs(x-o.x),dz=Math.abs(z-o.z);if(o.r?Math.hypot(dx,dz)<o.r+m:dx<o.hx+m&&dz<o.hz+m)return false}return true};
  // how far a line from (x, height above the ground, z) gets towards a man standing at T; Infinity when nothing is in the way
  const line=(x,h,z,T,th=1.25)=>{a.set(x,base(x,z)+h,z);d.set(T.x,base(T.x,T.z)+th,T.z).sub(a);const L=d.length();if(L<.1)return Infinity;d.divideScalar(L);const c=cast(a,d,L);return c>=L-.35?Infinity:c};
  const safe=(c,T)=>line(c.x,c.low?.8:1.3,c.z,T)<2.8;
  function find(p,T,{want=14,max=24,avoid=[],near=5,side=0}={}){let best=null,bs=1e9;
    for(const o of obst){if(o.up||o.r>3||o.y1-o.y0>30)continue;const hx=o.r||o.hx,hz=o.r||o.hz;if(Math.abs(o.x-p.x)>max+hx||Math.abs(o.z-p.z)>max+hz)continue;const h=o.y1-base(o.x,o.z);if(h<.72)continue;
      const C=[],m=.52;if(o.r){const x=o.x-T.x,z=o.z-T.z,l=Math.hypot(x,z)||1;C.push(V2(o.x+x/l*(o.r+m),o.z+z/l*(o.r+m)))}
      else{const along=(v,c,q)=>q<1.1?c:Math.min(c+q-.35,Math.max(c-q+.35,v));if(T.x>o.x+hx)C.push(V2(o.x-hx-m,along(p.z,o.z,hz)));if(T.x<o.x-hx)C.push(V2(o.x+hx+m,along(p.z,o.z,hz)));if(T.z>o.z+hz)C.push(V2(along(p.x,o.x,hx),o.z-hz-m));if(T.z<o.z-hz)C.push(V2(along(p.x,o.x,hx),o.z+hz+m))}
      for(const q of C){const D=Math.hypot(q.x-T.x,q.z-T.z),go=Math.hypot(q.x-p.x,q.z-p.z);if(D<near||go>max||!free(q.x,q.z))continue;
        let s=go*.9+Math.abs(D-want)*1.05+Math.random()*2.5;if(avoid.some(v=>v&&Math.hypot(v.x-q.x,v.z-q.z)<1.5))continue;
        if(side){const A=Math.atan2(p.x-T.x,p.z-T.z);let w=Math.atan2(q.x-T.x,q.z-T.z)-A;w=Math.atan2(Math.sin(w),Math.cos(w));s-=Math.min(1.2,Math.abs(w))*9}   // going round: a new angle is worth a longer way
        if(s>=bs)continue;const low=h<1.5;q.low=low;if(!safe(q,T))continue;
        // from here he must also be able to shoot: standing up, or one step to the side
        let k=null;if(low&&line(q.x,1.6,q.z,T)===Infinity)k=q;else{const ux=(T.x-q.x)/D,uz=(T.z-q.z)/D;for(let r=.7;r<2.3&&!k;r+=.4)for(const e of Math.random()<.5?[1,-1]:[-1,1]){const x=q.x-uz*e*r,z=q.z+ux*e*r;if(free(x,z,.3)&&line(x,1.55,z,T)===Infinity){k=V2(x,z);break}}}
        if(!k)continue;bs=s;best={x:q.x,z:q.z,px:k.x,pz:k.z,low,tx:T.x,tz:T.z}}}
    return best}
  // the map of the streets in squares of half a metre, 1 where one can walk; the same as in town.gd
  const SQ=.5,sq=v=>Math.floor(v/SQ),mid=i=>(i+.5)*SQ,G=(()=>{const A=LANES.filter(L=>L.x0<330),mn=Math.min,mx=Math.max,i0=sq(mn(-60,...A.map(L=>L.x0))),i1=sq(mx(60,...A.map(L=>L.x1))),k0=sq(mn(QUAY,...A.map(L=>L.z0))),k1=sq(mx(Z0,...A.map(L=>L.z1))),w=i1-i0+1,h=k1-k0+1,m=new Uint8Array(w*h),r=.4;
    const set=(a,b,c,d,v)=>{for(let k=mx(c,k0);k<=mn(d,k1);k++)for(let i=mx(a,i0);i<=mn(b,i1);i++)m[(k-k0)*w+i-i0]=v};
    const fill=(x0,x1,z0,z1,v)=>set(Math.ceil(x0/SQ-.5),Math.floor(x1/SQ-.5),Math.ceil(z0/SQ-.5),Math.floor(z1/SQ-.5),v),some=(a,b)=>{const i=Math.ceil(a/SQ-.5),j=Math.floor(b/SQ-.5);if(i<=j)return[i,j];const k=sq(a+.02);return[k,mx(k,sq(b-.02))]},meet=(x0,x1,z0,z1)=>{if(x0<=x1&&z0<=z1)set(...some(x0,x1),...some(z0,z1),1)};
    for(const L of A)fill(L.x0+r,L.x1-r,L.z0+r,L.z1-r,1);for(let k=sq(QUAY);k<sq(Z0);k++){const z=mid(k);if(z<Z0-1&&z>QUAY+1)fill(cx(z)-wid(z,-1)+r,cx(z)+wid(z,1)-r,z-.1,z+.1,1)}
    // where two streets meet the opening can be narrower than a square: then open the squares it touches
    A.forEach((a,n)=>{for(let j=n+1;j<A.length;j++){const b=A[j];meet(mx(a.x0,b.x0)+r,mn(a.x1,b.x1)-r,mx(a.z0,b.z0)+r,mn(a.z1,b.z1)-r)}if(a.x0<60&&a.x1>-60)for(let k=sq(mx(a.z0+r,QUAY+1));k<=sq(mn(a.z1-r,Z0-1));k++){const z=mid(k);meet(mx(a.x0,cx(z)-wid(z,-1))+r,mn(a.x1,cx(z)+wid(z,1))-r,z-.1,z+.1)}});
    for(const o of obst){if(o.move)continue;o.still=1;if(o.up)continue;const g=.33;if(!o.r)fill(o.x-o.hx-g,o.x+o.hx+g,o.z-o.hz-g,o.z+o.hz+g,0);else for(let k=sq(o.z-o.r-g);k<=sq(o.z+o.r+g);k++){const z=mid(k),q=(o.r+g)**2-(z-o.z)**2;if(q>0)fill(o.x-Math.sqrt(q),o.x+Math.sqrt(q),z-.1,z+.1,0)}}
    // squares cut off from the streets lead nowhere: only the largest piece stays open. One steps as in path()
    const own=new Int32Array(w*h),size=[0];for(let c=0;c<w*h;c++){if(!m[c]||own[c])continue;const n=size.length,S=[c];own[c]=n;size.push(0);while(S.length){const q=S.pop(),i=q%w;size[n]++;for(const[e,ok]of[[q-1,i>0],[q+1,i<w-1],[q-w,q>=w],[q+w,q+w<w*h]])if(ok&&m[e]&&!own[e]){own[e]=n;S.push(e)}}}const top=size.indexOf(Math.max(...size));for(let c=0;c<w*h;c++)if(own[c]!==top)m[c]=0;
    return{i0,k0,w,h,m,g:new Float32Array(w*h),from:new Int32Array(w*h),seen:new Uint32Array(w*h),run:0}})();
  const at=(x,z)=>{const i=sq(x)-G.i0,k=sq(z)-G.k0;return i<0||k<0||i>=G.w||k>=G.h?-1:k*G.w+i},open=(x,z)=>{const c=at(x,z);return c>=0&&G.m[c]===1},X=c=>mid(c%G.w+G.i0),Z=c=>mid(Math.floor(c/G.w)+G.k0);
  // the tram shuts the squares it stands on and opens them again behind it
  let tram=null,tz=1e9,shut=[];const rails=()=>{tram=tram||obst.find(o=>o.move);if(!tram||Math.abs(tram.z-tz)<.12)return;tz=tram.z;for(const c of shut)G.m[c]=1;shut=[];tram.still=1;const g=.33,x1=tram.x+tram.hx+g,z1=tram.z+tram.hz+g;
    for(let i=Math.ceil((tram.x-tram.hx-g)/SQ-.5);mid(i)<=x1;i++)for(let k=Math.ceil((tz-tram.hz-g)/SQ-.5);mid(k)<=z1;k++){const c=at(mid(i),mid(k));if(c>=0&&G.m[c]){G.m[c]=0;shut.push(c)}}};
  const sees=(x0,z0,x1,z1,r)=>{const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/.6);for(let i=1;i<n;i++)if(!inside(x0+(x1-x0)*i/n,z0+(z1-z0)*i/n,r))return false;return true};
  // the first step of a line: no corner of a house right before him
  const step1=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0);for(let s=.1;s<.65&&s<L;s+=.1)if(!inside(x0+(x1-x0)*s/L,z0+(z1-z0)*s/L,.17))return false;return true};
  // is the straight line free; on the map the first and the last steps do not count, he may stand close to a wall
  const line2=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0);for(let s=.5;s<L-.5;s+=.25)if(!open(x0+(x1-x0)*s/L,z0+(z1-z0)*s/L))return false;return true};
  const openNear=(x,z)=>{const c=at(x,z);if(G.m[c])return c;let b=c,bs=1e9;for(let i=-4;i<5;i++)for(let k=-4;k<5;k++){const q=at(x+i*SQ,z+k*SQ);if(q<0||!G.m[q])continue;const e=Math.hypot(X(q)-x,Z(q)-z);if(e<bs&&sees(x,z,X(q),Z(q),.2)){bs=e;b=q}}return b};
  // the shortest way over the squares; when there is none, to the nearest square he can reach
  function path(a,b){const run=++G.run,{w,h,m,g,from,seen}=G,H=[],F=[],bx=b%w,bz=Math.floor(b/w),est=c=>{const u=Math.abs(c%w-bx),v=Math.abs(Math.floor(c/w)-bz);return Math.max(u,v)+.4142*Math.min(u,v)};
    const put=(c,f)=>{let i=H.length;H.push(c);F.push(f);while(i){const j=(i-1)>>1;if(F[j]<=f)break;H[i]=H[j];F[i]=F[j];i=j}H[i]=c;F[i]=f},take=()=>{const c=H[0],e=H.pop(),f=F.pop(),n=H.length;if(n){let i=0;for(;;){let j=2*i+1;if(j>=n)break;if(j+1<n&&F[j+1]<F[j])j++;if(F[j]>=f)break;H[i]=H[j];F[i]=F[j];i=j}H[i]=e;F[i]=f}return c};
    seen[a]=run;g[a]=0;from[a]=-1;put(a,est(a));let best=a,be=est(a);for(let n=0;H.length;n++){const c=take(),i=c%w,k=Math.floor(c/w),e=est(c);if(e<be){be=e;best=c}if(c===b)break;
      for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){if(!u&&!v||i+u<0||i+u>=w||k+v<0||k+v>=h)continue;const q=c+u+v*w;if(!m[q]||u&&v&&(!m[c+u]||!m[c+v*w]))continue;const t=g[c]+(u&&v?1.4142:1);if(seen[q]===run&&g[q]<=t+.01)continue;seen[q]=run;g[q]=t;from[q]=c;put(q,t+est(q))}}
    const P=[];for(let c=best;c>=0;c=from[c])P.push(c);return P.reverse()}
  // the next point to walk to round whatever stands on the way. Who asks in every frame gets the same answer for a few frames
  const memo=new WeakMap;
  function way(p,x,z){if(Math.hypot(x-p.x,z-p.z)<.6||at(p.x,p.z)<0||at(x,z)<0)return round(p,x,z,1);/* the rooms are not on the map */rails();let qx=x,qz=z;
    if(!step1(p.x,p.z,x,z)||!line2(p.x,p.z,x,z)){const o=memo.get(p);if(o&&o.n-->0&&Math.hypot(o.x-x,o.z-z)<1.5&&Math.hypot(o.qx-p.x,o.qz-p.z)>.3){qx=o.qx;qz=o.qz}
      else{const P=path(openNear(p.x,p.z),openNear(x,z));let n=0;qx=X(P[0]);qz=Z(P[0]);for(let i=1;i<P.length;i++){if(!line2(p.x,p.z,X(P[i]),Z(P[i])))break;n=i;qx=X(P[i]);qz=Z(P[i])}if(n&&!step1(p.x,p.z,qx,qz)){n=0;qx=X(P[0]);qz=Z(P[0])}const e=Math.hypot(qx-p.x,qz-p.z);if(e<.3&&P.length>n+1&&(e<.08||!inside(qx,qz,.17)||step1(p.x,p.z,X(P[n+1]),Z(P[n+1])))){qx=X(P[n+1]);qz=Z(P[n+1])}memo.set(p,{x,z,qx,qz,n:10})}}
    return round(p,qx,qz)}
  // round the nearest corner of whatever stands between: of things that move, and in the rooms of all
  function round(p,x,z,every){const L=Math.hypot(x-p.x,z-p.z);if(L<.6)return V2(x,z);const ux=(x-p.x)/L,uz=(z-p.z)/L;let hit=null,ht=L;
    for(const o of obst){if(o.up||o.still&&!every)continue;const m=.4,hx=(o.r||o.hx)+m,hz=(o.r||o.hz)+m;if(Math.abs(o.x-p.x)>hx+L||Math.abs(o.z-p.z)>hz+L)continue;if(Math.abs(p.x-o.x)<hx-.03&&Math.abs(p.z-o.z)<hz-.03||Math.abs(x-o.x)<hx&&Math.abs(z-o.z)<hz)continue;
      let t0=0,t1=ht;for(const[s,v,c,h]of[[p.x,ux,o.x,hx],[p.z,uz,o.z,hz]]){if(Math.abs(v)<1e-5){if(Math.abs(s-c)>=h)t1=-1;continue}let q=(c-h-s)/v,w=(c+h-s)/v;if(q>w)[q,w]=[w,q];t0=Math.max(t0,q);t1=Math.min(t1,w)}if(t0<t1&&t0<ht){ht=t0;hit=o}}
    if(!hit)return V2(x,z);const hx=(hit.r||hit.hx)+.55,hz=(hit.r||hit.hz)+.55;
    // first a corner he can reach straight, then the next one if the thing still stands before him; the same as _corner in town.gd
    const t=V2(x,z),C=[],D=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z),far=(a,b)=>{const l=D(a,b);if(l<.01)return 0;let t0=0,t1=l;for(const[s,v,c,h]of[[a.x,(b.x-a.x)/l,hit.x,hx-.21],[a.z,(b.z-a.z)/l,hit.z,hz-.21]]){if(Math.abs(v)<1e-5){if(Math.abs(s-c)>=h)t1=-1;continue}const q=(c-h-s)/v,w=(c+h-s)/v;t0=Math.max(t0,Math.min(q,w));t1=Math.min(t1,Math.max(q,w))}if(t0<t1)return 1000;const k=Math.min(1,14/l);return sees(a.x,a.z,a.x+(b.x-a.x)*k,a.z+(b.z-a.z)*k,.3)?0:1000};
    for(const[u,v]of[[-1,-1],[-1,1],[1,1],[1,-1]]){const c=V2(hit.x+u*hx,hit.z+v*hz);if(free(c.x,c.z,.3))C.push(c)}let b=null,bs=3000;
    for(const c of C){if(D(c,p)<.15)continue;const s=D(c,p)+far(p,c)*3;if(s>=bs)continue;let q=D(c,t)+far(c,t);if(q>900)for(const e of C)if(e!==c)q=Math.min(q,D(c,e)+far(c,e)+D(e,t)+far(e,t));if(s+q<bs){bs=s+q;b=c}}return b||V2(x,z)}
  return{find,way,safe,free,line}}
