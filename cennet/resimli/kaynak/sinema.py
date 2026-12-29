"""Oyunun 3B sinematikleri. Her şey kodla kurulur, hazır model yoktur.
Kullanım: python sinema.py <tas|kapi|saat|agac> <çıktı klasörü> [kare kare ...]   (kare verilmezse hepsi; var olan kare atlanır)"""
import bpy, math, random, os, sys, time
from mathutils import Vector, noise
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; S.render.engine = 'CYCLES'; C = S.cycles; C.device = 'CPU'; TASLAK = os.environ.get('TASLAK'); C.samples = 10 if TASLAK else 24; C.use_denoising = True; C.max_bounces = 6; C.volume_bounces = 0; C.caustics_reflective = C.caustics_refractive = False
S.render.resolution_x, S.render.resolution_y = (480, 340) if TASLAK else (960, 680); S.render.fps = 24; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.render.use_persistent_data = True
O = bpy.ops; R = math.radians
def son(): return bpy.context.object
def mat(ad, renk=(.8, .8, .8), puruz=.4, metal=0, isi=None, guc=0, cam=0):
    m = bpy.data.materials.new(ad); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*renk, 1); b.inputs['Roughness'].default_value = puruz; b.inputs['Metallic'].default_value = metal; b.inputs['Transmission Weight'].default_value = cam
    if isi: b.inputs['Emission Color'].default_value = (*isi, 1); b.inputs['Emission Strength'].default_value = guc
    return m
def bsdf(m): return m.node_tree.nodes['Principled BSDF']
def dunya(alt, ust, guc=1):
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; N = w.node_tree; bg = N.nodes['Background']; t = N.nodes.new('ShaderNodeTexCoord'); s = N.nodes.new('ShaderNodeSeparateXYZ'); r = N.nodes.new('ShaderNodeValToRGB'); N.links.new(t.outputs['Generated'], s.inputs[0]); N.links.new(s.outputs['Z'], r.inputs[0]); N.links.new(r.outputs[0], bg.inputs[0]); r.color_ramp.elements[0].color = (*alt, 1); r.color_ramp.elements[1].color = (*ust, 1); r.color_ramp.elements[1].position = .55; bg.inputs[1].default_value = guc; return bg
def anahtar(o, yol, *kv, i=-1):
    for k, v in kv:
        if i >= 0: getattr(o, yol)[i] = v; o.keyframe_insert(yol, index=i, frame=k)
        else: setattr(o, yol, v); o.keyframe_insert(yol, frame=k)
def isik(tur, yer, guc, renk=(1, 1, 1), boy=1, don=(0, 0, 0)):
    O.object.light_add(type=tur, location=yer, rotation=[R(a) for a in don]); o = son(); o.data.energy = guc; o.data.color = renk
    if tur == 'AREA': o.data.size = boy; o.visible_glossy = False
    elif tur == 'SUN': o.data.angle = boy
    else: o.data.shadow_soft_size = boy
    return o
def kamera(yer, bak, lens=45, f=2.4):
    O.object.camera_add(location=yer); k = son(); h = bpy.data.objects.new('hedef', None); S.collection.objects.link(h); h.location = bak; c = k.constraints.new('TRACK_TO'); c.target = h; c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'; k.data.lens = lens; k.data.dof.use_dof = True; k.data.dof.focus_object = h; k.data.dof.aperture_fstop = f; S.camera = k; return k, h
def zemin_islak():
    O.mesh.primitive_plane_add(size=500); o = son(); m = mat('zemin', (.03, .035, .045), .2); N = m.node_tree; t = N.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 1.3; t.inputs['Detail'].default_value = 8; r = N.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .42; r.color_ramp.elements[0].color = (.03,) * 3 + (1,); r.color_ramp.elements[1].position = .62; r.color_ramp.elements[1].color = (.5,) * 3 + (1,); N.links.new(t.outputs[0], r.inputs[0]); N.links.new(r.outputs[0], bsdf(m).inputs['Roughness'])
    t2 = N.nodes.new('ShaderNodeTexNoise'); t2.inputs['Scale'].default_value = 14; t2.inputs['Detail'].default_value = 9; b = N.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .16; N.links.new(t2.outputs[0], b.inputs['Height']); N.links.new(b.outputs[0], bsdf(m).inputs['Normal']); o.data.materials.append(m); return o
def tas_yap(yer, boy, tohum):
    O.mesh.primitive_ico_sphere_add(subdivisions=6, radius=boy, location=yer); o = son(); rn = Vector((tohum * 7.3, tohum * 3.1, tohum))
    for v in o.data.vertices:
        n = v.co.normalized(); d = noise.fractal(n * 1.3 + rn, 1, 2, 6) * .3 + abs(noise.noise(n * 2.6 + rn)) * -.24; v.co = n * boy * (1 + d); v.co.z *= .8
    O.object.shade_smooth(); m = mat('tas%d' % tohum, (.17, .17, .18), .62); N = m.node_tree; tc = N.nodes.new('ShaderNodeTexCoord'); no = N.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 5; no.inputs['Detail'].default_value = 10; N.links.new(tc.outputs['Object'], no.inputs['Vector']); b = N.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .6; b.inputs['Distance'].default_value = .06; N.links.new(no.outputs[0], b.inputs['Height']); N.links.new(b.outputs[0], bsdf(m).inputs['Normal'])
    cr = N.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = (.05, .055, .065, 1); cr.color_ramp.elements[1].color = (.3, .29, .28, 1); N.links.new(no.outputs[0], cr.inputs[0]); N.links.new(cr.outputs[0], bsdf(m).inputs['Base Color'])
    # çatlaklar: Voronoi kenarları ışır
    mx = N.nodes.new('ShaderNodeMixRGB'); mx.inputs[0].default_value = .16; N.links.new(tc.outputs['Object'], mx.inputs[1]); N.links.new(no.outputs['Color'], mx.inputs[2]); vo = N.nodes.new('ShaderNodeTexVoronoi'); vo.feature = 'DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value = 1.9 / boy; N.links.new(mx.outputs[0], vo.inputs['Vector']); ml = N.nodes.new('ShaderNodeMath'); ml.operation = 'LESS_THAN'; N.links.new(vo.outputs['Distance'], ml.inputs[0]); ml.inputs[1].default_value = 0; mu = N.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; N.links.new(ml.outputs[0], mu.inputs[0]); mu.inputs[1].default_value = 0; bsdf(m).inputs['Emission Color'].default_value = (1, .3, .035, 1); N.links.new(mu.outputs[0], bsdf(m).inputs['Emission Strength']); o.data.materials.append(m); return o, ml.inputs[1], mu.inputs[1]
def zerre(n, kutu, ilk, son_, guc=14, tohum=3, r=(.005, .015)):
    random.seed(tohum); m = mat('zerre', (1, .7, .3), isi=(1, .36, .06), guc=guc * .42); O.mesh.primitive_uv_sphere_add(segments=8, ring_count=6, radius=1); t = son(); t.data.materials.append(m); t.location = (0, 0, -50)
    for i in range(n):
        o = bpy.data.objects.new('z', t.data); S.collection.objects.link(o); x, y = random.uniform(-kutu[0], kutu[0]), random.uniform(-kutu[1], kutu[1]); b = random.uniform(*r); f = ilk + random.random() * (son_ - ilk); h = random.uniform(.5, 1) * kutu[2]
        for k in range(6): q = k / 5; o.location = (x + math.sin(q * 5 + i) * .22, y + math.cos(q * 4 + i) * .2, .05 + h * q); o.keyframe_insert('location', frame=f + q * 90)
        o.scale = (0,) * 3; o.keyframe_insert('scale', frame=f - 1); o.scale = (b,) * 3; o.keyframe_insert('scale', frame=f + 10)

def tas():
    S.frame_end = 120; dunya((.012, .02, .04), (.01, .015, .035)); z = zemin_islak(); O.rigidbody.object_add(type='PASSIVE'); z.rigid_body.friction = .9; z.rigid_body.restitution = .15
    bpy.context.view_layer.objects.active = z; z.select_set(True)
    for i, (x, y, b, f) in enumerate([(-.1, .1, .62, 1), (-1.35, .5, .42, 6), (1.25, .25, .5, 11), (.55, -.85, .3, 15), (-.75, -.75, .27, 19), (.3, 1.4, .46, 8)]):
        o, esik, guc = tas_yap((x, y, 2.6 + f * .16), b, i + 1); o.rotation_euler = (i, i * 2, i * .7); O.rigidbody.object_add(); o.rigid_body.mass = b * 20; o.rigid_body.friction = .9; o.rigid_body.restitution = .12; o.rigid_body.angular_damping = .5
        g = 50 + i * 5; esik.default_value = 0; esik.keyframe_insert('default_value', frame=g); esik.default_value = .075; esik.keyframe_insert('default_value', frame=g + 48); guc.default_value = 0; guc.keyframe_insert('default_value', frame=g); guc.default_value = 7; guc.keyframe_insert('default_value', frame=g + 40)
    zerre(170, (2.6, 2, 3), 70, 112); l = isik('POINT', (0, 0, .9), 0, (1, .55, .2), .6); anahtar(l.data, 'energy', (56, 0), (120, 110)); isik('AREA', (-4, 3, 5), 420, (.45, .62, 1), 3, (-50, -35, 0)); isik('AREA', (5, -2, 4), 90, (.5, .68, 1), 3, (55, 40, 0))
    k, h = kamera((.4, -5.4, 1.15), (0, 0, .5), 42, 2); anahtar(k, 'location', (1, (.8, -6.6, 1.1)), (120, (-.5, -5.4, 1.6)))
def kapi():
    S.frame_end = 120; dunya((.01, .014, .025), (.006, .01, .02)); zemin_islak(); tm = mat('duvar', (.12, .115, .11), .75); N = tm.node_tree; t = N.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 3; t.inputs['Detail'].default_value = 10; b = N.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .5; N.links.new(t.outputs[0], b.inputs['Height']); N.links.new(b.outputs[0], bsdf(tm).inputs['Normal'])
    for s in (-1, 1): O.mesh.primitive_cube_add(size=1, location=(s * 1.78, .38, 3.2)); q = son(); q.scale = (.34, .4, 6.6); q.data.materials.append(tm)
    ah = mat('ahsap', (.09, .035, .014), .38); au = mat('altin', (.95, .55, .18), .24, 1); W, H = 1.75, 6.2
    def kutu(x, y, z, a, b_, c, m, ana=None, pah=.02):
        O.mesh.primitive_cube_add(size=1, location=(x, y, z)); o = son(); o.scale = (a, b_, c); O.object.transform_apply(location=False, rotation=False); q = o.modifiers.new('b', 'BEVEL'); q.width = pah; q.segments = 2; o.data.materials.append(m)
        if ana: o.parent = ana
        return o
    for s in (-1, 1): kutu(s * (W + 3.4), .2, 6, 6.2, 1.4, 12, tm); kutu(s * (W + .28), -.62, H / 2, .55, .5, H + .4, tm, pah=.08)
    kutu(0, .2, H + 3.6, 12, 1.4, 6.6, tm); kutu(0, -.62, H + .35, 4.7, .55, .75, tm, pah=.1)
    for s in (-1, 1):
        e = bpy.data.objects.new('mentese', None); S.collection.objects.link(e); e.location = (s * W, 0, 0); kutu(-s * W / 2, 0, H / 2, W, .22, H, ah, e)
        for r in range(4):
            z = .95 + r * 1.42; kutu(-s * W / 2, -.13, z, W * .74, .08, 1.12, ah, e, .04)
            for a, b_, c, d in ((0, .5, 1, .03), (0, -.5, 1, .03), (.5, 0, .03, 1), (-.5, 0, .03, 1)): kutu(-s * W / 2 + a * W * .66, -.185, z + b_ * 1.02, max(W * .66 * c, .035) if c == 1 else .035, .035, .035 if d < 1 else 1.02, au, e, .008)
            for q in range(8): O.mesh.primitive_torus_add(major_radius=.2, minor_radius=.014, major_segments=32, minor_segments=8, location=(-s * W / 2 + .17 * math.cos(q * math.pi / 4), -.19, z + .17 * math.sin(q * math.pi / 4)), rotation=(R(90), 0, 0)); t = son(); t.data.materials.append(au); t.parent = e; O.object.shade_smooth()
        O.mesh.primitive_torus_add(major_radius=.17, minor_radius=.03, location=(-s * (W - .2), -.24, 2.6), rotation=(R(90), 0, 0)); t = son(); t.data.materials.append(au); t.parent = e; O.object.shade_smooth()
        e.rotation_mode = 'XYZ'; anahtar(e, 'rotation_euler', (12, 0), (118, -s * R(96)), i=2)
    O.mesh.primitive_plane_add(size=1, location=(0, 9, 5), rotation=(R(90), 0, 0)); p = son(); p.scale = (16, 14, 1); m = mat('nur', (1, .8, .5), isi=(1, .72, .38), guc=9); p.data.materials.append(m)
    l = isik('AREA', (0, 7, 5), 0, (1, .68, .34), 5, (-78, 0, 0)); anahtar(l.data, 'energy', (10, 1500), (110, 5200)); isik('AREA', (-5, -7, 6), 60, (.4, .58, 1), 4, (50, 0, -35))
    O.mesh.primitive_cube_add(size=1, location=(0, -1, 5)); v = son(); v.scale = (18, 18, 11); vm = bpy.data.materials.new('sis'); vm.use_nodes = True; N = vm.node_tree; N.nodes.clear(); a = N.nodes.new('ShaderNodeOutputMaterial'); q = N.nodes.new('ShaderNodeVolumeScatter'); q.inputs['Density'].default_value = .013; q.inputs['Anisotropy'].default_value = .55; N.links.new(q.outputs[0], a.inputs['Volume']); v.data.materials.append(vm); C.volume_step_rate = 4
    zerre(90, (1.8, 3.5, 4), -40, 80, 10, 5, (.004, .011)); k, h = kamera((0, -11, 1.5), (0, 0, 2.7), 34, 4); anahtar(k, 'location', (1, (0, -11, 1.25)), (120, (0, -5.6, 1.6)))
def saat():
    S.frame_end = 120; dunya((1, .5, .3), (.09, .17, .38), .75); O.mesh.primitive_grid_add(x_subdivisions=420, y_subdivisions=420, size=26); su = son(); O.object.shade_smooth(); su.data.materials.append(mat('su', (.012, .05, .065), .03)); ilk = [v.co.copy() for v in su.data.vertices]
    au = mat('altin', (1, .62, .22), .17, 1); kd = mat('kadran', (.95, .9, .78), .35, isi=(1, .8, .5), guc=.25); ko = mat('koyu', (.03, .02, .015), .4); e = bpy.data.objects.new('saat', None); S.collection.objects.link(e)
    def ek(m, duz=1): o = son(); o.parent = e; o.data.materials.append(m); O.object.shade_smooth() if duz else 0; return o
    O.mesh.primitive_torus_add(major_radius=.62, minor_radius=.07, major_segments=96, minor_segments=24); ek(au); O.mesh.primitive_torus_add(major_radius=.52, minor_radius=.02, major_segments=96, minor_segments=12, location=(0, 0, .04)); ek(au); O.mesh.primitive_cylinder_add(radius=.62, depth=.05, vertices=96); ek(kd, 0); O.mesh.primitive_uv_sphere_add(radius=.6, location=(0, 0, -.13)); a = ek(au); a.scale = (1, 1, .2)
    O.mesh.primitive_cylinder_add(radius=.05, depth=.16, location=(0, .74, 0), rotation=(R(90), 0, 0)); ek(au); O.mesh.primitive_torus_add(major_radius=.11, minor_radius=.02, location=(0, .9, 0)); ek(au)
    for i in range(12): q = i * math.pi / 6; O.mesh.primitive_cube_add(size=1, location=(.45 * math.sin(q), .45 * math.cos(q), .032), rotation=(0, 0, -q)); a = ek(ko, 0); a.scale = (.018, .1 if i % 3 == 0 else .055, .012)
    for q, l in ((R(-55), .27), (R(62), .4)): O.mesh.primitive_cube_add(size=1, location=(l / 2 * math.sin(q), l / 2 * math.cos(q), .045), rotation=(0, 0, -q)); a = ek(ko, 0); a.scale = (.026, l, .01)
    VUR = 30
    for f in range(1, 121):
        t = (f - VUR) / 24
        z = -4.4 * t * abs(t) * .9 + (.12 if t < 0 else 0) if t < 0 else -.55 * t - .05 * t * t; e.location = (0, 0, z); e.rotation_euler = (R(64 + 14 * t), R(10 + 8 * t), R(8 + 12 * t)); e.keyframe_insert('location', frame=f); e.keyframe_insert('rotation_euler', frame=f)
    random.seed(8); dm = mat('damla', (1, 1, 1), .02, cam=1); O.mesh.primitive_uv_sphere_add(radius=1, segments=14, ring_count=9, location=(0, 0, -30)); d0 = son(); d0.data.materials.append(dm); O.object.shade_smooth()
    for i in range(130):
        o = bpy.data.objects.new('d', d0.data); S.collection.objects.link(o); q = random.random() * 6.283; hz = random.uniform(.4, 1.7); vz = random.uniform(1.4, 3.9); b = random.uniform(.008, .036)
        for f in range(VUR, 90, 2): t = (f - VUR) / 24; o.location = ((.5 + hz * t) * math.cos(q), (.4 + hz * t) * math.sin(q), .03 + vz * t - 4.9 * t * t); o.keyframe_insert('location', frame=f)
        o.scale = (0,) * 3; o.keyframe_insert('scale', frame=VUR - 1); o.scale = (b,) * 3; o.keyframe_insert('scale', frame=VUR + 1)
    def dalga(sc, *_):
        t = sc.frame_current / 24; T = t - VUR / 24; co = []
        for p in ilk:
            x, y = p.x, p.y; d = math.hypot(x, y); z = .022 * math.sin(x * 1.1 + t * 1.2 + y * .4) + .016 * math.sin(y * 1.9 - t * 1.5 + x * .6) + .007 * math.sin(x * 4.3 + y * 3.1 + t * 2.4)
            if T > 0: s = 1.5 * T; z += .16 * math.sin((d - s) * 9) * math.exp(-((d - s * .75) ** 2) / (.18 + T * .5)) * math.exp(-T * .55) - .42 * math.exp(-d * d * 7) * math.sin(min(T * 5, 6.28)) * math.exp(-T * 2.2)
            co += [x, y, z]
        su.data.vertices.foreach_set('co', co); su.data.update()
    S['dalga'] = 1; globals()['_her_kare'] = dalga
    isik('SUN', (0, 0, 5), 4.6, (1, .56, .28), .04, (79, 0, 158)); isik('AREA', (-4, -3, 4), 110, (.55, .75, 1), 3, (50, 0, -50)); k, h = kamera((0, -4.3, 1.35), (0, 0, .12), 46, 2); anahtar(k, 'location', (1, (.5, -4.7, 1.1)), (120, (-.3, -3.7, 1.75)))
def agac():
    S.frame_end = 144; dunya((.02, .03, .07), (.006, .012, .04)); zemin_islak(); o, es, gu = tas_yap((0, 0, .28), .5, 2); es.default_value = .1; gu.default_value = 6; random.seed(11); uc = []; dal = mat('dal', (.16, .06, .025), .6, isi=(1, .24, .04), guc=.16)
    def bol(p, y, u, k, d, f):
        c = bpy.data.curves.new('d', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = 1; c.bevel_resolution = 3; c.use_fill_caps = True; s = c.splines.new('POLY'); n = 9; s.points.add(n); q = p.copy(); yo = y.copy()
        for i in range(n + 1):
            s.points[i].co = (*q, 1); s.points[i].radius = k * (1 - .42 * i / n); yo = (yo + Vector((random.gauss(0, .1), random.gauss(0, .1), .05))).normalized(); q = q + yo * u / n if i < n else q
        ob = bpy.data.objects.new('d', c); S.collection.objects.link(ob); c.materials.append(dal); sur = 20 - d; c.bevel_factor_end = 0; c.keyframe_insert('bevel_factor_end', frame=f); c.bevel_factor_end = 1; c.keyframe_insert('bevel_factor_end', frame=f + sur)
        if d <= 2: uc.append((q.copy(), f + sur)); uc.append((p.lerp(q, .55), f + sur * .6))
        if d == 0: return
        for i in range(3 if d > 2 else 2 + (random.random() > .5)):
            a = i * 2.1 + random.random() * 1.2; e_ = yo.orthogonal().normalized(); g = yo.cross(e_); s_ = random.uniform(.5, .85); bol(q, (yo + (e_ * math.cos(a) + g * math.sin(a)) * s_).normalized(), u * random.uniform(.68, .82), k * .6, d - 1, f + sur * .8)
    bol(Vector((0, 0, .45)), Vector((.04, 0, 1)), 1.15, .1, 5, 6); m = [mat('y%d' % i, r, .5, isi=r, guc=g) for i, (r, g) in enumerate([((1, .4, .05), 1.5), ((1, .56, .16), 2.1), ((1, .2, .14), 1.2)])]; Y = []
    for i in range(3): O.mesh.primitive_plane_add(size=1, location=(0, 0, -40)); a = son(); a.data.vertices[0].co = (0, -.5, 0); a.data.vertices[1].co = (.3, 0, .08); a.data.vertices[2].co = (-.3, 0, .08); a.data.vertices[3].co = (0, .5, 0); a.data.materials.append(m[i]); Y.append(a.data)
    for p, f in uc:
        for i in range(9): o = bpy.data.objects.new('y', Y[random.choice((0, 0, 1, 2))]); S.collection.objects.link(o); o.location = p + Vector((random.gauss(0, .11), random.gauss(0, .11), random.gauss(0, .09))); o.rotation_euler = [random.random() * 6.28 for _ in range(3)]; b = random.uniform(.07, .14); g = f + random.random() * 16; o.scale = (0,) * 3; o.keyframe_insert('scale', frame=g); o.scale = (b * 1.15,) * 3; o.keyframe_insert('scale', frame=g + 9); o.scale = (b,) * 3; o.keyframe_insert('scale', frame=g + 13)
    print('yaprak', len(uc) * 9); zerre(140, (2.6, 2.2, 4), 40, 130, 12, 4); l = isik('POINT', (0, -.3, 2.6), 0, (1, .6, .25), 1); anahtar(l.data, 'energy', (30, 0), (140, 420)); isik('AREA', (-5, 4, 6), 220, (.4, .55, 1), 4, (-50, -35, 0)); isik('AREA', (4, -5, 3), 20, (.5, .65, 1), 3, (60, 35, 0))
    k, h = kamera((0, -4, 1), (0, 0, .6), 38, 2.2); anahtar(k, 'location', (1, (1.2, -4.2, .8)), (56, (.5, -6.9, 1.2)), (144, (-1.4, -8.8, 1.7))); anahtar(h, 'location', (1, (0, 0, .5)), (50, (0, 0, 1.7)), (144, (0, 0, 2.7)))

_her_kare = None; ad, yol = sys.argv[1:3]; globals()[ad](); os.makedirs(yol, exist_ok=True); sec = [int(x) for x in sys.argv[3:]]
for f in range(1, S.frame_end + 1): # fizik sırayla ilerlemek zorunda
    S.frame_set(f); y = f'{yol}/{f:04d}.png'
    if (sec and f not in sec) or os.path.exists(y): continue
    if _her_kare: _her_kare(S)
    t = time.time(); S.render.filepath = y; O.render.render(write_still=True); print('KARE', f, round(time.time() - t, 1), flush=True)
