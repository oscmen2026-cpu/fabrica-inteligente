import video as V, functools, sys, subprocess, os, json, cv2
from video import *
from lib import *
TEAL=(.06,.66,.66);ORA=(1,.55,.16);SKY=(.30,.90,.92)
# ---------- BÚHO propio: turquesa, pecho naranja, moño lima ----------
def _obody(c):
    p=lambda c:(c.new_path(),c.move_to(0,-190),c.curve_to(190,-190,235,60,170,200),c.curve_to(120,275,-120,275,-170,200),c.curve_to(-235,60,-190,-190,0,-190),c.close_path())
    shade(c,p,0,40,215,230,TEAL,lw=13,p=13)
    q=lambda c:(c.new_path(),c.move_to(0,-130),c.curve_to(120,-120,135,60,100,170),c.curve_to(60,225,-60,225,-100,170),c.curve_to(-135,60,-120,-120,0,-130),c.close_path())
    shade(c,q,0,50,120,170,ORA,lw=9,p=11,gloss=False)
    q(c);c.save();c.clip();c.set_line_width(8);c.set_source_rgb(.62,.22,.08)
    for j in range(7):
        for i in range(-4,5):
            x=i*46+(23 if j%2 else 0);y=-60+j*44;c.new_sub_path();c.arc(x,y,21,.15*pi,.85*pi)
    c.stroke();c.restore()
    for s in(-1,1):
        w=lambda c:(c.new_path(),c.move_to(s*120,-140),c.curve_to(s*245,-60,s*235,130,s*165,250),c.curve_to(s*120,170,s*108,20,s*120,-140),c.close_path())
        shade(c,w,s*172,50,62,190,mix(TEAL,INK,.22),lw=11,p=11,gloss=False)
        c.set_source_rgb(*SKY)
        for a,b in((165,-30),(185,25),(172,80),(178,135)):ell(c,s*a,b,10,17,-s*.3);c.fill()
def _oskull(c):
    for s in(-1,1):
        e=lambda c:(c.new_path(),c.move_to(s*70,-130),c.curve_to(s*110,-190,s*160,-225,s*205,-235),c.curve_to(s*215,-170,s*200,-110,s*165,-60),c.close_path())
        shade(c,e,s*145,-150,70,85,mix(TEAL,INK,.15),lw=11,p=10,gloss=False)
        c.move_to(s*125,-125);c.line_to(s*185,-205);c.set_source_rgb(*ORA);c.set_line_width(13);c.set_line_cap(C.LINE_CAP_ROUND);c.stroke()
    shade(c,lambda c:rr(c,-195,-165,390,320,155),0,-5,200,165,TEAL,lw=13,p=13)
    for x,y in((-60,-125),(0,-135),(60,-125),(-30,-100),(30,-100)):c.set_source_rgb(*SKY);ell(c,x,y,8,14);c.fill()
def _face(c):
    for s in(-1,1):shade(c,lambda c:ell(c,s*82,10,102,112),s*82,10,102,112,CREAM,lw=0,p=12,dark=.32,gloss=False,start=.2)
    c.set_source_rgba(.72,.40,.20,.75);c.set_line_width(6);c.set_line_cap(C.LINE_CAP_ROUND)
    for s in(-1,1):
        for i in range(15):
            a=i*2*pi/15;c.move_to(s*82+cos(a)*84,10+sin(a)*92);c.line_to(s*82+cos(a)*97,10+sin(a)*106)
    c.stroke()
def _iris(c,r):
    g=C.RadialGradient(0,0,r*.2,0,0,r);g.add_color_stop_rgb(0,1,.95,.45);g.add_color_stop_rgb(.7,1,.70,.08);g.add_color_stop_rgb(1,.85,.33,.03);c.set_source(g);ell(c,0,0,r,r);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(10);c.stroke()
    c.set_source_rgba(.65,.25,.02,.55);c.set_line_width(3)
    for i in range(36):a=i*pi/18;c.move_to(cos(a)*r*.62,sin(a)*r*.62);c.line_to(cos(a)*r*.92,sin(a)*r*.92)
    c.stroke()
def _beak(c):
    p=lambda c:(c.new_path(),c.move_to(-34,-26),c.curve_to(-10,-44,10,-44,34,-26),c.curve_to(34,20,14,50,0,72),c.curve_to(-14,50,-34,20,-34,-26),c.close_path());shade(c,p,0,10,40,60,(1,.80,.20),lw=9,p=9,dark=.5)
def _bow(c):
    for s in(-1,1):
        p=lambda c:(c.new_path(),c.move_to(0,0),c.line_to(s*92,-46),c.curve_to(s*108,0,s*108,0,s*92,46),c.close_path());shade(c,p,s*55,0,60,48,LIME,lw=10,p=10,dark=.5,gloss=False)
    shade(c,lambda c:ell(c,0,0,24,26),0,0,24,26,LIME,lw=9,p=9)
def ohead(c,x,y,s,t,yaw=0,rot=0,lid=0,pup=.62,mood='ok',bone=False):
    if s<.02:return
    c.save();c.translate(x,y);c.rotate(rot);c.scale(max(s,1e-3),max(s,1e-3));spr(c,_oskull,480,500,0,0,1)
    k=cos(yaw);sx=sin(yaw)
    if k>-.25:
        c.save();rr(c,-189,-159,378,308,150);c.clip();w=max(.12,k) if k>0 else .12;X=sx*175;c.translate(X,0);c.scale(w,1)
        spr(c,_face,420,260,0,0,1);b=((t+.4)%3.7)<.12
        for q in(-1,1):
            spr(c,_iris,160,160,q*82,8,1,args=(70,))
            c.set_source_rgb(*INK);ell(c,q*82,8,70*pup,70*pup);c.fill();c.set_source_rgb(1,1,1);ell(c,q*82-24,-18,16,16);c.fill();ell(c,q*82+20,30,7,7);c.fill()
            L=1 if b else lid
            if L>0:
                c.save();ell(c,q*82,8,75,75);c.clip();c.set_source_rgb(*mix(TEAL,INK,.1));c.rectangle(q*82-80,-72,160,150*L);c.fill();c.set_source_rgb(*INK);c.set_line_width(10);c.move_to(q*82-80,-72+150*L);c.line_to(q*82+80,-72+150*L);c.stroke();c.restore()
        if mood=='serio':
            for q in(-1,1):c.set_source_rgb(*INK);c.set_line_width(20);c.set_line_cap(C.LINE_CAP_ROUND);c.move_to(q*30,-62);c.line_to(q*150,-92);c.stroke()
        spr(c,_beak,110,150,0,62,1);c.restore()
    else:
        for i,(a,b) in enumerate(((-70,-30),(0,-50),(70,-30),(-35,20),(35,20),(0,70),(-90,60),(90,60))):
            c.set_source_rgb(*SKY);ell(c,a+sx*60,b,9,16);c.fill()
    c.restore()
def feet(c,x,y,s):
    for q in(-1,1):
        for d in(-24,0,24):shade(c,lambda c:ell(c,x+(q*62+d)*s,y,15*s,24*s),x+(q*62+d)*s,y,15*s,24*s,(1,.72,.15),lw=7*s,p=8,gloss=False)
def owl(c,x,y,s,t,yaw=0,rot=0,lid=0,pup=.62,mood='ok',legs=True,hs=1,hd=(0,0)):
    b=sin(t*2.2)*4*s
    if legs:feet(c,x,y+262*s,s)
    spr(c,_obody,520,540,x,y+b*.4,s);    ohead(c,x+hd[0],y-285*s+b+hd[1],s*hs,t,yaw,rot,lid,pup,mood);spr(c,_bow,240,130,x,y-112*s+b*.6,s*.95)
# ---------- NIÑO propio: gorra roja, sudadera amarilla ----------
SK2=(.93,.68,.48)
def _khead(c):
    h=(.13,.08,.12)
    for s in(-1,1):shade(c,lambda c:ell(c,s*138,18,28,36),s*138,18,28,36,SK2,lw=0,gloss=False,p=9)
    shade(c,lambda c:rr(c,-136,-130,272,280,122),0,8,138,142,SK2,lw=0,p=12,dark=.36,gloss=False,start=.15)
    c.set_source_rgba(1,.30,.25,.35)
    for s in(-1,1):ell(c,s*84,66,28,18);c.fill()
    for s in(-1,1):c.new_path();c.move_to(s*142,-50);c.line_to(s*112,-50);c.line_to(s*126,22);c.close_path();c.set_source_rgb(*h);c.fill()
    p=lambda c:(c.new_path(),c.move_to(-148,-44),c.curve_to(-150,-200,150,-200,148,-44),c.curve_to(80,-76,-80,-76,-148,-44),c.close_path());shade(c,p,0,-105,148,75,RED,lw=11,p=12)
    v=lambda c:(c.new_path(),c.move_to(-120,-66),c.curve_to(-60,-34,60,-34,120,-66),c.curve_to(110,-96,-110,-96,-120,-66),c.close_path());shade(c,v,0,-66,120,26,mix(RED,INK,.25),lw=9,p=9,gloss=False)
    shade(c,lambda c:ell(c,0,-170,17,12),0,-170,17,12,CREAM,lw=7,p=8,gloss=False)
    c.set_source_rgba(.45,.2,.12,.8);c.set_line_width(6);c.set_line_cap(C.LINE_CAP_ROUND);c.arc(0,42,12,-.3,2.2);c.stroke()
def _kbody(c):
    p=lambda c:rr(c,-165,-120,330,460,90);shade(c,p,0,60,170,230,(1,.78,.12),lw=10,p=14,dark=.5)
    c.set_source_rgb(*CREAM);c.set_line_width(11);c.set_line_cap(C.LINE_CAP_ROUND)
    for s in(-1,1):c.move_to(s*38,-90);c.line_to(s*42,20);c.stroke()
    rr(c,-85,130,170,110,30);c.set_source_rgba(.5,.25,.02,.8);c.set_line_width(8);c.stroke()
def kid(c,x,y,s,t,look=(0,0),m='son',o=0,mood='ok',rot=0,body=True):
    c.save();c.translate(x,y);c.scale(max(s,1e-3),max(s,1e-3))
    if body:spr(c,_kbody,390,520,0,262,1)
    c.rotate(rot+.02*sin(t*2.1));spr(c,_khead,360,420,0,0,1);eyes(c,0,2,60,40,*look,mood,t,3);mouth(c,0,96,58,m,o);c.restore()
def kidfull(c,x,y,s,t,walk=1,look=(0,0),mood='ok',m='son',torch=True):
    q=sin(t*7)*walk
    for sd in(-1,1):
        for w,k in((62,INK),(46,(.16,.25,.55))):c.set_source_rgb(*k);c.set_line_width(w*s);c.set_line_cap(C.LINE_CAP_ROUND);c.move_to(x+sd*42*s,y+560*s);c.line_to(x+(sd*42+sd*q*50)*s,y+740*s);c.stroke()
        shade(c,lambda c:ell(c,x+(sd*42+sd*q*50+16)*s,y+775*s,46*s,24*s),x+(sd*42+sd*q*50)*s,y+775*s,46*s,24*s,CREAM,lw=6*s,p=8,gloss=False)
    if torch:
        g=C.LinearGradient(x+260*s,0,x+900*s,0);g.add_color_stop_rgba(0,1,1,.6,.6);g.add_color_stop_rgba(1,1,1,.6,0);c.set_source(g);c.move_to(x+260*s,y+330*s);c.line_to(x+900*s,y+120*s);c.line_to(x+900*s,y+640*s);c.close_path();c.fill()
    kid(c,x,y,s,t,look,m,0,mood)
    if torch:
        for w,k in((66,INK),(50,(1,.70,.10))):c.set_source_rgb(*k);c.set_line_width(w*s);c.move_to(x+130*s,y+270*s);c.line_to(x+215*s,y+345*s);c.stroke()
        shade(c,lambda c:rr(c,x+200*s,y+300*s,90*s,60*s,12*s),x+245*s,y+330*s,45*s,30*s,(.45,.48,.6),lw=7*s,p=8)
def _giraffe(c):
    g=(1,.74,.25)
    for s in(-1,1):
        c.set_line_cap(C.LINE_CAP_ROUND);c.set_source_rgb(*INK);c.set_line_width(24);c.move_to(s*34,-80);c.line_to(s*42,-140);c.stroke();c.set_source_rgb(*g);c.set_line_width(11);c.move_to(s*34,-80);c.line_to(s*42,-140);c.stroke()
        shade(c,lambda c:ell(c,s*42,-146,18,18),s*42,-146,18,18,(.5,.24,.12),lw=7,p=8);shade(c,lambda c:ell(c,s*112,-48,44,20,-s*.4),s*112,-48,44,20,g,lw=8,p=8,gloss=False)
    shade(c,lambda c:rr(c,-84,-96,168,180,76),0,-5,86,92,g,lw=10,p=10);shade(c,lambda c:rr(c,-72,30,144,96,46),0,78,72,48,CREAM,lw=9,p=9,gloss=False)
    c.set_source_rgb(.5,.24,.12)
    for s in(-1,1):ell(c,s*24,66,7,9);c.fill()
def vert(c,x,y,w,h,col=(1,.96,.86)):
    shade(c,lambda c:rr(c,x-w/2-w*.28,y-h*.2,w*1.56,h*.42,h*.2),x,y,w*.8,h*.3,mix(col,INK,.12),lw=6,p=8,gloss=False)
    shade(c,lambda c:rr(c,x-w/2,y-h/2,w,h,min(w,h)*.3),x,y,w/2,h/2,col,lw=7,p=8,dark=.45)
def _mouse(c):
    c.set_source_rgb(*INK);c.set_line_width(16);c.set_line_cap(C.LINE_CAP_ROUND);tail=lambda:(c.move_to(120,40),c.curve_to(190,60,180,-20,240,-10));tail();c.stroke();c.set_source_rgb(1,.6,.65);c.set_line_width(7);tail();c.stroke()
    G=(.72,.70,.82)
    shade(c,lambda c:ell(c,30,10,118,74),30,10,118,74,G,lw=9,p=10);shade(c,lambda c:ell(c,-70,-62,42,42),-70,-62,42,42,G,lw=8,p=9);c.set_source_rgb(1,.62,.68);ell(c,-70,-62,24,24);c.fill()
    p=lambda c:(c.new_path(),c.move_to(-20,-50),c.curve_to(-90,-60,-150,-10,-172,22),c.curve_to(-140,70,-60,80,-10,60),c.close_path());shade(c,p,-80,10,90,60,G,lw=8,p=9,gloss=False)
    c.set_source_rgb(*INK);ell(c,-98,-2,12,14);c.fill();c.set_source_rgb(1,1,1);ell(c,-102,-7,4,4);c.fill();c.set_source_rgb(1,.4,.5);ell(c,-170,22,12,10);c.fill()
# ---------- fondos ----------
def forest(name,seed,moon=(860,820,210)):
    a,b,d,_=map(hx,PAL[name]);s=surf(BW,BH);c=C.Context(s);R=random.Random(seed)
    g=C.LinearGradient(0,0,0,BH);[g.add_color_stop_rgb(o,*k) for o,k in((0,a),(.4,b),(.75,d),(1,b))];c.set_source(g);c.paint();dots(c,0,0,BW,BH,lambda x,y:.35+.35*cl(abs(y-1000)/900),a,.32,18)
    for i in range(40):c.set_source_rgba(1,1,.9,R.uniform(.3,.9));q=R.uniform(2,6);ell(c,R.uniform(0,BW),R.uniform(0,1000),q,q);c.fill()
    if moon:
        x,y,r=moon
        for k in(1.7,1.35):c.set_source_rgba(1,.95,.7,.10);ell(c,x,y,r*k,r*k);c.fill()
        shade(c,lambda c:ell(c,x,y,r,r),x,y,r,r,(1,.93,.66),lw=0,p=15,dark=.28,gloss=False,start=.2)
        for u,v,q in((-.3,-.2,.18),(.25,.3,.24),(.35,-.35,.12),(-.35,.4,.11)):c.set_source_rgba(.85,.68,.35,.5);ell(c,x+u*r,y+v*r,q*r,q*r);c.fill()
    for L,al in((8,.35),(6,.62)):
        for i in range(L):
            x=R.uniform(-40,BW+40);w=R.uniform(45,105);col=mix(b,a,al+.25);c.set_source_rgb(*col);c.move_to(x-w*.5,0);c.line_to(x+w*.5,0);c.line_to(x+w*.8,1720);c.line_to(x-w*.8,1720);c.close_path();c.fill()
    hill=lambda c:(c.new_path(),c.move_to(0,1640),c.curve_to(400,1560,800,1700,BW,1600),c.line_to(BW,BH),c.line_to(0,BH),c.close_path());shade(c,hill,BW/2,1900,900,420,mix(b,a,.35),lw=0,p=19,gloss=False)
    for i in range(12):leaf(c,i*BW/11,BH-10,R.uniform(220,430),-pi/2+R.uniform(-.6,.6),mix(b,a,.55))
    return s
def rays(a,b,n=11):
    s=surf(BW,BH);c=C.Context(s);g=C.RadialGradient(BW/2,1130,50,BW/2,1130,1250);g.add_color_stop_rgb(0,*mix(b,(1,1,1),.25));g.add_color_stop_rgb(.5,*b);g.add_color_stop_rgb(1,*a);c.set_source(g);c.paint()
    c.set_source_rgba(1,1,1,.09)
    for i in range(n):q=i*2*pi/n;c.move_to(BW/2,1130);c.line_to(BW/2+1800*cos(q),1130+1800*sin(q));c.line_to(BW/2+1800*cos(q+pi/n),1130+1800*sin(q+pi/n));c.close_path();c.fill()
    dots(c,0,0,BW,BH,lambda x,y:.15+.75*cl(hypot(x-BW/2,y-1130)/1100),a,.5,21);return s
def arrow(c,x,y,s,d=1):
    c.save();c.translate(x,y);c.scale(s*d,s);c.new_path();[c.line_to(*p) for p in((-150,0),(-40,-105),(-40,-45),(140,-45),(140,45),(-40,45),(-40,105))];c.close_path();c.set_line_join(C.LINE_JOIN_ROUND);c.set_source_rgb(*LIME);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(15);c.stroke();c.restore()
def branch(c,y,T):
    p=lambda c:(c.new_path(),c.move_to(-40,y),c.curve_to(300,y-26,800,y+20,1120,y-20),c.line_to(1120,y+56),c.curve_to(800,y+90,300,y+44,-40,y+80),c.close_path());shade(c,p,540,y+30,620,70,(.55,.28,.14),lw=11,p=13,gloss=False)
def post(c,x,y):
    p=lambda c:rr(c,x-95,y,190,900,30);shade(c,p,x,y+350,95,450,(.55,.28,.14),lw=11,p=13,gloss=False)
    c.set_source_rgba(.25,.09,.06,.8);c.set_line_width(7)
    for q in(-45,5,50):c.move_to(x+q,y+60);c.curve_to(x+q+14,y+250,x+q-14,y+400,x+q,y+700)
    c.stroke()
# ---------- piezas ----------
def ninio(c,x,y,s,T,giro,mood,m,rot=0,sx=0):
    c.save();c.translate(x,y);c.scale(max(s,1e-3),max(s,1e-3));spr(c,_kbody,390,520,0,262,1)
    for w,k in((112,INK),(92,SK2)):c.set_source_rgb(*k);c.set_line_width(w);c.set_line_cap(C.LINE_CAP_BUTT);c.move_to(0,100);c.line_to(0,165);c.stroke()
    c.translate(sx,0);c.rotate(rot);c.scale(1-.34*giro,1);spr(c,_khead,360,420,0,0,1);eyes(c,-34*giro,2,60,40,-giro,0,mood,T,3);mouth(c,-46*giro,96,58,m,0);c.restore()
def _corte(c,lado):
    c.new_path();a,b=600,480
    if lado:c.move_to(a,0);c.line_to(W+10,0);c.line_to(W+10,H);c.line_to(b,H)
    else:c.move_to(-10,0);c.line_to(a,0);c.line_to(b,H);c.line_to(-10,H)
    c.close_path()
def duelo(c,T,yaw,giro,mood='enojo',m='mal',rot=0,sx=0,jx=0,pup=.62,serio=True):
    c.save();_corte(c,0);c.clip();B(c,'dua',1.05,jx-240);ninio(c,250+jx,1090,1.36,T,giro,mood,m,rot,sx);c.restore()
    c.save();_corte(c,1);c.clip();B(c,'dub',1.05,jx+250);owl(c,808+jx,1440,1.17,T,yaw=yaw if yaw<pi else yaw-2*pi,mood='serio' if serio else 'ok',pup=pup,legs=False);c.restore()
    for w,k in((34,INK),(18,(1,1,1))):c.set_source_rgb(*k);c.set_line_width(w);c.move_to(600+jx,-10);c.line_to(480+jx,H+10);c.stroke()
def _vs(c):
    c.new_path()
    for i in range(28):
        q=(150 if i%2==0 else 116);c.line_to(cos(i*pi/14)*q,sin(i*pi/14)*q)
    c.close_path();c.set_line_join(C.LINE_JOIN_ROUND);c.set_source_rgb(*LIME);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(13);c.stroke();text(c,"VS",0,2,120,(1,1,1),INK,20)
def vs(c,k,T):
    if k>0:spr(c,_vs,340,340,540,760,k,rot=-.08)
def corona(c,x,y,s,rot=0):
    return # Oscar, 28/12/2026: «quita poner corona en ningún video»
    c.save();c.translate(x,y);c.rotate(rot);c.scale(max(s,1e-3),max(s,1e-3))
    p=lambda c:(c.new_path(),c.move_to(-130,60),c.line_to(-150,-70),c.line_to(-72,-8),c.line_to(0,-110),c.line_to(72,-8),c.line_to(150,-70),c.line_to(130,60),c.close_path());shade(c,p,0,0,140,85,(1,.76,.10),lw=13,p=11)
    for X,Y in((-150,-78),(0,-120),(150,-78)):shade(c,lambda c:ell(c,X,Y,20,20),X,Y,20,20,RED,lw=9,p=8)
    c.restore()
def confeti(c,q):
    R=random.Random(5);cs=[LIME,GOLD,RED,SKY,(1,1,1),ORA]
    for i in range(70):
        a=R.uniform(-2.7,-.45);v=R.uniform(900,2100);x=540+cos(a)*v*q*.62;y=1150+sin(a)*v*q+1500*q*q*.62;c.save();c.translate(x,y);c.rotate(q*R.uniform(-9,9)+i);c.set_source_rgb(*cs[i%6]);c.rectangle(-15,-9*abs(cos(q*8+i)),30,18*abs(cos(q*8+i))+2);c.fill();c.restore()

@functools.lru_cache(None)
def _fondo(k):s=FONDOS[k]();s.flush();return s
FONDOS={};V.back=_fondo
def flash(c,k,a=.8):
    if 0<=k<.10:c.set_source_rgba(1,1,1,a*(1-k/.10));c.paint()
def suelo(name,y=1500,col=(.45,.20,.14),pared=None):
    a,b=pared;s=rays(hx(a),hx(b)) if name=='rayos' else surf(BW,BH);c=C.Context(s)
    if name!='rayos':
        g=C.RadialGradient(BW/2,1000,60,BW/2,1000,1300);g.add_color_stop_rgb(0,*mix(hx(b),(1,1,1),.18));g.add_color_stop_rgb(.55,*hx(b));g.add_color_stop_rgb(1,*hx(a));c.set_source(g);c.paint();dots(c,0,0,BW,y,lambda x,z:cl(hypot(x-BW/2,z-1000)/850),hx(a),.5,22)
    g=C.LinearGradient(0,y,0,BH);g.add_color_stop_rgb(0,*mix(col,(1,1,1),.12));g.add_color_stop_rgb(1,*mix(col,INK,.5));c.set_source(g);c.rectangle(0,y,BW,BH-y);c.fill();dots(c,0,y,BW,BH,lambda x,z:.25+.5*(z-y)/600,INK,.4,18);c.set_source_rgb(*INK);c.set_line_width(9);c.move_to(0,y);c.line_to(BW,y);c.stroke();return s
def congelador():
    s=surf(BW,BH);c=C.Context(s);g=C.RadialGradient(BW/2,1050,60,BW/2,1050,1250);g.add_color_stop_rgb(0,.70,.93,1);g.add_color_stop_rgb(.5,.20,.52,.95);g.add_color_stop_rgb(1,.05,.12,.45);c.set_source(g);c.paint()
    c.set_source_rgba(1,1,1,.12);c.set_line_width(7)
    for x in range(40,BW,118):c.move_to(x,0);c.line_to(x,1560)
    c.stroke();dots(c,0,0,BW,1560,lambda x,y:.2+.6*cl(hypot(x-BW/2,y-1050)/1000),(.03,.08,.4),.4,20)
    R=random.Random(3)
    for sd in(0,1):
        for i in range(16):y=i*112;r=R.uniform(60,115);shade(c,lambda c:ell(c,sd*BW,y,r,r*.9),sd*BW,y,r,r,(.86,.95,1),lw=0,p=12,dark=.25,gloss=False)
    g=C.LinearGradient(0,1560,0,1720);g.add_color_stop_rgb(0,.93,.98,1);g.add_color_stop_rgb(1,.55,.78,1);c.set_source(g);c.rectangle(0,1560,BW,130);c.fill();c.set_source_rgb(*INK);c.set_line_width(9);c.move_to(0,1560);c.line_to(BW,1560);c.stroke()
    c.set_source_rgb(.05,.10,.38);c.rectangle(0,1690,BW,BH);c.fill();dots(c,0,1690,BW,BH,lambda x,y:.4,(.2,.4,.9),.35,18)
    for i in range(30):
        x=i*44+R.uniform(-8,8);h=R.uniform(50,150);c.move_to(x-20,1688);c.line_to(x,1688+h);c.line_to(x+20,1688);c.close_path();c.set_source_rgb(.85,.95,1);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(5);c.stroke()
    return s
# ---------- gente ----------
def _gcabeza(c,piel,pelo,colp):
    if pelo in('largo','chongo'):shade(c,lambda c:rr(c,-158,-168,316,330 if pelo=='largo' else 270,140),0,-20,158,165,colp,lw=9,p=12)
    if pelo=='chongo':shade(c,lambda c:ell(c,0,-185,60,54),0,-185,60,54,colp,lw=9,p=11)
    if pelo=='trenzas':
        for s in(-1,1):
            for i in range(4):shade(c,lambda c:ell(c,s*(150+i*6),30+i*46,30,28),s*(150+i*6),30+i*46,30,28,colp,lw=8,p=9,gloss=False)
    for s in(-1,1):shade(c,lambda c:ell(c,s*136,16,27,34),s*136,16,27,34,piel,lw=0,gloss=False,p=9)
    shade(c,lambda c:rr(c,-134,-128,268,276,120),0,8,136,140,piel,lw=0,p=12,dark=.36,gloss=False,start=.15)
    c.set_source_rgba(1,.28,.22,.30)
    for s in(-1,1):ell(c,s*84,64,28,18);c.fill()
    if pelo=='calvo':
        for s in(-1,1):shade(c,lambda c:ell(c,s*128,-28,34,56),s*128,-28,34,56,colp,lw=0,p=10,gloss=False)
        glint(c,-50,-92,30,13,-.5,.6)
    elif pelo=='rizos':
        for i in range(11):
            a=pi+i*pi/10;shade(c,lambda c:ell(c,cos(a)*122,-38+sin(a)*92,42,40),cos(a)*122,-38+sin(a)*92,42,40,colp,lw=0,p=10,gloss=i%4==1)
        shade(c,lambda c:ell(c,0,-92,110,44),0,-92,110,44,colp,lw=0,p=11,gloss=False)
    else:
        h={'corto':-150,'trenzas':-156,'lado':-172,'largo':-165,'chongo':-165}[pelo]
        p=lambda c:(c.new_path(),c.move_to(-141,-22),c.curve_to(-150,h,150,h,141,-22),c.curve_to(110,-74,60,-88,0,-86) if pelo!='lado' else c.curve_to(100,-52,20,-66,-50,-96),c.curve_to(-60,-88,-110,-74,-141,-22),c.close_path());shade(c,p,0,-90,141,72,colp,lw=0,p=12,gloss=False);glint(c,-62,-112,22,8,-.35,.55)
    c.set_source_rgba(*mix(piel,INK,.5),.9);c.set_line_width(6);c.set_line_cap(C.LINE_CAP_ROUND);c.arc(0,40,12,-.3,2.2);c.stroke()
def _gcuerpo(c,ropa,tipo):
    p=lambda c:rr(c,-150,-120,300,1700,80);shade(c,p,0,730,155,900,ropa,lw=10,p=14,dark=.45,hi=.35,gloss=False);glint(c,-70,-45,37,33,-.6)
    if tipo in('bata','traje'):
        c.new_path();c.move_to(-54,-120);c.line_to(0,30);c.line_to(54,-120);c.close_path();c.set_source_rgb(*((.10,.72,.62) if tipo=='bata' else (1,1,1)));c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(7);c.stroke()
        if tipo=='traje':c.new_path();c.move_to(-14,-112);c.line_to(14,-112);c.line_to(20,0);c.line_to(0,26);c.line_to(-20,0);c.close_path();c.set_source_rgb(*RED);c.fill_preserve();c.set_source_rgb(*INK);c.stroke()
        c.move_to(0,30);c.line_to(0,1570);c.set_line_width(6);c.stroke()
    else:
        c.new_path();c.move_to(-50,-118);c.line_to(0,-66);c.line_to(50,-118);c.set_source_rgb(*INK);c.set_line_width(8);c.stroke()
def gente(c,x,y,s,T,piel,pelo,colp,ropa,tipo='camisa',look=(0,0),m='son',o=0,mood='ok',lentes=False,manos=(),rot=0,sem=0,bigote=False):
    c.save();c.translate(x,y);c.scale(max(s,1e-3),max(s,1e-3));spr(c,_gcuerpo,360,3200,0,270,1,args=(ropa,tipo));c.save();c.translate(0,4*sin(T*3+sem));c.rotate(rot+.03*sin(T*2.2+sem));spr(c,_gcabeza,440,540,0,0,1,args=(piel,pelo,colp));eyes(c,0,2,58,36,*look,mood,T,sem)
    if lentes:
        c.set_source_rgb(*INK);c.set_line_width(9)
        for q in(-1,1):ell(c,q*58,2,50,50);c.stroke()
        c.move_to(-9,0);c.line_to(9,0);c.stroke()
    if bigote:c.new_path();c.move_to(-44,74);c.curve_to(-20,54,20,54,44,74);c.set_line_width(17);c.set_source_rgb(*colp);c.stroke()
    mouth(c,0,96,56,m,o);c.restore();c.restore()
    for i,h in enumerate(manos):
        if not h:continue
        sd=1 if i==0 else -1;X0,Y0=x+sd*118*s,y+215*s
        for w,k in((74,INK),(56,mix(ropa,(1,1,1),.12))):c.set_source_rgb(*k);c.set_line_width(w*s);c.set_line_cap(C.LINE_CAP_ROUND);c.move_to(X0,Y0);c.line_to(*h);c.stroke()
        shade(c,lambda c:ell(c,h[0],h[1],36*s,36*s),h[0],h[1],36*s,36*s,piel,lw=0,gloss=False,p=9)
def carta(c,x,y,k,a,b,rot=.015):
    if k<=0:return
    c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);c.select_font_face(FONT);c.set_font_size(50);w=max(c.text_extents(a)[4],0);c.set_font_size(33);w=max(w,c.text_extents(b)[4])+90;c.set_source_rgba(0,0,0,.35);c.rectangle(-w/2+14,-68,w,160);c.fill();c.set_source_rgb(*CREAM);c.rectangle(-w/2,-80,w,160);c.fill();c.set_source_rgb(*RED);c.rectangle(-w/2,-80,18,160);c.fill();text(c,a,-w/2+52,-26,50,INK,anchor=0);text(c,b,-w/2+52,34,33,(.35,.3,.4),anchor=0);c.restore()
def humo(c,x,y,T,n=5,s=1,a=.55):
    for i in range(n):
        u=(T*.55+i/n)%1;r=(26+58*u)*s;c.set_source_rgba(1,1,1,a*(1-u));ell(c,x+26*s*sin(T*2+i*2),y-250*s*u,r,r*.86);c.fill()
def hielitos(c,x,y,q,n=22,v=1):
    R=random.Random(8)
    for i in range(n):
        a=R.uniform(-pi,0.2);u=R.uniform(500,1500)*v;X=x+cos(a)*u*q;Y=y+sin(a)*u*q+1500*q*q;r=R.uniform(10,26);c.save();c.translate(X,Y);c.rotate(q*8+i);c.new_path();c.move_to(-r,r*.6);c.line_to(0,-r);c.line_to(r,r*.5);c.close_path();c.set_source_rgb(.85,.96,1);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(4);c.stroke();c.restore()
def corre(escenas,claves,fondos,cola=1.7,sin_texto=.35):
    global PK
    PK=json.load(open('puck.json'));V.KEY.clear();V.KEY.update(claves);FONDOS.clear();FONDOS.update(fondos);V.F=escenas
    V.END=PK[-1]['b']+cola;V.ST[:]=[0]+[m['a']-.11 for m in PK[1:]]+[V.END];V.M[:]=[[m['k'],m['txt'],m['a'],m['b']] for m in PK]
    V.CH[:]=[V.words(m) for m in V.M]
    for i,m in enumerate(PK):it=iter(m['w']);V.CH[i]=[[(w,next(it)) for w,_ in ch] for ch in V.CH[i]]
    cap=V.caption
    def caption(c,i,T):
        if i==len(PK)-1 and T>PK[-1]['b']+sin_texto:return
        cap(c,i,T)
    V.caption=caption
    if len(sys.argv)<2:return
    if sys.argv[1]=='still':
        for a in sys.argv[2:]:
            T=float(a) if ':' not in a else V.ST[int(a.split(':')[0])]+float(a.split(':')[1]);V.frame(T).write_to_png(f"st_{T:06.2f}.png")
    else:
        n,N=int(sys.argv[1]),int(sys.argv[2]);tot=round(V.END*FPS);a,b=tot*n//N,tot*(n+1)//N
        p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','bgr0','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','veryfast','-crf','19',f'tmp{n}.mp4'],stdin=subprocess.PIPE)
        for f in range(a,b):p.stdin.write(bytes(V.frame(f/FPS).get_data()))
        p.stdin.close();assert p.wait()==0;os.rename(f'tmp{n}.mp4',f'part{n}.mp4')
def w(i,n):return PK[i]['w'][n]-V.ST[i]
def dur(i):return PK[i]['b']-V.ST[i]
