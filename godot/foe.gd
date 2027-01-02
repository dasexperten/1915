class_name Foe
# A policeman, gendarme, swordsman or commissar. They share what one of them sees, run from cover to cover, get down, look out to
# shoot, one at a time goes round the side, and at arm's length they draw a knife.

static var squad := {"x": 0.0, "z": 0.0, "t": -99.0, "plan": 6.0, "gate": 0.0}
static var next_v := 0
static var sh_now := {}
static var sh_t := 2.0
var g: Node
var m: Man
var k: Dictionary
var kind := ""
var hp := 100.0
var cd := randf_range(1, 2.2)
var goal := Vector3.ZERO
var gt := 0.0
var see := 0.0
var sus := 0.0
var lost := 0.0
var lt := randf() * 0.3
var hp0 := randf() * 6
var dead := false
var dt0 := 0.0
var aim := 0.0
var sp := 0.0
var mag := 5
var vis := false
var told := false
var st := "new"
var cv := {}
var ct := 0.0
var hd := 0.0
var wait := 0.0
var fr := 0.0
var fell := false
var back := false
var push := false
var chk := 0.0
var pk := 0.0
var sn := 1
var saw := false
var blind := 0
var rl := 0.0
var sup := 0.0
var pt := 0.0
var fl := 0.0
var dk := 0.0
var rush := false
var lie := 0.0
var mc := 0.0
var kn := false
var blk := 0.0
var robbed := false
var gone0 := 0.0
var shot := 0.0
var since := 9.0
var kneel := false
var hopt := 0.0
var way := Vector2.INF
var vc := -1
var last_j := -1
var stuck := 0.0
var sxz := Vector2.INF
var gun_v := 0.0
var level := false      # keeps watch on the roofs
var paid := 0.0          # has taken a coin and looks the other way
var inv := Vector3.INF   # something to look into
var inv_t := 0.0

func pos() -> Vector3: return m.root.position
func v2() -> Vector2: return Vector2(m.root.position.x, m.root.position.z)

static func make(main: Node, kd: String, z: float, off := 0.0, at: Variant = null) -> Foe:
	if main.foes.filter(func(q): return not q.dead).size() >= 11: return null
	var f := Foe.new(); f.g = main; f.kind = kd; f.k = Town.d.kind[kd]; f.m = Man.new((f.k.m as Array).pick_random(), f.k.w); f.m.new_face()
	var x: float = at if at != null else Town.cx(z) + clampf(off, -Town.wid(z, -1) + 0.8, Town.wid(z, 1) - 0.8); var p := Town.push(Vector3(x, 0, z)); p.y = Town.base(p.x, p.z); f.m.root.position = p; f.goal = p; f.hp = f.k.hp; f.mag = 5 if f.k.w == "rifle" else randi_range(2, 6)
	if f.k.w == "revolver" and z < -240 and (kd == "komiser" or main.foes.filter(func(q): return q.m.lamp and not q.dead).size() < 3): f.m.lamp = main.make_lamp()
	f.m.on_step = func(q, v): main.snd.play("run" if v > 3 else "step", 0.34 if v > 3 else 0.2, q)
	main.foes.append(f); return f

func shout(kd := 0, force := false) -> void:
	if g.mode != "play": return
	if not sh_now.is_empty():
		if not force or (sh_now.f == self and sh_now.t < 0.4): return
		g.snd.stop(sh_now.v); sh_now = {}
	if vc < 0: vc = next_v % 4; next_v += 1
	var j := kd
	if kd == 0:
		j = randi() % 8
		if j == last_j: j = (j + 1) % 8
		last_j = j
	var text := '"%s"' % Town.d.shout[vc][j]; var v: Dictionary = g.snd.voice("s%d_%d" % [vc, j], m, 1.0, text, pos() + Vector3.UP * 1.5, 3.0); sh_now = {"f": self, "v": v, "t": 0.0}; sh_t = v.d + randf_range(0.35, 1.3)
	if g.say_t <= 0 or g.say_sh: g.say(text, v.d + 0.5, true)

static func squad_step(main: Node, dt: float) -> void:
	squad.gate -= dt; sh_t -= dt
	if not sh_now.is_empty():
		sh_now.t += dt
		if sh_now.t > sh_now.v.d or sh_now.f.dead: if sh_now.f.dead: main.snd.stop(sh_now.v)
		if sh_now.t > sh_now.v.d or sh_now.f.dead: sh_now = {}
	var L: Array = main.foes.filter(func(f): return not f.dead and f.see > 0.2); var P: Vector3 = main.hero.root.position
	if L.is_empty(): squad.plan = 5.0; return
	var nr := L.filter(func(f): return f.pos().distance_squared_to(P) < 2500)
	if sh_t < 0 and nr.size() > 0 and main.say_t <= 0.2: nr.pick_random().shout(12 if main.now - squad.t > 4 and randf() < 0.3 else (13 if randf() < 0.06 else 0))
	squad.plan -= dt
	if squad.plan < 0:
		squad.plan = randf_range(5, 8.5); var C := L.filter(func(f): return f.kind != "sabre" and f.st == "hide" and f.rl <= 0 and f.hp > f.k.hp * 0.45)
		if L.size() > 1 and C.size() > 0:
			C.sort_custom(func(a, b): return a.wait > b.wait); C[0].push = true; C[0].wait = 0.0; var o: Variant = null
			for q in L: if q != C[0]: o = q
			if o and randf() < 0.6: o.shout(11)

func _mind(dt: float, D: float) -> void:
	var T := Vector3(squad.x, 0, squad.z); var gone: float = g.now - squad.t; ct -= dt; hd -= dt; wait += dt; fr -= dt; chk -= dt
	if D < 5.5 and vis: st = "open"; cv = {}; ct = 0.8; return
	if hp < k.hp * 0.5 and not fell: fell = true; back = true; st = "new"
	if fr < 0: fr = 2; if D > k.range * 2.1 and st != "go" and st != "open": push = true
	if st == "hide" and blind > 1 and gone > 3: push = true; blind = 0
	var stale := cv.is_empty() or st == "new" or push or back or (st == "hide" and ct < 0)
	if not stale and st != "peek" and chk < 0: chk = 0.5; stale = not Town.safe(cv, T)
	if stale and squad.gate <= 0 and st != "peek" and not (st == "open" and ct > 0):
		squad.gate = 0.06; var av: Array = []
		for o in g.foes: if o != self and not o.dead and not o.cv.is_empty(): av.append(o.cv)
		if ct < 0 and not cv.is_empty(): av.append(cv)
		var want: float = minf(k.range * 1.8, 32) if back else (maxf(6, k.range * 0.6) if push else k.range * (0.7 + 0.09 * hp0)); var c := Town.find(pos(), T, want, av, 5.0 if push else 7.0, push); push = false; back = false
		if not c.is_empty():
			cv = c; st = "go"; way = Vector2.INF; ct = randf_range(8, 15)
			if randf() < 0.12: shout(8)
		else: ct = randf_range(1.5, 2.5); chk = 1.5; cv = {}; st = "open"
	if st == "go" and Vector2(cv.x, cv.z).distance_to(v2()) < 0.42: st = "hide"; hd = randf_range(0.2, 0.9)
	if st == "go":
		stuck += dt
		if stuck > 1.1:
			if sxz != Vector2.INF and v2().distance_to(sxz) < 0.35: st = "open"; cv = {}; ct = randf_range(0.8, 1.6); gt = 0
			stuck = 0; sxz = v2()
	else: stuck = 0; sxz = Vector2.INF
	if st == "hide":
		if rl <= 0 and mag <= 1: rl = 0.001; if randf() < 0.35: shout(10)
		var out: int = g.foes.filter(func(o): return not o.dead and o.st == "peek").size()
		if hd < 0 and rl <= 0 and sup <= 0 and out < (3 if g.foes.size() > 4 else 2): st = "peek"; pk = 3.4; sn = 1 if k.w == "rifle" else randi_range(1, 3); saw = false
	if st == "peek":
		pk -= dt; if vis: saw = true
		if pk < 0 or sup > 0.1 or fl > 0 or sn <= 0: st = "hide"; hd = randf_range(0.45, 1.45) * (0.6 if k.hp > 150 else 1.0); blind = 0 if saw else blind + 1

# ---------- hand to hand: a ring round Levon, one comes forward, winds up, strikes; gold light can be turned aside, red cannot
var at := {}            # the blow on its way: k move, t, hit, T, red
var open := 0.0         # dazed or turned aside: the next blow ends it
var held := 0.0
var hs := 0.0
var sv := Vector3.ZERO
var brawl := false
var bt := 0.0
var side := 1.0 if randf() < 0.5 else -1.0
var gh := 0.0
var poise := 0      # light blows taken in a row: after the second he closes up and answers
var poise_t := 0.0
func way_of() -> Dictionary: return Melee.WAY[kind]
func shove(d: Vector3, v: float) -> void: sv = Vector3(d.x, 0, d.z).normalized() * v
func stun(s: float) -> void: open = maxf(open, s); at = {}; m.mv = {}; m.daze = maxf(m.daze, s * 0.85); cd = maxf(cd, s + 0.4)
func struck(big: bool) -> void:
	if at.size() > 0 and at.red and not big: return   # nothing stops a red one but weight
	at = {}; m.mv = {}; hs = 0.5 if big else 0.26; cd = maxf(cd, 0.45 if big else 0.25); poise = 0 if big else poise + 1; poise_t = 1.6
	if poise >= (3 if kind in ["polis", "jandarma"] else 2): poise = 0; hs = 0.14; gh = 1.1; back_at(0.45)
func back_at(s: float) -> void: cd = minf(cd, s); g.fight.turn_t = minf(g.fight.turn_t, s)
func behind(P: Vector3) -> bool: var y := m.root.rotation.y + m.tw; var v := P - pos(); return sin(y) * v.x + cos(y) * v.z < -0.15 * Vector2(v.x, v.z).length()
func guards(P: Vector3, _heavy: bool) -> bool:
	if at.size() > 0 or open > 0 or hs > 0 or see <= 0.2 or not brawl or behind(P): return false
	if gh > 0: gh = 0.9; return true
	if randf() < way_of().block: gh = 0.7; return true
	return false
func strike(red: bool, second := false) -> void:
	var sab: bool = way_of().w == "sabre"; var w := (Melee.WIND_RED if red else Melee.WIND) * (0.72 if second else randf_range(0.95, 1.15))
	at = {"k": ("sh" if sab else "kh") if red else (("s2" if sab else "k2") if second else (["s1", "s3"].pick_random() if sab else ["k1", "k3", "k4"].pick_random())), "t": 0.0, "hit": w, "T": w + 0.55, "red": red, "two": not red and not second and randf() < way_of().two, "done": false}
	m.mv = Melee.MV[at.k]; m.mp = 0.0; g.snd.play("cloth", 0.5, pos()); g.snd.play("sabre", 0.5, pos(), 0.8 if red else 1.05, w - 0.12)
	if red and randf() < 0.5: shout(0)
func _brawl(dt: float, D: float) -> bool:
	var P: Vector3 = g.hero.root.position; open = maxf(0, open - dt); held = maxf(0, held - dt); hs = maxf(0, hs - dt); gh = maxf(0, gh - dt); poise_t -= dt; var p := pos()
	if poise_t < 0: poise = 0
	if sv.length() > 0.1:   # thrown back; whoever stands behind him goes down with him
		p = Town.walk(p, sv.x, sv.z, dt); m.root.position = p
		if sv.length() > 4.0: for o: Foe in g.foes: if o != self and not o.dead and o.open <= 0 and o.pos().distance_to(p) < 0.9: o.stun(1.0); o.shove(sv, sv.length() * 0.6); o.m.flinch(sv.x, sv.z, 1.5); g.snd.play("fall", 0.7, p)
		sv = sv.lerp(Vector3.ZERO, minf(1, dt * 7))
	var near: bool = D < (Melee.CLOSE + 1.5 if brawl else Melee.CLOSE) and (vis or D < 3)
	var go: bool = not level and see > 0.2 and g.room == "" and not g.ways.busy() and near and (kind == "sabre" or g.fight.on() or D < 2.3)
	if not go and at.is_empty() and open <= 0 and held <= 0:
		if brawl: bt += dt; if bt > 0.9: brawl = false; m.duel = false; m.mv = {}; m.set_gun(k.w); st = "new"; cv = {}; cd = maxf(cd, 0.6)
		return brawl
	bt = 0
	if not brawl: brawl = true; aim = 0; pt = 0; rl = 0; m.rl = -1; m.release(); cv = {}; st = "new"; cd = randf_range(0.2, 0.8); m.sup = 0
	if m.weapon != way_of().w: m.set_gun(way_of().w); g.snd.play("cloth", 0.5, p)
	m.duel = true; m.look_on = true; m.look = P + Vector3.UP * 1.55; var v := Vector2(P.x - p.x, P.z - p.z); var L := maxf(0.01, v.length()); var u := v / L; var look_a := atan2(v.x, v.y)
	if held > 0 or open > 0 or hs > 0: sp = 0; if open > 0 and held <= 0 and m.daze <= 0: m.daze = 0.1
	if held > 0 or open > 0 or hs > 0: m.pose(dt, 0, 0); return true
	if at.size() > 0:
		var was: float = at.t; at.t += dt; var far: float = 1.45 if way_of().w == "sabre" else 1.05; var run := 0.0
		if at.t < at.hit - 0.10: m.face_to(look_a, dt, 9)
		if at.t > at.hit - 0.34 and at.t < at.hit and L > far: run = minf(6.8 if at.red else 5.2, (L - far) / 0.10); p = Town.walk(p, u.x * run, u.y * run, dt)
		p.y = Town.base(p.x, p.z); m.root.position = p; sp = lerpf(sp, minf(run, 1.6), minf(1, dt * 12)); m.mp = Melee.share(m.mv, at.t, at.hit, at.T); m.tw = lerpf(m.tw, 0, minf(1, dt * 9)); m.pose(dt, sp, 0)
		if was < at.hit and at.t >= at.hit: at.done = true; g.fight.meets(self)
		if at.size() > 0 and at.t >= at.T - (0.28 if at.two else 0.0):
			if at.two and L < 2.6: strike(false, true)
			else: at = {}; m.mv = {}; cd = randf_range(1.0, 2.3)
		return true
	# in the ring: each keeps his place, they drift round him and close the gaps
	var want := 2.45 + 0.35 * sin(g.now * 0.7 + hp0 * 5); var mvx := u * clampf((L - want) * 2.2, -1.7, 3.6) + Vector2(-u.y, u.x) * side * (0.55 if L < 4 else 0.0)
	for o: Foe in g.foes:
		if o == self or o.dead: continue
		var q := v2() - o.v2(); var e := q.length(); if e < 1.9 and e > 0.01: mvx += q / e * (1.9 - e) * 1.9; if e < 1.2 and randf() < dt: side *= -1
	sp = lerpf(sp, mvx.length(), minf(1, dt * 7)); var mv := sp > 0.25 and mvx.length() > 0.2
	if mv: var o := p; p = Town.walk(p, mvx.normalized().x * sp, mvx.normalized().y * sp, dt); if o.distance_to(p) < sp * dt * 0.3: side *= -1
	p.y = Town.base(p.x, p.z); m.root.position = p; var rv := m.steer(look_a, atan2(mvx.x, mvx.y), mv, dt, 9); m.pose(dt, sp if mv else 0.0, 0, 0, 0, rv)
	if cd < 0 and L < 3.5 and absf(P.y - p.y) < 1.4 and g.hop.is_empty() and g.fight.turn(self): strike(randf() < way_of().red)
	return true

func lose() -> void: lost = 0; sus = 0; see = 0; told = false; st = "new"; cv = {}; rush = false; push = false; back = false; lie = 0; aim = 0; gt = 0

func die(d: Vector3, heavy: bool) -> void:
	dead = true; at = {}; m.mv = {}; m.duel = false; m.fs = 0.0; m.mw = 0.0; m.fw = 0.0; m.dead = true; m.rl = -1; m.hush(); var y := m.root.rotation.y; var f := Vector3(sin(y), 0, cos(y)); var q := Vector3(d.x, 0, d.z).normalized().dot(f); var p := pos(); var rm := func(s: float): return Town.inside(p.x + f.x * s, p.z + f.z * s, 0.3)
	var L := ["shotb", "dief", "dief"] if q > 0.35 and rm.call(1.5) else ((["blown", "blown", "dieb"] if heavy else ["dieb", "dieb", "dead", "fall"]) if q < -0.2 and rm.call(-2.0) else ["dead", "fall"]); m.once(L.pick_random(), 0.1)
	if g.fear < 9: g.fear = 9

func step(dt: float) -> bool: Town.up = level; var a := _step(dt); Town.up = false; return a
func _step(dt: float) -> bool:
	var P: Vector3 = g.hero.root.position; var p := pos()
	if dead:
		dt0 += dt; m.pose(dt, 0, 0)
		for o: Node3D in [m.gun, m.lamp]:
			if o == null: continue
			var fy := Town.floor_at(o.position.x, o.position.z) + (0.03 if o == m.gun else 0.07)
			if o.position.y > fy + 0.002: gun_v += dt * 9.8; o.position.y = maxf(fy, o.position.y - gun_v * dt); if o.position.y <= fy + 0.002: o.rotation = Vector3(-atan(Town.slope(p.x, p.z)), randf() * 6, PI / 2); if o == m.gun: g.snd.play("drop", 0.6, p)
		if dt0 > (16 if robbed else 40): gone0 += dt; m.sunk = 1; m.root.position.y -= dt * 0.25
		return gone0 < 3
	var dx := P.x - p.x; var dz := P.z - p.z; var D := sqrt(dx * dx + dz * dz); var apart: bool = absf(P.y - p.y) > 3.0; if apart: D = maxf(D, 9.5) + 3
	lt -= dt; cd -= dt; gt -= dt; fl = maxf(0, fl - dt); shot = maxf(0, shot - dt)
	if lt < 0: lt = 0.22; vis = D < (75 if not apart or see > 0.2 else 22) and not g.ways.unseen(self) and Town.los(p + Vector3.UP * (1.6 - 0.68 * dk), P + Vector3.UP * (0.95 if g.crouch else 1.4))
	var hid: bool = (g.S.hid and not g.S.hold > 0) or g.ways.nest >= 0 or g.ways.aboard
	if paid > 0: paid -= dt; see = 0; sus = 0; if g.fear > 8.6: paid = 0
	if paid > 0: vis = false
	if inv_t > 0: inv_t -= dt
	if hid and see <= 0.2:   # they look him over; only haste, creeping or coming too close makes them wonder
		var q := 0.0
		if vis: q = 0.95 if D < (3.6 if g.S.got else 2.6) else (0.55 if g.hero.sp > 5 and D < 16 else (0.35 if g.crouch and D < 13 else 0.0))
		see = 0; sus = clampf(sus + (q * dt * g.goods.hush() if q > 0 else -dt * 0.22), 0, 1)
		if sus >= 1: sus = 0; see = 0.21; told = true; pt = 1.0 if k.w == "revolver" else 0.0; cd = maxf(cd, 1.2); squad.x = P.x; squad.z = P.z; squad.t = g.now; var v: Dictionary = g.snd.voice("w0", m, 1.0, "", p + Vector3.UP * 1.5); if g.say_t <= 0.5: g.say('"You! Stop! Papers!"', v.d + 0.6)
	elif hid and (not vis or (D > 8 and g.crowd.filter(func(c): return c.down == 0 and c.m.root.position.distance_squared_to(P) < 12).size() > 1)):
		lost += dt; if lost > 3.6: lose()
	elif (vis and D < 48) or (D < 9 and paid <= 0):
		if vis and not (g.S.hid and D > 8): lost = 0
		var w := see; see += dt
		if w <= 0.2 and see > 0.2 and not told and k.w == "revolver" and D > 7 and not g.foes.any(func(o): return o.pt > 0): pt = 1.25; cd = maxf(cd, 1.1); shout(0)
		if see > 0.2: told = true; if vis: squad.x = P.x; squad.z = P.z; squad.t = g.now
	var smart := see > 0.2 and kind != "sabre"
	if smart and level: st = "open"; cv = {}; ct = 9
	elif smart and not brawl: _mind(dt, D)
	if _brawl(dt, D): return true
	sup = maxf(0, sup - dt); pt = maxf(0, pt - dt)
	if rl > 0:
		rl += dt / (2.6 if k.w == "rifle" else 2.1); cd = maxf(cd, 0.7); m.rl = minf(1, rl); if rl >= 1: rl = 0; m.rl = -1; mag = 5 if k.w == "rifle" else 6
	m.sup = lerpf(m.sup, 1.0 if sup > 0 else 0.0, minf(1, dt * (14 if sup > 0 else 5))); m.pt = lerpf(m.pt, 1.0 if pt > 0.15 else 0.0, minf(1, dt * 9)); m.pt_at = P
	var t := Vector2(goal.x, goal.z); var fast := 1.0; var alert := see > 0.2; var me := v2()
	if kind == "sabre" and alert:   # waits behind something until Levon reloads, looks away or comes close, then runs in from side to side
		var fw: Vector3 = -g.cam.global_basis.z; var off := Vector2(fw.x, fw.z).angle_to(Vector2(-dx, -dz)); lie += dt; ct -= dt
		if not rush and (g.rel > 0 or absf(off) > 0.75 or D < 9 or lie > 5.5 or fl > 0): rush = true; shout(0, true)
		if not rush and cv.is_empty() and squad.gate <= 0 and ct < 0: squad.gate = 0.06; ct = 1.5; cv = Town.find(p, P, minf(D, 12), [], 7.0, false, 16.0)
		if not rush and not cv.is_empty(): t = Vector2(cv.x, cv.z)
		elif rush or lie > 1.2: rush = true; var w: float = sin(g.now * 2.6 + hp0 * 3) * minf(2.6, D * 0.22) if D > 5 else 0.0; t = Vector2(P.x - dz / D * w, P.z + dx / D * w)
		else: t = me
	elif smart and st != "open":
		if cv.is_empty(): t = me
		else: t = Vector2(cv.px, cv.pz) if st == "peek" else Vector2(cv.x, cv.z); fast = 1.7 if st == "go" else 1.0
	elif inv_t > 0 and not alert: t = Vector2(inv.x, inv.z); fast = 1.9
	elif gt < 0:
		gt = randf_range(2.4, 4.6)
		if Town.lane(P.x, P.z) or Town.lane(p.x, p.z): goal = (Town.around(p, 4) if vis and D < k.range else Town.around(P, minf(9, k.range * 0.5), 2)) if alert else Town.around(p, 5, 1)
		if alert and not Town.lane(P.x, P.z) and not Town.lane(p.x, p.z): var s := signf(p.z - P.z); s = -1.0 if s == 0 else s; var z := clampf(P.z + s * (k.range + randf_range(-4, 5) if vis else 6.0), Town.QUAY + 4, 8); z = clampf(z, p.z - 16, p.z + 16); goal = Vector3(clampf(P.x + randf_range(-8, 8), Town.cx(z) - Town.wid(z, -1) + 0.9, Town.cx(z) + Town.wid(z, 1) - 0.9), 0, z)
		elif not alert and not Town.lane(p.x, p.z): goal = Vector3(Town.cx(p.z) + randf_range(-2.5, 2.5), 0, clampf(p.z + randf_range(-3, 4), Town.QUAY + 4, 8))
		t = Vector2(goal.x, goal.z)
	var end := t; hopt -= dt
	if me.distance_to(t) > 1.0:
		if hopt < 0 or way == Vector2.INF or me.distance_to(way) < 0.4: hopt = randf_range(0.3, 0.45); way = Town.way(me, t)
		t = way
	var v := t - me; var gd := v.length(); var ge := me.distance_to(end); var stop := (1.25 if rush else 0.35) if kind == "sabre" else ((0.12 if st == "go" else 0.16) if smart and st != "open" else 0.4)
	var want: float = k.sp * (1.0 if alert else 0.4) * fast * (0.45 if sup > 0 and fast == 1 else 1.0) if ge > stop and not (sus > 0.25 and not alert) and fl <= 0 and aim <= 0 and pt <= 0.2 else 0.0; sp = lerpf(sp, want, minf(1, dt * 8))
	var mv := sp > 0.12 and gd > 0.05
	if mv:
		var o := p; p = Town.walk(p, v.x / gd * sp, v.y / gd * sp, dt); if o.distance_to(p) < sp * dt * 0.3: gt = minf(gt, 0.15)
	for o in g.foes:
		if o == self or o.dead: continue
		var a: Vector3 = p - o.pos(); a.y = 0; var q := a.length(); if q < 0.8 and q > 0: p = Town.walk(p, a.x / q * 1.4, a.z / q * 1.4, dt)
	p.y = Town.base(p.x, p.z); m.root.position = p; var look_a := atan2(dx, dz); var wy := atan2(v.x, v.y); var rv := 1
	if kind == "sabre": m.face_to(wy if mv else look_a, dt, 8)
	else: rv = m.steer(look_a if alert else (wy if mv else m.root.rotation.y + m.tw), wy, mv, dt, 8)
	m.look_on = alert or sus > 0.15 or inv_t > 0; m.look = P + Vector3.UP * 1.62 if inv_t <= 0 or alert else inv
	if sus > 0.25 and not alert: m.face_to(look_a, dt, 4)
	dk = lerpf(dk, (1.0 if cv.get("low", false) else 0.12) if smart and st == "hide" else (0.0 if smart and st == "peek" and cv.get("low", false) else (1.0 if (kind == "sabre" and cv.get("low", false) and not rush and sp < 0.4) or (sup > 0 and kind != "sabre") else (0.28 if rl > 0 and sp < 0.8 else (1.0 if sp < 0.6 and k.w == "rifle" and kneel and alert else 0.0)))), minf(1, dt * 7))
	if kind == "sabre":
		m.pose(dt, sp, 0)
		return true
	since += dt; m.bolt = 1 - since if k.w == "rifle" and since < 1 else 0.0; var up := alert and not kn and (vis or aim > 0) and pt <= 0 and not (sup > 0.15 and aim <= 0) and not (smart and (st == "hide" or st == "go"))
	m.pose(dt, sp, 1.0 if up else 0.0, atan2(P.y + 1.2 - p.y - 1.4, D), 1.0 if dk > 0.5 else 0.0, rv)
	if alert and vis and see > 0.9 and cd < 0 and not kn and not (g.fight.fighting() and randf() > dt * 0.35) and aim <= 0 and (st == "open" or (st == "peek" and Vector2(cv.px, cv.pz).distance_to(v2()) < 0.45 and dk < 0.4)) and g.foes.filter(func(q): return q.aim > 0).size() < (3 if g.foes.size() > 3 and not g.S.hold > 0 else 2): aim = 0.32 if st == "peek" and shot > 0 else 0.5
	if aim > 0:
		aim -= dt; if aim <= 0: _fire(P, D)
	return true

func _fire(P: Vector3, D: float) -> void:
	cd = randf_range(0.38, 0.65) * (2.6 if k.w == "rifle" else 1.0) if st == "peek" else randf_range(k.rate[0], k.rate[1]); sn -= 1; shot = 2; since = 0; mag -= 1; kneel = randf() < 0.5
	var mz := m.muzzle; var tg := P + Vector3.UP * (0.8 if g.crouch else 1.25); var c: float = clampf(0.80 - D * 0.012 - g.hero.sp * 0.055 - (0.15 if g.crouch else 0.0) - (0.45 if g.dash_t > -0.1 or g.hero.hop or g.roll_t > 0 else 0.0) + (0.12 if st == "peek" else 0.0), 0.05, 0.80) * (0.68 if g.S.hold > 0 else 1.0) * (1 - 0.11 * g.S.fails)
	if g.fight.fighting(): c *= 0.45; cd *= 2.2   # those who still shoot fear to hit their own
	var hit := vis and randf() < c; var by: Dictionary = g.stray(mz, tg, not hit)
	if not by.is_empty(): tg = by.at; hit = false
	elif not hit: tg += Vector3(randf_range(-1, 1), randf_range(-0.3, 1), randf_range(-1, 1))
	m.recoil(1); if mag <= 0 and rl <= 0 and not (smart_cover()): rl = 0.001
	if mag <= 0 and smart_cover(): sn = 0
	var d := (tg - mz).normalized(); g.fx.muzzle(mz, d); g.fear = 9; g.fx.tracer(mz, tg if hit or not by.is_empty() else tg + d * 8); g.snd.play("rifle" if k.w == "rifle" else "pistol", 1.6, mz, 1.0, 0.0, 3.2)
	if sh_now.is_empty() and randf() < 0.5: shout(0)
	if not by.is_empty(): g.civ_hit(by.c, d, tg)
	elif hit: g.hurt(k.dmg, pos()); g.fx.blood(tg, d, 6, 0.8)
	else: g.snd.play("whiz", 0.5); g.snd.play("stone", 0.4, tg, 1.0, 0.09)
func smart_cover() -> bool: return see > 0.2 and not cv.is_empty()
