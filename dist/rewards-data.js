// Example catalog for the local member preview. No real offers or payment terms.
export const RATE = 25
export const kinds = { gift:'ของรางวัล', deal:'ส่วนลด', digital:'ดิจิทัล', class:'คอร์สเรียน' }

export const stores = [
  { id:'smartgift', name:'SmartGift Thailand', mark:'SmartGift', image:'journal', color:'#ba3850',
    topic:'ของขวัญองค์กร', about:'เลือกชุดต้อนรับทีม สมุดโลโก้ หรือของขวัญสำหรับลูกค้า ระบุรุ่น จำนวน และงบที่ต้องการเพื่อเตรียมคำขอราคา',
    links:[['เลือกรุ่นและขอราคา','./smartgift.html'],['งาน SmartGift เดิม','./smartgift.html#jobs']] },
  { id:'muku', name:'MUKU', mark:'MUKU', image:'soap', color:'#087259',
    topic:'ผลิตภัณฑ์ทำความสะอาด', about:'เลือกผลิตภัณฑ์ดูแลมือและพื้นผิวสำหรับบ้าน ร้านอาหาร และธุรกิจบริการ พร้อมคู่มือการจัดระบบความสะอาด' },
  { id:'mujeen', name:'MUJEEN', mark:'MUJEEN', image:'shop-menshen-front', color:'#8e3336',
    topic:'เทพเจ้าและศิลปะแห่งศรัทธา', about:'ชมสี่หูห้าตา กุมารฟาไฉ เทพเซียนพนัน และเหม่งซึ้ง คู่เทพประตู ผ่านผลงานและเรื่องเล่าจาก MUJEEN',
    links:[['เรื่องเล่า · mujeen.com','https://mujeen.com/'],['ชมองค์เทพ · mujeen.co.th','https://mujeen.co.th/']] },
  { id:'mantralo', name:'MANTRALO', mark:'MANTRALO', image:'meditate', color:'#784694',
    topic:'สมาธิและจักระ', about:'เริ่มต้นฝึกสมาธิในจังหวะของตัวเอง เลือกอ่านคู่มือหรือสำรวจคอร์สจักระ 12 บทเรียน',
    links:[['รู้จักคอร์ส 12 บทเรียน','#/course']] },
  { id:'muplace', name:'MUPLACE', mark:'MUPLACE', image:'hall', color:'#a35c12',
    topic:'ฝากไหว้ที่วิหารเซียนมันตระสยาม', about:'ฝากไหว้ออนไลน์ที่วิหารเซียนมันตระสยาม จังหวัดปทุมธานี ทีม MUJEEN ช่วยประสานวัน เวลา และเครื่องสักการะกับทางวิหาร' },
  { id:'usb', name:'USB Thailand', mark:'USB Thailand', image:'usb', color:'#225a9c',
    topic:'แฟลชไดรฟ์และอุปกรณ์จัดเก็บข้อมูล', about:'เทียบความจุแฟลชไดรฟ์สำหรับแจกเอกสาร งานสัมมนา และสื่อประชาสัมพันธ์ของธุรกิจ',
    links:[['ดูแฟลชไดรฟ์สั่งทำ','./smartgift.html#quote/usb']] },
  { id:'mavo', name:'MAVO', mark:'MAVO', image:'toner', color:'#215074',
    topic:'โทนเนอร์และงานพิมพ์', about:'เรียนรู้การตรวจรุ่นเครื่องพิมพ์และเลือกโทนเนอร์ให้ตรงรุ่น พร้อมแนวทางเริ่มขายให้ลูกค้าองค์กร' },
  { id:'etohcols', name:'Etohcols', mark:'Etohcols', image:'lab', color:'#087688',
    topic:'วัตถุดิบและงานจัดซื้อ', about:'คู่มือสำหรับจัดซื้อเอทานอล อ่านเอกสารคุณภาพ เปรียบเทียบต้นทุนและวางแผนจัดส่งสำหรับกิจการ' }
]
// Keep historical receipt rows readable without listing a separate e-book store.
const shelf = {id:'books',name:'MEE REWARDS · E-book',mark:'E-book',image:'ereader'}
export const byStore = id => ['books','aantor'].includes(id) ? shelf : stores.find(item => item.id === id)

const item = (id,store,title,image,points,kind,details,how,flag='') =>
  ({id,store,title,image,points,kind,details,how,flag})
export const rewards = [
  item('tumbler','smartgift','ชุดแก้วเก็บอุณหภูมิคู่','tumblers',850,'gift','รับแก้วเก็บอุณหภูมิสีลาเวนเดอร์และครีม 2 ใบ พร้อมกล่องของขวัญ','แสดงคูปองที่จุดรับของ SmartGift Thailand','แนะนำ'),
  item('care','muku','ส่วนลดผลิตภัณฑ์ MUKU 100 บาท','soap',100,'deal','ใช้ลดราคา 100 บาท เมื่อซื้อผลิตภัณฑ์ดูแลมือครบ 500 บาทในคำสั่งซื้อเดียว','เลือกผลิตภัณฑ์ที่ร่วมรายการ แล้วใช้รหัสที่ร้าน MUKU'),
  item('quiet','mantralo','เวิร์กช็อปสมาธิด้วยเสียง','bowl',350,'class','เปิดประสบการณ์ฝึกสมาธิด้วยเสียงสำหรับผู้เริ่มต้น รับสิทธิ์เข้าร่วมเวิร์กช็อปออนไลน์ 1 ที่นั่ง','ใช้รหัสเพื่อสำรองที่นั่งกับ MANTRALO','มาใหม่'),
  item('drive','usb','แฟลชไดรฟ์โลหะ 64 GB','usb',490,'gift','เลือกแฟลชไดรฟ์ตัวเรือนโลหะสีเงินหรือเทา ขนาด 64 GB จำนวน 1 ชิ้น','แสดงคูปองที่จุดรับของ USB Thailand'),
  item('ebook','books','เลือก E-book 1 เล่ม','ereader',120,'digital','เปิดอ่านฉบับพิเศษ 1 เล่มจากหนังสือที่ร่วมรายการใน MEE REWARDS','เลือกหนังสือจากคูปอง แล้วยืนยันเพื่อเก็บเล่มนั้นในชั้นของฉัน'),
  item('bead','mujeen','สิทธิ์ส่วนลดองค์สี่หูห้าตา','shop-sihuhata-front',1450,'deal','คูปองส่วนลดตัวอย่างสำหรับผลงานสี่หูห้าตาของ MUJEEN จำนวน 1 องค์','เปิดคูปองเพื่อดูรายละเอียดสิทธิ์ทดลองของ MUJEEN'),
  item('journal','smartgift','ชุดสมุดโน้ตพร้อมปากกา','journal',450,'gift','รับสมุดปกแข็งโทนสีอุ่นพร้อมปากกาและกล่องของขวัญ 1 ชุด','แสดงคูปองที่จุดรับของ SmartGift Thailand'),
  item('journey','muplace','คู่มือฝากไหว้ที่วิหารเซียนมันตระสยาม','hall',75,'digital','อ่านคู่มือเตรียมคำถามเรื่องรอบฝากไหว้ เครื่องสักการะ และการแจ้งผลหลังพิธี สิทธิ์นี้ใช้สำหรับหนังสือเท่านั้น','เปิดคูปองเพื่อเพิ่มคู่มือลงในชั้นหนังสือ'),
  item('toner','mavo','ส่วนลดโทนเนอร์ 150 บาท','toner',150,'deal','ใช้ลดราคา 150 บาท เมื่อซื้อโทนเนอร์ที่ร่วมรายการครบ 1,000 บาท','ใช้รหัสส่วนลดกับร้าน MAVO ก่อนยืนยันคำสั่งซื้อ'),
  item('buying','etohcols','คู่มือวางแผนจัดซื้อวัตถุดิบ','lab',90,'digital','อีบุ๊กคู่มืออ่านเอกสารคุณภาพและประเมินต้นทุนสำหรับฝ่ายจัดซื้อ 1 เล่ม','เปิดคูปองเพื่ออ่านคู่มือใน MEE REWARDS'),
  item('mind','mantralo','ส่วนลดคอร์สจักระ 12 บทเรียน','meditate',200,'deal','ลด 200 บาท เมื่อลงทะเบียนคอร์สจักระฉบับเต็ม 1 ครั้ง','แจ้งรหัสเมื่อลงทะเบียนกับ MANTRALO'),
  item('story','mujeen','E-book องค์เทพในงานศิลป์ MUJEEN','shop-menshen-front',60,'digital','อ่านเรื่องสี่หูห้าตา กุมารฟาไฉ และคู่เทพประตู ผ่านภาพจาก MUJEEN','เปิดคูปองเพื่อเพิ่มหนังสือลงในชั้นของฉัน'),
  item('welcome','smartgift','ส่วนลดของขวัญองค์กร 500 บาท','journal',400,'deal','ลด 500 บาท สำหรับงานสั่งผลิตตั้งแต่ 5,000 บาทต่อครั้ง','แจ้งรหัสตอนขอใบเสนอราคากับ SmartGift Thailand'),
  item('retreat','mantralo','คอร์สสมาธิสำหรับผู้เริ่มต้น','meditate',650,'class','คลาสกลุ่มออนไลน์ ฝึกสังเกตลมหายใจและความรู้สึกในชีวิตประจำวัน 1 ครั้ง','ใช้รหัสสำรองที่นั่งกับ MANTRALO'),
  item('refill','muku','ชุดดูแลมือสำหรับบ้าน','soap',290,'gift','รับผลิตภัณฑ์ดูแลมือแบบขวดปั๊ม 2 ขวด สำหรับใช้งานที่บ้าน','แสดงคูปองที่จุดรับของ MUKU'),
  item('package','usb','ส่วนลดแฟลชไดรฟ์ 10%','usb',125,'deal','ลด 10% สูงสุด 250 บาท สำหรับแฟลชไดรฟ์รุ่นที่ร่วมรายการ','ใช้รหัสที่ร้าน USB Thailand ก่อนชำระเงิน')
]
export const byReward = id => rewards.find(item => item.id === id)
export const quick = [
  ['gift','แลกรางวัล','#/rewards'],['deals','ดีลพิเศษ','#/deals'],['stores','ร้านค้าในเครือ','#/stores'],
  ['target','ภารกิจรับแต้ม','#/missions'],['wallet','กระเป๋าของฉัน','#/wallet'],['books','E-book','#/books'],
  ['partner','แนะนำรับคอม','#/partner'],['member','บัตรสมาชิก','#/member']
]
export const missions = [
  {id:'daily',title:'เช็กอินวันนี้',desc:'กลับมาเช็กอินได้วันละครั้งตามเวลาไทย',amount:10,icon:'CalendarCheck'},
  {id:'explore',title:'เดินชม 3 ร้านในเครือ',desc:'เปิดหน้าร้านที่ต่างกัน 3 ร้าน',amount:25,icon:'Store',to:'#/stores',button:'ดูร้านค้า'},
  {id:'like',title:'เก็บรางวัลที่ชอบ',desc:'กดรูปหัวใจที่ของรางวัลอย่างน้อย 1 รายการ',amount:15,icon:'Heart',to:'#/rewards',button:'เลือกรางวัล'},
  {id:'cross',title:'สะสมแต้มข้ามร้าน',desc:'ลองรับแต้มจากใบเสร็จของ 2 ร้านที่ต่างกัน',amount:50,icon:'ReceiptText',to:'#/earn',button:'ลองรับแต้ม'}
]
export const gallery = {
  festival:'กล่องของขวัญสีม่วง', giftset:'ชุดของขวัญองค์กร', reading:'หนังสือและอีบุ๊ก',
  soap:'MUKU', journal:'สมุดและปากกา', bowl:'สมาธิด้วยเสียง', hall:'วิหารเซียนมันตระสยาม',
  tumblers:'ชุดแก้ว', lab:'วัตถุดิบ', usb:'แฟลชไดรฟ์', toner:'งานพิมพ์', meditate:'ฝึกสมาธิ', ereader:'อีบุ๊ก'
}
export const destinations = [
  ['#/rewards','แลกรางวัล'],['#/deals','ดีลพิเศษ'],['#/missions','ภารกิจ'],['#/stores','ร้านค้าในเครือ'],['#/partner','แนะนำรับค่าคอมมิชชัน'],['#/earn','สะสมแต้ม'],
  ['./smartgift.html','SmartGift ขอราคา'],['#/books','E-book'],['#/books?access=free','อีบุ๊กอ่านฟรี'],['#/prayer','ฝากไหว้กับ MUPLACE'],
  ...stores.map(s=>['#/store/'+s.id,s.name]),...rewards.map(r=>['#/reward/'+r.id,r.title])
]
export const campaigns = [
  {id:'festival', slot:'hero', order:1, image:'festival', title:'สะสมแต้มทุกร้าน',accent:'แลกรางวัลที่ใช่',detail:'รวมแต้มจากทุกแบรนด์ในเครือไว้ในที่เดียว',action:'แลกรางวัลเลย',href:'#/rewards'},
  {id:'giftset',slot:'hero',order:2,image:'giftset',title:'ของขวัญองค์กร',accent:'เลือกได้ในแบบคุณ',detail:'เลือกรุ่นและเตรียมคำขอราคากับ SmartGift',action:'เลือกรุ่นของขวัญ',href:'./smartgift.html'},
  {id:'reading',slot:'hero',order:3,image:'reading',title:'เปิดเล่มที่ชอบ',accent:'อ่านฟรีได้ที่นี่',detail:'เลือก E-book แล้วเปิดอ่านใน MEE REWARDS',action:'เลือกเล่มอ่านฟรี',href:'#/books?access=free'},
  {id:'smart',slot:'strip',order:1,image:'giftset',title:'แนะนำร้านในเครือ',accent:'รับค่าคอมมิชชัน',detail:'',action:'ดู MEE Affiliate',href:'#/partner'},
  {id:'hall',slot:'strip',order:2,image:'hall',title:'ฝากไหว้กับ MUPLACE',accent:'วิหารเซียนมันตระสยาม',detail:'',action:'ดูวิธีฝากไหว้',href:'#/store/muplace'}
].map(x=>({...x,active:true,start:'',end:''}))
