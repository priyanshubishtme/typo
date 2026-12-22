import {main,data,$,esc} from './state'
import {play} from './session'

const stories=[
 ['Night train','A train slowed down at the empty platform.','In the last carriage, a lamp swung in a pool of yellow light.','Nobody stepped out, but the porter found a warm cup of tea on the bench.'],
 ['Coral reef','At dawn the tide exposed a narrow reef.','A silver fish darted beneath the rock and vanished.','We marked the spot on our chart and waited for the sea to rise again.'],
 ['Print shop','Ink ran down the handle of the press.','The last poster came out with the date printed twice.','We kept that copy and pinned it above the door on opening night.'],
 ['Moon base','A storm had buried the landing pad in dust.','The rover kept tracing a circle around the same rock.','When the wind fell, its tire marks pointed straight to the missing antenna.'],
 ['Quiet kitchen','The baker set a timer by the window.','Before the bell rang, the smell of warm bread filled the alley.','A small line had already formed outside the shop by the time we opened.'],
 ['Mountain trail','Two boots stood at the edge of the snow.','Fresh tracks led north across a field of ice.','We found their owner by the fire with a second pair of socks and a grin.'],
 ['Garden gate','The garden gate swung open in the breeze.','A muddy paw left a perfect print on the tiles.','We followed the trail to the greenhouse where a puppy slept under the roses.'],
 ['Radio tower','Each tower sent a pulse across the valley.','A second signal came back from behind the hill.','We tuned the radio to a lower band and heard a weather report from the coast.'],
 ['Cloud lab','Rain drummed on the glass roof of the lab.','Our gauge began to fill faster than we could record it.','By noon the sky had cleared and the city looked freshly painted.'],
 ['Film club','The projector clicked once and went quiet.','A strip of film spilled onto the wooden floor.','We held a frame up to the light and saw the very street we lived on.']
]
const drills=['Word flow','Short words','Letter pairs','Capital letters','Sentences','Questions','Paragraph','Numbers','Symbols','Code']
export const bank=stories.flatMap(([theme,a,b,c],i)=>{
 const words=(a+' '+b+' '+c).toLowerCase().replace(/[.,]/g,'').split(' ')
 const tags=theme.toLowerCase().split(' ')
 const n=37+i*59
 const prompts=[
   words.join(' '),
   words.filter(w=>w.length<=4).join(' '),
   [...new Set(words.filter(w=>w.length>=4).map(w=>w.slice(0,2)))].map(pair=>pair+' '+pair).join(' '),
   words.slice(0,15).map(w=>w[0].toUpperCase()+w.slice(1)).join(' '),
   a+' '+b,
   'What happened at the '+theme.toLowerCase()+'? "'+b+'" Is that all? "'+c+'"',
   a+' '+b+' '+c,
   Array.from({length:12},(_,j)=>String(n+j*83)).join(' '),
   tags.map((t,k)=>'#'+(n+k)+' ['+t+'] <'+(n*3+k)+'%> '+t+'@base.net').join(' '),
   'const '+tags[0]+' = { id: '+n+', name: "'+theme+'" }; console.log('+tags[0]+'.name);'
 ]
 return prompts.map((text,j)=>{
   const id=i*10+j
   const number=String(id+1).padStart(3,'0')
   return {text,id,number,theme,skill:drills[j],name:'Test · '+number+' · '+theme+' · '+drills[j]}
 })
})
export function library(){
 main.innerHTML=`<section class="panel trials"><div class="row"><a href="#test">← Timed tests</a><small>100 FIXED PASSAGES</small></div>
 <h2>Test library</h2><p>Practise one skill without a countdown. Repeat the same passage to beat your best speed and check your accuracy.</p>
 <div class="row"><label>Skill <select id="skill"><option>All skills</option>${drills.map(d=>'<option>'+d+'</option>').join('')}</select></label>
 <label><input id="remaining" type="checkbox"> Unfinished only</label><strong>${bank.filter(b=>b.name in data.best).length} / ${bank.length} completed</strong></div>
 <div id="shelf"></div><div class="row pages"><button class="btn" id="prev">← Previous</button><span id="pages"></span><button class="btn" id="nextPage">Next →</button></div></section>`
 const skill=$<HTMLSelectElement>('#skill'),remaining=$<HTMLInputElement>('#remaining')
 let page=0
 $('#prev').onclick=()=>{page--;filter()}
 $('#nextPage').onclick=()=>{page++;filter()}
 function filter(){
   // Rotate subjects between skills while retaining stable IDs and personal bests.
   const list=Array.from({length:bank.length},(_,n)=>bank[((n+Math.floor(n/10))%10)*10+n%10]).filter(b=>(!remaining.checked||!(b.name in data.best))&&(!skill.selectedIndex||skill.value===b.skill))
   const n=8
   const pages=Math.max(1,Math.ceil(list.length/n))
   $('#pages').textContent='Page '+(page+1)+' of '+pages
   $<HTMLButtonElement>('#prev').disabled=page===0
   $<HTMLButtonElement>('#nextPage').disabled=page+1>=pages
   $('#shelf').innerHTML=list.slice(page*n,page*n+n).map(b=>`<button data-trial="${b.id}"><small>${b.number} · ${b.skill}</small><strong>${b.theme}</strong>
   <code>${esc(b.text.slice(0,48))}…</code><span>${b.text.length} characters · ${b.name in data.best?data.best[b.name].toFixed(1)+' WPM':'Start →'}</span></button>`).join('')||'<p>All caught up for this skill.</p>'
 }
 skill.onchange=remaining.onchange=()=>{page=0;filter()}
 $('#shelf').onclick=e=>{
   const button=(e.target as Element).closest<HTMLElement>('[data-trial]')
   if(!button)return
   const {text,name}=bank[Number(button.dataset.trial)]
   play({name,text,guide:true,stage:'Finish the passage · Esc to pause'})
 }
 filter()
}
