import json,math,random,os,sys
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageEnhance,ImageOps,ImageChops
W,H=1280,720
IMP='/workspace/Jonesy_Files/fonts/Impact.ttf';LIL='/workspace/novena_site_update_20261202/fonts/LilitaOne-Regular.ttf'
def S(k):return Image.open('src/%s.jpg'%k).convert('RGB')
def cover(im,w,h,c=(.5,.5)):return ImageOps.fit(im,(w,h),Image.LANCZOS,centering=c)
def shadow(layer,off=(10,14),blur=14,op=150):
    a=layer.split()[3].filter(ImageFilter.GaussianBlur(blur)).point(lambda v:v*op//255)
    s=Image.new('RGBA',layer.size,(0,0,0,0));s.putalpha(a);return s
def paste_with_shadow(C,layer,xy,**k):
    s=shadow(layer,**k);C.alpha_composite(s,(xy[0]+10,xy[1]+14)) if True else None;C.alpha_composite(layer,xy)
def place(C,layer,cx,cy,rot=0):
    if rot:layer=layer.rotate(rot,resample=Image.BICUBIC,expand=True)
    xy=(int(cx-layer.width/2),int(cy-layer.height/2))
    sh=shadow(layer);
    tmp=Image.new('RGBA',C.size,(0,0,0,0));tmp.alpha_composite(sh,(max(xy[0]+10,-sh.width+1) if xy[0]+10>-sh.width else 0,xy[1]+14)) if False else None
    C.alpha_composite(sh,(xy[0]+10,xy[1]+14)) if (xy[0]+10<W and xy[1]+14<H and xy[0]+10+sh.width>0) else None
    C.alpha_composite(layer,(xy[0],xy[1])) if True else None
def safe_alpha(C,layer,x,y):
    # alpha_composite that tolerates negative offsets / overflow
    bg=Image.new('RGBA',C.size,(0,0,0,0));bg.paste(layer,(x,y),layer);C.alpha_composite(bg)
def put(C,layer,cx,cy,rot=0):
    if rot:layer=layer.rotate(rot,resample=Image.BICUBIC,expand=True)
    x,y=int(cx-layer.width/2),int(cy-layer.height/2)
    safe_alpha(C,shadow(layer),x+10,y+14);safe_alpha(C,layer,x,y)
def panel(k,w,h,c=(.5,.4),border=(176,138,52),box=None):
    src=S(k)
    if box:
        a,b=src.size;src=src.crop((int(a*box[0]),int(b*box[1]),int(a*box[2]),int(b*box[3])))
    im=cover(src,w,h,c).convert('RGBA');im=ImageOps.expand(im,6,border+(255,));im=ImageOps.expand(im,3,(28,18,8,255));return im
def bg(k,tint,c=(.5,.5)):
    im=cover(S(k),W,H,c);im=ImageEnhance.Contrast(im).enhance(1.25);im=ImageEnhance.Color(im).enhance(1.35);im=ImageEnhance.Brightness(im).enhance(.62)
    ov=Image.new('RGB',(W,H),tint);im=Image.blend(im,ImageChops.multiply(im,ov),.35)
    # vignette
    v=Image.new('L',(W,H),0);d=ImageDraw.Draw(v);d.ellipse((-200,-150,W+200,H+150),fill=255);v=v.filter(ImageFilter.GaussianBlur(120))
    return Image.composite(im,Image.new('RGB',(W,H),(6,4,4)),v).convert('RGBA')
def rays(C,cx,cy,col,n=22,alpha=46,rot=0):
    O=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(O);R=1700
    for i in range(n):
        a0=rot+i*360/n;a1=a0+180/n
        d.polygon([(cx,cy),(cx+R*math.cos(math.radians(a0)),cy+R*math.sin(math.radians(a0))),(cx+R*math.cos(math.radians(a1)),cy+R*math.sin(math.radians(a1)))],fill=col+(alpha,))
    C.alpha_composite(O)
def glow(C,cx,cy,r,col,a=120):
    O=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(O);d.ellipse((cx-r,cy-r,cx+r,cy+r),fill=col+(a,));C.alpha_composite(O.filter(ImageFilter.GaussianBlur(r//2)))
def halftone(C,corner,col):
    O=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(O);bw,bh=330,220
    x0=0 if 'l' in corner else W-bw;y0=0 if 't' in corner else H-bh
    for y in range(0,bh,12):
        for x in range((y//12%2)*6,bw,12):
            f=(1-(x/bw if 'l' in corner else 1-x/bw))*(1-(y/bh if 't' in corner else 1-y/bh));r=5.2*max(0,f)
            if r>.6:d.ellipse((x0+x-r,y0+y-r,x0+x+r,y0+y+r),fill=col+(95,))
    C.alpha_composite(O)
def rope(C,p0,pc,p1,n=26,gold=(212,170,60)):
    d=ImageDraw.Draw(C);pts=[]
    for i in range(n+1):
        t=i/n;x=(1-t)**2*p0[0]+2*(1-t)*t*pc[0]+t*t*p1[0];y=(1-t)**2*p0[1]+2*(1-t)*t*pc[1]+t*t*p1[1];pts.append((x,y))
    d.line(pts,fill=gold+(255,),width=3)
    for i,(x,y) in enumerate(pts):
        r=13 if i%5==0 else 9;d.ellipse((x-r-1,y-r-1,x+r+1,y+r+1),fill=(20,12,6,255));d.ellipse((x-r,y-r,x+r,y+r),fill=(58,34,18,255));d.ellipse((x-r*.55,y-r*.6,x-r*.1,y-r*.15),fill=(214,170,92,255))
def title(C,lines,xy,sizes,cols,anchor='l'):
    d=ImageDraw.Draw(C);x,y=xy
    for t,sz,c in zip(lines,sizes,cols):
        f=ImageFont.truetype(IMP,sz);w=d.textlength(t,font=f)
        xx=x if anchor=='l' else x-w
        d.text((xx,y),t,font=f,fill=c,stroke_width=max(5,sz//9),stroke_fill=(0,0,0));y+=int(sz*1.08)
def bubble(C,text,xy,tail='l'):
    f=ImageFont.truetype(LIL,34);d=ImageDraw.Draw(C);tw=d.textlength(text,font=f);w,h=int(tw+70),72;x,y=xy
    L=Image.new('RGBA',(w+20,h+20),(0,0,0,0));ld=ImageDraw.Draw(L)
    ld.rounded_rectangle((8,12,w+8,h+12),30,fill=(0,0,0,150))
    ld.rounded_rectangle((0,0,w,h),30,fill=(20,48,108,255),outline=(214,170,60,255),width=4)
    ld.text((35,16),text,font=f,fill=(255,255,255,255));safe_alpha(C,L,x,y)
def cut(k,h):
    im=Image.open('cut/%s.png'%k);bb=im.split()[3].point(lambda v:255 if v>20 else 0).getbbox();im=im.crop(bb);return im.resize((int(im.width*h/im.height),h),Image.LANCZOS)
def vignette_oval(k,box,h):
    im=S(k);W0,H0=im.size;c=im.crop((int(W0*box[0]),int(H0*box[1]),int(W0*box[2]),int(H0*box[3]))).convert('RGBA')
    m=Image.new('L',c.size,0);ImageDraw.Draw(m).ellipse((6,6,c.width-6,c.height-6),fill=255);m=m.filter(ImageFilter.GaussianBlur(c.width//14));c.putalpha(m)
    return c.resize((int(c.width*h/c.height),h),Image.LANCZOS)

PAGES=json.load(open('pages.json'))
out='out';os.makedirs(out,exist_ok=True)
for p in PAGES:
    if len(sys.argv)>1 and p['date'] not in sys.argv[1:]:continue
    C=bg(p['bg'],tuple(p['tint']),tuple(p.get('bgc',(.5,.5))))
    hx,hy=p['hero_xy'];rays(C,hx,hy-60,tuple(p['ray']),rot=p.get('rot',0));glow(C,hx,hy,330,tuple(p['ray']),90)
    halftone(C,p['half'],tuple(p['ray']))
    rope(C,*p['rope'])
    for q in p['panels']:
        put(C,panel(q['k'],q['w'],q['h'],tuple(q.get('c',(.5,.4))),box=q.get('box')),q['x'],q['y'],q['rot'])
    h=p['hero']
    if h['mode']=='cut':L=cut(h['k'],h['h'])
    elif h['mode']=='oval':L=vignette_oval(h['k'],h['box'],h['h'])
    L=L.convert('RGBA')
    if h.get('sepia'):
        rgb=ImageChops.multiply(L.convert('RGB'),Image.new('RGB',L.size,(226,190,140)));L=Image.merge('RGBA',(*rgb.split(),L.split()[3]))
    put(C,L,hx,hy,h.get('rot',0))
    t=p['title'];title(C,t['lines'],t['xy'],t['sizes'],[tuple(c) for c in t['cols']],t.get('anchor','l'))
    bubble(C,p['caption'],tuple(p['bubble']))
    C.convert('RGB').save('%s/%s.jpg'%(out,p['date']),quality=86,optimize=True);print(p['date'],os.path.getsize('%s/%s.jpg'%(out,p['date']))//1024,'KB')
