import {station} from './station'
import {play} from './session'
import {analyze,type Run,type Result} from './engine'
import {$,main,data,pad,esc} from './state'
import {fx} from './sound'
import {POOLS} from './pools'
import {createField,drawPreview,makeGrid,FIELD_W,FIELD_H,type Board} from './arcade'
import './arcade.css'

export type Mission={title:string,text:string,reward:string,complete:()=>void,fail?:string}

type GameDef={title:string,skill:string,alarm:string,emergency:string,blurb:string,win:string,lose:string}
const games:GameDef[]=[
 {title:'Static swarm',skill:'Accuracy',alarm:'Static creatures',emergency:'Round creatures are scrambling the line. Clear a word to pop one.',blurb:'Eight round creatures scramble the line. Clear a word to pop one. Reach 95% accuracy.',win:'Air pressure steady.',lose:'Reach 95% accuracy. Slow down a little and the creatures clear.'},
 {title:'Static panda',skill:'Boss fight',alarm:'Panda block',emergency:'A giant panda made of keys sits on the channel. Right keys push it down.',blurb:'A giant panda made of keys blocks the channel. Right keys push it down. Misses let it rise.',win:'The panda sinks. Channel clear.',lose:'The panda bounced back. Eight misses is its limit; try again.'},
 {title:'Balloon post',skill:'Balance',alarm:'Bay crossing',emergency:'Carry the signal across the bay on three balloons.',blurb:'Cross the bay on three balloons. A wrong key or a late word pops one.',win:'You reach the coast with a balloon to spare.',lose:'All three balloons popped. Take a breath and try again.'},
 {title:'Night express',skill:'Burst speed',alarm:'Last bus',emergency:'The last bus east leaves at 18:00. Finish the line before the clock runs out.',blurb:'Race the last bus east. Finish the line before the clock runs out.',win:'The bus reaches the depot on time.',lose:'The bus left without you. Short words, quick hands.'},
 {title:'Diner rush',skill:'Endurance',alarm:'Breakfast rush',emergency:'Keep the griddle hot until the plate is full.',blurb:'Keep the griddle hot through the rush at 90% accuracy or better.',win:'The griddle is hot and the rush is over.',lose:'The griddle cooled. Try again with a steadier hand.'},
 {title:'Key keeper',skill:'Weak keys',alarm:'Damaged keys',emergency:'Reconnect the keys that slip most in your own typing.',blurb:'Reconnect the keys that slip most in your own typing.',win:'Keyboard circuits restored.',lose:'Aim for 90% accuracy on your weak keys.'},
 {title:'Orbit lock',skill:'Numbers & symbols',alarm:'Docking alert',emergency:'Enter the approach code before the third miss.',blurb:'Enter the approach codes. You can miss twice.',win:'Docking clamps engaged.',lose:'Enter the code exactly. You can miss twice.'},
 {title:'Grid lock',skill:'Sudoku & numbers',alarm:'Number grid',emergency:'Fill the missing cells: 1 to 4, once per row, column and box.',blurb:'A 4x4 grid has missing cells. Each row, column and box uses 1-4 once. Type the missing digits.',win:'Grid solved. Number sense sharp.',lose:'Three misses ends the grid. Check the row and column again.'}
]
export const GAME_TITLES=games.map(g=>g.title)
const pick=(pool:string[])=>pool[Math.floor(Math.random()*pool.length)]
const pickChar=(chars:string)=>chars[Math.floor(Math.random()*chars.length)]
const dinerLines=['two eggs and toast','one coffee and a warm bun','hot tea and a stack of cakes','a bowl of soup and fresh bread']

function textFor(i:number,lv:number,weak:string,slow:string[]){
 const short=lv<=4?POOLS.Words.Soft:POOLS.Words.Easy
 switch(i){
   case 0:return Array.from({length:6+Math.min(6,lv)},()=>pick(lv>=7?POOLS.Words.Easy:POOLS.Words.Soft)).join(' ')
   case 1:return Array.from({length:5+Math.min(5,lv)},()=>pick(lv>=8?POOLS.Words.Hard:short)).join(' ')
   case 2:return Array.from({length:5+Math.ceil(lv/2)},()=>pick(POOLS.Words.Soft)).join(' ')
   case 3:return Array.from({length:5+Math.ceil(lv/2)},()=>pick(POOLS.Words.Soft)).join(' ')
   case 4:return Array.from({length:lv>=6?26:22},()=>pick(dinerLines)).join(' ')
   case 5:return Array.from({length:6},(_,j)=>j%2&&slow.length?slow[j%slow.length]:weak[j%weak.length]+pickChar(weak)+pickChar(weak)).join(' ')
   default:return Array.from({length:4},()=>pickChar('0123456789')+pickChar(lv>=6?'.,:!?#$%&@':'.,:!?')+pickChar('0123456789')).join(' ')
 }
}

export function gamesPage(){
 main.innerHTML=`<small>EMERGENCY SIMULATOR / KESTREL-9</small><h2>Typo Arcade</h2>
 <p>Eight games. Each one needs only your keyboard. Pause with Esc, restart any time, and retry as often as you like.</p>
 <div class="grid arcade">${games.map((g,i)=>`<button class="tile cartridge" data-game="${i}" title="${esc(g.blurb)}">
 <canvas width="${FIELD_W}" height="${FIELD_H}" aria-hidden="true"></canvas><small>0${i+1} · ${g.skill}</small><h3>${g.title}</h3><p><em>${g.alarm}</em> · ${g.blurb}</p>
 <code>BEST ${Math.max(0,...data.history.filter(h=>h.name.startsWith(g.title)).map(h=>h.score))} PTS ▶</code></button>`).join('')}</div>`
 main.querySelectorAll<HTMLButtonElement>('.cartridge').forEach((b,i)=>{
   drawPreview(b.querySelector('canvas')!.getContext('2d')!,i)
   b.onclick=()=>game(i)
 })
}

export function game(i:number,mission?:Mission,level?:number){
 const def=games[i]
 const last=data.history.find(h=>h.name.startsWith(def.title))
 const prior=Number(last?.name.split('Lv ')[1]||1)
 const lv=level??Math.min(9,Math.max(1,prior+(last?(last.accuracy>=95&&last.wpm>15?1:-1):0)))
 const weak=analyze(data.stats).weak.filter(k=>k!==' ').slice(0,6).join('')||'fjdk'
 const slow=analyze(data.stats).pairs.filter(p=>/^[a-z]{2}$/.test(p.key)&&[...p.key].some(k=>weak.includes(k))).slice(0,4).map(p=>p.key)
 const board:Board|undefined=i===7?makeGrid(lv):undefined
 const text=mission?.text??(board?board.text:textFor(i,lv,weak,slow))
 const seconds=mission?(i===3?50:0):i===3?Math.ceil(text.length/(1.55+lv*.36))+3:i===4?26+lv*9:0
 const required=mission?text.length:i===4?lv*4+10:text.length
 const need=mission?90:i===0?95:90
 const field=createField(i,text,lv,board)
 let phase=-1,damage=0,lastNow=0
 const animate=(r:Run,t:number,now:number)=>{
   if(r.errors>damage){station?.damage(.2);damage=r.errors}
   const canvas=$<HTMLCanvasElement>('#playfield')
   if(!canvas)return
   const dt=lastNow?Math.min(200,now-lastNow):16
   lastNow=now
   field.draw(canvas.getContext('2d')!,{t:data.motion?t:1.4,dt,now,elapsed:t,run:r,lvl:lv,limit:seconds,mission:!!mission,required})
   const step=Math.floor((r.input.length/Math.max(1,text.length))*8)
   if(step>phase&&!mission){phase=step;fx('hit')}
   $('#score').textContent=`${Math.max(0,r.input.length*10-r.errors*5)} PTS · ${r.errors} ${i===2||i===6||i===7?'misses left: '+Math.max(0,3-r.errors):'misses'}`
 }
 const pass=(r:Result)=>r.accuracy>=need&&r.correct>=(i===4?required:text.length)
 play({
   name:mission?.title||def.title+' · Lv '+pad(lv),text,strict:true,seconds,guide:i===5||!!mission,
   visual:`<div class="alarm"><b>${mission?'Signal loss':def.alarm}</b> ${mission?'The signal is breaking up. Clear the line to bring it back.':esc(def.emergency)}</div><canvas id="playfield" width="${FIELD_W}" height="${FIELD_H}"></canvas><small id="score"></small>`,
   stage:mission?'Restore the signal · 90% accuracy · Mistakes wait for you'
    :i===2?'Type each word before its timer runs dry · Three balloons · Esc to pause'
    :i===3?'Reach the depot before the clock runs out'
    :i===4?'Fill the griddle heat to '+required+' keys · Keep accuracy at 90% or better'
    :i===7?'Type the missing digit for the orange cell · Three misses ends the run'
    :i===0?'Reach 95% accuracy · Each word pops one creature'
    :i===1?'Right keys push the panda down · Eight misses and it wins'
    :i===6?'Type the code exactly · Three misses ends the run'
    :'Clear your weak keys · Reach 90% accuracy',
   animate,onKey:(_run,ok,key)=>{if(key==='Backspace')return;if(!ok&&data.motion&&$('#playfield'))$('.console')?.animate([{transform:'translateX(-3px)'},{}],110)},
   stop:run=>!!field.stop&&field.stop({t:0,dt:0,now:0,elapsed:0,run,lvl:lv,limit:seconds,mission:!!mission,required}),
   pass,
   after:(r,ok)=>ok?(mission?.reward??`${def.win} · ${Math.max(0,r.correct*10-r.errors*5)} points`):(mission?.fail??def.lose),
   button:mission?'Collect clue':lv===9?'Arcade':'Next level',
   next:mission?.complete??(()=>lv===9?gamesPage():game(i,undefined,lv+1))
 })
}
