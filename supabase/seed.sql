-- Optional seed data for initial menu items (matches the demo)
-- Run only if you want starter commission types; you can edit/delete them later in #admin.

insert into public.commission_types (name, price, note, sort_order)
select v.name, v.price, v.note, v.sort_order
from (
  values
    ('ไอคอน', 150, 'หัวถึงไหล่ พื้นหลังสีเรียบ', 1),
    ('ชิบิ', 180, 'ตัวจิ๋วน่ารัก 1 ตัว', 2),
    ('ครึ่งตัว', 250, 'ตั้งแต่เอวขึ้นไป ลงสีและเงา', 3),
    ('เต็มตัว', 400, 'ทั้งตัว ลงสีและเงา', 4)
) as v(name, price, note, sort_order)
where not exists (select 1 from public.commission_types);
