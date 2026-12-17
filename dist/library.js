import {books, categories, publishers} from './data.js'
import {filterBooks, normalizeLibrary} from './catalog.js'
import {chapters,isBookReward,readingRewards,ownsBook,supportsBook} from './chapters.js'
import {statusOf,spend} from './ledger.js'
import {byStore,byReward} from './rewards-data.js'
import {rateFor,program} from './affiliate-model.js'
import {readerCampaign,landing} from './lead-campaigns.js'
import {esc,icon,picture,link,action,textLink,sectionHead,titleBar,empty,select,route,tabLinks,notify,openDialog} from './ui.js'

const titles = new Map(books.map(b=>[b.id,b]))
const publisher = b=> publishers.find(item=>item.id===b.brand).name
const art={
  'mujeen-free':'shop-sihuhata-front','mujeen-paid':'shop-menshen-front',
  'etohcols-free':'lab','etohcols-paid':'lab','muku-free':'soap','muku-paid':'soap',
  'smartgift-free':'journal','smartgift-catalog':'tumblers','smartgift-paid':'usb',
  'mavo-free':'toner','mavo-paid':'toner','muplace-free':'hall','muplace-paid':'hall',
  'mantralo-free':'meditate','mantralo-paid':'bowl','mantralo-course':'meditate'
}
const featureOrder=['mujeen-free','muplace-free','smartgift-free','exam-plan','mantralo-free','horror-short']
const ledgers=new Map()
const key=a=>'mee-shelf-v1-'+a.number
function library(a){
  const k=key(a)
  if(!ledgers.has(k)){
    let data
    try{data=JSON.parse(localStorage.getItem(k)||(a.sample&&localStorage.getItem('aantor-library-v1'))||'{}')}catch{}
    const rows=normalizeLibrary(data,books)
    const pages={}
    for(const bid of rows.opened){
      const p=data?.pages?.[bid]
      if(Number.isInteger(p)&&p>0&&p<=chapters[bid].length)pages[bid]=p
    }
    ledgers.set(k,{...rows,pages,size:[0,1,2,3].includes(data?.size)?data.size:1,
      theme:['day','paper','night'].includes(data?.theme)?data.theme:'day'})
  }
  return ledgers.get(k)
}
function persist(a){
  try{localStorage.setItem(key(a),JSON.stringify(library(a)))}catch{notify('บันทึกได้เฉพาะในหน้านี้ โปรดตรวจพื้นที่เก็บข้อมูลของเบราว์เซอร์')}
}
if(typeof window!=='undefined')window.addEventListener('storage',e=>ledgers.delete(e.key))
export const validBook=id=>titles.has(id)
export function bookCover(b){
  const image=art[b.id]
  const unique=b.genre?'ghost '+b.genre:b.category==='exam'?'prep':''
  return `<div aria-hidden="true" class="book-cover ${unique}" style="--jacket:${b.color}">
    <span class="imprint">${publisher(b)}</span><div class="cover-title">${b.coverLines.join('<br>')}</div>
    ${image?picture(image):b.genre?'<div class="doorway"></div>':'<span class="percent-art">%</span>'}
  </div>`
}
export function saveButton(a,b){
  const saved=library(a).saved.includes(b.id)
  return `<button class="keep-book" data-savebook="${b.id}" aria-label="${saved?'นำออกจากชั้น':'เก็บเข้าชั้น'} ${esc(b.title)}" aria-pressed="${saved}">${icon('Bookmark',19)}</button>`
}
function label(a,b){
  if(b.format==='course')return 'บทนำคอร์ส'
  if(b.access==='free')return b.format==='catalog'?'แคตตาล็อกฟรี':'อ่านฟรี'
  return ownsBook(a,b)?'มีในชั้นแล้ว':'อ่านตัวอย่าง'
}
function bookList(a,list,coupon=''){
  return `<div class="book-grid">${list.map(b=>{
    const page=library(a).pages[b.id]
    return `<article class="book-tile">
      <a href="${route('book/'+b.id,{coupon})}">${bookCover(b)}
        <span class="bookline">${publisher(b)}</span><h3>${esc(b.title)}</h3></a>
      <div class="tile-end">${coupon?textLink(route('book/'+b.id,{coupon}),'เลือกเล่มนี้'):`<a class="read-link" href="#/reader/${b.id}">${icon('BookOpen',17)}${page&&page>1?'หน้าที่ '+page:label(a,b)}</a>`}
      ${saveButton(a,b)}</div></article>`
  }).join('')}</div>`
}
export function bookStrip(a,brand=''){
  const active=library(a).opened[0]
  const list=brand?books.filter(b=>b.brand===brand):[...new Set([active,...featureOrder])].filter(Boolean).slice(0,6).map(id=>titles.get(id))
  return list.length?`<section class="block book-spot">${sectionHead(brand?'E-book จาก '+publisher(list[0]):'E-book แนะนำ',route('books',{brand}),'ดูทุกเล่ม')}${bookList(a,list)}</section>`:''
}
const fileOpen=`<label class="btn secondary file-open">${icon('FileText',19)}เปิด PDF จากเครื่อง<input class="sr" type="file" id="pdf-file" accept=".pdf,application/pdf"></label>`
const shelfCTA=`<div class="buttons">${link('#/claim','ใช้รหัสจาก LINE','Ticket','secondary')}${fileOpen}${link('#/library','ชั้นของฉัน','LibraryBig')}</div>`
const noBook=()=>empty('ไม่พบหนังสือเล่มนี้','ลองเลือกเล่มอื่นจากชั้น E-book',link('#/books','ดูทุกเล่ม'),'books')
export function shelfPage(a,p={},mine=false){
  const shelf=library(a)
  if(mine){
    const tab=['saved','owned'].includes(p.tab)?p.tab:'opened'
    const owned=books.filter(b=>b.access==='paid'&&ownsBook(a,b))
    const list=tab==='owned'?owned:shelf[tab].map(bid=>titles.get(bid))
    return titleBar('ชั้นของฉัน','บันทึกแยกตามบัญชีบนเบราว์เซอร์นี้',link('#/books','เลือก E-book','BookOpen'),'#/books','E-book')+
      tabLinks([['opened','เปิดล่าสุด','#/library'],['saved','เก็บไว้ ('+shelf.saved.length+')','#/library?tab=saved'],['owned','แลกแล้ว ('+owned.length+')','#/library?tab=owned']],tab,'ชั้นของฉัน')+
      (list.length?bookList(a,list):empty('ยังไม่มีหนังสือในชั้นนี้','เปิดอ่านหรือกดที่คั่นหนังสือเพื่อเก็บเล่มที่สนใจ',link('#/books','เลือก E-book'),'books'))
  }
  const coupon=a.coupons.find(c=>c.code===p.coupon&&isBookReward(c.reward)&&statusOf(c)==='active')
  if(p.coupon&&!coupon)return empty('คูปองนี้ใช้เลือกหนังสือไม่ได้','ตรวจสอบบัญชีและสถานะคูปองอีกครั้ง',link('#/coupons','ดูคูปองของฉัน'),'books')
  const head=titleBar(coupon?'เลือก E-book ด้วยคูปอง':'E-book',coupon?'เลือกหนังสือ 1 เล่ม แล้วกดยืนยันเพื่อเก็บไว้ในชั้นของฉัน':'เปิดอ่านใน MEE REWARDS และกลับมาที่หน้าล่าสุดได้ทุกเมื่อ',shelfCTA)
  const {q='',category='',access='',brand='',format='',sort=''}=p
  const hasFilter=q||category||access||brand||format||sort||coupon
  const recent=titles.get(shelf.opened[0])
  const current=recent||titles.get('mujeen-free')
  const progress=shelf.pages[current.id]||1
  const banner=hasFilter?'':`<div class="shelf-window">
    <div><span class="eyebrow">${recent?'เปิดล่าสุด · หน้า '+progress+' จาก '+chapters[current.id].length:'เล่มแนะนำจาก MUJEEN'}</span>
      <h2>${esc(current.title)}</h2><p>${esc(current.description)}</p>
      ${link('#/reader/'+current.id,recent?'อ่านจากหน้าล่าสุด':'เปิดอ่านฟรี','BookOpen')}</div>
      <a href="#/book/${current.id}" aria-label="ดูรายละเอียด ${esc(current.title)}">${bookCover(current)}</a>
    </div>`
  const list=filterBooks(books,publishers,{q,category,brand,access,format,sort}).filter(b=>!coupon||(supportsBook(coupon.reward,b)&&!ownsBook(a,b)))
  if(!sort)list.sort((b,c)=>(featureOrder.includes(b.id)?featureOrder.indexOf(b.id):20)-(featureOrder.includes(c.id)?featureOrder.indexOf(c.id):20))
  const all=route('books',{coupon:coupon?.code})
  return head+banner+`<form class="shelf-form" id="book-search">
    ${tabLinks([['','ทุกหมวด',route('books',{...p,category:''})],...categories.map(c=>[c.id,c.short,route('books',{...p,category:c.id})])],category,'หมวด E-book')}
    <div class="filter-row${brand||access||sort||format?' show-options':''}">
      <label class="search">${icon('Search',19)}<input type="search" name="q" aria-label="ค้นหาหนังสือ" placeholder="ค้นหา E-book" maxlength="80" value="${esc(q)}"><button aria-label="ค้นหาหนังสือ">${icon('ChevronRight',18)}</button></label>
      <button type="button" class="mobile-filters btn secondary" data-options aria-expanded="${!!(brand||access||sort||format)}">${icon('SlidersHorizontal',17)}ตัวกรอง</button>
      ${select('เลือกผู้จัดทำ','brand',[['','ผู้จัดทำทั้งหมด'],...publishers.map(b=>[b.id,b.name])],brand)}
      ${coupon?'':select('เลือกสิทธิ์อ่าน','access',[['','สิทธิ์อ่านทั้งหมด'],['free','อ่านฟรี'],['paid','ฉบับพิเศษและตัวอย่าง']],access)}
      ${select('เลือกรูปแบบ','format',[['','ทุกรูปแบบ'],['ebook','E-book'],['catalog','แคตตาล็อก'],['course','คอร์สเรียน']],format)}
      ${select('เรียงหนังสือ','sort',[['','แนะนำ'],['title','ชื่อ ก–ฮ'],['free','เล่มฟรีก่อน']],sort)}
    </div>
    <div class="subinfo"><span>${list.length} รายการ · ฉบับตัวอย่าง</span>${hasFilter?`<a href="${all}">ล้างตัวกรอง</a>`:''}</div></form>`+
    (list.length?bookList(a,list,coupon?.code):empty('ไม่พบหนังสือที่ตรงกัน','ลองเปลี่ยนหมวดหรือดูหนังสือทั้งหมด',link(all,'ล้างตัวกรอง'),'books'))
}
function getCoupon(a,b,code){
  const eligible=c=>supportsBook(c.reward,b)&&statusOf(c)==='active'
  return a.coupons.find(c=>eligible(c)&&(code?c.code===code:c.reward!=='ebook'))||a.coupons.find(eligible)
}
export function couponReading(c){
  const b=titles.get(c.book)
  if(c.used&&b)return link('#/reader/'+b.id,'เปิดหนังสือ','BookOpen')
  if(statusOf(c)!=='active')return ''
  return link(route(c.reward==='ebook'?'books':'book/'+readingRewards[c.reward],{coupon:c.code}),c.reward==='ebook'?'เลือก E-book':'เปิดดูหนังสือ','BookOpen')
}
function unlockButton(a,b,code){
  if(ownsBook(a,b)||b.format==='course')return ''
  const c=getCoupon(a,b,code)
  if(c)return action(`data-unlock="${b.id}" data-code="${c.code}"`,'ใช้คูปองเก็บเล่มนี้','Ticket')
  const reward=Object.keys(readingRewards).find(r=>readingRewards[r]===b.id)||'ebook'
  return link('#/reward/'+reward,'แลกด้วย '+byReward(reward).points+' MEE Point','Gift','secondary')
}
export function unlock(a,coupon,id,now=Date.now()){
  const c=a.coupons.find(item=>item.code===coupon)
  const b=titles.get(id)
  if(!c||!b||!supportsBook(c.reward,b)||ownsBook(a,b))throw Error('คูปองนี้ใช้กับหนังสือเล่มนี้ไม่ได้')
  spend(a,coupon,now)
  c.book=b.id
}
export function bookPage(a,id,p){
  const b=titles.get(id)
  if(!b)return noBook()
  const paid=!ownsBook(a,b),shelf=library(a),course=b.format==='course'
  return `<a class="crumb top-crumb" href="#/books">${icon('ChevronLeft',17)}ชั้น E-book</a>
    <div class="book-intro">
      <div class="book-display">${bookCover(b)}</div>
      <div><span class="eyebrow">${publisher(b)} · ${label(a,b)}</span>
      <h1>${b.title}</h1><p>${b.description}</p>
      <div class="buttons">${link(route('reader/'+b.id,{coupon:p.coupon}),shelf.pages[id]>1?'เปิดหน้าล่าสุด':label(a,b),'BookOpen')}
      ${unlockButton(a,b,p.coupon)}${saveButton(a,b)}</div>
      <h2>${course?'บทนำ':'สารบัญ'}</h2>
      <div class="contents">${chapters[id].map(([title],i)=>paid&&i>0?`<span>${i+1}. ${title}${icon('Lock',16)}</span>`:`<a href="${route('reader/'+id,{page:i+1,coupon:p.coupon})}">${i+1}. ${title}${icon('ChevronRight',17)}</a>`).join('')}</div>
      <p class="sample-note">${course?'ตัวอย่างบทนำ · ยังไม่มีวิดีโอคอร์ส':paid?'เปิดหน้าแรกฟรี · ใช้คูปองทดลองเพื่ออ่านครบทุกหน้าของฉบับตัวอย่าง':'ฉบับตัวอย่างสำหรับอ่านใน MEE REWARDS'}</p>
      <div class="buttons">${bookEnd(b)}${bookAffiliate(b)}</div></div>
    </div>`
}
function bookAffiliate(b){
  if(program('books').choices.some(([id])=>id===b.id))return textLink(route('promote/books',{choice:b.id}),'แนะนำเล่มนี้ · คอมมิชชันตัวอย่าง '+rateFor('books',b.id)+'%')
  return ''
}
function bookEnd(b){
  if(b.brand==='muplace')return textLink('#/prayer','เตรียมข้อความฝากไหว้')
  if(b.brand==='smartgift')return textLink('./smartgift.html','เลือกรุ่นและขอราคา')
  if(byStore(b.brand))return textLink('#/store/'+b.brand,'ไปที่ '+publisher(b))
  return textLink('#/books?category='+b.category,'เลือกเล่มอื่นในหมวดนี้')
}
export function readerPage(a,id,p){
  const b=titles.get(id)
  if(!b)return noBook()
  const shelf=library(a), pages=chapters[id]
  const total=pages.length,canRead=ownsBook(a,b)
  const requested=Number(p.page||shelf.pages[id])
  const page=canRead&&Number.isInteger(requested)&&requested>=1&&requested<=total?requested:1
  if(shelf.opened[0]!==id||shelf.pages[id]!==page){
    shelf.pages[id]=page
    shelf.opened=[id,...shelf.opened.filter(k=>k!==id)]
    persist(a)
  }
  const [title,first,second,photo]=pages[page-1]
  const campaign=readerCampaign(p.lead,id)
  const back=campaign?landing(campaign,p.from==='network'):'#/books'
  const dest=n=>route('reader/'+id,{page:n,lead:campaign?.key,from:campaign&&p.from==='network'?'network':''})
  const caption={'shop-sihuhata-front':'สี่หูห้าตา · MUJEEN','shop-kuman-fa-cai-front':'กุมารฟาไฉ · MUJEEN','shop-gambling-immortal-front':'เทพเซียนพนัน · MUJEEN','shop-menshen-front':'เหม่งซึ้ง คู่เทพประตู · MUJEEN',hall:'วิหารเซียนมันตระสยาม · MUPLACE',journal:'ชุดสมุดและปากกา',tumblers:'ชุดแก้วเก็บอุณหภูมิ',usb:'แฟลชไดรฟ์'}
  return `<section class="reading-room" data-tone="${shelf.theme}" data-type="${shelf.size}">
    <div class="reader-menu">
      <a class="reader-back" href="${esc(back)}">${icon('ChevronLeft',18)}${campaign?'กลับ':'E-book'}</a>
      <a class="reader-toc" href="#/book/${b.id}">${icon('AlignLeft',18)}สารบัญ</a>
      <div class="type-tools"><button data-font="-1" aria-label="ลดขนาดตัวอักษร" ${shelf.size===0?'disabled':''}>ก−</button>
      <button data-font="1" aria-label="เพิ่มขนาดตัวอักษร" ${shelf.size===3?'disabled':''}>ก+</button></div>
      <button class="reader-tone" data-tone-button aria-label="เปลี่ยนสีพื้นอ่านหนังสือ">${icon(shelf.theme==='night'?'Eye':'View',17)}${({day:'สว่าง',paper:'กระดาษ',night:'กลางคืน'})[shelf.theme]}</button>
      ${saveButton(a,b)}
    </div>
    <div class="read-meter"><span style="width:${page/total*100}%"></span></div>
    <article class="reading-sheet">
      <div class="folio">${publisher(b)} · ${b.title}</div>
      <h1>${title}</h1>
      ${photo?`<figure class="folio-image ${photo==='hall'?'wide':''}">${picture(photo,caption[photo],'',true)}<figcaption>${caption[photo]}</figcaption></figure>`:''}
      <p>${first}</p><p>${second}</p>
      <div class="reading-end">${page===total?bookEnd(b):''}</div>
      <div class="turn-page">
        ${page>1?link(dest(page-1),'ก่อนหน้า','ChevronLeft','secondary'):'<span></span>'}
        <span class="page-nr">หน้า ${page} / ${total}</span>
        ${page===total?link(campaign?back+'&more=1':back,campaign?'ดูรายการอื่น':'จบเล่ม','Check'):canRead?link(dest(page+1),'ถัดไป','ChevronRight'):unlockButton(a,b,p.coupon)}
      </div>
      <small>${canRead?'ฉบับตัวอย่าง · จำหน้าล่าสุดในเบราว์เซอร์นี้':total===1?'บทนำตัวอย่าง':'จบตัวอย่างอ่านฟรี · ใช้คูปองเพื่ออ่านหน้าถัดไป'}</small>
    </article></section>`
}
export function bookControls(a,el,render){
  const d=el.dataset,shelf=library(a)
  if('options' in d){
    el.setAttribute('aria-expanded',el.closest('.filter-row').classList.toggle('show-options'))
  }else if(d.savebook){
    const b=titles.get(d.savebook), saved=shelf.saved.includes(b.id)
    shelf.saved=saved?shelf.saved.filter(x=>x!==b.id):[b.id,...shelf.saved]
    persist(a)
    if(location.hash.startsWith('#/library'))render(false)
    else{
      el.setAttribute('aria-pressed',String(!saved))
      el.setAttribute('aria-label',(saved?'เก็บเข้าชั้น ':'นำออกจากชั้น ')+b.title)
    }
    notify(saved?'นำออกจากชั้นของฉันแล้ว':'เก็บไว้ในชั้นของฉันแล้ว')
  }else if(d.unlock){
    const b=titles.get(d.unlock),c=getCoupon(a,b,d.code)
    if(!c||c.code!==d.code){notify('ไม่พบคูปองที่พร้อมใช้');return}
    openDialog('ใช้คูปองกับเล่มนี้ไหม',`<p>${b.title}</p><p>คูปองทดลอง 1 ใบใช้ได้ครั้งเดียว ยืนยันแล้วจะเปิดอ่านเล่มนี้จากชั้นของฉันได้</p><div class="confirm-actions">${action('data-close','ยกเลิก','','secondary')}${action(`data-task="unlock" data-id="${c.code}" data-book="${b.id}" data-account-id="${a.number}"`,'ยืนยันและเปิดอ่าน')}</div>`)
  }else if(d.font||'toneButton' in d){
    if(d.font)shelf.size=Math.min(3,Math.max(0,shelf.size+Number(d.font)))
    else shelf.theme=({day:'paper',paper:'night',night:'day'})[shelf.theme]
    persist(a)
    render(false)
    document.querySelector(d.font?'[data-font="'+d.font+'"]':'[data-tone-button]')?.focus({preventScroll:true})
  }
}
