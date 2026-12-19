-- ============================================================================
-- Reanchill (เรียนชิว ติวเพลิน) — Supabase PostgreSQL Schema
-- Project REST Endpoint: https://djkylgbfirrrvbuioljq.supabase.co/rest/v1/
-- วิธีใช้งาน: คัดลอกไฟล์นี้ทั้งหมดไปวางใน Supabase Dashboard -> SQL Editor แล้วกด Run
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. SITE SETTINGS & VISUAL CMS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.site_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_by TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 2. USERS & PROFILES (เชื่อมกับ Supabase Auth หรือใช้งานแบบโปรไฟล์ผู้ใช้งาน)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID UNIQUE,
  username TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('student', 'admin', 'tutor', 'executive')),
  full_name TEXT NOT NULL,
  nickname TEXT,
  grade TEXT,
  phone TEXT,
  email TEXT,
  parent_contact TEXT,
  exam_code TEXT UNIQUE, -- รหัสสอบ 4 หลักสำหรับสแกน OMR (On-site)
  avatar_url TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'completed', 'cancelled')),
  pdpa_consent BOOLEAN NOT NULL DEFAULT FALSE,
  marketing_opt_out BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_exam_code ON public.profiles(exam_code);

-- ----------------------------------------------------------------------------
-- 3. COURSES & MULTI-PART VIDEO LESSONS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.courses (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL CHECK (category IN ('online', 'ocsc', 'special', 'onsite')),
  level_tag TEXT,
  title TEXT NOT NULL,
  overview TEXT, -- คำอธิบายเหนือหัวข้อคอร์สที่แอดมินจัดการได้
  price NUMERIC(10, 2) NOT NULL DEFAULT 0,
  duration_label TEXT,
  badge TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.course_video_parts (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  sort_order INT NOT NULL DEFAULT 1,
  title TEXT NOT NULL,
  description TEXT,
  duration_label TEXT DEFAULT '25:00',
  video_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_course_parts_course ON public.course_video_parts(course_id, sort_order);

-- ----------------------------------------------------------------------------
-- 4. ENROLLMENTS & PER-PART VIDEO PROGRESS (จำ Part ที่ผ่านแล้ว + นาทีที่ดูค้าง)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_username TEXT NOT NULL REFERENCES public.profiles(username) ON DELETE CASCADE,
  course_id TEXT NOT NULL REFERENCES public.courses(id) ON DELETE RESTRICT,
  track TEXT NOT NULL,
  payment_channel TEXT NOT NULL DEFAULT 'bank_transfer' CHECK (payment_channel IN ('bank_transfer', 'cash_receipt')),
  amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'expired')),
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.student_video_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_username TEXT NOT NULL,
  course_id TEXT NOT NULL,
  part_id TEXT NOT NULL,
  watched_sec INT NOT NULL DEFAULT 0,
  duration_sec INT NOT NULL DEFAULT 1500,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (student_username, course_id, part_id)
);

CREATE INDEX IF NOT EXISTS idx_video_progress_student ON public.student_video_progress(student_username, course_id);

-- ----------------------------------------------------------------------------
-- 5. BOOKS, CUSTOM STOCK & BOOK ORDERS (แยกจากการสมัครคอร์ส)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.books (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  subtitle TEXT,
  price NUMERIC(10, 2) NOT NULL DEFAULT 0,
  stock INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
  exam_set_id TEXT,
  cover_url TEXT,
  preview_urls JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.book_orders (
  id TEXT PRIMARY KEY,
  book_id TEXT NOT NULL REFERENCES public.books(id) ON DELETE RESTRICT,
  book_name TEXT NOT NULL,
  qty INT NOT NULL DEFAULT 1 CHECK (qty > 0),
  total_amount NUMERIC(10, 2) NOT NULL,
  buyer_name TEXT NOT NULL,
  buyer_phone TEXT NOT NULL,
  shipping_address TEXT NOT NULL,
  unlock_code TEXT UNIQUE NOT NULL, -- รหัสหนังสือปลดล็อกคลังข้อสอบ 3 เดือน
  slip_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'shipped', 'cancelled')),
  admin_accepted BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_book_orders_status ON public.book_orders(status, created_at DESC);

-- ----------------------------------------------------------------------------
-- 6. BOOK EXAM BANK (20 ข้อ/ชุด • จำรหัสปลดล็อก 3 เดือน • สถิติส่วนตัว)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.book_exam_unlocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_username TEXT NOT NULL,
  book_id TEXT NOT NULL,
  exam_set_id TEXT NOT NULL,
  unlock_code TEXT NOT NULL,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '90 days'),
  UNIQUE (student_username, exam_set_id)
);

CREATE TABLE IF NOT EXISTS public.book_exam_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_username TEXT NOT NULL,
  exam_set_id TEXT NOT NULL,
  score INT NOT NULL,
  total_questions INT NOT NULL DEFAULT 20,
  answers JSONB NOT NULL DEFAULT '{}'::jsonb,
  taken_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 7. PAYMENT SLIPS, RECEIPTS & AUDIT-READY ACCOUNTING (ภาษี 2 แบบ)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.payment_slips (
  id TEXT PRIMARY KEY,
  student_name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('onsite', 'online', 'books')),
  item_title TEXT NOT NULL,
  amount NUMERIC(10, 2) NOT NULL,
  payment_channel TEXT NOT NULL DEFAULT 'bank_transfer' CHECK (payment_channel IN ('bank_transfer', 'cash_receipt')),
  slip_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reject_reason TEXT,
  verified_by TEXT,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.receipts (
  receipt_no TEXT PRIMARY KEY,
  student_name TEXT NOT NULL,
  course_title TEXT NOT NULL,
  amount NUMERIC(10, 2) NOT NULL,
  payment_channel TEXT NOT NULL DEFAULT 'bank_transfer',
  issued_date DATE NOT NULL DEFAULT CURRENT_DATE,
  issued_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.accounting_entries (
  id TEXT PRIMARY KEY,
  entry_date DATE NOT NULL DEFAULT CURRENT_DATE,
  entry_type TEXT NOT NULL CHECK (entry_type IN ('income', 'expense')),
  business_unit TEXT NOT NULL CHECK (business_unit IN ('onsite', 'online', 'books', 'overhead')),
  payment_channel TEXT NOT NULL DEFAULT 'bank_transfer' CHECK (payment_channel IN ('bank_transfer', 'cash_receipt')),
  description TEXT NOT NULL,
  amount NUMERIC(12, 2) NOT NULL CHECK (amount >= 0),
  doc_ref TEXT,
  recorded_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.accounting_edit_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_id TEXT NOT NULL REFERENCES public.accounting_entries(id) ON DELETE CASCADE,
  actor TEXT NOT NULL,
  old_snapshot JSONB NOT NULL,
  new_snapshot JSONB NOT NULL,
  reason TEXT,
  edited_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 8. TEACHING SHEETS INVENTORY (คลังชีทเรียนออกแบบเอง)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.teaching_sheets (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subject TEXT NOT NULL,
  grade TEXT NOT NULL,
  cost_per_unit NUMERIC(10, 2) NOT NULL DEFAULT 0,
  sell_price NUMERIC(10, 2) NOT NULL DEFAULT 0,
  stock INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 9. OMR 4-STEP EXAM SETS & SCAN RESULTS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.omr_exam_sets (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subject TEXT,
  mc_count INT NOT NULL DEFAULT 20,
  num_count INT NOT NULL DEFAULT 0,
  mc_keys JSONB NOT NULL DEFAULT '[]'::jsonb,
  num_keys JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.omr_scan_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_set_id TEXT NOT NULL REFERENCES public.omr_exam_sets(id) ON DELETE CASCADE,
  student_exam_code TEXT NOT NULL,
  student_name TEXT NOT NULL,
  score INT NOT NULL,
  max_score INT NOT NULL,
  scanned_answers JSONB NOT NULL DEFAULT '{}'::jsonb,
  scanned_by TEXT,
  scanned_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 10. TUTOR REVIEWS, PARENT FEEDBACK, NEWS, HALL OF FAME, CALENDAR & AUDIT LOG
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.tutor_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tutor_name TEXT NOT NULL,
  student_name TEXT NOT NULL,
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  understanding TEXT,
  behavior_flag BOOLEAN NOT NULL DEFAULT FALSE,
  comment TEXT NOT NULL,
  sent_to_line_oa BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.parent_feedbacks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tutor_id TEXT NOT NULL,
  parent_name TEXT,
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.news_items (
  id TEXT PRIMARY KEY,
  tag TEXT,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  video_url TEXT,
  source TEXT DEFAULT 'website',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.hall_of_fame (
  id TEXT PRIMARY KEY,
  student_name TEXT NOT NULL,
  badge TEXT,
  achievement TEXT NOT NULL,
  photo_url TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.calendar_events (
  id TEXT PRIMARY KEY,
  event_date DATE NOT NULL,
  event_time TEXT,
  owner_role TEXT NOT NULL,
  title TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor TEXT NOT NULL,
  module TEXT NOT NULL,
  action TEXT NOT NULL,
  old_value TEXT,
  new_value TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON public.audit_logs(created_at DESC);

-- ----------------------------------------------------------------------------
-- 11. ROW LEVEL SECURITY (RLS) BASELINE
-- หมายเหตุ: เปิด RLS ทุกตารางเพื่อความปลอดภัย และอนุญาตการอ่านข้อมูลสาธารณะ
-- สำหรับการเขียน/แก้ไขข้อมูลหลังบ้าน แนะนำให้เปิด Supabase Auth + Role Check ก่อนขึ้น Production จริง
-- ----------------------------------------------------------------------------
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_video_parts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_video_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.book_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.book_exam_unlocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.book_exam_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_slips ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.accounting_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.accounting_edit_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teaching_sheets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.omr_exam_sets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.omr_scan_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tutor_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parent_feedbacks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hall_of_fame ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Public Read-Only Policies (หน้าเว็บหลักอ่านคอร์ส, หนังสือ, ข่าว, ลูกศิษย์, ตั้งค่าหน้าเว็บได้)
DROP POLICY IF EXISTS "public_read_site_settings" ON public.site_settings;
CREATE POLICY "public_read_site_settings" ON public.site_settings FOR SELECT USING (true);

DROP POLICY IF EXISTS "public_read_courses" ON public.courses;
CREATE POLICY "public_read_courses" ON public.courses FOR SELECT USING (is_active = true);

DROP POLICY IF EXISTS "public_read_course_parts" ON public.course_video_parts;
CREATE POLICY "public_read_course_parts" ON public.course_video_parts FOR SELECT USING (true);

DROP POLICY IF EXISTS "public_read_books" ON public.books;
CREATE POLICY "public_read_books" ON public.books FOR SELECT USING (is_active = true);

DROP POLICY IF EXISTS "public_read_news" ON public.news_items;
CREATE POLICY "public_read_news" ON public.news_items FOR SELECT USING (true);

DROP POLICY IF EXISTS "public_read_hof" ON public.hall_of_fame;
CREATE POLICY "public_read_hof" ON public.hall_of_fame FOR SELECT USING (true);

-- Public Insert Policies สำหรับหน้าสมัครเรียน / สั่งหนังสือ / ฟีดแบ็กผู้ปกครอง
DROP POLICY IF EXISTS "public_insert_book_orders" ON public.book_orders;
CREATE POLICY "public_insert_book_orders" ON public.book_orders FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "public_insert_payment_slips" ON public.payment_slips;
CREATE POLICY "public_insert_payment_slips" ON public.payment_slips FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "public_insert_parent_feedbacks" ON public.parent_feedbacks;
CREATE POLICY "public_insert_parent_feedbacks" ON public.parent_feedbacks FOR INSERT WITH CHECK (true);

-- Authenticated Policies (เมื่อเปิดใช้งาน Supabase Auth เต็มรูปแบบ)
DROP POLICY IF EXISTS "auth_manage_video_progress" ON public.student_video_progress;
CREATE POLICY "auth_manage_video_progress" ON public.student_video_progress
  FOR ALL TO authenticated USING (true) WITH CHECK (true);


-- ----------------------------------------------------------------------------
-- 12. LINE OA INTEGRATION (CONTACTS, CHATBOT RULES, BROADCASTS, MESSAGE LOGS)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.line_contacts (
  line_user_id TEXT PRIMARY KEY,
  display_name TEXT,
  picture_url TEXT,
  contact_type TEXT NOT NULL DEFAULT 'unknown' CHECK (contact_type IN ('unknown', 'parent', 'student', 'guest')),
  linked_student_id TEXT,
  linked_student_name TEXT,
  group_tag TEXT NOT NULL DEFAULT 'general' CHECK (group_tag IN ('general', 'onsite', 'online', 'ocsc', 'engineering')),
  pending_action TEXT,
  last_message TEXT,
  admin_note TEXT,
  is_following BOOLEAN NOT NULL DEFAULT TRUE,
  last_active_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Idempotent column upgrades if table was created by an earlier schema version
ALTER TABLE public.line_contacts ADD COLUMN IF NOT EXISTS pending_action TEXT;
ALTER TABLE public.line_contacts ADD COLUMN IF NOT EXISTS last_message TEXT;
ALTER TABLE public.line_contacts ADD COLUMN IF NOT EXISTS admin_note TEXT;
ALTER TABLE public.line_contacts ADD COLUMN IF NOT EXISTS verified_phone TEXT;
ALTER TABLE public.line_contacts ADD COLUMN IF NOT EXISTS bot_paused_until TIMESTAMPTZ;
ALTER TABLE public.line_contacts ADD COLUMN IF NOT EXISTS last_auto_reply_at TIMESTAMPTZ;
ALTER TABLE public.line_contacts ADD COLUMN IF NOT EXISTS pending_review_meta JSONB;
ALTER TABLE public.line_contacts DROP CONSTRAINT IF EXISTS line_contacts_contact_type_check;
ALTER TABLE public.line_contacts ADD CONSTRAINT line_contacts_contact_type_check CHECK (contact_type IN ('unknown', 'parent', 'student', 'guest'));

CREATE INDEX IF NOT EXISTS idx_line_contacts_group ON public.line_contacts(group_tag, is_following);
CREATE INDEX IF NOT EXISTS idx_line_contacts_student ON public.line_contacts(linked_student_id);
CREATE INDEX IF NOT EXISTS idx_line_contacts_type_active ON public.line_contacts(contact_type, last_active_at DESC);

CREATE TABLE IF NOT EXISTS public.line_chatbot_rules (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  keywords TEXT[] NOT NULL DEFAULT '{}'::text[],
  reply_text TEXT NOT NULL,
  action_label TEXT,
  action_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.line_broadcasts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  target_audience TEXT NOT NULL DEFAULT 'all',
  recipient_count INT NOT NULL DEFAULT 0,
  delivery_mode TEXT NOT NULL DEFAULT 'broadcast' CHECK (delivery_mode IN ('broadcast', 'multicast', 'demo')),
  status TEXT NOT NULL DEFAULT 'sent',
  sent_by TEXT NOT NULL DEFAULT 'แอดมิน',
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.line_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  line_user_id TEXT NOT NULL,
  direction TEXT NOT NULL CHECK (direction IN ('incoming', 'outgoing')),
  message_type TEXT NOT NULL DEFAULT 'text',
  content TEXT NOT NULL,
  meta JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_line_messages_user ON public.line_messages(line_user_id, created_at DESC);

ALTER TABLE public.line_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.line_chatbot_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.line_broadcasts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.line_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_chatbot_rules" ON public.line_chatbot_rules;
CREATE POLICY "public_read_chatbot_rules" ON public.line_chatbot_rules FOR SELECT USING (is_active = true);

-- Seed default Thai chatbot rules (idempotent)
INSERT INTO public.line_chatbot_rules (id, title, keywords, reply_text, action_label, action_url)
VALUES
  ('BOT_COURSES', 'สอบถามคอร์สเรียน & ราคา', ARRAY['คอร์ส', 'ราคา', 'ค่าเรียน', 'สมัคร', 'ป.6', 'ม.1', 'ม.2', 'ม.3', 'ม.4', 'ม.5', 'ม.6', 'ราชการ', 'วิศวะ'], 'เรียนชิว ติวเพลิน เปิดสอนครบทั้งสายนักเรียน (ป.6–ม.6), สายสอบราชการ และสายสอบวิศวะ ทั้งเรียนสด On-site และ Online สามารถดูตารางราคาและสมัครผ่านหน้าเว็บได้เลยครับ', 'ดูคอร์สทั้งหมด', '/#courses'),
  ('BOT_BOOKS', 'สั่งซื้อหนังสือสรุป & คลังข้อสอบ', ARRAY['หนังสือ', 'ชีท', 'ข้อสอบ', 'สั่งซื้อ', 'รหัสหนังสือ'], 'หนังสือสรุปพิมพ์สีของเรียนชิว ติวเพลิน แถมสิทธิ์เข้าคลังข้อสอบออนไลน์ 20 ข้อ/ชุด นาน 3 เดือนเต็ม! สามารถดูตัวอย่างแนวตั้งและสั่งซื้อผ่านหน้าเว็บได้เลยครับ', 'เปิดร้านหนังสือ', '/#books'),
  ('BOT_CONTACT', 'เวลาเปิดเรียน แผนที่ & เบอร์ติดต่อ', ARRAY['ติดต่อ', 'เบอร์', 'โทร', 'ที่อยู่', 'แผนที่', 'สิรินธร', 'เวลาเปิด'], 'เรียนชิว ติวเพลิน อยู่ใกล้โรงเรียนสิรินธรราชวิทยาลัย จ.นครปฐม โทรติดต่อแอดมินได้ที่ 061-620-0690 หรือทักแชตนี้ไว้ได้เลยครับ', 'โทร 061-620-0690', 'tel:0616200690'),
  ('BOT_FEEDBACK', 'ส่ง Feedback ถึงแอดมิน (ติวเตอร์ไม่เห็น)', ARRAY['รีวิว', 'ติวเตอร์', 'แนะนำ', 'ร้องเรียน', 'ประเมิน', 'feedback'], 'ผู้ปกครองสามารถพิมพ์คำแนะนำขึ้นต้นด้วยคำว่า "รีวิว ..." ได้เลยครับ ข้อความจะถูกส่งตรงถึงแอดมินและผู้บริหารโดยเฉพาะ (ติวเตอร์จะไม่สามารถมองเห็นได้ครับ)', NULL, NULL)
ON CONFLICT (id) DO NOTHING;
