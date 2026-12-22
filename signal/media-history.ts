import {main,clock,esc,link} from './state'
import {recent,historyKey} from './media-session'
import {storage} from './vault'
export function mediaHistory(date?:number){
 const rows=recent()
 const page=document.createElement('section')
 page.className='panel reelLog'
 const record=rows.find(x=>x.date===date)
 page.innerHTML=`<div class="row">${link('music','← Back to player')}${date?link('music/history','All attempts'):''}</div>`
 if(date){
   if(!record)page.innerHTML+='<h2>Attempt unavailable</h2><p>This recording is outside the last 30 sessions or belongs to another profile.</p>'
   else{
     const r=record
     const stats=[['WPM',r.wpm],['Raw WPM',r.raw],['Keypress accuracy',r.accuracy==null?'—':r.accuracy+'%'],['Active time',clock(Math.round(r.ms/1000))],['Keys typed',r.hits],['Errors',r.errors],['Lines complete',r.lines?r.complete+' / '+r.lines:null],['Matched characters',r.total?r.matched+' / '+r.total:null]]
     page.innerHTML+=`<h2>${esc(r.name)}</h2><p>${new Date(r.date).toLocaleString()}</p>
     <div class="reelStats">${stats.map(([k,v])=>`<div>${k}<strong>${v??'—'}</strong></div>`).join('')}</div>
     <p>${r.lines?'WPM counts correct words. Raw speed includes mistakes. Backspace repairs the line while keeping the original error in your accuracy score.':'Dictation has no reference text. Only typing volume and time are measured.'}</p>`
   }
 }else{
   page.innerHTML+=`<h2>Media history</h2><p>Your last 30 attempts. Private files appear as My media. The recording, captions and typed words stay out of these reports.</p>
   <div id="sessions">${rows.map(r=>`<a class="sessionLink" href="#music/history/${r.date}"><b>${esc(r.name)}</b> ${new Date(r.date).toLocaleString()} · ${r.wpm??'—'} WPM · ${r.raw} raw WPM · ${r.accuracy==null?'Dictation':r.accuracy+'%'} ↗</a>`).join('')||'Type a line to start your history.'}</div>
   ${rows.length?'<button id="erase" class="btn">Clear history</button>':''}`
   const erase=page.querySelector<HTMLButtonElement>('#erase')
   if(erase)erase.onclick=()=>{
     if(!confirm('Clear all media attempts for this profile?'))return
     try{
       storage.removeItem(historyKey())
       window.dispatchEvent(new Event('mediaclear'))
       page.remove();mediaHistory()
     }catch{erase.textContent='Unable to clear history'}
   }
 }
 main.append(page)
}
