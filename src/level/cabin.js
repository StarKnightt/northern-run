import * as T from 'three'
import {group,part,pole,box,bake,glow,oval} from './model.js'
import {mulberry32} from '../core/math.js'

export function lodge(scene){
 const g=group(scene,-.9,0,-564),r=mulberry32(472)
 g.rotation.y=-.31
 const pulse=[],snow=0xe1ebff,wood=0x76472e
 function lantern(x,y,z,w,light){
  const m=new T.PointLight(0xff852c,w,light,2)
  m.position.set(x,y,z);g.add(m)
  pulse.push([m,w])
 }
 for(let i=0;i<24;i++){
  const y=i*.224+.08,w=3.54-Math.max(0,i-13)*.345
  for(const k of [-1,1]){
   const a=0x644330+[0,0x100700,0x160f03,0x0a0302][i%4]
   pole(g,a,[-w,y,k*2.92],[w,y,k*2.92],.133+.016*r(),.131+.01*r(),12)
   if(i<14)pole(g,a,[k*3.12,y,-3.22],[k*3.12,y,3.25],.135,.135,12)
  }
 }
 for(const k of [-1,1]){
  const roof=group(g,k*1.98,4.07,.41)
  roof.rotation.z=-k*.58
  box(roof,0x42291a,0,0,0,4.86,.21,8.55)
  box(roof,snow,0,.212,0,4.86,.26,8.59)
  for(let i=0;i<38;i++)oval(roof,snow,r()*4.8-2.4,.195,4.218,.18+r()*.27,.12+r()*.118,.151)
  for(let j=0;j<9;j++)pole(roof,0x553221,[-2.39,-.16,j-3.66],[2.39,-.16,j-3.66],.085)
  bake(roof)
  const x=k*1.86
  for(let j=0;j<6;j++){
   box(g,0x603124,x+k*(.565-.041*j),1.864,3.259,.043,1.25,.036)
  }
  pole(g,wood,[2.95*k,.06,4.19],[k*2.95,3.35,4.19],.126)
  pole(g,wood,[k*3,2.4,4.19],[k*2,3.91,4.19],.084)
  for(let i=0;i<10;i++)pole(g,wood,[k*(.95+i*.213),.37,4.21],[k*(.95+i*.213),1.15,4.21],.029)
  box(g,wood,x,1.16,4.21,2.27,.12,.16)
  box(g,snow,x,1.24,4.21,2.28,.065,.17)
  box(g,wood,x,1.83,3.12,1.45,1.45,.18)
  for(let j=0;j<3;j++)for(let h=0;h<2;h++){
   const m=new T.MeshBasicMaterial({color:new T.Color(2+r()*4,.42+r()*.64,.036+r()*.069),toneMapped:true})
   box(g,m,x+(j-1)*.438,1.82+(h-.5)*.664,3.23,.387,.594,.02)
  }
  box(g,snow,x,1.085,3.27,1.55,.08,.23)
  glow(g,0xff9029,x,1.86,3.46,4,.42)
  lantern(x,1.87,3.88,11,6)
  lantern(x,1.25,5.04,5.8,5)
 }
 box(g,0x3f2921,0,1.44,3.12,1.17,2.18,.21)
 for(let j=0;j<7;j++)box(g,wood,(j-3)*.146,1.44,3.24,.136,2.08,.036)
 box(g,0x563824,0,.22,3.48,6.73,.39,2.06)
 for(let j=0;j<3;j++){
  box(g,wood,0,.32-.116*j,4.67+.328*j,2,.14,.334)
  box(g,snow,0,.415-.116*j,4.67+.328*j,2.05,.067,.347)
 }
 box(g,0x615654,2.28,4.45,-.84,.69,2.95,.68)
 box(g,snow,2.28,5.94,-.84,.87,.16,.88)
 for(let j=0;j<44;j++){
  const x=3.9+r()*3,z=1+r()*2.9
  pole(g,wood,[x,.13,z],[x,.13+r()*.08,z+.64],.126)
 }
 bake(g)
 const smoke=Array.from({length:18},()=>glow(g,0xbaceff,0,0,0,1,.1))
 return s=>{
  g.visible=s.d>345
  for(const [l,v] of pulse)l.intensity=v*(1+.043*Math.sin(s.clock*4))
  smoke.forEach((q,i)=>{
   const a=(i/18+s.clock*.165)%1
   q.position.set(2.28-4*a*a,6+4*a,-.8+Math.sin(8*a)*.24)
   q.scale.setScalar(.47+3.2*a);q.material.opacity=.18*(1-a)
  })
 }
}
