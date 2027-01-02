class_name Bot extends Node
# For checking: plays the whole game by itself, or puts the camera somewhere and takes pictures.
#   godot --path . -- bot quiet        plays to the end and prints how it went
#   godot --path . -- shots=file.json  [{"n":"name","do":"any line of GDScript on g","t":seconds}, ...], pictures go to $SHOTS
var g: Node
var films := false
var kind := ""
var list: Array = []
var t := 0.0
var deaths := 0
var side := 0.0
var last_q := ""
var q_t := 0.0
var l := Vector2.ZERO
var n := 0
var t0 := 0
var busy := false
var watch: Watch
var eye: Array = []   # [x, y, z, look x, y, z, fov] around Levon, forward is where he looks
const PTS := [[0, 0], [-55, 0], [-86, -7], [-126, -7], [-155, 0], [-180, 3], [-228, 2], [-246, 0], [-275, 9], [-312, 0], [-340, -1]]

func begin(a: PackedStringArray) -> void:
	for x in a: if x.begins_with("shots="): kind = "shots"; list = JSON.parse_string(FileAccess.get_file_as_string(x.substr(6)))
	if a.has("bot"): kind = "bot"; g.start(); t0 = Time.get_ticks_msec()
	if kind == "shots": films = true; g.start()
	if a.has("watch"): watch = Watch.new(); watch.g = g; g.add_child(watch); get_tree().process_frame.connect(watch.look)
	if a.has("hands"): kind = "hands"; g.bot = null; _hands(); return
	if a.has("quests"): kind = "quests"; g.start(); g.bot = null; quests(); return
	if kind == "": g.bot = null; queue_free()
func ex(code: String) -> Variant:
	var s := GDScript.new(); s.source_code = "extends RefCounted\nfunc run(g, b):\n\t" + code.replace("\n", "\n\t") + "\n"; var e := s.reload(); if e: print("BAD ", code); return null
	return await s.new().run(g, self)
func frame(raw: float) -> void:
	if kind == "shots":
		g._cine_step(raw); g.step(raw * g.slow); _eye(); if not busy: busy = true; _shots()
		return
	if watch: if kind == "bot": g._cine_step(raw); _play(raw * g.slow)
	if not watch: for i in 4: if kind == "bot": _play(0.045)
func _eye() -> void:
	if eye.is_empty(): return
	var P: Vector3 = g.hero.root.position; var f: Vector3 = g.flat(); var r := Vector3(-f.z, 0, f.x); var q := func(a: float, b: float, c: float) -> Vector3: return P + r * a + Vector3.UP * b + f * c
	g.cam.global_position = q.call(eye[0], eye[1], eye[2]); g.cam.look_at(q.call(eye[3], eye[4], eye[5])); g.cam.fov = eye[6]; g.hero.show_it(true)
func _shots() -> void:
	for q in list:
		await ex(q.do); await get_tree().create_timer(q.get("t", 0.5)).timeout
		await RenderingServer.frame_post_draw; get_viewport().get_texture().get_image().save_jpg(OS.get_environment("SHOTS") + "/%s.jpg" % q.n, 0.9); print("SHOT ", q.n, " fps ", Engine.get_frames_per_second(), " tris ", RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME), " calls ", RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME), " cpu ", snappedf(Performance.get_monitor(Performance.TIME_PROCESS) * 1000, 0.1))
	get_tree().quit()
# the same keys and clicks a player uses, one after the other; every line must say ok
func key(k: int, on: bool) -> void: var e := InputEventKey.new(); e.physical_keycode = k as Key; e.keycode = k as Key; e.pressed = on; Input.parse_input_event(e)
func tap(k: int) -> void: key(k, true); await wait(0.06); key(k, false)
func mouse(b: int, on: bool) -> void: var e := InputEventMouseButton.new(); e.button_index = b as MouseButton; e.pressed = on; e.position = Vector2(640, 300); Input.parse_input_event(e)
func wait(s: float) -> void:   # seconds of the game, so that a busy computer does not spoil the check
	while s > 0: await get_tree().process_frame; s -= minf(get_process_delta_time(), 0.05)
func near_keeper() -> Vector3:   # a free place from which one can speak with whoever keeps the room
	var k: Vector3 = g.keeper.root.position; for r: float in [1.2, 1.6, 2.0, 2.4, 2.8]: for i in 16: var p := k + Vector3(sin(i * TAU / 16), 0, cos(i * TAU / 16)) * r; if Town.is_free(p.x, p.z, 0.4): return p
	return g.hero.root.position
func ok(n: String, c: bool) -> void: print("ok   " if c else "FAIL ", n, "" if c else "   [screen: %s, room: %s, hp %d, police %d, talk: %s]" % [g.mode, g.room, g.S.hp if g.S else 0, g.foes.size(), g.tk.get("m").name if g.mode == "talk" and g.tk.has("m") else ""]); if not c: bad += 1
var bad := 0
func _hands() -> void:
	ok("menu stands", g.mode == "menu" and g.hud.ui.menu.visible and not g.hud.ui.go.disabled); ok("menu music plays", g.snd.tr.menu.p.playing); g.hud.ui.go.pressed.emit(); await wait(0.8); ok("button opens the prologue", g.mode == "pro"); await tap(KEY_SPACE); await wait(0.4); ok("space ends it, the first picture comes", g.mode == "card"); await wait(0.6); await tap(KEY_X); await wait(0.3); ok("a key starts the street", g.mode == "play")
	for i in 8: g.S.done[i] = 1
	var p: Vector3 = g.hero.root.position; key(KEY_W, true); await wait(2.0); var d: float = g.hero.root.position.distance_to(p); ok("walks calmly %.2f m/s" % (d / 2), d / 2 > 1.0 and d / 2 < 1.8); key(KEY_SHIFT, true); await wait(0.8); p = g.hero.root.position; await wait(1.0); d = g.hero.root.position.distance_to(p); ok("shift runs %.2f m/s" % d, d > 4.5); key(KEY_SHIFT, false); key(KEY_W, false); await wait(0.8)
	var e := InputEventMouseMotion.new(); e.relative = Vector2(100, 0); var y: float = g.yaw; Input.parse_input_event(e); await wait(0.1); ok("mouse turns the view", g.yaw < y - 0.1); g.yaw = 0.0; mouse(MOUSE_BUTTON_RIGHT, true); await wait(0.6); ok("right button aims", g.ads > 0.9); var a: int = g.S.am.revolver; mouse(MOUSE_BUTTON_LEFT, true); await wait(0.08); mouse(MOUSE_BUTTON_LEFT, false); await wait(0.2); ok("left button shoots", g.S.am.revolver == a - 1); mouse(MOUSE_BUTTON_RIGHT, false); await wait(1.8); await tap(KEY_R); await wait(2.2); ok("R reloads", g.S.am.revolver == 7)
	await tap(KEY_H); await wait(0.8); ok("H hides the weapon", g.S.hid and g.hero.weapon == ""); await tap(KEY_H); await wait(0.8); ok("H takes it out", not g.S.hid and g.hero.weapon == "revolver"); await tap(KEY_3); await wait(0.8); ok("3 takes the knife", g.hero.weapon == "knife"); await tap(KEY_1); await wait(0.8); ok("1 takes the revolver", g.hero.weapon == "revolver"); await tap(KEY_M); await wait(0.4); ok("M opens the map", g.mode == "map" and g.hud.ui.map.visible); await tap(KEY_M); await wait(0.5); ok("M closes it", g.mode == "play"); await tap(KEY_ESCAPE); await wait(0.4); ok("Esc pauses", g.mode == "pause"); g.go_on(); await wait(0.4)
	key(KEY_W, true); await wait(0.5); await tap(KEY_SPACE); await wait(0.1); ok("space steps aside", g.dash_t > 0 or g.busy_t > 0 or not g.hop.is_empty()); key(KEY_W, false); await wait(1.2); var dr: Dictionary = Town.d.doors[0]; g.fear = 0.0; g.hero.root.position = Town.on(dr.x + dr.nx * 1.1, dr.z + dr.nz * 1.1); await wait(0.3); ok("door: " + g.hud.ui.use.text, g.hud.ui.use.visible); key(KEY_E, true); await wait(4.6); ok("E knocks, somebody speaks", g.mode == "talk" and g.S.warned.has(0)); key(KEY_E, false); await wait(0.5); await tap(KEY_X); await wait(0.5); ok("a key ends the talk", g.mode == "play")
	var open_n := 0
	for i in Town.d.doors.size():
		var q: Dictionary = Town.d.doors[i]; var l: Vector3 = (g.city.g["door%d" % i] as Node3D).global_basis.x
		if g.city.doors.get(i, 0.0) <= 0 and absf(g.city.turned[i]) < 0.05 and absf(l.x * q.nx + l.z * q.nz) > 0.1: open_n += 1
	ok("closed doors stand along their walls", open_n == 0)
	# the second prompt, and the people of the street: they must really walk, those alone too, and run from shots
	var d5: Dictionary = Town.d.doors[5]; g.fear = 0.0; g.hero.root.position = Town.on(d5.x + d5.nx * 1.1, d5.z + d5.nz * 1.1); await wait(0.4); ok("second prompt: " + g.hud.ui.use2.text, g.hud.ui.use2.visible); key(KEY_V, true); await wait(1.2); key(KEY_V, false); ok("V slips the note under the door", g.S.warned.has(5))
	g.hero.root.position = Town.on(3.5, -60); await wait(6.0)
	for scared: bool in [false, true]:
		var at := {}; for c: Civ in g.crowd: if c.mate == null and c.down == 0: at[c] = [c.pos(), 0.0]
		for i in 30:
			if scared: g.fear = 9.0
			await wait(0.1); for c in at: if c in g.crowd: at[c][1] += at[c][0].distance_to(c.pos()); at[c][0] = c.pos()
		var moved := 0; for c in at: if at[c][1] > 1.0 or (scared and (c.cow > 0 or not c in g.crowd or c.pos().distance_to(g.hero.root.position) > 44)): moved += 1   # some crouch down instead
		ok("%d of %d people on their own %s" % [moved, at.size(), "run away or crouch" if scared else "walk"], at.size() > 0 and moved * 2 >= at.size())
	g.fear = 0.0
	# every other key a player has: rifle, wheel, crouch, stone, list of ways, Q to aim, arrows, P
	var open_at := Town.on(3.5, -60)   # a place with three free metres on every side
	for z in range(-14, -120, -2):
		for x in [2.5, -2.5, 4.0, -4.0]:
			if range(16).all(func(k): var q := Vector2.from_angle(k * PI / 8); return [1.0, 2.0].all(func(r): return Town.is_free(x + q.x * r, z + q.y * r))) and absf(g.city.tram.z - z) > 25: open_at = Town.on(x, z); break
		if open_at.z != -60.0: break
	var calm := func() -> void:   # the shots of this check bring the police; they would end it
		for f in g.foes: f.m.free_it()
		g.foes.clear(); g.fear = 0.0; g.S.hp = 100.0
	var spot := func() -> void: calm.call(); g.hero.root.position = open_at; g.yaw = 0.0; g.pit = 0.0; g.fear = 0.0; g.vel = Vector3.ZERO
	await spot.call(); g.S.has = 1; g.S.am.rifle = 5; g.S.res.rifle = 10; await tap(KEY_2); await wait(1.2); ok("2 takes the rifle", g.S.w == "rifle" and g.hero.weapon == "rifle")
	a = g.S.am.rifle; key(KEY_Q, true); await wait(0.7); ok("Q aims", g.ads > 0.9); mouse(MOUSE_BUTTON_LEFT, true); await wait(0.1); mouse(MOUSE_BUTTON_LEFT, false); await wait(0.3); key(KEY_Q, false); ok("the rifle fires", g.S.am.rifle == a - 1); g.fear = 0.0; await wait(1.0)
	mouse(MOUSE_BUTTON_WHEEL_DOWN, true); mouse(MOUSE_BUTTON_WHEEL_DOWN, false); await wait(1.2); ok("the wheel takes the revolver", g.S.w == "revolver"); mouse(MOUSE_BUTTON_WHEEL_UP, true); mouse(MOUSE_BUTTON_WHEEL_UP, false); await wait(1.2); ok("the wheel takes the rifle", g.S.w == "rifle"); await tap(KEY_1); await wait(1.2)
	for k: int in [KEY_C, KEY_CTRL]: key(k, true); await wait(0.6); var low: bool = g.crouch and g.hero.cur == "crouch"; key(k, false); await wait(0.6); ok("%s crouches and gets up" % OS.get_keycode_string(k as Key), low and not g.crouch)
	await tap(KEY_G); await wait(0.15); ok("G throws a stone", not g.ways.peb.is_empty()); await wait(2.5); ok("the stone lands", g.ways.peb.is_empty())
	calm.call(); await tap(KEY_L); await wait(0.3); ok("L opens the list of ways", g.ways.open and g.hud.ui.ways.visible); await tap(KEY_L); await wait(0.3); ok("L closes it", not g.ways.open and not g.hud.ui.ways.visible)
	await tap(KEY_TAB); await wait(0.3); var M: CityMap = g.hud.cmap; ok("Tab opens the map of the city", g.mode == "city" and M.visible and M.pins.any(func(q): return q.k == "goal") and M.pins.filter(func(q): return q.k == "fav").size() == 12)
	M.zoom(2.0, M.size / 2); await wait(0.1); ok("the map comes closer", M.z > 1.5); var mc := M.c; key(KEY_D, true); await wait(0.3); key(KEY_D, false); ok("D moves the map", M.c.x > mc.x + 2); await tap(KEY_E); await wait(0.1); ok("E sets his own mark", M.mark != Vector2.INF); M.mark = Vector2.INF
	await tap(KEY_TAB); await wait(0.4); ok("Tab closes the map", g.mode == "play")
	for q: Array in [[KEY_UP, 0, -1], [KEY_DOWN, 0, 1], [KEY_LEFT, -1, 0], [KEY_RIGHT, 1, 0]]:
		await spot.call(); await wait(0.3); p = g.hero.root.position; key(q[0], true); await wait(1.2); key(q[0], false); var go: Vector3 = g.hero.root.position - p; ok("arrow %s walks" % OS.get_keycode_string(q[0] as Key), go.x * q[1] + go.z * q[2] > 0.7); await wait(0.3)
	await tap(KEY_P); await wait(0.4); ok("P pauses", g.mode == "pause"); await tap(KEY_P); await wait(0.4); ok("P goes on", g.mode == "play")
	var J := func(b: int, on: bool): var j := InputEventJoypadButton.new(); j.button_index = b as JoyButton; j.pressed = on; Input.parse_input_event(j)
	var X := func(b: int, v: float): var j := InputEventJoypadMotion.new(); j.axis = b as JoyAxis; j.axis_value = v; Input.parse_input_event(j)
	var tp := func(b: int): J.call(b, true); await wait(0.08); J.call(b, false)
	calm.call(); g.S.done = {0: 1, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1}; g.hero.root.position = Town.on(1, -20); g.yaw = 0.0; g.S.am.revolver = 7; await wait(0.5); p = g.hero.root.position; X.call(JOY_AXIS_LEFT_Y, -1.0); await wait(1.5); ok("pad: left stick walks", g.hero.root.position.distance_to(p) > 1.2); X.call(JOY_AXIS_LEFT_Y, 0.0); y = g.yaw; X.call(JOY_AXIS_RIGHT_X, 1.0); await wait(0.4); X.call(JOY_AXIS_RIGHT_X, 0.0); ok("pad: right stick looks", g.yaw < y - 0.3); g.yaw = 0.0
	X.call(JOY_AXIS_TRIGGER_LEFT, 1.0); await wait(0.6); ok("pad: L2 aims", g.ads > 0.9); a = g.S.am.revolver; X.call(JOY_AXIS_TRIGGER_RIGHT, 1.0); await wait(0.1); X.call(JOY_AXIS_TRIGGER_RIGHT, 0.0); await wait(0.2); ok("pad: R2 fires", g.S.am.revolver == a - 1); X.call(JOY_AXIS_TRIGGER_LEFT, 0.0); await wait(1.0); await tp.call(JOY_BUTTON_X); await wait(2.2); ok("pad: square reloads", g.S.am.revolver == 7); await tp.call(JOY_BUTTON_DPAD_UP); await wait(0.4); ok("pad: map", g.mode == "map"); await tp.call(JOY_BUTTON_B); await wait(0.4); ok("pad: circle closes it", g.mode == "play"); await tp.call(JOY_BUTTON_START); await wait(0.3); ok("pad: pause", g.mode == "pause"); await tp.call(JOY_BUTTON_A); await wait(0.3); ok("pad: cross goes on", g.mode == "play"); await tp.call(JOY_BUTTON_DPAD_DOWN); await wait(0.8); ok("pad: hides the weapon", g.S.hid); await tp.call(JOY_BUTTON_RIGHT_SHOULDER); await wait(0.5); ok("pad: R1 knife", g.S.w == "knife"); await wait(1.0)
	await spot.call(); if g.S.hid: await tap(KEY_H); await wait(0.9)
	await tp.call(JOY_BUTTON_DPAD_RIGHT); await wait(1.2); ok("pad: right arrow takes the rifle", g.S.w == "rifle"); await tp.call(JOY_BUTTON_DPAD_LEFT); await wait(1.2); ok("pad: left arrow takes the revolver", g.S.w == "revolver")
	await tp.call(JOY_BUTTON_B); await wait(0.6); ok("pad: circle crouches", g.crouch); await tp.call(JOY_BUTTON_B); await wait(0.6); ok("pad: circle gets up", not g.crouch)
	await tp.call(JOY_BUTTON_RIGHT_STICK); await wait(0.15); ok("pad: R3 throws a stone", not g.ways.peb.is_empty()); await wait(2.5)
	for bt: int in [JOY_BUTTON_LEFT_SHOULDER, JOY_BUTTON_LEFT_STICK]: await spot.call(); g.hero.root.position = Town.on(3.5, -45); await wait(0.3); X.call(JOY_AXIS_LEFT_Y, -1.0); await wait(0.2); J.call(bt, true); await wait(0.8); p = g.hero.root.position; await wait(1.0); d = g.hero.root.position.distance_to(p); J.call(bt, false); X.call(JOY_AXIS_LEFT_Y, 0.0); ok("pad: %s runs %.1f m/s" % ["L1" if bt == JOY_BUTTON_LEFT_SHOULDER else "L3", d], d > 4.0); await wait(0.5)
	await spot.call(); await wait(0.3); p = g.hero.root.position; X.call(JOY_AXIS_LEFT_X, 1.0); await wait(1.2); X.call(JOY_AXIS_LEFT_X, 0.0); ok("pad: left stick sideways", g.hero.root.position.x - p.x > 0.7); y = g.pit; X.call(JOY_AXIS_RIGHT_Y, -1.0); await wait(0.3); X.call(JOY_AXIS_RIGHT_Y, 0.0); ok("pad: right stick looks up", g.pit > y + 0.1)
	var d6: Dictionary = Town.d.doors[6]; g.foes.clear(); g.fear = 0.0; g.hero.root.position = Town.on(d6.x + d6.nx * 1.1, d6.z + d6.nz * 1.1); await wait(0.4); ok("pad: the prompt names L1: " + g.hud.ui.use2.text, g.hud.ui.use2.text.begins_with("Hold L1")); J.call(JOY_BUTTON_LEFT_SHOULDER, true); await wait(1.2); J.call(JOY_BUTTON_LEFT_SHOULDER, false); ok("pad: L1 held slips the note", g.S.warned.has(6))
	var d1: Dictionary = Town.d.doors[1]; g.hero.root.position = Town.on(d1.x + d1.nx * 1.1, d1.z + d1.nz * 1.1); g.fear = 0.0; await wait(0.4); J.call(JOY_BUTTON_Y, true); await wait(4.6); J.call(JOY_BUTTON_Y, false); ok("pad: triangle knocks, somebody speaks", g.S.warned.has(1)); if g.mode == "talk": await wait(0.5); await tp.call(JOY_BUTTON_A); await wait(0.5); ok("pad: cross ends the talk", g.mode == "play")
	await wait(3.0); calm.call(); if g.ways.open: g.ways.open = false
	await tp.call(JOY_BUTTON_BACK); await wait(0.4); ok("pad: the small left button opens the map of the city", g.mode == "city"); if g.mode == "city": await tp.call(JOY_BUTTON_BACK); await wait(0.4)
	if g.mode != "play": await tp.call(JOY_BUTTON_START); await wait(0.3)
	await tap(KEY_3); await wait(1.2)
	await wait(1.0); g.reset(g.fresh()); for i in 8: g.S.done[i] = 1
	g.show_mode("play"); g.S.card = ["press", "church", "tower", "stairs", "quay"]; g.S.got = 1; g.S.hold = -1.0; g.S.dd = ["A", "B", "C", "D", "E"]; await wait(0.6); var seen := {}
	for w in Town.d.ways:
		if seen.has(w.k): continue
		seen[w.k] = 1; g.fear = 0.0; for f in g.foes: f.m.free_it()
		g.foes.clear(); g.S.idle = 0.0; g.hero.root.position = Town.on(w.x, w.z); await wait(0.3); key(KEY_E, true); await wait(1.3); key(KEY_E, false); await wait(0.4); var i: bool = g.room == w.k; await wait(1.0); if g.keeper: g.hero.root.position = near_keeper()
		await wait(0.3); var n: Dictionary = g.near(); if not n.is_empty(): key(KEY_E, true); await wait(1.3); key(KEY_E, false)
		var done: bool = g.S.deed.has(w.k) or w.k == "hotel"; await wait(0.5); if g.mode == "shop": g.goods.close(); await wait(0.5)
		if g.room != "": g.hero.root.position = Vector3(Town.d.rx[w.k], Town.gh(5), Town.d.rz - 0.9); await wait(0.4); key(KEY_E, true); await wait(1.3); key(KEY_E, false); await wait(0.5)
		ok("%s: in, does what one does there, out" % w.k, i and done and g.room == "")
	var who := ""; g.hero.root.position = Town.on(1, -45); g.S.bk = Town.d.bark.keys()
	for k in 40:
		await wait(0.3); g.fear = 0.0; if who != "": break
		for c in g.crowd.duplicate(): if c.down == 0 and c.mate == null and Town.d.folk.has(c.m.name): c.stop = 9.0; g.hero.root.position = Town.push(c.pos() + Vector3(1.1, 0, 0)); await wait(0.25); key(KEY_E, true); await wait(0.6); key(KEY_E, false); if not g.conv.is_empty(): who = c.m.name; break
	ok("talks with " + who, who != "")
	g.hero.root.position = Town.on(1, -30); await wait(1.0)
	var f := Foe.make(g, "sabre", g.hero.root.position.z - 5.0, 0.0, g.hero.root.position.x); f.see = 1.0; g.S.hp = 100.0; g.yaw = 0.0; var won := false
	for k in 400:
		await wait(0.02); if g.hud.ui.par.visible: await tap(KEY_F); won = g.fight.count.par > 0; break
	await wait(2.6); ok("F at the gold light turns the sabre aside and he is open", won)
	for i in 12: if not f.dead: mouse(MOUSE_BUTTON_LEFT, true); await wait(0.08); mouse(MOUSE_BUTTON_LEFT, false); await wait(0.5)
	ok("the next blows finish him", f.dead); await _melee_keys(); await _charge(); await _goods_keys()
	g.S.hp = 5.0; g.hurt(50.0, g.hero.root.position + Vector3(0, 0, -4)); await wait(3.2); ok("arrest, sign on the screen", g.mode == "dead" and g.hud.ui.dead.modulate.a > 0.9); g.again(); await wait(0.6); ok("try again", g.mode == "play" and g.S.hp > 90); g._finish(); await wait(10.0); ok("the crossing leads to the last page", g.mode == "end"); print("HANDS ", "all ok" if bad == 0 else "%d wrong" % bad); if watch: watch.tell()
	get_tree().quit()
func _end(m: String) -> void:
	print("BOT ", m, " t ", roundi(t), " kills ", g.S.kills, " arrests ", deaths, " z ", roundi(g.hero.root.position.z), " real s ", (Time.get_ticks_msec() - t0) / 1000); kind = "done"; if watch: watch.tell()
	get_tree().quit()
var hop := Vector2.INF
func _play(dt: float) -> void:
	t += dt; n += 1; var P: Vector3 = g.hero.root.position; g.keys.clear(); g.firing = false
	if n % 1500 == 0: print("t ", roundi(t), " z ", roundi(P.z), " hp ", roundi(g.S.hp), " got ", g.S.got, " hold ", roundi(g.S.hold), " police ", g.foes.size(), " people ", g.crowd.size())
	if g.mode == "dead": deaths += 1; print("arrest at z ", roundi(P.z), " t ", roundi(t)); if deaths > 12: _end("TOO MANY")
	if g.mode == "dead": g.again(); return
	if g.mode in ["sail", "end"]: _end("FINISHED"); return
	if t > 3600: _end("TIME"); return
	var e: Foe = null; for f in g.foes: if not f.dead and f.vis and (e == null or f.pos().distance_to(P) < e.pos().distance_to(P)): e = f
	var D := e.pos().distance_to(P) if e else 99.0; var C: Dictionary = Town.d.church; var to := Vector2(C.x - 1.8, C.z) if not g.S.got and P.z < -103 else (Vector2(-6.8, -106) if not g.S.got else (Vector2(-6, -394) if g.S.boat else (Vector2(-6, -349) if g.S.hold > 0 else Vector2(0, -345))))
	if absf(P.z - to.y) > 14:
		to.y = P.z + (-9 if to.y < P.z else 9); var a: Array = PTS[0]
		for i in range(1, PTS.size()):
			var c: Array = PTS[i]
			if to.y >= c[0]: to.x = lerpf(a[1], c[1], maxf(0, (to.y - a[0]) / (c[0] - a[0]))); break
			a = c
	# the tasks: by the lanes to the square, and there whatever needs nothing but nerve
	var qu: Dictionary = g.quests.now(); var mine := ""; var far := P.x > 34 or P.x < -23
	if qu.has("w") and not g.S.boat and g.S.hold <= 0:
		if last_q != qu.id: print("task ", qu.id, " t ", roundi(t), " hp ", roundi(g.S.hp), " kills ", g.S.kills, " arrests ", deaths); last_q = qu.id; q_t = t
		if t - q_t > 400: print("STUCK at ", P, " task ", qu.id); _end("STUCK"); return
		var w: Array = qu.w[0] if qu.w[0][4] != null else qu.w[1]; for x in qu.w: if x[3] == "spot" and String(x[5].get("need", "quiet")) == "quiet": w = x; break
		var a3: Vector3 = g.quests.at(qu, w[4]); mine = w[5].get("t", w[1]); to = Vector2(a3.x, a3.z)
		if w[3] == "peb" and Vector2(P.x, P.z).distance_to(to) < 4 and t - q_t > 25: g.ways.noise(a3); g.quests.pebble(a3)   # he throws the pebble
	if mine != "" or far:
		if mine == "" and g.S.got: to = Vector2(-2, -200)
		var p2 := Vector2(P.x, P.z); if n % 8 == 0 or hop == Vector2.INF or p2.distance_to(hop) < 0.6: hop = Town.way(p2, to)
		to = hop
	else: hop = Vector2.INF
	if g.room != "": mine = "Go"; to = Vector2(Town.d.rx[g.room], Town.d.rz - 0.9)   # he got into a house: out again
	var poor: bool = g.args.has("poor"); var sh: bool = g.goods.has("revolver") and g.S.am.revolver + g.S.res.revolver > 0
	if poor:   # he plays from the beginning like a player: the knife first, then whatever the fallen carried
		if not g.goods.has("knife"): to = Goods.KNIFE; mine = "Take your knife"; hop = Vector2.INF
		elif (e == null or D > 14) and P.x < 34 and P.x > -23: for f: Foe in g.foes: if f.dead and not f.robbed and f.dt0 > 0.8 and f.dt0 < 30 and f.pos().distance_to(P) < 7: to = Vector2(f.pos().x, f.pos().z); mine = "Search"; hop = Vector2.INF; break
		if g.S.hp < 50 and g.S.med.bandage + g.S.med.tonic > 0: g.goods.heal()
		if g.goods.has("knife") and e and (D < 4.5 or not sh) and D < 45: _hand(e, D, dt); g.step(dt); return
		if sh and g.S.w != "revolver" and e: g.swap("revolver")
	if n % 45 == 0: side = (-side if side != 0 else 1.0) if Vector2(P.x, P.z).distance_to(l) < 0.4 else 0.0; l = Vector2(P.x, P.z)
	if e and D < 45:
		var v: Vector3 = e.pos() + Vector3.UP * 1.2 - g.cam.global_position; g.yaw = atan2(-v.x, -v.z) + randf_range(-0.012, 0.012); g.pit = asin(clampf(v.normalized().y, -1, 1)); g.keys.ads = true; if n % 4 == 0: g.shoot()
		g.keys[KEY_S if D < 6 else (KEY_A if n % 60 < 30 else KEY_D)] = true
	else:
		g.yaw = atan2(-(to.x - P.x), -(to.y - P.z)); g.pit = 0; var q: Dictionary = g.near(); if not q.is_empty() and (q.t.begins_with(mine) if mine != "" else not far) and not (q.t.begins_with("Go into") or q.t.begins_with("Talk") or q.t.begins_with("Take the cart")): g.keys[KEY_E] = true
		elif Vector2(P.x, P.z).distance_to(to) > 1.2: g.keys[KEY_W] = true; g.keys[KEY_SHIFT] = true
		if side != 0: g.keys[KEY_D if side > 0 else KEY_A] = true
	g.step(dt)

# every way of every task, one after the other, each on a fresh page: play.sh quests
func quests() -> void:
	var Q: Quests = g.quests; var nbad := 0; var cnt := 0
	for q in Quests.ALL:
		if not q.has("w"): continue
		for w in q.w:
			cnt += 1; for f in g.foes: f.m.free_it()
			g.foes.clear(); Q.reset(); Q.wt = {}; g.S = g.fresh(); g.S.coins = 3; for i in 12: g.S.done[i] = 1
			for k in Town.d.streets: g.S.dd.append(k)
			g.S.sd = 1; g.fear = 0; g.S.card = ["press", "church", "tower", "stairs", "quay"]; g.ways.reset(); var o: Dictionary = w[5]; var need := String(o.get("need", ""))
			g.hero.root.position = Town.push(Q.at(q, [0, 9 if q.sq != "post" else -8])); g.hero.last = Vector3.INF; await wait(0.4)
			if not Q.on.has(q.id): print("BAD  ", q.id, " ", w[0], ": nobody there"); nbad += 1; continue
			if w[3] != "kill": for f in g.foes: f.m.root.position = Town.on(300, -200); f.see = 0; f.paid = 900
			g.S.hid = need == "hid" or need.begins_with("coin"); g.S.coat = 1 if need == "coat" else 0; if need.begins_with("deed"): g.S.deed.append(need.split(":")[1])
			var why := ""
			match w[3]:
				"kill": for f in g.foes.duplicate(): g.hurt_foe(f, 999, Vector3.FORWARD, false)
				"in": Q.inside(o.room)
				"peb": g.ways.noise(Q.at(q, w[4])); Q.pebble(Q.at(q, w[4]))
				"ask":
					g.crowd_t = 0
					for i in 60:
						await wait(0.1); if g.crowd.size() > 4: break
					var got := false
					for c: Civ in g.crowd:
						if Town.d.folk.has(c.m.name) and Town.d.folk[c.m.name][1] == "hy" and c.errand == Vector3.INF and not c.down:
							c.m.root.position = Town.push(Q.at(q, [2, 8 if q.sq != "post" else -8])); g.hero.root.position = c.pos() + Vector3(0.9, 0, 0); g.fear = 0; var s: Dictionary = g.ways.second(); if s.has("f") and s.t == String(o.t) % c.m.who(): s.f.call(); got = true
							else: why = "prompt was " + str(s.get("t"))
							break
					if not got and why == "": why = "no Armenian passer-by in 6 s"
				_:
					var p := Q.at(q, w[4]); var u := Town.push(p); g.hero.root.position = u; g.hero.last = Vector3.INF; await wait(0.25); if Vector2(u.x - p.x, u.z - p.z).length() > 1.2 or not Town.inside(u.x, u.z, 0.3): why = "place is %.1f m off" % u.distance_to(p)
					if w[3] == "spot":
						var s: Dictionary = g.near(); if s.get("t", "").begins_with(o.t) and s.d < 100: s.f.call()
						else: why = "prompt was " + str(s.get("t"))
			for i in 260:
				await wait(0.1); if Q.done(q.id): break
			var ok: bool = Q.done(q.id) and g.S.used.get(q.id, []).has(w[0]); if not ok or why != "": nbad += 1
			print("ok   " if ok and why == "" else "BAD  ", q.id, " ", w[0], " ", why)
	print("QUESTS ", cnt, " ways, bad ", nbad); get_tree().quit()

# every key and button of the fight, against a man who only stands there
func _melee_keys() -> void:
	var M: Melee = g.fight; var J := func(b: int, on: bool): var j := InputEventJoypadButton.new(); j.button_index = b as JoyButton; j.pressed = on; Input.parse_input_event(j)
	var X := func(b: int, v: float): var j := InputEventJoypadMotion.new(); j.axis = b as JoyAxis; j.axis_value = v; Input.parse_input_event(j)
	var dummy := func() -> Foe:
		for q in g.foes: q.m.free_it()
		g.foes.clear(); M.reset(); g.S.hp = 100.0; g.S.sab = 1; var p: Vector3 = g.hero.root.position; var f := Foe.make(g, "komiser", p.z - 1.7, 0, p.x); f.see = 1.0; f.vis = true; f.hp = 900.0; f.k = f.k.duplicate(); f.k.hp = 900.0; g.yaw = 0.0; return f
	g.hero.root.position = Town.on(2.5, -16); g.S.w = "knife"; g.S.hid = false; g.hero.set_gun("knife"); g.S.sab = 1; var f: Foe = dummy.call(); await wait(0.4)
	await tap(KEY_4); await wait(1.0); ok("4 takes the sabre", g.S.w == "sabre" and g.hero.weapon == "sabre" and g.hero.off and g.hero.off.visible)
	for pad: bool in [false, true]:
		var n := "pad: " if pad else ""; var down := func() -> void:
			if pad: X.call(JOY_AXIS_TRIGGER_RIGHT, 1.0)
			else: mouse(MOUSE_BUTTON_LEFT, true)
		var up := func() -> void:
			if pad: X.call(JOY_AXIS_TRIGGER_RIGHT, 0.0)
			else: mouse(MOUSE_BUTTON_LEFT, false)
		f = dummy.call(); f.cd = 99; down.call(); await wait(0.08); up.call(); await wait(0.1); ok(n + "a short press strikes", M.mv in ["s1", "s2", "sd", "s3"]); var seen := {}
		for i in 14: down.call(); await wait(0.06); up.call(); await wait(0.14); seen[M.mv] = 1
		ok(n + "the series goes on: %s" % ", ".join(seen.keys()), seen.size() >= 3); await wait(1.0)
		f = dummy.call(); f.cd = 99; down.call(); await wait(0.45); ok(n + "a long press strikes hard", M.mv == "sh"); up.call(); await wait(1.2)
		f = dummy.call(); f.cd = 99; M.adr = 1.0; await wait(0.3)
		if pad: X.call(JOY_AXIS_TRIGGER_LEFT, 1.0); await wait(0.1)
		else: key(KEY_Q, true); await wait(0.1)
		ok(n + "the kick", M.mv == "kick"); X.call(JOY_AXIS_TRIGGER_LEFT, 0.0); key(KEY_Q, false); await wait(0.9)
		f = dummy.call(); f.cd = 99; M.adr = 3.0; await wait(0.3)
		if pad: J.call(JOY_BUTTON_X, true); await wait(0.08); J.call(JOY_BUTTON_X, false)
		else: await tap(KEY_R)
		await wait(0.1); ok(n + "the blow all round", M.mv == "over"); await wait(1.4)
		f = dummy.call(); f.cd = 99; M.adr = 1.0; g.S.hp = 40.0; await wait(0.2)
		if pad: J.call(JOY_BUTTON_DPAD_DOWN, true); await wait(0.08); J.call(JOY_BUTTON_DPAD_DOWN, false)
		else: await tap(KEY_X)
		await wait(0.1); ok(n + "second wind", g.S.hp > 70)
		f = dummy.call(); f.cd = 99; await wait(0.3)
		if pad: J.call(JOY_BUTTON_RIGHT_STICK, true); await wait(0.08); J.call(JOY_BUTTON_RIGHT_STICK, false)
		else: mouse(MOUSE_BUTTON_MIDDLE, true); await wait(0.05); mouse(MOUSE_BUTTON_MIDDLE, false)
		await wait(0.1); ok(n + "the camera holds on to him", M.lock and M.tgt == f); M.lock = false
		for how in ["parry", "step", "roll"]:
			f = dummy.call(); var c: int = M.count.par; var d0: int = M.count.dodge; var h0: int = M.count.hurt; f.cd = 99; await wait(0.4); f.strike(how != "parry"); f.at.two = false; while f.at.size() > 0 and f.at.hit - f.at.t > 0.2: await wait(0.01)
			if how == "parry":
				if pad: J.call(JOY_BUTTON_RIGHT_SHOULDER, true); await wait(0.06); J.call(JOY_BUTTON_RIGHT_SHOULDER, false)
				else: mouse(MOUSE_BUTTON_RIGHT, true); await wait(0.05); mouse(MOUSE_BUTTON_RIGHT, false)
				await wait(0.4); ok(n + "turns a gold blow aside", M.count.par > c and f.open > 0)
			else:
				for i in (2 if how == "roll" else 1):
					if pad: J.call(JOY_BUTTON_A, true); await wait(0.06); J.call(JOY_BUTTON_A, false)
					else: await tap(KEY_SPACE)
					await wait(0.22)
				await wait(0.3); ok(n + how + " away from a red blow", M.count.dodge > d0 and M.count.hurt == h0); await wait(1.0)
	for q in g.foes: q.m.free_it()
	g.foes.clear(); M.reset()

# ---------- money, shops, the bag, the fallen
func _goods_keys() -> void:
	var G: Goods = g.goods; var S: Dictionary = g.S; for q in g.foes: q.m.free_it()
	g.foes.clear(); g.fight.reset(); S.merge(Goods.poor(), true); S.sab = 0; S.has = 0; S.hp = 100.0; S.deed.clear(); G.begin(); g.hero.set_gun(""); g.hero.second(false); g.hero.root.position = Town.on(3.4, 0.8); G.lay(); await wait(0.4)
	await tap(KEY_F); await wait(0.3); ok("empty hands stay empty", g.hero.weapon == "")
	key(KEY_E, true); await wait(0.9); key(KEY_E, false); ok("E takes his knife from the stool", G.has("knife") and not G.blade.visible)
	await wait(0.4); await tap(KEY_F); await wait(0.6); ok("F draws the knife", S.w == "knife" and g.hero.weapon == "knife"); await tap(KEY_H); await wait(0.6)
	var f := Foe.make(g, "polis", 0.0, 0, 0.5); g.foes.append(f); f.die(Vector3(1, 0, 0), false); await wait(1.4); g.hero.root.position = f.pos() + Vector3(0.7, 0, 0); await wait(0.3); var c: int = S.coins
	key(KEY_E, true); await wait(1.1); key(KEY_E, false); ok("E searches the fallen: coins, revolver, tunic", S.coins > c and G.has("revolver") and S.own.has("w_pol"))
	await tap(KEY_I); await wait(0.3); ok("I opens the bag", g.mode == "shop" and G.shop == "bag")
	for i in 12: if G.list()[G.at] != "w_pol": await tap(KEY_DOWN); await wait(0.05)
	await tap(KEY_E); await wait(0.1); ok("E puts the tunic on", S.wear == "w_pol" and g.hero.suit == "polis"); await tap(KEY_I); await wait(0.5); ok("I closes the bag", g.mode == "play" and g.hero.suit == "polis")
	S.hp = 40.0; S.med.bandage = 1; await tap(KEY_T); await wait(0.2); ok("T: a bandage heals", S.hp > 80 and S.med.bandage == 0)
	for k: String in ["arms", "farm", "tail"]:
		var e: Dictionary = {}
		for w in Town.d.ways: if w.k == k: e = w; break
		g._go_in(e); await wait(1.6); ok("into " + k, g.room == k and g.keeper != null); S.deed.append(k); g.hero.root.position = Vector3(Town.d.rx[k], Town.gh(5), g.keeper.root.position.z + 2.0) if k != "tail" else Vector3(Town.d.rx[k], Town.gh(5), g.keeper.root.position.z + 1.9); await wait(0.5)
		key(KEY_E, true); await wait(0.8); key(KEY_E, false); await wait(0.2); ok("E: the shop opens in " + k, g.mode == "shop" and G.shop == k)
		S.coins = 0; G.at = 1; G._show(); await tap(KEY_E); await wait(0.1); ok("no coins, no goods in " + k, not S.own.has(G.list()[1]) and S.coins == 0 and (k != "farm" or S.med.tonic == 0))
		S.coins = 60; await tap(KEY_E); await wait(0.1); ok("bought in " + k, S.coins < 60 and (S.own.has(G.list()[1]) or S.med.tonic == 1)); await tap(KEY_ESCAPE); await wait(0.5); ok("Esc leaves the shop " + k, g.mode == "play" and G.shop == ""); g._go_out(); await wait(1.2)
	ok("dagger in his hand", S.use.knife == "dagger" and g.hero.skin.knife == "ph_dagger" and G.stat("dmg", 1.0) > 0.9); S.merge(Goods.armed(), true); G.begin(); g.hero.root.position = Town.on(2.5, -16); g.hero.last = Vector3.INF; S.w = "revolver"; S.hid = false; g.hero.set_gun("revolver"); S.am.revolver = 7; S.res.revolver = 28; await wait(0.3)
# with the blade: gold is turned aside, red is stepped away from
var nx := 0.0
func _hand(e: Foe, D: float, dt: float) -> void:
	var M: Melee = g.fight; var v: Vector3 = e.pos() - g.hero.root.position; g.yaw = atan2(-v.x, -v.z); nx -= dt; var th: Foe = null
	for f: Foe in g.foes: if not f.dead and f.at.size() > 0 and not f.at.get("done", false) and f.at.hit - f.at.t < 0.24 and f.pos().distance_to(g.hero.root.position) < 3: th = f
	if not M.on(): if nx < 0: nx = 0.6; g.stab()
	if th and M.par_cd <= 0 and M.safe <= 0:
		if th.at.red: g.leap()
		else: M.parry()
		nx = 0.12
	elif D > 2.4: g.keys[KEY_W] = true; g.keys[KEY_SHIFT] = D > 5
	elif nx < 0: M.ask("heavy" if randf() < 0.22 else "light"); nx = 0.3
# a heavy blow held longer hits harder, in two stages
func _charge() -> void:
	var M: Melee = g.fight; var out := []
	for hold: float in [0.3, 1.1, 1.9]:
		for q in g.foes: q.m.free_it()
		g.foes.clear(); M.reset(); g.S.hp = 100.0; g.S.sab = 1; g.S.w = "sabre"; g.S.hid = false; g.hero.set_gun("sabre"); g.hero.root.position = Town.on(2.5, -16); g.yaw = 0.0
		var f := Foe.make(g, "komiser", -18.2, 0, 2.5); f.see = 1.0; f.vis = true; f.hp = 900.0; f.k = f.k.duplicate(); f.k.hp = 900.0; g.foes.append(f); var t := 0.0; await wait(0.3); mouse(MOUSE_BUTTON_LEFT, true)
		while t < 4.0 and f.hp >= 900: f.at = {}; f.cd = 9; f.gh = 0; f.open = 0.2; M.turn_t = 9; f.m.root.position = Town.on(2.5, -18.0); t += g.get_process_delta_time(); await _let(t > hold and M.down)
		mouse(MOUSE_BUTTON_LEFT, false); out.append(roundi(900 - f.hp)); await wait(0.9)
	ok("a heavy blow held longer hits harder, in two stages: %s" % str(out), out[0] > 0 and out[1] > out[0] * 1.25 and out[2] > out[1] * 1.2)
func _let(go: bool) -> void:
	if go: mouse(MOUSE_BUTTON_LEFT, false)
	await get_tree().process_frame
