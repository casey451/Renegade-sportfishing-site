import numpy as np, cv2
from PIL import Image, ImageDraw
im=np.array(Image.open('/home/user/mock/work/clean.png').convert('RGB')).astype(np.int16)
H,W=im.shape[:2]
poly=[(36,662),(245,655),(245,470),(300,466),(300,375),(405,372),(408,368),(450,355),(525,340),(680,341),(697,356),(706,385),(716,410),(732,436),(734,447),(742,505),(776,514),(786,560),(797,618),(1000,613),(1003,624),(992,650),(975,730),(955,800),(942,856),(800,852),(600,843),(300,826),(50,792),(36,786)]
m=Image.new('L',(W,H),0); ImageDraw.Draw(m).polygon(poly,fill=255)
m=np.array(m)
# mast key above house
sky=cv2.medianBlur(im.astype(np.uint8),45).astype(np.int16)
reg=np.zeros((H,W),bool); reg[0:372,400:700]=True; reg[0:345,520:700]=True; reg[330:470,275:300]=True
d=np.sqrt(((im-sky)**2).sum(2))
mast=(d>34)&reg
mast=cv2.morphologyEx(mast.astype(np.uint8)*255,cv2.MORPH_OPEN,np.ones((2,2),np.uint8))
m=np.maximum(m,mast)
R,G,B=im[...,0],im[...,1],im[...,2]
skyish=(R>55)&(R<100)&(G>100)&(G<145)&(B>145)&(B<195)&(B-R>60)
skyish[520:]=False
skyish=cv2.morphologyEx(skyish.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8))>0
m[skyish]=0
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))
cv2.imwrite('/home/user/mock/work/boatmask.png',m)
vis=im.copy().astype(np.uint8); vis[m==0]=(vis[m==0]*0.2).astype(np.uint8)
Image.fromarray(vis).resize((540,696)).save('/home/user/mock/work/maskvis.jpg')
