import {dice} from './landscape'
import {data,cleanups} from './state'

// Draw architecture once. Only the courier, rain, train and beacons move.
export function rooftops(host:HTMLElement,select:(n:number)=>void){
 const canvas=document.createElement('canvas')
 canvas.width=740;canvas.height=230
 canvas.ariaHidden='true'
 host.prepend(canvas)
 const still=canvas.cloneNode() as HTMLCanvasElement
 const random=dice(70)
 let g=still.getContext('2d')!
 function rect(x:number,y:number,w:number,h:number,col:string){
   g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h)
 }
 const sky=g.createLinearGradient(0,0,0,190)
 ;['#111021','#38285b','#a44168','#ff965b'].forEach((color,i)=>sky.addColorStop(i/3,color))
 g.fillStyle=sky;g.fillRect(0,0,740,230)
 for(let i=0;i<230;i++)rect(random()*740,random()*120,1,1,'#fffadd8c')
 for(let y=-31;y<=31;y++){
   const r=Math.round(Math.sqrt(31**2-y**2))
   if(y<4||y%4!==0)rect(547-r,54+y,r*2,1,'#ffda92')
 }
 for(let j=0;j<3;j++){
   for(let x=-8;x<740;){
     const h=Math.floor(30+random()*82+j*28),w=Math.floor(12+random()*32)
     const y=198-h+j*24
     const shade=['#654165','#422d54','#211d3b'][j]
     rect(x,y,w,190,shade)
     rect(x+4,y-7,w-11,7,shade)
     rect(x+7,y-16,1,16,shade)
     rect(x+7,y-16,1,1,'#ffa394')
     rect(x,y,2,170,'#ffffff20')
     for(let a=x+4;a<x+w-2;a+=5)for(let b=y+4;b<192;b+=6){
       rect(a,b,3,3,random()<.32?['#f39d68','#ffdda9','#8dd3db'][Math.floor(random()*3)]:'#160e232e')
     }
     x+=w+2
   }
 }
 for(const base of [6,204,386,685]){
   rect(base,20,3,169,'#211a33')
   rect(base-7,31,20,3,'#191726')
   for(let j=0;j<190;j++)rect(j+base,32+Math.sin(j/60)*17,1,1,'#171326')
 }
 for(let j=0;j<740;j+=61){
   rect(j,189,2,40,'#cf6261')
   for(let k=0;k<60;k++)rect(j+k,192+k*.62,2,2,'#291a35')
 }
 rect(0,186,740,5,'#110f21')
 rect(0,186,740,1,'#ffa56a')
 rect(0,218,740,12,'#110f21')
 g=canvas.getContext('2d')!
 let goal=0,x=62,last=0,frame=0
 const screens=host.querySelectorAll('button')
 const pick=(n:number)=>{
   goal=n;select(n)
   screens.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)))
   if(!data.motion)paint(0)
 }
 screens.forEach((b,i)=>{
   b.onclick=()=>pick(i)
   b.onkeydown=e=>{
     if(e.key==='Enter'&&i===goal){
       e.preventDefault()
       host.parentElement?.querySelector<HTMLAnchorElement>('.featureCopy a')?.click()
       return
     }
     if(!['ArrowLeft','ArrowRight'].includes(e.key))return
     e.preventDefault()
     const next=(i+(e.key==='ArrowLeft'?-1:1)+screens.length)%screens.length
     screens[next].focus({preventScroll:true})
     pick(next)
   }
 })
 function paint(t:number){
   g.drawImage(still,0,0)
   const tx=(t*38)%1050-300
   for(let i=0;i<4;i++){
     const a=tx+i*69
     rect(a,141,67,15,'#512e54');rect(a,141,66,2,'#ec7980')
     for(let j=0;j<8;j++)rect(a+j*8+3,145,6,5,'#ffdf92')
     rect(a,153,66,2,'#fa805c')
   }
   rect(0,156,740,3,'#17172e')
   for(let i=0;i<84;i++)rect(i*97%740,(i*31+t*86)%186,1,4,'#dbdcff38')
   const target=(goal+.5)*740/6
   const moving=Math.abs(x-target)>1,dir=x>target?-1:1
   x=data.motion?x+(target-x)*.16:target
   const y=moving?172-7*Math.sin(Math.PI*Math.min(1,Math.abs(x-target)/116)):172
   g.save();g.translate(Math.round(x),Math.round(y));g.scale(dir,1)
   const fur='#100e20'
   rect(-10,4,18,7,fur);rect(-8,3,14,2,'#847198')
   rect(3,0,10,9,fur);rect(3,-3,2,4,fur);rect(11,-3,2,4,fur)
   for(let j=0;j<10;j++)rect(-10-j,5-j*.9+Math.sin(j*.4+t*3)*1.5,2,2,fur)
   for(const i of [6,11])rect(i,2,2,2,'#fff397')
   for(const i of [-8,-4,4,8])rect(i+(moving?Math.sin(t*15+i)*2:0),10,2,4,fur)
   rect(3,7,8,2,'#f8554f');g.restore()
 }
 const draw=(ms:number)=>{
   if(ms-last>40){last=ms;paint(ms/1000)}
   frame=requestAnimationFrame(draw)
 }
 const observer=new IntersectionObserver(([entry])=>{
   cancelAnimationFrame(frame)
   if(entry.isIntersecting&&data.motion)frame=requestAnimationFrame(draw)
 })
 observer.observe(host)
 pick(0);paint(0)
 cleanups.add(()=>{observer.disconnect();cancelAnimationFrame(frame)})
}
