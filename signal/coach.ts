import {analyze,finger,fingers,type Stats} from './engine'

// Keep practice local. Use key counts and measured transitions, never replay a
// custom passage. Uppercase and punctuation drills keep the physical key.
const bank='lamp atlas signal night rover drift spark cabin palm glow moon wave shore sky dawn fog compass engine quiet atlas rain ocean launch chart quick jump jazz reef key vector orbit beam radio fox ship light map zip west buoy radar landing cloud wire echo home window tunnel space airlock rock system capsule beacon star'.split(' ')
const labels=(value:string)=>value.replaceAll(' ','Space')
export function plan(stats:Stats){
 const {weak,pairs}=analyze(stats)
 const error=weak.sort((a,b)=>{
   const score=(k:string)=>stats[k].errors/(stats[k].hits+4)
   return score(b)-score(a)
 })[0]
 if(error){
   const words=error===' '?['a','blue','sky','a','calm','sea']:bank.filter(w=>w.includes(error)).slice(0,5)
   const sample=words.length>=2?words.join(' '):['a','j','d','k','f','s'].map(k=>k+error+k).join(' ')
   return {name:'Key · '+labels(error),prompt:sample+' '+sample,
     tip:labels(error)+' · '+fingers[finger(error)]+'. Return to home row after each reach.'}
 }
 const slow=pairs.find(p=>p.n>=3&&p.time>=120&&!p.key.includes(' '))
 if(slow){
   const pair=slow.key
   const sample=[pair,pair,...bank.filter(w=>w.includes(pair)).slice(0,4),pair].join(' ')
   return {name:'Pair · '+pair,tip:pair+' averaged '+slow.time+' ms. Join the two keys in one even motion.',prompt:[sample,sample,sample].join(' ')}
 }
 return {name:'Even spacing',tip:'Tap Space once with your thumb after each word. Start the next word on the same beat, without a pause.',prompt:'calm sea light rain clear sky slow tide dusk glow soft wave warm wind'}
}


