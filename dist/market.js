import {shelfPage,readerPage,bookPage,bookControls,unlock} from './library.js'
import {connectDraft,prayerPage} from './faith.js'
import {leadPage,connectLead} from './lead.js'
import {pdfPage,loadPdf,drawPdf,leavePdf} from './pdf-reader.js'
import {byReward,byStore,rewards} from './rewards-data.js'
import {account,validAccount,journal,claim,redeem,receive,spend} from './ledger.js'
import {activeAds,loadAds,configKey,rotationKey,interval,banner,observeAds,count} from './promos.js'
import {esc,icon,coin,picture,logo,action,avatar,link,menu,demoNote,field,money,route,notify,openDialog,modalError,closeDialog,copy} from './ui.js'
import {home,storePage,storesPage,catalog,rewardDetail,searchPage,missing,grid,heart} from './offers.js'
import {wallet,coupons,couponPage,historyPage,earnPage,memberPage,missionsPage,profilePage,notifications,notifyPage,helpPage} from './members.js'
import {ensureNetwork,partnerRoutes,affiliateView,mountAffiliate,handleAffiliate} from './affiliate.js'

const $=sel=>document.querySelector(sel)
const main=$('#content'), dialog=$('#modal')
// The header can gain a row when the reader enlarges text.
if(typeof ResizeObserver==='function'){
  new ResizeObserver(([entry])=>{
    const h=entry.borderBoxSize?.[0]?.blockSize||entry.target.offsetHeight
    document.documentElement.style.setProperty('--header-height',Math.ceil(h)+'px')
  }).observe($('#top'))
}
const stateKey='mee-member-v1'
let canSave=true, state, a, slide=0, homeKind='', heroAds=[], pointerStart, slideTouch=false
let rotateTimer, paused=matchMedia('(prefers-reduced-motion: reduce)').matches
function readState(){
  try{
    const raw=localStorage.getItem(stateKey)
    if(!raw)return null
    const stored=JSON.parse(raw)
    if(['demo','personal'].includes(stored.active) && validAccount(stored.demo) &&
       (!stored.personal||validAccount(stored.personal)) && stored[stored.active])return stored
    canSave=false
  }catch{canSave=false}
  return null
}
function save(){
  if(canSave)try{ localStorage.setItem(stateKey,JSON.stringify(state)) }
  catch{canSave=false;notify('บันทึกลงเครื่องไม่ได้ ข้อมูลจะอยู่จนกว่าจะปิดหรือรีเฟรชหน้านี้')}
}
function sync(){
  if(canSave)state=readState()||state
  a=state[state.active]
  ensureNetwork(a)
}
state=readState()||{active:'demo',demo:account(),personal:null}
a=state[state.active]
ensureNetwork(state.demo)
if(state.personal)ensureNetwork(state.personal)
save()

function current(){
  const [path,qs]=location.hash.slice(1).split('?')
  const [area='home',id]=path.split('/').filter(Boolean)
  return {area,id,params:Object.fromEntries(new URLSearchParams(qs))}
}
function navigate(to){
  closeDialog()
  if(location.hash===to)render()
  else location.hash=to
}
const headerLinks=[['home','หน้าแรก'],['rewards','แลกรางวัล'],['stores','ร้านค้าในเครือ'],['books','E-book'],['partner','Affiliate'],['wallet','กระเป๋าของฉัน']]
function activeLink(key,area){
  if(area==='claim')area='books'
  if(partnerRoutes.includes(area))area='partner'
  const parent={book:'books',reader:'books',course:'books',library:'books',pdf:'books',prayer:'stores',reward:'rewards',store:'stores',earn:'missions',coupon:'wallet',coupons:'wallet',history:'wallet',member:'profile'}
  return key===(parent[area]||area)?'aria-current="page"':''
}
function header(area,params){
  const unread=notifications(a).some(n=>n.at>a.readAt)
  $('#top').innerHTML=`<div class="shell bar">${logo(!!main.querySelector('[data-tone="night"]'))}
    <nav class="desktop-nav" aria-label="เมนูหลัก">${headerLinks.map(([k,t])=>`<a href="${k==='home'?'#/':'#/'+k}" ${activeLink(k,area)}>${t}</a>`).join('')}</nav>
    <div class="tools">
      <button class="search-button" data-search aria-label="ค้นหา">${icon('Search',20)}<span>ค้นหา<span class="search-hint">ร้าน รางวัล E-book</span></span></button>
      <a href="#/saved" class="icon-btn fav-top" aria-label="รางวัลที่บันทึกไว้">${icon('Heart',22)}</a>
      <a href="#/notifications" class="icon-btn ${unread?'unread':''}" aria-label="การแจ้งเตือน${unread?' มีรายการใหม่':''}">${icon('Bell',22)}</a>
      <button class="profile-btn" data-account aria-label="เมนูบัญชีคุณ${esc(a.name)}" aria-haspopup="dialog">${avatar(a)}${icon('ChevronDown',15)}</button>
    </div>
    </div>${canSave?'':'<div class="storage-alert">ข้อมูลจะอยู่เฉพาะในหน้านี้ เบราว์เซอร์ไม่อนุญาตให้บันทึกหรือข้อมูลเก่าใช้ไม่ได้</div>'}`
  $('#dock').innerHTML=[['home','หน้าแรก','House'],['stores','ร้านค้า','Store'],['rewards','แลกรางวัล','Gift'],['wallet','กระเป๋า','Wallet'],['profile','บัญชี','UserRound']].map(([k,t,i])=>`<a href="${k==='home'?'#/':'#/'+k}" ${activeLink(k,area)}>${icon(i,22)}${t}</a>`).join('')
}
$('#bottom').innerHTML=`<div class="shell">
  <div class="foot-links"><div>${logo()}<p>สมาชิกเดียว สะสมแต้มได้ทุกร้าน<br>แลกรางวัลได้ทั้งเครือ</p></div>
    <div><b>ค้นพบ</b><a href="#/rewards">แลกรางวัล</a><a href="#/deals">ดีลพิเศษ</a><a href="#/stores">ร้านค้าในเครือ</a><a href="#/books">E-book</a></div>
    <div><b>สมาชิก</b><a href="#/earn">สะสมแต้ม</a><a href="#/coupons">คูปองของฉัน</a><a href="#/missions">ภารกิจ</a><a href="#/partner">แนะนำรับค่าคอมมิชชัน</a></div>
    <div><b>ข้อมูลและการช่วยเหลือ</b><a href="#/help">วิธีใช้และเงื่อนไข</a><a href="#/profile">จัดการบัญชี</a><a href="#/library">ชั้น E-book ของฉัน</a></div>
  </div>
  <div class="foot-bottom"><span>© 2026 MEE REWARDS</span><span>เว็บไซต์ทดลอง · เก็บข้อมูลในเบราว์เซอร์นี้ · แต้ม คูปอง และรางวัลไม่มีมูลค่าจริง</span></div></div>`
function render(top=true){
  const {area,id,params}=current()
  if(['catalog','brands','brand'].includes(area)||(['store','earn'].includes(area)&&['books','aantor'].includes(id))){
    location.replace(route('books',{...params,brand:area==='brand'?id:params.brand}))
    return
  }
  if(area!=='pdf')leavePdf()
  document.body.classList.toggle('in-reader',area==='reader'||area==='pdf')
  if(top){closeDialog();$('#notice').hidden=true}
  sync()
  if(area==='store'&&byStore(id)&&!a.visits.includes(id)){
    a.visits.push(id)
    save()
  }
  if(area!=='home'){slide=0;homeKind=''}
  const views={
    home:()=>{
      const ads=loadAds()
      heroAds=activeAds(ads,'hero')
      if(!heroAds[slide])slide=0
      return home(a,heroAds,activeAds(ads,'strip'),slide,homeKind)
    },
    rewards:()=>catalog(a,area,params), saved:()=>catalog(a,area,params),deals:()=>catalog(a,area,params),
    reward:()=>rewardDetail(id,a),stores:()=>storesPage(params),store:()=>storePage(id,a),
    search:()=>searchPage((params.q||'').slice(0,80),a),wallet:()=>wallet(a),
    coupons:()=>coupons(a,params),coupon:()=>couponPage(a,id),history:()=>historyPage(a,params),
    earn:()=>earnPage(a,id),missions:()=>missionsPage(a),member:()=>memberPage(a),profile:()=>profilePage(a,!!state.personal),
    books:()=>shelfPage(a,params),library:()=>shelfPage(a,params,true),book:()=>bookPage(a,id,params),
    reader:()=>readerPage(a,id,params),course:()=>bookPage(a,'mantralo-course',params),
    claim:()=>leadPage(a,id,params),prayer:prayerPage,pdf:pdfPage,notifications:()=>notifyPage(a),help:helpPage
  }
  main.innerHTML=partnerRoutes.includes(area)?affiliateView(state,a,{area,id,params}):(Object.hasOwn(views,area)?views[area]:missing)()
  header(area,params)
  if(partnerRoutes.includes(area))mountAffiliate()
  if(area==='claim')connectLead(navigate)
  if(area==='prayer')connectDraft(params.ref)
  if(area==='pdf')drawPdf()
  const barcode=main.querySelector('[data-barcode]')
  if(barcode && window.JsBarcode)window.JsBarcode(barcode,barcode.dataset.barcode,{format:'CODE128',displayValue:false,margin:14,width:2,height:74})
  document.title=area==='home'?'MEE REWARDS | สะสมแต้มทุกร้าน แลกรางวัลที่ใช่':(main.querySelector('h1')?.textContent||'MEE')+' | MEE REWARDS'
  if(top){window.scrollTo({top:0,behavior:'instant'});main.focus({preventScroll:true})}
  if(area==='claim'&&params.more==='1'){
    const section=main.querySelector('#discover')
    section?.focus({preventScroll:true})
    section?.scrollIntoView({block:'start',behavior:'instant'})
  }
  observeAds()
  rotation()
}

function rotation(){
  clearInterval(rotateTimer)
  const button=$('[data-rotate]')
  if(!button)return
  button.setAttribute('aria-label',paused?'เล่นแบนเนอร์อัตโนมัติ':'หยุดสลับแบนเนอร์')
  button.innerHTML=paused?icon('CirclePlay',18):'<svg class="ico" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path stroke="currentColor" stroke-linecap="round" stroke-width="2.5" d="M5 3v10M11 3v10"/></svg>'
  $('#slide').setAttribute('aria-live',paused?'polite':'off')
  if(paused)return
  rotateTimer=setInterval(()=>{
    const panel=$('.carousel')
    if(panel && !document.hidden && !dialog.open && !panel.matches(':hover,:focus-within') && panel.getBoundingClientRect().bottom>130)setSlide('next',true)
  },interval()*1000)
}
function setSlide(dir,auto=false){
  if(!heroAds.length)return
  if(!auto){paused=true;rotation()}
  slide=(dir==='prev'?slide-1+heroAds.length:dir==='next'?slide+1:Number(dir))%heroAds.length
  $('#slide').innerHTML=banner(heroAds[slide])
  document.querySelectorAll('.dots button').forEach((btn,i)=>btn.setAttribute('aria-pressed',String(slide===i)))
  if($('.dots .position'))$('.dots .position').textContent=(slide+1)+' / '+heroAds.length
  observeAds()
}
function updateShelf(kind){
  homeKind=kind
  const shelf=$('.home-rewards')
  const items=rewards.filter(r=>!kind||r.kind===kind).slice(0,4)
  shelf.querySelectorAll('[data-kind]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.kind===kind)))
  shelf.querySelector('.more').href=route('rewards',{kind})
  shelf.querySelector('.reward-grid').outerHTML=grid(items,a)
}
function toggleSaved(id){
  sync()
  const item=byReward(id)
  const saved=a.favorites.includes(id)
  a.favorites=saved?a.favorites.filter(k=>k!==id):[id,...a.favorites]
  save()
  if(current().area==='saved')render(false)
  else for(const btn of document.querySelectorAll('[data-favorite="'+id+'"]')){
    btn.setAttribute('aria-pressed',String(!saved))
    btn.setAttribute('aria-label',(saved?'บันทึก ':'เลิกบันทึก ')+item.title)
    if(btn.classList.contains('full'))btn.innerHTML=icon('Heart',20)+(saved?'บันทึก':'บันทึกแล้ว')
  }
  notify(saved?'นำออกจากรายการที่บันทึกแล้ว':'บันทึกรางวัลที่ชอบแล้ว')
}
function confirmDialog(title,body,task,value,caption){
  openDialog(title,body+`<div class="confirm-actions">${action('data-close','ยกเลิก','','secondary')}${action(`data-task="${task}" data-id="${esc(value)}" data-account-id="${a.number}"`,caption)}</div>`)
}
function askRedeem(id){
  const r=byReward(id), points=journal(a).points
  confirmDialog('ยืนยันการแลกรางวัล',`<div class="confirm-product">${picture(r.image)}<div><b>${r.title}</b><p>${byStore(r.store).name}</p></div></div>
    <dl class="amounts"><div><dt>คะแนนปัจจุบัน</dt><dd>${money(points)}</dd></div><div><dt>คะแนนที่ใช้</dt><dd>–${money(r.points)}</dd></div><div><dt>คงเหลือหลังแลก</dt><dd>${money(points-r.points)} MEE Point</dd></div></dl>
    ${demoNote('คูปองทดลองใช้ได้ครั้งเดียวภายใน 30 วัน ยืนยันแล้วไม่คืนคะแนน') }`,'redeem',r.id,'ยืนยันแลก '+money(r.points)+' คะแนน')
}
function showAccount(){
  openDialog('บัญชีของคุณ',`<div class="mini-id">${avatar(a)}<div><b>คุณ${esc(a.name)}</b><small>สมาชิกทดลอง · ${a.hidden?'••••':money(journal(a).points)} MEE Point</small></div></div>
    ${menu([['CreditCard','บัตรสมาชิก','#/member'],['Wallet','กระเป๋าของฉัน','#/wallet'],['Megaphone','MEE Affiliate','#/partner'],['UserRoundPlus','ชวนเพื่อนรับแต้ม','#/partner?tab=invite'],['Ticket','คูปองของฉัน','#/coupons'],['Heart','รางวัลที่บันทึกไว้','#/saved'],['Settings','ตั้งค่าบัญชี','#/profile'],['CircleHelp','วิธีใช้และเงื่อนไข','#/help']])}
    ${!state.personal?action('data-create','สร้างสมาชิกทดลองใหม่','UserRoundPlus','secondary stretch'):action('data-switch',a.sample?'ไปบัญชีของฉัน':'ไปบัญชีตัวอย่าง','RefreshCw','secondary stretch')}`)
}
function showNameForm(create){
  openDialog(create?'สร้างสมาชิกทดลอง':'แก้ไขชื่อที่แสดง',`<form id="name-form" data-new="${create}">
    <p>${create?'เริ่มที่ 0 คะแนน แยกจากบัญชีตัวอย่าง ใช้ได้ในเบราว์เซอร์นี้เท่านั้น':'ชื่อนี้จะแสดงบนบัตรสมาชิกในเครื่องนี้'}</p>
    ${field('ชื่อเล่น','nickname',create?'':a.name,20,'autofocus required autocomplete="off" placeholder="ชื่อเล่นของคุณ"')}
    ${demoNote('ใช้ชื่อสมมติได้ ไม่ต้องกรอกเบอร์โทรหรือรหัสผ่าน')}
    <button class="btn primary stretch">${create?'เริ่มสะสมแต้ม':'บันทึก'}</button></form>`)
}
function showSearch(){
  openDialog('ค้นหาร้าน รางวัล และ E-book',`<form id="search-all" class="search-all"><label class="search">${icon('Search',20)}<input autofocus required name="q" type="search" placeholder="ชื่อรางวัล ร้านค้า หรือหนังสือ" aria-label="คำค้นหา" maxlength="80" value="${esc(current().params.q)}"></label><button class="btn primary">ค้นหา</button></form>
    <p>ลองค้นหา</p><div class="suggestions">${['แก้ว','สมาธิ','ของขวัญ','อีบุ๊ก','MUKU'].map(t=>`<a href="${route('search',{q:t})}">${esc(t)}</a>`).join('')}</div>
    ${menu([['Gift','รางวัลทั้งหมด','#/rewards'],['Store','ร้านค้าในเครือ','#/stores'],['BookOpen','E-book และคอร์สเรียน','#/books']])}`)
}
async function transact(btn,task,id){
  if(btn.disabled)return
  const owner=btn.dataset.accountId||a.number
  btn.disabled=true
  const run=()=>{
    sync()
    if(owner!==a.number)throw Error('มีการสลับบัญชี กรุณาปิดหน้าต่างแล้วตรวจสอบบัญชีอีกครั้ง')
    if(task==='redeem'){
      const coupon=redeem(a,id)
      save()
      render(false)
      openDialog('แลกรางวัลสำเร็จ',`<div class="success">${picture('gift')}<h3>${byReward(id).title}</h3><p>เก็บคูปองทดลองในกระเป๋าของฉันแล้ว<br>เหลือ ${money(journal(a).points)} MEE Point</p>
        ${link('#/coupon/'+coupon.code,'เปิดคูปอง','Ticket')}${link('#/rewards','ดูรางวัลอื่น','','secondary')}</div>`)
    }else if(task==='unlock'){
      unlock(a,id,btn.dataset.book)
      save()
      const page=current().area==='reader'?2:1
      navigate(route('reader/'+btn.dataset.book,{page}))
    }else if(task==='use'){
      spend(a,id)
      save()
      closeDialog()
      render(false)
      notify('ใช้คูปองทดลองเรียบร้อย')
    }else if(task==='reset'){
      state[state.active]=account(a.sample,Date.now(),a.name)
      ensureNetwork(state[state.active])
      save()
      navigate('#/profile')
      notify('รีเซ็ตบัญชีทดลองนี้แล้ว')
    }else{
      const row=task==='mission'?claim(a,id):receive(a,id)
      save()
      render(false)
      openDialog('รับแต้มสำเร็จ',`<div class="success">${picture('wallet')}<h3>+${money(row.amount+(row.welcome?25:0))} แต้ม</h3>
        ${row.welcome?'<p>รวมแต้มต้อนรับ 25 แต้มแล้ว</p>'+link('#/partner?tab=invite&receipt=1','ส่งลิงก์กลับให้เพื่อน','Send'):''}
        <p>${row.converted||row.welcome?'เพิ่ม '+money(row.converted+(row.welcome?1:0))+' MEE Point ในกระเป๋าแล้ว':'สะสมอีก '+(25-row.carry)+' แต้ม รับ 1 MEE Point'}<br>เหลือสะสม ${row.carry}/25 แต้ม</p>
        ${action('data-close','ตกลง')}${link('#/history','ดูประวัติคะแนน','','secondary')}</div>`)
    }
  }
  try{
    if(navigator.locks)await navigator.locks.request(stateKey,run)
    else run()
  }catch(err){modalError(err);btn.disabled=false}
}
function actAffiliate(el){
  handleAffiliate(el,{user:a,state,current,sync,read:()=>({state,a}),save,navigate,render}).catch(modalError)
}
document.addEventListener('click',e=>{
  const el=e.target.closest('button,a')
  if(e.target===dialog){
    const rect=dialog.getBoundingClientRect()
    if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)closeDialog()
  }
  if(!el)return
  const d=el.dataset
  if(el.matches('.skip')){e.preventDefault();main.focus();return}
  if(el.matches('a')){
    if(d.campaign){
      if(slideTouch){e.preventDefault();return}
      count(d.campaign,'clicks')
    }
    if('news' in d){a.readAt=Date.now();save()}
    if(dialog.contains(el))closeDialog()
    if(el.getAttribute('href')===location.hash){e.preventDefault();render()}
    return
  }
  if('close' in d)closeDialog()
  else if(d.aff)actAffiliate(el)
  else if('search' in d)showSearch()
  else if('account' in d)showAccount()
  else if('rotate' in d){paused=!paused;rotation();if(!paused)el.blur()}
  else if('slide' in d)setSlide(d.slide)
  else if('kind' in d)updateShelf(d.kind)
  else if(d.savebook||d.unlock||d.font||'toneButton' in d||'options' in d)bookControls(a,el,render)
  else if(d.favorite)toggleSaved(d.favorite)
  else if('hide' in d){a.hidden=!a.hidden;save();render(false);$('[data-hide]')?.focus({preventScroll:true})}
  else if(d.redeem)askRedeem(d.redeem)
  else if(d.use)confirmDialog('ใช้คูปองทดลองตอนนี้ไหม','<p>หลังยืนยัน คูปองจะย้ายไปที่รายการใช้แล้วและจะใช้ซ้ำไม่ได้</p>','use',d.use,'ยืนยันใช้คูปอง')
  else if('reset' in d)confirmDialog('รีเซ็ตบัญชีนี้ไหม','<p>แต้ม รายการสะสม และคูปองที่คุณเพิ่มในบัญชีนี้จะหายไป การรีเซ็ตย้อนกลับไม่ได้</p>','reset','','ยืนยันรีเซ็ต')
  else if(d.task)transact(el,d.task,d.id)
  else if(d.receive)transact(el,'earn',d.receive)
  else if(d.mission)transact(el,'mission',d.mission)
  else if('copy' in d)copy(d.copy)
  else if('share' in d)copy(location.href)
  else if('read' in d){a.readAt=Date.now();save();render(false);notify('อ่านการแจ้งเตือนทั้งหมดแล้ว')}
  else if('create' in d||'nickname' in d)showNameForm('create' in d)
  else if('switch' in d){
    state.active=a.sample?'personal':'demo'
    save()
    navigate('#/')
    notify('สลับบัญชีทดลองแล้ว')
  }
})
document.addEventListener('submit',event=>{
  event.preventDefault()
  const form=event.target, values=Object.fromEntries(new FormData(form))
  if(form.id.startsWith('af-')||form.id==='income-filter')return actAffiliate(form)
  const q=(values.q||'').trim()
  if(form.id==='search-all'){
    if(!q){modalError(Error('กรุณาพิมพ์คำค้นหา'));return}
    navigate(route('search',{q}))
  }
  if(form.id==='book-search'){
    const {params}=current()
    navigate(route('books',{...values,q,category:params.category,coupon:params.coupon}))
  }
  if(form.id==='store-search')navigate(route('stores',{q}))
  if(form.id==='catalog-select'){
    const {area,params}=current()
    navigate(route(area,{...values,q,kind:params.kind}))
  }
  if(form.id==='name-form'){
    const name=values.nickname.trim()
    if(!name){modalError(Error('กรุณากรอกชื่อเล่น'));return}
    if(form.dataset.new==='true'){
      if(state.personal){modalError(Error('มีบัญชีทดลองแล้ว โปรดสลับบัญชี'));return}
      state.personal=account(false,Date.now(),name)
      ensureNetwork(state.personal)
      state.active='personal'
      save()
      navigate('#/')
    }else{
      a.name=name
      save()
      closeDialog()
      render(false)
    }
    notify('บันทึกชื่อเล่นแล้ว')
  }
})
document.addEventListener('change',e=>{
  if(e.target.matches('#income-filter select'))e.target.form.requestSubmit()
  if(e.target.id==='pdf-file'&&e.target.files[0]){loadPdf(e.target.files[0]);navigate('#/pdf')}
  if(e.target.matches('#book-search select'))e.target.form.requestSubmit()
  if(e.target.matches('#catalog-select select,#catalog-select input[type=checkbox]'))$('#catalog-select').requestSubmit()
  if(e.target.type==='search'&&!e.target.value&&e.target.closest('#store-search,#catalog-select,#book-search'))e.target.form.requestSubmit()
})
main.addEventListener('pointerdown',e=>{
  if(e.target.closest('#slide')){
    slideTouch=false
    pointerStart=[e.clientX,e.clientY]
  }
})
main.addEventListener('pointerup',e=>{
  if(!pointerStart)return
  const dx=e.clientX-pointerStart[0], dy=e.clientY-pointerStart[1]
  if(Math.abs(dx)>54&&Math.abs(dx)>Math.abs(dy)&&heroAds.length>1){
    slideTouch=true
    setSlide(dx<0?'next':'prev')
    setTimeout(()=>{slideTouch=false},300)
  }
  pointerStart=null
})
main.addEventListener('pointercancel',()=>{pointerStart=null})
main.addEventListener('dragstart',e=>{if(e.target.closest('#slide'))e.preventDefault()})
main.addEventListener('keydown',e=>{
  if(e.target.closest('.carousel')&&['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault()
    setSlide(e.key==='ArrowLeft'?'prev':'next')
    $('#slide a').focus({preventScroll:true})
  }
})
document.addEventListener('keydown',e=>{
  if(dialog.open||e.ctrlKey||e.metaKey||e.altKey||!['ArrowLeft','ArrowRight'].includes(e.key)||e.target.closest('input,select,textarea'))return
  const next=e.key==='ArrowRight'
  const el=main.querySelector(next?'.turn-page a.primary[href^="#/reader/"],[data-pdf-next]':'.turn-page a.secondary,[data-pdf-prev]')
  if(el){e.preventDefault();el.click()}
})
window.addEventListener('hashchange',()=>render())
window.addEventListener('storage',e=>{if([stateKey,configKey,rotationKey].includes(e.key)){closeDialog();render(false)}})
window.addEventListener('pageshow',e=>{if(e.persisted)render(false)})
render(false)
