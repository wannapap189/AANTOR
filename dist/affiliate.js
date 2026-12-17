import {programs,program,chosen,channels,rateFor,rateLabel,bonus,stageNames,voidReasons,cash,calculate,satang,summary,
  publicLink,inviteURL,siteURL,ticketURL,validInvite,validateLink,destination,readTicket,newLink,addLead,
  acceptTicket,advance,initialNetwork,validNetwork} from './affiliate-model.js'
import {esc,icon,link,action,picture,select,options,empty,route,notify,copy,openDialog,closeDialog,dateText,modalError,sectionHead,textLink} from './ui.js'
import {makeId} from './smartgift-model.js'
import {byStore} from './rewards-data.js'
import {thaiDay,account} from './ledger.js'
import {enroll} from './affiliate-model.js'
import {books} from './data.js'
import {bookCover} from './library.js'

const $=s=>document.querySelector(s)
const path=(tab='',params={})=>route('partner',{tab,...params})
const date=t=>dateText(t)
const subnav=[['','ภาพรวม','LayoutGrid'],['programs','แคมเปญ','Megaphone'],['links','ลิงก์ของฉัน','Link'],['income','งานและรายได้','HandCoins'],['invite','ชวนเพื่อน','UserRoundPlus'],['terms','กติกา','FileText']]
const safe=(a,n)=>a.hidden?'••••':cash(n)
const amount=(a,n)=>'฿'+safe(a,n)
const goBack=(url,title)=>`<a class="crumb top-crumb" href="${esc(url)}">${icon('ChevronLeft',16)}${title}</a>`
const info=(text)=>`<p class="af-info">${icon('Info',17)}<span>${text}</span></p>`
const sampleNote='อัตราและรอบจ่ายตัวอย่าง · ไม่มีการโอนเงินจริง'
const maximum=Math.max(...programs.flatMap(p=>p.choices.map(([sku])=>rateFor(p.key,sku))))
function artwork(p,choice){
  const title=p.key==='books'&&books.find(b=>b.id===choice)
  if(title)return `<figure class="af-jacket af-art" aria-hidden="true">${bookCover(title)}</figure>`
  const img=p.key==='mujeen'?({sihuhata:'shop-sihuhata-front',kuman:'shop-kuman-fa-cai-front',immortal:'shop-gambling-immortal-front',menshen:'shop-menshen-front'})[choice]:
   p.key==='smartgift'?({note:'journal',kit:'giftset',usb:'usb'})[choice]:p.image
  // Each thumbnail sits next to its complete product name.
  return picture(img||p.image,'','af-art')
}
const unavailable=(msg='ไม่พบรายการในบัญชีนี้')=>empty(msg,'ตรวจสอบว่าคุณใช้บัญชีและเบราว์เซอร์เดิม หรือกลับไปเลือกแคมเปญใหม่',link('#/partner','กลับไปที่ MEE Affiliate'),'partner')
const ownCode=(s,code)=>[s.demo,s.personal].some(a=>a?.network?.code===code||a?.network?.links?.some(l=>l.ref===code))
export function ensureNetwork(a){
  if(!validNetwork(a.network))a.network=initialNetwork(a.sample)
}
const group=(body)=>`<div class="af">${body}</div>`
const qrBtn=(url)=>action(`data-aff="qr" data-url="${esc(url)}"`,'QR Code','QrCode','secondary')
const tag=(s)=>`<span class="af-stage af-${s}">${stageNames[s]}</span>`
const warn=()=>`<span class="af-label">ทดลอง</span>`
const pictureOf=(p)=>picture(p.image,p.brand,'af-art')
const tap=(label,cmd,ico,type='primary')=>action('data-aff="'+cmd+'"',label,ico,type)
export function affiliateStrip(a){
  return `<section class="af-take block">${picture('partner')}
    <div><h2>MEE Affiliate · คอมมิชชันตัวอย่างสูงสุด ${maximum}%</h2><p>เลือกสินค้าตามเรตที่สนใจ หรือชวนเพื่อนใหม่รับแต้มทั้งคู่</p></div>
    <div class="buttons">${link('#/partner','ดู Affiliate','HandCoins')}${link(path('invite'),'ชวนเพื่อน','UserRoundPlus','secondary')}</div>
  </section>`
}
function stats(a){
  const n=a.network,s=summary(n.jobs)
  const next=n.jobs.filter(j=>j.status==='ready').sort((x,y)=>x.payAt-y.payAt)[0]
  return `<section class="af-balance">
    <div class="af-primary">
      <div class="af-balance-top"><div><div class="af-flex">${icon('Wallet',21)}<h2>ค่าคอมมิชชันรอจ่าย</h2>
      <button class="af-privacy" data-hide aria-pressed="${a.hidden}" aria-label="${a.hidden?'แสดง':'ซ่อน'}ยอดเงิน">${icon(a.hidden?'EyeOff':'Eye',18)}</button></div>
      <strong class="af-money${s.ready>=1000000&&!a.hidden?' long-money':''}">${amount(a,s.ready)}</strong>
      <p>${next?'รอบจ่ายตัวอย่างถัดไป '+date(next.payAt):'ยังไม่มีรายการรอจ่าย'}</p></div>
      ${link(path('income',{status:'ready'}),'ดูรอบจ่าย','CalendarDays','secondary')}</div>
      <div class="af-metrics">${[['review','รอตรวจยอด'],['sent','รอยืนยันรับ'],['paid','รับเงินแล้ว']].map(([k,t])=>`<a href="${path('income',{status:k})}"><span>${t}</span><b>${amount(a,s[k])}</b></a>`).join('')}</div>
    </div>
    <div class="af-invite-teaser">
      <div><span>ชวนเพื่อนใหม่</span><h2>รับคนละ <strong>${bonus} แต้ม</strong></h2>
        <p>เมื่อเพื่อนรับแต้มจากใบเสร็จแรก<br>แล้วส่งลิงก์กลับให้คุณยืนยัน</p>
        ${link(path('invite'),'รับลิงก์ชวนเพื่อน','UserRoundPlus')}</div>${picture('partner')}
    </div>
  </section>`
}
function cards(list){
  return `<div class="af-cards">${list.map(p=>`<a class="af-card" href="#/promote/${p.key}">
    <div>${pictureOf(p)}<span>${rateLabel(p)} ตัวอย่าง</span></div>
    <section><span>${p.brand}</span><h3>${p.name}</h3>
      <b>สร้างลิงก์${icon('ChevronRight',17)}</b>
    </section></a>`).join('')}</div>`
}
function table(a,rows){
  return `<div class="af-rows">${rows.map(j=>{
    const p=program(j.key)
    return `<a class="af-row" href="#/commission/${j.id}">
      ${artwork(p,j.choice)}<div><b>${p.brand} · ${j.rate}%</b><small>${esc(chosen(p,j.choice))}</small><small>${date(j.at)} · ${channels[j.channel]}${j.simulated?' · ตัวอย่าง':''}</small></div>
      ${tag(j.status)}
      <strong>${j.status==='lead'?'รอยอด':amount(a,j.status==='void'?0:j.fee)}</strong>
      ${icon('ChevronRight',18)}</a>`
  }).join('')}</div>`
}
function quickIntro(){
  return `<div class="af-sequence">${[
    ['Link','สร้างลิงก์','เลือกแคมเปญและช่องทาง'],
    ['Send','ส่งให้ลูกค้า','ใช้ข้อความแนะนำหรือ QR'],
    ['FileText','รับเลขงาน','เปิดลิงก์ที่ลูกค้าส่งกลับ'],
    ['HandCoins','ติดตามรายได้','ดูยอดและรอบจ่ายตัวอย่าง']
  ].map(([i,t,p])=>`<div>${icon(i,23)}<div><b>${t}</b><span>${p}</span></div></div>`).join('')}</div>`
}
function overview(a){
  const rows=a.network.jobs.slice().sort((x,y)=>y.at-x.at).slice(0,4)
  return stats(a)+`<section class="af-block">${sectionHead('แคมเปญแนะนำ',path('programs'),'ดูทั้งหมด '+programs.length+' แคมเปญ')}
    ${cards(['books','smartgift','mantralo','mujeen'].map(program))}
    <div class="af-rate-more">${textLink(path('rates'),'เปรียบเทียบอัตรารายสินค้าและรายได้เป็นบาท')}</div></section>
    <section class="af-block">${sectionHead('งานล่าสุด',path('income'))}
      ${rows.length?table(a,rows):quickIntro()}</section>
    <section class="af-block">${sectionHead('เช็กค่าคอมมิชชันก่อนแชร์',path('terms'),'วิธีคำนวณ')}${calculator(programs[0],true)}</section>`
}
function incomeRows(a,p){
  const order=p.order||''
  return a.network.jobs.filter(j=>(!p.status||j.status===p.status)&&(!p.campaign||j.key===p.campaign)&&
    (!p.channel||p.channel===j.channel)&&(!p.ref||p.ref===j.ref)&&(!p.q||j.id.toLowerCase().includes(p.q.trim().toLowerCase())))
    .sort((x,y)=>order==='fee'?((y.status==='void'?0:y.fee)-(x.status==='void'?0:x.fee)):y.at-x.at)
}
function income(a,p){
  const rows=incomeRows(a,p),s=summary(rows)
  const filter=Object.keys(p).some(k=>k!=='tab'&&p[k])
  return `<section class="af-block">${sectionHead('งานและรายได้','./smartgift.html#jobs','งาน SmartGift เดิม')}
    <div class="af-totals">${[['review','รอตรวจยอด'],['ready','รอจ่าย'],['sent','รอยืนยันรับ'],['paid','รับเงินแล้ว']].map(([k,t])=>`<div><span>${t}</span><b>${amount(a,s[k])}</b></div>`).join('')}</div>
    <form id="income-filter" class="af-controls">
      <label class="search">${icon('Search',19)}<input name="q" placeholder="ค้นหาเลขงาน" aria-label="ค้นหาเลขงาน" maxlength="32" type="search" value="${esc(p.q)}"><button aria-label="ค้นหา">${icon('ChevronRight',17)}</button></label>
      ${select('สถานะ','status',[['','ทุกสถานะ'],...Object.entries(stageNames)],p.status)}
      ${select('แคมเปญ','campaign',[['','ทุกแคมเปญ'],...programs.map(p=>[p.key,p.brand])],p.campaign)}
      ${select('ช่องทาง','channel',[['','ทุกช่องทาง'],...Object.entries(channels)],p.channel)}
      ${select('เรียงตาม','order',[['','อัปเดตล่าสุด'],['fee','รายได้มากก่อน']],p.order)}
    </form>
    <div class="af-export"><span>${rows.length} งาน${p.ref?' จากลิงก์ที่เลือก':''} · รวมเฉพาะรายการที่แสดง</span><div>${filter?textLink(path('income'),'ล้างตัวกรอง'):''}${rows.length?tap('ดาวน์โหลด CSV','csv','Download','secondary'):''}</div></div>
    ${rows.length?table(a,rows):empty('ยังไม่มีงานในรายการนี้','ลูกค้าต้องส่งลิงก์สรุปกลับมาให้คุณเปิดและบันทึกก่อนจึงจะเห็นเลขงาน',link(path('links'),'ดูลิงก์ของฉัน'),'wallet')}
    ${info('ยอดรอตรวจอาจเปลี่ยนแปลงได้ งานยกเลิกและคืนเต็มจำนวนคิดเป็นศูนย์ ไฟล์ CSV มีจำนวนเงินแม้จะซ่อนยอดบนหน้าจอ')}
    </section>`
}
function links(a){
  const n=a.network
  return `<section class="af-block">${sectionHead('ลิงก์ของฉัน ('+n.links.length+')',path('programs'),'สร้างลิงก์')}
    ${n.links.length?`<div class="af-rows">${n.links.map(l=>{
      const p=program(l.key)
      return `<article class="af-link-row">${artwork(p,l.choice)}<div><b>${chosen(p,l.choice)}</b><small>${p.brand} · ${rateFor(p.key,l.choice)}% ตอนนี้ · ${channels[l.channel]} · ${date(l.at)}</small></div>
        ${textLink(path('income',{ref:l.ref}),n.jobs.filter(j=>j.ref===l.ref).length+' งาน')}
        <div class="buttons">${action(`data-copy="${esc(publicLink(location.href,l))}"`,'คัดลอก','Copy','secondary')}${link('#/link/'+l.ref,'แชร์ / QR','Share2')}</div></article>`
    }).join('')}</div>`:empty('สร้างลิงก์แรกของคุณ','เลือกหนึ่งแคมเปญและระบุช่องทางที่ต้องการแชร์',link(path('programs'),'เลือกแคมเปญ','Link'),'partner')}
    ${info('จำนวนงานหมายถึงเลขงานที่คุณเพิ่มในเบราว์เซอร์นี้เท่านั้น ไม่มีการนับยอดคลิกหรือยอดขายข้ามเครื่องอัตโนมัติ')}
    ${textLink('./smartgift.html#partner','เปิดลิงก์ SmartGift ที่สร้างไว้ก่อนหน้านี้')}</section>`
}
function calculator(p,choose=false,job=null,choice=p.choices[0][0]){
  const rate=job?.rate??rateFor(p.key,choice)
  const values=calculate(p.amount*100,0,rate)
  return `<div data-program="${p.key}" data-choice="${choice}" data-fixed="${job?.rate??''}" class="af-calc ${choose?'with-choice':''}">
    <div class="af-calc-fields">
      ${choose?select('คำนวณค่าคอมมิชชันของแคมเปญ','estimate',programs.map(o=>[o.key,o.brand]),p.key)+select('สินค้าที่คำนวณ','estimate-product',p.choices,choice):''}
      <div><label class="field">ยอดรวม (บาท)<input type="number" min="0" max="99999999.99" step=".01" inputmode="decimal" name="gross" value="${p.amount}" required></label>
      <label class="field">ยอดหักออก (บาท)<input type="number" min="0" max="99999999.99" step=".01" inputmode="decimal" name="excluded" value="0" required></label></div>
      <small class="af-basis">${p.basis}</small>
    </div>
    <div class="af-calc-result" aria-live="polite"><span>ค่าคอมมิชชันตัวอย่าง</span>
      <b>฿${cash(values.fee)}</b><small>${cash(values.base)} บาท × ${rate}%</small></div>
    ${job?'<button class="btn primary" type="submit">จำลองลูกค้าชำระแล้ว</button>':''}
  </div>`
}
function programPicker(p){
  return `<section class="af-block">${sectionHead('เลือกแคมเปญ',path('terms'),'อ่านเงื่อนไข')}
    ${quickIntro()}
    ${textLink(path('rates'),'เทียบค่าคอมมิชชันรายสินค้า')}
    <div class="af-groups">${[['','ทั้งหมด'],['goods','สินค้า'],['service','บริการและคอร์ส'],['books','E-book']].map(([key,name])=>`<a href="${path('programs',{group:key})}" ${(p.group||'')===key?'aria-current="page"':''}>${name}</a>`).join('')}</div>
    ${cards(programs.filter(x=>!p.group||(['mantralo','muplace'].includes(x.key)?'service':x.key==='books'?'books':'goods')===p.group))}
  </section>`
}
function terms(){
  const details=[
    ['สิทธิ์เป็นของใคร','แนะนำลูกค้าโดยตรงเท่านั้น ลูกค้าเปิดลิงก์ที่มีรหัสและส่งลิงก์สรุปคืนให้ผู้แนะนำ หากมีหลายคนแนะนำโครงการเดียวกัน ให้ร้านตรวจเลขงานและการรับเรื่องก่อนตัดสินสิทธิ์ ไม่ให้ค่าตอบแทนซ้ำหรือจากการแนะนำตนเอง'],
    ['คำนวณจากยอดไหน','ใช้ยอดสุทธิหลังหักส่วนลด รายการคืน ภาษี ค่าขนส่ง และยอดที่ไม่เข้าเกณฑ์ คูณอัตราของสินค้าที่ลูกค้าเลือกจริงในวันที่บันทึกงาน ปัดเป็นสตางค์ครั้งเดียวต่อรายการ งานเดิมจะใช้อัตราที่บันทึกไว้ แม้อัตราสำหรับงานใหม่จะเปลี่ยนไป'],
    ['ตัวอย่างการคำนวณ',`สมุดโน้ตพิมพ์โลโก้ ยอดรวม 21,500 บาท หักรายการที่ไม่เข้าเกณฑ์ 1,500 บาท เหลือ 20,000 บาท คูณ ${rateFor('smartgift','note')}% ได้ค่าคอมมิชชันตัวอย่าง ${cash(calculate(2000000,0,rateFor('smartgift','note')).fee)} บาท`],
    ['เมื่อไรจึงได้รับเงิน','เมื่อลูกค้าชำระครบและตรวจสอบยอดแล้ว งานจึงเข้าสถานะรอจ่าย ตัวอย่างใช้รอบวันที่ 15 และวันสุดท้ายของเดือน โดยเลือกรอบแรกหลังวันอนุมัติตามเวลาไทย ผู้แนะนำค่อยยืนยันหลังตรวจสอบยอดโอนแล้ว'],
    ['งานซ้ำ ยกเลิก หรือคืนสินค้า','ตรวจสอบเลขงานก่อนนำเข้า งานซ้ำที่ปิดแล้วหรืองานคืนเต็มจำนวนจะไม่นำมารวมเป็นรายได้ หากคืนบางส่วน ให้หักยอดคืนก่อนคำนวณ เมื่อยอดไม่ตรง ให้คัดลอกสรุปงานจากหน้ารายละเอียดเพื่อตรวจสอบกับร้าน'],
    ['การชวนเพื่อน','แต้มต้อนรับตัวอย่างใช้กับสมาชิกใหม่ที่เข้าจากลิงก์ชวนและรับแต้มจากใบเสร็จแรก เพื่อนส่งลิงก์ยืนยันกลับให้ผู้ชวนเพื่อรับคนละ 25 แต้ม เพื่อนหนึ่งบัญชีส่งผลได้ครั้งเดียว ไม่มีค่าคอมมิชชันเป็นเงินหรือการรับผลต่อกันหลายชั้น'],
    ['แชร์อย่างไร','บอกผู้รับว่าคุณอาจได้รับค่าคอมมิชชัน แนะนำเฉพาะสิ่งที่ตรงความสนใจ ใช้ข้อความและภาพของแบรนด์ตามที่ได้รับอนุญาต หลีกเลี่ยงการส่งซ้ำและการรับประกันผลหรือรายได้'],
    ['ขอบเขตการทดลอง','ใช้บัญชีและเบราว์เซอร์เดิมเพื่อเปิดลิงก์สรุป ไม่มีการซิงก์ข้ามเครื่อง ตรวจสอบยอดขายจริง หรือจ่ายเงินจริง การล้างข้อมูลเบราว์เซอร์ทำให้ลิงก์และงานที่เก็บไว้หายไป']
  ]
  return `<div class="af-block af-terms"><h2>กติกาแนะนำและรับค่าคอมมิชชัน</h2>
    ${info('อัตราและรอบจ่ายเป็นสมมติฐานสำหรับทดลองหน้าจอเท่านั้น เงื่อนไขจริงต้องได้รับการยืนยันจากแต่ละแบรนด์ก่อนเริ่มงาน')}
    ${quickIntro()}
    <div class="faq">${details.map(([title,text],i)=>`<details ${i===1?'open':''}><summary>${title}${icon('ChevronDown',16)}</summary><p>${text}</p></details>`).join('')}</div>
    ${calculator(programs[0],true)}
    <div class="buttons">${link(path('programs'),'เลือกแคมเปญ','Megaphone')}${link('./smartgift.html#terms','กติกา SmartGift','FileText','secondary')}</div>
  </div>`
}
export function partnerPage(a,p){
  const tab=p.tab==='rates'||subnav.some(([key])=>key===p.tab)?p.tab:''
  const content={'':overview,programs:()=>programPicker(p),links,income,invite,terms,rates:()=>compareRates(p)}
  return group(`<div class="af-title"><div><div class="af-flex"><h1>MEE Affiliate</h1><a class="af-label" href="#/partner?tab=rates" aria-label="เทียบอัตราตัวอย่างสูงสุด ${maximum}%">สูงสุด ${maximum}% · ทดลอง ${icon('ChevronRight',15)}</a></div>
    <p>${sampleNote}</p></div>
    ${link(path('programs'),'สร้างลิงก์แนะนำ','Plus')}</div>
    <nav class="af-nav" aria-label="ศูนย์ผู้แนะนำ">${subnav.map(([k,t,i])=>`<a href="${path(k)}" ${(tab==='rates'?'programs':tab)===k?'aria-current="page"':''}>${icon(i,18)}${t}</a>`).join('')}</nav>
    ${content[tab](a,p)}`)
}
function head(title,url=path(),label='MEE Affiliate'){
  return goBack(url,label)+`<div class="af-title"><div class="af-flex"><h1>${esc(title)}</h1>${warn()}</div>${textLink(path('terms'),'กติกา')}</div>`
}
function rateOptions(p){return p.choices.map(([id,t])=>[id,rateFor(p.key,id)+'% · '+t])}
function preview(p,choice='',offer=true){
  return `<aside class="af-preview">${artwork(p,choice)}
    <div><span>${p.brand}</span><h2>${chosen(p,choice)}</h2>
    ${offer?`<b>ค่าคอมมิชชันตัวอย่าง ${rateFor(p.key,choice)}%</b><p>${p.basis}</p>`:`<p>${p.key==='books'?'เลือกดูบทอ่านจากชั้น E-book ใน MEE REWARDS':byStoreDescription(p)}</p>`}</div></aside>`
}
function byStoreDescription(p){return byStore(p.key)?.about||p.name}
export function promotePage(a,key,p){
  const offer=program(key)
  if(!offer)return unavailable()
  const choice=offer.choices.some(([id])=>p.choice===id)?p.choice:offer.choices[0][0]
  return group(head('สร้างลิงก์แนะนำ',path('programs'),'เลือกแคมเปญ')+`<div class="af-duo">${preview(offer,choice)}
    <form class="af-panel af-form" id="af-create">
      <h2>เลือกปลายทางและช่องทาง</h2>
      ${offer.choices.length?`<label class="field">${key==='books'?'หนังสือ':'สินค้าหรือบริการ'}<select name="choice">${options(rateOptions(offer),choice)}</select></label>`:''}
      <fieldset><legend>แชร์ผ่านช่องทางไหน</legend><div class="af-channels">${Object.entries(channels).map(([value,t],i)=>`<label><input type="radio" name="channel" required value="${value}" ${!i?'checked':''}><span>${t}</span></label>`).join('')}</div></fieldset>
      <button class="btn primary" type="submit">${icon('Link',19)}สร้างลิงก์และ QR Code</button>
      ${info('สินค้าและช่องทางเดิมจะใช้ลิงก์เดิม อัตราจะยึดตามสินค้าจริงในวันที่บันทึกงาน')}
      ${textLink(path('links'),'ดูลิงก์ที่สร้างไว้')}
    </form>
  </div><section class="af-block">${sectionHead('ลองคำนวณค่าคอมมิชชันตัวอย่าง')}
    ${calculator(offer,false,null,choice)}${info('ระบุค่าขนส่ง ส่วนลด ภาษี และยอดอื่นที่ไม่เข้าร่วมในช่องยอดหักออก โดยหักเฉพาะส่วนที่ยังรวมอยู่ในยอดรวม')}</section>`)
}
function shareBox(url,message,title='ลิงก์แนะนำของคุณ',qr=true){
  return `<div class="af-panel af-share">
    <h2>${title}</h2>
    <div class="af-url"><input aria-label="${title}" readonly value="${esc(url)}"><button data-copy="${esc(url)}" aria-label="คัดลอกลิงก์">${icon('Copy',17)}คัดลอก</button></div>
    <label class="field">ข้อความพร้อมแชร์<textarea readonly rows="3">${esc(message)}</textarea></label>
    <div class="buttons">${tap('แชร์ลิงก์','share','Share2')}${action(`data-copy="${esc(message+'\n'+url)}"`,'คัดลอกข้อความ','Copy','secondary')}${qr?qrBtn(url):''}</div>
    <small>คุณเลือกผู้รับก่อนส่งเองได้ทุกครั้ง</small>
  </div>`
}
function guidelines(smart){
  return info(smart?'เมื่อลูกค้ากรอกคำขอราคา ให้ลูกค้าส่ง “ลิงก์สรุปงาน” จาก SmartGift กลับมา เปิดลิงก์ในบัญชีนี้เพื่อบันทึกงาน':'ให้ลูกค้าเลือก “รับเลขงานทดลอง” แล้วส่งลิงก์สรุปกลับมา เปิดด้วยบัญชีเดิมเพื่อบันทึกงาน การกดลิงก์อย่างเดียวไม่มีรายได้')
}
export function linkPage(a,id){
  const l=a.network.links.find(x=>x.ref===id)
  if(!l)return unavailable()
  const p=program(l.key),url=publicLink(location.href,l)
  const copyText=`ขอแนะนำ ${chosen(p,l.choice)} จาก ${p.brand} ลองดูรายละเอียดได้ที่ลิงก์นี้ ผู้แนะนำอาจได้รับค่าคอมมิชชันหากมีการสั่งซื้อ (ลิงก์ทดลอง)`
  return group(head('แชร์ลิงก์ของฉัน',path('links'),'ลิงก์ของฉัน')+`<div class="af-duo">${preview(p,l.choice)}
    <div>${shareBox(url,copyText,'ลิงก์สำหรับ '+channels[l.channel])}
      ${guidelines(p.key==='smartgift')}
      <div class="buttons">${link(url,'ดูหน้าที่ลูกค้าเห็น','Eye','secondary')}${link(path('income',{ref:id}),'งานจากลิงก์นี้','FileText','secondary')}</div>
    </div></div>
    <div class="af-trial"><div><h3>อยากรู้ว่าได้รับเงินตอนไหน</h3><p>ลองเดินตามขั้นตอนจากเลขงานถึงการรับเงินด้วยงานสมมติ</p></div>
      ${tap('ลองติดตามงาน','trial','CirclePlay','secondary')}</div>`)
}
function invite(a,p){
  const net=a.network,url=inviteURL(location.href,net)
  const msg='มาลอง MEE REWARDS ด้วยกัน สมัครผ่านลิงก์นี้แล้วใช้ใบเสร็จแรก เราจะได้คนละ 25 แต้มทดลองเมื่อส่งลิงก์ยืนยันกลับมา'
  return `${p.receipt?inviteReceipt(a):''}<section class="af-block af-duo">
    <div class="af-invite"><div class="af-flex">${picture('member')}<div><h2>ชวนเพื่อน รับคนละ ${bonus} แต้ม</h2><p>25 แต้มเท่ากับ 1 MEE Point</p></div></div>
      <ol><li>เพื่อนใหม่เปิดลิงก์และสร้างบัญชีทดลอง</li><li>เพื่อนรับแต้มจากใบเสร็จแรก ได้แต้มต้อนรับทันที</li><li>เพื่อนส่งลิงก์ยืนยันกลับมา คุณเปิดลิงก์เพื่อรับแต้ม</li></ol>
      <div class="af-friends"><span>สำเร็จ <b>${net.credits.length} คน</b></span><span>ได้รับ <b>${bonus*net.credits.length} แต้ม</b></span></div>
      ${textLink('#/history','ดูประวัติแต้ม')}
    </div>
    ${shareBox(url,msg,'ลิงก์ชวนเพื่อนของคุณ')}</section>
    ${p.receipt?'':inviteReceipt(a)}
    ${info('ใช้ได้ครั้งเดียวต่อบัญชีเพื่อนใหม่ ชวนตัวเองไม่ได้ ไม่มีเงินค่าคอมมิชชันจากการสมัครหรือการชวนต่อ')}
    ${net.credits.length?`<div class="af-block">${sectionHead('เพื่อนที่ยืนยันแล้ว')}${net.credits.map(c=>`<div class="af-split"><span>${date(c.at)} · ${c.id}</span><b>+${bonus} แต้ม</b></div>`).join('')}</div>`:''}`
}
export function inviteReceipt(a){
  if(!a.invitedBy)return ''
  if(a.entries.some(x=>x.type==='invite'&&x.friend))return `<section class="af af-block">${shareBox(ticketURL(location.href,a.invitedBy,a.joinId),'ฉันได้รับแต้มต้อนรับแล้ว เปิดลิงก์นี้ในบัญชีผู้ชวนเพื่อรับ 25 แต้มทดลองได้เลย','ส่งลิงก์ยืนยันกลับให้เพื่อนที่ชวนคุณ',false)}</section>`
  return `<div class="af af-trial"><b>ต้อนรับเพื่อนใหม่ รับเพิ่ม 25 แต้มจากใบเสร็จแรก</b>${link('#/earn','เลือกร้านค้า','Coins')}</div>`
}
export function visitPage(state,key,params){
  const row={key,ref:params.ref,channel:params.channel,choice:params.choice}
  if(!validateLink(row)||key==='smartgift')return unavailable('ลิงก์แนะนำไม่ครบ')
  const p=program(key), owner=ownCode(state,row.ref)
  let ticket=''
  try{ticket=localStorage.getItem('mee-inquiry-'+row.ref)}catch{}
  const interested=/^JOB-[A-F0-9]{16}$/.test(ticket)
  return group(`<div class="af-duo af-visit">${preview(p,row.choice,false)}
    <section class="af-panel"><div class="af-flex">${warn()}<span>ผ่านลิงก์แนะนำ</span></div>
    <h1>สนใจ${esc(chosen(p,row.choice))}?</h1>
    <p>ผู้แนะนำอาจได้รับค่าคอมมิชชันจากรายการที่เข้าเงื่อนไข การเปิดลิงก์นี้ไม่มีค่าใช้จ่าย</p>
    <div class="buttons">${link(destination(p,row),p.key==='mantralo'&&row.choice!=='course'?'ดู MANTRALO':p.cta,'ExternalLink')}
    ${owner||interested||!rateFor(key,row.choice)?'':tap('รับเลขงานทดลอง','inquiry','FileText','secondary')}</div>
    ${info(owner?'นี่เป็นตัวอย่างลิงก์ของคุณ ลูกค้าสามารถขอเลขงานและเลือกส่งลิงก์สรุปกลับมาได้':!rateFor(key,row.choice)?'ขณะนี้สินค้านี้ไม่ร่วมรายการ':'การรับเลขงานช่วยแจ้งความสนใจให้ผู้แนะนำเมื่อคุณส่งลิงก์กลับเท่านั้น ไม่มีการสั่งซื้อ จองบริการ หรือส่งข้อมูลส่วนตัว')}
    </section></div><div class="af-inquiry">${!owner&&interested?inquiryBox(row.ref,ticket):''}</div>`)
}
function inquiryBox(ref,id){
  return shareBox(ticketURL(location.href,ref,id),'ฉันสนใจรายการที่คุณแนะนำ เลขงาน '+id+' เปิดลิงก์เพื่อเพิ่มงานทดลองได้เลย','ส่งสรุปคืนผู้แนะนำ',false)
}
export function collectPage(state,a,p){
  const ticket=readTicket(a.network,p)
  if(!ticket){
    const other=a.sample?state.personal:state.demo
    if(other&&validNetwork(other.network)&&readTicket(other.network,p)){
      return group(`<section class="af-landing"><h1>ลิงก์นี้เป็นของอีกบัญชี</h1><p>กลับไปใช้บัญชีที่สร้างลิงก์เพื่อรับรายการ</p>${tap('สลับบัญชีที่ตรงกับลิงก์','match','RefreshCw')}</section>`)
    }
    return unavailable('เลขงานหรือรหัสชวนไม่ตรงกับบัญชีนี้')
  }
  const {id,link:l,friend,duplicate}=ticket
  const offer=friend?null:program(l.key)
  return group(`<section class="af-landing">${picture(friend?'member':'partner')}${warn()}
    <h1>${duplicate?'บันทึกรายการนี้แล้ว':friend?'เพื่อนรับแต้มครั้งแรกแล้ว':'รับงานจากลิงก์แนะนำ'}</h1>
    ${friend?`<p>${duplicate?'คุณได้รับแต้มรายการนี้แล้ว':'รับเพิ่ม '+bonus+' แต้มทดลองเข้ากระเป๋าของคุณ'}</p>`:
    `<h2>${offer.brand} · ${chosen(offer,ticket.choice)}</h2><p>${ticket.qty?ticket.qty+' ชิ้น · ':''}เลขงาน ${id}</p>
    ${duplicate?'':info('อัตราตัวอย่าง '+rateFor(offer.key,ticket.choice)+'% ตามสินค้าที่ลูกค้าเลือก จะบันทึกอัตรานี้กับงาน ยังไม่มีการรับรองยอดชำระ')}`}
    ${duplicate?link(friend?'#/history':'#/commission/'+id,friend?'ดูประวัติแต้ม':'ดูงานนี้','Check'):tap(friend?'รับแต้มชวนเพื่อน':'เพิ่มงานของฉัน','accept','Plus')}
    ${info('ลิงก์สรุปเป็นข้อมูลสาธิต ตรวจสอบรายการก่อนยืนยัน ไม่มีชื่อ เบอร์โทร หรือข้อมูลการจ่ายเงิน')}</section>`)
}
function jobSummary(j){
  const title=chosen(program(j.key),j.choice)
  return ['สรุปงานตัวอย่าง MEE Affiliate',j.id,title,channels[j.channel],stageNames[j.status],
    'ฐานคำนวณ '+cash(j.base)+' บาท × '+j.rate+'%', 'คอมมิชชัน '+cash(j.status==='void'?0:j.fee)+' บาท',voidReasons[j.reason]].filter(Boolean).join('\n')
}
function jobPage(a,id){
  const j=a.network.jobs.find(row=>row.id===id)
  if(!j)return unavailable()
  const p=program(j.key),s=j.status,closed=s==='paid'||s==='void'
  const next={review:'จำลองตรวจยอดผ่าน',ready:'จำลองการโอนเงิน',sent:'ยืนยันได้รับเงินทดลอง'}
  return group(head('ติดตามค่าคอมมิชชัน',path('income'),'งานและรายได้')+
    `<div class="af-duo"><div class="af-panel af-receipt">
      <div class="af-flex">${artwork(p,j.choice)}<div><small>${p.brand} · ${channels[j.channel]}</small>
      <h2>${esc(chosen(p,j.choice))}${j.qty?' · '+Number(j.qty)+' ชิ้น':''}</h2></div></div>
      <div class="af-split"><span>เลขงาน</span><b>${j.id}</b></div>
      <div class="af-split"><span>อัตราวันที่บันทึกงาน</span><b>${j.rate}%</b></div>
      ${s!=='lead'?`<div class="af-split"><span>ยอดรวม</span><b>${amount(a,j.gross)}</b></div>
      <div class="af-split"><span>รายการหักออก</span><b>${j.excluded?'−':''}${amount(a,j.excluded)}</b></div>
      <div class="af-split"><span>ยอดเข้าเกณฑ์</span><b>${amount(a,j.base)}</b></div>`:''}
      <div class="af-split af-result"><span>คอมมิชชัน</span><b>${s==='lead'?'รอตรวจยอด':amount(a,s==='void'?0:j.fee)}</b></div>
      ${s==='void'?info('ปิดงาน · '+voidReasons[j.reason]+' จึงไม่นับรายได้'):s==='ready'?info('กำหนดจ่ายตัวอย่าง '+date(j.payAt)):info(p.basis)}
      <div class="buttons">${action(`data-copy="${esc(jobSummary(j))}"`,'คัดลอกสรุป','Copy','secondary')}
      ${j.ref?textLink('#/link/'+j.ref,'ดูลิงก์ต้นทาง'):''}</div>
    </div>
    <section class="af-panel"><div class="af-flex"><h2>สถานะงาน</h2>${tag(s)}</div>
      <ol class="af-timeline">${j.events.map((e,i)=>`<li>${icon('CircleCheck',19)}<b>${stageNames[e.name]}</b><span>${dateText(e.at,true)}</span></li>`).join('')}</ol>
      ${info(sampleNote)}
      ${closed?'':s==='lead'?`<form id="af-advance" data-from="lead">${calculator(p,false,j,j.choice)}</form>`:action(`data-aff="next" data-from="${s}"`,next[s],'ChevronRight')}
      ${['lead','review','ready'].includes(s)?`<details class="af-cancel"><summary>ลองกรณียกเลิกหรือคืนสินค้า</summary>
      <form id="af-cancel" data-from="${s}">${select('เหตุผล','reason',Object.entries(voidReasons))}<button class="btn secondary" type="submit">ปิดงานทดลอง</button></form></details>`:''}
    </section></div>`)
}
export const partnerRoutes=['partner','affiliate','promote','link','via','join','collect','commission']
export function affiliateView(state,a,{area,id,params:p}){
  const pages={partner:()=>partnerPage(a,p),affiliate:()=>partnerPage(a,p),promote:()=>promotePage(a,id,p),
    link:()=>linkPage(a,id),via:()=>visitPage(state,id,p),join:()=>joinPage(state,id),collect:()=>collectPage(state,a,p),commission:()=>jobPage(a,id)}
  return pages[area]()
}
function download(href,filename){
  const a=document.createElement('a')
  a.href=href
  a.download=filename
  document.body.append(a)
  a.click()
  a.remove()
}
function exportCSV(rows){
  const data=[['เลขงาน','แคมเปญ','รายการ','ช่องทาง','สถานะ','ฐานคำนวณ (บาท)','อัตรา (%)','คอมมิชชัน (บาท)','กำหนดจ่าย','เหตุผล','ข้อมูล'],
    ...rows.map(j=>[j.id,program(j.key).brand,chosen(program(j.key),j.choice),channels[j.channel],stageNames[j.status],
      (j.base/100).toFixed(2),j.rate,((j.status==='void'?0:j.fee)/100).toFixed(2),j.payAt&&j.status!=='void'?thaiDay(j.payAt):'',voidReasons[j.reason]||'','ตัวอย่าง'])]
  const text=data.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n')
  const url=URL.createObjectURL(new Blob(['\uFEFF'+text],{type:'text/csv;charset=utf-8'}))
  download(url,'MEE-Affiliate-'+thaiDay()+'.csv')
  setTimeout(()=>URL.revokeObjectURL(url),1500)
}
async function openQR(url){
  const {default:qrcode}=await import('./vendor/qrcode.js')
  const qr=qrcode(0,'M')
  qr.addData(url)
  qr.make()
  const n=qr.getModuleCount(), size=12
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=(n+8)*size
  const c=canvas.getContext('2d')
  c.fillStyle='white';c.fillRect(0,0,canvas.width,canvas.height)
  c.fillStyle='#211c34'
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))c.fillRect((x+4)*size,(y+4)*size,size,size)
  const png=canvas.toDataURL()
  openDialog('สแกนเพื่อเปิดลิงก์',`<div class="af-qr"><img alt="QR Code สำหรับแชร์ลิงก์" src="${png}">
    <p>${esc(url)}</p><div class="buttons"><a class="btn primary" download="MEE-REWARDS-QR.png" href="${png}">${icon('Download',18)}บันทึกภาพ QR</a>${action(`data-copy="${esc(url)}"`,'คัดลอกลิงก์','Copy','secondary')}</div></div>`)
}
function refreshCalc(box,node){
  const get=sel=>box.querySelector(sel)
  if(node?.name==='estimate'){
    const p=program(node.value)
    box.dataset.program=p.key
    get('[name=estimate-product]').innerHTML=options(rateOptions(p))
    get('[name=gross]').value=p.amount
    get('[name=excluded]').value=0
    get('.af-basis').textContent=p.basis
  }
  const sku=get('[name=estimate-product]')?.value||box.dataset.choice
  const rate=box.dataset.fixed!==''?Number(box.dataset.fixed):rateFor(box.dataset.program,sku)
  const out=get('.af-calc-result')
  try{
    const v=calculate(satang(get('[name=gross]').value),satang(get('[name=excluded]').value||0),rate)
    out.querySelector('b').textContent='฿'+cash(v.fee)
    out.querySelector('small').textContent=cash(v.base)+' บาท × '+rate+'%'
  }catch(err){
    out.querySelector('b').textContent='—'
    out.querySelector('small').textContent=err.message
  }
}
export function mountAffiliate(){
  if($('#af-compare'))$('#af-compare').onchange=e=>e.target.form.requestSubmit()
  if($('#income-filter'))$('#income-filter').onchange=e=>{if(e.target.type==='search'&&!e.target.value)e.target.form.requestSubmit()}
  const choice=$('#af-create [name=choice]')
  if(choice)choice.onchange=()=>{
    const box=$('.af-calc'),p=program(box.dataset.program)
    box.dataset.choice=choice.value
    $('.af-preview').outerHTML=preview(p,choice.value)
    refreshCalc(box)
  }
  for(const el of document.querySelectorAll('.af-calc'))el.oninput=e=>refreshCalc(el,e.target)
}
export async function handleAffiliate(el,{user,state:stateAtClick,current,sync,read,save,navigate,render}){
  const {area,id,params}=current(), data=el.dataset
  const cmd=data.aff||el.id
  const submitted=el.tagName==='FORM'?Object.fromEntries(new FormData(el)):{}
  if(cmd==='qr')return openQR(data.url)
  if(cmd==='csv')return exportCSV(incomeRows(user,params))
  if(cmd==='share'){
    const box=el.closest('.af-share')
    const url=box.querySelector('input').value,text=box.querySelector('textarea').value
    if(navigator.share)try{await navigator.share({title:'MEE REWARDS',text,url});return}catch(err){if(err.name==='AbortError')return}
    return copy(text+'\n'+url)
  }
  if(cmd==='af-compare')return navigate(path('rates',submitted))
  if(cmd==='income-filter')return navigate(path('income',{...submitted,ref:params.ref}))
  if(cmd==='inquiry'){
    const name='mee-inquiry-'+params.ref
    let ticket=makeId('JOB')
    try{
      const old=localStorage.getItem(name)
      if(/^JOB-[A-F0-9]{16}$/.test(old))ticket=old
      else localStorage.setItem(name,ticket)
    }catch{}
    $('.af-inquiry').innerHTML=inquiryBox(params.ref,ticket)
    $('.af-inquiry').scrollIntoView({block:'nearest'})
    el.disabled=true
    el.textContent='รับเลขงานแล้ว'
    return
  }
  const run=()=>{
    sync()
    const {a,state}=read()
    if(user.number!==a.number||stateAtClick.active!==state.active)throw Error('สลับบัญชีแล้ว กรุณาเปิดรายการอีกครั้ง')
    const net=a.network
    if(cmd==='af-join'){
      const nickname=submitted.nickname.trim()
      if(!nickname||nickname.length>20)throw Error('กรุณาระบุชื่อเล่น')
      if(state.personal||ownCode(state,id))throw Error('คำชวนนี้ใช้ได้กับสมาชิกใหม่เท่านั้น')
      const member=account(false,Date.now(),nickname)
      ensureNetwork(member)
      enroll(member,id,[net.code])
      state.personal=member
      state.active='personal'
      save()
      return navigate('#/earn')
    }
    if(cmd==='match'){
      const other=a.sample?state.personal:state.demo
      if(!other||!readTicket(other.network,params))throw Error('ไม่พบรหัสของคุณ')
      state.active=a.sample?'personal':'demo'
      save()
      return render()
    }
    if(cmd==='af-create'){
      const item=newLink(net,id,submitted.choice,submitted.channel)
      save()
      return navigate('#/link/'+item.ref)
    }
    if(cmd==='accept'){
      const job=acceptTicket(a,params)
      save()
      return navigate(job?'#/commission/'+job.id:'#/history')
    }
    if(cmd==='trial'){
      const source=net.links.find(l=>l.ref===id)
      if(!source)throw Error('ไม่พบลิงก์แนะนำ')
      const prior=net.jobs.find(j=>j.simulated&&j.ref===id&&!['paid','void'].includes(j.status))
      const job=prior||addLead(net,source)
      save()
      return navigate('#/commission/'+job.id)
    }
    if(['next','af-advance','af-cancel'].includes(cmd)){
      const job=net.jobs.find(j=>j.id===id)
      advance(job,data.from,submitted)
      save()
      render(false)
      notify('งานทดลอง · '+stageNames[job.status])
      $('.af-timeline')?.scrollIntoView({block:'nearest'})
    }
  }
  try{
    if(navigator.locks)await navigator.locks.request('mee-member-v1',run)
    else run()
  }catch(err){modalError(err)}
}
function compareRates(params){
  const sort=params.rank==='money'?'money':'rate'
  const rows=programs.flatMap(p=>p.choices.map(([choice,title])=>{
    const rate=rateFor(p.key,choice),base=p.amount*100
    return {p,choice,title,rate,base,money:calculate(base,0,rate).fee}
  })).filter(r=>!params.brand||r.p.key===params.brand).sort((x,y)=>y[sort]-x[sort]||y.rate-x.rate)
  return `<section class="af-block af-compare">
    ${sectionHead('เปรียบเทียบค่าคอมมิชชัน',path('programs'),'ดูแคมเปญ')}
    <p>${rows.length} รายการ · ตัวเลขคำนวณจากยอดสุทธิสมมติของแต่ละหมวด เลือกสินค้าเพื่อเปลี่ยนยอดและสร้างลิงก์</p>
    <form id="af-compare" class="af-controls">
      ${select('เลือกร้าน','brand',[['','ทุกร้านและ E-book'],...programs.map(p=>[p.key,p.brand])],params.brand)}
      ${select('เรียงอัตรา','rank',[['rate','เปอร์เซ็นต์สูงก่อน'],['money','ตัวอย่างรายได้สูงก่อน']],sort)}
      ${params.brand?textLink(path('rates'),'ล้างตัวกรอง'):''}
    </form>
    <div class="af-rows">${rows.map(r=>`<a class="af-rate-row" href="${route('promote/'+r.p.key,{choice:r.choice})}">
      ${artwork(r.p,r.choice)}<div><small>${r.p.brand}</small><b>${r.title}</b></div>
      <strong>${r.rate}%</strong><span><small>ยอดตัวอย่าง ฿${r.p.amount.toLocaleString('en-US')}</small>รับ ฿${cash(r.money)}</span>${icon('ChevronRight',17)}
    </a>`).join('')}</div></section>`
}
export function joinPage(state,code){
  if(!validInvite(code))return unavailable('ลิงก์ชวนเพื่อนไม่ถูกต้อง')
  const own=ownCode(state,code)
  return group(`<section class="af-landing">${picture('member')}${warn()}<h1>เพื่อนชวนคุณมาเก็บแต้ม</h1><p>สมัครผ่านลิงก์นี้แล้วใช้ใบเสร็จแรก รับเพิ่ม 25 แต้ม หรือ 1 MEE Point จากนั้นส่งลิงก์ยืนยันกลับให้เพื่อนเพื่อให้เพื่อนได้แต้มด้วย</p>
    ${own?info('คุณกำลังดูลิงก์ของตัวเอง ส่งลิงก์ให้เพื่อนใหม่เปิดจากเบราว์เซอร์ของเพื่อน'):state.personal?
    info('เบราว์เซอร์นี้มีบัญชีทดลองอยู่แล้ว สิทธิ์นี้สำหรับสมาชิกใหม่เท่านั้น'):
    `<form id="af-join"><label class="field">ชื่อเล่นสำหรับทดลอง<input name="nickname" required maxlength="20" autocomplete="off" placeholder="ใส่ชื่อเล่น"></label><button type="submit" class="btn primary">สร้างบัญชีและเลือกร้าน</button></form>`}
    ${link('#/','สำรวจ MEE REWARDS','House','secondary')}</section>`)
}
