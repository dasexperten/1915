extends Node3D
# 1915, a trial in Godot: one street, Levon and two policemen. The street and the people come from the browser game
# (export_from_game.mjs); everything here - light, movement, fight - is Godot's own.

const Z_MIN := -84.0
const Z_MAX := 12.0
const SHOUTS := {"polis": "0", "komiser": "1"}

var st: Dictionary
var cam: Camera3D
var env: Environment
var web := OS.has_feature("web")
var yaw := 0.0
var pitch := 0.03
var hero: Man
var foes: Array[Man] = []
var hp := 100.0
var ammo := 7
var reload_t := 0.0
var cd := 0.0
var aim := 0.0
var shake := 0.0
var over := 0.0
var started := false
var snd := {}
var music: AudioStreamPlayer
var fight: AudioStreamPlayer
var ui := {}
var step_t := 0.0
var cam_p := Vector3.ZERO
var shot := OS.get_cmdline_user_args()
var bot := false

class Man:
	var root: Node3D
	var sk: Skeleton3D
	var an: AnimationPlayer
	var arms: Arms
	var gun: Node3D
	var hand: BoneAttachment3D
	var mat: ShaderMaterial
	var kind := ""
	var v := Vector3.ZERO
	var face := 0.0
	var hp := 100.0
	var dead := false
	var see := 0.0
	var tell := 0.0
	var cd := 1.5
	var home := Vector3.ZERO
	var way := 1.0
	var busy := 0.0
	var strafe := 1.0
	var said := 0.0
	var cur := ""

func _ready() -> void:
	if web: JavaScriptBridge.eval("document.title='1915, Godot trial'")
	st = JSON.parse_string(FileAccess.get_file_as_string("res://assets/street.json"))
	if not web: get_viewport().scaling_3d_mode = Viewport.SCALING_3D_MODE_FSR; get_viewport().scaling_3d_scale = 0.8
	else: get_viewport().scaling_3d_scale = 0.85
	_light()
	_street()
	hero = _man("levon", "revolver", Vector3(0, 0, 4), PI)
	foes = [_man("polis", "rifle", Vector3(-3, 0, -38), 0.0), _man("komiser", "revolver", Vector3(2.5, 0, -52), 0.0)]
	foes[0].hp = 95.0; foes[1].hp = 130.0
	cam = Camera3D.new(); cam.fov = 58; cam.near = 0.08; cam.far = 900; add_child(cam); cam.make_current()
	for n in ["pistol", "rifle", "stone", "hurt", "die", "step"]: snd[n] = [0, 1, 2].map(func(i): return load("res://assets/%s%d.mp3" % [n, i]))
	for n in ["fall", "whistle"]: snd[n] = [0, 1].map(func(i): return load("res://assets/%s%d.mp3" % [n, i]))
	for n in ["reload", "dry"]: snd[n] = [load("res://assets/%s0.mp3" % n)]
	for n in ["0", "1"]: snd["shout" + n] = range(6).map(func(i): return load("res://assets/shout%s_%d.mp3" % [n, i]))
	music = _song("music", -14.0); fight = _song("music_fight", -60.0)
	_hud()
	if web:   # smoke and sparks once before the start, so the first shot does not stop the picture
		var w := Vector3(0, _floor(0, 0) + 2.0, 0); _flash(w); _smoke(w, Vector3.UP); _blood(w, Vector3.UP); _trace(w, w + Vector3(0, 0, -3))
	if shot.size() > 0:
		_begin(); bot = shot.has("bot")
		if shot.has("shots"): _shots()

func _song(n: String, db: float) -> AudioStreamPlayer:
	var p := AudioStreamPlayer.new(); var s: AudioStreamMP3 = load("res://assets/%s.mp3" % n); s.loop = true; p.stream = s; p.volume_db = db; add_child(p); return p

# ---------- light: low evening sun from behind the tower, warm haze, soft shade between the houses
func _light() -> void:
	env = Environment.new()
	var sky := Sky.new(); var pm := PanoramaSkyMaterial.new(); pm.panorama = load("res://assets/sky.jpg"); sky.sky_material = pm; sky.radiance_size = Sky.RADIANCE_SIZE_256
	env.background_mode = Environment.BG_SKY; env.sky = sky; env.background_energy_multiplier = 1.15; env.sky_rotation = Vector3(0, -0.311, 0)
	env.ambient_light_source = Environment.AMBIENT_SOURCE_SKY; env.ambient_light_energy = 1.25
	env.tonemap_mode = Environment.TONE_MAPPER_ACES; env.tonemap_exposure = 1.0; env.tonemap_white = 6.0
	env.glow_enabled = true; env.glow_intensity = 0.55; env.glow_bloom = 0.04; env.glow_hdr_threshold = 1.1
	env.fog_enabled = true; env.fog_light_color = Color(0.86, 0.70, 0.56); env.fog_density = 0.0022; env.fog_sky_affect = 0.0; env.fog_sun_scatter = 0.25
	env.adjustment_enabled = true; env.adjustment_contrast = 1.06; env.adjustment_saturation = 1.05
	if not web:
		env.ssao_enabled = true; env.ssao_radius = 1.2; env.ssao_intensity = 2.2
		env.volumetric_fog_enabled = true; env.volumetric_fog_density = 0.006; env.volumetric_fog_albedo = Color(1.0, 0.86, 0.7); env.volumetric_fog_anisotropy = 0.6; env.volumetric_fog_length = 90.0
	var we := WorldEnvironment.new(); we.environment = env; add_child(we)
	var s: Array = st.sun
	var sun := DirectionalLight3D.new(); add_child(sun)
	var d := Vector3(s[0], maxf(s[1], 0.34), s[2]).normalized()
	sun.look_at_from_position(d * 50.0, Vector3.ZERO)
	sun.light_color = Color(1.0, 0.77, 0.53); sun.light_energy = 2.6; sun.light_angular_distance = 0.6
	if web: env.glow_enabled = false
	sun.shadow_enabled = true; sun.directional_shadow_max_distance = 34.0 if web else 60.0; sun.shadow_blur = 1.4; sun.directional_shadow_blend_splits = not web; sun.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL if web else DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS
	for l in st.lamps:
		if absf(l[2]) > 100 or web: continue
		var o := OmniLight3D.new(); o.position = Vector3(l[0], l[1], l[2]); o.light_color = Color(1.0, 0.68, 0.36); o.light_energy = 1.3; o.omni_range = 7.0; o.distance_fade_enabled = true; o.distance_fade_begin = 30.0; o.distance_fade_length = 12.0; add_child(o)

# ---------- the street: each shape once, drawn wherever it stands
func _street() -> void:
	var shapes := {}
	var parts: Node = (load("res://assets/parts.glb") as PackedScene).instantiate()
	for c in parts.find_children("*", "MeshInstance3D", true, false): shapes[String(c.name)] = (c as MeshInstance3D).mesh
	parts.free()
	var mats: Array = []
	for m in st.mats: mats.append(_mat(m))
	for i in st.inst:
		var mesh: Mesh = shapes.get("s%d" % int(i.s))
		if mesh == null: continue
		var xf: Array = i.xf
		var n := xf.size() / 12
		var mat: Material = mats[int(i.m)]
		if n == 1 and i.col == null:
			var o := MeshInstance3D.new(); o.mesh = mesh; o.material_override = mat; o.transform = _xf(xf, 0); add_child(o); continue
		# neighbours together, so what is out of sight is not drawn
		var groups := {}
		for k in n:
			var key := int(floor(float(xf[k * 12 + 11]) / 24.0))
			if not groups.has(key): groups[key] = []
			groups[key].append(k)
		for key in groups:
			var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.use_colors = i.col != null; mm.mesh = mesh; mm.instance_count = groups[key].size()
			for q in groups[key].size():
				var k: int = groups[key][q]
				mm.set_instance_transform(q, _xf(xf, k))
				if i.col != null: mm.set_instance_color(q, Color(i.col[k * 3], i.col[k * 3 + 1], i.col[k * 3 + 2]))
			var mi := MultiMeshInstance3D.new(); mi.multimesh = mm; mi.material_override = mat; add_child(mi)

func _xf(a: Array, k: int) -> Transform3D:
	var o := k * 12
	return Transform3D(Basis(Vector3(a[o], a[o + 4], a[o + 8]), Vector3(a[o + 1], a[o + 5], a[o + 9]), Vector3(a[o + 2], a[o + 6], a[o + 10])), Vector3(a[o + 3], a[o + 7], a[o + 11]))

func _mat(m: Dictionary) -> Material:
	if m.kind == "shop" or m.kind == "room":
		var s := ShaderMaterial.new(); s.shader = load("res://room.gdshader"); s.set_shader_parameter("shop", m.kind == "shop")
		s.set_shader_parameter("pic", load("res://assets/shops.jpg" if m.kind == "shop" else "res://assets/rooms.jpg")); s.set_shader_parameter("grid", Vector2(3, 2) if m.kind == "shop" else Vector2(2, 2)); s.set_shader_parameter("power", 1.1); return s
	var key := String(m.key); var cut: bool = m.alpha == 2 or m.kind == "leaf"
	if web and (m.kind == "glow" or m.alpha == 1): cut = cut or m.alpha == 1
	if web or (m.kind != "glow" and m.alpha != 1):
		# few shaders for everything: a browser needs seconds to prepare each one
		var f := ShaderMaterial.new(); f.shader = _surface(web or m.two == 1 or cut, cut)
		for q in [["map", m.map], ["nmap", m.nrm], ["rmap", m.orm]]:
			if q[1] != null: f.set_shader_parameter(q[0], load("res://assets/" + q[1]))
		f.set_shader_parameter("tint", Vector3(m.col[0], m.col[1], m.col[2])); f.set_shader_parameter("rough", m.rough); f.set_shader_parameter("ndepth", m.ns); f.set_shader_parameter("metal", m.metal)
		if m.kind == "glow": f.set_shader_parameter("glow", Vector3(m.col[0], m.col[1], m.col[2]))
		elif m.emi != null: f.set_shader_parameter("glow", Vector3(m.emi[0], m.emi[1], m.emi[2]))
		if key.begins_with("ash"): var hh := key.substr(3).to_float(); f.set_shader_parameter("block", Vector2(hh, 0.92 if hh == 0.46 else 1.12)); f.set_shader_parameter("grime", 0.85)
		else: f.set_shader_parameter("grime", key.substr(1).to_float() if key.begins_with("h") else 0.5)
		f.set_shader_parameter("wet", key == "wet"); return f
	var o := StandardMaterial3D.new()
	o.vertex_color_use_as_albedo = true; o.albedo_color = Color(m.col[0], m.col[1], m.col[2]).linear_to_srgb(); o.roughness = m.rough
	if m.map != null: o.albedo_texture = load("res://assets/" + m.map)
	if m.kind == "glow": o.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	if m.alpha == 1: o.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; o.albedo_color.a = m.op
	return o

var _sh := {}
func _surface(two: bool, cut: bool) -> Shader:
	var k := "%s%s" % [two, cut]
	if not _sh.has(k):
		var src: Shader = load("res://surface.gdshader"); var s := Shader.new(); var c := src.code
		if two: c = c.replace("cull_back", "cull_disabled")
		if cut: c = c.replace("//CUT", "ALPHA = t.a; ALPHA_SCISSOR_THRESHOLD = 0.45;")
		s.code = c; _sh[k] = s
	return _sh[k]

# ---------- people
func _man(n: String, gun: String, p: Vector3, a: float) -> Man:
	var m := Man.new(); m.kind = n
	m.root = Node3D.new(); add_child(m.root)
	var b: Node3D = (load("res://assets/%s.glb" % n) as PackedScene).instantiate(); m.root.add_child(b)
	m.sk = b.find_children("*", "Skeleton3D", true, false)[0]
	m.an = b.find_children("*", "AnimationPlayer", true, false)[0]
	for k in ["idle", "walk", "run", "aim"]:
		if m.an.has_animation(k): m.an.get_animation(k).loop_mode = Animation.LOOP_LINEAR
	var mi: MeshInstance3D = b.find_children("*", "MeshInstance3D", true, false)[0]
	var src: BaseMaterial3D = mi.mesh.surface_get_material(0)
	m.mat = ShaderMaterial.new(); m.mat.shader = load("res://person.gdshader"); m.mat.set_shader_parameter("map", src.albedo_texture); m.mat.set_shader_parameter("nmap", src.normal_texture); m.mat.set_shader_parameter("face", load("res://assets/face_%s.webp" % n))
	mi.material_override = m.mat; mi.extra_cull_margin = 2.0
	m.arms = Arms.new(); m.arms.two = gun == "rifle"; m.sk.add_child(m.arms)
	m.hand = BoneAttachment3D.new(); m.hand.bone_name = "RightHand"; m.sk.add_child(m.hand)
	m.gun = (load("res://assets/%s.glb" % gun) as PackedScene).instantiate(); add_child(m.gun)
	m.root.position = Vector3(p.x, _floor(p.x, p.z), p.z); m.home = m.root.position; m.face = a; m.root.rotation.y = a
	_play(m, "idle", 1.0)
	return m

func _play(m: Man, n: String, sp := 1.0, fade := 0.22) -> void:
	if m.cur != n: m.an.play(n, fade); m.cur = n
	m.an.speed_scale = sp

func _floor(x: float, z: float) -> float:
	var h: Dictionary = st.h
	var fx := clampf((x - h.x0) / h.d, 0, h.nx - 1.001); var fz := clampf((z - h.z0) / h.d, 0, h.nz - 1.001)
	var i := int(fx); var k := int(fz); var a := fx - i; var b := fz - k; var w := int(h.nx); var v: Array = h.v
	return lerpf(lerpf(v[k * w + i], v[k * w + i + 1], a), lerpf(v[(k + 1) * w + i], v[(k + 1) * w + i + 1], a), b)

func _cx(z: float) -> float:
	var f := clampf(20.0 - z, 0, 116.0); return lerpf(st.cx[int(f)], st.cx[int(f) + 1], f - int(f))

# nobody walks through walls, crates or lamp posts
func _keep(p: Vector3, r := 0.35) -> Vector3:
	p.z = clampf(p.z, Z_MIN, Z_MAX)
	var c := _cx(p.z); p.x = clampf(p.x, c - 7.0 + r, c + 7.0 - r)
	for o in st.ob:
		if o.y0 > _floor(p.x, p.z) + 1.6 or o.hx > 6: continue
		var dx: float = p.x - o.x; var dz: float = p.z - o.z; var ox: float = o.hx + r - absf(dx); var oz: float = o.hz + r - absf(dz)
		if ox > 0 and oz > 0:
			if ox < oz: p.x += ox * (1.0 if dx >= 0 else -1.0)
			else: p.z += oz * (1.0 if dz >= 0 else -1.0)
	p.y = _floor(p.x, p.z); return p

# does something stand between two people? returns the free part of the line, 1 = free
func _clear(a: Vector3, b: Vector3) -> float:
	var best := 1.0; var d := b - a
	for o in st.ob:
		if o.hx > 6: continue
		var t0 := 0.0; var t1 := 1.0; var ok := true
		for q in [[a.x, d.x, o.x - o.hx, o.x + o.hx], [a.z, d.z, o.z - o.hz, o.z + o.hz], [a.y, d.y, o.y0, o.y1]]:
			if absf(q[1]) < 1e-6:
				if q[0] < q[2] or q[0] > q[3]: ok = false; break
			else:
				var u: float = (q[2] - q[0]) / q[1]; var v: float = (q[3] - q[0]) / q[1]
				t0 = maxf(t0, minf(u, v)); t1 = minf(t1, maxf(u, v))
		if ok and t0 < t1: best = minf(best, t0)
	return best

func _snd(n: String, p: Vector3, db := 0.0, pitch_v := 0.06) -> AudioStreamPlayer3D:
	var a := AudioStreamPlayer3D.new(); a.stream = (snd[n] as Array).pick_random(); a.volume_db = db; a.pitch_scale = randf_range(1.0 - pitch_v, 1.0 + pitch_v); a.unit_size = 12.0; add_child(a); a.global_position = p; a.play(); a.finished.connect(a.queue_free); return a

func _begin() -> void:
	started = true; ui.menu.visible = false; ui.hud.visible = true; music.play(); fight.play()
	if shot.size() == 0: Input.mouse_mode = Input.MOUSE_MODE_CAPTURED
	_say("Two policemen are looking for you. Hold the right mouse button to aim.", 6.0)

func _input(e: InputEvent) -> void:
	if not started:
		if (e is InputEventMouseButton or e is InputEventKey) and e.is_pressed(): _begin()
		return
	if e is InputEventMouseMotion and Input.mouse_mode == Input.MOUSE_MODE_CAPTURED:
		var k := 0.0011 if aim > 0.5 else 0.0021
		yaw -= e.relative.x * k; pitch = clampf(pitch + e.relative.y * k, -0.55, 0.75)
	if e is InputEventMouseButton and e.pressed:
		if Input.mouse_mode != Input.MOUSE_MODE_CAPTURED and shot.size() == 0: Input.mouse_mode = Input.MOUSE_MODE_CAPTURED; return
		if e.button_index == MOUSE_BUTTON_LEFT:
			if over > 1.5: get_tree().reload_current_scene()
			else: _fire()
	if e is InputEventKey and e.pressed and not e.echo:
		if e.physical_keycode == KEY_ESCAPE: Input.mouse_mode = Input.MOUSE_MODE_VISIBLE
		if e.physical_keycode == KEY_R: _reload()
		if over > 1.5 and e.physical_keycode in [KEY_SPACE, KEY_ENTER]: get_tree().reload_current_scene()

func _reload() -> void:
	if reload_t <= 0 and ammo < 7 and hp > 0: reload_t = 1.9; _snd("reload", hero.root.position + Vector3.UP)

func _look() -> Vector3: return Vector3(-sin(yaw) * cos(pitch), -sin(pitch), -cos(yaw) * cos(pitch))

func _fire() -> void:
	if hp <= 0 or cd > 0 or reload_t > 0: return
	aim = maxf(aim, 0.6)
	if ammo <= 0: _snd("dry", hero.root.position + Vector3.UP); _reload(); return
	ammo -= 1; cd = 0.42; shake = 0.5; hero.arms.kick = 1.0
	var from := cam.global_position; var d := -cam.global_basis.z
	d = (d + Vector3(randf_range(-1, 1), randf_range(-1, 1), randf_range(-1, 1)) * (0.004 if aim > 0.8 else 0.02)).normalized()
	var best: Man = null; var bt := 120.0; var head := false
	for f in foes:
		if f.dead: continue
		for q in [[1.62, 0.17, true], [1.2, 0.3, false], [0.75, 0.24, false], [0.35, 0.2, false]]:
			var c: Vector3 = f.root.position + Vector3.UP * q[0]; var t := (c - from).dot(d)
			if t > 0 and t < bt and (from + d * t).distance_to(c) < q[1]: best = f; bt = t; head = q[2]
	var end := from + d * bt; var fr := _clear(from + d * 2.5, end)
	if fr < 0.98: end = (from + d * 2.5).lerp(end, fr); best = null
	elif best == null:
		var t2 := bt
		for k in 60:
			var p := from + d * (k * 2.0)
			if absf(p.x - _cx(p.z)) > 7.0 or p.y < _floor(p.x, p.z): t2 = k * 2.0 - 1.0; break
		end = from + d * t2
	var mz := hero.gun.global_position + hero.gun.global_basis.z * 0.26
	_flash(mz); _smoke(mz, d); _trace(mz, end); _snd("pistol", mz, 2.0)
	if best: _hurt_foe(best, 100.0 if head else 38.0, d, end)
	else: _dust(end); _snd("stone", end)
	for f in foes: f.see = maxf(f.see, 0.8)

func _hurt_foe(f: Man, dmg: float, d: Vector3, at: Vector3) -> void:
	f.hp -= dmg; f.see = 1.0; f.tell = 0.0; f.cd = maxf(f.cd, 0.7); _blood(at, d)
	if f.hp <= 0:
		f.dead = true; f.arms.aim = 0; _snd("die", at); f.face = atan2(-d.x, -d.z); f.root.rotation.y = f.face
		_play(f, "dieb" if f.an.has_animation("dieb") else "dead", 1.0, 0.1); get_tree().create_timer(0.9).timeout.connect(func(): _snd("fall", f.root.position))
		if foes.all(func(q): return q.dead): over = 0.01; _say("The street is quiet. That was the trial: one street, Levon and two policemen, in Godot.\nClick to play again.", 60.0)
	else: f.busy = 0.5; f.cur = ""; _play(f, "hit", 1.6, 0.08); _snd("hurt", at)

func _process(dt: float) -> void:
	dt = minf(dt, 0.05)
	cd -= dt; shake = maxf(0, shake - dt * 2.4); hero.arms.kick = move_toward(hero.arms.kick, 0, dt * 5)
	if over > 0: over += dt
	if reload_t > 0:
		reload_t -= dt
		if reload_t <= 0: ammo = 7
	if started: _hero(dt)
	for f in foes: _foe(f, dt)
	_guns(); _camera(dt); _hud_step(dt)
	var hot := foes.any(func(f): return not f.dead and f.see > 0.5)
	if started: music.volume_db = move_toward(music.volume_db, -40.0 if hot else -14.0, dt * 14); fight.volume_db = move_toward(fight.volume_db, -14.0 if hot else -60.0, dt * 26)

func _hero(dt: float) -> void:
	if hp <= 0: return
	var i := Vector2(int(Input.is_physical_key_pressed(KEY_D)) - int(Input.is_physical_key_pressed(KEY_A)), int(Input.is_physical_key_pressed(KEY_W)) - int(Input.is_physical_key_pressed(KEY_S)))
	i.x += int(Input.is_physical_key_pressed(KEY_RIGHT)) - int(Input.is_physical_key_pressed(KEY_LEFT)); i.y += int(Input.is_physical_key_pressed(KEY_UP)) - int(Input.is_physical_key_pressed(KEY_DOWN))
	var want := Input.is_mouse_button_pressed(MOUSE_BUTTON_RIGHT)
	var run := Input.is_physical_key_pressed(KEY_SHIFT) and not want
	if bot: var r := _bot(); i = r[0]; want = r[1]; run = r[2]
	aim = move_toward(aim, 1.0 if want or cd > 0.05 else 0.0, dt * (6.0 if want else 2.2))
	var dir := (Vector3(-sin(yaw), 0, -cos(yaw)) * i.y + Vector3(cos(yaw), 0, -sin(yaw)) * i.x).limit_length(1.0)
	var sp := 5.6 if run else (1.3 if want else 1.6)
	hero.v = hero.v.lerp(dir * sp, 1.0 - exp(-dt * (6.0 if run else 8.0)))
	hero.root.position = _keep(hero.root.position + hero.v * dt)
	var s := hero.v.length()
	if aim > 0.3: hero.face = lerp_angle(hero.face, yaw + PI, 1.0 - exp(-dt * 12))
	elif s > 0.3: hero.face = lerp_angle(hero.face, atan2(hero.v.x, hero.v.z), 1.0 - exp(-dt * 7))
	hero.root.rotation.y = hero.face
	if s > 3.0: _play(hero, "run", s / 5.4)
	elif s > 0.25: _play(hero, "walk", s / 1.45 * (-1.0 if aim > 0.3 and hero.v.dot(_look()) < -0.2 else 1.0))
	else: _play(hero, "idle")
	hero.arms.aim = aim * (0.35 if reload_t > 0 else 1.0); hero.arms.dir = (_target() - (hero.root.position + Vector3.UP * 1.45)).normalized()
	if s > 0.4:
		step_t -= dt * (2.0 if s < 3 else 3.1)
		if step_t < 0: step_t = 1.0; _snd("step", hero.root.position, -14.0 if s < 3 else -8.0)

func _target() -> Vector3: return cam.global_position + _look() * 30.0

func _foe(f: Man, dt: float) -> void:
	f.arms.kick = move_toward(f.arms.kick, 0, dt * 4)
	if f.dead: return
	var p := f.root.position; var to := hero.root.position - p; var D := to.length(); var eye := Vector3.UP * 1.55
	var free := started and hp > 0 and _clear(p + eye, hero.root.position + Vector3.UP * 1.35) >= 0.98
	var ahead := cos(f.face - atan2(to.x, to.z)) > 0.25
	if free and (ahead or D < 5) and D < 34: f.see = minf(1.0, f.see + dt * clampf(16.0 / maxf(D, 4.0), 0.25, 2.5))
	else: f.see = maxf(0.0, f.see - dt * 0.12)
	f.busy -= dt; f.cd -= dt; f.said -= dt
	var v := Vector3.ZERO; var look := f.face; var aiming := 0.0
	if f.see > 0.5 and hp > 0:
		if f.said < 0: f.said = randf_range(4.0, 8.0); _snd("shout" + SHOUTS[f.kind], p + eye, 3.0, 0.03)
		look = atan2(to.x, to.z); var rg := 20.0 if f.kind == "polis" else 12.0
		if not free or D > rg: v = to.normalized() * 2.5
		else:
			aiming = 1.0
			if f.tell > 0:
				f.tell -= dt
				if f.tell <= 0: _foe_fire(f, D)
			elif f.cd < 0 and f.busy < 0: f.tell = 0.85
			else:
				if randf() < dt * 0.5: f.strafe *= -1
				v = Vector3(to.z, 0, -to.x).normalized() * f.strafe * 1.1
		if D < 3.0: v = -to.normalized() * 1.6
	else:
		var t := f.home + Vector3(0, 0, 6.0 * f.way) - p; t.y = 0
		if t.length() < 0.6: f.way *= -1
		v = t.normalized() * 1.25; look = atan2(v.x, v.z)
	if f.busy > 0: v = Vector3.ZERO
	f.v = f.v.lerp(v, 1.0 - exp(-dt * 5)); f.root.position = _keep(p + f.v * dt)
	f.face = lerp_angle(f.face, look, 1.0 - exp(-dt * 6)); f.root.rotation.y = f.face
	f.arms.aim = move_toward(f.arms.aim, aiming if f.busy < 0 else 0.0, dt * 3.5); f.arms.dir = (hero.root.position + Vector3.UP * 1.25 - (p + eye)).normalized()
	if f.busy <= 0:
		var s := f.v.length()
		if s > 2.0: _play(f, "run", 0.55)
		elif s > 0.25: _play(f, "walk", s / 1.45)
		else: _play(f, "idle")

func _foe_fire(f: Man, D: float) -> void:
	f.cd = randf_range(1.5, 2.6); f.arms.kick = 1.0
	var mz := f.gun.global_position + f.gun.global_basis.z * (0.85 if f.kind == "polis" else 0.26); var run := hero.v.length() / 5.6
	var hit := randf() < clampf(0.78 - D * 0.017 - run * 0.42, 0.12, 0.8); var at := hero.root.position + Vector3.UP * 1.25
	if not hit: at += Vector3(randf_range(0.5, 1.1) * (1 if randf() < 0.5 else -1), randf_range(-0.2, 0.7), 0)
	var d := (at - mz).normalized(); _flash(mz); _smoke(mz, d); _snd("rifle" if f.kind == "polis" else "pistol", mz, 3.0)
	if hit:
		hp -= 17.0 if f.kind == "polis" else 12.0; shake = 0.9; ui.red.modulate.a = 0.75; _blood(at, d); _snd("hurt", at); _trace(mz, at)
		if hp <= 0: hp = 0; hero.arms.aim = 0; aim = 0; hero.cur = ""; _play(hero, "dead", 1.0, 0.1); over = 0.01; _say("Levon has fallen. Click to try again.", 60.0)
	else: _trace(mz, at + d * 12.0); _snd("stone", at + d * 4.0, -4.0)

func _guns() -> void:
	for m: Man in [hero] + foes:
		var h := m.hand.global_transform; var fw := m.root.global_basis.z
		var grip := h.origin + h.basis.y.normalized() * 0.075
		if m.dead or (m == hero and hp <= 0): m.gun.global_position = grip; continue
		var rest := (h.basis.y.normalized() - Vector3.UP * 0.25).normalized()
		if m.arms.two: rest = (fw * 0.45 + Vector3.UP * 0.55 + m.root.global_basis.x * 0.75).normalized()
		var d := rest.slerp((m.arms.dir + Vector3.UP * m.arms.kick * 0.3).normalized(), m.arms.aim).normalized()
		var x := Vector3.UP.cross(d)
		x = x.normalized() if x.length() > 0.05 else m.root.global_basis.x
		m.gun.global_transform = Transform3D(Basis(x, d.cross(x).normalized(), d), grip)

func _camera(dt: float) -> void:
	if shot.has("shots"): return
	var t := Time.get_ticks_msec() * 0.001
	if not started: cam.global_position = Vector3(sin(t * 0.1) * 2.0, _floor(0, 9) + 2.0, 9); cam.look_at(Vector3(0, _floor(0, -30) + 5.0, -40)); return
	var d := _look(); var r := Vector3(cos(yaw), 0, -sin(yaw)); var a := smoothstep(0.0, 1.0, aim)
	var piv := hero.root.position + Vector3.UP * lerpf(1.55, 1.6, a) + r * lerpf(0.55, 0.62, a)
	var want := piv - d * lerpf(3.1, 1.55, a); var c := _cx(want.z); want.x = clampf(want.x, c - 6.8, c + 6.8); want.y = maxf(want.y, _floor(want.x, want.z) + 0.25)
	var fr := _clear(piv, want); want = piv.lerp(want, clampf(fr - 0.06, 0.15, 1.0))
	cam_p = want if cam_p == Vector3.ZERO else cam_p.lerp(want, 1.0 - exp(-dt * 18))
	cam.global_position = cam_p; cam.look_at(cam_p + d)
	cam.rotation += Vector3(randf_range(-1, 1), randf_range(-1, 1), 0) * shake * shake * 0.012; cam.fov = lerpf(58, 42, a)

# ---------- smoke, sparks, dust, blood
func _flash(p: Vector3) -> void:
	var l := OmniLight3D.new(); l.light_color = Color(1, 0.75, 0.4); l.light_energy = 6; l.omni_range = 7; add_child(l); l.global_position = p
	_puff(p, 6, Color(1, 0.75, 0.35), 0.05, 0.06, 2.0, Vector3.ZERO, true)
	var t := create_tween(); t.tween_property(l, "light_energy", 0.0, 0.09); t.tween_callback(l.queue_free)
func _smoke(p: Vector3, d: Vector3) -> void: _puff(p, 14, Color(0.85, 0.82, 0.78, 0.28), 0.10, 1.4, 1.2, d)
func _dust(p: Vector3) -> void: _puff(p, 16, Color(0.75, 0.68, 0.58, 0.5), 0.06, 0.7, 1.4, Vector3.UP)
func _blood(p: Vector3, d: Vector3) -> void: _puff(p, 26, Color(0.30, 0.015, 0.01), 0.012, 0.8, 2.6, d, false, 9.8)

func _puff(p: Vector3, n: int, c: Color, size: float, life: float, speed: float, d := Vector3.UP, glow := false, grav := 0.0) -> void:
	var g := CPUParticles3D.new(); g.one_shot = true; g.explosiveness = 0.95; g.amount = n; g.lifetime = life; g.direction = d if d != Vector3.ZERO else Vector3.UP; g.spread = 180.0 if d == Vector3.ZERO else 28.0; g.initial_velocity_min = speed * 0.3; g.initial_velocity_max = speed; g.gravity = Vector3(0, -grav if grav > 0 else 0.25, 0); g.scale_amount_min = 0.6; g.scale_amount_max = 1.6
	if grav == 0: g.damping_min = 1.0; g.damping_max = 2.0
	var q := QuadMesh.new(); q.size = Vector2.ONE * size * (2.0 if grav > 0 else 4.0); var m := StandardMaterial3D.new(); m.billboard_mode = BaseMaterial3D.BILLBOARD_PARTICLES; m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; m.vertex_color_use_as_albedo = true; m.albedo_texture = _soft(); m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED if glow else BaseMaterial3D.SHADING_MODE_PER_PIXEL
	if glow: m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD; m.albedo_color = Color(3, 3, 3)
	q.material = m; g.mesh = q; var gr := Gradient.new(); gr.set_color(0, c); gr.set_color(1, Color(c.r, c.g, c.b, 0.0 if grav == 0 else c.a)); g.color_ramp = gr
	add_child(g); g.global_position = p; g.emitting = true; get_tree().create_timer(life + 0.3).timeout.connect(g.queue_free)

var _soft_t: GradientTexture2D
func _soft() -> GradientTexture2D:
	if _soft_t == null:
		_soft_t = GradientTexture2D.new(); _soft_t.fill = GradientTexture2D.FILL_RADIAL; _soft_t.fill_from = Vector2(0.5, 0.5); _soft_t.fill_to = Vector2(1.0, 0.5); var g := Gradient.new(); g.set_color(0, Color.WHITE); g.set_color(1, Color(1, 1, 1, 0)); _soft_t.gradient = g
	return _soft_t

func _trace(a: Vector3, b: Vector3) -> void:
	var L := a.distance_to(b)
	if L < 0.5: return
	var m := MeshInstance3D.new(); var c := BoxMesh.new(); c.size = Vector3(0.012, 0.012, L); var q := StandardMaterial3D.new(); q.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; q.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; q.albedo_color = Color(1, 0.86, 0.6, 0.35); c.material = q; m.mesh = c; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(m); m.look_at_from_position((a + b) * 0.5, b, Vector3.UP if absf((b - a).normalized().y) < 0.98 else Vector3.RIGHT)
	var t := create_tween(); t.tween_property(q, "albedo_color:a", 0.0, 0.12); t.tween_callback(m.queue_free)

# ---------- signs on the screen
func _hud() -> void:
	var cl := CanvasLayer.new(); add_child(cl)
	var red := ColorRect.new(); red.color = Color(0.5, 0.02, 0.02, 0.45); red.set_anchors_preset(Control.PRESET_FULL_RECT); red.modulate.a = 0; red.mouse_filter = Control.MOUSE_FILTER_IGNORE; cl.add_child(red); ui.red = red
	var hud := Control.new(); hud.set_anchors_preset(Control.PRESET_FULL_RECT); hud.mouse_filter = Control.MOUSE_FILTER_IGNORE; hud.visible = false; cl.add_child(hud); ui.hud = hud
	ui.say = _label(hud, "", 22, Control.PRESET_BOTTOM_WIDE, Vector4(120, -130, -120, -50), HORIZONTAL_ALIGNMENT_CENTER)
	ui.ammo = _label(hud, "7", 34, Control.PRESET_BOTTOM_RIGHT, Vector4(-220, -76, -28, -24), HORIZONTAL_ALIGNMENT_RIGHT)
	_label(hud, "Levon", 16, Control.PRESET_BOTTOM_LEFT, Vector4(28, -74, 200, -50), HORIZONTAL_ALIGNMENT_LEFT)
	var back := ColorRect.new(); back.color = Color(0, 0, 0, 0.45); hud.add_child(back); back.set_anchors_preset(Control.PRESET_BOTTOM_LEFT); back.offset_left = 28; back.offset_top = -42; back.offset_right = 268; back.offset_bottom = -34
	var bar := ColorRect.new(); bar.color = Color(0.97, 0.93, 0.84); back.add_child(bar); bar.size = Vector2(240, 8); ui.bar = bar
	var dot := ColorRect.new(); dot.color = Color(1, 0.95, 0.85, 0.9); hud.add_child(dot); dot.set_anchors_preset(Control.PRESET_CENTER); dot.offset_left = -2; dot.offset_top = -2; dot.offset_right = 2; dot.offset_bottom = 2; ui.dot = dot
	ui.fps = _label(hud, "", 14, Control.PRESET_TOP_RIGHT, Vector4(-200, 14, -20, 40), HORIZONTAL_ALIGNMENT_RIGHT)
	var menu := ColorRect.new(); menu.color = Color(0.02, 0.03, 0.07, 0.5); menu.set_anchors_preset(Control.PRESET_FULL_RECT); menu.mouse_filter = Control.MOUSE_FILTER_IGNORE; cl.add_child(menu); ui.menu = menu
	_label(menu, "1915", 110, Control.PRESET_CENTER, Vector4(-400, -170, 400, -40), HORIZONTAL_ALIGNMENT_CENTER)
	_label(menu, "A trial in the Godot engine: one street, Levon and two policemen", 24, Control.PRESET_CENTER, Vector4(-500, -30, 500, 10), HORIZONTAL_ALIGNMENT_CENTER)
	_label(menu, "W A S D walk   Shift run   right mouse button aim   left mouse button shoot   R reload\n\nClick to begin", 19, Control.PRESET_CENTER, Vector4(-560, 40, 560, 140), HORIZONTAL_ALIGNMENT_CENTER)

func _label(p: Control, t: String, s: int, pre: int, o: Vector4, al: int) -> Label:
	var l := Label.new(); l.text = t; l.add_theme_font_size_override("font_size", s); l.add_theme_color_override("font_color", Color(0.98, 0.94, 0.86)); l.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0.75)); l.add_theme_constant_override("outline_size", 6); l.horizontal_alignment = al; l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART if s < 30 else TextServer.AUTOWRAP_OFF; l.mouse_filter = Control.MOUSE_FILTER_IGNORE; p.add_child(l); l.set_anchors_preset(pre); l.offset_left = o.x; l.offset_top = o.y; l.offset_right = o.z; l.offset_bottom = o.w; return l

var say_t := 0.0
func _say(t: String, s: float) -> void: ui.say.text = t; say_t = s

func _hud_step(dt: float) -> void:
	say_t -= dt
	if say_t < 0: ui.say.text = ""
	ui.red.modulate.a = move_toward(ui.red.modulate.a, 0.35 if hp > 0 and hp < 30 else 0.0, dt * 1.6)
	ui.ammo.text = "..." if reload_t > 0 else "%d" % ammo; ui.bar.size.x = 240.0 * hp / 100.0; ui.dot.visible = aim > 0.3 and hp > 0; ui.fps.text = "%d fps" % Engine.get_frames_per_second()

# ---------- for checking: it plays by itself, or takes pictures
var bot_t := 0.0
func _bot() -> Array:
	bot_t += get_process_delta_time()
	var f: Man = null
	for q in foes:
		if not q.dead and (f == null or q.root.position.distance_to(hero.root.position) < f.root.position.distance_to(hero.root.position)): f = q
	if f == null or bot_t > 90.0: print("BOT ", "WON" if f == null else "TIME", " hp ", hp, " t ", snappedf(bot_t, 0.1), " fps ", Engine.get_frames_per_second()); get_tree().quit(); return [Vector2.ZERO, false, false]
	var t := f.root.position + Vector3.UP * 1.25 - cam.global_position; var D := t.length()
	yaw = lerp_angle(yaw, atan2(-t.x, -t.z), 0.2); pitch = lerpf(pitch, -asin(clampf(t.y / D, -1, 1)), 0.2)
	if D < 22 and aim > 0.95 and absf(angle_difference(yaw, atan2(-t.x, -t.z))) < 0.01: _fire()
	return [Vector2(0.6 if fmod(bot_t, 3) < 1.5 else -0.6, 1.0 if D > 16 else 0.0), D < 24, D > 30]

func _shots() -> void:
	ui.hud.visible = false
	for i in 40: await get_tree().process_frame
	var L := [["a", Vector3(1.2, 1.9, 7.6), Vector3(0, 1.4, -20)], ["b", Vector3(1.6, 1.6, 6.2), Vector3(0, 1.15, 4)], ["c", Vector3(0.6, 1.5, 1.6), Vector3(0, 1.3, 4)], ["d", Vector3(-1.0, 1.5, -34.2), Vector3(-3, 1.2, -38)], ["e", Vector3(-3, 1.7, -8), Vector3(7, 2.4, -16)]]
	for q in L:
		if q[0] == "c": aim = 1.0
		hero.arms.aim = 1.0 if q[0] == "c" else 0.0; hero.arms.dir = Vector3(0, 0.02, -1); foes[0].root.position = Vector3(-3, _floor(-3, -38), -38); set_process(q[0] == "a")
		cam.global_position = q[1] + Vector3.UP * _floor(q[1].x, q[1].z); cam.look_at(q[2] + Vector3.UP * _floor(q[2].x, q[2].z))
		for i in 12: _guns(); await get_tree().process_frame
		await RenderingServer.frame_post_draw
		get_viewport().get_texture().get_image().save_jpg(OS.get_environment("SHOTS") + "/gd_%s.jpg" % q[0], 0.9)
	print("SHOTS fps ", Engine.get_frames_per_second(), " ", RenderingServer.get_video_adapter_name(), " tris ", RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME))
	get_tree().quit()
