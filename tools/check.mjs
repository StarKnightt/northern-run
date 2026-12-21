import {openGame} from './browser.mjs'
import fs from 'node:fs'
const [round,...list]=process.argv.slice(2)
const dir=round&&round!=='work'?('checks/round-'+round):'.world-check/work'
fs.mkdirSync(dir,{recursive:true})
const {browser,page,errors}=await openGame()
try{
 const views=list.length?list:await page.evaluate(()=>__worldTaste.cameras)
 for(const name of views){
  await page.evaluate(name=>northern.shot(name),name)
  await page.screenshot({path:dir+'/'+name+'.jpg',quality:96})
 }
 if(round!=='work'){
  await page.evaluate(()=>northern.shot('motion'))
  const strip=await page.evaluate(()=>{
   const c=document.createElement('canvas');c.width=1600;c.height=675
   const ctx=c.getContext('2d')
   for(let i=0;i<12;i++){
    northern.draw()
    ctx.drawImage(northern.renderer.domElement,(i%4)*400,Math.floor(i/4)*225,400,225)
    for(let k=0;k<4;k++)northern.advance()
   }
   return c.toDataURL('image/jpeg',.955).split(',')[1]
  })
  fs.writeFileSync(dir+'/stride.jpg',Buffer.from(strip,'base64'))
 }
 console.log(await page.evaluate(()=>northern.renderer.info.render))
 if(errors.length)throw Error('Page errors')
}finally{await browser.close()}
