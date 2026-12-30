export const STATEMENT_END=.95;
export const STATEMENT_BEATS=Object.freeze([0,.205,.61,.78,STATEMENT_END]);
export function nextStatementBeat(current,direction){
 if(!Number.isFinite(current)||!Number.isFinite(direction)||direction===0)return undefined;
 const ordered=direction>0?STATEMENT_BEATS:[...STATEMENT_BEATS].reverse();
 return ordered.find(beat=>direction>0?beat>current+.012:beat<current-.012);
}
export function statementScrollFrame(elapsed,duration){
 const progress=Math.max(0,Math.min(1,(Number.isFinite(elapsed)?elapsed:0)/Math.max(1,duration)));
 return {progress,eased:progress*progress*(3-2*progress)};
}
