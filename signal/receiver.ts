// The second chapter is a live instrument, also used on the flat display.
export function receiver(){
 const canvas=document.createElement('canvas')
 canvas.width=288
 canvas.height=132
 const ctx=canvas.getContext('2d')!
 const paint=(x:number,y:number,w:number,h:number,c:string)=>{
   ctx.fillStyle=c
   ctx.fillRect(Math.round(x),Math.round(y),w,h)
 }
 const mint='#76f8cb'
 const head=[
 '    ########   ',
 '  ############ ',
 '  ###..##.#####',
 ' ###.......####',
 ' ##.........###',
 ' ##.oo...oo.###',
 ' ##.oo...oo.###',
 ' ##.........###',
 ' ##....oo...###',
 ' ###.......####',
 ' ####.....#####',
 '######...######',
 '  ##.......##  ',
 ' ......... ... ',
 ]
 function render(t:number){
   paint(0,0,288,132,'#071b21')
   for(let i=0;i<288;i+=9)paint(i,0,1,132,'#113038')
   for(let i=0;i<132;i+=9)paint(0,i,288,1,'#113038')
   for(let x=0;x<288;x+=2){
     const peak=4+23*Math.sin(x*.06+t)**4
     const y=Math.abs(Math.sin(t*4+x)*peak)
     paint(x,68-y,1,y*2,'#2aae92')
   }
   paint(99,10,90,115,'#07262c')
   head.forEach((row,y)=>[...row].forEach((c,x)=>{
     if(c===' ')return
     const blink=t%4<.2&&y===5
     paint(106+x*5,23+y*5+Math.sin(t*2)*2,5,5,c==='#'?'#318e98':c==='.'||blink?mint:'#073534')
   }))
   ctx.fillStyle=mint
   ctx.font='bold 11px monospace'
   ctx.fillText('VELA / 02',114,112)
   ctx.fillText('RX',12,18)
   for(let i=0;i<6;i++)paint(246+i*5,19-i*2,3,i*2+2,i<4+Math.sin(t)?mint:'#25534a')
   for(let y=0;y<132;y+=3)paint(0,y,288,1,'#00141938')
 }
 render(1)
 return {canvas,render}
}
