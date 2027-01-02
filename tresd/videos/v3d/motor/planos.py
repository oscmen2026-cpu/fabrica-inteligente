# Lee escena.json y saca en qué segundo empieza y termina cada plano. Python puro: también lo usa revisa.py sin Blender.
import re, unicodedata


def limpio(s): return re.sub(r"[^a-z0-9ñ ]", "", "".join(c for c in unicodedata.normalize("NFD", s.lower()) if unicodedata.category(c) != "Mn")).split()


def resuelve(E, T):
    """«t» puede ser un segundo o unas palabras de la voz; las palabras se buscan después del plano anterior"""
    W = [(x, p["ini"]) for p in T.get("palabras", []) for x in limpio(p["p"])]; L, desde, antes = [], 0, 0.0
    for n, p in enumerate(E["planos"]):
        t = p.get("t", 0)
        if isinstance(t, str):
            q = limpio(t); k = next((i for i in range(desde, len(W) - len(q) + 1) if [w for w, _ in W[i:i + len(q)]] == q), None)
            if k is None: raise ValueError(f"plano {n}: la voz no dice «{t}» después del segundo {antes:.1f}")
            desde, t = k + 1, W[k][1]
        if n == 0: t = 0.0
        if t < antes: raise ValueError(f"plano {n}: empieza en {t:.2f}, antes que el plano anterior ({antes:.2f})")
        L.append({**p, "ini": float(t)}); antes = float(t)
    fin = T.get("duracion", 0) + 1.5
    for a, b in zip(L, L[1:] + [None]): a["fin"] = b["ini"] if b else max(fin, a["ini"] + 1)
    return L


def hablando(T, t): return 1.0 if any(p["ini"] <= t <= p["fin"] for p in T.get("palabras", [])) else 0.0
