# Har dukaan ka QR review sticker (A6, 300dpi = 1240x1748) -> print/stickers/<slug>.jpg + print/stickers/sab-stickers.pdf
# Chalao: python3 scripts/status/make_sticker.py  (repo root se)
import os, re, glob, math, yaml, qrcode
from PIL import Image, ImageDraw, ImageFont, ImageOps
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
F=os.path.join(R,'scripts/status/NotoSansDevanagari.ttf')
LOGO=os.path.join(R,'assets/img/logo-badge.jpg')
OUT=os.path.join(R,'print/stickers');os.makedirs(OUT,exist_ok=True)
G=(31,91,46);V=(217,68,42);M=(245,176,40);C=(253,246,231);W=(255,255,255)
WD,HT=1240,1748
def font(s):
    f=ImageFont.truetype(F,s,layout_engine=ImageFont.Layout.RAQM)
    try:f.set_variation_by_name('Bold')
    except Exception:pass
    return f
def ct(d,y,t,f,fill):
    w=d.textlength(t,font=f);d.text(((WD-w)/2,y),t,font=f,fill=fill)
def fit(d,t,s,maxw):
    while s>24 and d.textlength(t,font=font(s))>maxw:s-=4
    return font(s)
def circ(im,n):
    im=ImageOps.fit(im.convert('RGB'),(n,n));m=Image.new('L',(n,n),0);ImageDraw.Draw(m).ellipse((1,1,n-1,n-1),fill=255)
    o=im.convert('RGBA');o.putalpha(m);return o
def star(d,cx,cy,r,fill):
    pts=[]
    for i in range(10):
        a=-math.pi/2+i*math.pi/5;rr=r if i%2==0 else r*0.42
        pts.append((cx+rr*math.cos(a),cy+rr*math.sin(a)))
    d.polygon(pts,fill=fill)
def sticker(d0):
    slug=d0['slug'];name=re.sub(r'\s*\(.*?\)\s*','',str(d0['name'])).strip()
    url='https://harnatand.com/dukaan/'+slug+'/#x-reviews'
    im=Image.new('RGB',(WD,HT),C);d=ImageDraw.Draw(im)
    d.rounded_rectangle((14,14,WD-14,HT-14),48,outline=G,width=12)
    d.rounded_rectangle((14,14,WD-14,250),48,fill=G);d.rectangle((14,150,WD-14,250),fill=G)
    lg=circ(Image.open(LOGO),190);im.paste(lg,(50,36),lg)
    d.text((265,52),'Harnatand.com',font=font(78),fill=W);d.text((270,150),'हरनाटांड़ की हर दुकान, एक जगह',font=font(40),fill=M)
    ct(d,285,'हमें रिव्यू दें',font(110),V)
    for i in range(5):star(d,WD/2+(i-2)*130,480,52,M)
    ct(d,550,name,fit(d,name,72,WD-120),G)
    q=qrcode.QRCode(border=2,box_size=20,error_correction=qrcode.constants.ERROR_CORRECT_H);q.add_data(url);q.make()
    qi=q.make_image(fill_color=G,back_color='white').convert('RGB').resize((720,720),Image.NEAREST)
    im.paste(qi,((WD-720)//2,660))
    lc=circ(Image.open(LOGO),150);im.paste(lc,((WD-150)//2,660+285),lc)
    ct(d,1405,'📷 कैमरा से स्कैन करें'.replace('📷 ',''),font(56),G)
    ct(d,1480,'स्टार दें  •  अपनी राय लिखें',font(50),(70,70,70))
    d.rounded_rectangle((90,1575,WD-90,1690),40,fill=G)
    ct(d,1590,'harnatand.com/dukaan/'+slug,fit(d,'harnatand.com/dukaan/'+slug,50,WD-240),W)
    out=os.path.join(OUT,slug+'.jpg');im.save(out,quality=92,dpi=(300,300));return out,im
pages=[]
for f in sorted(glob.glob(os.path.join(R,'content/dukaan/*.md'))):
    t=open(f,encoding='utf-8').read();m=re.match(r'---\n(.*?)\n---',t,re.S)
    if not m:continue
    d0=yaml.safe_load(m.group(1)) or {}
    if d0.get('draft') or not d0.get('slug'):continue
    o,im=sticker(d0);pages.append(im);print(o)
if pages:pages[0].save(os.path.join(OUT,'sab-stickers.pdf'),save_all=True,append_images=pages[1:],resolution=300)
