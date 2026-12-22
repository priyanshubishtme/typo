import {it,expect} from 'vitest'
import {deliveries} from '../signal/arcade/deliveries'
import {challenge} from '../signal/arcade/rounds'

it('reverses cargo on backspace and remembers errors on the closing space',()=>{
 const count=deliveries('Goa Rio Agra Lima ')
 const misses=new Set([7])
 expect(count(4,misses)).toEqual({total:1,chain:1})
 expect(count(8,misses)).toEqual({total:1,chain:0})
 expect(count(18,misses)).toEqual({total:3,chain:2})
 expect(count(3,misses)).toEqual({total:0,chain:0})
 expect(count(18,misses)).toEqual({total:3,chain:2})
})
it('gives a full round of city targets with harder dispatch codes',()=>{
 const easy=challenge(6,1,120,{})
 const hard=challenge(6,9,300,{})
 expect(easy.text.split(' ').slice(0,20).every(t=>/^[A-Z][a-z]+$/.test(t))).toBe(true)
 expect(hard.text.length).toBeGreaterThanOrEqual(9000)
 expect(hard.text).toMatch(/[A-Z][a-z]+-\d\d/)
 expect(hard.required).toBeGreaterThan(easy.required)
})
