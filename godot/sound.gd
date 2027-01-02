class_name Sound extends Node
# Recordings, voices with the movement of the mouth, places that sound, and the soundtrack that follows the story.

var n := {}
var last := {}
var loops := {}
var tr := {}
var cur := ""
var heat := 0.0
var warm := 0.0
var was := false
var fk := "fight"
var main: Node
const VOL := {"menu": 0.6, "street": 0.36, "fight": 0.24, "stairs": 0.36, "quay": 0.24, "end": 0.6}

func _ready() -> void:
	n = JSON.parse_string(FileAccess.get_file_as_string("res://assets/fx.json"))
	for k in VOL:
		var p := AudioStreamPlayer.new(); var s: AudioStreamMP3 = load("res://assets/m_%s.mp3" % k); s.loop = true; p.stream = s; p.volume_db = -60; add_child(p); tr[k] = {"p": p, "v": 0.0, "pos": 0.0}

func play(k: String, vol := 1.0, at: Variant = null, rate := 1.0, when := 0.0, far := 1.0) -> void:
	if not n.has(k) or main.mode in ["menu", "pro"] or main.quiet: return
	if when > 0: get_tree().create_timer(when).timeout.connect(func(): play(k, vol, at, rate, 0.0, far)); return
	var c := int(n[k]); var i := randi() % c
	if c > 1 and i == last.get(k, -1): i = (i + 1) % c
	last[k] = i; _start(load("res://assets/fx_%s_%d.mp3" % [k, i]), vol * randf_range(0.88, 1.06), at, rate * randf_range(0.95, 1.05), far)
func _start(s: AudioStream, vol: float, at: Variant, rate: float, far: float) -> Node:
	var p: Node
	if at == null: p = AudioStreamPlayer.new()
	else: p = AudioStreamPlayer3D.new(); p.unit_size = 9.0 * far; p.max_distance = 130.0; p.attenuation_filter_db = -14.0
	p.stream = s; p.volume_db = linear_to_db(maxf(0.001, vol * 0.62)); p.pitch_scale = rate; add_child(p)
	if at != null: p.global_position = at
	p.play(); p.finished.connect(p.queue_free); return p

# a line somebody says: returns how long it is and the player, and moves the mouth
func voice(k: String, who: Man, vol := 1.0, text := "", at: Variant = null, far := 2.2) -> Dictionary:
	var f := "res://assets/v_%s.mp3" % k
	if not ResourceLoader.exists(f):   # not recorded: the lips move as long as one needs to say it
		var d := 1.2 + text.length() * 0.055; var e := []; for i in int((d - 0.3) * 30): e.append(clampf(50 + 45 * sin(i * 0.57) * (0.5 + 0.5 * sin(i * 0.177)), 0, 99))
		if who: who.say(e)
		return {"d": d, "p": null, "who": who}
	var s: AudioStream = load(f); var p: Node = null
	if not main.quiet: p = _start(s, vol * 1.5, at, 1.0, far)
	if who: who.say(Town.d.env.get(k, []))
	return {"d": s.get_length(), "p": p, "who": who}
func stop(v: Dictionary) -> void:
	if v.get("p") != null and is_instance_valid(v.p): v.p.queue_free()
	if v.get("who") != null: v.who.hush()

func loop(k: String, at: Variant, vol: float, far := 30.0) -> void:
	if not n.has("L_" + k): return
	if not loops.has(k):
		if vol < 0.01: return
		var p: Node = AudioStreamPlayer.new() if at == null else AudioStreamPlayer3D.new(); var s: AudioStreamMP3 = load("res://assets/fx_L_%s_0.mp3" % k); s.loop = true; p.stream = s; if at != null: p.unit_size = 5.0; p.max_distance = far
		p.volume_db = -60; add_child(p); p.play(randf() * s.get_length() * 0.8); loops[k] = p
	var q: Node = loops[k]; if at != null: q.global_position = at
	q.volume_db = lerpf(q.volume_db, linear_to_db(maxf(0.001, vol)) if not main.quiet else -60.0, 0.06)

# real fighting: a shot just now, a blade out, a man taking aim, or Levon just hit, with somebody after him close by
func fighting() -> bool:
	var P: Vector3 = main.hero.root.position; var near: Array = main.foes.filter(func(f): return not f.dead and f.see > 0.2 and f.pos().distance_squared_to(P) < 1200)
	return not near.is_empty() and (main.fear > 6.5 or main.last_hit < 2.5 or near.any(func(f): return f.aim > 0 or f.at.size() > 0 or (f.kind == "sabre" and f.rush)))
func song() -> String:
	if main.mode in ["load", "menu", "pro", "dead", "end"]: return "menu"
	if main.mode == "sail" or main.S.get("boat", 0): return "end"
	if main.S.get("hold", 0) > 0: return "quay"
	if heat > 0: return fk
	return "stairs" if main.S.get("got", 0) and main.hero.root.position.z < -172 else "street"

func step(dt: float) -> void:
	if main.hero == null or tr.is_empty(): return
	var play_m: bool = main.mode == "play"; var hot: bool = play_m and fighting()
	if hot: warm += dt; heat = 3.5 if heat > 0 or warm > 0.3 else 0.0
	else: warm = 0.0; if play_m: heat = maxf(0, heat - dt)
	if main.mode in ["menu", "sail"]: heat = 0
	if heat > 0 and not was: fk = "fight" if fk == "quay" else "quay"
	was = heat > 0; var k := song(); var talk: bool = main.talking()
	var lvl: float = 0.10 if main.mode == "pause" else (0.16 if main.mode == "pro" else (0.14 if talk else VOL[k]))
	# one track at a time: the next begins only when the last has died away
	if cur != k and (cur == "" or tr[cur].v <= 0.001): cur = k
	for q in tr:
		var e: Dictionary = tr[q]; var on: bool = q == cur and cur == k; e.v = move_toward(e.v, lvl if on else 0.0, dt * (0.22 if on else 0.45))
		var p: AudioStreamPlayer = e.p
		if on and not p.playing: p.play(e.pos)
		elif not on and p.playing and e.v <= 0.001: e.pos = p.get_playback_position(); p.stop()
		p.volume_db = linear_to_db(maxf(0.0005, e.v))
	# the city around him, quiet as asked
	var c: Vector3 = main.cam.global_position; var out: bool = main.mode in ["play", "talk", "card", "sail", "end"] and main.room == ""; var sail: bool = main.mode in ["sail", "end"]; var z: float = main.hero.root.position.z; var cr := clampf((z + 262) / 40, 0, 1); var sea := clampf((-285 - c.z) / 85, 0, 1); var on := 0.6 if out else 0.0
	loop("crowd", null, 0.0 if sail else 0.10 * cr * on * (0.25 if main.fear > 0 else 1.0)); loop("night", null, (0.08 + 0.24 * (1 - cr) * (1 - sea * 0.6)) * on); loop("sea", null, (0.75 if sail else 0.5 * sea) * on); loop("row", null, 0.6 if sail else 0.0)
	for s in Town.d.spouts: loop("spring", Vector3(s[0], s[1], s[2]), 0.8 * on, 22.0)
	if Town.d.fires.size() > 1: loop("fire", Vector3(Town.d.fires[1][0], Town.d.fires[1][1], Town.d.fires[1][2]), 0.7 * on, 24.0)
	loop("organ", Vector3(6, 31, -4), 0.4 * on if main.fear <= 0 else 0.0, 36.0)
	if out and randf() < dt * (0.12 if sea > 0.2 or sail else 0.03): play("gull", 0.25, c + Vector3(randf_range(-9, 9), 8, randf_range(-9, 9)))
	if out and sea > 0.3 and randf() < dt * 0.02: play("horn", 0.4, c + Vector3(0, 0, -20), 1.0, 0.0, 2.0)
