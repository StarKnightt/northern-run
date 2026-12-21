import * as T from 'three'
import {TAU,mulberry32} from '../core/math.js'

// Rings use [forward, up, lateral, width radius, depth radius]. Each ring
// follows the local spine tangent, including the wrist and heel bends.
export function coat(parent,id){
 const random=mulberry32(345+id)
 const geometry=new T.BufferGeometry(),indices=[],paint=[],sections=[]
 const hairs=[],pigment=[],roots=[],directions=[]
 function loft(rings,sides,tint,count,length,flow=[0,-.25,.79]){
  const steps=rings===10?3:2
  const baseCount=rings
  rings=(rings-1)*steps+1
  const start=paint.length/3
  for(let i=0;i<rings;i++){
   for(let j=0;j<sides;j++){
    const a=j*TAU/sides
    const c=tint(i/steps,Math.sin(a),Math.cos(a),random())
    sections.push(i,j)
    paint.push(c.r,c.g,c.b)
    const k=start+i*sides+j,l=start+i*sides+(j+1)%sides
    if(i<rings-1)indices.push(k,k+sides,l,l,k+sides,l+sides)
   }
  }
  const facets=(rings-1)*sides*2
  for(let j=0;j<count;j++){
   const f=indices.length-3*(1+Math.floor(random()*facets)),ids=indices.slice(f,f+3)
   let a=random(),b=random()
   if(a+b>1){a=1-a;b=1-b}
   const weight=[a,b,1-a-b]
   const color=new T.Color(0)
   ids.forEach((v,i)=>color.add(new T.Color().fromArray(paint,v*3).multiplyScalar(weight[i])))
   color.multiplyScalar(.69+random()*.65)
   const len=length*(.46+.71*random()),width=.00079+random()*.00114
   const dx=flow[0]+(random()-.5)*.6,dy=flow[1]+(random()-.5)*.52,dz=flow[2]+(random()-.5)*.5
   for(let i=-1;i<=1;i++){
    hairs.push(...ids);roots.push(a,b,i*width)
    directions.push(dx,dy,dz,i===0?len:0)
    const k=1.04
    pigment.push(color.r*k,color.g*k,color.b*k)
   }
  }
  const ct=Float32Array.from({length:sides},(_,j)=>Math.cos(j*TAU/sides))
  const st=Float32Array.from({length:sides},(_,j)=>Math.sin(j*TAU/sides))
  return control=>{
   const path=[]
   for(let i=0;i<baseCount-1;i++){
    const A=control[Math.max(0,i-1)],B=control[i],C=control[i+1],D=control[Math.min(i+2,baseCount-1)]
    path.push(B)
    for(let j=1;j<steps;j++){
     const u=j/steps
     path.push(B.map((v,k)=>v+(C[k]-v)*u*u*(3-2*u)+.5*u*(1-u)*((C[k]-A[k])*(1-u)+(v-D[k])*u)))
    }
   }
   path.push(control.at(-1))
   for(let i=0;i<rings;i++){
    const [z,y,x,w,h]=path[i],A=path[Math.max(0,i-1)],B=path[Math.min(rings-1,i+1)]
    const dy=B[1]-A[1],dz=B[0]-A[0],scale=1/(Math.hypot(dy,dz)||1)
    for(let j=0;j<sides;j++){
     const k=start+i*sides+j
     pos.setXYZ(k,x+w*ct[j],y+h*st[j]*(baseCount===14?1:dz*scale),-z+h*st[j]*(baseCount===14?0:dy*scale))
    }
   }
  }
 }
 let pos,norm,texture
 function build(){
  pos=new T.BufferAttribute(new Float32Array(paint.length),3).setUsage(T.DynamicDrawUsage)
  geometry.setIndex(indices)
  geometry.setAttribute('position',pos)
  geometry.setAttribute('color',new T.Float32BufferAttribute(paint,3))
  const base=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  base.onBeforeCompile=shader=>{
   shader.vertexShader='attribute vec2 grainUV; varying vec2 vStrand;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vStrand=grainUV;')
   shader.fragmentShader=`
   varying vec2 vStrand;
   float thread(vec2 p){
    vec2 q=floor(p);
    vec3 h=fract(q.xyx*vec3(.1031,.1030,.0973));
    h+=dot(h,h.yzx+33.33);
    return fract((h.x+h.y)*h.z);
   }
   `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 uvv=vStrand*vec2(3.5,27.);
    uvv.y+=sin(uvv.x*.68+uvv.y*.034)*1.4;
    float fade=1.-smoothstep(.8,4.,fwidth(uvv.y));
    float hair=thread(uvv)*.56+thread(uvv*vec2(1.6,.47))*.44;
    diffuseColor.rgb*=1.+fade*(hair-.5)*.7;
    diffuseColor.rgb+=vec3(.022)*hair;
   `)
  }
  geometry.setAttribute('grainUV',new T.Float32BufferAttribute(sections,2))
  const skin=new T.Mesh(geometry,base)
  skin.castShadow=true;skin.receiveShadow=true;skin.frustumCulled=false;parent.add(skin)
  const fur=new T.BufferGeometry()
  fur.setAttribute('position',new T.Float32BufferAttribute(hairs,3))
  fur.setAttribute('root',new T.Float32BufferAttribute(roots,3))
  fur.setAttribute('flow',new T.Float32BufferAttribute(directions,4))
  fur.setAttribute('color',new T.Float32BufferAttribute(pigment,3))
  const height=Math.ceil(pos.count/256)
  texture=new T.DataTexture(new Float32Array(512*height*4),512,height,T.RGBAFormat,T.FloatType)
  const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.37,depthWrite:false})
  m.forceSinglePass=true
  m.onBeforeCompile=shader=>{
   shader.uniforms.body={value:texture}
   shader.vertexShader=`
   uniform sampler2D body;
   attribute vec3 root;
   attribute vec4 flow;
   vec3 lookup(float f,int n){int j=int(f);return texelFetch(body,ivec2((j%256)*2+n,j/256),0).xyz;}
   vec3 sampleCoat(int ix){return lookup(position.x,ix)*root.x+lookup(position.y,ix)*root.y+lookup(position.z,ix)*(1.-root.x-root.y);}
   `+shader.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=normalize(sampleCoat(1));')
   .replace('#include <begin_vertex>',`
    vec3 line=normalize(flow.xyz+.49*objectNormal);
    vec3 crossDir=normalize(cross(line, vec3(.03,.92,.44)));
    vec3 transformed=sampleCoat(0)+crossDir*root.z+line*flow.w+objectNormal*(.0007+flow.w*.05);
   `)
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight+=diffuseColor.rgb*vec3(.006,.009,.012);\n #include <opaque_fragment>').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal*=faceDirection;')
  }
  const mesh=new T.Mesh(fur,m);mesh.frustumCulled=false;mesh.receiveShadow=false;parent.add(mesh)
 }
 function update(){
  pos.needsUpdate=true;geometry.computeVertexNormals()
  norm=geometry.attributes.normal
  const data=texture.image.data
  for(let i=0;i<pos.count;i++){
   const j=i*8,k=i*3
   data[j]=pos.array[k];data[j+1]=pos.array[k+1];data[j+2]=pos.array[k+2]
   data[j+4]=norm.array[k];data[j+5]=norm.array[k+1];data[j+6]=norm.array[k+2]
  }
  texture.needsUpdate=true
 }
 return {loft,build,update}
}
