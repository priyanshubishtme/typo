import {CanvasTexture,SRGBColorSpace,BoxGeometry,Mesh,MeshStandardMaterial,Group,SphereGeometry,CylinderGeometry,TorusGeometry,PointLight} from 'threepipe'
import type {StationScene} from '../legacy/src/three/station'
import {data} from './state'

// Parts are parented to joints. All measurements use model units before desk scaling.
const ink='#211a2a',cream='#fff0d4',navy='#273657',orange='#fa713d'
function part(parent:Group,shape:BoxGeometry|SphereGeometry|CylinderGeometry|TorusGeometry,color:string,x:number,y:number,z:number,lit=false){
 const mat=new MeshStandardMaterial({color,roughness:.68,emissive:lit?color:'#000000',emissiveIntensity:lit?.65:0})
 const mesh=new Mesh(shape,mat)
 mesh.position.set(x,y,z)
 parent.add(mesh)
 return mesh
}
function ball(parent:Group,color:string,x:number,y:number,z:number,w:number,h:number,d:number,lit=false){
 const obj=part(parent,new SphereGeometry(1,20,14),color,x,y,z,lit)
 obj.scale.set(w,h,d)
 return obj
}
function box(parent:Group,color:string,x:number,y:number,z:number,w:number,h:number,d:number,lit=false){
 return part(parent,new BoxGeometry(w,h,d),color,x,y,z,lit)
}
function joint(parent:Group,x:number,y:number,z=0){
 const g=new Group()
 g.position.set(x,y,z)
 parent.add(g)
 return g
}
function actor(parent:Group,name:string,x:number){
 const mira=name==='Mira',cook=name==='Cook'
 const dark=mira?'#291b26':ink
 const skin=cook?'#bf6943':mira?'#bf704c':'#cc8053'
 const coat=mira?'#e5eaf4':cook?'#cd4939':'#f4dcbf'
 const root=joint(parent,x,0)
 const torso=joint(root,0,.57)
 const head=joint(torso,0,.91,.01)
 const eyes=joint(head,0,0)
 const arms:Group[]=[]
 const suit=mira?.19:.15
 for(const s of [-1,1]){
   ball(root,mira?cream:navy,s*.165,.37,0,suit,.37,.16)
   ball(root,ink,s*.17,.105,.045,.17,.112,.23)
   const arm=joint(torso,s*.345,.55)
   arms.push(arm)
   ball(arm,coat,0,-.18,0,.128,.26,.135)
   ball(arm,mira?navy:skin,0,-.41,.05,.113,.129,.115)
   ball(arm,mira?orange:coat,0,-.31,.018,.125,.06,.136)
   ball(head,skin,s*.396,-.025,.01,.078,.106,.063)
 }
 part(torso,new CylinderGeometry(.305,.355,.58,16),coat,0,.31,0)
 ball(torso,coat,0,.58,0,.34,.125,.29)
 ball(head,skin,0,0,0,.424,.44,.40)
 ball(head,skin,0,-.075,.394,.041,.034,.037)
 for(const s of [-1,1]){
   ball(eyes,ink,s*.158,-.023,.376,.037,.061,.021)
   ball(eyes,cream,s*.151,-.006,.396,.012,.014,.007,true)
   ball(head,dark,s*.16,.081,.382,.076,.017,.013).rotation.z=-s*.11
   ball(head,'#ce6748',s*.245,-.105,.326,.057,.024,.018)
 }
 const mouth=ball(head,'#5f2531',0,-.16,.371,.077,.014,.018)
 ball(head,dark,0,.217,-.06,.465,.299,.456)
 for(let j=0;j<5;j++){
   const lock=ball(head,dark,(j-2)*.147,.255+Math.sin(j)*.04,.265,.169,.125,.146)
   lock.rotation.z=(j-2)*.25
 }
 if(mira){
   // Open-faced pressure helmet, segmented comms units, backpack and harness.
   ball(head,cream,0,.02,-.164,.601,.621,.49)
   part(head,new TorusGeometry(.517,.077,10,40),navy,0,.027,.12)
   part(head,new TorusGeometry(.573,.041,10,40),cream,0,.027,.117)
   for(const s of [-1,1]){
     box(head,navy,s*.571,.004,.041,.146,.317,.31)
     box(head,orange,s*.592,.01,.206,.079,.18,.023,true)
     box(torso,navy,s*.18,.42,.285,.067,.42,.07)
   }
   box(torso,navy,0,.43,-.309,.82,.72,.34)
   box(torso,navy,0,.28,.331,.43,.26,.095)
   for(let j=0;j<3;j++)box(torso,[orange,'#37ffb4',cream][j],(j-1)*.112,.31,.385,.063,.062,.018,true)
 }else if(cook){
   for(const s of [-1,1])ball(head,ink,s*.072,-.124,.388,.104,.04,.03).rotation.z=-s*.29
   part(head,new CylinderGeometry(.43,.408,.26,24),cream,0,.416,0)
   for(let j=-1;j<2;j++)ball(head,cream,j*.239,.574,0,.244,.192,.39)
   box(torso,cream,0,.24,.308,.46,.46,.05)
 }else{
   box(torso,navy,0,.335,.329,.095,.52,.041)
   box(torso,navy,0,.556,.329,.114,.114,.09).rotation.z=.78
   box(torso,'#47629c',.197,.417,.277,.135,.099,.051)
   for(const s of [-1,1]){
     part(head,new TorusGeometry(.123,.011,6,24),ink,s*.153,-.015,.409)
     ball(head,dark,s*.38,.134,.11,.06,.154,.088)
   }
   box(head,ink,0,.001,.412,.077,.02,.018)
 }
 return {name,root,update(t:number,focus:boolean,talking:boolean){
   torso.position.y=.57+.014*Math.sin(t*2.3+x*6)+(mira?.039*Math.sin(t*1.6):0)
   head.rotation.y=(x<0?1:-1)*(focus?.1:.48)+.052*Math.sin(t*1.7)
   head.rotation.z=.043*Math.sin(t*1.63+x)
   head.rotation.x=talking?.047*Math.sin(t*8):.02
   eyes.scale.y=(t+x+5)%3.85<.115?.09:1
   mouth.scale.y=talking?.022+.032*Math.abs(Math.sin(t*14)):.012
   arms.forEach((a,i)=>{
     const lift=focus&&i===(x<0?1:0)
     a.rotation.z=(i?1:-1)*(lift?.96+.14*Math.sin(t*4):.15)
     a.rotation.x=lift?-.87:-.1
   })
 }}
}
export function cast(station:StationScene){
 const group=new Group()
 group.position.set(0,.622,-.038)
 group.scale.setScalar(.355)
 station.viewer.scene.addObject(group)
 const actors=[actor(group,'Kabir',-.97),actor(group,'Mira',.97),actor(group,'Cook',.97)]
 const cat=joint(group,-.14,0,.28)
 ball(cat,ink,0,.2,0,.26,.18,.16)
 ball(cat,ink,.126,.399,0,.175,.158,.164)
 const tail=joint(cat,-.215,.17)
 ball(tail,ink,-.05,.128,0,.042,.192,.047)
 for(const s of [-1,1]){
   part(cat,new CylinderGeometry(.001,.079,.16,4),ink,.126+s*.116,.535,0)
   ball(cat,'#ffb948',.126+s*.071,.405,.148,.021,.031,.017,true)
 }
 // Miniature sets assemble on the desk as the memories become readable.
 const sets=Array.from({length:7},()=>joint(group,0,0,-.15))
 const sign=(g:Group,text:string,x:number,y:number)=>{
   const board=box(g,navy,x,y,0,.92,.37,.065)
   board.name=text
   const canvas=document.createElement('canvas')
   canvas.width=256
   canvas.height=96
   const ctx=canvas.getContext('2d')!
   ctx.fillStyle='#1b2135'
   ctx.fillRect(0,0,256,96)
   ctx.font='bold 42px monospace'
   ctx.fillStyle='#ffc974'
   ctx.textAlign='center'
   ctx.fillText(text,128,62)
   const texture=new CanvasTexture(canvas)
   texture.colorSpace=SRGBColorSpace
   board.material.color.set('#ffffff')
   board.material.map=texture
   board.material.emissiveMap=texture
   board.material.emissive.set('#ffffff')
   board.material.emissiveIntensity=.8
 }
 // Office filing drawers, radio mast, bus stop, counter, island, orbit and tower.
 for(let i=0;i<3;i++){
   box(sets[0],navy,1.96,.25+i*.45,0,.61,.44,.5)
   box(sets[0],cream,1.96,.25+i*.45,.26,.2,.04,.04)
 }
 sign(sets[0],'18:00',1.96,1.57)
 for(const s of [-1,1]){
   box(sets[1],navy,2+s*.12,.72,0,.04,1.46,.04)
   ball(sets[1],orange,2+s*.12,1.48,0,.06,.06,.06,true)
 }
 sign(sets[1],'RX 02',2,1)
 box(sets[2],navy,2,.92,0,.06,1.84,.06)
 sign(sets[2],'9 EAST',2,1.73)
 box(sets[2],'#ac5438',-.05,.47,-.1,1.22,.11,.4)
 for(const x of [-.54,.44])box(sets[2],navy,x,.23,-.1,.074,.46,.27)
 box(sets[3],'#a44635',1.2,.33,.66,1.84,.66,.37)
 box(sets[3],cream,1.2,.68,.66,1.91,.068,.4)
 for(const x of [.6,1.82])part(sets[3],new CylinderGeometry(.105,.09,.19,14),cream,x,.8,.65)
 sign(sets[3],'DINER',1.98,1.72)
 ball(sets[4],'#28728c',1.99,.52,0,.46,.46,.46)
 ball(sets[4],'#42b284',1.88,.68,.32,.24,.2,.105)
 sign(sets[4],'200 KM',1.99,1.4)
 const satellite=joint(sets[5],1.94,1.33)
 box(satellite,cream,0,0,0,.29,.29,.29)
 for(const s of [-1,1])box(satellite,'#4073ca',s*.36,0,0,.4,.19,.08)
 part(sets[6],new CylinderGeometry(.15,.28,1.43,12),cream,2,.72,0)
 for(const h of [.48,.99])part(sets[6],new CylinderGeometry(.26-h*.08,.28-h*.08,.17,12),orange,2,h,0)
 const beam=ball(sets[6],'#ffd568',2,1.6,0,.16,.19,.16,true)
 part(sets[6],new CylinderGeometry(0,.26,.26,12),orange,2,1.88,0)
 const glow=new PointLight('#ffd8bb',.31,2)
 glow.position.set(0,.98,.73)
 group.add(glow)
 const pads=[-1,1].map(s=>part(group,new CylinderGeometry(.53,.56,.045,32),s<0?'#ffa05a':'#44ffcc',s*.97,.017,0,true))
 let speaker='',chapter=-1,speaking=false
 group.visible=false
 function animate(){
   if(!group.visible)return
   const t=data.motion?performance.now()/1000:1
   for(const a of actors){
     a.root.visible=a.name==='Kabir'||(chapter===3?a.name==='Cook':a.name==='Mira')
     a.update(t,speaker===a.name,speaking&&speaker===a.name&&data.motion)
   }
   station.setVelaSpeaking(speaking&&speaker==='Vela')
   satellite.rotation.z=t*.58
   satellite.position.y=1.32+Math.sin(t)*.14
   beam.material.emissiveIntensity=1.05+.95*Math.sin(t*3)
   tail.rotation.z=.44+.45*Math.sin(t*2.5)
   pads.forEach((pad,i)=>pad.material.emissiveIntensity=(speaker==='Kabir'?i===0:i===1)?1.1:.06)
 }
 station.viewer.addEventListener('preFrame' as never,animate as never)
 return {
   show(i:number){chapter=i;group.visible=i>=0;sets.forEach((s,j)=>s.visible=j===i);animate()},
   speak(name:string,on:boolean){speaker=name;speaking=on;station.setVelaSpeaking(name==='Vela'&&on)}
 }
}
