import {storage} from './vault'
import {esc,$} from './state'
import {songs,records,type PickItem} from './catalog'
import {type Cue} from './captions'
import {glyph} from './media-shell'
import './library.css'

export type Track=PickItem&{subtitles?:string,file?:File,video?:boolean,live?:boolean,lines?:string,cues?:Cue[],kind?:string,offset?:number}
export function library(sample:Track,select:(t:Track)=>void){
 const short=(id:string,title:string,script:string):Track=>({
   id,title,artist:'Typo Originals',genre:'Video',video:true,record:'./films/'+id+'.mp4',kind:'Story prompts',
   cues:script.split('|').map((text,i)=>({start:i*4,end:(i+1)*4,text}))
 })
 const videos:Track[]=[
   {title:'Tears of Steel',artist:'Blender Institute',genre:'Video',id:'steel',video:true,
    record:'./films/steel.mp4',subtitles:'./films/steel.srt',source:'https://mango.blender.org/about/',license:'https://creativecommons.org/licenses/by/3.0/'},
   short('harbor','The last ferry','Dusk at the pier.|One boat left.|A lamp swings.|The waves glow.|Two shadows pass.|I see a friend.|Ring the bell.|We made it.'),
   short('summit','Above the pines','Lift the basket.|Up we go.|The trees blur.|A cold breeze.|We clear the hill.|Look down now.|A sea of green.|The sky is ours.'),
   short('midnight','Midnight express','Catch the bus.|Two seats left.|The engine hums.|Neon on glass.|Count the lights.|My stop is near.|Wake me up.|Home at last.')
 ]
 const files:Track[]=[]
 const key='typo.library.stars.'+location.pathname
 let stars:string[]=[]
 try{const ids=JSON.parse(storage.getItem(key)||'[]');if(Array.isArray(ids))stars=ids}catch{}
 const groups=['Songs','Videos','My files','Saved']
 const music:Track[]=[...songs,sample,...records]
 const filter=$<HTMLSelectElement>('.libSearch select'),search=$<HTMLInputElement>('.libSearch input'),rows=$('.picks')
 let current=music[0],shelf=0
 $('.shelves').innerHTML=groups.map(g=>'<button>'+g+'</button>').join('')
 const tabs=Array.from(document.querySelectorAll<HTMLButtonElement>('.shelves button'))
 function render(){
   const group=[music,videos,files,[...music,...videos].filter(t=>stars.includes(t.id))][shelf]
   const picks=group.filter(p=>(!filter.value||filter.value===p.genre)&&(p.title+' '+p.artist).toLowerCase().includes(search.value.toLowerCase().trim()))
   $('#libCount').textContent=String(picks.length).padStart(2,'0')
   rows.innerHTML=picks.map(t=>`<div class="pickRow"><button class="libPick" aria-pressed="${t===current}">
    <span class="miniDisc" style="--hue:${t.id.charCodeAt(2)*41}">${t.video?glyph.video:glyph.disc}</span>
    <span>${esc(t.title)}${t.id==='1556580'?' · E':''}<em>${esc(t.artist)} · ${t.kind|| (t.source?'Synced':t.genre)}</em></span></button>
    ${files.includes(t)?'':'<button class="libStar" aria-label="Favorite '+esc(t.title).replaceAll('"','&quot;')+'" aria-pressed="'+stars.includes(t.id)+'">'+glyph.star+'</button>'}</div>`).join('')||
   '<p>'+(shelf===2?'Drop audio or video here. Add matching captions at the same time.':shelf===3?'Star a track to keep it here.':'No matches.')+'</p>'
   rows.querySelectorAll<HTMLElement>('.pickRow').forEach((row,i)=>{
     row.querySelector<HTMLButtonElement>('.libPick')!.onclick=()=>{current=picks[i];render();select(current);if(innerWidth<840)$('.receiver').scrollIntoView()}
     const star=row.querySelector<HTMLButtonElement>('.libStar')
     if(star)star.onclick=()=>{
       const id=picks[i].id
       stars=stars.includes(id)?stars.filter(k=>k!==id):[...stars,id]
       render()
       try{storage.setItem(key,JSON.stringify(stars))}catch{$('.libTip').textContent='Favorites available this session only.'}
       rows.querySelectorAll<HTMLButtonElement>('.libStar')[i]?.focus({preventScroll:true})
     }
   })
   const tip=['Synced vocals first · E marks explicit content.','One captioned film and three original typing stories.','Files stay in this tab. Export captions before leaving.','Favorites are saved in this browser.'][shelf]
   $('.libTip').innerHTML=shelf===2?'<p>'+tip+'</p><label class="addLocal" for="tracks">'+glyph.upload+' Upload audio or video</label>':tip
 }
 function change(i:number){
   shelf=i;search.value='';rows.scrollTop=0
   tabs.forEach((b,k)=>b.ariaPressed=String(i===k))
   filter.replaceChildren(new Option('All',''),...Array.from(new Set(music.map(t=>t.genre)),t=>new Option(t,t)))
   filter.hidden=i!==0
   render()
 }
 tabs.forEach((b,i)=>b.onclick=()=>change(i))
 search.oninput=filter.onchange=()=>{rows.scrollTop=0;render()}
 change(0)
 return {initial:current,render,add(items:Track[]){files.unshift(...items);current=items[0];change(2);select(current)}}
}
