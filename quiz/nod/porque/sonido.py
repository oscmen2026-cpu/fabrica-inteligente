# prepara: acomoda la voz y sus tiempos. mezcla: música, efectos de cada escena y voz.
import sys,json,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly
if sys.argv[1]=='prepara':
    P=json.load(open('plan.json'));T=json.load(open('tiempos.json'));v,sr=sf.read('voz.wav');v=v.mean(1) if v.ndim>1 else v
    # los cortes entre frases se ponen en el silencio de verdad: así no se come el principio ni el final de una palabra
    h=int(.02*sr);E=np.array([np.sqrt(np.mean(v[i:i+h]**2)) for i in range(0,len(v)-h,h)]);U=max(.004,np.percentile(E,92)*.07)
    for i in range(1,len(T)):
        p0,p1=int(max(T[i-1]['a']+.4,T[i-1]['b']-.6)/.02),int(min(T[i]['b']-.4,T[i]['a']+.8)/.02);mj=(0,0);c0=None
        for q in range(p0,min(p1,len(E))+1):
            if q<min(p1,len(E)) and E[q]<U:c0=q if c0 is None else c0
            elif c0 is not None:mj=max(mj,(q-c0,c0));c0=None
        if mj[0]>=6:T[i-1]['b']=mj[1]*.02+.03;T[i]['a']=(mj[1]+mj[0])*.02-.03;T[i]['w']=[max(T[i]['a'],q) for q in T[i]['w']]
    # Oscar, 30/12/2026: «lo dice rápido la narración». Se mide a cuántas letras por segundo habla y, si corre, se frena sin cambiarle el tono
    META=15.6;va=sum(len(x['txt']) for x in T)/max(1,sum(x['b']-x['a'] for x in T));K=max(.80,min(1,META/va))
    if K<.985:
        import subprocess;sf.write('voz1.wav',v,sr);subprocess.run(['ffmpeg','-y','-loglevel','error','-i','voz1.wav','-af',f'atempo={K:.4f}','voz1b.wav'],check=True);v,sr=sf.read('voz1b.wav');T=[dict(x,a=x['a']/K,b=x['b']/K,w=[q/K for q in x['w']]) for x in T]
    print(f'habla a {va:.1f} letras por segundo, se deja en {va*K:.1f}')
    out=[np.zeros(int(.10*sr))];t=.10;M=[]
    # se recortan los silencios largos entre frases, para que no se sienta lento
    for i,(f,x) in enumerate(zip(P['frases'],T)):
        a=max(0,x['a']-.05) if i==0 else max(T[i-1]['b']+.02,x['a']-.06);b=min(len(v)/sr,(x['b']+.10) if i+1==len(T) else min(x['b']+.12,(x['b']+T[i+1]['a'])/2+.02));
        if i+1==len(T):b=min(len(v)/sr,x['b']+.45)
        seg=v[int(a*sr):int(b*sr)].copy();n=min(len(seg)//2,int(.008*sr));seg[:n]*=np.linspace(0,1,n);seg[-n:]*=np.linspace(1,0,n);M.append(dict(k=f['k'],txt=f['txt'],a=round(t+x['a']-a,3),b=round(t+x['b']-a,3),w=[round(t+max(0,q-a),3) for q in x['w']]));pz=.42 if f['txt'].rstrip()[-1:] in '?…' or '…' in f['txt'][-4:] else .28;out+=[seg,np.zeros(int(pz*sr))];t+=len(seg)/sr+pz
    sf.write('voz2.wav',np.concatenate(out),sr);json.dump(M,open('puck.json','w'),ensure_ascii=False);json.dump([[m['k'],m['txt'],m['a'],m['b']] for m in M],open('es_MX-claude-high.json','w'),ensure_ascii=False);print('voz',round(t,1));sys.exit()
sys.argv=sys.argv[:1]
import comic as X;V=X.V
sr=44100;N=int(V.END*sr);t=np.arange(N)/sr;R=np.random.default_rng(X.SEM)
v,s0=sf.read('voz2.wav');v=resample_poly(v,147,80)[:N];v=np.pad(v,(0,N-len(v)));v=sosfilt(butter(2,80,'hp',fs=sr,output='sos'),v);v=v/np.sqrt(np.mean(v[abs(v)>.02]**2))*.16
mus=np.zeros(N+sr*2);fx=np.zeros(N+sr*2)
def add(b,T,x):
    i=int(max(0,T)*sr);n=min(len(x),len(b)-i)
    if n>0:b[i:i+n]+=x[:n]
def pluck(f,d=.5,k=9):q=np.arange(int(d*sr))/sr;return (np.sin(2*np.pi*f*q)+.35*np.sin(2*np.pi*f*4*q)*np.exp(-q*30))*np.exp(-q*k)*np.minimum(1,q*400)
m=lambda n:440*2**((n-69)/12)
SX=X.SEM%4;beat=60/(112+SX*3);CH=[[(57,60,64),(53,57,60),(60,64,67),(55,59,62)],[(60,64,67),(57,60,64),(53,57,60),(55,59,62)],[(57,60,64),(60,64,67),(55,59,62),(53,57,60)],[(50,53,57),(58,62,65),(53,57,60),(60,64,67)]][SX];pat=[[0,2,1,2,0,1,2,1],[0,1,2,1,2,1,0,2],[2,1,0,1,2,0,1,2],[0,2,0,1,2,1,2,0]][SX];b=0
while b*beat<V.END-.6:
    c=CH[int(b//4)%4];T=b*beat
    if b%2==0:add(mus,T,pluck(m(c[0]-24 if c[0]>54 else c[0]-12),.7,5)*.5)
    for j in(0,.5):add(mus,T+j*beat,pluck(m(c[pat[int(b*2+j*2)%8]]+12),.35,11)*.26)
    if b%2==1:q=np.arange(int(.09*sr))/sr;add(mus,T,R.normal(size=len(q))*np.exp(-q*55)*.07)
    b+=1
bp=lambda a,z,x:sosfilt(butter(2,[a,z],'bp',fs=sr,output='sos'),x)
def whoosh(d=.32):q=np.linspace(0,1,int(d*sr));return bp(500,3500,R.normal(size=len(q)))*np.sin(np.pi*q)**2*.45
def popf(f=520):q=np.arange(int(.14*sr))/sr;return np.sin(2*np.pi*(f*q+f*1.6*q*q))*np.exp(-q*26)*.5
def splat():q=np.arange(int(.3*sr))/sr;return bp(150,1800,R.normal(size=len(q)))*np.exp(-q*17)*.9+np.sin(2*np.pi*(150*q-120*q*q))*np.exp(-q*13)*.6
def ding(f=1300):q=np.arange(int(.5*sr))/sr;return (np.sin(2*np.pi*f*q)+.5*np.sin(2*np.pi*f*1.5*q))*np.exp(-q*9)*.25
def crac(z=1):
    q=np.arange(int(.45*sr))/sr;x=np.zeros_like(q)
    for d0,g in((0,1),(.035,.8),(.06,.9),(.11,.5)):i=int(d0*sr);n=len(q)-i;x[i:]+=g*R.normal(size=n)*np.exp(-q[:n]*95)
    return (x*.55+np.sin(2*np.pi*(95*q-60*q*q))*np.exp(-q*12)*.9)*.95*z
def ruge(d):q=np.arange(int(d*sr))/sr;return bp(35,160,R.normal(size=len(q)))*np.sin(np.pi*q/d)**.6*2.2
def baja():q=np.arange(int(.5*sr))/sr;return np.sin(2*np.pi*(520*q-420*q*q))*np.exp(-q*4)*.32
def sube(d):q=np.arange(int(d*sr))/sr;return np.sin(2*np.pi*(260*q+300*q*q/d))*.13*np.minimum(1,(d-q)*20)*(.6+.4*np.sign(np.sin(2*np.pi*14*q)))
def pasos(d,T0):
    for i in range(int(d/.22)):add(fx,T0+.1+i*.22,popf(190+30*(i%2))*.45)
def fanfarria(g):
    for k,mm in enumerate((67,72,76,79,84)):add(fx,g+k*.085,pluck(m(mm),.9,4)*.55)
    for mm in(60,72,76,79):add(fx,g+.46,pluck(m(mm),.9,3.2)*.38)
for x in V.ST[1:-1]:add(fx,x,whoosh())
for i in range(len(X.P['frases'])):
    for s,a,d,h in X.tomas(i):
        T=V.ST[i]+a;H=T+h;k=s['tipo']
        if a>0:add(fx,T-.05,whoosh(.22))
        if k=='golpe':add(fx,T+.42,crac());add(fx,T+.43,splat())
        elif k=='actua':
            for p in s['pasos']:
                t0=T+p['t'];vb_=p.get('hace')
                if vb_ in('entra','camina'):pasos(float(p.get('dura',.7)),t0)
                elif vb_ in('cierra','dispara'):add(fx,t0,crac(1.1));add(fx,t0,splat())
                elif vb_=='truena':[add(fx,t0+j*.37,crac(.45)) for j in range(max(1,int(min(d-p['t'],2.6)/.37)))]
                elif vb_=='chorro':add(fx,t0,whoosh(1.0)*1.5);add(fx,t0,splat())
                elif vb_ in('golpea','empuja','aplasta'):add(fx,t0+.15,splat());add(fx,t0,ruge(.8)*.6)
                elif vb_=='explota':add(fx,t0,crac(1.3));add(fx,t0+.08,ding(1700))
                elif vb_=='cae':add(fx,t0,baja());add(fx,t0+.5,splat())
                elif vb_ in('marea','tambalea','gira'):add(fx,t0,baja()*.7)
                elif vb_ in('abre','aparece','nace','crece','infla','carga'):add(fx,t0,popf(520))
                elif vb_ in('acerca','aleja','lanza','huye','vuela'):add(fx,t0,whoosh(.35))
                elif vb_ in('salta','asusta','rie','brinca'):add(fx,t0,popf(700))
                elif vb_ in('brilla','corona','mide','letrero'):add(fx,t0,ding(1300)*.7)
                elif vb_ in('quema','tiembla','traba'):add(fx,t0,ruge(.9)*.5)
                elif vb_=='ejercito' and p.get('choca'):
                    if p.get('lado')=='izq':add(fx,t0,ruge(1.4)*.45);[add(fx,t0+.45+j*.31,(crac(.5) if j%2 else splat())*.75) for j in range(max(1,int(min(d-p['t'],4)/.31)-1))]
                elif vb_=='ejercito':pasos(min(1.4,max(.3,d-p['t'])),t0)
                elif vb_=='olor':add(fx,t0,whoosh(.5)*.7)
                elif vb_ in('pon','cosa') and p['t']>.3:add(fx,t0,popf(620))
                elif vb_=='termometro':add(fx,t0,sube(float(p.get('dura',.9))))
        elif k=='ataque':q=max(.9,min(h if h>.6 else d*.45,d-.7));pasos(q*.6,T);add(fx,T+q-.02,crac(1.2));add(fx,T+q,ruge(.9)*.8);add(fx,T+q+.35,baja()*.8)
        elif k=='colapsa':q=max(1.0,min(h if h>.7 else d*.5,d-.8));add(fx,T+.1,sube(q*.7));add(fx,T+q-.02,crac(1.3));add(fx,T+q+.1,ding(1700))
        elif k=='rompe':q=max(.35,min(h,d-.8));add(fx,T,ruge(q+.1)*.7);add(fx,T+q,crac(1.2));add(fx,T+q+.05,popf())
        elif k=='transforma':q=max(.7,min(h,d-.7));add(fx,T+q-.02,splat()*.7);add(fx,T+q+.1,ding(1500))
        elif k=='aparece':add(fx,T+.10,splat()*.6);[add(fx,T+.35+j*.18,popf(480+90*j)) for j in range(len(s['con'][:3]))]
        elif k in('persigue','viaja'):pasos(min(d,2.6),T);add(fx,T+.05,whoosh(.4))
        elif k in('carrera','cuenta'):add(fx,T+.3,sube(max(.7,min(1.6,d*.45))));add(fx,T+.35+max(.7,min(1.7,d*.45)),ding(1400))
        elif k=='medidor':(add(fx,T+.3,baja()) if (s.get('vb') or 0)<(s.get('va') or 0) else add(fx,T+.3,sube(max(.9,min(1.8,d*.5)))));add(fx,T+.3+max(.9,min(2,d*.5)),splat()*.5)
        elif k in('compara','habla','cientifico','fecha'):add(fx,T+.2,popf());add(fx,T+.42,popf(620))
        elif k=='muchos':[add(fx,T+.05+j*.085,popf(420+(j*53)%260)*.5) for j in range(13)]
        elif k=='lupa':add(fx,T+.25,whoosh(.4));add(fx,T+.7,ding(1200))
        elif k=='no':add(fx,H,crac(.7));add(fx,H,baja())
        elif k=='aprieta':add(fx,T+.3,splat()*.8);add(fx,T+.2,ruge(min(1.8,d))*.4)
        elif k=='pregunta':[add(fx,T+.15+j*.13,popf(400+80*j)*.7) for j in range(4)]
        elif k=='escala':add(fx,T+.2,ruge(1.1)*.8);add(fx,T+.5,popf(700))
        elif k=='multitud':[add(fx,T+j*.09,popf(360+60*j)*.6) for j in range(5)]
        elif k=='final':fanfarria(T+.25)
        if s.get('grito') and k not in('golpe','rompe','ataque','colapsa'):add(fx,H,popf(600));add(fx,H,splat()*.5)
        elif s.get('letrero') and k!='final':add(fx,H+.1,ding(1100)*.6)
env=np.convolve(abs(v),np.ones(4410)/4410,'same');duck=1-.45*np.clip(env/.06,0,1);out=v+mus[:N]*.16*duck+fx[:N]*.34;out*=np.minimum(1,(V.END-t)/.18);sf.write('mix.wav',np.clip(out,-1,1),sr)
