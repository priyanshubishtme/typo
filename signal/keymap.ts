import {Keyboard,createElement} from 'lucide'
import {reviewText} from './drills'
import {analyze,base,rows,fingers,finger,shiftKey} from './engine'
import {keys,keyProfile,ranked} from './analytics'
import {play} from './session'
import {$,main,esc,data,cleanups} from './state'

const label=(k:string)=>k===' '?'Space':k.toUpperCase()
const cap=(k:string)=>esc(label(k))
const pairLabel=(s:string)=>esc([...s.replaceAll(' ','␣')].join(' → '))
const ms=(n:number|null)=>n===null?'—':Math.max(1,Math.round(n))+' ms'
const pct=(n:number|null)=>n===null?'—':+n.toFixed(1)+'%'
const fingerName=(k:string)=>fingers[finger(k)]
const modes=['Fingers','Speed','Accuracy','Usage']
const scales=[
 ['Pinky','Ring','Middle','Index L','Thumbs','Index R'],
 ['Fastest','Faster','Slower','Slowest'],
 ['98% +','95–<98%','90–<95%','Below 90%'],
 ['Most','High','Low','Least']
]
const colors=['#ed99ba','#97dfc7','#bb9df4','#ffd579','#e2dcff','#ff9d77','#bb9df4','#97dfc7','#ed99ba']
const heat=['#73e9ce','#aadbf9','#ffc579','#ff8095']

export function keymap(){
 const {weak,pairs,speed}=analyze(data.stats)
 const profile=keyProfile(data.stats)
 const order=ranked(profile)
 const fast=order[0],slow=order.length>1?order.at(-1):undefined
 const missed=[...profile].filter(p=>p.errors).sort((a,b)=>b.errors-a.errors)[0]
 const fingerOrder=speed.filter(f=>f.count>=3)
 const top=fingerOrder[0]
 const topKey=order.find(p=>fingerName(p.key)===top?.name)?.key??
   profile.filter(p=>fingerName(p.key)===top?.name).sort((a,b)=>b.count-a.count)[0]?.key
 let mode=0,before=false
 let selected=keys.indexOf('a')
 const highlight=(title:string,key?:string,note='Keep typing')=>`<button data-pick="${key?keys.indexOf(key):-1}" ${key?'':'disabled'}>
 ${title}<b>${key?cap(key):'—'}</b><span>${note}</span></button>`
 $('#keyboardLog').innerHTML=`<div class="logRow"><h3>${createElement(Keyboard).outerHTML} Keyboard insights</h3><small>US QWERTY · ALL TIME</small></div>
 <div class="keyHighlights">
 ${highlight('Fastest key',fast?.key,fast?ms(fast.time)+' · '+fast.count+' samples':undefined)}
 ${highlight('Slowest key',slow?.key,slow?ms(slow.time)+' · '+slow.count+' samples':undefined)}
 ${highlight('Most missed',missed?.key,missed?missed.errors+' misses in '+missed.hits:'No misses')}
 <button data-pick="${topKey?keys.indexOf(topKey):-1}" ${top?'':'disabled'}>Fastest finger<b>${top?.name??'—'}</b><span>${top?ms(top.time)+' · '+top.count+' samples':'Keep typing'}</span></button>
 </div>
 <div class="bindingGrid"><div class="keyExplorer">
 <div class="mapModes">${modes.map(m=>`<button>${m}</button>`).join('')}</div>
 <div class="matrix" role="group" aria-label="Select a key">${rows.map(row=>`<div>${[...row].map(k=>`<button>${k===' '?'Space':esc(k)}</button>`).join('')}</div>`).join('')}</div>
 <div id="keyScale"></div>
 <p class="logNote">Click a key or press it on your keyboard. Shifted characters share a key.</p></div>
 <aside id="binding" aria-live="polite"></aside></div>
 <div class="logRow pairHeading"><h4 id="pairTitle"></h4>
 <div class="pairModes"><button>After</button><button>Before</button></div></div>
 <p id="explainKeys" class="logNote"></p><div class="pairGrid"></div><p class="logNote">Accuracy on the intended second key after a correct first key. A dash means no recorded attempts. Click a pair to practise.</p>
 <section id="nextPairs"></section>
 <div class="logRow pairHeading"><h4>Slow pairs</h4>${weak.length?'<button class="btn" id="weak">Practise missed keys →</button>':''}</div>
 <section id="slowPairs"></section>
 <p class="logNote">Pairs show average time and sample count, slowest first. Select one to practise it.</p>
 <div class="fingerReport" id="fingerStats">
 <div><h3>Finger speed · ${top?top.name+' leads':'No ranking yet'}</h3>
 <p class="logNote">Typo estimates finger use from the US keyboard layout. For example, F → J counts toward the right index finger. Time measures the gap between those two keypresses. A shorter time earns a longer bar.</p>
 <p class="logNote">Rankings require three clean transitions. Mistakes, corrections and gaps over two seconds break a sequence.</p></div>
 <div>${fingerOrder.map(f=>`<div class="meter" title="${f.count} samples">${f.name}<span style="background:${colors[fingers.indexOf(f.name)]};width:${100*Math.max(1,top.time)/Math.max(1,f.time)}%"></span>${ms(f.time)}</div>`).join('')||'<p class="logNote">Finish a few words to compare fingers.</p>'}</div>
 <section class="fingerLessons"><h4>Train a finger</h4><p class="logNote">Choose a hand position for a short drill. Each card shows the keys to reach and your average time so far.</p>
 ${fingers.map((name,i)=>{
   const samples=speed.find(f=>f.name===name)
   const assigned=profile.filter(p=>finger(p.key)===i)
   const count=samples?.count||0
   return `<button data-finger="${i}" style="--finger:${colors[i]}"><strong>${name}</strong><code>${assigned.map(p=>cap(p.key)).join(' ')}</code><span>${count>=3?ms(samples!.time)+' · '+count+' samples':count+' / 3 samples'}</span></button>`
 }).join('')}</section></div>`
 main.querySelectorAll<HTMLButtonElement>('[data-finger]').forEach((b,i)=>b.onclick=()=>{
   const home='asdf jkl;'[i]
   const drill=[...keys].filter(k=>finger(k)===i&&k!==home).map(k=>home+k+home).join(' ')
   play({name:'Practice · '+fingers[i],text:drill||'a b c d e f g h i j',strict:true,guide:true,back:'progress',
     stage:i===4?'Use your thumb for Space':'Return to '+home.toUpperCase()+' between reaches.'})
 })
 const buttons=[...main.querySelectorAll<HTMLButtonElement>('.matrix button')]
 const maxHits=Math.max(1,...profile.map(p=>p.hits))
 function tint(i:number){
   const p=profile[i]
   if(!mode)return colors[finger(p.key)]
   if(mode===1){
     if(p.count<3)return ''
     const span=(slow?.time??fast.time!)-fast.time!
     return heat[span?Math.round((p.time!-fast.time!)*3/span):0]
   }
   if(!p.hits)return ''
   if(mode===2)return heat[p.accuracy!>=98?0:p.accuracy!>=95?1:p.accuracy!>=90?2:3]
   return heat[Math.round(3*(1-p.hits/maxHits))]
 }
 function paint(){
   buttons.forEach((b,i)=>{
     const p=profile[i]
     const color=tint(i)
     b.style.setProperty('--key',color||'#78665a')
     b.classList.toggle('known',!!color)
     b.dataset.value=[fingerName(p.key),p.count>=3?String(Math.round(p.time!)):'',p.hits?Math.round(p.accuracy!)+'%':'',String(p.hits)][mode]
     b.title=[label(p.key),fingerName(p.key),ms(p.time),pct(p.accuracy),p.hits+' attempts'].join(' · ')
     b.ariaLabel=b.title
   })
   $('#keyScale').innerHTML=scales[mode].map((v,i)=>`<span style="--key:${mode?heat[i]:colors[i]}">${esc(v)}</span>`).join('')+
      (mode?`<span style="--key:#78665a">${mode===1?'Fewer than 3 samples':'Untried'}</span>`:'')
   if(mode===1)$('#keyScale').insertAdjacentHTML('beforeend','<b>ms</b>')
 }
 function drawPairs(q:string,list:typeof pairs){
   const host=$(q)
   const max=Math.max(1,...list.map(p=>p.time))
   host.innerHTML=list.map(p=>`<button style="--ratio:${100*p.time/max}%" class="${q==='#nextPairs'?'transition':'slowPair'}">${pairLabel(p.key)} <b>${ms(p.time)}</b> ×${p.n} ↗</button>`).join('')||
     '<span class="logNote">No clean pairs recorded yet. <a href="#test">Take a typing test ↗</a></span>'
   host.querySelectorAll('button').forEach((button,j)=>{
     const pair=list[j].key
     button.title='Practise '+pair.replaceAll(' ',' Space ')
     button.onclick=()=>play({name:'Pair drill · '+pair,guide:true,strict:true,
       text:Array(8).fill(pair.includes(' ')?'f'+pair+'j':pair).join(' '),
       stage:'Release the first key as the next finger moves.'})
   })
 }
 function showPairs(){
   const k=keys[selected]
   $('#pairTitle').textContent=(before?'Keys before ':'Keys after ')+label(k)
   const grid=$('.pairGrid')
   const example=k==='r'?'t':'r'
   $('#explainKeys').textContent=before?'Read left to right. '+label(example)+' → '+label(k)+' measures typing '+label(k)+' after '+label(example)+'.':'Read left to right. '+label(k)+' → '+label(example)+' measures typing '+label(example)+' after '+label(k)+'.'
   const labels=[...keys].map(other=>before?other+k:k+other)
   labels.sort((a,b)=>{
     const count=(pair:string)=>data.stats[pair[1]]?.attempts?.[pair[0]]?.[0]||0
     return count(b)-count(a)
   })
   grid.innerHTML=labels.map(pair=>{
     const [hits,misses]=data.stats[pair[1]]?.attempts?.[pair[0]]||[0,0]
     const score=hits?100*(hits-misses)/hits:null
     const tint=score===null?'#363141':heat[score>=98?0:score>=95?1:score>=90?2:3]
     return '<button style="--tint:'+tint+'" class="'+(hits?'sampled':'')+'" title="'+(hits-misses)+' of '+hits+' correct · '+cap(pair[0])+' then '+cap(pair[1])+'">'+pairLabel(pair)+'<b>'+pct(score)+'</b></button>'
   }).join('')
   grid.querySelectorAll('button').forEach((button,i)=>button.onclick=()=>play({name:'Pair drill · '+labels[i],guide:true,strict:true,text:Array(10).fill('f'+labels[i]+'j').join(' ')}))
   drawPairs('#nextPairs',pairs.filter(p=>p.key[before?1:0]===k))
 }
 function inspect(i:number){
   selected=i
   buttons.forEach((b,j)=>b.ariaPressed=String(b.classList.toggle('selected',i===j)))
   const {key:k,hits,errors,count,time,accuracy}=profile[i]
   const shift=finger(k)<4?'Right':'Left'
   const binding=k===' '?'Use either thumb':`${shift} Shift + ${esc(k)} → ${esc(shiftKey(k))}`
   $('#binding').innerHTML=`<div class="bindHead" style="--key:${colors[finger(k)]}"><kbd>${cap(k)}</kbd><div>${fingerName(k)}<span>${binding}</span></div></div>
   <dl>${[['Attempts',hits],['Correct',hits-errors],['Misses',errors],['Accuracy',pct(accuracy)],['Avg. time',ms(time)],['Clean transitions',count]].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
   <button class="btn hot" id="singleDrill">Practise ${cap(k)} →</button>`
   $('#singleDrill').onclick=()=>play({name:'Key drill · '+label(k),guide:true,strict:true,
     text:k===' '?'a s d f j k l job by the sea':reviewText([k])+' '+[k,shiftKey(k),k,shiftKey(k)].join(' ')})
   showPairs()
 }
 function switcher(q:string,update:(i:number)=>void){
   const group=main.querySelectorAll<HTMLButtonElement>(q+' button')
   group.forEach((b,i)=>{
     b.ariaPressed=String(i===0)
     b.onclick=()=>{
       group.forEach((item,n)=>item.ariaPressed=String(i===n))
       update(i)
     }
   })
 }
 switcher('.mapModes',i=>{mode=i;paint()})
 switcher('.pairModes',i=>{before=!!i;showPairs()})
 buttons.forEach((b,i)=>b.onclick=()=>inspect(i))
 main.querySelectorAll<HTMLButtonElement>('[data-pick]').forEach(b=>b.onclick=()=>inspect(Number(b.dataset.pick)))
 if($('#weak'))$('#weak').onclick=()=>play({name:'Flight log · Review',guide:true,strict:true,text:reviewText(weak.slice(0,5))})
 function press(e:KeyboardEvent){
   if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.isComposing||e.key.length!==1)return
   if((e.target as Element)?.closest?.('input,select,textarea,[contenteditable]'))return
   const i=keys.indexOf(base(e.key))
   if(i<0)return
   if(e.key===' '){
     if((e.target as Element)?.closest?.('button,a,summary')||!$('#keyboardLog').matches(':hover'))return
     e.preventDefault()
   }
   inspect(i)
   $('.matrix').scrollIntoView({block:'nearest'})
 }
 window.addEventListener('keydown',press)
 cleanups.add(()=>window.removeEventListener('keydown',press))
 paint()
 inspect(selected)
 drawPairs('#slowPairs',pairs.slice(0,5))
}
