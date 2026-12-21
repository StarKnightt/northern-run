import {audio} from '../systems/sound.js'
import {hud} from '../ui/Hud.js'
import * as T from 'three'
import {installWorldTaste} from './world-taste-hook.js'
import {run as s} from './GameState.js'
import {SHOTS,STEP} from './Constants.js'
import {pinewoods} from '../level/forest.js'
import {lodge} from '../level/cabin.js'
import {pack} from '../gameplay/dogs.js'
import {sled} from '../gameplay/sled.js'
import {powder} from '../level/powder.js'
import {winter} from '../level/winter.js'
import {base,center,ground} from '../level/trail.js'
import {lerp,clamp} from './math.js'

const query=new URLSearchParams(location.search)
const manual=query.has('manual')
export class Game{
 constructor(){
  const renderer=this.renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:manual})
  document.body.appendChild(renderer.domElement)
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.28
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  const scene=this.scene=new T.Scene(),camera=this.camera=new T.PerspectiveCamera(58,1,.035,1350)
  const size=()=>{
   renderer.setPixelRatio(Math.min(devicePixelRatio,2))
   renderer.setSize(innerWidth,innerHeight)
   camera.aspect=innerWidth/innerHeight
   camera.updateProjectionMatrix()
  }
  window.addEventListener('resize',size);size()
  this.updateWorld=winter(scene)
  this.forest=pinewoods(scene)
  this.lodge=lodge(scene)
  this.sled=sled(scene)
  this.pack=pack(scene)
  this.effects=powder(scene)
  this.keys=new Set()
  this.mode='chase';this.rate=1
  this.bot=query.has('bot')
  addEventListener('keydown',e=>{
   this.keys.add(e.code)
   if(!e.repeat)this.action(e.code)
  })
  addEventListener('keyup',e=>this.keys.delete(e.code))
  addEventListener('blur',()=>this.keys.clear())
  window.northern=this
  this.state=s
  this.hud=hud(this,query.get('hud')!=='0')
  this.sound=manual?()=>{}:audio(s)
  installWorldTaste({cameras:SHOTS,setView:(d,name)=>this.shot(name),setTimeScale:r=>this.rate=r})
  let then,acc=0
  this.draw()
  if(!manual)renderer.setAnimationLoop(now=>{
   acc+=Math.min((now-(then??now))/1000,.075)*this.rate;then=now
   while(acc>=STEP){this.advance();acc-=STEP}
   this.draw()
  })
 }
 action(key){
  this.sound(key)
  if(key==='KeyC')this.mode=this.mode==='handle'?'chase':'handle'
  if(key==='KeyR'){s.reset();this.bot=false;this.mode='chase'}
 }
 advance(){
  const down=(a,b)=>+(this.keys.has(a)||this.keys.has(b))
  s.step(STEP,this.bot?s.pilot():{steer:down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),fast:down('KeyW','ArrowUp'),brake:down('KeyS','ArrowDown')})
 }
 shot(name){
  this.bot=true;s.reset();s.place(SHOTS[name]);s.clock=SHOTS[name]/7
  this.mode=name;this.draw()
 }
 pose(craft){
  const cam=this.camera,t=s.clock,d=s.d,x=s.at(0).x,y=base(d)
  const a=s.angle(0),lead=s.at(7.5),fall=s.crash
  let fov=55,roll=0
  const look=(X,Y,D,tx,ty,td)=>{cam.position.set(X,Y,-D);cam.lookAt(tx,ty,-td)}
  if(this.mode==='motion'){
   const p=s.at(7.44)
   look(p.x+2.09*Math.cos(s.angle(7.4)),base(p.d)+.39,p.d+2.09*Math.sin(s.angle(7.4)),p.x,base(p.d)+.43,p.d)
   fov=42
  }else if(this.mode==='hero'){
   look(lead.x+4.7,Math.max(y+.67,ground(lead.x+4.7,d+11.4)+.42),d+11.4,lerp(lead.x,x,.34),y+1.43,d+5.3)
   fov=41
  }else if(this.mode==='handle'&&!fall){
   // Keep the lens ahead of the grip even when the sled pitches onto the ice.
   const vibration=.009*Math.sin(t*19)+.005*Math.sin(t*49)
   craft.localToWorld(cam.position.set(0,1.52+vibration,-.23))
   cam.lookAt(lead.x,base(lead.d)+1.12,-lead.d)
   fov=76;roll=.009*Math.sin(t*14)+.036*s.steer
  }else if(this.mode==='lake'){
   look(x+5.4*Math.sin(a)-2.45,y+1.43,d-5.4*Math.cos(a),lead.x,y+1.96,d+5.65);fov=56
  }else if(this.mode==='cabin'||s.finish){
   look(x+2.15,y+1.95,d-5.1,-.2,1.83,550);fov=46
  }else{
   const ang=clamp(a,-.53,.53)
   const behind=d-5.72*Math.cos(ang),road=center(behind)
   const cx=clamp(x+5.72*Math.sin(ang)+1.35,road-1.56,road+1.56)
   look(cx,y+3.16,behind,lerp(lead.x,x,.17),base(lead.d)+.77,d+7.6)
   roll=.023*s.steer
  }
  cam.rotateZ(roll)
  cam.fov=fov+Math.max(0,1-cam.aspect)*29
  cam.updateProjectionMatrix()
 }
 draw(){
  this.hud()
  const craft=this.sled(s,this.mode==='handle')
  this.pose(craft)
  this.updateWorld(s,this.camera)
  this.forest(s,this.camera)
  this.lodge(s)
  const dogs=this.pack(s)
  this.effects(s,dogs)
  this.renderer.render(this.scene,this.camera)
 }
}
