import {Scene,WebGLRenderer,PerspectiveCamera,Group,Mesh,MeshStandardMaterial,MeshBasicMaterial,
 PlaneGeometry,CylinderGeometry,CanvasTexture,VideoTexture,SRGBColorSpace,DirectionalLight,HemisphereLight,
 Raycaster,Vector2,Color,LinearFilter} from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {data} from './state'

// The HTML controls and the 3D transport use the same media clock and actions.
export function stereo(host:HTMLElement,video:HTMLVideoElement,action:(id:string)=>void,lost:()=>void){
 const canvas=document.createElement('canvas')
 const renderer=new WebGLRenderer({canvas,antialias:data.graphics!=='Low',alpha:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,data.graphics==='High'?1.6:1))
 const scene=new Scene(),camera=new PerspectiveCamera(32,1,.1,100)
 camera.position.set(0,.48,7.8);camera.lookAt(0,0,0)
 const rig=new Group()
 scene.add(rig,new HemisphereLight('#fff6eb','#a087a6',1.86))
 const warm=new DirectionalLight('#ffe1c3',2.4)
 warm.position.set(-3,6,4);scene.add(warm)
 const rim=new DirectionalLight('#ff956d',2.2)
 rim.position.set(3,2,-2);scene.add(rim)
 const cream='#dbc2a2',dark='#201e28',graphite='#484454',orange='#fa8049'
 const targets:Mesh[]=[]
 function metal(color:string){return new MeshStandardMaterial({color,metalness:.23,roughness:.49})}
 function box(parent:Group,x:number,y:number,z:number,w:number,h:number,d:number,color:string,r=.045){
   const m=new Mesh(new RoundedBoxGeometry(w,h,d,2,r),metal(color))
   m.position.set(x,y,z);parent.add(m);return m
 }
 function drum(parent:Group,x:number,y:number,z:number,r:number,color:string,d=.09){
   const m=new Mesh(new CylinderGeometry(r,r,d,40),metal(color))
   m.rotation.x=Math.PI/2;m.position.set(x,y,z);parent.add(m);return m
 }
 function plate(parent:Group,x:number,y:number,z:number,w:number,h:number,title:string,ink:string){
   const c=document.createElement('canvas')
   c.width=512;c.height=128
   const ctx=c.getContext('2d')!
   const map=new CanvasTexture(c)
   map.colorSpace=SRGBColorSpace;map.minFilter=LinearFilter
   const m=new Mesh(new PlaneGeometry(w,h),new MeshBasicMaterial({map,transparent:true,depthWrite:false}))
   parent.add(m);m.position.set(x,y,z)
   const print=(s:string)=>{
     ctx.clearRect(0,0,512,128);ctx.font='bold 93px monospace'
     ctx.textAlign='center';ctx.fillStyle=ink;ctx.fillText(s,256,96,490);map.needsUpdate=true
   }
   print(title)
   return print
 }
 function pick(mesh:Mesh,id:string){mesh.name=id;targets.push(mesh)}
 const speakers:Mesh[]=[]
 for(const sign of [-1,1]){
   const side=new Group()
   side.position.x=sign*3.79;side.rotation.y=-sign*.21
   rig.add(side)
   box(side,0,0,0,1.68,3.32,1.35,'#744633',.09)
   box(side,0,.01,.68,1.51,3.14,.11,graphite)
   for(const y of [-.55,.83]){
     const size=y<0?.67:.39
     drum(side,0,y,.76,size,cream)
     drum(side,0,y,.8,size*.94,dark)
     drum(side,0,y,.84,size*.75,'#34313e')
     speakers.push(drum(side,0,y,.88,size*.38,dark))
   }
   const hit=box(side,0,0,1,1.6,3.25,.04,dark)
   hit.material.visible=false;pick(hit,sign<0?'Volume down':'Volume up')
   plate(side,0,-1.39,.81,.91,.19,sign<0?'VOL −':'VOL +','#ffdb99')
 }
 box(rig,0,0,0,5.72,3.42,1.55,cream,.16)
 box(rig,0,.31,.78,5.38,2.55,.14,graphite,.09)
 box(rig,0,.31,.86,5.23,2.43,.12,dark,.09)
 const cassette=new Group()
 rig.add(cassette)
 box(cassette,0,.32,.94,3.66,2.18,.12,'#5d5864',.08)
 box(cassette,0,.48,1,3.34,1.57,.06,'#f8e3c0')
 const stripe=['#ffb031','#ec7740','#de5041','#95415a']
 stripe.forEach((color,i)=>box(cassette,0,.72-i*.16,1.035,3.32,.165,.01,color,.002))
 const title=plate(cassette,0,1.035,1.05,2.9,.29,'TYPO',dark)
 box(cassette,0,.39,1.065,2.47,.75,.08,dark,.22)
 const spindles:Group[]=[]
 for(const sign of [-1,1]){
   const spindle=new Group()
   spindle.position.set(sign*.85,.39,1.11)
   cassette.add(spindle);spindles.push(spindle)
   drum(spindle,0,0,0,.294,cream)
   drum(spindle,0,0,.05,.205,dark)
   for(let j=0;j<6;j++){
     const a=j*Math.PI/3
     box(spindle,.195*Math.cos(a),.195*Math.sin(a),.105,.09,.047,.02,cream).rotation.z=a
   }
   for(let j=0;j<9;j++)box(cassette,sign*2.21,.98-j*.16,.94,.48,.05,.04,graphite)
 }
 plate(cassette,0,-.16,1.055,1.65,.16,'TYPE  I   •   90',dark)
 box(cassette,0,-.56,1,2.26,.36,.095,graphite)
 const texture=new VideoTexture(video)
 texture.colorSpace=SRGBColorSpace
 const screen=new Mesh(new PlaneGeometry(1,1),new MeshBasicMaterial({map:texture,toneMapped:false}))
 screen.position.set(0,.31,.94)
 rig.add(screen);screen.visible=false
 const keys=['restartTrack','repeatLine','playMusic','nextLine','liveTV']
 const names=['Restart','Retry line','Play / pause','Next line','Live TV']
 keys.forEach((key,i)=>{
   const x=(i-2)*1.054
   const k=box(rig,x,-1.276,.87,.976,.455,.25,i===2?orange:graphite,.05)
   pick(k,key)
   plate(rig,x,-1.27,1.005,.914,.265,['↺','◀◀','▶ Ⅱ','▶▶','TV'][i],i===2?dark:'#fff3dd')
 })
 const cursor=new Vector2(),ray=new Raycaster()
 let hover:Mesh|undefined,frame=0,last=0,enabled=true,tv=false,rotation=0,dirty=true
 const resize=()=>{
   const {clientWidth:w,clientHeight:h}=host
   if(!w||!h)return
   renderer.setSize(w,h,false)
   camera.aspect=w/h
   camera.position.z=Math.max(7.85,18.1/camera.aspect)
   camera.lookAt(0,0,0);camera.updateProjectionMatrix()
   dirty=true
 }
 const observer=new ResizeObserver(resize)
 function hit(e:PointerEvent|MouseEvent){
   const rect=canvas.getBoundingClientRect()
   cursor.set((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2)
   ray.setFromCamera(cursor,camera)
   return ray.intersectObjects(targets,false)[0]?.object as Mesh|undefined
 }
 function highlight(mesh?:Mesh){
   if(hover)(hover.material as MeshStandardMaterial).emissive.set(0)
   hover=mesh
   if(mesh)(mesh.material as MeshStandardMaterial).emissive.set(new Color('#67392c'))
   canvas.title=mesh?names[keys.indexOf(mesh.name)]||mesh.name:''
   canvas.style.cursor=mesh?'pointer':'default'
   dirty=true
 }
 canvas.onpointermove=e=>{highlight(hit(e));if(data.motion)rotation=cursor.x*.14}
 canvas.onpointerleave=()=>{rotation=0;highlight()}
 canvas.onclick=e=>{const button=hit(e);if(button)action(button.name)}
 canvas.addEventListener('webglcontextlost',lost)
 host.append(canvas);observer.observe(host);resize()
 function draw(t:number){
   frame=requestAnimationFrame(draw)
   if(!enabled||document.hidden||t-last<(data.graphics==='Low'?50:30))return
   if(Math.abs(rig.rotation.y-rotation)>.001){rig.rotation.y+=(rotation-rig.rotation.y)*.22;dirty=true}
   if(tv){
     const ratio=video.videoWidth/video.videoHeight
     screen.visible=!!ratio&&video.readyState>=2
     if(screen.visible)screen.scale.set(Math.min(5.1,2.35*ratio),Math.min(2.35,5.1/ratio),1)
   }
   if(!dirty&&video.paused)return
   if(!data.motion&&!tv&&!dirty)return
   if(data.motion&&!video.paused){
     for(const reel of spindles)reel.rotation.z=-video.currentTime*2.7
     for(const speaker of speakers)speaker.position.z=.88+(!video.muted&&video.volume ? .025*Math.sin(t*.022):0)
   }
   last=t;dirty=false;renderer.render(scene,camera)
 }
 const refresh=()=>{dirty=true}
 video.addEventListener('pause',refresh)
 video.addEventListener('seeked',refresh)
 video.addEventListener('loadeddata',refresh)
 frame=requestAnimationFrame(draw)
 return {
   show(name:string,isVideo:boolean,show:boolean){
     tv=isVideo;enabled=show;dirty=true;title(name)
     cassette.visible=!tv;screen.visible=false
     host.hidden=!show
     resize()
   },
   dispose(){
     cancelAnimationFrame(frame);observer.disconnect()
     video.removeEventListener('pause',refresh)
     video.removeEventListener('seeked',refresh);video.removeEventListener('loadeddata',refresh)
     canvas.removeEventListener('webglcontextlost',lost)
     scene.traverse(m=>{if(m instanceof Mesh){m.geometry.dispose();m.material.map?.dispose();m.material.dispose()}})
     renderer.dispose();canvas.remove()
   }
 }
}
