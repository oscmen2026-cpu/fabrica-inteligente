# Objetos sueltos (38 objetos reconocibles de caricatura).
# Cada uno se arma en el origen con _LoteObj (≤2 mallas multimaterial + 1 cáscara de tinta).
# anima() los coloca en la mano derecha/izquierda («en» + «mano»: "der"|"izq"|"ambas") o los mueve de (x,y,z) a «hasta».
import math
import bpy
import bmesh
from mathutils import Vector, Euler, Matrix
from base import color, vacio, oscuro, claro
from lugares_piezas import _anexa_mat


class _LoteObj:
    """Constructor rápido por lotes para objetos padre-e-hijo con contorno de tinta horneado."""

    def __init__(self, padre):
        self.padre = padre
        self._grupos = {}
        self._mats = {}
        self._tinta = bmesh.new()

    def _destino(self, c, brillo=True, suave=True, sombra=True):
        k = (bool(suave), bool(sombra))
        bm = self._grupos.get(k)
        if bm is None:
            bm = bmesh.new()
            self._grupos[k] = bm
            self._mats[k] = ([], {})
        mlist, mmap = self._mats[k]
        mk = (c, bool(brillo))
        idx = mmap.get(mk)
        if idx is None:
            idx = len(mlist)
            mlist.append(mk)
            mmap[mk] = idx
        return bm, idx

    def caja(self, p, t, c, borde=0.014, giro=(0, 0, 0), brillo=True, bisel=0.0, seg_bisel=1, sombra=True):
        sx, sy, sz = (max(0.004, abs(v)) for v in t)
        mat = Matrix.Translation(p) @ Euler(giro, "XYZ").to_matrix().to_4x4()
        use_bisel = bisel >= 0.008 and min(sx, sy, sz) >= 0.04
        tmp = bmesh.new()
        if use_bisel:
            bmesh.ops.create_cube(tmp, size=1.0)
            bmesh.ops.scale(tmp, vec=(sx, sy, sz), verts=tmp.verts)
            off = min(bisel, min(sx, sy, sz) * 0.30)
            if off > 0.002:
                bmesh.ops.bevel(
                    tmp,
                    geom=list(tmp.edges),
                    offset=off,
                    segments=seg_bisel,
                    profile=0.5,
                    affect="EDGES",
                    clamp_overlap=True,
                )
            bmesh.ops.transform(tmp, matrix=mat, verts=tmp.verts)
            bmesh.ops.recalc_face_normals(tmp, faces=tmp.faces)
            bm, idx = self._destino(c, brillo, True, sombra)
        else:
            bmesh.ops.create_cube(tmp, size=1.0, matrix=mat @ Matrix.Diagonal((sx, sy, sz, 1.0)))
            bm, idx = self._destino(c, brillo, False, sombra)
        _anexa_mat(bm, tmp, idx, self._tinta if borde > 0 else None, float(borde))

    def cilindro(self, p, r, h, c, seg=16, r2=None, borde=0.014, giro=(0, 0, 0), brillo=True, suave=None, sombra=True):
        r1 = max(0.003, abs(r))
        rt = r1 if r2 is None else max(0.003, abs(r2))
        hh = max(0.004, abs(h))
        mat = Matrix.Translation(p) @ Euler(giro, "XYZ").to_matrix().to_4x4()
        sv = (seg >= 10) if suave is None else suave
        tmp = bmesh.new()
        bmesh.ops.create_cone(tmp, cap_ends=True, cap_tris=False, segments=seg, radius1=r1, radius2=rt, depth=hh, matrix=mat)
        bm, idx = self._destino(c, brillo, sv, sombra)
        _anexa_mat(bm, tmp, idx, self._tinta if borde > 0 else None, float(borde))

    def cono(self, p, r, h, c, seg=14, borde=0.014, giro=(0, 0, 0), brillo=True, sombra=True):
        self.cilindro(p, r, h, c, seg=seg, r2=0.003, borde=borde, giro=giro, brillo=brillo, sombra=sombra)

    def tubo(self, a, b, r, c, r2=None, seg=10, borde=0.012, brillo=True, sombra=True):
        va, vb = Vector(a), Vector(b)
        d = vb - va
        if d.length < 1e-5:
            return
        mid = (va + vb) * 0.5
        rot = d.to_track_quat("Z", "Y").to_matrix().to_4x4()
        mat = Matrix.Translation(mid) @ rot
        r1 = max(0.003, abs(r))
        rt = r1 if r2 is None else max(0.003, abs(r2))
        tmp = bmesh.new()
        bmesh.ops.create_cone(tmp, cap_ends=True, cap_tris=False, segments=seg, radius1=r1, radius2=rt, depth=max(0.006, d.length), matrix=mat)
        bm, idx = self._destino(c, brillo, True, sombra)
        _anexa_mat(bm, tmp, idx, self._tinta if borde > 0 else None, float(borde))

    def bola(self, p, r, c, e=(1, 1, 1), seg=14, anillos=8, borde=0.014, giro=(0, 0, 0), brillo=True, sombra=True):
        rr = max(0.003, abs(r))
        ex, ey, ez = (max(0.05, abs(v)) for v in e)
        mat = Matrix.Translation(p) @ Euler(giro, "XYZ").to_matrix().to_4x4() @ Matrix.Diagonal((ex, ey, ez, 1.0))
        tmp = bmesh.new()
        bmesh.ops.create_uvsphere(tmp, u_segments=seg, v_segments=anillos, radius=rr, matrix=mat)
        bm, idx = self._destino(c, brillo, True, sombra)
        _anexa_mat(bm, tmp, idx, self._tinta if borde > 0 else None, float(borde))

    def toro(self, R, r, c, p=(0, 0, 0), seg_maj=18, seg_min=8, borde=0.012, giro=(0, 0, 0), brillo=True, arco=2 * math.pi, ex=1.0, ey=1.0, sombra=True):
        cerrado = abs(arco - 2 * math.pi) < 1e-4
        n_maj = seg_maj if cerrado else seg_maj + 1
        tmp = bmesh.new()
        anillos_v = []
        for i in range(n_maj):
            th = (2 * math.pi * i / seg_maj) if cerrado else (-arco * 0.5 + arco * i / seg_maj)
            ct, st = math.cos(th), math.sin(th)
            fila = []
            for j in range(seg_min):
                ph = 2 * math.pi * j / seg_min
                cp, sp = math.cos(ph), math.sin(ph)
                rad = R + r * cp
                fila.append(tmp.verts.new((ct * rad * ex, st * rad * ey, r * sp)))
            anillos_v.append(fila)
        for i in range(seg_maj):
            f0 = anillos_v[i]
            f1 = anillos_v[(i + 1) % seg_maj] if cerrado else anillos_v[i + 1]
            for j in range(seg_min):
                j2 = (j + 1) % seg_min
                tmp.faces.new((f0[j], f1[j], f1[j2], f0[j2]))
        if not cerrado:
            tmp.faces.new(list(reversed(anillos_v[0])))
            tmp.faces.new(anillos_v[-1])
        mat = Matrix.Translation(p) @ Euler(giro, "XYZ").to_matrix().to_4x4()
        bmesh.ops.transform(tmp, matrix=mat, verts=tmp.verts)
        bmesh.ops.recalc_face_normals(tmp, faces=tmp.faces)
        bm, idx = self._destino(c, brillo, True, sombra)
        _anexa_mat(bm, tmp, idx, self._tinta if borde > 0 else None, float(borde))

    def tubo_curvo(self, pts, radios, c, seg=10, borde=0.012, brillo=True, sombra=True, escala_y=1.0, escala_z=1.0):
        P = [Vector(q) for q in pts]
        n = len(P)
        tmp = bmesh.new()
        anillos_v = []
        prev_n = Vector((0, 0, 1))
        for i, pt in enumerate(P):
            if i == 0:
                tan = (P[1] - P[0]).normalized()
            elif i == n - 1:
                tan = (P[-1] - P[-2]).normalized()
            else:
                tan = (P[i + 1] - P[i - 1]).normalized()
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
            fila = []
            for j in range(seg):
                ang = 2 * math.pi * j / seg
                off = side * (math.cos(ang) * r) + up * (math.sin(ang) * r * escala_z)
                if escala_y != 1.0:
                    off.y *= escala_y
                fila.append(tmp.verts.new(pt + off))
            anillos_v.append(fila)
        for i in range(n - 1):
            f0, f1 = anillos_v[i], anillos_v[i + 1]
            for j in range(seg):
                j2 = (j + 1) % seg
                tmp.faces.new((f0[j], f0[j2], f1[j2], f1[j]))
        tmp.faces.new(list(reversed(anillos_v[0])))
        tmp.faces.new(anillos_v[-1])
        bmesh.ops.recalc_face_normals(tmp, faces=tmp.faces)
        bm, idx = self._destino(c, brillo, True, sombra)
        _anexa_mat(bm, tmp, idx, self._tinta if borde > 0 else None, float(borde))

    def prisma_tri(self, p, ancho, alto, prof, c, borde=0.012, giro=(0, 0, 0), brillo=True, sombra=True):
        hw, hh, hd = ancho * 0.5, alto * 0.5, prof * 0.5
        tmp = bmesh.new()
        vf = [tmp.verts.new((-hw, -hd, hh)), tmp.verts.new((hw, -hd, hh)), tmp.verts.new((0, -hd, -hh))]
        vb = [tmp.verts.new((-hw, hd, hh)), tmp.verts.new((hw, hd, hh)), tmp.verts.new((0, hd, -hh))]
        tmp.faces.new((vf[0], vf[2], vf[1]))
        tmp.faces.new((vb[0], vb[1], vb[2]))
        for i in range(3):
            i2 = (i + 1) % 3
            tmp.faces.new((vf[i], vf[i2], vb[i2], vb[i]))
        mat = Matrix.Translation(p) @ Euler(giro, "XYZ").to_matrix().to_4x4()
        bmesh.ops.transform(tmp, matrix=mat, verts=tmp.verts)
        bmesh.ops.recalc_face_normals(tmp, faces=tmp.faces)
        bm, idx = self._destino(c, brillo, False, sombra)
        _anexa_mat(bm, tmp, idx, self._tinta if borde > 0 else None, float(borde))

    def corazon_malla(self, p, esc, c, borde=0.014, giro=(0, 0, 0), brillo=True, sombra=True):
        """Corazón 3D gordito paramétrico en plano XZ (mira hacia -Y)."""
        seg_u, seg_v = 24, 10
        tmp = bmesh.new()
        def _pt(u, v):
            sx = 16.0 * (math.sin(u) ** 3)
            sz = 13.0 * math.cos(u) - 5.0 * math.cos(2 * u) - 2.0 * math.cos(3 * u) - math.cos(4 * u)
            s = math.sin(v)
            prof = 6.6 * math.cos(v)
            return Vector((sx * s, prof, (sz + 1.5) * s)) * (esc / 16.0)
        p_f = tmp.verts.new(_pt(0, 0))
        p_b = tmp.verts.new(_pt(0, math.pi))
        anillos = []
        for iv in range(1, seg_v):
            v = math.pi * iv / seg_v
            fila = [tmp.verts.new(_pt(2.0 * math.pi * iu / seg_u, v)) for iu in range(seg_u)]
            anillos.append(fila)
        for iu in range(seg_u):
            i2 = (iu + 1) % seg_u
            tmp.faces.new((p_f, anillos[0][i2], anillos[0][iu]))
            tmp.faces.new((p_b, anillos[-1][iu], anillos[-1][i2]))
        for iv in range(len(anillos) - 1):
            f0, f1 = anillos[iv], anillos[iv + 1]
            for iu in range(seg_u):
                i2 = (iu + 1) % seg_u
                tmp.faces.new((f0[iu], f0[i2], f1[i2], f1[iu]))
        mat = Matrix.Translation(p) @ Euler(giro, "XYZ").to_matrix().to_4x4()
        bmesh.ops.transform(tmp, matrix=mat, verts=tmp.verts)
        bmesh.ops.recalc_face_normals(tmp, faces=tmp.faces)
        bm, idx = self._destino(c, brillo, True, sombra)
        _anexa_mat(bm, tmp, idx, self._tinta if borde > 0 else None, float(borde))

    def arco_cuña(self, R, grosor, c, p=(0, 0, 0), seg=18, r_in=0.0, a0=-math.pi * 0.5, a1=math.pi * 0.5, borde=0.012, giro=(0, 0, 0), brillo=True):
        """Sector o banda circular en plano XZ con espesor en Y (ideal para rebanada de sandía)."""
        tmp = bmesh.new()
        hy = grosor * 0.5
        if r_in <= 0.001:
            cf = tmp.verts.new((0, -hy, 0))
            cb = tmp.verts.new((0, hy, 0))
            af = []
            ab = []
            for i in range(seg + 1):
                a = a0 + (a1 - a0) * (i / seg)
                x, z = math.sin(a) * R, -math.cos(a) * R
                af.append(tmp.verts.new((x, -hy, z)))
                ab.append(tmp.verts.new((x, hy, z)))
            for i in range(seg):
                tmp.faces.new((cf, af[i], af[i + 1]))
                tmp.faces.new((cb, ab[i + 1], ab[i]))
                tmp.faces.new((af[i], ab[i], ab[i + 1], af[i + 1]))
            tmp.faces.new((cf, cb, ab[0], af[0]))
            tmp.faces.new((cf, af[-1], ab[-1], cb))
        else:
            if_v, ib_v, of_v, ob_v = [], [], [], []
            for i in range(seg + 1):
                a = a0 + (a1 - a0) * (i / seg)
                sa, ca = math.sin(a), -math.cos(a)
                if_v.append(tmp.verts.new((sa * r_in, -hy, ca * r_in)))
                ib_v.append(tmp.verts.new((sa * r_in, hy, ca * r_in)))
                of_v.append(tmp.verts.new((sa * R, -hy, ca * R)))
                ob_v.append(tmp.verts.new((sa * R, hy, ca * R)))
            for i in range(seg):
                tmp.faces.new((if_v[i], of_v[i], of_v[i + 1], if_v[i + 1]))
                tmp.faces.new((ib_v[i], ib_v[i + 1], ob_v[i + 1], ob_v[i]))
                tmp.faces.new((of_v[i], ob_v[i], ob_v[i + 1], of_v[i + 1]))
                tmp.faces.new((if_v[i], if_v[i + 1], ib_v[i + 1], ib_v[i]))
            tmp.faces.new((if_v[0], ib_v[0], ob_v[0], of_v[0]))
            tmp.faces.new((if_v[-1], of_v[-1], ob_v[-1], ib_v[-1]))
        mat = Matrix.Translation(p) @ Euler(giro, "XYZ").to_matrix().to_4x4()
        bmesh.ops.transform(tmp, matrix=mat, verts=tmp.verts)
        bmesh.ops.recalc_face_normals(tmp, faces=tmp.faces)
        bm, idx = self._destino(c, brillo, True, True)
        _anexa_mat(bm, tmp, idx, self._tinta if borde > 0 else None, float(borde))

    def termina(self):
        objs = []
        for (suave, sombra), bm in self._grupos.items():
            if len(bm.verts) == 0:
                bm.free()
                continue
            bm.normal_update()
            me = bpy.data.meshes.new("obj_m")
            bm.to_mesh(me)
            bm.free()
            for col, br in self._mats[(suave, sombra)][0]:
                me.materials.append(color(col, br))
            if suave and len(me.polygons) > 0:
                me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
            me.update()
            o = bpy.data.objects.new("obj_m", me)
            bpy.context.collection.objects.link(o)
            o.parent = self.padre
            if not sombra:
                o.visible_shadow = False
            objs.append(o)
        if len(self._tinta.verts) > 0:
            self._tinta.normal_update()
            me = bpy.data.meshes.new("obj_tinta")
            self._tinta.to_mesh(me)
            self._tinta.free()
            me.materials.append(color("#140f16", False))
            me.update()
            o = bpy.data.objects.new("obj_tinta", me)
            bpy.context.collection.objects.link(o)
            o.parent = self.padre
            o.visible_shadow = False
            objs.append(o)
        else:
            self._tinta.free()
        return objs


# ==================== COMIDA Y BEBIDA ====================

def pizza(r):
    L = _LoteObj(r)
    # Pizza redonda ligeramente inclinada hacia la cámara para que siempre se lea
    L.cilindro((0, 0, 0.0), 0.48, 0.056, "#d99546", seg=22, borde=0.014)
    L.toro(0.48, 0.062, "#e09f4c", (0, 0, 0.02), seg_maj=22, seg_min=8, borde=0.013)
    L.cilindro((0, 0, 0.032), 0.43, 0.026, "#e03e32", seg=20, borde=0)
    L.cilindro((0, 0, 0.050), 0.395, 0.028, "#ffd24c", seg=20, borde=0)
    # líneas de corte suaves
    for a in (0.0, math.pi * 0.25, math.pi * 0.5, math.pi * 0.75):
        L.caja((0, 0, 0.065), (0.78, 0.013, 0.012), "#d6942a", borde=0, giro=(0, 0, a), sombra=False)
    # pepperoni + albahaca
    peps = [(0.0, 0.0), (0.205, 0.07), (-0.195, 0.12), (0.12, -0.205), (-0.155, -0.19), (0.24, -0.085), (-0.02, 0.255)]
    for px, py in peps:
        L.cilindro((px, py, 0.072), 0.074, 0.018, "#c82d28", seg=12, borde=0.005, sombra=False)
        L.bola((px + 0.018, py - 0.012, 0.081), 0.014, "#ff786e", (1, 1, 0.4), seg=6, anillos=4, borde=0, sombra=False)
    for hx, hy, hg in ((0.14, 0.22, 0.5), (-0.255, -0.02, -0.6), (0.035, -0.10, 1.2), (-0.07, 0.12, -0.2)):
        L.bola((hx, hy, 0.078), 0.040, "#46a84e", (1.4, 0.7, 0.35), seg=8, anillos=5, borde=0.004, giro=(0, 0, hg), sombra=False)
    L.termina()


def taza(r):
    L = _LoteObj(r)
    L.cilindro((0, 0, 0.0), 0.18, 0.38, "#e8433a", seg=18, r2=0.20, borde=0.013)
    L.toro(0.195, 0.026, "#fff7ed", (0, 0, 0.18), seg_maj=18, seg_min=7, borde=0.008)
    L.cilindro((0, 0, 0.16), 0.165, 0.03, "#4a2c1d", seg=16, borde=0, sombra=False)
    # asa curva real (toro lateral)
    L.toro(0.11, 0.030, "#e8433a", (0.20, 0, 0.02), seg_maj=14, seg_min=7, borde=0.010, giro=(math.pi * 0.5, 0, 0), arco=math.pi * 1.15)
    # franja decorativa blanca
    L.toro(0.188, 0.016, "#ffd24c", (0, 0, -0.08), seg_maj=18, seg_min=6, borde=0, sombra=False)
    # vaporcito
    L.tubo_curvo([(-0.06, 0, 0.24), (-0.02, 0, 0.32), (-0.07, 0, 0.40)], [0.018, 0.022, 0.014], "#f6f8fa", seg=7, borde=0, sombra=False)
    L.tubo_curvo([(0.05, 0, 0.26), (0.09, 0, 0.35), (0.04, 0, 0.44)], [0.016, 0.020, 0.012], "#f6f8fa", seg=7, borde=0, sombra=False)
    L.termina()


def sandia(r):
    L = _LoteObj(r)
    # Rebanada clásica de sandía con cáscara verde, franja blanca y pulpa roja con semillas
    L.arco_cuña(0.46, 0.16, "#389c46", (0, 0, 0.20), seg=20, r_in=0.38, a0=-1.18, a1=1.18, borde=0.012)
    L.arco_cuña(0.39, 0.148, "#f4f8e8", (0, 0, 0.20), seg=20, r_in=0.33, a0=-1.18, a1=1.18, borde=0.008)
    L.arco_cuña(0.34, 0.132, "#f04658", (0, 0, 0.20), seg=20, r_in=0.0, a0=-1.18, a1=1.18, borde=0.012)
    for sx, sz in ((-0.16, -0.02), (0.0, 0.02), (0.16, -0.02), (-0.09, -0.10), (0.09, -0.10), (0.0, -0.14)):
        for sy in (-0.068, 0.068):
            L.bola((sx, sy, sz + 0.12), 0.022, "#1c1820", (0.7, 0.55, 1.4), seg=7, anillos=5, borde=0, sombra=False)
    L.termina()


def torta(r):
    L = _LoteObj(r)
    # Pan inferior y superior (telera / bolillo alargado)
    L.bola((0, 0, -0.09), 0.26, "#d48d42", (1.65, 1.05, 0.42), seg=18, anillos=8, borde=0.013)
    # Jamón, queso, tomate, aguacate y lechuga ondulada
    L.bola((0, 0, -0.02), 0.25, "#eb8b84", (1.68, 1.08, 0.18), seg=14, anillos=6, borde=0.008)
    L.caja((0, 0, 0.02), (0.74, 0.48, 0.045), "#ffd24c", borde=0.008, giro=(0, 0, 0.08))
    for lx in (-0.28, -0.09, 0.10, 0.28):
        L.bola((lx, -0.22, 0.04), 0.09, "#52b856", (1.2, 0.75, 0.55), seg=8, anillos=6, borde=0.007)
        L.bola((lx, 0.22, 0.04), 0.09, "#52b856", (1.2, 0.75, 0.55), seg=8, anillos=6, borde=0.007)
    for tx in (-0.18, 0.18):
        L.cilindro((tx, -0.06, 0.065), 0.16, 0.045, "#e8433a", seg=12, borde=0.007)
    L.bola((-0.02, -0.04, 0.09), 0.14, "#8ed156", (1.4, 0.9, 0.28), seg=10, anillos=6, borde=0.007)
    # Tapa superior dorada con hendiduras clásicas
    L.bola((0, 0, 0.14), 0.27, "#dfa050", (1.68, 1.06, 0.48), seg=18, anillos=8, borde=0.014)
    for dx in (-0.20, 0.0, 0.20):
        L.caja((dx, 0, 0.245), (0.04, 0.34, 0.04), "#b5722b", borde=0, giro=(0, 0, 0.22), sombra=False)
    L.termina()


def pastel(r):
    L = _LoteObj(r)
    # Plato blanco
    L.cilindro((0, 0, -0.20), 0.56, 0.05, "#f7f6f2", seg=22, r2=0.62, borde=0.012)
    # Piso inferior y superior
    L.cilindro((0, 0, -0.02), 0.44, 0.32, "#ff9ec2", seg=20, borde=0.015)
    L.toro(0.43, 0.048, "#fffaf2", (0, 0, 0.14), seg_maj=20, seg_min=7, borde=0.008)
    for i in range(8):
        a = i * math.pi * 0.25
        L.bola((math.cos(a) * 0.43, math.sin(a) * 0.43, 0.08), 0.045, "#fffaf2", (0.85, 0.85, 1.45), seg=8, anillos=5, borde=0, sombra=False)
    L.cilindro((0, 0, 0.24), 0.30, 0.22, "#ffe89e", seg=18, borde=0.013)
    L.cilindro((0, 0, 0.35), 0.305, 0.05, "#ff7aa2", seg=18, borde=0.008)
    # Chispitas de colores
    cols = ("#3cc8b4", "#ffd24c", "#4b80ff", "#ff4f6d")
    for i in range(8):
        a = i * math.pi * 0.25 + 0.2
        L.bola((math.cos(a) * 0.20, math.sin(a) * 0.20, 0.385), 0.028, cols[i % 4], seg=6, anillos=4, borde=0, sombra=False)
    # 3 velas encendidas
    for cx, cc in ((-0.12, "#4bd4d0"), (0.0, "#ff5e78"), (0.12, "#ffd24c")):
        L.cilindro((cx, 0, 0.47), 0.028, 0.22, cc, seg=8, borde=0.006)
        L.bola((cx, 0, 0.63), 0.042, "#ffae3d", (0.75, 0.75, 1.55), seg=8, anillos=5, borde=0, sombra=False)
        L.bola((cx, 0, 0.61), 0.024, "#fff29c", (0.75, 0.75, 1.35), seg=6, anillos=4, borde=0, sombra=False)
    L.termina()


# ==================== OBJETOS DE USO DIARIO Y REGALOS ====================

def celular(r):
    L = _LoteObj(r)
    L.caja((0, 0, 0), (0.28, 0.052, 0.54), "#2b3242", borde=0.012, bisel=0.026, seg_bisel=2)
    L.caja((0, -0.027, 0.01), (0.23, 0.012, 0.44), "#70d4ff", borde=0, brillo=True, sombra=False)
    # notch superior y barra inferior
    L.caja((0, -0.032, 0.215), (0.09, 0.010, 0.022), "#1f2532", borde=0, sombra=False)
    L.caja((0, -0.032, -0.185), (0.10, 0.008, 0.012), "#eef9ff", borde=0, sombra=False)
    # iconos coloridos (sin letras)
    ic_cols = ("#ff5e78", "#ffd24c", "#42c778", "#ff923b", "#a86cf0", "#ffffff")
    k = 0
    for rz in (0.10, 0.0, -0.10):
        for cx in (-0.06, 0.06):
            L.caja((cx, -0.032, rz), (0.068, 0.008, 0.068), ic_cols[k], borde=0, bisel=0.012, sombra=False)
            k += 1
    # cámara trasera y botón lateral
    L.caja((-0.07, 0.028, 0.17), (0.08, 0.014, 0.10), "#1a1f2b", borde=0.006, sombra=False)
    L.caja((0.145, 0, 0.06), (0.018, 0.020, 0.09), "#49546b", borde=0.004, sombra=False)
    L.termina()


def regalo(r):
    L = _LoteObj(r)
    L.caja((0, 0, -0.04), (0.64, 0.58, 0.52), "#ff5c7c", borde=0.015, bisel=0.032)
    L.caja((0, 0, 0.25), (0.70, 0.64, 0.14), "#ff708d", borde=0.014, bisel=0.028)
    # listones cruzados dorados
    L.caja((0, 0, 0.01), (0.13, 0.665, 0.64), "#ffd24c", borde=0.009)
    L.caja((0, 0, 0.01), (0.725, 0.13, 0.64), "#ffd24c", borde=0.009)
    # moño esponjoso arriba
    L.bola((0, 0, 0.36), 0.082, "#ffbf2e", seg=10, anillos=6, borde=0.009)
    for a in (0.0, math.pi * 0.5, math.pi, math.pi * 1.5):
        ox, oy = math.cos(a) * 0.14, math.sin(a) * 0.14
        L.toro(0.10, 0.034, "#ffd24c", (ox, oy, 0.40), seg_maj=14, seg_min=6, borde=0.008, giro=(math.pi * 0.38, 0, a + math.pi * 0.5))
    L.termina()


def llave(r):
    L = _LoteObj(r)
    # Llave dorada orientada en plano XZ para leerse perfecto
    L.toro(0.15, 0.045, "#f5c23b", (-0.26, 0, 0.02), seg_maj=18, seg_min=8, borde=0.011, giro=(math.pi * 0.5, 0, 0))
    L.bola((-0.44, 0, 0.02), 0.055, "#ffd95e", seg=8, anillos=6, borde=0.008)
    L.cilindro((-0.09, 0, 0.02), 0.068, 0.06, "#d99d1c", seg=12, borde=0.008, giro=(0, math.pi * 0.5, 0))
    L.tubo((-0.09, 0, 0.02), (0.40, 0, 0.02), 0.042, "#f5c23b", seg=12, borde=0.010)
    # dientes
    L.caja((0.25, 0, -0.075), (0.065, 0.048, 0.13), "#f5c23b", borde=0.009)
    L.caja((0.36, 0, -0.095), (0.065, 0.048, 0.17), "#f5c23b", borde=0.009)
    L.termina()


def bolsa_dinero(r):
    L = _LoteObj(r)
    # Panza redonda de costal
    L.bola((0, 0, -0.08), 0.34, "#dfc28d", (1.06, 0.88, 1.0), seg=18, anillos=12, borde=0.015)
    L.cilindro((0, 0, 0.24), 0.12, 0.12, "#cbb07c", seg=14, r2=0.14, borde=0.010)
    # Cuerda roja amarrando el cuello
    L.toro(0.135, 0.032, "#c83832", (0, 0, 0.24), seg_maj=16, seg_min=6, borde=0.008)
    # Boca fruncida arriba
    L.cilindro((0, 0, 0.35), 0.12, 0.16, "#e8cea0", seg=14, r2=0.23, borde=0.012)
    # Símbolo $ universal verde en el frente (-Y)
    ys = -0.305
    L.tubo((0, ys, -0.22), (0, ys, 0.09), 0.020, "#2f9e4c", seg=6, borde=0, sombra=False)
    pts_s = [
        (0.08, ys, 0.03), (0.0, ys, 0.07), (-0.08, ys, 0.03), (-0.08, ys - 0.005, -0.02),
        (0.0, ys - 0.008, -0.065), (0.08, ys - 0.005, -0.11), (0.08, ys, -0.16), (0.0, ys, -0.19), (-0.08, ys, -0.15),
    ]
    L.tubo_curvo(pts_s, [0.024] * len(pts_s), "#2f9e4c", seg=6, borde=0, sombra=False)
    L.termina()


def moneda(r):
    L = _LoteObj(r)
    # Moneda dorada gruesa mirando hacia -Y
    L.cilindro((0, 0, 0), 0.25, 0.068, "#ffd24c", seg=22, borde=0.012, giro=(math.pi * 0.5, 0, 0))
    L.toro(0.225, 0.030, "#e5a31c", (0, -0.025, 0), seg_maj=22, seg_min=7, borde=0.008, giro=(math.pi * 0.5, 0, 0))
    L.toro(0.225, 0.030, "#e5a31c", (0, 0.025, 0), seg_maj=22, seg_min=7, borde=0.008, giro=(math.pi * 0.5, 0, 0))
    # Emblema de estrella/brillo dorado en ambas caras (sin texto)
    for sy in (-0.038, 0.038):
        L.caja((0, sy, 0), (0.20, 0.014, 0.065), "#fff5a6", borde=0, sombra=False)
        L.caja((0, sy, 0), (0.065, 0.014, 0.20), "#fff5a6", borde=0, sombra=False)
        L.caja((0, sy * 1.05, 0), (0.14, 0.012, 0.048), "#fff5a6", borde=0, giro=(0, math.pi * 0.25, 0), sombra=False)
        L.caja((0, sy * 1.05, 0), (0.048, 0.012, 0.14), "#fff5a6", borde=0, giro=(0, math.pi * 0.25, 0), sombra=False)
    L.termina()


def maleta(r):
    L = _LoteObj(r)
    L.caja((0, 0, 0), (0.76, 0.26, 0.52), "#c95838", borde=0.015, bisel=0.038, seg_bisel=2)
    # correas crema y hebillas doradas
    for sx in (-0.20, 0.20):
        L.caja((sx, 0, 0), (0.07, 0.285, 0.535), "#f2e2c2", borde=0.008)
        L.caja((sx, -0.148, -0.02), (0.095, 0.024, 0.085), "#ffd24c", borde=0.006, sombra=False)
    # esquineros café oscuro
    for sx in (-0.36, 0.36):
        for sz in (-0.24, 0.24):
            L.bola((sx, 0, sz), 0.07, "#6e3824", (0.9, 1.85, 0.9), seg=8, anillos=6, borde=0.006, sombra=False)
    # asa superior
    L.toro(0.14, 0.030, "#6e3824", (0, 0, 0.26), seg_maj=14, seg_min=7, borde=0.010, giro=(0, -math.pi * 0.5, math.pi * 0.5), arco=math.pi)
    # estampas geométricas de viaje (sin palabras)
    L.cilindro((0.0, -0.135, 0.08), 0.085, 0.016, "#42a8e8", seg=14, borde=0, giro=(math.pi * 0.5, 0, 0), sombra=False)
    L.prisma_tri((0.02, -0.136, -0.10), 0.14, 0.12, 0.016, "#ffd24c", borde=0, giro=(math.pi, 0, 0), sombra=False)
    L.termina()


def mochila(r):
    L = _LoteObj(r)
    L.caja((0, 0.02, 0.0), (0.56, 0.28, 0.68), "#3a72d0", borde=0.015, bisel=0.08, seg_bisel=2)
    # bolsillo frontal amarillo
    L.caja((0, -0.15, -0.10), (0.42, 0.13, 0.34), "#ffc93d", borde=0.012, bisel=0.05)
    L.caja((0, -0.22, 0.02), (0.34, 0.02, 0.028), "#343b4a", borde=0, sombra=False)
    # bolsillo lateral + asa superior
    L.cilindro((0.30, 0.02, -0.10), 0.08, 0.28, "#4fd4cc", seg=12, borde=0.009)
    L.toro(0.09, 0.024, "#24498a", (0, 0.04, 0.35), seg_maj=12, seg_min=6, borde=0.008, giro=(0, -math.pi * 0.5, math.pi * 0.5), arco=math.pi)
    # tirantes traseros
    for sx in (-0.17, 0.17):
        L.tubo_curvo([(sx, 0.16, 0.24), (sx, 0.26, 0.02), (sx, 0.16, -0.24)], [0.042, 0.046, 0.038], "#2b56a0", seg=8, borde=0.008, escala_y=0.45)
    L.termina()


def libro(r):
    L = _LoteObj(r)
    # Tapa dura roja con bloque crema de hojas y lomo con bandas doradas
    L.caja((0, 0, 0), (0.44, 0.12, 0.58), "#d64242", borde=0.013, bisel=0.018)
    L.caja((0.025, 0, 0), (0.40, 0.082, 0.52), "#fff6e3", borde=0.008)
    # Tapa frontal y trasera sobresalientes ligeramente
    L.caja((0, -0.056, 0), (0.44, 0.024, 0.58), "#e04f4f", borde=0.010, bisel=0.012)
    L.caja((0, 0.056, 0), (0.44, 0.024, 0.58), "#c23434", borde=0.010, bisel=0.012)
    # lomo con rayas doradas
    L.caja((-0.21, 0, 0), (0.048, 0.132, 0.58), "#a82a2a", borde=0.010, bisel=0.012)
    for sz in (-0.18, 0.18):
        L.caja((-0.218, 0, sz), (0.040, 0.138, 0.036), "#ffd24c", borde=0, sombra=False)
    # figura geométrica dorada en portada (sin texto)
    L.caja((0.02, -0.072, 0.06), (0.18, 0.010, 0.18), "#ffd24c", borde=0, giro=(0, math.pi * 0.25, 0), sombra=False)
    # separador colgando abajo
    L.caja((0.05, 0, -0.34), (0.045, 0.016, 0.14), "#ffd24c", borde=0.006, sombra=False)
    L.termina()


def libreta(r):
    L = _LoteObj(r)
    L.caja((0, 0, 0), (0.40, 0.065, 0.52), "#3cc8b4", borde=0.012, bisel=0.015)
    L.caja((0.016, 0, 0), (0.37, 0.048, 0.48), "#fffdf7", borde=0.006)
    L.caja((0, -0.036, 0), (0.40, 0.016, 0.52), "#3cc8b4", borde=0.008)
    # etiqueta blanca decorativa sin letras
    L.caja((0.02, -0.048, 0.08), (0.24, 0.008, 0.11), "#fff8e8", borde=0, bisel=0.01, sombra=False)
    # espirales metálicos
    for i in range(7):
        rz = -0.20 + i * 0.067
        L.toro(0.044, 0.012, "#8f9aa8", (-0.20, 0, rz), seg_maj=10, seg_min=5, borde=0.004, giro=(0, math.pi * 0.5, 0), sombra=False)
    L.termina()


def lapiz(r):
    L = _LoteObj(r)
    # Lápiz largo inclinado ligeramente para verse súper claro
    g = (0, 0.52, 0)
    # Cuerpo hexagonal amarillo
    L.cilindro((0, 0, 0.0), 0.056, 0.62, "#ffc833", seg=6, borde=0.011, giro=g, suave=False)
    # Punta de madera y grafito
    ux, uz = math.sin(0.52), math.cos(0.52)
    L.cono((ux * 0.38, 0, uz * 0.38), 0.056, 0.15, "#e8c28c", seg=10, borde=0.010, giro=g)
    L.cono((ux * 0.44, 0, uz * 0.44), 0.022, 0.06, "#282a33", seg=8, borde=0.006, giro=g)
    # Casquillo metálico y goma rosa
    L.cilindro((-ux * 0.34, 0, -uz * 0.34), 0.058, 0.09, "#c4cdd4", seg=12, borde=0.009, giro=g)
    L.cilindro((-ux * 0.42, 0, -uz * 0.42), 0.054, 0.09, "#ff82a4", seg=12, borde=0.009, giro=g)
    L.termina()


def microfono(r):
    L = _LoteObj(r)
    L.cilindro((0, 0, -0.10), 0.062, 0.44, "#2f3442", seg=14, r2=0.088, borde=0.012)
    L.toro(0.092, 0.018, "#ffd24c", (0, 0, 0.12), seg_maj=14, seg_min=6, borde=0.006)
    L.bola((0, 0, 0.25), 0.155, "#b8c4ce", (1, 1, 1.08), seg=18, anillos=12, borde=0.013)
    L.toro(0.155, 0.018, "#7e8a96", (0, 0, 0.25), seg_maj=18, seg_min=6, borde=0.006)
    # botón encendido rojo
    L.caja((0, -0.078, -0.04), (0.042, 0.024, 0.072), "#e8433a", borde=0.006, sombra=False)
    L.termina()


def trofeo(r):
    L = _LoteObj(r)
    # Base de madera oscura + placa dorada
    L.caja((0, 0, -0.28), (0.34, 0.34, 0.16), "#663b22", borde=0.013, bisel=0.02)
    L.caja((0, -0.175, -0.28), (0.20, 0.014, 0.08), "#ffd24c", borde=0, sombra=False)
    # Tallo y copa dorada
    L.cilindro((0, 0, -0.16), 0.12, 0.08, "#e5a31c", seg=16, r2=0.065, borde=0.010)
    L.cilindro((0, 0, -0.04), 0.06, 0.18, "#ffd24c", seg=14, r2=0.085, borde=0.010)
    L.cilindro((0, 0, 0.18), 0.16, 0.30, "#ffd24c", seg=20, r2=0.25, borde=0.014)
    L.toro(0.25, 0.026, "#ffe47a", (0, 0, 0.33), seg_maj=20, seg_min=7, borde=0.008)
    L.cilindro((0, 0, 0.31), 0.22, 0.04, "#c98b14", seg=18, borde=0, sombra=False)
    # Dos asas curvas clásicas
    for l in (-1, 1):
        pts = [(l * 0.21, 0, 0.28), (l * 0.35, 0, 0.26), (l * 0.34, 0, 0.14), (l * 0.18, 0, 0.09)]
        L.tubo_curvo(pts, [0.028, 0.032, 0.030, 0.026], "#ffd24c", seg=8, borde=0.009)
    L.termina()


def flor(r):
    L = _LoteObj(r)
    L.tubo_curvo([(0, 0, -0.34), (-0.03, 0, -0.08), (0, 0, 0.20)], [0.034, 0.032, 0.030], "#45a852", seg=8, borde=0.009)
    for l, zz, ang in ((-1, -0.14, 0.6), (1, -0.05, -0.55)):
        L.bola((l * 0.13, 0, zz), 0.09, "#52bf5e", (1.65, 0.35, 0.72), seg=10, anillos=6, borde=0.009, giro=(0, ang, 0))
    # Centro dorado y 8 pétalos redondos mirando hacia -Y
    L.bola((0, -0.02, 0.24), 0.105, "#ffca28", (1.0, 0.62, 1.0), seg=12, anillos=8, borde=0.010)
    for i in range(8):
        a = i * math.pi * 0.25
        px, pz = math.cos(a) * 0.19, 0.24 + math.sin(a) * 0.19
        L.bola((px, 0.0, pz), 0.095, "#ff6e8a", (1.28, 0.38, 0.85), seg=10, anillos=6, borde=0.010, giro=(0, -a, 0))
    L.termina()


def ramo(r):
    L = _LoteObj(r)
    # Cono de papel kraft envuelto con moño rojo
    L.cilindro((0, 0, -0.10), 0.08, 0.56, "#e6c28e", seg=16, r2=0.30, borde=0.013)
    L.toro(0.145, 0.030, "#e8433a", (0, 0, -0.14), seg_maj=14, seg_min=6, borde=0.008)
    for l in (-1, 1):
        L.bola((l * 0.08, -0.15, -0.14), 0.058, "#e8433a", (1.2, 0.45, 0.8), seg=8, anillos=5, borde=0.007, giro=(0, l * 0.3, 0))
    # Follaje verde
    L.bola((0, 0.02, 0.22), 0.28, "#45a852", (1.15, 0.9, 0.72), seg=12, anillos=8, borde=0.012)
    # 7 flores de colores arriba
    flores = [
        (0.0, -0.06, 0.34, "#ff5c7c"), (-0.18, -0.05, 0.28, "#ffd24c"), (0.18, -0.05, 0.28, "#b07ae8"),
        (-0.10, -0.14, 0.20, "#ff923b"), (0.11, -0.13, 0.20, "#ff7aa2"), (-0.08, 0.12, 0.30, "#ffffff"), (0.12, 0.10, 0.30, "#4ecdc4"),
    ]
    for fx, fy, fz, fc in flores:
        L.bola((fx, fy, fz), 0.095, fc, (1, 1, 0.85), seg=10, anillos=6, borde=0.009)
        L.bola((fx, fy - 0.06, fz + 0.02), 0.036, "#ffca28", seg=6, anillos=4, borde=0, sombra=False)
    L.termina()


def globo(r):
    L = _LoteObj(r)
    # Hilo ondulado hacia abajo (la mano agarra el extremo en z=0)
    L.tubo_curvo([(0, 0, -0.22), (0.04, 0, 0.0), (-0.03, 0, 0.22), (0, 0, 0.44)], [0.014] * 4, "#f4f2ec", seg=6, borde=0, sombra=False)
    # Nudo y globo rojo brillante
    L.cono((0, 0, 0.45), 0.055, 0.075, "#e03854", seg=10, borde=0.008)
    L.bola((0, 0, 0.80), 0.32, "#ff4d6d", (0.96, 0.96, 1.14), seg=18, anillos=12, borde=0.015)
    # Brillo blanco curvo
    L.bola((-0.13, -0.25, 0.92), 0.075, "#ffd6df", (0.55, 0.28, 1.25), seg=8, anillos=6, borde=0, giro=(0, 0.45, -0.35), sombra=False)
    L.termina()


# ==================== MUEBLES Y VEHÍCULOS (base en z=0) ====================

def silla(r):
    L = _LoteObj(r)
    for sx in (-0.30, 0.30):
        for sy in (-0.28, 0.28):
            L.tubo((sx, sy, 0.0), (sx, sy, 0.68), 0.045, "#a66438", seg=10, borde=0.010)
    L.caja((0, 0, 0.72), (0.76, 0.70, 0.10), "#c47d48", borde=0.013, bisel=0.025)
    L.caja((0, 0, 0.80), (0.64, 0.58, 0.08), "#3cc8b4", borde=0.010, bisel=0.03)
    for sx in (-0.28, 0.28):
        L.tubo((sx, 0.28, 0.74), (sx, 0.32, 1.54), 0.045, "#a66438", seg=10, borde=0.010)
    L.caja((0, 0.32, 1.44), (0.74, 0.09, 0.22), "#c47d48", borde=0.012, bisel=0.025)
    L.caja((0, 0.32, 1.12), (0.60, 0.06, 0.12), "#d6925a", borde=0.010, bisel=0.015)
    L.termina()


def mesa(r):
    L = _LoteObj(r)
    for sx in (-0.82, 0.82):
        for sy in (-0.48, 0.48):
            L.tubo((sx, sy, 0.0), (sx, sy, 1.06), 0.065, "#9c5e34", seg=10, borde=0.012)
            L.cilindro((sx, sy, 0.04), 0.072, 0.08, "#5e361c", seg=10, borde=0.008)
    L.caja((0, 0, 0.98), (1.72, 1.04, 0.12), "#8c522c", borde=0.010)
    L.caja((0, 0, 1.10), (2.05, 1.30, 0.14), "#d49052", borde=0.016, bisel=0.035)
    L.termina()


def puerta(r):
    L = _LoteObj(r)
    # Marco crema + hoja de madera + ventanita + manija dorada
    L.caja((0, 0, 1.42), (1.42, 0.16, 2.84), "#f5efe2", borde=0.016, bisel=0.02)
    L.caja((0, -0.02, 1.38), (1.16, 0.12, 2.66), "#9e5a36", borde=0.014, bisel=0.02)
    L.caja((0, -0.09, 1.98), (0.64, 0.04, 0.72), "#80d4ff", borde=0.010)
    L.caja((0, -0.08, 0.82), (0.76, 0.04, 0.88), "#7d4426", borde=0.010)
    L.bola((0.40, -0.14, 1.30), 0.075, "#ffd24c", seg=12, anillos=8, borde=0.010)
    for hz in (0.65, 2.10):
        L.cilindro((-0.57, -0.09, hz), 0.035, 0.14, "#666e7a", seg=8, borde=0.006)
    L.termina()


def coche(r):
    L = _LoteObj(r)
    # Carrocería roja redondeada mirando hacia +X (perfil perfecto de frente)
    L.caja((0, 0, 0.62), (2.75, 1.32, 0.66), "#e8433a", borde=0.022, bisel=0.14, seg_bisel=2)
    # Cabina superior roja redondeada con ventanas crema/azul
    L.caja((-0.14, 0, 1.18), (1.56, 1.16, 0.62), "#e8433a", borde=0.020, bisel=0.19, seg_bisel=2)
    L.caja((-0.14, 0, 1.46), (1.30, 1.04, 0.12), "#f5eee2", borde=0.012, bisel=0.04)
    # Ventanas laterales (-Y y +Y) y parabrisas
    for sy in (-0.59, 0.59):
        L.caja((-0.14, sy, 1.18), (1.24, 0.04, 0.42), "#8ad8ff", borde=0.008, bisel=0.03, sombra=False)
        L.caja((-0.14, sy * 1.02, 1.18), (0.09, 0.04, 0.44), "#f4ede2", borde=0, sombra=False)
    for sx in (0.64, -0.92):
        L.caja((sx, 0, 1.16), (0.05, 0.96, 0.42), "#8ad8ff", borde=0.008, sombra=False)
    # 4 llantas negras con rines plateados
    for wx in (-0.82, 0.82):
        for wy in (-0.68, 0.68):
            L.cilindro((wx, wy, 0.34), 0.34, 0.22, "#242830", seg=18, borde=0.016, giro=(math.pi * 0.5, 0, 0))
            L.cilindro((wx, wy + (0.11 if wy > 0 else -0.11), 0.34), 0.18, 0.04, "#d4dce4", seg=14, borde=0.008, giro=(math.pi * 0.5, 0, 0), sombra=False)
    # Faros amarillos adelante (+X), calaveras rojas atrás (-X), defensas
    for fy in (-0.42, 0.42):
        L.bola((1.38, fy, 0.66), 0.12, "#ffe566", (0.45, 1.0, 1.0), seg=10, anillos=6, borde=0.008)
        L.caja((-1.38, fy, 0.66), (0.08, 0.22, 0.14), "#ff6b6b", borde=0.006, sombra=False)
    L.caja((1.40, 0, 0.38), (0.16, 1.38, 0.16), "#cfd8e0", borde=0.010, bisel=0.04)
    L.caja((-1.40, 0, 0.38), (0.16, 1.38, 0.16), "#cfd8e0", borde=0.010, bisel=0.04)
    L.termina()


def camion(r):
    L = _LoteObj(r)
    # Chasis oscuro
    L.caja((0, 0, 0.42), (3.45, 1.36, 0.22), "#2f3542", borde=0.016)
    # Caja de carga blanca con franja azul
    L.caja((-0.58, 0, 1.38), (2.28, 1.48, 1.72), "#f5f7fa", borde=0.022, bisel=0.08)
    for sy in (-0.75, 0.75):
        L.caja((-0.58, sy, 1.24), (2.22, 0.04, 0.34), "#3a72d0", borde=0, sombra=False)
        L.caja((-0.58, sy, 1.62), (2.22, 0.04, 0.14), "#ffd24c", borde=0, sombra=False)
    # Cabina naranja al frente (+X)
    L.caja((1.16, 0, 1.08), (1.12, 1.36, 1.20), "#ff8c2e", borde=0.022, bisel=0.12, seg_bisel=2)
    L.caja((1.48, 0, 1.32), (0.48, 1.20, 0.56), "#8ad8ff", borde=0.010, bisel=0.04, sombra=False)
    for sy in (-0.69, 0.69):
        L.caja((1.22, sy, 1.32), (0.56, 0.04, 0.46), "#8ad8ff", borde=0.008, sombra=False)
    # Faros y defensa
    for fy in (-0.42, 0.42):
        L.bola((1.74, fy, 0.72), 0.11, "#ffe566", (0.45, 1, 1), seg=10, anillos=6, borde=0.008)
    L.caja((1.75, 0, 0.44), (0.16, 1.42, 0.16), "#cfd8e0", borde=0.010, bisel=0.04)
    # 6 llantas
    for wx in (-1.18, -0.36, 1.18):
        for wy in (-0.74, 0.74):
            L.cilindro((wx, wy, 0.36), 0.36, 0.24, "#242830", seg=18, borde=0.016, giro=(math.pi * 0.5, 0, 0))
            L.cilindro((wx, wy + (0.12 if wy > 0 else -0.12), 0.36), 0.19, 0.04, "#d4dce4", seg=12, borde=0.008, giro=(math.pi * 0.5, 0, 0), sombra=False)
    L.termina()


def bicicleta(r):
    L = _LoteObj(r)
    # Dos ruedas con rayos simples
    for wx in (-0.72, 0.72):
        L.toro(0.42, 0.062, "#262a34", (wx, 0, 0.48), seg_maj=22, seg_min=8, borde=0.012, giro=(math.pi * 0.5, 0, 0))
        L.toro(0.36, 0.022, "#cfd8e0", (wx, 0, 0.48), seg_maj=20, seg_min=6, borde=0, giro=(math.pi * 0.5, 0, 0), sombra=False)
        L.bola((wx, 0, 0.48), 0.065, "#aebac6", seg=8, anillos=6, borde=0.008)
        for a in (0, math.pi * 0.25, math.pi * 0.5, math.pi * 0.75):
            dx, dz = math.cos(a) * 0.36, math.sin(a) * 0.36
            L.tubo((wx - dx, 0, 0.48 - dz), (wx + dx, 0, 0.48 + dz), 0.012, "#d8e0e6", seg=6, borde=0, sombra=False)
    # Cuadro rojo
    c = "#e8433a"
    L.tubo((-0.72, 0, 0.48), (-0.18, 0, 1.06), 0.042, c, borde=0.009)
    L.tubo((-0.18, 0, 1.06), (0.50, 0, 1.08), 0.042, c, borde=0.009)
    L.tubo((0.50, 0, 1.08), (0.72, 0, 0.48), 0.042, c, borde=0.009)
    L.tubo((-0.72, 0, 0.48), (-0.02, 0, 0.48), 0.038, c, borde=0.009)
    L.tubo((-0.02, 0, 0.48), (0.50, 0, 1.08), 0.040, c, borde=0.009)
    L.tubo((-0.02, 0, 0.48), (-0.22, 0, 1.18), 0.040, c, borde=0.009)
    # Asiento, manubrio y pedales
    L.caja((-0.24, 0, 1.22), (0.34, 0.17, 0.085), "#3b2c26", borde=0.010, bisel=0.025)
    L.tubo((0.50, 0, 1.08), (0.46, 0, 1.28), 0.038, "#c4cdd4", borde=0.008)
    L.tubo((0.46, -0.32, 1.28), (0.46, 0.32, 1.28), 0.036, "#262a34", borde=0.009)
    L.cilindro((-0.02, 0, 0.48), 0.11, 0.08, "#9aa6b2", seg=12, borde=0.008, giro=(math.pi * 0.5, 0, 0))
    L.caja((-0.02, -0.14, 0.38), (0.14, 0.10, 0.045), "#262a34", borde=0.006)
    L.termina()


# ==================== ANIMALES (base en z=0, mirando hacia -Y / 3/4) ====================

def perro(r):
    L = _LoteObj(r)
    c = "#d48c4a"
    c_osc = "#7c4624"
    # Cuerpo gordito y 4 patitas
    L.bola((0, 0.06, 0.48), 0.28, c, (0.98, 1.48, 0.88), seg=16, anillos=10, borde=0.016)
    for sx in (-0.16, 0.16):
        for sy in (-0.22, 0.28):
            L.tubo((sx, sy, 0.06), (sx, sy, 0.36), 0.072, c, borde=0.011)
            L.bola((sx, sy - 0.04, 0.065), 0.082, "#fff2dd", (1.0, 1.25, 0.72), seg=10, anillos=6, borde=0.009)
    # Cola feliz
    L.tubo_curvo([(0, 0.44, 0.54), (0.04, 0.58, 0.74), (0.0, 0.56, 0.92)], [0.065, 0.055, 0.042], c, seg=8, borde=0.010)
    # Collar rojo con placa dorada
    L.toro(0.20, 0.040, "#e8433a", (0, -0.22, 0.68), seg_maj=14, seg_min=6, borde=0.008, giro=(0.35, 0, 0))
    L.bola((0, -0.44, 0.56), 0.048, "#ffd24c", (1, 0.45, 1), seg=8, anillos=6, borde=0.007)
    # Cabeza grande redonda
    L.bola((0, -0.28, 0.92), 0.31, c, (1.05, 0.98, 0.96), seg=18, anillos=12, borde=0.017)
    # Hocico crema, nariz negra y lengüita rosa
    L.bola((0, -0.56, 0.84), 0.145, "#fff2dd", (1.15, 0.85, 0.78), seg=12, anillos=8, borde=0.011)
    L.bola((0, -0.68, 0.88), 0.058, "#1e1a22", (1.15, 0.8, 0.85), seg=10, anillos=6, borde=0.007)
    L.bola((0.04, -0.63, 0.76), 0.044, "#ff6f8c", (0.8, 0.5, 1.3), seg=8, anillos=5, borde=0.006, giro=(0.35, 0, 0))
    # Orejas caídas café oscuro
    for l in (-1, 1):
        L.bola((l * 0.31, -0.24, 0.84), 0.14, c_osc, (0.48, 0.78, 1.55), seg=12, anillos=8, borde=0.013, giro=(0.15, l * 0.25, 0))
        L.bola((l * 0.12, -0.55, 1.00), 0.048, "#1a141c", seg=8, anillos=6, borde=0, sombra=False)
        L.bola((l * 0.11, -0.59, 1.02), 0.016, "#ffffff", seg=6, anillos=4, borde=0, sombra=False)
    L.termina()


def gato(r):
    L = _LoteObj(r)
    c = "#f59b42"
    # Cuerpo sentado / compacto con pancita crema
    L.bola((0, 0.04, 0.44), 0.26, c, (0.98, 1.32, 0.90), seg=16, anillos=10, borde=0.015)
    L.bola((0, -0.22, 0.42), 0.17, "#fff4e0", (0.85, 0.55, 0.82), seg=12, anillos=8, borde=0, sombra=False)
    for sx in (-0.15, 0.15):
        for sy in (-0.20, 0.24):
            L.tubo((sx, sy, 0.05), (sx, sy, 0.32), 0.062, c, borde=0.010)
            L.bola((sx, sy - 0.03, 0.055), 0.068, "#fff4e0", (1.0, 1.18, 0.7), seg=8, anillos=5, borde=0.008)
    # Cola larga en S
    L.tubo_curvo([(0, 0.36, 0.48), (0.0, 0.56, 0.68), (0.12, 0.60, 0.94), (0.20, 0.54, 1.08)], [0.055, 0.050, 0.045, 0.038], c, seg=8, borde=0.010)
    # Collar morado y cascabel dorado
    L.toro(0.18, 0.032, "#7e51c4", (0, -0.20, 0.64), seg_maj=14, seg_min=6, borde=0.008, giro=(0.3, 0, 0))
    L.bola((0, -0.39, 0.56), 0.045, "#ffd24c", seg=8, anillos=6, borde=0.007)
    # Cabeza con orejas puntiagudas
    L.bola((0, -0.22, 0.88), 0.29, c, (1.10, 0.95, 0.92), seg=18, anillos=12, borde=0.016)
    for l in (-1, 1):
        L.cono((l * 0.21, -0.19, 1.18), 0.11, 0.24, c, seg=10, borde=0.012, giro=(0, l * 0.28, 0))
        L.cono((l * 0.21, -0.23, 1.16), 0.06, 0.15, "#ff8ca8", seg=8, borde=0, giro=(0, l * 0.28, 0), sombra=False)
        # ojos verdes con pupila
        L.bola((l * 0.115, -0.46, 0.93), 0.058, "#56c96c", seg=10, anillos=6, borde=0.006, sombra=False)
        L.bola((l * 0.115, -0.505, 0.93), 0.032, "#1a141c", (0.65, 0.5, 1.25), seg=8, anillos=5, borde=0, sombra=False)
        L.bola((l * 0.10, -0.52, 0.95), 0.014, "#ffffff", seg=6, anillos=4, borde=0, sombra=False)
        # bigotes
        for dz in (-0.02, 0.03):
            L.tubo((l * 0.18, -0.47, 0.83 + dz), (l * 0.42, -0.43, 0.82 + dz * 2.2), 0.010, "#fff8f0", seg=6, borde=0, sombra=False)
    # Nariz rosa triangular
    L.bola((0, -0.50, 0.83), 0.038, "#ff7a98", (1.2, 0.7, 0.8), seg=8, anillos=5, borde=0.006, sombra=False)
    L.termina()


def gallina(r):
    L = _LoteObj(r)
    # Patitas naranjas de 3 dedos
    for l in (-1, 1):
        L.tubo((l * 0.11, 0, 0.04), (l * 0.11, 0, 0.28), 0.028, "#f2942c", seg=8, borde=0.007)
        for a in (-0.45, 0.0, 0.45):
            L.tubo((l * 0.11, 0, 0.03), (l * 0.11 + math.sin(a) * 0.12, -math.cos(a) * 0.12, 0.02), 0.020, "#f2942c", seg=6, borde=0.005)
    # Cuerpo blanco ovalado y colita
    L.bola((0, 0.02, 0.50), 0.31, "#fffaf0", (0.98, 1.18, 0.98), seg=16, anillos=10, borde=0.016)
    L.bola((0, 0.36, 0.64), 0.16, "#fffaf0", (0.72, 1.15, 1.3), seg=10, anillos=6, borde=0.012, giro=(-0.5, 0, 0))
    # Alitas a los lados
    for l in (-1, 1):
        L.bola((l * 0.29, 0.04, 0.50), 0.14, "#f0eadc", (0.45, 1.25, 0.88), seg=10, anillos=6, borde=0.012, giro=(0.15, l * 0.12, 0))
    # Cabeza, cresta roja, pico amarillo y ojos
    L.bola((0, -0.22, 0.86), 0.19, "#fffaf0", seg=14, anillos=10, borde=0.014)
    for dy, dz, rr in ((-0.06, 0.19, 0.068), (0.02, 0.21, 0.075), (0.10, 0.17, 0.060)):
        L.bola((0, -0.22 + dy, 0.86 + dz), rr, "#e8433a", (0.55, 1.0, 1.15), seg=8, anillos=6, borde=0.009)
    L.cono((0, -0.44, 0.83), 0.068, 0.18, "#ffbe2e", seg=10, borde=0.009, giro=(math.pi * 0.5, 0, 0))
    L.bola((0, -0.39, 0.74), 0.046, "#e8433a", (0.75, 0.8, 1.2), seg=8, anillos=5, borde=0.008)
    for l in (-1, 1):
        L.bola((l * 0.12, -0.35, 0.90), 0.036, "#1a141c", seg=8, anillos=5, borde=0, sombra=False)
        L.bola((l * 0.115, -0.38, 0.915), 0.012, "#ffffff", seg=6, anillos=4, borde=0, sombra=False)
    L.termina()


# ==================== UTENSILIOS, DEPORTES Y VARIOS ====================

def escoba(r):
    L = _LoteObj(r)
    L.tubo((0, 0, -0.18), (0, 0, 0.98), 0.036, "#b87c46", seg=10, borde=0.009)
    L.bola((0, 0, 0.99), 0.048, "#e8433a", seg=8, anillos=6, borde=0.008)
    # collar y atadura roja
    L.cilindro((0, 0, -0.22), 0.085, 0.10, "#e8433a", seg=12, r2=0.065, borde=0.009)
    # cerdas de paja dorada
    L.cilindro((0, 0, -0.48), 0.24, 0.44, "#ecc048", seg=16, r2=0.085, borde=0.014)
    for a in range(8):
        ang = a * math.pi * 0.25
        L.tubo((math.cos(ang) * 0.10, math.sin(ang) * 0.10, -0.30), (math.cos(ang) * 0.22, math.sin(ang) * 0.22, -0.68), 0.016, "#b58420", seg=5, borde=0, sombra=False)
    L.termina()


def sarten(r):
    L = _LoteObj(r)
    # Sartén oscuro con huevo estrellado dentro (¡200% reconocible!)
    L.cilindro((0, 0, 0), 0.34, 0.11, "#323844", seg=20, r2=0.39, borde=0.014)
    L.cilindro((0, 0, 0.045), 0.32, 0.035, "#232730", seg=18, borde=0, sombra=False)
    L.tubo((0.36, 0, 0.02), (0.82, 0, 0.12), 0.048, "#252932", seg=10, borde=0.010)
    L.bola((0.82, 0, 0.12), 0.055, "#e8433a", seg=8, anillos=6, borde=0.008)
    # huevo frito
    L.bola((-0.02, 0.02, 0.070), 0.19, "#ffffff", (1.15, 0.95, 0.20), seg=14, anillos=6, borde=0.008, sombra=False)
    L.bola((0.02, -0.02, 0.095), 0.095, "#ffba24", (1.0, 1.0, 0.65), seg=12, anillos=6, borde=0.007, sombra=False)
    L.termina()


def cuchara(r):
    L = _LoteObj(r)
    L.tubo_curvo([(0, 0, -0.34), (0, -0.01, 0.02), (0, 0.02, 0.22)], [0.024, 0.032, 0.042], "#d2dce4", seg=10, borde=0.009, escala_y=0.55)
    L.bola((0, 0.02, 0.34), 0.125, "#dce5ec", (0.82, 0.38, 1.28), seg=14, anillos=8, borde=0.011)
    L.bola((0, -0.015, 0.34), 0.092, "#9eabb5", (0.72, 0.22, 1.08), seg=10, anillos=6, borde=0, sombra=False)
    L.termina()


def olla(r):
    L = _LoteObj(r)
    L.cilindro((0, 0, -0.04), 0.38, 0.42, "#e8433a", seg=20, borde=0.015)
    L.toro(0.385, 0.030, "#d4dce4", (0, 0, 0.17), seg_maj=20, seg_min=7, borde=0.009)
    # Tapa plateada abombada + perilla negra
    L.bola((0, 0, 0.19), 0.38, "#ced6de", (1.0, 1.0, 0.32), seg=18, anillos=8, borde=0.012)
    L.bola((0, 0, 0.33), 0.075, "#2b303a", (1.05, 1.05, 0.8), seg=10, anillos=6, borde=0.009)
    # Dos asas negras laterales
    for l in (-1, 1):
        L.toro(0.11, 0.028, "#2b303a", (l * 0.40, 0, 0.04), seg_maj=14, seg_min=6, borde=0.009, arco=math.pi, giro=(0, 0, 0.0 if l == 1 else math.pi))
    # Vapor
    L.tubo_curvo([(-0.10, 0, 0.38), (-0.06, 0, 0.48), (-0.12, 0, 0.58)], [0.022, 0.026, 0.016], "#f5f7fa", seg=7, borde=0, sombra=False)
    L.tubo_curvo([(0.12, 0, 0.40), (0.16, 0, 0.51), (0.10, 0, 0.62)], [0.020, 0.024, 0.014], "#f5f7fa", seg=7, borde=0, sombra=False)
    L.termina()


def balon(r):
    L = _LoteObj(r)
    L.bola((0, 0, 0), 0.32, "#f8f8f4", seg=22, anillos=14, borde=0.016)
    # Parches pentagonales negros distribuidos limpiamente en la esfera
    dirs = [
        (0, -1, 0), (0, 1, 0), (0, 0, 1), (0, 0, -1), (1, 0, 0), (-1, 0, 0),
        (0.7, -0.7, 0.45), (-0.7, -0.7, 0.45), (0.7, -0.7, -0.45), (-0.7, -0.7, -0.45),
        (0.7, 0.7, 0.45), (-0.7, 0.7, 0.45),
    ]
    for dx, dy, dz in dirs:
        v = Vector((dx, dy, dz)).normalized()
        rot = v.to_track_quat("Z", "Y").to_euler()
        L.cilindro(v * 0.312, 0.105, 0.036, "#1f1d24", seg=5, borde=0, giro=rot, suave=False, sombra=False)
    L.termina()


def television(r):
    L = _LoteObj(r)
    # Patitas retro
    for sx in (-0.42, 0.42):
        for sy in (-0.22, 0.22):
            L.tubo((sx, sy, 0.0), (sx * 0.92, sy * 0.92, 0.18), 0.042, "#59341d", seg=8, borde=0.008)
    # Gabinete de madera
    L.caja((0, 0, 0.56), (1.22, 0.72, 0.86), "#9c5c34", borde=0.018, bisel=0.06, seg_bisel=2)
    # Pantalla azul brillante con brillo diagonal
    L.caja((-0.14, -0.37, 0.56), (0.76, 0.05, 0.62), "#2c3442", borde=0.010, bisel=0.03)
    L.caja((-0.14, -0.39, 0.56), (0.68, 0.02, 0.54), "#78d6ff", borde=0, bisel=0.03, sombra=False)
    L.caja((-0.26, -0.405, 0.64), (0.10, 0.01, 0.40), "#d6f5ff", borde=0, giro=(0, 0.62, 0), sombra=False)
    # Perillas y bocina derecha
    for kz in (0.72, 0.52):
        L.cilindro((0.41, -0.37, kz), 0.072, 0.055, "#d8c8b0", seg=12, borde=0.008, giro=(math.pi * 0.5, 0, 0))
    for gz in (0.38, 0.32, 0.26):
        L.caja((0.41, -0.37, gz), (0.18, 0.02, 0.026), "#4a2c18", borde=0, sombra=False)
    # Antenas de conejo en V
    for l in (-1, 1):
        L.tubo((0.0, 0.04, 0.98), (l * 0.44, 0.04, 1.56), 0.022, "#c2ccd4", seg=8, borde=0.006)
        L.bola((l * 0.44, 0.04, 1.56), 0.042, "#e8433a", seg=8, anillos=6, borde=0.006)
    L.termina()


def caja_obj(r):
    L = _LoteObj(r)
    L.caja((0, 0, 0), (0.72, 0.62, 0.56), "#d69e62", borde=0.015, bisel=0.024)
    # Cinta adhesiva café arriba y bajando al frente
    L.caja((0, 0, 0.285), (0.735, 0.14, 0.024), "#9e6b38", borde=0, sombra=False)
    L.caja((0, -0.315, 0.16), (0.14, 0.020, 0.24), "#9e6b38", borde=0, sombra=False)
    # Solapas ligeramente separadas arriba
    L.caja((0, 0, 0.292), (0.022, 0.63, 0.016), "#7a4e24", borde=0, sombra=False)
    # Icono de flechitas arriba (puros triángulos, sin texto)
    for ox in (-0.12, 0.12):
        L.prisma_tri((ox, -0.318, -0.02), 0.12, 0.12, 0.012, "#8c5728", borde=0, giro=(math.pi, 0, 0), sombra=False)
        L.caja((ox, -0.318, -0.10), (0.045, 0.012, 0.09), "#8c5728", borde=0, sombra=False)
    L.termina()


def foco(r):
    L = _LoteObj(r)
    # Bombilla amarilla brillante + casquillo roscado plateado
    L.bola((0, 0, 0.16), 0.25, "#ffeb5e", (1.0, 1.0, 1.08), seg=18, anillos=12, borde=0.014)
    L.cilindro((0, 0, -0.06), 0.13, 0.14, "#ffeb5e", seg=16, r2=0.19, borde=0.012)
    L.bola((-0.09, -0.19, 0.26), 0.062, "#fffce0", (0.55, 0.28, 1.25), seg=8, anillos=5, borde=0, giro=(0, 0.45, -0.3), sombra=False)
    for i, rz in enumerate((-0.15, -0.22, -0.29)):
        L.toro(0.11 - i * 0.008, 0.026, "#aebac6", (0, 0, rz), seg_maj=14, seg_min=6, borde=0.008)
    L.cilindro((0, 0, -0.22), 0.105, 0.16, "#8c98a6", seg=14, borde=0.008)
    L.bola((0, 0, -0.34), 0.065, "#2b303a", (1, 1, 0.6), seg=10, anillos=6, borde=0.008)
    L.termina()


def corazon(r):
    L = _LoteObj(r)
    L.corazon_malla((0, 0, 0.02), 0.36, "#ff3b63", borde=0.015)
    L.bola((-0.14, -0.13, 0.16), 0.065, "#ffc2d1", (0.62, 0.32, 1.15), seg=8, anillos=6, borde=0, giro=(0, 0.55, -0.2), sombra=False)
    L.termina()


# Diccionario literal escrito a mano (lo lee revisa.py por AST)
OBJETOS = {
    "pizza": pizza,
    "taza": taza,
    "celular": celular,
    "sandía": sandia,
    "torta": torta,
    "pastel": pastel,
    "regalo": regalo,
    "llave": llave,
    "bolsa_dinero": bolsa_dinero,
    "moneda": moneda,
    "maleta": maleta,
    "mochila": mochila,
    "libro": libro,
    "libreta": libreta,
    "lápiz": lapiz,
    "micrófono": microfono,
    "trofeo": trofeo,
    "flor": flor,
    "ramo": ramo,
    "globo": globo,
    "silla": silla,
    "mesa": mesa,
    "puerta": puerta,
    "coche": coche,
    "camion": camion,
    "bicicleta": bicicleta,
    "perro": perro,
    "gato": gato,
    "gallina": gallina,
    "escoba": escoba,
    "sartén": sarten,
    "cuchara": cuchara,
    "olla": olla,
    "balón": balon,
    "televisión": television,
    "caja": caja_obj,
    "foco": foco,
    "corazón": corazon,
}

# Objetos grandes que por defecto se cargan con ambas manos cuando el actor tiene pose "carga"/"empuja"
_AMBAS_PREFERIDAS = {
    "pizza", "pastel", "regalo", "bolsa_dinero", "maleta", "mochila",
    "ramo", "olla", "balón", "televisión", "caja", "sandía", "trofeo",
}

# Offset vertical (en espacio local) para el centro visual usado por camara "detalle" y carga
_CENTRO_Z = {
    "silla": 0.72, "mesa": 0.65, "puerta": 1.4, "coche": 0.78, "camion": 1.05,
    "bicicleta": 0.72, "perro": 0.56, "gato": 0.56, "gallina": 0.55,
    "televisión": 0.58, "globo": 0.78, "escoba": 0.12,
}

# Ajuste pequeño de agarre cuando se sostiene con la mano (evita que el objeto atraviese la palma)
_AGARRE_OFF = {
    "pizza": (0.0, -0.38, -0.02),
    "pastel": (0.0, -0.24, 0.20),
    "olla": (0.0, -0.18, 0.08),
    "caja": (0.0, -0.18, 0.08),
    "regalo": (0.0, -0.18, 0.08),
    "televisión": (0.0, -0.22, -0.35),
    "balón": (0.0, -0.14, 0.08),
    "ramo": (0.0, -0.12, 0.10),
    "globo": (0.02, -0.10, 0.18),
    "escoba": (0.02, -0.06, -0.22),
    "sartén": (0.68, 0.02, -0.02),
    "taza": (0.02, -0.12, 0.08),
    "foco": (0.02, -0.08, 0.38),
}


_ROT_X_DEFECTO = {
    "pizza": 0.30,
    "sartén": -1.05,
}

_ROT_Y_DEFECTO = {
    "escoba": 0.16,
}

_ROT_Z_DEFECTO = {
    "sartén": math.pi,
}


class Objeto:
    def __init__(s, d):
        s.d = d
        s.k = d["k"]
        s.raiz = vacio(f"obj_{s.k}")
        OBJETOS[s.k](s.raiz)
        esc = d.get("talla", 1.0)
        s.raiz.scale = (esc, esc, esc)
        s.centro = Vector()

    def anima(s, t, dur, gente):
        D = s.d
        if D.get("en") in gente:
            g = gente[D["en"]]
            pose = g.dato.get("pose", "parado")
            e = g.raiz.scale.x
            mano_opt = str(D.get("mano", "")).lower()
            if mano_opt == "ambas" or (not mano_opt and (pose in ("carga", "empuja") or (s.k in _AMBAS_PREFERIDAS and pose == "carga"))):
                m_mid = (g.brazos[0][3].location + g.brazos[1][3].location) * 0.5
                if pose in ("corre", "camina"):
                    m_mid.y = min(m_mid.y, -0.78)
                    m_mid.z = max(m_mid.z, 1.24)
                ox, oy, oz = _AGARRE_OFF.get(s.k, (0.0, -0.14, 0.08))
                pos = g.raiz.location + m_mid * e + Vector((ox * e, oy * e, oz * e))
            elif mano_opt == "izq":
                m_izq = g.brazos[0][3]
                palm = m_izq.location + (m_izq.rotation_quaternion @ Vector((0, 0, 0.12)))
                ox, oy, oz = _AGARRE_OFF.get(s.k, (-0.04, -0.12, 0.05))
                pos = g.raiz.location + palm * e + Vector((ox * e, oy * e, oz * e))
            else:
                m_der = g.brazos[1][3]
                palm = m_der.location + (m_der.rotation_quaternion @ Vector((0, 0, 0.12)))
                ox, oy, oz = _AGARRE_OFF.get(s.k, (0.04, -0.12, 0.05))
                pos = g.raiz.location + palm * e + Vector((ox * e, oy * e, oz * e))
            s.raiz.location = pos
            s.centro = pos + Vector((0, 0, _CENTRO_Z.get(s.k, 0.0) * s.raiz.scale.x))
            s.raiz.rotation_euler.z = t * D.get("gira", 0) + float(D.get("giro_z", _ROT_Z_DEFECTO.get(s.k, 0.0)))
            s.raiz.rotation_euler.x = float(D.get("inclinacion", _ROT_X_DEFECTO.get(s.k, 0.0)))
            s.raiz.rotation_euler.y = float(D.get("inclinacion_y", _ROT_Y_DEFECTO.get(s.k, 0.0)))
        else:
            a = Vector((D.get("x", 0), D.get("y", 0), D.get("z", 0.0 if s.k in _CENTRO_Z else 1.0)))
            b = Vector(D.get("hasta", a))
            q = min(1.0, t / max(0.3, dur))
            pos = a.lerp(b, q * q * (3.0 - 2.0 * q))
            s.raiz.location = pos
            s.centro = pos + Vector((0, 0, _CENTRO_Z.get(s.k, 0.0) * s.raiz.scale.x))
            s.raiz.rotation_euler.z = t * D.get("gira", 0) + float(D.get("giro_z", 0.0))
            s.raiz.rotation_euler.x = float(D.get("inclinacion", 0.0))
            s.raiz.rotation_euler.y = float(D.get("inclinacion_y", 0.0))
