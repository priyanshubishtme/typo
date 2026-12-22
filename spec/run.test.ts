import {expect,it} from 'vitest'
import {Run,analyze,base} from '../signal/engine'
it('credits only complete correct words and their spaces',()=>{
 const r=new Run('star '.repeat(66))
 for(const k of 'star '.repeat(60)+'stxr '.repeat(6))r.key(k,100)
 expect(r.result(60000)).toMatchObject({wpm:60,raw:66,correct:324,errors:6})
})
it('retains corrected errors and excludes corrections from pair timings',()=>{
 const r=new Run('signal')
 ;['x','Backspace',...'signal'].forEach((k,i)=>r.key(k,i*150))
 expect(r.result(1000).accuracy.toFixed(1)).toBe('85.7')
 expect(analyze(r.stats).pairs).toHaveLength(5)
 expect(base('?')).toBe('/')
})
it('counts idle seconds and rejects partial words',()=>{
 const r=new Run('signal')
 r.key('s',0)
 expect(r.result(2000).consistency).toBeLessThan(20)
 expect(r.result(2000).wpm).toBe(0)
})
it('does not advance past a wrong guided key',()=>{
 const run=new Run('ab')
 run.key('a',0,true)
 run.key('z',300,true)
 expect(run.input).toBe('a')
 run.key('b',400,true)
 expect(run.result(1000)).toMatchObject({correct:2,incorrect:0,errors:1,raw:36,wpm:24})
})
it('separates clean pairs from pauses and keeps the previous key',()=>{
 const run=new Run('abac')
 ;[0,250,500,4000].forEach((time,i)=>run.key('abac'[i],time))
 expect(analyze(run.stats).pairs.map(p=>p.key).sort()).toEqual(['ab','ba'])
 expect(analyze(run.stats).weak).toEqual([])
})
it('uses the requested consistency curve and population variance',()=>{
 const run=new Run('abcd')
 ;[0,300,400,1200].forEach((time,i)=>run.key('abcd'[i],time))
 const c=.5
 expect(run.result(2000).consistency).toBeCloseTo(100*(1-Math.tanh(c+c**3/3+c**5/5)))
})
it('exposes live totals and weak keys while preserving word credit after correction',()=>{
 const run=new Run('a cat')
 ;['a',' ','x','Backspace','c','a','t'].forEach((key,i)=>run.key(key,i*150))
 expect(run.result(60000)).toMatchObject({correct:5,incorrect:0,errors:1,wpm:1,raw:1.2})
 expect(analyze(run.stats).weak).toEqual(['c'])
})
it('rewinds word boundaries across multiple corrections',()=>{
 const r=new Run('one two three')
 let t=0
 for(const k of [...'one tx','Backspace','Backspace','Backspace',...' two three'])r.key(k,t+=100)
 expect(r.result(60000)).toMatchObject({correct:13,errors:1,wpm:2.6,raw:3.2,mistakes:[[0,1]]})
})
it('counts attempts and idle intervals for a full five minutes',()=>{
 const r=new Run('wave '.repeat(300))
 for(let i=0;i<1500;i++)r.key(r.target[i],i*200)
 expect(r.result(300000)).toMatchObject({correct:1500,raw:60,wpm:60,consistency:100})
})
it('keeps a running net pace over empty seconds and rewinds on deletion',()=>{
 const r=new Run('one two')
 for(const k of 'one ')r.key(k,0)
 r.key('Backspace',2400)
 expect(r.result(3000).pace).toEqual([48,24,12])
})

it('counts each repaired position once and preserves first-pass errors',()=>{
 const run=new Run('abc')
 let t=0
 for(const k of ['a','x','Backspace','b','Backspace','b','d','Backspace','c'])run.key(k,t+=100)
 expect(run.result(1000)).toMatchObject({errors:2,correct:3,corrections:2})
 run.key('Backspace',1200)
 expect(run.result(1300).corrections).toBe(1)
})
