import {rateFor,cash,calculate} from './affiliate-model.js'
const exampleRate=rateFor('smartgift','note'), exampleFee=cash(calculate(2000000,0,exampleRate).fee)
import { products, findProduct, validRef, validJob, makeId, referralUrl, returnUrl, receiptFrom, stages } from './smartgift-model.js';
const main = document.querySelector('#main');
const storage = 'smartgift-studio-v1';
const esc = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let memory = {};
let storageOK = true;
function load(){
  try {memory=JSON.parse(localStorage.getItem(storage)||'{}')||{};} catch {storageOK=false;}
  if(!Array.isArray(memory.jobs))memory.jobs=[];
}
load();
function save(){
  try {localStorage.setItem(storage,JSON.stringify(memory));return true;} catch {storageOK=false;return false;}
}
function notice(msg){document.querySelector('#notice').textContent=msg;}
function myCode(){if(!validRef(memory.partner)){memory.partner=makeId('SGR');save();}return memory.partner;}
function getRoute(){
  const [path,query]=location.hash.slice(1).split('?');
  return {path:path||'catalog',params:Object.fromEntries(new URLSearchParams(query))};
}
const link=(to,ref)=>'#'+to+(validRef(ref)?'?ref='+ref+(getRoute().params.via==='mee'?'&via=mee':''):'');
const btn=(href,label,soft=false)=>`<a class="action ${soft?'soft':''}" href="${esc(href)}">${esc(label)}</a>`;
const photo=(p,extra='')=>`<div class="photo ${p.id} ${extra}" role="img" aria-label="ภาพประกอบ${esc(p.name)}"></div>`;
const optionList=()=>products.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('');
const back=(path,label)=>`<a class="back" href="${esc(path)}">กลับ${esc(label)}</a>`;
function catalog(ref){
  return `<section class="hero"><div class="hero-copy"><h1>ของขวัญองค์กร<br>ในแบบแบรนด์คุณ</h1><p>เลือกแบบที่ชอบ ระบุจำนวนและงบประมาณ เพื่อเตรียมคำขอใบเสนอราคากับ SmartGift Thailand</p><div class="actions"><button class="action" data-products>เลือกรุ่นของขวัญ</button>${btn('#partner','แนะนำงานให้ SmartGift',true)}</div></div>${photo(products[1])}</section>${ref?`<p class="hint">คุณเปิดผ่านผู้แนะนำ <code>${ref}</code> รหัสนี้จะแนบกับคำขอ ผู้แนะนำอาจได้รับค่าคอมมิชชันเมื่อเกิดการซื้อ</p>`:''}<section id="models"><div class="section-top"><h2 tabindex="-1">เลือกรุ่นของขวัญ</h2><span class="muted">3 รุ่นตัวอย่าง</span></div><div class="products">${products.map(p=>`<article>${photo(p)}<div><h3>${p.name}</h3><p>${p.description}</p>${btn(link('quote/'+p.id,ref),'ขอราคารุ่นนี้')}</div></article>`).join('')}</div></section>`;
}
function quote(p,ref){
  if(!p)return missing();
  return `${back(link('catalog',ref),'ไปเลือกรุ่น')}<h1>ขอใบเสนอราคา</h1><div class="layout"><form class="panel" id="quote"><h2>${p.name}</h2><p class="muted">จำนวนขั้นต่ำ ราคา และกำหนดส่งขึ้นกับแบบที่ทีมยืนยัน</p>
  <div class="pair"><label class="field">จำนวน (ชิ้น)<input name="qty" type="number" inputmode="numeric" min="1" max="9999999" required></label><label class="field">งบรวม (บาท หากทราบ)<input name="budget" type="number" inputmode="decimal" min="1" step=".01" max="9999999999"></label></div>
  <label class="field">วันที่ต้องการรับของ (หากทราบ)<input name="due" type="date" min="${localDay()}"></label>
  <label class="field">รายละเอียดเพิ่มเติม<textarea name="details" rows="3" maxlength="800" placeholder="${p.option}"></textarea></label>
  <label class="field">ชื่อองค์กรหรือชื่อโครงการ<input name="org" required maxlength="100" placeholder="ใช้ชื่อสมมติสำหรับการทดลอง"></label>
  <label class="field">ช่องทางติดต่อกลับ (ถ้าต้องการ)<input name="contact" maxlength="140" placeholder="อีเมลหรือเบอร์โทรสำหรับใส่ในสรุป"></label>
  <p class="hint">${ref?'รหัสผู้แนะนำ '+ref+' · ผู้แนะนำอาจได้รับค่าคอมมิชชันหากเกิดการซื้อ · ':''}ข้อมูลจะเก็บบนเครื่องนี้ คุณจะได้ตรวจสรุปก่อนเลือกส่งให้ทีมด้วยตัวเอง</p>
  <div class="actions"><button class="action" type="submit">สร้างคำขอและดูสรุป</button></div></form>
  <aside class="panel">${photo(p,'smallpic')}<h3>${p.name}</h3><p>${p.description}</p><p class="muted">ภาพและรายละเอียดเป็นแนวทางสำหรับคุยแบบกับทีมผลิต</p></aside></div>`;
}
function localDay(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
function partner(){
  const id=myCode();
  return `<h1>แนะนำงานให้ SmartGift</h1><p class="hint">ต้องการ QR และรายได้รวมทุกร้าน <a href="./#/promote/smartgift">สร้างลิงก์ใน MEE Affiliate</a> · <a href="./#/partner?tab=income">ดูรายได้</a></p><p class="lead">ส่งลิงก์ให้ผู้ซื้อกรอกโจทย์เอง รหัสของคุณจะติดไปกับคำขอราคา</p><div class="layout"><section class="panel"><h2>สร้างลิงก์ของคุณ</h2><label class="field">หน้าที่ให้ลูกค้าเปิด<select id="link-model"><option value="">ของขวัญทุกรุ่น</option>${optionList()}</select></label><label class="field">ลิงก์แนะนำ<input readonly id="share-url" value="${esc(referralUrl(location.href,id,''))}"></label><div class="actions"><button class="action" data-send="ref">แชร์ลิงก์</button><button class="action soft" data-copy="ref">คัดลอกลิงก์</button></div></section>
  <aside class="panel"><h2>รหัสผู้แนะนำของคุณ</h2><p><code>${id}</code></p><p class="muted">รหัสนี้เก็บในเบราว์เซอร์นี้ เมื่อลูกค้าส่งลิงก์สรุปงานกลับมา ให้เปิดด้วยเบราว์เซอร์เดิมเพื่อนำงานเข้ารายการ</p><div class="actions">${btn('#jobs','ดูงานที่แนะนำ',true)}</div></aside></div>
  <section><h2>ก่อนแนะนำงานแรก</h2><p>อ่านเงื่อนไขงานซ้ำ การยกเลิก ฐานคำนวณ และจังหวะการจ่ายก่อนส่งลิงก์</p><a href="#terms">ดูกติกาคอมมิชชันฉบับทดลอง</a></section>`;
}
function terms(){return `<div class="reading"><h1>กติกาคอมมิชชัน</h1><p class="hint">เงื่อนไขตัวอย่างสำหรับทดลองใช้หน้าระบบ อัตราและรอบจ่ายจริงรอ SmartGift ประกาศก่อนรับงานเชิงพาณิชย์</p>
  ${[['งานที่นำมาพิจารณา','ลูกค้าเปิดลิงก์ที่มีรหัสผู้แนะนำและบันทึกคำขอ ทีมต้องยืนยันการรับงานและสิทธิ์ของผู้แนะนำก่อนออกใบเสนอราคา'],
  ['ถ้ามีผู้แนะนำงานซ้ำ','ใช้เลขคำขอและเวลารับบรีฟตรวจว่าเป็นลูกค้าและโครงการเดียวกัน ทีมแจ้งผลพร้อมเหตุผลก่อนนับคอมมิชชัน'],
  ['คิดค่าตอบแทนอย่างไร','ตัวอย่างวิธีคิด: ยอดสินค้าสุทธิที่เข้าเกณฑ์ × อัตราที่ตกลงเฉพาะงาน เช่น สมุดโน้ตพิมพ์โลโก้ ฐาน 20,000 บาท × '+exampleRate+'% = '+exampleFee+' บาท ตัวเลขนี้ใช้สาธิตเท่านั้น ทีมต้องระบุอัตรา ฐาน ภาษี ค่าขนส่ง และส่วนลดให้ชัดในแต่ละงาน'],
  ['เมื่อไรจึงได้รับเงิน','ในขั้นตอนตัวอย่าง เมื่อลูกค้าชำระครบและทีมตรวจยอดแล้ว จึงอนุมัติค่าตอบแทน แจ้งรอบโอน และบันทึกการจ่าย ผู้แนะนำตรวจยอดเข้าก่อนยืนยันว่าได้รับเงิน'],
  ['ยกเลิกหรือคืนเงิน','พักการอนุมัติและตรวจยอดที่ได้รับจริง ทีมแจ้งยอดปรับปรุงและเหตุผลให้ผู้แนะนำทราบก่อนจ่าย']].map(([title,body])=>`<article><h2>${title}</h2><p>${body}</p></article>`).join('')}
  <div class="actions">${btn('#partner','สร้างลิงก์แนะนำ')}${btn('#example/0','ดูตัวอย่างติดตามงาน',true)}</div></div>`;}
function brief(j){return [`คำขอราคา SmartGift · ${j.id}`,findProduct(j.model).name+' · '+j.qty+' ชิ้น',j.org&&'องค์กร/โครงการ: '+j.org,j.budget&&'งบรวม: '+j.budget+' บาท',j.due&&'วันที่ต้องการ: '+j.due,j.details&&'รายละเอียด: '+j.details,j.contact&&'ติดต่อกลับ: '+j.contact,j.ref&&'รหัสผู้แนะนำ: '+j.ref].filter(Boolean).join('\n');}
function practice(j){
  const history=Array.isArray(j.practice)?j.practice:[];
  const i=Math.min(history.length,stages.length-1);
  return `<div class="demo-box"><h3>ทดลองติดตามงานใบนี้</h3><p class="muted">เส้นเวลาจำลองเฉพาะเครื่อง การทดลองไม่เปลี่ยนสถานะธุรกิจจริง</p><ol class="steps">${stages.map((stage,k)=>`<li class="${k<=i?'done':''}" ${k===i?'aria-current="step"':''}><span>${stage}${k>0&&history[k-1]?'<br><small>'+esc(new Date(history[k-1]).toLocaleString('th-TH'))+'</small>':''}</span></li>`).join('')}</ol>${i<6?`<button class="action soft" data-advance="${j.id}" data-step="${i}">ทดลองขั้นถัดไป · ${stages[i+1]}</button>`:'<p class="hint">จบการทดลอง · ผู้แนะนำยืนยันได้รับเงินในตัวอย่างแล้ว</p>'}</div>`;
}
function record(j){
  if(!j||!findProduct(j.model))return missing();
  return `${back('#jobs','ไปงานของฉัน')}<h1>${j.imported?'งานที่คุณแนะนำ':'สรุปคำขอราคา'}</h1><p class="lead"><code>${esc(j.id)}</code></p><div class="layout"><section class="panel"><h2>${esc(findProduct(j.model).name)}</h2><p class="record">${esc(brief(j))}</p>${j.imported?'':`<div class="actions"><button class="action" data-send="brief">แชร์คำขอให้ทีม</button><button class="action soft" data-copy="brief">คัดลอกสรุป</button></div><p class="muted">เลือกช่องทางและผู้รับ SmartGift เองเมื่อแชร์ ทีมจะเห็นข้อมูลติดต่อที่คุณใส่ในสรุป</p>`}
  ${j.ref&&!j.imported?`<div class="demo-box"><h3>แจ้งผู้แนะนำ</h3><p>ส่งลิงก์นี้กลับให้ผู้แนะนำเพื่อเพิ่มเลขงาน รุ่น และจำนวนเข้ารายการติดตาม ลิงก์นี้ไม่มีชื่อองค์กรหรือข้อมูลติดต่อ</p><div class="actions"><button class="action soft" data-send="return">ส่งลิงก์สรุปให้ผู้แนะนำ</button><button class="action soft" data-copy="return">คัดลอกลิงก์สรุปงาน</button></div></div>`:''}</section>
  <aside class="panel"><h2>สถานะงาน</h2><p class="hint">บันทึกคำขอแล้ว · รอทีมยืนยัน</p><p class="muted">รายการทดลองในเครื่อง ยังไม่ได้รับสถานะจากทีมและยังไม่มียอดที่อนุมัติ</p><div class="actions">${btn('#terms','ดูวิธีคำนวณค่าตอบแทน',true)}</div>${practice(j)}</aside></div>`;
}
function jobs(){
  const list=memory.jobs.filter(j=>validJob(j?.id)&&findProduct(j.model));
  return `<h1>ติดตามงาน</h1><p class="lead">คำขอที่คุณสร้าง และงานที่นำเข้าจากลิงก์สรุปของลูกค้าในเบราว์เซอร์นี้</p>
  <section class="panel space"><h2>งานของฉัน (${list.length})</h2>${list.length?`<ul class="list">${list.map(j=>`<li class="row"><div><a href="#job/${j.id}">${esc(findProduct(j.model).name)} · ${esc(j.qty)} ชิ้น</a><br><small>${j.id} · ${j.ref===memory.partner?'งานแนะนำของฉัน':'คำขอของฉัน'}</small></div><span class="badge">${j.practice?.length?'ทดลอง · '+esc(stages[Math.min(j.practice.length,6)]):'รอทีมยืนยัน'}</span></li>`).join('')}</ul>`:`<p>ยังไม่มีงานบนเครื่องนี้ เริ่มจากการขอราคา หรือส่งลิงก์ให้ผู้ซื้อแล้วเปิดลิงก์สรุปที่เขาส่งกลับมา</p>`}<div class="actions">${btn('#partner','สร้างลิงก์แนะนำ',true)}${btn('#catalog','เลือกรุ่นของขวัญ',true)}</div></section>
  <section><h2>งานตัวอย่างจนถึงรับเงิน</h2><p>ลองดูสถานะของงานตัวอย่างตั้งแต่รับคำขอจนผู้แนะนำตรวจยอดเข้า</p><a href="#example/0">เปิดตัวอย่างการติดตาม</a></section>`;
}
function example(i){
  i=Number(i);if(!Number.isInteger(i)||i<0||i>=stages.length)return missing();
  const stepsInfo=['ผู้ซื้อบันทึกบรีฟสมุดพิมพ์โลโก้ 200 เล่ม','ทีมตรวจบรีฟและรับรองรหัสผู้แนะนำ','ทีมส่งราคาสำหรับแบบที่ตกลงให้ผู้ซื้อ','ทีมตรวจรับยอดเงินค่าสินค้าแล้ว','ตัวอย่างยอดอนุมัติ '+exampleFee+' บาท จากฐาน 20,000 บาท × '+exampleRate+'%','ทีมบันทึกว่าโอนค่าคอมมิชชันตัวอย่าง '+exampleFee+' บาท','ผู้แนะนำตรวจยอดเข้าบัญชี '+exampleFee+' บาทและยืนยันรับเงิน'];
  return `${back('#jobs','ไปงานของฉัน')}<h1>เส้นทางค่าคอมมิชชัน</h1><p class="hint">งานสมมติสำหรับดูตัวอย่างแต่ละขั้น · ไม่มีการจ่ายเงินจริง</p><div class="layout"><section class="panel"><p>สมุดพิมพ์โลโก้ · 200 เล่ม</p><h2>${stages[i]}</h2><p>${stepsInfo[i]}</p><div class="actions">${i<6?btn('#example/'+(i+1),'ดูขั้นถัดไป'):btn('#jobs','กลับไปติดตามงาน')}${i>0?btn('#example/'+(i-1),'ขั้นก่อนหน้า',true):''}</div></section><aside class="panel"><h2>ลำดับสถานะ</h2><ol class="steps">${stages.map((s,k)=>`<li class="${k<=i?'done':''}" ${k===i?'aria-current="step"':''}><a href="#example/${k}">${s}</a></li>`).join('')}</ol></aside></div>`;
}
function receive(params){
  const j=receiptFrom(params,memory.partner);
  if(!j)return `<h1>เปิดลิงก์สรุปงานไม่ได้</h1><p>เปิดลิงก์ในเบราว์เซอร์ที่สร้างรหัสผู้แนะนำเดิม หรือตรวจว่าคัดลอกลิงก์มาครบแล้ว</p>${btn('#jobs','ดูงานของฉัน',true)}`;
  if(memory.jobs.some(x=>x.id===j.id))return `<h1>มีงานนี้แล้ว</h1>${btn('#job/'+j.id,'เปิดงานที่บันทึกไว้')}`;
  return `<h1>เพิ่มงานที่คุณแนะนำ</h1><p>${findProduct(j.model).name} · ${j.qty} ชิ้น</p><p><code>${j.id}</code></p><p class="hint">ข้อมูลจากลิงก์ของผู้ซื้อ รอการยืนยันจากทีม</p><button class="action" data-import>เพิ่มในงานของฉัน</button>`;
}
function missing(){return `<h1>ไม่พบรายการนี้บนเครื่อง</h1><p>ตรวจลิงก์หรือกลับไปดูงานที่บันทึกไว้</p>${btn('#jobs','ดูงานของฉัน')}`;}
function render(){
  const {path,params}=getRoute(),[area,arg]=path.split('/');
  const ref=validRef(params.ref)?params.ref:'';
  const pages={catalog:()=>catalog(ref),quote:()=>quote(findProduct(arg),ref),partner,terms,jobs,job:()=>record(memory.jobs.find(j=>j.id===arg)),example:()=>example(arg),receive:()=>receive(params)};
  main.innerHTML=(Object.hasOwn(pages,area)?pages[area]:missing)();
  if(!storageOK)main.insertAdjacentHTML('afterbegin','<p class="hint">เบราว์เซอร์นี้เก็บงานได้เฉพาะระหว่างเปิดหน้า กรุณาคัดลอกสรุปไว้ก่อนปิด</p>');
  for(const a of document.querySelectorAll('nav a')){
    const target=['job','example','receive'].includes(area)?'jobs':area==='quote'?'catalog':area;
    a.toggleAttribute('aria-current',a.hash.split('?')[0]==='#'+target);
    if(a.hasAttribute('aria-current'))a.setAttribute('aria-current','page');
    if(a.hash.startsWith('#catalog'))a.href=link('catalog',ref);
  }
  const selected=document.querySelector('header nav [aria-current="page"]')
  if(selected)selected.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})
  document.title=(main.querySelector('h1')?.textContent||'SmartGift')+' | SmartGift Thailand';notice('');window.scrollTo(0,0);
}
main.addEventListener('change',e=>{if(e.target.id==='link-model')document.querySelector('#share-url').value=referralUrl(location.href,myCode(),e.target.value);});
main.addEventListener('submit',e=>{
  if(e.target.id!=='quote')return;
  e.preventDefault();const form=e.target;
  if(!form.reportValidity())return;
  const {path,params}=getRoute(),model=path.split('/')[1],data=Object.fromEntries(new FormData(form));
  if(!data.org.trim()){form.elements.org.setCustomValidity('กรุณาระบุชื่อองค์กรหรือโครงการ');form.elements.org.reportValidity();return;}
  const j={...data,model,id:makeId('SGQ'),qty:Number(data.qty),ref:validRef(params.ref)?params.ref:'',via:params.via==='mee'?'mee':''};
  memory.jobs.unshift(j);save();location.hash='job/'+j.id;
});
main.addEventListener('input',e=>{if(e.target.name==='org')e.target.setCustomValidity('');});
main.addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-products')){const title=document.querySelector('#models h2');title.focus();title.scrollIntoView();return;}
  const {path,params}=getRoute();
  if(b.dataset.advance){
    const j=memory.jobs.find(item=>item.id===b.dataset.advance);if(!j)return;
    const history=j.practice||[];if(history.length!==Number(b.dataset.step)||history.length>=6)return;
    j.practice=[...history,new Date().toISOString()];save();render();
    const next=main.querySelector('[data-advance]')||main.querySelector('.demo-box:last-child');
    if(next){next.tabIndex=-1;next.focus();}
    notice('บันทึกขั้นทดลองแล้ว');return;
  }
  if(b.hasAttribute('data-import')){
    const j=receiptFrom(params,memory.partner);if(!j)return;
    if(!memory.jobs.some(x=>x.id===j.id)){memory.jobs.unshift(j);save();}
    location.hash='job/'+j.id;return;
  }
  const type=b.dataset.send||b.dataset.copy;if(!type)return;
  const job=memory.jobs.find(j=>j.id===path.split('/')[1]);
  const value=type==='ref'?document.querySelector('#share-url').value:type==='return'?returnUrl(location.href,job):brief(job);
  if(b.dataset.send&&navigator.share){
    try {await navigator.share(type==='brief'?{text:value}:{url:value});return;} catch(err){if(err.name==='AbortError')return;}
  }
  try {await navigator.clipboard.writeText(value);notice(type==='brief'?'คัดลอกคำขอแล้ว นำไปส่งให้ทีมได้เลย':'คัดลอกลิงก์แล้ว พร้อมส่งต่อ');}
  catch {let field=document.querySelector('#manual-copy');if(!field){field=document.createElement('textarea');field.id='manual-copy';field.readOnly=true;field.setAttribute('aria-label','ข้อความสำหรับคัดลอก');b.parentElement.after(field);}field.value=value;field.focus();field.select();notice('เลือกข้อความแล้ว กรุณาคัดลอกเพื่อส่งต่อ');}
});
document.querySelector('.skip').addEventListener('click',e=>{e.preventDefault();main.focus();});
window.addEventListener('hashchange',()=>{render();main.focus({preventScroll:true});});
window.addEventListener('storage',e=>{if(e.key===storage){load();if(!getRoute().path.startsWith('quote/'))render();}});
render();

