# SONIDO: junta las voces, pone música y efectos hechos por programa. Uso: python3 sonido.py carpeta salida.wav
import json,sys,os,subprocess,numpy as np
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
D=sys.argv[1];J=json.load(open(D+'/sonido.json'));SR=44100;TOT=J['total'];N=int(TOT*SR);r=np.random.default_rng(int(TOT*1000)%9999);X=np.zeros(N+SR*4);M=np.zeros(N+SR*4);V=np.zeros(N+SR*4)
fl=lambda x,f,t:sosfilt(butter(2,f,t,fs=SR,output='sos'),x);ti=lambda d:np.arange(int(d*SR))/SR;hz=lambda m:440*2**((m-69)/12)
def pon(B,t,s,v):
    i=int(max(0,t)*SR);n=min(len(s),len(B)-i)
    if n>0:B[i:i+n]+=s[:n]*v
for i,v in enumerate(J['voces']):
    raw=subprocess.run(['ffmpeg','-loglevel','error','-i',D+'/audio/v%d.wav'%i,'-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout;y=np.frombuffer(raw,np.int16)/32768
    if not len(y):continue
    f=y[abs(y)>.01];y=y/(np.sqrt(np.mean(f**2))+1e-9)*(.1 if v['q']=='n' else .112) if len(f) else y
    pon(V,v['t'],y,1)
def cuerda(m,d,a=.7):t=ti(d);f=hz(m);return fl(sum(np.sin(2*np.pi*f*k*(1+q)*t+r.uniform(0,6))/k**1.5 for k in range(1,6) for q in(-.003,.0025)),1800,'low')*np.clip(np.minimum(t/a,(d-t)/a),0,1)*.2
def pizz(m):t=ti(.5);f=hz(m);return sum(np.sin(2*np.pi*f*k*t)/k**1.2*np.exp(-t*(7+k*3)) for k in range(1,6))*np.minimum(1,t*600)
def bajo(m):t=ti(.7);return np.sin(2*np.pi*hz(m)*t)*np.exp(-t*5)*np.minimum(1,t*300)
tr=int(r.integers(-3,4));bt=.29+r.uniform(0,.035);SC={'n':[(45,(57,60,64)),(45,(57,60,65)),(43,(55,59,62)),(40,(56,59,64))],'o':[(33,(57,60,63)),(32,(56,59,63)),(33,(57,60,64)),(29,(57,60,65))],'f':[(48,(60,64,67)),(43,(59,62,67)),(45,(60,64,69)),(41,(60,65,69))]}
A=J['animo'];k=0;t=0
while t<J['final']:
    m='n'
    for a,q in A:
        if a<=t+.05:m=q
    b,ac=SC[m][(k//8)%4]
    if k%4==0:pon(M,t,bajo(b+tr),.24)
    if k%2:
        for n in ac:pon(M,t,pizz(n+tr+(12 if m=='f' else 0)),.045 if m!='o' else .026)
    if m!='o' and k%8 in(0,3,6):pon(M,t,pizz(ac[(k//3)%3]+12+tr),.06)
    if m=='o' and k%8==0:
        for n in(b+12,b+19,b+24):pon(M,t,cuerda(n+tr,8*bt+.5),.14)
    k+=1;t+=bt
nr=lambda q:r.normal(size=len(q))
def E(s,t,g):
    if s=='zum':q=ti(.3);pon(X,t-.18,fl(nr(q),[500,4500],'band')*np.sin(np.pi*q/.3)**2,.2*g)
    elif s=='golpe':q=ti(.5);pon(X,t,np.sin(2*np.pi*(62*q+4*(1-np.exp(-q*25))))*np.exp(-q*9)+.25*fl(nr(q),900,'low')*np.exp(-q*16),.55*g)
    elif s=='sello':q=ti(.6);pon(X,t,np.sin(2*np.pi*(52*q+5*(1-np.exp(-q*22))))*np.exp(-q*7)+.4*fl(nr(q),1600,'low')*np.exp(-q*24),.8*g)
    elif s=='pop':q=ti(.12);pon(X,t,np.sin(2*np.pi*(380*q+1500*q*q))*np.exp(-q*28),.28*g)
    elif s=='tic':q=ti(.03);pon(X,t,np.sin(2*np.pi*1500*q)*np.exp(-q*130),.16*g)
    elif s=='papel':q=ti(.32);pon(X,t,fl(nr(q),[1800,8000],'band')*np.sin(np.pi*q/.32)*(.5+.5*np.sign(np.sin(2*np.pi*23*q))),.16*g)
    elif s=='billete':
        for i in range(7):q=ti(.05);pon(X,t+i*.055,fl(nr(q),[1500,7000],'band')*np.exp(-q*60),.2*g)
    elif s=='moneda':
        q=ti(.9)
        for f,a in((2637,1),(3951,.6),(5274,.35),(6100,.2)):pon(X,t,np.sin(2*np.pi*f*q)*np.exp(-q*(5+f/1500)),.2*a*g)
    elif s=='paso':q=ti(.16);pon(X,t,fl(nr(q),[90,900],'band')*np.exp(-q*32),.3*g)
    elif s=='pasos':
        for i in range(24):q=ti(.05);pon(X,t+r.uniform(0,1.6),fl(nr(q),[300,2500],'band')*np.exp(-q*90),.14*g)
    elif s=='metal':
        q=ti(.6)
        for k in(1,2.76,5.4):pon(X,t,np.sin(2*np.pi*420*k*q)*np.exp(-q*(8+k*2)),.2*g/k)
    elif s=='campana':
        q=ti(2)
        for k,a in((1,1),(2,.6),(2.4,.45),(3,.25),(4.5,.15)):pon(X,t,np.sin(2*np.pi*392*k*q)*np.exp(-q*(1.8+k*.6)),.16*a*g)
    elif s=='sorpresa':
        for i,n in enumerate((76,83)):q=ti(.35);pon(X,t+i*.07,np.sin(2*np.pi*hz(n)*q)*np.exp(-q*9),.13*g)
    elif s=='gente':q=ti(.9);pon(X,t,fl(nr(q),[500,2600],'band')*np.sin(np.pi*q/.9)**.7*(.7+.3*np.sin(2*np.pi*7*q)),.12*g)
    elif s=='final':
        for n in(48,60,64,67,72):pon(M,t,pizz(n),.16);pon(M,t,cuerda(n,TOT-t+.2,.12),.2)
for t,s,g in J['efectos']:E(s,t,g)
X=X[:N];M=M[:N];V=V[:N];R=np.zeros(N)
for d,q in((.031,.22),(.053,.18),(.089,.14),(.14,.09)):i=int(d*SR);R[i:]+=(M+X)[:-i]*q
e=fl(abs(V),5,'low').clip(0);v=np.arange(N)/SR;F=(M+R*.5)*(1-.5*np.clip(e/.03,0,1))+X*(1-.35*np.clip(e/.03,0,1))
o=np.tanh(V*2.3+F*1.15)*np.minimum(1,(TOT-v)/.5);wavfile.write(sys.argv[2],SR,(np.clip(o,-1,1)*32000).astype(np.int16));print('sonido',round(TOT,1))
