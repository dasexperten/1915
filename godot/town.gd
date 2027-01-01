class_name Town
# The plan of the city: where one can stand and walk, what stands in the way, the paths through the lanes, places to hide.
# Facing -z is south, towards the quay. Same rules as city.js and cover.js of the browser game.

const Z0 := 14.0
const QUAY := -396.0
static var d: Dictionary          # game.json
static var space: PhysicsDirectSpaceState3D
static var cells := {}            # things that stand in the way, by 6 m squares
static var lanes: Array = []
static var astar := AStar2D.new()   # marks in the middle of the streets; only the check that walks along every street needs them
static var grid := AStarGrid2D.new()   # the streets in squares of half a metre, closed where nobody can stand
const SQ := 0.5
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
	var still := false   # is on the map of squares

static func ready(j: Dictionary) -> void:
	d = j; lanes = j.lanes; cells = {}; ob = []; astar = AStar2D.new()
	for o in j.obst: var q := add(o.x, o.z, o.r, o.hx, o.hz, o.y0, o.y1); q.up = o.up == 1
	roofs = []; for q in j.roofs: roofs.append({"d": "roof", "x0": q.x0, "x1": q.x1, "z0": q.z0, "z1": q.z1, "thin": q.x1 - q.x0 < 4 or q.z1 - q.z0 < 4})
	for q in j.kemer: roofs.append({"d": "roof", "x0": q[0] - 3.7, "x1": q[0] + 3.7, "z0": q[1] - 2.7, "z1": q[1] + 2.7, "thin": true})
	for q in j.planks: var a := 4.1 if q[2] == 0 else 0.86; var b := 0.86 if q[2] == 0 else 4.1; roofs.append({"d": "roof", "x0": q[0] - a, "x1": q[0] + a, "z0": q[1] - b, "z1": q[1] + b, "thin": true, "plank": true})
	_map()
	for i in j.nav.size(): astar.add_point(i, _free_near(Vector2(j.nav[i][0], j.nav[i][1])))
	for i in j.nav.size(): var q := astar.get_point_position(i); if q.x < 330 and not is_free(q.x, q.y, 0.36): astar.set_point_disabled(i)   # deep in a building: nobody is sent there
	for i in range(0, j.edges.size(), 2): astar.connect_points(int(j.edges[i]), int(j.edges[i + 1]))

static func add(x: float, z: float, r: float, hx: float, hz: float, y0: float, y1: float) -> Ob:
	var o := Ob.new(); o.x = x; o.z = z; o.r = r; o.hx = hx if r == 0 else r; o.hz = hz if r == 0 else r; o.y0 = y0; o.y1 = y1; ob.append(o); put(o); return o

static func _sq(x: float, z: float) -> Vector2i: return Vector2i(floori(x / SQ), floori(z / SQ))
# all squares whose middle lies in the box
static func _fill(x0: float, x1: float, z0: float, z1: float, shut: bool) -> void:
	var a := Vector2i(ceili(x0 / SQ - 0.5), ceili(z0 / SQ - 0.5)); var b := Vector2i(floori(x1 / SQ - 0.5) + 1, floori(z1 / SQ - 0.5) + 1)
	var q := Rect2i(a, b - a) if b.x > a.x and b.y > a.y else Rect2i(); q = q.intersection(grid.region)
	if q.has_area(): grid.fill_solid_region(q, shut)
static func _meet(x0: float, x1: float, z0: float, z1: float) -> void:
	if x0 > x1 or z0 > z1: return
	var a := _some(x0, x1); var b := _some(z0, z1); var q := Rect2i(a.x, b.x, a.y - a.x + 1, b.y - b.x + 1).intersection(grid.region)
	if q.has_area(): grid.fill_solid_region(q, false)
# first and last square whose middle lies between a and b; when there is none, those it touches
static func _some(a: float, b: float) -> Vector2i:
	var i := ceili(a / SQ - 0.5); var j := floori(b / SQ - 0.5)
	if i <= j: return Vector2i(i, j)
	i = floori((a + 0.02) / SQ); return Vector2i(i, maxi(i, floori((b - 0.02) / SQ)))
static func _map() -> void:
	var x0 := -60.0; var x1 := 60.0; var z0 := QUAY; var z1 := Z0
	for L in lanes: if L.x0 < 330: x0 = minf(x0, L.x0); x1 = maxf(x1, L.x1); z0 = minf(z0, L.z0); z1 = maxf(z1, L.z1)
	grid = AStarGrid2D.new(); grid.region = Rect2i(_sq(x0, z0), _sq(x1, z1) - _sq(x0, z0) + Vector2i.ONE); grid.cell_size = Vector2(SQ, SQ); grid.offset = Vector2(SQ, SQ) / 2
	grid.diagonal_mode = AStarGrid2D.DIAGONAL_MODE_ONLY_IF_NO_OBSTACLES; grid.default_compute_heuristic = AStarGrid2D.HEURISTIC_OCTILE; grid.default_estimate_heuristic = AStarGrid2D.HEURISTIC_OCTILE
	grid.update(); grid.fill_solid_region(grid.region, true); var r := 0.4
	for L in lanes: if L.x0 < 330: _fill(L.x0 + r, L.x1 - r, L.z0 + r, L.z1 - r, false)
	for k in range(floori(QUAY / SQ), floori(Z0 / SQ)):
		var z := (k + 0.5) * SQ
		if z < Z0 - 1 and z > QUAY + 1: _fill(cx(z) - wid(z, -1) + r, cx(z) + wid(z, 1) - r, z - 0.1, z + 0.1, false)
	# where two streets meet the opening can be narrower than a square: then open the squares it touches
	for i in lanes.size():
		var A: Dictionary = lanes[i]
		if A.x0 >= 330: continue
		for k in range(i + 1, lanes.size()): var B: Dictionary = lanes[k]; _meet(maxf(A.x0, B.x0) + r, minf(A.x1, B.x1) - r, maxf(A.z0, B.z0) + r, minf(A.z1, B.z1) - r)
		if A.x0 < 60 and A.x1 > -60:
			for k in range(floori(maxf(A.z0 + r, QUAY + 1) / SQ), floori(minf(A.z1 - r, Z0 - 1) / SQ) + 1): var z := (k + 0.5) * SQ; _meet(maxf(A.x0, cx(z) - wid(z, -1)) + r, minf(A.x1, cx(z) + wid(z, 1)) - r, z - 0.1, z + 0.1)
	for o: Ob in ob:
		o.still = true
		if o.up: continue
		var m := 0.33   # a little less than he keeps, so that no real gap falls between the squares
		if o.r <= 0: _fill(o.x - o.hx - m, o.x + o.hx + m, o.z - o.hz - m, o.z + o.hz + m, true)
		else:
			for k in range(floori((o.z - o.r - m) / SQ), floori((o.z + o.r + m) / SQ) + 1):   # round things stay round
				var z := (k + 0.5) * SQ; var w := (o.r + m) * (o.r + m) - (z - o.z) * (z - o.z)
				if w > 0: _fill(o.x - sqrt(w), o.x + sqrt(w), z - 0.1, z + 0.1, true)
	# squares cut off from the streets lead nowhere: only the largest piece stays open
	var R := grid.region; var own := PackedInt32Array(); own.resize(R.size.x * R.size.y); var size: Array[int] = [0]
	for k in R.size.y:
		for i in R.size.x:
			if own[k * R.size.x + i] != 0 or grid.is_point_solid(R.position + Vector2i(i, k)): continue
			var n := size.size(); size.append(0); own[k * R.size.x + i] = n; var S: Array[Vector2i] = [Vector2i(i, k)]
			while not S.is_empty():
				var c: Vector2i = S.pop_back(); size[n] += 1
				for d: Vector2i in [Vector2i(-1, 0), Vector2i(1, 0), Vector2i(0, -1), Vector2i(0, 1)]:
					var e := c + d
					if e.x < 0 or e.y < 0 or e.x >= R.size.x or e.y >= R.size.y or own[e.y * R.size.x + e.x] != 0 or grid.is_point_solid(R.position + e): continue
					own[e.y * R.size.x + e.x] = n; S.append(e)
	var top := size.find(size.max())
	for k in R.size.y:
		for i in R.size.x: if own[k * R.size.x + i] != top: grid.set_point_solid(R.position + Vector2i(i, k), true)
# the tram shuts the squares it stands on and opens them again behind it
static var tram: Ob
static var _tz := INF
static var _under: Array[Vector2i] = []
static func _rails() -> void:
	if tram == null or absf(tram.z - _tz) < 0.12: return
	_tz = tram.z; tram.still = true
	for c in _under: grid.set_point_solid(c, false)
	_under.clear(); var m := 0.33
	for i in range(ceili((tram.x - tram.hx - m) / SQ - 0.5), floori((tram.x + tram.hx + m) / SQ - 0.5) + 1):
		for k in range(ceili((tram.z - tram.hz - m) / SQ - 0.5), floori((tram.z + tram.hz + m) / SQ - 0.5) + 1):
			var c := Vector2i(i, k)
			if not _shut(c): grid.set_point_solid(c, true); _under.append(c)
static func _shut(c: Vector2i) -> bool: return not grid.region.has_point(c) or grid.is_point_solid(c)
static func _open_near(p: Vector2) -> Vector2i:
	var c := _sq(p.x, p.y)
	if not _shut(c): return c
	var best := c; var bs := 1e9
	for i in range(-4, 5):
		for k in range(-4, 5):
			var q := c + Vector2i(i, k); var m := (Vector2(q) + Vector2(0.5, 0.5)) * SQ; var e := m.distance_to(p)
			if e < bs and not _shut(q) and clear(p, m, 0.2): bs = e; best = q
	return best
# the first step from a to b: no corner of a house right before him
static func _step(a: Vector2, b: Vector2) -> bool:
	var L := a.distance_to(b); var s := 0.1
	while s < 0.65 and s < L:
		var q := a.lerp(b, s / L); s += 0.1
		if not inside(q.x, q.y, 0.17): return false
	return true
# is the straight line from a to b free; on the map the first and the last steps do not count, he may stand close to a wall
static func _line(a: Vector2, b: Vector2) -> bool:
	var L := a.distance_to(b); var s := 0.5
	while s < L - 0.5:
		var q := a.lerp(b, s / L); s += 0.25
		if _shut(_sq(q.x, q.y)): return false
	return true

# a mark of the way that lies in a stall or on a table moves to the nearest place where one can stand
static func _free_near(c: Vector2) -> Vector2:
	if is_free(c.x, c.y, 0.45): return c
	for i in range(1, 13):
		for k in 16:
			var q := c + Vector2.from_angle(k * PI / 8) * i * 0.3
			if is_free(q.x, q.y, 0.45) and clear(c, q, 0.2): return q
	return c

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

static var pushed := 0   # by how many things at once
static func push(p: Vector3, r := 0.38) -> Vector3:
	pushed = 0
	for o: Ob in near(p.x, p.z):
		if o.up != up: continue
		var dx := p.x - o.x; var dz := p.z - o.z
		if o.r > 0:
			var q := sqrt(dx * dx + dz * dz); var m := o.r + r
			if q < m and q > 0: pushed += 1; p.x = o.x + dx / q * m; p.z = o.z + dz / q * m
		else:
			var ax := o.hx + r - absf(dx); var az := o.hz + r - absf(dz)
			if ax > 0 and az > 0:
				if ax < r and az < r:   # at a corner he slides round it; a square one would push him straight back
					var u := r - ax; var v := r - az; var q := sqrt(u * u + v * v)
					if q < r: pushed += 1; p.x += (r / q - 1) * u * signf(dx); p.z += (r / q - 1) * v * signf(dz)
					continue
				pushed += 1
				if ax < az: p.x += ax if dx >= 0 else -ax
				else: p.z += az if dz >= 0 else -az
	return p

# does he stand in a thing: two that are side by side can push him into one another
static func stuck_in(p: Vector3, m := 0.15) -> bool:
	for o: Ob in near(p.x, p.z):
		if o.up != up: continue
		var dx := absf(p.x - o.x); var dz := absf(p.z - o.z)
		if (sqrt(dx * dx + dz * dz) < o.r + m) if o.r > 0 else (dx < o.hx + m and dz < o.hz + m): return true
	return false

static func _clampx(x: float, z: float) -> float: return clampf(x, cx(z) - wid(z, -1) + 0.41, cx(z) + wid(z, 1) - 0.41)

# the corner of a house catches his shoulder, but the way goes on behind it: he slips past
static func _slip(o: Vector3, vx: float, vz: float, dt: float) -> Vector2:
	var s := sqrt(vx * vx + vz * vz); var n := Vector2(o.x + vx * dt, o.z + vz * dt)
	if s < 0.01 or not inside(n.x, n.y, 0.15) or not inside(o.x + vx / s * 0.5, o.z + vz / s * 0.5, 0.15): return Vector2.INF
	var u := Vector2(-vz, vx) / s   # and a little away from the wall
	for k: float in [1.0, -1.0]: if inside(n.x + u.x * k * 0.25, n.y + u.y * k * 0.25, 0.36): return n + u * k * s * dt * 0.5
	return n
static func walk(p: Vector3, vx: float, vz: float, dt: float) -> Vector3:
	var o := p; var nx := p.x + vx * dt; var nz := p.z + vz * dt
	if not up and not inside(o.x, o.z, 0.2) and (vx != 0 or vz != 0):   # pressed right against the corner of a house: first off the wall, to the side he is going to
		var b := Vector2.ZERO; var bs := -99.0
		for k in 16:
			var u := Vector2.from_angle(k * PI / 8); var s := u.x * vx + u.y * vz
			if s > bs and inside(o.x + u.x * 0.35, o.z + u.y * 0.35, 0.3): bs = s; b = u
		if b != Vector2.ZERO: b *= sqrt(vx * vx + vz * vz) * dt; p.x += b.x; p.z += b.y; p = push(p); p.y = base(p.x, p.z); return p
	# too close to a wall already, in a gap beside a stall: smaller margins, so that he can walk out
	var m := 0.4 if inside(o.x, o.z, 0.4) else (0.36 if inside(o.x, o.z, 0.36) else 0.2)
	if inside(nx, nz, m): p.x = nx; p.z = nz
	elif inside(p.x, nz, m) and absf(vz) * 4 > absf(vx): p.z = nz
	else:
		var c := _clampx(p.x, nz)
		if lane(p.x, p.z) == null and absf(c - p.x) < 0.5 and inside(c, nz): p.x = c; p.z = nz
		elif inside(nx, p.z, m) and (absf(vx) * 4 > absf(vz) or _slip(o, vx, vz, dt) == Vector2.INF): p.x = nx
		# where two streets join, their walls are not quite in line: over that step of a few centimetres
		elif inside(nx, nz, minf(m, 0.36)): p.x = nx; p.z = nz
		elif inside(nx, p.z, minf(m, 0.36)) and (absf(vx) * 4 > absf(vz) or _slip(o, vx, vz, dt) == Vector2.INF): p.x = nx
		elif _slip(o, vx, vz, dt) != Vector2.INF: var j := _slip(o, vx, vz, dt); m = 0.15; p.x = j.x; p.z = j.y
		elif inside(p.x, nz, minf(m, 0.36)): p.z = nz
	p = push(p)
	if pushed > 1 and stuck_in(p) and not stuck_in(o): p.x = o.x; p.z = o.z
	if m < 0.3 and inside(p.x, p.z, m - 0.01): p.y = base(p.x, p.z); return p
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

# the next point to walk to round whatever stands on the way
static func way(p: Vector2, t: Vector2) -> Vector2:
	if up or p.distance_to(t) < 0.6 or not grid.region.has_point(_sq(p.x, p.y)) or not grid.region.has_point(_sq(t.x, t.y)): return _round(p, t, true)   # the roofs and the rooms are not on the map
	_rails()
	var q := t
	if not _step(p, t) or not _line(p, t):
		var a := _open_near(p); var b := _open_near(t); var L := grid.get_id_path(a, b, true)
		if L.size() > 0:
			q = (Vector2(L[0]) + Vector2(0.5, 0.5)) * SQ; var n := 0
			for i in range(1, L.size()):
				var m := (Vector2(L[i]) + Vector2(0.5, 0.5)) * SQ
				if not _line(p, m): break
				n = i; q = m
			if n > 0 and not _step(p, q): n = 0; q = (Vector2(L[0]) + Vector2(0.5, 0.5)) * SQ
			if p.distance_to(q) < 0.3 and L.size() > n + 1:
				var e := (Vector2(L[n + 1]) + Vector2(0.5, 0.5)) * SQ
				if p.distance_to(q) < 0.08 or not inside(q.x, q.y, 0.17) or _step(p, e): q = e
	return _round(p, q)

static func _in(p: Vector2, o: Ob, m: float) -> bool: return absf(p.x - o.x) < o.hx + m and absf(p.y - o.z) < o.hz + m

static func _round(p: Vector2, t: Vector2, every := false) -> Vector2:
	var L := p.distance_to(t)
	if L < 0.6: return t
	var u := (t - p) / L; var hit: Ob = null; var ht := L; var seen := {}
	for s in range(0, ceili(minf(L, 18.0) / 3.0) + 1):
		var c := p + u * minf(L, s * 3.0)
		for o: Ob in near(c.x, c.y):
			if seen.has(o) or o.up != up or (o.still and not every): continue   # what is on the map is behind him already
			seen[o] = 1
			if _in(p, o, 0.36) or _in(t, o, 0.4): continue
			var k := _enter(p, u, L, o, 0.36)
			if k < ht: ht = k; hit = o
	if hit == null: return t
	return _corner(p, t, hit)

# how far along the line the box begins, INF when it is not met
static func _enter(p: Vector2, u: Vector2, L: float, o: Ob, m: float) -> float:
	var t0 := 0.0; var t1 := L
	for q in 2:
		var a := p.x - o.x if q == 0 else p.y - o.z; var h := (o.hx if q == 0 else o.hz) + m
		if absf(u[q]) < 1e-5:
			if absf(a) >= h: return INF
			continue
		var e := (-h - a) / u[q]; var f := (h - a) / u[q]; t0 = maxf(t0, minf(e, f)); t1 = minf(t1, maxf(e, f))
	return t0 if t0 < t1 else INF

# first a corner he can reach straight, then the next one if the thing still stands before him. A corner behind a house wall
# or behind the thing itself is no way round: he would turn back and forth before it for ever
static func _corner(p: Vector2, t: Vector2, o: Ob) -> Vector2:
	var C: Array[Vector2] = []; var best := t; var bs := 3000.0
	for s: Vector2 in [Vector2(-1, -1), Vector2(-1, 1), Vector2(1, 1), Vector2(1, -1)]:
		var c := Vector2(o.x + s.x * (o.hx + 0.55), o.z + s.y * (o.hz + 0.55)); if is_free(c.x, c.y, 0.3): C.append(c)
	for c in C:
		if c.distance_to(p) < 0.15: continue
		var s := c.distance_to(p) + _bar(p, c, o) * 3.0
		if s >= bs: continue
		var rest := c.distance_to(t) + _bar(c, t, o)
		if rest > 900: for e in C: if e != c: rest = minf(rest, c.distance_to(e) + _bar(c, e, o) + e.distance_to(t) + _bar(e, t, o))
		if s + rest < bs: bs = s + rest; best = c
	return best

# what a straight line from a to b costs on top when a wall, or the thing o, is in it
static func _bar(a: Vector2, b: Vector2, o: Ob) -> float:
	var L := a.distance_to(b)
	if L < 0.01: return 0.0
	if _enter(a, (b - a) / L, L, o, 0.34) < INF: return 1000.0
	return 0.0 if clear(a, a.lerp(b, minf(1.0, 14.0 / L)), 0.3) else 1000.0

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
