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
 mass(0,.51,.301,.125,.13,.187,.44)
 mass(0,.548,.409,.107,.112,.146,.28)
 mass(0,.58,.511,.115,.12,.132,.02,.031)
 mass(0,.571,.584,.084,.066,.078,-.05,.028)
 mass(0,.57,.645,.062,.052,.087,-.01,.024)
 for(const front of [true,false]){
  const r=front?.214:-.252
  if(front?f<0:f>0)continue
  mass(.083,.396,r,front?.062:.076,front?.136:.141,front?.076:.104,front?.15:-.2,.04)
  mass(.099,.312,r,.047,.069,front?.046:.057,.1,.029)
  mass(.099,.033,r+.014,.028,.022,.053,-.015,.016)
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
 const size=.014, nx=32,ny=56,nz=89,area=nx*ny
 const a=new Float32Array(area*nz),ids=new Int32Array(a.length)
 const verts=[],faces=[],axis=[1,nx,area]
 for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)
  a[i+j*nx+k*area]=anatomy((i-15)*size,(j-2)*size,(k-30)*size)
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
  verts.push([(i-15+mean[0]/count)*size,(j-2+mean[1]/count)*size,(k-30+mean[2]/count)*size])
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
   const cap=smooth(.554,.62,y-.018*Math.cos(f*56))*(1-smooth(.58,.641,f))
   const blaze=(1-smooth(.008,.025,Math.abs(x)))*smooth(.49,.566,f)
   const cheek=smooth(.537,.572,y)*(1-smooth(.58,.61,y))*smooth(.55,.594,f)
   saddle=lerp(saddle,clamp(cap-blaze+cheek*.58-.7*Math.exp(-((f-.565)**2+(y-.631)**2)*1750),0,1),smooth(.35,.46,f))
  }
  col.push(...tint(saddle,.48+.27*Math.sin(f*106+18*y)).toArray())
  uvw.push(x,y,f)
  const anchor=front?.214:-.252,delta=f-anchor
  const limb=(1-smooth(.284,.505,y))*smooth(.032,.11,Math.abs(x))*(1-smooth(.077,.134,Math.abs(delta)))
  const blend=lerp(1,limb,smooth(.225,.353,y))
  // Integrate weights over a small interval so a crease rounds over the
  // joint instead of hinging every vertex at the same cross-section.
  const joint=[0,0,0,0],root=front?.466:.459
  if(blend>0)for(let l=-3;l<=3;l++){
   const h=y+l*(y>.24?.024:.0115)
   const index=h>.319?0:h>.135?1:2
   const a=[root,.319,.135][index],b=[.319,.135,.027][index]
   const u=clamp((a-h)/(a-b),0,1)
   joint[index]+=(1-u)/7
   joint[index+1]+=u/7
  }
  return {x,y,f,delta,blend,leg:(front?0:2)+(x>0?1:0),w0:joint[0],w1:joint[1],w2:joint[2],w3:joint[3],
   side:side*.099,paw:1-smooth(.04,.085,y),core:smooth(-.25,.214,f),head:smooth(.245,.483,f),spine:Math.exp(-((f+.029)**2)*56)}
 })
 const pos=new T.BufferAttribute(new Float32Array(col.length),3).setUsage(T.DynamicDrawUsage)
 geometry.setIndex(rest.faces);geometry.setAttribute('position',pos)
 geometry.setAttribute('color',new T.Float32BufferAttribute(col,3))
 geometry.setAttribute('rest',new T.Float32BufferAttribute(uvw,3))
 const mat=new T.MeshLambertMaterial({vertexColors:true})
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec3 rest;varying vec3 lay;varying float shell;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n lay=rest; shell=float(gl_InstanceID); float len=.00074+.00154*smoothstep(.23,.38,rest.y)*(1.-smoothstep(.49,.66,rest.z)); transformed+=len*shell*(normal+vec3(0.,-.27,.59));')
  shader.fragmentShader=`
  varying vec3 lay;varying float shell;
  float strand(vec2 p){
   vec3 q=fract(floor(p).xyx*.1031);
   q+=dot(q,q.yzx+33.33);
   return fract((q.x+q.y)*q.z);
  }
  `+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 p=vec2(lay.z,lay.y-.16*lay.z+abs(lay.x)*.37);
   p.y+=sin(lay.z*27.+p.y*31.)*.0035+sin(lay.x*52.+p.x*19.)*.006;
   p=mix(p,p.yx,smoothstep(.0,.22,.39-lay.y));
   float aa=1.-smoothstep(.0015,.009,fwidth(p.y));
   float detail=strand(p*vec2(107.,890.))*.61+strand(p*vec2(179.,440.))*.39;
   if(shell>0.){
    float guard=strand((p+vec2(.001*shell,.0))*vec2(215.,972.))*.55+detail*.45;
    if(guard<.48+.09*shell)discard;
    diffuseColor.rgb*=.84+guard*.5;
   }
   diffuseColor.rgb*=.96+.7*aa*(detail-.46);
   diffuseColor.rgb+=aa*detail*.029;
  `)
 }
 // Three short coat layers soften the rim and carry the guard hairs
 // beyond the silhouette without interpolating between unrelated poses.
 const shells=new T.InstancedMesh(geometry,mat,4)
 const identity=new T.Matrix4()
 for(let i=0;i<4;i++)shells.setMatrixAt(i,identity)
 const mesh=shells;mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;g.add(mesh)
 return (hip,chest,arch,stretch,headY,headF,yaw,limbs,pitch)=>{
  const pc=Math.cos(pitch)-1,ps=Math.sin(pitch)
  for(const path of limbs){
   for(const a of path){
    a[6]=Math.cos(a[4])
    a[7]=Math.sin(a[4])
   }
   path[3][8]=Math.cos(path[3][5])
   path[3][9]=Math.sin(path[3][5])
  }
  const p=pos.array
  for(let i=0,j=0;i<weights.length;i++,j+=3){
   const w=weights[i],head=w.head
   let f=w.f+(w.core*2-1)*stretch+head*(headF-.474-stretch)
   let y=w.y+hip-.459+(chest-hip-.007)*w.core+w.spine*arch+head*(headY-chest-.097)
   let x=w.x+yaw*head
   if(head>0){
    const px=w.f-.474,py=w.y-.563
    f+=head*(px*pc-py*ps)
    y+=head*(px*ps+py*pc)
   }
   if(w.blend>0){
    const path=limbs[w.leg],a=path[0],b=path[1],c=path[2],d=path[3]
    const {w0,w1,w2,w3,delta}=w
    const cos=w0*a[6]+w1*b[6]+w2*c[6]+w3*d[6]
    const sin=w0*a[7]+w1*b[7]+w2*c[7]+w3*d[7]
    f=lerp(f,w0*a[0]+w1*b[0]+w2*c[0]+w3*d[0]+delta*cos,w.blend)
    y=lerp(y,w0*a[1]+w1*b[1]+w2*c[1]+w3*d[1]-delta*sin,w.blend)
    if(w.paw>0){
     f=lerp(f,d[0]+delta*d[8]-(w.y-.033)*d[9],w.paw)
     y=lerp(y,d[1]+delta*d[9]+(w.y-.033)*d[8],w.paw)
    }
    x+=w.blend*(w0*a[2]+w1*b[2]+w2*c[2]+w3*d[2]-w.side)
   }
   p[j]=x;p[j+1]=y;p[j+2]=-f
  }
  pos.needsUpdate=true;geometry.computeVertexNormals()
 }
}
