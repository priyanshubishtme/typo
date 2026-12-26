import {data,save} from './state'

// The player filters a fictional manifest. No profile data or server queries are used.
const entries=[
 ['R12','18:10','East','Mira','Live'],
 ['R17','18:11','North','Norman','Replay'],
 ['R18','18:11','East','Norman','Live'],
 ['R22','18:12','North','Kabir','Live'],
 ['R31','18:14','East','Mira','Replay'],
 ['R36','18:14','West','Mira','Live'],
 ['R40','18:16','West','Norman','Replay'],
 ['R42','18:17','South','Kabir','Replay'],
 ['R47','18:19','South','Norman','Live'],
 ['R49','18:21','West','Kabir','Live']
]
const tasks=[
 ['A recording of Norman went north. Which packet carried it?','R17','Look for Replay rather than Live.'],
 ['The east relay copied Mira after the false order. Find that replay.','R31','Mira also sent a live signal from the east.'],
 ['Someone called live at exactly the time of the copy. Which packet proves Mira reached the west relay?','R36','Compare the time on packet R31 with the west relay.'],
 ['The brake order was replayed one minute before Kabir’s copy at South. Locate that false order.','R40','Find Norman speaking at 18:16.'],
 ['A live reply cleared Norman. Find his first live packet AFTER the false brake order.','R47','Only one live reply came from South.'],
 ['Who confirmed the line was clear? File the live packet from the same caller as R42, four minutes later.','R49','Check the caller on R42, then look at 18:21.']
]
export function dispatchLog(host:HTMLElement){
 function render(){
   const step=Math.max(0,Math.min(tasks.length,Math.floor(data.extra.manifest||0)))
   host.innerHTML=`<small>CASE FILE · ${step}/${tasks.length}</small><h3>${step<3?"The second voice":"The brake order"}</h3>
    <p>${tasks[step]?.[0]||'Kabir confirms the tracks are clear. The false order has been withdrawn.'}</p>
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
