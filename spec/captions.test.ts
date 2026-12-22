import {expect,it} from 'vitest'
import {captions,targetAt,lineScore,lrc} from '../signal/captions'
it('follows LRC repeats, seeks and line boundaries',()=>{
 const cues=captions('[00:01.25][00:08] go\n[00:04.5] now',10)
 expect(cues.map(c=>c.start)).toEqual([1.25,4.5,8])
 expect([0,4.5,9,10,2].map(t=>targetAt(cues,t))).toEqual([-1,1,2,-1,0])
 expect(captions(lrc(cues),10)).toEqual(cues)
 expect(lineScore('normal','norx')).toBe(3)
})
it('preserves pauses in VTT and SRT',()=>{
 const c=captions('WEBVTT\n\n00:00.000 --> 00:02.000\n<b>we</b>\ngo\n\n2\n00:00:03,100 --> 00:00:06,000\nback',6)
 expect(c[0].text).toBe('we go')
 expect(targetAt(c,2.1)).toBe(-1)
 expect(targetAt(c,3.2)).toBe(1)
 expect(captions('a\nb',10)[1].start).toBe(5)
})
