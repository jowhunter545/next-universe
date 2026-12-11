import json
f='/home/claude/game/data/characters.json';D=json.load(open(f))
pc=lambda x:f"{round(x*100)}%"
def T(n):
    p=D[n]['p']
    return {
 'Kael':lambda:["สุ่มอาวุธโจมตี: ดาบ 110% / ปืน 90% CRIT +20% / เวท 100% +5 Energy","สุ่มเรียกอาวุธ 3 ชิ้นโจมตีต่อเนื่อง ชิ้นละ 80–110%",f"หลังใช้ Active หรือ Ultimate มีโอกาส {pc(p['luck'])} ได้ ATK +15% / ฟื้น HP 8% / Energy +15","เปิดหีบโชคชะตา สุ่ม 6 ครั้ง: เดี่ยว 90% หรือ AoE 50%"],
 'Veyra':lambda:[f"ยิงเดี่ยว {pc(p['b'])}",f"ยิงเจาะเกราะ {pc(p['a'])} และตัวถัดไป {pc(p['a2'])} ลด DEF {pc(p['def'])} 2 เทิร์น",f"ถ้าไม่โดนโจมตีตั้งแต่เทิร์นก่อน การโจมตีถัดไป CRIT +{pc(p['fcr'])} และ CRIT DMG +{pc(p['fcd'])}",f"เล็งทุกเป้า AoE {pc(p['u'])} และมีโอกาส {pc(p['bind'])} ทำให้หยุดนิ่ง (Bind) 1 เทิร์น"],
 'Biozen':lambda:[f"ยิงสารเคมี {pc(p['b'])}",f"สารปนเปื้อน AoE {pc(p['a'])} ลด DEF {pc(p['adef'])} และความต้านทาน {pc(p['ares'])} 2 เทิร์น",f"เมื่อใช้สกิล ทั้งทีมได้ ATK +{pc(p['tatk'])} 2 เทิร์น และ Biozen ฟื้น HP {pc(p['heal'])}",f"AoE {pc(p['u'])} ลด DEF {pc(p['udef'])} และความต้านทาน {pc(p['ures'])} 2 เทิร์น"],
 'Rinael':lambda:[f"แทงหอกรวดเร็ว {pc(p['b'])}",f"พุ่งแทง {pc(p['a'])} แล้วพลิกศัตรูไปท้ายคิว (Delay)",f"เมื่อใช้สกิล ได้ SPD +{p['spd']} 2 เทิร์น และฟื้น HP {pc(p['heal'])}",f"AoE 7×{pc(p['u'])} แล้วเข้าสู่ Moonlight Form 2 เทิร์น: ATK +{pc(p['moon'])} และ Basic เป็น Blast"],
 'Dargan':lambda:[f"ฟันดาบยักษ์ {pc(p['b'])}",f"ฟัน {pc(p['a'])} และเพิ่ม ATK ตัวเอง {pc(p['aatk'])} 2 เทิร์น",f"HP ต่ำกว่า 40% ครั้งแรกในเวฟ ได้โล่ {pc(p['shield'])} HP; ขณะ HP < 50% DEF +{pc(p['def'])} และต้านสถานะ +{pc(p['res'])}",f"ฟัน {pc(p['u'])} ตัวข้าง {pc(p['u2'])} และมีโอกาส {pc(p['bind'])} ทำให้อัมพาต (Bind)"],
 'Kairo':lambda:[f"หมัดตรง 2×{pc(p['b'])}",f"อัปเปอร์คัต {pc(p['a'])} ยกเป้าขึ้น (Delay) และลด Balance สูง",f"ตีโดนแต่ละฮิตได้ Spirit (สูงสุด 10): ATK +{pc(p['spirit'])} และ SPD +1 ต่อชั้น",f"ชุดหมัด 12×{pc(p['u'])} แล้วปิดด้วย AoE {pc(p['u2'])}"],
 'Azhara':lambda:[f"ฟันด้วยคีย์เบลด {pc(p['b'])}",f"วงเวทตรึง {pc(p['a'])} ลด SPD {p['aspd']} และ DEF {pc(p['adef'])} 2 เทิร์น","ใช้สกิลสะสมเวลา ครบ 3 ครั้ง ทีมได้ +1 SP",f"AoE {pc(p['u'])} Vulnerable +{pc(p['vuln'])} และมีโอกาส {pc(p['bind'])} ถูกล็อก (Bind)"],
 'Bombo':lambda:[f"โยนระเบิด Blast {pc(p['b'])} ตัวข้าง {pc(p['b']/2)}",f"ระเบิดหลายลูก AoE {pc(p['a'])} ลด DEF {pc(p['adef'])} 2 เทิร์น",f"เมื่อถูกโจมตี {pc(p['sd'])} ระเบิดตัวเอง AoE {pc(p['sdm'])} และฟื้น HP {pc(p['sdh'])}",f"ระเบิดครั้งใหญ่ AoE {pc(p['u'])}"],
 'Graviss':lambda:[f"ขว้างตลับพลังงาน {pc(p['b'])}",f"AoE {pc(p['a'])} และสร้างสนามพลัง +1 ชั้น (สูงสุด 3): ศัตรู SPD −{p['slow']} และทีมรับดาเมจ −{pc(p['dr'])} ต่อชั้น",f"ทุกชั้นของสนาม ทีมได้ DEF +{pc(p['def'])} และดาเมจ +{pc(p['dmg'])}",f"สนามเต็ม 3 ชั้น AoE {pc(p['u'])} ฟื้น HP ทีม {pc(p['heal'])} DEF +{pc(p['udef'])} 2 เทิร์น และมีโอกาส {pc(p['bind'])} ล็อกศัตรู"],
 'Umbrix':lambda:[f"ตะเกียบโจมตีจุดสำคัญ {pc(p['b'])}",f"ทำลายอาวุธ {pc(p['a'])} ลด ATK {pc(p['aatk'])} 2 เทิร์น และลด Balance สูง",f"โจมตีศัตรูที่ใช้อาวุธ {pc(p['sab'])} ลด ATK {pc(p['satk'])} และลด Balance เพิ่ม 50%",f"ความมืดคลุมสนาม: Blind ทุกตัว ({pc(p['blind'])}) AoE 3×{pc(p['u'])} และลด ATK {pc(p['uatk'])}"],
 'Riven':lambda:[f"ฟาดโซ่ {pc(p['b'])}",f"โซ่พันธนาการ {pc(p['a'])} ติด Bound 2 เทิร์น (SPD −{p['slow']})",f"โจมตีเป้าที่ติด Bound ได้ดาเมจ +{pc(p['bonus'])} และลด Balance +{pc(p['bal'])}",f"โซ่คลุมสนาม AoE {pc(p['u'])} ติด Bound ทุกตัว ลด Balance หนัก และมีโอกาส {pc(p['bind'])} ทำให้ขยับไม่ได้"],
 'Elys':lambda:[f"ลำแสงเวท {pc(p['b'])}",f"หลุมแรงดึงดูด AoE {pc(p['a'])} ดาเมจต่อเนื่อง {pc(p['dot'])} ATK/เทิร์น 2 เทิร์น และ SPD −{p['slow']}",f"CRIT +15% และเมื่อใช้สกิล 50% ลดความต้านทานศัตรู {pc(p['res'])}",f"เสาพลังเวท 6×{pc(p['u'])} แล้ว AoE {pc(p['u2'])} มีโอกาส {pc(p['bind'])} มึนงง (Bind)"],
 'Mira':lambda:[f"ฟันดาบคู่ 2×{pc(p['b'])}",f"ฟันต่อเนื่อง 6×{pc(p['a'])} ได้ Rhythm +3",f"ตีโดนแต่ละฮิตได้ Rhythm (สูงสุด 10): SPD +1 และดาเมจ +{pc(p['rh'])} ต่อชั้น",f"เงาดาบฟันทุกตัว 8×{pc(p['u'])} ใช้ Rhythm ทั้งหมด +{pc(p['urh'])} ต่อชั้น แล้วรีเซ็ต"],
 'Toran':lambda:[f"ฟาดโล่ {pc(p['b'])} มีโอกาส {pc(p['bind'])} ทำให้ชะงัก (Bind)",f"โล่ให้ทั้งทีม {pc(p['sh'])} HP + {pc(p['shd'])} DEF ลดดาเมจที่ได้รับ {pc(p['dr'])} และยั่วยุศัตรู 2 เทิร์น",f"เมื่อโดนโจมตี DEF +{pc(p['def'])} (สูงสุด 30%) และฟื้น HP {pc(p['heal'])}",f"กระแทกพื้น AoE {pc(p['u'])} ลด Balance หนัก และโล่ทั้งทีม {pc(p['ush'])} HP + {pc(p['ushd'])} DEF"],
 'Nyx':lambda:[f"ฉีดสารกระตุ้น {pc(p['b'])}",f"ฟื้น HP ทั้งทีม {pc(p['ha'])} ATK + {pc(p['hp'])} HP ต่อเนื่องอีก 2 เทิร์น และล้างสถานะผิดปกติ 1 อย่าง",f"เพื่อนที่ได้รับการฟื้นฟู DEF +{pc(p['def'])} และต้านสถานะ +{pc(p['res'])} 2 เทิร์น",f"ฟื้น HP ทั้งทีม {pc(p['ua'])} ATK + {pc(p['uhp'])} HP ล้างสถานะทั้งหมด และบาเรีย {pc(p['ush'])} HP"],
 }[n]()
for n in D:
    for i,s in enumerate(T(n)): D[n]['sk'][i]['d']=s
open(f,'w').write(json.dumps(D,ensure_ascii=False,indent=1))
# doc markdown
RAR={'SSR':1,'SR':.92,'R':.85}
rows=["| ตัวละคร | ระดับ | อาชีพ | บทบาท | HP | ATK | DEF | SPD | CRIT | CRIT DMG | EVA | Aggro |","| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |"]
for n,c in D.items():
    s=c['st'];m=RAR[c['r']]
    rows.append(f"| {n} | {c['r']} | {c['cls']} | {c['role']} | {round(s['hp']*m):,} | {round(s['atk']*m):,} | {round(s['def']*m)} | {s['spd']} | {round(s['cr']*100)}% | {round(s['cd']*100)}% | {round(s['eva']*100)}% | {s['aggro']} |")
open('/home/claude/doc_stats.md','w').write('\n'.join(rows))
K=['Basic','Active','Passive','Ultimate']
sk=[]
for n,c in D.items():
    sk.append(f"### {n} — {c['cls']} ({c['r']})\n")
    for i,s in enumerate(c['sk']): sk.append(f"- **{s['n']} ({K[i]}):** {s['d']}")
    sk.append("")
open('/home/claude/doc_skills.md','w').write('\n'.join(sk))
print('\n'.join(rows[:4]));print(sk[:6])
