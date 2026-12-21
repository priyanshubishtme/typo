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
