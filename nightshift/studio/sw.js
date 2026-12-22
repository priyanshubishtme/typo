// Only the public shell is managed here. Decryption is confined to the page.
const base=self.registration.scope
const shell='veyra.shell.1'
const names=['./','./manifest.webmanifest','./veyra-192.png','./veyra-512.png']
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(shell)
 await cache.addAll(names.map(name=>new Request(new URL(name,base),{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||!req.url.startsWith(base))return
 const path=new URL(req.url).pathname.slice(new URL(base).pathname.length)
 const name=path==='index.html'?'./':'./'+path
 if(!names.includes(name))return
 event.respondWith((async()=>{
   const cache=await caches.open(shell)
   const key=new URL(name,base)
   try{
     const response=await fetch(req)
     if(response.ok)await cache.put(key,response.clone()).catch(()=>{})
     return response
   }catch{return await cache.match(key)||Response.error()}
 })())
})
