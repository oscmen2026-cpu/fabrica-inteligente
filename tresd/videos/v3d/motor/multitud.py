# Multitud ligera para llenar el fondo con 12 a 40 personas de caricatura.
# Agrupa la multitud en 4 fases animadas (≤8 objetos Blender en total, incluso con 40 personas).
# Totalmente determinista (semilla fija): el cuadro N siempre sale idéntico.
import math
import zlib
import bpy
import bmesh
from mathutils import Vector, Euler, Matrix
from base import color, oscuro, claro, vacio
from lugares_piezas import _anexa_mat


_PIELES = ("#f4c29f", "#e8a882", "#c8865e", "#9e6240", "#f6d4bc", "#d89c78")
_ROPAS = ("#e85d52", "#3a72d0", "#4db370", "#9c6ade", "#f2844c", "#4aa8b8", "#e86fa2", "#7588c8")
_PANTALONES = ("#343a5c", "#2d3545", "#4a435a", "#3d4d5e")
_PELOS = ("#2e1e18", "#593824", "#8c5c32", "#1e1a22", "#a86e3c", "#6e6875")


class _BatchCrowd:
    """Agrupa piezas de una fase de multitud en 1 malla suave + 1 malla de tinta horneada."""

    def __init__(self, nombre, padre):
        self.nombre = nombre
        self.padre = padre
        self.bm = bmesh.new()
        self.tinta = bmesh.new()
        self.mlist = []
        self.mmap = {}

    def _mat(self, c, brillo=True):
        k = (c, bool(brillo))
        idx = self.mmap.get(k)
        if idx is None:
            idx = len(self.mlist)
            self.mlist.append(k)
            self.mmap[k] = idx
        return idx

    def bola(self, p, r, c, e=(1, 1, 1), seg=10, anillos=6, borde=0.020, giro=(0, 0, 0), brillo=True):
        ex, ey, ez = e
        mat = Matrix.Translation(p) @ Euler(giro, "XYZ").to_matrix().to_4x4() @ Matrix.Diagonal((ex, ey, ez, 1.0))
        tmp = bmesh.new()
        bmesh.ops.create_uvsphere(tmp, u_segments=seg, v_segments=anillos, radius=r, matrix=mat)
        _anexa_mat(self.bm, tmp, self._mat(c, brillo), self.tinta if borde > 0 else None, float(borde))

    def tubo(self, a, b, r, c, r2=None, seg=8, borde=0.018, brillo=True):
        va, vb = Vector(a), Vector(b)
        d = vb - va
        if d.length < 1e-4:
            return
        mid = (va + vb) * 0.5
        rot = d.to_track_quat("Z", "Y").to_matrix().to_4x4()
        mat = Matrix.Translation(mid) @ rot
        rt = r if r2 is None else r2
        tmp = bmesh.new()
        bmesh.ops.create_cone(tmp, cap_ends=True, cap_tris=False, segments=seg, radius1=r, radius2=rt, depth=d.length, matrix=mat)
        _anexa_mat(self.bm, tmp, self._mat(c, brillo), self.tinta if borde > 0 else None, float(borde))

    def cilindro(self, p, r, h, c, r2=None, seg=10, borde=0.018, giro=(0, 0, 0), brillo=True):
        mat = Matrix.Translation(p) @ Euler(giro, "XYZ").to_matrix().to_4x4()
        rt = r if r2 is None else r2
        tmp = bmesh.new()
        bmesh.ops.create_cone(tmp, cap_ends=True, cap_tris=False, segments=seg, radius1=r, radius2=rt, depth=h, matrix=mat)
        _anexa_mat(self.bm, tmp, self._mat(c, brillo), self.tinta if borde > 0 else None, float(borde))

    def termina(self):
        if len(self.bm.verts) == 0:
            self.bm.free()
            self.tinta.free()
            return None
        self.bm.normal_update()
        me = bpy.data.meshes.new(self.nombre)
        self.bm.to_mesh(me)
        self.bm.free()
        for col, br in self.mlist:
            me.materials.append(color(col, br))
        if len(me.polygons) > 0:
            me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
        me.update()
        o = bpy.data.objects.new(self.nombre, me)
        bpy.context.collection.objects.link(o)
        o.parent = self.padre
        o.visible_shadow = False

        if len(self.tinta.verts) > 0:
            self.tinta.normal_update()
            mt = bpy.data.meshes.new(self.nombre + "_t")
            self.tinta.to_mesh(mt)
            self.tinta.free()
            mt.materials.append(color("#140f16", False))
            mt.update()
            ot = bpy.data.objects.new(self.nombre + "_t", mt)
            bpy.context.collection.objects.link(ot)
            ot.parent = self.padre
            ot.visible_shadow = False
        else:
            self.tinta.free()
        return o


def _pose_brazos(pose, idx):
    """Devuelve (mano_izq, mano_der) locales aproximadas con variación orgánica por persona."""
    h = _mix(idx * 37 + 11)
    dz1 = ((h % 100) / 100.0 - 0.5) * 0.30
    dz2 = (((h >> 8) % 100) / 100.0 - 0.5) * 0.30
    dx1 = (((h >> 16) % 100) / 100.0 - 0.5) * 0.14
    dx2 = (((h >> 22) % 100) / 100.0 - 0.5) * 0.14
    if pose == "celebra":
        if h % 3 == 0:
            return ((-0.74 + dx1, -0.18, 2.28 + dz1), (0.68 + dx2, -0.18, 1.98 + dz2))
        return ((-0.70 + dx1, -0.18, 2.12 + dz1), (0.74 + dx2, -0.18, 2.28 + dz2))
    if pose == "saluda":
        # Alterna mano izq/der y ángulo para evitar fila de clones robóticos
        if idx % 3 == 0:
            return ((-0.80 + dx1, -0.20, 2.02 + dz1), (0.50, -0.06, 0.86 + dz2 * 0.3))
        if idx % 3 == 1:
            return ((-0.50, -0.06, 0.86 + dz1 * 0.3), (0.80 + dx2, -0.20, 2.12 + dz2))
        return ((-0.74 + dx1, -0.18, 1.88 + dz1), (0.74 + dx2, -0.18, 1.72 + dz2))
    if pose == "rinde":
        if h % 3 == 0:
            return ((-0.74 + dx1, -0.14, 2.22 + dz1), (0.80 + dx2, -0.14, 1.94 + dz2))
        if h % 3 == 1:
            return ((-0.80 + dx1, -0.14, 1.96 + dz1), (0.74 + dx2, -0.14, 2.20 + dz2))
        return ((-0.76 + dx1, -0.14, 2.10 + dz1), (0.76 + dx2, -0.14, 2.04 + dz2))
    if pose == "susto":
        return ((-0.78 + dx1 * 0.6, -0.26, 1.88 + dz1 * 0.6), (0.78 + dx2 * 0.6, -0.26, 1.88 + dz2 * 0.6))
    if pose == "baila":
        modo = idx % 3
        if modo == 0:
            return ((-0.72 + dx1, -0.20, 2.04 + dz1), (0.66 + dx2, -0.18, 1.18 + dz2))
        if modo == 1:
            return ((-0.66 + dx1, -0.18, 1.18 + dz1), (0.72 + dx2, -0.20, 2.04 + dz2))
        return ((-0.76 + dx1, -0.22, 1.66 + dz1), (0.76 + dx2, -0.22, 1.66 - dz1))
    if pose == "señala":
        return ((-0.50, -0.06, 0.86), (0.84, -0.34, 1.48))
    if pose == "brazos_cruzados":
        return ((0.18, -0.44, 1.16), (-0.18, -0.48, 1.24))
    if pose == "manos_cintura":
        return ((-0.44, -0.12, 1.02), (0.44, -0.12, 1.02))
    if pose == "carga":
        return ((-0.32, -0.42, 1.18), (0.32, -0.42, 1.18))
    if pose == "empuja":
        return ((-0.32, -0.58, 1.28), (0.32, -0.58, 1.28))
    if pose == "encoge_hombros":
        return ((-0.66, -0.18, 1.38), (0.66, -0.18, 1.38))
    if pose == "piensa":
        return ((-0.46, -0.10, 0.88), (0.18, -0.52, 1.62))
    if pose == "camina":
        s = 1 if idx % 2 == 0 else -1
        return ((-0.52, -0.20 * s, 0.94), (0.52, 0.20 * s, 0.94))
    if pose == "corre":
        s = 1 if idx % 2 == 0 else -1
        return ((-0.54, -0.34 * s, 1.14), (0.54, 0.34 * s, 1.06))
    return ((-0.50, -0.06, 0.84), (0.50, -0.06, 0.84))


def _mix(x):
    """Mezclador determinista de 32 bits (splitmix32) para variedad real entre personas de la multitud."""
    x = (int(x) + 0x9E3779B9) & 0xFFFFFFFF
    x = ((x ^ (x >> 16)) * 0x85EBCA6B) & 0xFFFFFFFF
    x = ((x ^ (x >> 13)) * 0xC2B2AE35) & 0xFFFFFFFF
    return (x ^ (x >> 16)) & 0xFFFFFFFF


def _dibuja_persona(B, x, y, esc, yaw, piel, ropa, pant, pelo, c_tenis, estilo_pelo, pose, cara, idx, c_gorra=None):
    """Agrega una persona ligera pero encantadora al lote B, con pies firmes en z=0 y contorno más fino de fondo."""
    cy, sy = math.cos(yaw), math.sin(yaw)

    def pt(lx, ly, lz):
        rx = (lx * cy - ly * sy) * esc
        ry = (lx * sy + ly * cy) * esc
        return (x + rx, y + ry, lz * esc)

    # Piernas y tenis en z=0 (contorno fino para que el protagonista del frente resalte)
    baja = 0.24 if pose in ("sentado", "agachado") else 0.0
    for l in (-1, 1):
        B.tubo(pt(l * 0.17, 0.0, 0.14), pt(l * 0.18, 0.0, 0.78 - baja), 0.105 * esc, pant, r2=0.115 * esc, seg=7, borde=0.009 * esc)
        B.bola(pt(l * 0.18, -0.08, 0.09), 0.125 * esc, c_tenis, (0.95, 1.45, 0.68), seg=8, anillos=5, borde=0.008 * esc, giro=(0, 0, yaw))

    # Pelvis, torso redondeado y cuello (sin cabezas flotantes sobre cilindros planos)
    B.bola(pt(0, 0, 0.84 - baja), 0.29 * esc, pant, (1.12, 0.86, 0.62), seg=9, anillos=5, borde=0.010 * esc, giro=(0, 0, yaw))
    B.cilindro(pt(0, 0, 1.24 - baja), 0.34 * esc, 0.72 * esc, ropa, r2=0.29 * esc, seg=10, borde=0.011 * esc, giro=(0, 0, yaw))
    B.bola(pt(0, 0, 1.56 - baja), 0.32 * esc, ropa, (1.06, 0.86, 0.42), seg=9, anillos=5, borde=0.010 * esc, giro=(0, 0, yaw))
    B.cilindro(pt(0, 0, 1.72 - baja), 0.125 * esc, 0.22 * esc, piel, seg=7, borde=0.008 * esc)

    # Hombros redondeados + brazos y manos según pose
    mi, md = _pose_brazos(pose, idx)
    for l, m in ((-1, mi), (1, md)):
        h = (l * 0.30, 0.0, 1.48 - baja)
        m_adj = (m[0], m[1], m[2] - baja)
        B.bola(pt(*h), 0.102 * esc, ropa, seg=7, anillos=5, borde=0.008 * esc)
        B.tubo(pt(*h), pt(*m_adj), 0.094 * esc, ropa, r2=0.082 * esc, seg=7, borde=0.009 * esc)
        B.bola(pt(*m_adj), 0.092 * esc, piel, seg=7, anillos=5, borde=0.008 * esc)

    # Cabeza grande de caricatura con orejitas
    cz = 2.18 - baja
    B.bola(pt(0, 0, cz), 0.56 * esc, piel, (1.06, 0.96, 1.0), seg=12, anillos=8, borde=0.013 * esc, giro=(0, 0, yaw))
    for l in (-1, 1):
        B.bola(pt(l * 0.56, 0.02, cz + 0.01), 0.115 * esc, piel, (0.58, 0.82, 1.08), seg=7, anillos=5, borde=0.008 * esc, giro=(0, 0, yaw))

    # Pelo o gorra variado (si la ropa es blanca/bata, la gorra es cofia/gorro quirúrgico sin visera)
    es_bata = ropa.lower() in ("#f6f8fb", "#f5f5f2", "#ffffff", "#f4f6f8", "#eef4f7")
    if c_gorra:
        if es_bata:
            B.bola(pt(0, 0.02, cz + 0.17), 0.56 * esc, c_gorra, (1.05, 0.99, 0.72), seg=11, anillos=6, borde=0.011 * esc, giro=(0, 0, yaw))
            B.cilindro(pt(0, 0.02, cz + 0.16), 0.565 * esc, 0.10 * esc, oscuro(c_gorra, 0.16), seg=14, borde=0.008 * esc, giro=(0, 0, yaw))
        else:
            B.bola(pt(0, 0.01, cz + 0.14), 0.57 * esc, c_gorra, (1.04, 0.98, 0.78), seg=11, anillos=6, borde=0.011 * esc, giro=(0, 0, yaw))
            B.bola(pt(0, -0.44, cz + 0.18), 0.44 * esc, oscuro(c_gorra, 0.18), (0.98, 0.72, 0.18), seg=9, anillos=4, borde=0.008 * esc, giro=(0.12, 0, yaw))
    elif estilo_pelo == 0:
        B.bola(pt(0, 0.05, cz + 0.18), 0.56 * esc, pelo, (1.05, 0.96, 0.76), seg=11, anillos=6, borde=0.011 * esc, giro=(0, 0, yaw))
    elif estilo_pelo == 1:
        B.bola(pt(0, 0.06, cz + 0.18), 0.55 * esc, pelo, (1.04, 0.96, 0.74), seg=10, anillos=5, borde=0.010 * esc, giro=(0, 0, yaw))
        B.bola(pt(0, 0.24, cz + 0.62), 0.24 * esc, pelo, seg=8, anillos=5, borde=0.010 * esc)
    elif estilo_pelo == 2:
        B.bola(pt(0, 0.06, cz + 0.19), 0.55 * esc, pelo, (1.04, 0.95, 0.70), seg=10, anillos=5, borde=0.010 * esc, giro=(0, 0, yaw))
        B.bola(pt(0, -0.02, cz + 0.60), 0.14 * esc, pelo, (1.45, 0.85, 0.92), seg=8, anillos=5, borde=0.009 * esc, giro=(0, -0.35, yaw))
    else:
        g_col = _ROPAS[_mix(idx * 19 + 5) % len(_ROPAS)]
        B.bola(pt(0, 0.01, cz + 0.15), 0.57 * esc, g_col, (1.04, 0.98, 0.76), seg=10, anillos=6, borde=0.011 * esc, giro=(0, 0, yaw))
        B.bola(pt(0, -0.44, cz + 0.19), 0.43 * esc, oscuro(g_col, 0.18), (0.96, 0.70, 0.17), seg=8, anillos=4, borde=0.008 * esc, giro=(0.12, 0, yaw))

    # Ojos simpáticos más proporcionales (en terror/susto pupilas chiquitas y cejas bien altas)
    r_pup = 0.044 if cara == "terror" else (0.050 if cara == "susto" else 0.062)
    for l in (-1, 1):
        B.bola(pt(l * 0.19, -0.495, cz + 0.065), 0.105 * esc, "#faf9f5", (1, 0.46, 1.05), seg=8, anillos=5, borde=0.003 * esc, giro=(0, 0, yaw))
        B.bola(pt(l * 0.19, -0.538, cz + 0.065), r_pup * esc, "#18121c", (1, 0.42, 1.08), seg=7, anillos=4, borde=0, giro=(0, 0, yaw))
        B.bola(pt(l * 0.19 - 0.018, -0.562, cz + 0.086), (0.018 if cara in ("terror", "susto") else 0.021) * esc, "#ffffff", (1, 0.35, 1), seg=6, anillos=4, borde=0, giro=(0, 0, yaw))
        tilt = 0.36 if cara == "terror" else (0.28 if cara in ("triste", "llanto", "susto", "pena") else (-0.30 if cara in ("enojo", "asco") else 0.0))
        dz_c = 0.27 if cara == "terror" else (0.24 if cara in ("susto", "sorpresa") else 0.20)
        B.tubo(pt(l * 0.11, -0.530, cz + dz_c - tilt * 0.06), pt(l * 0.27, -0.502, cz + dz_c + tilt * 0.06), 0.022 * esc, oscuro(pelo, 0.18), seg=5, borde=0)

    # Boca amigable en arco (en terror grito grande con dientes)
    if cara in ("feliz", "risa", "presumido"):
        bh = 0.068 if cara == "risa" else 0.044
        bw = 0.125 if cara == "risa" else 0.102
        B.bola(pt(0, -0.532, cz - 0.175), bw * esc, "#451422", (1.22, 0.28, bh / bw), seg=8, anillos=4, borde=0, giro=(0, 0, yaw))
        if cara == "risa":
            B.bola(pt(0, -0.542, cz - 0.200), bw * 0.52 * esc, "#ee5c73", (1.05, 0.22, 0.36), seg=6, anillos=4, borde=0, giro=(0, 0, yaw))
        for l in (-1, 1):
            B.bola(pt(l * 0.30, -0.455, cz - 0.085), 0.070 * esc, "#ff8da1", (1.15, 0.24, 0.68), seg=6, anillos=4, borde=0, giro=(0, 0, yaw))
    elif cara == "terror":
        B.bola(pt(0, -0.545, cz - 0.185), 0.098 * esc, "#3a0e1a", (0.95, 0.30, 1.24), seg=8, anillos=5, borde=0, giro=(0, 0, yaw))
        B.bola(pt(0, -0.556, cz - 0.118), 0.068 * esc, "#faf9f5", (1.05, 0.22, 0.36), seg=6, anillos=4, borde=0, giro=(0, 0, yaw))
    elif cara in ("sorpresa", "susto"):
        B.bola(pt(0, -0.545, cz - 0.175), (0.084 if cara == "susto" else 0.076) * esc, "#3a0e1a", (0.85, 0.30, 1.12), seg=7, anillos=5, borde=0, giro=(0, 0, yaw))
    elif cara in ("enojo", "triste", "llanto", "asco"):
        B.tubo(pt(-0.10, -0.545, cz - 0.20), pt(0.0, -0.555, cz - 0.17), 0.024 * esc, "#3a0e1a", seg=5, borde=0)
        B.tubo(pt(0.0, -0.555, cz - 0.17), pt(0.10, -0.545, cz - 0.20), 0.024 * esc, "#3a0e1a", seg=5, borde=0)
    else:
        B.tubo(pt(-0.08, -0.545, cz - 0.175), pt(0.08, -0.545, cz - 0.175), 0.020 * esc, "#3a0e1a", seg=5, borde=0)


class Multitud:
    def __init__(self, d, semilla=0):
        self.d = d or {}
        n = max(1, min(40, int(self.d.get("n", 20))))
        self.pose = str(self.d.get("pose", "parado"))
        self.cara = str(self.d.get("cara", "feliz"))
        uniforme = self.d.get("uniforme", False)

        u_ropa = None
        u_pant = None
        u_gorra = None
        if isinstance(uniforme, str) and uniforme.startswith("#"):
            u_ropa = uniforme
            u_pant = oscuro(uniforme, 0.45)
        elif isinstance(uniforme, dict):
            u_ropa = uniforme.get("ropa", "#3a6fd0")
            u_pant = uniforme.get("pantalon", "#28304a")
            u_gorra = uniforme.get("gorra")
        elif uniforme:
            u_ropa = "#3a6fd0"
            u_pant = "#28304a"

        filas = int(self.d.get("filas", 3 if n > 24 else 2))
        filas = max(1, min(4, filas))
        y0 = float(self.d.get("y", 2.25))
        ancho = float(self.d.get("ancho", 13.4 if n >= 20 else 11.0))

        self.grupos = [vacio(f"crowd_g{i}") for i in range(4)]
        lotes = [_BatchCrowd(f"crowd_m{i}", self.grupos[i]) for i in range(4)]

        seed_base = _mix(zlib.adler32(f"{semilla}_{n}_{self.pose}_{self.cara}".encode("utf-8")))

        por_fila = [n // filas + (1 if f < n % filas else 0) for f in range(filas)]
        idx = 0
        for fi, cnt in enumerate(por_fila):
            if cnt <= 0:
                continue
            yf = y0 + fi * 0.78
            sep = ancho / max(1, cnt - 1) if cnt > 1 else 0.0
            stagger = (fi % 2) * (sep * 0.35)
            for j in range(cnt):
                h1 = _mix(seed_base + idx * 31)
                h2 = _mix(h1 + 13)
                h3 = _mix(h2 + 17)
                jx = ((h1 % 100) / 100.0 - 0.5) * min(0.34, sep * 0.28)
                jy = (((h1 >> 8) % 100) / 100.0 - 0.5) * 0.16
                x = (-ancho * 0.5 + j * sep + stagger * 0.5 + jx) if cnt > 1 else 0.0
                y = yf + jy
                esc = 0.84 + ((h2 % 100) / 100.0) * 0.10
                yaw = max(-0.42, min(0.42, -x * 0.055))

                piel = _PIELES[h1 % len(_PIELES)]
                if u_ropa:
                    ropa = claro(u_ropa, 0.12) if (h2 % 3 == 0) else (oscuro(u_ropa, 0.10) if (h2 % 3 == 1) else u_ropa)
                    pant = u_pant
                else:
                    ropa = _ROPAS[h2 % len(_ROPAS)]
                    pant = _PANTALONES[h3 % len(_PANTALONES)]
                pelo = _PELOS[(h2 >> 6) % len(_PELOS)]
                c_tenis = oscuro(pant, 0.25) if u_ropa else ("#e8433a" if (h3 % 3 == 0) else "#f5f3ee")
                estilo = (h3 >> 5) % 4

                g_i = idx % 4
                _dibuja_persona(lotes[g_i], x, y, esc, yaw, piel, ropa, pant, pelo, c_tenis, estilo, self.pose, self.cara, idx, c_gorra=u_gorra)
                idx += 1

        for L in lotes:
            L.termina()

    def anima(self, t, dur):
        p = self.pose
        for i, g in enumerate(self.grupos):
            ph = i * 1.45
            if p in ("celebra", "baila"):
                amp_z = 0.18 if p == "celebra" else 0.10
                vel = 7.2 if p == "celebra" else 6.6
                salto = abs(math.sin(t * vel + ph))
                g.location.z = salto * amp_z
                g.location.x = math.sin(t * (vel * 0.5) + ph) * (0.04 if p == "celebra" else 0.10)
            elif p == "saluda":
                g.location.z = abs(math.sin(t * 4.0 + ph)) * 0.05
                g.location.x = math.sin(t * 3.5 + ph) * 0.04
            elif p == "susto":
                g.location.z = abs(math.sin(t * 14.0 + ph)) * 0.04
                g.location.x = math.sin(t * 28.0 + ph) * 0.04
            elif p in ("camina", "corre"):
                vel = 11.0 if p == "corre" else 7.0
                g.location.z = abs(math.sin(t * vel + ph)) * 0.08
                g.location.x = 0.0
            else:
                g.location.z = math.sin(t * 2.2 + ph) * 0.025
                g.location.x = 0.0
