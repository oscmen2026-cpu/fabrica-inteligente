# La cámara.
# tipo: general | dos | medio | primer | bajo | detalle | paneo | golpe | sigue.
# Opciones: «a» (a quién mira), «de» (inicio del paneo), «empuja» (acercamiento suave),
# «golpe» (acercamiento rápido de golpe), «sigue» (seguimiento de quien camina),
# «temblor» (sacudida determinista de cámara, true o fuerza numérica).
import math
from mathutils import Vector, Euler


def _smooth(u):
    u = max(0.0, min(1.0, u))
    return u * u * (3.0 - 2.0 * u)


def _golpe_curva(t, t0=0.14, dur_g=0.26):
    """Curva rápida de acercamiento de golpe con pequeño rebote (overshoot)."""
    if t <= t0:
        return 0.0
    u = (t - t0) / max(0.05, dur_g)
    if u >= 1.0:
        return 1.0
    return 1.0 - math.exp(-7.5 * u) * math.cos(u * 5.2)


def _base_plano(tipo, g, cosas, C, gente=None):
    cab = g.cabeza if g else Vector((0, 0, 2.5))
    esc = getattr(g, "escala_cam", 1.0) if g else 1.0
    if g and g.dato.get("pose") == "tirado" and tipo in ("medio", "primer", "bajo", "golpe"):
        mid = cab.lerp(g.raiz.location + Vector((0, 0, 0.45 * esc)), 0.46)
        return max(7.6 * esc, 6.8), mid + Vector((0, 0, 0.36 * esc))
    if tipo == "general":
        return 12.2, Vector((C.get("x", 0), 0, 2.02))
    if tipo == "dos":
        return 7.9, Vector((C.get("x", 0), 0, 2.0))
    if tipo == "medio":
        return 6.35 * esc, cab - Vector((0, 0, 0.28 * esc))
    if tipo == "primer":
        return 5.95 * esc, cab + Vector((0, 0, 0.14 * esc))
    if tipo == "bajo":
        return 7.15 * esc, cab - Vector((0, 0, 0.16 * esc))
    if tipo == "detalle":
        if cosas and gente and cosas[0].d.get("en") in gente:
            return 3.85, cosas[0].centro + Vector((0, 0, 0.06))
        return 4.15, (cosas[0].centro + Vector((0, 0, 0.08))) if cosas else cab
    if tipo == "golpe":
        return 6.35 * esc, cab + Vector((0, 0, 0.18 * esc))
    if tipo == "sigue":
        return 8.4 * esc, Vector((cab.x, cab.y, 2.25))
    if tipo == "paneo":
        return 9.4 * esc, cab - Vector((0, 0, 0.12 * esc))
    return 11.5, Vector((C.get("x", 0), 0, 2.1))


def pon(cam, C, gente, cosas, t, dur, vertical, fx_temblor=0.0):
    tipo = C.get("tipo", "general")
    q = min(1.0, t / max(0.3, dur))
    a = gente.get(C.get("a")) or next(iter(gente.values()), None)
    d, mira = _base_plano(tipo, a, cosas, C, gente)

    # 1. Paneo de un personaje (de) a otro (a)
    de_id = C.get("de")
    if (tipo == "paneo" or de_id is not None) and de_id in gente and a is not None:
        g_de = gente[de_id]
        base_t = "paneo" if tipo == "paneo" else tipo
        d0, m0 = _base_plano(base_t, g_de, cosas, C, gente)
        d1, m1 = _base_plano(base_t, a, cosas, C, gente)
        # Sostiene bien en ambos extremos y usa transición ágil para no dejar media cara en el borde
        u = _smooth((q - 0.18) / 0.56)
        d = d0 + (d1 - d0) * u
        mira = m0.lerp(m1, u)
        # Al pasar por el medio abre un poquito el plano para encuadrar a ambos con aire
        d += math.sin(u * math.pi) * 2.2
    elif tipo == "paneo" and ("hasta_x" in C or "x" in C):
        x0 = float(C.get("x", -2.0))
        x1 = float(C.get("hasta_x", 2.0))
        u = _smooth((q - 0.10) / 0.80)
        mira.x = x0 + (x1 - x0) * u

    # 2. Seguimiento de alguien que camina o corre
    if tipo == "sigue" or C.get("sigue") or C.get("seguimiento"):
        if a is not None:
            x_ini = a.dato.get("x", a.raiz.location.x)
            x_fin = a.dato.get("hasta", x_ini)
            avance = 0.0 if abs(x_fin - x_ini) < 0.1 else (0.55 if x_fin > x_ini else -0.55)
            mira = Vector((a.raiz.location.x + avance, a.raiz.location.y, mira.z))

    # 3. Acercamiento rápido de golpe (crash zoom)
    lens = 42.0
    if tipo == "golpe" or C.get("golpe") or C.get("acercamiento"):
        k_g = _golpe_curva(t, float(C.get("golpe_t", 0.14)), float(C.get("golpe_dur", 0.26)))
        d *= (1.62 - 0.62 * k_g)
        lens = 36.0 + 16.0 * k_g
    else:
        d *= (1.0 - C.get("empuja", 0.06) * q)

    if vertical:
        d *= 1.5

    if tipo == "bajo":
        z = 0.65
        lado = C.get("lado", 0.22)
    elif tipo == "detalle" and cosas and cosas[0].d.get("en") in gente:
        # Ángulo 3/4 elevado para lucir el objeto y manos sin cortar la barbilla
        z = mira.z + 1.55
        lado = C.get("lado", 0.68)
    else:
        z = mira.z + 0.22
        lado = C.get("lado", 0.22)
    cam.location = Vector((mira.x + lado, mira.y - d, z))
    quat = (mira - cam.location).to_track_quat("-Z", "Y")

    # 4. Temblor determinista (desde camara.temblor o fx "temblor")
    tb = C.get("temblor", False)
    fuerza = (0.14 if tb is True else float(tb)) if tb else 0.0
    fuerza = max(fuerza, float(fx_temblor or 0.0))
    if fuerza > 0.001:
        sx = (math.sin(t * 47.3) * 0.65 + math.sin(t * 89.1 + 1.1) * 0.35) * fuerza
        sz = (math.cos(t * 53.7 + 0.4) * 0.65 + math.sin(t * 97.3 + 2.2) * 0.35) * fuerza
        roll = math.sin(t * 61.5 + 0.7) * fuerza * 0.22
        cam.location.x += sx
        cam.location.z += sz
        quat = quat @ Euler((0.0, 0.0, roll), "XYZ").to_quaternion()

    cam.rotation_euler = quat.to_euler()
    cam.data.lens = lens
