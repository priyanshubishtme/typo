import {tileBackground,type PixelStage} from './paint'
import {dice,stars} from '../landscape'
const forest=tileBackground(({r,sky,circle,c})=>{
 sky('#142040','#625580','#c8837e','#e99a72')
 stars(c,150,882)
 const random=dice(9)
 circle(289,23,17,'#f7ddaa24')
 circle(289,23,11,'#ffe3ab')
 for(let j=0;j<2;j++){
   for(let x=0;x<480;x++){
     const h=32+Math.sin(x*.044+j*4)*12+Math.cos(x*.022)*9+j*14+random()*2
     r(x,h,1,70,j?'#443f64':'#695882')
     r(x,h,1,3,'#e3b49130')
   }
 }
 r(0,54,480,15,'#776081')
 for(let i=0;i<300;i++){
   const x=random()*480
   r(x,54+random()*15,random()*12,1,Math.abs(x-286)<20?'#ffe3a399':'#eee1c42d')
 }
 r(0,68,480,42,'#1b2c38')
 for(let j=0;j<3;j++){
   for(let i=0;i<40;i++){
     const x=random()*480
     if(x>165-j*35&&x<316+j*35)continue
     const h=Math.floor(14+random()*(j*34+14)),y=68+j*12-h
     const color=['#314255','#242f44','#101e29'][j]
     r(x-1,y,3,h,color)
     for(let k=0;k<h*.87;k++){
       const w=(h/6)*(.3+.7*k/h)*((k%(h/5))/(h/5)) +k*.1
       r(x-w,y+k,w*2,1,color)
     }
   }
 }
 for(let i=0;i<500;i++)r(random()*480,71+random()*39,random()*6,1,random()<.5?'#213d42':'#102434')
 // Sloped ridge, seams and guy ropes.
 for(let i=0;i<39;i++){
   r(151-i*.67,44+i,45+1.53*i,1,i<4?'#ffd489':'#c66649')
   r(151-i*.67,44+i,1.4*i,1,'#ffb057')
   r(151-i*.42,44+i,.78*i,1,'#522637')
   r(168+i*.7,44+i,2,1,'#f38850')
   r(194+i*1.35,44+i,1.5,1,'#b8a380')
 }
 r(123,82,103,3,'#442d34')
 r(126,81,50,1,'#ffcb72')
 for(let i=0;i<14;i++)r(277+i*4,81+Math.sin(.9*i)*2,5,3,i%2?'#73454b':'#433848')
})
export const camp:PixelStage=({r,c,label,sparks,sprite},f)=>{
 c.drawImage(forest,0,0)
 const bob=Math.round(Math.sin(f.t*3))
 sprite(216,58+bob,[
    '    www    ',
    '   rrrrr   ',
    '  rrrrrrr  ',
    '  oooooooo ',
    '  bbpppbp  ',
    '  bbpppppp ',
    '  bbppppp  ',
    '   rrrrr   ',
    '  gggrrgg  ',
    '  ggggggp  ',
    '  ggggg    '
 ],{r:'#e14a39',w:'#ffebcd',b:'#29223c',p:'#ffc987',g:'#407397',o:'#ff9547'},2)
 r(220,79,16,4,'#30273c')
 r(232,81,5,5,'#30273c')
 r(231,85,9,2,'#724248')
 for(let i=0;i<16;i++)r(233+i,76-i*.48+bob,2,1,'#dfbb88')
 r(248,66+bob,5,5,'#ffe2c8')
 const x=260,y=84,heat=f.energy
 for(let i=0;i<4;i++){
   const radius=(16+i*15)*(.5+heat*.5)+Math.sin(f.t*5)*2
   c.fillStyle='#ffa72d1f'
   c.beginPath()
   c.ellipse(x,y,radius,radius/3,0,0,Math.PI*2)
   c.fill()
 }
 for(let i=0;i<10;i++){
   const phase=(i*.39+f.t*.49)%1
   r(x+Math.sin(phase*8+i)*8,78-phase*34,1,2,phase>heat?'#fcebc85c':'#ffb15b')
 }
 for(let j=0;j<4;j++){
   const h=(5+heat*(23-4*j))*(.89+.1*Math.sin(j+f.t*14))
   for(let i=0;i<h;i++){
     const w=2+(h-i)*.34
     r(x+Math.sin(f.t*9+i*.16)*i*.18-w,y-i,w*2,1,['#bf4238','#e67037','#ffb84e','#fff4a1'][j])
   }
 }
 for(let j=0;j<5;j++)r(x-10+j*4,y+1,5,3,j%2?'#482838':'#996451')
 if(!f.showcase){
   sparks(x,70,f.burst,'#ffb15b')
   r(12,8,117,21,'#0c1b25e0')
   r(16,22,109,3,'#493446')
   r(16,22,109*heat,3,heat<.3?'#ff6047':'#ffc765')
   label('FIRE '+Math.round(heat*100)+'%',72,19,'#ffe5bb',10)
   r(0,105,480*f.progress,3,'#ffbe65')
 }
}
