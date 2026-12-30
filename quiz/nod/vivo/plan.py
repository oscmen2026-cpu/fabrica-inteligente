# tiempos: con las voces si ya están (audio/vN.wav); si no, calculados
import json,os,wave,sys
Q=json.load(open('quiz.json'));L=[];V=[];E=[];t=0.0;k=0
def dur(i,x):
    f='audio/v%d.wav'%i
    if os.path.exists(f): w=wave.open(f);return w.getnframes()/w.getframerate()
    return max(1.0,len(x)*.062)
def di(x,t,q='n'):
    global k;d=dur(k,x);V.append({'t':round(t,3),'q':q});k+=1;return t+d
t=di(Q['gancho'],0.05)+.02 if Q['gancho'] else 0.0
for n,q in enumerate(Q['preguntas']):
    a=0 if n==0 else t;p=di(q['voz'],t+(.02 if n==0 else .05));c=p+.1;r=c+3.0
    for i in range(3):E.append([round(c+i,2),'tic',2.2]);E.append([round(c+i+.5,2),'tic',1.0])
    E.append([round(r,2),'campana',1]);E.append([round(a,2),'zum',.9]);b=max(di(q['resp'],r+.05)+.15,r+1.5)
    L.append('\t'.join(['Q','%.3f'%a,'%.3f'%c,'%.3f'%r,'%.3f'%b,q['esc'],q['preg'],*q['op'],str(q['ok']),q['ex']]));t=b
    if q['esc']=='libre':
        L.append('F\t'+q.get('fondo',''))
        for e in q['cosas']:L.append('E\t'+'\t'.join('%s=%s'%(k,str(v).replace('\t',' ').replace('\n',' ')) for k,v in e.items() if v not in(None,'')))
ci=t;fin=di(Q['cierre'],t+.1)+1.1
E.append([round(ci,2),'sorpresa',.7])
open('plan.txt','w').write('\n'.join(['FIN\t%.3f\t%.3f'%(fin,ci),'AVISO\t'+Q['aviso'],*L])+'\n')
json.dump({'total':fin,'final':ci,'animo':[[0,'f']],'voces':V,'efectos':E},open('sonido.json','w'))
json.dump([*([Q['gancho']] if Q['gancho'] else []),*[x for q in Q['preguntas'] for x in (q['voz'],q['resp'])],Q['cierre']],open('frases.json','w'),ensure_ascii=False)
print('dura',round(fin,1))
