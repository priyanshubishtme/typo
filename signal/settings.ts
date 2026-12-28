import {songs,records} from './catalog'
import {archive} from './night-records'
import {songbook} from './songbook'
import {films,type Track} from './library'
import {esc} from './state'
import {adjust} from './station'
import {$,main,data,save,link,permanent} from './state'
import {tune,speak,silence,mix,keySound,fx} from './sound'
export function settings(refreshMenu:()=>void){
 main.innerHTML=`<small>STATION CONTROL</small><h2>Settings</h2>
 <section class="experimentSwitch panel">
 <label><input id="experimental" type="checkbox" role="switch" aria-describedby="experimentHint" ${data.experimental?'checked':''}> Experimental</label>
 <p id="experimentHint">Try Titan Hunt, Night Sky, Drone lab, system puzzles and 3D exploration. Turning this off keeps your progress.</p>
 <a id="openExperiments" class="btn" href="#missions" ${data.experimental?'':'hidden'}>Browse experiments →</a>
 </section>
 <div class="grid"><div class="panel"><h3>Display &amp; typing</h3>
 <label>Graphics <select id="graphics">${['High','Medium','2D'].map(g=>`<option ${g===data.graphics?'selected':''}>${g}</option>`).join('')}</select></label>
 <label>Reduce motion <input type="checkbox" id="motion" ${data.motion?'':'checked'}></label>
 <label>Show hands in 3D <input type="checkbox" id="hands" ${data.hands?'checked':''}></label>
 <label>Live speed and accuracy <input type="checkbox" id="showRate" ${data.liveRating?'checked':''}></label>
 <label>Large typing text <input type="checkbox" id="bigText" ${data.largeText?'checked':''}></label>
 <p>Choose High for the full 3D desk, Medium for smoother play or 2D for a flat keyboard. Reduce motion stops camera drift and shows dialogue instantly.</p>
 ${link('credits','Credits ↗')}</div>
 <div class="panel"><h3>Audio mixer</h3><p>Use the speaker in the header to mute everything.</p>
 ${['Key clicks','Game effects','Music','Narrator'].map((s,i)=>`<label>${s} <input type="range" value="${data.volume[i]}" min="0" max="100"><output>${data.volume[i]||'Off'}</output></label>`).join('')}
 <div class="mixPresets"><button class="btn">Quiet study</button><button class="btn">Arcade mix</button><button class="btn">Spoken lessons</button></div><p>Set a channel to zero to turn it off. Voice availability depends on your browser.</p>
 <div class="row"><button class="btn" id="preview">Preview voice</button><button class="btn" id="stop">Stop</button></div>
 <section class="receiverBox"><h3>Radio tuner</h3><div class="channels">${['Night shift','Late bus','First light'].map((name,i)=>`<button data-channel="${i}">${name}</button>`).join('')}</div><label>Station <select id="dial"><option>108.4 · Night shift</option><option>96.2 · Late bus</option><option>88.5 · First light</option></select></label>
 <input id="band" type="range" min="0" max="2" step="1" aria-label="Tune station"><div class="dialSteps"><button class="btn" id="prevStation" aria-label="Previous station">−</button><output id="frequency"></output><button class="btn" id="nextStation" aria-label="Next station">+</button></div><button class="btn hot" id="music"></button></section><small id="voiceState" role="status"></small></div></div>
 <small>${permanent?'':'Storage unavailable. Progress lasts for this session.'}</small>`
 const experiments=$<HTMLInputElement>('#experimental')
 experiments.onchange=()=>{
   data.experimental=experiments.checked
   save()
   $('#openExperiments').hidden=!data.experimental
   refreshMenu()
 }
 $('#showRate').onchange=()=>{data.liveRating=$<HTMLInputElement>('#showRate').checked;save()}
 $('#bigText').onchange=()=>{data.largeText=$<HTMLInputElement>('#bigText').checked;save()}
 const select=$<HTMLSelectElement>('select')
 select.onchange=()=>{data.graphics=select.value;adjust();save()}
 $('#motion').onchange=()=>{data.motion=!$<HTMLInputElement>('#motion').checked;document.body.classList.toggle('still',!data.motion);adjust();save()}
 $('#hands').onchange=()=>{data.hands=$<HTMLInputElement>('#hands').checked;adjust();save()}
 main.querySelectorAll<HTMLInputElement>('input[type=range]:not(#band)').forEach((b,i)=>{
   b.oninput=()=>{
     data.volume[i]=+b.value
     b.nextElementSibling!.textContent=+b.value?b.value:'Off'
     mix();music();if(i===3)silence()
     save()
   }
   b.onchange=()=>{if(i===0)keySound(true);if(i===1)fx('win')}
 })
 const dial=$<HTMLSelectElement>('#dial')
 dial.selectedIndex=data.radio
 const music=()=>$('#music').textContent=data.mute?'Unmute & play music':!data.volume[2]?'Play music':'Stop music'
 const change=()=>{
   if(data.mute)$('#mute').click()
   const slider=main.querySelectorAll<HTMLInputElement>('input[type=range]:not(#band)')[2]
   slider.value=String(data.volume[2]||30)
   slider.dispatchEvent(new Event('input'))
   tune()
   music()
 }
 const channels=main.querySelectorAll<HTMLButtonElement>('[data-channel]')
 channels.forEach((b,i)=>b.onclick=()=>{dial.selectedIndex=i;dial.dispatchEvent(new Event('change'))})
 const band=$<HTMLInputElement>('#band')
 band.oninput=()=>{dial.selectedIndex=2-Number(band.value);dial.dispatchEvent(new Event('change'))}
 main.querySelectorAll<HTMLButtonElement>('.mixPresets button').forEach((b,i)=>b.onclick=()=>{
   const values=[[16,0,0,0],[35,60,24,28],[12,12,0,70]][i]
   main.querySelectorAll<HTMLInputElement>('input[type=range]:not(#band)').forEach((s,j)=>{
     s.value=String(values[j])
     s.dispatchEvent(new Event('input'))
   })
   if(data.mute)$('#mute').click()
   if(data.volume[2])tune()
   else if(i===2)$('#preview').click()
   else keySound(true)
 })
 function readDial(){
   band.value=String(2-data.radio)
   band.ariaValueText=dial.selectedOptions[0].text
   channels.forEach((b,i)=>b.ariaPressed=String(i===data.radio))
   $('#frequency').textContent=['108.4','96.2','88.5'][data.radio]+' MHz'}
 readDial()
 dial.onchange=()=>{
   data.radio=dial.selectedIndex
   readDial()
   save()
   if(!data.mute&&data.volume[2])tune()
 }
 function step(by:number){dial.selectedIndex=(data.radio+by+3)%3;dial.dispatchEvent(new Event('change'))}
 $('#prevStation').onclick=()=>step(-1)
 $('#nextStation').onclick=()=>step(1)
 let last=-Infinity
 $('.receiverBox').onwheel=e=>{
   if(e.ctrlKey||!e.deltaY||!(e.target as Element).closest('#band,.dialSteps,#dial'))return
   e.preventDefault()
   if(e.timeStamp-last>120){last=e.timeStamp;step(Math.sign(e.deltaY))}
 }
 music()
 $('#stop').onclick=silence
 $('#music').onclick=()=>{
   if(data.mute||!data.volume[2])return change()
   const slider=main.querySelectorAll<HTMLInputElement>('input[type=range]:not(#band)')[2]
   slider.value='0'
   slider.dispatchEvent(new Event('input'))
 }
 $('#preview').onclick=()=>speak('Mira','Kabir, I can hear you. The signal is clear.')
}
export function credits(){
 const list=(title:string,items:Track[])=>`<details>
   <summary>${title} · ${items.length}</summary>
   <ul>${[...items].sort((a,b)=>a.title.localeCompare(b.title)).map(t=>`<li>
   <span><b>${esc(t.title)}</b>${esc(t.artist)}</span>
   <a target="_blank" rel="noopener" href="${esc(t.source||'https://incompetech.com/music/royalty-free/index.html?isrc='+t.id)}">Source ↗</a>
   <a target="_blank" rel="noopener" href="${esc(t.license||'https://creativecommons.org/licenses/by/4.0/')}">Rights ↗</a></li>`).join('')}</ul>
 </details>`
 main.innerHTML=`<div class="rollCredits">
 <small>TYPO / THE LAST SIGNAL</small><h2>Credits</h2>
 <section><div><h3>Created by Priyanshu Bisht</h3>
 <p>Mira, Kabir and Norman come from the original Typo story. Code draws the landscapes and arcade scenes, builds the studio in 3D and plays the station radio through Web Audio.</p>
 <h3>Tools &amp; type</h3><p>Three.js, Threepipe, WebGi, Lucide and hls.js. Set in Jersey 10, Press Start 2P, Space Grotesk and JetBrains Mono.</p>
 <a href="./licenses.txt">Third-party notices ↗</a></div>
 <div><h3>Music &amp; film</h3><p>Open a collection for individual credits. Select Credits in the player for adaptations and timing notes. Typo Studio created the original beat drills.</p>
 ${list('Films and videos',[...films,...archive.filter(t=>t.video)])}
 ${list('Recordings',[...songs,...songbook,...archive.filter(t=>!t.video)])}
 ${list('Instrumentals',records)}
 <p>Vocal alignment includes work by the JamendoLyrics team. Some timings and hand transcriptions are approximate.</p>
 </div></section>
 <div class="actions">${link('music','Open Media','btn hot')}${link('home','Back to station')}</div></div>`
}
