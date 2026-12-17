import test from 'node:test'
import assert from 'node:assert/strict'
import {campaigns,live,landing,lookup,keyword,findLead,readerCampaign,recommended,unitBudget} from '../dist/lead-campaigns.js'
import {books} from '../dist/data.js'

test('each OA and ad or post has a unique public keyword and valid destination',()=>{
  assert.equal(campaigns.length,new Set(campaigns.map(x=>x.key)).size)
  assert.equal(campaigns.length,new Set(campaigns.map(x=>x.oa+'/'+x.creative)).size)
  for(const c of campaigns){
    const page=new URL(landing(c),'https://example.com')
    const [oa,query]=page.hash.slice(8).split('?')
    assert.equal(lookup(oa,new URLSearchParams(query).get('code')),c)
    assert.ok(['post','ad'].includes(c.source))
    if(c.book)assert.equal(books.find(b=>b.id===c.book)?.access,'free')
    if(!live(c))continue
    const other=recommended(c)
    assert.equal(new Set(other.map(x=>x.oa)).size,3)
    assert.ok(other.every(item=>live(item)&&item.oa!==c.oa))
  }
})
test('different creatives can give the same gift but retain different source codes',()=>{
  const ad=findLead('smartgift',' sg01 '),post=findLead('smartgift','SG05')
  assert.equal(ad.book,post.book)
  assert.notEqual(ad.source,post.source)
  assert.notEqual(landing(ad),landing(post))
  assert.equal(keyword(' ＳＧ０１ '),'SG01')
  assert.equal(findLead('mujeen','SG01'),null)
  assert.equal(lookup('smartgift','<invalid>'),undefined)
  assert.equal(lookup('muplace','MP02').kind,'service')
  assert.equal(findLead('','SG02').kind,'gift')
  assert.equal(findLead('','SG03').kind,'tool')
  assert.equal(readerCampaign(ad.key,ad.book),ad)
  assert.equal(readerCampaign(ad.key,'muku-free'),undefined)
})
test('date limits follow explicit time zones and expired rows cannot be re-opened through reader parameters',()=>{
  const row=lookup('smartgift','SG00')
  assert.equal(live(row,Date.parse('2025-12-31T16:59:59Z')),true)
  assert.equal(live(row,Date.parse('2025-12-31T17:00:00Z')),false)
  assert.equal(live({start:'invalid'}),false)
  assert.equal(readerCampaign(row.key,row.book),undefined)
})
test('gift budget rounds down to avoid exceeding the available total',()=>{
  assert.equal(unitBudget('10000','500','50'),190)
  assert.equal(unitBudget('100','0','3'),33.33)
  assert.equal(unitBudget('0.30','0.10','2'),.10)
  for(const row of [['1','2','3'],['-1','0','1'],['100','0','0'],['','0','2'],['1','0','2.5']])assert.equal(unitBudget(...row),null)
})
