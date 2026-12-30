// Photographic surfaces, one shared haze, and the evening sky.
import * as THREE from 'three';
const LOW=new THREE.Vector3(.5,.13,-.86).normalize();
export const G={uT:{value:0},uK:{value:0},uSun:{value:LOW},uCool:{value:new THREE.Color()},uWarm:{value:new THREE.Color()},uDen:{value:.004}};
export const HAZE=`uniform vec3 uSun,uCool,uWarm;uniform float uK,uDen;
vec3 haze(vec3 c,vec3 w,vec3 eye){vec3 d=w-eye;float L=length(d);d/=L;float s=pow(max(dot(d,uSun),0.),5.);float h=exp(-max(min(w.y,eye.y)-4.,0.)*.012);
 float f=1.-exp(-pow(L*uDen,1.15)*(.7+.9*s*(1.-uK*.6))*h);return mix(c,mix(uCool,uWarm,s),clamp(f,0.,.94));}`;
const NOISE=`float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;
// every solid material gets world space weathering and the haze
export function patch(m,grime=0){m.onBeforeCompile=s=>{Object.assign(s.uniforms,G);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>','#include <project_vertex>\nvec4 wpp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwpp=instanceMatrix*wpp;\n#endif\nvWP=(modelMatrix*wpp).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;\n'+HAZE+NOISE).replace('#include <map_fragment>',`#include <map_fragment>
  ${grime?`{vec2 q=vec2(vWP.x+vWP.z,vWP.y);float a=n2(q*.31)*.6+n2(q*1.3)*.4,b=n2(vec2(q.x*2.2,q.y*.16));diffuseColor.rgb*=mix(1.,.62+.62*a,${grime.toFixed(2)});diffuseColor.rgb*=1.-${(grime*.42).toFixed(2)}*smoothstep(.52,.9,b);}`:''}`)
  .replace('#include <fog_fragment>','gl_FragColor.rgb=haze(gl_FragColor.rgb,vWP,cameraPosition);')};m.customProgramCacheKey=()=>'h'+grime;m.fog=false;return m}
// glass with a photographed room or shop display behind it; the picture shifts with the eye, so it reads as depth
export function room(map,cols,rows,{shop=0,power=1}={}){const m=new THREE.MeshStandardMaterial({color:0x0c0a09,roughness:.12,envMapIntensity:1.1,emissive:0xffffff,emissiveIntensity:power,vertexColors:true});patch(m);m.defines={STANDARD:'',USE_UV:''};const o=m.onBeforeCompile;
  m.onBeforeCompile=s=>{o(s);s.uniforms.uRoom={value:map};s.uniforms.uTm=G.uT;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uRoom;uniform float uTm;').replace('#include <color_fragment>','').replace('#include <emissivemap_fragment>',`
   {vec3 gn=normalize(cross(dFdx(vWP),dFdy(vWP)));vec3 e=normalize(vWP-cameraPosition);if(dot(gn,e)>0.)gn=-gn;vec3 rt=normalize(cross(vec3(0.,1.,0.),gn));vec3 q=e/max(-dot(e,gn),.3);
    float id=floor(vUv.x/2.);vec2 f=clamp(vec2(vUv.x-id*2.,1.-vUv.y),0.,1.);${shop?'id=floor(vColor.r*10.+.5);':'id=mod(id+floor(h2(floor(vWP.xz*.21))*4.),4.);'}
    vec2 p=.5+(f-.5)*${shop?'.84':'.62'}+vec2(dot(q,rt),q.y)*${shop?'.05':'.12'};p=clamp(p,.01,.99);vec2 c=vec2(mod(id,${cols}.),${rows-1}.-floor(id/${cols}.));
    vec3 r=textureGrad(uRoom,(c+p)/vec2(${cols}.,${rows}.),dFdx(f)/${cols}.,dFdy(f)/${rows}.).rgb;${shop?'':`
    // somebody at home: a soft figure that crosses the room behind the glass, stops, and goes away again
    {float far=length(vWP-cameraPosition);if(far<70.){vec3 dX=dFdx(vWP),dY=dFdy(vWP);vec2 fX=dFdx(f),fY=dFdy(f);float W=abs(fX.x)>abs(fY.x)?dot(rt,dX)/fX.x:dot(rt,dY)/fY.x,H=abs(fX.y)>abs(fY.y)?dX.y/fX.y:dY.y/fY.y;W=clamp(abs(W),.5,2.);H=clamp(abs(H),.8,3.);
     vec3 ce=vWP-rt*sign(dot(rt,dX)*fX.x+dot(rt,dY)*fY.x)*(f.x-.5)*W-vec3(0.,(f.y-.5)*H,0.);float s0=h2(floor(ce.xz*1.7+.31)+floor(ce.y*1.1)*7.3);
     if(s0<.36){float t=uTm*(.10+s0*.25)+s0*97.,w=sin(t)+.35*sin(t*2.3+1.),mv=abs(cos(t)+.8*cos(t*2.3+1.)),X=(f.x-.5-w*.62)*W+dot(q,rt)*.35,Y=f.y*H-.02*abs(sin(uTm*2.7+s0*40.))*smoothstep(.3,.9,mv),k=.88+s0*.7,b=.05;Y=Y/k-H*.04;
      float hd=length(vec2(X,(Y-.715)*.80))-.108,nk=max(abs(X)-.055,abs(Y-.58)-.08),sh=length(vec2(X*.62,max(Y-.36,0.)))-.155,bd=max(abs(X)-.215-.05*(.4-Y),Y-.4),g=min(min(hd,nk),min(sh,bd));float fo=f.x*W*21.+sin(f.y*5.+s0*50.)*.5,cu=.72+.28*sin(fo)*sin(fo*.37+2.);vec3 cloth=mix(vec3(1.05,.66,.30),vec3(1.1,.80,.50),h2(vec2(s0*91.,3.)))*cu*(.62+.5*exp(-length(vec2((f.x-.5)*W,(f.y-.62)*H))*1.3));
      r=mix(cloth*.62,r,smoothstep(48.,70.,far))*mix(1.,.20,smoothstep(b,-.02,g)*(1.-smoothstep(45.,70.,far)));}}}`}float d=min(min(f.x,1.-f.x),min(f.y,1.-f.y));totalEmissiveRadiance*=r*mix(.45,1.,smoothstep(0.,.12,d))${shop?'':'*(.7+.6*h2(floor(vWP.xz*.33+vWP.y*.29)))*vec3(1.15,.95,.72)'};}`)};
  m.customProgramCacheKey=()=>'room'+shop;return m}
// a light sea wind: leaves tremble, washing swings from the line
export function wind(m,kind){const o=m.onBeforeCompile;m.onBeforeCompile=s=>{o(s);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;').replace('#include <begin_vertex>',`#include <begin_vertex>
   {vec3 q=position;float g=.6+.4*sin(uT*.43+q.z*.06);${kind==='awn'?'float f=q.x*2.1+q.z*2.1;\n#ifdef USE_INSTANCING\n f+=instanceMatrix[3].z*.8;\n#endif\n transformed.y+=(sin(uT*2.3+f)*.6+sin(uT*5.1+f*2.3)*.4)*.022*g;':kind==='lane'?'transformed.y+=(sin(uT*1.25+q.z*1.6+q.x*.35)*.075+sin(uT*3.1+q.x*1.9+q.z*2.)*.022)*g;transformed.z+=sin(uT*.9+q.x*.5)*.05*g;':kind==='leaf'?'transformed+=vec3(sin(uT*2.7+q.x*3.+q.y*2.),sin(uT*3.1+q.z*2.7)*.5,cos(uT*2.3+q.y*3.3+q.z*2.))*.028*g;':'float a=max(0.,-uv.y);a*=a*.5+.5;transformed.z+=(sin(uT*1.9+q.x*.9)*.26+sin(uT*4.3+q.x*4.+uv.y*3.)*.05)*a*g;transformed.y+=abs(sin(uT*1.9+q.x*.9))*.05*a*g;'}}`)};const k=m.customProgramCacheKey();m.customProgramCacheKey=()=>k+kind;return m}
// dressed stone blocks: joints, and every block a little different
export function ashlar(m,H=.46,L=.92){const o=m.onBeforeCompile;m.onBeforeCompile=s=>{o(s);s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   vec3 aN=abs(normalize(cross(dFdx(vWP),dFdy(vWP))));float aJ=0.,aT=0.;if(aN.y<.4){vec2 q=vec2(aN.x>aN.z?vWP.z:vWP.x,vWP.y);float rw=floor(q.y/${H});vec2 c=vec2(q.x/${L}+mod(rw,2.)*.5,q.y/${H}),b=floor(c),f=fract(c);float px=length(fwidth(q));
    float wb=(n2(q*vec2(9.,11.))-.5)*.016+(n2(q*31.)-.5)*.006,e=min(min(f.x,1.-f.x)*${L},min(f.y,1.-f.y)*${H})+wb;float fd=1.-smoothstep(.006,.035,px);aJ=(1.-smoothstep(.002,.0075+px*.7,e))*mix(.35,1.,fd);
    float ed=(1.-smoothstep(.006,.03+px,e))*(1.-aJ)*fd;aT=ed*(f.y>.5?1.:-1.)*step(abs(min(f.y,1.-f.y)*${H}-e),.012);
    diffuseColor.rgb*=(.80+.36*h2(b))*mix(vec3(1.05,.99,.92),vec3(.96,1.,1.03),h2(b+7.))*(1.-.42*aJ)*(1.+.10*aT)*(.90+.2*n2(q*vec2(3.1,5.3)+h2(b)*9.));}`)
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+vec3(0.,.35,0.)*aJ+vec3(0.,.30,0.)*aT);')};m.customProgramCacheKey=()=>'ash'+H;return m}
// rain water left between the stones, mirroring the sky
export function wet(m){const o=m.onBeforeCompile;m.onBeforeCompile=s=>{o(s);s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   {vec3 q=reflectedLight.directSpecular;reflectedLight.directSpecular=q/(1.+1.1*max(0.,dot(q,vec3(.33))));}`);   /* the glitter of low sun and moon keeps the stones readable */
  s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   float pud=smoothstep(.60,.74,n2(vWP.xz*.27+3.)*.72+n2(vWP.xz*1.1)*.28);float damp=smoothstep(.38,.7,n2(vWP.xz*.27+3.)*.72+n2(vWP.xz*1.1)*.28);
   diffuseColor.rgb*=1.-.38*damp;roughnessFactor=mix(mix(roughnessFactor,.5,damp*.7),mix(.17,.46,uK),pud);`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   normal=normalize(mix(normal,normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz),pud*.93));`)};m.customProgramCacheKey=()=>'wet';return m}
const TL=new THREE.TextureLoader();let left=0,total=0,ping=()=>0;export const onTex=f=>ping=f;const wait=[];export const texReady=()=>Promise.all(wait);
export function tex(u,srgb,rep=1){total++;const t=new THREE.Texture();t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;
  const got=(i,r)=>{t.image=i;t.needsUpdate=true;left++;ping(left/total);r()};
  // unpacked beside the main thread, already turned the way the graphics card wants it
  wait.push(new Promise(r=>{const old=()=>TL.load(u,q=>got(q.image,r),undefined,()=>{left++;r()});if(!self.createImageBitmap)return old();fetch(u).then(q=>{if(!q.ok)throw 0;return q.blob()}).then(b=>createImageBitmap(b,{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'})).then(i=>got(i,r)).catch(old)}));return t}
const set={};
export function pbr(n,{s=1,c=0xffffff,b=1,grime=.8,rough=1,nrm=1,...o}={}){const T=set[n]||={d:tex(`tex/${n}_d.jpg`,1),n:tex(`tex/${n}_n.jpg`),a:tex(`tex/${n}_a.jpg`)};const r=x=>{if(s===1)return x;const y=x.clone();y.repeat.set(s,s);wait.push(texReady().then(()=>{y.image=x.image;y.needsUpdate=true}));return y};
  const a=r(T.a),m=new THREE.MeshStandardMaterial({map:r(T.d),normalMap:r(T.n),roughnessMap:a,vertexColors:true,roughness:rough,metalness:0,...o});m.normalScale.set(nrm,nrm);m.color.set(c).multiplyScalar(b);return patch(m,grime)}
export const SKYGL=`uniform sampler2D s0,s1;uniform float t,k;uniform vec3 moon;
vec3 eq(sampler2D s,vec3 d,float o){float a=atan(d.z,d.x)+o;vec2 u=vec2(a/6.2831853+.5,asin(clamp(d.y,-1.,1.))/3.14159265+.5);return textureLod(s,u,0.).rgb;}
vec3 sky(vec3 d){d.y=max(d.y,.004);vec3 a=eq(s0,d,1.882)*vec3(1.34,1.03,.72);a*=a*.35+.85;vec3 b=eq(s1,d,1.568)*vec3(.34,.40,.68);
 vec3 c=mix(a*1.25,b*.62,k);float m=max(dot(d,moon),0.);c+=vec3(.5,.55,.7)*(pow(m,900.)*.5+pow(m,30.)*.06)*k;
 float s=max(dot(d,uSun),0.);c+=vec3(1.,.55,.22)*(pow(s,7.)*.35+pow(s,60.)*1.2+pow(s,900.)*7.)*(1.-k)*(1.-k);
 return mix(c,mix(uCool,uWarm,pow(s,5.)),.85*exp(-d.y*15.));}`;
