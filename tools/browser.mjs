import {chromium} from 'playwright'
export async function openGame({url='http://127.0.0.1:5173/',width=1280,height=720,params='?manual&hud=0'}={}){
 const browser=await chromium.launch({channel:'chromium',args:['--enable-gpu','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding','--use-angle=d3d11']})
 const page=await browser.newPage({viewport:{width,height}})
 const errors=[]
 page.on('console',m=>{if(m.type()==='error'||m.type()==='warning'){console.log(m.text().slice(-1200));if(m.type()==='error')errors.push(m.text())}})
 page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 try{
  await page.goto(url+params)
  await page.waitForFunction(()=>!!window.__worldTaste,null,{timeout:15000})
  console.log(await page.evaluate(()=>{
   const gl=northern.renderer.getContext()
   return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
  }))
  return {browser,page,errors}
 }catch(e){await browser.close();throw e}
}
