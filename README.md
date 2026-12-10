# เรียนชิว ติวเพลิน — เว็บไซต์และระบบบริหารจัดการติวออนไลน์ ติวสด และสรุปเนื้อหา

เว็บไซต์หน้าหลักและระบบบริหารจัดการครบ 4 พอร์ทัล (**นักเรียน • ผู้บริหาร • แอดมิน • ติวเตอร์ On-site**) สำหรับเรียนชิว ติวเพลิน **เรียนชิว ติวเพลิน** ใกล้โรงเรียนสิรินธรราชวิทยาลัย จ.นครปฐม

## ฟีเจอร์หลัก

- **หน้าเว็บหลัก (Public Site)**
  - แถบเมนู 4 สายหลัก: `สายนักเรียน (ป.6–ม.6)`, `สายสอบราชการ`, `สายสอบวิศวะ (คอร์สพิเศษ)`, `ติดต่อเรา`
  - มาสคอตแอนิเมชัน, ข่าวสาร/ซิงค์ LINE OA, อวดลูกศิษย์ (หมุนทีละ 3 รูป), คลิปแนะนำหนังสือ, ร้านหนังสือสรุปพิมพ์สี (พรีวิวแนวตั้ง PDF + สถานะสินค้าหมด), แนะแนวอาชีพ, โชว์เพจ Facebook & YouTube
  - ระบบสมัครเรียนแยก 2 โหมด (**สมัครสมาชิกใหม่** / **มีบัญชีเดิมอยู่แล้ว**) + ระบบรีเซ็ตรหัสผ่านด้วย **OTP ผ่านอีเมลหรือเบอร์โทรเท่านั้น**
- **พอร์ทัลนักเรียน (`tonkla_rc601` / `123456`)**
  - โทนสีสบายตา (Low-Glare), ปุ่มซ่อนแถบซ้าย, ขยายพื้นที่เรียน & เต็มหน้าจอ
  - ห้องเรียนวิดีโอแบ่ง Part 1–N พร้อมคำอธิบายเหนือหัวข้อคอร์ส, สถานะเรียนผ่านแต่ละพาร์ท (`✓ ผ่านแล้ว`), จดจำนาทีที่ดูค้างไว้อัตโนมัติ (`localStorage`) + การ์ดเรียนต่อจากที่ค้างไว้
  - คลังข้อสอบจากหนังสือ 20 ข้อ/ชุด (จำรหัสที่ปลดล็อกแล้ว 3 เดือน), กราฟสถิติส่วนตัว และทบทวนเฉลยย้อนหลัง
- **พอร์ทัลผู้บริหาร (`boss_exec` / `123456`)**
  - สรุปรายรับ-รายจ่ายแยก 3 หมวดพร้อมกราฟ, สมุดบัญชีการเงินพร้อมประวัติการแก้ไขย้อนหลัง
  - คำนวณเปรียบเทียบ **ภาษีบุคคลธรรมดา (ภ.ง.ด.90)** vs **ภาษีนิติบุคคล SME/ทั่วไป (ภ.ง.ด.50)** แบบโปร่งใสพร้อมตรวจสอบบัญชี
  - คลังชีทเรียนออกแบบเอง (ปรับสต็อกกำหนดจำนวนเองได้), ค่าตอบแทนติวเตอร์ On-site และผลประเมินลับจากผู้ปกครอง
- **พอร์ทัลแอดมิน (`may_admin` / `123456`)**
  - แจ้งเตือนออเดอร์เข้าใหม่แบบ **เสียงดังต่อเนื่อง + กะพริบแท็บ** จนกว่าแอดมินจะกดรับออเดอร์
  - สร้างคอร์สเรียนและอัปโหลดวิดีโอบทเรียนแบ่งหลาย Part + คำอธิบายเหนือหัวข้อคอร์ส (ซิงค์เข้าห้องเรียนนักเรียนทันที)
  - Visual CMS แก้ไขข้อความหน้าเว็บหลัก, จัดการสต็อกหนังสือและออเดอร์จัดส่ง, จัดการสถานะนักเรียน & ชดเชยออนไลน์, ประวัติสลิป/ใบเสร็จ (วัน/เดือน/ปี) และ Audit Log ครบวงจร
- **พอร์ทัลติวเตอร์ (`kru_boss` / `123456`)**
  - ระบบตรวจข้อสอบ **OMR 4 ขั้นตอน** (ตั้งจำนวนข้อ & เฉลย → พิมพ์กระดาษคำตอบฝนวงกลมพร้อมกรอบฝนรหัสสอบ 4 หลัก → สแกนอ่านรหัสสอบจับคู่นักเรียนอัตโนมัติ → ประวัติคะแนน)
  - ประเมินพัฒนาการนักเรียนพร้อมรูปหน้านักเรียน ส่งตรงเข้า LINE OA ผู้ปกครอง

## โครงสร้างโฟลเดอร์ (Modular Architecture)

```text
Reanchill/
├── index.html                    # หน้าหลักของระบบ (เชื่อม CSS, HTML Views และ JS Modules)
├── code_artifact.html            # ตัวเปลี่ยนเส้นทางไปยัง index.html อัตโนมัติ
├── wrangler.toml                 # ตั้งค่า Cloudflare Pages & Runtime Vars
├── _headers                      # Security & Cache Headers สำหรับ Cloudflare Pages
├── _redirects                    # กฎ Redirect สำหรับ Cloudflare Pages
├── .dev.vars.example             # ตัวอย่างตัวแปรความลับสำหรับรันทดสอบ Wrangler ในเครื่อง
├── supabase/
│   └── schema.sql                # สคีมาฐานข้อมูล PostgreSQL + RLS ครบทุกตารางของระบบ
├── functions/
│   └── api/
│       ├── config.js             # Cloudflare Pages Function: GET /api/config (ส่งค่า Supabase แบบปลอดภัย)
│       └── health.js             # Cloudflare Pages Function: GET /api/health (เช็กการเชื่อมต่อ Supabase)
├── assets/
│   └── images/                   # รูปภาพทั้งหมด (logo, doodle-bg, tutor-photo, mascots)
├── css/
│   ├── theme.css                 # ชุดสีประจำเว็บเรียนชิว ติวเพลิน, รีเซ็ต, ปุ่ม, Navbar, Hero และตาราง
│   ├── portals.css               # โครงสร้าง 4 พอร์ทัลโทนสบายตา, Sidebar, วิดีโอ, แจ้งเตือน, การ์ดการเงิน
│   └── components.css            # Modal, ฟอร์ม, ปฏิทิน, พรีวิวหนังสือแนวตั้ง, OMR, พิมพ์ A4, Responsive
├── views/
│   ├── public.html               # หน้าเว็บหลัก (Hero, คอร์ส, ร้านหนังสือ, อวดลูกศิษย์, ข่าว, ติดต่อเรา)
│   ├── student-portal.html       # พอร์ทัลนักเรียน
│   ├── executive-portal.html     # พอร์ทัลผู้บริหาร
│   ├── admin-portal.html         # พอร์ทัลแอดมิน
│   ├── tutor-portal.html         # พอร์ทัลติวเตอร์ & OMR
│   └── modals.html               # โมดอลทั้งหมด (ล็อกอิน/OTP, สมัครเรียน, สั่งหนังสือ, พิมพ์เอกสาร, Toast)
└── js/
    ├── core/
    │   ├── config.js             # ตั้งค่า Supabase REST URL และโหลด Runtime Config จาก /api/config
    │   ├── supabase-client.js    # ตัวเชื่อมต่อ REST API (https://djkylgbfirrrvbuioljq.supabase.co/rest/v1/)
    │   ├── utils.js              # มาสคอต, ฟังก์ชันจัดรูปแบบ, SVG Generators, ปฏิทินกลาง, Audit Log
    │   ├── data.js               # ข้อมูลเริ่มต้น, CMS, คอร์ส, หนังสือ, ข้อสอบ 60 ข้อ, การเงิน, OMR
    │   ├── storage.js            # บันทึกความคืบหน้าเรียนแต่ละ Part และนาทีที่ดูค้างไว้ (localStorage + Supabase)
    │   └── notifications.js      # ระบบแจ้งเตือนออเดอร์เข้าใหม่เสียงดังต่อเนื่องสำหรับแอดมิน
    ├── public/
    │   ├── homepage.js           # หน้าแรก, Live CMS, คอร์ส, ร้านหนังสือ, อวดลูกศิษย์, Social Showcase
    │   ├── booking.js            # ระบบสั่งซื้อหนังสือแยกหมวด & สมัครเรียน (บัญชีใหม่/เดิม + ลายเซ็น)
    │   └── auth.js               # ระบบเข้าสู่ระบบ/ออกจากระบบ, รีเซ็ตรหัสผ่าน OTP, พิมพ์ใบสมัคร/ใบเสร็จ A4
    ├── portals/
    │   ├── student.js            # ลอจิกพอร์ทัลนักเรียน (วิดีโอหลาย Part, คลังข้อสอบ, โปรไฟล์)
    │   ├── executive.js          # ลอจิกพอร์ทัลผู้บริหาร (บัญชี, ภาษี 2 แบบ, ชีทเรียน, เงินเดือนติวเตอร์)
    │   ├── admin.js              # ลอจิกพอร์ทัลแอดมิน (ตรวจสลิป, อัปโหลดวิดีโอ Part, สต็อก, ชดเชย)
    │   └── tutor.js              # ลอจิกพอร์ทัลติวเตอร์ (รีวิวนักเรียน LINE OA, OMR 4 ขั้นตอน)
    └── app.js                    # ตัวโหลด HTML Views, Config และเริ่มต้นทำงานระบบทั้งหมด
```

## วิธีเชื่อมต่อ Supabase และ Deploy ขึ้น Cloudflare Pages

### ขั้นที่ 1: สร้างตารางฐานข้อมูลบน Supabase
1. เปิด **Supabase Dashboard** ของโปรเจกต์ `djkylgbfirrrvbuioljq` → เมนู **SQL Editor**
2. คัดลอกโค้ดทั้งหมดในไฟล์ `supabase/schema.sql` ไปวางแล้วกด **Run**
3. ไปที่ **Project Settings → API** แล้วคัดลอก **Publishable / `anon` key** (ห้ามนำ `service_role` key ไปใช้ฝั่งหน้าเว็บ)

### ขั้นที่ 2: Deploy ขึ้น Cloudflare Pages
1. Push โค้ดนี้ขึ้น GitHub Repository
2. เข้า **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git** เลือก Repository นี้
3. ตั้งค่า Build Settings:
   - **Framework preset:** `None`
   - **Build command:** *(ปล่อยว่าง)*
   - **Build output directory:** `/` (หรือ `.`)
4. ไปที่ **Settings → Variables and Secrets** ของโปรเจกต์ Cloudflare Pages แล้วเพิ่มตัวแปร:
   - `SUPABASE_URL` = `https://djkylgbfirrrvbuioljq.supabase.co`
   - `SUPABASE_REST_URL` = `https://djkylgbfirrrvbuioljq.supabase.co/rest/v1`
   - `SUPABASE_ANON_KEY` = *(วาง Publishable / Anon Key จาก Supabase)*
5. กด **Save and Deploy** จากนั้นทดสอบเปิด `/api/health` เพื่อตรวจว่าเชื่อมต่อ Supabase สำเร็จ!

## วิธีเปิดใช้งานบนเครื่อง (Local)

```powershell
python -m http.server 8080 --bind 127.0.0.1
```

จากนั้นเปิดเบราว์เซอร์ไปที่ `http://127.0.0.1:8080/`

## วิธีเปิดใช้งานออนไลน์ผ่าน GitHub Pages

1. ไปที่ **Settings → Pages** ใน GitHub Repository นี้
2. ภายใต้ **Build and deployment → Source** เลือก **Deploy from a branch**
3. เลือก Branch `main` และโฟลเดอร์ `/ (root)` แล้วกด **Save**
4. รอประมาณ 1–2 นาที เว็บไซต์จะออนไลน์ทันทีผ่านลิงก์ `https://<username>.github.io/<repo-name>/`
