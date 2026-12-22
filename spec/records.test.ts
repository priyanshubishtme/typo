import {it,expect} from 'vitest'
import {validEntry,validMedia,cleanStats} from '../signal/records'
import {Run} from '../signal/engine'
import {MediaSession} from '../signal/media-session'

it('preserves corrected runs and rejects damaged graph data',()=>{
 const r=new Run('ab')
 r.key('x',10);r.key('Backspace',20);r.key('a',50);r.key('b',80)
 const record={...r.result(1200),score:15,date:Date.now(),name:'Test'}
 expect(validEntry(record)).toBe(true)
 expect(record.accuracy).toBeCloseTo(66.67)
 expect(record.correct/(record.correct+record.incorrect)).toBe(1)
 expect(validEntry({...record,pace:[NaN]})).toBe(false)
 expect(validEntry({...record,series:[Infinity]})).toBe(false)
 expect(cleanStats({...r.stats,broken:r.stats.a})).toEqual(r.stats)
})
it('keeps ungraded media reports and rejects invalid values',()=>{
 const session=new MediaSession([])
 session.key(0,'z',0,10)
 const row={...session.report(1020),run:'one',name:'My media',date:123}
 expect(validMedia(row)).toBe(true)
 expect(validMedia({...row,hits:-1})).toBe(false)
})
