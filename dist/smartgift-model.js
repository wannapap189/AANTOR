export const products = [
  { id:'note', name:'สมุดโน้ตพิมพ์โลโก้', description:'สมุดปกแข็งสำหรับงานประชุมและของขอบคุณคู่ค้า', option:'สีปกและตำแหน่งโลโก้' },
  { id:'kit', name:'ชุดต้อนรับพนักงาน', description:'กล่องของขวัญรวมสมุด แก้ว และปากกาสำหรับวันแรกของทีม', option:'รายการของในชุดและแบบกล่อง' },
  { id:'usb', name:'แฟลชไดรฟ์มาสคอต', description:'แฟลชไดรฟ์ขึ้นรูปตามมาสคอตหรือคาแรกเตอร์ของแบรนด์', option:'รูปทรงมาสคอตและความจุ' }
];
export const stages=['บันทึกคำขอ','ทีมรับบรีฟ','ออกใบเสนอราคา','ลูกค้าชำระครบ','อนุมัติค่าคอมมิชชัน','จ่ายค่าคอมมิชชันแล้ว','ผู้แนะนำได้รับเงิน'];
export const findProduct=id=>products.find(p=>p.id===id);
export const validRef=value=>/^SGR-[A-F0-9]{16}$/.test(value||'');
export const validJob=value=>/^SGQ-[A-F0-9]{16}$/.test(value||'');
export function makeId(prefix){
  return prefix+'-'+crypto.randomUUID().replaceAll('-','').slice(0,16).toUpperCase();
}
export function referralUrl(base,id,model){
  if(!validRef(id))throw Error('invalid referral');
  const u=new URL('smartgift.html',base);
  u.hash=(findProduct(model)?'quote/'+model:'catalog')+'?'+new URLSearchParams({ref:id});
  return u.href;
}
export function returnUrl(base,job){
  if(job.via==='mee'&&validRef(job.ref)&&validJob(job.id)&&findProduct(job.model)){
    const url=new URL('./',base)
    url.hash='/collect?'+new URLSearchParams({ref:job.ref,id:job.id,model:job.model,qty:String(job.qty)})
    return url.href
  }
  const u=new URL('smartgift.html',base);
  u.hash='receive?'+new URLSearchParams({ref:job.ref,id:job.id,model:job.model,qty:String(job.qty)});
  return u.href;
}
export function receiptFrom(params,owner){
  const {id,ref,model,qty}=params;
  if(!validRef(owner)||owner!==ref||!validJob(id)||!findProduct(model)||!/^\d{1,7}$/.test(qty||'')||Number(qty)<1)return null;
  return {id,ref,model,qty:Number(qty),imported:true};
}

