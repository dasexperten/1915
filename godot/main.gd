extends Node3D
# 1915, the whole game in Godot: rules, story, player, camera, townspeople. The city, the people, the sounds and the words come from
# the browser version by export_from_game.mjs; town.gd is the ground plan, city.gd the picture, foe.gd the police, civ.gd the townspeople,
# body.gd how bodies move, hud.gd everything on the glass, sound.gd what is heard.

var city: City
var snd: Sound
var fx: Fx
var hud: Hud
var birds: Birds
var ways: Ways
var quests: Quests
var cam: Camera3D
var hero: Man
var yusuf: Man
var sexton: Man
var pack: Node3D
var stow := {}
var S := {}
var save := {}
var mode := "load"
var room := ""
var foes: Array = []
var crowd: Array = []
var sits: Array = []
var npcs: Array = []
var timers: Array = []
var now := 0.0
var fear := 0.0
var yaw := 0.0
var pit := 0.0
var ads := 0.0
var aim_t := 0.0
var near_wall := false
var corner_t := 0.0
var cd := 0.0
var rel := 0.0
var recoil := 0.0
var shake := 0.0
var hit_t := 0.0
var last_hit := 9.0
var dash := Vector3.ZERO
var dash_t := 0.0
var roll_t := 0.0
var busy_t := 0.0
var hop := {}
var vel := Vector3.ZERO
var crouch := false
var firing := false
var say_t := 0.0
var say_sh := false
var bark_t := 6.0
var tell_t := 14.0
var civ_cd := 0.0
var civ_t := 0.0
var crowd_t := 0.0
var next_c := 0
var conv := {}
var tk := {}
var cine := {}
var slow := 1.0
var cam_d := 2.8
var cam_y := 0.0
var back_t := 0.0
var dare_t := 0.0
var use_t := 0.0
var use_n := ""
var pull := {}
var end_t := 0.0
var pro_t := 0.0
var pro_a: AudioStreamPlayer
var pro_m: AudioStreamPlayer
var card_t := 0.0
var room_t := 0.0
var keeper: Man
var guests: Array = []
var place_t := 0.0
var row_a := 0.1
var row_p := 1.0
var taken_t := 0.0
var quiet := false
var keys := {}
var args := OS.get_cmdline_user_args()
var bot: Bot

func after(s: float, f: Callable) -> void: timers.append([s, f])
func talking() -> bool: return mode == "talk" or not conv.is_empty() or crowd.any(func(c): return c.bark > 0)

func _ready() -> void:
	quiet = args.has("quiet"); if quiet: get_window().unfocusable = true
	get_window().title = "1915"; hud = Hud.new(); hud.g = self; add_child(hud); hud.menu(); snd = Sound.new(); snd.main = self; cam = Camera3D.new(); cam.fov = 60; cam.near = 0.08; cam.far = 2400; add_child(cam); cam.make_current()
	await get_tree().process_frame; await get_tree().process_frame
	var plan: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/game.json")); Goods.plan(plan); plan.card.press[1] = String(plan.card.press[1]).replace("with a revolver and the last proof sheet.", "with empty hands and the last proof sheet. Your knife is still on the stool in front."); Town.ready(plan); goods = Goods.new(self); Man.data = Town.d; Man.stage = self; add_child(snd); fx = Fx.new(); add_child(fx); birds = Birds.new()
	Town.d.gun.sabre = {"n": "Sabre", "cap": 0, "dmg": 26, "rate": 0.6, "rel": 1, "spread": 0, "kick": 0}; fight = Melee.new(self); hero = Man.new("levon"); hero.root.position = Town.on(9, -225.6); snd.tr.menu.p.play()
	city = City.new(); city.st = JSON.parse_string(FileAccess.get_file_as_string("res://assets/street.json")); city.fx = fx; add_child(city); city.add_child(birds); city.light(); city.time(0.12); city.visible = false
	await city.build(func(x): hud.ui.go.text = "Lighting the lamps  %d%%" % roundi(x * 70); await get_tree().process_frame)
	Town.body(self); Town.space = get_world_3d().direct_space_state; var i := 0
	for n in Town.d.faces: if Man.has(n): Man.load_one(n); i += 1; hud.ui.go.text = "Lighting the lamps  %d%%" % (66 + i * 32 / 40); await get_tree().process_frame
	ways = Ways.new(self); quests = Quests.new(self); hud.build(); _people(); S = fresh(); save = S.duplicate(true); city.visible = true; get_viewport().scaling_3d_mode = Viewport.SCALING_3D_MODE_FSR; get_viewport().fsr_sharpness = 1.2; set_quality(clampi(FileAccess.get_file_as_string("user://quality2.txt").to_int(), 0, 6) if FileAccess.file_exists("user://quality2.txt") else 2)
	await get_tree().physics_frame; await get_tree().physics_frame; mode = "menu"; hud.show_mode("menu"); hud.ui.go.text = "Go out into the street"; hud.ui.go.disabled = false
	# smoke, sparks and blood once before the start, so the first shot does not stop the picture
	var w := cam.global_position - cam.global_basis.z * 5; fx.muzzle(w, Vector3.UP); fx.dust(w, Vector3.UP); fx.sparks(w); fx.blood(w, Vector3.UP); fx.tracer(w, w + Vector3(0, 0, -3)); fx.drops.map(func(q): q.t = minf(q.t, 0.1))
	if args.size() > 0: bot = Bot.new(); bot.g = self; add_child(bot); bot.begin(args)

func _people() -> void:
	hero.on_step = func(p, v): snd.play("run" if v > 3 else "step", 0.3 if v > 3 else 0.2); if v > 5: fx.puff(p + Vector3.UP * 0.05, 4, Color(0.72, 0.66, 0.55, 0.16), 0.06, 0.45, 0.5)
	pack = (load("res://assets/pack.glb") as PackedScene).instantiate(); var b := BoneAttachment3D.new(); b.bone_name = "Spine01"; hero.sk.add_child(b); b.add_child(pack); var q: Dictionary = Town.d.pack; pack.position = Vector3(q.p[0], q.p[1], q.p[2]); pack.quaternion = Quaternion(q.q[0], q.q[1], q.q[2], q.q[3]).normalized(); pack.visible = false
	for k in ["r", "w", "v", "o"]:
		var n: Node3D = (load("res://assets/stow_%s.glb" % k) as PackedScene).instantiate(); var e: Dictionary = Town.d.stow["r" if k == "w" else k]; var at := b
		if k in ["v", "o"]: at = BoneAttachment3D.new(); at.bone_name = "Hips"; hero.sk.add_child(at)
		at.add_child(n); n.position = Vector3(e.p[0], e.p[1], e.p[2]); n.quaternion = Quaternion(e.q[0], e.q[1], e.q[2], e.q[3]).normalized(); n.visible = false; stow[k] = n
	yusuf = Man.new("yusuf"); yusuf.deck = true; yusuf.loop("sit"); sexton = Man.new("m_priest"); sexton.st = 2; sexton.gait = Town.d.gait.m_priest; sexton.root.position = Town.on(Town.d.church.x + 0.3, Town.d.church.z - 1.5); sexton.root.rotation.y = -PI / 2; _sit_down()

func _sit_down() -> void:
	for q in sits: q.gone()
	sits.clear()
	for n in Town.d.seat:
		var t: Variant = Town.d.seat[n]; var bench := t is Array; var q: Dictionary = {"x": t[0], "z": t[1], "a": t[2], "y": Town.gh(t[1]) + 0.12 + t[3] * 0.93} if bench else Town.d.seats[int(t)]
		var c := Civ.new(); c.g = self; c.m = Man.new(n); c.seat = true; c.m.deck = true; var sk := "sitf" if n.begins_with("w_") else ("drink" if n == "m_printer" else "sit"); c.m.loop(sk); var e := 0.04 if bench else -0.07; c.m.root.position = Vector3(q.x + sin(q.a) * e, q.y - (0.24 if bench else 0.4) + (-0.075 if sk == "sitf" else (0.055 if sk == "drink" else 0.0)), q.z + cos(q.a) * e); c.m.root.rotation.y = q.a; sits.append(c)
	for n in Town.d.post:
		var t: Dictionary = Town.d.post[n]; var c := Civ.new(); c.g = self; c.m = Man.new(n); c.post = t; if t.get("dress", 0): c.m.dress(n == "m_fisher")
		c.m.st = int(t.get("st", 0)); c.m.root.position = Town.on(t.x, t.z); c.m.root.rotation.y = t.a
		for w in ["broom", "jug"]: if t.has(w): c.m.prop = (load("res://assets/%s.glb" % w) as PackedScene).instantiate(); add_child(c.m.prop)
		sits.append(c)

func fresh() -> Dictionary: return {"x": -1.6, "z": 4.0, "hp": 100.0, "got": 0, "warned": [], "kills": 0, "w": "revolver", "am": {"revolver": 7, "rifle": 0}, "res": {"revolver": 35, "rifle": 0}, "has": 0, "done": {}, "hold": 0.0, "boat": 0, "hid": false, "fails": 0, "cc": [], "card": [], "bk": [], "tk": {}, "dd": [], "pl": [], "rs2": [], "deed": [], "coat": 0, "nw": 6.0, "own": ["knife", "revolver", "w_work"], "use": {"knife": "knife", "revolver": "revolver"}, "med": {"bandage": 0, "tonic": 0}, "wear": "w_work", "idle": 0.0, "sab": 0, "lz": 4.0, "th": 0, "pb": 0, "sd": 0, "back": "", "up": false, "coins": 2, "used": {}, "asked": [], "sent": 0, "brought": 0, "bell": 0, "lit": 0, "roof1": 0, "pass_t": 0.0, "pass_h": 0.0, "tab": 0, "by": "", "qd": [], "qg": [], "qi": [], "tl": []}
var goods: Goods
func _map() -> void:
	if ways.open: ways.open = false; return
	hud.cmap.size = hud.get_viewport_rect().size if hud.cmap.size.x < 10 else hud.cmap.size; show_mode("city"); hud.cmap.open()
func check() -> void:
	if not ways.climbing.is_empty() or not ways.leap.is_empty(): after(0.3, check); return
	S.fails = 0; S.x = hero.root.position.x; S.z = hero.root.position.z; save = S.duplicate(true)

func reset(s: Dictionary) -> void:
	S = s; for f in foes: f.m.free_it()
	for c in crowd: c.gone()
	for n in npcs: n.m.free_it()
	foes.clear(); crowd.clear(); npcs.clear(); timers.clear(); conv = {}; tk = {}; cine = {}; slow = 1; if keeper: keeper.free_it()
	keeper = null; for q in guests: q.free_it()
	guests.clear(); room = ""; crowd_t = 0; fear = 0; yaw = 0; pit = 0.02; aim_t = 0; ads = 0; cd = 0; rel = 0; recoil = 0; last_hit = 9; hop = {}; roll_t = 0; dash_t = 0; busy_t = 0; vel = Vector3.ZERO; pull = {}; step_to = Vector3.INF; use_t = 0; taken_t = 0; firing = false; keys.clear(); Foe.sh_now = {}; Foe.squad.t = -99.0; tell_t = 14; say_t = 0; hud.say("")
	hero.release(); hero.dead = false; hero.cw = 0; hero.ill = 0; hero.stab = 0; hero.par = 0; hero.sw = 0; hero.rl = -1; hero.hop = false; hero.deck = false; hero.hold = []; hero.fl = Vector3.ZERO; hero.fv = Vector3.ZERO; hero.a = 0; hero.hush(); ways.reset(); quests.reset(); Town.up = S.up; hero.root.position = Town.on(S.x, S.z); Town.up = false; hero.root.rotation = Vector3(0, PI, 0); hero.last = Vector3.INF; hero.set_gun("" if S.hid else S.w); hero.show_it(true); cam_y = hero.root.position.y
	for k in Town.d.rx: city.g["r_" + k].visible = false
	city.tod = -1; city.indoors(false); city.g.book.visible = not S.got; if S.hold > 0: S.hold = 55.0
	if fight: fight.reset()
	goods.begin(); goods.lay()
	_sit_down(); save = S.duplicate(true)

func show_mode(m: String) -> void:
	mode = m; hud.show_mode(m)
	if m != "play": keys.clear(); firing = false; pad_c = false; pad_f = false
	if not quiet: Input.mouse_mode = Input.MOUSE_MODE_CAPTURED if m in ["play", "talk", "card"] and bot == null else (Input.MOUSE_MODE_HIDDEN if m in ["pro", "sail"] and bot == null else Input.MOUSE_MODE_VISIBLE)
func prologue() -> void:
	show_mode("pro"); pro_t = -1.3; pro_a = AudioStreamPlayer.new(); pro_a.stream = load("res://assets/pro.mp3"); pro_a.volume_db = 2.0; add_child(pro_a); if not quiet: pro_a.play(); pro_a.stream_paused = true
	if ResourceLoader.exists("res://assets/pro_music.mp3"): pro_m = AudioStreamPlayer.new(); pro_m.stream = load("res://assets/pro_music.mp3"); pro_m.volume_db = 2.0; add_child(pro_m); if not quiet: pro_m.play()   # under the narrator
func pro_end() -> void:
	if pro_a: pro_a.queue_free()
	pro_a = null
	if pro_m: var tw := create_tween(); tw.tween_property(pro_m, "volume_db", -50.0, 3.0); tw.tween_callback(pro_m.queue_free)
	pro_m = null
func start() -> void:
	var s := fresh(); if not quiet or args.has("poor"): s.merge(Goods.poor(), true)
	reset(s); show_mode("play"); say("They are in the next street already. The registers in Holy Trinity church list every family. Get there first.", 7); card("press"); after(7.5, func(): say("Blue doors belong to people on the list. Knock and warn them.", 5)); after(14.0, func(): if not goods.has("knife"): say("Empty hands. His knife lies on the stool before the printing house.", 5)); after(20.5, func(): say("Tab: the map of the city. I: his bag. T: a bandage.", 5))
func again() -> void:   # never back to a corner with an empty gun; after several arrests in one place they shoot a little worse
	var o := save.duplicate(true); o.hid = not o.use.has("revolver") and not o.use.has("knife"); if o.w in ["knife", "sabre"] and o.use.has("revolver"): o.w = "revolver"
	if o.use.has("revolver"): o.res.revolver = maxi(o.res.revolver, 28); o.am.revolver = 7
	if not o.use.has(o.w): o.w = "knife"
	o.fails = mini(4, o.fails + 1); reset(o); S.hp = 100.0; show_mode("play")
func go_on() -> void: show_mode("play")
func card(n: String) -> void:
	if S.card.has(n) or bot: return
	S.card.append(n); keys.clear(); firing = false; hud.ui.cimg.texture = load("res://assets/s_%s.jpg" % n); hud.ui.ct.text = Town.d.card[n][0]; hud.ui.cp.text = Town.d.card[n][1]; show_mode("card"); card_t = 0
func say(t: String, s := 4.5, sh := false, top := "") -> void: hud.say(t, top); say_t = s; say_sh = sh

# ---------- input
# a PlayStation (or any other) gamepad: left stick walks, right stick looks, L2 aims, R2 fires, R1 knife and block, L1 or the pressed left
# stick runs, cross vaults and dodges, circle crouches, square reloads, triangle held is E; the cross of arrows: up map, left revolver, right rifle, down hides
var pad := false
var pad_v := Vector2.ZERO
var pad_c := false
const PAD := {JOY_BUTTON_A: KEY_SPACE, JOY_BUTTON_X: KEY_R, JOY_BUTTON_Y: KEY_E, JOY_BUTTON_LEFT_SHOULDER: KEY_SHIFT, JOY_BUTTON_LEFT_STICK: KEY_SHIFT, JOY_BUTTON_RIGHT_SHOULDER: KEY_F, JOY_BUTTON_RIGHT_STICK: KEY_G, JOY_BUTTON_DPAD_UP: KEY_M, JOY_BUTTON_DPAD_LEFT: KEY_1, JOY_BUTTON_DPAD_RIGHT: KEY_2, JOY_BUTTON_DPAD_DOWN: KEY_H, JOY_BUTTON_START: KEY_ESCAPE, JOY_BUTTON_BACK: KEY_TAB}
func _key(k: int, on: bool) -> void: var e := InputEventKey.new(); e.physical_keycode = k as Key; e.pressed = on; _input(e)
func _pad(e: InputEvent) -> void:
	if e is InputEventJoypadButton:
		pad = true
		if e.pressed and mode in ["menu", "pause", "dead", "end"]:
			if e.button_index == JOY_BUTTON_A or (e.button_index == JOY_BUTTON_START and mode == "pause"): {"menu": prologue, "pause": go_on, "dead": again, "end": start}[mode].call(); keys.clear()
			return
		if mode == "shop":
			if e.pressed:
				match e.button_index:
					JOY_BUTTON_DPAD_UP: goods.move(-1)
					JOY_BUTTON_DPAD_DOWN: goods.move(1)
					JOY_BUTTON_A, JOY_BUTTON_Y: goods.buy()
					JOY_BUTTON_B: goods.close()
			return
		if e.button_index == JOY_BUTTON_B and mode == "play":
			if e.pressed: pad_c = not pad_c; keys[KEY_C] = pad_c
		elif e.button_index == JOY_BUTTON_B and e.pressed: _key(KEY_SPACE, true)
		elif e.button_index == JOY_BUTTON_LEFT_SHOULDER and ((hud.ui.use2.visible and pad_v.length() < 0.3) or not e.pressed): keys[KEY_V] = e.pressed; keys[KEY_SHIFT] = false   # standing it is the second prompt, walking it is the run
		elif e.button_index == JOY_BUTTON_DPAD_DOWN and fight.fighting():
			if e.pressed: fight.breathe()
		elif e.button_index == JOY_BUTTON_RIGHT_STICK and fight.fighting():
			if e.pressed: fight.target()
		elif e.button_index == JOY_BUTTON_DPAD_RIGHT and fight.has("sabre") and (S.w == "rifle" or not S.has): _key(KEY_4, e.pressed)
		elif PAD.has(e.button_index): _key(PAD[e.button_index], e.pressed)
	elif e is InputEventJoypadMotion:
		var v: float = e.axis_value; if absf(v) > 0.3: pad = true
		if mode != "play": return
		if e.axis == JOY_AXIS_TRIGGER_RIGHT: var on := v > 0.45; if on != pad_f: pad_f = on; trigger(on)
		if e.axis == JOY_AXIS_TRIGGER_LEFT: pad_l(v > 0.35)
var pad_f := false
var pad_k := false
func pad_l(on: bool) -> void:
	if fight.on():
		if on and not pad_k: fight.kick()
		pad_k = on; keys.ads = false; return
	pad_k = on
	if on and S.hid and not keys.get("ads", false): conceal()
	keys.ads = on
func _pad_step(dt: float) -> void:
	if not pad or mode != "play": pad_v = Vector2.ZERO; return
	var l := Vector2(Input.get_joy_axis(0, JOY_AXIS_LEFT_X), Input.get_joy_axis(0, JOY_AXIS_LEFT_Y)); var r := Vector2(Input.get_joy_axis(0, JOY_AXIS_RIGHT_X), Input.get_joy_axis(0, JOY_AXIS_RIGHT_Y)); pad_v = l if l.length() > 0.22 else Vector2.ZERO
	if r.length() > 0.14: var k := dt * (1.1 if ads > 0.5 else 2.7) * r.length(); yaw -= r.x * k; pit = clampf(pit - r.y * k * 0.75, -0.75, 0.75)
func _input(e: InputEvent) -> void:
	if mode == "load" or bot: return
	if e is InputEventJoypadButton or e is InputEventJoypadMotion: _pad(e); return
	if e is InputEventMouseButton or (e is InputEventKey and e.device >= 0 and e.keycode != 0): pad = false
	var press: bool = e.is_pressed() and not e.is_echo() and (e is InputEventKey or e is InputEventMouseButton)
	if e is InputEventKey and e.pressed and not e.echo and e.physical_keycode == KEY_F11: get_window().mode = Window.MODE_WINDOWED if get_window().mode == Window.MODE_FULLSCREEN else Window.MODE_FULLSCREEN; return
	match mode:
		"pro":
			if press and pro_t > -0.95: pro_end(); start(); get_viewport().set_input_as_handled()
			return
		"card":
			if press and card_t > 0.6: show_mode("play"); cd = 0.4; save = S.duplicate(true); save.x = hero.root.position.x; save.z = hero.root.position.z
			return
		"talk":
			if press: hush()
			return
		"map":
			if press and (e is InputEventMouseButton or e.physical_keycode in [KEY_M, KEY_ESCAPE, KEY_SPACE, KEY_ENTER]): show_mode("play"); cd = 0.3
			return
		"city":
			if e is InputEventMouse: hud.cmap.input(e); return
			if e is InputEventKey: keys[e.physical_keycode] = e.pressed
			if not press: return
			if e.physical_keycode in [KEY_TAB, KEY_ESCAPE]: keys.clear(); show_mode("play"); cd = 0.3
			if e.physical_keycode == KEY_M: keys.clear(); show_mode("map")
			if e.physical_keycode == KEY_L: keys.clear(); show_mode("play"); cd = 0.3; ways.open = true
			if e.physical_keycode in [KEY_ENTER, KEY_E]: hud.cmap.put(hud.cmap.size / 2)
			return
		"shop":
			if e is InputEventKey: keys[e.physical_keycode] = e.pressed and e.physical_keycode in [KEY_A, KEY_D, KEY_LEFT, KEY_RIGHT]
			if not press: return
			if e is InputEventMouseButton:
				match e.button_index:
					MOUSE_BUTTON_WHEEL_UP: goods.move(-1)
					MOUSE_BUTTON_WHEEL_DOWN: goods.move(1)
					MOUSE_BUTTON_LEFT: goods.buy()
					MOUSE_BUTTON_RIGHT: goods.close()
				return
			match e.physical_keycode:
				KEY_UP, KEY_W: goods.move(-1)
				KEY_DOWN, KEY_S: goods.move(1)
				KEY_E, KEY_ENTER, KEY_SPACE: goods.buy()
				KEY_ESCAPE, KEY_TAB, KEY_I: goods.close()
			return
		"pause":
			if e is InputEventKey and press and e.physical_keycode in [KEY_ESCAPE, KEY_P]: go_on()
			return
	if mode != "play": return
	if e is InputEventMouseMotion and (quiet or Input.mouse_mode == Input.MOUSE_MODE_CAPTURED): var k := 0.0013 if ads > 0.5 else 0.0022; yaw -= e.relative.x * k; pit = clampf(pit - e.relative.y * k, -0.75, 0.75)
	if e is InputEventMouseButton:
		if e.pressed and e.button_index in [MOUSE_BUTTON_LEFT, MOUSE_BUTTON_RIGHT] and _skip_line(): return
		if e.button_index == MOUSE_BUTTON_LEFT: trigger(e.pressed)
		if e.button_index == MOUSE_BUTTON_RIGHT:
			if fight.on():
				keys.ads = false
				if e.pressed: fight.parry()
			else:
				keys.ads = e.pressed
				if e.pressed and S.hid: conceal()
		if e.button_index == MOUSE_BUTTON_MIDDLE and e.pressed and fight.on(): fight.target()
		if e.pressed and e.button_index in [MOUSE_BUTTON_WHEEL_UP, MOUSE_BUTTON_WHEEL_DOWN]: swap("revolver" if S.w == "rifle" or not S.has else "rifle")
	if e is InputEventKey:
		if e.physical_keycode in [KEY_SPACE, KEY_E, KEY_ENTER] and cv.k > 0.3 and not conv.is_empty():
			if press: _skip_line()
			return
		keys[e.physical_keycode] = e.pressed
		if press:
			match e.physical_keycode:
				KEY_R:
					if fight.on(): fight.over()
					else: reload()
				KEY_X: fight.breathe()
				KEY_T: goods.heal()
				KEY_I: goods.open_bag()
				KEY_SPACE: leap()
				KEY_1: swap("revolver")
				KEY_2: swap("rifle")
				KEY_3: swap("knife")
				KEY_4: if fight.has("sabre"): swap("sabre")
				KEY_H: conceal()
				KEY_F:
					if fight.on(): fight.parry()
					else: stab()
				KEY_Q: if fight.fighting(): fight.kick()
				KEY_G:
					if fight.fighting(): fight.kick()
					else: ways.throw()
				KEY_TAB: _map()
				KEY_L: ways.open = not ways.open
				KEY_M: if room == "": show_mode("map")
				KEY_ESCAPE, KEY_P: show_mode("pause")
# the trigger, or the blade: a short press strikes, a long one strikes hard
func trigger(on: bool) -> void:
	if fight.on():
		firing = false
		if on: fight.press()
		else: fight.release()
		return
	firing = on
	if on: shoot()
func _notification(w: int) -> void: if w == NOTIFICATION_APPLICATION_FOCUS_OUT and mode == "play" and bot == null and not quiet: show_mode("pause")
func key(a: int, b := -1) -> float: return 1.0 if keys.get(a, false) or (b >= 0 and keys.get(b, false)) else 0.0

# ---------- the frame
func _process(raw: float) -> void:
	raw = minf(raw, 0.05); snd.step(raw)
	if mode == "load": return
	if bot: bot.frame(raw); return
	_pad_step(raw); _cine_step(raw); step(raw * slow)
	_quality(raw)
# a slow graphics card gets a slightly softer picture, never a jerky one; the step that suits this computer is remembered
# lines of the picture, fine shade in corners, how far shadows reach, smooth edges, glow, street lamps that light at once
const Q := [[1200, true, 58.0, true, true, 5], [1080, true, 52.0, true, true, 5], [900, true, 44.0, false, true, 5], [800, false, 36.0, false, true, 5], [720, false, 28.0, false, true, 5], [640, false, 22.0, false, false, 5], [540, false, 0.0, false, false, 5]]
var q_t := 0.0
var q_n := 0
var q_l := 1
var q_up := 0.0
func _quality(raw: float) -> void:
	if mode != "play" or not cine.is_empty(): q_t = 0; q_n = 0; return
	q_t += raw; q_n += 1; q_up += raw
	if q_t < 1.0 or q_n < 12: return
	var ms := q_t / q_n * 1000; q_t = 0; q_n = 0; var o := q_l
	if ms > 48: o += 2
	elif ms > 31: o += 1
	elif ms < 17.6 and q_up > 20: o -= 1
	o = clampi(o, 0, Q.size() - 1); if o == q_l: return
	q_up = -40.0 if o > q_l else 0.0; set_quality(o)
	if not quiet: var f := FileAccess.open("user://quality2.txt", FileAccess.WRITE); f.store_string(str(o))
func set_quality(i: int) -> void:
	q_l = i; var q: Array = Q[i]; var v := get_viewport(); v.scaling_3d_scale = clampf(float(q[0]) / maxf(get_window().size.y, 1), 0.35, 1.0); v.msaa_3d = Viewport.MSAA_2X if q[3] else Viewport.MSAA_DISABLED; city.env.ssao_enabled = q[1]; city.env.glow_enabled = q[4]; city.sun.shadow_enabled = q[2] > 0; city.sun.directional_shadow_max_distance = maxf(q[2], 10); city.lamp_n = q[5]
func step(dt: float) -> void:
	if mode in ["pause", "map", "city"]: hud.step(dt); return
	now += dt; card_t += dt
	if mode == "card": hud.step(dt); return
	if mode == "pro":
		pro_t += dt; if pro_a and pro_t >= 0: pro_a.stream_paused = false; if pro_a.playing and not quiet: pro_t = lerpf(pro_t, pro_a.get_playback_position(), 0.1)
		hud.pro_step(pro_t); if pro_t > 58: pro_end(); start()
		return
	fear = maxf(0, fear - dt); hit_t -= dt
	if mode == "play":
		for i in range(timers.size() - 1, -1, -1): timers[i][0] -= dt; if timers[i][0] <= 0: var f: Callable = timers[i][1]; timers.remove_at(i); f.call()
		Town.up = S.up
		if not ways.step(dt): _player(dt)
		Town.up = false; _story(dt); ways.story(dt); quests.step(dt); city.quarter(hero.root.position); _places(dt)
		if mode == "play":
			if room == "":
				Foe.squad_step(self, dt)
				for i in range(foes.size() - 1, -1, -1): if i < foes.size(): var f: Foe = foes[i]; if not f.step(dt): f.m.free_it(); foes.erase(f)
				city.time(clampf((-hero.root.position.z - 70) / 270, 0, 1))
			else: _room_step(dt)
			_chase(dt); _cine_cam(); _conv_cam(dt)
		for i in range(npcs.size() - 1, -1, -1): if not _npc(npcs[i], dt): npcs[i].m.free_it(); npcs.remove_at(i)
	elif mode == "menu": var a := now * 0.05; cam.global_position = Vector3(3 + sin(a) * 2.2, Town.gh(-222) + 5.6, -216); cam.look_at(Vector3(6 + sin(a) * 8, 22, -420)); hero.root.rotation.y = PI; hero.pose(dt, 0, 0)
	elif mode == "talk": _talk_step(dt); _meanwhile(dt)
	elif mode == "shop": goods.step(dt)
	elif mode == "dead": _taken(dt)
	elif mode in ["sail", "end"]: _sail(dt)
	if mode in ["play", "menu", "dead"]: _crowd_step(dt)
	if room == "" and mode != "menu":
		for i in range(sits.size() - 1, -1, -1): if not sits[i].sit_step(dt): sits.remove_at(i)
	if mode in ["play", "menu", "talk"] and not ways.busy(): _apart()
	Town.up = false; _make_way(dt)
	_boat(dt); sexton.look_on = mode == "play" and hero.root.position.distance_to(sexton.root.position) < 9; sexton.look = hero.root.position + Vector3.UP * 1.6
	if mode != "talk" or tk.m != sexton: sexton.pose(dt, 0, 0)
	if mode == "play" and S.got and hero.root.position.distance_to(sexton.root.position) < 12: sexton.face_to(atan2(hero.root.position.x - sexton.root.position.x, hero.root.position.z - sexton.root.position.z), dt, 2)
	fx.step(dt); city.step(dt, self); birds.step(dt, self); pack.visible = S.got == 1 and mode != "menu"
	var gone: bool = mode in ["menu", "sail", "end"]; var rb: bool = S.has == 1 and hero.weapon != "rifle" and not gone; stow.r.visible = rb and not S.hid; stow.w.visible = rb and S.hid; var own: bool = S.use.has("revolver"); stow.o.visible = own and not S.hid and not gone; stow.v.visible = own and hero.weapon != "revolver" and not S.hid and not gone
	_cull(); if say_t > 0: say_t -= dt; if say_t <= 0: hud.say("")
	hud.step(dt); hero.things(dt); for f in foes: f.m.things(dt)
	for c in crowd: c.m.things(dt)
	for c in sits: if not (c.post.has("broom") or c.post.has("jug")): c.m.things(dt)

# people behind the camera or far away are not worked out
func _cull() -> void:
	var c := cam.global_position; var f := -cam.global_basis.z; var see := func(m: Man, far: float): var v := m.root.global_position + Vector3.UP * 0.9 - c; var d := v.length(); var x := v.dot(f); m.show_it(m.away < now and (mode == "talk" or Vector2(v.x, v.z).length() > 0.42) and (d < 5 or (x > -1.5 and x > d * 0.30 and d < far) or (mode == "talk" and d < 30)))
	for q in crowd: see.call(q.m, 80.0)
	for q in sits: see.call(q.m, 80.0)
	for q in foes: see.call(q.m, 160.0)
	see.call(sexton, 60.0); see.call(yusuf, 170.0)

# ---------- player
func _player(dt: float) -> void:
	var P := hero.root.position; var f := key(KEY_W, KEY_UP) - key(KEY_S, KEY_DOWN) - pad_v.y; var s := key(KEY_D, KEY_RIGHT) - key(KEY_A, KEY_LEFT) + pad_v.x; var mv := absf(f) + absf(s) > 0.05; crouch = keys.get(KEY_C, false) or keys.get(KEY_CTRL, false)
	fight.step(dt); var war := fight.fighting()
	ads = lerpf(ads, 1.0 if (keys.get("ads", false) or keys.get(KEY_Q, false)) and not fight.on() else 0.0, minf(1, dt * 12)); var run: bool = keys.get(KEY_SHIFT, false) and mv and ads < 0.4 and aim_t <= 0 and room == ""; var v := 0.0 if not mv else (1.3 if crouch else (5.9 if run else (2.7 if war else (1.6 if ads > 0.5 else 1.55))))   # he walks; only Shift makes him run
	var dir := atan2(-sin(yaw) * f + cos(yaw) * s, -cos(yaw) * f - sin(yaw) * s) if mv else 0.0; dash_t -= dt; busy_t -= dt; if roll_t > 0: roll_t -= dt; if roll_t <= 0: hero.release()
	var o := P
	if not hop.is_empty():
		hop.p = minf(1, hop.p + dt / hop.T); var q: float = hop.p; var e := 2 * q * q if q < 0.5 else 1 - 2 * (1 - q) * (1 - q); var u := lerpf(q, e, 0.35); var a: Vector3 = hop.a; var b: Vector3 = hop.b; P = a.lerp(b, u); P.y = lerpf(a.y, b.y, u) + hop.up * pow(sin(PI * pow(q, 1.15)), 0.9); hero.hop = true; hero.hop_p = q; hero.face_to(hop.r, dt, 16); vel = (b - a) / hop.T * 0.8
		if q >= 1: hop = {}; hero.hop = false; snd.play("run", 0.5); fx.puff(P + Vector3.UP * 0.05, 8, Color(0.72, 0.66, 0.55, 0.25), 0.1, 0.5, 0.8)
	else:
		var k := minf(1, dt * (4.5 if run else (5.5 if mv else 7.0))); var t := Vector3(sin(dir), 0, cos(dir)) * v
		cv.still = 0.0 if mv else cv.still + dt
		if not conv.is_empty() and not mv and (fear <= 0 or room != ""):   # the distance of a conversation
			var q: Vector3 = conv.m.root.position - P; q.y = 0; var D := maxf(q.length(), 0.01); var e := D - 1.05; if absf(e) > 0.1 and (conv.q and D < 4.4 and not conv.m.deck or e < 0): t = q / D * clampf(e * 2.6, -1.1, 1.3)
		t = fight.drive(t, dt); if fight.acting() or fight.reel > 0.15: k = 1.0 if fight.acting() else k
		if dash_t > 0: t = dash * 8.4 * minf(1, dash_t * 6)
		if roll_t > 0: t = dash * 3.7 * (0.55 + 0.75 * sin(PI * clampf(1 - roll_t / 0.98, 0, 1)))
		if step_to != Vector3.INF:
			var q := step_to - P; q.y = 0; t = q.normalized() * minf(1.5, q.length() * 5); if q.length() < 0.06 or mv: step_to = Vector3.INF
		if not pull.is_empty(): var q := Vector3(pull.x - P.x, 0, pull.z - P.z); t = q * minf(6, 1.6 / maxf(q.length(), 0.2))
		vel += (t - vel) * k; vel.y = 0
		if vel.length() > 0.02: P = Town.walk(P, vel.x, vel.z, dt)
		else: P.y = Town.base(P.x, P.z)
	hero.root.position = P; hero.sp = lerpf(hero.sp, minf(Vector2(P.x - o.x, P.z - o.z).length() / maxf(dt, 0.001), 8.5) if hop.is_empty() else 1.0, minf(1, dt * 14)); aim_t -= dt
	var aim: bool = (ads > 0.4 or aim_t > 0) and hop.is_empty() and pull.is_empty() and roll_t <= 0 and not S.hid and not _blade() and room == ""; _back_step(dt); _dare(dt); var rv := 1; var fast := hero.sp > 0.3
	if aim: rv = hero.steer(yaw + PI, atan2(vel.x, vel.z) if fast else yaw + PI, fast, dt, 14)
	elif hop.is_empty() and roll_t <= 0 and fight.on() and fight.face() != INF:   # he keeps his eyes on the one he fights
		if fight.acting(): hero.tw = lerpf(hero.tw, 0, minf(1, dt * 14)); hero.face_to(fight.face(), dt, 20)
		elif run: hero.tw = lerpf(hero.tw, 0, minf(1, dt * 9)); hero.face_to(dir, dt, 10)
		else: rv = hero.steer(fight.face(), atan2(vel.x, vel.z) if fast else fight.face(), fast, dt, 12)
	elif hop.is_empty():
		hero.tw = lerpf(hero.tw, 0, minf(1, dt * 9))
		if hero.stab > 0 or hero.par > 0 or roll_t > 0: hero.face_to(stab_a, dt, 18)
		elif not pull.is_empty(): hero.face_to(pull.a, dt, 9)
		elif not conv.is_empty() and not mv: var q: Vector3 = conv.m.root.position - P; hero.face_to(atan2(q.x, q.z), dt, 7)
		elif step_to != Vector3.INF or npcs.size() > 0 and not mv: hero.face_to(step_a, dt, 9)
		elif mv: hero.face_to(dir, dt, 8 if run else 5.5)
	hero.look_on = pull.is_empty(); hero.look = _head(conv.m) if not conv.is_empty() and not mv else P + Vector3.UP * 1.62 + look_dir() * 8; hero.ill = lerpf(hero.ill, 0.0 if not hop.is_empty() or dash_t > 0 else clampf((52 - S.hp) / 34, 0, 1), minf(1, dt * 3)); hero.rl = 1 - rel / float(Town.d.gun[S.w].rel) if rel > 0 else -1.0; hero.bolt = cd / 0.8 if S.w == "rifle" and cd > 0 and cd < 0.8 and rel <= 0 else 0.0
	hero.knock = lerpf(hero.knock, 1.0 if pull.get("k") == "door" and use_t > 0.05 else 0.0, minf(1, dt * 9)); hero.take = lerpf(hero.take, 1.0 if pull.get("k") == "take" else 0.0, minf(1, dt * 6)); hero.stoop = hero.take * 0.7; if pull.has("at"): hero.take_at = pull.at
	if hero.sw > 0:
		var p0 := 1 - hero.sw; hero.sw = maxf(0, hero.sw - dt / 0.5); var p1 := 1 - hero.sw; if p0 <= 0.45 and p1 > 0.45: hero.set_gun("")
		if p0 <= 0.62 and p1 > 0.62: hero.set_gun("" if S.hid else S.w); if not S.hid and not _blade(): snd.play("bolt" if S.w == "rifle" else "reload", 0.6)
	var ch := P + Vector3.UP * 1.42; var gl := 1.25 if S.w == "rifle" else 0.95; var by := hero.root.rotation.y + hero.tw; near_wall = room == "" and not _blade() and (_tight(ch, look_dir(), gl) or _tight(ch, Vector3(sin(by), 0, cos(by)), gl))   # where he looks, and where his body still points
	# while he still turns the barrel itself may point at a corner he does not look at
	corner_t -= dt; if room == "" and not _blade() and hero.gun and hero.a > 0.3 and not Town.ray(ch, hero.muzzle).is_empty(): corner_t = 0.5
	if corner_t > 0: near_wall = true
	hero.wall = near_wall; hero.duel = war; hero.second(S.w == "sabre" and not S.hid and hero.weapon == "sabre" and room == "")
	if near_wall: hero.a = move_toward(hero.a, 0.0, dt * 16)
	if aim and near_wall: aim = false; hero.cq = 1.0   # too close to a wall: the weapon stays at his chest
	hero.pose(dt, minf(hero.sp, 1.7) if fight.acting() else hero.sp, 1.0 if aim else 0.0, pit, 1.0 if crouch or dash_t > 0.05 else 0.0, -1 if step_to != Vector3.INF else rv); cd -= dt; recoil = maxf(0, recoil - dt * 0.14)
	if rel > 0: rel -= dt; if rel <= 0: var q := mini(int(Town.d.gun[S.w].cap) - int(S.am[S.w]), int(S.res[S.w])); S.am[S.w] += q; S.res[S.w] -= q
	if firing and cd <= 0 and S.w == "revolver": shoot()
	last_hit += dt; if last_hit > 5: S.hp = minf(100, S.hp + dt * 9)

# nobody stands in anybody: those who can move give way, the seated and those at work do not
func _apart() -> void:
	var A: Array = []; if mode == "play" and hop.is_empty(): A.append([hero, 0.25])
	for f in foes: if not f.dead: A.append([f.m, 0.5])
	for c in crowd: if c.down == 0: A.append([c.m, 1.0])
	for c in sits: A.append([c.m, 0.0])
	for n in npcs: A.append([n.m, 0.0])
	if keeper: A.append([keeper, 0.0])
	for q in guests: A.append([q, 0.0])
	A.append([sexton, 0.0]); var n := A.size()
	for i in n:
		var a: Man = A[i][0]; var p := a.root.position
		for j in range(i + 1, n):
			var b: Man = A[j][0]; var dx := b.root.position.x - p.x
			if absf(dx) > 0.62 or absf(b.root.position.y - p.y) > 1.6: continue
			var dz := b.root.position.z - p.z; var L := dx * dx + dz * dz
			if L > 0.3844: continue
			var wa: float = A[i][1]; var wb: float = A[j][1]; if wa + wb == 0: continue
			L = sqrt(L); var g0 := 0.62 - L
			if L < 0.01: dx = 0.7; dz = 0.7; L = 1.0
			var ka := wa / (wa + wb) * g0 / L; var kb := wb / (wa + wb) * g0 / L
			Town.up = p.y > Town.gh(p.z) + 5 and p.x < 400
			if wa > 0: a.root.position = Town.walk(a.root.position, -dx * ka, -dz * ka, 1.0); p = a.root.position
			if wb > 0: b.root.position = Town.walk(b.root.position, dx * kb, dz * kb, 1.0)

# a door that is about to open or stands open: passers-by and police walk round it
var ajar := {}
func _make_way(dt: float) -> void:
	for i in Town.d.doors.size(): if float(city.doors.get(i, 0.0)) > 0 or absf(city.turned.get(i, 0.0)) > 0.05: ajar[i] = maxf(ajar.get(i, 0.0), 0.2)   # a talk may begin between the knock and the opening
	for i in Town.d.doors.size(): _keep_off(Town.d.doors[i], 2.0 if ajar.has(i) else 0.85, dt)   # nobody leans on a shut door either
	for i in ajar.keys():
		ajar[i] -= dt; if ajar[i] < 0 and not npcs.any(func(n): return n.d == i) and absf(city.turned.get(i, 0.0)) < 0.05: ajar.erase(i)
func _keep_off(d: Dictionary, far: float, dt: float) -> void:
		for m in foes.filter(func(f): return not f.dead).map(func(f): return f.m) + crowd.filter(func(c): return c.down == 0).map(func(c): return c.m):
			var p: Vector3 = m.root.position; var v := Vector3(p.x - d.x, 0, p.z - d.z); var L := v.length()
			if L >= far: continue
			v = (v / maxf(L, 0.01) + Vector3(d.nx, 0, d.nz) * 0.8).normalized() * minf(far - L, dt * 7.0)
			var need := v.length() * 0.4; for k: float in [0.0, 0.9, -0.9, 1.6, -1.6, 2.2, -2.2]: var u := v.rotated(Vector3.UP, k); var e := Town.walk(p, u.x, u.z, 1.0); if e.distance_to(p) > need: m.root.position = e; break

func move() -> Vector2: return Vector2(key(KEY_D, KEY_RIGHT) - key(KEY_A, KEY_LEFT) + pad_v.x, key(KEY_W, KEY_UP) - key(KEY_S, KEY_DOWN) - pad_v.y)
func look_dir() -> Vector3: return Vector3(-sin(yaw) * cos(pit), sin(pit), -cos(yaw) * cos(pit))
func flat() -> Vector3: return Vector3(-sin(yaw), 0, -cos(yaw))

# is there a wall before the weapon: straight ahead, and a hand's breadth to either side, for he holds it to the right of his chest
func _tight(c: Vector3, d: Vector3, l: float) -> bool:
	var s := d.cross(Vector3.UP).normalized(); l += 0.12 if near_wall else 0.0
	for k: float in [0.0, -0.15, 0.15, 0.32]: if not Town.ray(c + s * k, c + s * k + d * l).is_empty(): return true
	return false
# the camera looks over his right shoulder; near a wall it comes closer, and he is not drawn when it would sit in his neck
var duel_c := 0.0
func _chase(dt: float) -> void:
	var P := hero.root.position; if recoil > 0.001 and cd > 0: pit = clampf(pit + recoil * dt * 1.2, -0.75, 0.75)
	var d := look_dir(); var r := Vector3(cos(yaw), 0, -sin(yaw)); var nar := Town.wid(P.z, 1) + Town.wid(P.z, -1) < 11 or Town.lane(P.x, P.z) != null; var spr := clampf((hero.sp - 4.6) / 2, 0, 1); cam_y = P.y + 1.25 if ways.nest >= 0 else P.y if absf(cam_y - P.y) > 1.6 else lerpf(cam_y, P.y, minf(1, dt * 13))
	duel_c = lerpf(duel_c, 1.0 if fight.fighting() else 0.0, minf(1, dt * 3))
	if fight.lock and fight.tgt and fight.on(): var to := fight.tgt.pos() - P; yaw += angle_difference(yaw, atan2(-to.x, -to.z)) * minf(1, dt * 5)   # the camera stays on the one he has chosen
	var want := 5.2 if ways.aboard else (4.2 if ways.nest >= 0 else 2.3 if not ways.climbing.is_empty() else lerpf(2.5 if nar else 3.1, 2.0, ads)) + spr * 0.25 + duel_c * 0.75; var h := lerpf(lerpf(1.62, 1.74, ads), 1.12, 1.0 if crouch else 0.0); var o := Vector3(P.x, cam_y + h, P.z); var sd := minf(lerpf(0.62, 0.66, ads), maxf(0.05, Town.cast(o, r, 1.2) - 0.25)); o += r * sd
	var hit := maxf(0.5, Town.cast(o, -d, want + 0.4) - 0.3); cam_d = minf(want, hit) if hit < cam_d else lerpf(cam_d, minf(want, hit), minf(1, dt * 6)); var c := o - d * minf(cam_d, hit); c.y = maxf(c.y, (Town.gh(c.z) if c.x < 400 else Town.gh(5)) + 0.25); shake = maxf(0, shake - dt * 4); var q := shake * 0.012
	cam.global_position = c; cam.rotation = Vector3(pit + randf_range(-q, q), yaw + randf_range(-q, q), 0); hero.show_it(cam_d > 0.7 and ways.nest < 0); cam.fov = lerpf(60 + spr * 5, 46, ads)

func film(f: Foe, kd: String, T := 1.15) -> void:
	if bot and not bot.films: return
	var d := (f.pos() - hero.root.position); d.y = 0; d = d.normalized(); var o := (f.pos() + hero.root.position) / 2 + Vector3.UP * 1.35; var a := Town.cast(o, Vector3(-d.z, 0, d.x), 3); var b := Town.cast(o, Vector3(d.z, 0, -d.x), 3); cine = {"t": 0.0, "T": T, "k": kd, "f": f, "d": d, "s": 1.0 if a > b else -1.0, "room": maxf(a, b)}
func _cine_step(raw: float) -> void:
	if cine.is_empty(): slow = lerpf(slow, 1, minf(1, raw * 7)); return
	cine.t += raw; var u: float = cine.t / cine.T; if u >= 1 or mode != "play" or room != "": cine = {}; return
	slow = (0.22 if u < 0.6 else 0.6) if cine.k == "cut" else (0.7 if u < 0.12 else (0.27 if u < 0.68 else 0.7))
func _cine_cam() -> void:
	if cine.is_empty(): return
	var c := cine; var u: float = c.t / c.T; var k := Body.ss(0, 0.18, u) * (1 - Body.ss(0.78, 1, u)); var m: Vector3 = (hero.root.position + c.f.pos()) / 2 + Vector3.UP * 1.28; var R3 := clampf(c.room - 0.3, 1.1, 2.15); var a := 0.42 + u * 0.55; var side: Vector3 = Vector3(-c.d.z, 0, c.d.x) * c.s; var p: Vector3 = m + (side * cos(a) - c.d * sin(a)) * R3 + Vector3.UP * (0.12 + 0.25 * u)
	var q := cam.global_basis.get_rotation_quaternion(); cam.global_position = cam.global_position.lerp(p, k); var t := cam.global_transform.looking_at(m).basis.get_rotation_quaternion(); cam.global_basis = Basis(q.slerp(t, k)); cam.fov = lerpf(cam.fov, 38, k); hero.show_it(true)

# Space: over a crate or a low wall if one is in the way, otherwise a quick step aside, or at a run over the shoulder
var dash_at := -9.0
func leap() -> void:
	if ways.busy(): return
	if not hop.is_empty() or busy_t > 0 or not pull.is_empty(): return
	if fight.fin or roll_t > 0: return
	var P := hero.root.position; var f := key(KEY_W, KEY_UP) - key(KEY_S, KEY_DOWN) - pad_v.y; var s := key(KEY_D, KEY_RIGHT) - key(KEY_A, KEY_LEFT) + pad_v.x; var some := absf(f) + absf(s) > 0.1; if not some: f = 1
	var a := atan2(-sin(yaw) * f + cos(yaw) * s, -cos(yaw) * f - sin(yaw) * s); var d := Vector3(sin(a), 0, cos(a)); var at := func(q: Vector3, r: float) -> Town.Ob:
		for o: Town.Ob in Town.near(q.x, q.z): if absf(q.x - o.x) < o.hx + r and absf(q.z - o.z) < o.hz + r and o.y1 > P.y + 0.3: return o
		return null
	var t := 0.1 if not fight.fighting() else 9.0   # in a fight he steps aside, he does not climb
	while t < 1.25:
		var o: Town.Ob = at.call(P + d * t, 0.3); t += 0.1
		if o == null: continue
		var h := o.y1 - Town.gh(o.z); if o.r > 0 or h > 1.45: break
		var q := t + 0.3
		while q < 4:
			var p := P + d * q; q += 0.1; if not Town.inside(p.x, p.z): break
			var o2: Town.Ob = at.call(p, 0.42); if o2 and (o2.r > 0 or o2.y1 - Town.gh(o2.z) > 1.45): break
			if o2: continue
			hop = {"p": 0.0, "T": 0.42 + q * 0.13, "a": P, "b": Town.on(p.x, p.z), "r": a, "up": maxf(0.12, h - 0.5)}; aim_t = 0; busy_t = hop.T + 0.12; snd.play("cloth", 0.8); return
		break
	if not some and not fight.on(): return
	var war := fight.fighting()
	if war and not some: d = -flat(); a = atan2(d.x, d.z)   # without a direction he steps back
	var rolls: bool = (hero.sp > 5 or (war and now - dash_at < 0.45)) and room == ""
	if war and not fight.dodge(rolls): return
	dash_at = now; dash = d; snd.play("cloth", 0.9); if rolls: roll_t = 0.98; busy_t = 1.15; aim_t = 0; stab_a = a; hero.once("roll", 0.09, 1.87); after(0.42, func(): snd.play("fall", 0.35)); return
	dash_t = 0.3; busy_t = 0.24 if war else 0.85

# ---------- weapons
func conceal() -> void:
	if ways.busy() or room != "" or not hop.is_empty() or not pull.is_empty(): return
	if S.hid and not goods.has(S.w):
		if goods.any() == "": say("His hands are empty. He needs something to defend himself with.", 3); return
		S.w = goods.any()
	S.back = ""; rel = 0; firing = false; aim_t = 0; S.hid = not S.hid; hero.sw_to = S.w; hero.sw = 1; cd = 0.52; snd.play("cloth", 0.6); if S.hid and not S.th: S.th = 1; say("Your weapon is under the coat. Walk, do not run, and keep a few steps away from the police.", 5)
func swap(w: String) -> void:
	if ways.busy() or room != "" or not goods.has(w): return
	if S.hid: S.w = w; conceal(); return
	if w == S.w or (w == "sabre" and not fight.has("sabre")): return
	fight.mv = ""; hero.mv = {}; S.back = ""; hero.sw_to = w; S.w = w; rel = 0; cd = 0.52; hero.sw = 1; snd.play("cloth", 0.5)
func reload() -> void:
	if S.hid or _blade() or rel > 0: return
	var q: Dictionary = Town.d.gun[S.w]; if S.am[S.w] >= q.cap or S.res[S.w] <= 0: return
	rel = q.rel; if S.w == "rifle": snd.play("bolt", 0.6); snd.play("bolt", 0.6, null, 1.0, 1.2)
	else: for i in 4: snd.play("reload", 0.6, null, 1.0, 0.05 + i * q.rel / 4.4)

func shoot() -> void:
	if room != "" or mode != "play" or ways.busy(): return
	var P := hero.root.position
	if S.hid and cd <= 0 and foes.any(func(f): return not f.dead and f.pos().distance_squared_to(P) < 5): stab(); return
	if S.hid and cd <= 0: conceal(); firing = false; return
	if S.hid: return
	var fl := flat(); if _blade() or (foes.any(func(f): return not f.dead and _front(f, P, fl))): stab(); return   # too close for a barrel
	if cd > 0 or rel > 0 or hero.sw > 0: return
	var k: Dictionary = Town.d.gun[S.w]; if S.am[S.w] <= 0: snd.play("dry", 0.8); cd = 0.3; reload(); return
	S.am[S.w] -= 1; cd = k.rate; aim_t = 1.6; hero.a = hero.a if near_wall else 1.0; hero.face_to(yaw + PI, 1, 10); var sp: float = k.spread * (0.4 if ads > 0.5 else 1.0) * (1 + hero.sp * 0.5); var d := (look_dir() + Vector3(randf_range(-sp, sp), randf_range(-sp, sp), randf_range(-sp, sp))).normalized(); var o := cam.global_position + d * cam_d * 0.95; var h := Town.ray(o, o + d * 160); var L: float = 160.0 if h.is_empty() else o.distance_to(h.position); var hit: Foe = null; var head := false
	for f in foes:
		if f.dead: continue
		var hd: Vector3 = f.m.body.where("Head") + Vector3.UP * 0.1; var q: float = (hd.y - f.pos().y) / 1.63
		for y: float in [0.4, 0.8, 1.2]: var t := _ball(o, d, f.pos() + Vector3.UP * y * q, 0.31); if t < L: L = t; hit = f; head = false
		var t2 := _ball(o, d, hd, 0.17); if t2 < L + 0.25: L = t2; hit = f; head = true
	var end := o + d * L; var mz := hero.muzzle; fx.muzzle(mz, d); fear = 9; fx.tracer(mz, end); snd.play("rifle" if S.w == "rifle" else "pistol", 1.5); hero.recoil(1.5 if S.w == "rifle" else 1.0); recoil += k.kick; shake = 0.5; if crowd.size() > 2 and randf() < 0.4: snd.play("panic", 0.5, null, 1.0, 0.35)
	for f in foes:   # those the bullet passes close to get down for a moment
		if f.dead: continue
		f.see = maxf(f.see, 0.5); var a: Vector3 = f.pos() + Vector3.UP * 1.35 - o; var t := a.dot(d); if f != hit and t > 1 and t < L + 1.5 and (a - d * t).length() < 1.25 and f.kind != "sabre": f.sup = randf_range(0.55, 1.0); f.pt = 0; f.cd = maxf(f.cd, 0.35)
	if hit: fx.blood(end, -d * 0.6, 7, 0.8); hurt_foe(hit, k.dmg * (3 if head else 1), d, head); hit_t = 0.11
	elif not h.is_empty(): fx.dust(end, h.normal); fx.hole(end, h.normal); snd.play("stone", 0.75, end, 1.0, minf(0.12, L / 400))
static func _ball(o: Vector3, d: Vector3, c: Vector3, r: float) -> float: var x := c - o; var b := x.dot(d); var q := x.length_squared() - b * b; return b - sqrt(r * r - q) if b > 0 and q < r * r else INF

func _front(f: Foe, P: Vector3, fl: Vector3) -> bool: var v := f.pos() - P; v.y = 0; return v.length() < 1.75 and v.normalized().dot(fl) > 0.6
func hurt_foe(f: Foe, dmg: float, v: Vector3, head: bool) -> void:
	f.hp -= dmg; f.cd = maxf(f.cd, 0.5); f.fl = 0.28; f.m.flinch(v.x, v.z, 1.5 if head or dmg > 80 else 1.0)
	if f.hp > 0: if randf() < 0.35: f.shout(9, true)
	if f.hp > 0: snd.play("hurt", 0.5, f.pos() + Vector3.UP * 1.4, 0.86, 0.0, 1.6); return
	S.kills += 1; f.die(v, dmg > 100); snd.play("die", 0.75, f.pos() + Vector3.UP, 1.0, 0.0, 1.6); snd.play("fall", 0.8, f.pos(), 1.0, 0.75)
	for o in foes: if not o.dead and o.pos().distance_to(f.pos()) < 6: o.sup = maxf(o.sup, randf_range(0.35, 0.65))
	if bot: after(0.7, _loot.bind(String(f.way_of().w if f.way_of().w == "sabre" else f.k.w)))   # the player searches them himself
func _loot(w: String) -> void:
	if w == "sabre" and S.get("sab", 0) == 0: goods.take("sabre"); say("You took a sabre. Press 4 to fight with it.")
	if w == "rifle":
		if not S.has: goods.take("rifle"); S.am.rifle = 5; S.res.rifle = 10; say("You took a Mauser rifle. Press 2 to use it.")
		else: S.res.rifle = mini(30, S.res.rifle + 5)
	S.res.revolver = mini(56, S.res.revolver + (3 if w == "rifle" else 6))
func hurt(d: float, from: Vector3) -> void:
	if mode != "play": return
	S.hp -= d; last_hit = 0; shake = 1; snd.play("hurt", 0.6); hero.flinch(hero.root.position.x - from.x, hero.root.position.z - from.z, 0.8); hud.ui.dir.rotation = -(atan2(from.x - hero.root.position.x, from.z - hero.root.position.z) - yaw - PI); if S.hp <= 0: S.hp = 0.0; show_mode("dead"); snd.play("whistle", 0.5, hero.root.position + Vector3(5, 1, 8), 1.0, 0.0, 3.0)

# ---------- hand to hand (melee.gd): F draws the blade and strikes, in the fight F or the right button turns a blade aside
var stab_a := 0.0
var fight: Melee
func _blade() -> bool: return S.w == "knife" or S.w == "sabre"
func _knife() -> void: S.back = ("hid:" if S.hid else "") + S.w; S.w = fight.best(); S.hid = false; rel = 0; hero.sw = 0; hero.set_gun(S.w); snd.play("cloth", 0.5); snd.play("sabre", 0.35, null, 1.5)
func stab() -> void:
	if ways.pull_in() or ways.busy() or room != "" or not hop.is_empty() or not pull.is_empty(): return
	if fight.best() == "": say("His hands are empty. He needs something to defend himself with.", 3); return
	if not fight.on(): _knife()
	if foes.any(func(f): return f.at.size() > 0 and not f.at.red and f.at.hit - f.at.t < 0.5 and f.pos().distance_to(hero.root.position) < 3): fight.parry()
	else: fight.ask("light")
func _back_step(dt: float) -> void:
	if S.back == "": return
	if not _blade() or S.hid: S.back = ""; return
	if fight.acting() or foes.any(func(f): return not f.dead and f.see > 0.2 and f.pos().distance_squared_to(hero.root.position) < 110): back_t = 0; return
	back_t += dt; if back_t < 2.2: return
	var w: String = S.back; S.back = ""; if w.begins_with("hid:"): S.hid = true; S.w = w.substr(4); if _blade() and goods.has("revolver"): S.w = "revolver"
	if S.hid: hero.sw_to = S.w; hero.sw = 1; cd = 0.52; snd.play("cloth", 0.5)
	else: swap(w)
func _dare(dt: float) -> void:
	dare_t -= dt; if dare_t > 0 or hero.env.size() > 0 or not conv.is_empty() or S.hid: return
	for f in foes: if not f.dead and f.see > 0.2 and f.vis and f.pos().distance_squared_to(hero.root.position) < (30 if f.kind == "sabre" else 14): dare_t = randf_range(13, 20); var v := snd.voice("L_9", hero); say('Levon: "%s"' % Town.d.levon.dare, v.d + 0.8); return

# ---------- the bullets of the police hit others too
func stray(m: Vector3, tg: Vector3, miss: bool) -> Dictionary:
	if civ_cd > 0: return {}
	var d := (tg - m); var R0 := d.length(); d /= R0; var b := {}; var bt := minf(60, Town.cast(m, d, 60)) if miss else R0 - 0.4
	if miss and randf() < 0.4:
		for c in crowd: if c.down == 0: var v: Vector3 = c.pos() - m; v.y = 0; var L := v.length(); if L > 2 and L < 41 and v.normalized().dot(Vector3(d.x, 0, d.z).normalized()) > 0.955: var at: Vector3 = c.pos() + Vector3.UP * randf_range(0.9, 1.35); if Town.los(m, at): return {"c": c, "at": at}
	for c in crowd: if c.down == 0: for y: float in [0.45, 0.85, 1.25]: var t := _ball(m, d, c.pos() + Vector3.UP * y, 0.33); if t < bt and t > 0.6: bt = t; b = {"c": c, "at": m + d * t}
	return b
func civ_hit(c: Civ, d: Vector3, at: Vector3) -> void: civ_cd = randf_range(1.6, 3.2); c.hit(d, at)
func tell(c: Civ) -> void:
	var k := "if" if c.m.woman else "im"; var j := 2 if foes.any(func(f): return not f.dead and f.see > 0.2) and randf() < 0.5 else randi() % 2; tell_t = randf_range(20, 36); var v := snd.voice("%s_%d" % [k, j], c.m, 1.1, "", c.pos() + Vector3.UP * 1.5, 3.0); c.pt = 2.2; c.stop = 3; var P := hero.root.position; c.m.pt_at = P; say('"%s"' % Town.d.tell[k][j], v.d + 0.7); Foe.squad.x = P.x; Foe.squad.z = P.z; Foe.squad.t = now; var n := 0
	for f in foes: if not f.dead and f.pos().distance_to(P) < 75: f.see = maxf(f.see, 0.6); f.gt = 0; n += 1
	if n == 0 and S.done.has(0): snd.play("whistle", 0.5, P + Vector3(0, 1, -28), 1.0, 0.0, 3.0); var f := Foe.make(self, "polis", clampf(P.z - 34, Town.QUAY + 8, 4), randf_range(-3, 3)); if f: f.see = 0.6
func try_bark(c: Civ, D: float) -> void:
	var n := c.m.name; if bark_t > 0 or say_t > 0 or fear > 0 or not Town.d.bark.has(n) or S.bk.has(n) or not conv.is_empty(): return
	S.bk.append(n); c.part(); var v := snd.voice("v_" + n, c.m, clampf(1.15 - D * 0.09, 0.5, 1)); say(Town.d.bark[n], v.d + 0.8); c.bark = v.d; c.stop = v.d + 1.2; bark_t = v.d + 5

func _crowd_step(dt: float) -> void:
	bark_t -= dt; civ_t -= dt; civ_cd -= dt; tell_t -= dt; _conv(dt); if room != "": return
	crowd_t += dt; var P := hero.root.position; var menu := mode == "menu"; var mx := 9 if menu else (8 if P.z < -335 else 26); var L: Array = Town.d.civ
	if civ_t < 0 and crowd.filter(func(c): return c.down == 0).size() < mx:
		civ_t = 0.02 if crowd_t < 3 else 0.45; var n: String = L[next_c % L.size()]; next_c += 1; var had := crowd.filter(func(c): return c.m.name == n).size() + sits.filter(func(c): return c.m.name == n).size()
		if had < 2 and Man.has(n):
			var z := P.z + (randf_range(-3, 34) if menu else (-randf_range(7 if crowd_t < 3 else 32, 60) if randf() < 0.8 else randf_range(14, 30))); if z < -326: z = randf_range(-326, -296)
			if z > 8: z = randf_range(-14, 8)
			var s := -1.0 if randf() < 0.5 else 1.0; var ln := {}; var here: Variant = Town.lane(P.x, P.z)
			if not menu and randf() < (0.75 if here else 0.2): for k in Town.d.streets: var q: Dictionary = Town.d.streets[k]; if (here and here.d == k) or (not here and P.z < q.z1 + 12 and P.z > q.z0 - 12): ln = q; break
			if not menu and (P.x > 112 or (P.x < -40 and P.z > -200)):   # the outer quarters: one of the streets he could look into
				var cl := []; for k in Town.d.streets: var q: Dictionary = Town.d.streets[k]; if q.has("n") and absf(q.x - P.x) < 34: cl.append(q)
				if cl.size() > 0: ln = cl.pick_random(); z = randf_range(maxf(P.z - 46, ln.z0 + 3), minf(P.z + 46, ln.z1 - 3)) if P.z - 46 < ln.z1 - 3 and P.z + 46 > ln.z0 + 3 else randf_range(ln.z0 + 3, ln.z1 - 3)   # spread, never a row at the end of the street
			elif not ln.is_empty(): z = randf_range(ln.z0 + 2, ln.z1 - 2)
			var o := randf_range(0.3, ln.h - 0.8) if not ln.is_empty() else Town.wid(z, s) - randf_range(1, minf(3.4, Town.wid(z, s) * 0.7)); var x: float = ln.x + s * o if not ln.is_empty() else Town.cx(z) + s * o
			var twin := func(c): return c.m.name == n and Vector2(c.pos().x - x, c.pos().z - z).length() < 30
			if (menu or Vector2(x - P.x, z - P.z).length() > (5 if crowd_t < 3 else 13)) and not crowd.any(twin) and not sits.any(twin) and not Town.stuck_in(Town.push(Town.on(x, z)), 0.3):
				var c := Civ.new(); c.g = self; c.m = Man.new(n); c.m.root.position = Town.push(Town.on(x, z)); c.m.dress(); if c.m.new_face() > 0 and randf() < 0.6 or had: c.m.dye(randi() % 42)
				c.ln = ln; c.s = s; c.o = o; c.d = -1.0 if randf() < 0.5 else 1.0; c.v = 0.75 if n in ["w_grandmother", "m_poet"] else randf_range(1, 1.45); c.stop = randf_range(3, 14) if randf() < 0.3 else 0.0; c.tells = n in ["m_clerk", "m_sailor", "m_levantine", "m_grocer", "w_lady", "m_hamal"] and randf() < 0.5; c.m.on_step = func(p, v): if p.distance_squared_to(hero.root.position) < 200: snd.play("run" if v > 3 else "step", 0.18, p)
				crowd.append(c)
	for i in range(crowd.size() - 1, -1, -1): var c: Civ = crowd[i]; if not c.step(dt): c.part(); c.gone(); crowd.remove_at(i)

# ---------- a word with anybody: he greets, asks, they answer, he thanks
func _talker() -> Dictionary:
	if not conv.is_empty(): return {}
	if room != "": return {"m": keeper, "q": null} if keeper and Town.d.folk.has(keeper.name) and keeper.root.position.distance_to(hero.root.position) < 3.1 else {}
	if fear > 0 or foes.any(func(f): return not f.dead and f.see > 0.2): return {}
	var b := {}; var D := 2.3; for q in crowd + sits: if q.down == 0 and not q.hurt and Town.d.folk.has(q.m.name): var L: float = q.pos().distance_to(hero.root.position); if L < D: D = L; b = {"m": q.m, "q": q}
	return b
func _tales(n: String) -> Array:   # stories this person can tell and Levon has not heard
	var a: String = Town.d.folk[n][1]; var w := a + ("w" if n.begins_with("w_") or n == "anahit" else "m"); var o := []
	for i in Town.d.tales.size(): if not S.tl.has(i): for k in String(Town.d.tales[i][0]).split(" "): if k == n or k == a or k == w: o.append(i); break
	return o
func _chat_with(b: Dictionary) -> void:   # each time another story; the way and the police come up only now and then
	var n: String = b.m.name; var f: Array = Town.d.folk[n]; var L: Array = Town.d.levon[f[1]]; S.tk[n] = S.tk.get(n, 0) + 1; var i: int = S.tk[n]
	var A := func(j: int): return [L[j][0], L[j][1], 0]
	var N := func(j: int): return ["t_%s_%d" % [n, j], f[j + 2], 1]
	var third: Civ = b.q.mate if b.q and b.q.mate and b.q.mate.down == 0 else null
	if b.q: b.q.part()
	var F := _tales(n); var talk := []
	if i % 5 == 0 or F.is_empty(): talk = [A.call(i % 2 + 1), N.call(i % 2 + 1), A.call(3)]
	else:
		var k: int = F.pick_random(); S.tl.append(k); talk = [A.call(0), N.call(0)]
		for j in range(1, Town.d.tales[k].size()): var l: Array = Town.d.tales[k][j]; talk.append(["tale_%d_%d_%s" % [k, j - 1, n if int(l[0]) else f[1]], l[1], int(l[0])])
	cv.s = 0.0; conv = {"m": b.m, "q": b.q, "third": third, "st3": third.m.st if third else 0, "i": -1, "t": 0.0, "L": talk, "tr": f[1] == "tr"}
func _conv(dt: float) -> void:
	if conv.is_empty(): return
	var c := conv
	var end := func():
		if c.has("v"): snd.stop(c.v)
		hero.hush(); c.m.hush(); c.m.chat = false; conv = {}
		if c.get("third"): c.third.m.st = c.st3; c.third.talk = false
	if mode != "play" or (c.q and c.q.down > 0) or (fear > 0 and room == "") or c.m.root.position.distance_to(hero.root.position) > 4.6: end.call(); return
	if c.third:   # whoever stood with them stays and listens, arms crossed
		if c.third.down > 0 or fear > 0 or not crowd.has(c.third) or c.third.pos().distance_to(hero.root.position) > 4.5: c.third.m.st = c.st3; c.third = null
		else: c.third.stop = 2; c.third.talk = true; c.third.m.st = 4; c.third.m.chat = false
	bark_t = maxf(bark_t, 3); if c.q: c.q.stop = 2; c.q.talk = true
	c.t -= dt; if c.t > 0: return
	c.i += 1; if c.i >= c.L.size(): end.call(); bark_t = 6; return
	var q: Array = c.L[c.i]; c.m.chat = q[2] == 1; c.v = snd.voice(q[0], c.m if q[2] else hero, 1.05, q[1]); c.t = c.v.d + 0.22; hud.who = c.m.who().trim_prefix("the ").trim_prefix("a ").capitalize() if q[2] else "Levon"; say(("" if q[2] else "Levon: ") + '"%s"' % q[1], c.t + 0.3, false, Town.d.tr.get(q[1], "") if c.tr else ""); hud.who = ""

# ---------- close-up conversations
func talk(m: Man, k: String, text: String, done := Callable()) -> void:
	if bot and not args.has("filmed"): say(text, 6); if done.is_valid(): done.call()
	if bot and not args.has("filmed"): return
	keys.clear(); firing = false; var v := snd.voice(k, m, 1.0, text); tk = {"m": m, "v": v, "t": 0.0, "d": v.d + 0.5, "done": done, "h": _head(m)}; hud.who = text.get_slice(":", 0); say(text, 99); hud.who = ""; show_mode("talk")
# a conversation is filmed over the shoulder of the one who listens; with every line the view changes sides. Walking on ends the picture, not the talk
var cv := {"k": 0.0, "who": "", "t": 0.0, "s": 0.0, "p": Vector3.ZERO, "l": Vector3.ZERO, "d": 2.0, "f": 25.0, "still": 0.0}
func filmed() -> bool: return not conv.is_empty() and cv.still > 0.12 and (fear <= 0 or room != "")
func _shoulder(sp: Man, ls: Man, t: float) -> void:
	var s0 := _head(sp); var l0 := _head(ls); var d := Vector3(s0.x - l0.x, 0, s0.z - l0.z); var D := maxf(d.length(), 0.01); d /= D; var n := Vector3(-d.z, 0, d.x)
	var off := func(s: float) -> Vector3: return -d * 1.2 + n * s * 1.02 + Vector3.UP * 0.03
	var free := func(s: float) -> float: var o: Vector3 = off.call(s); return minf(o.length(), Town.cast(l0, o.normalized(), o.length() + 0.25) - 0.2)
	if cv.s == 0:   # the camera stays on one side of the two
		var g2 := func(s: float) -> float:
			var q: float = minf(1.57, free.call(s)); var c: Vector3 = l0 + off.call(s)
			for k: Civ in crowd: if k.m != sp and k.m != ls and Vector2(k.pos().x - c.x, k.pos().z - c.z).length() < 0.9: q -= 0.3
			if conv.get("third") and (conv.third.pos() - l0).dot(n * s) > 0: q -= 0.8   # the one who listens belongs in the background
			return q
		cv.s = (1.0 if g2.call(1.0) >= g2.call(-1.0) else -1.0) * (-1.0 if sp == hero else 1.0)
	var s: float = cv.s * (-1.0 if sp == hero else 1.0); var l: float = maxf(0.5, free.call(s)); cv.p = l0 + (off.call(s) as Vector3).normalized() * l + d * minf(0.12, t * 0.014)
	cv.l = s0.lerp(l0, clampf(0.52 * 1.05 / D, 0.2, 0.56)); cv.l.y = maxf((s0.y * 2 + l0.y) / 3 - 0.17, l0.y - 0.14); cv.d = cv.p.distance_to(s0); cv.f = clampf(25 + (1.57 - l) * 13, 25, 38)
	for k: Civ in crowd + sits: if k.m != sp and k.m != ls: k.m.away = now + 0.2 if Geometry3D.get_closest_point_to_segment(k.pos() + Vector3.UP * 1.5, cv.p, s0).distance_to(k.pos() + Vector3.UP * 1.5) < 0.5 else k.m.away
# both from the side, whoever listens behind them: the first picture of a talk, and now and then between the lines. False where there is no room for it
func _side_shot(sp: Man, ls: Man, t: float) -> bool:
	if cv.s == 0: _shoulder(sp, ls, 0.0)
	var s0 := _head(sp); var l0 := _head(ls); var d := Vector3(s0.x - l0.x, 0, s0.z - l0.z); var D := maxf(d.length(), 0.01); d /= D; var n: Vector3 = Vector3(-d.z, 0, d.x) * cv.s * (-1.0 if sp == hero else 1.0); var m := (s0 + l0) / 2; var w := 1.55 + D * 0.62
	if D > 2.3 or Town.cast(m, n, w + 0.3) < w + 0.15: return false
	cv.p = m + n * (w - minf(0.16, t * 0.02)) + Vector3.UP * 0.02; cv.l = m - Vector3.UP * 0.24; cv.d = w + 0.35; cv.f = 31.0
	for k: Civ in crowd + sits:
		if k.m == sp or k.m == ls: continue
		var v := k.pos() - m; var a := v.dot(n); if a > 0.1 and a < w + 0.5 and absf(v.dot(d)) < 1.5: k.m.away = now + 0.2
	return true
func _blur(d: float, k: float) -> void:
	if k <= 0: cam.attributes = null; return
	if cam.attributes == null: var a := CameraAttributesPractical.new(); a.dof_blur_far_enabled = true; cam.attributes = a
	cam.attributes.dof_blur_far_distance = d * 1.2; cam.attributes.dof_blur_far_transition = 2.5; cam.attributes.dof_blur_amount = 0.16 * k
func _conv_cam(dt: float) -> void:
	var on := filmed()
	if on:
		var i: int = conv.i; var hers: bool = i < 0 or conv.L[i][2] == 1; var sp: Man = conv.m if hers else hero; var ls: Man = hero if hers else conv.m
		var wide: bool = i < 1 or i % 4 == 3; var key: String = ("side%d" % i) if wide else sp.name
		if key != cv.who:
			if not (wide and cv.who == "side-1"): cv.t = 0.0
			cv.who = key
		cv.t += dt
		if not wide or not _side_shot(sp, ls, cv.t): _shoulder(sp, ls, cv.t)
	elif conv.is_empty(): cv.s = 0.0
	var was: float = cv.k; cv.k = clampf(cv.k + (dt / 0.65 if on else -dt / 0.45), 0, 1); hud.ui.hud.modulate.a = move_toward(hud.ui.hud.modulate.a, 0.0 if on and cv.k > 0.35 else 1.0, dt / 0.3)
	if cv.k <= 0: if was > 0: cv.who = ""; _blur(0, 0)
	if cv.k <= 0: return
	var k := smoothstep(0.0, 1.0, float(cv.k)); var a := Transform3D(cam.global_basis.orthonormalized(), cam.global_position); var b := Transform3D(Basis.IDENTITY, cv.p).looking_at(cv.l, Vector3.UP); cam.global_transform = Transform3D(Basis(a.basis.get_rotation_quaternion().slerp(b.basis.get_rotation_quaternion(), k)), a.origin.lerp(b.origin, k)); cam.fov = lerpf(cam.fov, cv.f, k); hero.show_it(true); _blur(cv.d, k)
func _skip_line() -> bool:
	if conv.is_empty() or cv.k < 0.3: return false
	if conv.i >= 0 and conv.has("v"): snd.stop(conv.v); conv.t = 0.0
	return true
func _head(m: Man) -> Vector3: return m.body.where("Head") + Vector3.UP * 0.075
func hush() -> void:
	if mode != "talk" or tk.t < 0.35: return
	var q := tk; snd.stop(q.v); say_t = 0.01; hero.show_it(true); show_mode("play"); cd = 0.35; cam.attributes = null; if q.done.is_valid(): q.done.call()
# while somebody talks the street behind them lives on; the police wait where they are
func _meanwhile(dt: float) -> void:
	for f in foes: if not f.dead: f.m.pose(dt, 0, 0)
	for n in npcs: if n.m != tk.get("m"): n.m.pose(dt, 0, 0)
	if room == "": for i in range(crowd.size() - 1, -1, -1): var c: Civ = crowd[i]; if not c.step(dt): c.part(); c.gone(); crowd.remove_at(i)
func _talk_step(dt: float) -> void:
	var m: Man = tk.m; tk.t += dt; var y := m.root.rotation.y; var f := Vector3(sin(y), 0, cos(y)); var s := Vector3(cos(y), 0, -sin(y)); tk.h = tk.h.lerp(_head(m), minf(1, dt * 3)); var D: float = 1.02 - minf(0.14, tk.t * 0.02)
	var P := hero.root.position; var apart := Vector2(P.x - m.root.position.x, P.z - m.root.position.z).length()
	if m != yusuf and apart > 0.8 and apart < 3.6:   # over Levon's shoulder
		if not tk.has("cut"): tk.cut = 1; cv.s = 0.0
		var dr := {}
		for n in npcs: if n.m == m: dr = Town.d.doors[int(n.d)]
		if dr.is_empty(): _shoulder(m, hero, tk.t)
		else:   # at a door: from the street straight in, Levon at the edge of the picture
			var nn := Vector3(dr.nx, 0, dr.nz); var tt := Vector3(dr.nz, 0, -dr.nx); var sg := signf((P.x - dr.x) * dr.nz - (P.z - dr.z) * dr.nx); var h := _head(m); cv.p = h + nn * (2.95 - minf(0.12, tk.t * 0.014)) + tt * sg * 0.22 + Vector3.UP * 0.04; cv.l = h + tt * sg * 0.2 - Vector3.UP * 0.14; cv.d = 2.95; cv.f = 24.0
		cam.global_position = cv.p; cam.look_at(cv.l); cam.fov = cv.f; _blur(cv.d, 1.0); m.look_on = true; m.look = _head(hero); m.pose(dt, 0, 0); var to := m.root.position - P; hero.face_to(atan2(to.x, to.z), dt, 9); hero.look_on = true; hero.look = _head(m); hero.last = Vector3.INF; hero.pose(dt, 0, 0); hero.show_it(true)
		if tk.t > tk.d: hush()
		return
	cam.global_position = tk.h + f * D + s * 0.3 + Vector3.UP * 0.02; cam.look_at(tk.h + s * 0.075 - Vector3.UP * 0.035); cam.fov = 32
	if cam.attributes == null: var a := CameraAttributesPractical.new(); a.dof_blur_far_enabled = true; a.dof_blur_far_distance = 1.6; a.dof_blur_far_transition = 2.5; a.dof_blur_amount = 0.09; cam.attributes = a
	m.look_on = true; m.look = cam.global_position; if m != yusuf: m.pose(dt, 0, 0)
	hero.show_it(false); if tk.t > tk.d: hush()

# ---------- what one can do here
func near() -> Dictionary:
	var P := hero.root.position; if room != "": return _room_near()
	var kn := goods.near_knife(); if not kn.is_empty(): return kn
	var fb := goods.body() if not ways.busy() else null; if fb and not fight.fighting(): return {"t": "Search the " + {"polis": "policeman", "jandarma": "gendarme", "sabre": "policeman", "komiser": "commissar"}[fb.kind], "d": 0.55, "f": goods.search.bind(fb)}
	var nw := ways.near(); if not nw.is_empty() or ways.busy() or S.up: return nw
	var C: Dictionary = Town.d.church
	if not S.got and Vector2(P.x - C.x, P.z - C.z).length() < 2.9:
		var dx: float = P.x - C.x; var dz: float = P.z - C.z; var side := absf(dx) / 1.1 > absf(dz) / 0.55; var x: float = C.x + (1.58 if dx >= 0 else -1.58) if side else clampf(P.x, C.x - 0.8, C.x + 0.8); var z: float = clampf(P.z, C.z - 0.3, C.z + 0.3) if side else C.z + (1.02 if dz >= 0 else -1.02)
		return {"t": "Take the parish registers", "d": 1.4, "f": _books, "p": {"k": "take", "x": x, "z": z, "a": atan2(C.x - x, C.z - z), "at": Vector3(C.x, Town.gh(C.z) + 1.1, C.z)}}
	for i in Town.d.doors.size(): var d: Dictionary = Town.d.doors[i]; if not S.warned.has(i) and Vector2(P.x - d.x, P.z - d.z).length() < 2.2: return {"t": "Knock: " + d.name, "d": 0.95, "f": _knock.bind(i), "p": {"k": "door", "x": d.x - d.nx * 0.12, "z": d.z - d.nz * 0.12, "a": atan2(-d.nx, -d.nz)}}
	for i in Town.d.caches.size(): var c: Dictionary = Town.d.caches[i]; if not S.cc.has(i) and Vector2(P.x - c.x, P.z - c.z).length() < 1.6: return {"t": "Take the cartridges", "d": 0.7, "f": func(): S.cc.append(i); S.coins += 2; S.res.revolver = mini(56, S.res.revolver + 14); S.hp = minf(100, S.hp + 25); snd.play("reload", 0.6); say("Two coins and fourteen cartridges, hidden under the lid by somebody who also expected this night.", 4)}
	if S.boat and Vector2(P.x + 6, P.z - Town.QUAY).length() < 4.5: return {"t": "Get into the boat", "d": 0.8, "f": func(): talk(yusuf, "yusuf", 'Yusuf: "Get in. Keep your head down, and do not look back."', _finish)}
	if S.hold <= 0 and not S.boat: for e in Town.d.ways: if absf(e.x - P.x) < 1.3 and absf(e.z - P.z) < 1.3: return {"t": "Go into " + Town.d.room[e.k][0], "d": 0.35, "f": _go_in.bind(e)}
	var b := _talker(); return {"t": "Talk to " + b.m.who(), "d": 0.3, "f": _chat_with.bind(b)} if not b.is_empty() else {}
func _books() -> void:
	if not S.used.has("books"): ways.used("books", "yard")
	S.got = 1; city.g.book.visible = false; snd.play("books", 0.8); snd.play("bell", 0.7); talk(sexton, "priest", 'Father Ghevont: "Three hundred families are in those books. They must not have them. Yusuf the boatman waits below the bridge."', func(): card("church"))
	after(3, func(): snd.play("whistle", 0.5, hero.root.position + Vector3(-6, 1, 20), 1.0, 0.0, 3.0); Foe.make(self, "polis", -88, 2); Foe.make(self, "polis", -86, -2); Foe.make(self, "jandarma", -84, 0)); check()
func _knock(i: int) -> void:
	var d: Dictionary = Town.d.doors[i]; S.warned.append(i); ways.used("warn", "knock"); ajar[i] = 4.0; snd.play("knock", 0.8); S.hp = minf(100, S.hp + 30)
	# he steps back out of the way of the door; when it stands open, somebody comes out on to the threshold
	var n := Vector3(d.nx, 0, d.nz); var r := Vector3(d.nz, 0, -d.nx); var o := Vector3(d.x, 0, d.z); var b := o + n * 1.2 + r * 0.6
	after(0.55, func(): step_to = Town.on(b.x, b.z); step_a = atan2(-d.nx, -d.nz)); after(1.5, func(): city.doors[i] = 60.0; snd.play("door", 0.7))
	after(2.1, func(): var m := Man.new(Town.d.who[i]); m.st = 2 if i == 3 else 0; var a := o - n * 0.95 + r * 0.12; var z := o - n * 0.26 + r * 0.12; a.y = Town.base(z.x, z.z) + 0.10; z.y = a.y; m.root.position = a; m.root.rotation.y = atan2(d.nx, d.nz); m.deck = true; npcs.append({"m": m, "d": i, "a": a, "z": z, "k": 0.0, "ph": 0, "t": 1.6}))
var step_to := Vector3.INF
var step_a := 0.0
func _npc(n: Dictionary, dt: float) -> bool:   # out to the threshold, a word, back in, the door closes
	var m: Man = n.m; var sp := 0.0
	if n.ph == 0:
		n.k = minf(1, n.k + dt / 0.75); sp = 0.9; if n.k >= 1: n.ph = 1; talk(m, "d%d" % n.d, Town.d.lines[n.d])
	elif n.ph == 1:
		n.t -= dt
		if n.t < 0 and mode == "play": n.ph = 2   # on a line of its own: what follows would otherwise belong to this condition
	else: n.k = maxf(0, n.k - dt / 0.9); sp = 0.8; if n.k < 0.45: city.doors[n.d] = 0.0
	m.root.position = (n.a as Vector3).lerp(n.z, n.k); m.look_on = true; m.look = hero.root.position + Vector3.UP * 1.6; m.pose(dt, sp if mode == "play" else 0.0, 0, 0, 0, -1 if n.ph == 2 else 1); return n.ph < 2 or n.k > 0

# ---------- behind the doors: a step through the dark
func _dark(f: Callable) -> void:
	busy_t = 0.3; var t := create_tween(); t.tween_property(hud.ui.fade, "modulate:a", 1.0, 0.22); t.tween_callback(f); t.tween_interval(0.06); t.tween_property(hud.ui.fade, "modulate:a", 0.0, 0.35)
var out := {}
func _go_in(e: Dictionary) -> void:
	snd.play("door", 0.7)
	if bot: _enter(e)
	else: _dark(_enter.bind(e))
func _enter(e: Dictionary) -> void:
	var k: String = e.k; var q: Dictionary = Town.d.rooms[k]; var r: Array = Town.d.room[k]; out = e.out if e.has("out") else {"e": e, "h": S.hid}; room = k; S.hid = true; S.back = ""; rel = 0; hero.sw = 0; hero.set_gun(""); room_t = 0; Town.room_h = q.h; city.g["r_" + k].visible = true; city.indoors(true); var X: float = Town.d.rx[k]; var Y := Town.gh(5); var Z: float = Town.d.rz; hero.root.position = Vector3(X, Y, Z - 0.75)
	for sx: float in [0.0, 0.5, -0.5, 0.9, -0.9]: if Town.is_free(X + sx, Z - 0.75, 0.40): hero.root.position.x = X + sx; break
	if e.get("foot", false): hero.root.position = Vector3(X + q.stair[0], Y, Z - q.stair[1] + 0.25)
	if not conv.is_empty():
		conv.m.chat = false
		if conv.has("v"): snd.stop(conv.v)
	hero.last = Vector3.INF; yaw = PI if e.get("foot", false) else 0.0; pit = -0.04; vel = Vector3.ZERO; cam_y = Y; conv = {}; firing = false; keys.clear()
	var alt: Dictionary = {"home": ["w_seamstress", "w_matron", "m_printer", "w_widow"], "sofa": ["w_carsaf", "w_grandmother", "m_coffee"], "groc": ["m_grocer", "m_simit", "m_hamal"], "cafe": ["m_waiter", "m_coffee"], "hotel": ["m_clerk", "m_levantine"], "tail": ["c_jurgen", "w_seamstress"], "cake": ["w_matron", "w_greek"], "book": ["m_poet", "c_alfred"]}; var h := absi(roundi(e.x * 7 + e.z * 13)); var seen: bool = S.rs2.has(k); var n: String = alt[k][h % alt[k].size()] if seen and alt.has(k) else r[1]
	var kp: Array = out.get("kp_" + k, []); var old: bool = seen   # who receives him stays the same person while he is in this house
	if kp.size() > 0: n = kp[0]; old = kp[2]
	keeper = Man.new(n)
	if kp.size() > 0:
		if kp[1] != n: keeper.id = kp[1]; keeper.mat.set_shader_parameter("face", load("res://assets/face_%s.webp" % kp[1]))
	elif old: keeper.new_face()
	out["kp_" + k] = [n, keeper.id, old]
	if old and h % 3: keeper.dye(h)
	keeper.st = 2 if keeper.woman else 0; keeper.root.position = Vector3(X + q.keep[0], Y, Z - q.keep[1])
	if k == "cafe": for w in [["m_tram", -0.6, 3.0, 0.4], ["c_alfred", 1.7, 4.2, 2.494]]: var m := Man.new(w[0]); m.deck = true; m.loop("drink"); m.root.position = Vector3(X + w[1] + sin(w[3]) * 0.66, Y + 0.13, Z - w[2] - cos(w[3]) * 0.66); m.root.rotation.y = atan2(-sin(w[3]), cos(w[3])); guests.append(m)
	if not seen: S.rs2.append(k); after(0.8, func(): if room == k and keeper: var v := snd.voice("k_" + k, keeper, 1.0, r[2]); say('"%s"' % r[2], v.d + 1))
# up and down the stairs inside a house; the street door he came by is kept
func _floor(k: String, foot := false) -> void:
	snd.play("step", 0.8)
	var f := func():
		var o := out; city.g["r_" + room].visible = false; keeper.free_it(); keeper = null
		for q in guests: q.free_it()
		guests.clear(); hero.hush(); _enter({"k": k, "x": o.e.x, "z": o.e.z, "out": o, "foot": foot})
	if bot: f.call()
	else: _dark(f)
func _to_roof() -> void:
	ways.used("police", "roofs"); out.roof = true; _go_out()
func _go_out(back := false) -> void:
	snd.play("door", 0.7)
	if bot: _leave(back)
	else: _dark(_leave.bind(back))
func _leave(back: bool) -> void:
	if not conv.is_empty():
		conv.m.chat = false
		if conv.has("v"): snd.stop(conv.v)
	var e: Dictionary = out.e; city.g["r_" + room].visible = false; keeper.free_it(); keeper = null; for q in guests: q.free_it()
	guests.clear(); conv = {}; hero.hush(); room = ""; city.indoors(false); city.tod = -1; if not out.h and not S.coat: S.hid = false; hero.set_gun(S.w)
	var x: float = e.x; var z: float = e.z; var a := atan2(-e.nx, -e.nz); if back:
		var bs := 1e9
		for k in Town.d.streets: var q: Dictionary = Town.d.streets[k]; var zz := clampf(e.z, q.z0 + 3, q.z1 - 3); var d := Vector2(q.x - e.x, zz - e.z).length(); if d > 9 and d < bs: bs = d; x = q.x; z = zz; a = 0
	hero.root.position = Town.push(Town.on(x, z)); hero.last = Vector3.INF; yaw = a; pit = 0; vel = Vector3.ZERO; cam_y = hero.root.position.y; keys.clear(); var n := 0
	if out.has("at"): hero.root.position = Town.push(Town.on(out.at.x, out.at.y)); yaw = 0.5; cam_y = hero.root.position.y
	if out.has("roof"): Town.up = true; hero.root.position = Town.push(Town.on(e.x - e.nx * 4.6, e.z - e.nz * 4.6)); S.up = Town.inside(hero.root.position.x, hero.root.position.z, 0.36); Town.up = false; cam_y = hero.root.position.y; if not S.up: hero.root.position = Town.push(Town.on(x, z))
	if back or room_t > 6: for f in foes: if not f.dead and f.see > 0: n += 1 if f.see > 0.2 else 0; f.lose()
	if n: say("They have gone past. Nobody saw which door it was.", 4)
	if out.has("save"): check()
func _deed(k: String) -> void:
	var heal := {"farm": 100, "cafe": 40, "cake": 40, "groc": 40, "home": 100, "sofa": 50, "bath": 40, "masj": 40, "home2": 100, "home3": 40, "sofa2": 50, "up1": 100}; if heal.has(k): S.hp = minf(100, S.hp + heal[k])
	var T := {"press": 'Beside the lead type: fourteen cartridges and a note, "For whoever still needs them."', "book": 'Daniel Varuzhan, "The Song of the Bread". The pages are not cut yet. He was arrested this same night.', "farm": "A clean bandage, and no question about how it happened.", "cafe": "Hot, bitter, and drunk standing up.", "tail": "Another man's coat. The weapon disappears under it.", "cake": "Honey and walnuts, wrapped in newspaper.", "foto": "Whole families in their best clothes. Half of these streets hang on this wall.", "groc": "Bread, olives, a piece of cheese in your pocket.", "home": "For one minute it is an ordinary evening.", "sofa": "Tea in a small glass, and a hand on your shoulder.", "school": "Thirty-eight letters in a child's hand. The last line stops in the middle of a word.", "bath": "Warm water. The powder comes off your hands.", "masj": "It is quiet. Outside somebody runs past and does not stop."}
	if k == "hotel": if S.got: ways.used("quay", "inn")
	if k == "hotel": _go_out(true); return
	T.merge({"home2": "Lentils, onion, a heel of bread. Nobody asks his name.", "home3": "Four nails, and a pat on the shoulder.", "sofa2": "Charcoal, a copper bowl, somebody else's quiet house.", "post": "The key falls silent. Somewhere far away a night watch goes on sleeping.", "karak": "Two hundred and forty names. Writers, doctors, priests. They will be taken from their beds.", "kule": "Two lights over the roofs. Street after street the doors open, quietly.", "up1": "One minute on clean linen. He gets up before it becomes two.", "up2": "Three at the corner, one at the fountain. Now he knows where not to go.", "up3": "Letters, a school prize, and under them a gold coin and seven cartridges."})
	if k == "up3": S.coins += 1; S.res.revolver = mini(56, S.res.revolver + 7)
	if k == "up2": for f in foes: f.lose() if f.see <= 0.2 else null
	quests.inside(k); S.deed.append(k); if k == "press": S.res.revolver = mini(56, S.res.revolver + 14); snd.play("reload", 0.6)
	if k == "tail": S.coat = 1; for f in foes: f.lose()
	say(T[k], 5)
func _room_near() -> Dictionary:
	var P := hero.root.position; var X: float = Town.d.rx[room]; var cl := ways.cellar(); if not cl.is_empty(): return cl
	var up := room.begins_with("up"); var R: Dictionary = Town.d.rooms[room]
	if up and absf(P.x - X) < 1.1 and P.z > Town.d.rz - 1.5 and room_t > 0.6: return {"t": "Go downstairs", "d": 0.35, "f": _floor.bind(out.e.k, true)}
	if R.has("roof") and out.e.get("r", 0) == 1 and Vector2(P.x - X - R.roof[0], P.z - Town.d.rz + R.roof[1]).length() < 0.95: return {"t": "Climb out on to the roof", "d": 0.4, "f": _to_roof}
	if R.has("stair") and room_t > 0.6 and Vector2(P.x - X - R.stair[0], P.z - Town.d.rz + R.stair[1]).length() < 0.95: return {"t": "Go upstairs", "d": 0.35, "f": _floor.bind("up2" if room == "sofa2" else ("up3" if out.e.get("r", 0) == 1 and absi(roundi(out.e.x + out.e.z)) % 3 else "up1"))}
	if absf(P.x - X) < 1.1 and P.z > Town.d.rz - 1.5 and room_t > 0.6: return {"t": "Go back out to the street", "d": 0.35, "f": _go_out}
	if keeper and Goods.SHOP.has(room) and keeper.root.position.distance_to(P) < 3.3 and room_t > 1.0 and (S.deed.has(room) or room == "arms"): return {"t": "See what he sells" if not keeper.woman else "See what she sells", "d": 0.35, "f": goods.open.bind(room)}
	if keeper and not S.deed.has(room) and keeper.root.position.distance_to(P) < 3.1 and room_t > 1.2: return {"t": Town.d.room[room][3], "d": 0.7, "f": _deed.bind(room)}
	var b := _talker(); return {"t": "Talk to " + b.m.who(), "d": 0.3, "f": _chat_with.bind(b)} if not b.is_empty() else {}
func _room_step(dt: float) -> void:
	room_t += dt; for q in guests: q.pose(dt, 0, 0)
	if keeper: var P := hero.root.position; var k := keeper.root.position; var d := k.distance_to(P); if d < 5: keeper.face_to(atan2(P.x - k.x, P.z - k.z), dt, 3)
	if keeper: keeper.look_on = true; keeper.look = hero.root.position + Vector3.UP * 1.62; keeper.pose(dt, 0, 0)

# ---------- story
func goal() -> Array:
	var C: Dictionary = Town.d.church; var P := hero.root.position; if room != "": return [Vector3(Town.d.rx[room], Town.gh(5) + 1.9, Town.d.rz), "Inside " + Town.d.room[room][0]]
	var qg: Array = quests.goal(); if not qg.is_empty() and not S.boat and S.hold <= 0: return qg
	if not S.got and S.brought: return [Vector3(74.4, Town.gh(-129) + 2.6, -129), "Take the books at the cross stone"]
	if not S.got: return [Vector3(C.x, Town.gh(C.z) + 2.1, C.z), "Save the parish registers"]
	if S.boat: return [Vector3(-6, 3.2, Town.QUAY - 3), "Get into the boat"]
	if S.hold > 0: return [Vector3(city.g.boat.position.x, 3, city.g.boat.position.z), "Hold the quay"]
	var z := maxf(-340, P.z - 30); return [Vector3(Town.cx(z), Town.gh(z) + 1.8, z), "Reach the quay"]
func _whistle(p: Vector3) -> void: snd.play("whistle", 0.5, p + Vector3.UP, 1.0, 0.0, 3.0)
func _story(dt: float) -> void:
	var P := hero.root.position
	if room == "":
		if S.got and P.x < 40 and P.x > -30: for q in [["tower", -172], ["stairs", -240], ["quay", -330]]: if P.z < q[1]: card(q[0]); if mode == "card": return
		var W: Array = Town.d.waves
		for i in W.size():
			if P.z < W[i][0] and P.x < 44 and P.x > -34 and not ways.aboard and not S.done.has(i) and (i < 2 or S.got):
				if P.z < W[i][0] - 40: S.done[i] = 1; continue   # passed below ground, on the tram or under the hay
				var fl: int = S.fails if S.get("lw", -1) == i else 0   # saved before the wave, so that it comes back after an arrest
				S.lw = i; check(); S.fails = fl; save.fails = fl; S.done[i] = 1
				var hid: bool = S.hid and S.hold <= 0; for a in W[i][1]: Foe.make(self, a[0], a[1], a[2])
				if not hid: _whistle(foes[-1].pos() if foes.size() else P)
				if W[i].size() > 2 and not hid:
					var b: Foe = null; for f in foes: if not f.dead and (b == null or f.pos().distance_to(P) < b.pos().distance_to(P)): b = f
					say('"%s"' % W[i][2], 3); if b: snd.voice("w%d" % i, b.m, 0.8, W[i][2])
		if not S.got and P.z < -123.5 and P.x < 32 and P.x > -23 and not S.up:
			if ways.aboard: ways._alight()   # the tram goes on without him
			if P.x < -8: hero.root.position.x = -23.0
			elif P.z < -170: hero.root.position.x = 32.0
			else: hero.root.position.z = -123.5
			if say_t <= 0: say("The registers are still in the church. If the police take them, they have every address.")
		if S.got and P.z < -338 and S.hold == 0 and not quests.ready():
			if say_t <= 0 and not S.qi.has("wait"): S.qi.append("wait"); say("Yusuf will not put out yet. There is still work to do in the town tonight.", 6)
		if S.got and P.z < -338 and S.hold == 0 and not S.boat and quests.ready(): S.hold = 55.0; check(); S.nw = 6.0; say("Yusuf is rowing across. Hold the quay until he lands.", 5)
		if S.hold > 0:
			S.hold -= dt; S.nw -= dt; if S.nw < 0 and S.hold > 6: S.nw = 11.0; _whistle(P + Vector3(0, 0, 24)); for i in 3: Foe.make(self, ["polis", "jandarma", "sabre", "polis"].pick_random(), -344 - randf() * 22 if i else -331.0, 0, 44.0 if i == 1 else (-44.0 if i == 2 else randf_range(-3, 3)))
			if S.hold <= 0: S.hold = -1.0; S.boat = 1; check(); say('Yusuf: "Now, brother! Into the boat!"', 6)
		S.idle += dt; if absf(P.z - S.lz) > 25: S.idle = 0.0; S.lz = P.z
		if S.hid: S.idle = minf(S.idle, 30)
		if ways.busy() or S.up or P.x > 44 or P.x < -30: S.idle = minf(S.idle, 20)
		if S.idle > 40 and S.hold <= 0 and not S.boat and not args.has("still"): S.idle = 8.0; var z := minf(6, P.z + 34); if foes.filter(func(f): return not f.dead).size() < 5: _whistle(Vector3(P.x, P.y, z)); for e in [[z, 1.5], [z + 1.5, -1.5]]: var f := Foe.make(self, "polis", e[0], e[1]); if f: f.see = 1.0
		var L: Variant = Town.lane(P.x, P.z) if not S.up else null
		if L and Town.d.streets.has(L.d):
			if not S.sd: S.sd = 1; if say_t <= 0.5: say("The lanes behind the street. The police watch them too, but there are fewer of them.", 5)
			if not S.dd.has(L.d) and S.hold <= 0: S.dd.append(L.d); for w in Town.d.watch[L.d]: if absf(w[1] - P.z) > 13 or absf(P.x - Town.d.streets[L.d].x) > 14: Foe.make(self, w[0], w[1], 0, Town.d.streets[L.d].x + randf_range(-1, 1))
	for i in Town.d.caches.size(): city.g["box%d" % i].visible = not S.cc.has(i)
	var n := near(); var u: Label = hud.ui.use; u.visible = not n.is_empty(); hud.ui.ub.visible = u.visible
	if n.is_empty(): use_t = 0; pull = {}; return
	if n.t != use_n: use_n = n.t; use_t = 0   # something else to do: it starts from the beginning
	u.text = ("Hold △. " if pad else "Hold E. ") + n.t; var uw: float = hud.F.b.get_string_size(u.text, 0, -1, 17).x
	if keys.get(KEY_E, false):
		pull = n.get("p", {}); var there: bool = pull.is_empty() or Vector2(pull.x - P.x, pull.z - P.z).length() < 0.28; use_t += dt if there else dt * 0.5
		if use_t > n.d: use_t = 0; pull = {}; keys[KEY_E] = false; n.f.call()
	else: use_t = 0; pull = {}
	hud.ui.ub.position.x = -uw / 2; hud.ui.ub.size.x = uw * minf(1, use_t / n.d)
func _places(dt: float) -> void:
	place_t -= dt; hud.ui.place.modulate.a = clampf(minf(7 - place_t, place_t) * 1.25, 0, 1)
	if room != "" or place_t > -1.5: return
	var P := hero.root.position; for i in Town.d.places.size(): var q: Array = Town.d.places[i]; if not S.pl.has(i) and P.x > q[0] and P.x < q[1] and P.z > q[2] and P.z < q[3] and not foes.any(func(f): return not f.dead and f.see > 0.2 and f.vis): S.pl.append(i); hud.ui.place_hy.text = q[5]; hud.ui.place_en.text = q[4]; hud.ui.place_en.position.y = 24 + 24.65 * hud.ui.place_hy.get_line_count() + (22.95 - hud.F.r.get_height(17)) / 2; place_t = 7; return

# ---------- the boat, the end, the arrest
func _boat(dt: float) -> void:
	var b: Node3D = city.g.boat; var sail := mode in ["sail", "end"]; if not sail: b.position = Vector3(-6, 0, -401.5 if S.boat else (lerpf(-401.5, -540, clampf(S.hold / 55, 0, 1)) if S.hold > 0 else -540.0))
	b.position.y = sin(now * 1.3) * 0.07; row_a = lerpf(row_a, 1.0 if sail or (S.hold > 0 and not S.boat) else 0.1, minf(1, dt * 1.5)); row_p += dt * (0.7 + 1.35 * row_a); yusuf.hold = []
	for s in [-1, 1]: var o: Node3D = city.g["oar%d" % s]; o.rotation = Vector3(0, s * sin(row_p) * 0.5 * row_a, -s * (0.22 + 0.12 * cos(row_p) * row_a)); yusuf.hold.append(o.global_transform * Vector3(-s * 0.62, 0, 0))
	if yusuf.hold[0].x < yusuf.hold[1].x: yusuf.hold.reverse()
	yusuf.root.position = b.position + Vector3(0, 0.84, 0.9); yusuf.root.rotation.y = PI; yusuf.lean = 0.1 - cos(row_p) * 0.2 * row_a; yusuf.hw = lerpf(yusuf.hw, 0.0 if mode == "talk" else 1.0, minf(1, dt * 4)); if yusuf.root.visible: yusuf.pose(dt, 0, 0)
func _finish() -> void:
	end_t = 0; for f in foes: f.m.free_it()
	foes.clear(); hero.set_gun(""); hero.deck = true; hero.loop("sit"); var crossed: String = {"fisher": "The fisherman lent you his boat, and Yusuf rowed you across.", "steamer": "You crossed on the evening steamer, one passenger among many."}.get(S.by, "Yusuf, a Muslim boatman, rowed you across. In 1915 some Muslims did hide and help Armenians, at great risk.")
	hud.ui.score.text = "You carried out the registers and warned %d of %d households. %s" % [S.warned.size(), Town.d.doors.size(), crossed]
	if S.by == "steamer": show_mode("end"); return
	show_mode("sail")
func _sail(dt: float) -> void:
	end_t += dt; var b: Node3D = city.g.boat; b.position = Vector3(-6 - end_t * 0.3, b.position.y, lerpf(-402, -520, clampf(end_t / 26, 0, 1))); hero.root.position = b.position + Vector3(0, 0.84, -1.6); hero.root.rotation.y = 0; hero.pose(dt, 0, 0); hero.show_it(true); var e := clampf((end_t - 3.2) / 6.3, 0, 1); e = e * e * (3 - 2 * e); var p := b.position; cam.global_position = Vector3(p.x + lerpf(2.3 + end_t * 0.05, 5.5, e), lerpf(2.15, 3.6, e), p.z + lerpf(2.0, -8, e)); var far := (Vector3(p.x - 4, 15, -300) - cam.global_position).normalized(); var close := (hero.root.position + Vector3(0.1, 0.62, 0.75) - cam.global_position).normalized(); cam.look_at(cam.global_position + close.lerp(far, e)); cam.fov = 60; city.time(1); if mode == "sail" and end_t > 9: show_mode("end")
func _taken(dt: float) -> void:   # the weapon falls, he goes down with his hands on his head, they close in
	taken_t += dt; if hero.weapon != "": hero.set_gun("")
	if hero.busy != "": hero.release()
	var P := hero.root.position; P.y = lerpf(P.y, Town.base(P.x, P.z), minf(1, dt * 10)); hero.root.position = P; hero.hop = false; hero.cw = Body.ss(0.15, 1.1, taken_t); hero.ill = 0; hero.tw = lerpf(hero.tw, 0, minf(1, dt * 5)); hero.sp = 0; hero.rl = -1; hero.look_on = false; hero.pose(dt, 0, 0, 0, 1.0); hero.show_it(true); var i := 0
	for f in foes:
		if f.dead: f.step(dt); continue
		var v: Vector3 = P - f.pos(); v.y = 0; var d := v.length(); var want := 2.0 + (i % 3) * 0.45; i += 1; f.sp = lerpf(f.sp, minf(2.1, (d - want) * 1.6) if d > want and d < 45 else 0.0, minf(1, dt * 5)); if f.sp > 0.08: f.m.root.position = Town.walk(f.pos(), v.x / d * f.sp, v.z / d * f.sp, dt)
		for o in foes: if o != f and not o.dead: var q: Vector3 = f.pos() - o.pos(); q.y = 0; if q.length() < 1 and q.length() > 0: f.m.root.position += q.normalized() * dt
		f.m.face_to(atan2(v.x, v.z), dt, 6); f.m.tw = 0; f.m.rl = -1; f.m.sup = 0; f.m.pt = 0; f.m.look_on = true; f.m.look = P + Vector3.UP; if f.m.busy == "slash": f.m.release()
		f.m.pose(dt, f.sp, 1.0 if f.kind != "sabre" and d < 14 and i < 3 else 0.0, -0.18)
	var o := P + Vector3.UP; var dr := Vector3(sin(yaw), 0.52, cos(yaw)).normalized(); var L := minf(6.2, maxf(1.2, Town.cast(o, dr, 6.6) - 0.35)); cam.global_position = cam.global_position.lerp(o + dr * L, minf(1, dt * (0.35 + Body.ss(0, 1.5, taken_t) * 1.1))); var q := cam.global_basis.get_rotation_quaternion(); var t := cam.global_transform.looking_at(o - Vector3.UP * 0.25 - Vector3(cos(yaw), 0, -sin(yaw)) * L * 0.3 * Body.ss(0.2, 2, taken_t)).basis.get_rotation_quaternion(); cam.global_basis = Basis(q.slerp(t, minf(1, dt * 2.2)))

func make_lamp() -> Node3D:
	var n: Node3D = (load("res://assets/lamp.glb") as PackedScene).instantiate(); add_child(n); var m := MeshInstance3D.new(); var s := SphereMesh.new(); s.radius = 0.036; s.height = 0.11; m.mesh = s; var q := StandardMaterial3D.new(); q.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; q.albedo_color = Color(3.0, 1.7, 0.6); m.material_override = q; m.position.y = -0.215; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; n.add_child(m); var l := OmniLight3D.new(); l.light_color = Color(1, 0.66, 0.34); l.light_energy = 1.0; l.omni_range = 5.0; l.position.y = -0.2; n.add_child(l); return n
