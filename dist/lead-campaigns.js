import {books} from './data.js'
import {byStore} from './rewards-data.js'

// One creative per OA + keyword. These public links identify content, never a person or paid entitlement.
export const campaigns=[
  {oa:'smartgift',code:'SG01',creative:'logo-checklist',source:'ad',book:'smartgift-free',note:'เช็กไฟล์โลโก้ สี และตำแหน่งพิมพ์ให้พร้อมก่อนส่งแบบให้ร้าน',related:['mavo','muku','etohcols']},
  {oa:'smartgift',code:'SG02',creative:'welcome-box',source:'post',kind:'gift',title:'ขอตัวอย่างชุดต้อนรับพนักงาน',image:'giftset',note:'คัดลอกข้อความด้านล่างไปส่งให้ทีม SmartGift ตรวจสอบรุ่นและจำนวนที่มี',related:['muku','mavo','mantralo']},
  {oa:'smartgift',code:'SG03',creative:'budget-calculator',source:'ad',kind:'tool',title:'เครื่องมือคำนวณงบของขวัญ',image:'journal',note:'กรอกงบรวมกับจำนวนผู้รับ เพื่อดูว่างบต่อชุดเหลือเท่าไรหลังกันค่าใช้จ่ายอื่น',related:['etohcols','mavo','muku']},
  {oa:'smartgift',code:'SG04',creative:'catalog',source:'post',book:'smartgift-catalog',note:'เปรียบเทียบของขวัญแต่ละแบบ แล้วเลือกรุ่นไปขอราคากับ SmartGift',related:['muku','mavo','mantralo']},
  {oa:'smartgift',code:'SG05',creative:'logo-tips',source:'post',book:'smartgift-free',note:'ไล่เช็กไฟล์โลโก้ สี และตำแหน่งพิมพ์ตามคู่มือจากโพสต์',related:['muku','etohcols','mavo']},
  {oa:'mujeen',code:'MU01',creative:'deities',source:'ad',book:'mujeen-free',note:'เปิดอ่านเรื่องราวความเชื่อและศิลปะแห่งศรัทธาผ่านผลงานของ MUJEEN',related:['muplace','mantralo','smartgift']},
  {oa:'muplace',code:'MP01',creative:'prayer-guide',source:'post',book:'muplace-free',note:'อ่านสิ่งที่ควรเตรียมก่อนฝากไหว้ที่วิหารเซียนมันตระสยาม แล้วเขียนข้อความได้ในเว็บนี้',related:['mujeen','mantralo','smartgift']},
  {oa:'muplace',code:'MP02',creative:'prayer-draft',source:'ad',kind:'service',title:'ฝากไหว้ที่วิหารเซียนมันตระสยาม',image:'hall',note:'เตรียมข้อความได้ฟรี แล้วส่งให้ทีมงานยืนยันรอบและค่าใช้จ่ายด้วยตัวเอง',related:['mujeen','mantralo','smartgift']},
  {oa:'mantralo',code:'MN01',creative:'chakra-start',source:'post',book:'mantralo-free',note:'ใช้เวลาสั้น ๆ ทำความรู้จักจักระทั้ง 7 และเริ่มฝึกสังเกตตัวเอง',related:['mujeen','muplace','muku']},
  {oa:'muku',code:'MK01',creative:'shop-hygiene',source:'post',book:'muku-free',note:'สำรวจจุดที่ควรดูแลในร้านและจัดงานทำความสะอาดให้เป็นขั้นตอน',related:['etohcols','smartgift','mavo']},
  {oa:'mavo',code:'MV01',creative:'toner-model',source:'ad',book:'mavo-free',note:'ดูตำแหน่งชื่อรุ่นเครื่องพิมพ์และเตรียมข้อมูลก่อนสั่งโทนเนอร์',related:['smartgift','muku','etohcols']},
  {oa:'etohcols',code:'ET01',creative:'buyer-guide',source:'post',book:'etohcols-free',note:'ทำความรู้จักวัตถุดิบและคำถามที่ควรเตรียมก่อนขอข้อมูลจากผู้ขาย',related:['muku','mavo','smartgift']},
  {oa:'usb',code:'US01',creative:'usb-brief',source:'post',kind:'gift',title:'ขอข้อมูลและตัวอย่างแฟลชไดรฟ์',image:'usb',note:'เตรียมข้อความเพื่อสอบถามรุ่นตัวอย่างกับ USB Thailand ให้ร้านยืนยันเงื่อนไขและจำนวนที่มี',related:['smartgift','mavo','muku']},
  {oa:'smartgift',code:'SG00',creative:'past-catalog',source:'ad',book:'smartgift-catalog',end:'2025-12-31T23:59:59+07:00'}
].map(c=>{
  const b=books.find(item=>item.id===c.book)
  if(!byStore(c.oa)||c.book&&(!b||b.access!=='free'||b.brand!==c.oa))throw Error('Invalid public offer '+c.code)
  return {kind:'book',title:b?.title,...c,key:c.oa+'-'+c.code}
})
export const live=(c,now=Date.now())=>!!c&&(!c.start||now>=Date.parse(c.start))&&(!c.end||now<=Date.parse(c.end))
export const keyword=v=>String(v??'').normalize('NFKC').trim().toUpperCase()
export const landing=(c,network=false)=>'#/claim/'+c.oa+'?code='+encodeURIComponent(c.code)+(network?'&from=network':'')
export const lookup=(oa,code)=>campaigns.find(c=>c.oa===oa&&c.code===keyword(code))
export function findLead(oa,code){
  const rows=campaigns.filter(c=>(!oa||c.oa===oa)&&c.code===keyword(code))
  return rows.length===1?rows[0]:null
}
export const readerCampaign=(key,book)=>campaigns.find(c=>c.key===key&&c.book===book&&live(c))
export function recommended(c){
  return (c?.related||['smartgift','muplace','muku']).map(oa=>campaigns.find(o=>o.oa===oa&&o.kind==='book'&&live(o))).filter(Boolean)
}
export function unitBudget(total,expense,units){
  const convert=s=>/^\d{1,8}(\.\d{1,2})?$/.test(String(s))?Math.round(Number(s)*100):NaN
  const budget=convert(total),extras=convert(expense)
  if(!(budget>0)||!(extras>=0)||extras>budget||!/^\d{1,6}$/.test(String(units))||!Number(units))return null
  return Math.floor((budget-extras)/Number(units))/100
}
