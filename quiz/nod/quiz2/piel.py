# Pasa cualquier dibujo de la Fábrica de Piezas (SVG plano) a la textura del nicho: contorno de tinta, degradado, puntitos y brillo.
import io,numpy as np,cv2,json,functools,cairosvg,os
from lib import C,INK
T=640;M=40;L=T+2*M
PZ=json.load(open('piezas.json')) if os.path.exists('piezas.json') else {}
def rgba(svg,t=T):
    b=cairosvg.svg2png(bytestring=('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 32 32">'+svg+'</svg>').encode(),output_width=t,output_height=t)
    return cv2.cvtColor(cv2.imdecode(np.frombuffer(b,np.uint8),cv2.IMREAD_UNCHANGED),cv2.COLOR_BGRA2RGBA)
def piel(im,p=15):
    im=cv2.copyMakeBorder(im,M,M,M,M,cv2.BORDER_CONSTANT,value=(0,0,0,0));a=im[...,3].astype(np.float32)/255;rgb=im[...,:3].copy();ink=np.array(INK)*255
    # lo que queda bajo lo transparente toma el color vecino, para que no salga un filo negro
    m=(a>.5).astype(np.uint8);rgb=cv2.inpaint(rgb,cv2.dilate(1-m,np.ones((3,3),np.uint8))*cv2.dilate(m,np.ones((9,9),np.uint8)),3,cv2.INPAINT_TELEA)
    h=cv2.cvtColor(rgb,cv2.COLOR_RGB2HSV).astype(np.float32);h[...,1]=np.clip(h[...,1]*1.18+6*(h[...,1]>25),0,255);h[...,2]=np.clip(h[...,2]*1.04+4,0,255);rgb=cv2.cvtColor(h.astype(np.uint8),cv2.COLOR_HSV2RGB).astype(np.float32)
    ys,xs=np.where(a>.5);x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max();cx,cy,rx,ry=(x0+x1)/2,(y0+y1)/2,max(40,(x1-x0)/2),max(40,(y1-y0)/2)
    Y,X=np.mgrid[0:L,0:L].astype(np.float32);u=(X-cx)/rx;v=(Y-cy)/ry;f=u*.62+v*.78
    luz=np.clip(-f*.30,0,.26)[...,None];som=np.clip((f-.05)*.42,0,.40)[...,None];rgb=rgb*(1-luz)+255*luz;rgb=rgb*(1-som)+ink*som
    # puntitos: más grandes hacia la sombra
    fila=np.floor(Y/(p*.866));px=(X-(fila%2)*p/2)%p-p/2;py=Y%(p*.866)-p*.433;r=np.clip(f-.05,0,1)*p*.60;d=np.clip(r-np.sqrt(px*px+py*py)+.5,0,1)*(r>.9);rgb=rgb*(1-d[...,None]*.52)+ink*d[...,None]*.52
    # líneas de tinta donde cambia el color, como dibujo entintado
    q=cv2.bilateralFilter(im[...,:3],9,45,9);e=np.zeros((L,L),np.uint8)
    for k in range(3):e|=cv2.Canny(q[...,k],42,95)
    e[cv2.erode(m,np.ones((9,9),np.uint8))==0]=0;n,lab,st,_=cv2.connectedComponentsWithStats(e,connectivity=8)
    for i in range(1,n):
        if st[i,cv2.CC_STAT_AREA]<36:e[lab==i]=0
    e=cv2.GaussianBlur(cv2.dilate(e,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5))),(3,3),0).astype(np.float32)/255;rgb=rgb*(1-e[...,None]*.92)+ink*e[...,None]*.92
    # contorno grueso
    o=cv2.GaussianBlur(cv2.dilate((a*255).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(23,23))),(5,5),0).astype(np.float32)/255
    al=a[...,None];out=rgb*al+ink*(1-al)
    # brillo
    s=np.zeros((L,L),np.float32);g=(int(cx-rx*.42),int(cy-ry*.52))
    cv2.ellipse(s,g,(int(max(9,rx*.17)),int(max(5,ry*.07))),-34,0,360,1,-1,cv2.LINE_AA);cv2.circle(s,(int(g[0]+rx*.26),int(g[1]-ry*.14)),int(max(4,rx*.045)),1,-1,cv2.LINE_AA);s*=cv2.erode(m,np.ones((13,13),np.uint8))*.8;out=out*(1-s[...,None])+255*s[...,None]
    A=np.clip(o,0,1);r=np.dstack([out[...,2]*A,out[...,1]*A,out[...,0]*A,A*255]).clip(0,255).astype(np.uint8)
    return r,(cx-L/2,cy-L/2,rx,ry),m
@functools.lru_cache(120)
def pieza(n):
    r,caja,m=piel(rgba(PZ[n]));buf=np.ascontiguousarray(r);s=C.ImageSurface.create_for_data(memoryview(bytearray(buf.tobytes())),C.FORMAT_ARGB32,L,L,L*4)
    # dónde cabe la cara: el punto con más espacio alrededor, un poco arriba del centro
    d=cv2.distanceTransform(m,cv2.DIST_L2,5);Y=np.arange(L)[:,None];cy=caja[1]+L/2;pt=d*(1-.18*np.abs(Y-(cy-caja[3]*.05))/caja[3]);j=int(pt.argmax());y,x=divmod(j,L)
    return s,caja,(x-L/2,y-L/2,float(d[y,x]))
