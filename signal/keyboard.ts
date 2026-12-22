import {station,stationView,guideKey,pageView} from './station'
import {rows,base,finger,fingers} from './engine'
import {colors,data,cleanups} from './state'
export function keyboard(el:HTMLElement,blind=false){
  const keys=new Map<string,HTMLElement>()
  for(const row of rows){
    const line=document.createElement('div')
    el.append(line)
    for(const k of row){
      const key=document.createElement('kbd')
      key.textContent=k===' '?'Space':k.toUpperCase()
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
    guideKey(blind?null:(ch||null))
    for(const [k,cap] of keys)cap.classList.toggle('lit',!blind&&k===base(ch))
    if(!station?.viewer.enabled&&data.motion)keys.get(base(key))?.animate([{transform:'translateY(4px)',filter:'brightness(2)'},{}],160)
    return !ch||blind?'':(base(ch)!==ch?'Shift + ':'')+fingers[finger(ch)]+' · '+(ch===' '?'Space':ch)
  }
}
