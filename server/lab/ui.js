const el=s=>document.querySelector(s)
const form=el('form'),field=el('input')
const direct=location.hash.slice(1)
if(direct)history.replaceState(null,'','/')
const ram=el('#ram'),disk=el('#disk'),app=el('#app')
fetch('/limits').then(r=>r.json()).then(options=>{
 for(const field of [ram,disk]){
   for(const n of options[field.id])field.add(new Option(n?n+' MiB':'Temporary',n))
   try{const old=Number(localStorage['lab.'+field.id]);if(options[field.id].includes(old))field.value=String(old)}catch{}
 }
 el('form button').disabled=false
}).catch(()=>el('#note').textContent='Unable to load host limits. Reload to retry.')
const presets={
 notebook:['notebook.py',`from pathlib import Path
notes = Path("Drive/notes.txt") if Path("Drive").is_mount() else Path("notes.txt")
print("Field notebook |", notes)
if notes.exists():
    print(notes.read_text()[-2048:])
line = input("New note (Enter to close): ")
if line:
    with notes.open("a") as f:
        f.write(line + chr(10))
    print("Saved to", notes)
`],
 inventory:['inventory.py',`from pathlib import Path
base = Path("Drive") if Path("Drive").is_mount() else Path(".")
print("Drive explorer |", base.absolute())
for item in sorted(base.iterdir()):
    print("folder" if item.is_dir() else str(item.lstat().st_size)+" B", item.name)
`],
 monitor:['monitor.sh',`echo "System monitor"
uname -sr
uptime
free -m
df -h
`]
}
const tool=el('#tool')
app.onchange=()=>{if(app.files.length)tool.value=''}
tool.onchange=()=>{if(tool.value)app.value=''}
form.onsubmit=async e=>{
 e.preventDefault()
 const preset=presets[tool.value]
 const file=app.files[0]||(preset?new File([preset[1]],preset[0]):undefined)
 const size=file?.size||0
 if(file&&(!size||size>8388608||/\.(exe|msi|bat|com)$/i.test(file.name))){
   el('#note').textContent='Choose a compatible Linux program between 1 byte and 8 MiB.'
   return
 }
 const spec={ram:+ram.value,disk:+disk.value,size}
 try{localStorage['lab.ram']=ram.value;localStorage['lab.disk']=disk.value}catch{}
 let bytes
 try{if(file)bytes=await file.arrayBuffer()}catch{el('#note').textContent='Cannot read the selected file.';return}
 const password=field.value
 field.value=''
 const socket=new WebSocket(location.origin.replace(/^http/,'ws')+'/console')
 socket.binaryType='arraybuffer'
 el('form button').disabled=true
 el('#status').textContent='Connecting'
 let term
 socket.onopen=()=>{
   socket.send(JSON.stringify({...spec,password}))
   for(let i=0;i<size;i+=8192)socket.send(bytes.slice(i,i+8192))
   bytes=undefined
 }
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
     el('#config').textContent=spec.ram+' MiB RAM · '+(spec.disk?spec.disk+' MiB disk · Save under ~/Drive, then run sync. Select the same drive size next time.':'Temporary session · Files vanish at disconnect.')
     el('#install').hidden=!file
     if(file){
       const prefix=/\.py$/i.test(file.name)?'python3 ': /\.sh$/i.test(file.name)?'sh ':'./'
       const send=cmd=>{socket.send(cmd+'\r');term.focus()}
       el('#filename').textContent=file.name
       const target='Drive/app-'+file.name.replace(/[^a-zA-Z0-9_.-]/g,'_').slice(-60)
       el('#instructions').textContent='Wait for the $ prompt. Run only trusted code. '+(spec.disk?'To open an installed copy later, type '+prefix+target:'Select a persistent disk to keep your app.')
       el('#keep').hidden=!spec.disk
       el('#keep').onclick=()=>send("grep -q ' /home/student/Drive ' /proc/mounts && cp -i imported "+target+" && sync")
       el('#run').onclick=()=>send(prefix+'imported')
     }
     el('#end').onclick=()=>{if(confirm('Disconnect? Files outside the mounted Drive will be lost.'))socket.close()}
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
if(direct){field.value=direct;el('#note').textContent='Private key loaded. Choose your resources, then boot.'}
