import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.png':'image/png','.woff':'font/woff','.woff2':'font/woff2','.txt':'text/plain'}
createServer(async(req,res)=>{
  const path=req.url.split('?')[0]
  const file=path==='/'?'index.html':path.slice(1)
  if(!/^(index\.html|licenses\.txt|world\.png|cabin\.png|assets\/[\w.-]+\.(css|js|woff2?))$/.test(file))return res.writeHead(404).end()
  try{
    const bytes=await readFile(new URL(file,import.meta.url))
    res.writeHead(200,{'Content-Type':types[extname(file)],'X-Content-Type-Options':'nosniff'})
    res.end(bytes)
  }catch{res.writeHead(404).end()}
}).listen(4189,'127.0.0.1',()=>console.log('Typo is ready at http://127.0.0.1:4189/'))
