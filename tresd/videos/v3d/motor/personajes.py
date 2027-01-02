# El muñeco: cabeza modelada con pelo/orejas, ojos limpios con párpados y pupilas móviles,
# boca con dientes y lengua, sudadera con capucha/bolsa/cordones/puños, manos de 3 dedos y pulgar,
# tenis con suela, extras, edades, 15 caras y 18 poses con anticipación y rebote.
import math
import zlib
import bpy
import bmesh
from mathutils import Vector, Euler, Matrix
from base import (
    bola, caja, tubo, capsula, estira, esfera_deformada,
    torno, toro, tubo_curvo, casquete_parpado, casquete_ojo, malla, vacio,
    oscuro, claro,
)

# 15 emociones. Valores:
#   ceja: altura; giro: ángulo (>0 triste, <0 enojado); ceja_izq/der, giro_izq/der: asimetría
#   ps/pi: rotación X de párpado superior/inferior (ps: -1.1 abierto, +0.02 cerrado; pi: +0.95 abierto, -0.02 cerrado)
#   otilt: inclinación Y de párpados (>0 triste, <0 enojado)
#   boca: (ancho, alto_apertura, curva, sesgo); dientes/di_inf/lengua: 0..1
#   pup: (dx, dz) mirada extra; lagrima/rubor: 0..1
CARAS = {
    "feliz": dict(ceja=0.06, giro=0.08, ps=-0.92, pi=0.86, otilt=0.0, boca=(0.24, 0.09, 0.16, 0.0), dientes=0.90, di_inf=0.0, lengua=0.50, pup=(0.0, 0.0), lagrima=0.0, rubor=0.22),
    "neutra": dict(ceja=0.0, giro=0.0, ps=-0.78, pi=0.90, otilt=0.0, boca=(0.14, 0.0, 0.03, 0.0), dientes=0.0, di_inf=0.0, lengua=0.0, pup=(0.0, 0.0), lagrima=0.0, rubor=0.0),
    "susto": dict(ceja=0.14, giro=0.24, ps=-1.14, pi=1.06, otilt=0.08, boca=(0.16, 0.16, -0.02, 0.0), dientes=0.65, di_inf=0.45, lengua=0.4, pup=(0.0, 0.03), lagrima=0.0, rubor=0.0),
    "terror": dict(ceja=0.18, giro=0.34, ps=-1.26, pi=1.14, otilt=0.12, boca=(0.21, 0.21, -0.08, 0.0), dientes=0.95, di_inf=0.80, lengua=0.50, pup=(0.0, 0.05), lagrima=0.0, rubor=0.0),
    "enojo": dict(ceja=-0.04, giro=-0.42, ps=-0.42, pi=0.72, otilt=-0.22, boca=(0.20, 0.08, -0.10, 0.0), dientes=0.95, di_inf=0.65, lengua=0.0, pup=(0.0, -0.03), lagrima=0.0, rubor=0.0),
    "triste": dict(ceja=0.04, giro=0.40, ps=-0.54, pi=0.88, otilt=0.24, boca=(0.15, 0.0, -0.12, 0.0), dientes=0.0, di_inf=0.0, lengua=0.0, pup=(0.0, -0.08), lagrima=0.0, rubor=0.0),
    "llanto": dict(ceja=0.07, giro=0.46, ps=-0.38, pi=0.56, otilt=0.26, boca=(0.22, 0.16, -0.14, 0.0), dientes=0.80, di_inf=0.45, lengua=0.80, pup=(0.0, -0.05), lagrima=1.0, rubor=0.38),
    "risa": dict(ceja=0.10, giro=0.10, ps=-0.82, pi=0.56, otilt=0.04, boca=(0.28, 0.17, 0.22, 0.0), dientes=1.0, di_inf=0.15, lengua=0.90, pup=(0.0, 0.02), lagrima=0.0, rubor=0.32),
    "sospecha": dict(ceja=-0.02, ceja_izq=-0.06, ceja_der=0.07, giro=0.0, giro_izq=-0.30, giro_der=0.14, ps=-0.38, pi=0.56, otilt=-0.08, boca=(0.15, 0.0, -0.02, 0.05), dientes=0.0, di_inf=0.0, lengua=0.0, pup=(0.14, 0.0), lagrima=0.0, rubor=0.0),
    "pena": dict(ceja=0.03, giro=0.30, ps=-0.58, pi=0.76, otilt=0.16, boca=(0.12, 0.0, 0.04, -0.03), dientes=0.0, di_inf=0.0, lengua=0.0, pup=(-0.14, -0.10), lagrima=0.0, rubor=0.75),
    "cansado": dict(ceja=-0.04, giro=0.18, ps=-0.26, pi=0.84, otilt=0.14, boca=(0.14, 0.05, -0.06, 0.0), dientes=0.0, di_inf=0.0, lengua=0.40, pup=(0.0, -0.10), lagrima=0.0, rubor=0.0),
    "asco": dict(ceja=-0.03, ceja_izq=-0.06, ceja_der=0.03, giro=-0.18, giro_izq=-0.32, giro_der=0.22, ps=-0.40, pi=0.52, otilt=-0.14, boca=(0.18, 0.07, -0.10, 0.06), dientes=0.75, di_inf=0.35, lengua=0.70, pup=(-0.05, -0.05), lagrima=0.0, rubor=0.0),
    "presumido": dict(ceja=0.02, ceja_izq=-0.02, ceja_der=0.10, giro=0.0, giro_izq=-0.16, giro_der=0.24, ps=-0.44, pi=0.68, otilt=-0.06, boca=(0.21, 0.0, 0.11, 0.08), dientes=0.0, di_inf=0.0, lengua=0.0, pup=(0.08, 0.02), lagrima=0.0, rubor=0.0),
    "pensativo": dict(ceja=0.02, ceja_izq=-0.02, ceja_der=0.09, giro=0.05, giro_izq=-0.14, giro_der=0.22, ps=-0.68, pi=0.82, otilt=0.02, boca=(0.11, 0.0, -0.02, 0.05), dientes=0.0, di_inf=0.0, lengua=0.0, pup=(0.15, 0.16), lagrima=0.0, rubor=0.0),
    "sorpresa": dict(ceja=0.16, giro=0.16, ps=-1.18, pi=1.08, otilt=0.02, boca=(0.12, 0.14, 0.0, 0.0), dientes=0.55, di_inf=0.0, lengua=0.35, pup=(0.0, 0.04), lagrima=0.0, rubor=0.0),
}

# 18 poses. Claves:
#   mi, md: mano izq/der (en espacio de raiz); ci, cd: empuje de codo
#   pi, pd: pie izq/der (x, y, z); tor: (pitch, roll, yaw) del cuerpo; baja: descenso de cadera
#   cab: (pitch, roll, yaw) extra de cabeza; ciclo: animación continua
POSES = {
    "parado": dict(mi=(-0.64, -0.08, 0.86), md=(0.64, -0.08, 0.86), ci=(-0.18, 0.08, -0.05), cd=(0.18, 0.08, -0.05), pi=(-0.21, 0.0, 0.0), pd=(0.21, 0.0, 0.0), tor=(0.0, 0.0, 0.0), baja=0.0, cab=(0.0, 0.0, 0.0), ciclo=""),
    "camina": dict(mi=(-0.62, -0.22, 0.94), md=(0.62, 0.22, 0.94), ci=(-0.16, 0.14, -0.08), cd=(0.16, 0.14, -0.08), pi=(-0.21, 0.0, 0.0), pd=(0.21, 0.0, 0.0), tor=(0.06, 0.0, 0.0), baja=0.02, cab=(-0.03, 0.0, 0.0), ciclo="camina"),
    "corre": dict(mi=(-0.62, -0.45, 1.18), md=(0.62, 0.42, 1.05), ci=(-0.22, 0.22, -0.22), cd=(0.22, 0.22, -0.22), pi=(-0.22, 0.0, 0.0), pd=(0.22, 0.0, 0.0), tor=(0.26, 0.0, 0.0), baja=0.08, cab=(-0.14, 0.0, 0.0), ciclo="corre"),
    "susto": dict(mi=(-0.96, -0.34, 2.02), md=(0.96, -0.34, 2.02), ci=(-0.20, -0.06, -0.24), cd=(0.20, -0.06, -0.24), pi=(-0.28, -0.04, 0.0), pd=(0.28, 0.04, 0.0), tor=(-0.14, 0.0, 0.0), baja=0.10, cab=(-0.06, 0.0, 0.0), ciclo="tiembla"),
    "señala": dict(mi=(-0.62, -0.06, 0.88), md=(0.95, -0.58, 1.56), ci=(-0.16, 0.10, -0.06), cd=(0.14, 0.12, -0.10), pi=(-0.22, 0.05, 0.0), pd=(0.24, -0.10, 0.0), tor=(0.04, -0.05, -0.12), baja=0.0, cab=(0.0, 0.03, 0.10), ciclo=""),
    "celebra": dict(mi=(-0.94, -0.24, 2.54), md=(0.94, -0.24, 2.54), ci=(-0.22, 0.04, -0.14), cd=(0.22, 0.04, -0.14), pi=(-0.26, 0.0, 0.0), pd=(0.26, 0.0, 0.0), tor=(-0.08, 0.0, 0.0), baja=-0.04, cab=(-0.10, 0.0, 0.0), ciclo="celebra"),
    "brazos_cruzados": dict(mi=(0.22, -0.60, 1.24), md=(-0.22, -0.66, 1.33), ci=(-0.38, -0.26, -0.18), cd=(0.38, -0.28, -0.16), pi=(-0.24, 0.0, 0.0), pd=(0.24, 0.0, 0.0), tor=(-0.04, 0.0, 0.0), baja=0.0, cab=(0.04, -0.04, 0.0), ciclo=""),
    "manos_cintura": dict(mi=(-0.47, -0.16, 1.07), md=(0.47, -0.16, 1.07), ci=(-0.28, 0.06, 0.02), cd=(0.28, 0.06, 0.02), pi=(-0.27, 0.0, 0.0), pd=(0.27, 0.0, 0.0), tor=(-0.05, 0.0, 0.0), baja=0.0, cab=(-0.04, 0.0, 0.0), ciclo=""),
    "piensa": dict(mi=(-0.54, -0.12, 0.94), md=(0.24, -0.76, 1.72), ci=(-0.20, 0.08, -0.06), cd=(0.32, -0.22, -0.24), pi=(-0.21, 0.0, 0.0), pd=(0.23, -0.05, 0.0), tor=(0.04, 0.05, 0.0), baja=0.0, cab=(-0.08, 0.12, 0.06), ciclo=""),
    "saluda": dict(mi=(-0.64, -0.08, 0.88), md=(0.98, -0.26, 2.28), ci=(-0.16, 0.08, -0.05), cd=(0.24, 0.04, -0.18), pi=(-0.22, 0.0, 0.0), pd=(0.22, 0.0, 0.0), tor=(0.0, -0.04, 0.0), baja=0.0, cab=(-0.03, -0.06, 0.0), ciclo="saluda"),
    "carga": dict(mi=(-0.42, -0.68, 1.24), md=(0.42, -0.68, 1.24), ci=(-0.28, -0.06, -0.22), cd=(0.28, -0.06, -0.22), pi=(-0.25, 0.0, 0.0), pd=(0.25, 0.0, 0.0), tor=(-0.10, 0.0, 0.0), baja=0.06, cab=(0.06, 0.0, 0.0), ciclo=""),
    "sentado": dict(mi=(-0.44, -0.44, 0.82), md=(0.44, -0.44, 0.82), ci=(-0.22, 0.08, -0.10), cd=(0.22, 0.08, -0.10), pi=(-0.22, -0.52, 0.02), pd=(0.22, -0.52, 0.02), tor=(0.02, 0.0, 0.0), baja=0.38, cab=(0.0, 0.0, 0.0), ciclo=""),
    "agachado": dict(mi=(-0.58, -0.44, 0.80), md=(0.58, -0.44, 0.80), ci=(-0.22, 0.10, -0.06), cd=(0.22, 0.10, -0.06), pi=(-0.28, 0.04, 0.0), pd=(0.28, -0.06, 0.0), tor=(0.38, 0.0, 0.0), baja=0.34, cab=(-0.30, 0.0, 0.0), ciclo=""),
    "tirado": dict(mi=(0.52, -0.46, 0.42), md=(1.36, -0.36, 0.22), ci=(0.16, -0.16, 0.08), cd=(0.12, -0.12, 0.05), pi=(-0.82, -0.06, 0.18), pd=(-0.82, 0.08, 0.06), tor=(0.0, 1.35, 0.0), baja=0.36, cab=(0.0, -0.10, 0.0), ciclo="tirado"),
    "baila": dict(mi=(-0.76, -0.26, 1.62), md=(0.76, -0.26, 1.62), ci=(-0.24, 0.05, -0.18), cd=(0.24, 0.05, -0.18), pi=(-0.26, -0.08, 0.0), pd=(0.26, 0.08, 0.0), tor=(0.04, 0.0, 0.0), baja=0.06, cab=(0.0, 0.0, 0.0), ciclo="baila"),
    "rinde": dict(mi=(-0.98, -0.24, 2.26), md=(0.98, -0.24, 2.26), ci=(-0.24, 0.06, -0.20), cd=(0.24, 0.06, -0.20), pi=(-0.22, 0.0, 0.0), pd=(0.22, 0.0, 0.0), tor=(-0.05, 0.0, 0.0), baja=0.0, cab=(0.06, 0.0, 0.0), ciclo=""),
    "empuja": dict(mi=(-0.38, -0.82, 1.38), md=(0.38, -0.82, 1.38), ci=(-0.22, 0.16, -0.10), cd=(0.22, 0.16, -0.10), pi=(-0.22, 0.22, 0.0), pd=(0.22, -0.28, 0.0), tor=(0.34, 0.0, 0.0), baja=0.14, cab=(-0.26, 0.0, 0.0), ciclo="empuja"),
    "encoge_hombros": dict(mi=(-0.78, -0.22, 1.48), md=(0.78, -0.22, 1.48), ci=(-0.20, 0.14, -0.32), cd=(0.20, 0.14, -0.32), pi=(-0.22, 0.0, 0.0), pd=(0.22, 0.0, 0.0), tor=(0.0, 0.0, 0.0), baja=-0.02, cab=(0.06, 0.10, 0.0), ciclo=""),
}

MIRA = {"camara": 0.0, "izq": -0.78, "der": 0.78}


def _cabeza_fn(x, y, z):
    """Moldea esfera unitaria en cabeza de caricatura: mejillas suaves, frente limpia, barbilla sutil."""
    ch = 1.0 + 0.065 * math.exp(-((z + 0.14) / 0.34) ** 2) * (0.38 + 0.62 * max(0.0, -y))
    top = 1.0 - 0.025 * max(0.0, z) ** 2
    jaw = 1.0 - 0.065 * max(0.0, -z - 0.14) ** 1.5
    fy = 0.94 if y < 0 else 1.03
    return (x * 0.83 * ch * jaw, y * 0.74 * fy, z * 0.79 * top)


def _cabeza_y(x, z):
    """Coordenada -Y aproximada en la superficie frontal de la cabeza para (x, z)."""
    tz = max(-0.98, min(0.98, z / 0.79))
    top = 1.0 - 0.025 * max(0.0, tz) ** 2
    uz = max(-0.98, min(0.98, z / (0.79 * top)))
    jaw = 1.0 - 0.065 * max(0.0, -uz - 0.14) ** 1.5
    ch = 1.0 + 0.065 * math.exp(-((uz + 0.14) / 0.34) ** 2)
    ux = max(-0.98, min(0.98, x / (0.83 * ch * jaw)))
    rem = 1.0 - ux * ux - uz * uz
    if rem <= 0.0:
        return 0.0
    return -math.sqrt(rem) * 0.74 * 0.94


def _torso_radios(tz):
    """Radios (rx, ry) de la sudadera para tz en [0..1] desde el dobladillo hasta los hombros."""
    t = max(0.0, min(1.0, tz))
    rx = 0.44 + 0.08 * math.sin(t * math.pi) - 0.065 * (t * t)
    ry = 0.34 + 0.075 * math.sin(t * math.pi) - 0.055 * (t * t)
    return rx, ry


def _torso_y(x, z_local):
    """Superficie frontal (-Y) del torso en coordenadas locales de s.cuerpo."""
    tz = (z_local - 0.02) / 0.88
    rx, ry = _torso_radios(tz)
    u = max(-0.95, min(0.95, x / rx))
    return -ry * math.sqrt(max(0.0, 1.0 - u * u))


def _ease_pose(t):
    """Curva determinista de entrada con anticipación, rebote (overshoot) y asentamiento."""
    if t <= 0.0:
        return 0.0
    if t < 0.09:
        u = t / 0.09
        return -0.10 * math.sin(u * math.pi)
    if t < 0.44:
        u = (t - 0.09) / 0.35
        return 1.0 - math.exp(-5.4 * u) * math.cos(u * 4.4)
    return 1.0


def _lerp(a, b, k):
    return a + (b - a) * k


def _lerp_vec(a, b, k):
    return Vector((a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k))


def _parpadeo(t, seed):
    """Parpadeo natural determinista (0=abierto, 1=cerrado) según t y semilla fija del personaje."""
    periodo = 2.9 + (seed % 7) * 0.27
    fase = (t + (seed % 19) * 0.31) % periodo
    dur = 0.16
    if fase < dur:
        u = fase / dur
        return math.sin(u * math.pi) ** 1.3
    return 0.0


def _arma_boca_malla(nombre, c, padre, borde=0.0, brillo=False, seg=12):
    """Crea una banda sólida deformable (topología fija sin abanico central) para cavidad, dientes y lengua."""
    bm = bmesh.new()
    ft, fb, bt, bb = [], [], [], []
    for i in range(seg + 1):
        u = -1.0 + 2.0 * i / seg
        x = u * 0.14
        ft.append(bm.verts.new((x, -0.72, -0.28)))
    for i in range(seg + 1):
        u = -1.0 + 2.0 * i / seg
        x = u * 0.14
        fb.append(bm.verts.new((x, -0.72, -0.32)))
    for i in range(seg + 1):
        u = -1.0 + 2.0 * i / seg
        x = u * 0.14
        bt.append(bm.verts.new((x, -0.64, -0.28)))
    for i in range(seg + 1):
        u = -1.0 + 2.0 * i / seg
        x = u * 0.14
        bb.append(bm.verts.new((x, -0.64, -0.32)))
    for i in range(seg):
        bm.faces.new((ft[i], fb[i], fb[i + 1], ft[i + 1]))
        bm.faces.new((bt[i], bt[i + 1], bb[i + 1], bb[i]))
        bm.faces.new((ft[i], ft[i + 1], bt[i + 1], bt[i]))
        bm.faces.new((fb[i], bb[i], bb[i + 1], fb[i + 1]))
    bm.faces.new((ft[0], bt[0], bb[0], fb[0]))
    bm.faces.new((ft[seg], fb[seg], bb[seg], bt[seg]))
    return malla(nombre, bm, c, (0, 0, 0), borde, padre, True, brillo)


def _actualiza_boca_malla(o, w, z_top_fn, z_bot_fn, y_front_off, y_back_off, seg=12):
    """Deforma en sitio la banda creada por _arma_boca_malla para abrazar la curvatura de la cara."""
    me = o.data
    m = seg + 1
    for i in range(m):
        u = -1.0 + 2.0 * i / seg
        x = u * w
        zt = z_top_fn(u)
        zb = min(zt - 0.008, z_bot_fn(u))
        yst = _cabeza_y(x, zt)
        ysb = _cabeza_y(x, zb)
        me.vertices[i].co = (x, yst - y_front_off, zt)
        me.vertices[m + i].co = (x, ysb - y_front_off, zb)
        me.vertices[2 * m + i].co = (x, yst + y_back_off, zt)
        me.vertices[3 * m + i].co = (x, ysb + y_back_off, zb)
    me.update()


def _domo_pelo(nombre, c, padre, esc_out, esc_in, phi_fn, seg_a=34, seg_v=9, borde=0.022, off_y=0.0, off_z=0.025):
    """Casquete cerrado que sigue la forma de la cabeza sin bordes aplastados ni auto-intersección."""
    bm = bmesh.new()
    top_hx, top_hy, top_hz = _cabeza_fn(0.0, 0.0, 1.0)
    pe = bm.verts.new((top_hx * esc_out, top_hy * esc_out + off_y, top_hz * esc_out + off_z))
    pi = bm.verts.new((top_hx * esc_in, top_hy * esc_in + off_y, top_hz * esc_in + off_z))
    ext, inte = [], []
    for iv in range(1, seg_v + 1):
        fv = iv / seg_v
        fe, fi = [], []
        for ia in range(seg_a):
            az = 2.0 * math.pi * ia / seg_a
            pmin = phi_fn(az)
            phi = math.pi * 0.5 + (pmin - math.pi * 0.5) * fv
            cp, sp = math.cos(phi), math.sin(phi)
            hx, hy, hz = _cabeza_fn(cp * math.cos(az), cp * math.sin(az), sp)
            fe.append(bm.verts.new((hx * esc_out, hy * esc_out + off_y, hz * esc_out + off_z)))
            fi.append(bm.verts.new((hx * esc_in, hy * esc_in + off_y, hz * esc_in + off_z)))
        ext.append(fe)
        inte.append(fi)
    for ia in range(seg_a):
        ia2 = (ia + 1) % seg_a
        bm.faces.new((pe, ext[0][ia], ext[0][ia2]))
        bm.faces.new((pi, inte[0][ia2], inte[0][ia]))
    for iv in range(seg_v - 1):
        for ia in range(seg_a):
            ia2 = (ia + 1) % seg_a
            bm.faces.new((ext[iv][ia], ext[iv + 1][ia], ext[iv + 1][ia2], ext[iv][ia2]))
            bm.faces.new((inte[iv][ia], inte[iv][ia2], inte[iv + 1][ia2], inte[iv + 1][ia]))
    for ia in range(seg_a):
        ia2 = (ia + 1) % seg_a
        bm.faces.new((ext[-1][ia], inte[-1][ia], inte[-1][ia2], ext[-1][ia2]))
    return malla(nombre, bm, c, (0, 0, 0), borde, padre, True, True)


def _arma_sudadera(c_ropa, padre):
    """Torso esculpido en forma de sudadera de caricatura (cadera más amplia, hombros redondos)."""
    seg_t, seg_a = 10, 22
    bm = bmesh.new()
    anillos = []
    z0, z1 = 0.02, 0.90
    for j in range(seg_t + 1):
        tz = j / seg_t
        z = z0 + (z1 - z0) * tz
        rx, ry = _torso_radios(tz)
        if tz < 0.12:
            f = 0.82 + 0.18 * math.sin((tz / 0.12) * math.pi * 0.5)
        elif tz > 0.84:
            f = math.cos(((tz - 0.84) / 0.16) * math.pi * 0.48)
        else:
            f = 1.0
        fila = []
        for i in range(seg_a):
            ang = 2.0 * math.pi * i / seg_a
            cy = math.sin(ang)
            ey = 0.94 if cy < 0 else 1.04
            fila.append(bm.verts.new((math.cos(ang) * rx * f, cy * ry * f * ey, z)))
        anillos.append(fila)
    p_inf = bm.verts.new((0, 0, z0 - 0.03))
    p_sup = bm.verts.new((0, 0, z1 + 0.04))
    for i in range(seg_a):
        i2 = (i + 1) % seg_a
        bm.faces.new((p_inf, anillos[0][i2], anillos[0][i]))
        bm.faces.new((p_sup, anillos[-1][i], anillos[-1][i2]))
    for j in range(seg_t):
        f0, f1 = anillos[j], anillos[j + 1]
        for i in range(seg_a):
            i2 = (i + 1) % seg_a
            bm.faces.new((f0[i], f0[i2], f1[i2], f1[i]))
    return malla("sudadera", bm, c_ropa, (0, 0, 0), 0.028, padre, True, True)


def _arma_bolsa_canguro(c_ropa, padre):
    """Bolsa canguro curva sobre el frente inferior de la sudadera."""
    c_bol = oscuro(c_ropa, 0.14)
    bm = bmesh.new()
    seg_x = 12
    xs = [-0.30 + 0.60 * i / seg_x for i in range(seg_x + 1)]
    fr_b, fr_t, bk_b, bk_t = [], [], [], []
    for x in xs:
        ax = abs(x) / 0.30
        zt = 0.41 - 0.05 * ax * ax
        zb = 0.17
        if ax > 0.62:
            zt = 0.39 - (ax - 0.62) * 0.38
        yf_t = _torso_y(x, zt) - 0.045
        yf_b = _torso_y(x, zb) - 0.052
        yb_t = _torso_y(x, zt) + 0.02
        yb_b = _torso_y(x, zb) + 0.02
        fr_t.append(bm.verts.new((x, yf_t, zt)))
        fr_b.append(bm.verts.new((x, yf_b, zb)))
        bk_t.append(bm.verts.new((x, yb_t, zt)))
        bk_b.append(bm.verts.new((x, yb_b, zb)))
    for i in range(seg_x):
        bm.faces.new((fr_b[i], fr_b[i + 1], fr_t[i + 1], fr_t[i]))
        bm.faces.new((bk_t[i], bk_t[i + 1], bk_b[i + 1], bk_b[i]))
        bm.faces.new((fr_t[i], fr_t[i + 1], bk_t[i + 1], bk_t[i]))
        bm.faces.new((bk_b[i], bk_b[i + 1], fr_b[i + 1], fr_b[i]))
    bm.faces.new((bk_b[0], fr_b[0], fr_t[0], bk_t[0]))
    bm.faces.new((fr_b[-1], bk_b[-1], bk_t[-1], fr_t[-1]))
    return malla("bolsa", bm, c_bol, (0, 0, 0), 0.016, padre, True, True)


def _arma_capucha(c_ropa, padre):
    """Capucha esponjosa descansando atrás y alrededor del cuello."""
    c_cap = oscuro(c_ropa, 0.08)
    pts = [
        (-0.22, -0.14, 0.85),
        (-0.31, 0.04, 0.88),
        (-0.26, 0.28, 0.90),
        (0.0, 0.42, 0.93),
        (0.26, 0.28, 0.90),
        (0.31, 0.04, 0.88),
        (0.22, -0.14, 0.85),
    ]
    rads = [0.095, 0.125, 0.165, 0.19, 0.165, 0.125, 0.095]
    tubo_curvo(pts, rads, c_cap, seg=10, borde=0.022, padre=padre, nombre="capucha")
    toro(0.22, 0.068, oscuro(c_ropa, 0.14), (0, -0.02, 0.84), seg_maj=18, seg_min=8, borde=0.018, padre=padre, nombre="cuello_rib", ex=1.08, ey=0.92)


def _arma_cordones(c_ropa, padre):
    c_cord = "#f6f2e8"
    c_punta = oscuro(c_ropa, 0.28)
    for l in (-1, 1):
        pts = [
            (l * 0.12, _torso_y(l * 0.12, 0.80) - 0.018, 0.80),
            (l * 0.13, _torso_y(l * 0.13, 0.68) - 0.024, 0.68),
            (l * 0.125, _torso_y(l * 0.125, 0.55) - 0.026, 0.55),
        ]
        tubo_curvo(pts, [0.019, 0.018, 0.018], c_cord, seg=8, borde=0.007, padre=padre, nombre="cordon")
        bola((pts[-1][0], pts[-1][1], pts[-1][2] - 0.020), 0.025, c_punta, (0.85, 0.85, 1.35), 0.007, padre, seg=8, anillos=6)


def _une_piezas(nombre, objs, c, borde, padre, suave=True, brillo=True, sombra=True):
    """Combina varias mallas temporales del mismo color/material en un solo objeto Blender."""
    bm = bmesh.new()
    for o in objs:
        tmp = bmesh.new()
        tmp.from_mesh(o.data)
        if o.rotation_mode == "QUATERNION":
            rot = o.rotation_quaternion.to_matrix().to_4x4()
        else:
            rot = o.rotation_euler.to_matrix().to_4x4()
        mat = Matrix.Translation(o.location) @ rot @ Matrix.Diagonal((o.scale.x, o.scale.y, o.scale.z, 1.0))
        bmesh.ops.transform(tmp, matrix=mat, verts=tmp.verts)
        mapa = {v: bm.verts.new(v.co) for v in tmp.verts}
        for f in tmp.faces:
            try:
                bm.faces.new([mapa[v] for v in f.verts])
            except ValueError:
                pass
        tmp.free()
        me = o.data
        bpy.data.objects.remove(o, do_unlink=True)
        bpy.data.meshes.remove(me)
    return malla(nombre, bm, c, (0, 0, 0), borde, padre, suave, brillo, recalc=False, sombra=sombra)


def _arma_tenis(c_tenis, padre):
    """Tenis de caricatura con suela blanca plana en z=0, puntera blanca y lengüeta."""
    def _suela(x, y, z):
        nx = x * 1.0
        ny = y * 1.62 - 0.09
        nz = max(0.0, z * 0.48 + 0.036)
        if z < -0.02:
            nz = 0.0
        if y < 0:
            nx *= 1.08
        return (nx, ny, nz)
    blancos = [esfera_deformada((0, 0, 0), 0.168, "#f5f3ee", _suela, seg=18, anillos=10, borde=0.0, padre=None, nombre="suela")]

    def _upper(x, y, z):
        nx = x * 0.94
        ny = y * 1.48 - 0.08
        nz = max(0.058, z * 0.95 + 0.135)
        if y > 0.02:
            nz = max(0.058, z * 1.08 + 0.155)
        if y < -0.03 and z > 0:
            nz *= 0.90
        return (nx, ny, nz)
    esfera_deformada((0, 0, 0), 0.152, c_tenis, _upper, seg=18, anillos=10, borde=0.019, padre=padre, nombre="tenis_up")

    blancos.append(bola((0, -0.255, 0.105), 0.118, "#f5f3ee", (1.10, 0.85, 0.62), 0.0, None, seg=14, anillos=9))
    for k in range(2):
        blancos.append(caja((0, -0.09 + k * 0.068, 0.215 + k * 0.022), (0.14, 0.034, 0.022), "#f5f3ee", 0.0, 0.0, None, giro=(0.38, 0, 0)))
    blancos.append(toro(0.115, 0.034, "#f5f3ee", (0, 0.02, 0.225), seg_maj=14, seg_min=6, borde=0.0, padre=None, nombre="tenis_rib", ey=1.12))
    _une_piezas("tenis_blanco", blancos, "#f5f3ee", 0.012, padre, suave=True, brillo=True)


def _arma_mano(l, piel, padre):
    """Mano de caricatura con palma redondeada, 3 dedos y pulgar opuesto. l=-1 izq, +1 der."""
    partes = [bola((0, -0.005, 0.095), 0.118, piel, (1.06, 0.66, 0.98), 0.0, None, seg=14, anillos=9)]
    dedos = [
        (-l * 0.068, -0.018, 0.155, -l * 0.105, -0.065, 0.265, 0.038),
        (0.0, -0.022, 0.165, 0.0, -0.075, 0.285, 0.040),
        (l * 0.068, -0.012, 0.145, l * 0.102, -0.058, 0.242, 0.035),
    ]
    for x0, y0, z0, x1, y1, z1, rad in dedos:
        partes.append(capsula((x0, y0, z0), (x1, y1, z1), rad, piel, r2=rad * 0.88, seg=9, anillos=3, borde=0.0, padre=None, nombre="dedo"))
    partes.append(capsula((-l * 0.075, -0.020, 0.072), (-l * 0.168, -0.072, 0.145), 0.040, piel, r2=0.036, seg=9, anillos=3, borde=0.0, padre=None, nombre="pulgar"))
    _une_piezas("mano_m", partes, piel, 0.015, padre, suave=True, brillo=True)


def _arma_orejas(piel, padre):
    """Orejas redondas de caricatura con hueco interior sombreado."""
    c_int = oscuro(piel, 0.25)
    exts = [bola((l * 0.82, 0.03, 0.02), 0.165, piel, (0.58, 0.88, 1.12), 0.0, None, seg=14, anillos=9) for l in (-1, 1)]
    _une_piezas("orejas", exts, piel, 0.022, padre, suave=True, brillo=True)
    ints = [bola((l * 0.835, -0.025, 0.02), 0.095, c_int, (0.42, 0.65, 0.85), 0.0, None, seg=10, anillos=6, brillo=False, sombra=False) for l in (-1, 1)]
    _une_piezas("orejas_int", ints, c_int, 0.0, padre, suave=True, brillo=False, sombra=False)


def _arma_pelo(tipo, c_pelo, c_gorra, padre):
    """Estilos de pelo/gorra: mechon, coleta, chongo, gorra, calvo, corto."""
    if tipo == "calvo":
        return

    if tipo == "mechon":
        p1 = [
            (-0.06, 0.04, 0.70),
            (-0.02, -0.05, 0.86),
            (0.14, -0.09, 0.96),
            (0.32, -0.06, 0.94),
            (0.46, -0.02, 0.84),
        ]
        tubo_curvo(p1, [0.185, 0.155, 0.115, 0.068, 0.022], c_pelo, seg=14, borde=0.018, padre=padre, nombre="mechon1")
        p2 = [
            (-0.10, 0.02, 0.71),
            (-0.24, -0.03, 0.82),
            (-0.37, -0.05, 0.80),
        ]
        tubo_curvo(p2, [0.125, 0.088, 0.026], oscuro(c_pelo, 0.06), seg=12, borde=0.015, padre=padre, nombre="mechon2")
        p3 = [
            (0.02, 0.09, 0.72),
            (0.12, 0.12, 0.85),
            (0.24, 0.14, 0.82),
        ]
        tubo_curvo(p3, [0.105, 0.072, 0.022], oscuro(c_pelo, 0.10), seg=10, borde=0.014, padre=padre, nombre="mechon3")
        return

    if tipo in ("coleta", "chongo", "corto"):
        def _phi_pelo(az):
            sa = math.sin(az)
            ca = math.cos(az)
            frente = max(0.0, -sa)
            atras = max(0.0, sa)
            # Frente más despejada para que las cejas de susto/terror/sorpresa siempre se lean claras
            base = 0.22 + 0.52 * (frente ** 1.35) - 0.38 * (atras ** 1.2)
            if tipo == "coleta":
                part = 0.065 * math.exp(-((ca - 0.32) / 0.24) ** 2)
                sweep = -0.040 * math.exp(-((ca + 0.30) / 0.38) ** 2)
                return base + (part + sweep) * (frente ** 1.4)
            if tipo == "chongo":
                dip = -0.025 * math.exp(-(ca / 0.26) ** 2) + 0.032 * (ca * ca)
                return base + dip * (frente ** 1.4)
            # corto: onda limpia diagonal
            part = 0.048 * math.exp(-((ca - 0.38) / 0.25) ** 2)
            sweep = -0.030 * math.exp(-((ca + 0.22) / 0.36) ** 2)
            return base + (part + sweep) * (frente ** 1.4)
        _domo_pelo("pelo_base", c_pelo, padre, 1.075, 0.995, _phi_pelo, seg_a=38, seg_v=9, borde=0.021, off_y=0.02, off_z=0.035)

        if tipo == "coleta":
            toro(0.165, 0.062, "#ff6f91", (0.28, 0.72, 0.42), seg_maj=14, seg_min=8, borde=0.014, padre=padre, giro=(1.25, 0.0, -0.88), nombre="liga")
            pts = [
                (0.28, 0.74, 0.42),
                (0.48, 0.90, 0.34),
                (0.62, 0.94, 0.08),
                (0.60, 0.86, -0.26),
                (0.66, 0.88, -0.48),
            ]
            tubo_curvo(pts, [0.145, 0.22, 0.24, 0.165, 0.055], c_pelo, seg=12, borde=0.022, padre=padre, nombre="coleta")
        elif tipo == "chongo":
            toro(0.24, 0.058, "#ff6f91", (0, 0.38, 0.80), seg_maj=16, seg_min=8, borde=0.014, padre=padre, giro=(0.50, 0, 0), nombre="liga_ch")
            bola((0, 0.44, 0.98), 0.32, c_pelo, (1.06, 1.0, 0.92), 0.022, padre, seg=16, anillos=10)
        elif tipo == "corto":
            # pequeña onda suave en la coronilla (sin escalón ni raya sobre la frente)
            p_cop = [
                (x, _cabeza_y(x, z) * 1.08, z)
                for x, z in ((-0.26, 0.68), (-0.04, 0.74), (0.20, 0.73), (0.36, 0.65))
            ]
            tubo_curvo(p_cop, [0.050, 0.082, 0.076, 0.042], c_pelo, seg=10, borde=0.0, padre=padre, nombre="copete", escala_y=0.42)
        return

    if tipo == "gorra":
        c_g2 = oscuro(c_gorra, 0.18)
        def _phi_gorra(az):
            sa = math.sin(az)
            frente = max(0.0, -sa)
            atras = max(0.0, sa)
            return 0.41 + 0.03 * frente - 0.06 * atras
        _domo_pelo("gorra_copa", c_gorra, padre, 1.088, 0.995, _phi_gorra, seg_a=26, seg_v=7, borde=0.024, off_y=0.0, off_z=0.04)
        toro(0.71, 0.052, c_g2, (0, -0.01, 0.40), seg_maj=22, seg_min=8, borde=0.012, padre=padre, nombre="gorra_banda", ex=1.14, ey=0.98)
        bm = bmesh.new()
        seg_x, seg_y = 10, 4
        sup, inf = [], []
        for j in range(seg_y + 1):
            v = j / seg_y
            y_base = -0.60 - v * 0.54
            w_x = 0.68 * (1.0 - 0.18 * v * v)
            z_drop = 0.415 - v * 0.11
            fs, fi = [], []
            for i in range(seg_x + 1):
                u = -1.0 + 2.0 * i / seg_x
                x = u * w_x
                curva_y = 0.22 * u * u
                curva_z = -0.075 * u * u
                fs.append(bm.verts.new((x, y_base + curva_y, z_drop + curva_z + 0.032)))
                fi.append(bm.verts.new((x, y_base + curva_y, z_drop + curva_z - 0.026)))
            sup.append(fs)
            inf.append(fi)
        for j in range(seg_y):
            for i in range(seg_x):
                bm.faces.new((sup[j][i], sup[j][i + 1], sup[j + 1][i + 1], sup[j + 1][i]))
                bm.faces.new((inf[j][i], inf[j + 1][i], inf[j + 1][i + 1], inf[j][i + 1]))
        for i in range(seg_x):
            bm.faces.new((sup[0][i], inf[0][i], inf[0][i + 1], sup[0][i + 1]))
            bm.faces.new((sup[-1][i], sup[-1][i + 1], inf[-1][i + 1], inf[-1][i]))
        for j in range(seg_y):
            bm.faces.new((sup[j][0], sup[j + 1][0], inf[j + 1][0], inf[j][0]))
            bm.faces.new((sup[j][-1], inf[j][-1], inf[j + 1][-1], sup[j + 1][-1]))
        malla("visera", bm, c_g2, (0, 0, 0), 0.018, padre, True, True)
        bola((0, 0.0, 0.91), 0.075, c_g2, (1.0, 1.0, 0.65), 0.014, padre, seg=14, anillos=8)


def _arma_bigote(c_pelo, padre):
    """Bigote de caricatura con volumen y puntas curvas."""
    partes = []
    for l in (-1, 1):
        pts = [
            (l * 0.02, _cabeza_y(l * 0.02, -0.170) - 0.064, -0.170),
            (l * 0.14, _cabeza_y(l * 0.14, -0.184) - 0.068, -0.184),
            (l * 0.27, _cabeza_y(l * 0.27, -0.220) - 0.058, -0.220),
            (l * 0.36, _cabeza_y(l * 0.36, -0.194) - 0.050, -0.194),
        ]
        partes.append(tubo_curvo(pts, [0.054, 0.064, 0.046, 0.022], c_pelo, seg=9, borde=0.0, padre=None, nombre="bigote", escala_z=0.62))
    return _une_piezas("bigote", partes, c_pelo, 0.014, padre, suave=True, brillo=True)


def _arma_barba(c_pelo, padre):
    """Barba redondeada en U que abraza la mandíbula con suavidad y deja libre la boca animada."""
    pts = []
    rads = []
    n = 10
    for i in range(n + 1):
        u = -1.0 + 2.0 * i / n
        x = 0.68 * u
        z = -0.68 + 0.60 * (u * u)
        ys = _cabeza_y(x, z)
        y = ys + 0.045 + 0.12 * (u * u)
        pts.append((x, y, z))
        rads.append(0.150 - 0.085 * (u * u) ** 1.2)
    partes = [
        tubo_curvo(pts, rads, c_pelo, seg=10, borde=0.0, padre=None, nombre="barba"),
        bola((0, -0.28, -0.64), 0.25, c_pelo, (1.28, 0.94, 0.58), 0.0, None, seg=16, anillos=9),
    ]
    _une_piezas("barba", partes, c_pelo, 0.017, padre, suave=True, brillo=True)


def _arma_lentes(c_armazon, padre):
    """Lentes de aro fino sin disco opaco para que los ojos y cejas siempre se lean claros."""
    y_l = -0.848
    partes = []
    for l in (-1, 1):
        partes.append(toro(0.222, 0.025, c_armazon, (l * 0.275, y_l, 0.125), seg_maj=22, seg_min=8, borde=0.0, padre=None, giro=(math.pi * 0.5, 0, 0), nombre="lente"))
        pts = [
            (l * 0.492, y_l + 0.01, 0.138),
            (l * 0.79, -0.46, 0.128),
            (l * 0.84, 0.04, 0.112),
        ]
        partes.append(tubo_curvo(pts, [0.020, 0.018, 0.018], c_armazon, seg=8, borde=0.0, padre=None, nombre="varilla"))
    partes.append(tubo_curvo([(-0.055, y_l - 0.01, 0.148), (0.0, y_l - 0.022, 0.162), (0.055, y_l - 0.01, 0.148)], [0.022, 0.024, 0.022], c_armazon, seg=8, borde=0.0, padre=None, nombre="puente"))
    _une_piezas("lentes", partes, c_armazon, 0.009, padre, suave=True, brillo=True)


def _arma_mono(c_ext, padre):
    """Moño elegante bajo el cuello."""
    y0 = _torso_y(0.0, 0.80) - 0.075
    bola((0, y0, 0.80), 0.055, oscuro(c_ext, 0.16), (1.0, 0.8, 1.0), 0.012, padre, seg=14, anillos=10)
    for l in (-1, 1):
        pts = [
            (l * 0.04, y0, 0.80),
            (l * 0.17, y0 + 0.015, 0.825),
            (l * 0.19, y0 + 0.02, 0.77),
        ]
        tubo_curvo(pts, [0.045, 0.092, 0.068], c_ext, seg=12, borde=0.014, padre=padre, nombre="mono")


def _arma_corbata(c_ext, padre):
    """Corbata de caricatura pegada al frente curvo del torso."""
    c_n = oscuro(c_ext, 0.14)
    y0 = _torso_y(0.0, 0.77) - 0.06
    bola((0, y0, 0.77), 0.058, c_n, (1.05, 0.75, 0.95), 0.012, padre, seg=14, anillos=10)
    pts = [
        (0.0, _torso_y(0.0, 0.74) - 0.048, 0.74),
        (0.0, _torso_y(0.0, 0.56) - 0.052, 0.56),
        (0.0, _torso_y(0.0, 0.34) - 0.052, 0.34),
        (0.0, _torso_y(0.0, 0.20) - 0.048, 0.20),
    ]
    tubo_curvo(pts, [0.048, 0.066, 0.088, 0.018], c_ext, seg=10, borde=0.013, padre=padre, nombre="corbata", escala_y=0.45)


def _arma_bata(padre):
    """Bata blanca abierta al frente con solapas y falda más larga."""
    c_bata = "#f5f5f2"
    c_sol = "#e2e4ea"
    bm = bmesh.new()
    seg_t, seg_a = 10, 22
    z0, z1 = -0.06, 0.86
    a_ini = -math.pi * 0.40
    a_fin = math.pi * 1.40
    ext, inte = [], []
    for j in range(seg_t + 1):
        v = j / seg_t
        z = z0 + (z1 - z0) * v
        tz = max(0.0, min(1.0, (z - 0.02) / 0.88))
        rx, ry = _torso_radios(tz)
        if z < 0.06:
            flare = 1.0 + (0.06 - z) * 0.36
            rx *= flare
            ry *= flare
        if tz > 0.84:
            f = math.cos(((tz - 0.84) / 0.16) * math.pi * 0.32)
            rx *= f
            ry *= f
        fe, fi = [], []
        for i in range(seg_a + 1):
            ang = a_ini + (a_fin - a_ini) * (i / seg_a)
            ca, sa = math.cos(ang), math.sin(ang)
            ey = 0.96 if sa < 0 else 1.05
            fe.append(bm.verts.new((ca * (rx + 0.065), sa * (ry * ey + 0.065), z)))
            fi.append(bm.verts.new((ca * (rx + 0.022), sa * (ry * ey + 0.022), z)))
        ext.append(fe)
        inte.append(fi)
    for j in range(seg_t):
        for i in range(seg_a):
            bm.faces.new((ext[j][i], ext[j][i + 1], ext[j + 1][i + 1], ext[j + 1][i]))
            bm.faces.new((inte[j][i], inte[j + 1][i], inte[j + 1][i + 1], inte[j][i + 1]))
    for i in range(seg_a):
        bm.faces.new((ext[0][i], inte[0][i], inte[0][i + 1], ext[0][i + 1]))
        bm.faces.new((ext[-1][i], ext[-1][i + 1], inte[-1][i + 1], inte[-1][i]))
    for j in range(seg_t):
        bm.faces.new((ext[j][0], ext[j + 1][0], inte[j + 1][0], inte[j][0]))
        bm.faces.new((ext[j][-1], inte[j][-1], inte[j + 1][-1], ext[j + 1][-1]))
    malla("bata", bm, c_bata, (0, 0, 0), 0.022, padre, True, True)
    # Solapas planas y estilizadas pegadas al frente de la bata (sin aspecto de tubo)
    perfiles_sol = [
        (0.84, 0.145, 0.235),
        (0.74, 0.142, 0.295),
        (0.67, 0.140, 0.255),
        (0.56, 0.145, 0.228),
        (0.45, 0.150, 0.168),
    ]
    for l in (-1, 1):
        bm_s = bmesh.new()
        fr_i, fr_o, bk_i, bk_o = [], [], [], []
        for z, xi, xo in perfiles_sol:
            yi = _torso_y(l * xi, z)
            yo = _torso_y(l * xo, z)
            fr_i.append(bm_s.verts.new((l * xi, yi - 0.088, z)))
            fr_o.append(bm_s.verts.new((l * xo, yo - 0.082, z)))
            bk_i.append(bm_s.verts.new((l * xi, yi - 0.052, z)))
            bk_o.append(bm_s.verts.new((l * xo, yo - 0.046, z)))
        for j in range(len(perfiles_sol) - 1):
            bm_s.faces.new((fr_i[j], fr_o[j], fr_o[j + 1], fr_i[j + 1]))
            bm_s.faces.new((bk_i[j], bk_i[j + 1], bk_o[j + 1], bk_o[j]))
            bm_s.faces.new((fr_o[j], bk_o[j], bk_o[j + 1], fr_o[j + 1]))
            bm_s.faces.new((fr_i[j], fr_i[j + 1], bk_i[j + 1], bk_i[j]))
        bm_s.faces.new((fr_i[0], bk_i[0], bk_o[0], fr_o[0]))
        bm_s.faces.new((fr_i[-1], fr_o[-1], bk_o[-1], bk_i[-1]))
        malla("solapa", bm_s, c_sol, (0, 0, 0), 0.011, padre, False, True)
    # Bolsillo de pecho con pluma de color (silueta inconfundible de doctor)
    yp = _torso_y(0.28, 0.56) - 0.072
    caja((0.28, yp, 0.53), (0.14, 0.028, 0.14), c_sol, 0.009, 0.008, padre)
    caja((0.28, yp - 0.012, 0.595), (0.148, 0.024, 0.026), c_bata, 0.007, 0.006, padre)
    tubo((0.26, yp - 0.012, 0.58), (0.26, yp - 0.012, 0.675), 0.016, "#3a72d0", 0.006, padre, seg=8)


def _arma_delantal(padre):
    """Delantal frontal con peto, tirante al cuello, cintura atada y bolsillo."""
    c_del = "#f7f4ec"
    c_det = "#e8433a"
    bm = bmesh.new()
    seg_x, seg_z = 12, 8
    fr, bk = [], []
    z0, z1 = -0.06, 0.68
    for j in range(seg_z + 1):
        v = j / seg_z
        z = z0 + (z1 - z0) * v
        w = 0.40 if z < 0.34 else (0.40 - (z - 0.34) * 0.50)
        ff, fb = [], []
        for i in range(seg_x + 1):
            u = -1.0 + 2.0 * i / seg_x
            x = u * w
            ys = _torso_y(x, max(0.05, z))
            ff.append(bm.verts.new((x, ys - 0.062, z)))
            fb.append(bm.verts.new((x, ys - 0.022, z)))
        fr.append(ff)
        bk.append(fb)
    for j in range(seg_z):
        for i in range(seg_x):
            bm.faces.new((fr[j][i], fr[j][i + 1], fr[j + 1][i + 1], fr[j + 1][i]))
            bm.faces.new((bk[j][i], bk[j + 1][i], bk[j + 1][i + 1], bk[j][i + 1]))
    for i in range(seg_x):
        bm.faces.new((fr[0][i], bk[0][i], bk[0][i + 1], fr[0][i + 1]))
        bm.faces.new((fr[-1][i], fr[-1][i + 1], bk[-1][i + 1], bk[-1][i]))
    for j in range(seg_z):
        bm.faces.new((fr[j][0], fr[j + 1][0], bk[j + 1][0], bk[j][0]))
        bm.faces.new((fr[j][-1], bk[j][-1], bk[j + 1][-1], fr[j + 1][-1]))
    malla("delantal", bm, c_del, (0, 0, 0), 0.018, padre, True, True)
    toro(0.49, 0.036, c_det, (0, 0.0, 0.34), seg_maj=26, seg_min=8, borde=0.011, padre=padre, nombre="cinta_del", ex=1.08, ey=0.88)
    caja((0, _torso_y(0, 0.18) - 0.078, 0.18), (0.30, 0.032, 0.17), c_det, 0.011, 0.015, padre)
    for l in (-1, 1):
        pts = [
            (l * 0.21, _torso_y(l * 0.21, 0.68) - 0.048, 0.68),
            (l * 0.18, -0.18, 0.84),
            (l * 0.14, 0.16, 0.85),
        ]
        tubo_curvo(pts, [0.025, 0.024, 0.024], c_det, seg=8, borde=0.008, padre=padre, nombre="tirante")


class Personaje:
    def __init__(s, d, dato):
        s.d, s.dato = d, dato
        piel = d.get("piel", "#3cc8b4")
        ropa = d.get("ropa", "#ffb51f")
        pant = d.get("pantalon", "#3a3f6a")
        cejas = d.get("cejas", "#14524a")
        tenis = d.get("tenis", "#e8433a")
        extras = {str(x).lower() for x in d.get("extras", [])}
        edad = str(d.get("edad", "adulto")).lower()
        if edad == "nino":
            edad = "niño"
        s.edad = edad

        if edad == "niño":
            s.esc_edad, s.esc_cab, s.joroba = 0.78, 1.18, 0.0
        elif edad == "abuelo":
            s.esc_edad, s.esc_cab, s.joroba = 0.94, 1.02, 0.14
        else:
            s.esc_edad, s.esc_cab, s.joroba = 1.0, 1.0, 0.0

        clave = f"{dato.get('q', '')}_{piel}_{ropa}_{d.get('pelo', 'mechon')}"
        s.seed = zlib.adler32(clave.encode("utf-8"))

        c_pelo = d.get("color_pelo", "#b8bac4" if (edad == "abuelo" and "color_pelo" not in d) else cejas)
        c_ceja = "#b8bac4" if (edad == "abuelo" and "cejas" not in d) else cejas
        c_gorra = d.get("color_gorra", "#e8433a")
        c_iris = d.get("iris", oscuro(cejas, 0.10))
        c_extra = d.get("color_extra", "#e8433a")
        c_rib = oscuro(ropa, 0.18)

        s.raiz = vacio("raiz")
        r = s.raiz

        s.pelvis = bola((0, 0, 0.90), 0.36, pant, (1.12, 0.86, 0.58), 0.024, r, seg=18, anillos=10)

        s.cuerpo = vacio("cuerpo", (0, 0, 0.92), r)
        cb = s.cuerpo

        _arma_sudadera(ropa, cb)
        toro(0.42, 0.064, c_rib, (0, 0, 0.085), seg_maj=20, seg_min=8, borde=0.020, padre=cb, nombre="dobladillo", ex=1.08, ey=0.84)
        usa_delantal = "delantal" in extras
        usa_bata = "bata" in extras
        usa_corbata = "corbata" in extras
        usa_mono = "moño" in extras or "mono" in extras
        if usa_bata:
            toro(0.205, 0.052, oscuro(ropa, 0.14), (0, -0.02, 0.85), seg_maj=18, seg_min=8, borde=0.016, padre=cb, nombre="cuello_camisa", ex=1.08, ey=0.92)
        else:
            _arma_capucha(ropa, cb)
        if not usa_delantal and not usa_bata and not usa_corbata:
            _arma_bolsa_canguro(ropa, cb)
        if not usa_delantal and not usa_bata and not usa_corbata and not usa_mono:
            _arma_cordones(ropa, cb)

        capsula((0, 0, 0.82), (0, 0, 1.12), 0.155, piel, r2=0.145, seg=12, anillos=4, borde=0.020, padre=cb, nombre="cuello")

        if usa_bata:
            _arma_bata(cb)
        if usa_delantal:
            _arma_delantal(cb)
        if usa_mono:
            _arma_mono(c_extra, cb)
        if usa_corbata:
            _arma_corbata(c_extra, cb)

        s.cuello = vacio("cuello", (0, 0, 1.62), cb)
        s.cuello.scale = (s.esc_cab, s.esc_cab, s.esc_cab)
        c = s.cuello

        esfera_deformada((0, 0, 0), 1.0, piel, _cabeza_fn, seg=32, anillos=18, borde=0.028, padre=c, nombre="cabeza")

        if d.get("orejas", True):
            _arma_orejas(piel, c)

        _arma_pelo(str(d.get("pelo", "mechon")).lower(), c_pelo, c_gorra, c)

        if d.get("nariz", True):
            bola((0, _cabeza_y(0, 0.005) - 0.030, 0.005), 0.058, oscuro(piel, 0.14), (1.05, 0.88, 0.82), 0.012, c, seg=12, anillos=8)

        # ojos limpios: esfera real + casquetes concéntricos de iris/pupila + párpados con bisagra
        s.ojos = []
        s.pup_piv = []
        s.parp_sup = []
        s.parp_inf = []
        for l in (-1, 1):
            op = vacio("ojo", (l * 0.275, -0.585, 0.13), c)
            s.ojos.append(op)
            bola((0, 0, 0), 0.198, "#f9f9f6", (1, 1, 1), 0.015, op, seg=20, anillos=12)

            pp = vacio("pup", (0, 0, 0), op)
            s.pup_piv.append(pp)
            ir = casquete_ojo(0.194, 0.2015, 0.44, c_iris, seg_r=3, seg_a=18, borde=0.0, padre=pp, brillo=True, nombre="iris")
            ir.visible_shadow = False
            pu = casquete_ojo(0.196, 0.2040, 0.26, "#120e16", seg_r=2, seg_a=16, borde=0.0, padre=pp, brillo=False, nombre="pupila")
            pu.visible_shadow = False
            bola((0.030, -0.207, 0.036), 0.022, "#ffffff", (1.0, 0.22, 1.0), 0.0, pp, seg=8, anillos=6, brillo=False, sombra=False)
            bola((-0.024, -0.208, -0.028), 0.011, "#ffffff", (1.0, 0.22, 1.0), 0.0, pp, seg=8, anillos=5, brillo=False, sombra=False)

            ps = casquete_parpado(0.213, 0.222, 0.0, 2.08, 1.18, piel, seg_u=8, seg_p=14, borde=0.0, padre=op, nombre="parp_sup")
            ps.visible_shadow = False
            pe = casquete_parpado(0.2225, 0.227, 0.0, 0.072, 1.12, "#140f16", seg_u=2, seg_p=14, borde=0.0, padre=ps, brillo=False, nombre="pestana")
            pe.visible_shadow = False
            s.parp_sup.append(ps)

            pi = casquete_parpado(0.212, 0.221, -2.08, 0.0, 1.16, piel, seg_u=7, seg_p=14, borde=0.0, padre=op, nombre="parp_inf")
            pi.visible_shadow = False
            s.parp_inf.append(pi)

        g_ceja = 1.18 if edad == "abuelo" else 1.0
        s.cejas = []
        for l in (-1, 1):
            pts = [
                (-l * 0.165, 0.0, -0.008),
                (-l * 0.045, -0.016, 0.024),
                (l * 0.085, 0.0, 0.018),
                (l * 0.175, 0.024, -0.012),
            ]
            rads = [0.064 * g_ceja, 0.058 * g_ceja, 0.048 * g_ceja, 0.036 * g_ceja]
            cj = tubo_curvo(pts, rads, c_ceja, seg=10, borde=0.015, padre=c, nombre="ceja", escala_y=0.58)
            s.cejas.append(cj)

        s.boca_cav = _arma_boca_malla("boca_cav", "#2e0a16", c, borde=0.011, brillo=False, seg=12)
        s.boca_lengua = _arma_boca_malla("boca_lengua", "#ee5c73", c, borde=0.0, brillo=True, seg=10)
        s.boca_lengua.visible_shadow = False
        s.boca_dientes = _arma_boca_malla("boca_dientes", "#f9f8f3", c, borde=0.0, brillo=True, seg=10)
        s.boca_dientes.visible_shadow = False
        s.boca_dientes_inf = _arma_boca_malla("boca_dientes_inf", "#f2f1eb", c, borde=0.0, brillo=True, seg=10)
        s.boca_dientes_inf.visible_shadow = False

        s.rubor = [
            bola((l * 0.42, _cabeza_y(l * 0.42, -0.15) - 0.008, -0.15), 0.088, "#ff8798", (1.18, 0.22, 0.68), 0.0, c, seg=10, anillos=6, brillo=False, giro=(0.0, 0.0, l * 0.50), sombra=False)
            for l in (-1, 1)
        ]
        s.lagrimas = [
            bola((l * 0.275, _cabeza_y(l * 0.275, -0.10) - 0.024, -0.06), 0.042, "#7bd8ff", (0.62, 0.48, 1.52), 0.008, c, seg=10, anillos=6, brillo=True, sombra=False)
            for l in (-1, 1)
        ]

        if "barba" in extras:
            _arma_barba(c_pelo, c)
        s.bigote = _arma_bigote(c_pelo, c) if "bigote" in extras else None
        if "lentes" in extras:
            _arma_lentes(d.get("color_lentes", "#231f2e"), c)

        c_manga = "#f5f5f2" if usa_bata else ropa
        c_puno = "#d8dce4" if usa_bata else c_rib
        s.brazos = []
        s.punos = []
        for l in (-1, 1):
            b1 = capsula((0, 0, 0), (0, 0, 0.42), 0.145, c_manga, r2=0.128, seg=12, anillos=4, borde=0.023, padre=r, nombre="brazo_sup")
            b2 = capsula((0, 0, 0), (0, 0, 0.40), 0.125, c_manga, r2=0.110, seg=12, anillos=4, borde=0.023, padre=r, nombre="brazo_inf")
            codo = bola((0, 0, 0), 0.124, c_manga, (1, 1, 1), 0.0, r, seg=10, anillos=8)
            puno = toro(0.108, 0.034, c_puno, (0, 0, 0), seg_maj=14, seg_min=6, borde=0.012, padre=r, nombre="puno")
            mano = vacio("mano", (0, 0, 0), r)
            _arma_mano(l, piel, mano)
            s.brazos.append((b1, b2, codo, mano))
            s.punos.append(puno)

        s.piernas = []
        s.pies = []
        for l in (-1, 1):
            m1 = capsula((0, 0, 0), (0, 0, 0.36), 0.148, pant, r2=0.130, seg=12, anillos=4, borde=0.023, padre=r, nombre="muslo")
            m2 = capsula((0, 0, 0), (0, 0, 0.34), 0.126, pant, r2=0.112, seg=12, anillos=4, borde=0.023, padre=r, nombre="espinilla")
            rod = bola((0, 0, 0), 0.124, pant, (1, 1, 1), 0.0, r, seg=10, anillos=8)
            pie = vacio("pie", (l * 0.21, 0, 0), r)
            _arma_tenis(tenis, pie)
            s.piernas.append((m1, m2, rod))
            s.pies.append(pie)

        s.cabeza = Vector((0, 0, 2.54))
        s.escala_cam = 1.0

    def _actualiza_boca(s, f, habla, t):
        w0, h0, curva, sesgo = f["boca"]
        habla_pulso = 0.0
        if habla > 0.01:
            amp = 0.055 if h0 > 0.14 else 0.090
            habla_pulso = habla * (0.035 + amp * abs(math.sin(t * 15.5 + (s.seed % 11))))
        h = min(0.24, h0 + habla_pulso)
        w = w0 * (1.0 + 0.06 * habla * math.sin(t * 15.5))
        abierta = h >= 0.042
        z0 = -0.325
        hb = 0.018 if not abierta else 0.020

        def _arc(u):
            if curva > 0.03:
                return curva * 0.42 * (u * u - 0.25) + sesgo * u
            return curva * 0.65 * (u * u - 0.35) + sesgo * u

        def _z_top(u):
            pf = math.sqrt(max(0.0, 1.0 - u * u))
            peso_t = 0.14 if curva > 0.03 else 0.42
            return z0 + _arc(u) + h * peso_t * pf + hb * 0.5

        def _z_bot(u):
            pf = math.sqrt(max(0.0, 1.0 - u * u))
            if curva > 0.03:
                return min(_z_top(u) - 0.012, z0 + _arc(u) - h * 0.92 * (pf ** 0.85) - hb * 0.5)
            return min(_z_top(u) - 0.012, z0 + _arc(u) - h * 0.58 * pf - hb * 0.5)

        _actualiza_boca_malla(s.boca_cav, w, _z_top, _z_bot, 0.022, 0.042, seg=12)

        v_di = abierta and (f["dientes"] > 0.05 or habla > 0.2)
        s.boca_dientes.hide_render = not v_di
        s.boca_dientes.hide_viewport = not v_di
        if v_di:
            alt_d = min(0.056, h * (0.30 + 0.12 * max(f["dientes"], habla * 0.7)))
            _actualiza_boca_malla(
                s.boca_dientes, w * 0.72,
                lambda u: max(_z_bot(u * 0.72) + 0.006, _z_top(u * 0.72) - 0.006),
                lambda u: max(_z_bot(u * 0.72) + 0.006, _z_top(u * 0.72) - 0.006 - alt_d * math.sqrt(max(0.0, 1.0 - u * u))),
                0.040, -0.015, seg=10,
            )

        v_di2 = abierta and h >= 0.090 and f["di_inf"] > 0.1
        s.boca_dientes_inf.hide_render = not v_di2
        s.boca_dientes_inf.hide_viewport = not v_di2
        if v_di2:
            alt_i = min(0.040, h * 0.24 * f["di_inf"])
            _actualiza_boca_malla(
                s.boca_dientes_inf, w * 0.58,
                lambda u: max(_z_bot(u * 0.58) + 0.006, min(_z_top(u * 0.58) - 0.010, _z_bot(u * 0.58) + 0.006 + alt_i * math.sqrt(max(0.0, 1.0 - u * u)))),
                lambda u: min(_z_top(u * 0.58) - 0.010, _z_bot(u * 0.58) + 0.006),
                0.035, -0.015, seg=10,
            )

        v_len = abierta and h >= 0.065 and (f["lengua"] > 0.08 or habla > 0.35)
        s.boca_lengua.hide_render = not v_len
        s.boca_lengua.hide_viewport = not v_len
        if v_len:
            alt_l = min(0.092, h * (0.42 + 0.16 * max(f["lengua"], 0.45 * habla)))
            _actualiza_boca_malla(
                s.boca_lengua, w * 0.50,
                lambda u: max(_z_bot(u * 0.50) + 0.007, min(_z_top(u * 0.50) - 0.014, _z_bot(u * 0.50) + 0.007 + alt_l * math.sqrt(max(0.0, 1.0 - u * u)))),
                lambda u: min(_z_top(u * 0.50) - 0.014, _z_bot(u * 0.50) + 0.007),
                0.030, -0.015, seg=10,
            )

        if s.bigote is not None:
            zt_max = max(_z_top(0.0), _z_top(-0.5), _z_top(0.5))
            lift = min(0.032, max(0.0, zt_max - (-0.235)) * 0.50)
            s.bigote.location.z = lift + habla_pulso * 0.04

    def anima(s, t, dur, habla, gente):
        D = s.dato
        k = _ease_pose(t)
        x0, x1 = D.get("x", 0.0), D.get("hasta", D.get("x", 0.0))
        q = min(1.0, t / max(0.3, dur))
        q_pos = q if x0 == x1 else (q * q * (3.0 - 2.0 * q) if dur < 1.2 else q)
        x = x0 + (x1 - x0) * q_pos
        y_base = D.get("y", 0.0)
        e = D.get("talla", s.d.get("talla", 1.0)) * s.esc_edad
        s.raiz.scale = (e, e, e)
        s.escala_cam = e * (0.72 + 0.28 * s.esc_cab)

        pa = POSES["parado"]
        pose_nom = D.get("pose", "parado")
        pb = POSES.get(pose_nom, POSES["parado"])
        ciclo = pb["ciclo"]
        caminando = abs(x1 - x0) > 0.05

        resp = math.sin(t * 2.3 + (s.seed % 13))
        z_raiz = 0.0
        tor_p = _lerp(pa["tor"][0], pb["tor"][0], k) + s.joroba
        tor_r = _lerp(pa["tor"][1], pb["tor"][1], k)
        tor_y = _lerp(pa["tor"][2], pb["tor"][2], k)
        baja = _lerp(pa["baja"], pb["baja"], k)
        cab_p = _lerp(pa["cab"][0], pb["cab"][0], k)
        cab_r = _lerp(pa["cab"][1], pb["cab"][1], k)
        cab_y = _lerp(pa["cab"][2], pb["cab"][2], k)

        mi = _lerp_vec(pa["mi"], pb["mi"], k)
        md = _lerp_vec(pa["md"], pb["md"], k)
        ci = _lerp_vec(pa["ci"], pb["ci"], k)
        cd = _lerp_vec(pa["cd"], pb["cd"], k)
        pi = _lerp_vec(pa["pi"], pb["pi"], k)
        pd = _lerp_vec(pa["pd"], pb["pd"], k)
        pie_pitch = [0.0, 0.0]

        if ciclo == "corre" or (caminando and ciclo == "corre"):
            w = t * 13.5
            s0 = math.sin(w)
            z_raiz += abs(s0) * 0.14
            tor_r += s0 * 0.08
            tor_y += -s0 * 0.14
            mi += Vector((0.0, -s0 * 0.34, abs(s0) * 0.08))
            md += Vector((0.0, s0 * 0.34, abs(s0) * 0.08))
            pi += Vector((0.0, s0 * 0.38, max(0.0, -s0) * 0.24))
            pd += Vector((0.0, -s0 * 0.38, max(0.0, s0) * 0.24))
            pie_pitch = [s0 * 0.45, -s0 * 0.45]
        elif ciclo == "camina" or (caminando and ciclo == ""):
            w = t * 8.2
            s0 = math.sin(w)
            z_raiz += abs(s0) * 0.055
            tor_r += s0 * 0.04
            tor_y += -s0 * 0.08
            mi += Vector((0.0, -s0 * 0.26, max(0.0, -s0) * 0.06))
            md += Vector((0.0, s0 * 0.26, max(0.0, s0) * 0.06))
            pi += Vector((0.0, s0 * 0.28, max(0.0, -s0) * 0.16))
            pd += Vector((0.0, -s0 * 0.28, max(0.0, s0) * 0.16))
            pie_pitch = [s0 * 0.28, -s0 * 0.28]
        elif ciclo == "celebra":
            salto = abs(math.sin(t * 7.2))
            z_raiz += salto * 0.20
            mi += Vector((0.04 * math.sin(t * 7.2), 0.0, salto * 0.08))
            md += Vector((-0.04 * math.sin(t * 7.2), 0.0, salto * 0.08))
            cab_r += 0.07 * math.sin(t * 7.2)
        elif ciclo == "saluda":
            ola = math.sin(t * 10.5)
            md += Vector((ola * 0.20, 0.0, abs(ola) * 0.06))
            cab_r += -0.04 * ola
        elif ciclo == "baila":
            g = math.sin(t * 7.5 + 0.9)
            g2 = math.cos(t * 7.5 + 0.9)
            kb = max(0.0, min(1.2, k))
            baja += abs(g) * 0.09 * kb
            tor_r += 0.12 * g * kb
            tor_y += 0.18 * g2 * kb
            mi += Vector((0.0, 0.0, 0.52 * g * kb))
            md += Vector((0.0, 0.0, -0.52 * g * kb))
            pi += Vector((0.0, 0.10 * g * kb, max(0.0, g) * 0.10 * kb))
            pd += Vector((0.0, -0.10 * g * kb, max(0.0, -g) * 0.10 * kb))
            cab_r += -0.12 * g * kb
        elif ciclo == "tiembla":
            vib = math.sin(t * 36.0)
            mi.x += vib * 0.03
            md.x += -vib * 0.03
            tor_r += vib * 0.025
            cab_y += vib * 0.03
        elif ciclo == "empuja":
            pul = math.sin(t * 6.5) * 0.04
            mi.y -= pul
            md.y -= pul
            tor_p += pul * 0.5

        squash = 1.0 - 0.04 * (k - 1.0)
        s.cuerpo.scale = (1.0 / math.sqrt(max(0.7, squash)), 1.0 / math.sqrt(max(0.7, squash)), squash * (1.0 + resp * 0.015))
        s.raiz.location = (x, y_base, z_raiz)
        s.cuerpo.location = (0.0, 0.0, 0.92 - baja + resp * 0.014)
        s.cuerpo.rotation_euler = Euler((tor_p, tor_r, tor_y), "XYZ")
        s.pelvis.location = (0.0, 0.0, 0.90 - baja + resp * 0.010)
        if ciclo == "tirado":
            s.pelvis.rotation_euler = Euler((tor_p, tor_r, tor_y), "XYZ")
        else:
            s.pelvis.rotation_euler = Euler((tor_p * 0.5, tor_r * 0.5, tor_y * 0.5), "XYZ")

        m = D.get("mira", "camara")
        if m in MIRA:
            mira_yaw = MIRA[m]
        elif m in gente:
            dx = gente[m].dato.get("x", 0.0) - x
            mira_yaw = max(-0.82, min(0.82, dx * 0.28))
        else:
            mira_yaw = 0.0
        s.cuello.rotation_euler = Euler((cab_p + resp * 0.025, cab_r, mira_yaw * 0.72 + cab_y), "XYZ")

        f = CARAS.get(D.get("cara", "neutra"), CARAS["neutra"])
        blink = _parpadeo(t, s.seed)
        pup_dx, pup_dz = f["pup"]
        pup_yaw = max(-0.38, min(0.38, mira_yaw * 0.32 + pup_dx))
        pup_pit = max(-0.28, min(0.28, pup_dz + math.sin(t * 1.4 + (s.seed % 9)) * 0.02))

        for i, l in enumerate((-1, 1)):
            ps = _lerp(f["ps"], 0.02, blink)
            pi_v = _lerp(f["pi"], -0.02, blink)
            s.parp_sup[i].rotation_euler = Euler((ps, l * f["otilt"], 0.0), "XYZ")
            s.parp_inf[i].rotation_euler = Euler((pi_v, l * f["otilt"] * 0.4, 0.0), "XYZ")
            s.pup_piv[i].rotation_euler = Euler((-pup_pit, 0.0, pup_yaw), "XYZ")

            dc = f.get("ceja_izq" if i == 0 else "ceja_der", f["ceja"])
            dg = f.get("giro_izq" if i == 0 else "giro_der", f["giro"])
            bz = 0.45 + dc + resp * 0.008
            dz_eff = max(0.0, bz - 0.075 - 0.13)
            y_ojo_f = -0.585 - math.sqrt(max(0.0, 0.242 * 0.242 - dz_eff * dz_eff))
            extra_f = 0.022 if bz > 0.56 else 0.0
            by = min(_cabeza_y(0.275, bz) - 0.048 - extra_f, y_ojo_f - 0.020)
            s.cejas[i].location = (l * 0.275, by, bz)
            s.cejas[i].rotation_euler = Euler((-0.18, l * dg, 0.0), "XYZ")

        s._actualiza_boca(f, habla, t)

        vr = f["rubor"] > 0.08
        for rb in s.rubor:
            rb.hide_render = not vr
            rb.hide_viewport = not vr
            sc = 0.65 + 0.55 * f["rubor"]
            rb.scale = (sc, 1.0, sc)
        vl = f["lagrima"] > 0.1
        for i, lg in enumerate(s.lagrimas):
            lg.hide_render = not vl
            lg.hide_viewport = not vl
            if vl:
                drop = ((t * 1.9 + i * 0.5) % 1.0)
                lz = -0.05 - drop * 0.34
                lg.location = ((-1, 1)[i] * 0.275, _cabeza_y(0.275, lz) - 0.024, lz)
                s_l = 0.72 + 0.32 * math.sin(drop * math.pi)
                lg.scale = (s_l, s_l, s_l)

        M_cuerpo = Matrix.Translation(s.cuerpo.location) @ s.cuerpo.rotation_euler.to_matrix().to_4x4()
        fins = (mi, md)
        polos = (ci, cd)
        extra_cab = max(0.0, s.esc_cab - 1.0)
        for i, (b1, b2, codo, mano) in enumerate(s.brazos):
            l = (-1, 1)[i]
            h = M_cuerpo @ Vector((l * 0.39, 0.0, 0.74))
            if pose_nom == "encoge_hombros":
                h = h + Vector((0, 0, 0.12 * k))
            fin = fins[i].copy()
            if extra_cab > 0.01 and fin.z > 1.80 and abs(fin.x) > 0.65:
                fin.x += l * 1.05 * extra_cab
            dh = fin - h
            max_r = 1.02 + 0.40 * extra_cab
            if dh.length > max_r:
                fin = h + dh.normalized() * max_r
            c_mid = (h + fin) * 0.5 + polos[i]
            estira(b1, h, c_mid)
            estira(b2, c_mid, fin)
            codo.location = c_mid
            ant_dir = (fin - c_mid)
            if ant_dir.length < 1e-4:
                ant_dir = Vector((l * 0.3, -0.2, -1.0))
            ant_dir.normalize()
            mano.location = fin
            mano.rotation_mode = "QUATERNION"
            mano.rotation_quaternion = ant_dir.to_track_quat("Z", "Y")
            puno = s.punos[i]
            puno.location = fin - ant_dir * 0.035
            puno.rotation_mode = "QUATERNION"
            puno.rotation_quaternion = ant_dir.to_track_quat("Z", "Y")

        pies_pos = (pi, pd)
        for i, (m1, m2, rod) in enumerate(s.piernas):
            l = (-1, 1)[i]
            cad = M_cuerpo @ Vector((l * 0.21, 0.0, -0.02))
            tob = pies_pos[i] + Vector((0.0, 0.0, 0.22))
            if ciclo == "tirado":
                tob = cad + Vector((-0.74, -0.06, -0.22 if l == -1 else -0.12))
                tob.z = max(0.18, tob.z)
                dc = tob - cad
                long_p = min(0.76, max(0.28, dc.length))
                rod_off = max(0.05, math.sqrt(max(0.0, 0.39 * 0.39 - (long_p * 0.5) ** 2)))
                rmid = (cad + tob) * 0.5 + Vector((0.0, -rod_off - 0.04, 0.04))
                estira(m1, cad, rmid)
                estira(m2, rmid, tob)
                rod.location = rmid
                s.pies[i].location = Vector((tob.x - 0.14, tob.y, max(0.12, tob.z - 0.10)))
                s.pies[i].rotation_euler = Euler((0.08, tor_r, l * 0.10), "XYZ")
            else:
                dc = tob - cad
                long_p = min(0.76, max(0.28, dc.length))
                rod_off = max(0.04, math.sqrt(max(0.0, 0.39 * 0.39 - (long_p * 0.5) ** 2)))
                rmid = (cad + tob) * 0.5 + Vector((l * 0.02, -rod_off, 0.02))
                estira(m1, cad, rmid)
                estira(m2, rmid, tob)
                rod.location = rmid
                s.pies[i].location = pies_pos[i]
                s.pies[i].rotation_euler = Euler((pie_pitch[i], 0.0, l * 0.08), "XYZ")

        cab_local = M_cuerpo @ s.cuello.location
        s.cabeza = Vector((x, y_base, z_raiz)) + cab_local * e
