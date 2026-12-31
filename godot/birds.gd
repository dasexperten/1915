class_name Birds extends Node3D
# Pigeons: they walk, peck, look about, and go up with a clatter when somebody comes too near. A port of life.js.
const N := 46
var mm: Array = []
var L: Array = []
var FL: Array = []
var t := 0.0
func _ready() -> void:
	var c := Town.cx(-106); FL = [[3, -19], [-3.2, -72], [c + 13, -108], [c + 11, -97], [11, -196], [3, -216], [-14, -190], [3, -344], [-12, -368], [14, -372]]
	for i in 6: var n: Node = (load("res://assets/bird%d.glb" % i) as PackedScene).instantiate(); var o: MeshInstance3D = n if n is MeshInstance3D else n.find_children("*", "MeshInstance3D", true, false)[0]; var m := MultiMesh.new(); m.transform_format = MultiMesh.TRANSFORM_3D; m.use_colors = true; m.mesh = o.mesh; m.instance_count = N; var q := MultiMeshInstance3D.new(); q.multimesh = m; q.material_override = o.mesh.surface_get_material(0); q.custom_aabb = AABB(Vector3(-70, -10, -430), Vector3(140, 90, 450)); q.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if i == 0 else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(q); mm.append(m); n.queue_free()
	for i in N:
		var h := i * FL.size() / N; L.append({"h": h, "x": FL[h][0] + randf_range(-1.8, 1.8), "z": FL[h][1] + randf_range(-1.8, 1.8), "a": randf() * 6.3, "t": randf() * 3, "ph": randf() * 9, "fly": false, "s": randf_range(0.9, 1.1), "pk": false, "mv": 0.0, "dl": -1.0, "y": 0.0, "off": false}); var k := randf_range(0.6, 1.25); var col := Color(1.7, 1.62, 1.5) if randf() < 0.12 else Color(k, k, k)
		for m in 6: mm[m].set_instance_color(i, col if m < 3 else Color.WHITE); mm[m].set_instance_transform(i, ZERO)
const ZERO := Transform3D(Vector3.ZERO, Vector3.ZERO, Vector3.ZERO, Vector3(0, -50, 0))
static func rot(p: float, y: float, r: float) -> Basis: return Basis.from_euler(Vector3(p, y, r), EULER_ORDER_YXZ)
func step(dt: float, g: Node) -> void:
	t += dt; var P: Vector3 = g.hero.root.position; var C: Vector3 = g.cam.global_position; var shot: bool = g.fear > 8.6; var up := 0; var T: Dictionary = g.city.tram
	for i in N:
		var b: Dictionary = L[i]; var pitch := 0.0; var flap := 0.0; var hz := 0.0; var hp := 0.0; var y := 0.0
		if not b.fly:
			var d := Vector2(b.x - P.x, b.z - P.z).length()
			if Vector2(b.x - C.x, b.z - C.z).length() > 60:
				if not b.off: b.off = true; for m in 6: mm[m].set_instance_transform(i, ZERO)
				continue
			b.off = false; var scare: bool = (g.mode == "play" and d < 3.6 + b.ph * 0.12) or (shot and d < 45) or (T.v > 0.5 and Vector2(b.x - Town.cx(T.z), b.z - T.z).length() < 5.5)
			if not scare: for q in g.crowd: var v: Vector3 = q.pos(); if absf(v.x - b.x) < 1.1 and absf(v.z - b.z) < 1.1: scare = true; break
			if scare:
				if b.dl < 0: b.dl = randf() * 0.35
				b.dl -= dt
				if b.dl < 0:
					var h: int = b.h; for k in 8: h = randi() % FL.size(); if h != b.h and Vector2(FL[h][0] - b.x, FL[h][1] - b.z).length() < 70 and Vector2(FL[h][0] - P.x, FL[h][1] - P.z).length() > 12: break
					b.fly = true; b.h = h; b.p = 0.0; b.x0 = b.x; b.z0 = b.z; b.y0 = Town.floor_at(b.x, b.z); b.x1 = FL[h][0] + randf_range(-2.4, 2.4); b.z1 = FL[h][1] + randf_range(-2.4, 2.4); b.y1 = Town.floor_at(b.x1, b.z1); b.up = randf_range(8, 17); b.T = maxf(3.2, Vector2(b.x1 - b.x, b.z1 - b.z).length() / randf_range(6.5, 8.5)); b.bx = randf_range(-9, 9); b.w = randf_range(8.5, 11); b.y = b.y0; up += 1
			b.t -= dt
			if b.t < 0: b.t = randf_range(0.5, 2.6); b.mv = randf_range(0.18, 0.4) if randf() < 0.45 else 0.0; b.pk = b.mv == 0 and randf() < 0.75; var F: Array = FL[b.h]; b.a = atan2(F[0] - b.x, F[1] - b.z) if Vector2(b.x - F[0], b.z - F[1]).length() > 2.6 else b.a + randf_range(-1.3, 1.3)
			if b.mv > 0: b.x += sin(b.a) * b.mv * dt; b.z += cos(b.a) * b.mv * dt
			y = Town.floor_at(b.x, b.z)
			if b.pk: var q := maxf(0, sin(t * 7 + b.ph)); pitch = q * 0.62; hp = q * 1.1; hz = q * 0.012
			elif b.mv > 0: var q := fmod(t * 2.6 + b.ph, 1.0); hz = lerpf(-0.018, 0.022, q * 4) if q < 0.25 else lerpf(0.022, -0.018, (q - 0.25) / 0.75); pitch = sin(t * 16.3 + b.ph) * 0.03
			elif sin(t * 0.9 + b.ph * 3) > 0.6: hp = 0.12
		if b.fly:
			b.p += dt / b.T; var p: float = b.p; var u := p * p * (3 - 2 * p) * 0.6 + p * 0.4; var o := Vector2(b.x, b.z); var s := sin(PI * minf(p, 1)); b.x = lerpf(b.x0, b.x1, u) + b.bx * s * sin(p * 5); b.z = lerpf(b.z0, b.z1, u) + b.bx * 0.4 * s; var wy: float = lerpf(b.y0, b.y1, u) + b.up * pow(s, 0.75); pitch = -clampf((wy - b.y) / maxf(dt, 0.001) * 0.09, -0.8, 0.9); y = wy; b.y = wy
			if Vector2(b.x, b.z).distance_to(o) > 1e-4: b.a = atan2(b.x - o.x, b.z - o.y)
			flap = 0.18 if p > 0.55 and p < 0.86 and sin(p * 40 + b.ph) > -0.1 else sin(t * b.w * 6.28 + b.ph) * 1.05 + 0.15
			if p >= 1: b.fly = false; b.t = randf_range(0.3, 1); b.mv = 0.0
		var X := Transform3D(rot(pitch, b.a, 0).scaled(Vector3.ONE * b.s), Vector3(b.x, y, b.z)); var fly: bool = b.fly; mm[0].set_instance_transform(i, X); mm[3].set_instance_transform(i, Transform3D(rot(-1.2 if fly else 0.0, b.a, sin(t * 16.3 + b.ph) * 0.05 if b.mv > 0 else 0.0).scaled(Vector3.ONE * b.s), Vector3(b.x, y + (0.05 if fly else 0.0), b.z)))
		mm[1].set_instance_transform(i, X * Transform3D(rot(0.5 if fly else hp, 0.0 if fly or b.pk or b.mv > 0 else roundf(sin(t * 0.7 + b.ph * 5) * 1.6) * 0.5, 0), Vector3(0, 0.146 if fly else 0.158, 0.1 + hz))); mm[2].set_instance_transform(i, ZERO if fly else X)
		for e in 2: var s := 1.0 if e == 0 else -1.0; mm[4 + e].set_instance_transform(i, X * Transform3D(rot(0, 0, s * flap), Vector3(s * 0.035, 0.135, 0.015)) if fly else ZERO)
	if up > 0: g.snd.play("wings", minf(1, 0.3 * up))
