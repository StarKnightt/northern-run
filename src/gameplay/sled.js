import * as T from 'three'
import {group,pole,oval,box,pipe,bake,glow} from '../level/model.js'
import {TAU,mulberry32,smoothstep} from '../core/math.js'
import {base,ground} from '../level/trail.js'

const ash=0xc38140,oak=0x854322,rubber=0x23232a,red=0xb3301c,navy=0x1b2638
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
  oval(p,0x2b3b47,0,.405,-.842,.313,.309,.727,28)
  for(let j=0;j<3;j++){
   const z=-.43-.38*j
   pipe(p,rubber,[[x,.32,z],[x*.89,.562,z],[x*.47,.703-.063*Math.abs(j-1),z],[0,.726-.038*Math.abs(j-1),z]],.022)
   box(p,0x9c8b66,x*.86,.566,z,.037,.042,.058)
  }
 }
 pole(p,oak,[-.324,.403,-1.984],[.324,.403,-1.984],.032)
 pipe(p,rubber,[[-.324,.99,-.06],[-.302,1.13,-.06],[0,1.164,-.076],[.302,1.13,-.06],[.324,.99,-.06]],.037)
 pole(p,0xa74820,[-.27,.653,-.381],[.27,.653,-.381],.094)
 for(const x of [-.19,.19])pole(p,rubber,[x-.022,.653,-.381],[x+.022,.653,-.381],.098)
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
 pole(body,red,[0,-.056,0],[0,.49,-.09],.271,.239,23)
 oval(body,red,0,.443,-.082,.296,.213,.213)
 for(let i=0;i<5;i++){
  const y=i*.109
  oval(body,i===0?0x761d13:red,0,y,-.18*y,.268-i*.005,.09,.248-i*.006)
 }
 oval(body,navy,0,.661,-.121,.173,.211,.165)
 oval(body,red,0,.685,-.063,.225,.245,.198)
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
 glow(hood,0xfff5d9,0,.15,-.22,1.28,.62)
 bake(hood);bake(body)
 const arms=[]
 for(const k of [-1,1]){
  const hand=group(ride,k*.219,1.158,-.054)
  oval(hand,rubber,0,0,0,.079,.077,.096)
  oval(hand,navy,k*-.061,-.023,-.027,.032,.032,.054)
  bake(hand)
  const arm=group(ride,k*.218,1.15,-.02)
  pipe(arm,red,[[0,0,0],[k*.084,.041,.184],[k*.106,.084,.328],[k*.031,.215,.362]],.099)
  oval(arm,red,k*.039,.194,.355,.121,.157,.122)
  pole(arm,rubber,[0,0,.023],[k*.036,.025,.112],.083,.097)
  pole(arm,0xc4c1ad,[k*.086,.065,.265],[k*.091,.069,.292],.102)
  bake(arm);arms.push(arm)
 }
 return (s,tilt)=>{
  body.rotation.z=-tilt*.26;body.rotation.x=-.041-.074*tilt**2+.012*Math.sin(s.clock*6)
  hood.rotation.y=-.19*s.steer
  for(const arm of arms)arm.rotation.y=tilt*.28
 }
}
export function sled(scene){
 const track=group(scene),craft=group(track),ride=group(track)
 basket(craft)
 const lean=musher(ride)
 return s=>{
  const {x,d}=s.at(0),roll=smoothstep(0,.68,s.crash),k=s.side||1,u=smoothstep(.12,1.39,s.crash)
  track.position.set(x,ground(x,d),-d)
  track.rotation.order='YXZ'
  track.rotation.y=s.angle(0);track.rotation.x=Math.atan((base(d+1)-base(d-1))*.5)
  craft.rotation.z=-.043*s.steer-k*roll*1.7
  craft.position.y=roll*.34
  ride.rotation.z=-k*u*4.8
  ride.rotation.x=u*.85
  ride.position.set(k*1.82*u,u*.37+1.04*Math.sin(Math.PI*u),u*1.09)
  lean(s,s.steer)
 }
}
