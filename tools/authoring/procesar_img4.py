import numpy as np, json, sys, os
from PIL import Image
from scipy import ndimage as ndi
SRC=sys.argv[1] if len(sys.argv)>1 else 'img4/'
OUT=sys.argv[2] if len(sys.argv)>2 else 'build/img4/'
for d in ['explorers','mascots','premios','map','planets']: os.makedirs(OUT+d,exist_ok=True)

def cutout(path, center_hole=False):
    im=np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    mn=im.min(2); mx=im.max(2)
    cand=(mn>228)&((mx-mn)<28)
    lab,n=ndi.label(cand)
    H,W=cand.shape
    keep=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))
    if center_hole:
        # the largest component not touching the border near the image center (inside of the ring)
        c=lab[H//2-5:H//2+5, W//2-5:W//2+5].ravel()
        keep|=set(c[c>0].tolist())
    keep.discard(0)
    bg=np.isin(lab,list(keep))
    # soft edge: band around bg
    near=ndi.binary_dilation(bg,iterations=3)&~bg
    alpha=np.where(bg,0.0,1.0)
    a_soft=np.clip((255-mn)/(255-185),0,1)
    alpha=np.where(near,np.minimum(alpha,a_soft),alpha)
    alpha=ndi.gaussian_filter(alpha,0.6)
    alpha[bg & ~ndi.binary_dilation(~bg,iterations=1)]=0
    a=np.clip(alpha,1e-3,1)[...,None]
    rgb=np.clip((im-(1-a)*255)/a,0,255)
    rgba=np.dstack([rgb,alpha*255]).astype(np.uint8)
    return Image.fromarray(rgba,'RGBA')

def glow_cutout(path):
    src=Image.open(path).convert('RGB'); im=np.asarray(src).astype(np.float32)
    mn=im.min(2)
    obj=ndi.binary_fill_holes(ndi.binary_opening(mn<190,iterations=2))
    lab,n=ndi.label(obj); sizes=ndi.sum(obj,lab,range(1,n+1))
    obj=lab==(int(np.argmax(sizes))+1)
    obj=ndi.binary_fill_holes(ndi.binary_dilation(obj,iterations=2))
    a_glow=np.clip((255-mn)/255*2.2,0,1)
    alpha=np.where(obj,1.0,a_glow)
    alpha=np.maximum(alpha,ndi.gaussian_filter(obj.astype(float),1.0))
    a=np.clip(alpha,1e-3,1)[...,None]
    rgb=np.clip((im-(1-a)*255)/a,0,255)
    return Image.fromarray(np.dstack([rgb,alpha*255]).astype(np.uint8),'RGBA')

def tight(img,pad=4):
    a=np.asarray(img)[...,3]
    ys,xs=np.where(a>12)
    x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max()
    return img.crop((max(0,x0-pad),max(0,y0-pad),min(img.width,x1+pad+1),min(img.height,y1+pad+1)))

def resize_w(img,w):
    return img.resize((w,round(img.height*w/img.width)),Image.LANCZOS)

def save(img,path,q=86):
    img.save(path,'WEBP',quality=q,method=6)

meta={'explorers':{}, 'mascots':{}, 'premios':{}, 'ship':None}
for n in 'vega orion nova kai luna samir estela bruno alba izan yasmin teo'.split():
    body=resize_w(tight(cutout(SRC+n+'.jpeg')),440)
    save(body,OUT+f'explorers/{n}.webp')
    a=np.asarray(body)[...,3]; Hh=body.height
    ys,xs=np.where(a>12); top=ys.min()
    tr=np.where(a[top:top+int(Hh*.05)]>12)[1]; c0=int(np.median(tr))
    spans=[]
    for fr in np.linspace(.12,.22,11):
        r=np.where(a[top+int(Hh*fr)]>12)[0]
        segs=np.split(r,np.where(np.diff(r)>3)[0]+1)
        seg=min(segs,key=lambda g:0 if g[0]<=c0<=g[-1] else min(abs(g[0]-c0),abs(g[-1]-c0)))
        spans.append((seg[-1]-seg[0],(seg[0]+seg[-1])//2))
    spans.sort()
    hw,cx=spans[len(spans)//4]
    side=int(hw*1.75)
    y0=int(top-side*.05); x0=cx-side//2
    canvas=Image.new('RGBA',(body.width+2*side,body.height+2*side),(0,0,0,0)); canvas.paste(body,(side,side))
    face=canvas.crop((x0+side,y0+side,x0+2*side,y0+2*side)).resize((256,256),Image.LANCZOS)
    save(face,OUT+f'explorers/{n}-cara.webp')
    meta['explorers'][n]={'size':[body.width,body.height],'shoulder':[int(body.width*.25),int(Hh*.38)]}
# Lo que tiene brillos (propulsores, estrellas de antena, halos): el cuerpo opaco y el brillo semitransparente.
# Lunita no, porque es blanca y se volvería transparente.
GLOW={'astra','premio-estrella','premio-robot','chispa','cosmo','pulsar','cometa','polvo','galax','nebula'}
cut=lambda n: glow_cutout(SRC+n+'.jpeg') if n in GLOW else cutout(SRC+n+'.jpeg')
for n in 'chispa cosmo lunita pulsar cometa polvo galax astra nebula'.split():
    m=resize_w(tight(cut(n)),520); save(m,OUT+f'mascots/{n}.webp'); meta['mascots'][n]=m.size
for src,dst in [('premio-robot','robot'),('premio-estrella','estrella')]:
    m=resize_w(tight(cut(src)),300); save(m,OUT+f'premios/{dst}.webp'); meta['premios'][dst]=m.size
for s in 'lengua mates ciencias sociedad ingles'.split():
    m=resize_w(tight(cutout(SRC+f'medalla{s}.jpeg',center_hole=True),pad=2),520); save(m,OUT+f'premios/marco-{s}.webp'); meta['premios']['marco-'+s]=m.size
ship=resize_w(tight(cutout(SRC+'ship.jpeg')),640); save(ship,OUT+'map/nave.webp'); meta['ship']=ship.size
for src,dst,size in [('map','mapa-vertical',(1530,2720)),('map_h','mapa-horizontal',(2720,1530))]:
    save(Image.open(SRC+src+'.jpeg').convert('RGB').resize(size,Image.LANCZOS),OUT+f'map/{dst}.webp',80)
for s in 'lengua mates ciencias sociedad ingles tesoro'.split():
    save(Image.open(SRC+s+'.jpeg').convert('RGB').resize((1080,1920),Image.LANCZOS),OUT+f'planets/{s}.webp',80)
    save(Image.open(SRC+s+'_h.jpeg').convert('RGB').resize((1920,1080),Image.LANCZOS),OUT+f'planets/{s}-h.webp',80)
# icono: recortar el cuadrado redondeado y quitar las esquinas
ic=np.asarray(Image.open(SRC+'icono.jpeg').convert('RGB')).astype(int)
nonw=ic.min(2)<230; ys,xs=np.where(nonw)
x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max()
w=x1-x0; inset=int(w*.075)
icon=Image.open(SRC+'icono.jpeg').convert('RGB').crop((x0+inset,y0+inset,x1-inset,y1-inset)).resize((1024,1024),Image.LANCZOS)
icon.save(OUT+'icono-1024.png')
json.dump(meta,open(OUT+'meta.json','w'),indent=1)
print(json.dumps(meta))
