import {describe,it,expect} from 'vitest'
import {Delivery,moodAt,poses,pulse} from '../signal/performance'
import {chapters} from '../signal/transcript'

describe('Character timing',()=>{
 it('holds at a word boundary and resumes on the next spoken word',()=>{
   const d=new Delivery()
   d.begin('a papa',0)
   d.word(0,500)
   expect(d.sample(500)[0]).toBe(1)
   expect(d.sample(900)[0]).toBe(0)
   d.word(2,1200)
   expect(d.sample(1200)[0]).toBe(0)
   expect(d.sample(1268)[0]).toBe(1)
   d.end()
   d.word(3,1400)
   expect(d.sample(1400)).toEqual([0,1])
 })
 it('keeps silent dialogue moving and distinguishes rounded and wide vowels',()=>{
   const d=new Delivery()
   d.begin('ouEi',100)
   expect(d.sample(100)[1]).toBeLessThan(d.sample(236)[1])
   expect(d.sample(800)[0]).toBe(0)
 })
 it('starts and releases a gesture without overshoot',()=>{
   expect([0,1,2,4,6].map(t=>pulse(t,1,1,2))).toEqual([0,0,1,0,0])
   chapters.forEach((c,i)=>c.lines.forEach((_,j)=>expect(poses[moodAt(i,j)]).toHaveLength(5)))
   expect(moodAt(4,0)).toBe('regret')
   expect(moodAt(6,1)).toBe('relief')
 })
})
