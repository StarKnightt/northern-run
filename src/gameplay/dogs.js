import * as T from 'three'
import {group,oval,box,bake,V,pipe} from '../level/model.js'
import {base,ground} from '../level/trail.js'
import {TAU,lerp,clamp,smoothstep as smooth} from '../core/math.js'
import {torso} from './anatomy.js'
import {coat} from './coat.js'

const {sin,cos}=Math
const coats=[0x413c38,0x9c7856,0x29282b,0x736158,0x3d424b,0x90775c]
const straps=[0xd73a26,0x1e849a,0xde5621,0x28869c,0xea472a,0xea472a]
const phases=[.139,.641,.28,.84,.34,.59]
const ink=0x19161d

// Cubic toe paths in the sagittal plane. During stance the whole displacement
// is driven by distance travelled. The wrist folds clear on the return arc.
export function foot(p,stride,front){
 const delta=stride*.12
 if(p<=.24)return [delta-stride*p,.027]
 const u=(p-.24)/.76
 const keys=front?
 [[-delta,.027],[-.351,.112],[-.317,.201],[-.156,.221],[.059,.208],[.264,.178],[.359,.112],[delta,.027]]:
 [[-delta,.027],[-.333,.127],[-.31,.213],[-.28,.209],[-.039,.168],[.223,.119],[.332,.081],[delta,.027]]
 const i=Math.min(6,Math.floor(u*7)),a=u*7-i
 return [0,1].map(k=>{
  const A=keys[i][k],B=keys[i+1][k]
  const m=i?(B-keys[i-1][k])*.5:k?0:-stride*.76/7
  const n=i===6?k?0:-stride*.76/7:(keys[i+2][k]-A)*.5
  return A+(B-A)*a*a*(3-2*a)+a*(1-a)*(m*(1-a)-n*a)
 })
}

function dog(parent,id){
 const g=group(parent),{loft,build,update}=coat(g,id)
 const dark=new T.Color(coats[id]),cream=new T.Color(id%2?0xffecd6:0xf4f4ed)
 const tint=(a,v=.5)=>cream.clone().lerp(dark,clamp(a,0,1)).multiplyScalar(.83+v*.26)
 const body=torso(g,tint,id),limbs=[]
 const tail=loft(12,16,(i,y,x,v)=>tint(i>=9?.05:smooth(-.1,.6,-y+.13*v),v),2900,.056,[0,-.28,.7])
 const face=group(g)
 const jaw=group(face)
 oval(jaw,ink,0,-.039,-.139,.046,.023,.073)
 oval(jaw,0xeee4d6,0,-.055,-.121,.042,.018,.085).rotation.x=-.26
 oval(face,0x231c23,0,.008,-.214,.04,.03,.029)
 oval(jaw,0xa35561,0,-.058,-.177,.026,.009,.04).rotation.x=-.56
 const ears=[]
 for(const k of [-1,1]){
  const ear=loft(6,14,(i,y,x,v)=>tint(y>.22&&i>0&&i<4?.48:.98,v),340,.013,[0,.86,.18])
  ears.push({k,ear})
  oval(face,0x252326,k*.082,.035,-.076,.02,.01,.014).rotation.z=k*.25
  oval(face,id%3===0?0xabc6d2:0xad7033,k*.091,.035,-.082,.008,.006,.006)
  oval(face,0x15141b,k*.097,.035,-.086,.0045,.005,.003)
  oval(face,0xd8ebff,k*.098,.038,-.089,.002,.002,.002)
  oval(face,ink,k*.019,.011,-.242,.009,.006,.005)
  oval(face,0x342c2b,k*.05,-.038,-.147,.01,.007,.05)
 }
 bake(face);bake(jaw)
 const legs=[]
 for(const front of [true,false])for(const k of [-1,1]){
  const paw=group(g)
  legs.push({k,front,paw})
 }
 build()

 const harness=group(g),color=straps[id]
 const bindings=[]
 for(const k of [-1,1]){
  const add=(c,a,width)=>{
   const strap=pipe(harness,c,a,width)
   const attr=strap.geometry.attributes.position
   bindings.push({attr,rest:attr.array.slice()})
  }
  add(color,[[0,.351,-.327],[k*.11,.37,-.313],[k*.157,.388,-.266],[k*.155,.415,-.247],[k*.159,.448,-.157],[k*.135,.446,-.04],[k*.127,.473,.104],[k*.159,.493,.207],[k*.141,.51,.283],[k*.069,.554,.34],[0,.568,.375]],.009)
  add(color,[[k*.155,.415,-.247],[k*.164,.5,-.214],[k*.144,.555,-.176],[k*.092,.598,-.105],[0,.6,-.023],[-k*.098,.544,.106],[-k*.156,.513,.205],[-k*.141,.51,.283]],.008)
  add(0x342429,[[0,.656,-.283],[k*.079,.636,-.301],[k*.129,.571,-.33],[k*.139,.504,-.348],[k*.105,.432,-.372],[0,.407,-.376]],.012)
 }
 g.scale.setScalar([1.02,.975,1.04,.98,1.03,1][id])
 const stride=[2.62,2.73,2.81,2.66,2.715,2.76][id]
 const side=id%2?1:-1
 const anchor=V(),collar=V(),mouth=V()
 function pose(s){
  const a=3.47+2.013*Math.floor(id/2)+[-.28,.217,-.122,-.166,.455,-.217][id],where=s.at(a),ang=s.angle(a)
  const t=s.clock,bias=.47+.032*sin(2.9*t+id)
  const x=where.x+side*bias*cos(ang),d=where.d+side*bias*sin(ang)
  g.position.set(x,ground(x,d),-d)
  g.rotation.set(Math.atan((base(d+.45)-base(d-.45))/.9),ang,-.068*s.steer,'YXZ')
  const phase=where.s/stride+phases[id],q=phase*TAU
  const lift=s.finish?clamp((s.speed-1)/4,0,1):clamp((s.speed-1)/4,.56,1)
  const hip=.478-.044*cos(q-1.04)*lift+.01*sin(2*t)
  const chest=.473+.034*cos(q-1.03)*lift
  const arch=.034*cos(q+.37)*lift
  const stretch=.03*sin(q-.31)*lift
  const H=-.252-stretch,F=.214+stretch
  const headY=chest+.114+.017*cos(q-.28)+.009*sin(3*t+id),headF=F+.26+.017*sin(q)
  const yaw=.048*s.steer+.012*sin(t*2+id)
  const pitch=.065*cos(q+.7)-.113
  face.position.set(yaw,headY+.003,-headF-.031);face.rotation.x=pitch
  jaw.rotation.x=.051*sin(t*12+id)-.041-.025*sin(q)
  for(const {ear,k} of ears){
   const tilt=.043+.017*sin(q+.7*k)+.019*sin(t*6+id)
   ear([0,.025,.052,.083,.103,.117].map((b,i)=>[headF+.017-b*tilt*10,headY+.072+b,yaw+k*(.072+.14*b),[.049,.052,.043,.029,.015,.003][i],[.039,.039,.031,.021,.012,.003][i]]))
  }
  const plumes=[]
  for(let j=0;j<12;j++){
   const u=j/11,sz=(.033+.023*sin(Math.PI*u))*(1-.59*u**12)
   plumes.push([H-.073-.464*u+.053*u*u,hip+.042+.151*sin(2.44*u)+u*(.091*sin(q-3.25*u)+.056*sin(2*t+id)),.131*u*u*sin(t*3.1+id+u),sz,sz*1.25])
  }
  tail(plumes)
  limbs.length=0
  for(const {k,paw,front} of legs){
   const p=(phase+(front?.485:0)+(k===1?.124:0)+10)%1
   const [reach,height]=foot(p,stride,front)
   const f=(front?.238:-.226)+reach*lift/g.scale.x,y=lerp(.025,height,lift)
   const X=k*(.099+.016*sin(TAU*p)*smooth(.24,.39,p)*smooth(1,.86,p))
   const push=sin(Math.PI*smooth(.22,.84,p))*lift
   const root=front?F:H,level=front?chest:hip
   // The elbow points back, stifle forward. The hock stays behind the toes.
   const knee=front?root-.057+.341*(f-root)+.051*push:root+.106+.414*(f-root)+.006*push
   const knY=front?level-.154+.056*push:level-.152+.037*push
   const wrist=front?f-.012+.098*push-.144*reach:f-.031-.282*reach-.039*push
   const wristY=front?y+.072+.013*push:y+.14-.039*push
   const thigh=Math.atan2(root-knee,level-knY)
   const shin=Math.atan2(knee-wrist,knY-wristY)
   const toe=Math.atan2(wrist-f,wristY-y)
   limbs.push([[root,level,k*.099,front?.466:.459,thigh*.45],[knee,knY,k*.099,.319,(thigh+shin)*.5],
    [wrist,wristY,X,.135,(shin+toe)*.5],[f,y,X,.027,toe,-push*(front?.85:.57)]])
   paw.position.set(X,y,-f);paw.rotation.x=-push*(front?.93:.53)
  }
  body(hip,chest,arch,stretch,headY,headF,yaw,limbs,pitch)
  for(const {attr,rest} of bindings){
   for(let i=0;i<attr.count;i++){
    const f=-rest[3*i+2],y=rest[3*i+1],u=smooth(-.25,.214,f)
    attr.setXYZ(i,rest[i*3],y+lerp(hip-.459,chest-.466,u)+arch*Math.exp(-53*(f+.029)**2),-f-(2*u-1)*stretch)
   }
   attr.needsUpdate=true
  }
  update()
  g.updateMatrixWorld(true)
  anchor.set(0,hip+.109,.375+stretch).applyMatrix4(harness.matrixWorld)
  collar.set(0,chest+.03,-F-.075).applyMatrix4(g.matrixWorld)
  mouth.set(yaw,headY-.08,-headF-.235).applyMatrix4(g.matrixWorld)
  return phase
 }
 return {pose,anchor,collar,mouth,g,legs}
}

export function pack(scene){
 const dogs=phases.map((_,i)=>dog(scene,i))
 const cable=new T.BufferGeometry(),vertices=new T.BufferAttribute(new Float32Array(3*2*200),3)
 cable.setAttribute('position',vertices)
 const tug=new T.LineSegments(cable,new T.LineBasicMaterial({color:0x413023}))
 tug.frustumCulled=false;scene.add(tug)
 let index
 function line(a,b,sag){
  for(let j=0;j<8;j++)for(let k=j;k<=j+1;k++){
   const f=k/8
   vertices.setXYZ(index++,lerp(a.x,b.x,f),lerp(a.y,b.y,f)-sag*4*f*(1-f),lerp(a.z,b.z,f))
  }
 }
 return s=>{
  index=0
  const point=(a,y)=>{const p=s.at(a);return V(p.x,base(p.d)+y,-p.d)}
  const gang=[point(1.97,.38),point(3.78,.494+.045*sin(s.clock*11)),point(5.79,.48+.025*sin(s.clock*12)),point(7.81,.51)]
  for(let i=0;i<3;i++)line(gang[i],gang[i+1],.054)
  dogs.forEach((dog,i)=>{
   const phase=dog.pose(s),k=Math.floor(i/2)
   line(dog.anchor,gang[k],.005+.083*(.5+.5*sin(TAU*phase)))
   line(dog.collar,gang[k+1],.025)
  })
  cable.setDrawRange(0,index);vertices.needsUpdate=true
  return dogs
 }
}
