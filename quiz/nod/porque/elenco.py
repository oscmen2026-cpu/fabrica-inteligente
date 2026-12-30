from base import *
import base,random,math
HOT=(1,.36,.10);COLD=(.14,.48,1);PN=(.42,.25,.17);PN2=(.52,.32,.21);NEG=(.09,.06,.09)
HOT=(1,.36,.10);COLD=(.14,.48,1);PN=(.42,.25,.17);PN2=(.52,.32,.21);NEG=(.09,.06,.09)
HOT=(1,.36,.10);COLD=(.14,.48,1);PN=(.42,.25,.17);PN2=(.52,.32,.21);NEG=(.09,.06,.09)
HOT=(1,.36,.10);COLD=(.14,.48,1);PN=(.42,.25,.17);PN2=(.52,.32,.21);NEG=(.09,.06,.09)
def _gota(c,cal):
    if cal: # copete de fuego
        for sc,k in((1,RED),(.62,GOLD)):
            p=lambda c:(c.new_path(),c.move_to(-88*sc,-128),c.curve_to(-120*sc,-215*sc-20,-58*sc,-225*sc-20,-52*sc,-290*sc),c.curve_to(-10*sc,-250*sc,0,-240*sc,8*sc,-335*sc),c.curve_to(60*sc,-270*sc,58*sc,-235*sc,82*sc,-262*sc),c.curve_to(112*sc,-200*sc,104*sc,-160*sc,80*sc,-122),c.close_path());shade(c,p,0,-200,100,120,k,lw=11 if sc==1 else 0,p=11,gloss=False,hi=.35)
    else:
        for a in(-.5,0,.5): # picos de hielo
            c.save();c.translate(0,-120);c.rotate(a);p=lambda c:(c.new_path(),c.move_to(-40,10),c.line_to(-22,-120),c.line_to(0,-170 if a==0 else -140),c.line_to(24,-116),c.line_to(40,10),c.close_path());shade(c,p,0,-70,45,90,(.72,.92,1),lw=11,p=10,hi=.6);c.restore()
    p=lambda c:(c.new_path(),c.move_to(0,-196),c.curve_to(62,-120,172,-48,172,62),c.curve_to(172,162,96,216,0,216),c.curve_to(-96,216,-172,162,-172,62),c.curve_to(-172,-48,-62,-120,0,-196),c.close_path())
    shade(c,p,0,40,172,180,HOT if cal else COLD,lw=14,p=13,hi=.42)
    c.set_source_rgba(1,1,1,.5);glint(c,-92,-8,32,15,-1.0)
    c.set_source_rgba(1,.95,.6,.6) if cal else c.set_source_rgba(.8,.95,1,.6)
    for x,y,r in((96,120,13),(66,160,9),(-104,130,10),(120,60,8)):ell(c,x,y,r,r);c.set_line_width(5);c.stroke()
def _guante(c,cal):
    col=LIME if cal else GOLD
    shade(c,lambda c:rr(c,-34,26,68,50,16),0,50,34,25,CREAM,lw=10,p=9,gloss=False);shade(c,lambda c:ell(c,-46,-2,30,26),-46,-2,30,26,col,lw=10,p=9,gloss=False);shade(c,lambda c:ell(c,6,-10,62,56),6,-10,62,56,col,lw=11,p=11)
def _hielo(c):
    p=lambda c:rr(c,-215,-250,430,480,46);p(c);g=C.LinearGradient(-200,-250,200,230);g.add_color_stop_rgba(0,.93,.99,1,.78);g.add_color_stop_rgba(1,.50,.80,1,.62);c.set_source(g);c.fill();p(c);c.save();c.clip();dots(c,-215,-250,215,230,lambda x,y:(x+y)/430,(.1,.3,.8),.4,14)
    c.set_source_rgba(1,1,1,.9);c.set_line_width(6)
    for l in(((-215,-80),(-120,-40),(-150,60),(-60,110)),((215,-150),(110,-110),(130,-20)),((60,230),(90,130),(180,100))):
        c.move_to(*l[0]);[c.line_to(*q) for q in l[1:]]
    c.stroke();rr(c,-185,-222,26,300,12);c.fill();c.restore();p(c);c.set_source_rgb(*INK);c.set_line_width(14);c.stroke()
def gota(c,x,y,s,T,cal,mood='ok',m='son',o=0,look=(0,0),pu=((-1,0),(1,0)),hielo=0,rot=0,sx=1,sy=1,sem=0,guantes=True,vapor=True):
    c.set_source_rgba(.02,.04,.2,.3);ell(c,x,y+222*s,170*s*sx,26*s);c.fill()
    if cal and vapor and hielo<.5:humo(c,x,y-300*s,T+sem,5,s*.9)
    c.save();c.translate(x,y+5*sin(T*5+sem));c.rotate(rot);c.scale(s*sx,s*sy)
    spr(c,_gota,440,620,0,0,1,args=(cal,));eyes(c,0,34,62,42,*look,mood,T,sem)
    if mood in('ouch','feliz','susto'):pass
    mouth(c,0,122,66,m,o)
    if hielo>0:
        c.save();c.rectangle(-240,240-500*hielo,480,520*hielo);c.clip();spr(c,_hielo,470,520,0,0,1);c.restore()
    if guantes:
        for i,(a,b) in enumerate(pu):
            sd=-1 if i==0 else 1;hx_,hy=sd*205+a*0+ (a-sd)*110,70+b*110;c.set_line_cap(C.LINE_CAP_ROUND)
            for w_,k in((44,INK),(26,HOT if cal else COLD)):c.set_source_rgb(*k);c.set_line_width(w_);c.move_to(sd*150,84);c.line_to(hx_,hy);c.stroke()
            spr(c,_guante,170,190,hx_,hy,-1 if sd>0 else 1,1,args=(cal,))
    c.restore()
def termo(c,x,y,s,k,lab):
    c.save();c.translate(x,y);c.scale(s,s);shade(c,lambda c:rr(c,-34,-330,68,600,34),0,-30,34,300,(.96,.98,1),lw=12,p=9,dark=.3);shade(c,lambda c:ell(c,0,300,72,72),0,300,72,72,RED,lw=12,p=11);c.set_source_rgb(*RED);rr(c,-15,250-470*k,30,60+470*k,14);c.fill();c.set_source_rgb(*INK);c.set_line_width(6)
    for i in range(9):c.move_to(34,-280+i*58);c.line_to(12,-280+i*58)
    c.stroke();eyes(c,0,296,26,17,0,-1,'ok',V_T[0],7);c.restore()
V_T=[0]
def _escuela():
    s=suelo('x',1560,(.42,.20,.14),('40160f','e08a3c'));c=C.Context(s);shade(c,lambda c:rr(c,170,560,900,330,20),620,720,450,165,(.10,.42,.33),lw=0,p=16,gloss=False,dark=.35);rr(c,170,560,900,330,20);c.set_source_rgb(*INK);c.set_line_width(34);c.stroke_preserve();c.set_source_rgb(.62,.34,.16);c.set_line_width(20);c.stroke();return s
def _lab():
    s=surf(BW,BH);c=C.Context(s);g=C.RadialGradient(BW/2,1000,60,BW/2,1000,1300);g.add_color_stop_rgb(0,.45,.95,.85);g.add_color_stop_rgb(.55,.08,.55,.55);g.add_color_stop_rgb(1,.02,.18,.28);c.set_source(g);c.paint();dots(c,0,0,BW,1510,lambda x,y:cl(hypot(x-BW/2,y-1000)/850),(.02,.12,.22),.5,22)
    c.set_source_rgb(.93,.97,1);c.rectangle(0,720,BW,30);c.fill();c.set_source_rgb(*INK);c.set_line_width(8);c.move_to(0,720);c.line_to(BW,720);c.move_to(0,750);c.line_to(BW,750);c.stroke()
    for i,k in enumerate((HOT,LIME,(.75,.35,.95),COLD,GOLD)):
        x=140+i*240
        if 480<x<760:continue
        shade(c,lambda c:(c.new_path(),c.move_to(x-22,580),c.line_to(x+22,580),c.line_to(x+22,630),c.line_to(x+62,718),c.line_to(x-62,718),c.line_to(x-22,630),c.close_path()),x,670,55,60,k,lw=9,p=10)
    V.table(c,1510);return s
AZ=(.12,.45,.95);VE=(.30,.78,.32);MAN=(.72,.16,.24);LIQ=(1,.62,.10);NUC=(1,.48,.12);ROSA=(1,.40,.72);PNG=(.96,.78,.66)
AZ=(.12,.45,.95);VE=(.30,.78,.32);MAN=(.72,.16,.24);LIQ=(1,.62,.10);NUC=(1,.48,.12);ROSA=(1,.40,.72);PNG=(.96,.78,.66)
AZ=(.12,.45,.95);VE=(.30,.78,.32);MAN=(.72,.16,.24);LIQ=(1,.62,.10);NUC=(1,.48,.12);ROSA=(1,.40,.72);PNG=(.96,.78,.66)
AZ=(.12,.45,.95);VE=(.30,.78,.32);MAN=(.72,.16,.24);LIQ=(1,.62,.10);NUC=(1,.48,.12);ROSA=(1,.40,.72);PNG=(.96,.78,.66)
def _tierra(c):
    p=lambda c:ell(c,0,0,300,300);shade(c,p,0,0,300,300,AZ,lw=0,p=15,hi=.4);p(c);c.save();c.clip()
    for P in (((-250,-190),(-150,-280),(-20,-250),(-40,-150),(-120,-120),(-130,-60),(-210,-80)),((-110,10),(-20,0),(30,80),(-10,190),(-60,270),(-100,160)),((90,-230),(200,-220),(290,-110),(220,-60),(140,-110),(80,-150)),((130,20),(230,-10),(290,80),(230,190),(150,130))):
        q=lambda c:(c.new_path(),c.move_to((P[0][0]+P[-1][0])/2,(P[0][1]+P[-1][1])/2),[c.curve_to(P[i][0],P[i][1],P[i][0],P[i][1],(P[i][0]+P[(i+1)%len(P)][0])/2,(P[i][1]+P[(i+1)%len(P)][1])/2) for i in range(len(P))],c.close_path())
        x=sum(a for a,_ in P)/len(P);y=sum(b for _,b in P)/len(P);shade(c,q,x,y,110,110,VE,lw=8,p=11,gloss=False,dark=.4)
    dots(c,-300,-300,300,300,lambda x,y:(x*.62+y*.78)/300-.15,INK,.42,15);c.restore();p(c);c.set_source_rgb(*INK);c.set_line_width(16);c.stroke();glint(c,-135,-190,60,24,-.75)
    for x,y,k in((-215,60,1),(170,215,.8),(20,-265,.7)):
        c.set_source_rgba(1,1,1,.95)
        for a,b,r in((-40,6,26),(0,-8,36),(42,6,28)):ell(c,x+a*k,y+b*k,r*k,r*k*.8);c.fill()
def mano(c,x,y,X,Y,s,col):
    c.set_line_cap(C.LINE_CAP_ROUND)
    for w_,k in((62*s,INK),(40*s,col)):c.set_source_rgb(*k);c.set_line_width(w_);c.move_to(x,y);c.line_to(X,Y);c.stroke()
    shade(c,lambda c:ell(c,X,Y,46*s,44*s),X,Y,46*s,44*s,(1,1,1),lw=11*s,p=9)
def tierra(c,x,y,s,T,mood='ok',m='son',o=0,look=(0,0),rot=0,manos=(),cara=True):
    c.save();c.translate(x,y);c.scale(max(s,1e-3),max(s,1e-3));c.rotate(rot+.02*sin(T*2));spr(c,_tierra,660,660,0,0,1)
    if cara:eyes(c,0,-10,96,62,*look,mood,T,1);mouth(c,0,128,100,m,o)
    c.restore()
    for i,h in enumerate(manos):
        if h:sd=1 if i==0 else -1;mano(c,x+sd*285*s,y+60*s,h[0],h[1],s*1.25,AZ)
def _topo(c):
    CAF=(.45,.29,.24)
    p=lambda c:(c.new_path(),c.move_to(0,-170),c.curve_to(150,-170,170,-20,160,120),c.curve_to(150,250,-150,250,-160,120),c.curve_to(-170,-20,-150,-170,0,-170),c.close_path());shade(c,p,0,40,165,205,CAF,lw=13,p=12)
    shade(c,lambda c:ell(c,0,120,100,100),0,120,100,100,(.85,.68,.55),lw=0,p=11,gloss=False);shade(c,lambda c:ell(c,0,24,78,46),0,24,78,46,(.85,.68,.55),lw=0,p=10,gloss=False);shade(c,lambda c:ell(c,0,-2,32,26),0,-2,32,26,ROSA,lw=9,p=8)
    h=lambda c:(c.new_path(),c.move_to(-158,-92),c.curve_to(-150,-250,150,-250,158,-92),c.curve_to(80,-122,-80,-122,-158,-92),c.close_path());shade(c,h,0,-160,158,70,(1,.80,.12),lw=13,p=12);shade(c,lambda c:ell(c,0,-176,38,34),0,-176,38,34,(1,1,.8),lw=10,p=8)
def topo(c,x,y,s,T,mood='ok',m='son',o=0,look=(0,0),manos=()):
    c.set_line_cap(C.LINE_CAP_ROUND);c.save();c.translate(x,y);c.scale(max(s,1e-3),max(s,1e-3));spr(c,_topo,360,480,0,0,1);eyes(c,0,-62,56,30,*look,mood,T,4)
    c.set_source_rgb(*INK);c.set_line_width(5)
    for q in(-1,1):
        for j in(-1,0,1):c.move_to(q*48,22+j*8);c.line_to(q*112,16+j*20)
    c.stroke();mouth(c,0,52,42,m,o);c.restore()
    for i,h in enumerate(manos):
        if h:
            sd=1 if i==0 else -1
            for w_,k in((58*s,INK),(38*s,(.45,.29,.24))):c.set_source_rgb(*k);c.set_line_width(w_);c.move_to(x+sd*135*s,y+70*s);c.line_to(*h);c.stroke()
            shade(c,lambda c:ell(c,h[0],h[1],34*s,30*s),h[0],h[1],34*s,30*s,ROSA,lw=9*s,p=8,gloss=False)
def casita(c,x,y,s,rot,col):
    c.save();c.translate(x,y);c.rotate(rot);c.scale(max(s,1e-3),max(s,1e-3));shade(c,lambda c:rr(c,-90,-140,180,140,8),0,-70,90,70,col,lw=11,p=11,gloss=False);shade(c,lambda c:(c.new_path(),c.move_to(-116,-134),c.line_to(0,-240),c.line_to(116,-134),c.close_path()),0,-180,110,60,RED,lw=11,p=10,gloss=False);shade(c,lambda c:rr(c,-24,-78,48,78,6),0,-40,24,40,(.45,.25,.14),lw=8,p=8,gloss=False);c.restore()
def _suelo(casa):
    s=surf(BW,BH);c=C.Context(s);y0=1420 if casa else 560;a,b=(hx('1c2f8a'),hx('ff8f5a')) if casa else (hx('2a1a66'),hx('e8663c'));g=C.LinearGradient(0,0,0,y0);g.add_color_stop_rgb(0,*a);g.add_color_stop_rgb(1,*b);c.set_source(g);c.paint();dots(c,0,0,BW,y0,lambda x,y:.4,a,.25,18)
    if casa:
        for x,h in((180,420),(620,560),(1050,440)):shade(c,lambda c:(c.new_path(),c.move_to(x-420,y0),c.line_to(x,y0-h),c.line_to(x+420,y0),c.close_path()),x,y0-h/2,380,h/2,(.45,.25,.62),lw=0,p=15,gloss=False)
    L=((.50,.30,.18),(.72,.30,.16),(.46,.18,.36),(.28,.12,.36));R=random.Random(2);y=y0;hs=(150,130,140,600) if casa else (380,420,400,600)
    for i,col in enumerate(L):
        p=lambda c:(c.new_path(),c.move_to(-10,y),[c.line_to(x,y+18*sin(x*.011+i*2)) for x in range(0,BW+30,30)],c.line_to(BW+10,BH+10),c.line_to(-10,BH+10),c.close_path());p(c);c.set_source_rgb(*col);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(9);c.stroke();dots(c,0,y+24,BW,min(BH,y+hs[i]),lambda a,b:.2+.5*(b-y)/hs[i],INK,.35,17)
        for j in range(16):x,yy=R.uniform(0,BW),y+R.uniform(50,hs[i]-20);r=R.uniform(14,36);shade(c,lambda c:ell(c,x,yy,r,r*.7,.4),x,yy,r,r*.7,mix(col,(1,1,1),.35),lw=6,p=9,gloss=False)
        y+=hs[i]
    c.set_source_rgb(*VE);c.rectangle(0,y0-14,BW,30);c.fill();c.set_source_rgb(*INK);c.set_line_width(8);c.move_to(0,y0-14);c.line_to(BW,y0-14);c.move_to(0,y0+18);c.line_to(BW,y0+18);c.stroke();return s
def _esp():
    s=rays(hx('0c0a34'),hx('4a2bb8'));c=C.Context(s);R=random.Random(9)
    for i in range(90):r=R.uniform(2,7);c.set_source_rgba(1,1,.9,R.uniform(.4,1));ell(c,R.uniform(0,BW),R.uniform(0,BH),r,r);c.fill()
    return s
