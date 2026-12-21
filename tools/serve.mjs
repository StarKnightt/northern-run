import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'

// Expose the built files only beneath a repository path, as on Pages.
export async function serve(){
 const root=path.resolve('dist')
 const server=http.createServer((req,res)=>{
  const name=new URL(req.url,'http://localhost').pathname
  if(!name.startsWith('/northern-run/'))return res.writeHead(404).end()
  const file=path.resolve(root,name.slice(14)||'index.html')
  if(!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile())return res.writeHead(404).end()
  const type={'.html':'text/html','.css':'text/css','.js':'text/javascript'}[path.extname(file)]
  res.writeHead(200,{'Content-Type':type||'application/octet-stream'})
  fs.createReadStream(file).pipe(res)
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 return {server,url:'http://127.0.0.1:'+server.address().port+'/northern-run/'}
}
