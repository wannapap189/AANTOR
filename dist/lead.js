import {campaigns,lookup,findLead,landing,recommended,live,unitBudget} from './lead-campaigns.js'
import {byStore,stores} from './rewards-data.js'
import {books} from './data.js'
import {bookCover,saveButton} from './library.js'
import {link,textLink,icon,picture,sectionHead,copy,esc,options,route} from './ui.js'

const medium={book:'E-book ฟรี',tool:'เครื่องมือฟรี',service:'บริการ',gift:'ขอตัวอย่าง'}
const findBook=c=>books.find(b=>b.id===c.book)
const name=c=>byStore(c.oa).name
const intro=c=>c.kind==='book'&&findBook(c)?.format==='catalog'?'แคตตาล็อกฟรี':medium[c.kind]
const art=c=>c.kind==='book'?bookCover(findBook(c)):picture(c.image,'','lead-image',true)
function form(oa=''){
  const ids=stores.filter(s=>campaigns.some(c=>c.oa===s.id))
  return `<form id="offer-code" class="lead-form"><label>บัญชี LINE ที่รับรหัส<select name="oa">${options([['','เลือกอัตโนมัติ'],...ids.map(s=>[s.id,s.name])],oa)}</select></label>
    <label>รหัสจากโพสต์หรือโฆษณา<input required name="keyword" placeholder="เช่น SG01" maxlength="32" autocapitalize="characters" autocomplete="off" spellcheck="false"></label>
    <button class="btn primary">ตรวจรหัส${icon('ChevronRight',18)}</button></form>`
}
function otherStores(c){
  const choices=recommended(c)
  const nearby=campaigns.find(o=>o.code===({mujeen:'MP02',mantralo:'MP02',mavo:'US01',smartgift:'US01',usb:'SG03'}[c?.oa]||'SG03')&&live(o))
  if(c&&nearby&&nearby.oa!==c.oa){
    const index=choices.findIndex(o=>o.oa===nearby.oa)
    choices[index<0?2:index]=nearby
  }
  return `<section class="lead-more" id="discover" tabindex="-1">${sectionHead('แนะนำจากร้านอื่นในเครือ','#/books','ดู E-book')}
    <div class="lead-grid">${choices.map(other=>`<a class="lead-mini" href="${esc(landing(other,true))}">${art(other)}<div>
      <small>${name(other)} · ${intro(other)}</small><h3>${other.title}</h3><span>${other.kind==='book'?'ดูเล่มนี้':'ดูรายละเอียด'} ${icon('ChevronRight',16)}</span></div></a>`).join('')}</div>
    </section><section class="lead-more">${sectionHead('สำรวจร้านค้าในเครือ','#/stores','ทุกร้าน')}
    <div class="shop-rail">${stores.map(s=>`<a href="#/store/${s.id}">${picture(s.image)}<span>${s.mark}</span></a>`).join('')}</div>
    </section>`
}
function tools(){
  return `<form id="gift-budget" class="lead-budget">
    <label>งบรวม (บาท)<input type="number" value="10000" required min="0.01" max="99999999.99" step=".01" name="total" inputmode="decimal"></label>
    <label>ค่าใช้จ่ายอื่น (บาท)<input type="number" value="500" required min="0" max="99999999.99" step=".01" name="extra" inputmode="decimal"></label>
    <label>จำนวนชุด<input type="number" value="50" required min="1" max="999999" name="units" inputmode="numeric"></label>
    <output aria-live="polite"></output></form>`
}
function offer(a,c,network){
  const b=findBook(c)
  const action=c.kind==='book'?link(route('reader/'+c.book,{lead:c.key,from:network?'network':''}),b.format==='catalog'?'เปิดแคตตาล็อก':'เปิดอ่านฟรี','BookOpen')+saveButton(a,b):
    c.kind==='service'?link('#/prayer','เตรียมข้อความฝากไหว้','FileText'):
    c.kind==='gift'?`<button class="btn primary" id="gift-copy">${icon('Copy',19)}คัดลอกข้อความขอตัวอย่าง</button>`:tools()
  const message=`สนใจ${c.title} รหัส ${c.code} ขอทราบรุ่นที่มี เงื่อนไข และค่าใช้จ่ายด้วย ขอบคุณมาก`
  const note=c.kind==='gift'?`<div class="lead-instructions"><p id="gift-draft">${esc(message)}</p>
    <small id="gift-step" role="status">นำข้อความไปส่งในแชต LINE ของ ${name(c)} เพื่อให้ร้านยืนยันก่อนจัดส่ง</small></div>`:''
  return `<section class="lead-feature lead-${c.oa} lead-kind-${c.kind}">
    <div class="lead-art">${art(c)}</div><div class="lead-head"><span>${intro(c)} · ${name(c)}</span>
      <h1>${c.title}</h1></div>
    <div class="lead-detail"><p>${c.note}</p>${note}<div class="lead-action">${action}</div>
      <small>${c.kind==='book'?'ฉบับตัวอย่าง · เปิดอ่านใน MEE REWARDS ได้ทันที':c.kind==='tool'?'คำนวณจากงบที่เหลือหารจำนวนชุด ปัดลงเป็นสตางค์':'ตัวอย่างบริการ · ยังไม่มีการส่งคำขอหรือจองสิทธิ์'}</small>
    </div></section>`
}
function moreFrom(c){
  const s=byStore(c.oa)
  const next=campaigns.find(o=>o.oa===c.oa&&o.kind!==c.kind&&live(o)&&o.kind!=='gift'&&(o.kind!=='book'||o.book!==c.book))
  const direct=c.oa==='smartgift'?['./smartgift.html','เลือกรุ่นและขอราคา']:c.oa==='muplace'&&c.kind!=='service'?['#/prayer','เตรียมข้อความฝากไหว้']:['#/store/'+c.oa,'ดูหน้าร้าน']
  return `<div class="lead-next">${picture(s.image)}<div><b>จาก ${s.name}</b>${textLink(...direct)}</div>
    ${next&&next.kind!=='service'?link(landing(next,true),next.kind==='tool'?'ลองคำนวณงบ':'ดูคู่มือฟรี',next.kind==='tool'?'Coins':'BookOpen','secondary'):''}</div>`
}
export function leadPage(a,oa,p){
  const c=lookup(oa,p.code), network=p.from==='network'
  const has=Boolean(oa||p.code)
  if(!live(c)){
    const title=!has?'รับของจากรหัส LINE':!c?'ไม่พบรหัสสำหรับร้านนี้':c.start&&Date.parse(c.start)>Date.now()?'กิจกรรมยังไม่เริ่ม':'กิจกรรมนี้สิ้นสุดแล้ว'
    const note=!has?'กรอกรหัสที่เห็นในโพสต์หรือโฆษณา หากเปิดจากลิงก์ในแชต คุณจะพบของที่ขอได้ทันที':c?'เลือกดูรายการอื่นที่ยังเปิดอยู่ หรือใช้รหัสใหม่จากร้าน':'ตรวจชื่อบัญชี LINE และรหัสจากโพสต์อีกครั้ง หากยังเปิดไม่ได้ ให้กลับไปขอลิงก์จากร้านที่ส่งรหัสให้'
    return `<div class="lead"><section class="lead-entry"><span>${icon('Ticket',20)} MEE REWARDS</span><h1>${title}</h1><p>${note}</p>
     ${form(oa)}${!has?`<div class="lead-samples">ลองเปิดตัวอย่าง ${campaigns.slice(0,3).map(row=>textLink(landing(row),row.code+' · '+intro(row))).join('')}</div>`:''}
    </section>${otherStores(c)}</div>`
  }
  return `<div class="lead">
    <div class="lead-source"><span>${icon('Ticket',18)}${network?'แนะนำจากร้านในเครือ':'LINE · '+name(c)+' · '+c.code}</span>${textLink('#/claim','ใช้รหัสอื่น')}</div>
    ${offer(a,c,network)}${moreFrom(c)}${otherStores(c)}
    <div class="lead-footer"><span>สะสมแต้มจากร้านในเครือได้ในบัญชีเดียว ครบ 25 แต้มเป็น 1 MEE Point</span>${textLink('#/rewards','ดูของรางวัล')}</div>
  </div>`
}
export function connectLead(navigate){
  const code=document.querySelector('#offer-code')
  if(code)code.addEventListener('submit',e=>{
    e.preventDefault()
    const {oa,keyword}=Object.fromEntries(new FormData(code))
    if(!keyword.trim()){code.elements.keyword.value='';code.reportValidity();return}
    const c=findLead(oa,keyword)
    navigate(c?landing(c):route('claim'+(oa?'/'+oa:''),{code:'invalid'}))
  })
  const gift=document.querySelector('#gift-copy')
  if(gift)gift.addEventListener('click',async()=>{
    await copy(document.querySelector('#gift-draft').textContent)
    document.querySelector('#gift-step')?.classList.add('lead-emphasis')
  })
  const f=document.querySelector('#gift-budget')
  if(!f)return
  function show(){
    const {total,extra,units}=Object.fromEntries(new FormData(f))
    const budget=unitBudget(total,extra,units)
    f.querySelector('output').textContent=budget===null?'ตรวจจำนวนชุดและค่าใช้จ่าย ต้องไม่เกินงบรวม':'งบต่อชุด ฿'+budget.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
  }
  f.addEventListener('input',show)
  show()
}
