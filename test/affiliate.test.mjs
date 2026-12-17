import test from 'node:test'
import assert from 'node:assert/strict'
import {account,journal,receive,validAccount,thaiDay} from '../dist/ledger.js'
import {books} from '../dist/data.js'
import {stores} from '../dist/rewards-data.js'
import {programs,rateFor,satang,calculate,initialNetwork,validNetwork,newLink,publicLink,readTicket,addLead,advance,summary,nextPay,enroll,acceptTicket} from '../dist/affiliate-model.js'
import {makeId,returnUrl} from '../dist/smartgift-model.js'

const at=Date.parse('2026-12-17T10:00:00Z')
const base='https://example.org/'
const user=()=>({...account(false,at,'A'),network:initialNetwork(false,at)})
const params=url=>Object.fromEntries(new URLSearchParams(new URL(url).hash.split('?')[1]))
test('the 8 brands and e-book shelf have individual product rates',()=>{
  assert.equal(programs.length,stores.length+1)
  assert.ok(programs.flatMap(p=>p.choices).length>=29)
  for(const p of programs){
    assert.ok(p.choices.length)
    assert.equal(new Set(p.choices.map(([id])=>id)).size,p.choices.length)
    for(const [id] of p.choices)assert.ok(rateFor(p.key,id)>=0&&rateFor(p.key,id)<=100)
  }
  assert.deepEqual(programs.find(p=>p.key==='books').choices.map(([id])=>id),books.filter(b=>b.access==='paid'&&b.format==='ebook').map(b=>b.id))
  assert.throws(()=>rateFor('smartgift','not-a-model'))
})
test('commission is computed from the eligible balance in satang',()=>{
  assert.equal(satang('19.05'),1905)
  assert.equal(calculate(2150000,150000,15).fee,300000)
  assert.equal(calculate(1,0,50).fee,1)
  assert.equal(calculate(25000,5000,12.75).fee,2550)
  assert.throws(()=>calculate(10,11,20))
  assert.throws(()=>calculate(10,0,101))
  for(const value of ['','1.111','-1','1e5','Infinity','NaN'])assert.throws(()=>satang(value))
})
test('channel and SKU give distinct stable links. SmartGift captures the actual selected SKU',()=>{
  const a=user(),n=a.network
  const item=newLink(n,'smartgift','note','line')
  const other=newLink(n,'smartgift','note','facebook')
  assert.notEqual(item.ref,other.ref)
  assert.equal(item,newLink(n,'smartgift','note','line'))
  assert.notEqual(item.ref,newLink(n,'smartgift','kit','line').ref)
  assert.match(publicLink(base,item),/smartgift.html#quote\/note\?ref=SGR-.*via=mee/)
  const data={ref:item.ref,via:'mee',id:makeId('SGQ'),model:'kit',qty:300,org:'Private',contact:'Private'}
  const receipt=returnUrl(base,data)
  assert.ok(!receipt.includes('Private'))
  const token=params(receipt)
  const job=acceptTicket(a,{...token,fee:'9999999',rate:99},at)
  assert.equal(job.rate,rateFor('smartgift','kit'))
  assert.equal(job.fee,0)
  assert.throws(()=>acceptTicket(a,token,at))
  assert.equal(readTicket(user().network,token),null)
})
test('changes affect new work only, and approved amounts never change MEE Point',()=>{
  const a=user(),n=a.network, link=newLink(n,'muku','hand','line')
  const job=addLead(n,link), rate=job.rate
  const row=globalThis.MEE_RATES.muku.find(x=>x[0]==='hand')
  try{
    row[2]=21.5
    advance(job,'lead',{gross:'1250.00',excluded:'250'})
    assert.equal(job.fee,1000*rate)
    assert.equal(addLead(n,link).rate,21.5)
  }finally{row[2]=rate}
  assert.throws(()=>advance(job,'lead',{gross:12}))
  advance(job,'review')
  assert.equal(summary(n.jobs).ready,job.fee)
  advance(job,'ready')
  assert.equal(summary(n.jobs).sent,job.fee)
  advance(job,'sent')
  assert.equal(summary(n.jobs).paid,job.fee)
  assert.equal(summary(n.jobs).ready,0)
  assert.equal(journal(a).points,0)
  assert.ok(validNetwork(n)&&validAccount(a))
  assert.throws(()=>advance(job,'paid'))
})
test('cancellation excludes the entire job and keeps the reason',()=>{
  const n=initialNetwork(), row=addLead(n,newLink(n,'muplace','prayer'))
  advance(row,'lead',{gross:'900',excluded:'750'})
  assert.equal(row.base,15000)
  advance(row,'review',{reason:'returned'})
  assert.equal(summary(n.jobs).review,0)
  assert.equal(row.reason,'returned')
  assert.throws(()=>advance(row,'void'))
})
test('payment cutoffs follow Thailand time across leap days and end of year',()=>{
  assert.equal(thaiDay(nextPay(Date.parse('2028-02-14T17:00:00Z'))),'2028-02-29')
  assert.equal(thaiDay(nextPay(Date.parse('2026-12-31T05:00:00Z'))),'2027-01-15')
  assert.equal(thaiDay(nextPay(Date.parse('2026-12-14T16:59:59Z'))),'2026-12-15')
})
test('friend gets one bonus on first receipt, inviter accepts exactly once',()=>{
  const a=user(), b=user()
  const ref=a.network.code
  assert.throws(()=>enroll(a,ref,[ref]))
  enroll(b,ref)
  assert.equal(journal(b).points,0)
  assert.ok(receive(b,'MEE-001').welcome)
  assert.equal(journal(b).points,1)
  assert.equal(journal(b).carry,15)
  assert.ok(!receive(b,'MEE-002').welcome)
  assert.equal(journal(b).points,2)
  const token={ref,id:b.joinId}
  assert.throws(()=>acceptTicket(b,token))
  acceptTicket(a,token)
  assert.throws(()=>acceptTicket(a,token))
  assert.equal(journal(a).points,1)
  assert.ok(validAccount(a)&&validAccount(b)&&validNetwork(a.network))
})
