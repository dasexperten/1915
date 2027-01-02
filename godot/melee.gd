class_name Melee
# Fighting with the knife and the sabre. Light blows join into a series, a held blow is slow and breaks a guard; gold light on a blade
# says turn it aside, red says get out of the way; whoever was turned aside, or is nearly done, falls to the next blow. Those around
# stand in a ring and come in turn. Space: step or roll; at the last moment time slows down. Blows fill the three marks for the kick.

# A move: T length, hit moment of the blow, go from when the next one may follow, r how far, arc how wide (cosine), dmg, push, in: how
# far he goes with it. K: share of the move, right hand from the hips (right, up, forward), the way the blade points, turn, lean
const MV := {
	# --- sabre
	"s1": {"T": 0.62, "hit": 0.24, "go": 0.36, "r": 2.15, "arc": 0.25, "dmg": 26, "push": 1.6, "in": 1.0, "K": [
		[0.0, Vector3(0.24, 0.20, 0.26), Vector3(-0.2, 0.9, 0.3), 0.0, 0.0], [0.22, Vector3(0.36, 0.64, 0.00), Vector3(0.35, 0.75, -0.55), -0.55, -0.05], [0.40, Vector3(0.12, 0.40, 0.54), Vector3(0.1, 0.25, 0.95), 0.15, 0.14],
		[0.54, Vector3(-0.26, 0.04, 0.34), Vector3(-0.85, -0.35, 0.4), 0.60, 0.20], [0.72, Vector3(-0.30, 0.02, 0.26), Vector3(-0.9, -0.2, 0.1), 0.62, 0.14], [1.0, Vector3(0.20, 0.14, 0.30), Vector3(-0.35, 0.75, 0.55), 0.0, 0.03]]},
	"s2": {"T": 0.62, "hit": 0.24, "go": 0.36, "r": 2.15, "arc": 0.1, "dmg": 26, "push": 1.6, "in": 0.9, "K": [
		[0.0, Vector3(-0.28, 0.04, 0.28), Vector3(-0.9, -0.2, 0.1), 0.55, 0.12], [0.22, Vector3(-0.26, 0.36, 0.20), Vector3(-0.85, 0.3, -0.4), 0.70, 0.02], [0.40, Vector3(0.08, 0.32, 0.56), Vector3(0.0, 0.05, 1.0), 0.05, 0.10],
		[0.54, Vector3(0.44, 0.26, 0.26), Vector3(0.92, 0.1, 0.25), -0.50, 0.10], [0.72, Vector3(0.46, 0.28, 0.16), Vector3(0.85, 0.3, -0.3), -0.55, 0.06], [1.0, Vector3(0.20, 0.14, 0.30), Vector3(-0.35, 0.75, 0.55), 0.0, 0.03]]},
	"s3": {"T": 0.84, "hit": 0.34, "go": 0.58, "r": 2.25, "arc": 0.55, "dmg": 42, "push": 3.4, "in": 1.5, "K": [
		[0.0, Vector3(0.44, 0.28, 0.18), Vector3(0.85, 0.3, -0.3), -0.50, 0.06], [0.26, Vector3(0.16, 0.82, 0.02), Vector3(0.05, 0.45, -0.9), -0.25, -0.16], [0.41, Vector3(0.06, 0.46, 0.56), Vector3(0.0, 0.45, 0.9), 0.05, 0.22],
		[0.52, Vector3(0.00, -0.04, 0.46), Vector3(-0.05, -0.6, 0.8), 0.18, 0.38], [0.74, Vector3(0.00, -0.06, 0.42), Vector3(-0.05, -0.65, 0.75), 0.18, 0.34], [1.0, Vector3(0.20, 0.14, 0.30), Vector3(-0.35, 0.75, 0.55), 0.0, 0.03]]},
	# the knife in his left hand comes in under the sabre
	"sd": {"T": 0.56, "hit": 0.22, "go": 0.34, "r": 1.85, "arc": 0.55, "dmg": 22, "push": 1.2, "in": 1.2, "L": [[0.0, Vector3(-0.22, 0.06, 0.10)], [0.20, Vector3(-0.26, 0.10, -0.10)], [0.39, Vector3(-0.02, 0.26, 0.60)], [0.56, Vector3(-0.02, 0.26, 0.58)], [1.0, Vector3(-0.20, 0.10, 0.16)]], "K": [
		[0.0, Vector3(0.44, 0.28, 0.18), Vector3(0.85, 0.3, -0.3), -0.50, 0.06], [0.20, Vector3(0.30, 0.44, 0.26), Vector3(-0.5, 0.75, 0.3), 0.30, 0.02], [0.39, Vector3(0.24, 0.52, 0.10), Vector3(-0.3, 0.9, -0.2), -0.55, 0.20],
		[0.56, Vector3(0.24, 0.52, 0.08), Vector3(-0.3, 0.9, -0.2), -0.55, 0.20], [1.0, Vector3(0.20, 0.14, 0.30), Vector3(-0.35, 0.75, 0.55), 0.0, 0.03]]},
	# all three marks at once: round himself, and nobody near stays on his feet
	"over": {"T": 1.25, "hit": 0.52, "go": 1.0, "r": 2.9, "arc": -1.1, "dmg": 95, "push": 7.0, "in": 0.6, "heavy": true, "spin": true, "K": [
		[0.0, Vector3(0.24, 0.20, 0.26), Vector3(0.1, 0.9, 0.2), 0.0, 0.0], [0.24, Vector3(0.40, 0.40, -0.14), Vector3(0.7, 0.3, -0.6), -0.95, 0.06], [0.40, Vector3(0.44, 0.30, 0.36), Vector3(0.75, 0.0, 0.65), -0.20, 0.14],
		[0.66, Vector3(0.36, 0.26, 0.42), Vector3(0.6, -0.05, 0.8), 0.20, 0.14], [0.80, Vector3(-0.30, 0.16, 0.30), Vector3(-0.9, -0.1, 0.3), 0.75, 0.20], [1.0, Vector3(0.20, 0.14, 0.30), Vector3(-0.35, 0.75, 0.55), 0.0, 0.03]]},
	"sh": {"T": 1.10, "hit": 0.50, "go": 0.80, "r": 2.45, "arc": -0.3, "dmg": 60, "push": 4.6, "in": 1.5, "heavy": true, "K": [
		[0.0, Vector3(0.24, 0.20, 0.26), Vector3(0.1, 0.9, 0.2), 0.0, 0.0], [0.30, Vector3(0.42, 0.46, -0.16), Vector3(0.6, 0.4, -0.7), -0.95, -0.06], [0.46, Vector3(0.10, 0.28, 0.58), Vector3(0.1, 0.0, 1.0), 0.10, 0.16],
		[0.58, Vector3(-0.40, 0.20, 0.22), Vector3(-0.97, 0.0, 0.1), 0.95, 0.20], [0.76, Vector3(-0.40, 0.22, 0.12), Vector3(-0.85, 0.15, -0.5), 1.0, 0.14], [1.0, Vector3(0.20, 0.14, 0.30), Vector3(-0.35, 0.75, 0.55), 0.0, 0.03]]},
	# --- knife: half as far, half as hard, nearly twice as often
	"k1": {"T": 0.42, "hit": 0.15, "go": 0.22, "r": 1.60, "arc": 0.4, "dmg": 17, "push": 0.8, "in": 0.8, "K": [
		[0.0, Vector3(0.18, 0.20, 0.30), Vector3(-0.3, 0.35, 0.85), 0.0, 0.04], [0.18, Vector3(0.34, 0.40, 0.10), Vector3(0.5, 0.35, 0.6), -0.45, 0.0], [0.37, Vector3(0.06, 0.34, 0.54), Vector3(-0.2, 0.05, 0.95), 0.12, 0.14],
		[0.52, Vector3(-0.22, 0.20, 0.36), Vector3(-0.9, -0.1, 0.4), 0.45, 0.14], [1.0, Vector3(0.16, 0.20, 0.32), Vector3(-0.3, 0.35, 0.85), 0.0, 0.06]]},
	"k2": {"T": 0.42, "hit": 0.15, "go": 0.22, "r": 1.60, "arc": 0.3, "dmg": 17, "push": 0.8, "in": 0.7, "K": [
		[0.0, Vector3(-0.20, 0.22, 0.34), Vector3(-0.9, 0.0, 0.4), 0.42, 0.12], [0.16, Vector3(-0.24, 0.34, 0.24), Vector3(-0.9, 0.2, 0.0), 0.52, 0.04], [0.37, Vector3(0.10, 0.36, 0.54), Vector3(0.1, 0.1, 0.98), 0.0, 0.12],
		[0.52, Vector3(0.38, 0.34, 0.30), Vector3(0.9, 0.1, 0.4), -0.42, 0.10], [1.0, Vector3(0.16, 0.20, 0.32), Vector3(-0.3, 0.35, 0.85), 0.0, 0.06]]},
	"k3": {"T": 0.46, "hit": 0.17, "go": 0.25, "r": 1.75, "arc": 0.6, "dmg": 20, "push": 1.0, "in": 1.1, "K": [
		[0.0, Vector3(0.36, 0.32, 0.26), Vector3(0.7, 0.1, 0.6), -0.40, 0.08], [0.18, Vector3(0.26, 0.10, -0.02), Vector3(0.0, 0.15, 1.0), -0.60, 0.05], [0.38, Vector3(0.06, 0.24, 0.60), Vector3(0.0, 0.1, 1.0), 0.35, 0.20],
		[0.54, Vector3(0.06, 0.24, 0.58), Vector3(0.0, 0.1, 1.0), 0.35, 0.20], [1.0, Vector3(0.16, 0.20, 0.32), Vector3(-0.3, 0.35, 0.85), 0.0, 0.06]]},
	"k4": {"T": 0.66, "hit": 0.25, "go": 0.46, "r": 1.75, "arc": 0.5, "dmg": 30, "push": 2.6, "in": 1.3, "K": [
		[0.0, Vector3(0.10, 0.22, 0.44), Vector3(0.0, 0.1, 1.0), 0.20, 0.14], [0.24, Vector3(0.26, 0.74, 0.08), Vector3(0.0, -0.35, 0.9), -0.50, -0.12], [0.39, Vector3(0.06, 0.44, 0.54), Vector3(-0.1, -0.55, 0.85), 0.20, 0.20],
		[0.52, Vector3(-0.06, 0.12, 0.44), Vector3(-0.2, -0.85, 0.5), 0.40, 0.34], [0.72, Vector3(-0.06, 0.10, 0.42), Vector3(-0.2, -0.85, 0.5), 0.40, 0.30], [1.0, Vector3(0.16, 0.20, 0.32), Vector3(-0.3, 0.35, 0.85), 0.0, 0.06]]},
	"kh": {"T": 0.92, "hit": 0.42, "go": 0.66, "r": 1.95, "arc": 0.6, "dmg": 46, "push": 3.0, "in": 2.3, "heavy": true, "K": [
		[0.0, Vector3(0.18, 0.20, 0.30), Vector3(0.0, 0.3, 0.9), 0.0, 0.04], [0.30, Vector3(0.28, 0.06, -0.14), Vector3(0.0, 0.1, 1.0), -0.85, 0.14], [0.46, Vector3(0.04, 0.30, 0.62), Vector3(0.0, 0.15, 1.0), 0.45, 0.26],
		[0.66, Vector3(0.04, 0.32, 0.60), Vector3(0.0, 0.25, 0.95), 0.45, 0.24], [1.0, Vector3(0.16, 0.20, 0.32), Vector3(-0.3, 0.35, 0.85), 0.0, 0.06]]},
	# --- turning a blade aside; the kick; the last blows
	"par": {"T": 0.50, "hit": 9.0, "go": 0.30, "in": 0.0, "K": [
		[0.0, Vector3(0.20, 0.16, 0.30), Vector3(-0.3, 0.8, 0.5), 0.0, 0.0], [0.16, Vector3(0.14, 0.42, 0.42), Vector3(-0.55, 0.80, 0.25), -0.25, -0.05], [0.42, Vector3(-0.14, 0.44, 0.44), Vector3(-0.75, 0.62, 0.25), 0.40, -0.04],
		[0.66, Vector3(-0.18, 0.40, 0.40), Vector3(-0.85, 0.45, 0.25), 0.45, 0.0], [1.0, Vector3(0.20, 0.16, 0.30), Vector3(-0.35, 0.75, 0.55), 0.0, 0.03]]},
	"kick": {"T": 0.70, "hit": 0.26, "go": 0.50, "r": 1.75, "arc": 0.4, "dmg": 8, "push": 9.0, "in": 0.9, "leg": true, "K": [
		[0.0, Vector3(0.20, 0.16, 0.30), Vector3(-0.3, 0.8, 0.5), 0.0, 0.0], [0.24, Vector3(0.30, 0.20, 0.12), Vector3(0.3, 0.8, 0.2), -0.30, -0.10], [0.40, Vector3(0.34, 0.16, 0.06), Vector3(0.5, 0.7, 0.2), -0.20, -0.30],
		[0.60, Vector3(0.32, 0.16, 0.10), Vector3(0.4, 0.8, 0.2), -0.15, -0.22], [1.0, Vector3(0.20, 0.14, 0.30), Vector3(-0.35, 0.75, 0.55), 0.0, 0.03]]},
	"fs1": {"T": 1.25, "hit": 0.34, "go": 1.10, "r": 2.6, "arc": -1.0, "dmg": 999, "push": 0.6, "in": 1.2, "fin": 0.95, "K": [
		[0.0, Vector3(0.20, 0.16, 0.30), Vector3(-0.2, 0.6, 0.7), 0.0, 0.0], [0.16, Vector3(0.30, 0.16, -0.10), Vector3(0.0, 0.1, 1.0), -0.80, 0.06], [0.29, Vector3(0.06, 0.28, 0.58), Vector3(0.0, 0.05, 1.0), 0.45, 0.24],
		[0.62, Vector3(0.06, 0.26, 0.54), Vector3(0.0, 0.0, 1.0), 0.40, 0.20], [0.76, Vector3(0.28, 0.22, 0.04), Vector3(0.1, 0.0, 1.0), -0.40, 0.0], [1.0, Vector3(0.30, -0.02, 0.16), Vector3(0.35, -0.75, 0.55), 0.0, 0.0]]},
	"fs2": {"T": 1.25, "hit": 0.38, "go": 1.10, "r": 2.6, "arc": -1.0, "dmg": 999, "push": 1.6, "in": 1.0, "fin": 1.15, "K": [
		[0.0, Vector3(0.20, 0.16, 0.30), Vector3(-0.2, 0.6, 0.7), 0.0, 0.0], [0.18, Vector3(0.38, 0.70, -0.06), Vector3(0.4, 0.6, -0.7), -0.90, -0.10], [0.31, Vector3(0.08, 0.40, 0.56), Vector3(0.0, 0.2, 1.0), 0.20, 0.20],
		[0.40, Vector3(-0.34, 0.02, 0.28), Vector3(-0.8, -0.5, 0.2), 0.95, 0.30], [0.70, Vector3(-0.34, 0.00, 0.24), Vector3(-0.8, -0.55, 0.1), 0.95, 0.26], [1.0, Vector3(0.30, -0.02, 0.16), Vector3(0.35, -0.75, 0.55), 0.0, 0.0]]},
	"fk1": {"T": 1.20, "hit": 0.32, "go": 1.05, "r": 2.4, "arc": -1.0, "dmg": 999, "push": 0.3, "in": 1.2, "fin": 0.62, "grab": true, "K": [
		[0.0, Vector3(0.16, 0.20, 0.32), Vector3(-0.2, 0.3, 0.9), 0.0, 0.0], [0.15, Vector3(0.28, 0.00, 0.00), Vector3(0.0, 0.2, 1.0), -0.70, 0.10], [0.28, Vector3(0.06, 0.14, 0.50), Vector3(0.0, 0.35, 0.95), 0.40, 0.16],
		[0.40, Vector3(0.06, 0.22, 0.48), Vector3(0.0, 0.55, 0.85), 0.40, 0.12], [0.62, Vector3(0.06, 0.24, 0.46), Vector3(0.0, 0.55, 0.85), 0.40, 0.10], [0.78, Vector3(0.24, 0.10, 0.10), Vector3(0.0, 0.1, 1.0), -0.30, 0.0], [1.0, Vector3(0.28, -0.04, 0.14), Vector3(0.2, -0.5, 0.8), 0.0, 0.0]]},
	"fk2": {"T": 1.20, "hit": 0.34, "go": 1.05, "r": 2.4, "arc": -1.0, "dmg": 999, "push": 0.5, "in": 1.2, "fin": 0.66, "grab": true, "K": [
		[0.0, Vector3(0.16, 0.20, 0.32), Vector3(-0.2, 0.3, 0.9), 0.0, 0.0], [0.17, Vector3(0.28, 0.74, 0.02), Vector3(0.0, -0.3, 0.95), -0.60, -0.10], [0.29, Vector3(0.06, 0.50, 0.46), Vector3(-0.1, -0.6, 0.8), 0.25, 0.16],
		[0.62, Vector3(0.05, 0.42, 0.44), Vector3(-0.1, -0.65, 0.75), 0.30, 0.18], [0.78, Vector3(0.24, 0.30, 0.10), Vector3(0.0, 0.0, 1.0), -0.30, 0.0], [1.0, Vector3(0.28, -0.04, 0.14), Vector3(0.2, -0.5, 0.8), 0.0, 0.0]]},
}
const STAND := {"sabre": [Vector3(0.20, 0.14, 0.30), Vector3(-0.35, 0.75, 0.55), Vector3(-0.20, 0.06, 0.10)], "knife": [Vector3(0.16, 0.20, 0.32), Vector3(-0.3, 0.35, 0.85), Vector3(-0.14, 0.24, 0.28)]}
# how the police fight: wind up until the blow, how hard, how often they hold the blade before them, how often red, how often a second blow
const WAY := {"polis": {"w": "knife", "dmg": 13, "block": 0.18, "red": 0.10, "two": 0.0}, "jandarma": {"w": "knife", "dmg": 16, "block": 0.25, "red": 0.28, "two": 0.0}, "sabre": {"w": "sabre", "dmg": 20, "block": 0.42, "red": 0.20, "two": 0.45}, "komiser": {"w": "sabre", "dmg": 20, "block": 0.55, "red": 0.28, "two": 0.55}}
const WIND := 0.64; const WIND_RED := 1.0
const PARRY := 0.34      # how long before the blow the parry still meets it
const CLOSE := 6.5       # from here on they fight hand to hand

static func at(k: Array, p: float) -> Array:
	for i in range(1, k.size()):
		if p <= k[i][0]:
			var a: Array = k[i - 1]; var b: Array = k[i]; var u := clampf((p - a[0]) / maxf(0.001, b[0] - a[0]), 0, 1); u = u * u * (3 - 2 * u)
			return [(a[1] as Vector3).lerp(b[1], u), (a[2] as Vector3).lerp(b[2], u), lerpf(a[3], b[3], u), lerpf(a[4], b[4], u)]
	var z: Array = k[-1]; return [z[1], z[2], z[3], z[4]]
static func left(k: Array, p: float) -> Vector3:
	for i in range(1, k.size()):
		if p <= k[i][0]: var u := clampf((p - k[i - 1][0]) / maxf(0.001, k[i][0] - k[i - 1][0]), 0, 1); return (k[i - 1][1] as Vector3).lerp(k[i][1], u * u * (3 - 2 * u))
	return k[-1][1]
# the share of the move a moment stands for; a slower fighter keeps the shape and only takes longer to wind up
static func share(d: Dictionary, t: float, hit := -1.0, T := -1.0) -> float:
	if hit < 0: return t / d.T
	var h: float = d.hit / d.T; return t / hit * h if t < hit else h + (t - hit) / maxf(0.01, T - hit) * (1 - h)

var g: Node
var mv := ""
var t := 0.0
var n := 0              # which blow of the series comes next
var nt := 0.0
var queue := ""
var qt := 0.0
var held := -1.0        # how long the button has been down
var down := false       # still down: the heavy blow is drawn back and gathers force, in two stages, as in Origins
var chg := 0.0
var drawn := false     # he stands with the blade drawn back
const CHG := [0.45, 1.05]
func stage() -> int: return (1 if chg >= CHG[0] else 0) + (1 if chg >= CHG[1] else 0)
var tgt: Foe
var lock := false
var struck: Array = []
var stam := 100.0
var tired := false
var rest := 0.0
var adr := 0.0
var safe := 0.0         # nothing touches him so long
var crit := 0.0
var par := 0.0
var par_cd := 0.0
var reel := 0.0
var turn_t := 0.0       # until somebody attacks again
var a0 := 0.0
var pull := 0.0
var late := 0.0
var fin: Foe
var count := {"hit": 0, "par": 0, "fin": 0, "dodge": 0, "hurt": 0, "kick": 0, "two": 0}
var trail: Array = []
var tm: ImmediateMesh

func _init(main: Node) -> void:
	g = main; tm = ImmediateMesh.new(); var o := MeshInstance3D.new(); o.mesh = tm; o.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; o.custom_aabb = AABB(Vector3(-3000, -300, -3000), Vector3(6000, 900, 6000))
	var m := StandardMaterial3D.new(); m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; m.vertex_color_use_as_albedo = true; m.cull_mode = BaseMaterial3D.CULL_DISABLED; o.material_override = m; g.add_child(o)
func reset() -> void:
	mv = ""; t = 0; n = 0; queue = ""; held = -1; down = false; chg = 0; tgt = null; lock = false; stam = 100; tired = false; adr = 0; safe = 0; crit = 0; par = 0; reel = 0; fin = null; trail.clear(); g.hero.mv = {}; g.hero.mw = 0.0

func has(w: String) -> bool: return g.goods.has(w)
func best() -> String: return "sabre" if has("sabre") else ("knife" if has("knife") else "")
func on() -> bool: return g.mode == "play" and g.room == "" and not g.S.hid and (g.S.w == "knife" or g.S.w == "sabre") and not g.ways.busy()
func near(r: float) -> Array: var P: Vector3 = g.hero.root.position; return g.foes.filter(func(f): return not f.dead and f.see > 0.2 and absf(f.pos().y - P.y) < 1.6 and f.pos().distance_squared_to(P) < r * r)
func fighting() -> bool: return on() and near(CLOSE + 1.5).size() > 0
func acting() -> bool: return mv != ""

# ---------- what the player asks for
func press() -> void:
	if not on(): return
	held = 0.0; down = true
func release() -> void:
	down = false
	if held >= 0 and held < 0.26 and on(): ask("light")
	held = -1.0
func ask(k: String) -> void:
	if reel > 0 and k != "dodge": return
	queue = k; qt = 0.32
func parry() -> void:
	if not on() or reel > 0 or par_cd > 0 or fin: return
	if mv != "" and t < MV[mv].hit and MV[mv].has("heavy"): return
	_begin("par"); par = PARRY; par_cd = 0.55; g.snd.play("cloth", 0.6)
	for f: Foe in near(3.2): if f.at.size() > 0 and not f.at.red and f.at.hit - f.at.t < PARRY and f.at.hit - f.at.t > -0.03 and not f.at.get("done", false): _turned(f); return
func kick() -> void:
	if not on() or reel > 0 or fin: return
	if adr < 1.0: g.snd.play("dry", 0.25); return
	_aim(2.4); adr -= 1.0; count.kick += 1; _begin("kick"); safe = 0.45
# a step or a roll; true when the strength is there
func dodge(roll: bool) -> bool:
	if not on(): return true
	if fin: return false
	if tired: g.snd.play("hurt", 0.25, null, 0.9); return false
	_spend(30.0 if roll else 22.0); mv = ""; g.hero.mv = {}; queue = ""; held = -1; safe = 0.50 if roll else 0.34; par = 0; count.dodge += 1
	for f: Foe in near(4.0):
		if f.at.size() > 0 and not f.at.get("done", false) and f.at.hit - f.at.t < 0.30:   # at the last moment: time slows down and the next blow counts double
			late = 1.0; crit = 2.2; adr = minf(3, adr + 0.5); g.snd.play("cloth", 1.0, null, 0.7); break
	return true
# Second Wind: one mark for a good part of his strength. Overpower: all three for a blow all round
func breathe() -> void:
	if not on() or fin or reel > 0: return
	if adr < 1.0 or g.S.hp > 96: g.snd.play("dry", 0.25); return
	adr -= 1.0; g.S.hp = minf(100, g.S.hp + 35); g.last_hit = 9.0; g.snd.play("cloth", 0.9, null, 0.6); count["wind"] = count.get("wind", 0) + 1
func over() -> void:
	if not on() or fin or reel > 0: return
	if adr < 3.0: g.snd.play("dry", 0.25); return
	_aim(3.5); adr = 0; _begin("over"); safe = 0.9; g.snd.play("sabre", 0.6, null, 0.6, 0.3); count["over"] = count.get("over", 0) + 1
func target() -> void:
	lock = not lock
	if lock: _aim(9.0); lock = tgt != null

func _spend(x: float) -> void:
	stam -= x; rest = 0.8
	if stam <= 0: stam = 0; tired = true
func _aim(r: float) -> void:
	if lock and tgt and not tgt.dead and tgt.pos().distance_to(g.hero.root.position) < 10: return
	var P: Vector3 = g.hero.root.position; var F: Vector3 = g.flat(); var s: Vector2 = g.move()
	if s.length() > 0.2: var y: float = g.yaw; F = Vector3(-sin(y) * s.y + cos(y) * s.x, 0, -cos(y) * s.y - sin(y) * s.x).normalized()
	var b: Foe = null; var bs := 1e9
	for f: Foe in g.foes:
		if f.dead or absf(f.pos().y - P.y) > 1.6: continue
		var v: Vector3 = f.pos() - P; v.y = 0; var d := v.length(); if d > r: continue
		var q := d + (1 - v.dot(F) / maxf(d, 0.05)) * 1.5 - (0.8 if f == tgt else 0.0) - (1.0 if f.open > 0 else 0.0); if q < bs and (d < 1.5 or v.dot(F) / d > -0.2): bs = q; b = f
	tgt = b
func _begin(k: String) -> void:
	mv = k; t = 0; chg = 0.0; struck = []; var P: Vector3 = g.hero.root.position; var d: Dictionary = MV[k]; g.hero.mv = d; g.hero.mp = 0.0; g.aim_t = 0; g.back_t = 0; pull = 0.0
	a0 = g.hero.root.rotation.y
	if tgt and not tgt.dead:
		var v: Vector3 = tgt.pos() - P; a0 = atan2(v.x, v.z); var D := Vector2(v.x, v.z).length(); var want: float = d.get("fin", 1.25 if g.S.w == "sabre" else 0.95); pull = clampf(D - want, -0.3, float(d["in"]) + 0.9)   # he goes as far as the blow needs
	elif k != "par": a0 = g.yaw + PI; pull = float(d["in"]) * 0.5
	g.stab_a = a0

func _start(k: String) -> void:
	var sab: bool = g.S.w == "sabre"; _aim(3.9 if sab else 3.4)
	if tgt and _finish(): return
	if k == "heavy":
		if tired: return
		_spend(18.0); _begin("sh" if sab else "kh"); n = 0; g.snd.play("sabre", 0.35, null, 0.72, 0.2); return
	_spend(5.0); var L := ["s1", "s2", "sd", "s3"] if sab else ["k1", "k2", "k3", "k4"]
	if nt <= 0: n = 0
	_begin(L[n]); n = (n + 1) % L.size(); nt = MV[mv].T + 0.45; g.snd.play("sabre", 0.3, null, (1.0 if sab else 1.5) + randf() * 0.15, maxf(0, MV[mv].hit - 0.1))
# who does not see him, was turned aside, or is nearly done: one blow ends it
func _finish() -> bool:
	var f := tgt; var v: Vector3 = f.pos() - g.hero.root.position; v.y = 0; var D := v.length(); var unseen: bool = f.see <= 0.2
	if D > 2.9 or not (unseen or f.open > 0 or f.hp <= f.k.hp * 0.3): return false
	if f.kind == "komiser" and not unseen and f.hp > f.k.hp * 0.45: return false   # he takes more than one
	var sab: bool = g.S.w == "sabre"; fin = f; f.at = {}; f.held = 1.4; f.open = maxf(f.open, 1.4); _begin(("fs1" if randf() < 0.5 else "fs2") if sab else ("fk1" if randf() < 0.5 else "fk2")); safe = 1.3; count.fin += 1; n = 0
	g.film(f, "quiet" if unseen else "thrust", 1.45 if unseen else 1.2); return true

# ---------- every frame, before he moves
func step(dt: float) -> void:
	nt -= dt; qt -= dt; rest -= dt; safe = maxf(0, safe - dt); crit = maxf(0, crit - dt); par = maxf(0, par - dt); par_cd -= dt; reel = maxf(0, reel - dt); turn_t -= dt
	if late > 0: late = maxf(0, late - dt / 0.30); g.slow = 0.28   # about a second for the one who watches
	if rest < 0: stam = minf(100, stam + dt * (34 if near(7).is_empty() else 20)); if stam > 28: tired = false
	if near(12).is_empty(): adr = maxf(0, adr - dt * 0.05)
	if not on(): mv = ""; held = -1; g.hero.mv = {}; fin = null; _trail(); return
	if tgt and (tgt.dead or tgt.pos().distance_to(g.hero.root.position) > 11): tgt = null; if lock: target()
	if held >= 0:
		held += dt
		if held >= 0.26: ask("heavy"); held = -1.0
	if qt < 0: queue = ""
	if mv != "":
		var d: Dictionary = MV[mv]; var was := t; var back: float = d.hit * 0.56
		if d.has("heavy") and mv != "over" and down and t >= back and t < d.hit and chg < 1.35:
			drawn = true; var s0 := stage(); chg += dt; if stage() > s0: g.snd.play("sabre", 0.45, null, 1.5 + 0.35 * stage()); g.shake = 0.2 * stage()
		else: drawn = false; t += dt * float(g.goods.stat("sp", 1.0))
		g.hero.mp = t / d.T
		if was < d.hit and t >= d.hit: _blow(d)
		if t >= d.T or (t >= d.go and queue != ""): mv = ""; fin = null
	if mv == "" and queue != "" and reel <= 0: var q := queue; queue = ""; _start(q)
	if mv == "": g.hero.mv = {}
	if not g.hero.placed.is_valid(): g.hero.placed = _trail

# where he goes meanwhile: with the blow, or sideways round the one he fights
func drive(v: Vector3, dt: float) -> Vector3:
	if reel > 0.15: return Vector3.ZERO
	if mv == "": return v
	var d: Dictionary = MV[mv]; if pull == 0 or (drawn and d.has("heavy")): return Vector3.ZERO
	var w: float = minf(d.hit, 0.45) if d.hit < 5 else 0.2; var from: float = maxf(0, minf(d.hit, 5) - w * 0.75)
	if t < from or t > minf(d.hit, 5) + 0.02: return Vector3.ZERO
	return Vector3(sin(a0), 0, cos(a0)) * pull / (w * 0.77)
func face() -> float:   # INF: he looks where he goes
	if mv != "":
		if MV[mv].has("spin"): return a0 - TAU * smoothstep(0.26, 0.80, t / MV[mv].T)
		if tgt and not tgt.dead and t < MV[mv].hit: var v: Vector3 = tgt.pos() - g.hero.root.position; a0 = atan2(v.x, v.z)
		return a0
	if not fighting(): return INF
	var f := tgt if tgt and not tgt.dead else null
	if f == null: var b := 1e9; for q: Foe in near(CLOSE): var l: float = q.pos().distance_to(g.hero.root.position); if l < b: b = l; f = q
	if f == null: return INF
	var v: Vector3 = f.pos() - g.hero.root.position; return atan2(v.x, v.z)

func _blow(d: Dictionary) -> void:
	var P: Vector3 = g.hero.root.position; var F := Vector3(sin(a0), 0, cos(a0)); var any := false
	for f: Foe in g.foes.duplicate():
		if f.dead or f in struck or absf(f.pos().y - P.y) > 1.6 or (fin and f != fin): continue
		var v: Vector3 = f.pos() - P; v.y = 0; var D := v.length(); if D > d.r + g.goods.stat("r", 0.0) or (D > 0.5 and v.dot(F) / D < d.arc): continue
		if not fin and not Town.clear(Vector2(P.x, P.z), Vector2(f.pos().x, f.pos().z), 0.05): continue
		struck.append(f); any = true; _land(f, d, v / maxf(D, 0.01))
		if g.S.w == "knife" and not d.has("heavy"): break
	if struck.size() > 1: count.two += 1
	if not any and g.near_wall: g.fx.sparks(P + F * 0.7 + Vector3.UP * 1.2)
func _land(f: Foe, d: Dictionary, v: Vector3) -> void:
	var P: Vector3 = g.hero.root.position; var at := f.pos() - v * 0.18 + Vector3.UP * 1.2; var heavy: bool = d.has("heavy"); var sab: bool = g.S.w == "sabre"
	if fin:
		g.fx.blood(at, -v, 14); g.snd.play("sabre", 0.8, at, 0.75); g.shake = 0.5; adr = minf(3, adr + 0.34); g.hurt_foe(f, 999, v, false); _seen(f); return
	if d.has("leg"):
		f.shove(v, 9.0); f.stun(1.5); g.snd.play("fall", 0.8, at); g.shake = 0.5; g.hurt_foe(f, d.dmg, v, false); g.slow = minf(g.slow, 0.35); return
	# he holds his blade before him: a light blow rings off it, a heavy one throws the guard open
	if f.guards(P, heavy):
		var m: Vector3 = P + v * 0.75 + Vector3.UP * 1.35; g.snd.play("sabre", 1, m, 1.2 + randf() * 0.15); g.snd.play("brass", 0.6, m, 0.65); g.fx.sparks(m); g.shake = 0.5
		if heavy: f.stun(1.25); f.shove(v, 3.0); return
		f.m.par = 1; f.shove(v, 1.0); g.hero.flinch(-v.x, -v.z, 0.9); nt = 0.5; f.back_at(0.28); return
	var st := stage() if heavy else 0; var k: float = [1.0, 1.4, 1.9][st] * (0.72 if sab else 0.66) * g.goods.stat("dmg", 1.0) * (2.0 if crit > 0 else 1.0) * (1.5 if f.behind(P) else 1.0); crit = 0
	count.hit += 1; adr = minf(3, adr + (0.34 if heavy else 0.2)); g.fx.blood(at, -v, 9 if sab else 6); g.snd.play("sabre", 0.55, at, 0.8); g.snd.play("hurt", 0.25, at, 0.8); g.shake = 0.5 if heavy else 0.28; g.slow = minf(g.slow, 0.30 if heavy else 0.45)
	f.shove(v, d.push * [1.0, 1.35, 1.8][st]); g.hurt_foe(f, d.dmg * k, v, false); _seen(f)
	if not f.dead: f.struck(heavy or d.push > 2.2)
	if not f.dead and st == 2: f.stun(1.3); f.m.flinch(v.x, v.z, 2.2); g.snd.play("fall", 0.7, at)   # fully gathered: he is thrown off his feet
func _seen(f: Foe) -> void:
	if not f.dead: f.see = maxf(f.see, 0.5)
	for o: Foe in g.foes: if not o.dead and o.see <= 0.2 and o.pos().distance_to(g.hero.root.position) < 16 and Town.los(o.pos() + Vector3.UP * 1.6, g.hero.root.position + Vector3.UP * 1.3): o.see = 0.3

# ---------- their blows arrive
func _turned(f: Foe) -> void:
	var P: Vector3 = g.hero.root.position; var v: Vector3 = f.pos() - P; v.y = 0; v = v.normalized(); var at := P + v * 0.65 + Vector3.UP * 1.45; a0 = atan2(v.x, v.z); g.stab_a = a0; tgt = f; count.par += 1
	f.at = {}; f.stun(1.7); f.shove(v, 1.8); f.m.flinch(v.x, v.z, 1.7); safe = 0.45; par = 0; par_cd = 0; stam = 100; tired = false; adr = minf(3, adr + 0.5); g.shake = 0.6; g.slow = 0.22
	g.snd.play("sabre", 1, at, 1.35); g.snd.play("brass", 0.8, at, 0.7); g.fx.sparks(at); g.fx.sparks(at); if mv == "par": t = maxf(t, 0.18)
func meets(f: Foe) -> void:   # the moment of his blow
	var P: Vector3 = g.hero.root.position; var v: Vector3 = P - f.pos(); v.y = 0; var D := v.length(); v /= maxf(D, 0.01); var w: Dictionary = WAY[f.kind]; var far: float = (2.05 if w.w == "sabre" else 1.7) + (0.25 if f.at.red else 0.0)
	if D > far or absf(P.y - f.pos().y) > 1.6 or g.mode != "play" or g.room != "" or not g.hop.is_empty(): return
	if safe > 0 or g.roll_t > 0.25 or fin: return
	if par > 0 and not f.at.red and on(): _turned(f); return
	count.hurt += 1; var dmg: float = w.dmg * (1.8 if f.at.red else 1.0); var at := P - v * 0.1 + Vector3.UP * 1.2; var dies: bool = g.S.hp <= dmg
	g.hurt(dmg, f.pos()); g.snd.play("sabre", 0.9, P, 0.85); g.fx.blood(at, v, 10); g.hero.flinch(v.x, v.z, 2.4 if f.at.red else 1.7); g.hero.cut = 1; g.vel += v * (4.0 if f.at.red else 2.0)
	mv = ""; g.hero.mv = {}; queue = ""; held = -1; n = 0; reel = 0.5 if f.at.red else 0.28; if dies: g.film(f, "cut", 0.95)
# whose turn it is: one at a time, two when there are many
func turn(f: Foe) -> bool:
	if turn_t > 0 or fin: return false
	var L := near(CLOSE); var busy := L.filter(func(o): return o.at.size() > 0).size(); if busy >= (2 if L.size() >= 4 else 1): return false
	turn_t = randf_range(0.55, 1.15) if L.size() >= 3 else randf_range(0.9, 1.7); return true

# ---------- the light the blade leaves in the air
var trail_mv := ""
var trail_t := 0
func _trail() -> void:   # a thin crescent behind the outer half of the blade, a sixth of a second long
	var h: Man = g.hero; tm.clear_surfaces(); var now := Time.get_ticks_msec(); var dt := minf(0.1, (now - trail_t) / 1000.0) * float(g.slow); trail_t = now
	if mv != trail_mv: trail.clear(); trail_mv = mv
	for q in trail: q[2] -= dt / 0.16
	trail = trail.filter(func(q): return q[2] > 0)
	if mv == "" or not h.gun or MV[mv].has("leg") or mv == "par" or fin: return
	var d: Dictionary = MV[mv]
	if t > d.hit - 0.10 and t < d.hit + 0.08:
		var b: Transform3D = h.gun.global_transform; var l: float = (0.86 if g.S.w == "sabre" else 0.24) + g.goods.stat("r", 0.0); var z := b.basis.z.normalized(); var A: Vector3 = b.origin + z * l * 0.68; var B: Vector3 = b.origin + z * l
		if trail.size() > 0:
			var o: Array = trail[-1]; var far: float = o[1].distance_to(B)
			if far > 1.5: trail.clear()   # a jump, not a cut
			else:
				var c: Vector3 = h.root.global_position + Vector3.UP * 1.25; var n := clampi(int(far / 0.08), 1, 14)   # between two frames the blade runs on an arc
				for k in range(1, n): var w := k / float(n); var P: Vector3 = o[0].lerp(A, w); var Q: Vector3 = o[1].lerp(B, w); var r: float = lerpf(o[1].distance_to(c), B.distance_to(c), w); trail.append([P, c + (Q - c).normalized() * r, lerpf(o[2], 1.0, w)])
		trail.append([A, B, 1.0])
	if trail.size() < 2: return
	tm.surface_begin(Mesh.PRIMITIVE_TRIANGLE_STRIP)
	for q in trail: tm.surface_set_color(Color(1, 0.96, 0.88, 0.0)); tm.surface_add_vertex(q[0]); tm.surface_set_color(Color(1, 0.96, 0.88, 0.22 * q[2])); tm.surface_add_vertex(q[1])
	tm.surface_end()
