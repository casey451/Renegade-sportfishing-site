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
HY=605  # horizon row (chase-boat camera height, about gunwale level)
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
# --- San Diego seen from 7-8 miles offshore: faint hazy outline on the horizon
def smooth_noise(n, scale, seed):
    r=np.random.default_rng(seed).standard_normal(n//scale+3).astype(np.float32)
    return cv2.resize(r[None,:],(n,1),interpolation=cv2.INTER_CUBIC)[0]
X=np.arange(W,dtype=np.float32)
def sky_at(y): return sky[int(y)]
haze=np.array([150,152,172])/255
def fill_profile(h, mix, blur=0.9):
    lay=np.zeros((H,W),np.float32)
    for x in np.where(h>0.3)[0]:
        top=HY-h[x]; yi=int(np.floor(top))
        lay[yi+1:HY+1,x]=1; lay[yi,x]=1-(top-yi)
    lay=cv2.GaussianBlur(lay,(0,0),blur)
    col=sky[HY-30]*(1-mix)+haze*mix
    return lay,col
# far inland mountains (Laguna/Cuyamaca), very faint, whole width
hm=np.clip(11+6*smooth_noise(W,140,3)+3*smooth_noise(W,40,4),3,None)
# Point Loma ridge with the lighthouse at its south tip
hp=np.zeros(W,np.float32)
xs=np.array([600,760,980,1150,1260,1318,1340]); hs=np.array([4,15,27,25,16,4,0])
m=(X>=600)&(X<=1340); hp[m]=np.interp(X[m],xs,hs)+1.2*smooth_noise(W,25,5)[m]
hp[1286:1289]=np.maximum(hp[1286:1289],hp[1286:1289]+6)
# downtown towers beyond the bay, plus a low shoreline band
hc=np.zeros(W,np.float32)
m=(X>=1350)&(X<=1900); hc[m]=4.5+1.0*smooth_noise(W,30,6)[m]
rng3=np.random.default_rng(21)
for cxp,hh,ww in [(1402,14,7),(1412,22,6),(1421,31,5),(1430,19,8),(1441,27,6),(1450,35,4),(1458,24,7),(1468,17,9),(1480,29,5),(1489,20,7),(1501,12,10),(1515,9,12)]:
    hc[cxp:cxp+ww]=np.maximum(hc[cxp:cxp+ww],hh)
for h_,mix_ in ((hm,0.16),(hp,0.42),(hc,0.34)):
    lay,col=fill_profile(h_,mix_)
    canvas=canvas*(1-lay[...,None])+col*lay[...,None]
# glow sitting on the horizon
glow=np.exp(-((ys-HY+4)/7.0)**2)[:,None,None]*np.array([0.06,0.045,0.03])
canvas+=glow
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
amp=(0.014+0.062*np.clip(dd/220,0,1))[...,None]
water=base+T[...,None]*amp*np.array([0.9,1.0,1.1])
# sky glints on crests near horizon
water+=np.clip(T,1.2,None)[...,None]*0.02*(1-near)*np.array([1,0.9,0.85])
wb=[water]
for L in (7,17,35,61):
    k_=np.ones((1,L),np.float32)/L; wb.append(cv2.filter2D(water,-1,k_,borderType=cv2.BORDER_REFLECT))
lvl=np.clip(dd/700,0,1)*4
lo=np.floor(lvl).astype(int); fr=(lvl-lo)[...,None]; hi=np.minimum(lo+1,4)
wbs=np.stack(wb,0)
r_,c_=np.indices(lo.shape)
water=wbs[lo,r_,c_]*(1-fr)+wbs[hi,r_,c_]*fr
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
dx=(Tfull*14.0).astype(np.float32); dy=np.zeros_like(dx)
gx,gy=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
refl=cv2.remap(refl,gx+dx,gy+dy*0,cv2.INTER_LINEAR); ra=cv2.remap(ra,gx+dx,gy,cv2.INTER_LINEAR)
refl=cv2.GaussianBlur(refl,(0,0),2.2,7); ra=cv2.GaussianBlur(ra,(0,0),2,8)
refl=refl*0.62+np.array([0.08,0.13,0.18])*0.38
ra=ra*0.5*(0.5+0.35*np.tanh(-Tfull))
canvas=canvas*(1-ra[...,None])+refl*ra[...,None]
# contact shadow under the hull
cs=np.zeros((H,W),np.float32)
for x in cols:
    yb=np.where(a[:,x]>0.5)[0].max(); cs[yb:yb+6,x]=1
cs=cv2.GaussianBlur(cs,(0,0),3)
canvas*= (1-0.35*cs)[...,None]
# composite boat
canvas=canvas*(1-a[...,None])+boat*a[...,None]
# --- underway: bow wave, white water along the hull, wake at the stern
yb_of={}
for x in cols: yb_of[x]=np.where(a[:,x]>0.5)[0].max()
c0=min(cols); stem_x=max(cols, key=lambda x: (yb_of[x] if x<c0+120 else -1))
stem_y=yb_of[stem_x]
A=np.zeros((H,W),np.float32)
def blob(cx_,cy_,rx,ry,val):
    x0_,x1_=int(cx_-3*rx),int(cx_+3*rx)+1; y0_,y1_=int(cy_-3*ry),int(cy_+3*ry)+1
    x0_,y0_=max(x0_,0),max(y0_,0); x1_,y1_=min(x1_,W),min(y1_,H)
    if x1_<=x0_ or y1_<=y0_: return
    gy_,gx_=np.mgrid[y0_:y1_,x0_:x1_]
    g=val*np.exp(-((gx_-cx_)/rx)**2-((gy_-cy_)/ry)**2)
    A[y0_:y1_,x0_:x1_]=np.maximum(A[y0_:y1_,x0_:x1_],g)
# white water hugging the hull, tallest at the stem
for x in range(stem_x-30, max(cols)+1, 3):
    wl=yb_of.get(x, stem_y) if x>=stem_x else stem_y
    dxs=x-stem_x
    up=30*np.exp(-((dxs-15)/70)**2)+7*np.exp(-max(dxs,0)/320)+3+6*np.exp(-((dxs-560)/90)**2)
    inten=0.95*np.exp(-max(dxs,0)/700)+0.35
    blob(x, wl-up*0.35, 7, up*0.6+3, min(inten,1.0))
    blob(x, wl+5, 8, 6+10*np.exp(-max(dxs,0)/200), min(inten,1.0)*0.9)
# near-side bow wave arm running ahead and toward camera
for t in np.linspace(0,1,160):
    x=stem_x-20-t*430; y=stem_y+8+t*150+30*t*t
    blob(x,y,10+30*t,5+9*t,0.95*(1-t)**1.3)
# far-side arm, small, toward the horizon
for t in np.linspace(0,1,80):
    blob(stem_x-10-t*240, stem_y-4-t*24, 8+14*t, 3+3*t, 0.5*(1-t)**1.5)
# stern wake: prop wash and a diverging wave toward camera on the right
sx=max(cols); sy=yb_of[sx]
for t in np.linspace(0,1,140):
    blob(sx-60+t*320, sy+12+t*40, 30+40*t, 8+8*t, 0.9*(1-0.6*t))
    blob(sx-140+t*400, sy+30+t*230, 14+30*t, 5+8*t, 0.75*(1-t))
# break it up into foam
fn=np.random.default_rng(31).standard_normal((H,W)).astype(np.float32)
f1=cv2.GaussianBlur(fn,(0,0),7,2.2); f1/=f1.std()
f2=cv2.GaussianBlur(fn[::-1,::-1].copy(),(0,0),2.2,1.0); f2/=f2.std()
nz=0.65*f1+0.35*f2
F=np.clip((A*1.7+nz*0.45-0.75)/0.35,0,1)*np.clip(A*3,0,1)
F=cv2.GaussianBlur(F,(0,0),0.9)
# aerated water glow under and around the foam
aer=cv2.GaussianBlur(A,(0,0),14)
canvas=canvas+aer[...,None]*np.array([0.05,0.11,0.12])*(1-a[...,None]*0.7)
shade=np.clip(cv2.GaussianBlur(F,(0,0),3)-F,0,1)
foam_col=np.array([0.93,0.95,0.96])
canvas=canvas*(1-shade[...,None]*0.25)
canvas=canvas*(1-F[...,None])+(foam_col-0.08*nz[...,None].clip(-1,1)*np.array([0.5,0.3,0.1]))*F[...,None]
# a little spray mist at the bow
mist=cv2.GaussianBlur(np.where(np.arange(H)[:,None]<stem_y+10,A,0).astype(np.float32),(0,0),18)*0.22
canvas=canvas*(1-mist[...,None])+np.array([0.92,0.93,0.95])*mist[...,None]
print('stem',stem_x,stem_y,'stern',sx,sy)
np.save('/home/user/mock/work/plate.npy',canvas.astype(np.float16))
Image.fromarray((np.clip(canvas,0,1)*255).astype(np.uint8)).save('/home/user/mock/work/plate.png')
Image.fromarray((np.clip(canvas,0,1)*255).astype(np.uint8)).resize((W//2,H//2)).save('/home/user/mock/work/plate_small.jpg',quality=90)
print(W,H)
