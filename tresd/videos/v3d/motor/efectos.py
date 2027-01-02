# Efectos visuales 3D de caricatura por plano:
#   polvo, estrellas, sudor, lineas_velocidad, humo, chispa,
#   signo_pregunta, signo_exclamacion, corazones, confeti, temblor.
# Todo es 100% determinista en función de (t, dur) con semilla fija (listo para 14 computadoras).
import math
import zlib
import bpy
import bmesh
from mathutils import Vector, Euler, Matrix
from base import color, vacio
from lugares_piezas import _anexa_mat


class _LoteFx:
    def __init__(self, padre):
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

    def bola(self, p, r, c, e=(1, 1, 1), seg=12, anillos=7, borde=0.014, giro=(0, 0, 0), brillo=True):
        ex, ey, ez = e
        mat = Matrix.Translation(p) @ Euler(giro, "XYZ").to_matrix().to_4x4() @ Matrix.Diagonal((ex, ey, ez, 1.0))
        tmp = bmesh.new()
        bmesh.ops.create_uvsphere(tmp, u_segments=seg, v_segments=anillos, radius=r, matrix=mat)
        _anexa_mat(self.bm, tmp, self._mat(c, brillo), self.tinta if borde > 0 else None, float(borde))

    def caja(self, p, t, c, borde=0.010, giro=(0, 0, 0), brillo=True):
        sx, sy, sz = t
        mat = Matrix.Translation(p) @ Euler(giro, "XYZ").to_matrix().to_4x4() @ Matrix.Diagonal((sx, sy, sz, 1.0))
        tmp = bmesh.new()
        bmesh.ops.create_cube(tmp, size=1.0, matrix=mat)
        _anexa_mat(self.bm, tmp, self._mat(c, brillo), self.tinta if borde > 0 else None, float(borde))

    def cono(self, p, r, h, c, seg=10, borde=0.010, giro=(0, 0, 0), brillo=True):
        mat = Matrix.Translation(p) @ Euler(giro, "XYZ").to_matrix().to_4x4()
        tmp = bmesh.new()
        bmesh.ops.create_cone(tmp, cap_ends=True, cap_tris=False, segments=seg, radius1=r, radius2=0.003, depth=h, matrix=mat)
        _anexa_mat(self.bm, tmp, self._mat(c, brillo), self.tinta if borde > 0 else None, float(borde))

    def tubo(self, a, b, r, c, r2=None, seg=10, borde=0.014, brillo=True):
        va, vb = Vector(a), Vector(b)
        d = vb - va
        if d.length < 1e-4:
            return
        mid = (va + vb) * 0.5
        rot = d.to_track_quat("Z", "Y").to_matrix().to_4x4()
        rt = r if r2 is None else r2
        tmp = bmesh.new()
        bmesh.ops.create_cone(tmp, cap_ends=True, cap_tris=False, segments=seg, radius1=r, radius2=rt, depth=d.length, matrix=Matrix.Translation(mid) @ rot)
        _anexa_mat(self.bm, tmp, self._mat(c, brillo), self.tinta if borde > 0 else None, float(borde))

    def tubo_curvo(self, pts, radios, c, seg=10, borde=0.016, brillo=True):
        P = [Vector(q) for q in pts]
        n = len(P)
        tmp = bmesh.new()
        anillos_v = []
        prev_n = Vector((0, 0, 1))
        for i, pt in enumerate(P):
            tan = (P[1] - P[0]).normalized() if i == 0 else ((P[-1] - P[-2]).normalized() if i == n - 1 else (P[i + 1] - P[i - 1]).normalized())
            if tan.length < 1e-6:
                tan = Vector((0, 0, 1))
            if i == 0:
                ref = Vector((0, 0, 1)) if abs(tan.z) < 0.85 else Vector((0, 1, 0))
                up = (ref - tan * ref.dot(tan)).normalized()
            else:
                up = prev_n - tan * prev_n.dot(tan)
                if up.length < 1e-5:
                    ref = Vector((1, 0, 0)) if abs(tan.x) < 0.9 else Vector((0, 1, 0))
                    up = (ref - tan * ref.dot(tan)).normalized()
                else:
                    up.normalize()
            side = up.cross(tan).normalized()
            prev_n = up
            r = radios[i]
            anillos_v.append([tmp.verts.new(pt + side * (math.cos(2 * math.pi * j / seg) * r) + up * (math.sin(2 * math.pi * j / seg) * r)) for j in range(seg)])
        for i in range(n - 1):
            f0, f1 = anillos_v[i], anillos_v[i + 1]
            for j in range(seg):
                j2 = (j + 1) % seg
                tmp.faces.new((f0[j], f0[j2], f1[j2], f1[j]))
        tmp.faces.new(list(reversed(anillos_v[0])))
        tmp.faces.new(anillos_v[-1])
        bmesh.ops.recalc_face_normals(tmp, faces=tmp.faces)
        _anexa_mat(self.bm, tmp, self._mat(c, brillo), self.tinta if borde > 0 else None, float(borde))

    def estrella(self, p, r_out, prof, c, borde=0.012, giro=(0, 0, 0)):
        """Estrella 3D de 5 puntas en el plano XZ."""
        r_in = r_out * 0.44
        tmp = bmesh.new()
        hy = prof * 0.5
        cf = tmp.verts.new((0, -hy, 0))
        cb = tmp.verts.new((0, hy, 0))
        af, ab = [], []
        for i in range(10):
            a = math.pi * 0.5 + i * math.pi / 5.0
            rad = r_out if i % 2 == 0 else r_in
            x, z = math.cos(a) * rad, math.sin(a) * rad
            af.append(tmp.verts.new((x, -hy, z)))
            ab.append(tmp.verts.new((x, hy, z)))
        for i in range(10):
            i2 = (i + 1) % 10
            tmp.faces.new((cf, af[i2], af[i]))
            tmp.faces.new((cb, ab[i], ab[i2]))
            tmp.faces.new((af[i], af[i2], ab[i2], ab[i]))
        mat = Matrix.Translation(p) @ Euler(giro, "XYZ").to_matrix().to_4x4()
        bmesh.ops.transform(tmp, matrix=mat, verts=tmp.verts)
        bmesh.ops.recalc_face_normals(tmp, faces=tmp.faces)
        _anexa_mat(self.bm, tmp, self._mat(c, True), self.tinta if borde > 0 else None, float(borde))

    def corazon(self, p, esc, c, borde=0.012, giro=(0, 0, 0)):
        seg_u, seg_v = 18, 7
        tmp = bmesh.new()
        def _pt(u, v):
            sx = 16.0 * (math.sin(u) ** 3)
            sz = 13.0 * math.cos(u) - 5.0 * math.cos(2 * u) - 2.0 * math.cos(3 * u) - math.cos(4 * u)
            s = math.sin(v)
            return Vector((sx * s, 6.2 * math.cos(v), (sz + 1.5) * s)) * (esc / 16.0)
        pf = tmp.verts.new(_pt(0, 0))
        pb = tmp.verts.new(_pt(0, math.pi))
        an = [[tmp.verts.new(_pt(2 * math.pi * iu / seg_u, math.pi * iv / seg_v)) for iu in range(seg_u)] for iv in range(1, seg_v)]
        for iu in range(seg_u):
            i2 = (iu + 1) % seg_u
            tmp.faces.new((pf, an[0][i2], an[0][iu]))
            tmp.faces.new((pb, an[-1][iu], an[-1][i2]))
        for iv in range(len(an) - 1):
            f0, f1 = an[iv], an[iv + 1]
            for iu in range(seg_u):
                i2 = (iu + 1) % seg_u
                tmp.faces.new((f0[iu], f0[i2], f1[i2], f1[iu]))
        mat = Matrix.Translation(p) @ Euler(giro, "XYZ").to_matrix().to_4x4()
        bmesh.ops.transform(tmp, matrix=mat, verts=tmp.verts)
        bmesh.ops.recalc_face_normals(tmp, faces=tmp.faces)
        _anexa_mat(self.bm, tmp, self._mat(c, True), self.tinta if borde > 0 else None, float(borde))

    def termina(self):
        if len(self.bm.verts) == 0:
            self.bm.free()
            self.tinta.free()
            return
        self.bm.normal_update()
        me = bpy.data.meshes.new("fx_m")
        self.bm.to_mesh(me)
        self.bm.free()
        for col, br in self.mlist:
            me.materials.append(color(col, br))
        if len(me.polygons) > 0:
            me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
        me.update()
        o = bpy.data.objects.new("fx_m", me)
        bpy.context.collection.objects.link(o)
        o.parent = self.padre
        o.visible_shadow = False
        if len(self.tinta.verts) > 0:
            self.tinta.normal_update()
            mt = bpy.data.meshes.new("fx_t")
            self.tinta.to_mesh(mt)
            self.tinta.free()
            mt.materials.append(color("#140f16", False))
            mt.update()
            ot = bpy.data.objects.new("fx_t", mt)
            bpy.context.collection.objects.link(ot)
            ot.parent = self.padre
            ot.visible_shadow = False
        else:
            self.tinta.free()


def _objetivo_pos(d, gente, por_defecto=(0.0, 0.0, 0.0)):
    """Resuelve posición base de un efecto según 'en' (actor) o (x, y, z)."""
    en = d.get("en")
    if en and en in gente:
        return gente[en].raiz.location.copy(), gente[en].cabeza.copy()
    if "x" in d or "y" in d or "z" in d:
        p = Vector((d.get("x", 0.0), d.get("y", 0.0), d.get("z", 0.0)))
        return p, p + Vector((0, 0, 2.2))
    g0 = next(iter(gente.values()), None)
    if g0:
        return g0.raiz.location.copy(), g0.cabeza.copy()
    p = Vector(por_defecto)
    return p, p + Vector((0, 0, 2.2))


class _FxBase:
    def __init__(self, d, semilla=0):
        self.d = d if isinstance(d, dict) else {"k": str(d)}
        self.k = self.d["k"]
        self.seed = zlib.adler32(f"{semilla}_{self.k}_{self.d.get('en', '')}".encode("utf-8"))
        self.raiz = vacio(f"fx_{self.k}")
        self.items = []

    def anima(self, t, dur, gente):
        pass


def _mix(x):
    """Mezclador determinista de 32 bits (splitmix32) para evitar patrones lineales de adler32."""
    x = (int(x) + 0x9E3779B9) & 0xFFFFFFFF
    x = ((x ^ (x >> 16)) * 0x85EBCA6B) & 0xFFFFFFFF
    x = ((x ^ (x >> 13)) * 0xC2B2AE35) & 0xFFFFFFFF
    return (x ^ (x >> 16)) & 0xFFFFFFFF


class _Polvo(_FxBase):
    def __init__(self, d, semilla=0):
        super().__init__(d, semilla)
        for i in range(7):
            p = vacio(f"polvo_{i}", padre=self.raiz)
            L = _LoteFx(p)
            col = "#f7f1e6" if i % 2 == 0 else "#ebe2d2"
            L.bola((0, 0, 0), 0.18, col, (1.42, 0.80, 0.62), seg=10, anillos=6, borde=0.008, brillo=False)
            L.termina()
            self.items.append(p)

    def anima(self, t, dur, gente):
        base, _ = _objetivo_pos(self.d, gente)
        for i, p in enumerate(self.items):
            u = ((t * 1.45 + i / len(self.items)) % 1.0)
            p.location = base + Vector((-0.25 - u * 1.35 + math.sin(i * 1.9) * 0.18, 0.25 + u * 0.25, 0.10 + u * 0.34))
            sc = (0.50 + 0.82 * math.sin(u * math.pi)) * float(self.d.get("talla", 1.0))
            p.scale = (sc, sc, sc)


class _Estrellas(_FxBase):
    def __init__(self, d, semilla=0):
        super().__init__(d, semilla)
        cols = ("#ffe047", "#ffcf2e", "#fff49c")
        for i in range(5):
            p = vacio(f"est_{i}", padre=self.raiz)
            L = _LoteFx(p)
            L.estrella((0, 0, 0), 0.17, 0.05, cols[i % 3], borde=0.008)
            L.termina()
            self.items.append(p)

    def anima(self, t, dur, gente):
        _, cab = _objetivo_pos(self.d, gente)
        esc = float(self.d.get("talla", 1.0))
        en = self.d.get("en")
        dz = 0.82 if (en and en in gente and gente[en].dato.get("pose") == "tirado") else 1.18
        for i, p in enumerate(self.items):
            a = t * 4.2 + i * (2.0 * math.pi / len(self.items))
            p.location = cab + Vector((math.cos(a) * 0.96 * esc, math.sin(a) * 0.38 * esc + 0.08, dz * esc + math.sin(a) * 0.09))
            p.rotation_euler = Euler((0.15, t * 2.5 + i, 0.0), "XYZ")
            s = (0.80 + 0.22 * math.sin(t * 7.0 + i)) * esc
            p.scale = (s, s, s)


class _Sudor(_FxBase):
    def __init__(self, d, semilla=0):
        super().__init__(d, semilla)
        for i in range(2):
            p = vacio(f"sudor_{i}", padre=self.raiz)
            L = _LoteFx(p)
            L.bola((0, 0, -0.04), 0.11, "#62d8ff", (0.78, 0.56, 1.05), seg=10, anillos=6, borde=0.012)
            L.cono((0, 0, 0.10), 0.08, 0.18, "#62d8ff", seg=10, borde=0.012)
            L.bola((-0.03, -0.055, -0.01), 0.03, "#e8fbff", (0.65, 0.35, 1.15), seg=6, anillos=4, borde=0)
            L.termina()
            self.items.append(p)

    def anima(self, t, dur, gente):
        _, cab = _objetivo_pos(self.d, gente)
        esc = float(self.d.get("talla", 1.0))
        for i, p in enumerate(self.items):
            u = (t * 1.15 + i * 0.48) % 1.0
            lado = 1.0 if i == 0 else -1.0
            p.location = cab + Vector((lado * (0.94 + u * 0.10) * esc, -0.35, (0.46 - u * 0.44) * esc))
            s = (0.75 + 0.42 * math.sin(u * math.pi)) * esc
            p.scale = (s, s, s)


class _LineasVelocidad(_FxBase):
    def __init__(self, d, semilla=0):
        super().__init__(d, semilla)
        self.meta = []
        # Bandas estilizadas en el fondo medio-alto (detrás del actor y del coche para no cruzar siluetas)
        alturas = (0.52, 0.92, 1.85, 2.35, 2.92, 3.42, 3.86, 4.30)
        for i in range(10):
            p = vacio(f"vel_{i}", padre=self.raiz)
            L = _LoteFx(p)
            col = "#ffffff" if i % 3 else "#9be8ff"
            h = _mix(self.seed + i * 17)
            lg = 1.25 + ((h % 100) / 100.0) * 1.10
            rad = 0.020 + ((h >> 8) % 2) * 0.008
            # Agujas afiladas sutiles en ambos extremos
            L.cono((lg * 0.5, 0, 0), rad, lg, col, seg=6, borde=0.0, giro=(0, math.pi * 0.5, 0))
            L.cono((-lg * 0.14, 0, 0), rad, lg * 0.28, col, seg=6, borde=0.0, giro=(0, -math.pi * 0.5, 0))
            L.termina()
            self.items.append(p)
            z = alturas[i % len(alturas)] + (((h >> 12) % 100) / 100.0 - 0.5) * 0.16
            y = 3.10 + (((h >> 16) % 100) / 100.0) * 1.15
            vel = 14.0 + ((h >> 20) % 5) * 2.6
            off = ((h >> 4) % 1000) / 1000.0
            self.meta.append((z, y, vel, off))

    def anima(self, t, dur, gente):
        esc = float(self.d.get("talla", 1.0))
        for i, p in enumerate(self.items):
            z, y, vel, off = self.meta[i]
            x = 8.0 - ((t * vel + off * 16.0) % 16.0)
            p.location = (x, y, z)
            p.scale = (esc, 1.0, esc)


class _Humo(_FxBase):
    def __init__(self, d, semilla=0):
        super().__init__(d, semilla)
        cols = ("#eef2f6", "#dfe6ee", "#d0d9e4")
        for i in range(6):
            p = vacio(f"humo_{i}", padre=self.raiz)
            L = _LoteFx(p)
            L.bola((0, 0, 0), 0.24, cols[i % 3], (1.22, 0.80, 0.86), seg=11, anillos=7, borde=0.008, brillo=False)
            L.termina()
            self.items.append(p)

    def anima(self, t, dur, gente):
        base, _ = _objetivo_pos(self.d, gente)
        ox = float(self.d.get("dx", 0.0))
        oy = 0.24 if self.d.get("en") else 0.0
        oz = float(self.d.get("dz", 0.22))
        esc = float(self.d.get("talla", 1.0))
        for i, p in enumerate(self.items):
            u = (t * 0.78 + i / len(self.items)) % 1.0
            drift = math.sin(u * 4.8 + i * 0.9) * 0.42 * u + u * 0.35
            p.location = base + Vector((ox + drift, oy + u * 0.16, oz + u * 2.15))
            s = (0.36 + 0.95 * math.sin(u * math.pi * 0.90)) * esc
            p.scale = (s, s, s)


class _Chispa(_FxBase):
    def __init__(self, d, semilla=0):
        super().__init__(d, semilla)
        cols = ("#fff38a", "#ffd23d", "#ff9e2c")
        for i in range(8):
            p = vacio(f"ch_{i}", padre=self.raiz)
            L = _LoteFx(p)
            L.estrella((0, 0, 0), 0.115, 0.032, cols[i % 3], borde=0.005)
            L.termina()
            self.items.append(p)

    def anima(self, t, dur, gente):
        _, cab = _objetivo_pos(self.d, gente)
        esc = float(self.d.get("talla", 1.0))
        for i, p in enumerate(self.items):
            u = (t * 1.9 + i * 0.18) % 1.0
            a = i * (2.0 * math.pi / len(self.items)) + 0.38
            # Siempre afuera del radio de la cabeza (0.83) y ligeramente atrás para nunca tapar ojos/boca
            rad = (1.02 + u * 0.62) * esc
            p.location = cab + Vector((math.cos(a) * rad, 0.16, math.sin(a) * rad * 0.82))
            p.rotation_euler.y = t * 5.0 + i
            s = (0.35 + 0.95 * math.sin(u * math.pi)) * esc
            p.scale = (s, s, s)


class _SignoPregunta(_FxBase):
    def __init__(self, d, semilla=0):
        super().__init__(d, semilla)
        L = _LoteFx(self.raiz)
        c = self.d.get("color", "#ffd23d")
        pts = [
            (-0.18, 0, 0.56), (-0.12, 0, 0.72), (0.04, 0, 0.76),
            (0.18, 0, 0.66), (0.18, 0, 0.48), (0.02, 0, 0.36), (0.0, 0, 0.22),
        ]
        L.tubo_curvo(pts, [0.088] * len(pts), c, seg=10, borde=0.016)
        L.bola((0.0, 0, 0.04), 0.095, c, seg=10, anillos=6, borde=0.016)
        L.termina()

    def anima(self, t, dur, gente):
        _, cab = _objetivo_pos(self.d, gente)
        esc = float(self.d.get("talla", 1.0)) * 0.82
        lado = float(self.d.get("lado", 1.0))
        pop = 1.0 if t > 0.28 else (1.0 - math.exp(-8.0 * t) * math.cos(t * 14.0))
        self.raiz.location = cab + Vector((lado * 1.32 * esc, -0.25, (0.56 + math.sin(t * 4.5) * 0.07) * esc))
        self.raiz.rotation_euler = Euler((0, math.sin(t * 3.5) * 0.14, 0), "XYZ")
        s = max(0.05, pop) * esc
        self.raiz.scale = (s, s, s)


class _SignoExclamacion(_FxBase):
    def __init__(self, d, semilla=0):
        super().__init__(d, semilla)
        L = _LoteFx(self.raiz)
        c = self.d.get("color", "#ff3b4e")
        L.tubo((0, 0, 0.26), (0, 0, 0.80), 0.068, c, r2=0.115, seg=12, borde=0.016)
        L.bola((0, 0, 0.06), 0.095, c, seg=10, anillos=6, borde=0.016)
        L.termina()

    def anima(self, t, dur, gente):
        _, cab = _objetivo_pos(self.d, gente)
        esc = float(self.d.get("talla", 1.0)) * 0.80
        lado = float(self.d.get("lado", -1.0))
        pop = 1.0 if t > 0.25 else (1.0 - math.exp(-9.0 * t) * math.cos(t * 16.0))
        self.raiz.location = cab + Vector((lado * 1.18 * esc, -0.25, (0.40 + abs(math.sin(t * 6.0)) * 0.08) * esc))
        self.raiz.rotation_euler = Euler((0, -0.10 * (-lado) + math.sin(t * 8.0) * 0.05, 0), "XYZ")
        s = max(0.05, pop) * esc
        self.raiz.scale = (s, s, s)


class _Corazones(_FxBase):
    def __init__(self, d, semilla=0):
        super().__init__(d, semilla)
        cols = ("#ff3b63", "#ff7597", "#ff4f7a")
        for i in range(6):
            p = vacio(f"cor_{i}", padre=self.raiz)
            L = _LoteFx(p)
            L.corazon((0, 0, 0), 0.145 + (i % 2) * 0.03, cols[i % 3], borde=0.008)
            L.termina()
            self.items.append(p)

    def anima(self, t, dur, gente):
        _, cab = _objetivo_pos(self.d, gente)
        esc = float(self.d.get("talla", 1.0))
        for i, p in enumerate(self.items):
            u = (t * 0.68 + i / len(self.items)) % 1.0
            lado = -1.0 if i % 2 == 0 else 1.0
            dx = lado * (1.16 + (i % 3) * 0.22) + math.sin(u * 5.2 + i) * 0.10
            p.location = cab + Vector((dx * esc, 0.22, (-0.08 + u * 1.28) * esc))
            p.rotation_euler = Euler((0, math.sin(t * 3.5 + i) * 0.22, 0), "XYZ")
            s = (0.45 + 0.72 * math.sin(u * math.pi)) * esc
            p.scale = (s, s, s)


class _Confeti(_FxBase):
    def __init__(self, d, semilla=0):
        super().__init__(d, semilla)
        cols = ("#ff4f6d", "#ffd24c", "#3cc8b4", "#4b80ff", "#ff8c2e", "#b06cf0")
        self.grupos = [vacio(f"conf_g{i}", padre=self.raiz) for i in range(6)]
        lotes = [_LoteFx(g) for g in self.grupos]
        for i in range(42):
            h = _mix(self.seed + i * 29)
            h2 = _mix(h + 7)
            x = -6.0 + ((h % 1000) / 1000.0) * 12.0
            y = 0.5 + ((h2 % 100) / 100.0) * 2.9
            z = 1.6 + (((h >> 12) % 100) / 100.0) * 4.2
            gx = ((h2 >> 8) % 100) / 28.0
            gy = ((h2 >> 16) % 100) / 28.0
            gz = ((h >> 20) % 100) / 28.0
            gi = i % 6
            lotes[gi].caja((x, y, z), (0.15, 0.02, 0.085), cols[i % len(cols)], borde=0.003, giro=(gx, gy, gz))
        for L in lotes:
            L.termina()

    def anima(self, t, dur, gente):
        for i, g in enumerate(self.grupos):
            ph = i * 1.15
            u = (t * 0.42 + i / 6.0) % 1.0
            g.location.z = 0.75 - u * 1.50
            g.location.x = math.sin(t * 2.4 + ph) * 0.45
            g.location.y = math.cos(t * 1.8 + ph) * 0.12


class _Temblor(_FxBase):
    """Efecto de temblor: se aplica directamente en la cámara (ver extraer_temblor)."""
    pass


FX = {
    "polvo": _Polvo,
    "estrellas": _Estrellas,
    "sudor": _Sudor,
    "lineas_velocidad": _LineasVelocidad,
    "humo": _Humo,
    "chispa": _Chispa,
    "signo_pregunta": _SignoPregunta,
    "signo_exclamacion": _SignoExclamacion,
    "corazones": _Corazones,
    "confeti": _Confeti,
    "temblor": _Temblor,
}


def arma(lista_fx, semilla=0):
    """Instancia los efectos pedidos en un plano (acepta strings o dicts {'k': ...})."""
    out = []
    for i, item in enumerate(lista_fx or []):
        d = {"k": item} if isinstance(item, str) else dict(item)
        k = d.get("k")
        if k in FX:
            out.append(FX[k](d, semilla=semilla * 31 + i))
    return out


def fuerza_temblor(lista_fx):
    """Si el plano pide «temblor» en fx, devuelve su fuerza (0.0 si no)."""
    f = 0.0
    for item in (lista_fx or []):
        if item == "temblor":
            f = max(f, 0.14)
        elif isinstance(item, dict) and item.get("k") == "temblor":
            f = max(f, float(item.get("fuerza", 0.14)))
    return f
