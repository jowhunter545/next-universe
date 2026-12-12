-- NEXT UNIVERSE · ตั้งค่าฐานข้อมูล Supabase (รันครั้งเดียวใน SQL Editor)
-- ตารางเซฟ: ผู้เล่นหนึ่งคนมีหนึ่งแถว อ่าน/เขียนได้เฉพาะของตัวเอง

create table if not exists public.saves (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  data       jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.saves enable row level security;

create policy "read own save"   on public.saves for select using (auth.uid() = user_id);
create policy "insert own save" on public.saves for insert with check (auth.uid() = user_id);
create policy "update own save" on public.saves for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- หมายเหตุ: ช่วงเบต้าปิด เซฟยังเขียนจากฝั่งผู้เล่นได้ (โกงได้ถ้าตั้งใจ)
-- ก่อนเปิดจริง ต้องย้ายกาชา รางวัล และเพชร ไปทำใน Edge Function ฝั่งเซิร์ฟเวอร์ แล้วตัดสิทธิ์ update ของผู้เล่นออก
