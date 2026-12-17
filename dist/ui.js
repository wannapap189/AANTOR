import { symbols } from './symbols.js'
export const esc = value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export const money = n => Number(n).toLocaleString('en-US')
export const icon = (name,size=21)=>`<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${symbols[name]}</svg>`
export const coin = '<span class="coin" aria-hidden="true">M</span>'
export const reverseMark = '<img class="reverse-mark" src="./media/mee-rewards-a-reverse.svg" alt="MEE REWARDS" width="392" height="162">'
export const logo = (dark=false)=>`<a class="logo" href="#/" aria-label="MEE REWARDS หน้าแรก">
  ${dark?reverseMark:`<picture>
    <source media="(max-width:820px)" srcset="./media/mee-rewards-a-line.svg" width="158" height="36">
    <img src="./media/mee-rewards-a.svg" alt="MEE REWARDS" width="257" height="106">
  </picture>`}
</a>`
export const picture = (name,alt='',css='',eager=false)=>`<img src="./media/${esc(name)}.${name.startsWith('shop-')?'jpg':'webp'}" alt="${esc(alt)}" class="${css}" ${eager?'':'loading="lazy"'} decoding="async">`
export const dateText = (n,showTime=false) => new Intl.DateTimeFormat('th-TH',{timeZone:'Asia/Bangkok',day:'numeric',month:'short',year:'2-digit',...(showTime?{hour:'2-digit',minute:'2-digit'}:{})}).format(n)
export const route = (path,query={}) => {
  const params = new URLSearchParams(Object.entries(query).filter(([,v])=>v!==undefined && v!==''))
  return '#/'+path+(params.size?'?'+params:'')
}
export const link = (href,text,symbol='',type='primary')=>`<a class="btn ${type}" href="${esc(href)}">${symbol?icon(symbol,19):''}${esc(text)}</a>`
export const action = (attr,text,symbol='',type='primary')=>`<button class="btn ${type}" type="button" ${attr}>${symbol?icon(symbol,19):''}${esc(text)}</button>`
export const textLink = (href,text='ดูทั้งหมด')=>`<a class="more" href="${esc(href)}">${esc(text)}${icon('ChevronRight',17)}</a>`
export const sectionHead = (title,to='',label)=>`<div class="sec-head"><h2>${esc(title)}</h2>${to?textLink(to,label):''}</div>`
export const titleBar = (title,detail='',right='',to='#/',label='หน้าแรก') => `<div class="page-title"><a class="crumb" href="${esc(to)}">${icon('ChevronLeft',17)}${esc(label)}</a><div class="title-line"><div><h1>${esc(title)}</h1>${detail?`<p>${esc(detail)}</p>`:''}</div>${right}</div></div>`
export const empty = (title,description,cta='',image='gift')=>`<div class="empty">${picture(image)}<h2>${esc(title)}</h2><p>${esc(description)}</p>${cta}</div>`
export const options = (list,value)=>list.map(([id,label])=>`<option value="${esc(id)}" ${value===id?'selected':''}>${esc(label)}</option>`).join('')
export const select = (label,key,list,value,extra='')=>`<label class="selector"><span class="sr">${esc(label)}</span><select name="${key}" ${extra}>${options(list,value)}</select>${icon('ChevronDown',16)}</label>`
export const tabLinks = (items,current,name='หมวดหมู่')=>`<nav class="tabs" aria-label="${name}">${items.map(([k,t,href])=>`<a href="${esc(href)}" ${current===k?'aria-current="page"':''}>${esc(t)}</a>`).join('')}</nav>`
export const demoNote = (message='สิทธิ์ทดลองสำหรับดูตัวอย่าง ใช้กับร้านค้าจริงไม่ได้')=>`<p class="info">${icon('Info',17)}<span>${esc(message)}</span></p>`
export const field = (title,name,value='',max=60,attrs='required')=>`<label class="field">${esc(title)}<input name="${name}" value="${esc(value)}" maxlength="${max}" ${attrs}></label>`
export const avatar = a => a.sample ? picture('profile','','avatar',true) : `<span class="avatar initial">${esc(Array.from(a.name)[0])}</span>`
export const menu = items => `<div class="list-menu">${items.map(([name,text,href,hint])=>`<a href="${esc(href)}">${icon(name)}<div>${esc(text)}${hint?`<small>${esc(hint)}</small>`:''}</div>${icon('ChevronRight',18)}</a>`).join('')}</div>`
let noticeTimer
export function notify(msg){
  const el=document.getElementById('notice')
  el.textContent=msg
  el.hidden=false
  clearTimeout(noticeTimer)
  noticeTimer=setTimeout(()=>{el.hidden=true},3200)
}
export function openDialog(title,content,wide=false){
  document.getElementById('notice').hidden=true
  const dialog=document.getElementById('modal')
  dialog.className=wide?'wide-dialog':''
  dialog.innerHTML=`<div class="modal-head"><h2 id="dialog-title">${esc(title)}</h2><button class="icon-btn" type="button" data-close aria-label="ปิด">${icon('X')}</button></div>${content}<div class="error" role="alert"></div>`
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
  dialog.querySelector('[autofocus],input,button[data-close]')?.focus({preventScroll:true})
  dialog.querySelector('[autofocus]')?.focus({preventScroll:true})
}
export function modalError(err){
  const box=document.querySelector('#modal[open] .error')
  if(box)box.textContent=err.message
  else notify(err.message)
}
export function closeDialog(){document.getElementById('modal').close()}
export async function copy(text){
  try{await navigator.clipboard.writeText(text);notify('คัดลอกแล้ว')}
  catch{openDialog('คัดลอกข้อความ',`<label class="field">เลือกข้อความแล้วกดคัดลอก<textarea readonly autofocus>${esc(text)}</textarea></label>`);document.querySelector('#modal textarea').select()}
}
