class_name Body extends SkeletonModifier3D
# Everything on top of the recorded movements: feet on the real ground, posture, aiming, reloading, knife work, gestures,
# looking at somebody, giving way when hit, lying on the stones. A port of motion.js.

var r: Man
var sk: Skeleton3D
var B := {}
var dt := 0.016
var inv := Transform3D()
var to_w := Transform3D()
var rb := Basis()
var fh := Vector3.BACK            # forward, right, up in the skeleton's own space
var R := Vector3.LEFT
var U := Vector3.UP
const S2 := ["Left", "Right"]
const GES := [[.17, .12, .30, .235, -.135, .07], [.25, .06, .27, .25, .05, .27], [-.03, .37, .165, .235, -.135, .07], [.36, .17, .24, .05, .06, .23], [.03, .07, .26, .035, .06, .25], [.05, .05, .25, .20, .13, .29], [.15, .33, .27, .235, -.135, .07]]
var gv := [.17, .12, .30, .235, -.135, .07]
var foot := [{"on": false, "s": 0.0}, {"on": false, "s": 0.0}]
var pd := 0.0
var last_t := 0

func setup(m: Man) -> void:
	r = m; sk = m.sk
	for i in sk.get_bone_count(): B[sk.get_bone_name(i)] = i
	_rest_of()

# ---------- gestures of real people (gestures.json, made by blender/gestures.py), fingers, a straight back: the same as in build/motion.js
static var GST := {}
var rs := {}          # how the figure was made: directions and frames of both arms, the line of the spine
var lean0: Array[float] = []
var gq := {}
var gw := 0.1 + randf() * 0.25
var gk := 0.0
var gl := ""
const SPINE := ["Spine02", "Spine01", "Spine", "neck", "Head"]
func _rest_of() -> void:
	if GST.is_empty(): GST = JSON.parse_string(FileAccess.get_file_as_string("res://assets/gestures.json"))
	var M := {}; var k := r.mesh.skin
	for i in k.get_bind_count():
		var n := String(k.get_bind_name(i))
		if n == "": n = sk.get_bone_name(k.get_bind_bone(i))
		M[n] = r.mesh.transform * k.get_bind_pose(i).affine_inverse()
	if not M.has("RightHand") or not M.has("LeftHand"): return
	for s in S2:
		var A: Transform3D = M[s + "Arm"]; var F: Transform3D = M[s + "ForeArm"]; var H: Transform3D = M[s + "Hand"]; var E: Transform3D = M.get(s + "Hand_End", H); var sg := -1.0 if s == "Right" else 1.0
		var ua := (F.origin - A.origin).normalized(); var fa := (H.origin - F.origin).normalized(); var hd := (E.origin - H.origin).normalized(); var pn := (hd.cross(Vector3.BACK) * sg).normalized(); var hb := H.basis.orthonormalized()
		rs[s] = {"ua": ua, "fa": fa, "hd": hd, "pn": pn, "n": ua.cross(fa).normalized(), "qA": A.basis.orthonormalized(), "qF": F.basis.orthonormalized(), "qH": hb, "ax": (hb.transposed() * hd.cross(pn)).normalized(), "tx": (hb.transposed() * (hd + Vector3.BACK * 0.8).cross(pn - Vector3.BACK * 0.5)).normalized()}
	for i in 4: var d: Vector3 = M[SPINE[i + 1]].origin - M[SPINE[i]].origin; lean0.append(atan2(d.z, d.y))
static func _frame(d: Vector3, n: Vector3) -> Basis: d = d.normalized(); n = (n - d * n.dot(d)).normalized(); return Basis(d, n, d.cross(n))   # a frame along d, turned towards n
func _mix(b: String, nb: Basis, w: float) -> void:
	var i: int = B[b]; _put(i, nb if w > 0.999 else Basis(sk.get_bone_global_pose(i).basis.orthonormalized().get_rotation_quaternion().slerp(nb.orthonormalized().get_rotation_quaternion(), w)))
# one arm: upper arm, forearm, hand and palm lie as the directions say
func _arm_to(s: String, ua: Vector3, fa: Vector3, hd: Vector3, pn: Vector3, w: float) -> void:
	var o: Dictionary = rs[s]; var Y := Basis(-R, U, fh); var q := Basis(Quaternion(Y * o.ua, ua)) * Y; var n := ua.cross(fa); var bend := n.length()
	if bend > 0.12: q = Basis(q.get_rotation_quaternion().slerp((_frame(ua, n) * _frame(o.ua, o.n).transposed()).get_rotation_quaternion(), ss(0.12, 0.45, bend) * 0.8))
	_mix(s + "Arm", q * o.qA, w); q = Basis(Quaternion(Y * o.fa, fa)) * Y; q = Basis(q.get_rotation_quaternion().slerp((_frame(fa, pn) * _frame(o.fa, o.pn).transposed()).get_rotation_quaternion(), 0.55)); _mix(s + "ForeArm", q * o.qF, w)
	_mix(s + "Hand", _frame(hd, pn) * _frame(o.hd, o.pn).transposed() * o.qH, w)
func _pick() -> void:
	var calm := false
	for x in ["grand", "widow", "priest", "dervish", "carsaf", "lady"]: if r.name.contains(x): calm = true
	var a := "calm" if randf() < (0.8 if calm else 0.5) else "open"; var L: Array = GST[a]; var i := randi() % L.size()
	if gl == a + str(i): i = (i + 1) % L.size()
	gl = a + str(i); gq = {"f": L[i].f, "t": 0.0, "m": randf() < 0.5, "v": 0.88 + randf() * 0.2, "k": 0.9 if a == "calm" else 1.0, "pt": randf() < 0.22}
# he who speaks: one gesture after the other, each begins and ends at rest, and there are pauses between them
func _gesture(free: float) -> void:
	var on := r.chat or r.env.size() > 0
	if gq.is_empty() and on and free > 0.5: gw -= dt; if gw < 0: _pick(); gw = 0.15 + randf() * 1.1
	if gq.is_empty(): gk = 0; return
	var g := gq; var n: int = g.f.size() - 1; var T := n / 15.0; g.t += dt * g.v
	if not on and g.t < T - 0.45: g.t = minf(T - 0.45, g.t + dt * 1.2)
	if g.t >= T: gq = {}; gk = 0; return
	var u: float = g.t * 15; var i := int(u); var e := u - i; var A: Array = g.f[i]; var b: Array = g.f[mini(n, i + 1)]; var w: float = ss(0, 0.28, g.t) * ss(0, 0.42, T - g.t) * free * g.k; gk = w; var mx := -1.0 if g.m else 1.0
	var tw := lerpf(A[24], b[24], e) / 100 * mx; turn("Spine02", U, tw * 0.35 * w); turn("Spine01", U, tw * 0.35 * w); turn("neck", U, -tw * 0.5 * w)
	for k in 2:
		var s: String = S2[k]
		if (k == 1 and (r.weapon != "" or r.carry != "")) or (k == 0 and (r.carry != "" or r.lamp != null)): continue
		var o := (1 - k if g.m else k) * 12; var v: Array[Vector3] = []
		for j in 4: var q := o + j * 3; v.append((R * lerpf(A[q], b[q], e) * mx + U * lerpf(A[q + 1], b[q + 1], e) + fh * lerpf(A[q + 2], b[q + 2], e)).normalized())
		_arm_to(s, v[0], v[1], v[2], v[3], w)
# fingers: loose at rest, open in a gesture, closed round whatever he holds.   index (two joints), the others (two joints), thumb
const LOOSE := [.22, .34, .34, .50, .12]; const OPEN := [.05, .10, .10, .16, 0.0]; const GRIP := [1.25, 1.30, 1.35, 1.35, .75]; const GUNH := [.55, .95, 1.30, 1.35, .70]; const POINT := [.02, .06, 1.15, 1.25, .55]; const FIST := [1.25, 1.35, 1.3, 1.4, .6]
const FN := ["HandIndex1", "HandIndex2", "HandFinger1", "HandFinger2", "HandThumb1"]
var fg := [LOOSE.duplicate(), LOOSE.duplicate()]
func _fingers() -> void:
	if rs.is_empty() or not B.has("RightHandIndex1"): return
	var k := minf(1, dt * 9); var gun := r.weapon != ""
	for i in 2:
		var s: String = S2[i]; var L := i == 0; var t: Array = LOOSE
		if not L and gun: t = GRIP if r.blade() else GUNH
		elif L and ((r.off and r.off.visible) or r.lamp or r.carry != ""): t = GRIP
		elif L and gun and not r.blade() and r.a > 0.3: t = GUNH
		elif not L and r.carry in ["tray", "load", "rod", "pole"]: t = GRIP
		elif gk > 0.05: t = POINT if gq.get("pt", false) and bool(gq.m) == L else OPEN
		elif L and r.fw > 0.3: t = FIST
		var br := sin(r.cl * 0.9 + i * 2 + r.ph) * 0.04 if t == LOOSE else 0.0
		for j in 5: fg[i][j] += ((lerpf(LOOSE[j], OPEN[j], gk) if t == OPEN else t[j]) + br - fg[i][j]) * k; sk.set_bone_pose_rotation(B[s + FN[j]], Quaternion(rs[s].tx if j == 4 else rs[s].ax, fg[i][j]))
# the recorded stance lets the chest fall forward and the neck hang: bring the spine back to the way the figure was made
func _upright(w: float) -> void:
	if lean0.is_empty() or w < 0.01: return
	var H: int = B.Head; var q := sk.get_bone_global_pose(H).basis.orthonormalized()
	for i in 4: var d := P(SPINE[i + 1]) - P(SPINE[i]); var a := atan2(d.dot(fh), d.dot(U)) - lean0[i] + (0.035 if i < 3 and r.name == "levon" else 0.0); turn(SPINE[i], R, clampf(a, -0.5, 0.5) * w)
	_mix("Head", q, w * 0.85)

func P(b: String) -> Vector3: return sk.get_bone_global_pose(B[b]).origin
static func ss(a: float, b: float, x: float) -> float: x = clampf((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x)

func _put(i: int, nb: Basis) -> void:
	var p := sk.get_bone_parent(i); var pb := sk.get_bone_global_pose(p).basis if p >= 0 else Basis()
	sk.set_bone_pose_rotation(i, (pb.orthonormalized().transposed() * nb.orthonormalized()).get_rotation_quaternion())
func turn(b: String, ax: Vector3, a: float) -> void:
	if absf(a) < 0.0008: return
	var i: int = B[b]; _put(i, Basis(ax.normalized(), a) * sk.get_bone_global_pose(i).basis)
func _swing(i: int, a: Vector3, b: Vector3, w: float) -> void:
	if a.length_squared() < 1e-8 or b.length_squared() < 1e-8: return
	var q := Quaternion(a.normalized(), b.normalized())
	if w < 1: q = Quaternion.IDENTITY.slerp(q, w)
	_put(i, Basis(q) * sk.get_bone_global_pose(i).basis)

# two bones are turned until the third stands at t, bending toward pole
func reach(u: String, f: String, h: String, t: Vector3, pole: Vector3, w := 1.0) -> void:
	if w <= 0.01: return
	var iu: int = B[u]; var i2: int = B[f]; var A := P(u); var b := P(f); var C := P(h)
	if w < 1: t = C.lerp(t, w); w = 1
	var a := A.distance_to(b); var c := b.distance_to(C); var D := t - A; var d := clampf(D.length(), absf(a - c) * 1.02 + 0.01, (a + c) * 0.998); D = D.normalized()
	var x := (a * a - c * c + d * d) / (2 * d); var y := sqrt(maxf(0, a * a - x * x)); var e := (pole - D * pole.dot(D)).normalized() * y + D * x + A
	_swing(iu, b - A, e - A, 1.0); b = P(f); C = P(h); _swing(i2, C - b, A + D * d - b, 1.0)

func at(x: float, y: float, z: float) -> Vector3: return P("Hips") + (R * x + U * y + fh * z) * r.hk
func arm(s: String, p: Vector3, px: float, py: float, pz: float, w: float) -> void: reach(s + "Arm", s + "ForeArm", s + "Hand", p, U * py + R * px + fh * pz, w)

func _process_modification_with_delta(delta: float) -> void:
	var o := r.root.position; Town.up = o.x < 400 and o.y > Town.gh(o.z) + 5; _modify(delta); Town.up = false
func _modify(delta: float) -> void:
	if r == null or not r.root.visible: return
	dt = clampf(delta, 0.0001, 0.05); to_w = sk.global_transform; inv = to_w.affine_inverse(); rb = inv.basis
	if r.dead: _lie(); _keep(); return
	if r.lod: _keep(); return
	var yw := r.root.rotation.y + r.tw
	if r.climb: _climb(); _keep(); return
	U = Vector3.UP; fh = (rb * Vector3(sin(yw), 0, cos(yw))).normalized(); R = (rb * Vector3(-cos(yw), 0, sin(yw))).normalized()
	var sit := r.busy in ["sit", "sitf", "drink", "roll"]; var idle := r.idle
	if not sit: _legs(idle)
	_chest(idle, sit); _glance(); _arms(idle, sit); _fingers(); _keep()
# where the body really is after all of this, for everything that hangs on it (the skeleton forgets it after drawing)
const KEEP := ["Hips", "Spine", "Spine01", "Head", "LeftForeArm", "LeftHand", "LeftHand_End", "RightHand", "LeftFoot", "RightFoot", "LeftLeg", "RightLeg"]
var at_w := {}
func _keep() -> void: for b in KEEP: at_w[b] = to_w * P(b)
func where(b: String) -> Vector3: return at_w[b] if at_w.has(b) else sk.global_transform * P(b)

# ---------- legs: the pelvis sinks to the lower foot, both feet stand on stone, step or kerb
func _legs(idle: float) -> void:
	var rp := r.root.global_position; var ry := r.root.rotation.y; var c0 := cos(ry); var s0 := sin(ry); var an := [Vector3.ZERO, Vector3.ZERO]; var bs := [Basis(), Basis()]; var off := [0.0, 0.0]; var lk := [0.0, 0.0]; var d0 := 1.0
	var H := P("Hips"); var side := 0.0; var fwd := 0.0
	for i in 2:
		an[i] = to_w * P(S2[i] + "Foot"); bs[i] = sk.get_bone_global_pose(B[S2[i] + "Foot"]).basis
	var hw := to_w * H; var mf: float = idle * (((an[0].x + an[1].x) / 2 - hw.x) * s0 + ((an[0].z + an[1].z) / 2 - hw.z) * c0)
	var sway := r.cl * 0.42 + r.ph; var sw := idle * (tanh(sin(sway) * 2.4) * 0.042 + sin(r.cl * 1.1) * 0.003); var ready := r.weapon != "" and not r.calm
	for i in 2:
		var p: Vector3 = an[i]; var dx := p.x - rp.x; var dz := p.z - rp.z; fwd = dx * s0 + dz * c0; side = dx * c0 - dz * s0; var sg := -1.0 if i else 1.0
		var up0 := idle * (0.45 if ready else 0.8); fwd = lerpf(fwd - mf, sg * ((0.07 if ready else 0.035) + 0.11 * r.fs) + 0.01, up0); side = lerpf(side + sg * float(r.gait.get("wide", 0.0)), sg * 0.115 * r.hk, up0)
		p.x = rp.x + s0 * fwd + c0 * side; p.z = rp.z + c0 * fwd - s0 * side
		# standing: each foot stays where it was put, and steps over only when the body has turned far enough
		var q: Dictionary = foot[i]; var lw := 0.0 if r.deck or r.hop else ss(0.6, 0.96, idle); var h := 0.0
		if lw < 0.02: q.on = false; q.s = 0.0
		else:
			var ex := Vector2(p.x - q.get("x", p.x), p.z - q.get("z", p.z)).length()
			if not q.on or ex > 0.7: q.on = true; q.s = 0.0; q.x = p.x; q.z = p.z; q.y = ry
			var dy := angle_difference(q.y, ry)
			if q.s > 0:
				q.s = minf(1.0, q.s + dt / 0.25); var e: float = q.s * q.s * (3 - 2 * q.s); q.x = lerpf(q.x0, p.x, e); q.z = lerpf(q.z0, p.z, e); q.y = q.y0 + angle_difference(q.y0, ry) * e; h = sin(PI * q.s) * 0.075
				if q.s >= 1: q.s = 0.0
			elif foot[1 - i].s <= 0 and (ex > 0.13 or absf(dy) > 0.42): q.s = 0.001; q.x0 = q.x; q.z0 = q.z; q.y0 = q.y
			p.x = lerpf(p.x, q.x, lw); p.z = lerpf(p.z, q.z, lw); p.y += h * lw; lk[i] = angle_difference(ry, q.y) * lw
		off[i] = 0.0 if r.deck or r.hop else Town.floor_at(p.x, p.z) - rp.y; d0 = minf(d0, off[i]); an[i] = p
	pd = lerpf(pd, minf(0.0, d0) + idle * maxf(0.0, minf(d0, 0.2)), minf(1.0, dt * 14)); var cr := r.cw
	var low: float = 0.0 if r.deck or r.hop else Man.LOW.get(r.name, 0.0)
	hw.y += pd - low - (0.045 * r.fs + (0.05 * sin(PI * clampf(r.mp, 0, 1)) if not r.mv.is_empty() else 0.0)) * (1 if r.blade() else 0) + idle * (1 - cr) * (0.02 if ready else 0.045) - idle * 0.014 * absf(sin(sway)) - cr * 0.34; hw.x += c0 * sw; hw.z -= s0 * sw
	if r.ill > 0.01: hw.y -= r.ill * (0.012 + 0.05 * maxf(0, sin(r.cl * 5.0)) * (1 - idle))
	var hi: int = B.Hips; sk.set_bone_pose_position(hi, inv * hw)
	var am := Vector2(r.acc.x, r.acc.z); if am.length() > 0.2: turn("Hips", (rb * Vector3(am.y, 0, -am.x)).normalized(), minf(0.16, am.length() * 0.011) * (1 - r.a * 0.5))
	if absf(sw) > 0.001: turn("Hips", rb * Vector3(s0, 0, c0), sw * 1.5)
	var f0 := rb * Vector3(s0, 0, c0); var r0 := rb * Vector3(c0, 0, -s0)
	for i in 2:
		var s: String = S2[i]; var sg := -1.0 if i else 1.0; var p: Vector3 = an[i]; var lift := p.y - rp.y; p.y += maxf(off[i], pd - 0.02) - low
		if r.hop: var k := ss(0.05, 0.3, r.hop_p) * (1 - ss(0.72, 0.98, r.hop_p)); p = p.lerp(to_w * (P("Hips") + r0 * (0.42 + sg * 0.06) - U * (0.31 - 0.05 * sg)), k)
		if i == 1 and r.mv.has("leg"): var k := ss(0.10, 0.34, r.mp) * (1 - ss(0.46, 0.72, r.mp)); var u := ss(0.26, 0.37, r.mp); p = p.lerp(to_w * (P("Hips") + f0 * lerpf(0.28, 0.86, u) * r.hk + U * lerpf(-0.30, 0.02, u) - r0 * 0.02), k)   # the kick: knee up, then out
		if not r.hop and not r.deck and absf(p.x) < 400: p.y = maxf(p.y, Town.floor_at(p.x, p.z) + 0.075 * r.hk)
		var A := P(s + "UpLeg"); var K := P(s + "Leg"); var F := P(s + "Foot")
		reach(s + "UpLeg", s + "Leg", s + "Foot", inv * p, (K - (A + F) * 0.5).normalized() * 0.5 + f0 * 0.6 + r0 * sg * cr * 0.35)
		var sl := Town.slope(p.x, p.z) * (1 - ss(0.17, 0.32, lift)) if absf(p.x) < 400 and not r.deck else 0.0
		var b := Basis(Vector3.UP, lk[i]) * (bs[i] as Basis)
		if absf(sl) > 0.01: b = rb * Basis(Quaternion(Vector3.UP, Vector3(0, 1, -sl).normalized())) * rb.transposed() * b
		_put(B[s + "Foot"], b)

# on a ladder: each hand and foot stays on its rung until the body has passed it, then takes the next one
var rung := [0.0, 0.0, 0.0, 0.0]
func _climb() -> void:
	var y := r.climb_y; var o := r.root.global_position; var a := r.root.rotation.y; U = Vector3.UP; var f := Vector3(sin(a), 0, cos(a)); var s := Vector3(cos(a), 0, -sin(a)); fh = (rb * f).normalized(); R = (rb * -s).normalized(); turn("Spine02", R, -0.10); turn("neck", R, 0.32)
	for i in 4:
		var hand := i < 2; var off := 0.5 * (i % 2 if hand else 1 - i % 2); var want := 0.62 * (floorf((y + (1.32 if hand else 0.10)) / 0.62 + off) + 1 - off); rung[i] = want if absf(rung[i] - want) > 1.5 else lerpf(rung[i], want, minf(1, dt * 11)); var sd := 1.0 if i % 2 == 0 else -1.0; var t: Vector3 = o + f * (0.30 if hand else 0.20) + s * sd * (0.20 if hand else 0.13) + Vector3.UP * (rung[i] - y); var n: String = S2[i % 2]
		if hand: reach(n + "Arm", n + "ForeArm", n + "Hand", inv * t, R * (-sd) * 0.9 - U * 0.8 - fh * 0.2)
		else: reach(n + "UpLeg", n + "Leg", n + "Foot", inv * (t + Vector3.UP * 0.05), fh * 0.9 + R * -sd * 0.35)

func _chest(idle: float, sit: bool) -> void:
	if sit: turn("Spine01", R, sin(r.cl * 1.7) * 0.012); return
	if not sit and not r.hop and r.busy == "": _upright((idle + (1 - idle) * (0.0 if r.cur == "crouch" else 1 - ss(2.2, 4, r.sp)) * 0.8) * (1.0 if r.name == "levon" else 0.7) * (1 - r.cw))
	if r.tw != 0: turn("Spine02", U, r.tw * 0.3); turn("Spine01", U, r.tw * 0.35); turn("Spine", U, r.tw * 0.35)
	if idle > 0.05:
		var v := P("neck") - P("Hips"); var ln := atan2(v.dot(fh), v.y); var k := idle * (0.45 if r.weapon != "" and not r.calm else 0.85) * (1 - r.cw) * (1 - r.a * 0.6) * (ln - 0.02); turn("Spine02", R, k * 0.5); turn("Spine01", R, k * 0.5); turn("neck", R, -k * 0.6)
	var br := sin(r.cl * 1.7) * 0.021 * (2.2 if r.fear else 1.0); turn("Spine01", R, br); turn("neck", R, -br)
	if r.a > 0.02 and not r.blade(): turn("Spine01", R, r.pitch * 0.3 * r.a); turn("Spine", R, r.pitch * 0.3 * r.a)
	if r.ill > 0.01: var q := r.ill * (1 - r.a * 0.55); turn("Spine02", R, -0.13 * q); turn("Spine01", R, -0.12 * q + sin(r.cl * 3.7) * 0.03 * q); turn("neck", R, 0.07 * q); turn("Spine02", fh, -0.07 * q); turn("neck", fh, 0.08 * q)
	if r.hunch > 0: turn("Spine02", R, -r.hunch * 0.45); turn("Spine01", R, -r.hunch * 0.45); turn("neck", R, r.hunch * 0.6)
	if r.hop: var k := sin(PI * clampf(r.hop_p * 1.25, 0, 1)); turn("Spine02", R, -0.38 * k); turn("Spine01", R, -0.3 * k); turn("neck", R, 0.4 * k)
	if r.cw > 0.01: turn("Spine01", R, -r.cw * 0.32); turn("Spine", R, -r.cw * 0.2); turn("neck", R, -r.cw * 0.35)
	if r.stoop > 0.01: turn("Spine02", R, -r.stoop * 0.4); turn("Spine01", R, -r.stoop * 0.35)
	var fl := Vector2(r.fl.x, r.fl.z); var fm := fl.length()
	if fm > 0.004: var ax := (rb * Vector3(r.fl.z / fm, 0, -r.fl.x / fm)).normalized(); var a := minf(fm, 0.7); turn("Spine02", ax, a * 0.45); turn("Spine01", ax, a * 0.5); turn("neck", ax, -a * 0.35)
	if r.kick > 0.01: turn("Spine", R, r.kick * 0.06)
	if r.cut > 0: var e := sin(PI * minf(1, (1 - r.cut) * 1.5)) * (1.0 if r.cut > 0.33 else r.cut * 3); turn("Spine02", fh, 0.22 * e); turn("Spine01", fh, 0.26 * e); turn("Spine01", R, -0.24 * e); turn("neck", fh, 0.2 * e)
	# everybody walks in a way of their own
	if r.wk > 0.02:
		var G := r.gait; var q := r.wk; var ph := r.phase() * TAU; var s := sin(ph)
		if G.has("fwd"): turn("Spine02", R, -G.fwd * 0.5 * q); turn("Spine01", R, -G.fwd * 0.5 * q); turn("neck", R, G.fwd * float(G.get("eyes", 0.75)) * q)
		if G.has("roll"): turn("Spine02", fh, s * G.roll * q); turn("neck", fh, -s * G.roll * 0.7 * q)
		if G.has("twist"): turn("Spine01", U, s * G.twist * q); turn("neck", U, -s * G.twist * 0.8 * q)

var gt := 0.0
var gy := 0.0
var gp := 0.0
var hy := 0.0
var hx := 0.0
func _glance() -> void:
	var w := 0.0; var p := 0.0
	if r.look_on:
		var h := to_w * P("Head"); var v := r.look - h; var d := Vector2(v.x, v.z).length()
		if d < 14 and d > 0.3:
			var a := angle_difference(r.root.rotation.y + r.tw, atan2(v.x, v.z))
			if absf(a) < 1.9: w = clampf(a, -1.05, 1.05); p = clampf(v.y / d, -0.35, 0.35)
	elif r.idle > 0.5 and r.busy == "":
		gt -= dt
		if gt < 0: gt = 1.2 + randf() * 4; gy = 0.0 if randf() < 0.4 else (randf() - 0.5) * 1.5; gp = (randf() - 0.6) * 0.3
		w = gy; p = gp
	if r.voice > 0: p += r.voice * 0.05; w += sin(r.cl * 2.1) * 0.045
	var k := minf(1, dt * (5 if r.look_on else 3)); hy += (w - hy) * k; hx += (p - hx) * k
	if absf(hy) + absf(hx) < 0.01: return
	var ax := R.rotated(U, hy); turn("neck", U, hy * 0.4); turn("neck", ax, hx * 0.4); turn("Head", U, hy * 0.6); turn("Head", ax, hx * 0.6)

func _arms(idle: float, sit: bool) -> void:
	var a := r.a; var rifle := r.weapon == "rifle"; var b1 := sin(r.cl * 1.7) * 0.004; var k := r.hk; var bare := r.weapon == ""
	if r.hold.size() == 2:
		if r.lean != 0: turn("Spine02", R, -r.lean * 0.55); turn("Spine01", R, -r.lean * 0.45); turn("neck", R, r.lean * 0.7)
		arm("Left", inv * r.hold[0], -0.7, -1, -0.2, r.hw); arm("Right", inv * r.hold[1], 0.7, -1, -0.2, r.hw); return
	if sit:
		if r.busy in ["sit", "sitf"]: arm("Left", P("LeftLeg") - fh * 0.1 + U * 0.1 + R * 0.03, -0.6, -0.3, -0.7, 1); arm("Right", P("RightLeg") - fh * 0.12 + U * 0.1 - R * 0.03, 0.6, -0.3, -0.7, 1)
		return
	if r.busy == "" and a < 0.5:
		var fr := idle * (1 - a * 2) * (1 - r.cw) * (1 - r.rw); var g := 0.0 if not rs.is_empty() else r.gs * fr; var w := fr * (1 - g * 0.85); var gr := 1.0 if bare else 0.0
		if fr > 0.02 and r.carry == "":
			match r.st:
				1: arm("Left", at(-0.05, 0.05 + b1, -0.19), -1, -0.1, -0.7, w); arm("Right", at(0.04, 0.02 + b1, -0.21), 1, -0.1, -0.7, w * gr)
				2: arm("Left", at(-0.035, 0.09 + b1, 0.235), -1, -0.5, -0.2, w); arm("Right", at(0.045, 0.075 + b1, 0.25), 1, -0.5, -0.2, w * gr)
				3: arm("Left", at(-0.215, 0.09 + b1, 0.03), -1, 0.1, -0.45, w); arm("Right", at(0.3, -0.1 + b1, 0.06), 0.5, -0.6, -0.6, w * gr)
				4: arm("Left", at(-0.015, 0.25 + b1, 0.17), -1, -0.8, 0.1, w); arm("Right", at(0.0, 0.205 + b1, 0.215), 1, -0.8, 0.1, w * gr)
				5: arm("Left", at(-0.29, -0.1 + b1, 0.05), -0.5, -0.6, -0.6, w); arm("Right", at(0.10, 0.24 + b1, 0.24), 0.6, -1, -0.3, w * gr)
				6: var c := r.cl * 0.5 + r.ph; var q := clampf(sin(c) * 3 - 1.6, 0, 1); var s := sin(r.cl * 13) * 0.028 * q; var x := lerpf(0.12, 0.022, q); arm("Left", at(-x, 0.10, 0.37 - q * 0.07 + s), -0.9, -0.8, -0.2, w); arm("Right", at(x, 0.10, 0.37 - q * 0.07 - s), 0.9, -0.8, -0.2, w)
				_: arm("Left", at(-0.235, -0.135 + b1, 0.07), -0.35, -0.1, -1, w * 0.85); arm("Right", at(0.235, -0.135 + b1, 0.05), 0.35, -0.1, -1, w * 0.85)
		if not rs.is_empty(): _gesture(fr)
		if g > 0.02:   # speech: a small set of gestures in each person's own order, the voice beats time
			var n := int(r.cl * 0.46 + r.ph * 3); var e: Array = GES[(n * 3 + (n >> 2)) % GES.size()]; var bt := sin(r.cl * 6.1) * 0.022 * r.voice
			for m in 6: gv[m] += (e[m] - gv[m]) * minf(1, dt * 4.2)
			arm("Right", at(gv[0], gv[1] + bt, gv[2]), 0.75, -1, -0.75, g * gr); arm("Left", at(-gv[3], gv[4] + bt * 0.5, gv[5]), -0.75, -1, -0.75, g * 0.95 * (0.0 if r.carry != "" else 1.0))
		if r.wk > 0.02 and r.carry == "" and bare:
			var q := r.wk * (1 - g); var s := sin(r.phase() * TAU) * 0.012
			match r.gait.get("arms", ""):
				"back": arm("Left", at(-0.05, 0.05 + s, -0.19), -1, -0.1, -0.7, q); arm("Right", at(0.04, 0.02 + s, -0.21), 1, -0.1, -0.7, q)
				"front": arm("Left", at(-0.035, 0.09 + s, 0.235), -1, -0.5, -0.2, q); arm("Right", at(0.045, 0.075 + s, 0.25), 1, -0.5, -0.2, q)
				"shawl": arm("Left", at(0.02, 0.25 + s, 0.165), -1, -0.9, -0.1, q); arm("Right", at(0.05, 0.21 + s, 0.185), 1, -0.9, -0.1, q)
				"lapel": arm("Right", at(0.095, 0.25 + s, 0.165), 0.7, -1, -0.3, q)
				"skirt": arm("Right", at(0.27, -0.13 + s * 2, 0.13), 0.7, -0.4, -0.7, q)
				"hip": arm("Left", at(-0.215, 0.09 + s, 0.03), -1, 0.1, -0.45, q)
		match r.carry:
			"tray": arm("Right", at(0.21, 0.86, 0.05), 1, -0.2, 0.1, 1)
			"load": for sg: float in [-1.0, 1.0]: var s := "Left" if sg < 0 else "Right"; arm(s, P(s + "Arm") - R * sg * 0.035 + fh * 0.17 - U * 0.2, sg * 0.4, -1, -0.25, 0.97)
			"basket": arm("Left", at(-0.15, 0.13, 0.24), -1, -0.5, -0.3, 0.95)
			"rod": arm("Right", at(0.13, 0.12, 0.3), 1, -0.7, -0.2, 0.97); arm("Left", at(0.02, 0.02, 0.36), -1, -0.6, -0.1, 0.97)
		if r.cw > 0.01: arm("Left", P("Head") - R * 0.10 + U * 0.07 - fh * 0.03, -1, -0.5, 0.7, r.cw); arm("Right", P("Head") + R * 0.10 + U * 0.07 - fh * 0.03, 1, -0.5, 0.7, r.cw * gr)
	if r.cq > 0.02 and not r.blade(): var q := r.cq * (1 - a) * (1 - r.rw); var z: float = 0.11 * r.wl; arm("Right", at(0.13, 0.07 if rifle else 0.13, (0.25 if rifle else 0.31) - z), 0.8, -1, -0.3, q); arm("Left", at(-0.10, 0.25, 0.39 - z * 1.4) if rifle else at(-0.03, 0.10, 0.34 - z), -0.8, -1, -0.25, q)
	if r.ill > 0.02 and r.busy == "" and r.weapon != "rifle": arm("Left", at(-0.10, 0.15, 0.07), -1, -0.1, -0.55, r.ill * (1 - a) * (1 - r.rw) * (1 - r.knock) * (1 - r.take))
	if r.sup > 0.01: turn("Spine02", R, -r.sup * 0.2); turn("Spine01", R, -r.sup * 0.24); if not rifle: arm("Left", P("Head") - R * 0.07 + U * 0.03 + fh * 0.25, -0.9, -0.7, 0.35, r.sup * (1 - a * 0.7))
	if r.pt > 0.01: var s := P("LeftArm"); arm("Left", s + (inv * (r.pt_at + Vector3.UP * 1.3) - s).normalized() * (0.54 + sin(r.cl * 13) * 0.018) + U * 0.03, -0.6, -1, -0.1, r.pt)
	if r.take > 0.01: arm("Left", inv * r.take_at - R * 0.18, -1, -0.3, -0.2, r.take); if bare: arm("Right", inv * r.take_at + R * 0.18, 1, -0.3, -0.2, r.take)
	if r.knock > 0.01: arm("Left", inv * r.root.global_position + U * 1.42 * k - R * 0.13 + fh * (0.46 + maxf(0, sin(r.cl * 19) * sin(r.cl * 4.4)) * 0.075), -0.8, -1, 0, r.knock)
	var w := maxf(a, r.rw)
	if w > 0.01 and not r.blade() and not bare and r.busy == "":
		if r.name == "levon" and not rifle: turn("Spine01", U, -0.22 * a); turn("neck", U, 0.22 * a)
		var f := (fh * cos(r.pitch) + U * sin(r.pitch)).normalized(); var sh := P("RightArm"); var kk := r.kick
		var h := sh + f * 0.27 - R * 0.055 - U * 0.015 if rifle else sh + f * 0.52 - R * (0.06 if r.name == "levon" else 0.15) + U * (0.05 if r.name == "levon" else 0.02)
		h += -f * kk * (0.07 if rifle else 0.10) + U * kk * (0.02 if rifle else 0.055)
		if r.bolt > 0: var q := sin(PI * clampf((1 - r.bolt) * 1.1, 0, 1)); h -= (f + U) * 0.05 * q
		if r.rw > 0: h = h.lerp(at(0.12, 0.23, 0.22 if rifle else 0.33), r.rw)
		arm("Right", h, 0.7, -1, 0, w)
		var l := P("RightArm") + f * (0.6 - kk * 0.07) - R * 0.075 + U * 0.022 if rifle else h - R * 0.05 - U * 0.045 - f * 0.03
		if r.rw > 0:
			var c := fmod(r.rl * (2 if rifle else 3), 1.0); var u := ss(0.12, 0.45, c) * (1 - ss(0.72, 0.98, c)); l = l.lerp(at(-0.2, 0.02, 0.12).lerp(h - R * 0.07 + U * 0.055 + fh * (0.12 if rifle else 0.05), u), r.rw)
		if r.lamp == null: arm("Left", l, -0.7, -1, 0, w)
	if r.weapon == "knife" and r.busy == "" and r.fs < 0.5 and r.mw < 0.1:   # held low in front; the thrust goes from the hip
		var p := 1 - r.stab; var on := r.stab > 0; var q := ss(0, 0.16, p) * (1 - ss(0.72, 1, p)) if on else 0.0; var u := ss(0.14, 0.38, p) * (1 - ss(0.58, 0.95, p)) if on else 0.0
		turn("Spine01", U, u * 0.55 - q * (1 - u) * 0.35); turn("Spine02", R, u * 0.12)
		arm("Right", P("RightArm") + R * (0.06 - u * 0.12) + U * (-0.30 + u * 0.16 - q * (1 - u) * 0.04) + fh * lerpf(0.20 - q * 0.24, 0.60, u), 0.8, -0.8, -0.5, maxf(q, r.guard * 0.85))
		if r.par > 0: var e := sin(PI * clampf(1 - r.par, 0, 1)); arm("Right", P("RightArm") - R * 0.02 + U * (0.10 + 0.16 * e) + fh * 0.42, 0.7, -0.3, -0.4, e); arm("Left", P("LeftArm") + R * 0.05 - U * 0.12 + fh * 0.3, -0.8, -0.7, -0.3, e * 0.8); turn("Spine01", U, -0.35 * e)
		if q > 0.02: arm("Left", P("LeftArm") + (R * 0.10 + U * 0.04 + fh * 0.50 if r.grab else -R * 0.10 - U * 0.22 + fh * 0.26), -0.7, -0.8, -0.25, q)
	_fight()
	if r.lamp and r.busy == "" and r.rw < 0.95: arm("Left", at(-0.36, 0.10 + a * 0.16, 0.27 + a * 0.05), -0.7, -1, -0.4, (1 - r.rw) * (1 - r.pt))
	if r.sw > 0 and r.busy == "":
		var p := 1 - r.sw; var q := ss(0, 0.30, p) * (1 - ss(0.70, 1, p)); var u := ss(0.40, 0.62, p); var k6 := u if r.sw_to == "rifle" else 1 - u; var h1 := P("Hips") + R * 0.215 + U * 0.075; var h2 := P("RightArm") + R * 0.035 + U * 0.13 - fh * 0.05
		arm("Right", h1.lerp(h2, k6).lerp(P("RightArm") + R * 0.24 + fh * 0.12 - U * 0.10, sin(PI * u) * 0.6), 0.9, lerpf(-0.1, 0.55, k6), lerpf(-0.8, 0.25, k6), q)

# on his guard, striking, turning a blade aside: hand, blade, turn of the chest and lean come from Melee.MV
var lastp: Array = [Vector3(0.2, 0.14, 0.3), Vector3(-0.35, 0.75, 0.55), 0.0, 0.0]
func _fight() -> void:
	var w := maxf(r.fs, r.mw) if r.blade() else 0.0; r.fw = w * (1 - 0.55 * r.dz)
	if w < 0.01: return
	var s: Array = Melee.STAND[r.weapon]; var b := sin(r.cl * 2.3) * 0.012; var h: Vector3 = s[0] + Vector3(0, b, b * 0.6); var d: Vector3 = s[1]; var tn := -0.16; var ln := 0.05; var lf: Vector3 = s[2]
	if not r.mv.is_empty(): lastp = Melee.at(r.mv.K, clampf(r.mp, 0, 1))
	if r.mw > 0.01: h = h.lerp(lastp[0], r.mw); d = d.lerp(lastp[1], r.mw); tn = lerpf(tn, lastp[2], r.mw); ln = lerpf(ln, lastp[3], r.mw)
	# dazed: the blade sinks, the head hangs, he sways
	if r.dz > 0.01: h = h.lerp(Vector3(0.27, -0.06, 0.12), r.dz); d = d.lerp(Vector3(0.3, -0.7, 0.6), r.dz); tn += sin(r.cl * 5.2) * 0.12 * r.dz; ln += 0.30 * r.dz; turn("neck", R, -0.25 * r.dz)
	r.fight_d = d.normalized() if d.length() > 0.05 else Vector3(0, 0, 1)
	turn("Spine", U, tn * 0.22 * w); turn("Spine02", U, tn * 0.30 * w); turn("Spine01", U, tn * 0.34 * w); turn("neck", U, -tn * 0.55 * w); turn("Spine02", R, -ln * 0.5 * w); turn("Spine01", R, -ln * 0.5 * w); turn("neck", R, ln * 0.45 * w)
	arm("Right", at(h.x, h.y, h.z), 0.9, -0.75, -0.35, w)
	# the other hand balances the blow, or holds the man
	var l := lf + Vector3(-0.10 * maxf(0, tn), 0.05 * absf(tn), -0.16 * tn)
	if r.mv.get("grab", false): l = l.lerp(Vector3(-0.04, 0.36, 0.48), ss(0.05, 0.24, r.mp) * (1 - ss(0.66, 0.84, r.mp)))
	if r.mv.has("L"): l = l.lerp(Melee.left(r.mv.L, clampf(r.mp, 0, 1)), r.mw)
	if r.lamp == null: arm("Left", at(l.x, l.y, l.z), -0.9, -0.8, -0.4, w * 0.92)

# ---------- a fallen body gives way to the street under it: hips, back, head, knees and hands, each until it rests on stone
func _rest(b: String, e: String, rad: float, w: float, lim: float) -> void:
	var A := to_w * P(b); var E := to_w * P(e); var C := E - A; var L := C.length()
	if L < 0.03: return
	var ax := C.cross(Vector3.DOWN)
	if ax.length_squared() < 1e-6: return
	turn(b, (rb * ax).normalized(), clampf(asin(clampf((E.y - Town.floor_at(E.x, E.z) - rad) / L, -1, 1)), -1.15, lim) * w)
func _lie() -> void:
	U = Vector3.UP; var h := to_w * P("Hips"); var g := Town.floor_at(h.x, h.z) if h.x < 400 else Town.gh(5); var y := h.y - g; var w := 1 - ss(0.36, 0.72, y)
	if r.sunk > 0 or w < 0.01: return
	h.y -= (y - 0.115) * w; sk.set_bone_pose_position(B.Hips, inv * h)
	_rest("Spine02", "neck", 0.13, w, 1.1); _rest("Spine01", "neck", 0.12, w * 0.6, 0.6); _rest("neck", "Head", 0.10, w * 0.8, 0.7)
	for s in S2: _rest(s + "UpLeg", s + "Leg", 0.075, w, 1.3); _rest(s + "Leg", s + "Foot", 0.075, w, 1.3); _rest(s + "Leg", s + "Foot", 0.075, w, 1.3); _rest(s + "Arm", s + "ForeArm", 0.06, w * 0.9, 1.2); _rest(s + "ForeArm", s + "Hand", 0.045, w * 0.95, 1.3)
