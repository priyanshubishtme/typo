import {it,expect} from 'vitest'
import {plan} from '../signal/coach'
import {Run} from '../signal/engine'
it('coaches errors even after the user corrects them',()=>{
 const run=new Run('day')
 ;['s','Backspace','d','a','y'].forEach((key,i)=>run.key(key,i*160))
 expect(plan(run.stats).name).toBe('Key · d')
 expect(plan(run.stats).prompt).toContain('d')
})
it('uses repeated clean pairs and ignores one-off stalls',()=>{
 const run=new Run('abababz')
 ;[...'abababz'].forEach((key,i)=>run.key(key,i===6?2100:i*200))
 expect(plan(run.stats).name).toBe('Pair · ab')
 expect(plan({}).name).toBe('Even spacing')
})
it('practises space without leading or repeated blanks',()=>{
 const run=new Run(' ')
 run.key('a',0)
 expect(plan(run.stats).prompt).toBe('a blue sky a calm sea a blue sky a calm sea')
})
