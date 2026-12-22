import {adjust} from './station'
import {$,main,data,save,link} from './state'
import {speak,silence,mix,keySound,fx} from './sound'

export function settings(){
 main.innerHTML=`<small>STATION CONTROL</small><h2>Settings</h2>
 <div class="grid"><div class="panel"><h3>Picture</h3>
 <label>Graphics <select>${['High','Medium','Low','2D'].map(g=>`<option ${g===data.graphics?'selected':''}>${g}</option>`).join('')}</select></label>
 <label>Reduce motion <input type="checkbox" id="motion" ${data.motion?'':'checked'}></label>
 <label>3D hand guides <input type="checkbox" id="hands" ${data.hands?'checked':''}></label>
 <p>2D uses a flat keyboard and illustrated story panels. Reduce motion stops camera drift and prints dialogue instantly.</p>
 ${link('credits','Credits ↗')}</div>
 <div class="panel"><h3>Audio mixer</h3><p>Use the speaker in the header to mute everything.</p>
 ${['Key clicks','Game effects','Music','Narrator'].map((s,i)=>`<label>${s} <input type="range" value="${data.volume[i]}" min="0" max="100"><output>${data.volume[i]||'Off'}</output></label>`).join('')}
 <p>Drag to zero to turn a channel off. Voice availability depends on your browser.</p>
 <button class="btn" id="preview">Preview voice</button></div>
 <div class="panel"><h3>Saved data</h3>
 <p>Lessons, clues, tests and games stay in this browser only. Nothing is uploaded.</p>
 <div class="actions"><button class="btn" id="export">Export save</button><button class="btn" id="importbtn">Import save</button><button class="btn" id="reset">Reset progress</button></div>
 <input type="file" id="import" accept=".json,application/json" hidden aria-label="Import a Typo save file">
 <p>Reset clears lessons, story, tests and games. Picture and audio settings stay.</p>
 <p id="datamemo" role="status"></p></div></div>
 <small>Saved automatically · Typing needs a physical keyboard</small>`
 const select=$<HTMLSelectElement>('select')
 select.onchange=()=>{data.graphics=select.value;adjust();save()}
 $('#motion').onchange=()=>{data.motion=!$<HTMLInputElement>('#motion').checked;document.body.classList.toggle('still',!data.motion);adjust();save()}
 $('#hands').onchange=()=>{data.hands=$<HTMLInputElement>('#hands').checked;adjust();save()}
 main.querySelectorAll<HTMLInputElement>('input[type=range]').forEach((b,i)=>{
   b.oninput=()=>{
     data.volume[i]=+b.value
     b.nextElementSibling!.textContent=+b.value?b.value:'Off'
     mix();if(i===3)silence()
     save()
   }
   b.onchange=()=>{if(i===0)keySound(true);if(i===1)fx('win')}
 })
 $('#preview').onclick=()=>speak('Mira','Kabir, I can hear you. The signal is clear.')
 const file=$<HTMLInputElement>('#import')
 $('#export').onclick=()=>{
   const blob=new Blob([JSON.stringify(data,null,1)],{type:'application/json'})
   const a=document.createElement('a')
   a.href=URL.createObjectURL(blob)
   a.download='typo-save-'+new Date().toISOString().slice(0,10)+'.json'
   a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),1500)
   $('#datamemo').textContent='Save exported.'
 }
 $('#importbtn').onclick=()=>file.click()
 file.onchange=async()=>{
   try{
     const parsed=JSON.parse(await (file.files![0]?.text()??''))
     if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw Error('not a save')
     Object.assign(data,parsed)
     if(!Array.isArray(data.courses))data.courses=[]
     if(typeof data.courseStart!=='number')data.courseStart=0
     save()
     $('#datamemo').textContent='Save imported. Reloading…'
     setTimeout(()=>location.reload(),400)
   }catch{
     $('#datamemo').textContent='That file is not a Typo save. Nothing changed.'
   }
 }
 $('#reset').onclick=()=>{
   if(!confirm('Reset lessons, story, tests and games? Picture and audio settings stay.'))return
   Object.assign(data,{lesson:0,courses:[],courseStart:0,chapter:0,placement:'',stats:{},history:[],best:{},test:{mode:'Words',level:'Easy',seconds:60}})
   save()
   $('#datamemo').textContent='Progress cleared.'
   adjust()
 }
}

export function credits(){
 main.innerHTML=`<small>TYPO / THE LAST SIGNAL</small><h2>Credits</h2>
 <section class="panel"><h3>Story & artwork</h3>
 <p>Story and cast: original work for Typo, written for this project. Pixel scene sheet and cabin illustration made with OpenAI image generation. Cabinet, keyboard, character sprites, story sets and arcade scenes are built in code.</p>
 <h3>Sound</h3><p>Procedural Web Audio effects and music. Narration uses your browser’s speech synthesizer.</p>
 <h3>Tools & type</h3><p>Three.js (MIT) · Lucide (ISC) · Press Start 2P, Space Grotesk and JetBrains Mono (SIL Open Font License).</p>
 <p><a href="./licenses.txt">Third-party license notices ↗</a></p>${link('home','Return home','btn hot')}</section>`
}
