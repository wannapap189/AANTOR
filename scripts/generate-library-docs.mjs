import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { categories, brands, books } from '../dist/data.js';

const canonicalUrl = 'https://aan-tor-library.enjoyableheath1.chatgpt.site';
const brandById = new Map(brands.map(brand => [brand.id, brand]));
const categoryById = new Map(categories.map(category => [category.id, category]));
const formatNames = { ebook: 'หนังสือดิจิทัล', catalog: 'แคตตาล็อก', course: 'คอร์สเรียน' };
const genreNames = { comic: 'การ์ตูนผี', short: 'เรื่องสั้น', collection: 'รวมเรื่องหลอน' };

for (const book of books) {
  if (!brandById.has(book.brand) || !categoryById.has(book.category)) {
    throw new Error(`Unknown brand or category in inventory item: ${book.id}`);
  }
  if (book.sample !== true || book.price !== null) {
    throw new Error(`Update the documentation's sample-only scope before publishing real inventory: ${book.id}`);
  }
}

const text = value => String(value ?? '').replace(/\r\n?/g, '\n').trim();
const tableCell = value => text(value).replace(/\|/g, '\\|').replace(/\n/g, ' ');
const route = path => `${canonicalUrl}/#/${path}`;

const lines = [
  '# AANTOR (อ่านต่อ) — ข้อมูลหน้าร้านหนังสือดิจิทัล',
  '',
  '> เริ่มจากเรื่องที่สนใจ ไปต่อกับสิ่งที่อยากรู้',
  '',
  `เว็บไซต์หลัก: [AANTOR (อ่านต่อ)](${canonicalUrl}/)`,
  '',
  `AANTOR (อ่านต่อ) เป็น Front end หน้าร้านหนังสือดิจิทัลภาษาไทยของกลุ่มธุรกิจเดียวกัน ประกอบด้วย ${brands.length} แบรนด์และ ${categories.length} หมวดเนื้อหา ไม่เปิดรับผู้ขายภายนอก ข้อความแนะนำแบรนด์มาจากคอนเซปต์ที่เจ้าของธุรกิจให้ไว้`,
  '',
  'เอกสารนี้สร้างอัตโนมัติจาก `dist/data.js` ด้วย `node scripts/generate-library-docs.mjs` ลำดับข้อมูลเป็นไปตามไฟล์ต้นทาง ไม่ใช่ลำดับความนิยม และไม่มีข้อมูลราคา ยอดขาย หรือคะแนนรีวิวที่ยืนยันแล้ว',
  '',
  '## สถานะของเว็บไซต์และขอบเขตข้อมูล',
  '',
  '- เป็น Front end ตัวอย่างสำหรับการเลือกหมวด ค้นหาและกรอง ดูรายละเอียด เปิดหน้าตัวอย่างอ่าน บันทึกรายการที่สนใจ และดูคอร์ส MANTRALO',
  '- ยังไม่มีระบบบัญชีผู้ใช้หรือ authentication ไม่มีการชำระเงินจริง และไม่มีไฟล์หนังสือให้ดาวน์โหลดจริง',
  '- ยังไม่มี DRM วิดีโอคอร์ส หรือการซิงก์ห้องสมุดข้ามอุปกรณ์ รายการที่เปิดอ่านและบันทึกไว้เก็บเป็น IDs ใน localStorage ของเบราว์เซอร์',
  '- หน้าตัวอย่างอ่านใช้ข้อความแนะนำแบรนด์เพื่อแสดงการจัดหน้า ไม่ใช่ต้นฉบับหนังสือฉบับเต็ม',
  '- ชื่อหนังสือและปกเป็นรายการตัวอย่าง (`sample: true`) ยังไม่ใช่หนังสือที่ยืนยันเผยแพร่หรือเปิดขายจริง ทุกสินค้ามี `price: null` ซึ่งหมายถึงยังไม่มีราคาจำหน่ายที่ระบุ ไม่ได้หมายถึงราคาเป็นศูนย์',
  '- คำว่า “อ่านฟรี” “ฉบับเจาะลึก” และ “คอร์สเรียน” ในรายการด้านล่างอธิบายการเข้าถึงที่วางไว้ในดีไซน์ ไม่ใช่การยืนยันว่ามีหนังสือหรือหลักสูตรพร้อมให้บริการจริง',
  '- คอร์ส MANTRALO วางโครงไว้ 12 บทเรียน แต่หัวข้อ ระยะเวลา รูปแบบบทเรียน และราคายังรอข้อมูลหลักสูตรจริง',
  '- MUJEEN รวม mujeen.com และ mujeen.co.th เป็นแบรนด์เดียวกัน ใช้ชื่อ Etohcols และ MANTRALO ตามข้อมูลล่าสุด ไม่มี USBTHAILAND ในรายการแบรนด์นี้',
  '',
  `## หมวดเนื้อหา ${categories.length} หมวด`,
  '',
];

for (const category of categories) {
  lines.push(
    `### ${text(category.name)}`,
    '',
    text(category.description),
    '',
    `ดูหมวด: [${text(category.name)}](${route(`catalog?category=${encodeURIComponent(category.id)}`)})`,
    '',
  );
  if (!books.some(book => book.category === category.id)) {
    lines.push('หมวดนี้ยังไม่มีรายการหนังสือในข้อมูลต้นทาง และยังไม่ได้ผูกกับแบรนด์ใด', '');
  }
}

lines.push(`## แบรนด์ ${brands.length} แบรนด์`, '');

for (const brand of brands) {
  lines.push(
    `### ${text(brand.name)} — ${text(brand.headline)}`,
    '',
    text(brand.intro),
    '',
    text(brand.closing),
    '',
    `หน้าร้าน: [${text(brand.name)}](${route(`brand/${encodeURIComponent(brand.id)}`)})`,
    '',
  );
}

lines.push(
  `## รายการตัวอย่าง ${books.length} รายการ — ไม่ใช่รายการเปิดขายจริง`,
  '',
  'รายการทั้งหมดในตารางนี้มีสถานะ `sample: true` และ `price: null` ไม่มีราคาจำหน่ายที่ยืนยัน ชื่อหนังสือใช้แสดงแนวทางเนื้อหาและการจัดวาง Front end เท่านั้น',
  '',
  '| ชื่อรายการตัวอย่าง | แบรนด์ | หมวด | รูปแบบ | การเข้าถึงที่วางไว้ในดีไซน์ |',
  '| --- | --- | --- | --- | --- |',
);

for (const book of books) {
  const format = book.genre
    ? `${formatNames[book.format] || book.format} / ${genreNames[book.genre] || book.genre}`
    : formatNames[book.format] || book.format;
  const access = book.access === 'free'
    ? (book.format === 'catalog' ? 'แคตตาล็อกฟรี' : 'อ่านฟรี')
    : book.format === 'course'
      ? `คอร์ส ${book.lessons ?? ''} บทเรียน; ยังไม่เปิดขายจริง`
      : 'อ่านตัวอย่าง / ซื้อฉบับเต็ม; ยังไม่เปิดขายจริง';
  lines.push(`| ${[
    book.title,
    brandById.get(book.brand).name,
    categoryById.get(book.category).name,
    format,
    access,
  ].map(tableCell).join(' | ')} |`);
}

lines.push(
  '',
  '## ทางเข้าหลัก',
  '',
  `- [หน้าแรก](${canonicalUrl}/)`,
  `- [หมวดหนังสือและตัวกรอง](${route('catalog')})`,
  `- [รายการที่วางรูปแบบอ่านฟรี](${route('catalog?access=free')})`,
  `- [แคตตาล็อก](${route('catalog?format=catalog')})`,
  `- [แบรนด์ของเรา](${route('brands')})`,
  `- [คอร์ส MANTRALO](${route('course')})`,
  `- [ห้องสมุดของฉัน](${route('library')})`,
  `- [วิธีใช้งาน](${route('help')})`,
  '',
);

const outputPath = fileURLToPath(new URL('../dist/library.md', import.meta.url));
await writeFile(outputPath, `${lines.join('\n').trimEnd()}\n`, 'utf8');
console.log(`Generated dist/library.md: ${brands.length} brands, ${categories.length} categories, ${books.length} sample items.`);
