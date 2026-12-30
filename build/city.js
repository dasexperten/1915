// The city: a street corridor from Pera down to the Galata quay, and Stamboul across the water.
// Facing -z is south, +x is west. Everything playable is described by cx (street centre), wid (half widths) and gh (ground height).
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {patch,pbr,room,wet,ashlar,wind,tex as ptex,SKYGL,HAZE,G as HU} from './mat.js';
let seed=1915;export const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const R=(a,b)=>a+rnd()*(b-a),pick=a=>a[Math.floor(rnd()*a.length)];
const curve=(keys,smooth)=>z=>{if(z>=keys[0][0])return keys[0][1];for(let i=1;i<keys.length;i++)if(z>=keys[i][0]){let[a,p]=keys[i-1],[b,q]=keys[i],t=(z-a)/(b-a);if(smooth)t=t*t*(3-2*t);return p+(q-p)*t}return keys.at(-1)[1]};
export const cx=curve([[-55,0],[-86,-7],[-126,-7],[-155,0],[-246,0],[-275,9],[-312,0]],1);
export const gh=curve([[0,30],[-170,28],[-228,26],[-262,15],[-326,2.2],[-340,1.8]]);
export const Z0=14,QUAY=-396;
export const wid=(z,s)=>z>-90?7:z>-122?(s>0?20.4:7):z>-178?6:z>-228?22:z>-328?4.6:48;
// what feet stand on: the street, and the raised pavement along the walls
export const fl=(x,z)=>{const y=gh(z);if(!(z<20&&z>-90||z<-122&&z>-178))return y;const d=x-cx(z),e=wid(z,d<0?-1:1)-Math.abs(d),t=Math.min(1,Math.max(0,(1.76-e)/.12));return y+.14*t*t*(3-2*t)};
export const step=(x,z)=>{const y=fl(x,z);if(z>-229.8||z<-326)return y;const c=Math.round(z);return Math.abs(z-c)<.23?Math.max(y,gh(c)+.08):y};
export const obst=[];           // {x,z,hx,hz,y0,y1} or {x,z,r,y0,y1}
export const lamps=[],doors=[],flags=[];
export const TOWER={x:-8,z:-202};
export const CHURCH={x:cx(-106)+19,z:-106};

const cv=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const tex=(c,srgb=1,rep=1)=>{const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};
const speck=(g,S,n,a)=>{for(let i=0;i<n;i++){g.fillStyle=`rgba(${rnd()<.5?'0,0,0':'255,240,210'},${rnd()*a})`;g.fillRect(rnd()*S,rnd()*S,1+rnd()*5,1+rnd()*3)}};

// 4 by 4 window bays per texture; one bay is 3 m wide and 3.4 m high
function facade(kind){
  const S=1024,b=256,[c,g]=cv(S),[e,k]=cv(S);k.fillStyle='#000';k.fillRect(0,0,S,S);
  const wood=kind==='wood',brick=kind==='brick';
  g.fillStyle=wood?'#b39a7c':brick?'#a8705a':'#d8cbb2';g.fillRect(0,0,S,S);
  if(wood)for(let y=0;y<S;y+=16){g.fillStyle=`rgba(40,22,10,${.1+rnd()*.22})`;g.fillRect(0,y,S,16);g.fillStyle='rgba(20,10,4,.6)';g.fillRect(0,y,S,2);for(let i=0;i<4;i++)g.fillRect(rnd()*S,y,2,16)}
  if(brick)for(let y=0;y<S;y+=12)for(let x=(y/12%2)*14;x<S;x+=28){g.fillStyle=`rgba(${50+rnd()*60},25,15,${.15+rnd()*.35})`;g.fillRect(x+1,y+1,26,10)}
  if(!wood&&!brick)for(let y=0;y<S;y+=32){g.fillStyle='rgba(60,45,30,.16)';g.fillRect(0,y,S,2);for(let x=(y/32%2)*32;x<S;x+=64)g.fillRect(x,y,2,32)}
  speck(g,S,5000,.09);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const x=i*b,y=j*b,w=wood?92:86,h=wood?150:166,X=x+(b-w)/2,Y=y+48,lit=rnd()<.36,arch=kind==='stone';
    g.fillStyle=wood?'#e3d6bd':'#efe4cc';g.fillRect(X-13,Y-15,w+26,h+30);g.fillStyle='rgba(20,12,6,.5)';g.fillRect(X-13,Y+h+13,w+26,5);
    const shape=q=>{q.beginPath();if(arch){q.moveTo(X,Y+h);q.lineTo(X,Y+26);q.quadraticCurveTo(X+w/2,Y-20,X+w,Y+26);q.lineTo(X+w,Y+h)}else q.rect(X,Y,w,h);q.closePath()};
    const gr=g.createLinearGradient(0,Y,0,Y+h);if(lit){gr.addColorStop(0,'#ffd68a');gr.addColorStop(1,'#c9772c')}else{gr.addColorStop(0,'#33415f');gr.addColorStop(1,'#10141f')}
    shape(g);g.fillStyle=gr;g.fill();
    if(lit){shape(k);const q=k.createLinearGradient(0,Y,0,Y+h);q.addColorStop(0,'#ffbe62');q.addColorStop(1,'#8a4312');k.fillStyle=q;k.fill();
      if(rnd()<.6)for(const[q,f]of[[g,'rgba(250,228,190,.5)'],[k,'rgba(0,0,0,.45)']]){q.fillStyle=f;q.fillRect(X,Y,w*.24,h);q.fillRect(X+w*.76,Y,w*.24,h)}}
    for(const q of[g,k]){q.fillStyle=q===k?'#000':wood?'#4a3420':'#5b4a38';q.fillRect(X+w/2-3,Y,6,h);q.fillRect(X,Y+h*.34,w,5);if(wood)q.fillRect(X,Y+h*.67,w,5)}
    if(!lit&&rnd()<.6){g.fillStyle=wood?'#6b4a2c':'#51695c';for(const q of[X-4,X+w/2+2]){g.fillRect(q,Y,w/2+2,h);g.fillStyle='rgba(0,0,0,.3)';for(let l=Y+6;l<Y+h;l+=9)g.fillRect(q+5,l,w/2-8,3);g.fillStyle=wood?'#6b4a2c':'#51695c'}}
    if(wood&&lit&&rnd()<.6)for(const q of[g,k]){q.strokeStyle=q===k?'rgba(0,0,0,.9)':'#4b321d';q.lineWidth=3;for(let d=-h;d<w+h;d+=13){q.save();shape(q);q.clip();q.beginPath();q.moveTo(X+d,Y+h*.45);q.lineTo(X+d+h*.55,Y+h);q.moveTo(X+d,Y+h);q.lineTo(X+d+h*.55,Y+h*.45);q.stroke();q.restore()}}
  }
  return new THREE.MeshStandardMaterial({map:tex(c),emissiveMap:tex(e),emissive:0xffffff,emissiveIntensity:1.5,roughness:.92,vertexColors:true,bumpMap:tex(c,0),bumpScale:2});
}
function flat(S,base,fn,o={}){const[c,g]=cv(S);g.fillStyle=base;g.fillRect(0,0,S,S);fn(g,S);return new THREE.MeshStandardMaterial({map:tex(c),bumpMap:tex(c,0),bumpScale:3,roughness:.85,vertexColors:true,...o})}

export function buildCity(scene,kit,props){
  const M={
    stone:facade('stone'),wood:facade('wood'),brick:facade('brick'),
    cob:wet(pbr('cob',{b:1.1,grime:.9,rough:.85,nrm:1.4})),ash:pbr('stone',{b:1.35,grime:.7}),pave:pbr('pave',{b:1.05,grime:.8}),
    tile:pbr('roof',{s:.8,b:1.1,grime:.7}),plank:pbr('plank',{b:1.25,grime:.6}),cloth:0,
    plain:patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85}),.4),iron:patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.45})),
    glow:patch(new THREE.MeshBasicMaterial({vertexColors:true})),
    dash:patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.45,side:2})),gate:ashlar(pbr('trim',{b:1.3,grime:.9}),.45,1.15),far:patch(new THREE.MeshStandardMaterial({map:ptex('tex/far_d.jpg',1,0),emissiveMap:ptex('tex/far_e.jpg',1,0),emissive:new THREE.Color(2.3,1.8,1.25),emissiveIntensity:1.4,vertexColors:true,roughness:.9})),rail:patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.3,metalness:.8})),trim:pbr('trim',{b:1.3,grime:.85}),paint:pbr('timber',{s:1.2,b:1.9,grime:.75,nrm:1.3}),kilim:0,leafc:0,hull:pbr('boards',{s:.9,b:2.2,side:2,grime:.7}),net:0,
  };
  for(const k of['stone','wood','brick'])patch(M[k],.6);
  const leafM=new THREE.MeshStandardMaterial({map:ptex('tex/leaf.png',1,0),alphaTest:.35,side:2,vertexColors:true,roughness:.8});leafM.color.setRGB(2.1,2.15,1.35);M.leafc=wind(patch(leafM),'leaf');
  {const[c,g]=cv(256);g.strokeStyle='#cfc3a0';g.lineWidth=3;for(let i=-256;i<512;i+=16){g.beginPath();g.moveTo(i,0);g.lineTo(i+256,256);g.moveTo(i+256,0);g.lineTo(i,256);g.stroke()}M.net=patch(new THREE.MeshStandardMaterial({map:tex(c),alphaTest:.4,side:2,vertexColors:true,roughness:1}))}
  const bat={};
  const col=new THREE.Color();
  function add(m,geo,mat,color=0xffffff,mul=1){
    if(geo.index)geo=geo.toNonIndexed();if(mat)geo.applyMatrix4(mat);
    col.set(color).multiplyScalar(mul);const n=geo.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([col.r,col.g,col.b],i*3);
    geo.setAttribute('color',new THREE.BufferAttribute(a,3));geo.computeBoundingBox();
    const k=m+'|'+Math.floor(geo.boundingBox.min.z/70);(bat[k]||=[]).push(geo);
  }
  const T=(x,y,z,ry=0,rx=0,rz=0)=>new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z);
  const scaleUV=(geo,w,h,d,s)=>{const u=geo.attributes.uv,f=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let i=0;i<24;i++){const q=f[i>>2];u.setXY(i,u.getX(i)*q[0]/s,u.getY(i)*q[1]/s)}};
  // box centred on x,z with its base at y, inside frame P
  const box=(m,w,h,d,x,y,z,c,P,s=2,ry=0)=>{const g=new THREE.BoxGeometry(w,h,d);scaleUV(g,w,h,d,s);const t=T(x,y+h/2,z,ry);add(m,g,P?P.clone().multiply(t):t,c)};
  const cyl=(m,r1,r2,h,x,y,z,c,P,n=12,uv=1)=>{const g=new THREE.CylinderGeometry(r1,r2,h,n),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*uv*r2*3,u.getY(i)*uv*h/2);const t=T(x,y+h/2,z);add(m,g,P?P.clone().multiply(t):t,c)};
  const ball=(m,r,x,y,z,c,sy=1,half=0)=>{const g=new THREE.SphereGeometry(r,20,half?10:14,0,Math.PI*2,0,half?Math.PI/2:Math.PI);g.scale(1,sy,1);add(m,g,T(x,y,z),c)};
  const face=(m,w,h,d,x,y,z,c,P)=>{const g=new THREE.BoxGeometry(w,h,d),u=g.attributes.uv,ou=Math.floor(rnd()*4)/4,ov=Math.floor(rnd()*4)/4,fl=Math.max(1,Math.round(h/3.4));
    for(let i=0;i<24;i++){const f=i>>2,n=Math.max(1,Math.round((f<2?d:w)/3));if(f===2||f===3)u.setXY(i,.004,.004);else u.setXY(i,ou+u.getX(i)*n/4,ov+u.getY(i)*fl/4)}
    const t=T(x,y+h/2,z);add(m,g,P?P.clone().multiply(t):t,c)};
  // background houses: photographed fronts on all four sides, base, eaves, chimney
  const CELL={stone:[[0,0,9,14.6],[1,0,10.5,18.1],[2,0,9,18.1],[3,0,11,14.6]],wood:[[0,1,7,6.2],[1,1,7.5,9.3],[2,1,7,9.3],[3,1,8.4,9.3]]};
  const far=(kind,x,y,z,c,ry=0,S=1)=>{const L=CELL[kind],[i,j,w0,h0]=L[Math.floor(rnd()*4)],w=w0*S*R(.94,1.1),h=h0*S,d=w0*S*R(.8,1.05),P=T(x,y,z,ry),b=new THREE.BoxGeometry(w,h,d),u=b.attributes.uv;for(let q=0;q<24;q++){const f=q>>2,roof=f===2||f===3;u.setXY(q,roof?.002:(i+.004+u.getX(q)*.992)/4,roof?.002:(j+.003+u.getY(q)*.994)/2)}b.translate(0,h/2,0);add('far',b,P.clone(),c);
    const g=new THREE.BoxGeometry(w+.1,5,d+.1);g.translate(0,-2.5,0);add('plain',g,P.clone(),0x8a8074);hip(w+1.5*S,d+1.5*S,2.3*S,0,h,0,0xffffff,P);const e=new THREE.BoxGeometry(w+1.3*S,.18*S,d+1.3*S);e.translate(0,h,0);add('plain',e,P.clone(),0x5a4636);const k=new THREE.BoxGeometry(.7*S,2.2*S,.7*S);k.translate(w*R(-.3,.3),h+1.9*S,d*R(-.2,.2));add('plain',k,P.clone(),0x9a6a55);return h};
  const hip=(w,d,h,x,y,z,c,P)=>{const g=new THREE.ConeGeometry(Math.SQRT1_2,1,4,1);g.rotateY(Math.PI/4);g.scale(w,h,d);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*w,u.getY(i)*2);const t=T(x,y+h/2,z);add('tile',g,P?P.clone().multiply(t):t,c)};
  const ribbon=(m,za,zb,a,b,dy,c,s=3,st=1)=>{const p=[],uv=[],n=[];const v=(x,z)=>{p.push(x,gh(z)+dy,z);uv.push(x/s,z/s);n.push(0,1,0)};
    for(let z=za;z>zb;z-=st){const y=Math.max(z-st,zb),A=a(z),B2=b(z),C=a(y),D=b(y);v(A,z);v(B2,z);v(C,y);v(B2,z);v(D,y);v(C,y)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));add(m,g,null,c)};
  const crown=(x,y,z,rx,ry,n,c=0xffffff,S=1)=>{for(let i=0;i<n;i++){const a=rnd()*6.28,v=Math.acos(2*rnd()-1),q=Math.pow(rnd(),.35),g=new THREE.PlaneGeometry(S*R(.9,1.5),S*R(.9,1.5));add('leafc',g,T(x+Math.sin(v)*Math.cos(a)*rx*q,y+Math.cos(v)*ry*q,z+Math.sin(v)*Math.sin(a)*rx*q,rnd()*6.28,R(-.7,.5),R(-.6,.6)),c,.55+.55*q*(.5+.5*Math.cos(v)))}};
  const plane=(x,z,h=7)=>{const y=gh(z);cyl('plank',.2,.34,h*.62,x,y-.2,z,0xcfc6b0,null,10);for(let i=0;i<4;i++){const a=i*1.6+rnd(),g=new THREE.CylinderGeometry(.05,.12,h*.42,6);g.translate(0,h*.21,0);add('plank',g,T(x,y+h*.5,z,a,.7),0xcfc6b0)}crown(x,y+h*.86,z,h*.42,h*.3,150,0xffffff,1.15)};
  const solid=(x,z,w,d,h,y=gh(z))=>obst.push({x,z,hx:w/2,hz:d/2,y0:y-1,y1:y+h});

  const lampP=[],pput={};const prop=(n,x,y,z,ry=0,s=1)=>(pput[n]||=[]).push(T(x,y,z,ry).multiply(new THREE.Matrix4().makeScale(...(Array.isArray(s)?s:[s,s,s]))));
  // ---------- ground
  ribbon('cob',30,QUAY,()=>-310,()=>-60,0,0x8d8a86,3,4);ribbon('cob',30,QUAY,()=>60,()=>310,0,0x8d8a86,3,4);
  for(let x=-60;x<60;x+=20)ribbon('cob',30,QUAY,()=>x,()=>x+20,0,0xffffff,2.4,2);
  for(const s of[-1,1]){const o=(k)=>z=>cx(z)+s*(wid(z,s)-k);const a=s<0?o(-.3):o(1.7),b=s<0?o(1.7):o(-.3);
    for(const[p,q]of[[20,-90],[-122,-178]])ribbon('pave',p,q,a,b,.14,0xd9d0c2,2);
    if(s<0)for(const r of[-.72,.72]){ribbon('pave',20,-178,z=>cx(z)+r-.17,z=>cx(z)+r+.17,.010,0x9c9a98,1.1);ribbon('plain',20,-178,z=>cx(z)+r-.045,z=>cx(z)+r+.065,.018,0x1a1715);ribbon('rail',20,-178,z=>cx(z)+r-.042,z=>cx(z)+r+.016,.026,0x8d8780)}}
  for(let z=-230;z>-326;z-=1)box('pave',9.6,.5,.42,cx(z),gh(z)-.42,z,0xcfc4b2,null,2); // stepped street
  box('ash',620,6,2,0,-4,QUAY,0xb5aa98);

  // ---------- buildings
  const signs=[];
  const SIGN=[['IMPRIMERIE','ՏՊԱՐԱՆ','مطبعه'],['LIBRAIRIE','ԳՐԱՏՈՒՆ','ΒΙΒΛΙΟΠΩΛΕΙΟΝ'],['PHARMACIE','ԴԵՂԱՐԱՆ','ΦΑΡΜΑΚΕΙΟΝ'],['CAFÉ DE PÉRA','ΚΑΦΕΝΕΙΟΝ','قهوه'],['TAILLEUR','ԴԵՐՁԱԿ',''],['PÂTISSERIE','ΖΑΧΑΡΟΠΛΑΣΤΕΙΟΝ',''],['PHOTOGRAPHIE','ԼՈՒՍԱՆԿԱՐԻՉ',''],['HÔTEL','اوتل','ΞΕΝΟΔΟΧΕΙΟΝ']];
  const signTex=SIGN.map((s,i)=>{const[c,g]=cv(768,128);g.fillStyle=['#5c1c18','#17382f','#1b2c50','#3a2414'][i%4];g.fillRect(0,0,768,128);g.strokeStyle='#d9b464';g.lineWidth=5;g.strokeRect(9,9,750,110);g.fillStyle='#f0d79a';g.textAlign='center';g.textBaseline='middle';
    g.font="54px Federo,serif";g.fillText(s[0],384,46,700);g.font="600 31px 'Noto Serif Armenian',Amiri,Sylfaen,serif";g.fillText(s.slice(1).filter(Boolean).join('     '),384,95,700);return tex(c,1,0)});
  let sn=0;
  const pastel=[0xf2dfbd,0xe9c9a4,0xd9b8a8,0xc9cfc6,0xe6d6c6,0xf0e3cf,0xbfc4cf],timber=[0xd9ae7c,0xb98a66,0xe6cda0,0xa9b3a0,0xc98468,0xa8988a,0xeedcbc];
  // Buildings come from quarter.glb, modelled in Blender. One instance per lot, stretched slightly to fit.
  const KW={stone1:9,stone2:10.5,stone3:9,stone4:11,wood1:7,wood2:7.5,wood3:7,wood4:8.4,church:1,tower:1,fountain:1},put={};
  const place=(n,P,w=1,c=0xffffff,sh=5)=>{const m=P.clone().multiply(new THREE.Matrix4().makeScale(w/KW[n],1,1)),z=m.elements[14];(put[n+'|'+(z>-125?0:z>-229?1:2)]||=[]).push([m,c,sh])};
  const SHOPS=[2,2,0,4,3,1,2,4],posters=[];
  let hv=0;
  function house(P,w,fl,kind,o={}){
    hv++;const n=kind==='wood'?(fl<2?'wood1':['wood2','wood3','wood4'][hv%3]):fl>=4?['stone2','stone3'][hv%2]:['stone1','stone4'][hv%2];
    const sg=kind!=='wood'&&o.sign!==0&&rnd()<.75;
    place(n,P,w,pick(kind==='wood'?timber:kind==='brick'?[0xc98a70,0xb8786a]:pastel),sg?SHOPS[sn%8]:5);
    {const pier={stone1:1.5,stone2:0,stone3:1.5,stone4:1.83}[n];if(pier!==undefined)for(const q of pier?[-1,1]:[0])if((hv*3+q+1)%4)posters.push([P.clone().multiply(T(q*pier*w/KW[n],1.85,.035)),(hv+q+6)%6])}
    if(sg){const m=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w-2,4.6),.62),patch(new THREE.MeshStandardMaterial({map:signTex[sn%8],roughness:.6}),.5));sn++;m.applyMatrix4(P.clone().multiply(T(0,3.74,.16)));signs.push(m)}
  }
  const front=(z,s)=>{const k=(cx(z+.5)-cx(z-.5));return T(cx(z)+s*wid(z,s),gh(z),z,Math.atan2(-s,s*k))};
  const DOOR={'-30-1':1,'-721':1,'-146-1':1,'-2681':1,'-306-1':1};
  const wants=[[-30,-1,'The Garabedian family'],[-72,1,'Dr. Nersesian'],[-146,-1,'Miss Arshaluys, the teacher'],[-268,1,'The Manukian family'],[-306,-1,'Old Mihran, the poet']];
  for(const s of[-1,1]){let z=16;while(z>-326){
    if(s>0&&z<=-90&&z>-122){z=-122;continue}
    if(z<=-178&&z>-228){z-=11.2;const zc=z+5.6;if(zc>-226)house(front(zc,s),11,pick([3,4]),'stone');continue}
    if(z<=-228&&z>-247){z=-247;continue}
    const low=z<-228,w=low?R(6,8.4):R(8,11.5);let end=z-w;for(const q of[-90,-178,-328])if(z>q&&end<q)end=q;if(s>0&&z>-90&&end<-90)end=-90;
    const W=z-end,zc=(z+end)/2;if(W>3.4)house(front(zc,s),W+.25,low?(z>-275?1:2):pick(z>-122?[3,4,4]:[2,3,3]),low?'wood':z>-122?'stone':pick(['stone','brick','wood']),{bay:W-1.6});
    z=end}}
  void DOOR;
  // a street door: stone surround with pilasters and cornice, two panelled leaves, lit transom, knocker, lantern
  const portal=(P,c)=>{const S=0xe6dccb,D=0x9fb0bd,q=(m,w,h,d,x,y,z,k,u=1)=>box(m,w,h,d,x,y,z,k,P,u);
    q('trim',2.36,3.3,.14,0,-.1,.02,S);q('plain',1.56,2.8,.02,0,.1,.10,0x15110e);
    for(const e of[-1,1]){q('trim',.36,2.95,.30,e*.96,0,.16,S);q('trim',.44,.34,.38,e*.96,0,.18,S);q('trim',.40,.05,.35,e*.96,.34,.17,S);q('trim',.44,.10,.38,e*.96,2.72,.18,S);q('trim',.40,.05,.34,e*.96,2.66,.17,S);
      for(const f of[-.09,0,.09])q('trim',.035,2.1,.02,e*.96+f,.46,.315,0xcfc3b0);
      q('paint',.735,2.12,.055,e*.372,.2,.17,c);                                                                              // leaf
      for(const[y,h]of[[.34,.42],[.88,.62],[1.62,.56]]){q('paint',.50,h,.03,e*.372,y,.19,c);for(const[w,hh,x,yy]of[[.54,.03,0,-.015],[.54,.03,0,h-.015],[.03,h,-.255,0],[.03,h,.255,0]])q('paint',w,hh,.045,e*.372+x,y+yy,.195,c);q('paint',.38,h-.14,.03,e*.372,y+.07,.205,c)}
      for(const y of[.55,1.85])q('iron',.05,.22,.05,e*.735,y,.2,0x2a2724);
      {const g=new THREE.TorusGeometry(.055,.011,8,18);add('iron',g,P.clone().multiply(T(e*.372,1.52,.245)),0xc79a4a);const b2=new THREE.SphereGeometry(.026,10,8);add('iron',b2,P.clone().multiply(T(e*.372,1.575,.24)),0xc79a4a)}}
    q('paint',.06,2.12,.05,0,.2,.205,c);{const g=new THREE.SphereGeometry(.036,12,10);add('iron',g,P.clone().multiply(T(.075,1.2,.25)),0xc79a4a)}
    q('iron',1.36,.16,.012,0,.24,.235,0x8a6d3a);q('trim',1.56,.09,.16,0,2.33,.15,S);
    q('glow',1.44,.30,.02,0,2.42,.125,0xc98238);for(let i=-3;i<=3;i++)q('iron',.022,.30,.03,i*.2,2.42,.145,0x1d1c1e);q('iron',1.44,.022,.03,0,2.565,.145,0x1d1c1e);
    q('trim',2.40,.28,.34,0,2.82,.17,S);q('trim',2.52,.07,.42,0,3.10,.20,S);q('trim',2.66,.08,.52,0,3.17,.24,S);for(let i=-6;i<=6;i++)q('trim',.09,.08,.07,i*.185,3.02,.375,S);
    q('trim',2.5,.17,.62,0,.0,.34,0xcfc5b4);q('trim',1.9,.10,.95,0,-.03,.62,0xc6bbaa);q('trim',1.54,.06,.16,0,.15,.14,0xbdb2a0);
    q('plain',.20,.14,.015,1.32,1.75,.10,0x1e3f7a);q('plain',.09,.075,.018,1.32,1.78,.102,0xeae6da);
    q('iron',.05,.24,.03,-1.3,2.38,.10,D*0+0x1b1c1f);q('iron',.028,.028,.42,-1.3,2.58,.30,0x1b1c1f);{const L=P.clone().multiply(T(-1.3,2.16,.48));for(const a of[-1,1])for(const e of[-1,1])box('iron',.016,.26,.016,a*.078,.0,e*.078,0x1b1c1f,L);box('iron',.19,.025,.19,0,-.02,0,0x1b1c1f,L);const g=new THREE.ConeGeometry(.16,.13,4);g.rotateY(Math.PI/4);add('iron',g,L.clone().multiply(T(0,.32,0)),0x1b1c1f);box('glow',.075,.13,.075,0,.03,0,0xffc06a,L);box('iron',.02,.08,.02,0,.36,0,0x1b1c1f,L)}
    const w=new THREE.Vector3(-1.3,2.25,.7).applyMatrix4(P);lamps.push([w.x,w.y,w.z])};
  for(const[z,s,name]of wants){const P=front(z,s);
    portal(P,[0x3f74a8,0x35699c,0x4a7fae,0x3b6d90,0x44749f][doors.length%5]);
    const v=new THREE.Vector3(0,1.5,.9).applyMatrix4(P);doors.push({x:v.x,y:v.y,z:v.z,name,done:0})}
  house(T(0,gh(14),Z0+3,Math.PI),16,4,'stone',{sign:0});
  for(const s of[-1,1]){house(T(s*14.5,gh(-178),-178.42,Math.PI),15.6,4,'stone',{d:9});                 // north side of the tower square
    for(let i=0;i<4;i++)house(T(s*(10.2+i*11),1.9,-328.4,Math.PI),11,3,i%2?'brick':'stone',{d:9});   // Karaköy front
    for(let i=0;i<5;i++)house(T(s*48,1.8,-334-i*12,-s*Math.PI/2),11.8,3,i%2?'stone':'brick');
    box('ash',17,1.1,.5,s*13.3,25.9,-228,0xe8dcc8);solid(s*13.3,-228,17,.6,1.1,26)}
  // hillside behind
  for(let x=-300;x<=300;x+=13)for(let z=-20;z>-386;z-=14){const X=x+R(-3,3),Zz=z+R(-3,3),a=Math.abs(X);
    if(a<(Zz<-322?66:Zz<-236?18:Zz<-170?40:34))continue;if(Zz>-236&&a<60&&Zz<-215)continue;
    const y=gh(Zz),k=Zz<-236?pick(['wood','wood','wood','stone']):pick(['wood','stone','stone']);far(k,X,y,Zz,pick(k==='wood'?timber:pastel),pick([0,0,1.57,-1.57,3.14])+R(-.12,.12));if(rnd()<.16){const x2=X+R(5.5,7)*(X<0?-1:1);cyl('plain',.05,R(1,1.5),R(8,14),x2,y,Zz+R(-4,4),0x24382c,null,9)}}

  // ---------- Galata Tower. The cone was lost in the storm of 1875 and only came back in the 1960s.
  {const{x,z}=TOWER,y=gh(z);place('tower',T(x,y,z,.9));
   obst.push({x,z,r:9.2,y0:y-2,y1:y+50});flags.push([x,y+56.4,z,4.4])}

  // ---------- Holy Trinity Armenian church courtyard
  {const x0=cx(-106),y=gh(-106),P=T(x0+24.2,y,-106,-Math.PI/2);
   place('church',P);
   for(const[a,b]of[[-90.4,-101],[-111,-121.6]]){const m=(a+b)/2,L=a-b;box('ash',.6,1.1,L,x0+7,y,m,0xf0e2ca);solid(x0+7,m,.7,L,1.1,y);for(let z=a-.3;z>b;z-=.35)box('iron',.05,1.6,.05,x0+7,y+1.1,z,0x191a20);box('iron',.07,.07,L,x0+7,y+2.6,m,0x191a20)}
   for(const z of[-101.5,-110.5]){box('ash',1.1,4.4,1.1,x0+7,y,z,0xf5e8d0);solid(x0+7,z,1.2,1.2,4.4,y);lamps.push([x0+7,y+4.9,z]);box('glow',.35,.5,.35,x0+7,y+4.5,z,0xffc873)}
   box('ash',.8,.8,10,x0+7,y+4.1,-106,0xf5e8d0);
   for(const s of[90.2,121.8])box('ash',17.5,7,.6,x0+15.6,y,-s,0xe2d3ba);
   for(const[x,z]of[[12,-94],[13,-117.5],[20,-93.5]]){cyl('plank',.16,.24,3,x0+x,y,z,0x8b7058);crown(x0+x,y+5.4,z,.95,4.6,150,0x6f8f62,.75);solid(x0+x,z,.9,.9,3,y)}
   box('plank',2.2,.9,1.1,CHURCH.x,y,CHURCH.z,0xa07a50);solid(CHURCH.x,CHURCH.z,2.2,1.1,.9,y)}

  // ---------- props
  const lamp=(x,z)=>{const y=gh(z);lampP.push([x,y,z]);box('glow',.13,.24,.13,x,y+3.42,z,0xffc873);lamps.push([x,y+3.5,z])};
  for(let z=4,s=1;z>-176;z-=15,s=-s)if(!(s>0&&z<-86&&z>-124))lamp(cx(z)+s*(wid(z,s)-1.5),z);
  for(const[x,z]of[[16,-186],[16,-216],[-19,-222],[5.4,-226.5],[-5.4,-226.5]])lamp(x,z);
  for(let z=-252,s=1;z>-322;z-=17,s=-s){const x=cx(z)+s*(wid(z,s)-.5),y=gh(z)+3.2;box('iron',.7,.06,.06,x,y+.5,z,0x222222);box('glow',.3,.42,.3,x-s*.3,y,z,0xffc06a);lamps.push([x-s*.3,y,z])}
  for(const x of[-40,-20,0,20,40]){lamp(x,-392);lamp(x+8,-336)}
  for(const[x,z]of[[5.6,-8],[-5.7,-33],[5.7,-62],[-12.4,-88.5],[4.9,-140],[-4.9,-168],[20.5,-190],[-20.5,-210]]){prop('potted_plant_02',x,gh(z)+.14,z,rnd()*6,1.25)}
  for(const[x,z,a]of[[6,-20,-1.57],[-6,-50,1.57],[13.5,-186,2.6],[19.6,-205,-1.57]]){prop('painted_wooden_bench',x,gh(z)+.12,z,a,1.15)}
  for(const[x,z]of[[3.6,-250],[-3.4,-266],[3.6,-280],[-4,-296],[2,-222.6],[9,-350]])prop('wooden_bucket_01',cx(z)+x*(z<-228&&z>-328?1:1),gh(z),z,rnd()*6);
  {const x=0,z=-40,y=gh(z)+.02;                                                                     // electric tram, running since 1914
   const red=0x8e1f1a,cream=0xe9dcc0,gold=0xd2a24a,wd=0x6b3f22,Q=(m,w,h,d,a,b,c,k)=>box(m,w,h,d,x+a,y+b,z+c,k);
   Q('iron',1.9,.22,7.6,0,.42,0,0x24252a);for(const e of[-1,1]){Q('iron',2.1,.1,.5,0,.3,e*4.75,0x24252a);Q('iron',1.5,.35,.06,0,.12,e*4.6,0x24252a)}
   Q('plain',2.2,.16,9.3,0,.72,0,0x3a2a20);Q('plain',2.22,.86,6.4,0,.86,0,red);Q('plain',2.25,.05,6.42,0,.98,0,gold);Q('plain',2.25,.05,6.42,0,1.6,0,gold);Q('plain',2.26,.09,6.44,0,1.7,0,cream);
   for(let k=-3;k<=3;k++)for(const s2 of[-1,1])Q('plain',.03,.44,.7,s2*1.12,1.08,k*.9,0x7a1814);
   Q('plank',2.0,.06,6.2,0,.9,0,0x7a5a3c);for(let k=-3;k<=3;k++)Q('plank',1.5,.5,.12,0,.95,k*.85,0x9a6a40);                       // seats seen through the windows
   for(let k=0;k<=7;k++)for(const s2 of[-1,1])Q('plain',.09,1.05,.1,s2*1.07,1.78,-3.15+k*.9,wd);for(const s2 of[-1,1]){Q('plain',.08,.09,6.4,s2*1.07,2.52,0,wd);Q('plain',.05,.05,6.4,s2*1.07,1.79,0,wd)}
   for(const e of[-1,1]){for(const a of[-1.02,-.36,.36,1.02])Q('plain',.1,1.9,.1,a,.88,e*3.16,wd);Q('plain',.62,.9,.05,-.69,.86,e*3.16,wd);Q('plain',.62,.9,.05,.69,.86,e*3.16,wd)}
   for(let k=-2;k<=2;k++){const g=new THREE.SphereGeometry(.09,10,8);add('glow',g,T(x,y+2.62,z+k*1.4),0xffd890);const c=T(x,y+2.62,z+k*1.4);void c}
   Q('plain',2.42,.13,9.7,0,2.82,0,cream);Q('plain',2.46,.05,9.74,0,2.8,0,gold);Q('plain',1.55,.3,7.2,0,2.95,0,cream);for(let k=-6;k<=6;k++)for(const s2 of[-1,1])Q('glow',.02,.16,.34,s2*.78,3.02,k*.53,0xb07a34);{const g=new THREE.CylinderGeometry(.98,.98,7.5,20,1,0,Math.PI);g.rotateZ(Math.PI/2);g.rotateY(Math.PI/2);g.scale(1,.24,1);add('plain',g,T(x,y+3.25,z),0xcdbd98)}
   for(const e of[-1,1]){                                                                                                        // open platforms with a curved dash
    const g=new THREE.CylinderGeometry(1.1,1.1,1,22,1,true,-Math.PI/2,Math.PI);g.scale(1,1,.62);if(e<0)g.rotateY(Math.PI);add('dash',g,T(x,y+1.3,z+e*3.98),red);const h=new THREE.TorusGeometry(1.1,.035,6,24,Math.PI);h.rotateX(Math.PI/2);h.scale(1,1,.62*1);if(e<0)h.rotateY(Math.PI);add('iron',h,T(x,y+1.82,z+e*3.98),0xd8b060);
    for(const a of[-1,1])cyl('iron',.028,.028,2.1,x+a*1.0,y+.8,z+e*4.2,0xd8b060,null,8);cyl('iron',.035,.05,1.15,x-.35,y+.8,z+e*4.3,0x2a2a2a,null,8);
    const l=new THREE.CylinderGeometry(.17,.13,.14,18);l.rotateX(Math.PI/2);add('iron',l,T(x,y+1.36,z+e*4.7),0xd8b060);const m=new THREE.CylinderGeometry(.13,.13,.02,18);m.rotateX(Math.PI/2);add('glow',m,T(x,y+1.36,z+e*4.785),0xffe6b0);Q('plain',1.3,.26,.06,0,2.98,e*4.72,0x17191f);Q('plain',1.2,.03,.07,0,3.0,e*4.72,gold)}
   for(const s2 of[-1,1])for(const q of[-1.25,1.25]){const g=new THREE.CylinderGeometry(.4,.4,.12,24);g.rotateZ(Math.PI/2);add('iron',g,T(x+s2*.8,y+.4,z+q),0x3a3c42);const h=new THREE.CylinderGeometry(.12,.12,.2,12);h.rotateZ(Math.PI/2);add('iron',h,T(x+s2*.83,y+.4,z+q),0x6a6c70)}
   add('iron',new THREE.CylinderGeometry(.025,.035,3.6,8),T(x,y+4.75,z+1.2,0,.62),0x2a2a2a);{const g=new THREE.TorusGeometry(.09,.02,6,12);g.rotateY(Math.PI/2);add('iron',g,T(x,y+6.22,z+2.25),0x8a6a3a)}
   solid(x,z,2.6,9.2,3.4);lamps.push([x,y+2.6,z-5.2])}
  for(let z=0;z>-176;z-=30)box('iron',14,.03,.03,cx(z),gh(z)+6.4,z,0x111111);
  ribbon('iron',18,-176,z=>cx(z)-.02,z=>cx(z)+.02,6.35,0x111111);
  const crate=(x,z,s=1.1,n=1)=>{const y=gh(z),k=s/.82,q=rnd()<.5?0:Math.PI/2;for(let i=0;i<n*2;i++)for(const j of[-1,1]){const o=j*s*.27,f=(i%2)?Math.PI/2:0,a=q+f;prop('wooden_crate_01',x+Math.sin(a)*o,y+i*s*.5,z+Math.cos(a)*o,a+R(-.04,.04)+(rnd()<.5?Math.PI:0),[k,s*.5/.35,s*.53/.41])}solid(x,z,s,s,s*n)};
  const barrel=(x,z)=>{prop('wine_barrel_01',x,gh(z),z,rnd()*6,1.22);solid(x,z,.86,.86,1.08)};
  const cart=(x,z)=>{const y=gh(z);box('plank',1.7,.7,3,x,y+.6,z,0xa37b4e,null,1);for(const s of[-1,1])for(const q of[-.8,.8]){const g=new THREE.TorusGeometry(.5,.06,6,18);g.rotateY(Math.PI/2);add('plank',g,T(x+s*.95,y+.5,z+q),0x8d6b48);for(let e=0;e<5;e++)add('plank',new THREE.BoxGeometry(.04,.96,.05),T(x+s*.95,y+.5,z+q,0,e*Math.PI/5),0x9d7b58)}for(const q of[-.85,.05,.9])prop(q<.5?'wooden_crate_01':'wicker_basket_02',x+R(-.1,.1),y+1.3,z+q,R(-.2,.2),q<.5?1.35:2.4);solid(x,z,2,3,1.6)};
  const stall=(x,z,c)=>{const y=gh(z);box('plank',2.6,.9,1.4,x,y,z,0xa07a50,null,1);for(const i of[-1.2,1.2])for(const j of[-.7,.7])box('plank',.09,2.4,.09,x+i,y,z+j,0x6b4d30);add('plain',new THREE.BoxGeometry(3,.06,2.1),T(x,y+2.5,z,0,.16),c);for(let q=-2;q<3;q++)for(const w of[-.33,.33]){prop('wicker_basket_01',x+q*.5,y+.9,z+w,R(-.1,.1),1.2);const cc=pick([0xe07a2a,0xb8321f,0x93a83c,0xd9b23a,0x6d2a48]);for(let i=0;i<13;i++)ball('plain',R(.045,.06),x+q*.5+R(-.16,.16),y+1.04+R(0,.05),z+w+R(-.11,.11),cc)};solid(x,z,2.6,1.5,1)};
  crate(4.6,-14);crate(-4.4,-22,1,2);cart(3.6,-58);barrel(-5,-64);crate(cx(-80)+3.6,-80,1.2);stall(cx(-84)-4,-84,0x9c3329);barrel(cx(-98)-4,-98);cart(cx(-116)-2.8,-116);
  crate(cx(-104)+12,-104,1.1);crate(cx(-112)+11.5,-111,1.1,2);stall(cx(-134)+3.4,-134,0x2f6a5c);barrel(cx(-142)-3,-142);crate(cx(-152)+2.6,-153,1.2);cart(-2.6,-165);
  stall(10,-190,0x9c3329);stall(14,-207,0xc09a48);crate(5,-199,1.2);crate(6.3,-199,1.2,2);cart(15,-219);barrel(1,-221);barrel(2,-221.4);crate(-17,-186,1.2,2);
  crate(cx(-258)-2.6,-258);barrel(cx(-272)+2.6,-272);crate(cx(-284)-2.5,-284,1.1,2);barrel(cx(-298)+2.5,-298);barrel(cx(-314)-2.4,-314);
  for(const[x,z,n]of[[-6,-346,1],[-7.2,-346,2],[8,-352,2],[9.2,-352,1],[-14,-362,2],[-14,-363.2,1],[3,-368,1],[4.2,-368,1],[18,-366,2],[-3,-381,1],[-4.2,-381,2],[10,-382,1],[11.2,-382,1],[-26,-350,2],[28,-354,1]])crate(x,z,1.2,n);
  cart(-20,-376);cart(22,-344);for(const x of[-8,-7,16,17])barrel(x,-388);
  {const x=12.5,z=-197,y=gh(z);void x;place('fountain',T(18.6,y,z));solid(18.6,z,3.6,3.6,3.6)} // street fountain
  for(const[x,z,h]of[[17,-181,8.5],[-18.5,-214,9],[-30,-340,8],[34,-368,8.5],[-42,-372,8]]){plane(x,z,h);solid(x,z,.8,.8,4)}
  const garment=(x,y,z,c)=>{const k=Math.floor(rnd()*4),s=new THREE.Shape(),L=(...p)=>p.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));   // shirts, trousers, a skirt, a sheet
    if(k===0)L([-.2,0],[-.62,-.34],[-.5,-.5],[-.27,-.32],[-.29,-.95],[.29,-.95],[.27,-.32],[.5,-.5],[.62,-.34],[.2,0],[.09,-.07],[-.09,-.07]);else if(k===1)L([-.24,0],[-.3,-1.05],[-.06,-1.05],[0,-.4],[.06,-1.05],[.3,-1.05],[.24,0]);else if(k===2)L([-.2,0],[-.45,-.95],[-.15,-1],[.15,-.95],[.45,-1],[.2,0]);else L([-.5,0],[-.5,-1.1],[-.1,-1.06],[.5,-1.12],[.5,0]);
    const g=new THREE.ShapeGeometry(s).toNonIndexed(),fine=[],q=g.attributes.position;for(let i=0;i<q.count;i+=3){const T3=[0,1,2].map(j=>[q.getX(i+j),q.getY(i+j)]);const sp=(t,n)=>{if(!n)return fine.push(...t.flat());const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],[a,b,d]=t,e=m(a,b),f=m(b,d),h=m(d,a);sp([a,e,h],n-1);sp([e,b,f],n-1);sp([h,f,d],n-1);sp([e,f,h],n-1)};sp(T3,2)}
    const p=[],u=[],ph=rnd()*6;for(let i=0;i<fine.length;i+=2){const a=fine[i],b=fine[i+1];p.push(a,b,Math.sin(a*9+ph)*.05*(-b)+Math.sin(b*3+ph)*.09*b);u.push(a,b)}const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(p,3));o.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));const w=o;w.computeVertexNormals();add('laund',w,T(x,y,z,R(-.1,.1)),c)};
  for(let z=-256;z>-318;z-=13){const y=gh(z)+5.2;box('iron',9.4,.02,.02,cx(z),y+.7,z,0xcccccc);for(let i=0;i<6;i++)garment(cx(z)-3.3+i*1.28,y+.69,z,pick([0xe9e2d2,0xd8dde0,0xb0574a,0xcdb37c,0x6f8794,0xe4d9c4]))}
  flags.push([-12,gh(-170)+13,-171,2.2]);
  // kerb stones, gutters, covers, blown paper
  for(const s of[-1,1])for(const[p,q]of[[20,-90],[-122,-178]])for(let z=p;z>q+.6;z-=1.24){const zz=z-.62,k=cx(zz-.5)-cx(zz+.5);const e=wid(zz,s);if(s>0&&zz<-88&&zz>-124)continue;box('trim',.2,.24,1.215,cx(zz)+s*(e-1.74),gh(zz)-.075+R(-.006,.006),zz,pick([0xb9b1a6,0xa9a196,0xc4bcb0]),null,1.3,Math.atan2(-k,1))}
  for(const[x,z]of[[1.9,-12],[-2.3,-60],[1.8,-100],[-1.9,-150],[4,-212]]){cyl('iron',.34,.34,.03,cx(z)+x,gh(z)-.012,z,0x3b3835,null,26);for(const r of[.12,.22,.31]){const g=new THREE.TorusGeometry(r,.011,5,26);g.rotateX(Math.PI/2);add('iron',g,T(cx(z)+x,gh(z)+.02,z),0x4c4844)}}
  for(let i=0;i<150;i++){const z=-R(-8,320),s=rnd()<.5?-1:1,x=cx(z)+s*(rnd()<.7?wid(z,s)-(z>-178?R(1.9,2.6):R(.4,1)):R(0,4)),g=new THREE.PlaneGeometry(R(.12,.2),R(.16,.27),3,3),p=g.attributes.position,b=R(4,14);for(let j=0;j<p.count;j++)p.setZ(j,p.getX(j)*p.getX(j)*b*.3+p.getY(j)*p.getX(j)*b*.2);g.rotateX(-Math.PI/2);g.computeVertexNormals();add('paper',g,T(x,gh(z)+.022,z,rnd()*6,R(-.05,.05),R(-.05,.05)),pick([0xd8ccb0,0xcbbd9d,0xe2dac6,0x9a7a4a,0x7d5a33]))}
  // cafe tables with bentwood chairs
  const chair=(x,y,z,a)=>{const P=T(x,y,z,a),w=0x5a3018,t=(g,m)=>add('paint',g,P.clone().multiply(m),w);t(new THREE.CylinderGeometry(.21,.21,.035,22),T(0,.46,0));{const g=new THREE.TorusGeometry(.205,.017,6,24);g.rotateX(Math.PI/2);t(g,T(0,.43,0));const h=g.clone();h.scale(.84,1,.84);t(h,T(0,.2,0))}
    for(const[a2,b2]of[[-.14,.14],[.14,.14],[-.14,-.14],[.14,-.14]])t(new THREE.CylinderGeometry(.016,.013,.46,8),T(a2*1.12,.23,b2*1.12,0,b2>0?-.09:.09,a2>0?.09:-.09));
    for(const[r,h]of[[.19,.5],[.11,.36]]){const c=new THREE.CatmullRomCurve3([[-r,0],[-r*1.02,h*.6],[-r*.6,h*.94],[0,h],[r*.6,h*.94],[r*1.02,h*.6],[r,0]].map(([u,v])=>new THREE.Vector3(u,v,-.02-v*.14)));t(new THREE.TubeGeometry(c,24,.0145,7),T(0,.47,-.17))}};
  const cafe=(x,z,a=0)=>{const y=fl(x,z);cyl('trim',.33,.33,.028,x,y+.72,z,0xf2eee6,null,30);{const g=new THREE.TorusGeometry(.33,.013,6,30);g.rotateX(Math.PI/2);add('iron',g,T(x,y+.733,z),0xb08a48)}cyl('iron',.022,.03,.7,x,y+.02,z,0x25262a,null,10);for(let i=0;i<3;i++){const c=new THREE.CatmullRomCurve3([[0,.26],[.1,.16],[.2,.05],[.27,.015]].map(([u,v])=>new THREE.Vector3(u,v,0)));add('iron',new THREE.TubeGeometry(c,10,.014,6),T(x,y,z,a+i*2.094),0x25262a)}
    for(let i=0;i<2;i++){const q=a+.5+i*2.9,X=x+Math.sin(q)*.62,Z=z+Math.cos(q)*.62;chair(X,y,Z,q+Math.PI+R(-.3,.3));const u=x+Math.sin(q)*.17,v=z+Math.cos(q)*.17;cyl('trim',.055,.035,.01,u,y+.75,v,0xffffff,null,18);cyl('trim',.031,.02,.045,u,y+.758,v,0xffffff,null,16);cyl('plain',.027,.027,.002,u,y+.799,v,0x24130a,null,14)}
    cyl('iron',.022,.036,.075,x+.04,y+.75,z-.05,0xb9863f,null,14);add('iron',new THREE.CylinderGeometry(.005,.006,.16,6),T(x+.13,y+.82,z-.05,0,0,1.35),0xb9863f);solid(x,z,.9,.9,.9,y)};
  for(const[x,z,a]of[[6,-46,.3],[6,-48.4,1.7],[-6,-13,2.2],[-6,-15.4,.4],[11.5,-181.5,.2],[14,-182.6,1.9],[-14.5,-219,.8],[-12,-220.5,2.4],[-9.4,-219.6,.1]])cafe(z>-178?cx(z)+x:x,z,a);
  // carpets on a rail, as sellers hang them outside
  {const[c,g]=cv(512,768),K=['#6d1d1a','#1f2c4a','#b58a45','#e0d1b0','#41552f','#8f3a22'];for(let t=0;t<2;t++){const X=t*256;g.fillStyle=K[t];g.fillRect(X,0,256,768);for(const[m,k,w]of[[10,3,5],[24,t?0:1,20],[50,2,4]]){g.strokeStyle=K[k];g.lineWidth=w;g.strokeRect(X+m,m,256-2*m,768-2*m)}
    for(let y=36;y<740;y+=24)for(const x of[28,228]){g.fillStyle=K[(y/24|0)%2?3:2];g.beginPath();g.moveTo(X+x,y-9);g.lineTo(X+x+8,y);g.lineTo(X+x,y+9);g.lineTo(X+x-8,y);g.fill()}
    for(let i=0;i<4;i++){const y=130+i*170;for(let r=5;r>0;r--){g.fillStyle=K[(r+i+t*2)%6];g.beginPath();for(let q=0;q<16;q++){const a=q/16*6.283,l=(q%2?.72:1)*r*15;g.lineTo(X+128+Math.cos(a)*l,y+Math.sin(a)*l)}g.fill()}for(const e of[-1,1]){g.fillStyle=K[(i+4)%6];for(let q=0;q<4;q++)g.fillRect(X+128+e*(84)-6,y-30+q*16,12,9)}}}
    const im=g.getImageData(0,0,512,768),d=im.data;for(let i=0;i<d.length;i+=4){const x=(i/4)%512,y=(i/4/512)|0,k=(.82+.3*rnd())*((x+y)%3?1:.84)*(y%4?1:.9);d[i]*=k;d[i+1]*=k;d[i+2]*=k}g.putImageData(im,0,0);
    M.kilim=patch(new THREE.MeshStandardMaterial({map:tex(c),bumpMap:tex(c,0),bumpScale:1.2,side:2,vertexColors:true,roughness:.97}),.3);
    const rack=(x,z,a)=>{const y=fl(x,z),P=T(x,y,z,a);for(const e of[-1.75,1.75]){for(const f of[-.3,.3]){add('plank',new THREE.CylinderGeometry(.028,.034,2.2,8),P.clone().multiply(T(e,1.05,f*.55,0,f>0?-.16:.16)),0x7a5a3a)}}{const g2=new THREE.CylinderGeometry(.03,.03,3.8,10);g2.rotateZ(Math.PI/2);add('plank',g2,P.clone().multiply(T(0,2.1,0)),0x7a5a3a)}
      for(let i=0;i<3;i++)for(const f of[-1,1]){const g2=new THREE.PlaneGeometry(1.08,f>0?1.72:1.2,10,16),p=g2.attributes.position,u=g2.attributes.uv,h=f>0?1.72:1.2;for(let j=0;j<p.count;j++){const v=(h/2-p.getY(j))/h;p.setXYZ(j,p.getX(j),2.13-v*h,f*(.035+v*.05+Math.sin(p.getX(j)*7+i*2)*.028*v));u.setXY(j,((i+(a>0?1:0))%2+.01+u.getX(j)*.98)/2,u.getY(j)*(f>0?1:.7))}g2.computeVertexNormals();add('kilim',g2,P.clone().multiply(T(-1.18+i*1.18,0,0)),pick([0xffffff,0xf0dcc8,0xe0d0d8]))}
      const n=new THREE.Vector3(1.3,0,0).applyMatrix4(P),m=new THREE.Vector3(-1.3,0,0).applyMatrix4(P);solid(n.x,n.z,1.1,1.1,2,y);solid(m.x,m.z,1.1,1.1,2,y);solid(x,z,1.1,1.1,2,y);
      for(let i=0;i<3;i++){const g3=new THREE.CylinderGeometry(.14,.14,1.3,16);const u=g3.attributes.uv;for(let j=0;j<u.count;j++)u.setXY(j,(i%2)/2+.02+u.getX(j)*.44,u.getY(j)*.5);g3.rotateZ(Math.PI/2);add('kilim',g3,P.clone().multiply(T(-.7+(i%2)*.1,.15+(i>1?.24:0),.75+(i%2)*.29-(i>1?-.14:0),.1*i)),0xe8d8c8)}};
    rack(cx(-66)-5.0,-68,Math.PI/2);rack(cx(-138)-4.5,-139.5,Math.PI/2);rack(17.2,-203,-1.35)}
  M.paper=patch(new THREE.MeshStandardMaterial({vertexColors:true,side:2,roughness:.95}),.2);
  // the working quay: bollards, coiled rope, sacks, nets on poles and moored rowing boats
  for(let x=-44;x<=44;x+=8){if(Math.abs(x+6)<3)continue;cyl('iron',.17,.24,.62,x,1.75,QUAY+1.7,0x2c2e34,null,14);ball('iron',.24,x,2.42,QUAY+1.7,0x2c2e34,.5);for(let i=0;i<5;i++){const g=new THREE.TorusGeometry(.42-i*.035,.035,6,22);g.rotateX(Math.PI/2);add('cloth',g,T(x+1.1,1.86+i*.055,QUAY+2.3,rnd()*6),0xb59a6a)}}
  const sack=(x,y,z,a)=>{const g=new THREE.SphereGeometry(.42,26,16);g.rotateZ(Math.PI/2);const p=g.attributes.position,u=g.attributes.uv,sd=rnd()*9;for(let i=0;i<p.count;i++){let v=p.getX(i),h=p.getY(i),q=p.getZ(i);const sq=t=>Math.sign(t)*Math.pow(Math.abs(t)/.42,.62)*.42,e=Math.abs(v)/.42;v=sq(v)*1.3+(e>.93?Math.sign(v)*.07:0);h=sq(h)*.5;q=sq(q)*.8;const w=1+.05*Math.sin(v*17+q*11+sd)+.04*Math.sin(q*23-v*9)-(e>.75?.12:0);p.setXYZ(i,v,h*w-(1-e)*.02,q*w);u.setXY(i,u.getX(i)*3.2,u.getY(i)*2)}g.computeVertexNormals();add('sackc',g,T(x,y+.19,z,a),pick([0xa58a60,0x947a52,0xb39c74]))};
  for(const[x,z]of[[-20,-388],[12,-372],[-36,-386],[24,-388],[-9,-356],[20,-352],[-24,-342]]){for(let i=0;i<4;i++)sack(x+(i%2)*.95-.5,1.8,z+(i>>1)*.62,R(-.2,.2));for(let i=0;i<2;i++)sack(x+i*.8-.35,2.2,z+.3,R(-.3,.3));solid(x,z+.3,2.1,1.5,.9)}
  {const hull=(x,z,a,c)=>{const pr=[],uv=[],N=14,M=8,at=(i,j)=>{const t=i/N*2-1,w=.95*Math.sqrt(Math.max(0,1-Math.pow(Math.abs(t),2.6))),s=j/M*2-1,e=Math.sign(s)*Math.pow(Math.abs(s),.8);return[e*w,.05+.62*Math.pow(Math.abs(s),2.4)+.4*Math.pow(Math.abs(t),3),t*3.3]};
     for(let i=0;i<N;i++)for(let j=0;j<M;j++)for(const[a2,b2]of[[0,0],[1,0],[0,1],[1,0],[1,1],[0,1]]){const v=at(i+a2,j+b2);pr.push(...v);uv.push(v[2]/2,(j+b2)/3)}
     const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pr,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();add('hull',g,T(x,-.12,z,a),c);const P=T(x,-.12,z,a);for(const q of[-1.5,0,1.5])box('plank',1.5,.05,.3,0,.42,q,0x9a7a55,P);for(const s of[-.3,.3])box('plank',.05,.05,3.4,s,.5,0,0xb59468,P)};
   [[-18,-399.5,.1,0x9a5a3c],[-21.5,-400,-.06,0x5f7f8c],[-27,-399.4,.15,0xb08a50],[12,-399.6,-.1,0x7c8f6a],[15.5,-400.3,.08,0xa0553f],[-42,-400,.05,0x6a7f95]].forEach(q=>hull(...q));
   for(const[x,z]of[[-33,-392],[4,-391.5]]){for(const s of[-1.6,1.6])cyl('plank',.05,.06,2.6,x+s,1.8,z,0x7d6044,null,7);const g=new THREE.PlaneGeometry(3.2,1.7,24,12),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i)/1.6;p.setZ(i,Math.sin(a*8+p.getY(i)*2)*.09);p.setY(i,p.getY(i)-(1-a*a)*.3)}g.computeVertexNormals();add('net',g,T(x,3.35,z),0x8d8264)}}

  // ---------- Galata Bridge of 1912 and shipping
  {const bx=31;box('iron',18,1.1,400,bx,3.4,-598,0x5a6470);box('ash',12,.1,400,bx,4.5,-598,0x8a8580);
   for(let i=0;i<14;i++){box('iron',22,3,9,bx,-.6,-412-i*28,0x39414c)}
   for(let i=0;i<=26;i++)for(const s of[-1,1]){const z=-400-i*15;box('iron',.14,3.6,.14,bx+s*8.4,4.5,z,0x262b33);box('glow',.6,.6,.6,bx+s*8.4,8,z,0xffc873);box('iron',.08,.08,15,bx+s*8.8,5.5,z-7.5,0x262b33)}
   for(const s of[-1,1]){const X=bx+s*7,Z=-394;solid(X,Z,3,3,6);   // bridge gate piers: plinth, panelled shaft, cornice, lantern
     box('gate',3,.9,3,X,1.8,Z,0xd8cfbf);box('gate',2.7,.18,2.7,X,2.7,Z,0xe8e0d0);box('gate',2.3,3.6,2.3,X,2.88,Z,0xded5c6);for(const a of[0,1,2,3]){const P=T(X,0,Z,a*Math.PI/2);box('gate',.32,3.6,.1,-.98,2.88,1.2,0xefe7d8,P);box('gate',.32,3.6,.1,.98,2.88,1.2,0xefe7d8,P);box('iron',.9,1.1,.05,0,4.3,1.17,0x2f3a34,P);box('iron',.7,.06,.07,0,4.85,1.18,0xc9a24a,P);for(let q=-3;q<=3;q++)box('gate',.2,.2,.28,q*.42,6.62,1.28,0xefe7d8,P)}
     box('gate',2.5,.16,2.5,X,6.48,Z,0xefe7d8);box('gate',3.1,.22,3.1,X,6.82,Z,0xefe7d8);box('gate',2.5,.3,2.5,X,7.04,Z,0xded5c6);cyl('iron',.12,.3,.7,X,7.34,Z,0x2a2d31,null,12);cyl('glow',.3,.2,.6,X,8.04,Z,0xffd890,null,8);cyl('iron',.03,.42,.34,X,8.64,Z,0x2a2d31,null,8)}}
  {const F=T(-34,.1,-416,1.45),hullS=(L,w0,y0,y1,c,m,fl=1)=>{const p=[],N=26,at=(i,k)=>{const t=i/N*2-1,w=w0*Math.pow(Math.max(0,1-Math.pow(Math.abs(t),3.2)),.62)*(k?fl:1);return[w,k?y1+.7*t*t*t*t*(fl>1?1:0):y0,t*L/2]},q=(a,b,c2,d)=>p.push(...a,...b,...c2,...b,...d,...c2);
      for(let i=0;i<N;i++){const a=at(i,0),b=at(i+1,0),c2=at(i,1),d=at(i+1,1),m2=v=>[-v[0],v[1],v[2]];q(b,a,d,c2);q(m2(a),m2(b),m2(c2),m2(d));q(m2(c2),m2(d),c2,d)}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.computeVertexNormals();add(m||'plain',g,F.clone(),c)};
   hullS(38,3.3,-1,.5,0x7a2620);hullS(38,3.3,.5,2.6,0x17191f,0,1.12);hullS(38.6,3.75,2.6,2.75,0xe9dfca,0,1.001);hullS(37.4,3.4,2.76,2.82,0x9a7a52,'plank',1.001);
   box('plain',5.6,2.3,23,0,2.8,0,0xe6dcc6,F);for(let i=-10;i<=10;i++)for(const s2 of[-1,1]){box('glow',.05,1,.72,s2*2.81,3.65,i*1.07,i%5===2?0x2a2622:0xc98238,F);box('plain',.08,1.16,.1,s2*2.82,3.57,i*1.07+.5,0x7b4a2a,F)}
   box('plain',7,.14,31,0,5.1,0,0xcabd9f,F);for(let i=-9;i<=9;i++)for(const s2 of[-1,1]){box('iron',.05,1.0,.05,s2*3.4,5.2,i*1.68,0xd8d4c8,F);box('iron',.06,2.35,.06,s2*3.35,2.8,i*1.68,0xd8d4c8,F)}for(const s2 of[-1,1])for(const h of[5.6,5.95,6.2])box('iron',.04,.04,30.4,s2*3.4,h,0,0xd8d4c8,F);
   box('plain',4,2,8.5,0,5.24,4.6,0xe6dcc6,F);for(let i=-3;i<=3;i++)for(const s2 of[-1,1])box('glow',.05,.8,.8,s2*2.01,5.95,4.6+i*1.15,0xc98238,F);box('plain',4.8,.12,9.6,0,7.24,4.6,0xcabd9f,F);box('plain',3,2.1,2.4,0,5.24,-6.4,0x7b4a2a,F);for(let i=-1;i<=1;i++)box('glow',.7,.75,.05,i*.9,6.2,-7.62,0xb87a34,F);box('plain',3.6,.12,3,0,7.34,-6.4,0xe6dcc6,F);
   cyl('plain',.88,.95,6.2,0,5.2,-1.6,0xb8792c,F,22);cyl('plain',.93,.9,1.3,0,11.2,-1.6,0x15161a,F,22);cyl('iron',.07,.07,7,.0,5.2,-3,0xc9a24a,F,8);for(const q of[-13,13.5]){cyl('plank',.07,.13,10,0,2.8,q,0x8a6a48,F,8);box('glow',.2,.28,.2,0,9.6,q,0xffd890,F)}
   for(const s2 of[-1,1])for(const q of[-8,0,8]){const g=new THREE.SphereGeometry(1,12,8);g.scale(.55,.42,1.7);add('plain',g,F.clone().multiply(T(s2*3.1,7.0-.6,q+2)),0xe9e4d6);box('iron',.06,1.2,.06,s2*3.3,5.2,q+.8,0x333333,F)}
   for(let i=-7;i<=7;i++)for(const s2 of[-1,1]){const g=new THREE.TorusGeometry(.17,.045,6,14);g.rotateY(Math.PI/2);add('iron',g,F.clone().multiply(T(s2*3.52,1.75,i*1.7)),0xb8924a)}} // Bosphorus ferry
  for(const[x,z,h]of[[-120,-470,16],[-150,-560,18],[120,-520,15],[-70,-610,17],[190,-600,19]]){box('plank',4,2,15,x,.1,z,0x6b4a30,null,2,1.1);box('plank',.25,h,.25,x,1,z,0x4a3422);box('plain',.08,h*.6,7,x+2,h*.3,z,0xb9ab90,null,2,1.1);box('glow',.4,.4,.4,x+1,3,z,0xffb050)}

  // ---------- Stamboul across the Golden Horn. Hagia Sophia east (left), Süleymaniye west (right).
  const hill=(x,z)=>{const t=Math.min(1,Math.max(0,(-790-z)/170));return 2+t*t*(3-2*t)*(34+14*Math.sin(x*.006+1.1)+10*Math.exp(-(((x-270)/120)**2)))};
  {const g=new THREE.PlaneGeometry(2400,420,80,28);g.rotateX(-Math.PI/2);g.translate(0,0,-995);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,hill(p.getX(i),p.getZ(i)));g.computeVertexNormals();add('plain',g,null,0x343a44);box('ash',2400,5,3,0,-2,-786,0x8a8378)}
  for(let i=0;i<1500;i++){const x=R(-900,900),z=-794-Math.pow(rnd(),1.3)*190,y=hill(x,z),k=pick(['wood','wood','wood','stone']);far(k,x,y,z,pick(k==='wood'?timber:pastel),R(-.35,.35),R(.85,1.15))}
  const lead=0x7f8ba3,lime=0xc9c0b0;
  const minaret=(x,y,z,h)=>{cyl('ash',1.5,2,h,x,y,z,lime,null,10);for(const q of[.55,.75])cyl('ash',2.8,1.7,1.3,x,y+h*q,z,0xe0d6c4,null,10);cyl('plain',.05,1.9,h*.2,x,y+h,z,lead,null,10);cyl('glow',2.85,2.85,.25,x,y+h*.75+1.3,z,0xc98a3a,null,10)};
  const mosque=(x,z,r,H,mins)=>{const y=hill(x,z)-2,w=r*3.3;box('ash',w,H*.55,w,x,y,z,lime);box('ash',w*.72,H*.75,w*.72,x,y,z,lime);
    for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])ball('plain',r*.78,x+a*r*.72,y+H*.62,z+b*r*.72,lead,.8,1);
    for(const a of[-1,1])for(const b of[-1,1])ball('plain',r*.36,x+a*r*1.2,y+H*.55,z+b*r*1.2,lead,1,1);
    cyl('ash',r,r,H*.16,x,y+H*.76,z,lime,null,28);for(let i=0;i<20;i++)box('glow',r*.09,H*.08,.3,0,y+H*.8,r,0x9a6228,T(x,0,z,i/20*Math.PI*2));ball('plain',r*1.02,x,y+H*.91,z,lead,.8,1);cyl('iron',.1,.4,5,x,y+H*.91+r*.8,z,0xe0bd6a);
    for(let i=0;i<8;i++)box('glow',1.4,2.6,.3,x-w/2+w*(i+.5)/8,y+H*.3,z+w/2,0xb9762e);
    for(const[a,b,h]of mins)minaret(x+a*w*.62,y,z+b*w*.62,h)};
  const four=h=>[[1,1,h],[-1,1,h],[1,-1,h],[-1,-1,h]];
  mosque(-290,-930,16,42,four(58));mosque(-410,-965,13,36,[...four(56),[1.7,-1,48],[-1.7,-1,48]]);
  mosque(265,-930,14,42,[[1,1,54],[-1,1,54],[1,-1,64],[-1,-1,64]]);mosque(66,-822,9.5,30,[[1,-1,46],[-1,-1,46]]);mosque(420,-950,10,28,[[1,1,44],[-1,1,44]]);
  {const x=150,z=-960,y=hill(x,z);cyl('ash',4,6,58,x,y,z,0xd8cdb8,null,16);cyl('ash',6,5,7,x,y+58,z,0xd8cdb8,null,16);cyl('ash',3.6,4,8,x,y+65,z,0xcabfa9,null,16);cyl('glow',1,1,1.4,x,y+74,z,0xffb458)} // Beyazıt fire tower
  {const x=-560,z=-930,y=hill(x,z);box('ash',7,30,7,x,y,z,lime);hip(8,8,16,x,y+30,z,lead);for(let i=0;i<5;i++){box('ash',26,12,20,x-70+i*32,y-2,z+14,lime);ball('plain',6,x-70+i*32,y+10,z+14,lead,.8,1)}} // Topkapı
  for(let i=0;i<420;i++){const x=R(-850,850),z=-796-rnd()*190;cyl('plain',.1,2,R(9,16),x,hill(x,z),z,0x1c2f28,null,6)}

  for(const[z,c,h]of[[-128,0xb5482e,5.4],[-131.5,0xd9b26a,5.1],[-138,0x2f7f7a,5.6],[-147,0xd8c9a8,5.2],[-161,0xb5482e,5.5],[-169,0xc98f3a,5.2],[-262,0xd9b26a,4.7],[-277,0xa8402c,4.9],[-291,0x2f7f7a,4.6],[-307,0xd8c9a8,4.8]]){ // cloth hung over the lane
    const w=(z<-228?4.6:6)*2,g=new THREE.PlaneGeometry(w,2.8,14,5);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/w*2,q=p.getZ(i);p.setY(i,-(1-x*x)*1.05+Math.sin(q*3+x*4)*.07)}g.computeVertexNormals();add('cloth',g,T(cx(z),gh(z)+h,z),c)}
  M.laund=wind(pbr('cloth',{b:1.35,side:2,grime:.4,emissive:0x3a1c0a,emissiveIntensity:.25}),'laund');M.sackc=pbr('cloth',{b:.95,grime:.95,nrm:2.4});M.cloth=pbr('cloth',{b:1.35,side:2,grime:.5,emissive:0x3a1c0a,emissiveIntensity:.35});
  const KM={wall:pbr('wall',{s:.6,b:1.5,grime:.9}),tower:pbr('stone',{s:.7,c:0xe8e0d2,b:1.45,grime:.9}),boards:pbr('boards',{s:.9,c:0xd6e0e6,b:3.1,grime:.8,nrm:1.4}),trim:ashlar(pbr('trim',{b:1.4,grime:.85})),block:ashlar(pbr('stone',{s:.5,c:0xe9e0d0,b:1.5,grime:.9}),.52,1.1),roof:pbr('roof',{s:.8,b:1.1,grime:.7}),timber:pbr('timber',{c:0xc6c2ba,b:1.35,grime:.5}),door:pbr('timber',{s:1.3,c:0xb08a68,b:1,grime:.6}),
    lit:room(ptex('tex/rooms.jpg',1,0),2,2),shop:room(ptex('tex/shops.jpg',1,0),3,2,{shop:1}),shutter:pbr('timber',{s:1.6,b:2.2,grime:.8}),dark:patch(new THREE.MeshStandardMaterial({color:0x141a22,roughness:.08,metalness:.0,envMapIntensity:1.7})),iron:patch(new THREE.MeshStandardMaterial({color:0x25272e,vertexColors:true,roughness:.5,metalness:.4})),
    leaf:M.leafc,cloth:pbr('cloth',{c:0xc4563c,b:1.25,side:2,grime:.5})};
  if(props){props.updateMatrixWorld(true);lampP.forEach(([x,y,z])=>prop('street_lamp_01',x,y,z,0,1));for(const n in pput)props.getObjectByName(n)?.traverse(q=>{if(!q.isMesh)return;if(!q.material.userData.p){patch(q.material,.3);q.material.userData.p=1;q.material.metalness=Math.min(q.material.metalness,1)}const by={};pput[n].forEach(m=>{const z=m.elements[14];(by[z>-125?0:z>-229?1:2]||=[]).push(m)});for(const k in by){const im=new THREE.InstancedMesh(q.geometry,q.material,by[k].length);by[k].forEach((m,i)=>im.setMatrixAt(i,m));im.castShadow=im.receiveShadow=true;im.computeBoundingSphere();scene.add(im)}})}
  const SHUT=[0x5f8a78,0x4f6f8c,0x7d8f5e,0x9a6a4c,0x6b7f86,0xa8a088];
  const leafD=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:leafM.map,alphaTest:.35});
  for(const k in put){const n=k.split('|')[0],root=kit.getObjectByName(n),L=put[k];root.traverse(q=>{if(!q.isMesh)return;const mn=q.material.name,im=new THREE.InstancedMesh(q.geometry,mn==='wall'&&n==='tower'?KM.tower:mn==='wall'&&n==='church'?KM.block:KM[mn],L.length);
    L.forEach(([m,c],i)=>{im.setMatrixAt(i,m);mn==='shop'?col.setRGB(L[i][2]/10,0,0):col.set(mn==='wall'||mn==='boards'?c:mn==='shutter'?SHUT[(i*7+k.length)%6]:0xffffff);im.setColorAt(i,col)});im.castShadow=!/lit|shop|dark|iron/.test(mn);if(mn==='leaf')im.customDepthMaterial=leafD;im.receiveShadow=true;im.computeBoundingSphere();scene.add(im)})}
  for(const k in bat){const m=k.split('|')[0],me=new THREE.Mesh(mergeGeometries(bat[k]),M[m]);me.castShadow=!/^(glow|cob|paper|rail|pave)$/.test(m);if(m==='leafc')me.customDepthMaterial=leafD;me.receiveShadow=true;scene.add(me);bat[k]=0}
  signs.forEach(s=>scene.add(s));
  {const by=[];posters.forEach(([m,i],q)=>{const g=new THREE.PlaneGeometry(.74,.74),u=g.attributes.uv;for(let j=0;j<4;j++)u.setXY(j,(i%3+.02+u.getX(j)*.96)/3,(1-Math.floor(i/3)+.02+u.getY(j)*.96)/2);g.applyMatrix4(m.clone().multiply(new THREE.Matrix4().makeRotationZ((q*37%9-4)*.008)));by.push(g)});
   const pm=new THREE.Mesh(mergeGeometries(by),patch(new THREE.MeshStandardMaterial({map:ptex('tex/posters.jpg',1,0),roughness:.95,polygonOffset:true,polygonOffsetFactor:-2}),.5));pm.receiveShadow=true;scene.add(pm)}

  // flags
  {const[c,g]=cv(256,160);g.fillStyle='#a81e1e';g.fillRect(0,0,256,160);g.fillStyle='#efe6d6';g.beginPath();g.arc(104,80,42,0,7);g.fill();g.fillStyle='#a81e1e';g.beginPath();g.arc(117,80,34,0,7);g.fill();g.fillStyle='#efe6d6';g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI,r=i%2?8:20;g.lineTo(160+Math.cos(a)*r,80+Math.sin(a)*r)}g.fill();
   const mt=patch(new THREE.MeshStandardMaterial({map:tex(c,1,0),side:2}));flags.forEach((f,i)=>{const g2=new THREE.PlaneGeometry(f[3],f[3]*.62,12,1);g2.translate(f[3]/2,0,0);const m=new THREE.Mesh(g2,mt);m.position.set(f[0],f[1],f[2]);scene.add(m);flags[i]=m})}

  // ---------- sky and water share one sky function
  const SKY=HAZE+SKYGL+`float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}`;
  const U={t:{value:0},k:HU.uK,...HU,s0:{value:ptex('tex/sky0.jpg',1)},s1:{value:ptex('tex/sky1.jpg',1)},moon:{value:new THREE.Vector3(-.22,.4,-.89).normalize()},sun:{value:new THREE.Vector3(.56,.46,-.80).normalize()}};for(const q of[U.s0,U.s1]){q.value.generateMipmaps=false;q.value.minFilter=THREE.LinearFilter}
  const sky=new THREE.Mesh(new THREE.SphereGeometry(2300,40,24),new THREE.ShaderMaterial({side:1,depthWrite:false,fog:false,uniforms:U,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:SKY+`varying vec3 v;void main(){vec3 d=normalize(v);vec3 c=sky(d);vec2 g=d.xz/(d.y+.35)*150.;vec2 i=floor(g);float s=step(.988,hh(i))*smoothstep(.45,.0,length(fract(g)-.5));c+=s*smoothstep(.12,.5,d.y)*.8*k*k*(.6+.4*sin(t*2.+hh(i)*90.));gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`}));sky.frustumCulled=false;scene.add(sky);
  {const[c,g]=cv(256);g.fillStyle='#fff6dd';g.beginPath();g.arc(128,128,96,0,7);g.fill();g.globalCompositeOperation='source-atop';for(const[x,y,r]of[[100,95,26],[150,110,20],[120,155,30],[165,160,14],[85,140,14]]){g.fillStyle='rgba(150,150,165,.45)';g.beginPath();g.arc(x,y,r,0,7);g.fill()}
   g.globalCompositeOperation='destination-out';for(let y=26;y<230;y++){const h=Math.sqrt(Math.max(0,1-((y-128)/98)**2));g.fillRect(0,y,128-h*52,1)} // waxing gibbous, about ten days old
   const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex(c,1,0),fog:false,color:0xffffff}));s.material.color.multiplyScalar(1.7);s.scale.setScalar(105);s.position.copy(U.moon.value).multiplyScalar(2000);sky.add(s);sky.moon=s}
  const water=new THREE.Mesh(new THREE.PlaneGeometry(2600,410),new THREE.ShaderMaterial({uniforms:U,vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
   fragmentShader:SKY+`varying vec3 w;void main(){vec3 e=w-cameraPosition;float L=length(e);vec3 d=e/L;vec2 p=w.xz;float a=1./(1.+L*.004);
   vec2 n=vec2(ns(p*.5+t*.7)+ns(p*1.7-t*1.1)*.5-.75,ns(p*.5+9.-t*.6)+ns(p*1.6+4.+t)*.5-.75)*.34*a;
   vec3 r=reflect(d,normalize(vec3(n.x,1.,n.y)));r.y=abs(r.y);vec3 c=sky(r)*mix(.55,.72,k)+vec3(.004,.012,.022);
   c+=vec3(1.,.95,.8)*pow(max(dot(r,moon),0.),160.)*1.6;
   float sh=smoothstep(560.,785.,-w.z);float st=step(.62,hh(vec2(floor(w.x/9.),3.)));c+=vec3(1.,.55,.2)*sh*st*.32*ns(vec2(w.x*.2,w.z*.35+t));
   c+=vec3(1.,.6,.28)*pow(max(dot(r,uSun),0.),70.)*1.6*(1.-k);c=haze(c,w,cameraPosition);gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`}));water.rotation.x=-Math.PI/2;water.position.set(0,0,-600);scene.add(water);
    const lit=[KM.lit,KM.shop,M.far,M.stone,M.wood,M.brick],glow=M.glow;
  return{U,sky,flags,lit,glow,KM,M};
}
