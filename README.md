# NEXT UNIVERSE

เกม RPG เทิร์นเบสแนวอนิเมะ (แนว Honkai: Star Rail) เล่นบนเบราว์เซอร์

## เล่น
เปิด `index.html` ผ่านเว็บเซิร์ฟเวอร์ เช่น `python3 -m http.server 8765` แล้วไปที่ http://localhost:8765
(เปิดไฟล์ตรง ๆ ไม่ได้ เพราะเกมโหลดข้อมูลจาก `data/*.json`)

## โครงสร้าง
| ไฟล์ | หน้าที่ |
|---|---|
| index.html | หน้าจอทั้งหมด |
| js/fx.js | วาดฉาก กล้อง เอฟเฟกต์ เสียง วาดศัตรู |
| js/core.js | กติกาต่อสู้ สูตรดาเมจ สถานะ จุดอ่อน เฟสบอส ลูต จำลองการต่อสู้ |
| js/kits.js | สกิลตัวละคร 15 ตัว |
| js/ui.js | HUD เซฟ แผนที่ เนื้อเรื่อง ผลลัพธ์ |
| js/meta.js | ภารกิจ เพชร ตั๋ว กาชา |
| js/config.js | ค่าเชื่อม Supabase (URL + anon key) |
| js/auth.js | ล็อกอินอีเมล/Google และเซฟออนไลน์ |
| js/login.js | หน้าล็อกอินและฉากเปิดเกม |
| 3d.html | ฉากต่อสู้ 3D ทดลอง (Three.js, ลงสีการ์ตูน + เส้นขอบ) |
| models/ | โมเดล 3D (kael.gltf + ลายผ้า) ย่อจากไฟล์ Meshy ต้นฉบับใน assets/models_src |
| lib/three/ | ไลบรารี Three.js (สัญญาอนุญาต MIT) |
| js/kael_ult3d.js | อัลติเมท Kael แบบ 3D (ฉากเปิดหีบ อาวุธ 3 ชิ้น ลูกพลังรุ้ง) ใช้ใน vfx3d.js |
| js/veyra_ult3d.js | อัลติเมท Veyra "Final Lockdown" แบบ 3D (ถอยหลัง ล็อกทุกเป้า ยิงชุด กระสุนหอกปิดท้าย กล้อง 4 ช็อต) ใช้เอฟเฟกต์ vfx/veyra_final_lockdown.json |
| js/nu_vfx.js | ตัวเล่นเอฟเฟกต์จาก NU VFX Studio (อ่านไฟล์เอฟเฟกต์ .json แล้วเล่นในฉาก 3D) |
| vfx/ | ไฟล์เอฟเฟกต์ที่ทำจาก NU VFX Studio (ลำแสง ระเบิดจักรวาล ลูกพลังรุ้ง ฮีล บัฟ Final Lockdown ของ Veyra ฯลฯ) |
| data/skill_vfx.json | ผูกสกิลกับไฟล์เอฟเฟกต์ เช่น `"Veyra:ult": "beam"` (ชนิดสกิล basic, active, ult) |
| kael_ult.html | หน้าดูตัวอย่างอัลติเมท Kael (แนวตั้ง กดเล่นซ้ำได้) |
| js/practice.js | ห้องฝึกสกิล: ลองสกิลของตัวละครทุกตัวได้จากหน้าตัวละคร (ไม่ใช้พลังงาน ไม่ได้รางวัล) |
| js/home.js | ล็อบบี้ แผนที่ผจญภัย กิจกรรมล็อกอิน หน้าต่างตัวละคร (เลเวล สกิล อุปกรณ์) |
| data/gear.json | อุปกรณ์ 6 ช่อง ค่าพลัง การตีบวก อัตราดรอป |
| data/events.json | รางวัลล็อกอิน 7/14/30 วัน และค่าอัปสกิล |
| data/characters.json | ค่าพลัง สกิล สี ระดับ |
| data/enemies.json | ศัตรูบทที่ 1 จุดอ่อน เฟส |
| data/chapter1.json | ด่าน เวฟ บทพูด |
| data/quests.json | ของเริ่มต้น อัตรากาชา ภารกิจ |
| ch/<ชื่อ>/ | ภาพตัวละคร v1–v4 มุมหมุน, b ภาพครึ่งตัว, i1–i4 ไอคอนสกิล |
| assets/ | ภาพต้นฉบับ (ชีต Skill Showcase และภาพก่อนเปลี่ยนสี) |
| tools/ | สคริปต์ตัดภาพ เปลี่ยนสี และทดสอบสมดุล |
| docs/ | เอกสารออกแบบ |

## ลองเอฟเฟกต์ NU VFX
ในฉากต่อสู้ 3D เปิดคอนโซลแล้วพิมพ์ `B3D.fx.nu.play('cosmic_ult', B.P[0], B.E[0])` (ชื่อไฟล์ใน vfx/ ตัวใช้สกิล เป้าหมาย)
ทำเอฟเฟกต์ใหม่ใน NU VFX Studio แล้วกด Save JSON วางไฟล์ไว้ใน vfx/ และเพิ่มบรรทัดใน data/skill_vfx.json

## ทดสอบสมดุล
ในคอนโซลเบราว์เซอร์: `await __nu.simulate(['Kael','Veyra','Azhara','Rinael'], 100, __nu.CH().missions[4].waves)`

## เปิดระบบบัญชีออนไลน์
1. สร้างโปรเจกต์ที่ supabase.com แล้วรัน `docs/supabase_setup.sql` ใน SQL Editor
2. ใส่ Project URL และ anon key ใน `js/config.js` (ห้ามใส่ service_role key)
3. Google: เปิด Authentication → Providers → Google แล้วใส่ Client ID/Secret จาก Google Cloud Console
4. Authentication → URL Configuration: ใส่ที่อยู่เว็บของเกมใน Site URL และ Redirect URLs
5. วางเกมบนเว็บของเราเอง เช่น GitHub Pages (หน้า claude.ai เชื่อมเซิร์ฟเวอร์ภายนอกไม่ได้)

## สถานะ
เกมยังเป็นออฟไลน์ เซฟอยู่ใน localStorage ระยะถัดไปคือย้ายบัญชี เซฟ และกาชาไปไว้บนเซิร์ฟเวอร์
