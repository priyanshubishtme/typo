import {Group,Mesh,BoxGeometry,CylinderGeometry,SphereGeometry,TorusGeometry,MeshStandardMaterial,MeshBasicMaterial,
 CanvasTexture,PlaneGeometry,SRGBColorSpace,NearestFilter,PointLight,ExtrudeGeometry,Shape,Color} from 'threepipe'
import {earth} from './earth'
import {data} from './state'
import {instrumentDesk} from './interactions'
import {broadcast} from './memories'
import {grain,vista,nebula,surface} from './landscape'
import type {StationScene} from '../legacy/src/three/station'

export function cabin(scene:StationScene){
 const parent=new Group()
 parent.name='Night watch'
 const consoleGroup=scene.viewer.scene.getObjectByName('console')!
 const old=consoleGroup.parent!.children.filter(o=>o!==consoleGroup&&o!==scene.vela.group&&o.visible&&(o instanceof Group||o instanceof Mesh))
 const dark='#201a1d',cream='#d2b182',amber='#fb7736',green='#65f2aa'
 function group(p:Group,x:number,y:number,z:number){
   const g=new Group(); g.position.set(x,y,z);p.add(g);return g
 }
 function solid(p:Group,geo:BoxGeometry|SphereGeometry|CylinderGeometry|TorusGeometry|ExtrudeGeometry,
 x:number,y:number,z:number,color:string,light=false){
   const m=new Mesh(geo,new MeshStandardMaterial({color,roughness:.66,metalness:.09,
     emissive:light?color:'#000000',emissiveIntensity:light?1:0}))
   m.position.set(x,y,z)
   p.add(m)
   return m
 }
 function box(p:Group,x:number,y:number,z:number,w:number,h:number,d:number,color:string,r=0,light=false){
   if(!r)return solid(p,new BoxGeometry(w,h,d),x,y,z,color,light)
   const s=new Shape(),a=w/2-r*.24,b=h/2-r*.24
   s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r)
   s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b)
   s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b)
   const shape=new ExtrudeGeometry(s,{depth:d,bevelThickness:r*.24,bevelSize:r*.24,bevelSegments:3,curveSegments:6})
   shape.center()
   return solid(p,shape,x,y,z,color,light)
 }
 function cylinder(p:Group,x:number,y:number,z:number,r:number,h:number,color:string,side=false){
   const m=solid(p,new CylinderGeometry(r,r,h,32),x,y,z,color)
   if(side)m.rotation.x=Math.PI/2
   return m
 }
 function decal(p:Group,x:number,y:number,z:number,w:number,h:number,canvas:HTMLCanvasElement){
   const tex=new CanvasTexture(canvas)
   tex.colorSpace=SRGBColorSpace
   tex.magFilter=NearestFilter
   const m=new Mesh(new PlaneGeometry(w,h),new MeshBasicMaterial({map:tex,transparent:true,toneMapped:false,depthWrite:false}))
   m.position.set(x,y,z)
   p.add(m)
   return m
 }
 function type(p:Group,x:number,y:number,z:number,w:number,h:number,label:string,color:string){
   const c=surface(512,96)
   c.fillStyle=color;c.font='bold 76px monospace';c.textAlign='center'
   c.fillText(label,256,75,500)
   return decal(p,x,y,z,w,h,c.canvas)
 }
 function shade(p:Group,x:number,y:number,z:number,w:number,h:number){
   const c=surface(128,128)
   const grad=c.createRadialGradient(64,64,6,64,64,64)
   grad.addColorStop(0,'#080310ee');grad.addColorStop(.68,'#0d040985');grad.addColorStop(1,'#09010a00')
   c.fillStyle=grad;c.fillRect(0,0,128,128)
   decal(p,x,y,z,w,h,c.canvas).rotation.x=-Math.PI/2
 }
 const sky=decal(parent,0,2,-5,14,7,nebula())
 sky.material.transparent=false
 sky.material.depthWrite=true
 const orbit=earth(parent)
 // Brass window rails with rubber seals, rivets and side mullions.
 for(const x of [-3,-1.6,1.23,2.66]){
   box(parent,x,1.6,-1.71,.14,4,.3,dark)
   box(parent,x,1.6,-1.56,.088,4,.015,'#594036')
   for(let i=0;i<10;i++)cylinder(parent,x,.2+i*.33,-1.545,.012,.016,cream,true)
 }
 for(const y of [.52,2.82]){
   box(parent,0,y,-1.66,9,.15,.23,'#493837')
   box(parent,0,y+.084,-1.63,9,.016,.24,amber,0,true)
 }
 const shelf=box(parent,0,.552,.26,7,.13,2.07,'#ffffff')
 shelf.material.map=new CanvasTexture(grain())
 shelf.material.map.colorSpace=SRGBColorSpace
 box(parent,0,.558,1.31,7,.033,.012,'#ac6443')
 box(parent,0,.622,.49,1.65,.007,.7,'#2c2827')
 shade(parent,0,.628,.47,1.95,.98)
 shade(parent,.1,.622,-.32,2.5,1.18)
 const crt=group(parent,.07,.626,-.385)
 crt.rotation.y=-.115
 box(crt,0,.055,0,1.49,.11,.75,'#9a7651',.024)
 box(crt,0,.113,0,1.44,.012,.723,dark)
 box(crt,0,.646,0,1.47,1.065,.707,cream,.075)
 box(crt,0,.65,.368,1.392,.991,.026,'#674a35',.061)
 box(crt,0,.65,.39,1.38,.975,.039,'#c9a577',.06)
 box(crt,0,.69,.412,1.293,.843,.027,'#4a362b',.067)
 box(crt,0,.69,.429,1.265,.814,.018,'#140f12',.065)
 const art=vista()
 const tv=decal(crt,0,.69,.46,1.21,.767,art.canvas)
 tv.material.transparent=false
 tv.material.depthWrite=true
 const label=type(crt,-.47,.218,.418,.306,.043,'T Y P O  /  9','#3b2419')
 label.rotation.z=.004
 for(let i=0;i<5;i++)box(crt,-.26+i*.031,.217,.418,.028,.036,.012,[amber,'#efb73d','#72aa6f','#4baabe','#4778b4'][i])
 for(let i=0;i<13;i++)box(crt,-.037+i*.018,.218,.415,.008,.046,.01,dark)
 for(let i=0;i<2;i++)cylinder(crt,.43+.107*i,.216,.438,.039,.053,dark,true)
 const lights=Array.from({length:7},(_,i)=>box(crt,.235+.023*i,.215,.424,.013,.021,.014,dark))
 for(let i=0;i<13;i++)box(crt,.737,.83,-.276+.029*i,.005,.397,.012,'#3e2c27')
 type(crt,-.34,.051,.38,.27,.033,'KESTREL SYSTEMS','#331f13')
 box(crt,.326,.057,.38,.481,.019,.018,dark)
 box(crt,.605,.057,.381,.036,.019,.019,green,0,true)
 // Shortwave receiver with tuner and a live equalizer.
 shade(parent,-1,.622,-.09,.91,.59)
 const radio=group(parent,-1.087,.633,-.14)
 radio.rotation.y=.21
 box(radio,0,.212,0,.693,.417,.454,'#57453a',.033)
 box(radio,0,.214,.232,.639,.371,.023,dark,.024)
 const dial=surface(320,96)
 const scope=decal(radio,0,.29,.264,.572,.137,dial.canvas)
 scope.material.transparent=false
 scope.material.depthWrite=true
 for(let i=0;i<3;i++){
   cylinder(radio,.239-i*.115,.111,.27,.045,.068,'#a79376',true)
   box(radio,.24-i*.115,.132,.306,.006,.032,.005,dark).rotation.z=-.25
 }
 for(let i=0;i<8;i++)box(radio,-.176,.06+i*.015,.248,.2,.005,.01,'#806952')
 // Coffee cup, stacked books, plant.
 const mug=group(parent,.997,.628,.46)
 shade(parent,.99,.624,.46,.53,.46)
 cylinder(mug,0,.15,0,.116,.297,'#e5bd8b')
 cylinder(mug,0,.301,0,.105,.006,'#311c14')
 solid(mug,new TorusGeometry(.086,.016,8,24),.127,.158,0,'#dcb281')
 for(let i=0;i<3;i++)cylinder(mug,0,.06+i*.017,0,.117,.012,['#b13c25','#f28a32','#2c8a7d'][i])
 type(mug,0,.165,.118,.141,.044,'09','#422721')
 const books=group(parent,1.21,.63,-.24)
 for(let i=0;i<3;i++){
   const book=group(books,0,.045+.09*i,0)
   book.rotation.y=i*.09-.08
   box(book,0,0,0,.775,.087,.45,['#995238','#324b49','#863a2c'][i],.009)
   type(book,0,0,.23,.48,.048,['THE LONG WAY HOME','ORBITAL MECHANICS','FIELD NOTES'][i],'#f7ce98')
 }
 cylinder(books,.094,.426,0,.167,.315,'#bb6543')
 cylinder(books,.094,.565,0,.181,.055,'#8c462f')
 for(let j=0;j<24;j++){
   const leaf=solid(books,new SphereGeometry(1,9,7),.1+Math.cos(j*2.4)*.102,.71+.07*Math.sin(j*3),Math.sin(j*2.4)*.084,['#416e4c','#64904c','#244e39'][j%3])
   leaf.scale.set(.055,.19+j%5*.026,.032)
   leaf.rotation.z=Math.cos(j*2.4)*-.98
   leaf.rotation.x=Math.sin(j*2.4)*.84
 }
 const lamp=group(parent,-1.48,.63,-.36)
 cylinder(lamp,0,.032,0,.16,.064,dark)
 cylinder(lamp,0,.568,0,.027,1.06,'#83694c')
 solid(lamp,new CylinderGeometry(.09,.248,.268,32),.045,1.112,0,'#a74829').rotation.z=.32
 const bulb=cylinder(lamp,.087,.989,0,.213,.016,'#ffac59')
 bulb.rotation.z=.32;bulb.material.emissive.set('#ffd697')
 const warm=new PointLight('#ffaa57',2.15,3.3,1.8)
 warm.position.set(-1.17,1.53,-.17);parent.add(warm)
 const screenLight=new PointLight('#fc764f',.32,1.6,1.4)
 screenLight.position.set(0,1.23,.31);parent.add(screenLight)
 scene.viewer.scene.addObject(parent)
 instrumentDesk(scene,[
   {page:'titan',label:'Titan Hunt',body:crt},
   {page:'settings',label:'Radio tuner',body:radio},
   {page:'test',label:'Typing test',body:scene.keyboard.group},
   {page:'games',label:'Arcade break',body:mug},
   {page:'progress',label:'Flight log',body:books}
 ])
 let lastArea='',tick=-1,lastPower=-1,feed:HTMLCanvasElement|undefined
 return (show:boolean,t:number,power:number)=>{
   parent.visible=show
   for(const o of old)o.visible=!show
   if(!show)return
   orbit(t)
   if(Math.floor(t*12)===tick&&lastPower===power&&feed===broadcast&&lastArea===document.body.dataset.page)return
   lastArea=document.body.dataset.page??''
   feed=broadcast
   lastPower=power
   tick=Math.floor(t*12)
   if(feed)art.canvas.getContext('2d')!.drawImage(feed,0,0)
   else{
     art.render(t)
     const screen=art.canvas.getContext('2d')!
     screen.fillStyle='#21161cdb'
     screen.fillRect(62,168,196,26)
     screen.font='bold 13px monospace'
     screen.fillStyle='#ffda96'
     screen.fillText('> TITAN HUNT  /  '+data.titan+' OF 4',79,186)
   }
   const area=document.body.dataset.page
   const transmit=area==='test'
   const train=area==='course'
   screenLight.color.set(transmit?'#ffc081':train?'#ffde99':area==='games'?'#b575ff':'#fc764f')
   screenLight.intensity=transmit?.85:train?.52:.32
   warm.color.set(transmit?'#ffe5c2':train?'#ffd997':'#ffaa57')
   tv.material.map!.needsUpdate=true
   dial.fillStyle='#071b18';dial.fillRect(0,0,320,96)
   dial.fillStyle='#ffbe6d'
   for(let j=0;j<60;j++){
     const h=data.mute||!data.volume[2]?2:8+Math.abs(Math.sin(t*3+j*4)*Math.cos(j*.14)*52)
     dial.fillRect(10+j*5,45-h/2,3,h)
   }
   dial.font='14px monospace';dial.fillText((data.mute||!data.volume[2]?'OFF':'ON')+'                   '+['108.4','96.2','88.5'][data.radio]+' MHz',10,89)
   scope.material.map!.needsUpdate=true
   lights.forEach((led,i)=>led.material.emissive.copy(new Color(i<power?green:'#441108')))
 }
}
