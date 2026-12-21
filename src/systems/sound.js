import {mulberry32,TAU,clamp,smoothstep as smooth} from '../core/math.js'
import {bus} from '../core/EventBus.js'
import {ice} from '../level/trail.js'

const {sin,cos,exp}=Math
export const RATE=48000

// Keep the synthesizer independent of the audio clock for sample-accurate
// capture. The same generator feeds small Web Audio buffers during play.
export function synth(){
 const rand=mulberry32(4781)
 let wind=0,breeze=0,edge=0,pulse=0,t=0,call=100,howl=100,impact=100,phase=0,air=0
 const notes=[0,0,0]
 function render(buf,s){
  const speed=s.crash?0:s.speed/8.65,lake=ice(s.d)
  for(let i=0;i<buf.length;i++){
   const dt=1/RATE
   t+=dt;call+=dt;howl+=dt;impact+=dt
   const w=rand()*2-1
   wind+=.014*(w-wind);breeze+=.044*(wind-breeze)
   edge+=.41*(w-edge);air+=.16*(w-air)
   pulse+=dt*speed*3.19
   const paw=(pulse*4)%1,breath=pulse%1
   const hoof=exp(-paw*6.3)*Math.min(1,paw*23)
   let out=(breeze*.91+(wind-breeze)*.65)*(.63+.25*sin(t*.62)+.24*speed)
   out+=speed*((edge-air)*(.094+.022*sin(t*8))*(1+lake*.54)+wind*.29)
   out+=speed*hoof*(.13*air+.049*sin(paw*(43-11*paw))+.029*w)
   out+=(air-wind)*.192*(.8+sin(t*.85)*.21)*Math.pow(sin(Math.PI*breath),4)*(.4+speed*.6)
   out+=.48*(air+wind)*exp(-impact*3.9)
   if(call<.64){
    // Aspirated /h/, voiced /ai/ diphthong and final velar release.
    const dip=smooth(.175,.405,call),env=smooth(.069,.115,call)*(1-smooth(.384,.451,call))
    const pitch=164+68*sin(call*7.9)-9*call+3*sin(t*61)
    phase+=TAU*dt*pitch
    let vox=0
    for(let h=1;h<=16;h++){
     const hz=h*pitch
     const band=(v,b)=>1/(1+((hz-v)/b)**2)
     vox+=sin(h*phase)*(.21/h+.21*band(811-dip*492,151)+.117*band(1207+dip*1064,176)+.051*band(2770,245))
    }
    out+=vox*env*.88+air*.46*sin(Math.PI*clamp(call/.123,0,1))+(w-air)*.161*exp(-Math.abs(call-.514)*62)
   }
   for(let j=0;j<3;j++){
    const u=howl-j*.285
    if(u<0||u>=3.3)continue
    const gain=smooth(0,.34,u)*(1-smooth(1.5,3.29,u))
    const pitch=(331+66*j+7*sin(4*u+j)+3*sin(34*u))*(.67+.39*smooth(0,.58,u)-.30*smooth(1.23,3.34,u))
    const z=notes[j]+=TAU*dt*pitch
    out+=gain*.102*(sin(z)+.46*sin(2*z)+.15*sin(3*z)+air*.15)
   }
   buf[i]=Math.tanh(out)
  }
 }
 return {render,hike(){if(call>.87)call=0},finish(){howl=0},fall(){impact=0}}
}
export function audio(s){
 let ctx,next=0,master,muted=false
 const sound=synth()
 function pump(){
  if(!ctx)return
  next=Math.max(next,ctx.currentTime)
  while(next<ctx.currentTime+.13){
   const buffer=ctx.createBuffer(1,2048,RATE)
   sound.render(buffer.getChannelData(0),s)
   const src=ctx.createBufferSource();src.buffer=buffer;src.connect(master);src.start(next)
   next+=2048/RATE
  }
 }
 function start(){
  if(!ctx){
   ctx=new AudioContext()
   master=ctx.createGain();master.connect(ctx.destination)
   next=ctx.currentTime;pump();setInterval(pump,42)
  }
  if(ctx.state==='suspended')ctx.resume()
 }
 addEventListener('pointerdown',start)
 addEventListener('keydown',start)
 bus.addEventListener('run:finish',sound.finish)
 bus.addEventListener('run:fall',sound.fall)
 return key=>{
  if(key==='KeyW'||key==='ArrowUp')sound.hike()
  if(key==='KeyM'){
   start();muted=!muted
   master.gain.setTargetAtTime(muted?0:1,ctx.currentTime,.021)
  }
 }
}
