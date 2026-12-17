import { RATE, stores, byStore, byReward, missions } from './rewards-data.js'
import { isBookReward,availableEditions } from './chapters.js'
import { books } from './data.js'
import {creditFriend} from './affiliate-model.js'

export const day = 86_400_000
export const thaiDay = (t = Date.now()) => new Date(t + 7 * 3600_000).toISOString().slice(0,10)
export const id = () => crypto.randomUUID().replaceAll('-','').slice(0,10).toUpperCase()
// IDs are permanent. MEE-005 belongs to a retired store and must never be reused.
const examples={smartgift:[1,15],muku:[2,10],mujeen:[3,250],mantralo:[4,500],muplace:[6,1000],usb:[7,800],mavo:[8,2500],etohcols:[9,1500]}
export const receipts = stores.map(({id:store})=>{
  const [serial,amount]=examples[store]
  return {store,ref:'MEE-'+String(serial).padStart(3,'0'),amount}
})

// The sample account and the visitor's sandbox have independent journals.
// Derive the balance from one append-only journal. Never round a store independently.
export function account(sample = true, now = Date.now(), name = '') {
  const data = {name:sample?'มินท์':name, number:sample?'00012801':id().slice(0,8), sample,
    entries:[], coupons:[], favorites:[], visits:[], readAt:0, created:now, hidden:false}
  if(sample){
    data.entries.push({type:'opening',points:1500,at:now-day*60})
    for(const [reward,age] of [['ebook',45],['journey',12],['care',5]]){
      const at=now-age*day
      redeem(data,reward,at)
    }
    data.entries.push({type:'earn',store:'smartgift',amount:1500,at:now-3*day},
      {type:'earn',store:'muku',amount:375,at:now-day},
      {type:'earn',store:'mantralo',amount:15,at:now-3600_000})
  }
  return data
}

export function journal(a) {
  let points=0, carry=0, accumulated=0
  const rows=a.entries.map(entry=>{
    const amount = entry.amount || 0
    const converted = Math.floor((carry+amount)/RATE)
    carry=(carry+amount)%RATE
    accumulated+=amount
    const change=(entry.points||0)+converted
    points+=change
    return {...entry,converted,change,balance:points,carry}
  })
  return {points,carry,accumulated,rows:rows.reverse()}
}

export function validAccount(a) {
  return a && typeof a.name==='string' && /^[A-Z0-9]{8}$/.test(a.number) &&
    typeof a.sample==='boolean' && Number.isFinite(a.created) && Number.isFinite(a.readAt) &&
    Array.isArray(a.entries) && a.entries.every(row=>row && ['opening','earn','mission','redeem','invite'].includes(row.type) &&
      Number.isSafeInteger(row.at) && Number.isSafeInteger(row.points??0) && Number.isSafeInteger(row.amount??0) &&
      (row.amount??0)>=0 && (!row.reward||byReward(row.reward)) && (!row.store||byStore(row.store))) &&
    Array.isArray(a.visits) && a.visits.every(byStore) && Array.isArray(a.favorites) && a.favorites.every(byReward) &&
    Array.isArray(a.coupons) && a.coupons.every(c=>c && byReward(c.reward) && /^DEMO-[A-Z0-9]{10}$/.test(c.code) &&
      Number.isFinite(c.expires) && Number.isFinite(c.used) && Number.isFinite(c.at)) && journal(a).points>=0
}

export const statusOf = (c,now=Date.now()) => c.used?'used':c.expires<=now?'expired':'active'
export const activeCoupon = (a,reward,now=Date.now()) => a.coupons.find(c=>c.reward===reward && statusOf(c,now)==='active')

export function redeem(a,reward,at=Date.now()){
  const item=byReward(reward)
  if(!item)throw Error('ไม่พบรางวัลนี้')
  if(isBookReward(reward)&&!availableEditions(a,reward,books).length)throw Error('คุณเก็บหนังสือที่ร่วมรายการไว้ในชั้นแล้ว')
  if(activeCoupon(a,reward,at))throw Error('มีคูปองนี้อยู่แล้ว เปิดดูได้ในกระเป๋าของฉัน')
  if(journal(a).points<item.points)throw Error('คะแนนไม่พอ ลองสะสมแต้มเพิ่ม')
  const coupon={reward,code:'DEMO-'+id(),at,expires:at+30*day,used:0}
  a.entries.push({type:'redeem',reward,code:coupon.code,points:-item.points,at})
  a.coupons.push(coupon)
  return coupon
}
export function spend(a,code,at=Date.now()){
  const coupon=a.coupons.find(c=>c.code===code)
  if(!coupon || statusOf(coupon,at)!=='active')throw Error('คูปองนี้ถูกใช้แล้วหรือหมดอายุ')
  coupon.used=at
}
export function receive(a,ref,at=Date.now()){
  const receipt=receipts.find(r=>r.ref===ref)
  if(!receipt)throw Error('ไม่พบใบเสร็จทดลอง')
  if(a.entries.some(e=>e.ref===ref))throw Error('รับแต้มจากใบเสร็จนี้แล้ว')
  a.entries.push({...receipt,type:'earn',at})
  const row=journal(a).rows[0]
  row.welcome=creditFriend(a,at)
  return row
}

export function missionState(a,key,now=Date.now()){
  const claimed=a.entries.some(e=>e.mission===key && (key!=='daily'||thaiDay(e.at)===thaiDay(now)))
  const receiptsUsed=new Set(a.entries.filter(e=>e.ref).map(e=>e.store))
  const [value,total]=({daily:[1,1],like:[a.favorites.length,1],cross:[receiptsUsed.size,2],explore:[new Set(a.visits).size,3]})[key]
  return {claimed,ready:value>=total,total,current:claimed?total:Math.min(total,value)}
}
export function claim(a,key,at=Date.now()){
  const task=missions.find(t=>t.id===key)
  if(!task)throw Error('ไม่พบภารกิจ')
  const {claimed,ready}=missionState(a,key,at)
  if(claimed || !ready)throw Error(claimed?'รับแต้มจากภารกิจนี้แล้ว':'ยังทำภารกิจไม่ครบ')
  a.entries.push({type:'mission',mission:key,amount:task.amount,at})
  return journal(a).rows[0]
}
export function statement(row){
  if(row.type==='invite')return row.friend?'แต้มต้อนรับจากคำชวน':'ชวนเพื่อนรับแต้มสำเร็จ'
  if(row.type==='opening')return 'คะแนนเริ่มต้นของบัญชีทดลอง'
  if(row.type==='redeem')return 'แลก'+byReward(row.reward).title
  if(row.type==='mission')return missions.find(m=>m.id===row.mission)?.title||'ทำภารกิจ'
  return byStore(row.store)?.name||'รับแต้ม'
}
