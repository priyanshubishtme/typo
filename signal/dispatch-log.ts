import {data,save} from './state'

// The player filters a fictional manifest. No profile data or server queries are used.
const entries=[
 ['R12','18:10','East','Mira','Live'],
 ['R17','18:11','North','Norman','Replay'],
 ['R18','18:11','East','Norman','Live'],
 ['R22','18:12','North','Kabir','Live'],
 ['R31','18:14','East','Mira','Replay'],
 ['R36','18:14','West','Mira','Live'],
 ['R40','18:16','West','Norman','Replay']
]
const tasks=[
 ['A recording of Norman went north. Which packet carried it?','R17','Look for Replay rather than Live.'],
 ['The east relay copied Mira after the false order. Find that replay.','R31','Mira also sent a live signal from the east.'],
 ['Someone called live at exactly the time of the copy. Which packet proves Mira reached the west relay?','R36','Compare the time on packet R31 with the west relay.']
]
export function dispatchLog(host:HTMLElement){
 function render(){
   const step=Math.max(0,Math.min(tasks.length,Math.floor(data.extra.manifest||0)))
   host.innerHTML=`<small>CASE FILE · ${step}/3</small><h3>The second voice</h3>
    <p>${tasks[step]?.[0]||'Mira was already west. The voice from the east was a recording. Your evidence is filed.'}</p>
    <div class="manifestFilters">${['Relay','Caller','Feed'].map((label,i)=>`<select aria-label="${label}"><option value="">${label}</option>${[...new Set(entries.map(row=>row[i+2]))].map(v=>`<option>${v}</option>`).join('')}</select>`).join('')}</div>
    <div class="recordScroll"><table><thead><tr><th>ID</th><th>Time</th><th>Relay</th><th>Caller</th><th>Feed</th></tr></thead><tbody></tbody></table></div>
    ${step<tasks.length?'<form><label>Packet ID<input maxlength="3" required autocomplete="off" placeholder="R00"></label><button class="btn hot">File evidence</button><p role="status"></p></form>':''}`
   const filters=Array.from(host.querySelectorAll('select'))
   function update(){
     const rows=entries.filter(row=>filters.every((f,i)=>!f.value||row[i+2]===f.value))
     host.querySelector('tbody')!.innerHTML=rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')||'<tr><td colspan="5">No packets. Clear a filter.</td></tr>'
   }
   filters.forEach(f=>f.onchange=update)
   update()
   const form=host.querySelector('form')
   if(form)form.onsubmit=e=>{
     e.preventDefault()
     if(form.querySelector('input')!.value.trim().toUpperCase()!==tasks[step][1]){
       form.querySelector('[role=status]')!.textContent=tasks[step][2]
       return
     }
     data.extra.manifest=step+1;save();render()
     host.querySelector('select')?.focus()
   }
 }
 render()
}
