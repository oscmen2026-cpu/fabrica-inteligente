# Actúa cualquier historia con los gráficos aprobados por Oscar. Lee plan.json (qué se ve) y puck.json (la voz con el segundo de cada palabra).
import json,sys,random,math,functools
from elenco import *
from personajes import Q_,vivo,VIVOS,patitas,bracitos,pez
from elenco import _esp,_suelo,_lab,_escuela
import base,piel,unicodedata,actua as AC
P=json.load(open('plan.json'))
nz=lambda s:''.join(c for c in unicodedata.normalize('NFD',str(s).lower()) if unicodedata.category(c)!='Mn' and (c.isalnum() or c==' ')).strip()
E=lambda x:max(0,min(1,x))
# ojos de los animales: lugar en su dibujo. Un ojo si está de perfil, dos si está de frente
_a="hormiga:-83,-38,42 pollito:-62,-53,46 tejon:-66,22,28 oso:35,4,42,2 castor:-75,-80,30 escarabajo:22,-58,26,2 pajaro:-52,-62,44 bisonte:-92,-7,26 jabali:-27,-9,44 dromedario:-75,-76,28 gato:-84,-36,32 cara-de-gato:35,22,42,2 gallina:-22,4,46 ardilla:-82,-47,32 vaca:-75,-56,30 cocodrilo:5,83,24 ciervo:-93,-58,24 dodo:-55,-84,30 perro:-75,-44,32 cara-de-perro:26,-22,36,2 delfin:-29,-82,36 burro:-84,-23,24 paloma:-70,-44,36 dragon:-49,-66,28 pato:-49,-84,36 aguila:-93,-22,26 elefante:-93,-22,32 oveja:-84,-65,28 pez:-66,13,44 flamenco:-40,-110,20 mosca:26,-108,28,2 zorro:31,22,38,2 rana:57,-66,62,2 jirafa:-84,-86,20 cabra:-84,-48,26 gorila:-90,-86,26 hamster:35,31,40,2 erizo:-73,59,28 abeja:-93,8,36 caballo:-93,-86,26 medusa:32,-22,40,2 canguro:-84,-75,24 koala:53,13,40,2 mariquita:22,-80,28,2 leopardo:-92,-16,26 leon:35,-13,40,2 llama:-84,-75,20 mamut:-67,-22,34 microbio:-50,-55,44 mosquito:-75,30,20 raton:-81,-37,34 pulpo:38,-25,58,2 orangutan:13,-64,24,2 buho:48,-57,60,2 buey:-75,-60,28 panda:35,4,42,2 loro:-41,-85,38 pavo-real:-13,-40,16 pinguino:14,-72,28,2 cerdo:-75,9,34 oso-polar:35,4,42,2 conejo:-81,-19,38 mapache:35,30,38,2 rata:-81,-37,34 rinoceronte:-83,13,26 gallo:-82,-73,26 sauropodo:-84,-110,20 escorpion:22,38,28,2 tiburon:-48,-44,40 serpiente:66,-97,30 arana:17,-62,32,2 ballena-soltando-un-chorro:-4,-18,38 cisne:-111,-66,22 t-rex:-62,-88,34 tigre:-92,-24,26 pez-tropical:-74,4,36 tortuga:-101,57,26 camello:-75,-80,26 ballena:-4,-18,38 lobo:35,-5,40,2 gusano:-52,-106,22 cebra:-93,-86,24 cangrejo:32,10,42,2 calamar:24,56,30,2 gamba:-68,-43,34"
OJOS={}
for q in _a.split():
    n,v=q.split(':');v=v.split(',');OJOS[n]=(float(v[0])/.44,float(v[1])/.44,float(v[2]),len(v)>3)
SINCARA=set("cara-de-cerdo cara-de-vaca cara-de-mono cara-de-raton cara-de-conejo cara-de-caballo cara-de-tigre cara-de-dragon panda nutria mono foca perezoso caracol lagarto murcielago hipopotamo pez-globo mariposa cucaracha dromedario bogavante grillo sol-con-cara luna-llena-con-cara luna-nueva-con-cara luna-de-cuarto-creciente-con-cara luna-de-cuarto-menguante-con-cara ojo ojos oreja nariz boca".split())|{n for n in piel.PZ if n.startswith('cara-')}
def ojo1(c,x,y,r,lx,ly,mood,t,sd=0):
    c.save();c.translate(x,y);c.set_line_cap(C.LINE_CAP_ROUND)
    if mood=='ouch':c.set_source_rgb(1,1,1);ell(c,0,0,r,r);c.fill();c.set_source_rgb(*INK);c.set_line_width(r*.3);c.move_to(-r*.6,-r*.6);c.line_to(r*.5,0);c.line_to(-r*.6,r*.6);c.stroke()
    elif mood=='feliz' or ((t+sd*1.7)%3.1)<.11:c.set_source_rgb(1,1,1);ell(c,0,0,r,r);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(r*.14);c.stroke();c.set_line_width(r*.28);c.arc(0,r*.35,r*.6,pi*1.1,pi*1.9);c.stroke()
    else:
        c.set_source_rgb(1,1,1);ell(c,0,0,r,r*1.1);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(r*.14);c.stroke();pr=r*(.36 if mood=='susto' else .56);px,py=lx*r*.4,ly*r*.4;ell(c,px,py,pr,pr);c.fill();c.set_source_rgb(1,1,1);ell(c,px-pr*.35,py-pr*.4,pr*.32,pr*.32);c.fill()
        if mood=='enojo':c.set_source_rgb(*INK);c.set_line_width(r*.34);c.move_to(-r*1.0,-r*.62);c.line_to(r*1.0,-r*1.3);c.stroke()
    c.restore()
def objeto(c,n,x,y,s,T,mood='ok',m='son',o=0,look=(0,0),flip=False,rot=0,cara=None,sx=1,sy=1,sem=0,a=1):
    """una pieza de la Fábrica; s=1 mide unos 640 de alto"""
    if s<.01:return
    im,caja,(fx,fy,fr)=piel.pieza(n);an=n in OJOS;cara=(n not in SINCARA and not an and fr>70) if cara is None else (cara and n not in SINCARA and not an and fr>48)
    c.save();c.translate(x,y);c.rotate(rot);f=-1 if flip else 1;c.scale(s*sx*f,s*sy);c.set_source_surface(im,-piel.L/2,-piel.L/2);c.get_source().set_filter(C.FILTER_GOOD);c.paint_with_alpha(a) if a<1 else c.paint()
    lx=look[0]*f
    if an:
        X,Y,r,dos=OJOS[n]
        for q in((-1,1) if dos else (0,)):ojo1(c,(X*q if dos else X),Y,r,lx if dos else (lx if abs(lx)>.05 else -.3),look[1],mood,T,sem)
    elif cara:
        q=min(fr,210)/128;c.translate(fx,fy);c.scale(q*f,q);eyes(c,0,-14,54,39,*look,mood,T,sem);mouth(c,0,64,50,m,o)
    c.restore()
PIEL=[(.96,.78,.66),(.90,.66,.48),(.78,.55,.38),(.62,.42,.28),(.42,.25,.17)]
GENTE=dict(hombre=dict(pelo='corto',colp=(.13,.09,.11),ropa=(.18,.52,.92),tipo='camisa'),mujer=dict(pelo='largo',colp=(.30,.13,.10),ropa=(.92,.30,.44),tipo='camisa'),ninio=dict(),nina=dict(pelo='trenzas',colp=(.16,.09,.10),ropa=(.98,.74,.16),tipo='camisa'),cientifico=dict(pelo='lado',colp=(.42,.26,.15),ropa=(.93,.95,1),tipo='bata',lentes=True),cientifica=dict(pelo='chongo',colp=(.17,.12,.13),ropa=(.93,.95,1),tipo='bata',lentes=True),abuelo=dict(pelo='calvo',colp=(.80,.80,.84),ropa=(.35,.50,.38),tipo='traje',lentes=True,bigote=True),abuela=dict(pelo='chongo',colp=(.62,.60,.64),ropa=(.45,.22,.60),tipo='camisa',lentes=True),antiguo=dict(pelo='rizos',colp=(.45,.30,.18),ropa=(.42,.20,.30),tipo='traje'),obrero=dict(pelo='corto',colp=(.12,.08,.10),ropa=(.98,.52,.12),tipo='camisa',bigote=True))
SEM=sum(map(ord,P.get('titulo','x')))
from epoca import EPOCA,cuerpo
VARIAS={'hombre':[None,(.86,.30,.24),(.20,.62,.42),(.56,.32,.76),(.96,.62,.16)],'mujer':[None,(.18,.60,.62),(.98,.70,.20),(.52,.34,.78),(.30,.52,.90)]}
def es_p(a):return a in GENTE or a in EPOCA
def persona(c,a,x,y,s,T,mood='ok',m='son',o=0,look=(0,0),manos=(),rot=0,sem=0):
    if a in EPOCA:
        for h in manos:
            if h:c.set_line_cap(C.LINE_CAP_ROUND);[(c.set_source_rgb(*k),c.set_line_width(w*s),c.move_to(x+(120 if h[0]>x else -120)*s,y+225*s),c.line_to(*h),c.stroke()) for w,k in((74,INK),(54,EPOCA[a]['piel']))]
        c.save();c.translate(x,y+264*s);c.scale(1.6*s,1.6*s);cuerpo(c,a,T+sem,mood,m,o,look);c.restore();return
    if a=='ninio':
        for i,h in enumerate(manos):
            if h:
                sd=1 if i==0 else -1
                for w,k in((74,INK),(54,(1,.78,.12))):c.set_source_rgb(*k);c.set_line_width(w*s);c.set_line_cap(C.LINE_CAP_ROUND);c.move_to(x+sd*128*s,y+225*s);c.line_to(*h);c.stroke()
                shade(c,lambda c:ell(c,h[0],h[1],36*s,36*s),h[0],h[1],36*s,36*s,SK2,lw=0,gloss=False,p=9)
        c.save();c.translate(x,y);c.scale(s,s);p=lambda c:rr(c,-165,-120+262,330,1500,90);shade(c,p,0,900,170,900,(1,.78,.12),lw=10,p=14,dark=.45,gloss=False);c.restore();return kid(c,x,y,s,T,look,m,o,mood,rot)
    g=dict(GENTE[a]);vr=VARIAS.get(a);g['ropa']=(vr[sem%5] if vr else None) or g['ropa'];ps=PIEL[(SEM+sem*2+len(a))%5]
    if a=='antiguo':ps=PIEL[0]
    gente(c,x,y,s,T,ps,g.pop('pelo'),g.pop('colp'),g.pop('ropa'),g.pop('tipo'),look=look,m=m,o=o,mood=mood,manos=manos,rot=rot,sem=sem,**g)
def alto(a):return {'topo':430,'tierra':600,'gota-caliente':520,'gota-fria':520}.get(a,600)
def actor(c,a,x,y,s,T,mood='ok',m='son',o=0,look=(0,0),flip=False,rot=0,sem=0,sx=1,sy=1,cara=None,al=1,anda=False,ataca=False,abre=None):
    """(x,y) es el centro; s=1 mide unos 600 de alto"""
    if not a or s<.01:return
    if a in VIVOS: # personaje armado: patas, cola, aletas y antenas se mueven solas
        md='ok' if mood=='camina' else mood;c.save();c.translate(x,y);c.rotate(rot);f=-1 if flip else 1;c.scale(s*sx*f,s*sy);vivo(c,a,Q_(T+sem*.37,md,'camina' if (anda or mood=='camina') else ('ataca' if ataca or mood=='enojo' else '')),(look[0]*f,look[1]),m,o,abre);c.restore();return
    if a in EPOCA:c.save();c.translate(x,y);c.rotate(rot);c.scale(s*sx,s*sy);cuerpo(c,a,T+sem*.7,'ok' if mood=='camina' else mood,m,o,look,anda or mood=='camina');c.restore();return
    if es_p(a):
        c.save();c.translate(x,y);c.rotate(rot);c.scale(s*.62*sx,s*.62*sy)
        if a=='ninio':kidfull(c,0,-300,.86,T,1 if mood=='camina' else .15,look,'ok' if mood=='camina' else mood,m,torch=False)
        else:
            for sd in(-1,1):
                q=sin(T*7)*sd*40 if mood=='camina' else 0
                for w,k in((86,INK),(66,(.16,.20,.42))):c.set_source_rgb(*k);c.set_line_width(w);c.set_line_cap(C.LINE_CAP_ROUND);c.move_to(sd*66,150);c.line_to(sd*66+q,420);c.stroke()
                shade(c,lambda c:ell(c,sd*70+q+12,455,66,34),sd*70+q,455,66,34,(.25,.14,.12),lw=10,p=9,gloss=False)
            c.save();c.rectangle(-900,-900,1800,1130);c.clip();persona(c,a,0,-300,1.0,T,'ok' if mood=='camina' else mood,m,o,look,sem=sem);c.restore();c.set_source_rgb(*INK);c.set_line_width(13);c.set_line_cap(C.LINE_CAP_BUTT);c.move_to(-150,228);c.line_to(150,228);c.stroke()
        c.restore();return
    mo='ok' if mood=='camina' else mood;bob=6*sin(T*4+sem*2);r=rot+(.05*sin(T*9) if mood=='camina' else .018*sin(T*2.6+sem))
    if a=='topo':topo(c,x,y+bob,s*1.35,T,mo,m,o,look)
    elif a=='tierra':tierra(c,x,y+bob,s,T,mo,m,o,look,rot=r)
    elif a in('gota-caliente','gota-fria'):gota(c,x,y+bob,s*1.2,T,a=='gota-caliente',mo,m,o,look,guantes=s>.5,rot=r,sem=sem,sx=sx,sy=sy)
    elif a in piel.PZ:
        _,caja,(fx,fy,fr)=piel.pieza(a);conv=s>.5 and al==1 and a not in SINCARA and a not in OJOS and fr>70 and cara is not False # las cosas con cara llevan brazos y piernas
        if not conv:objeto(c,a,x,y+bob,s*.94,T,mo,m,o,look,flip,r,cara,sx,sy,sem,al);return
        z=s*.80;q=Q_(T+sem*.4,mo,'camina' if (anda or mood=='camina') else ('ataca' if ataca else ''));cx,cy,rx,ry=caja;c.save();c.translate(x,y-62*s+bob);c.rotate(r);c.scale(z*sx,z*sy);patitas(c,rx,cy+ry-6,q.T,q);c.restore()
        c.save();c.translate(x,y-62*s+bob);c.rotate(r);objeto(c,a,0,0,z,T,mo,m,o,look,flip,0,cara,sx,sy,sem,al);c.scale(z*sx,z*sy);bracitos(c,min(rx,fr*1.25+20),max(fy+40,cy),q.T,q);c.restore()
LARGO={'gamba':790,'camaron':790,'bogavante':790,'cocodrilo':860,'lagarto':760,'elefante':640,'mamut':680,'serpiente':600,'caballo':640,'burro':600,'tiburon':620,'ballena':640,'delfin':600,'foca':600,'cangrejo':700,'arana':760}
def cab(a,z,mx):
    """baja la escala de los largos para que quepan en mx pixeles de ancho"""
    return min(z,mx/LARGO.get(a,560)) if a in VIVOS else z
def sombra(c,x,y,w):c.set_source_rgba(.02,.02,.12,.30);ell(c,x,y,w,w*.14);c.fill()
def cabe(s,sz,mx):
    V._m.select_font_face(FONT);V._m.set_font_size(sz);w=V._m.text_extents(s)[4];return sz if w<=mx else sz*mx/w
def letrero(c,s,y,k,col=LIME,x=540):
    if s and k>0:s=s.upper();tag(c,s,x,y,cabe(s,62,760 if x==540 else 420),pop(k),fg=col,ed=col)
def grito(c,s,x,y,k,rot=-.1,z=1.05):
    if not s or k<=0:return
    s=s.upper();q=cabe(s,88,330);burst0(c,x,y,s,q,pop(k)*z,rot)
def burst0(c,x,y,s,sz,k,rot):
    c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);c.new_path()
    for i in range(24):r=(235 if i%2==0 else 165);c.line_to(cos(i*pi/12)*r*1.15,sin(i*pi/12)*r*.68)
    c.close_path();c.set_source_rgb(*GOLD);c.set_line_join(C.LINE_JOIN_ROUND);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(13);c.stroke();text(c,s,0,0,sz,(1,1,1),INK,sz*.2);c.restore()
def cartelon(c,s,y,k,rot=-.03):
    if not s or k<=0:return
    s=s.upper();e=pop(k);c.save();c.translate(540,y);c.rotate(rot);c.scale(e,e);c.set_source_rgba(0,0,0,.35);rr(c,-458,-98,940,220,34);c.fill();rr(c,-470,-112,940,220,34);c.set_source_rgb(*LIME);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(14);c.stroke();text(c,s,0,2,cabe(s,96,830),INK);c.restore()
def num(v,dec=0):
    s=f"{abs(v):,.{dec}f}";return ('−' if v<0 and float(s.replace(',',''))!=0 else '')+s
# ---------- fondos ----------
def _mar2():
    s=rays(hx('04203f'),hx('1b8fc4'));c=C.Context(s);R=random.Random(5)
    for i in range(6):
        x=R.uniform(-100,BW);c.set_source_rgba(1,1,1,.06);c.move_to(x,0);c.line_to(x+130,0);c.line_to(x+420,BH);c.line_to(x+120,BH);c.close_path();c.fill()
    for i in range(40):r=R.uniform(6,26);x,y=R.uniform(0,BW),R.uniform(400,1600);c.set_source_rgba(1,1,1,.35);c.set_line_width(4);ell(c,x,y,r,r);c.stroke();c.set_source_rgba(1,1,1,.5);ell(c,x-r*.3,y-r*.3,r*.2,r*.2);c.fill()
    p=lambda c:(c.new_path(),c.move_to(-10,1660),[c.line_to(x,1660+26*sin(x*.008+1)) for x in range(0,BW+30,30)],c.line_to(BW+10,BH+10),c.line_to(-10,BH+10),c.close_path());shade(c,p,BW/2,1900,800,330,(.93,.76,.42),lw=9,p=17,gloss=False)
    for x,h in((90,300),(190,210),(1120,330),(1030,230)):
        for w,k in((44,INK),(28,(.10,.62,.42))):c.set_source_rgb(*k);c.set_line_width(w);c.set_line_cap(C.LINE_CAP_ROUND);c.move_to(x,1700);c.curve_to(x-60,1700-h*.4,x+60,1700-h*.7,x-10,1700-h);c.stroke()
    return s
def _cielo():
    s=rays(hx('1a5fc8'),hx('6fc4f6'));c=C.Context(s)
    for x,y,k in((230,760,1.5),(980,620,1.2),(1050,1420,1.7),(160,1500,1.3)):
        for sh in(1,0):
            c.set_source_rgb(*(INK if sh else (1,1,1)))
            for a,b,r in((-80,14,52),(-10,-18,74),(80,12,56),(0,24,60)):ell(c,x+a*k,y+b*k,(r+(7 if sh else 0))*k,(r*.8+(7 if sh else 0))*k);c.fill()
    return s
def _desierto():
    s=suelo('x',1500,(.93,.68,.34),('b8401c','ffc35a'));c=C.Context(s);shade(c,lambda c:ell(c,980,720,120,120),980,720,120,120,(1,.90,.40),lw=11,p=12);p=lambda c:(c.new_path(),c.move_to(-10,1500),c.curve_to(260,1330,470,1420,700,1500),c.close_path());shade(c,p,330,1450,330,90,(.88,.58,.26),lw=9,p=14,gloss=False);return s
def _pasto():
    s=suelo('x',1520,(.24,.62,.26),('1470b8','8fd8f5'));c=C.Context(s)
    for x,h in((160,260),(640,340),(1120,280)):p=lambda c:(c.new_path(),c.move_to(x-420,1520),c.curve_to(x-200,1520-h,x+200,1520-h,x+420,1520),c.close_path());shade(c,p,x,1520-h*.4,400,h*.6,(.30,.70,.36),lw=9,p=15,gloss=False)
    c.set_source_rgb(.24,.62,.26);c.rectangle(0,1524,BW,40);c.fill();return s
def _ciudad():
    s=suelo('x',1540,(.30,.30,.40),('2a2f8a','ff9a5a'));c=C.Context(s);R=random.Random(4);x=-30
    while x<BW:
        w=R.uniform(150,230);h=R.uniform(380,800);k=R.choice([(.45,.30,.65),(.25,.45,.75),(.80,.42,.35),(.30,.60,.62)]);shade(c,lambda c:c.rectangle(x,1540-h,w,h),x+w/2,1540-h/2,w/2,h/2,k,lw=9,p=13,gloss=False,dark=.4)
        for a in range(3):
            for b in range(int(h//110)):c.set_source_rgb(*((1,.90,.45) if R.random()<.6 else mix(k,INK,.5)));c.rectangle(x+w*(.14+a*.29),1540-h+36+b*110,w*.18,52);c.fill()
        x+=w+R.uniform(-4,16)
    return s
R_=lambda a,b:(lambda:rays(hx(a),hx(b)))
LUG={'espacio':(_esp,0),'mar':(_mar2,0),'cielo':(_cielo,0),'hielo':(congelador,1590),'laboratorio':(lambda:_lab(),1510),'escuela':(lambda:_escuela(),1600),'cocina':(lambda:suelo('x',1610,(.45,.22,.14),('3a1040','d8583a')),1640),'campo':(_pasto,1590),'desierto':(_desierto,1570),'ciudad':(_ciudad,1600),'pueblo':(lambda:_suelo(True),1430),'subsuelo':(lambda:_suelo(False),0),'bosque':(lambda:forest('verde',7,None),1690),'noche':(lambda:forest('noche',4),1690),'rojo':(R_('7a0f1c','ff7a24'),0),'verde':(R_('06463c','2cc08a'),0),'morado':(R_('2a1160','8f3ad8'),0),'azul':(R_('0b2a7a','2f9be8'),0),'naranja':(R_('7a3408','f0a024'),0),'rosa':(R_('4a1030','e04a7a'),0)}
# ---------- escenas: s=datos de la toma, k=segundos desde que empieza, d=duración, h=segundo en que se oye la palabra clave ----------
from lugares import LUG2,apoyo
LUG.update(LUG2)
def piso(s):return LUG[s['lugar']][1]
def pone(s,al=600,z=1.0):  # altura del centro para que un actor quede sobre el piso, o flotando en medio
    y=piso(s);return (y-al*z/2+8) if y else 1190
def aparece(c,s,k,d,T,h):
    a=s['a'];z=cab(a,1.12,900) if not es_p(a) else 1.2;y=pone(s,600,z);e=pop(k/.28);con=[x for x in s.get('con',[]) if x][:3]
    for i,b in enumerate(con):q=pop((k-.35-i*.18)/.25);actor(c,b,(190,890,540)[i],(860,860,700)[i]+14*sin(T*3+i),.40*q,T,sem=i+1,cara=False)
    if piso(s):sombra(c,540,piso(s)+4,250*e)
    actor(c,a,540,y+(1-E(k/.28))*-300,z,T,s['mood'],s['boca'],talk(T),(.6*sin(T*1.7),-.3),sx=1+.12*sin(k*18)*math.exp(-k*6),sy=1-.12*sin(k*18)*math.exp(-k*6))
    grito(c,s.get('grito'),800 if not con else 540,690,(k-h)/.18);letrero(c,s.get('letrero'),1750,(k-h-.1)/.2)
def golpe(c,s,k,d,T,h):
    hit=.42;q=E(k/hit);g=k>hit;b=s.get('b') or s['a'];z=.92;y=pone(s,600,z);u=k-hit;r=math.exp(-u*4)*26*sin(u*40) if g else 0;X=250+20*q if g else -120+370*q*q
    for a,x,f,i in((s['a'],X-abs(r)*.6,True,0),(b,1080-X+abs(r)*.6,False,1)):
        if piso(s):sombra(c,x,piso(s)+4,190)
        actor(c,a,x,y,cab(a,z,500),T,'ouch' if g and (u<.9 or i==1) else ('enojo' if u<1.6 or not g else s['mood']),'mal',look=(.9 if i==0 else -.9,0),flip=f,rot=(.20 if i==0 else -.20)*(1-q if not g else -.5*math.exp(-u*3)),sem=i,anda=not g,ataca=g and i==0)
    if u>.9:estrellitas(c,1080-X,y-230,T,.9)
    if g:hielitos(c,540,980,u) if u<1.2 and s['lugar']=='hielo' else None;grito(c,s.get('grito') or '¡PUM!',540,800,u/.14*(1 if u<1.7 else 0),z=1.15);flash(c,u,.8)
    letrero(c,s.get('letrero'),1750,(k-max(h,1))/.2)
def estrellitas(c,x,y,T,z=1):
    for i in range(4):
        a=T*3.2+i*pi/2;X,Y=x+cos(a)*190*z,y+sin(a)*56*z;c.new_path();[c.line_to(X+cos(-pi/2+j*pi/5)*(30 if j%2==0 else 13),Y+sin(-pi/2+j*pi/5)*(30 if j%2==0 else 13)) for j in range(10)];c.close_path();c.set_line_join(C.LINE_JOIN_ROUND);c.set_source_rgb(*GOLD);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(7);c.stroke()
def boom(c,x,y,u,z=1):
    for i in range(3):
        k=u*2.1-i*.22
        if 0<k<1:c.set_source_rgba(1,1,1,.8*(1-k));c.set_line_width(20*(1-k)+3);ell(c,x,y,(60+430*k)*z,(50+360*k)*z);c.stroke()
    if 0<u<.34:
        r=170*z*pop(u/.12)*(1-ease((u-.18)/.16))
        if r>4:shade(c,lambda c:(c.new_path(),[c.line_to(x+cos(i*pi/10)*r*(1.25 if i%2 else .7),y+sin(i*pi/10)*r*(1.25 if i%2 else .7)) for i in range(20)],c.close_path()),x,y,r+1,r+1,(1,.93,.45),lw=10,p=10,gloss=False)
def ataque(c,s,k,d,T,h):
    """a entra caminando, se planta, suelta el golpe y b queda mareado"""
    a=s['a'];b=s.get('b') or 'pez';he=max(.9,min(h if h>.6 else d*.45,d-.7));u=k-he;q=ease(k/max(.5,he*.6));an=q<1;ya=pone(s,600,.84);agua=s['lugar'] in('mar','espacio','cielo');yb=ya-150 if agua else pone(s,600,.56);X=1320-590*q+(26*math.exp(-u*5) if u>0 else 0);c.save()
    if u>0:c.translate(18*math.exp(-u*6)*sin(u*70),0)
    if piso(s):sombra(c,X,piso(s)+4,230)
    bx=205-(40*ease(u/.3) if u>0 else 0);by=yb-(150*ease((u-.1)/2.4) if u>0 and agua else 0);rb=(-2.6*ease((u-.1)/.5) if agua else -1.45*ease((u-.08)/.3)) if u>.08 else 0
    if not agua and u>.08:by+=70*ease((u-.08)/.3)
    actor(c,b,bx,by,.56,T,'ouch' if u>.05 else ('susto' if q>=1 else 'ok'),'o' if q>=1 else 'son',look=(.8,0),flip=True,rot=rb,sem=2)
    if u>.4:estrellitas(c,bx,by-(20 if agua else 150),T,.8)
    actor(c,a,X,ya,cab(a,.84,640),T,'ok' if an else('enojo' if u<.6 else 'feliz'),'son' if an else ('mal' if u<.6 else 'abre'),.7,(-.8,-.2),sem=0,anda=an,ataca=0<u<.6);boom(c,X-330,ya-70,u);c.restore()
    if 0<u<1.6:grito(c,s.get('grito') or '¡PUM!',640,760,u/.14,z=1.2)
    flash(c,u,.8);letrero(c,s.get('letrero'),1765,(k-max(h,.6)-.1)/.2)
def habla(c,s,k,d,T,h):
    a=s['a'];b=s.get('b');q=pop((k-min(h,.5))/.25) if b else 0
    if es_p(a):
        X=360 if b else 540;persona(c,a,X,1180 if b else 1150,1.28,T,s['mood'],s['boca'],talk(T),(.8 if b else .3*sin(T),-.5 if b else 0),manos=((800,1090+14*sin(T*4)),None) if b else ((X+330,1240+40*sin(T*5)),None),sem=1)
        if b:actor(c,b,810,860+12*sin(T*3),.72*q,T,'ok','son',cara=s.get('cara'),sem=2)
    else:
        y=pone(s,600,1.05);X=370 if b else 540
        if piso(s):sombra(c,X,piso(s)+4,230)
        actor(c,a,X,y,1.05,T,s['mood'],s['boca'],talk(T),(.8 if b else .4*sin(T*1.3),-.3),flip=bool(b))
        if b:actor(c,b,820,y-250+12*sin(T*3),.62*q,T,sem=2,look=(-.8,.4),cara=s.get('cara'))
    grito(c,s.get('grito'),800,640,(k-h)/.18,.08);letrero(c,s.get('letrero'),1750,(k-h-.1)/.2)
def compara(c,s,k,d,T,h):
    b=s.get('b') or s['a'];z=.78;y=pone(s,600,z)-(40 if piso(s) else 60);g=s.get('gana')
    for a,x,i in((s['a'],285,0),(b,795,1)):
        e=pop((k-i*.22)/.25);w=g==i and k>h
        if piso(s):sombra(c,x,y+z*300,180*e)
        actor(c,a,x,y-(abs(sin(T*6))*30 if w else 0),cab(a,z,470)*e*(1.10 if w else 1),T,'feliz' if w else ('susto' if g is not None and k>h else 'ok'),'abre' if w else 'son',.6,(.8 if i==0 else -.8,0),flip=i==0,sem=i)
        letrero(c,s.get('ta' if i==0 else 'tb'),1720 if y<1500 else 1790,(k-.35-i*.22)/.2,(LIME if g is None or g==i else GOLD),x)
        if w:corona(c,x,y-z*330-60-300*(1-ease((k-h)/.2)),.62,.05*sin(T*4))
    if g is None:vs(c,pop((k-.4)/.25)*.8,T)
def carrera(c,s,k,d,T,h):
    va,vb=float(s.get('va') or 1),float(s.get('vb') or 2);mx=max(abs(va),abs(vb),1e-9);u=s.get('unidad','');q=ease((k-.35)/max(.8,min(1.8,d*.45)))
    for i,(a,v,t_,y) in enumerate(((s['a'],va,s.get('ta'),900),(s.get('b') or s['a'],vb,s.get('tb'),1400))):
        L=130+600*(abs(v)/mx)*q;col=(LIME,GOLD)[i]
        c.set_source_rgba(0,0,0,.35);rr(c,70,y-52,950,120,60);c.fill();shade(c,lambda c:rr(c,64,y-62,max(120,L),120,60),64+L/2,y,L/2,60,col,lw=12,p=12,gloss=False);actor(c,a,64+L+30,y-26,.46,T,'feliz' if abs(v)==mx and q>=1 else 'ok','abre',.5,(.8,0),flip=True,sem=i)
        dec=0 if float(v)==int(v) else 1;sx=f"{num(v*q,dec)} {u}".strip();text(c,sx,84,y-120,cabe(sx,84,560),(1,1,1),INK,16,anchor=0)
        if t_:t2=t_.upper();text(c,t2,84,y+112,cabe(t2,50,560),col,INK,10,anchor=0)
    letrero(c,s.get('letrero'),1740,(k-max(h,1.2))/.2)
def medidor(c,s,k,d,T,h):
    va,vb=float(s.get('va') or 0),float(s.get('vb') if s.get('vb') is not None else 100);q=ease((k-.3)/max(.9,min(2.0,d*.5)));v=va+(vb-va)*q;f=.10+.80*((v-min(va,vb,0))/max(1e-9,max(va,vb)-min(va,vb,0)));V_T[0]=T
    fr=vb<va;sh=5*sin(T*50)*(q>=1)*(k<h+1.2);termo(c,320+sh,1230,1.35,f,'');dec=0 if vb==int(vb) and abs(vb-va)>12 else (0 if vb==int(vb) else 1);sx=f"{num(v,dec)} {s.get('unidad','')}".strip();text(c,sx,740,860,cabe(sx,150,560),(.62,.93,1) if fr else GOLD,INK,26)
    actor(c,s['a'],750,1300,.84,T,('susto' if q>=1 else 'ok') if s['mood']=='ok' else s['mood'],'o' if q>=1 else 'son',look=(-.8,-.5),sem=1)
    letrero(c,s.get('letrero'),1750,(k-h-.1)/.2)
def cuenta(c,s,k,d,T,h):
    n=float(s.get('numero') or s.get('vb') or 1);q=1-(1-E((k-.15)/max(.7,min(1.7,d*.45))))**3;dec=0 if n==int(n) else (1 if round(n*10)==n*10 else 2);sx=num(n*q,dec);z=1+(.10*math.exp(-(k-1.2)*6) if k>1.2 else 0)
    text(c,sx,540,760,cabe(num(n,dec),250,900),LIME,INK,34,scale=z)
    if s.get('unidad'):u=s['unidad'].upper();text(c,u,540,930,cabe(u,92,860),(1,1,1),INK,18)
    y=pone(s,600,.92) if piso(s) else 1360
    if piso(s):sombra(c,540,piso(s)+4,220)
    actor(c,s['a'],540,y,.92,T,s['mood'],s['boca'],.6,(0,-.9));letrero(c,s.get('letrero'),1770,(k-max(h,1))/.2)
def escala(c,s,k,d,T,h):
    b=s.get('b') or 'ninio';e=ease(k/.6);y=piso(s) or 1650;Z=1.95
    actor(c,s['a'],650,y-Z*270+(1-e)*500,Z,T,s['mood'],s['boca'],.6,(-.7,.8));zb=.42 if not es_p(b) else .5
    if piso(s):sombra(c,185,y+4,90)
    actor(c,b,185,y-zb*290,zb*pop((k-.45)/.25),T,'susto','o',look=(.8,-.9),flip=True,sem=2,cara=True);grito(c,s.get('grito'),260,760,(k-h)/.18,-.1,.95);letrero(c,s.get('letrero'),1765,(k-h-.1)/.2)
def viaja(c,s,k,d,T,h):
    dr=s.get('dir','derecha');q=ease(k/max(1,d-.25));w=1000;b=s.get('b')
    if dr in('abajo','arriba'):
        y=(760+720*q) if dr=='abajo' else (1500-720*q);X=400
        c.set_source_rgb(*LIME);c.set_line_width(14);c.set_line_cap(C.LINE_CAP_ROUND);a0=740 if dr=='abajo' else 1520;c.move_to(790,a0);c.line_to(790,y);c.stroke()
        for yy in(a0,y):c.move_to(750,yy);c.line_to(830,yy);c.stroke()
        actor(c,s['a'],X,y,.74,T,s['mood'],s['boca'],.6,(0,.9 if dr=='abajo' else -.9),rot=.06*sin(T*8))
        if s.get('numero') is not None:n=float(s['numero']);sx=f"{num(n*q)} {s.get('unidad','')}".strip();letrero(c,sx,(a0+y)/2,1,LIME,810)
        if b:actor(c,b,400,1640 if dr=='abajo' else 640,.42,T,sem=3)
    else:
        L=dr=='izquierda';X=(-60+780*q) if not L else (1140-780*q);y=pone(s,600,.86)
        for i in range(5):
            u=(T*1.6+i*.23)%1;c.set_source_rgba(1,1,1,.55*(1-u));c.set_line_width(9);c.set_line_cap(C.LINE_CAP_ROUND);x0=X+(1 if L else -1)*(230+u*260);yy=y-160+i*85;c.move_to(x0,yy);c.line_to(x0+(1 if L else -1)*120,yy);c.stroke()
        if piso(s):sombra(c,X,piso(s)+4,200)
        if b:actor(c,b,900 if not L else 180,y-20,.62,T,'ok','son',look=(-.8 if not L else .8,0),sem=3)
        actor(c,s['a'],X,y-abs(sin(T*9))*22,.86,T,'camina' if s['mood']=='ok' else s['mood'],s['boca'],.5,(.9 if not L else -.9,0),flip=not L,rot=.05 if not L else -.05,anda=True)
        if s.get('numero') is not None:n=float(s['numero']);sx=f"{num(n*q)} {s.get('unidad','')}".strip();text(c,sx,540,740,cabe(sx,150,880),LIME,INK,26)
    letrero(c,s.get('letrero'),1765,(k-h-.1)/.2);grito(c,s.get('grito'),540,700,(k-h)/.18)
def persigue(c,s,k,d,T,h):
    q=k/max(1.5,d);y=pone(s,600,.7);X=420-120*q+60*sin(T*2);b=s.get('b') or 'ninio'
    for i in range(6):
        u=(T*2.2+i*.17)%1;c.set_source_rgba(1,1,1,.4*(1-u));c.set_line_width(8);yy=y-220+i*90;c.move_to(1080-u*1300,yy);c.line_to(1080-u*1300+170,yy);c.stroke()
    for a,x,i in((s['a'],790+30*sin(T*3)-60*q,0),(b,X-150,1)):
        if piso(s):sombra(c,x,piso(s)+4,150)
        actor(c,a,x,y-abs(sin(T*11+i))*34,cab(a,(.86,.62)[i],(560,400)[i]),T,('enojo','susto')[i],('mal','o')[i],anda=True,look=(-.9,0) if i==0 else (.9,-.2),rot=-.08,sem=i)
    grito(c,s.get('grito'),540,700,(k-h)/.18);letrero(c,s.get('letrero'),1765,(k-h-.1)/.2)
def lupa(c,s,k,d,T,h):
    y=pone(s,600,1.15);q=ease((k-.2)/.45);actor(c,s['a'],470,y,1.15,T,'susto' if k>h else s['mood'],'son',look=(.7,.2));X,Y=1300-600*q,1500-370*q;R=285
    for w,a in((80,INK),(52,(.62,.30,.14))):c.set_source_rgb(*a);c.set_line_width(w);c.set_line_cap(C.LINE_CAP_ROUND);c.move_to(X+R*.72,Y+R*.72);c.line_to(X+R*1.45,Y+R*1.5);c.stroke()
    c.save();ell(c,X,Y,R,R);c.clip();g=C.RadialGradient(X-60,Y-80,20,X,Y,R);g.add_color_stop_rgb(0,.93,1,1);g.add_color_stop_rgb(1,.35,.72,.95);c.set_source(g);c.paint();dots(c,X-R,Y-R,X+R,Y+R,lambda x,y:hypot(x-X,y-Y)/R-.3,(.05,.2,.5),.4,14)
    n=6 if s.get('muchos',True) else 1
    for i in range(n):a=i*2*pi/6+T*.4;r=165 if n>1 else 0;e=pop((k-.6-i*.08)/.25);actor(c,s.get('b') or 'adn',X+cos(a)*r,Y+sin(a)*r,(.27 if n>1 else .74)*e,T,'ok','son',rot=.2*sin(T*2+i),sem=i,cara=s.get('cara',True))
    c.restore();ell(c,X,Y,R,R);c.set_source_rgb(*INK);c.set_line_width(52);c.stroke_preserve();c.set_source_rgb(1,.76,.16);c.set_line_width(28);c.stroke();c.set_source_rgba(1,1,1,.75);c.set_line_width(16);c.arc(X,Y,R*.80,pi*1.08,pi*1.36);c.stroke();letrero(c,s.get('letrero'),1765,(k-h-.1)/.2)
def muchos(c,s,k,d,T,h):
    R=random.Random(SEM+3);b=s.get('b');N=14
    for i in range(N):
        x=130+(i%4)*270+R.uniform(-40,40)+(60 if (i//4)%2 else 0);y=720+(i//4)*265+R.uniform(-30,30)
        if b and hypot(x-540,y-1150)<330:continue
        e=pop((k-.05-i*.085)/.22);actor(c,s['a'],x,y-abs(sin(T*5+i))*20,.40*e,T,s['mood'],s['boca'],.6,(0,0),flip=R.random()<.5,sem=i)
    if b:actor(c,b,540,1150,.9*pop((k-.5)/.25),T,'susto','o',look=(sin(T*5),0),sem=20)
    letrero(c,s.get('letrero'),1765,(k-h-.1)/.2);grito(c,s.get('grito'),540,690,(k-h)/.18)
def nube_puf(c,x,y,q):
    if 0<q<1:
        for i in range(11):a=i*2*pi/11;r=90+300*ease(q);w=(105*(1-q)+14);shade(c,lambda c:ell(c,x+cos(a)*r,y+sin(a)*r*.8,w,w),x+cos(a)*r,y+sin(a)*r*.8,w,w,(1,1,1),lw=9*(1-q)+1,p=11,dark=.25,gloss=False)
def transforma(c,s,k,d,T,h):
    h=max(.7,min(h,d-.7));u=k-h;y=pone(s,600,1.1);sh=0 if u>0 else 16*sin(k*55)*E((k-h+.6)/.6)
    if piso(s):sombra(c,540,piso(s)+4,240)
    if u<.08:actor(c,s['a'],540+sh,y,1.1,T,'susto' if k>h-.6 else s['mood'],'o' if k>h-.6 else 'son')
    else:actor(c,s.get('b') or s['a'],540,y,1.1*pop((u-.06)/.25),T,s['mood'] if s['mood']!='ok' else 'feliz','abre',.6)
    nube_puf(c,540,y,u/.55);flash(c,u,.6);grito(c,s.get('grito'),810,680,(u-.1)/.18,.1);letrero(c,s.get('letrero'),1765,(u-.2)/.2)
def rompe(c,s,k,d,T,h):
    a=s['a'];b=s.get('b')
    if a in VIVOS and a!='burbuja' or es_p(a):return transforma(c,s,k,d,T,h) if b else golpe(c,s,k,d,T,h)
    h=max(.35,min(h,d-.8));u=k-h;y=pone(s,600,1.15);R=random.Random(4)
    if u<0:actor(c,a,540+12*sin(k*60)*E(k/h),y,1.15,T,'susto','mal',rot=.03*sin(k*47))
    else:
        if b:actor(c,b,540,y,.98*pop(u/.28),T,'feliz','abre',.7,(0,0),sem=2)
        im=piel.pieza(a)[0] if a in piel.PZ else None
        for i in range(12):
            an=i*2*pi/12+.2;v=R.uniform(620,1000);X=540+cos(an)*v*u;Yp=y+sin(an)*v*u*.8+900*u*u
            if u>1.3:break
            c.save();c.translate(X,Yp);c.rotate(u*R.uniform(-8,8));c.new_path();z=R.uniform(80,130);[c.line_to(cos(q*2*pi/5+i)*z*R.uniform(.7,1),sin(q*2*pi/5+i)*z*R.uniform(.7,1)) for q in range(5)];c.close_path()
            if im:c.save();c.clip_preserve();c.set_source_surface(im,-360-cos(an)*110,-360-sin(an)*110);c.paint();c.restore()
            else:c.set_source_rgb(*GOLD);c.fill_preserve()
            c.set_source_rgb(*INK);c.set_line_width(10);c.set_line_join(C.LINE_JOIN_ROUND);c.stroke();c.restore()
        flash(c,u,.8)
    grito(c,s.get('grito') or '¡CRAC!',540,690,u/.14*(1 if u<1.6 else 0),z=1.15);letrero(c,s.get('letrero'),1765,(u-.3)/.2)
def colapsa(c,s,k,d,T,h):
    """a crece, algo la aplasta y revienta en un punto de luz; b sale de ahí"""
    he=max(1.0,min(h if h>.7 else d*.5,d-.8));u=k-he;y=1180;b=s.get('b')
    if u<0:
        g=ease(k/(he*.62));ap=ease((k-he*.66)/(he*.34));z=(.30+.95*g)*(1-.86*ap)
        for i in range(8):an=i*pi/4+.2;R_=(700-90*sin(T*3+i)*.2)-(520*ap);arrow_(c,540+cos(an)*R_,y+sin(an)*R_,an,pop((k-he*.5)/.2)*.62)
        actor(c,s['a'],540+(10*sin(k*60) if ap>0 else 0),y,z,T,'susto' if ap>0 else 'ok','o' if ap>0 else 'son')
    else:
        boom(c,540,y,u,1.7)
        if b:actor(c,b,540,y,1.0*pop((u-.16)/.25),T,'feliz','abre',.7)
        grito(c,s.get('grito') or '¡CRAC!',760,690,u/.14,.08)
        flash(c,u,.9)
    letrero(c,s.get('letrero'),1765,(u-.2)/.2)
def arrow_(c,x,y,an,z):
    if z>0:c.save();c.translate(x,y);c.rotate(an);c.scale(z,z);c.new_path();[c.line_to(*p) for p in((-120,0),(-20,-95),(-20,-40),(110,-40),(110,40),(-20,40),(-20,95))];c.close_path();c.set_line_join(C.LINE_JOIN_ROUND);c.set_source_rgb(*LIME);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(15);c.stroke();c.restore()
def cientifico(c,s,k,d,T,h):
    a=s['a'] if es_p(s['a']) else 'cientifica';b=s.get('b');q=pop((k-.35)/.25);persona(c,a,430 if b else 540,1080,1.18,T,s['mood'],s['boca'],talk(T),(.8 if b else 0,-.3 if b else 0),manos=((800,1090+16*sin(T*4)),None) if b else ((830,960+30*sin(T*6)),None),sem=3)
    if b:actor(c,b,830,900+10*sin(T*3),.58*q,T,sem=4,cara=s.get('cara'))
    n=s.get('nombre')
    if n:carta(c,540,1650,pop((k-.25)/.22)*1.12,n.upper()[:26],(s.get('dato') or '')[:34])
    else:letrero(c,s.get('letrero'),1750,(k-h)/.2)
    grito(c,s.get('grito'),810,640,(k-h)/.18,.08)
def multitud(c,s,k,d,T,h):
    G=[g for g in('mujer','hombre','abuela','obrero','nina')];mo={'feliz':('feliz','abre'),'susto':('susto','o'),'enojo':('enojo','mal')}.get(s['mood'],('ok','abre'));b=s.get('b')
    for i,(x,y,z) in enumerate(((160,1000,.82),(540,960,.82),(920,1000,.82),(330,1290,.98),(760,1290,.98))):
        e=pop((k-i*.09)/.25)
        if e>0:persona(c,G[i],x,y+12*abs(sin(T*7+i))+(1-min(1,e))*500,z,T,mo[0],mo[1],talk(T+i),(0,-.7 if b else 0),sem=i)
    if b:actor(c,b,540,690,.46*pop((k-.5)/.25),T,cara=s.get('cara'))
    grito(c,s.get('grito'),540,640,(k-h)/.18);letrero(c,s.get('letrero'),1765,(k-h-.1)/.2)
def flujo(c,s,k,d,T,h):
    y=pone(s,600,.72);b=s.get('b') or s['a'];p=s.get('con',[None])
    p=p[0] if p else None
    actor(c,s['a'],220,y,cab(s['a'],.72,400),T,'ok','son',look=(.9,0),flip=True);actor(c,b,860,y,cab(b,.72,400),T,'susto' if k>h else 'ok','o' if k>h else 'son',look=(-.9,0),sem=1)
    for i in range(6):
        u=(T*.55+i/6)%1;x=330+420*u;yy=y-60-190*sin(pi*u)
        if p:actor(c,p,x,yy,.17,T,cara=False)
        else:arrow(c,x,yy,.30*sin(pi*u)+.05,-1)
    letrero(c,s.get('letrero'),1765,(k-h-.1)/.2);grito(c,s.get('grito'),540,690,(k-h)/.18)
def gira(c,s,k,d,T,h):
    a=T*1.5;b=s.get('b') or 'luna-llena';X,Y=540,1170;bx,by=X+cos(a)*400,Y+sin(a)*165
    c.set_source_rgba(1,1,1,.45);c.set_line_width(8);c.set_dash([26,22]);ell(c,X,Y,400,165);c.stroke();c.set_dash([])
    f=lambda:actor(c,b,bx,by,.36+.07*sin(a),T,'ok','son',sem=2,cara=True)
    if sin(a)<0:f()
    actor(c,s['a'],X,Y,.92,T,s['mood'],s['boca'],.5,(cos(a),sin(a)*.6))
    if sin(a)>=0:f()
    letrero(c,s.get('letrero'),1765,(k-h-.1)/.2);grito(c,s.get('grito'),540,690,(k-h)/.18)
def aprieta(c,s,k,d,T,h):
    y=1180;e=ease(k/.35);p=.04*sin(T*14)
    for i in range(8):an=i*pi/4+.25;r=(330-22*e+10*sin(T*14+i))+(1-e)*600;mano(c,540+cos(an)*1200,y+sin(an)*1200,540+cos(an)*r,y+sin(an)*r,1.15,[RED,BLUE,(.30,.78,.32),GOLD][i%4])
    actor(c,s['a'],540+5*sin(T*50),y,.88,T,'ouch','mal',sx=1-.06*e+p,sy=1-.04*e-p);letrero(c,s.get('letrero'),1765,(k-h-.1)/.2);grito(c,s.get('grito'),540,690,(k-h)/.18)
def no(c,s,k,d,T,h):
    y=pone(s,600,1.05);u=(k-h)/.16
    if piso(s):sombra(c,540,piso(s)+4,230)
    actor(c,s['a'],540,y,1.05,T,'susto' if u>0 else s['mood'],'o' if u>0 else 'son');z=pop(u)
    if z>0:
        c.set_line_cap(C.LINE_CAP_ROUND)
        for w,col in((112,INK),(74,RED)):
            for sd in(-1,1):c.set_source_rgb(*col);c.set_line_width(w*min(1,z));c.move_to(540-250*z*sd,y-250*z);c.line_to(540+250*z*sd,y+250*z);c.stroke()
        flash(c,k-h,.5)
    letrero(c,s.get('letrero'),1765,(k-h-.2)/.2,(1,.45,.35))
def pregunta(c,s,k,d,T,h):
    y=pone(s,600,1.1)
    if piso(s):sombra(c,540,piso(s)+4,240)
    actor(c,s['a'],540,y,1.1,T,s['mood'],s['boca'],talk(T),(.9*sin(T*2.4),-.6))
    for i,(x,yy,z) in enumerate(((180,860,.9),(900,820,1.1),(230,1250,.7),(880,1240,.75))):
        e=pop((k-.15-i*.13)/.25)
        if e>0:text(c,"?",x,yy+16*sin(T*4+i),230,GOLD,INK,34,rot=.16*sin(T*3+i),scale=e*z)
    if s.get('grito'):text(c,s['grito'].upper(),540,690,cabe(s['grito'].upper(),150,900),GOLD,INK,30,scale=max(.001,pop((k-h)/.2)),rot=-.04)
    letrero(c,s.get('letrero'),1765,(k-h-.1)/.2)
def fecha(c,s,k,d,T,h):
    a=s['a'];y=pone(s,600,.95);n=str(s.get('fecha') or s.get('numero') or '');text(c,n,540,740,cabe(n,240,900),LIME,INK,34,scale=max(.001,pop(k/.25)),rot=-.03)
    if piso(s):sombra(c,540,piso(s)+4,220)
    if es_p(a):persona(c,a,540 if not s.get('b') else 330,1180,1.15,T,s['mood'],s['boca'],talk(T),(.6,0),sem=2)
    else:actor(c,a,540 if not s.get('b') else 340,y,.95,T,s['mood'],s['boca'],.6,(.6,0))
    if s.get('b'):actor(c,s['b'],800,y,.72*pop((k-.4)/.25),T,sem=2,look=(-.7,0),cara=s.get('cara'))
    letrero(c,s.get('letrero'),1765,(k-h-.1)/.2)
def final(c,s,k,d,T,h):
    b=s.get('b');e=pop(k/.25);con=[x for x in s.get('con',[]) if x][:2]
    for i,x in enumerate(con):actor(c,x,(170,910)[i],1420-abs(sin(T*7+i))*36,.42*pop((k-.2-i*.1)/.25),T,'feliz','abre',.7,sem=i+3)
    if es_p(s['a']):persona(c,s['a'],540,1120,1.38*(.8+.2*e),T,'feliz' if (k%2.2)>.5 else 'ok','abre',.7,(0,-.2),manos=((790,960+18*sin(T*8)),(290,960-18*sin(T*8))),sem=1);yc=1120-1.38*165-30
    else:actor(c,s['a'],540,1170-abs(sin(T*5))*22,cab(s['a'],1.08,820)*e,T,'feliz' if (k%2.4)>.6 else 'ok','abre',.8,(0,0));yc=800
    cartelon(c,s.get('letrero') or P.get('letrero'),1690,(k-min(h,.7))/.22)
    if k>.35:confeti(c,k-.35)
    flash(c,k,.7)
AC.pon(globals())
def actua(c,s,k,d,T,h):AC.actua(c,s,k,d,T,h)
TIPOS={f.__name__:f for f in(actua,aparece,ataque,colapsa,golpe,habla,compara,carrera,medidor,cuenta,escala,viaja,persigue,lupa,muchos,transforma,rompe,cientifico,multitud,flujo,gira,aprieta,no,pregunta,fecha,final)}
MOODS={'ok':'son','feliz':'abre','susto':'o','enojo':'mal','ouch':'mal','camina':'son'}
def limpia(s):
    s=dict(s);s['tipo']=s.get('tipo') if s.get('tipo') in TIPOS else 'aparece';s['lugar']=s.get('lugar') if s.get('lugar') in LUG else 'azul';ok=lambda a:a if a in VIVOS or a in piel.PZ or es_p(a) or a in('topo','tierra','gota-caliente','gota-fria') else None
    s['a']=ok(s.get('a')) or 'topo';s['b']=ok(s.get('b'));s['con']=[ok(x) for x in(s.get('con') or [])];s['mood']=s.get('mood') if s.get('mood') in MOODS else 'ok';s['lugar']='azul' if s['tipo'] in('multitud','cientifico') and s['lugar'] in('mar','espacio','cielo','subsuelo') else s['lugar'];s['boca']='abre' if s['mood'] in('ok','feliz') else MOODS[s['mood']]
    if s['tipo']=='actua':
        s['actores']=[dict(a,id=ok(a.get('id'))) for a in s.get('actores',[]) if ok(a.get('id'))];s['pasos']=[dict(p,con=ok(p['con'])) if p.get('con') else dict(p) for p in s.get('pasos',[])]
    return s
def tomas(i):
    """[(toma, segundo en que empieza dentro de la frase, cuánto dura, segundo del grito)]; la usan el dibujo y el sonido"""
    T_=[limpia(s) for s in P['frases'][i]['tomas']];d=V.ST[i+1]-V.ST[i];pal=[nz(x) for x in PK_[i]['txt'].split()];seg=[v-V.ST[i] for v in PK_[i]['w']]
    def cuando(w,desde=0):
        q=nz(w or '').split()
        for j in range(len(pal)):
            if q and pal[j:j+len(q)]==q and seg[j]>=desde-.05:return seg[j]
    ini=[0]
    for s in T_[1:]:ini.append(max(ini[-1]+1.1,(cuando(s.get('desde'),ini[-1]+.6) or d*len(ini)/len(T_))-.08))
    ini=[x for x in ini if x==0 or x<d-1.0];out=[]
    for j,x in enumerate(ini):
        fin=(ini+[d])[j+1];s_=T_[j];h=cuando(s_.get('en'),x);h=(h-x-.05) if h is not None and h<fin else .45;
        if s_['tipo']=='actua':
            ant=0
            for p in s_.get('pasos',[]):q=cuando(p.get('en'),x) if p.get('en') else None;p['t']=round(max(0,(q-x-.06) if q is not None and q<fin else (p.get('t') if p.get('t') is not None else ant+.45)),3);ant=p['t']
        out.append((s_,x,fin-x,max(0,min(h,fin-x-.6))))
    return out
def escena(i):
    mem=[]
    def f(c,t,d,T):
        if not mem:mem.extend(tomas(i))
        j=max(q for q in range(len(mem)) if mem[q][1]<=t+1e-6);s,x,D,h=mem[j];k=t-x;u=k/max(.5,D);sd=1 if (i+j)%2 else -1;q=max(0,k-.42);tem=14*math.exp(-q*5)*sin(q*60) if s['tipo']=='golpe' and k>.42 else 0
        B(c,s['lugar'],1.05+.05*u,sd*18*(u-.5)+tem,0);z=1+.055*ease(u) if s['tipo']!='final' else 1;c.save();c.translate(540,1180);c.scale(z,z);c.translate(-540,-1180);TIPOS[s['tipo']](c,s,k,D,T,h);c.restore()
        if j:flash(c,k,.45)
    return f
PK_=json.load(open('puck.json'))
CL={f['k']:[w for x in f.get('claves',[]) for w in nz(x).split()] for f in P['frases']}
V.B=B;V.KEY.clear()
V.nz=lambda w:nz(w)
corre([escena(i) for i in range(len(P['frases']))],CL,{k:v[0] for k,v in LUG.items()},cola=2.4)
