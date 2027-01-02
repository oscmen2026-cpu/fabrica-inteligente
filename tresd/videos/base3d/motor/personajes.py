# El muñeco: cabeza grande, cara que actúa, brazos y piernas de dos partes. TODO lo que se mueve pasa por anima().
import math
import bpy
from mathutils import Vector
from base import bola, caja, tubo, estira

CARAS = {"feliz": dict(ceja=0.05, giro=0.1, ojo=1.0, boca=(0.20, 0.10)), "neutra": dict(ceja=0, giro=0, ojo=1.0, boca=(0.14, 0.03)), "susto": dict(ceja=0.14, giro=0.25, ojo=1.25, boca=(0.15, 0.2)), "enojo": dict(ceja=-0.06, giro=-0.4, ojo=0.8, boca=(0.18, 0.05)), "triste": dict(ceja=0.05, giro=0.45, ojo=0.85, boca=(0.12, 0.05))}
POSES = {"parado": ((-0.75, -0.1, 0.75), (0.75, -0.1, 0.75)), "susto": ((-1.0, -0.3, 2.2), (1.0, -0.3, 2.2)), "señala": ((-0.75, -0.1, 0.75), (1.25, -0.5, 1.6)), "celebra": ((-0.9, -0.2, 2.9), (0.9, -0.2, 2.9))}
MIRA = {"camara": 0, "izq": -0.9, "der": 0.9}


class Personaje:
    def __init__(s, d, dato):
        s.d, s.dato, piel = d, dato, d.get("piel", "#3cc8b4"); bpy.ops.object.empty_add(); s.raiz = bpy.context.object; r = s.raiz
        ropa, pant, cejas = d.get("ropa", "#ffb51f"), d.get("pantalon", "#3a3f6a"), d.get("cejas", "#14524a")
        bpy.ops.object.empty_add(location=(0, 0, 2.5)); s.cuello = bpy.context.object; s.cuello.parent = r; c = s.cuello
        bola((0, 0, 0), 0.8, piel, padre=c); tubo((0, 0, 0.75), (0.14, 0, 1.05), 0.08, piel, padre=c); bola((0, 0, 1.35), 0.48, ropa, (1, 0.8, 1.25), padre=r)
        s.ojos = [bola((x, -0.72, 0.12), 0.2, "#ffffff", (0.9, 0.45, 1.2), 0.025, c) for x in (-0.27, 0.27)]; s.pup = [bola((x, -0.83, 0.12), 0.085, "#140f16", (1, 0.4, 1), 0, c) for x in (-0.25, 0.29)]
        s.cejas = [caja((x, -0.78, 0.45), (0.36, 0.08, 0.08), cejas, 0.02, 0.03, c) for x in (-0.28, 0.28)]; s.boca = bola((0, -0.76, -0.3), 1, "#3a0d18", (0.15, 0.06, 0.05), 0, c)
        s.brazos = [(tubo((0, 0, 0), (0, 0, 1), 0.12, ropa, padre=r), tubo((0, 0, 0), (0, 0, 1), 0.12, ropa, padre=r), bola((0, 0, 0), 0.12, ropa, padre=r), bola((0, 0, 0), 0.16, piel, padre=r)) for _ in (0, 1)]
        for x in (-0.22, 0.22): tubo((x, 0, 1.0), (x, 0, 0.2), 0.15, pant, padre=r); bola((x, -0.1, 0.12), 0.19, "#e8433a", (1, 1.5, 0.7), padre=r)
        s.cabeza = Vector((0, 0, 2.5))

    def anima(s, t, dur, habla, gente):
        D, k = s.dato, min(1, t / 0.25); x0, x1 = D.get("x", 0), D.get("hasta", D.get("x", 0)); q = min(1, t / max(0.3, dur)); x = x0 + (x1 - x0) * q
        s.raiz.location = (x, D.get("y", 0), abs(math.sin(t * 9)) * 0.06 if x0 != x1 else math.sin(t * 2.2) * 0.015); e = D.get("talla", s.d.get("talla", 1)); s.raiz.scale = (e, e, e)
        m = D.get("mira", "camara"); g = MIRA[m] if m in MIRA else (0.9 if gente[m].dato.get("x", 0) > x else -0.9) if m in gente else 0; s.cuello.rotation_euler = (math.sin(t * 2.2) * 0.02, 0, g)
        f = CARAS.get(D.get("cara", "neutra"), CARAS["neutra"])
        for i, l in enumerate((-1, 1)): s.cejas[i].location.z = 0.45 + f["ceja"]; s.cejas[i].rotation_euler.y = l * f["giro"]; s.ojos[i].scale.z = 1.2 * f["ojo"]
        a, b = f["boca"]; s.boca.scale = (a, 0.06, b + habla * 0.08 * abs(math.sin(t * 17)))
        pa, pb = POSES["parado"], POSES.get(D.get("pose", "parado"), POSES["parado"])
        for i, (b1, b2, codo, mano) in enumerate(s.brazos):
            l = (-1, 1)[i]; h, fin = Vector((l * 0.42, 0, 1.65)), Vector(pa[i]).lerp(Vector(pb[i]), k); c = (h + fin) / 2 + Vector((l * 0.14, 0.05, -0.08)); estira(b1, h, c); estira(b2, c, fin); codo.location, mano.location = c, fin
        s.cabeza = Vector((x, D.get("y", 0), 2.5 * e))
