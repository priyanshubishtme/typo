import {expect,it} from 'vitest'
import {catalog,songs,records,isVideo} from '../signal/catalog'
import {MediaSession} from '../signal/media-session'
import {captions} from '../signal/captions'
it('uses the embedded player exclusively for videos',()=>{
 const all=[...songs,...records,...catalog]
 expect(new Set(all.map(x=>x.id)).size).toBe(all.length)
 expect(catalog.filter(isVideo)).toHaveLength(20)
 expect(catalog.every(isVideo)).toBe(true)
 expect(songs.length).toBeGreaterThanOrEqual(10)
 for(const item of [...songs,...records])expect(item.record).toMatch(/^\.\/(vocals|records)\/.+\.mp3$/)
})
it('credits correct words, counts corrected errors and excludes pauses',()=>{
 const s=new MediaSession(captions('one two\nthree',12))
 for(const k of ['o','x','Backspace','n','e',' ','t','w','o'])s.key(0,k,0,0)
 s.pause(6000);s.resume(12000)
 expect(s.report(18000)).toMatchObject({wpm:7,raw:8,errors:1,accuracy:87.5,matched:7,complete:1})
 s.key(0,'Backspace',1,18000)
 expect(s.report(18000)).toMatchObject({wpm:4,complete:0})
})
it('does not award accuracy or WPM to ungraded dictation',()=>{
 const s=new MediaSession([])
 for(const k of ['a','b','Enter'])s.key(-1,k,3.5,0)
 expect(s.report(6000)).toMatchObject({wpm:null,accuracy:null,raw:4})
 expect(s.dictation).toEqual(['[00:03.50] ab'])
})
