# Piezas básicas: colores, bolas, cajas, tubos, cápsulas, casquetes y su contorno de tinta.
# Z es hacia arriba, la cámara mira desde -Y. 1 unidad ≈ 50 cm.
import math
import bpy
import bmesh
from mathutils import Vector

_mat = {}


def limpia():
    cam = bpy.context.scene.camera
    for o in list(bpy.data.objects):
        if o != cam:
            bpy.data.objects.remove(o, do_unlink=True)
    for m in list(bpy.data.meshes):
        bpy.data.meshes.remove(m)


def _clamp(v, a=0.0, b=1.0):
    return a if v < a else b if v > b else v


def _rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4))


def _hex(rgb):
    return "#" + "".join(f"{int(round(_clamp(c) * 255)):02x}" for c in rgb)


def mezcla(h1, h2, t):
    """mezcla lineal entre dos colores hex"""
    a, b = _rgb(h1), _rgb(h2)
    return _hex(tuple(a[i] + (b[i] - a[i]) * t for i in range(3)))


def oscuro(h, f=0.22):
    """oscurece un color hex hacia tinta cálida"""
    return mezcla(h, "#1a1220", f)


def claro(h, f=0.22):
    """aclara un color hex hacia blanco cálido"""
    return mezcla(h, "#fff8f0", f)


def color(h, brillo=True):
    k = (h, bool(brillo))
    if k in _mat:
        return _mat[k]
    m = bpy.data.materials.new(h + ("" if brillo else "_m"))
    m.diffuse_color = (*[c ** 2.2 for c in _rgb(h)], 1.0)
    m.roughness = 0.78 if brillo else 0.96
    _mat[k] = m
    return m


def contorno(o, g=0.03):
    """borde negro: una cáscara volteada alrededor; funciona porque el motor no dibuja las caras de atrás"""
    o.data.materials.append(color("#140f16", False))
    s = o.modifiers.new("tinta", "SOLIDIFY")
    s.thickness = -g
    s.offset = -1
    s.use_flip_normals = True
    s.material_offset = 1
    s.use_rim = False


def _listo(o, c, borde, padre, brillo=True):
    o.data.materials.append(color(c, brillo))
    if borde:
        contorno(o, borde)
    if padre:
        o.parent = padre
    return o


def vacio(nombre="e", p=(0, 0, 0), padre=None):
    """crea un Empty rápido sin bpy.ops (evita refrescos caros de la escena)"""
    o = bpy.data.objects.new(nombre, None)
    bpy.context.collection.objects.link(o)
    o.location = p
    if padre:
        o.parent = padre
    return o


def malla(nombre, bm, c, p=(0, 0, 0), borde=0.025, padre=None, suave=True, brillo=True, giro=(0, 0, 0), recalc=True, sombra=True):
    """crea un objeto desde bmesh con normales hacia afuera y escala (1,1,1) para contorno parejo"""
    if recalc:
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.normal_update()
    me = bpy.data.meshes.new(nombre)
    bm.to_mesh(me)
    bm.free()
    if suave and len(me.polygons) > 0:
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    me.update()
    o = bpy.data.objects.new(nombre, me)
    bpy.context.collection.objects.link(o)
    o.location = p
    o.rotation_euler = giro
    if not sombra:
        o.visible_shadow = False
    return _listo(o, c, borde, padre, brillo)


def bola(p, r, c, e=(1, 1, 1), borde=0.03, padre=None, seg=24, anillos=12, brillo=True, giro=(0, 0, 0), sombra=True):
    """esfera con la escala horneada en la malla para que el contorno negro sea parejo"""
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=anillos, radius=r)
    if e != (1, 1, 1):
        ex, ey, ez = e
        for v in bm.verts:
            v.co.x *= ex
            v.co.y *= ey
            v.co.z *= ez
    return malla("bola", bm, c, p, borde, padre, True, brillo, giro, recalc=False, sombra=sombra)


def esfera_deformada(p, r, c, fn, seg=36, anillos=20, borde=0.028, padre=None, brillo=True, nombre="esf"):
    """esfera moldeada por fn(x, y, z) -> (x, y, z), con escala (1,1,1)"""
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=anillos, radius=r)
    for v in bm.verts:
        v.co = Vector(fn(v.co.x, v.co.y, v.co.z))
    return malla(nombre, bm, c, p, borde, padre, True, brillo)


def caja(p, t, c, borde=0.025, bisel=0.05, padre=None, giro=(0, 0, 0), brillo=True):
    sx, sy, sz = (max(0.004, abs(v)) for v in t)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=bm.verts)
    suave = False
    if bisel and bisel >= 0.012 and min(sx, sy, sz) >= 0.05:
        off = min(bisel, min(sx, sy, sz) * 0.30)
        if off > 0.002:
            bmesh.ops.bevel(
                bm,
                geom=list(bm.edges),
                offset=off,
                segments=2,
                profile=0.5,
                affect="EDGES",
                clamp_overlap=True,
            )
            suave = True
    return malla("caja", bm, c, p, borde, padre, suave, brillo, giro, recalc=suave)


def tubo(a, b, r, c, borde=0.03, padre=None, brillo=True, seg=18):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=seg, radius1=r, radius2=r, depth=1.0)
    o = malla("tubo", bm, c, (0, 0, 0), borde, padre, True, brillo, recalc=False)
    return estira(o, a, b)


def capsula(a, b, r, c, r2=None, seg=14, anillos=4, borde=0.025, padre=None, brillo=True, nombre="cap"):
    """tubo con puntas redondeadas (cápsula cónica opcional) centrado en su origen, largo L en Z"""
    a, b = Vector(a), Vector(b)
    L = max(0.05, (b - a).length)
    r2 = r if r2 is None else r2
    bm = bmesh.new()
    perfiles = []
    polo_inf = bm.verts.new((0, 0, -L * 0.5 - r))
    for j in range(1, anillos):
        th = -math.pi * 0.5 + (math.pi * 0.5) * (j / anillos)
        perfiles.append((math.cos(th) * r, -L * 0.5 + math.sin(th) * r))
    perfiles.append((r, -L * 0.5))
    perfiles.append((r2, L * 0.5))
    for j in range(1, anillos):
        th = (math.pi * 0.5) * (j / anillos)
        perfiles.append((math.cos(th) * r2, L * 0.5 + math.sin(th) * r2))
    polo_sup = bm.verts.new((0, 0, L * 0.5 + r2))

    anillos_v = []
    for rad, zz in perfiles:
        fila = []
        for i in range(seg):
            ang = 2.0 * math.pi * i / seg
            fila.append(bm.verts.new((math.cos(ang) * rad, math.sin(ang) * rad, zz)))
        anillos_v.append(fila)

    for i in range(seg):
        i2 = (i + 1) % seg
        bm.faces.new((polo_inf, anillos_v[0][i2], anillos_v[0][i]))
        bm.faces.new((polo_sup, anillos_v[-1][i], anillos_v[-1][i2]))
    for k in range(len(anillos_v) - 1):
        f0, f1 = anillos_v[k], anillos_v[k + 1]
        for i in range(seg):
            i2 = (i + 1) % seg
            bm.faces.new((f0[i], f0[i2], f1[i2], f1[i]))

    o = malla(nombre, bm, c, (0, 0, 0), borde, padre, True, brillo)
    o["_L0"] = L
    return estira(o, a, b)


def estira(o, a, b):
    """acomoda un tubo o cápsula ya hecho entre dos puntos (para brazos y piernas que se mueven)"""
    a, b = Vector(a), Vector(b)
    d = b - a
    L0 = o.get("_L0", 1.0)
    o.location = (a + b) * 0.5
    o.scale.z = max(0.05, d.length) / max(0.05, L0)
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = d.to_track_quat("Z", "Y")
    return o


def torno(perfiles, c, p=(0, 0, 0), seg=28, borde=0.025, padre=None, brillo=True, nombre="torno", eje="Z", cerrado_z=True):
    """sólido de revolución dado por lista de (radio, altura)"""
    bm = bmesh.new()
    anillos_v = []
    for rad, h in perfiles:
        fila = []
        for i in range(seg):
            ang = 2.0 * math.pi * i / seg
            ca, sa = math.cos(ang), math.sin(ang)
            if eje == "Z":
                fila.append(bm.verts.new((ca * rad, sa * rad, h)))
            elif eje == "Y":
                fila.append(bm.verts.new((ca * rad, h, sa * rad)))
            else:
                fila.append(bm.verts.new((h, ca * rad, sa * rad)))
        anillos_v.append(fila)
    for k in range(len(anillos_v) - 1):
        f0, f1 = anillos_v[k], anillos_v[k + 1]
        for i in range(seg):
            i2 = (i + 1) % seg
            bm.faces.new((f0[i], f0[i2], f1[i2], f1[i]))
    if cerrado_z:
        c0 = bm.verts.new((0, 0, perfiles[0][1]) if eje == "Z" else (0, perfiles[0][1], 0) if eje == "Y" else (perfiles[0][1], 0, 0))
        c1 = bm.verts.new((0, 0, perfiles[-1][1]) if eje == "Z" else (0, perfiles[-1][1], 0) if eje == "Y" else (perfiles[-1][1], 0, 0))
        for i in range(seg):
            i2 = (i + 1) % seg
            bm.faces.new((c0, anillos_v[0][i2], anillos_v[0][i]))
            bm.faces.new((c1, anillos_v[-1][i], anillos_v[-1][i2]))
    return malla(nombre, bm, c, p, borde, padre, True, brillo)


def toro(R, r, c, p=(0, 0, 0), seg_maj=28, seg_min=12, borde=0.02, padre=None, brillo=True, giro=(0, 0, 0), nombre="toro", arco=2 * math.pi, ex=1.0, ey=1.0):
    """aro (toro completo o arco) en el plano XY, con escala horneada"""
    cerrado = abs(arco - 2 * math.pi) < 1e-4
    n_maj = seg_maj if cerrado else seg_maj + 1
    bm = bmesh.new()
    anillos_v = []
    for i in range(n_maj):
        th = (2 * math.pi * i / seg_maj) if cerrado else (-arco * 0.5 + arco * i / seg_maj)
        ct, st = math.cos(th), math.sin(th)
        fila = []
        for j in range(seg_min):
            ph = 2 * math.pi * j / seg_min
            cp, sp = math.cos(ph), math.sin(ph)
            rad = R + r * cp
            fila.append(bm.verts.new((ct * rad * ex, st * rad * ey, r * sp)))
        anillos_v.append(fila)
    lim = seg_maj
    for i in range(lim):
        f0 = anillos_v[i]
        f1 = anillos_v[(i + 1) % seg_maj] if cerrado else anillos_v[i + 1]
        for j in range(seg_min):
            j2 = (j + 1) % seg_min
            bm.faces.new((f0[j], f1[j], f1[j2], f0[j2]))
    if not cerrado:
        bm.faces.new(list(reversed(anillos_v[0])))
        bm.faces.new(anillos_v[-1])
    return malla(nombre, bm, c, p, borde, padre, True, brillo, giro)


def tubo_curvo(pts, radios, c, seg=14, borde=0.022, padre=None, brillo=True, nombre="curva", tapas=True, escala_y=1.0, escala_z=1.0):
    """tubo suave siguiendo una lista de puntos 3D y radios"""
    P = [Vector(q) for q in pts]
    n = len(P)
    bm = bmesh.new()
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
            side = up.cross(tan).normalized()
        else:
            up = (prev_n - tan * prev_n.dot(tan))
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
            fila.append(bm.verts.new(pt + off))
        anillos_v.append(fila)
    for i in range(n - 1):
        f0, f1 = anillos_v[i], anillos_v[i + 1]
        for j in range(seg):
            j2 = (j + 1) % seg
            bm.faces.new((f0[j], f0[j2], f1[j2], f1[j]))
    if tapas:
        bm.faces.new(list(reversed(anillos_v[0])))
        bm.faces.new(anillos_v[-1])
    return malla(nombre, bm, c, (0, 0, 0), borde, padre, True, brillo)


def casquete_parpado(r_in, r_out, u_min, u_max, psi_max, c, seg_u=12, seg_p=18, borde=0.013, padre=None, brillo=True, nombre="parpado"):
    """casquete esférico sólido con bisagra en el eje X para párpados que nunca atraviesan el ojo.
    u=0 es el borde frontal en (0, -r, 0); u>0 sube hacia +Z y atrás; u<0 baja hacia -Z y atrás."""
    bm = bmesh.new()
    ext = []
    inte = []
    for iu in range(seg_u + 1):
        u = u_min + (u_max - u_min) * (iu / seg_u)
        cu, su = math.cos(u), math.sin(u)
        fe, fi = [], []
        for ip in range(seg_p + 1):
            psi = -psi_max + 2.0 * psi_max * (ip / seg_p)
            sp, cp = math.sin(psi), math.cos(psi)
            fe.append(bm.verts.new((r_out * sp, -r_out * cp * cu, r_out * cp * su)))
            fi.append(bm.verts.new((r_in * sp, -r_in * cp * cu, r_in * cp * su)))
        ext.append(fe)
        inte.append(fi)
    for iu in range(seg_u):
        for ip in range(seg_p):
            bm.faces.new((ext[iu][ip], ext[iu][ip + 1], ext[iu + 1][ip + 1], ext[iu + 1][ip]))
            bm.faces.new((inte[iu][ip], inte[iu + 1][ip], inte[iu + 1][ip + 1], inte[iu][ip + 1]))
    for ip in range(seg_p):
        bm.faces.new((ext[0][ip], inte[0][ip], inte[0][ip + 1], ext[0][ip + 1]))
        bm.faces.new((ext[-1][ip], ext[-1][ip + 1], inte[-1][ip + 1], inte[-1][ip]))
    for iu in range(seg_u):
        bm.faces.new((ext[iu][0], ext[iu + 1][0], inte[iu + 1][0], inte[iu][0]))
        bm.faces.new((ext[iu][-1], inte[iu][-1], inte[iu + 1][-1], ext[iu + 1][-1]))
    return malla(nombre, bm, c, (0, 0, 0), borde, padre, True, brillo)


def casquete_ojo(r_in, r_out, ang_max, c, seg_r=5, seg_a=24, borde=0.0, padre=None, brillo=True, nombre="iris"):
    """casquete circular concéntrico con la esfera del ojo, mirando hacia -Y (sin Z-fighting ni recortes)."""
    bm = bmesh.new()
    pe = bm.verts.new((0.0, -r_out, 0.0))
    pi = bm.verts.new((0.0, -r_in, 0.0))
    ext, inte = [], []
    for ir in range(1, seg_r + 1):
        th = ang_max * (ir / seg_r)
        st, ct = math.sin(th), math.cos(th)
        fe, fi = [], []
        for ia in range(seg_a):
            ph = 2.0 * math.pi * ia / seg_a
            cp, sp = math.cos(ph), math.sin(ph)
            fe.append(bm.verts.new((r_out * st * cp, -r_out * ct, r_out * st * sp)))
            fi.append(bm.verts.new((r_in * st * cp, -r_in * ct, r_in * st * sp)))
        ext.append(fe)
        inte.append(fi)
    for ia in range(seg_a):
        ia2 = (ia + 1) % seg_a
        bm.faces.new((pe, ext[0][ia], ext[0][ia2]))
        bm.faces.new((pi, inte[0][ia2], inte[0][ia]))
    for ir in range(seg_r - 1):
        for ia in range(seg_a):
            ia2 = (ia + 1) % seg_a
            bm.faces.new((ext[ir][ia], ext[ir + 1][ia], ext[ir + 1][ia2], ext[ir][ia2]))
            bm.faces.new((inte[ir][ia], inte[ir][ia2], inte[ir + 1][ia2], inte[ir + 1][ia]))
    for ia in range(seg_a):
        ia2 = (ia + 1) % seg_a
        bm.faces.new((ext[-1][ia], inte[-1][ia], inte[-1][ia2], ext[-1][ia2]))
    return malla(nombre, bm, c, (0, 0, 0), borde, padre, True, brillo)
