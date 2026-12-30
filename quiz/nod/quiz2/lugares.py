# ESCENARIOS de verdad para TODOS los videos (Oscar, 28/12/2026: «le faltan escenarios, acciones, de dónde caes; aplícalo para todos los videos»)
from base import *
from video import *
import random
def _cie(a,b,sol=None,nub=0,sem=1): # cielo liso con sol y nubes, sin rayos de caricatura
    s=surf(BW,BH);c=C.Context(s);g=C.LinearGradient(0,300,0,1560);g.add_color_stop_rgb(0,*hx(a));g.add_color_stop_rgb(1,*hx(b));c.set_source(g);c.paint();dots(c,0,0,BW,BH,lambda x,y:cl((900-y)/1400)*.8,hx(a),.4,18)
    if sol:x,y,r,k=sol;c.set_source_rgba(1,1,1,.18);ell(c,x,y,r*1.5,r*1.5);c.fill();shade(c,lambda c:ell(c,x,y,r,r),x,y,r,r,k,lw=9,p=11)
    R=random.Random(sem)
    for i in range(nub):
        x,y,k=(i+.5)*BW/nub+R.uniform(-90,90),R.uniform(900,1130) if i%2 else R.uniform(480,860),R.uniform(.8,1.3)
        for sh in(1,0):
            c.set_source_rgb(*(INK if sh else (1,1,1)))
            for a_,b_,r in((-80,14,48),(-10,-16,66),(76,12,50),(0,22,54)):ell(c,x+a_*k,y+b_*k,(r+(7 if sh else 0))*k,(r*.76+(7 if sh else 0))*k);c.fill()
    return s,c
def _pi(c,y,col,lin=None): # piso con filo
    shade(c,lambda c:c.rectangle(-20,y,BW+40,BH-y+40),BW/2,y+250,800,330,col,lw=9,p=16,gloss=False)
    if lin:
        c.set_source_rgba(*mix(col,INK,.45),.55);c.set_line_width(5)
        for i in range(-6,16):c.move_to(BW/2+(i-5)*110,y+6);c.line_to(BW/2+(i-5)*300,BH);c.stroke()
        for q in(.12,.30,.56):c.move_to(0,y+(BH-y)*q);c.line_to(BW,y+(BH-y)*q);c.stroke()
def _box(c,x,y,w,h,k,r=0,lw=9,dark=.4):shade(c,(lambda c:rr(c,x,y,w,h,r)) if r else (lambda c:c.rectangle(x,y,w,h)),x+w/2,y+h/2,w/2,h/2,k,lw=lw,p=12,gloss=False,dark=dark)
def _pol(c,p,k,lw=9):
    xs=[q[0] for q in p];ys=[q[1] for q in p];shade(c,lambda c:(c.new_path(),[c.line_to(*q) for q in p],c.close_path()),(min(xs)+max(xs))/2,(min(ys)+max(ys))/2,(max(xs)-min(xs))/2,(max(ys)-min(ys))/2,k,lw=lw,p=12,gloss=False,dark=.4)
def _arb(c,x,y,k,col=(.24,.62,.30)):
    _box(c,x-17*k,y-150*k,34*k,150*k,(.50,.30,.18));[shade(c,lambda c:ell(c,x+a*k,y+b*k,r*k,r*.88*k),x+a*k,y+b*k,r*k,r*k,col,lw=8,p=12,gloss=False) for a,b,r in((-66,-190,74),(64,-196,76),(0,-262,88))]
def _palma(c,x,y,k):
    for w,q in((50,INK),(32,(.62,.42,.24))):c.set_source_rgb(*q);c.set_line_width(w*k);c.set_line_cap(C.LINE_CAP_ROUND);c.move_to(x,y);c.curve_to(x+20*k,y-150*k,x-10*k,y-300*k,x+36*k,y-430*k);c.stroke()
    for a in(-2.9,-2.4,-1.9,-1.2,-.7,-.2):shade(c,lambda c:(c.save(),c.translate(x+36*k+92*k*cos(a),y-430*k+70*k*sin(a)),c.rotate(a),c.new_path(),ell(c,0,0,112*k,30*k),c.restore()),x+36*k+92*k*cos(a),y-430*k+70*k*sin(a),112*k,60*k,(.20,.62,.30),lw=8,p=10,gloss=False)
def _ven(c,x,y,w,h,k=(.62,.86,1)):_box(c,x,y,w,h,k,8);c.set_source_rgb(*INK);c.set_line_width(7);c.move_to(x+w/2,y);c.line_to(x+w/2,y+h);c.move_to(x,y+h/2);c.line_to(x+w,y+h/2);c.stroke()
def azotea():
    s,c=_cie('2f7fd6','ffd9a0',(930,1000,78,(1,.86,.36)),3);R=random.Random(8);x=-20
    while x<BW:
        w,h=R.uniform(110,190),R.uniform(90,330);k=R.choice([(.74,.56,.62),(.60,.62,.80),(.82,.66,.52)]);_box(c,x,1560-h,w,h,k,lw=6);[(c.set_source_rgb(1,.92,.60),c.rectangle(x+w*(.18+.38*a),1560-h+30+b*70,w*.22,34),c.fill()) for a in(0,1) for b in range(int(h//80))];x+=w
    _box(c,790,1330,190,170,(.16,.17,.22),26);_box(c,840,1296,90,40,(.16,.17,.22),10);c.set_source_rgb(*INK);c.set_line_width(12);[(c.move_to(q,1500),c.line_to(q,1580),c.stroke()) for q in(812,958)]
    c.set_line_width(9);c.move_to(180,1580);c.line_to(180,1270);[(c.move_to(120,y),c.line_to(240,y)) for y in(1290,1330,1370)];c.stroke();_pi(c,1570,(.78,.42,.30),1);return s
def barda():
    s,c=_cie('3a8de0','bfe9ff',(170,1010,70,(1,.88,.40)),3,3);_arb(c,1010,1560,1.15);_arb(c,60,1560,1.0,(.34,.70,.34))
    _pi(c,1560,(.32,.66,.32));return s
def sala():
    s,c=_cie('e8b27a','f4cf9c');[_box(c,x,-20,60,1560,(.90,.66,.46),lw=0) for x in range(30,BW,160)];_ven(c,120,1010,250,240);_box(c,690,1010,200,150,(.98,.94,.84),8);_pol(c,((705,1145),(770,1060),(820,1110),(850,1080),(878,1145)),(.36,.66,.44),6)
    _box(c,560,1330,460,120,(.78,.24,.28),40);_box(c,530,1400,520,150,(.86,.30,.34),36);_box(c,506,1370,80,180,(.72,.20,.26),30);_box(c,994,1370,80,180,(.72,.20,.26),30);c.set_source_rgb(*INK);c.set_line_width(12);c.move_to(200,1560);c.line_to(200,1340);c.stroke();_pol(c,((130,1350),(270,1350),(236,1262),(164,1262)),(1,.86,.42));_pi(c,1560,(.62,.38,.24),1);shade(c,lambda c:ell(c,580,1690,400,58),580,1690,400,58,(.30,.52,.72),lw=8,p=14,gloss=False);return s
def cuarto():
    s,c=_cie('2c3a78','5a63b4');_ven(c,130,1000,260,250,(.10,.14,.36));shade(c,lambda c:ell(c,320,1070,36,36),320,1070,36,36,(1,.95,.70),lw=5,p=8);_box(c,1010,1220,50,340,(.52,.32,.20),12);_box(c,560,1400,480,120,(.42,.66,.92),30);_box(c,880,1350,150,90,(1,1,1),30);_box(c,540,1480,520,70,(.52,.32,.20),12);_box(c,190,1410,140,150,(.60,.38,.24),8);_pol(c,((214,1350),(306,1350),(284,1290),(236,1290)),(1,.86,.42));_pi(c,1560,(.46,.34,.52),1);return s
def calle():
    s,c=_cie('2f88dc','c8ecff',(900,820,70,(1,.88,.40)),3,6);x=-30
    for i,(w,h,k) in enumerate(((250,360,(.95,.62,.30)),(230,430,(.36,.68,.76)),(260,350,(.94,.46,.52)),(240,410,(.62,.76,.38)),(250,370,(.72,.54,.84)))):
        _box(c,x,1540-h,w,h,k);_box(c,x-8,1530-h,w+16,34,mix(k,(1,1,1),.4),6);_ven(c,x+w*.14,1590-h,w*.30,96);_ven(c,x+w*.56,1590-h,w*.30,96);_box(c,x+w*.36,1540-160,w*.30,160,mix(k,INK,.5),10);x+=w
    c.set_source_rgb(*INK);c.set_line_width(16);c.move_to(1050,1580);c.line_to(1050,1180);c.line_to(970,1180);c.stroke();shade(c,lambda c:ell(c,960,1200,36,28),960,1200,36,28,(1,.90,.50),lw=8,p=8);_pi(c,1540,(.74,.72,.70));_pi(c,1640,(.32,.33,.40));c.set_source_rgb(1,.86,.30);[(rr(c,q,1750,150,24,8),c.fill()) for q in range(-40,BW,280)];return s
def parque():
    s,c=_cie('3a92e2','c8f0ff',(180,900,74,(1,.88,.40)),3,9);[(c.set_source_rgb(*k),ell(c,x,1580,r,r*.5),c.fill()) for x,r,k in((200,420,(.40,.74,.44)),(840,520,(.34,.68,.40)))];_arb(c,120,1560,1.25);_arb(c,1000,1550,1.4,(.30,.66,.32));_arb(c,820,1540,.8,(.44,.74,.36));_box(c,360,1440,300,26,(.70,.44,.26),8);_box(c,360,1386,300,26,(.70,.44,.26),8);[_box(c,q,1400,20,150,(.30,.24,.26),4) for q in(386,614)];_pi(c,1550,(.36,.70,.34));c.set_source_rgb(.86,.74,.54);c.move_to(380,BH);c.curve_to(500,1800,560,1640,520,1556);c.line_to(600,1556);c.curve_to(700,1660,760,1800,900,BH);c.close_path();c.fill();return s
def playa():
    s,c=_cie('2a8ae0','c4f0ff',(860,900,84,(1,.88,.40)),3,4);_box(c,-20,1330,BW+40,320,(.12,.56,.80));c.set_source_rgba(1,1,1,.75);c.set_line_width(9);[(c.move_to(x,y),c.curve_to(x+30,y-16,x+60,y+16,x+90,y),c.stroke()) for x,y in((120,1390),(420,1430),(760,1385),(980,1450),(250,1480),(620,1500))];_pi(c,1550,(.95,.82,.54));_palma(c,90,1600,1.25);_palma(c,1070,1580,.95);return s
def altamar():
    s,c=_cie('2676cc','bfe8ff',(200,960,76,(1,.88,.40)),4,12)
    for y,k in((1470,(.16,.60,.84)),(1560,(.12,.50,.76)),(1660,(.08,.40,.66))):p=lambda c:(c.new_path(),c.move_to(-10,y),[c.line_to(x,y+20*sin(x*.022+y)) for x in range(0,BW+30,20)],c.line_to(BW+10,BH+10),c.line_to(-10,BH+10),c.close_path());shade(c,p,BW/2,y+250,800,330,k,lw=9,p=16,gloss=False)
    return s
def montana():
    s,c=_cie('2f7fd6','d6f0ff',(960,880,66,(1,.88,.40)),2,5)
    for x,h,w in((120,470,380),(820,560,430),(480,650,460)):_pol(c,((x-w,1560),(x,1560-h),(x+w,1560)),(.50,.54,.66));_pol(c,((x-w*.28,1560-h*.72),(x,1560-h),(x+w*.28,1560-h*.72),(x+w*.12,1560-h*.66),(x,1560-h*.74),(x-w*.13,1560-h*.65)),(.97,.98,1),7)
    _pi(c,1550,(.42,.62,.40));[_arb(c,x,1580,.6,(.20,.48,.32)) for x in(60,170,1040,1120)];return s
def castillo():
    s,c=_cie('4a6fc0','f2c9a0',(930,960,70,(1,.86,.40)),2,7);st=(.62,.60,.66);_box(c,60,1220,980,340,st)
    for x in(20,880):_box(c,x,1020,200,540,mix(st,(1,1,1),.1));[_box(c,x-10+i*78,980,54,56,st,lw=7) for i in range(3)];_box(c,x+72,1130,56,110,(.20,.18,.28),26);c.set_source_rgb(*INK);c.set_line_width(9);c.move_to(x+100,980);c.line_to(x+100,860);c.stroke();_pol(c,((x+104,866),(x+200,896),(x+104,930)),(.86,.18,.24),7)
    [_box(c,250+i*80,1180,54,52,st,lw=7) for i in range(8)];_box(c,440,1330,220,230,(.42,.26,.16),90);c.set_source_rgba(*INK,.35);c.set_line_width(5);[(c.move_to(x,y),c.line_to(x+60,y),c.stroke()) for x,y in((300,1290),(760,1330),(340,1430),(720,1460),(250,1380),(790,1260))];_pi(c,1550,(.50,.62,.36));return s
def pueblo_antiguo():
    s,c=_cie('e88a3a','ffe2a8',(200,960,80,(1,.92,.56)))
    for x,w,h,k in((-20,260,330,(.88,.68,.44)),(250,220,250,(.94,.76,.52)),(480,250,380,(.84,.62,.40)),(740,210,270,(.93,.74,.50)),(940,240,350,(.86,.66,.42))):
        _box(c,x,1550-h,w,h,k);_box(c,x-8,1540-h,w+16,30,mix(k,INK,.18),4);_box(c,x+w*.38,1550-130,w*.26,130,(.34,.20,.14),26);_box(c,x+w*.14,1590-h,40,54,(.34,.20,.14),16);_box(c,x+w*.68,1590-h,40,54,(.34,.20,.14),16)
    _palma(c,235,1560,.95);_palma(c,935,1560,1.1);_pi(c,1550,(.90,.72,.46));[shade(c,lambda c:ell(c,x,1600,30,14),x,1600,30,14,(.72,.56,.38),lw=7,p=8,gloss=False) for x in(120,680,1000)];return s
def palacio():
    s,c=_cie('8a4a2a','e0a060');_box(c,-20,860,BW+40,90,(.95,.86,.68));_box(c,-20,940,BW+40,30,(.92,.68,.20))
    for x in(40,280,790,1030):_box(c,x,970,100,560,(.96,.90,.78),10);[(c.set_source_rgba(*INK,.22),c.set_line_width(6),c.move_to(x+q,1000),c.line_to(x+q,1500),c.stroke()) for q in(28,50,72)];_box(c,x-18,960,136,44,(.92,.68,.20),8);_box(c,x-18,1500,136,50,(.92,.68,.20),8)
    _box(c,440,1010,300,540,(.62,.14,.20));_pol(c,((440,1010),(740,1010),(700,1150),(590,1060),(480,1150)),(.76,.20,.26));_pi(c,1550,(.86,.62,.44),1);return s
def mercado():
    s,c=_cie('2f88dc','d6f0ff',None,3,14)
    for i,(x,k) in enumerate(((10,(.88,.22,.26)),(400,(.18,.58,.44)),(790,(.95,.66,.16)))):
        [_box(c,x+q,1170,16,370,(.50,.32,.20),lw=6) for q in(20,310)];[_pol(c,((x-10+j*62,1080),(x+52+j*62,1080),(x+56+j*66-20,1190),(x-10+j*66-20+4,1190)),k if j%2 else (1,1,1),6) for j in range(6)];_box(c,x,1400,350,150,(.66,.42,.26),8)
        for j in range(6):shade(c,lambda c:ell(c,x+40+j*54,1386,28,28),x+40+j*54,1386,28,28,((.90,.30,.20),(1,.72,.16),(.44,.72,.26))[(i+j)%3],lw=7,p=8,gloss=False)
    _pi(c,1550,(.78,.70,.62),1);return s
def estadio():
    s,c=_cie('1a3f8a','4f8fe0');R=random.Random(3);_box(c,-20,960,BW+40,430,(.34,.38,.56))
    for y in range(990,1370,46):[(c.set_source_rgb(*R.choice([(.95,.80,.62),(.80,.56,.40),(.96,.36,.30),(.98,.84,.30),(.36,.72,.98),(1,1,1)])),ell(c,x+R.uniform(-8,8),y,15,15),c.fill()) for x in range(10,BW,42)]
    for x in(90,1010):c.set_source_rgb(*INK);c.set_line_width(14);c.move_to(x,960);c.line_to(x,700);c.stroke();_box(c,x-80,640,160,80,(.96,.97,1),10)
    _box(c,-20,1380,BW+40,70,(.96,.96,1));_pi(c,1450,(.26,.66,.32));c.set_source_rgba(1,1,1,.85);c.set_line_width(12);c.move_to(0,1530);c.line_to(BW,1530);c.stroke();c.save();c.translate(560,1700);c.scale(1,.3);c.new_path();c.arc(0,0,240,0,2*pi);c.restore();c.stroke()
    for i in range(0,BW,220):c.set_source_rgba(1,1,1,.07);c.rectangle(i,1455,110,BH);c.fill()
    return s
def cueva():
    s,c=_cie('2a2230','5a4638');[(shade(c,lambda c:ell(c,x,y,r,r*.8),x,y,r,r*.8,(.36,.28,.26),lw=8,p=14,gloss=False)) for x,y,r in((60,1000,260),(1040,1040,280),(320,760,300),(800,740,320))]
    for x,h in((160,190),(330,130),(520,230),(700,150),(880,210),(1020,130)):_pol(c,((x-46,880),(x+46,880),(x,880+h)),(.44,.35,.31),8)
    _pi(c,1560,(.40,.31,.27))
    for x,h,k in((100,120,(.40,.90,1)),(150,80,(.70,.50,1)),(980,130,(.40,.90,1)),(1030,84,(1,.50,.80))):_pol(c,((x-30,1575),(x-14,1575-h),(x+14,1575-h*1.1),(x+30,1575)),k,7)
    return s
def escenario():
    s,c=_cie('2a0f4a','6a2a9a')
    for x,k in((240,(1,.90,.50)),(560,(.60,.90,1)),(880,(1,.60,.85))):c.set_source_rgba(*k,.22);c.move_to(x-20,700);c.line_to(x+20,700);c.line_to(x+190,1600);c.line_to(x-190,1600);c.close_path();c.fill()
    for sd in(0,1):[_box(c,(i*58-20) if not sd else BW-40-i*58,600,66,960,(.80,.12,.20) if i%2 else (.92,.18,.26),20) for i in range(4)]
    [_box(c,i*120-10,560,124,110,(.92,.18,.26),40) for i in range(11)];_pi(c,1550,(.66,.40,.24),1);[shade(c,lambda c:ell(c,x,1560,24,20),x,1560,24,20,(1,.90,.50),lw=6,p=7) for x in range(80,BW,130)];return s
def granja():
    s,c=_cie('3a92e2','d0f2ff',(170,900,74,(1,.88,.40)),3,21);[(c.set_source_rgb(*k),ell(c,x,1590,r,r*.42),c.fill()) for x,r,k in((160,460,(.56,.76,.34)),(900,560,(.46,.70,.32)))];_box(c,640,1190,360,350,(.82,.20,.20));_pol(c,((600,1210),(700,1060),(940,1060),(1040,1210)),(.36,.24,.26));_box(c,750,1360,140,180,(.95,.92,.88),6);c.set_source_rgb(.82,.20,.20);c.set_line_width(12);c.move_to(754,1364);c.line_to(886,1536);c.move_to(886,1364);c.line_to(754,1536);c.stroke();_ven(c,780,1240,80,70)
    [_box(c,x,1440,24,120,(.96,.94,.90),4,lw=7) for x in range(20,600,96)];[_box(c,0,y,600,20,(.96,.94,.90),lw=7) for y in(1470,1520)];_pi(c,1550,(.44,.70,.30));return s
def selva():
    s,c=_cie('1a6a4a','b8f0a0');[_arb(c,x,1560,k,q) for x,k,q in((70,1.9,(.12,.44,.26)),(330,1.5,(.18,.54,.30)),(800,1.6,(.14,.48,.28)),(1060,2.0,(.12,.44,.26)))];_pi(c,1550,(.24,.52,.26))
    for x in(20,140,300,860,980,1100):[shade(c,lambda c:(c.save(),c.translate(x+46*cos(a),1600+46*sin(a)),c.rotate(a),c.new_path(),ell(c,0,0,70,18),c.restore()),x,1600,70,60,(.22,.66,.34),lw=6,p=9,gloss=False) for a in(-2.5,-1.9,-1.2,-.6)]
    c.set_line_width(14);[(c.set_source_rgb(.20,.46,.22),c.move_to(x,500),c.curve_to(x+60,800,x-60,1000,x+20,1180),c.stroke()) for x in(230,560,930)];return s
LUG2={'azotea':(azotea,1620),'barda':(barda,1620),'sala':(sala,1640),'cuarto':(cuarto,1640),'calle':(calle,1620),'parque':(parque,1620),'playa':(playa,1620),'altamar':(altamar,0),'montana':(montana,1610),'castillo':(castillo,1620),'pueblo_antiguo':(pueblo_antiguo,1620),'palacio':(palacio,1620),'mercado':(mercado,1640),'estadio':(estadio,1600),'cueva':(cueva,1630),'escenario':(escenario,1620),'granja':(granja,1620),'selva':(selva,1630)}
# ---------- desde dónde: aquello sobre lo que está parado alguien (y de donde se cae) ----------
def apoyo(c,que,x,top,suelo_,w=330):
    """dibuja la barda, mesa, techo, rama o risco cuya orilla de arriba está en top"""
    h=suelo_-top+30;L=x-w/2
    if que=='mesa':_box(c,L,top,w,34,(.72,.46,.28),10);[_box(c,q,top+30,28,h-20,(.60,.36,.22),4,lw=8) for q in(L+24,L+w-52)]
    elif que=='techo':_box(c,L+30,top+90,w-60,h-60,(.95,.78,.52));_pol(c,((L-30,top+110),(L+20,top),(L+w-20,top),(L+w+30,top+110)),(.82,.28,.22));_ven(c,x-50,top+190,100,110) if h>330 else 0
    elif que=='rama':
        for ww,k in((62,INK),(42,(.50,.30,.18))):c.set_source_rgb(*k);c.set_line_width(ww);c.set_line_cap(C.LINE_CAP_ROUND);c.move_to(x+(w*.9 if x<540 else -w*.9),suelo_+20);c.line_to(x+(w*.8 if x<540 else -w*.8),top+30);c.stroke();c.move_to(x+(w*.8 if x<540 else -w*.8),top+60);c.line_to(x-(w*.3 if x<540 else -w*.3),top+22);c.stroke()
        X=x+(w*.8 if x<540 else -w*.8);[shade(c,lambda c:ell(c,X+a,top+b,r,r*.85),X+a,top+b,r,r,(.24,.62,.30),lw=8,p=12,gloss=False) for a,b,r in((-80,-70,90),(80,-80,95),(0,-160,110))]
    elif que=='risco':_pol(c,((L-60,suelo_+20),(L-10,top+120),(L+10,top),(L+w,top),(L+w-16,top+130),(L+w+40,suelo_+20)),(.58,.50,.46))
    else:
        _box(c,L,top,w,h,(.84,.44,.32));_box(c,L-14,top-6,w+28,34,(.94,.86,.74),6);c.set_source_rgba(*INK,.40);c.set_line_width(6);y=top+70;i=0
        while y<suelo_:c.move_to(L+4,y);c.line_to(L+w-4,y);[(c.move_to(L+q,y-44),c.line_to(L+q,y)) for q in range(40+(i%2)*50,int(w),100)];c.stroke();y+=44;i+=1
