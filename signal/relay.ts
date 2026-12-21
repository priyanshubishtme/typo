import {surface,stars,dice} from './landscape'
import {cleanups,data} from './state'

// A rotating wire globe with a moving orbital marker, at CRT resolution.
export function relay(host:HTMLElement){
 const c=surface(240,160)
 host.append(c.canvas)
 const sky=surface(240,160)
 sky.fillStyle='#071610'
 sky.fillRect(0,0,240,160)
 stars(sky,100,831)
 const random=dice()
 const stations=Array.from({length:100},()=>[random()*Math.PI*2,Math.asin(random()*2-1)])
 function frame(){
   const t=data.motion?performance.now()*.00022:0
   c.drawImage(sky.canvas,0,0)
   c.strokeStyle='#468966'
   c.fillStyle='#0c241a'
   c.beginPath()
   c.arc(120,80,52,0,Math.PI*2)
   c.fill()
   c.stroke()
   c.save()
   c.translate(120,80)
   c.rotate(.3)
   for(let i=-4;i<=4;i++){
     const y=52*Math.sin(i*.32),x=Math.sqrt(52*52-y*y)
     c.fillStyle='#305841'
     c.fillRect(-x,Math.floor(y),x*2,1)
   }
   for(let i=0;i<10;i++){
     const offset=Math.sin(i*Math.PI/10+t)
     c.beginPath()
     for(let j=-51;j<=51;j++)c.lineTo(Math.round(offset*Math.sqrt(52*52-j*j)),j)
     c.stroke()
   }
   for(const [lon,lat] of stations){
     if(Math.cos(lon+t)<0)continue
     c.fillStyle='#bedd8f'
     c.fillRect(Math.floor(51*Math.cos(lat)*Math.sin(lon+t)),Math.floor(51*Math.sin(lat)),2,2)
   }
   c.rotate(-.8)
   c.strokeStyle='#a3f7a4'
   c.setLineDash([2,3])
   c.beginPath()
   c.ellipse(0,0,103,26,0,0,Math.PI*2)
   c.stroke()
   c.setLineDash([])
   c.translate(103*Math.cos(t*2),26*Math.sin(t*2))
   c.fillStyle='#ffd597'
   c.fillRect(-10,-1,20,2)
   c.fillRect(-3,-4,6,8)
   c.fillStyle='#ff8b46'
   for(const x of [-11,6])c.fillRect(x,-3,6,6)
   c.restore()
   c.fillStyle='#b0e9a8'
   for(const x of [6,230])for(const y of [8,150]){
     c.fillRect(x-2,y,5,1)
     c.fillRect(x,y-2,1,5)
   }
 }
 frame()
 if(data.motion){
   const timer=setInterval(frame,80)
   cleanups.add(()=>clearInterval(timer))
 }
}
