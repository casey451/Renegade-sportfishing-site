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
for h_,mix_ in ((hm,0.2),(hp,0.56),(hc,0.5)):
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
# --- underway: foam and waves built on the real water plane (feet), so perspective is right
yb_of={}
for x in cols: yb_of[x]=np.where(a[:,x]>0.5)[0].max()
c0=min(cols); stem_x=max(cols, key=lambda x: (yb_of[x] if x<c0+120 else -1))
stem_y=yb_of[stem_x]; sx=max(cols); sy=yb_of[sx]
HC,FOC=8.0,3467.0            # camera height (ft) and focal length (px), solved from a 55 ft waterline
def world(x,y):
    d_=np.maximum(y-HY,1.0); return (x-cx)*HC/d_, FOC*HC/d_
Xs,Zs=world(stem_x,stem_y); Xt,Zt=world(sx,sy)
hv=np.array([Xs-Xt,Zs-Zt]); LWL=np.hypot(*hv); hv/=LWL
nv=np.array([hv[1],-hv[0]])
if nv[1]>0: nv=-nv               # point toward the camera (near side)
Xw,Zw=world(xx,yy)
s=-((Xw-Xs)*hv[0]+(Zw-Zs)*hv[1])   # feet aft of the stem
t=(Xw-Xs)*nv[0]+(Zw-Zs)*nv[1]      # feet out from the near waterline
print('LWL ft',round(LWL,1))
# foam noise sampled in boat coordinates, streaked along the flow
rn=np.random.default_rng(41)
def tex_(sig_s,sig_t,seed,shape=(1024,4096)):
    z=np.random.default_rng(seed).standard_normal(shape).astype(np.float32)
    z=cv2.GaussianBlur(z,(0,0),sig_s,sig_t); return z/z.std()
n1=tex_(9,2.2,51); n2=tex_(3,1.2,52); n3=tex_(1.4,1.0,53)
def samp(tx,ks,kt,ox=0,oy=0):
    return cv2.remap(tx,((s*ks+ox)%tx.shape[1]).astype(np.float32),((t*kt+oy)%tx.shape[0]).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
N=0.55*samp(n1,14,26)+0.3*samp(n2,14,26,300,90)+0.15*samp(n3,14,26,900,400)
g=lambda z,c,w: np.exp(-((z-c)/w)**2)
pos=lambda z: np.clip(z,0,None)
# coverage fields
cov=np.zeros_like(s)
# 1 bow white water piled against the stem and hugging the forward hull
cov=np.maximum(cov,(t>-1)*g(t,0.8,2.2+2.0*g(s,6,8))*np.clip((s+1.5)/2,0,1)*np.exp(-pos(s-6)/16)*1.15)
# 2 bow wave crest peeling off at the Kelvin angle, breaking for its first ~25 ft
tc=np.where(s>6,0.40*(s-6)+1.6,1.6)
crest=g(t,tc,1.1+0.05*pos(s-6))
cov=np.maximum(cov,crest*np.clip((s-2)/4,0,1)*np.exp(-pos(s-8)/13)*1.05)
# 3 lace streaming aft along the whole near side
cov=np.maximum(cov,(t>-1)*g(t,0.6,1.1+0.02*pos(s))*(s>0.5)*(s<LWL+4)*0.85*(0.8+0.2*g(s,LWL*0.92,8)))
# 4 stern quarter wave breaking near the transom
cov=np.maximum(cov,g(t,1.6+0.25*pos(s-LWL*0.85),1.5)*g(s,LWL*0.98,7)*0.9)
# 5 prop wash behind the transom, on the centerline
tcl=-9.0
pw=g(t,tcl,3.0+0.14*pos(s-LWL))*(s>LWL-3)*np.exp(-pos(s-LWL)/90)*np.clip(0.5+0.5*samp(n1,6,10,333,77),0,1)
cov=np.maximum(cov,pw*1.1)
# 6 stern wave arm and a fading bow-wave line beyond the breaking part
arm=g(t,tc,1.6+0.06*pos(s-6))*(s>30)*np.exp(-pos(s-30)/70)*0.45
cov=np.maximum(cov,arm)
sarm_t=tcl+0.354*pos(s-LWL*0.8)+5
cov=np.maximum(cov,g(t,sarm_t,1.8+0.05*pos(s-LWL))*(s>LWL)*np.exp(-pos(s-LWL)/120)*0.6)
F=np.clip((cov*1.45+N*0.42-0.62)/0.30,0,1)*np.clip(cov*2.5,0,1)
F*=np.clip((dd-2)/6,0,1)
# foam height (ft): the bow mound, the breaking crest, lace, quarter wave, wash
Hf=(2.0*g(s,4.5,6.5)*g(t,0.6,2.0)*(s>-1.0)
    +0.75*crest*np.exp(-pos(s-6)/11)*(s>3)
    +0.5*g(t,0.4,1.3)*(s>0.5)*(s<LWL+3)
    +0.45*g(t,1.6+0.25*pos(s-LWL*0.85),1.5)*g(s,LWL*0.97,6)
    +0.28*pw)
N2=0.55*samp(n2,14,26,1500,200)+0.45*samp(n1,14,26,700,300)
Hf=Hf*np.clip(0.62+0.38*N2,0.2,1.2)*np.clip((F-0.12)/0.45,0,1)**0.8
pxft=FOC/(Zw+1e-3)
hp=cv2.GaussianBlur((Hf*pxft).astype(np.float32),(0,0),2.2,0.5)
nzs=np.random.default_rng(77).standard_normal(hp.shape).astype(np.float32)
nzs=cv2.GaussianBlur(nzs,(0,0),1.6,3.0); nzs/=nzs.std()
hp=hp*np.clip(1+0.28*nzs,0.4,1.6)
# water shaping: trough amidships, smooth ridges of the bow and stern waves
ridge=0.07*g(t,tc+1.2,2.0+0.08*pos(s-6))*(s>4)*np.exp(-pos(s-6)/90)-0.045*g(t,tc+3.8,2.4)*(s>4)*np.exp(-pos(s-6)/90)
ridge+=0.05*g(t,sarm_t+1,2.6)*(s>LWL-5)*np.exp(-pos(s-LWL)/140)
ridge-=0.05*g(t,2.5,3.5)*g(s,LWL*0.45,10)
aer=cv2.GaussianBlur(np.clip(cov,0,1),(0,0),6)*np.clip(dd/40,0,1)
wpart=canvas[HY+1:]
wpart=wpart*(1+ridge[...,None])+aer[...,None]*np.array([0.06,0.13,0.14])
sh=np.clip(cv2.GaussianBlur(F,(0,0),2.5)-F,0,1)
wpart=wpart*(1-0.28*sh[...,None])
fcol=np.array([0.90,0.93,0.95])+0.05*np.clip(N,-1,1)[...,None]*np.array([1,1,0.9])
fcol=fcol-0.10*(1-np.clip(cov,0,1))[...,None]*np.array([1,0.6,0.3])
wpart=wpart*(1-F[...,None])+fcol*F[...,None]
canvas[HY+1:]=wpart
# extrude foam upward in screen space (camera sits low, so white water reads as height)
def extrude(sel):
    hh=np.where(sel,hp,0); Hh=hh.shape[0]
    cov_=np.zeros_like(hh); tone=np.zeros_like(hh)
    for k in range(0,int(hh.max())+1):
        m=hh[k:]>k
        if not m.any(): continue
        tgt=cov_[:Hh-k]; tg2=tone[:Hh-k]
        tgt[m]=1; tg2[m]=(k/np.maximum(hh[k:],1))[m]
    return cov_,tone
near_sel=t>-0.5
EX={}
for nm,sel in (('far',~near_sel),('near',near_sel)):
    c_,tn=extrude(sel)
    full=np.zeros((H,W),np.float32); ful2=np.zeros((H,W),np.float32)
    full[HY+1:]=c_; ful2[HY+1:]=tn
    full=cv2.GaussianBlur(full,(0,0),0.8)
    ful2=cv2.GaussianBlur(ful2,(0,0),2.5,3.5)
    EX[nm]=(full,ful2)
nzc=np.random.default_rng(61).standard_normal((H,W)).astype(np.float32)
nzc=cv2.GaussianBlur(nzc,(0,0),3.5,2.0); nzc/=nzc.std()
def paint(cv_,nm):
    c_,tn=EX[nm]
    col=np.array([0.83,0.87,0.90])+(tn[...,None]**0.8)*np.array([0.09,0.07,0.06])+0.035*np.clip(nzc,-1,1)[...,None]
    al=np.clip(c_*1.05,0,1)*(1-0.3*np.clip((tn-0.75)/0.25,0,1))
    return cv_*(1-al[...,None])+col*al[...,None]
canvas=paint(canvas,'far')
# composite boat
canvas=canvas*(1-a[...,None])+boat*a[...,None]
canvas=paint(canvas,'near')
sp=np.zeros((H,W),np.float32)
for k_ in range(26):
    yy_=stem_y-4-k_*1.9; xx_=stem_x-6-k_*0.9+np.sin(k_*1.3)*2
    cv2.circle(sp,(int(xx_),int(yy_)),int(9-k_*0.22),1.0-k_/30,-1)
sp=cv2.GaussianBlur(sp,(0,0),3.5)
spn=np.clip((sp*1.4+nzc*0.35-0.45)/0.35,0,1)*np.clip(sp*4,0,1)
canvas=canvas*(1-spn[...,None]*0.9)+np.array([0.90,0.92,0.94])*spn[...,None]*0.9
# fine spray haze at the stem
mist=np.zeros((H,W),np.float32)
cv2.ellipse(mist,(int(stem_x+40),int(stem_y-30)),(110,55),0,0,360,1,-1)
mist=cv2.GaussianBlur(mist,(0,0),30)*0.16
canvas=canvas*(1-mist[...,None])+np.array([0.92,0.93,0.95])*mist[...,None]
print('stem',stem_x,stem_y,'stern',sx,sy)
np.save('/home/user/mock/work/plate.npy',canvas.astype(np.float16))
Image.fromarray((np.clip(canvas,0,1)*255).astype(np.uint8)).save('/home/user/mock/work/plate.png')
Image.fromarray((np.clip(canvas,0,1)*255).astype(np.uint8)).resize((W//2,H//2)).save('/home/user/mock/work/plate_small.jpg',quality=90)
print(W,H)
