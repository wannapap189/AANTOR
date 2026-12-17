import { RATE, missions, byReward, byStore, stores } from './rewards-data.js'
import { day, journal, receipts, statusOf, statement, missionState } from './ledger.js'
import { esc, money, picture, icon, coin, dateText, empty, menu, tabLinks, avatar, action, link, textLink, sectionHead, titleBar, demoNote, reverseMark } from './ui.js'
import { pass, missing, balance } from './offers.js'
import {isBookReward} from './chapters.js'
import {couponReading} from './library.js'
import {inviteReceipt} from './affiliate.js'

const couponStates = {active:'พร้อมใช้',used:'ใช้แล้ว',expired:'หมดอายุ'}
export function wallet(a){
  const ready=a.coupons.filter(c=>statusOf(c)==='active')
  return titleBar('กระเป๋าของฉัน')+`<div class="cols">
    ${pass(a)}
    ${menu([['HandCoins','สะสมแต้มจากร้านค้า','#/earn','ทุก 25 แต้มจะเปลี่ยนเป็น 1 MEE Point อัตโนมัติ'],['Gift','แลกรางวัล','#/rewards'],['Target','ภารกิจรับแต้ม','#/missions'],['CreditCard','บัตรสมาชิก','#/member'],['HandCoins','รายได้ Affiliate','#/partner?tab=income','ดูค่าคอมมิชชันและรอบจ่าย'],['UserRoundPlus','ชวนเพื่อนรับแต้ม','#/partner?tab=invite']])}
    </div>
    <section class="block">${sectionHead('คูปองพร้อมใช้ ('+ready.length+')','#/coupons')}
    ${ready.length?couponList(ready.slice(-2)):empty('ยังไม่มีคูปองพร้อมใช้','เลือกแลกของรางวัลที่ชอบได้ทุกแบรนด์',link('#/rewards','ดูรางวัล'),'deals')}</section>
    <section class="block">${sectionHead('รายการล่าสุด','#/history')}${historyList(journal(a).rows.slice(0,4))}</section>`
}
export function couponList(list){
  return `<div class="coupon-list">${list.slice().reverse().map(c=>{
    const r=byReward(c.reward), status=statusOf(c)
    return `<a class="coupon-row ${status}" href="#/coupon/${c.code}">${picture(r.image)}
      <div><span class="brand">${byStore(r.store).name}</span><h3>${r.title}</h3>
      <span class="coupon-meta">${status==='used'?'ใช้เมื่อ '+dateText(c.used):'หมดอายุ '+dateText(c.expires,true)}</span></div>
      <span>${couponStates[status]}${icon('ChevronRight',16)}</span></a>`
  }).join('')}</div>`
}
export function coupons(a,params){
  const {tab='active'}=params
  const list=a.coupons.filter(c=>statusOf(c)===tab)
  return titleBar('คูปองของฉัน','ดูรหัสและเงื่อนไขก่อนใช้สิทธิ์ที่ร้าน',link('#/rewards','แลกรางวัล','Gift'))+
   tabLinks(Object.entries(couponStates).map(([k,t])=>[k,t+' ('+a.coupons.filter(c=>statusOf(c)===k).length+')','#/coupons?tab='+k]),tab,'สถานะคูปอง')+
   (list.length?couponList(list):empty('ยังไม่มีคูปอง'+(couponStates[tab]||''),'คูปองจะแยกตามสถานะให้คุณกลับมาดูได้เสมอ',link('#/rewards','ดูรางวัล'),'deals'))
}

export function couponPage(a,code){
  const c=a.coupons.find(x=>x.code===code)
  if(!c)return empty('ไม่พบคูปองนี้','คูปองทดลองอยู่ในเบราว์เซอร์และบัญชีที่ใช้แลกเท่านั้น',link('#/coupons','ดูคูปองของฉัน'),'deals')
  const r=byReward(c.reward), s=statusOf(c)
  return `<div class="narrow">${titleBar('รายละเอียดคูปอง','','','#/coupons?tab='+s,'คูปองของฉัน')}
    <article class="voucher"><div class="voucher-main">${picture(r.image)}<div><span class="brand">${byStore(r.store).name}</span><h2>${r.title}</h2>
      <div class="redeemed-cost">${coin}<span>ใช้ไป <b>${money(r.points)}</b> MEE Point</span></div>
    </div></div>
      <div class="perforation"></div><div class="voucher-bottom">
        <span class="pill ${s}">${couponStates[s]}</span>
        ${s==='active'?`<div class="barcode"><svg role="img" aria-label="บาร์โค้ดคูปองทดลอง" data-barcode="${esc(c.code)}"></svg></div>`:''}
        <strong class="code">${esc(c.code)}</strong>
        <p>${c.used?'ใช้เมื่อ '+dateText(c.used,true):'หมดอายุ '+dateText(c.expires,true)} น.</p>
        ${isBookReward(c.reward)?`<div class="buttons">${couponReading(c)}</div>`:s==='active'?`<div class="buttons">${action('data-copy="'+c.code+'"','คัดลอกรหัส','Copy','secondary')}${action('data-use="'+c.code+'"','ทดลองใช้คูปอง','Ticket')}</div>`:''}
        ${demoNote('คูปองทดลอง ไม่มีมูลค่าจริงและใช้ซื้อสินค้าไม่ได้')}
      </div>
    </article><div class="rules"><h2>การใช้สิทธิ์ที่ ${byStore(r.store).name}</h2><p>${r.details}</p><p>${r.how} ใช้ได้หนึ่งครั้ง</p>
    <p>แลกเมื่อ ${dateText(c.at,true)} น.</p>${r.store==='books'?textLink('#/books','เลือก E-book'):textLink('#/store/'+r.store,'ดูหน้าร้าน')}</div></div>`
}
function historyList(rows){
  if(!rows.length)return empty('ยังไม่มีรายการ','ลองรับแต้มจากร้านค้าในเครือเพื่อเริ่มสะสม',link('#/earn','สะสมแต้ม'),'wallet')
  return `<div class="history">${rows.map(row=>{
    const minus=row.change<0, name=row.type==='redeem'?'Ticket':row.type==='mission'?'Target':row.type==='opening'?'Wallet':'Store'
    const tag=minus?'a':'div'
    return `<${tag} class="movement ${minus?'minus':''}" ${minus?`href="#/coupon/${esc(row.code)}"`:''}>
      <span class="disc">${icon(name)}</span>
      <div><b>${esc(statement(row))}</b><small>${dateText(row.at,true)} น.${row.ref?' · '+esc(row.ref):''}</small>
        ${row.amount?`<small>รับ ${money(row.amount)} แต้ม · เหลือสะสม ${row.carry}/25 แต้ม</small>`:''}
      </div>
      <div><strong>${row.change?(row.change>0?'+':'')+money(row.change)+' คะแนน':'+'+money(row.amount)+' แต้ม'}</strong><small>คงเหลือ ${money(row.balance)} คะแนน</small></div>
    </${tag}>`
  }).join('')}</div>`
}
export function historyPage(a,params){
  const {tab='all'}=params
  const rows=journal(a).rows.filter(r=>tab==='all'||(tab==='redeem'?r.type==='redeem':r.type!=='redeem'))
  return titleBar('ประวัติคะแนน','25 แต้มจากร้านค้าหรือภารกิจ = 1 MEE Point',balance(a),'#/wallet','กระเป๋าของฉัน')+
    tabLinks([['all','ทั้งหมด'],['earn','รับเข้า'],['redeem','แลกรางวัล']].map(([k,t])=>[k,t,'#/history?tab='+k]),tab)+historyList(rows)
}
export function earnPage(a,store){
  const {carry}=journal(a)
  const example=receipts.find(r=>r.store===store)
  const pick=example?[example]:receipts
  return titleBar('สะสมแต้มข้ามร้าน','ครบ 25 แต้ม ระบบจะเพิ่ม 1 MEE Point ให้ทันที เศษแต้มเก็บไว้รวมกับครั้งถัดไป',balance(a))+
  inviteReceipt(a)+
  `<div class="earn-info"><div><h2>รอบนี้สะสมแล้ว ${carry} จาก 25 แต้ม</h2><progress value="${carry}" max="25"></progress><p>อีก ${RATE-carry} แต้ม รับ 1 MEE Point</p></div>
  <div><b>ตัวอย่างการรวมแต้ม</b><p>SmartGift 15 แต้ม + MUKU 10 แต้ม<br>รวม 25 แต้ม ได้ 1 MEE Point</p></div></div>
  <div class="block">${sectionHead('ลองรับแต้มจากใบเสร็จ',example?'#/earn':'#/history',example?'ดูทุกร้าน':'ประวัติคะแนน')}
    <p class="muted">ใบเสร็จจำลอง รับได้ใบละ 1 ครั้ง ไม่มีการส่งข้อมูลไปยังร้านค้าจริง</p>
    <div class="receipts">${pick.map(rc=>{
      const used=a.entries.some(e=>e.ref===rc.ref),s=byStore(rc.store)
      return `<article><a href="#/store/${s.id}">${picture(s.image)}<div><b>${s.name}</b><small>ใบเสร็จ ${rc.ref}</small></div></a><div class="line"><strong>+${money(rc.amount)} แต้ม</strong>${action(used?'disabled':'data-receive="'+rc.ref+'"',used?'รับแล้ว':'รับแต้ม',used?'Check':'','secondary')}</div></article>`
    }).join('')}</div></div>
    <div class="take-part">${picture('target')}<div><h2>รับแต้มเพิ่มจากภารกิจ</h2><p>ชมร้านค้า เช็กอิน และบันทึกรางวัลที่ชอบ</p></div>${link('#/missions','ดูภารกิจ')}</div>`
}
export function missionsPage(a){
  return titleBar('ภารกิจรับแต้ม','ทำภารกิจให้ครบแล้วกดรับแต้ม สะสมครบ 25 แต้ม รับ 1 MEE Point',balance(a))+
    `<div class="missions">${missions.map(m=>{
      const s=missionState(a,m.id)
      const button=s.claimed?action('disabled','รับแล้ว','Check','secondary'):s.ready?action('data-mission="'+m.id+'"',m.id==='daily'?'เช็กอินรับแต้ม':'รับแต้ม'):link(m.to,m.button,'','secondary')
      return `<article><span class="disc">${icon(m.icon,25)}</span><div><h2>${m.title}</h2><p>${m.desc}</p>
        <div class="track"><progress value="${s.current}" max="${s.total}"></progress> ${s.current}/${s.total}</div></div>
        <div><strong>+${m.amount} แต้ม</strong>${button}</div></article>`
    }).join('')}</div>${demoNote('เช็กอินได้วันละครั้ง ภารกิจอื่นรับแต้มได้ครั้งเดียวต่อบัญชีทดลอง')}`
}
export function memberPage(a){
  return `<div class="narrow">${titleBar('บัตรสมาชิก','แสดงรหัสเดียวกันที่ร้านในเครือเพื่อสะสมแต้ม')}
    <section class="member-pass"><div class="line">${reverseMark}${icon('CreditCard',32)}</div>
      ${avatar(a)}<h2>คุณ${esc(a.name)}</h2><span>บัญชีทดลอง</span>
      <div class="barcode"><svg role="img" aria-label="บาร์โค้ดบัตรสมาชิกทดลอง" data-barcode="MEE-${esc(a.number)}"></svg></div>
      <div class="member-code">MEE-${esc(a.number)} ${action('data-copy="MEE-'+a.number+'"','คัดลอก','Copy','secondary')}</div>
    </section>${demoNote('รหัสนี้สำหรับทดลองหน้าบัตรสมาชิกบนอุปกรณ์นี้เท่านั้น')}
    ${menu([['Coins','ลองสะสมแต้มจากร้านค้า','#/earn'],['Wallet','กระเป๋าของฉัน','#/wallet'],['UserRound','ตั้งค่าบัญชี','#/profile']])}</div>`
}
export function profilePage(a,hasPersonal){
  return titleBar('บัญชีของฉัน','โปรไฟล์และรายการทั้งหมดเก็บในเบราว์เซอร์นี้')+
    `<div class="cols"><div class="account"><div>${avatar(a)}<h2>คุณ${esc(a.name)}</h2><p>${a.sample?'สมาชิกตัวอย่าง':'สมาชิกทดลองของฉัน'} · MEE-${esc(a.number)}</p></div>
      ${action('data-nickname','แก้ไขชื่อที่แสดง','Pencil','secondary')}
      ${a.sample&&!hasPersonal?action('data-create','สร้างสมาชิกทดลองใหม่','UserRoundPlus'):action('data-switch',a.sample?'กลับไปใช้บัญชีของฉัน':'กลับไปดูบัญชีตัวอย่าง','RefreshCw')}
      <p>${a.sample?'ทดลองใช้งานด้วยคะแนนตัวอย่าง หรือเริ่มบัญชีของตัวเองด้วย 0 คะแนน':'แยกยอดและคูปองจากบัญชีตัวอย่าง การล้างข้อมูลเบราว์เซอร์จะลบโปรไฟล์นี้ด้วย'}</p></div>
      ${menu([['CreditCard','บัตรสมาชิก','#/member'],['Wallet','กระเป๋าของฉัน','#/wallet'],['Ticket','คูปองของฉัน','#/coupons'],['History','ประวัติคะแนน','#/history'],['Heart','รางวัลที่บันทึกไว้','#/saved'],['Bell','การแจ้งเตือน','#/notifications'],['Megaphone','MEE Affiliate และค่าคอมมิชชัน','#/partner'],['UserRoundPlus','ชวนเพื่อนรับแต้ม','#/partner?tab=invite'],['BookOpen','ชั้น E-book ของฉัน','#/library'],['CircleHelp','วิธีใช้และเงื่อนไข','#/help']])}
    </div>
    <section class="rules"><h2>ข้อมูลในเครื่อง</h2><p>การรีเซ็ตจะลบคะแนน คูปอง ลิงก์แนะนำ และงาน Affiliate ในบัญชีนี้ หนังสือที่แลกด้วยคูปองจะถูกนำออก ส่วนงาน SmartGift และรายการที่คั่นหนังสือจะยังคงอยู่</p>${action('data-reset','รีเซ็ตบัญชีนี้','RotateCcw','secondary')}</section>`
}

export function notifications(a){
  const news=[{at:a.created,title:'ยินดีต้อนรับสู่ MEE REWARDS',body:'เก็บแต้มจากหลายร้านในบัญชีเดียว ทุก 25 แต้ม รับ 1 คะแนน',href:'#/earn',icon:'HandCoins'}]
  for(const c of a.coupons) {
    const r=byReward(c.reward)
    if(c.at>=a.created)news.push({at:c.at,title:'แลกรางวัลสำเร็จ',body:r.title,href:'#/coupon/'+c.code,icon:'Gift'})
    if(c.used)news.push({at:c.used,title:'ใช้คูปองแล้ว',body:r.title,href:'#/coupon/'+c.code,icon:'Ticket'})
    if(statusOf(c)==='active'&&c.expires-Date.now()<=7*day)news.push({at:c.expires-7*day,title:'คูปองใกล้หมดอายุ',body:r.title+' · '+dateText(c.expires),href:'#/coupon/'+c.code,icon:'Clock'})
  }
  for(const row of a.entries.filter(r=>r.at>=a.created&&r.amount))news.push({at:row.at,title:'ได้รับ '+money(row.amount)+' แต้ม',body:statement(row),href:'#/history',icon:'Coins'})
  for(const job of a.network?.jobs||[]){
    if(job.at<a.created)continue
    const titles={lead:'มีงานแนะนำใหม่',review:'กำลังตรวจยอด',ready:'ค่าคอมมิชชันรอจ่าย',sent:'รอยืนยันรับเงิน',paid:'ยืนยันรับเงินแล้ว',void:'ปิดงานแล้ว'}
    news.push({at:job.at,title:titles[job.status]+' · ทดลอง',body:byStore(job.key).name+' · '+job.id,href:'#/commission/'+job.id,icon:'HandCoins'})
  }
  return news.sort((a,b)=>b.at-a.at)
}
export function notifyPage(a){
  const list=notifications(a)
  return titleBar('การแจ้งเตือน','รายการล่าสุดของบัญชีทดลอง',list.some(n=>n.at>a.readAt)?action('data-read','อ่านทั้งหมดแล้ว','CheckCheck','secondary'):'')+
    `<div class="history">${list.map(n=>`<a href="${n.href}" class="movement ${n.at>a.readAt?'fresh':''}" data-news><span class="disc">${icon(n.icon)}</span><div><b>${esc(n.title)}</b><small>${esc(n.body)}</small></div><div><small>${dateText(n.at,true)} น.</small></div></a>`).join('')}</div>`
}
export function helpPage(){
  const faqs=[
    ['แต้มกับ MEE Point ต่างกันอย่างไร','แต้มได้จากร้านค้าหรือภารกิจ ทุก 25 แต้มจะรวมเป็น 1 MEE Point สำหรับแลกรางวัลโดยอัตโนมัติ เศษแต้มเก็บต่อได้ เช่น 15 แต้มจาก SmartGift กับ 10 แต้มจาก MUKU รวมเป็น 1 MEE Point คะแนนไม่มีมูลค่าเป็นเงินสด'],
    ['เริ่มสะสมจากหลายเว็บไซต์ได้อย่างไร','เลือก “สะสมแต้ม” แล้วลองรับแต้มจากใบเสร็จของแต่ละร้าน ดูผลได้ที่ประวัติคะแนน ขณะนี้ร้านค้าในเครือยังไม่ได้ส่งยอดสั่งซื้อจริงเข้าระบบ'],
    ['หลังแลกรางวัล ดูคูปองได้ที่ไหน','เปิดกระเป๋าของฉัน เลือกคูปองพร้อมใช้ กดดูรหัสและเงื่อนไข คูปองตัวอย่างใช้ได้ครั้งเดียวภายใน 30 วัน เมื่อใช้แล้วจะย้ายไปที่แท็บใช้แล้ว'],
    ['ลบบัญชีหรือเริ่มทดลองใหม่ได้ไหม','ที่บัญชีของฉัน เลือกรีเซ็ตบัญชีนี้แล้วกดยืนยัน ข้อมูลเก็บเฉพาะเครื่อง ลบข้อมูลเบราว์เซอร์แล้วจะกู้คืนไม่ได้ โปรดใช้ชื่อเล่นเท่านั้นและอย่ากรอกข้อมูลส่วนบุคคลจริง'],
    ['การแนะนำลูกค้าได้คะแนนด้วยไหม','แนะนำสินค้าผ่าน MEE Affiliate รับค่าคอมมิชชันตัวอย่างเป็นบาท ส่วนโปรแกรมชวนเพื่อนรับแต้มให้คนละ 25 แต้มเมื่อเพื่อนใหม่ใช้ใบเสร็จแรกและผู้ชวนเปิดลิงก์ยืนยัน ทั้งสองโปรแกรมแยกกัน ไม่มีการจ่ายเงินจริง'],
    ['เปิดอ่าน E-book ได้ที่ไหน','เลือก E-book จากหน้าแรก แตะเปิดอ่านฟรีหรือเปิดตัวอย่าง หากต้องการเก็บไว้ ให้แตะที่คั่นหนังสือ เปิดชั้นของฉันเพื่อดูเล่มที่เคยอ่านหรือแลกไว้'],
    ['ใช้คูปองหนังสืออย่างไร','เปิดคูปองจากกระเป๋า เลือกเล่ม แล้วกดยืนยันเพื่อเก็บในชั้นของฉัน ใช้คูปองได้หนึ่งครั้งและกลับมาอ่านเล่มเดิมได้จากบัญชีเดิมในเบราว์เซอร์นี้'],
    ['เปิด PDF จากเครื่องได้ไหม','ในหน้า E-book เลือกเปิด PDF จากเครื่อง ไฟล์จะอยู่ในเครื่องของคุณ เมื่อออกจากหน้าอ่าน ต้องเลือกไฟล์ใหม่'],
    ['ฝากไหว้กับ MUPLACE อย่างไร','เปิดหน้าร้าน MUPLACE แล้วเลือกเริ่มฝากไหว้ ใช้แบบร่างเตรียมข้อความสำหรับสอบถามรอบที่วิหารเซียนมันตระสยาม จากนั้นส่งเองทาง LINE @mujeen และรอทีมงานยืนยันรอบ'],
    ['สมัครเป็นร้านค้าได้ไหม','ระบบนี้รวมเฉพาะร้านค้าในเครือของเรา ยังไม่เปิดรับร้านค้าภายนอก']
  ]
  return `<div class="narrow">${titleBar('วิธีใช้และเงื่อนไข','ข้อมูลตัวอย่างสำหรับทดลองหน้าสมาชิก ไม่มีการเก็บเงินหรือมอบสิทธิ์จริง')}
    <div class="faq">${faqs.map(([t,d],i)=>`<details ${i?'':'open'}><summary>${t}${icon('ChevronDown',18)}</summary><p>${d}</p></details>`).join('')}</div>
    <div class="buttons">${link('#/earn','ลองสะสมแต้ม','Coins')}${link('#/rewards','แลกรางวัล','Gift','secondary')}</div></div>`
}
