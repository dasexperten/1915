class_name Airs extends Node3D
# What moves in the air by itself: watch fires, chimney smoke, petals of the Judas trees, candle flames, the jet of the street fountain.
# Where each stands comes from the browser version (airs.json). Whatever is far away is switched off.
var soft: GradientTexture2D
var all: Array = []   # [node, place, how far it is seen]
var smoke: Array = []
var tongues: Array = []
var t := 0.0
var next := 0.0

func _mat(c: Color, glow: bool) -> StandardMaterial3D:
	var m := StandardMaterial3D.new(); m.billboard_mode = BaseMaterial3D.BILLBOARD_PARTICLES; m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; m.vertex_color_use_as_albedo = true; m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.albedo_texture = soft; m.albedo_color = c; if glow: m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
	return m
func _cloud(p: Vector3, n: int, life: float, size: Vector2, m: StandardMaterial3D, colors: Array, far: float) -> CPUParticles3D:
	var g := CPUParticles3D.new(); g.amount = n; g.lifetime = life; g.preprocess = life; g.randomness = 0.5; g.local_coords = true
	var q := QuadMesh.new(); q.size = size; q.material = m; g.mesh = q; g.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var r := Gradient.new(); r.offsets = PackedFloat32Array([0.0, 0.2, 1.0]); r.colors = PackedColorArray(colors); g.color_ramp = r
	g.gravity = Vector3.ZERO; g.direction = Vector3.UP; g.position = p; g.visible = false; add_child(g); all.append([g, p, far]); return g
func _curve(a: float, b: float) -> Curve: var c := Curve.new(); c.max_value = maxf(a, b); c.add_point(Vector2(0, a)); c.add_point(Vector2(1, b)); return c

func _ready() -> void:
	soft = GradientTexture2D.new(); soft.fill = GradientTexture2D.FILL_RADIAL; soft.fill_from = Vector2(0.5, 0.5); soft.fill_to = Vector2(1, 0.5); var w := Gradient.new(); w.set_color(0, Color.WHITE); w.set_color(1, Color(1, 1, 1, 0)); soft.gradient = w
	var d: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/airs.json"))
	for f in d.fires:
		var p := Vector3(f[0], f[1], f[2])
		var g := _cloud(p, 26, 0.75, Vector2(0.26, 0.40), _mat(Color(1.7, 1.5, 1.3), true), [Color(1, 0.62, 0.24, 0.0), Color(1, 0.55, 0.18, 0.5), Color(0.9, 0.18, 0.03, 0.0)], 90.0)
		g.emission_shape = CPUParticles3D.EMISSION_SHAPE_SPHERE; g.emission_sphere_radius = 0.15; g.spread = 8.0; g.initial_velocity_min = 0.6; g.initial_velocity_max = 1.15; g.scale_amount_curve = _curve(1.0, 0.25)
		var s := _cloud(p, 10, 1.9, Vector2(0.028, 0.028), _mat(Color(2.4, 2.0, 1.6), true), [Color(1, 0.6, 0.2), Color(1, 0.5, 0.15), Color(1, 0.3, 0.05, 0.0)], 50.0)
		s.emission_shape = CPUParticles3D.EMISSION_SHAPE_SPHERE; s.emission_sphere_radius = 0.15; s.spread = 22.0; s.initial_velocity_min = 0.7; s.initial_velocity_max = 1.6
	for c in d.chim:
		var k: float = sqrt(c[3]); var g := _cloud(Vector3(c[0], c[1], c[2]), 12, 15.0, Vector2(0.9, 0.9) * k, _mat(Color.WHITE, false), [Color(1, 1, 1, 0), Color(1, 1, 1, 0.34), Color(1, 1, 1, 0)], 170.0)
		g.spread = 6.0; g.initial_velocity_min = 0.42 * k; g.initial_velocity_max = 0.58 * k; g.gravity = Vector3(-0.022, 0.0, 0.013); g.scale_amount_curve = _curve(0.7, 4.2); smoke.append([g, float(c[4])])
	for b in d.bloom:
		var g := _cloud(Vector3(b[0], b[1], b[2]), 34, 11.0, Vector2(0.05, 0.036), _mat(Color(0.95, 0.52, 0.78), false), [Color(1, 1, 1, 0), Color(1, 1, 1, 0.95), Color(1, 1, 1, 0.9)], 60.0)
		(g.mesh.material as StandardMaterial3D).albedo_texture = null; g.emission_shape = CPUParticles3D.EMISSION_SHAPE_BOX; g.emission_box_extents = Vector3(b[3] * 0.7, 0.2, b[3] * 0.7); g.direction = Vector3(-0.5, -1, 0.3); g.spread = 14.0
		g.initial_velocity_min = 0.38; g.initial_velocity_max = 0.5; g.angle_max = 360.0; g.angular_velocity_min = -90.0; g.angular_velocity_max = 90.0
	for s in d.spouts:
		var h: float = s[1] - s[3]; var g := _cloud(Vector3(s[0], s[1], s[2]), 46, sqrt(2 * h / 9.8), Vector2(0.03, 0.09), _mat(Color(0.80, 0.88, 0.95), false), [Color(1, 1, 1, 0.55), Color(1, 1, 1, 0.5), Color(1, 1, 1, 0.35)], 40.0)
		g.gravity = Vector3(0, -9.8, 0); g.spread = 2.0; g.initial_velocity_min = 0.0; g.initial_velocity_max = 0.05
		var r := _cloud(Vector3(s[0], s[3] + 0.01, s[2]), 16, 0.3, Vector2(0.02, 0.02), _mat(Color(0.85, 0.92, 1.0), false), [Color(1, 1, 1, 0.6), Color(1, 1, 1, 0.5), Color(1, 1, 1, 0.0)], 30.0)
		r.gravity = Vector3(0, -6, 0); r.spread = 55.0; r.initial_velocity_min = 0.5; r.initial_velocity_max = 0.9
	for f in d.flames:
		var o := MeshInstance3D.new(); var q := QuadMesh.new(); q.size = Vector2(0.034, 0.075) * float(f[3]); q.center_offset = Vector3(0, q.size.y * 0.4, 0); var m := _mat(Color(2.6, 1.7, 0.7), true); m.billboard_mode = BaseMaterial3D.BILLBOARD_FIXED_Y; m.billboard_keep_scale = true; q.material = m; o.mesh = q
		o.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; o.position = Vector3(f[0], f[1], f[2]); add_child(o); all.append([o, o.position, 30.0]); tongues.append([o, randf() * 6.0])

func step(dt: float, cam: Vector3, tod: float, room: bool) -> void:
	t += dt; next -= dt
	for q in tongues: if q[0].visible: q[0].scale = Vector3(1, 1 + 0.12 * sin(t * 11 + q[1]) + 0.08 * sin(t * 23 + q[1] * 2), 1)
	if next > 0: return
	next = 0.4
	for a in all: a[0].visible = not room and cam.distance_squared_to(a[1]) < a[2] * a[2]
	var k := clampf(tod, 0, 1)
	for s in smoke: if s[0].visible: (s[0].mesh.material as StandardMaterial3D).albedo_color = Color(0.62, 0.52, 0.46).lerp(Color(0.23, 0.20, 0.19), s[1]).lerp(Color(0.12, 0.135, 0.21).lerp(Color(0.05, 0.055, 0.085), s[1]), k)
