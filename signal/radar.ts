import {Run} from './engine'
import './radar.css'

// No synthetic history. The visitor can rehearse the actual scoring rule
// without polluting a personal best or writing anything to storage.
export function radar(host:HTMLElement){
 const target='the last train leaves at nine'
 let run=new Run(target),elapsed=0
 host.innerHTML=`<div class="firstRun">
 <small>QUICK PLAY &nbsp; / &nbsp; 01</small><h2>Catch the last train</h2>
 <p>Type the message to send the train across the bridge. Backspace repairs a miss.</p>
 <div class="railway" aria-hidden="true"><i></i></div><label class="testDrive"><span class="miniLine"></span><input aria-label="Type the sample line" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="${target.length}"></label>
 <div class="demoLive"><b></b><b></b><output></output><button>Replay</button></div>
 <p class="demoHelp" role="status"></p></div>
 `
 const input=host.querySelector('input')!,line=host.querySelector<HTMLElement>('.miniLine')!
 const [speed,accuracy]=host.querySelectorAll('.demoLive b')
 const help=host.querySelector('.demoHelp')!
 function draw(){
   const pos=run.input.length
   const correct=Array.from(run.input).filter((c,i)=>c===target[i]).length
   host.querySelector('output')!.textContent=correct+' / '+target.length
   host.style.setProperty('--journey',String(correct/target.length))
   line.replaceChildren(...Array.from(target,(letter,i)=>{
     const s=document.createElement('span')
     s.className=i<pos?letter===run.input[i]?'hit':'miss':i===pos?'aim':''
     s.textContent=letter
     return s
   }))
   const metrics=run.live(elapsed)
   speed.textContent=(elapsed>=1000?Math.round(metrics.wpm):'—')+' WPM'
   accuracy.textContent=(run.hits?+metrics.accuracy.toFixed(1)+'%':'—')+' accuracy'
   help.textContent=pos===target.length?run.input===target?'Line complete. Try a timed test next.':'Use Backspace to correct the highlighted letters.':
     pos?'Speed counts complete, correct words.':'Tap the message to start. This warm-up stays out of your history.'
 }
 input.onpaste=e=>e.preventDefault()
 input.ondrop=e=>e.preventDefault()
 input.oninput=()=>{
   const now=performance.now()
   const value=input.value
   let i=0
   while(i<value.length&&value[i]===run.input[i])i++
   while(run.input.length>i)run.key('Backspace',now)
   for(;i<value.length;i++)run.key(value[i],now)
   elapsed=now-(run.started??now)
   draw()
 }
 host.querySelector('button')!.onclick=()=>{input.value='';elapsed=0;run=new Run(target);draw();input.focus()}
 draw()
}

