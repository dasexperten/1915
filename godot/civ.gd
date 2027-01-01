class_name Civ
# Somebody of the city: strolls, stops for a word, runs from gunfire, may be hit, may point Levon out.
const TURKS := ["m_hamal", "m_clerk", "m_sailor", "m_grocer", "m_coffee", "m_dervish", "m_tram", "m_levantine", "m_waiter", "m_simit", "m_fisher", "w_carsaf", "w_lady", "w_sephardic", "w_greek", "w_flowers", "w_nurse"]
var g: Node
var m: Man
var ln := {}
var s := 1.0
var o := 2.0
var d := 1.0
var v := 1.2
var stop := 0.0
var sp := 0.0
var rs := 0.0
var tells := false
var down := 0
var hurt := false
var mate: Civ
var ch := 0.0
var lead := false
var tk := 0.0
var u := -1
var qs: Array = []
var go := 0.0
var met := 0.0
var talk := false
var tb := 0.0
var pt := 0.0
var cow := 0.0
var sc := false
var bark := 0.0
var dn := 0.0
var hp := 0.0
var pool: MeshInstance3D
var post := {}
var seat := false
var ph := randf() * 9
var block := 0.0

func pos() -> Vector3: return m.root.position
# somebody who does Levon a favour runs there, and calls out when he arrives
var errand := Vector3.INF
var errand_f := Callable()
var errand_t := 0.0
var errand_n := 99.0   # when he last looked for his way, and where it leads next
var errand_w := Vector2.ZERO
func _errand(dt: float) -> bool:
	var p := pos(); errand_t += dt; stop = 0; mate = null; m.chat = false; var a := Vector2(p.x, p.z); var t := Vector2(errand.x, errand.z); if errand_t - errand_n > 0.25 or errand_t < errand_n or a.distance_to(errand_w) < 0.4: errand_n = errand_t; errand_w = Town.way(a, t)
	var w := errand_w; var b := atan2(w.x - a.x, w.y - a.y); sp = lerpf(sp, 4.3, minf(1, dt * 4)); m.root.position = Town.walk(p, sin(b) * sp, cos(b) * sp, dt); m.face_to(b, dt, 7); m.look_on = false; m.lod = p.distance_to(g.hero.root.position) > 26; m.pose(dt, sp, 0)
	if a.distance_to(t) < 2.2 or errand_t > 22: errand = Vector3.INF; errand_t = 0; stop = 4; errand_f.call()
	return true
func gone() -> void: m.free_it(); if pool: pool.queue_free()
func part() -> void:
	if mate == null: return
	for q: Civ in [self, mate]: q.met = g.now + 40; q.m.chat = false; q.qs = []; q.u = -1; q.go = 0
	mate.mate = null; mate = null

func hit(dir: Vector3, at: Vector3) -> void:
	g.fx.blood(at, dir, 8, 0.8); g.snd.play("cryw" if m.woman else "hurt", 0.75, pos() + Vector3.UP * 1.4, 1.0, 0.0, 2.0); part(); if g.conv.get("q") == self: g.conv = {}
	cow = 0; m.cw = 0; m.hush(); m.flinch(dir.x, dir.z, 1.2); var r := randf()
	if not hurt and r < 0.42: hurt = true; return   # a graze: holds the side and limps away
	down = 1 if r < 0.78 else 2; hp = randf_range(3, 7); sp = 0; m.chat = false; m.look_on = false; m.ill = 0; m.carry = ""; m.live = down == 1; m.dead = true; m.once(["dead", "dieb", "fall"].pick_random() if dir.dot(m.root.basis.z) < 0.2 else "dief", 0.12); g.snd.play("fall", 0.7, pos(), 1.0, 0.7); if m.prop: m.prop.visible = false
	if down == 2: g.snd.play("cryw" if m.woman else "die", 0.5, pos(), 0.9, 0.12)

func _down(dt: float) -> void:
	dn += dt; m.pose(dt, 0, 0)
	if pool == null and dn > 1.3: pool = g.fx.pool(m.body.where("Spine01"))
	if pool: var q := minf(0.75 if down == 2 else 0.42, 0.05 + dn * 0.045); pool.scale = Vector3(q, 1, q)
	if down == 1 and g.mode == "play":
		hp -= dt
		if hp < 0:
			hp = randf_range(6, 12); var D: float = pos().distance_to(g.hero.root.position)
			if D < 26: var j := randi() % 3; var k := "hw" if m.woman else "hm"; var e: Dictionary = g.snd.voice("%s_%d" % [k, j], m, 0.9, "", pos(), 1.4); if D < 15 and g.say_t <= 0: g.say('"%s"' % Town.d.help[k][j], e.d + 0.6)

# two people who meet stop for a word; one speaks, the other listens
func _chat(dt: float) -> void:
	var P: Vector3 = g.hero.root.position
	if mate:
		ch -= dt; var D := pos().distance_to(mate.pos()); go = 0.9 if D > 1.15 else 0.0
		if ch <= 0 or D > 7 or mate.down > 0 or bark > 0 or mate.bark > 0: part(); return
		if not lead or D > 1.7: return
		tk -= dt
		if tk < 0:
			var hy: bool = Town.d.folk.get(m.name, ["", ""])[1] == "hy" and Town.d.folk.get(mate.m.name, ["", ""])[1] == "hy"; var X: Array = Town.d.chat["a" if hy else ("f" if m.woman else "m")]
			if (hy or (TURKS.has(m.name) and TURKS.has(mate.m.name) and m.woman == mate.m.woman)) and g.mode == "play" and g.conv.is_empty() and pos().distance_squared_to(P) < 196:
				if qs.is_empty(): qs = range(X.size()); qs.shuffle()
				u += 1; var j: int = qs[(u >> 1) % qs.size()]; var e := u % 2; var a: Civ = mate if e else self; var b: Civ = self if e else mate; b.m.chat = false; a.m.chat = true; var q: Dictionary = g.snd.voice(("a" if hy else "") + "%s%s_%d" % ["y" if e else "x", "f" if m.woman else "m", j], a.m, 0.5, X[j][e], a.pos() + Vector3.UP * 1.5, 1.2); tk = q.d + (randf_range(1, 2.6) if e else 0.25); ch = maxf(ch, 3); if a.pos().distance_squared_to(P) < 64 and g.say_t <= 0: g.say('"%s"' % X[j][e], q.d + 0.4, false, "" if hy else Town.d.tr.get(X[j][e], ""))
			else: tk = randf_range(1.8, 4.5); m.chat = not m.chat; mate.m.chat = not m.chat
		return
	if g.fear > 0 or bark > 0 or cow > 0 or met > g.now or g.mode != "play" or hurt or talk: return
	for q: Civ in g.crowd: if q != self and q.mate == null and q.bark <= 0 and q.met < g.now and q.down == 0 and not q.hurt and not q.talk and q.pos().distance_squared_to(pos()) < 30 and randf() < dt * 0.8: mate = q; q.mate = self; lead = true; q.lead = false; ch = randf_range(8, 18); q.ch = ch; stop = 0; q.stop = 0; return

var turn := randf_range(0, 14)   # how far from the end of a street he turns round
func _company() -> bool:   # somebody stands near already: he walks on, so that no row forms
	return g.crowd.any(func(q): return q != self and q != mate and q.down == 0 and q.sp < 0.2 and q.pos().distance_squared_to(pos()) < 36)
func step(dt: float) -> bool:
	var P: Vector3 = g.hero.root.position; var p := pos(); var D := Vector2(p.x - P.x, p.z - P.z).length() + maxf(0, absf(p.y - P.y) - 1.5) * 1.5; var menu: bool = g.mode in ["menu", "pro"]
	if (errand == Vector3.INF or down > 0) and not menu and (D > 72 or (g.fear > 0 and D > 46 and down == 0) or (p.z < -330 and D > (40 if g.fear > 0 else 20)) or p.z > 10): return false
	if down > 0: _down(dt); return true
	m.ill = lerpf(m.ill, 0.9 if hurt else 0.0, minf(1, dt * 4)); pt = maxf(0, pt - dt); m.pt = lerpf(m.pt, 1.0 if pt > 0.2 else 0.0, minf(1, dt * 8)); if g.conv.get("q") != self: talk = false
	if tells and g.tell_t < 0 and not g.S.hid and g.conv.is_empty() and g.mode == "play" and D < 12 and D > 2.5 and g.fear < 5 and (g.S.got or g.S.done.has(0)) and g.S.hold <= 0 and mate == null and Town.los(p + Vector3.UP * 1.5, P + Vector3.UP * 1.3): g.tell(self)
	if g.fear > 0 and D < 16 and cow <= 0 and not sc: sc = true; if randf() < 0.4: cow = randf_range(4, 8)
	if g.fear <= 0: sc = false
	cow = maxf(0, cow - dt); m.cw = lerpf(m.cw, 1.0 if cow > 0 else 0.0, minf(1, dt * 5)); _chat(dt)
	var run: bool = g.fear > 0 and D < 44 and cow <= 0
	if run or cow > 0: part()
	if run: stop = 0; d = -1.0 if p.z < P.z else 1.0
	if errand != Vector3.INF: return _errand(dt)
	stop -= dt; var want := 0.0
	if stop > 0 or cow > 0: want = 0.0
	elif mate: want = go
	elif run: want = 1.7 if hurt else (2.4 if m.name == "w_grandmother" else 4.6)
	else: want = 0.9 if hurt else v
	sp = lerpf(sp, want, minf(1, dt * 5))
	if (talk or pt > 0 or bark > 0) and not run: m.face_to(atan2(P.x - p.x, P.z - p.z), dt, 4)
	elif mate:
		var a := atan2(mate.pos().x - p.x, mate.pos().z - p.z); m.face_to(a, dt, 4)
		if sp > 0.05: p = Town.walk(p, sin(a) * sp, cos(a) * sp, dt)   # on a line of its own: what follows would otherwise belong to this condition
	elif sp > 0.05:
		if not ln.is_empty() and ((p.z < ln.z0 + 1.5 + turn and d < 0) or (p.z > ln.z1 - 1.5 - turn and d > 0)):
			if run: cow = randf_range(4, 8)
			d *= -1; turn = randf_range(0, 14); o = randf_range(0.3, ln.h - 0.8)
		var quay := p.z < -330; var tz := p.z + (1.4 if quay else d * 4); var tx: float = clampf(p.x + (-6 if p.x < P.x else 6), -45, 45) if quay else (ln.x + s * o if not ln.is_empty() else Town.cx(tz) + s * minf(o, Town.wid(tz, s) - 0.8)); if quay and absf(tx - p.x) < 2: tz = p.z - 5 * signf(P.z - p.z)
		var w := Town.way(Vector2(p.x, p.z), Vector2(tx, clampf(tz, -392, 12))); var b := atan2(w.x - p.x, w.y - p.z); var q := p; p = Town.walk(p, sin(b) * sp, cos(b) * sp, dt)
		# no way through: turn back, wait, or, in fear, get down where he is
		block = block + dt if p.distance_to(q) < sp * dt * 0.35 else maxf(0, block - dt * 2)
		if block > 0.35:
			block = 0; if run: cow = randf_range(3, 6)
			else: o = randf_range(0.6, 3.2); stop = 0.0 if _company() else randf_range(0.8, 2.5); if randf() < 0.5: d *= -1
		m.face_to(b, dt, 6)
	if g.mode == "play" and D < 0.75 and D > 0: p = Town.walk(p, (p.x - P.x) / D * 3, (p.z - P.z) / D * 3, dt)
	if not run and stop < -14 and randf() < dt * 0.12 and not _company(): stop = randf_range(3, 8)
	m.look_on = (not run and D < (3 if mate else 9)) or talk or pt > 0; m.look = P + Vector3.UP * 1.62
	if mate and not m.look_on: m.look_on = true; m.look = mate.pos() + Vector3.UP * 1.58
	m.fear = run or cow > 0; bark = maxf(0, bark - dt)
	if g.mode == "play" and not run and D < 4.6: g.try_bark(self, D)
	for q: Civ in g.crowd:
		if q == self or q == mate or q.down > 0: continue
		var e := p - q.pos(); e.y = 0; var L := e.length(); if L < 0.85 and L > 0: p = Town.walk(p, e.x / L * 0.9, e.z / L * 0.9, dt)
	if dt > 0: rs = lerpf(rs, Vector2(p.x - m.root.position.x, p.z - m.root.position.z).length() / dt, minf(1, dt * 14))   # the legs go as fast as the body does
	m.root.position = p; m.lod = D > 26; m.pose(dt, minf(sp, rs * 1.15), 0, 0, 1.0 if cow > 0 else 0.0); return true

# people who sit on benches or stand at their work; shots bring them to their feet
func sit_step(dt: float) -> bool:
	var P: Vector3 = g.hero.root.position; var p := pos(); var D := p.distance_to(P); bark = maxf(0, bark - dt)
	if g.mode == "play" and D < 4.6 and g.fear <= 0: g.try_bark(self, D)
	if g.fear > 8 and D < 30 and g.mode == "play": m.release(); m.deck = false; m.hold = []; m.lean = 0; seat = false; p.y = Town.base(p.x, p.z); m.root.position = Town.push(p); s = 1.0 if p.x > Town.cx(p.z) else -1.0; o = absf(p.x - Town.cx(p.z)); d = -1.0 if p.z < P.z else 1.0; if post.has("haul"): m.carry = ""
	if g.fear > 8 and D < 30 and g.mode == "play": g.crowd.append(self); return false
	var w := 0.0
	if post.has("haul"):   # a porter carries crates to the ship and walks back with an empty back
		var H: Array = post.haul; var to: Array = H[1] if u < 1 else H[0]; var e := Vector2(to[0] - p.x, to[1] - p.z)
		if stop > 0:
			stop -= dt; m.stoop = sin(PI * clampf(1 - stop / 2.6, 0, 1)) * 1.5
			if stop <= 1.3: m.carry = "load" if u < 1 else ""; m.hunch = 0.62 if u < 1 else 0.0
		elif e.length() < 0.2: u = 1 if u < 1 else 0; stop = 2.6
		elif D > 1.1: w = 0.85 if u < 1 else 1.25; var a := atan2(e.x, e.y); m.face_to(a, dt, 5); m.root.position = Town.walk(p, sin(a) * w, cos(a) * w, dt)
	elif post.has("organ"): var a: float = g.city.g.crank.rotation.x; var r := m.root.rotation.y; var f := Vector3(sin(r), 0, cos(r)); var x := Vector3(cos(r), 0, -sin(r)); var y: float = g.city.g.laterna.global_position.y; m.hold = [p + x * 0.43 + f * 0.38 + Vector3.UP * (y + 1.08 - p.y), p - x * 0.50 + f * (0.32 + 0.09 * sin(a)) + Vector3.UP * (y + 1.15 + 0.09 * cos(a) - p.y)]; m.lean = 0.10 + sin(a) * 0.02
	elif m.prop and post.has("broom"): var r := m.root.rotation.y; var t: float = g.now * 2.1; var sw := sin(t + 0.45 * sin(t)); var f := Vector3(sin(r), 0, cos(r)); var x := Vector3(cos(r), 0, -sin(r)); var b := p + f * (0.50 + 0.06 * cos(t)) + x * sw * 0.30; b.y = Town.base(b.x, b.z) + 0.012 + maxf(0, -cos(t)) * 0.07; var tp := p + f * 0.2 + x * (0.10 - sw * 0.066) + Vector3.UP * 1.22; var up := (tp - b).normalized(); m.prop.global_transform = Transform3D(Basis(Quaternion(Vector3.UP, up)) * Basis(Vector3.UP, r), b); m.hold = [b + up * 1.24, b + up * 0.88]; m.lean = 0.32
	elif m.prop and post.has("jug"): var r := m.root.rotation.y; var f := Vector3(sin(r), 0, cos(r)); var x := Vector3(cos(r), 0, -sin(r)); var j := p + f * 0.27 + Vector3.UP * 1.02; m.prop.global_transform = Transform3D(Basis(Vector3.UP, r), j); m.hold = [j + x * 0.125 - f * 0.085 - Vector3.UP * 0.08, j - x * 0.125 - f * 0.085 + Vector3.UP * 0.02]; m.lean = 0.02
	m.look_on = D < 4.5 and g.mode == "play"; m.look = P + Vector3.UP * 1.62; m.lod = D > 30; m.pose(dt, w, 0); return true
