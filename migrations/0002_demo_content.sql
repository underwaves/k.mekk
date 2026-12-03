UPDATE site_state
SET shop_json = json_set(
      shop_json,
      '$.open', json('false'),
      '$.qr', CASE WHEN COALESCE(json_extract(shop_json, '$.qr'), '') = '' THEN '' ELSE json_extract(shop_json, '$.qr') END,
      '$.payNote', CASE WHEN COALESCE(json_extract(shop_json, '$.qr'), '') = '' THEN 'ข้อมูลเดโม่ · รอเจ้าของร้านใส่ช่องทางรับเงินจริง' ELSE json_extract(shop_json, '$.payNote') END,
      '$.terms', CASE WHEN COALESCE(json_extract(shop_json, '$.qr'), '') = '' THEN 'ข้อมูลเดโม่ · รอเจ้าของร้านระบุเงื่อนไขก่อนเปิดรับงาน' ELSE json_extract(shop_json, '$.terms') END,
      '$.privacy', CASE WHEN COALESCE(json_extract(shop_json, '$.qr'), '') = '' THEN 'ข้อมูลเดโม่ · รอเจ้าของร้านระบุนโยบายความเป็นส่วนตัว' ELSE json_extract(shop_json, '$.privacy') END
    ),
    types_json = '[{"id":"demo-icon","name":"ไอคอน","price":150,"note":"ราคาเดโม่ · ภาพหัวถึงไหล่ พื้นหลังสีเรียบ"},{"id":"demo-chibi","name":"ชิบิ","price":180,"note":"ราคาเดโม่ · ตัวจิ๋วน่ารัก 1 ตัว"},{"id":"demo-half","name":"ครึ่งตัว","price":250,"note":"ราคาเดโม่ · ตั้งแต่เอวขึ้นไป ลงสีและเงา"},{"id":"demo-full","name":"เต็มตัว","price":400,"note":"ราคาเดโม่ · ทั้งตัว ลงสีและเงา"}]',
    works_json = '[{"id":"demo-berry","title":"ตัวอย่าง: สตรอว์เบอร์รี","cat":"ไอคอน","img":"","demo":true,"kind":"berry"},{"id":"demo-cat","title":"ตัวอย่าง: แมวขาว","cat":"ชิบิ","img":"","demo":true,"kind":"cat"},{"id":"demo-flower","title":"ตัวอย่าง: ดอกไม้","cat":"ครึ่งตัว","img":"","demo":true,"kind":"flower"},{"id":"demo-cake","title":"ตัวอย่าง: คัพเค้ก","cat":"ชิบิ","img":"","demo":true,"kind":"cake"}]'
WHERE id = 1
  AND types_json = '[]'
  AND works_json = '[]'
  AND COALESCE(json_extract(shop_json, '$.qr'), '') = '';
