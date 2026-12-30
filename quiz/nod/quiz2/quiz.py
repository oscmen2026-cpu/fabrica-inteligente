# EL QUIZ (formato acordado con Oscar el 27 y 28/12/2026): empieza con la pregunta en el segundo 0, sin portada ni presentador; arriba una mini escena que ACTÚA la pregunta; abajo la pregunta y 3 opciones.
import json,sys,os,wave,math,subprocess
ar=sys.argv[1:];sys.argv=['x'];Q=json.load(open('quiz.json'));FR=[x for q in Q['preguntas'] for x in(q['voz'],q['resp'])]+[Q['cierre']]
if ar and ar[0]=='frases':json.dump(FR,open('frases.json','w'),ensure_ascii=False);sys.exit()
# el motor de dibujo lee un plan al abrirse: se le da uno vacío
json.dump({'titulo':Q.get('tema','Quiz'),'letrero':'','frases':[{'k':'f','txt':'x','claves':[],'tomas':[{'tipo':'aparece','lugar':'azul','a':'buho'}]}]},open('plan.json','w'));json.dump([{'k':'f','txt':'x','a':0,'b':3,'w':[0]}],open('puck.json','w'));json.dump([['f','x',0,3]],open('es_MX-claude-high.json','w'))
import comic as X,actua as AC
from base import *
import random
AC.ALTO.update(grito=1010,letrero=1700,termo=90,techo=906);LG='Luckiest Guy'
def dur(i):
    f=f'audio/v{i}.wav'
    if os.path.exists(f):w=wave.open(f);return w.getnframes()/w.getframerate()
    return max(1.0,len(FR[i])*.060)
P=[];t=0.0;VO=[]
def di(i,t0):VO.append((i,t0));return t0+dur(i)
for n,q in enumerate(Q['preguntas']):
    a=t;v0=a+(.02 if n==0 else .06);p=di(2*n,v0);c=p+.12;r=c+3.0;b=max(di(2*n+1,r+.08)+.25,r+1.7);pal=q['voz'].split();tot=sum(len(x)+1.5 for x in pal);ac=0;W_=[]
    for x in pal:W_.append((X.nz(x),v0-a+ac/tot*(p-v0)));ac+=len(x)+1.5
    e=q['escena'];ps=[];ant=0
    for z in e.get('pasos',[]):
        z=dict(z)
        if 'tf' in z:ps.append(z);continue
        en=X.nz(z.get('en',''));h=[u for w,u in W_ if en and w==en];z['t']=h[0] if h else(z['t'] if z.get('t') is not None else ant+.45);ant=z['t'];ps.append(z)
    for z in ps: # los tiempos de las actuaciones van en partes de lo que dura la pregunta
        if 'tf' in z:z['t']=z.pop('tf')*(r-a)
        if 'df' in z:z['dura']=max(.18,z.pop('df')*(r-a))
    for i,z in enumerate(e.get('respuesta',[])):z=dict(z);z['t']=r-a+.04+(z.pop('d') if 'd' in z else i*.30);z.pop('en',None);ps.append(z)
    P.append(dict(q,a=a,c=c-a,r=r-a,b=b,s=X.limpia(dict(tipo='actua',lugar=e.get('lugar'),actores=e.get('actores',[]),pasos=ps))));t=b
FI=t;END=di(len(FR)-1,FI+.1)+1.2;NQ=len(P)
COL=[('1467d8','3b8ff2'),('6a35c4','8b57e0'),('ee7410','ff9430'),('0f9c86','22bba2'),('2f9e3a','48b854'),('4a2a96','6440ba'),('d42e3c','ec5058'),('d6307c','ee5298')]
@functools.lru_cache(None)
def fondo(i):
    a,b=COL[i%8];s=surf(W,H);c=C.Context(s);c.set_source_rgb(*hx(a));c.paint();c.set_source_rgb(*hx(b))
    for k in range(12):q=k*pi/6+.13;c.move_to(540,1100);c.line_to(540+2200*cos(q),1100+2200*sin(q));c.line_to(540+2200*cos(q+pi/12),1100+2200*sin(q+pi/12));c.close_path();c.fill()
    dots(c,0,0,W,H,lambda x,y:cl(hypot(x-540,y-1100)/1500)*.9,hx(a),.55,20);s.flush();return s
def ancho(c,s,sz):c.select_font_face(LG);c.set_font_size(sz);return c.text_extents(s)[4]
def t_(c,s,x,y,sz,col=(1,1,1),ol=None,lw=0,an=.5,k=1):
    if k<=0:return
    c.save();c.translate(x,y);c.scale(k,k);c.select_font_face(LG);c.set_font_size(sz);w=c.text_extents(s)[4];c.move_to(-w*an,sz*.34);c.text_path(s);c.set_line_join(C.LINE_JOIN_ROUND)
    if ol:c.set_source_rgb(*ol);c.set_line_width(lw);c.stroke_preserve()
    c.set_source_rgb(*col);c.fill();c.restore()
def cab(c,s,sz,mx):w=ancho(c,s,sz);return sz if w<=mx else sz*mx/w
@functools.lru_cache(None)
def renglones(s,mx=1000,alto=205):
    c=C.Context(surf(4,4));pal=s.upper().split();mejor=None
    for n in(1,2,3):
        # reparte en n renglones lo más parejo posible
        L=[''];meta=sum(len(p)+1 for p in pal)/n
        for p in pal:
            if len(L)<n and L[-1] and len(L[-1])+len(p)/2>meta:L.append('')
            L[-1]=(L[-1]+' '+p).strip()
        sz=min(86,alto/len(L)*.92,*(86*mx/max(1,ancho(c,l,86)) for l in L))
        if mejor is None or sz>mejor[1]+1:mejor=(L,sz)
    return mejor
def caja(c,x,y,w,h,r,col,lw=8):rr(c,x,y,w,h,r);c.set_source_rgb(*col);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(lw);c.stroke()
BY,BH_=176,800;Z=1000/1080
def escena(c,s,k,d,T):
    c.save();rr(c,40,BY,1000,BH_,34);c.clip();c.translate(40,BY);c.scale(Z,Z);c.translate(0,-(1770-BH_/Z));B(c,s['lugar'],1.03+.02*sin(T*.4),10*sin(T*.5),0);X.actua(c,s,k,d,T,99);c.restore();rr(c,40,BY,1000,BH_,34);c.set_source_rgb(*INK);c.set_line_width(13);c.stroke()
def cabecera(c,n,T):
    for i in range(NQ):
        x=40+i*1000/NQ;w=1000/NQ-10;rr(c,x,44,w,13,6);c.set_source_rgba(1,1,1,.35);c.fill();q=cl((T-P[i]['a'])/(P[i]['b']-P[i]['a']))
        if q>0:rr(c,x,44,max(13,w*q),13,6);c.set_source_rgb(1,.87,.20);c.fill()
    caja(c,40,78,770,76,20,INK,0.1);t_(c,Q['aviso'],425,117,cab(c,Q['aviso'],44,720),(1,.87,.20));caja(c,830,78,210,76,20,(1,1,1));t_(c,f'{min(n+1,NQ)}/{NQ}',935,117,54,INK)
LET=((.90,.18,.24),(.12,.48,.88),(.98,.58,.12))
def cuadro(T):
    s=surf(W,H);c=C.Context(s)
    if T<FI:
        n=max(i for i in range(NQ) if P[i]['a']<=T+1e-6);p=P[n];k=T-p['a'];d=p['b']-p['a'];u=k-p['r'];c.set_source_surface(fondo(n),0,0);c.paint();cabecera(c,n,T);escena(c,p['s'],k,d,T)
        if p['c']<=k<p['r']: # cuenta de 3 segundos
            r=p['r']-k;m=math.ceil(r);x,y=945,268;c.set_source_rgb(1,1,1);ell(c,x,y,70,70);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(8);c.stroke();c.set_line_width(15);c.set_source_rgb(*((.13,.78,.36) if m>1 else (.92,.20,.24)));c.arc(x,y,52,-pi/2,-pi/2+2*pi*r/3);c.stroke();t_(c,str(m),x,y,70,INK,k=1+.18*max(0,1-(m-r)*5))
        L,sz=renglones(p['preg']);y0=1100-(len(L)-1)*sz*.53
        for i,l in enumerate(L):t_(c,l,540,y0+i*sz*1.06,sz,(1,1,1),INK,sz*.24,k=1 if n==0 else pop(k/.2))
        for i,o in enumerate(p['op']):
            q=1 if n==0 else ease((k-.10-i*.07)/.22);x=70+(1-q)*1100;y=1236+i*138;ok=i==p['ok'];g=u>=0;col=(1,1,1) if not g else ((.13,.77,.36) if ok else (.72,.75,.80));z=1+.05*math.exp(-u*6)*sin(u*26) if g and ok else 1
            c.save();c.translate(x+470,y+56);c.scale(z,z);c.translate(-470,-56);caja(c,0,0,940,114,26,col);ell(c,64,57,38,38);c.set_source_rgb(*(LET[i] if not g or ok else (.52,.55,.60)));c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(6);c.stroke();t_(c,'ABC'[i],64,58,48);o_=o.upper();t_(c,o_,128,58,cab(c,o_,64,690 if ok else 780),INK if not g else ((1,1,1) if ok else (.45,.48,.54)),an=0)
            if g and ok:c.set_source_rgb(1,1,1);c.set_line_width(16);c.set_line_cap(C.LINE_CAP_ROUND);c.set_line_join(C.LINE_JOIN_ROUND);w=ease(u/.2);c.move_to(836,58);c.line_to(860,82);c.line_to(860+44*w,82-50*w);c.stroke()
            c.restore()
        if u>.12 and p.get('ex'):
            e=pop((u-.12)/.2);c.save();c.translate(540,1712);c.scale(e,e);caja(c,-470,-54,940,108,26,(1,.91,.50));x_=p['ex'].upper();t_(c,x_,0,2,cab(c,x_,50,880),INK);c.restore()
        if 0<=u<.10:c.set_source_rgba(1,1,1,.45*(1-u/.1));c.paint()
    else:
        k=T-FI;c.set_source_surface(fondo(NQ),0,0);c.paint();cabecera(c,NQ,T);fin=X.limpia(dict(tipo='actua',lugar='escenario',actores=[dict(id='buho',x=.5,tam='medio',y='piso')],pasos=[dict(hace='rie',quien=0,t=.1),dict(hace='salta',quien=0,t=.5),dict(hace='brilla',quien=0,t=.4)]));escena(c,fin,k,3,T);t_(c,'¿CUÁNTAS',540,1130,150,(1,1,1),INK,36,k=pop(k/.22));t_(c,'ACERTASTE?',540,1290,150,(1,.87,.20),INK,36,k=pop((k-.12)/.22));e=pop((k-.5)/.25)
        if e>0:c.save();c.translate(540,1500);c.scale(e*(1+.03*sin(T*8)),e*(1+.03*sin(T*8)));caja(c,-430,-74,860,148,40,(1,1,1),11);t_(c,'COMENTA TU NÚMERO',0,4,82,INK);c.restore()
        confeti(c,k-.1) if k>.1 else None
    return s
def sonido():
    import numpy as np,soundfile as sf
    from scipy.signal import butter,sosfilt,resample_poly
    sr=44100;N=int(END*sr);R=np.random.default_rng(3);fx=np.zeros(N+3*sr);mu=np.zeros(N+3*sr);v=np.zeros(N+3*sr);tt=lambda d:np.arange(int(d*sr))/sr
    def add(b,T,x):i=int(max(0,T)*sr);n=min(len(x),len(b)-i);b[i:i+n]+=x[:n] if n>0 else 0
    for i,t0 in VO:
        if os.path.exists(f'audio/v{i}.wav'):
            x,s0=sf.read(f'audio/v{i}.wav');x=resample_poly(x,sr//100,s0//100);x=x/max(1e-6,np.sqrt(np.mean(x[abs(x)>.02]**2)) if (abs(x)>.02).any() else 1)*.17;add(v,t0,x)
    m=lambda n:440*2**((n-69)/12);pl=lambda f,d=.4,k=10:(np.sin(2*pi*f*tt(d))+.3*np.sin(4*pi*f*tt(d)))*np.exp(-tt(d)*k)*np.minimum(1,tt(d)*400)
    CH=[(57,60,64),(53,57,60),(60,64,67),(55,59,62)];bt=60/118
    for b in range(int(END/bt)):
        c=CH[(b//4)%4];add(mu,b*bt,pl(m(c[0]-12),.6,6)*.5) if b%2==0 else None;[add(mu,b*bt+j*bt/2,pl(m(c[(b*2+j)%3]+12),.3,12)*.25) for j in(0,1)]
    po=lambda f=520:np.sin(2*pi*(f*tt(.12)+f*8*tt(.12)**2))*np.exp(-tt(.12)*32)*.35;cr=lambda z=1:(R.normal(size=int(.4*sr))*np.exp(-tt(.4)*70)*.6+np.sin(2*pi*(95*tt(.4)-60*tt(.4)**2))*np.exp(-tt(.4)*12)*.9)*z;ba=lambda:np.sin(2*pi*(520*tt(.5)-420*tt(.5)**2))*np.exp(-tt(.5)*4)*.3;wh=lambda:sosfilt(butter(2,[500,3500],'bp',fs=sr,output='sos'),R.normal(size=int(.35*sr)))*np.sin(pi*tt(.35)/.35)**2*.5
    for p in P:
        a=p['a'];add(fx,a,wh())
        for i in range(3):add(fx,a+p['c']+i,pl(1150,.09,60)*.9);add(fx,a+p['c']+i+.5,pl(850,.07,70)*.5)
        for j,k in enumerate((76,79,84)):add(fx,a+p['r']+j*.07,pl(m(k),.6,6)*.55)
        for z in p['s']['pasos']:
            h=z['hace'];T=a+z['t'];x={'dispara':cr,'cierra':cr,'explota':cr,'golpea':cr,'truena':cr,'cae':ba,'marea':ba,'gira':ba,'tambalea':ba,'entra':wh,'huye':wh,'vuela':wh,'lanza':wh,'acerca':wh,'camina':wh,'chorro':wh}.get(h)
            if x:add(fx,T,x())
            elif h not in('mira','letrero'):add(fx,T,po())
    for j,k in enumerate((67,72,76,79,84)):add(fx,FI+.1+j*.085,pl(m(k),.9,4)*.5)
    v=v[:N];env=np.convolve(abs(v),np.ones(4410)/4410,'same');o=v+mu[:N]*.15*(1-.5*np.clip(env/.06,0,1))+fx[:N]*.24;o*=np.minimum(1,(END-np.arange(N)/sr)/.25);sf.write('mix.wav',np.clip(o,-1,1),sr)
if ar[0]=='still':[cuadro(float(x)).write_to_png(f'q_{float(x):06.2f}.png') for x in ar[1:]]
elif ar[0]=='info':json.dump(dict(total=END,preguntas=[dict(a=p['a'],c=p['c'],r=p['r'],b=p['b']) for p in P]),open('info.json','w'));print('dura',round(END,1))
elif ar[0]=='sonido':sonido()
else:
    n,N=int(ar[0]),int(ar[1]);K=round(END*30);a,b=K*n//N,K*(n+1)//N;pr=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','bgr0','-s',f'{W}x{H}','-r','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','19','-maxrate','9000k','-bufsize','14000k','-pix_fmt','yuv420p',f'part{n}.mp4'],stdin=subprocess.PIPE)
    for f in range(a,b):z=cuadro(f/30);z.flush();pr.stdin.write(bytes(z.get_data()))
    pr.stdin.close();assert pr.wait()==0
