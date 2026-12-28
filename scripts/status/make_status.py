# Har dukaan ka WhatsApp status card (1080x1920) banata hai -> uploads/status/<slug>.jpg
# Chalao: python3 scripts/status/make_status.py   (repo root se). Needs: pillow (raqm), qrcode, pyyaml
import os, re, glob, yaml, qrcode
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
F=os.path.join(R,'scripts/status/NotoSansDevanagari.ttf')
LOGO=os.path.join(R,'assets/img/logo-badge.jpg')
G=(31,91,46);V=(217,68,42);M=(245,176,40);C=(253,246,231);W=(255,255,255)
def font(s):
    f=ImageFont.truetype(F,s,layout_engine=ImageFont.Layout.RAQM)
    try:f.set_variation_by_name('Bold')
    except Exception:pass
    return f
def ct(d,y,t,f,fill):
    w=d.textlength(t,font=f);d.text(((1080-w)/2,y),t,font=f,fill=fill)
def fitfont(d,t,start,maxw):
    s=start
    while s>20 and d.textlength(t,font=font(s))>maxw:s-=4
    return font(s)
def circ(im,n):
    im=ImageOps.fit(im.convert('RGB'),(n,n));m=Image.new('L',(n,n),0);ImageDraw.Draw(m).ellipse((1,1,n-1,n-1),fill=255)
    o=im.convert('RGBA');o.putalpha(m);return o
def card(d0):
    slug=d0['slug'];url='harnatand.com/dukaan/'+slug
    pics=[os.path.join(R,p.lstrip('/')) for p in (d0.get('photo'),d0.get('photo2'),d0.get('photo3')) if p]
    pics=[Image.open(p).convert('RGB') for p in pics if os.path.exists(p)]
    if not pics:return None
    name=re.sub(r'\s*\(.*?\)\s*','',str(d0['name'])).strip()
    desc=str(d0.get('description') or '')
    items=[x.strip(' ।.') for x in re.split(r'[,،]',desc.split('।')[0]) if x.strip()][:4]
    items=[re.split(r'\s+[—(-]\s*',x)[0].strip() for x in items]
    serv=''
    for x in items:
        nx=(serv+' • '+x) if serv else x
        if len(nx)>46: break
        serv=nx
    if not serv: serv=str(d0.get('category') or '')
    base=ImageOps.fit(pics[0],(1080,1920)).filter(ImageFilter.GaussianBlur(18))
    im=Image.blend(base,Image.new('RGB',base.size,G),.55);d=ImageDraw.Draw(im)
    lg=Image.open(LOGO)
    d.rectangle((0,0,1080,190),fill=G);c=circ(lg,140);im.paste(c,(36,25),c)
    d.text((195,42),'Harnatand.com',font=font(64),fill=W);d.text((198,118),'हरनाटांड़ की हर दुकान, एक जगह',font=font(36),fill=M)
    d.rounded_rectangle((70,260,1010,340),40,fill=M);ct(d,262,'अब हम ऑनलाइन हैं!',font(58),G)
    if len(pics)==1: slots=[(pics[0],400,880)]
    else: slots=[(pics[0],400,430),(pics[2] if len(pics)>2 else pics[1],860,430)]
    for ph,y,h in slots:
        fr=Image.new('RGB',(880,h+20),W);fr.paste(ImageOps.fit(ph,(860,h)),(10,10));im.paste(fr,(100,y))
    # mohar
    st=circ(lg,300);sh=Image.new('RGBA',(300,300));ImageDraw.Draw(sh).ellipse((0,0,300,300),fill=(0,0,0,120));sh=sh.filter(ImageFilter.GaussianBlur(10))
    st=st.rotate(-10,resample=Image.BICUBIC);im=im.convert('RGBA');im.alpha_composite(sh,(770,975));im.alpha_composite(st,(760,960));im=im.convert('RGB');d=ImageDraw.Draw(im)
    ct(d,1325,name,fitfont(d,name,96,980),W)
    ct(d,1450,serv,fitfont(d,serv,40,1000),C)
    d.rectangle((0,1560,1080,1920),fill=W)
    q=qrcode.QRCode(border=1,box_size=10);q.add_data('https://'+url);q.make()
    im.paste(q.make_image(fill_color=G,back_color='white').convert('RGB').resize((300,300)),(60,1590))
    d.text((400,1610),'दुकान का पूरा पता,',font=font(44),fill=G);d.text((400,1670),'फोन और रास्ता देखें',font=font(44),fill=G)
    d.text((400,1760),url,font=fitfont(d,url,34,640),fill=V)
    if d0.get('phone'):
        p=str(d0['phone']);d.text((400,1815),'कॉल: '+(p[:5]+' '+p[5:] if len(p)==10 else p),font=font(40),fill=(60,60,60))
    out=os.path.join(R,'uploads/status',slug+'.jpg');im.save(out,quality=85,optimize=True);return out
for f in sorted(glob.glob(os.path.join(R,'content/dukaan/*.md'))):
    t=open(f,encoding='utf-8').read();m=re.match(r'---\n(.*?)\n---',t,re.S)
    if not m:continue
    d0=yaml.safe_load(m.group(1)) or {}
    if d0.get('draft') or not d0.get('slug'):continue
    print(d0['slug'],card(d0))
