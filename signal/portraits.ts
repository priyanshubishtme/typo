import {delivery,moodAt,poses} from './performance'
import {data,cleanups} from './state'
import {surface} from './landscape'

// Low-resolution portraits for the accessible 2D radio channel.
export function portrait(host:HTMLElement){
 const g=surface(48,48)
 host.append(g.canvas)
 let speaker='',mood=poses.warm
 function draw(){
   const t=data.motion?performance.now()/1000:0
   const blink=t%4.6>4.42
   const speaking=data.motion&&document.body.dataset.talking==='true'
   const hair='#1c1624',bronze='#a8573b',light='#fff2c6',skin='#f3a66d'
   function r(x:number,y:number,w:number,h:number,color:string){
     g.fillStyle=color
     g.fillRect(Math.floor(x),Math.floor(y),w,h)
   }
   function ball(x:number,y:number,k:number,color:string){
     for(let i=-k;i<=k;i++){
       const w=Math.floor(Math.sqrt(k*k-i*i))
       r(x-w,y+i,2*w+1,1,color)
     }
   }
   const engineer=speaker==='Norman',pilot=speaker==='Mira',cook=speaker==='Cook',robot=speaker==='Vela'
   const color=pilot?'#298e7a':cook?'#a45540':robot?'#624689':'#aa663c'
   r(0,0,48,48,'#111823')
   for(let i=0;i<48;i+=3)r(0,i,48,1,color)
   ball(24,25,20,color)
   if(robot){
     const y=12+Math.round(Math.sin(t*3))
     r(23,y-6,2,7,light);ball(24,y-6,3,'#fa986b')
     r(5,y+5,38,15,'#ac9be2')
     r(9,y,30,25,'#f5cfdf')
     r(11,y+3,26,19,'#24223c')
     for(const x of [16,28])r(x,y+8,4,blink?1:5,'#99f7e1')
     r(20,y+17,8,speaking?Math.floor(2+Math.sin(13*t)):1,'#80f4cd')
     return
   }
   ball(24,52,17,hair)
   ball(24,53,16,pilot?'#dad8e0':cook?'#b43f3c':'#37354b')
   r(19,35,10,12,light)
   r(23,39,3,10,pilot?'#f38647':hair)
   if(pilot){
     ball(24,22,20,'#e3dbd4');ball(24,22,18,hair)
     r(2,19,5,12,'#6f7498');r(41,19,5,12,'#999ab6')
     for(const x of [2,42])r(x,20,4,6,'#f5a239')
   }
   ball(24,22,15,hair)
   ball(24,25,13,bronze)
   ball(24,25,12,skin)
   r(11,15,5,8,hair)
   r(31,15,6,8,hair)
   ball(17,15,5,hair)
   ball(24,13,6,hair)
   ball(31,13,5,hair)
   r(17,11,6,2,'#462636')
   r(27,10,4,2,'#462636')
   for(const x of [16,27]){
     const angle=Math.sign(mood[0])*(x===16?-1:1)
     r(x,20+angle,3,1,hair)
     r(x+2,20,3,1,hair)
     r(x+4,20-angle,2,1,hair)
     r(x+2,24,2,blink?1:4,hair)
     if(!pilot&&!cook&&!engineer){
       r(x-2,22,10,1,hair);r(x-2,29,10,1,hair)
       r(x-2,22,1,8,hair);r(x+7,22,1,8,hair)
       r(23,24,3,1,hair)
     }
   }
   r(23,27,2,2,bronze)
   const [open,spread]=speaking?delivery.sample(performance.now()):[0,1]
   const width=Math.round(spread*3)
   r(24-width,32,2*width,1+Math.round(open*3),hair)
   for(const s of [-1,1])r(24+s*width,32-Math.sign(mood[2]),1,1,hair)
   if(engineer){
     r(10,10,28,6,'#793d27');r(8,14,32,3,'#f69b4e')
     r(9,19,4,10,hair);r(35,19,4,10,hair)
     r(31,29,7,2,hair);r(29,29,3,3,light)
     r(17,30,11,2,'#5c3329')
   }
   if(cook){
     r(17,30,14,2,hair)
     r(12,8,23,9,light)
     for(const x of [16,24,32])ball(x,8,5,light)
   }
 }
 const id=data.motion?setInterval(()=>{if(!document.hidden&&!document.body.classList.contains('immersive'))draw()},95):undefined
 cleanups.add(()=>clearInterval(id))
 return (name:string,chapter=2,line=1)=>{speaker=name;mood=poses[moodAt(chapter,line)];draw()}
}
