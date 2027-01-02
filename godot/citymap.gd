class_name CityMap extends Control
# The map on Tab: the real city from above on old parchment (citymap.py), pins for everything worth walking to, zoom, drag, and a mark of his own.

const X0 := -203.0
const Z0 := -470.0
const W := 503.0
const H := 472.0
const NAVY := Color("3f6fa8")
# colour of the pin, sign on it, name, from which zoom it is shown
const PIN := {
	"goal": [Color("d9a62e"), "star", "Where he has to go", 0.0], "fav": [Color("e0702a"), "hand", "A favour (Լավություն)", 0.0], "door": [Color("3b8fd0"), "house", "A family on the list", 0.0],
	"arms": [Color("2b2622"), "swords", "Gunsmith", 0.0], "farm": [Color("4c8f5c"), "cross", "Pharmacy", 0.0], "tail": [Color("6a5aa8"), "shirt", "Tailor", 0.0], "boat": [Color("2b2622"), "boat", "Yusuf's boat", 0.0], "me": [Color("3fa98a"), "flag", "His own mark", 0.0],
	"cafe": [Color("8d8a86"), "cup", "Coffee house", 1.7], "cake": [Color("8d8a86"), "cup", "Pastry shop", 1.7], "groc": [Color("8d8a86"), "sack", "Grocer", 1.7], "book": [Color("8d8a86"), "book", "Bookseller", 1.7], "press": [Color("8d8a86"), "book", "Printing house", 1.7], "hide": [Color("6b5236"), "eye", "A place to hide", 1.7],
}
var g: Node
var tex: Texture2D
var z := 1.0
var c := Vector2(30, -120)   # the spot of the city in the middle of the page
var mark := Vector2.INF
var pins: Array = []
var over := {}
var grab := false
var moved := 0.0
var cursor := Vector2.ZERO
var t := 0.0

func _init(main: Node) -> void: g = main; tex = load("res://map.jpg"); mouse_filter = Control.MOUSE_FILTER_IGNORE; clip_contents = true
func scale_now() -> float: return maxf(size.x / W, size.y / H) * z   # the sheet always fills the page
func to(p: Vector2) -> Vector2: return (p - c) * scale_now() + size / 2
func from(p: Vector2) -> Vector2: return (p - size / 2) / scale_now() + c
func here() -> Vector2: var P: Vector3 = g.out.at if g.room != "" and g.out.has("at") else g.hero.root.position; return Vector2(g.out.e.x, g.out.e.z) if g.room != "" else Vector2(P.x, P.z)
func open() -> void:
	c = here(); cursor = size / 2; t = 0.0; _pins(); _hold()
func _hold() -> void:
	var k := scale_now(); var a := size / 2 / k * 0.55; c = Vector2(clampf(c.x, X0 + a.x, maxf(X0 + a.x, X0 + W - a.x)), clampf(c.y, Z0 + a.y, maxf(Z0 + a.y, Z0 + H - a.y)))
func _add(k: String, p: Vector2, n := "", sub := "", done := false) -> void: pins.append({"k": k, "p": p, "n": n if n != "" else String(PIN[k][2]), "sub": sub, "done": done})
func _pins() -> void:
	pins = []; var S: Dictionary = g.S; var D: Dictionary = Town.d
	var near := {}   # of many shops of one kind the nearest ones are enough
	for e in D.ways:
		if not PIN.has(e.k): continue
		var p := Vector2(e.x, e.z); if near.get(e.k, []).any(func(q): return q.distance_to(p) < (88 if e.k == "tail" else 46)): continue
		near.get_or_add(e.k, []).append(p); _add(e.k, p, "", {"arms": "Blades and guns to try on and buy", "farm": "Bandages and tonic", "tail": "Other clothes, less suspicion"}.get(e.k, ""))
	for h in D.hides: _add("hide", Vector2(h.x, h.z))
	for i in D.doors.size(): _add("door", Vector2(D.doors[i].x, D.doors[i].z), D.doors[i].name, "Warned" if S.warned.has(i) else "Not warned yet", S.warned.has(i))
	for q in Quests.ALL:
		if not q.has("sq") or not D.sq.has(q.sq): continue
		var s: Dictionary = D.sq[q.sq]; _add("fav", Vector2(s.x, s.z), q.t, "Done, they thanked him" if g.quests.done(q.id) else "They will thank him with coins", g.quests.done(q.id))
	_add("boat", Vector2(-6, D.quay - 4), "", "The way out of the city"); var o: Array = g.goal() if g.room == "" else []; if o.size(): _add("goal", Vector2(o[0].x, o[0].z), o[1])
	if mark != Vector2.INF: _add("me", mark, "", "Click it again to take it away")
func zoom(k: float, at: Vector2) -> void: var p := from(at); z = clampf(z * k, 0.6, 5.0); c += p - from(at); _hold()
func drag(v: Vector2) -> void: c -= v / scale_now(); moved += v.length(); _hold()
func put(p: Vector2) -> void:
	var q := from(p); mark = Vector2.INF if mark != Vector2.INF and to(mark).distance_to(p - Vector2(0, -16)) < 30 else q; g.snd.play("books", 0.35, null, 1.5); _pins()
func input(e: InputEvent) -> void:
	if e is InputEventMouseMotion:
		cursor = get_global_transform_with_canvas().affine_inverse() * e.position
		if grab: drag(e.relative / get_global_transform_with_canvas().get_scale())
	elif e is InputEventMouseButton:
		if e.button_index == MOUSE_BUTTON_LEFT: if e.pressed: grab = true; moved = 0.0
		if e.button_index == MOUSE_BUTTON_LEFT and not e.pressed:
			if grab and moved < 6: put(cursor)
			grab = false
		if e.pressed and e.button_index == MOUSE_BUTTON_WHEEL_UP: zoom(1.2, cursor)
		if e.pressed and e.button_index == MOUSE_BUTTON_WHEEL_DOWN: zoom(1 / 1.2, cursor)
func step(dt: float) -> void:
	t += dt; var v: Vector2 = Vector2(g.key(KEY_D, KEY_RIGHT) - g.key(KEY_A, KEY_LEFT), g.key(KEY_S, KEY_DOWN) - g.key(KEY_W, KEY_UP)) + g.pad_v; if v.length() > 0.15: c += v * dt * 620 / scale_now(); _hold()
	over = {}; var best := 26.0
	for q in pins: if z >= PIN[q.k][3]: var d := (to(q.p) + Vector2(0, -22)).distance_to(cursor); if d < best: best = d; over = q
	queue_redraw()

func _draw() -> void:
	var k := scale_now(); draw_texture_rect(tex, Rect2(to(Vector2(X0, Z0)), Vector2(W, H) * k), false)
	var L := pins.filter(func(q): return z >= PIN[q.k][3]); L.sort_custom(func(a, b): return a.p.y < b.p.y if (a.k in ["goal", "me"]) == (b.k in ["goal", "me"]) else b.k in ["goal", "me"])
	for q in L: if q != over: _pin(to(q.p), q, 1.0)
	var m := to(here()); var a: float = g.yaw; var f := Vector2(-sin(a), -cos(a)); var s := Vector2(-f.y, f.x); draw_circle(m, 19 + 3 * sin(t * 3), Color(1, 0.96, 0.85, 0.28)); draw_colored_polygon(PackedVector2Array([m + f * 17, m - f * 10 + s * 10, m - f * 5, m - f * 10 - s * 10]), Color("fff6e0")); draw_polyline(PackedVector2Array([m + f * 17, m - f * 10 + s * 10, m - f * 5, m - f * 10 - s * 10, m + f * 17]), Color("2a1d10"), 2.0, true)
	if not over.is_empty(): _pin(to(over.p), over, 1.3); _card(over)
	_legend()
func _pin(p: Vector2, q: Dictionary, s: float) -> void:
	if p.x < -40 or p.y < -40 or p.x > size.x + 40 or p.y > size.y + 60: return
	var col: Color = PIN[q.k][0]; if q.done: col = Color(col.lerp(Color("8a7a62"), 0.75), 0.8)
	var r := 14.0 * s * (1.25 if q.k in ["goal", "me"] else 1.0); var o := p + Vector2(0, -r * 1.75); var P := PackedVector2Array(); for i in 25: var a := PI - 0.52 + (TAU - PI + 1.04) * i / 24.0; P.append(o + Vector2(cos(a), sin(a)) * r)
	P.append(p); draw_circle(p + Vector2(2, 1), 4 * s, Color(0, 0, 0, 0.35)); var Q := PackedVector2Array(); for v in P: Q.append(v + Vector2(2, 2))
	draw_colored_polygon(Q, Color(0, 0, 0, 0.28)); draw_colored_polygon(P, col); P.append(P[0]); draw_polyline(P, Color(0.10, 0.07, 0.04, 0.55), 1.4, true); _sign(PIN[q.k][1], o, r * 0.62, Color(1, 0.98, 0.93, 0.6 if q.done else 1.0), col)
	if q.done: draw_polyline(PackedVector2Array([o + Vector2(r * 0.35, r * 0.75), o + Vector2(r * 0.7, r * 1.1), o + Vector2(r * 1.35, r * 0.25)]), Color("e9f4d8"), 3.0, true)
# signs out of plain shapes: "+" filled with white, "-" cut out in the colour of the pin
const SIGN := {
	"cross": [["+", -0.28, -0.9, 0.28, -0.9, 0.28, 0.9, -0.28, 0.9], ["+", -0.9, -0.28, 0.9, -0.28, 0.9, 0.28, -0.9, 0.28]],
	"house": [["+", -1, 0, 0, -0.95, 1, 0], ["+", -0.7, 0, 0.7, 0, 0.7, 0.9, -0.7, 0.9], ["-", -0.2, 0.3, 0.2, 0.3, 0.2, 0.9, -0.2, 0.9]],
	"swords": [["+", -0.95, -0.95, -0.7, -0.95, 0.6, 0.45, 0.4, 0.65], ["+", 0.95, -0.95, 0.7, -0.95, -0.6, 0.45, -0.4, 0.65], ["+", 0.15, 0.65, 0.65, 0.15, 0.8, 0.3, 0.3, 0.8], ["+", -0.15, 0.65, -0.65, 0.15, -0.8, 0.3, -0.3, 0.8], ["+", 0.55, 0.7, 0.7, 0.55, 1, 0.85, 0.85, 1], ["+", -0.55, 0.7, -0.7, 0.55, -1, 0.85, -0.85, 1]],
	"shirt": [["+", -0.55, -0.8, 0.55, -0.8, 1.05, -0.25, 0.7, 0.1, 0.55, -0.05, 0.55, 0.9, -0.55, 0.9, -0.55, -0.05, -0.7, 0.1, -1.05, -0.25], ["-", -0.25, -0.82, 0.25, -0.82, 0, -0.4]],
	"boat": [["+", -1, 0.25, 1, 0.25, 0.6, 0.8, -0.6, 0.8], ["+", -0.05, -0.95, 0.8, 0.1, -0.05, 0.1], ["+", -0.18, -0.6, -0.18, 0.1, -0.75, 0.1]],
	"flag": [["+", -0.6, -0.95, -0.38, -0.95, -0.38, 1, -0.6, 1], ["+", -0.38, -0.9, 0.85, -0.45, -0.38, 0.05]],
	"cup": [["+", -0.8, -0.4, 0.5, -0.4, 0.35, 0.5, -0.65, 0.5], ["+", 0.45, -0.3, 0.95, -0.3, 0.85, 0.2, 0.42, 0.2], ["-", 0.55, -0.15, 0.78, -0.15, 0.72, 0.07, 0.52, 0.07], ["+", -0.95, 0.62, 0.65, 0.62, 0.45, 0.82, -0.75, 0.82]],
	"sack": [["+", -0.35, -0.9, 0.35, -0.9, 0.2, -0.5, 0.8, 0.2, 0.7, 0.85, -0.7, 0.85, -0.8, 0.2, -0.2, -0.5]],
	"book": [["+", -0.95, -0.6, -0.08, -0.45, -0.08, 0.75, -0.95, 0.6], ["+", 0.95, -0.6, 0.08, -0.45, 0.08, 0.75, 0.95, 0.6]],
	"hand": [["+", -0.9, -0.1, -0.5, -0.35, 0.9, -0.1, 0.9, 0.15, 0.15, 0.2, 0.15, 0.35, 0.9, 0.3, 0.75, 0.6, -0.2, 0.75, -0.9, 0.5], ["+", 0.15, -0.95, 0.5, -0.75, 0.15, -0.5, -0.2, -0.75]],
	"eye": [["+", -1, 0, -0.5, -0.5, 0, -0.65, 0.5, -0.5, 1, 0, 0.5, 0.5, 0, 0.65, -0.5, 0.5], ["-", -0.28, -0.28, 0.28, -0.28, 0.28, 0.28, -0.28, 0.28]],
}
func _sign(n: String, o: Vector2, r: float, w: Color, b: Color) -> void:
	if n == "star":
		var S := PackedVector2Array()
		for i in 10: S.append(o + Vector2(sin(i * PI / 5), -cos(i * PI / 5)) * r * (1.15 if i % 2 == 0 else 0.48))
		draw_colored_polygon(S, w); return
	for A: Array in SIGN[n]:
		var S := PackedVector2Array()
		for i in range(1, A.size(), 2): S.append(o + Vector2(A[i], A[i + 1]) * r)
		draw_colored_polygon(S, w if A[0] == "+" else b)
func _card(q: Dictionary) -> void:
	var F: Dictionary = g.hud.F; var fb: Font = F.b; var fr: Font = F.r; var d := roundi(here().distance_to(q.p)); var s: String = q.sub; var w := maxf(fb.get_string_size(q.n, 0, -1, 20).x, fr.get_string_size(s, 0, -1, 16).x + 70) + 36; var p := to(q.p) + Vector2(24, -74)
	p.x = minf(p.x, size.x - w - 12); p.y = maxf(p.y, 12); draw_rect(Rect2(p, Vector2(w, 60)), Color(0.07, 0.05, 0.04, 0.88)); draw_rect(Rect2(p, Vector2(4, 60)), PIN[q.k][0])
	draw_string(fb, p + Vector2(18, 26), q.n, 0, -1, 20, Color("fff3dc")); draw_string(fr, p + Vector2(18, 48), ("%d m" % d) + ("" if s == "" else "   " + s), 0, -1, 16, Color("e0cfae"))
func _legend() -> void:
	var F: Dictionary = g.hud.F; var fr: Font = F.r; var K: Array = ["goal", "fav", "door", "arms", "farm", "tail", "boat", "me"] + (["cafe", "groc", "book", "hide"] if z >= 1.7 else []); var h := K.size() * 31.0 + 104; var o := Vector2(24, size.y - h - 24)
	draw_rect(Rect2(o, Vector2(286, h)), Color(0.07, 0.05, 0.04, 0.80)); draw_string(F.hy, o + Vector2(18, 32), "Կոստանդնուպոլիս, 1915", 0, -1, 19, Color("f3d79a")); var y := o.y + 62
	for k: String in K: draw_circle(Vector2(o.x + 30, y), 12, PIN[k][0]); _sign(PIN[k][1], Vector2(o.x + 30, y), 7.5, Color(1, 0.98, 0.93), PIN[k][0]); draw_string(fr, Vector2(o.x + 54, y + 6), PIN[k][2], 0, -1, 17, Color("f1e4c8")); y += 31
	draw_string(fr, Vector2(o.x + 18, y + 8), "%d coins.   Favours %d of %d" % [g.S.coins, g.quests.count(), Quests.ALL.size()], 0, -1, 16, Color("f3d79a"))
	var s := "Wheel: closer.   Drag or arrows: move.   Click: own mark.   L: other ways.   M: the whole city.   Tab: back"; var w := fr.get_string_size(s, 0, -1, 16).x; draw_rect(Rect2(size.x - w - 52, size.y - 54, w + 28, 32), Color(0.07, 0.05, 0.04, 0.80)); draw_string(fr, Vector2(size.x - w - 38, size.y - 32), s, 0, -1, 16, Color("f1e4c8"))
