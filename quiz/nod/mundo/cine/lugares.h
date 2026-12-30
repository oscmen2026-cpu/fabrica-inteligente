// ---- lugares: cuartos y exteriores que se arman por partes. Se dibujan una vez y se guardan
void piso(K k){forma([]{cairo_rectangle(c,-400,1134,1900,1200);},k,4);for(int i=-7;i<16;i++){M(540+(i-4.5)*120,1134);L(540+(i-4.5)*330,2300);linea(3,TINTA,.35);}for(int j=1;j<9;j++){double y=1134+j*j*13+j*12;for(int i=-5;i<9;i++)if((i+j)%2==0){M(540+(i-2)*200,y);L(540+(i-1)*200,y);linea(2.4,TINTA,.28);}}}
void palma(double x,double y,double e,K k){en(x,y,e,0,[=]{forma([]{M(-16,0);Q(-6,-150,-20,-300,-8,-430);L(12,-430);Q(6,-300,20,-150,20,0);Z;},h(0x9a6a3c),5,6,.76);for(int i=0;i<6;i++){double y=-60-i*62;M(-14,y);L(14,y-6);linea(3);}for(double a:{-2.7,-2.1,-1.1,-.5,.05,-3.2}){double X=cos(a)*210,Y=sin(a)*130;forma([=]{M(0,-430);Q(X*.4,-430+Y-50,X*.8,-430+Y-20,X,-430+Y+80);Q(X*.7,-430+Y+40,X*.35,-430+Y+20,0,-430);Z;},k,4.5);}});}
void arbol(double x,double y,double e,K k,int pino=0){en(x,y,e,0,[=]{forma([]{M(-20,0);L(-13,-170);L(13,-170);L(20,0);Z;},h(0x8a5530),5,4,.76);if(pino)for(int i=0;i<3;i++)forma([=]{M(-130+i*28,-110-i*105);L(0,-290-i*95);L(130-i*28,-110-i*105);Z;},k,5,16,.8);else forma([=]{M(-120,-150);Q(-190,-220,-130,-320,-70,-310);Q(-50,-400,60,-400,76,-320);Q(150,-320,180,-210,116,-156);Q(50,-120,-60,-120,-120,-150);Z;},k,5,24,.82);});}
void nube(double x,double y,double e,double a=1){en(x,y,e,0,[=]{set(h(0xffffff),a);for(auto q:vector<array<double,3>>{{-80,0,46},{-26,-26,62},{44,-14,54},{96,4,38}}){np();ov(q[0],q[1],q[2],q[2]*.72);cairo_fill(c);}});}
void casa(double x,double y,double W,double H,K k,K per,K tec,bool noche,int est,int sem){srand(sem);double t=y-H;K kk=noche?osc(k,.5):k,pp=noche?osc(per,.6):per,tt=noche?osc(tec,.55):tec;
 forma([=]{cairo_rectangle(c,x,t,W,H);},kk,5,x+W*.6,.86);
 if(est==1){forma([=]{M(x-8,t);L(x+W*.08,t-110);L(x+W*.92,t-110);L(x+W+8,t);Z;},tt,5,x+W*.6,.82);for(int i=0;i<2;i++)forma([=]{double a=x+W*(.22+.4*i);M(a,t-14);L(a,t-70);cairo_arc(c,a+W*.08,t-70,W*.08,PI,2*PI);L(a+W*.16,t-14);Z;},noche?h(0xffd93b):h(0xcfe9f7),4);}
 else if(est==2){for(int i=0;i<=5;i++)forma([=]{cairo_rectangle(c,x+i*W/6+W*.02,t-26,W*.1,28);},kk,4);}
 else if(est==3){forma([=]{cairo_rectangle(c,x-8,t-16,W+16,22);},osc(kk,1.1),4);}
 else forma([=]{M(x-18,t+4);L(x+W/2,t-H*.17);L(x+W+18,t+4);Z;},tt,5,x+W/2,.82);
 int f=max(1,(int)(H/230)),n=max(1,(int)(W/125));for(int j=0;j<f;j++)for(int i=0;i<n;i++){double w=W/n*.42,a=x+W/n*(i+.5)-w/2,b=t+46+j*(H-60)/f;if(j==f-1&&i==n/2)continue;bool lu=noche&&(i*3+j+sem)%3!=0;forma([=]{if(est==1){M(a,b+130);L(a,b+20);cairo_arc(c,a+w/2,b+20,w/2,PI,2*PI);L(a+w,b+130);Z;}else cairo_rectangle(c,a,b,w,130);},lu?h(0xffd93b):noche?h(0x2a2a6a):h(0x4a6fa8),4);M(a+w/2,b);L(a+w/2,b+130);linea(3);M(a,b+60);L(a+w,b+60);linea(3);if(est==0)for(int s:{0,1})forma([=]{cairo_rectangle(c,s?a+w:a-w*.36,b-4,w*.36,138);},pp,3.5);}
 double w=W/n*.56,a=x+W/n*(n/2+.5)-w/2;forma([=]{M(a,y);L(a,y-170);cairo_arc(c,a+w/2,y-170,w/2,PI,2*PI);L(a+w,y);Z;},osc(pp,.7),5,a+w*.6,.8);forma([=]{ov(a+w*.8,y-90,5,5);},h(0xffc21f),2);}
void cielo(bool n,int atar=0){auto*g=cairo_pattern_create_linear(0,-300,0,1000);K a=n?h(0x161244):atar?h(0xff8a4a):h(0x4fb4ee),b=n?h(0x5a3fb0):atar?h(0xffe08a):h(0xc9ecff);cairo_pattern_add_color_stop_rgb(g,0,a.r,a.g,a.b);cairo_pattern_add_color_stop_rgb(g,1,b.r,b.g,b.b);np();cairo_rectangle(c,-400,-400,1900,2700);cairo_set_source(c,g);cairo_fill(c);cairo_pattern_destroy(g);if(n){forma([]{ov(830,190,56,56);},h(0xfff6d0),5);for(int i=0;i<50;i++){set(h(0xffffff),.3+.6*R());np();ov(R()*1500-200,R()*700-200,2.4,2.4);cairo_fill(c);}}else{nube(180,170,1.1,.95);nube(820,300,.8,.9);nube(560,40,.7,.85);}}
void ventana(double x,double y,double W,double H,bool noche,int est){forma([=]{cairo_rectangle(c,x-14,y-14,W+28,H+28);},h(0xfff4d6),5);forma([=]{cairo_rectangle(c,x,y,W,H);},noche?h(0x1d2560):h(0x8fd6f5),4);cairo_save(c);np();cairo_rectangle(c,x,y,W,H);cairo_clip(c);if(noche){set(h(0xfff6d0));ov(x+W*.72,y+H*.2,26,26);cairo_fill(c);}for(int i=0;i<4;i++)forma([=]{double a=x+i*W/3.4-20,t=y+H*(.62+.07*(i%2));M(a,y+H+9);L(a,t);L(a+44,t-34);L(a+88,t);L(a+88,y+H+9);Z;},noche?h(0x3a3f9a):(i%2?h(0xff9d5a):h(0xf56f9c)),3.5);cairo_restore(c);M(x+W/2,y);L(x+W/2,y+H);linea(7);M(x,y+H*.4);L(x+W,y+H*.4);linea(6);
 for(int s:{-1,1})forma([=]{double a=s<0?x-70:x+W+70,b=s<0?x+16:x+W-16;M(a,y-30);L(b,y-30);Q(b,y+H*.4,(a+b)/2,y+H*.6,a+s*-8,y+H+30);L(a,y+H+30);Z;},est==1?h(0xe8323a):h(0x2bb3a3),5);forma([=]{rr(x-90,y-46,W+180,18,8);},h(0xffc21f),4);}
void cuadro_(double x,double y,double W,double H,int q){forma([=]{cairo_rectangle(c,x,y,W,H);},h(0xffc21f),6);forma([=]{cairo_rectangle(c,x+16,y+16,W-32,H-32);},q%3==0?h(0xc9ecff):q%3==1?h(0xffd9a0):h(0xd8c8ff),4);cairo_save(c);np();cairo_rectangle(c,x+18,y+18,W-36,H-36);cairo_clip(c);if(q%2)forma([=]{ov(x+W/2,y+H*.98,W*.3,H*.36);ov(x+W/2,y+H*.45,W*.14,H*.19);},h(0x7a55d8),4);else{forma([=]{M(x,y+H);L(x+W*.35,y+H*.4);L(x+W*.6,y+H*.75);L(x+W*.78,y+H*.5);L(x+W,y+H);Z;},h(0x5cc23a),4);}cairo_restore(c);}
void librero(double x,double y,double W,double H){forma([=]{cairo_rectangle(c,x,y,W,H);},h(0x8a4a20),6);K ks[]={h(0xe8323a),h(0x2f8fe0),h(0xffc21f),h(0x2fae5a),h(0x7a55d8),h(0xff8a3a)};int n=H/125;for(int j=0;j<n;j++){double b=y+14+j*(H-14)/n,hh=(H-14)/n-16;rect(x+12,b,W-24,hh,h(0x4a2412));double a=x+16;while(a<x+W-34){double w=16+R()*16,al=hh*(.65+.33*R());forma([=]{cairo_rectangle(c,a,b+hh-al,w,al);},ks[(int)(R()*5.99)],3);a+=w+1;}}}
void lampara(double x,double y0){M(x,-400);L(x,y0);linea(5);forma([=]{M(x-62,y0+56);Q(x-46,y0-6,x+46,y0-6,x+62,y0+56);Z;},h(0xffc21f),5,x+14,.82);luz(x,y0+60,330,h(0xffe9a0),.35);}
void candelabro(double x,double y){M(x,-400);L(x,y);linea(6);for(int s:{-2,-1,1,2}){np();M(x,y+30);Q(x+s*40,y+80,x+s*72,y+60,x+s*74,y+20);linea(13);np();M(x,y+30);Q(x+s*40,y+80,x+s*72,y+60,x+s*74,y+20);linea(6,h(0xffc21f));forma([=]{cairo_rectangle(c,x+s*74-8,y-16,16,36);},h(0xffffff),3.5);luz(x+s*74,y-26,70,h(0xffe9a0),.9);}forma([=]{ov(x,y+34,24,28);},h(0xffc21f),5);}
void columna(double x,K k){forma([=]{cairo_rectangle(c,x-46,-400,92,1534);},k,5,x+10,.84);for(int s:{-1,0,1}){M(x+s*22,-400);L(x+s*22,1060);linea(2.5,TINTA,.4);}forma([=]{cairo_rectangle(c,x-64,1064,128,72);},osc(k,1.05),5,x+16,.84);}
void barril(double x,double y,double e){en(x,y,e,0,[]{forma([]{M(-62,0);Q(-84,-80,-84,-80,-62,-164);L(62,-164);Q(84,-80,84,-80,62,0);Z;},h(0xc06a30),6,20,.82);for(int y:{-30,-134}){M(-72,y);Q(-20,y+10,20,y+10,72,y);linea(11,h(0x5a5f7a));}});}
void caja(double x,double y,double t){forma([=]{cairo_rectangle(c,x,y-t,t,t);},h(0xe09a4a),6,x+t*.6,.86);M(x,y-t);L(x+t,y);linea(4);np();cairo_rectangle(c,x+14,y-t+14,t-28,t-28);linea(4);}
struct INT{K p,z,s;int raya;vector<string> cosas;};
void interior(INT q,bool n){auto nn=[&](K k){return n?K{k.r*.42+.06,k.g*.36+.03,k.b*.55+.18}:k;};rect(-400,-400,1900,1600,nn(q.p));
 if(q.raya==1)for(int i=-3;i<13;i++){M(i*118,-400);L(i*118,1134);linea(2,TINTA,.2);}
 if(q.raya==2)for(int j=0;j<20;j++)for(int i=-4;i<15;i++){np();cairo_rectangle(c,i*110+(j%2)*55,-400+j*78,110,78);linea(2.6,TINTA,.28);}
 if(q.raya==3){for(int i=-4;i<16;i++){set(osc(nn(q.p),.9+.2*R()));np();cairo_rectangle(c,i*104,-400,104,1540);cairo_fill(c);M(i*104,-400);L(i*104,1140);linea(4,TINTA,.7);}}
 if(q.raya==4)for(int j=0;j<16;j++)for(int i=-3;i<12;i++){en(i*130+(j%2)*65,-300+j*100,1,.78,[=]{set(osc(nn(q.p),.88));np();cairo_rectangle(c,-14,-14,28,28);cairo_fill(c);});}
 if(q.raya!=3&&q.raya!=2){forma([=]{cairo_rectangle(c,-400,860,1900,276);},nn(q.z),4);for(int i=-3;i<9;i++)forma([=]{cairo_rectangle(c,i*180+16,892,148,206);},osc(nn(q.z),1.12),3,i*180+100,.88);}
 piso(nn(q.s));
 for(auto&t:q.cosas){auto v=parte(t,':');double x=v.size()>1?atof(v[1].c_str()):540,y=v.size()>2?atof(v[2].c_str()):0;string o=v[0];
  if(o=="ventana")ventana(x-115,250,230,430,n,(int)y);
  if(o=="cuadro")cuadro_(x-110,y?y:300,220,250,(int)x/7);
  if(o=="librero")librero(x-130,y?y:380,260,754-(y?y-380:0));
  if(o=="lampara")lampara(x,y?y:180);if(o=="candelabro")candelabro(x,y?y:200);if(o=="columna")columna(x,nn(h(0xfff4d6)));
  if(o=="puerta"){forma([=]{cairo_rectangle(c,x-116,520,232,616);},h(0xfff0c8),6);forma([=]{cairo_rectangle(c,x-98,540,196,596);},h(0xb8541e),5,x+10,.86);for(int j=0;j<2;j++)forma([=]{cairo_rectangle(c,x-70,570+j*280,140,240);},h(0xd06a2a),4);forma([=]{ov(x+76,850,10,10);},h(0xffc21f),4);}
  if(o=="cama"){forma([=]{rr(x-210,860,40,280,10);rr(x+170,930,40,210,10);},h(0xb8541e),6);forma([=]{rr(x-180,980,360,120,20);},h(0x2f8fe0),6,x+60,.86);forma([=]{rr(x-168,930,120,70,26);},h(0xffffff),5);}
  if(o=="estufa"){forma([=]{cairo_rectangle(c,x-130,850,260,288);},h(0xdfe6f2),6,x+40,.86);forma([=]{rr(x-90,930,180,130,12);},h(0x2a2a4a),5);luz(x,1000,90,h(0xff8a2a),.8);for(int i=0;i<4;i++)forma([=]{ov(x-90+i*60,888,14,14);},h(0xe8323a),4);dibujo("olla-de-comida",x,800,150);}
  if(o=="mostrador"){forma([=]{cairo_rectangle(c,-400,960,1900,178);},h(0xd06a2a),6);forma([=]{cairo_rectangle(c,-400,930,1900,40);},h(0xffd76a),6);}
  if(o=="estante"){for(int j=0;j<3;j++){double b=300+j*190;K ks[]={h(0xe8323a),h(0x2f8fe0),h(0xffc21f),h(0x2fae5a),h(0xf56fa8)};for(double a=x-190;a<x+170;a+=54){int k=(int)(R()*4.99);if(R()<.3)forma([=]{ov(a+24,b-34,22,32);},ks[k],4);else forma([=]{cairo_rectangle(c,a+4,b-40-R()*46,40,86);},ks[k],4);}forma([=]{cairo_rectangle(c,x-210,b,420,22);},h(0xa8602a),5);}}
  if(o=="pizarron"){forma([=]{rr(x-280,280,560,380,10);},h(0xa8602a),7);forma([=]{cairo_rectangle(c,x-256,304,512,332);},h(0x1f6a50),4);for(int i=0;i<5;i++){M(x-210,370+i*52);L(x-210+140+R()*260,370+i*52);linea(6,h(0xffffff),.65);}}
  if(o=="barrotes")barrotes(x-138,x+140,220,700);
  if(o=="bandera"&&v.size()>2)dibujo("bandera-"+v[2],x,430,330);
  if(o=="reloj"){forma([=]{ov(x,y?y:360,74,74);},h(0xffffff),8);M(x,y?y:360);L(x,(y?y:360)-46);linea(7);M(x,y?y:360);L(x+34,(y?y:360)+12);linea(7);}
  if(o=="chimenea"){forma([=]{cairo_rectangle(c,x-190,640,380,498);},h(0xd8604a),6);for(int j=0;j<8;j++)for(int i=0;i<5;i++){np();cairo_rectangle(c,x-190+i*76,640+j*62,76,62);linea(2.5,TINTA,.35);}forma([=]{M(x-116,1138);L(x-116,900);cairo_arc(c,x,900,116,PI,2*PI);L(x+116,1138);Z;},h(0x2a1420),6);luz(x,1060,230,h(0xff8a2a),.8);dibujo("fuego",x,1040,200);forma([=]{cairo_rectangle(c,x-220,610,440,38);},h(0xa8602a),6);}
  if(o=="maquina"){forma([=]{rr(x-170,560,340,578,20);},h(0x7f8fc0),7,x+50,.84);for(int i=0;i<3;i++)forma([=]{ov(x-90+i*90,660,30,30);},h(0xffffff),5);for(int i=0;i<3;i++){double a=-2.4+R()*1.6;M(x-90+i*90,660);L(x-90+i*90+cos(a)*24,660+sin(a)*24);linea(5,h(0xe8323a));}dibujo("engranaje",x-60,860,170);dibujo("engranaje",x+70,960,150);}
  if(o=="altar"){forma([=]{M(x-170,1138);L(x-170,520);cairo_arc(c,x,520,170,PI,2*PI);L(x+170,1138);Z;},h(0xfff0c8),6);forma([=]{M(x-130,1138);L(x-130,530);cairo_arc(c,x,530,130,PI,2*PI);L(x+130,1138);Z;},h(0x3d8fc7),5);for(int i=0;i<6;i++){M(x,530);L(x+cos(PI+i*PI/5)*130,530+sin(PI+i*PI/5)*130);linea(5);}}
  if(o=="telon"){for(int s:{-1,1})for(int i=0;i<4;i++)forma([=]{double a=s<0?-60+i*56:1140-i*56;M(a-40,-400);L(a+40,-400);Q(a+48,400,a+20,900,a+36,1150);L(a-36,1150);Q(a-20,900,a-48,400,a-40,-400);Z;},h(i%2?0xc8202c:0xe8323a),5);}
  if(o=="trono"){forma([=]{M(x-120,1138);L(x-120,560);Q(x-90,430,x+90,430,x+120,560);L(x+120,1138);Z;},h(0xffc21f),7,x+30,.82);forma([=]{M(x-86,1138);L(x-86,580);Q(x-60,490,x+60,490,x+86,580);L(x+86,1138);Z;},h(0xe8323a),5);}
  if(o=="barril")barril(x,1150,1);if(o=="caja")caja(x-70,1160,150);
  if(o=="pieza"&&v.size()>3)dibujo(v[3],x,y,v.size()>4?atof(v[4].c_str()):180);
 }}
struct EXT{string lejos,suelo;vector<string> cosas;};
void papelPicado(double y,double t);void picadoF(double y){papelPicado(y,y);}
void exterior(EXT q,bool n,int sem,int atar){cielo(n,atar);auto nn=[&](K k){return n?K{k.r*.4+.03,k.g*.4+.05,k.b*.55+.12}:k;};string f=q.lejos;K C[]={h(0xffc629),h(0x4fc7b8),h(0xf0609c),h(0xff9d5a),h(0xa98af0),h(0x8fd6f5)},PR[]={h(0x2bb3a3),h(0x8a62e0),h(0xe8453a)},TC[]={h(0xe8453a),h(0x5a6fc0),h(0xc8602a)};
 for(auto&t:q.cosas){auto v=parte(t,':');if(v[0]=="fondo"&&v.size()>1){double x=v.size()>2?atof(v[2].c_str()):540,s=v.size()>3?atof(v[3].c_str()):760;dibujo(v[1],x,1150-s*.46,s);}}
 if(f=="montana"||f=="nieve"||f=="volcan"){for(int i=0;i<4;i++){double x=-160+i*400,H=420+((i*sem)%3)*110;forma([=]{M(x-330,1140);L(x,1140-H);L(x+330,1140);Z;},nn(f=="nieve"?h(0x9cc4e8):h(0x6f8fd8)),5,x,.82);forma([=]{M(x-330*.3,1140-H*.7);L(x,1140-H);L(x+330*.3,1140-H*.7);L(x+40,1140-H*.76);L(x,1140-H*.66);L(x-46,1140-H*.77);Z;},nn(h(0xffffff)),4);}if(f=="volcan"){forma([]{M(120,1140);L(450,560);L(630,560);L(960,1140);Z;},nn(h(0x9a5a4a)),6,560,.82);forma([]{M(450,560);Q(480,610,500,700,520,640);Q(540,800,570,720,580,620);Q(600,660,620,600,630,560);Z;},h(0xff6a1a),5);luz(540,520,300,h(0xff8a2a),.7);}}
 if(f=="ciudad"){for(int i=0;i<8;i++){double w=130+(i*37+sem*13)%70,H=420+(i*131+sem*57)%420,x=-120+i*165;casa(x,1140,w,H,C[(i+sem)%6],PR[i%3],TC[i%3],n,3,sem+i);}}
 if(f=="europa"){double x=-90;for(int i=0;i<5;i++){double w=230+(i*53+sem*31)%80,H=560+(i*97+sem*41)%200;casa(x,1140,w,H,i%2?h(0xffe3b0):C[(i+sem)%6],PR[(i+sem)%3],h(0x5a6fc0),n,1,sem+i);x+=w+4;}}
 if(f=="europa_"){double x=-90;for(int i=0;i<7;i++){double w=170,H=170+(i*61+sem*41)%110;casa(x,1140,w,H,i%2?h(0xffe3b0):C[(i+sem)%6],PR[(i+sem)%3],h(0x5a6fc0),n,1,sem+i);x+=w+4;}}
 if(f=="pueblo"){double x=-60;for(int i=0;i<4;i++){double w=260+(i*41+sem*17)%60,H=300+(i*67+sem*23)%120;arbol(x-10,1140,1.2,nn(h(0x5cc23a)));casa(x,1140,w,H,C[(i*2+sem)%6],PR[(i+sem)%3],TC[(i+sem)%3],n,0,sem+i);x+=w+44;}}
 if(f=="colonial"){double x=-60;for(int i=0;i<4;i++){double w=270+(i*41+sem*17)%60,H=430+(i*67+sem*23)%180;casa(x,1140,w,H,C[(i+sem)%6],PR[(i+sem)%3],h(0xe8453a),n,i%2?0:3,sem+i);x+=w+16;}}
 if(f=="castillo"){for(int i=0;i<3;i++){double x=i==1?330:i?760:60,w=i==1?420:240,H=i==1?620:860;casa(x,1140,w,H,h(0xb9c4e0),h(0x8a62e0),TC[0],n,2,sem+i);}for(double x:{180.,880.})forma([=]{M(x,240);L(x,110);L(x+90,150);L(x,186);},h(0xe8323a),5);}
 if(f=="asia"){double x=-40;for(int i=0;i<3;i++){double w=320,a=x+w/2;for(int j=0;j<3;j++){double b=1140-j*210,ww=w*(1-j*.18);forma([=]{cairo_rectangle(c,a-ww*.38,b-150,ww*.76,150);},nn(j%2?h(0xffe3b0):h(0xf0504a)),5,a+30,.86);for(int k:{-1,1})forma([=]{cairo_rectangle(c,a+k*ww*.2-22,b-118,44,70);},n?h(0xffd93b):h(0xfff6d8),3.5);forma([=]{M(a-ww*.6,b-140);Q(a-ww*.4,b-160,a-ww*.34,b-200,a-ww*.3,b-216);L(a+ww*.3,b-216);Q(a+ww*.34,b-200,a+ww*.4,b-160,a+ww*.6,b-140);Z;},nn(h(0x2f5fa0)),5,a+20,.84);}x+=390;}}
 if(f=="bosque"){for(int i=0;i<9;i++)arbol(-60+i*150,1140,1.7+((i*7+sem)%4)*.2,nn(i%2?h(0x2f9e4a):h(0x5cc23a)),(i+sem)%2);}
 if(f=="campo"){for(int i=0;i<3;i++)forma([=]{M(-400,1150);Q(100+i*200,1150-260+i*60,500+i*120,1150-300+i*70,1500,1150);Z;},nn(i%2?h(0x7ecb35):h(0x9ad84a)),4);arbol(130,1100,1.3,nn(h(0x2f9e4a)));casa(700,1120,240,220,C[(sem+2)%6],PR[sem%3],TC[0],n,0,sem);}
 if(f=="desierto"){for(int i=0;i<3;i++)forma([=]{M(-400,1150);Q(-100+i*300,900+i*50,300+i*200,860+i*70,1500,1150);Z;},nn(i%2?h(0xffcf6a):h(0xf6b04a)),4);dibujo("cactus",170,1040,300);dibujo("cactus",920,1070,220);}
 if(f=="mar"){forma([]{cairo_rectangle(c,-400,820,1900,600);},nn(h(0x2f8fe0)),4);for(int j=0;j<7;j++)for(int i=-2;i<8;i++){double x=i*190+(j%2)*90,y=870+j*42;np();M(x,y);Q(x+26,y-18,x+60,y-18,x+86,y);linea(5,h(0xbfe6ff),.8);}}
 // suelo
 string s=q.suelo;K k=nn(s=="pasto"?h(0x6fc83a):s=="arena"?h(0xffd98a):s=="nieve"?h(0xeef6ff):s=="madera"?h(0xc8783a):s=="tierra"?h(0xc98a4a):s=="agua"?h(0x2f8fe0):h(0xf6c88a));
 if(s=="agua"){forma([=]{cairo_rectangle(c,-400,1134,1900,1200);},k,0);for(int j=0;j<9;j++)for(int i=-2;i<9;i++){double x=i*(170+j*16)+(j%2)*90,y=1170+j*j*9+j*40;np();M(x,y);Q(x+30,y-22,x+70,y-22,x+100,y);linea(6,h(0xbfe6ff),.75);}}
 else if(s=="madera"){forma([=]{cairo_rectangle(c,-400,1134,1900,1200);},k,5);for(int j=0;j<9;j++){double y=1150+j*j*9+j*40;M(-400,y);L(1500,y);linea(4,TINTA,.5);}}
 else{forma([=]{cairo_rectangle(c,-400,1134,1900,1200);},k,5);if(s=="calle"){forma([=]{cairo_rectangle(c,-400,1134,1900,44);},osc(k,1.12),4);for(int j=0;j<9;j++){double y=1200+j*j*9+j*36;for(int i=-3;i<16;i++){double w=70+j*16,x=540+(i-6.5+(j%2)*.5)*w;np();M(x,y);Q(x+w*.2,y-14-j*2,x+w*.8,y-14-j*2,x+w,y);linea(2.4,TINTA,.3);}}}else for(int i=0;i<60;i++){double x=R()*1500-200,y=1160+R()*760;M(x,y);L(x+(s=="pasto"?6:16),y-(s=="pasto"?22:0));linea(4,osc(k,.78));}}
 for(auto&t:q.cosas){auto v=parte(t,':');double x=v.size()>1?atof(v[1].c_str()):540;string o=v[0];
  if(o=="farol"){forma([=]{rr(x-8,560,16,590,4);},h(0x2a2340),4);if(n)luz(x,520,330,h(0xffd27a),.55);forma([=]{M(x-28,560);L(x-36,490);L(x+36,490);L(x+28,560);Z;},n?h(0xffe08a):h(0xfff6c8),5);forma([=]{M(x-44,492);L(x,456);L(x+44,492);Z;},h(0x2a2340),4);}
  if(o=="palma")palma(x,1150,1.4,nn(h(0x5cc23a)));if(o=="arbol")arbol(x,1150,1.5,nn(h(0x3fae3a)));if(o=="pino")arbol(x,1150,1.6,nn(h(0x2f9e4a)),1);
  if(o=="barril")barril(x,1180,1);if(o=="caja")caja(x-70,1190,150);
  if(o=="barco"){en(x,1000,1.5,0,[=]{for(double m:{-90.,60.}){M(m,-60);L(m,-430);linea(16);M(m,-60);L(m,-430);linea(8,h(0xa8602a));forma([=]{M(m-86,-410);Q(m+10,-360,m+10,-250,m-86,-180);L(m+86,-180);Q(m+116,-250,m+116,-360,m+86,-410);Z;},h(0xffffff),5,m+20,.88);}forma([]{M(-230,-80);L(230,-80);Q(210,20,170,50,130,60);L(-150,60);Q(-200,40,-220,0,-230,-80);Z;},h(0xb8541e),6,40,.84);M(-222,-40);L(222,-40);linea(9,h(0xffc21f));});}
  if(o=="puesto"){forma([=]{cairo_rectangle(c,x-150,880,300,270);},h(0xc8783a),6,x+40,.86);for(double p:{x-140,x+130})forma([=]{cairo_rectangle(c,p,640,14,250);},h(0x8a4a20),4);for(int i=0;i<6;i++)forma([=]{double a=x-180+i*60;M(a,640);L(a+60,640);L(a+60,700);cairo_arc(c,a+30,700,30,0,PI);Z;},i%2?h(0xffffff):h(0xe8323a),5);for(int i=0;i<4;i++)forma([=]{ov(x-100+i*66,866,28,26);},i%2?h(0xff8a2a):h(0x5cc23a),4);}
  if(o=="picado")picadoF(x);
  if(o=="cerca")for(int i=-2;i<13;i++)forma([=]{double a=i*100;M(a,1160);L(a,1000);L(a+22,976);L(a+44,1000);L(a+44,1160);Z;},h(0xfff4d6),4);
  if(o=="tren"){forma([=]{rr(-300,560,1700,560,30);},h(0xe8323a),7);forma([=]{cairo_rectangle(c,-300,900,1700,40);},h(0xffc21f),4);for(int i=-1;i<6;i++)forma([=]{rr(i*230+30,630,170,210,14);},n?h(0xffe08a):h(0xc9ecff),6);for(int i=-1;i<8;i++)forma([=]{ov(i*170+60,1130,46,46);},h(0x3a3f5a),7);}
  if(o=="pieza"&&v.size()>3)dibujo(v[3],x,atof(v[2].c_str()),v.size()>4?atof(v[4].c_str()):220);
 }}
map<string,INT> IN={
{"oficina",{h(0xffc85a),h(0xe0762c),h(0xc9702f),1,{"ventana:230","cuadro:800","lampara:540:120"}}},
{"despacho",{h(0x2bb3a3),h(0xa8502a),h(0xb8601f),4,{"librero:180","ventana:560:1","librero:930"}}},
{"palacio",{h(0xe8505a),h(0xffc85a),h(0xd98a4a),4,{"columna:70","columna:1010","cuadro:300","cuadro:780","candelabro:540:220"}}},
{"trono",{h(0x7a55d8),h(0xffc85a),h(0xe0503a),4,{"columna:90","columna:990","trono:540","candelabro:300:140","candelabro:780:140"}}},
{"hotel",{h(0x8a62e0),h(0xffc85a),h(0xc9502f),4,{"ventana:230:1","cuadro:800","candelabro:530:190","columna:1040"}}},
{"sala",{h(0xff9d6a),h(0xfff0c8),h(0xc9702f),1,{"chimenea:800","ventana:250","cuadro:800:320"}}},
{"casa",{h(0x7fd6c8),h(0xfff0c8),h(0xe0903a),1,{"puerta:850","ventana:260:1","lampara:540:170"}}},
{"cuarto",{h(0xa9b8ff),h(0xfff0c8),h(0xc9803a),4,{"cama:800","ventana:260","cuadro:780:380"}}},
{"cocina",{h(0xffe08a),h(0x4fbfb4),h(0xe0b070),2,{"estufa:830","ventana:260:1","estante:820"}}},
{"cafe",{h(0xffb56a),h(0xa8502a),h(0x9a5a34),1,{"ventana:260:1","estante:820","lampara:300:110","lampara:780:110"}}},
{"tienda",{h(0xffd27a),h(0x2fae5a),h(0xd9964a),1,{"estante:250","estante:830","mostrador","lampara:540:150"}}},
{"taller",{h(0xe0903a),h(0xa8602a),h(0xb8702f),3,{"maquina:830","estante:260","lampara:540:160"}}},
{"fabrica",{h(0x9ab0e0),h(0x7f8fc0),h(0x8f98b8),2,{"maquina:230","maquina:850","lampara:540:140"}}},
{"laboratorio",{h(0xbfeeff),h(0xffffff),h(0x9fb8d8),2,{"estante:830","pizarron:270","lampara:560:140"}}},
{"escuela",{h(0xffe08a),h(0x3d8fc7),h(0xd9964a),1,{"pizarron:540","reloj:930:330"}}},
{"juzgado",{h(0xd98a4a),h(0x8a4a20),h(0xb8602f),1,{"columna:80","columna:1000","cuadro:540:260","ventana:300"}}},
{"banco",{h(0xffe3b0),h(0x2fae5a),h(0xc9a06a),4,{"columna:90","columna:990","reloj:540:320","mostrador"}}},
{"hospital",{h(0xc8f0ea),h(0xffffff),h(0x9fd0d8),2,{"cama:800","ventana:260","cuadro:800:340"}}},
{"carcel",{h(0x8f98c0),h(0x6f78a0),h(0x7a80a0),2,{"barrotes:540","caja:900"}}},
{"iglesia",{h(0xffe3b0),h(0xc8783a),h(0xc9904a),1,{"columna:90","columna:990","altar:540"}}},
{"teatro",{h(0x5a2a6a),h(0x8a3a6a),h(0xd98a3a),1,{"telon","lampara:540:90"}}},
{"museo",{h(0xfff0d0),h(0x7a55d8),h(0xc9a06a),1,{"cuadro:200","cuadro:540:260","cuadro:880","columna:1060"}}},
{"bodega",{h(0xc8803a),h(0xa8602a),h(0x9a6030),3,{"barril:150","caja:300","barril:930","lampara:540:200"}}},
{"cabana",{h(0xd9843a),h(0xa8602a),h(0x9a5a2a),3,{"chimenea:820","ventana:260"}}},
{"redaccion",{h(0x8fd6f5),h(0x3d5fb0),h(0xa8703f),1,{"ventana:240","reloj:540:300","librero:900"}}}};
map<string,EXT> EX={
{"ciudad",{"ciudad","calle",{"farol:160"}}},{"calle",{"colonial","calle",{"farol:540"}}},{"europa",{"europa","calle",{"farol:900"}}},{"pueblo",{"pueblo","tierra",{}}},{"plaza",{"colonial","calle",{"arbol:120","farol:880"}}},{"mercado",{"colonial","calle",{"puesto:220","puesto:860"}}},{"barrio",{"colonial","calle",{"farol:60","picado:250","picado:430"}}},{"asia",{"asia","tierra",{}}},{"castillo",{"castillo","pasto",{}}},
{"campo",{"campo","pasto",{}}},{"granja",{"campo","pasto",{"cerca"}}},{"parque",{"ciudad","pasto",{"arbol:110","arbol:960"}}},{"bosque",{"bosque","pasto",{}}},{"montana",{"montana","pasto",{"pino:130","pino:940"}}},{"nieve",{"nieve","nieve",{"pino:150","pino:920"}}},{"volcan",{"volcan","tierra",{"palma:120"}}},{"desierto",{"desierto","arena",{}}},
{"playa",{"mar","arena",{"palma:140"}}},{"puerto",{"mar","madera",{"barco:700","barril:150","caja:250"}}},{"cubierta",{"mar","madera",{"barril:120","caja:930"}}},{"mar",{"mar","agua",{}}},{"isla",{"mar","arena",{"palma:180","palma:860"}}},{"estacion",{"ciudad","calle",{"tren","farol:120"}}},{"selva",{"bosque","pasto",{"palma:100","palma:960"}}}};
void tunel(){srand(33);rect(-400,-400,1900,2700,h(0x1e2b5e));for(int k=0;k<7;k++){double r=940-k*118;K a=osc(h(0x3f7fc4),1-.12*k);forma([=]{cairo_arc(c,540,900,r,PI,2*PI);L(540+r,1900);L(540-r,1900);Z;},a,6);if(k<6)for(int i=0;i<=16;i++){double t=PI+i*PI/16+(k%2)*.1;M(540+cos(t)*r,900+sin(t)*r);L(540+cos(t)*(r-118),900+sin(t)*(r-118));linea(3,TINTA,.55);}}forma([]{cairo_arc(c,540,900,232,PI,2*PI);L(772,1150);L(308,1150);Z;},h(0x0b0f30),6);forma([]{M(308,1140);L(772,1140);L(1500,2200);L(-420,2200);Z;},h(0x4a5fa8),6);for(int i=0;i<7;i++){double y=1160+i*i*20;M(540-250-i*i*18,y);L(540+250+i*i*18,y);linea(3,TINTA,.4);}luz(540,900,800,h(0xf0b45a),.35);}

/** picos de acero que bajan del techo; b = cuanto han salido (0 a 1) */
void picosTecho(double b){for(int f=5;f>=0;f--){double z=(5-f)/5.*1.22,k=1/(1-z*.66),y=770-372*k;for(int i=0;i<7;i++){double x=540+(-1+(i+.5)*2/7+(f%2?.07:-.07))*372*k,w=17*k,l=(118+((i*5+f*3)%4)*26)*k*b;forma([=]{ov(x,y,w*1.35,w*.42);},h(0x17161c),3);
  forma([=]{M(x-w,y);L(x+w,y);L(x+w*.62,y+l*.5);L(x,y+l);L(x-w*.62,y+l*.5);Z;},h(0xb9c2cc),4,x+w*.1,.62);np();M(x-w*.45,y+4);L(x-w*.2,y+l*.62);linea(max(1.5,w*.12),h(0xf2f6fa));forma([=]{M(x-w*.8,y+l*.2);L(x+w*.8,y+l*.2);L(x+w*.76,y+l*.27);L(x-w*.76,y+l*.27);Z;},h(0xe2a13a),2.4);}}}
/** cuarto cerrado de placas de metal con una escotilla en cada cara. col = color de la luz detras de las placas */
struct V2{double x,y;};
void cuartoMetal(K col,bool n){const double CX=540,CY=770,A=372;auto P3=[=](double x,double y,double z){double k=1/(1-z*.66);return V2{CX+x*A*k,CY+y*A*k};};
 rect(-400,-400,1900,2700,osc(col,.25));auto mez=[](K a,K b,double t){return K{a.r+(b.r-a.r)*t,a.g+(b.g-a.g)*t,a.b+(b.b-a.b)*t};};K metal=mez(h(0x6b757d),col,.62),claro=mez(h(0xc4ccd2),col,.45),oscu=mez(h(0x20242a),col,.22);
 struct CARA{function<V2(double,double)> f;double luz;};vector<CARA> C5={{[=](double u,double v){return P3(u,v,0);},1.12},{[=](double u,double v){return P3(u,-1,(v+1)/2*1.32);},.62},{[=](double u,double v){return P3(-1,v,(u+1)/2*1.32);},.74},{[=](double u,double v){return P3(1,v,(u+1)/2*1.32);},.86},{[=](double u,double v){return P3(u,1,(v+1)/2*1.32);},.92}};
 int ord[]={1,2,3,4,0};for(int q:ord){auto&K0=C5[q];auto f=K0.f;double b=K0.luz*(n?.74:1),g=q?1.25:1;
  auto cuad=[=](double u,double v,double a,double e){V2 p=f(u-a,v-e),r=f(u+a,v-e),s=f(u+a,v+e),t=f(u-a,v+e);M(p.x,p.y);L(r.x,r.y);L(s.x,s.y);L(t.x,t.y);Z;};
  auto octo=[=](double u,double v,double a,double k){double x[]={-a+k,a-k,a,a,a-k,-a+k,-a,-a},y[]={-a,-a,-a+k,a-k,a,a,a-k,-a+k};for(int i=0;i<8;i++){V2 p=f(u+x[i],v+y[i]);if(i)L(p.x,p.y);else M(p.x,p.y);}Z;};
  forma([=]{cuad(0,0,1,1);},osc(oscu,b),7);
  // 6 x 6 placas; las 4 del centro son la escotilla
  for(int i=0;i<6;i++)for(int j=0;j<6;j++){if((i==2||i==3)&&(j==2||j==3))continue;double u=-1+(i+.5)/3,v=-1+(j+.5)/3;bool enc=((i*7+j*5+q*3)%4)!=0;K lz=enc?osc(mez(col,K{1,1,1},.16),b):osc(col,b*.62);
   forma([=]{cuad(u,v,.152,.152);},osc(metal,b),4*g);forma([=]{octo(u,v,.112,.04);},lz,3*g);
   // rejilla en cruz sobre el vidrio
   if((i+j)%2){forma([=]{cuad(u,v,.112,.02);},osc(claro,b*.8),2.4*g);forma([=]{cuad(u,v,.02,.112);},osc(claro,b*.8),2.4*g);}else for(int k=-1;k<2;k++)forma([=]{cuad(u,v+k*.062,.112,.011);},osc(claro,b*.72),2*g);
   for(int a:{-1,1})for(int e:{-1,1}){V2 p=f(u+a*.134,v+e*.134),r=f(u+a*.134+.012,v+e*.134);double t=max(2.2,hypot(p.x-r.x,p.y-r.y));forma([=]{ov(p.x,p.y,t,t);},osc(claro,b),1.6);}}
  // escotilla
  forma([=]{cuad(0,0,.33,.33);},osc(claro,b*.78),7*g);forma([=]{octo(0,0,.285,.06);},osc(oscu,b*1.1),5*g);forma([=]{octo(0,0,.25,.05);},osc(metal,b*1.12),5*g);
  for(int k:{-1,1}){forma([=]{cuad(k*.155,0,.045,.2);},osc(claro,b*.9),3.4*g);}forma([=]{octo(0,0,.12,.045);},osc(claro,b),4*g);forma([=]{octo(0,0,.075,.03);},osc(oscu,b*1.2),3*g);
  forma([=]{cuad(0,0,.105,.022);},osc(h(0xd98a2b),b),3*g);
  for(int a:{-1,1})for(int e:{-1,1}){V2 p=f(a*.302,e*.302),r=f(a*.302+.018,e*.302);double t=max(4.,hypot(p.x-r.x,p.y-r.y));forma([=]{ov(p.x,p.y,t,t);},osc(claro,b*1.1),2.4);}
 }
 // vigas de las esquinas
 for(int x:{-1,1})for(int y:{-1,1}){V2 a=P3(x,y,0),b=P3(x,y,1.32),a2=P3(x*.955,y,0),b2=P3(x*.955,y,1.32);forma([=]{M(a.x,a.y);L(b.x,b.y);L(b2.x,b2.y);L(a2.x,a2.y);Z;},osc(claro,.55),5);}
 luz(540,770,820,mez(col,K{1,1,1},.6),.3);}
bool dentro(const string&l){return IN.count(l)||l=="tunel"||l=="metal";}
/** fondo ya dibujado: se guarda en una imagen y se reutiliza en toda la toma */
const double FE=1.5,FX=-170,FY=-150,FW=1420,FH=2140;map<string,cairo_surface_t*> FON;vector<string> FO;
/** lugar que la fábrica aprendió sola: es una imagen */
bool hayLugar(const string&l){static map<string,bool> H;auto i=H.find(l);if(i!=H.end())return i->second;FILE*f=fopen((CARP+l+".png").c_str(),"rb");if(f)fclose(f);return H[l]=f!=nullptr;}
void lugarAprendido(const string&l,bool n){auto*i=cairo_image_surface_create_from_png((CARP+l+".png").c_str());cairo_save(c);cairo_translate(c,540,1180);cairo_scale(c,1420/1080.,1.2);cairo_translate(c,-540,-1180);cairo_set_source_surface(c,i,0,0);cairo_pattern_set_filter(cairo_get_source(c),CAIRO_FILTER_BEST);cairo_pattern_set_extend(cairo_get_source(c),CAIRO_EXTEND_PAD);cairo_paint(c);cairo_restore(c);cairo_surface_destroy(i);if(n){np();cairo_rectangle(c,-200,-200,1500,2300);set(K{.07,.06,.28},.5);cairo_fill(c);}}
cairo_surface_t* fondo(const string&l,bool n,int sem,const string&mon,int atar,const string&pared=""){string k=l+(n?"n":"d")+to_string(sem)+mon+to_string(atar)+pared;auto it=FON.find(k);if(it!=FON.end())return it->second;auto*s=cairo_image_surface_create(CAIRO_FORMAT_RGB24,FW*FE,FH*FE);C*o=c;c=cairo_create(s);cairo_set_line_join(c,CAIRO_LINE_JOIN_ROUND);cairo_set_line_cap(c,CAIRO_LINE_CAP_ROUND);cairo_scale(c,FE,FE);cairo_translate(c,-FX,-FY);srand(11+sem);
 if(hayLugar(l)&&l.compare(0,2,"ap")==0)lugarAprendido(l,n);else if(l=="metal")cuartoMetal(h(pared.size()==6?strtol(pared.c_str(),0,16):0x3aa0e8),n);else if(l=="tunel"||l=="cueva")tunel();else if(IN.count(l)){INT q=IN[l];if(pared.size()==6)q.p=h(strtol(pared.c_str(),0,16));interior(q,n);}else{EXT e=EX.count(l)?EX[l]:EX["calle"];if(!mon.empty())e.cosas.push_back("fondo:"+mon+":680:980");if(!mon.empty()&&(e.lejos=="ciudad"||e.lejos=="colonial"||e.lejos=="europa"||e.lejos=="pueblo"||e.lejos=="castillo"||e.lejos=="asia"))e.lejos="europa_";exterior(e,n,sem,atar);}
 rayado(-170,-150,1420,2140,300,.6);cairo_destroy(c);c=o;cairo_surface_flush(s);FON[k]=s;FO.push_back(k);if(FO.size()>5){cairo_surface_destroy(FON[FO[0]]);FON.erase(FO[0]);FO.erase(FO.begin());}return s;}
void ponFondo(cairo_surface_t*s){cairo_save(c);cairo_translate(c,FX,FY);cairo_scale(c,1/FE,1/FE);cairo_set_source_surface(c,s,0,0);cairo_pattern_set_filter(cairo_get_source(c),CAIRO_FILTER_BILINEAR);cairo_paint(c);cairo_restore(c);}
