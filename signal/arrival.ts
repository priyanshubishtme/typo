import {radar} from './radar'
import {createElement,AudioLines,Gamepad2,ChartSpline,Terminal,GraduationCap,Keyboard,MonitorDot,ChevronRight,Coffee,MapPinned,Compass,Disc3,FileBadge,ChartColumn} from 'lucide'
import {data,$,main,link,pad} from './state'
import {play} from './session'
import {day} from './analytics'
import {portrait} from './portraits'
import {rooftops} from './rooftops'
import './arrival.css'

const icon=(shape:typeof Keyboard)=>createElement(shape).outerHTML
const districts=[
 ['Course','course','From two keys to full paragraphs','Start with F and J. The hand guide shows which finger to move. Pass each challenge with 95% accuracy to restore another station system.',GraduationCap],
 ['Tests','test','Measure your typing speed','Set a timer or pick one of 150 passages and 100 skill drills. Compare the keys you actually pressed with the text you kept after corrections.',Keyboard],
 ['Arcade','games','Catch the last bus','Race through the city in Night Express or keep a fire alive in Camp Relay. Seven games train different skills in two to five minutes.',Gamepad2],
 ['Media','music','Type to the beat','Follow a song, film or your own recording. Type the highlighted line as it plays. Turn on Wait for me to hold the next line.',AudioLines],
 ['Titan','titan','Investigate a distress call','Norman denies sending a shutdown order. Search the launch records, tune the receiver and type the command that proves what happened.',Terminal],
 ['Insights','insights','See where you improved','Open an activity to compare speed, accuracy and time. Choose any run for the full report. Flight log goes deeper into individual keys.',ChartSpline]
] as const
const weeks=[
 ['Home position','Find F and J','Reach without looking','Alternate hands','Add the space bar','Join short words'],
 ['Reach and return','Try top row vowels','Bring fingers back','Curl to the bottom row','Change rows','Type a pangram'],
 ['Shift and precision','Opposite Shift','Names and capitals','Type a conversation','Dates and times','Symbols in pairs'],
 ['Read ahead','Look one word ahead','Keep a steady pace','Recover from errors','Read two lines','Finish a paragraph'],
 ['Pressure','Set a baseline','Follow a spoken cue','Hold a two-minute pace','Decode a message','Chase a personal best'],
 ['Consistency','Review missed pairs','Direct a rescue','Repeat a passage','Keep a streak','Measure your month']
]
const daily=[
 'f j fj jf ff jj fjf jfj fj jf','fd jk ds kl sa l; asdf jkl;','aj sk dl f; jf kd ls ;a','fall ask flask dad lad sad','a lad; a salad; a flask',
 'ui iu er re quiet wire poetry','frf juj ded kik sws lol','aza sxs dcd fvf jnj kmk','wave cloud wind breeze sky','five boxing wizards jump quickly at dawn',
 'Aa Ss Dd Ff Jj Kk Ll','Mira and Kabir left for East Pier.','"Wait," I said. "Is that our bus?"','Meet us on 13 May at 07:45.','1! 2@ 3# 4$ 5% 6^ 7& 8* 9( 0)',
 'watch the next word while you finish this one','Rain on the roof, feet on the floor, boots by the door.','Mira traced a loose wire to a small red switch.','The crew waited at the pier. Far away, a bell rang twice.','The route was familiar. Every morning the driver waved at the lighthouse. Today, for the first time, the light waved back.',
 'A steady hand takes the signal home.','I hear the distant voice, and then the echo.','Keep the fire burning until the ferry comes.','READ 04:12 | EAST | transmit #9','Faster hands come from fewer stops.',
 'tr rt er re th ht an na ing gin','The live pilot will wait three seconds.','A steady hand takes the signal home.','Quiet hands, clear eyes, one word at a time.','A steady hand takes the signal home.'
]
export function dailyRun(n:number){
 play({name:'Daily · '+pad(n+1)+' · '+weeks[Math.floor(n/5)][n%5+1],text:daily[n],guide:true,strict:n<10,
 stage:'Daily practice · Aim for 95% accuracy',back:'routine',next:()=>{location.hash='routine'},button:'Return to plan'})
}
export function routine(){
 const days=Object.keys(data.log).filter(d=>data.log[d].runs>0).sort()
 const today=day(new Date())
 const done=days.includes(today),n=Math.min(days.length,30)
 let pos=Math.max(0,Math.min(29,n-Number(done)))
 const root=$('#routine')
 function show(){
   const set=weeks[Math.floor(pos/5)]
   const routes=['course','course/library','course/library','course/library','test/library','course/library','course/library','course/library','course/library','test','course/library','course/library','test','course/library','course/library','test','games/2','course','test','test/library','test','music','games/2','titan','test','progress','map','test/library','games/0','test']
   root.innerHTML=`<div><small>30 DAYS OF PRACTICE</small><h2>Make it a daily habit.</h2>
   <p>Type the daily drill or finish a lesson, test or game to mark a day. Miss a day? Pick up where you left off.</p>
   <div class="calendar">${Array.from({length:30},(_,i)=>`<button aria-label="Day ${i+1}${i<n?', complete':''}" aria-pressed="${i===pos}" class="${i<n?'cleared':''}">${i<n?'✓':pad(i+1)}</button>`).join('')}</div>
   <p>${n} of 30 days complete · ${done?'Today counted':'Ready for today'}</p></div>
   <section><small>DAY ${pad(pos+1)} &nbsp; / &nbsp; ${set[0].toUpperCase()}</small>
   <h3>${set[pos%5+1]}</h3>
   ${[['Warm up','Review a finger pattern','course/library'],['Explore',set[pos%5+1],routes[pos]],['Check in','See today’s key accuracy','progress']].map(([label,title,url],i)=>`<a href="#${url}"><small>${pad(i+1)}</small><span><b>${label}</b>${title}</span>${icon(ChevronRight)}</a>`).join('')}
   ${link('daily/'+(pos+1),'Start day '+(pos+1)+' →','btn hot')}</section>`
   root.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{pos=i;show();root.querySelectorAll('button')[i].focus({preventScroll:true})})
 }
 show()
}
export function arrival(){
 main.insertAdjacentHTML('beforeend',`<div class="cityGuide">
 <section id="explore"><small>EXPLORE TYPO</small><h2>Catch the night train.</h2><p>Choose a stop to move Dot. Use the arrow keys to explore and Enter to jump in.</p>
 <div class="roofGame"><div class="tubeRow">${districts.map(([name,,,,shape])=>`<button>${icon(shape)}${name}</button>`).join('')}</div></div>
 <div class="featureCopy" aria-live="polite"></div></section>
 <section id="radar"></section>
 <section id="routine"></section>
 <section class="crew" id="crew"><div><small>STORY MODE &nbsp; / &nbsp; THE LAST SIGNAL</small>
 <h2>One ship. Two voices.</h2><p>Kabir hears his sister Mira calling from orbit. A second signal repeats her words. Which one is real?</p>
 <div class="actions">${link('map','Explore the island','btn hot')}<button class="btn" id="guideHere">How to play</button></div></div>
 <div class="lineup">${['Mira','Kabir','Norman'].map(n=>`<figure><div></div><figcaption>${n}</figcaption></figure>`).join('')}</div></section>
 <section id="directory"><small>INSIDE THE STATION</small><h2>More to discover</h2>
 <div class="directoryLinks">${([
  [MonitorDot,'home','Interactive desk','Turn the radio dial, try the 3D keyboard or switch to a quiet 2D view.'],
  [Compass,'map/hunt','Treasure hunt','Read the lighthouse keeper’s journal and track down seven hidden caches.'],
  [Coffee,'diner','Night Owl diner','Walk to Booth 9. A receipt from tomorrow starts three After Hours mysteries.'],
  [MapPinned,'titan','Titan Hunt','Search a desktop for evidence and solve eight cases with typed commands.'],
  [Disc3,'music','Songs and film','Follow synced lyrics or mark lines in a recording of your own.'],
  [FileBadge,'test/library','Test library','Choose a passage or drill. Print a certificate when you finish your test.'],
  [ChartColumn,'progress','Flight log','Find slow letter pairs and practise the next key you tend to miss.'],
  [ChartSpline,'insights','Insights','Compare runs by activity. Reopen your scores, attempts and media history.']
 ] as const).map(([shape,url,name,desc])=>`<a href="#${url}">${icon(shape)}<span><b>${name}</b>${desc}</span>${icon(ChevronRight)}</a>`).join('')}</div></section>
 <footer><a href="#home" class="brand">${icon(MonitorDot)}typo</a>${link('test','Typing test','')}${link('settings','Settings','')}${link('account','Account','')}${link('credits','Credits','')}<button data-jump="top">Back to top ↑</button></footer></div>`)
 document.querySelectorAll<HTMLElement>('.lineup figure').forEach(f=>portrait(f.querySelector('div')!)(f.querySelector('figcaption')!.textContent!))
 $('#guideHere').onclick=()=>$('#firstTour').click()
 rooftops($('.roofGame'),n=>{
   const [name,path,title,desc]=districts[n]
   $('.featureCopy').innerHTML=`<div><h3>${title}</h3><p>${desc}</p></div>${link(path,'Open '+name+' →','btn hot')}`
 })
 radar($('#radar'))
 routine()
 document.querySelectorAll<HTMLButtonElement>('[data-jump]').forEach(b=>b.onclick=()=>{
   if(b.dataset.jump==='guide')return $('#firstTour').click()
   const target=b.dataset.jump==='top'?'header':'#'+b.dataset.jump
   $(target).scrollIntoView({behavior:data.motion?'smooth':'instant'})
 })
}
