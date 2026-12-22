import {BufferGeometry,BufferAttribute,Color,Group,Mesh,MeshStandardMaterial,Vector3,SphereGeometry} from 'threepipe'
import {FINGERS,shiftSideForChar,type FingerId} from '../legacy/src/engine/keyboard'
import {keyLocalPosition} from '../legacy/src/three/keyboard3d'

// A continuous skin over a tapered palm and individual bent fingers.
// Coordinates are in keyboard space. Along +Z is towards the player.
type Ring=[number,number,number,number,number]
function loft(parent:Group,n:number,material:MeshStandardMaterial){
 const slices=14
 const geo=new BufferGeometry()
 const attr=new BufferAttribute(new Float32Array(n*slices*3),3)
 const indices=[]
 for(let row=0;row<n-1;row++)for(let j=0;j<slices;j++){
   const a=row*slices+j,b=row*slices+(j+1)%slices
   indices.push(a,b,a+slices,b,b+slices,a+slices)
 }
 geo.setIndex(indices)
 geo.setAttribute('position',attr)
 const surface=new Mesh(geo,material)
 surface.frustumCulled=false
 parent.add(surface)
 return (rings:Ring[])=>{
   for(let row=0;row<n;row++){
     const [x,y,z,w,h]=rings[row]
     const before=rings[Math.max(0,row-1)],after=rings[Math.min(n-1,row+1)]
     const yaw=Math.atan2(after[0]-before[0],after[2]-before[2])
     for(let i=0;i<slices;i++){
       const angle=i*2*Math.PI/slices
       const a=w*Math.cos(angle)
       attr.setXYZ(row*slices+i,x+a*Math.cos(yaw),y+h*Math.sin(angle),z-a*Math.sin(yaw))
     }
   }
   attr.needsUpdate=true
   geo.computeVertexNormals()
 }
}
function shell(root:Group,color:string,rows:Ring[]){
 loft(root,rows.length,new MeshStandardMaterial({color,roughness:.81}))(rows)
}
const skin='#e5a27b'
const dims=[.12,.46,.79,.95,1,.98,.91,.96,.98,1,.95,.95,1]
function digit(hand:Group,name:FingerId,home:string,x:number,y:number,z:number,width:number){
 const thumb=name==='th'
 const surface=new MeshStandardMaterial({color:skin,roughness:.9,transparent:false})
 const updateSkin=loft(hand,dims.length,surface)
 const tint=new Color(FINGERS[name].color)
 const nail=new Mesh(new SphereGeometry(1,10,8),new MeshStandardMaterial({color:'#efbe99',roughness:.55}))
 nail.scale.set(width*.59,.006,width*.74)
 hand.add(nail)
 const pos=keyLocalPosition(home)!
 const rest=new Vector3(thumb?x*.39:pos.x,.067,thumb?.185:pos.z+.039)
 const tip=rest.clone()
 const start=new Vector3(x,y,z)
 const aim=rest.clone()
 const velocity=new Vector3()
 const hit=new Vector3()
 let pressed=0,force=0,correct=true
 return {
   name,rest,hit,
   get pressing(){return pressed>0},
   reach:(goal:Vector3|null,dt:number,shift:number,forward:number,guide:boolean)=>{
     const down=pressed>0
     pressed=Math.max(0,pressed-dt)
     force=Math.max(0,force-dt*6)
     const focus=down||!!goal
     aim.copy(down?hit:goal??rest)
     aim.x-=shift*(focus?1:.36)
     aim.z-=forward*(focus?1:.29)
     if(down)aim.y-=.022*Math.sin(Math.PI*pressed/.095)
     // Critically damped spring, keeping velocity across target changes.
     const omega=down?55:30
     const decay=Math.exp(-omega*dt)
     for(const axis of ['x','y','z'] as const){
       const dist=tip[axis]-aim[axis]
       const slope=velocity[axis]+omega*dist
       tip[axis]=aim[axis]+(dist+slope*dt)*decay
       velocity[axis]=(velocity[axis]-slope*omega*dt)*decay
     }
     const clearance=Math.min(.024,Math.hypot(velocity.x,velocity.z)*.012)
     const rings:Ring[]=[]
     for(let i=0;i<dims.length;i++){
       const t=i/(dims.length-1)
       const arc=Math.sin(t*Math.PI)
       const lift=(thumb?.005:.048)+clearance
       const bend=t*t*(3-2*t)
       rings.push([
         tip.x+(start.x-tip.x)*bend,
         tip.y+(start.y-tip.y)*t+lift*arc,
         tip.z+(start.z-tip.z)*t,
         width*dims[i],width*dims[i]*.88
       ])
     }
     updateSkin(rings)
     nail.position.set(rings[3][0],rings[3][1]+width*.77,rings[3][2])
     nail.rotation.x=-.47
     nail.material.color.set('#f4c0ac')
     if(guide)nail.material.color.lerp(tint,focus?1:.42)
     nail.material.emissive.copy(tint)
     nail.material.emissiveIntensity=focus?.47:0
     if(force>0){
       nail.material.emissive.set(correct?'#37ffac':'#ff3c38')
       nail.material.emissiveIntensity=force
     }
     const turn=Math.atan2(start.x-tip.x,Math.max(.01,start.z-tip.z))*.45
     nail.rotation.y+=(turn-nail.rotation.y)*(1-Math.exp(-dt*23))
   },
   tap:(ok:boolean,x:number,z:number)=>{
     hit.set(thumb?rest.x:x,.062,z+.018)
     pressed=.095
     force=1
     correct=ok
   }
 }
}
function model(parent:Group,side:number){
 const body=new Group()
 parent.add(body)
 const center=side<0?-.241:.232
 const parts=side<0?['a','s','d','f']:['j','k','l',';']
 const names:FingerId[]=side<0?['l1','l2','l3','l4']:['r4','r3','r2','r1']
 shell(body,skin,[
   [center,.124,.139,0,0],
   [center,.127,.169,.119,.028],
   [center,.128,.201,.144,.043],
   [center,.121,.235,.146,.05],
   [center,.112,.27,.137,.055],
   [center+side*.009,.106,.317,.113,.052],
   [center+side*.016,.091,.368,.093,.051],
   [center+side*.024,.086,.439,.086,.05]
 ])
 shell(body,'#ede4d2',[
   [center+side*.014,.095,.329,.102,.056],
   [center+side*.016,.095,.34,.119,.069],
   [center+side*.022,.086,.402,.128,.072],
   [center+side*.028,.081,.41,.117,.065]
 ])
 shell(body,'#344843',[
   [center+side*.025,.08,.39,.115,.061],
   [center+side*.035,.075,.419,.14,.075],
   [center+side*.056,.055,.49,.143,.086],
   [center+side*.15,.015,.79,.169,.105]
 ])
 const digits=parts.map((home,i)=>digit(body,names[i],home,center+(i-1.5)*.067,.132,.203+([.028,.002,0,.014][side<0?i:3-i]),.0285))
 digits.push(digit(body,'th','Space',center-side*.098,.097,.268,.034))
 return {body,digits,center,side}
}
export class Hands3D{
 readonly group=new Group()
 private hands=[model(this.group,-1),model(this.group,1)]
 private guide=true
 private active:FingerId|null=null
 private point=new Vector3()
 private assistant:FingerId|null=null
 private modifier=new Vector3()
 private restTime=0
 private reduced=false
 setReduced(b:boolean){this.reduced=b}
 setExpectedFinger(k:FingerId|null,p?:{x:number,z:number}|null,ch=''){
   const shift=shiftSideForChar(ch)
   this.assistant=shift?(shift==='ShiftLeft'?'l1':'r1'):null
   const other=shift&&keyLocalPosition(shift)
   if(other)this.modifier.set(other.x,.067,other.z+.016)
   this.restTime=0
   this.active=k
   if(p)this.point.set(p.x,.071,p.z+.018)
 }
 tap(f:FingerId,ok:boolean,id?:string){
   const pos=id?keyLocalPosition(id):null
   if(!pos||this.reduced)return
   this.restTime=0
   for(const h of this.hands)for(const d of h.digits){
     if(d.name===f&&(f!=='th'||h.side<0))d.tap(ok,pos.x,pos.z)
   }
 }
 setVisible(b:boolean){this.group.visible=b}
 setGuide(b:boolean){this.guide=b}
 update(dt:number){
   if(!this.group.visible||this.restTime>1)return
   this.restTime+=Math.min(.05,dt)
   dt=this.reduced?1:Math.min(dt,.045)
   for(const h of this.hands){
     const assist=this.assistant?.startsWith(h.side<0?'l':'r')
     const active=assist?this.assistant:this.active
     const goal=assist?this.modifier:this.point
     const next=h.digits.find(d=>d.name===active&&(active!=='th'||h.side<0))
     const pressed=h.digits.find(d=>d.pressing)
     const digit=pressed??next
     const aim=pressed?pressed.hit:goal
     const reach=digit?Math.min(.044,(aim.z-digit.rest.z)*.5):0
     const dx=digit&&digit.name!=='th'?(aim.x-digit.rest.x)*.54:0
     const ease=1-Math.exp(-dt*13)
     h.body.position.x+=(dx-h.body.position.x)*ease
     h.body.position.z+=(reach-h.body.position.z)*ease
     // Lift the wrist for the number row, then roll back into the resting pose.
     h.body.position.y+=(-Math.min(0,reach)*.21-h.body.position.y)*ease
     h.body.rotation.x+=(-reach*.48-h.body.rotation.x)*ease
     h.body.rotation.z+=(-dx*.45-h.body.rotation.z)*ease
     for(const d of h.digits)d.reach(d===next?(active==='th'?d.rest:goal):null,dt,h.body.position.x,h.body.position.z,this.guide)
   }
 }
}
