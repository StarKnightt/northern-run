import * as T from 'three'
import {V,mistTexture} from './model.js'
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
 const shadows=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x05132e,map:mistTexture(),transparent:true,opacity:.73,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-1}),128)
 shadows.frustumCulled=false
 scene.add(shadows)
 const tmp=new T.Object3D(),v=V()
 const points=new T.Points(geo,m);points.frustumCulled=false;points.renderOrder=10;scene.add(points)
 return (s,dogs)=>{
  m.uniforms.pixels.value=innerHeight*Math.min(devicePixelRatio,2)
  let j=0,mark=0
  const shadow=(x,d,w,l,angle)=>{
   tmp.position.set(x,ground(x,d)+.009,-d)
   tmp.rotation.set(Math.atan((base(d+.4)-base(d-.4))/.8),angle,0,'YXZ')
   tmp.scale.set(w,1,l)
   tmp.updateMatrix();shadows.setMatrixAt(mark++,tmp.matrix)
  }
  const t=s.clock,d=s.d,x=s.at(0).x
  const add=(x,y,z,size,a)=>{pos.setXYZ(j,x,y,z);dim.setXY(j++,size,a)}
  for(const dog of dogs){
   const p=dog.g.position,ang=dog.g.rotation.y
   shadow(p.x,-p.z,.81,1.53,ang)
   for(const leg of dog.legs){
    leg.paw.getWorldPosition(v)
    if(v.y<base(-v.z)+.125)shadow(v.x,-v.z,.18,.29,ang)
   }
  }
  shadow(x,d+.41,1.26,3.2,s.angle(0))
  for(let k of [-1,1])shadow(x+k*.325,d+.18,.20,3.88,s.angle(0))
  for(let a=7;a>=-3;a-=.31){
   const p=s.at(a)
   for(let k of [-1,1])shadow(p.x+k*(.43+.085*Math.sin(p.s*7.4)),p.d,.096,.162,s.angle(a))
  }
  shadows.count=mark;shadows.instanceMatrix.needsUpdate=true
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
    add(mouth.x+(b-.66)*age*.38+Math.sin(g.rotation.y)*z,mouth.y+age*(c*.28+.13),mouth.z+z*Math.cos(g.rotation.y)-.075,.094+.48*age,breath*(1-age)*.17)
   }
   for(let k=0;k<113;k++){
    const [a,b,c,h,q]=array.subarray(j*5,j*5+5)
    const age=mod(t*2.7+a,1),z=age*.42*speed+.18
    add(g.position.x+Math.sin(g.rotation.y)*z+(b-.5)*(.29+.48*age),g.position.y+.04+age*(1-age)*c*.82,g.position.z+Math.cos(g.rotation.y)*z,q<.69?.011:.139+age*.22,(1-age)*h*.094*speed/7)
   }
  }
  for(let k=0;k<445;k++){
   const [a,b,c,h,q]=array.subarray(j*5,j*5+5)
   const age=mod(t*2.6+a,1),z=age*.44*speed+.24
   add(x+Math.sin(s.angle(0))*z+(k%2?1:-1)*(.332+age*b*.41),base(d)+.046+age*(1-age)*c*1.25,-d+Math.cos(s.angle(0))*z,q<.65?.019:.21+age*.41,h*(1-age)*.068*speed/7)
  }
  if(s.crash){
   for(let i=0;i<400;i++){
    const [a,b,c,r,q]=array.subarray(j*5,j*5+5)
    const age=Math.max(0,s.crash-.22*a)
    add(x+age*(b*5-2.5+s.side),base(d)+age*c*2.21,-d+(r-.5)*4*age,q*.41+age*.73,.029*Math.max(0,1-age*.77))
   }
  }
  geo.setDrawRange(0,j);pos.needsUpdate=true;dim.needsUpdate=true
 }
}
