import {expect,it} from 'vitest'
import {catalog,isVideo} from '../signal/catalog'
import {practice} from '../signal/prompts'
import {captions} from '../signal/captions'
it('has distinct selections and playable practice cues for every listing',()=>{
 expect(new Set(catalog.map(x=>x.id)).size).toBe(catalog.length)
 expect(catalog.filter(x=>!isVideo(x)&&x.genre!=='Hindi')).toHaveLength(100)
 expect(catalog.filter(isVideo)).toHaveLength(20)
 expect(catalog.filter(x=>x.genre==='Hindi')).toHaveLength(11)
 for(const item of catalog){
   expect(item.id).toMatch(/^[\w-]{11}$/)
   const parsed=captions(practice(item,187),187)
   expect(parsed.length).toBeGreaterThan(15)
   expect(parsed.at(-1)?.end).toBe(187)
   expect(parsed.every(x=>/^[ -~]+$/.test(x.text))).toBe(true)
 }
})
