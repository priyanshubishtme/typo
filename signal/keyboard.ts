import {shiftSideForChar} from '../legacy/src/engine/keyboard'
import {station,stationView,guideKey,pageView} from './station'
import {rows,base,finger,fingers,shiftKey} from './engine'
import {colors,data,cleanups} from './state'
export function keyboard(el:HTMLElement){
  const keys=new Map<string,HTMLElement>()
  for(const row of rows){
    const line=document.createElement('div')
    el.append(line)
    const bottom=row===' '&&el.closest('.console')
    for(const k of bottom?['CapsLock',' ','Backspace']:row===rows[3]?['ShiftLeft',...row,'ShiftRight']:row){
      const key=document.createElement('kbd')
      key.textContent=k.startsWith('Shift')?'Shift':k===' '?'Space':k.toUpperCase()
      key.dataset.code=k
      key.setAttribute('role','button')
      key.tabIndex=-1
      key.ariaLabel=key.textContent
      if(k==='CapsLock')key.textContent='⇪'
      if(k==='Backspace')key.textContent='⌫'
      if(k.startsWith('Shift'))key.textContent='⇧'
      if(k.length===1&&k!==' '&&!/[a-z]/.test(k))key.dataset.shift=shiftKey(k)
      key.style.borderBottomColor=colors[k==='ShiftLeft'||k==='CapsLock'?0:k==='Backspace'?9:finger(k)]
      if(row===rows[0])key.className='dark'
      key.onclick=()=>window.dispatchEvent(new CustomEvent('deskkey',{detail:k}))
      line.append(key)
      keys.set(k,key)
    }
  }
  stationView('operator')
  cleanups.add(()=>{guideKey(null);pageView()})
  let previous='',prevShift:string|null=null
  return (key:string,ch:string,correct=true)=>{
    if(key&&station?.viewer.enabled)station.onKey(key,correct)
    const next=ch?base(ch):'',shift=ch?shiftSideForChar(ch):null
    if(previous!==next||prevShift!==shift){
      guideKey(ch||null)
      keys.get(previous)?.classList.remove('lit')
      keys.get(next)?.classList.add('lit')
      if(prevShift)keys.get(prevShift)?.classList.remove('lit')
      if(shift)keys.get(shift)?.classList.add('lit')
      previous=next
      prevShift=shift
    }
    if(!station?.viewer.enabled&&key&&(data.motion||!correct))keys.get(base(key))?.animate([
      {transform:'translateY(4px)',background:correct?'#ffcf72':'#ff756c'},
      {}
    ],correct?170:360)
    return ch?(shift?(shift==='ShiftLeft'?'L':'R')+' Shift + ':'')+fingers[finger(ch)]+' · '+(ch===' '?'Space':ch):''
  }
}
