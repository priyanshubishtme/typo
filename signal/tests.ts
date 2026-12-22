import {library} from './assessments'
import {passages,vocabulary,snippets} from './passages'
import {programming} from './programming'
import {operator} from './operator'
import {play} from './session'
import {$,main,link,data} from './state'
const words='light deep blue moon star sky wave coast desk map home type signal quiet lake after spring rain train ocean bird radio cloud glass paper green red car yellow little call under sea keep walk look night summer fast still story near the last open read far dream water word from here land down wind turn new coast west hand sound door carry chair day only one way line hill first sun warm when go'.split(' ')
const sentences=[
 'The first radio on the island belonged to a cook.',
 'Every morning at six, a cat appeared on the counter.',
 'When the light turned green, we sent a single word.',
 'Take the last train to the edge of town.',
 'Is anyone still listening on the other side?',
 'I found a red notebook in the rain.',
 'From orbit, the city looked like a handful of stars.',
 'In winter the ocean freezes against the harbour wall.',
 'Our little ferry is the only boat that still comes here.',
 'At the bus stop, someone had drawn a star on the glass.',
 'He kept a spare key in the pocket of his coat.',
 'On clear nights we can see the station from our roof.',
 'The engine hummed and a tiny blue light came on.',
 'I put the headphones down and listened to the rain.'
]
// Shuffle a deck before repeating a sentence. Keep the current sample when changing duration.
function deck(pool:string[],count:number){
 const output:string[]=[]
 while(output.length<count){
   const stack=[...pool]
   while(stack.length){
     const i=Math.floor(Math.random()*stack.length)
     if(stack.length>1&&stack[i]===output.at(-1))continue
     output.push(...stack.splice(i,1))
   }
 }
 return output.join(' ')
}
const modes=['Words','Sentences','Paragraphs','Code','Tricky spelling','Story','Professional','Blind typing','Custom','Benchmark (2 min)',...programming.map(x=>x.name)]
const times=[15,30,60,120,180,300,600]
const extras=[
 'accommodate rhythm necessary definitely conscience privilege separate pronunciation embarrass queue parallel occasion maintenance mischievous calendar exaggerate tomorrow receipt recommend vacuum beginning experience'.split(' '),
 ['Norman left the key under the last seat. Mira had forgotten about the bus until she heard the hiss of its brakes on an empty radio channel.', 'The ferry had stopped running that winter. Kabir walked the long road to the tower, carrying a radio in one hand and a tin of biscuits in the other.', 'Someone in the control room was still awake. On the fogged glass, a finger drew the outline of a little ship.'],
 ['Please confirm receipt of the updated schedule before our weekly review.', 'The operations team will send a revised estimate once the inspection is complete.', 'I have attached a summary of the incident and a list of recommended changes.', 'To reduce delays, please include the reference number with each request.']
]
const duration=(t:number)=>t<60?t+' seconds':t/60+' minute'+(t===60?'':'s')
const select=(id:string,label:string,items:string[])=>`<label>${label}<select id="${id}">${items.map(t=>`<option>${t}</option>`).join('')}</select></label>`
// Remember the selection only while this tab is open. Never store pasted text.
let selection:{mode:number,time:number,level:number,flags:boolean[]}|undefined
export function tests(){
 if(location.hash==='#test/library')return library()
 let text='',name=''
 main.innerHTML=`<section class="launch">
 <div class="testTabs"><a href="#course/place">Placement test ↗</a><a href="#test/library">Browse 100 tests →</a></div>
 <h2>Typing test</h2><p>Send a message to Earth. The clock starts on your first key.</p>
 <a href="#music" class="musicEntry">♫ &nbsp; Type to the beat · Songs, video &amp; live TV →</a>
 <div class="booth">
 ${link('games',operator(false)+'Typing games ↗','wing')}
 <div class="setup">
 ${select('duration','Duration',times.map(duration))}
 ${select('mode','Text',modes)}
 <div id="difficulty">${['Easy','Medium','Hard'].map(m=>`<button class="difficulty">${m}</button>`).join('')}</div>
 <div id="mix">${['Punctuation','Numbers','Capitals'].map((m,i)=>`<label><input type="checkbox" id="mix${i}">${m}</label>`).join('')}</div>
 <textarea hidden maxlength="12000" aria-label="Custom text" placeholder="Type or paste a passage"></textarea>
 <button class="btn hot" id="begin">Start test →</button>
 <small id="best"></small></div>
 ${link('course',operator(true)+'Typing lessons ↗','wing')}
 </div>
 <div class="excerpt"><button id="shuffle">↻ New sample</button><span id="sample"></span></div>
 <div class="quickTests"><strong>Quick start</strong>${[60,120,180,300,600].map(t=>`<button data-time="${t}">${t/60} min</button>`).join('')}</div>
 </section>`
 const area=$<HTMLTextAreaElement>('textarea')
 const type=$<HTMLSelectElement>('#mode'),timer=$<HTMLSelectElement>('#duration')
 const flags=Array.from(main.querySelectorAll<HTMLInputElement>('#mix input'))
 let level=selection?.level??1
 timer.selectedIndex=selection?.time??2
 if(selection){
   type.selectedIndex=selection.mode
   flags.forEach((f,i)=>f.checked=selection!.flags[i])
 }
 function update(deal=true){
   const mode=type.selectedIndex,seconds=times[timer.selectedIndex]
   const custom=mode===8, benchmark=mode===9, mixable=mode<8&&mode!==3
   const standard=[1,2,5,6].includes(mode)
   timer.disabled=benchmark
   const graded=mode<4||mode===7
   area.hidden=!custom
   $('#difficulty').hidden=!graded
   $('#mix').hidden=!mixable
   $('#shuffle').hidden=custom||benchmark
   const [punctuation,numbers,capitals]=flags.map(f=>f.checked)
   if(deal){
     const prose=passages(level,numbers)
     const pool=mode>=10?programming[mode-10].examples:[level===1?words:vocabulary(level),level===1?sentences:prose.flatMap(s=>s.split(/(?<=[.!?]) /)),prose,snippets[level],...extras,vocabulary(level)][mode]
     text=benchmark?Array(32).fill(passages(1).join(' ')).join(' '):custom?area.value.replace(/\s+/g,' ').trim():deck(pool,mode===0||mode===4||mode===7?3500:400)
     if(mixable){
       if(standard&&numbers&&!/\d/.test(text)){
         let sentence=0
         text=text.replace(/[.!?](?= |$)/g,c=>sentence++%4?c:c+' Log entry '+Math.floor(100+Math.random()*900)+'.')
       }
       if(!punctuation)text=text.replace(/[^a-zA-Z0-9 ]/g,'')
       if(!capitals)text=text.toLowerCase()
       if(!standard)text=text.trim().split(/\s+/).map((word,i)=>{
         if(numbers&&i%8===4)word+=' '+Math.floor(Math.random()*1000)
         if(punctuation&&i%5===2)word+=',.!?'[i%4]
         if(capitals&&i%6===0)word=word[0].toUpperCase()+word.slice(1)
         return word
       }).join(' ')
     }
   }
   const tags=!mixable||punctuation===standard&&capitals===standard&&!numbers?'':flags.map((f,i)=>f.checked?['Punctuation','Numbers','Capitals'][i]:'').filter(Boolean).join(' + ')||'Plain'
   name=`Test · ${modes[mode]} · ${seconds}s${level===1||!graded?'':' · '+(level?'Hard':'Easy')}${tags?' · '+tags:''}`
   $('#sample').textContent=custom?(/[^ -~]/.test(text)?'Please replace non-US keyboard characters.':text.length+' characters · Whitespace is combined. Stops at the end of the text or the time limit.'):text.slice(0,100)+'…'
   $('#best').textContent='BEST · '+(data.best[name]?.toFixed(1)??'—')+' WPM'
   $<HTMLButtonElement>('#begin').disabled=!text||/[^ -~]/.test(text)
   main.querySelectorAll('.difficulty').forEach((b,i)=>b.setAttribute('aria-pressed',String(level===i)))
 }
 main.querySelectorAll<HTMLButtonElement>('.difficulty').forEach((b,i)=>b.onclick=()=>{level=i;update()})
 type.onchange=()=>{
   if(type.selectedIndex===9)timer.selectedIndex=3
   const prose=[1,2,5,6].includes(type.selectedIndex)
   flags[0].checked=flags[2].checked=prose
   flags[1].checked=false
   update()
 }
 flags.forEach(f=>f.onchange=()=>update())
 timer.onchange=()=>update(false)
 $('#shuffle').onclick=()=>update()
 area.oninput=()=>update()
 $('#begin').onclick=()=>{
   if(!text||/[^ -~]/.test(text))return
   selection=type.selectedIndex===9||type.selectedIndex===8?undefined:{mode:type.selectedIndex,time:timer.selectedIndex,level,flags:flags.map(f=>f.checked)}
   play({name,text,seconds:times[timer.selectedIndex],guide:type.selectedIndex!==7,blind:type.selectedIndex===7,stage:type.selectedIndex===7?'Blind typing · Review mistakes at the end':'Backspace to correct · Esc to pause'})
 }
 main.querySelectorAll<HTMLButtonElement>('[data-time]').forEach(b=>b.onclick=()=>{
   if(timer.disabled||type.selectedIndex===8&&!area.value.trim()){
     type.selectedIndex=2
     flags.forEach((f,i)=>f.checked=i!==1)
     update()
   }
   timer.selectedIndex=times.indexOf(Number(b.dataset.time))
   update(false)
   if($<HTMLButtonElement>('#begin').disabled)area.focus()
   else $('#begin').click()
 })
 update()
}
