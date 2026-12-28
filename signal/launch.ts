import {createElement,Play,Pause,CircleHelp,ArrowDown,ArrowUpRight} from 'lucide'
import {horizon} from './horizon'
import {data,main,$,link} from './state'
import {arrival} from './arrival'
import {welcome} from './welcome'
import {user} from './vault'
import '@fontsource/jersey-10/latin.css'
import './launch.css'

const icon=(shape:typeof Play)=>createElement(shape).outerHTML
export const planet='<img width="46" height="40" src="./beacon.svg" alt="">'


const modes=[
 ['course','Typing course','100 exercises','#93e2cd','keyboard'],
 ['test','Speed test','15 sec to 10 min','#ffbf70','clock'],
 ['games','Arcade','9 games','#c29bff','controller'],
 ['music','Type to the beat','Songs & videos','#ff91b3','cassette']
]
function badge(name:string){
 const ink='#1a1631',light='#fff0cd'
 let paths=''
 const r=(x:number,y:number,w:number,h:number,fill=ink)=>{paths+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'"/>'}
 if(name==='keyboard'){
   r(1,9,30,16);r(3,7,26,20);r(2,10,28,13,'currentColor');r(3,9,26,13,'currentColor');r(3,23,26,2,'#4d7184')
   for(let y=11;y<20;y+=4)for(let x=4;x<28;x+=4){
     const key=y===19&&x>5&&x<23
     if(key&&x>8)continue
     r(x,y,key?15:3,3);r(x,y,key?15:3,2,x===24&&y===11?'#fa806b':light)
   }
 }else if(name==='clock'){
   r(14,3,5,7);r(12,1,9,5);r(13,2,7,2,light);r(23,6,5,5);r(24,7,3,2,'currentColor')
   for(let i=-11;i<=11;i++){
     const a=Math.round(Math.sqrt(121-i*i))
     r(16-a,18+i,a*2+1,1)
     if(a>4)r(18-a,18+i,a*2-3,1,'currentColor')
     if(a>7)r(20-a,18+i,a*2-7,1,ink)
   }
   r(15,12,2,7,light);r(17,18,3,2,light);r(20,20,2,2,light);r(9,18,1,1,light);r(16,24,1,1,light)
 }else if(name==='controller'){
   r(15,4,2,6);r(16,3,7,2);r(22,1,2,4)
   for(let i=0;i<2;i++){
     const x=i?19:2
     r(x,10,12,16);r(x+2,8,8,20);r(x+1,12,10,12,'currentColor');r(x+2,10,8,16,'currentColor')
   }
   r(7,9,18,14);r(7,10,18,11,'currentColor');r(5,11,21,1,light)
   r(5,16,8,2);r(8,13,2,8);r(20,17,3,3);r(24,14,3,3);r(20,17,2,2,'#ffd673');r(24,14,2,2,'#ff6773')
   r(14,18,4,1)
 }else{
   r(1,7,30,20);r(3,6,26,22);r(3,8,26,18,'currentColor');r(5,10,22,9,light)
   r(5,11,22,1,'#ff9568');r(7,13,18,5);r(8,14,3,3,light);r(21,14,3,3,light);r(13,15,6,1,'currentColor')
   r(8,22,16,5);r(10,23,12,2,'#684968');r(4,23,2,2);r(26,23,2,2)
 }
 return '<svg aria-hidden="true" viewBox="0 0 32 32" shape-rendering="crispEdges">'+paths+'</svg>'
}

export function launch(){
 document.title='Typo • Learn touch typing through play'
 const motion=data.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches
 main.innerHTML=`<section class="horizon">
 <canvas aria-label="Mira and Dot overlooking the mountain lake beneath a ringed planet" role="img"></canvas>
 <div class="skyCopy">
 <h1>Learn to type.<br><em>Take flight.</em><span aria-hidden="true"></span></h1>
 <p>Start with four keys. Build up to paragraphs, then use your skills to guide a rescue, follow a song or beat an arcade record.</p>
 <div class="actions">${link('home',icon(Play)+(user?'Enter station':'Explore station'),'btn hot')}<button class="btn" id="firstTour">${icon(CircleHelp)}How to play</button></div>
 <a href="#course/basics" class="firstKeys"><span>${['A','S','D','F'].map(k=>'<b>'+k+'</b>').join('')}</span> Try your first keys →</a>
 </div>
 <button id="skyMotion"></button></section>
 <section id="modes"><div class="modeHeading"><h2>Choose your mode</h2>
 <button data-jump="explore" id="learnMore">Explore all ${icon(ArrowDown)}</button></div>
 <div class="modeGrid">${modes.map(([route,title,desc,color,id])=>`<a href="#${route}" style="--tone:${color}">${badge(id)}<span>${title}<small>${desc}</small></span>${icon(ArrowUpRight)}</a>`).join('')}</div>
 </section>`
 const toggle=horizon($<HTMLCanvasElement>('.horizon canvas'),motion)
 const play=$('#skyMotion')
 function label(active:boolean){
   play.innerHTML=icon(active?Pause:Play)
   play.ariaLabel=play.title=active?'Pause landscape':'Animate landscape'
 }
 label(motion)
 play.onclick=()=>label(toggle())
 arrival()
 welcome()
}
