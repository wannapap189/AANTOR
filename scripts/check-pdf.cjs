// Offline browser smoke test with a self-created two-page file. It never selects any user material.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const base=process.env.MEE_BASE||'http://127.0.0.1:4173/'
;(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true})
  try {
    const sample=await browser.newPage()
    await sample.setContent('<main style="font:30px sans-serif"><p style="break-after:page">MEE REWARDS · 1</p><p>E-book · 2</p></main>')
    const buffer=await sample.pdf({format:'A5'})
    await sample.close()
    for(const width of [390,1280]){
      const p=await browser.newPage({viewport:{width,height:880}})
      p.setDefaultTimeout(10000)
      p.on('pageerror',e=>console.log('Page error',e.message))
      p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log('Browser',m.text().slice(0,160))})
      const requests=[]
      p.on('request',r=>requests.push(r.method()+' '+r.url()))
      await p.goto(base+'#/books')
      await p.locator('#pdf-file').setInputFiles({name:'test-mine.pdf',mimeType:'application/pdf',buffer})
      await p.waitForSelector('.pdf-canvas canvas')
      const canvas=()=>p.locator('.pdf-canvas canvas')
      assert.equal(await p.locator('.pdf-controls span').innerText(),'2')
      await p.locator('[data-pdf-next]').click()
      await p.waitForSelector('canvas[aria-label="PDF หน้า 2 จาก 2"]')
      const w=await canvas().evaluate(n=>n.width)
      await p.locator('[data-pdf-zoom="1"]').click()
      await p.waitForFunction(px=>document.querySelector('canvas')?.width>px,w)
      await p.keyboard.press('ArrowLeft')
      await p.waitForSelector('canvas[aria-label="PDF หน้า 1 จาก 2"]')
      assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
      assert.ok(requests.every(url=>url.startsWith('GET '+base)&&!url.includes('test-mine')))
      await p.locator('.reader-back').click()
      await p.waitForSelector('#book-search')
      await p.locator('#pdf-file').setInputFiles({name:'invalid.pdf',mimeType:'application/pdf',buffer:Buffer.from('not a pdf')})
      await p.waitForSelector('.pdf-canvas [role=alert]')
      console.log('PASS PDF',width,'render / pages / zoom / keyboard / no upload / bad file')
      await p.close()
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
