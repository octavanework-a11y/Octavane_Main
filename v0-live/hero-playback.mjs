import {clamp,mix} from './motion-model.mjs';
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
export const HERO_DURATION=3200;
/** One complete handoff per visit. The gallery never belongs to this timeline. */
export function heroFrame(elapsed){
  const time=Math.max(0,elapsed);
  return{
    progress:time<=1050?mix(0,.14,ease(clamp(time/1050))):mix(.14,.29,ease(clamp((time-1050)/1300))),
    scroll:ease(clamp((time-2500)/700)),
    done:time>=HERO_DURATION,
  };
}
