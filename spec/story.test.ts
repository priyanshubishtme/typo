import {expect,it} from 'vitest'
import {CHAPTERS,keyProblem} from '../signal/chapters'

it('gives seven chapters with a place, a plot, dialogue, a game, a clue, a reward and a kind fail',()=>{
 expect(CHAPTERS).toHaveLength(7)
 const games=CHAPTERS.map(c=>c.game)
 expect(new Set(games).size).toBe(7)
 const speakers=new Set(['Kabir','Mira','Vela','Cook','Dot'])
 for(const c of CHAPTERS){
   expect(c.name.length).toBeGreaterThan(2)
   expect(c.place.length).toBeGreaterThan(2)
   expect(c.plot.length).toBeGreaterThan(20)
   expect(c.lines.length).toBeGreaterThanOrEqual(3)
   for(const [who,text] of c.lines){
     expect(speakers.has(who),who).toBe(true)
     expect(text.length).toBeGreaterThan(8)
   }
   expect(c.clue.label.length).toBeGreaterThan(1)
   expect(c.clue.value.length).toBeGreaterThan(1)
   expect(c.mission.reward.length).toBeGreaterThan(10)
   expect(c.mission.rewardVoice.length).toBeGreaterThan(5)
   expect(c.mission.fail.length).toBeGreaterThan(10)
   expect(c.cast.length).toBeGreaterThanOrEqual(2)
 }
})

it('keeps every practice line and mission text inside the keys taught so far',()=>{
 for(const [i,c] of CHAPTERS.entries()){
   expect(keyProblem(i,c.practice.text),`chapter ${i+1} practice: ${c.practice.text}`).toBe('')
   if(c.mission.text)expect(keyProblem(i,c.mission.text),`chapter ${i+1} mission: ${c.mission.text}`).toBe('')
   expect(c.practice.text).not.toMatch(/\s{2}/)
   expect(c.practice.text).toBe(c.practice.text.trim())
   if(c.mission.text)expect(c.mission.text).not.toMatch(/\s{2}/)
 }
 // Spot checks: chapter 1 is home row only, chapter 3 has no capitals, chapter 4 is the first with a capital.
 expect(keyProblem(0,'Mira')).not.toBe('')
 expect(keyProblem(0,'ask a lad; add salad')).toBe('')
 expect(keyProblem(2,'Take the bus')).not.toBe('')
 expect(keyProblem(2,'take the bus')).toBe('')
 expect(keyProblem(3,'Mira, can you hear me?')).toBe('')
 expect(keyProblem(3,'06:00')).not.toBe('')
 expect(keyProblem(4,'at 06:00, gate 27')).toBe('')
 expect(keyProblem(5,'link #2 @ 100% (steady)')).toBe('')
 expect(keyProblem(6,'Kabir. Thank you.')).toBe('')
})

it('keeps the clue mystery complete and in order',()=>{
 expect(CHAPTERS.map(c=>c.clue.value)).toEqual(['Mira','Island','East','Lighthouse','06:00','Channel 2','Home'])
 expect(CHAPTERS[0].clue.label).toBe('Call sign')
 expect(CHAPTERS[6].practice.seconds).toBe(120)
})
