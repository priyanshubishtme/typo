import {astronaut} from './landscape'
import {dice,surface,stars,vista} from './landscape'
import {cat,fur} from './arcade/keeper'
import {cleanups,data} from './state'

// The same animated canvas can drive an in-world CRT or the accessible flat view.
export let broadcast:HTMLCanvasElement|undefined
const suit=[
 '       hhhhh       ',
 '     hhdddddhh     ',
 '    hhddhhhhhhh    ',
 '   hdhhhhhhhhhhh   ',
 '   hhhsffshhhshh   ',
 '   hhsfffffffsph   ',
 '   hhsffhffhffph   ',
 '    ssffhffhffs    ',
 '     sfffffffss    ',
 '      ssffffss     ',
 '     hhwsffwhh     ',
 '    hddwwhwwddh    ',
 '   hdddwwtwwdddh   ',
 '   hdhdwwtwwdhdh   ',
 '   hdhdwwtwwdhdh   ',
 '   hdhdwwtwwdhdh   ',
 '   hdhdwwtwwdhdh   ',
 '   hdhdwwtwwdhdh   ',
 '   hwhddhwhddhwh   ',
 '   sssdddhdhdfss   ',
 '   sfshhhhhhhsfs   ',
 '    hhdhdhhddhh    ',
 '     hdddhdddh     ',
 '     hdddhdddh     ',
 '     hdddhdddh     ',
 '     hdddhdddh     ',
 '     hdddhdddh     ',
 '     hdddhdddh     ',
 '     hdddhdddh     ',
 '     hdddhdddh     ',
 '     hdddhdddh     ',
 '    hhhhhhhhhhh    ',
 '    hhhh  hhhhh    '
]
const clothes={h:'#171428',d:'#313047',s:'#b55940',p:'#ed946c',f:'#ffb477',w:'#f9eacb',t:'#7c3940'}
const ink='#161527',rose='#d86851',paper='#ffe3ae'
export const points=[[9,63],[23,41],[34,67],[47,38],[58,57],[71,32],[89,24]]
function makeScene(){
 const c=surface(320,210)
 function r(x:number,y:number,w:number,h:number,col:string){
   c.fillStyle=col
   c.fillRect(Math.floor(x),Math.floor(y),Math.round(w),Math.round(h))
 }
 function text(s:string,x:number,y:number,color=paper,size=11){
   c.font='bold '+size+'px monospace'
   c.fillStyle=color;c.fillText(s,x,y)
 }
 function sky(...colors:string[]){
   const grad=c.createLinearGradient(0,0,0,210)
   colors.forEach((k,i)=>grad.addColorStop(i/(colors.length-1),k))
   c.fillStyle=grad;c.fillRect(0,0,320,210)
 }
 function disk(x:number,y:number,rad:number,col:string){
   for(let i=-rad;i<=rad;i++){
     const w=Math.round(Math.sqrt(rad*rad-i*i))
     r(x-w,y+i,w*2+1,1,col)
   }
 }
 function draw(x:number,y:number,rows:string[],pal:Record<string,string>,s:number){
   rows.forEach((row,j)=>[...row].forEach((ch,i)=>{if(pal[ch])r(x+i*s,y+j*s,s,s,pal[ch])}))
 }
 function kabir(x:number,y:number,t:number){
   draw(x,y,suit,clothes,3)
   if(t%3.4<.19)r(x+24,y+18,12,3,'#ffb477')
   r(x+5,y+63,8,6,ink);r(x-7,y+67,28,21,ink);r(x-5,y+69,22,17,'#4a2c37')
   r(x+4,y+74,4,3,'#d18652')
 }
 function city(){
   sky('#11172e','#67405e','#f9906d')
   stars(c,72,116)
   const random=dice(31)
   for(let j=0;j<2;j++)for(let x=-6;x<330;x+=28){
     const y=Math.floor(random()*44)+j*28
     r(x,y,27,99,j?'#40314a':'#26243f')
     r(x,y-2,27,3,'#201b33')
     for(let a=0;a<3;a++)for(let b=0;b<7;b++){
       r(x+4+a*7,y+5+b*9,4,5,random()>.39?'#ffba77':'#211f39')
     }
   }
 }
 function street(t:number){
   city()
   r(0,96,320,32,'#fcd5a4')
   for(let x=0;x<320;x+=26)r(x,96,3,32,'#85545b')
   r(0,89,320,6,'#e4675b')
   r(0,99,320,3,'#ff9e72')
   r(0,127,320,83,'#5d4857')
   r(0,130,320,15,'#372e42')
   const bus=360-(t*34+83)%575
   r(bus,87,135,48,'#f3cd9c')
   r(bus,85,135,3,ink)
   r(bus,117,135,11,rose)
   for(let i=0;i<6;i++){
     r(bus+4+i*22,91,17,22,'#442f4b')
     r(bus+5+i*22,92,14,16,'#956571')
     r(bus+8+i*22,92,3,15,'#daa28f')
   }
   for(const x of [bus+21,bus+114]){
     disk(x,132,8,ink);disk(x,132,4,'#7d7179')
   }
   r(0,169,320,33,'#856c6a')
   r(0,191,320,12,'#493846')
   for(let i=0;i<8;i++)r(21+i*44,174,1,17,'#544355')
   for(let i=0;i<70;i++)r(i*37%320,174+(i*19%27),3,1,i%3?'#614a54':'#b98e6f')
   for(const x of [57,254]){
     r(x,50,9,133,ink);r(x+1,56,2,121,'#504554')
   }
   r(32,43,254,11,ink);r(32,42,254,4,'#ab8281')
   for(let i=0;i<13;i++)r(35+i*10,54+i,250-i*20,1,'#373147')
   r(234,66,48,23,ink);r(236,68,44,19,'#e9aa55')
   text('09 E',241,82,ink,14)
   for(const x of [90,221])r(x,141,6,36,ink)
   r(84,133,150,12,'#673c41');r(81,153,157,11,ink)
   r(80,152,157,6,'#c36e4a');r(80,152,157,2,'#f0aa6a')
   draw(182,124,cat,fur,2)
   kabir(110,84,t)
   for(let i=0;i<80;i++){
     const x=(i*921+t*18)%320,y=(i*i*21+t*94)%210
     r(x,y,1,5,'#c8c6ff5a')
   }
 }
 function diner(t:number,end=false){
   city()
   r(0,0,320,16,'#533040')
   r(0,14,320,3,'#ffe0a2')
   for(let x=6;x<320;x+=97){
     r(x,16,8,74,'#4a303e')
     for(let j=0;j<5;j++)r(x+8,20+j*4,89,2,'#e7b780')
   }
   r(0,87,320,44,'#ad5d48')
   for(let j=0;j<7;j++)for(let i=0;i<17;i++)
     r(i*20,123+j*14,20,14,(i+j)%2?'#78606a':'#e9b98f')
   for(const x of [42,160,268]){
     r(x,0,2,25,ink)
     disk(x,33,21,'#ff9e6444');disk(x,25,11,rose)
     r(x-13,26,28,4,paper)
     for(let i=0;i<33;i++)r(x-14-i*.37,30+i,28+i*.74,1,'#ffe49316')
   }
   r(109,44,99,27,'#702d49')
   text('NIGHT OWL',116,63,'#ffbc8a',16)
   for(let i=0;i<3;i++)disk(237+i*8,87,7,'#fff3c9')
   r(232,86,27,10,'#ffe8c8');r(232,95,25,18,'#c77852')
   r(236,100,3,4,ink);r(249,100,3,4,ink)
   r(238,106,13,4,'#543342');r(226,113,36,24,'#f0ce98')
   r(189,127,131,67,'#892f3a');r(185,122,135,11,'#f9ba86')
   for(const y of [148,157,166])r(189,y,131,2,'#662436')
   for(const x of [21,129]){
     r(x,93,24,69,'#972d40')
     r(x,101,24,6,'#e67859')
     r(x-5,151,38,16,'#ad3542')
   }
   kabir(15,78,t)
   if(end){
     draw(113,78,astronaut,{a:'#101323',b:'#fff2ce',c:'#693e44',d:'#ffba7d',e:'#878395',f:'#e6864c'},5)
     r(168,105,2,2,'#ffcf9d')
   }
   r(93,127,6,49,ink);r(66,124,61,6,'#ffe3ae');r(68,130,59,3,'#b75744')
   for(const x of [71,104]){
     r(x,114,13,10,'#ffe8bd')
     r(x+11,116,6,5,paper);r(x+11,117,4,3,'#924f40')
     for(let j=0;j<7;j++)r(x+5+Math.sin(t*4+j*.7)*2,110-j*2,2,2,'#fcebd379')
   }
   draw(116,161,cat,fur,2)
 }
 function office(t:number){
   city()
   for(let i=0;i<6;i++)r(i*65,0,6,89,'#503c42')
   r(0,73,320,9,'#9c6957')
   r(0,82,320,43,'#493951')
   r(0,121,320,89,'#705049')
   for(let i=0;i<10;i++)r(i*36,121,2,90,'#58393b')
   for(const x of [38,225]){
     r(x,86,72,51,'#e4c086');r(x+6,92,60,37,ink)
     for(let j=0;j<7;j++)r(x+10,96+j*4,8+((j*19+Math.floor(t*7))%42),2,'#98dc83')
     r(x-5,137,84,8,'#d29f6d')
     r(x-14,145,107,19,'#965644')
     for(const a of [x-8,x+78])r(a,164,9,27,ink)
     r(x,154,74,3,'#d37d58')
   }
   kabir(128,87,t)
   draw(68,165,cat,fur,2)
   r(117,0,82,29,ink)
   text('18'+(t%2>1?' ':':')+'00',129,21,'#ffb77b',19)
 }
 return {c,r,disk,draw,text,sky,office,street,diner}
}


function worldMap(scene:ReturnType<typeof makeScene>){
 const {r,disk,c}=scene
 const rng=dice(357)
 const y0=(x:number)=>105+Math.sin(x*.05)*11+Math.sin(x*.18)*4-Math.max(0,x-180)*.26
 for(let x=0;x<320;x++){
   const span=Math.sin(x*.00982)*65+Math.sin(x*.15)*4+rng()*4
   const y=y0(x)
   r(x,0,1,210,'#17394a')
   for(let j=0;j<8;j++)r(x,rng()*210,3,1,'#2b5861')
   for(const [extra,col] of [[16,'#276371'],[10,'#67a698'],[7,'#e5c181'],[0,'#829752']] as const)
     r(x,y-span-extra,1,2*(span+extra),col)
 }
 for(let j=0;j<850;j++){
   const x=rng()*300+10,y=y0(x)+(rng()-.5)*Math.sin(x*.00982)*115
   if(j%6){
     r(x,y,2,1,'#aac668')
     continue
   }
   r(x,y,1,4,'#503d2c')
   r(x-2,y,5,2,'#26533a')
   r(x-1,y-2,3,2,'#32693a')
   r(x,y-3,1,1,'#5f8a41')
 }
 for(let i=1;i<points.length;i++){
   const [a,b]=points[i-1],[x,y]=points[i]
   for(let j=0;j<=40;j++){
     const u=j/40
     const px=3.2*(a+u*(x-a)),py=2.1*(b+u*(y-b))+6*Math.sin(u*6)
     disk(px,py,2,'#514635')
   }
   for(let j=0;j<=40;j++){
     const u=j/40
     r(3.2*(a+u*(x-a)),2.1*(b+u*(y-b))+6*Math.sin(u*6),2,2,paper)
   }
 }
 for(let k=0;k<6;k++){
   const x=52+k*15,y=80+k%3*9
   r(x,y,11,8,'#e3ba84');r(x+3,y+4,3,4,'#503b42')
   for(let i=0;i<6;i++)r(x+5-i,y+i-6,2*i+1,1,'#a04b3b')
 }
 r(285,30,6,20,paper)
 for(const y of [35,42])r(285,y,6,3,rose)
 r(283,26,10,6,ink)
 r(285,27,5,4,'#ffd685')
 r(274,50,28,6,'#364833')
 c.fillStyle='#fce4b6'
}
export function memory(el:HTMLElement,index:number,chart=false){
 const scene=makeScene()
 const {c,r,text,sky,disk,draw,street,office,diner}=scene
 el.prepend(c.canvas)
 c.canvas.ariaHidden='true'
 const art=index===5?vista():null
 if(chart||index===4)worldMap(scene)
 const still=surface(320,210)
 still.drawImage(c.canvas,0,0)
 function render(t:number){
   if(chart||index===4){
     c.drawImage(still.canvas,0,0)
     if(!chart)for(let i=0;i<7;i++){
       const [x,y]=points[i]
       disk(x*3.2,y*2.1,i===4?7:4,i===4?'#fa6426':paper)
     }
     r(282,27,8,3,t%2<.65?paper:'#9c7449')
   }else if(index>=8){
     const n=index-8,drift=Math.sin(t*1.5)
     if(n===0||n===6){
       sky('#100e30',n?'#ff9068':'#684373','#081c37')
       stars(c,64,54)
       disk(240,58,26,n?'#ffe8aa':'#eee2fa')
       r(0,112,320,98,'#163852')
       for(let j=0;j<92;j++){
         const x=(j*53+Math.sin(t+j)*5)%320
         r(x,114+j,5+j%10,1,Math.abs(x-240)<12+j*.25?'#ffa882':'#306487')
       }
       for(let j=0;j<4;j++)r(10+j*38,105,7,69,'#1a142b')
       r(0,101,154,10,'#312133');r(0,101,154,2,'#f9af72')
       for(let i=0;i<10;i++)r(131,108+i*7,16,2,'#b28473')
       for(const x of [131,145])r(x,100,2,76,'#b28473')
       if(!n){
         r(90,110,2,50,'#cca38b')
         disk(91,162,6,'#eb9f55');r(82,165,18,3,'#ffd588')
         for(let j=0;j<3;j++)r(77-j*5,174+j*5,28+j*10,1,'#7be6ce')
       }else for(const x of [178,205,267]){
         const y=158+3*Math.sin(t+x)
         for(let j=0;j<6;j++)r(x+j,y+j,22-2*j,1,paper)
         disk(x+10,y-5,3,'#ffca66');r(x+10,y-11,1,6,'#fff7cc')
       }
     }else if(n===1||n===2){
       sky('#161628','#514055')
       for(let j=0;j<3;j++){
         const x=j*96+25
         r(x,28,80,150,ink);r(x+3,31,74,143,['#366683','#ac653a','#686073'][j])
         text(n===1?'B'+(11+j):[8,12,16][j]+' L',x+15,64,paper,16)
         for(let k=0;k<4;k++)r(x+14,83+k*6,52,3,ink)
         disk(x+37,137,10,ink);disk(x+37,137,5,j===1&&drift>0?'#ffd478':'#9c9fad')
       }
       text(n===1?'HARBOUR OFFICE':'PUMP CONTROL',25,199)
     }else{
       sky('#12516c','#0a1733','#080e20')
       for(let j=0;j<46;j++)disk((j*41+drift*3)%320,210-(j*23+t*11)%210,1,'#4b94a0')
       for(let j=0;j<320;j++)r(j,181+8*Math.sin(j*.07),1,40,ink)
       r(151,108,130,39,'#9f5246');r(178,77,78,34,'#d5ac79')
       for(let j=0;j<3;j++){disk(192+j*24,93,9,ink);disk(192+j*24,93,6,'#ffd590')}
       const x=52+Math.sin(t*.6)*28,y=87+drift*6
       for(let j=0;j<85;j++)r(x+j,y-j*.28,1,2+j*.56,'#ffeb9c33')
       r(x-25,y-10,29,21,'#eda54c');disk(x,y,6,paper)
       if(n===4)for(let i=0;i<3;i++){r(154+i*50,48,1,65,paper);disk(154+i*50,42+drift,11,'#f78567')}
       if(n===5)for(let i=0;i<3;i++)r(42,135+i*6,16+(t*28+i*12)%70,2,'#76e7db')
     }
   }else if(index===0)office(t)
   else if(index===1){
     sky('#05160f','#14382b')
     for(let j=0;j<20;j++){
       r(j*18,0,1,210,'#235036');r(0,j*18,320,1,'#235036')
     }
     for(let x=0;x<320;x++){
       const u=(x+120*t)%155
       const y=98+Math.sin(x*.33+t)*31*Math.exp(-.007*(u-40)**2)+Math.sin(x*1.8+t)*3
       r(x,y,2,4,'#affA8f')
     }
     text('RX 09    108.4 MHz',22,42,'#ffca66',17)
     text('01   . . .   02   . . .   03',24,156,'#f2edbb',15)
     r(133,164,19,3,'#ff9467')
     draw(253,166,cat,fur,2)
   }else if(index===2)street(t)
   else if(index===3||index===7)diner(t,index===7)
   else if(art){
     art.render(t)
     c.drawImage(art.canvas,0,0)
   }else{
     sky('#1e1a35','#de6563','#ffd484')
     stars(c,96,222)
     disk(103,129,40,'#ffe298')
     r(0,142,320,70,'#524267')
     const rng=dice(102)
     for(let i=0;i<310;i++){
       const x=rng()*320
       r(x,142+rng()*66,rng()*14,1,Math.abs(x-103)<24?'#ed9874':'#95617c')
     }
     for(let i=0;i<155;i++)r(320-i,118+i*.47+Math.cos(i*.25)*2,1,100,'#262137')
     for(let j=0;j<70;j++)r(247-j*.09,57+j,21+j*.18,1,Math.floor(j/12)%2?'#cb5046':'#ebaa78')
     r(238,44,40,19,ink)
     r(243,48,29,11,paper)
     for(let x=0;x<243;x++)r(x,53-(243-x)*(.12+.04*Math.sin(t)),1,(243-x)*.23+2,'#ffe98639')
     for(let i=0;i<12;i++)r(257-i*1.7,33+i,i*3.4+2,1,ink)
   }
   if(data.scanlines&&!chart&&index!==5)for(let i=0;i<210;i+=3)r(0,i,320,1,'#09041a25')
 }
 render(0)
 if(!chart)broadcast=c.canvas
 const id=data.motion?setInterval(()=>{if(!document.hidden&&!el.classList.contains('mode3'))render(performance.now()/1000)},84):undefined
 cleanups.add(()=>{
   clearInterval(id)
   if(broadcast===c.canvas)broadcast=undefined
 })
}
