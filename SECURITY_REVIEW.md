# Security review — Cloudflare implementation

อัปเดต 1 ธันวาคม 2026

## สถานะ

**ยังไม่อนุมัติให้รับข้อมูลลูกค้าจริงหรือเงินจริง** จนกว่าจะ provision ทรัพยากร Cloudflare, ตั้ง secrets, deploy และตรวจบน Worker ที่เผยแพร่แล้ว เอกสารนี้เป็นการทบทวน source code; ยังไม่มีบัญชี Cloudflare ที่ตรวจสอบได้ในรอบนี้

## การป้องกันใน source

- ร้านปิดเป็นค่าเริ่มต้น และ API ปฏิเสธสร้างออเดอร์เมื่อยังไม่เปิดหรือไม่มี QR
- ราคาและแบบงานดึงจาก D1; ฝั่ง server ตรวจ field, consent, ไฟล์และขนาด
- ออเดอร์มีรหัสสุ่มความยาวสูง; ค้นหาและรีวิวจำกัดอัตราผ่าน D1
- ข้อมูลติดต่อ/เรฟ/สลิปไม่ถูกส่งใน public state; ไฟล์ private ต้องมี session ร้าน และลูกค้าเปิดได้เฉพาะไฟล์ส่งงาน
- ลูกค้าชำระเต็มผ่าน QR และร้านยืนยันสลิปด้วยตนเองก่อนเลื่อนสถานะ/ส่งไฟล์
- API เปลี่ยนข้อมูลตรวจ same-origin; session cookie ใช้ HttpOnly, Secure และ SameSite=Strict
- Content Security Policy และ response security headers ตั้งใน Worker และ `_headers`
- Worker secrets ไม่อยู่ใน frontend หรือ repository

## งานที่ยังต้องทำ

1. สร้าง D1 และ R2 ในบัญชีปลายทาง แทน D1 ID placeholder ใน `wrangler.jsonc` และ apply migration
2. ตั้ง `ADMIN_PASSWORD` ที่ยาวและไม่ซ้ำ และ `SESSION_SECRET` ด้วย Wrangler secrets
3. Build/deploy แล้วตรวจ health/API, login, access control, upload limits, rate limit, CORS/CSRF และ static headers บน Worker จริง
4. ทดสอบออเดอร์จำลอง end-to-end รวมกรณีสลิปผิด ยืนยันเงิน เลื่อนคิว และส่งไฟล์
5. กรอก QR/ราคา/กฎ/ประกาศการใช้ข้อมูลที่ร้านอนุมัติ และกำหนดระยะเวลาเก็บ/ลบ/backup ของ D1 กับ R2
6. ตรวจแพ็กเกจ dependencies และตั้ง custom domain หากเป็นส่วนหนึ่งของงาน

แอปอาจ build ในเครื่องได้ แต่การ build ไม่ใช่หลักฐานว่า Cloudflare account, binding, migration หรือ deployment พร้อมใช้งาน
