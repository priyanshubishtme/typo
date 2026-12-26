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
export const films:Track[]=[
   {title:'Tears of Steel',artist:'Blender Institute',genre:'Video',id:'steel',video:true,
    record:'./films/steel.mp4',subtitles:'./films/steel.srt',source:'https://mango.blender.org/about/',license:'https://creativecommons.org/licenses/by/3.0/'},
   {title:'Sintel',artist:'Blender Foundation',genre:'Video',id:'sintel',video:true,
    record:'./films/sintel.mp4',subtitles:'./films/sintel.srt',source:'https://durian.blender.org/sharing/',license:'https://creativecommons.org/licenses/by/3.0/'},
   {title:'Elephants Dream',artist:'Blender Foundation / NIMk',genre:'Video',id:'dream',video:true,
    record:'./films/dream.mp4',subtitles:'./films/dream.lrc',source:'https://orange.blender.org/download/',license:'https://creativecommons.org/licenses/by/2.5/'}
 ]
export function library(sample:Track,select:(t:Track)=>void){
 const videos=[...films,...archive.filter(t=>t.video)]
 const scores=[
   ['Blue Meridian','launch at dawn','watch the blue rim','count the clouds','cross the bay','keep the wings level','clear the hill','turn toward home','land by the lake'],
   ['Apricot Line','lanterns glow','board the last train','take a window seat','sunset on the rails','past the old mill','listen for the bell','next stop river road','meet me at the gate'],
   ['Paper Moons','fold a star','leave a note','draw a silver line','trace the moon','open the letter','read it twice','make a wish','send it home']
 ]
 function studio(index:number,video=false):Track{
   const [name,...phrases]=scores[index]
   return {id:'studio-'+(video?'view':'audio')+index,artist:'Typo Studio',title:name+(video?' · Film':''),video,
     genre:video?'Video':'Instrumentals',kind:'Beat drill',
     record:'./studio/'+(video?'view'+index+'.mp4':'signal'+index+'.mp3'),
     cues:phrases.map((text,j)=>({text,start:4*j,end:4*j+4}))}
 }
 videos.push(studio(0,true),studio(1,true))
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
       if(current===t){queue=[];current=music[0];select(current)}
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
 const music:Track[]=[...songs,...songbook,...archive.filter(t=>!t.video),sample,...scores.map((_,i)=>studio(i)),...records]
 const filter=$<HTMLSelectElement>('.libSearch select'),search=$<HTMLInputElement>('.libSearch input'),rows=$('.picks')
 let current=music[0],shelf=0
 $('.shelves').innerHTML=groups.map(g=>'<button>'+g+'</button>').join('')
 const tabs=Array.from(document.querySelectorAll<HTMLButtonElement>('.shelves button'))
 const aligned=new Set([...songs,...music.filter(t=>t.cueFile)].map(t=>t.id))
 // A playlist only contains bundled recordings with actual timed vocals.
 const mixes=[
   {name:'First songs',ids:['csd42','csd38','csd28','csd29','csd21','ball','shenandoah']},
   {name:'Hindi & folk',ids:['binbataye','bhagwan','beti','shaadi','vivah','haldi']},
   {name:'Indie night',ids:['1481500','1559614','1530532','csd23']},
   {name:'World tour',ids:['binbataye','1348566','34276','1839762','1559614','964535']}
 ].map(m=>({name:m.name,tracks:m.ids.flatMap(id=>music.filter(t=>t.id===id&&aligned.has(id)))}))
 let queue:Track[]=[]
 function queueControls(){
   const at=queue.indexOf(current)
   $('#queueBar').hidden=at<0||queue.length<2
   $('#queuePosition').textContent=(at+1)+' / '+queue.length
   $<HTMLButtonElement>('#previousSong').disabled=at<=0
   $<HTMLButtonElement>('#nextSong').disabled=at<0||at===queue.length-1
 }
 function choose(track:Track,list:Track[]){
   queue=list;current=track;render();select(track)
 }
 for(const [id,step] of [['previousSong',-1],['nextSong',1]] as const){
   $('#'+id).onclick=()=>{
     const next=queue[queue.indexOf(current)+step]
     if(next)choose(next,queue)
   }
 }
 // Keep each shelf's search when switching between music, film and uploads.
 const queries=['','','','']
 let lastFilter=songbook.length?'vocals':''
 const normalize=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
 function matches(t:Track){
   if(shelf!==0||!filter.value)return true
   if(filter.value==='studio')return t.id.startsWith('studio-')
   if(filter.value==='vocals')return aligned.has(t.id)
   if(filter.value==='english-synced')return aligned.has(t.id)&&t.genre==='English'
   if(filter.value==='hindi-synced')return aligned.has(t.id)&&t.genre==='Hindi'
   if(filter.value.startsWith('mix-'))return true
   return filter.value===t.genre
 }
 function render(){
   queueControls()
   const mix=shelf===0&&filter.value.startsWith('mix-')?mixes[Number(filter.value.slice(4))]:undefined
   const savedOrder=stars.flatMap(id=>[...music,...videos].filter(t=>t.id===id))
   const group=mix?.tracks??[music,videos,files,savedOrder][shelf]
   const query=normalize(search.value).split(/\s+/)
   const picks=group.filter(p=>{
     const label=normalize(p.title+' '+p.artist+' '+p.genre)
     return matches(p)&&query.every(token=>label.includes(token))
   })
   $('#libCount').textContent=String(picks.length).padStart(2,'0')
   rows.innerHTML=picks.length?picks.map(t=>`<div class="pickRow"><button class="libPick" aria-pressed="${t===current}">
    <span class="miniDisc" style="--hue:${t.id.charCodeAt(2)*41}">${t.video?glyph.video:glyph.disc}</span>
    <span>${esc(t.title)}${t.id==='1556580'?' · E':''}<em>${esc(t.artist)} · ${t.kind|| (t.source?'Synced':t.genre)}</em></span></button>
    ${files.includes(t)?t.file?'<button class="keepFile" '+(pending.has(t.id)?'disabled':'')+'>'+(pending.has(t.id)?'Saving…':saved.has(t.id)?'Remove':'Keep')+'</button>':'':'<button class="libStar" aria-label="Favorite '+esc(t.title).replaceAll('"','&quot;')+'" aria-pressed="'+stars.includes(t.id)+'">'+glyph.star+'</button>'}</div>`).join(''):
   (search.value.trim()||shelf===0&&filter.value)?'<button class="btn" id="clearShelf">No matches · Clear filters</button>':
   '<p>'+(shelf===2?'Drop audio or video here. Add matching captions at the same time.':shelf===3?'Star a track to keep it here.':'No matches.')+'</p>'
   const clear=rows.querySelector<HTMLButtonElement>('#clearShelf')
   if(clear)clear.onclick=()=>{search.value='';filter.value='';render();search.focus()}
   rows.querySelectorAll<HTMLElement>('.pickRow').forEach((row,i)=>{
     row.querySelector<HTMLButtonElement>('.libPick')!.onclick=()=>choose(picks[i],picks)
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
       if(shelf===3)queue=queue.filter(t=>stars.includes(t.id))
       render()
       try{storage.setItem(key,JSON.stringify(stars))}catch{$('.libTip').textContent='Favorites available this session only.'}
       rows.querySelectorAll<HTMLButtonElement>('.libStar')[i]?.focus({preventScroll:true})
     }
   })
   const tip=['Synced lyrics follow the vocals. Hindi + folk uses Roman script. E = explicit.','Binbataye has synced Hindi lyrics. Elephants Dream has dialogue excerpts. Timed drills use practice text.','Keep saves an unencrypted copy and captions in this browser. Unsaved files disappear when you leave.','Star songs or videos in the order you want. Select one to load your playlist.'][shelf]
   tipBox.innerHTML=shelf===2?'<p>'+esc(warning||tip)+'</p><label class="addLocal" for="tracks">'+glyph.upload+' Upload audio or video</label>':tip
 }
 function change(i:number){
   queries[shelf]=search.value
   if(shelf===0&&filter.options.length)lastFilter=filter.value
   shelf=i;search.value=queries[i];rows.scrollTop=0
   tabs.forEach((b,k)=>b.ariaPressed=String(i===k))
   filter.replaceChildren(new Option('All',''),new Option('Studio originals','studio'),new Option('Synced','vocals'),
     new Option('English · synced','english-synced'),new Option('Hindi + folk · synced','hindi-synced'),
     ...mixes.map((m,i)=>new Option(m.name+' · '+m.tracks.length,'mix-'+i)),
     ...Array.from(new Set(music.map(t=>t.genre))).sort().map(t=>new Option(t,t)))
   filter.hidden=i!==0
   if(i===0)filter.value=lastFilter
   if(i===0&&!queue.length&&current===music[0])queue=music.filter(matches)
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
 return {initial:current,render,update(t:Track){if(saved.has(t.id))void storeTrack(t)},add(items:Track[]){files.unshift(...items);queue=items.filter(t=>!t.live);current=items[0];queries[2]="";if(shelf===2)search.value="";change(2);select(current)}}
}
