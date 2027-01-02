class_name City extends Node3D
# The street, houses, rooms and water as they were built for the browser game; light and everything that moves by itself.

var st: Dictionary
var g := {}                  # groups by name: tram, boat, door0, q_A, r_cafe, gull3 ...
var env: Environment
var sun: DirectionalLight3D
var sky_m: ShaderMaterial
var water: ShaderMaterial
var tod := -1.0
var lit: Array = []
var lamps: Array = []
var lamp_l: Array = []
var lamp_n := 5
var airs: Airs
var t := 0.0
var tram := {"z": -40.0, "v": 0.0, "d": -1.0, "wait": 7.0, "ring": 0.0}
var tram_ob: Town.Ob
var tram_body: AnimatableBody3D
var doors := {}
var shut := {}     # how each leaf stands when it is closed: along its own wall
var turned := {}   # how far it is open
var fx: Fx
var gulls: Array = []

func light() -> void:
	env = Environment.new(); var sky := Sky.new(); sky_m = ShaderMaterial.new(); sky_m.shader = load("res://sky.gdshader"); water = ShaderMaterial.new(); water.shader = load("res://water.gdshader"); var mo: Array = st.moon
	for m in [sky_m, water]: m.set_shader_parameter("s0", load("res://assets/sky0.jpg")); m.set_shader_parameter("s1", load("res://assets/sky1.jpg")); m.set_shader_parameter("moon", Vector3(mo[0], mo[1], mo[2]).normalized())
	sky.sky_material = sky_m; sky.radiance_size = Sky.RADIANCE_SIZE_128; sky.process_mode = Sky.PROCESS_MODE_INCREMENTAL
	env.background_mode = Environment.BG_SKY; env.sky = sky; env.ambient_light_source = Environment.AMBIENT_SOURCE_SKY; env.reflected_light_source = Environment.REFLECTION_SOURCE_SKY
	env.tonemap_mode = Environment.TONE_MAPPER_ACES; env.tonemap_white = 16.0; env.glow_enabled = true; env.glow_intensity = 0.35; env.glow_bloom = 0.0; env.glow_hdr_threshold = 1.0; env.glow_blend_mode = Environment.GLOW_BLEND_MODE_ADDITIVE
	env.ssao_enabled = true; env.ssao_radius = 1.1; env.ssao_intensity = 2.4; env.ssao_light_affect = 0.25
	var we := WorldEnvironment.new(); we.environment = env; add_child(we)
	sun = DirectionalLight3D.new(); add_child(sun); sun.light_angular_distance = 0.5; sun.shadow_enabled = true; sun.directional_shadow_max_distance = 58.0; sun.shadow_blur = 1.2; sun.directional_shadow_blend_splits = true; sun.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS; sun.directional_shadow_split_1 = 0.22
	for i in 5: var o := OmniLight3D.new(); o.light_color = Color("ffa850"); o.omni_range = 17.0; o.omni_attenuation = 1.7; add_child(o); lamp_l.append(o)
	lamps = st.lamps

static func lin(a: String, b: String, k: float) -> Color: return Color(a).srgb_to_linear().lerp(Color(b).srgb_to_linear(), k)
static func v3(c: Color, k := 1.0) -> Vector3: return Vector3(c.r, c.g, c.b) * k
# golden hour at the start, blue dusk at the quay: the numbers of setTime() in the browser game
var glows: Array = []
func time(k: float) -> void:
	if absf(k - tod) < 0.004: return
	tod = k; RenderingServer.global_shader_parameter_set("haze_cool", v3(lin("b0a39a", "222c4a", k))); RenderingServer.global_shader_parameter_set("haze_warm", v3(lin("ffb468", "584a6a", k), lerpf(1.2, 1, k))); RenderingServer.global_shader_parameter_set("haze_k", k); RenderingServer.global_shader_parameter_set("haze_den", lerpf(0.0025, 0.0019, k))
	var a: Array = st.sun; var b: Array = st.moon; var d := Vector3(a[0], a[1], a[2]).lerp(Vector3(b[0], b[1], b[2]), clampf((k - 0.5) * 5, 0, 1)).normalized(); sun.look_at_from_position(d * 50, Vector3.ZERO); sun.light_color = lin("ffc488", "9fb6ee", clampf((k - 0.45) * 3, 0, 1)).linear_to_srgb(); sun.light_energy = (lerpf(8.5, 1.2, k / 0.6) if k < 0.6 else lerpf(1.2, 2.6, (k - 0.6) / 0.4)) / PI
	var h := lerpf(0.8, 1.15, k) / PI; env.ambient_light_energy = 1 + h; env.ambient_light_sky_contribution = 1 / (1 + h); env.ambient_light_color = lin("b4c6ea", "7186c0", k).linear_to_srgb(); env.tonemap_exposure = lerpf(1.1, 1.22, k) * 0.926
	for m in lit: m.set_shader_parameter("power", lerpf(1.1, 2.1, k))
	for q in glows: q[0].albedo_color = Color(q[1].r * lerpf(0.75, 1.25, k), q[1].g * lerpf(0.75, 1.25, k), q[1].b * lerpf(0.75, 1.25, k), q[1].a)
func indoors(on: bool) -> void:
	sun.visible = not on
	if on: env.tonemap_exposure = 1.2 * 0.926; RenderingServer.global_shader_parameter_set("haze_den", 0.0); tod = -1.0

func _xf(a: Array, k := 0) -> Transform3D:
	var o := k * 12; return Transform3D(Basis(Vector3(a[o], a[o + 4], a[o + 8]), Vector3(a[o + 1], a[o + 5], a[o + 9]), Vector3(a[o + 2], a[o + 6], a[o + 10])), Vector3(a[o + 3], a[o + 7], a[o + 11]))

func build(tick: Callable) -> void:
	var shapes := {}; var np := 0
	while ResourceLoader.exists("res://assets/parts%d.glb" % np):
		var parts: Node = (load("res://assets/parts%d.glb" % np) as PackedScene).instantiate(); np += 1
		for c in parts.find_children("*", "MeshInstance3D", true, false): shapes[String(c.name)] = (c as MeshInstance3D).mesh
		parts.free(); await tick.call(0.05 + 0.05 * np)
	await tick.call(0.42)
	var mats: Array = []
	for m in st.mats: mats.append(_mat(m))
	await tick.call(0.5); var gr: Array = []
	for q in st.groups: var n := Node3D.new(); n.name = String(q.n).replace("-", "m"); n.transform = _xf(q.xf); (self if q.p < 0 else gr[int(q.p)]).add_child(n); gr.append(n); g[q.n] = n
	# a horse that was far away when the city was written down stands there without a pose: it takes that of the first one
	for part: String in ["horse", "hneck"]:
		var by := func(name: String) -> Array: return st.inst.filter(func(q): return q.g >= 0 and st.groups[int(q.g)].n == name)
		var first: Array = by.call(part + "0")
		for k in [1, 2]:
			var own: Array = by.call(part + str(k))
			if own.size() == first.size(): for j in own.size(): own[j].xf = first[j].xf
	var c0 := 0
	for i in st.inst:
		c0 += 1
		if c0 % 300 == 0: await tick.call(0.5 + 0.35 * c0 / st.inst.size())
		var mesh: Mesh = shapes.get("s%d" % int(i.s))
		if mesh == null: continue
		var xf: Array = i.xf; var n := xf.size() / 12; var mat: Material = mats[int(i.m)]; var box := mesh.get_aabb().size; var big := maxf(box.x, maxf(box.y, box.z))
		var par: Node3D = self if i.g < 0 else gr[int(i.g)]; var flat: bool = i.get("w", 0) == 1 and i.g >= 0; var pinv := _glob(par).affine_inverse() if flat else Transform3D()
		if n == 1 and i.col == null: var o := MeshInstance3D.new(); o.mesh = mesh; o.transform = pinv * _xf(xf); par.add_child(o); _look(o, mat, i, big * _xf(xf).basis.get_scale().x); continue
		var cells := {}   # neighbours together, so what is out of sight is not drawn
		for k in n:
			var key := Vector2i(floori(float(xf[k * 12 + 3]) / 40.0), floori(float(xf[k * 12 + 11]) / 24.0))
			if not cells.has(key): cells[key] = []
			cells[key].append(k)
		for key in cells:
			var L: Array = cells[key]; var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.use_colors = i.col != null; mm.mesh = mesh; mm.instance_count = L.size(); var sc := 0.0
			for q in L.size():
				var X := pinv * _xf(xf, L[q]); mm.set_instance_transform(q, X); sc = maxf(sc, X.basis.get_scale().x)
				if i.col != null: mm.set_instance_color(q, Color(i.col[L[q] * 3], i.col[L[q] * 3 + 1], i.col[L[q] * 3 + 2]))
			var mi := MultiMeshInstance3D.new(); mi.multimesh = mm; par.add_child(mi); _look(mi, mat, i, big * sc)
	for i in 7:   # shop windows: real things close by, a picture of them far away
		var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.use_colors = i == 6; mm.mesh = shapes["s%d" % int(st.vit.s[i])]; mm.instance_count = st.vit.e.size() if i == 6 else 60; mm.visible_instance_count = 0
		var mi := MultiMeshInstance3D.new(); mi.multimesh = mm; mi.material_override = mats[int(st.vit.m[1 if i == 6 else 0])]; mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; mi.custom_aabb = AABB(Vector3(-400, -80, -500), Vector3(800, 200, 700)); add_child(mi); vit.append(mm)
	for e in st.vit.e: vits.append([int(e[0]), String(e[1]), _xf(e[2]), _xf(e[3]), Vector2(e[3][3], e[3][11])])
	_water()
	for q in Town.d.roofs:   # what stands behind a row of houses is not drawn
		if q.x1 - q.x0 < 6 or q.z1 - q.z0 < 6: continue
		var o := OccluderInstance3D.new(); var b := BoxOccluder3D.new(); b.size = Vector3(q.x1 - q.x0 - 0.8, 7.6, q.z1 - q.z0 - 0.8); o.occluder = b; o.position = Vector3((q.x0 + q.x1) / 2, Town.gh((q.z0 + q.z1) / 2) + 4.2, (q.z0 + q.z1) / 2); add_child(o)
	for k in ["tram", "boat"]: if g.has(k): g[k].position = g[k].position
	for i in 10: if g.has("gull%d" % i): gulls.append({"n": g["gull%d" % i], "a": randf() * TAU, "r": randf_range(8, 26), "h": randf_range(14, 30), "z": randf_range(-300, -430), "x": randf_range(-20, 30), "v": randf_range(0.18, 0.32)})
	tram_ob = Town.add(0, -40, 0, 1.25, 4.75, 0, 40); Town.tram = tram_ob; Town._tz = INF; tram_body = AnimatableBody3D.new(); var cs := CollisionShape3D.new(); var bs := BoxShape3D.new(); bs.size = Vector3(2.5, 3.4, 9.5); cs.shape = bs; cs.position.y = 1.7; tram_body.add_child(cs); tram_body.sync_to_physics = false; add_child(tram_body)
	Goods.room(self)
	await tick.call(0.9)

func _glob(n: Node) -> Transform3D:
	var x := Transform3D()
	while n != self and n is Node3D: x = n.transform * x; n = n.get_parent()
	return x
func _look(o: GeometryInstance3D, mat: Material, i: Dictionary, size: float) -> void:
	o.material_override = mat; o.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if i.get("sh", 1) and size > 0.3 else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	if size < 0.35: o.visibility_range_end = 48.0
	elif size < 0.9: o.visibility_range_end = 90.0
	elif size < 2.0: o.visibility_range_end = 150.0

var _sh := {}
func _surface(two: bool, cut: bool, sway: bool) -> Shader:
	var k := "%s%s%s" % [two, cut, sway]
	if not _sh.has(k):
		var s := Shader.new(); var c := (load("res://surface.gdshader") as Shader).code
		if two: c = c.replace("cull_back", "cull_disabled")
		if cut: c = c.replace("//CUT", "ALPHA = t.a; ALPHA_SCISSOR_THRESHOLD = 0.45;")
		if sway: c = c.replace("//SWAY", "{ float w = sin(TIME * 1.7 + wp.x * 0.9 + wp.z * 0.7) + 0.5 * sin(TIME * 3.1 + wp.z * 1.9); VERTEX += vec3(0.6, 0.5, 0.4) * w * 0.02; }")
		s.code = c; _sh[k] = s
	return _sh[k]
func _mat(m: Dictionary) -> Material:
	if m.kind == "shop" or m.kind == "room":
		var s := ShaderMaterial.new(); s.shader = load("res://room.gdshader"); s.set_shader_parameter("shop", m.kind == "shop"); s.set_shader_parameter("pic", load("res://assets/shops.jpg" if m.kind == "shop" else "res://assets/rooms.jpg")); s.set_shader_parameter("grid", Vector2(3, 2) if m.kind == "shop" else Vector2(2, 2)); lit.append(s); return s
	var key := String(m.key); var cut: bool = m.alpha == 2 or m.kind == "leaf"
	if m.kind != "glow" and m.alpha != 1:
		var f := ShaderMaterial.new(); f.shader = _surface(m.two == 1 or cut, cut, m.kind == "leaf" or key.contains("awn") or key.contains("lane") or key.contains("laund"))
		for q in [["map", m.map], ["nmap", m.nrm], ["rmap", m.orm]]:
			if q[1] != null: f.set_shader_parameter(q[0], load("res://assets/" + q[1]))
		f.set_shader_parameter("tint", Vector3(m.col[0], m.col[1], m.col[2])); f.set_shader_parameter("rough", m.rough); f.set_shader_parameter("ndepth", m.ns); f.set_shader_parameter("metal", m.metal)
		if m.emi != null: f.set_shader_parameter("glow", Vector3(m.emi[0], m.emi[1], m.emi[2])); if m.emap != null: f.set_shader_parameter("emap", load("res://assets/" + m.emap))
		if key.begins_with("ash"): var hh := key.substr(3).to_float(); f.set_shader_parameter("block", Vector2(hh, 0.92 if hh == 0.46 else 1.12)); f.set_shader_parameter("grime", 0.85)
		else: f.set_shader_parameter("grime", key.substr(1).to_float() if key.begins_with("h") else 0.4)
		f.set_shader_parameter("wet", key == "wet"); f.set_shader_parameter("noise", load("res://noise.png")); return f
	var o := StandardMaterial3D.new(); o.vertex_color_use_as_albedo = true; o.albedo_color = Color(m.col[0], m.col[1], m.col[2]).linear_to_srgb(); o.roughness = m.rough
	if m.map != null: o.albedo_texture = load("res://assets/" + m.map)
	if m.kind == "glow": o.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; glows.append([o, o.albedo_color])
	if m.alpha == 1: o.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; o.albedo_color.a = m.op
	if m.two == 1: o.cull_mode = BaseMaterial3D.CULL_DISABLED
	return o

func _water() -> void:
	var m := MeshInstance3D.new(); var p := PlaneMesh.new(); p.size = Vector2(2600, 410); m.mesh = p; m.position = Vector3(0, 0, -600); m.material_override = water; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(m)

var _lb := {}
# rowing boats cross to and fro with working oars, the ferry goes its round before the old city
var skiffs := {}
var ferry_a := 1.2
func _boats(dt: float) -> void:
	for i in 7:
		if not g.has("skiff%d" % i): continue
		var n: Node3D = g["skiff%d" % i]
		if not skiffs.has(i): skiffs[i] = {"d": 1.0 if i % 2 else -1.0, "v": randf_range(0.7, 1.25), "ph": randf() * 6.0, "a": n.rotation.y}
		var b: Dictionary = skiffs[i]; var ph: float = t * 1.9 + b.ph; n.position.x += b.d * b.v * dt * (1 + 0.35 * cos(ph))
		if absf(n.position.x) > (60.0 if n.position.z > -470 else 150.0): b.d = -signf(n.position.x)
		b.a = lerpf(b.a, -PI / 2 if b.d > 0 else PI / 2, minf(1, dt * 0.35)); n.position.y = sin(t * 1.1 + b.ph) * 0.06 - 0.12; n.rotation = Vector3(sin(t * 0.9 + b.ph) * 0.018, b.a, sin(t * 1.3 + b.ph) * 0.03)
		for k in [2, 3]:
			if n.get_child_count() <= k: continue
			var o := n.get_child(k) as Node3D; var s := signf(o.position.x); o.basis = Basis(Vector3.UP, s * cos(ph) * 0.42) * Basis(Vector3.BACK, -s * (0.36 + sin(ph) * 0.12))
	if g.has("life16"):
		var f: Node3D = g.life16; var c := cos(ferry_a); var s := sin(ferry_a); ferry_a += 5.2 * dt / Vector2(s * 150, c * 42).length()
		f.position = Vector3(-168 + c * 150, sin(t * 0.6) * 0.12 - 0.1, -592 + s * 42); f.rotation = Vector3(sin(t * 0.5) * 0.006, atan2(-s * 150, c * 42), sin(t * 0.7) * 0.012)
		for k in [2, 3]: if f.get_child_count() > k: (f.get_child(k) as Node3D).rotate_object_local(Vector3.RIGHT, dt * 1.9)
var halls := {}
func _hall(i: int, n: Node3D) -> void:   # behind the leaf a lit hallway: a picture in the frame, seen only while the door is open
	var q := MeshInstance3D.new(); var m := QuadMesh.new(); m.size = Vector2(1.44, 2.44); q.mesh = m; var t := StandardMaterial3D.new(); t.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; t.albedo_texture = load("res://assets/hall.jpg"); t.albedo_color = Color(0.89, 0.79, 0.67)
	q.material_override = t; q.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; n.get_parent().add_child(q); q.transform = n.transform * Transform3D(Basis(), Vector3(0.73, 1.23, -0.055)); q.visible = false; halls[i] = q
func leaf_box(i: int) -> AABB:   # the door leaf in its own space
	if not _lb.has(i):
		var n: Node3D = g["door%d" % i]; var b := AABB(); var first := true
		for o in n.find_children("*", "MeshInstance3D", true, false): var q: AABB = (n.global_transform.affine_inverse() * (o as MeshInstance3D).global_transform) * (o as MeshInstance3D).mesh.get_aabb(); b = q if first else b.merge(q); first = false
		_lb[i] = b
	return _lb[i]
var vit: Array = []
var vits: Array = []
var vit_p := Vector3(1e9, 0, 0)
var vit_k := ""
func windows(p: Vector3) -> void:
	var k := ""
	for z in Town.d.zones: if g.has("q_" + z) and g["q_" + z].visible: k += z
	for z in ["A", "B", "C", "D", "E", "F", "G"]: if g.has("q_" + z) and g["q_" + z].visible: k += z
	if k == vit_k and vit_p.distance_squared_to(p) < 6: return
	vit_k = k; vit_p = p; var n := [0, 0, 0, 0, 0, 0, 0]
	for e in vits:
		if e[1] != "" and not g["q_" + e[1]].visible: continue
		var d: float = e[4].distance_to(Vector2(p.x, p.z)); if d > 220: continue
		var i: int = e[0] if d < 42 and n[e[0]] < 60 else 6
		vit[i].set_instance_transform(n[i], e[2] if i < 6 else e[3])
		if i == 6: vit[6].set_instance_color(n[6], Color(e[0] / 10.0, 0, 0))
		n[i] += 1
	for i in 7: vit[i].visible_instance_count = n[i]
var all := false
const FAR := 135.0
func quarter(p: Vector3) -> void:   # every house within this distance stands there, whichever way one looks
	for k in Town.d.zones:
		var q: Dictionary = Town.d.zones[k]; var dx := maxf(0, maxf(q.x0 - p.x, p.x - q.x1)); var dz := maxf(0, maxf(q.z0 - p.z, p.z - q.z1))
		if g.has("q_" + k): g["q_" + k].visible = all or dx * dx + dz * dz < FAR * FAR
	for k in ["A", "B", "C", "D", "E", "F", "G"]:
		var on := false
		for L in Town.lanes:
			if L.d != k: continue
			var m := FAR
			if p.z > L.z0 - m and p.z < L.z1 + m and p.x > L.x0 - m and p.x < L.x1 + m: on = true; break
		if g.has("q_" + k): g["q_" + k].visible = all or on
	windows(p)

func step(dt: float, main: Node) -> void:
	t += dt; var c: Vector3 = main.cam.global_position; var P: Vector3 = main.hero.root.position
	if airs == null: airs = Airs.new(); add_child(airs)
	airs.step(dt, c, tod, main.room != "")
	# the nearest lamps burn, with a small flicker
	var L: Array = []
	for l in lamps:
		var d: float = (l[0] - c.x) * (l[0] - c.x) + (l[2] - c.z) * (l[2] - c.z)
		if d < 2600: L.append([d, l])
	L.sort_custom(func(x, y): return x[0] < y[0])
	for i in lamp_l.size():
		var o: OmniLight3D = lamp_l[i]; o.visible = i < L.size() and (i < lamp_n or main.room != "")
		if o.visible: var l: Array = L[i][1]; o.position = Vector3(l[0], l[1], l[2]); o.light_energy = (float(l[3]) if l.size() > 3 and l[3] < 3 else 1.0) * (11.0 if main.room != "" else lerpf(3, 34, maxf(0, tod))) / PI * (1 + 0.045 * sin(t * 13.1 + l[2]) + 0.035 * sin(t * 29 + l[0])) * clampf(1.6 - sqrt(L[i][0]) / 40, 0, 1); o.shadow_enabled = i == 0 and main.room != ""
	# the tram runs up and down the Grande Rue, waits at the stops, brakes and rings for anyone on the rails
	if g.has("tram"):
		var T := tram; var ahead := func(p: Vector3, m: float) -> bool: var q: float = (p.z - T.z) * T.d; return q > 3.6 and q < m and absf(p.x - Town.cx(p.z)) < 1.75
		var stop: bool = main.fear > 0 and absf(P.z - T.z) < 60 and not main.ways.aboard
		if main.mode == "play" and not main.ways.aboard and not main.S.up and ahead.call(P, 15.0): stop = true; T.ring -= dt; if T.ring < 0: T.ring = 1.6; main.snd.play("tram", 0.8, Vector3(T.z * 0, 30, T.z), 1.0, 0.0, 1.8)
		for q in main.crowd: if ahead.call(q.m.root.position, 10.0): stop = true
		for q in main.foes: if not q.dead and ahead.call(q.pos(), 10.0): stop = true
		if T.wait > 0: T.wait -= dt; T.v = maxf(0, T.v - dt * 3)
		else:
			var nx := 1e9
			for s: float in [-8.0, -62.0, -112.0, -160.0]: var q: float = (s - T.z) * T.d; if q > 0.3: nx = minf(nx, q)
			var want := 0.0 if stop else minf(5.2, sqrt(2 * (nx if nx < 1e8 else 0.0)) + 0.12); T.v += clampf(want - T.v, -dt * (4.5 if stop else 1.6), dt * 0.8)
			if nx > 1e8 or nx < 0.35: T.wait = randf_range(9, 16); T.v = 0.0; if nx > 1e8 or T.z <= -159 or T.z >= -9: T.d *= -1
		T.z += T.d * T.v * dt; var x := Town.cx(T.z); var y := (Town.gh(T.z + 3) + Town.gh(T.z - 3)) / 2; var j: float = T.v * 0.0022; var n: Node3D = g.tram; n.position = Vector3(x, y + 0.02 + sin(t * 31) * j, T.z); n.rotation = Vector3(-atan((Town.gh(T.z + 3) - Town.gh(T.z - 3)) / 6) + sin(t * 2.3) * j * 0.6, atan((Town.cx(T.z + 3) - Town.cx(T.z - 3)) / 6), sin(t * 3.1) * j * 1.6)
		for i in 2: g["wheel%d" % i].rotation.x += T.d * T.v * dt / 0.4
		var oz := tram_ob.z; tram_ob.x = x; tram_ob.z = T.z; tram_ob.y0 = y - 1; tram_ob.y1 = y + 3.4; tram_body.position = Vector3(x, y, T.z)
		if floori(oz / 3) != floori(T.z / 3): for k in Town.cells.values(): k.erase(tram_ob)
		if floori(oz / 3) != floori(T.z / 3): Town.put(tram_ob)
		main.snd.loop("tram", Vector3(x, y, T.z), minf(1.0, T.v / 3) * 0.7, 45.0)
	for q in gulls:
		q.a += dt * q.v; var n: Node3D = q.n; n.position = Vector3(q.x + cos(q.a) * q.r, q.h + sin(t * 0.7 + q.r) * 1.2, q.z + sin(q.a) * q.r); n.rotation = Vector3(0, -q.a, -0.35 * (18.0 / q.r + 0.4) * 0.6); var f := sin(t * 6 + q.r) * 0.45 * clampf(sin(t * 0.5 + q.r) * 2, 0.12, 1); var i := String(n.name).substr(4)
		if g.has("wing%s_0" % i): g["wing%s_0" % i].rotation.z = f; g["wing%s_1" % i].rotation.z = -f
	if P.z < -215 or main.mode in ["menu", "sail", "end"]: _boats(dt)
	for i in 6: if g.has("cat%d" % i): var a := sin(t * 0.21 + i * 1.7); g["cneck%d" % i].rotation.y = 0.7 * signf(a) * smoothstep(0.35, 0.6, absf(a)); if g.has("ctail%d" % i): g["ctail%d" % i].rotation.y = 0.25 * sin(t * 1.3 + i * 2)
	for i in 3: if g.has("hneck%d" % i): g["hneck%d" % i].rotation.x = -0.78 + 0.06 * sin(t * 0.6 + i * 2.7) + 0.05 * sin(t * 1.7 + i)
	if g.has("crank") and main.fear <= 0: g.crank.rotation.x += dt * 5.7
	for i in Town.d.doors.size():
		var w := float(doors.get(i, 0.0)); var n: Node3D = g["door%d" % i]; doors[i] = maxf(0, w - dt)
		if not shut.has(i): shut[i] = n.rotation.y; _hall(i, n)
		turned[i] = lerpf(turned.get(i, 0.0), -1.75 if w > 0 else 0.0, minf(1, dt * 3.2)); n.rotation.y = shut[i] + turned[i]; halls[i].visible = absf(turned[i]) > 0.02
