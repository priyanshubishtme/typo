import {catalog,isVideo,type PickItem} from './catalog'
import {esc} from './state'
import './library.css'

const shelves=['Songs','Videos','Saved']
const saveKey='typo.library.stars.'+location.pathname
function favorites(){
 try{
   const raw=JSON.parse(localStorage.getItem(saveKey)||'[]')
   return new Set<string>(Array.isArray(raw)?raw:[])
 }catch{return new Set<string>()}
}

export function library(root:HTMLElement,select:(item:PickItem)=>void){
 const stars=favorites()
 let shelf=0,current=''
 root.innerHTML=`<div class="libHeading"><strong>Library</strong><small>YouTube</small></div>
 <div class="shelves">${shelves.map(s=>`<button>${s}</button>`).join('')}</div>
 <div class="libSearch"><input type="search" placeholder="Title or artist" aria-label="Search library">
 <select aria-label="Filter collection"></select></div>
 <div class="libCount" role="status"></div><div class="picks"></div>
 <div class="libTip">Choosing a title connects to YouTube. Some videos contain mature language.</div>`
 const tips=root.querySelector<HTMLElement>('.libCount')!
 const results=root.querySelector<HTMLElement>('.picks')!
 const search=root.querySelector('input')!
 const filter=root.querySelector('select')!
 const tabs=root.querySelectorAll<HTMLButtonElement>('.shelves button')
 function inShelf(p:PickItem){
   return shelf===2?stars.has(p.id):isVideo(p)===(shelf===1)
 }
 function render(){
   const query=search.value.trim().toLowerCase()
   const picks=catalog.filter(p=>inShelf(p)&&(!filter.value||p.genre===filter.value)&&
     (p.title+' '+p.artist+' '+p.genre).toLowerCase().includes(query))
   tips.textContent=picks.length+' '+(picks.length===1?'title':'titles')+' · '+(filter.value||shelves[shelf])
   results.innerHTML=picks.map(p=>`<div class="pickRow">
    <button class="libPick" aria-pressed="${current===p.id}" data-id="${p.id}">
     <i aria-hidden="true" class="${isVideo(p)?'film':'disc'}" style="--hue:${(p.id.charCodeAt(1)*17)%360}"></i>
     <span>${esc(p.title)}<em>${esc(p.artist)}</em></span></button>
    <button class="libStar" aria-label="Save ${esc(p.title)}" aria-pressed="${stars.has(p.id)}">${stars.has(p.id)?'★':'☆'}</button>
   </div>`).join('')||`<p>${shelf===2&&!stars.size?'Star a song or video to find it here.':'No matches. Try a shorter search or change the collection.'}</p>`
   results.querySelectorAll<HTMLButtonElement>('.libPick').forEach((b,i)=>b.onclick=()=>select(picks[i]))
   results.querySelectorAll<HTMLButtonElement>('.libStar').forEach((b,i)=>b.onclick=()=>{
     const p=picks[i]
     if(stars.has(p.id))stars.delete(p.id)
     else stars.add(p.id)
     render()
     results.querySelectorAll<HTMLButtonElement>('.libStar')[Math.min(i,results.childElementCount-1)]?.focus({preventScroll:true})
     try{localStorage.setItem(saveKey,JSON.stringify([...stars]))}
     catch{tips.textContent='Saved for this session only'}
   })
 }
 function change(i:number){
   shelf=i;search.value=''
   tabs.forEach((b,k)=>b.ariaPressed=String(i===k))
   const genres=new Set(catalog.filter(p=>i===2||inShelf(p)).map(p=>p.genre))
   filter.replaceChildren(new Option('All',''),...Array.from(genres,g=>new Option(g,g)))
   results.scrollTop=0
   render()
 }
 search.oninput=filter.onchange=()=>{results.scrollTop=0;render()}
 tabs.forEach((b,i)=>b.onclick=()=>change(i))
 change(0)
 return (id='')=>{
   current=id
   results.querySelectorAll<HTMLButtonElement>('.libPick').forEach(b=>b.ariaPressed=String(id===b.dataset.id))
 }
}
