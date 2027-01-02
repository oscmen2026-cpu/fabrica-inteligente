# Prueba: un muñeco de caricatura en 3D en su cuarto; mide los segundos por cuadro con cada motor de dibujo
import bpy, math, time, sys, json
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; C = bpy.context
def hexa(h): return tuple(((int(h[i:i+2], 16) / 255) ** 2.2) for i in (1, 3, 5)) + (1,)
TINTA = None
def mat(n, c, brillo=0.0, toon=True):
    m = bpy.data.materials.new(n); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); out = t.nodes.new("ShaderNodeOutputMaterial")
    b = t.nodes.new("ShaderNodeBsdfPrincipled"); b.inputs["Base Color"].default_value = hexa(c); b.inputs["Roughness"].default_value = 0.35 if brillo else 0.75; t.links.new(b.outputs[0], out.inputs[0]); return m
def contorno(o, g=0.03):
    global TINTA
    if not TINTA:
        TINTA = bpy.data.materials.new("tinta"); TINTA.use_nodes = True; TINTA.use_backface_culling = True; t = TINTA.node_tree; t.nodes.clear(); out = t.nodes.new("ShaderNodeOutputMaterial"); e = t.nodes.new("ShaderNodeEmission"); e.inputs[0].default_value = (0.005, 0.004, 0.006, 1); tr = t.nodes.new("ShaderNodeBsdfTransparent"); mx = t.nodes.new("ShaderNodeMixShader"); ge = t.nodes.new("ShaderNodeNewGeometry")
        t.links.new(ge.outputs["Backfacing"], mx.inputs[0]); t.links.new(e.outputs[0], mx.inputs[1]); t.links.new(tr.outputs[0], mx.inputs[2]); t.links.new(mx.outputs[0], out.inputs[0])
    o.data.materials.append(TINTA); s = o.modifiers.new("borde", "SOLIDIFY"); s.thickness = -g; s.offset = -1; s.use_flip_normals = True; s.material_offset = 1; s.use_rim = False
def bola(p, r, m, e=(1, 1, 1), borde=True):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=r, location=p); o = C.object; o.scale = e; bpy.ops.object.shade_smooth(); o.data.materials.append(m); borde and contorno(o); return o
def caja(p, t, m, borde=True, bisel=0.05):
    bpy.ops.mesh.primitive_cube_add(size=1, location=p); o = C.object; o.scale = t; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); b = o.modifiers.new("b", "BEVEL"); b.width = bisel; b.segments = 3; o.data.materials.append(m); borde and contorno(o, 0.025); return o
def tubo(a, b, r, m):
    from mathutils import Vector
    a, b = Vector(a), Vector(b); d = b - a; bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=r, depth=d.length, location=(a + b) / 2); o = C.object; o.rotation_euler = d.to_track_quat("Z", "Y").to_euler(); bpy.ops.object.shade_smooth(); o.data.materials.append(m); contorno(o); bola(a, r, m); bola(b, r, m); return o
turq, ama, azul, bl, ng, mad, pared, rojo, piso, verde = (mat(n, c, b) for n, c, b in (("turq", "#3cc8b4", 1), ("ama", "#ffb51f", 0), ("azul", "#3a3f6a", 0), ("bl", "#ffffff", 1), ("ng", "#14080c", 1), ("mad", "#9a5a34", 0), ("pared", "#ffc9a0", 0), ("rojo", "#e8433a", 1), ("piso", "#c98a5a", 0), ("verde", "#3f9a50", 0)))
# cuarto
caja((0, 3.2, 2.2), (12, 0.2, 6), pared, False); caja((0, 0, -0.1), (12, 8, 0.2), piso, False); caja((-3.4, 2.6, 1.1), (2.4, 0.9, 2.2), mad); [caja((-3.4 + k * 0.36 - 0.8, 2.2, 1.55), (0.28, 0.35, 0.8 + 0.1 * (k % 3)), (rojo, azul, verde, ama)[k % 4], True, 0.02) for k in range(5)]
caja((3.3, 2.0, 0.55), (3, 2, 0.7), azul); caja((2.4, 2.2, 1.05), (0.9, 1.1, 0.3), bl); caja((1.3, 3.05, 3.1), (1.9, 0.1, 1.6), verde, True, 0.03); tubo((-1.9, 2.3, 0), (-1.9, 2.3, 2.6), 0.05, mad); bola((-1.9, 2.3, 2.8), 0.38, ama, (1, 1, 0.8))
# muñeco
cab = bola((0, 0, 2.55), 0.82, turq); bola((0, 0, 1.35), 0.5, ama, (1, 0.8, 1.2)); tubo((-0.22, 0, 0.9), (-0.24, 0, 0.2), 0.16, azul); tubo((0.22, 0, 0.9), (0.24, 0, 0.2), 0.16, azul); bola((-0.26, -0.1, 0.1), 0.2, rojo, (1, 1.5, 0.7)); bola((0.26, -0.1, 0.1), 0.2, rojo, (1, 1.5, 0.7))
tubo((-0.42, 0, 1.65), (-0.85, -0.2, 1.25), 0.13, ama); bola((-0.92, -0.25, 1.15), 0.17, turq); tubo((0.42, 0, 1.65), (0.9, -0.3, 2.0), 0.13, ama); bola((0.97, -0.36, 2.1), 0.17, turq)
for x in (-0.28, 0.28): bola((x, -0.7, 2.65), 0.23, bl, (0.85, 0.5, 1.15)); bola((x + 0.04, -0.84, 2.65), 0.09, ng, (1, 0.5, 1), False); q = tubo((x - 0.18, -0.74, 3.0), (x + 0.18, -0.74, 3.05), 0.045, ng)
bola((0, -0.76, 2.2), 0.16, ng, (1, 0.45, 0.8), False); tubo((0, 0, 3.3), (0.16, 0, 3.62), 0.09, turq)
taza = bola((1.55, -0.5, 2.7), 0.24, rojo)
for f, z in ((1, 2.6), (12, 2.95), (24, 2.6)): taza.location.z = z; taza.keyframe_insert("location", frame=f); cab.rotation_euler.z = (z - 2.6) * 0.5; cab.keyframe_insert("rotation_euler", frame=f)
# luz y cámara
bpy.ops.object.light_add(type="AREA", location=(-3, -4, 6)); l = C.object; l.data.energy = 650; l.data.size = 4; l.rotation_euler = (0.75, 0, -0.5); bpy.ops.object.light_add(type="AREA", location=(5, -3, 3)); l = C.object; l.data.energy = 180; l.data.size = 5; l.data.color = (0.75, 0.85, 1); l.rotation_euler = (1.2, 0, 1.0)
S.world = bpy.data.worlds.new("m"); S.world.use_nodes = True; S.world.node_tree.nodes["Background"].inputs[0].default_value = (1, 0.85, 0.7, 1); S.world.node_tree.nodes["Background"].inputs[1].default_value = 0.45
bpy.ops.object.camera_add(location=(0.3, -7.2, 2.3), rotation=(math.radians(88), 0, math.radians(2))); S.camera = C.object; C.object.data.lens = 42
S.view_settings.view_transform = "Standard"; S.render.resolution_x, S.render.resolution_y = 1920, 1080; S.render.image_settings.file_format = "JPEG"; S.render.use_persistent_data = True
res = {}
def prueba(nombre, n=4):
    t = []
    for f in range(1, n + 1):
        S.frame_set(f * 3); S.render.filepath = f"//out3d/{nombre}-{f}.jpg" if bpy.data.filepath else f"{sys.argv[-1]}/{nombre}-{f}.jpg"; a = time.time(); bpy.ops.render.render(write_still=True); t.append(round(time.time() - a, 2))
    res[nombre] = t; print("MEDIDA", nombre, t, flush=True)
S.render.engine = "CYCLES"; S.cycles.device = "CPU"; S.cycles.use_denoising = True; S.cycles.max_bounces = 2; S.cycles.samples = 8; S.render.resolution_percentage = 67; prueba("cycles720")
S.cycles.samples = 4; S.cycles.use_adaptive_sampling = True; S.cycles.adaptive_threshold = 0.1; prueba("rapido720")
S.render.engine = "BLENDER_WORKBENCH"; S.render.resolution_percentage = 100; S.display.shading.light = "STUDIO"; S.display.shading.color_type = "MATERIAL"; S.display.shading.show_shadows = True; S.display.shading.show_cavity = True; S.display.render_aa = "8"
for m in bpy.data.materials:
    b = next((n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None); m.diffuse_color = b.inputs["Base Color"].default_value if b else (0, 0, 0, 1)
S.display.shading.show_backface_culling = True; prueba("workbench1080")
json.dump(res, open(f"{sys.argv[-1]}/medidas.json", "w"))
