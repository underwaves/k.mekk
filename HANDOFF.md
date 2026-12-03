# SAIKO commission — เอกสารส่งต่องาน

อัปเดต 1 ธันวาคม 2026

## สถานะ

ต้นทางมีระบบ Cloudflare Worker + D1 + R2 และปิดรับออเดอร์ไว้เป็นค่าเริ่มต้น แต่ **ยังเผยแพร่เป็นระบบรับเงินจริงไม่ได้**: ต้องสร้างทรัพยากรในบัญชี Cloudflare, ใส่ D1 database ID, ตั้ง secrets, build, migrate, deploy และกรอกข้อมูลร้านจริงก่อน

- URL ที่เผยแพร่ก่อนหน้านี้ `https://saiko-commission.wo-nad.workers.dev` เป็นพรีวิวรุ่นเก่า ห้ามรับข้อมูลลูกค้าหรือเงินจาก URL นี้
- โค้ดปัจจุบันมี API หลังบ้านและ flow ชำระเต็มผ่าน QR; ร้านตรวจสลิปเองก่อนเลื่อนคิว
- คู่มือเตรียม Cloudflare อยู่ใน `SETUP_CLOUDFLARE_TH.md`
- Supabase scaffold เดิมไม่ถูกใช้โดยโปรเจกต์

## โครงสร้างระบบ

- Frontend: HTML/CSS/JS สร้างด้วย Vite และ Cloudflare Vite plugin
- API และ static assets: Cloudflare Worker
- ข้อมูลร้าน ออเดอร์ รีวิว และ rate limit: Cloudflare D1
- QR/ผลงานเป็น public media; เรฟ สลิป และไฟล์ส่งงานเป็น private R2 ผ่าน Worker
- Login หลังบ้านใช้ Worker secrets และ session cookie แบบ HttpOnly/Secure/SameSite=Strict
- ลูกค้าส่งยอดเต็มผ่าน QR; ระบบไม่ตรวจเงินอัตโนมัติ ร้านยืนยันสลิปเอง

## คำสั่ง

- `npm install` ติดตั้ง dependencies ตาม lockfile
- `npm run dev` เปิด Vite/Worker ในเครื่อง (ใช้ D1/R2 จำลองในเครื่อง)
- `npm run build` สร้าง Worker และ assets สำหรับ Cloudflare
- `npm run db:migrate` ใช้ migrations กับ D1 จริง
- `npm run deploy` migrate, build และเผยแพร่ Worker

ก่อน migrate/deploy ให้ทำตามคู่มือ Cloudflare ให้ครบ โดยเฉพาะแทน `database_id` ตัวอย่างด้วย ID จริง และตั้ง `ADMIN_PASSWORD`, `SESSION_SECRET` เป็น Worker secrets

## ขั้นตอนก่อนรับลูกค้า

1. สร้าง D1/R2 และเผยแพร่ Worker ด้วยคู่มือ
2. Login หลังบ้าน ตั้งชื่อ/ช่องทางติดต่อ/ผลงานและราคาที่อนุมัติ
3. อัปโหลด QR รับเงินจริง กรอกรายละเอียดบัญชีและกฎร้าน
4. กรอกประกาศข้อมูลลูกค้าซึ่งระบุข้อมูลที่เก็บ จุดประสงค์ ผู้เข้าถึง ระยะเวลาเก็บ และช่องทางติดต่อ
5. เปิดรับคิวจากหลังบ้าน ระบบจะไม่ยอมบันทึกสถานะเปิดหากข้อมูลเหล่านี้หรือราคาไม่ครบ
6. ตรวจ flow บน URL จริง: สั่งทดสอบ, ตรวจสลิป, เปลี่ยนสถานะ, ส่งไฟล์ และดูหน้าลูกค้า ก่อนประกาศใช้งาน

ภาพและข้อมูลตัวอย่างใน localStorage เป็นเพียง demo ห้ามใช้เป็นข้อมูลออเดอร์จริง
