# AANTOR (อ่านต่อ) — Front end

เว็บไซต์หน้าร้านหนังสือดิจิทัลภาษาไทยสำหรับ 8 แบรนด์ของเจ้าของธุรกิจ ใช้ HTML, CSS และ JavaScript modules โดยไม่มี dependency สำหรับรันหน้าเว็บ

- [เปิดเว็บไซต์อ่านต่อ](https://aan-tor-library.enjoyableheath1.chatgpt.site/)
- [GitHub AANTOR](https://github.com/wannapap189/AANTOR)
- [llms.txt](https://aan-tor-library.enjoyableheath1.chatgpt.site/llms.txt)

## เปิดในเครื่อง

ต้องมี Node.js รุ่นที่รองรับ ES modules และ `node:test`

```sh
npm run dev
```

หรือใช้ `node server.mjs` หากเครื่องไม่มี npm

เปิด http://127.0.0.1:4173 ไม่ควรดับเบิลคลิก index.html โดยตรง เพราะใช้ JavaScript modules

```sh
npm run check
```

หรือรันด้วย Node.js โดยตรง:

```sh
node --check dist/app.js
node --check dist/data.js
node --test test/catalog.test.mjs
```

## ไฟล์หลัก

- `dist/index.html` — โครงหน้า header, navigation และ footer
- `dist/styles.css` — ระบบดีไซน์และ responsive layout
- `dist/data.js` — หมวด แบรนด์ และหนังสือตัวอย่าง
- `dist/catalog.js` — กรองหนังสือและตรวจข้อมูลห้องสมุดที่บันทึกไว้
- `dist/app.js` — routing และ interactions
- `server.mjs` — local static server
- `dist/llms.txt` — ข้อมูลสรุปและทางเข้าถึงเนื้อหาสำหรับ AI/LLM
- `dist/library.md` — ข้อมูลแบรนด์ หมวด และรายการตัวอย่างที่อ่านได้โดยไม่ใช้ JavaScript
- `scripts/generate-library-docs.mjs` — สร้าง `dist/library.md` จากข้อมูลหน้าเว็บ

เมื่อแก้ไขแบรนด์ หมวด หรือรายการใน `dist/data.js` ให้รัน `node scripts/generate-library-docs.mjs` และทบทวนข้อความสรุปใน `dist/llms.txt` ให้ตรงกันก่อนเผยแพร่ โดยโฮสต์ไฟล์ทั้งหมดใน `dist` เพื่อให้เข้าถึง `/llms.txt` และ `/library.md` ได้โดยตรง

โครง `llms.txt` อ้างอิง [ข้อเสนอ llms.txt](https://llmstxt.org/) ไฟล์นี้เป็นข้อมูลประกอบสำหรับ AI ไม่ใช่ระบบควบคุมสิทธิ์เข้าถึงเนื้อหา

## สิ่งที่ทำงานแล้ว

หน้าแรก, 6 หมวดเนื้อหา (รวมเตรียมสอบ ก.พ.), 8 หน้าแบรนด์, ค้นหาและกรองหลายเงื่อนไข, เรียงรายการ, รายละเอียดหนังสือ, หน้าตัวอย่างอ่านพร้อมปรับตัวอักษร/โหมดกลางคืน, รายการที่สนใจ, ห้องสมุดในเบราว์เซอร์ และหน้าคอร์ส MANTRALO 12 บทเรียน

หมวดเตรียมสอบ ก.พ. พร้อมแสดงในหน้าแรกและตัวกรองแล้ว โดยยังไม่มีหนังสือในหมวดนี้จนกว่าจะเพิ่มรายการจริง และยังไม่ได้ผูกกับแบรนด์ใด

ใช้ hash routing เพื่อเปิดบน static hosting ได้ และบันทึกเฉพาะ IDs ของรายการใน localStorage ชื่อ `aantor-library-v1`

## ข้อมูลและข้อจำกัด

ข้อความแนะนำแบรนด์อ้างอิงข้อมูลที่เจ้าของธุรกิจให้มา ชื่อหนังสือและปกเป็นตัวอย่าง ทุกสินค้ามี `sample: true` และ `price: null` ไม่ได้สมมติราคาหรือสร้างบทเรียนจริง

ยังไม่มีระบบบัญชี, การชำระเงิน, ดาวน์โหลดหนังสือจริง, DRM, วิดีโอคอร์ส หรือการซิงก์ข้ามอุปกรณ์ หน้าตัวอย่างอ่านใช้ข้อความแนะนำแบรนด์ ไม่ใช่เนื้อหาหนังสือฉบับเต็ม

ก่อนเปิดขายจริง ให้แทนที่ข้อมูลตัวอย่างและเชื่อม backend สำหรับสินค้า ผู้ใช้ คำสั่งซื้อ การชำระเงิน สิทธิ์เข้าถึง และไฟล์ต้นฉบับ ไม่ควรใช้ localStorage เป็นหลักฐานการซื้อหรือสิทธิ์อ่าน

## แบรนด์

MUJEEN (รวม mujeen.com และ mujeen.co.th), Etohcols, SmartGift Thailand, MUKU, MAVO, MANTRALO, MUPLACE และหอสมุดรวมเรื่องหลอน

## Hosting

Deploy โฟลเดอร์ `dist` เป็น static assets ไม่มี build step โดย Sites identity อยู่ใน `.openai/hosting.json`
