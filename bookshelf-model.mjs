import {clamp} from './motion-model.mjs';
export const wrapShelf=(value,count)=>((value+count/2)%count+count)%count-count/2;
const smooth=value=>{const t=clamp(value);return t*t*(3-2*t);};
/** One featured volume opens; the other projects remain physical spines. */
export function bookPose(index,cursor,{height,spine,depth,gap},count){
  const relative=wrapShelf(index-cursor,count);
  const opening=smooth(1-Math.abs(relative));
  const pull=smooth(opening*2.15),turn=smooth((opening-.25)/.75);
  const spread=Math.abs(relative)<1?(relative+Math.sin(Math.PI*relative)/Math.PI)/2:Math.sign(relative)*.5;
  return {relative,turn,pull,x:relative*(spine+gap)+(depth-spine+gap*1.6)*spread,y:-turn*height*.025,z:pull*height*.23,rotateY:-90*turn,rotateZ:-2*turn};
}
