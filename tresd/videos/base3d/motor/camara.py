# La cámara. tipo: general | dos | medio | primer | bajo | detalle. «a» = a quién mira; «empuja» = cuánto se acerca durante el plano.
import math
from mathutils import Vector


def pon(cam, C, gente, cosas, t, dur, vertical):
    tipo, q = C.get("tipo", "general"), min(1, t / max(0.3, dur)); a = gente.get(C.get("a")) or next(iter(gente.values()), None); cab = a.cabeza if a else Vector((0, 0, 2))
    d, mira = {"general": (11, Vector((C.get("x", 0), 0, 2.2))), "dos": (7.5, Vector((C.get("x", 0), 0, 2.0))), "medio": (5.6, cab - Vector((0, 0, 0.5))), "primer": (3.6, cab), "bajo": (5.5, cab), "detalle": (3.0, cosas[0].centro if cosas else cab)}[tipo]
    d *= (1.5 if vertical else 1) * (1 - C.get("empuja", 0.06) * q); z = 0.6 if tipo == "bajo" else mira.z + 0.25; cam.location = Vector((mira.x + 0.25, mira.y - d, z)); cam.rotation_euler = (mira - cam.location).to_track_quat("-Z", "Y").to_euler(); cam.data.lens = 42
