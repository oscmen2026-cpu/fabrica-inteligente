# Revisa una escena sin abrir Blender:  python revisa.py escena.json voz.tiempos.json   → «BIEN» o la lista de lo que falla.
import ast, json, os, sys
import planos
AQUI = os.path.dirname(os.path.abspath(__file__))


def claves(archivo, nombre):
    for n in ast.parse(open(os.path.join(AQUI, archivo), encoding="utf-8").read()).body:
        if isinstance(n, ast.Assign) and getattr(n.targets[0], "id", "") == nombre and isinstance(n.value, ast.Dict): return {k.value for k in n.value.keys}
    return set()


def main():
    E, T, mal = json.load(open(sys.argv[1], encoding="utf-8")), json.load(open(sys.argv[2], encoding="utf-8")), []
    V = {"lugar": claves("lugares.py", "LUGARES"), "pose": claves("personajes.py", "POSES"), "cara": claves("personajes.py", "CARAS"), "k": claves("objetos.py", "OBJETOS")}
    for i, p in enumerate(E.get("planos", [])):
        if p.get("lugar") not in V["lugar"]: mal.append(f"plano {i}: no existe el lugar «{p.get('lugar')}»")
        for a in p.get("actores", []):
            if a.get("q") not in E.get("personajes", {}): mal.append(f"plano {i}: no existe el personaje «{a.get('q')}»")
            for c in ("pose", "cara"):
                if c in a and a[c] not in V[c]: mal.append(f"plano {i}: no existe la {c} «{a[c]}»")
        for o in p.get("objetos", []):
            if o.get("k") not in V["k"]: mal.append(f"plano {i}: no existe el objeto «{o.get('k')}»")
    try:
        L = planos.resuelve(E, T); mal += [f"plano {i}: dura {p['fin'] - p['ini']:.1f} s, es demasiado" for i, p in enumerate(L) if p["fin"] - p["ini"] > 4.5]
    except Exception as e: mal.append(str(e))
    print("BIEN" if not mal else "\n".join(mal[:40]))


if __name__ == "__main__": main()
