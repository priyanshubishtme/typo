import {tileBackground,type PixelStage} from './paint'
const palette=['#ff8867','#91dba2','#9b8cef','#fdbd54','#f388c6','#4dc8ef']
const bug=[
 '    x     x    ',
 '    ax   xa    ',
 '   xaaaaaaax   ',
 '  xawwaaaaaax  ',
 ' xawaa.....aax ',
 ' xaaa.......ax ',
 'xaaaa...xx...ax',
 'xaaaa..xxx...ax',
 'xaaaa..xxx...ax',
 'xaaaa.......aax',
 ' xaaa......aax ',
 ' xaaaaaaaaaaax ',
 '  xxdddddddxx  ',
 '   xaax x aax  '
]
const board=tileBackground(({r,sky})=>{
 sky('#140f2a','#402652','#180e2a')
 for(let i=0;i<12;i++){
   const x=i*43
   for(let j=0;j<2;j++){
     r(x+9*j,0,2,17+i%4*4,'#633562')
     r(x+9*j,14+i%4*4,6,2,'#633562')
     r(x+9*j+5,14+i%4*4,2,12,'#633562')
     r(x+9*j+4,26+i%4*4,4,4,'#885479')
   }
 }
 for(let i=0;i<16;i++){
   const x=i*33
   r(x,88,26,30,'#0e0c18')
   r(x+2,90,22,24,'#322340')
   r(x+19,90,4,15,'#4a3556')
 }
})
export const swarm:PixelStage=({c,r,sprite,label,sparks},f)=>{
 c.drawImage(board,0,0)
 const tokens=f.text.split(' ')
 const sent=f.text.slice(0,f.at).split(' ')
 const n=sent.length-1
 const start=Math.floor(n/6)*6
 for(let j=0;j<6;j++){
   const i=start+j,x=40+80*j
   const color=palette[j],active=n===i
   const live=i>=n&&!!tokens[i]
   r(x-35,71,70,30,'#0a0819')
   r(x-33,72,66,25,live?'#48375d':'#368873')
   r(x-31,72,62,20,active?'#ffe7a0':live?'#705185':'#183f3d')
   if(!live){
     if(tokens[i])label('OK',x,86,'#aef7bc')
     if(i===n-1)sparks(x,46,f.burst,'#c7f98f')
     continue
   }
   const y=(active?32:39)+4*Math.sin(f.t*4+j)
   r(x-14,68,28,2,'#120e29')
   if(active){
     for(let k=0;k<3;k++)r(x-6+5*k,y-7,3,3,f.hurt<1?'#ff6771':'#ffd681')
   }
   sprite(x-15,y,bug,{a:active&&f.hurt<1?'#ff3049':color,x:'#1a1230',w:'#fff5ca',d:'#6b396a','.':'#fffaf1'},2)
   if(f.showcase||!active)label(tokens[i],x,86,active?'#191532':'#fff6e6',13,57)
   if(active){
     const done=sent.at(-1)!.length
     r(x-29,90,58*done/tokens[i].length,2,'#45b78a')
     if(done===tokens[i].length)label('SPACE',x,65,'#fffdd4',10)
   }
 }
 if(!f.showcase){
   r(0,0,480,17,'#100c21de')
   label('WAVE '+(1+Math.floor(n/6)),40,12,'#c9b4fa',10)
   label(n+' CLEAR',424,12,'#ffebbf',10)
   for(let i=0;i<20;i++)r(139+i*10,5,8,6,i<20*f.energy?'#a9e98d':'#a34562')
 }
}
