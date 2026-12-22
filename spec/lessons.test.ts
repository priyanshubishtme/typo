import {expect,it} from 'vitest'
import {LESSONS,UNITS,LESSON_COUNT,UNIT_COUNT,LESSONS_PER_UNIT,TAUGHT} from '../signal/lessons'

it('builds seven units with six lessons each and one repair run per unit',()=>{
 expect(UNIT_COUNT).toBe(7)
 expect(LESSONS).toHaveLength(LESSON_COUNT)
 expect(LESSON_COUNT).toBe(7*LESSONS_PER_UNIT)
 for(let u=0;u<7;u++){
  const unit=LESSONS.filter(l=>l.unit===u)
  expect(unit).toHaveLength(6)
  expect(unit.filter(l=>l.repair)).toHaveLength(1)
  expect(unit[5].repair).toBe(true)
  expect(unit[5].name).toMatch(/^Repair: /)
  expect(UNITS[u].name.length).toBeGreaterThan(2)
 }
})

it('keeps every lesson text inside the keys taught in its unit',()=>{
 for(const l of LESSONS){
  expect(l.text.length,`lesson ${l.index} too short`).toBeGreaterThan(24)
  expect(TAUGHT[l.unit].test(l.text),`lesson ${l.index} (${l.name}): ${l.text}`).toBe(true)
  expect(l.text).not.toMatch(/\s{2}/)
  expect(l.text).toBe(l.text.trim())
  expect(/^[ -~]+$/.test(l.text)).toBe(true)
 }
})
