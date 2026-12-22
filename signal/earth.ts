import {CanvasTexture,Group,Mesh,SphereGeometry,MeshBasicMaterial,SRGBColorSpace} from 'threepipe'
import {surface,dice} from './landscape'

// Hand-plotted equirectangular silhouettes. The two spheres rotate independently.
export function earth(parent:Group){
 const map=surface(512,256),clouds=surface(512,256),random=dice(91)
 map.fillStyle='#305684'
 map.fillRect(0,0,512,256)
 const areas=[
  '18,41 83,23 139,42 163,74 117,100 111,134 67,103 55,65 9,63',
  '108,127 151,138 177,157 141,198 126,231 112,175 99,149',
  '181,17 224,23 189,62 156,29',
  '226,101 253,76 291,84 309,124 330,126 303,155 282,184 271,181 259,144 223,131',
  '232,66 271,37 369,18 472,37 485,63 429,57 409,87 371,113 383,141 358,128 345,102 328,131 310,97 287,113 279,83 264,67 224,82',
  '407,163 440,148 468,178 452,203 435,188 401,192',
  '0,239 68,226 166,239 284,220 345,236 463,228 512,240 512,256 0,256'
 ]
 for(const points of areas){
   map.beginPath()
   for(const pt of points.split(' ')){
     const [x,y]=pt.split(',').map(Number)
     map.lineTo(x,y)
   }
   map.closePath()
   map.fillStyle='#85a68f';map.fill()
   map.save();map.clip()
   for(let i=0;i<1600;i++){
     const y=random()*256
     map.fillStyle=y<43||y>219?'#e1eded':y>80&&y<119?'#dfb477':'#4f836d'
     map.fillRect(random()*512,y,random()*23,random()*8)
   }
   map.restore()
 }
 for(let i=0;i<390;i++){
   const x=512*random(),y=256*random()
   for(let j=0;j<21;j++){
     clouds.fillStyle='rgba(255,244,222,.23)'
     clouds.fillRect(x+j,y+Math.sin(x+j*.14)*3+random()*6,random()*5,1)
   }
 }
 function globe(c:CanvasRenderingContext2D,r:number){
   const texture=new CanvasTexture(c.canvas)
   texture.colorSpace=SRGBColorSpace
   const mesh=new Mesh(new SphereGeometry(r,48,28),new MeshBasicMaterial({map:texture,transparent:r>.6,toneMapped:false}))
   mesh.position.set(1.04,2.12,-3.59)
   mesh.rotation.z=.24
   parent.add(mesh)
   return mesh
 }
 const planet=globe(map,.6),weather=globe(clouds,.612)
 const shade=new Mesh(new SphereGeometry(.618,48,28),new MeshBasicMaterial({transparent:true}))
 shade.material.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 eyeNormal;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\neyeNormal = normalMatrix * normal;')
   shader.fragmentShader='varying vec3 eyeNormal;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 n=normalize(eyeNormal);
     float rim=pow(1.-max(0.,n.z),2.);
     float dark=smoothstep(-.3,.7,dot(n,vec3(.65,-.75,.15)));
     gl_FragColor=vec4(mix(vec3(.009,.004,.025),vec3(.57,.78,1.),rim),max(rim,.94*dark));`)
 }
 shade.renderOrder=2
 shade.position.copy(planet.position)
 parent.add(shade)
 return (t:number)=>{
   planet.rotation.y=t*.055
   weather.rotation.y=t*.071
 }
}
