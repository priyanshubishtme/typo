import {station,guideKey} from './station'
import {cleanups,$,esc} from './state'
import {fx,keySound} from './sound'

export function warmup(){
 const phrases=['flash','a sad lad','ask dad','fall','shall']
 let row=0,at=0
 const out=$('#deskPrompt'),hint=$('#warmHint')
 const keys=[...'asdfghjkl; ']
 const buttons=keys.map(k=>{
   const b=document.createElement('button')
   b.textContent=k===' '?'Space':k.toUpperCase()
   b.onclick=()=>{press(k);b.blur()}
   $('#tapRow').append(b)
   return b
 })
 function paint(){
   const text=phrases[row]
   out.innerHTML='<span>'+esc(text.slice(0,at))+'</span><mark>'+(text[at]===' '?'␣':text[at])+'</mark>'+text.slice(at+1)
   buttons.forEach((b,i)=>b.classList.toggle('lit',keys[i]===text[at]))
   guideKey(text[at])
 }
 function press(k:string){
   if(document.querySelector('dialog[open]'))return
   const key=k==='Space'?' ':k
   if(key==='Backspace'){at=Math.max(0,at-1);paint();return}
   if(key.length!==1){station?.keyboard.pressKey(k,true);return}
   const correct=key.toLowerCase()===phrases[row][at]
   keySound(correct,key)
   station?.onKey(key,correct)
   if(correct)at++
   hint.textContent=correct?'Keep going':'Try the gold key again'
   if(at===phrases[row].length){
     fx('win');at=0;row=(row+1)%phrases.length
     hint.textContent=row?'Sent! Next message':'Five sent! Try a lesson.'
   }
   paint()
 }
 const virtual=(e:Event)=>press((e as CustomEvent<string>).detail)
 const physical=(e:KeyboardEvent)=>{
   if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||e.defaultPrevented||e.target instanceof HTMLInputElement||document.querySelector('dialog[open]'))return
   if(e.key===' '&&(e.target as Element)?.closest?.('a,button,summary'))return
   if(e.key===' '||e.key==='Backspace')e.preventDefault()
   if(e.key.length===1||e.key==='Backspace')press(e.key)
 }
 window.addEventListener('deskkey',virtual)
 window.addEventListener('keydown',physical)
 cleanups.add(()=>{guideKey(null);window.removeEventListener('deskkey',virtual);window.removeEventListener('keydown',physical)})
 paint()
}