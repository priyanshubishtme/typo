import {stars,dice} from '../landscape'
import {tileBackground,type PixelStage} from './paint'
const ship=[
 '          aa               ',
 '         aca               ',
 '       accca               ',
 'aa    abbbbbbbbb           ',
 'ccaaabbbddddbbbbaa         ',
 'ccccbbbdeeeedbbbbba        ',
 'aaaabbbddddddbbbbbbb       ',
 'cacccccbbbbbcbbbbccc       ',
 'ccccccccffffcccccca        ',
 'aa    acccccccaaa          ',
 '       accca               ',
 '         aca               ',
 '          aa               '
]
const dock=tileBackground(({r,sky,c,circle})=>{
 sky('#0b1021','#171632','#543450')
 stars(c,253,123)
 const random=dice(12)
 circle(395,85,69,'#9f647f24')
 circle(395,85,67,'#ff956b')
 circle(398,87,65,'#d66753')
 for(let y=-61;y<20;y++){
   const w=Math.sqrt(62*62-y*y)
   const shade=Math.sin(y*.41)+random()*.28
   r(395-w,84+y,2*w,1,shade<0?'#b7595d':shade<.67?'#e17256':'#e57d58')
   if(random()>.76)r(395-w*.55,84+y,w*.87,1,'#ffb379')
 }
 circle(416,98,68,'#230f36ab')
 // Docking arms with small hazard lights.
 for(const y of [5,76]){
   r(430,y,9,28,'#bbc4d6')
   r(437,y,44,27,'#454367')
   for(let i=0;i<5;i++){
     r(445+8*i,y+1,6,24,'#7882a0')
     r(446+8*i,y+4,4,17,'#262548')
   }
   r(429,y,11,3,'#f9eeaf')
   r(429,y+25,11,3,'#282340')
 }
 r(457,22,23,66,'#171933')
 r(453,36,9,39,'#aaacb3')
 r(448,42,4,24,'#5f6589')
})
export const lock:PixelStage=({r,c,label,sprite,sparks},f)=>{
 c.drawImage(dock,0,0)
 const progress=f.showcase?.34:f.progress
 const y=42+(1-progress)*Math.sin(f.t*3)*7
 const x=23+progress*381
 for(let j=0;j<3;j++){
   const a=150+115*j,b=55
   const live=x+27<a
   for(let k=0;k<36;k++){
     if(k%9===0)continue
     const t=k*.174533+f.t*.36
     r(a+Math.cos(t)*10,b+Math.sin(t)*35,2,3,live?'#fee898':'#4fddaf')
   }
 }
 for(let i=0;i<3;i++){
   const thrust=4+(1-Math.min(1,f.burst))*13+4*Math.sin(f.t*24+i)
   r(x-thrust,y+7+i*4,thrust,3,i===1?'#fff2af':'#ff7b47')
 }
 sprite(x,y,ship,{a:'#222039',b:'#eee2bc',c:'#777894',d:'#555674',e:'#87e4e2',f:'#e46b4e'},2)
 sparks(x+12,y+11,f.hurt,'#ff5341')
 if(!f.showcase){
   r(8,5,93,15,'#151328')
   label('HULL',29,16,'#dbdae8',10)
   for(let j=0;j<3;j++)r(50+15*j,9,11,7,j<3-f.misses?'#9aecb6':'#ef4663')
   const gates=[150,265,380].filter(g=>x+27>=g).length
   label(progress>=1?'DOCKED':'GATES '+gates+'/3',362,16,'#fff4be',10)
   r(15,99,450,3,'#31233e')
   r(15,99,450*progress,3,'#ffbe72')
   label(Math.floor(progress*100)+'%',240,95,'#fff8df',10)
 }
}
