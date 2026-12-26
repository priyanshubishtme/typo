import {Run} from './engine'
import {passages} from './passages'
import {cleanups,data} from './state'
import './radar.css'

const groups=[
 {name:'Warm-up',lines:['the last train leaves at nine','a small light moves across the bay','follow the gold kite home','keep the beat and relax your hands']},
 {name:'Easy',lines:passages(0)},
 {name:'Medium',lines:passages(1)},
 {name:'Hard',lines:passages(2)}
]
const choices=groups.flatMap(group=>group.lines)
const effects=['Glow','Pop','Off']

// The visitor uses the regular scoring engine, without creating a saved session.
export function radar(host:HTMLElement){
 host.innerHTML=`<div class="firstRun">
 <small>QUICK PLAY</small><h2>Catch the last train</h2>
 <p>Type the passage to move the train. Use Backspace to fix mistakes.</p>
 <div class="quickTools"><label>Passage<select id="quickText"></select></label>
 <label>Typing effect<select id="quickEffect">${effects.map(e=>'<option>'+e+'</option>').join('')}</select></label></div>
 <div class="railway" aria-hidden="true"><i></i></div>
 <label class="testDrive"><span class="miniLine" id="quickPrompt"></span><input aria-label="Type the sample line" aria-describedby="quickPrompt" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"></label>
 <div class="demoLive"><b></b><b></b><output></output><button>Replay</button><button id="quickNext">Next →</button></div>
 <p class="demoHelp" role="status"></p></div>`
 const input=host.querySelector('input')!,line=host.querySelector<HTMLElement>('.miniLine')!
 const [speed,accuracy]=host.querySelectorAll('.demoLive b')
 const help=host.querySelector('.demoHelp')!,count=host.querySelector('output')!
 const picker=host.querySelector<HTMLSelectElement>('#quickText')!
 const effect=host.querySelector<HTMLSelectElement>('#quickEffect')!
 let index=0
 for(const {name,lines} of groups){
   const group=document.createElement('optgroup')
   group.label=name
   for(const text of lines){
     const label=text.split(' ').slice(0,5).join(' ')
     group.append(new Option(name+' · '+label+(label===text?'':'…'),String(index++)))
   }
   picker.append(group)
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 effect.value=data.motion&&!reduced.matches?'Glow':'Off'
 let target='',run:Run,letters:HTMLElement[]=[],timer=0
 function flash(el:HTMLElement){
   if(effect.value==='Off')return
   const glow={color:'#fff',backgroundColor:el.classList.contains('miss')?'#ce314a':'#196f73',textShadow:'0 0 10px currentColor'}
   const from=effect.value==='Pop'&&!reduced.matches&&data.motion?{...glow,transform:'translateY(-3px) scale(1.25)'}:glow
   el.animate([from,{}],{duration:240,easing:'ease-out'})
 }
 effect.onchange=()=>{
   for(const a of line.getAnimations({subtree:true}))a.cancel()
   input.focus({preventScroll:true})
   flash(letters[Math.min(run.input.length,target.length-1)])
 }
 function metrics(){
   const ms=run.started===null?0:performance.now()-run.started
   const live=run.live(ms)
   speed.textContent=(ms>=1000?Math.round(live.wpm):'—')+' WPM'
   accuracy.textContent=(run.hits?+live.accuracy.toFixed(1)+'%':'—')+' accuracy'
 }
 function draw(from:number){
   const value=run.input,pos=value.length
   let correct=0
   for(let i=0;i<pos;i++)if(value[i]===target[i])correct++
   for(let i=from;i<letters.length;i++){
     const node=letters[i]
     node.className=i<pos?value[i]===target[i]?'hit':'miss':i===pos?'aim':''
     if(i<pos)flash(node)
   }
   followCaret()
   count.textContent=correct+' / '+target.length
   host.style.setProperty('--journey',String(correct/target.length))
   clearInterval(timer)
   metrics()
   if(pos>0&&pos<target.length)timer=window.setInterval(metrics,500)
   const status=pos===target.length?value===target?'Line complete. Choose Next for another passage.':'Use Backspace to correct the highlighted letters.':
     pos?'Accuracy includes corrected mistakes.':'Tap the text to start. Quick Play stays out of your history.'
   if(help.textContent!==status)help.textContent=status
 }
 function followCaret(){
   const cursor=letters[Math.min(run.input.length,letters.length-1)]
   if(cursor.offsetTop<line.scrollTop||cursor.offsetTop+cursor.offsetHeight>line.scrollTop+line.clientHeight+1){
     line.scrollTop=Math.max(0,cursor.offsetTop-cursor.offsetHeight)
   }
 }
 function reset(focus=true){
   target=choices[picker.selectedIndex]
   input.value='';input.maxLength=target.length;run=new Run(target)
   letters=Array.from(target,c=>{
     const node=document.createElement('span')
     node.textContent=c
     return node
   })
   const words=document.createDocumentFragment()
   let word=document.createElement('span')
   for(const node of letters){
     if(node.textContent===' '){
       words.append(word,node)
       word=document.createElement('span')
     }else word.append(node)
   }
   words.append(word)
   line.replaceChildren(words)
   line.scrollTop=0
   draw(0)
   if(focus)input.focus()
 }
 input.onpaste=e=>e.preventDefault()
 input.ondrop=e=>e.preventDefault()
 input.oninput=()=>{
   const now=performance.now(),value=input.value
   let i=0
   while(i<value.length&&value[i]===run.input[i])i++
   const from=i
   while(run.input.length>i)run.key('Backspace',now)
   for(;i<value.length;i++)run.key(value[i],now)
   draw(from)
 }
 // Match the visible caret, even when a tap lands midway through the transparent input.
 input.onclick=()=>input.setSelectionRange(input.value.length,input.value.length)
 picker.onchange=()=>reset()
 host.querySelector('button')!.onclick=()=>reset()
 host.querySelector<HTMLButtonElement>('#quickNext')!.onclick=()=>{
   picker.selectedIndex=(picker.selectedIndex+1)%choices.length
   reset()
 }
 reset(false)
 const resize=new ResizeObserver(followCaret)
 resize.observe(line)
 cleanups.add(()=>{clearInterval(timer);resize.disconnect()})
}
