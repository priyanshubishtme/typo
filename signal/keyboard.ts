import {rows,base,finger,fingers} from './engine'
import {colors,data,cleanups} from './state'
export function keyboard(el:HTMLElement){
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
  let active=true,last='',want=''
  let scene:ReturnType<typeof import('./desk').desk>|undefined
  cleanups.add(()=>{ active=false; scene?.dispose() })
  if(data.graphics!=='2D')import('./desk').then(({desk})=>{
    if(!active)return
    const gl=document.createElement('canvas').getContext('webgl2',{alpha:true,antialias:data.graphics==='High'})
    if(gl){
      scene=desk(el,gl)
      scene.update(last,want)
    }
  })
  return (key:string,ch:string)=>{
    last=key
    want=ch
    scene?.update(key,ch)
    for(const [k,cap] of keys)cap.classList.toggle('lit',k===base(ch))
    if(!scene&&data.motion)keys.get(base(key))?.animate([{transform:'translateY(4px)',filter:'brightness(2)'},{}],160)
    return ch?(base(ch)!==ch?'Shift + ':'')+fingers[finger(ch)]+' · '+(ch===' '?'Space':ch):''
  }
}
