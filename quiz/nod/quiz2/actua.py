# LAS ACCIONES (Oscar, 28/12/2026: «no se entiende porque no hace las acciones»). Una toma «actua» tiene actores y PASOS: cada paso es un verbo que ocurre justo cuando se oye su palabra.
from base import *
import random,math
G={};ALTO={'grito':740,'letrero':1765,'termo':0} # el Quiz los acerca porque su escena es más baja
def pon(g):G.update(g)
TAM={'gigante':1.22,'grande':.84,'medio':.58,'chico':.37,'mini':.22} # Oscar, 28/12/2026: «un poco más pequeños los personajes para que se miren bien»
DUR=dict(entra=.9,camina=.9,huye=.9,persigue=1.2,salta=.7,abre=.35,cierra=.12,dispara=.5,chorro=.9,golpea=.45,empuja=.7,come=.8,lanza=.8,crece=.6,encoge=.6,infla=.8,aplasta=.9,explota=.5,aparece=.3,desaparece=.25,cae=.6,flota=1.2,vuela=1.0,gira=.8,inclina=.5,baja=.8,sube=.8)
def cola(u):return math.exp(-u*7)*sin(u*55)
class A_:
    def __init__(s,a,i):
        s.a=a.get('id');s.i=i;s.x=float(a.get('x',.5))*1080;s.z=TAM.get(a.get('tam','grande'),1.0);s.der=a.get('ve')=='der';y=a.get('y','piso');s.sy0=y;s.y=None;s.mood=a.get('mood','ok');s.boca=None;s.o=.5;s.rot=0;s.kx=s.ky=1;s.anda=False;s.abre=None;s.al=1;s.visto=not a.get('fuera');s.look=None;s.gr=0;s.manos=None;s.vapor=0;s.sop=a.get('sobre')
def esc(o):
    z=o.z*(.92 if not G['es_p'](o.a) else 1.0)
    return min(z,G['cab'](o.a,z,900)) if o.z<=1 else z
def punta(o):
    """de dónde sale lo que dispara o dice: pinza u hocico"""
    d=1 if o.der else -1;z=esc(o)*o.kx
    if o.a in('camaron','gamba','bogavante'):return o.x+d*(372*z*.86),o.y+(-6+0)*z
    if G['es_p'](o.a):return o.x+d*120*z,o.y-60*z
    return o.x+d*230*z,o.y-20*z
CAJA={"abeja":[264,296,305,141],"aguila":[244,233,192,244],"arana":[381,380,292,357],"ardilla":[230,290,353,82],"ballena":[282,387,307,183],"bogavante":[357,467,411,307],"buey":[353,283,371,206],"buho":[211,210,256,514],"burbuja":[236,235,253,252],"burro":[358,257,456,199],"caballo":[381,261,378,264],"cabra":[325,226,357,187],"calamar":[296,317,371,288],"camaron":[357,467,411,307],"camello":[347,243,372,243],"cangrejo":[382,380,334,246],"cebra":[370,257,390,248],"cerdo":[286,234,309,128],"ciervo":[296,197,353,226],"cisne":[246,226,305,246],"cocodrilo":[363,493,177,64],"conejo":[244,191,382,104],"cucaracha":[264,318,253,218],"dedo":[292,405,112,97],"delfin":[272,387,206,183],"dromedario":[347,243,372,243],"elefante":[418,278,304,183],"escarabajo":[264,262,253,218],"flamenco":[234,211,282,384],"foca":[272,387,206,183],"gallina":[211,233,246,244],"gallo":[214,233,246,263],"gamba":[357,467,411,307],"gato":[298,279,352,161],"grillo":[264,318,253,218],"gusano":[275,362,224,265],"hamster":[255,191,266,72],"hipopotamo":[351,256,287,154],"hormiga":[264,318,253,218],"jabali":[323,239,307,131],"jirafa":[330,198,350,321],"lagarto":[271,507,203,64],"leon":[340,257,342,192],"leopardo":[315,297,319,192],"llama":[335,219,376,219],"lobo":[332,334,360,192],"loro":[216,233,234,244],"mamut":[427,278,316,186],"mariquita":[264,262,253,218],"medusa":[277,197,193,274],"mosca":[238,241,238,213],"mosquito":[321,258,305,141],"oso":[326,248,335,168],"oso-polar":[336,248,334,172],"oveja":[305,234,307,135],"pajaro":[225,233,192,244],"paloma":[225,233,192,244],"pato":[254,233,192,221],"perro":[315,297,293,192],"pez":[226,311,258,140],"pez-globo":[226,311,258,140],"pez-tropical":[226,311,258,140],"pinguino":[244,228,273,284],"pollito":[203,233,199,221],"pulpo":[296,317,297,288],"rata":[311,279,286,75],"raton":[289,262,287,76],"rinoceronte":[385,287,315,169],"serpiente":[327,337,224,252],"submarino":[264,308,279,120],"tiburon":[272,374,237,183],"tigre":[328,310,319,192],"tortuga":[269,234,208,75],"vaca":[345,278,368,203],"zorro":[312,316,352,177]} # lo que mide de verdad cada animal a cada lado, arriba y abajo
def caja_(o):
    z=esc(o);a,b,t,p=CAJA.get(o.a,(190,190,300,290) if G['es_p'](o.a) else (330,330,310,300));return (b if o.der else a)*z*o.kx,(a if o.der else b)*z*o.kx,t*z,p*z
def base_(o):return 222 if o.a in('camaron','gamba') else (294 if G['es_p'](o.a) or o.a not in CAJA else min(300,CAJA[o.a][3]+8))
CORO={"abeja":[-157,-208,41],"aguila":[-90,-191,39],"ardilla":[-146,-241,37],"ballena":[-134,-135,39],"bogavante":[-77,-123,42],"buey":[-226,-305,42],"burbuja":[0,-252,66],"burro":[-213,-320,42],"caballo":[-237,-316,41],"cabra":[-201,-291,42],"calamar":[0,-368,60],"camaron":[-77,-123,42],"camello":[-221,-312,40],"cangrejo":[0,-104,53],"cebra":[-229,-326,42],"cerdo":[-185,-246,42],"ciervo":[-191,-256,33],"cisne":[-127,-304,30],"cocodrilo":[-188,-175,32],"conejo":[-155,-256,39],"cucaracha":[-157,-226,41],"delfin":[-134,-101,39],"dromedario":[-221,-312,40],"elefante":[-211,-293,51],"escarabajo":[-157,-226,41],"flamenco":[-118,-281,26],"foca":[-134,-101,39],"gallina":[-90,-238,39],"gallo":[-90,-238,39],"gamba":[-77,-123,42],"gato":[-185,-285,44],"grillo":[-157,-226,41],"gusano":[-161,-224,51],"hamster":[-142,-237,45],"hipopotamo":[-208,-260,42],"hormiga":[-157,-226,41],"jabali":[-189,-244,42],"jirafa":[-236,-309,28],"lagarto":[-186,-201,34],"leon":[-201,-334,42],"leopardo":[-201,-292,42],"llama":[-241,-328,33],"lobo":[-201,-291,42],"loro":[-90,-191,39],"mamut":[-214,-305,52],"mariquita":[-157,-226,41],"medusa":[0,-181,60],"mosquito":[-157,-208,41],"oso":[-221,-309,42],"oso-polar":[-221,-308,42],"oveja":[-209,-305,42],"pajaro":[-90,-191,39],"paloma":[-90,-191,39],"pato":[-90,-191,39],"perro":[-201,-291,42],"pez":[-106,-126,47],"pez-globo":[-106,-126,47],"pez-tropical":[-106,-126,47],"pinguino":[2,-273,45],"pollito":[-91,-198,43],"pulpo":[0,-297,60],"rata":[-159,-218,37],"raton":[-148,-236,41],"rinoceronte":[-206,-251,42],"serpiente":[-161,-224,51],"submarino":[-128,-107,43],"tiburon":[-134,-101,39],"tigre":[-213,-292,42],"tortuga":[-187,-207,36],"vaca":[-221,-302,42],"zorro":[-185,-280,42]} # dónde queda la punta de la cabeza de cada animal (x, y) y qué tan ancha es
def EPO():
    import epoca;return epoca.EPOCA
def med(o):return G['LARGO'].get(o.a,560)*esc(o)/2
def globito(c,x,y,r,con,T):
    for q,(dx,dy) in((14,(-r*.9,r*1.15)),(24,(-r*.62,r*.92))):shade(c,lambda c:ell(c,x+dx,y+dy,q,q),x+dx,y+dy,q,q,(1,1,1),lw=8,p=8,gloss=False)
    p=lambda c:rr(c,x-r*1.15,y-r,r*2.3,r*2,r*.8);shade(c,p,x,y,r*1.15,r,(1,1,1),lw=11,p=11,dark=.2,gloss=False)
    if con:G['actor'](c,con,x,y,r/340,T,cara=False)
def ondas(c,x,y,u,d,z=1,col=(1,1,1)):
    for i in range(3):
        k=(u*1.7-i*.25)
        if 0<k<1:c.set_source_rgba(*col,.9*(1-k));c.set_line_width((26*(1-k)+4)*z);c.set_line_cap(C.LINE_CAP_ROUND);R=(70+330*k)*z;a=pi if d<0 else 0;c.new_path();c.arc(x,y,R,a-.75,a+.75);c.stroke()
def llanto(c,x,y,T,col,n=6,ab=260):
    for i in range(n):u=(T*1.1+i/n)%1;X=x+(-1 if i%2 else 1)*(40+70*u);Y=y-40+ab*u*u;c.set_source_rgba(*col,1-u*.6);ell(c,X,Y,13,18);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(5);c.stroke()
def llamas(c,x,y,w,T):
    for i in range(7):
        X=x+(i-3)*w*.30;h=(150+50*sin(T*13+i*2))*w/230
        for q,col in((1,RED),(.6,GOLD)):p=lambda c:(c.new_path(),c.move_to(X-w*.16*q,y),c.curve_to(X-w*.24*q,y-h*.5*q,X-w*.02,y-h*.5*q,X+10*sin(T*9+i),y-h*q),c.curve_to(X+w*.10*q,y-h*.5*q,X+w*.24*q,y-h*.4*q,X+w*.16*q,y),c.close_path());shade(c,p,X,y-h*.4,w*.2,h*.5,col,lw=8 if q==1 else 0,p=10,gloss=False)
def hielo_(c,x,y,w,h):
    p=lambda c:rr(c,x-w,y-h,2*w,2*h,46);p(c);c.set_source_rgba(.75,.94,1,.55);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(13);c.stroke();c.set_source_rgba(1,1,1,.85);rr(c,x-w+34,y-h+34,24,h*1.1,12);c.fill();rr(c,x-w+74,y-h+34,14,h*.5,7);c.fill()
def regla(c,x0,x1,y,s,k,col=LIME,up=1):
    e=ease(k/.35)
    if e<=0:return
    X=x0+(x1-x0)*e
    for w,q in((26,INK),(13,col)):
        c.set_source_rgb(*q);c.set_line_width(w);c.set_line_cap(C.LINE_CAP_ROUND);c.move_to(x0,y);c.line_to(X,y);c.move_to(x0,y-34);c.line_to(x0,y+34);c.move_to(X,y-34);c.line_to(X,y+34);c.stroke()
    if s:G['letrero'](c,s,y+78*up,(k-.25)/.2,col,(x0+x1)/2)
def actua(c,s,k,d,T,h):
    es_p=G['es_p'];actor=G['actor'];pop_=pop;fl=s['lugar'] in('mar','espacio','cielo');pi_=G['piso'](s) or 1690
    O=[A_(a,i) for i,a in enumerate(s.get('actores',[]))];AT=[];DE=[];FIN=[];FUE=[];cam=[540,1180,1.0];tiem=0
    for o in O:
        z=esc(o);mh=base_(o)*z
        if o.sy0=='piso':o.y=pi_-mh
        elif o.sy0=='arriba':o.y=930
        elif o.sy0=='medio':o.y=1200
        else:o.y=600+float(o.sy0)*1150
        o.top=None
        if o.sop: # está parado sobre algo: barda, mesa, techo, rama o risco
            o.top=(1370 if ALTO.get('techo') else 1130)-(0 if o.sop not in('mesa',) else -90);o.top=min(o.top,(pi_ or 1690)-150);o.y=o.top-mh
        o.y0=o.y;a_,b_,_,_=caja_(o);o.x=cl(o.x,min(700,a_+22),max(380,1058-b_))
        if o.sop:DE.append((G['apoyo'],(o.sop,o.x,o.top,pi_ or 1690,max(260,(a_+b_)*.92))));o.wa=max(260,(a_+b_)*.92)
    cual=lambda v:O[v] if isinstance(v,int) and 0<=v<len(O) else None
    for p in s.get('pasos',[]):
        u=k-p['t'];ve=p.get('hace','');u+=.3 if ve in SOLOS[3:7] and p['t']<=.01 else 0;o=cual(p.get('quien',0));b=cual(p.get('a'));D=float(p.get('dura') or DUR.get(ve,.5));q=ease(u/D) if u>0 else 0
        if ve in('entra','aparece','crecenace') and u<=0 and o:o.visto=False
        if u<=0 or o is None and ve not in SOLOS:continue
        dr=1 if o and o.der else -1;con=p.get('con')
        if ve=='entra':
            o.visto=True;x1=o.x;lado=p.get('desde','der' if not o.der else 'izq')
            if lado=='arriba':o.y=o.y-(1-q)*1500
            elif lado=='abajo':o.y=o.y+(1-q)*1300
            else:o.x=x1+(1-q)*(900+0)*(1 if lado=='der' else -1);o.anda=u<D
        elif ve=='camina':
            xx=float(p.get('x',.5))*1080-o.x
            if ALTO.get('techo'):
                if abs(xx)>40:o.der=xx>0 # en el Quiz voltea hacia donde camina
                q=cl(u/D,0,1);q=q*q*(3-2*q)*.4+q*.6
            o.x+=xx*q;o.anda=o.anda or u<D
        elif ve=='anda_en_su_lugar':o.anda=True;o.y-=abs(sin(u*8))*6
        elif ve=='recorre': # el suelo pasa hacia atrás: van de viaje
            for i in range(5 if u<D else 0):x=(i*330-u*300)%1650-250;DE.append((actor,(('piedra','cactus','arbol-de-hoja-caduca','piedra','palmera')[i] if s['lugar']=='desierto' or i in(0,2,3) else 'piedra',x,pi_-70,.26,T),dict(cara=False)))
        elif ve=='acuesta':o.rot+=(1.45 if o.der else -1.45)*q;o.y+=60*esc(o)*q
        elif ve=='despierta':o.mood='susto';o.boca='o';o.rot*=1-q;o.y+=(o.y0-o.y)*q;FIN[:]=[f for f in FIN if f[0] is not text]
        elif ve=='suelta':o.lleva=None
        elif ve=='endereza':o.rot*=1-q;o.y+=(o.y0-o.y)*q if abs(o.y-o.y0)<60 else 0
        elif ve=='asoma':o.visto=True;o.y=o.y0+(1-ease(u/.35))*620*esc(o);o.rot+=.06*sin(u*5)
        elif ve=='esconde':o.y+=ease(u/.35)*620*esc(o);o.visto=o.visto and u<.4
        elif ve=='habla':
            if u<D:o.boca='abre';o.o=.25+.7*abs(sin(u*13));o.rot+=.05*sin(u*9)
        elif ve=='asiente':o.rot+=.10*abs(sin(u*6))*(1 if o.der else -1);o.mood='feliz'
        elif ve=='pega':
            w=min(1,u/D);x1=b.x-dr*(caja_(b)[0]*.62+caja_(o)[0]*.75) if b else o.x+dr*150;o.x+=(x1-o.x)*sin(pi*w);o.rot+=dr*.30*sin(pi*w)
            if u<D+.25:o.mood='enojo';o.boca='mal'
            if b and u>D*.5:v=u-D*.5;b.x+=dr*26*math.exp(-v*7)*cos(v*30);b.mood='ouch' if v<.5 else b.mood;tiem=max(tiem,.5*math.exp(-v*9));FIN.append((G['boom'],(b.x-dr*caja_(b)[0]*.7,b.y-20*esc(b),v,.5)))
        elif ve=='mana': # brota agua para los dos lados
            o.mood='feliz';a_=min(1,u/.25)
            for sd in(-1,1):FIN.append((chorro,(o.x+sd*150*esc(o),o.y+150*esc(o),o.x+sd*(150*esc(o)+330*a_),o.y+150*esc(o),46*a_,T+sd)))
        elif ve=='derrumba':
            tiem=max(tiem,math.exp(-u*3));o.ky*=max(.12,1-.9*q);o.y+=base_(o)*esc(o)*.85*q;o.mood='ouch';o.boca='o';o.rot+=.12*q
            for i in range(7):v=u*(1+.13*i);FIN.append((actor,('ladrillo',o.x+(i-3)*70*(1+v),o.y-120-420*v+720*v*v,.17,T),dict(cara=False,rot=v*(i-3)*2))) if v<1.3 else None
        elif ve=='mece':o.y+=16*sin(u*3+o.i*1.3);o.rot+=.09*sin(u*2.6+o.i)
        elif ve=='foto':FIN.append((G['flash'],(u*1.4,.75)))
        elif ve=='baila':o.x+=34*sin(u*6);o.rot+=.12*sin(u*6);o.anda=True;o.mood='feliz'
        elif ve=='notas':
            for i in range(4):v=(u*.55+i/4)%1;FIN.append((actor,('nota-musical',o.x+150+60*i+30*sin(v*9),o.y-120-330*v,.17*sin(pi*v)+.02,T),dict(cara=False)))
        elif ve=='orbita' and b:an=u*1.5+pi;o.x=b.x+400*cos(an);o.y=b.y+120*sin(an);o.rot+=an+pi/2 if o.a=='cohete' else 0;o.der=sin(an)>0
        elif ve=='voltea':o.der=not o.der
        elif ve=='huye':o.x+=dr*0+(-1 if p.get('hacia','izq')=='izq' else 1)*1400*q*q;o.der=p.get('hacia','izq')=='der';o.anda=True;o.mood='susto'
        elif ve=='salta':w=min(1,u/D);o.y-=(120 if ALTO.get('techo') else 230)*sin(pi*w);o.ky=1+.12*sin(pi*w)
        elif ve=='brinca':o.y-=abs(sin(u*9))*70
        elif ve in('abre','boquiabre'):o.abre=1.75*q;o.boca='abre';o.o=.9*q
        elif ve=='traba':o.abre=(o.abre or 1.75);o.x+=5*sin(u*70);o.mood='enojo';o.boca='mal'
        elif ve in('cierra','truena'):
            w0=o.abre if o.abre is not None else 1.4;o.abre=w0+(-.42-w0)*min(1,u/.07);o.boca='mal';o.mood='enojo' if u<.7 else o.mood;x,y=punta(o);o.x-=dr*26*math.exp(-u*6);tiem=max(tiem,math.exp(-u*7));FIN.append((G['boom'],(x+dr*20,y,u,.8)))
            if ve=='truena':o.abre=-.42+1.8*(.5+.5*sin(u*17));FIN.append((ondas,(x,y,(u*1.6)%1,dr,.7)))
        elif ve=='dispara':
            w0=o.abre if o.abre is not None else 1.4;o.abre=w0+(-.42-w0)*min(1,u/.07) if u<.8 else None;o.boca='mal' if u<.8 else None;x,y=punta(o);x1,y1=(b.x,b.y) if b else (x+dr*900,y);w=min(1,u/D);tiem=max(tiem,math.exp(-u*7)*.8);FIN.append((G['boom'],(x+dr*10,y,u,.55)))
            if w<1 or not b:FIN.append((actor,(con or 'burbuja',x+(x1-x)*w,y+(y1-y)*w,.20+.10*w,T),dict(cara=False)))
            if b and u>D:v=u-D;b.mood='ouch';b.boca='o';b.x+=dr*70*ease(v/.25);b.rot+=dr*.35*math.exp(-v*2)*sin(v*12);FIN.append((G['boom'],(b.x,b.y,v,.9)));tiem=max(tiem,math.exp(-v*7))
        elif ve=='chorro':
            o.abre=-.42;x,y=punta(o);L=(p.get('largo') or .55)*1080*min(1,u/.22);a=cl(1.4-u/D,0,1);FIN.append((chorro,(x,y,x+dr*L,y,64*a,T)))
        elif ve in('golpea','muerde'):
            w=min(1,u/D);x0=o.x;o.x+=((b.x-dr*(med(o)*.7+med(b)*.5))-o.x)*sin(pi*cl(w*1.0)) if b else dr*150*sin(pi*w);o.mood='enojo';o.boca='mal'
            if b and u>D*.5:v=u-D*.5;b.mood='ouch';b.boca='mal';b.x+=dr*110*ease(v/.25);b.rot+=dr*.5*ease(v/.2)*math.exp(-v*1.5);FIN.append((G['boom'],(b.x-dr*med(b)*.6,b.y,v,.8)));tiem=max(tiem,math.exp(-v*7))
        elif ve=='empuja':o.anda=u<D;o.boca='mal';x=o.x;o.x+=dr*220*q;(b and setattr(b,'x',b.x+dr*220*q));(b and setattr(b,'mood','susto'))
        elif ve=='come':
            x,y=punta(o)
            if b:b.x+=(x-dr*30-b.x)*q;b.y+=(y-b.y)*q;b.z*=max(.02,1-q);b.mood='susto';b.visto=q<.97
            o.boca='abre';o.o=.9 if u<D else .3+.3*abs(sin(u*14));o.kx*=1+.10*q*(u>D);o.ky*=1+.10*q*(u>D)
        elif ve in('marea','marean'):o.mood='ouch';o.boca='o';o.rot+=.14*sin(u*5);FIN.append((G['estrellitas'],(o.x,o.y-250*esc(o),T,max(.5,esc(o)))))
        elif ve=='cae':
            if o.top is not None: # se cae de donde estaba: se resbala por la orilla y llega al piso
                sd=p.get('hacia');sd=(-1 if sd=='izq' else 1) if sd else (1 if o.x<540 else -1);D2=max(D,.75);r1=cl(u/(D2*.35),0,1);r2=cl((u-D2*.3)/(D2*.7),0,1);o.x+=sd*(o.wa*.5+caja_(o)[0]*.8)*ease(r1);yf=(pi_ or 1690)-(95*esc(o) if not es_p(o.a) else 110*esc(o));o.y+=(yf-o.y)*r2*r2;o.rot+=sd*1.45*ease(r2);o.mood='ouch' if r2>=1 else 'susto';o.boca='o';v=u-D2
                if v>0:o.y-=abs(sin(v*9))*40*math.exp(-v*5);tiem=max(tiem,.6*math.exp(-v*8));FIN.append((G['boom'],(o.x,(pi_ or 1690)-10,v,.7)))
                continue
            w=min(1,u/D)**2
            if es_p(o.a):o.rot+=(1.42 if o.der else -1.42)*w;o.mood='ouch';o.boca='o';continue
            y1=pi_-90*esc(o);o.y+=(y1-o.y)*w;o.rot+=(1.5 if not o.der else -1.5)*w*(1 if not fl else 2.0);o.mood='ouch';o.boca='o';v=u-D
            if v>0:o.y-=abs(sin(v*9))*40*math.exp(-v*5)
        elif ve=='tiembla':o.x+=9*sin(u*60);o.mood='susto';o.boca='o'
        elif ve in('crece','infla'):f=1+(float(p.get('veces',1.8))-1)*q;e0=esc(o);o.z*=f;o.z=min(o.z,max(e0,1.0 if ALTO.get('techo') else 1.4));o.y-=(base_(o)*(esc(o)-e0) if o.sy0=='piso' else 0);o.ky*=1+.05*sin(u*14)*(u<D)
        elif ve=='encoge':e0=esc(o);o.z*=1-(1-float(p.get('veces',.4)))*q;o.y-=(base_(o)*(esc(o)-e0) if o.sy0=='piso' else 0)
        elif ve=='estira':o.kx*=1+.5*q;o.ky*=1-.2*q
        elif ve=='aplasta':
            r=med(o)+60+(1-q)*330;o.mood='ouch' if q>.5 else 'susto';o.boca='mal';o.kx*=1-.62*q;o.ky*=1-.62*q;o.x+=8*sin(u*60)
            for i in range(8):an=i*pi/4+.2;R_=max(150,r*(1-.45*q))+24*sin(u*20+i);FIN.append((G['arrow_'],(o.x+cos(an)*R_,o.y+sin(an)*R_,an,pop_(u/.2)*.66)))
        elif ve=='explota':
            o.visto=False;FIN[:]=[f for f in FIN if f[0] is not G['arrow_'] and f[0] is not llanto];tiem=max(tiem,math.exp(-u*5));FIN.append((G['boom'],(o.x,o.y,u,1.7)));FIN.append((G['flash'],(u,.95)))
            if con:FIN.append((actor,(con,o.x,o.y,.62*pop_((u-.1)/.25)*(1-ease((u-1.4)/.3)),T,'feliz','abre')))
        elif ve=='desaparece':o.al=0;o.z*=max(.02,1-q);o.visto=q<.98
        elif ve=='aparece':o.visto=True;o.z*=max(.02,pop_(u/D))
        elif ve=='nace':o.visto=True;f=ease(u/max(.5,D));o.z*=max(.05,f);  # sale de otro y crece
        elif ve=='flota':o.y-=170*q;o.rot+=.10*sin(u*3)
        elif ve=='sube':o.y-=float(p.get('cuanto',.3))*1000*q
        elif ve=='baja':o.y+=float(p.get('cuanto',.3))*1000*q
        elif ve=='vuela':o.anda=True;o.y-=260*q+20*sin(u*5)
        elif ve=='gira':o.rot+=2*pi*q
        elif ve=='patas_arriba':o.ky*=-1;o.mood='susto';o.boca='o'
        elif ve=='da_vuelta':w=cos(pi*q);o.ky*=w if abs(w)>.2 else (.2 if w>=0 else -.2) # gira sobre sí mismo: de espaldas a parado o al revés
        elif ve=='voltea_panza':o.rot+=pi*q
        elif ve=='inclina':o.rot+=(-.30 if not o.der else .30)*q;o.y+=34*q;o.mood='feliz';o.boca='son'
        elif ve=='rie':o.mood='feliz';o.boca='abre';o.o=.5+.4*abs(sin(u*11));o.y-=abs(sin(u*11))*20
        elif ve=='enoja':o.mood='enojo';o.boca='mal'
        elif ve=='asusta':o.mood='susto';o.boca='o';o.y-=90*sin(pi*min(1,u/.3))
        elif ve=='calma':o.mood='ok';o.boca='son'
        elif ve=='grita':
            o.boca='abre';o.o=1;x,y=punta(o);o.x+=4*sin(u*60);FIN.append((ondas,(x,y,(u*1.3)%1,dr,1)))
        elif ve=='llora':o.mood='feliz' if 0 else 'susto';o.boca='mal';FIN.append((llanto,(o.x-(0 if es_p(o.a) else -dr*110*esc(o)),o.y-(150 if es_p(o.a) else 60)*esc(o),T,(.45,.80,1))))
        elif ve=='suda':FIN.append((llanto,(o.x,o.y-160*esc(o),T,(.62,.90,1),5,180)))
        elif ve=='duerme':
            o.mood='feliz';o.boca='son';o.ky*=1+.03*sin(u*3)
            for i in range(3):w=(u*.5+i/3)%1;FIN.append((text,("Z",o.x+120*esc(o)+90*w,o.y-190*esc(o)-230*w,70+60*w,(1,1,1),INK,18),dict(rot=.2,a=1-w*.7)))
        elif ve=='piensa' and not con:o.look=(.5,-1);o.rot+=.05*sin(u*2.5);o.boca='o' # sin cosa en qué pensar no hay globo vacío
        elif ve=='piensa':FIN.append((globito,(cl(o.x+(250 if o.x<560 else -250)*esc(o)*(1 if ALTO.get('techo') else .8),190,890),max(o.y-320*esc(o)-(135 if ALTO.get('techo') else 175),(ALTO.get('techo') or 0)+125),(118 if ALTO.get('techo') else 150)*pop_(u/.25),con,T)) if u>.02 else (lambda c:None,()))
        elif ve=='quema':DE.append((llamas,(o.x,o.y+270*esc(o)*o.ky,med(o)*.95*ease(u/.3)+1,T)));o.mood='ouch' if p.get('sufre') else o.mood
        elif ve=='congela':
            o.T=getattr(o,'T',T-u);o.mood='susto';FIN.append((hielo_,(o.x,o.y,(med(o)+34)*pop_(u/.25)+1,(300*esc(o)+34)*pop_(u/.25)+1)))
        elif ve=='piel_de_cerca':o.piel=dict(o.piel if getattr(o,'piel',None) else dict(t0=u),m0=(getattr(o,'piel',None) or {}).get('modo','quietas'),modo=p.get('modo','quietas'),u=u,o=o,T=T,color=p.get('color',''))
        elif ve=='cambia_color':o.tinte=(TINTES.get(str(p.get('color','')).lower()) or list(TINTES.values())[int(u/.75)%4],1-ease((u-float(p['dura']))/.3) if p.get('dura') else ease(u/.3))
        elif ve=='brilla':dd=p.get('dura');DE.append((brillo,(o.x,o.y,med(o)*float(p.get('veces',1.35)),T,ease(u/.3)*(1 if not dd else 1-ease((u-float(dd))/.25)))));o.mood='feliz' if o.mood=='ok' else o.mood
        elif ve=='mide':
            parte=p.get('parte','todo');z=esc(o);x0,x1,y=o.x-med(o),o.x+med(o),o.y+330*z
            if parte=='pinza':X,Y=punta(o);x0,x1=(X,X-dr*285*z) if dr<0 else (X-dr*285*z,X);y=o.y-190*z
            FIN.append((regla,(min(x0,x1),max(x0,x1),y,p.get('dice',''),u,LIME if parte=='todo' else GOLD,1 if parte=='todo' else -1)))
        elif ve=='señala' or ve=='senala':
            x,y=(b.x,b.y-330*esc(b)) if b else punta(o);w=abs(sin(u*6))*30;FIN.append((flecha,(x,y-60-w,pop_(u/.2))))
        elif ve in('mira','miran') and b:o.look=(cl((b.x-o.x)/300,-1,1),cl((b.y-o.y)/300,-1,1))
        elif ve=='tapa_oidos':o.mood='susto';o.boca='o';o.x+=6*sin(u*50);o.tapa=True
        elif ve=='carga':o.lleva=(con,float(p.get('tam',.5)),u)
        elif ve=='lanza':
            w=u/D;x,y=o.x+dr*150*esc(o),o.y-60*esc(o);o.lleva=None
            if con and w<1.6:FIN.append((actor,(con,x+dr*820*w,y-700*w+760*w*w,float(p.get('tam',.4)),T),dict(cara=False,rot=u*9*dr)))
        elif ve=='tambalea':o.rot+=.22*sin(u*6)*min(1,u*2);o.mood='susto';o.boca='o'
        elif ve=='parpadea':o.mood='feliz' if .3<(u%2.2)<1.2 else 'ok';o.boca='son'
        elif ve=='corona':
            z=esc(o)
            if o.a in CORO:hx,hy,hw=CORO[o.a];hx*=-1 if o.der else 1;k_=cl(hw/62,.62,1.05)*.8*z+.06
            elif es_p(o.a):hx,hy,k_=0,-262 if o.a in EPO() else -275,.72*z+.06
            else:hx,hy,k_=0,-250,.75*z+.06
            r_=o.rot;xx=o.x+(hx*cos(r_)-hy*sin(r_))*z*o.kx;yy=o.y+(hx*sin(r_)+hy*cos(r_))*z*abs(o.ky);FIN.append((corona,(xx,yy-62*k_-500*(1-ease(u/.25)),k_,r_+.03*sin(T*4))))
        elif ve=='pon' and con: # un objeto quieto en el escenario: x, y de 0 a 1 en la pantalla; atras:true lo deja detrás de los personajes
            e_=max(.01,pop_(u/.25));(DE if p.get('atras') else FIN).append((ptinta if p.get('color') else actor,(con,float(p.get('x',.5))*1080,float(p.get('y',.6))*1920+(12*sin(T*2.4) if p.get('flota') else 0),float(p.get('tam',.5))*e_,T),dict(cara=False,rot=float(p.get('rot',0)),**(dict(color=p['color']) if p.get('color') else {}))))
        elif ve=='ejercito':ejercito(DE if p.get('atras',True) else FIN,p,u,T,pi_)
        elif ve=='frasco':FIN.append((frasco,(float(p.get('x',.5))*1080,float(p.get('y',.62))*1920,float(p.get('ancho',.8))*1080,float(p.get('alto',.42))*1920,pop_(u/.25),p.get('dice',''))))
        elif ve=='olor' and o:FIN.append((olor,(o.x,o.y,esc(o),T,TINTES.get(str(p.get('color','verde')).lower(),(.16,.72,.30)),ease(u/.4))))
        elif ve=='cosa':(DE if p.get('atras',True) else FIN).append((cosa_,(p.get('cual'),float(p.get('x',.5))*1080,float(p.get('y',.8))*1920,float(p.get('tam',1))*max(.01,pop_(u/.25)),T)))
        elif ve=='grito':FUE.append((G['grito'],(p.get('dice','¡PUM!'),float(p.get('x',.62))*1080,float(p.get('y',.0))*1000+ALTO['grito'],u/.14 if u<1.5 else 0)))
        elif ve=='letrero':FUE.append((G['letrero'],(p.get('dice',''),ALTO['letrero'],u/.2)))
        elif ve=='termometro':
            va,vb=float(p.get('va',20)),float(p.get('vb',100));w=ease(u/max(.9,D));n=va+(vb-va)*w;G['V_T'][0]=T;FUE.append((G['termo'],(190,1270+ALTO['termo'],1.15 if not ALTO['termo'] else .95,.12+.78*w,'')));FUE.append((text,(f"{n:,.0f} {p.get('unidad','°C')}",600,745+ALTO['termo']*3.2,G['cabe'](f"{vb:,.0f} {p.get('unidad','°C')}",150,760),GOLD,INK,28)))
        elif ve=='acerca':t=p.get('parte');q2=ease(u/.5);X,Y=(punta(o) if t=='pinza' else (o.x,o.y));f=min(1.35,float(p.get('zoom',1.8)));cam=[cam[0]+(X-cam[0])*q2,cam[1]+(Y-cam[1])*q2,cam[2]*(1+(f-1)*q2)]
        elif ve=='aleja':q2=ease(u/.5);cam=[cam[0]+(540-cam[0])*q2,cam[1]+(1180-cam[1])*q2,cam[2]+(1-cam[2])*q2]
    # Oscar, 28/12/2026: «un poco más pequeños los personajes para que se miren bien»: siempre caben completos en el cuadro
    ir={p.get('quien',0) for p in s.get('pasos',[]) if p.get('hace') in('huye','entra','lanza') and k>=p['t']-.01 and (p['hace']!='entra' or k<p['t']+float(p.get('dura') or DUR.get('entra',.5))+.05)}
    for o in O:
        if o.i not in ir and cam[2]<1.05:a_,b_,_,_=caja_(o);o.x=cl(o.x,min(700,a_+16),max(380,1064-b_))
        if ALTO.get('techo') and o.y0-o.y<900:o.y=max(o.y,ALTO['techo']+min(420,caja_(o)[2]+14))
    c.save()
    if tiem:c.translate(20*tiem*sin(k*75),10*tiem*cos(k*61))
    z=cam[2];mx,my=540+(cam[0]-540)*0,1180;c.translate(mx,my);c.scale(z,z);c.translate(-cam[0],-cam[1])
    def corre_(L):
        for f in L:
            c.save();f[0](c,*f[1],**(f[2] if len(f)>2 else {}));c.restore()
    corre_(DE)
    for o in sorted(O,key=lambda o:o.i,reverse=True):
        if not o.visto:continue
        z=esc(o);bo=o.boca or ('abre' if o.i==0 and o.mood in('ok','feliz') else {'susto':'o','enojo':'mal','ouch':'mal'}.get(o.mood,'son'));op=o.o if o.boca else G['talk'](T);T1=getattr(o,'T',T)
        if o.sop:pass
        elif o.sy0=='piso' and not fl or (o.sy0=='piso' and abs(o.y-o.y0)<200):G['sombra'](c,o.x,pi_+4,med(o)*.9*(1-min(.6,max(0,o.y0-o.y)/500)))
        lk=o.look or ((.7 if o.der else -.7),0)
        if es_p(o.a):persona_(c,o,z,T1,bo,op,lk)
        else:
            tn=getattr(o,'tinte',None)
            if tn:c.push_group()
            actor(c,o.a,o.x,o.y,z,T1,o.mood,bo,op,lk,flip=o.der if o.a in G['VIVOS'] else False,rot=o.rot,sem=0,sx=o.kx,sy=o.ky,anda=o.anda,abre=o.abre)
            if tn:tinta_(c,*tn)
            lv=getattr(o,'lleva',None)
            if lv:x,y=punta(o);actor(c,lv[0],x,y,lv[1]*pop_(lv[2]/.25),T,cara=False)
        if getattr(o,'tapa',False) and not es_p(o.a):
            for sd in(-1,1):X,Y=o.x+sd*150*z-(0 if o.a!='submarino' else 130*z),o.y-60*z;tapon(c,o.x+sd*230*z-(130*z if o.a=='submarino' else 0),o.y+150*z,X,Y,z)
    corre_(FIN);c.restore()
    for o in O:
        if getattr(o,'piel',None) and o.visto:pielcerca(c,o.piel,o.x,o.y,esc(o))
    corre_(FUE);G['grito'](c,s.get('grito'),700,ALTO['grito'],(k-h)/.14 if k-h<1.6 else 0);G['letrero'](c,s.get('letrero'),ALTO['letrero'],(k-h-.1)/.2)
def ptinta(c,*a,color='',**k):c.push_group();G['actor'](c,*a,**k);tinta_(c,TINTES.get(color,(.93,.16,.16)),.85)
def ejercito(L,p,u,T,pi_):
    """muchos chiquitos marchando. n, filas, lado (der o izq: hacia dónde caminan), color, y, tam, avance; choca:true = se topan en medio, pelean y van cayendo"""
    n=min(40,int(p.get('n',12)));dr=1 if p.get('lado','der')=='der' else -1;col=TINTES.get(str(p.get('color','')).lower());z=float(p.get('tam',.17));q=float(p.get('avance',.5));filas=max(1,int(p.get('filas',3)));y0=float(p.get('y',0)) or pi_+90
    paso=560*z;ch=p.get('choca')
    def dibuja(c):
        if col:c.push_group()
        for j in range(filas-1,-1,-1):
            for i in range(max(1,n//filas)):
                rr_=0;m=i*paso*(1 if ch else 2.8)+j*paso*.35;y=y0-j*(430*z);an=True
                if ch:
                    fin=60+m;av=u*520*q*1.6;x0=300+m;d=max(fin,x0-av);x=540-dr*d;pel=d<=fin
                    if pel:
                        an=False;v=u-(x0-fin)/(520*q*1.6);R=random.Random(i*7+j*31+(dr>0));mu=R.uniform(.25,3.2)+i*.35
                        if i<3 and v<mu:x+=dr*34*max(0,sin(v*15+i*2+j));y-=14*abs(sin(v*15+i+j))
                        if v>mu and i<4:rr_=pi*min(1,(v-mu)/.22);y-=70*z*4*max(0,sin(pi*min(1,(v-mu)/.3)));an=False
                else:x=((u*300*q*1.4-m)%1500)-200;x=x if dr>0 else 1080-x
                if -200<x<1280:G['actor'](c,p.get('con') or 'hormiga',x,y-(abs(sin(T*12+i*1.7+j))*9 if an else 0),z,T+i*.3,'ouch' if rr_ else 'enojo' if ch else p.get('mood','ok'),'mal' if ch else 'son',0,(dr*.7,0),flip=dr>0,anda=an,rot=rr_)
        if col:tinta_(c,col,.85)
    L.append((dibuja,()))
    if ch and u*520*q*1.6>640:
        for i in range(3):L.append((G['boom'],(540+150*sin(i*2.1+int(u*1.4+i*.33)*1.7),y0-(i%filas)*430*z,(u*1.4+i*.33)%1,.5)))
def frasco(c,x,y,w,h,k,dice):
    if k<=0:return
    c.save();c.translate(x,y);c.scale(k,k);p=lambda c:rr(c,-w/2,-h/2,w,h,90)
    p(c);c.set_source_rgba(.78,.95,1,.26);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(24);c.stroke();p(c);c.set_source_rgba(1,1,1,.9);c.set_line_width(9);c.stroke()
    c.set_source_rgba(1,1,1,.75);rr(c,-w/2+44,-h/2+80,30,h*.52,15);c.fill();rr(c,-w/2+92,-h/2+80,16,h*.26,8);c.fill()
    shade(c,lambda c:rr(c,-w*.38,-h/2-84,w*.76,96,24),0,-h/2-36,w*.38,48,RED,lw=14,p=10,gloss=False);c.restore()
    if dice:G['letrero'](c,dice,y+h/2+92,k,LIME,x)
def olor(c,x,y,z,T,col,k):
    """el olor de cada quien: ondas de color que le salen de encima"""
    for i in range(5):
        u=(T*.5+i/5)%1;X=x+(i-2)*120*z;Y=y-150*z-430*z*u;c.set_line_cap(C.LINE_CAP_ROUND)
        for w,cc,al in((34,INK,1),(20,col,1)):
            c.new_path()
            for q in range(9):v=q/8;c.line_to(X+34*z*sin(v*6.3+T*3+i),Y+210*z*v)
            c.set_source_rgba(*cc,(1-u)*k*al);c.set_line_width(w*max(.5,z));c.stroke()
SOLOS=('acerca','aleja','tiembla_todo','pon','ejercito','frasco','cosa','grito','letrero')
def cosa_(c,n,x,y,k,T):
    """cosas que no están en las piezas: grano-de-arroz, hormiguero, cajas, repisa, casa-de-atras"""
    c.save();c.translate(x,y);c.scale(k,k)
    if n=='grano-de-arroz':c.rotate(-.12);shade(c,lambda c:ell(c,0,0,330,105),0,0,330,105,(.98,.95,.86),lw=18,p=12);c.set_source_rgba(.75,.66,.48,.6);c.set_line_width(9);c.set_line_cap(C.LINE_CAP_ROUND);c.move_to(-210,28);c.curve_to(-80,62,90,58,220,20);c.stroke()
    elif n=='hormiguero':
        def m(c):c.new_path();c.move_to(-300,0);c.curve_to(-190,-40,-110,-215,-55,-225);c.line_to(55,-225);c.curve_to(110,-215,190,-40,300,0);c.close_path()
        shade(c,m,0,-110,300,120,(.62,.38,.20),lw=16,p=12,gloss=False);c.set_source_rgb(*INK);ell(c,0,-222,58,20);c.fill()
        for i in range(14):q=random.Random(i);c.set_source_rgba(.35,.18,.08,.8);ell(c,q.uniform(-190,190),-q.uniform(18,70),9,7);c.fill()
    elif n=='cajas':
        for X,Y,w,co in((-190,0,270,(.86,.58,.28)),(120,0,300,(.78,.48,.22)),(-60,-215,250,(.93,.68,.36))):
            h=w*.76;shade(c,lambda c:rr(c,X-w/2,Y-h,w,h,16),X,Y-h/2,w/2,h/2,co,lw=15,p=11,gloss=False);c.set_source_rgb(*INK);c.set_line_width(9)
            for q in(.33,.66):c.move_to(X-w/2,Y-h*q);c.line_to(X+w/2,Y-h*q);c.stroke()
    elif n=='repisa':
        shade(c,lambda c:rr(c,-620,0,1240,70,14),0,35,620,35,(.95,.90,.80),lw=14,p=11,gloss=False);shade(c,lambda c:rr(c,-600,70,1200,700,10),0,420,600,350,(.30,.62,.66),lw=14,p=12,gloss=False)
        for q in(-300,300):c.set_source_rgb(*INK);c.set_line_width(10);rr(c,q-250,130,500,520,18);c.stroke();shade(c,lambda c:ell(c,q+(190 if q<0 else -190),200,24,24),q+(190 if q<0 else -190),200,24,24,LIME,lw=8,p=8)
    elif n=='pastizal': # el mundo a la altura de una hormiga: pasto altísimo, hongos y piedras; y = el piso
        R=random.Random(4)
        def hoja_(x,al,w,cur,co,t):
            cur+=14*sin(T*1.1+t);c.new_path();c.move_to(x-w,0);c.curve_to(x-w*.9,-al*.45,x+cur*.35-w*.5,-al*.8,x+cur,-al);c.curve_to(x+cur*.45+w*.6,-al*.72,x+w*1.1,-al*.4,x+w,0);c.close_path();c.set_source_rgb(*co);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(11);c.set_line_join(C.LINE_JOIN_ROUND);c.stroke()
            c.new_path();c.move_to(x,-20);c.curve_to(x,-al*.45,x+cur*.4,-al*.75,x+cur*.9,-al*.92);c.set_source_rgba(1,1,1,.22);c.set_line_width(7);c.stroke()
        for i in range(9):x=-560+i*140+R.uniform(-30,30);hoja_(x,R.uniform(480,700),R.uniform(26,38),R.uniform(-130,130),(.36,.70,.42),i)
        for x,al,w,cu in((-500,930,46,150),(-405,760,40,-90),(-300,560,34,80),(505,900,46,-160),(415,720,40,90),(310,520,34,-70)):hoja_(x,al,w,cu,(.20,.60,.27),x)
        for x,k_ in((-395,.95),(440,.75)):
            shade(c,lambda c:rr(c,x-26*k_,-170*k_,52*k_,180*k_,20*k_),x,-80*k_,26*k_,90*k_,(.98,.93,.82),lw=12,p=9,gloss=False)
            def m(c):c.new_path();c.move_to(x-125*k_,-150*k_);c.curve_to(x-120*k_,-300*k_,x+120*k_,-300*k_,x+125*k_,-150*k_);c.close_path()
            shade(c,m,x,-210*k_,125*k_,75*k_,(.93,.45,.20),lw=13,p=10)
            for dx,dy,r in((-60,-190,17),(5,-232,21),(62,-185,15)):c.set_source_rgb(1,.95,.85);ell(c,x+dx*k_,dy*k_,r*k_,r*.8*k_);c.fill()
    elif n=='linea': # la frontera que nadie ve: rayitas que brillan en el piso, hacia el fondo
        for i in range(7):
            Y=-300+i*92;w=16+i*7;X=-i*10;b=.55+.45*sin(T*6-i);c.set_source_rgb(*INK);rr(c,X-w/2-9,Y-9,w+18,66,14);c.fill();c.set_source_rgba(1,.25+.5*b,.15,1);rr(c,X-w/2,Y,w,48,9);c.fill()
    elif n=='nido-rojo' or n=='nido-azul':
        co=(.72,.26,.18) if n=='nido-rojo' else (.22,.38,.72)
        def m(c):c.new_path();c.move_to(-300,0);c.curve_to(-190,-40,-110,-255,-60,-265);c.line_to(60,-265);c.curve_to(110,-255,190,-40,300,0);c.close_path()
        shade(c,m,0,-130,300,135,co,lw=16,p=12,gloss=False);c.set_source_rgb(*INK);ell(c,0,-262,64,22);c.fill();c.new_path();c.move_to(-70,0);c.curve_to(-70,-130,70,-130,70,0);c.close_path();c.fill()
    elif n=='azucar':
        for i in range(22):q=random.Random(i+3);X=q.uniform(-170,170);Y=-q.uniform(0,1)*(120*(1-abs(X)/190));shade(c,lambda c:rr(c,X-20,Y-34,40,34,7),X,Y-17,20,17,(1,1,1),lw=7,p=7,gloss=False)
    elif n=='corte': # la tierra cortada por la mitad: se ve lo que hay abajo del pasto. y = altura del pasto
        c.set_source_rgb(.45,.27,.15);c.rectangle(-700,0,1400,1400);c.fill();c.set_source_rgb(.34,.18,.11);c.rectangle(-700,760,1400,700);c.fill()
        for i in range(26):q=random.Random(i+50);c.set_source_rgba(.75,.58,.42,.8);ell(c,q.uniform(-520,520),q.uniform(70,900),q.uniform(8,20),q.uniform(6,14));c.fill()
        def m(c):rr(c,-505,150,1010,560,150)
        shade(c,m,0,430,505,280,(.24,.12,.09),lw=18,p=13,gloss=False)
        for sd in(-1,1):
            for w,co in((120,INK),(92,(.24,.12,.09))):c.set_source_rgb(*co);c.set_line_width(w);c.move_to(sd*380,20);c.curve_to(sd*360,80,sd*300,110,sd*300,190);c.stroke()
        c.set_source_rgb(*INK);c.rectangle(-700,-24,1400,60);c.fill();c.set_source_rgb(.30,.72,.30);c.rectangle(-700,-12,1400,36);c.fill()
        for i in range(30):x_=-540+i*37;c.move_to(x_,-10);c.line_to(x_+10,-46-10*(i%3));c.line_to(x_+22,-10);c.set_source_rgb(.24,.62,.26);c.fill()
    elif n=='tuneles':
        L=((-600,-420,1200,-420),(-600,60,1200,60),(-300,-420,-120,60),(260,-420,380,60),(-40,60,60,560),(-600,560,1200,560))
        for w,co in((190,INK),(160,(.20,.09,.08)),(120,(.30,.14,.10))):
            c.set_source_rgb(*co);c.set_line_width(w);c.set_line_cap(C.LINE_CAP_ROUND)
            for a,b,d,e in L:c.move_to(a,b);c.curve_to((a+d)/2-60,b+20,(a+d)/2+60,e-20,d,e);c.stroke()
    c.restore()
TINTES=dict(rojo=(.93,.16,.16),verde=(.16,.72,.30),azul=(.15,.42,.95),morado=(.58,.22,.85),negro=(.20,.17,.30),blanco=(1,1,1),amarillo=(1,.80,.10),naranja=(1,.50,.10),cafe=(.52,.32,.16))
def tinta_(c,rgb,k):
    """pinta de otro color SOLO al personaje que se acaba de dibujar en el grupo (el animal que cambia de color)"""
    g=c.pop_group();c.save();c.push_group();c.set_source(g);c.paint()
    if max(rgb)<.4:c.set_operator(C.OPERATOR_MULTIPLY);c.set_source_rgb(*[min(1,v*1.7) for v in rgb]);c.paint_with_alpha(k)
    elif min(rgb)>.9:c.set_operator(C.OPERATOR_HSL_SATURATION);c.set_source_rgb(.5,.5,.5);c.paint_with_alpha(k);c.set_operator(C.OPERATOR_SOFT_LIGHT);c.set_source_rgb(1,1,1);c.paint_with_alpha(k)
    else:c.set_operator(C.OPERATOR_HSL_COLOR);c.set_source_rgb(*rgb);c.paint_with_alpha(k)
    c.set_operator(C.OPERATOR_DEST_IN);c.set_source(g);c.paint();c.pop_group_to_source();c.paint();c.restore()
ABRE_P=dict(quietas=.42,jalan=.55,abiertas=1.0,cerradas=.13,ola=.6,picos=.2)
def pielcerca(c,p,ox,oy,oz):
    """lupa grande con la piel de cerca: bolsitas de tinta con sus musculitos, que se abren y se cierran de verdad (Oscar: «no se ven las bolsitas de lo que habla»)"""
    T,u,m=p['T'],p['u'],p['modo'];k=pop(min(1,p['t0']/.3)) if p['t0']<.3 else 1;R=385*k;X,Y=540,955
    if R<20:return
    q=ease(u/.45);ab=ABRE_P.get(p['m0'],.4)+(ABRE_P.get(m,.4)-ABRE_P.get(p['m0'],.4))*q
    # rayo que sale del animal: se entiende que es SU piel
    c.save();c.new_path();c.move_to(ox,oy-30*oz);c.line_to(X-R*.72,Y+R*.70);c.line_to(X+R*.72,Y+R*.70);c.close_path();c.set_source_rgba(1,1,1,.42);c.fill();c.restore()
    c.save();c.new_path();c.arc(X,Y,R+20,0,2*pi);c.set_source_rgb(*INK);c.fill();c.arc(X,Y,R+8,0,2*pi);c.set_source_rgb(*GOLD);c.fill();c.arc(X,Y,R-10,0,2*pi);c.set_source_rgb(*INK);c.fill();c.new_path();c.arc(X,Y,R-18,0,2*pi);c.clip()
    c.set_source_rgb(.97,.85,.90);c.paint();c.translate(X,Y);c.scale(k*1.45,k*1.45)
    if m=='picos' or p['m0']=='picos':
        h=q if m=='picos' else 1-q
        for r in range(6):
            for i in range(-3,4):
                x=i*150+(75 if r%2 else 0);y=-300+r*140;H=(20+135*h)*(1+.08*sin(T*7+i+r));c.new_path();c.move_to(x-74,y+50);c.curve_to(x-40,y+40,x-20,y+50-H,x,y+45-H);c.curve_to(x+20,y+50-H,x+40,y+40,x+74,y+50);c.close_path();c.set_source_rgb(.72,.38,.86);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(9);c.stroke()
        c.restore();return
    COL=[(.45,.16,.62),(.86,.22,.20),(.55,.30,.12),(.93,.55,.08)];N=0
    for r in range(-2,3):
        for i in range(-2,3):
            x=i*205+(102 if r%2 else 0);y=r*178;N+=1;a=ab
            if m=='ola':a=.18+.82*(.5+.5*sin(T*5-(x+y)*.008))
            if m=='jalan':a+=.05*sin(T*22+N)
            rr=20+72*a;tr=ease(u/.4) if m=='jalan' else (1 if a>.5 else .45)
            # musculitos: tiras rosas que jalan hacia afuera
            for j in range(8):
                an=j*pi/4+.2+r*.3;L=98
                for w,co in((21,INK),(12,(.98,.45,.50))):
                    c.new_path();n=9
                    for z in range(n+1):d=rr*.8+(L-rr*.8)*z/n;of=(1-tr)*5*sin(z*1.5+T*3);c.line_to(x+cos(an)*d-sin(an)*of,y+sin(an)*d+cos(an)*of)
                    c.set_source_rgb(*co);c.set_line_width(w);c.set_line_cap(C.LINE_CAP_ROUND);c.stroke()
                if m=='jalan':
                    f=.5+.5*sin(T*9);d=92+16*f;c.save();c.translate(x+cos(an)*d,y+sin(an)*d);c.rotate(an);c.new_path();c.move_to(16,0);c.line_to(-8,-13);c.line_to(-8,13);c.close_path();c.set_source_rgb(*LIME);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(5);c.stroke();c.restore()
            co=COL[(i*3+r*5)%4];c.new_path();c.arc(x,y,rr,0,2*pi);c.set_source_rgb(*co);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(10);c.stroke()
            c.new_path();c.arc(x-rr*.36,y-rr*.40,rr*.20,0,2*pi);c.set_source_rgba(1,1,1,.75);c.fill()
            if rr>36:
                for sd in(-1,1):c.new_path();c.arc(x+sd*rr*.27,y,rr*.17,0,2*pi);c.set_source_rgb(1,1,1);c.fill();c.new_path();c.arc(x+sd*rr*.27,y+2,rr*.09,0,2*pi);c.set_source_rgb(*INK);c.fill()
    c.restore()
def persona_(c,o,z,T,bo,op,lk):
    """persona de cuerpo entero que camina, carga, parpadea o se tapa los oídos"""
    actor=G['actor'];c.save();c.translate(o.x,o.y+300*z);c.rotate(o.rot);c.translate(0,-300*z);lv=getattr(o,'lleva',None);tp=getattr(o,'tapa',False);d=1 if o.der else -1
    actor(c,o.a,0,0,z*o.ky,T,'camina' if o.anda and o.mood=='ok' else o.mood,bo,op,lk,sx=o.kx,anda=o.anda,sem=o.i)
    pb=getattr(o,'parp',0)
    if lv:
        X,Y=d*(210+10*sin(T*5))*z,(-30+16*sin(T*5))*z
        for w,k in((62*z,INK),(42*z,(1,.78,.12) if o.a=='ninio' else (.9,.7,.5))):c.set_source_rgb(*k);c.set_line_width(w);c.set_line_cap(C.LINE_CAP_ROUND);c.move_to(d*62*z,-20*z);c.line_to(X,Y);c.stroke()
        actor(c,lv[0],X+d*lv[1]*90,Y-lv[1]*200,lv[1]*pop(lv[2]/.25),T,cara=False,rot=.10*sin(T*5))
    if tp:
        for sd in(-1,1):tapon(c,sd*120*z,60*z,sd*88*z,-175*z,z)
    c.restore()
def tapon(c,x0,y0,x,y,z):
    for w,k in((52*z,INK),(32*z,(.20,.18,.34))):c.set_source_rgb(*k);c.set_line_width(w);c.set_line_cap(C.LINE_CAP_ROUND);c.move_to(x0,y0);c.line_to(x,y);c.stroke()
    shade(c,lambda c:ell(c,x,y,44*z,44*z),x,y,44*z,44*z,(1,1,1),lw=10*z,p=9,dark=.3,gloss=False)
def flecha(c,x,y,k):
    if k>0:c.save();c.translate(x,y);c.rotate(-pi/2);c.scale(k*.8,k*.8);c.new_path();[c.line_to(*p) for p in((-120,0),(-20,-95),(-20,-40),(110,-40),(110,40),(-20,40),(-20,95))];c.close_path();c.set_line_join(C.LINE_JOIN_ROUND);c.set_source_rgb(*LIME);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(15);c.stroke();c.restore()
def brillo(c,x,y,r,T,k):
    c.save();c.translate(x,y);c.rotate(T*.5)
    for i in range(12):a=i*pi/6;c.set_source_rgba(1,.90,.35,.75*k);c.new_path();c.move_to(cos(a-.10)*r*.6,sin(a-.10)*r*.6);c.line_to(cos(a)*r*(1.35+.12*sin(T*8+i)),sin(a)*r*(1.35+.12*sin(T*8+i)));c.line_to(cos(a+.10)*r*.6,sin(a+.10)*r*.6);c.close_path();c.fill()
    c.restore()
def chorro(c,x0,y0,x1,y1,w,T):
    if w<3 or abs(x1-x0)<20:return
    n=16
    for gr,col in((26,INK),(0,(.42,.80,1)),(-w*.55,(.88,.98,1))):
        ww=w+gr
        if ww<=2:continue
        up=[];dn=[]
        for i in range(n+1):u=i/n;X=x0+(x1-x0)*u;a=(.35+.65*u)*ww*(1+.18*sin(u*16-T*40));up.append((X,y0-a+9*sin(u*9-T*30)));dn.append((X,y0+a+9*sin(u*9-T*30)))
        c.new_path();c.move_to(*up[0]);[c.line_to(*p) for p in up[1:]];d=1 if x1>x0 else -1;c.curve_to(x1+d*ww*1.3,y0-ww*.6,x1+d*ww*1.3,y0+ww*.6,*dn[-1]);[c.line_to(*p) for p in dn[::-1]];c.close_path();c.set_source_rgb(*col);c.fill()
    for i in range(9):u=(T*2.4+i*.17)%1;X=x0+(x1-x0)*u;Y=y0+(-1 if i%2 else 1)*(w*(.8+.8*u));c.set_source_rgb(.80,.95,1);ell(c,X,Y,11,11);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(5);c.stroke()
