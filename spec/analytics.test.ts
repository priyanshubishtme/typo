import {combine as mergeStats} from '../signal/engine'
import {expect,it} from 'vitest'
import {Run,shiftKey,base} from '../signal/engine'
import {keys,record,totals,day,offset,series,migrate,keyProfile,ranked,type Log} from '../signal/analytics'

const now=new Date(2026,0,1)
it('weights WPM by time and accuracy by attempts, keeping demo and abandoned time separate',()=>{
 const log:Log={}
 record(log,now,'passed',60000,{ms:60000,wpm:60,raw:66,errors:30},{a:{hits:300,errors:0,pairs:{}}})
 record(log,now,'failed',30000,{ms:30000,wpm:30,raw:36,errors:15},{a:{hits:70,errors:0,pairs:{}},s:{hits:5,errors:5,pairs:{}},d:{hits:15,errors:10,pairs:{}}})
 record(log,now,'incomplete',2000)
 record(log,now,'learning',3000)
 const summary=totals(log)
 expect(summary).toMatchObject({wpm:50,hits:420,errors:45,time:95000,runs:2,keys:'ad'})
 expect(summary.accuracy).toBeCloseTo(37500/420)
 expect(summary.coverage).toBeCloseTo(200/48)
})
it('keeps earlier results without inventing outcomes or filling gaps across a year boundary',()=>{
 const log=migrate([{date:+offset(now,-1),ms:60000,wpm:60,raw:66,errors:30}])
 const months=series(log,now,24,true,0)
 expect(months[22]).toMatchObject({earlier:60000,coverage:null,wpm:60})
 expect(months[23]).toMatchObject({time:0,wpm:null,accuracy:null,coverage:null})
 expect(day(series(log,now,7,false,1)[6].date)).toBe('2025-12-25')
 expect(day(series(log,now,24,true,1)[23].date)).toBe('2024-01-01')
})
it('maps shifted keys, drops breaks and requires three clean incoming intervals to rank',()=>{
 const run=new Run('AbabAbA! ')
 ;[...'AbabAbA! '].forEach((k,i)=>run.key(k,[0,90,200,290,400,490,600,630,4000][i]))
 expect(keys).toHaveLength(48)
 for(const k of keys)expect(base(shiftKey(k))).toBe(k)
 const profile=keyProfile(run.stats)
 expect(ranked(profile).map(p=>[p.key,p.time])).toEqual([['b',90],['a',110]])
 expect(profile.find(p=>p.key==='1')?.time).toBe(30)
 expect(profile.at(-1)?.count).toBe(0)
})
it('counts intended transitions independently from clean speed samples',()=>{
 const r=new Run('Tq tw tq')
 ;[...'Tx tw tq'].forEach((key,i)=>r.key(key,i*100))
 expect(r.stats.q.attempts?.t).toEqual([2,1])
 expect(r.stats.q.pairs.t).toEqual([100,1])
 expect(r.stats.w.attempts?.t).toEqual([1,0])
 const total:typeof r.stats={q:{hits:1,errors:0,pairs:{t:[54,1]}}}
 mergeStats(total,r.stats)
 expect(total.q.attempts?.t).toEqual([2,1])
})
