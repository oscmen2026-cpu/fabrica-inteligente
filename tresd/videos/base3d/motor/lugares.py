# Los lugares. Cada función arma el fondo completo; los personajes se paran en y=0, entre x=-4 y x=4.
from base import bola, caja, tubo


def cuarto():
    caja((0, 3.2, 2.6), (16, 0.2, 7), "#ffc9a0", 0, 0); caja((0, 0, -0.1), (16, 9, 0.2), "#c98a5a", 0, 0); caja((-3.6, 2.6, 1.1), (2.4, 0.9, 2.2), "#9a5a34")
    for k in range(5): caja((-4.4 + k * 0.38, 2.1, 1.55), (0.28, 0.3, 0.8 + 0.1 * (k % 3)), ("#e8433a", "#3a6fd0", "#3f9a50", "#ffb51f")[k % 4], 0.02, 0.02)
    caja((3.6, 2.0, 0.55), (3, 2, 0.7), "#3a6fd0"); caja((2.7, 2.2, 1.05), (0.9, 1.1, 0.3), "#ffffff"); caja((1.0, 3.05, 3.1), (1.9, 0.1, 1.6), "#8fd0ff", 0.03, 0.03)


def calle():
    caja((0, 9, 5), (40, 0.2, 14), "#8fd6ff", 0, 0); caja((0, 0, -0.1), (40, 5, 0.2), "#d8cfc4", 0, 0); caja((0, -5, -0.15), (40, 5, 0.2), "#5a5d6e", 0, 0)
    for k, c in enumerate(("#ff9a7a", "#ffd25a", "#9ad17a", "#b98cf0", "#ff9ec4")): caja((-8 + k * 4, 5, 2.4), (3.6, 2, 4.8 + k % 2), c, 0.04); caja((-8 + k * 4, 3.95, 1.0), (0.9, 0.1, 2.0), "#7a4a2a"); [caja((-8 + k * 4 + x, 3.95, 3.3), (0.8, 0.1, 0.9), "#eaf7ff") for x in (-0.9, 0.9)]


LUGARES = {"cuarto": cuarto, "calle": calle}
def arma(n): return LUGARES[n]()
