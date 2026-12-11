import sys
from PIL import Image, ImageDraw
im=Image.open('/mnt/user-data/uploads/2ba025f8-image.png').convert('RGB')
B={
 'Kael':(415,118,620,318),'Veyra':(650,118,850,318),'Biozen':(888,118,1088,318),'Rinael':(1125,118,1325,318),'Dargan':(1315,118,1560,318),
 'Kairo':(415,402,620,602),'Azhara':(650,402,850,602),'Bombo':(888,402,1088,602),'Graviss':(1370,402,1560,602),
 'Umbrix':(385,682,565,862),'Rendrax':(555,682,765,862),'Lashira':(765,682,960,862),'Lumastra':(965,682,1170,862),'Torvan':(1205,682,1420,862),'Elarion':(1450,682,1650,862)}
d=ImageDraw.Draw(im)
if __name__=="__main__" and sys.argv[1]=='check':
    for n,b in B.items(): d.rectangle(b,outline=(255,0,0),width=3); d.text((b[0]+4,b[1]+4),n,fill=(255,255,0))
    im.save('check.jpg',quality=80)
elif __name__=="__main__":
    src=Image.open('/mnt/user-data/uploads/2ba025f8-image.png').convert('RGB')
    for n,b in B.items():
        c=src.crop(b); c=c.resize((c.width*2//1, c.height*2//1), Image.LANCZOS) if False else c
        c.save(f'art/{n}.jpg',quality=88)
