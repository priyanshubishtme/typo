import {createReadStream,readFileSync,readdirSync,statSync} from 'node:fs'
import {join} from 'node:path'
import {pipeline} from 'node:stream'
import {brotliCompressSync,gzipSync,constants} from 'node:zlib'
import sirv from 'sirv'

const media={mp4:'video/mp4',mp3:'audio/mpeg',webm:'video/webm'}
const scripts={html:'text/html',js:'text/javascript',mjs:'text/javascript',css:'text/css'}
const cacheFor=url=>/^\/assets\/[^/]+-[\w-]{8,}\.[\w]+$/.test(url)?'public, max-age=31536000, immutable':'no-cache'
function encoding(header=''){
 const weights=new Map()
 for(const item of header.toLowerCase().split(',')){
   const [format,q]=item.trim().split(/\s*;\s*q=/)
   weights.set(format,q===undefined?1:Number(q))
 }
 const score=key=>weights.get(key)??weights.get('*')??0
 const br=score('br'),gzip=score('gzip')
 if(br>0&&br>=gzip)return 'br'
 if(gzip>0)return 'gzip'
 return 'identity'
}
function interval(header,size){
 const match=/^bytes=(\d*)-(\d*)$/i.exec(header)
 if(!match||!(match[1]||match[2]))return null
 const start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]))
 const end=match[1]&&match[2]?Math.min(size-1,Number(match[2])):size-1
 return start<=end?{start,end}:false
}

export function assets(root){
 const fallback=sirv(root,{etag:true,setHeaders(res,path){
   res.setHeader('Cache-Control',cacheFor(path))
 }})
 const index=new Map()
 // Only known build files are ever read. Cache the small bundle in memory, stream films and music.
 function collect(dir,prefix){
   for(const item of readdirSync(dir,{withFileTypes:true})){
     if(item.name.startsWith('.')||item.isSymbolicLink())continue
     const file=join(dir,item.name),url=prefix+'/'+item.name
     if(item.isDirectory()){collect(file,url);continue}
     const ext=item.name.split('.').pop()
     if(!item.isFile()||!(Object.hasOwn(media,ext)||Object.hasOwn(scripts,ext)))continue
     const {size,mtime}=statSync(file)
     const record={file,size,date:mtime.toUTCString(),type:media[ext]||scripts[ext]+'; charset=utf-8',stamp:size+'-'+mtime.getTime()}
     if(scripts[ext]){
       const identity=readFileSync(file)
       record.buffers={identity,gzip:gzipSync(identity),
         br:brotliCompressSync(identity,{params:{[constants.BROTLI_PARAM_QUALITY]:5}})}
     }
     index.set(url,record)
   }
 }
 collect(root,'')
 return (req,res)=>{
   let url=req.url.split('?')[0]
   try{url=decodeURI(url)}catch{res.writeHead(400);res.end();return}
   if(url==='/')url='/index.html'
   const asset=index.get(url)
   const cache=cacheFor(url)
   if(!asset){
     delete req.headers.range
     return fallback(req,res)
   }
   res.setHeader('Cache-Control',cache)
   res.setHeader('Content-Type',asset.type)
   res.setHeader('Last-Modified',asset.date)
   const format=asset.buffers?encoding(req.headers['accept-encoding']):'identity'
   if(asset.buffers)res.setHeader('Vary','Accept-Encoding')
   const tag='"'+asset.stamp+'-'+format+'"'
   res.setHeader('ETag',tag)
   if(req.headers['if-none-match']===tag){res.writeHead(304);res.end();return}
   if(asset.buffers){
     const body=asset.buffers[format]
     if(format!=='identity')res.setHeader('Content-Encoding',format)
     res.setHeader('Content-Length',body.length)
     res.end(req.method==='HEAD'?undefined:body)
     return
   }
   const {size,file}=asset
   res.setHeader('Accept-Ranges','bytes')
   if(req.method==='HEAD'){res.setHeader('Content-Length',size);res.end();return}
   const validator=req.headers['if-range']
   const range=req.headers.range&&(!validator||validator===tag||validator===asset.date)
     ?interval(req.headers.range,size):null
   if(range===false){res.writeHead(416,{'Content-Range':'bytes */'+size});res.end();return}
   if(range){
     res.statusCode=206
     res.setHeader('Content-Range',`bytes ${range.start}-${range.end}/${size}`)
   }
   res.setHeader('Content-Length',range?range.end-range.start+1:size)
   // A seek or tab close must also release the file stream.
   pipeline(createReadStream(file,range||{}),res,err=>{
     if(err&&!res.destroyed)res.destroy()
   })
 }
}
