import {display} from './display'
import {totalCases} from './cases'
import {Group,Mesh,BoxGeometry,CylinderGeometry,SphereGeometry,TorusGeometry,MeshStandardMaterial,MeshBasicMaterial,
 TubeGeometry,CatmullRomCurve3,Vector3,CanvasTexture,PlaneGeometry,SRGBColorSpace,NearestFilter,PointLight,ExtrudeGeometry,Shape} from 'threepipe'
import {targets,flight,gates,patrol} from './flight-plan'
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
 const dark='#201a1d',cream='#d2b182',amber='#fb7736'
 function group(p:Group,x:number,y:number,z:number){
   const g=new Group(); g.position.set(x,y,z);p.add(g);return g
 }
 function solid(p:Group,geo:BoxGeometry|SphereGeometry|CylinderGeometry|TorusGeometry|ExtrudeGeometry,
 x:number,y:number,z:number,color:string,light=false){
   const m=new Mesh(geo,new MeshStandardMaterial({color,roughness:.66,metalness:.09,
     emissive:light?color:'#000000',emissiveIntensity:1}))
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
 function wire(points:number[][],r:number,color:string){
   const path=new CatmullRomCurve3(points.map(([x,y,z])=>new Vector3(x,y,z)))
   const mesh=new Mesh(new TubeGeometry(path,48,r,7,false),new MeshStandardMaterial({color,roughness:.52,metalness:.17}))
   parent.add(mesh)
 }
 const sky=decal(parent,0,2,-5,14,7,nebula())
 sky.material.transparent=false
 sky.material.depthWrite=true
 // Keep the window view and the spacewalk in one world.
 const globe=group(parent,0,-8,0)
 globe.scale.setScalar(6)
 const orbit=earth(globe)
 sky.scale.setScalar(11);sky.position.z=-56
 const cosmos=new Mesh(new SphereGeometry(95,64,36),sky.material)
 cosmos.geometry.scale(-1,1,1)
 parent.add(cosmos)
 const hull=group(parent,0,0,0)
 box(hull,0,-.34,0,7,1.6,4,'#39354a')
 box(hull,0,3.46,0,7,1.2,4,'#726473')
 box(hull,0,1.6,1.63,7,2.45,.12,'#201a30')
 for(const side of [-1,1]){
   box(hull,side*3.24,1.5,0,.45,2.6,4,'#605869')
   box(hull,side*6,1,0,5.5,.16,.2,'#ce9659')
   box(hull,side*6.4,1,.1,4.8,3,.14,'#1a2350')
   for(let j=0;j<9;j++)box(hull,side*(4+j*.6),1,0,.035,3.1,.1,'#99a7db',0,true)
   for(let j=0;j<5;j++)box(hull,side*6.4,-.5+j*.75,0,4.9,.025,.1,'#858bbb',0,true)
   for(let j=0;j<3;j++)box(hull,side*(1+j*.8),3.18,-2.02,.48,.055,.05,'#ffc36f',0,true)
 }
 const planets=group(parent,0,0,0)
 // Bake each surface once. Only the exterior view draws the survey planets.
 for(const [i,world] of targets.entries()){
   if(!i)continue
   const [x,y,z]=world.at,r=world.r
   const g=surface(256,128)
   const tones=[[],['#d97b51','#a84c33','#edb688'],['#f9cc89','#af7452','#ffebb2'],['#3777da','#2c49aa','#6bb1ff'],
     ['#817579','#aea0a2','#ddd1c1'],['#c37b30','#fbbe5d','#fff5b3'],
     ['#a66b52','#f6d7b3','#ffeacb'],['#4bc0bc','#80e4d7','#9befe9']][i]
   for(let j=0;j<128;j++){
     g.fillStyle=tones[Math.round(1+Math.sin(j*.26)+.3*Math.sin(j*.7))]
     g.fillRect(0,j,256,1)
   }
   if(i===6){
     g.fillStyle='#974e41';g.beginPath();g.ellipse(150,78,18,7,.06,0,Math.PI*2);g.fill()
   }
   if(i===1||i===4){
     for(let j=0;j<85;j++){
       g.fillStyle=j%2?'#71312255':'#ffd3a244';g.beginPath()
       g.ellipse(128+125*Math.sin(j*19),64+60*Math.sin(j*4),4+j%17,3+j%9,.34,0,Math.PI*2);g.fill()
     }
   }
   const tex=new CanvasTexture(g.canvas);tex.colorSpace=SRGBColorSpace
   const planet=solid(planets,new SphereGeometry(r,40,24),x,y,z,'#ffffff')
   planet.material.map=tex;planet.material.emissiveMap=tex
   planet.material.emissive.set('#777777')
   planet.rotation.z=i===7?1.7:.32
   if(i===7){
     const band=solid(planets,new TorusGeometry(r*1.49,.018,5,72),x,y,z,'#98e8e5',true)
     band.rotation.set(.14,1.06,-.5)
   }
   if(i===2)for(let j=0;j<5;j++){
     const ring=solid(planets,new TorusGeometry(r*1.25+j*.24,.095,6,80),x,y,z,j===3?'#875949':'#e2b684',true)
     ring.rotation.set(1.2,-.4,.18)
   }
 }
 // The trainer and rescue gates appear only during the pilot challenge.
 const plane=group(parent,0,0,0)
 const fuselage=solid(plane,new SphereGeometry(1,16,10),0,0,0,'#ecdeca',true)
 fuselage.scale.set(.082,.066,.34)
 const canopy=solid(plane,new SphereGeometry(1,12,8),0,.042,-.07,'#244062',true)
 canopy.scale.set(.061,.056,.14)
 const jets=[-1,1].map(s=>{
   box(plane,s*.24,0,.036,.44,.024,.135,'#cf704e',0,true).rotation.y=-s*.44
   box(plane,s*.37,.01,.096,.13,.025,.14,'#ffe1aa',0,true).rotation.y=-s*.44
   box(plane,s*.09,.064,.226,.027,.15,.135,'#e76945',0,true).rotation.z=-s*.36
   box(plane,s*.127,0,.095,.089,.082,.3,'#303453',0,true)
   return box(plane,s*.127,0,.255,.062,.054,.05,'#72faff',0,true)
 })
 const hoops=gates.map(([x,y,z])=>solid(parent,new TorusGeometry(1.36,.055,6,48),x,y,z,'#ffcc76',true))
 // Interior shell and labelled inspection panels. Only draw them during a cabin walk.
 const interior=group(parent,0,0,0)
 box(interior,0,-.08,1.55,6.8,.15,7,'#383346')
 box(interior,0,3.35,1.55,6.8,.16,7,'#454050')
 box(interior,0,1.6,5,6.8,3.4,.18,'#484258')
 for(let j=0;j<8;j++)box(interior,0,.004,j*.86-1.5,6.5,.006,.028,'#211e33')
 for(const side of [-1,1]){
   box(interior,side*3.24,1.6,1.55,.18,3.4,7,'#454357')
   box(interior,side*2.3,3.23,1.55,.09,.03,6.8,'#ffe0ac',0,true)
   box(interior,side*1.04,.005,2.8,.036,.01,3.8,'#eb9557',0,true)
   for(let i=0;i<4;i++){
     box(interior,side*3.1,1.6,i*1.65-1.75,.12,3.3,.075,'#282333')
     box(interior,side*2.15,.47+i*.73,4.82,1.4,.65,.18,'#2a2c40',.045)
     box(interior,side*2.15,.49+i*.73,4.71,1.28,.58,.08,'#54546c')
     box(interior,side*2.15,.49+i*.73,4.65,.34,.06,.04,'#e4b78d')
   }
 }
 const indicators=patrol.map(({label,code,at,turn},i)=>{
   const unit=group(interior,...at)
   unit.rotation.y=turn
   box(unit,0,-.25,0,1.73,i===2?2.65:1.7,.16,'#201f33',.08)
   box(unit,0,.03,.1,1.56,.87,.08,'#121426',.04)
   type(unit,0,.26,.16,1.2,.16,'0'+(i+1)+'   '+label.toUpperCase(),'#ffd697')
   type(unit,0,-.05,.16,1.3,.19,code,'#adf6de')
   for(let j=0;j<5;j++)box(unit,0,-.62-j*.083,.1,1.2,.035,.07,'#555168')
   return box(unit,0,.55,.11,1.15,.036,.04,'#ff9a51',0,true)
 })
 const windowPane=group(parent,0,0,0)
 const glass=box(windowPane,0,1.65,-1.8,6,2.3,.01,'#ffffff')
 glass.material.transparent=true;glass.material.opacity=0;glass.material.depthWrite=false
 // A service satellite passes the port window. Its beacon follows the receiver clock.
 const surveyor=group(parent,0,0,-3.04)
 box(surveyor,0,0,0,.152,.13,.13,'#f8c97d')
 box(surveyor,0,0,0,.71,.016,.02,'#e3b66a')
 const panels=surface(128,60)
 panels.fillStyle='#2a304d'
 panels.fillRect(0,0,128,60)
 for(let y=0;y<3;y++)for(let x=0;x<6;x++){
   panels.fillStyle=x%2?'#666a9d':'#565681'
   panels.fillRect(1+x*21,1+y*20,19,18)
 }
 for(const s of [-1,1])decal(surveyor,s*.24,0,.012,.26,.121,panels.canvas)
 cylinder(surveyor,0,.104,0,.008,.109,cream)
 const beacon=solid(surveyor,new SphereGeometry(.017,8,6),0,.166,0,amber,true)
 // The three lamps on the satellite mirror the relay puzzles.
 const relays=[-1,0,1].map(x=>solid(surveyor,new SphereGeometry(.022,8,6),x*.052,0,.07,'#141528',true))
 const halo=surface(96,96)
 const haze=halo.createRadialGradient(48,48,0,48,48,48)
 haze.addColorStop(0,'#ffbe766b');haze.addColorStop(.38,'#ff9c3b25');haze.addColorStop(1,'#ff904300')
 halo.fillStyle=haze;halo.fillRect(0,0,96,96)
 const sunbeam=decal(parent,-1.38,1.57,-.08,1.31,1.31,halo.canvas)
 sunbeam.material.depthWrite=false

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
 // Double welt around a graphite desk pad.
 box(parent,0,.622,.57,1.69,.008,.79,'#875638')
 box(parent,0,.627,.57,1.67,.003,.77,'#242529')
 shade(parent,0,.628,.47,1.95,.98)
 shade(parent,.1,.622,-.32,2.5,1.18)
 wire([[-.69,.65,.41],[-.8,.645,.39],[-.86,.647,.311],[-.795,.646,.201],[-.63,.65,.17],[-.56,.65,.06],[-.42,.65,-.115],[-.21,.65,-.18],[.02,.65,-.26]],.009,'#231c21')
 wire([[.59,.634,.294],[.739,.638,.311],[.841,.648,.247],[.932,.649,.142],[1.6,.646,.055],[1.69,.68,-.446],[1.2,.695,-.61]],.012,'#3e2920')
 const crt=group(parent,.07,.626,-.385)
 crt.rotation.y=-.115
 const monitor=display(crt,1.21/.767,[['Pause or resume','Ⅱ'],['Speaker','♪']],true,{
   group:p=>group(p,0,0,0),
   block:(p,x,y,z,w,h,d,r,color,metal)=>{
     const m=box(p,x,y,z,w,h,d,color,r)
     m.material.metalness=metal
     m.material.roughness=.4
     return m
   },
   image:(p,x,y,z,w,h,c)=>{
     const face=decal(p,x,y,z,w,h,c)
     face.material.transparent=false
     face.material.alphaTest=.2
     face.material.depthWrite=true
     return face
   }
 })
 monitor.root.position.set(0,.69,.46)
 monitor.root.scale.setScalar(.767)
 const art=vista()
 const tv=decal(crt,0,.69,.46,1.21,.767,art.canvas)
 tv.material.transparent=false
 tv.material.depthWrite=true
 // Shortwave receiver with tuner and a live equalizer.
 shade(parent,-1,.622,-.09,.91,.59)
 const radio=group(parent,-1.087,.633,-.14)
 radio.rotation.y=.21
 box(radio,0,.212,0,.693,.417,.454,'#684536',.033)
 box(radio,0,.214,.222,.659,.39,.027,'#bb9066',.026)
 // Brass tuning scale and an inset top speaker.
 for(let i=0;i<7;i++)box(radio,-.09,.421,-.126+i*.04,.36,.003,.014,'#302423')
 for(let i=0;i<15;i++)box(radio,-.266+i*.038,.2,.247,.004,i%3?.009:.019,.004,'#d4b890')
 box(radio,0,.214,.232,.639,.371,.023,dark,.024)
 const dial=surface(320,96)
 const scope=decal(radio,0,.29,.264,.572,.137,dial.canvas)
 scope.material.transparent=false
 scope.material.depthWrite=true
 for(let i=0;i<3;i++){
   cylinder(radio,.239-i*.115,.111,.254,.052,.018,'#c18e56',true)
   const knob=cylinder(radio,.239-i*.115,.111,.27,.045,.068,'#a79376',true)
   knob.name=['Tune station','Volume up','Volume down'][i]
   const needle=box(radio,.24-i*.115,.132,.306,.006,.032,.005,dark)
   needle.rotation.z=-.25
   needle.name=knob.name
 }
 for(let i=0;i<8;i++)box(radio,-.176,.06+i*.015,.248,.2,.005,.01,'#806952')
 // Coffee cup, stacked books, plant.
 const mug=group(parent,.997,.628,.46)
 shade(parent,.99,.624,.46,.53,.46)
 cylinder(parent,.997,.622,.46,.168,.009,'#402d28')
 cylinder(parent,.997,.628,.46,.157,.004,'#aa7c4b')
 cylinder(mug,0,.15,0,.116,.297,'#f1e0c5')
 solid(mug,new TorusGeometry(.111,.006,8,36),0,.299,0,'#f9e7d3').rotation.x=Math.PI/2
 solid(mug,new TorusGeometry(.095,.003,6,36),0,.304,0,'#a6653f').rotation.x=Math.PI/2
 cylinder(mug,0,.301,0,.105,.006,'#311c14')
 solid(mug,new TorusGeometry(.086,.016,8,24),.127,.158,0,'#dcb281')
 for(let i=0;i<3;i++)cylinder(mug,0,.06+i*.017,0,.117,.012,['#b13c25','#f28a32','#2c8a7d'][i])
 const crest=surface(192,192)
 crest.fillStyle='#bd532a'
 crest.beginPath();crest.arc(96,91,49,0,2*Math.PI);crest.fill()
 crest.strokeStyle='#243e44';crest.lineWidth=11
 crest.beginPath();crest.ellipse(96,96,84,16,-.41,0,2*Math.PI);crest.stroke()
 decal(mug,0,.19,.118,.123,.123,crest.canvas).rotation.y=-.25
 const vapour=surface(96,128)
 const steam=decal(mug,.01,.463,0,.24,.34,vapour.canvas)
 steam.material.opacity=.53
 function brew(t:number){
   vapour.clearRect(0,0,96,128)
   for(let i=0;i<3;i++){
     for(let j=0;j<19;j++){
       const u=(j/19+t*.41+i*.27)%1
       vapour.globalAlpha=Math.sin(u*Math.PI)*.13
       const size=12+45*u
       const x=22+23*i+u*16*Math.sin(8*u+t*2+3*i)
       vapour.drawImage(halo.canvas,x-size/2,(1-u)*130-size/2,size,size)
     }
   }
   steam.material.map!.needsUpdate=true
 }
 const books=group(parent,1.28,.62,-.49)
 const cloth=['#344644','#9e5136','#393844']
 const paper=surface(512,64)
 paper.fillStyle='#f3d9af';paper.fillRect(0,0,512,64)
 for(let j=1;j<64;j+=3){
   paper.fillStyle=j%2?'#65382055':'#865f3a25'
   paper.fillRect(0,j,512,1)
 }
 const pages=new CanvasTexture(paper.canvas)
 pages.colorSpace=SRGBColorSpace
 for(let i=0;i<3;i++){
   const book=group(books,0,.045+.09*i,0)
   book.rotation.y=[.08,-.11,.17][i]
   book.scale.x=1-i*.07
   book.position.x=[0,.018,-.023][i]
   const leaves=box(book,0,0,-.008,.748,.067,.4,'#fff7e9')
   leaves.material.map=pages
   box(book,0,0,.202,.775,.089,.047,cloth[i],.013)
   for(const edge of [-1,1])box(book,0,edge*.039,0,.775,.011,.45,cloth[i],.004)
   // Silk bookmarks extend out from the fore edge.
   if(i!==1)box(book,-.405,.003,.064-i*.086,.076,.005,.047,i?'#d56b53':'#ecb966')
   for(const s of [-1,1]){
     box(book,s*.313,0,.226,.009,.074,.003,'#cca66c')
     box(book,s*.325,0,.226,.003,.074,.003,'#deb986')
     box(book,s*.28,0,.227,.022,.022,.003,'#ddb67a').rotation.z=Math.PI/4
   }
   type(book,0,0,.23,.48,.048,['THE LONG WAY HOME','ORBITAL MECHANICS','FIELD NOTES'][i],'#f7ce98')
 }
 solid(books,new CylinderGeometry(.164,.123,.306,32),.094,.423,0,'#ded0b4')
 cylinder(books,.094,.56,0,.169,.031,'#31514f')
 cylinder(books,.094,.579,0,.152,.009,'#47312c')
 cylinder(books,.094,.328,0,.133,.009,'#bf8d53')
 for(let j=0;j<24;j++){
   const leaf=solid(books,new SphereGeometry(1,9,7),.1+Math.cos(j*2.4)*.102,.71+.07*Math.sin(j*3),Math.sin(j*2.4)*.084,['#417766','#8aaa6b','#294f49'][j%3])
   leaf.scale.set(.055,.19+j%5*.026,.032)
   leaf.rotation.z=Math.cos(j*2.4)*-.98
   leaf.rotation.x=Math.sin(j*2.4)*.84
 }
 // Brass joints and a shaded cone of light on the wood.
 shade(parent,1.27,.624,-.1,1.08,.77)
 shade(parent,-1.44,.624,-.24,.61,.51)
 const castLight=decal(parent,-1.17,.625,.435,1.6,1.34,halo.canvas)
 castLight.rotation.x=-Math.PI/2
 const lamp=group(parent,-1.48,.63,-.36)
 cylinder(lamp,0,.032,0,.16,.064,dark)
 cylinder(lamp,0,.065,0,.159,.012,'#ae7144')
 cylinder(lamp,0,.126,0,.048,.118,'#cd905a')
 cylinder(lamp,0,.568,0,.022,1.06,'#ba8b58')
 cylinder(lamp,0,.183,0,.03,.02,'#372932')
 solid(lamp,new SphereGeometry(.061,16,10),0,1.21,0,'#b98c53')
 cylinder(lamp,-.098,.083,.04,.021,.028,'#352524')
 solid(lamp,new CylinderGeometry(.09,.248,.268,32),.045,1.112,0,'#a74829').rotation.z=.32
 const bulb=cylinder(lamp,.087,.989,0,.213,.016,'#ffac59')
 bulb.rotation.z=.32;bulb.material.emissiveIntensity=1;bulb.material.emissive.set('#ffd697')
 solid(lamp,new TorusGeometry(.239,.009,8,32),.087,.986,.003,'#faaf57',true).rotation.set(Math.PI/2,.32,0)
 const warm=new PointLight('#ffaa57',2.15,3.3,1.8)
 warm.position.set(-1.17,1.53,-.17);parent.add(warm)
 const screenLight=new PointLight('#fc764f',.32,1.6,1.4)
 screenLight.position.set(0,1.23,.31);parent.add(screenLight)
 scene.viewer.scene.addObject(parent)
 let frozen=false
 instrumentDesk(scene,[
   {get page(){return data.experimental?'eva':'map'},get label(){return data.experimental?'Fly through the window':'Stories'},body:windowPane},
   {get page(){return data.experimental?'sky':'music'},get label(){return data.experimental?'Night Sky · relay beacons':'Media'},body:surveyor},
   {get page(){return data.experimental?'titan':'test'},get label(){return data.experimental?'Titan Hunt':'Typing test'},body:crt},
   {page:'settings',label:'Radio tuner',body:radio},
   {page:'test',label:'Typing test',body:scene.keyboard.group},
   {page:'games',label:'Drag to lift the cup',body:mug},
   {page:'progress',label:'Drag to lift the books',body:books}
 ],monitor.press,()=>{frozen=!frozen;tick=-1})
 // Match the physical glass to the live HTML layer, including during camera motion.
 const point=new Vector3(),offset=new Vector3()
 let aligned=false
 function attachScreen(desk:boolean){
   const panel=desk?document.querySelector<HTMLElement>('.console,.lessonScreen'):null
   if(!panel){
     if(aligned){
       monitor.foot.visible=true
       monitor.foot.scale.setScalar(1)
       monitor.foot.position.y=0
       crt.position.set(.07,.626,-.385);crt.rotation.set(0,-.115,0);crt.scale.setScalar(1)
       radio.position.set(-1.087,.633,-.14);books.position.set(1.28,.63,-.48)
       tv.visible=true;aligned=false;radio.scale.setScalar(1)
     }
     return
   }
   if(!aligned){

     radio.position.set(-.95,.633,.39);radio.scale.setScalar(.64);books.position.set(1.27,.63,-.43)
     tv.visible=false;aligned=true
   }
   const box=panel.getBoundingClientRect(),cam=scene.viewer.scene.mainCamera
   const depth=1.32
   const unit=2*depth/cam.projectionMatrix.elements[5]/innerHeight
   crt.scale.set(box.width*unit/1.21,box.height*unit/.767,.48)
   // Anchor the neck under the glass and fit its base above the keyboard.
   const clearance=(innerHeight*.61-box.bottom)/Math.max(1,box.height)
   const stretch=Math.min(1.65,Math.max(.15,(clearance-.056)/.334))
   monitor.foot.visible=clearance>.07
   monitor.foot.scale.set(Math.min(1,crt.scale.y/crt.scale.x),stretch,1)
   monitor.foot.position.y=.556*(stretch-1)
   crt.quaternion.copy(cam.quaternion)
   point.set((box.left+box.width/2-innerWidth/2)*unit,(innerHeight/2-box.top-box.height/2)*unit,-depth)
   offset.set(0,.69,.46).multiply(crt.scale)
   crt.position.copy(point.sub(offset).applyQuaternion(cam.quaternion).add(cam.position))
 }
 let lastTune=-1
 let lastArea='',tick=-1,lastPower=-1,feed:HTMLCanvasElement|undefined
 return (show:boolean,t:number,power:number)=>{
   parent.visible=show
   for(const o of old)o.visible=!show
   if(!show)return
   const deskView=scene.getView()==='operator'
   const outside=document.body.dataset.page==='eva'
   plane.visible=outside&&flight.active
   hoops.forEach((h,i)=>h.visible=plane.visible&&i===flight.gate)
   if(plane.visible){
     const cam=scene.viewer.scene.mainCamera
     plane.position.set(0,-.39,-1.55).applyQuaternion(cam.quaternion).add(cam.position)
     plane.quaternion.copy(cam.quaternion)
     plane.rotateZ(flight.bank)
     jets.forEach(j=>j.scale.z=flight.thrust?3:1)
   }
   planets.visible=hull.visible=cosmos.visible=outside
   interior.visible=document.body.dataset.page==='walk'
   if(interior.visible)indicators.forEach((light,i)=>light.material.emissive.set(i<(data.extra.patrol||0)?'#62f3b4':'#ff8040'))
   sky.visible=!outside
   windowPane.visible=document.body.dataset.page==='home'
   attachScreen(deskView)
   surveyor.visible=!deskView
   if(!deskView){
     orbit(t)
     if(outside)surveyor.position.set(-4,2,-10)
     else surveyor.position.set((t*.16+2.52)%8-4,2.12+.24*Math.sin(t*.15),-3.04)
     surveyor.scale.setScalar(outside?2:1)
     beacon.material.color.set(data.extra.relayVisit?'#76fbe1':'#ffbb48')
     surveyor.rotation.set(-.25,.18*Math.cos(t*.24),.35*Math.cos(t*.32))
     beacon.material.emissiveIntensity=Math.sin(t*4.1)>.6?3:.12
     sunbeam.material.opacity=.83+.04*Math.cos(t*3)
   }
   steam.visible=scene.getView()!=='story'&&scene.getGraphics()!=='low'
   if(Math.floor(t*12)===tick&&lastTune===data.radio+data.volume[2]*10+Number(data.mute)*2000&&lastPower===power&&feed===broadcast&&lastArea===document.body.dataset.page)return
   relays.forEach((light,i)=>{
     light.material.color.set(i<data.extra.beacons?'#7affed':i<data.extra.nightLine?'#ffbf65':'#403549')
   })
   lastTune=data.radio+data.volume[2]*10+Number(data.mute)*2000
   lastArea=document.body.dataset.page??''
   feed=broadcast
   lastPower=power
   tick=Math.floor(t*12)
   if(steam.visible)brew(t)
   if(lastArea!=='home')frozen=false
   if(feed)art.canvas.getContext('2d')!.drawImage(feed,0,0)
   else if(!deskView){
     if(!frozen)art.render(t)
     const screen=art.canvas.getContext('2d')!
     screen.fillStyle=frozen?'#21161c':'#21161cdb'
     screen.fillRect(62,168,196,26)
     screen.font='bold 13px monospace'
     screen.fillStyle='#ffda96'
     for(let i=0;i<3;i++){
       screen.fillStyle=i<data.extra.beacons?'#7affed':i<data.extra.nightLine?'#ffbf65':'#464055'
       screen.fillRect(255+i*16,12,11,5)
     }
     screen.fillStyle='#ffda96'
     screen.fillText(frozen?'Ⅱ PAUSED  /  RESUME':!data.experimental?'> START TYPING TEST':'> TITAN HUNT  /  '+data.titan+' OF '+totalCases,79,186)
   }
   const area=document.body.dataset.page
   const transmit=area==='test'
   const train=area==='course'
   screenLight.color.set(transmit?'#ffc081':train?'#ffde99':area==='games'?'#b575ff':'#fc764f')
   screenLight.intensity=transmit?.85:train?.52:.32
   warm.color.set(transmit?'#ffe5c2':train?'#ffd997':'#ffaa57')
   if(!deskView)tv.material.map!.needsUpdate=true
   dial.fillStyle='#071b18';dial.fillRect(0,0,320,96)
   dial.fillStyle='#ffbe6d'
   for(let j=0;j<60;j++){
     const h=data.mute||!data.volume[2]?2:8+Math.abs(Math.sin(t*3+j*4)*Math.cos(j*.14)*52)
     dial.fillRect(10+j*5,45-h/2,3,h)
   }
   dial.font='14px monospace';dial.fillText((data.mute||!data.volume[2]?'OFF':'ON')+'                   '+['108.4','96.2','88.5'][data.radio]+' MHz',10,89)
   scope.material.map!.needsUpdate=true
   monitor.update(power,!data.mute)
 }
}
