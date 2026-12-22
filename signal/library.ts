import {catalog,records,isVideo,type PickItem} from './catalog'
import {esc} from './state'
import './library.css'

const shelves=['Songs','Videos','Records','Saved']
const all=[...catalog,...records]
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
 root.innerHTML=`<div class="libHeading"><strong>Library</strong><small>KESTREL FM</small></div>
 <div class="shelves">${shelves.map(s=>`<button>${s}</button>`).join('')}</div>
 <div class="libSearch"><input type="search" placeholder="Title or artist" aria-label="Search library">
 <select aria-label="Filter collection"></select></div>
 <div class="libCount" role="status"></div><div class="picks"></div>
 <div class="libTip"></div>`
 const tips=root.querySelector<HTMLElement>('.libCount')!
 const results=root.querySelector<HTMLElement>('.picks')!
 const search=root.querySelector('input')!
 const filter=root.querySelector('select')!
 const tabs=root.querySelectorAll<HTMLButtonElement>('.shelves button')
 function inShelf(p:PickItem){
   if(shelf===3)return stars.has(p.id)
   if(shelf===2)return !!p.record
   return !p.record&&isVideo(p)===(shelf===1)
 }
 function render(){
   const normalize=(s:string)=>s.toLowerCase().replace(/['’]/g,'').trim()
   const query=normalize(search.value)
   const picks=all.filter(p=>inShelf(p)&&(!filter.value||p.genre===filter.value)&&
     normalize(p.title+' '+p.artist+' '+p.genre).includes(query))
   tips.textContent=picks.length+' '+(picks.length===1?'title':'titles')+' · '+(filter.value||shelves[shelf])
   results.innerHTML=picks.map(p=>`<div class="pickRow">
    <button class="libPick" aria-pressed="${current===p.id}" data-id="${p.id}">
     <i aria-hidden="true" class="${isVideo(p)?'film':'disc'}" style="--hue:${(p.id.charCodeAt(1)*17)%360}"></i>
     <span>${esc(p.title)}<em>${esc(p.artist)}</em></span></button>
    <button class="libStar" aria-label="Save ${esc(p.title)}" aria-pressed="${stars.has(p.id)}">${stars.has(p.id)?'★':'☆'}</button>
   </div>`).join('')||`<p>${shelf===3&&!stars.size?'Star a song or video to find it here.':'No matches. Try a shorter search or change the collection.'}</p>`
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
   root.querySelector('.libTip')!.textContent=i===2?'Full instrumentals hosted by Typo. Choose a record and press Play.':'Songs and videos connect to YouTube. Some contain mature language. Try Records for built-in audio.'
   const genres=new Set(all.filter(p=>i===3||inShelf(p)).map(p=>p.genre))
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
