const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const fs=require('node:fs')

const root=process.env.MEE_BASE||'http://127.0.0.1:4173/'
const previews=process.env.MEE_PREVIEWS
if(previews)fs.mkdirSync(previews,{recursive:true})
const desktop='mee-rewards-a.svg',mobile='mee-rewards-a-line.svg',reverse='mee-rewards-a-reverse.svg'
async function run(){
  const browser=await chromium.launch({channel:'chrome'})
  try{
    for(const width of [390,1440]){
      const touch=width<821
      const page=await browser.newPage({viewport:{width,height:touch?850:984},locale:'th-TH',hasTouch:touch,reducedMotion:'reduce'})
      const errors=[]
      page.on('pageerror',e=>errors.push(e.message))
      page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
      page.setDefaultTimeout(10000)
      const visit=async(hash,selector)=>{
        await page.goto(root+hash,{waitUntil:'domcontentloaded'})
        await page.locator(selector).first().waitFor()
        await page.evaluate(()=>document.fonts.ready)
      }
      const check=async(selector,file)=>{
        const target=page.locator(selector).first()
        await target.waitFor()
        const size=await target.evaluate(async img=>{
          await img.decode()
          const {width,height}=img.getBoundingClientRect()
          return [img.currentSrc.split('/').pop(),width,height,img.naturalWidth,img.naturalHeight]
        })
        assert.equal(size[0],file)
        assert.ok(size[1]>100&&size[2]>22&&Math.abs(size[1]/size[2]-size[3]/size[4])<.025,JSON.stringify(size))
      }
      const shot=async name=>{
        if(!previews)return
        await page.evaluate(()=>Promise.all([...document.images].filter(img=>img.getClientRects().length&&img.getBoundingClientRect().top<innerHeight).map(img=>{img.loading='eager';return img.decode()})))
        await page.screenshot({path:path.join(previews,name+'-'+width+'.png')})
      }
      const goHome=async selector=>{
        const l=page.locator(selector)
        assert.equal(await l.getAttribute('aria-label'),'MEE REWARDS หน้าแรก')
        if(touch)await l.tap()
        else {await l.focus();await page.keyboard.press('Enter')}
        await page.locator('.carousel').waitFor()
      }
      await visit('','.carousel')
      const expected=touch?mobile:desktop
      await check('#top .logo img',expected)
      await check('#bottom .logo img',expected)
      const favicon=await page.locator('link[rel=icon]').getAttribute('href')
      const result=await page.request.get(new URL(favicon,root).href)
      assert.ok(result.ok()&&result.headers()['content-type'].includes('svg'))
      assert.ok((await result.body()).equals(fs.readFileSync(path.join(__dirname,'../dist/favicon.svg'))))
      await shot('Home')
      await visit('#/member','.member-pass')
      await check('.member-pass img.reverse-mark',reverse)
      await shot('Member')
      await goHome('#top .logo')
      await visit('#/reader/smartgift-free','.reader-tone')
      for(let i=0;i<2;i++)await page.locator('.reader-tone').click()
      await check('#top .logo img',reverse)
      await shot('Reader-night')
      await goHome('#top .logo')
      await check('#top .logo img',expected)
      await visit('#/claim/smartgift?code=SG01','.lead-action')
      await check('#top .logo img',expected)
      await shot('LINE')
      await goHome('#bottom .logo')
      await visit('smartgift.html','.network-home')
      await check('.network-home img',mobile)
      await shot('SmartGift')
      await goHome('.network-home')
      await visit('#/partner?tab=rates','.af-rate-row')
      await check('#top .logo img',expected)
      assert.equal(await page.locator('.af-rate-row').count(),29)
      assert.equal(await page.getByRole('link',{name:/สมุดโน้ตพิมพ์โลโก้.*สมุดโน้ตพิมพ์โลโก้/}).count(),0)
      await shot('Affiliate')
      assert.deepEqual(errors,[])
      console.log('PASS',width,expected,'footer / member / night / return / LINE / SmartGift / Affiliate / favicon')
      await page.close()
    }
  }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1})
