/* Moteur « dessin anime 3D » (three.js) : matieres, maisons, nature, personnages, lumiere, outils de jeu.
   Tire de la video « Le village des mensonges ». Assemble avec une scene par construit.py. */
import * as THREE from 'three';
import {RoundedBoxGeometry as RB} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z), PI=Math.PI;
let seed=7; const R=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646}; const rr=(a,b)=>a+(b-a)*R(); const pick=a=>a[Math.floor(R()*a.length)];
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,k)=>a+(b-a)*k, prog=(t,a,b)=>clamp((t-a)/(b-a));
const ease=k=>k*k*(3-2*k), eio=k=>k<.5?8*k**4:1-(-2*k+2)**4/2;
const elastic=k=>k<=0?0:k>=1?1:Math.pow(2,-9*k)*Math.sin((k*9-.75)*(2*PI/3))+1;
/* ---------- textures ---------- */
function canvas(w,h,f,rep){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(rep)t.repeat.set(...rep);return t}
const plaster=canvas(256,256,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=`rgba(${R()<.5?'120,90,60':'255,255,255'},${rr(.02,.07)})`;g.beginPath();g.ellipse(rr(0,w),rr(0,h),rr(3,22),rr(2,9),rr(0,3),0,7);g.fill()}
 let q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(60,30,50,.42)');q.addColorStop(.16,'rgba(60,30,50,0)');q.addColorStop(.8,'rgba(60,30,50,0)');q.addColorStop(1,'rgba(60,30,50,.3)');g.fillStyle=q;g.fillRect(0,0,w,h)});
const cobbleF=(base,cols)=>(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);const n=9,s=w/n;for(let y=0;y<n;y++)for(let x=-1;x<=n;x++){const ox=(y%2)*s/2;g.fillStyle=cols[(x+n*y+n*7+((x*y)%3+3))%cols.length];const X=((x+n)%n)*s+ox;for(const dx of[0,-w]){g.beginPath();g.roundRect(X+dx+2.5,y*s+2.5,s-5,s-5,s*.32);g.fill();g.fillStyle='rgba(255,255,255,.16)';g.beginPath();g.roundRect(X+dx+6,y*s+5,s-16,s*.28,s*.14);g.fill();g.fillStyle=cols[(x+n*y+n*7+((x*y)%3+3))%cols.length]}}};
const cobble=canvas(512,512,cobbleF('#8a6f63',['#c9ab93','#bd9d88','#d5bba2','#b6968a','#cdb29f']),[4,40]);
const slab=canvas(512,512,cobbleF('#b99f8e',['#ecd9c0','#e4ceb6','#f1e1ca','#dfc7b2']),[1,30]);
const grassT=canvas(512,512,(g,w,h)=>{g.fillStyle='#7fb653';g.fillRect(0,0,w,h);for(let i=0;i<5000;i++){g.fillStyle=pick(['rgba(96,160,64,.35)','rgba(160,205,96,.3)','rgba(70,135,60,.25)']);g.beginPath();g.ellipse(rr(0,w),rr(0,h),rr(1,3),rr(4,11),rr(-.4,.4),0,7);g.fill()}},[40,40]);
const stripes=canvas(64,256,(g,w,h)=>{for(let i=0;i<10;i++){g.fillStyle=i%2?'#fff4e2':'#d8433f';g.fillRect(0,i*h/10,w,h/10+1)}});
/* ---------- matieres ---------- */
const cache=new Map();
function M(c,o={}){const k=c+JSON.stringify(Object.keys(o).map(x=>[x,o[x]?.uuid||o[x]]));if(!cache.has(k))cache.set(k,new THREE.MeshStandardMaterial({color:c,roughness:.82,...o}));return cache.get(k)}
const grad=new THREE.DataTexture(new Uint8Array([150,205,255,255]),4,1,THREE.RedFormat);grad.needsUpdate=true;
function T(c,o={}){const k='t'+c+(o.map?.uuid||'');if(!cache.has(k))cache.set(k,new THREE.MeshToonMaterial({color:c,gradientMap:grad,...o}));return cache.get(k)}
const outline=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{w:{value:.016}},vertexShader:'uniform float w;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);p.xyz+=n*w;gl_Position=projectionMatrix*p;}',fragmentShader:'void main(){gl_FragColor=vec4(.17,.08,.13,1.);}'});
const mesh=(g,m,p,r,s)=>{const o=new THREE.Mesh(g,m);if(p)o.position.set(...p);if(r)o.rotation.set(...r);if(s)Array.isArray(s)?o.scale.set(...s):o.scale.setScalar(s);o.castShadow=o.receiveShadow=true;return o};
const box=(w,h,d,m,p,r,rad=.03)=>mesh(new RB(w,h,d,1,Math.min(rad,w/2.01,h/2.01,d/2.01)),m,p,r);
function bake(g){g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),by=new Map();g.traverse(o=>{if(!o.isMesh)return;let q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();for(const a of Object.keys(q.attributes))if(!['position','normal','uv'].includes(a))q.deleteAttribute(a);q.applyMatrix4(inv.clone().multiply(o.matrixWorld));if(!by.has(o.material))by.set(o.material,[]);by.get(o.material).push(q)});
 const out=new THREE.Group();out.position.copy(g.position);out.rotation.copy(g.rotation);out.scale.copy(g.scale);for(const[m,l]of by){out.add(mesh(mergeGeometries(l),m))}return out}
/* ---------- maisons ---------- */
const WOOD='#6b3f2c', CREAM='#fff3dc';
const glass=M('#8fd0e6',{roughness:.25,emissive:'#2f6f93',emissiveIntensity:.35}), glassWarm=M('#ffd98a',{emissive:'#ffae3d',emissiveIntensity:.75});
const WALLS=['#f6b8a0','#f8d58b','#a9d8c4','#b9c8f0','#f3a9b8','#fbe6c2','#c9b4e6','#9fd0e4','#f7c274'], ROOFS=['#c4513f','#b5455a','#d96f43','#8f4a6b','#a8483a'], SHUT=['#3f8f8a','#d9584a','#4f6fb5','#5f9a4f','#8a559c'];
const flowers=['#ff5d73','#ffd23f','#ffffff','#ff8fc0'];
const sph=new THREE.IcosahedronGeometry(1,1), leaf=new THREE.IcosahedronGeometry(1,2), sphHi=new THREE.SphereGeometry(1,28,20);
function windowG(shut,warm,box_=true,w=.78,h=1.05){const g=new THREE.Group();g.add(box(w+.2,h+.2,.12,M(CREAM)));g.add(box(w,h,.06,warm?glassWarm:glass,[0,0,.06]));g.add(box(.06,h,.06,M(CREAM),[0,0,.1]),box(w,.06,.06,M(CREAM),[0,.12,.1]));
 for(const s of[-1,1]){g.add(box(.36,h+.12,.07,M(shut),[s*(w/2+.32),0,.07],[0,-s*.22,0]));for(let i=0;i<4;i++)g.add(box(.26,.05,.03,M(shut,{roughness:.6}),[s*(w/2+.32),-.36+i*.24,.12],[0,-s*.22,0]))}
 if(box_){g.add(box(w+.35,.2,.28,M(WOOD),[0,-h/2-.2,.2]));for(let i=0;i<9;i++){g.add(mesh(sph,M('#5d9a45'),[rr(-.5,.5),-h/2-.05+rr(-.03,.05),.2+rr(-.06,.1)],0,rr(.07,.11)));g.add(mesh(sph,M(pick(flowers)),[rr(-.5,.5),-h/2+.05+rr(-.03,.06),.24+rr(-.05,.1)],0,rr(.045,.07)))}}return g}
function floorG(w,d,h,col,shut,o={}){const g=new THREE.Group(),wd=M(WOOD);g.add(box(w,h,d,M(col,{map:plaster}),[0,h/2,0],0,.06));
 g.add(box(w+.22,.2,d+.22,wd,[0,.06,0]),box(w+.16,.17,d+.16,wd,[0,h-.05,0]));
 for(const x of[-1,1])for(const z of[-1,1])g.add(box(.22,h,.22,wd,[x*w/2,h/2,z*d/2]));
 const faces=[[0,d/2,w],[PI/2,w/2,d],[-PI/2,w/2,d],[PI,d/2,w]];faces.forEach(([a,off,len],i)=>{const f=new THREE.Group();f.rotation.y=a;const q=new THREE.Group();q.position.z=off;f.add(q);
  if(o.door&&i===0){q.add(box(1.25,1.95,.16,wd,[-w*.22,.97,.02]),box(1,1.78,.12,M(shut),[-w*.22,.93,.08]),mesh(sph,M('#ffcf4a',{roughness:.3}),[-w*.22+.36,.9,.18],0,.06),box(1.6,.16,.7,M('#cbb6a4'),[-w*.22,.06,.35]),box(.5,.5,.04,glassWarm,[-w*.22,1.38,.14]));const n=windowG(shut,true);n.position.set(w*.25,h*.54,0);q.add(n)}
  else{const n=i===3?0:len>4?2:1;for(let k=0;k<n;k++){const x=n===1?0:(k?1:-1)*len*.25;const wn=windowG(shut,R()<.22,i===0||R()<.5);wn.position.set(x,h*.53,0);q.add(wn)}
   if(n===2)q.add(box(.15,h*.95,.1,wd,[0,h/2,.02],[0,0,.0]),box(.12,h*.62,.09,wd,[-.3,h*.36,.02],[0,0,-.55]),box(.12,h*.62,.09,wd,[.3,h*.36,.02],[0,0,.55]));}
  g.add(f)});return g}
const tileGeo=(()=>{const g=new THREE.CylinderGeometry(.2,.23,.56,7,1,false,-PI/2,PI);g.scale(1,1,.42);return g})();
function roofG(w,d,col,o={}){const g=new THREE.Group(),H=o.h||2.1,ow=w/2+.42,L=Math.hypot(ow,H),ang=Math.atan2(H,ow);const s=new THREE.Shape();s.moveTo(-ow+.25,0);s.lineTo(ow-.25,0);s.lineTo(0,H-.12);s.closePath();
 const p=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});p.translate(0,0,-d/2);g.add(mesh(p,M(o.wall||CREAM)));
 const c0=new THREE.Color(col);const ms=[c0.clone(),c0.clone().offsetHSL(.012,.03,.045),c0.clone().offsetHSL(-.012,0,-.045)].map(c=>M('#'+c.getHexString(),{side:2}));
 const rows=Math.round(L/.42),cols=Math.round((d+.9)/.4);for(const sd of[-1,1]){const pl=new THREE.Group();pl.position.set(sd*ow,0,0);pl.rotation.set(0,sd>0?PI/2:-PI/2,0);g.add(pl);const sl=new THREE.Group();sl.rotation.x=-(PI/2-ang);pl.add(sl);sl.add(box(d+.86,L,.1,M(WOOD),[0,L/2,-.05]));
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){sl.add(mesh(tileGeo,pick(ms),[(c-(cols-1)/2)*.4+(r%2?.1:-.1),.22+r*(L-.1)/rows,.02+rr(0,.02)],[.13,0,rr(-.05,.05)]))}}
 for(let i=0;i<Math.round((d+.8)/.45);i++)g.add(mesh(new THREE.CylinderGeometry(.17,.17,.5,9),ms[i%3],[0,H+.03,-d/2-.3+i*.45],[PI/2,0,0]));
 for(const z of[-1,1])for(const sd of[-1,1])g.add(box(.16,L+.1,.14,M(CREAM),[sd*ow/2,H/2-.03,z*(d/2+.42)],[0,0,sd*(PI/2-ang)]));
 g.add(mesh(new THREE.CylinderGeometry(.3,.3,.12,18),glassWarm,[0,H*.38,d/2+.02],[PI/2,0,0]),mesh(new THREE.TorusGeometry(.32,.06,8,20),M(CREAM),[0,H*.38,d/2+.07]));
 if(o.chimney!==false)g.add(box(.55,1.3,.55,M('#b9705a'),[w*.27,H*.75,-d*.15]),box(.72,.16,.72,M('#8d5145'),[w*.27,H*.75+.68,-d*.15]));return g}
/* maison = etages empiles de travers ; extra = etages qui poussent */
function house(o){const{w=4.6,d=4.4,floors=2,extra=0,fh=2.45,wonk=1,multi}=o;const g=new THREE.Group(),col=o.col||pick(WALLS),sh=o.shut||pick(SHUT),parts=[],stat=new THREE.Group();let y=0;const N=floors+extra;
 for(let i=0;i<N;i++){const f=floorG(w*(i?rr(.97,1.06):1),d*(i?rr(.97,1.05):1),fh,multi?pick(WALLS):(i%2?new THREE.Color(col).offsetHSL(0,0,.03).getStyle():col),multi?pick(SHUT):sh,{door:i===0});
  f.position.set(i?rr(-.17,.17)*wonk+(o.lean?Math.sin(i*.33)*o.lean:0):0,y,i?rr(-.12,.12)*wonk:0);f.rotation.set(0,i?rr(-.07,.07)*wonk:0,i?rr(-.018,.018)*wonk:0);if(i<floors)stat.add(f);else{const b=bake(f);parts.push(b);g.add(b)}y+=fh}
 g.add(bake(stat));const roof=bake((()=>{const q=new THREE.Group();q.add(roofG(w,d,o.roof||pick(ROOFS),{h:o.rh,wall:col}));return q})());g.add(roof);const base=floors*fh;
 const top=o.lean?Math.sin((N-1)*.33)*o.lean:0;
 g.grow=(ks)=>{let yy=base;parts.forEach((p,i)=>{const k=ks[i]||0;p.visible=k>.01;p.scale.set(1+(1-Math.min(k,1.3))*.18*(k<1?1:-1)*.6,Math.max(k,.01),1+(1-Math.min(k,1.3))*.18*(k<1?1:-1)*.6);p.position.y=yy;yy+=fh*k});roof.position.set(top,yy,0);roof.rotation.z=(ks[parts.length-1]>0&&ks[parts.length-1]!==1)?(ks[parts.length-1]-1)*.12:0};
 g.grow(parts.map(()=>0));g.topY=y;return g}
/* ---------- nature ---------- */
function tree(s=1,c='#6fae4a'){const g=new THREE.Group();g.add(mesh(new THREE.CylinderGeometry(.13,.24,1.7,8),M('#7a4a33'),[0,.8,0],[0,0,.05]));const c0=new THREE.Color(c);for(let i=0;i<15;i++){const a=rr(0,6.28),r=rr(0,.85),y=rr(1.5,3.1);const k=(y-1.5)/1.6;g.add(mesh(leaf,M('#'+c0.clone().offsetHSL(.02*k,0,-.07+k*.13).getHexString(),{flatShading:true}),[Math.cos(a)*r*(1.1-.5*k),y,Math.sin(a)*r*(1.1-.5*k)],[rr(0,3),rr(0,3),0],rr(.42,.7)))}g.scale.setScalar(s);return g}
function bush(c='#5f9f48',fl){const g=new THREE.Group();for(let i=0;i<7;i++)g.add(mesh(leaf,M(c,{flatShading:true}),[rr(-.5,.5),rr(.1,.35),rr(-.2,.2)],[rr(0,3),rr(0,3),0],rr(.2,.34)));if(fl)for(let i=0;i<14;i++)g.add(mesh(sph,M(fl),[rr(-.65,.65),rr(.3,.65),rr(0,.45)],0,rr(.04,.075)));return g}
function cloud(){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:'#8f8a90',emissive:'#fff1ea',emissiveIntensity:.8,roughness:1});for(let i=0;i<9;i++){const x=(i-4)*.8;const o=mesh(sphHi,m,[x+rr(-.2,.2),rr(-.1,.5)*(1-Math.abs(x)/5),rr(-.5,.5)],0,rr(.7,1.35)*(1-Math.abs(x)/6.5));o.castShadow=o.receiveShadow=false;g.add(o)}return g}
/* ---------- personnages ---------- */
function person(o){const root=new THREE.Group(),P={root};const ink=(m,par)=>{m.receiveShadow=false;const c=new THREE.Mesh(m.geometry,outline);m.add(c);par.add(m);return m};
 const skin=T(o.skin||'#f6c7a4'),skinD=T(o.nose||'#ee9f83'),blk=new THREE.MeshBasicMaterial({color:'#24121b'}),wht=T('#ffffff');const legH=o.leg??.42,bw=o.bw||1,bh=o.bh||.46;
 for(const s of[-1,1]){const l=new THREE.Group();l.position.set(s*.15*bw,legH+.06,0);root.add(l);ink(mesh(new THREE.CapsuleGeometry(.09,legH,4,10),T(o.pants||'#4a4f78'),[0,-legH/2+.045,0]),l);ink(mesh(sphHi,T(o.shoes||'#5c3427'),[0,.02-legH,.07],0,[.13,.09,.2]),l);P[s<0?'legL':'legR']=l}
 const up=P.up=new THREE.Group();up.position.y=legH+.05;root.add(up);
 const body=P.body=ink(o.dress?mesh(new THREE.LatheGeometry([[.001,0],[.46,0],[.47,.05],[.4,.3],[.31,.58],[.24,.78],[.1,.88],[.001,.9]].map(p=>new THREE.Vector2(...p)),28),T(o.body)):mesh(new THREE.CapsuleGeometry(.33,bh,8,24),T(o.map?'#ffffff':o.body,o.map?{map:o.map}:{}),[0,.36+bh/2-.06,0],0,[bw,1,bw*.92]),up);
 const top=o.dress?.86:bh+.62;const head=P.head=new THREE.Group();head.position.y=top+.24;up.add(head);
 ink(mesh(sphHi,skin,[0,0,0],0,[.4,.385,.37]),head);for(const s of[-1,1])ink(mesh(sphHi,skin,[s*.39,-.02,-.02],0,[.075,.1,.06]),head);
 P.eyes=[];for(const s of[-1,1]){const e=new THREE.Group();e.position.set(s*.135,.055,.3);e.rotation.y=s*.28;ink(mesh(sphHi,wht,[0,0,0],0,[.108,.135,.07]),e);const p=mesh(sphHi,blk,[0,0,.052],0,[.048,.06,.03]);const h=mesh(sphHi,new THREE.MeshBasicMaterial({color:'#fff'}),[.016,.022,.078],0,.013);const pg=new THREE.Group();pg.add(p,h);e.add(pg);e.pg=pg;const lid=mesh(new THREE.SphereGeometry(1.06,20,12,0,6.3,0,PI/2),skin,[0,0,0],[.2,0,0],[.112,.14,.078]);e.add(lid);e.lid=lid;head.add(e);P.eyes.push(e);
  const b=mesh(new THREE.CapsuleGeometry(.018,.13,4,8),T(o.brow||'#5a3324'),[s*.14,.235,.325],[0,0,PI/2+s*.1]);head.add(b);P[s<0?'bL':'bR']=b}
 ink(mesh(sphHi,skinD,[0,-.06,.375],0,o.ns||[.075,.068,.07]),head);
 for(const s of[-1,1]){const c=mesh(sphHi,T('#f79a8c'),[s*.245,-.1,.272],[0,s*.75,0],[.062,.042,.012]);c.castShadow=false;head.add(c)}
 P.mouth=mesh(sphHi,new THREE.MeshBasicMaterial({color:'#6d1f2c'}),[0,-.19,.312],[.35,0,0],[.075,.05,.03]);P.smile=mesh(new THREE.TorusGeometry(.085,.013,8,16,PI),blk,[0,-.165,.335],[.3,0,PI]);head.add(P.mouth,P.smile);
 for(const s of[-1,1]){const a=new THREE.Group();a.position.set(s*(o.dress?.25:.31*bw),top-.17,0);ink(mesh(new THREE.CapsuleGeometry(.075,.34,4,10),T(o.sleeve||o.body||'#d8433f'),[0,-.2,0]),a);const h=ink(mesh(sphHi,skin,[0,-.45,0],0,.088),a);a.hand=h;a.rotation.z=s*.28;up.add(a);P[s<0?'aL':'aR']=a}
 P.look=(x,y)=>P.eyes.forEach(e=>e.pg.position.set(x*.05,y*.055,0));P.lid=k=>P.eyes.forEach(e=>{e.lid.visible=k>.02;e.lid.rotation.x=lerp(-1.05,1.0,k)});P.talk=k=>{P.mouth.visible=k>.05;P.smile.visible=!P.mouth.visible;P.mouth.scale.set(.07,.015+.055*k,.03)};P.brow=(y,a)=>{P.bL.position.y=P.bR.position.y=.235+y;P.bL.rotation.z=PI/2+.12-a;P.bR.rotation.z=PI/2-.12+a};
 P.mood=v=>{P.smile.rotation.z=v>=0?PI:0;P.smile.scale.set(1,Math.max(.12,Math.abs(v)),1);P.smile.position.y=P.sy+(v<0?-.05*-v:0)-(1-Math.abs(v))*.03};P.sy=P.smile.position.y;P.ink=ink;P.look(0,0);P.lid(.02);P.talk(0);P.brow(0,0);root.scale.setScalar(o.s||1);return P}
const hairCap=(P,c,tilt=-.45,cut=.52)=>P.ink(mesh(new THREE.SphereGeometry(1,28,16,0,6.3,0,PI*cut),T(c),[0,.02,-.02],[tilt,0,0],[.43,.42,.41]),P.head);
function mkMayor(){const P=person({skin:'#f8c9a8',body:'#3b4a8c',sleeve:'#3b4a8c',bw:1.42,bh:.5,pants:'#2b2f52',shoes:'#23182a',brow:'#d9d3cf',leg:.36,ns:[.1,.085,.1],nose:'#ee8a72',s:1.05});hairCap(P,'#e9e4df',-.62,.45);
 const hat=new THREE.Group();hat.position.set(0,.34,-.04);hat.rotation.set(-.1,0,.08);P.ink(mesh(new THREE.CylinderGeometry(.46,.46,.05,28),T('#2a2238')),hat);P.ink(mesh(new THREE.CylinderGeometry(.33,.28,.56,28),T('#2a2238'),[0,.29,0]),hat);P.ink(mesh(new THREE.CylinderGeometry(.296,.29,.11,28),T('#e2504a'),[0,.09,0]),hat);P.head.add(hat);P.hat=hat;
 P.head.add(mesh(new THREE.TorusGeometry(.135,.016,8,24),T('#ffcb45'),[.137,.055,.372],[0,.25,0]));
 for(const s of[-1,1]){P.ink(mesh(new THREE.CapsuleGeometry(.05,.17,6,12),T('#e9e4df'),[s*.115,-.135,.352],[.1,0,PI/2+s*.32]),P.head);P.ink(mesh(sphHi,T('#e9e4df'),[s*.235,-.085,.31],0,.045),P.head)}
 {const a=.5,sg=new THREE.Group();sg.position.set(0,.55,0);sg.rotation.z=-a;P.up.add(sg);P.ink(mesh(new THREE.TorusGeometry(.345,.05,10,44),T('#ffcb45'),0,[PI/2,0,0],[1.42/Math.cos(a),1.34,1.5]),sg)}for(const s of[-1,1])P.ink(mesh(new THREE.ConeGeometry(.08,.14,14),T('#e2504a'),[s*.07,1.0,.36],[0,0,s*PI/2]),P.up);
 for(let i=0;i<3;i++)P.up.add(mesh(sphHi,T('#ffcb45'),[0,.36-i*.13,.425],0,.03));return P}
function mkMamie(){const P=person({skin:'#f7cfb2',body:'#a77bc9',sleeve:'#a77bc9',dress:true,shoes:'#6f4aa0',pants:'#f2dfd0',brow:'#d8d0dc',leg:.2,s:.98});hairCap(P,'#f4eff6',-.5,.5);P.ink(mesh(sphHi,T('#f4eff6'),[0,.42,-.12],0,[.18,.16,.18]),P.head);P.ink(mesh(new THREE.TorusGeometry(.12,.028,8,20),T('#e86a8a'),[0,.33,-.09],[PI/2-.2,0,0]),P.head);
 for(const s of[-1,1]){P.head.add(mesh(new THREE.TorusGeometry(.148,.017,8,28),T('#d9584a'),[s*.15,.05,.385],[0,s*.22,0]));P.ink(mesh(sphHi,T('#f4eff6'),[s*.35,.09,.09],0,[.1,.13,.12]),P.head)}P.head.add(mesh(new THREE.CapsuleGeometry(.014,.05,4,8),T('#d9584a'),[0,.07,.41],[0,0,PI/2]));
 const ap=mesh(new THREE.LatheGeometry([[.485,.06],[.415,.32],[.325,.6]].map(p=>new THREE.Vector2(...p)),18,-.75,1.5),T('#fff6e6',{side:2}));P.up.add(ap);P.ink(mesh(new THREE.TorusGeometry(.265,.07,10,28),T('#f3b13f'),[0,.76,0],[PI/2,0,0],[1.05,1,1]),P.up);return P}
function mkLou(){const P=person({skin:'#c98a62',nose:'#b56f4e',body:'#d8433f',sleeve:'#d8433f',map:stripes,pants:'#3f6fa8',shoes:'#3f9a63',brow:'#2f1a1a',bh:.36,leg:.34,s:.78});const m=T('#3a2024');for(let i=0;i<46;i++){const a=i*2.39996,k=i/46,ph=k*1.75,x=Math.sin(ph)*Math.cos(a),z=Math.sin(ph)*Math.sin(a),y=Math.cos(ph);if(z>.35&&y<.62)continue;P.ink(mesh(sph,m,[x*.41,y*.4+.04,z*.39-.03],0,.115),P.head)}return P}
function mkMan(){const P=person({skin:'#f3bd97',body:'#4f8f5f',sleeve:'#4f8f5f',bw:1.12,bh:.56,leg:.5,pants:'#7a5a45',brow:'#a4502c',ns:[.09,.08,.1]});hairCap(P,'#c0602f',-.55,.47);for(let i=0;i<13;i++){const a=(i/12-.5)*2.5;P.ink(mesh(sph,T('#c0602f'),[Math.sin(a)*.34,-.25+Math.abs(a)*.12,Math.cos(a)*.27+.02],0,.105),P.head)}
 P.mouth.position.set(0,-.185,.37);P.smile.position.set(0,-.15,.38);P.sy=-.15;for(let i=0;i<7;i++)P.head.add(mesh(sph,T('#fff1d6'),[rr(-.12,.12),rr(-.29,-.22),.375+rr(0,.02)],0,rr(.013,.022)));
 const cake=new THREE.Group();P.ink(mesh(new THREE.CylinderGeometry(.27,.27,.04,24),T('#ffffff')),cake);P.ink(mesh(new THREE.CylinderGeometry(.2,.2,.13,24,1,false,.5,5.2),T('#8a4b32'),[0,.08,0]),cake);P.ink(mesh(new THREE.CylinderGeometry(.21,.205,.06,24,1,false,.5,5.2),T('#ff9fb8'),[0,.17,0]),cake);for(let i=0;i<5;i++)cake.add(mesh(sphHi,T('#d92f45'),[Math.cos(i*.95+2.2)*.14,.22,Math.sin(i*.95+2.2)*.14],0,.035));P.cake=cake;P.aR.add(cake);cake.position.set(0,-.5,.04);return P}
function mkWoman(){const P=person({skin:'#8a5a42',nose:'#77472f',body:'#f0a63c',sleeve:'#f0a63c',dress:true,leg:.44,pants:'#8a5a42',shoes:'#c94a4a',brow:'#22131a'});hairCap(P,'#2b1a26',-.5,.55);P.ink(mesh(sphHi,T('#2b1a26'),[0,.33,-.2],0,[.24,.22,.22]),P.head);return P}
/* ---------- scene ---------- */
const W=+(new URLSearchParams(location.search).get('w')||1080),Hh=W*16/9;
const ren=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});ren.setSize(W,Hh);document.body.appendChild(ren.domElement);ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.toneMapping=THREE.NeutralToneMapping;ren.toneMappingExposure=1.04;
const sc=new THREE.Scene();sc.fog=new THREE.Fog('#ffe2cf',45,190);const cam=new THREE.PerspectiveCamera(55,9/16,.1,600);
const sky=mesh(new THREE.SphereGeometry(400,32,24),new THREE.ShaderMaterial({side:2,depthWrite:false,fog:false,uniforms:{a:{value:new THREE.Vector3()},b:{value:new THREE.Vector3()},c:{value:new THREE.Vector3()}},vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;uniform vec3 a,b,c;void main(){float h=clamp(p.y*1.35,0.,1.);vec3 k=mix(a,b,smoothstep(0.,.38,h));k=mix(k,c,smoothstep(.35,1.,h));gl_FragColor=vec4(k,1.);}'}));sky.castShadow=sky.receiveShadow=false;sc.add(sky);
const hemi=new THREE.HemisphereLight('#cfe6ff','#c9a287',1.55);sc.add(hemi);const sun=new THREE.DirectionalLight('#ffe0b0',3.1);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;sc.add(sun,sun.target);
const sunAt=(c,s)=>{sun.target.position.copy(c);sun.position.copy(c).add(V(-26,42,30));const k=sun.shadow.camera;k.left=k.bottom=-s;k.right=k.top=s;k.near=1;k.far=140;k.updateProjectionMatrix();sun.shadow.radius=3};
const ground=mesh(new THREE.PlaneGeometry(500,500),M('#ffffff',{map:grassT}),[0,-.03,0],[-PI/2,0,0]);ground.castShadow=false;sc.add(ground);
const hills=new THREE.Group();for(let i=0;i<16;i++){const a=i/16*6.28;hills.add(mesh(sphHi,M(pick(['#8fc06a','#7fb45f','#a2cb78'])),[Math.cos(a)*165,-8,Math.sin(a)*165-20],0,[rr(38,60),rr(20,38),rr(30,45)]))}hills.traverse(o=>o.castShadow=false);sc.add(hills);
const cl=new THREE.Group();sc.add(cl);const clouds=[];for(let i=0;i<34;i++){const c=cloud(),far=i>12;const a=rr(0,6.28);c.position.set(far?Math.cos(a)*rr(45,130):pick([-1,1])*rr(5.5,14),far?rr(38,75):rr(38,92),far?-60+Math.sin(a)*rr(45,130):-60+rr(-9,5));c.scale.setScalar(far?rr(2,4.5):rr(.8,1.5));c.x0=c.position.x;clouds.push(c);cl.add(c)}
/* ---- lumiere ---- */
const L={
 day:{s:'#ffe0b0',i:3.1,h:1.55,hs:'#cfe6ff',hg:'#c9a287',a:[1,.84,.72],b:[.56,.8,.95],c:[.25,.55,.86],f:'#ffe2cf',w:.75,g:.35,st:0},
 morn:{s:'#ffcf9a',i:3.0,h:1.4,hs:'#ffe3d6',hg:'#c79c8c',a:[1,.79,.62],b:[.98,.84,.8],c:[.5,.7,.92],f:'#ffdcc4',w:.9,g:.35,st:0},
 set:{s:'#ff9550',i:2.9,h:1.05,hs:'#e2b6e8',hg:'#a8706a',a:[1,.6,.36],b:[.95,.55,.55],c:[.42,.36,.68],f:'#ffb491',w:1.3,g:.2,st:.1},
 night:{s:'#a3beff',i:1.6,h:.95,hs:'#7f97ec',hg:'#4a3f6e',a:[.27,.3,.58],b:[.14,.18,.44],c:[.05,.07,.24],f:'#3a4378',w:2.1,g:.06,st:1}};
const mix=(p,q,k)=>{const o={};for(const x in p){if(typeof p[x]==='number')o[x]=lerp(p[x],q[x],k);else if(Array.isArray(p[x]))o[x]=p[x].map((v,i)=>lerp(v,q[x][i],k));else o[x]='#'+new THREE.Color(p[x]).lerp(new THREE.Color(q[x]),k).getHexString()}return o};
const stars=(()=>{const p=[];for(let i=0;i<700;i++){const a=R()*6.28,y=rr(.05,1),r=Math.sqrt(1-y*y);p.push(Math.cos(a)*r*330,y*330,Math.sin(a)*r*330)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const o=new THREE.Points(g,new THREE.PointsMaterial({color:'#fff6da',size:3.2*W/1080,sizeAttenuation:false,transparent:true,fog:false,depthWrite:false}));sc.add(o);return o})();
const moon=mesh(sphHi,new THREE.MeshBasicMaterial({color:'#fff3cf',fog:false}),[0,0,0],0,15);moon.castShadow=false;sc.add(moon);
const lamp=new THREE.PointLight('#ffb45e',0,9,1.6);sc.add(lamp);
function light(o){sun.color.set(o.s);sun.intensity=o.i;hemi.intensity=o.h;hemi.color.set(o.hs);hemi.groundColor.set(o.hg);sky.material.uniforms.a.value.set(...o.a);sky.material.uniforms.b.value.set(...o.b);sky.material.uniforms.c.value.set(...o.c);sc.fog.color.set(o.f);glassWarm.emissiveIntensity=o.w;glass.emissiveIntensity=o.g;glass.color.set(o.st>.5?'#33466f':'#8fd0e6');stars.visible=o.st>.05;stars.material.opacity=o.st;moon.visible=o.st>.5;clouds.forEach(c=>c.children.forEach(m=>{m.material.emissiveIntensity=lerp(.8,.16,o.st);m.material.emissive.set(o.st>.3?'#aab4ee':o.f)}));lamp.intensity=0}
const puffM=()=>new THREE.MeshStandardMaterial({color:'#fff4e6',emissive:'#ffe6d0',emissiveIntensity:.35,roughness:1});
function puffs(par,n,w,d){const l=[];for(let i=0;i<n;i++){const m=mesh(sphHi,puffM());m.castShadow=m.receiveShadow=false;const a=i/n*6.28+rr(-.2,.2);m.d=[Math.cos(a)*w/2,Math.sin(a)*d/2,rr(.7,1.5),rr(.2,.42),rr(-.1,.6)];par.add(m);l.push(m)}return(k,y,em=.35)=>l.forEach(m=>{const[x,z,v,s,u]=m.d;m.visible=k>0&&k<1;const e=1-(1-k)**3;m.position.set(x*(1+e*.4*v),y+u*e,z*(1+e*.4*v));m.scale.setScalar(Math.max(.001,s*(.35+e*1.25)*(1-k**2.2)));m.material.emissiveIntensity=em})}
/* ---- outils de jeu ---- */
const popK=(t,t0,d=.95)=>elastic(prog(t,t0,t0+d)), blink=(t,p)=>{const x=(t+p)%2.6;return x<.14?Math.sin(x/.14*PI):0};
const softPop=(t,t0,d=1.5)=>{const k=prog(t,t0,t0+d);return k<=0?0:k>=1?1:ease(k)+Math.sin(k*PI)*.05*(k>.6?1:0)};
function reset(P,x,y,z,ry=0){P.root.visible=true;P.root.position.set(x,y,z);P.root.rotation.set(0,ry,0);P.root.scale.setScalar(P.s0);P.up.rotation.set(0,0,0);P.up.scale.set(1,1,1);P.up.position.y=P.base;P.aL.position.copy(P.a0[0]);P.aR.position.copy(P.a0[1]);P.aL.scale.set(1,1,1);P.aR.scale.set(1,1,1);P.aL.rotation.set(0,0,-.28);P.aR.rotation.set(0,0,.28);P.legL.rotation.set(0,0,0);P.legR.rotation.set(0,0,0);P.head.rotation.set(0,0,0);P.look(0,0);P.lid(0);P.brow(0,0);P.talk(0);P.mood(1);return P}
function walk(P,ph,a=.6){P.legL.rotation.x=Math.sin(ph)*a;P.legR.rotation.x=-Math.sin(ph)*a;P.up.position.y=P.base+Math.abs(Math.cos(ph))*.07*a;P.aL.rotation.x=-Math.sin(ph)*a*1.05;P.aR.rotation.x=Math.sin(ph)*a*1.05;P.up.rotation.z=Math.sin(ph)*.045*a;P.up.rotation.x=a*.13}
function sit(P,seat){P.root.position.y=seat-P.base*P.s0;P.legL.rotation.x=P.legR.rotation.x=-1.42}
const _v=new THREE.Vector3(),DN=V(0,-1,0);function reach(P,side,x,y,z){const a=P[side];P.root.updateMatrixWorld(true);_v.set(x,y,z);P.up.worldToLocal(_v).sub(a.position);const l=_v.length();a.quaternion.setFromUnitVectors(DN,_v.normalize());a.scale.set(1,clamp(l/.45,.55,1.7),1)}
const laugh=(P,t,f=17)=>{P.talk(.75+.25*Math.sin(t*f));P.up.position.y=P.base+Math.abs(Math.sin(t*f/2))*.05;P.head.rotation.x=-.22+Math.sin(t*f)*.05;P.lid(.93);P.brow(.07,-.2)};
function setCam(p,q,f,roll=0){cam.position.copy(p);cam.fov=f;cam.up.set(Math.sin(roll),Math.cos(roll),0);cam.lookAt(q);cam.updateProjectionMatrix()}
function sunC(c,s,d=V(-26,42,30)){sun.target.position.copy(c);sun.position.copy(c).add(d);const k=sun.shadow.camera;k.left=k.bottom=-s;k.right=k.top=s;k.near=1;k.far=140;k.updateProjectionMatrix();sun.shadow.radius=3}
function world(x){hills.position.x=sky.position.x=ground.position.x=cl.position.x=x;stars.position.x=x;moon.position.set(x-70,150,-260)}
function shop(X,o){const G=new THREE.Group();G.position.x=X;sc.add(G);const h=house({floors:o.floors,extra:o.extra,w:4.8,d:4.4,col:o.col,roof:o.roof,shut:o.shut,rh:2.1});G.add(h);const e=new THREE.Group();
 o.nb.forEach(([x,z,f,c])=>{const n=house({floors:f,col:c,wonk:1.3});n.position.set(x,0,z);G.add(n)});G.add(mesh(new THREE.PlaneGeometry(90,16),M('#ffffff',{map:(()=>{const t=cobble.clone();t.repeat.set(52,9);t.needsUpdate=true;return t})()}),[0,.012,10.4],[-PI/2,0,0]));
 if(o.sign){const t=canvas(1024,178,(g,w,q)=>{g.fillStyle=o.sc;g.fillRect(0,0,w,q);g.strokeStyle='#ffd98a';g.lineWidth=10;g.strokeRect(12,12,w-24,q-24);g.fillStyle='#fff3dc';g.font='800 108px Inter, sans-serif';g.textAlign='center';g.fillText(o.sign,w/2,126)});e.add(box(2.7,.56,.14,M(WOOD),[0,2.62,2.8]),mesh(new THREE.PlaneGeometry(2.58,.45),M('#ffffff',{map:t}),[0,2.62,2.89]));for(let i=0;i<9;i++)e.add(box(.52,.07,1.25,M(i%2?'#fff3dc':o.aw),[-2.08+i*.52,2.02,2.85],[.42,0,0]))}
 for(const x of[-2.8,2.8]){const b=bush('#5f9f48',o.fl);b.position.set(x,.1,2.9);e.add(b)}G.add(bake(e));return{G,h,puf:[0,1].map(()=>puffs(h,24,5,4.6)),base:o.floors*2.45}}
const loaf=(c='#d99a4e',l=.8)=>{const g=new THREE.Group();g.add(mesh(new THREE.CapsuleGeometry(.075,l,6,12),T(c)));for(let i=0;i<5;i++)g.add(mesh(new THREE.CapsuleGeometry(.014,.09,4,6),T('#f7d9a0'),[.0,(i-2)*l/5,.072],[0,0,.7]));return g};
/* contour dessine sur une piece seule */
const inkO=(m,par)=>{m.receiveShadow=false;m.add(new THREE.Mesh(m.geometry,outline));par.add(m);return m};
