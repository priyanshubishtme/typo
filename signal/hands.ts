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
 const surface=new MeshStandardMaterial({color:skin,roughness:.9,transparent:true,opacity:.58,depthWrite:false})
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
 let force=0,correct=true
 return {
   name,
   reach:(goal:Vector3|null,dt:number,shift:number,forward:number,guide:boolean)=>{
     force=Math.max(0,force-dt*6)
     const focus=!!goal
     aim.copy(goal??rest)
     aim.x-=shift*(focus?1:.36)
     aim.z-=forward*(focus?1:.29)
     aim.y+=force*-.035
     tip.lerp(aim,1-Math.exp(-28*dt))
     const rings:Ring[]=[]
     for(let i=0;i<dims.length;i++){
       const t=i/(dims.length-1)
       const arc=Math.sin(t*Math.PI)
       const lift=thumb?.005:.051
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
     surface.opacity=focus?.96:.75
   },
   tap:(ok:boolean)=>{force=1;correct=ok}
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
 private pressed:FingerId|null=null
 private hit=new Vector3()
 private ttl=0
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
   if(pos){
     this.pressed=f
     this.hit.set(pos.x,.06,pos.z+.018)
     this.ttl=.105
     this.restTime=0
   }
   for(const h of this.hands)for(const d of h.digits)if(d.name===f)d.tap(ok)
 }
 setVisible(b:boolean){this.group.visible=b}
 setGuide(b:boolean){this.guide=b}
 update(dt:number){
   if(!this.group.visible||this.restTime>1)return
   this.restTime+=Math.min(.05,dt)
   this.ttl=Math.max(0,this.ttl-dt)
   for(const h of this.hands){
     const assist=!this.ttl&&this.assistant?.startsWith(h.side<0?'l':'r')
     const active=this.ttl?this.pressed:assist?this.assistant:this.active
     const goal=this.ttl?this.hit:assist?this.modifier:this.point
     const chosen=h.digits.some(d=>d.name===active)&&(active!=='th'||h.side===-1)
     const reach=chosen?Math.min(0,goal.z*.56):0
     const dx=chosen?(goal.x-h.center)*.24:0
     h.body.position.x+=(dx-h.body.position.x)*(1-Math.exp(-dt*15))
     h.body.position.z+=(reach-h.body.position.z)*(1-Math.exp(-dt*15))
     for(const d of h.digits)d.reach(chosen&&active===d.name?goal:null,dt,h.body.position.x,h.body.position.z,this.guide)
   }
 }
}
