import {bus} from '../core/EventBus.js'
import {LENGTH} from '../core/Constants.js'
import './hud.css'

const fmt=t=>{const cs=Math.round(100*t);return Math.floor(cs/6000)+':'+((cs%6000)/100).toFixed(2).padStart(5,'0')}
export function hud(game,visible){
 if(!visible)return ()=>{}
 const wrap=document.createElement('main')
 wrap.innerHTML=`<header><div><span>Northern Run</span><b id="timer"></b></div>
 <div id="best"><span>Best time</span><b></b></div></header>
 <div id="track"><i></i></div>
 <div id="status" role="status"></div>
 <footer>A / D &nbsp; Steer &nbsp; · &nbsp; W &nbsp; Hike &nbsp; · &nbsp; S &nbsp; Brake &nbsp; · &nbsp; C &nbsp; Camera &nbsp; · &nbsp; R &nbsp; Restart &nbsp; · &nbsp; M &nbsp; Sound</footer>
 <nav></nav>`
 document.body.append(wrap)
 const el=q=>wrap.querySelector(q),timer=el('#timer'),record=el('#best b'),track=el('i'),status=el('#status')
 let best=0
 try{best=Number(localStorage.getItem('northernRunBest'))||0}catch{}
 const s=game.state
 bus.addEventListener('run:finish',()=>{
  if(!game.bot&&(!best||s.time<best)){
   best=s.time
   try{localStorage.setItem('northernRunBest',best)}catch{}
  }
 })
 for(const [key,name] of [['A','←'],['D','→'],['C','View'],['R','Reset'],['S','Brake'],['W','Hike']]){
  const btn=document.createElement('button'),code='Key'+key
  btn.textContent=name;el('nav').append(btn)
  btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);game.keys.add(code);game.action(code)}
  btn.onlostpointercapture=()=>game.keys.delete(code)
 }
 return ()=>{
  timer.textContent=fmt(s.time);record.textContent=best?fmt(best):'—'
  track.style.transform='scaleX('+Math.min(1,s.d/LENGTH)+')'
  status.textContent=s.finish?'Cabin reached  ·  '+fmt(s.finish):s.crash?'Sled tipped  ·  Returning to checkpoint':s.stress>.52?'Ease off the turn':Math.abs(s.offset)>3.4?'Steer back to the tracks':''
  wrap.classList.toggle('running',s.time>7&&!s.finish)
 }
}
