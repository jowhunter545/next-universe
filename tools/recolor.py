import cv2,numpy as np,glob,os,sys,json
# target hue (degrees) per hero, grouped by role
TGT={'Dargan':0,'Bombo':24,'Toran':45,'Kael':68,'Biozen':95,'Mira':125,'Nyx':150,'Umbrix':175,'Veyra':195,'Riven':218,'Kairo':240,'Elys':262,'Azhara':284,'Graviss':306,'Rinael':330}
def srchue(im):
    bgr=im[:,:,:3];a=im[:,:,3] if im.shape[2]==4 else np.full(bgr.shape[:2],255,np.uint8)
    h=cv2.cvtColor(bgr,cv2.COLOR_BGR2HSV_FULL).astype(np.float32);H=h[...,0]*360/256;S=h[...,1]/255;V=h[...,2]/255
    m=(a>128)&(S>.35)&(V>.25)&~((H>5)&(H<38)&(S<.6)&(V>.5))
    hist,_=np.histogram(H[m],bins=36,range=(0,360));hist=np.convolve(np.r_[hist[-2:],hist,hist[:2]],np.ones(5),'valid')
    return (np.argmax(hist)*10+5)%360
def recolor(path,src,tgt,out,width=38,smin=.22):
    im=cv2.imread(path,cv2.IMREAD_UNCHANGED);bgr=im[:,:,:3]
    hsv=cv2.cvtColor(bgr,cv2.COLOR_BGR2HSV_FULL).astype(np.float32);H=hsv[...,0]*360/256;S=hsv[...,1]/255;V=hsv[...,2]/255
    d=(H-src+180)%360-180
    w=np.clip(1-(np.abs(d)-width*.6)/(width*.4),0,1)*np.clip((S-smin)/.12,0,1)
    if src<45 or src>340: w*=~((H>8)&(H<40)&(S<.6)&(V>.55))  # protect skin when source is red/orange
    H2=(H+((tgt-src+180)%360-180)*w)%360
    hsv[...,0]=H2*256/360;res=cv2.cvtColor(np.clip(hsv,0,255).astype(np.uint8),cv2.COLOR_HSV2BGR_FULL)
    im[:,:,:3]=res;cv2.imwrite(out,im)
src={}
for n in TGT:
    im=cv2.imread(f'ch_orig/{n}/v1.webp',cv2.IMREAD_UNCHANGED);src[n]=srchue(im)
print(src)
json.dump(src,open('/home/claude/srchue.json','w'))
