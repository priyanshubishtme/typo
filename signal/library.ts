import {localRecords} from './local-records'
import {songbook} from './songbook'
import {archive} from './night-records'
import {storage} from './vault'
import {esc,$} from './state'
import {songs,records,type PickItem} from './catalog'
import {type Cue} from './captions'
import {glyph} from './media-shell'
import './library.css'

export type Track=PickItem&{cueFile?:string,subtitles?:string,file?:File,video?:boolean,live?:boolean,lines?:string,cues?:Cue[],kind?:string,offset?:number}
export function library(sample:Track,select:(t:Track)=>void){
 const videos:Track[]=[
   {title:'Tears of Steel',artist:'Blender Institute',genre:'Video',id:'steel',video:true,
    record:'./films/steel.mp4',subtitles:'./films/steel.srt',source:'https://mango.blender.org/about/',license:'https://creativecommons.org/licenses/by/3.0/'},
   {title:'Sintel',artist:'Blender Foundation',genre:'Video',id:'sintel',video:true,
    record:'./films/sintel.mp4',subtitles:'./films/sintel.srt',source:'https://durian.blender.org/sharing/',license:'https://creativecommons.org/licenses/by/3.0/'},
   {title:'Elephants Dream',artist:'Blender Foundation / NIMk',genre:'Video',id:'dream',video:true,
    record:'./films/dream.mp4',subtitles:'./films/dream.lrc',source:'https://orange.blender.org/download/',license:'https://creativecommons.org/licenses/by/2.5/'}
 ]
 videos.push(...archive.filter(t=>t.video))
 const files:Track[]=[]
 const saved=new Set<string>(),pending=new Set<string>()
 let warning=''
 const tipBox=$('#libTip')
 async function storeTrack(t:Track,remove=false){
   if(!t.file||pending.has(t.id))return
   pending.add(t.id);warning=''
   render()
   try{
     await localRecords(remove?'delete':'put',t)
     if(remove){
       saved.delete(t.id)
       files.splice(files.indexOf(t),1)
       if(current===t){current=music[0];select(current)}
     }else{
       saved.add(t.id)
       t.artist='On device'
     }
   }catch{warning='Could not update this device. Check available storage and browser permissions.'}
   finally{pending.delete(t.id);if(tipBox.isConnected)render()}
 }
 const key='typo.library.stars.'+location.pathname
 let stars:string[]=[]
 try{const ids=JSON.parse(storage.getItem(key)||'[]');if(Array.isArray(ids))stars=ids}catch{}
 const groups=['Songs','Videos','My files','Saved']
 const music:Track[]=[...songs,...songbook,...archive.filter(t=>!t.video),sample,...records]
 const filter=$<HTMLSelectElement>('.libSearch select'),search=$<HTMLInputElement>('.libSearch input'),rows=$('.picks')
 let current=music[0],shelf=0
 $('.shelves').innerHTML=groups.map(g=>'<button>'+g+'</button>').join('')
 const tabs=Array.from(document.querySelectorAll<HTMLButtonElement>('.shelves button'))
 const aligned=new Set([...songs,...music.filter(t=>t.cueFile)].map(t=>t.id))
 function matches(t:Track){
   if(shelf!==0||!filter.value)return true
   if(filter.value==='vocals')return aligned.has(t.id)
   if(filter.value==='english-synced')return aligned.has(t.id)&&t.genre==='English'
   if(filter.value==='hindi-synced')return aligned.has(t.id)&&t.genre==='Hindi'
   return filter.value===t.genre
 }
 function render(){
   const group=[music,videos,files,[...music,...videos].filter(t=>stars.includes(t.id))][shelf]
   const query=search.value.toLowerCase().trim()
   const picks=group.filter(p=>matches(p)&&(p.title+' '+p.artist).toLowerCase().includes(query))
   $('#libCount').textContent=String(picks.length).padStart(2,'0')
   rows.innerHTML=picks.map(t=>`<div class="pickRow"><button class="libPick" aria-pressed="${t===current}">
    <span class="miniDisc" style="--hue:${t.id.charCodeAt(2)*41}">${t.video?glyph.video:glyph.disc}</span>
    <span>${esc(t.title)}${t.id==='1556580'?' · E':''}<em>${esc(t.artist)} · ${t.kind|| (t.source?'Synced':t.genre)}</em></span></button>
    ${files.includes(t)?t.file?'<button class="keepFile" '+(pending.has(t.id)?'disabled':'')+'>'+(pending.has(t.id)?'Saving…':saved.has(t.id)?'Remove':'Keep')+'</button>':'':'<button class="libStar" aria-label="Favorite '+esc(t.title).replaceAll('"','&quot;')+'" aria-pressed="'+stars.includes(t.id)+'">'+glyph.star+'</button>'}</div>`).join('')||
   '<p>'+(shelf===2?'Drop audio or video here. Add matching captions at the same time.':shelf===3?'Star a track to keep it here.':'No matches.')+'</p>'
   rows.querySelectorAll<HTMLElement>('.pickRow').forEach((row,i)=>{
     row.querySelector<HTMLButtonElement>('.libPick')!.onclick=()=>{current=picks[i];render();select(current);if(innerWidth<840)$('.receiver').scrollIntoView()}
     const keep=row.querySelector<HTMLButtonElement>('.keepFile')
     if(keep)keep.onclick=()=>{
       const t=picks[i],remove=saved.has(t.id)
       if(remove&&!confirm('Remove this saved copy and its captions from this browser?'))return
       void storeTrack(t,remove)
     }
     const star=row.querySelector<HTMLButtonElement>('.libStar')
     if(star)star.onclick=()=>{
       const id=picks[i].id
       stars=stars.includes(id)?stars.filter(k=>k!==id):[...stars,id]
       render()
       try{storage.setItem(key,JSON.stringify(stars))}catch{$('.libTip').textContent='Favorites available this session only.'}
       rows.querySelectorAll<HTMLButtonElement>('.libStar')[i]?.focus({preventScroll:true})
     }
   })
   const tip=['Synced lyrics follow the vocals. Hindi + folk uses Roman script. E = explicit.','Binbataye has synced Hindi lyrics. Elephants Dream has dialogue excerpts. Timed drills use practice text.','Keep saves an unencrypted copy and captions in this browser. Unsaved files disappear when you leave.','Favorites are saved in this browser.'][shelf]
   tipBox.innerHTML=shelf===2?'<p>'+esc(warning||tip)+'</p><label class="addLocal" for="tracks">'+glyph.upload+' Upload audio or video</label>':tip
 }
 function change(i:number){
   shelf=i;search.value='';rows.scrollTop=0
   tabs.forEach((b,k)=>b.ariaPressed=String(i===k))
   filter.replaceChildren(new Option('All',''),new Option('Synced lyrics only','vocals'),new Option('English · synced','english-synced'),new Option('Hindi + folk · synced','hindi-synced'),...Array.from(new Set(music.map(t=>t.genre)),t=>new Option(t,t)))
   filter.hidden=i!==0
   if(i===0&&songbook.length)filter.value='vocals'
   render()
 }
 tabs.forEach((b,i)=>b.onclick=()=>change(i))
 search.oninput=filter.onchange=()=>{rows.scrollTop=0;render()}
 change(0)
 void localRecords('read').then(list=>{
   if(!tipBox.isConnected)return
   for(const t of list){if(!saved.has(t.id)){files.push(t);saved.add(t.id)}}
   if(shelf===2)render()
 }).catch(()=>{warning='Device storage unavailable. Files will stay in this tab only.';if(tipBox.isConnected&&shelf===2)render()})
 return {initial:current,render,update(t:Track){if(saved.has(t.id))void storeTrack(t)},add(items:Track[]){files.unshift(...items);current=items[0];change(2);select(current)}}
}
