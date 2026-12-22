import {adjust} from './station'
import {$,main,data,save,link,permanent} from './state'
import {speak,silence,mix,keySound,fx} from './sound'
export function settings(){
 main.innerHTML=`<small>STATION CONTROL</small><h2>Settings</h2>
 <div class="grid"><div class="panel"><h3>Picture</h3>
 <label>Graphics <select>${['High','Medium','Low','2D'].map(g=>`<option ${g===data.graphics?'selected':''}>${g}</option>`).join('')}</select></label>
 <label>Reduce motion <input type="checkbox" id="motion" ${data.motion?'':'checked'}></label>
 <label>3D hand guides <input type="checkbox" id="hands" ${data.hands?'checked':''}></label>
 <p>2D uses a flat keyboard and animated pixel scenes. Reduce motion stops camera drift and prints dialogue instantly.</p>
 ${link('credits','Credits ↗')}</div>
 <div class="panel"><h3>Audio mixer</h3><p>Use the speaker in the header to mute everything.</p>
 ${['Key clicks','Game effects','Music','Narrator'].map((s,i)=>`<label>${s} <input type="range" value="${data.volume[i]}" min="0" max="100"><output>${data.volume[i]||'Off'}</output></label>`).join('')}
 <p>Drag to zero to turn a channel off. Voice availability depends on your browser.</p>
 <button class="btn" id="preview">Preview voice</button><small id="voiceState" role="status"></small></div></div>
 <small>${permanent?'Saved automatically in this browser':'Storage unavailable. Progress lasts for this session.'}</small>`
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
}
export function credits(){
 main.innerHTML=`<small>TYPO / THE LAST SIGNAL</small><h2>Credits</h2>
 <section class="panel"><h3>Story & artwork</h3>
 <p>Based on the original Typo story brief. The walnut cabin, keyboard, hands and cast use 3D geometry. The broadcast, island chart and arcade scenes are drawn live in code.</p>
 <h3>Sound</h3><p>Procedural Web Audio effects and music. Narration uses your browser’s speech synthesizer.</p>
 <h3>Tools & type</h3><p>Threepipe and WebGi plugins (Apache 2.0) · Three.js (MIT) · Lucide (ISC) · Press Start 2P, Space Grotesk and JetBrains Mono (SIL Open Font License).</p>
 <p><a href="./licenses.txt">Third-party license notices ↗</a></p>${link('home','Return home','btn hot')}</section>`
}
