// The city: a street corridor from Pera down to the Galata quay, and Stamboul across the water.
// Facing -z is south, +x is west. Everything playable is described by cx (street centre), wid (half widths) and gh (ground height).
import{LANES2,ROOFS2,KEMER2,PLANKS2,LADDERS2,HIDES2,STREETS2,SQ,zoneAt,outer}from'./maha.js';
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
// where a sole really lands: the pavement is 14 cm up, the stepped street has raised treads
const kerb=(x,z)=>{if(!(z<20&&z>-90||z<-122&&z>-178))return 0;const d=x-cx(z),e=Math.abs(d)-(wid(z,Math.sign(d)||1)-1.84);return e};
export const floor=(x,z)=>{const y=gh(z);if(x<-17&&x>-22&&z<-229.2&&z>-317){const c=Math.round(z);return Math.abs(z-c)<.21?Math.max(y,gh(c)+.08):y}if(z<-229.7&&z>-325.8&&Math.abs(x-cx(z))<4.8){const c=Math.round(z);return Math.abs(z-c)<.21?Math.max(y,gh(c)+.08):y}const e=kerb(x,z);return e>0&&e<2.05?y+.14:y};
export const base=(x,z)=>{const e=kerb(x,z);return gh(z)+(e>-.3&&(z<20&&z>-90||z<-122&&z>-178)?.14*Math.min(1,(e+.3)/.45)*Math.min(1,Math.max(0,(2.35-e)/.45)):0)};
export const slope=(x,z)=>(gh(z+.35)-gh(z-.35))/.7;
export const obst=[];           // {x,z,hx,hz,y0,y1} or {x,z,r,y0,y1}
export const lamps=[],doors=[],flags=[];
export const TOWER={x:-8,z:-202};
export const CHURCH={x:cx(-106)+19,z:-106};
// ---------- the streets behind the main one. Four quarters, each with a street alongside and two or more ways in.
// Everything here is a rectangle one can walk in; they overlap where they meet.
export const LANES=[
 {d:'A',x0:-32,x1:-26,z0:-56.9,z1:-18.6,st:1},{d:'A',x0:-32,x1:-5.8,z0:-27,z1:-19.2,way:1},{d:'A',x0:-32,x1:-5.8,z0:-43.45,z1:-39.35,way:1,low:1},{d:'A',x0:-35.3,x1:-31,z0:-50.2,z1:-33.8},
 {d:'B',x0:26,x1:32,z0:-86.4,z1:-31.7,st:1},{d:'B',x0:5.8,x1:32,z0:-38,z1:-33.55,way:1,low:1},{d:'B',x0:3,x1:32,z0:-69.3,z1:-63.1,way:1},
 {d:'C',x0:25,x1:31,z0:-189,z1:-120.7,st:1},{d:'C',x0:4.8,x1:31,z0:-161.3,z1:-157,way:1,low:1},{d:'C',x0:20.8,x1:31,z0:-188.9,z1:-178.8,way:1},
 {d:'E',x0:40,x1:46,z0:-126.5,z1:-80.6,st:1},{d:'E',x0:-1.2,x1:27.4,z0:-84.5,z1:-80.8,way:1,low:1},{d:'E',x0:26,x1:46,z0:-86.4,z1:-80.6},{d:'E',x0:25,x1:46,z0:-126.5,z1:-120.7},
 // the quarter behind the church: goldsmiths' lane, printers' lane, the lane of the wall; market, well square, khan, the long lane to street C
 {d:'F',x0:62,x1:67,z0:-188,z1:-68,st:1},{d:'F',x0:45,x1:110.5,z0:-96.2,z1:-91.2,way:1},{d:'F',x0:45,x1:62.5,z0:-125.8,z1:-120.8,way:1},{d:'F',x0:62,x1:89,z0:-152,z1:-120.8},{d:'F',x0:70.45,x1:80.55,z0:-179.55,z1:-155.45},{d:'F',x0:66,x1:71.5,z0:-167.05,z1:-164.05,low:1},{d:'F',x0:30,x1:89,z0:-188,z1:-183,way:1},
 {d:'G',x0:84,x1:89,z0:-188,z1:-68,st:1},{d:'G',x0:106,x1:110.5,z0:-152,z1:-91.2},{d:'G',x0:88,x1:110.5,z0:-125.8,z1:-120.8},{d:'G',x0:88,x1:110.5,z0:-152,z1:-147},{d:'G',x0:79.5,x1:85,z0:-175.05,z1:-172.05,low:1},
 {d:'D',x0:-21.9,x1:-17.1,z0:-319,z1:-226.8,st:1},{d:'D',x0:-21.9,x1:4.6,z0:-287.3,z1:-283.2,way:1},{d:'D',x0:-23.1,x1:-19.3,z0:-330.4,z1:-316,way:1,low:1}];
LANES.push(...LANES2);
export const lane=(x,z,r=0)=>{for(const L of LANES)if(x>L.x0+r&&x<L.x1-r&&z>L.z0+r&&z<L.z1-r)return L;return null};
export const STREETS=Object.fromEntries(LANES.filter(L=>L.st).map(L=>[L.d,{x:(L.x0+L.x1)/2,h:(L.x1-L.x0)/2,z0:L.z0,z1:L.z1}]));for(const q of STREETS2)STREETS[q.d]=q;
// flat roofs of that quarter, all at one height, joined by arches, planks and decks; ladders up to them; carts and corners to hide in
export const ROOF=8.92,ROOFS=[[54,62,-91.2,-68],[54,62,-120.8,-96.2],[54,62,-147,-125.8],[54,62,-183,-152],[67,84,-91.2,-68],[67,84,-120.8,-96.2],[67,70.5,-183,-152],[80.5,84,-183,-152],[67,84,-155.5,-152],[67,84,-183,-179.5],
 [89,97,-91.2,-68],[89,106,-120.8,-96.2],[89,106,-147,-125.8],[89,97,-183,-152],[31,89,-196,-188],[31,54,-183,-175],...ROOFS2].map(([x0,x1,z0,z1])=>({x0,x1,z0,z1})),
 KEMER=[[64.5,-80,0],[86.5,-107,0],[64.5,-139,0],...KEMER2],PLANKS=[[64.5,-110.5,0],[86.5,-76,0],[75.5,-93.7,1],[58,-123.3,1],[58,-149.5,1],[93,-149.5,1],[93,-93.7,1],[98,-123.3,1],[108.25,-114,0],[108.25,-136,0],[69,-185.5,1],[44,-185.5,1],[86.5,-170,0],[64.5,-168,0],...PLANKS2],   /* x, z, along z */
 LADDERS=[[66.95,-84.2,-1,0],[62.05,-119.75,1,0],[62.05,-130.8,1,0],[83.95,-103,1,0],[88.95,-103.2,-1,0],[88.95,-140.25,-1,0],[106.05,-127.2,1,0],[110.45,-109.4,-1,0],[41.4,-187.95,0,1],[71.5,-187.95,0,1],[53.4,-187.95,0,1],[42.2,-183.05,0,-1],[73.5,-179.4,0,1],[88.95,-164,-1,0],...LADDERS2].map(([x,z,nx,nz])=>({x,z,nx,nz})),
 HIDES=[[60.2-.1+3.2,-100.4],[87.6,-130.6],[55.55,-94.55],[79.2,-157.4],[107.2,-143.4],[56,-184.4],[65.6,-178.6],...HIDES2].map(([x,z])=>({x,z}));
export const CACHES=[{x:108.6,z:-93},{x:71.6,z:-178.4},{x:-30.9,z:-55.6},{x:30.9,z:-76.6},{x:29.9,z:-129.2},{x:-18.1,z:-300},{x:44.9,z:-125.4}];
// what a place is, in two languages: shown the first time one comes there. Dates and names are from the record; the plan of the streets is condensed.
export const PLACES=[
 [1,14,-121,-91,'Holy Trinity, the Armenian church of Pera. Consecrated on 18 June 1838.','Սուրբ Երրորդություն՝ Բերայի հայկական եկեղեցին։ Օծվել է 1838 թվականի հունիսի 18-ին։'],
 [40,46,-120,-87,'The Fish Market. The great doors of Holy Trinity open on to it.','Ձկան շուկան։ Այստեղ են բացվում Սուրբ Երրորդության մեծ դռները։'],
 [61,68,-119,-97,'The lane of the goldsmiths. Armenian masters were among the leading jewellers of the Ottoman capital.','Ոսկերիչների փողոցը։ Հայ վարպետները մայրաքաղաքի լավագույն ոսկերիչներից էին։'],
 [70,81,-179,-156,'A khan: workshops and stores round a court, locked at night with an iron-bound gate.','Խան՝ արհեստանոցներ և պահեստներ բակի շուրջը։ Գիշերը փակվում էր երկաթապատ դռնով։'],
 [2,26,-84.6,-80.6,'Cité de Péra, built in 1876 where the Naum Theatre burned in the fire of 1870.','Սիտե դը Բերա։ Կառուցվել է 1876-ին՝ 1870 թվականի հրդեհից այրված Նաում թատրոնի տեղում։'],
 [-47,-36,-364,-341,'Getronagan, the Central Armenian School of Galata. Opened on 1 September 1886.','Կեդրոնական վարժարան, Ղալաթիա։ Բացվել է 1886 թվականի սեպտեմբերի 1-ին։'],
 [-20,20,-226,-184,'The Galata Tower. Its cone was lost in the storm of 1875 and is still missing in 1915.','Ղալաթիայի աշտարակը։ Սրածայր տանիքը կործանվել է 1875 թվականի փոթորկից, 1915-ին այն դեռ չկա։'],
 [-35,-26,-51,-33,'A parish school. In 1915 Armenian parishes of the city kept schools of their own.','Թաղային դպրոց։ 1915-ին քաղաքի հայկական թաղերն ունեին իրենց դպրոցները։']];

// the squares of the outer quarters; what is told there is taken from Eugene Rogan, The Fall of the Ottomans, chapters 1, 3, 5, 6 and 7
for(const[k,en,hy]of[
 ["mosque","In August 1914 the mobilisation was posted on the doors of the mosques: all men of military age, to arms.","1914 թվականի օգոստոսին մզկիթների դռներին փակցրին զորահավաքի կոչը՝ զինվորական տարիքի բոլոր տղամարդիկ՝ զենքի։"],
 ["wire","The defeat at Sarikamish in the winter was kept secret. Whoever spoke of it was arrested.","Ձմռանը Սարիղամիշում կրած պարտությունը գաղտնի էր պահվում։ Ով խոսում էր դրա մասին, ձերբակալվում էր։"],
 ["court","In the war horses, grain and goods were taken from the shops. The owner was given a receipt.","Պատերազմի ժամանակ խանութներից բռնագրավում էին ձիեր, հացահատիկ և ապրանք։ Տերը ստանում էր միայն ստացական։"],
 ["coffee","On 18 March 1915 the Allied fleet was beaten back at the Dardanelles. In the capital the police went from house to house asking for flags.","1915 թվականի մարտի 18-ին դաշնակիցների նավատորմը հետ մղվեց Դարդանելի նեղուցում։ Մայրաքաղաքում ոստիկանները տնից տուն էին գնում և պահանջում դրոշներ կախել։"],
 ["fire","The street watchman carried water by day. By night he guarded the quarter and called out the fires.","Թաղի պահակը ցերեկը ջուր էր կրում։ Գիշերը հսկում էր թաղը և հրդեհի լուր տալիս։"],
 ["post","Two hundred and forty Armenians were arrested in the city that night. The list had been drawn up with the help of informers.","Այդ գիշեր քաղաքում ձերբակալեցին 240 հայի։ Ցուցակը կազմել էին մատնիչների օգնությամբ։"],
 ["bath","Since August 1914 nobody could draw more than five per cent of his savings from the bank in a month.","1914 թվականի օգոստոսից ոչ ոք չէր կարող ամսական բանկից հանել իր խնայողությունների հինգ տոկոսից ավելին։"],
 ["garden","In August 1896 some eight thousand Armenians were killed in this city. The older people have not forgotten.","1896 թվականի օգոստոսին այս քաղաքում սպանվեց շուրջ ութ հազար հայ։ Տարեցները չեն մոռացել։"],
 ["spring","A Christian could buy himself out of the army for 43 gold lira. In April 1915 the price rose to 50.","Քրիստոնյան կարող էր 43 ոսկի լիրա վճարել և ազատվել բանակից։ 1915 թվականի ապրիլին գինը դարձավ 50։"],
 ["oven","Sugar, coffee and tea grew dear, and people laid in what they could. Hunger hung over the cities.","Շաքարը, սուրճը և թեյը թանկացան, և մարդիկ պահեստավորում էին՝ ինչ կարող էին։ Քաղաքներին սով էր սպառնում։"],
 ["mansion","The ambassadors of Russia, Britain and France left in the autumn of 1914. The American stayed.","Ռուսաստանի, Բրիտանիայի և Ֆրանսիայի դեսպանները մեկնեցին 1914 թվականի աշնանը։ Ամերիկացին մնաց։"],
 ["orchard","The Straits were mined in August 1914 and the lights along the water put out. On 27 September they were closed, and the merchant ships stopped coming.","1914 թվականի օգոստոսին նեղուցներն ականապատեցին, և ափերի լույսերը մարեցին։ Սեպտեմբերի 27-ին նեղուցները փակեցին, և առևտրական նավերն այլևս չէին գալիս։"]]){const q=SQ[k];PLACES.push([q.x0+2,q.x1-2,q.z0+2,q.z1-2,en,hy])}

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

export function buildCity(scene,kit,props,kit2,kit3,kit4,kit5,kit6){
  const vit=[];   // shop windows: real things close by, a picture of them far away
  const M={
    stone:facade('stone'),wood:facade('wood'),brick:facade('brick'),
    cob:wet(pbr('cob',{b:1.1,grime:.9,rough:.85,nrm:1.4})),ash:pbr('stone',{b:1.3,grime:.7,c:0xd2d8e6}),pave:pbr('pave',{b:1.05,grime:.8}),
    tile:pbr('roof',{s:.8,b:1.1,grime:.7}),plank:pbr('plank',{b:1.25,grime:.6}),cloth:0,
    plain:patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85}),.4),iron:patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.45})),
    glow:patch(new THREE.MeshBasicMaterial({vertexColors:true})),
    dash:patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.45,side:2})),gate:ashlar(pbr('trim',{b:1.3,grime:.9}),.45,1.15),far:patch(new THREE.MeshStandardMaterial({map:ptex('tex/far_d.jpg',1,0),emissiveMap:ptex('tex/far_e.jpg',1,0),emissive:new THREE.Color(2.3,1.8,1.25),emissiveIntensity:1.4,vertexColors:true,roughness:.9})),rail:patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.85})),leafc:0,hull:pbr('boards',{s:.9,b:2.2,side:2,grime:.7}),net:0,
  };
  for(const k of['stone','wood','brick'])patch(M[k],.6);
  const leafM=new THREE.MeshStandardMaterial({map:ptex('tex/leaf.png',1,0),alphaTest:.35,side:2,vertexColors:true,roughness:.8});leafM.color.setRGB(2.1,2.15,1.35);M.leafc=wind(patch(leafM),'leaf');
  {const[c,g]=cv(256);g.strokeStyle='#cfc3a0';g.lineWidth=3;for(let i=-256;i<512;i+=16){g.beginPath();g.moveTo(i,0);g.lineTo(i+256,256);g.moveTo(i+256,0);g.lineTo(i,256);g.stroke()}M.net=patch(new THREE.MeshStandardMaterial({map:tex(c),alphaTest:.4,side:2,vertexColors:true,roughness:1}))}
  const bat={},chim=[],bloom=[],fires=[],spouts=[],flames=[],crane=[],hang=[],side0=pbr('stone',{s:.8,c:0x9c8876,b:1.1,grime:.6});let hullG;let into='',zone='',mute=0;const quarters={},grp=z=>quarters[z]||=Object.assign(new THREE.Group(),{name:'quarter '+z});
  const col=new THREE.Color();
  let XF=null; // when set, everything added is carried along by this transform
  function add(m,geo,mat,color=0xffffff,mul=1){if(mute)return;if(XF)mat=mat?XF.clone().multiply(mat):XF;
    if(geo.index)geo=geo.toNonIndexed();if(mat)geo.applyMatrix4(mat);
    col.set(color).multiplyScalar(mul);const n=geo.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([col.r,col.g,col.b],i*3);
    geo.setAttribute('color',new THREE.BufferAttribute(a,3));geo.computeBoundingBox();
    const k=m+'|'+(into||(zone?'@'+zone:0)||Math.floor(geo.boundingBox.min.z/70));(bat[k]||=[]).push(geo);
  }
  const T=(x,y,z,ry=0,rx=0,rz=0)=>new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z);
  const scaleUV=(geo,w,h,d,s)=>{const u=geo.attributes.uv,f=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let i=0;i<24;i++){const q=f[i>>2];u.setXY(i,u.getX(i)*q[0]/s,u.getY(i)*q[1]/s)}};
  // box centred on x,z with its base at y, inside frame P
  const box=(m,w,h,d,x,y,z,c,P,s=2,ry=0)=>{const g=new THREE.BoxGeometry(w,h,d);scaleUV(g,w,h,d,s);const t=T(x,y+h/2,z,ry);add(m,g,P?P.clone().multiply(t):t,c)};
  const cyl=(m,r1,r2,h,x,y,z,c,P,n=12,uv=1)=>{const g=new THREE.CylinderGeometry(r1,r2,h,n),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*uv*r2*3,u.getY(i)*uv*h/2);const t=T(x,y+h/2,z);add(m,g,P?P.clone().multiply(t):t,c)};
  const ball=(m,r,x,y,z,c,sy=1,half=0)=>{const S=r*Math.max(1,sy),n=S<.045?7:S<.09?10:S<.2?14:20,g=new THREE.SphereGeometry(r,n,half?Math.ceil(n/2):S<.045?5:Math.round(n*.7),0,Math.PI*2,0,half?Math.PI/2:Math.PI);g.scale(1,sy,1);add(m,g,T(x,y,z),c)};
  const face=(m,w,h,d,x,y,z,c,P)=>{const g=new THREE.BoxGeometry(w,h,d),u=g.attributes.uv,ou=Math.floor(rnd()*4)/4,ov=Math.floor(rnd()*4)/4,fl=Math.max(1,Math.round(h/3.4));
    for(let i=0;i<24;i++){const f=i>>2,n=Math.max(1,Math.round((f<2?d:w)/3));if(f===2||f===3)u.setXY(i,.004,.004);else u.setXY(i,ou+u.getX(i)*n/4,ov+u.getY(i)*fl/4)}
    const t=T(x,y+h/2,z);add(m,g,P?P.clone().multiply(t):t,c)};
  // background houses: photographed fronts on all four sides, base, eaves, chimney
  const CELL={stone:[[0,0,9,14.6],[1,0,10.5,18.1],[2,0,9,18.1],[3,0,11,14.6]],wood:[[0,1,7,6.2],[1,1,7.5,9.3],[2,1,7,9.3],[3,1,8.4,9.3]]};
  const far=(kind,x,y,z,c,ry=0,S=1)=>{const L=CELL[kind],[i,j,w0,h0]=L[Math.floor(rnd()*4)],w=w0*S*R(.94,1.1),h=h0*S,d=w0*S*R(.8,1.05),P=T(x,y,z,ry),b=new THREE.BoxGeometry(w,h,d),u=b.attributes.uv;for(let q=0;q<24;q++){const f=q>>2,roof=f===2||f===3;u.setXY(q,roof?.002:(i+.004+u.getX(q)*.992)/4,roof?.002:(j+.003+u.getY(q)*.994)/2)}b.translate(0,h/2,0);add('far',b,P.clone(),c);
    const g=new THREE.BoxGeometry(w+.1,5,d+.1);g.translate(0,-2.5,0);add('plain',g,P.clone(),0x8a8074);hip(w+1.5*S,d+1.5*S,2.3*S,0,h,0,0xffffff,P);const e=new THREE.BoxGeometry(w+1.3*S,.18*S,d+1.3*S);e.translate(0,h,0);add('plain',e,P.clone(),0x5a4636);const k=new THREE.BoxGeometry(.7*S,2.2*S,.7*S);k.translate(w*R(-.3,.3),h+1.9*S,d*R(-.2,.2));k.computeBoundingBox();const kb=k.boundingBox;chim.push(new THREE.Vector3((kb.min.x+kb.max.x)/2,h+3*S,(kb.min.z+kb.max.z)/2).applyMatrix4(P));add('plain',k,P.clone(),0x9a6a55);return h};
  const hip=(w,d,h,x,y,z,c,P)=>{const g=new THREE.ConeGeometry(Math.SQRT1_2,1,4,1);g.rotateY(Math.PI/4);g.scale(w,h,d);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*w,u.getY(i)*2);const t=T(x,y+h/2,z);add('tile',g,P?P.clone().multiply(t):t,c)};
  const ribbon=(m,za,zb,a,b,dy,c,s=3,st=1)=>{const p=[],uv=[],n=[];const v=(x,z)=>{p.push(x,gh(z)+dy,z);uv.push(x/s,z/s);n.push(0,1,0)};
    for(let z=za;z>zb;z-=st){const y=Math.max(z-st,zb),A=a(z),B2=b(z),C=a(y),D=b(y);v(A,z);v(B2,z);v(C,y);v(B2,z);v(D,y);v(C,y)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));add(m,g,null,c)};
  const crown=(x,y,z,rx,ry,n,c=0xffffff,S=1)=>{for(let i=0;i<n;i++){const a=rnd()*6.28,v=Math.acos(2*rnd()-1),q=Math.pow(rnd(),.35),g=new THREE.PlaneGeometry(S*R(.9,1.5),S*R(.9,1.5));add('leafc',g,T(x+Math.sin(v)*Math.cos(a)*rx*q,y+Math.cos(v)*ry*q,z+Math.sin(v)*Math.sin(a)*rx*q,rnd()*6.28,R(-.7,.5),R(-.6,.6)),c,.55+.55*q*(.5+.5*Math.cos(v)))}};
  const plane=(x,z,h=7)=>{const y=gh(z);cyl('plank',.2,.34,h*.62,x,y-.2,z,0xcfc6b0,null,10);for(let i=0;i<4;i++){const a=i*1.6+rnd(),g=new THREE.CylinderGeometry(.05,.12,h*.42,6);g.translate(0,h*.21,0);add('plank',g,T(x,y+h*.5,z,a,.7),0xcfc6b0)}crown(x,y+h*.86,z,h*.42,h*.3,150,0xffffff,1.15)};
  const solid=(x,z,w,d,h,y=gh(z))=>obst.push({x,z,hx:w/2,hz:d/2,y0:y-1,y1:y+h});

  const lampP=[],pput={};const prop=(n,x,y,z,ry=0,s=1)=>{const m=T(x,y,z,ry).multiply(new THREE.Matrix4().makeScale(...(Array.isArray(s)?s:[s,s,s])));m.zone=zone;if(!mute)(pput[n]||=[]).push(m)};
  // ---------- ground
  ribbon('cob',30,QUAY,()=>-310,()=>-60,0,0x8d8a86,3,4);ribbon('cob',30,QUAY,()=>60,()=>310,0,0x8d8a86,3,4);
  for(let x=-60;x<60;x+=20)ribbon('cob',30,QUAY,()=>x,()=>x+20,0,0xffffff,2.4,2);
  for(const s of[-1,1]){const o=(k)=>z=>cx(z)+s*(wid(z,s)-k);const a=s<0?o(-.3):o(1.7),b=s<0?o(1.7):o(-.3);
    for(const[p,q]of[[20,-90],[-122,-178]])ribbon('pave',p,q,a,b,.14,0xd9d0c2,2);
    if(s<0)for(const r of[-.72,.72]){ribbon('pave',20,-178,z=>cx(z)+r-.17,z=>cx(z)+r+.17,.010,0x9c9a98,1.1);ribbon('plain',20,-178,z=>cx(z)+r-.045,z=>cx(z)+r+.065,.018,0x1a1715);ribbon('rail',20,-178,z=>cx(z)+r-.042,z=>cx(z)+r+.016,.026,0x8d8780)}}
  for(let z=-230;z>-326;z-=1)box('pave',9.6,.5,.42,cx(z),gh(z)-.42,z,0xcfc4b2,null,2); // stepped street
  box('ash',620,6,2,0,-4,QUAY,0xb5aa98);

  // ---------- buildings
  const signs=[],bench0=[],corner={};const crownB=(x,y,z,r,n,c)=>{for(let i=0;i<n*3;i++)ball('plain',R(.02,.034),x+R(-r,r)*.8,y+R(-r,r)*.6,z+R(-r,r)*.6,i%3?0x5f7f42:c,.8)};
  const SIGN=[['IMPRIMERIE','ՏՊԱՐԱՆ','مطبعه'],['LIBRAIRIE','ԳՐԱԽԱՆՈՒԹ','ΒΙΒΛΙΟΠΩΛΕΙΟΝ'],['PHARMACIE','ԴԵՂԱՏՈՒՆ','ΦΑΡΜΑΚΕΙΟΝ'],['CAFÉ DE PÉRA','ΚΑΦΕΝΕΙΟΝ','قهوه'],['TAILLEUR','ԴԵՐՁԱԿ',''],['PÂTISSERIE','ΖΑΧΑΡΟΠΛΑΣΤΕΙΟΝ',''],['PHOTOGRAPHIE','ԼՈՒՍԱՆԿԱՐԻՉ',''],['HÔTEL','اوتل','ΞΕΝΟΔΟΧΕΙΟΝ']];
  const signTex=SIGN.map((s,i)=>{const[c,g]=cv(768,128);g.fillStyle=['#5c1c18','#17382f','#1b2c50','#3a2414'][i%4];g.fillRect(0,0,768,128);g.strokeStyle='#d9b464';g.lineWidth=5;g.strokeRect(9,9,750,110);g.fillStyle='#f0d79a';g.textAlign='center';g.textBaseline='middle';
    g.font="54px Federo,serif";g.fillText(s[0],384,46,700);g.font="600 31px 'Noto Serif Armenian',Amiri,Sylfaen,serif";g.fillText(s.slice(1).filter(Boolean).join('     '),384,95,700);return tex(c,1,0)});
  let sn=0;const hangs=[];
  const pastel=[0xf2dfbd,0xe9c9a4,0xd9b8a8,0xc9cfc6,0xe6d6c6,0xf0e3cf,0xbfc4cf],timber=[0xd9ae7c,0xb98a66,0xe6cda0,0xa9b3a0,0xc98468,0xa8988a,0xeedcbc];
  // Buildings come from quarter.glb, modelled in Blender. One instance per lot, stretched slightly to fit.
  const KW={stone1:9,stone2:10.5,stone3:9,stone4:11,wood1:7,wood2:7.5,wood3:7,wood4:8.4,church:1,tower:1,fountain:1,pass1:10,passw:7,stone5:7.5,stone6:9.5,wood5:7.5,wood6:6.5,school:17,han:19,hamam:15,masjid:10,gwall:6,arcade:5.5,flanks:8.7,flankw:7.8,bgs1:10,bgs2:8.5,bgw1:8,bgw2:7,ter1:6,ter2:5.2,ter3:6.6,ter4:5.6,khanb:4,khang:4,kemer:5,chapel:7,khach:1,well:1,deck:5,ladder:1,plank:5.6,konak:12,ahsap1:5.4,ahsap2:6.6,ahsap3:6,cesme:1,kule:1,bazar:5,dukkan:4,cardak:1,ptt:1,karakol:1,bahce:6,firin:1,st_fruit:1,st_greens:1,st_spice:1,st_bread:1,st_fish:1,st_cloth:1,st_copper:1,araba:1},put={};
  const place=(n,P,w,c=0xffffff,sh=-1,hy=1)=>{const m=P.clone().multiply(new THREE.Matrix4().makeScale((w??KW[n])/KW[n],hy,1)),z=m.elements[14];(put[n+'|'+(zone||(z>-125?0:z>-229?1:2))]||=[]).push([m,c,sh])};
  const SHOPS=[2,2,0,4,3,1,2,4],posters=[];
  // every front door one can go in by: where it is on the plot, and what lies behind it
  const DX={stone1:1/3,stone2:-.375,stone3:-1/3,stone4:1/3,wood1:-1/3,wood2:-1/3,wood3:-.25,wood4:-1/3,stone5:0,stone6:0,wood5:1/3,wood6:0,school:0,hamam:0,masjid:-.125,han:0,ter1:-.308,ter2:-.308,ter3:.379,ter4:0,konak:0,ahsap1:-.343,ahsap2:-.371,ahsap3:-.358},SIGNS=['press','book','farm','cafe','tail','cake','foto','hotel'],ways=[];let wn=0;
  const way=(n,P,w,k)=>{const v=new THREE.Vector3(DX[n]*w,0,1).applyMatrix4(P),d=new THREE.Vector3(0,0,1).transformDirection(P);wn++;ways.push({x:v.x,z:v.z,nx:d.x,nz:d.z,k:k??({wood6:'groc',han:'groc',stone6:'groc',school:'school',hamam:'bath',masjid:'masj'}[n]||(n[0]==='w'?['sofa','home'][wn%2]:['home','groc'][wn%2]))})};
  let hv=0,gap=0;   // gap: a plot left open for a side street
  function house(P,w,fl,kind,o={}){
    hv++;const n=kind==='wood'?(fl<2?'wood1':['wood2','wood3','wood4'][hv%3]):fl>=4?['stone2','stone3'][hv%2]:['stone1','stone4'][hv%2];
    const sg=kind!=='wood'&&o.sign!==0&&rnd()<.75;
    const hc=pick(kind==='wood'?timber:kind==='brick'?[0xc98a70,0xb8786a]:pastel);if(gap){if(sg)sn++;if(gap!==1)place(gap,P,w,hc);return}place(n,P,w,hc,sg?SHOPS[sn%8]:5);way(n,P,w,sg?SIGNS[sn%8]:undefined);
    {const pier={stone1:1.5,stone2:0,stone3:1.5,stone4:1.83}[n];if(pier!==undefined)for(const q of pier?[-1,1]:[0])if((hv*3+q+1)%4)posters.push([P.clone().multiply(T(q*pier*w/KW[n],1.85,.035)),(hv+q+6)%6])}
    if(sg){const m=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w-2,4.6),.62),patch(new THREE.MeshStandardMaterial({map:signTex[sn%8],roughness:.6}),.5));sn++;m.applyMatrix4(P.clone().multiply(T(0,3.74,.16)));signs.push(m);hangs.push([P.clone(),w,(sn-1)%8])}
  }
  const MOUTH={'-1|-23.05':1,'-1|-41.41':'pass1','-1|-183.60':1,'1|-35.78':'pass1','1|-64.86':1,'1|-159.17':'pass1','1|-82.66':'pass1','1|-183.60':1,'-1|-286.51':1};
  const front=(z,s)=>{const k=(cx(z+.5)-cx(z-.5));return T(cx(z)+s*wid(z,s),gh(z),z,Math.atan2(-s,s*k))};
  const DOOR={'-30-1':1,'-721':1,'-146-1':1,'-2681':1,'-306-1':1};
  const wants=[[-30,-1,'The Garabedian family'],[-72,1,'Dr. Nersesian'],[-146,-1,'Miss Arshaluys, the teacher'],[-268,1,'The Manukian family'],[-306,-1,'Old Mihran, the poet']];
  for(const s of[-1,1]){let z=16;while(z>-326){
    if(s>0&&z<=-90&&z>-122){z=-122;continue}
    if(z<=-178&&z>-228){z-=11.2;const zc=z+5.6;gap=MOUTH[s+'|'+zc.toFixed(2)]||0;if(zc>-226)house(front(zc,s),11,pick([3,4]),'stone');gap=0;continue}
    if(z<=-228&&z>-247){z=-247;continue}
    const low=z<-228,w=low?R(6,8.4):R(8,11.5);let end=z-w;for(const q of[-90,-178,-328])if(z>q&&end<q)end=q;if(s>0&&z>-90&&end<-90)end=-90;
    const W=z-end,zc=(z+end)/2;if(z===-247)corner[s]=[zc,W/2+.125];gap=MOUTH[s+'|'+zc.toFixed(2)]||0;if(W>3.4)house(front(zc,s),W+.25,low?(z>-275?1:2):pick(z>-122?[3,4,4]:[2,3,3]),low?'wood':z>-122?'stone':pick(['stone','brick','wood']),{bay:W-1.6});
    gap=0;z=end}}
  // hanging trade signs: a scrolled iron bracket out over the pavement; the board itself swings (life.js)
  hangs.forEach(([P,w,k])=>{const X=-(w/2-.42),Y=4.72,I=0x1d1f24;box('iron',.09,.62,.03,X,Y-.44,.12,I,P);box('iron',.035,.035,1.12,X,Y,.66,I,P);ball('iron',.035,...new THREE.Vector3(X,Y+.018,1.23).applyMatrix4(P).toArray(),0xb8924a);
    const curve=(pts,r)=>add('iron',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q=>new THREE.Vector3(X,Y+q[0],q[1]))),18,r,5),P,I);
    curve([[-.38,.12],[-.34,.4],[-.18,.66],[-.02,.82]],.013);curve([[-.17,.2],[-.1,.27],[-.13,.36],[-.21,.36],[-.24,.28],[-.2,.24]],.009);
    const v=new THREE.Vector3(X,Y,.80).applyMatrix4(P),d=new THREE.Vector3(0,0,1).transformDirection(P);hang.push([v.x,v.y,v.z,Math.atan2(d.x,d.z),k])});
  void DOOR;const doorSpots=[];
  const doorway=(z,name,P)=>{
    // dressed stone doorway: pilasters on bases, lintel with a keystone, cornice, two worn steps
    const SC=0xd9d2c4,SD=0xc6beb0;box('gate',2.3,3.1,.5,0,-.1,.1,SD,P);doorSpots.push(P);box('gate',2.6,.2,1.15,0,-.12,.62,SD,P);box('gate',2.3,.12,.8,0,-.12,.5,SC,P);
    for(const e of[-1,1]){box('gate',.34,2.3,.2,e*.95,.2,.42,SC,P);box('gate',.4,.24,.27,e*.95,0,.44,SD,P);box('gate',.4,.1,.26,e*.95,2.42,.44,SD,P);box('gate',.05,2.46,.12,e*.755,.02,.4,SD,P)}
    box('gate',2.28,.36,.2,0,2.52,.42,SC,P);{const g=new THREE.CylinderGeometry(.19,.125,.4,4,1);g.rotateY(Math.PI/4);g.scale(1,1,.55);add('gate',g,P.clone().multiply(T(0,2.7,.5)),0xe2dccf)}box('gate',2.46,.07,.3,0,2.88,.44,SD,P);box('gate',2.6,.08,.4,0,2.95,.44,SC,P);for(let q=-8;q<=8;q++)box('gate',.07,.06,.07,q*.142,2.82,.545,SC,P);
    box('iron',.02,.5,.02,-.95,1.25,.55,0xb89048,P);cyl('iron',.03,.03,.06,-.95,1.2,.56,0xb89048,P,12);cyl('iron',.05,.05,.02,-.95,1.76,.54,0xb89048,P,14);   // bell pull
    for(const e of[-1,1])box('iron',.02,.2,.02,1.02+e*.09,.08,.85,0x1c1e22,P);box('iron',.2,.02,.05,1.02,.17,.85,0x1c1e22,P);   // boot scraper
    if(Math.abs(z+30)<1||z<-140)for(const e of[-1,1]){const q=new THREE.Vector3(e*1.34,0,.62).applyMatrix4(P);cyl('plain',.17,.115,.3,e*1.34,-.06,.62,0xb8704a,P,16);cyl('plain',.185,.185,.05,e*1.34,.2,.62,0xc27a52,P,16);crown(q.x,q.y+.46,q.z,.2,.24,9,0x9db27a,.3);crownB(q.x,q.y+.5,q.z,.19,5,e>0?0xf4efe6:0xe9a0b0)}
    box('iron',.05,.05,.62,0,3.32,.5,0x222222,P);cyl('iron',.012,.012,.1,0,3.23,.74,0x222222,P,6);cyl('iron',.02,.17,.13,0,3.12,.74,0x1f2126,P,6);cyl('glow',.125,.085,.27,0,2.85,.74,0x6fa4f0,P,6);cyl('iron',.1,.07,.04,0,2.81,.74,0x1f2126,P,6);for(let i=0;i<6;i++){const a2=i*Math.PI/3+Math.PI/6;box('iron',.014,.28,.014,Math.sin(a2)*.118,2.85,.74+Math.cos(a2)*.118,0x1f2126,P)}
    const v=new THREE.Vector3(0,1.5,.9).applyMatrix4(P);doors.push({x:v.x,y:v.y,z:v.z,name,done:0,nx:P.elements[8],nz:P.elements[10]})};
  for(const[z,s,name]of wants)doorway(z,name,front(z,s));
  house(T(0,gh(14),Z0+3,Math.PI),16,4,'stone',{sign:0});
  for(const s of[-1,1]){house(T(s*14.5,gh(-178),-178.42,Math.PI),15.6,4,'stone',{d:9});                 // north side of the tower square
    for(let i=0;i<4;i++){gap=s<0&&i===1?1:0;house(T(s*(10.2+i*11),1.9,-328.4,Math.PI),11,3,i%2?'brick':'stone',{d:9});if(gap)place('pass1',T(-21.2,1.9,-328.4,Math.PI),10,0xe9c9a4,5,1.22);gap=0}   // Karaköy front
    for(let i=0;i<5;i++){gap=kit2&&s<0&&(i===1||i===2)?1:0;house(T(s*48,1.8,-334-i*12,-s*Math.PI/2),11.8,3,i%2?'stone':'brick');gap=0}
    {const w=s<0?12:17,x=s<0?-10.9:13.3;box('ash',w,1.1,.5,x,25.9,-228,0xe8dcc8);solid(x,-228,w,.6,1.1,26)}}
  // hillside behind
  for(let x=-300;x<=300;x+=13)for(let z=-20;z>-386;z-=14){const X=x+R(-3,3),Zz=z+R(-3,3),a=Math.abs(X);
    if(a<(Zz<-322?66:Zz<-236?18:Zz<-170?40:34))continue;if(Zz>-236&&a<60&&Zz<-215)continue;
    const y=gh(Zz),k=Zz<-236?pick(['wood','wood','wood','stone']):pick(['wood','stone','stone']);const nearby=kit2&&a<112,taken=X<-5&&X>-52&&Zz>-68&&Zz<-4||X>5&&X<60&&Zz<-18&&Zz>-138||X>5&&X<52&&Zz<-116&&Zz>-202||kit3&&X>40&&X<128&&Zz<-54&&Zz>-206||(X>112&&X<290||X<-30&&X>-222)&&Zz<8&&Zz>-206||X<-5&&X>-39&&Zz<-216&&Zz>-334;mute=nearby||taken?1:0;far(k,X,y,Zz,pick(k==='wood'?timber:pastel),pick([0,0,1.57,-1.57,3.14])+R(-.12,.12));mute=0;if(taken){chim.pop();if(rnd()<.16){R(0,1);R(0,1);R(0,1);R(0,1)}continue}if(nearby)place((k==='wood'?['bgw1','bgw2']:['bgs1','bgs2'])[Math.abs(Math.round(X*7))%2],T(X,y,Zz,(Math.round(Zz)%2?Math.PI/2*(X<0?1:-1):0)+((X*13)%1)*.12),undefined,(k==='wood'?timber:pastel)[Math.abs(Math.round(X+Zz))%7]);if(rnd()<.16){const x2=X+R(5.5,7)*(X<0?-1:1);cyl('plain',.05,R(1,1.5),R(8,14),x2,y,Zz+R(-4,4),0x24382c,null,9)}}

  // ---------- Galata Tower. The cone was lost in the storm of 1875 and only came back in the 1960s.
  {const{x,z}=TOWER,y=gh(z);place('tower',T(x,y,z,.9),1);
   obst.push({x,z,r:9.2,y0:y-2,y1:y+50});flags.push([x,y+56.4,z,4.4])}

  const lan=(x,y,z,S=1,c=0xffc06a,far0=0)=>{cyl('glow',.15*S,.1*S,.32*S,x,y,z,c,null,6);cyl('iron',.03*S,.21*S,.17*S,x,y+.32*S,z,0x1c1e23,null,6);cyl('iron',.12*S,.09*S,.05*S,x,y-.04*S,z,0x1c1e23,null,6);if(far0)return;ball('iron',.03*S,x,y+.52*S,z,0x1c1e23);for(let i=0;i<6;i++){const a=i*Math.PI/3+Math.PI/6;add('iron',new THREE.BoxGeometry(.016*S,.33*S,.016*S),T(x+Math.sin(a)*.128*S,y+.16*S,z+Math.cos(a)*.128*S,a,.15),0x1c1e23)}};

  // ---------- Holy Trinity Armenian church courtyard
  {const x0=cx(-106),y=gh(-106),P=T(x0+24.2,y,-106,-Math.PI/2);
   place('church',P,1);
   for(const[a,b]of[[-90.4,-101],[-111,-121.6]]){const m=(a+b)/2,L=a-b;box('ash',.6,1.1,L,x0+7,y,m,0xf0e2ca);solid(x0+7,m,.7,L,1.1,y);for(let z=a-.3;z>b;z-=.35)box('iron',.05,1.6,.05,x0+7,y+1.1,z,0x191a20);box('iron',.07,.07,L,x0+7,y+2.6,m,0x191a20)}
   {const G=T(x0+7,y,-106,-Math.PI/2),SC=0xd9d2c4,SD=0xc2baab;   // the gate: dressed piers, a round arch with a cross, two iron leaves standing open
    for(const e of[-1,1]){const X=e*4.5,z=-106+X;box('gate',1.1,3.5,1.1,X,0,0,SC,G);box('gate',1.3,.4,1.3,X,0,0,SD,G);box('gate',1.34,.16,1.34,X,3.5,0,SD,G);box('gate',1.0,.5,1.0,X,3.66,0,SC,G);box('gate',1.24,.12,1.24,X,4.16,0,SD,G);solid(x0+7,z,1.2,1.2,4.4,y);for(const f of[-1,1]){box('iron',.36,.04,.04,x0+7+f*.72,y+3.26,z,0x1c1e23);lan(x0+7+f*.86,y+2.68,z)}lamps.push([x0+5.9,y+2.8,z]);
     for(let q=0;q<9;q++){const u=.42+q*.36,h=2.1+Math.sin(q/8*1.57)*.55,X2=e*3.93,Z2=.35+u;cyl('iron',.018,.018,h,X2,.12,Z2,0x191a20,G,8);add('iron',new THREE.ConeGeometry(.035,.13,6),G.clone().multiply(T(X2,.18+h,Z2)),0x8f7440)}for(const h of[.25,1.15,2.0])box('iron',.045,.05,3.1,e*3.93,h,1.95,0x191a20,G);for(let q=0;q<4;q++){const g=new THREE.TorusGeometry(.15,.013,6,18);add('iron',g,G.clone().multiply(T(e*3.93,.72,.95+q*.7,1.571)),0x23252c)}}
    {const arch=(ax,ay,bx,by,d,z,c)=>{const q=new THREE.Shape();q.moveTo(ax,0);q.absellipse(0,0,ax,ay,0,Math.PI,false);q.lineTo(-bx,0);q.absellipse(0,0,bx,by,Math.PI,0,true);q.lineTo(ax,0);const g=new THREE.ExtrudeGeometry(q,{depth:d,bevelEnabled:false,curveSegments:26});add('gate',g,G.clone().multiply(T(0,3.62,z-d/2)),c)};arch(4.85,1.72,3.98,1.14,.62,0,SC);arch(5.0,1.86,4.72,1.66,.82,0,SD);arch(4.12,1.25,3.94,1.12,.74,0,SD);
     box('gate',.46,.86,.9,0,4.68,0,SC,G);box('plain',.09,.95,.09,0,5.5,0,0xb8a06a,G);box('plain',.54,.09,.09,0,6.06,0,0xb8a06a,G);for(const[a,b]of[[0,6.46],[-.29,6.105],[.29,6.105]])add('plain',new THREE.SphereGeometry(.075,10,8),G.clone().multiply(T(a,b,0)),0xb8a06a)}}
   for(const s of[90.2,121.8])box('ash',17.5,7,.6,x0+15.6,y,-s,0xe2d3ba);
   for(const s of[90.2,121.8]){const m=s>100?1:-1;box('gate',17.6,.14,.8,x0+15.6,y+7,-s,0xc9c1b2);for(const[u,h]of[[9.4,3.2],[13.8,4.6],[18.2,3.6],[22,4.9]])for(let q=0;q<h*3;q++){const t=q/(h*3);crown(x0+u+R(-.5,.5)*(1.4-t),y+.3+t*h,-s+m*.38,.55*(1.3-t),.4,3,0x86a06a,.42)}   // coping and ivy on the yard walls
     for(let q=0;q<5;q++){const x=x0+9.6+q*2.7,z=-s+m*1.15,c=[0xc8384a,0xf0e4d4,0xd97a8e][q%3];crown(x,y+.42,z,.42,.36,12,0x7f9a62,.34);crownB(x,y+.55,z,.42,7,c)}
     const z=-s+m*2.1;box('gate',2.6,.12,.5,x0+15.4,y+.42,z,0xcfc8ba);for(const e of[-1,1])box('gate',.3,.44,.42,x0+15.4+e*1,y,z,0xbdb5a6);solid(x0+15.4,z,2.6,.5,.54,y)}
   for(const[x,z,h]of[[12,-94,9.6],[13,-117.5,8.8],[20,-93.5,10.4]]){cyl('plank',.13,.24,2.2,x0+x,y,z,0x7a6250);{const g=new THREE.ConeGeometry(.74,h-1.2,10,5),p=g.attributes.position;for(let q=0;q<p.count;q++){const t=(p.getY(q)/(h-1.2))+.5,k=Math.sin(Math.min(1,t*3.2)*1.57)*(1.05-.25*t);p.setX(q,p.getX(q)*k);p.setZ(q,p.getZ(q)*k)}g.computeVertexNormals();add('plain',g,T(x0+x,y+1.0+(h-1.2)/2,z),0x24331f)}   // cypress: a dark heart inside, sprays of green following the flame shape
    for(let q=0;q<230;q++){const t=Math.pow(rnd(),1.15),a=rnd()*6.28,w=(.30+.78*Math.sin(Math.min(1,t*3+.12)*1.57))*Math.pow(1-t,.62)*.98,g=new THREE.PlaneGeometry(R(.45,.75),R(.8,1.25));add('leafc',g,T(x0+x+Math.cos(a)*w,y+1.25+t*(h-1.5),z+Math.sin(a)*w,-a+Math.PI/2,R(-.3,.1),R(-.3,.3)),pick([0x4c6a40,0x567548,0x415c38,0x638052]))}solid(x0+x,z,.9,.9,3,y)}
   // two cross-stones, as they stand in every Armenian churchyard
   {const[c,g]=cv(384,768),S1='#8d7a68',HI='rgba(255,236,208,.55)',LO='rgba(30,18,12,.75)';g.fillStyle=S1;g.fillRect(0,0,384,768);const cut=(f,w)=>{g.lineJoin=g.lineCap='round';g.save();g.translate(2.5,3);g.strokeStyle=LO;g.lineWidth=w+5;f();g.stroke();g.restore();g.save();g.translate(-1.5,-2);g.strokeStyle=HI;g.lineWidth=w+1;f();g.stroke();g.restore();g.strokeStyle='#a8947e';g.lineWidth=w;f();g.stroke()};
    const rct=(x,y,w,h)=>()=>{g.beginPath();g.rect(x,y,w,h)};cut(rct(16,16,352,736),7);cut(rct(62,96,260,560),6);
    for(let i=0;i<14;i++)for(const x of[39,345]){const y0=70+i*48;cut(()=>{g.beginPath();g.moveTo(x-13,y0);g.quadraticCurveTo(x+16,y0+12,x-13,y0+24);g.quadraticCurveTo(x+16,y0+36,x-13,y0+48);g.moveTo(x+13,y0);g.quadraticCurveTo(x-16,y0+12,x+13,y0+24);g.quadraticCurveTo(x-16,y0+36,x+13,y0+48)},4)}   // interlace down both sides
    for(let i=0;i<5;i++)cut(()=>{g.beginPath();g.arc(82+i*55,56,17,0,7);g.moveTo(82+i*55+9,56);g.arc(82+i*55,56,9,0,7)},4);
    cut(()=>{g.beginPath();g.moveTo(192,150);g.lineTo(192,500);g.moveTo(104,262);g.lineTo(280,262)},24);for(const[x,y0,dx,dy]of[[192,150,0,-1],[104,262,-1,0],[280,262,1,0],[192,500,0,1]])for(const e of[-1,1])cut(()=>{g.beginPath();g.arc(x+dx*8+dy*e*17,y0+dy*8+dx*e*17,10,0,7)},6);   // the cross with flared, budded arms
    for(const e of[-1,1])cut(()=>{g.beginPath();g.moveTo(192,512);g.bezierCurveTo(192+e*40,500,192+e*112,470,192+e*98,396);g.bezierCurveTo(192+e*92,360,192+e*50,372,192+e*58,410);g.moveTo(192+e*70,470);g.quadraticCurveTo(192+e*36,440,192+e*30,398)},8);   // the leaves that grow from its foot
    for(let k=3;k>0;k--)cut(()=>{g.beginPath();g.arc(192,584,k*18,0,7)},5);for(let i=0;i<12;i++)cut(()=>{g.beginPath();g.moveTo(192+Math.cos(i*.5236)*20,584+Math.sin(i*.5236)*20);g.lineTo(192+Math.cos(i*.5236)*50,584+Math.sin(i*.5236)*50)},4);for(let i=0;i<8;i++)cut(()=>{g.beginPath();g.arc(56+i*39,704,13,Math.PI,0)},5);
    for(let i=0;i<5200;i++){g.fillStyle=rnd()<.55?'rgba(20,14,10,.10)':'rgba(255,240,215,.09)';g.fillRect(rnd()*384,rnd()*768,R(1,4),R(1,4))}for(let i=0;i<26;i++){g.fillStyle=pick(['rgba(150,150,96,.16)','rgba(96,112,80,.16)','rgba(210,196,160,.14)']);g.beginPath();g.ellipse(rnd()*384,rnd()*768,R(6,30),R(5,22),rnd()*3,0,7);g.fill()}
    const f=patch(new THREE.MeshStandardMaterial({map:tex(c,1,0),bumpMap:tex(c,0,0),bumpScale:5,roughness:.93,color:0xf2e2d2}),.5),sg=new THREE.BoxGeometry(1.02,2.04,.2);for(const[z,a]of[[-98.6,.12],[-113.4,-.12]]){const x=x0+15.6,m=new THREE.Mesh(sg,[0,1,2,3,4,5].map(i=>i===4?f:side0));m.position.set(x,y+1.32,z);m.rotation.y=-Math.PI/2+a;m.castShadow=m.receiveShadow=true;scene.add(m);box('gate',.9,.32,1.5,x,y,z,0xa99a88);solid(x,z,.7,1.4,2.3,y)}}
   // a tray of sand with thin candles, and the table where the registers lie
   {const x=x0+14.7,z=-97.5;for(const[a,b]of[[-.22,-.4],[.22,-.4],[-.22,.4],[.22,.4]])cyl('iron',.016,.02,.8,x+a,y,z+b,0x22242a);box('iron',.56,.07,.94,x,y+.8,z,0x2a2c32);box('plain',.5,.02,.88,x,y+.865,z,0xb9a27c);for(let i=0;i<19;i++){const a=x+R(-.2,.2),b=z+R(-.38,.38),h=R(.07,.2);cyl('plain',.006,.007,h,a,y+.875,b,0xe6cf9a,null,5);flames.push([a,y+.885+h,b,.75])}lamps.push([x,y+1.35,z]);solid(x,z,.56,.94,.9,y)}
   {const x=CHURCH.x,z=CHURCH.z;const V='plain',C1=0x5a1420,C2=0xb8924a,W2=.8,D2=.46,dr=.24;box('plank',W2*2-.08,.07,D2*2-.06,x,y+.8,z,0x6b4a30);for(const e of[-1,1])for(const f of[-1,1]){cyl('plank',.05,.035,.8,x+e*(W2-.12),y,z+f*(D2-.1),0x5a3d28,null,12);ball('plank',.06,x+e*(W2-.12),y+.42,z+f*(D2-.1),0x5a3d28)}for(const e of[-1,1])box('plank',.05,.05,D2*2-.2,x+e*(W2-.12),y+.14,z,0x5a3d28);box('plank',W2*2-.24,.05,.05,x,y+.14,z,0x5a3d28);
    box(V,W2*2+.03,.022,D2*2+.03,x,y+.878,z,C1);for(const e of[-1,1]){box(V,W2*2+.03,dr,.015,x,y+.885-dr,z+e*(D2+.012),C1);box(V,W2*2+.03,.03,.02,x,y+.92-dr,z+e*(D2+.013),C2);box(V,.015,dr,D2*2+.03,x+e*(W2+.012),y+.885-dr,z,C1);box(V,.02,.03,D2*2+.03,x+e*(W2+.013),y+.92-dr,z,C2);for(let i=0;i<27;i++)box(V,.01,.05,.01,x-W2+i*.0615,y+.84-dr,z+e*(D2+.012),C2);for(let i=0;i<15;i++)box(V,.01,.05,.01,x+e*(W2+.012),y+.84-dr,z-D2+i*.0655,C2)}
    for(const e of[-1,1]){const a=x+e*.62,b=z+.2;cyl('iron',.075,.09,.03,a,y+.9,b,0xb8924a,null,16);cyl('iron',.014,.02,.2,a,y+.93,b,0xb8924a);ball('iron',.03,a,y+1.03,b,0xb8924a);cyl('iron',.045,.02,.03,a,y+1.12,b,0xb8924a,null,14);cyl('plain',.014,.015,.17,a,y+1.15,b,0xead9ac);flames.push([a,y+1.33,b,1.1])}lamps.push([x-.6,y+1.7,z])}
   solid(CHURCH.x,CHURCH.z,1.7,1,.9,y)}

  // a small street lantern: six panes under an iron hood
  // side walls of the first two wooden houses, seen from the top of the steps
  for(const s of[-1,1]){const[hz,hh0]=corner[s],k0=cx(hz+.5)-cx(hz-.5),n0=Math.hypot(1,k0),px=cx(hz)+s*wid(hz,s)+k0/n0*hh0,pz=hz+hh0/n0,x0=0,y=gh(-247),z=.02;XF=T(px,0,pz,Math.atan(k0));const at=(x,z)=>new THREE.Vector3(x,0,z).applyMatrix4(XF),
   X=u=>x0+s*u,win=(u,h,w,H,lit)=>{box('plank',w+.24,H+.24,.1,X(u),h-.12,z,0xcbb79a);box('glow',w,H,.04,X(u),h,z+.05,lit?0xa8622a:0x1b2029);if(lit)for(const e of[-1,1])box('cloth',w*.26,H*.96,.02,X(u)+e*w*.34,h+.02,z+.075,0xd9cdb4);for(const q of[-.0])box('plank',.05,H,.05,X(u)+q,h,z+.08,0xcbb79a);for(const q of[.33,.66])box('plank',w,.045,.05,X(u),h+H*q,z+.08,0xcbb79a);box('plank',w+.4,.07,.24,X(u),h-.17,z+.1,0xb39c7c);
      for(const e of[-1,1]){const c=s>0?0x4f7a72:0x6d7f92,P=T(X(u)+e*(w/2+.12),h,z+.06,-e*.42);box('plank',w*.52,H+.06,.045,e*w*.26,-.03,0,c,P);for(let q=0;q<9;q++)box('plank',w*.4,.035,.05,e*w*.26,.08+q*H/9.3,.015,c,P)}};
    box('ash',9.6,.75,.24,X(4.8),y-.1,z,0xd8cbb6);box('plank',.24,6,.16,X(.12),y-.2,z,0xa88f72);box('plank',9.6,.16,.14,X(4.8),y+3.35,z,0xa88f72);win(2.3,y+1.35,1.0,1.45,s>0);win(5.6,y+1.35,1.0,1.45,s<0);win(3.9,y+3.75,.8,.95,1);
    for(let i=0;i<7;i++){const u=2.3-.42+i*.14;cyl('plain',.055,.04,.1,X(u),y+1.25,z+.2,0xc9805a,null,9);crownB(X(u),y+1.42,z+.2,.1,3,pick([0xd8465a,0xe9a0b0,0xffffff]))}
    for(let i=0;i<60;i++){const h=rnd()*5,g=new THREE.PlaneGeometry(.75,.75);add('leafc',g,T(X(7.6+Math.sin(h*1.7)*.5+R(-.45,.45)),y+h,z+.1+rnd()*.16,R(-.5,.5),R(-.5,.2),R(-3,3)),0x86a06a,R(.6,1.05))}
    box('iron',.05,.05,.5,X(.75),y+2.95,z+.25,0x1c1e23);lan(X(.75),y+2.5,z+.46);{const q=at(X(.75),z+.7);lamps.push([q.x,y+2.6,q.z])}posters.push([XF.clone().multiply(T(X(4),y+1.85,z+.09)),s>0?2:4]);{const q=at(X(5.6),z+.55);bench0.push([q.x,q.z,Math.atan(k0)])}
    for(const[u,h]of[[7.9,.5],[8.4,.34]]){cyl('plain',h*.5,h*.34,h,X(u),y,z+.6,0xc27a52,null,16);crown(X(u),y+h*1.7,z+.6,h*.7,h*.75,16,0x9db27a,.5)};XF=null}

  // ---------- props
  const lamp=(x,z)=>{if(z===-41)z=-46.3;const y=gh(z);lampP.push([x,y,z]);box('glow',.13,.24,.13,x,y+3.42,z,0xffc873);lamps.push([x,y+3.5,z])};
  for(let z=4,s=1;z>-176;z-=15,s=-s)if(!(s>0&&z<-86&&z>-124))lamp(cx(z)+s*(wid(z,s)-1.5),z);
  for(const[x,z]of[[16,-186],[16,-216],[-19,-222],[5.4,-226.5],[-5.4,-226.5]])lamp(x,z);
  for(let z=-252,s=1;z>-322;z-=17,s=-s){const x=cx(z)+s*(wid(z,s)-.5),y=gh(z)+3.2;box('iron',.7,.06,.06,x,y+.5,z,0x222222);lan(x-s*.3,y,z);lamps.push([x-s*.3,y+.1,z])}
  // ---------- life on the steps: more lanterns, a street fountain, handrails, wash tubs, firewood, pots, carpets put out to air
  {const wall=(z,s,x=0,y=0,d=0)=>new THREE.Vector3(x,y,d).applyMatrix4(front(z,s));
   for(let z=-243.5,s=1;z>-322;z-=17,s=-s){const x=cx(z)+s*(wid(z,s)-.5),y=gh(z)+2.7;box('iron',.7,.05,.05,x,y+.5,z,0x222222);lan(x-s*.3,y,z,.9);lamps.push([x-s*.3,y+.1,z])}
   {const z=-264.5,P=front(z,-1),MB=0xa8a294,MD=0x958e80;box('gate',2.5,3.4,.34,0,-.9,.1,MD,P);box('gate',2.8,.12,.5,0,2.5,.16,MB,P);box('gate',2.64,.1,.42,0,2.4,.14,MD,P);for(const e of[-1,1]){cyl('plain',.085,.1,2.1,e*1.05,.2,.32,MB,P,14);cyl('plain',.14,.1,.14,e*1.05,2.24,.32,MB,P,14);cyl('plain',.12,.13,.12,e*1.05,.12,.32,MB,P,14)}
    {const sh=new THREE.Shape();sh.moveTo(-.95,-.6);sh.lineTo(-.95,2.42);sh.lineTo(.95,2.42);sh.lineTo(.95,-.6);const h=new THREE.Path();h.moveTo(-.68,-.5);h.lineTo(-.68,1.6);h.quadraticCurveTo(-.66,2.08,0,2.3);h.quadraticCurveTo(.66,2.08,.68,1.6);h.lineTo(.68,-.5);sh.holes.push(h);const g=new THREE.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2,curveSegments:14});add('plain',g,P.clone().multiply(T(0,0,.27)),MB)}
    box('plain',1.3,.34,.03,0,1.38,.28,0x5b7f86,P);box('plain',1.36,.4,.02,0,1.35,.275,0xb89a55,P);for(let i=0;i<6;i++){const x=-.525+i*.21;for(const q of[0,.7854])add('plain',new THREE.BoxGeometry(.112,.112,.012),P.clone().multiply(T(x,1.55,.298,0,0,q)),0xc9c2ac);for(const q of[0,.7854])add('plain',new THREE.BoxGeometry(.066,.066,.012),P.clone().multiply(T(x,1.55,.302,0,0,q)),0x2f4f7a);add('plain',new THREE.SphereGeometry(.016,8,6),P.clone().multiply(T(x,1.55,.308)),0xa8432f);if(i<5)for(const y of[1.44,1.66])add('plain',new THREE.BoxGeometry(.05,.05,.01),P.clone().multiply(T(x+.105,y,.298,0,0,.7854)),0xc9c2ac)}
    {const g=new THREE.TorusGeometry(.13,.022,8,24);add('plain',g,P.clone().multiply(T(0,1.08,.285)),MD);for(let i=0;i<8;i++){const a=i*.7854;ball('plain',.034,0,0,0,MB,1);add('plain',new THREE.SphereGeometry(.036,8,6),P.clone().multiply(T(Math.cos(a)*.07,1.08+Math.sin(a)*.07,.285)),MB)}}
    add('iron',(()=>{const g=new THREE.CylinderGeometry(.022,.028,.2,10);g.rotateX(1.571);return g})(),P.clone().multiply(T(0,1.08,.4)),0xb89048);add('iron',new THREE.CylinderGeometry(.024,.02,.07,10),P.clone().multiply(T(0,1.055,.49)),0xb89048);
    for(const e of[-1,1])box('gate',.14,1.1,.62,e*.78,-.8,.62,MB,P);box('gate',1.7,1.1,.12,0,-.8,.9,MB,P);box('gate',1.5,.7,.5,0,-.78,.6,MD,P);box('dash',1.42,.02,.5,0,.16,.6,0x1c3038,P);
    const o=wall(z,-1,0,1.03,.49),q=wall(z,-1,0,.18,.49);spouts.push([o.x,o.y,o.z,q.y]);const c=wall(z,-1,0,0,.55);solid(c.x,c.z,1.05,1.9,1.1);lan(...Object.values(wall(z,-1,-1.55,2.35,.4)),.85);lamps.push([...Object.values(wall(z,-1,-1.5,2.5,1.5))]);prop('wooden_bucket_01',...Object.values(wall(z,-1,1.45,-.12,.5)),.6)}
   for(const[a,b,s]of[[-234,-250,1],[-273,-287,1],[-311,-324,1],[-268,-282,-1],[-286,-300,-1]]){let pv=null;for(let z=a;z>=b;z-=2){const v=wall(z,s,0,.95,.34);box('iron',.035,1.1,.035,v.x,v.y-1.1,v.z,0x1c1e22);ball('iron',.035,v.x,v.y+.02,v.z,0x1c1e22);if(pv){const m=v.clone().add(pv).multiplyScalar(.5),d=v.clone().sub(pv),g=new THREE.CylinderGeometry(.02,.02,d.length(),7);add('iron',g,new THREE.Matrix4().compose(m,new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()),new THREE.Vector3(1,1,1)),0x23262b)}pv=v}}   // handrails along the walls
   for(const[z,s,n]of[[-237,-1,3],[-247,-1,4],[-259,-1,4],[-255,1,3],[-262.5,1,4],[-278.5,-1,3],[-291,1,4],[-299,1,3],[-315,-1,4]])for(let i=0;i<n;i++){const h=R(.2,.36),v=wall(z-i*.62,s,0,0,R(.62,.72)),y=gh(v.z)-.03;cyl('plain',h*.52,h*.36,h,v.x,y,v.z,pick([0xb8704a,0xa35c3c,0x4f7f86,0xc98f5a]),null,14);cyl('plain',h*.56,h*.56,.035,v.x,y+h-.02,v.z,0xc27a52,null,14);crown(v.x,y+h*1.6,v.z,h*.62,h*.7,7,0x9db27a,.28);if(i%2)crownB(v.x,y+h*1.75,v.z,h*.6,4,pick([0xd8465a,0xf0e6d8,0xe58a3a,0xc86aa8]))}
   for(const[z,s]of[[-240,1],[-283.5,1],[-295,-1]]){const L0=wall(z,s,0,0,.42);for(let r=0;r<5;r++)for(let i=0;i<8-r%2;i++){const v=wall(z-.75+i*.2+(r%2)*.1,s,0,0,.4),g=new THREE.CylinderGeometry(.09,.09,R(.44,.52),9);g.rotateZ(1.571);add('plank',g,T(v.x+R(-.02,.02),gh(z+.8)+.05+r*.165,v.z,R(-.04,.04)),pick([0x8a6848,0x9c7a56,0x74563a]))}solid(L0.x,L0.z,.55,1.6,.9)}   // stacked firewood
   for(const[z,s]of[[-251.5,-1],[-303,1]]){const v=wall(z,s,0,0,.75),y=gh(z)-.05;cyl('plank',.42,.36,.36,v.x,y,v.z,0xa88460,null,18);cyl('dash',.385,.385,.01,v.x,y+.31,v.z,0x9fb4bc,null,18);for(let i=0;i<9;i++)ball('plain',R(.03,.07),v.x+R(-.25,.25),y+.32,v.z+R(-.25,.25),0xf2f4f4,.6);for(const k of[.08,.26])cyl('iron',.415-.03*(1-k),.40-.03*(1-k),.03,v.x,y+k,v.z,0x3a3c40,null,18);box('plank',.3,.62,.03,v.x+s*.22,y+.08,v.z+.05,0xb8946a,null,1)}   // wash tubs
   for(const[z,s,y0,i]of[[-245.6,-1,1.15,0],[-270.8,-1,1.2,1],[-288.5,1,1.2,2],[-312.5,-1,1.15,0]]){const g=new THREE.PlaneGeometry(1.15,1.75,8,14),p=g.attributes.position,u=g.attributes.uv;for(let k=0;k<p.count;k++){p.setZ(k,Math.sin(p.getX(k)*9+i)*.018+(.9-p.getY(k))*.02);u.setX(k,(i+u.getX(k))/3)}g.computeVertexNormals();const P=front(z,s);add('kilim',g,P.clone().multiply(T(0,y0+.9,.2)),0xffffff);const r=new THREE.CylinderGeometry(.022,.022,1.45,8);r.rotateZ(1.571);add('plank',r,P.clone().multiply(T(0,y0+1.79,.19)),0x7a5a3c)}}
  // the foot of the Galata Tower: stepped plinth, string courses, barred slits, lanterns, a plate, ivy and weeds
  {const{x,z}=TOWER,y=gh(z),SC=0xb9ab94,SD=0xa39680,on=(a,rr,h)=>{const q=a*Math.PI/180;return T(x+Math.sin(q)*rr,y+h,z+Math.cos(q)*rr,q)};
   const ring=(r1,r2,h,h0,c)=>{const g=new THREE.CylinderGeometry(r1,r2,h,64,1),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*36,u.getY(i)*h*.7);add('gate',g,T(x,y+h0+h/2,z),c)};
   ring(9.12,9.16,.75,-.4,SD);ring(8.86,9.1,.16,.35,SC);ring(8.8,8.84,.34,.5,SD);ring(8.86,8.72,.2,3.55,SC);ring(8.80,8.86,.12,3.75,SC);ring(8.78,8.66,.2,7.6,SC);
   for(const a of[110,162,228,300,345]){const P=on(a,8.62,0);box('gate',1.02,.16,.3,0,4.28,.05,SC,P);for(const e of[-1,1])box('gate',.2,1.7,.24,e*.4,4.44,.04,SC,P);box('gate',1.06,.26,.28,0,6.1,.05,SC,P);box('gate',.24,.36,.34,0,6.06,.06,SD,P);box('glow',.6,1.68,.05,0,4.44,.02,0x7a431c,P);for(const u of[-.2,0,.2])box('iron',.03,1.68,.03,u,4.44,.1,0x1b1c20,P);for(const v of[.45,.95,1.4])box('iron',.6,.03,.03,0,4.44+v,.1,0x1b1c20,P)}
   for(const a of[20,75,135,200,268,325]){const P=on(a,8.7,0),v=new THREE.Vector3(0,2.55,.62).applyMatrix4(P);box('iron',.05,.05,.66,0,3.08,.32,0x1c1e23,P);cyl('iron',.012,.012,.34,0,2.76,.3,0x1c1e23,P,6);lan(v.x,v.y,v.z);lamps.push([v.x,v.y+.1,v.z])}
   {const[c,g]=cv(512,256);g.fillStyle='#17355f';g.fillRect(0,0,512,256);g.strokeStyle='#efe8d4';g.lineWidth=8;g.strokeRect(14,14,484,228);g.fillStyle='#f3ecda';g.textAlign='center';g.textBaseline='middle';g.font='58px Federo,serif';g.fillText('TOUR DE GALATA',256,92,430);g.font="600 40px 'Noto Serif',Georgia,serif";g.fillText('ΠΥΡΓΟΣ ΤΟΥ ΓΑΛΑΤΑ',256,172,430);const q=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.75),patch(new THREE.MeshStandardMaterial({map:tex(c,1,0),roughness:.3})));q.applyMatrix4(on(92,8.78,2.0));scene.add(q)}
   for(const[a,h]of[[118,6.4],[150,3.2],[215,5.2],[250,2.6],[285,7],[352,4]])for(let q=0;q<h*4;q++){const t=q/(h*4),b=a+R(-5,5)*(1.35-t),v=new THREE.Vector3(0,.3+t*h,.16).applyMatrix4(on(b,8.68,0));crown(v.x,v.y,v.z,.26*(1.3-t),.32,3,0x86a06a,.42)}
   for(let i=0;i<90;i++){const a=rnd()*360;if(Math.abs(a-45)<12)continue;const v=new THREE.Vector3().applyMatrix4(on(a,9.2+R(0,.2),.02)),g=new THREE.PlaneGeometry(R(.2,.4),R(.18,.42));add('leafc',g,T(v.x,v.y+.12,v.z,rnd()*6,R(-.3,.3)),pick([0x7f9a5a,0x9aa860,0x6a8450]))}
   for(const[a,i]of[[60,1],[64.7,3],[104,0],[178,5],[182.7,2],[312,4]])posters.push([on(a,8.75,1.75),i])}
  // a newspaper kiosk on the square, in the Paris manner
  {const x=8.6,z=-214,y=gh(z),G=0x274a3a,GD=0x1b3329,AU=0xb8924a,K=T(x,y,z,-.5);obst.push({x,z,r:1.35,y0:y-.5,y1:y+3.4});cyl('gate',1.34,1.4,.16,0,0,0,0xb9b2a4,K,6);cyl('plain',1.1,1.14,1.0,0,.16,0,G,K,6);cyl('plain',1.2,1.2,.07,0,1.16,0,0x6b4a30,K,6);cyl('plain',.86,.86,1.2,0,1.2,0,GD,K,6);cyl('plain',1.16,1.16,.34,0,2.4,0,G,K,6);cyl('plain',1.3,1.2,.08,0,2.74,0,AU,K,6);
   for(let i=0;i<6;i++){const a=i*Math.PI/3+Math.PI/6*0;const X=Math.sin(a)*1.08,Z=Math.cos(a)*1.08;cyl('plain',.045,.045,2.3,X,.16,Z,GD,K,8);ball('plain',.07,...new THREE.Vector3(X*1.12,2.88,Z*1.12).applyMatrix4(K).toArray(),AU)}
   {const pr=[[1.24,0],[1.12,.16],[.86,.36],[.66,.62],[.5,.98],[.26,1.2],[.1,1.28],[.06,1.5],[.001,1.62]].map(q=>new THREE.Vector2(...q)),g=new THREE.LatheGeometry(pr,18);add('dash',g,K.clone().multiply(T(0,2.8,0)),0x3d5f58);ball('plain',.09,...new THREE.Vector3(0,4.44,0).applyMatrix4(K).toArray(),AU)}
   const[c,g]=cv(1536,512);g.fillStyle='#1b3329';g.fillRect(0,0,1536,512);const names=['STAMBOUL','ԲՅՈՒԶԱՆԴԻՈՆ','ΠΡΟΟΔΟΣ','LE MONITEUR ORIENTAL','ԱԶԱՏԱՄԱՐՏ','ΝΕΟΛΟΓΟΣ'];for(let s=0;s<6;s++)for(let q=0;q<4;q++){const X=s*256+14+(q%2)*118,Y=14+(q>>1)*246,nm=names[(s*2+q*5)%6];g.save();g.translate(X+55,Y+116);g.rotate(R(-.02,.02));g.fillStyle=pick(['#e9dfc6','#e2d6b8','#ece4d0']);g.fillRect(-55,-114,110,228);g.fillStyle='#1d1814';g.textAlign='center';g.font="700 19px 'Noto Serif Armenian','Noto Serif',Georgia,serif";g.fillText(nm,0,-92,102);g.fillRect(-50,-84,100,1.6);g.fillRect(-50,-79,100,.8);g.font="700 11px Georgia,serif";for(let k=0;k<3;k++){const u=-34+k*34;g.globalAlpha=.8;g.fillRect(u-14,-70,28,3);g.fillRect(u-11,-64,22,2);g.globalAlpha=.55;for(let l=0;l<30;l++)if(!(k===1&&l>6&&l<17))g.fillRect(u-14,-56+l*5.4,20+rnd()*8,1.5)}g.globalAlpha=.75;g.fillStyle='#6d6355';g.fillRect(-14,-20,28,54);g.globalAlpha=1;g.restore()}
   const m=patch(new THREE.MeshStandardMaterial({map:tex(c,1,0),roughness:.92}));for(let i=0;i<6;i++){const a=(i+.5)*Math.PI/3,g2=new THREE.PlaneGeometry(.82,1.16),u=g2.attributes.uv;for(let k=0;k<4;k++)u.setX(k,(i+u.getX(k))/6);const q=new THREE.Mesh(g2,m);q.applyMatrix4(K.clone().multiply(T(Math.sin(a)*.79,1.8,Math.cos(a)*.79,a)));q.receiveShadow=true;scene.add(q);
    const g3=new THREE.PlaneGeometry(.88,.24),[c3,k3]=cv(256,70);k3.fillStyle='#274a3a';k3.fillRect(0,0,256,70);k3.fillStyle='#e0bd72';k3.textAlign='center';k3.textBaseline='middle';k3.font='44px Federo,serif';k3.fillText(['JOURNAUX','ԼՐԱԳԻՐ','ΕΦΗΜΕΡΙΔΕΣ'][i%3],128,38,230);const s3=new THREE.Mesh(g3,patch(new THREE.MeshStandardMaterial({map:tex(c3,1,0),roughness:.7})));s3.applyMatrix4(K.clone().multiply(T(Math.sin(a)*1.013,2.57,Math.cos(a)*1.013,a)));scene.add(s3);
    for(let k=0;k<3;k++){const w=K.clone().multiply(T(Math.sin(a)*1.0,1.24,Math.cos(a)*1.0,a));box('plain',.22,R(.03,.09),.17,-.27+k*.27,0,0,pick([0xe5dabd,0xd9ccaa,0xeae2cc]),w)}}
   const v=new THREE.Vector3(0,2.2,1.35).applyMatrix4(K);lan(v.x,v.y,v.z,.8);const v2=new THREE.Vector3(0,2.7,2.6).applyMatrix4(K);lamps.push([v2.x,v2.y,v2.z])}
  // the quay crane: a hand-cranked iron jib with a net of crates over the water
  {const x=8.5,z=-393.2,y=1.8,K=T(x,y,z,.42),IR=0x2f3a3c,RD=0x7a2e22;solid(x,z,1.7,1.7,2.6,y);cyl('gate',.95,1.05,.5,0,0,0,0xa39c8e,K,8);cyl('iron',.62,.7,.24,0,.5,0,IR,K,20);cyl('iron',.24,.3,4.4,0,.74,0,IR,K,16);cyl('iron',.32,.32,.14,0,5.1,0,RD,K,16);
   const bar=(a,b,w,c)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),g=new THREE.BoxGeometry(w,d.length(),w);add('iron',g,K.clone().multiply(new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()),new THREE.Vector3(1,1,1))),c)};
   for(const e of[-.2,.2]){bar([e,1.5,-.15],[e*.45,6.4,-6.0],.1,IR);bar([e,5.1,0],[e*.45,6.42,-6.0],.05,IR);for(let i=0;i<6;i++){const t=i/6,t2=(i+1)/6;bar([e*(1-.55*t),1.5+4.9*t,-.15-5.85*t],[-e*(1-.55*t2),1.5+4.9*t2,-.15-5.85*t2],.035,IR)}bar([e,5.1,0],[e,1.3,1.25],.06,IR)}
   box('iron',.9,.8,.7,0,.9,1.2,RD,K);cyl('iron',.2,.2,.1,0,6.3,-6.0,IR,K,14);{const g=new THREE.TorusGeometry(.36,.03,6,24);g.rotateY(Math.PI/2);add('iron',g,K.clone().multiply(T(.42,1.75,.25)),IR);for(let i=0;i<4;i++)bar([.42,1.75,.25],[.42,1.75+Math.sin(i*1.571+.4)*.36,.25+Math.cos(i*1.571+.4)*.36],.03,IR);const h=new THREE.CylinderGeometry(.18,.18,.5,14);h.rotateZ(1.571);add('plank',h,K.clone().multiply(T(0,1.75,.25)),0x9a8462);bar([.42,2.1,.25],[.62,2.1,.25],.035,0x5a3d28)}
   const o=new THREE.Vector3(0,6.3,-6.15).applyMatrix4(K);crane.push(o.x,o.y,o.z);bar([0,5.15,0],[0,6.45,-6.0],.022,0x15161a)}
  for(const x of[-40,-20,0,20,40]){lamp(x,-392);lamp(x+8,-336)}
  for(const[x,z]of[[5.6,-8],[-5.7,-33],[5.7,-62],[-12.4,-88.5],[4.9,-140],[-4.9,-168],[20.5,-190],[-20.5,-210]]){prop('potted_plant_02',x,gh(z)+.14,z,rnd()*6,1.25)}
  for(const[x,z,a]of[[6,-20,-1.57],[-6,-50,1.57],[13.5,-186,2.6],[19.6,-205,-1.57]]){prop('painted_wooden_bench',x,gh(z)+.12,z,a,1.15)}
  for(const[x,z,a]of bench0){prop('painted_wooden_bench',x,gh(z)+.0,z,a,1.1);solid(x,z,1.6,.6,.9)}
  for(const[x,z]of[[3.6,-250],[3.4,-262],[3.6,-280],[-4,-296],[2,-222.6],[9,-350]])prop('wooden_bucket_01',cx(z)+x*(z<-228&&z>-328?1:1),gh(z),z,rnd()*6);
  const tram=new THREE.Group(),tramWheels=[],moor={};scene.add(tram);
  {const x=0,z=0,y=0;into='~tram';                                                                     // electric tram, running since 1914
   const red=0x8e1f1a,cream=0xcfcabd,gold=0xd2a24a,wd=0x6b3f22,Q=(m,w,h,d,a,b,c,k)=>box(m,w,h,d,x+a,y+b,z+c,k);
   Q('iron',1.9,.22,7.6,0,.42,0,0x24252a);for(const e of[-1,1]){Q('iron',2.1,.1,.5,0,.3,e*4.75,0x24252a);Q('iron',1.5,.35,.06,0,.12,e*4.6,0x24252a)}
   Q('plain',2.2,.16,9.3,0,.72,0,0x3a2a20);for(const e of[-1,1]){Q('plain',.07,.86,6.4,e*1.075,.86,0,red);Q('plain',2.2,.86,.07,0,.86,e*3.165,red);Q('plank',.02,.8,6.3,e*1.03,.9,0,0x9a6a40)}for(const h of[.98,1.6])for(const e of[-1,1]){Q('plain',.03,.05,6.42,e*1.11,h,0,gold);Q('plain',2.25,.05,.03,0,h,e*3.2,gold)}for(const e of[-1,1]){Q('plain',.11,.09,6.44,e*1.075,1.7,0,cream);Q('plain',2.26,.09,.11,0,1.7,e*3.165,cream)}
   for(let k=-3;k<=3;k++)for(const s2 of[-1,1])Q('plain',.03,.44,.7,s2*1.12,1.08,k*.9,0x7a1814);
   Q('plank',2.0,.06,9.0,0,.9,0,0x7a5a3c);for(let k=-3;k<=3;k++)for(const e of[-1,1]){Q('plank',.78,.05,.42,e*.6,1.36,k*.85,0xa87848);Q('plank',.78,.62,.045,e*.6,1.38,k*.85+.21,0x9a6a40);Q('iron',.05,.44,.05,e*.3,.93,k*.85,0x2a2422);Q('iron',.05,.44,.05,e*.9,.93,k*.85,0x2a2422)}                       // seats seen through the windows
   for(let k=0;k<=7;k++)for(const s2 of[-1,1])Q('plain',.09,1.05,.1,s2*1.07,1.78,-3.15+k*.9,wd);for(const s2 of[-1,1]){Q('plain',.08,.09,6.4,s2*1.07,2.52,0,wd);Q('plain',.05,.05,6.4,s2*1.07,1.79,0,wd)}
   for(const e of[-1,1]){for(const a of[-1.02,-.36,.36,1.02])Q('plain',.1,1.9,.1,a,.88,e*3.16,wd);Q('plain',.62,.9,.05,-.69,.86,e*3.16,wd);Q('plain',.62,.9,.05,.69,.86,e*3.16,wd)}
   for(let k=-2;k<=2;k++){const g=new THREE.SphereGeometry(.09,10,8);add('glow',g,T(x,y+2.62,z+k*1.4),0xffd890);const c=T(x,y+2.62,z+k*1.4);void c}
   Q('plain',2.42,.13,9.7,0,2.82,0,cream);Q('plain',2.46,.05,9.74,0,2.8,0,gold);Q('plain',1.55,.3,7.2,0,2.95,0,cream);for(let k=-6;k<=6;k++)for(const s2 of[-1,1])Q('glow',.02,.16,.34,s2*.78,3.02,k*.53,0xb07a34);{const g=new THREE.CylinderGeometry(.98,.98,7.5,20,1,0,Math.PI);g.rotateZ(Math.PI/2);g.rotateY(Math.PI/2);g.scale(1,.24,1);add('plain',g,T(x,y+3.25,z),0xbdb7a4);for(const e of[-1,1]){const h=new THREE.CircleGeometry(.98,20,0,Math.PI);h.scale(1,.24,1);if(e<0)h.rotateY(Math.PI);add('plain',h,T(x,y+3.25,z+e*3.75),0xbdb7a4)}}
   for(const e of[-1,1]){                                                                                                        // open platforms with a curved dash
    const g=new THREE.CylinderGeometry(1.1,1.1,1,22,1,true,-Math.PI/2,Math.PI);g.scale(1,1,.62);if(e<0)g.rotateY(Math.PI);add('dash',g,T(x,y+1.3,z+e*3.98),red);const h=new THREE.TorusGeometry(1.1,.035,6,24,Math.PI);h.rotateX(Math.PI/2);h.scale(1,1,.62*1);if(e<0)h.rotateY(Math.PI);add('iron',h,T(x,y+1.82,z+e*3.98),0xd8b060);
    for(const a of[-1,1])cyl('iron',.028,.028,2.1,x+a*1.0,y+.8,z+e*4.2,0xd8b060,null,8);cyl('iron',.035,.05,1.15,x-.35,y+.8,z+e*4.3,0x2a2a2a,null,8);
    {const LZ=(pts,n)=>{const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),n);g.rotateX(Math.PI/2);if(e<0)g.rotateY(Math.PI);return g},at=T(x,y+1.36,z+e*4.62);   /* headlamp: turned brass bowl, reflector, bulb, domed glass, wire guard, hood */
      add('iron',LZ([[.001,-.02],[.07,-.01],[.12,.03],[.155,.10],[.165,.155],[.185,.16],[.19,.175],[.185,.19],[.165,.195],[.158,.18]],32),at,0xd8b060);add('glow',LZ([[.156,.182],[.12,.13],[.07,.10],[.001,.095]],28),at,0xb98a4c);const u=new THREE.SphereGeometry(.036,14,10);add('glow',u,T(x,y+1.36,z+e*4.755),0xfff3cf);
      for(let k=0;k<10;k++){const a=k*Math.PI/10,g=new THREE.TorusGeometry(.158,.0022,5,28,Math.PI);g.scale(1,.28,1);g.rotateX(Math.PI/2);if(e<0)g.rotateY(Math.PI);g.rotateZ(a);if(k%5===0)g.scale(1,1,1.12);add('iron',g,T(x,y+1.36,z+e*4.805),k%5===0?0x6a4a20:0xe6c890)}
      for(const r of[.055,.105]){const g=new THREE.TorusGeometry(r,.0022,5,30);add('iron',g,T(x,y+1.36,z+e*(4.805+.044*Math.sqrt(1-(r/.158)**2))),0xe6c890)}const hd=new THREE.CylinderGeometry(.198,.198,.09,24,1,true,-1.05,2.1);hd.rotateX(-Math.PI/2);hd.rotateZ(0);add('iron',hd,T(x,y+1.36,z+e*4.84),0xb48c44);Q('iron',.05,.05,.12,0,1.36,e*4.60,0x8a6a34);for(const a of[-1,1])Q('iron',.03,.10,.03,a*.18,1.31,e*4.72,0x8a6a34)}Q('plain',1.3,.26,.06,0,2.98,e*4.72,0x17191f);Q('plain',1.2,.03,.07,0,3.0,e*4.72,gold)}
   for(const q of[-1.25,1.25]){into='~wheel'+q;for(const s2 of[-1,1]){const g=new THREE.TorusGeometry(.36,.055,8,28);g.rotateY(Math.PI/2);add('iron',g,T(s2*.8,0,0),0x6a6c72);const h=new THREE.CylinderGeometry(.1,.1,.2,12);h.rotateZ(Math.PI/2);add('iron',h,T(s2*.83,0,0),0x6a6c70);for(let e=0;e<5;e++)add('iron',new THREE.BoxGeometry(.05,.7,.06),T(s2*.8,0,0,0,e*Math.PI/5),0x3a3c42)}add('iron',new THREE.CylinderGeometry(.05,.05,1.6,8),T(0,0,0,0,0,Math.PI/2),0x33353a);into='~tram'}
   for(const s2 of[-1,1]){for(let k=-3;k<=3;k++)Q('iron',.02,.17,.02,s2*.55,2.34,k*.85,0x2a221c),Q('plain',.03,.1,.09,s2*.55,2.24,k*.85,0xd8c49a);Q('iron',.025,.025,6.2,s2*.55,2.5,0,0xb89048);Q('plank',.34,.05,.8,s2*1.18,.46,4.15,0x5a4028);Q('plank',.34,.05,.8,s2*1.18,.46,-4.15,0x5a4028)}   // hand straps, running boards
   for(const e of[-1,1]){Q('iron',.3,.95,.26,.42,.96,e*4.22,0x2c3a34);const g=new THREE.TorusGeometry(.13,.015,6,18);g.rotateX(Math.PI/2);add('iron',g,T(.42,1.98,e*4.22),0xd8b060);Q('iron',.17,.02,.02,.42,1.97,e*4.22,0xd8b060);ball('iron',.1,-.62,2.62,e*4.3,0xd8b060,.7);Q('iron',1.5,.03,.5,0,.2,e*4.95,0x4a4c52)}   // controllers, bells, lifeguards
   add('iron',new THREE.CylinderGeometry(.025,.035,3.6,8),T(x,y+4.75,z+1.2,0,.62),0x2a2a2a);{const g=new THREE.TorusGeometry(.09,.02,6,12);g.rotateY(Math.PI/2);add('iron',g,T(x,y+6.22,z+2.25),0x8a6a3a)}
   // boarded ceiling with ribs, coach panels with gilt beads, rivets, brake handles, ventilators
   for(let k=0;k<11;k++)Q('plank',.17,.03,9.0,-.9+k*.18,2.765,0,k%2?0x6f665a:0x635a4f);for(let k=-4;k<=4;k++)Q('plain',2.0,.05,.06,0,2.72,k*1.05,0x4a3626);
   for(const s2 of[-1,1]){for(let k=-3;k<=3;k++){for(const v of[1.075,1.51])Q('plain',.02,.014,.72,s2*1.14,v,k*.9,gold);for(const u of[-.36,.36])Q('plain',.02,.44,.014,s2*1.14,1.08,k*.9+u,gold)}
     for(let k=0;k<32;k++)ball('iron',.014,s2*1.115,.93,-3.1+k*.2,0x5a1512);Q('iron',.05,.05,8.6,s2*1.2,2.86,0,0x4a4c50);Q('iron',.03,.03,6.2,s2*1.11,2.12,0,0xb89048)}
   for(let k=-2;k<=2;k++){cyl('iron',.12,.14,.09,0,3.47,k*1.45,0x8d8878,null,14);cyl('iron',.18,.05,.05,0,3.56,k*1.45,0x8d8878,null,14)}
   for(const e of[-1,1]){cyl('iron',.022,.022,1.05,.78,.8,e*4.35,0x3a3a3a,null,8);const g=new THREE.TorusGeometry(.15,.016,6,20);g.rotateX(Math.PI/2);add('iron',g,T(.78,1.86,e*4.35),0xb89048);for(let i=0;i<3;i++)Q('iron',.3,.018,.018,.78,1.85,e*4.35,0xb89048);for(const a of[-.75,.75]){cyl('iron',.1,.1,.12,a,.38,e*5.02,0x33353a,null,14)}Q('iron',.12,.12,.34,0,.42,e*4.98,0x2a2c30)}
   into='';
   const plate=(w,h,f,W2,H2)=>{const[c,g]=cv(w,h);g.textAlign='center';g.textBaseline='middle';f(g);const m=new THREE.Mesh(new THREE.PlaneGeometry(W2,H2),patch(new THREE.MeshStandardMaterial({map:tex(c,1,0),transparent:true,roughness:.45,polygonOffset:true,polygonOffsetFactor:-2}),.25));return m},put2=(m,x,y,z,ry)=>{m.position.set(x,y,z);m.rotation.y=ry;tram.add(m)};
   const gilt=(g,t,x,y,w)=>{g.fillStyle='#2a0c08';g.fillText(t,x+3,y+3,w);g.fillStyle='#e2b559';g.fillText(t,x,y,w)};
   for(const s2 of[-1,1]){put2(plate(1536,96,g=>{g.fillStyle='#d8d0ba';g.fillRect(0,0,1536,96);g.strokeStyle='#8e1f1a';g.lineWidth=4;g.strokeRect(6,6,1524,84);g.fillStyle='#6d1713';g.font='50px Federo,serif';g.fillText('TRAMWAYS DE CONSTANTINOPLE',560,50,1000);g.font="700 52px Amiri,serif";g.fillText('تراموای',1330,44,300)},6.3,.27),s2*1.125,2.665,0,s2*1.5708);
     put2(plate(256,256,g=>{g.strokeStyle='#e2b559';g.lineWidth=6;g.beginPath();g.arc(128,128,112,0,7);g.stroke();g.lineWidth=2;g.beginPath();g.arc(128,128,100,0,7);g.stroke();g.font='120px Federo,serif';gilt(g,'47',128,132,170)},.4,.4),s2*1.128,1.3,0,s2*1.5708)}
   for(const e of[-1,1]){put2(plate(768,140,g=>{g.fillStyle='#14161c';g.fillRect(0,0,768,140);g.strokeStyle='#c79a4e';g.lineWidth=5;g.strokeRect(6,6,756,128);g.fillStyle='#f0e2bd';g.font='58px Federo,serif';g.fillText('CHICHLI — TUNNEL',384,48,700);g.font='700 48px Amiri,serif';g.fillText('شیشلی — تونل',384,98,600)},1.28,.235),0,3.11,e*4.756,e>0?0:Math.PI);
     put2(plate(256,160,g=>{g.font='140px Federo,serif';gilt(g,'47',128,84,240)},.34,.21),-.42,1.45,e*4.64,(e>0?0:Math.PI)-e*.27)}}
  for(let z=0;z>-176;z-=30)box('iron',14,.03,.03,cx(z),gh(z)+6.4,z,0x111111);
  ribbon('iron',18,-176,z=>cx(z)-.02,z=>cx(z)+.02,6.35,0x111111);
  const crate=(x,z,s=1.1,n=1)=>{const y=gh(z),k=s/.82,q=rnd()<.5?0:Math.PI/2;for(let i=0;i<n*2;i++)for(const j of[-1,1]){const o=j*s*.27,f=(i%2)?Math.PI/2:0,a=q+f;prop('wooden_crate_01',x+Math.sin(a)*o,y+i*s*.5,z+Math.cos(a)*o,a+R(-.04,.04)+(rnd()<.5?Math.PI:0),[k,s*.5/.35,s*.53/.41])}solid(x,z,s,s,s*n)};
  const barrel=(x,z)=>{prop('wine_barrel_01',x,gh(z),z,rnd()*6,1.22);solid(x,z,.86,.86,1.08)};
  const cart0=(x,z)=>{const y=gh(z);box('plank',1.7,.7,3,x,y+.6,z,0xa37b4e,null,1);for(const s of[-1,1])for(const q of[-.8,.8]){const g=new THREE.TorusGeometry(.5,.06,6,18);g.rotateY(Math.PI/2);add('plank',g,T(x+s*.95,y+.5,z+q),0x8d6b48);for(let e=0;e<5;e++)add('plank',new THREE.BoxGeometry(.04,.96,.05),T(x+s*.95,y+.5,z+q,0,e*Math.PI/5),0x9d7b58)}for(const q of[-.85,.05,.9])prop(q<.5?'wooden_crate_01':'wicker_basket_02',x+R(-.1,.1),y+1.3,z+q,R(-.2,.2),q<.5?1.35:2.4);solid(x,z,2,3,1.6)};
  const stall0=(x,z,c)=>{const y=gh(z);box('plank',2.6,.9,1.4,x,y,z,0xa07a50,null,1);for(const i of[-1.2,1.2])for(const j of[-.7,.7])box('plank',.09,2.4,.09,x+i,y,z+j,0x6b4d30);
    // striped canvas over a ridge pole, scalloped at both edges
    box('plank',3.1,.07,.07,x,y+2.72,z,0x6b4d30);for(const j of[-.7,.7])box('plank',2.5,.06,.06,x,y+2.36,z+j,0x6b4d30);
    for(let i=0;i<10;i++){const g=new THREE.PlaneGeometry(.31,1,3,24),p=g.attributes.position;for(let k=0;k<p.count;k++){const u=p.getX(k),t=p.getY(k)*2,e=Math.abs(t),q=Math.min(1,e/.86);let yy=2.79-.34*q-.05*Math.sin(q*Math.PI),zz=Math.sign(t)*1.12*q;if(e>.86){const d=(e-.86)/.14;yy-=d*(.1+.09*Math.sqrt(Math.max(0,1-Math.pow(u/.155,2))));zz+=Math.sign(t)*.02*d}p.setXYZ(k,u,yy,zz)}g.computeVertexNormals();add('cloth',g,T(x-1.395+i*.31,y,z),i%2?0xe6dcc4:c)}
    lan(x-.95,y+1.98,z+.74,.9);box('iron',.012,.2,.012,x-.95,y+2.4,z+.74,0x1c1e23);lamps.push([x-.95,y+2.05,z+.8]);
    for(const u of[.35,.62,.9])for(let i=0;i<9;i++){const a=i*2.4;ball('plain',.032,x+u+Math.cos(a)*.035,y+2.3-i*.045,z+.72+Math.sin(a)*.035,u<.5?0xe8dfcc:u<.8?0xa84a2a:0xb5202a,u>.8?1.1:1)}                 // strings of garlic, onions and dried peppers
    {const X=x+.95,Z=z+.1,Y=y+.9;cyl('iron',.1,.13,.04,X,Y,Z,0xb0793a,null,18);cyl('iron',.012,.016,.42,X,Y,Z,0xb0793a,null,8);box('iron',.46,.016,.016,X,Y+.4,Z,0xb0793a);for(const e of[-1,1]){for(const v of[-.07,.07])add('iron',new THREE.CylinderGeometry(.0025,.0025,.26,4),T(X+e*.215,Y+.275,Z+v*.6,0,v>0?-.16:.16),0x8a6a3a);cyl('iron',.1,.055,.03,X+e*.215,Y+.12,Z,0xc08a46,null,18)}}                // brass scales
    for(const u of[-.8,0,.8]){const P0=T(x+u,y+.0,z+1.02,R(-.08,.08));box('plank',.62,.3,.03,0,0,.19,0xb59a72,P0);box('plank',.62,.3,.03,0,0,-.19,0xb59a72,P0);for(const e of[-1,1])box('plank',.03,.3,.38,e*.3,0,0,0xb59a72,P0);const cc=pick([0x6f8a4a,0x9c4f2c,0x8a7050,0x4b2f45]);for(let i=0;i<16;i++)add('plain',new THREE.SphereGeometry(R(.05,.075),12,9),P0.clone().multiply(T(R(-.24,.24),.28+R(0,.05),R(-.13,.13))),cc,R(.75,1.15))}for(let q=-2;q<3;q++)for(const w of[-.33,.33]){prop('wicker_basket_01',x+q*.5,y+.9,z+w,R(-.1,.1),1.2);const cc=pick([0xc46a2c,0xa2331f,0x82954a,0xc09c3e,0x57283d]);for(let i=0;i<13;i++)ball('plain',R(.045,.06),x+q*.5+R(-.16,.16),y+1.04+R(0,.05),z+w+R(-.11,.11),cc)};solid(x,z,2.6,1.5,1)};
  // the stalls and hand carts modelled in Blender (tezgah.py). The old ones are still drawn blind, so that the dice fall as before and nothing else in the city moves
  const hollow=f=>{const n=obst.length;mute=1;f();mute=0;obst.length=n},WARE=['st_fruit','st_spice','st_greens','st_copper','st_bread','st_cloth'];let wares=0;
  const stall=(x,z,c)=>{if(!kit5)return stall0(x,z,c);hollow(()=>stall0(x,z,c));const E=Math.PI/2,L=LANES.filter(L=>x>L.x0&&x<L.x1&&z>L.z0&&z<L.z1).sort((a,b)=>Math.min(a.x1-a.x0,a.z1-a.z0)-Math.min(b.x1-b.x0,b.z1-b.z0))[0];
    let ry=0;if(L){const w=L.x1-L.x0,h=L.z1-L.z0,mx=(L.x0+L.x1)/2,mz=(L.z0+L.z1)/2;ry=h>w*1.6?(x<mx?E:-E):(z<mz?0:Math.PI)}const s=Math.abs(Math.sin(ry))>.5,o=.25;place(WARE[wares++%6],T(x,gh(z),z,ry),1);solid(x+Math.sin(ry)*o,z+Math.cos(ry)*o,s?1.9:2.7,s?2.7:1.9,1)};
  const cart=(x,z)=>{if(!kit5)return cart0(x,z);hollow(()=>cart0(x,z));place('araba',T(x,gh(z),z,Math.PI/2),1);solid(x,z,1.9,2.9,1.3)};
  // carts with a horse in the shafts: x, z of the cart, which way it faces, which coat (the horse itself lives in life.js)
  const horses=[],team=(x,z,d,c)=>{cart(x,z);horses.push([x,z+d*2.75,d>0?0:Math.PI,c]);solid(x,z+d*2.9,.95,2.9,1.7);const y=gh(z);for(const s of[-1,1]){const g=new THREE.CylinderGeometry(.03,.042,2.05,9);g.rotateX(Math.PI/2);add('plank',g,T(x+s*.40,y+1.05,z+d*2.38,0,d*-.03),0x7a5a3a);box('iron',.07,.1,.1,x+s*.40,y+.97,z+d*1.5,0x2a2622)}};
  crate(4.6,-14);crate(-4.4,-22,1,2);team(3.6,-58,1,0);barrel(-5,-64);crate(cx(-80)+3.6,-80,1.2);stall(cx(-84)-4,-84,0x9c3329);barrel(cx(-98)-4,-98);cart(cx(-116)-2.8,-116);
  crate(cx(-104)+12,-104,1.1);crate(cx(-112)+11.5,-111,1.1,2);stall(cx(-134)+3.4,-134,0x2f6a5c);barrel(cx(-142)-3,-142);crate(cx(-152)+2.6,-153,1.2);cart(-2.6,-165);
  stall(10,-190,0x9c3329);stall(14,-207,0xc09a48);crate(5,-199,1.2);crate(6.3,-199,1.2,2);team(15,-219,1,1);barrel(1,-221);barrel(2,-221.4);crate(-17,-186,1.2,2);
  crate(cx(-258)-2.6,-258);barrel(cx(-272)+2.6,-272);crate(cx(-281)-3.2,-281,1.1,2);barrel(cx(-298)+2.5,-298);barrel(cx(-314)-2.4,-314);
  for(const[x,z,n]of[[-6,-346,1],[-7.2,-346,2],[8,-352,2],[9.2,-352,1],[-14,-362,2],[-14,-363.2,1],[3,-368,1],[4.2,-368,1],[18,-366,2],[-3,-381,1],[-4.2,-381,2],[10,-382,1],[11.2,-382,1],[-26,-350,2],[28,-354,1]])crate(x,z,1.2,n);
  cart(-20,-376);team(22,-344,-1,2);for(const x of[-8,-7,16,17])barrel(x,-388);
  {const x=12.5,z=-197,y=gh(z);void x;place('fountain',T(18.6,y,z),1);solid(18.6,z,3.6,3.6,3.6)} // street fountain
  for(const[x,z,h]of[[17,-181,8.5],[-18.5,-214,9],[-30,-340,8],[34,-368,8.5],[-42,-372,8]]){plane(x,z,h);solid(x,z,.8,.8,4)}
  const judas=(x,z,h,dy=0)=>{const y=gh(z)+dy,B=(a,t,l,r,px,py,pz)=>{const g=new THREE.CylinderGeometry(r*.5,r,l,7);g.translate(0,l/2,0);add('plank',g,T(px,py,pz,a,t),0xb3a294);return[px+Math.sin(a)*Math.sin(t)*l,py+Math.cos(t)*l,pz+Math.cos(a)*Math.sin(t)*l]};   // Judas trees flower along the Bosphorus in late April, before the leaves
    const q=B(rnd()*6,.12,h*.36,.13,x,y-.1,z);for(let i=0;i<5;i++){const a=i*1.26+rnd()*.5,p=B(a,.55+rnd()*.3,h*.36,.06,...q);for(let j=0;j<2;j++){const e=B(a+(j?.8:-.7),.35+rnd()*.75,h*.26,.035,...p);for(let k=0;k<34;k++){const S=R(.4,.85),t=k<12?rnd():1,w=k<12?.05:.14,g=new THREE.PlaneGeometry(S,S);add('bloom',g,T(p[0]+(e[0]-p[0])*t+R(-1,1)*h*w,p[1]+(e[1]-p[1])*t+R(-.7,1)*h*w,p[2]+(e[2]-p[2])*t+R(-1,1)*h*w,rnd()*6.28,R(-1,1),R(-3,3)),pick([0xffffff,0xf2dcec,0xffe9f4,0xdcb4cc]),R(.72,1.08))}}}
    solid(x,z,.5,.5,3);bloom.push([x,y+h*.78,z,h*.42])};
  for(const[x,z,h,d]of[[-14.5,-190.5,6.2],[12.4,-222.5,5.6],[cx(-106)+9.2,-119.2,5.4],[-24,-352,6],[26,-362,5.8]])judas(x,z,h,d);
  // a coffee house puts its marble tables out on the square
  const seats=[],chair=(x,z,a)=>{const y=base(x,z),P=T(x,y,z,a),wd=0x5a3320;{const g=new THREE.CylinderGeometry(.21,.21,.035,22);add('plank',g,P.clone().multiply(T(0,.46,0)),0xb58a5a);const r=new THREE.TorusGeometry(.205,.017,8,26);r.rotateX(Math.PI/2);add('plank',r,P.clone().multiply(T(0,.45,0)),wd)}
    for(const[u,v]of[[.15,.14],[-.15,.14],[.15,-.15],[-.15,-.15]])add('plank',new THREE.CylinderGeometry(.013,.016,.47,7),P.clone().multiply(T(u*1.12,.225,v*1.12,0,v>0?-.09:.09,u>0?.09:-.09)),wd);{const r=new THREE.TorusGeometry(.165,.01,6,22);r.rotateX(Math.PI/2);add('plank',r,P.clone().multiply(T(0,.2,0)),wd)}
    for(const[r,h]of[[.185,.52],[.12,.4]]){const p=[];for(let i=0;i<=16;i++){const t=i/16*Math.PI;p.push(new THREE.Vector3(Math.cos(t)*r,.46+Math.pow(Math.sin(t),.55)*h,-.17-Math.sin(t)*.07))}add('plank',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),26,.013,7),P,wd)}seats.push({x,y:y+.478,z,a})};
  const cafe=(x,z,a)=>{const y=base(x,z);cyl('ash',.36,.36,.03,x,y+.72,z,0xf4f2ee,null,32);cyl('iron',.025,.035,.7,x,y+.02,z,0x22242a,null,10);for(let i=0;i<3;i++)box('iron',.035,.03,.34,Math.sin(i*2.094)*.15,0,Math.cos(i*2.094)*.15,0x22242a,T(x,y+.01,z),1,i*2.094);
    for(const s of[-1,1]){const u=x+Math.sin(a)*s*.17,v=z+Math.cos(a)*s*.17;cyl('plain',.06,.045,.008,u,y+.75,v,0xe9e2d2,null,18);cyl('plain',.03,.02,.045,u,y+.757,v,s>0?0x2f5a86:0xb84a3a,null,14);cyl('plain',.026,.026,.002,u,y+.8,v,0x24130b,null,12);cyl('iron',.026,.022,.09,x+Math.cos(a)*s*.13,y+.75,z-Math.sin(a)*s*.13,0xcfe0e4,null,12);chair(x+Math.sin(a)*s*.68,z+Math.cos(a)*s*.68,a+(s>0?Math.PI:0))}
    cyl('iron',.035,.05,.07,x+.05,y+.75,z-.05,0xb0793a,null,14);solid(x,z,1.5,1.5,.9)};
  cafe(-18.9,-194.2,.5);cafe(-18.4,-199.2,1.9);cafe(-19.1,-204,.2);
  // from the detail-pass branch: kerb stones, iron covers, litter, street tables before the two cafes of Pera, carpet sellers' racks.
  // The random sequence is put back afterwards, so nothing else in the city moves.
  {const keep=seed;seed=2415;
   cafe(6.05,-46.6,.12);cafe(6.05,-49.6,-.1);cafe(-6.05,-35.6,.1);cafe(-6.05,-38.6,-.14);
   for(const s of[-1,1])for(const[p,q]of[[20,-90],[-122,-178]])for(let z=p;z>q+.6;z-=1.24){const zz=z-.62,k=cx(zz-.5)-cx(zz+.5),e=wid(zz,s);if(s>0&&zz<-88&&zz>-124)continue;box('trim',.2,.24,1.215,cx(zz)+s*(e-1.74),gh(zz)-.09+R(-.005,.005),zz,pick([0xb9b1a6,0xa9a196,0xc4bcb0]),null,1.3,Math.atan2(-k,1))}
   for(const[x,z]of[[1.9,-12],[-2.3,-60],[1.8,-100],[-1.9,-150],[4,-212]]){cyl('iron',.34,.34,.03,cx(z)+x,gh(z)-.012,z,0x3b3835,null,26);for(const r of[.12,.22,.31]){const g=new THREE.TorusGeometry(r,.011,5,26);g.rotateX(Math.PI/2);add('iron',g,T(cx(z)+x,gh(z)+.02,z),0x4c4844)}}
   for(let i=0;i<150;i++){const z=-R(-8,320),s=rnd()<.5?-1:1,x=cx(z)+s*(rnd()<.7?wid(z,s)-(z>-178?R(1.95,2.6):R(.4,1)):R(0,4)),g=new THREE.PlaneGeometry(R(.12,.2),R(.16,.27),3,3),p=g.attributes.position,b=R(4,14);for(let j=0;j<p.count;j++)p.setZ(j,p.getX(j)*p.getX(j)*b*.3+p.getY(j)*p.getX(j)*b*.2);g.rotateX(-Math.PI/2);g.computeVertexNormals();add('paper',g,T(x,gh(z)+.022,z,rnd()*6,R(-.05,.05),R(-.05,.05)),pick([0xd8ccb0,0xcbbd9d,0xe2dac6,0x9a7a4a,0x7d5a33]))}
   const rack=(x,z,a,k)=>{const y=base(x,z),P=T(x,y,z,a);for(const e of[-1.75,1.75])for(const f of[-.3,.3])add('plank',new THREE.CylinderGeometry(.028,.034,2.2,8),P.clone().multiply(T(e,1.05,f*.55,0,f>0?-.16:.16)),0x7a5a3a);{const g=new THREE.CylinderGeometry(.03,.03,3.8,10);g.rotateZ(Math.PI/2);add('plank',g,P.clone().multiply(T(0,2.1,0)),0x7a5a3a)}
     for(let i=0;i<3;i++)for(const f of[-1,1]){const h=f>0?1.72:1.2,g=new THREE.PlaneGeometry(1.08,h,10,16),p=g.attributes.position,u=g.attributes.uv;for(let j=0;j<p.count;j++){const v=(h/2-p.getY(j))/h;p.setXYZ(j,p.getX(j),2.13-v*h,f*(.035+v*.05+Math.sin(p.getX(j)*7+i*2)*.028*v));u.setXY(j,((i+k)%3+.005+u.getX(j)*.99)/3,u.getY(j)*(f>0?1:.7))}g.computeVertexNormals();add('kilim',g,P.clone().multiply(T(-1.18+i*1.18,0,0)),pick([0xffffff,0xf0dcc8,0xe0d0d8]))}
     for(const e of[-1.3,0,1.3]){const n=new THREE.Vector3(e,0,0).applyMatrix4(P);solid(n.x,n.z,1.1,1.1,2,y)}
     for(let i=0;i<3;i++){const g=new THREE.CylinderGeometry(.14,.14,1.3,16),u=g.attributes.uv;for(let j=0;j<u.count;j++)u.setXY(j,(i+.02+u.getX(j)*.96)/3,u.getY(j)*.5);g.rotateZ(Math.PI/2);add('kilim',g,P.clone().multiply(T(-.7+(i%2)*.1,.15+(i>1?.24:0),.42+(i%2)*.29-(i>1?-.14:0),.05*i)),0xe8d8c8)}};
   rack(cx(-57.5)-6.2,-57.5,Math.PI/2,0);rack(cx(-138.5)-5.2,-138.5,Math.PI/2,1);seed=keep}
  const garment=(x,y,z,c)=>{const k=Math.floor(rnd()*4),s=new THREE.Shape(),L=(...p)=>p.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));   // shirts, trousers, a skirt, a sheet
    if(k===0)L([-.2,0],[-.62,-.34],[-.5,-.5],[-.27,-.32],[-.29,-.95],[.29,-.95],[.27,-.32],[.5,-.5],[.62,-.34],[.2,0],[.09,-.07],[-.09,-.07]);else if(k===1)L([-.24,0],[-.3,-1.05],[-.06,-1.05],[0,-.4],[.06,-1.05],[.3,-1.05],[.24,0]);else if(k===2)L([-.2,0],[-.45,-.95],[-.15,-1],[.15,-.95],[.45,-1],[.2,0]);else L([-.5,0],[-.5,-1.1],[-.1,-1.06],[.5,-1.12],[.5,0]);
    const g=new THREE.ShapeGeometry(s).toNonIndexed(),fine=[],q=g.attributes.position;for(let i=0;i<q.count;i+=3){const T3=[0,1,2].map(j=>[q.getX(i+j),q.getY(i+j)]);const sp=(t,n)=>{if(!n)return fine.push(...t.flat());const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],[a,b,d]=t,e=m(a,b),f=m(b,d),h=m(d,a);sp([a,e,h],n-1);sp([e,b,f],n-1);sp([h,f,d],n-1);sp([e,f,h],n-1)};sp(T3,2)}
    const p=[],u=[],ph=rnd()*6;for(let i=0;i<fine.length;i+=2){const a=fine[i],b=fine[i+1];p.push(a,b,Math.sin(a*9+ph)*.05*(-b)+Math.sin(b*3+ph)*.09*b);u.push(a,b)}const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(p,3));o.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));const w=o;w.computeVertexNormals();add('laund',w,T(x,y,z,R(-.1,.1)),c)};
  for(let z=-256;z>-318;z-=13){const y=gh(z)+5.2;box('iron',9.4,.02,.02,cx(z),y+.7,z,0xcccccc);for(let i=0;i<6;i++)garment(cx(z)-3.3+i*1.28,y+.69,z,pick([0xe9e2d2,0xd8dde0,0xb0574a,0xcdb37c,0x6f8794,0xe4d9c4]))}
  flags.push([-12,gh(-170)+13,-171,2.2]);
  // the working quay: bollards, coiled rope, sacks, nets on poles and moored rowing boats
  for(let x=-44;x<=44;x+=8){if(Math.abs(x+6)<3)continue;cyl('iron',.17,.24,.62,x,1.75,QUAY+1.7,0x2c2e34,null,14);ball('iron',.24,x,2.42,QUAY+1.7,0x2c2e34,.5);for(let i=0;i<5;i++){const g=new THREE.TorusGeometry(.42-i*.035,.035,6,22);g.rotateX(Math.PI/2);add('cloth',g,T(x+1.1,1.86+i*.055,QUAY+2.3,rnd()*6),0xb59a6a)}}
  const sack=(x,y,z,a)=>{const g=new THREE.SphereGeometry(.42,26,16);g.rotateZ(Math.PI/2);const p=g.attributes.position,u=g.attributes.uv,sd=rnd()*9;for(let i=0;i<p.count;i++){let v=p.getX(i),h=p.getY(i),q=p.getZ(i);const sq=t=>Math.sign(t)*Math.pow(Math.abs(t)/.42,.62)*.42,e=Math.abs(v)/.42;v=sq(v)*1.3+(e>.93?Math.sign(v)*.07:0);h=sq(h)*.5;q=sq(q)*.8;const w=1+.05*Math.sin(v*17+q*11+sd)+.04*Math.sin(q*23-v*9)-(e>.75?.12:0);p.setXYZ(i,v,h*w-(1-e)*.02,q*w);u.setXY(i,u.getX(i)*3.2,u.getY(i)*2)}g.computeVertexNormals();add('sackc',g,T(x,y+.19,z,a),pick([0xa58a60,0x947a52,0xb39c74]))};
  if(kit2){const keep=seed;seed=77123;QUARTERS();seed=keep}
  function QUARTERS(){const E=Math.PI/2,ws=[0xe9d2ab,0xdcb996,0xcfa894,0xb9c4bb,0xe3d0bd,0xeedfc8,0xb4bccb,0xd8a27c],wt=[0xd0a270,0xb07f5b,0xdcc294,0x9caa98,0xbf7d62,0x9c8c7e,0xe6d2ae];let hc=3;
    const H=(n,x,z,ry,w,dy=0)=>{const c=/^(wood|bgw|passw|flankw)/.test(n)?wt[hc++%7]:/school|hamam|masjid/.test(n)?0xeee2cc:ws[hc++%8];place(n,T(x,gh(z)+dy,z,ry),w,c,[0,2,4,3,1][hc%5]);if(n in DX)way(n,T(x,0,z,ry),w)};
    // a row of houses along a street: x of the fronts, first z, which way they face, [model,width]...
    const row=(x,z,ry,L,dy=0)=>{for(const[n,w,set=0]of L){if(n)H(n,x-Math.sin(ry)*set,z-w/2,ry,w+.06,dy);z-=w}};
    const side=(n,x,z,ry,w)=>H(n,x,z,ry,w);
    const light=(x,z,ox,oz,h=3.1,S=.95)=>{const y=gh(z)+h;box('iron',Math.abs(ox)>0?.62:.05,.05,Math.abs(oz)>0?.62:.05,x+ox*.31,y+.52,z+oz*.31,0x1c1e23);lan(x+ox*.6,y,z+oz*.6,S);lamps.push([x+ox*.9,y+.1,z+oz*.9])};
    const pot=(x,z,h=.32,fl=0xd8465a)=>{const y=gh(z);cyl('plain',h*.52,h*.36,h,x,y,z,pick([0xb8704a,0xa35c3c,0x4f7f86,0xc98f5a]),null,14);crown(x,y+h*1.6,z,h*.7,h*.8,8,0x9db27a,.3);crownB(x,y+h*1.8,z,h*.6,4,fl)};
    const wash=(x0,x1,z,h,n)=>{const y=gh(z)+h;box('iron',x1-x0,.02,.02,(x0+x1)/2,y,z,0xcccccc);for(let i=0;i<n;i++)garment(x0+(i+.6)*(x1-x0)/(n+.2),y-.01,z,pick([0xe9e2d2,0xd8dde0,0xb0574a,0xcdb37c,0x6f8794,0xe4d9c4]))};
    const awning=(x,w,z,c,h)=>{const g=new THREE.PlaneGeometry(w,3,14,5);g.rotateX(-E);const p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i)/w*2,q=p.getZ(i);p.setY(i,-(1-a*a)*.8+Math.sin(q*3+a*4)*.07)}g.computeVertexNormals();add('cloth',g,T(x,gh(z)+h,z),c)};
    const post=(x,z)=>solid(x,z,1,1,6);                       // the corner of a house, so that men can lean out from behind it
    const vine=(x,z,h,ry=0)=>{for(let i=0;i<h*9;i++){const t=rnd(),g=new THREE.PlaneGeometry(.7,.7);add('leafc',g,T(x+R(-.5,.5)*(ry?.25:1.2),gh(z)+t*h,z+R(-.5,.5)*(ry?1.2:.25),ry+R(-.5,.5),R(-.5,.2),R(-3,3)),0x86a06a,R(.6,1.05))}};
    const gutter=(x,za,zb)=>{ribbon('pave',za,zb,()=>x-.28,()=>x+.28,.012,0xa9a196,1.1);for(const e of[-1,1])ribbon('pave',za,zb,()=>x+e*2.95-.42,()=>x+e*2.95+.42,.02,0xcfc5b6,1.6)};

    // ---- A: the lane of the Armenian school
    zone='A';gutter(-29,-18.6,-56.9);
    row(-32,-17,E,[['gwall',1.6],[null,4.4],['gwall',1.6],['wood5',9],['school',17,3.4],['gwall',1.8],[null,4.4],['gwall',1.8]]);row(-26,-27.15,-E,[['wood2',6.1],['stone5',6.1]]);row(-26,-43.6,-E,[['wood5',7],['stone5',7]]);
    H('stone4',-20.9,-19.05,Math.PI,10.2);H('wood5',-29.3,-18.45,Math.PI,6.6);H('stone5',-29,-57,0,6.6);
    side('flanks',-11.6,-19.08,Math.PI,8.7);side('flanks',-11.6,-27.02,0,8.7);side('flankw',-21.6,-27.04,0,8);
    for(const z of[-39.46,-43.49])side('flanks',-21.4,z,z>-41?Math.PI:0,8.8);for(const z of[-33,-51])box('ash',1.2,7,z<-50?12.6:11.6,-16.5,gh(z)-.5,z-(z<-50?-0.4:.1),0xb5aa98);
    for(const e of[-1,1]){box('gate',.5,1.1,.5,-32.3,gh(-42)-.02,-42+e*7.9,0xcfc8ba);ball('gate',.24,-32.3,gh(-42)+1.3,-42+e*7.9,0xd9d2c4)}
    judas(-33.9,-35.8,5.2);prop('painted_wooden_bench',-34.6,gh(-47.6),-47.6,E,1.1);solid(-34.6,-47.6,.7,1.7,.9);
    crate(-27,-31.5,1,2);barrel(-31.2,-26.6);crate(-30.9,-52.4,1.1);cart(-22,-21.2);
    for(const[x,z]of[[-31.4,-19.6],[-26.6,-46],[-26.6,-52.3],[-8.4,-26.5],[-14,-19.7]])pot(x,z);vine(-26.1,-36.6,5,1);
    light(-26,-28.1,-1,0);light(-32,-32.6,1,0);light(-26,-44.8,-1,0);light(-32,-52,1,0);light(-15,-27.1,0,1);light(-20,-39.4,0,-1);light(-8.2,-18.9,0,-1);
    wash(-31.9,-26.1,-30.2,5.2,4);wash(-31.9,-26.1,-53.8,5.6,4);for(const[x,z]of[[-25.6,-27.5],[-25.6,-38.9],[-25.6,-44],[-6.6,-27.8]])post(x+(x>-10?-.9:.15),z+(z===-38.9?-.1:-.1));

    // ---- B: the covered market
    zone='B';gutter(29,-31.7,-77.8);
    row(32,-31,-E,[['stone6',9.5],['han',19],['wood6',6.4],['wood6',6.4],['wood5',7.2]]);row(26,-38.15,E,[['wood6',6.2],['wood6',6.2],['stone5',6.2],['wood6',6.2]]);row(26,-69.5,E,[['wood4',8.6]]);
    H('stone6',20.9,-33.4,Math.PI,10);H('stone5',29,-31.55,Math.PI,6.4);
    side('flankw',21.6,-38.04,0,8);side('flankw',21.6,-63.06,Math.PI,8);side('flankw',21.6,-69.39,0,8);
    // side walls of the houses that stand at the open lanes
    const bare=(n,z,s,w,gz,W0)=>{const F=front(z,s),a=new THREE.Vector3(w/2,0,0).applyMatrix4(F),b=new THREE.Vector3(-w/2,0,0).applyMatrix4(F),e=Math.abs(a.z-gz)<Math.abs(b.z-gz)?1:-1;place(n,F.clone().multiply(T(e*(w/2+.09),0,-4.4,e*E)),W0,(n==='flankw'?wt:ws)[hc++%7])};
    bare('flanks',-55.27,1,10.4,-64.86,8.6);bare('flanks',-73.71,1,8.9,-64.86,8.6);box('ash',1.4,7,25,15.9,gh(-50)-.5,-50.4,0xb5aa98);
    for(const[z,c]of[[-41.5,0xb5482e],[-46.5,0xd9b26a],[-51.5,0x2f7f7a],[-56.5,0xd8c9a8],[-61.2,0xa8402c],[-72.5,0xc98f3a]])awning(29,6,z,c,4.7);
    for(const[z,c]of[[-44.2,0x9c3329],[-57.6,0x2f6a5c]])stall(27.5,z,c);stall(18.5,-67.9,0xc09a48);crate(31,-61.6,1);crate(31.1,-49.4,.95,2);barrel(26.9,-52.8);barrel(31.2,-64.6);crate(27,-75.6,1.1,2);cart(12.5,-68);
    for(const[x,z]of[[26.6,-48.3],[31.4,-67.4],[31.4,-72.7]])pot(x,z);
    for(let i=0;i<7;i++){const x=31.3-(i%2)*.45,z=-54.6-i*.42,y=gh(z);sack(x,y,z,R(-.3,.3)+E)}
    light(32,-40.6,-1,0);light(26,-50.6,1,0);light(32,-59.6,-1,0);light(26,-62.4,1,0);light(32,-72.4,-1,0);light(16,-33.5,0,-1);light(14.5,-63,0,-1);
    for(const[x,z]of[[25.5,-38.6],[25.5,-62.5],[25.5,-70]])post(x,z);

    // ---- C: the street of the bath house, out to the tower square
    zone='C';gutter(28,-128,-178);
    row(31,-127,-E,[['wood5',7.4],['hamam',15.2],['stone5',7.4],['wood2',7.4],['stone6',9],['wood5',7.4],...(kit3?[['gwall',2.2],[null,5],['gwall',1.2]]:[['stone5',8.4]])]);row(25,-127.8,E,[['wood4',7.25],['stone5',7.25],['wood3',7.25],['stone5',7.25]]);row(25,-161.45,E,[['wood2',7.9]]);
    for(const z of[-172.4,-176.2])H('gwall',25,z,E,z<-175?4.4:6);H('gwall',23.5,-178.55,Math.PI,3.2);H('gwall',25,-124.2,E,7.3);
    side('flanks',20.6,-156.93,Math.PI,8.7);side('flankw',20.8,-161.33,0,8);side('flanks',26.4,-189.25,0,8.7);box('ash',1,7,28,15.6,gh(-142)-.5,-142.6,0xb5aa98);box('ash',1,7,8,15.6,gh(-165)-.5,-165.5,0xb5aa98);
    crown(22,gh(-173)+3.4,-173.5,1.9,1.3,70,0x9db27a,.9);cyl('plank',.12,.2,3,22,gh(-173),-173.5,0x7a6250);
    crate(26,-134,1.05);for(let r=0;r<4;r++)for(let i=0;i<9-r%2;i++){const g=new THREE.CylinderGeometry(.09,.09,R(.5,.6),9);g.rotateZ(E);add('plank',g,T(30.4,gh(-151)+.1+r*.165,-150.6-i*.2-(r%2)*.1,R(-.05,.05)),pick([0x8a6848,0x9c7a56,0x74563a]))}solid(30.4,-151.4,.7,1.9,.8);
    barrel(26,-153.6);crate(30.2,-166,1.1,2);cart(27.8,-184.8);barrel(30.2,-176);prop('painted_wooden_bench',30.3,gh(-136.4),-136.4,-E,1.1);solid(30.3,-136.4,.7,1.7,.9);
    for(const[x,z]of[[25.6,-141],[30.5,-158.6],[25.6,-164],[25.7,-170.4],[30.5,-172.4]])pot(x,z,.36,0xf0e6d8);vine(25.1,-148.8,5.4,1);vine(24.9,-174.6,2.8,1);
    light(31,-134.5,-1,0);light(25,-142.2,1,0);light(31,-149.8,-1,0);light(25,-162.2,1,0);light(31,-172.8,-1,0);light(25,-170,1,0,2.4);light(20,-157,0,-1);light(24,-189.1,0,1);
    wash(25.1,30.9,-155,5.4,4);wash(25.1,30.9,-168.4,5,4);for(const[x,z]of[[24.5,-156.4],[24.5,-161.9]])post(x,z);

    // ---- E: round the church of the Holy Trinity: the covered passage, the fish market, the church's great doors on to it
    zone='E';gutter(43,-86.4,-126.5);
    const board=(x,y,z,ry,w,h,bg,L)=>{const[c,g]=cv(1024,Math.round(1024*h/w));g.fillStyle=bg;g.fillRect(0,0,1024,c.height);g.strokeStyle='#d9b464';g.lineWidth=8;g.strokeRect(12,12,1000,c.height-24);g.fillStyle='#f0d79a';g.textAlign='center';g.textBaseline='middle';L.forEach(([t,f,k])=>{g.font=f;g.fillText(t,512,c.height*k,940)});const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),patch(new THREE.MeshStandardMaterial({map:tex(c,1,0),roughness:.6}),.4));m.position.set(x,y,z);m.rotation.y=ry;grp(zone||'E').add(m);box('plank',w+.12,h+.12,.05,0,-h/2-.06,-.04,0x4a3222,T(x,y,z,ry));return m};
    const AF="700 92px 'Noto Serif Armenian',Sylfaen,serif",LF='84px Federo,serif';
    for(let i=0;i<3;i++){const x=11.6+i*5.5;H('arcade',x,-80.55,Math.PI,5.5);H('arcade',x,-84.75,0,5.5);lamps.push([x,gh(-82.6)+5.6,-82.6])}
    for(const z of[-80.4,-84.9])box('ash',1.6,7.2,.6,9.2,gh(z)-.2,z,0xb5aa98);ribbon('pave',-80.9,-84.4,()=>.6,()=>26,.015,0xd2c6b2,1.2);
    for(const e of[-1,1]){box('gate',.7,5.2,.7,25.7,gh(-82)-.1,-82.65+e*2.45,0xd9d2c4);box('gate',.9,.3,.9,25.7,gh(-82)+5,-82.65+e*2.45,0xc6beb0)}box('gate',.7,.8,5.8,25.7,gh(-82)+5.3,-82.65,0xd9d2c4);
    board(26.1,gh(-82)+5.72,-82.65,E,4.6,.72,'#17382f',[['PASSAGE  CITÉ DE PÉRA',LF,.52]]);
    side('flankw',36.4,-79.62,Math.PI,8);H('wood6',43.7,-80.4,Math.PI,5.4);box('ash',1.2,6.5,2,25.4,gh(-79)-.4,-79.2,0xb5aa98);
    for(const x of[29,35])H('gwall',x,-86.55,0,6);H('gwall',39,-86.55,0,2.2);
    row(46,-80.4,-E,[['wood6',6.4],...(kit3?[['gwall',4.4],[null,5]]:[['stone6',9.4]]),['wood6',6.4],['stone5',7.4],['wood6',6.4],...(kit3?[['ter2',4.4],[null,5]]:[['stone1',9.4]])]);row(40,-86.7,E,[['stone5',8.6]]);
    for(const z of[-98.4,-113.6])H('gwall',40,z,E,6);H('gwall',40,-118.6,E,4);
    {const y=gh(-106),G=T(40.05,y,-106,E),SC=0xd9d2c4,SD=0xc2baab;   // the great doors of Holy Trinity
     for(const e of[-1,1]){box('gate',1.1,5.0,.9,e*2.7,-.1,0,SC,G);box('gate',1.35,.4,1.1,e*2.7,-.1,0,SD,G);box('gate',1.3,.26,1.1,e*2.7,4.7,0,SD,G);box('plank',2.05,4.0,.14,e*1.06,.05,-.1,0x5a3420,G);for(let q=0;q<3;q++)box('plank',1.6,.95,.05,e*1.06,.35+q*1.25,-.0,0x74492c,G);for(const h of[.9,2.4,3.5])box('iron',1.9,.08,.04,e*1.06,h,.03,0x25272c,G);cyl('iron',.07,.07,.05,e*.28,1.5,.05,0xb8924a,G,12)}
     box('gate',6.7,.55,.95,0,4.95,0,SC,G);box('gate',7.1,.16,1.2,0,5.5,0,SD,G);{const q=new THREE.Shape();q.moveTo(-3.4,0);q.lineTo(3.4,0);q.lineTo(0,1.5);const g=new THREE.ExtrudeGeometry(q,{depth:.7,bevelEnabled:false});add('gate',g,G.clone().multiply(T(0,5.66,-.35)),SC)}
     box('plain',.12,1.1,.12,0,7.0,0,0xb8a06a,G);box('plain',.62,.12,.12,0,7.55,0,0xb8a06a,G);
     board(40.55,y+4.98+.02,-106,E,5.2,.5,'#3a2414',[['ՍՈՒՐԲ  ԵՐՐՈՐԴՈՒԹՅՈՒՆ  1838',"700 62px 'Noto Serif Armenian',Sylfaen,serif",.54]]);
     for(const e of[-1,1]){const v=new THREE.Vector3(e*2.7,3.3,.75).applyMatrix4(G);lan(v.x,v.y,v.z,1.1);lamps.push([v.x+.3,v.y,v.z])}}
    for(const x of[27.6,32.6,37.4])H('gwall',x,-120.6,Math.PI,5);side('flankw',35.6,-126.92,0,8);H('stone5',43,-126.75,0,6.2);
    for(const[x,z,h]of[[36,-93,9],[37.2,-119,8.4],[34.5,-101.6,7.8]]){cyl('plank',.13,.24,2.2,x,gh(z),z,0x7a6250);crown(x,gh(z)+h*.42,z,.8,h*.32,60,0x567548,.8)}
    // fish on wet boards under striped canvas
    const fish=(x,y,z,a,L,c)=>{const g=new THREE.SphereGeometry(1,9,6);g.scale(.17*L,.05*L,.42*L);add('rail',g,T(x,y,z,a),c);const t=new THREE.ConeGeometry(.13*L,.2*L,4);t.rotateX(-E);t.scale(1,.25,1);add('rail',t,T(x-Math.sin(a)*.46*L,y,z-Math.cos(a)*.46*L,a),c)};
    const fishStall=(x,z,s,c)=>{if(kit5){hollow(()=>fish0(x,z,s,c));place('st_fish',T(x,gh(z),z,s>0?-Math.PI/2:Math.PI/2),1);solid(x+s*.1,z,2.6,2.7,1);return}   /* up to the wall: nobody squeezes in behind the fishmonger */
    fish0(x,z,s,c)},fish0=(x,z,s,c)=>{const y=gh(z);for(const j of[-1.2,1.2])for(const i of[-.5,.5])box('plank',.09,2.5,.09,x+i,y,z+j,0x5b4630);const P=T(x,y+.82,z,s>0?E:-E,.22);box('plank',2.7,.07,1.15,0,0,0,0x7d6a52,P);box('plain',2.55,.035,1.02,0,.07,0,0xc8d6da,P);for(let i=0;i<26;i++){const v=new THREE.Vector3(R(-1.15,1.15),.14,R(-.42,.42)).applyMatrix4(P),big=i<5;fish(v.x,v.y,v.z,R(-.35,.35)+(s>0?E:-E),big?R(.8,1.05):R(.38,.6),pick([0x5d6c76,0x465a68,0x6f7a7c,0x6d4a42]))}
      for(let i=0;i<8;i++){const g=new THREE.PlaneGeometry(1.7,.34,6,1);g.rotateX(-E);g.rotateY(0);const p=g.attributes.position;for(let q=0;q<p.count;q++)p.setY(q,-.28*(p.getX(q)*s/1.7+.5));add('cloth',g,T(x-s*.0,y+2.62,z-1.2+i*.343),i%2?0xe6dcc4:c)}
      lan(x,y+1.95,z,.85);lamps.push([x-s*.3,y+2,z]);solid(x,z,1.3,2.8,.95);prop('wooden_bucket_01',x-s*.9,y,z+1.6,rnd()*6);cyl('plank',.3,.26,.4,x-s*.75,y,z-1.75,0x8a6848,null,16);for(let i=0;i<7;i++)fish(x-s*.75+R(-.13,.13),y+.42,z-1.75+R(-.13,.13),rnd()*6,.4,0x5d6c76)};
    fishStall(44.6,-90.5,1,0x2f5f8a);fishStall(41.3,-94.5,-1,0x9c3329);fishStall(44.6,-103,1,0x2f6a5c);fishStall(44.6,-112.4,1,0xc09a48);fishStall(41.3,-117.6,-1,0x2f5f8a);stall(30.4,-84.9,0x9c3329);
    for(const[z,c]of[[-89,0xd8c9a8],[-93.4,0x2f7f7a],[-97.8,0xb5482e],[-111.4,0xd9b26a],[-115.8,0xa8402c]])awning(43,6,z,c,4.9);
    board(43,gh(-87)+4.9,-86.9,0,5.4,1.05,'#1b2c50',[['ՁԿԱՆ ՇՈՒԿԱ',AF,.34],['MARCHÉ AUX POISSONS',"60px Federo,serif",.74]]);for(const e of[-1,1])box('iron',.04,1.6,.04,43+e*2.5,gh(-87)+5.4,-86.95,0x1c1e23);
    barrel(45.3,-104.4);barrel(45.3,-105.4);crate(45.2,-108.2,1,2);crate(26.6,-85.6,1);cart(33.6,-124.4);barrel(39,-121.6);for(const[x,z]of[[40.7,-90.2],[45.4,-122.4],[33.4,-85.8],[26.4,-121.4]])pot(x,z);
    light(46,-88,-1,0);light(40,-101.8,1,0,2.6);light(46,-109.6,-1,0);light(40,-115.6,1,0,2.5);light(46,-121.4,-1,0);light(31,-120.7,0,-1,2.5);light(38,-86.4,0,1,2.5);
    // ---- Galata: the Central Armenian School, near the quay
    zone='';place('school',T(-48,1.8,-352,E),17,0xeee2cc,4);for(const z of[-341.8,-362.2])place('gwall',T(-48,1.8,z,E),3.6,0xd8c8a8);solid(-46.6,-352,2.6,6.6,.9);
    {const q=board(-46.45,1.8+6.05,-352,E,7.6,.95,'#5c1c18',[['ԿԵԴՐՈՆԱԿԱՆ ՎԱՐԺԱՐԱՆ',"700 78px 'Noto Serif Armenian',Sylfaen,serif",.36],['ÉCOLE CENTRALE ARMÉNIENNE · 1886',"50px Federo,serif",.76]]);scene.add(q)}
    {const P=front(-82.66,1),v=new THREE.Vector3(0,5.5,.24).applyMatrix4(P),q=board(v.x,v.y,v.z,Math.atan2(P.elements[8],P.elements[10]),4.4,.6,'#17382f',[['CITÉ  DE  PÉRA',LF,.54]]);scene.add(q)}

    // ---- D: the back steps, from the square past a little mosque down to the quay
    zone='D';for(let z=-230;z>-317;z-=1)box('pave',4.9,.5,.42,-19.5,gh(z)-.42,z,0xc6bba9,null,2);
    row(-21.9,-223.5,E,[['wood5',7.2],['wood1',6.8],['wood2',7.2],['wood6',6.4],['masjid',10],['wood3',7],['wood5',7.2],['wood1',6.6],['wood4',8],['wood2',7],['wood6',6.4],['wood5',7.2],['wood3',7]],.45);
    {const seg=(a,b)=>{const n=Math.max(1,Math.round((a-b)/5.6)),w=(a-b)/n;for(let i=0;i<n;i++)H('gwall',-17.1,a-(i+.5)*w,-E,w+.04,.9)};seg(-228.3,-283.1);seg(-287.4,-319.3)}
    {const bare=(z,w)=>{const F=front(z,-1),a=new THREE.Vector3(w/2,0,0).applyMatrix4(F),b=new THREE.Vector3(-w/2,0,0).applyMatrix4(F),e=Math.abs(a.z+286.5)<Math.abs(b.z+286.5)?1:-1;place('flankw',F.clone().multiply(T(e*(w/2+.09),0,-4.0,e*E)),7.8,wt[hc++%7])};bare(-278.99,8.55);bare(-293.78,8.03)}
    for(const[z,q]of[[-283.1,Math.PI],[-287.45,0]])for(const x of[-14.2,-8.4])H('gwall',x,z,q,5.9,.35);
    for(let z=-232;z>-318;z-=6.5){if(Math.abs(z+285)<4)continue;const x=-14.6+R(-.5,.6),y=gh(z);cyl('plank',.09,.16,2.6,x,y,z,0x7a6250);crown(x,y+3.6,z,1.7,1.25,46,pick([0x9db27a,0x86a06a,0xaab86a]),.85)}
    for(const[z,s]of[[-233,1],[-241.5,-1],[-250,1],[-268.6,-1],[-278,1],[-291,-1],[-299,1],[-308,-1],[-315,1]])light(s>0?-17.1:-21.9,z,-s,0,2.75,.9);
    barrel(-21.2,-238);crate(-17.9,-246,1);barrel(-17.9,-262);crate(-21.1,-272.6,1,2);barrel(-21.2,-281);crate(-17.9,-294,1.05);barrel(-21.2,-302.6);crate(-17.9,-310,1,2);
    for(const[x,z]of[[-21.3,-229.4],[-21.3,-245.2],[-17.6,-254],[-21.3,-267.3],[-17.6,-275.4],[-21.3,-288.6],[-21.3,-296.4],[-17.6,-304.6],[-21.3,-314.6]])pot(x,z);
    for(const z of[-236.5,-248,-274.5,-292.5,-306])wash(-21.8,-17.2,z,5,3);for(const z of[-282.6,-287.9])post(-16.6,z);

    // ---- F, G: the Armenian quarter behind the church
    if(kit3){seed=1838;zone='F';const KEEP=0;void KEEP;
     const WS=[0xf0dcb8,0xe2b99a,0xd3a08c,0xbfcabb,0xe8d4bd,0xc3cad6,0xe6c07e,0xd9b9b4],WT=[0xc98f5c,0xa8714e,0xdcc294,0x93a596,0xb8705a,0x8f8274,0xcfae86];let n0=0;const SH=['ter1','ter3','ter4','ter2','ter1','ter4','ter3','ter2'],KD={ter1:['home','cake','tail'],ter2:['sofa','home'],ter3:['press','groc','home'],ter4:['book','farm','foto','home']};let kd=0;
     const ter=(n,x,z,ry,w)=>{const c=n==='ter2'?WT[n0%7]:WS[(n0*3)%8];n0++;place(n,T(x,gh(z),z,ry),w,c,[0,2,4,3,1][n0%5]);for(const[u,v,q]of{ter1:[[2.1,6.8,.42]],ter2:[[-1.7,6.7,.42]],ter3:[[-1.9,4.1,.42],[2.1,6.6,.62]],ter4:[[1.8,6.9,.42]]}[n]){const a=new THREE.Vector3(u*w/KW[n],0,-v).applyMatrix4(T(x,0,z,ry));obst.push({x:a.x,z:a.z,hx:q,hz:q,y0:gh(z)+ROOF-.2,y1:gh(z)+ROOF+1.9,up:1})}const L=KD[n];way(n,T(x,0,z,ry),w,L[kd++%L.length])};
     // houses shoulder to shoulder from a to b, stretched a little so that no gap is left. along: 1 the row runs along z, 0 along x
     const terrace=(fix,a,b,ry,along)=>{const L=[];let q=0;while(b-a-q>2.6){const n=SH[(n0+L.length)%8],w=KW[n];if(q+w>b-a+1.6&&L.length)break;L.push(n);q+=w}const k=(b-a)/q;let u=a;for(const n of L){const w=KW[n]*k;along?ter(n,fix,u+w/2,ry,w):ter(n,u+w/2,fix,ry,w);u+=w}};
     const gable=(xa,xb,z,ry)=>{const n=Math.max(1,Math.round((xb-xa)/8.6)),w=(xb-xa)/n;for(let i=0;i<n;i++)place('flanks',T(xa+(i+.5)*w,gh(z),z+(ry?-.02:.02),ry),w,WS[(n0++*5)%8],5,.62)};
     for(const[a,b]of[[-91.2,-68],[-120.8,-96.2],[-147,-125.8],[-183,-152]])terrace(62,a,b,E,1);for(const[a,b]of[[-91.2,-68],[-120.8,-96.2]]){terrace(67,a,b,-E,1);}
     zone='G';for(const[a,b]of[[-91.2,-68],[-120.8,-96.2]])terrace(84,a,b,E,1);for(const[a,b]of[[-91.2,-68],[-120.8,-96.2],[-147,-125.8],[-183,-152]])terrace(89,a,b,-E,1);for(const[a,b]of[[-120.8,-96.2],[-147,-125.8]])terrace(106,a,b,E,1);for(const[a,b]of[[-120.8,-96.2],[-147,-125.8]])terrace(110.5,a,b,-E,1);terrace(-91.2,97,110.5,Math.PI,0);terrace(-152,97,110.5,0,0);ter('ter2',86.5,-68,Math.PI,5);
     zone='F';ter('ter2',64.5,-68,Math.PI,5);terrace(-188,31,89,0,0);terrace(-183,31,54,Math.PI,0);
     // the ends of the blocks, seen from the cross lanes
     for(const[xa,xb]of[[54,62],[67,84]]){gable(xa,xb,-91.2,Math.PI);gable(xa,xb,-96.2,0)}gable(46,54,-91.2,Math.PI);gable(46,54,-96.2,0);gable(46,62,-120.8,Math.PI);gable(46,62,-125.8,0);gable(67,84,-120.8,Math.PI);gable(54,62,-183,Math.PI);
     zone='G';for(const[a,b]of[[89,97]]){gable(a,b,-91.2,Math.PI);gable(a,b,-152,0);}gable(89,106,-96.2,0);gable(89,106,-120.8,Math.PI);gable(89,106,-125.8,0);gable(89,106,-147,Math.PI);
     for(const z of[-108.5,-136.4])box('plank',1.3,.14,z<-120?21:24.4,97.5,gh(z)+ROOF-.14,z,0x8a6a48);zone='F';box('plank',1.3,.14,23,75.5,gh(-79.6)+ROOF-.14,-79.6,0x8a6a48);box('plank',1.3,.14,24.4,75.5,gh(-108.5)+ROOF-.14,-108.5,0x8a6a48);
     // arches with rooms over the lanes, planks, ladders, drying decks
     for(const[x,z]of KEMER){if(x>111)continue;zone=x>80?'G':'F';place('kemer',T(x,gh(z)+.0,z+2.1,0),5,WT[n0++%7]);lamps.push([x,gh(z)+3,z])}
     for(const[x,z,a]of PLANKS){if(x>111)continue;zone=x>84?'G':'F';place('plank',T(x,gh(z)+ROOF+.02,z,a?E:0),5.6)}for(const L of LADDERS){if(L.x>111)continue;zone=L.x>84?'G':'F';place('ladder',T(L.x,gh(L.z),L.z,Math.atan2(L.nx,L.nz)),1)}
     for(const[x,z,ry]of[[58.4,-79,E],[74.6,-83,0],[80,-110,E],[58,-108,0],[93,-84,E],[101.5,-137,0],[96,-104.6,E],[93,-166,E],[114.5,-118,E],[46,-192.3,0],[66,-192.4,0],[57.8,-161,E],[114.6,-103,0]]){zone=x>84?'G':'F';place('deck',T(x,gh(z)+ROOF,z,ry),5);for(const u of[-2.4,0,2.4])for(const v of[.1,3.3]){const a=new THREE.Vector3(u,0,-v).applyMatrix4(T(x,0,z,ry));obst.push({x:a.x,z:a.z,r:.07,y0:gh(z)+ROOF-.2,y1:gh(z)+ROOF+2.3,up:1})}}
     // the khan: galleries on four sides, two gates
     zone='F';{const zc=-167.5,b=4.02;for(let i=0;i<6;i++){const z=-155.45-(i+.5)*b;place(i===2?'khang':'khanb',T(70.45,gh(z),z,E),b);zone='G';place(i===4?'khang':'khanb',T(80.55,gh(z),z,-E),b);zone='F'}for(let i=0;i<3;i++){const x=70.45+(i+.5)*10.1/3;place('khanb',T(x,gh(-155.45),-155.45,Math.PI),10.1/3);place('khanb',T(x,gh(-179.55),-179.55,0),10.1/3)}
      for(const x of[68.72,82.28])for(const z of[-153.72,-181.28])box('ash',3.46,ROOF+4,3.46,x,gh(z)-4,z,0xc9bfae,null,1);for(const[xa,xb,z,ry]of[[67,84,-152,0],[67,84,-183,Math.PI]])gable(xa,xb,z,ry);void zc;
      cart(73.4,-160.2);for(const[x,z]of[[79.4,-162.6],[79.5,-163.6],[72,-176.6]])barrel(x,z);crate(79.4,-177.6,1.1,2);crate(72,-157.4,1);for(let i=0;i<9;i++)sack(78.6-(i%3)*.8,gh(-169)+Math.floor(i/3)*.36,-169.4-(i%3)*.25,R(-.3,.3));solid(77.8,-169.6,2.6,1.2,1.1);stall(75.5,-157.6,0x2f6a5c);
      cyl('gate',1.5,1.5,.75,75.5,gh(-168),-168,0xc9c1b2,null,16);cyl('plain',1.32,1.32,.05,75.5,gh(-168)+.72,-168,0x33505c,null,16);cyl('gate',.2,.3,1.7,75.5,gh(-168),-168,0xd6cfc0,null,12);cyl('gate',.6,.25,.25,75.5,gh(-168)+1.7,-168,0xd6cfc0,null,12);obst.push({x:75.5,z:-168,r:1.6,y0:gh(-168)-1,y1:gh(-168)+.8});
      for(let i=0;i<4;i++){lamps.push([71.2+(i%2)*8.6,gh(-165)+2.5,-160.5-Math.floor(i/2)*12]);lan(71.1+(i%2)*8.8,gh(-165)+2.4,-160.5-Math.floor(i/2)*12,.9)}wash(70.6,80.4,-172.6,7.2,7)}
     // the square of the well: chapel, cross stone, plane tree, benches
     place('chapel',T(80.2,gh(-136.4)+.02,-131.6,0),7,0xffffff);solid(80.2,-136.35,7.2,9.7,6);place('khach',T(74.4,gh(-129),-129,Math.PI*.98),1);solid(74.4,-129,1.5,.9,2.2);place('well',T(71.8,gh(-140),-140,.4),1);obst.push({x:71.8,z:-140,r:1.05,y0:gh(-140)-1,y1:gh(-140)+.9});
     {const x=72.6,z=-133.6,y=gh(z);const limb=(a,b,r0,r1,f=0)=>{const d=b.clone().sub(a),L=d.length(),g=new THREE.CylinderGeometry(r1,r0,L,14,12,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)/L+.5,q=Math.atan2(p.getZ(i),p.getX(i)),k=1+f*Math.pow(1-t,5)*(1+.5*Math.sin(q*5))+.07*Math.sin(q*3+t*7)+.05*Math.sin(q*6-t*11),w=Math.sin(t*5+r0*9)*r0*.35*Math.sin(t*Math.PI);p.setX(i,p.getX(i)*k+w);p.setZ(i,p.getZ(i)*k)}g.computeVertexNormals();
       add('plank',g,new THREE.Matrix4().compose(a.clone().lerp(b,.5),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()),new THREE.Vector3(1,1,1)),pick([0xb9b09a,0xa99f88,0xc4bca6]))},V=(q,h,w)=>new THREE.Vector3(x+q,y+h,z+w);limb(V(0,-.2,0),V(.12,3.5,.06),.42,.31,1.1);
       for(let i=0;i<6;i++){const a=i*1.05,m=V(Math.cos(a)*1.25+.1,4.9+(i%3)*.35,Math.sin(a)*1.25);limb(V(.1,3.25,.05),m,.21,.13);limb(m,V(Math.cos(a)*2.6,6.5+(i%3)*.7,Math.sin(a)*2.6),.13,.05);limb(m,V(Math.cos(a+.5)*2.2,7.4,Math.sin(a+.5)*2.2),.09,.03)}limb(V(.12,3.4,.06),V(0,8,0),.24,.07);obst.push({x,z,r:.8,y0:y-1,y1:y+5});for(let i=0;i<6;i++){const a=i*1.05;crown(x+Math.cos(a)*2.6,y+6.4+(i%3)*.7,z+Math.sin(a)*2.6,2.1,1.5,60,pick([0x7f9a55,0x6d8848,0x93a85e]),.95)}crown(x,y+8.4,z,2.6,1.7,80,0x88a058,1)}
     for(const[x,z,a]of[[70.4,-134.6,E],[74.8,-133.2,-E],[76,-143.6,Math.PI],[69,-126.9,0]]){prop('painted_wooden_bench',x,gh(z),z,a,1.15);solid(x,z,Math.abs(Math.sin(a))>.5?.7:1.7,Math.abs(Math.sin(a))>.5?1.7:.7,.9)}
     for(const[x,z]of[[76.2,-130.2],[84,-130.6],[76.3,-142.4],[84,-142.6]])pot(x,z,.42,0xf0e6d8);
     // ribbons of paving down the lanes, gutters, thresholds
     for(const[x,za,zb]of[[64.5,-68.4,-187.6],[86.5,-68.4,-187.6],[108.25,-91.6,-151.6]]){zone=x>80?'G':'F';ribbon('pave',za,zb,()=>x-.28,()=>x+.28,.012,0xa9a196,1.1);for(const e of[-1,1])ribbon('pave',za,zb,()=>x+e*2.05-.4,()=>x+e*2.05+.4,.02,0xcfc5b6,1.6)}
     zone='F';ribbon('pave',-91.3,-96.1,()=>46.2,()=>110,.014,0xd2c6b2,1.3);ribbon('pave',-183.1,-187.9,()=>31.2,()=>88.8,.014,0xc8bba6,1.3);ribbon('pave',-121,-151.8,()=>67.2,()=>83.8,.013,0xd6cab6,1.5);
     // the market lane: stalls under cloth
     for(const[x,z,c]of[[51.4,-92.6,0x9c3329],[58,-94.9,0x2f6a5c],[72,-92.5,0xc09a48],[78.6,-94.8,0x2f5f8a],[93,-92.6,0x9c3329],[100.6,-94.9,0x2f6a5c]]){zone=x>84?'G':'F';stall(x,z,c)}
     for(const[x,w,c]of[[50,5,0xb5482e],[56.4,5,0xd9b26a],[70.6,5,0x2f7f7a],[77.4,5,0xd8c9a8],[92,5,0xa8402c],[99.4,5,0xc98f3a]]){zone=x>84?'G':'F';const g=new THREE.PlaneGeometry(4.6,w,5,14);g.rotateX(-E);const p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getZ(i)/w*2;p.setY(i,-(1-a*a)*.7+Math.sin(p.getX(i)*3+a*4)*.06)}g.computeVertexNormals();add('cloth',g,T(x,gh(-93.7)+5.2,-93.7),c)}
     // trades: signs over the workshops, in Armenian and in French, as was the custom of Pera
     const TR=[['ՈՍԿԵՐԻՉ','ORFÈVRE'],['ԺԱՄԱԳՈՐԾ','HORLOGER'],['ՏՊԱՐԱՆ','IMPRIMERIE'],['ԴԵՐՁԱԿ','TAILLEUR'],['ԿՈՇԿԱԿԱՐ','CORDONNIER'],['ԳՐԱԽԱՆՈՒԹ','LIBRAIRIE'],['ՀԱՑԱԳՈՐԾ','BOULANGER'],['ԴԱՐԲԻՆ','FORGERON'],['ԼՈՒՍԱՆԿԱՐԻՉ','PHOTOGRAPHE'],['ԴԵՂԱՏՈՒՆ','PHARMACIE']],BG=['#5c1c18','#17382f','#1b2c50','#3a2414'];let ti=0;
     for(const[x,z,ry]of[[62.32,-74,E],[66.68,-86,-E],[62.32,-103,E],[66.68,-112,-E],[62.32,-133,E],[62.32,-158,E],[83.68,-72,E],[88.68,-85,-E],[83.68,-101,E],[88.68,-115,-E],[88.68,-134,-E],[88.68,-160,-E],[105.7,-103,E],[110.2,-112,-E],[105.7,-140,E],[110.2,-145,-E]]){zone=x>76?'G':'F';const t=TR[ti%10];board(x,gh(z)+3.42,z,ry,2.7,.62,BG[ti++%4],[[t[0],"700 120px 'Noto Serif Armenian',Sylfaen,serif",.36],[t[1],'74px Federo,serif',.78]])}
     // the upper mouth of the Tunnel, the underground railway from Pera to Galata, opened in January 1875
     {zone='';const X=12,Z=-178.7,y=gh(Z),P=T(X,y,Z,Math.PI);for(const e of[-1,1]){box('gate',.6,3.5,.7,e*1.9,0,.1,0xd9d2c4,P);box('gate',.8,.3,.9,e*1.9,0,.1,0xc6beb0,P);box('gate',.76,.24,.86,e*1.9,3.4,.1,0xc6beb0,P);box('iron',.06,.06,2.4,e*1.9,3.2,1.5,0x1c1e23,P);lamps.push([X-e*1.9,y+3,Z-1.2]);lan(X-e*1.9,y+2.7,Z-2.4,1)}box('gate',4.6,.7,.8,0,3.6,.1,0xd9d2c4,P);box('gate',5,.16,1.1,0,4.3,.2,0xc6beb0,P);box('plain',3.2,3.4,.06,0,.05,.12,0x0c0a0a,P);for(let i=0;i<5;i++){box('gate',3.2,.14,.3,0,.05-i*.0,.2+i*.28,0xb9b2a4,P);box('iron',.05,2.9,.05,-1.4+i*.7,.2,.5,0x2a2c32,P)}for(let i=0;i<9;i++)box('iron',.04,.04,2.5,-2+i*.5,3.3,1.5,0x1c1e23,P);box('iron',4.4,.05,.05,0,3.26,2.72,0x1c1e23,P);
      const m=board(X,y+3.95,Z-.32,Math.PI,4.1,.62,'#17382f',[['TUNNEL   GALATA – PÉRA',"92px Federo,serif",.38],['ԳԵՏՆՈՒՂԻ · 1875',"600 58px 'Noto Serif Armenian',Sylfaen,serif",.80]]);scene.add(m);zone='F'}
     // life along the walls
     for(const[x,z]of[[62.6,-70.5],[66.5,-79.2],[66.5,-104.4],[62.6,-113.6],[62.6,-145],[66.5,-157],[62.6,-171.5],[88.5,-73],[84.5,-83.6],[88.4,-99.4],[84.5,-114],[88.5,-126.8],[88.5,-157.4],[84.5,-160.4],[88.5,-180.6],[106.5,-109],[110,-119],[106.5,-128.6],[110,-133],[34,-183.5],[48.6,-187.4],[60,-187.5],[73.6,-187.5],[78.4,-183.5],[50.6,-121.3],[56.6,-125.3],[95,-121.3],[102,-125.3],[95.4,-151.4],[102.6,-147.5]]){zone=x>84?'G':'F';pot(x,z,R(.28,.42),pick([0xd8465a,0xf0e6d8,0xe58a3a,0xc05a9a]))}
     for(const[x,z]of[[66.4,-99.4],[62.7,-108.4],[66.4,-160.6],[62.7,-176.4],[84.6,-79.4],[88.4,-109.4],[84.6,-155.4],[88.4,-165.6],[106.6,-98.4],[110,-126.4],[110,-141.6],[42.4,-187.3],[66,-187.4],[49.4,-183.7],[52.6,-125.2],[98.6,-121.4]]){zone=x>84?'G':'F';barrel(x,z)}
     for(const[x,z,q=1]of[[66.3,-89.6],[62.8,-98.4,2],[66.3,-117.6],[62.8,-155],[66.3,-173.6,2],[88.3,-89.4,2],[84.7,-98.6],[88.3,-118.6],[84.7,-168],[88.3,-186.6,2],[109.9,-107.4],[106.7,-117.4,2],[106.7,-146.6],[38,-184],[56.4+6,-186.8,2],[80.6,-184],[49,-125],[104.8,-151.2]]){zone=x>84?'G':'F';crate(x,z,1.02,q)}
     for(const h of HIDES){zone=h.x>120||h.x<0?zoneAt(h.x,h.z):h.x>84?'G':'F';cart(h.x,h.z);const y=gh(h.z)+1.15;{const g=new THREE.SphereGeometry(1,20,12),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),k=1+.10*Math.sin(a*9+c*7)+.07*Math.sin(b*13+a*5);p.setXYZ(i,Math.sign(a)*Math.pow(Math.abs(a),.7)*.82*k,Math.max(-.1,b)*.62*k,Math.sign(c)*Math.pow(Math.abs(c),.7)*1.42*k)}g.computeVertexNormals();add('sackc',g,T(h.x,y,h.z),0xb8933f)}for(let i=0;i<420;i++){const a=rnd()*6.28,q=Math.pow(rnd(),.5),e=Math.sqrt(1-q*q),g=new THREE.PlaneGeometry(R(.3,.75),R(.012,.03));add('cloth',g,T(h.x+Math.cos(a)*q*.86,y+e*.62+R(-.03,.08),h.z+Math.sin(a)*q*1.46,rnd()*6,R(-1.5,-.5),R(-.5,.5)),pick([0xd9b65c,0xc79f47,0xe8d08a,0xa8803a]))}}
     for(const[x,z,h,q]of[[62.12,-72,5.4,1],[66.9,-93.0+2.6,4,1],[66.9,-115,6,1],[62.12,-142,5.4,1],[84.1,-105,6,1],[88.9,-138,5,1],[88.9,-154.6,6,1],[106.1,-134.4,6,1],[110.4,-122.6,5,1],[70,-120.9,4.6,0],[92.6,-125.7,5,0],[58,-125.7,4.4,0],[45,-183.1,4.6,0],[64.6,-187.9,5,0]]){zone=x>84?'G':'F';vine(x,z,h,q)}
     let li=0;for(const[x,za,zb]of[[64.5,-72,-186],[86.5,-74,-186],[108.25,-95,-150]])for(let z=za;z>zb;z-=9.4){zone=x>80?'G':'F';if(x<70&&z<-120.8&&z>-152&&li%2)li++;const s=li++%2?1:-1,h=x>100?2.25:2.5;if((s>0&&x<70||s<0&&x>70&&x<100)&&z<-120.8&&z>-152)continue;light(x+s*h,z,-s,0,2.9,.95)}
     for(const[x,z,oz]of[[54,-91.2,-1],[75,-96.2,1],[96,-91.2,-1],[50,-120.8,-1],[59,-125.8,1],[76,-120.8,-1],[97,-125.8,1],[92,-152,1],[36.5,-183,-1],[47,-188,1],[58,-183,-1],[70,-188,1],[79,-183,-1]]){zone=x>84?'G':'F';light(x,z,0,oz,2.9,.95)}
     for(const[x0,x1,z,h,n]of[[62.2,66.8,-76.4,5.2,4],[62.2,66.8,-100.6,5.6,4],[62.2,66.8,-115.4,5,4],[62.2,66.8,-155.6,5.4,4],[62.2,66.8,-174.4,5,4],[84.2,88.8,-81,5.4,4],[84.2,88.8,-97.8,5.8,4],[84.2,88.8,-119,5,4],[84.2,88.8,-156.6,5.6,4],[84.2,88.8,-178,5.2,4],[106.2,110.3,-104.4,5.2,3],[106.2,110.3,-129,5.6,3],[106.2,110.3,-145.4,5,3]]){zone=x0>80?'G':'F';wash(x0,x1,z,h,n)}
     // corners from behind which men can lean out
     for(const[x,z]of[[61.5,-90.7],[67.5,-90.7],[61.5,-96.7],[67.5,-96.7],[83.5,-90.7],[89.5,-90.7],[83.5,-96.7],[89.5,-96.7],[61.5,-120.3],[61.5,-126.3],[89.5,-120.3],[89.5,-126.3],[89.5,-146.5],[89.5,-152.5],[61.5,-182.5],[67.5,-182.5],[83.5,-182.5],[105.5,-96.7],[105.5,-120.3],[105.5,-126.3],[105.5,-146.5]])post(x,z);
     zone=''}
    zone='';if(kit4){seed=1864;outer({T,box,cyl,ball,place,KW,way,obst,gh,rnd,R,pick,ribbon,crown,solid,crate,barrel,cart,stall,pot,wash,vine,light,prop,setZone:z=>{zone=z},ROOF,grp,THREE,cv,tex,patch,plane,lamps});zone=''}}
  // families in the side streets: more blue doors
  if(kit2){const keep=seed;seed=5150;for(const[z,name,x,ry,q]of[[-30.2,'Miss Siranush, the teacher',-26,-1,'A'],[-53.6,'Hagop the baker',26,1,'B'],[-145.9,'The Terzian family',25,1,'C'],[-276.1,'Sister Takuhi',-21.9,1,'D']]){zone=q;doorway(z,name,T(x,gh(z)+(q==='D'?.45:0),z,ry*Math.PI/2))}zone='';seed=keep}
  crate(-14,-391.6,1.2,1);crate(-12.7,-391.8,1.2,2);
  // the working quay: flagstone bands, a narrow cargo track with loaded wagons, goods under tarpaulins, nets of rope
  {const y=1.8,Z=-383.6,I=0x24262b,RU=0x4a3428,WD=0x7d5f42;
   box('pave',150,.05,2.4,0,y-.028,-390.2,0xc9c0b2,null,2);for(const x of[-52,-27,27,52])box('pave',1.5,.05,48,x,y-.03,-364.6,0xc2b8a9,null,2);box('pave',5.2,.05,54,-1.5,y-.032,-361.8,0xbfb6a8,null,2);
   for(const e of[-.42,.42]){box('rail',132,.03,.055,0,y+.006,Z+e,0x9a9894);box('plain',132,.012,.17,0,y+.004,Z+e,0x1c1a19)}
   for(const e of[-1,1]){box('plank',.3,.62,1.5,e*66.2,y,Z,0x6b4e36);box('iron',.08,.3,.3,e*65.95,y+.42,Z-.42,I);box('iron',.08,.3,.3,e*65.95,y+.42,Z+.42,I)}   /* buffer stops */
   const wagon=(x,load)=>{const P=T(x,y,Z);box('plank',3.1,.12,1.35,0,.52,0,WD,P,1);box('iron',3.2,.14,.08,0,.42,.62,I,P);box('iron',3.2,.14,.08,0,.42,-.62,I,P);
     for(const a of[-.95,.95])for(const e of[-.42,.42]){const g=new THREE.CylinderGeometry(.24,.24,.07,20);g.rotateX(Math.PI/2);add('iron',g,P.clone().multiply(T(a,.25,e)),RU);const g2=new THREE.CylinderGeometry(.275,.275,.02,20);g2.rotateX(Math.PI/2);add('iron',g2,P.clone().multiply(T(a,.25,e*.90)),I);for(let k=0;k<5;k++)box('iron',.025,.4,.03,a,.05,e*1.1,0x35251d,P.clone().multiply(T(0,0,0)))}
     for(const a of[-1.5,1.5]){box('iron',.05,.62,.05,a,.62,.6,I,P);box('iron',.05,.62,.05,a,.62,-.6,I,P);box('iron',.05,.05,1.25,a,1.2,0,I,P);box('iron',.2,.1,.12,a*1.1,.45,0,I,P)}
     solid(x,Z,3.4,1.5,1.3,y);
     if(load==='sacks'){for(let i=0;i<5;i++)for(const e of[-.34,.34])sack(x-1.15+i*.57,y+.78,Z+e,1.57+R(-.15,.15));for(let i=0;i<4;i++)sack(x-.86+i*.58,y+1.1,Z+R(-.08,.08),1.57+R(-.2,.2))}
     else for(let i=0;i<4;i++)for(const e of[-.31,.31]){const X=-1.12+i*.74;cyl('plank',.27,.27,.72,X,.64,e,0x8a5f3c,P,16);for(const h of[.72,1.24])cyl('iron',.283,.283,.045,X,h,e,I,P,16);cyl('plank',.23,.23,.02,X,1.35,e,0xa67c52,P,16)}};
   wagon(-31,'sacks');wagon(-35.2,'casks');wagon(33.5,'casks');
   /* a sheet over crates of two heights: a sharp fold at the top edge, straight fall with pleats, a skirt on the stones, rope both ways held by cobbles */
   const tarp=(x,z,w,d,h,a,c)=>{const sd=rnd()*9,cut=(rnd()-.5)*w*.3,lo=.74,M=T(x,y,z,a),st=(l,q,v)=>{v=Math.min(1,Math.max(0,(v-l)/(q-l)));return v*v*(3-2*v)},mx=w/2+h+.07,mz=d/2+h+.07,cl1=(v,m)=>Math.min(m,Math.max(-m,v));
     const at=(X,Z,o=0)=>{const ex=Math.max(0,Math.abs(X)-w/2),ez=Math.max(0,Math.abs(Z)-d/2),e=Math.max(ex,ez),qx=cl1(X,w/2),qz=cl1(Z,d/2),H=h*(1-(1-lo)*st(cut-.07,cut+.09,qx))-.035*Math.sin((qx/w+.5)*Math.PI*3)**2-.03*Math.cos(qz/d*Math.PI)+.012*Math.sin(qx*13+qz*9+sd)+.008*Math.sin(qz*23-qx*7),f=Math.min(1,e/H),fall=t=>t<=0?0:t<H?.035*Math.min(1,t/.05)+.12*(t/H)**2:.155+(t-H)*.62;
       const pl=(v)=>(.055*Math.sin(v*8.5+sd)+.03*Math.sin(v*17+sd*2))*f*f,cr=Math.min(ex,ez)*.13;return[Math.sign(X)*(Math.min(Math.abs(X),w/2)+fall(ex)+(ex?pl(Z)+cr+o:0)),(e<H?H-e:.014+.03*Math.abs(Math.sin((X+Z)*6+sd)))+(e?.0:o)+(e<.06?-.02*(e/.06):0),Math.sign(Z)*(Math.min(Math.abs(Z),d/2)+fall(ez)+(ez?pl(X)+cr+o:0))]};
     const nx=68,nz=56,P=[],U=[],IX=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const X=(i/nx*2-1)*mx,Z=(j/nz*2-1)*mz;P.push(...at(X,Z));U.push(X*.45,Z*.45)}
     for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const q=j*(nx+1)+i;IX.push(q,q+nx+1,q+1,q+1,q+nx+1,q+nx+2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(IX);g.computeVertexNormals();add('cloth',g,M,c);solid(x,z,w+.5,d+.5,h,y);
     const rope=(f,m)=>{const L=[];for(let i=0;i<=46;i++)L.push(new THREE.Vector3(...f((i/46*2-1)*(m-.06))));add('plain',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L),110,.014,6),M,0xb39a6a);for(const e of[L[0],L[46]]){const r=new THREE.BoxGeometry(.2,.12,.15,3,3,3),q=r.attributes.position;for(let k=0;k<q.count;k++){const l=new THREE.Vector3(q.getX(k)/.1,q.getY(k)/.06,q.getZ(k)/.075),n=1-.14*Math.max(0,l.length()-1.05);q.setXYZ(k,q.getX(k)*n,q.getY(k)*n,q.getZ(k)*n)}r.computeVertexNormals();r.rotateY(rnd()*3);r.translate(e.x,.065,e.z);add('ash',r,M,0xc4beb4)}};
     for(const q of[-.3,.3])rope(X=>at(X,q*d,.014),mx);for(const q of[-.27,.27])rope(Z=>at(q*w,Z,.018),mz)};
   tarp(-44,-361,3.2,2.0,1.15,.18,0x6f7a5a);tarp(-39.6,-362.4,1.9,1.7,.95,-.3,0x7d7360);tarp(-14.5,-339.5,2.4,1.6,1.05,.1,0x5f6d74);tarp(40,-352,2.8,1.9,1.2,-.2,0x77684e);
   for(const[x,z,n]of[[-49,-377,5],[-18.5,-369,4],[37,-379,5]])for(let i=0;i<n;i++)for(let j=0;j<=(i<n-1?1:0);j++){const X=x+i*.66+j*.33,h=j*.56,g=new THREE.CylinderGeometry(.3,.3,.9,16);g.rotateX(Math.PI/2);add('plank',g,T(X,y+.3+h,z),pick([0x8a5f3c,0x7a5638,0x946a45]));for(const e of[-.32,.32]){const b=new THREE.CylinderGeometry(.312,.312,.05,16);b.rotateX(Math.PI/2);add('iron',b,T(X,y+.3+h,z+e),I)}if(!i&&!j)solid(x+(n-1)*.33,z,n*.66,1,1.1,y)}   /* casks on their sides */
  }
  for(const[x,z]of[[-20,-388],[12,-372],[-36,-386],[24,-388],[-9,-356],[20,-352],[-24,-342]]){for(let i=0;i<4;i++)sack(x+(i%2)*.95-.5,1.8,z+(i>>1)*.62,R(-.2,.2));for(let i=0;i<2;i++)sack(x+i*.8-.35,2.2,z+.3,R(-.3,.3));solid(x,z+.3,2.1,1.5,.9)}
  {const hull=(x,z,a,c)=>{const pr=[],uv=[],N=14,M=8,at=(i,j)=>{const t=i/N*2-1,w=.95*Math.sqrt(Math.max(0,1-Math.pow(Math.abs(t),2.6))),s=j/M*2-1,e=Math.sign(s)*Math.pow(Math.abs(s),.8);return[e*w,.05+.62*Math.pow(Math.abs(s),2.4)+.4*Math.pow(Math.abs(t),3),t*3.3]};
     for(let i=0;i<N;i++)for(let j=0;j<M;j++)for(const[a2,b2]of[[0,0],[1,0],[0,1],[1,0],[1,1],[0,1]]){const v=at(i+a2,j+b2);pr.push(...v);uv.push(v[2]/2,(j+b2)/3)}
     const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pr,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();hullG||=g.clone();add('hull',g,T(x,-.12,z,a),c);const P=T(x,-.12,z,a);for(const q of[-1.5,0,1.5])box('plank',1.5,.05,.3,0,.42,q,0x9a7a55,P);for(const s of[-.3,.3])box('plank',.05,.05,3.4,s,.5,0,0xb59468,P)};
   [[-18,-399.5,.1,0x9a5a3c],[-21.5,-400,-.06,0x5f7f8c],[-27,-399.4,.15,0xb08a50],[12,-399.6,-.1,0x7c8f6a],[15.5,-400.3,.08,0xa0553f],[-42,-400,.05,0x6a7f95]].forEach((q,i)=>{into='!'+i+'!'+q[0]+'!'+q[1];hull(...q);into='';
     // mooring line, sagging to its bollard
     const bx0=Math.round((q[0]+4)/8)*8-4,A=new THREE.Vector3(bx0,2.25,QUAY+1.5),B2=new THREE.Vector3(q[0],.95,q[1]+2.9),M0=A.clone().lerp(B2,.55);M0.y-=.55;add('cloth',new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(A,M0,B2),16,.022,6),null,0xc9b083);const g=new THREE.TorusGeometry(.24,.03,6,18);g.rotateX(Math.PI/2);add('cloth',g,T(bx0,2.18,QUAY+1.7),0xc9b083)});
   for(const[x,z]of[[-33,-392],[4,-391.5]]){for(const s of[-1.6,1.6])cyl('plank',.05,.06,2.6,x+s,1.8,z,0x7d6044,null,7);const g=new THREE.PlaneGeometry(3.2,1.7,24,12),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i)/1.6;p.setZ(i,Math.sin(a*8+p.getY(i)*2)*.09);p.setY(i,p.getY(i)-(1-a*a)*.3)}g.computeVertexNormals();add('net',g,T(x,3.35,z),0x8d8264)}}

  {const x=12.35,y=1.8,z=-394.5;cyl('iron',.17,.13,.3,x,y,z,0x7a8088,null,18);cyl('iron',.155,.155,.01,x,y+.25,z,0x33424e,null,18);{const g=new THREE.TorusGeometry(.165,.007,5,20,Math.PI);add('iron',g,T(x,y+.3,z,.7),0x55585e)}prop('wicker_basket_01',x+.1,y,z+.6,.4,1.1)}   // the angler's bucket and basket
  // watch fires, a striped sentry box at the bridge, the evening catch
  for(const[x,z]of[[6.6,-360],[-10.4,-375],[19.4,-385]]){const y=gh(z);for(let i=0;i<12;i++){const a=i*.5236;add('iron',new THREE.BoxGeometry(.025,.5,.025),T(x+Math.sin(a)*.27,y+.62,z+Math.cos(a)*.27,a,.13),0x2a211c)}for(const[r,h]of[[.25,.4],[.285,.62],[.31,.86]]){const g=new THREE.TorusGeometry(r,.017,6,24);g.rotateX(Math.PI/2);add('iron',g,T(x,y+h,z),0x2a211c)}for(let i=0;i<3;i++)add('iron',new THREE.BoxGeometry(.035,.5,.035),T(x+Math.sin(i*2.1)*.22,y+.2,z+Math.cos(i*2.1)*.22,i*2.1,-.2),0x2a211c);
    for(let i=0;i<16;i++)ball(i%3?'iron':'glow',R(.05,.08),x+R(-.17,.17),y+R(.45,.72),z+R(-.17,.17),i%3?0x1a1310:0xff5a1a,.8);for(let i=0;i<4;i++)add('plank',new THREE.CylinderGeometry(.035,.045,.62,7),T(x+R(-.08,.08),y+.86,z+R(-.08,.08),rnd()*6,R(.4,.9)),0x5a4030);for(let i=0;i<5;i++)add('plank',new THREE.CylinderGeometry(.045,.05,.7,7),T(x+.75+R(-.06,.06),y+.06+(i>2?.09:0),z+(i%3)*.11-.1,R(-.1,.1),Math.PI/2),0x7a5a42);solid(x,z,.75,.75,1);lamps.push([x,y+1.25,z]);fires.push([x,y+.72,z])}
  {const x=21.2,z=-391.6,y=1.8;box('plain',1.3,.14,1.3,x,y,z,0x4a3a30);for(let i=0;i<8;i++){const c=i%2?0xd8cdb6:0x8e2a22;box('plain',1.2,.29,.06,x,y+.14+i*.29,z-.56,c);for(const e of[-1,1])box('plain',.06,.29,1.14,x+e*.57,y+.14+i*.29,z,c)}hip(1.7,1.7,.7,x,y+2.46,z,0xffffff);box('plain',1.3,.1,1.3,x,y+2.4,z,0x4a3a30);ball('iron',.08,x,y+3.2,z,0xd8b060);lan(x-.8,y+2.0,z+.62,.9);solid(x,z,1.3,1.3,2.6)}
  for(const[x,z,a]of[[-30.6,-391,.3],[-31.9,-390.4,-.2],[5.6,-390.6,.1]]){const y=1.8,P=T(x,y,z,a);for(const e of[-1,1]){box('plank',1.1,.2,.03,0,0,e*.34,0xb59a72,P);box('plank',.03,.2,.68,e*.54,0,0,0xb59a72,P)}box('plank',1.08,.02,.66,0,.01,0,0x8f7654,P);for(let i=0;i<26;i++){const g=new THREE.SphereGeometry(1,9,7);g.scale(.17,.028,.045);const u=g.attributes.position;for(let q=0;q<u.count;q++){const v=u.getX(q);if(v>.1)u.setZ(q,u.getZ(q)*(1+(v-.1)*16)),u.setY(q,u.getY(q)*.4)}g.computeVertexNormals();add('iron',g,P.clone().multiply(T(R(-.36,.36),.07+i*.0045,R(-.25,.25),R(-.4,.4)+(rnd()<.5?Math.PI:0),0,R(-.1,.1))),pick([0xaab4bc,0x8d9aa6,0xc4ccd0,0x6f8290]))}}

  // ---------- Galata Bridge of 1912 and shipping
  {const bx=31;box('iron',18,1.1,400,bx,3.4,-598,0x5a6470);box('ash',12,.1,400,bx,4.5,-598,0x8a8580);
   for(let i=0;i<14;i++){const z=-412-i*28,near=i<5,hu=(m,w,h,y,c,k=1)=>{const sh=new THREE.Shape(),X=13,Z=w/2;sh.moveTo(-X+Z*.9,-Z);sh.lineTo(X-Z*.9,-Z);sh.quadraticCurveTo(X-.2,-Z*.8,X,0);sh.quadraticCurveTo(X-.2,Z*.8,X-Z*.9,Z);sh.lineTo(-X+Z*.9,Z);sh.quadraticCurveTo(-X+.2,Z*.8,-X,0);sh.quadraticCurveTo(-X+.2,-Z*.8,-X+Z*.9,-Z);const g=new THREE.ExtrudeGeometry(sh,{depth:h,bevelEnabled:false,curveSegments:near?10:4});g.rotateX(-Math.PI/2);add(m,g,T(bx,y,z),c)};   // riveted iron pontoons with rounded ends
     hu('iron',8.6,1.0,-.6,0x5a2a22);hu('iron',8.6,1.5,.4,0x3b444f);hu('iron',9,.14,1.9,0x59636e);if(!near)continue;hu('plank',8.2,.05,2.04,0x7a6448);hu('iron',8.72,.1,1.2,0x2c333c);
     for(const s of[-1,1]){for(let q=-17;q<=17;q++)ball('iron',.035,bx+q*.52,1.62,z+s*4.32,0x59636e);for(let q=-3;q<=3;q++)box('iron',.12,1.45,.08,bx+q*2.6,.42,z+s*4.33,0x2f3740);cyl('iron',.14,.18,.45,bx+s*11,2.08,z,0x20242a,null,12);for(const q of[-6,-2,2,6]){box('iron',.3,1.3,.3,bx+q,2.05,z+s*2.4,0x4a545f);add('iron',new THREE.BoxGeometry(.12,.12,5),T(bx+q,2.7,z,0,s*.22),0x3b444f)}
       for(let q=0;q<3;q++){const g=new THREE.SphereGeometry(.2,12,9);g.scale(1,2.1,1);add('cloth',g,T(bx-12.6+q*.9,1.15,z+s*(1.2+q*1.35)),0x8f7c5c);cyl('cloth',.02,.02,.6,bx-12.6+q*.9,1.5,z+s*(1.2+q*1.35),0x8f7c5c,null,6)}}}
   // the bridge head: stone abutment, broad steps up to the roadway, a lowered barrier
   box('ash',18.4,3.0,3.4,bx,1.5,-397.4,0xcfc6b6);box('ash',18.8,.22,3.7,bx,4.5,-397.4,0xded6c6);for(let i=0;i<8;i++)box('ash',10.8,.35*(i+1),.62,bx,1.8,-391.4-i*.62,i%2?0xc9c0b0:0xd3cabb);solid(bx,-394.2,10.8,5.6,3.2,1.8);
   for(let i=0;i<20;i++)add('plain',new THREE.CylinderGeometry(.055,.055,.51,12),T(bx-4.85+i*.51,2.85,-390.4,0,0,Math.PI/2),i%2?0xd8cdb6:0x8e2a22);for(const e of[-1,1]){box('iron',.16,1.25,.16,bx+e*5.05,1.8,-390.4,0x22252b);ball('iron',.11,bx+e*5.05,3.1,-390.4,0xb89048)}cyl('iron',.18,.18,.36,bx+5.4,2.67,-390.4,0x33363c,null,14);solid(bx,-390.4,10.4,.4,1.2,1.8);
   for(const s of[-1,1])for(let q=0;q<56;q++){const z=-399-q*2;box('iron',.1,1.15,.12,bx+s*9.03,3.36,z,0x474f59);if(q%2)continue;add('iron',new THREE.BoxGeometry(.07,2.15,.07),T(bx+s*8.6,2.75,z-1,0,.95),0x3b444f);add('iron',new THREE.BoxGeometry(.07,2.15,.07),T(bx+s*8.6,2.75,z-3,0,-.95),0x3b444f)}   // girder ribs and bracing
   for(let i=0;i<=26;i++)for(const s of[-1,1]){const z=-400-i*15;box('iron',.14,3.6,.14,bx+s*8.4,4.5,z,0x262b33);lan(bx+s*8.4,8.1,z,2,0xffc873,z<-520);box('iron',.08,.08,15,bx+s*8.8,5.5,z-7.5,0x262b33);if(z>-520){box('iron',.1,.1,15,bx+s*8.8,4.55,z-7.5,0x262b33);for(let q=0;q<10;q++)for(const e of[-1,1])add('iron',new THREE.BoxGeometry(.04,1.36,.04),T(bx+s*8.8,5.02,z-.75-q*1.5,0,e*.79),0x39404a);for(let q=0;q<5;q++)box('iron',.09,1.1,.09,bx+s*8.8,4.5,z-q*3,0x262b33)}}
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
  {const[c,g]=cv(256);for(let i=0;i<5;i++){g.strokeStyle='#5a4640';g.lineWidth=5-i*.6;g.beginPath();g.moveTo(128,250);g.quadraticCurveTo(128+R(-40,40),150,40+i*44,30+R(0,50));g.stroke();for(let j=0;j<75;j++){const t=.1+.9*rnd(),px=(1-t)*128+t*(40+i*44)+R(-20,20),py=(1-t)*240+t*(40)+R(-20,20);g.fillStyle=pick(['#b85f8e','#cf85a9','#e0a6c0','#a04f7c','#edc6d6']);g.beginPath();g.ellipse(px,py,R(4,8),R(3,6),R(0,3),0,7);g.fill()}}
   M.bloom=wind(patch(new THREE.MeshStandardMaterial({map:tex(c,1,0),alphaTest:.45,side:2,vertexColors:true,roughness:.85,emissive:0x3a0f24,emissiveIntensity:.35})),'leaf')}
  {const[c,g]=cv(768,384),D=[['#7a1f1c','#1f2f4a','#d9b98a','#c98a32'],['#22354f','#8c2a22','#e2cfa6','#5f7a4a'],['#5a2030','#d7a24a','#25303c','#e6d6b4']];D.forEach((q,k)=>{const x0=k*256;g.fillStyle=q[0];g.fillRect(x0,0,256,384);g.fillStyle=q[2];g.fillRect(x0+10,10,236,364);g.fillStyle=q[1];g.fillRect(x0+16,16,224,352);for(let i=0;i<14;i++)for(const y of[29,355]){g.fillStyle=i%2?q[2]:q[3];g.beginPath();g.moveTo(x0+24+i*16,y);g.lineTo(x0+32+i*16,y-9);g.lineTo(x0+40+i*16,y);g.lineTo(x0+32+i*16,y+9);g.fill()}for(let i=0;i<20;i++)for(const x of[29,227]){g.fillStyle=i%2?q[2]:q[0];g.beginPath();g.moveTo(x0+x-8,48+i*15);g.lineTo(x0+x,41+i*15);g.lineTo(x0+x+8,48+i*15);g.lineTo(x0+x,55+i*15);g.fill()}
    g.fillStyle=q[0];g.fillRect(x0+42,42,172,300);for(let m=0;m<3;m++)for(let r=5;r>0;r--){g.fillStyle=q[[2,1,3,0,2][r-1]];const y=92+m*100,w=r*15,h=r*9.4;g.beginPath();for(let s=0;s<=r;s++){g.lineTo(x0+128-w+s*w/r,y-s*h/r);g.lineTo(x0+128-w+(s+1)*w/r*(s<r?1:0)+(s<r?0:w),y-s*h/r)}for(let s=r;s>=0;s--)g.lineTo(x0+128+w-s*w/r,y-s*h/r);for(let s=0;s<=r;s++)g.lineTo(x0+128+w-s*w/r,y+s*h/r);for(let s=r;s>=0;s--)g.lineTo(x0+128-w+s*w/r,y+s*h/r);g.fill()}
    for(let i=0;i<3600;i++){g.fillStyle=rnd()<.5?'rgba(0,0,0,.09)':'rgba(255,240,210,.07)';g.fillRect(x0+rnd()*254,rnd()*384,R(2,7),1.2)}for(let i=0;i<40;i++){g.fillStyle=q[2];g.fillRect(x0+4+i*6.4,0,2.4,8);g.fillRect(x0+4+i*6.4,376,2.4,8)}});
   M.kilim=patch(new THREE.MeshStandardMaterial({map:tex(c,1,0),side:2,vertexColors:true,roughness:.95,bumpMap:tex(c,0,0),bumpScale:1.2}),.5)}
  M.trim=pbr('trim',{b:1.3,grime:.85});M.paper=patch(new THREE.MeshStandardMaterial({vertexColors:true,side:2,roughness:.95}),.2);
  M.laund=wind(pbr('cloth',{b:1.35,side:2,grime:.4,emissive:0x3a1c0a,emissiveIntensity:.25}),'laund');M.sackc=pbr('cloth',{b:.95,grime:.95,nrm:2.4});M.cloth=wind(pbr('cloth',{b:1.35,side:2,grime:.5,emissive:0x3a1c0a,emissiveIntensity:.35}),'lane');
  const KM={wall:pbr('wall',{s:.6,b:1.5,grime:.9}),tower:pbr('stone',{s:.7,c:0xe8e0d2,b:1.45,grime:.9}),boards:pbr('boards',{s:.9,c:0xd6e0e6,b:3.1,grime:.8,nrm:1.4}),trim:ashlar(pbr('trim',{b:1.4,grime:.85})),block:ashlar(pbr('stone',{s:.5,c:0xe9e0d0,b:1.5,grime:.9}),.52,1.1),roof:pbr('roof',{s:.8,b:1.1,grime:.7}),timber:pbr('timber',{c:0xc6c2ba,b:1.35,grime:.5}),door:pbr('timber',{s:1.3,c:0xb08a68,b:1,grime:.6}),
    lit:room(ptex('tex/rooms.jpg',1,0),2,2),shop:room(ptex('tex/shops.jpg',1,0),3,2,{shop:1}),shutter:pbr('timber',{s:1.6,b:2.2,grime:.8}),dark:patch(new THREE.MeshStandardMaterial({color:0x141a22,roughness:.08,metalness:.0,envMapIntensity:1.7})),iron:patch(new THREE.MeshStandardMaterial({color:0x25272e,vertexColors:true,roughness:.5,metalness:.4})),
    leaf:M.leafc,cloth:wind(pbr('cloth',{c:0xc4563c,b:1.25,side:2,grime:.5}),'awn'),fabric:M.cloth,brass:M.iron};
  if(props){props.updateMatrixWorld(true);lampP.forEach(([x,y,z])=>prop('street_lamp_01',x,y,z,0,1));for(const n in pput)props.getObjectByName(n)?.traverse(q=>{if(!q.isMesh)return;if(!q.material.userData.p){patch(q.material,.3);q.material.userData.p=1;q.material.metalness=Math.min(q.material.metalness,1)}const by={};pput[n].forEach(m=>{const z=m.elements[14];(by[m.zone||(z>-125?0:z>-229?1:2)]||=[]).push(m)});for(const k in by){const im=new THREE.InstancedMesh(q.geometry,q.material,by[k].length);by[k].forEach((m,i)=>im.setMatrixAt(i,m));im.castShadow=im.receiveShadow=true;im.computeBoundingSphere();(/[A-Za-w]/.test(k)?grp(k):scene).add(im)}})}
  M.pics=patch(new THREE.MeshStandardMaterial({map:ptex('tex/pics.jpg',1,0),vertexColors:true,roughness:.35}),.1);
  M.room=pbr('wall',{s:.5,b:2.6,grime:.12});
  const SHUT=[0x5f8a78,0x4f6f8c,0x7d8f5e,0x9a6a4c,0x6b7f86,0xa8a088];
  const leafD=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:leafM.map,alphaTest:.35});
  // each pane of a building's glass, on each building that stands: one or more displays side by side, 1.6 m wide and 2 m high at full size
  const windows=(q,L,zn)=>{const A=q.geometry.attributes.position,I=q.geometry.index,par=Array.from({length:A.count},(_,i)=>i),fd=i=>{while(par[i]!==i)i=par[i];return i};for(let i=0;i<I.count;i+=3)for(const j of[1,2])par[fd(I.getX(i+j))]=fd(I.getX(i));
    const G={};for(let i=0;i<I.count;i++){const v=I.getX(i),b=G[fd(v)]||=new THREE.Box3;b.expandByPoint(new THREE.Vector3(A.getX(v),A.getY(v),A.getZ(v)))}q.updateMatrixWorld();
    L.forEach(l=>{let gi=0;const E0=l[0].elements,h0=Math.abs(Math.round(E0[12]*7+E0[14]*3));for(const g in G){gi++;const b=G[g],w=b.max.x-b.min.x,h=b.max.y-b.min.y,s=h/2,n=Math.max(1,Math.round(w/1.6/s));for(let i=0;i<n;i++){const X=b.min.x+w*(i+.5)/n,m=l[0].clone().multiply(q.matrixWorld),sx=w/n,t=((l[2]<0?h0+gi*5:l[2])+(n>1?(i-(n>>1))*(h0%2?1:5):0)+12)%6   /* a shop with a sign shows its own wares; the others vary */,ds=Math.min(1,.62/(.7*s));
      const o={t,z:/[A-Za-w]/.test(zn)?zn:'',m:m.clone().multiply(new THREE.Matrix4().makeTranslation(X,b.min.y,b.max.z)).multiply(new THREE.Matrix4().makeScale(sx/1.6,s,s*ds)),q:m.clone().multiply(new THREE.Matrix4().makeTranslation(X,b.min.y+h/2,b.max.z)).multiply(new THREE.Matrix4().makeScale(sx,h,1))};o.p=new THREE.Vector3().setFromMatrixPosition(o.q);vit.push(o)}}})};
  for(const k in put){const[n,zn]=k.split('|'),root=kit.getObjectByName(n)||kit2?.getObjectByName(n)||kit3?.getObjectByName(n)||kit4?.getObjectByName(n)||kit5?.getObjectByName(n),L=put[k];if(!root)continue;root.traverse(q=>{if(!q.isMesh)return;const mn=q.material.name;if(mn==='shop'&&kit6){windows(q,L,zn);return}const im=new THREE.InstancedMesh(q.geometry,mn==='wall'&&n==='tower'?KM.tower:mn==='wall'&&n==='church'?KM.block:KM[mn]||M[mn],L.length);
    L.forEach(([m,c],i)=>{im.setMatrixAt(i,m);mn==='shop'?col.setRGB(Math.max(0,L[i][2])/10,0,0):col.set(mn==='wall'||mn==='boards'?c:mn==='shutter'?SHUT[(i*7+k.length)%6]:0xffffff);im.setColorAt(i,col)});im.castShadow=!/lit|shop|dark|iron/.test(mn);if(mn==='leaf')im.customDepthMaterial=leafD;im.receiveShadow=true;im.computeBoundingSphere();(/[A-Za-w]/.test(zn)?grp(zn):scene).add(im)})}

  for(const k in bat){const[m,gz]=k.split('|'),me=new THREE.Mesh(mergeGeometries(bat[k]),M[m]);me.name=k;me.castShadow=!/^(glow|cob|paper|rail)$/.test(m);if(m==='leafc')me.customDepthMaterial=leafD;if(m==='bloom')me.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:M.bloom.map,alphaTest:.45});me.receiveShadow=true;if(gz[0]==='@')grp(gz[1]).add(me);else if(gz[0]==='!'){const[,i,x,z]=gz.split('!').map(Number);let q=moor[i];if(!q){q=moor[i]=new THREE.Group();q.position.set(x,0,z);scene.add(q)}me.position.set(-x,0,-z);q.add(me)}else if(gz[0]==='~'){if(gz==='~tram')tram.add(me);else{let w=tramWheels.find(w=>w.name===gz);if(!w){w=new THREE.Group();w.name=gz;w.position.set(0,.4,+gz.slice(6));tram.add(w);tramWheels.push(w)}w.add(me)}}else scene.add(me);bat[k]=0}
  signs.forEach(s=>scene.add(s));
  // the five blue doors: panelled leaves on real hinges, a lit hallway behind
  {const blue=pbr('plank',{b:1.25,grime:.5,c:0x3f82c9}),pale=pbr('plank',{b:1.15,grime:.5,c:0x5b97d4}),hall=(()=>{const[c,g]=cv(512,864),q=g.createLinearGradient(0,0,512,0);q.addColorStop(0,'#4a3424');q.addColorStop(.45,'#8f6e48');q.addColorStop(1,'#46301f');g.fillStyle=q;g.fillRect(0,0,512,864);
     for(let x=0;x<512;x+=32){g.fillStyle='rgba(60,34,24,.2)';g.fillRect(x,0,14,560);g.fillStyle='rgba(255,226,180,.07)';for(let y=(x/32%2)*24;y<560;y+=48){g.beginPath();g.ellipse(x+23,y+20,4,9,0,0,7);g.fill()}}   // papered wall, dado, tiled floor
     g.fillStyle='#4a2917';g.fillRect(0,560,512,172);g.fillStyle='#6d4024';for(let x=8;x<512;x+=84)g.fillRect(x,580,68,130);g.fillStyle='#8d5a34';g.fillRect(0,552,512,12);g.fillRect(0,722,512,12);
     for(let i=0;i<7;i++)for(let j=-9;j<9;j++){const y0=734+i*i*2.9,y1=734+(i+1)*(i+1)*2.9,k0=1+i*.32,k1=1+(i+1)*.32;g.fillStyle=(i+j&1)?'#a98d68':'#5a3a2a';g.beginPath();g.moveTo(256+j*46*k0,y0);g.lineTo(256+(j+1)*46*k0,y0);g.lineTo(256+(j+1)*46*k1,y1);g.lineTo(256+j*46*k1,y1);g.fill()}
     for(let i=0;i<9;i++){g.fillStyle=i%2?'#6b4127':'#7b4d2e';g.fillRect(330+i*21,700-i*54,190,56);g.fillStyle='#b07c4a';g.fillRect(326+i*21,698-i*54,200,7);g.fillStyle='#3a2012';g.fillRect(338+i*21,612-i*54,6,88)}g.strokeStyle='#3a2012';g.lineWidth=13;g.beginPath();g.moveTo(330,616);g.lineTo(520,128);g.stroke();   // stair and handrail
     g.fillStyle='#3a2012';g.fillRect(24,300,150,12);for(const[x,w,h,k,k2]of[[30,46,206,'#23212a','#34323e'],[82,42,176,'#3f2d24','#54402f'],[130,40,216,'#2b3236','#3d464a']]){const m=x+w/2;g.fillStyle='#8a6a3a';g.fillRect(m-2,304,4,10);g.fillStyle=k;
       g.beginPath();g.moveTo(m-5,312);g.lineTo(m+5,312);g.quadraticCurveTo(x+w-6,318,x+w-3,336);g.lineTo(x+w+3,312+h*.66);g.lineTo(x+w-5,312+h*.67);g.lineTo(x+w-3,312+h);g.quadraticCurveTo(m,320+h,x+2,312+h);g.lineTo(x+4,312+h*.67);g.lineTo(x-4,312+h*.66);g.lineTo(x+3,336);g.quadraticCurveTo(x+6,318,m-5,312);g.fill();   // shoulders, hanging sleeves, hem
       g.strokeStyle=k2;g.lineWidth=2;for(const q of[-.3,-.08,.16,.34]){g.beginPath();g.moveTo(m+q*w*.6,340);g.quadraticCurveTo(m+q*w*.9,312+h*.5,m+q*w*1.0,308+h);g.stroke()}g.fillStyle=k2;g.beginPath();g.moveTo(m-7,313);g.lineTo(m,336);g.lineTo(m+7,313);g.fill()}   // coats on their pegs
     for(const[x,y,w,h]of[[206,250,76,96],[52,140,84,64]]){g.fillStyle='#c79a4e';g.fillRect(x,y,w,h);g.fillStyle='#2f221b';g.fillRect(x+7,y+7,w-14,h-14);g.fillStyle='#b9987a';g.beginPath();g.ellipse(x+w/2,y+h*.44,w*.15,h*.17,0,0,7);g.fill();g.beginPath();g.ellipse(x+w/2,y+h*.86,w*.27,h*.25,0,Math.PI,0);g.fill()}
     const l=g.createRadialGradient(244,120,6,244,120,330);l.addColorStop(0,'rgba(255,236,180,.95)');l.addColorStop(.16,'rgba(255,205,120,.5)');l.addColorStop(1,'rgba(255,170,80,0)');g.fillStyle=l;g.fillRect(0,0,512,864);g.fillStyle='#fff4d2';g.beginPath();g.ellipse(244,118,17,24,0,0,7);g.fill();g.fillStyle='#8a6428';g.fillRect(236,142,16,16);g.fillRect(241,0,5,92);
     const v=g.createRadialGradient(256,400,170,256,430,560);v.addColorStop(0,'rgba(20,8,4,0)');v.addColorStop(1,'rgba(20,8,4,.72)');g.fillStyle=v;g.fillRect(0,0,512,864);
     const[c2,g2]=cv(230,388);g2.imageSmoothingQuality='high';g2.drawImage(c,0,0,230,388);return new THREE.MeshBasicMaterial({map:tex(c2,1,0),color:0xf2e6d6})}   // a little soft: the lens is on the face, not the wall
)();
   const mk=(m,w,h,d,x,y,z,o)=>{const g=new THREE.BoxGeometry(w,h,d),n=g.attributes.position.count;g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*3).fill(1),3));const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;o.add(q);return q};
   doorSpots.forEach((P,i)=>{const G=new THREE.Group();G.applyMatrix4(P);scene.add(G);const gl=new THREE.Mesh(new THREE.PlaneGeometry(1.44,2.44),patch(hall));gl.position.set(0,1.23,.365);gl.visible=false;G.add(gl);const L=new THREE.Group();L.position.set(-.73,0,.42);G.add(L);mk(blue,1.46,2.46,.06,.73,1.23,0,L);
     for(const[x,y,w,h]of[[.4,.52,.5,.72],[1.06,.52,.5,.72],[.4,1.62,.5,1.2],[1.06,1.62,.5,1.2]]){mk(pale,w,h,.03,x,y,.035,L);mk(blue,w-.12,h-.12,.025,x,y,.052,L)}const br=M.iron.clone();patch(br);br.color.set(0xd9ae58);const kn=new THREE.Mesh(new THREE.SphereGeometry(.035,14,10),br);kn.geometry.setAttribute('color',new THREE.BufferAttribute(new Float32Array(kn.geometry.attributes.position.count*3).fill(1),3));kn.position.set(1.36,1.05,.07);L.add(kn);const rg=new THREE.Mesh(new THREE.TorusGeometry(.06,.011,8,20),br);rg.geometry.setAttribute('color',new THREE.BufferAttribute(new Float32Array(rg.geometry.attributes.position.count*3).fill(1),3));rg.position.set(.73,1.55,.075);L.add(rg);
     {const[c,g]=cv(192,128);g.fillStyle='#1d3f78';g.fillRect(0,0,192,128);g.strokeStyle='#f1ecdc';g.lineWidth=6;g.strokeRect(8,8,176,112);g.fillStyle='#f6f1e2';g.textAlign='center';g.textBaseline='middle';g.font='84px Federo,serif';g.fillText(['12','31','58','104','119','7','22','45','90'][i],96,70,160);const q=new THREE.Mesh(new THREE.PlaneGeometry(.2,.133),patch(new THREE.MeshStandardMaterial({map:tex(c,1,0),roughness:.3})));q.position.set(.95,1.78,.524);G.add(q)}   // enamel house number
     for(const[w,h,y]of[[.26,.06,.98]]){const q=mk(br,w,h,.02,.73,y,.06,L);q.castShadow=false}   // letter slot
     Object.assign(doors[i],{leaf:L,glow:gl})})}
  {const by=[];posters.forEach(([m,i],q)=>{const g=new THREE.PlaneGeometry(.74,.74),u=g.attributes.uv;for(let j=0;j<4;j++)u.setXY(j,(i%3+.02+u.getX(j)*.96)/3,(1-Math.floor(i/3)+.02+u.getY(j)*.96)/2);g.applyMatrix4(m.clone().multiply(new THREE.Matrix4().makeRotationZ((q*37%9-4)*.008)));by.push(g)});
   const pm=new THREE.Mesh(mergeGeometries(by),patch(new THREE.MeshStandardMaterial({map:ptex('tex/posters.jpg',1,0),roughness:.95,polygonOffset:true,polygonOffsetFactor:-2}),.5));pm.receiveShadow=true;scene.add(pm)}

  // flags
  {const[c,g]=cv(256,160);g.fillStyle='#a81e1e';g.fillRect(0,0,256,160);g.fillStyle='#efe6d6';g.beginPath();g.arc(104,80,42,0,7);g.fill();g.fillStyle='#a81e1e';g.beginPath();g.arc(117,80,34,0,7);g.fill();g.fillStyle='#efe6d6';g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI,r=i%2?8:20;g.lineTo(160+Math.cos(a)*r,80+Math.sin(a)*r)}g.fill();
   const mt=patch(new THREE.MeshStandardMaterial({map:tex(c,1,0),side:2}));flags.forEach((f,i)=>{const g2=new THREE.PlaneGeometry(f[3],f[3]*.62,12,1);g2.translate(f[3]/2,0,0);const m=new THREE.Mesh(g2,mt);m.position.set(f[0],f[1],f[2]);scene.add(m);flags[i]=m})}

  // ---------- sky and water share one sky function
  const SKY=HAZE+SKYGL+`float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}`;
  const U={t:{value:0},k:HU.uK,...HU,s0:{value:ptex('tex/sky0.jpg',1)},s1:{value:ptex('tex/sky1.jpg',1)},moon:{value:new THREE.Vector3(-.22,.4,-.89).normalize()},sun:{value:new THREE.Vector3(.56,.46,-.80).normalize()}};for(const q of[U.s0,U.s1]){q.value.generateMipmaps=false;q.value.minFilter=THREE.LinearFilter}
  const sky=new THREE.Mesh(new THREE.SphereGeometry(2300,40,24),new THREE.ShaderMaterial({side:1,depthWrite:false,fog:false,uniforms:U,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:SKY+`varying vec3 v;void main(){vec3 d=normalize(v);vec3 c=sky(d);vec2 g=d.xz/(d.y+.55)*230.;vec2 i=floor(g);float m0=hh(i+7.);float s=step(.984,hh(i))*(1.-smoothstep(.0,.14+.3*m0*m0,length(fract(g)-.5)))*(.25+1.5*m0*m0*m0);c+=s*smoothstep(.12,.5,d.y)*.8*k*k*(.6+.4*sin(t*2.+hh(i)*90.));gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`}));sky.frustumCulled=false;scene.add(sky);
  {const[c,g]=cv(256);g.fillStyle='#fff6dd';g.beginPath();g.arc(128,128,96,0,7);g.fill();g.globalCompositeOperation='source-atop';for(const[x,y,r]of[[100,95,26],[150,110,20],[120,155,30],[165,160,14],[85,140,14]]){g.fillStyle='rgba(150,150,165,.45)';g.beginPath();g.arc(x,y,r,0,7);g.fill()}
   g.globalCompositeOperation='destination-out';for(let y=26;y<230;y++){const h=Math.sqrt(Math.max(0,1-((y-128)/98)**2));g.fillRect(0,y,128-h*52,1)} // waxing gibbous, about ten days old
   const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex(c,1,0),fog:false,color:0xffffff}));s.material.color.multiplyScalar(1.7);s.scale.setScalar(105);s.position.copy(U.moon.value).multiplyScalar(2000);sky.add(s);sky.moon=s}
  const water=new THREE.Mesh(new THREE.PlaneGeometry(2600,410),new THREE.ShaderMaterial({uniforms:U,vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
   fragmentShader:SKY+`varying vec3 w;
   vec2 nd(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.),du=30.*f*f*(f*(f-2.)+1.);float a=hh(i),b=hh(i+vec2(1,0)),c=hh(i+vec2(0,1)),d=hh(i+vec2(1,1));return du*(vec2(b-a,c-a)+(a-b-c+d)*u.yx);}   // slope of the noise
   void main(){vec3 e=w-cameraPosition;float L=length(e);vec3 d=e/L;vec2 p=w.xz;float a=1./(1.+L*.004);
   // five sizes of wave, each drifting its own way; the small ones melt away with distance
   mat2 M2=mat2(.8,.6,-.6,.8);vec2 q=p*.2,n=nd(q+vec2(t*.10,t*.16))*.055;q=M2*p*.52;n+=nd(q+vec2(-t*.28,t*.2))*M2*.062;q=M2*M2*p*1.3;n+=nd(q+vec2(t*.5,t*.36))*M2*M2*.058/(1.+L*.012);q=M2*p*3.1+4.;n+=nd(q-vec2(t*.9,t*.5))*M2*.085/(1.+L*.05);q=p*7.3;n+=nd(q+vec2(t*1.1,-t*1.5))*.075/(1.+L*.12);n*=1.25*a;float fr=.04+.96*pow(1.-clamp(-d.y+dot(n,d.xz)*.7,0.,1.),4.);
   vec3 r=reflect(d,normalize(vec3(n.x,1.,n.y)));r.y=abs(r.y);vec3 c=mix(mix(vec3(.10,.12,.13),vec3(.010,.022,.045),k),sky(r),mix(.22,.86,fr))*mix(.72,.86,k)+vec3(.003,.008,.014);
   {float sh0=ns(p*vec2(1.4,2.4)+vec2(t*.25,-t*.5)),e0=smoothstep(-399.4+sh0*1.6,-396.1,w.z);c+=vec3(.16,.18,.22)*e0*smoothstep(.35,.75,sh0+ns(p*5.+t)*.3);}   // lapping along the quay wall

   c+=vec3(1.,.95,.8)*pow(max(dot(r,moon),0.),420.)*mix(.5,1.1,smoothstep(12.,80.,L));
   float sh=smoothstep(560.,785.,-w.z);float st=step(.62,hh(vec2(floor(w.x/9.),3.)));c+=vec3(1.,.55,.2)*sh*st*.32*ns(vec2(w.x*.2,w.z*.35+t));
   c+=vec3(1.,.6,.28)*pow(max(dot(r,uSun),0.),70.)*1.6*(1.-k);c=haze(c,w,cameraPosition);gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`}));water.rotation.x=-Math.PI/2;water.position.set(0,0,-600);scene.add(water);
    const lit=[KM.lit,KM.shop,M.far,M.stone,M.wood,M.brick],glow=M.glow;
  // chimneys that smoke: a few near the street, the ferry and two steamers
  const ch=chim.filter(p=>p.z>-420).filter((_,i)=>i%2===0).slice(0,34).map((p,i)=>[p.x,p.y,p.z,.8+(i*7%5)*.12,(i*3%4)/5]);chim.filter(p=>p.z<-780&&p.z>-880).filter((_,i)=>i%60===0).forEach(p=>ch.push([p.x,p.y,p.z,3.2,.5]));{const f=new THREE.Vector3(0,12.6,-1.6).applyMatrix4(T(-34,.1,-416,1.45));ch.push([f.x,f.y,f.z,2.6,1])}
  for(const k in quarters)scene.add(quarters[k]);
  // no two neighbours alike: three kinds of family house, two of wood; r: a flat roof lies over the house
  ways.forEach((w,i)=>{if(w.k==='home')w.k=['home2','home','home3'][i%3];else if(w.k==='sofa')w.k=['sofa2','sofa'][i%2];const x=w.x-w.nx*4,z=w.z-w.nz*4;w.r=ROOFS.some(q=>x>q.x0&&x<q.x1&&z>q.z0&&z<q.z1)?1:0});
  const vm=new THREE.MeshBasicMaterial({vertexColors:true}),vMesh=[];let vp=new THREE.Vector3(1e9,0,0),vk='';
  if(kit6&&vit.length){for(let i=0;i<6;i++){const im=new THREE.InstancedMesh(kit6.getObjectByName('vt'+i).geometry,vm,40);im.name='vitrin';im.frustumCulled=false;im.count=0;scene.add(im);vMesh.push(im)}
    const g=new THREE.PlaneGeometry(1,1),u=g.attributes.uv;for(let i=0;i<4;i++)u.setY(i,1-u.getY(i));g.setAttribute('color',new THREE.Float32BufferAttribute(new Array(12).fill(1),3));const im=new THREE.InstancedMesh(g,KM.shop,vit.length);im.setColorAt(0,new THREE.Color);im.name='vitrin';im.frustumCulled=false;im.count=0;scene.add(im);vMesh.push(im)}
  const vitStep=(p,R=32)=>{if(!vMesh.length)return;let k='';for(const z in quarters)if(quarters[z].visible)k+=z;if(k===vk&&vp.distanceToSquared(p)<6)return;vk=k;vp.copy(p);const n=[0,0,0,0,0,0,0],c=new THREE.Color;for(const e of vit){if(e.z&&!quarters[e.z]?.visible)continue;const d=Math.hypot(e.p.x-p.x,e.p.z-p.z);if(d>190)continue;const t=d<R&&n[e.t]<40?e.t:6;vMesh[t].setMatrixAt(n[t],t<6?e.m:e.q);if(t===6)vMesh[6].setColorAt(n[6],c.setRGB(e.t/10,0,0));n[t]++}
    vMesh.forEach((m,i)=>{m.count=n[i];m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true})};
  return{vit,vitStep,ways,M,quarters,U,sky,flags,lit,glow,KM,tram,tramWheels,chim:ch,bloom,seats,fires,spouts,flames,crane,hang,moor:Object.values(moor),horses,hullG,hullM:M.hull};
}
