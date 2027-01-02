# Utilidades para armar lugares rápidos y detallados:
#   - Lote: agrupa muchas piezas quietas del mismo (color, borde, brillo, suave) en un solo objeto Blender
#     para que cada lugar tenga 20-40 cosas reconocibles y quede muy por debajo de 250 objetos.
#   - Modo noche: tiñe las superficies a índigo nocturno mientras deja encendidas las piezas con luz=True.
#   - Piezas reusables: pisos y paredes con dibujo, ventanas con paisaje exterior, cortinas, puertas,
#     plantas, lámparas, relojes, cuadros geométricos, árboles, arbustos, nubes, farolas, banderines, etc.
# Z es hacia arriba, la cámara mira desde -Y. 1 unidad ≈ 50 cm.
import math
import bpy
import bmesh
from mathutils import Vector, Euler, Matrix
from base import color, mezcla, oscuro, claro


def tinte_color(h, noche=False, luz=False, cielo=False):
    """Ajusta un color hex para día o noche sin perder contraste ni legibilidad."""
    if not noche:
        return h
    if luz:
        return mezcla(h, "#fff4c2", 0.25)
    if cielo:
        return mezcla(h, "#111b44", 0.72)
    return mezcla(h, "#1e2758", 0.44)


def _anexa_mat(dst, src, mat_idx, dst_tinta=None, borde=0.0):
    """Copia vértices/caras al bmesh destino con material_index y, si tiene borde, hornea la cáscara de tinta invertida."""
    mapa = {v: dst.verts.new(v.co) for v in src.verts}
    for f in src.faces:
        try:
            nf = dst.faces.new([mapa[v] for v in f.verts])
            nf.material_index = mat_idx
        except ValueError:
            pass
    if dst_tinta is not None and borde > 0.0:
        src.normal_update()
        tmap = {v: dst_tinta.verts.new(v.co + v.normal * borde) for v in src.verts}
        for f in src.faces:
            try:
                dst_tinta.faces.new([tmap[v] for v in list(f.verts)[::-1]])
            except ValueError:
                pass
    src.free()


class Lote:
    """Constructor por lotes: junta TODO el lugar en ≤4 mallas multimaterial + 1 cáscara de tinta (sin SOLIDIFY ni sombras duplicadas)."""

    def __init__(self, noche=False):
        self.noche = bool(noche)
        self._grupos = {}
        self._mats = {}
        self._tinta = bmesh.new()
        self.piezas = 0

    def _destino(self, c, brillo, suave, luz=False, cielo=False, sombra=True):
        cf = tinte_color(c, self.noche, luz=luz, cielo=cielo)
        br = True if (self.noche and luz) else bool(brillo)
        sm = False if luz else bool(sombra)
        k = (bool(suave), sm)
        bm = self._grupos.get(k)
        if bm is None:
            bm = bmesh.new()
            self._grupos[k] = bm
            self._mats[k] = ([], {})
        mlist, mmap = self._mats[k]
        mk = (cf, br)
        idx = mmap.get(mk)
        if idx is None:
            idx = len(mlist)
            mlist.append(mk)
            mmap[mk] = idx
        self.piezas += 1
        return bm, idx

    def plano_z(self, p, sx, sy, c, brillo=False, luz=False, cielo=False):
        """Quad horizontal mirando hacia +Z (ideal para mosaicos, duela, franjas y alfombras; sin sombra ni borde)."""
        x, y, z = p
        hx, hy = max(0.002, abs(sx) * 0.5), max(0.002, abs(sy) * 0.5)
        bm, idx = self._destino(c, brillo, False, luz=luz, cielo=cielo, sombra=False)
        v0 = bm.verts.new((x - hx, y - hy, z))
        v1 = bm.verts.new((x + hx, y - hy, z))
        v2 = bm.verts.new((x + hx, y + hy, z))
        v3 = bm.verts.new((x - hx, y + hy, z))
        nf = bm.faces.new((v0, v1, v2, v3))
        nf.material_index = idx

    def plano_y(self, p, sx, sz, c, brillo=False, luz=False, cielo=False):
        """Quad vertical mirando hacia -Y (ideal para franjas, azulejos, ladrillos, notas y tiras; sin sombra ni borde)."""
        x, y, z = p
        hx, hz = max(0.002, abs(sx) * 0.5), max(0.002, abs(sz) * 0.5)
        bm, idx = self._destino(c, brillo, False, luz=luz, cielo=cielo, sombra=False)
        v0 = bm.verts.new((x - hx, y, z - hz))
        v1 = bm.verts.new((x + hx, y, z - hz))
        v2 = bm.verts.new((x + hx, y, z + hz))
        v3 = bm.verts.new((x - hx, y, z + hz))
        nf = bm.faces.new((v0, v1, v2, v3))
        nf.material_index = idx

    def caja(self, p, t, c, borde=0.02, giro=(0, 0, 0), brillo=True, luz=False, cielo=False, bisel=0.0, seg_bisel=None, sombra=True):
        sx, sy, sz = (max(0.004, abs(v)) for v in t)
        mat = Matrix.Translation(p) @ Euler(giro, "XYZ").to_matrix().to_4x4()
        use_bisel = bisel >= 0.020 and min(sx, sy, sz) >= 0.12
        tmp = bmesh.new()
        if use_bisel:
            bmesh.ops.create_cube(tmp, size=1.0)
            bmesh.ops.scale(tmp, vec=(sx, sy, sz), verts=tmp.verts)
            off = min(bisel, min(sx, sy, sz) * 0.30)
            if off > 0.004:
                seg_b = seg_bisel if seg_bisel is not None else (2 if (bisel >= 0.12 and min(sx, sy, sz) >= 0.50) else 1)
                bmesh.ops.bevel(
                    tmp,
                    geom=list(tmp.edges),
                    offset=off,
                    segments=seg_b,
                    profile=0.5,
                    affect="EDGES",
                    clamp_overlap=True,
                )
            bmesh.ops.transform(tmp, matrix=mat, verts=tmp.verts)
            bmesh.ops.recalc_face_normals(tmp, faces=tmp.faces)
            bm, idx = self._destino(c, brillo, True, luz=luz, cielo=cielo, sombra=sombra)
        else:
            mat_s = mat @ Matrix.Diagonal((sx, sy, sz, 1.0))
            bmesh.ops.create_cube(tmp, size=1.0, matrix=mat_s)
            bm, idx = self._destino(c, brillo, False, luz=luz, cielo=cielo, sombra=sombra)
        _anexa_mat(bm, tmp, idx, self._tinta if borde > 0.0 else None, float(borde))

    def cilindro(self, p, r, h, c, seg=16, r2=None, borde=0.02, giro=(0, 0, 0), brillo=True, luz=False, cielo=False, suave=None, sombra=True):
        r1 = max(0.003, abs(r))
        rt = r1 if r2 is None else max(0.003, abs(r2))
        hh = max(0.004, abs(h))
        mat = Matrix.Translation(p) @ Euler(giro, "XYZ").to_matrix().to_4x4()
        sv = (seg >= 10) if suave is None else suave
        tmp = bmesh.new()
        bmesh.ops.create_cone(tmp, cap_ends=True, cap_tris=False, segments=seg, radius1=r1, radius2=rt, depth=hh, matrix=mat)
        bm, idx = self._destino(c, brillo, sv, luz=luz, cielo=cielo, sombra=sombra)
        _anexa_mat(bm, tmp, idx, self._tinta if borde > 0.0 else None, float(borde))

    def cono(self, p, r, h, c, seg=14, borde=0.02, giro=(0, 0, 0), brillo=True, luz=False, cielo=False, sombra=True):
        self.cilindro(p, r, h, c, seg=seg, r2=0.004, borde=borde, giro=giro, brillo=brillo, luz=luz, cielo=cielo, sombra=sombra)

    def tubo(self, a, b, r, c, r2=None, seg=12, borde=0.02, brillo=True, luz=False, cielo=False, sombra=True):
        va, vb = Vector(a), Vector(b)
        d = vb - va
        if d.length < 1e-5:
            d = Vector((0, 0, 1))
        L = max(0.01, d.length)
        mid = (va + vb) * 0.5
        rot = d.to_track_quat("Z", "Y").to_matrix().to_4x4()
        mat = Matrix.Translation(mid) @ rot
        r1 = max(0.003, abs(r))
        rt = r1 if r2 is None else max(0.003, abs(r2))
        tmp = bmesh.new()
        bmesh.ops.create_cone(tmp, cap_ends=True, cap_tris=False, segments=seg, radius1=r1, radius2=rt, depth=L, matrix=mat)
        bm, idx = self._destino(c, brillo, True, luz=luz, cielo=cielo, sombra=sombra)
        _anexa_mat(bm, tmp, idx, self._tinta if borde > 0.0 else None, float(borde))

    def bola(self, p, r, c, e=(1, 1, 1), seg=14, anillos=8, borde=0.02, giro=(0, 0, 0), brillo=True, luz=False, cielo=False, sombra=True):
        rr = max(0.004, abs(r))
        ex, ey, ez = (max(0.05, abs(v)) for v in e)
        mat = Matrix.Translation(p) @ Euler(giro, "XYZ").to_matrix().to_4x4() @ Matrix.Diagonal((ex, ey, ez, 1.0))
        tmp = bmesh.new()
        bmesh.ops.create_uvsphere(tmp, u_segments=seg, v_segments=anillos, radius=rr, matrix=mat)
        bm, idx = self._destino(c, brillo, True, luz=luz, cielo=cielo, sombra=sombra)
        _anexa_mat(bm, tmp, idx, self._tinta if borde > 0.0 else None, float(borde))

    def toro(self, R, r, c, p=(0, 0, 0), seg_maj=16, seg_min=7, borde=0.016, giro=(0, 0, 0), brillo=True, luz=False, cielo=False, arco=2 * math.pi, ex=1.0, ey=1.0, sombra=True):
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
        bm, idx = self._destino(c, brillo, True, luz=luz, cielo=cielo, sombra=sombra)
        _anexa_mat(bm, tmp, idx, self._tinta if borde > 0.0 else None, float(borde))

    def prisma_tri(self, p, ancho, alto, prof, c, borde=0.018, giro=(0, 0, 0), brillo=True, luz=False, cielo=False, sombra=True):
        """Prisma triangular en plano XZ con espesor en Y (útil para banderines, tejados y escuadras)."""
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
        bm, idx = self._destino(c, brillo, False, luz=luz, cielo=cielo, sombra=sombra)
        _anexa_mat(bm, tmp, idx, self._tinta if borde > 0.0 else None, float(borde))

    def termina(self):
        objs = []
        for (suave, sombra), bm in self._grupos.items():
            if len(bm.verts) == 0:
                bm.free()
                continue
            bm.normal_update()
            nom = f"L_{'s' if suave else 'p'}_{'sh' if sombra else 'ns'}"
            me = bpy.data.meshes.new(nom)
            bm.to_mesh(me)
            bm.free()
            for col, br in self._mats[(suave, sombra)][0]:
                me.materials.append(color(col, br))
            if suave and len(me.polygons) > 0:
                me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
            me.update()
            o = bpy.data.objects.new(nom, me)
            bpy.context.collection.objects.link(o)
            if not sombra:
                o.visible_shadow = False
            objs.append(o)
        if len(self._tinta.verts) > 0:
            self._tinta.normal_update()
            me = bpy.data.meshes.new("L_tinta")
            self._tinta.to_mesh(me)
            self._tinta.free()
            me.materials.append(color("#140f16", False))
            me.update()
            o = bpy.data.objects.new("L_tinta", me)
            bpy.context.collection.objects.link(o)
            o.visible_shadow = False
            objs.append(o)
        else:
            self._tinta.free()
        return objs


# ==================== PISOS Y PAREDES CON DIBUJO ====================

def piso_duela(L, c1, c2, x_min=-12.0, x_max=12.0, y_min=-18.0, y_max=5.0, ancho_tabla=0.95):
    """Piso de duela de madera con tablas alternadas (top en z=0)."""
    L.caja(((x_min + x_max) * 0.5, (y_min + y_max) * 0.5, -0.14), (x_max - x_min, y_max - y_min, 0.24), oscuro(c2, 0.15), borde=0, brillo=False, sombra=False)
    n = int((x_max - x_min) / ancho_tabla)
    c_junta = oscuro(c2, 0.25)
    for i in range(n):
        cx = x_min + (i + 0.5) * ancho_tabla
        col = c1 if i % 2 == 0 else c2
        L.plano_z((cx, (y_min + y_max) * 0.5, 0.0), ancho_tabla - 0.035, y_max - y_min, col, brillo=False)
        off = 1.6 if i % 2 == 0 else 0.0
        for yy in range(-14, 5, 4):
            L.plano_z((cx, yy + off, 0.004), ancho_tabla - 0.035, 0.03, c_junta, brillo=False)


def piso_mosaico(L, c1, c2, x_min=-12.0, x_max=12.0, y_min=-18.0, y_max=5.0, tam=1.35, brillo=True):
    """Piso de mosaicos ajedrezados (top en z=0)."""
    L.caja(((x_min + x_max) * 0.5, (y_min + y_max) * 0.5, -0.14), (x_max - x_min, y_max - y_min, 0.24), oscuro(c2, 0.18), borde=0, brillo=False, sombra=False)
    nx = int(math.ceil((x_max - x_min) / tam))
    ny = int(math.ceil((y_max - y_min) / tam))
    for iy in range(ny):
        cy = y_min + (iy + 0.5) * tam
        for ix in range(nx):
            cx = x_min + (ix + 0.5) * tam
            col = c1 if (ix + iy) % 2 == 0 else c2
            L.plano_z((cx, cy, 0.0), tam - 0.03, tam - 0.03, col, brillo=brillo)


def piso_franjas(L, c1, c2, x_min=-12.0, x_max=12.0, y_min=-18.0, y_max=5.0, ancho=1.25, eje="X", brillo=False):
    """Piso con franjas alternadas (ideal para pasto podado o alfombra de oficina)."""
    L.caja(((x_min + x_max) * 0.5, (y_min + y_max) * 0.5, -0.14), (x_max - x_min, y_max - y_min, 0.24), oscuro(c2, 0.12), borde=0, brillo=False, sombra=False)
    if eje == "X":
        n = int(math.ceil((x_max - x_min) / ancho))
        for i in range(n):
            cx = x_min + (i + 0.5) * ancho
            L.plano_z((cx, (y_min + y_max) * 0.5, 0.0), ancho, y_max - y_min, c1 if i % 2 == 0 else c2, brillo=brillo)
    else:
        n = int(math.ceil((y_max - y_min) / ancho))
        for i in range(n):
            cy = y_min + (i + 0.5) * ancho
            L.plano_z(((x_min + x_max) * 0.5, cy, 0.0), x_max - x_min, ancho, c1 if i % 2 == 0 else c2, brillo=brillo)


def cuarto_caja(L, c_pared, c_franja=None, c_zocalo="#f4eee2", c_techo="#faf6ee", c_lambrin=None, h_lambrin=2.1, y_pared=4.2, x_lim=10.5, z_techo=8.4, ancho_franja=0.55, paso_franja=1.1, brillo_pared=False):
    """Arma pared trasera, laterales, techo, zócalo, cornisa y patrón de franjas/lambrín."""
    w = x_lim * 2.0 + 0.6
    # pared trasera
    L.caja((0, y_pared + 0.15, z_techo * 0.5 + 0.2), (w, 0.3, z_techo + 1.0), c_pared, borde=0, brillo=brillo_pared, sombra=False)
    # paredes laterales que avanzan hasta y=-18 para que en 9:16 nunca se corte
    for s in (-1, 1):
        L.caja((s * (x_lim + 0.15), -6.5, z_techo * 0.5 + 0.2), (0.3, 22.5, z_techo + 1.0), oscuro(c_pared, 0.05), borde=0, brillo=brillo_pared, sombra=False)
    # techo
    L.caja((0, -6.5, z_techo + 0.15), (w, 22.5, 0.3), c_techo, borde=0, brillo=False, sombra=False)
    # franjas verticales en pared trasera
    if c_franja:
        z_ini = h_lambrin if c_lambrin else 0.36
        z_alt = z_techo - 0.32 - z_ini
        z_mid = z_ini + z_alt * 0.5
        x = -x_lim + paso_franja * 0.5
        while x < x_lim:
            L.plano_y((x, y_pared - 0.015, z_mid), ancho_franja, z_alt, c_franja, brillo=brillo_pared)
            x += paso_franja
    # lambrín inferior (wainscot)
    if c_lambrin:
        L.caja((0, y_pared - 0.03, h_lambrin * 0.5), (w - 0.6, 0.05, h_lambrin), c_lambrin, borde=0, brillo=False, sombra=False)
        L.caja((0, y_pared - 0.06, h_lambrin), (w - 0.6, 0.10, 0.13), claro(c_lambrin, 0.28), borde=0.012, brillo=True, sombra=False)
        c_ran = oscuro(c_lambrin, 0.12)
        for xx in range(-int(x_lim) + 1, int(x_lim), 1):
            L.plano_y((xx, y_pared - 0.060, h_lambrin * 0.5), 0.04, h_lambrin - 0.45, c_ran, brillo=False)
        for s in (-1, 1):
            L.caja((s * (x_lim - 0.02), -6.5, h_lambrin * 0.5), (0.05, 22.0, h_lambrin), oscuro(c_lambrin, 0.04), borde=0, brillo=False, sombra=False)
    # zócalo y cornisa
    L.caja((0, y_pared - 0.055, 0.19), (w - 0.6, 0.10, 0.38), c_zocalo, borde=0.012, brillo=False, sombra=False)
    L.caja((0, y_pared - 0.075, z_techo - 0.16), (w - 0.6, 0.14, 0.30), claro(c_zocalo, 0.15), borde=0.012, brillo=False, sombra=False)
    for s in (-1, 1):
        L.caja((s * (x_lim - 0.04), -6.5, 0.19), (0.10, 22.0, 0.38), c_zocalo, borde=0.01, brillo=False, sombra=False)
        L.caja((s * (x_lim - 0.06), -6.5, z_techo - 0.16), (0.14, 22.0, 0.30), claro(c_zocalo, 0.15), borde=0.01, brillo=False, sombra=False)


def azulejos_banda(L, x0, x1, z0, z1, y_pared, c1, c2, tam=0.45):
    """Banda de azulejos/mosaicos cuadrados en pared trasera."""
    nx = max(1, int((x1 - x0) / tam))
    nz = max(1, int((z1 - z0) / tam))
    dx = (x1 - x0) / nx
    dz = (z1 - z0) / nz
    L.plano_y(((x0 + x1) * 0.5, y_pared - 0.02, (z0 + z1) * 0.5), x1 - x0, z1 - z0, oscuro(c2, 0.18), brillo=False)
    for iz in range(nz):
        cz = z0 + (iz + 0.5) * dz
        for ix in range(nx):
            cx = x0 + (ix + 0.5) * dx
            col = c1 if (ix + iz) % 2 == 0 else c2
            L.plano_y((cx, y_pared - 0.036, cz), dx - 0.03, dz - 0.03, col, brillo=True)


def ladrillos_panel(L, x0, x1, z0, z1, y_pared, c_base="#a95238", c_lad="#c86b4c", c_lad2="#d87f5a"):
    """Panel de ladrillo visto con hileras escalonadas (para sala, restaurante, calle)."""
    L.plano_y(((x0 + x1) * 0.5, y_pared - 0.02, (z0 + z1) * 0.5), x1 - x0, z1 - z0, c_base, brillo=False)
    w_l, h_l = 0.72, 0.30
    nz = int((z1 - z0) / (h_l + 0.05))
    for iz in range(nz):
        cz = z0 + 0.18 + iz * (h_l + 0.05)
        off = 0.36 if iz % 2 else 0.0
        x = x0 + 0.38 + off
        k = 0
        while x + w_l * 0.5 <= x1 - 0.05:
            col = c_lad if (iz + k) % 3 else c_lad2
            L.plano_y((x, y_pared - 0.038, cz), w_l, h_l, col, brillo=False)
            x += w_l + 0.06
            k += 1


def alfombra(L, x, y, rx, ry, c_borde, c_centro, c_detalle=None, z=0.015):
    """Alfombra plana con cenefa (no estorba a los personajes)."""
    L.caja((x, y, z * 0.5), (rx, ry, z), c_borde, borde=0.008, brillo=False, sombra=False)
    L.plano_z((x, y, z + 0.004), rx - 0.36, ry - 0.36, c_centro, brillo=False)
    if c_detalle:
        L.plano_z((x, y, z + 0.009), rx - 0.90, ry - 0.90, c_detalle, brillo=False)


# ==================== VENTANAS Y EXTERIORES ====================

def ventana(L, x, z, w, h, y_pared=4.2, c_marco="#fff8ee", tema="jardin", cortinas=None, persiana=None):
    """Ventana detallada con paisaje exterior visible (jardin | ciudad | patio | rascacielos).
    De noche muestra cielo índigo, luna, estrellas y ventanas iluminadas afuera."""
    noche = L.noche
    y_cielo = y_pared - 0.04
    y_pais = y_pared - 0.068
    y_ast = y_pared - 0.088
    y_marco = y_pared - 0.19

    c_sky = "#10193f" if noche else "#82d2ff"
    c_sky_b = "#1e2c5c" if noche else "#bce8ff"
    L.plano_y((x, y_cielo, z), w, h, c_sky, brillo=True, luz=False, cielo=not noche)
    L.plano_y((x, y_cielo - 0.005, z - h * 0.28), w - 0.04, h * 0.42, c_sky_b, brillo=True, cielo=not noche)

    # sol o luna y estrellas (aplastados en Y y debajo de la persiana para nunca tapar el marco)
    z_ast_f = 0.12 if persiana else 0.26
    sx, sz = x + w * 0.25, z + h * z_ast_f
    if noche:
        L.bola((sx, y_ast, sz), min(w, h) * 0.105, "#fff4b8", (1.0, 0.06, 1.0), seg=12, anillos=8, borde=0, brillo=True, luz=True)
        # estrellas deterministas (solo en la zona visible bajo la persiana)
        z_est_max = 0.24 if persiana else 0.44
        est = [(-0.34, 0.20), (-0.12, 0.16), (0.04, 0.22), (-0.26, 0.08), (0.36, 0.06), (0.14, 0.10), (-0.06, 0.06)] if persiana else [(-0.34, 0.34), (-0.12, 0.28), (0.04, 0.38), (-0.26, 0.16), (0.36, 0.12), (0.14, 0.20), (-0.06, 0.14)]
        for ex, ez in est:
            if abs(ex * w) < w * 0.44 and ez < z_est_max:
                L.bola((x + ex * w, y_ast, z + ez * h), 0.036, "#fff8d6", (1, 0.06, 1), seg=6, anillos=5, borde=0, brillo=True, luz=True)
    else:
        L.bola((sx, y_ast, sz), min(w, h) * 0.11, "#ffe35c", (1.0, 0.06, 1.0), seg=12, anillos=8, borde=0, brillo=True, sombra=False)
        # nubes suaves
        nubes = ((-0.24, 0.10, 0.92), (0.06, 0.16, 0.72)) if persiana else ((-0.24, 0.24, 1.0), (0.06, 0.30, 0.8))
        for nx_f, nz_f, sc in nubes:
            cx, cz = x + nx_f * w, z + nz_f * h
            r0 = min(w, h) * 0.072 * sc
            L.bola((cx, y_ast, cz), r0, "#f9fcff", (1.3, 0.06, 0.9), seg=8, anillos=6, borde=0, brillo=True, sombra=False)
            L.bola((cx - r0 * 0.95, y_ast, cz - r0 * 0.15), r0 * 0.72, "#f9fcff", (1.2, 0.06, 0.85), seg=8, anillos=6, borde=0, brillo=True, sombra=False)
            L.bola((cx + r0 * 0.95, y_ast, cz - r0 * 0.15), r0 * 0.72, "#f9fcff", (1.2, 0.06, 0.85), seg=8, anillos=6, borde=0, brillo=True, sombra=False)

    # paisaje exterior según tema
    z_bot = z - h * 0.5
    if tema == "jardin" or tema == "patio":
        c_col1 = "#213847" if noche else "#6abf5e"
        c_col2 = "#192d3c" if noche else "#50a34c"
        L.bola((x - w * 0.22, y_pais, z_bot + h * 0.10), h * 0.38, c_col1, (w * 0.58 / max(0.3, h * 0.38), 0.12, 0.65), seg=10, anillos=6, borde=0, brillo=False, sombra=False)
        L.bola((x + w * 0.26, y_pais - 0.008, z_bot + h * 0.06), h * 0.34, c_col2, (w * 0.52 / max(0.3, h * 0.34), 0.12, 0.62), seg=10, anillos=6, borde=0, brillo=False, sombra=False)
        # arbolito visible afuera
        tx = x - w * 0.28
        L.plano_y((tx, y_pais - 0.015, z_bot + h * 0.25), 0.10, h * 0.26, "#5d3a24" if noche else "#805030", brillo=False)
        L.bola((tx, y_pais - 0.02, z_bot + h * 0.42), min(w, h) * 0.12, "#1c4a3c" if noche else "#3f9c4e", (1.1, 0.22, 0.95), seg=10, anillos=6, borde=0, brillo=False, sombra=False)
        if tema == "jardin":
            for i in range(4):
                px = x + w * (0.04 + i * 0.11)
                L.plano_y((px, y_pais - 0.016, z_bot + h * 0.18), 0.06, h * 0.16, "#d6dce6" if noche else "#f4f1ea", brillo=False)
    elif tema == "ciudad":
        edif = [(-0.34, 0.45, "#5a688a"), (-0.12, 0.62, "#756a9c"), (0.14, 0.50, "#628296"), (0.36, 0.38, "#8c6f82")]
        for fx, fh, ce in edif:
            bw = w * 0.22
            bh = h * fh
            bx = x + fx * w
            bz = z_bot + bh * 0.5
            L.plano_y((bx, y_pais - 0.01, bz), bw, bh, ce, brillo=False)
            cv = "#ffe17d" if noche else "#cfefff"
            for rr in range(2):
                for cc in (-0.25, 0.25):
                    L.plano_y((bx + cc * bw, y_pais - 0.032, z_bot + bh * (0.32 + rr * 0.34)), bw * 0.24, bh * 0.16, cv, brillo=True, luz=noche)
    elif tema == "rascacielos":
        torres = [
            (-0.42, 0.14, 0.52, "#465878"),
            (-0.27, 0.15, 0.72, "#3c4e6c"),
            (-0.11, 0.16, 0.60, "#506488"),
            (0.06, 0.14, 0.78, "#354663"),
            (0.21, 0.16, 0.56, "#4c5f80"),
            (0.37, 0.16, 0.66, "#3a4b68"),
        ]
        for fx, fw, fh, ce in torres:
            bw, bh = w * fw, h * fh
            bx = x + fx * w
            bz = z_bot + bh * 0.5
            L.plano_y((bx, y_pais - 0.01, bz), bw, bh, ce, brillo=False)
            n_filas = max(3, int(bh / 0.55))
            for rf in range(n_filas):
                for cc in (-0.28, 0.0, 0.28):
                    enc = ((rf * 7 + int((fx + 1) * 10) + int((cc + 1) * 3)) % 3 != 0)
                    cv = ("#ffe075" if enc else "#232e4a") if noche else "#b8e4ff"
                    L.plano_y((bx + cc * bw, y_pais - 0.034, z_bot + 0.35 + rf * 0.52), bw * 0.19, 0.26, cv, brillo=enc or not noche, luz=noche and enc)

    # persiana parcial arriba si se pide
    if persiana:
        ph = h * 0.20
        L.caja((x, y_marco + 0.03, z + h * 0.5 - ph * 0.5), (w - 0.04, 0.04, ph), persiana, borde=0, brillo=False)
        for i in range(3):
            L.caja((x, y_marco + 0.01, z + h * 0.5 - 0.14 - i * 0.16), (w - 0.04, 0.02, 0.03), oscuro(persiana, 0.18), borde=0, brillo=False)

    # marco exterior y alféizar saliente
    gm = 0.15
    L.caja((x, y_marco, z + h * 0.5 + gm * 0.4), (w + gm * 2, 0.14, gm), c_marco, borde=0.016, brillo=True)
    L.caja((x, y_marco - 0.06, z - h * 0.5 - gm * 0.35), (w + gm * 3.0, 0.28, gm * 1.15), c_marco, borde=0.018, brillo=True)
    for s in (-1, 1):
        L.caja((x + s * (w * 0.5 + gm * 0.45), y_marco, z), (gm, 0.14, h + gm * 0.6), c_marco, borde=0.016, brillo=True)
    # travesaños en cruz
    L.caja((x, y_marco + 0.01, z), (0.075, 0.09, h), c_marco, borde=0.010, brillo=True)
    L.caja((x, y_marco + 0.01, z), (w, 0.09, 0.075), c_marco, borde=0.010, brillo=True)

    # cortinas opcionales a ambos lados
    if cortinas:
        c_cort, largo_extra = cortinas
        c_cort2 = oscuro(c_cort, 0.14)
        z_bar = z + h * 0.5 + 0.28
        w_bar = w + 1.35
        L.tubo((x - w_bar * 0.5, y_marco - 0.14, z_bar), (x + w_bar * 0.5, y_marco - 0.14, z_bar), 0.045, "#8b6342", borde=0.010)
        for s in (-1, 1):
            L.bola((x + s * w_bar * 0.5, y_marco - 0.14, z_bar), 0.09, "#e6b850", seg=12, anillos=8, borde=0.010)
            cx = x + s * (w * 0.5 + 0.28)
            ch = h + 0.42 + largo_extra
            cz = z_bar - ch * 0.5 - 0.02
            for pl in (-0.18, 0.0, 0.18):
                L.cilindro((cx + pl, y_marco - 0.13 + abs(pl) * 0.08, cz), 0.115, ch, c_cort if pl == 0 else c_cort2, seg=10, r2=0.135, borde=0.010, brillo=False)
            # abrazadera
            L.caja((cx, y_marco - 0.15, z - h * 0.12), (0.54, 0.22, 0.10), claro(c_cort, 0.25), borde=0.010, bisel=0.02)


def puerta(L, x, y_pared=4.2, w=1.65, h=3.45, c_hoja="#8c5434", c_marco="#f4ede2", mirilla=False):
    """Puerta de interior con marco, paneles hundidos y manija dorada."""
    ym = y_pared - 0.08
    L.caja((x, ym, h * 0.5), (w + 0.28, 0.12, h + 0.16), c_marco, borde=0.016, brillo=True)
    L.caja((x, ym - 0.02, h * 0.5), (w, 0.10, h), c_hoja, borde=0.016, bisel=0.02)
    c_pan = oscuro(c_hoja, 0.18)
    if mirilla:
        L.caja((x, ym - 0.06, h * 0.72), (w * 0.52, 0.06, h * 0.28), "#10193f" if L.noche else "#a6dcff", borde=0.012, brillo=True)
        L.caja((x, ym - 0.065, h * 0.28), (w * 0.66, 0.05, h * 0.34), c_pan, borde=0.010)
    else:
        L.caja((x, ym - 0.06, h * 0.70), (w * 0.66, 0.04, h * 0.34), c_pan, borde=0.010)
        L.caja((x, ym - 0.06, h * 0.28), (w * 0.66, 0.04, h * 0.34), c_pan, borde=0.010)
    L.bola((x + w * 0.34, ym - 0.12, h * 0.48), 0.075, "#f0c24b", seg=12, anillos=8, borde=0.010)


# ==================== UTILERÍA COMPARTIDA ====================

def planta_maceta(L, x, y, esc=1.0, c_mac="#c96b45", c_hoja="#439c57", tipo="redonda", z0=0.0):
    """Planta decorativa en maceta (tipo: redonda | palma | cactus)."""
    hm = 0.72 * esc
    L.cilindro((x, y, z0 + hm * 0.5), 0.28 * esc, hm, c_mac, seg=14, r2=0.38 * esc, borde=0.016)
    L.cilindro((x, y, z0 + hm), 0.41 * esc, 0.12 * esc, claro(c_mac, 0.10), seg=14, borde=0.014)
    L.cilindro((x, y, z0 + hm + 0.01), 0.33 * esc, 0.06 * esc, "#593d2b", seg=12, borde=0, brillo=False)
    c2 = claro(c_hoja, 0.14)
    if tipo == "palma":
        L.tubo((x, y, z0 + hm), (x, y, z0 + hm + 0.95 * esc), 0.06 * esc, oscuro(c_hoja, 0.22), borde=0.010)
        for i in range(6):
            ang = i * (2 * math.pi / 6)
            dx, dy = math.cos(ang) * 0.55 * esc, math.sin(ang) * 0.55 * esc
            L.bola((x + dx * 0.65, y + dy * 0.65, z0 + hm + 1.05 * esc + (i % 2) * 0.18 * esc), 0.28 * esc, c_hoja if i % 2 else c2, (1.6, 0.55, 0.42), seg=12, anillos=8, borde=0.012, giro=(0.25, 0.38, ang))
    elif tipo == "cactus":
        L.bola((x, y, z0 + hm + 0.48 * esc), 0.28 * esc, c_hoja, (0.95, 0.95, 1.55), seg=14, anillos=10, borde=0.015)
        L.bola((x - 0.26 * esc, y, z0 + hm + 0.52 * esc), 0.14 * esc, c2, (0.9, 0.9, 1.5), seg=10, anillos=8, borde=0.012, giro=(0, -0.5, 0))
        L.bola((x + 0.26 * esc, y, z0 + hm + 0.66 * esc), 0.13 * esc, c2, (0.9, 0.9, 1.5), seg=10, anillos=8, borde=0.012, giro=(0, 0.45, 0))
        L.bola((x, y, z0 + hm + 0.92 * esc), 0.09 * esc, "#ff7aa2", seg=10, anillos=6, borde=0.010)
    else:
        L.tubo((x, y, z0 + hm), (x, y, z0 + hm + 0.55 * esc), 0.07 * esc, "#7a4d2c", borde=0.012)
        L.bola((x, y, z0 + hm + 0.85 * esc), 0.46 * esc, c_hoja, (1.05, 0.95, 0.95), seg=14, anillos=10, borde=0.016)
        L.bola((x - 0.28 * esc, y - 0.08 * esc, z0 + hm + 0.68 * esc), 0.32 * esc, c2, seg=12, anillos=8, borde=0.014)
        L.bola((x + 0.28 * esc, y + 0.08 * esc, z0 + hm + 1.02 * esc), 0.30 * esc, oscuro(c_hoja, 0.08), seg=12, anillos=8, borde=0.014)


def lampara_colgante(L, x, y, z_techo, largo, c_pant="#ffd15a", r=0.46, tipo="campana"):
    """Lámpara colgante desde el techo; la bombilla/pantalla se enciende en modo noche."""
    z_f = z_techo - largo
    L.cilindro((x, y, z_techo - 0.06), 0.16, 0.12, "#3a3542", seg=12, borde=0.010)
    L.tubo((x, y, z_techo - 0.08), (x, y, z_f + 0.12), 0.028, "#3a3542", seg=8, borde=0.008)
    if tipo == "globo":
        L.bola((x, y, z_f - 0.08), r * 0.72, "#fff3c2" if L.noche else "#fffdf5", seg=16, anillos=10, borde=0.014, luz=True)
    else:
        L.cilindro((x, y, z_f + 0.04), r, 0.38, c_pant, seg=18, r2=r * 0.34, borde=0.016, luz=L.noche)
        L.bola((x, y, z_f - 0.15), r * 0.36, "#ffe896", seg=12, anillos=8, borde=0, luz=True)


def lampara_mesa(L, x, y, z0, esc=1.0, c_base="#4a80b8", c_pant="#fff1d1"):
    L.cilindro((x, y, z0 + 0.06 * esc), 0.20 * esc, 0.12 * esc, oscuro(c_base, 0.15), seg=14, borde=0.012)
    L.bola((x, y, z0 + 0.26 * esc), 0.19 * esc, c_base, (1.0, 1.0, 1.15), seg=14, anillos=10, borde=0.014)
    L.tubo((x, y, z0 + 0.44 * esc), (x, y, z0 + 0.62 * esc), 0.032 * esc, "#d8b464", seg=8, borde=0.008)
    L.cilindro((x, y, z0 + 0.66 * esc), 0.29 * esc, 0.36 * esc, "#ffecaa" if L.noche else c_pant, seg=16, r2=0.19 * esc, borde=0.014, luz=True)


def reloj_pared(L, x, z, y_pared=4.2, r=0.48, c_aro="#3a3d52"):
    """Reloj analógico sin números (universal para doblaje)."""
    yr = y_pared - 0.06
    L.cilindro((x, yr, z), r, 0.10, c_aro, seg=18, borde=0.016, giro=(math.pi * 0.5, 0, 0), sombra=False)
    L.cilindro((x, yr - 0.055, z), r * 0.84, 0.03, "#fcfaf5", seg=18, borde=0, giro=(math.pi * 0.5, 0, 0), sombra=False)
    for i in range(4):
        ang = i * math.pi * 0.5
        L.caja((x + math.sin(ang) * r * 0.68, yr - 0.072, z + math.cos(ang) * r * 0.68), (0.04, 0.02, 0.09), "#2a2433", borde=0, giro=(0, ang, 0), sombra=False)
    L.caja((x + 0.08, yr - 0.078, z + 0.11), (0.04, 0.02, 0.28), "#2a2433", borde=0, giro=(0, -0.62, 0), sombra=False)
    L.caja((x - 0.08, yr - 0.082, z + 0.05), (0.032, 0.02, 0.20), "#e44c44", borde=0, giro=(0, 1.05, 0), sombra=False)
    L.bola((x, yr - 0.088, z), 0.042, "#e44c44", seg=8, anillos=6, borde=0, sombra=False)


def cuadro_geo(L, x, z, w, h, y_pared=4.2, c_marco="#7a4c2d", c_fondo="#f7efe0", tema="montana"):
    """Cuadro decorativo con arte geométrico limpio (sin texto ni marcas)."""
    yp = y_pared - 0.06
    L.caja((x, yp, z), (w + 0.18, 0.08, h + 0.18), c_marco, borde=0.014, bisel=0.015, sombra=False)
    L.plano_y((x, yp - 0.045, z), w, h, c_fondo, brillo=False)
    yf = yp - 0.062
    if tema == "montana":
        L.bola((x + w * 0.22, yf, z + h * 0.20), min(w, h) * 0.16, "#ffb53d", (1, 0.25, 1), seg=10, anillos=6, borde=0, sombra=False)
        L.prisma_tri((x - w * 0.16, yf, z - h * 0.14), w * 0.62, h * 0.56, 0.02, "#4b7da8", borde=0, giro=(math.pi, 0, 0), sombra=False)
        L.prisma_tri((x + w * 0.18, yf - 0.008, z - h * 0.18), w * 0.52, h * 0.44, 0.02, "#3c9a84", borde=0, giro=(math.pi, 0, 0), sombra=False)
    elif tema == "abstracto":
        L.bola((x - w * 0.18, yf, z + h * 0.12), min(w, h) * 0.22, "#e85d52", (1, 0.25, 1), seg=10, anillos=6, borde=0, sombra=False)
        L.plano_y((x + w * 0.16, yf - 0.006, z - h * 0.10), w * 0.42, h * 0.48, "#f5b841")
        L.bola((x + w * 0.10, yf - 0.012, z + h * 0.18), min(w, h) * 0.14, "#3a78c9", (1, 0.25, 1), seg=10, anillos=6, borde=0, sombra=False)
    elif tema == "sol":
        L.bola((x, yf, z), min(w, h) * 0.26, "#ff914d", (1, 0.25, 1), seg=10, anillos=6, borde=0, sombra=False)
        L.plano_y((x, yf - 0.008, z - h * 0.24), w * 0.86, h * 0.26, "#4a9fb8")
    elif tema == "fruta":
        L.bola((x, yf, z - h * 0.05), min(w, h) * 0.26, "#e84a42", (1.05, 0.25, 0.95), seg=10, anillos=6, borde=0, sombra=False)
        L.bola((x + 0.09, yf - 0.008, z + h * 0.24), min(w, h) * 0.10, "#4ea854", (1.5, 0.25, 0.65), seg=8, anillos=5, borde=0, giro=(0, 0.5, 0), sombra=False)
    else:
        L.plano_y((x, yf, z - h * 0.12), w * 0.36, h * 0.40, "#e85d52")
        L.prisma_tri((x, yf, z + h * 0.20), w * 0.36, h * 0.28, 0.02, "#3a6fd0", borde=0, giro=(math.pi, 0, 0), sombra=False)


def libros_fila(L, x0, y, z0, n=5, esc=1.0, colores=("#e84b44", "#3a72d0", "#45a160", "#ffc140", "#9c6ade", "#f2844c")):
    cx = x0
    for i in range(n):
        w = (0.16 + 0.05 * (i % 3)) * esc
        h = (0.58 + 0.16 * ((i * 2 + 1) % 3)) * esc
        d = 0.40 * esc
        L.caja((cx + w * 0.5, y, z0 + h * 0.5), (w, d, h), colores[i % len(colores)], borde=0.011, bisel=0.015)
        L.caja((cx + w * 0.5, y - d * 0.5 - 0.005, z0 + h * 0.72), (w * 0.92, 0.012, 0.05 * esc), "#fff6df", borde=0)
        cx += w + 0.025 * esc


def silla(L, x, y, c_mad="#8d5a35", c_cojin="#e85d52", giro_z=0.0, esc=1.0):
    """Silla de caricatura con 4 patas, asiento acolchado y respaldo de barrotes."""
    cg, sg = math.cos(giro_z), math.sin(giro_z)
    def pt(lx, ly, lz):
        return (x + (lx * cg - ly * sg) * esc, y + (lx * sg + ly * cg) * esc, lz * esc)
    for sx in (-0.34, 0.34):
        for sy in (-0.32, 0.32):
            L.tubo(pt(sx, sy, 0.0), pt(sx, sy, 0.78), 0.05 * esc, c_mad, borde=0.011)
    L.caja(pt(0, 0, 0.80), (0.82 * esc, 0.76 * esc, 0.12 * esc), c_mad, borde=0.014, giro=(0, 0, giro_z), bisel=0.03)
    L.caja(pt(0, 0, 0.89), (0.72 * esc, 0.66 * esc, 0.09 * esc), c_cojin, borde=0.012, giro=(0, 0, giro_z), bisel=0.035)
    for sx in (-0.32, 0.32):
        L.tubo(pt(sx, 0.32, 0.82), pt(sx, 0.36, 1.66), 0.05 * esc, c_mad, borde=0.011)
    L.caja(pt(0, 0.36, 1.56), (0.80 * esc, 0.10 * esc, 0.24 * esc), c_mad, borde=0.014, giro=(0, 0, giro_z), bisel=0.03)
    L.caja(pt(0, 0.36, 1.24), (0.68 * esc, 0.07 * esc, 0.12 * esc), claro(c_mad, 0.12), borde=0.010, giro=(0, 0, giro_z), bisel=0.02)


def guirnalda_luces(L, a, b, n=9, col_caida=0.55, colores=("#ffe47a", "#ffd166", "#ff9e7d", "#ffe47a")):
    """Cable curvo con focos brillantes (lucen espectacular en modo noche)."""
    va, vb = Vector(a), Vector(b)
    pts = []
    for i in range(n + 1):
        u = i / n
        p = va.lerp(vb, u)
        p.z -= math.sin(u * math.pi) * col_caida
        pts.append(p)
    for i in range(n):
        L.tubo(pts[i], pts[i + 1], 0.020, "#2d2836", seg=6, borde=0)
    for i in range(1, n):
        p = pts[i]
        L.bola((p.x, p.y, p.z - 0.10), 0.095, colores[i % len(colores)], seg=10, anillos=6, borde=0.010, luz=True)


def banderines(L, a, b, n=9, col_caida=0.45, colores=("#ff6f61", "#ffd24c", "#4dd4d0", "#b07ae8", "#ff7ab8")):
    va, vb = Vector(a), Vector(b)
    pts = []
    for i in range(n + 1):
        u = i / n
        p = va.lerp(vb, u)
        p.z -= math.sin(u * math.pi) * col_caida
        pts.append(p)
    for i in range(n):
        L.tubo(pts[i], pts[i + 1], 0.018, "#3e3748", seg=6, borde=0)
        mid = (pts[i] + pts[i + 1]) * 0.5
        L.prisma_tri((mid.x, mid.y, mid.z - 0.25), 0.44, 0.50, 0.03, colores[i % len(colores)], borde=0.010)


def arbol(L, x, y, esc=1.0, c_tronco="#7c4e2e", c_hoja="#48a856", tipo="frondoso"):
    """Árbol estilizado de caricatura (frondoso | pino)."""
    if tipo == "pino":
        L.cilindro((x, y, 0.85 * esc), 0.26 * esc, 1.7 * esc, c_tronco, seg=12, r2=0.18 * esc, borde=0.018)
        for i, (r, h, z, df) in enumerate(((1.55, 2.0, 2.3, 0.0), (1.22, 1.9, 3.6, 0.10), (0.86, 1.7, 4.8, 0.20))):
            L.cono((x, y, z * esc), r * esc, h * esc, claro(c_hoja, df), seg=14, borde=0.020)
    else:
        L.cilindro((x, y, 1.25 * esc), 0.30 * esc, 2.5 * esc, c_tronco, seg=12, r2=0.20 * esc, borde=0.020)
        c2 = claro(c_hoja, 0.14)
        c3 = oscuro(c_hoja, 0.10)
        L.bola((x, y, 3.15 * esc), 1.32 * esc, c_hoja, (1.12, 1.0, 0.94), seg=16, anillos=10, borde=0.024)
        L.bola((x - 0.88 * esc, y + 0.12 * esc, 2.80 * esc), 0.86 * esc, c3, seg=14, anillos=8, borde=0.020)
        L.bola((x + 0.85 * esc, y - 0.08 * esc, 2.86 * esc), 0.88 * esc, c2, seg=14, anillos=8, borde=0.020)
        L.bola((x + 0.18 * esc, y - 0.15 * esc, 4.02 * esc), 0.78 * esc, c2, seg=14, anillos=8, borde=0.020)


def arbusto(L, x, y, esc=1.0, c_hoja="#4ca85a", flores=None):
    L.bola((x, y, 0.42 * esc), 0.58 * esc, c_hoja, (1.22, 0.90, 0.78), seg=12, anillos=8, borde=0.018)
    L.bola((x - 0.44 * esc, y, 0.32 * esc), 0.42 * esc, oscuro(c_hoja, 0.08), (1.05, 0.9, 0.76), seg=10, anillos=6, borde=0.016)
    L.bola((x + 0.46 * esc, y, 0.34 * esc), 0.40 * esc, claro(c_hoja, 0.10), (1.05, 0.9, 0.76), seg=10, anillos=6, borde=0.016)
    if flores:
        pos = [(-0.35, -0.34, 0.55), (0.05, -0.44, 0.62), (0.38, -0.30, 0.48), (-0.18, -0.40, 0.36)]
        for i, (fx, fy, fz) in enumerate(pos):
            L.bola((x + fx * esc, y + fy * esc, fz * esc), 0.095 * esc, flores[i % len(flores)], seg=8, anillos=6, borde=0.008)


def farola(L, x, y, h=4.8, c_poste="#2c3342"):
    """Farola clásica de exterior; de noche el farol se enciende amarillo cálido."""
    L.cilindro((x, y, 0.25), 0.24, 0.50, c_poste, seg=12, r2=0.14, borde=0.016)
    L.cilindro((x, y, h * 0.5), 0.09, h, c_poste, seg=10, r2=0.07, borde=0.014)
    L.toro(0.14, 0.04, c_poste, (x, y, h - 0.45), seg_maj=12, seg_min=6, borde=0.008)
    # brazo corto y linterna arriba
    L.cilindro((x, y, h + 0.18), 0.16, 0.08, c_poste, seg=10, borde=0.010)
    L.bola((x, y, h + 0.46), 0.30, "#ffe58a" if L.noche else "#f4f6f0", (1.0, 1.0, 1.12), seg=14, anillos=10, borde=0.014, luz=True)
    L.cono((x, y, h + 0.86), 0.36, 0.28, c_poste, seg=12, borde=0.012)


def nube(L, x, y, z, esc=1.0):
    c = "#283464" if L.noche else "#fafcff"
    L.bola((x, y, z), 0.95 * esc, c, (1.45, 0.48, 0.78), seg=14, anillos=8, borde=0, brillo=not L.noche, cielo=L.noche)
    L.bola((x - 1.05 * esc, y, z - 0.18 * esc), 0.72 * esc, c, (1.25, 0.48, 0.72), seg=12, anillos=8, borde=0, brillo=not L.noche, cielo=L.noche)
    L.bola((x + 1.08 * esc, y, z - 0.16 * esc), 0.76 * esc, c, (1.25, 0.48, 0.72), seg=12, anillos=8, borde=0, brillo=not L.noche, cielo=L.noche)


def cielo_exterior(L, y=13.5, x_lim=32.0, z_top=24.0):
    """Cielo completo para exteriores (cubre 16:9 y 9:16), con sol o luna/estrellas y nubes."""
    c_alto = "#0e173a" if L.noche else "#6fc2ff"
    c_bajo = "#1f2e62" if L.noche else "#b8e7ff"
    L.plano_y((0, y, z_top * 0.5), x_lim * 2, z_top + 2, c_alto, brillo=True)
    L.plano_y((0, y - 0.08, 3.2), x_lim * 2, 6.8, c_bajo, brillo=True)
    if L.noche:
        L.bola((7.5, y - 0.35, 9.2), 1.45, "#fff4ba", (1, 0.25, 1), seg=14, anillos=8, borde=0, brillo=True, luz=True)
        # estrellas deterministas en un cielo amplio
        est = [
            (-16, 12.2), (-12, 8.8), (-9.5, 13.8), (-6.8, 10.6), (-4.0, 12.9), (-1.5, 9.5),
            (1.2, 13.4), (3.8, 10.2), (6.0, 14.2), (10.5, 11.4), (13.2, 8.9), (16.5, 12.6),
            (-14, 15.8), (-8, 16.5), (-2, 17.2), (4.5, 16.4), (11, 15.6),
        ]
        for ex, ez in est:
            L.bola((ex, y - 0.32, ez), 0.14, "#fff8d6", (1, 0.25, 1), seg=6, anillos=5, borde=0, brillo=True, luz=True)
    else:
        L.bola((7.8, y - 0.35, 9.4), 1.65, "#ffe45e", (1, 0.25, 1), seg=14, anillos=8, borde=0, brillo=True, sombra=False)
    for nx, nz, esc in ((-9.2, 8.6, 1.35), (-1.6, 10.2, 1.15), (4.8, 7.6, 0.95), (12.0, 11.0, 1.25)):
        nube(L, nx, y - 0.28, nz, esc)
