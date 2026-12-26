// A small movement language. User input is data, never passed to an interpreter.
export const vectors={east:[1,0],west:[-1,0],north:[0,-1],south:[0,1]} as const
export const routes=[
 {name:'Drone depot',goal:'Deliver hot tea to the night cook.',start:20,end:4,blocks:[5,6,7,8,13,18],budget:2,
   quiz:'Starting in column 1, where does east(3) put you?',choices:['Column 3','Column 4','Column 5'],answer:1,
   why:'The number counts moves. Your starting square is not a move.'},
 {name:'Night Line',goal:'Route a spare switch around the closed track.',start:0,end:24,blocks:[2,7,12,22,8,13],budget:3,
   quiz:'Which pair brings a drone back to its starting cell?',choices:['north(2) then south(2)','north(1) then east(1)','west(2) then east(1)'],answer:0,
   why:'Opposite moves cancel when they cover the same distance.'},
 {name:'Night Sky',goal:'Replace the broken lens at the observatory.',start:24,end:0,blocks:[19,17,16,12,6,5,4,22],budget:5,
   quiz:'Which command takes a distance as its argument?',choices:['north','north[3]','north(3)'],answer:2,
   why:'A function call encloses its arguments in parentheses.'},
 {name:'Weather',goal:'Carry a pressure sensor between two storm fronts.',start:0,end:20,blocks:[5,6,7,11,14,16,18,19],budget:5,
   quiz:'What is the net movement after south(3) and north(1)?',choices:['South 4','South 2','North 2'],answer:1,
   why:'Subtract the distance travelled in the opposite direction.'},
 {name:'Dispatch',goal:'Take a medical kit through the roof gardens.',start:4,end:20,blocks:[3,7,11,15,14,18,22,5],budget:8,
   quiz:'A loop runs east(1) then south(1) twice. How many squares does it travel?',choices:['4','2','3'],answer:0,
   why:'Two moves per iteration times two iterations makes four moves.'},
 {name:'Fujiyasu',goal:'Bring the last lamp through the cloud maze.',start:20,end:12,blocks:[6,7,8,11,16,17,18,21],budget:5,
   quiz:'A drone at the north edge is asked to go north. What should a safe controller do first?',choices:['Wrap to the bottom','Move first and undo','Check the destination bounds'],answer:2,
   why:'Validate the destination before moving. This prevents leaving the grid.'}
]
export function traceRoute(index:number,source:string){
 const {start,end,blocks,budget}=routes[index]
 const path=[start]
 const result=(message:string,ok=false)=>({path,message,ok})
 if(source.length>160)return result('Use at most 160 characters.')
 const commands=source.trim().split(/\r?\n/)
 if(commands.length>budget)return result('Use at most '+budget+' commands. Combine steps in the same direction.')
 for(const [i,line] of commands.entries()){
   const match=/^\s*(north|south|east|west)\s*\(\s*([1-4])\s*\)\s*$/.exec(line)
   const fail=(reason:string)=>result('Line '+(i+1)+' · '+reason)
   if(!match)return fail('Use one command like east(2). Choose a distance from 1 to 4.')
   const [dx,dy]=vectors[match[1] as keyof typeof vectors]
   for(let k=0;k<Number(match[2]);k++){
     const pos=path[path.length-1],x=pos%5+dx,y=Math.floor(pos/5)+dy
     if(x<0||x>=5||y<0||y>=5)return fail('Outside the grid. Shorten that move.')
     const next=y*5+x
     if(blocks.includes(next))return fail('Blocked at row '+(y+1)+', column '+(x+1)+'. Turn earlier.')
     path.push(next)
   }
 }
 return path.at(-1)===end?result('Delivered in '+(path.length-1)+' steps.',true):result('The drone stopped short. Finish on the star.')
}
