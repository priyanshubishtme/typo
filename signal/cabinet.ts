import {$,data,save,cleanups} from './state'

export function cabinet(){
 const consoleView=$('.console')
 const frame=$('#cabinetMode')
 const screen=$('#expandGame')
 const info=$('#screenStatus')
 const draw=()=>{
   consoleView.dataset.cabinet=data.arcadeFrame?'on':'off'
   consoleView.classList.toggle('tubes',data.arcadeFrame&&data.scanlines)
   frame.setAttribute('aria-pressed',String(data.arcadeFrame))
   frame.textContent=data.arcadeFrame?'Retro glass':'Clear glass'
   frame.title='Toggle the rounded tube frame and edge shading'
   screen.setAttribute('aria-pressed',String(!!document.fullscreenElement))
   screen.textContent=document.fullscreenElement?'Window':'Full screen'
 }
 frame.onclick=()=>{data.arcadeFrame=!data.arcadeFrame;draw();save()}
 screen.onclick=async()=>{
   try{
     if(document.fullscreenElement)await document.exitFullscreen()
     else await document.documentElement.requestFullscreen()
   }catch{info.textContent='Full screen unavailable. Use your browser’s full screen command.'}
 }
 document.addEventListener('fullscreenchange',draw)
 cleanups.add(()=>document.removeEventListener('fullscreenchange',draw))
 draw()
}
