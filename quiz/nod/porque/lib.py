import cairocffi as C, math, random, numpy as np, functools, ctypes
_esc=C.Context.scale
if not hasattr(C.Context,'_ok0'):
    C.Context._ok0=1
    C.Context.scale=lambda self,a,b=None:_esc(self,a if abs(a)>1e-3 else 1e-3,(a if b is None else b) if abs(a if b is None else b)>1e-3 else 1e-3)
from math import sin,cos,pi,hypot,atan2
W,H=1080,1920
INK=(.075,.05,.16)
RED=(.95,.22,.15);GOLD=(1,.70,.10);LIME=(.80,1,.15);CREAM=(1,.95,.82);BLUE=(.18,.35,.95)
def hx(s): return tuple(int(s[i:i+2],16)/255 for i in(0,2,4))
def mix(a,b,t): return tuple(x+(y-x)*t for x,y in zip(a,b))
cl=lambda x,a=0,b=1:max(a,min(b,x))
def ease(x): x=cl(x);return x*x*(3-2*x)
def pop(x):
    x=cl(x)
    return 0 if x<=0 else 1+2.2*(x-1)**3+1.2*(x-1)**2
FONT="Archivo Black"
def surf(w,h): return C.ImageSurface(C.FORMAT_ARGB32,int(w),int(h))
def ell(c,x,y,rx,ry,rot=0):
    c.save();c.translate(x,y);c.rotate(rot);c.scale(max(rx,1e-4),max(ry,1e-4));c.new_sub_path();c.arc(0,0,1,0,2*pi);c.restore()
def rr(c,x,y,w,h,r):
    c.new_sub_path();c.arc(x+w-r,y+r,r,-pi/2,0);c.arc(x+w-r,y+h-r,r,0,pi/2);c.arc(x+r,y+h-r,r,pi/2,pi);c.arc(x+r,y+r,r,pi,1.5*pi);c.close_path()
def dots(c,x0,y0,x1,y1,f,col,a,p=11,rot=0):
    """puntitos: f(x,y)->0..1 tamaño"""
    c.set_source_rgba(*col,a);j=0;y=y0
    while y<y1:
        x=x0+(p/2 if j%2 else 0)
        while x<x1:
            r=cl(f(x,y))*p*.60
            if r>.7: c.new_sub_path();c.arc(x,y,r,0,2*pi)
            x+=p
        y+=p*.866;j+=1
    c.fill()
def shade(c,path,cx,cy,rx,ry,col,ink=INK,lw=9,p=11,dark=.62,gloss=True,start=.05,hi=.28):
    """forma con degradado + sombra de puntitos + brillo + contorno"""
    path(c);c.save();c.clip()
    g=C.RadialGradient(cx-rx*.35,cy-ry*.45,min(rx,ry)*.1,cx,cy,max(rx,ry)*1.25)
    g.add_color_stop_rgb(0,*mix(col,(1,1,1),hi));g.add_color_stop_rgb(.45,*col);g.add_color_stop_rgb(1,*mix(col,INK,.42))
    c.set_source(g);c.paint()
    f=lambda x,y:((x-cx)/rx*.62+(y-cy)/ry*.78-start)*1.0
    dots(c,cx-rx*1.2,cy-ry*1.2,cx+rx*1.2,cy+ry*1.2,f,mix(col,INK,.8),dark,p)
    c.restore()
    if gloss: glint(c,cx-rx*.45,cy-ry*.55,rx*.24,ry*.11,-.6)
    if lw: path(c);c.set_line_width(lw);c.set_line_join(C.LINE_JOIN_ROUND);c.set_source_rgb(*ink);c.stroke()
def glint(c,x,y,rx,ry,rot,a=.85):
    c.set_source_rgba(1,1,1,a);ell(c,x,y,rx,ry,rot);c.fill();ell(c,x+rx*1.35*cos(rot),y+rx*1.35*sin(rot),ry*.5,ry*.5);c.fill()
SS=1.5
@functools.lru_cache(None)
def _spr(fn,w,h,args):
    s=surf(w*SS,h*SS);c=C.Context(s);c.scale(SS,SS);c.translate(w/2,h/2);fn(c,*args);s.flush();return s
def spr(c,fn,w,h,x,y,sx=1,sy=None,rot=0,args=(),a=1):
    sy=sx if sy is None else sy
    if abs(sx)<.01 or abs(sy)<.01:return
    s=_spr(fn,w,h,args);c.save();c.translate(x,y);c.rotate(rot);c.scale(sx/SS,sy/SS);c.set_source_surface(s,-w*SS/2,-h*SS/2)
    c.get_source().set_filter(C.FILTER_BILINEAR if max(abs(sx),abs(sy))>.75 else C.FILTER_GOOD)
    c.paint_with_alpha(a) if a<1 else c.paint();c.restore()
def text(c,s,x,y,size,col,ol=None,lw=0,rot=0,scale=1,anchor=.5,a=1):
    c.save();c.translate(x,y);c.rotate(rot);c.scale(scale,scale);c.select_font_face(FONT);c.set_font_size(size)
    e=c.text_extents(s);c.move_to(-e[4]*anchor,size*.35);c.text_path(s)
    if ol: c.set_source_rgba(*ol,a);c.set_line_width(lw);c.set_line_join(C.LINE_JOIN_ROUND);c.stroke_preserve()
    c.set_source_rgba(*col,a);c.fill();c.restore()
def tag(c,s,x,y,size=54,k=1,rot=-.03,bg=(.05,.05,.1),fg=LIME,ed=LIME):
    if k<=0:return
    c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);c.select_font_face(FONT);c.set_font_size(size);w=c.text_extents(s)[4]+size*1.1;h=size*1.7
    c.set_source_rgba(0,0,0,.35);rr(c,-w/2+7,-h/2+10,w,h,18);c.fill()
    rr(c,-w/2,-h/2,w,h,18);c.set_source_rgb(*bg);c.fill_preserve();c.set_source_rgb(*ed);c.set_line_width(6);c.stroke();text(c,s,0,0,size,fg);c.restore()
def _badge(c,n):
    shade(c,lambda c:ell(c,0,0,92,92),0,0,92,92,LIME,lw=11,p=12,dark=.45);text(c,n,0,2,112,INK)
def badge(c,n,x,y,k,rot=0): spr(c,_badge,240,240,x,y,k,rot=rot,args=(n,))
# ---------- fondo ----------
PAL={'mor':('1b1048','5a2391','a13fae','34135f'),'azul':('0b1c63','1f55c4','62b4f5','10327f'),'ocaso':('3b1457','b02f72','ff8a4d','4d1259'),
'verde':('06363c','0f8463','7bdc6c','064a42'),'vino':('2c0820','8c1638','ee4a3f','4a0b28'),'noche':('0a0c3a','2b2a86','7a4fd0','15104f')}
def leaf(c,x,y,L,rot,col,seed=0):
    c.save();c.translate(x,y);c.rotate(rot)
    p=lambda c:(c.move_to(0,0),c.curve_to(L*.25,-L*.30,L*.7,-L*.22,L,0),c.curve_to(L*.7,L*.22,L*.25,L*.30,0,0),c.close_path())
    p(c);c.save();c.clip();g=C.LinearGradient(0,-L*.2,0,L*.2);g.add_color_stop_rgb(0,*mix(col,(1,1,1),.10));g.add_color_stop_rgb(1,*mix(col,INK,.35));c.set_source(g);c.paint()
    dots(c,0,0,L,L*.25,lambda a,b:b/(L*.25)*.9,INK,.35,11);c.restore()
    c.set_source_rgba(*mix(col,(1,1,1),.35),.5);c.set_line_width(4);c.move_to(0,0);c.line_to(L*.94,0)
    for i in range(1,6):
        q=L*i/6.5;w=L*.17*sin(pi*i/6.5)
        for s in(-1,1): c.move_to(q,0);c.line_to(q+L*.09,s*w)
    c.stroke();c.restore()
BW,BH=1240,2200
def bg(name,seed=1,leaves=True,p=17):
    a,b,d,lf=map(hx,PAL[name]);s=surf(BW,BH);c=C.Context(s);R=random.Random(seed)
    g=C.LinearGradient(0,0,0,BH)
    for o,k in((0,a),(.25,mix(a,b,.6)),(.55,b),(1,d)): g.add_color_stop_rgb(o,*k)
    c.set_source(g);c.paint()
    for i in range(9):
        x,y,r=R.uniform(0,BW),R.uniform(300,BH),R.uniform(60,190);c.set_source_rgba(1,1,1,R.uniform(.03,.09));ell(c,x,y,r,r);c.fill()
    g=C.RadialGradient(BW/2,BH*.55,50,BW/2,BH*.55,800);g.add_color_stop_rgba(0,*mix(d,(1,1,1),.35),.55);g.add_color_stop_rgba(1,*d,0);c.set_source(g);c.paint()
    dots(c,0,0,BW,BH,lambda x,y:.30+.42*cl(hypot(x-BW/2,(y-BH*.55)*.7)/800),a,.26,p)
    if leaves:
        cl_=hx(PAL[name][3])
        for i in range(15):
            side=R.random()<.5;y=R.uniform(500,1700);leaf(c,-30 if side else BW+30,y,R.uniform(170,300),R.uniform(-.7,.5) if side else pi+R.uniform(-.5,.7),mix(cl_,b,.15))
        for i in range(12): leaf(c,i*BW/11,BH-20,R.uniform(260,520),-pi/2+R.uniform(-.6,.6),mix(cl_,b,R.choice([0,.25])))
    return s
def bead(c,x,y,r):
    g=C.RadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);g.add_color_stop_rgb(0,1,.93,.55);g.add_color_stop_rgb(.4,1,.74,.12);g.add_color_stop_rgb(1,.86,.45,.03)
    c.set_source(g);ell(c,x,y,r,r);c.fill();c.set_source_rgba(1,1,1,.9);ell(c,x-r*.35,y-r*.4,r*.22,r*.22);c.fill()
def web(s,cx,cy,R,n=14,rings=13,seed=3,lit=False,sy=1.,bs=1,skip=2,beads=True,spin=.1):
    """telaraña: hilos rectos (secos) + vueltas con bolitas"""
    c=C.Context(s);rd=random.Random(seed);A=[spin+2*pi*i/n+rd.uniform(-.06,.06) for i in range(n)]
    P=lambda a,r:(cx+cos(a)*r,cy+sin(a)*r*sy)
    def spokes(col,al,lw):
        c.set_source_rgba(*col,al);c.set_line_width(lw)
        for a in A:c.move_to(cx,cy);c.line_to(*P(a,R*1.9))
        c.stroke()
    if lit:
        for w,al in((34,.10),(20,.18),(11,.95)):spokes(LIME,al,w)
    else: spokes((0,0,0),.25,9);spokes((.96,.94,1),.92,5)
    c.set_source_rgba(.96,.94,1,.9);c.set_line_width(3)
    for r in(18,34,50):
        for i in range(n+1): (c.move_to if i==0 else c.line_to)(*P(A[i%n],r))
        c.stroke()
    for k in range(rings):
        r=R*(.2+.8*k/(rings-1))
        for i in range(n):
            a,b=A[i],A[(i+1)%n]+(2*pi if i==n-1 else 0);x0,y0=P(a,r+R*.8/(rings-1)*i/n);x1,y1=P(b,r+R*.8/(rings-1)*(i+1)/n);m=P((a+b)/2,r*.93+R*.8/(rings-1)*i/n)
            al=.35 if lit else 1
            c.set_source_rgba(1,.72,.15,.8*al);c.set_line_width(4*bs);c.move_to(x0,y0);c.curve_to(x0+(m[0]-x0)*.66,y0+(m[1]-y0)*.66,x1+(m[0]-x1)*.66,y1+(m[1]-y1)*.66,x1,y1);c.stroke()
            if not beads:continue
            q=max(2,int(hypot(x1-x0,y1-y0)/(27*bs)))
            if lit:c.push_group()
            for j in range(q):
                t=(j+.5)/q;x=(1-t)**2*x0+2*t*(1-t)*m[0]+t*t*x1;y=(1-t)**2*y0+2*t*(1-t)*m[1]+t*t*y1;rad=rd.uniform(5.5,10.5)*bs
                if -30<x<BW+30 and -30<y<BH+30: bead(c,x,y,rad)
            if lit:c.pop_group_to_source();c.paint_with_alpha(.45)
    return A
# ---------- ojos/boca ----------
def eyes(c,x,y,d,r,lx=0,ly=0,mood='ok',t=0,seed=0,wink=False):
    b=((t+seed*1.7)%3.1)<.11
    for s in(-1,1):
        X=x+s*d
        c.set_line_cap(C.LINE_CAP_ROUND)
        if mood=='ouch':
            c.set_source_rgb(*INK);c.set_line_width(r*.28);c.move_to(X-s*r*.6,y-r*.6);c.line_to(X+s*-.0+s*r*.5,y);c.line_to(X-s*r*.6,y+r*.6);c.stroke();continue
        if b or (wink and s>0) or mood=='feliz':
            c.set_source_rgb(*INK);c.set_line_width(r*.26);c.arc(X,y+r*.35,r*.75,pi*1.1,pi*1.9);c.stroke();continue
        c.set_source_rgb(1,1,1);ell(c,X,y,r,r*1.12);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(r*.13);c.stroke()
        c.set_source_rgb(*INK);pr=r*(.38 if mood=='susto' else .55);px,py=X+lx*r*.4,y+ly*r*.4;ell(c,px,py,pr,pr);c.fill()
        c.set_source_rgb(1,1,1);ell(c,px-pr*.35,py-pr*.4,pr*.32,pr*.32);c.fill()
        if mood in('listo','enojo'):
            c.set_source_rgb(*INK);c.set_line_width(r*.3);c.move_to(X-r*.9,y-r*(1.35 if s>0 else 1.0)*1.05);c.line_to(X+r*.9,y-r*(1.0 if s>0 else 1.35)*1.05) if mood=='enojo' else c.line_to(X+r*.9,y-r*1.35);c.stroke()
def mouth(c,x,y,w,kind='son',o=0):
    c.set_line_cap(C.LINE_CAP_ROUND);c.set_line_join(C.LINE_JOIN_ROUND)
    if kind=='son' and o<.15:
        c.set_source_rgb(*INK);c.set_line_width(w*.14);c.arc(x,y-w*.35,w*.6,pi*.2,pi*.8);c.stroke()
    elif kind=='mal':
        c.set_source_rgb(1,1,1);rr(c,x-w*.55,y-w*.2,w*1.1,w*.45,w*.12);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(w*.1);c.stroke()
        for i in(-1,0,1):c.move_to(x+i*w*.27,y-w*.2);c.line_to(x+i*w*.27,y+w*.25)
        c.set_line_width(w*.07);c.stroke()
    elif kind=='o': c.set_source_rgb(.35,.03,.08);ell(c,x,y,w*.25,w*.34);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(w*.1);c.stroke()
    else:
        o=max(o,.3);c.new_path();c.move_to(x-w*.55,y-w*.12);c.curve_to(x-w*.45,y+w*o,x+w*.45,y+w*o,x+w*.55,y-w*.12);c.close_path();c.set_source_rgb(.38,.03,.08);c.fill_preserve();c.save();c.clip();c.set_source_rgb(1,.42,.45);ell(c,x,y+w*o*.75,w*.3,w*.25);c.fill();c.restore()
        c.move_to(x-w*.55,y-w*.12);c.curve_to(x-w*.45,y+w*o,x+w*.45,y+w*o,x+w*.55,y-w*.12);c.close_path();c.set_source_rgb(*INK);c.set_line_width(w*.1);c.stroke()
# ---------- ARAÑA (personaje propio: copete, bufanda lima, estrella) ----------
def _abd(c):
    p=lambda c:(c.new_path(),c.move_to(0,-170),c.curve_to(140,-175,185,-30,150,70),c.curve_to(120,160,-120,160,-150,70),c.curve_to(-185,-30,-140,-175,0,-170),c.close_path())
    shade(c,p,0,-10,175,170,RED,lw=13,p=13)
    c.save();c.translate(0,-35);c.new_path()
    for i in range(10):
        a=-pi/2+i*pi/5;r=78 if i%2==0 else 38;(c.move_to if i==0 else c.line_to)(cos(a)*r,sin(a)*r)
    c.close_path();c.set_line_join(C.LINE_JOIN_ROUND);c.set_source_rgb(.45,.04,.10);c.set_line_width(20);c.stroke_preserve();c.set_source_rgb(*CREAM);c.fill_preserve();c.save();c.clip();dots(c,-90,-90,90,90,lambda x,y:(x+y)/130,(.7,.35,.1),.6,11);c.restore();c.restore()
    for x,y,r in((-105,40,15),(105,40,15),(-112,-40,11),(112,-40,11),(-70,95,10),(70,95,10)):c.set_source_rgb(*CREAM);ell(c,x,y,r,r);c.fill()
    glint(c,-88,-108,36,15,-.7)
def _head(c):
    c.set_source_rgb(1,1,1)
    for s in(-1,1):
        c.new_path();c.move_to(s*20,88);c.line_to(s*32,130);c.line_to(s*52,84);c.close_path();c.set_source_rgb(1,1,1);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(7);c.stroke()
    shade(c,lambda c:ell(c,0,0,128,110),0,0,128,110,mix(RED,(1,.4,.2),.15),lw=12,p=11)
    c.set_source_rgba(1,.55,.45,.6)
    for s in(-1,1):ell(c,s*88,38,22,14);c.fill()
    for x,y in((-34,-78),(-12,-86),(12,-86),(34,-78)):c.set_source_rgb(*INK);ell(c,x,y,9,9);c.fill();c.set_source_rgb(1,1,1);ell(c,x-3,y-3,3,3);c.fill()
    # copete
    c.set_line_cap(C.LINE_CAP_ROUND)
    for w,k in((20,INK),(9,(.55,.06,.12))):
        c.set_source_rgb(*k);c.set_line_width(w)
        for dx in(-26,0,28):c.move_to(dx*.3,-104);c.curve_to(dx*.4,-130,dx,-140,dx*1.4,-150-10*(dx==0))
        c.stroke()
def _scarf(c):
    p=lambda c:(c.new_path(),c.move_to(-112,-34),c.curve_to(-60,20,60,20,112,-34),c.line_to(120,8),c.curve_to(60,66,-60,66,-120,8),c.close_path())
    shade(c,p,0,20,120,50,LIME,lw=10,p=10,dark=.5,gloss=False)
def _seg(c,L,hair):
    w=17 if hair else 21
    if hair:
        c.set_source_rgb(*INK);c.set_line_width(4)
        for i in range(12):
            y=-L/2+14+i*L/13
            for s in(-1,1):c.move_to(s*w*.8,y);c.line_to(s*(w+13),y+11)
        c.stroke()
    p=lambda c:rr(c,-w,-L/2-w*.6,2*w,L+w*1.2,w)
    p(c);c.save();c.clip();c.set_source_rgb(*RED);c.paint();c.set_source_rgb(.33,.03,.12)
    for y in((-L*.5-20,40),(-L*.08,L*.2),(L*.38,60)):c.rectangle(-w,y[0],2*w,y[1])
    c.fill();dots(c,-w,-L,w,L,lambda x,y:x/w*.9,INK,.6,9);c.set_source_rgba(1,1,1,.55);rr(c,-w*.55,-L*.42,6,L*.84,3);c.fill();c.restore()
    p(c);c.set_source_rgb(*INK);c.set_line_width(8);c.stroke()
def leg(c,x0,y0,x1,y1,bend,s,A=165,B=190):
    A*=s;B*=s;dx,dy=x1-x0,y1-y0;d=cl(hypot(dx,dy),abs(A-B)+1,(A+B)*.995);a=atan2(dy,dx);k=math.acos(cl((A*A+d*d-B*B)/(2*A*d),-1,1))*bend
    kx,ky=x0+cos(a+k)*A,y0+sin(a+k)*A;ex,ey=x0+cos(a)*d,y0+sin(a)*d
    for p,q,r,L,h in((kx,ky,ex,190,1),(x0,y0,kx,165,0)):pass
    spr(c,_seg,90,270,(kx+ex)/2,(ky+ey)/2,s,s*B/s/190,rot=atan2(ey-ky,ex-kx)-pi/2,args=(190,True))
    spr(c,_seg,90,250,(x0+kx)/2,(y0+ky)/2,s,s*A/s/165,rot=atan2(ky-y0,kx-x0)-pi/2,args=(165,False))
    return ex,ey
HOME=[(-262,-292),(-350,-105),(-338,120),(-215,290)]
def spider(c,x,y,s=1,t=0,walk=0,look=(0,0),mood='ok',m='son',o=0,rot=0,wink=False,wave=0,glasses=0,rate=2.2,lift=None):
    c.save();c.translate(x,y);c.rotate(rot);bob=sin(t*rate*2*pi*(1 if walk else .35))*(7 if walk else 5)*s
    c.push_group() if False else None
    c.set_source_rgba(.05,0,.15,.22);ell(c,16*s,60*s,230*s,190*s);c.fill()
    order=[]
    for i,(hx_,hy) in enumerate(HOME):
        for sd in(-1,1):
            ph=(t*rate+(.5 if (i+(sd>0))%2 else 0))%1;fx,fy=hx_*-sd*-1 if sd<0 else -hx_,hy
            fx=hx_ if sd<0 else -hx_
            if walk:
                q=ph*2 if ph<.5 else 2-ph*2;fx+=(q-.5)*80*walk;fy-=(sin(ph*2*pi)*34 if ph<.5 else 0)
            if wave and i==0 and sd>0:fx,fy=285+34*sin(t*12),-345
            if lift and i==lift[0] and sd==lift[1]:fx+=lift[2];fy+=lift[3]
            leg(c,sd*78*s,(-50+i*30)*s+bob,fx*s*1.06,fy*s*1.06,(1 if sd<0 else -1)*1,s*1.0,205,225)
    spr(c,_abd,420,400,0,-100*s+bob*1.3,.86*s*(1+.012*sin(t*5)))
    c.save();c.translate(0,62*s+bob);c.rotate(.04*sin(t*3.1));c.scale(s,s);spr(c,_head,320,360,0,20,1)
    if glasses<1:eyes(c,0,0+18,46,33,*look,mood,t,wink=wink)
    if glasses>0:
        gy=18-(1-glasses)*330;c.set_source_rgb(.04,.04,.09)
        for sd in(-1,1):rr(c,sd*50-43,gy-28,86,58,20);c.fill();
        c.rectangle(-14,gy-20,28,12);c.fill();c.set_source_rgba(1,1,1,.6);c.set_line_width(8);c.set_line_cap(C.LINE_CAP_ROUND)
        for sd in(-1,1):c.move_to(sd*50-26,gy+8);c.line_to(sd*50-6,gy-14)
        c.stroke()
    mouth(c,0,74,40,m,o);c.restore();c.restore()
# ---------- MOSCA (casco amarillo) ----------
def _wing(c):
    p=lambda c:(c.new_path(),c.move_to(0,110),c.curve_to(-85,40,-80,-110,0,-120),c.curve_to(80,-110,85,40,0,110),c.close_path())
    p(c);g=C.LinearGradient(0,-120,0,110);g.add_color_stop_rgba(0,.95,.98,1,.80);g.add_color_stop_rgba(1,.65,.75,1,.55);c.set_source(g);c.fill_preserve()
    c.save();c.clip();dots(c,-90,-120,90,110,lambda x,y:x/80,(.3,.35,.8),.4,11);c.restore();p(c);c.set_source_rgb(*INK);c.set_line_width(7);c.stroke()
    c.set_source_rgba(.2,.2,.55,.5);c.set_line_width(4)
    for q in(-34,0,34):c.move_to(0,96);c.curve_to(q,40,q,-20,q*1.1,-84)
    c.stroke()
def _fbody(c):
    p=lambda c:ell(c,0,0,92,122);shade(c,p,0,0,92,122,BLUE,lw=11,p=12)
    p(c);c.save();c.clip();c.set_source_rgba(.05,.07,.4,.8);c.set_line_width(17)
    for y in(-52,-8,36):c.new_path();c.move_to(-100,y-16);c.curve_to(-40,y+20,40,y+20,100,y-16);c.stroke()
    c.restore();glint(c,-42,-76,22,10,-.7)
def _fhead(c):
    shade(c,lambda c:ell(c,0,0,98,84),0,0,98,84,mix(BLUE,(.4,.6,1),.25),lw=11,p=11)
    for s in(-1,1):
        shade(c,lambda c:ell(c,s*56,4,48,54),s*56,4,48,54,(.80,.16,.62),lw=8,p=9)
    # casco
    p=lambda c:(c.new_path(),c.move_to(-88,-44),c.curve_to(-80,-135,80,-135,88,-44),c.curve_to(40,-64,-40,-64,-88,-44),c.close_path());shade(c,p,0,-85,88,45,(1,.78,.12),lw=10,p=10)
def fly(c,x,y,s=1,t=0,mood='susto',m='o',rot=0,flap=1,kick=1,glue=True,look=(0,0),o=0,feet=None):
    c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s)
    for sd in(-1,1):spr(c,_wing,190,260,sd*86,-116,1*(1-.35*abs(sin(t*38))*flap),1,rot=sd*(.75+.25*sin(t*38)*flap))
    for i,(hx_,hy) in enumerate(((-190,-30),(-205,70),(-150,170))):
        for sd in(-1,1):
            fx=(hx_ if sd<0 else -hx_)+kick*16*sin(t*19+i*2+sd);fy=hy+kick*16*cos(t*17+i+sd)
            x0,y0=sd*62,(i-1)*34;kx,ky=(x0+fx)/2+sd*14,(y0+fy)/2-38
            for w,k in((21,INK),(10,(.22,.32,.85))):
                c.set_source_rgb(*k);c.set_line_width(w);c.set_line_cap(C.LINE_CAP_ROUND);c.set_line_join(C.LINE_JOIN_ROUND);c.move_to(x0,y0);c.line_to(kx,ky);c.line_to(fx,fy);c.stroke()
            if glue:bead(c,fx,fy,18);bead(c,fx+12,fy+13,10)
    spr(c,_fbody,220,280,0,-26,1);c.save();c.translate(0,74);c.rotate(.05*sin(t*9));spr(c,_fhead,250,280,0,0,1);eyes(c,0,6,55,27,*look,mood,t,1);mouth(c,0,60,38,m,o);c.restore();c.restore()
# ---------- PERSONA ----------
SK=(.86,.60,.42)
def _phead(c,kind):
    hair=(.16,.09,.10)
    if kind=='a':
        shade(c,lambda c:(ell(c,0,-30,152,150)),0,-30,152,150,hair,lw=9,p=12);shade(c,lambda c:ell(c,0,-180,64,56),0,-180,64,56,hair,lw=9,p=11)
    for s in(-1,1):shade(c,lambda c:ell(c,s*128,14,26,32),s*128,14,26,32,SK,lw=0,gloss=False)
    shade(c,lambda c:rr(c,-126,-116,252,250,112),0,8,130,128,SK,lw=0,p=11,dark=.38,gloss=False,start=.15)
    c.set_source_rgba(1,.35,.3,.35)
    for s in(-1,1):ell(c,s*78,58,26,17);c.fill()
    p=lambda c:(c.new_path(),c.move_to(-134,-8),c.curve_to(-140,-150,140,-150,134,-8),c.curve_to(90,-60,40,-84,-20,-88),c.curve_to(-70,-70,-110,-50,-134,-8),c.close_path());shade(c,p,0,-80,134,70,hair,lw=0,p=12)
    c.set_source_rgba(.4,.2,.12,.8);c.set_line_width(6);c.set_line_cap(C.LINE_CAP_ROUND);c.arc(0,34,11,-.3,2.2);c.stroke()
def _pbody(c):
    p=lambda c:rr(c,-140,-170,280,420,70);shade(c,p,0,0,150,220,(.93,.95,1),lw=9,p=13,dark=.45,hi=.6)
    c.new_path();c.move_to(-52,-170);c.line_to(0,-20);c.line_to(52,-170);c.close_path();c.set_source_rgb(.10,.72,.62);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(7);c.stroke()
    c.move_to(0,-20);c.line_to(0,250);c.set_line_width(6);c.stroke()
def person(c,x,y,s,t,look=(0,0),m='abre',o=.3,mood='ok',hand=None,hand2=None):
    c.save();c.translate(x,y);c.scale(s,s);b=sin(t*3)*4;spr(c,_pbody,340,480,0,300,1)
    c.save();c.translate(0,b);c.rotate(.03*sin(t*2.3));spr(c,_phead,360,520,0,0,1,args=('a',));eyes(c,0,-2,54,32,*look,mood,t,2)
    c.set_source_rgb(*INK);c.set_line_width(8)
    for sd in(-1,1):ell(c,sd*54,-2,46,46);c.stroke()
    c.move_to(-9,-4);c.line_to(9,-4);c.stroke();mouth(c,0,82,54,m,o);c.restore()
    for h,sd in((hand,1),(hand2,-1)):
        if h:
            X,Y=(h[0]-x)/s,(h[1]-y)/s
            for w,k in((76,INK),(60,(.86,.89,.98))):c.set_source_rgb(*k);c.set_line_width(w);c.set_line_cap(C.LINE_CAP_ROUND);c.move_to(sd*112,190);c.line_to(X,Y);c.stroke()
            shade(c,lambda c:ell(c,X,Y,38,38),X,Y,38,38,SK,lw=0,gloss=False,p=9)
    c.restore()
