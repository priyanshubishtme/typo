import {insights} from './insights'
import {desktop} from './titan'
import {welcome} from './welcome'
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
import {silence,mix} from './sound'
import {createElement,Settings,Volume2,VolumeX,Play,Keyboard,Radio,ChartNoAxesColumn,MonitorDot,Gamepad2,BookOpen,House,GraduationCap} from 'lucide'
import {$,main,data,clear,link,save,pad,permanent} from './state'
const icon=(i:typeof Settings)=>createElement(i).outerHTML
const nav=[
 ['home','Station',House],['story','Story',BookOpen],['course','Course',GraduationCap],
 ['test','Typing test',Keyboard],['games','Arcade',Gamepad2],['music','Media',Radio],['progress','Flight log',ChartNoAxesColumn],['insights','Insights',ChartNoAxesColumn]
] as const
function header(page:string){
 $('header').innerHTML=`<a class="brand" href="#home">${icon(MonitorDot)}typo</a>
 <nav>${nav.map(([id,name,i])=>link(id,icon(i)+name,page===id?'active':'')).join('')}</nav>
 <div class="tools"><button aria-label="Toggle sound" aria-pressed="${data.mute}" title="Toggle sound" id="mute">${icon(data.mute?VolumeX:Volume2)}</button>
 <a href="#settings" aria-label="Settings">${icon(Settings)}</a></div>`
 $('#mute').onclick=()=>{data.mute=!data.mute;silence();mix();save();header(page);if($('#music'))$('#music').textContent=data.mute?'Unmute & play music':!data.volume[2]?'Play music':'Stop music'}
}
function home(){
 main.innerHTML=`<section class="hero">

 <h1 class="title">TYPO<span>THE LAST SIGNAL</span></h1>
 <div class="spectrum" aria-hidden="true">${['#ef6641','#ffa348','#f2d073','#9acc73','#53b8a9'].map(c=>`<b style="background:${c}"></b>`).join('')}</div>
 <p class="pitch">${data.chapter===7?'Mira is home. Keep the link alive.':'Learn to type. Restore the station.<br>Guide Mira home, one message at a time.'}</p>
 <div class="actions">${link('story',icon(Play)+(data.chapter?'Continue story':'Start story'),'btn hot')}
 ${link('course',icon(GraduationCap)+(data.lesson?'Resume course':'Learn to type'))}</div>
 <div class="quickStart"><button id="firstTour">${icon(Keyboard)} ${data.intro?'How to play':'New here? Try the guide'}</button>
 ${link('test',icon(Keyboard)+'Take a test','huntLink')} ${link('settings',icon(Radio)+'Radio','radioLink')}</div>
 <div class="viewChoice" role="group" aria-label="Display mode"><button id="flatMode">2D · Focus</button><button id="roomMode">3D · Station</button></div>
 </section>
 <section class="pathsHome" aria-label="Choose a mission">
 ${[['map','Rescue route','Follow seven story chapters to bring Mira home.',data.chapter,7],['map/hunt','Treasure hunt','Recover a lost lighthouse keeper’s journal from seven caches.',data.treasure,7],['titan','Titan Hunt','Search files, tune the radio and solve four terminal cases.',data.titan,4]].map(([route,name,desc,count,total])=>`<a href="#${route}"><span>${name} ↗ <small>${count} / ${total}</small></span>${desc}</a>`).join('')}
 </section><section class="repairs">${link('course',`SYSTEMS ONLINE · ${data.lesson}/7 ↗`,'tag')}
 <div>${SYSTEMS.map((s,i)=>`<a href="#systems/${i+1}" aria-label="${s.name}" title="${s.name}" style="--system:${i<data.lesson?s.color:'#676b5a'}">${s.short}</a>`).join('')}</div></div>
 </section>
 <footer><span><i></i> ${permanent?'Local save':'Session only'}</span><a href="#map">ISLAND CHART · ${pad(data.chapter)}/07 &nbsp; ↗</a>
 ${document.querySelector('meta[name=luma]')?'<a class="studioLink" href="./studio/" title="Open the coding desktop in this window">Veyra OS · Beta ↗</a>':''}
 <a href="#credits">Credits</a></footer>`
 welcome()
 const display=()=>{
   $('#flatMode').ariaPressed=String(data.graphics==='2D')
   $('#roomMode').ariaPressed=String(data.graphics!=='2D')
 }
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
function gallery(){
 const id=Number(location.hash.split('/')[1])-1
 const i=SYSTEMS[id]?id:0
 const s=SYSTEMS[i]
 const powered=data.lesson>i
 inspectSystem(i)
 main.innerHTML=`<section class="panel inspection">
 <small>STATION TOUR · ${pad(i+1)} / 07</small>
 <h2>${s.name}</h2><small style="color:${powered?s.color:'#ffb87d'}">● ${powered?'ONLINE':'OFFLINE'}</small>
 <p>${s.blurb} ${powered?s.onlineLine:'Complete lesson '+(i+1)+' at 95% accuracy to bring this system online.'}</p>
 <div class="actions">${link('course/'+(i+1),powered?'Review lesson':'Go to course','btn hot') }${link('home','Back to desk')}</div>
 <div class="row switches">${SYSTEMS.map((sys,j)=>link('systems/'+(j+1),sys.short,j===i?'selected':'')).join('')}</div>
 </section>`
}
function route(){
 silence();clear()
 const [page='home']=location.hash.slice(1).split('/')
 const name=page||'home'
 document.body.dataset.page=name
 document.title='Typo • '+({music:'Type to the beat',insights:'Insights',titan:'Titan Hunt',home:'The Last Signal',course:'Course',test:'Typing test',story:'Story',progress:'Flight log',games:'Arcade',map:'Island map',systems:'Station tour',settings:'Settings',credits:'Credits'}[name]||'The Last Signal')
 document.body.classList.toggle('still',!data.motion)
 pageView()
 header(name==='map'?'story':name==='titan'?'home':name==='systems'?'home':name)
 document.querySelector('nav .active')?.setAttribute('aria-current','page')
 if(name==='titan')return desktop()
 if(name==='systems')return gallery()
 if(name==='course')return course()
 if(name==='test')return tests()
 if(name==='music'){document.title='Typo • Type to the beat';return airplay()}
 if(name==='insights'){document.title='Typo • Insights';return insights()}
 if(name==='progress')return progress()
 if(name==='games')return gamesPage()
 if(name==='story')return story()
 if(name==='map')return world()
 if(name==='credits')return credits()
 if(name==='settings')return settings()

 if(name!=='home'){
   document.title='Typo • Page not found'
   main.innerHTML=`<section class="panel"><small>404 · OFF FREQUENCY</small><h2>Page not found</h2><p>Choose a destination to reconnect.</p><div class="actions">${link('home','Back to Station','btn hot')}${link('games','Open Arcade')}</div></section>`
   return
 }
 home()
}
document.addEventListener('click',e=>{
 const a=(e.target as Element).closest<HTMLAnchorElement>('header a')
 if(a&&a.hash===location.hash)route()
})
window.onhashchange=route
route()

