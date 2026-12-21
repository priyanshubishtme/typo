import {tileBackground,type PixelStage} from './paint'
import {stars} from '../landscape'
export const cat=[
 ' #         #          ',
 ' ##       ##          ',
 ' #p#######p#       ## ',
 ' #ppffffffp#      #ff#',
 ' #ffddffddff#     #fd#',
 '#fffdffdfffff#    #fd#',
 '#fyyafffyyaff#####fdd#',
 '#faaffpfaafffffffdd## ',
 ' #ffwwwwfffdfffdff#   ',
 '  #ddddddffddfffdf#   ',
 '  #fwwwwfffddffddf#   ',
 '  #ffwwfffddfffdd#    ',
 '   #ff##ff##ff##f#    ',
 '   ####### #######    '
]
export const fur={'#':'#101225',d:'#353347',f:'#595469',w:'#d1b8ad',y:'#ffcf6a',p:'#f6877d',a:'#ffe896'}
const library=tileBackground(({c,r,circle,sky})=>{
 sky('#16132f','#b76582','#ffc288')
 stars(c,80,778)
 circle(190,43,26,'#f6a08e')
 for(let i=0;i<38;i++){
   const y=24+(i*97)%34
   r(i*13,y,12,60,'#433858')
   for(let j=0;j<4;j++)r(i*13+3,y+5+j*5,6,2,(i+j)%5?'#d78287':'#5e4361')
 }
 for(let i=0;i<6;i++){
   const x=i*95
   r(x,0,8,70,'#201934')
   r(x+5,0,1,64,'#704452')
 }
 r(0,24,480,3,'#301933')
 for(let j=0;j<2;j++){
   const x=j?389:0
   r(x,0,92,66,'#24182f')
   for(let k=0;k<4;k++){
     for(let i=0;i<12;i++){
       const h=9+(i+3*k)%6
       r(x+i*7+4,k*17+14-h,6,h,['#4d4068','#784160','#365363','#8a5257'][(3*i+k)%4])
       r(x+i*7+5,k*17+15-h,4,1,'#b78973')
     }
     r(x,k*17+14,92,3,'#603646')
   }
 }
 r(0,63,480,45,'#28192c')
 r(0,61,480,2,'#fbb08c')
 for(let j=0;j<80;j++)r(j*31%480,64+j*39%44,21,1,'#3c2638')
})
export const keeper:PixelStage=({c,r,label,sprite,sparks},f)=>{
 c.drawImage(library,0,0)
 const chunk=8
 const at=f.at%chunk
 const start=f.at-at
 const target=f.text.slice(start,start+chunk)
 for(let i=0;i<target.length;i++){
   const x=33+59*i,live=at===i
   r(x-26,62,52,40,'#160f20')
   r(x-24,63,48,36,i<at?'#38816b':'#503246')
   r(x-22,64,44,30,live?'#ffd683':i<at?'#20413b':'#805167')
   r(x-20,67,40,2,'#ffddbd50')
   r(x-2,92,5,6,'#efbc6e')
   if(i<at){
     sprite(x-11,75,['.aaa.......','a...a......','a...aaaaaaa','a...a...a.a','.aaa....a..'],{a:'#ffe7af'},2)
   }else label(target[i]===' '?'SPC':target[i].toUpperCase(),x,86,live?'#392139':'#ffecd9',16)
 }
 const x=33+59*at
 const bounce=f.t?Math.sin(f.t*3)*1.3:0
 sprite(x-17,32+bounce,cat,{...fur,y:f.hurt<1?'#ff4736':'#ffcf6a'},2)
 if(f.hurt<1)label('!',x+18,29,'#ff694f',15)
 if(!f.showcase){
   sparks(x,65,f.burst,'#fcda96')
   r(176,4,127,17,'#21182f')
   label(f.at+' / '+f.text.length+' FOUND',239,16,'#f8d296',11)
 }
}
