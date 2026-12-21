import * as T from 'three'
import {group,part,pole,oval,box,pipe,bake,glow} from '../level/model.js'
import {TAU,mulberry32,smoothstep} from '../core/math.js'
import {base,ground} from '../level/trail.js'

const ash=0x855323,oak=0x70452b,rubber=0x23232a,red=0xcb4329,navy=0x1b2638
function basket(sled){
 const p=group(sled)
 for(let i=-3;i<=3;i++)box(p,ash,i*.084,.185,-.88,.076,.029,1.58)
 for(const k of [-1,1]){
  const x=k*.324
  for(let i=-1;i<=1;i++){
   const X=x+.019*i
   pipe(p,ash,[[X,.04,1.13],[X,.04,-.92],[X,.065,-1.56],[X,.169,-1.86],[X,.39,-2],[X,.46,-2]],.02)
  }
  box(p,rubber,x,.072,.551,.087,.029,.78)
  pole(p,oak,[x,.05,.02],[x,1.13,-.08],.036)
  for(let i=0;i<4;i++){
   const z=-.18-.38*i
   pole(p,ash,[x,.05,z],[x,.59+i*.017,z-.118],.024)
   for(let j=0;j<4;j++)box(p,rubber,x,.189+j*.015,z-.021,.059,.009,.062)
  }
  for(let j=0;j<3;j++)pipe(p,j===2?oak:ash,[[x,.28+.15*j,0],[x,.29+.15*j,-.9],[x,.34+.141*j,-1.48],[x,.43,-1.985]],.014+j*.003)
  pole(p,ash,[x,.97,-.075],[x,.18,-.94],.018)
  if(k===1){
   const load=box(p,0x522717,0,.421,-.867,.562,.438,1.179)
   load.geometry.dispose()
   load.geometry=new T.BoxGeometry(.566,.434,1.23,42,30,74)
   const pos=load.geometry.attributes.position
   for(let i=0;i<pos.count;i++){
    const v=new T.Vector3().fromBufferAttribute(pos,i)
    const core=v.clone().clamp(new T.Vector3(-.151,-.085,-.482),new T.Vector3(.151,.085,.482))
    const {x,y,z}=v.sub(core).setLength(.132).add(core)
    pos.setXYZ(i,x,y,z)
    const folds=.004*Math.sin(64*z+31*x)*Math.sin(45*x+18*z)+.005*Math.cos(z*31+x*13)
    pos.setY(i,y+folds-.021*Math.cos((x+.07)*10)*Math.cos(z*7)-.009*Math.sin(z*16))
   }
   load.geometry.computeVertexNormals()
   for(let i=-1;i<=1;i+=2){
    pipe(p,0x412626,[[i*.238,.53,-.248],[i*.246,.617,-.35],[i*.24,.63,-.75],[i*.24,.633,-1.27],[i*.214,.557,-1.414]],.007)
   }
   pipe(p,0x352e32,[[0,.47,-.223],[0,.657,-.382],[0,.658,-.848],[0,.658,-1.306],[0,.523,-1.5]],.011)
   for(const z of [-.46,-.84,-1.22]){
    box(p,0x473c35,0,.677,z,.073,.026,.068)
    box(p,0x675331,0,.691,z,.052,.011,.049)
    box(p,rubber,0,.698,z,.026,.009,.035)
   }
  }
  for(let j=0;j<3;j++){
   const z=-.43-.38*j
   pipe(p,rubber,[[x,.32,z],[x*.89,.575,z],[x*.65,.643,z],[x*.42,.659,z],[0,.666,z]],.016)
   box(p,0x9c8b66,x*.86,.566,z,.037,.042,.058)
  }
 }
 pole(p,oak,[-.324,.403,-1.984],[.324,.403,-1.984],.032)
 pipe(p,rubber,[[-.324,.99,-.06],[-.302,1.13,-.06],[0,1.164,-.076],[.302,1.13,-.06],[.324,.99,-.06]],.033)
 pole(p,0xa74820,[-.27,.644,-.402],[.27,.644,-.402], .071)
 for(const x of [-.19,.19])pole(p,rubber,[x-.022,.644,-.402],[x+.022,.644,-.402],.074)
 bake(p)
}

function musher(ride){
 const rand=mulberry32(208)
 for(const k of [-1,1]){
  const x=k*.322,z=k<0?.346:.608
  oval(ride,rubber,x,.154,z,.087,.086,.188)
  pole(ride,0x48392b,[x,.128,z],[x,.439,z-.087],.086,.092)
  pole(ride,navy,[x,.325,z-.065],[k*.23,.606,z-.175],.107,.114)
  pole(ride,navy,[k*.23,.587,z-.175],[k*.119,.956,.447],.114,.138)
  oval(ride,navy,k*.226,.576,z-.166,.119,.119,.126)
 }
 bake(ride)
 const body=group(ride,0,.867,.45)
 const jacket=new T.LatheGeometry([
  [.217,-.136],[.257,-.119],[.236,-.06],[.234,.023],[.195,.065],[.212,.142],[.219,.242],
  [.251,.34],[.279,.396],[.269,.46],[.225,.517],[.167,.56],[.128,.583]
 ].map(([x,y])=>new T.Vector2(x,y)),42)
 const jp=jacket.attributes.position
 for(let i=0;i<jp.count;i++){
  const y=jp.getY(i),z=jp.getZ(i),x=jp.getX(i)
  jp.setXYZ(i,x+Math.sin(y*42+z*30)*.012,y+Math.sin(x*27+z*11)*.017,z*.72-y*.192)
 }
 jacket.computeVertexNormals()
 part(body,jacket,red)
  oval(body,navy,0,.661,-.121,.173,.211,.165)
 oval(body,red,0,.685,-.063,.191,.223,.176)
 pipe(body,0x841f16,[[0,.487,.085],[0,.614,.123],[0,.757,.113],[0,.899,-.014]],.008)
 pole(body,navy,[0,.016,0],[0,.064,-.009],.223,.224,26)
 for(let k of [-1,1]){
  pipe(body,0xe8b88b,[[k*.182,.392,.038],[k*.14,.402,.079],[k*.066,.419,.105],[0,.42,.109]],.012)
  pipe(body,0x8d2a1f,[[k*.201,.024,.098],[k*.176,.23,.078],[k*.156,.456,.048]],.013)
 }
 const fur=[],shade=[]
 for(let j=0;j<5300;j++){
  const a=rand()*TAU
  const x=Math.cos(a),y=Math.sin(a),l=.207+rand()*.059
  const z=-.086+rand()*.116
  const offset=.17+rand()*.049
  fur.push(x*offset,.687+y*offset,z,x*l+rand()*.019,.671+y*l,z+.02+rand()*.041,x*offset+.012,.69+y*offset,z)
  const c=.21+.56*rand()
  shade.push(.18,.094,.032,c,c*.76,c*.56,.11,.053,.024)
 }
 const fringe=new T.BufferGeometry()
 fringe.setAttribute('position',new T.Float32BufferAttribute(fur,3))
 fringe.setAttribute('color',new T.Float32BufferAttribute(shade,3))
 fringe.computeVertexNormals()
 part(body,fringe,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  const hood=group(body,0,.666,-.178)
 hood.rotation.x=-.26
 oval(hood,0x28303a,0,.001,-.049,.171,.205,.107)
 oval(hood,0x71523e,0,.036,-.127,.127,.077,.047)
 oval(hood,0x182230,0,.042,-.146,.135,.056,.052)
 oval(hood,0x6f4934,0,.04,-.177,.109,.043,.028)
 for(let j=0;j<145;j++){
  const a=TAU*j/145,x=.196*Math.cos(a),y=.229*Math.sin(a)
  oval(hood,[0x956747,0xceb693,0x876346,0xe0c6a5][j%4],x+(rand()-.5)*.056,y,-.011-rand()*.06,.028+rand()*.027,.028+rand()*.026,.048,7)
 }
 box(hood,rubber,0,.151,-.139,.144,.082,.092)
 oval(hood,new T.MeshBasicMaterial({color:0xfff9d0}),0,.15,-.197,.036,.034,.014)
 const beam=glow(hood,0xfff5d9,0,.15,-.22,1.28,.62)
 for(const part of body.children){
  if(!part.isMesh||part.material.color.r<.24)continue
  const points=part.geometry.attributes.position
  for(let i=0;i<points.count;i++){
   const y=points.getY(i)+part.position.y,x=points.getX(i)
   const ridge=Math.sin(54*y+6*Math.sin(5*x))*.014+Math.sin(72*y-13*x)*.008
   points.setZ(i,points.getZ(i)+ridge)
  }
  part.geometry.computeVertexNormals()
 }
 bake(hood);bake(body)
 const arms=[]
 for(const k of [-1,1]){
  const hand=group(ride,k*.219,1.158,-.054)
  oval(hand,rubber,0,0,0,.079,.077,.096)
  oval(hand,navy,k*-.061,-.023,-.027,.032,.032,.054)
  bake(hand)
  const arm=group(ride,k*.219,1.15,-.02)
  pipe(arm,red,[[0,0,0],[k*.084,.041,.184],[k*.084,.079,.29],[k*.049,.181,.335]],.092)
  oval(arm,red,k*.039,.174,.333,.085,.127,.092)
  pole(arm,rubber,[0,0,.023],[k*.036,.025,.112],.083,.097)
  pole(arm,0xc4c1ad,[k*.086,.065,.265],[k*.091,.069,.292],.102)
  bake(arm);arms.push(arm)
 }
 return (s,tilt,handle)=>{
  beam.visible=!handle
  body.rotation.z=-tilt*.26+.023*Math.sin(s.clock*5.6);body.rotation.x=-.201-.074*tilt**2+.027*Math.sin(s.clock*8)
  hood.rotation.y=-.19*s.steer
  for(const arm of arms)arm.rotation.y=tilt*.28
 }
}
export function sled(scene){
 const track=group(scene),craft=group(track),ride=group(track)
 basket(craft)
 const lean=musher(ride)
 return (s,handle)=>{
  const {x,d}=s.at(0),roll=smoothstep(0,.68,s.crash),k=s.side||1,u=smoothstep(.12,1.39,s.crash)
  track.position.set(x,ground(x,d),-d)
  track.rotation.order='YXZ'
  track.rotation.y=s.angle(0);track.rotation.x=Math.atan((base(d+1)-base(d-1))*.5)
  craft.rotation.z=-.043*s.steer-k*roll*1.7
  craft.position.y=roll*.34-.017
  ride.rotation.z=-k*u*4.8
  ride.rotation.x=u*.85
  ride.position.set(k*1.82*u,u*.37+1.04*Math.sin(Math.PI*u),u*1.09)
  ride.visible=!handle||!!s.crash
  lean(s,s.steer,handle)
  return craft
 }
}
