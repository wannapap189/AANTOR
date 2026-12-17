import {readFile,writeFile} from 'node:fs/promises'
import {categories, publishers, books} from '../dist/data.js'
import {stores,byStore,RATE} from '../dist/rewards-data.js'
import {chapters} from '../dist/chapters.js'
import {campaigns,landing,live} from '../dist/lead-campaigns.js'
import {programs,rateFor,bonus} from '../dist/affiliate-model.js'

const base='https://aan-tor-library.enjoyableheath1.chatgpt.site/'
const repository='https://github.com/wannapap189/AANTOR'
const to=path=>base+'#/'+path
const active=campaigns.filter(c=>live(c))
const detailedRates=programs.map(p=>{
  const choices=p.choices.map(([id,name])=>
    `- [${name}](${to('promote/'+p.key+'?choice='+encodeURIComponent(id))}) · ${rateFor(p.key,id)}%`)
  return `### ${p.brand} · ${p.name}\n\nฐานคำนวณตัวอย่างใช้${p.basis}\n\n${choices.join('\n')}`
}).join('\n\n')
const list=books.map(b=>{
  const brand=publishers.find(x=>x.id===b.brand)
  if(!brand||!chapters[b.id]||!categories.some(c=>c.id===b.category))throw Error(b.id)
  const kind=b.format==='course'?'บทนำคอร์ส':b.format==='catalog'?'แคตตาล็อก':b.access==='free'?'อ่านฟรี':'อ่านตัวอย่าง'
  return {category:b.category,line:`- [${b.title}](${to('book/'+b.id)}) · ${brand.name} · ${kind} · [เปิดอ่าน](${to('reader/'+b.id)})\n  ${b.description}`}
})
const llms=`# MEE REWARDS

> หน้าสมาชิก ร้านค้าในเครือ และชั้น E-book ในเว็บไซต์เดียวกัน สะสมครบ ${RATE} แต้มได้ 1 MEE Point และเก็บเศษแต้มข้ามร้านได้

เว็บสาธิตภาษาไทย สมาชิก คะแนน คูปอง รางวัล ราคา ค่าคอมมิชชัน และรายการหนังสือเป็นตัวอย่างในเบราว์เซอร์ ไม่มีการจ่ายเงิน ออกสิทธิ์จริง หรือรับผู้ขายภายนอก

## อ่านข้อมูลโดยไม่ต้องเปิดแอป

- [คู่มือฉบับละเอียด](${base}llms-full.txt) รวมข้อมูลร้าน กิจกรรม LINE OA อัตราคอมมิชชันตัวอย่าง และรายการ E-book
- [รายการ E-book แยกตามหมวด](${base}library.md) ชื่อเรื่อง คำแนะนำ และลิงก์เปิดอ่านใน MEE REWARDS

## สมาชิก

- [หน้าแรก](${base})
- [ร้านค้าในเครือ](${to('stores')})
- [แลกรางวัล](${to('rewards')})
- [ดีลพิเศษ](${to('deals')})
- [สะสมแต้ม](${to('earn')})
- [กระเป๋าคะแนน](${to('wallet')})
- [คูปองของฉัน](${to('coupons')})
- [ภารกิจ](${to('missions')})
- [คำถามที่พบบ่อย](${to('help')})

## ร้านค้าและบริการ

${stores.map(s=>`- [${s.name}](${to('store/'+s.id)}) · ${s.topic}`).join('\n')}

MUJEEN รวม mujeen.com และ mujeen.co.th ในร้านเดียว แสดงผลงานของ MUJEEN ได้แก่ สี่หูห้าตา กุมารฟาไฉ เทพเซียนพนัน และเหม่งซึ้ง คู่เทพประตู

- [เตรียมข้อความฝากไหว้ที่วิหารเซียนมันตระสยาม](${to('prayer')}) ผ่าน MUPLACE ผู้ใช้ส่งข้อความเองทาง LINE @mujeen ต้องรอทีมงานยืนยันวัน เวลา และค่าใช้จ่าย
- [SmartGift เลือกรุ่นและขอราคา](${base}smartgift.html)

## MEE Affiliate

- [ผู้แนะนำสินค้า](${to('partner')}) เลือกแคมเปญ สร้างลิงก์หรือ QR และตรวจงานสาธิต
- [เทียบอัตรารายสินค้า](${to('partner?tab=rates')}) เปอร์เซ็นต์และยอดเป็นบาทเป็นตัวอย่าง ไม่มีการรับประกันรายได้
- [แนะนำ SmartGift](${to('promote/smartgift')}) เลือกรุ่นก่อนส่งต่อหน้าขอราคา
- [ชวนเพื่อนใหม่](${to('partner?tab=invite')}) สาธิตโบนัสจากใบเสร็จแรกและการส่งลิงก์ยืนยันกลับ
- [กติกาและรอบจ่ายตัวอย่าง](${to('partner?tab=terms')}) งานและรอบจ่ายเก็บในเครื่อง ไม่มีการโอนเงินจริง

## รับของจากกิจกรรม

- [ใช้รหัสจาก LINE](${to('claim')}) ดูหนังสือฟรี เครื่องมือ บริการ และตัวอย่างสินค้าของร้านที่ร่วมกิจกรรมในเครือ แล้วเลือกดูสิ่งที่สนใจจากร้านอื่น
${active.filter(c=>['SG01','MP01'].includes(c.code)).map(c=>`- [${byStore(c.oa).name} · ${c.title}](${base+landing(c)}) ตัวอย่างรหัส ${c.code}`).join('\n')}

ลิงก์ตัวอย่างใช้เลือกเนื้อหาสาธารณะ การขอสินค้าหรือบริการต้องได้รับการยืนยันจากร้านโดยตรง

## E-book

- [เลือก E-book](${to('books')}) เปิดอ่านและคั่นหน้าใน MEE REWARDS หรืออ่าน PDF ที่เลือกจากเครื่องโดยไม่อัปโหลดไฟล์
- [ชั้น E-book ของฉัน](${to('library')})
- [เฉพาะเล่มฟรี](${to('books?access=free')})
- [หมวดเตรียมสอบ ก.พ.](${to('books?category=exam')}) แบบฝึกที่จัดทำขึ้นเอง
- [หอสมุดรวมเรื่องหลอน](${to('books?category=horror')})
- [คอร์ส MANTRALO](${to('course')}) เปิดได้เฉพาะบทนำ

เนื้อหาเป็นฉบับสาธิต เล่มพิเศษเปิดหน้าแรกได้ฟรีและใช้คูปองทดลองเพื่ออ่านหน้าที่เหลือในชั้นของฉัน

## Optional

- [ซอร์สโค้ด MEE REWARDS](${repository}) โครงการฝั่งลูกค้าบน GitHub ในชื่อเดิม AANTOR

`

const sections=heading=>categories.map(c=>`${heading} [${c.name}](${to('books?category='+c.id)})\n\n${list.filter(x=>x.category===c.id).map(x=>x.line).join('\n')}`).join('\n\n')
const catalog=`# E-book ใน MEE REWARDS

[เปิดชั้นหนังสือ](${to('books')}) · [หน้าแรก](${base})

หนังสือและแคตตาล็อกตัวอย่าง ${books.filter(b=>b.format!=='course').length} รายการ พร้อมบทนำคอร์ส MANTRALO ยังไม่มีไฟล์ต้นฉบับเต็มหรือการซื้อขายจริง

${sections("##")}
`
const full=`# MEE REWARDS — คู่มือเว็บไซต์และรายการสาธารณะ

> [หน้าแรก](${base}) · [สารบัญสำหรับ AI](${base}llms.txt) · [GitHub](${repository})

MEE REWARDS เป็นเว็บสาธิตภาษาไทยสำหรับร้านในเครือ ${stores.length} ร้าน อ่าน E-book สะสมแต้ม แลกรางวัล และลองแนะนำสินค้าได้ในเว็บเดียวกัน AANTOR เป็นชื่อเดิมที่ยังอยู่ในที่อยู่เว็บและที่เก็บโค้ด

## วิธีสะสมแต้มและแลกรางวัล

1. เปิด [สะสมแต้ม](${to('earn')}) เพื่อดูวิธีทดลองรับแต้มจากร้านในเครือ แต้มจากหลายร้านรวมกันได้
2. ทุก ${RATE} แต้มเปลี่ยนเป็น 1 MEE Point ตัวอย่างเช่น SmartGift 15 แต้มรวมกับ MUKU 10 แต้ม ได้ 1 MEE Point ส่วนที่ยังไม่ครบ ${RATE} แต้มยกไปสะสมต่อ
3. เลือก [รางวัล](${to('rewards')}) ตรวจคะแนนที่ใช้และเงื่อนไขก่อนกดยืนยัน จากนั้นดู [คูปอง](${to('coupons')}) และ [กระเป๋าคะแนน](${to('wallet')})

การทดลองเก็บข้อมูลในเบราว์เซอร์ของผู้ใช้ ลิงก์ที่แชร์เปิดหน้าเดียวกันได้ แต่จะไม่ส่งบัญชี ยอดคะแนน คูปอง ชั้นหนังสือ หรือไฟล์ PDF ส่วนตัวไปให้ผู้รับ

## ร้านค้าและบริการ

${stores.map(s=>`- [${s.name}](${to('store/'+s.id)}) · ${s.topic}\n  ${s.about}`).join('\n')}

### การติดต่อร้าน

- [SmartGift Thailand](${base}smartgift.html) เลือกรุ่น จำนวน และตัวเลือกงานพิมพ์ เตรียมคำขอราคา แล้วส่งให้ร้านตรวจสอบก่อนสั่งผลิต
- MUJEEN รวม mujeen.com และ mujeen.co.th ในร้านเดียว ชมภาพผลงานของแบรนด์และเปิดหนังสือเกี่ยวกับความเชื่อ
- [MUPLACE](${to('prayer')}) เตรียมข้อความฝากไหว้ที่วิหารเซียนมันตระสยาม ส่งข้อความเองทาง LINE @mujeen และรอยืนยันวัน เวลา เครื่องสักการะ และค่าใช้จ่ายจากทีมงาน

## ของสมนาคุณและกิจกรรมจาก LINE OA

เปิดลิงก์ที่ได้รับจากร้าน หรือเลือกบัญชีร้านและกรอกรหัสที่ [หน้ารับของ](${to('claim')}) แต่ละโพสต์หรือโฆษณาอาจมีรหัสต่างกัน รหัสใช้เลือกเนื้อหาเท่านั้น การขอสินค้าหรือบริการต้องรอร้านยืนยัน

${active.map(c=>`- [${byStore(c.oa).name} · ${c.code} · ${c.title}](${base+landing(c)})\n  ${c.note}`).join('\n')}

## MEE Affiliate และโปรแกรมชวนเพื่อน

- [แนะนำสินค้า](${to('partner')}) เลือกสินค้าและช่องทาง แล้วคัดลอกลิงก์หรือใช้ QR ผู้รับส่งลิงก์สรุปกลับให้ผู้แนะนำบันทึกงานในเบราว์เซอร์เดิม
- [ตรวจอัตรา](${to('partner?tab=rates')}) และ [กติกา](${to('partner?tab=terms')}) อัตราด้านล่างเป็นตัวอย่างรายสินค้า คิดค่าคอมมิชชันเป็นเงินบาทจากยอดสุทธิที่เข้าเกณฑ์ การคืนหรือยกเลิกมีผลต่อยอดที่นำมาคำนวณ
- [ชวนเพื่อน](${to('partner?tab=invite')}) ทดลองรับคนละ ${bonus} แต้มจากใบเสร็จแรกของเพื่อนใหม่เมื่อผู้ชวนเปิดลิงก์ยืนยัน แต้มนี้แยกจากค่าคอมมิชชัน

${detailedRates}

## ชั้น E-book

เลือกอ่านฉบับฟรีหรือดูตัวอย่างฉบับพิเศษ ใช้คูปองทดลองเพื่อเปิดอ่านหน้าที่เหลือได้ใน [ชั้นของฉัน](${to('library')}) คอร์สเปิดได้เฉพาะบทนำ หมวดเตรียมสอบ ก.พ. เป็นแบบฝึกที่จัดทำขึ้นเอง

${sections("###")}

## ขอบเขตการทดลอง

เว็บไซต์นี้ไม่มีระบบหลังบ้าน ไม่มีการยืนยันตัวตนหรือซิงก์บัญชีข้ามเครื่อง รางวัล ราคา การขอสินค้า การจอง และสถานะรับเงินเป็นตัวอย่าง ไม่มีการรับชำระ ออกสิทธิ์จริง หรือรับประกันรายได้ ดู [คำถามที่พบบ่อย](${to('help')}) สำหรับวิธีใช้เพิ่มเติม
`

const outputs={'dist/library.md':catalog,'dist/llms.txt':llms,'dist/llms-full.txt':full,'llms.txt':llms,'llms-full.txt':full}
for(const [path,content] of Object.entries(outputs)){
  const file=new URL('../'+path,import.meta.url)
  // Static hosts may serve plain text without a charset. Signal UTF-8 to browsers.
  const expected='\uFEFF'+content.trimEnd()+'\n'
  if(process.argv.includes('--check')){
    if((await readFile(file,'utf8')).replaceAll('\r\n','\n')!==expected)throw Error('Run npm run docs to refresh '+path)
  }else await writeFile(file,expected)
}
