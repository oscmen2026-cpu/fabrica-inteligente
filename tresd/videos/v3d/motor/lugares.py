# Los 10 lugares de Enredos 3D con paleta propia, detalle y profundidad.
# Los personajes se paran en y=0, x entre -4 y 4 (zona libre de obstáculos).
# Cada plano puede llevar "noche": true para activar iluminación nocturna por color.
import math
from base import oscuro, claro
from lugares_piezas import (
    Lote,
    piso_duela, piso_mosaico, piso_franjas, cuarto_caja,
    azulejos_banda, ladrillos_panel, alfombra,
    ventana, puerta, planta_maceta, lampara_colgante, lampara_mesa,
    reloj_pared, cuadro_geo, libros_fila, silla,
    guirnalda_luces, banderines, arbol, arbusto, farola, nube, cielo_exterior,
)

NOCHE = False


# ==================== 1. CUARTO ====================
def cuarto():
    L = Lote(NOCHE)
    piso_duela(L, "#c98b58", "#b47442", ancho_tabla=1.0)
    cuarto_caja(L, "#ffcea8", c_franja="#ffbc8a", c_zocalo="#fff3e3", c_techo="#fff8f0", ancho_franja=0.52, paso_franja=1.15)
    alfombra(L, 0.2, 1.5, 6.0, 2.7, "#3a72c9", "#69a2e8", "#ffe08a")

    # ventana con cortinas y paisaje de jardín
    ventana(L, 0.65, 4.35, 3.2, 2.6, tema="jardin", cortinas=("#4a7fd1", 0.35))
    # puerta lateral en el extremo izquierdo
    puerta(L, -8.8, w=1.6, h=3.6, c_hoja="#8e5836")

    # cama acogedora a la derecha (x=3.15..6.45, y=1.65..4.10)
    cx, cy = 4.8, 2.90
    L.caja((cx, cy + 1.08, 1.25), (3.35, 0.22, 2.50), "#8a4e2e", borde=0.020, bisel=0.04)  # cabecera
    for bx in (-1.35, -0.68, 0.0, 0.68, 1.35):
        L.caja((cx + bx, cy + 0.96, 1.48), (0.14, 0.08, 1.45), "#a8643c", borde=0.010, bisel=0.015)
    L.caja((cx, cy - 1.15, 0.72), (3.35, 0.20, 1.15), "#8a4e2e", borde=0.020, bisel=0.04)  # piecera
    for sx in (-1.52, 1.52):
        for sy in (-1.10, 1.05):
            L.cilindro((cx + sx, cy + sy, 0.20), 0.11, 0.42, "#6e3b22", seg=10, borde=0.012)
    L.caja((cx, cy - 0.02, 0.50), (3.22, 2.28, 0.34), "#8a4e2e", borde=0.018, bisel=0.03)  # base
    L.caja((cx, cy - 0.02, 0.88), (3.06, 2.16, 0.48), "#fff8ee", borde=0.018, bisel=0.08)  # colchón
    L.caja((cx, cy - 0.34, 0.94), (3.12, 1.58, 0.46), "#3a72d0", borde=0.018, bisel=0.08)  # colcha
    L.caja((cx, cy - 0.42, 1.18), (3.08, 0.42, 0.09), "#ffc445", borde=0.012, bisel=0.02)  # manta pie
    L.caja((cx, cy + 0.44, 1.16), (3.10, 0.36, 0.10), "#f4f6fc", borde=0.012, bisel=0.03)  # sábana doblada
    for px in (-0.75, 0.75):
        L.bola((cx + px, cy + 0.76, 1.24), 0.48, "#fffaf2", (1.28, 0.74, 0.48), seg=12, anillos=8, borde=0.015)
    L.bola((cx, cy + 0.50, 1.32), 0.26, "#f26b5b", (1.2, 0.68, 0.78), seg=10, anillos=6, borde=0.012)  # cojín coral
    # guirnalda de lucecitas sobre la cabecera
    guirnalda_luces(L, (3.1, 4.02, 3.05), (6.5, 4.02, 3.05), n=8, col_caida=0.35)

    # buró entre cama y escritorio
    bx, by = 2.05, 3.55
    for sx in (-0.42, 0.42):
        for sy in (-0.34, 0.34):
            L.cilindro((bx + sx, by + sy, 0.12), 0.055, 0.24, "#6e3b22", seg=8, borde=0.008)
    L.caja((bx, by, 0.68), (1.06, 0.86, 0.90), "#a8673e", borde=0.018, bisel=0.03)
    L.caja((bx, by, 1.15), (1.14, 0.92, 0.08), "#c27d4e", borde=0.015, bisel=0.02)
    for cz in (0.48, 0.86):
        L.caja((bx, by - 0.43, cz), (0.86, 0.05, 0.30), "#c88656", borde=0.010, bisel=0.015)
        L.bola((bx, by - 0.48, cz), 0.055, "#f0c24b", seg=8, anillos=6, borde=0.008)
    lampara_mesa(L, bx - 0.20, by + 0.06, 1.19, esc=0.92, c_base="#e86252", c_pant="#fff2d2")
    # despertador retro
    L.cilindro((bx + 0.28, by - 0.14, 1.38), 0.18, 0.12, "#3cc8b4", seg=12, borde=0.012, giro=(math.pi * 0.5, 0, 0))
    L.cilindro((bx + 0.28, by - 0.21, 1.38), 0.14, 0.02, "#fffdf5", seg=12, borde=0, giro=(math.pi * 0.5, 0, 0), sombra=False)
    for s in (-1, 1):
        L.bola((bx + 0.28 + s * 0.14, by - 0.14, 1.56), 0.075, "#f0c24b", seg=8, anillos=6, borde=0.009)

    # escritorio a la izquierda
    ex, ey = -2.65, 3.45
    L.caja((ex, ey, 1.48), (2.55, 1.18, 0.12), "#d6a06c", borde=0.018, bisel=0.025)
    L.caja((ex - 0.92, ey, 0.72), (0.64, 1.08, 1.42), "#9c5f38", borde=0.016, bisel=0.025)
    for cz in (0.36, 0.76, 1.14):
        L.caja((ex - 0.92, ey - 0.55, cz), (0.50, 0.05, 0.28), "#be7b4e", borde=0.009, bisel=0.012)
        L.bola((ex - 0.92, ey - 0.60, cz), 0.042, "#f0c24b", seg=8, anillos=6, borde=0.007)
    for sy in (-0.48, 0.48):
        L.caja((ex + 1.14, ey + sy, 0.72), (0.12, 0.12, 1.42), "#7a4728", borde=0.012)
    # libreta, lapicero y lámpara articulada sobre el escritorio
    L.caja((ex + 0.15, ey - 0.12, 1.57), (0.68, 0.50, 0.07), "#ffcf4d", borde=0.010, bisel=0.015, giro=(0, 0, 0.12))
    L.cilindro((ex + 0.72, ey + 0.14, 1.72), 0.12, 0.34, "#4aa68a", seg=12, borde=0.010)
    for i, lc in enumerate(("#e84b44", "#3a72d0", "#ffbd38")):
        L.tubo((ex + 0.70 + (i - 1) * 0.05, ey + 0.14, 1.80), (ex + 0.72 + (i - 1) * 0.08, ey + 0.10, 2.08), 0.025, lc, seg=8, borde=0.006)
    # lámpara de escritorio articulada
    L.cilindro((ex - 0.90, ey + 0.16, 1.58), 0.18, 0.08, "#3a455a", seg=12, borde=0.010)
    L.tubo((ex - 0.90, ey + 0.16, 1.62), (ex - 1.05, ey + 0.18, 2.15), 0.032, "#3a455a", seg=8, borde=0.008)
    L.tubo((ex - 1.05, ey + 0.18, 2.15), (ex - 0.62, ey + 0.05, 2.38), 0.030, "#3a455a", seg=8, borde=0.008)
    L.cilindro((ex - 0.56, ey + 0.02, 2.28), 0.22, 0.24, "#f0c24b", seg=14, r2=0.08, borde=0.012, giro=(0.2, 0.45, 0), luz=NOCHE)
    L.bola((ex - 0.52, ey - 0.02, 2.18), 0.09, "#ffe99e", seg=10, anillos=6, borde=0, luz=True)
    # silla frente al escritorio (no estorba el centro)
    silla(L, ex + 0.25, ey - 0.95, c_mad="#8d5230", c_cojin="#ff885c", giro_z=2.85, esc=0.95)

    # librero alto abierto a la izquierda (hueco real para ver libros y objetos)
    lx, ly = -5.85, 3.60
    L.caja((lx, ly + 0.39, 2.15), (2.55, 0.14, 4.30), "#62351b", borde=0.018, bisel=0.02, brillo=False)
    for s in (-1, 1):
        L.caja((lx + s * 1.195, ly, 2.15), (0.16, 0.92, 4.30), "#8a502d", borde=0.020, bisel=0.025)
    L.caja((lx, ly - 0.03, 4.24), (2.68, 1.00, 0.18), "#9e5f36", borde=0.020, bisel=0.03)
    L.caja((lx, ly, 0.16), (2.55, 0.92, 0.32), "#7a4424", borde=0.016, bisel=0.02)
    for rz in (0.35, 1.32, 2.28, 3.24):
        L.caja((lx, ly - 0.02, rz), (2.26, 0.84, 0.11), "#ab6b42", borde=0.012)
    libros_fila(L, lx - 1.02, ly - 0.06, 0.41, n=6, esc=1.05)
    libros_fila(L, lx - 0.98, ly - 0.06, 1.38, n=5, esc=0.98, colores=("#ffc445", "#4aa666", "#e85d52", "#3a72d0", "#b87ae8"))
    libros_fila(L, lx - 1.00, ly - 0.06, 2.34, n=4, esc=0.95)
    # globo terráqueo sobre repisa
    L.cilindro((lx + 0.56, ly - 0.06, 2.40), 0.18, 0.10, "#d9a950", seg=10, borde=0.010)
    L.bola((lx + 0.56, ly - 0.06, 2.74), 0.27, "#4ba3e0", seg=12, anillos=8, borde=0.013)
    L.bola((lx + 0.48, ly - 0.28, 2.78), 0.10, "#52b862", (1.2, 0.35, 0.9), seg=8, anillos=6, borde=0, sombra=False)
    # caja organizadora y trofeo sencillo en repisa superior
    L.caja((lx - 0.58, ly - 0.06, 3.55), (0.72, 0.58, 0.50), "#ff9e58", borde=0.012, bisel=0.03)
    L.bola((lx + 0.48, ly - 0.06, 3.54), 0.24, "#52b862", seg=10, anillos=6, borde=0.012)  # pelota

    # cuadros geométricos y reloj
    cuadro_geo(L, -2.5, 4.15, 1.55, 1.15, tema="montana", c_marco="#7d4a2a")
    cuadro_geo(L, 4.8, 4.65, 1.50, 1.12, tema="cohete", c_marco="#3a527a")
    reloj_pared(L, -2.5, 6.05, r=0.50, c_aro="#3a72d0")
    # tablón de corcho con notitas de colores (sin texto)
    L.caja((2.2, 4.13, 3.15), (1.35, 0.08, 1.00), "#8a502d", borde=0.014, bisel=0.015, sombra=False)
    L.plano_y((2.2, 4.08, 3.15), 1.18, 0.82, "#d4a068", brillo=False)
    for dx, dz, nc in ((-0.32, 0.16, "#ffe47a"), (0.12, 0.18, "#8ce0ff"), (0.34, -0.16, "#ff9ec2"), (-0.18, -0.18, "#b0f0a0")):
        L.plano_y((2.2 + dx, 4.05, 3.15 + dz), 0.28, 0.28, nc)

    # baúl de juguetes y planta grande a la derecha
    L.caja((7.95, 3.35, 0.58), (1.90, 1.05, 1.10), "#f26b5b", borde=0.018, bisel=0.05)
    L.caja((7.95, 3.35, 1.18), (2.02, 1.14, 0.18), "#ffc445", borde=0.015, bisel=0.04)
    L.caja((7.95, 2.81, 0.90), (0.38, 0.06, 0.16), "#f0c24b", borde=0.008)
    planta_maceta(L, 8.2, 1.85, esc=1.18, c_mac="#d4724a", c_hoja="#48a862")

    # repisa flotante con macetita
    L.caja((-4.4, 3.85, 5.10), (1.8, 0.55, 0.12), "#c28050", borde=0.012, bisel=0.02)
    planta_maceta(L, -4.8, 3.85, esc=0.45, c_mac="#f4f1ea", c_hoja="#52b862", tipo="cactus", z0=5.16)
    L.bola((-4.0, 3.85, 5.42), 0.24, "#ff6f61", seg=12, anillos=8, borde=0.012)

    # lámpara colgante alta (luce en 16:9 y 9:16)
    lampara_colgante(L, 0.2, 1.2, 8.4, 1.75, c_pant="#ffc445", r=0.68)
    banderines(L, (-9.8, 3.9, 6.8), (9.8, 3.9, 6.8), n=12, col_caida=0.55, colores=("#3cc8b4", "#ffc445", "#f26b5b", "#4a7fd1"))
    return L.termina()


# ==================== 2. SALA ====================
def sala():
    L = Lote(NOCHE)
    piso_duela(L, "#c4905c", "#ab7744", ancho_tabla=1.05)
    cuarto_caja(L, "#cde0d2", c_franja="#bdd4c4", c_zocalo="#f6f0e4", c_techo="#faf6ee", c_lambrin="#f4ede0", h_lambrin=2.15, ancho_franja=0.60, paso_franja=1.4)
    # vigas de madera en techo (visible en 9:16)
    for vx in (-6.5, 0.0, 6.5):
        L.caja((vx, -2.5, 8.20), (0.48, 16.0, 0.36), "#7a4c2d", borde=0.016, bisel=0.03)
    alfombra(L, 0.0, 1.55, 7.6, 3.2, "#3aa39b", "#f4ecd8", "#e0654a")

    # sofá de 3 plazas centrado atrás
    sx, sy = 0.0, 3.10
    for fx in (-2.15, -0.7, 0.7, 2.15):
        for fy in (-0.75, 0.75):
            L.cilindro((sx + fx, sy + fy, 0.14), 0.09, 0.28, "#6a4024", seg=10, borde=0.010)
    L.caja((sx, sy, 0.46), (4.85, 1.85, 0.40), "#c8523c", borde=0.020, bisel=0.06)
    L.caja((sx, sy + 0.68, 1.32), (4.85, 0.50, 1.48), "#d95d46", borde=0.020, bisel=0.09)
    for ax in (-2.28, 2.28):
        L.caja((sx + ax, sy - 0.05, 1.00), (0.48, 1.88, 0.92), "#e0654a", borde=0.020, bisel=0.10)
    for ci in (-1.38, 0.0, 1.38):
        L.caja((sx + ci, sy - 0.06, 0.80), (1.36, 1.48, 0.34), "#e87056", borde=0.016, bisel=0.09)
        L.caja((sx + ci, sy + 0.46, 1.48), (1.34, 0.36, 0.96), "#ea775d", borde=0.016, bisel=0.09)
    # cojines decorativos y manta doblada
    for cx_o, col, gi in ((-1.78, "#ffc445", 0.25), (1.78, "#4b80c9", -0.25), (-1.22, "#f6f0e4", 0.15), (1.22, "#3aa39b", -0.18)):
        L.bola((sx + cx_o, sy + 0.18, 1.24), 0.38, col, (1.05, 0.48, 0.96), seg=14, anillos=8, borde=0.014, giro=(0.15, gi, 0))
    L.caja((sx + 1.48, sy - 0.66, 0.98), (0.85, 0.42, 0.12), "#ffc445", borde=0.010, bisel=0.03)

    # mesas auxiliares a ambos lados del sofá
    for lx in (-3.25, 3.25):
        for dx in (-0.38, 0.38):
            for dy in (-0.38, 0.38):
                L.tubo((lx + dx, sy + dy, 0.0), (lx + dx, sy + dy, 1.05), 0.055, "#6e4226", seg=10, borde=0.010)
        L.caja((lx, sy, 1.08), (1.08, 1.08, 0.12), "#8c5734", borde=0.016, bisel=0.025)
    # tetera y 2 tacitas en la izquierda
    L.bola((-3.25, sy, 1.34), 0.22, "#f4f1ea", (1.05, 1.05, 0.82), seg=14, anillos=10, borde=0.012)
    L.bola((-3.25, sy, 1.56), 0.07, "#e0654a", seg=10, anillos=6, borde=0.008)
    L.cilindro((-3.00, sy - 0.28, 1.22), 0.08, 0.14, "#3aa39b", seg=10, borde=0.008)
    L.cilindro((-3.48, sy - 0.26, 1.22), 0.08, 0.14, "#ffc445", seg=10, borde=0.008)
    # lámpara cerámica en la derecha
    lampara_mesa(L, 3.25, sy + 0.06, 1.14, esc=1.08, c_base="#3aa39b", c_pant="#fff1cf")

    # lámpara de pie arqueada junto al sofá
    L.cilindro((-4.45, 3.25, 0.10), 0.36, 0.16, "#2c3342", seg=16, borde=0.014)
    L.tubo((-4.45, 3.25, 0.16), (-4.45, 3.25, 3.45), 0.06, "#2c3342", seg=10, borde=0.010)
    L.tubo((-4.45, 3.25, 3.45), (-3.55, 2.85, 3.92), 0.05, "#2c3342", seg=10, borde=0.010)
    L.cilindro((-3.45, 2.80, 3.72), 0.48, 0.50, "#ffecaa" if NOCHE else "#fff2d4", seg=18, r2=0.32, borde=0.016, luz=True)

    # chimenea de ladrillo a la izquierda (ladrillos al frente, ducto y hogar bien definidos)
    fx, fy = -6.7, 3.70
    L.caja((fx, fy - 0.32, 0.12), (3.55, 1.50, 0.24), "#7a4c2d", borde=0.018, bisel=0.03)  # base hogar
    L.caja((fx, fy, 1.40), (3.15, 1.05, 2.48), "#bd6042", borde=0.022, bisel=0.04)
    ladrillos_panel(L, fx - 1.52, fx + 1.52, 0.26, 2.60, fy - 0.532, "#9c4d35", "#bf6244", "#cf7552")
    L.caja((fx, fy + 0.06, 5.60), (1.85, 0.92, 5.60), "#b55a3e", borde=0.020, bisel=0.03)  # ducto
    ladrillos_panel(L, fx - 0.88, fx + 0.88, 2.90, 8.20, fy - 0.408, "#9c4d35", "#bf6244", "#cf7552")
    L.caja((fx, fy - 0.10, 2.74), (3.65, 1.32, 0.24), "#7a4c2d", borde=0.018, bisel=0.04)  # repisa
    # hueco oscuro + marco de piedra + leños + fuego brillante
    L.caja((fx, fy - 0.57, 1.00), (1.76, 0.12, 1.46), "#221a20", borde=0.016, bisel=0.02)
    L.caja((fx, fy - 0.60, 1.76), (2.02, 0.18, 0.18), "#8f5438", borde=0.012, bisel=0.02)
    for sx_p in (-0.94, 0.94):
        L.caja((fx + sx_p, fy - 0.60, 0.98), (0.18, 0.18, 1.42), "#8f5438", borde=0.012, bisel=0.02)
    L.tubo((fx - 0.52, fy - 0.67, 0.38), (fx + 0.52, fy - 0.67, 0.38), 0.12, "#5c341f", seg=10, borde=0.010)
    L.tubo((fx - 0.40, fy - 0.72, 0.46), (fx + 0.38, fy - 0.64, 0.58), 0.10, "#4a2818", seg=10, borde=0.008)
    L.bola((fx, fy - 0.72, 0.74), 0.26, "#ff8b2c", (1.25, 0.45, 1.45), seg=12, anillos=8, borde=0, luz=True)
    L.bola((fx, fy - 0.76, 0.66), 0.16, "#ffe066", (1.1, 0.4, 1.35), seg=10, anillos=6, borde=0, luz=True)
    # reloj en el ducto, candelabro y cuadrito junto a la chimenea
    reloj_pared(L, fx, 4.95, y_pared=fy - 0.41, r=0.56, c_aro="#7a4c2d")
    cuadro_geo(L, fx - 1.25, 3.45, 0.72, 0.60, y_pared=4.18, tema="sol", c_marco="#d9a950")
    L.cilindro((fx + 1.05, fy - 0.10, 3.08), 0.12, 0.42, "#d9a950", seg=12, borde=0.010)
    L.bola((fx + 1.05, fy - 0.10, 3.38), 0.08, "#ffe275", seg=10, anillos=6, borde=0, luz=True)

    # gran ventanal panorámico a la derecha
    ventana(L, 6.2, 4.15, 3.7, 3.4, tema="jardin", cortinas=("#3aa39b", 1.75))

    # tríptico moderno sobre el sofá
    cuadro_geo(L, -1.75, 4.15, 1.25, 1.55, tema="montana", c_marco="#7a4c2d")
    cuadro_geo(L, 0.0, 4.15, 1.40, 1.75, tema="abstracto", c_marco="#7a4c2d")
    cuadro_geo(L, 1.75, 4.15, 1.25, 1.55, tema="sol", c_marco="#7a4c2d")

    # cesta de mimbre con manta + puf redondo
    L.cilindro((4.45, 2.55, 0.38), 0.44, 0.72, "#c99658", seg=16, r2=0.52, borde=0.016)
    L.bola((4.45, 2.55, 0.78), 0.36, "#f4ecd8", (1.1, 0.9, 0.65), seg=12, anillos=8, borde=0.012)
    L.bola((-4.45, 2.10, 0.42), 0.68, "#ffc445", (1.08, 1.08, 0.66), seg=18, anillos=10, borde=0.018)  # puf

    # plantas laterales altas
    planta_maceta(L, 8.6, 2.40, esc=1.35, c_mac="#f4f1ea", c_hoja="#429e58", tipo="palma")
    planta_maceta(L, -8.8, 2.55, esc=1.12, c_mac="#c96b45", c_hoja="#4aa866", tipo="cactus")

    # lámpara colgante tipo globo triple (candelabro moderno)
    L.cilindro((0.0, 1.8, 8.22), 0.24, 0.14, "#d9a950", seg=14, borde=0.012)
    L.tubo((0.0, 1.8, 8.18), (0.0, 1.8, 6.75), 0.045, "#2c3342", seg=10, borde=0.008)
    L.tubo((-1.35, 1.8, 6.75), (1.35, 1.8, 6.75), 0.04, "#d9a950", seg=10, borde=0.008)
    for gx in (-1.30, 0.0, 1.30):
        L.bola((gx, 1.8, 6.45), 0.30, "#fff2c2" if NOCHE else "#fffdf5", seg=16, anillos=10, borde=0.012, luz=True)
    return L.termina()


# ==================== 3. COCINA ====================
def cocina():
    L = Lote(NOCHE)
    piso_mosaico(L, "#f4efe4", "#3d8b8c", tam=1.30, brillo=True)
    cuarto_caja(L, "#fff2d9", c_zocalo="#e8e2d6", c_techo="#fffaf0", brillo_pared=False)
    azulejos_banda(L, -4.4, 7.6, 1.68, 3.32, 4.2, "#8cd6d0", "#f6f8f6", tam=0.42)
    alfombra(L, 1.8, 2.35, 2.6, 0.92, "#e44c44", "#ffcf4d", z=0.014)

    # refrigerador retro redondeado a la izquierda
    rx, ry = -5.75, 3.35
    L.caja((rx, ry, 2.08), (2.05, 1.55, 4.10), "#78cdd1", borde=0.024, bisel=0.18)
    L.caja((rx, ry - 0.78, 2.95), (1.88, 0.06, 0.06), "#489ea3", borde=0)
    for hz in (3.42, 1.88):
        L.tubo((rx + 0.62, ry - 0.88, hz - 0.30), (rx + 0.62, ry - 0.88, hz + 0.30), 0.048, "#dce4e8", seg=10, borde=0.010)
    # imanes de colores
    for ix, iz, ic in ((-0.42, 3.55, "#e44c44"), (-0.12, 3.38, "#ffcf4d"), (-0.52, 2.35, "#3a72d0")):
        L.bola((rx + ix, ry - 0.79, iz), 0.08, ic, (1.0, 0.35, 1.0), seg=10, anillos=6, borde=0.008)

    # alacenas bajas y encimera divididas alrededor del hueco de la estufa (-2.44..-0.76)
    L.caja((-3.32, 3.45, 0.88), (1.76, 1.42, 1.72), "#5eb59c", borde=0.022, bisel=0.03)
    L.caja((-3.37, 3.40, 1.80), (1.86, 1.54, 0.14), "#d9a973", borde=0.018, bisel=0.03)
    L.caja((3.12, 3.45, 0.88), (7.76, 1.42, 1.72), "#5eb59c", borde=0.022, bisel=0.03)
    L.caja((3.17, 3.40, 1.80), (7.86, 1.54, 0.14), "#d9a973", borde=0.018, bisel=0.03)
    for ax in (-3.32, 0.0, 1.6, 3.2, 4.8, 6.2):
        L.caja((ax, 2.72, 0.86), (1.36, 0.06, 1.38), "#4fa38b", borde=0.010, bisel=0.015)
        L.bola((ax + 0.45, 2.66, 1.24), 0.048, "#f0c24b", seg=10, anillos=6, borde=0.007)

    # estufa de gas + horno + ollas (sin encimera atravesándola)
    ex, ey = -1.6, 3.42
    L.caja((ex, ey - 0.02, 0.88), (1.62, 1.48, 1.72), "#e8ecef", borde=0.020, bisel=0.03)
    L.caja((ex, ey - 0.02, 1.80), (1.62, 1.48, 0.11), "#323842", borde=0.014, bisel=0.02)  # cubierta oscura
    L.caja((ex, ey - 0.76, 0.74), (1.28, 0.06, 0.94), "#2b323d", borde=0.012)
    L.tubo((ex - 0.56, ey - 0.85, 1.28), (ex + 0.56, ey - 0.85, 1.28), 0.042, "#b8c4cc", seg=10, borde=0.009)
    for kx in (-0.54, -0.18, 0.18, 0.54):
        L.cilindro((ex + kx, ey - 0.78, 1.58), 0.065, 0.08, "#3a404c", seg=10, borde=0.008, giro=(math.pi * 0.5, 0, 0))
    for qx in (-0.42, 0.42):
        for qy in (-0.30, 0.30):
            L.cilindro((ex + qx, ey + qy, 1.88), 0.24, 0.05, "#2b303a", seg=14, borde=0.008)
    # olla roja con tapa y sartén
    L.cilindro((ex - 0.40, ey - 0.10, 2.12), 0.30, 0.42, "#e44c44", seg=16, borde=0.014)
    L.cilindro((ex - 0.40, ey - 0.10, 2.34), 0.32, 0.06, "#cfd8dc", seg=16, borde=0.010)
    L.bola((ex - 0.40, ey - 0.10, 2.40), 0.07, "#2b303a", seg=10, anillos=6, borde=0.008)
    L.cilindro((ex + 0.42, ey - 0.22, 1.98), 0.28, 0.14, "#3a404c", seg=16, borde=0.012)
    L.tubo((ex + 0.66, ey - 0.22, 2.00), (ex + 1.10, ey - 0.32, 2.08), 0.042, "#2b303a", seg=8, borde=0.008)

    # campana extractora sobre la estufa
    L.cilindro((ex, 3.60, 4.65), 1.05, 0.85, "#c2ccd4", seg=4, r2=0.45, borde=0.018, giro=(0, 0, math.pi * 0.25))
    L.caja((ex, 3.72, 6.75), (0.62, 0.62, 3.60), "#b2bec7", borde=0.016)
    for lx in (-0.36, 0.36):
        L.bola((ex + lx, 3.55, 4.22), 0.09, "#ffe99e", seg=10, anillos=6, borde=0, luz=True)

    # fregadero y llave cuello de ganso bajo ventana
    fx = 1.85
    L.caja((fx, 3.40, 1.89), (1.75, 1.02, 0.06), "#9ab0bd", borde=0.012)
    L.caja((fx, 3.40, 1.91), (1.42, 0.78, 0.04), "#5b7280", borde=0)
    L.tubo((fx, 3.85, 1.90), (fx, 3.85, 2.48), 0.055, "#d8e2e8", seg=10, borde=0.010)
    L.tubo((fx, 3.85, 2.48), (fx, 3.55, 2.48), 0.05, "#d8e2e8", seg=10, borde=0.009)
    L.tubo((fx, 3.55, 2.48), (fx, 3.55, 2.28), 0.042, "#d8e2e8", seg=8, borde=0.008)

    # ventana sobre la tarja
    ventana(L, fx, 4.35, 2.85, 2.35, tema="jardin", cortinas=("#e44c44", 0.0))
    # macetita de albahaca en el alféizar
    planta_maceta(L, fx + 0.85, 3.92, esc=0.36, c_mac="#c96b45", c_hoja="#4ca858", z0=3.18)

    # gabinetes superiores + repisa abierta
    for gx, gw in ((-3.55, 1.85), (4.65, 2.15)):
        L.caja((gx, 3.72, 4.85), (gw, 0.88, 1.85), "#5eb59c", borde=0.020, bisel=0.03)
        L.caja((gx, 3.26, 4.85), (gw - 0.24, 0.06, 1.56), "#4fa38b", borde=0.010)
        L.bola((gx + gw * 0.28, 3.20, 4.30), 0.048, "#f0c24b", seg=10, anillos=6, borde=0.007)
    # repisa de especias y platos
    L.caja((-0.10, 3.78, 4.08), (1.15, 0.44, 0.10), "#d9a973", borde=0.012)
    for i, fc in enumerate(("#e44c44", "#ffcf4d", "#4ca858")):
        L.cilindro((-0.42 + i * 0.32, 3.78, 4.32), 0.11, 0.38, fc, seg=12, borde=0.009)
        L.cilindro((-0.42 + i * 0.32, 3.78, 4.54), 0.12, 0.07, "#d9a973", seg=12, borde=0.008)

    # tostadora roja, frutero, licuadora, microondas, cafetera
    L.caja((0.25, 3.30, 2.08), (0.58, 0.38, 0.42), "#e44c44", borde=0.014, bisel=0.07)
    L.caja((0.18, 3.30, 2.34), (0.28, 0.09, 0.16), "#e8b468", borde=0.009, bisel=0.02)
    L.caja((0.32, 3.30, 2.34), (0.28, 0.09, 0.16), "#e8b468", borde=0.009, bisel=0.02)

    L.cilindro((-3.35, 3.25, 2.00), 0.42, 0.24, "#f4f1ea", seg=16, r2=0.52, borde=0.014)  # frutero
    for fx_o, fy_o, fc in ((-0.16, -0.05, "#e44c44"), (0.16, -0.08, "#ff9138"), (0.0, 0.14, "#52b862"), (0.05, -0.08, "#ffe04d")):
        L.bola((-3.35 + fx_o, 3.25 + fy_o, 2.20), 0.14, fc, seg=10, anillos=8, borde=0.010)

    L.caja((3.40, 3.30, 2.02), (0.38, 0.38, 0.30), "#ffcf4d", borde=0.012, bisel=0.04)  # licuadora
    L.cilindro((3.40, 3.30, 2.40), 0.18, 0.46, "#dff4fc", seg=14, r2=0.22, borde=0.010)
    L.cilindro((3.40, 3.30, 2.66), 0.23, 0.08, "#e44c44", seg=14, borde=0.010)

    L.caja((4.70, 3.45, 2.24), (1.12, 0.72, 0.74), "#f4f6f6", borde=0.016, bisel=0.03)  # microondas
    L.caja((4.54, 3.08, 2.24), (0.64, 0.04, 0.48), "#2c3642", borde=0.010)
    L.caja((5.04, 3.08, 2.24), (0.18, 0.04, 0.48), "#b8c4cc", borde=0)

    L.caja((6.05, 3.38, 2.20), (0.66, 0.62, 0.66), "#3a404c", borde=0.014, bisel=0.04)  # cafetera
    L.cilindro((6.05, 3.24, 2.06), 0.18, 0.32, "#cfeaf4", seg=12, borde=0.010)

    # bote de basura metálico y banco alto
    L.cilindro((7.85, 3.15, 0.72), 0.42, 1.40, "#c2ccd4", seg=16, borde=0.016)
    L.bola((7.85, 3.15, 1.44), 0.42, "#d8e2e8", (1, 1, 0.45), seg=16, anillos=8, borde=0.014)
    # banco de madera izquierdo
    for dx in (-0.28, 0.28):
        for dy in (-0.28, 0.28):
            L.tubo((-7.65 + dx, 2.65 + dy, 0.0), (-7.65 + dx * 0.78, 2.65 + dy * 0.78, 1.38), 0.05, "#8a522e", seg=8, borde=0.010)
    L.cilindro((-7.65, 2.65, 1.42), 0.44, 0.12, "#d9a973", seg=16, borde=0.014)

    # reloj rojo y cuadro de fruta
    reloj_pared(L, 6.95, 5.25, r=0.52, c_aro="#e44c44")
    cuadro_geo(L, -6.0, 5.55, 1.35, 1.35, tema="fruta", c_marco="#d9a973")

    # 3 lámparas colgantes de campana de colores
    for lx, lc in ((-3.0, "#e44c44"), (0.0, "#ffcf4d"), (3.0, "#5eb59c")):
        lampara_colgante(L, lx, 1.85, 8.4, 2.1, c_pant=lc, r=0.50)
    return L.termina()


# ==================== 4. CALLE ====================
def calle():
    L = Lote(NOCHE)
    cielo_exterior(L, y=14.0, x_lim=32.0, z_top=24.0)

    # colinas suaves y silueta lejana de edificios
    L.bola((-14, 12.2, 1.6), 7.5, "#68b86a", (1.4, 0.25, 0.65), seg=18, anillos=10, borde=0, brillo=False)
    L.bola((12, 12.4, 1.4), 8.0, "#58a85e", (1.4, 0.25, 0.62), seg=18, anillos=10, borde=0, brillo=False)
    for bx, bw, bh, bc in ((-14, 3.0, 10.5, "#6e88a8"), (-8.5, 2.6, 12.0, "#867ba8"), (0.5, 3.2, 11.2, "#6c989e"), (9.0, 2.8, 12.8, "#94789a"), (14.5, 3.4, 10.2, "#748ca8")):
        L.caja((bx, 11.6, bh * 0.5), (bw, 1.6, bh), bc, borde=0, brillo=False)

    # banqueta (z=0), guarnición y asfalto extendido hasta y=-20
    L.caja((0, 2.4, -0.15), (64, 9.2, 0.30), "#dcd3c6", borde=0, brillo=False)
    for lx in range(-18, 20, 2):
        L.caja((lx, 1.6, 0.004), (0.04, 7.6, 0.01), "#bdb2a4", borde=0, brillo=False)
    L.caja((0, -2.2, -0.04), (64, 0.38, 0.22), "#c2b8aa", borde=0.012, brillo=False)
    L.caja((0, -11.5, -0.20), (64, 18.6, 0.24), "#555a6e", borde=0, brillo=False)
    # líneas amarillas y paso peatonal
    for rx in range(-18, 20, 4):
        L.caja((rx, -8.8, -0.07), (2.2, 0.28, 0.02), "#ffd24d", borde=0, brillo=True)
    for px in (-2.4, -1.2, 0.0, 1.2, 2.4):
        L.caja((px, -4.8, -0.07), (0.68, 3.2, 0.02), "#f4f2ec", borde=0, brillo=True)

    # 5 fachadas de edificios coloridos con relieve, balcones, toldos y techos
    casas = [
        (-8.8, 4.1, 6.2, "#ff9374", "#e05a46", True),
        (-4.4, 4.1, 7.5, "#ffd45c", "#3a72d0", False),
        (0.0, 4.1, 6.8, "#82cf8c", "#e44c44", True),
        (4.4, 4.1, 8.2, "#b492f0", "#f2844c", False),
        (8.8, 4.1, 6.6, "#6ec7d9", "#e05a46", True),
    ]
    for cx, cw, ch, col, c_toldo, tiene_toldo in casas:
        y_f = 5.4
        L.caja((cx, y_f + 1.5, ch * 0.5), (cw, 3.0, ch), col, borde=0.032, bisel=0.05)
        L.caja((cx, y_f + 1.5, ch + 0.16), (cw + 0.36, 3.25, 0.34), claro(col, 0.20), borde=0.024, bisel=0.04)  # cornisa
        L.caja((cx, y_f + 1.5, 0.26), (cw + 0.12, 3.12, 0.52), oscuro(col, 0.22), borde=0.016)  # zócalo
        # puerta con marco, escalón y farol de pared
        L.caja((cx - 0.85, y_f - 0.06, 1.32), (1.18, 0.16, 2.58), "#7a4a2a", borde=0.018, bisel=0.03)
        L.caja((cx - 0.85, y_f - 0.14, 1.72), (0.68, 0.06, 0.68), "#ffe07d" if NOCHE else "#bce8ff", borde=0.010, luz=NOCHE)
        L.bola((cx - 0.45, y_f - 0.18, 1.18), 0.065, "#f0c24b", seg=10, anillos=6, borde=0.008)
        L.bola((cx - 1.58, y_f - 0.18, 2.42), 0.12, "#ffe58a" if NOCHE else "#fff6dc", seg=10, anillos=6, borde=0.010, luz=True)
        # vitrina / ventana baja con crucetas
        L.caja((cx + 0.82, y_f - 0.06, 1.60), (1.58, 0.14, 1.65), "#fff8ee", borde=0.016)
        L.caja((cx + 0.82, y_f - 0.11, 1.60), (1.36, 0.06, 1.40), "#ffe188" if NOCHE else "#b5e6ff", borde=0, luz=NOCHE)
        L.caja((cx + 0.82, y_f - 0.145, 1.60), (0.06, 0.04, 1.44), "#fff8ee", borde=0, sombra=False)
        L.caja((cx + 0.82, y_f - 0.145, 1.60), (1.40, 0.04, 0.06), "#fff8ee", borde=0, sombra=False)
        # toldo a rayas sobre puerta/vitrina
        if tiene_toldo:
            for ti in range(5):
                tx = cx - 1.50 + ti * 0.75
                L.caja((tx, y_f - 0.56, 2.95), (0.72, 1.05, 0.16), c_toldo if ti % 2 == 0 else "#fff8f0", borde=0.010, giro=(0.38, 0, 0))
        # ventanas del segundo piso (+ tercer piso si es alto) con crucetas y repisa
        pisos = (4.35,) if ch < 7.2 else (4.35, 6.45)
        for pz in pisos:
            for wx in (-0.98, 0.98):
                L.caja((cx + wx, y_f - 0.06, pz), (1.14, 0.14, 1.32), "#fff8ee", borde=0.015)
                enc = NOCHE and ((int(cx + wx + pz)) % 2 == 0)
                L.caja((cx + wx, y_f - 0.11, pz), (0.94, 0.06, 1.10), ("#ffe075" if enc else "#202a46") if NOCHE else "#bfeaff", borde=0, luz=enc)
                L.caja((cx + wx, y_f - 0.145, pz), (0.06, 0.04, 1.14), "#fff8ee", borde=0, sombra=False)
                L.caja((cx + wx, y_f - 0.145, pz), (0.98, 0.04, 0.06), "#fff8ee", borde=0, sombra=False)
                L.caja((cx + wx, y_f - 0.16, pz - 0.72), (1.28, 0.28, 0.12), "#fff8ee", borde=0.012)
        # chimenea en azotea
        L.caja((cx + 1.15, y_f + 1.8, ch + 0.88), (0.74, 0.74, 1.25), "#b85c44", borde=0.016)
        # extensión lateral de casas para 16:9 amplio
    for sx in (-13.2, 13.2):
        L.caja((sx, 6.9, 3.6), (4.4, 3.0, 7.2), "#e8b48e" if sx < 0 else "#9ab4d8", borde=0.024)

    # mobiliario urbano en banqueta trasera (y=3.1..4.2) — deja x=-4..4, y=0 libre
    for fx in (-6.8, -0.4, 6.8):
        farola(L, fx, 3.7, h=5.0)
    # guirnaldas ancladas directamente a las fachadas entre el 2° y 3° piso (nada flotando)
    guirnalda_luces(L, (-8.8, 5.32, 5.65), (-0.1, 5.32, 5.65), n=9, col_caida=0.52)
    guirnalda_luces(L, (0.1, 5.32, 5.65), (8.8, 5.32, 5.65), n=9, col_caida=0.52)

    # semáforo a la derecha (solo el rojo encendido, con viseras)
    smx, smy = 4.55, 2.85
    L.cilindro((smx, smy, 2.55), 0.10, 5.1, "#343b48", seg=10, borde=0.014)
    L.caja((smx, smy - 0.16, 4.65), (0.58, 0.42, 1.52), "#262b36", borde=0.016, bisel=0.06)
    for cz, cc, enc in ((5.12, "#ff4d4d", True), (4.65, "#4d4324", False), (4.18, "#1f3d29", False)):
        L.bola((smx, smy - 0.38, cz), 0.17, cc, (1, 0.35, 1), seg=12, anillos=8, borde=0.008, brillo=enc, luz=enc)
        L.caja((smx, smy - 0.44, cz + 0.18), (0.36, 0.16, 0.05), "#1e222b", borde=0.006)

    # hidrante rojo clásico
    hx, hy = -4.65, 2.75
    L.cilindro((hx, hy, 0.56), 0.22, 1.05, "#e4443c", seg=14, borde=0.015)
    L.bola((hx, hy, 1.12), 0.24, "#e4443c", (1, 1, 0.8), seg=14, anillos=8, borde=0.014)
    for s in (-1, 1):
        L.cilindro((hx + s * 0.28, hy, 0.78), 0.10, 0.16, "#c4342e", seg=10, borde=0.010, giro=(0, math.pi * 0.5, 0))
    L.cilindro((hx, hy, 1.32), 0.10, 0.14, "#b8c4cc", seg=8, borde=0.008)

    # banca de calle y bote de basura
    bkx, bky = -2.45, 3.85
    for sx in (-0.95, 0.95):
        L.caja((bkx + sx, bky, 0.46), (0.14, 0.68, 0.92), "#2d3340", borde=0.012)
    for pz in (0.68,):
        L.caja((bkx, bky - 0.04, pz), (2.25, 0.64, 0.12), "#9c6238", borde=0.014, bisel=0.02)
    for bz in (1.02, 1.30):
        L.caja((bkx, bky + 0.30, bz), (2.25, 0.10, 0.20), "#9c6238", borde=0.014, bisel=0.02)
    L.cilindro((-8.1, 3.3, 0.68), 0.38, 1.32, "#3d6e52", seg=14, borde=0.015)

    # buzón postal azul
    L.caja((7.65, 3.25, 0.90), (0.86, 0.68, 1.65), "#3a6fd0", borde=0.018, bisel=0.08)
    L.bola((7.65, 3.25, 1.72), 0.43, "#3a6fd0", (1.0, 0.78, 0.72), seg=14, anillos=8, borde=0.016)
    L.caja((7.65, 2.89, 1.46), (0.58, 0.08, 0.12), "#1d3870", borde=0)

    # bicicleta estilizada recargada cerca de la vitrina central
    bx, by = 2.15, 4.15
    for wx in (-0.72, 0.72):
        L.toro(0.46, 0.065, "#2b2f3c", (bx + wx, by, 0.52), seg_maj=18, seg_min=8, borde=0.010, giro=(math.pi * 0.5, 0, 0))
        L.bola((bx + wx, by, 0.52), 0.08, "#b8c4cc", seg=8, anillos=6, borde=0.008)
    L.tubo((bx - 0.72, by, 0.52), (bx - 0.12, by, 1.12), 0.045, "#e84b44", seg=8, borde=0.008)
    L.tubo((bx - 0.12, by, 1.12), (bx + 0.55, by, 1.12), 0.045, "#e84b44", seg=8, borde=0.008)
    L.tubo((bx + 0.55, by, 1.12), (bx + 0.72, by, 0.52), 0.045, "#e84b44", seg=8, borde=0.008)
    L.tubo((bx - 0.72, by, 0.52), (bx + 0.02, by, 0.52), 0.042, "#e84b44", seg=8, borde=0.008)
    L.tubo((bx + 0.02, by, 0.52), (bx + 0.55, by, 1.12), 0.042, "#e84b44", seg=8, borde=0.008)
    L.caja((bx - 0.18, by, 1.24), (0.34, 0.18, 0.09), "#3a2d28", borde=0.010, bisel=0.02)
    L.tubo((bx + 0.52, by - 0.24, 1.26), (bx + 0.52, by + 0.24, 1.26), 0.042, "#2b2f3c", seg=8, borde=0.008)

    # árboles urbanos y arbustos
    arbol(L, -10.8, 3.85, esc=1.08, c_hoja="#4ca85a")
    arbol(L, 10.6, 3.85, esc=1.02, c_hoja="#52b05a")
    arbusto(L, -6.2, 4.95, esc=0.72, flores=("#ff7aa2", "#ffe05c"))
    arbusto(L, 2.2, 4.95, esc=0.70, flores=("#ffffff", "#ff9e7d"))
    return L.termina()


# ==================== 5. ESCUELA ====================
def escuela():
    L = Lote(NOCHE)
    piso_mosaico(L, "#f0e3c8", "#dfcea8", tam=1.35, brillo=False)
    cuarto_caja(L, "#d8ebd6", c_franja="#cbe3c8", c_zocalo="#8a9aa8", c_techo="#f8f8f4", c_lambrin="#8fb6c9", h_lambrin=2.05, ancho_franja=0.55, paso_franja=1.3)
    # cenefa amarilla sobre lambrín
    L.caja((0, 4.12, 2.22), (21.0, 0.08, 0.16), "#ffd05c", borde=0)

    # gran pizarrón verde centrado con marco madera y dibujos geométricos (SIN texto)
    px, py, pz = 0.0, 4.12, 4.05
    L.caja((px, py, pz), (6.05, 0.14, 2.95), "#9e653a", borde=0.022, bisel=0.03)
    L.caja((px, py - 0.06, pz), (5.62, 0.06, 2.52), "#2a6349", borde=0, brillo=False)
    # charola de gises y borrador
    L.caja((px, py - 0.22, pz - 1.44), (5.65, 0.30, 0.10), "#9e653a", borde=0.012)
    L.caja((px + 1.6, py - 0.24, pz - 1.32), (0.50, 0.20, 0.14), "#3a3f4a", borde=0.009)
    for gx, gc in ((-1.2, "#fff8f0"), (-0.85, "#ffdf6b"), (-0.50, "#ff9ec2")):
        L.cilindro((gx, py - 0.24, pz - 1.35), 0.04, 0.24, gc, seg=8, borde=0, giro=(0, math.pi * 0.5, 0))
    # figuras geométricas dibujadas en gis (triángulo, círculo, barras)
    yf = py - 0.11
    L.prisma_tri((-1.8, yf, pz + 0.30), 1.0, 0.92, 0.02, "#fff6dc", borde=0, giro=(math.pi, 0, 0))
    L.toro(0.46, 0.045, "#8ce0ff", (-0.1, yf, pz + 0.30), seg_maj=22, seg_min=6, borde=0, giro=(math.pi * 0.5, 0, 0))
    for i, (bh, bc) in enumerate(((0.55, "#ff9e7d"), (0.95, "#ffd45c"), (1.28, "#7bd89e"), (0.80, "#8ce0ff"))):
        L.caja((1.15 + i * 0.38, yf, pz - 0.35 + bh * 0.5), (0.26, 0.02, bh), bc, borde=0)
    L.caja((1.72, yf, pz - 0.38), (1.65, 0.02, 0.05), "#fff6dc", borde=0)
    L.toro(0.28, 0.04, "#ffe06b", (-1.0, yf, pz - 0.55), seg_maj=18, seg_min=6, borde=0, giro=(math.pi * 0.5, 0, 0))

    reloj_pared(L, 0.0, 6.28, r=0.52, c_aro="#2a6349")

    # 2 ventanas grandes a la izquierda con patio escolar
    ventana(L, -6.1, 4.15, 3.2, 2.7, tema="patio", persiana="#f2ecd9")
    # puerta del salón en el extremo derecho
    puerta(L, 8.6, w=1.65, h=3.65, c_hoja="#c48a4a", mirilla=True)

    # tablón de corcho con hojas de colores (sin texto)
    L.caja((5.4, 4.12, 4.05), (2.55, 0.10, 1.85), "#9e653a", borde=0.018, bisel=0.02)
    L.caja((5.4, 4.06, 4.05), (2.30, 0.04, 1.60), "#d6a46c", borde=0, brillo=False)
    for dx, dz, hc in ((-0.7, 0.36, "#fff8d6"), (0.0, 0.30, "#a8e6ff"), (0.72, 0.32, "#ffb3c6"), (-0.55, -0.34, "#c2f0b0"), (0.22, -0.32, "#ffe09a"), (0.78, -0.35, "#dcd0ff")):
        L.caja((5.4 + dx, 4.02, 4.05 + dz), (0.50, 0.02, 0.52), hc, borde=0, giro=(0, (dx + dz) * 0.06, 0))
        L.bola((5.4 + dx, 4.00, 4.05 + dz + 0.20), 0.045, "#e84848", seg=8, anillos=6, borde=0)

    # escritorio del maestro (atrás-izquierda para no tapar el centro)
    mx, my = -4.3, 2.85
    L.caja((mx, my, 1.48), (2.55, 1.25, 0.14), "#d9a460", borde=0.018, bisel=0.03)
    L.caja((mx, my + 0.18, 0.72), (2.35, 0.85, 1.42), "#b88246", borde=0.016, bisel=0.02)
    # globo terráqueo, manzana roja y libros en el escritorio del maestro
    L.cilindro((mx - 0.82, my, 1.62), 0.18, 0.12, "#d9a950", seg=12, borde=0.010)
    L.bola((mx - 0.82, my, 1.98), 0.29, "#48a4e0", seg=16, anillos=10, borde=0.013)
    L.bola((mx + 0.15, my - 0.15, 1.68), 0.14, "#e84848", seg=12, anillos=8, borde=0.010)  # manzana
    L.caja((mx + 0.72, my + 0.08, 1.63), (0.62, 0.44, 0.14), "#3a72d0", borde=0.010, bisel=0.02)
    L.caja((mx + 0.72, my + 0.08, 1.77), (0.56, 0.40, 0.14), "#ffcf4d", borde=0.010, bisel=0.02)
    silla(L, mx, my + 0.86, c_mad="#8d5a35", c_cojin="#3a72d0", giro_z=0.0, esc=0.92)

    # pupitres escolares en los costados traseros
    for px_d, py_d, mc in ((4.65, 2.45, "#e85d52"), (6.65, 2.45, "#3a72d0"), (-6.35, 2.15, "#45a160")):
        for dx in (-0.65, 0.65):
            for dy in (-0.38, 0.38):
                L.tubo((px_d + dx, py_d + dy, 0.0), (px_d + dx, py_d + dy, 1.18), 0.045, "#5a6c7d", seg=8, borde=0.008)
        L.caja((px_d, py_d, 1.22), (1.52, 0.96, 0.10), "#d9a460", borde=0.015, bisel=0.025)
        L.caja((px_d, py_d - 0.04, 1.05), (1.28, 0.76, 0.22), "#b88246", borde=0.010)
        silla(L, px_d, py_d + 0.68, c_mad="#5a6c7d", c_cojin="#d9a460", giro_z=0.0, esc=0.80)
        # mochila colgada en la silla
        L.caja((px_d, py_d + 1.04, 0.95), (0.52, 0.24, 0.62), mc, borde=0.012, bisel=0.06)

    # librero bajo bajo la ventana con ábaco y libros
    L.caja((-6.1, 3.80, 0.90), (2.7, 0.64, 1.75), "#c99252", borde=0.018, bisel=0.03)
    libros_fila(L, -7.25, 3.74, 1.80, n=7, esc=0.86)
    # ábaco de cuentas de colores
    L.caja((-4.95, 3.70, 2.15), (0.65, 0.12, 0.65), "#8d5a35", borde=0.010)
    for zi, cc in enumerate(("#e84b44", "#ffcf4d", "#4ca858", "#3a72d0")):
        for xi in range(3):
            L.bola((-5.10 + xi * 0.15, 3.70, 1.98 + zi * 0.13), 0.06, cc, seg=8, anillos=6, borde=0.006)

    # planta y bote de basura
    planta_maceta(L, -8.5, 2.25, esc=1.08, c_mac="#d4724a", c_hoja="#48a856")
    L.cilindro((-2.55, 2.85, 0.56), 0.34, 1.10, "#48a862", seg=14, r2=0.40, borde=0.014)

    # luminarias fluorescentes lineales en techo y banderines coloridos
    for lx in (-4.8, 0.0, 4.8):
        L.tubo((lx, 1.8, 8.38), (lx, 1.8, 7.25), 0.025, "#5a6c7d", seg=8, borde=0)
        L.caja((lx, 1.8, 7.22), (2.4, 0.42, 0.14), "#fffdf4", borde=0.012, luz=True)
    banderines(L, (-9.8, 3.85, 6.9), (9.8, 3.85, 6.9), n=13, col_caida=0.50)
    return L.termina()


# ==================== 6. HOSPITAL ====================
def hospital():
    L = Lote(NOCHE)
    piso_mosaico(L, "#eef5f7", "#d4e6ea", tam=1.35, brillo=True)
    # franja guía azul clínico en el piso
    L.caja((0, 1.95, 0.006), (22.0, 0.38, 0.012), "#6eb4cc", borde=0, brillo=False)
    cuarto_caja(L, "#d8f0f2", c_zocalo="#c4d6de", c_techo="#f8fbfc", brillo_pared=False)
    # franja horizontal teal clínica
    L.caja((0, 4.16, 2.25), (21.0, 0.05, 0.42), "#68bcc4", borde=0, brillo=False)

    # cama de hospital moderna a la izquierda
    cx, cy = -4.25, 3.05
    L.caja((cx, cy, 0.96), (3.45, 1.88, 0.32), "#e6eef2", borde=0.018, bisel=0.04)  # chasis
    for sx in (-1.45, 1.45):
        for sy in (-0.75, 0.75):
            L.cilindro((cx + sx, cy + sy, 0.46), 0.09, 0.88, "#b0c0c8", seg=10, borde=0.010)
            L.cilindro((cx + sx, cy + sy, 0.14), 0.14, 0.10, "#2f3640", seg=12, borde=0.010, giro=(math.pi * 0.5, 0, 0))
    # cabecera y piecera azul pastel
    L.caja((cx - 1.72, cy, 1.56), (0.18, 1.90, 1.25), "#5ea8d4", borde=0.018, bisel=0.06)
    L.caja((cx + 1.72, cy, 1.38), (0.16, 1.90, 0.92), "#5ea8d4", borde=0.018, bisel=0.06)
    # colchón, sábana celeste y almohada
    L.caja((cx, cy, 1.26), (3.24, 1.74, 0.36), "#f9fbfc", borde=0.016, bisel=0.08)
    L.caja((cx + 0.42, cy, 1.34), (2.25, 1.80, 0.34), "#84c6e8", borde=0.016, bisel=0.08)
    L.bola((cx - 1.15, cy, 1.54), 0.46, "#ffffff", (0.76, 1.32, 0.44), seg=16, anillos=10, borde=0.014)
    # barandal frontal metálico
    L.tubo((cx - 1.15, cy - 0.94, 1.72), (cx + 0.85, cy - 0.94, 1.72), 0.045, "#c4d2da", seg=10, borde=0.008)
    for rx in (-0.95, 0.0, 0.68):
        L.tubo((cx + rx, cy - 0.94, 1.05), (cx + rx, cy - 0.94, 1.72), 0.04, "#c4d2da", seg=8, borde=0.008)

    # cortina médica divisoria montada en riel visible anclado a la pared trasera (sin tocar la cabecera)
    L.tubo((-7.15, 4.18, 5.35), (-7.15, 2.35, 5.35), 0.045, "#b0c0c8", seg=8, borde=0.008)
    L.tubo((-7.15, 2.35, 5.35), (-6.12, 2.35, 5.35), 0.045, "#b0c0c8", seg=8, borde=0.008)
    L.caja((-7.15, 4.12, 5.35), (0.28, 0.14, 0.28), "#8fa2b0", borde=0.010)
    for i in range(5):
        cx_c = -7.04 + i * 0.20
        L.toro(0.075, 0.018, "#d2dde4", (cx_c, 2.35, 5.35), seg_maj=10, seg_min=5, borde=0, giro=(math.pi * 0.5, 0, 0))
        L.cilindro((cx_c, 2.35 + (i % 2) * 0.06, 3.00), 0.125, 4.55, "#8cc8e6" if i % 2 == 0 else "#78b8d8", seg=10, borde=0.010, brillo=False)

    # pedestal de suero con bolsa
    sx, sy = -6.45, 2.95
    L.cilindro((sx, sy, 0.14), 0.34, 0.10, "#9fb0bc", seg=14, borde=0.012)
    L.tubo((sx, sy, 0.18), (sx, sy, 3.85), 0.042, "#c8d6de", seg=10, borde=0.008)
    L.tubo((sx - 0.32, sy, 3.82), (sx + 0.32, sy, 3.82), 0.035, "#c8d6de", seg=8, borde=0.008)
    L.caja((sx + 0.28, sy, 3.42), (0.28, 0.14, 0.48), "#d2f0ff", borde=0.010, bisel=0.05)

    # monitor de signos vitales junto a la cama (visible incluso con actor al centro)
    mx, my = -1.95, 3.20
    L.cilindro((mx, my, 0.12), 0.32, 0.10, "#5a6c7d", seg=14, borde=0.010)
    L.tubo((mx, my, 0.16), (mx, my, 2.25), 0.055, "#c2d0d8", seg=10, borde=0.010)
    L.caja((mx, my, 2.55), (0.98, 0.32, 0.78), "#eef4f6", borde=0.016, bisel=0.04)
    L.caja((mx, my - 0.17, 2.58), (0.82, 0.04, 0.56), "#14222c", borde=0, luz=False)
    # línea de pulso verde brillante
    pts = [(-0.34, 0.0), (-0.18, 0.0), (-0.10, 0.18), (-0.02, -0.14), (0.08, 0.08), (0.16, 0.0), (0.34, 0.0)]
    for i in range(len(pts) - 1):
        L.tubo((mx + pts[i][0], my - 0.20, 2.58 + pts[i][1]), (mx + pts[i + 1][0], my - 0.20, 2.58 + pts[i + 1][1]), 0.020, "#46e88a", seg=6, borde=0, luz=True)
    # lámpara de pared sobre la cama
    L.caja((cx, 4.10, 3.65), (1.85, 0.28, 0.34), "#fffdf4", borde=0.012, bisel=0.03, luz=True)

    # puertas dobles de hospital al centro-fondo (con mirillas redondas, placas protectoras y cruz)
    px_d = -0.10
    L.caja((px_d, 4.09, 1.84), (2.08, 0.12, 3.68), "#f4f8fa", borde=0.016, bisel=0.02, sombra=False)
    for ds, dc in ((-0.46, "#6ec0c8"), (0.46, "#5fb4bc")):
        L.caja((px_d + ds, 4.05, 1.76), (0.88, 0.10, 3.52), dc, borde=0.014, bisel=0.02, sombra=False)
        L.caja((px_d + ds, 3.995, 0.38), (0.80, 0.03, 0.62), "#4a5c68", borde=0, sombra=False)
        L.caja((px_d + ds, 3.965, 1.45), (0.58, 0.05, 0.08), "#dce4e8", borde=0.008, sombra=False)
        L.cilindro((px_d + ds, 3.99, 2.38), 0.23, 0.04, "#f4f8fa", seg=16, borde=0.008, giro=(math.pi * 0.5, 0, 0), sombra=False)
        L.cilindro((px_d + ds, 3.972, 2.38), 0.17, 0.03, "#1d2e56" if NOCHE else "#bce8ff", seg=16, borde=0, giro=(math.pi * 0.5, 0, 0), luz=NOCHE, sombra=False)
    L.caja((px_d, 3.99, 1.76), (0.045, 0.04, 3.50), "#2c3e48", borde=0, sombra=False)
    # letrero universal de cruz roja sobre la entrada
    L.caja((px_d, 4.08, 4.18), (0.64, 0.08, 0.44), "#ffffff", borde=0.012, bisel=0.02, sombra=False)
    L.caja((px_d, 4.03, 4.18), (0.11, 0.03, 0.28), "#e84848", borde=0, sombra=False)
    L.caja((px_d, 4.03, 4.18), (0.28, 0.03, 0.11), "#e84848", borde=0, sombra=False)

    # ventana clínica con persiana y paisaje de ciudad (despejada de la puerta y el gabinete)
    ventana(L, 2.65, 4.30, 2.60, 2.55, tema="ciudad", persiana="#e4eef2")
    reloj_pared(L, 2.65, 6.20, r=0.46, c_aro="#5ea8d4")

    # emblema de cruz roja (símbolo universal, sin texto)
    L.cilindro((-4.25, 4.12, 4.65), 0.58, 0.08, "#ffffff", seg=22, borde=0.014, giro=(math.pi * 0.5, 0, 0))
    L.caja((-4.25, 4.06, 4.65), (0.26, 0.04, 0.72), "#e84848", borde=0)
    L.caja((-4.25, 4.06, 4.65), (0.72, 0.04, 0.26), "#e84848", borde=0)

    # tablero de luz para radiografía (silueta limpia estilizada)
    L.caja((-2.15, 4.10, 4.40), (1.22, 0.12, 1.56), "#c4d2da", borde=0.014)
    L.caja((-2.15, 4.03, 4.40), (1.04, 0.04, 1.38), "#2b4668", borde=0, luz=True)
    for rz in (4.76, 4.54, 4.32, 4.10):
        L.caja((-2.15, 4.00, rz), (0.62, 0.02, 0.09), "#cfefff", borde=0, luz=True)
    L.caja((-2.15, 4.00, 4.42), (0.09, 0.02, 0.88), "#cfefff", borde=0, luz=True)

    # escritorio de doctor + monitor + taburete
    dx, dy = 2.0, 3.45
    L.caja((dx, dy, 1.44), (2.35, 1.12, 0.12), "#f4f8fa", borde=0.016, bisel=0.025)
    L.caja((dx - 0.85, dy, 0.70), (0.56, 1.02, 1.38), "#dce8ee", borde=0.014)
    L.tubo((dx + 1.02, dy, 0.0), (dx + 1.02, dy, 1.40), 0.055, "#b0c0c8", seg=10, borde=0.010)
    L.caja((dx - 0.20, dy + 0.10, 1.98), (0.96, 0.10, 0.62), "#344252", borde=0.012, bisel=0.02)
    L.caja((dx - 0.20, dy + 0.04, 1.98), (0.86, 0.02, 0.52), "#78d2f0", borde=0, luz=NOCHE)
    L.cilindro((dx + 0.62, dy - 0.10, 1.62), 0.09, 0.24, "#e84848", seg=10, borde=0.008)  # frasco
    # taburete giratorio
    L.cilindro((3.25, 2.75, 0.14), 0.28, 0.08, "#8fa2b0", seg=12, borde=0.010)
    L.tubo((3.25, 2.75, 0.18), (3.25, 2.75, 0.92), 0.055, "#b8c6cf", seg=10, borde=0.010)
    L.cilindro((3.25, 2.75, 0.98), 0.36, 0.14, "#5ea8d4", seg=16, borde=0.014)

    # gabinete médico alto con repisas abiertas arriba + botiquín
    gx, gy = 5.55, 3.62
    # parte baja cerrada con puertas y jaladeras
    L.caja((gx, gy, 0.88), (2.25, 0.95, 1.72), "#f2f7f9", borde=0.022, bisel=0.03)
    L.caja((gx, gy - 0.04, 1.76), (2.34, 1.02, 0.12), "#dce8ee", borde=0.016, bisel=0.02)
    for ds in (-0.52, 0.52):
        L.caja((gx + ds, gy - 0.48, 0.88), (0.96, 0.04, 1.42), "#e4eef2", borde=0.010)
        L.bola((gx + ds * 0.22, gy - 0.53, 1.24), 0.045, "#8fa2b0", seg=8, anillos=6, borde=0.008)
    # vitrina superior hueca con fondo azul clínico y repisas llenas de frascos
    L.caja((gx, gy + 0.40, 3.02), (2.25, 0.14, 2.48), "#c6e6f0", borde=0.016, brillo=False)
    for s in (-1, 1):
        L.caja((gx + s * 1.045, gy, 3.02), (0.16, 0.95, 2.48), "#f2f7f9", borde=0.018, bisel=0.02)
    L.caja((gx, gy - 0.03, 4.24), (2.34, 1.02, 0.16), "#f2f7f9", borde=0.018, bisel=0.03)
    for sz in (2.56, 3.38):
        L.caja((gx, gy - 0.02, sz), (1.96, 0.80, 0.09), "#dce8ee", borde=0.010)
    # frascos, cajas y vendas visibles en cada repisa
    for i, (ox, r_f, h_f, col_f) in enumerate(((-0.68, 0.10, 0.34, "#e85d52"), (-0.36, 0.09, 0.40, "#48a4e0"), (0.0, 0.11, 0.28, "#f5c242"), (0.42, 0.14, 0.36, "#58b88a"), (0.76, 0.09, 0.30, "#9c7ae8"))):
        L.cilindro((gx + ox, gy - 0.06, 1.82 + h_f * 0.5), r_f, h_f, col_f, seg=10, borde=0.008)
        L.cilindro((gx + ox, gy - 0.06, 1.82 + h_f + 0.04), r_f * 0.8, 0.08, "#ffffff", seg=8, borde=0)
    L.caja((gx - 0.55, gy - 0.06, 2.80), (0.58, 0.40, 0.38), "#ffffff", borde=0.010)
    L.caja((gx - 0.55, gy - 0.27, 2.80), (0.10, 0.02, 0.22), "#e84848", borde=0)
    L.caja((gx - 0.55, gy - 0.27, 2.80), (0.22, 0.02, 0.10), "#e84848", borde=0)
    for ox, col_f in ((0.05, "#48a4e0"), (0.36, "#f5c242"), (0.68, "#e85d52")):
        L.cilindro((gx + ox, gy - 0.06, 2.80), 0.11, 0.38, col_f, seg=10, borde=0.008)
    for ox in (-0.52, -0.18, 0.22, 0.56):
        L.cilindro((gx + ox, gy - 0.06, 3.58), 0.12, 0.30, "#fffdf8", seg=10, borde=0.009)  # rollos venda
    # botiquín blanco con cruz roja arriba de la repisa
    L.caja((gx, gy - 0.36, 4.66), (0.92, 0.42, 0.64), "#ffffff", borde=0.014, bisel=0.03)
    L.caja((gx, gy - 0.58, 4.66), (0.12, 0.02, 0.34), "#e84848", borde=0)
    L.caja((gx, gy - 0.58, 4.66), (0.34, 0.02, 0.12), "#e84848", borde=0)

    # lavabo sanitario + espejo + bote de pedal
    lvx, lvy = 8.15, 3.55
    L.caja((lvx, lvy, 0.85), (1.35, 1.05, 1.65), "#e6eff2", borde=0.018, bisel=0.03)
    L.caja((lvx, lvy - 0.08, 1.72), (1.42, 1.12, 0.12), "#ffffff", borde=0.014, bisel=0.03)
    L.tubo((lvx, lvy + 0.30, 1.76), (lvx, lvy + 0.30, 2.22), 0.045, "#c8d6de", seg=10, borde=0.008)
    L.caja((lvx, 4.10, 3.55), (1.28, 0.08, 1.65), "#c8eaf2", borde=0.016, bisel=0.02)
    L.cilindro((7.0, 3.05, 0.62), 0.34, 1.20, "#d8e4e8", seg=14, borde=0.014)

    # silla de visita y planta
    silla(L, -7.85, 2.65, c_mad="#8fa2b0", c_cojin="#5ea8d4", giro_z=0.35, esc=0.95)
    planta_maceta(L, 9.1, 2.35, esc=1.02, c_mac="#f4f8fa", c_hoja="#4da876")

    # paneles de luz LED en el techo
    for lx in (-4.8, 0.0, 4.8):
        L.caja((lx, 1.5, 8.34), (2.8, 1.1, 0.08), "#fffdf6", borde=0.012, luz=True)
    return L.termina()


# ==================== 7. RESTAURANTE ====================
def restaurante():
    L = Lote(NOCHE)
    piso_mosaico(L, "#f2e7d2", "#8f4438", tam=1.28, brillo=True)
    cuarto_caja(L, "#f7e5cc", c_zocalo="#5a3220", c_techo="#f2e0c8", c_lambrin="#6b3e26", h_lambrin=2.15)
    ladrillos_panel(L, -3.2, 3.2, 2.15, 7.6, 4.18, "#9c4b32", "#c46848", "#d47c58")
    # vigas de madera en techo
    for vx in (-6.6, -2.2, 2.2, 6.6):
        L.caja((vx, -2.5, 8.18), (0.42, 16.0, 0.36), "#5c341f", borde=0.016, bisel=0.03)

    # 2 ventanales grandes a los lados con cielo y cortinajes vino
    ventana(L, -6.2, 4.30, 3.0, 3.1, tema="ciudad", cortinas=("#9e2f38", 1.15))
    ventana(L, 6.2, 4.30, 3.0, 3.1, tema="ciudad", cortinas=("#9e2f38", 1.15))

    # barra / mostrador central de café con vitrina de postres y máquina espresso
    bx, by = 0.0, 3.32
    L.caja((bx, by, 1.05), (5.05, 1.38, 2.05), "#6b3e26", borde=0.022, bisel=0.04)
    for px in range(-4, 5):
        L.caja((px * 0.55, by - 0.70, 1.02), (0.40, 0.05, 1.65), "#804c30", borde=0.008)
    L.caja((bx, by - 0.05, 2.14), (5.35, 1.58, 0.16), "#f6f0e4", borde=0.018, bisel=0.03)  # mármol

    # máquina espresso cromada retro
    L.caja((-1.55, by + 0.05, 2.66), (1.15, 0.78, 0.88), "#c8d2d8", borde=0.016, bisel=0.05)
    L.caja((-1.55, by - 0.35, 2.86), (0.98, 0.06, 0.34), "#9e2f38", borde=0)
    for tx in (-1.82, -1.32):
        L.cilindro((tx, by - 0.25, 2.36), 0.10, 0.16, "#fff8f0", seg=10, borde=0.008)
    # vitrina de frente abierto con postes, techo, luz cálida y pastelitos visibles
    L.caja((1.45, by, 2.26), (1.58, 0.90, 0.10), "#f4f1ea", borde=0.012)
    L.caja((1.45, by + 0.42, 2.68), (1.58, 0.05, 0.80), "#cdeaf5", borde=0, brillo=True, luz=NOCHE)
    L.caja((1.45, by, 3.09), (1.64, 0.94, 0.08), "#c8d2d8", borde=0.014, bisel=0.02)
    L.caja((1.45, by - 0.06, 3.02), (1.36, 0.16, 0.04), "#fff2b8", borde=0, luz=True)
    for vx_p in (-0.77, 0.77):
        for vy_p in (-0.42, 0.42):
            L.tubo((1.45 + vx_p, by + vy_p, 2.28), (1.45 + vx_p, by + vy_p, 3.08), 0.030, "#c8d2d8", seg=8, borde=0.008)
    for i, pc in enumerate(("#ff7aa2", "#ffc445", "#c87850", "#68c89e")):
        px_c = 0.92 + i * 0.35
        L.cilindro((px_c, by - 0.06, 2.45), 0.14, 0.26, pc, seg=12, borde=0.010)
        L.bola((px_c, by - 0.06, 2.62), 0.11, "#fff6eb", (1, 1, 0.72), seg=10, anillos=6, borde=0.008)
        L.bola((px_c, by - 0.06, 2.74), 0.042, "#e84848", seg=8, anillos=5, borde=0)

    # repisas iluminadas con botellas de vidrio de colores atrás de la barra
    for rz in (3.35, 4.35):
        L.caja((0.0, 3.92, rz), (4.65, 0.42, 0.10), "#5c341f", borde=0.012)
        L.caja((0.0, 3.92, rz - 0.06), (4.35, 0.16, 0.03), "#ffe8a0", borde=0, luz=True)
        cols = ("#4d8058", "#d98c38", "#9e2f38", "#4d8058", "#e8b84d", "#7a3b42", "#4a8c70")
        for i, bc in enumerate(cols):
            hh = 0.56 + 0.14 * (i % 3)
            L.cilindro((-1.95 + i * 0.65, 3.92, rz + 0.05 + hh * 0.5), 0.11, hh, bc, seg=12, borde=0.009)
            L.cilindro((-1.95 + i * 0.65, 3.92, rz + 0.05 + hh + 0.10), 0.048, 0.20, bc, seg=10, borde=0.007)
    # apliques cálidos de pared a ambos lados de la barra (ambientan el fondo nocturno)
    for ax_w in (-2.85, 2.85):
        L.cilindro((ax_w, 4.10, 3.95), 0.10, 0.18, "#d9a950", seg=10, borde=0.008, giro=(math.pi * 0.5, 0, 0))
        L.bola((ax_w, 3.96, 4.02), 0.18, "#ffeaa0", seg=12, anillos=8, borde=0.010, luz=True)

    # pizarra de menú con ICONOS (sin palabras!)
    L.caja((0.0, 4.10, 5.75), (3.45, 0.10, 1.48), "#e8b84d", borde=0.016, bisel=0.02)
    L.caja((0.0, 4.04, 5.75), (3.18, 0.04, 1.24), "#283034", borde=0, brillo=False)
    # iconos simples: taza, pizza, pastelito + barritas de colores
    L.cilindro((-1.05, 4.00, 5.75), 0.18, 0.28, "#f4f1ea", seg=12, borde=0)
    L.prisma_tri((0.0, 4.00, 5.75), 0.44, 0.44, 0.03, "#ffcf4d", borde=0)
    L.bola((1.05, 4.00, 5.75), 0.20, "#ff7aa2", (1.0, 0.25, 0.9), seg=12, anillos=8, borde=0)
    for ix in (-1.05, 0.0, 1.05):
        L.caja((ix, 4.00, 5.36), (0.62, 0.02, 0.06), "#ffe8a0", borde=0)

    # taburetes altos pegados a la barra
    for tx in (-1.45, 0.0, 1.45):
        for dx in (-0.22, 0.22):
            for dy in (-0.22, 0.22):
                L.tubo((tx + dx, 2.38 + dy, 0.0), (tx + dx * 0.8, 2.38 + dy * 0.8, 1.40), 0.042, "#4a2a18", seg=8, borde=0.008)
        L.cilindro((tx, 2.38, 1.44), 0.36, 0.14, "#9e2f38", seg=16, borde=0.014)

    # 2 mesas de comedor con mantel blanco, velita, florero y sillas bistró
    for mx in (-5.55, 5.55):
        my = 2.65
        L.cilindro((mx, my, 0.10), 0.56, 0.14, "#3a2418", seg=16, borde=0.014)
        L.tubo((mx, my, 0.16), (mx, my, 1.48), 0.09, "#3a2418", seg=12, borde=0.012)
        L.cilindro((mx, my, 1.50), 1.18, 0.16, "#faf6ee", seg=22, borde=0.018)
        L.cilindro((mx, my, 1.24), 1.18, 0.42, "#faf6ee", seg=22, r2=1.18, borde=0.014)
        L.cilindro((mx, my, 1.59), 1.12, 0.04, "#9e2f38", seg=20, borde=0)  # cubremantel vino
        # velita cálida y florero
        L.cilindro((mx, my, 1.72), 0.10, 0.24, "#fff2c2", seg=12, borde=0.008, luz=True)
        L.bola((mx, my, 1.92), 0.065, "#ffae3d", (0.8, 0.8, 1.35), seg=10, anillos=6, borde=0, luz=True)
        L.cilindro((mx + 0.34, my + 0.15, 1.76), 0.08, 0.32, "#4d8058", seg=10, borde=0.008)
        L.bola((mx + 0.34, my + 0.15, 2.02), 0.12, "#ff6f7a", seg=10, anillos=6, borde=0.008)
        # 2 platos y copas
        for s in (-1, 1):
            L.cilindro((mx + s * 0.62, my - 0.12, 1.63), 0.22, 0.05, "#ffffff", seg=14, borde=0.008)
            silla(L, mx + s * 1.48, my + 0.08, c_mad="#5c341f", c_cojin="#9e2f38", giro_z=-s * 1.45, esc=0.92)

    # plantas altas, reloj de estación, lámparas colgantes y guirnaldas
    planta_maceta(L, -8.8, 2.45, esc=1.22, c_mac="#c99642", c_hoja="#4d8058", tipo="palma")
    planta_maceta(L, 8.8, 2.45, esc=1.22, c_mac="#c99642", c_hoja="#4d8058", tipo="palma")
    for lx in (-5.55, 0.0, 5.55):
        lampara_colgante(L, lx, 2.25, 8.2, 2.0, c_pant="#4d8058", r=0.52, tipo="globo" if lx == 0 else "campana")
    guirnalda_luces(L, (-9.8, 2.8, 7.2), (9.8, 2.8, 7.2), n=14, col_caida=0.52)
    return L.termina()


# ==================== 8. OFICINA ====================
def oficina():
    L = Lote(NOCHE)
    piso_franjas(L, "#667890", "#55667d", ancho=1.45, eje="Y", brillo=False)
    cuarto_caja(L, "#dde5ed", c_zocalo="#343b48", c_techo="#f5f8fa", c_lambrin="#3b5578", h_lambrin=0.75, brillo_pared=False)
    # columnas decorativas en madera roble a los lados del ventanal
    for cx in (-3.85, 3.85):
        L.caja((cx, 4.02, 4.2), (0.62, 0.28, 8.4), "#c89f72", borde=0.018)

    # gran ventanal panorámico piso-a-techo con rascacielos (¡luces de noche!)
    ventana(L, 0.0, 4.25, 6.85, 5.75, c_marco="#343b48", tema="rascacielos", persiana="#e4eaf0")

    # puesto ejecutivo izquierdo
    ex, ey = -5.65, 3.00
    L.caja((ex, ey, 1.46), (2.85, 1.32, 0.12), "#d4aa78", borde=0.018, bisel=0.03)
    L.caja((ex - 1.05, ey, 0.70), (0.68, 1.18, 1.38), "#343b48", borde=0.016, bisel=0.025)
    for cz in (0.42, 0.96):
        L.caja((ex - 1.05, ey - 0.60, cz), (0.54, 0.04, 0.34), "#465062", borde=0.008)
        L.caja((ex - 1.05, ey - 0.63, cz + 0.06), (0.20, 0.03, 0.04), "#b8c4cc", borde=0)
    L.tubo((ex + 1.25, ey - 0.50, 0.0), (ex + 1.25, ey - 0.50, 1.42), 0.055, "#343b48", seg=8, borde=0.008)
    L.tubo((ex + 1.25, ey - 0.50, 0.0), (ex + 1.25, ey + 0.50, 0.0), 0.05, "#343b48", seg=8, borde=0)
    L.tubo((ex + 1.25, ey + 0.50, 0.0), (ex + 1.25, ey + 0.50, 1.42), 0.055, "#343b48", seg=8, borde=0.008)
    # monitor panorámico, teclado, taza y lámpara
    L.caja((ex + 0.10, ey + 0.18, 2.08), (1.38, 0.10, 0.80), "#252b36", borde=0.014, bisel=0.02)
    L.caja((ex + 0.10, ey + 0.12, 2.08), (1.26, 0.02, 0.68), "#78d2f8", borde=0, luz=True)
    L.caja((ex + 0.10, ey + 0.18, 1.60), (0.18, 0.14, 0.24), "#465062", borde=0.008)
    L.caja((ex + 0.10, ey - 0.28, 1.54), (0.86, 0.30, 0.04), "#2c3440", borde=0.006)
    L.cilindro((ex + 0.96, ey - 0.18, 1.64), 0.09, 0.22, "#f5c242", seg=10, borde=0.008)
    lampara_mesa(L, ex - 0.95, ey + 0.15, 1.52, esc=0.72, c_base="#3ca0a8", c_pant="#fff3c8")
    # silla ergonómica turquesa
    L.cilindro((ex + 0.12, ey - 0.95, 0.16), 0.42, 0.08, "#343b48", seg=12, borde=0.010)
    L.tubo((ex + 0.12, ey - 0.95, 0.18), (ex + 0.12, ey - 0.95, 0.86), 0.07, "#343b48", seg=10, borde=0.010)
    L.caja((ex + 0.12, ey - 0.95, 0.92), (0.88, 0.82, 0.16), "#3ca0a8", borde=0.014, bisel=0.04)
    L.caja((ex + 0.12, ey - 1.32, 1.52), (0.84, 0.16, 1.05), "#3ca0a8", borde=0.014, bisel=0.05)

    # segundo puesto de trabajo a la derecha con laptop abierta
    dx, dy = 5.65, 3.00
    L.caja((dx, dy, 1.46), (2.75, 1.30, 0.12), "#d4aa78", borde=0.018, bisel=0.03)
    for sx in (-1.20, 1.20):
        for sy in (-0.50, 0.50):
            L.tubo((dx + sx, dy + sy, 0.0), (dx + sx, dy + sy, 1.42), 0.055, "#343b48", seg=8, borde=0.008)
    L.caja((dx - 0.18, dy - 0.05, 1.54), (0.95, 0.64, 0.06), "#b8c4cc", borde=0.010)
    L.caja((dx - 0.18, dy + 0.28, 1.86), (0.95, 0.06, 0.62), "#b8c4cc", borde=0.010, giro=(-0.18, 0, 0))
    L.caja((dx - 0.18, dy + 0.24, 1.86), (0.84, 0.02, 0.52), "#8ce0ff", borde=0, giro=(-0.18, 0, 0), luz=True)
    libros_fila(L, dx + 0.55, dy + 0.12, 1.52, n=3, esc=0.78, colores=("#e46555", "#f5c242", "#3ca0a8"))
    silla(L, dx - 0.15, dy - 0.95, c_mad="#343b48", c_cojin="#e46555", giro_z=2.95, esc=0.92)

    # archivero y dispensador de agua a la izquierda
    L.caja((-8.45, 3.45, 1.32), (1.35, 1.02, 2.60), "#9aa8b8", borde=0.018, bisel=0.03)
    for cz in (0.48, 1.12, 1.76, 2.34):
        L.caja((-8.45, 2.92, cz), (1.16, 0.04, 0.44), "#b2c0ce", borde=0.008)
        L.caja((-8.45, 2.89, cz + 0.06), (0.28, 0.03, 0.04), "#343b48", borde=0)
    # dispensador de agua con garrafón azul
    L.caja((-7.55, 3.45, 0.96), (0.68, 0.66, 1.88), "#f4f8fa", borde=0.016, bisel=0.04)
    L.cilindro((-7.55, 3.45, 2.30), 0.29, 0.80, "#6eb8ee", seg=16, borde=0.012)
    L.caja((-7.55, 3.10, 1.48), (0.36, 0.10, 0.10), "#e46555", borde=0)

    # pizarra blanca de vidrio con gráficas de colores (sin palabras)
    L.caja((6.05, 4.10, 4.15), (3.15, 0.10, 1.95), "#f8fafc", borde=0.018, bisel=0.02)
    for i, (bh, bc) in enumerate(((0.45, "#e46555"), (0.85, "#f5c242"), (1.18, "#3ca0a8"), (1.42, "#4a80d0"))):
        L.caja((5.0 + i * 0.42, 4.02, 3.42 + bh * 0.5), (0.28, 0.02, bh), bc, borde=0)
    L.cilindro((6.95, 4.02, 4.25), 0.46, 0.04, "#3ca0a8", seg=18, borde=0, giro=(math.pi * 0.5, 0, 0))
    L.cilindro((6.95, 4.00, 4.25), 0.30, 0.04, "#f5c242", seg=16, borde=0, giro=(math.pi * 0.5, 0, 0))

    # reloj, cuadros y plantas en las esquinas
    reloj_pared(L, -5.65, 5.25, r=0.52, c_aro="#343b48")
    cuadro_geo(L, -8.35, 4.55, 1.35, 1.15, tema="abstracto", c_marco="#343b48")
    planta_maceta(L, 8.55, 2.65, esc=1.22, c_mac="#f4f8fa", c_hoja="#449e62")
    planta_maceta(L, -3.55, 3.25, esc=0.85, c_mac="#e46555", c_hoja="#449e62", tipo="palma")

    # lámparas lineales colgantes
    for lx in (-5.2, 0.0, 5.2):
        L.tubo((lx, 1.8, 8.38), (lx, 1.8, 7.15), 0.025, "#343b48", seg=8, borde=0)
        L.caja((lx, 1.8, 7.12), (2.9, 0.28, 0.14), "#fffdf4", borde=0.012, luz=True)
    return L.termina()


# ==================== 9. SALÓN DE FIESTAS ====================
def salon_de_fiestas():
    L = Lote(NOCHE)
    piso_mosaico(L, "#f8f2fc", "#7d56b8", tam=1.35, brillo=True)
    # cuadros luminosos rosa y turquesa en la pista
    for lx, ly, lc in ((-2.7, 1.35, "#ff7ab8"), (1.35, 1.35, "#4dd4d0"), (-1.35, -1.35, "#ffd24c"), (2.7, -1.35, "#ff7ab8")):
        L.plano_z((lx, ly, 0.012), 1.28, 1.28, lc, luz=NOCHE)

    cuarto_caja(L, "#f0ddf7", c_franja="#fdf6ff", c_zocalo="#f0c451", c_techo="#e4d0f0", ancho_franja=0.58, paso_franja=1.25)

    # 2 grandes ventanales laterales con cortinaje dorado
    ventana(L, -7.2, 4.30, 2.75, 3.35, c_marco="#f0c451", tema="ciudad", cortinas=("#9b62cf", 1.2))
    ventana(L, 7.2, 4.30, 2.75, 3.35, c_marco="#f0c451", tema="ciudad", cortinas=("#9b62cf", 1.2))

    # cortina de tiras brillantes metálicas atrás del arco
    for i in range(-8, 9):
        L.plano_y((i * 0.40, 4.10, 2.85), 0.30, 5.20, "#ff9ec8" if i % 2 == 0 else "#ffe07d", brillo=True, luz=NOCHE)

    # gran arco de globos multicolores
    cols_g = ("#ff6f61", "#ffd24c", "#4dd4d0", "#b07ae8", "#ff7ab8", "#5ca8f5")
    n_g = 22
    for i in range(n_g):
        th = math.pi * (i / (n_g - 1))
        gx = math.cos(th) * 3.65
        gz = 0.55 + math.sin(th) * 4.55
        r0 = 0.46 if i % 3 == 0 else 0.38
        L.bola((gx, 3.72 - (i % 2) * 0.14, gz), r0, cols_g[i % len(cols_g)], seg=10, anillos=7, borde=0.015)

    # mesa principal de pastel centrada atrás (y=3.15)
    L.caja((0.0, 3.15, 0.88), (3.85, 1.55, 1.72), "#ff9ec8", borde=0.020, bisel=0.06)
    L.caja((0.0, 3.15, 1.78), (4.05, 1.68, 0.16), "#ffffff", borde=0.016, bisel=0.04)
    L.caja((0.0, 2.36, 1.58), (4.02, 0.08, 0.24), "#f0c451", borde=0.010, bisel=0.02)
    # pastel de 3 pisos con fresas y velitas encendidas
    L.cilindro((0.0, 3.15, 1.98), 0.72, 0.22, "#f0c451", seg=14, borde=0.012)  # base
    L.cilindro((0.0, 3.15, 2.32), 0.66, 0.48, "#fff4e6", seg=14, borde=0.014)
    L.cilindro((0.0, 3.15, 2.74), 0.48, 0.40, "#ff7ab8", seg=12, borde=0.013)
    L.cilindro((0.0, 3.15, 3.08), 0.30, 0.32, "#ffd24c", seg=12, borde=0.012)
    for vx in (-0.12, 0.0, 0.12):
        L.cilindro((vx, 3.15, 3.36), 0.032, 0.24, "#4dd4d0", seg=8, borde=0, sombra=False)
        L.bola((vx, 3.15, 3.52), 0.048, "#ffe26a", (0.7, 0.7, 1.4), seg=8, anillos=6, borde=0, luz=True)
    # cupcakes y vasos de colores en la mesa
    for cx_c in (-1.35, -0.95, 0.95, 1.35):
        L.cilindro((cx_c, 3.05, 1.98), 0.13, 0.22, "#5ca8f5" if cx_c < 0 else "#b07ae8", seg=10, borde=0.008)
        L.bola((cx_c, 3.05, 2.16), 0.14, "#fff8f0", (1, 1, 0.75), seg=8, anillos=5, borde=0.008)

    # regalos apilados con listón y moño a ambos lados
    regalos = [(-3.15, 3.05, 0.92, "#ff6f61", "#ffd24c"), (-2.65, 2.95, 0.56, "#4dd4d0", "#ff7ab8"), (3.15, 3.05, 0.92, "#5ca8f5", "#ffd24c"), (2.68, 2.95, 0.56, "#ff7ab8", "#ffffff")]
    for gx, gy, gt, gc, gl in regalos:
        L.caja((gx, gy, gt * 0.5), (gt, gt, gt), gc, borde=0.016, bisel=0.04)
        L.caja((gx, gy, gt * 0.5), (gt + 0.04, gt * 0.22, gt + 0.03), gl, borde=0, sombra=False)
        L.caja((gx, gy, gt * 0.5), (gt * 0.22, gt + 0.04, gt + 0.03), gl, borde=0, sombra=False)
        L.bola((gx, gy, gt + 0.10), gt * 0.18, gl, (1.4, 0.8, 0.7), seg=8, anillos=6, borde=0.010)

    # 2 bocinas grandes en pedestal
    for sx in (-5.65, 5.65):
        L.cilindro((sx, 3.05, 0.10), 0.48, 0.12, "#2a2833", seg=12, borde=0.012)
        L.tubo((sx, 3.05, 0.14), (sx, 3.05, 1.55), 0.08, "#2a2833", seg=8, borde=0.010)
        L.caja((sx, 3.05, 2.25), (1.18, 0.96, 1.72), "#2d2a3a", borde=0.020, bisel=0.06)
        L.toro(0.36, 0.06, "#4dd4d0", (sx, 2.56, 1.98), seg_maj=14, seg_min=6, borde=0.008, giro=(math.pi * 0.5, 0, 0), luz=NOCHE)
        L.toro(0.22, 0.045, "#ff7ab8", (sx, 2.56, 2.68), seg_maj=12, seg_min=6, borde=0.008, giro=(math.pi * 0.5, 0, 0), luz=NOCHE)

    # ramilletes de globos atados a pesas metálicas en el piso (nada flotando)
    for rx, ry in ((-4.30, 3.45), (4.30, 3.45), (-8.45, 2.85), (8.45, 2.85)):
        L.cilindro((rx, ry, 0.11), 0.15, 0.22, "#f0c451", seg=10, r2=0.10, borde=0.010)
        L.bola((rx, ry, 0.23), 0.08, "#ff7ab8" if rx < 0 else "#4dd4d0", (1.3, 1.0, 0.7), seg=8, anillos=6, borde=0.008)
        for i, (ox, oz) in enumerate(((-0.26, 3.35), (0.26, 3.55), (0.0, 3.95))):
            L.tubo((rx, ry, 0.20), (rx + ox, ry, oz - 0.30), 0.014, "#d8b464", seg=6, borde=0, sombra=False)
            L.bola((rx + ox, ry, oz), 0.38, cols_g[(i + int(abs(rx))) % len(cols_g)], (0.95, 0.95, 1.12), seg=10, anillos=7, borde=0.014)

    # esfera de disco brillante colgando al centro
    L.tubo((0.0, 1.4, 8.4), (0.0, 1.4, 7.15), 0.032, "#3a3542", seg=6, borde=0, sombra=False)
    L.bola((0.0, 1.4, 6.72), 0.58, "#e6ecf2", seg=14, anillos=9, borde=0.014, luz=True)
    for dx, dz, dc in ((-0.85, 6.9, "#ff7ab8"), (0.85, 6.6, "#4dd4d0"), (-0.55, 6.1, "#ffd24c"), (0.65, 7.2, "#ffe89e")):
        L.bola((dx, 1.2, dz), 0.09, dc, seg=8, anillos=5, borde=0, luz=True)

    # banderines, guirnaldas y reflectores altos (¡se luce en 9:16!)
    banderines(L, (-9.8, 3.3, 6.8), (9.8, 3.3, 6.8), n=14, col_caida=0.65)
    guirnalda_luces(L, (-9.8, 1.6, 7.6), (9.8, 1.6, 7.6), n=15, col_caida=0.55)
    return L.termina()


# ==================== 10. PARQUE ====================
def parque():
    L = Lote(NOCHE)
    cielo_exterior(L, y=14.2, x_lim=32.0, z_top=24.0)

    # pasto con franjas de podado hasta y=-20
    piso_franjas(L, "#6cc25b", "#59ad4c", x_min=-30.0, x_max=30.0, y_min=-20.0, y_max=14.2, ancho=2.4, eje="X", brillo=False)
    # camino central de arena/adoquín (top en z=0 donde caminan los personajes)
    L.caja((0, 0.25, -0.015), (60.0, 4.6, 0.04), "#e6cfa8", borde=0, brillo=False)
    for bx in range(-18, 20, 2):
        L.caja((bx, 2.58, 0.04), (1.88, 0.28, 0.12), "#d6c4a4", borde=0.010, brillo=False)
        L.caja((bx, -2.08, 0.04), (1.88, 0.28, 0.12), "#d6c4a4", borde=0.010, brillo=False)

    # colinas lejanas suaves + cerca baja blanca
    L.bola((-11, 12.2, 1.8), 7.8, "#6ab862", (1.45, 0.28, 0.65), seg=18, anillos=10, borde=0, brillo=False)
    L.bola((11, 12.4, 1.6), 8.2, "#59a856", (1.45, 0.28, 0.62), seg=18, anillos=10, borde=0, brillo=False)
    for fx in range(-16, 17, 2):
        L.caja((fx, 9.2, 0.52), (0.20, 0.16, 1.05), "#f6f0e4", borde=0.010)
    L.caja((0, 9.2, 0.78), (33.0, 0.10, 0.14), "#f6f0e4", borde=0.008)

    # fuente central redonda enmarcando el fondo (x=0, y=5.5)
    fx, fy = 0.0, 5.5
    L.toro(2.25, 0.28, "#c8c2b6", (fx, fy, 0.42), seg_maj=24, seg_min=10, borde=0.018)
    L.cilindro((fx, fy, 0.24), 2.15, 0.36, "#4dc4e0", seg=22, borde=0, brillo=True)
    L.cilindro((fx, fy, 0.95), 0.36, 1.45, "#d8d2c6", seg=14, r2=0.26, borde=0.016)
    L.cilindro((fx, fy, 1.62), 1.02, 0.22, "#c8c2b6", seg=18, r2=0.72, borde=0.015)
    L.cilindro((fx, fy, 1.75), 0.90, 0.06, "#5cd4ee", seg=16, borde=0, brillo=True)
    L.cilindro((fx, fy, 2.15), 0.18, 0.85, "#d8d2c6", seg=12, borde=0.012)
    L.cilindro((fx, fy, 2.66), 0.12, 0.34, "#a8e8f8", seg=10, r2=0.26, borde=0, brillo=True)
    L.toro(0.46, 0.055, "#e6faff", (fx, fy, 1.79), seg_maj=16, seg_min=6, borde=0, brillo=True)
    for ang_d in range(6):
        ang = ang_d * (2 * math.pi / 6)
        cx_a, cy_a = math.cos(ang), math.sin(ang)
        L.bola((fx + cx_a * 0.28, fy + cy_a * 0.28, 2.74), 0.095, "#cef5ff", (1, 1, 0.9), seg=8, anillos=5, borde=0, brillo=True)
        L.bola((fx + cx_a * 0.50, fy + cy_a * 0.50, 2.46), 0.090, "#bdf2ff", (0.85, 0.85, 1.25), seg=8, anillos=5, borde=0, brillo=True)
        L.bola((fx + cx_a * 0.66, fy + cy_a * 0.66, 2.08), 0.085, "#d8f8ff", (0.85, 0.85, 1.3), seg=8, anillos=5, borde=0, brillo=True)

    # 2 bancas de parque clásicas
    for bkx in (-4.4, 4.4):
        bky = 3.55
        for sx in (-0.98, 0.98):
            L.caja((bkx + sx, bky, 0.46), (0.14, 0.72, 0.92), "#2d3340", borde=0.012)
        L.caja((bkx, bky - 0.04, 0.68), (2.35, 0.68, 0.12), "#9c6238", borde=0.014, bisel=0.02)
        for bz in (1.04, 1.32):
            L.caja((bkx, bky + 0.30, bz), (2.35, 0.10, 0.22), "#9c6238", borde=0.014, bisel=0.02)

    # 2 farolas simétricas que enmarcan la fuente sin tapar a los personajes
    for flx in (-6.5, 6.5):
        farola(L, flx, 3.85, h=4.9, c_poste="#2c3e36")

    # bote de basura verde y bebedero de piedra
    L.cilindro((-2.95, 3.15, 0.62), 0.34, 1.22, "#3f8c56", seg=14, borde=0.014)
    L.cilindro((2.95, 3.40, 0.68), 0.26, 1.32, "#c8c2b6", seg=14, borde=0.014)
    L.cilindro((2.95, 3.40, 1.38), 0.36, 0.16, "#d8d2c6", seg=14, borde=0.012)

    # resbaladilla colorida atrás-derecha
    sx, sy = 6.95, 6.65
    for lx in (-0.65, 0.65):
        for ly in (-0.65, 0.65):
            L.tubo((sx + lx, sy + ly, 0.0), (sx + lx, sy + ly, 3.25), 0.09, "#3a72d0", seg=10, borde=0.012)
    L.caja((sx, sy, 2.25), (1.52, 1.52, 0.16), "#e44c44", borde=0.016, bisel=0.03)
    L.cono((sx, sy, 3.75), 1.38, 1.15, "#3a72d0", seg=4, borde=0.018, giro=(0, 0, math.pi * 0.25))
    # rampa amarilla
    L.caja((sx - 1.62, sy, 1.16), (2.95, 0.88, 0.16), "#ffd24c", borde=0.016, bisel=0.03, giro=(0, -0.78, 0))
    # escalerita
    for i in range(4):
        L.caja((sx + 0.95 + i * 0.22, sy, 0.45 + i * 0.48), (0.16, 0.82, 0.10), "#ffd24c", borde=0.010)

    # columpio atrás-izquierda
    qx, qy = -6.85, 6.95
    for s in (-1, 1):
        px_a = qx + s * 1.65
        L.tubo((px_a, qy - 0.95, 0.0), (px_a, qy, 3.25), 0.09, "#e44c44", seg=10, borde=0.012)
        L.tubo((px_a, qy + 0.95, 0.0), (px_a, qy, 3.25), 0.09, "#e44c44", seg=10, borde=0.012)
    L.tubo((qx - 1.75, qy, 3.25), (qx + 1.75, qy, 3.25), 0.10, "#ffd24c", seg=10, borde=0.012)
    for ox in (-0.65, 0.65):
        for cs in (-0.25, 0.25):
            L.tubo((qx + ox + cs, qy, 3.22), (qx + ox + cs, qy, 1.05), 0.025, "#3a404c", seg=6, borde=0)
        L.caja((qx + ox, qy, 1.02), (0.68, 0.36, 0.09), "#3a72d0", borde=0.010, bisel=0.02)

    # árboles frondosos, pinos y arbustos con flores
    arbol(L, -9.8, 4.65, esc=1.22, c_hoja="#48a856")
    arbol(L, -5.2, 8.15, esc=1.08, c_hoja="#3f944e", tipo="pino")
    arbol(L, -1.8, 8.65, esc=1.22, c_hoja="#4ea85a")
    arbol(L, 2.2, 8.45, esc=1.12, c_hoja="#3b8f4a", tipo="pino")
    arbol(L, 5.4, 8.05, esc=1.06, c_hoja="#52b05c")
    arbol(L, 9.8, 4.55, esc=1.25, c_hoja="#48a856")

    arbusto(L, -7.8, 3.25, esc=0.92, flores=("#ff7aa2", "#ffe05c", "#ffffff"))
    arbusto(L, 7.8, 3.25, esc=0.92, flores=("#ffd24c", "#ff7aa2", "#b08cf0"))
    arbusto(L, -2.1, 4.65, esc=0.72, flores=("#ffffff", "#ff9e7d"))
    arbusto(L, 2.1, 4.65, esc=0.72, flores=("#ffe05c", "#ff7aa2"))

    # estanque pequeño con patito amarillo y piedras
    ex, ey = -10.8, 7.55
    L.bola((ex, ey, 0.02), 1.85, "#52c4e0", (1.25, 0.90, 0.05), seg=18, anillos=8, borde=0, brillo=True)
    L.bola((ex + 0.35, ey - 0.15, 0.16), 0.18, "#ffd24c", (1.2, 0.85, 0.8), seg=10, anillos=6, borde=0.008)
    L.bola((ex + 0.50, ey - 0.15, 0.30), 0.12, "#ffd24c", seg=10, anillos=6, borde=0.008)
    for rx, ry, rs in ((-1.8, -0.6, 0.35), (1.7, 0.4, 0.30), (-0.8, 1.3, 0.28)):
        L.bola((ex + rx, ey + ry, 0.14), rs, "#9ea4ac", (1.2, 1.0, 0.65), seg=10, anillos=6, borde=0.010)
    return L.termina()


LUGARES = {
    "cuarto": cuarto,
    "sala": sala,
    "cocina": cocina,
    "calle": calle,
    "escuela": escuela,
    "hospital": hospital,
    "restaurante": restaurante,
    "oficina": oficina,
    "salon_de_fiestas": salon_de_fiestas,
    "parque": parque,
}


def arma(n, noche=False):
    global NOCHE
    NOCHE = bool(noche)
    return LUGARES[n]()
