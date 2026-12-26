import {codeLab,deliveries,available,nextParcel} from './lab'
import {play} from './session'
import * as T from 'three'
import {main,$,data,save,cleanups} from './state'

const street=[
 {name:'Drone depot',code:'PORT',path:'lab',x:-4,z:3,color:'#ff9567'},
 {name:'Night Line',code:'RAIL',path:'nightline',x:4,z:-3,color:'#52f6ee'},
 {name:'Night Sky',code:'LUNA',path:'sky',x:0,z:-12,color:'#ffbee8'}
]
const towers=[
 {name:'Weather',code:'rain',path:'sky',x:-3,z:3,color:'#80e3fc',signal:'NIAR'},
 {name:'Dispatch',code:'track',path:'nightline',x:3,z:-3,color:'#fdb676',signal:'KCART'},
 {name:'Fujiyasu',code:'lift',path:'missions',x:0,z:-12,color:'#ffc5eb',signal:'TFIL'}
]
export function district(){
 let upper=false,doors=street,altitude=0
 main.innerHTML=`<section class="flightDeck">
 <canvas aria-label="Night district"></canvas>
 <div class="flightBar"><a href="#home">← Studio</a><output></output><button id="labWalk">Drone lab</button><button id="lift">Cloud walk ↑</button><a href="#missions">Mission guide</a></div>
 <div class="flightPad"><div class="flightHelp">Pick a sign in Walk to. Type its code to light the street and call the last bus.</div>
 <div class="flightButtons"><select id="stops" aria-label="Walk to a sign"></select><button hidden id="finalCall">Relay finale</button><button id="door"></button></div>
 <div class="flightButtons">${['arrowleft','w','s','arrowright'].map((k,i)=>`<button aria-label="${['Turn left','Walk forward','Walk back','Turn right'][i]}" data-dir="${k}">${['↶','↑','↓','↷'][i]}</button>`).join('')}</div></div>
 <dialog><form><small>POWER GRID</small><h2></h2><label><span id="instruction">Enter the code under the sign</span><input autocomplete="off" required maxlength="8"></label><output role="status"></output>
 <div class="row"><button class="btn hot">Connect</button><button class="btn" type="button">Back</button></div></form></dialog>
 <dialog class="labCard" aria-label="Drone route challenge"><form method="dialog"><button class="btn">Close ×</button></form><div id="consoleLab"></div></dialog></section>`
 const canvas=$<HTMLCanvasElement>('.flightDeck canvas'),info=$('.flightBar output'),door=$<HTMLButtonElement>('#door')
 const popup=$<HTMLDialogElement>('.flightDeck dialog'),input=$<HTMLInputElement>('.flightDeck input')
 let renderer:T.WebGLRenderer
 try{renderer=new T.WebGLRenderer({canvas,antialias:true})}catch{
   main.innerHTML='<section class="panel"><p>Street view requires WebGL. Choose a destination.</p>'+doors.map(d=>`<a class="btn" href="#${d.path}">${d.name}</a>`).join('')+'<a href="#home">Studio</a></section>';return
 }
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(68,1,.06,110)
 scene.background=new T.Color('#20193f')
 scene.fog=new T.FogExp2('#453566',.027)
 const cube=new T.BoxGeometry(),batches=new Map<string,T.Matrix4[]>()
 function box(x:number,y:number,z:number,w:number,h:number,d:number,color:string){
   if(!batches.has(color))batches.set(color,[])
   batches.get(color)!.push(new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z))
 }
 const rand=(i:number)=>Math.abs(Math.sin(i*412.2)*5621)%1
 // Painted horizon and soft pools of light, shared across the block.
 const sky=document.createElement('canvas');sky.width=2;sky.height=512
 const ctx=sky.getContext('2d')!,dusk=ctx.createLinearGradient(0,0,0,512)
 dusk.addColorStop(0,'#080d22');dusk.addColorStop(.42,'#322456');dusk.addColorStop(.7,'#db6470');dusk.addColorStop(1,'#23162f')
 ctx.fillStyle=dusk;ctx.fillRect(0,0,2,512)
 const horizon=new T.CanvasTexture(sky);horizon.colorSpace=T.SRGBColorSpace;scene.background=horizon
 const bloom=document.createElement('canvas');bloom.width=bloom.height=128
 const light=bloom.getContext('2d')!,fade=light.createRadialGradient(64,64,0,64,64,64)
 fade.addColorStop(0,'white');fade.addColorStop(1,'transparent');light.fillStyle=fade;light.fillRect(0,0,128,128)
 const halo=new T.CanvasTexture(bloom)
 function glow(x:number,y:number,z:number,w:number,h:number,color:string,floor=false){
   const plane=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color,map:halo,transparent:true,opacity:floor?.45:.25,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}))
   if(floor)plane.rotation.x=-Math.PI/2
   plane.position.set(x,y,z);scene.add(plane)
   return plane
 }
 const moon=new T.Mesh(new T.SphereGeometry(2.7,32,20),new T.MeshBasicMaterial({color:'#ffe3bb',fog:false}))
 moon.position.set(0,16,-42);scene.add(moon);glow(0,16,-41,14,14,'#ffbb88')
 for(let i=1;i<260;i++)box(rand(i)*70-35,rand(i+400)*22+5,rand(i+680)*65-35,.035,.035,.035,'#fffafa')
 for(let i=0;i<65;i++){
   const a=i*2.4,x=Math.cos(a)*(24+rand(i)*18),z=Math.sin(a)*(24+rand(i)*18)
   const n=4+Math.floor(rand(i+41)*14)
   box(x,n/2-2,z,3,n+4,3,'#16142e')
   for(let j=0;j<n;j++)for(let k=-1;k<=1;k++)if(rand(i*100+j*3+k)>.48){
     const tone=j%3?'#ffbc96':'#94bbfb'
     box(x+k,j-.6,z-Math.sign(z)*1.51,.52,.32,.03,tone)
     box(x-Math.sign(x)*1.51,j-.6,z+k,.03,.32,.52,tone)
   }
 }
 box(0,-.16,0,22,.2,34,'#211f38')
 for(let i=-15;i<=15;i++)box(0,-.05,i,.08,.015,.45,'#faad77')
 for(let i=-6;i<=6;i++)box(i*.47,-.05,0,.26,.01,1.8,'#aca0be')
 const lamps=new T.Group();scene.add(lamps)
 const lights=new T.MeshBasicMaterial({color:'#ffecae'})
 for(const s of [-1,1]){
   box(s*4.5,-.1,0,3,.21,32,'#504664')
   box(s*3,.01,0,.08,.04,32,'#e69089')
   for(let i=-2;i<=2;i++){
     box(s*3.2,1.7,i*6,.08,3.4,.08,'#16142e')
     const lamp=new T.Mesh(cube,lights);lamp.scale.set(.65,.12,.38);lamp.position.set(s*3,3.4,i*6);lamps.add(lamp)
     lamps.add(glow(s*3,3.33,i*6,2,2,'#ffe294'))
     lamps.add(glow(s*2.2,-.039,i*6,4,5,'#ffb366',true))
   }
   for(let i=-2;i<=1;i++){
     const z=i*6+3
     // Raised shopfronts, striped awnings and roof signs.
     box(s*5.22,2.6,z,.78,.14,5.7,'#171932')
     for(let a=-5;a<=5;a++)box(s*4.88,2.52,z+a*.5,.1,.25,.49,a%2?'#e86275':'#ffcc95')
     for(let a=-2;a<=2;a++){
       box(s*5.39,3.25,z+a,.15,.55,.75,'#13152f')
       box(s*5.29,3.25,z+a,.08,.09,.54,i%2?'#ffa88e':'#4dbad8')
       box(s*5.25,.24,z+a,.11,.06,.86,'#fba482')
     }
     box(s*5.29,1.23,z,.08,.08,5.8,'#251930')
     box(s*5.23,1.8,z,.11,2.6,.16,'#1c142e')
     box(s*6,4.38,z,.86,.72,1.72,'#231737')
     box(s*8,2,z,5,4,5.92,'#30213f')
     box(s*5.48,3.85,z,.4,.09,5.95,'#f37288')
     for(let j=-2;j<=2;j++){
       box(s*5.48,1.42,z+j,.06,1.87,.89,(i+s)%2?'#b76473':'#46678a')
       box(s*5.36,.49,z+j,.25,.12,.95,'#231631')
     }
   }
 }
 const train=new T.Group();scene.add(train)
 box(0,3,-16,38,.44,2,'#171831')
 for(const x of [-6,6])box(x,1.4,-16,.66,3,.8,'#171831')
 for(let i=0;i<4;i++){
   const car=new T.Mesh(cube,new T.MeshBasicMaterial({color:'#a13961'}))
   car.position.set(i*5,4,-16);car.scale.set(4.85,1.44,1.5);train.add(car)
   for(let j=-2;j<=2;j++){
     const pane=new T.Mesh(cube,lights);pane.position.set(i*5+j*.9,4.15,-15.23);pane.scale.set(.66,.62,.04);train.add(pane)
   }
 }
 const signs:T.Mesh[]=[]
 for(const d of doors){
   glow(d.x*.68,-.035,d.z,3,7,d.color,true)
   glow(d.x,2.47,d.z,6,3,d.color)
   const c=document.createElement('canvas');c.width=512;c.height=224
   const g=c.getContext('2d')!
   g.fillStyle='#15162e';g.fillRect(0,0,512,224)
   g.strokeStyle=g.fillStyle=d.color;g.lineWidth=8;g.strokeRect(5,5,502,214)
   g.textAlign='center';g.font='bold 62px monospace';g.fillText(d.name.toUpperCase(),256,96)
   g.font='bold 44px monospace';g.fillText('• '+d.code+' •',256,171)
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
   const sign=new T.Mesh(new T.PlaneGeometry(2.84,1.24),new T.MeshBasicMaterial({map,side:T.DoubleSide}))
   sign.position.set(d.x,2.47,d.z);sign.rotation.y=-Math.sign(d.x)*.78;scene.add(sign);signs.push(sign)
   box(d.x,.85,d.z,.15,1.7,.15,'#171831')
   box(d.x,.15,d.z,1,.3,1,d.color)
   for(let j=0;j<6;j++)box(d.x*.8,-.04,d.z+j*.28,.16,.01,.1,d.color)
 }
 // A second playable deck overlooks the same street and moving train.
 const roof=13
 box(0,roof-.22,0,11,.4,26,'#34324e')
 for(let n=-12;n<=12;n++){
   box(0,roof,n,10.9,.018,.025,'#685875')
   for(const s of [-1,1]){
     box(s*5.32,roof+.46,n,.06,.92,.06,'#191935')
     box(s*4.94,roof+.02,n,.08,.04,.66,'#88eaf4')
   }
 }
 for(const s of [-1,1]){
   box(s*5.32,roof+.93,0,.08,.08,26,'#ffbb88')
   box(s*1.5,roof+.01,0,.035,.02,26,'#9089bc')
 }
 const crystals=towers.map(d=>{
   const obj=new T.Group()
   obj.position.set(d.x,roof,d.z);scene.add(obj)
   box(d.x,roof+.27,d.z,1.4,.54,1.4,'#1f1930')
   box(d.x,roof+.56,d.z,1.44,.04,1.44,d.color)
   const crystal=new T.Mesh(new T.OctahedronGeometry(.47),new T.MeshNormalMaterial({flatShading:true}))
   crystal.position.y=1.28;obj.add(crystal)
   const c=document.createElement('canvas');c.width=512;c.height=180
   const g=c.getContext('2d')!
   g.fillStyle='#0d1328';g.fillRect(0,0,512,180)
   g.strokeStyle=g.fillStyle=d.color;g.lineWidth=8;g.strokeRect(5,5,502,170)
   g.textAlign='center';g.font='bold 48px monospace';g.fillText(d.name.toUpperCase(),256,68)
   g.font='bold 58px monospace';g.fillText(d.signal,256,143)
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
   const board=new T.Mesh(new T.PlaneGeometry(3,1.05),new T.MeshBasicMaterial({map}))
   board.position.y=2.55;obj.add(board)
   return {crystal,board}
 })
 const cloud=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({color:'#ae95c5'}),144)
 for(let j=0;j<144;j++){
   const a=Math.floor(j/6)*2.4,r=14+rand(j-j%6)*14
   cloud.setMatrixAt(j,new T.Matrix4().makeScale(2+rand(j)*3,1+rand(j+11)*1.7,3).setPosition(
     Math.cos(a)*r+j%6-3,9+rand(j+19)*2,Math.sin(a)*r+rand(j)*3))
 }
 scene.add(cloud)
 for(const [color,matrices] of batches){
   const mesh=new T.InstancedMesh(cube,new T.MeshBasicMaterial({color}),matrices.length)
   matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));scene.add(mesh)
 }
 // A beacon at each physical stop lights after a successful delivery.
 const mint=new T.MeshBasicMaterial({color:'#79f9cd'})
 const markers=[...street,...towers].map((stop,i)=>{
   const marker=new T.Mesh(new T.OctahedronGeometry(.21),mint)
   marker.position.set(stop.x,3.53+(i>=3?roof:0),stop.z)
   scene.add(marker)
   return marker
 })
 const drone=new T.Group()
 scene.add(drone)
 function part(x:number,y:number,w:number,h:number,d:number,mat:T.MeshBasicMaterial){
   const m=new T.Mesh(cube,mat)
   m.scale.set(w,h,d);m.position.set(x,y,0);drone.add(m)
 }
 part(0,0,.2,.1,.11,lights);part(0,0,.44,.025,.05,mint)
 const graphite=new T.MeshBasicMaterial({color:'#151528'})
 part(0,-.09,.11,.08,.1,graphite)
 for(const s of [-1,1]){part(s*.18,.04,.05,.08,.05,graphite);part(s*.18,.09,.13,.018,.08,lights)}
 let replay:number[]=[],sent=0
 drone.visible=false
 const lab=$<HTMLDialogElement>('.labCard'),toggle=$('#labWalk')
 let coding=false
 function delivery(i:number){
   held.clear()
   const id=i+(upper?3:0)
   if(!available(id)){
     const next=nextParcel()
     $('#consoleLab').innerHTML=`<h3>Delivery locked</h3><p>Complete delivery ${next+1} first. Start at ${(next<3?street:towers)[next%3].name}.</p><button id="nextStop" class="btn hot">Take me there →</button>`
     $('#nextStop').onclick=()=>{
       lab.close()
       if(upper!==(next>=3))lift.click()
       walk(next%3)
     }
     lab.showModal()
     return
   }
   codeLab($('#consoleLab'),id,path=>{
     lab.close()
     sent=performance.now()
     replay=path
     const d=doors[i]
     drone.rotation.y=Math.atan2(cam.position.x-d.x,cam.position.z-d.z)
     drone.userData.anchor=new T.Vector3(d.x,upper?roof:0,d.z)
     drone.visible=true
     list()
   })
   lab.showModal()
 }
 const hint=$('.flightHelp')
 const scope=new AbortController(),opts={signal:scope.signal},held=new Set<string>()
 let yaw=0,drag=-1,lastX=0,frame=0,prev=0,active=0
 cam.position.set(0,1.58,9)
 const keyName=()=>upper?'cloudDeck':'streetPower'
 const power=()=>Number(data.extra[keyName()]||0)&7
 const stops=$<HTMLSelectElement>('#stops')
 let trip:null|{i:number,start:T.Vector3,t:number}=null
 function list(){
   trip=null
   toggle.textContent=coding?'Exit lab':'Drone lab · '+deliveries()+'/6'
   toggle.setAttribute('aria-pressed',String(coding))
   stops.innerHTML='<option value="">Walk to…</option>'+doors.map((d,i)=>`<option value="${i}" ${coding&&!available(i+(upper?3:0))?'disabled':''}>${d.name}${coding&&!available(i+(upper?3:0))?' · Locked':''}${coding&&data.extra['parcel'+(i+(upper?3:0))]?' ✓':''}</option>`).join('')
 }
 list()
 toggle.onclick=()=>{coding=!coding;held.clear();list()}
 function walk(i:number){
   held.clear()
   trip={i,start:cam.position.clone(),t:data.motion?0:1}
 }
 stops.onchange=()=>{if(stops.value)walk(Number(stops.value));stops.value=''}
 const lift=$<HTMLButtonElement>('#lift')
 lift.onclick=()=>{
   drone.visible=false
   upper=!upper;doors=upper?towers:street;list()
   held.clear();yaw=0;cam.position.set(0,altitude+1.58,9)
   lift.textContent=upper?'Street ↓':'Cloud walk ↑'
   $('#instruction').textContent=upper?'Reverse the signal to recover the word':'Enter the code under the sign'
   popup.querySelector('small')!.textContent=upper?'FUJIYASU · CLOUD RELAY':'POWER GRID'
   door.disabled=true
 }
 const finale=$('#finalCall')
 const reports=[0,1,2,3].filter(i=>data.extra['report'+i]).length
 finale.onclick=()=>{
   if(!upper){
     play({name:'After hours · Last bus',strict:true,guide:true,back:'night',
       text:'Rafi, hold the last bus. The lights are back on. Noor is bringing six passengers down from the roof.',
       stage:'Send the last bus a message with at least 90% accuracy',pass:r=>r.accuracy>=90,
       after:(_,ok)=>{
         if(!ok)return 'The driver missed the call. Send the message again.'
         data.extra.streetEnding=1
         save()
         return 'The driver waits. Six wet umbrellas open outside Booth 9. Someone has left a receipt on the table.'
       },button:'Route the train',next:()=>{location.hash='nightline'}})
     return
   }
   const all=reports===4
   play({name:'After hours · Fujiyasu · '+(all?'Sky courier':'Cloud relay'),strict:true,guide:true,back:'night',
     text:all?'Fujiyasu to Mira. All four readings are clear. Follow the golden kite over the clouds. The street lights mark your landing site.':
       'Clear the rain from the track. Send the lift to Fujiyasu. We have a message for Mira.',
     stage:'Transmit to the district · Reach 90% accuracy',pass:r=>r.accuracy>=90,
     after:(_,ok)=>{
       if(!ok)return 'The message broke up. Retry the dispatch slowly.'
       data.extra.relayEnding=all?2:1;save()
       return all?'The kite carries your four reports to Mira. A receipt prints at Booth 9.':'The lift is running. Send all four planetary reports for the sky courier ending.'
     },button:'Next mission',next:()=>{location.hash='missions'}})
 }
 const ready=(i:number)=>!!(power()&(1<<i))
 function visit(){
   if(door.disabled||popup.open||lab.open)return
   const d=doors[active]
   if(Math.hypot(cam.position.x-d.x,cam.position.z-d.z)>3.6){walk(active);return}
   $('#instruction').textContent=upper?'Read '+towers[active].signal+' backwards to reconnect '+d.name+'.':'Type '+d.code+' to restore power to '+d.name+'.'
   if(coding){
     yaw=Math.atan2(cam.position.x-d.x,cam.position.z-d.z)
     return delivery(active)
   }
   if(ready(active)){location.hash=doors[active].path;return}
   held.clear();popup.querySelector('h2')!.textContent=doors[active].name
   popup.querySelector('output')!.textContent='';input.value='';popup.showModal();input.focus()
 }
 door.onclick=visit
 popup.querySelector('button[type=button]')!.addEventListener('click',()=>popup.close())
 popup.querySelector('form')!.onsubmit=e=>{
   e.preventDefault()
   if(input.value.trim().toUpperCase()!==doors[active].code.toUpperCase()){
     popup.querySelector('output')!.textContent=upper?'Start with the last letter of '+towers[active].signal+'.':'Look for the letters between the dots.';return
   }
   data.extra[keyName()]=power()|(1<<active)
   door.disabled=true
   door.textContent='Connected'
   save();popup.close()
 }
 window.addEventListener('keydown',e=>{
   if(lab.open||popup.open||e.altKey||e.ctrlKey||e.metaKey)return
   if(e.key==='Escape')location.hash='home'
   if((e.target as Element).closest('select')&&(!/^[wasd]$/i.test(e.key)))return
   if(e.key==='Enter'&&!e.repeat&&!(e.target as Element).closest('button,a'))visit()
   if(e.key.startsWith('Arrow'))e.preventDefault()
   if(/^(Arrow(Left|Right|Down|Up)|[wasd])$/i.test(e.key))held.add(e.key.toLowerCase())
 },opts)
 window.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()),opts)
 window.addEventListener('blur',()=>held.clear(),opts)
 main.querySelectorAll<HTMLButtonElement>('[data-dir]').forEach(b=>{
   b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held.add(b.dataset.dir!)}
   b.onlostpointercapture=()=>held.delete(b.dataset.dir!)
 })
 const ray=new T.Raycaster()
 let downX=0,downY=0
 canvas.onpointerup=e=>{
   if(Math.hypot(e.clientX-downX,e.clientY-downY)>6)return
   const rect=canvas.getBoundingClientRect()
   ray.setFromCamera(new T.Vector2((e.clientX-rect.left)*2/rect.width-1,1-(e.clientY-rect.top)*2/rect.height),cam)
   const meshes=upper?crystals.flatMap(c=>[c.board,c.crystal]):signs
   const hit=ray.intersectObjects(meshes,false)[0]
   if(hit)walk(Math.floor(meshes.indexOf(hit.object as T.Mesh)/(upper?2:1)))
 }
 canvas.onpointerdown=e=>{trip=null;downX=e.clientX;downY=e.clientY;canvas.setPointerCapture(e.pointerId);drag=e.pointerId;lastX=e.clientX}
 canvas.onpointermove=e=>{if(drag===e.pointerId){yaw-=(e.clientX-lastX)*.006;lastX=e.clientX}}
 canvas.onlostpointercapture=()=>drag=-1
 const size=new ResizeObserver(()=>{
   const w=canvas.clientWidth,h=canvas.clientHeight||1
   renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(w,h,false)
   cam.aspect=w/h;cam.updateProjectionMatrix()
 });size.observe(canvas)
 function tick(t:number){
   frame=requestAnimationFrame(tick)
   const dt=Math.min(.06,(t-prev)/1000);prev=t
   if(lab.open||popup.open||document.hidden)return
   markers.forEach((marker,i)=>{
     marker.visible=!!data.extra['parcel'+i]&&upper===(i>=3)
     if(marker.visible&&data.motion)marker.rotation.y=t*.002
   })
   if(drone.visible){
     const a=drone.userData.anchor
     const at=data.motion?Math.min(replay.length-1,Math.max(0,t-sent)/240):replay.length-1
     const j=Math.max(0,Math.floor(at)),f=Math.max(0,at-j)
     const from=replay[j],to=replay[Math.min(j+1,replay.length-1)]
     const side=((from%5)*(1-f)+(to%5)*f-2)*.37
     const row=Math.floor(from/5)*(1-f)+Math.floor(to/5)*f
     drone.position.set(side,1.95-row*.28,.82).applyQuaternion(drone.quaternion).add(a)
     drone.visible=t-sent<replay.length*240+1500
   }
   if(held.size)trip=null
   if(trip){
     const d=doors[trip.i],p=cam.position
     const t=trip.t=Math.min(1,trip.t+dt*1.2)
     const u=t*t*(3-2*t)
     p.x=trip.start.x*(1-u)+d.x*.55*u
     p.z=trip.start.z*(1-u)+(d.z+2.3)*u
     yaw=Math.atan2(p.x-d.x,p.z-d.z)
     if(t===1){
       active=trip.i;trip=null;door.disabled=false
       if(!coding&&ready(active))door.focus({preventScroll:true})
       else visit()
     }
   }
   const key=(a:string,b='')=>Number(held.has(a)||held.has(b))
   yaw+=(key('arrowleft')-key('arrowright'))*dt*2
   const f=key('w','arrowup')-key('s','arrowdown'),r=key('d')-key('a')
   const step=dt*4/Math.max(1,Math.hypot(f,r)),p=cam.position
   const x=p.x+step*(r*Math.cos(yaw)-f*Math.sin(yaw)),z=p.z-step*(r*Math.sin(yaw)+f*Math.cos(yaw))
   if(!doors.some(d=>Math.hypot(d.x-x,d.z-z)<1.35)){
     p.x=T.MathUtils.clamp(x,-5,5);p.z=T.MathUtils.clamp(z,-10.5,12)
   }
   const goal=upper?roof:0
   altitude=data.motion?altitude+(goal-altitude)*Math.min(dt*4,1):goal
   cam.position.y=1.58+altitude
   cam.rotation.set(upper?-.09:0,yaw,0,'YXZ')
   cloud.visible=altitude>5
   if(data.motion)cloud.rotation.y=t*.000009
   crystals.forEach(({board,crystal},i)=>{
     board.quaternion.copy(cam.quaternion)
     crystal.visible=!(Number(data.extra.cloudDeck||0)&(1<<i))
     if(data.motion){crystal.rotation.y=t*.0015;crystal.position.y=1.23+.12*Math.sin(t*.003+i)}
   })
   train.position.x=data.motion?(t*.005)%58-36:-9
   let dist=Infinity
   doors.forEach((d,i)=>{const m=Math.hypot(d.x-p.x,d.z-p.z);if(m<dist){dist=m;active=i}})
   const d=doors[active],count=doors.filter((_,i)=>ready(i)).length
   const unlocked=!coding&&count===3
   const call=upper?'Relay finale':data.extra.streetEnding?'Replay last bus':'Call the last bus'
   if(finale.textContent!==call)finale.textContent=call
   if(finale.hidden===unlocked)finale.hidden=!unlocked
   lamps.visible=data.extra.streetPower===7
   const angle=Math.atan2(d.x-p.x,p.z-d.z)+yaw
   const turn=Math.atan2(Math.sin(angle),Math.cos(angle))
   const way=turn<-.45?'↶ ':turn>.45?'↷ ':'↑ '
   const prompt=coding?(drone.visible?'Parcel delivered · '+deliveries()+'/6 · Follow the drone to see your route':'Choose a stop in Walk to · 1–3 street, 4–6 cloud · '+deliveries()+'/6 delivered'):upper?(count===3?'Fujiyasu online · '+reports+'/4 reports · Send the final dispatch':dist<=3.6?'Reverse the signal on the sign, then type the word':'Walk to the three floating crystals · Recover the reversed signals'):count===3?'Grid restored · Call the last bus to pick up six stranded passengers':dist<=3.6&&!ready(active)?'Read the code between the dots, then press Power':'Pick a sign in Walk to. Type its code to light the street and call the last bus.'
   if(hint.textContent!==prompt)hint.textContent=prompt
   const msg=(coding?'Drone lab · '+deliveries()+'/6':count===3?upper?'Cloud link restored':'Lights restored':count+'/3 online')+' · '+way+d.name+' '+Math.round(dist)+' m'
   if(info.textContent!==msg)info.textContent=msg
   if(door.disabled!==!!trip)door.disabled=!!trip
   const label=trip?'Walking…':coding?(data.extra['parcel'+(active+(upper?3:0))]?'Replay ':'Code ')+d.name:dist>3.6?'Approach '+d.name:upper?(ready(active)?'Enter '+['Night Sky','Night Line','Mission guide'][active]:'Decode '+d.name):(ready(active)?'Enter ':'Power ')+d.name
   if(door.textContent!==label)door.textContent=label
   renderer.render(scene,cam)
 }
 frame=requestAnimationFrame(tick)
 cleanups.add(()=>{
   scope.abort();size.disconnect();cancelAnimationFrame(frame)
   scene.traverse(o=>{if(o instanceof T.Mesh){if(o instanceof T.InstancedMesh)o.dispose();o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}})
   horizon.dispose();halo.dispose();renderer.dispose()
 })
}
