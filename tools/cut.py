import cv2, numpy as np, sys, os
from crop import B
src=cv2.imread('/mnt/user-data/uploads/2ba025f8-image.png')
os.makedirs('cut',exist_ok=True)
tol=int(sys.argv[1]) if len(sys.argv)>1 else 6
for n,(x0,y0,x1,y1) in B.items():
    c=src[y0:y1,x0:x1].copy()
    h,w=c.shape[:2]
    mask=np.zeros((h+2,w+2),np.uint8)
    flags=4|(255<<8)|cv2.FLOODFILL_MASK_ONLY
    for x in range(0,w,3):
        for y in (0,h-1):
            if mask[y+1,x+1]==0: cv2.floodFill(c,mask,(x,y),0,(tol,)*3,(tol,)*3,flags)
    for y in range(0,h,3):
        for x in (0,w-1):
            if mask[y+1,x+1]==0: cv2.floodFill(c,mask,(x,y),0,(tol,)*3,(tol,)*3,flags)
    m=mask[1:-1,1:-1]
    fg=(m==0).astype(np.uint8)
    fg[:4,:]=0
    # remove enclosed background pockets: pixels close to sampled bg colour with low texture
    bgpx=c[m>0].reshape(-1,3).astype(np.float32)
    med=np.median(bgpx,axis=0)
    lab=cv2.cvtColor(c,cv2.COLOR_BGR2LAB).astype(np.float32)
    medl=cv2.cvtColor(med.reshape(1,1,3).astype(np.uint8),cv2.COLOR_BGR2LAB).astype(np.float32)[0,0]
    d=np.linalg.norm(lab-medl,axis=2)
    gray=cv2.cvtColor(c,cv2.COLOR_BGR2GRAY).astype(np.float32)
    var=cv2.blur(gray*gray,(5,5))-cv2.blur(gray,(5,5))**2
    pocket=((d<int(sys.argv[2]) )&(var<40)).astype(np.uint8)
    k2,l2,s2,_=cv2.connectedComponentsWithStats(pocket&fg,4)
    for j in range(1,k2):
        if s2[j,cv2.CC_STAT_AREA]>25: fg[l2==j]=0
    # keep largest component
    k,lab,st,_=cv2.connectedComponentsWithStats(fg,8)
    if k>1:
        big=1+np.argmax(st[1:,cv2.CC_STAT_AREA]); fg=(lab==big).astype(np.uint8)
    fg=cv2.morphologyEx(fg,cv2.MORPH_OPEN,np.ones((2,2),np.uint8))
    a=cv2.GaussianBlur(fg*255,(3,3),0)
    out=np.dstack([c,a])
    cv2.imwrite(f'cut/{n}.png',out)
