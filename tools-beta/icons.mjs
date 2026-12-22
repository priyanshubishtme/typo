// Rasterize Veyra's geometric V mark without adding a build-time dependency.
import {writeFileSync} from 'node:fs'
import {deflateSync,crc32} from 'node:zlib'
const int=v=>{const b=Buffer.alloc(4);b.writeUInt32BE(v);return b}
function chunk(tag,bytes){
 const body=Buffer.concat([Buffer.from(tag),bytes])
 return Buffer.concat([int(bytes.length),body,int(crc32(body))])
}
export function icons(folder){
 for(const n of [192,512]){
   const row=n*4+1,pixels=Buffer.alloc(row*n)
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){
     const x=Math.abs(2*i/n-1), y=j/n
     const offset=row*j+4*i+1
     const mark=(y>.24&&y<.81&&Math.abs(x-(.791-y)*.94-.07)<.115)||(y>.24&&x<(.425-y)*.92)
     pixels[offset]=mark?255:Math.round(118-y*49)
     pixels[offset+1]=mark?255:Math.round(88-y*50)
     pixels[offset+2]=mark?255:Math.round(255-y*51)
     pixels[offset+3]=Math.hypot(Math.max(0,x-.56),Math.max(0,Math.abs(y*2-1)-.56))<.44?255:0
   }
   const header=Buffer.concat([int(n),int(n),Buffer.from([8,6,0,0,0])])
   writeFileSync(folder+'/veyra-'+n+'.png',Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',header),chunk('IDAT',deflateSync(pixels)),chunk('IEND',Buffer.alloc(0))]))
 }
}
