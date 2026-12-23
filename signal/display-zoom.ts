import {createElement, ZoomIn, ZoomOut} from 'lucide'
import {station} from './station'
import {cleanups, $} from './state'

// The CRT mesh in cabin.ts follows the HTML panel bounds each frame.
// Move the lens too, so the virtual keyboard stays in reach at every stop.
export function displayZoom(){
 const panel=$('.console'),button=$('#displayZoom')
 const sizes=[.88,1,1.1,1.2]
 let step=1,changed=-Infinity
 const change=(n:number)=>{
   step=Math.max(0,Math.min(sizes.length-1,n))
   const factor=Math.min(sizes[step],innerWidth*.98/panel.offsetWidth)
   panel.style.setProperty('--magnify',String(factor))
   button.title=(step===3?'Reset':'Enlarge')+' display · '+Math.round(100*factor)+'% · Scroll to zoom'
   button.ariaLabel=button.title
   button.replaceChildren(createElement(step===3?ZoomOut:ZoomIn))
   if(station?.getView()==='operator')station.lookFrom([0,1.76,1.38],[0,1.052,.32],56-(factor-1)*30)
 }
 const resize=()=>change(step)
 window.addEventListener('resize',resize)
 cleanups.add(()=>window.removeEventListener('resize',resize))
 change(1)
 button.onclick=()=>change(step===3?1:step+1)
 const wheel=(e:WheelEvent)=>{
   if(e.defaultPrevented||e.ctrlKey||e.metaKey||!e.deltaY||!document.body.classList.contains('immersive'))return
   if((e.target as Element).closest('#dialPopup,dialog,header,select,input'))return
   e.preventDefault()
   if(e.timeStamp-changed<120)return
   changed=e.timeStamp
   change(step-Math.sign(e.deltaY))
 }
 window.addEventListener('wheel',wheel,{passive:false})
 cleanups.add(()=>{
   window.removeEventListener('wheel',wheel)
   const radio=$('#dialPopup')
   if(radio)radio.hidden=true
 })
}
