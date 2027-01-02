class_name Goods
# What Levon owns, finds on the fallen, buys, wears and takes against wounds. Money is silver coins; people thank him with them.

# k: what it is, n name, c price, g the thing he holds, then what it does: dmg and reach of a blade, shots and force of a gun
const ALL := {
	"knife": {"k": "knife", "n": "Typesetter's knife", "hy": "Գրաշարի դանակ", "c": 4, "g": "knife", "dmg": 1.0, "r": 0.0, "sp": 1.0, "t": "It cut lead and string all day. Light, quick, and nobody looks at it twice."},
	"dagger": {"k": "knife", "n": "Silver-mounted dagger", "hy": "Արծաթազարդ դաշույն", "c": 16, "g": "ph_dagger", "dmg": 1.35, "r": 0.12, "sp": 0.9, "t": "Forged for a collector. Longer and heavier, goes through a greatcoat."},
	"sabre": {"k": "sabre", "n": "Police sabre", "hy": "Ոստիկանական թուր", "c": 18, "g": "sabre", "dmg": 1.0, "r": 0.0, "sp": 1.0, "t": "The one they all carry. Balanced for a cut from the shoulder."},
	"shashka": {"k": "sabre", "n": "Caucasian shashka", "hy": "Կովկասյան շաշկա", "c": 30, "g": "ph_sabre", "dmg": 1.25, "r": 0.05, "sp": 0.93, "t": "No guard, all edge. Brought home from the eastern front."},
	"estoc": {"k": "sabre", "n": "Long thrusting sword", "hy": "Երկար սուր", "c": 42, "g": "ph_estoc", "dmg": 1.2, "r": 0.40, "sp": 0.84, "t": "Out of an antiquary's window. Nobody reaches further."},
	"revolver": {"k": "revolver", "n": "Nagant revolver", "hy": "Նագան ատրճանակ", "c": 24, "g": "revolver", "t": "Seven shots. Loud enough for the whole quarter."},
	"rifle": {"k": "rifle", "n": "Infantry rifle", "hy": "Հետևակային հրացան", "c": 40, "g": "rifle", "t": "Five shots, and one is enough."},
	"shot7": {"k": "shots", "n": "Seven revolver cartridges", "hy": "Յոթ փամփուշտ", "c": 3, "g": "", "for": "revolver", "n_": 7, "t": "In a twist of newspaper."},
	"shot5": {"k": "shots", "n": "Five rifle cartridges", "hy": "Հինգ փամփուշտ", "c": 4, "g": "", "for": "rifle", "n_": 5, "t": "On a clip, ready to load."},
	"bandage": {"k": "med", "n": "Bandage and iodine", "hy": "Վիրակապ և յոդ", "c": 2, "g": "", "hp": 45, "t": "Press T when you are hurt. Gives back almost half of your strength."},
	"tonic": {"k": "med", "n": "Doctor's tonic", "hy": "Բժշկի թուրմ", "c": 5, "g": "", "hp": 100, "t": "Bitter. Puts a man back on his feet at once."},
	"w_work": {"k": "wear", "n": "Typesetter's waistcoat", "hy": "Գրաշարի հագուստ", "c": 0, "g": "", "as": "", "hush": 1.0, "t": "Linen shirt, wool waistcoat, ink on the cuffs. His own."},
	"w_fish": {"k": "wear", "n": "Fisherman's jersey", "hy": "Ձկնորսի հագուստ", "c": 8, "g": "", "as": "m_fisher", "hush": 0.75, "t": "Smells of the Golden Horn. People look away first."},
	"w_sail": {"k": "wear", "n": "Sailor's suit", "hy": "Նավաստու հագուստ", "c": 12, "g": "", "as": "m_sailor", "hush": 0.65, "t": "Every second man near the quay wears one."},
	"w_wait": {"k": "wear", "n": "Waiter's black and white", "hy": "Մատուցողի հագուստ", "c": 16, "g": "", "as": "m_waiter", "hush": 0.55, "t": "He is late for his shift, and everybody can see it."},
	"w_gent": {"k": "wear", "n": "Gentleman's grey suit", "hy": "Պարոնի մոխրագույն կոստյում", "c": 26, "g": "", "as": "m_levantine", "hush": 0.45, "t": "English cloth, stiff collar. A policeman says sir before he asks."},
	"w_pol": {"k": "wear", "n": "Policeman's tunic", "hy": "Ոստիկանի համազգեստ", "c": 0, "g": "", "as": "polis", "hush": 0.25, "t": "Taken from a man who will not need it. They see the uniform, not the face."},
}
const SHOP := {
	"bag": {"n": "His bag", "hy": "Պայուսակ", "L": []},
	"farm": {"n": "The pharmacy", "hy": "Դեղատուն", "L": ["bandage", "tonic"]},
	"arms": {"n": "The gunsmith", "hy": "Զինագործ", "L": ["knife", "dagger", "sabre", "shashka", "estoc", "revolver", "shot7", "rifle", "shot5"]},
	"tail": {"n": "The tailor", "hy": "Դերձակ", "L": ["w_work", "w_fish", "w_sail", "w_wait", "w_gent"]},
}
var g: Node
var shop := ""
var at := 0
var said := ""
var spin := 0.0

func _init(main: Node) -> void: g = main
static func poor() -> Dictionary: return {"own": ["w_work"], "use": {}, "med": {"bandage": 0, "tonic": 0}, "wear": "w_work", "coins": 3, "w": "knife", "hid": true, "am": {"revolver": 0, "rifle": 0}, "res": {"revolver": 0, "rifle": 0}}
static func armed() -> Dictionary: return {"own": ["knife", "revolver", "w_work"], "use": {"knife": "knife", "revolver": "revolver"}, "med": {"bandage": 0, "tonic": 0}, "wear": "w_work"}
func has(k: String) -> bool: return g.S.use.has(k) or (k == "rifle" and g.S.has == 1) or (k == "sabre" and g.S.get("sab", 0) == 1)
func any() -> String:
	for k in ["revolver", "sabre", "knife", "rifle"]: if has(k): return k
	return ""
func stat(what: String, other: float) -> float: return ALL.get(g.S.use.get(g.S.w, ""), {}).get(what, other)
func hush() -> float: return ALL.get(g.S.wear, {}).get("hush", 1.0)

# he gets it, whoever it came from, and holds on to the better one
func take(id: String, wield := true) -> void:
	var q: Dictionary = ALL[id]; var S: Dictionary = g.S
	match q.k:
		"shots": S.res[q.for] = mini(56 if q.for == "revolver" else 30, S.res[q.for] + int(q.n_)); return
		"med": S.med[id] += 1; return
		"wear": if not S.own.has(id): S.own.append(id)
		_:
			if not S.own.has(id): S.own.append(id)
			if wield or not S.use.has(q.k): S.use[q.k] = id
			if q.k == "sabre": S.sab = 1
			if q.k == "rifle": S.has = 1
	skins()
func wear(id: String, show := true) -> void:
	g.S.wear = id
	if show: look(id)
func look(id: String) -> void: g.hero.outfit(ALL[id]["as"])
func skins() -> void:
	for k in g.S.use: g.hero.skin[k] = ALL[g.S.use[k]].g if ALL[g.S.use[k]].g != "rifle" else "ph_rifle"
func begin() -> void: skins(); look(g.S.wear)

# ---------- his own knife, waiting on the stool before the printing house
var stool: Node3D
var blade: Node3D
const KNIFE := Vector2(4.2, 0.8)
func lay() -> void:
	if stool == null:
		stool = (load("res://ph/wooden_stool_01/wooden_stool_01.gltf") as PackedScene).instantiate(); g.add_child(stool); stool.position = Town.on(KNIFE.x, KNIFE.y)
		blade = (load("res://assets/knife.glb") as PackedScene).instantiate(); g.add_child(blade); var h := 0.0; for o in stool.find_children("*", "MeshInstance3D", true, false): h = maxf(h, (o.transform * o.mesh.get_aabb()).end.y)
		blade.position = stool.position + Vector3(0, h + 0.015, 0); blade.rotation = Vector3(0, 0.9, PI / 2)
	blade.visible = not g.S.own.has("knife")
func near_knife() -> Dictionary:
	if g.S.own.has("knife") or Vector2(g.hero.root.position.x, g.hero.root.position.z).distance_to(KNIFE) > 1.7: return {}
	return {"t": "Take your knife", "d": 0.4, "f": func(): take("knife"); blade.visible = false; g.snd.play("sabre", 0.4, null, 1.6); g.say("Your own knife. It has cut string and lead for six years. Press F to draw it.", 5)}

# ---------- a fallen policeman: whatever he carried is there for the taking
func body() -> Foe:
	var P: Vector3 = g.hero.root.position; var b: Foe = null; var D := 1.7
	for f: Foe in g.foes: if f.dead and not f.robbed and f.dt0 > 0.8 and f.dt0 < 40: var d := f.pos().distance_to(P); if d < D: D = d; b = f
	return b
func search(f: Foe) -> void:
	f.robbed = true; var S: Dictionary = g.S; var c: int = randi_range(1, 3) + (4 if f.kind == "komiser" else 0); S.coins += c; var L: Array[String] = ["%d coin%s" % [c, "" if c == 1 else "s"]]; var new := ""
	var w: Array = {"polis": ["revolver"], "jandarma": ["rifle"], "sabre": ["sabre"], "komiser": ["revolver", "sabre"]}[f.kind]
	for id: String in w:
		if not S.use.has(ALL[id].k): take(id); new = id; L.append("his " + {"revolver": "revolver", "rifle": "rifle", "sabre": "sabre"}[id])
	if "revolver" in w: var n := randi_range(3, 7); S.res.revolver = mini(56, S.res.revolver + n); L.append("%d cartridges" % n)
	if "rifle" in w: S.res.rifle = mini(30, S.res.rifle + 5); L.append("5 rifle cartridges")
	if f.kind == "polis" and not S.own.has("w_pol"): take("w_pol"); L.append("his tunic (I: the bag)")
	if randf() < 0.22: S.med.bandage += 1; L.append("a bandage")
	g.snd.play("cloth", 0.7); g.snd.play("drop", 0.4, null, 1.4, 0.25); g.say("Found: " + ", ".join(L) + "." + (" Press %s." % {"revolver": "1", "rifle": "2", "sabre": "4"}[new] if new != "" else ""), 5)

# ---------- against wounds
func heal() -> void:
	var S: Dictionary = g.S
	if S.hp >= 99: return
	var id := "tonic" if (S.hp < 35 and S.med.tonic > 0) or S.med.bandage == 0 else "bandage"
	if S.med[id] <= 0: g.say("Nothing left against wounds. The pharmacies sell bandages.", 3); return
	use(id); g.say("%s. %d left." % [ALL[id].n, S.med[id]], 2.5)
func use(id: String) -> void:
	if g.S.hp >= 99 or g.S.med[id] <= 0: return
	g.S.med[id] -= 1; g.S.hp = minf(100, g.S.hp + ALL[id].hp); g.last_hit = 9.0; g.snd.play("cloth", 0.9)

# ---------- in the shop: what hangs on the wall is put into his hands, what lies on the counter stands in the list
var p0 := Vector3.ZERO
var w0 := ""
func open(k: String) -> void:
	if k != "bag" and not g.S.deed.has(k): g.S.deed.append(k)
	shop = k; at = 0; said = ""; spin = 0.0; p0 = g.hero.root.position; w0 = g.hero.weapon; g.keys.clear(); g.show_mode("shop"); _show()
var bag: Array = []
func list() -> Array: return bag if shop == "bag" else SHOP[shop].L
func open_bag() -> void:
	if g.ways.busy() or g.S.up or g.fight.fighting(): return
	bag = []
	for id: String in ALL: if g.S.own.has(id) or (ALL[id].k == "med" and g.S.med[id] > 0): bag.append(id)
	open("bag")
func close() -> void:
	shop = ""; g.keys.clear(); g.hero.duel = false; g.hero.fs = 0.0; skins(); look(g.S.wear); g.hero.set_gun(""); g.hero.root.position = p0; g.hero.last = Vector3.INF; g.show_mode("play"); g.cd = 0.4
func move(d: int) -> void: at = posmod(at + d, list().size()); said = ""; g.snd.play("cloth", 0.3); _show()
func _show() -> void:
	var q: Dictionary = ALL[list()[at]]; look(g.S.wear); skins()
	if q.k == "wear": g.hero.set_gun(""); look(list()[at])
	elif q.g != "": g.hero.skin[q.k] = q.g if q.g != "rifle" else "ph_rifle"; g.hero.set_gun(""); g.hero.set_gun(q.k); g.snd.play("sabre", 0.25, null, 1.4) if q.k in ["knife", "sabre"] else g.snd.play("bolt" if q.k == "rifle" else "reload", 0.35)
	else: g.hero.set_gun("")
func price(id: String) -> int: return 0 if g.S.own.has(id) or shop == "bag" else int(ALL[id].c)
func state(id: String) -> String:
	var q: Dictionary = ALL[id]
	if q.k == "med": return "%d in the bag" % g.S.med[id]
	if q.k == "shots": return "%d left" % (g.S.res[q.for] + g.S.am[q.for])
	if q.k == "wear": return "on him" if g.S.wear == id else ("his" if g.S.own.has(id) else "")
	return "in use" if g.S.use.get(q.k, "") == id else ("his" if g.S.own.has(id) else "")
func buy() -> void:
	var id: String = list()[at]; var q: Dictionary = ALL[id]; var c := price(id)
	if shop == "bag" and q.k == "med": use(id); said = "He feels better."; if g.S.med[id] <= 0: bag.erase(id); at = mini(at, bag.size() - 1)
	if shop == "bag" and q.k == "med": _show(); return
	if g.S.coins < c: said = "Not enough coins. People who are helped pay, and so do the fallen."; g.snd.play("dry", 0.4); return
	g.S.coins -= c; take(id)
	if q.k == "wear": wear(id); for f in g.foes: if f.see <= 0.2: f.sus = 0.0
	said = ("Bought." if c > 0 else "Yours already: he takes it."); g.snd.play("drop" if c > 0 else "cloth", 0.5, null, 1.3); _show()
func step(dt: float) -> void:
	var h: Man = g.hero; var q: Dictionary = ALL[list()[at]]
	if shop == "bag":
		spin += (g.key(KEY_D, KEY_RIGHT) - g.key(KEY_A, KEY_LEFT)) * dt * 2.2; h.root.position = p0; h.root.rotation.y = g.yaw + 0.35 + spin; h.tw = 0; h.duel = q.k in ["knife", "sabre"]; h.look_on = false; h.show_it(true); h.pose(dt, 0, 0.0 if h.duel or h.weapon == "" else 0.75, 0.12)
		var f := Vector3(sin(g.yaw), 0, cos(g.yaw)); var e := p0 + f * 2.15 + Vector3(0, 1.42, 0); g.cam.global_position = e; g.cam.look_at(p0 + Vector3(0, 1.06, 0) - Vector3(f.z, 0, -f.x) * 0.8); g.cam.fov = 50.0; return
	var X: float = Town.d.rx[g.room]; var Y := Town.gh(5); var Z: float = Town.d.rz; spin += dt * 0.5 + (g.key(KEY_D, KEY_RIGHT) - g.key(KEY_A, KEY_LEFT)) * dt * 2.2
	h.root.position = Vector3(X + 0.55, Y, Z - 2.5); h.root.rotation.y = 0.35 * sin(spin * 1.3) if q.k != "wear" else spin; h.tw = 0; h.duel = q.k in ["knife", "sabre"]; h.look_on = false; h.show_it(true); h.pose(dt, 0, 0.0 if h.duel or h.weapon == "" else 0.75, 0.12)
	if g.keeper: g.keeper.pose(dt, 0, 0)
	var c := Vector3(X - 0.15, Y + 1.42, Z - 0.35); g.cam.global_position = g.cam.global_position.lerp(c, minf(1, dt * 6)); g.cam.look_at(Vector3(X - 0.28, Y + 1.06, Z - 2.5)); g.cam.fov = lerpf(g.cam.fov, 50.0, minf(1, dt * 6))

# ---------- the gunsmith's room: Levon's street did not have one
const WAY := 33
static func plan(j: Dictionary) -> void:
	var e: Dictionary = j.ways[WAY]; e.k = "arms"; j.rx["arms"] = 1520; var q := {"w": 7.0, "d": 7.4, "h": 3.4, "s": [[-3.5, 3.5, 6.75, 7.4, 2.6], [-1.9, 1.9, 4.55, 5.35, 1.0], [-3.5, -2.6, 1.6, 4.4, 1.2], [2.75, 3.5, 1.2, 3.1, 2.3], [2.9, 3.5, 3.5, 4.2, 2.1]], "keep": [0.3, 5.95, 0], "lamps": [[-1.3, 4.3, 2.5], [1.4, 4.3, 2.5], [-2.6, 2.6, 1.7]]}
	j.rooms["arms"] = q; j.room["arms"] = ["the gunsmith", "c_alfred", "Look, hold it, weigh it in your hand. I have not seen you.", "Ask what he hears"]
	var X := 1520.0; var Z: float = j.rz; j.lanes.append({"d": "R", "x0": X - q.w / 2, "x1": X + q.w / 2, "z0": Z - q.d + 0.02, "z1": Z - 0.02})
	for s in q.s: j.obst.append({"x": X + (s[0] + s[1]) / 2, "z": Z - (s[2] + s[3]) / 2, "r": 0, "hx": (s[1] - s[0]) / 2, "hz": (s[3] - s[2]) / 2, "y0": 29, "y1": 30 + s[4], "up": 0})
static func _tex(n: String, k: float, c := Color.WHITE) -> StandardMaterial3D:
	var m := StandardMaterial3D.new(); m.albedo_texture = load("res://ph/tex/%s_d.jpg" % n); m.albedo_color = c; m.normal_enabled = true; m.normal_texture = load("res://ph/tex/%s_n.jpg" % n); var a: Texture2D = load("res://ph/tex/%s_a.jpg" % n)
	m.roughness_texture = a; m.roughness_texture_channel = BaseMaterial3D.TEXTURE_CHANNEL_GREEN; m.ao_enabled = true; m.ao_texture = a; m.uv1_triplanar = true; m.uv1_world_triplanar = true; m.uv1_scale = Vector3.ONE / k; return m
static func room(city: City) -> void:
	var q: Dictionary = Town.d.rooms.arms; var R := Node3D.new(); R.name = "r_arms"; city.add_child(R); city.g["r_arms"] = R; R.visible = false; var O := Vector3(Town.d.rx.arms, Town.gh(5), Town.d.rz); R.position = O
	var box := func(x: float, y: float, z: float, w: float, h: float, d: float, m: Material) -> void: var o := MeshInstance3D.new(); var b := BoxMesh.new(); b.size = Vector3(w, h, d); o.mesh = b; o.material_override = m; o.position = Vector3(x, y, -z); R.add_child(o)
	var W: float = q.w; var D: float = q.d; var H: float = q.h; var wood := _tex("dark_wood", 1.6, Color(0.42, 0.40, 0.38)); var panel := _tex("dark_paneled_wood", 2.4, Color(0.62, 0.72, 0.72)); var wall := _tex("plastered_wall_04", 2.2, Color(0.34, 0.44, 0.36)); var top := _tex("plastered_wall_04", 2.6, Color(0.55, 0.52, 0.46)); var floor_ := _tex("herringbone_parquet", 1.7, Color(0.56, 0.54, 0.48)); var cloth := _tex("poly_wool_herringbone", 0.5, Color(0.42, 0.10, 0.09))
	box.call(0, -0.05, D / 2, W, 0.1, D, floor_); box.call(0, H + 0.05, D / 2, W, 0.1, D, top)
	for s: float in [-1.0, 1.0]: box.call(s * (W / 2 + 0.05), H / 2, D / 2, 0.1, H, D, wall); box.call(s * (W / 2 - 0.02), 0.62, D / 2, 0.04, 1.24, D, panel); box.call(s * (W / 2 - 0.035), 1.27, D / 2, 0.07, 0.06, D, wood); box.call(s * (W / 2 - 0.03), 0.07, D / 2, 0.06, 0.14, D, wood)
	box.call(0, H / 2, D + 0.05, W, H, 0.1, wall); box.call(0, H / 2, -0.05, W, H, 0.1, wall); box.call(0, 0.62, 0.02, W, 1.24, 0.04, panel); box.call(0, 1.27, 0.03, W, 0.06, 0.07, wood)
	for i in 4: box.call(0, H - 0.09, 0.9 + i * 1.9, W, 0.18, 0.16, wood)
	# the door he came in by, and the wall of weapons: dark boards, a red leather field
	box.call(0, 1.1, 0.05, 1.05, 2.2, 0.06, wood); box.call(0, 1.95, D - 0.03, 4.3, 1.9, 0.06, wood); box.call(0, 1.95, D - 0.065, 4.05, 1.65, 0.02, cloth)
	var put := func(n: String, x: float, y: float, z: float, ry := 0.0, k := 1.0) -> Node3D: var o: Node3D = (load("res://ph/%s/%s.gltf" % [n, n]) as PackedScene).instantiate(); R.add_child(o); o.position = Vector3(x, y, -z); o.rotation.y = ry; o.scale = Vector3.ONE * k; return o
	var hang := func(n: String, x: float, y: float, a: float) -> void: var o: Node3D = (load("res://assets/%s.glb" % n) as PackedScene).instantiate(); R.add_child(o); o.transform = Transform3D(Basis(Vector3.BACK, a) * Basis(Vector3.UP, PI / 2), Vector3(x, y, -(D - 0.12)))
	hang.call("ph_rifle", -0.35, 2.52, 0.0); hang.call("ph_rifle", -0.35, 2.28, 0.0); hang.call("ph_sabre", -1.5, 1.62, 0.55); hang.call("ph_sabre", -0.72, 1.62, 2.59); hang.call("ph_estoc", 0.25, 1.95, 0.0); hang.call("sabre", 0.25, 1.68, 0.06); hang.call("ph_dagger", 0.4, 1.38, 0.0); hang.call("ph_dagger", 0.95, 1.38, 0.0); hang.call("knife", 1.5, 1.38, 0.0)
	# counter, bench, cabinet, clock, and a hundred small things
	box.call(0, 0.48, 4.95, 3.7, 0.96, 0.7, panel); box.call(0, 0.985, 4.95, 3.86, 0.05, 0.84, wood); box.call(0.0, 1.014, 4.9, 1.5, 0.012, 0.5, cloth)
	put.call("CashRegister_01", -1.35, 1.01, 5.0, 0.15, 0.72); put.call("vintage_oil_lamp", 1.55, 1.01, 5.05, 0.0, 0.62); put.call("ammo_box", 1.05, 1.01, 5.05, 0.5, 0.7)
	for i in 2: var o: Node3D = (load("res://assets/%s.glb" % ["revolver", "ph_dagger"][i]) as PackedScene).instantiate(); R.add_child(o); o.transform = Transform3D(Basis(Vector3.UP, 1.1 + i * 0.6) * Basis(Vector3.BACK, PI / 2), Vector3(-0.3 + i * 0.5, 1.045, -4.85))
	box.call(-3.05, 0.82, 3.0, 0.85, 0.07, 2.7, wood); for s: float in [1.75, 4.25]: box.call(-3.05, 0.4, s, 0.7, 0.8, 0.1, wood)
	put.call("bench_vice_01", -2.85, 0.855, 2.1, PI / 2); put.call("hand_plane_no4", -3.1, 0.855, 2.7, 1.2); put.call("cross_pein_hammer", -2.9, 0.86, 3.2, 0.4); put.call("vintage_hand_drill", -3.1, 0.86, 3.6, 1.0); put.call("small_oil_can_01", -3.2, 0.855, 2.35, 0.0); put.call("vintage_oil_lamp", -3.2, 0.855, 4.05, 0.0, 0.6); put.call("screwdrivers_02", -2.9, 0.86, 3.75, 0.2)
	put.call("vintage_cabinet_01", 3.12, 0.0, 2.15, -PI / 2, 0.92); put.call("vintage_grandfather_clock_01", 3.15, 0.0, 3.85, -PI / 2, 0.95); put.call("old_military_crate", 2.5, 0.0, 6.3, 0.2); put.call("wooden_stool_01", -2.1, 0.0, 2.4, 0.5); put.call("bull_head", 0.0, 2.72, 0.12, 0.0); put.call("fancy_picture_frame_01", -2.2, 1.9, 0.07, 0.0)
	for l in q.lamps: city.lamps.append([O.x + l[0], O.y + l[2], O.z - l[1]])
