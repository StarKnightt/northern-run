import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Run} from '../src/core/GameState.js'
import {LENGTH,STEP} from '../src/core/Constants.js'
import {synth,RATE} from '../src/systems/sound.js'

for(const analog of [true,false])test(analog?'Clean camera bot':'Keyboard steering in 125 ms pulses',()=>{
 const r=new Run()
 let v=0
 for(let i=0;i<90/STEP&&!r.finish;i++){
  if(i%15===0)v=r.pilot().steer
  r.step(STEP,analog?r.pilot():{steer:Math.abs(v)<.4?0:Math.sign(v)})
 }
 assert.equal(r.falls,0)
 assert.ok(r.finish>=60&&r.finish<=90)
 assert.ok(r.d>=LENGTH)
 const end=r.finish
 r.step(STEP,{fast:true})
 assert.equal(r.time,end)
})
test('Fall returns to the previous checkpoint and the clock continues',()=>{
 const r=new Run()
 while(r.d<114)r.step(STEP,r.pilot())
 const old=r.time
 for(let i=0;i<600&&!r.crash;i++)r.step(STEP,{steer:1,fast:true})
 assert.ok(r.crash)
 while(r.crash)r.step(STEP,{})
 assert.ok(r.time>old+2.2)
 assert.equal(r.d,76)
 assert.equal(r.falls,1)
 r.reset()
 assert.deepEqual(r,new Run())
})
test('Full turns can overturn the sled at speed',()=>{
 const r=new Run()
 r.place(355);r.speed=8.65
 for(let i=0;i<150&&!r.crash;i++)r.step(STEP,{steer:1,fast:true})
 assert.equal(r.stress,1)
 assert.ok(r.crash)
})
test('Brake slows the dogs, speed call accelerates',()=>{
 const r=new Run()
 for(let i=0;i<110;i++)r.step(STEP,{brake:true})
 assert.ok(r.speed<4)
 for(let i=0;i<290;i++)r.step(STEP,{fast:true})
 assert.ok(r.speed>7)
})
test('Runner noise, call, impact and howl produce finite samples',()=>{
 const s=synth(),r=new Run(),buf=new Float32Array(RATE)
 for(let fn of [null,s.hike,s.fall,s.finish]){
  fn?.();s.render(buf,r)
  assert.ok(buf.every(v=>Number.isFinite(v)&&Math.abs(v)<1))
  assert.ok(buf.some(v=>Math.abs(v)>.05))
 }
})
