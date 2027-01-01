class_name Watch extends Node
# Looks for what cannot be, in every frame of a running game: people through people, walls, things, doors, the tram; feet under the
# stones or in the air; a weapon stuck in a wall. Collects how often, how deep, and where, and prints the worst.
var g: Node
var bad := {}
var frames := 0
var was := {}
var why := OS.get_cmdline_user_args().has("why")   # with "why" every finding is explained
func _why(t: String) -> void: if why: print(t)
func hit(k: String, deep: float, at: Vector3, who: String) -> void:
	if not bad.has(k): bad[k] = {"n": 0, "deep": 0.0, "where": ""}
	var b: Dictionary = bad[k]; b.n += 1; if deep > b.deep: b.deep = deep; b.where = "%s at %.1f, %.1f" % [who, at.x, at.z]
func all() -> Array:
	var L: Array = [[g.hero, "Levon", false]]; for f in g.foes: if not f.dead: L.append([f.m, f.m.name, false])
	for c in g.crowd: if c.down == 0: L.append([c.m, c.m.name, false])
	for c in g.sits: L.append([c.m, c.m.name, true])
	for n in g.npcs: L.append([n.m, n.m.name, false])
	if g.keeper: L.append([g.keeper, g.keeper.name, false])
	for q in g.guests: L.append([q, q.name, true])
	return L
func look() -> void:
	if not g.mode in ["play", "talk"]: return
	frames += 1; var L := all(); var bone := func(m: Man, b: String) -> Vector3: return m.body.where(b)
	for i in L.size():
		var m: Man = L[i][0]; if not m.root.visible or m.lod: continue
		var p: Vector3 = m.root.global_position; var c: Vector3 = bone.call(m, "Hips")
		for j in range(i + 1, L.size()):
			var o: Man = L[j][0]; if not o.root.visible or (L[i][2] and L[j][2]): continue
			var d: Vector3 = o.root.global_position - p; if absf(d.y) > 1.5: continue
			d.y = 0; if d.length() < 0.42: hit("person through person", 0.42 - d.length(), p, L[i][1] + " / " + L[j][1])
		# legs that walk or run while the body stays where it is
		var u: Dictionary = was.get(m, {"p": p, "t": 0.0, "d": 0.0}); u.t += get_process_delta_time(); u.d += Vector2(p.x - u.p.x, p.z - u.p.z).length(); u.p = p; was[m] = u
		if u.t > 0.4: if m.cur in ["walk", "walkw", "run"] and m.busy == "" and m.idle < 0.4 and m.an.speed_scale > 0.3 and u.d / u.t < 0.3 and g.slow > 0.95: _why("SPOT %s cur %s sp %.2f idle %.2f ss %.2f moved %.2f/%.2f mode %s conv %s busy %s deck %s vel %.2f now %.1f" % [m.name, m.cur, m.sp, m.idle, m.an.speed_scale, u.d, u.t, g.mode, not g.conv.is_empty(), m.busy, m.deck, m.vel.length(), g.now]); hit("walks on the spot: " + ("police" if g.foes.any(func(f): return f.m == m) else ("Levon" if m == g.hero else "people")), 0.3 - u.d / u.t, p, L[i][1] + " " + m.cur)
		if u.t > 0.4: u.t = 0.0; u.d = 0.0
		if L[i][2]: continue
		if m == g.hero and g.ways.busy(): continue   # on a ladder, in the hay, on the tram
		Town.up = p.x < 400 and p.y > Town.gh(p.z) + 5
		if not m.hop:
			for o: Town.Ob in Town.near(p.x, p.z):
				if o.up != Town.up: continue
				if o.y0 > p.y + 1.6 or o.y1 < p.y + 0.25: continue
				var q := minf(o.hx - absf(p.x - o.x), o.hz - absf(p.z - o.z)) if o.r <= 0 else o.r - Vector2(p.x - o.x, p.z - o.z).length()
				if q > -0.12: hit("person in a thing" if o != g.city.tram_ob else "person in the tram", q + 0.12, p, L[i][1])
			if not Town.inside(p.x, p.z, 0.1) and not L[i][1] in ["door"] and not g.npcs.any(func(n): return n.m == m): hit("person in a wall", 0.1, p, L[i][1])
			for s in ["Left", "Right"]:
				var f: Vector3 = bone.call(m, s + "Foot"); var h := f.y - (Town.floor_at(f.x, f.z) if f.x < 400 else Town.gh(5)); if h < 0.02: hit("foot under the stones", 0.02 - h, f, L[i][1])
			# from 2.4 m/s he jogs, and in a jog both feet do leave the ground
			var lo: float = minf(bone.call(m, "LeftFoot").y, bone.call(m, "RightFoot").y) - (Town.floor_at(c.x, c.z) if c.x < 400 else Town.gh(5)); if lo > 0.32 and m.sp < 2.4: _why("AIR %s cur %s sp %.2f lo %.2f deck %s run %s pt %.1f knock %.1f a %.1f cq %.1f vel %.2f slope %.2f" % [m.name, m.cur, m.sp, lo, m.deck, m.busy, m.pt, m.knock, m.a, m.cq, m.vel.length(), Town.slope(p.x, p.z)]); hit("both feet in the air", lo - 0.32, p, L[i][1])
		Town.up = false
		for w in 9:   # the door leaf as a flat box, against head, chest, hips, hands
			var n: Node3D = g.city.g["door%d" % w]; if absf(n.global_position.x - p.x) > 2.5 or absf(n.global_position.z - p.z) > 2.5: continue
			var box: AABB = g.city.leaf_box(w); for b in ["Hips", "Spine01", "Head", "LeftHand", "RightHand", "LeftLeg", "RightLeg"]:
				var q: Vector3 = n.global_transform.affine_inverse() * bone.call(m, b); var r := 0.12 if b in ["Hips", "Spine01", "Head"] else 0.05; if box.grow(r).has_point(q): if why and frames % 40 == 0: print("DOOR %d %s %s at %s rot %.2f ajar %s open %.1f mode %s now %.1f npcs %d crowd %s hero %s others %s" % [w, L[i][1], b, p, n.rotation.y, g.ajar, g.city.doors.get(w, 0), g.mode, g.now, g.npcs.size(), g.crowd.any(func(c): return c.m == m), g.hero.root.position, L.filter(func(z): return z[0] != m and z[0].root.global_position.distance_to(p) < 1.5).map(func(z): return [z[1], z[0].root.global_position])])
				if box.grow(r).has_point(q): _why("DOOR %d %s %s at %s rot %.2f ajar %s open %.1f mode %s now %.1f npcs %d crowd %s conv %s hero %s slow %.2f" % [w, L[i][1], b, p, n.rotation.y, g.ajar, g.city.doors.get(w, 0), g.mode, g.now, g.npcs.size(), g.crowd.any(func(c): return c.m == m and c.down == 0), not g.conv.is_empty(), g.hero.root.position, g.slow]); hit("door through a person", 0.1, p, L[i][1] + " " + b)
	if g.hero.gun and g.hero.root.visible and g.hero.a > 0.5: _gun()
	var cp: Vector3 = g.cam.global_position; for q in L: var m: Man = q[0]; if m != g.hero and m.root.visible and m.root.global_position.distance_to(cp) < 2.0 and Vector2(cp.x - m.root.global_position.x, cp.z - m.root.global_position.z).length() < 0.25 and cp.y < m.root.global_position.y + 1.8: hit("camera in a person", 0.1, cp, q[1])
# how far the point is from the nearest free air: 0 when only the line to it grazes a corner
func _depth(m: Vector3) -> float:
	var q := PhysicsPointQueryParameters3D.new(); q.position = m
	if Town.space.intersect_point(q, 1).is_empty(): return 0.0
	for r in 40:
		for k in 16: q.position = m + Vector3(cos(k * PI / 8), 0, sin(k * PI / 8)) * (r + 1) * 0.02; if Town.space.intersect_point(q, 1).is_empty(): return (r + 1) * 0.02
	return 0.8
# how deep the muzzle is in a wall
func _gun() -> void:
	var o: Vector3 = g.hero.root.position + Vector3.UP * 1.4; var m: Vector3 = g.hero.muzzle; var h := Town.ray(o, m)
	if h.is_empty(): return
	var deep := _depth(m); hit("weapon in a wall", deep, g.hero.root.position, "Levon %s, raised %.1f, near %s" % [g.S.w, g.hero.a, g.near_wall])
	if OS.get_cmdline_user_args().has("guns"): print("GUN deep %.2f %s a %.2f near %s aim_t %.1f cd %.2f sp %.1f reach %.2f side %.2f up %.2f at %s n %s" % [deep, g.S.w, g.hero.a, g.near_wall, g.aim_t, g.cd, g.hero.sp, Vector2(m.x - o.x, m.z - o.z).length(), (m - o).dot(g.look_dir().cross(Vector3.UP)), m.y - o.y, o, h.normal])
func tell() -> void:
	print("WATCH ", frames, " frames"); for k in bad: print("WATCH %-24s %5d times, worst %.2f m: %s" % [k, bad[k].n, bad[k].deep, bad[k].where])
