#include <array>
#include <cairo/cairo.h>
#include <cmath>
#include <cstdlib>
#include <vector>
#include <functional>
#include <algorithm>
#include <string>
#include <map>
#include <memory>
using namespace std; typedef cairo_t C; typedef function<void()> F;
C*c; const double PI=M_PI;
struct K{double r,g,b;};
// TEMA: 0 = Mundo Curioso (colores vivos), 1 = resumen de películas (colores apagados). Se elige al prender el programa.
int TEMA=getenv("TEMA")?atoi(getenv("TEMA")):0;
K tema(K k){if(!TEMA)return k;double l=.3*k.r+.59*k.g+.11*k.b,s=.92,v=.97;return{min(1.,(l+(k.r-l)*s)*v*1.03),(l+(k.g-l)*s)*v,(l+(k.b-l)*s)*v*.98};}
K h(int x){return tema({(x>>16&255)/255.,(x>>8&255)/255.,(x&255)/255.});}
K osc(K a,double f){return{a.r*f,a.g*f,a.b*f};}
void set(K k,double a=1){cairo_set_source_rgba(c,k.r,k.g,k.b,a);}
const K TINTA=h(0x1b1412),PARED=h(0x9aa3a4),PARED2=h(0x7c8687),PISO=h(0x6b5a4c),MADERA=h(0xa8502a),
 BLANCO=h(0xe9e4d8),PIEL=h(0xd9b08c),PALIDA=h(0xdcd3c6),TRAJE=h(0x2b323c),ROJO=h(0xe8323a),AMAR=h(0xf5c542);
double R(){return rand()/(double)RAND_MAX;}
#define M(x,y) cairo_move_to(c,x,y)
#define L(x,y) cairo_line_to(c,x,y)
#define Q(a,b,d,e,f,g) cairo_curve_to(c,a,b,d,e,f,g)
#define Z cairo_close_path(c)
void np(){cairo_new_path(c);}
void linea(double w,K k=TINTA,double a=1){set(k,a);cairo_set_line_width(c,w);cairo_stroke(c);}
void ov(double x,double y,double a,double b,double g=0){cairo_new_sub_path(c);cairo_save(c);cairo_translate(c,x,y);cairo_rotate(c,g);cairo_scale(c,a,b);cairo_arc(c,0,0,1,0,2*PI);cairo_restore(c);}
void rr(double x,double y,double w,double H,double r){cairo_new_sub_path(c);cairo_arc(c,x+w-r,y+r,r,-PI/2,0);cairo_arc(c,x+w-r,y+H-r,r,0,PI/2);cairo_arc(c,x+r,y+H-r,r,PI/2,PI);cairo_arc(c,x+r,y+r,r,PI,1.5*PI);Z;}
// forma: relleno + sombra de corte vertical en sx + contorno
void forma(F p,K k,double w,double sx=1e9,double f=.82){np();p();set(k);cairo_fill_preserve(c);
 if(sx<1e8){cairo_save(c);cairo_clip(c);set(osc(k,f));cairo_rectangle(c,sx,-3000,6000,9000);cairo_fill(c);cairo_restore(c);np();p();}
 if(w>0)linea(w);np();}
// tubo que se afina
void tubo(double x1,double y1,double r1,double x2,double y2,double r2,K k,double w,bool som=false){double a=atan2(y2-y1,x2-x1);
 F p=[=]{cairo_new_sub_path(c);cairo_arc(c,x1,y1,r1,a+PI/2,a+1.5*PI);cairo_arc(c,x2,y2,r2,a-PI/2,a+PI/2);Z;};
 np();p();set(k);cairo_fill_preserve(c);cairo_save(c);cairo_clip(c);set(osc(k,som?.7:.84));cairo_rectangle(c,(x1+x2)/2+r2*.25,-3000,6000,9000);cairo_fill(c);cairo_restore(c);p();linea(w);np();}
// puno chico: ovalo + pulgar; g = giro, s = lado del pulgar
void puno(double x,double y,double g,int s,double e,K k,double w){cairo_save(c);cairo_translate(c,x,y);cairo_rotate(c,g);cairo_scale(c,s*e,e);
 F p=[]{M(-11,-4);Q(-15,8,-14,26,-3,31);Q(7,34,13,28,14,20);Q(20,19,20,8,14,5);L(11,-4);Z;};
 forma(p,k,w/e,6,.86);M(13,20);Q(9,20,7,17,7,13);linea(w*.5/e);cairo_restore(c);}
