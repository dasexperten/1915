// Where to hide: finds places behind crates, carts, walls and pillars from which a man can shoot and get down again.
import {obst,cx,wid,base} from './city.js';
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
  // the way there: straight on, or round the nearest corner of whatever stands between
  function way(p,x,z){const L=Math.hypot(x-p.x,z-p.z);if(L<.6)return V2(x,z);const ux=(x-p.x)/L,uz=(z-p.z)/L;let hit=null,ht=L;
    for(const o of obst){if(o.up)continue;const m=.4,hx=(o.r||o.hx)+m,hz=(o.r||o.hz)+m;if(Math.abs(o.x-p.x)>hx+L||Math.abs(o.z-p.z)>hz+L)continue;if(Math.abs(p.x-o.x)<hx-.03&&Math.abs(p.z-o.z)<hz-.03||Math.abs(x-o.x)<hx&&Math.abs(z-o.z)<hz)continue;
      let t0=0,t1=ht;for(const[s,v,c,h]of[[p.x,ux,o.x,hx],[p.z,uz,o.z,hz]]){if(Math.abs(v)<1e-5){if(Math.abs(s-c)>=h)t1=-1;continue}let q=(c-h-s)/v,w=(c+h-s)/v;if(q>w)[q,w]=[w,q];t0=Math.max(t0,q);t1=Math.min(t1,w)}if(t0<t1&&t0<ht){ht=t0;hit=o}}
    if(!hit)return V2(x,z);const hx=(hit.r||hit.hx)+.55,hz=(hit.r||hit.hz)+.55;let b=null,bs=1e9;for(const sx of[-1,1])for(const sz of[-1,1]){const cX=hit.x+sx*hx,cZ=hit.z+sz*hz;if(Math.hypot(cX-p.x,cZ-p.z)<.3||!free(cX,cZ,.3))continue;const s=Math.hypot(cX-p.x,cZ-p.z)+Math.hypot(x-cX,z-cZ);if(s<bs){bs=s;b=V2(cX,cZ)}}return b||V2(x,z)}
  return{find,way,safe,free,line}}
