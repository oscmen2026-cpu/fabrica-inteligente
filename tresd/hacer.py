"""Reparte y junta un video 3D. Python puro + ffmpeg. Lo que viaja en la rama ep-<id>: tresd/videos/<id>/{motor/*.py, escena.json, voz.tiempos.json, voz.mp3, meta.json}"""
import glob, json, math, os, re, subprocess, sys
que, ID = sys.argv[1], re.sub(r"[^a-z0-9-]", "", os.environ["ID"].strip())
D, FPS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "videos", ID), 12
J = lambda f, d=None: json.load(open(os.path.join(D, f), encoding="utf-8")) if os.path.exists(os.path.join(D, f)) else d
M = J("meta.json", {})
sale = lambda k, v: open(os.environ.get("GITHUB_OUTPUT", "/dev/stdout"), "a").write(f"{k}={v}\n")
os.makedirs("out", exist_ok=True)


def blender(cuadros, log):
    r = subprocess.run(["xvfb-run", "-a", "blender", "-b", "--python-exit-code", "1", "--python", f"{D}/motor/motor.py", "--", f"{D}/escena.json", f"{D}/voz.tiempos.json", "out/c", cuadros], capture_output=True, text=True, timeout=5 * 3600)
    t = r.stdout + "\n" + r.stderr; print(t[-6000:]); open(log, "a", encoding="utf-8").write(t[-9000:]); return r.returncode


if que == "plan":
    n = math.ceil((J("voz.tiempos.json")["duracion"] + 1.5) * FPS)
    if M.get("modo") == "prueba": L = ["00:" + M["cuadros"]]
    else: k = min(14, max(1, math.ceil(n / 160))); L = [f"{i:02d}:{n * i // k}-{n * (i + 1) // k - 1}" for i in range(k)]
    sale("partes", json.dumps(L))
elif que == "parte":
    p, c = os.environ["PARTE"].split(":"); mal = blender(c, "out/log.txt")
    if mal and M.get("modo") != "prueba": sys.exit("Blender falló")
else:
    F = sorted(glob.glob("out/c/*.jpg"))
    if M.get("modo") == "prueba":
        import shutil
        # una hoja con todas las fotos y su número de cuadro
        if F:
            n = len(F); col = 3 if n > 4 else 2; w = 620 if not M.get("vertical") else 340
            for i, f in enumerate(F): subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f, "-vf", f"scale={w}:-2,drawtext=text='{int(os.path.basename(f)[:5])}':x=10:y=10:fontsize=30:fontcolor=white:box=1:boxcolor=black@0.7:boxborderw=6", f"out/h{i:03d}.png"], check=True)
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "out/h%03d.png", "-vf", f"tile={col}x{math.ceil(n / col)}:padding=6", "-frames:v", "1", "-q:v", "3", "out/hoja.jpg"], check=True)
            for i, f in enumerate(F): shutil.copy(f, f"out/g{i:03d}.jpg")
            if M.get("portada"): shutil.copy(F[-1], "out/portada.jpg")
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "1", "-i", "out/g%03d.jpg", "-pix_fmt", "yuv420p", "-r", "12", "out/video.mp4"], check=True)
            import base64
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "out/hoja.jpg", "-vf", "scale=1000:-2", "-q:v", "6", "out/mini.jpg"], check=True); b = base64.b64encode(open("out/mini.jpg", "rb").read()).decode()
            for i in range(0, len(b), 4000): print("B64", b[i:i + 4000])
        else: open("out/video.mp4", "wb").write(b"0" * 2000)
        sys.exit(0)
    import numpy as np
    SR, tot = 48000, len(F) / FPS
    def lee(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2)
    sys.path.insert(0, f"{D}/motor"); import planos
    E, T = J("escena.json"), J("voz.tiempos.json"); L, mez, son = planos.resuelve(E, T), np.zeros((int(tot * SR) + SR, 2), np.float32), os.environ.get("SONIDOS", "")
    hay = lambda c, k: next(iter(glob.glob(f"{son}/{c}/*{re.sub(r'[^a-z0-9_-]', '', str(k))}*.*")), None)
    def suma(f, en, g, dura=None, baja=None):
        a = lee(f); i = int(en * SR); N = min(len(mez) - i, int((dura or 1e9) * SR))
        if N <= 0: return
        if dura and len(a) < N: a = np.tile(a, (math.ceil(N / len(a)), 1))
        a = a[:N] * g
        if dura: x = np.arange(len(a)) / SR; a = a * np.clip(np.minimum(x, x[-1] - x), 0, 1)[:, None]
        if baja is not None: a = a * baja[i:i + len(a), None]
        mez[i:i + len(a)] += a
    voz = np.ones(len(mez), np.float32)
    for p in T["palabras"]: voz[int(max(0, p["ini"] - 0.15) * SR):int((p["fin"] + 0.3) * SR)] = 0.5
    for p in L:
        for s in p.get("sonidos", []):
            f = hay("sfx", s.get("k"))
            if f: suma(f, p["ini"] + float(s.get("en", 0)), 0.22)
    Mu = E.get("musica", []); ini = [next((p["ini"] for p in L if p["ini"] >= float(m.get("t", 0)) - 0.01), 0) for m in Mu]
    for m, a, b in zip(Mu, ini, ini[1:] + [tot]):
        f = hay("musica", m.get("k"))
        if f: suma(f, a, 0.075, b - a, voz)
    import wave
    w = wave.open("out/fondo.wav", "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mez[: int(tot * SR)], -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(FPS), "-pattern_type", "glob", "-i", "out/c/*.jpg", "-i", "out/fondo.wav", "-i", f"{D}/voz.mp3", "-filter_complex", "[2:a]aresample=48000,aformat=channel_layouts=stereo[v];[1:a][v]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]", "-map", "0:v", "-map", "[a]", "-r", "24", "-c:v", "libx264", "-crf", "19", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", "out/video.mp4"], check=True)
