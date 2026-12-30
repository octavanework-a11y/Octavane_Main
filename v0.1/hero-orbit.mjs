export const ORBIT_STEP=Math.PI/2;
export function orbitTarget(index,current){const desired=-index*ORBIT_STEP;return current+Math.atan2(Math.sin(desired-current),Math.cos(desired-current));}
export function heroOrbitPose(index,rotation,width,height,compact=false){
 const angle=Math.PI/2+index*ORBIT_STEP+rotation;
 const depth=(Math.sin(angle)+1)/2;
 const radiusX=width*(compact?.20:.14),radiusY=height*(compact?.12:.20);
 return {x:Math.cos(angle)*radiusX*(1+.16*Math.sin(angle))+Math.sin(angle*2)*radiusX*.16,y:Math.sin(angle)*radiusY*(.82+.20*Math.cos(angle))-Math.cos(angle*2)*radiusY*.14,scale:.62+depth*.48,rotate:Math.cos(angle)*-7,z:Math.round(10+depth*20)};
}
