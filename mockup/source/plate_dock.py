import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
SRC='/home/user/mock/work/clean.png'
img=np.array(Image.open(SRC).convert('RGB')).astype(np.float32)/255
msk=cv2.imread('/home/user/mock/work/boatmask.png',0).astype(np.float32)/255
img=img[:,::-1].copy(); msk=msk[:,::-1].copy()
h0,w0=img.shape[:2]
# --- lettering on flipped hull
pil=Image.fromarray((img*255).astype(np.uint8))
font=ImageFont.truetype('/home/user/mock/fonts/PermanentMarker.ttf',96)
t='RENEGADE'; bb=font.getbbox(t); tw=bb[2]-bb[0]; th=bb[3]-bb[1]
L=Image.new('L',(tw+60,th+40),0); ImageDraw.Draw(L).text((30-bb[0],20-bb[1]),t,font=font,fill=255)
sh=0.2; L=L.transform(L.size,Image.AFFINE,(1,sh,-sh*L.size[1]/2,0,1,0),Image.BICUBIC)
s=236/tw; L=L.resize((int(L.size[0]*s),int(L.size[1]*s*1.05)),Image.LANCZOS)
# hull runs slightly downhill toward the bow (left) after flip: rotate a touch
L=L.rotate(-1.2,resample=Image.BICUBIC,expand=True).filter(ImageFilter.GaussianBlur(0.45))
pil.paste(Image.new('RGB',L.size,(16,20,22)),(267-int(30*s),638-int(20*s*1.05)),L.point(lambda v:int(v*0.93)))
# foredeck rail (lost when the marina was cut away)
d=ImageDraw.Draw(pil)
d.line([(284,583),(96,603)],fill=(206,210,214),width=3)
for x in (270,225,180,135):
    y=583+(284-x)*20/188
    d.line([(x,y),(x,613)],fill=(196,200,205),width=3)
img=np.array(pil).astype(np.float32)/255
mp=Image.fromarray((msk*255).astype(np.uint8)); dm=ImageDraw.Draw(mp)
dm.line([(284,583),(96,603)],fill=255,width=3)
for x in (270,225,180,135):
    y=583+(284-x)*20/188; dm.line([(x,y),(x,613)],fill=255,width=3)
msk=np.array(mp).astype(np.float32)/255
# feather mask
msk=cv2.GaussianBlur(msk,(0,0),0.8)
# --- canvas
OX,PADR,PADB=1500,200,700
W,H=w0+OX+PADR,h0+PADB
HY=742  # horizon row
ys=np.arange(H,dtype=np.float32)
def grad(stops,t):
    t=np.clip(t,0,1); out=np.zeros(t.shape+(3,),np.float32)
    for i in range(len(stops)-1):
        a,ca=stops[i]; b,cb=stops[i+1]
        m=(t>=a)&(t<=b); f=((t-a)/(b-a))[m][:,None]
        out[m]=np.array(ca)*(1-f)+np.array(cb)*f
    return out/255
sky=grad([(0,(46,74,112)),(0.5,(112,135,166)),(0.78,(196,178,182)),(0.9,(228,196,180)),(0.965,(214,190,182)),(1,(150,160,182))],ys/HY)
canvas=np.zeros((H,W,3),np.float32)
canvas[:]=sky[:,None,:]
# faint high cloud streaks in the warm band
rng=np.random.default_rng(7)
n=rng.standard_normal((H//8+1,W//60+1)).astype(np.float32)
n=cv2.resize(n,(W,H),interpolation=cv2.INTER_CUBIC); n=cv2.GaussianBlur(n,(0,0),18,9)
band=np.exp(-((ys-HY*0.80)/90)**2)[:,None]
canvas+= (n*0.03*band)[...,None]*np.array([1,0.9,0.85])
# --- water texture: seamless anisotropic FFT noise (ground plane) mixed with a touch of real harbor detail
N=2048
rng2=np.random.default_rng(11)
fy=np.fft.fftfreq(N)[:,None]; fx=np.fft.fftfreq(N)[None,:]
k=np.sqrt((fx*3.2)**2+(fy*1.0)**2)+1e-9   # waves longer across than deep
spec=np.exp(-((k-0.045)/0.025)**2)+0.35*np.exp(-((k-0.11)/0.05)**2)
spec[0,0]=0
hf=np.real(np.fft.ifft2(np.fft.fft2(rng2.standard_normal((N,N)))*spec)).astype(np.float32)
slope=np.roll(hf,-1,0)-np.roll(hf,1,0)   # facets toward/away from camera
tex=slope/slope.std()
tex=np.sign(tex)*np.abs(tex)**0.75
texb=cv2.GaussianBlur(tex,(0,0),2.5)
th_,tw_=tex.shape
yy,xx=np.mgrid[HY+1:H,0:W].astype(np.float32)
dd=yy-HY
cx=OX+540
u=((xx-cx)*260/dd)%tw_; v=(70000/dd)%th_
T=cv2.remap(tex,u.astype(np.float32),v.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
Tb=cv2.remap(texb,u.astype(np.float32),v.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
near=np.clip(dd/260,0,1)[...,None]
T=(Tb*(1-np.clip(dd/120,0,1))+T*np.clip(dd/120,0,1))
base=grad([(0,(176,174,186)),(0.03,(132,140,160)),(0.12,(84,104,128)),(0.4,(44,68,92)),(1,(26,44,62))],dd/ (H-HY))
amp=(0.01+0.045*np.clip(dd/200,0,1))[...,None]
water=base+T[...,None]*amp*np.array([0.9,1.0,1.1])
# sky glints on crests near horizon
water+=np.clip(T,1.2,None)[...,None]*0.02*(1-near)*np.array([1,0.9,0.85])
canvas[HY+1:]=water
canvas[HY-1:HY+2]=cv2.GaussianBlur(canvas[HY-3:HY+4],(1,5),0)[2:5]
# --- boat layer in canvas coords
boat=np.zeros((H,W,3),np.float32); a=np.zeros((H,W),np.float32)
boat[0:h0,OX:OX+w0]=img; a[0:h0,OX:OX+w0]=msk
# morning grade on the boat: warm, a little less hot
boat=np.clip(((boat-0.5)*1.08+0.5)*np.array([1.06,1.0,0.92])*1.02,0,1)
# --- reflection: mirror each column about its waterline
cols=np.where(a.max(0)>0.5)[0]
refl=np.zeros_like(boat); ra=np.zeros_like(a)
Tfull=np.zeros((H,W),np.float32); Tfull[HY+1:]=T
for x in cols:
    yb=np.where(a[:,x]>0.5)[0].max()
    k=np.arange(0,H-yb-1)
    src=yb-k; ok=src>=0
    k=k[ok]; src=src[ok]
    refl[yb+1+k,x]=boat[src,x]; ra[yb+1+k,x]=a[src,x]*np.exp(-k/190.0)
# ripple the reflection
dx=(Tfull*8.0).astype(np.float32); dy=np.zeros_like(dx)
gx,gy=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
refl=cv2.remap(refl,gx+dx,gy+dy*0,cv2.INTER_LINEAR); ra=cv2.remap(ra,gx+dx,gy,cv2.INTER_LINEAR)
refl=cv2.GaussianBlur(refl,(0,0),2.2,7); ra=cv2.GaussianBlur(ra,(0,0),2,8)
refl=refl*0.62+np.array([0.08,0.13,0.18])*0.38
ra=ra*0.9*(0.5+0.35*np.tanh(-Tfull))
canvas=canvas*(1-ra[...,None])+refl*ra[...,None]
# contact shadow under the hull
cs=np.zeros((H,W),np.float32)
for x in cols:
    yb=np.where(a[:,x]>0.5)[0].max(); cs[yb:yb+6,x]=1
cs=cv2.GaussianBlur(cs,(0,0),3)
canvas*= (1-0.35*cs)[...,None]
# composite boat
canvas=canvas*(1-a[...,None])+boat*a[...,None]
np.save('/home/user/mock/work/plate.npy',canvas.astype(np.float16))
Image.fromarray((np.clip(canvas,0,1)*255).astype(np.uint8)).save('/home/user/mock/work/plate.png')
Image.fromarray((np.clip(canvas,0,1)*255).astype(np.uint8)).resize((W//2,H//2)).save('/home/user/mock/work/plate_small.jpg',quality=90)
print(W,H)
