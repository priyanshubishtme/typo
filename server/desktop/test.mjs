import {accounts,digest} from './access.mjs'
import {strict as assert} from 'node:assert'
let time=1
const keys=Array.from({length:6},(_,n)=>'0'+(n+1)+'.'+'a'.repeat(43))
const users=accounts(':memory:',keys.map(digest),Array.from({length:90},(_,n)=>[n]),()=>time)
const student=users.auth('Bearer '+keys[1])
const owner=users.auth('Bearer '+keys[0])
assert.ok(!users.auth('Bearer 01.wrong'))
assert.ok(users.can(owner,'Soundscape'))
assert.ok(!users.can(student,'Focus'))
assert.ok(!users.submit(student,0,'wrong'))
for(let n=0;n<90;n++){
 assert.ok(users.submit(student,n,[n]))
 assert.ok(!users.submit(student,n+1,[n+1]))
 assert.equal(users.can(student,'Focus'),n>=2)
 assert.equal(users.can(student,'Board'),n>=9)
 assert.equal(users.can(student,'Soundscape'),n>=49)
 time+=86400000
}
assert.equal(users.status(users.auth('Bearer '+keys[3])).done,0)
console.log('Server calendar, answer checks, account separation and app gates passed')
