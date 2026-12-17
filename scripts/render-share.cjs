// Screenshot a standalone rendering of the site's hero. No member or tracking data.
const {chromium}=require('playwright')
const fs=require('node:fs')
const path=require('node:path')
const root=path.join(__dirname,'../dist')
const asset=(name,type)=>'data:'+type+';base64,'+fs.readFileSync(path.join(root,name)).toString('base64')
async function render(){
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const page=await browser.newPage({viewport:{width:1200,height:630},deviceScaleFactor:1})
    await page.setContent(`<!doctype html><html lang="th"><meta charset="UTF-8">
    <style>
      @font-face{font-family:Thai;font-weight:100 900;src:url(${asset('fonts/noto-sans-thai-thai.woff2','font/woff2')})}
      @font-face{font-family:Latin;font-weight:200 800;src:url(${asset('fonts/manrope-latin.woff2','font/woff2')})}
      body{margin:0;background:#4600aa url(${asset('media/festival.webp','image/webp')}) 44% 50%/cover no-repeat;color:#fff;font-family:Latin,Thai,sans-serif}
      main{box-sizing:border-box;height:630px;padding:80px 0 0 78px;background:linear-gradient(90deg,rgba(56,1,151,.72),rgba(56,1,151,.66) 43%,transparent 61%)}
      img{display:block;width:222px}
      h1{margin:60px 0 24px;font-size:68px;line-height:1.29;font-weight:800;letter-spacing:-1.7px}
      span{display:block;color:#ffdf50}
      p{margin:0;font-weight:600;font-size:27px}
    </style>
    <main><img src="${asset('media/mee-rewards-a-reverse.svg','image/svg+xml')}" alt="MEE REWARDS">
      <h1>สะสมแต้มทุกร้าน<span>แลกรางวัลที่ใช่</span></h1>
      <p>รวมแต้มจากทุกแบรนด์ในเครือไว้ในที่เดียว</p>
    </main></html>`)
    await page.evaluate(async()=>{await document.fonts.ready;await document.images[0].decode()})
    await page.screenshot({path:path.join(root,'media/mee-share.jpg'),type:'jpeg',quality:94})
  }finally{await browser.close()}
}
render().catch(error=>{console.error(error);process.exitCode=1})
