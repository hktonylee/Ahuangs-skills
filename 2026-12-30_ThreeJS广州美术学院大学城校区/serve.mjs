import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
const port=Number(process.env.PORT||4589)
const types={html:'text/html; charset=utf-8',jpg:'image/jpeg',png:'image/png'}
const allowed=/^(?:index\.html|comparison\.html|changes\.html|(?:shots|before)\/[\w-]+\.jpg|qa\/(?:white-perspective\.png|overlay-(?:google|plan)\.jpg)|research\/(?:fly|bv|school)\/\d+\.(?:jpg|png))$/
createServer(async(req,res)=>{
 try {
   const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
   if(!allowed.test(name))return res.writeHead(404).end()
   const bytes=await readFile(new URL(name,import.meta.url))
   res.writeHead(200,{'Content-Type':types[name.split('.').pop()],'Content-Length':bytes.length,'Cache-Control':'no-cache'})
   res.end(bytes)
 }catch{res.writeHead(404).end()}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/'))
