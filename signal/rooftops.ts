import {dice} from './landscape'
import {data,cleanups} from './state'

// Draw architecture once. Only the courier, rain, train and beacons move.
export function rooftops(host:HTMLElement,select:(n:number)=>void){
 const canvas=document.createElement('canvas')
 canvas.width=740;canvas.height=306
 canvas.ariaHidden='true'
 host.prepend(canvas)
 const still=canvas.cloneNode() as HTMLCanvasElement
 const random=dice(70)
 let g=still.getContext('2d')!
 function rect(x:number,y:number,w:number,h:number,col:string){
   g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
 }
 function light(x:number,y:number,r:number,col:string){
   const halo=g.createRadialGradient(x,y,0,x,y,r)
   halo.addColorStop(0,col);halo.addColorStop(1,'transparent')
   g.save();g.globalCompositeOperation='lighter';g.fillStyle=halo;g.fillRect(x-r,y-r,r*2,r*2);g.restore()
 }
 function wire(x:number,y:number,w:number,sag:number,col:string){
   for(let i=0;i<w;i++)rect(x+i,y+Math.sin(i*Math.PI/w)*sag,1,1,col)
 }
 const sky=g.createLinearGradient(0,0,0,196)
 ;['#081021','#133948','#725472','#ff867d'].forEach((color,i)=>sky.addColorStop(i/3,color))
 g.fillStyle=sky;g.fillRect(0,0,740,306)
 const pink='#ff7794',gold='#ffdc91',ice='#79f8e9',steel='#0e192b'
 for(let i=0;i<270;i++)rect(random()*740,random()*109,1,1,'#ffedcc8c')
 light(535,55,100,'#ffab7880')
 for(let y=-34;y<=34;y++){
   const r=Math.round(Math.sqrt(34**2-y**2))
   rect(535-r,55+y,r*2,1,y<9?'#fff1c6':'#ffd698')
 }
 for(let i=0;i<68;i++)rect(random()*740,42+random()*54,random()*65,random()*3,'#ffa68b28')
 for(let j=0;j<4;j++){
   for(let x=-8;x<740;){
     const w=13+Math.floor(random()*29)+j*6
     const y=28+j*27+Math.floor(random()*64)+Math.max(0,65-Math.abs(x-530))*.8
     const shade=['#315267','#283a55','#19283e','#111728'][j]
     rect(x,y,w,241,shade);rect(x+4,y-5,w*.65,6,shade)
     rect(x,y,Math.floor(w/4),212,'#050d243b')
     rect(x,y,w,1,'#ffcbaa43')
     if(random()<.42){
       rect(x+7,y-19,1,19,shade);rect(x+7,y-19,1,2,pink);light(x+8,y-19,7,'#ff315868')
     }
     const tint=[gold,ice,'#ff9a6a','#dfbbff'][Math.floor(random()*4)]
     for(let a=x+3;a<x+w-3;a+=4+j)for(let b=y+4;b<224;b+=4+j){
       rect(a,b,2+j*.5,2+j*.55,random()<.34?tint:'#06102438')
       if(random()<.12)rect(a,b,2,10,'#ffd39721')
     }
     if(j>=2&&random()<.6){
       const color=random()<.5?pink:ice
       rect(x+3,y-12,3,52,color);light(x+4,y+18,24,color+'90')
     }
     x+=w+2
   }
 }
 for(const [x,y,title,color] of [[89,78,'NIGHT OWL',pink],[421,106,'09  EAST',ice],[611,78,'ORBIT',gold],[20,134,'RADIO',ice]] as const){
   const width=title.length*6+10
   rect(x,y,width,17,steel);rect(x,y,width,1,color);rect(x,y+16,width,1,color)
   g.fillStyle=color;g.font='bold 10px monospace';g.fillText(title,x+5,y+12)
   light(x+width/2,y+8,42,color+'66')
 }
 // Rooftop hoarding with three work lights and rim-lit scaffolding.
 rect(172,24,191,80,'#101927');rect(175,27,185,74,'#62868c');rect(177,29,181,70,'#ffeacc')
 for(const x of [185,255,344]){
   rect(x,103,4,50,steel);rect(x,16,3,10,steel);rect(x-5,16,14,4,steel)
   rect(x-3,20,10,2,'#fff6d3');light(x+1,25,25,'#ffe5acaa')
 }
 g.save();g.translate(267,70);g.transform(1,0,-.16,1,0,0)
 g.fillStyle='#141a30';g.font='1000 52px Arial Black, sans-serif';g.textAlign='center';g.fillText('TYPO',0,5)
 g.font='bold 9px monospace';g.fillText('D O T    /    NIGHT LINE',0,20);g.restore()
 for(let y=30;y<99;y+=3)rect(177,y,181,1,'#321b3318')
 light(266,67,124,'#ffe5ad42')
 for(const x of [14,382,709]){
   rect(x,0,4,224,steel);rect(x-11,10,26,3,steel)
   const span=x===14?154:336
   wire(x,10,span,26,'#101424');wire(x,13,span,17,'#141924')
 }
 rect(0,182,740,124,'#0a1627')
 for(let i=0;i<4300;i++){
   const x=random()*740,y=184+random()*39
   rect(x,y,1+random()*11,1,[pink,ice,gold][Math.floor(x/45)%3]+(random()<.7?'26':'50'))
 }
 for(let x=0;x<740;x+=73){
   rect(x,180,9,45,'#0c1421')
   for(let j=0;j<40;j++)rect(x+j,182+j,3,2,'#111725')
 }
 rect(0,182,740,6,'#0c1726');rect(0,181,740,1,'#ffb587')
 rect(0,215,740,3,'#172539');rect(0,217,740,1,'#54acae')
 for(let x=9;x<740;x+=26)rect(x,216,2,30,steel)
 rect(0,241,740,65,'#201c2c')
 for(let i=0;i<320;i++)rect(random()*740,241+random()*64,random()*34,2,'#cd526619')
 rect(0,240,740,3,'#ffac7d');rect(0,244,740,2,'#833c4e')
 for(let x=0;x<740;x+=123)rect(x,245,2,61,'#121623')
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
   const tx=(t*53+210)%1360-588
   for(let i=0;i<5;i++){
     const a=Math.round(tx+i*117)
     rect(a,148,116,31,'#102331');rect(a+3,145,109,3,'#162436')
     rect(a+4,149,109,27,'#b45245');rect(a+4,149,109,18,'#ffbd77')
     rect(a+4,150,109,2,'#fff1bb');rect(a+4,168,109,1,'#ffe0a3')
     for(let j=0;j<10;j++){
       const wx=a+7+j*10
       rect(wx,153,9,12,'#5c4140');rect(wx+1,154,7,10,'#ffe6a3')
       if((j+i)%3){rect(wx+3,158,3,4,'#744745');rect(wx+2,161,5,4,'#462c36')}
       if(j===2||j===8){rect(wx-1,151,1,24,'#67363b');rect(wx,165,8,9,'#e89163')}
     }
     for(const d of [12,90])rect(a+d,177,14,4,'#151527')
     if(i===4){rect(a+106,154,9,11,'#263044');rect(a+112,169,4,3,gold);light(a+115,170,23,'#ffdc9edd')}
     for(let j=0;j<12;j++)rect(a+j*9,189+j%4*3,6,2,'#ffab673d')
   }
   for(let i=0;i<258;i++)rect((i*97-t*11%740+740)%740,(i*71+t*112)%240,1,2+i%5,'#a9edff43')
   const target=(goal+.5)*740/6
   const diff=target-x, moving=data.motion&&Math.abs(diff)>1
   x=moving?x+Math.sign(diff)*Math.min(12,Math.abs(diff)*.35):target
   const y=239-(moving?Math.abs(Math.sin(t*13))*6:0)
   light(x,214,55,'#ffac5460')
   rect(x-32,238,64,2,'#1b1224')
   // Backlit ears, a flicking tail, independent paws and a streaming scarf.
   g.save();g.translate(Math.round(x),Math.round(y));g.scale(moving&&diff<0?-1:1,1)
   const ink='#090d1a',rim='#70dfd9'
   for(let i=0;i<26;i++){
     const yy=-13-(i*.72)+Math.sin(t*3+i*.22)*4
     rect(-17-i,yy-1,3,2,rim);rect(-17-i,yy,4,5,ink)
   }
   for(let j=0;j<4;j++){
     const a=(j-1.5)*10+(moving?Math.sin(t*16+j*2)*6:0)
     rect(a,-11,5,11,ink);rect(a,-2,8,3,ink)
   }
   rect(-20,-22,37,13,ink);rect(-17,-26,31,16,ink);rect(-15,-26,21,1,rim)
   rect(-18,-24,7,2,rim);rect(4,-37,22,18,ink);rect(6,-39,18,4,ink)
   for(let i=0;i<9;i++){rect(4,-45+i,i+1,1,ink);rect(25-i,-45+i,i+1,1,ink)}
   rect(4,-45,1,11,rim);rect(4,-45,3,2,rim);rect(24,-45,2,10,gold)
   for(const i of [10,20])rect(i,-32,3,t%4>3.83?1:5,'#fff089')
   rect(7,-21,16,4,'#ff5b52');rect(16,-26,2,1,'#eda590')
   for(let j=0;j<20;j++)rect(7-j,-21-Math.sin(j*.25+t*5)*2-j*.23,2,3,'#ff5448')
   g.restore()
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
