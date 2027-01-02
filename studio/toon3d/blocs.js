/* ================= Personnages en blocs (jeu de construction), même interface que person() du kit ================= */
const lave=(c,l)=>'#'+new THREE.Color(c).offsetHSL(0,0,l).getHexString();
function person(o){const root=new THREE.Group(),P={root,o};const ink=(m,par)=>{m.receiveShadow=false;m.add(new THREE.Mesh(m.geometry,outline));par.add(m);return m};P.ink=ink;
 const skin=T(o.skin||'#f6c7a4'),noir=new THREE.MeshBasicMaterial({color:'#1d1016'}),blanc=new THREE.MeshBasicMaterial({color:'#ffffff'}),iris=new THREE.MeshBasicMaterial({color:o.iris||'#5a3a22'});const legH=o.leg??.42,bh=o.bh||.46,w=.33*(o.bw||1)+.03,LV=.2,top=o.dress?.86:bh+.62;
 const pl=(g,m,p,par,s,r)=>{const q=mesh(g,m,p,r,s);q.castShadow=q.receiveShadow=false;par.add(q);return q};
 for(const s of[-1,1]){const l=new THREE.Group();l.position.set(s*w*.5,legH+.06+LV,0);root.add(l);const H=legH+LV-.06;ink(mesh(new RB(w*.94,H,.36,3,.045),T(o.pants||'#4a4f78'),[0,-H/2+.02,0]),l);ink(mesh(new RB(w*1.02,.17,.46,3,.05),T(o.shoes||'#5c3427'),[0,.03-legH-LV,.04]),l);ink(mesh(new RB(w*1.04,.05,.48,2,.02),T('#ffffff'),[0,-.05-legH-LV,.04]),l);P[s<0?'legL':'legR']=l}
 const up=P.up=new THREE.Group();up.position.y=legH+.05;root.add(up);const hT=top-LV;
 P.body=ink(mesh(new RB(w*2,hT,.42,4,.05),T(o.body||'#d8433f'),[0,LV+hT/2-.01,0]),up);
 if(o.dress){const j=mesh(new THREE.CylinderGeometry(.5,.66,.42,4,1),T(lave(o.body,-.05)),[0,LV+.08,0],[0,PI/4,0],[w*2.05,1,.68]);const q=new THREE.Group();j.rotation.y=0;j.geometry=j.geometry.clone().rotateY(PI/4);ink(j,up)}
 ink(mesh(new RB(.5,.1,.44,3,.045),T(lave(o.body||'#d8433f',-.07)),[0,top-.01,0]),up);
 const head=P.head=new THREE.Group();head.position.y=top+.3;up.add(head);ink(mesh(new RB(.72,.64,.6,5,.09),skin,[0,-.02,0]),head);const F=.301;
 P.eyes=[];for(const s of[-1,1]){const e=new THREE.Group();e.position.set(s*.165,.035,F);head.add(e);
  pl(sphHi,noir,[0,.006,0],e,[.118,.096,.004]);pl(sphHi,blanc,[0,-.004,.003],e,[.104,.083,.005]);const pg=new THREE.Group();pg.position.z=0;e.add(pg);pl(sphHi,noir,[0,0,.006],pg,[.061,.073,.005]);pl(sphHi,iris,[0,0,.008],pg,[.052,.064,.006]);pl(sphHi,noir,[0,.006,.011],pg,[.026,.034,.006]);pl(sphHi,blanc,[.018,.026,.016],pg,[.014,.016,.004]);e.pg=pg;
  const lid=new THREE.Group();lid.position.set(0,.108,.021);e.add(lid);const v=pl(new THREE.BoxGeometry(.245,1,.004),skin,[0,-.5,0],lid),c=pl(new RB(.225,.022,.012,2,.006),noir,[0,0,.003],lid);lid.v=v;lid.c=c;e.lid=lid;P.eyes.push(e);
  const b=pl(new RB(.05,.19,.02,2,.008),T(o.brow||'#5a3324'),[s*.165,.19,F+.012],head,null,[0,0,PI/2+s*.1]);P[s<0?'bL':'bR']=b;const jo=pl(sphHi,T('#f79a8c'),[s*.265,-.1,F],head,[.055,.03,.004])}
 P.mouth=pl(sphHi,new THREE.MeshBasicMaterial({color:'#7a1d2b'}),[0,-.185,F],head,[.075,.05,.006]);P.smile=pl(new THREE.TorusGeometry(.09,.0125,8,18,PI),noir,[0,-.15,F+.004],head,null,[0,0,PI]);
 for(const s of[-1,1]){const a=new THREE.Group();a.position.set(s*(w+.135),top-.14,0);ink(mesh(new RB(.25,.46,.32,3,.045),T(o.sleeve||o.body||'#d8433f'),[0,-.1,0]),a);const h=ink(mesh(new RB(.24,.2,.31,3,.05),skin,[0,-.43,0]),a);a.hand=h;up.add(a);P[s<0?'aL':'aR']=a}
 P.look=(x,y)=>P.eyes.forEach(e=>e.pg.position.set(x*.042,y*.026,0));P.lid=k=>P.eyes.forEach(e=>{const h=.012+.19*clamp(k,0,1);e.lid.visible=k>.02;e.lid.v.scale.y=h;e.lid.v.position.y=-h/2;e.lid.c.position.y=-h});
 P.talk=k=>{P.mouth.visible=k>.05;P.smile.visible=!P.mouth.visible;P.mouth.scale.set(.085,.014+.075*k,.006)};P.brow=(y,a)=>{P.bL.position.y=P.bR.position.y=.185+y*.7;P.bL.rotation.z=PI/2+.08-a;P.bR.rotation.z=PI/2-.08+a};
 P.sy=P.smile.position.y;P.mood=v=>{P.smile.rotation.z=v>=0?PI:0;P.smile.scale.set(1,Math.max(.12,Math.abs(v)*.8),1);P.smile.position.y=P.sy+(v<0?-.07*-v:0)-(1-Math.abs(v))*.03};
 P.look(0,0);P.lid(0);P.talk(0);P.brow(0,0);root.scale.setScalar(o.s||1);return P}
/* tenues en relief : capuche | bretelles | veste | rayures | tablier | cravate */
function tenue(P,quoi,c2='#ffffff'){const o=P.o,w=.33*(o.bw||1)+.03,top=o.dress?.86:(o.bh||.46)+.62,z=.213,U=P.up,d=lave(o.body,-.08),k=(a,b,e,c,x,y,zz=z,r=[0,0,0],q=.015)=>P.ink(mesh(new RB(a,b,e,2,Math.min(q,a/2.1,b/2.1,e/2.1)),T(c),[x,y,zz],r),U);
 if(quoi==='capuche'){k(.66,.15,.5,o.body,0,top,0,[0,0,0],.07);k(.56,.3,.2,d,0,top-.03,-.27,[.25,0,0],.09);for(const s of[-1,1]){k(.035,.2,.03,'#ffffff',s*.1,top-.16);k(.045,.05,.04,'#3568c8',s*.1,top-.27)}k(w*1.25,.2,.03,d,0,.34);k(w*2.04,.07,.44,d,0,.235,0);
  const g=new THREE.Group();g.position.set(0,.6,z+.004);U.add(g);P.ink(mesh(new THREE.CylinderGeometry(.105,.105,.02,28),T('#ffffff'),[0,0,0],[PI/2,0,0]),g);const a=new THREE.Shape();a.moveTo(0,.075);a.bezierCurveTo(.02,.03,.055,0,.055,-.028);a.absarc(0,-.028,.055,0,-PI,true);a.bezierCurveTo(-.055,0,-.02,.03,0,.075);const q=mesh(new THREE.ShapeGeometry(a,10),new THREE.MeshBasicMaterial({color:'#2f8fe0'}),[0,0,.013]);q.castShadow=false;g.add(q)}
 if(quoi==='bretelles'){k(w*1.5,.3,.03,c2,0,.37);for(const s of[-1,1]){k(.09,top-.5,.03,c2,s*w*.62,(top+.5)/2);k(.07,.07,.03,'#ffd23f',s*w*.62,.5,z+.02)}}
 if(quoi==='veste'){for(const s of[-1,1])k(w*.72,top-.24,.03,c2,s*w*.63,(top+.22)/2);k(.16,top-.26,.02,'#ffffff',0,(top+.2)/2);for(let i=0;i<3;i++)k(.035,.035,.03,'#ffd23f',.13,.36+i*.15,z+.02)}
 if(quoi==='rayures')for(let i=0;i<4;i++)k(w*2.02,.07,.44,c2,0,.3+i*.16,0,[0,0,0],.02);
 if(quoi==='tablier'){k(w*1.5,.5,.03,c2,0,.46);k(w*.9,.14,.03,lave(c2,-.1),0,.36,z+.02)}
 if(quoi==='cravate'){k(.24,.09,.05,'#ffffff',0,top-.06);k(.09,.36,.03,c2,0,top-.3);k(.1,.08,.04,c2,0,top-.11,z+.01)}
 return P}
function epis(P,c){const m=T(c),H=P.head,k=(w,h,d,x,y,z,r,t=.35)=>{const g=new THREE.CylinderGeometry(w*t*.5,w*.56,h,5,1);P.ink(mesh(g,m,[x,y,z],r,[1,1,d/w]),H)};
 P.ink(mesh(new RB(.8,.24,.68,3,.08),m,[0,.3,-.03]),H);P.ink(mesh(new RB(.8,.5,.18,3,.07),m,[0,.1,-.29]),H);for(const s of[-1,1])P.ink(mesh(new RB(.1,.26,.34,2,.04),m,[s*.375,.16,-.1]),H);
 [[-.3,.43,.5],[-.12,.52,.2],[.1,.53,-.15],[.3,.43,-.5]].forEach(([x,y,r],i)=>{k(.27,.36,.27,x,y,.06,[.15,0,r]);k(.27,.34,.27,x*.95,y-.02,-.2,[-.35,0,r])});
 [[-.3,.2,.25],[-.13,.215,.14],[.05,.2,-.1],[.21,.22,-.22],[.34,.2,-.1]].forEach(([x,y,r],i)=>k(.19,.25,.12,x,y+.02,.3,[PI+.08,0,r],.2))}
/* cheveux en gros blocs arrondis : calotte, nuque, tempes, frange en mèches */
function hairCap(P,c,tilt,cut,st='court'){const m=T(c),H=P.head,k=(w,h,d,x,y,z,r=[0,0,0],q=.07)=>P.ink(mesh(new RB(w,h,d,3,Math.min(q,w/2.1,h/2.1,d/2.1)),m,[x,y,z],r),H);
 k(.8,.2,.7,0,.33,-.02);k(.8,.5,.18,0,.12,-.29);for(const s of[-1,1])k(.1,.3,.42,s*.37,.16,-.1);
 for(let i=0;i<6;i++){const x=(i-2.5)*.132;k(.15,.17+.03*((i*7)%3),.13,x,.262-.012*((i*5)%3),.285,[.1,0,(i-2.5)*-.05],.05)}
 if(st==='court')for(let i=0;i<8;i++)k(.22,.14,.24,((i%4)-1.5)*.2,.43,i<4?-.2:.12,[.05*((i*3)%4-1),.3*((i*5)%3-1),0],.06);
 if(st==='long')for(const s of[-1,1])k(.13,.62,.4,s*.385,-.06,-.1);return null}
function mkMayor(){const P=person({skin:'#f8c9a8',body:'#33418a',bw:1.3,bh:.5,pants:'#23274a',shoes:'#23182a',brow:'#d9d3cf',iris:'#4a6a9a',leg:.36,s:1.05});hairCap(P,'#e9e4df',0,0,'ras');
 const hat=new THREE.Group();hat.position.set(0,.43,-.03);hat.rotation.set(-.05,0,.06);P.ink(mesh(new THREE.CylinderGeometry(.56,.56,.06,32),T('#2a2238')),hat);P.ink(mesh(new THREE.CylinderGeometry(.37,.34,.56,32),T('#2a2238'),[0,.3,0]),hat);P.ink(mesh(new THREE.CylinderGeometry(.352,.348,.12,32),T('#e2504a'),[0,.09,0]),hat);P.head.add(hat);P.hat=hat;
 for(const s of[-1,1])P.ink(mesh(new RB(.26,.1,.08,3,.04),T('#f4f0ec'),[s*.12,-.125,.32],[0,0,-s*.28]),P.head);
 const W=.33*1.3+.03;[['#2f55c8',-.075],['#ffffff',0],['#e2402f',.075]].forEach(([c,d],i)=>{P.up.add(mesh(new THREE.BoxGeometry(1.06,.082,.02),T(c),[d*.6,.64-d*.8,.222+i*.008],[0,0,-.75]))});for(const s of[-1,1])P.ink(mesh(new THREE.ConeGeometry(.08,.14,14),T('#e2504a'),[s*.07,1.05,.25],[0,0,s*PI/2]),P.up);return P}
function mkMamie(){const P=person({skin:'#f7cfb2',body:'#a77bc9',dress:true,shoes:'#6f4aa0',pants:'#f2dfd0',brow:'#cfc6d6',iris:'#5b7f9a',leg:.26,s:.98});hairCap(P,'#f4eff6',0,0,'court');P.ink(mesh(new RB(.34,.28,.34,4,.12),T('#f4eff6'),[0,.56,-.1]),P.head);
 for(const s of[-1,1])P.head.add(mesh(new THREE.TorusGeometry(.128,.016,8,28),T('#d9584a'),[s*.165,.03,.325]));P.head.add(mesh(new RB(.08,.022,.02,2,.008),T('#d9584a'),[0,.04,.325]));P.ink(mesh(new RB(.44,.5,.03,2,.015),T('#fff6e6'),[0,.42,.225]),P.up);P.ink(mesh(new RB(.6,.13,.5,3,.06),T('#f3b13f'),[0,.86,0]),P.up);return P}
