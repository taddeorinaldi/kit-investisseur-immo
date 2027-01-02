/* coups de zoom secs au milieu des plans longs : [instant (temps neuf), fin, facteur] */
const ZOOMS=[[12.62,13.40,.80],[14.10,14.68,.84],[16.98,17.75,.86],[26.35,26.96,.92],[28.35,29.06,.88],[30.05,30.75,.84],[38.55,40,.82]];
function pose(tn){const t=Math.min(vieux(tn),44.40);poseV(t);
 if(t<Z[1]){const u=t;nuee.visible=true;nuee.position.set(PX+Math.sin(u*38)*.03,3.60+Math.sin(u*9)*.05,4.95);nuee.scale.setScalar(1.22+.05*Math.sin(u*31)*Math.exp(-u*3));nuee.rotation.z=Math.sin(u*12)*.05;cam.rotateX(.10)}   /* le nuage géant est là dès l'image 0 */
 const z=ZOOMS.find(q=>tn>=q[0]&&tn<q[1]);if(z){const v=tn-z[0];cam.fov*=z[2]*(1-.05*Math.exp(-v*14));cam.updateProjectionMatrix()}}
const flou=tn=>flouV(vieux(tn));
colonne.children.slice(0,10).forEach(c=>{c.scale.y*=.34;c.position.y*=.34});   /* l'eau sort du nuage, pas du ciel */
