import {stores,byStore} from './rewards-data.js'
import './commission-rates.js'
import {makeId,validRef,validJob,findProduct,referralUrl} from './smartgift-model.js'

// Presentation-only rules. All currency values in the model are integer satang.
export const bonus=25
const rates=globalThis.MEE_RATES
const validRate=n=>Number.isFinite(n)&&n>=0&&n<=100&&Number(n.toFixed(2))===n
export function rateFor(key,choice){
  const n=Object.hasOwn(rates,key)?rates[key].find(row=>row[0]===choice)?.[2]:null
  if(!validRate(n))throw Error('กรุณาเลือกสินค้าในแคมเปญ')
  return n
}
export function rateLabel(p){
  const values=p.choices.map(([id])=>rateFor(p.key,id))
  const min=Math.min(...values),max=Math.max(...values)
  return min===max?min+'%':min+'–'+max+'%'
}
export const channels={line:'LINE',facebook:'Facebook',tiktok:'TikTok',social:'ช่องทางอื่น'}
export const stageNames={lead:'รับเรื่องแล้ว',review:'รอตรวจยอด',ready:'รอจ่าย',sent:'โอนแล้ว',paid:'ได้รับเงิน',void:'ยกเลิก'}
export const voidReasons={returned:'คืนสินค้าเต็มจำนวน',cancelled:'ลูกค้ายกเลิก',duplicate:'งานซ้ำ'}
const spec={
  smartgift:['ของขวัญองค์กร','ยอดสินค้าตามใบเสนอราคาหลังหักส่วนลด เมื่อลูกค้าชำระครบ',20000,'เลือกรุ่นและขอราคา'],
  muku:['ผลิตภัณฑ์ดูแลความสะอาด','ยอดผลิตภัณฑ์ดูแลมือและพื้นผิวที่ส่งมอบแล้ว',3200],
  mujeen:['องค์เทพและงานศิลป์','ยอดผลงานของ MUJEEN ที่ลูกค้ารับมอบแล้ว',14200],
  mantralo:['คอร์สสมาธิและจักระ','ค่าเรียนของผู้สมัครที่ชำระครบ ยกเว้นบทนำและสิทธิ์เรียนฟรี',1800,'ดูบทนำคอร์ส','#/course'],
  muplace:['ฝากไหว้ที่วิหารเซียนมันตระสยาม','เฉพาะค่าบริการประสานงานที่ตกลงกัน ไม่รวมเงินทำบุญ ค่าเครื่องสักการะ หรือของถวาย',600,'เตรียมข้อความฝากไหว้','#/prayer'],
  usb:['แฟลชไดรฟ์สำหรับองค์กร','ยอดแฟลชไดรฟ์ที่ส่งมอบแล้วหลังหักส่วนลด',6000],
  mavo:['โทนเนอร์และอุปกรณ์งานพิมพ์','ยอดตลับที่ลูกค้ารับแล้ว หักรายการคืนหรือยกเลิก',2400],
  etohcols:['งานจัดซื้อวัตถุดิบ','ยอดวัตถุดิบตามคำสั่งซื้อที่ตรวจรับและชำระครบแล้ว',15000],
  books:['E-book ฉบับพิเศษ','เฉพาะยอดซื้อหนังสือด้วยเงิน ไม่รวมการเปิดตัวอย่าง เล่มฟรี หรือการใช้คะแนนและคูปอง',300,'เปิดตัวอย่างหนังสือ','#/books?access=paid']
}
export const programs=['smartgift','mujeen','muplace','books',...stores.map(s=>s.id).filter(k=>!['smartgift','mujeen','muplace'].includes(k))].map(key=>{
  const [name,basis,amount,cta='ชมหน้าร้าน',target='#/store/'+key]=spec[key]
  const store=byStore(key)
  const choices=rates[key].map(([id,title])=>[id,title])
  return {key,name,basis,amount,cta,target,brand:key==='books'?'MEE REWARDS':store.name,image:store.image,choices}
})
export const program=id=>programs.find(p=>p.key===id)
export const chosen=(p,key)=>p.choices.find(([id])=>id===key)?.[1]||p.name
export const cash=n=>(n/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
export function satang(text){
  const m=String(text).trim().match(/^(\d{1,8})(?:\.(\d{1,2}))?$/)
  if(!m)throw Error('กรอกยอดตั้งแต่ 0 ถึง 99,999,999.99 บาท ทศนิยมไม่เกิน 2 ตำแหน่ง')
  return Number(m[1])*100+Number((m[2]||'').padEnd(2,'0'))
}
export function calculate(gross,excluded,rate){
  if(!validRate(rate))throw Error('อัตรารายการไม่ถูกต้อง')
  if(!Number.isSafeInteger(gross)||!Number.isSafeInteger(excluded)||excluded<0||gross<0||gross>9999999999)throw Error('ยอดเงินไม่ถูกต้อง')
  if(excluded>gross)throw Error('ยอดที่ไม่นำมาคิดต้องไม่เกินยอดรวม')
  const base=gross-excluded
  return {gross,excluded,base,rate,fee:Math.round(base*Math.round(rate*100)/10000)}
}
export function nextPay(at){
  const d=new Date(at+7*3600000)
  const y=d.getUTCFullYear(),m=d.getUTCMonth(),date=d.getUTCDate()
  const end=new Date(Date.UTC(y,m+1,0)).getUTCDate()
  return Date.UTC(y,date===end?m+1:m,date<15||date===end?15:end,5)
}
const day=86400000
export function initialNetwork(sample=false,now=Date.now()){
  const jobs=sample?[
    ['smartgift',20000,'ready','line',1],['muku',3200,'review','facebook',2],['books',300,'paid','social',22],['mujeen',14200,'paid','line',37],['mavo',2400,'void','tiktok',11]
  ].map(([key,baht,status,channel,age],i)=>{
    const at=now-age*day
    const choice=program(key).choices[0][0]
    return {id:'DEMO-0'+(i+1),key,channel,status,choice,simulated:true,created:at-day*2,at,
      ...calculate(baht*100,0,rateFor(key,choice)),...(status==='void'?{reason:'returned'}:{}),
      ...(status==='ready'?{payAt:nextPay(at)}:{}),events:flowFor(status).map((name,j,arr)=>({name,at:at-((arr.length-1-j)*day/2)}))}
  }):[]
  return {code:makeId('MEE'),links:[],jobs,credits:[]}
}
export function flowFor(s){
  const normal=['lead','review','ready','sent','paid']
  return s==='void'?['lead','review','void']:normal.slice(0,normal.indexOf(s)+1)
}
export const validInvite=code=>/^MEE-[A-F0-9]{16}$/.test(code||'')
const validLink=(key,ref)=>key==='smartgift'?validRef(ref):/^AFL-[A-F0-9]{16}$/.test(ref||'')
export function validateLink({key,ref,choice='',channel}){
  const p=program(key)
  return !!(p&&validLink(key,ref)&&Object.hasOwn(channels,channel)&&p.choices.some(x=>x[0]===choice))
}
export function newLink(net,key,choice='',channel='line',now=Date.now()){
  const row={key,choice,channel,ref:makeId(key==='smartgift'?'SGR':'AFL'),at:now}
  if(!validateLink(row))throw Error('ตรวจสอบแคมเปญและช่องทางก่อนสร้างลิงก์')
  if(!rateFor(key,choice))throw Error('สินค้านี้ยังไม่ร่วมรายการ')
  const prior=net.links.find(l=>l.key===key&&l.choice===choice&&l.channel===channel)
  if(prior)return prior
  net.links.unshift(row)
  return row
}
export function siteURL(base,path,params={}){
  const u=new URL('./',base)
  const q=new URLSearchParams(Object.entries(params).filter(([,v])=>v!==''&&v!=null))
  u.hash='/'+path+(q.size?'?'+q:'')
  return u.href
}
export function publicLink(base,row){
  if(!validateLink(row))throw Error('ลิงก์ไม่ครบ')
  const {key,ref,choice,channel}=row
  if(key==='smartgift')return referralUrl(base,ref,choice)+'&via=mee'
  return siteURL(base,'via/'+key,{ref,choice,channel})
}
export function destination(p,row){
  if(p.key==='books'&&row.choice)return '#/book/'+row.choice
  if(p.key==='muplace')return '#/prayer?ref='+row.ref
  if(p.key==='mantralo'&&row.choice!=='course')return '#/store/mantralo'
  return p.target
}
export const inviteURL=(base,net)=>siteURL(base,'join/'+net.code)
export const ticketURL=(base,ref,id)=>siteURL(base,'collect',{ref,id})
export function readTicket(net,params){
  const {ref,id,model,qty}=params
  if(ref===net.code&&validInvite(ref)&&/^NEW-[A-F0-9]{16}$/.test(id||'')){
    return {id,friend:true,duplicate:net.credits.some(c=>c.id===id)}
  }
  const link=net.links.find(l=>l.ref===ref)
  if(!link||!validateLink(link))return null
  const gift=link.key==='smartgift'
  if(gift?(!validJob(id)||!findProduct(model)||!/^\d{1,7}$/.test(qty||'')||Number(qty)<1):!/^JOB-[A-F0-9]{16}$/.test(id||''))return null
  return {id,link,choice:gift?model:link.choice,qty:gift?+qty:0,duplicate:net.jobs.some(j=>j.id===id)}
}
export function addLead(net,link,{id=makeId('TRY'),choice=link.choice,qty=0}={},at=Date.now()){
  if(!net.links.includes(link)||net.jobs.some(j=>j.id===id))throw Error('งานนี้ไม่ตรงกับลิงก์ของคุณหรือถูกเพิ่มไปแล้ว')
  const item={id,key:link.key,ref:link.ref,channel:link.channel,choice,qty,simulated:id.startsWith('TRY-'),
    ...calculate(0,0,rateFor(link.key,choice)),status:'lead',created:at,at,events:[{name:'lead',at}]}
  if(!item.rate)throw Error('สินค้านี้ยังไม่ร่วมรายการ')
  net.jobs.unshift(item)
  return item
}
export function acceptTicket(a,params,at=Date.now()){
  const info=readTicket(a.network,params)
  if(!info||info.duplicate)throw Error('รหัสไม่ตรงกับบัญชีนี้หรือเคยบันทึกไว้แล้ว')
  if(info.friend){
    a.network.credits.unshift({id:info.id,at})
    a.entries.push({type:'invite',amount:bonus,at,referral:info.id})
    return null
  }
  return addLead(a.network,info.link,info,at)
}
export function enroll(a,ref,existing=[]){
  if(a.sample||a.invitedBy||!validInvite(ref)||existing.includes(ref)||a.entries.length)throw Error('ใช้ได้เฉพาะเพื่อนใหม่ที่ไม่ได้ใช้รหัสของตัวเอง')
  a.invitedBy=ref
  a.joinId=makeId('NEW')
}
export function creditFriend(a,at){
  if(!validInvite(a.invitedBy)||!a.joinId||a.entries.some(e=>e.type==='invite')||a.entries.filter(e=>e.type==='earn'&&e.ref).length!==1)return false
  a.entries.push({type:'invite',amount:bonus,at,friend:true})
  return true
}
export function advance(job,from,data={},now=Date.now()){
  const next={lead:'review',review:'ready',ready:'sent',sent:'paid'}
  if(!job||job.status!==from||!next[from])throw Error('สถานะงานเปลี่ยนไปแล้ว กรุณาเปิดรายการอีกครั้ง')
  const cancelled=!!data.reason
  if(cancelled&&(!Object.hasOwn(voidReasons,data.reason)||from==='sent'))throw Error('ยกเลิกรายการนี้ไม่ได้')
  if(!cancelled&&from==='lead'){
    const amounts=calculate(satang(data.gross),satang(data.excluded||0),job.rate)
    if(!amounts.fee)throw Error('งานที่มีสิทธิ์ต้องมียอดคอมมิชชันมากกว่าศูนย์')
    Object.assign(job,amounts)
  }
  if(cancelled)job.reason=data.reason
  job.status=cancelled?'void':next[from]
  if(job.status==='ready')job.payAt=nextPay(now)
  job.at=now
  job.events.push({name:job.status,at:now})
}
export function summary(rows){
  const totals={lead:0,review:0,ready:0,sent:0,paid:0,void:0}
  for(const job of rows)if(job.status!=='void')totals[job.status]+=job.fee
  return totals
}
export function validNetwork(n){
  return !!(n&&validInvite(n.code)&&Array.isArray(n.links)&&n.links.every(l=>l&&validateLink(l))&&
    Array.isArray(n.credits)&&n.credits.every(c=>c&&/^NEW-[A-F0-9]{16}$/.test(c.id)&&Number.isFinite(c.at))&&
    Array.isArray(n.jobs)&&n.jobs.every(j=>j&&program(j.key)&&/^(?:DEMO-0[1-5]|(?:TRY|SGQ|JOB)-[A-F0-9]{16})$/.test(j.id)&&
    Object.hasOwn(stageNames,j.status)&&Object.hasOwn(channels,j.channel)&&validRate(j.rate)&&Number.isSafeInteger(j.fee)&&Number.isFinite(j.at)&&
    Number.isSafeInteger(j.base)&&Number.isFinite(j.created)&&Array.isArray(j.events)&&j.events.every(e=>e&&Object.hasOwn(stageNames,e.name)&&Number.isFinite(e.at))))
}
