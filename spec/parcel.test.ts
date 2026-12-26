import {describe,it,expect} from 'vitest'
import {routes,traceRoute} from '../signal/parcel'

const solutions=[
 'east(4) north(4)',
 'south(3) east(4) south(1)',
 'west(1) north(4) west(3)',
 'east(3) south(2) west(1) south(2) west(2)',
 'south(1) west(1) south(1) west(1) south(1) west(1) south(1) west(1)',
 'north(4) east(4) south(2) west(2)'
]
describe('Drone lab',()=>{
 routes.forEach((m,id)=>it('delivers to '+m.name+' within its line budget',()=>{
   const result=traceRoute(id,solutions[id].split(' ').join('\r\n'))
   expect(result.ok).toBe(true)
   expect(result.path[0]).toBe(m.start)
   expect(result.path.at(-1)).toBe(m.end)
   for(const cell of result.path)expect(m.blocks).not.toContain(cell)
 }))
 it('rejects invalid steps, excess lines, unknown commands and off-grid moves',()=>{
   for(const move of ['north(0)','east(5)','east(-2)','east(3.5)','east(2);north(3)','turn(1)','east(1)\neast(3)\nnorth(4)','west(1)','south(1)','east(4)\neast(1)']){
     expect(traceRoute(0,move).ok).toBe(false)
   }
 })
 it('checks every intervening square and shows the last safe cell',()=>{
   const blocked=traceRoute(0,'north(4)')
   expect(blocked.path).toEqual([20,15,10])
   expect(blocked.message).toContain('Blocked')
   expect(traceRoute(0,'east(3)').ok).toBe(false)
 })
})
