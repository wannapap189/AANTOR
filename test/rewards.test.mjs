import test from 'node:test'
import assert from 'node:assert/strict'
import {byReward,byStore,rewards,stores,campaigns} from '../dist/rewards-data.js'
import {account,day,validAccount,journal,claim,missionState,redeem,spend,statusOf,activeCoupon,receive,thaiDay,receipts} from '../dist/ledger.js'
import {activeAds,validateAds,adState,banner} from '../dist/promos.js'
import {existsSync} from 'node:fs'

const now=Date.parse('2026-12-17T16:59:58Z')
const fresh=()=>account(false,now,'new member')
test('cross-brand carry combines 15 and 10 and prevents replay',()=>{
  const a=fresh()
  assert.equal(journal(a).points,0)
  const start=receive(a,receipts[0].ref)
  assert.equal(start.carry,15)
  assert.equal(start.store,'smartgift')
  const next=receive(a,receipts[1].ref)
  assert.equal(next.store,'muku')
  assert.equal(next.carry,0)
  assert.equal(next.balance,1)
  assert.throws(()=>receive(a,receipts[0].ref))
  assert.throws(()=>receive(a,'unlisted'))
  assert.equal(journal(a).points,1)
  assert.equal(claim(a,'cross').balance,3)
  assert.throws(()=>claim(a,'cross'))
})
test('new member, daily rollover at Bangkok midnight, no repeatable bonus',()=>{
  const a=fresh()
  assert.equal(thaiDay(now),'2026-12-17')
  assert.equal(thaiDay(now+2000),'2026-12-18')
  claim(a,'daily',now)
  assert.throws(()=>claim(a,'daily',now+1000))
  assert.equal(claim(a,'daily',now+2000).carry,20)
  assert.throws(()=>claim(a,'explore'))
  assert.throws(()=>claim(a,'like'))
  a.visits.push('muku','muku','mavo')
  assert.equal(missionState(a,'explore').ready,false)
  a.visits.push('smartgift')
  assert.equal(claim(a,'explore').balance,1)
  a.favorites.push('care')
  assert.equal(claim(a,'like').carry,10)
  a.favorites=[]
  assert.throws(()=>claim(a,'like'))
  assert.equal(journal(a).points,2)
})
test('reject insufficient, unknown or already owned reward before debit',()=>{
  const a=account(true,now)
  assert.equal(validAccount(a),true)
  assert.equal(journal(a).points,1280)
  assert.equal(journal(a).carry,15)
  assert.throws(()=>redeem(a,'bead',now))
  assert.throws(()=>redeem(a,'care',now))
  assert.throws(()=>redeem(a,'unknown',now))
  assert.equal(journal(a).points,1280)
  const c=redeem(a,'tumbler',now)
  assert.equal(journal(a).points,430)
  assert.equal(journal(a).carry,15)
  assert.equal(activeCoupon(a,'tumbler',now),c)
  assert.throws(()=>redeem(a,'tumbler',now))
  assert.throws(()=>redeem(a,'journal',now))
  assert.throws(()=>spend(a,'unknown',now))
  spend(a,c.code,now+1)
  assert.throws(()=>spend(a,c.code,now+2))
  assert.equal(statusOf(c,now+90*day),'used')
  assert.equal(journal(a).points,430)
})
test('expiry cutoff is exact, expired coupons can be obtained again',()=>{
  const a=account(true,now)
  const c=redeem(a,'journal',now)
  assert.equal(statusOf(c,now+day*30-1),'active')
  assert.equal(statusOf(c,now+day*30),'expired')
  assert.throws(()=>spend(a,c.code,now+day*30))
  const replacement=redeem(a,'journal',now+day*30)
  assert.notEqual(c.code,replacement.code)
  assert.equal(journal(a).points,380)
  assert.ok(validAccount(a))
  assert.ok(!validAccount({...a,coupons:[{code:'broken'}]}))
  assert.ok(!validAccount({...a,entries:[{type:'opening',at:now,points:-1}]}))
})
test('catalog, navigation and campaign material correspond to available stores',()=>{
  assert.equal(stores.filter(s=>s.id==='mujeen').length,1)
  assert.equal(new Set(stores.map(s=>s.id)).size,stores.length)
  assert.equal(new Set(rewards.map(s=>s.id)).size,rewards.length)
  for(const entry of [...rewards,...stores,...campaigns]){
    assert.ok(existsSync(new URL('../dist/media/'+entry.image+(entry.image.startsWith('shop-')?'.jpg':'.webp'),import.meta.url)))
    if(entry.store){
      assert.ok(byStore(entry.store))
      assert.ok(byReward(entry.id).points>0)
    }
  }
  for(const s of stores)assert.ok(rewards.find(r=>r.store===s.id))
})
test('campaign status, slot isolation, schedule bounds, sorted order and import validation',()=>{
  const ad={...campaigns[0],start:'2026-12-17',end:'2026-12-19',order:4}
  assert.equal(adState(ad,'2026-12-16'),'รอเริ่ม')
  assert.equal(adState(ad,'2026-12-17'),'เปิดอยู่')
  assert.equal(adState(ad,'2026-12-19'),'เปิดอยู่')
  assert.equal(adState(ad,'2026-12-20'),'สิ้นสุด')
  const list=validateAds([ad,campaigns[1],{...campaigns[2],active:false},campaigns[3]])
  assert.deepEqual(activeAds(list,'hero','2026-12-17').map(b=>b.id),['giftset','festival'])
  assert.equal(activeAds(list,'strip').length,1)
  for(const patch of [{href:'not-a-destination'},{id:'bad id'},{image:'bad'},{order:0},{end:'2026-12-10'},{start:'2026-02-30'},{accent:'a'.repeat(23)}]){
    assert.throws(()=>validateAds([{...ad,...patch}]))
  }
  assert.throws(()=>validateAds([ad,ad]))
  assert.ok(banner({...ad,title:'<test>'}).includes('&lt;test&gt;'))
})
