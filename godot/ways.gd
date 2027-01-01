class_name Ways
# More than one way out of everything. For each task at least five: they can be mixed, and the list under Tab shows which ones he has found.
# Here live the roofs and ladders, the hay, the pebble, the coin, the favours people do, the tram, the tunnel, and the other boats.

const LIST := {
	"police": ["Police in the way", [["fight", "Fight", "revolver, rifle or knife"], ["coat", "Pass unnoticed", "H hides the weapon; walk among people"], ["roofs", "Take the roofs", "ladders lead up in the lanes behind the church"], ["pebble", "Throw a pebble", "G; they go and look where it falls"], ["coin", "Pay him", "weapon hidden, a coin, and he sees nothing"], ["hay", "Hide in the hay", "carts in the lanes; one can leap into them from a roof"], ["help", "Ask somebody", "V; a neighbour leads the police away"], ["tram", "Ride the tram", "nobody looks for you among the passengers"]]],
	"books": ["The registers", [["yard", "Through the churchyard", "from the Grande Rue"], ["doors", "By the great doors", "from the fish market, behind the church"], ["cellar", "Through the cellar", "it begins in the printing house"], ["wall", "Over the garden wall", "beside the fish market"], ["sent", "Have them brought", "warn two families, then ask an Armenian neighbour"]]],
	"warn": ["The families", [["knock", "Knock", "they open, and give you shelter for a moment"], ["note", "A note under the door", "V; no noise, no face at the door"], ["window", "A pebble at the door", "G from a distance, also from a roof"], ["word", "Send a neighbour", "V; ask an Armenian passer-by"], ["bell", "Ring the bell", "at the chapel; every family hears it, and so do the police"]]],
	"quay": ["Down to the quay", [["stairs", "The great stairs", "from the tower square"], ["back", "The back steps", "past the little mosque"], ["carter", "The carter", "one coin; under the hay, from the long lane"], ["tunnel", "The Tünel", "the underground railway of 1875, on the tower square"], ["inn", "Through the hotel", "its back door opens on another street"]]],
	"leave": ["Across the water", [["hold", "Hold the quay", "until Yusuf lands"], ["light", "Show a light", "he rows faster, but they see it too"], ["wait", "Wait it out", "hide by the carts till he comes"], ["fisher", "The fisherman's boat", "two coins"], ["steamer", "The evening steamer", "in another man's coat, or for two coins with the weapon hidden"]]]}
const HY := {
	"Two coins and fourteen cartridges, hidden under the lid by somebody who also expected this night.": "Երկու ոսկի և տասնչորս փամփուշտ՝ կափարիչի տակ թաքցրած մեկի կողմից, որը նույնպես սպասում էր այս գիշերվան։",
	"He looks at the coin, then at the wall. He has seen nobody.": "Նայում է ոսկուն, հետո՝ պատին։ Ոչ ոքի չի տեսել։",
	"The note is gone under the door. Inside a lamp goes out.": "Երկտողն անցավ դռան տակով։ Ներսում ճրագը հանգավ։",
	"A curtain moves. They have understood.": "Վարագույրը շարժվեց։ Հասկացան։",
	"I will tell them. Go!": "Ես կասեմ նրանց։ Գնա՛։",
	"I will send them the wrong way.": "Ես նրանց սխալ կողմ կուղարկեմ։",
	"Wait by the cross stone. I will bring the books.": "Սպասիր խաչքարի մոտ։ Ես կբերեմ մատյանները։",
	"The books are by the cross stone, on the square of the well.": "Մատյանները խաչքարի մոտ են, ջրհորի հրապարակում։",
	"The bell! Every house on the list hears it. So do the police.": "Զա՛նգը։ Ցուցակի բոլոր տները լսում են։ Ոստիկանությունն էլ։",
	"The carter asks nothing. The hay smells of summer.": "Սայլապանը ոչինչ չի հարցնում։ Խոտն ամառվա հոտ ունի։",
	"The Tünel, 1875. Nine minutes on foot, a minute and a half below ground.": "Թյունել, 1875։ Ոտքով ինը րոպե, գետնի տակով՝ մեկուկես։",
	"Out on the water an oar strikes faster.": "Ջրի վրա թիակն արագացավ։",
	"The cellar passage comes out in the churchyard.": "Նկուղի անցքը դուրս է գալիս եկեղեցու բակում։",
	"Up here the city belongs to cats and laundry. The police rarely look up.": "Այստեղ վերևում քաղաքը կատուներինն է և լվացքինը։ Ոստիկանները հազվադեպ են վեր նայում։",
	"There is always another way. Tab shows them all.": "Միշտ կա մեկ այլ ճանապարհ։ Tab-ը ցույց է տալիս բոլորը։",
	"You have no coin left.": "Այլևս ոսկի չունես։"}

var g: Node
var nest := -1
var nest_t := 0.0
var aboard := false
var climbing := {}
var leap := {}
var peb := {}
var peb_t := 0.0
var use2_t := 0.0
var open := false
var hides: Array = []

func _init(main: Node) -> void:
	g = main; for q in Town.d.hides: hides.append({"x": q.x, "z": q.z, "hay": true})
	hides.append({"x": -20.0, "z": -376.0, "hay": false}); hides.append({"x": 22.0, "z": -344.0, "hay": false})
	for k in HY: Town.d.hy[k] = HY[k]
	# the trapdoor in the printing house
	var x: float = Town.d.rx.press - 2.6; var z: float = Town.d.rz - 5.6; for q in [[Vector3(1.1, 0.05, 1.1), Vector3(0, 0.03, 0), Color(0.30, 0.19, 0.11)], [Vector3(1.24, 0.03, 0.08), Vector3(0, 0.05, 0.4), Color(0.12, 0.12, 0.13)], [Vector3(1.24, 0.03, 0.08), Vector3(0, 0.05, -0.4), Color(0.12, 0.12, 0.13)], [Vector3(0.16, 0.05, 0.03), Vector3(0.36, 0.07, 0), Color(0.5, 0.4, 0.2)]]:
		var o := MeshInstance3D.new(); var b := BoxMesh.new(); b.size = q[0]; var m := StandardMaterial3D.new(); m.albedo_color = q[2]; m.roughness = 0.75; b.material = m; o.mesh = b; g.add_child(o); o.position = Vector3(x, Town.gh(5), z) + q[1]
func P() -> Vector3: return g.hero.root.position
func flat2(x: float, z: float) -> float: return Vector2(P().x - x, P().z - z).length()
func used(task: String, id: String) -> void:
	var U: Dictionary = g.S.used; if not U.has(task): U[task] = []
	if not U[task].has(id): U[task].append(id)
func count() -> int:
	var n := 0; for k in g.S.used: n += g.S.used[k].size()
	return n
func total() -> int:
	var n := 0; for k in LIST: n += LIST[k][1].size()
	for q in Quests.ALL: n += q.get("w", []).size()
	return n
func busy() -> bool: return not climbing.is_empty() or not leap.is_empty() or nest >= 0 or aboard
func reset() -> void:
	nest = -1; aboard = false; climbing = {}; leap = {}; g.hero.climb = false; use2_t = 0
	if not peb.is_empty(): peb.n.queue_free(); peb = {}
# police do not see him in the hay unless they stood beside it when he got in; on the tram only from a step away
func unseen(f: Foe) -> bool: return (nest >= 0 and not (nest_t < 1.2 and f.see > 0.2 and flat2(f.pos().x, f.pos().z) < 7)) or (aboard and flat2(f.pos().x, f.pos().z) > 2.2)

# ---------- what E does here, besides the old things
func near() -> Dictionary:
	var S: Dictionary = g.S; var p := P()
	if aboard: return {"t": "Step off the tram", "d": 0.25, "f": func(): _alight()}
	if busy(): return {}
	for i in Town.d.ladders.size():
		var L: Dictionary = Town.d.ladders[i]
		if not S.up and flat2(L.x + L.nx * 0.4, L.z + L.nz * 0.4) < 0.95: return {"t": "Climb up to the roofs", "d": 0.2, "f": _climb.bind(i, true)}
		if S.up and flat2(L.x - L.nx * 0.9, L.z - L.nz * 0.9) < 1.0: return {"t": "Climb down", "d": 0.2, "f": _climb.bind(i, false)}
	if not S.up: var qn: Dictionary = g.quests.near(); if not qn.is_empty(): return qn
	for i in hides.size():
		var h: Dictionary = hides[i]; var d := flat2(h.x, h.z)
		if S.up and h.hay and d < 4.6: return {"t": "Leap into the hay", "d": 0.2, "f": _leap.bind(i)}
		if not S.up and d < 2.35:
			if h.hay and S.got and i == 5 and S.coins > 0 and p.z < h.z - 0.2: return {"t": "Pay the carter one coin to take you to the quay (%d left)" % S.coins, "d": 0.8, "f": _carter}
			return {"t": "Hide in the hay" if h.hay else "Hide behind the cart", "d": 0.3, "f": _hide.bind(i)}
	if S.up: return {}
	if S.hid and S.coins > 0: for f in g.foes: if not f.dead and f.see <= 0.2 and f.paid <= 0 and not f.level and f.pos().distance_to(p) < 2.6: return {"t": "Give him a gold coin (%d left)" % S.coins, "d": 0.5, "f": _pay.bind(f)}
	var T: Dictionary = g.city.tram; if T.v < 2.2 and absf(p.x - Town.cx(T.z)) < 2.5 and absf(p.z - T.z) < 5.4: return {"t": "Ride the tram", "d": 0.35, "f": _board}
	if not S.got:
		if flat2(41.4, -106) < 1.9: return {"t": "Go in by the great doors", "d": 0.6, "f": _into.bind("doors", Vector2(10.6, -101.5), "")}
		if flat2(41.0, -98.4) < 1.4: return {"t": "Climb over the garden wall", "d": 0.9, "f": _into.bind("wall", Vector2(8.6, -117.5), "")}
		if S.brought and flat2(74.4, -128.2) < 1.9: return {"t": "Take the parish registers", "d": 1.0, "f": _brought}
	if flat2(80.2, -130.3) < 1.9 and not S.bell: return {"t": "Ring the chapel bell", "d": 1.8, "f": _bell}
	if S.got and flat2(TUN.x, TUN.y) < 2.4: return {"t": "Take the Tünel down to Galata", "d": 0.5, "f": _tunnel}
	if S.hold > 0 and absf(p.x + 6) < 3.5 and p.z < -391.5 and not S.lit: return {"t": "Show Yusuf a light", "d": 1.4, "f": _light}
	if S.got and flat2(13.2, -393.4) < 2.4 and S.coins >= 2 and g.quests.ready(): return {"t": "Take the fisherman's boat (2 coins)", "d": 0.9, "f": _other.bind("fisher")}
	if S.got and flat2(-27, -393) < 3.0 and g.quests.ready() and S.hid and (S.coat or S.coins >= 2) and not _seen(): return {"t": "Go aboard the evening steamer", "d": 1.0, "f": _other.bind("steamer")}
	return {}
const TUN := Vector2(12.0, -180.6)
func _seen() -> bool: return g.foes.any(func(f): return not f.dead and f.see > 0.2 and f.vis)
func cellar() -> Dictionary:   # in the printing house
	if g.room == "press" and not g.S.got and absf(P().x - Town.d.rx.press + 2.6) < 1.3 and P().z < Town.d.rz - 4.6: return {"t": "Lift the trapdoor to the cellar", "d": 0.7, "f": func(): used("books", "cellar"); g.out.at = Vector2(8.0, -100.5); g._go_out(); g.after(0.9, func(): g.say("The cellar passage comes out in the churchyard.", 4))}
	return {}

# ---------- V: a favour, or something quieter than a knock
func second() -> Dictionary:
	if busy() or g.S.up or g.room != "": return {}
	for i in Town.d.doors.size(): var d: Dictionary = Town.d.doors[i]; if not g.S.warned.has(i) and flat2(d.x, d.z) < 2.2: return {"t": "Slip a note under the door", "d": 0.5, "f": _warn.bind(i, "note", "The note is gone under the door. Inside a lamp goes out.")}
	if g.fear > 0 or _seen(): return {}
	for c: Civ in g.crowd:
		if c.down or c.hurt or c.errand != Vector3.INF or g.S.asked.has(c.m.id) or not Town.d.folk.has(c.m.name) or Town.d.folk[c.m.name][1] != "hy" or c.pos().distance_to(P()) > 2.4: continue
		var qa: Dictionary = g.quests.ask(c); if not qa.is_empty(): return qa
		if g.foes.any(func(f): return not f.dead and f.pos().distance_to(P()) < 60): return {"t": "Ask %s to lead the police away" % c.m.who(), "d": 0.5, "f": _lead.bind(c)}
		if not g.S.got and not g.S.sent and g.S.warned.size() >= 2: return {"t": "Ask %s for the registers" % c.m.who(), "d": 0.6, "f": _send.bind(c)}
		var i := _next(); if i >= 0: return {"t": "Ask %s to warn %s" % [c.m.who(), Town.d.doors[i].name], "d": 0.5, "f": _word.bind(c, i)}
	return {}
func _next() -> int:
	var b := -1; var D := 1e9
	for i in Town.d.doors.size():
		var d: Dictionary = Town.d.doors[i]; var to := Town.on(d.x + d.nx, d.z + d.nz)
		if not g.S.warned.has(i) and flat2(d.x, d.z) < D and not g.crowd.any(func(c): return c.down == 0 and c.errand != Vector3.INF and c.errand.distance_to(to) < 0.5): D = flat2(d.x, d.z); b = i
	return b
func _warn(i: int, how: String, text: String) -> void:
	if g.S.warned.has(i): return
	g.S.warned.append(i); used("warn", how); if text != "": g.say(text, 4)
func _speak(c: Civ, text: String) -> void: g.S.asked.append(c.m.id); c.part(); c.m.say([30, 70, 60, 80, 40, 70, 55, 75, 50, 66, 30, 72, 44, 60, 20, 50, 70, 40, 60, 30]); g.say("%s: \"%s\"" % [String(c.m.who()).capitalize(), text], 3.5)
func _word(c: Civ, i: int) -> void: _speak(c, "I will tell them. Go!"); var d: Dictionary = Town.d.doors[i]; c.errand = Town.on(d.x + d.nx, d.z + d.nz); c.errand_f = func(): _warn(i, "word", "")
func _send(c: Civ) -> void: _speak(c, "Wait by the cross stone. I will bring the books."); g.S.sent = 1; c.errand = Town.on(6, -106); c.errand_f = func(): g.S.brought = 1; g.say("The books are by the cross stone, on the square of the well.", 5)
func _lead(c: Civ) -> void:
	_speak(c, "I will send them the wrong way."); used("police", "help"); var n: Foe = null
	for f in g.foes: if not f.dead and not f.level and (n == null or f.pos().distance_to(c.pos()) < n.pos().distance_to(c.pos())): n = f
	if n == null: return
	c.errand = n.pos()
	c.errand_f = func():
		g.snd.voice("if_2" if c.m.woman else "im_2", c.m, 1.1, "", c.pos() + Vector3.UP * 1.5, 3.0); var away := c.pos() - P(); away.y = 0; var t := Town.around(c.pos() + away.normalized() * 14, 9)
		for f in g.foes: if not f.dead and f.see <= 0.2 and f.pos().distance_to(c.pos()) < 34: f.inv = t; f.inv_t = 22.0

# ---------- roofs
func _climb(i: int, up: bool) -> void:
	var L: Dictionary = Town.d.ladders[i]; climbing = {"L": L, "up": up, "t": 0.0}; if up: used("police", "roofs")
	if up and not g.S.roof1: g.S.roof1 = 1; g.after(5.0, func(): g.say("Up here the city belongs to cats and laundry. The police rarely look up.", 5))
func _leap(i: int) -> void: var h: Dictionary = hides[i]; leap = {"i": i, "t": 0.0, "a": P(), "b": Vector3(h.x, Town.gh(h.z) + 0.9, h.z)}; g.hero.hop = true; g.snd.play("cloth", 0.9)
func _hide(i: int) -> void: nest = i; nest_t = 0; used("police", "hay"); g.snd.play("cloth", 0.8); g.hero.set_gun(""); if g.S.hold > 0: used("leave", "wait")
func _unhide() -> void:
	var h: Dictionary = hides[nest]; nest = -1; g.hero.show_it(true); g.hero.root.position = Town.push(Town.on(h.x + 1.6 * (1 if randf() < 0.5 else -1), h.z)); for a in 16: var q := Vector2(sin(a * TAU / 16), cos(a * TAU / 16)) * 2.1; if Town.is_free(h.x + q.x, h.z + q.y): g.hero.root.position = Town.on(h.x + q.x, h.z + q.y); break
	g.hero.last = Vector3.INF; g.hero.set_gun("" if g.S.hid else g.S.w); g.snd.play("cloth", 0.7)
func pull_in() -> bool:   # from the hay he drags down whoever stands beside it
	if nest < 0: return false
	for f in g.foes:
		if f.dead or f.level or flat2(f.pos().x, f.pos().z) > 2.9: continue
		var d: Vector3 = (f.pos() - P()).normalized(); g.snd.play("sabre", 0.4, null, 1.5); g.hurt_foe(f, 999, -d, false); g.fear = 0; f.m.root.position = Vector3(hides[nest].x, Town.gh(hides[nest].z) - 2.5, hides[nest].z); f.dt0 = 17.5; return true
	return true

# ---------- the pebble
func throw() -> void:
	if peb_t > 0 or busy() or g.room != "": return
	peb_t = 1.1; var n := MeshInstance3D.new(); var s := SphereMesh.new(); s.radius = 0.03; s.height = 0.05; n.mesh = s; var m := StandardMaterial3D.new(); m.albedo_color = Color(0.45, 0.42, 0.38); n.material_override = m; g.add_child(n); var o: Vector3 = P() + Vector3.UP * 1.6 + g.flat() * 0.4; n.position = o; peb = {"n": n, "v": g.look_dir() * 15.0 + Vector3.UP * 3.2, "t": 0.0}; g.hero.pt = 1.0; g.hero.pt_at = P() + g.look_dir() * 6; g.snd.play("cloth", 0.5)
func _pebble(dt: float) -> void:
	g.hero.pt = maxf(0, g.hero.pt - dt * 2.2); peb_t -= dt; if peb.is_empty(): return
	var a: Vector3 = peb.n.position; peb.v.y -= 9.8 * dt; peb.t += dt; var b: Vector3 = a + peb.v * dt; var h := Town.ray(a, b)
	if h.is_empty() and peb.t < 4: peb.n.position = b; return
	var at: Vector3 = h.position if not h.is_empty() else b; peb.n.queue_free(); peb = {}; g.snd.play("stone", 0.8, at); g.fx.dust(at, Vector3.UP); noise(at); g.quests.pebble(at)
	for i in Town.d.doors.size(): var d: Dictionary = Town.d.doors[i]; if not g.S.warned.has(i) and Vector2(at.x - d.x, at.z - d.z).length() < 2.7: _warn(i, "window", "A curtain moves. They have understood.")
func noise(at: Vector3, far := 18.0) -> void:
	for f in g.foes: if not f.dead and f.see <= 0.2 and f.pos().distance_to(at) < far: f.inv = at; f.inv_t = 9.0; f.gt = 0; used("police", "pebble")

# ---------- coin, bell, doors, tram, tunnel, carter, boats
func _pay(f: Foe) -> void:
	g.S.coins -= 1; used("police", "coin"); g.snd.play("drop", 0.4); g.say("He looks at the coin, then at the wall. He has seen nobody.", 4)
	for q in g.foes: if not q.dead and q.pos().distance_to(f.pos()) < 13: q.paid = 60.0; q.lose()
func _into(id: String, to: Vector2, text: String) -> void: used("books", id); g.snd.play("door" if id == "doors" else "cloth", 0.8); _far(to, text)
func _far(to: Vector2, text := "") -> void:
	var f := func():
		Town.up = false; g.S.up = false; g.hero.root.position = Town.push(Town.on(to.x, to.y)); g.hero.last = Vector3.INF; g.cam_y = g.hero.root.position.y; g.vel = Vector3.ZERO; g.keys.clear(); for q in g.foes: if q.pos().distance_to(g.hero.root.position) > 18: q.lose()
		if to.y < -300: for q in g.foes.duplicate(): if not q.dead and q.pos().distance_to(g.hero.root.position) > 70: q.m.free_it(); g.foes.erase(q)
		if text != "": g.say(text, 5)
	if g.bot: f.call()
	else: g._dark(f)
func _brought() -> void: used("books", "sent"); g.S.got = 1; g.city.g.book.visible = false; g.snd.play("books", 0.8); g.say('Father Ghevont: "Three hundred families are in those books. They must not have them. Yusuf the boatman waits below the bridge."', 7); g.check()
func _bell() -> void:
	g.S.bell = 1; for i in 4: g.snd.play("bell", 1.0, Vector3(80, 38, -136), 1.0, i * 1.1, 4.0)
	g.say("The bell! Every house on the list hears it. So do the police.", 5); for i in Town.d.doors.size(): _warn(i, "bell", "")
	for f in g.foes: if not f.dead: f.inv = Town.on(80, -129); f.inv_t = 40.0
	Foe.make(g, "polis", -96, 0, 64.0); Foe.make(g, "polis", -160, 0, 86.0); Foe.make(g, "jandarma", -94, 0, 88.0); for f in g.foes: f.inv = Town.on(80, -129); f.inv_t = maxf(f.inv_t, 30.0)
func _board() -> void: aboard = true; used("police", "tram"); g.city.tram.wait = minf(g.city.tram.wait, 1.5); g.hero.deck = true; g.hero.set_gun(""); for f in g.foes: f.lose()
func _alight() -> void: aboard = false; g.hero.deck = false; var z: float = g.city.tram.z; g.hero.root.position = Town.push(Town.on(Town.cx(z) + 2.4, z)); g.hero.last = Vector3.INF; g.hero.set_gun("" if g.S.hid else g.S.w)
func _tunnel() -> void: used("quay", "tunnel"); g.snd.play("tram", 0.7); _far(Vector2(26, -334), "The Tünel, 1875. Nine minutes on foot, a minute and a half below ground.")
func _carter() -> void: g.S.coins -= 1; used("quay", "carter"); g.snd.play("cart", 0.7); _far(Vector2(-14, -335), "The carter asks nothing. The hay smells of summer.")
func _light() -> void: g.S.lit = 1; used("leave", "light"); g.S.hold = minf(g.S.hold, 20.0); g.S.nw = 0.4; g.say("Out on the water an oar strikes faster.", 4)
func _other(id: String) -> void:
	if not (id == "steamer" and g.S.coat): g.S.coins -= 2
	used("leave", id); g.S.by = id; g._finish()

# ---------- each frame, before the player's own step; true: he is busy with one of these and does not walk
func step(dt: float) -> bool:
	_pebble(dt); var S: Dictionary = g.S; var h: Man = g.hero
	if not climbing.is_empty():
		var L: Dictionary = climbing.L; climbing.t += dt; var n := Vector3(L.nx, 0, L.nz); var y0 := Town.gh(L.z); var foot := Vector3(L.x, y0, L.z) + n * 0.42; var top := Vector3(L.x, Town.gh(L.z) + ROOFY, L.z) - n * 0.95; var T := 4.3; var u: float = clampf(climbing.t / T, 0, 1); if not climbing.up: u = clampf(1 - (climbing.t - 0.5) / T, 0, 1)
		h.climb = true; h.climb_y = u * ROOFY; var p := foot + Vector3.UP * h.climb_y; var over: float = clampf((climbing.t - T) / 0.55, 0, 1) if climbing.up else clampf(1 - climbing.t / 0.5, 0, 1)
		if climbing.t < 0.9: g.yaw = lerp_angle(g.yaw, atan2(L.nx, L.nz) + 0.35, minf(1, dt * 5))
		if over > 0: h.climb = false; p = (foot + Vector3.UP * ROOFY).lerp(top, over) + Vector3.UP * sin(PI * over) * 0.55
		if h.weapon != "": h.set_gun("")
		h.root.position = p; h.root.rotation.y = lerp_angle(h.root.rotation.y, atan2(-L.nx, -L.nz), minf(1, dt * 10)); h.tw = 0; h.hop = over > 0; h.hop_p = over; g.vel = Vector3.ZERO; g.cam_y = p.y; h.pose(dt, 0, 0); if fmod(climbing.t, 0.45) < dt: g.snd.play("step", 0.25)
		if climbing.t > T + 0.55: S.up = climbing.up; climbing = {}; h.climb = false; h.hop = false; h.last = Vector3.INF; h.set_gun("" if S.hid else S.w); if not S.up: h.root.position = Town.push(Town.on(L.x + L.nx * 0.8, L.z + L.nz * 0.8))
		return true
	if not leap.is_empty():
		leap.t += dt; var u: float = minf(1, leap.t / 1.15); var p: Vector3 = (leap.a as Vector3).lerp(leap.b, u); p.y = lerpf(leap.a.y, leap.b.y, u * u) + 1.5 * sin(PI * u) * (1 - u); h.root.position = p; h.hop_p = u * 0.7; h.face_to(atan2(leap.b.x - leap.a.x, leap.b.z - leap.a.z), dt, 12); g.cam_y = p.y; h.pose(dt, 0, 0)
		if u >= 1: var i: int = leap.i; leap = {}; h.hop = false; S.up = false; _hide(i); g.fx.puff(p + Vector3.UP * 0.3, 40, Color(0.85, 0.7, 0.35, 0.9), 0.02, 1.2, 2.6, Vector3.UP, false, 5.0, 70.0); g.snd.play("fall", 0.6)
		return true
	if nest >= 0:
		nest_t += dt; var q: Dictionary = hides[nest]; h.root.position = Vector3(q.x, Town.gh(q.z), q.z); g.vel = Vector3.ZERO; g.cam_y = h.root.position.y + 0.2; if nest_t > 0.7 and (absf(g.move().x) + absf(g.move().y) > 0.3 or g.keys.get(KEY_E, false)): g.keys.erase(KEY_E); _unhide(); return false
		h.pose(dt, 0, 0, 0, 1.0); return true
	if aboard:
		var n: Node3D = g.city.g.tram; h.root.position = n.global_transform * Vector3(0.35, 0.96, 3.75); h.root.rotation.y = g.yaw + PI; h.tw = 0; g.vel = Vector3.ZERO; g.cam_y = h.root.position.y; h.pose(dt, 0, 0); return true
	return false
const ROOFY := 8.92

func story(dt: float) -> void:   # the second prompt, and what he has achieved without noticing
	var S: Dictionary = g.S; var n := second() if g.room == "" else {}; var ui: Dictionary = g.hud.ui; ui.use2.visible = not n.is_empty(); ui.ub2.visible = ui.use2.visible
	if n.is_empty(): use2_t = 0
	else:
		ui.use2.text = ("Hold L1. " if g.pad else "Hold V. ") + n.t
		if g.keys.get(KEY_V, false):
			use2_t += dt
			if use2_t > n.d: use2_t = 0; g.keys[KEY_V] = false; n.f.call()
		else: use2_t = 0
		var w: float = g.hud.F.b.get_string_size(ui.use2.text, 0, -1, 17).x; ui.ub2.position.x = -w / 2; ui.ub2.size.x = w * minf(1, use2_t / n.d) if not n.is_empty() else 0.0
	var p := P(); if g.room == "" and not busy():
		if S.got and p.z < -262 and p.z > -300 and absf(p.x - Town.cx(p.z)) < 5: used("quay", "stairs")
		if S.got and p.z < -262 and p.z > -310 and p.x < -16.5 and p.x > -22.5: used("quay", "back")
		if S.hid and g.foes.any(func(f): return not f.dead and f.see <= 0.2 and f.vis and f.pos().distance_to(p) < 11): S.pass_t = S.pass_t + dt; if S.pass_t > 4: used("police", "coat")
	if S.kills > 0: used("police", "fight")
	if g.room == "" and g.fear <= 0 and not S.tab: S.pass_h += dt; if S.pass_h > 26 and g.say_t <= 0: S.tab = 1; g.say("There is always another way. Tab shows them all.", 5)
	if S.hold > 0 and nest < 0 and S.hold < 25 and not S.lit: used("leave", "hold")
# which list matters most just now
func task() -> String:
	var q: Dictionary = g.quests.now(); if q.has("w") and P().z > -330: return q.id
	return "books" if not g.S.got else ("leave" if g.S.hold > 0 or g.S.boat or P().z < -330 else "quay")
