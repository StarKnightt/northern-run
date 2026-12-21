import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export const V=(...p)=>new T.Vector3(...p)
export function group(parent,x=0,y=0,z=0){
 const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
}
const mats=new Map()
export function part(parent,geo,color,x=0,y=0,z=0){
 if(!mats.has(color))mats.set(color,color.isMaterial?color:new T.MeshStandardMaterial({color,roughness:.87}))
 const m=new T.Mesh(geo,mats.get(color));m.position.set(x,y,z);parent.add(m)
 m.castShadow=true;m.receiveShadow=true
 return m
}
export function box(g,c,x,y,z,a,b,d){return part(g,new T.BoxGeometry(a,b,d),c,x,y,z)}
export function oval(g,c,x,y,z,a,b,d,segments=14){
 const geo=new T.SphereGeometry(1,segments,Math.max(7,segments>>1))
 return part(g,geo.scale(a,b,d),c,x,y,z)
}
export function pole(g,c,a,b,r,r2=r,n=9){
 const d=V(...b).sub(V(...a)),m=part(g,new T.CylinderGeometry(r2,r,d.length(),n),c,...V(...a).addScaledVector(d,.5).toArray())
 m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return m
}
export function pipe(g,c,points,r,n=18){
 return part(g,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),n,r,7,false),c)
}
// Bake fixed painted pieces to a single draw with vertex colors.
export function bake(g){
 const all=[]
 for(const m of [...g.children]){
  if(!m.isMesh||!m.material.isMeshStandardMaterial||m.material.map||m.material.vertexColors)continue
  m.updateMatrix()
  const geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry
  geo.applyMatrix4(m.matrix);geo.deleteAttribute('uv')
  const colors=new Float32Array(geo.attributes.position.count*3)
  for(let i=0;i<colors.length;i+=3)m.material.color.toArray(colors,i)
  geo.setAttribute('color',new T.BufferAttribute(colors,3));all.push(geo)
  g.remove(m)
 }
 if(all.length){
  const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.92})
  cloth.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 localPt;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n localPt=position;')
   shader.fragmentShader='varying vec3 localPt;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 thread=fract(floor(localPt*vec3(496.,512.,407.))*.1021);
    thread+=dot(thread,thread.yxz+33.33);
    float cloth=fract((thread.x+thread.y)*thread.z);
    float weave=sin(localPt.z*404.+3.4*sin(65.*localPt.y)+localPt.x*15.);
    diffuseColor.rgb*=.94+.26*(cloth-.5)+weave*.035;
   `)
  }
  part(g,mergeGeometries(all),cloth)
 }
}
export function mistTexture(){
 const c=document.createElement('canvas');c.width=c.height=128
 const g=c.getContext('2d'),f=g.createRadialGradient(64,64,0,64,64,64)
 for(const [v,a] of [[0,1],[.18,.58],[.52,.17],[1,0]])f.addColorStop(v,'rgba(255,255,255,'+a+')')
 g.fillStyle=f;g.fillRect(0,0,128,128);return new T.CanvasTexture(c)
}
const fog=mistTexture()
export function glow(g,c,x,y,z,r,opacity){
 const s=new T.Sprite(new T.SpriteMaterial({map:fog,color:c,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending}))
 s.position.set(x,y,z);s.scale.setScalar(r);g.add(s);return s
}
