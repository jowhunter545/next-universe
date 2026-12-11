import cv2, numpy as np
src=cv2.imread('/mnt/user-data/uploads/6b2b8f7b-image.png')
def cut(box,tol,seeds='tlrb',pocket=14,name=None):
    x0,y0,x1,y1=box; c=src[y0:y1,x0:x1].copy(); h,w=c.shape[:2]
    mask=np.zeros((h+2,w+2),np.uint8); fl=4|(255<<8)|cv2.FLOODFILL_MASK_ONLY
    pts=[]
    if 't' in seeds: pts+=[(x,0) for x in range(0,w,2)]
    if 'b' in seeds: pts+=[(x,h-1) for x in range(0,w,2)]
    if 'l' in seeds: pts+=[(0,y) for y in range(0,h,2)]
    if 'r' in seeds: pts+=[(w-1,y) for y in range(0,h,2)]
    for (x,y) in pts:
        if mask[y+1,x+1]==0: cv2.floodFill(c,mask,(x,y),0,(tol,)*3,(tol,)*3,fl)
    m=mask[1:-1,1:-1]; fg=(m==0).astype(np.uint8)
    if pocket:
        med=np.median(c[m>0].reshape(-1,3),axis=0)
        lab=cv2.cvtColor(c,cv2.COLOR_BGR2LAB).astype(np.float32)
        ml=cv2.cvtColor(med.reshape(1,1,3).astype(np.uint8),cv2.COLOR_BGR2LAB).astype(np.float32)[0,0]
        d=np.linalg.norm(lab-ml,axis=2); g=cv2.cvtColor(c,cv2.COLOR_BGR2GRAY).astype(np.float32)
        var=cv2.blur(g*g,(5,5))-cv2.blur(g,(5,5))**2
        pk=((d<pocket)&(var<40)).astype(np.uint8)
        k2,l2,s2,_=cv2.connectedComponentsWithStats(pk&fg,4)
        for j in range(1,k2):
            if s2[j,cv2.CC_STAT_AREA]>30: fg[l2==j]=0
    k,lab2,st,_=cv2.connectedComponentsWithStats(fg,8)
    if k>1:
        keep=np.zeros_like(fg); big=st[1:,cv2.CC_STAT_AREA].max()
        for j in range(1,k):
            if st[j,cv2.CC_STAT_AREA]>big*(0.15 if name.startswith("v") else 0.04): keep[lab2==j]=1
        fg=keep
    a=cv2.GaussianBlur(fg*255,(3,3),0)
    out=np.dstack([c,a]); cv2.imwrite(f'kael/{name}.png',out)
for i,b in enumerate([(50,405,205,740),(215,405,330,740),(335,405,460,740),(470,405,610,740)]): cut(b,6,name=f'v{i+1}')
cut((255,0,700,404),6,seeds='tr',pocket=12,name='bust')
for i,b in enumerate([(716,106,830,220),(712,296,826,406),(716,500,830,612),(698,702,812,826)]):
    x0,y0,x1,y1=b; cv2.imwrite(f'kael/i{i+1}.png',src[y0:y1,x0:x1])
