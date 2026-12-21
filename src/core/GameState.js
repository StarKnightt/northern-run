import {clamp,lerp} from './math.js'
import {LENGTH,CHECKS,MAX_SPEED,CRUISE,LEAD} from './Constants.js'
import {center,slope,ice,hazards} from '../level/trail.js'
import {emit} from './EventBus.js'

export class Run{
 constructor(){this.reset()}
 reset(){
  this.time=this.clock=this.falls=this.check=this.finish=0
  this.place(0)
 }
 place(d){
  this.d=d
  this.spawn=d
  this.side=0
  this.offset=this.steer=this.v=this.stress=this.crash=0
  this.speed=CRUISE
  this.distance=d
  this.trail=Array.from({length:100},(_,i)=>({d:d+LEAD-i*.12,x:center(d+LEAD-i*.12),s:d+LEAD-i*.12}))
  this.leadX=center(d+LEAD)
 }
 at(a){
  const d=this.d+a,tr=this.trail
  let i=1
  while(i<tr.length-1&&tr[i].d>d)i++
  const p=tr[i-1],q=tr[i],u=(p.d-d)/(p.d-q.d||1)
  return {x:lerp(p.x,q.x,u),d,s:lerp(p.s,q.s,u)}
 }
 angle(a){return -Math.atan((this.at(a+.32).x-this.at(a-.32).x)/.64)}
 pilot(){
  const d=this.d+LEAD,delta=center(d+2)-center(d)
  return {steer:clamp((delta*.5*this.speed-.9*this.offset)/3.95,-.86,.86),fast:true}
 }
 step(dt,input){
  this.clock+=dt
  if(this.finish){this.speed=Math.max(0,this.speed-dt*4.5);return}
  this.time+=dt
  if(this.crash){
   this.crash+=dt
   if(this.crash>=2.25){this.place(this.check);emit('run:recover')}
   return
  }
  const target=input.brake?3.25:input.fast?MAX_SPEED:CRUISE
  this.speed+=clamp(target-this.speed,-5*dt,2*dt)
  this.steer=lerp(this.steer,input.steer||0,1-Math.exp(-7*dt))
  const d=this.d+LEAD, slip=ice(d)
  // The lead pair tends to follow the trail. Steer overrides that tendency.
  const desired=this.steer*4.35+clamp((center(d+1.4)-this.leadX)*.39,-1.65,1.65)
  const guide=clamp((32-this.d+this.spawn)/12,0,1)*(1-.85*Math.abs(this.steer))
  const lead=slope(d+.8)*this.speed-.86*this.offset
  this.v=lerp(this.v,lerp(desired,clamp(lead,-5.6,5.6),guide),1-Math.exp(-(6-2*slip)*dt))
  const rate=Math.sqrt(Math.max(1,this.speed**2-this.v**2))
  this.d+=rate*dt
  this.leadX+=this.v*dt
  this.distance+=this.speed*dt/clamp((this.speed-1)/4,.56,1)
  this.offset=this.leadX-center(this.d+LEAD)
  const p={x:this.leadX,d:this.d+LEAD,s:this.distance+LEAD}
  if(p.d-this.trail[1].d>.12){this.trail.pop();this.trail.unshift(p)}
  else this.trail[0]=p
  const edge=Math.abs(this.offset)
  const stress=Math.abs(this.steer)*(this.speed/MAX_SPEED)**2*(1+.14*slip)
  this.stress=clamp(this.stress+dt*(stress>.89?(stress-.84)*5.25:-1.45),0,1)
  const sled=this.at(0)
  const hit=hazards.some(t=>(Math.abs(t.d-sled.d)<.86&&Math.abs(t.x-sled.x)<.68)||(Math.abs(p.d-t.d)<.6&&Math.abs(t.x-p.x)<.9))
  if(hit||this.stress>=1||edge>5.4){
   this.falls++;this.crash=dt;this.side=Math.sign(this.offset||this.steer)||1
   emit('run:fall')
  }else if(this.d>=LENGTH){this.finish=this.time;emit('run:finish')}
  else if(edge<1.65)this.check=CHECKS.filter(c=>c<=this.d).at(-1)
 }
}
export const run=new Run()
