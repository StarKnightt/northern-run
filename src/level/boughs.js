import * as T from 'three'
import {mulberry32,TAU} from '../core/math.js'
import {trees,ground,center} from './trail.js'

// Each close spruce has a trunk and a spiral of sagging boughs. The forks
// are distributed in depth so their overlap changes as the sled passes.
function tips(rand){
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=224
 const g=canvas.getContext('2d')
 g.lineCap='round'
 function mark(x,y,u,v,w,c){
  g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
 }
 for(let i=0;i<48;i++){
  const x=13+i*10,y=51+x*.16+16*Math.sin(x*.009)+rand()*18
  const length=(34+81*rand())*(1-i/63)
  mark(x-12,y-3,x+10,y,10,'#312e28')
  const end=x+length*.48
  mark(x,y,end,y+length,9,'#1c2d2c')
  for(let j=0;j<60;j++){
   const u=rand()*length
   mark(x+u*.48,y+u,x+u*.48+rand()*34-13,y+u+rand()*16,1.2+rand(),j%2?'#2c4044':'#273532')
  }
  if(rand()<.48){
   const w=12+rand()*31
   for(let k=0;k<25;k++){
    const u=k/25,sz=w*(1-u*u*.69)*(.87+.24*rand()),s=Math.floor(189+rand()*21-u*67)
    mark(x+u*length*.36,y+u*length*.65+7-w*.69,x+u*length*.36+3,y+u*length*.65+6-w*.69,sz,'rgb('+s+','+s+','+(s+14)+')')
   }
  }
 }
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
 return tex
}
export function boughs(scene){
 const r=mulberry32(472)
 const mats=Array.from({length:3},()=>new T.MeshLambertMaterial({map:tips(r),alphaTest:.48,alphaToCoverage:true,side:T.DoubleSide}))
 const wood=new T.MeshLambertMaterial({color:0x584536}),cyl=new T.CylinderGeometry(.23,1,1,8).translate(0,.5,0)
 const needle=new T.PlaneGeometry(1,1,5,1).translate(.475,-.2,0)
 const p=needle.attributes.position
 for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)-Math.sin(Math.PI*p.getX(i))*.063)
 const obj=new T.Object3D(),groups=[]
 for(let i=-1;i<=18;i++){
  const near=trees.filter(t=>t.d>=i*32&&t.d<(i+1)*32&&Math.abs(t.x-center(t.d))<14&&t.h>1.7)
  if(!near.length)continue
  const trunks=new T.InstancedMesh(cyl,wood,near.length),counts=[0,0,0]
  const layers=mats.map(m=>new T.InstancedMesh(needle,m,near.length*26))
  for(let j=0;j<near.length;j++){
   const {x,d,h}=near[j],y=ground(x,d)
   obj.position.set(x,y-.14,-d);obj.rotation.set(0,0,0);obj.scale.set(h*.012,h,h*.012)
   obj.updateMatrix();trunks.setMatrixAt(j,obj.matrix)
   const span=.135+.114*r(),drop=.29+.27*r(),bare=.035+.1*r()
   for(let b=0;b<78;b++){
    const u=bare+(1-bare)*(b+r())/78,m=b%3,l=h*span*(.54+.61*r())*(1.06-u)**.65
    obj.position.set(x,y+u*h,-d)
    obj.rotation.set((r()-.5)*1.29,b*2.397+r()*.43,-drop-.32*r()+.17*u,'YXZ')
    obj.scale.set(l,l*(.58+.43*r()),l);obj.updateMatrix()
    layers[m].setMatrixAt(counts[m]++,obj.matrix)
   }
  }
  for(const mesh of [trunks,...layers]){
   mesh.castShadow=true;scene.add(mesh);groups.push({mesh,d:i*32+16})
  }
 }
 return s=>{for(const a of groups){a.mesh.visible=Math.abs(a.d-s.d)<95;a.mesh.castShadow=Math.abs(a.d-s.d)<41}}
}
