import * as T from 'three'
import {group,oval,box,bake,V,pipe} from '../level/model.js'
import {base,ground} from '../level/trail.js'
import {TAU,lerp,clamp,smoothstep as smooth} from '../core/math.js'
import {coat} from './coat.js'

const {sin,cos}=Math
const coats=[0x413c38,0x9c7856,0x29282b,0x736158,0x3d424b,0x90775c]
const straps=[0xd73a26,0x1e849a,0xde5621,0x28869c,0xea472a,0xea472a]
const phases=[.14,.78,.42,.93,.25,.59]
const ink=0x19161d

// Cubic toe paths in the sagittal plane. During stance the whole displacement
// is driven by distance travelled. The wrist folds clear on the return arc.
export function foot(p,stride,front){
 const delta=stride*.12
 if(p<=.24)return [delta-stride*p,.032]
 const u=(p-.24)/.76
 const keys=front?
 [[-delta,.032],[-.418,.117],[-.39,.217],[-.199,.27],[.022,.253],[.277,.195],[.409,.112],[delta,.032]]:
 [[-delta,.032],[-.409,.132],[-.395,.231],[-.28,.209],[-.039,.168],[.223,.119],[.371,.078],[delta,.032]]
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
 const flank=loft(14,32,(i,y,x,v)=>tint(smooth(-.68,.09,y+.18*sin(i*.69)+v*.25),v),9200,.042)
 const neck=loft(6,24,(i,y,x,v)=>tint(smooth(-.3,.4,y+v*.35),v),2400,.049,[0,-.55,.78])
 const head=loft(10,32,(i,y,x,v)=>{
  const blaze=Math.abs(x)<.15&&y>.1&&i>3
  const brow=i>=4&&i<=5&&Math.abs(x)>.37&&Math.abs(x)<.82&&y>.41
  return tint(blaze||brow?0:i>=6?.065:smooth(-.27,.37,y+.09*v),v)
 },3000,.019)
 const tail=loft(12,16,(i,y,x,v)=>tint(i>=9?.05:smooth(-.1,.6,-y+.13*v),v),2900,.056,[0,-.28,.7])
 const face=group(g)
 oval(face,ink,0,-.033,-.154,.048,.026,.082)
 oval(face,0xeee4d6,0,-.059,-.14,.043,.023,.073).rotation.x=-.14
 oval(face,0x231c23,0,.007,-.224,.039,.029,.031)
 oval(face,0x9b535d,0,-.07,-.203,.031,.012,.047).rotation.x=-.56
 const ears=[]
 for(const k of [-1,1]){
  const ear=loft(6,14,(i,y,x,v)=>tint(y>.22&&i>0&&i<4?.48:.98,v),340,.013,[0,.86,.18])
  ears.push({k,ear})
  oval(face,0x252326,k*.067,.035,-.112,.022,.015,.02).rotation.z=k*.25
  oval(face,id%3===0?0xabc6d2:0xad7033,k*.069,.035,-.132,.012,.011,.011)
  oval(face,0x15141b,k*.071,.035,-.132,.007,.009,.006)
  oval(face,0xd8ebff,k*.074,.04,-.14,.0035,.0035,.003)
  oval(face,ink,k*.019,.012,-.249,.009,.006,.005)
  oval(face,0xf1d7bb,k*.036,-.046,-.186,.006,.011,.007)
 }
 bake(face)
 const legs=[]
 for(const front of [true,false])for(const k of [-1,1]){
  const leg=loft(10,14,(i,y,x,v)=>tint(i<4?clamp((4-i)*.23+.15*x*k,0,1):.01,v),890,.021,[0,-.85,.18])
  const paw=group(g)
  oval(paw,0xe5ded0,0,0,0,.035,.032,.052)
  for(let j=-1;j<=1;j++)oval(paw,0xece7db,.017*j,-.007,-.037+.007*Math.abs(j),.015,.02,.025,9)
  bake(paw)
  legs.push({k,front,leg,paw})
 }
 build()

 const harness=group(g), color=straps[id]
 for(const k of [-1,1]){
  pipe(harness,color,[[k*.086,.566,-.367],[k*.157,.47,-.215],[k*.145,.464,-.05],[k*.145,.516,.214],[k*.044,.571,.362]],.015)
  pipe(harness,color,[[k*.158,.533,-.265],[k*.124,.574,-.09],[0,.578,.063],[-k*.086,.563,.18],[-k*.041,.561,.34]],.014)
  pipe(harness,0x34333b,[[k*.119,.584,-.318],[k*.15,.49,-.293],[k*.068,.399,-.316],[0,.368,-.282]],.018)
 }
 bake(harness)
 g.scale.setScalar([1.02,.975,1.04,.98,1.03,1][id])
 const stride=[2.62,2.73,2.81,2.66,2.715,2.76][id]
 const side=id%2?1:-1
 const anchor=V(),collar=V(),mouth=V()
 function pose(s){
  const a=3.47+2.013*Math.floor(id/2),where=s.at(a),ang=s.angle(a)
  const t=s.clock,bias=.448+.024*sin(2.9*t+id)
  const x=where.x+side*bias*cos(ang),d=where.d+side*bias*sin(ang)
  g.position.set(x,ground(x,d),-d)
  g.rotation.set(Math.atan((base(d+.45)-base(d-.45))/.9),ang,-.068*s.steer,'YXZ')
  const phase=where.s/stride+phases[id],q=phase*TAU
  const lift=clamp((s.speed-1)/4,0,1)
  const hip=.465-.041*cos(q-1.04)*lift+.01*sin(2*t)
  const chest=.479+.038*cos(q-1.03)*lift
  const arch=.022*cos(q+.4)*lift
  const stretch=.028*sin(q-.31)*lift
  const H=-.252-stretch,F=.221+stretch
  flank([[H-.128,hip,0,.045,.04],[H-.103,hip,0,.097,.094],[H-.047,hip,0,.12,.123],
   [H+.036,hip,0,.124,.128],[-.15,hip*.65+chest*.35+arch*.49,0,.112,.112],
   [-.088,.482+arch,0,.113,.113],[-.042,.477+arch,0,.12,.122],[.02,.462+arch*.78,0,.125,.136],
   [.082,chest-.022+arch*.39,0,.135,.153],[F-.058,chest-.023,0,.139,.17],
   [F+.012,chest-.02,0,.126,.16],[F+.065,chest-.012,0,.107,.143],[F+.1,chest+.002,0,.084,.112],[F+.114,chest,0,.042,.062]])
  const headY=chest+.114+.019*cos(q-.28)+.009*sin(3*t+id),headF=F+.26+.017*sin(q)
  const yaw=.048*s.steer+.012*sin(t*2+id)
  neck([[F-.098,chest,0,.113,.121],[F-.017,chest+.024,0,.134,.155],[F+.07,chest+.039,yaw*.24,.133,.147],
   [F+.145,chest+.064,yaw*.6,.118,.132],[headF-.045,headY-.008,yaw,.102,.109],[headF+.01,headY,yaw,.075,.082]])
  const pitch=.078*cos(q+.7)-.086
  const at=(f,h,w,v)=>[headF+f*cos(pitch)-h*sin(pitch),headY+h*cos(pitch)+f*sin(pitch),yaw,w,v]
  head([at(-.115,.01,.071,.074),at(-.075,.017,.105,.111),at(-.014,.012,.119,.125),
   at(.035,.012,.114,.121),at(.079,.014,.099,.099),at(.107,.01,.077,.069),at(.128,.001,.064,.046),
   at(.165,.003,.055,.041),at(.207,.001,.042,.032),at(.226,.007,.029,.024)])
  face.position.set(yaw,headY,-headF);face.rotation.x=pitch
  for(const {ear,k} of ears){
   const tilt=.043+.017*sin(q+.7*k)+.019*sin(t*6+id)
   ear([0,.025,.052,.083,.103,.117].map((b,i)=>[headF-.003-b*tilt*10,headY+.072+b,yaw+k*(.072+.14*b),[.049,.052,.043,.029,.015,.003][i],[.039,.039,.031,.021,.012,.003][i]]))
  }
  const plumes=[]
  for(let j=0;j<12;j++){
   const u=j/11,sz=(.034+.027*sin(Math.PI*u))*(1-.94*u**7)
   plumes.push([H-.073-.464*u+.053*u*u,hip+.061+.15*sin(2.14*u)+u*(.068*sin(q-2*u)+.047*sin(1.8*t+id)),.101*u*u*sin(t*3.1+id+u),sz,sz*1.25])
  }
  tail(plumes)
  for(const {leg,k,paw,front} of legs){
   const p=(phase+(front?.49:0)+(k===1?.122:0)+10)%1
   const [reach,height]=foot(p,stride,front)
   const f=(front?.259:-.251)+reach*lift,y=lerp(.032,height,lift)
   const X=k*(.093+.015*sin(TAU*p))
   const push=sin(Math.PI*smooth(.22,.84,p))*lift
   const root=front?F:H,level=front?chest:hip
   // The elbow points back, stifle forward. The hock stays behind the toes.
   const knee=front?root-.074+.37*(f-root)+.084*push:root+.124+.423*(f-root)+.060*push
   const knY=front?level-.154+.088*push:level-.132+.066*push
   const wrist=front?f+.017+.118*push-.127*reach:f-.076+.036*reach-.021*push
   const wristY=front?y+.073+.036*push:y+.122-.071*push
   const legX=k*.094,width=front?.063:.092
   leg([[root,level+.079,legX*.74,.052,.059],[root,level+.023,legX*.82,.069,width*1.2],
    [lerp(root,knee,.36),lerp(level,knY,.36),legX,.059,width*1.07],
    [lerp(root,knee,.74),lerp(level,knY,.74),legX,.049,width*.85],
    [knee,knY,legX,.038,front?.04:.056],
    [lerp(knee,wrist,.33),lerp(knY,wristY,.33),X,.034,front?.036:.044],
    [lerp(knee,wrist,.8),lerp(knY,wristY,.8),X,.024,.026],
    [wrist,wristY,X,.024,.028],[lerp(wrist,f,.68),lerp(wristY,y,.68),X,.021,.024],[f,y,X,.023,.022]])
   paw.position.set(X,y,-f);paw.rotation.x=-push*(front?1.15:.69)
  }
  harness.position.set(0,(chest+hip)*.5-.473,0)
  harness.rotation.x=(chest-hip)*1.69
  update()
  g.updateMatrixWorld(true)
  anchor.set(0,.568,.34).applyMatrix4(harness.matrixWorld)
  collar.set(0,chest+.03,-F-.075).applyMatrix4(g.matrixWorld)
  mouth.set(yaw,headY-.08,-headF-.235).applyMatrix4(g.matrixWorld)
  return phase
 }
 return {pose,anchor,collar,mouth,g}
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
  const gang=[point(1.97,.38),point(3.78,.457),point(5.79,.46),point(7.81,.51)]
  for(let i=0;i<3;i++)line(gang[i],gang[i+1],.054)
  dogs.forEach((dog,i)=>{
   const phase=dog.pose(s),k=Math.floor(i/2)
   line(dog.anchor,gang[k],.012+.06*(.5+.5*sin(TAU*phase)))
   line(dog.collar,gang[k+1],.025)
  })
  cable.setDrawRange(0,index);vertices.needsUpdate=true
  return dogs
 }
}
