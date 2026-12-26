import * as T from 'three'
import {main,data,cleanups,$} from './state'
import './diner.css'

function destinations(){return [
 ['Booth 9','after/'+Math.min(6,data.afterHours+1),-4,-3],['Jukebox','music',3.15,-.45],['Orders','course',-4,2],
 ['Pinball','games',4,2],['Radio','titan',3,-5],['Exit','home',0,5],['Laptop','nightline',0,-5]
] as const}

export function diner(){
 const spots=destinations()
 main.innerHTML=`<section id="diner">
 <canvas tabindex="0" aria-label="Walk with WASD or arrows. Drag to look. Enter opens the nearest station."></canvas>
 <div class="dinerBar"><b>Night Owl</b><a href="#${spots[0][1]}">${data.afterHours?'Continue':'Start'} After hours · ${data.afterHours}/6</a>
 <a href="#nightline">Night Line ↗</a><button id="owlGuide">How to play</button><details><summary>Destinations</summary><a href="#night">Walk outside ↗</a><a href="#sky">Night Sky ↗</a>${spots.map(([name,path])=>`<a href="#${path}">${name}</a>`).join('')}</details></div>
 <div class="dinerHelp"><span>Booth 9 · Solve the mystery of tomorrow’s receipt</span><button id="visit" class="btn hot">Walk up to a sign</button>
 <div>${['↶','↑','↓','↷'].map((s,i)=>`<button class="btn" data-walk="${['arrowleft','w','s','arrowright'][i]}">${s}</button>`).join('')}</div></div></section>`
 const guide=document.createElement('dialog')
 guide.className='welcome owlGuide'
 guide.ariaLabel='Night Owl case guide'
 guide.innerHTML=`<small>NIGHT OWL · AFTER HOURS</small><h2>A receipt from tomorrow</h2>
 <p>At Booth 9, someone has paid for two coffees a day early. Follow six linked cases to find the missing passengers. This investigation has its own save.</p>
 <ol><li>Open the next case at Booth 9.</li><li>Compare the dialogue with the clue and choose an answer.</li><li>Type the dispatch to unlock the next case.</li></ol>
 <p>For a separate puzzle, find Rafi’s laptop and turn the tracks in Night Line. Each train lights a Night Sky beacon.</p>
 <div class="actions"><a class="btn hot" href="#${spots[0][1]}">Go to Booth 9 →</a><button class="btn">Explore diner</button></div>`
 main.append(guide)
 $('#owlGuide').onclick=()=>guide.showModal()
 guide.querySelector('button')!.onclick=()=>guide.close()
 const canvas=$<HTMLCanvasElement>('#diner canvas')
 let renderer:T.WebGLRenderer
 try{renderer=new T.WebGLRenderer({canvas,antialias:data.graphics==='High'})}
 catch{
   $('#diner details').setAttribute('open','')
   $('.dinerHelp').textContent='WebGL unavailable. Use Destinations to visit each stop.'
   return
 }
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(67,1,.05,65)
 scene.background=new T.Color(0x171431)
 scene.fog=new T.FogExp2(0x241032,.039)
 camera.position.set(0,1.58,3.8)
 camera.rotation.order='YXZ'
 const cube=new T.BoxGeometry(), batches=new Map<string,T.Matrix4[]>()
 const walls:number[][]=[]
 function box(c:string,x:number,y:number,z:number,w:number,h:number,d:number,block=false){
   const a=batches.get(c)||[]
   a.push(new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z))
   batches.set(c,a)
   if(block)walls.push([x,z,w/2+.25,d/2+.25])
 }
 for(let i=-6;i<6;i++)for(let j=-6;j<6;j++)
   box((i+j)%2?'#352739':'#ebbd9b',i+.5,-.05,j+.5,1,.1,1)
 box('#493345',0,4.2,0,12,.2,12)
 for(const s of [-1,1]){
   box('#312338',6*s,2,0,.15,4,12)
   box('#352539',0,2,6*s,12,4,.12)
   box('!#ff905d',0,3.78,5.89*s,12,.04,.06)
   box('!#ffd798',s*5.88,3.78,0,.06,.04,12)
   for(const z of [-3,2]){
     box('#8c243e',s*4.75,.38,z,1.9,.76,3.6,true)
     for(const n of [-1,1]){
       box('#ca4c50',s*4.7,1,z+1.46*n,2,.91,.42)
       box('#ffba93',s*4.7,1.47,z+1.46*n,2,.045,.44)
     }
     box('#413041',s*4,.58,z,.18,1.16,.18)
     box('#faac77',s*4,1.12,z,2,.1,1.16,true)
     box('#ec4731',s*4,1.32,z,.12,.31,.12)
     box('#fff6d9',s*4,1.51,z,.08,.08,.08)
     box('#ffebcf',s*3.67,1.29,z+.14,.18,.24,.18)
   }
 }
 // Glowing skyline behind the window, with transoms and vertical mullions.
 box('#10152e',0,2,-5.90,10,3,.04)
 for(let i=0;i<38;i++){
   const h=.4+1.65*Math.abs(Math.sin(117*i))
   const x=i*.255-4.76
   box(i%2?'#272845':'#442340',x,.55+h/2,-5.85,.24,h,.03)
   for(let j=0;j<h*6;j++)if((i*31+j*7)%5<2)box(i%4?'!#ffa471':'!#94eada',x,.56+j/6,-5.81,.075,.047,.02)
 }
 for(let i=-5;i<=5;i+=2)box('#412433',i,2,-5.72,.068,3.4,.12)
 box('#da4c41',0,.54,-5.3,10,1.08,.89,true)
 box('#f0c39c',0,1.12,-5.3,10.2,.12,1)
 for(let i=-3;i<=3;i++){
   box('#413341',i,.46,-4.22,.14,.92,.15)
   walls.push([i,-4.22,.56,.56])
 }
 for(const z of [-3,0,3])for(const x of [-2,2]){
   box('#332131',x,3.72,z,.03,.88,.03)
   box('#e25239',x,3.22,z,.63,.23,.63)
   box('!#ffe092',x,3.08,z,.59,.06,.59)
 }
 // Curved stools, shaded pools beneath the tables and a lit front on the counter.
 const cylinder=new T.CylinderGeometry(.31,.31,.14,24)
 const vinyl=new T.MeshStandardMaterial({color:'#c84a3a',roughness:.32})
 const stools=new T.InstancedMesh(cylinder,vinyl,7)
 for(let n=0;n<7;n++)stools.setMatrixAt(n,new T.Matrix4().makeTranslation(n-3,.88,-4.22))
 scene.add(stools)
 box('!#ffb35d',0,1,-4.83,10,.04,.03)
 for(let n=-18;n<=18;n++)box('#813040',n*.27,.55,-4.84,.024,.8,.04)
 for(const s of [-1,1]){
   for(let j=-4;j<=4;j+=2){
     box('#54283c',s*5.86,1.96,j,.09,1.65,1.66)
     box('#151631',s*5.79,1.96,j,.06,1.49,1.5)
     for(let y=0;y<6;y++)box(y%2?'!#fc6e76':'!#f6b362',s*5.74,1.5+y*.17,j,.018,.12,1.21-.17*y)
   }
   box('!#ffc177',s*5.85,1,0,.05,.04,11.9)
   for(const z of [-3,2]){
     box('#391d2b',s*4,.02,z,1.9,.02,1.23)
     box('#e8d8a7',s*3.53,1.18,z-.25,.48,.02,.31)
     for(let j=0;j<4;j++)box('#633e3a',s*3.54,1.197,z-.35+.06*j,.33,.006,.021)
   }
 }
 // Place the jukebox by the booth, facing the aisle.
 box('#5a2935',3.26,1.1,-.45,.82,2.2,1.17,true)
 box('#281b32',2.83,1.15,-.45,.08,1.97,.98)
 for(const dz of [-.46,.46])box('!#7dffdf',2.76,1.15,-.45+dz,.07,1.98,.06)
 for(let i=0;i<11;i++)box(i<7?'#bc683c':'!#ffbc66',2.75,.34+i*.15,-.45,.07,.065,.76)
 box('!#ff587e',2.76,2.12,-.45,.07,.06,.98)
 // Kitchen pass with a row of china and a small illuminated till.
 box('#391f2b',-1.66,1.22,-5.1,.88,.2,.4)
 box('#423942',-1.66,1.41,-5.19,.75,.23,.24)
 box('!#59f6cf',-1.6,1.43,-5.05,.45,.09,.02)
 for(let n=0;n<6;n++)box('#ebccb3',.7,1.21+.05*n,-5.03,.54,.038,.4)
 for(const z of [-3,0,3])for(const x of [-2,2]){
   const shade=new T.Mesh(new T.CylinderGeometry(.14,.48,.32,24),vinyl)
   shade.position.set(x,3.25,z);scene.add(shade)
 }
 // Dispatch laptop and two voxel figures behind the night counter.
 box('#191931',0,1.2,-5.1,.86,.05,.5)
 box('#1e2237',0,1.47,-5.31,.86,.55,.055)
 box('!#3cc9c4',0,1.47,-5.27,.78,.45,.02)
 for(let i=0;i<4;i++)box('#294877',-.12+i*.05,1.62-.092*i,-5.25,.44,.036,.015)
 for(const x of [-2.4,1.8]){
   const skin=x<0?'#e99965':'#93523c'
   box(x<0?'#ffc04e':'#30a7b9',x,1.41,-5.55,.61,.7,.28)
   box(skin,x,1.96,-5.51,.48,.5,.36)
   box('#261c33',x,2.21,-5.5,.56,.15,.43)
   for(const side of [-1,1]){
     box('#221932',x+.115*side,1.99,-5.32,.056,.08,.035)
     box(skin,x+.33*side,1.34,-5.39,.12,.35,.19)
   }
   box('#522839',x,1.83,-5.32,.14,.028,.04)
   if(x<0)box('#fff1ef',x,2.36,-5.51,.55,.21,.44)
 }
 const labels:T.Mesh[]=[]
 function sign(title:string,x:number,y:number,z:number,size:number){
   const c=document.createElement('canvas');c.width=512;c.height=128
   const ctx=c.getContext('2d')!
   ctx.fillStyle='#1d1629';ctx.fillRect(0,0,512,128)
   ctx.shadowBlur=13;ctx.shadowColor=ctx.strokeStyle=title==='NIGHT OWL'?'#ff688e':'#67ffe4'
   ctx.strokeRect(7,7,498,114)
   ctx.fillStyle=ctx.strokeStyle;ctx.textAlign='center';ctx.font='bold 72px monospace'
   ctx.fillText(title.toUpperCase(),256,88,470)
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
   const mesh=new T.Mesh(new T.PlaneGeometry(size,size/4),new T.MeshBasicMaterial({map}))
   mesh.position.set(x,y,z);scene.add(mesh);return mesh
 }
 sign('NIGHT OWL',0,2.94,-5.56,3.7)
 const crew=[sign('Rafi',-2.4,2.65,-5.43,1.1),sign('Noor',1.8,2.55,-5.43,1.1)]
 const laptop=new T.Box3(new T.Vector3(-.46,1.16,-5.35),new T.Vector3(.46,1.76,-4.84))
 const talk=document.createElement('dialog')
 talk.className='welcome'
 main.append(talk)
 function greet(i:number){
   keys.clear()
   const lines=i===0?['I keep seeing the same train. Could you check the dispatch laptop?', 'Noor drew that bridge when she was six. Try the line below it.', 'I left a coffee on the counter. Tell her it’s still hot.', 'She made it home. Two coffees today, on the house.']
     :['This is a recording. If the train goes past twice, send it to the market.', 'The water is rising. There’s a dry platform beneath the bridge.', 'The upper loop passes my switch. Bring the train close and I can jump.', 'Dad kept the lights on all night. That’s how I found the station.']
   talk.innerHTML=`<small>NIGHT OWL · ${i?'NOOR':'RAFI'}</small><h3>${lines[Math.min(3,Math.floor(data.extra.nightLine||0))]}</h3>
     <div class="actions"><a class="btn hot" href="#nightline">Open laptop</a><button class="btn">Back to diner</button></div>`
   talk.querySelector('button')!.onclick=()=>talk.close()
   talk.showModal()
 }
 spots.forEach(([name,,x,z])=>labels.push(sign(name,x,1.97,z,1.75)))
 for(const [key,matrices] of batches){
   const mat=key.startsWith('!')?new T.MeshBasicMaterial({color:key.slice(1)}):new T.MeshStandardMaterial({color:key})
   const mesh=new T.InstancedMesh(cube,mat,matrices.length)
   matrices.forEach((m,i)=>mesh.setMatrixAt(i,m))
   scene.add(mesh)
 }
 scene.add(new T.HemisphereLight(0xffebda,0x814974,1.4))
 for(const x of [-2,2]){
   const light=new T.PointLight(x<0?0xff8855:0xffb594,26,10)
   light.position.set(x,2.85,0);scene.add(light)
 }
 const neon=new T.PointLight(0xf55297,16,7)
 neon.position.set(0,2.4,-4.3);scene.add(neon)
 const keys=new Set<string>(),scope=new AbortController(),opt={signal:scope.signal}
 const visit=$<HTMLButtonElement>('#visit')
 let last=performance.now(),near=-1,drag=false,travel=0
 function enter(i:number){if(i>=0)location.hash=spots[i][1]}
 visit.onclick=()=>{
   if(near>=0)enter(near)
   else $('.dinerBar summary').click()
 }
 window.addEventListener('keydown',e=>{
   if(guide.open||talk.open||e.ctrlKey||e.altKey||e.metaKey||e.target instanceof HTMLInputElement)return
   if(e.key==='Escape')location.hash='home'
   if(e.key==='Enter'&&e.target===canvas)enter(near)
   if(e.key.startsWith('Arrow'))e.preventDefault()
   keys.add(e.key.toLowerCase())
 },opt)
 window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()),opt)
 window.addEventListener('blur',()=>keys.clear(),opt)
 main.querySelectorAll<HTMLButtonElement>('[data-walk]').forEach(b=>{
   b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.walk!)}
   b.onlostpointercapture=()=>keys.delete(b.dataset.walk!)
 })
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=true;travel=0}
 canvas.onlostpointercapture=()=>drag=false
 canvas.onpointermove=e=>{
   if(!drag)return
   travel+=Math.abs(e.movementX)+Math.abs(e.movementY)
   camera.rotation.y-=e.movementX*.005
   camera.rotation.x=T.MathUtils.clamp(camera.rotation.x-e.movementY*.004,-.84,.84)
 }
 canvas.onclick=e=>{
   if(travel>5)return
   const r=canvas.getBoundingClientRect(),ray=new T.Raycaster()
   ray.setFromCamera(new T.Vector2((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height),camera)
   const hit=ray.intersectObjects([...labels,...crew])[0]
   if(hit){
     const person=crew.indexOf(hit.object as typeof crew[number])
     if(person>=0)greet(person)
     else enter(labels.indexOf(hit.object as T.Mesh))
   }else if(ray.ray.intersectsBox(laptop))location.hash='nightline'
 }
 const observer=new ResizeObserver(()=>{
   const {clientWidth:w,clientHeight:h}=canvas
   if(!w||!h)return
   renderer.setPixelRatio(Math.min(devicePixelRatio,data.graphics==='High'?1.6:1))
   renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()
 })
 observer.observe(canvas);canvas.focus({preventScroll:true})
 function free(x:number,z:number){
   return Math.abs(x)<5.62&&Math.abs(z)<5.62&&!walls.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d)
 }
 const held=(key:string)=>Number(keys.has(key))
 renderer.setAnimationLoop(t=>{
   const dt=Math.min(.05,(t-last)/1000);last=t
   camera.rotation.y+=dt*2*(held('arrowleft')-held('arrowright'))
   const walk=new T.Vector3(held('d')-held('a'),0,held('s')+held('arrowdown')-held('w')-held('arrowup'))
   walk.normalize().multiplyScalar(dt*3.2).applyAxisAngle(new T.Vector3(0,1,0),camera.rotation.y)
   const p=camera.position
   if(free(p.x+walk.x,p.z))p.x+=walk.x
   if(free(p.x,p.z+walk.z))p.z+=walk.z
   let closest=2.8;near=-1
   labels.forEach((label,i)=>{
     label.lookAt(p)
     label.visible=p.distanceTo(label.position)>.64
     const distance=label.position.distanceTo(p)
     if(distance<closest){closest=distance;near=i}
   })
   const caption=near<0?'Choose destination':spots[near][0]+' · Enter'
   if(visit.textContent!==caption)visit.textContent=caption

   if(data.motion)neon.intensity=16+Math.sin(t*.002)
   renderer.render(scene,camera)
 })
 cleanups.add(()=>{
   scope.abort();observer.disconnect();renderer.setAnimationLoop(null)
   scene.traverse(o=>{if(o instanceof T.Mesh){
     o.material.map?.dispose();o.material.dispose();o.geometry.dispose()
     if(o instanceof T.InstancedMesh)o.dispose()
   }})
   renderer.dispose()
 })
}