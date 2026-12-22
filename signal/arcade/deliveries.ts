// A delivery is a word and its following space, without a missed key.
// The prefix ledger can rewind without awarding the same delivery twice.
export function deliveries(text:string){
 const totals=[0],chain=[0]
 let position=0,dirty=false
 return (end:number,missed:Set<number>)=>{
   if(end<position){
     position=text.lastIndexOf(' ',end-1)+1
     dirty=false
   }
   while(position<end){
     dirty ||= missed.has(position)
     const sent=text[position]===' '
     totals[position+1]=totals[position]+Number(sent&&!dirty)
     chain[position+1]=sent?(dirty?0:chain[position]+1):chain[position]
     position++
     if(sent)dirty=false
   }
   return {total:totals[end],chain:dirty||missed.has(end)?0:chain[end]}
 }
}

