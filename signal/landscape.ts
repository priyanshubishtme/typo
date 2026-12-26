// Draw at native pixel resolution, independently of the WebGL renderer.
export function surface(w:number,h:number){
 const canvas=document.createElement('canvas')
 canvas.width=w
 canvas.height=h
 const c=canvas.getContext('2d')!
 c.imageSmoothingEnabled=false
 return c
}
export function dice(seed=101){
 return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}
function pixel(c:CanvasRenderingContext2D){
 return (x:number,y:number,w:number,h:number,color:string)=>{
   c.fillStyle=color
   c.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))
 }
}
export function stars(c:CanvasRenderingContext2D,n:number,seed:number){
 const r=dice(seed),rect=pixel(c)
 for(let j=0;j<n;j++){
   const x=r()*c.canvas.width,y=r()*c.canvas.height
   const k=r()
   const color=r()<.25?'#ffa185':r()<.55?'#fdf2ca':'#a0dfeb'
   c.globalAlpha=.35+.65*r()
   if(k>.963){
     rect(x-2,y,5,1,color)
     rect(x,y-3,1,7,color)
   }else rect(x,y,k>.82?2:1,1,color)
 }
 c.globalAlpha=1
}
function disk(c:CanvasRenderingContext2D,x:number,y:number,r:number,color:string){
 for(let j=-r;j<=r;j++){
   const w=Math.round(Math.sqrt(r*r-j*j))
   pixel(c)(x-w,y+j,2*w+1,1,color)
 }
}
export function nebula(){
 const g=surface(1250,700)
 const r=dice(42)
 const gradient=g.createRadialGradient(714,416,12,745,400,635)
 gradient.addColorStop(0,'#a44b46')
 gradient.addColorStop(.24,'#462038')
 gradient.addColorStop(.52,'#161a31')
 gradient.addColorStop(1,'#030914')
 g.fillStyle=gradient;g.fillRect(0,0,1250,700)
 for(let j=0;j<5500;j++){
   const x=1250*r(), y=565-x*.35+(r()+r()+r()-1.5)*153+Math.sin(x*.02)*11
   g.globalAlpha=r()*.06
   disk(g,x,y,Math.round(5+r()*16),j%2?'#cb5c55':'#92406d')
 }
 g.globalAlpha=1
 stars(g,2600,17)
 return g.canvas
}
function horizon(c:CanvasRenderingContext2D){
 const rect=pixel(c)
 const rand=dice(135)
 const grad=c.createLinearGradient(0,0,0,177)
 ;['#070e21','#242142','#ad3b4b','#ff8053','#ffcc70'].forEach((color,i)=>grad.addColorStop(i/4,color))
 c.fillStyle=grad;c.fillRect(0,0,320,210)
 stars(c,153,9)
 disk(c,211,61,28,'#ffe6a9')
 for(let i=0;i<160;i++){
   const x=rand()*320,y=72+rand()*62
   rect(x,y,rand()*45,rand()*3,y<91?'#d45159':'#ff9060')
 }
 for(let j=0;j<4;j++){
   let y=112
   const color=['#904058','#53294e','#251e3a','#0b1125'][j]
   for(let x=0;x<320;x++){
     const goal=93+j*29+Math.sin(x/34+j*4)*12+Math.sin(x/9)*4+20*Math.sin(x/91)
     y+=.22*(goal-y)+(rand()-.5)*6
     rect(x,y,1,210-y,color)
     if(j>1&&rand()>.77){
       const h=rand()*22
       for(let k=0;k<h;k++)rect(x-k*.19,y-h+k,k*.38+1,1,color)
     }
   }
 }
 // Distant communications mast and lanterns along the ridge.
 for(let j=0;j<42;j++)rect(256-j*.15,80+j,j*.3+1,1,'#241b35')
 rect(247,91,19,2,'#241b35')
 rect(256,78,2,2,'#ffecae')
 for(let x=0;x<320;x++)if(rand()<.22)rect(x,137+rand()*7,2,1,'#ffad52')
}
export const astronaut=[
 '    aaaaa    ',
 '   abbbbba   ',
 '  abcccccea  ',
 '  abccddcea  ',
 '  abccdccca  ',
 '  abeccccba  ',
 '   abbbeea   ',
 '  aabbbbbaa  ',
 ' abbeaeeebba ',
 ' abbaaaafbba ',
 ' ebbbeeeebbe ',
 ' ebbbbaebbbe ',
 ' eebbbbbebee ',
 '  aeeeeeeea  ',
 '  abbb ebb a ',
 '  abeb abbea ',
 '  abeb abbea ',
 '  abeb abbea ',
 '  aeeb aeeea ',
 '  aaaa aaaaa '
]
export function vista(){
 const base=surface(320,210)
 horizon(base)
 const c=surface(320,210),rect=pixel(c)
 const suit:Record<string,string>={a:'#0a1022',b:'#ffdfb4',c:'#252237',d:'#fff7cc',e:'#9187a3',f:'#fc4f39'}
 function render(t:number){
   c.drawImage(base.canvas,0,0)
   // A passing shuttle and lit windows give the flat station a sense of scale.
   const track=159
   for(let a=0;a<320;a+=25){
     rect(a,track,3,55,'#12152a')
     rect(a,track+2,18,2,'#26223b')
   }
   rect(0,track,320,2,'#bc7465')
   rect(0,track+2,320,3,'#14142a')
   for(let j=0;j<4;j++){
     const car=Math.round((t*24+250)%510)-j*34-38
     rect(car,track-12,33,12,'#34233c')
     rect(car+1,track-11,31,9,'#bb5d59')
     rect(car+1,track-12,30,1,'#ffce84')
     for(let l=0;l<5;l++)rect(car+2+l*6,track-10,4,5,l===3?'#995063':'#ffdf9e')
     if(!j)rect(car+32,track-6,3,2,'#fff5bc')
   }
   const y=67+Math.round(Math.sin(t*1.4)*3)
   astronaut.forEach((row,i)=>[...row].forEach((ch,j)=>{
     if(ch!==' ')rect(147+j*2,y+i*2,2,2,suit[ch])
   }))
   if(t%5<1){
     const x=66+t%5*42
     for(let k=0;k<12;k++)rect(x-k*2,35+(x-66)*.5-k,2,1,k<4?'#fff2bb':'#d67267')
   }
   for(let i=0;i<19;i++){
     const x=(t*6+i*137)%320
     rect(x,146+Math.sin(i*847+t*.7)*26,1,1,'#ffdfab')
   }
   if(Math.sin(t*3)>0)rect(255,77,3,3,'#ff6349')
   for(let i=0;i<210;i+=3)rect(0,i,320,1,'#01062130')
 }
 render(0)
 return {canvas:c.canvas,render}
}
export function grain(){
 const c=surface(1024,512),r=dice()
 const rect=pixel(c)
 rect(0,0,1024,512,'#80513d')
 for(let j=0;j<6200;j++){
   const x=r()*1024,y=r()*512
   rect(x,y,r()*240,1,r()<.58?'#23151112':'#ecbd7915')
 }
 for(let j=0;j<512;j+=170)rect(0,j,1024,1,'#422e27')
 return c.canvas
}
