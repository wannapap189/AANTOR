import {stores,byStore,byReward,rewards,kinds,quick, RATE} from './rewards-data.js'
import {books,brands,publishers} from './data.js'
import {affiliateStrip} from './affiliate.js'
import {bookStrip} from './library.js'
import {isBookReward,availableEditions} from './chapters.js'
import {deityGallery,prayerSteps,prayerLinks} from './faith.js'
import {filterBooks} from './catalog.js'
import {activeCoupon,journal,statusOf} from './ledger.js'
import {banner,hero} from './promos.js'
import {esc,icon,coin,avatar,picture,money,sectionHead,textLink,titleBar,empty,options,tabLinks,select,link,action,route,demoNote} from './ui.js'

export const missing = () => empty('ไม่พบหน้านี้','ลิงก์อาจไม่ครบหรือรายการนี้ถูกนำออกแล้ว',link('#/','กลับหน้าแรก'))
export const balance = a => `<a href="#/wallet" class="balance">${coin}${a.hidden?'••••':money(journal(a).points)} MEE Point</a>`
export const progress = a => {
  const {carry}=journal(a)
  return `<div class="progress-row"><span>แต้มสะสม</span><strong>${a.hidden?'••':carry} <span>/ ${RATE} แต้ม</span></strong></div>
    <progress max="${RATE}" value="${a.hidden?0:carry}" aria-label="แต้มสะสมรอบปัจจุบัน"></progress>
    <div class="progress-end"><span>${a.hidden?'สะสม 25 แต้ม':`อีก <b>${RATE-carry} แต้ม</b>`} รับ 1 MEE Point</span>${textLink('#/earn','รับแต้ม')}</div>`
}

export function pass(a){
  const {points}=journal(a)
  const ready=a.coupons.filter(c=>statusOf(c)==='active').length
  return `<aside class="pass" aria-label="คะแนนสมาชิก">
    <div class="pass-main">
      <div class="welcome"><div>${avatar(a)}<div><strong>สวัสดี คุณ${esc(a.name)}</strong><span>สมาชิกทดลอง</span></div></div>
       <a href="#/member" class="pass-id" aria-label="เปิดบัตรสมาชิก">${icon('ScanBarcode',27)}</a>
      </div>
      <div class="pass-total"><span>${coin}<b>${a.hidden?'••••':money(points)}</b> MEE Point</span><small class="trial-label">บัญชีทดลอง</small>
        <button class="hide-balance" data-hide aria-label="${a.hidden?'แสดง':'ซ่อน'}คะแนน" aria-pressed="${a.hidden}">${icon(a.hidden?'EyeOff':'Eye',18)}</button></div>
      <div class="pass-progress">${progress(a)}</div>
    </div>
    <div class="pass-foot"><a class="earn-shortcut" href="#/earn">${icon('Coins',19)}รับแต้ม</a><a href="#/coupons">${icon('Ticket',20)}<span>คูปอง<span class="long-text">ของฉัน</span></span>${ready?`<b>${ready}</b>`:''}</a><a href="#/history">${icon('History',19)}<span>ประวัติ<span class="long-text">คะแนน</span></span></a></div>
  </aside>`
}
export const heart = (r,a,full=false)=>{
  const saved=a.favorites.includes(r.id)
  return `<button class="heart ${full?'full':''}" data-favorite="${r.id}" aria-pressed="${saved}" aria-label="${saved?'เลิกบันทึก':'บันทึก'} ${esc(r.title)}">${icon('Heart',20)}${full?(saved?'บันทึกแล้ว':'บันทึก'):''}</button>`
}
export function rewardCard(r,a){
  const own=activeCoupon(a,r.id)
  const short=journal(a).points<r.points
  return `<article class="reward">
    <a class="reward-link" href="#/reward/${r.id}">
      <div class="product-photo">${picture(r.image)}${own?'<span class="tag owned">มีในกระเป๋า</span>':r.flag?`<span class="tag ${r.flag==='มาใหม่'?'new':''}">${r.flag}</span>`:''}</div>
      <div class="product-data"><span class="brand">${byStore(r.store).name}</span><h3>${esc(r.title)}</h3>
      <div class="price-line"><span class="price">${coin}<b>${money(r.points)}</b> MEE Point</span>
      <span class="small-action">${own?'ดูคูปอง':short?'ดูรางวัล':'แลกเลย'}</span></div></div>
    </a>${heart(r,a)}</article>`
}
export const grid = (list,a)=> `<div class="reward-grid">${list.map(r=>rewardCard(r,a)).join('')}</div>`
export function storeCard(s){
  return `<a class="store" href="#/store/${s.id}">${picture(s.image)}<div><h3>${esc(s.name)}</h3><p>${s.topic}</p><span>${rewards.filter(r=>r.store===s.id).length} สิทธิพิเศษ ${icon('ChevronRight',16)}</span></div></a>`
}
export const storeGrid = list=>`<div class="store-grid">${list.map(storeCard).join('')}</div>`
const filters=[['','ทั้งหมด'],['gift','ของรางวัล'],['deal','ส่วนลด'],['digital','ดิจิทัล'],['class','คอร์สเรียน']]
export function home(a,heroAds,stripAds,index,homeKind){
  const items=rewards.filter(r=>!homeKind||r.kind===homeKind).slice(0,4)
  const extra=stripAds.length?`<section class="spots" aria-label="ข้อเสนอจากร้านค้า">${stripAds.map(b=>banner(b,true)).join('')}</section>`:''
  return `<h1 class="sr">MEE REWARDS สะสมแต้ม แลกของรางวัลข้ามร้าน</h1>
    <div class="feature ${heroAds.length?'':'no-slider'}">${hero( heroAds,index)}
     ${heroAds.length?'':`<div class="fallback"><h2>สมาชิกเดียว ใช้คะแนนได้ทั้งเครือ</h2>${link('#/rewards','ดูรางวัลทั้งหมด','Gift')}</div>`}
     ${pass(a)}</div>
    <nav class="quick" aria-label="เมนูบริการ">${quick.map(([name,label,url])=>`<a href="${url}">${picture(name,'','',true)}<span>${label}</span></a>`).join('')}</nav>
    <section class="home-rewards">
      <div class="sec-head"><h2>รางวัลแนะนำ</h2><div class="home-filters">${filters.map(([id,t])=>`<button data-kind="${id}" aria-pressed="${id===homeKind}">${t}</button>`).join('')}</div>${textLink(route('rewards',{kind:homeKind}))}</div>
      ${grid(items,a)}
    </section>
    ${extra}
    <section class="block">${sectionHead('สำรวจร้านค้าในเครือ','#/stores','ทุกร้าน')}
      <div class="shop-rail">${stores.map(s=>`<a href="#/store/${s.id}">${picture(s.image)}<span>${s.mark}</span></a>`).join('')}</div>
    </section>
    ${bookStrip(a)}
    <section class="block">${sectionHead('ดีลพิเศษสำหรับสมาชิก','#/deals')}${grid(rewards.filter(r=>r.kind==='deal'&&!items.includes(r)).slice(0,4),a)}</section>
    ${affiliateStrip(a)}
    <section class="take-part">${picture('target')}<div><h2>ทำภารกิจ รับแต้มเพิ่ม</h2><p>เช็กอิน ชมร้านค้า หรือเก็บรางวัลที่ถูกใจ แล้วรับแต้มเข้ากระเป๋า</p></div>${link('#/missions','ดูภารกิจ')}</section>`
}

export function catalog(a,area,params){
  const saved=area==='saved', deal=area==='deals'
  const title=saved?'รางวัลที่บันทึกไว้':deal?'ดีลพิเศษ':'แลกรางวัล'
  let {kind='',store='',sort='',q='',available=''}=params
  if(deal)kind='deal'
  const base=rewards.filter(r=>!saved||a.favorites.includes(r.id))
  const result=base.filter(r=>(!kind||r.kind===kind) && (!store||r.store===store) &&
    (!available||(!activeCoupon(a,r.id)&&journal(a).points>=r.points)) && matches(q,r.title,byStore(r.store).name,r.details))
  if(sort==='low')result.sort((a,b)=>a.points-b.points)
  if(sort==='high')result.sort((a,b)=>b.points-a.points)
  if(sort==='new')result.reverse()
  const bar=titleBar(title,deal?'เลือกส่วนลดจากร้านค้าในเครือ แล้วเก็บคูปองไว้ใช้ในกระเป๋าของฉัน':'',balance(a))
  if(!base.length)return bar+empty('ยังไม่มีรางวัลที่บันทึก','แตะหัวใจบนรางวัลที่ชอบ แล้วกลับมาแลกได้ที่นี่',link('#/rewards','เลือกรางวัล'))
  return bar+`<form id="catalog-select" class="filter-form">
    ${!deal?tabLinks(filters.map(([k,n])=>[k,n,route(area,{...params,kind:k})]),kind):''}
    <div class="filter-row">
      <label class="search">${icon('Search',19)}<input type="search" name="q" aria-label="ค้นหาในรายการ" placeholder="ค้นหาชื่อรางวัลหรือร้านค้า" maxlength="80" value="${esc(q)}"><button aria-label="ค้นหา">${icon('ChevronRight',18)}</button></label>
      ${select('เลือกร้านค้า','store',[['','ทุกร้าน'],...stores.map(s=>[s.id,s.name])],store)}
      ${select('เรียงลำดับ','sort',[['','แนะนำ'],['low','คะแนนน้อยไปมาก'],['high','คะแนนมากไปน้อย'],['new','เพิ่มล่าสุด']],sort)}
      <label class="check"><input type="checkbox" name="available" value="1" ${available?'checked':''}>แลกได้ตอนนี้</label>
    </div>
    <div class="subinfo"><span>${result.length} รายการ</span>${Object.keys(params).length?`<a href="#/${area}">ล้างตัวกรอง</a>`:''}</div>
    </form>`+(result.length?grid(result,a):empty('ไม่พบรางวัลที่ตรงกัน','ลองค้นหาด้วยคำอื่นหรือเลือกดูทุกร้าน',link('#/'+area,'ล้างตัวกรอง')))
}

function matches(q,...args){
  return args.join(' ').normalize().toLowerCase().includes(q.trim().normalize().toLowerCase())
}
export function storePage(id,a){
  const s=byStore(id)
  if(!s)return missing()
  const links=[['แนะนำรับคอมมิชชัน','#/promote/'+s.id],...(s.links||[])]
  if(brands.some(b=>b.id===id))links.push(['E-book ของ '+s.name,'#/books?brand='+id])
  return `<a class="crumb top-crumb" href="#/stores">${icon('ChevronLeft',17)}ร้านค้าในเครือ</a>
    <section class="split store-hero ${id==='muplace'?'hall-store':''}">${picture(s.image,id==='muplace'?'วิหารเซียนมันตระสยาม':s.name,'',true)}
      <div><h1>${s.name}</h1><h2>${s.topic}</h2><p>${s.about}</p>
      ${id==='muplace'?prayerLinks():`<div class="buttons">${link('#/earn/'+s.id,'รับแต้มจากร้านนี้','Coins')}
      ${links.map(([t,u])=>link(u,t,u.startsWith('https:')?'ExternalLink':'','secondary')).join('')}</div>`}</div>
    </section>
    ${id==='muplace'?prayerSteps():id==='mujeen'?deityGallery():''}
    ${bookStrip(a,id)}
    <section class="block">${sectionHead('สิทธิพิเศษจาก '+s.name,'#/rewards','รางวัลทุกร้าน')}
    ${grid(rewards.filter(r=>r.store===s.id),a)}</section>
    <section class="block">${sectionHead('แวะดูร้านอื่นในเครือ','#/stores')}${storeGrid(stores.filter(x=>x!==s).slice(0,3))}</section>`
}
export function storesPage(params){
  const list=stores.filter(s=>matches(params.q||'',s.name,s.about,s.topic))
  return titleBar('ร้านค้าในเครือ','สะสมแต้มจากหลายร้าน รวมไว้ในบัญชีเดียว แล้วเลือกแลกที่ร้านไหนก็ได้',link('#/earn','วิธีรับแต้ม','Coins','secondary'))+
    `<form class="store-search" id="store-search"><label class="search">${icon('Search',19)}<input name="q" type="search" aria-label="ค้นหาร้านค้า" placeholder="ค้นหาร้านหรือสินค้า" value="${esc(params.q)}" maxlength="80"><button>ค้นหา</button></label>${params.q?textLink('#/stores','ล้างการค้นหา'):''}</form>`+
    (list.length?storeGrid(list):empty('ไม่พบร้านที่ค้นหา','ลองค้นด้วยชื่อแบรนด์หรือประเภทสินค้า',link('#/stores','ดูทุกร้าน'),'stores'))
}

export function rewardDetail(id,a){
  const r=byReward(id)
  if(!r)return missing()
  const s=byStore(r.store), points=journal(a).points
  const own=activeCoupon(a,id)
  const inShelf=isBookReward(id)&&!availableEditions(a,id,books).length
  const cta=inShelf?link('#/library?tab=owned','เปิดจากชั้นของฉัน','BookOpen'):own?link('#/coupon/'+own.code,'เปิดคูปองของฉัน','Ticket'):
    points>=r.points?action('data-redeem="'+r.id+'"','แลกรางวัลนี้','Gift'):link('#/earn','สะสมเพิ่มอีก '+money(r.points-points)+' คะแนน','Coins')
  return `<a class="crumb top-crumb" href="#/rewards">${icon('ChevronLeft',17)}แลกรางวัล</a>
    <div class="split detail">
      <div class="detail-photo">${picture(r.image,r.title,'',true)}</div>
      <section>
        <div class="line">${textLink(s.id==='books'?'#/books':'#/store/'+s.id,s.name)}<button class="icon-btn" data-share aria-label="แชร์รางวัล">${icon('Share2')}</button></div>
        <h1>${esc(r.title)}</h1><p>${esc(r.details)}</p>
        <div class="cost"><span class="price">${coin}<b>${money(r.points)}</b> MEE Point</span> <span>คงเหลือ ${a.hidden?'••••':money(points)} คะแนน</span></div>
        <div class="buttons primary-actions">${cta}${heart(r,a,true)}</div>
        ${demoNote()}
        <div class="rules"><h2>วิธีใช้และเงื่อนไข</h2><ul><li>${r.how}</li>
        <li>คูปองใช้ได้ 1 ครั้ง ภายใน 30 วันหลังแลก</li>
        <li>ถือคูปองรางวัลเดียวกันได้ครั้งละ 1 ใบ ยืนยันแล้วไม่สามารถคืนคะแนนได้</li></ul></div>
      </section>
    </div>
    <section class="block">${sectionHead('รางวัลอื่นที่น่าสนใจ','#/rewards')}
    ${grid(rewards.filter(x=>x!==r).sort((x,y)=>Number(y.kind===r.kind)-Number(x.kind===r.kind)).slice(0,4),a)}</section>`
}

export function searchPage(q,a){
  if(!q.trim())return titleBar('ค้นหา')+empty('อยากได้รางวัลแบบไหน','ค้นหาชื่อรางวัล ร้านค้า หรือหนังสือจากช่องค้นหาด้านบน',link('#/rewards','ดูรางวัลทั้งหมด'))
  const items=rewards.filter(r=>matches(q,r.title,r.details,kinds[r.kind],byStore(r.store).name))
  const shops=stores.filter(s=>matches(q,s.name,s.topic,s.about))
  const found=filterBooks(books,publishers,{q})
  const count=items.length+shops.length+found.length
  return titleBar('ผลการค้นหา “'+q+'”','พบ '+count+' รายการ')+
    (items.length?sectionHead('รางวัลและดีล')+grid(items,a):'')+
    (shops.length?`<section class="block">${sectionHead('ร้านค้าในเครือ')}${storeGrid(shops)}</section>`:'')+
    (found.length?`<section class="block">${sectionHead('E-book และคอร์สเรียน','#/books?q='+encodeURIComponent(q))}<div class="list-menu">${found.slice(0,6).map(b=>`<a href="#/book/${b.id}">${icon('BookOpen')}<div>${esc(b.title)}</div>${icon('ChevronRight')}</a>`).join('')}</div></section>`:'')+
    (!count?empty('ไม่พบสิ่งที่คุณค้นหา','ลองใช้คำสั้น ๆ เช่น แก้ว หรือ สมาธิ',link('#/rewards','ดูรางวัลทั้งหมด')):'')
}
