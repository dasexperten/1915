// What Levon owns, finds on the fallen, buys, wears and takes against wounds: the same as godot/goods.gd. Money is silver coins.
import * as THREE from 'three';
import {GOODS as ALL,SHOP} from './moves.js';
const rand=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),$=i=>document.getElementById(i),lerp=(a,b,t)=>a+(b-a)*t;
export const POOR=()=>({own:['w_work'],use:{},med:{bandage:0,tonic:0},wear:'w_work',coins:3,w:'knife',hid:1,am:{revolver:0,rifle:0},res:{revolver:0,rifle:0}});
export const ARMED=()=>({own:['knife','revolver','w_work'],use:{knife:'knife',revolver:'revolver'},med:{bandage:0,tonic:0},wear:'w_work',coins:2});
const KNIFE={x:4.2,z:.8};
export function makeGoods(G){
  const g={shop:'',at:0,said:'',spin:0,bag:[]};let p0=null,stool=null,blade=null;
  g.has=k=>!!G.S.use?.[k]||k==='rifle'&&!!G.S.has;
  g.any=()=>['revolver','sabre','knife','rifle'].find(g.has)||'';
  g.stat=(what,other)=>ALL[G.S.use?.[G.S.w]]?.[what]??other;
  g.hush=()=>ALL[G.S.wear]?.hush??1;
  g.name=w=>/knife|sabre/.test(w)?ALL[G.S.use[w]]?.n||'Knife':null;
  g.take=(id,wield=true)=>{const q=ALL[id],S=G.S;if(q.k==='shots'){S.res[q.for]=Math.min(q.for==='revolver'?56:30,S.res[q.for]+q.n_);return}if(q.k==='med'){S.med[id]++;return}if(!S.own.includes(id))S.own.push(id);
    if(q.k!=='wear'){if(wield||!S.use[q.k])S.use[q.k]=id;if(q.k==='rifle')S.has=1}g.skins()};
  g.look=id=>G.hero.outfit?.(ALL[id].as);
  g.skins=()=>{const s=G.hero.skin={};for(const k in G.S.use)s[k]=ALL[G.S.use[k]].g};
  g.begin=()=>{g.skins();g.look(G.S.wear)};
  // ---------- his own knife, waiting on the stool before the printing house
  g.stool=o=>{stool=o;stool.position.set(KNIFE.x,G.base(KNIFE.x,KNIFE.z),KNIFE.z);G.scene.add(stool);const h=new THREE.Box3().setFromObject(stool).max.y;blade=G.makeGun('knife');blade.position.set(KNIFE.x,h+.015,KNIFE.z);blade.rotation.set(0,.9,Math.PI/2);G.scene.add(blade);g.lay()};
  g.lay=()=>{if(blade)blade.visible=!G.S?.own?.includes('knife')};
  // ---------- a fallen policeman: whatever he carried is there for the taking
  const body=()=>{let b=null,D=1.7;for(const f of G.foes)if(f.dead>.8&&f.dead<40&&!f.robbed){const d=Math.hypot(f.p.x-G.P.x,f.p.z-G.P.z);if(d<D){D=d;b=f}}return b};
  const NAME={polis:'policeman',jandarma:'gendarme',sabre:'policeman',komiser:'commissar'},KEY={revolver:'1',rifle:'2',sabre:'4'};
  function search(f){const S=G.S,L=[];let fresh='';f.robbed=1;f.dead=Math.max(f.dead,13);const c=rand(1,3)+(f.kind==='komiser'?4:0);S.coins+=c;L.push(c+' coin'+(c>1?'s':''));const w={polis:['revolver'],jandarma:['rifle'],sabre:['sabre'],komiser:['revolver','sabre']}[f.kind];
    for(const id of w)if(!g.has(ALL[id].k)){g.take(id);fresh=id;L.push('his '+id)}if(w.includes('revolver')){const n=rand(3,7);S.res.revolver=Math.min(56,S.res.revolver+n);L.push(n+' cartridges')}if(w.includes('rifle')){S.res.rifle=Math.min(30,S.res.rifle+5);L.push('5 rifle cartridges')}
    if(f.kind==='polis'&&!S.own.includes('w_pol')){g.take('w_pol');L.push(G.touch?'his tunic':'his tunic (I: the bag)')}if(Math.random()<.22){S.med.bandage++;L.push('a bandage')}
    G.snd.play('cloth',.7);G.snd.play('drop',.4,null,{rate:1.4,when:.25});G.say('Found: '+L.join(', ')+'.'+(fresh&&!G.touch?` Press ${KEY[fresh]}.`:''),5)}
  g.near=()=>{const S=G.S;if(!S.own.includes('knife')&&Math.hypot(G.P.x-KNIFE.x,G.P.z-KNIFE.z)<1.7)return['Take your knife',.4,()=>{g.take('knife');g.lay();G.snd.play('sabre',.4,null,{rate:1.6});G.say('Your own knife. It has cut string and lead for six years. '+(G.touch?'Tap Knife to draw it.':'Press F to draw it.'),5)}];
    const b=body();return b&&!G.fight.fighting()?['Search the '+NAME[b.kind],.55,()=>search(b)]:null};
  // ---------- against wounds
  const use=id=>{const S=G.S;if(S.hp>=99||S.med[id]<=0)return;S.med[id]--;S.hp=Math.min(100,S.hp+ALL[id].hp);G.healed();G.snd.play('cloth',.9)};
  g.heal=()=>{const S=G.S;if(S.hp>=99)return;const id=S.hp<35&&S.med.tonic>0||!S.med.bandage?'tonic':'bandage';if(S.med[id]<=0){G.say('Nothing left against wounds. The pharmacies sell bandages.',3);return}use(id);G.say(`${ALL[id].n}. ${S.med[id]} left.`,2.5)};
  // ---------- in the shop: what hangs on the wall is put into his hands
  g.list=()=>g.shop==='bag'?g.bag:SHOP[g.shop].L;
  g.open=k=>{if(k!=='bag'&&!(G.S.deed||=[]).includes(k))G.S.deed.push(k);g.shop=k;g.at=0;g.said='';g.spin=0;p0=G.P.clone();G.keysOff();G.show('shop');show()};
  g.openBag=()=>{if(G.fight.fighting()||G.mode!=='play')return;const S=G.S;g.bag=Object.keys(ALL).filter(id=>S.own.includes(id)||ALL[id].k==='med'&&S.med[id]>0);g.open('bag')};
  g.close=()=>{if(!g.shop)return;g.shop='';const h=G.hero;h.duel=false;h.fs=0;g.skins();g.look(G.S.wear);h.setGun(G.S.hid||G.S.rm?null:G.S.w);G.P.copy(p0);h.lx=undefined;G.show('play');G.grab()};
  g.move=d=>{const n=g.list().length;g.at=(g.at+d+n)%n;g.said='';G.snd.play('cloth',.3);show()};
  const price=id=>G.S.own.includes(id)||g.shop==='bag'?0:ALL[id].c,state=id=>{const q=ALL[id],S=G.S;return q.k==='med'?S.med[id]+' in the bag':q.k==='shots'?S.res[q.for]+S.am[q.for]+' left':q.k==='wear'?(S.wear===id?'on him':S.own.includes(id)?'his':''):S.use[q.k]===id?'in use':S.own.includes(id)?'his':''};
  function show(){const q=ALL[g.list()[g.at]],h=G.hero;g.look(G.S.wear);g.skins();h.setGun(null);if(q.k==='wear')g.look(g.list()[g.at]);else if(q.g){h.skin[q.k]=q.g;h.setGun(q.k);/knife|sabre/.test(q.k)?G.snd.play('sabre',.25,null,{rate:1.4}):G.snd.load(q.k)}page()}
  function page(){const s=SHOP[g.shop],L=g.list(),q=ALL[L[g.at]],u=$('shl');$('sh1').textContent=s.hy;$('sh2').textContent=s.n;$('shc').textContent=G.S.coins+' coins';u.textContent='';
    L.forEach((id,i)=>{const e=document.createElement('li'),c=price(id),t=(n,x)=>{const o=document.createElement(n);o.textContent=x;e.append(o);return o};if(i===g.at)e.className='on';t('span',ALL[id].n);t('i',state(id));const k=t('b',c?c+' coins':/med|shots/.test(ALL[id].k)||g.shop==='bag'?'':'yours');if(c>G.S.coins)k.className='no';e.onclick=()=>{g.at=i;g.said='';show()};u.append(e)});
    const B=/knife|sabre/.test(q.k)?[['Force',q.dmg/1.4],['Reach',((q.k==='knife'?.9:1.35)+(q.r||0))/1.9],['Speed',(q.sp||1)*(q.k==='knife'?1:.74)]]:q.k==='wear'?[['Unseen',1.25-q.hush]]:G.GUN[q.k]?[['Force',G.GUN[q.k].dmg/120],['Speed',.4/G.GUN[q.k].rate],['Shots',G.GUN[q.k].cap/8]]:[],m=$('shm');m.textContent='';for(const[n,v]of B){const a=document.createElement('span'),b=document.createElement('u'),c=document.createElement('s');a.textContent=n;c.style.width=Math.max(4,Math.min(100,v*100))+'%';b.append(c);m.append(a,b)}
    $('sht').textContent='';{const a=document.createElement('b');a.lang='hy';a.textContent=q.hy;$('sht').append(a,q.t)}$('shs').textContent=g.said;$('shb').textContent=g.shop==='bag'?q.k==='med'?'Use':'Take':price(L[g.at])?'Buy':'Take'}
  g.buy=()=>{const S=G.S,id=g.list()[g.at],q=ALL[id],c=price(id);if(g.shop==='bag'&&q.k==='med'){const h=S.hp;use(id);g.said=S.hp>h?'He feels better.':'He is not hurt.';if(S.med[id]<=0){g.bag.splice(g.at,1);g.at=Math.min(g.at,g.bag.length-1)}show();return}
    if(S.coins<c){g.said='Not enough coins. People who are helped pay, and so do the fallen.';G.snd.play('dry',.4);page();return}S.coins-=c;g.take(id);if(q.k==='wear'){S.wear=id;for(const f of G.foes)if(f.see<=.2)f.sus=0}g.said=c?'Bought.':'Yours already: he takes it.';G.snd.play(c?'drop':'cloth',.5,null,{rate:1.3});show()};
  const tv=new THREE.Vector3;
  g.step=(dt,key)=>{const h=G.hero,q=ALL[g.list()[g.at]],t=key('KeyD','ArrowRight')-key('KeyA','ArrowLeft'),cam=G.cam,wide=innerWidth>innerHeight;h.tw=0;h.duel=/knife|sabre/.test(q.k);h.look=null;h.root.visible=true;h.two=0;
    if(g.shop==='bag'){g.spin+=t*dt*2.2;G.P.copy(p0);h.root.rotation.y=G.yaw+.35+g.spin;const fx=Math.sin(G.yaw),fz=Math.cos(G.yaw);cam.position.set(p0.x+fx*2.15,p0.y+1.42,p0.z+fz*2.15);const o=wide?.8:0;tv.set(p0.x-fz*o,p0.y+(wide?1.06:.7),p0.z+fx*o)}
    else{g.spin+=dt*.5+t*dt*2.2;const X=G.RX[G.S.rm],Y=G.floorY,Z=G.RZ;G.P.set(X+(wide?.55:-.28),Y,Z-2.5);h.root.rotation.y=q.k==='wear'?g.spin:.35*Math.sin(g.spin*1.3);tv.set(X-.15,Y+1.42,Z-.35);cam.position.lerp(tv,Math.min(1,dt*6));tv.set(X-.28,Y+(wide?1.06:.7),Z-2.5);const k=G.keeper;if(k)G.pose(k.r,dt,0,0)}
    cam.lookAt(tv);if(cam.fov!==50){cam.fov=50;cam.updateProjectionMatrix()}h.lx=undefined;G.pose(h,dt,0,h.duel||!h.weapon?0:.75,.12)};
  $('shb').onclick=g.buy;$('shx').onclick=g.close;
  return g}
// ---------- the gunsmith's room: one of the grocers' doors on the main street leads there
export const ARMS={w:7,d:7.4,h:3.4,s:[[-3.5,3.5,6.75,7.4,2.6],[-1.9,1.9,4.55,5.35,1],[-3.5,-2.6,1.6,4.4,1.2],[2.75,3.5,1.2,3.1,2.3],[2.9,3.5,3.5,4.2,2.1]],keep:[.3,5.95,0],lamps:[[-1.3,4.3,2.5],[1.4,4.3,2.5],[-2.6,2.6,1.7]]},ARMSROOM=['the gunsmith','c_alfred','Look, hold it, weigh it in your hand. I have not seen you.','Ask what he hears'],ARMSDOOR={x:6,z:-28.9};
