import {canDive} from './state'
import {totalCases} from './cases'
import {radar} from './radar'
import {createElement,AudioLines,Gamepad2,ChartSpline,Terminal,GraduationCap,Keyboard,MonitorDot,ChevronRight,Coffee,MapPinned,Compass} from 'lucide'
import {data,$,main,link,pad,esc} from './state'
import {play} from './session'
import {day} from './analytics'
import {portrait} from './portraits'
import {rooftops} from './rooftops'
import './arrival.css'

const icon=(shape:typeof Keyboard)=>createElement(shape).outerHTML
const districts=[
 ['Course','course','From two keys to full paragraphs','Start with F and J. The hand guide shows which finger to move. Pass each challenge with 95% accuracy to restore another station system.',GraduationCap],
 ['Tests','test','Measure your typing speed','Set a timer or pick one of 150 passages and 100 skill drills. Compare the keys you actually pressed with the text you kept after corrections.',Keyboard],
 ['Arcade','games','Catch the last bus','Race through the city in Night Express or keep a fire alive in Camp Relay. Nine games train different skills in two to five minutes.',Gamepad2],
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
 'The morning train arrived early. We crossed the bridge before the first ferry left the shore.','I hear the distant voice, and then the echo.','Keep the fire burning until the ferry comes.','READ 04:12 | EAST | transmit #9','Faster hands come from fewer stops.',
 'tr rt er re th ht an na ing gin','The live pilot will wait three seconds.','Noor unlocked the signal box and found a map beneath the clock. Three dots marked the line home.','Quiet hands, clear eyes, one word at a time.','A steady hand takes the signal home.'
]
export function challenge(){
 const today=day(new Date())
 const days=Object.keys(data.log).filter(d=>d<=today&&data.log[d].runs>0).sort().slice(0,30)
 const done=days.includes(today)
 return {days,done,current:Math.min(29,days.length-Number(done))}
}
export function dailyRun(n:number){
 if(n>challenge().current){location.replace('#routine');return}
 play({name:'Daily · '+pad(n+1)+' · '+weeks[Math.floor(n/5)][n%5+1],text:daily[n],guide:true,strict:n<10,
 stage:'Daily practice · Aim for 95% accuracy',back:'routine',next:()=>{location.hash='routine'},button:'Return to plan'})
}
export function routine(){
 const {days,done,current}=challenge(),n=days.length
 let pos=current
 const root=$('#routine')
 function show(){
   const set=weeks[Math.floor(pos/5)]
   const sessions=days[pos]?data.history.filter(h=>day(new Date(h.date))===days[pos]):[]
   const routes=['course','course/library','course/library','course/library','test/library','course/library','course/library','course/library','course/library','test','course/library','course/library','test','course/library','course/library','test','games/2','course','test','test/library','test','music','games/2','titan','test','progress','map','test/library','games/0','test']
   root.innerHTML=`<div><small>${n===30?'CHALLENGE COMPLETE':'CURRENT DAY · '+pad(current+1)}</small><h2>30-day challenge</h2>
   <p>Finish one drill, lesson, test or game. The next day opens tomorrow. Missed days never reset your progress.</p>
   <div class="calendar">${Array.from({length:30},(_,i)=>`<button ${i>current?'disabled':i===current?'aria-current="step"':''} title="${days[i]|| (i>current?'Locked':'Today')}" aria-label="Day ${i+1}${i<n?', complete':''}" aria-pressed="${i===pos}" class="${i<n?'cleared':''}">${pad(i+1)}${i<n?' ✓':''}</button>`).join('')}</div>
   <p>${n} of 30 days complete · ${n===30?'Review any day':done?'Next day opens tomorrow':'Ready for today'}</p></div>
   <section><small>DAY ${pad(pos+1)} &nbsp; / &nbsp; ${set[0].toUpperCase()}</small>
   <h3>${set[pos%5+1]}</h3>
   ${days[pos]?`<p>Completed ${days[pos]} · ${data.log[days[pos]].runs} finished</p>
   <details class="dayRuns"><summary>View day history</summary>
   ${sessions.map(h=>`<a href="#results/${h.date}"><span>${esc(h.name)}</span><b>${Math.round(h.wpm)} WPM · ${h.accuracy.toFixed(1)}%</b></a>`).join('')}
   ${sessions.length<data.log[days[pos]].runs?'<p>Individual reports are kept for the last 100 sessions.</p>':''}</details>`:''}
   ${[['Warm up','Review a finger pattern','course/library'],['Explore',set[pos%5+1],routes[pos]],['Check in','See today’s key accuracy','progress']].map(([label,title,url],i)=>`<a href="#${url}"><small>${pad(i+1)}</small><span><b>${label}</b>${title}</span>${icon(ChevronRight)}</a>`).join('')}
   ${link('daily/'+(pos+1),(pos<n?'Replay day ':'Start day ')+(pos+1)+' →','btn hot')}</section>`
   root.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{pos=i;show();root.querySelectorAll('button')[i].focus({preventScroll:true})})
 }
 show()
}
export function arrival(){
 const flat=data.graphics==='2D'||innerWidth<=760
 const saved=Math.min(7,data.extra.undertow||0)
 const cases=Math.min(data.titan,totalCases)
 const destinations:readonly (readonly [typeof Keyboard,string,string,string])[]=[
   [MapPinned,'titan','Titan Hunt',`Investigate a shutdown order in a desktop full of evidence. ${cases} of ${totalCases} cases solved.`],
   [MonitorDot,'lab','Drone lab · Coding quiz','Predict the next move and write a route through six city grids.'],
   flat?[Coffee,'after/'+Math.min(data.afterHours+1,6),'After Hours','A receipt from tomorrow starts six mysteries at the Night Owl diner.']:[Coffee,'diner','Night Owl diner','Walk to Booth 9. A receipt from tomorrow starts six After Hours mysteries.'],
   flat?[Compass,'nightline','Night Line','Rotate the tracks on a lost laptop to guide the last train across three crossings.']:[Compass,'night','Night district','Walk the neon streets, reconnect three signs and ride the lift above the clouds.']
 ] as const
 main.insertAdjacentHTML('beforeend',`<div class="cityGuide">
 <section id="explore"><small>EXPLORE TYPO</small><h2>Catch the night train.</h2><p>Choose a stop to move Dot. Use the arrow keys to explore and Enter to jump in.</p>
 <div class="roofGame"><div class="tubeRow">${districts.map(([name,,,,shape])=>`<button>${icon(shape)}${name}</button>`).join('')}</div></div>
 <div class="featureCopy" aria-live="polite"></div></section>
 <section id="radar"></section>
 <section class="crew" id="crew"><div><small>THE LAST SIGNAL · 14 CHAPTERS</small>
 <h2>One ship. Two voices.</h2><p>Kabir hears his sister Mira calling from orbit. A second signal repeats her words. Which one is real?</p>
 <div class="storyDoors">
  <a href="#map"><small>ACT I · ${data.chapter}/7</small><strong>Rescue route ↗</strong><span>Send the order that brings Mira home.</span></a>
  <a href="#${canDive()?'undertow/'+Math.min(saved+1,7):'map'}"><small>ACT II · ${saved}/7</small><strong>Undertow ↗</strong><span>${canDive()?'Trace a diving bell beneath the harbour.':'Finish Star Rescue to open the harbour.'}</span></a>
 </div><button id="guideHere">How to play →</button></div>
 <div class="lineup">${['Mira','Kabir','Norman'].map(n=>`<figure><div></div><figcaption>${n}</figcaption></figure>`).join('')}</div></section>
 <section id="directory"><small>INSIDE THE STATION</small><h2>More to discover</h2>
 <div class="directoryLinks">${destinations.map(([shape,url,name,desc])=>`<a href="#${url}">${icon(shape)}<span><b>${name}</b>${desc}</span>${icon(ChevronRight)}</a>`).join('')}</div>
 <div class="cityRoutes">${flat?'':'<a href="#walk">Walk inside →</a><a href="#eva">Survey eight planets →</a>'}<a href="#missions">Night missions →</a><a href="#course/path">Guided practice →</a><a href="#course/plan">100-day course →</a><a href="#routine">30-day challenge →</a><a href="#insights">Insights →</a></div></section>
 <footer><div><a href="#home" class="brand"><img src="./beacon.svg" alt="" width="42">typo</a><p>Touch typing through play.</p></div>
 <div><small>PRACTISE</small>${link('course','Course','')}${link('test','Typing test','')}${link('games','Arcade','')}${link('music','Media','')}</div>
 <div><small>YOUR SPACE</small>${link('progress','Flight log','')}${link('insights','Insights','')}${link('account','Account','')}${link('settings','Settings','')}</div>
 <div><small>ABOUT</small>${link('credits','Credits','')}<button data-jump="top">Back to top ↑</button></div></footer></div>`)
 document.querySelectorAll<HTMLElement>('.lineup figure').forEach(f=>portrait(f.querySelector('div')!)(f.querySelector('figcaption')!.textContent!))
 $('#guideHere').onclick=()=>$('#firstTour').click()
 rooftops($('.roofGame'),n=>{
   const [name,path,title,desc]=districts[n]
   $('.featureCopy').innerHTML=`<div><h3>${title}</h3><p>${desc}</p></div>${link(path,'Open '+name+' →','btn hot')}`
 })
 radar($('#radar'))
 document.querySelectorAll<HTMLButtonElement>('[data-jump]').forEach(b=>b.onclick=()=>{
   if(b.dataset.jump==='guide')return $('#firstTour').click()
   const target=b.dataset.jump==='top'?'header':'#'+b.dataset.jump
   $(target).scrollIntoView({behavior:data.motion?'smooth':'instant'})
 })
}
