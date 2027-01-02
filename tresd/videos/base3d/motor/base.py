# Piezas básicas: colores, bolas, cajas, tubos y su contorno de tinta. Z es hacia arriba, la cámara mira desde -Y. 1 unidad ≈ 50 cm.
import bpy
from mathutils import Vector

_mat = {}


def limpia():
    cam = bpy.context.scene.camera
    for o in list(bpy.data.objects):
        if o != cam: bpy.data.objects.remove(o, do_unlink=True)
    for m in list(bpy.data.meshes): bpy.data.meshes.remove(m)


def color(h, brillo=True):
    if h in _mat: return _mat[h]
    m = bpy.data.materials.new(h); m.diffuse_color = (*[(int(h[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)], 1); m.roughness = 0.45 if brillo else 0.9
    _mat[h] = m; return m


def contorno(o, g=0.03):
    """borde negro: una cáscara volteada alrededor; funciona porque el motor no dibuja las caras de atrás"""
    o.data.materials.append(color("#140f16", False)); s = o.modifiers.new("tinta", "SOLIDIFY")
    s.thickness, s.offset, s.use_flip_normals, s.material_offset, s.use_rim = -g, -1, True, 1, False


def _listo(o, c, borde, padre):
    o.data.materials.append(color(c)); borde and contorno(o, borde)
    if padre: o.parent = padre
    return o


def bola(p, r, c, e=(1, 1, 1), borde=0.03, padre=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=20, radius=r, location=p); o = bpy.context.object; o.scale = e; bpy.ops.object.shade_smooth(); return _listo(o, c, borde, padre)


def caja(p, t, c, borde=0.025, bisel=0.05, padre=None, giro=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=p, rotation=giro); o = bpy.context.object; o.scale = t; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bisel: b = o.modifiers.new("bisel", "BEVEL"); b.width, b.segments = bisel, 3
    return _listo(o, c, borde, padre)


def tubo(a, b, r, c, borde=0.03, padre=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=r, depth=1, location=(0, 0, 0)); o = bpy.context.object; bpy.ops.object.shade_smooth(); _listo(o, c, borde, padre); return estira(o, a, b)


def estira(o, a, b):
    """acomoda un tubo ya hecho entre dos puntos (para brazos y piernas que se mueven)"""
    a, b = Vector(a), Vector(b); d = b - a; o.location, o.scale.z = (a + b) / 2, max(0.01, d.length); o.rotation_mode = "QUATERNION"; o.rotation_quaternion = d.to_track_quat("Z", "Y"); return o
