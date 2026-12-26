import {$,data,save} from './state'
import {play} from './session'
import {SYSTEMS} from './station'

const puzzles=[
 ['Two scrubbers each clean 12 units per minute. One is offline. How much air can you clean in five minutes?',['24','60','120'],1,'Multiply one working scrubber by five minutes.','switch on the spare scrubber'],
 ['Which channel can deliver a live message without an echo?',['A · 5 s delay','B · replay','C · live, clear'],2,'A replay repeats an old call. Look for a clear live channel.','send the signal on channel C'],
 ['The reactor supplies 80 units. The deck uses 55. Which additional load fits?',['Pump · 20','Heater · 30','Motor · 45'],0,'Only 25 units remain.','power the pump and reserve five units'],
 ['The shield needs every panel. North and south are green. West is green. Where is the gap?',['West','East','South'],1,'Compare the list with all four compass directions.','close the east shield gap'],
 ['Face north. Turn right twice and then left once. Which way are you facing?',['North','West','East'],2,'One right and one left cancel. Turn right once from north.','set a course due east'],
 ['A bad write began at 10:15. Choose the latest backup made before it.',['10:14','10:16','09:58'],0,'Avoid anything saved after the bad write.','restore the log from 10:14'],
 ['A safe burn requires 18 fuel cells plus a reserve of 4. Which is the smallest safe load?',['18','22','26'],1,'Add the burn and the reserve.','load 22 cells for the flight home']
] as const
export function systemQuiz(i:number){
 const board=$('#quizBoard'),start=$('#quizStart')
 const [task,answers,correct,tip,command]=puzzles[i]
 start.onclick=()=>{
   board.hidden=false
   start.hidden=true
   board.innerHTML=`<p>${task}</p><div class="actions">${answers.map(a=>`<button class="btn">${a}</button>`).join('')}</div><p role="status"></p>`
   const status=board.querySelector<HTMLElement>('[role=status]')!
   board.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>{
     if(j!==correct){status.textContent=tip;return}
     play({name:'System puzzle · '+SYSTEMS[i].name,strict:true,guide:true,back:'systems/'+(i+1),
       text:command,stage:'Correct answer. Type the instruction to finish.',
       after:()=>{data.extra['systemQuiz'+i]=1;save();return 'Puzzle solved. Complete the course lesson to power this system.'},
       button:i===6?'Return to studio':'Next system',next:()=>{location.hash=i===6?'home':'systems/'+(i+2)}})
   })
   board.querySelector('button')!.focus()
 }
}
