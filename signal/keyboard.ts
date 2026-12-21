import {shiftSideForChar} from '../legacy/src/engine/keyboard'
import {station,stationView,guideKey,pageView} from './station'
import {rows,base,finger,fingers} from './engine'
import {colors,data,cleanups} from './state'
export function keyboard(el:HTMLElement){
  const keys=new Map<string,HTMLElement>()
  for(const row of rows){
    const line=document.createElement('div')
    el.append(line)
    for(const k of row===rows[3]?['ShiftLeft',...row,'ShiftRight']:row){
      const key=document.createElement('kbd')
      key.textContent=k.startsWith('Shift')?'Shift':k===' '?'Space':k.toUpperCase()
      key.style.borderBottomColor=colors[finger(k)]
      if(row===rows[0])key.className='dark'
      line.append(key)
      keys.set(k,key)
    }
  }
  stationView('operator')
  cleanups.add(()=>{guideKey(null);pageView()})
  return (key:string,ch:string,correct=true)=>{
    if(key)station?.onKey(key,correct)
    guideKey(ch||null)
    for(const [k,cap] of keys)cap.classList.toggle('lit',k===base(ch)||k===shiftSideForChar(ch))
    if(!station?.viewer.enabled&&data.motion)keys.get(base(key))?.animate([{transform:'translateY(4px)',filter:'brightness(2)'},{}],160)
    return ch?(shiftSideForChar(ch)?(shiftSideForChar(ch)==='ShiftLeft'?'L':'R')+' Shift + ':'')+fingers[finger(ch)]+' · '+(ch===' '?'Space':ch):''
  }
}
