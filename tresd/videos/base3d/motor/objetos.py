# Objetos sueltos. Cada uno se arma en el origen; anima() los mueve de (x,y,z) a «hasta», o los pone en la mano de alguien con «en».
import bpy
from mathutils import Vector
from base import bola, caja, tubo


def pizza(r): caja((0, 0, 0), (1.3, 1.1, 0.16), "#fff3dc", padre=r); caja((0, 0, 0.1), (1.2, 1.0, 0.05), "#e8433a", padre=r)
def taza(r): tubo((0, 0, -0.18), (0, 0, 0.18), 0.17, "#e8433a", padre=r); bola((0.22, 0, 0), 0.09, "#e8433a", padre=r)


OBJETOS = {"pizza": pizza, "taza": taza}


class Objeto:
    def __init__(s, d): s.d = d; bpy.ops.object.empty_add(); s.raiz = bpy.context.object; OBJETOS[d["k"]](s.raiz); s.raiz.scale = (d.get("talla", 1),) * 3; s.centro = Vector()

    def anima(s, t, dur, gente):
        D = s.d
        if D.get("en") in gente: g = gente[D["en"]]; s.centro = g.raiz.location + g.brazos[1][3].location * g.raiz.scale.x + Vector((0, -0.15, 0.15))
        else: a = Vector((D.get("x", 0), D.get("y", 0), D.get("z", 1))); b = Vector(D.get("hasta", a)); q = min(1, t / max(0.3, dur)); s.centro = a.lerp(b, q * q * (3 - 2 * q))
        s.raiz.location = s.centro; s.raiz.rotation_euler.z = t * D.get("gira", 0)
