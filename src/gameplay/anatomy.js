import * as T from 'three'
import {clamp,lerp,smoothstep as smooth} from '../core/math.js'

// Blend anatomical volumes before meshing. One surface runs from the ruff
// down the shoulder and haunches to the narrow bones above the toes.
function anatomy(x,y,f){
 const X=Math.abs(x)
 let field=2
 function combine(distance,k){
  const w=Math.max(0,k-Math.abs(field-distance))/k
  field=Math.min(field,distance)-k*w*w*.25
 }
 function mass(cx,cy,cf,w,h,l,angle=0,blend=.045){
  const a=y-cy,b=f-cf,c=Math.cos(angle),s=Math.sin(angle)
  const xx=(X-cx)/w, yy=(a*c-b*s)/h,zz=(a*s+b*c)/l
  combine((Math.sqrt(xx*xx+yy*yy+zz*zz)-1)*Math.min(w,h,l),blend)
 }
 mass(0,.469,-.033,.112,.118,.31)
 mass(0,.452,.141,.133,.163,.199)
 mass(0,.472,-.235,.121,.127,.143)
 mass(0,.517,.301,.13,.138,.187,.44)
 mass(0,.548,.409,.119,.118,.115,.28)
 mass(0,.572,.482,.112,.119,.124,.02,.031)
 mass(0,.566,.561,.078,.076,.071,-.05,.028)
 mass(0,.565,.624,.056,.042,.081,-.01,.024)
 for(const front of [true,false]){
  const r=front?.214:-.252
  if(front?f<0:f>0)continue
  mass(.083,.396,r,front?.062:.076,front?.136:.141,front?.076:.104,front?.15:-.2,.04)
  mass(.099,.312,r,.047,.069,front?.046:.057,.1,.029)
  mass(.099,.035,r+.009,.029,.026,.05,-.015,.016)
  const rad=front?.024:.025
  let width=rad+.008*smooth(.18,.303,y)-.005*(1-smooth(.05,.15,y))
  width+=.004*Math.exp(-((y-.136)**2)*1500)
  combine(Math.hypot(X-.099,y-clamp(y,.031,.311),(f-r)*.88)-width,.028)
 }
 return field
}

// Surface nets. A cell crossing the skin gets one vertex at the mean of its
// edge crossings. Adjacent cells around each crossing form one quad.
function surface(){
 const size=.012, nx=35,ny=64,nz=100,area=nx*ny
 const a=new Float32Array(area*nz),ids=new Int32Array(a.length)
 const verts=[],faces=[],axis=[1,nx,area]
 for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)
  a[i+j*nx+k*area]=anatomy((i-17)*size,(j-2)*size,(k-34)*size)
 const corners=[0,1,nx,nx+1,area,area+1,area+nx,area+nx+1]
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
  const p=i+j*nx+k*area
  let bits=0
  for(let c=0;c<8;c++)if(a[p+corners[c]]<0)bits|=1<<c
  if(!bits||bits===255)continue
  const mean=[0,0,0];let count=0
  for(let c=0;c<8;c++)for(let d=0;d<3;d++){
   if(c&(1<<d))continue
   const index=p+corners[c],v=a[index],b=a[index+axis[d]]
   if((v<0)===(b<0))continue
   count++
   for(let m=0;m<3;m++)mean[m]+=d===m?v/(v-b):(c>>m)&1
  }
  const v=ids[p]=verts.length
  verts.push([(i-17+mean[0]/count)*size,(j-2+mean[1]/count)*size,(k-34+mean[2]/count)*size])
  for(let d=0;d<3;d++){
   if((a[p]<0)===(a[p+axis[d]]<0))continue
   const u=axis[(d+1)%3],w=axis[(d+2)%3],b=ids[p-u],c=ids[p-u-w],e=ids[p-w]
   if(a[p]<0)faces.push(v,e,c,v,c,b)
   else faces.push(v,b,c,v,c,e)
  }
 }
 return {verts,faces}
}
const rest=surface()

export function torso(g,tint,id){
 const geometry=new T.BufferGeometry(),col=[],uvw=[]
 const weights=rest.verts.map(([x,y,f])=>{
  const front=f>0,side=x>0?1:-1
  const hue=.029*Math.sin(f*21+id)+.014*Math.sin(y*59+f*37)+.029*Math.cos(f*9)
  let saddle=smooth(.35,.503,y+hue+(f<-.14?.024:0)-Math.max(0,f-.24)*.38)
  if(f>.35){
   const cap=smooth(.538,.606,y-.018*Math.cos(f*56))*(1-smooth(.546,.613,f))
   const blaze=(1-smooth(.008,.025,Math.abs(x)))*smooth(.46,.548,f)
   const cheek=smooth(.537,.572,y)*(1-smooth(.58,.61,y))*smooth(.53,.568,f)
   saddle=lerp(saddle,clamp(cap-blaze+cheek*.42,0,1),smooth(.35,.46,f))
  }
  col.push(...tint(saddle,.48+.27*Math.sin(f*106+18*y)).toArray())
  uvw.push(x,y,f)
  const anchor=front?.214:-.252,delta=f-anchor
  const limb=(1-smooth(.303,.502,y))*smooth(.043,.105,Math.abs(x))*(1-smooth(.064,.126,Math.abs(delta)))
  const blend=lerp(1,limb,smooth(.23,.346,y))
  return {x,y,f,delta,blend,front,side,leg:(front?0:2)+(x>0?1:0),
   core:smooth(-.25,.214,f),head:smooth(.25,.467,f),spine:Math.exp(-((f+.029)**2)*53)}
 })
 const pos=new T.BufferAttribute(new Float32Array(col.length),3).setUsage(T.DynamicDrawUsage)
 geometry.setIndex(rest.faces);geometry.setAttribute('position',pos)
 geometry.setAttribute('color',new T.Float32BufferAttribute(col,3))
 geometry.setAttribute('rest',new T.Float32BufferAttribute(uvw,3))
 const mat=new T.MeshLambertMaterial({vertexColors:true})
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec3 rest;varying vec3 lay;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n lay=rest;')
  shader.fragmentShader=`
  varying vec3 lay;
  float strand(vec2 p){
   vec3 q=fract(floor(p).xyx*.1031);
   q+=dot(q,q.yzx+33.33);
   return fract((q.x+q.y)*q.z);
  }
  `+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 p=vec2(lay.z,lay.y-.16*lay.z+abs(lay.x)*.37);
   p.y+=sin(lay.z*27.+p.y*31.)*.0035;
   p=mix(p,p.yx,smoothstep(.0,.22,.39-lay.y));
   float aa=1.-smoothstep(.0015,.009,fwidth(p.y));
   float detail=strand(p*vec2(107.,890.))*.61+strand(p*vec2(179.,440.))*.39;
   diffuseColor.rgb*=.96+.56*aa*(detail-.46);
   diffuseColor.rgb+=aa*detail*.029;
  `)
 }
 const mesh=new T.Mesh(geometry,mat);mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;g.add(mesh)
 return (hip,chest,arch,stretch,headY,headF,yaw,limbs,pitch)=>{
  for(let i=0;i<weights.length;i++){
   const w=weights[i]
   const head=w.head
   let f=w.f+(w.core*2-1)*stretch+head*(headF-.474-stretch)
   let y=w.y+lerp(hip-.459,chest-.466,w.core)+w.spine*arch+head*(headY-chest-.097)
   let x=w.x+yaw*head
   if(head>0){
    const px=w.f-.474,py=w.y-.563
    f+=head*(px*(Math.cos(pitch)-1)-py*Math.sin(pitch))
    y+=head*(px*Math.sin(pitch)+py*(Math.cos(pitch)-1))
   }
   if(w.blend>0){
    const path=limbs[w.leg]
    const index=w.y>.319?0:w.y>.135?1:2
    const a=path[index],b=path[index+1]
    const u=clamp((a[3]-w.y)/(a[3]-b[3]),0,1)
    const tilt=lerp(a[4],b[4],u)
    const round=u*(1-u)*.083
    const h1=index===0?0:round*(path[index-1][0]-a[0])
    const h2=index===2?0:round*(path[index+2][0]-b[0])
    const delta=w.delta
    const pawWeight=1-smooth(.033,.087,w.y)
    const tip=path[3],roll=tip[5]
    f=lerp(f,lerp(a[0],b[0],u)+delta*Math.cos(tilt)+h1+h2,w.blend)
    y=lerp(y,lerp(a[1],b[1],u)-delta*Math.sin(tilt),w.blend)
    if(pawWeight>0){
     f=lerp(f,tip[0]+delta*Math.cos(roll)-(w.y-.033)*Math.sin(roll),pawWeight)
     y=lerp(y,tip[1]+delta*Math.sin(roll)+(w.y-.033)*Math.cos(roll),pawWeight)
    }
    x+=w.blend*(lerp(a[2],b[2],u)-w.side*.099)
   }
   pos.setXYZ(i,x,y,-f)
  }
  pos.needsUpdate=true;geometry.computeVertexNormals()
 }
}
