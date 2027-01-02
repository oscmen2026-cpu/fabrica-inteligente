# MOTOR 3D DE ENREDOS 3D. Lo usa GitHub así:
#   blender -b --python-exit-code 1 --python motor.py -- escena.json voz.tiempos.json SALIDA "0-499"      (o "12,40,88")
# Dibuja los cuadros pedidos (12 por segundo) en SALIDA/00012.jpg. Toda la historia viene en escena.json (ver LEEME.md).
import json, math, os, sys, time
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
import bpy
import base, personajes, lugares, objetos, camara, multitud, efectos
import planos as P

FPS = 12


def prepara(vertical):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    S = bpy.context.scene
    S.render.engine = "BLENDER_WORKBENCH"  # el único motor rápido sin tarjeta de video (2.4 s por cuadro): no lo cambies
    d = S.display.shading
    d.light, d.color_type, d.show_shadows, d.shadow_intensity = "STUDIO", "MATERIAL", True, 0.18
    d.show_cavity, d.show_specular_highlight, d.show_backface_culling = False, False, True
    S.display.render_aa, S.display.light_direction = "5", (-0.32, 0.72, 0.62)
    S.view_settings.view_transform, S.view_settings.exposure = "Standard", 0.92
    S.render.resolution_x, S.render.resolution_y = (1080, 1920) if vertical else (1920, 1080)
    S.render.image_settings.file_format, S.render.image_settings.quality = "JPEG", 92
    bpy.ops.object.camera_add(); S.camera = bpy.context.object
    return S


def main():
    escena, tiempos, sale, pedido = sys.argv[sys.argv.index("--") + 1:][:4]
    E, T = json.load(open(escena, encoding="utf-8")), json.load(open(tiempos, encoding="utf-8"))
    S = prepara(E.get("vertical", False)); os.makedirs(sale, exist_ok=True)
    L = P.resuelve(E, T)
    cuadros = [int(x) for x in pedido.split(",")] if "-" not in pedido else list(range(int(pedido.split("-")[0]), int(pedido.split("-")[1]) + 1))
    armado = None
    crowd = None
    fx_list = []
    fx_tb = 0.0
    for c in cuadros:
        t, a = c / FPS, time.time()
        i = max(k for k, p in enumerate(L) if p["ini"] <= t + 1e-6)
        if i != armado:
            base.limpia(); vivo = lugares.arma(L[i]["lugar"], noche=bool(L[i].get("noche", False)))
            gente = {x["q"]: personajes.Personaje(E["personajes"][x["q"]], x) for x in L[i].get("actores", [])}
            cosas = [objetos.Objeto(o) for o in L[i].get("objetos", [])]
            crowd = multitud.Multitud(L[i]["multitud"], semilla=i) if L[i].get("multitud") else None
            fx_list = efectos.arma(L[i].get("fx", []), semilla=i)
            fx_tb = efectos.fuerza_temblor(L[i].get("fx", []))
            armado = i
        tl, dur = t - L[i]["ini"], L[i]["fin"] - L[i]["ini"]
        for g in gente.values(): g.anima(tl, dur, P.hablando(T, t) if g.dato.get("habla") else 0.0, gente)
        for o in cosas: o.anima(tl, dur, gente)
        if crowd is not None: crowd.anima(tl, dur)
        for fx in fx_list: fx.anima(tl, dur, gente)
        camara.pon(S.camera, L[i].get("camara", {}), gente, cosas, tl, dur, E.get("vertical", False), fx_temblor=fx_tb)
        S.render.filepath = os.path.join(sale, f"{c:05d}.jpg"); bpy.ops.render.render(write_still=True)
        print(f"CUADRO {c} {time.time() - a:.1f}s", flush=True)


main()
