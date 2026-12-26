import {data,$,main,save,cleanups} from './state'
import {fx} from './sound'
import './night-line.css'

// Each route is a sequence of cells. Derive the rails from the neighbours
// so a new chapter only needs a path, a backdrop colour and its script.
const routes=[
 {name:'The empty train',time:'00:12',tint:'#ffa96e',path:[10,11,6,7,8,13,14],
  from:'Rafi · Night cook',message:'That train passed my window three times. No driver. Then my daughter called from the last carriage. Can you get it to the market?',
  end:'The carriage doors open. Nobody inside. A child’s drawing on the seat shows a narrow bridge under a violet sky.'},
 {name:'The river underneath',time:'00:19',tint:'#b3a0ff',path:[5,6,11,16,17,18,13,8,9],
  from:'Noor · Platform 4',message:'Dad, the train you saw was a reflection in the floodwater. I’m on the lower line with six passengers. Send the empty train across the bridge.',
  end:'Six silhouettes step aboard. Noor stays behind. Through the glass, she points at the signalman’s cabin. Its lamp blinks twice.'},
 {name:'Two cups at dawn',time:'05:40',tint:'#74e4dd',path:[15,16,11,6,1,2,3,8,7,12,13,14],
  from:'Noor · Signal cabin',message:'I’ve raised the floodgate. If I release the switch, it drops. Bring the train around the upper loop. I can jump in as it passes.',
  end:'Rafi sets out two cups. The bell above the diner door rings twice. Noor puts the drawing on the counter and adds one tiny train, safely home.'}
]
const directions=[-5,1,5,-1]
const names=['north','east','south','west']
export function nightLine(){
 const completed=Math.min(3,Math.floor(data.extra.nightLine||0))
 let index=Math.min(2,completed),animation=0
 cleanups.add(()=>cancelAnimationFrame(animation))
 function chapter(){
   cancelAnimationFrame(animation)
   const {name,time,path,tint,from,message,end}=routes[index]
   const start=path[0],goal=path[path.length-1]
   main.innerHTML=`<section class="railCase" style="--light:${tint}">
    <div class="railHeader"><a href="#home">← Station</a><a href="#missions">Mission guide</a><small>NIGHT LINE · ${time}</small><a href="#sky">Night Sky ↗</a></div>
    <div class="crossing" aria-hidden="true">${Array.from({length:25},(_,j)=>'<i style="height:'+(19+(j*37)%75)+'%"></i>').join('')}<b><span></span><span></span><span></span></b></div>
    <div class="dispatch"><div><small>POWER BEACON ${index+1} &nbsp; / &nbsp; ${index+1} OF 3</small><h2>${name}</h2>
    <b>${from}</b><p>${message}</p>
    <p>Turn the rails to connect the left entrance to the right exit. The lit rails show where the train can travel.</p>
    <form class="departure" hidden><label>Type the departure order
   <b>${['open market line','cross the river','lift the floodgate'][index]}</b>
   <input required autocomplete="off" autocapitalize="off" spellcheck="false"></label>
   <button class="btn hot">Confirm departure</button></form>
    <div class="actions"><button class="btn hot" id="sendTrain">Send train</button><button class="btn" id="railReset">Reset</button></div>
    <p role="status" id="railStatus"></p></div><div class="railGrid" aria-label="Track switches"></div></div>
    <div class="lineStops">${routes.map((r,j)=>'<button aria-pressed="'+(index===j)+'" '+(j>(data.extra.nightLine||0)?'disabled':'')+'>'+(j+1)+' · '+r.name+'</button>').join('')}</div></section>`
   document.title='Typo • Night Line'
   const board=$('.railGrid'),status=$('#railStatus'),send=$<HTMLButtonElement>('#sendTrain')
   const buttons:HTMLButtonElement[]=[],rails:number[][]=[]
   let running=false,turns=0
   const trace=()=>{
     let pos=start,incoming=3
     const track:number[]=[]
     while(rails[pos]?.includes(incoming)&&!track.includes(pos)){
       track.push(pos)
       const out=rails[pos].find(d=>d!==incoming)!
       if(pos===goal&&out===1)return {track,ok:true}
       if(out===1&&pos%5===4||out===3&&pos%5===0)break
       incoming=(out+2)%4;pos+=directions[out]
     }
     return {track,ok:false}
   }
   function paint(){
     const {track,ok}=trace()
     buttons.forEach((b,pos)=>{
       b.classList.toggle('powered',track.includes(pos))
       if(!rails[pos])return
       b.ariaLabel='Row '+(1+Math.floor(pos/5))+', column '+(pos%5+1)+', '+rails[pos].map(d=>names[d]).join(' to ')
       b.innerHTML=rails[pos].map(d=>'<i style="transform:rotate('+90*d+'deg)"></i>').join('')
     })
     status.textContent=ok?'Line connected. Send the train!':turns+' turns · Tap a rail to rotate it.'
   }
   for(let pos=0;pos<20;pos++){
     const b=document.createElement('button'),j=path.indexOf(pos)
     buttons.push(b);board.append(b)
     if(j<0){b.disabled=true;b.textContent='·';continue}
     const prev=j?path[j-1]-pos:-1,next=pos===goal?1:path[j+1]-pos
     rails[pos]=[prev,next].map(d=>(directions.indexOf(d)+(j+index)%3)%4)
     if(pos===start)b.className='entry'
     if(pos===goal)b.className='destination'
     b.onclick=()=>{
       if(running)return
       turns++;rails[pos]=rails[pos].map(d=>(d+1)%4);fx('tap');paint()
     }
   }
   paint()
   $('#railReset').onclick=chapter
   main.querySelectorAll<HTMLButtonElement>('.lineStops button').forEach((b,i)=>b.onclick=()=>{index=i;chapter()})
   const order=$<HTMLFormElement>('.departure')
   const field=order.querySelector('input')!
   const phrase=order.querySelector('b')!.textContent!
   send.onclick=()=>{
     const {ok,track}=trace()
     if(!ok){
       status.textContent=track.length?'The line breaks at the last lit tile. Turn it or its neighbour.':'Turn the entrance until one rail faces left.'
       fx('retry');return
     }
     running=true
     send.hidden=true
     order.hidden=false
     status.textContent='Rails connected. Type the order and confirm to send the train.'
     field.focus()
     order.onsubmit=e=>{
       e.preventDefault()
       if(field.value.trim().toLowerCase()!==phrase){
         status.textContent='Check your order against the line above.'
         field.focus()
         return
       }
       order.hidden=true
       send.hidden=false
       depart(track)
     }
   }
   function depart(track:number[]){
     send.disabled=true;status.textContent='Train in transit…'
     const train=document.createElement('span')
     train.className='engine';board.append(train)
     const started=performance.now()
     function drive(now:number){
       const t=data.motion?Math.min(1,(now-started)/(track.length*280)):1
       const f=t*(track.length-1),a=track[Math.floor(f)],b=track[Math.ceil(f)]
       const lerp=(x:number,y:number)=>x+(f%1)*(y-x)
       train.style.left=((lerp(a%5,b%5)+.5)*20)+'%'
       train.style.top=((lerp(Math.floor(a/5),Math.floor(b/5))+.5)*25)+'%'
       $('.crossing b').style.left=(t*78)+'%'
       if(t<1){animation=requestAnimationFrame(drive);return}
       data.extra.nightLine=Math.max(index+1,data.extra.nightLine||0)
       const key='railTurns'+index
       data.extra[key]=Math.min(data.extra[key]||Infinity,turns)
       save();fx('win')
       status.textContent=end+' Beacon '+(index+1)+' powered. '
       const sky=document.createElement('a')
       sky.href='#sky';sky.textContent='Send the star signal ↗'
       status.append(sky)
       main.querySelectorAll<HTMLButtonElement>('.lineStops button').forEach((button,i)=>button.disabled=i>data.extra.nightLine)
       send.disabled=false;send.textContent=index===2?'Night Sky':'Next chapter →'
       send.onclick=()=>{if(index===2)location.hash='sky';else{index++;chapter()}}
     }
     animation=requestAnimationFrame(drive)
   }
 }
 chapter()
}
