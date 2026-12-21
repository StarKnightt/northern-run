import {openGame} from './browser.mjs'
const {browser,page,errors}=await openGame({width:1920,height:1080,params:'?bot',url:process.argv[2]})
try {
 for(const name of ['chase','lake','handle','cabin']){
  console.log(name,await page.evaluate(async name=>{
   northern.shot(name)
   const raf=()=>new Promise(resolve=>requestAnimationFrame(resolve))
   for(let i=0;i<12;i++)await raf()
   const start=performance.now()
   let frames=0
   while(performance.now()-start<2200){await raf();frames++}
   return {fps:frames*1000/(performance.now()-start),calls:northern.renderer.info.render.calls}
  },name))
 }
 if(errors.length)throw Error('Browser errors')
}finally{await browser.close()}
