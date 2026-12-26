import test from 'node:test'
import assert from 'node:assert/strict'
import {courseRoots,verifiedCourse,markArrivals} from '../scripts/discover.mjs'
import {feeFor,parseFeed} from '../scripts/refresh.mjs'
import {price} from '../src/core.mjs'

test('Course links stay on Harvard and free access alone never means a free certificate',()=>{
  const slugs=courseRoots('<a href="https://cs50.harvard.edu/newtopic/">CS50</a><a href="https://other.test/bad/">fake</a>')
  assert.ok(slugs.includes('newtopic'))
  assert.ok(!slugs.includes('bad'))
  const title='<title>FAQs - CS50 New Topic</title>'
  const now=Date.now()
  for(const text of ['Free course','You cannot download your free certificate','free certificates are no longer available'])
    assert.equal(verifiedCourse('newtopic',title+text,now,feeFor).length,0)
  const rows=verifiedCourse('newtopic',title+'Download your free certificate',now,feeFor)
  assert.deepEqual(rows.map(r=>r.kind),['courses','certificates'])
  assert.equal(price(rows[1],now),'Free certificate')
  assert.equal(price(rows[1],now+49*3600000),'Check fee')
})
test('New records retain first discovery time across refreshes',()=>{
  const row={id:'new',kind:'internships'}
  const a=markArrivals([{...row}],[{id:'old'}],100)
  assert.equal(a[0].firstSeen,100)
  assert.equal(markArrivals([{...row}],a,200)[0].firstSeen,100)
})
test('An internship beyond the former 55 item limit still appears',()=>{
  const jobs=Array.from({length:60},(_,id)=>({id,title:'Software intern',absolute_url:'https://boards.greenhouse.io/test/'+id}))
  assert.equal(parseFeed('stripe',{jobs},1).length,60)
})
test('New Microsoft Learn paths are free learning, not promised credentials',()=>{
  const [first]=parseFeed('learn',{learningPaths:['2024','2026'].map(uid=>({
    uid,title:'SQL',url:'https://learn.microsoft.com/training/'+uid,last_modified:uid+'-01-01'
  }))},1)
  assert.equal(first.id,'ms-2026')
  assert.equal(first.fee,'Free learning')
})
