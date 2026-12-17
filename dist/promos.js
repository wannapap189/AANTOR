import {campaigns,gallery,destinations} from './rewards-data.js'
import {esc,icon} from './ui.js'
import {thaiDay} from './ledger.js'

export const configKey='mee-banners-v1', statsKey='mee-views-v1'
export const rotationKey='mee-rotation-v1'
export function interval(){
  try{
    const value=Number(localStorage.getItem(rotationKey))
    return [6,10,15].includes(value)?value:0
  }catch{return 0}
}
export function loadAds(){
  return structuredClone(campaigns)
}
export function adState(ad,today=thaiDay()){
  if(!ad.active)return 'ปิดอยู่'
  if(ad.start && today<ad.start)return 'รอเริ่ม'
  if(ad.end && today>ad.end)return 'สิ้นสุด'
  return 'เปิดอยู่'
}
export const sorted = (ads,slot)=>ads.filter(x=>x.slot===slot).sort((a,b)=>a.order-b.order)
export function activeAds(ads,slot,today=thaiDay()){
  return sorted(ads,slot).filter(b=>adState(b,today)==='เปิดอยู่')
}
export function validateAds(ads){
  const seen=new Set()
  const check=(message,condition)=>{if(!condition)throw Error(message)}
  check('รองรับแบนเนอร์ได้ไม่เกิน 25 รายการ',Array.isArray(ads)&&ads.length<=25)
  return ads.map(b=>{
    check('รหัสแบนเนอร์ไม่ถูกต้องหรือซ้ำกัน',b&&typeof b.id==='string'&&/^[a-z0-9-]{1,36}$/i.test(b.id)&&!seen.has(b.id) && !Object.hasOwn(Object.prototype,b.id))
    seen.add(b.id)
    check('เลือกตำแหน่งและลำดับ 1 ถึง 99',['hero','strip'].includes(b.slot)&&Number.isInteger(b.order)&&b.order>=1&&b.order<=99)
    check('กรุณาตรวจปลายทางอีกครั้ง',destinations.some(([path])=>path===b.href))
    check('เลือกรูปภาพจากคลังหรืออัปโหลดรูปใหม่',typeof b.image==='string'&&(Object.hasOwn(gallery,b.image)||(b.image.length<550000&&/^data:image\/(webp|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(b.image))))
    for(const [key,len] of [['title',22],['accent',22],['detail',52],['action',22]]){
      check('ตรวจความยาวข้อความและกรอกหัวข้อกับชื่อปุ่มให้ครบ',typeof b[key]==='string' && b[key].length<=len && (!['title','action'].includes(key)||b[key].trim()))
    }
    for(const date of [b.start,b.end]){
      check('รูปแบบวันที่ไม่ถูกต้อง',date===''||(typeof date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(Date.parse(date))&&new Date(date).toISOString().startsWith(date)))
    }
    check('วันสิ้นสุดต้องไม่อยู่ก่อนวันเริ่ม',!b.start||!b.end||b.start<=b.end)
    check('ตรวจสอบสถานะเปิดแสดง',typeof b.active==='boolean')
    const {id,slot,order,title,accent,detail,image,action,href,active,start,end}=b
    return {id,slot,order,title,accent,detail,image,action,href,active,start,end}
  })
}
export const imageURL = a=>Object.hasOwn(gallery,a.image)?'./media/'+a.image+'.webp':a.image
export function stats(){
  try{return JSON.parse(localStorage.getItem(statsKey))||{}}catch{return {}}
}
export function count(id,what){
  try{
    const all=stats()
    const row=all[id]||{views:0,clicks:0}
    row[what]++
    all[id]=row
    localStorage.setItem(statsKey,JSON.stringify(all))
  }catch{}
}
export function banner(ad,small=false,preview=false){
  const style=['festival','reading','giftset'].includes(ad.image)?ad.image:'photo'
  const compact=ad.title.length>17||ad.accent.length>17
  const tag=preview?'div':'a'
  const target=ad.href
  return `<${tag} class="banner ${style} ${compact?'compact':''} ${small?'spot':''}" ${preview?'':`href="${esc(target)}" data-campaign="${esc(ad.id)}"`}>
    <img class="campaign-art" src="${esc(imageURL(ad))}" alt="" ${small?'loading="lazy"':'fetchpriority="high"'}>
    <div class="campaign-content">
      <div class="campaign-head"><div class="headline-primary">${esc(ad.title)}</div>${ad.accent?`<span>${esc(ad.accent)}</span>`:''}</div>
      ${ad.detail&&!small?`<p>${esc(ad.detail)}</p>`:''}
      <span class="campaign-btn">${!small&&style==='festival'?icon('Gift',20):''}${esc(ad.action)}</span>
    </div>
  </${tag}>`
}
export function hero(items,n){
  const ad=items[n]
  if(!ad)return ''
  return `<section class="carousel" aria-label="แคมเปญพิเศษ" aria-roledescription="สไลด์">
    <div id="slide" aria-live="polite">${banner(ad)}</div>
    ${items.length>1?`<div class="dots">${items.length<=6?items.map((b,i)=>`<button data-slide="${i}" aria-label="แบนเนอร์ ${i+1} ${esc(b.title)}" aria-pressed="${i===n}"></button>`).join(''):`<span class="position">${n+1} / ${items.length}</span>`}</div>
    <div class="slide-nav">${interval()?'<button data-rotate aria-label="หยุดสลับแบนเนอร์"></button>':''}<button data-slide="prev" aria-label="แบนเนอร์ก่อนหน้า">${icon('ChevronLeft',17)}</button><button data-slide="next" aria-label="แบนเนอร์ถัดไป">${icon('ChevronRight',17)}</button></div>`:''}</section>`
}
let observer
export function observeAds(){
  observer?.disconnect()
  if(!('IntersectionObserver' in window))return
  observer=new IntersectionObserver(rows=>{
    for(const {target,intersectionRatio} of rows)if(intersectionRatio>=0.5&&target.isConnected){
      count(target.dataset.campaign,'views')
      observer.unobserve(target)
      target.dataset.seen='1'
    }
  },{threshold:[0.5]})
  document.querySelectorAll('[data-campaign]:not([data-seen])').forEach(el=>observer.observe(el))
}
