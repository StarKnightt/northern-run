import {boughs} from './boughs.js'
import * as T from 'three'
import {trees,ground,center,ice,forest,n,fbm,ridged} from './trail.js'
import {mulberry32,TAU} from '../core/math.js'

// Project shaded sprigs in back-to-front order into reusable alpha cutouts.
function spruce(seed){
 const rand=mulberry32(seed+700),canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=1024
 const g=canvas.getContext('2d')
 g.lineCap='round'
 function stroke(x,y,a,b,w,c){
  g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()
 }
 const branches=[]
 const dropFactor=.15+.56*rand(),load=.54+.45*rand();for(let i=0;i<255;i++){
  const y=13+915*rand(),ang=i*2.4+rand()*.47
  const L=(.65+.36*rand())*(12+225*(y/965)**.77)
  branches.push({y,z:Math.cos(ang)*L,x:Math.sin(ang)*L,drop:L*(dropFactor+.41*rand())})
 }
 branches.sort((a,b)=>a.z-b.z)
 let trunk=false
 for(const {x,y,z,drop} of branches){
  if(!trunk&&z>0){
   for(let j=0;j<9;j++)stroke(256-j*.33,10,256-j,1024,3+j*.78,j%2?'#5a4a49':'#362a2c')
   trunk=true
  }
  let px=256,py=y
  const shade=.35+.34*(z/240+.6)+rand()*.26
  const snowy=rand()<load
  for(let j=0;j<12;j++){
   const u=(j+1)/12,bx=256+x*u,by=y+drop*(u+.18*Math.sin(u*3.5))-.065*z*u
   const l=10+18*(1-u)+rand()*13
   stroke(px,py,bx,by,6*(1-u)+1,'#293432')
   for(let h=0;h<10;h++){
    const dx=(rand()-.5)*l*1.6+x*.06,dy=l*(rand()-.16)
    stroke(bx,by,bx+dx,by+dy,1+rand()*3,h%2?'#213734':'#162829')
   }
   if(snowy&&rand()>.095){
    const c=Math.min(242,Math.floor((139+rand()*94)*shade*(.78+.3*u)))
    stroke(px,py+1,bx,by+2,5+15*rand(),'#465664')
    stroke(px,py-3,bx,by-4,5+15*rand(),'rgb('+c+','+(c+6)+','+(c+13)+')')
    for(let k=0;k<6;k++)stroke(bx,by-4,bx+rand()*13-6,by-8+rand()*14,1+rand()*8,'rgb('+c+','+(c+6)+','+(c+13)+')')
   }
   px=bx;py=by
  }
 }
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}
function ridges(scene){
 const geo=new T.PlaneGeometry(1,1,1024,75),p=geo.attributes.position
 for(let i=0;i<p.count;i++){
  const a=p.getX(i)*TAU, r=590+440*p.getY(i)
  const x=r*Math.sin(a),z=r*Math.cos(a)
  const h=(39+68*ridged(x*.0026,z*.0026,7)+52*fbm(x*.005,z*.005,6))*Math.sin((r-370)*Math.PI/440)-10
  p.setXYZ(i,x,h,z)
 }
 geo.computeVertexNormals()
 const normal=geo.attributes.normal,color=[]
 for(let i=0;i<p.count;i++){
  const shade=.37+Math.max(0,.42*normal.getZ(i)-.68*normal.getX(i)+Math.abs(normal.getY(i))*.47)
  const c=new T.Color(0x182439).lerp(new T.Color(0x435a78),shade*(.36+.6*Math.abs(normal.getY(i))))
  color.push(c.r,c.g,c.b)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
 const peaks=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,fog:false,side:T.DoubleSide}))
 scene.add(peaks)
 return peaks
}
export function pinewoods(scene){
 const close=boughs(scene),peaks=ridges(scene),r=mulberry32(170)
 const obj=new T.Object3D(),patches=[]
 const blade=new T.PlaneGeometry(1,1).translate(0,.5,0)
 for(let k=0;k<9;k++){
  const tex=spruce(k),m=new T.MeshLambertMaterial({map:tex,alphaTest:.38,alphaToCoverage:true,side:T.DoubleSide})
  const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:tex,alphaTest:.47,side:T.DoubleSide})
  for(let start=-80;start<650;start+=46){
   const batch=trees.filter(t=>Math.floor(t.r*9)===k&&t.d>=start&&t.d<start+46)
   if(!batch.length)continue
   const mesh=new T.InstancedMesh(blade,m,batch.length*3)
   mesh.customDepthMaterial=depth
   let j=0
   for(const {x,d,h} of batch){
    const rad=r()*TAU,tilt=(r()-.5)*.13,w=h*(.255+r()*.36)*(Math.abs(x-center(d))<14?.79:1)
    obj.position.set(x,ground(x,d)-.15,-d)
    for(let l=0;l<3;l++){
     obj.scale.set(w,h,1);obj.rotation.set(tilt*.5,rad+l*Math.PI/3,tilt,'ZXY')
     obj.updateMatrix();mesh.setMatrixAt(j,obj.matrix)
     mesh.setColorAt(j++,new T.Color(.63+r()*.5,.75+r()*.36,.82+r()*.32))
    }
   }
   scene.add(mesh);patches.push({mesh,d:start+23})
  }
 }
 const positions=[],colors=[]
 for(let i=0;i<4300;i++){
  const d=r()*629-48,x=center(d)+(r()>.5?-1:1)*(2.9+r()**2*27)
  if(ice(d)>.2||d>534&&Math.abs(x)<8||n(x*.3,d*.21)<-.16)continue
  const h=.082+.24*r()**2
  for(let j=0;j<14;j++){
   const X=x+r()-.5,D=d+r()-.5,y=ground(X,D)-.06,H=h*(.45+.61*r())
   const bx=X+(r()-.6)*H,bz=-D+(r()-.5)*H
   positions.push(X-.004,y,-D,X+.004,y,-D,bx,y+H,bz)
   colors.push(.17,.174,.18,.29,.25,.24,.68,.64,.63)
  }
 }
 const grass=new T.BufferGeometry()
 grass.setAttribute('position',new T.Float32BufferAttribute(positions,3));grass.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 scene.add(new T.Mesh(grass,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})))
 return (s,camera)=>{
  close(s)
  peaks.position.set(camera.position.x,0,camera.position.z)
  for(const {mesh,d} of patches){mesh.visible=Math.abs(d-s.d)<248;mesh.castShadow=Math.abs(d-s.d)<52}
 }
}
