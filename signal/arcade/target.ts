// HTML targets stay sharp at any cabinet size. Positions match the stage's 480 × 108 grid.
export function targetView(host:HTMLElement,game:number,text:string){
 const typed=document.createElement('span')
 const cursor=document.createElement('b')
 const remainder=document.createTextNode('')
 const ahead=document.createElement('em')
 host.append(typed,cursor,remainder,ahead)
 let previous=-1
 return (count:number,step:number,time:number)=>{
   if(game===5){
     const y=41+11*Math.sin(time*1.9+count%7*1.7)
     host.style.top=y/1.08+'%'
   }
   if(count===previous)return
   previous=count
   if(game===3||game===5){
     const x=game===3?33+59*(count%8):35+68*(count%7)
     host.style.left=x/4.8+'%'
     remainder.data=text[count]===' '?'SPC':text[count]
     return
   }
   const start=text.lastIndexOf(' ',count-1)+1
   const end=text.indexOf(' ',count)
   const wordEnd=end===-1?text.length:end
   if(game===0){
     host.style.left=(40+80*(step%6))/4.8+'%'
     host.style.fontSize=Math.min(2.8,19/(wordEnd-start))+'cqw'
   }else{
     const words=text.slice(wordEnd+1,wordEnd+40).split(' ',2)
     const budget=(game===4?16:24)-(wordEnd-start)
     const sample=words.join(' ')
     ahead.textContent=sample.length<=budget?' '+sample:words[0].length<=budget?' '+words[0]:''
   }
   typed.textContent=text.slice(start,count)
   cursor.textContent=count===wordEnd?(game===0?'':'␣'):text[count]
   remainder.data=text.slice(count+1,wordEnd)
 }
}
