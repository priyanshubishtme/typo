import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {rows,base,finger} from './engine'
import {colors,data} from './state'

export function desk(el:HTMLElement,gl:WebGL2RenderingContext){
  const renderer=new T.WebGLRenderer({canvas:gl.canvas as HTMLCanvasElement,context:gl,alpha:true})
  el.replaceChildren(renderer.domElement)
  const scene=new T.Scene()
  const camera=new T.PerspectiveCamera(34,1,.1,120)
  renderer.setPixelRatio(data.graphics==='High'?Math.min(devicePixelRatio,2):data.graphics==='Medium'?1:.75)
  const resize=new ResizeObserver(()=>{
    camera.aspect=el.clientWidth/el.clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(el.clientWidth,el.clientHeight)
  })
  resize.observe(el)
  const light=new T.DirectionalLight(0xffd3ac,2.4)
  light.position.set(-6,10,-5)
  scene.add(light,new T.HemisphereLight(0xffefff,0x965198,1.65))
  function block(x:number,y:number,z:number,w:number,h:number,d:number,color:string,r=.09){
    const obj=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,r),new T.MeshStandardMaterial({color}))
    obj.position.set(x,y,z)
    scene.add(obj)
    return obj
  }
  block(0,-.83,1,50,.4,15,'#582c42')
  for(let i=-5;i<8;i++)block(0,-.627,i,50,.01,.02,'#381d33')
  block(0,-.24,.24,15,.75,6.5,'#e0aa84',.3)
  block(0,.12,0,14.15,.12,5.38,'#44243a')
  for(const side of [-1,1]){
    block(side*9,.45,-1,2.4,2.2,3,'#ad7667')
    for(let i=0;i<8;i++)block(side*9,.25+i*.14,.51,1.9,.07,.06,'#311a33')
    block(side*9,1.55,-1,1.7,.04,1.6,'#361f31')
    for(let i=0;i<4;i++)block(side*9+i*.3-.45,1.6,-1,.17,.05,Math.random()+.3,'#71fac0')
  }
  const caps=new Map<string,ReturnType<typeof block>>()
  rows.forEach((line,row)=>[...line].forEach((ch,col)=>{
    const x=ch===' '?0:col-(line.length-1)/2+(row===1?.25:0)
    const cap=block(x,.43,row-2,ch===' '?6:.93,.53,.92,colors[finger(ch)])
    caps.set(ch,cap)
    const c=document.createElement('canvas')
    c.width=c.height=64
    const ctx=c.getContext('2d')!
    ctx.fillStyle='#231832'
    ctx.font='bold 40px monospace'
    ctx.textAlign='center'
    ctx.fillText(ch.toUpperCase(),32,46)
    const label=new T.Mesh(new T.PlaneGeometry(.76,.76),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true}))
    label.rotation.x=-Math.PI/2
    label.position.y=.27
    cap.add(label)
  }))
  const digits='asdf jkl;'.split('').map((k,i)=>{
    const p=caps.get(k)!.position
    const length=i===4?1.6:3
    const hand=block(p.x,1,p.z+length/2+.1,.54,.42,length,'#ffb48e',.21)
    hand.material.transparent=true
    hand.material.opacity=.48
    hand.visible=data.hands
    return {hand,p,length}
  })
  if(data.hands)for(const side of [-1,1]){
    const palm=block(side*3.5,1,4.25,4.1,.85,2.6,'#ffb48e',.4)
    palm.material.transparent=true
    palm.material.opacity=.6
    block(side*3.5,1,6,4.35,1.2,2,'#584779')
  }
  let next='',pressed='',until=0
  const start=performance.now()
  renderer.setAnimationLoop(()=>{
    const t=performance.now()
    const intro=data.motion?Math.max(0,1-(t-start)/850)**3:0
    const zoom=Math.max(1,1.56/camera.aspect)
    camera.position.set(3*intro,(9+intro*3)*zoom,6.5*zoom)
    camera.lookAt(0,0,0)
    for(const [key,cap] of caps){
      const down=pressed===key&&until>t
      cap.position.y=down?.24:.43
      cap.material.emissive.set(down?'#ffffff':next===key?'#04b884':'#000000')
    }
    digits.forEach(({hand,p,length},i)=>{
      const dest=i===finger(next)?caps.get(next)?.position??p:p
      const ease=data.motion?.28:1
      hand.position.x+=(dest.x-hand.position.x)*ease
      hand.position.z+=(dest.z+length/2+.1-hand.position.z)*ease
      hand.position.y=until>t&&finger(pressed)===i?.84:1.04
    })
    renderer.render(scene,camera)
  })
  return {
    update(k:string,ch:string){next=base(ch);pressed=base(k);until=performance.now()+135},
    dispose(){
      resize.disconnect()
      renderer.setAnimationLoop(null)
      scene.traverse(o=>{
        if(o instanceof T.Mesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}
      })
      renderer.dispose()
      renderer.forceContextLoss()
    }
  }
}
