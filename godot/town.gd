class_name Town
# The plan of the city: where one can stand and walk, what stands in the way, the paths through the lanes, places to hide.
# Facing -z is south, towards the quay. Same rules as city.js and cover.js of the browser game.

const Z0 := 14.0
const QUAY := -396.0
static var d: Dictionary          # game.json
static var space: PhysicsDirectSpaceState3D
static var cells := {}            # things that stand in the way, by 6 m squares
static var lanes: Array = []
static var astar := AStar2D.new()
static var room_h := 3.0
static var ob: Array = []
# the flat roofs of the Armenian quarter are a second ground; whoever is up there sets this for as long as his own step lasts
static var up := false
static var roofs: Array = []
const ROOF := 8.92

class Ob:
	var x := 0.0
	var z := 0.0
	var r := 0.0
	var hx := 0.0
	var hz := 0.0
	var y0 := 0.0
	var y1 := 0.0
	var up := false

static func ready(j: Dictionary) -> void:
	d = j; lanes = j.lanes; cells = {}; ob = []; astar = AStar2D.new()
	for o in j.obst: var q := add(o.x, o.z, o.r, o.hx, o.hz, o.y0, o.y1); q.up = o.up == 1
	roofs = []; for q in j.roofs: roofs.append({"d": "roof", "x0": q.x0, "x1": q.x1, "z0": q.z0, "z1": q.z1, "thin": q.x1 - q.x0 < 4 or q.z1 - q.z0 < 4})
	for q in j.kemer: roofs.append({"d": "roof", "x0": q[0] - 3.7, "x1": q[0] + 3.7, "z0": q[1] - 2.7, "z1": q[1] + 2.7, "thin": true})
	for q in j.planks: var a := 4.1 if q[2] == 0 else 0.86; var b := 0.86 if q[2] == 0 else 4.1; roofs.append({"d": "roof", "x0": q[0] - a, "x1": q[0] + a, "z0": q[1] - b, "z1": q[1] + b, "thin": true, "plank": true})
	for i in j.nav.size(): astar.add_point(i, Vector2(j.nav[i][0], j.nav[i][1]))
	for i in range(0, j.edges.size(), 2): astar.connect_points(int(j.edges[i]), int(j.edges[i + 1]))

static func add(x: float, z: float, r: float, hx: float, hz: float, y0: float, y1: float) -> Ob:
	var o := Ob.new(); o.x = x; o.z = z; o.r = r; o.hx = hx if r == 0 else r; o.hz = hz if r == 0 else r; o.y0 = y0; o.y1 = y1; ob.append(o); put(o); return o

static func put(o: Ob) -> void:
	for i in range(floori((o.x - o.hx - 1) / 6), floori((o.x + o.hx + 1) / 6) + 1):
		for k in range(floori((o.z - o.hz - 1) / 6), floori((o.z + o.hz + 1) / 6) + 1):
			var c := Vector2i(i, k)
			if not cells.has(c): cells[c] = []
			cells[c].append(o)

static func near(x: float, z: float) -> Array: return cells.get(Vector2i(floori(x / 6), floori(z / 6)), [])

static func _key(k: Array, z: float, smooth: bool) -> float:
	if z >= k[0][0]: return k[0][1]
	for i in range(1, k.size()):
		if z >= k[i][0]:
			var a: float = k[i - 1][0]; var t: float = (z - a) / (k[i][0] - a)
			if smooth: t = t * t * (3 - 2 * t)
			return lerpf(k[i - 1][1], k[i][1], t)
	return k[-1][1]

const CX := [[-55.0, 0.0], [-86.0, -7.0], [-126.0, -7.0], [-155.0, 0.0], [-246.0, 0.0], [-275.0, 9.0], [-312.0, 0.0]]
const GH := [[0.0, 30.0], [-170.0, 28.0], [-228.0, 26.0], [-262.0, 15.0], [-326.0, 2.2], [-340.0, 1.8]]
static func cx(z: float) -> float: return _key(CX, z, true)
static func gh(z: float) -> float: return _key(GH, z, false)
static func wid(z: float, s: float) -> float:
	if z > -90: return 7.0
	if z > -122: return 20.4 if s > 0 else 7.0
	if z > -178: return 6.0
	if z > -228: return 22.0
	if z > -328: return 4.6
	return 48.0

static func _paved(z: float) -> bool: return (z < 20 and z > -90) or (z < -122 and z > -178)
static func _kerb(x: float, z: float) -> float:
	if not _paved(z): return 0.0
	var q := x - cx(z); return absf(q) - (wid(z, 1.0 if q >= 0 else -1.0) - 1.84)
# where a sole really lands: pavements, and the raised treads of the stepped streets
static func floor_at(x: float, z: float) -> float:
	var y := gh(z)
	if up: return y + ROOF
	if (x < -17 and x > -22 and z < -229.2 and z > -317) or (z < -229.7 and z > -325.8 and absf(x - cx(z)) < 4.8):
		var c := roundf(z); return maxf(y, gh(c) + 0.08) if absf(z - c) < 0.21 else y
	var e := _kerb(x, z); return y + 0.14 if e > 0 and e < 2.05 else y
static func base(x: float, z: float) -> float:
	if up: return gh(z) + ROOF
	if not _paved(z): return gh(z)
	var e := _kerb(x, z)
	if e <= -0.3: return gh(z)
	return gh(z) + 0.14 * minf(1.0, (e + 0.3) / 0.45) * clampf((2.35 - e) / 0.45, 0.0, 1.0)
static func slope(_x: float, z: float) -> float: return (gh(z + 0.35) - gh(z - 0.35)) / 0.7
static func on(x: float, z: float) -> Vector3: return Vector3(x, base(x, z), z)

static func lane(x: float, z: float, r := 0.0) -> Variant:
	for L in (roofs if up else lanes):
		if x > L.x0 + r and x < L.x1 - r and z > L.z0 + r and z < L.z1 - r: return L
	return null

static func inside(x: float, z: float, r := 0.4) -> bool:
	if up: return lane(x, z, r) != null
	if z > Z0 - 1 or z < QUAY + 1: return false
	if absf(x) < 60:
		var q := x - cx(z)
		if q < wid(z, 1) - r and q > -wid(z, -1) + r: return true
	return lane(x, z, r) != null

static func push(p: Vector3, r := 0.38) -> Vector3:
	for o: Ob in near(p.x, p.z):
		if o.up != up: continue
		var dx := p.x - o.x; var dz := p.z - o.z
		if o.r > 0:
			var q := sqrt(dx * dx + dz * dz); var m := o.r + r
			if q < m and q > 0: p.x = o.x + dx / q * m; p.z = o.z + dz / q * m
		else:
			var ax := o.hx + r - absf(dx); var az := o.hz + r - absf(dz)
			if ax > 0 and az > 0:
				if ax < az: p.x += ax if dx >= 0 else -ax
				else: p.z += az if dz >= 0 else -az
	return p

static func _clampx(x: float, z: float) -> float: return clampf(x, cx(z) - wid(z, -1) + 0.41, cx(z) + wid(z, 1) - 0.41)

static func walk(p: Vector3, vx: float, vz: float, dt: float) -> Vector3:
	var o := p; var nx := p.x + vx * dt; var nz := p.z + vz * dt
	# too close to a wall already, in a gap beside a stall: smaller margins, so that he can walk out
	var m := 0.4 if inside(o.x, o.z, 0.4) else (0.36 if inside(o.x, o.z, 0.36) else 0.2)
	if inside(nx, nz, m): p.x = nx; p.z = nz
	elif inside(p.x, nz, m): p.z = nz
	else:
		var c := _clampx(p.x, nz)
		if lane(p.x, p.z) == null and absf(c - p.x) < 0.5 and inside(c, nz): p.x = c; p.z = nz
		elif inside(nx, p.z, m): p.x = nx
	p = push(p)
	if m < 0.3 and inside(p.x, p.z, 0.2): p.y = base(p.x, p.z); return p
	if up:
		if not inside(p.x, p.z, 0.36): p = o
		p.y = base(p.x, p.z); return p
	if not inside(p.x, p.z, 0.36):
		if lane(o.x, o.z) != null or lane(p.x, p.z) != null: p.x = o.x; p.z = o.z
		else: p.x = _clampx(p.x, p.z)
	p.y = base(p.x, p.z); return p

static func is_free(x: float, z: float, m := 0.36) -> bool:
	if not inside(x, z, 0.42): return false
	for o: Ob in near(x, z):
		if o.up != up: continue
		var dx := absf(x - o.x); var dz := absf(z - o.z)
		if (sqrt(dx * dx + dz * dz) < o.r + m) if o.r > 0 else (dx < o.hx + m and dz < o.hz + m): return false
	return true

# can one walk straight from a to b, as far as walls go
static func clear(a: Vector2, b: Vector2, r := 0.34) -> bool:
	var n := ceili(a.distance_to(b) / 0.8)
	for i in range(1, n):
		var q := a.lerp(b, float(i) / n)
		if not inside(q.x, q.y, r): return false
	return true

# the next point to walk to on the way from p to t
static func route(p: Vector2, t: Vector2) -> Vector2:
	if up or clear(p, t): return t
	var a := astar.get_closest_point(p); var b := astar.get_closest_point(t)
	if a < 0 or b < 0: return t
	var L := astar.get_point_path(a, b)
	if L.is_empty(): return t
	var q := L[0]
	for i in range(1, mini(L.size(), 8)):
		if not clear(p, L[i]): break
		q = L[i]
	return q if p.distance_to(q) > 0.5 else (L[1] if L.size() > 1 else t)

# round the nearest corner of whatever stands on the way
static func way(p: Vector2, t: Vector2) -> Vector2:
	var L := p.distance_to(t)
	if L < 0.6: return t
	var u := (t - p) / L; var hit: Ob = null; var ht := L; var seen := {}
	for s in range(0, ceili(minf(L, 18.0) / 3.0) + 1):
		var c := p + u * minf(L, s * 3.0)
		for o: Ob in near(c.x, c.y):
			if seen.has(o) or o.up != up: continue
			seen[o] = 1
			var hx := o.hx + 0.4; var hz := o.hz + 0.4
			if absf(p.x - o.x) < hx - 0.03 and absf(p.y - o.z) < hz - 0.03 or absf(t.x - o.x) < hx and absf(t.y - o.z) < hz: continue
			var t0 := 0.0; var t1 := ht
			for q in 2:
				var a := p.x - o.x if q == 0 else p.y - o.z; var v := u.x if q == 0 else u.y; var h := hx if q == 0 else hz
				if absf(v) < 1e-5:
					if absf(a) >= h: t1 = -1.0
					continue
				var e := (-h - a) / v; var f := (h - a) / v
				t0 = maxf(t0, minf(e, f)); t1 = minf(t1, maxf(e, f))
			if t0 < t1 and t0 < ht: ht = t0; hit = o
	if hit == null: return t
	var best := t; var bs := 1e9
	for sx: float in [-1.0, 1.0]:
		for sz: float in [-1.0, 1.0]:
			var c := Vector2(hit.x + sx * (hit.hx + 0.55), hit.z + sz * (hit.hz + 0.55))
			if c.distance_to(p) < 0.3 or not is_free(c.x, c.y, 0.3): continue
			var s := c.distance_to(p) + c.distance_to(t)
			if s < bs: bs = s; best = c
	return best

static func around(c: Vector3, r: float, mn := 0.0) -> Vector3:
	for i in 9:
		var a := randf() * TAU; var q := mn + randf() * (r - mn); var x := c.x + sin(a) * q; var z := c.z + cos(a) * q
		if is_free(x, z, 0.4) and clear(Vector2(c.x, c.z), Vector2(x, z)): return on(x, z)
	return c

# ---------- lines of sight and bullets: the physics engine holds a box for every wall and thing
static var _q := PhysicsRayQueryParameters3D.new()
static func ray(a: Vector3, b: Vector3) -> Dictionary: _q.from = a; _q.to = b; return space.intersect_ray(_q)
static func cast(o: Vector3, dir: Vector3, mx: float) -> float:
	var h := ray(o, o + dir * mx); return mx if h.is_empty() else o.distance_to(h.position)
static func los(a: Vector3, b: Vector3) -> bool: return ray(a, b).is_empty()

static func body(root: Node3D) -> void:
	var sb := StaticBody3D.new(); root.add_child(sb)
	for o: Ob in ob:
		var c := CollisionShape3D.new(); var h := o.y1 - o.y0
		if o.r > 0: var s := CylinderShape3D.new(); s.radius = o.r; s.height = h; c.shape = s
		else: var s := BoxShape3D.new(); s.size = Vector3(o.hx * 2, h, o.hz * 2); c.shape = s
		c.position = Vector3(o.x, (o.y0 + o.y1) / 2, o.z); sb.add_child(c)
	# walls: every half metre that is not street but touches the street, joined into long boxes
	var S := 0.5; var X0 := -216.0; var nx := 1000; var nz := int((Z0 - QUAY) / S) + 4
	var g := PackedByteArray(); g.resize(nx * nz)
	for k in nz:
		var z := Z0 + 1 - (k + 0.5) * S
		if z > Z0 - 1 or z < QUAY + 1: continue
		var c := cx(z)
		for i in range(maxi(0, floori((c - wid(z, -1) - X0) / S + 0.5)), mini(nx, floori((c + wid(z, 1) - X0) / S + 0.5))): g[k * nx + i] = 1
		for L in lanes:
			if L.x0 < 400 and z > L.z0 and z < L.z1:
				for i in range(maxi(0, floori((L.x0 - X0) / S + 0.5)), mini(nx, floori((L.x1 - X0) / S + 0.5))): g[k * nx + i] = 1
	for i in nx:
		var st := -1
		for k in nz + 1:
			var w := false
			if k < nz and g[k * nx + i] == 0 and Z0 + 1 - (k + 0.5) * S > QUAY + 1:
				w = (i > 0 and g[k * nx + i - 1] == 1) or (i < nx - 1 and g[k * nx + i + 1] == 1) or (k > 0 and g[(k - 1) * nx + i] == 1) or (k < nz - 1 and g[(k + 1) * nx + i] == 1)
			if w and st < 0: st = k
			if st >= 0 and (not w or k - st >= 20):
				var za := Z0 + 1 - st * S; var zb := Z0 + 1 - k * S; var y := gh(zb); var y2 := gh(za) + 16; var wx := X0 + (i + 0.5) * S
				if wx > 28: for q in roofs: if wx > q.x0 - 0.9 and wx < q.x1 + 0.9 and za > q.z0 - 0.9 and zb < q.z1 + 0.9: y2 = gh(za) + (ROOF - 0.1 if not q.thin else 3.0); break
				_box(sb, Vector3(X0 + (i + 0.5) * S, (y - 3 + y2) / 2, (za + zb) / 2), Vector3(S, y2 - y + 3, za - zb)); st = k if w else -1
	for q in roofs:   # the roofs themselves, in lengths that follow the slope
		var z: float = q.z0; var w: float = 0.4 if q.has("plank") else 0.0
		while z < q.z1: var e := minf(z + 6, q.z1); var h := 0.3 if q.thin else 5.4; _box(sb, Vector3((q.x0 + q.x1) / 2, gh((z + e) / 2) + ROOF - h / 2, (z + e) / 2), Vector3(maxf(0.6, q.x1 - q.x0 - (w if q.x1 - q.x0 < 3 else 0.0)), h, e - z)); z = e
	# the ground, in strips that follow the slope
	for k in range(1, GH.size()):
		var a: Array = GH[k - 1]; var b: Array = GH[k]; var q := ConvexPolygonShape3D.new(); var P := PackedVector3Array()
		for x: float in [-230.0, 295.0]:
			for e in [a, b]: P.append(Vector3(x, e[1], e[0] if e[0] < 0 else 20.0)); P.append(Vector3(x, e[1] - 2.0, e[0] if e[0] < 0 else 20.0))
		q.points = P; var c := CollisionShape3D.new(); c.shape = q; sb.add_child(c)
	_box(sb, Vector3(0, 0.8, (QUAY - 340) / 2), Vector3(120, 2, -QUAY - 340)); _box(sb, Vector3(0, -1.0, -700), Vector3(900, 2, 610))
	for k in d.rx:
		var x: float = d.rx[k]; var r: Dictionary = d.rooms[k]; var y := gh(5); var z: float = d.rz
		for e in [[x - r.w / 2 - 0.5, z - r.d / 2, 1.0, r.d + 2], [x + r.w / 2 + 0.5, z - r.d / 2, 1.0, r.d + 2], [x, z + 0.5, r.w, 1.0], [x, z - r.d - 0.5, r.w, 1.0]]: _box(sb, Vector3(e[0], y + r.h / 2, e[1]), Vector3(e[2], r.h, e[3]))
		_box(sb, Vector3(x, y - 0.5, z - r.d / 2), Vector3(r.w, 1, r.d)); _box(sb, Vector3(x, y + r.h + 0.35, z - r.d / 2), Vector3(r.w, 1, r.d))

static func _box(sb: Node3D, p: Vector3, s: Vector3) -> void:
	var c := CollisionShape3D.new(); var b := BoxShape3D.new(); b.size = s; c.shape = b; c.position = p; sb.add_child(c)

# ---------- where to hide: behind crates, carts, walls and pillars from which a man can shoot and get down again
static func open(x: float, h: float, z: float, t: Vector3, th := 1.25) -> bool: return los(Vector3(x, base(x, z) + h, z), Vector3(t.x, base(t.x, t.z) + th, t.z))
static func safe(c: Dictionary, t: Vector3) -> bool:
	var a := Vector3(c.x, base(c.x, c.z) + (0.8 if c.low else 1.3), c.z); var h := ray(a, Vector3(t.x, base(t.x, t.z) + 1.25, t.z))
	return not h.is_empty() and a.distance_to(h.position) < 2.8

static func find(p: Vector3, t: Vector3, want := 14.0, avoid: Array = [], nearest := 5.0, side := false, mx := 24.0) -> Dictionary:
	var best := {}; var bs := 1e9
	for o: Ob in ob:
		if o.up or o.r > 3 or o.y1 - o.y0 > 30 or absf(o.x - p.x) > mx + o.hx or absf(o.z - p.z) > mx + o.hz: continue
		var h := o.y1 - base(o.x, o.z)
		if h < 0.72: continue
		var C: Array[Vector2] = []; var m := 0.52
		if o.r > 0: var v := Vector2(o.x - t.x, o.z - t.z).normalized() * (o.r + m); C.append(Vector2(o.x, o.z) + v)
		else:
			var az := o.z if o.hz < 1.1 else clampf(p.z, o.z - o.hz + 0.35, o.z + o.hz - 0.35); var ax := o.x if o.hx < 1.1 else clampf(p.x, o.x - o.hx + 0.35, o.x + o.hx - 0.35)
			if t.x > o.x + o.hx: C.append(Vector2(o.x - o.hx - m, az))
			if t.x < o.x - o.hx: C.append(Vector2(o.x + o.hx + m, az))
			if t.z > o.z + o.hz: C.append(Vector2(ax, o.z - o.hz - m))
			if t.z < o.z - o.hz: C.append(Vector2(ax, o.z + o.hz + m))
		for q in C:
			var D := q.distance_to(Vector2(t.x, t.z)); var go := q.distance_to(Vector2(p.x, p.z))
			if D < nearest or go > mx: continue
			var s := go * 0.9 + absf(D - want) * 1.05 + randf() * 2.5
			if side: s -= minf(1.2, absf(angle_difference(atan2(p.x - t.x, p.z - t.z), atan2(q.x - t.x, q.y - t.z)))) * 9
			if s >= bs or avoid.any(func(v): return absf(v.x - q.x) + absf(v.z - q.y) < 1.8) or not is_free(q.x, q.y): continue
			var c := {"x": q.x, "z": q.y, "low": h < 1.5}
			if not safe(c, t): continue
			var k := Vector2.INF
			if c.low and open(q.x, 1.6, q.y, t): k = q
			else:
				var u := (Vector2(t.x, t.z) - q) / D; var e := 1.0 if randf() < 0.5 else -1.0
				for i in 8:
					var r := 0.7 + 0.4 * (i >> 1); var v := q + Vector2(-u.y, u.x) * e * r * (1.0 if i % 2 == 0 else -1.0)
					if is_free(v.x, v.y, 0.3) and open(v.x, 1.55, v.y, t): k = v; break
			if k == Vector2.INF: continue
			bs = s; c.px = k.x; c.pz = k.y; best = c
	return best
