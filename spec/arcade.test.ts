import {expect,it} from 'vitest'
import {makeGrid} from '../signal/arcade'

it('builds a real 4x4 sudoku whose blanks have one answer',()=>{
 let seed=7
 const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
 for(let lv=1;lv<=9;lv++)for(let n=0;n<8;n++){
   const b=makeGrid(lv,rnd)
   expect(b.blanks.length).toBe(lv>=6?6:5)
   for(let i=0;i<4;i++){
     expect(new Set(b.grid[i]).size).toBe(4)
     expect(new Set(b.grid.map(r=>r[i])).size).toBe(4)
   }
   for(const br of [0,2])for(const bc of [0,2]){
     const box=new Set<number>()
     for(let a=0;a<2;a++)for(let c=0;c<2;c++)box.add(b.grid[br+a][bc+c])
     expect(box.size).toBe(4)
   }
   expect([...b.blanks].sort((x,y)=>x-y)).toEqual(b.blanks)
   expect(b.text).toBe(b.blanks.map(i=>String(b.grid[Math.floor(i/4)][i%4])).join(''))
   expect(b.text).toMatch(/^[1-4]+$/)
 }
})

