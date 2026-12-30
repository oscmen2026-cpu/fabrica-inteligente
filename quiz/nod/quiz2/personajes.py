# PERSONAJES ARMADOS (Oscar, 28/12/2026: «el camarón es una figura, no es como los de la araña»).
# Cada animal se arma por partes que se mueven solas: patas que caminan, cola, aletas, antenas, tentáculos, brazos. Todos ven a la IZQUIERDA; centro (0,0); miden unos 600.
from base import *
from lib import _wing
import math
TAU=2*pi
def curva(c,P):
    c.move_to(*P[0])
    for i in range(1,len(P)-1):x,y=P[i];X,Y=(x+P[i+1][0])/2,(y+P[i+1][1])/2;a=c.get_current_point();c.curve_to(a[0]+(x-a[0])*2/3,a[1]+(y-a[1])*2/3,X+(x-X)*2/3,Y+(y-Y)*2/3,X,Y)
    c.line_to(*P[-1])
def tira(c,P,w0,w1,col,ink=9,luz=True,anillos=None):
    """miembro que se adelgaza de w0 a w1 siguiendo los puntos P"""
    Q=[];n=22
    for i in range(n+1):
        u=i/n*(len(P)-1);k=min(int(u),len(P)-2);f=u-k;p0=P[max(k-1,0)];p1=P[k];p2=P[k+1];p3=P[min(k+2,len(P)-1)]
        Q.append(tuple(.5*((2*p1[j])+(-p0[j]+p2[j])*f+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*f*f+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*f**3) for j in(0,1)))
    L=[];R=[]
    for i,(x,y) in enumerate(Q):
        a=Q[max(i-1,0)];b=Q[min(i+1,n)];d=hypot(b[0]-a[0],b[1]-a[1]) or 1;w=(w0+(w1-w0)*i/n)/2;nx,ny=-(b[1]-a[1])/d*w,(b[0]-a[0])/d*w;L.append((x+nx,y+ny));R.append((x-nx,y-ny))
    def camino():
        c.new_path();c.move_to(*L[0]);[c.line_to(*q) for q in L[1:]];a=atan2(L[-1][1]-Q[-1][1],L[-1][0]-Q[-1][0]);c.arc_negative(*Q[-1],w1/2,a,a-pi);[c.line_to(*q) for q in R[::-1]];a=atan2(R[0][1]-Q[0][1],R[0][0]-Q[0][0]);c.arc_negative(*Q[0],w0/2,a,a-pi);c.close_path()
    c.set_line_join(C.LINE_JOIN_ROUND);camino();c.set_source_rgb(*INK);c.set_line_width(ink*2);c.stroke_preserve();c.set_source_rgb(*col);c.fill();c.save();camino();c.clip()
    c.set_line_cap(C.LINE_CAP_ROUND);c.set_source_rgba(*mix(col,INK,.6),.55);c.set_line_width(max(w0*.32,3));c.move_to(*L[0]);[c.line_to(*q) for q in L[1:]];(c.new_path(),c.move_to(*(L if Q[0][0]>Q[-1][0] else R)[0]),[c.line_to(*q) for q in (L if Q[0][0]>Q[-1][0] else R)[1:]]);c.stroke()
    if anillos:
        c.set_source_rgb(*anillos)
        for i in range(3,n,6):c.set_line_width(max(w0*.28,4));c.set_line_cap(C.LINE_CAP_BUTT);c.move_to(*L[i]);c.line_to(*R[i]);c.stroke()
    if luz:c.set_source_rgba(1,1,1,.5);c.set_line_cap(C.LINE_CAP_ROUND);c.set_line_width(max(w0*.12,3));m=[((a[0]*.72+b[0]*.28),(a[1]*.72+b[1]*.28)) for a,b in zip(*((R,L) if Q[0][0]>Q[-1][0] else (L,R)))][2:n-6];c.move_to(*m[0]);[c.line_to(*q) for q in m[1:]];c.stroke()
    c.restore();return Q[-1]
def codo(x0,y0,x1,y1,A,B,b=1):
    dx,dy=x1-x0,y1-y0;d=cl(hypot(dx,dy),abs(A-B)+1,(A+B)*.995);a=atan2(dy,dx);k=math.acos(cl((A*A+d*d-B*B)/(2*A*d),-1,1))*b;return (x0+cos(a+k)*A,y0+sin(a+k)*A),(x0+cos(a)*d,y0+sin(a)*d)
def pata(c,x0,y0,x1,y1,A,B,b,w,col,pie=None,anillos=None):
    k,e=codo(x0,y0,x1,y1,A,B,b);tira(c,[k,((k[0]+e[0])/2,(k[1]+e[1])/2),e],w*.82,w*.5,col,7,anillos=anillos);tira(c,[(x0,y0),((x0+k[0])/2,(y0+k[1])/2),k],w,w*.82,col,7)
    if pie:shade(c,lambda c:ell(c,e[0]-pie*.25,e[1],pie,pie*.55),e[0]-pie*.25,e[1],pie,pie*.55,mix(col,INK,.35),lw=8,p=8,gloss=False)
    return e
def paso(T,f,an,al,v=1.7):
    """pie que camina: apoyado va hacia atrás, en el aire regresa. Da (dx,dy)"""
    u=(T*v+f)%1;return ((-an+2*an*u/.6),0) if u<.6 else (an-2*an*(u-.6)/.4,-al*sin((u-.6)/.4*pi))
class Q_:  # lo que hace en este momento
    def __init__(s,T,mood,act):s.T=T;s.m=mood;s.anda=act=='camina';s.ataca=act=='ataca';s.duele=mood=='ouch';s.susto=mood=='susto';s.v=1.9 if s.anda else .6;s.am=1 if s.anda else (.35 if not s.susto else .6)
# ---------- CAMARÓN ----------
def _cabcam(c,col):
    p=lambda c:(c.new_path(),c.move_to(150,-118),c.curve_to(60,-176,-70,-160,-142,-86),c.line_to(-236,-116),c.line_to(-176,-34),c.curve_to(-196,40,-130,118,-20,132),c.curve_to(70,142,130,120,158,86),c.curve_to(110,20,110,-50,150,-118),c.close_path());shade(c,p,-10,-10,170,140,col,lw=14,p=13)
    c.set_source_rgba(*mix(col,INK,.45),.8);c.set_line_width(8);c.set_line_cap(C.LINE_CAP_ROUND);c.move_to(64,-126);c.curve_to(20,-40,30,50,84,116);c.stroke();c.set_source_rgba(1,.62,.45,.75);ell(c,-20,56,30,18);c.fill();glint(c,-46,-108,44,15,-.25)
def _anillo(c,col,r):
    p=lambda c:(c.new_path(),c.move_to(-62,-r),c.curve_to(0,-r*1.18,50,-r*1.02,66,-r*.72),c.curve_to(54,-r*.1,54,r*.4,58,r*.80),c.curve_to(10,r*1.12,-40,r*1.02,-62,r*.9),c.curve_to(-88,r*.3,-88,-r*.4,-62,-r),c.close_path());shade(c,p,0,0,72,r,col,lw=12,p=11,gloss=False);c.save();p(c);c.clip();c.set_source_rgba(1,1,1,.30);c.rectangle(-62,-r*1.2,20,r*2.4);c.fill();c.restore();glint(c,-14,-r*.78,20,8,-.1)
def _aleta(c,col):p=lambda c:(c.new_path(),c.move_to(-10,-24),c.curve_to(40,-70,150,-66,172,-6),c.curve_to(150,54,40,60,-10,24),c.close_path());shade(c,p,80,0,95,58,col,lw=11,p=10)
def _pinza(c,col,arriba):
    if arriba:p=lambda c:(c.new_path(),c.move_to(16,-20),c.curve_to(-10,-86,-120,-104,-190,-40),c.curve_to(-196,-14,-176,-6,-160,-14),c.curve_to(-110,-32,-60,-10,0,10),c.close_path());shade(c,p,-90,-44,105,46,col,lw=12,p=10,gloss=False);glint(c,-112,-66,24,8,.05)
    else:p=lambda c:(c.new_path(),c.move_to(92,-44),c.curve_to(40,-104,-40,-70,-54,-20),c.curve_to(-100,6,-150,-4,-176,6),c.curve_to(-186,52,-90,92,0,86),c.curve_to(80,80,112,20,92,-44),c.close_path());shade(c,p,-20,0,130,86,col,lw=13,p=12,gloss=False);glint(c,14,-50,30,11,-.45)
def camaron(c,q,col=(.98,.30,.16),c2=(1,.58,.16),pistola=True,abre=None,look=(0,0),m='son',o=0):
    T=q.T;ond=sin(T*TAU*(.9 if q.anda else .45));
    if abre is None:abre=(.75+.25*sin(T*3)) if not q.ataca else 0
    # patas de atrás, cola que se dobla, patas nadadoras
    A=-.10+.05*ond+(.28 if q.susto or q.duele else 0);x,y=118,-8;S=[]
    for i in range(6):S.append((x,y,A));A+=.20+.055*ond+(.12 if q.susto or q.duele else 0);r=106-i*12;x+=cos(A)*(74-i*4);y+=sin(A)*(74-i*4)
    for i in range(1,6):
        X,Y,a=S[i];r=100-i*12;b=.5*sin(T*(9 if q.anda else 4)-i*.8);p0=(X-sin(a)*r*.8,Y+cos(a)*r*.8);an=a+pi/2+.35+b;tira(c,[p0,(p0[0]+cos(an)*40,p0[1]+sin(an)*40),(p0[0]+cos(an+.3)*82,p0[1]+sin(an+.3)*82)],26,12,c2,6)
    for g in(-.75,.75,-.36,.36,0):spr(c,_aleta,400,170,x-10*cos(A),y-10*sin(A),.92,rot=A+g*(1+.18*sin(T*5)),args=(c2 if abs(g)>.3 else col,))
    for i in range(5,-1,-1):X,Y,a=S[i];spr(c,_anillo,220,290,X,Y,1.02,rot=a,args=(col if i%2==0 else c2,112-i*13))
    for i in range(5):
        dx,dy=paso(T,i*.37,34*q.am,34*q.am,q.v);x0=88-i*38;pata(c,x0,92,x0-26+dx-10*(i-2),268+dy,108,112,1,30,c2 if i%2 else mix(col,INK,.12),anillos=mix(c2,(1,1,1),.4))
    # antenas largas
    for i,(l,a0) in enumerate(((430,-2.62),(400,-2.25),(150,-2.9))):
        P=[(-176,-70)];a=a0+.05*sin(T*2+i)
        for k in range(1,6):a+=(.20 if i<2 else -.12)*(1+.45*sin(T*2.6-k*.7+i));P.append((P[-1][0]+cos(a)*l/5,P[-1][1]+sin(a)*l/5))
        tira(c,P,17,7,col,5,luz=False)
    # pinza chica, detrás
    ch=sin(T*3.3)*18;pata(c,-70,86,-196,190+ch,92,92,1,34,col);c.save();c.translate(-206,196+ch);c.rotate(-.25);c.scale(.40,.40);c.save();c.translate(-54,-20);c.rotate(.22+.2*sin(T*6));spr(c,_pinza,440,240,0,0,1,args=(col,True));c.restore();spr(c,_pinza,440,240,0,0,1,args=(col,False));c.restore()
    px,py=-228+(-46 if q.ataca else 10*sin(T*2.2)),84+12*sin(T*2.2+1)
    if pistola:pata(c,-40,104,px+92,py+34,70,70,1,46,col)
    c.save();c.translate(0,5*sin(T*3.1));c.rotate(.03*sin(T*2.3));spr(c,_cabcam,480,340,0,0,1.06,args=(col,))
    eyes(c,-92,-66,50,45,*look,q.m,T);mouth(c,-104,34,50,m,o);c.restore()
    if pistola: # la pinzota
        c.save();c.translate(px,py);c.rotate(.10+.05*sin(T*2.1));c.scale(1.06,1.06);c.save();c.translate(-34,-34);c.rotate(.62*abre);spr(c,_pinza,440,240,0,0,1,args=(c2,True));c.restore();spr(c,_pinza,440,240,0,0,1,args=(col,False));c.restore()
# ---------- PECES ----------
def _cpez(c,col,panza,rayas):
    p=lambda c:(c.new_path(),c.move_to(-230,10),c.curve_to(-190,-130,-40,-176,90,-120),c.curve_to(160,-90,200,-50,214,0),c.curve_to(200,50,150,100,80,124),c.curve_to(-50,166,-190,130,-230,10),c.close_path());shade(c,p,-10,-6,215,150,col,lw=0,p=13);p(c);c.save();c.clip();c.set_source_rgba(*panza,.92);ell(c,-40,140,230,86);c.fill()
    c.set_source_rgba(*mix(col,INK,.5),.55);c.set_line_width(9)
    if rayas:
        for x in(20,90,150):c.new_path();c.move_to(x,-170);c.curve_to(x+34,-60,x+34,60,x,170);c.set_line_width(22);c.stroke()
    else:
        for i in range(9):x=0+(i%3)*58+(i//3%2)*28;y=-62+(i//3)*48;c.new_path();c.arc(x,y,20,-pi*.5,pi*.5);c.stroke()
    c.restore();p(c);c.set_source_rgb(*INK);c.set_line_width(14);c.stroke();glint(c,-70,-108,46,14,-.12)
def _cola(c,col):p=lambda c:(c.new_path(),c.move_to(0,-26),c.curve_to(60,-60,110,-140,176,-150),c.curve_to(130,-60,130,60,176,150),c.curve_to(110,140,60,60,0,26),c.close_path());shade(c,p,90,0,90,140,col,lw=13,p=11,gloss=False)
def _dorsal(c,col):p=lambda c:(c.new_path(),c.move_to(-90,40),c.curve_to(-50,-60,30,-120,110,-110),c.curve_to(80,-40,100,10,120,50),c.close_path());shade(c,p,10,-30,100,75,col,lw=12,p=10,gloss=False)
def pez(c,q,col=(.20,.62,.98),c2=(1,.72,.12),panza=(.86,.96,1),rayas=False,look=(0,0),m='son',o=0):
    T=q.T;v=11 if q.anda else 5;w=0 if q.duele else sin(T*v);spr(c,_dorsal,260,220,30,-150,1.05,rot=.05*sin(T*v-.6),args=(c2,))
    c.save();c.translate(196,0);c.rotate(.10*w);spr(c,_cola,400,340,0,0,1.02*(.80+.20*sin(T*v-.9)),1.02,args=(c2,));c.restore()
    spr(c,_cpez,500,340,0,0,1,1+.02*sin(T*3),args=(col,panza,rayas));eyes(c,-112,-46,50,46,*look,q.m,T,3);mouth(c,-140,52,52,m,o)
    c.save();c.translate(10,52);c.rotate(1.15+.45*sin(T*v*.8));spr(c,_aleta,400,170,0,0,.62,args=(c2,));c.restore()
def _ctib(c,col,panza,tipo):
    p=lambda c:(c.new_path(),c.move_to(-262,-6),c.curve_to(-200,-104,-40,-142,90,-96),c.curve_to(170,-66,232,-34,262,-20),c.line_to(262,22),c.curve_to(190,60,60,112,-60,108),c.curve_to(-170,100,-240,60,-262,-6),c.close_path());shade(c,p,0,-10,250,122,col,lw=0,p=13);p(c);c.save();c.clip();c.set_source_rgb(*panza);c.new_path();c.move_to(-280,14);c.curve_to(-120,60,80,40,280,6);c.line_to(280,160);c.line_to(-280,160);c.close_path();c.fill();dots(c,-262,20,262,120,lambda x,y:(x/250*.5+y/120*.6-.2),INK,.35,12)
    if tipo=='tiburon':
        c.set_source_rgb(*INK);c.set_line_width(8);c.set_line_cap(C.LINE_CAP_ROUND)
        for k in(0,1,2):c.new_path();c.move_to(4+k*26,-34);c.curve_to(-10+k*26,-10,-10+k*26,14,4+k*26,36);c.stroke()
    if tipo=='ballena':
        c.set_source_rgba(*mix(col,INK,.5),.6);c.set_line_width(6)
        for k in range(5):c.new_path();c.move_to(-240+k*14,40+k*13);c.curve_to(-120,66+k*13,-20,66+k*12,70,48+k*10);c.stroke()
    c.restore();p(c);c.set_source_rgb(*INK);c.set_line_width(14);c.stroke();glint(c,-90,-84,50,13,-.12)
def nadador(c,q,col=(.42,.52,.66),panza=(.95,.97,1),tipo='tiburon',look=(0,0),m='son',o=0):
    T=q.T;v=8 if q.anda else 3.6;w=0 if q.duele else sin(T*v)
    if tipo!='ballena':spr(c,_dorsal,260,220,40,-138,1.0 if tipo=='tiburon' else .7,rot=.03*sin(T*v),args=(col,))
    c.save();c.translate(248,0);c.rotate(.12*w);spr(c,_cola,400,340,0,0,.86*((.8+.2*sin(T*v-.9)) if tipo=='tiburon' else 1),.92 if tipo=='tiburon' else .55+.38*w,args=(col,));c.restore()
    if tipo=='ballena':
        for i in range(7):
            u=(T*.9+i/7)%1;d=(-1 if i%2 else 1);c.set_source_rgba(.85,.97,1,.9*(1-u));ell(c,-40+d*70*u,-140-170*sin(u*pi*.8),17*(1-u*.4),17*(1-u*.4));c.fill()
    spr(c,_ctib,580,320,0,0,1.06 if tipo!='ballena' else 1.1,1 if tipo!='ballena' else 1.32,args=(col,panza,tipo));eyes(c,-142,-40,42,34,*look,q.m,T,2)
    if tipo=='tiburon' and m in('mal','abre'):
        c.new_path();c.move_to(-236,22);c.curve_to(-190,30+50*max(o,.5),-120,40+44*max(o,.5),-84,26);c.curve_to(-130,22,-190,20,-236,22);c.close_path();c.set_source_rgb(.38,.03,.08);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(8);c.stroke();c.set_source_rgb(1,1,1)
        for i in range(6):x=-218+i*23;c.move_to(x,23);c.line_to(x+9,42);c.line_to(x+19,24);c.close_path();c.fill()
    else:mouth(c,-160,32,54,m,o)
    c.save();c.translate(-6,54);c.rotate(1.0+.3*sin(T*v*.7));spr(c,_aleta,400,170,0,0,.86,args=(mix(col,INK,.12),));c.restore()
# ---------- CANGREJO ----------
def _ccang(c,col):
    p=lambda c:(c.new_path(),c.move_to(-190,-20),c.curve_to(-150,-130,150,-130,190,-20),c.curve_to(190,70,90,120,0,120),c.curve_to(-90,120,-190,70,-190,-20),c.close_path());shade(c,p,0,0,190,120,col,lw=14,p=13);c.set_source_rgba(1,.75,.5,.6)
    for x,y,r in((-110,-40,14),(110,-40,14),(-140,10,10),(140,10,10)):ell(c,x,y,r,r);c.fill()
def cangrejo(c,q,col=(.96,.26,.16),c2=(1,.55,.20),look=(0,0),m='son',o=0):
    T=q.T
    for sd in(-1,1):
        for i in range(4):dx,dy=paso(T,i*.27+(sd>0)*.5,30*q.am,34*q.am,q.v);pata(c,sd*(150-i*22),40+i*18,sd*(330-i*48)+dx,215+i*10+dy,120,130,-sd,30,c2 if i%2 else col)
        up=sin(T*3+sd)*20-(60 if q.m in('feliz','enojo') or q.ataca else 0);hx_,hy=sd*300,-150+up;pata(c,sd*150,-40,hx_,hy,110,110,sd,38,col)
        c.save();c.translate(hx_,hy-10);c.scale(-sd*.72,.72);c.rotate(.9);c.save();c.translate(-34,-34);c.rotate(.35+.30*sin(T*5+sd));spr(c,_pinza,440,240,0,0,1,args=(c2,True));c.restore();spr(c,_pinza,440,240,0,0,1,args=(col,False));c.restore()
    for sd in(-1,1):tira(c,[(sd*52,-80),(sd*56,-120),(sd*56,-150)],22,18,col,8)
    spr(c,_ccang,460,320,0,0,1,args=(col,));eyes(c,0,-168,56,46,*look,q.m,T);mouth(c,0,24,76,m,o)
# ---------- CUATRO PATAS ----------
def _cuerpo4(c,rx,ry,col,panza,marca,cm):
    p=lambda c:(c.new_path(),c.move_to(-rx,-ry*.25),c.curve_to(-rx,-ry*1.12,-rx*.3,-ry*1.06,rx*.2,-ry*.98),c.curve_to(rx*.8,-ry*1.02,rx,-ry*.7,rx,-ry*.05),c.curve_to(rx,ry*.9,rx*.5,ry,0,ry*.96),c.curve_to(-rx*.6,ry*1.02,-rx,ry*.75,-rx,-ry*.25),c.close_path());shade(c,p,0,0,rx,ry,col,lw=0,p=13,gloss=False);p(c);c.save();c.clip();c.set_source_rgba(*panza,.85);ell(c,-rx*.05,ry*1.02,rx*.8,ry*.42);c.fill();R=random.Random(4)
    if marca=='rayas':
        c.set_source_rgb(*cm);c.set_line_cap(C.LINE_CAP_ROUND)
        for i in range(7):x=-rx*.8+i*rx*.27;c.set_line_width(rx*.085);c.new_path();c.move_to(x,-ry*1.1);c.curve_to(x+16,-ry*.4,x-10,ry*.1,x+12,ry*.42);c.stroke()
    elif marca in('manchas','puntos'):
        c.set_source_rgb(*cm)
        for i in range(9 if marca=='manchas' else 20):r=R.uniform(.16,.28)*rx if marca=='manchas' else rx*.07;ell(c,-rx*.85+(i%5)*rx*.42+R.uniform(-14,14),-ry*.75+(i//5)*ry*.46+R.uniform(-10,10),r,r*.8,R.uniform(-.6,.6));c.fill()
    elif marca=='lana':
        c.set_source_rgba(*cm,.7);c.set_line_width(7)
        for i in range(22):c.new_path();c.arc(-rx*.85+(i%6)*rx*.33+(i//6%2)*20,-ry*.7+(i//6)*ry*.45,18,pi*.1,pi*1.1);c.stroke()
    c.restore();p(c);c.set_source_rgb(*INK);c.set_line_width(14);c.stroke();glint(c,-rx*.3,-ry*.76,rx*.2,ry*.09,-.08)
def _oreja(c,t,col,den):
    P={'tri':((-34,30),(-30,-40),(-8,-96),(6,-96),(34,-30),(40,30)),'larga':((-26,30),(-44,-60),(-34,-170),(18,-170),(36,-60),(26,30))}
    if t in P:
        a,b,d,e,f,g=P[t];p=lambda c:(c.new_path(),c.move_to(*a),c.curve_to(*b,*d,*((d[0]+e[0])/2,d[1]-6)),c.curve_to(*e,*f,*g),c.close_path());shade(c,p,0,-30,40,70,col,lw=11,p=9,gloss=False);c.save();c.scale(.5,.62);p(c);c.restore();c.set_source_rgb(*den);c.fill()
    elif t=='caida':p=lambda c:(c.new_path(),c.move_to(-20,-20),c.curve_to(30,-40,70,20,52,96),c.curve_to(36,130,-6,110,-18,60),c.close_path());shade(c,p,20,40,45,80,col,lw=11,p=9,gloss=False)
    elif t=='elefante':p=lambda c:(c.new_path(),c.move_to(-30,-90),c.curve_to(60,-150,170,-90,160,20),c.curve_to(150,130,60,150,-10,90),c.close_path());shade(c,p,60,0,110,120,col,lw=13,p=12,gloss=False)
    else:shade(c,lambda c:ell(c,0,-16,46,46),0,-16,46,46,col,lw=11,p=9,gloss=False);c.set_source_rgb(*den);ell(c,0,-14,25,25);c.fill()
def _cab4(c,r,hoc,col,choc,nariz,ch_h):
    shade(c,lambda c:ell(c,0,0,r,r*.94),0,0,r,r*.94,col,lw=13,p=11)
    if hoc:shade(c,lambda c:rr(c,-r*.62-hoc,r*.02,hoc+r*.62,r*ch_h,r*ch_h*.48),-r*.5-hoc*.4,r*.3,hoc*.8,r*.4,choc,lw=12,p=10,gloss=False,hi=.45);c.set_source_rgb(*nariz);ell(c,-r*.60-hoc+8,r*.14,r*.17,r*.14);c.fill();glint(c,-r*.64-hoc+4,r*.09,r*.05,r*.025,0)
    c.set_source_rgba(1,.5,.45,.45);ell(c,r*.34,r*.42,r*.17,r*.10);c.fill()
def cuatro(c,q,col=(.80,.52,.28),panza=(1,.9,.75),rx=190,ry=118,pl=190,pw=52,cue=70,r=112,hoc=60,ore='tri',cola='larga',marca='',cm=INK,extra='',choc=None,nariz=INK,cch=.62,cc=None,look=(0,0),m='son',o=0):
    T=q.T;ob=mix(col,INK,.18);by=-60+(8*abs(sin(T*q.v*TAU)) if q.anda else 3*sin(T*3));gy=by+ry*.55+pl
    def P(x,f,cl_):dx,dy=paso(T,f,(62 if q.anda else 0),(46 if q.anda else 0),q.v*.8);pata(c,x,by+ry*.45,x+dx,gy+dy-14,pl*.56,pl*.60,-1 if x>0 else 1,pw,cl_,pie=pw*.62)
    P(rx*.62,.5,ob);P(-rx*.52,0,ob)
    w=sin(T*(7 if q.m=='feliz' else 3.2));x0,y0=rx*.92,by-ry*.4
    if cola=='larga':tira(c,[(x0,y0),(x0+60,y0-30),(x0+112,y0-90+20*w),(x0+120+44*w,y0-180)],34,20,cc or col,9)
    elif cola=='borla':e=tira(c,[(x0,y0),(x0+60,y0+14),(x0+78+20*w,y0+90),(x0+70+44*w,y0+150)],22,14,col,8);shade(c,lambda c:ell(c,e[0],e[1]+14,24,36),e[0],e[1]+14,24,36,cc or ob,lw=9,p=8,gloss=False)
    elif cola=='esponja':tira(c,[(x0-10,y0+20),(x0+80,y0-10),(x0+130,y0-110+16*w),(x0+70+30*w,y0-220)],60,84,cc or col,10)
    elif cola=='gruesa':tira(c,[(x0-60,by),(x0+90,by+20),(x0+220,by+50+16*w),(x0+330,by+30+50*w)],120,18,col,11)
    elif cola:shade(c,lambda c:ell(c,x0+18,y0,40,36),x0+18,y0,40,36,cc or col,lw=11,p=9)
    if extra=='joroba':
        for x in((0,) if marca!='dos' else(-70,80)):shade(c,lambda c:ell(c,x,by-ry*.95,82,84),x,by-ry*.95,82,84,col,lw=13,p=11)
    spr(c,_cuerpo4,2*rx+60,2*ry+60,0,by,1,args=(rx,ry,col,panza,marca if marca!='dos' else '',cm))
    if extra=='concha':
        s_=lambda c:(c.new_path(),c.move_to(-rx*1.05,by+20),c.curve_to(-rx*.9,by-ry*2.2,rx*.9,by-ry*2.2,rx*1.05,by+20),c.close_path());shade(c,s_,0,by-ry*.7,rx,ry*1.3,cc,lw=14,p=13,gloss=False);glint(c,-rx*.42,by-ry*1.02,30,11,-.6);c.save();s_(c);c.clip();c.set_source_rgba(*mix(cc,INK,.55),.8);c.set_line_width(11)
        for x in(-rx*.5,0,rx*.5):c.move_to(x-20,by-ry*2);c.line_to(x,by-ry*.7);c.line_to(x+30,by+30)
        c.move_to(-rx,by-ry*.7);c.line_to(rx,by-ry*.7);c.stroke();c.restore()
    P(rx*.44,0,col);P(-rx*.72,.5,col)
    hx_,hy=-rx*.86-cue*.42,by-ry*.55-cue+(5*sin(T*3+.5))
    if cue>60:tira(c,[(-rx*.62,by-ry*.1),((-rx*.72+hx_)/2,(by-ry*.3+hy)/2),(hx_+10,hy)],min(150,ry*1.05),min(120,r*1.05),col,12)
    if extra=='crin':tira(c,[(-rx*.40,by-ry*.9),((hx_-rx*.3)/2+40,(by-ry+hy)/2-20),(hx_+r*.6,hy-r*.8)],54,34,cc,9,luz=False)
    c.save();c.translate(hx_,hy);c.rotate(.05*sin(T*2.4)+(.12 if q.m=='enojo' else 0));al=.10*sin(T*4)+(-.5 if q.susto else 0)
    if extra=='melena':
        for i in range(13):a=i*TAU/13;shade(c,lambda c:ell(c,cos(a)*r*1.02,sin(a)*r*1.0,r*.42,r*.42),cos(a)*r*1.02,sin(a)*r,r*.42,r*.42,cc,lw=11,p=11,gloss=False)
    if extra in('cuernos','astas'):
        for sd in(-1,1):
            if extra=='cuernos':tira(c,[(sd*r*.45,-r*.7),(sd*r*.85,-r*1.0),(sd*r*.80,-r*1.45)],34,10,(.96,.90,.74),9)
            else:tira(c,[(sd*r*.35,-r*.8),(sd*r*.75,-r*1.3),(sd*r*.95,-r*2.0)],24,12,(.62,.42,.24),8);tira(c,[(sd*r*.72,-r*1.28),(sd*r*1.2,-r*1.45),(sd*r*1.35,-r*1.75)],18,10,(.62,.42,.24),8)
    e=.9 if ore=='elefante' else 1
    for sd in(-1,1):
        c.save();c.translate(sd*r*(.60 if ore!='elefante' else .35),-r*(.62 if ore not in('caida','elefante') else (.66 if ore=='caida' else .1)));c.scale(sd*r/112 if ore in('caida','elefante') else r/112*(1 if sd>0 else -1),r/112);c.rotate((.32 if ore!='larga' else .16)+al);
        if not ore or (ore=='elefante' and sd<0):c.restore();continue
        spr(c,_oreja,360,420,0,0,1,args=(ore,col,mix(panza,(1,.6,.6),.5)));c.restore()
    spr(c,_cab4,2*r+2*hoc+60,2*r+60,0,0,1,args=(r,hoc,col,choc or panza,nariz,cch))
    if extra=='cuerno':tira(c,[(-r*.55-hoc,r*.0),(-r*.8-hoc,-r*.45),(-r*.75-hoc,-r*.95)],46,10,(.93,.90,.84),10)
    eyes(c,-r*.18,-r*.22,r*.40,r*.33,*look,q.m,T,1);mouth(c,-r*.12-hoc*.7,r*(.46 if hoc else .5),r*.42,m,o)
    if extra=='trompa':
        z=sin(T*2.2);tira(c,[(-r*.72,r*.10),(-r*1.25,r*.55),(-r*1.35+22*z,r*1.35),(-r*1.75+40*z,r*(1.55-.5*(q.m=='feliz')))],64,34,col,11,anillos=mix(col,INK,.3));tira(c,[(-r*.40,r*.62),(-r*.9,r*.98),(-r*1.25,r*.72)],26,9,(1,.97,.88),8)
    if extra=='bigotes':
        c.set_source_rgb(*INK);c.set_line_width(5);c.set_line_cap(C.LINE_CAP_ROUND)
        for sd in(-1,1):
            for k in(-1,1):c.move_to(-r*.3-hoc*.6+sd*20,r*.36+k*10);c.line_to(-r*.3-hoc*.6+sd*98,r*.36+k*26);c.stroke()
    c.restore()
# ---------- AVES ----------
def _cave(c,col,panza):
    p=lambda c:(c.new_path(),c.move_to(-120,-40),c.curve_to(-110,-150,60,-150,130,-60),c.curve_to(170,-10,220,-30,238,-20),c.curve_to(200,90,90,150,-20,142),c.curve_to(-120,130,-140,50,-120,-40),c.close_path());shade(c,p,20,0,170,145,col,lw=0,p=13);p(c);c.save();c.clip();c.set_source_rgba(*panza,.92);ell(c,-70,70,100,110,.3);c.fill();c.restore();p(c);c.set_source_rgb(*INK);c.set_line_width(14);c.stroke();glint(c,0,-100,40,12,.1)
def _ala(c,col):
    p=lambda c:(c.new_path(),c.move_to(-20,-40),c.curve_to(80,-80,200,-40,250,40),c.line_to(196,38),c.line_to(206,78),c.line_to(150,66),c.line_to(150,104),c.curve_to(60,110,-30,60,-20,-40),c.close_path());shade(c,p,100,20,140,80,col,lw=12,p=11)
def ave(c,q,col=(.25,.60,.95),panza=(1,.95,.85),ala=None,pico=(1,.72,.12),pl=80,cue=0,r=100,pk=60,extra='',vuela=False,cc=RED,look=(0,0),m='son',o=0):
    T=q.T;ala=ala or mix(col,INK,.18);vo=vuela and q.anda;by=20+(20*sin(T*9) if vo else 4*sin(T*3))
    if not vo:
        for sd,f in((1,.5),(-1,0)):
            dx,dy=paso(T,f,40 if q.anda else 0,34 if q.anda else 0,q.v);x=sd*34+20;e=pata(c,x,by+110,x+dx,by+130+pl+dy,pl*.62+10,pl*.62+10,-1,20,pico);c.set_line_cap(C.LINE_CAP_ROUND)
            for w,k in((26,INK),(12,pico)):
                c.set_source_rgb(*k);c.set_line_width(w)
                for a in(-46,-20,24):c.move_to(e[0],e[1]);c.line_to(e[0]+a,e[1]+14)
                c.stroke()
    spr(c,_cave,520,340,0,by,1,args=(col,panza));hx_,hy=-78-cue*.25,by-120-cue+4*sin(T*3.4)
    if cue:tira(c,[(-60,by-40),(-150,by-90-cue*.2),(-60-cue*.1,by-110-cue*.6),(hx_,hy)],64,48,col,12)
    if vo:c.save();c.translate(20,by-70);c.rotate(-.7-.9*sin(T*22));spr(c,_ala,560,240,0,0,1.1,args=(ala,));c.restore()
    else:c.save();c.translate(0,by-10);c.rotate(.18+.12*sin(T*4)+(-.9-.35*sin(T*20) if q.m in('feliz','susto') else 0));spr(c,_ala,560,240,0,0,.80,args=(ala,));c.restore()
    c.save();c.translate(hx_,hy);c.rotate(.06*sin(T*2.6));
    if extra=='cresta':
        for x,z in((-34,30),(2,38),(38,30)):shade(c,lambda c:ell(c,x,-r*.92-z*.4,z,z*1.2),x,-r*.92-z*.4,z,z*1.2,cc,lw=10,p=9,gloss=False)
    if extra=='copete':
        for a in(-.5,0,.5):tira(c,[(0,-r*.8),(20+a*40,-r*1.15),(60+a*70,-r*1.35)],22,8,cc,7)
    shade(c,lambda c:ell(c,0,0,r,r*.95),0,0,r,r*.95,col if extra!='calva' else (1,1,1),lw=13,p=11);ab=.14+.5*max(o,0)*(m=='abre')
    for k,sy in((1,ab),(-1,-ab*.4)):
        c.save();c.translate(-r*.78,r*.12);c.rotate(-sy*.8);p=(lambda c:(c.new_path(),c.move_to(10,-26),c.curve_to(-pk*.5,-34,-pk,-14,-pk*1.25,12 if extra!='calva' else 40),c.line_to(10,8),c.close_path())) if k<0 else (lambda c:(c.new_path(),c.move_to(10,2),c.line_to(-pk*.95,6),c.curve_to(-pk*.5,30,-10,28,10,22),c.close_path()));shade(c,p,-pk*.5,0,pk*.7,24,pico,lw=10,p=8,gloss=False);c.restore()
    if extra=='cresta':shade(c,lambda c:ell(c,-r*.62,r*.72,20,34),-r*.62,r*.72,20,34,cc,lw=9,p=8,gloss=False)
    eyes(c,-r*.18,-r*.20,r*.42,r*.35,*look,q.m,T,2);c.restore()
def pinguino(c,q,look=(0,0),m='son',o=0):
    T=q.T;N_=(.14,.16,.28);t=.10*sin(T*8) if q.anda else .02*sin(T*2);c.save();c.rotate(t)
    for sd in(-1,1):shade(c,lambda c:ell(c,sd*66,262-(26*max(0,sin(T*8+(sd>0)*pi)) if q.anda else 0),66,30),sd*66,262,66,30,(1,.66,.10),lw=12,p=9,gloss=False)
    for sd in(-1,1):c.save();c.translate(sd*150,-10);c.scale(sd,1);c.rotate(1.25+.25*sin(T*5+sd)-(1.0 if q.m in('feliz','susto') else 0));spr(c,_aleta,400,170,0,0,.95,args=(N_,));c.restore()
    p=lambda c:(c.new_path(),c.move_to(0,-280),c.curve_to(150,-280,150,-110,170,40),c.curve_to(190,210,90,262,0,262),c.curve_to(-90,262,-190,210,-170,40),c.curve_to(-150,-110,-150,-280,0,-280),c.close_path());shade(c,p,0,0,170,270,N_,lw=14,p=14);b=lambda c:(c.new_path(),c.move_to(0,-150),c.curve_to(90,-230,124,-130,116,20),c.curve_to(126,170,70,232,0,232),c.curve_to(-70,232,-126,170,-116,20),c.curve_to(-124,-130,-90,-230,0,-150),c.close_path());shade(c,b,0,40,120,190,(1,.98,.93),lw=0,p=13,dark=.35,gloss=False)
    eyes(c,0,-136,48,38,*look,q.m,T);z=lambda c:(c.new_path(),c.move_to(-44,-90),c.curve_to(-20,-108,20,-108,44,-90),c.line_to(0,-50-26*o*(m=='abre')),c.close_path());shade(c,z,0,-82,44,26,(1,.66,.10),lw=11,p=8,gloss=False);c.restore()
# ---------- INSECTOS ----------
def insecto(c,q,col=(.62,.20,.12),c2=None,tipo='hormiga',look=(0,0),m='son',o=0):
    T=q.T;c2=c2 or mix(col,INK,.25);vu=tipo in('abeja','mosquito');by=-30+(16*sin(T*8) if vu else 5*sin(T*q.v*TAU));L=190 if not vu else 130
    for l in(1,0):
        for i in range(3):dx,dy=paso(T,(i%2)*.5+l*.5,38*q.am*(not vu),34*q.am*(not vu),q.v);x=-46+i*50;fx=(-190+i*175)+l*20+dx+(20*sin(T*6+i) if vu else 0);pata(c,x,by+30,fx,by+60+L+dy-(40 if vu else 0),L*.62,L*.86,1 if i<1 else -1,24,c2 if l else col)
    if vu or tipo=='mariposa':
        for l in(1,0):c.save();c.translate(20-l*30,by-60);c.rotate((.5+l*.25)+.35*sin(T*46+l));c.scale(1.35,1.35);spr(c,_wing,190,260,0,-116,1);c.restore()
    if tipo=='abeja':
        p=lambda c:ell(c,130,by+10,140,104,.12);shade(c,p,130,by+10,140,104,col,lw=0,p=12);p(c);c.save();c.clip();c.set_source_rgb(*INK)
        for x in(80,150,220):c.new_path();c.set_line_width(34);c.move_to(x,by-130);c.curve_to(x+24,by-40,x+24,by+60,x,by+150);c.stroke()
        c.restore();p(c);c.set_source_rgb(*INK);c.set_line_width(13);c.stroke();tira(c,[(262,by+20),(286,by+26),(306,by+34)],22,5,INK,4)
    elif tipo=='mosquito':tira(c,[(20,by),(130,by+10),(240,by+60)],60,34,col,11,anillos=mix(col,(1,1,1),.4))
    elif tipo in('escarabajo','mariquita'):
        p=lambda c:(c.new_path(),c.move_to(-70,by+50),c.curve_to(-70,by-190,270,by-190,270,by+50),c.close_path());shade(c,p,100,by-50,170,130,col,lw=14,p=13,gloss=False);glint(c,40,by-62,30,11,-.7)
        if tipo=='mariquita':
            for x,y,r in((20,-40,24),(100,-94,28),(180,-40,26),(110,-10,20),(210,14,16)):c.set_source_rgb(*INK);ell(c,x,by+y,r,r);c.fill()
        c.set_source_rgb(*INK);c.set_line_width(9);c.move_to(100,by-128);c.curve_to(130,by-60,130,by,120,by+48);c.stroke()
    else:shade(c,lambda c:ell(c,190,by+4,140,104,.16),190,by+4,140,104,col,lw=13,p=12);shade(c,lambda c:ell(c,34,by,46,40),34,by,46,40,c2,lw=11,p=10,gloss=False)
    if tipo not in('escarabajo','mariquita'):shade(c,lambda c:ell(c,-26,by,74,64),-26,by,74,64,c2,lw=12,p=11)
    hx_,hy=-150,by-36
    for i,sd in enumerate((-1,1)):a=.2*sin(T*4+i);tira(c,[(hx_-20+i*46,hy-70),(hx_-50+i*50,hy-140),(hx_-110+i*50+40*a,hy-176+50*a)],15,10,c2,6,luz=False)
    if tipo=='mosquito':tira(c,[(hx_-70,hy+30),(hx_-130,hy+80),(hx_-180,hy+130)],16,5,c2,5,luz=False)
    shade(c,lambda c:ell(c,hx_,hy,104,92),hx_,hy,104,92,mix(col,(1,.8,.5),.12) if tipo!='mariquita' else (.16,.13,.22),lw=13,p=11);eyes(c,hx_-16,hy-14,44,38,*look,q.m,T,3);mouth(c,hx_-20,hy+46,48,m,o)
# ---------- TENTÁCULOS, SERPIENTE ----------
def pulpo(c,q,col=(.72,.30,.86),c2=(1,.62,.80),tipo='pulpo',look=(0,0),m='son',o=0):
    T=q.T;by=-70+12*sin(T*2.4);n=8 if tipo!='medusa' else 7;c.save();c.translate(0,by);sq=.05*sin(T*(6 if q.anda else 2.6))
    for l in(0,1):
        for i in range(n):
            if i%2!=l:continue
            f=(i-(n-1)/2)/((n-1)/2);P=[(f*92,70)];a=pi/2-f*(.75 if tipo!='medusa' else .15)
            for k in range(1,6):a+=(.42*sin(T*3.4-k*.95+i*1.3)+(-f*.30 if tipo!='medusa' else 0));P.append((P[-1][0]+cos(a)*58,P[-1][1]+sin(a)*58))
            tira(c,P,52 if tipo!='medusa' else 22,16 if tipo!='medusa' else 8,col if l else mix(col,INK,.18),9 if tipo!='medusa' else 6,anillos=c2 if tipo!='medusa' else None)
    c.scale(1+sq,1-sq)
    if tipo=='medusa':p=lambda c:(c.new_path(),c.move_to(-196,70),c.curve_to(-210,-190,210,-190,196,70),c.curve_to(160,110,130,60,98,88),c.curve_to(60,116,30,66,0,90),c.curve_to(-30,66,-60,116,-98,88),c.curve_to(-130,60,-160,110,-196,70),c.close_path());shade(c,p,0,-30,196,130,col,lw=14,p=13)
    elif tipo=='calamar':
        for sd in(-1,1):p=lambda c:(c.new_path(),c.move_to(sd*60,-250),c.line_to(sd*190,-160),c.line_to(sd*90,-110),c.close_path());shade(c,p,sd*110,-170,70,70,c2,lw=12,p=10,gloss=False)
        p=lambda c:(c.new_path(),c.move_to(0,-330),c.curve_to(110,-240,136,-60,122,60),c.curve_to(90,116,-90,116,-122,60),c.curve_to(-136,-60,-110,-240,0,-330),c.close_path());shade(c,p,0,-80,130,220,col,lw=14,p=13)
    else:p=lambda c:(c.new_path(),c.move_to(0,-250),c.curve_to(200,-250,230,-60,150,60),c.curve_to(110,120,-110,120,-150,60),c.curve_to(-230,-60,-200,-250,0,-250),c.close_path());shade(c,p,0,-70,190,180,col,lw=14,p=14);c.set_source_rgba(*c2,.7);[(ell(c,x,y,r,r*.8),c.fill()) for x,y,r in((90,-170,22),(130,-120,15),(56,-206,13),(-120,-150,16))]
    eyes(c,0,-14,62,52,*look,q.m,T);mouth(c,0,66 if tipo!='medusa' else 58,60,m,o);c.restore()
def serpiente(c,q,col=(.36,.76,.26),c2=(1,.86,.25),tipo='serpiente',look=(0,0),m='son',o=0):
    T=q.T;v=6 if q.anda else 2.2;P=[(330-i*70,190+34*sin(T*v+i*1.15)) for i in range(8)];P+=[(-190,90),(-170,-20+10*sin(T*2)),(-150,-90)];w=(26,92) if tipo=='serpiente' else (78,92);e=tira(c,P,w[0],w[1],col,13,anillos=c2 if tipo=='serpiente' else mix(col,INK,.25));hx_,hy=-160,-140+8*sin(T*2)
    if tipo=='serpiente' and (T*1.3)%1<.45:
        for w_,k in((16,INK),(8,(1,.2,.3))):
            c.set_source_rgb(*k);c.set_line_width(w_);c.set_line_cap(C.LINE_CAP_ROUND);c.move_to(hx_-90,hy+34);c.line_to(hx_-150,hy+44);c.line_to(hx_-176,hy+28);c.move_to(hx_-150,hy+44);c.line_to(hx_-172,hy+62);c.stroke()
    shade(c,lambda c:ell(c,hx_,hy,122,96),hx_,hy,122,96,col,lw=14,p=12);eyes(c,hx_-10,hy-26,54,46,*look,q.m,T);mouth(c,hx_-24,hy+46,64,m,o)
# ---------- cosas con brazos y piernas ----------
def patitas(c,rx,by,T,q,col=(.20,.18,.34)):
    for sd in(-1,1):dx,dy=paso(T,.5*(sd>0),44 if q.anda else 0,40 if q.anda else 0,q.v);x=sd*min(rx*.42,80);pata(c,x,by-20,x+dx*1.0,by+86+dy,60,62,-1,26,col,pie=40)
def bracitos(c,rx,cy,T,q,sd_=(-1,1),col=(.20,.18,.34)):
    for sd in sd_:
        if q.m=='feliz':x,y=sd*(rx+92),cy-150+24*sin(T*11+sd)
        elif q.m=='susto':x,y=sd*(rx*.55),cy-20+6*sin(T*30)
        elif q.ataca or q.m=='enojo':x,y=sd*(rx+86)-30,cy-30+20*sin(T*8+sd)
        else:x,y=sd*(rx+74),cy+70+24*sin(T*(7 if q.anda else 2.8)+(sd>0)*pi)
        e=pata(c,sd*rx*.86,cy,x,y,88,88,-sd if y>cy else sd,24,col);shade(c,lambda c:ell(c,e[0],e[1],33,31),e[0],e[1],33,31,(1,1,1),lw=9,p=8,dark=.3,gloss=False)
def _burb(c):
    p=lambda c:ell(c,0,0,250,250);p(c);g=C.RadialGradient(-80,-100,20,0,0,250);g.add_color_stop_rgba(0,1,1,1,.55);g.add_color_stop_rgba(.6,.72,.92,1,.30);g.add_color_stop_rgba(1,.45,.72,1,.72);c.set_source(g);c.fill();p(c);c.save();c.clip();dots(c,-250,-250,250,250,lambda x,y:(x*.6+y*.78)/250-.25,(.10,.25,.65),.5,14);c.restore();p(c);c.set_source_rgb(*INK);c.set_line_width(14);c.stroke()
    c.set_source_rgba(1,1,1,.9);c.set_line_cap(C.LINE_CAP_ROUND);c.set_line_width(24);c.arc(0,0,202,pi*1.10,pi*1.38);c.stroke();ell(c,-60,-196,13,13);c.fill();c.set_source_rgba(1,.6,.9,.6);c.set_line_width(12);c.arc(0,0,214,pi*.10,pi*.42);c.stroke()
def burbuja(c,q,look=(0,0),m='son',o=0):
    T=q.T;w=.035*sin(T*5);c.scale(1+w,1-w);spr(c,_burb,560,560,0,0,1);eyes(c,0,-14,72,56,*look,q.m,T);mouth(c,0,92,72,m,o)
def _subm(c):
    shade(c,lambda c:rr(c,-60,-190,130,130,26),0,-130,65,65,(1,.72,.10),lw=13,p=11,gloss=False);p=lambda c:(c.new_path(),c.move_to(-270,10),c.curve_to(-260,-100,-140,-110,0,-110),c.curve_to(150,-110,220,-70,268,0),c.curve_to(220,86,150,120,0,120),c.curve_to(-140,120,-260,110,-270,10),c.close_path());shade(c,p,0,0,270,118,(1,.80,.14),lw=14,p=13);glint(c,-120,-74,60,14,-.08)
    for x in(70,150):shade(c,lambda c:ell(c,x,-4,30,30),x,-4,30,30,(.62,.92,1),lw=11,p=8)
def submarino(c,q,look=(0,0),m='son',o=0):
    T=q.T;c.rotate(.03*sin(T*2));k=sin(T*16)
    for sd in(-1,1):shade(c,lambda c:ell(c,300,sd*52*k,20,54*abs(k)+6),300,sd*52*k,20,54*abs(k)+6,RED,lw=10,p=8,gloss=False)
    tira(c,[(10,-180),(10,-230),(4,-262),(-50,-268)],26,30,(1,.72,.10),9);spr(c,_subm,640,460,0,0,1);eyes(c,-136,-26,46,38,*look,q.m,T,2);mouth(c,-138,46,50,m,o)
def dedo(c,q,look=(0,0),m='',o=0):
    p=lambda c:(c.new_path(),c.move_to(420,-92),c.line_to(-210,-84),c.curve_to(-330,-80,-330,84,-210,86),c.line_to(420,96),c.close_path());shade(c,p,40,0,340,92,(.90,.64,.46),lw=14,p=13);n=lambda c:(c.new_path(),c.move_to(-170,-70),c.curve_to(-280,-74,-300,-20,-286,6),c.curve_to(-250,14,-190,6,-160,-10),c.close_path());shade(c,n,-220,-30,70,40,(1,.86,.80),lw=8,p=8)
    c.set_source_rgba(.5,.26,.16,.7);c.set_line_width(8)
    for x in(60,84,270,296):c.move_to(x,-60);c.curve_to(x-10,-20,x-10,30,x,64)
    c.stroke()
# ---------- quién es quién ----------
_4=lambda **k:(cuatro,k)
B_=(1,1,1);GR=(.62,.66,.74)
RIG={'gamba':(camaron,{}),'camaron':(camaron,{}),'bogavante':(camaron,dict(col=(.86,.18,.14),c2=(.98,.42,.18))),'cangrejo':(cangrejo,{}),
'pez':(pez,{}),'pez-tropical':(pez,dict(col=(1,.55,.12),c2=(1,.85,.2),rayas=True,panza=(1,.93,.8))),'pez-globo':(pez,dict(col=(.95,.78,.30),c2=(.95,.55,.15))),'tiburon':(nadador,{}),'delfin':(nadador,dict(col=(.30,.55,.88),tipo='delfin')),'ballena':(nadador,dict(col=(.18,.40,.78),tipo='ballena')),'foca':(nadador,dict(col=(.48,.46,.54),tipo='delfin')),
'perro':_4(ore='caida',cola='larga',col=(.86,.58,.30)),'gato':_4(col=(.98,.60,.20),rx=170,ry=100,pl=170,pw=42,hoc=0,extra='bigotes',marca='rayas',cm=(.80,.38,.10),r=116),'leon':_4(col=(.96,.70,.28),ore='bola',extra='melena',cc=(.72,.32,.10),cola='borla',r=112),'tigre':_4(col=(1,.56,.14),marca='rayas',cm=INK,ore='bola',rx=205),'leopardo':_4(col=(.98,.74,.30),marca='puntos',cm=(.35,.20,.10),ore='bola'),'zorro':_4(col=(.96,.42,.12),cola='esponja',hoc=74,pw=40,rx=170,ry=96),'lobo':_4(col=(.50,.54,.62),panza=(.88,.90,.94),cola='esponja',hoc=78),
'elefante':_4(col=GR,panza=(.74,.77,.84),rx=225,ry=165,pl=150,pw=84,cue=30,r=140,hoc=0,ore='elefante',cola='borla',extra='trompa'),'mamut':_4(col=(.55,.33,.20),panza=(.45,.26,.16),rx=225,ry=170,pl=150,pw=86,cue=36,r=144,hoc=0,ore='elefante',cola='borla',extra='trompa',marca='lana',cm=(.35,.20,.12)),'rinoceronte':_4(col=(.58,.60,.68),rx=225,ry=150,pl=140,pw=76,cue=10,hoc=96,ore='tri',cola='borla',extra='cuerno',choc=(.66,.68,.76)),'hipopotamo':_4(col=(.62,.50,.66),rx=225,ry=155,pl=120,pw=80,cue=16,hoc=90,cch=.82,ore='bola',cola='corta',choc=(.74,.60,.74)),
'vaca':_4(col=B_,panza=(1,.86,.86),marca='manchas',cm=(.14,.12,.18),rx=215,ry=138,hoc=70,choc=(1,.72,.72),nariz=(.6,.25,.3),ore='caida',cola='borla',extra='cuernos'),'buey':_4(col=(.55,.32,.18),rx=220,ry=145,hoc=74,ore='caida',cola='borla',extra='cuernos'),'caballo':_4(col=(.62,.36,.18),cue=150,pl=240,pw=46,hoc=96,rx=205,ry=112,ore='tri',cola='borla',extra='crin',cc=(.25,.13,.08),choc=(.72,.48,.30)),'burro':_4(col=(.55,.52,.56),cue=100,pl=200,pw=44,hoc=92,ore='larga',cola='borla'),'cebra':_4(col=B_,marca='rayas',cue=140,pl=225,pw=44,hoc=88,ry=112,cola='borla',extra='crin',cc=INK,choc=(.30,.28,.36)),
'jirafa':_4(col=(1,.80,.34),marca='manchas',cm=(.66,.36,.12),cue=330,pl=250,pw=42,rx=165,ry=104,r=88,hoc=70,cola='borla',ore='tri'),'oso':_4(col=(.50,.30,.18),ore='bola',rx=215,ry=150,pw=72,pl=140,cola='corta',hoc=50),'oso-polar':_4(col=(.96,.98,1),panza=(.85,.92,1),ore='bola',rx=215,ry=148,pw=72,pl=145,cola='corta',hoc=60),'cerdo':_4(col=(1,.66,.72),panza=(1,.80,.84),rx=200,ry=140,pl=110,pw=52,cue=10,hoc=46,choc=(1,.55,.64),nariz=(.7,.25,.35),cola='corta'),'jabali':_4(col=(.42,.28,.22),rx=205,ry=136,pl=116,cue=10,hoc=80,cola='corta'),'oveja':_4(col=(1,.98,.94),panza=(1,.98,.94),marca='lana',cm=(.72,.68,.78),rx=200,ry=145,pl=120,pw=36,choc=(.30,.26,.34),nariz=(1,.6,.7),hoc=40,ore='caida',cola='corta'),'cabra':_4(col=(.92,.88,.80),hoc=70,pw=36,cola='corta',extra='cuernos',ore='caida'),'ciervo':_4(col=(.76,.48,.26),marca='puntos',cm=(1,.92,.78),cue=120,pl=220,pw=36,rx=175,ry=100,r=94,hoc=70,cola='corta',extra='astas'),
'raton':_4(col=(.66,.64,.72),panza=(1,.88,.88),rx=150,ry=108,pl=80,pw=30,cue=20,r=108,hoc=52,ore='bola',nariz=(1,.45,.55),extra='bigotes',cc=(1,.66,.70)),'rata':_4(col=(.48,.42,.46),rx=170,ry=106,pl=80,pw=30,cue=10,r=100,hoc=74,ore='bola',nariz=(1,.45,.55),extra='bigotes',cc=(1,.66,.70)),'hamster':_4(col=(.96,.70,.38),rx=150,ry=126,pl=66,pw=32,cue=0,r=120,hoc=0,ore='bola',cola='corta',extra='bigotes'),'conejo':_4(col=(.96,.94,.98),panza=(1,.90,.92),rx=150,ry=118,pl=100,pw=44,cue=40,r=104,hoc=0,ore='larga',cola='corta'),'ardilla':_4(col=(.80,.42,.18),rx=140,ry=100,pl=90,pw=34,cue=40,r=98,hoc=36,cola='esponja'),'camello':_4(col=(.88,.66,.36),cue=150,pl=220,pw=44,hoc=80,extra='joroba',marca='dos',cola='borla'),'dromedario':_4(col=(.88,.66,.36),cue=150,pl=220,pw=44,hoc=80,extra='joroba',cola='borla'),'llama':_4(col=(.96,.90,.80),cue=200,pl=170,pw=40,hoc=54,r=90,ore='tri',cola='corta',marca='lana',cm=(.75,.66,.55)),
'tortuga':_4(col=(.46,.74,.34),rx=200,ry=74,pl=90,pw=54,cue=20,r=96,hoc=0,ore='',cola='corta',extra='concha',cc=(.52,.40,.20)),'cocodrilo':_4(col=(.30,.58,.28),panza=(.85,.90,.55),rx=230,ry=84,pl=80,pw=48,cue=0,r=92,hoc=150,cch=.6,ore='',cola='gruesa',choc=(.34,.64,.32)),'lagarto':_4(col=(.40,.76,.36),panza=(.90,.95,.6),rx=200,ry=70,pl=86,pw=38,cue=20,r=92,hoc=40,ore='',cola='gruesa',choc=(.48,.82,.42)),
'pajaro':(ave,dict(vuela=True)),'paloma':(ave,dict(col=(.70,.74,.84),panza=(.90,.92,.97),vuela=True)),'aguila':(ave,dict(col=(.42,.26,.16),panza=(.52,.33,.20),extra='calva',vuela=True,pk=74)),'pato':(ave,dict(col=(1,.98,.90),panza=B_,pico=(1,.58,.10),pk=84,pl=56,vuela=True)),'gallina':(ave,dict(col=(1,.97,.92),panza=B_,extra='cresta',pk=48)),'gallo':(ave,dict(col=(.86,.36,.14),panza=(1,.72,.24),ala=(.16,.42,.36),extra='cresta',pk=50,pl=100)),'pollito':(ave,dict(col=(1,.84,.22),panza=(1,.92,.5),pk=36,pl=56,r=108)),'loro':(ave,dict(col=(.18,.72,.32),panza=(1,.82,.2),ala=(.90,.22,.20),extra='copete',pk=52,vuela=True)),'flamenco':(ave,dict(col=(1,.52,.66),panza=(1,.72,.80),pl=230,cue=190,r=74,pk=66,pico=(1,.80,.70))),'cisne':(ave,dict(col=B_,panza=(.92,.96,1),cue=190,r=78,pl=50,pico=(1,.55,.12))),'pinguino':(pinguino,{}),
'hormiga':(insecto,{}),'cucaracha':(insecto,dict(col=(.50,.28,.14))),'grillo':(insecto,dict(col=(.42,.70,.22))),'abeja':(insecto,dict(col=(1,.78,.12),c2=(.32,.22,.16),tipo='abeja')),'mosquito':(insecto,dict(col=(.42,.40,.56),tipo='mosquito')),'escarabajo':(insecto,dict(col=(.16,.50,.42),tipo='escarabajo')),'mariquita':(insecto,dict(col=(.95,.20,.14),c2=(.14,.12,.20),tipo='mariquita')),
'burbuja':(burbuja,{}),'dedo':(dedo,{}),'submarino':(submarino,{}),'pulpo':(pulpo,{}),'calamar':(pulpo,dict(col=(1,.46,.40),c2=(1,.76,.62),tipo='calamar')),'medusa':(pulpo,dict(col=(.98,.50,.80),tipo='medusa')),'serpiente':(serpiente,{}),'gusano':(serpiente,dict(col=(1,.60,.58),tipo='gusano'))}
ESC={'gamba':.86,'camaron':.86,'bogavante':.86,'jirafa':.80,'elefante':.92,'mamut':.92,'cocodrilo':.88,'flamenco':.86,'cisne':.92,'caballo':.92,'camello':.90,'dromedario':.90,'llama':.92,'ciervo':.88}
DY={'jirafa':150,'caballo':40,'cebra':30,'flamenco':40,'cisne':40,'camello':40,'dromedario':40,'llama':60,'ciervo':40}
def vivo(c,a,q,look,m,o,abre=None):
    if a in('arana',):spider(c,0,40,.98,q.T,1 if q.anda else 0,look,q.m,m,o);return
    if a=='mosca':fly(c,0,0,1.12,q.T,q.m,m,glue=False,look=look,o=o);return
    if a=='buho':owl(c,0,240,.95,q.T,mood=q.m if q.m in('ok','feliz','susto','ouch') else 'serio');return
    f,k=RIG[a];z=ESC.get(a,.95);c.scale(z,z);c.translate(0,DY.get(a,0));f(c,q,look=look,m=m,o=o,**k,**({'abre':abre} if abre is not None and f is camaron else {}))
VIVOS=set(RIG)|{'arana','mosca','buho'}
if __name__=='__main__':
    L=sorted(VIVOS);n=9;s=surf(n*330,(len(L)//n+1)*330);c=C.Context(s);c.set_source_rgb(.10,.52,.72);c.paint()
    for i,a in enumerate(L):
        c.save();c.translate(165+(i%n)*330,165+(i//n)*330);c.scale(.44,.44);vivo(c,a,Q_(.3+i*.37,'ok','camina'),(-.4,0),'abre' if i%3==0 else 'son',.5);c.restore();text(c,a,165+(i%n)*330,318+(i//n)*330,22,(1,1,1),INK,6)
    s.write_to_png('todos.png')
