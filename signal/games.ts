import {swarm} from './arcade/swarm'
import {painter,type PixelStage} from './arcade/paint'
import {cleanups} from './state'
import {station} from './station'
import {play} from './session'
import {analyze,type Run} from './engine'
import {$,main,data,pad} from './state'
import {fx} from './sound'
import './arcade.css'
const games=[
 ['Static swarm','Accuracy','Clear the creatures with at least 95% accuracy.'],
 ['Night express','Burst speed','Race the last bus. Finish before the clock runs out.'],
 ['Camp relay','Endurance','Keep the campfire alive through a full shift at 90% accuracy.'],
 ['Key keeper','Weak keys','Find the lost keys. Clear your weakest letters at 90% accuracy.'],
 ['Orbit lock','Numbers & punctuation','Enter the coordinates. You can miss twice.']
]
const alarms=[
 ['Oxygen leak','Static has crossed the air sensors. Break each cluster with a clean word.','Air pressure steady.'],
 ['Evacuation','Send the departure order before the warning light reaches the gate.','All passengers accounted for.'],
 ['Power failure','Keep the ground relay burning until sunrise.','Backup power is stable.'],
 ['Damaged circuits','Reconnect the keys that drop out most often.','Keyboard circuits restored.'],
 ['Docking alert','Enter the approach coordinates before the third miss.','Docking clamps engaged.']
]
const stages:PixelStage[]=[swarm]
const samples=['star glow wave moon home sky','run fly go zip','the wind over the camp','fd jk ad dk','42.5 67:8']
const paint=['#fdac6c','#81efdc','#b296fe','#f389bc','#fce382']
function draw(canvas:HTMLCanvasElement,id:number,progress:number,t:number,errors:number,deadline:number){
 const g=canvas.getContext('2d')!
 const color=paint[id]
 const rect=(x:number,y:number,w:number,h:number,c:string)=>{
   g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),w,h)
 }
 rect(0,0,320,60,['#271633','#151833','#152038','#231730','#130e24'][id])
 for(let j=1;j<64;j++)rect((j*917+Math.floor(t*3))%320,j*j%48,1,1,j%4?'#8c77aa':color)
 function sprite(rows:string[],x:number,y:number,c:string){
   rows.forEach((s,i)=>[...s].forEach((v,j)=>{
     if(v!==' ')rect(x+2*j,y+2*i,2,2,v==='.'?'#fff6cc':v==='o'?'#18132a':c)
   }))
 }
 if(id===1){
   for(let i=0;i<25;i++){
     const y=8+i*i%26
     rect(13*i,y,12,45,'#392954')
     for(let j=y+3;j<42;j+=5)rect(13*i+4,j,4,2,'#fcaf66')
   }
   rect(0,45,320,15,'#0b0b20')
   sprite([' ########### ','#..#..#..#..#','#..#..#..#..#','#############','.###########.',' oo       oo '],4+280*progress,38,color)
   rect(5+280*deadline,53,24,2,'#f96866')
 }else if(id===2){
   rect(0,43,320,17,'#2a514c')
   for(let i=0;i<22;i++)if(i<7||i>13){
     const x=i*15
     for(let y=0;y<28;y++)rect(x-y/3,14+y,1+Math.ceil(y*.66),1,'#387466')
   }
   for(let i=0;i<30;i++){
     rect(125-i,15+i,2*i+1,1,'#f9a75b')
     rect(125-i/2,15+i,i,1,'#46213d')
   }
   for(let i=0;i<15;i++)rect(162+i,42-Math.sin(t*8+i)*4-i%3,2,6,i%2?'#ff7347':'#ffdd79')
   rect(0,56,Math.floor(320*progress),3,color)
 }else if(id===3){
   for(let j=0;j<9;j++){
     const x=16+j*34
     rect(x,22,20,20,j<progress*9?color:'#694877')
     sprite([' ##  ','#..# ',' ##  ','  #  ','  ## ','  #  '],x+5,26,'#261734')
   }
   sprite(['#   #','#####','#.#.#',' ### '],18+272*progress,10,color)
 }else{
   for(let y=-17;y<=17;y++){
     const x=Math.sqrt(289-y*y)
     rect(266-x,30+y,Math.ceil(x*2),1,y%7?'#bd6654':'#ffbf70')
   }
   sprite(['    #   ','  ####  ','.###..##','  ####  ','    #   '],15+226*progress,24+Math.sin(t)*4,color)
   for(let j=0;j<3-errors;j++)rect(8+j*10,5,6,4,color)
 }
}
export function gamesPage(){
 main.innerHTML=`<small>EMERGENCY SIMULATOR / KESTREL-9</small><h2>Typo Arcade</h2><div class="grid">
 ${games.map(([title,skill,description],i)=>`<button class="tile cartridge" data-game="${i}">
 <canvas width="320" height="60"></canvas><small>0${i+1} · ${skill}</small><h3>${title}</h3><p><em>${alarms[i][0]}</em> · ${description}</p>
 <code>BEST ${Math.max(0,...data.history.filter(h=>h.name.startsWith(title)).map(h=>h.score))} PTS ▶</code></button>`).join('')}</div>`
 main.querySelectorAll<HTMLButtonElement>('.cartridge').forEach((b,i)=>{
   const canvas=b.querySelector('canvas')!
   if(stages[i]){
     const p=painter(canvas)
     const render=()=>stages[i](p,{text:samples[i],at:0,misses:0,progress:.35,clock:.5,time:0,t:data.motion?performance.now()/1000:0,hurt:1,burst:1,showcase:true,level:1})
     render()
     if(data.motion){
       const id=setInterval(()=>{if(!document.hidden)render()},120)
       cleanups.add(()=>clearInterval(id))
     }
   }else draw(canvas,i,.15,0,0,0)
   b.onclick=()=>game(i)
 })
}
type Mission={title:string,text:string,reward:string,complete:()=>void}
export function game(i:number,mission?:Mission,level?:number){
 const [title,,goal]=games[i]
 const last=data.history.find(h=>h.name.startsWith(title))
 const prior=Number(last?.name.split('Lv ')[1]||1)
 const lv=level??Math.min(9,Math.max(1,prior+(last?(last.accuracy>=95&&last.wpm>15?1:-1):0)))
 const weak=analyze(data.stats).weak.filter(k=>k!==' ').slice(0,6).join('')||'fjdk'
 // Rehearse the actual transitions that took longest, then the individual missed keys.
 const slow=analyze(data.stats).pairs.filter(p=>/^[a-z]{2}$/.test(p.key)&&[...p.key].some(k=>weak.includes(k))).slice(0,4)
 const pick=(pool:string)=>pool[Math.floor(Math.random()*pool.length)]
 const list=['star glow wave moon home sky','run fly go zip','the wind blows over our camp and we keep the fire alive until dawn',
 Array.from({length:6},(_,j)=>j%2&&slow.length?slow[j%slow.length].key:weak[j%weak.length]+pick(weak)+pick(weak)).join(' '),
 Array.from({length:4},()=>pick('0123456789')+pick('.,:!?')+pick('0123456789')).join(' ')]
 const words=['nova star lane beam dusk slow play','amber glow lights cabin relay earth','drift near quiet waves after rain']
 const text=mission?.text||(i===0&&lv>1?Array.from({length:Math.ceil(lv/2)},(_,j)=>words[(lv+j)%words.length]).join(' '):Array.from({length:i===2?100:1+Math.floor(lv/3)},()=>list[i]).join(' '))
 const seconds=mission?(i===1?45:0):i===1?Math.ceil(text.length/(1.5+lv*.37)):i===2?30+lv*10:0
 let damage=0
 let paintBoard:ReturnType<typeof painter>|undefined
 let hitAt=-1,clearedAt=-1,lastStep=0
 const emergency=alarms[i]
 const animate=(r:Run,t:number)=>{
   if(!r.hits){damage=lastStep=0;hitAt=clearedAt=-1}
   if(r.errors>damage){
     station?.damage(.2)
     damage=r.errors
     hitAt=t
   }
   const fraction=i===2&&seconds?t/seconds:r.input.length/text.length
   const step=r.input.split(' ').length-1
   if(step>lastStep){clearedAt=t;fx('hit')}
   lastStep=step
   const board=$<HTMLCanvasElement>('#playfield')
   $('#score').textContent=Math.max(0,r.input.length*10-r.errors*5)+' PTS · '+r.errors+' misses'
   if(stages[i]){
     if(paintBoard?.canvas!==board)paintBoard=painter(board)
     stages[i](paintBoard,{text,at:r.input.length,misses:r.errors,progress:fraction,
       clock:seconds?t/seconds:0,time:t,t:data.motion?t:0,
       hurt:data.motion?(t-hitAt)/.34:1,burst:data.motion?(t-clearedAt)/.55:1,showcase:false,level:lv})
     return
   }
   draw(board,i,fraction,data.motion?t:0,r.errors,seconds?t/seconds:0)
   const ctx=board.getContext('2d')!
   ctx.font='bold 7px monospace'
   ctx.fillStyle='#ffffff'
   ctx.textAlign='center'
   if(i===4){
     for(let j=0;j<3;j++){
       const size=16-j*4
       ctx.strokeStyle=j<r.errors?'#ff465b':'#83ffd6'
       ctx.strokeRect(268-size,30-size,2*size,2*size)
     }
   }
   if(i===3){
     for(let j=0;j<9;j++){
       const k=r.target.slice(r.input.length).replaceAll(' ','')[j]
       if(k)ctx.fillText(k.toUpperCase(),26+34*j,52)
     }
   }
   if(i===2){
     const required=lv*4+10
     const fuel=mission?fraction:Math.min(1,r.input.length/required)
     ctx.fillStyle='#ffac57'
     ctx.fillRect(6,6,90*fuel,4)
     ctx.fillStyle='#fff1dc'
     ctx.fillText(mission?'BEACON':r.input.length+' / '+required+' FUEL',50,19)
   }
   if(i===1){
     const remaining=Math.max(0,seconds-Math.floor(t))
     ctx.fillText(remaining+' s',295,10)
     ctx.fillStyle='#ff965f'
     ctx.fillRect(5,56,Math.min(310,310*t/seconds),2)
   }

 }
 play({name:mission?.title||title+' · Lv '+pad(lv),text,strict:true,seconds,guide:i===3||!!mission,
 visual:`<div class="alarm"><b>${mission?'SIGNAL LOSS':emergency[0]}</b> ${mission?title:emergency[1]}</div>`+'<canvas id="playfield" width="320" height="60"></canvas><small id="score"></small>',
 stage:mission?'Restore the signal · 90% accuracy':i===2?'Hold for '+seconds+'s · '+(lv*4+10)+' correct keys · 90% accuracy':goal,animate,
 stop:r=>!mission&&i===4&&r.errors>=3,
 pass:r=>mission?r.accuracy>=90&&r.correct===text.length:i===4?r.errors<=2:i===1?r.correct===text.length:i===2?r.accuracy>=90&&r.correct>=lv*4+10:r.accuracy>=(i===0?95:90),
 after:(r,ok)=>ok?(mission?.reward||emergency[2]+' · '+Math.max(0,r.correct*10-r.errors*5)+' points'):
 mission?'Mira is still listening. Try a little slower.':i===2?'Reach '+(lv*4+10)+' correct keys with 90% accuracy.':goal,
 button:mission?'Collect clue':lv===9?'Arcade':'Next level',
 next:mission?.complete||(()=>lv===9?gamesPage():game(i,undefined,lv+1))})
}
