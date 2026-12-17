import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {books} from '../dist/data.js'
import {stores,campaigns,rewards} from '../dist/rewards-data.js'
import {account,day,journal,receipts,receive,validAccount,redeem} from '../dist/ledger.js'
import {unlock} from '../dist/library.js'
import {chapters,readingRewards,ownsBook} from '../dist/chapters.js'
import {validateAds} from '../dist/promos.js'
const now=Date.parse('2026-12-17T10:00:00Z')
const first=id=>books.find(b=>b.id===id)
test('reading editions cover every item and contain readable text and real, available files',()=>{
  assert.equal(books.length,20)
  assert.equal(books.filter(b=>b.format==='course').length,1)
  assert.ok(books.some(b=>b.category==='exam'&&b.access==='free'))
  for(const b of books){
    assert.equal(chapters[b.id].length,b.format==='course'?1:3)
    for(const [heading,one,two,photo] of chapters[b.id]){
      assert.ok(heading&&one.length>25&&two.length>25)
      if(photo)assert.ok(existsSync(new URL('../dist/media/'+photo+(photo.startsWith('shop-')?'.jpg':'.webp'),import.meta.url)))
      if(b.brand==='mujeen')assert.ok(photo?.startsWith('shop-'))
      if(b.brand==='muplace'&&photo)assert.equal(photo,'hall')
    }
  }
})
test('library moved in-app without renumbering receipts or invalidating old balances',()=>{
  assert.equal(stores.length,8)
  assert.equal(stores.filter(s=>s.id==='mujeen').length,1)
  assert.equal(stores.find(s=>s.id==='muplace').image,'hall')
  assert.ok(rewards.filter(r=>r.store==='mujeen').every(r=>r.image.startsWith('shop-')))
  assert.ok(!stores.find(s=>s.id==='aantor'))
  assert.ok(!receipts.find(s=>s.ref==='MEE-005'))
  assert.equal(receipts.find(s=>s.ref==='MEE-006').store,'muplace')
  const a=account(true,now)
  a.entries.push({type:'earn',store:'aantor',ref:'MEE-005',amount:125,at:now})
  a.visits.push('aantor')
  assert.ok(validAccount(a))
  assert.equal(journal(a).points,1285)
  assert.throws(()=>receive(a,'MEE-005'))
  assert.equal(validateAds(campaigns).length,5)
  for(const file of ['market.js','offers.js','rewards-data.js','members.js','smartgift.html']){
    assert.doesNotMatch(readFileSync(new URL('../dist/'+file,import.meta.url),'utf8'),/read\.html|studio\.html|อ่านต่อ|พระพิฆเนศ/)
  }
})
test('a specific book coupon only unlocks its assigned title and cannot be recharged',()=>{
  const a=account(true,now)
  const c=redeem(a,'story',now)
  const balance=journal(a).points
  assert.throws(()=>unlock(a,c.code,readingRewards.buying,now+1))
  assert.equal(c.used,0)
  unlock(a,c.code,readingRewards.story,now+1)
  assert.ok(ownsBook(a,first('mujeen-paid')))
  assert.throws(()=>redeem(a,'story',now+2))
  assert.equal(journal(a).points,balance)
  assert.ok(validAccount(a))
})
test('open choice excludes free books, the course, expired or already spent coupons',()=>{
  const a=account(true,now), c=redeem(a,'ebook',now)
  assert.throws(()=>unlock(a,c.code,'mantralo-course',now+1))
  assert.throws(()=>unlock(a,c.code,'muplace-free',now+1))
  assert.throws(()=>unlock(a,c.code,'mavo-paid',now+30*day))
  assert.throws(()=>unlock(account(false,now),c.code,'mavo-paid',now+1))
  unlock(a,c.code,'mavo-paid',now+1)
  assert.throws(()=>unlock(a,c.code,'horror-short',now+2))
  assert.ok(ownsBook(a,first('mavo-paid')))
  assert.ok(!ownsBook(a,first('horror-short')))
})
