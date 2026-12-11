import sys; sys.path.insert(0,'/home/claude/game')
import cv2, numpy as np, os, shutil
from boxes import BX
BX['Graviss']['bust']=(340,0,830,400); BX['Riven']['bust']=(270,0,710,445)
TOP={'Veyra':445,'Biozen':410,'Rinael':440,'Dargan':428,'Kairo':466,'Azhara':466,'Bombo':495,'Graviss':400,'Umbrix':405,'Riven':440,'Elys':436,'Mira':462,'Toran':450,'Nyx':445}
BUSTBOT={}
for k,v in TOP.items():
    a,b,c,d=BX[k]['strip'];BUSTBOT[k]=b;BX[k]['strip']=(a,v,c,d)
def cutmask(c,tol,seeds,pocket=13):
    h,w=c.shape[:2];mask=np.zeros((h+2,w+2),np.uint8);fl=4|(255<<8)|cv2.FLOODFILL_MASK_ONLY;pts=[]
    if 't' in seeds: pts+=[(x,0) for x in range(0,w,2)]
    if 'b' in seeds: pts+=[(x,h-1) for x in range(0,w,2)]
    if 'l' in seeds: pts+=[(0,y) for y in range(0,h,2)]
    if 'r' in seeds: pts+=[(w-1,y) for y in range(0,h,2)]
    for (x,y) in pts:
        if mask[y+1,x+1]==0: cv2.floodFill(c,mask,(x,y),0,(tol,)*3,(tol,)*3,fl)
    m=mask[1:-1,1:-1];fg=(m==0).astype(np.uint8)
    if pocket and (m>0).sum()>100:
        med=np.median(c[m>0].reshape(-1,3),axis=0)
        lab=cv2.cvtColor(c,cv2.COLOR_BGR2LAB).astype(np.float32)
        ml=cv2.cvtColor(med.reshape(1,1,3).astype(np.uint8),cv2.COLOR_BGR2LAB).astype(np.float32)[0,0]
        d=np.linalg.norm(lab-ml,axis=2);g=cv2.cvtColor(c,cv2.COLOR_BGR2GRAY).astype(np.float32)
        var=cv2.blur(g*g,(5,5))-cv2.blur(g,(5,5))**2
        pk=((d<pocket)&(var<40)).astype(np.uint8)
        k2,l2,s2,_=cv2.connectedComponentsWithStats(pk&fg,4)
        for j in range(1,k2):
            if s2[j,cv2.CC_STAT_AREA]>30: fg[l2==j]=0
    return fg
def save(c,fg,path,bbox=True):
    a=cv2.GaussianBlur(fg*255,(3,3),0);out=np.dstack([c,a])
    if bbox:
        ys,xs=np.where(fg>0);out=out[ys.min():ys.max()+1,xs.min():xs.max()+1]
    cv2.imwrite(path,out)
names=sys.argv[1].split(',') if len(sys.argv)>1 else list(BX)
for n in names:
    if n=='Kael': continue
    src=cv2.imread(f'src/{n}.png');b=BX[n];d=f'ch/{n}';os.makedirs(d,exist_ok=True)
    x0,y0,x1,y1=b['strip'];c=src[y0:y1,x0:x1].copy()
    h,w=c.shape[:2]
    e=cv2.Canny(cv2.cvtColor(c,cv2.COLOR_BGR2GRAY),60,140)
    prof=e[int(h*.25):int(h*.80)].sum(0)/255
    prof=np.convolve(prof,np.ones(5)/5,'same')
    on=prof>2;segs=[];i=0
    while i<w:
        if on[i]:
            j=i
            while j<w and (on[j] or (j+6<w and on[j:j+6].any())): j+=1
            if j-i>40: segs.append((i,j))
            i=j
        else: i+=1
    NV={'Veyra':3,'Rinael':3,'Dargan':3,'Bombo':3}.get(n,4)
    while len(segs)<NV:
        k_=max(range(len(segs)),key=lambda q:segs[q][1]-segs[q][0]);sa,sb=segs[k_];L=sb-sa
        sub=prof[sa+int(L*.25):sb-int(L*.25)];cut=sa+int(L*.25)+int(np.argmin(sub))
        segs[k_:k_+1]=[(sa,cut-1),(cut+1,sb)]
    # seeds: borders + gap columns
    mask=np.zeros((h+2,w+2),np.uint8);fl=4|(255<<8)|cv2.FLOODFILL_MASK_ONLY
    gapcols=[x for x in range(w) if not any(sa-2<=x<sb+2 for sa,sb in segs)]
    pts=[(x,0) for x in range(0,w,2)]+[(x,h-1) for x in range(0,w,2)]+[(0,y) for y in range(0,h,2)]+[(w-1,y) for y in range(0,h,2)]
    pts+=[(x,y) for x in gapcols[::3] for y in range(int(h*.1),int(h*.85),6)]
    for (x,y) in pts:
        if mask[y+1,x+1]==0: cv2.floodFill(c,mask,(x,y),0,(6,)*3,(6,)*3,fl)
    m=mask[1:-1,1:-1];fg=(m==0).astype(np.uint8)
    med=np.median(c[m>0].reshape(-1,3),axis=0)
    lab_=cv2.cvtColor(c,cv2.COLOR_BGR2LAB).astype(np.float32)
    g_=cv2.cvtColor(c,cv2.COLOR_BGR2GRAY).astype(np.float32);var_=cv2.blur(g_*g_,(5,5))-cv2.blur(g_,(5,5))**2
    # local bg colour: sample bg pixels per row band for gradient panels
    bgc=np.zeros_like(lab_)
    for y in range(h):
        rowbg=lab_[y][m[y]>0]
        bgc[y]=rowbg.mean(0) if len(rowbg)>5 else (bgc[y-1][0] if y else lab_[y].mean(0))
    dd=np.linalg.norm(lab_-bgc,axis=2)
    pk=((dd<9)&(var_<30)).astype(np.uint8)
    k2,l2,s2,_=cv2.connectedComponentsWithStats(pk&fg,4)
    for j in range(1,k2):
        if s2[j,cv2.CC_STAT_AREA]>60: fg[l2==j]=0
    figs=segs
    for q,(sa,sb) in enumerate(segs[:4]):
        f=np.zeros_like(fg);f[:,sa:sb]=fg[:,sa:sb]
        k,lab,st,_=cv2.connectedComponentsWithStats(f,8)
        if k>1:
            big=st[1:,cv2.CC_STAT_AREA].max();g=np.zeros_like(f)
            for j in range(1,k):
                a_=st[j,cv2.CC_STAT_AREA]
                if a_==big or (a_>big*.05 and st[j,cv2.CC_STAT_TOP]>h*.06): g[lab==j]=1
            f=g
        cols=np.where(f[int(h*.3):].sum(0)>0)[0]
        if len(cols):
            cxm=int(np.median(np.repeat(np.arange(f.shape[1]),f[int(h*.3):].sum(0).astype(np.int64))));half=int((sb-sa)*.2)
            band=int(h*.16);f[:band,:max(0,cxm-half)]=0;f[:band,cxm+half:]=0
            k3,l3,s3,_=cv2.connectedComponentsWithStats(f,8)
            if k3>1:
                bg_=s3[1:,cv2.CC_STAT_AREA].max();f=np.isin(l3,[j for j in range(1,k3) if s3[j,cv2.CC_STAT_AREA]>bg_*.05]).astype(np.uint8)
        save(c,f,f'{d}/v{q+1}.png')
    print(n,'views',len(figs))
    bx0,by0,bx1,by1=b['bust'];by1=min(by1,BUSTBOT[n]+8);c=src[by0:by1,bx0:bx1].copy()
    fg=cutmask(c,6,'tr',0)
    k,lab,st,_=cv2.connectedComponentsWithStats(fg,8);big=st[1:,cv2.CC_STAT_AREA].max()
    keep=np.zeros_like(fg)
    for j in range(1,k):
        if st[j,cv2.CC_STAT_AREA]>big*0.15: keep[lab==j]=1
    save(c,keep,f'{d}/b.png',bbox=False)
    for i,(a,bq,cq,dq) in enumerate(b['ic']):
        cv2.imwrite(f'{d}/i{i+1}.png',src[bq+3:dq-3,a+3:cq-3])
