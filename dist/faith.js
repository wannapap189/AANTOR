import {picture,icon,link,textLink,action,titleBar,sectionHead,esc,copy} from './ui.js'
import {thaiDay} from './ledger.js'

// Existing photographs and public contact channel from the MUPLACE storefront.
const figures=[
  ['shop-sihuhata-front','สี่หูห้าตา','สังเกตดวงตาทั้งห้าและรอยยิ้มขององค์สี่หูห้าตา','mujeen-free',1],
  ['shop-kuman-fa-cai-front','กุมารฟาไฉ','มองท่าพนมมือและรายละเอียดบนฐานสีทอง','mujeen-free',2],
  ['shop-gambling-immortal-front','เทพเซียนพนัน','ตามสีแดง เขียว และทองจากเครื่องแต่งกายลงสู่ฐาน','mujeen-free',3],
  ['shop-menshen-front','เหม่งซึ้ง คู่เทพประตู','เปรียบเทียบสีหน้าและท่าทางของเทพผู้พิทักษ์ทั้งคู่','mujeen-paid',1]
]
export function deityGallery(){
  return `<section class="block">${sectionHead('องค์เทพของ MUJEEN','#/books?brand=mujeen','E-book ทุกเล่ม')}
    <div class="deity-grid">${figures.map(([img,name,copy,bid,page])=>`<a href="#/reader/${bid}?page=${page}">
      ${picture(img,name)}<h3>${name}</h3><p>${copy}</p><span>${icon('BookOpen',17)}เปิดอ่านเรื่องนี้</span>
      </a>`).join('')}</div>
  </section>`
}
export const prayerLinks=()=>`<div class="buttons">${link('#/prayer','เริ่มฝากไหว้','HandHeart')}${link('#/reader/muplace-free','อ่านคู่มือฟรี','BookOpen','secondary')}${textLink('#/earn/muplace','รับแต้ม')}${textLink('#/promote/muplace','แนะนำบริการ')}</div>`
const linkLine=`<a class="btn primary" href="https://lin.ee/qufgtB8" target="_blank" rel="noopener noreferrer">${icon('MessageSquareText',19)}เปิด LINE @mujeen ${icon('ExternalLink',17)}</a>`
export function prayerSteps(){
  return `<section class="block prayer-steps">${sectionHead('ฝากไหว้อย่างไร')}
    <ol>${[
      ['CalendarDays','เลือกวันที่สะดวก','เตรียมวันที่และช่วงเวลาที่ต้องการตามเวลาไทย'],
      ['MessageSquareText','สอบถามทีม MUJEEN','ถามรอบว่าง ผู้ไหว้แทน เครื่องสักการะ และยอดรวมทาง LINE'],
      ['CheckCheck','รอทีมงานยืนยัน','ทวนวัน เวลา และวิธีรับแจ้งผลหลังพิธีก่อนตกลง']
    ].map(([i,h,p],n)=>`<li>${icon(i,24)}<div><h3>${n+1}. ${h}</h3><p>${p}</p></div></li>`).join('')}</ol>
  </section>`
}
function draft(values){
  const day=values.date?new Intl.DateTimeFormat('th-TH',{timeZone:'Asia/Bangkok',dateStyle:'long'}).format(new Date(values.date+'T05:00:00Z')):''
  return [
    'สวัสดีค่ะ/ครับ สนใจฝากไหว้ที่วิหารเซียนมันตระสยาม จังหวัดปทุมธานี ผ่าน MUPLACE',
    day?'สะดวกวันที่ '+day+(values.when?' '+values.when+' ตามเวลาไทย':''):'ขอทราบรอบที่เปิดรับฝากไหว้'+(values.when?' ('+values.when+' ตามเวลาไทย)':''),
    values.focus?'สนใจฝากไหว้'+values.focus:'',
    'รบกวนแจ้งรอบว่าง ผู้ไหว้แทน รายการเครื่องสักการะพร้อมค่าใช้จ่ายรวม และวิธีแจ้งผลหลังพิธีด้วย',
    values.photo?'หากทางวิหารอนุญาต ขอสอบถามว่าสามารถส่งภาพหลังจบรอบได้ไหม':''
  ].filter(Boolean).join('\n')
}
export function prayerPage(){
  return titleBar('ฝากไหว้ที่วิหารเซียนมันตระสยาม','MUPLACE · จังหวัดปทุมธานี','','#/store/muplace','กลับไปที่ MUPLACE')+`
    <div class="prayer-layout">
      <div>${picture('hall','ภายในวิหารเซียนมันตระสยาม','hall-photo',true)}
        <h2>เตรียมข้อความฝากไหว้</h2>
        <form id="prayer-options">
          <div class="date-choice"><label class="field">วันที่สะดวก (ถ้ามี)<input type="date" min="${thaiDay()}" name="date"></label>
          <label class="field">ช่วงเวลาไทย<select name="when"><option value="">สอบถามรอบว่าง</option><option>ช่วงเช้า</option><option>ช่วงบ่าย</option><option>ช่วงเย็น</option></select></label></div>
          <label class="field">องค์ที่ต้องการฝากไหว้ (ถ้ามี)<input type="text" maxlength="70" name="focus" placeholder="สอบถามทีมงานได้หากยังไม่ได้เลือก"></label>
          <label class="check"><input type="checkbox" name="photo">สอบถามเรื่องรูปภาพหลังพิธี</label>
        </form>
      </div>
      <section class="request-note"><h2>ข้อความถึงทีม MUJEEN</h2>
        <p>ตรวจข้อความแล้วคัดลอกไปส่งใน LINE ได้เลย</p>
        <textarea readonly rows="9" id="prayer-draft" aria-label="ข้อความฝากไหว้ที่เตรียมไว้">${esc(draft({}))}</textarea>
        <div class="buttons">${action('data-copy-draft','คัดลอกข้อความ','Copy','secondary')}${linkLine}</div>
        <p class="info">${icon('Info',17)}<span>หน้านี้ช่วยร่างข้อความเท่านั้น ไม่มีการส่งข้อมูลหรือจองรอบอัตโนมัติ กรุณารอการยืนยันวัน เวลา และค่าใช้จ่ายจากทีมงาน</span></p>
      </section>
    </div>${prayerSteps()}`
}
export function connectDraft(ref){
  const form=document.getElementById('prayer-options')
  if(!form)return
  const text=document.getElementById('prayer-draft')
  const update=()=>{text.value=draft(Object.fromEntries(new FormData(form)))+(/^AFL-[A-F0-9]{16}$/.test(ref||'')?'\nรหัสแนะนำ '+ref:'')}
  update()
  form.addEventListener('input',update)
  form.addEventListener('change',update)
  document.querySelector('[data-copy-draft]').addEventListener('click',()=>{
    if(form.reportValidity())copy(text.value)
  })
}
