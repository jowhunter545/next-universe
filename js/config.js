/* ค่าเชื่อมต่อเซิร์ฟเวอร์ Supabase
   ใส่ Project URL และ anon (public) key จากหน้า Project Settings → API ของ Supabase
   anon key เป็นค่าที่เปิดเผยได้ (ข้อมูลถูกป้องกันด้วย Row Level Security) ห้ามใส่ service_role key ที่นี่เด็ดขาด
   เว้นว่างไว้ = เล่นแบบผู้เยี่ยมชมได้อย่างเดียว */
window.NU_CONFIG = {
  supabaseUrl: '',
  supabaseAnonKey: ''
};
