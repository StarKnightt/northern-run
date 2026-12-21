import fs from 'node:fs'
import path from 'node:path'
import {once} from 'node:events'
import {spawn,spawnSync} from 'node:child_process'
import {setTimeout as delay} from 'node:timers/promises'
import {fileURLToPath} from 'node:url'
import ffmpeg from '@ffmpeg-installer/ffmpeg'
import {openGame} from './browser.mjs'
import {serve} from './serve.mjs'
import {Run} from '../src/core/GameState.js'
import {synth,RATE} from '../src/systems/sound.js'
import {STEP} from '../src/core/Constants.js'

const root=fileURLToPath(new URL('../',import.meta.url))
process.chdir(root)
const gate=String.raw`F:\snow-run\GO.txt`
const allowed=()=>fs.statSync(gate,{throwIfNoEntry:false})?.isFile()
const fps=60,samples=RATE/fps
// Start on the sled in the spruce. Keep every exterior angle behind the rider.
const cuts=[
 ['handle',0,6],['chase',6,12.5],['handle',12.5,18.5],['chase',18.5,23.5],
 ['handle',34,41],['lake',42,50],['handle',51,56],
 ['chase',58,66.75],['cabin',66.75,70.5]
]
const timeline=cuts.flatMap(([mode,start,end])=>Array.from({length:(end-start)*fps},(_,i)=>({mode,tick:(start*fps+i)*2})))
function simulate(withAudio){
 const state=new Run(),audio=synth()
 const track=withAudio&&new Float32Array(timeline.length*samples)
 let tick=0,finished=false
 for(const [i,{tick:target}] of timeline.entries()){
  if(target<tick){state.reset();tick=0}
  while(tick<target){state.step(STEP,state.pilot());tick++}
  if(state.falls)throw Error('Camera run hit an obstacle')
  if(!withAudio)continue
  if(i===fps*5||i===fps*25)audio.hike()
  if(state.finish&&!finished){finished=true;audio.finish()}
  const buf=track.subarray(i*samples,(i+1)*samples)
  audio.render(buf,state)
  const gain=Math.min(1,(timeline.length-1-i)/28)
  if(gain<1)for(let j=0;j<samples;j++)buf[j]*=gain
 }
 if(!state.finish||state.finish>90||state.finish<60)throw Error('Run did not finish cleanly')
 console.log('Clean finish at',state.finish,'s. Edit length',timeline.length/fps,'s, frames',timeline.length)
 return track
}

async function record(){
 if(!allowed())throw Error('Missing GO.txt')
 const dir=fs.mkdtempSync(path.join(root,'.world-check','capture-'))
 const wav=path.join(dir,'track.f32')
 fs.writeFileSync(wav,Buffer.from(simulate(true).buffer))
 fs.mkdirSync('media',{recursive:true})
 const target=fs.existsSync('media/northern-run.mp4')?'media/northern-run-'+Date.now()+'.mp4':'media/northern-run.mp4'
 const temp=path.join(dir,'master.mp4')
 const {server,url}=await serve()
 let browser,proc
 try{
  const game=await openGame({url,width:3840,height:2160,params:'?manual&bot&hud=0'})
  browser=game.browser
  const {page,errors}=game
  await page.evaluate(()=>{
   const img=northern.renderer.domElement
   if(img.width!==3840||img.height!==2160)throw Error('Wrong supersample size')
   const c=document.createElement('canvas')
   c.width=1920;c.height=1080
   const ctx=c.getContext('2d',{alpha:false})
   ctx.imageSmoothingEnabled=true
   ctx.imageSmoothingQuality='high'
   let tick=0
   window.frame=({mode,tick:target})=>{
    if(target<tick){northern.state.reset();tick=0}
    while(tick<target){northern.advance();tick++}
    if(northern.state.falls)throw Error('Bot crashed')
    northern.mode=mode;northern.draw()
    ctx.drawImage(img,0,0,c.width,c.height)
    return c.toDataURL('image/jpeg',.99).split(',')[1]
   }
  })
  if(!allowed())throw Error('GO.txt removed before capture')
  proc=spawn(ffmpeg.path,['-hide_banner','-loglevel','error','-n',
   '-f','image2pipe','-vcodec','mjpeg','-r','60','-i','pipe:0',
   '-f','f32le','-ar',String(RATE),'-ac','1','-i',wav,
   '-c:v','libx264','-threads','6','-preset','fast','-pix_fmt','yuv420p',
   '-b:v','45M','-minrate','45M','-maxrate','45M','-bufsize','90M',
   '-x264-params','nal-hrd=cbr:force-cfr=1','-g','120','-r','60',
   '-c:a','aac','-b:a','192k','-movflags','+faststart',temp],{stdio:['pipe','ignore','inherit'],windowsHide:true})
  const done=once(proc,'close')
  let failed
  proc.stdin.on('error',error=>{failed=error})
  for(const [i,shot] of timeline.entries()){
   const bytes=Buffer.from(await page.evaluate(shot=>window.frame(shot),shot),'base64')
   if(!bytes.length||failed||errors.length||proc.exitCode!==null)throw failed||Error('Frame or encoder error at '+i)
   if(!proc.stdin.write(bytes))await once(proc.stdin,'drain')
   if(i%180===0)console.log('Frame',i,'/',timeline.length,shot.mode)
  }
  proc.stdin.end()
  const [exit]=await done
  if(exit!==0)throw Error('FFmpeg failed '+exit)
  const check=spawnSync(ffmpeg.path,['-hide_banner','-i',temp,'-map','0','-c','copy','-f','null','-'],{encoding:'utf8',windowsHide:true})
  const kbps=fs.statSync(temp).size*8*fps/timeline.length/1000
  if(check.status!==0||!check.stderr.includes('1920x1080')||!check.stderr.includes('60 fps')||
   !check.stderr.includes('Audio: aac')||kbps<40000||kbps>50000||
   !new RegExp('frame=\\s*'+timeline.length+'\\b').test(check.stderr))throw Error('Unexpected media format. Inspect '+temp+'\n'+check.stderr.slice(-1500))
  fs.renameSync(temp,target)
  console.log('Verified',target,Math.round(kbps),'kbps')
 }finally{
  if(proc&&proc.exitCode===null)proc.stdin.end()
  await browser?.close()
  server.close()
 }
}

if(process.argv.includes('--check')){
 simulate(false)
 console.log('Preflight only. No film frames rendered.')
}else{
 if(process.argv.includes('--wait')){
  while(!allowed()){
   console.log(new Date().toISOString(),'Waiting for GO.txt. Next check in two minutes.')
   await delay(120000)
  }
 }
 if(!allowed()){
  console.log('Render blocked until '+gate+' exists.')
  process.exitCode=2
 }else{
  fs.mkdirSync('.world-check',{recursive:true})
  await record()
 }
}
