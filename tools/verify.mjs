import {serve} from './serve.mjs'
import {openGame} from './browser.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'

const {server,url}=await serve()
try{
 const {browser,page,errors}=await openGame({url,width:1920,height:1080,params:''})
 try{
  fs.mkdirSync('.world-check',{recursive:true})
  await page.waitForFunction(()=>northern.state.d>1)
  await page.screenshot({path:'.world-check/start.jpg'})
  await page.keyboard.press('c')
  assert.equal(await page.evaluate(()=>northern.mode),'handle')
  await page.keyboard.down('s')
  await page.waitForFunction(()=>northern.state.speed<5)
  await page.keyboard.up('s')
  await page.keyboard.down('w')
  await page.waitForFunction(()=>northern.state.speed>7)
  await page.keyboard.up('w')
  await page.keyboard.down('ArrowLeft')
  await page.waitForFunction(()=>northern.state.crash>.54)
  await page.screenshot({path:'.world-check/fall.jpg'})
  await page.keyboard.up('ArrowLeft')
  await page.waitForFunction(()=>!northern.state.crash&&northern.state.d<8)
  await page.keyboard.press('r')
  assert.equal(await page.evaluate(()=>northern.state.falls),0)
  await page.keyboard.down('d')
  await page.waitForFunction(()=>northern.state.steer>.34)
  await page.keyboard.up('d')
  await page.keyboard.press('r')
  const results=await page.evaluate(()=>{
   const game=northern,r=game.state
   // Exercise a complete digital run without waiting 88 seconds.
   game.rate=0;r.reset()
   let dir=0
   for(let i=0;i<10800&&!r.finish;i++){
    if(i%15===0)dir=r.pilot().steer
    game.keys.clear()
    if(Math.abs(dir)>.4)game.keys.add(dir>0?'KeyD':'KeyA')
    game.advance()
   }
   game.draw()
   return [r.finish,r.falls,localStorage.getItem('northernRunBest')]
  })
  console.log('Keyboard finish, falls, stored best',results)
  assert.ok(results[0]>=60&&results[0]<=90&&results[1]===0&&+results[2]===results[0])
  await page.reload()
  await page.waitForFunction(()=>document.querySelector('#best b')?.textContent.includes(':'))
  assert.deepEqual(errors,[])
  console.log('Nested-path browser checks passed')
 }finally{await browser.close()}
}finally{server.close()}
