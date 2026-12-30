#include "base.h"
#include <cstdio>
#include <cstring>
#include <string>
double T=0;
double cl(double x){return x<0?0:x>1?1:x;} double sv(double x){x=cl(x);return x*x*(3-2*x);} double mz(double a,double b,double t){return a+(b-a)*t;}
double reb(double x){if(x<=0)return 0;return x>3?1:1-exp(-4.5*x)*cos(9*x);} double son(double f,double p=0){return sin(T*f+p);}
struct P{K piel,pelo,ropa,panta;int tipo;double w;double ceja=0,sube=0,abre=1,mx=0,my=0,boca=0,cur=0,giro=0,cab=0,lean=0,resp=0,par=0;double hx1=-70,hy1=281,hx2=70,hy2=281;int falda=0;int tizne=0;int peinado=0,barba=0,somb=0,lentes=0,viejo=0,nino=0,mujer=0,det=0;double paso=0,lagr=0,sud=0,rubor=0;K csomb{.2,.2,.3},c2{1,1,1};};
double parp(double f){double q=fmod(T+f,3.3);return q<.16?fabs(q-.08)/.08:1;}
void cabeza(P&p){double w=p.w,g=p.giro*8,ap=p.abre*parp(p.par);cairo_save(c);cairo_translate(c,0,100);cairo_rotate(c,p.cab);cairo_translate(c,0,-100);
 if(p.peinado==2||p.peinado==6)forma([=]{M(-46,30);Q(-60,80,-58,116,-53,140);Q(-40,147,-30,143,-25,134);Q(-22,112,-22,100,-20,84);L(20,84);Q(22,100,22,112,25,134);Q(30,143,40,147,53,140);Q(58,116,60,80,46,30);Z;},osc(p.pelo,.8),w);
 for(int s:{-1,1}){forma([=]{ov(s*41-g*.35,52,8,13);},p.piel,w,s>0?-99:1e9);M(s*43-g*.35,46);Q(s*37-g*.35,48,s*38-g*.35,56,s*42-g*.35,58);linea(w*.45);}
 F cr=[]{M(-40,44);Q(-41,-10,41,-10,40,44);Q(41,76,20,100,0,100);Q(-20,100,-41,76,-40,44);Z;};
 forma(cr,p.piel,0,6+g,.88);
 cairo_save(c);np();cr();cairo_clip(c);
 if(p.tipo==2){set(h(0x7d8791),.45);for(int s:{-1,1}){ov(s*17+g,61,12,6);cairo_fill(c);}set(h(0x8b8d92),.35);ov(-34+g*.5,76,11,17);cairo_fill(c);ov(34+g*.5,76,11,17);cairo_fill(c);}
 if(p.viejo)for(int s:{-1,1}){M(s*17+g-9,64);Q(s*17+g-3,67,s*17+g+3,67,s*17+g+9,64);linea(w*.35);M(s*20+g*1.2,72);Q(s*25+g,78,s*25+g,84,s*21+g,90);linea(w*.35);}
 if(p.rubor>0)for(int s:{-1,1}){set(h(0xff5a5a),.45*p.rubor);np();ov(s*25+g,72,10,6);cairo_fill(c);}
 if(p.barba==2||p.barba==3)forma([=]{M(-42,50);L(-34+g,54);Q(-30+g,72,-16+g,70,g,71);Q(16+g,70,30+g,72,34+g,54);L(42,50);L(44,110);L(-44,110);Z;},p.pelo,w*.6,6+g,.75);
 cairo_restore(c);
 cairo_save(c);cairo_translate(c,g,0);
 // boca
 if(p.boca>.06&&TEMA){double q=p.boca,yy=86;forma([=]{ov(0,yy,8.5+3*q,2+9.5*q);},h(0x3a1512),w*.7);if(q>.25){cairo_save(c);np();ov(0,yy,8.5+3*q,2+9.5*q);cairo_clip(c);np();ov(0,yy+9*q,8,5.5*q);set(h(0xd8505a));cairo_fill(c);np();cairo_rectangle(c,-12,yy-12-3*q,24,9.5);set(h(0xffffff));cairo_fill(c);cairo_restore(c);}}
 else if(p.boca>.06){double q=p.boca;forma([=]{ov(0,85,9-2*q,1.5+7.5*q);},h(0x3a1512),w*.6);if(p.tipo==1){}}
 else if(p.barba==2||p.barba==3)forma([=]{M(-11,82-p.cur*3);Q(-5,79,5,79,11,82-p.cur*3);Q(6,87,-6,87,-11,82-p.cur*3);Z;},h(0xa8705c),w*.35);
 else if(p.mujer)forma([=]{M(-9,84-p.cur*3);Q(-4,80,-1,80,0,82);Q(1,80,4,80,9,84-p.cur*3);Q(5,90+p.cur,-5,90+p.cur,-9,84-p.cur*3);Z;},h(0xd8434f),w*.4);
 else {double y=(p.barba==1||p.barba==4)?87:84;M(-9,y-p.cur*4);Q(-4,y+p.cur*2,4,y+p.cur*2,9,y-p.cur*4);linea(w*.65,p.tipo==2?h(0x7a4c48):TINTA);}
 if(TEMA)for(int s:{-1,1}){double x=s*17,y=51,susto=cl((p.abre-1.1)/.4),r=9.6+3.2*susto;bool cerr=ap<.22,enojo=p.ceja<-2.5;
  if(cerr){M(x-10,y+2);Q(x-5,y+6,x+5,y+6,x+10,y+2);linea(w*.9);}
  else{double ry=r*min(1.,max(.45,ap));forma([=]{ov(x,y,r,ry);},h(0xfdfbf4),w*.62);double pr=mz(4.7,3.1,susto),lx=cl((p.mx+6)/12)*2-1,px=x+lx*(r-pr-1.6),py=y+max(-ry+pr+1.,min(ry-pr-1.,p.my*.6));np();ov(px,py,pr,pr);set(TINTA);cairo_fill(c);np();ov(px-pr*.32,py-pr*.36,pr*.32,pr*.32);set(K{1,1,1});cairo_fill(c);
   if(enojo){cairo_save(c);np();ov(x,y,r+.8,ry+.8);cairo_clip(c);forma([=]{M(x-s*14,y-1.5);L(x+s*14,y-r-1);L(x+s*14,y-r-12);L(x-s*14,y-r-12);Z;},osc(p.piel,.93),w*.7);cairo_restore(c);}
   if(p.mujer)for(int k=0;k<2;k++){M(x+s*(r*.72+k*2),y-ry*.7+k*3.6);L(x+s*(r+4.5+k*1.2),y-ry-1.5+k*4.2);linea(w*.7);}}
  double z=y-r+4-p.sube*5;M(x-s*10,z-9-p.ceja*1.15);Q(x-s*3,z-13-p.ceja*.6,x+s*5,z-13+p.ceja*.4,x+s*12,z-9+p.ceja*1.1);linea(w*1.5,p.viejo?osc(p.pelo,.8):TINTA);}
 else for(int s:{-1,1}){double x=s*17,y=52,ab=(p.tipo==2?5.2:6)*ap;
  if(ap<.22){M(x-11,y);Q(x-5,y+4,x+5,y+4,x+11,y);linea(w*.8);}
  else{F oj=[=]{M(x-11,y+1);Q(x-5,y-ab-1,x+5,y-ab-1,x+11,y);Q(x+5,y+ab,x-5,y+ab,x-11,y+1);Z;};
   np();oj();set(h(0xf1ede4));cairo_fill_preserve(c);cairo_save(c);cairo_clip(c);double ir=p.abre>1.2?4.4:5.2;
   set(p.tipo==2?h(0x7f9aa6):h(0x5a4030));ov(x+p.mx,y+p.my,ir,ir+.4);cairo_fill(c);set(TINTA);ov(x+p.mx,y+p.my,2.3,2.5);cairo_fill(c);cairo_restore(c);
   M(x-s*11,y+1);Q(x-s*5,y-ab-1,x+s*5,y-ab-2,x+s*13,y-1);linea(w*.8);M(x-8,y+ab*.7);Q(x-3,y+ab,x+3,y+ab,x+8,y+ab*.7);linea(w*.35);}
  double z=y-p.sube*5;M(x-s*9,z-12-p.ceja);Q(x-s*2,z-16-p.ceja*.5,x+s*5,z-16+p.ceja*.4,x+s*12,z-12+p.ceja);linea(p.tipo==2?w*.75:w*1.15,p.tipo==2?h(0x8a7350):TINTA);}
 M(1,56);L(-4,68);Q(-3,71,2,71,5,70);linea(w*.55);
 if(p.mujer)for(int s:{-1,1}){double x=s*17;M(x+s*10,50);L(x+s*17,45);linea(w*.7);M(x+s*7,46);L(x+s*12,40);linea(w*.6);}
 if(p.barba==4){M(-13,79);Q(-7,75,-2,77,0,79);Q(2,77,7,75,13,79);linea(w*.8,p.pelo);}
 if(p.barba==1||p.barba==2||p.barba==3){forma([]{M(-15,79);Q(-10,71,-3,72,0,75);Q(3,72,10,71,15,79);Q(8,78,4,79,0,79);Q(-4,79,-8,78,-15,79);Z;},p.pelo,w*.4);
  if(0){for(int s:{-1,1}){ov(s*17,52,14,12);linea(w*.5,h(0x3a3a3a));}M(-3,51);Q(-1,49,1,49,3,51);linea(w*.5);}}
 cairo_restore(c);
 np();cr();linea(w);
 if(p.barba==3)forma([=]{M(-36+g,72);Q(-40+g,120,-16+g,166,g,170);Q(16+g,166,40+g,120,36+g,72);Q(22+g,92,14+g,94,g,94);Q(-14+g,94,-22+g,92,-36+g,72);Z;},p.pelo,w,8+g,.8);
 if(p.lentes){for(int s:{-1,1}){np();ov(s*17+g,52,TEMA?15.6:14.5,TEMA?14.6:12.5);set(h(0xffffff),.18);cairo_fill_preserve(c);linea(w*.75);}M(-3+g,51);Q(-1+g,49,1+g,49,3+g,51);linea(w*.7);}
 {K pe=p.pelo;int q=p.peinado;
 F corto=[=]{M(-43,50);Q(-46,-20,46,-22,43,50);L(37,46);Q(38,30,30+g*.6,24,22+g,22);Q(4+g,26,-16+g,25,-26+g,20);Q(-34+g*.4,26,-37,34,-37,46);Z;};
 if(q==3)forma([=]{ov(0,-18,20,16);},pe,w,6,.75);
 if(q==0||q==3)forma(corto,pe,w,14+g,.75);
 if(q==1)for(int s:{-1,1})forma([=]{M(s*43,48);Q(s*46,26,s*40,14,s*30,10);Q(s*34,24,s*34,34,s*36,46);Z;},pe,w*.9);
 if(q==2||q==7){forma([=]{M(g*.6,-10);Q(-36,-12,-50,18,-46,66);Q(-36,50,-30+g*.5,28,g*.6,8);Q(30+g*.5,28,36,50,46,66);Q(50,18,36,-12,g*.6,-10);Z;},pe,w,12+g,.8);M(g*.6,-8);L(g*.6,8);linea(w*.5);}
 if(q==7)for(int s:{-1,1})for(int i=0;i<4;i++)forma([=]{ov(s*(47+i*1.5),74+i*19,10-i,12);},i==3?h(0xe8323a):pe,w*.8);
 if(q==4){for(double a=-3.5;a<.4;a+=.36)forma([=]{ov(cos(a)*40,24+sin(a)*32,15,14);},pe,w*.9);forma([=]{M(-38,30);Q(-34,-8,34,-8,38,30);Q(20+g,18,-20+g,18,-38,30);Z;},pe,0);}
 if(q==5){forma([=]{M(-43,46);Q(-48,-24,48,-26,43,46);L(37,44);Q(38,28,30+g*.6,22,22+g,20);Q(4+g,26,-16+g,24,-26+g,16);Q(-34+g*.4,24,-37,32,-37,44);Z;},pe,w,14+g,.75);M(-26+g,16);Q(-22+g,6,-8+g,0,8+g,-1);linea(w*.45);}
 if(q==6)forma([=]{M(-46,60);Q(-52,-22,52,-24,46,60);Q(42,40,40,34,38,30);Q(14+g,36,-14+g,36,-38,30);Q(-40,34,-42,40,-46,60);Z;},pe,w,12+g,.78);
 if(q==8){forma(corto,pe,w,14+g,.75);forma([=]{M(-30+g,16);Q(-44+g,-34,20+g,-44,36+g,-14);Q(40+g,4,24+g,16,20+g,20);Q(4+g,8,-14+g,8,-30+g,16);Z;},pe,w,12+g,.78);}}
 // ---- hollín: manchas en la cara y pelo humeando
 if(p.tizne){double G=g;for(auto m:vector<array<double,4>>{{-26,40,11,7},{24,34,9,6},{-20,84,9,6},{19,80,12,7},{2,22,10,5},{30,60,6,8}}){set(h(0x2a2530),.72);np();ov(m[0]+G*.6,m[1],m[2],m[3]);cairo_fill(c);set(h(0x2a2530),.35);np();ov(m[0]+G*.6+5,m[1]+4,m[2]*1.3,m[3]*1.2);cairo_fill(c);}
  for(int i=0;i<4;i++){double q=fmod(T*.6+i*.25,1);set(h(0x6a6478),.6*(1-q));np();ov(-16+i*11+8*sin(q*7+i),-14-q*70,7+q*13,6+q*11);cairo_fill(c);}}
 // ---- sombreros
 {int q=p.somb;K a=p.csomb;double G=g;
 auto ala=[&](double W,double y,double al,K k){forma([=]{M(-W+G*1.4,y);Q(-W*.6+G,y-al,W*.6+G,y-al,W+G*1.4,y);Q(W*.5+G,y+al*.7,-W*.5+G,y+al*.7,-W+G*1.4,y);Z;},k,w,10+G,.8);};
 auto copa=[&](double W1,double W2,double t,K k,double red){forma([=]{M(-W1+G,16);L(-W2+G,t+red);Q(-W2+G,t,W2+G,t,W2+G,t+red);L(W1+G,16);Q(12+G,22,-12+G,22,-W1+G,16);Z;},k,w,10+G,.8);M(-W1+G,7);Q(-12+G,13,12+G,13,W1+G,7);linea(w*2.4,osc(k,.45));};
 if(q==1){forma([=]{M(-40+G,14);Q(-42+G,-44,42+G,-44,40+G,14);Z;},h(0xffffff),w,10+G,.84);M(-39+G,2);Q(-10+G,9,10+G,9,39+G,2);linea(w*2.6,h(0xe8323a));ala(60,20,18,h(0xffffff));forma([=]{ov(G,-32,6,5);},h(0xffc21f),w*.6);}
 if(q==2){forma([=]{M(-70+G*1.3,20);L(G*.8,-42);L(70+G*1.3,20);Q(30+G,30,-30+G,30,-70+G*1.3,20);Z;},h(0xffd76a),w,8+G,.8);for(int i=1;i<4;i++){double t=i/4.;M(G*.8-70*t,-42+62*t);Q(G-20*t,-42+70*t,G+20*t,-42+70*t,G*.8+70*t,-42+62*t);linea(w*.35,TINTA,.7);}}
 if(q==3||q==8){copa(37,34,-26,a,8);forma([=]{M(-30+G*1.5,16);Q(-10+G*1.5,20,10+G*1.5,20,30+G*1.5,16);Q(24+G*2,30,-24+G*2,30,-30+G*1.5,16);Z;},q==3?h(0x1f1a2a):osc(a,.8),w*.7);forma([=]{ov(G*1.2,-9,5,6);},h(0xffc21f),w*.5);}
 if(q==4){forma([=]{M(-37+G,14);Q(-40+G,-40,40+G,-40,37+G,14);Z;},a,w,10+G,.8);M(-37+G,8);Q(-12+G,14,12+G,14,37+G,8);linea(w*2.2,osc(a,.45));ala(52,18,14,a);}
 if(q==5){copa(35,38,-70,a,6);ala(54,18,14,a);}
 if(q==6){forma([=]{M(-37+G,14);Q(-40+G,-26,-26+G,-40,-8+G,-28);Q(4+G,-24,20+G,-46,32+G,-28);Q(38+G,-14,38+G,0,37+G,14);Z;},a,w,10+G,.8);M(-37+G,7);Q(-12+G,13,12+G,13,37+G,7);linea(w*2.8,osc(a,.4));ala(64,18,18,a);}
 if(q==7){forma([=]{M(-38+G,18);L(-44+G,-26);L(-22+G,-6);L(G,-36);L(22+G,-6);L(44+G,-26);L(38+G,18);Q(12+G,24,-12+G,24,-38+G,18);Z;},h(0xffc21f),w,10+G,.82);for(int s:{-1,0,1})forma([=]{ov(s*24+G,8,5,5);},s?h(0xe8323a):h(0x2f8fe0),w*.5);}
 if(q==9){forma([=]{M(-26+G,14);Q(-22+G,-50,22+G,-50,26+G,14);Z;},a,w,8+G,.8);ala(92,20,30,a);M(-25+G,8);Q(-8+G,14,8+G,14,25+G,8);linea(w*2,h(0xffc21f));}
 if(q==10){forma([=]{M(-46+G,24);Q(-50+G,-42,50+G,-42,46+G,24);Q(16+G,30,-16+G,30,-46+G,24);Z;},a,w,10+G,.8);M(-46+G,20);Q(-14+G,28,14+G,28,46+G,20);linea(w);}
 if(q==11){forma([=]{M(-42+G,14);Q(-62+G,-26,40+G,-40,48+G,2);Q(40+G,16,-20+G,18,-42+G,14);Z;},a,w,10+G,.8);M(6+G,-26);L(8+G,-36);linea(w);}
 if(q==12){forma([=]{M(-44+G,24);Q(-52+G,-34,52+G,-34,44+G,24);Q(30+G,10,-30+G,10,-44+G,24);Z;},h(0xffffff),w,10+G,.86);}
 if(q==16){forma([=]{M(-40+G,16);L(-42+G,-18);Q(-70+G,-24,-62+G,-66,-34+G,-58);Q(-26+G,-86,26+G,-86,34+G,-58);Q(62+G,-66,70+G,-24,42+G,-18);L(40+G,16);Q(12+G,23,-12+G,23,-40+G,16);Z;},h(0xffffff),w,12+G,.86);M(-41+G,-14);Q(-12+G,-7,12+G,-7,41+G,-14);linea(w*.6);for(int s:{-1,0,1}){M(s*17+G,-20);L(s*20+G,-42);linea(w*.45,TINTA,.6);}}
 if(q==13){forma([=]{M(-46+G,22);Q(-60+G,-40,60+G,-40,46+G,22);Q(16+G,6,-16+G,6,-46+G,22);Z;},a,w,10+G,.82);M(-44+G,14);Q(-10+G,-16,20+G,-22,40+G,-16);linea(w*.6);M(-30+G,-14);Q(0+G,-12,30+G,-2,45+G,14);linea(w*.6);forma([=]{ov(G,-4,7,8);},h(0xffc21f),w*.6);}
 if(q==14){forma([=]{M(-66+G,14);Q(-50+G,-30,-20+G,-44,G,-44);Q(20+G,-44,50+G,-30,66+G,14);Q(30+G,-2,-30+G,-2,-66+G,14);Z;},a,w,10+G,.8);M(-56+G,4);Q(-24+G,-12,24+G,-12,56+G,4);linea(w*1.2,h(0xffc21f));}
 if(q==15){forma([=]{M(-42+G,14);Q(-44+G,-44,44+G,-44,42+G,14);Z;},h(0xffc21f),w,10+G,.82);ala(52,17,10,h(0xffc21f));M(G,-30);L(G,8);linea(w*1.4,osc(h(0xffc21f),.7));}}
 for(int s:{-1,1}){if(p.lagr>0){double t=fmod(T*.9+(s>0?.5:0),1);set(h(0x6fc8ff),.95*(1-t*.4));np();ov(s*20+g,64+t*44,4,6);cairo_fill_preserve(c);linea(1.4,TINTA,.6);}}
 if(p.sud>0)for(int i=0;i<3;i++){double t=fmod(T*.7+i*.33,1);set(h(0x8fd6ff),1-t);np();ov((i%2?-1:1)*(36+4*i)+g,14+t*40,3.4,5.4);cairo_fill(c);}
 cairo_restore(c);}
void codo(double hx,double hy,double mx,double my,double a,double b,int s,double&ex,double&ey){double dx=mx-hx,dy=my-hy,d=min(hypot(dx,dy),(a+b)*.998),L0=hypot(dx,dy);double u=(a*a-b*b+d*d)/(2*d),v=sqrt(max(0.,a*a-u*u));dx/=L0;dy/=L0;double x1=hx+dx*u-dy*v,y1=hy+dy*u+dx*v,x2=hx+dx*u+dy*v,y2=hy+dy*u-dx*v;bool dentro=s*mx<45&&my<150&&fabs(hx)<60;bool k=dentro?s*x1>s*x2:s*x1*.35+y1>s*x2*.35+y2;ex=k?x1:x2;ey=k?y1:y2;}
void brazo(double hx,double hy,double mx,double my,double a,double b,int s,double e,K ropa,K piel,double w,bool puno_b=true){double ex,ey;codo(hx,hy,mx,my,a,b,s,ex,ey);double L0=hypot(mx-hx,my-hy);if(L0>a+b){mx=hx+(mx-hx)*(a+b)/L0;my=hy+(my-hy)*(a+b)/L0;}double an=atan2(my-ey,mx-ex)-PI/2;
 cairo_save(c);cairo_translate(c,mx,my);cairo_rotate(c,an);puno(0,3*e,0,-s,.92*e,piel,w);cairo_restore(c);
 {double k=.62;F q=[=]{np();M(hx,hy);L(mz(ex,hx,1-k),mz(ey,hy,1-k));Q(ex,ey,ex,ey,mz(ex,mx,1-k),mz(ey,my,1-k));L(mx,my);};
  q();linea(26*e+w*2);q();linea(26*e,osc(ropa,s>0?.74:.84));cairo_save(c);cairo_translate(c,-3.2*e,-.5*e);q();linea(18*e,osc(ropa,s>0?.84:1));cairo_restore(c);}
 if(puno_b){cairo_save(c);cairo_translate(c,mx,my);cairo_rotate(c,an);forma([=]{rr(-12*e,-3*e,24*e,8*e,2*e);},BLANCO,w*.7);cairo_restore(c);}}
void sombra(double x,double y,double r,double al=.55){cairo_pattern_t*g=cairo_pattern_create_radial(0,0,r*.05,0,0,r);cairo_pattern_add_color_stop_rgba(g,0,0,0,0,al);cairo_pattern_add_color_stop_rgba(g,1,0,0,0,0);cairo_save(c);cairo_translate(c,x,y);cairo_scale(c,1,.17);cairo_set_source(c,g);np();cairo_arc(c,0,0,r,0,7);cairo_fill(c);cairo_restore(c);cairo_pattern_destroy(g);}
void persona(double x,double y,double e,P p,F extra=[]{}){cairo_save(c);cairo_translate(c,x,y);cairo_scale(c,e,e);double w=p.w;sombra(12,488,100);
 double br=1.6*son(2.1,p.par);
 for(int s:{-1,1}){double lv=p.paso?max(0.,sin(p.paso+(s>0?PI:0)))*26:0,av=p.paso?6*cos(p.paso+(s>0?PI:0)):0;cairo_save(c);cairo_translate(c,av,-lv);forma([=]{M(s*3,474);Q(s*3,466,s*30,466,s*34,480);Q(s*38,490,s*30,491,s*3,491);Z;},h(0x1f1a2a),w);
  if(!p.falda){forma([=]{M(s*1,275);L(s*41,275);L(s*31,474);L(s*4,474);Z;},p.panta,w,s>0?20:-12,.78);M(s*10,372);Q(s*16,378,s*24,378,s*30,371);linea(w*.4);}cairo_restore(c);}
 cairo_translate(c,0,290);cairo_rotate(c,p.lean);cairo_translate(c,0,-290);
 if(p.falda)forma([]{M(-42,270);L(42,270);Q(60,360,64,420,62,462);Q(20,470,-20,470,-62,462);Q(-64,420,-60,360,-42,270);Z;},p.panta,w,12,.78);
 forma([]{rr(-15,92,30,42,3);},osc(p.piel,.88),w);
 forma([=]{M(-15,120);Q(-38,123+br*.4,-57,125+br*.4,-60,143);Q(-58-br,190,-46,220,-44,286);L(44,286);Q(46,220,58+br,190,60,143);Q(57,125+br*.4,38,123+br*.4,15,120);Z;},p.ropa,w,10,.8);
 if(0)forma([]{M(-24,150);L(24,150);L(30,270);Q(44,340,42,400,38,430);L(-38,430);Q(-42,400,-44,340,-30,270);Z;},BLANCO,w*.7,10,.84);
 extra();
 bool al1=p.hy1<150,al2=p.hy2<150;
 if(!al1)brazo(-55,140+br*.4,p.hx1,p.hy1,74,70,-1,1,p.ropa,p.piel,w);if(!al2)brazo(55,140+br*.4,p.hx2,p.hy2,74,70,1,1,p.ropa,p.piel,w);
 cairo_translate(c,0,br*.4);if(p.nino){cairo_save(c);cairo_translate(c,0,104);cairo_scale(c,1.32,1.32);cairo_translate(c,0,-104);cabeza(p);cairo_restore(c);}else cabeza(p);
 if(al1)brazo(-55,140,p.hx1,p.hy1,74,70,-1,1,p.ropa,p.piel,w);if(al2)brazo(55,140,p.hx2,p.hy2,74,70,1,1,p.ropa,p.piel,w);
 cairo_restore(c);}
void rayado(double x,double y,double W,double H,int n,double a){cairo_save(c);cairo_rectangle(c,x,y,W,H);cairo_clip(c);for(int i=0;i<n;i++){double u=x+R()*W,v=y+R()*H,l=30+R()*130;M(u,v);L(u+l*.35,v+l);linea(1+R()*1.4,R()<.6?TINTA:BLANCO,.22*a*(.4+R()*.6));}cairo_restore(c);}
