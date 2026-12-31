class_name Fx extends Node3D
# Smoke, sparks, dust, blood drops that stay on the stones, tracers, marks of bullets.

var soft: GradientTexture2D
var drops: Array = []
var mm: MultiMesh
var di := 0
const N := 170

func _ready() -> void:
	soft = GradientTexture2D.new(); soft.fill = GradientTexture2D.FILL_RADIAL; soft.fill_from = Vector2(0.5, 0.5); soft.fill_to = Vector2(1, 0.5); var g := Gradient.new(); g.set_color(0, Color.WHITE); g.set_color(1, Color(1, 1, 1, 0)); soft.gradient = g
	mm = MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; var s := SphereMesh.new(); s.radius = 1; s.height = 2; s.radial_segments = 7; s.rings = 4; var m := StandardMaterial3D.new(); m.albedo_color = Color(0.30, 0.03, 0.025); m.roughness = 0.2; s.material = m; mm.mesh = s; mm.instance_count = N
	var o := MultiMeshInstance3D.new(); o.multimesh = mm; o.custom_aabb = AABB(Vector3(-2000, -100, -2000), Vector3(4000, 300, 4000)); add_child(o)
	for i in N: drops.append({"t": 0.0}); mm.set_instance_transform(i, Transform3D(Basis().scaled(Vector3.ZERO), Vector3.ZERO))

func puff(p: Vector3, n: int, c: Color, size: float, life: float, speed: float, d := Vector3.UP, glow := false, grav := 0.0, spread := 28.0) -> void:
	var g := CPUParticles3D.new(); g.one_shot = true; g.explosiveness = 0.95; g.amount = n; g.lifetime = life; g.direction = d if d != Vector3.ZERO else Vector3.UP; g.spread = 180.0 if d == Vector3.ZERO else spread; g.initial_velocity_min = speed * 0.3; g.initial_velocity_max = speed; g.gravity = Vector3(0, -grav if grav > 0 else 0.25, 0); g.scale_amount_min = 0.6; g.scale_amount_max = 1.6
	if grav == 0: g.damping_min = 1.0; g.damping_max = 2.0
	var q := QuadMesh.new(); q.size = Vector2.ONE * size * (2.0 if grav > 0 else 4.0); var m := StandardMaterial3D.new(); m.billboard_mode = BaseMaterial3D.BILLBOARD_PARTICLES; m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; m.vertex_color_use_as_albedo = true; m.albedo_texture = soft; m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED if glow else BaseMaterial3D.SHADING_MODE_PER_PIXEL
	if glow: m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD; m.albedo_color = Color(3, 3, 3)
	q.material = m; g.mesh = q; var gr := Gradient.new(); gr.set_color(0, c); gr.set_color(1, Color(c.r, c.g, c.b, 0.0 if grav == 0 else c.a)); g.color_ramp = gr
	add_child(g); g.global_position = p; g.emitting = true; get_tree().create_timer(life + 0.3).timeout.connect(g.queue_free)

func muzzle(p: Vector3, d: Vector3) -> void:
	var l := OmniLight3D.new(); l.light_color = Color("ffc070"); l.light_energy = 8; l.omni_range = 14; l.omni_attenuation = 1.6; add_child(l); l.global_position = p; var t := create_tween(); t.tween_property(l, "light_energy", 0.0, 0.09); t.tween_callback(l.queue_free)
	puff(p, 6, Color(1, 0.75, 0.35), 0.05, 0.06, 2.0, Vector3.ZERO, true); puff(p, 14, Color(0.85, 0.82, 0.78, 0.28), 0.10, 1.4, 1.2, d)
func dust(p: Vector3, n: Vector3) -> void: puff(p, 14, Color(0.75, 0.68, 0.58, 0.45), 0.05, 0.7, 1.4, n); puff(p, 5, Color(1, 0.8, 0.45), 0.012, 0.18, 3.0, n, true, 6.0)
func sparks(p: Vector3) -> void:
	puff(p, 16, Color(1, 0.75, 0.38), 0.008, 0.28, 4.0, Vector3.UP, true, 9.0, 80.0); var l := OmniLight3D.new(); l.light_color = Color(1, 0.8, 0.5); l.light_energy = 3; l.omni_range = 5; add_child(l); l.global_position = p; var t := create_tween(); t.tween_property(l, "light_energy", 0.0, 0.14); t.tween_callback(l.queue_free)

func blood(p: Vector3, d: Vector3, n := 10, k := 1.0) -> void:
	puff(p, 10 + n, Color(0.30, 0.015, 0.01), 0.010, 0.7, 2.4 * k, d, false, 9.8, 35.0)
	for i in n * 2:
		di = (di + 1) % N; var a := randf_range(-0.65, 0.65); var u := randf_range(1, 4.2) * k; var v := Vector3(d.x, 0, d.z).rotated(Vector3.UP, a) * u; v.y = randf_range(0.2, 2.7) * k
		drops[di] = {"t": randf_range(16, 26), "p": p, "v": v, "r": randf_range(0.006, 0.010) if randf() < 0.2 else randf_range(0.0022, 0.0055), "g": false, "w": 0.0}
func step(dt: float) -> void:
	for i in N:
		var q: Dictionary = drops[i]
		if q.t <= 0: continue
		q.t -= dt
		if q.t <= 0: mm.set_instance_transform(i, Transform3D(Basis().scaled(Vector3.ZERO), Vector3.ZERO)); continue
		if not q.g:
			q.v.y -= 9.8 * dt; q.p += q.v * dt; var f := Town.floor_at(q.p.x, q.p.z)
			if q.p.y <= f + 0.008: q.g = true; q.p.y = f + 0.012; q.w = q.r * randf_range(3, 6.5); mm.set_instance_transform(i, Transform3D(Basis().scaled(Vector3(q.w, 0.0025, q.w)), q.p))
			else: mm.set_instance_transform(i, Transform3D(Basis().scaled(Vector3.ONE * q.r), q.p))
		elif q.t < 3: var e: float = q.t / 3; mm.set_instance_transform(i, Transform3D(Basis().scaled(Vector3(q.w * e, 0.0025, q.w * e)), q.p))

func tracer(a: Vector3, b: Vector3) -> void:
	var L := a.distance_to(b)
	if L < 0.6: return
	var m := MeshInstance3D.new(); var c := BoxMesh.new(); c.size = Vector3(0.012, 0.012, L); var q := StandardMaterial3D.new(); q.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; q.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; q.albedo_color = Color(1, 0.86, 0.6, 0.35); c.material = q; m.mesh = c; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(m); m.look_at_from_position((a + b) * 0.5, b, Vector3.UP if absf((b - a).normalized().y) < 0.98 else Vector3.RIGHT); var t := create_tween(); t.tween_property(q, "albedo_color:a", 0.0, 0.12); t.tween_callback(m.queue_free)

var holes: Array = []
func hole(p: Vector3, n: Vector3) -> void:
	var d := Decal.new(); d.size = Vector3(0.12, 0.5, 0.12); d.texture_albedo = soft; d.modulate = Color(0.04, 0.035, 0.03); d.cull_mask = 1; add_child(d); d.global_position = p; var x := n.cross(Vector3.RIGHT if absf(n.x) < 0.9 else Vector3.UP).normalized(); d.global_basis = Basis(x, n, x.cross(n)); holes.append(d); if holes.size() > 40: holes.pop_front().queue_free()

var pool_m: StandardMaterial3D
func pool(p: Vector3) -> MeshInstance3D:
	if pool_m == null: pool_m = StandardMaterial3D.new(); pool_m.albedo_color = Color(0.17, 0.02, 0.016, 0.85); pool_m.roughness = 0.22; pool_m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	var m := MeshInstance3D.new(); var c := CylinderMesh.new(); c.top_radius = 1; c.bottom_radius = 1; c.height = 0.004; c.radial_segments = 24; m.mesh = c; m.material_override = pool_m; add_child(m); m.global_position = Vector3(p.x, Town.floor_at(p.x, p.z) + 0.012, p.z); m.rotation.x = -atan(Town.slope(p.x, p.z)); m.scale = Vector3(0.05, 1, 0.05); return m
