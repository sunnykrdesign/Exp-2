# channel art: ElevenLabs pictures + lettering set in Baloo 2
import sys,os,io
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import numpy as np
O=os.path.dirname(os.path.abspath(__file__))+'/'; R=O+'art/'
F=R+'baloo-2.ttf'
NAVY=(27,36,86); COL=dict(r=(232,48,42),o=(255,138,24),y=(255,210,30),g=(60,185,75),b=(38,132,232),p=(142,68,200),k=(244,90,160),w=(255,255,255))
def word(s,size,cols,tilt=0,hop=0):
    """letters in given colours, white rim, navy outer rim and a soft shadow"""
    f=ImageFont.truetype(F,size); m=int(size*.45); w=int(f.getlength(s))+2*m; h=int(size*1.5)+2*m
    pos=[];x=m;i=0
    for ch in s:
        pos.append((x,m+(hop if i%2 else -hop)*size,ch,COL[cols[i%len(cols)]])); x+=f.getlength(ch); i+=ch!=' '
    def lay(sw,fill):
        a=Image.new('L',(w,h),0);d=ImageDraw.Draw(a)
        for x,y,c,_ in pos:d.text((x,y),c,font=f,fill=255,stroke_width=sw)
        l=Image.new('RGBA',(w,h),fill+(0,));l.putalpha(a);return l
    a,b=int(size*.055),int(size*.125); white=cols=='w'
    out=Image.new('RGBA',(w,h),(0,0,0,0)); sh=lay(b,(10,14,40)); sh.putalpha(sh.getchannel('A').filter(ImageFilter.GaussianBlur(size*.05)).point(lambda v:int(v*.5))); out.alpha_composite(sh,(0,int(size*.07)))
    out.alpha_composite(lay(b,NAVY)); 
    if not white: out.alpha_composite(lay(a,(255,255,255)))
    d=ImageDraw.Draw(out)
    for x,y,c,k in pos:d.text((x,y),c,font=f,fill=k+(255,))
    out=out.crop(out.getbbox()); return out.rotate(tilt,expand=True,resample=3) if tilt else out
def put(im,t,cx,cy): im.alpha_composite(t,(int(cx-t.width/2),int(cy-t.height/2)))
def save(im,n): im.convert('RGB').save(O+n,quality=94,subsampling=0) if n.endswith('jpg') else im.convert('RGB').save(O+n,optimize=True)
def thumb(src,lines,out):
    im=Image.open(R+src).convert('RGB'); w=int(im.height*16/9); im=im.crop(((im.width-w)//2,0,(im.width-w)//2+w,im.height)).resize((1280,720),1).convert('RGBA')
    for s,size,c,cx,cy,t in lines: put(im,word(s,size,c,t),cx,cy)
    save(im,out)
def banner(name,out,big):
    a=Image.open(R+'banner.png').convert('RGB').resize((2048,1143),1); L,T=258,20
    im=Image.fromarray(np.pad(np.asarray(a),((T,1440-1143-T),(L,2560-2048-L),(0,0)),'symmetric')).convert('RGBA')
    n,tv=name.rsplit(' ',1); A=word(n,big,'rygbopk',hop=.03); B=word(tv,big,'w')
    gap=-34; W=A.width+gap+B.width; x=522; y=690-max(A.height,B.height)//2
    im.alpha_composite(A,(x,y)); im.alpha_composite(B,(x+A.width+gap,y+(A.height-B.height)//2)); print(name,'title spans',x,x+W)
    s=word('Songs & stories for little ones',56,'w'); put(im,s,x+W/2,y+A.height+18); save(im,out); return im
def profile():
    im=Image.open(R+'profile.png').convert('RGB'); s=900; x,y=68,60; im.crop((x,y,x+s,y+s)).resize((800,800),1).save(O+'profile-picture.png',optimize=True)
if __name__=='__main__':
    profile()
    banner('Bamboo TV','banner-bamboo-tv.jpg',166); banner('Bramboo TV','banner-bramboo-tv.jpg',150)
    thumb('alphabet.png',[('ABC SONG',150,'ryb',400,92,2)],'thumbnail-alphabet.jpg')
    thumb('numbers.png',[('COUNT TO 10!',118,'rogbpk',850,80,0)],'thumbnail-numbers.jpg')
    thumb('colours.png',[('MY BEARD?!',122,'rogbpk',345,72,0)],'thumbnail-colours.jpg')
    thumb('shapes.png',[('SHAPES!',158,'rygbpok',345,100,3)],'thumbnail-shapes.jpg')
    thumb('yawn.png',[("DON'T YAWN!",136,'y',420,100,2)],'thumbnail-yawn.jpg')
    thumb('cake.png',[('WHO',165,'y',290,120,3),('ATE IT?',165,'w',330,280,3)],'thumbnail-cake.jpg')
