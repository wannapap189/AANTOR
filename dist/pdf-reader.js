import {esc,icon,link,empty} from './ui.js'

let file=null, task=null, doc=null, drawing=null, observer=null, pageNo=1, zoom=1, session=0, frame=0

export function leavePdf(){
  if(!file&&!task)return
  session++
  frame++
  observer?.disconnect()
  drawing?.cancel()
  task?.destroy().catch(()=>{})
  task=doc=drawing=file=null
}
export function loadPdf(input){
  leavePdf()
  file=input
  pageNo=1
  zoom=1
}
export function pdfPage(){
  if(!file)return empty('เปิด PDF จากเครื่อง','เลือกไฟล์จากหน้าชั้น E-book เพื่ออ่านในเบราว์เซอร์นี้',link('#/books','กลับชั้น E-book'),'books')
  return `<section class="pdf-room">
    <div class="reader-menu"><a href="#/books" class="reader-back">${icon('ChevronLeft',18)}E-book</a><h1>${esc(file.name)}</h1>
      <button data-pdf-zoom="-1" aria-label="ย่อหน้า PDF">${icon('Minus',18)}</button>
      <button data-pdf-zoom="1" aria-label="ขยายหน้า PDF">${icon('Plus',18)}</button></div>
    <div class="pdf-controls">
      <button data-pdf-prev aria-label="หน้าก่อนหน้า" disabled>${icon('ChevronLeft')}</button>
      <label>หน้า <input type="number" value="1" min="1" disabled aria-label="ไปหน้าที่"> / <span>…</span></label>
      <button data-pdf-next aria-label="หน้าถัดไป" disabled>${icon('ChevronRight')}</button>
    </div>
    <div class="pdf-canvas"><p role="status">กำลังเปิดไฟล์ในเครื่อง…</p></div>
    <p class="muted">อ่านจากไฟล์ในเครื่องเท่านั้น เมื่อออกจากหน้านี้ต้องเลือกไฟล์ใหม่</p>
  </section>`
}
export async function drawPdf(){
  const root=document.querySelector('.pdf-room')
  if(!file||!root)return
  const token=++session, current=()=>token===session&&root.isConnected
  const region=root.querySelector('.pdf-canvas'), prev=root.querySelector('[data-pdf-prev]'), next=root.querySelector('[data-pdf-next]')
  const number=root.querySelector('input')
  const error=err=>{
    if(!current()||err.name==='RenderingCancelledException')return
    region.innerHTML=`<p role="alert">${err.name==='PasswordException'?'ไฟล์นี้มีรหัสผ่าน กรุณาเลือก PDF ที่ไม่มีรหัสผ่าน':'เปิด PDF ไม่สำเร็จ ลองเลือกไฟล์อื่นหรือเปิดด้วยเบราว์เซอร์รุ่นใหม่'}</p>${link('#/books','เลือกไฟล์ใหม่')}`
  }
  async function paint(goTop=false){
    if(!current()||!doc)return
    const id=++frame
    drawing?.cancel()
    number.value=pageNo
    prev.disabled=pageNo===1
    next.disabled=pageNo===doc.numPages
    root.querySelectorAll('[data-pdf-zoom]').forEach(btn=>{btn.disabled=btn.dataset.pdfZoom==='1'?zoom>=3:zoom<=.75})
    if(goTop)window.scrollTo({top:0,behavior:'instant'})
    try{
      const page=await doc.getPage(pageNo)
      if(!current()||id!==frame)return
      const source=page.getViewport({scale:1}), cssWidth=Math.floor(region.clientWidth*zoom)
      const scale=Math.min(cssWidth/source.width*Math.min(devicePixelRatio,2),4096/Math.max(source.width,source.height))
      const viewport=page.getViewport({scale})
      const canvas=document.createElement('canvas')
      canvas.width=Math.ceil(viewport.width)
      canvas.height=Math.ceil(viewport.height)
      canvas.style.width=cssWidth+'px'
      canvas.role='img'
      canvas.setAttribute('aria-label','PDF หน้า '+pageNo+' จาก '+doc.numPages)
      drawing=page.render({canvasContext:canvas.getContext('2d'),viewport})
      await drawing.promise
      if(!current()||id!==frame)return
      region.replaceChildren(canvas)
      region.scrollLeft=0
      const text=await page.getTextContent()
      if(id===frame&&current()){
        const content=document.createElement('div')
        content.className='sr'
        content.innerText=text.items.map(t=>t.str).join(' ')
        region.append(content)
      }
    }catch(err){if(id===frame)error(err)}
  }
  try{
    if(!doc){
      const pdf=await import('./vendor/pdf.min.js')
      if(!current())return
      pdf.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdf.worker.min.js',import.meta.url).href
      const data=await file.arrayBuffer()
      if(!current())return
      const loading=pdf.getDocument({data,isEvalSupported:false,enableXfa:false,
        wasmUrl:new URL('./vendor/wasm/',import.meta.url).href,standardFontDataUrl:new URL('./vendor/standard_fonts/',import.meta.url).href})
      task=loading
      const result=await loading.promise
      if(!current())return
      doc=result
    }
    number.max=doc.numPages
    number.disabled=false
    root.querySelector('.pdf-controls span').textContent=doc.numPages
    number.onchange=()=>{pageNo=Math.max(1,Math.min(doc.numPages,Math.trunc(Number(number.value))||1));paint(true)}
    number.onkeydown=e=>{if(e.key==='Enter')number.blur()}
    prev.onclick=()=>{if(pageNo>1){pageNo--;paint(true)}}
    next.onclick=()=>{if(pageNo<doc.numPages){pageNo++;paint(true)}}
    for(const btn of root.querySelectorAll('[data-pdf-zoom]'))btn.onclick=()=>{zoom+=Number(btn.dataset.pdfZoom)*.25;paint()}
    let w=region.clientWidth
    observer?.disconnect()
    observer=new ResizeObserver(()=>{if(w!==region.clientWidth){w=region.clientWidth;paint()}})
    observer.observe(region)
    await paint()
  }catch(err){error(err)}
}
