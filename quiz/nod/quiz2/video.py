import sys,json,subprocess,re,os
from lib import *
FPS=30
M=json.load(open('es_MX-claude-high.json'))
END=M[-1][3]+1.6
ST=[0]+[m[2]-.11 for m in M[1:]]+[END]
KEY=dict(caza="mosca pegó telaraña salió".split(),caza2="araña nunca pegada".split(),tres=["tres","trucos"],secos="uno: secos carretera".split(),gotas="pegamento: bolitas collar".split(),pelos="dos: pelitos puntitas resbala".split(),capa="tres: capa sartén antiadherente".split(),lab="costa rica capa".split(),lab2="pegaban más".split(),lento="cuidado despacito".split(),mosca="patalea más".split(),fin="inmune pisar".split(),fin2=["sabías"])
nz=lambda w:re.sub(r'[^\wáéíóúñü:]','',w.lower())
def words(m):
    ws=m[1].split();wt=[len(w)+1.2+(6 if w[-1] in '.?!:' else 3.5 if w[-1]==',' else 0) for w in ws];wt[-1]=len(ws[-1])+1
    T=sum(wt);t=m[2];o=[]
    for w,q in zip(ws,wt):o.append((w,t));t+=q/T*(m[3]-m[2])
    ch=[];cur=[]
    for i,(w,t) in enumerate(o):
        cur.append((w,t));L=sum(len(a)+1 for a,_ in cur)
        if w[-1] in '.?!:' or (w[-1]==',' and L>14) or L>=24 or (L>17 and i+1<len(o) and len(o[i+1][0])>6):ch.append(cur);cur=[]
    if cur:ch.append(cur)
    # no dejar una palabra corta sola
    r=[]
    for x in ch:
        if r and len(x)==1 and len(r[-1])<4 and r[-1][-1][0][-1] not in '.?!:':r[-1]+=x
        else:r.append(x)
    return r
CH=[words(m) for m in M]
_m=C.Context(surf(4,4));_m.select_font_face(FONT)
def caption(c,i,T):
    c.save();g=C.LinearGradient(0,0,0,640);g.add_color_stop_rgba(0,.05,.02,.16,.80);g.add_color_stop_rgba(.6,.05,.02,.16,.52);g.add_color_stop_rgba(1,.05,.02,.16,0);c.set_source(g);c.rectangle(0,0,W,640);c.fill();c.restore()
    ch=[x for x in CH[i] if x[0][1]<=T+.04]
    if not ch:return
    ch=ch[-1];sz=88;_m.set_font_size(sz);adv=lambda s:_m.text_extents(s)[4]
    lines=[[]];
    for w,t in ch:
        if lines[-1] and adv(' '.join([a for a,_ in lines[-1]]+[w]).upper())>880:lines.append([])
        lines[-1].append((w,t))
    y=270
    for l in lines:
        x=W/2-adv(' '.join(a for a,_ in l).upper())/2
        for w,t in l:
            u=w.upper();k=cl((T+.04-t)/.13)
            if k>0:
                n=nz(w);col=LIME if (n in KEY[M[i][0]] or n.strip(':') in KEY[M[i][0]]) else (.98,.97,.94)
                text(c,u,x,y+(1-k)*22+5,sz,(0,0,0),(0,0,0),14,anchor=0,a=.33*k);text(c,u,x,y+(1-k)*22,sz,col,INK,9,anchor=0,a=k)
            x+=adv(u+' ')
        y+=102
# ---- fondos con telaraña
@functools.lru_cache(None)
def back(k):
    X,Y=BW/2,1130
    if k=='caza':s=bg('azul',2);web(s,X-120,Y-60,900,n=15,rings=11,bs=1.35)
    elif k=='caza2':s=bg('mor',3);web(s,X,Y,720)
    elif k=='tres':s=bg('ocaso',5);web(s,X,Y-40,840,n=16,rings=12,bs=1.2)
    elif k=='secos':s=bg('verde',7);web(s,X,Y+30,800,n=12,rings=11,lit=True,bs=1.2)
    elif k=='gotas':s=bg('mor',9,leaves=False,p=24)
    elif k=='pelos':s=bg('noche',12,leaves=False,p=24)
    elif k=='capa':s=bg('vino',14,leaves=False,p=24)
    elif k=='lento':s=bg('noche',15);web(s,X,Y-520,1100,n=16,rings=13,sy=.8,bs=1.2)
    elif k=='mosca':s=bg('vino',16);web(s,X,Y,820,n=14,rings=11,bs=1.4)
    elif k=='fin':s=bg('ocaso',18);web(s,X,Y+20,820,n=12,rings=11,lit=True,bs=1.2)
    elif k=='fin2':s=bg('verde',19);web(s,X,Y,760,n=15,rings=12)
    elif k=='cocina':
        s=surf(BW,BH);c=C.Context(s);g=C.RadialGradient(BW/2,1000,60,BW/2,1000,1300);g.add_color_stop_rgb(0,.25,.92,.88);g.add_color_stop_rgb(.5,.05,.55,.72);g.add_color_stop_rgb(1,.04,.16,.42);c.set_source(g);c.paint()
        c.set_source_rgba(1,1,1,.16);c.set_line_width(5)
        for x in range(0,BW,155):c.move_to(x,0);c.line_to(x,BH)
        for y in range(0,BH,155):c.move_to(0,y);c.line_to(BW,y)
        c.stroke();dots(c,0,0,BW,1500,lambda x,y:cl(hypot(x-BW/2,y-1000)/900),(.02,.1,.35),.35,20);table(c,1510)
    elif k=='lab':
        s=surf(BW,BH);c=C.Context(s);g=C.RadialGradient(BW/2,1000,60,BW/2,1000,1300);g.add_color_stop_rgb(0,1,.68,.30);g.add_color_stop_rgb(.55,.78,.33,.16);g.add_color_stop_rgb(1,.25,.06,.16);c.set_source(g);c.paint()
        dots(c,0,0,BW,1500,lambda x,y:cl(hypot(x-BW/2,y-1000)/850),(.22,.04,.16),.5,24)
        # ventana con volcan verde
        c.save();c.translate(150,640);rr(c,0,0,330,330,22);c.save();c.clip();c.set_source_rgb(.45,.85,1);c.paint();c.set_source_rgb(1,.9,.4);ell(c,250,80,42,42);c.fill()
        shade(c,lambda c:(c.new_path(),c.move_to(-40,340),c.line_to(120,120),c.line_to(190,120),c.line_to(370,340),c.close_path()),165,240,200,130,(.12,.62,.38),lw=7,gloss=False);c.restore()
        rr(c,0,0,330,330,22);c.set_source_rgb(*CREAM);c.set_line_width(24);c.stroke_preserve();c.set_source_rgb(*INK);c.set_line_width(6);rr(c,-14,-14,358,358,30);c.stroke();c.restore();table(c,1510)
    s.flush();return s
def table(c,y):
    g=C.LinearGradient(0,y,0,y+90);g.add_color_stop_rgb(0,1,.72,.38);g.add_color_stop_rgb(1,.85,.46,.18);c.set_source(g);c.rectangle(0,y,BW,90);c.fill()
    c.set_source_rgb(.62,.28,.10);c.rectangle(0,y+90,BW,900);c.fill();dots(c,0,y+90,BW,BH,lambda a,b:.35+.5*(b-y)/700,(.28,.08,.08),.55,18)
    c.set_source_rgb(*INK);c.set_line_width(8);c.move_to(0,y);c.line_to(BW,y);c.move_to(0,y+90);c.line_to(BW,y+90);c.stroke()
    for x in(90,650):
        rr(c,x,y+140,500,360,26);c.set_source_rgb(*INK);c.set_line_width(8);c.stroke();shade(c,lambda c:ell(c,x+250,y+250,34,34),x+250,y+250,34,34,LIME,lw=8,p=9)
def B(c,k,z=1,dx=0,dy=0):
    c.save();c.translate(W/2+dx,1130+dy);c.scale(z,z);c.translate(-BW/2,-1130);c.set_source_surface(back(k),0,0);c.get_source().set_filter(C.FILTER_BILINEAR);c.paint();c.restore()
def motes(c,T,col=(1,1,.85)):
    for i in range(16):
        x=(i*173.3+sin(T*.6+i)*40)%W;y=(1850-(T*(18+i%5*9)+i*211)%1500);a=.25+.25*sin(T*2+i*2)
        c.set_source_rgba(*col,a*.35);ell(c,x,y,13,13);c.fill();c.set_source_rgba(*col,a+.15);ell(c,x,y,4,4);c.fill()
def burst(c,x,y,s,k,rot=0,col=GOLD):
    if k<=0:return
    c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);c.new_path()
    for i in range(24):
        r=(235 if i%2==0 else 165);c.line_to(cos(i*pi/12)*r*1.15,sin(i*pi/12)*r*.68)
    c.close_path();c.set_source_rgb(*col);c.set_line_join(C.LINE_JOIN_ROUND);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(13);c.stroke();text(c,s,0,0,88,(1,1,1),INK,18);c.restore()
def strand(c,pts,lw=16):
    c.set_line_join(C.LINE_JOIN_ROUND);c.set_line_cap(C.LINE_CAP_ROUND)
    for w,k in((lw+10,INK),(lw,GOLD),(lw*.3,(1,.93,.6))):
        c.set_source_rgb(*k);c.set_line_width(w);c.move_to(*pts[0]);[c.line_to(*p) for p in pts[1:]];c.stroke()
def _big(c,r):shade(c,lambda c:ell(c,0,0,r,r*.94),0,0,r,r*.94,(1,.72,.10),ink=(.45,.18,.05),lw=8,p=12,dark=.45,hi=.6)
def big(c,x,y,r,t=0,i=0):
    q=.05*sin(t*7+i*1.9);spr(c,_big,int(r)*2+30,int(r)*2+30,x,y,1+q,1-q,args=(int(r),))
def _macro(c,shine):
    """pata gigante con pelitos"""
    R=random.Random(4)
    c.set_line_cap(C.LINE_CAP_ROUND)
    for w,k in((17,INK),(8,(.93,.28,.18))):
        R.seed(4);c.set_source_rgb(*k);c.set_line_width(w)
        for i in range(19):
            y=-640+i*66
            hw=100-max(0,y)*.07
            for s in(-1,1):L=R.uniform(85,120);c.move_to(s*hw*.8,y);c.curve_to(s*(hw+L*.5),y+10,s*(hw+L*.9),y+45,s*(hw+L),y+92)
        c.stroke()
    p=lambda c:(c.new_path(),c.move_to(-105,-720),c.line_to(105,-720),c.line_to(62,600),c.curve_to(50,680,-50,680,-62,600),c.close_path())
    p(c);c.save();c.clip();g=C.LinearGradient(-105,0,105,0);g.add_color_stop_rgb(0,1,.42,.30);g.add_color_stop_rgb(.4,*RED);g.add_color_stop_rgb(1,.55,.05,.15);c.set_source(g);c.paint()
    c.set_source_rgb(.33,.03,.13)
    for y,h in((-560,150),(-110,170),(380,300)):c.rectangle(-120,y,240,h)
    c.fill();dots(c,-110,-720,110,700,lambda x,y:(x+15)/105,INK,.65,13)
    c.set_source_rgba(1,1,1,.7);rr(c,-62,-690,16,1180,8);c.fill();c.restore();p(c);c.set_source_rgb(*INK);c.set_line_width(13);c.stroke()
def halo(c,x,y,rot,t,a=1):
    c.save();c.translate(x,y);c.rotate(rot)
    for w,al in((90,.10),(56,.16),(16,.85)):
        c.new_path();c.move_to(-150,-760);c.line_to(-112,600);c.curve_to(-90,740,90,740,112,600);c.line_to(150,-760);c.set_source_rgba(.55,1,.95,al*a);c.set_line_width(w);c.stroke()
    q=(t*.9)%1;c.set_source_rgba(1,1,1,.9*a);ell(c,-130,-640+1200*q,10,50,-.03);c.fill();c.restore()
def _pan(c):
    for s,k in((0,INK),):c.set_source_rgb(*k);rr(c,250,-34,430,72,34);c.fill()
    shade(c,lambda c:rr(c,255,-25,410,54,26),460,0,210,40,(.95,.30,.18),lw=0,p=11)
    shade(c,lambda c:ell(c,0,12,330,128),0,12,330,128,(.20,.20,.30),lw=13,p=13);shade(c,lambda c:ell(c,0,-4,282,94),0,-4,282,94,(.30,.31,.44),lw=8,p=13,hi=.35)
def _egg(c):
    p=lambda c:(c.new_path(),c.move_to(-150,0),c.curve_to(-160,-70,-50,-62,0,-58),c.curve_to(80,-75,170,-40,150,8),c.curve_to(150,60,40,50,-10,56),c.curve_to(-70,66,-140,50,-150,0),c.close_path());shade(c,p,0,0,170,70,(.99,.97,.92),lw=8,p=11,dark=.28)
    shade(c,lambda c:ell(c,5,-8,58,38),5,-8,58,38,(1,.70,.08),lw=6,p=9)
def _glass(c):
    rr(c,-170,-210,340,420,46);c.set_source_rgba(.8,.95,1,.22);c.fill();rr(c,-158,-70,316,268,36);c.save();c.clip();g=C.LinearGradient(0,-70,0,200);g.add_color_stop_rgba(0,.45,.95,1,.72);g.add_color_stop_rgba(1,.08,.45,.85,.85);c.set_source(g);c.paint();dots(c,-160,-70,160,200,lambda x,y:x/160*.8,(.03,.15,.5),.4,13);c.restore()
    rr(c,-170,-210,340,420,46);c.set_source_rgb(*INK);c.set_line_width(24);c.stroke_preserve();c.set_source_rgb(1,1,1);c.set_line_width(11);c.stroke();c.set_source_rgba(1,1,1,.75);rr(c,-135,-150,18,270,9);c.fill()
    rr(c,-112,40,224,96,16);c.set_source_rgb(*CREAM);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(7);c.stroke();text(c,"LAVADO",0,88,42,INK)
def cartel(c,x,y,k,a,b):
    if k<=0:return
    c.save();c.translate(x,y);c.rotate(.02);c.scale(k,k);c.set_source_rgba(0,0,0,.35);c.rectangle(-245,-72,520,160);c.fill();c.set_source_rgb(*CREAM);c.rectangle(-260,-85,520,160);c.fill()
    for i,(col,h) in enumerate((((.05,.2,.6),1),((1,1,1),1),((.88,.1,.15),2),((1,1,1),1),((.05,.2,.6),1))):c.set_source_rgb(*col);yy=[-50,-34,-18,14,30][i];c.rectangle(-236,yy,110,h*16);c.fill()
    c.rectangle(-236,-50,110,96);c.set_source_rgb(*INK);c.set_line_width(4);c.stroke();text(c,a,-100,-30,44,INK,anchor=0);text(c,b,-100,26,32,(.35,.3,.4),anchor=0);c.restore()
talk=lambda t:.35+.3*abs(sin(t*9))
# ---- escenas: (c, t local, d duracion, T global)
def caza(c,t,d,T):
    hit=.62;k=t-hit;sh=(18*math.exp(-k*6)*sin(k*60)) if k>0 else 0
    B(c,'caza',1.04+.05*t/d,sh,sh*.6);x,y=560,1130
    if k<0:q=t/hit;fx=1250-690*q;fy=640+490*q*q;fly(c,fx,fy,1.35,T,'ok','abre',rot=-.35,kick=.3,glue=False,look=(-1,.4),o=.5)
    else:
        sq=1+.25*math.exp(-k*5)*cos(k*26)
        c.save();c.translate(x,y);c.scale(sq,2-sq);j=sin(t*26)*5*(1 if (t%1.2)<.7 else .15);fly(c,j,0,1.45,T,'ouch' if k<.7 or t>2.6 else 'susto','mal' if k<.7 or t>2.6 else 'o',kick=1.2,look=(sin(t*4),-.3));c.restore()
        burst(c,800,810,"¡PLAF!",pop(k/.22)*(1 if k<1.25 else 1-ease((k-1.25)/.2)),-.12)
def caza2(c,t,d,T):
    B(c,'caza2',1.05,-30*t/d);fly(c,850,800,.62,T,'susto','o',look=(-1,.6))
    q=t/d;x=130+470*ease(q*1.15);y=1480-330*ease(q*1.15);w=1 if q<.86 else 0
    spider(c,x,y,1.12,T,walk=w,look=(1,-.4) if q<.55 else (0,0),mood='ok',m='abre' if q>.55 else 'son',o=talk(t),rot=.12*(1-q)+.03*sin(t*8)*w,glasses=ease((q-.60)/.12))
def tres(c,t,d,T):
    B(c,'tres',1.03+.06*t/d);spider(c,540,1230,1.2,T,look=(sin(t*2.5)*.8,-.7),m='abre',o=talk(t),wave=1)
    for i in range(3):
        k=(t-.95-i*.25)/.25;badge(c,str(i+1),270+i*270,680+(-40 if i==1 else 0)+8*sin(T*4+i),pop(k)*1.05,rot=.08*sin(T*3+i))
def secos(c,t,d,T):
    q=t/d;B(c,'secos',1.06+.04*sin(q*3),40-80*q);r=ease(q*1.1);x=300+430*r;y=1420-330*r
    spider(c,x,y,1.05,T,walk=1,look=(.8,-.6),m='abre' if q>.5 else 'son',o=talk(t),rot=.10)
    badge(c,"1",165,640,pop(t/.25),rot=-.1);tag(c,"SECOS: NO PEGAN",600,1690,58,pop((t-3.3)/.25))
def hilo(c,y,t,sag=0,n=9,off=0,r=46,skip=None):
    c.set_line_cap(C.LINE_CAP_BUTT)
    f=lambda x:y+sag*math.exp(-((x-540)/230)**2)+6*sin(t*3+x*.004)
    pts=[(x,f(x)) for x in range(-20,1121,30)]
    strand(c,pts,14)
    for i in range(n+1):
        x=(i+.2+off)*1080/n
        if skip and abs(x-skip)<70:continue
        big(c,x,f(x),r+(i*7%3)*9-9,t,i)
def gotas(c,t,d,T):
    B(c,'gotas',1.05);q=(t%2.4)/2.4
    dn=ease(q/.3) if q<.45 else 1-ease((q-.45)/.45)
    hilo(c,860,T,n=8,r=38,off=.3);hilo(c,1540,T,n=7,r=54)
    fy=820+dn*400;pull=max(0,(1220-fy)) if q>.45 else 0;sag=-pull*.42 if q>.45 else 26*dn
    hilo(c,1265,T,sag=sag,n=8,r=52,skip=540)
    ty=1265+sag
    if q>.2:
        c.set_source_rgb(.45,.18,.05);c.new_path();w0=62
        for lw,col in((1,(.45,.18,.05)),(0,(1,.74,.14))):
            e=8*lw;c.move_to(540-w0-e,ty+14);c.curve_to(540-22-e,ty-20,540-22-e,fy+60,540-40-e,fy);c.line_to(540+40+e,fy);c.curve_to(540+22+e,fy+60,540+22+e,ty-20,540+w0+e,ty+14);c.close_path();c.set_source_rgb(*col);c.fill()
        c.set_source_rgba(1,1,1,.7);ell(c,522,(ty+fy)/2,6,max(6,(ty-fy)*.3));c.fill()
    # pata de mosca (azul)
    for w,k in((104,INK),(82,BLUE),(14,(.75,.88,1))):
        c.set_source_rgb(*k);c.set_line_width(w);c.set_line_cap(C.LINE_CAP_ROUND);dx=-20 if w==14 else 0;c.move_to(700+dx,-60);c.line_to(620+dx,fy-330);c.line_to(540+dx,fy-14);c.stroke()
    big(c,540,fy+6,56,T,3);big(c,600,fy-30,30,T,5)
    tag(c,"PEGAMENTO",540,1730,60,pop((t-1.5)/.25),fg=GOLD,ed=GOLD)
def pelos(c,t,d,T):
    q=t/d;B(c,'pelos',1.05);dn=ease(t/.8);y=560*dn-120+14*sin(T*2.4)-(ease((q-.72)/.25)*150);r=.10
    hilo(c,1420,T,sag=60*dn*(1-ease((q-.7)/.2)),n=7,r=56,skip=540)
    spr(c,_macro,520,1500,585,y+240,1,rot=r,args=(0,))
    # gotas que resbalan por los pelitos
    for i in range(7):
        u=((t-1.2)*.55+i/7);
        if t<1.2+i*.12:continue
        u%=1;s=-1 if i%2 else 1;yy=y+240-60+u*640
        if u<.72:xx=560+s*(205-25*u);big(c,xx,yy,30,T,i)
        else:v=(u-.72)/.28;big(c,560+s*(190+60*v),y+640+v*v*560,int(30-8*v),T,i)
    if .45<q<.72:
        a=pop((q-.45)/.05);c.set_source_rgba(*LIME,.9*a);c.set_line_width(12);ell(c,545,1235+max(0,0),255*a,120*a);c.stroke()
    badge(c,"2",165,640,pop(t/.25),rot=-.1);tag(c,"¡RESBALA!",300,1690,64,pop((q-.80)/.05),rot=-.06)
def capa(c,t,d,T):
    q=t/d
    if q<.67:
        B(c,'capa',1.05);x,y=560,620+12*sin(T*2.4)
        hilo(c,1500,T,n=7,r=52);spr(c,_macro,520,1500,x,y,1,rot=.06,args=(0,));a=ease((t-1.1)/.5)
        if a>0:halo(c,x,y,.06,T,a)
        for i in range(6):
            u=(t*.8+i/6)%1;s=-1 if i%2 else 1
            if t<1.6:continue
            X0=x+s*175;Y0=780+i*85
            if u<.4:v=u/.4;big(c,X0+s*(1-v)*380,Y0-60*(1-v),32,T,i)
            else:v=(u-.4)/.6;big(c,X0+s*v*430,Y0-120*sin(v*pi*.7)+v*v*330,32,T,i)
        badge(c,"3",165,640,pop(t/.25),rot=-.1);tag(c,"CAPA QUE PROTEGE",540,1720,56,pop((t-1.3)/.25),fg=(.6,1,.95),ed=(.6,1,.95))
    else:
        k=t-.67*d;B(c,'cocina',1.04);th=-.10*sin(k*6);sl=130*sin(k*6-.6);j=abs(sin(k*6))*26
        spider(c,300,1010,.72,T,look=(1,.7),mood='ok',m='abre',o=talk(t));spr(c,_pan,1400,330,500,1400,1.06,rot=th);spr(c,_egg,380,170,500+sl,1375-j+th*sl,1.06,rot=th*1.5)
        tag(c,"NO SE PEGA",760,1010,58,pop((k-.5)/.25))
def lab(c,t,d,T):
    q=t/d;B(c,'lab',1.04);dip=ease((q-.30)/.18);hy=940+190*dip+18*sin(T*7)*dip
    person(c,690,985,1.02,T,look=(-.9,.5),o=talk(t),hand=None)
    c.set_source_surface(back('lab'),-(BW-W)/2,0);c.rectangle(0,1510,W,500);c.fill()
    # pinzas + pata
    lx=300
    for s in(-1,1):
        for w,k in((26,INK),(13,(.75,.80,.92))):c.set_source_rgb(*k);c.set_line_width(w);c.set_line_cap(C.LINE_CAP_ROUND);c.move_to(lx+s*70,hy-560);c.line_to(lx+s*24,hy-130);c.stroke()
    leg(c,lx,hy-130,lx+20,hy+240,1,1.05)
    spr(c,_glass,400,460,310,1300,1.1);
    for i in range(12):
        u=(T*.7+i*.37)%1;c.set_source_rgba(1,1,1,.85*(1-u));c.set_line_width(5);ell(c,180+(i*67)%260,1480-u*(260+200*(dip)),9+i%3*6,9+i%3*6);c.stroke()
    cartel(c,740,1700,pop((t-.25)/.25),"COSTA RICA","Estudio de 2012")
def lab2(c,t,d,T):
    B(c,'lab',1.08);person(c,540,1020,.92,T,look=(sin(T*3),.8),mood='susto' if t>.9 else 'ok',m='o' if t>.9 else 'abre',o=.4)
    c.set_source_surface(back('lab'),-(BW-W)/2,0);c.rectangle(0,1510,W,500);c.fill()
    for x,lab_,st in((270,"CON CAPA",0),(810,"SIN CAPA",1)):
        for s in(-1,1):shade(c,lambda c:rr(c,x+s*190-20,1130,40,390,14),x+s*190,1330,30,200,(.55,.30,.16),lw=9,p=10)
        u=abs(sin(t*3.2));up=u*150;yy=1290;sag=-up*.75 if st else 0
        strand(c,[(x-185,yy),(x,yy+sag),(x+185,yy)],12)
        for i in(-2,-1,0,1,2):big(c,x+i*62,yy+sag*(1-abs(i)/3),25,T,i)
        fy=yy-14+(sag if st else -up-20);
        for s in(-1,1):
            for w,k in((22,INK),(11,(.75,.80,.92))):c.set_source_rgb(*k);c.set_line_width(w);c.set_line_cap(C.LINE_CAP_ROUND);c.move_to(x+s*60,fy-700);c.line_to(x+s*20,fy-315);c.stroke()
        leg(c,x,fy-330,x,fy,1,.98)
        if st:
            for i in(-1,0,1):big(c,x+i*22,fy+8,20,T,i)
        tag(c,lab_,x,1640,52,pop((t-.1)/.2),fg=LIME if not st else (1,.45,.3),ed=LIME if not st else (1,.45,.3))
def lento(c,t,d,T):
    q=t/d;B(c,'lento',1.05,0,30*q);l=-110*(0.5-.5*cos(t*2.4))
    spider(c,540,1180,1.25,T,look=(.9,.5*sin(t*2.4)),mood='listo',m='son',rate=1.2,rot=.03*sin(t*2.4),lift=(2,1,60*sin(t*1.2),l))
    # tensor de pegamento que se suelta
    tag(c,"DESPACITO…",540,1700,64,pop((q-.72)/.05),rot=-.04)
def mosca(c,t,d,T):
    q=t/d;h=t-1.75;sh=12*math.exp(-h*5)*sin(h*55) if h>0 else 0;B(c,'mosca',1.05+.10*q,sh);e=1 if q>.55 else .35
    x,y=540+sin(T*13)*16*e,1130+cos(T*15)*13*e
    for i,(a,b) in enumerate(((190,840),(150,1210),(330,1530),(890,840),(930,1210),(750,1530))):
        X=x+(a-540)*.45;Y=y+(b-1130)*.5;strand(c,[(a,b),((a+X)/2,(a and (b+Y)/2)+18),(X,Y)],12+4*(q>.6));big(c,a,b,34,T,i);big(c,(a+X)/2,(b+Y)/2+18,22,T,i)
    fly(c,x,y,1.6,T,'ouch' if q>.42 else 'susto','mal' if q>.42 else 'o',rot=.10*sin(T*11)*e,kick=1.8*e)
    if h>0:burst(c,270,740,"¡PUM!",pop(h/.2)*(1 if h<.9 else 1-ease((h-.9)/.2)),-.12)
def fin(c,t,d,T):
    q=t/d;B(c,'fin',1.05,-50*q);r=ease(q*1.05)
    P=lambda r:(230+520*r,1500-420*r)
    for i in range(9):
        k=(r-i/10)/.05
        if k>0:X,Y=P(i/10-.03);tag;c.set_source_rgba(*LIME,.95);c.save();c.translate(X-20,Y+140);c.rotate(.9);ell(c,(-1)**i*34,0,15,24);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(6);c.stroke();c.restore()
    x,y=P(r);spider(c,x,y,1.05,T,walk=1 if q<.93 else 0,look=(.6,.8 if q>.6 else -.5),mood='listo' if q>.6 else 'ok',m='abre',o=talk(t),rot=.1)
def fin2(c,t,d,T):
    z=1.05+.05*ease(t/.4);B(c,'fin2',z);spider(c,540,1270,1.28,T,look=(0,0),m='abre' if t<1.2 else 'son',o=talk(t) if t<1.2 else 0,wink=1.15<t<1.75,wave=1)
    for x,k0,rt in((190,.15,-.2),(890,.3,.2)):
        k=pop((t-k0)/.25)
        if k>0:text(c,"?",x,720+14*sin(T*4+x),230,GOLD,INK,34,rot=rt,scale=k)
F=[caza,caza2,tres,secos,gotas,pelos,capa,lab,lab2,lento,mosca,fin,fin2]
_s=surf(W,H);_s2=surf(W,H)
def scene(s,i,T):
    c=C.Context(s);c.set_line_cap(C.LINE_CAP_ROUND);d=ST[i+1]-ST[i];F[i](c,max(0,T-ST[i]),d,T);motes(c,T)
TR=.30
def frame(T):
    i=max(j for j in range(len(F)) if ST[j]<=T+1e-6);scene(_s,i,T);out=_s
    k=(T-ST[i])/TR
    if i and k<1:   # la escena nueva entra con puntitos
        scene(_s2,i-1,T);c=C.Context(_s2);p=108
        for pas in(0,1):
            c.new_path()
            for a in range(-1,12):
                for b in range(-1,22):
                    x=a*p+(p/2 if b%2 else 0);y=b*p*.866;r=(cl(k*2.1-(x+y)/3000))*p*.70+(9 if pas==0 else 0)
                    if r>10:c.new_sub_path();c.arc(x,y,r,0,2*pi)
            if pas==0:c.set_source_rgb(*LIME);c.fill()
            else:c.save();c.clip();c.set_source_surface(_s,0,0);c.paint();c.restore()
        out=_s2
    c=C.Context(out);caption(c,i,T);out.flush();return out
if __name__=="__main__":
    if sys.argv[1]=='still':
        for a in sys.argv[2:]:
            T=float(a);frame(T).write_to_png(f"st_{T:06.2f}.png")
    else:
        n,N=int(sys.argv[1]),int(sys.argv[2]);tot=round(END*FPS);a,b=tot*n//N,tot*(n+1)//N
        p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','bgr0','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','veryfast','-crf','19',f'tmp{n}.mp4'],stdin=subprocess.PIPE)
        for f in range(a,b):p.stdin.write(bytes(frame(f/FPS).get_data()))
        p.stdin.close();assert p.wait()==0;os.rename(f'tmp{n}.mp4',f'part{n}.mp4')
