import {dice,stars} from '../landscape'
import {tileBackground,type PixelStage} from './paint'

const city=tileBackground(({c,sky,r,circle})=>{
 sky('#141746','#513585','#bd527c','#ffa66c')
 stars(c,134,221)
 circle(372,45,33,'#ffa39f30')
 circle(372,45,29,'#ffd890')
 for(let j=0;j<5;j++)r(340,46+j*5,64,1+j*.4,'#b8577a')
 const roll=dice(492)
 for(let layer=0;layer<3;layer++){
   const wall=['#6d4275','#392d63','#1c2145'][layer]
   for(let x=0;x<480;){
     const w=8+Math.floor(roll()*18)
     const y=40+layer*18+Math.floor(roll()*26)+Math.cos(x/26)*6
     r(x,y,w,105,wall)
     r(x,y,w,1,'#ffb29899')
     if(roll()<.45){
       r(x+2,y-5,w*.55,5,wall);r(x+3,y-10,1,8,wall);r(x+3,y-11,1,1,'#ffc297')
     }
     for(let a=x+2;a<x+w-3;a+=4)for(let b=y+3;b<100;b+=5){
       if(roll()<.42)r(a,b,2,2,layer===0?'#fa8e8399':roll()<.6?'#ffc484':'#75cbdf')
     }
     x+=w+1
   }
 }
})
const ship=[
 '                  www        ',
 '                wwccww       ',
 '   p           wcaadddw      ',
 '   pp         wccadddddww    ',
 '   ppp       wwwwppppppppw   ',
 ' dppppwwwwwwwwwwwwwwwwwwwww  ',
 ' dwwwwwwwwwppppppppppppppppw ',
 ' dppppppbbbbbbbbbbwwwwwwwwww ',
 '   bbbbbbbbbbbbbbbbbbbbbb    ',
 '        wwwwwwww             ',
 '     ppppppp                 '
]
export const courier:PixelStage=({c,r,sprite,label,sparks},f)=>{
 c.drawImage(city,0,0)
 const {total,chain,required}=f.delivery??{total:3,chain:3,required:12}
 const x=88+32*Math.min(1,chain/5),flight=Math.min(1,f.burst)
 const y=48+Math.sin(f.t*2.2)*4-7*Math.sin(flight*Math.PI)
 const ink='#101534',mint='#86fff1',amber='#ffd287'
 const speed=chain>=3?42:26
 for(let i=0;i<6;i++)r(482-(f.t*speed+83*i)%518,28+(i*41)%47,12+(i%2)*10,1,'#fff9e270')
 for(let i=0;i<8;i++){
   const pos=(480+i*68-(f.t*27)%544)%544-50
   r(pos,93,59,15,ink);r(pos,92,59,2,'#496783')
   for(let j=0;j<6;j++)r(pos+4+j*9,99,5,3,j%2?'#74496c':'#386185')
 }
 // A drone tracks the current word. Its drop lands on the roof below.
 const clean=chain>0
 const status=clean?mint:'#ff87ac'
 r(x-3,87,60,4,ink);r(x,87,54,2,status)
 if(flight<1){
   const py=y+15+(69-y)*flight*flight
   r(x+17,py,11,9,ink);r(x+18,py,9,7,clean?amber:'#f47276')
   r(x+21,py,3,7,clean?'#fff0b9':'#972c58')
   if(flight>.74)sparks(x+22,86,(flight-.74)*3.84,status)
 }
 for(let i=0;i<4;i++){
   const width=(chain>=3?34:15)+3*Math.sin(f.t*24+i)-Math.abs(i-2)*5
   r(x-width,y+9+i*2,width+3,2,i===2?'#fff8e5':chain>=3?mint:amber)
 }
 sprite(x,y,ship,{w:'#fff4d3',c:mint,a:'#6389b3',d:ink,b:'#73517d',p:f.hurt<1?'#ff3647':'#f46462'},2)
 sparks(x+40,y+9,f.hurt,'#ff866a')
 const dock=f.showcase?6:(f.step??0)%6
 for(let j=0;j<6;j++){
   const a=252+j*35
   r(a,83,26,25,ink);r(a+2,85,22,2,j<dock?mint:'#72487d')
   if(j===dock){
     r(a+5,74,17,9,ink);r(a+7,76,13,7,amber)
     r(a+12,76,3,7,'#fff5cb')
   }
 }
 if(!f.showcase){
   r(7,5,111,19,ink);label('CARGO '+total+'/'+required,62,17,amber,10)
   r(7,22,111*Math.min(1,total/required),2,mint)
   r(369,5,103,19,ink);label(chain>=3?'BOOST x'+chain:'CHAIN '+chain,420,18,chain>=3?mint:amber,10)
 }
}
