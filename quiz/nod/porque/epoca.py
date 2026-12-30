# GENTE DE OTRAS ÉPOCAS Y OFICIOS: cuerpo entero propio, cada quien distinto (Oscar, 28/12/2026: en el quiz de Biblia todos salían iguales y con ropa de hoy)
from base import *
B_=dict(piel=(.84,.62,.44),ropa=(.72,.50,.30),faja=(.45,.24,.14),pelo=(.20,.12,.09),corte='corto',barba=0,gorro='',manto=None,larga=True,palo='',ancho=1.0,alto=1.0,ella=False)
def _d(**k):return dict(B_,**k)
EPOCA={
'profeta':_d(ropa=(.88,.80,.64),faja=(.60,.22,.16),pelo=(.93,.93,.95),corte='largo',barba=3,manto=(.62,.34,.20),palo='vara'),
'pastor':_d(ropa=(.42,.60,.34),faja=(.86,.72,.42),pelo=(.32,.19,.11),corte='corto',barba=1,gorro='panuelo',gcol=(.94,.90,.80),palo='cayado'),
'viajero':_d(ropa=(.20,.46,.66),faja=(.90,.62,.22),pelo=(.12,.08,.07),corte='corto',barba=2,manto=(.86,.36,.20)),
'joven':_d(ropa=(.95,.70,.22),faja=(.55,.26,.14),pelo=(.38,.21,.10),corte='rizos',larga=False,alto=.93),
'forzudo':_d(piel=(.76,.52,.34),ropa=(.78,.26,.18),faja=(.95,.78,.30),pelo=(.16,.09,.07),corte='melena',barba=1,larga=False,ancho=1.38),
'sacerdote':_d(ropa=(.95,.95,.98),faja=(.92,.70,.18),pelo=(.55,.55,.60),corte='corto',barba=2,manto=(.20,.32,.72),gorro='mitra',gcol=(.92,.70,.18)),
'rey-antiguo':_d(ropa=(.58,.16,.44),faja=(.96,.78,.22),pelo=(.30,.17,.10),corte='largo',barba=2,manto=(.80,.14,.18),gorro=''),
'reina-antigua':_d(piel=(.80,.56,.38),ropa=(.12,.60,.58),faja=(.96,.78,.22),pelo=(.08,.06,.08),corte='largo',gorro='',ella=True),
'mujer-antigua':_d(ropa=(.80,.36,.42),faja=(.95,.84,.56),pelo=(.22,.12,.09),corte='largo',gorro='velo',gcol=(.96,.90,.78),ella=True),
'anciana-antigua':_d(ropa=(.44,.38,.62),faja=(.80,.74,.60),pelo=(.88,.88,.90),corte='largo',gorro='velo',gcol=(.55,.48,.72),ella=True,alto=.90),
'soldado-romano':_d(ropa=(.76,.16,.16),faja=(.80,.60,.22),gorro='casco',gcol=(.90,.68,.24),larga=False,peto=(.78,.80,.86),manto=(.70,.10,.12)),
'faraon':_d(piel=(.70,.46,.29),ropa=(.97,.95,.90),faja=(.96,.74,.18),gorro='nemes',gcol=(.96,.74,.18),barba=4,larga=False,ancho=1.08),
'egipcio':_d(piel=(.66,.43,.27),ropa=(.97,.95,.90),faja=(.16,.52,.72),pelo=(.06,.05,.07),corte='melena',larga=False),
'griego':_d(ropa=(.96,.96,.98),faja=(.24,.46,.82),pelo=(.70,.70,.74),corte='rizos',barba=2,manto=(.24,.46,.82)),
'caballero':_d(ropa=(.30,.42,.74),faja=(.50,.30,.16),gorro='yelmo',gcol=(.74,.78,.86),larga=False,peto=(.74,.78,.86)),
'vikingo':_d(piel=(.96,.78,.66),ropa=(.46,.34,.24),faja=(.24,.16,.12),pelo=(.92,.55,.18),corte='largo',barba=3,gorro='casco',gcol=(.62,.65,.72),larga=False,ancho=1.2),
'pirata':_d(ropa=(.92,.92,.95),faja=(.80,.16,.18),pelo=(.12,.08,.08),corte='largo',barba=1,gorro='panuelo',gcol=(.80,.16,.18),larga=False,manto=(.16,.18,.30)),
'indigena-antiguo':_d(piel=(.66,.42,.27),ropa=(.96,.94,.88),faja=(.86,.24,.20),pelo=(.07,.05,.07),corte='melena',gorro='penacho',gcol=(.10,.62,.44),larga=False),
'futbolista':_d(ropa=(.14,.62,.34),faja=(.97,.97,1),pelo=(.12,.08,.08),larga=False,moderno=True),
'chef':_d(piel=(.93,.72,.56),ropa=(.97,.97,1),faja=(.86,.20,.22),pelo=(.25,.15,.10),bigote=True,barba=0,gorro='chef',gcol=(1,1,1),larga=False,moderno=True),
}
def L_(c,p,w,col):
    for ww,k in((w+20,INK),(w,col)):
        c.new_path();c.set_source_rgb(*k);c.set_line_width(ww);c.set_line_cap(C.LINE_CAP_ROUND);c.set_line_join(C.LINE_JOIN_ROUND);c.move_to(*p[0]);[c.line_to(*q) for q in p[1:]];c.stroke()
def osc(k,f=.72):return tuple(x*f for x in k)
def poli(c,p):c.new_path();[c.line_to(*q) for q in p];c.close_path()
def cuerpo(c,a,T,mood='ok',m='son',o=0,look=(0,0),anda=False,brazo=None):
    """centrado, unos 600 de alto: pies en +290, cabeza en -165"""
    g=EPOCA[a];k=g['ancho'];P=g['piel'];R=g['ropa'];w=T*8;an=sin(w)*(1 if anda else 0);re=sin(T*3)*4;c.save();c.translate(0,290);c.scale(1,g['alto']);c.translate(0,-290+(-abs(cos(w))*10 if anda else 0))
    if g['manto']:shade(c,lambda c:poli(c,((-92*k,-70),(92*k,-70),(138*k+an*16,232),(-138*k+an*16,232))),0,80,130*k,160,osc(g['manto'],.86),lw=10,p=11,dark=.4,gloss=False)
    if g['corte'] in('largo','melena'):shade(c,lambda c:rr(c,-104,-250,208,212 if g['corte']=='largo' else 168,70),0,-150,104,110,osc(g['pelo'],.85),lw=10,p=10,gloss=False)
    lar=g['larga']
    for sd in(-1,1): # piernas y sandalias
        q=an*sd*46;L_(c,((sd*36*k,150),(sd*40*k+q,262)),40,P if not lar else P);shade(c,lambda c:ell(c,sd*42*k+q+(14 if look[0]>=0 else -14),278,46,20),sd*42*k+q,278,46,20,(.30,.18,.12) if not g.get('moderno') else (.12,.12,.16),lw=9,p=8,gloss=False)
        if not lar and not g.get('moderno'):c.set_source_rgb(.30,.18,.12);c.set_line_width(9);[(c.move_to(sd*38*k+q*z-20,y),c.line_to(sd*38*k+q*z+20,y+8),c.stroke()) for y,z in((222,.7),(244,.85))]
    baja=246 if lar else 176;an2=an*12
    shade(c,lambda c:poli(c,((-70*k,-82),(70*k,-82),(96*k,40),((118 if lar else 104)*k+an2,baja),((-118 if lar else -104)*k+an2,baja),(-96*k,40))),0,70,110*k,170,R,lw=11,p=13,dark=.42,gloss=False)
    c.set_source_rgba(*osc(R,.66),.8);c.set_line_width(7)
    for q in(-52,0,52):c.move_to(q*k*.8,78);c.line_to(q*k+an2,baja-14);c.stroke()
    if g.get('peto'):shade(c,lambda c:rr(c,-76*k,-84,152*k,124,26),0,-20,76*k,64,g['peto'],lw=10,p=10,dark=.35);c.set_source_rgb(*INK);c.set_line_width(6);[(c.move_to(-60*k,y),c.line_to(60*k,y),c.stroke()) for y in(-44,-12)]
    c.save();rr(c,-98*k,36,196*k,34,12);c.set_source_rgb(*g['faja']);c.fill_preserve();c.set_source_rgb(*INK);c.set_line_width(9);c.stroke();c.restore()
    # brazos: cuelgan, se mueven al caminar y se alzan al gritar, reír o asustarse
    al={'susto':-1,'feliz':-.55,'enojo':.1}.get(mood,0)*(1 if not anda else .3)
    for sd in(-1,1):
        sw=an*sd*-40;hx=sd*(134*k+12)+sw;hy=62+re
        if al:hx=sd*(150*k+8*sin(T*9));hy=62+al*(170+16*sin(T*9+sd))
        if g['palo'] and sd==1:
            hx=138*k;hy=20+re
            if g['palo']=='vara':L_(c,((hx+16,-190),(hx+20,284)),17,(.55,.34,.18))
            else:L_(c,((hx+16,284),(hx+14,-150),(hx+24,-196),(hx+56,-204),(hx+72,-176)),17,(.55,.34,.18))
        ex=sd*(100*k+18);ey=(-10+hy)/2-8;L_(c,((sd*66*k,-56),(ex,ey)),44,R if not g.get('peto') else osc(R,1));L_(c,((ex,ey),(hx,hy)),30,P);shade(c,lambda c:ell(c,hx,hy,25,25),hx,hy,25,25,P,lw=9,p=7,gloss=False)
    # cabeza
    hx,hy=look[0]*5,-165+re*.5;c.translate(hx,hy);c.rotate(.03*sin(T*2.4)+an*.03);shade(c,lambda c:rr(c,-24,60,48,46,10),0,80,24,24,osc(P,.86),lw=8,p=8,gloss=False)
    for sd in(-1,1):
        if g['gorro'] not in('velo','nemes','yelmo'):shade(c,lambda c:ell(c,sd*92,6,20,24),sd*92,6,20,24,P,lw=8,p=7,gloss=False)
    shade(c,lambda c:ell(c,0,0,92,98),0,0,92,98,P,lw=10,p=12,gloss=False)
    H=g['pelo'];bb=g['barba']
    if bb in(1,2,3):
        l=(0,96,128,176)[bb];c.new_path();c.move_to(-91,4);c.curve_to(-96,70,-60,l,0,l);c.curve_to(60,l,96,70,91,4);c.curve_to(70,44,44,34,0,32);c.curve_to(-44,34,-70,44,-91,4);c.close_path();pp=c.copy_path();shade(c,lambda c:(c.new_path(),c.append_path(pp)),0,60,92,80,H,lw=9,p=9,dark=.3,gloss=False)
    elif bb==4:shade(c,lambda c:rr(c,-13,88,26,58,10),0,116,13,30,(.16,.36,.72),lw=8,p=7,gloss=False)
    mb=abs(sin(T*1.3))<.035;eyes(c,look[0]*8,-14,36,27,look[0],look[1],mood if not mb else 'feliz',T,0)
    if g['ella']:
        c.set_source_rgb(*INK);c.set_line_width(6)
        for sd in(-1,1):c.move_to(sd*62+look[0]*8,-30);c.line_to(sd*80+look[0]*8,-42);c.stroke()
        for sd in(-1,1):c.set_source_rgba(1,.35,.40,.35);ell(c,sd*56,30,16,11);c.fill()
    if g.get('bigote'):c.set_source_rgb(*H);c.set_line_width(17);c.set_line_cap(C.LINE_CAP_ROUND);c.move_to(-40,36);c.curve_to(-20,20,-6,24,0,30);c.curve_to(6,24,20,20,40,36);c.stroke()
    mouth(c,look[0]*8,54 if bb else 48,30,m,o)
    G=g['gorro'];gc=g.get('gcol')
    if G in('','panuelo','corona','mitra','chef','penacho') and g['corte']:
        if g['corte']=='rizos':
            for i in range(9):q=pi+i*pi/8;shade(c,lambda c:ell(c,88*cos(q),-20+82*sin(q),30,28),88*cos(q),-20+82*sin(q),30,28,H,lw=8,p=8,gloss=False)
        c.new_path();c.move_to(-94,4);c.curve_to(-108,-128,108,-128,94,4);c.curve_to(76,-40,50,-62,14,-60);c.curve_to(-30,-56,-70,-46,-94,4);c.close_path();q_=c.copy_path();shade(c,lambda c:(c.new_path(),c.append_path(q_)),0,-60,94,50,H,lw=9,p=9,dark=.3,gloss=False)
    S=lambda f,x,y,a_,b_,co,**z:shade(c,f,x,y,a_,b_,co,lw=9,p=9,dark=.32,**z)
    if G=='panuelo':S(lambda c:(c.new_path(),c.move_to(-98,-26),c.curve_to(-92,-132,92,-132,98,-26),c.curve_to(40,-52,-40,-52,-98,-26),c.close_path()),0,-76,98,46,gc,gloss=False);S(lambda c:poli(c,((-94,-34),(-140,20+6*sin(T*5)),(-112,40),(-82,-10))),-110,0,30,40,gc,gloss=False)
    elif G=='velo':
        c.new_path();c.move_to(-86,96);c.curve_to(-138,40,-126,-124,0,-124);c.curve_to(126,-124,138,40,86,96);c.line_to(74,70);c.curve_to(100,10,84,-66,0,-70);c.curve_to(-84,-66,-100,10,-74,70);c.close_path();q_=c.copy_path();S(lambda c:(c.new_path(),c.append_path(q_)),0,-20,130,110,gc,gloss=False)
    elif G=='corona':S(lambda c:poli(c,((-74,-66),(-86,-146),(-44,-108),(0,-162),(44,-108),(86,-146),(74,-66))),0,-108,80,46,gc);[S(lambda c:ell(c,x,-82,9,9),x,-82,9,9,(.88,.16,.22),gloss=False) for x in(-40,0,40)]
    elif G=='mitra':S(lambda c:poli(c,((-76,-58),(-70,-128),(0,-176),(70,-128),(76,-58))),0,-110,76,60,(.97,.97,1),gloss=False);S(lambda c:rr(c,-82,-80,164,28,8),0,-66,82,14,gc,gloss=False)
    elif G=='casco':
        S(lambda c:poli(c,((-14,-112),(-60,-168),(0,-184),(60,-168),(14,-112))),0,-150,60,36,(.82,.14,.16),gloss=False) if a=='soldado-romano' else [S(lambda c:poli(c,((sd*76,-60),(sd*142,-96),(sd*140,-160),(sd*108,-112),(sd*66,-92))),sd*110,-110,36,50,(.94,.90,.78),gloss=False) for sd in(-1,1)]
        S(lambda c:(c.new_path(),c.move_to(-102,-24),c.curve_to(-100,-138,100,-138,102,-24),c.line_to(76,-36),c.curve_to(40,-52,-40,-52,-76,-36),c.close_path()),0,-76,100,50,gc)
        if a=='soldado-romano':[S(lambda c:rr(c,sd*88-14,-34,28,82,12),sd*88,6,14,40,gc,gloss=False) for sd in(-1,1)]
    elif G=='yelmo':
        S(lambda c:(c.new_path(),c.move_to(-104,70),c.curve_to(-116,-140,116,-140,104,70),c.line_to(74,74),c.line_to(78,-36),c.line_to(-78,-36),c.line_to(-74,74),c.close_path()),0,-40,106,100,gc);S(lambda c:poli(c,((0,-112),(-24,-190),(50+10*sin(T*4),-200),(20,-120))),10,-160,36,44,(.86,.16,.20),gloss=False)
    elif G=='nemes':
        c.new_path();c.move_to(-96,-40);c.curve_to(-80,-132,80,-132,96,-40);c.line_to(134,104);c.line_to(84,104);c.curve_to(94,40,96,-10,74,-44);c.curve_to(30,-58,-30,-58,-74,-44);c.curve_to(-96,-10,-94,40,-84,104);c.line_to(-134,104);c.close_path();q_=c.copy_path();S(lambda c:(c.new_path(),c.append_path(q_)),0,-10,130,110,gc,gloss=False);c.save();c.append_path(q_);c.clip();c.set_source_rgba(.14,.32,.70,.9);c.set_line_width(12);[(c.move_to(-150,y),c.line_to(150,y),c.stroke()) for y in range(-6,110,30)];c.restore();S(lambda c:ell(c,0,-82,12,20),0,-82,12,20,(.14,.62,.72),gloss=False)
    elif G=='chef':[S(lambda c:ell(c,x,-146,46,40),x,-146,46,40,gc,gloss=False) for x in(-48,48,0)];S(lambda c:rr(c,-72,-124,144,58,10),0,-94,72,30,gc,gloss=False)
    elif G=='penacho':
        for i in range(-3,4):q=-pi/2+i*.30;S(lambda c:(c.save(),c.translate(110*cos(q),-30+110*sin(q)),c.rotate(q+pi/2),c.new_path(),ell(c,0,-34,20,62),c.restore()),130*cos(q),-50+130*sin(q),30,60,((.10,.62,.44),(.88,.24,.20),(.96,.76,.20))[abs(i)%3],gloss=False)
        S(lambda c:rr(c,-94,-72,188,32,10),0,-56,94,16,(.96,.76,.20),gloss=False)
    c.restore()
