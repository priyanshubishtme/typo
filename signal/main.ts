import {canDive,canInvestigate} from './state'
import {systemQuiz} from './system-quiz'
import {mediaHistory} from './media-history'
import {resultPage} from './session'
import {account} from './account'
import {user} from './vault'
import {labPage} from './lab'
import {insights} from './insights'
import {desktop} from './titan'
import './welcome.css'
import {vista} from './landscape'
import {cleanups} from './state'
import {adjust,pageView,SYSTEMS,inspectSystem} from './station'
import './station.css'
import {settings,credits} from './settings'
import {story,world} from './story'
import {gamesPage} from './games'
import {tests} from './tests'
import {airplay} from './airplay'
import {progress} from './flight'
import './stats.css'
import {course} from './course'
import '@fontsource/press-start-2p/latin.css'
import '@fontsource/space-grotesk/latin-600.css'
import '@fontsource/jetbrains-mono/latin-500.css'
import './style.css'
import './night.css'
import './flight.css'
import './play.css'
import './reader.css'
import './expedition.css'
import './copper.css'
import './dusk.css'
import './workspace.css'
import './bridge.css'
import {launch,planet} from './launch'
import {dailyRun,routine} from './arrival'
import './finish.css'
import './palette.css'
import './arcade/lounge.css'
import './polish.css'
import './signal-room.css'
import './navigation.css'
import './studio.css'
import './pocket.css'
import './focus.css'
import {tourCamera} from './tour-camera'
import {spacewalk} from './spacewalk'
import {nightSky} from './sky'
import {nightLine} from './night-line'
import {welcome} from './welcome'
import {warmup} from './warmup'
import {silence,mix} from './sound'
import {createElement,Settings,Menu,Compass,User,Info,Volume2,TrainFront,CloudMoon,CodeXml,ChevronRight,VolumeX,Play,Keyboard,Radio,ChartNoAxesColumn,Gamepad2,BookOpen,House,GraduationCap} from 'lucide'
import {$,main,data,clear,link,save,pad,esc} from './state'
const icon=(i:typeof Settings)=>createElement(i).outerHTML
const nav=[
 ['home','Station',House],['course','Course',GraduationCap],
 ['test','Typing test',Keyboard],['music','Media',Radio],['games','Arcade',Gamepad2],['map','Stories',BookOpen],['progress','Flight log',ChartNoAxesColumn]
] as const
function header(page:string){
 $('header').innerHTML=`${page==='welcome'||location.hash==='#home'?'':'<button id="goBack" title="Back" aria-label="Back">←</button>'}<a class="brand" aria-label="Typo home" href="${page==='welcome'?'#':'#home'}">${planet}typo</a>
 ${page==='welcome'?`<div role="navigation" aria-label="Explore Typo" class="welcomeNav"><button data-jump="modes">Explore</button><button data-jump="crew">Story</button><button data-jump="radar">Try typing</button></div><div class="signActions">${user?link("account",esc(user.name)):link("account/login","Sign in","")+link("account/signup","Sign up","")+link("home","Continue as guest","btn hot")}</div>`:`<a class="mobileMedia" href="#music">${icon(Radio)}Media</a><nav>${nav.map(([id,name,i])=>link(id,icon(i)+name,(page==='insights'?'progress':page)===(id==='map'?'story':id)?'active':'')).join('')}</nav>
 <div class="tools"><button aria-label="Sound" aria-pressed="${!data.mute}" title="${data.mute?'Turn sound on':'Mute sound'}" id="mute">${icon(data.mute?VolumeX:Volume2)}</button>
 <a href="#settings" aria-label="Settings">${icon(Settings)}</a></div>`}
 <details class="drawer"><summary title="Menu" aria-label="Menu">${icon(Menu)}</summary>
 <div>${nav.map(([id,name,i])=>link(id,icon(i)+name,'shortcut mainLink')).join('')}

 ${data.experimental?link('missions',icon(CloudMoon)+'Experimental','shortcut'):''}
 ${link('account',icon(User)+esc(user?.name||'Account'),'shortcut')}
 ${link('settings',icon(Settings)+'Settings','shortcut phoneSettings')}
 ${link('credits',icon(Info)+'Credits','shortcut')}

 </div></details>`
 if(page==='welcome'){$('header .drawer').remove();return}
 if($('#goBack'))$('#goBack').onclick=()=>{if(main.querySelector('.console .exit')){$('.console .exit').click();return}if(history.state?.typoPrevious)history.back();else location.hash='home'}
 const mute=$('#mute')
 mute.onclick=()=>{
   data.mute=!data.mute
   silence();mix();save()
   mute.ariaPressed=String(!data.mute)
   mute.title=data.mute?'Turn sound on':'Mute sound'
   mute.innerHTML=icon(data.mute?VolumeX:Volume2)
   window.dispatchEvent(new Event('typoaudio'))
   if($('#music'))$('#music').textContent=data.mute?'Unmute & play music':!data.volume[2]?'Play music':'Stop music'
 }
}
// Keep experiments behind the same opt-in on reload, hash navigation and Back.
const experiments=new Set(['titan','missions','systems','lab','nightline','sky','night','eva','walk'])
function nightLinks(){
 const rail=Math.min(3,data.extra.nightLine||0)
 const parcel=Array.from({length:6},(_,i)=>data.extra['parcel'+i]).filter(Boolean).length
 const list=[
   ['lab','Drone lab','Answer a quiz, then type a route in code',CodeXml,parcel,6],
   ['nightline','Night Line','Connect rails and type the departure order',TrainFront,rail,3],
   ['sky','Night Sky',rail?'Type the flashing star numbers in order':'Run a train in Night Line to power a beacon',CloudMoon,data.extra.beacons||0,3],

 ] as const
 return list.map(([route,name,desc,glyph,n,total])=>`<a href="#${route}">${icon(glyph)}<span><strong>${name}</strong>${desc}</span><b>${n}/${total}</b></a>`).join('')
}
function missions(){
 document.title='Typo • Experimental'
 main.innerHTML=`<section class="nightHub"><a href="#home">← Station</a><h2>Experimental</h2>
 <div class="missionGrid">
 ${link('titan',icon(Compass)+'<span><strong>Titan Hunt</strong>Search the desktop for clues. Solve cases in the terminal.</span>','')}
 ${link('systems/'+(nextSystem()+1),icon(Settings)+'<span><strong>System puzzles</strong>Use logic to repair the station.</span>','')}
 </div>
 <h3>Night missions</h3>
 <p>Choose a job. In Drone lab, write directions to deliver parcels. To bring the night train home, switch tracks in Night Line, type the dispatch, then repeat the numbered signal in Night Sky. Each train powers one beacon.</p>
 <div class="missionGrid">${nightLinks()}</div>
 ${data.graphics!=='2D'&&innerWidth>760?`<details class="districtHow" open><summary>Night district · Restore the power</summary>
 <ol><li>In 3D, select a street sign in <b>Walk to</b> or move with W and S. Drag to turn. Use Power to type the letters on the sign.</li>
 <li>Light all three signs and send the bus dispatch at 90% accuracy. The six passengers can now get home.</li>
 <li>Take Cloud walk, read each code backwards and transmit to Mira. Earth, Mars, Saturn and Neptune reports change the ending.</li></ol>
 </details>
 <div class="actions">${link('night','Night district','btn hot')}${link('walk','Cabin patrol')}${link('eva','Fly through window')}</div>`:`<details class="districtHow" open><summary>First route</summary>
 <ol><li>Choose Drone lab. Answer the quiz, then use the grid to plan your delivery.</li>
 <li>Type one direction per line. For example, <b>east(2)</b> moves two squares to the right. Use Run route to check your path.</li>
 <li>For a different challenge, connect the tracks in Night Line. Type the order to start the train, then use the number keys or tap the stars in Night Sky.</li></ol></details>`}</section>`
}
function home(){
 main.innerHTML=`<div class="cockpit">
 <section class="introText">
 <small><i></i> TOUCH TYPING · ${data.lesson}/7 LESSONS</small>
 <h1>Learn to <br><em>type.</em></h1>
 <p>${data.lesson?'Practise your rhythm or take a speed test.':'Start on the home row. Build speed one word at a time.'}</p>
 <div class="actions">${link('music',icon(Play)+'Media','btn hot')}${link('games',icon(Gamepad2)+'Arcade')}</div>
 <div class="storyShortcuts">${link('map',icon(BookOpen)+'Stories','')}${data.experimental?link('titan',icon(Compass)+'Titan Hunt',''):''}</div>
 </section>
 <section class="deskPlay"><small>KEYBOARD WARM-UP</small><output id="deskPrompt"></output><span id="warmHint">Type the message or tap a key.</span></section>
 <section class="flatDispatch">
 <small>PRACTICE</small>
 <div class="stationPractice">
 ${link('course',icon(GraduationCap)+'<span><strong>Course</strong>Follow a lesson at your own pace</span>'+icon(ChevronRight),'')}
 ${link('test',icon(Keyboard)+'<span><strong>Typing test</strong>Measure speed and accuracy</span>'+icon(ChevronRight),'')}
 ${link('map',icon(BookOpen)+'<span><strong>Stories</strong>Guide Mira home, one clue at a time</span>'+icon(ChevronRight),'')}
 </div></section>
 <div class="deskTools"><div class="viewChoice" role="group" aria-label="Display mode"><button id="flatMode">2D</button><button id="roomMode">3D</button></div>
 <button id="firstTour">Guide</button>${data.experimental?'<a href="#missions">Experimental ↗</a>':''}</div></div>
 `
 welcome()
 warmup()
 tourCamera(false)
 const display=()=>{
   $('#roomMode').hidden=innerWidth<=760
   document.body.dataset.flat=String(data.graphics==='2D'||innerWidth<=760)
   $('#flatMode').ariaPressed=String(data.graphics==='2D'||innerWidth<=760)
   $('#roomMode').ariaPressed=String(data.graphics!=='2D'&&innerWidth>760)
 }
 window.addEventListener('resize',display)
 cleanups.add(()=>window.removeEventListener('resize',display))
 $('#flatMode').onclick=()=>{data.graphics='2D';save();adjust();display()}
 $('#roomMode').onclick=()=>{if(data.graphics==='2D')data.graphics='High';save();adjust();display()}
 display()
 const art=vista()
 art.canvas.className='fallbackVista'
 art.canvas.ariaHidden='true'
 main.prepend(art.canvas)
 if(data.motion){
   const task=setInterval(()=>{
     if(!document.hidden&&!document.body.classList.contains('immersive'))art.render(performance.now()/1000)
   },83)
   cleanups.add(()=>clearInterval(task))
 }
}
function nextSystem(){
 const i=SYSTEMS.findIndex((_,n)=>!data.extra['systemQuiz'+n])
 return i<0?0:i
}
function gallery(){
 const id=Number(location.hash.split('/')[1])-1
 const i=SYSTEMS[id]?id:0
 const s=SYSTEMS[i]
 const powered=data.lesson>i
 const first=nextSystem()
 const locked=!data.extra['systemQuiz'+i]&&i!==first
 inspectSystem(i)
 main.innerHTML=`<section class="panel inspection">
 <small>STATION TOUR · ${pad(i+1)} / 07</small>
 <h2>${s.name}</h2><small style="color:${powered?s.color:'#ffb87d'}">● ${powered?'ONLINE':'OFFLINE'}</small>
 <p>${s.blurb} ${powered?s.onlineLine:'Complete lesson '+(i+1)+' at 95% accuracy to bring this system online.'}</p>
 ${locked?link('systems/'+(first+1),'Solve '+SYSTEMS[first].name+' first →','btn hot'):''}
 <div class="actions"><button ${locked?'disabled':''} id="quizStart"  class="btn hot">${data.extra['systemQuiz'+i]?'Replay puzzle':'Solve puzzle'}</button>${link('home','Back to desk')}</div>
 <section id="quizBoard" hidden></section><div class="row switches">${SYSTEMS.map((sys,j)=>link('systems/'+(j+1),sys.name,j===i?'selected':'')).join('')}</div>
 </section>`
 if(!locked)systemQuiz(i)
}
function route(){
 try{renderPage()}catch(error){
   console.error(error)
   document.title='Typo • Could not open page'
   main.innerHTML='<section class="panel" role="alert"><h2>Could not open this page</h2><p>Reload to try again or return to the station.</p><a class="btn" href="#home">Station</a></section>'
 }
}
function renderPage(){
 if(location.hash==='#map/hunt')history.replaceState(null,'','#map')
 if(location.hash==='#insights/4')history.replaceState(null,'','#insights')
 const sub=location.hash.match(/^#music\/history(?:\/(\d+))?$/)
 const player=document.querySelector<HTMLElement>('.airplay')
 if(player&&(sub||location.hash==='#music')){
   main.querySelector('.reelLog')?.remove()
   player.hidden=!!sub
   if(sub){window.dispatchEvent(new Event('mediapause'));mediaHistory(Number(sub[1]))}
   document.title=sub?'Typo • Media history':'Typo • Type to the beat'
   window.scrollTo(0,0)
   return
 }
 silence();clear()
 const [page='home']=location.hash.slice(1).split('/')
 const path=location.hash.slice(1)
 if(path==='routine'){document.title='Typo • Daily practice';document.body.dataset.page='welcome';pageView();header('routine');main.innerHTML='<div class="arrival"><section id="routine"></section></div>';routine();return}
 if(/^#daily\/([1-9]|[12]\d|30)$/.test(location.hash)){document.title='Typo • Daily drill';document.body.dataset.page='course';header('course');dailyRun(Number(path.split('/')[1])-1);return}
 const name=path.includes('/')&&!/^(lab\/[1-6]|undertow\/[1-7]|after\/[1-6]|story\/[1-8]|course\/(?:[1-7]|basics|start|plan|path(?:\/[1-6](?:\/[1-5])?)?|place|library(?:\/[1-7])?|practice)|map\/(?:inbox|harbour|midnight)|systems\/[1-7]|test\/library|music\/history(?:\/\d+)?|games\/[0-8]|insights\/(?:[0-9]|10|11|12|13|14|15|16|17)|results\/\d+|account\/(?:login|signup))$/.test(path)?'missing':page||'welcome'
 if(!data.experimental&&(experiments.has(name)||path==='insights/3'||path==='insights/15')){
   document.body.dataset.page='missions'
   mix()
   document.title='Typo • Experimental features'
   pageView()
   header('missions')
   main.innerHTML=`<section class="panel lockedExperiment"><small>EXPERIMENTAL</small>
     <h2>This activity is off</h2><p>Turn on Experimental in Settings to explore extra activities. Your progress stays saved while they’re off.</p>
     <div class="actions">${link('settings','Open Settings','btn hot')}${link('home','Back to station')}</div></section>`
   return
 }
 document.body.dataset.page=name==='undertow'?'story':name
 mix()
 document.title='Typo • '+({music:'Type to the beat',insights:'Insights',titan:'Titan Hunt',home:'Typing studio',course:'Course',test:'Typing test',story:'Story',progress:'Flight log',games:'Arcade',map:'Island map',systems:'Station tour',settings:'Settings',credits:'Credits'}[name]||'The Last Signal')
 document.body.classList.toggle('still',!data.motion)
 pageView()
 header(['map','undertow','after'].includes(name)?'story':name==='titan'?'home':name==='systems'?'home':name)
 document.querySelector('nav .active')?.setAttribute('aria-current','page')
 if(name==='results'&&resultPage(Number(path.split('/')[1]))){document.title='Typo • Session report';return}
 if(name==='orbit'){location.replace('#home');return}
 if(name==='lab')return labPage()
 if(name==='sky')return nightSky()
 if(name==='nightline')return nightLine()
 if(name==='diner'){location.replace(canInvestigate()?'#map/midnight':canDive()?'#map/harbour':'#map');return}
 if((['night','eva','walk'].includes(name)&&data.graphics==='2D')||(['eva','walk'].includes(name)&&innerWidth<=760)){
   location.replace(name==='night'?'#missions':'#home')
   return
 }
 if(name==='eva'||name==='walk')return spacewalk(name==='walk')
 if(name==='night'){
   document.title='Typo • Night district'
   main.innerHTML='<section class="panel">Lighting the district…</section>'
   const loading=main.firstElementChild
   void import('./night-district').then(m=>{if(loading?.isConnected)m.district()}).catch(()=>{
     if(document.body.dataset.page==='night')main.innerHTML='<a class="btn" href="#missions">Open night missions</a>'
   })
   return
 }
 if(name==='account')return account()
 if(name==='welcome')return launch()
 if(name==='missions')return missions()
 if(name==='titan')return desktop()
 if(name==='systems')return gallery()
 if(name==='course')return course()
 if(name==='test')return tests()
 if(sub)return mediaHistory(Number(sub[1]))
 if(name==='music'){document.title='Typo • Type to the beat';return airplay()}
 if(name==='insights'||name==='progress'){
   if(name==='progress')progress()
   else insights()
   main.querySelector('.flight')?.insertAdjacentHTML('afterbegin',`<div class="reportTabs">${link('progress','Flight log',name==='progress'?'selected':'')}${link('insights','Insights',name==='insights'?'selected':'')}</div>`)
   return
 }
 if(name==='games')return gamesPage()
 if(name==='undertow'){
   const episode=Number(path.split('/')[1])-1
   if(Number.isInteger(episode)&&canDive()&&episode<7&&episode<=(data.extra.undertow||0))return story(7,episode,true)
   location.replace('#map');return
 }
 if(name==='after'){
   const episode=Number(path.split('/')[1])-1
   if(canInvestigate()&&Number.isInteger(episode)&&episode<=data.afterHours)return story(7,episode)
   location.replace('#map/midnight');return
 }
 if(name==='story'){
   const chapter=Number(path.split('/')[1])-1
   if(Number.isInteger(chapter)&&chapter<=data.chapter)return story(chapter)
   history.replaceState(null,'','#map');route();return
 }
 if(name==='map'){
   if(path==='map/midnight'&&!canInvestigate()){location.replace('#map/harbour');return}
   if(path==='map/harbour'&&!canDive()){location.replace('#map');return}
   return world()
 }
 if(name==='credits')return credits()
 if(name==='settings')return settings(()=>header('settings'))

 if(name!=='home'){
   document.title='Typo • Page not found'
   main.innerHTML=`<section class="panel"><small>404 · OFF FREQUENCY</small><h2>Page not found</h2><p>Choose a destination to reconnect.</p><div class="actions">${link('home','Back to Station','btn hot')}${link('games','Open Arcade')}</div></section>`
   return
 }
 home()
}
document.addEventListener('keydown',e=>{
 const drawer=document.querySelector<HTMLDetailsElement>('header .drawer[open]')
 if(e.key==='Escape'&&drawer){
   e.stopPropagation()
   drawer.open=false
   drawer.querySelector('summary')?.focus()
 }
},true)
document.addEventListener('click',e=>{
 const menu=$<HTMLDetailsElement>('.drawer')
 if(menu&&!(e.target as Element).closest('summary'))menu.open=false
 const a=(e.target as Element).closest<HTMLAnchorElement>('header a')
 if(a&&a.hash===location.hash){e.preventDefault();route()}
})
// Tag only new in-app entries. Native back and forward retain their own state.
history.replaceState({...history.state,typoVisit:true},'')
window.onhashchange=()=>{
 if(!history.state?.typoVisit)history.replaceState({typoVisit:true,typoPrevious:true},'')
 route()
}
route()
