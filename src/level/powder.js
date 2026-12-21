import * as T from 'three'
import {V} from './model.js'
import {mulberry32,TAU} from '../core/math.js'
import {base,ground} from './trail.js'

export function powder(scene){
 const random=mulberry32(5571),num=4100
 const array=Float32Array.from({length:num*5},random)
 const geo=new T.BufferGeometry()
 const pos=new T.BufferAttribute(new Float32Array(num*3),3),dim=new T.BufferAttribute(new Float32Array(num*2),2)
 geo.setAttribute('position',pos);geo.setAttribute('dim',dim)
 const m=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{pixels:{value:innerHeight}},
  vertexShader:`
   attribute vec2 dim; uniform float pixels; varying float power;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*p;
    power=dim.y*smoothstep(.16,.9,-p.z);
    gl_PointSize=clamp(dim.x*pixels*projectionMatrix[1][1]/(-2.*p.z),1.,pixels*.45);
   }`,
  fragmentShader:`
   varying float power;
   void main(){
    float d=length(gl_PointCoord-.5);
    gl_FragColor=vec4(.71,.85,1.,power*pow(max(0.,1.-d*d*4.),3.));
   }`
 })
 const points=new T.Points(geo,m);points.frustumCulled=false;points.renderOrder=10;scene.add(points)
 return (s,dogs)=>{
  m.uniforms.pixels.value=innerHeight*Math.min(devicePixelRatio,2)
  let j=0
  const t=s.clock,d=s.d,x=s.at(0).x
  const add=(x,y,z,size,a)=>{pos.setXYZ(j,x,y,z);dim.setXY(j++,size,a)}
  const mod=(a,b)=>a-Math.floor(a/b)*b
  for(;j<2350;){
   const [a,b,c,r,q]=array.subarray(j*5,j*5+5)
   const X=mod(23*a+x*.0+t*.71-x,23)-11.5+x
   const D=mod(29*b-d+.21*t,29)-7+d
   const u=D-d,dx=X-x
   const y=base(D)+mod(c*6-t*(.34+r*.31),6)
   const lit=Math.max(0,1-Math.abs(dx-s.at(Math.min(u,7)).x+x)/(u*.49+.15))*(u>0&&u<12?1:0)
   add(X+.25*Math.sin(t+q*19),y,-D,.007+q*.022,.14+.25*q+lit*.82)
  }
  const speed=s.crash?0:s.speed
  for(let i=0;i<6;i++){
   const {mouth,g}=dogs[i]
   for(let k=0;k<33;k++){
    const [a,b,c,h]=array.subarray(j*5,j*5+4)
    const age=mod(t*2.18+a,1),breath=.56+.44*Math.sin(t*14+i*4-age*2.4)
    const z=age*.38*speed
    add(mouth.x+(b-.66)*age*.38+Math.sin(g.rotation.y)*z,mouth.y+age*(c*.28+.13),mouth.z+z*Math.cos(g.rotation.y)-.075,.074+.39*age,breath*(1-age)*.129)
   }
   for(let k=0;k<113;k++){
    const [a,b,c,h,q]=array.subarray(j*5,j*5+5)
    const age=mod(t*2.7+a,1),z=age*.42*speed+.18
    add(g.position.x+Math.sin(g.rotation.y)*z+(b-.5)*(.29+.48*age),g.position.y+.04+age*(1-age)*c*.82,g.position.z+Math.cos(g.rotation.y)*z,q<.73?.015:.064+age*.116,(1-age)*h*.34*speed/7)
   }
  }
  for(let k=0;k<445;k++){
   const [a,b,c,h,q]=array.subarray(j*5,j*5+5)
   const age=mod(t*2.6+a,1),z=age*.44*speed+.24
   add(x+Math.sin(s.angle(0))*z+(k%2?1:-1)*(.332+age*b*.41),base(d)+.046+age*(1-age)*c*1.25,-d+Math.cos(s.angle(0))*z,q<.65?.019:.15+age*.3,h*(1-age)*.29*speed/7)
  }
  if(s.crash){
   for(let i=0;i<400;i++){
    const [a,b,c,r,q]=array.subarray(j*5,j*5+5)
    const age=Math.max(0,s.crash-.22*a)
    add(x+age*(b*5-2.5+s.side),base(d)+age*c*2.21,-d+(r-.5)*4*age,q*.55+age,.27*Math.max(0,1-age*.69))
   }
  }
  geo.setDrawRange(0,j);pos.needsUpdate=true;dim.needsUpdate=true
 }
}
