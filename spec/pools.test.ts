import {expect,it} from 'vitest'
import {Run} from '../signal/engine'
import {POOLS,LEVELS,MODES,DURATIONS,buildTest,testName,levelProblem,durationLabel} from '../signal/pools'

it('counts a timed-out chance like a wrong key without advancing',()=>{
 const run=new Run('ab')
 run.key('a',0,true)
 run.miss(500)
 expect(run.input).toBe('a')
 expect(run.result(1000)).toMatchObject({correct:1,errors:1,raw:24})
 expect(run.key('b',900,true)).toBe(true)
 expect(run.result(1000)).toMatchObject({correct:2,errors:1})
})

it('keeps every pool entry clean printable ASCII without stray spaces',()=>{
 for(const mode of MODES){
   if(mode.id==='Custom')continue
   for(const level of LEVELS){
     const pool=POOLS[mode.id][level.id]
     expect(pool.length,`${mode.id} ${level.id}`).toBeGreaterThan(mode.id==='Paragraphs'?5:8)
     for(const line of pool){
       expect(line).toBe(line.trim())
       expect(line).not.toMatch(/\s{2}/)
       expect(/^[ -~]+$/.test(line),`${mode.id} ${level.id}: ${line}`).toBe(true)
     }
   }
 }
})

it('holds each level to its promise',()=>{
 for(const mode of ['Words','Sentences','Paragraphs','Quotes','Code'] as const){
   for(const line of POOLS[mode].Soft)expect(levelProblem(line,'Soft',mode==='Code')).toBe('')
   for(const line of POOLS[mode].Easy)expect(levelProblem(line,'Easy',mode==='Code')).toBe('')
   for(const line of POOLS[mode].Hard)expect(levelProblem(line,'Hard',mode==='Code')).toBe('')
 }
 expect(levelProblem('Bad Caps','Soft')).not.toBe('')
 expect(levelProblem('Digits 123','Easy')).not.toBe('')
 expect(levelProblem('ok text','Soft')).toBe('')
})

it('finishes sentences with a full stop, question or exclamation mark',()=>{
 for(const level of LEVELS){
   for(const line of POOLS.Sentences[level.id])expect(line).toMatch(/[.?!]["']?$/)
   for(const line of POOLS.Paragraphs[level.id]){
     for(const sentence of line.split(/(?<=[.?!])\s+/))expect(sentence).toMatch(/[.?!]["']?$/)
   }
 }
})

it('builds long enough text for every mode, level and duration',()=>{
 for(const seconds of DURATIONS){
   for(const level of LEVELS){
     const words=buildTest('Words',level.id,seconds,()=>0.5)
     expect(words.split(' ').length).toBeGreaterThan(seconds)
     const sentences=buildTest('Sentences',level.id,seconds,()=>0.5)
     expect(sentences.length).toBeGreaterThan(seconds*3)
     for(const mode of ['Words','Sentences','Paragraphs','Quotes','Code'] as const){
       expect(levelProblem(buildTest(mode,level.id,seconds,()=>0.5),level.id,mode==='Code')).toBe('')
     }
   }
 }
 expect(DURATIONS.map(durationLabel)).toEqual(['15 sec','30 sec','1 min','2 min','3 min','5 min','10 min'])
 expect(testName('Words','Soft',30)).toBe('Test · Words · Soft · 30s')
})
