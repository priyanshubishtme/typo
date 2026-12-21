import {pageView,SYSTEMS} from './station'
import './station.css'
import {settings,credits} from './settings'
import {story,world} from './story'
import {gamesPage} from './games'
import {tests,progress} from './tests'
import './stats.css'
import {course} from './course'
import '@fontsource/press-start-2p/latin.css'
import '@fontsource/space-grotesk/latin-600.css'
import '@fontsource/jetbrains-mono/latin-500.css'
import './style.css'
import {silence,mix} from './sound'
import {createElement,Settings,Volume2,VolumeX,Play,Keyboard,Radio,ChartNoAxesColumn,Orbit,Gamepad2,BookOpen,House,GraduationCap} from 'lucide'
import {$,main,data,clear,link,save,pad} from './state'
const icon=(i:typeof Settings)=>createElement(i).outerHTML
const nav=[
 ['home','Home',House],['story','Story',BookOpen],['course','Course',GraduationCap],
 ['test','Typing test',Keyboard],['games','Arcade',Gamepad2],['progress','Progress',ChartNoAxesColumn]
] as const
function header(page:string){
 $('header').innerHTML=`<a class="brand" href="#home">${icon(Orbit)}typo</a>
 <nav>${nav.map(([id,name,i])=>link(id,icon(i)+name,page===id?'active':'')).join('')}</nav>
 <div class="tools"><button aria-label="Toggle sound" aria-pressed="${data.mute}" title="Toggle sound" id="mute">${icon(data.mute?VolumeX:Volume2)}</button>
 <a href="#settings" aria-label="Settings">${icon(Settings)}</a></div>`
 $('#mute').onclick=()=>{data.mute=!data.mute;silence();mix();save();header(page)}
}
function home(){
 const bestTest=Math.max(0,...Object.entries(data.best).filter(([k])=>k.startsWith('Test')).map(([,v])=>v))
 main.innerHTML=`<section class="hero">
 <small>${icon(Radio)} INCOMING TRANSMISSION</small>
 <h1>The Last<br><em>Signal</em></h1>
 <p>${data.lesson===7?'Station online.':(7-data.lesson)+' systems down.'} One voice in orbit.<br>Type to bring Mira home.</p>
 <div class="actions">${link('story',icon(Play)+(data.chapter?'Continue story':'Start story'),'btn hot')}
 ${link('test',icon(Keyboard)+'Typing test')}</div>
 <div class="repairs"><div class="tags">${link('course',`SYSTEMS ONLINE · ${data.lesson}/7 ↗`,'tag')}${bestTest?`<a class="tag" href="#test">BEST TEST · ${bestTest.toFixed(1)} WPM ↗</a>`:''}</div>
 <div>${SYSTEMS.map((s,i)=>`<a href="#course" aria-label="${s.name}" title="${s.name}" style="--system:${i<data.lesson?s.color:'#8294bb'}">${s.short}</a>`).join('')}</div></div>
 </section>
 <footer><span><i></i> Station online</span><a href="#map">CHAPTER ${pad(Math.min(7,data.chapter+1))} / 07 &nbsp; ↗</a>
 <a href="#credits">Credits</a></footer>`
}
function route(){
 silence();clear()
 const [page='home']=location.hash.slice(1).split('/')
 const name=page||'home'
 document.body.dataset.page=name
 document.body.classList.toggle('still',!data.motion)
 pageView()
 header(name==='map'?'story':name)
 if(name==='course')return course()
 if(name==='test')return tests()
 if(name==='progress')return progress()
 if(name==='games')return gamesPage()
 if(name==='story')return story()
 if(name==='map')return world()
 if(name==='credits')return credits()
 if(name==='settings')return settings()

 home()
}
document.addEventListener('click',e=>{
 const a=(e.target as Element).closest<HTMLAnchorElement>('header a')
 if(a&&a.hash===location.hash)route()
})
window.onhashchange=route
route()
