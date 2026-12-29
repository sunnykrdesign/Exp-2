"""Studio pictures of Bram with Blender's Cycles: python render.py jobs.json [names...]. PART=0/2 and PART=1/2 share the work between two of them.
Each job: {model: file.json, out: file.png, size: [w, h], ortho: height in his units, at: [x, y, z] looked at, az, el, samples, floor: bool}
A model file: {meshes: [{pos: [...], col: [...linear rgb], kind: [...one number per triangle]}]}, y up, facing +z."""
import bpy, sys, json, math, time, os
import numpy as np
jobs = json.load(open(sys.argv[1])); DIR = os.path.dirname(os.path.abspath(sys.argv[1])); only = sys.argv[2:]; part, parts = map(int, os.environ.get('PART', '0/1').split('/')); jobs = sorted((j for j in jobs if not only or any(q in j['out'] for q in only)), key=lambda j: -j['size'][0] * j['size'][1])[part::parts]
def fresh():
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.use_adaptive_sampling = True; c.adaptive_threshold = .015
    c.max_bounces = 6; c.diffuse_bounces = 4; c.glossy_bounces = 3; c.caustics_reflective = c.caustics_refractive = False
    s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'; s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.image_settings.color_depth = '8'; s.render.threads_mode = 'AUTO'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.97, .98, 1.0, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .58; return s
def paint(name, rough=.78, metal=0., bevel=.035, spec=.35, glow=0.):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']; a = t.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'Col'; b.inputs['Base Color'].default_value = (0, 0, 0, 1); glow or t.links.new(a.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if 'Specular IOR Level' in b.inputs: b.inputs['Specular IOR Level'].default_value = spec
    if bevel and not os.environ.get('FAST'): v = t.nodes.new('ShaderNodeBevel'); v.samples = 8; v.inputs['Radius'].default_value = bevel; t.links.new(v.outputs['Normal'], b.inputs['Normal'])
    if glow: t.links.new(a.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = glow
    return m
def load(f, mats):
    d = json.load(open(f)); obs = []
    P = np.concatenate([np.asarray(m['pos'], 'f4') for m in d['meshes']]).reshape(-1, 3); C = np.concatenate([np.asarray(m['col'], 'f4') for m in d['meshes']]).reshape(-1, 3); K = np.concatenate([np.asarray(m.get('kind') or [0] * (len(m['pos']) // 9), 'i4') for m in d['meshes']])
    Q = np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1); n = len(Q); me = bpy.data.meshes.new('m'); me.from_pydata(Q.tolist(), [], np.arange(n).reshape(-1, 3).tolist()); a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER'); a.data.foreach_set('color', np.concatenate([C, np.ones((n, 1), 'f4')], 1).ravel())
    for m in mats: me.materials.append(m)
    me.polygons.foreach_set('material_index', K); me.update(); o = bpy.data.objects.new('m', me); bpy.context.collection.objects.link(o); return o
def area(name, loc, look, size, power, color):
    l = bpy.data.lights.new(name, 'AREA'); l.size = size; l.energy = power; l.color = color; o = bpy.data.objects.new(name, l); bpy.context.collection.objects.link(o); from mathutils import Vector
    o.location = loc; o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
def clear(f): # takes the faintest haze out of the empty part of a picture; its edge would show as a line
    im = bpy.data.images.load(f); a = np.empty(im.size[0] * im.size[1] * 4, 'f4'); im.pixels.foreach_get(a); a[3::4] = np.clip((a[3::4] - .024) / .976, 0, 1); im.pixels.foreach_set(a); im.save(); bpy.data.images.remove(im)
s = fresh(); mats = [paint('matt'), paint('steel', .38, .55, .03, .5), paint('eye', .22, 0, .02, .6), paint('lamp', .6, 0, 0, 0, 1.0), paint('skin', .62, 0, .045, .4)]
if os.environ.get('CORES'): s.render.threads_mode = 'FIXED'; s.render.threads = int(os.environ['CORES'])
for j in jobs:
    t0 = time.time(); [bpy.data.objects.remove(x, do_unlink=True) for x in list(bpy.data.objects)]; [bpy.data.meshes.remove(x) for x in list(bpy.data.meshes)]
    o = load(os.path.join(DIR, j['model']), mats); L = j.get('light', 1.0)
    # the light turns with the camera: a big soft window up on the left, a weaker one on the right, and a rim from behind
    az, el, D = math.radians(j.get('az', 0)), math.radians(j.get('el', 6)), 40; tx, ty, tz = j['at']; T = (tx, -tz, ty)
    def spot(a, e, d): a = az + math.radians(a); e = math.radians(e); return (T[0] + math.sin(a) * math.cos(e) * d, T[1] - math.cos(a) * math.cos(e) * d, T[2] + math.sin(e) * d)
    if j.get('sun'): # the same light for a long row
        for n, a, e, p, c, soft in (('key', -38, 46, 2.7, (1, .97, .93), 14), ('fill', 48, 20, .55, (.95, .97, 1), 40), ('rim', 158, 42, 1.5, (1, .98, .95), 20)):
            l = bpy.data.lights.new(n, 'SUN'); l.energy = p * L; l.color = c; l.angle = math.radians(soft); q = bpy.data.objects.new(n, l); bpy.context.collection.objects.link(q); from mathutils import Vector; q.rotation_euler = (Vector(T) - Vector(spot(a, e, 10))).to_track_quat('-Z', 'Y').to_euler()
    else: area('key', spot(-38, 46, 12), T, 5.5, 860 * L, (1, .97, .93)); area('fill', spot(48, 16, 13), T, 8, 260 * L, (.95, .97, 1)); area('rim', spot(158, 42, 12), T, 4, 560 * L, (1, .98, .95))
    if j.get('floor', True):
        me = bpy.data.meshes.new('floor'); q = 60; me.from_pydata([(-q, -q, 0), (q, -q, 0), (q, q, 0), (-q, q, 0)], [], [(0, 1, 2, 3)]); f = bpy.data.objects.new('floor', me); bpy.context.collection.objects.link(f); f.is_shadow_catcher = True
        fm = bpy.data.materials.new('f'); fm.use_nodes = True; fm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*j.get('paper', (.80, .78, .74)), 1); fm.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 1; me.materials.append(fm)
    cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); bpy.context.collection.objects.link(co); s.camera = co; w, h = j['size']; s.render.resolution_x, s.render.resolution_y = w, h
    from mathutils import Vector
    loc = Vector(spot(0, math.degrees(el), D)); co.location = loc; co.rotation_euler = (Vector(T) - loc).to_track_quat('-Z', 'Y').to_euler(); cam.clip_end = 200
    if j.get('fov'): cam.type = 'PERSP'; cam.sensor_fit = 'VERTICAL'; cam.angle_y = math.radians(j['fov']); d = j['ortho'] / 2 / math.tan(math.radians(j['fov']) / 2); co.location = Vector(spot(0, math.degrees(el), d))
    else: cam.type = 'ORTHO'; cam.ortho_scale = j['ortho'] * max(1, w / h)
    s.cycles.samples = int(os.environ.get('FAST') or j.get('samples', 48)); s.view_settings.exposure = j.get('exposure', 0); s.render.filepath = os.path.abspath(os.path.join(DIR, j['out'])); bpy.ops.render.render(write_still=True); clear(s.render.filepath); print('done', j['out'], round(time.time() - t0, 1), 's', flush=True)
