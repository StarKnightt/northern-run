import {clamp,createNoise,mulberry32,smoothstep as smooth} from '../core/math.js'
export const {noise2:n,fbm,ridged}=createNoise(8938)
// Distances increase northward, towards negative world Z.
export const ice=d=>smooth(302,323,d)*(1-smooth(423,443,d))
export const forest=d=>1-smooth(124,176,d)+smooth(429,468,d)
export function center(d){
 d=Math.min(551,d)
 return (9*Math.sin(d*.038)+4.6*Math.sin(d*.072-1.38)+1.65*Math.cos(d*.117))*(1-.69*ice(d))*(1-smooth(514,550,d))
}
export const slope=d=>(center(d+.2)-center(d-.2))*2.5
export const base=d=>(1-ice(d))*(1.6+1.03*Math.cos(d*.039)+.45*Math.sin(d*.081))*(1-smooth(510,543,d))
export function ground(x,d){
 const a=Math.abs(x-center(d)), verge=smooth(2.3,5.4,a), shore=smooth(65,104,a)
 return base(d)+(1-ice(d)*(1-shore))*(verge*(.32+.23*n(x*.3,d*.24)+.13*n(x*.72,d*.67))
 +smooth(5,23,a)*(1.25+2*fbm(x*.045,d*.042))+smooth(19,120,a)*(6+9*fbm(x*.016,d*.014)))*(1-smooth(531,550,d)*(1-smooth(7,14,Math.abs(x))))
}
const random=mulberry32(131)
export const trees=[]
for(let i=0;i<9300;i++){
 const d=random()*720-76, a=3.6+Math.pow(random(),1.52)*124
 if(d>531&&d<578&&a<10||a<69&&ice(d)>.31)continue
 const x=center(d)+(random()<.5?1:-1)*a
 const grove=clamp(forest(d)*.92+.48*n(x*.065,d*.04)+.45*smooth(22,95,a),0,1)
 if(random()>grove||a<20&&forest(d)<.3)continue
 trees.push({x,d,h:(1.4+random()**1.4*10.6)*(.53+grove*.6),r:random()})
}
export const hazards=trees.filter(t=>Math.abs(t.x-center(t.d))<14)
