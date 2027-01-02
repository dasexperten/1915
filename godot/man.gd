class_name Man
# One person: the figure, the recorded movements, what is in the hands. The bodies' own logic is in body.gd.

const NAT := {"walk": 0.69, "walkw": 0.9, "run": 5.76, "crouch": 1.35}
const DYE := [[.62, .44, .3], [.36, .42, .58], [.46, .5, .36], [.62, .3, .28], [.5, .48, .46], [.72, .62, .44]]
const DYE2 := [[.30, .27, .25], [.42, .40, .38], [.22, .25, .33], [.40, .30, .20], [.26, .31, .25], [.36, .20, .20], [.52, .47, .38]]
static var scenes := {}
static var stage: Node3D
static var data: Dictionary
var name := ""
var root: Node3D
var sk: Skeleton3D
var an: AnimationPlayer
var body: Body
var mesh: MeshInstance3D
var mat: ShaderMaterial
var gun: Node3D
var guns := {}
var weapon := ""
var hand: BoneAttachment3D
var prop: Node3D
var lamp: Node3D
var muzzle := Vector3.ZERO
var woman := false
# state read by body.gd
var cl := randf() * 9
var ph := randf() * 9
var hk := 1.0
var gait := {}
var calm := false
var deck := false
var lod := false
var busy := ""
var idle := 1.0
var sp := 0.0
var a := 0.0
var pitch := 0.0
var tw := 0.0
var rev := false
var st := 0
var carry := ""
var hunch := 0.0
var stoop := 0.0
var cw := 0.0
var ill := 0.0
var fl := Vector3.ZERO
var fv := Vector3.ZERO
var kick := 0.0
var kv := 0.0
var acc := Vector3.ZERO
var vel := Vector3.ZERO
var last := Vector3.INF
var cut := 0.0
var stab := 0.0
var par := 0.0
var grab := false
var guard := 0.0
var rl := -1.0
var rw := 0.0
var bolt := 0.0
var cq := 0.0
var wl := 0.0
# hand to hand: the move he makes (Melee.MV), how far it has come, how much of it shows; on his guard; dazed
var mv := {}
var mp := 0.0
var mw := 0.0
var duel := false
var fs := 0.0
var daze := 0.0
var dz := 0.0
var fight_d := Vector3(0, 0, 1)   # where the blade points, from his own body
var fw := 0.0
var stepping := false   # he starts to walk a little later than he stops, so the legs never flicker between the two
var settle := 0.0      # a crouched man who stops puts his foot down first
# how far the soles of some models hang above the ground in the calm pose, in metres, measured on the shoes
const LOW := {"polis2": 0.04, "m_printer": 0.04, "w_sephardic": 0.03, "w_matron": 0.03, "m_waiter": 0.03, "m_priest": 0.03, "hafiye": 0.03, "w_widow": 0.02, "w_student": 0.02, "w_seamstress": 0.02, "w_nurse": 0.02, "w_grandmother": 0.02, "m_dervish": 0.02, "anahit": 0.02}
var wall := false
var sw := 0.0
var sw_to := ""
var sup := 0.0
var pt := 0.0
var pt_at := Vector3.ZERO
var knock := 0.0
var take := 0.0
var take_at := Vector3.ZERO
var hold: Array = []
var hw := 1.0
var lean := 0.0
var hop := false
var hop_p := 0.0
var climb := false
var climb_y := 0.0      # height above the foot of the ladder
var wk := 0.0
var gs := 0.0
var chat := false
var fear := false
var look := Vector3.ZERO
var look_on := false
var voice := 0.0
var env: Array = []
var env_t := 0.0
var dead := false
var live := false
var sunk := 0.0
var cur := ""
var bl := 2.0
var step_ph := 0.0
var on_step := Callable()

static func has(n: String) -> bool: return ResourceLoader.exists("res://assets/%s.glb" % n)

static func load_one(n: String) -> void:
	if scenes.has(n): return
	var s: PackedScene = load("res://assets/%s.glb" % n); scenes[n] = {"s": s, "lib": null}

func _init(n: String, w := "") -> void:
	name = n; id = n; woman = n.begins_with("w_") or n == "anahit"; load_one(n)
	root = Node3D.new(); stage.add_child(root); var b: Node3D = scenes[n].s.instantiate(); root.add_child(b)
	sk = b.find_children("*", "Skeleton3D", true, false)[0]; an = b.find_children("*", "AnimationPlayer", true, false)[0]; mesh = b.find_children("*", "MeshInstance3D", true, false)[0]
	if scenes[n].lib == null:
		for k in an.get_animation_list(): _prepare(an.get_animation(k), k)
		scenes[n].lib = true
	var src: BaseMaterial3D = mesh.mesh.surface_get_material(0); var f: Dictionary = data.faces[n]
	mat = ShaderMaterial.new(); mat.shader = load("res://person.gdshader"); mat.set_shader_parameter("map", src.albedo_texture); mat.set_shader_parameter("nmap", src.normal_texture); _sharp(mat, n)
	if ResourceLoader.exists("res://assets/face_%s.webp" % n): mat.set_shader_parameter("face", load("res://assets/face_%s.webp" % n)); mat.set_shader_parameter("has_face", 1.0)
	var c: Array = f.c; var uv := func(x: float, y: float): return Vector2((x - c[0]) / c[2] + 0.5, 0.5 - (y - c[1]) / c[2])
	for i in 2: var e: Array = f.e[i]; var q: Vector2 = uv.call(e[0], e[1]); mat.set_shader_parameter("eye%d" % i, Vector4(q.x, q.y, e[2] / c[2], e[3] / c[2]))
	var m0: Vector2 = uv.call(f.m[0], f.m[1]); mat.set_shader_parameter("mouth", Vector4(m0.x, m0.y, f.m[2] / c[2], f.m[3] / c[2])); mat.set_shader_parameter("size", c[2])
	mesh.material_override = mat; mesh.extra_cull_margin = 1.0; mesh.visibility_range_end = 150.0
	hk = clampf(sk.get_bone_global_rest(sk.find_bone("Hips")).origin.y / 0.985, 0.8, 1.1)
	body = Body.new(); sk.add_child(body); body.setup(self)
	hand = BoneAttachment3D.new(); hand.bone_name = "RightHand"; sk.add_child(hand)
	if w != "": set_gun(w)
	play("idle", 0.0)

static func _prepare(q: Animation, k: String) -> void:
	for t in q.get_track_count():
		if q.track_get_type(t) == Animation.TYPE_SCALE_3D: q.track_set_enabled(t, false)
	if k == "idle":   # one calm moment of the recording; breathing and shifting weight are added by body.gd
		for t in q.get_track_count():
			var v: Variant = null
			match q.track_get_type(t):
				Animation.TYPE_POSITION_3D: v = q.position_track_interpolate(t, 3.83)
				Animation.TYPE_ROTATION_3D: v = q.rotation_track_interpolate(t, 3.83)
			if v != null:
				for i in range(q.track_get_key_count(t) - 1, -1, -1): q.track_remove_key(t, i)
				if v is Vector3: q.position_track_insert_key(t, 0.0, v)
				else: q.rotation_track_insert_key(t, 0.0, v)
		q.length = 1.0
	if k in ["idle", "walk", "walkw", "run", "crouch", "sit", "sitf", "drink", "talk1", "talk2", "angry", "listen", "aim"]: q.loop_mode = Animation.LOOP_LINEAR

func blade() -> bool: return weapon == "knife" or weapon == "sabre"
func phase() -> float: return an.current_animation_position / maxf(0.1, an.current_animation_length) if an.is_playing() else 0.0
func play(n: String, fade := 0.2) -> void:
	if cur == n: return
	if an.has_animation(n): cur = n; an.play(n, fade)
func once(n: String, fade := 0.12, speed := 1.0) -> void:
	if not an.has_animation(n): return
	busy = n; cur = n; an.speed_scale = speed
	if an.current_animation == n: an.stop(true)
	an.play(n, fade)
func loop(n: String) -> void:
	if busy != n: busy = n; cur = n; an.speed_scale = 1; an.play(n, 0.0); an.seek(randf() * 2)
func release() -> void: busy = ""; cur = ""

func set_gun(w: String) -> void:
	for k in guns: guns[k].visible = false
	weapon = w; gun = null
	if w == "": return
	var file: String = skin.get(w, "ph_rifle" if w == "rifle" else w)
	if not guns.has(file): var g: Node3D = (load("res://assets/%s.glb" % file) as PackedScene).instantiate(); stage.add_child(g); guns[file] = g
	gun = guns[file]; gun.visible = root.visible

# the knife in the other hand, when he fights with both
var off: Node3D
var placed := Callable()   # called when the blade lies in the hand for this frame
var skin := {}   # which knife, which sabre
# another person's whole costume on his own bones: of himself the head and the hands stay
var suit := ""
var coat: MeshInstance3D
var own: Mesh
static var suits := {}
var tone := Vector3.ONE
func outfit(n: String) -> void:
	if n == suit: return
	suit = n
	if own == null: own = mesh.mesh
	if coat: coat.queue_free(); coat = null
	if n == "": mesh.mesh = own; return
	load_one(n)
	if not suits.has(n): var b: Node3D = scenes[n].s.instantiate(); var o: MeshInstance3D = b.find_children("*", "MeshInstance3D", true, false)[0]; suits[n] = [_part(o.mesh, o.skin, false, o.mesh.surface_get_material(0).albedo_texture), o.skin, o.mesh.surface_get_material(0), tone]; b.free()
	if not suits.has("me"): suits.me = _part(own, mesh.skin, true, mat.get_shader_parameter("map")); suits.tone = tone
	mesh.mesh = suits.me; coat = MeshInstance3D.new(); coat.mesh = suits[n][0]; coat.skin = suits[n][1]; mesh.get_parent().add_child(coat); coat.transform = mesh.transform; coat.skeleton = coat.get_path_to(sk); coat.extra_cull_margin = 1.0
	var s: BaseMaterial3D = suits[n][2]; var m := ShaderMaterial.new(); m.shader = mat.shader; m.set_shader_parameter("map", s.albedo_texture); m.set_shader_parameter("nmap", s.normal_texture); _sharp(m, n); coat.material_override = m; var t0: Vector3 = suits[n][3]; var t1: Vector3 = suits.tone; if t0.x > 0.1: m.set_shader_parameter("tone", Vector4(t1.x, t1.y, t1.z, 1.0)); m.set_shader_parameter("tone0", t0)
# mine: head, neck and hands; otherwise everything but them
func _part(from: Mesh, skin_: Skin, mine: bool, pic: Texture2D) -> ArrayMesh:
	var im := pic.get_image(); if im.is_compressed(): im.decompress()
	im.resize(512, 512, Image.INTERPOLATE_BILINEAR)   # skin is told from cloth by its colour
	var A := from.surface_get_arrays(0); var B: PackedInt32Array = A[Mesh.ARRAY_BONES]; var W: PackedFloat32Array = A[Mesh.ARRAY_WEIGHTS]; var U: PackedVector2Array = A[Mesh.ARRAY_TEX_UV]; var I: PackedInt32Array = A[Mesh.ARRAY_INDEX]; var N: int = (A[Mesh.ARRAY_VERTEX] as PackedVector3Array).size(); var k := B.size() / N
	var kind: Array[int] = []
	for i in skin_.get_bind_count():
		var q := String(skin_.get_bind_name(i))
		if q == "": q = sk.get_bone_name(skin_.get_bind_bone(i))
		kind.append(1 if q in ["Head", "head_end", "headfront"] else (2 if q == "neck" else (3 if q.contains("Hand") else 0)))
	var keep := PackedByteArray(); keep.resize(N); var deep := PackedFloat32Array(); deep.resize(N)
	var C := PackedColorArray(); C.resize(N); var sum := Vector3.ZERO; var cnt := 0.0
	for v in N:
		var h := 0.0; var n := 0.0; var p := 0.0; var c := im.get_pixel(clampi(int(fposmod(U[v].x, 1.0) * 512), 0, 511), clampi(int(fposmod(U[v].y, 1.0) * 512), 0, 511)); var flesh := c.r > 0.30 and c.r - c.b > 0.12 and c.r > c.g * 1.2
		for j in k:
			match kind[B[v * k + j]]:
				1: h += W[v * k + j]
				2: n += W[v * k + j]
				3: p += W[v * k + j]
		C[v] = Color(smoothstep(0.1, 0.3, h + n), 1, 0)
		if flesh and n > 0.4: sum += Vector3(c.r, c.g, c.b); cnt += 1
		deep[v] = 0.006 * smoothstep(0.85, 0.45, h) if h + n > p else 0.009 * smoothstep(0.9, 0.5, p)
		keep[v] = int(h > 0.36 or (h > 0.16 and flesh) or p > 0.45 or (p > 0.15 and flesh)) if mine else int(h < 0.62 and p < 0.85 and not (flesh and p > 0.4))
	if not mine: A[Mesh.ARRAY_COLOR] = C
	tone = sum / maxf(1.0, cnt) if cnt > 25 else Vector3.ZERO
	if mine:   # under collar and cuff his own skin lies a little deeper
		var P: PackedVector3Array = A[Mesh.ARRAY_VERTEX]; var Q: PackedVector3Array = A[Mesh.ARRAY_NORMAL]
		for v in N: P[v] -= Q[v] * deep[v]
		A[Mesh.ARRAY_VERTEX] = P
	var J := PackedInt32Array()
	for t in range(0, I.size(), 3): if keep[I[t]] + keep[I[t + 1]] + keep[I[t + 2]] >= (3 if mine else 1): J.append(I[t]); J.append(I[t + 1]); J.append(I[t + 2])
	A[Mesh.ARRAY_INDEX] = J; var r := ArrayMesh.new(); r.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, A, [], {}, from.surface_get_format(0) & (Mesh.ARRAY_FLAG_USE_8_BONE_WEIGHTS)); return r
# clothes in full sharpness (godot/hires.py) and the weave of the cloth
static func _sharp(m: ShaderMaterial, n: String) -> void:
	for q in [["map", "d"], ["nmap", "n"], ["rmap", "r"]]: if ResourceLoader.exists("res://assets/ch_%s_%s.jpg" % [n, q[1]]): m.set_shader_parameter(q[0], load("res://assets/ch_%s_%s.jpg" % [n, q[1]]))
	for q in ["linen", "wool"]: if ResourceLoader.exists("res://assets/weave_%s_n.jpg" % q): m.set_shader_parameter(q + "_n", load("res://assets/weave_%s_n.jpg" % q)); m.set_shader_parameter(q + "_d", load("res://assets/weave_%s_d.jpg" % q)); m.set_shader_parameter("weave", 1.0)
func second(on: bool) -> void:
	if on and off == null: off = (load("res://assets/knife.glb") as PackedScene).instantiate(); stage.add_child(off)
	if off: off.visible = on and root.visible
func dress(fisher := false) -> void:
	gait = data.gait.get(name, {}); var h := absi(name.hash()); st = [0, 2, 2, 3, 2][h % 5] if woman else (2 if name in ["m_priest", "m_dervish"] else [0, 1, 3, 4, 5, 1, 4][h % 7])
	carry = {"m_simit": "tray", "m_hamal": "load", "w_flowers": "basket", "m_grocer": "basket"}.get(name, "rod" if fisher else ""); hunch = 0.62 if name == "m_hamal" else 0.0
	if carry != "": prop = (load("res://assets/prop_%s.glb" % name) as PackedScene).instantiate(); stage.add_child(prop)

func dye(i: int) -> void:
	var x: Array = DYE[i % 6]; var y: Array = DYE2[(i * 5 + 3) % 7]; mat.set_shader_parameter("dye", Vector4(x[0], x[1], x[2], 0.85)); mat.set_shader_parameter("dye2", Vector4(y[0], y[1], y[2], 0.85)); root.scale = Vector3.ONE * randf_range(0.93, 1.05)

# 400 more faces: each head has ten or more of its own; none comes twice before all have been seen
static var bag := {}
var id := ""
func new_face() -> int:
	var N: int = int(Town.d.crowd.get(name, 0)); if N == 0: return 0
	if bag.get(name, []).is_empty(): var b := range(1, N + 1); b.shuffle(); bag[name] = b
	var i: int = bag[name].pop_back(); id = "%s_%d" % [name, i]; mat.set_shader_parameter("face", load("res://assets/face_%s.webp" % id)); return i
# somebody with another face is not the Mrs. Manukian one knows
func who() -> String:
	var n: String = Town.d.folk[name][0]; return {"w_seamstress": "the seamstress", "w_matron": "the housewife", "m_poet": "the old man", "anahit": "the young woman"}.get(name, n) if id != name else n
func say(e: Array) -> void: env = e; env_t = 0.0
func hush() -> void: env = []; voice = 0.0
func flinch(x: float, z: float, k := 1.0) -> void: fv += Vector3(x, 0, z).normalized() * k * 5
func recoil(k := 1.0) -> void: kv += k * 14

func face_to(yaw: float, dt: float, k := 10.0) -> void: root.rotation.y += angle_difference(root.rotation.y, yaw) * minf(1, dt * k)
# which way hips and chest point when someone moves one way and looks another
func steer(look_a: float, move: float, moving: bool, dt: float, k := 10.0) -> int:
	var d := angle_difference(look_a, move) if moving else 0.0; rev = moving and absf(d) > (1.6 if rev else 1.85)
	if rev: d = angle_difference(PI, d)
	face_to(look_a + d * 0.5, dt, k); tw = clampf(angle_difference(root.rotation.y, look_a), -1.25, 1.25); return -1 if rev else 1

func pose(dt: float, speed: float, aim: float, p := 0.0, crouch := 0.0, rel := 1) -> void:
	cl += dt; a += (aim - a) * minf(1, dt * 11); pitch = p; sp = speed; var g := root.global_position
	if last != Vector3.INF and dt > 1e-4:
		var v := (g - last) / dt
		if v.length() > 12: v = Vector3.ZERO
		var o := vel; vel = vel.lerp(v, minf(1, dt * 12)); acc = acc.lerp((vel - o) / dt, minf(1, dt * 7))
	last = g
	if speed > 0.1 and busy == "" and not deck: var real := Vector2(vel.x, vel.z).length(); stepping = real > (0.42 if stepping else 0.55); speed = minf(speed, real + 0.25) if stepping else 0.0   # legs never outrun the body
	sp = speed
	for i in 2: var h := dt / 2; fv = (fv - fl * 150 * h) * (1 - 13 * h); fl += fv * h; kv = (kv - kick * 210 * h) * (1 - 17 * h); kick += kv * h
	stab = maxf(0, stab - dt / 0.46); par = maxf(0, par - dt / 0.42); cut = maxf(0, cut - dt / 0.8); gs = lerpf(gs, 1.0 if env.size() > 0 or chat else 0.0, minf(1, dt * 4))
	mw = lerpf(mw, 0.0 if mv.is_empty() else 1.0, minf(1, dt * (11 if mv.is_empty() else 26))); fs = lerpf(fs, 1.0 if duel and blade() else 0.0, minf(1, dt * 8)); daze = maxf(0, daze - dt); dz = lerpf(dz, 1.0 if daze > 0 else 0.0, minf(1, dt * 9))
	wl = lerpf(wl, 1.0 if wall else 0.0, minf(1, dt * 18)); guard = lerpf(guard, 1.0 if weapon == "knife" else 0.0, minf(1, dt * 10)); cq = lerpf(cq, 1.0 if crouch > 0.5 and weapon != "" and not blade() and busy == "" else 0.0, minf(1, dt * 7))
	rw = Body.ss(0, 0.1, rl) * (1 - Body.ss(0.9, 1, rl)) if rl >= 0 and rl < 1 and not blade() else 0.0
	if busy == "" and not dead:
		var t := "crouch" if crouch > 0.5 else ("idle" if speed < 0.15 else ("walk" if speed < 2.7 else "run"))
		if t == "walk" and woman and an.has_animation("walkw"): t = "walkw"
		play(t, 0.22); idle = lerpf(idle, 1.0 if t == "idle" else 0.0, minf(1, dt * 9))
		if t != "crouch" or speed >= 0.15: settle = 0.0
		if t == "idle": an.speed_scale = 1
		elif t == "crouch" and speed < 0.15:
			var up := maxf(body.where("LeftFoot").y, body.where("RightFoot").y) - g.y if body else 0.0
			settle += dt; an.speed_scale = 0.7 if up > 0.24 and settle < 1.2 else 0.02
		else:
			var ts := 1.0; var w := maxf(speed, 0.12)
			if t == "run": ts = clampf(pow(w / (NAT.run * hk), 0.58), 0.62, 1.3)
			elif t == "crouch": ts = clampf(w / NAT.crouch, 0.35, 2.1)
			else: ts = clampf((0.967 if t == "walkw" else 1.39) / clampf(1.18 - 0.10 * speed, 0.8, 1.15), 0.7, 1.75) * minf(1, 0.45 + speed * 0.9)
			an.speed_scale = ts * rel
	elif not dead: idle = 0.0
	wk = lerpf(wk, (1 - idle) * (1 - Body.ss(1.9, 2.9, speed)) * (1 - cw) * (0.0 if fear or busy != "" or gait.is_empty() else 1.0), minf(1, dt * 5))
	# feet that come down
	if on_step.is_valid() and speed > 0.4 and busy == "": var q := phase() * 2; if int(q) != int(step_ph): on_step.call(g, speed); step_ph = q
	# the face: blinking, and a mouth that follows the voice
	bl -= dt; if bl < -0.16: bl = 1.4 + randf() * 4.2
	if env.size() > 0:
		env_t += dt; var i := int(env_t * 30)
		if i >= env.size(): hush()
		else: voice = lerpf(voice, float(env[i]) / 99.0, minf(1, dt * 24))
	if not lod: mat.set_shader_parameter("blink", 1.0 if dead and not live else (sin(minf(1, -bl / 0.16) * PI) if bl < 0 else 0.0)); mat.set_shader_parameter("talk", voice * 0.75)

# after the bones are set: weapon, lantern and goods follow the hands
func things(dt: float) -> void:
	var on := root.visible; var yw := root.rotation.y + tw; var f := Vector3(sin(yw), 0, cos(yw)); var rt := Vector3(-cos(yw), 0, sin(yw))
	if gun and not dead:
		gun.visible = on; var h := hand.global_transform; var hd := h.basis.y.normalized(); var grip := h.origin + hd * 0.075; var d := hd; var aim_d := (f * cos(pitch) + Vector3.UP * sin(pitch)).normalized(); var roll := 0.0
		match weapon:
			"knife": d = (hd * 0.6 + f * 0.75 + Vector3.UP * 0.25).normalized(); d = d.lerp(f + Vector3.UP * 0.05, sin(PI * clampf((1 - stab) * 1.25, 0, 1)) if stab > 0 else 0.0).normalized()
			"sabre": d = (hd + f * 0.6).normalized() if busy == "slash" else (hd * 0.35 + Vector3.UP + f * 0.35).normalized()
			"rifle": d = (f * 0.45 - rt * 0.75 + Vector3.UP * 0.55).normalized().lerp(aim_d, maxf(a, rw * 0.6)); d = (d + Vector3.UP * kick * 0.12).normalized(); roll = -rw * 0.5 - (0.35 * sin(PI * clampf((1 - bolt) * 1.1, 0, 1)) if bolt > 0 else 0.0)
			_: d = (hd - Vector3.UP * 0.25).normalized().lerp(aim_d, a); d = (d.normalized().lerp((f * 0.55 + Vector3.UP * 0.6 - rt * 0.35).normalized(), rw) + Vector3.UP * kick * 0.55).normalized(); roll = -rw * 0.7
		if fw > 0.01 and blade(): d = d.lerp((rt * fight_d.x + Vector3.UP * fight_d.y + f * fight_d.z).normalized(), fw).normalized()
		if wl > 0.01 and not blade(): d = d.lerp((Vector3.UP - f * 0.06 - rt * 0.10).normalized(), wl).normalized()   # a wall right before him: the barrel goes up
		var x := Vector3.UP.cross(d); x = x.normalized() if x.length() > 0.02 else rt; gun.global_transform = Transform3D(Basis(x, d.cross(x).normalized(), d) * Basis(Vector3.BACK, roll), grip); muzzle = grip + d * (0.82 if weapon == "rifle" else 0.2) + Vector3.UP * 0.05
		if placed.is_valid(): placed.call()
	if off and off.visible:
		off.visible = on and not dead; var h2: Vector3 = body.where("LeftHand"); var hd2: Vector3 = (body.where("LeftHand_End") - h2).normalized(); var d2 := (hd2 * 0.7 + f * 0.8 + rt * 0.35).normalized(); var x2 := Vector3.UP.cross(d2).normalized(); off.global_transform = Transform3D(Basis(x2, d2.cross(x2).normalized(), d2), h2 + hd2 * 0.075)
	if prop:
		prop.visible = on and carry != ""; var bone := func(n: String) -> Vector3: return body.where(n)
		var p := Vector3.ZERO; var rx := 0.0
		match carry:
			"tray": p = bone.call("Head") + Vector3.UP * 0.27
			"basket": p = bone.call("LeftForeArm").lerp(bone.call("LeftHand"), 0.55) - Vector3.UP * 0.05
			"rod": p = bone.call("RightHand").lerp(bone.call("LeftHand"), 0.35); rx = sin(cl * 0.8) * 0.012
			_: p = bone.call("Spine") - f * 0.33 + Vector3.UP * 0.12; rx = 0.31
		if prop.visible: prop.global_transform = Transform3D(Basis(Vector3.UP, yw) * Basis(Vector3.RIGHT, rx), p)
	if lamp and not dead:
		lamp.visible = on; var h: Vector3 = body.where("LeftHand_End"); lamp.global_position = h - Vector3.UP * 0.02; lamp.rotation = Vector3(sin(cl * 2.3) * 0.08 * minf(1, sp), 0, sin(cl * 3.1) * 0.10 * minf(1, sp))

var away := 0.0   # until then he is kept out of the picture of a conversation
func show_it(v: bool) -> void:
	if root.visible != v: root.visible = v; an.active = v
func free_it() -> void:
	if off: off.queue_free()
	for k in guns: guns[k].queue_free()
	if prop: prop.queue_free()
	if lamp: lamp.queue_free()
	root.queue_free()
