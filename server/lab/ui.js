const el=s=>document.querySelector(s)
const form=el('form'),field=el('input')
const direct=location.hash.slice(1)
if(direct)history.replaceState(null,'','/')
form.onsubmit=e=>{
 e.preventDefault()
 const password=field.value
 field.value=''
 const socket=new WebSocket(location.origin.replace(/^http/,'ws')+'/console')
 socket.binaryType='arraybuffer'
 el('form button').disabled=true
 el('#status').textContent='Connecting'
 let term
 socket.onopen=()=>socket.send(password)
 socket.onmessage=e=>{
   if(!term){
     el('#status').textContent='Connected'
     el('#login').hidden=true
     el('#desk').hidden=false
     term=new Terminal({cols:92,rows:25,scrollback:2000,fontSize:15,cursorBlink:true,theme:{background:'#11101c',foreground:'#eeeafd',cursor:'#ffcc95'}})
     term.open(el('#console'))
     term.onData(s=>{if(socket.readyState===1)socket.send(s)})
     term.focus()
     for(const b of document.querySelectorAll('#bar button:not([id])')){
       b.onclick=()=>{socket.send(b.textContent+'\r');term.focus()}
     }
     el('#end').onclick=()=>{if(confirm('End this VM and discard its files?'))socket.close()}
     el('#save').onclick=()=>{
       const buf=term.buffer.active, lines=[]
       for(let i=0;i<buf.length;i++)lines.push(buf.getLine(i).translateToString(true))
       const a=document.createElement('a')
       a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain'}))
       a.download='veyra-linux.txt';a.click()
       setTimeout(()=>URL.revokeObjectURL(a.href),1000)
     }
   }
   term.write(typeof e.data==='string'?e.data:new Uint8Array(e.data))
 }
 socket.onclose=e=>{
   el('#note').textContent=e.reason||'Disconnected. Start a fresh session when ready.'
   el('#status').textContent='Offline'
   el('form button').disabled=false
   term?.dispose()
   el('#desk').hidden=true
   el('#login').hidden=false
 }
}
if(direct){field.value=direct;form.requestSubmit()}
