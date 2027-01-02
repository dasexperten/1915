class_name Quests
# What has to be done on this night before Yusuf's boat can take anybody across. Twelve tasks in the squares of the two outer quarters,
# and the registers of the church between them. Each has five ways; any one is enough. The people and places are invented,
# the night is not: the arrests of 24 April 1915, the closed newspapers, the telegraph orders, the ambassador Morgenthau who asked and was refused.
#   k: spot  go there and hold E          in    go into that house and do what is done there          wait  stay near for n seconds without being seen       kill  no policeman left standing there
#      peb   let a pebble fall there      ask   V, an Armenian passer-by nearby
#   need: hid (weapon hidden)  quiet (nobody sees him)  coin:n  coat  deed:x (has been to that shop)      at: from the middle of the square
const ALL := [
	{"id": "list", "sq": "post", "t": "Learn whose names are on the list", "in": "The police post. Inside lies the list for tonight. Find out whose names are on it.", "hy": "Ոստիկանատունը։ Ներսում այս գիշերվա ցուցակն է։ Իմացիր, թե ում անուններն են այնտեղ։", "ok": "Two hundred and forty names. Writers, doctors, priests. They will be taken from their beds.", "ohy": "Երկու հարյուր քառասուն անուն։ Գրողներ, բժիշկներ, քահանաներ։ Նրանց անկողնից են տանելու։",
		"foes": [["polis", 3, -3], ["komiser", -2, -4]], "it": [["paper", 0, 1.0]], "w": [["listen", "Listen at the window", "stand by the barred window, unseen", "wait", [-4.2, 2.4], {"n": 7}], ["clerk", "Pay the clerk", "at the back door, one coin", "spot", [0, 12.4], {"t": "Pay the clerk for a look at the list", "need": "coin:1"}], ["read", "Read it yourself", "go in; the desk is in the back", "in", [0, 0.2], {"room": "karak"}], ["force", "Take it by force", "no guard left at the post", "kill", null, {}], ["ask", "Ask who sweeps there", "V; somebody has seen the list", "ask", null, {"t": "Ask %s about the list"}]]},
	{"id": "wound", "sq": "spring", "t": "Help the wounded compositor", "in": "Aram, a compositor of your own printing house. A sabre cut. He cannot walk like this.", "hy": "Արամն է, քո տպարանի գրաշարը։ Սրի վերք է։ Այսպես նա քայլել չի կարող։", "ok": "Aram: \"I can stand. They are looking for the type, Levon. It is in the market court.\"", "ohy": "Արամ. «Կարող եմ կանգնել։ Տառերն են փնտրում, Լևոն։ Շուկայի բակում են։»",
		"foes": [["polis", 9, 9]], "who": [["m_printer", -4.6, 4.2, 1.6, "sit"]], "w": [["bandage", "A clean bandage", "from any pharmacy", "spot", [-4.4, 2.6], {"t": "Bandage the wound", "need": "deed:farm", "d": 1.6}], ["wash", "Water and linen", "wash it at the fountain first", "spot", [0, 3.2], {"t": "Wet a strip of your shirt for the wound", "d": 2.4}], ["barber", "Pay the barber-surgeon", "one coin, at the stall", "spot", [4, -5.0], {"t": "Send the barber to Aram", "need": "coin:1"}], ["carry", "Hold the wound shut", "stay with him until it stops bleeding", "wait", [-4.4, 2.8], {"n": 11}], ["ask", "Ask a woman of the quarter", "V; every house has linen", "ask", null, {"t": "Ask %s for linen"}]]},
	{"id": "type", "sq": "court", "t": "Save the lead type and the poems", "in": "Six cases of Armenian type, and the poems of three men who were arrested tonight. The search begins with the shops.", "hy": "Վեց արկղ հայերեն տառ և այս գիշեր ձերբակալված երեք բանաստեղծի գործերը։ Խուզարկությունը սկսում են խանութներից։", "ok": "Letters are heavier than bullets. Tonight they are safe.", "ohy": "Տառերը գնդակներից ծանր են։ Այս գիշեր նրանք ապահով են։",
		"foes": [["polis", 0, 11], ["jandarma", 0, -11]], "it": [["cases", 2.6, 2.4]], "w": [["stall", "Under the vegetables", "the stall with the red awning", "spot", [-1.5, 4.9], {"t": "Hide the cases under the vegetables", "d": 2.0, "need": "quiet"}], ["water", "Into the fountain", "lead does not mind water", "spot", [0, 1.6], {"t": "Sink the type in the fountain", "d": 1.8}], ["porter", "Pay a porter", "one coin, at the south gate", "spot", [0, -9.6], {"t": "Pay the porter to carry the cases away", "need": "coin:1"}], ["force", "Clear the court", "no guard left at the gates", "kill", null, {}], ["ask", "Ask a shopkeeper", "V; they have cellars", "ask", null, {"t": "Ask %s to hide the cases"}]]},
	{"id": "teach", "sq": "garden", "t": "Free the two teachers", "in": "Two teachers of the parish school, in their nightclothes, under guard. A red motor car is on its way for them.", "hy": "Թաղային դպրոցի երկու ուսուցիչ՝ գիշերազգեստով, հսկողության տակ։ Նրանց հետևից կարմիր ավտոմեքենա է գալիս։", "ok": "\"Go by the wall, not by the gate,\" says the older one, and they are gone.", "ohy": "«Պատի կողմով, ոչ դռնով», ասում է մեծը, և նրանք չկան։",
		"foes": [["sabre", 1.5, 6.5], ["polis", -2, 8]], "who": [["c_alfred", -3, 5.4, 3.0, ""], ["w_student", 3, 5.4, 3.3, ""]], "flee": true, "w": [["noise", "A noise by the arbour", "G; a pebble there, and they run", "peb", [0, -10], {"r": 6.0}], ["bribe", "Buy them free", "two coins", "spot", [0, 5.6], {"t": "Buy the teachers free", "need": "coin:2"}], ["order", "Another man's coat", "a coat from the tailor, and a firm voice", "spot", [4.6, 7.6], {"t": "Give an order in the voice of an official", "need": "coat"}], ["force", "Fight the guards", "no guard left in the garden", "kill", null, {}], ["ask", "Have somebody cry fire", "V; ask a neighbour", "ask", null, {"t": "Ask %s to cry fire"}]]},
	{"id": "wire", "sq": "wire", "t": "Stop the telegraph", "in": "The orders to the provinces go out from here by wire. An hour won here is an hour for a whole town.", "hy": "Գավառներին ուղղված հրամանները այստեղից են գնում հեռագրով։ Այստեղ շահած մեկ ժամը մի ամբողջ քաղաքի ժամ է։", "ok": "The key falls silent. Somewhere far away a night watch goes on sleeping.", "ohy": "Հեռագրական սարքը լռեց։ Հեռվում ինչ-որ տեղ գիշերային պահակը շարունակում է քնել։",
		"foes": [["polis", -4, 2], ["jandarma", 4, 3]], "w": [["cut", "Cut the wire", "behind the building", "spot", [3.5, -10.9], {"t": "Cut the wire", "d": 2.4}], ["friend", "The night operator", "go in; he is an old schoolmate", "in", [0, -0.6], {"room": "post"}], ["pay", "A fault on the line", "one coin at the window", "spot", [-3.2, -0.8], {"t": "Pay for a fault on the line", "need": "coin:1"}], ["force", "Take the office", "no guard left before it", "kill", null, {}], ["lamp", "Break the insulator", "G; a pebble at the front of the office", "peb", [0, -1.6], {"r": 5.2}]]},
	{"id": "pass", "sq": "bath", "t": "Get a travel paper for Aram", "in": "Without a stamped paper nobody passes the bridge. The official who stamps them is at the bath tonight.", "hy": "Առանց կնքված թղթի ոչ ոք կամուրջը չի անցնի։ Կնքող պաշտոնյան այս գիշեր բաղնիքում է։", "ok": "One stamp, no name. Enough for one man, if nobody reads it twice.", "ohy": "Մեկ կնիք, առանց անվան։ Մեկ մարդու կհերիքի, եթե երկրորդ անգամ չկարդան։",
		"foes": [["polis", 5, 6]], "who": [["m_clerk", -3.6, 7.6, 0.4, ""]], "it": [["paper", -4.6, 7.8]], "w": [["steal", "Out of his bag", "while nobody looks", "spot", [-4.6, 6.7], {"t": "Take a paper from the bag", "need": "quiet", "d": 1.8}], ["pay", "Pay the fee", "one coin; no questions", "spot", [-2.4, 7.4], {"t": "Pay for a stamped paper", "need": "coin:1"}], ["coat", "As a colleague", "in a coat from the tailor", "spot", [-1.4, 10.4], {"t": "Greet him as a colleague", "need": "coat"}], ["wait", "Wait for the bath", "he goes in, the bag stays", "wait", [-6.8, 8.4], {"n": 12}], ["ask", "Ask the bath servant", "V; somebody who works here", "ask", null, {"t": "Ask %s for a stamped paper"}]]},
	{"id": "books"},
	{"id": "guest", "sq": "mosque", "t": "Bring out the hidden family", "in": "Hodja Mehmed has hidden an Armenian family behind the prayer room. \"This is not in my book,\" he says. \"Take them before dawn.\"", "hy": "Մեհմեդ խոջան հայ ընտանիք է թաքցրել աղոթասրահի հետևում։ «Իմ գրքում այսպիսի բան չկա», ասում է։ «Տար նրանց մինչև լույս։»", "ok": "They go by the garden walls. The hodja locks the door and says nothing to anybody, ever.", "ohy": "Գնում են այգիների պատերի տակով։ Խոջան փակում է դուռը և երբեք ոչ մեկին ոչինչ չի ասում։",
		"foes": [["polis", 7, -3], ["polis", -3, 9]], "who": [["m_dervish", 2.6, 0.6, 0.2, ""], ["w_matron", 3.8, 0.4, -0.2, ""]], "flee": true, "w": [["door", "Straight to the door", "while nobody looks", "spot", [2.4, 1.8], {"t": "Lead the family out", "need": "quiet", "d": 1.6}], ["wudu", "Among the washers", "wait at the fountain, weapon hidden", "wait", [-4.0, 5], {"n": 9, "need": "hid"}], ["pay", "The guard on the corner", "one coin, and he turns round", "spot", [-2.6, 7.6], {"t": "Pay the guard to turn round", "need": "coin:1"}], ["noise", "A noise behind the mosque", "G; a pebble in the back lane", "peb", [0, -11], {"r": 6.0}], ["ask", "Send a neighbour", "V; one of their own fetches them", "ask", null, {"t": "Ask %s to fetch the family"}]]},
	{"id": "fire", "sq": "fire", "t": "Warn the whole quarter from the fire watch", "in": "The fire watch. One lantern up there means fire. Two mean: everybody out of the houses.", "hy": "Հրշեջների աշտարակը։ Վերևում մեկ լապտերը հրդեհ է նշանակում։ Երկուսը՝ բոլորը դուրս տներից։", "ok": "Two lights over the roofs. Street after street the doors open, quietly.", "ohy": "Երկու լույս տանիքների վրա։ Փողոց առ փողոց դռները բացվում են, անաղմուկ։",
		"foes": [["polis", -3, 5], ["jandarma", 5, -2]], "w": [["climb", "Hang the lanterns", "go in at the foot of the tower", "in", [0, 1.9], {"room": "kule"}], ["watch", "The watchman", "one coin for the second lantern", "spot", [2.2, 2.4], {"t": "Pay the watchman for a second lantern", "need": "coin:1"}], ["bell", "The bell rope", "G; hit the bell on the wall", "peb", [0, 1.2], {"r": 2.6}], ["force", "Clear the square", "no guard left at the tower", "kill", null, {}], ["ask", "Send a boy up", "V; ask somebody from the street", "ask", null, {"t": "Ask %s to send word up the tower"}]]},
	{"id": "letter", "sq": "mansion", "t": "Get the letter to the American ambassador", "in": "A letter for Mr. Morgenthau, the American ambassador, with the first names. It must leave this house tonight.", "hy": "Նամակ պարոն Մորգենթաուին՝ Ամերիկայի դեսպանին, առաջին անուններով։ Այս գիշեր պետք է դուրս գա այս տնից։", "ok": "He will read it. He will ask the ministers, and they will refuse him. But it will be written down.", "ohy": "Նա կկարդա։ Կհարցնի նախարարներին, և նրանք կմերժեն։ Բայց գրված կմնա։",
		"foes": [["polis", -4, 6], ["sabre", 5, 7]], "who": [["w_lady", 0.9, 0.9, 0.0, ""]], "it": [["paper", 1.8, 0.7]], "w": [["take", "Carry it yourself", "from the lady at the door, unseen", "spot", [0.4, 2.0], {"t": "Take the letter", "need": "quiet", "d": 1.0}], ["boot", "In the flower pot", "leave it for the embassy gardener", "spot", [-5.0, 1.8], {"t": "Hide the letter in the flower pot", "d": 1.6}], ["groom", "The embassy groom", "one coin, under the tree by the lane", "spot", [6.0, 8.4], {"t": "Give the letter to the embassy groom", "need": "coin:1"}], ["force", "Clear the way", "no guard left before the house", "kill", null, {}], ["ask", "By another hand", "V; a passer-by carries it", "ask", null, {"t": "Ask %s to carry the letter"}]]},
	{"id": "spy", "sq": "coffee", "t": "Take the informer's notebook", "in": "The man under the vine drinks nothing and writes a great deal. From notebooks like his the list was made.", "hy": "Որթատունկի տակ նստած մարդը ոչինչ չի խմում և շատ է գրում։ Ցուցակը կազմվել է այսպիսի տետրերից։", "ok": "Forty names in a neat hand. It burns well.", "ohy": "Քառասուն անուն՝ կոկիկ ձեռագրով։ Լավ է վառվում։",
		"foes": [["polis", 3, -7]], "who": [["hafiye", 3.4, 0.4, 3.0, "sit"]], "it": [["paper", 4.6, -1.0]], "w": [["lift", "Off the table", "from behind, while nobody looks", "spot", [5.0, 1.9], {"t": "Lift the notebook", "need": "quiet", "d": 1.6}], ["coffee", "A cup over it", "one coin for the waiter", "spot", [5, -5.4], {"t": "Pay for a clumsy waiter", "need": "coin:1"}], ["noise", "Draw him away", "G; a pebble in the far arbour", "peb", [-3.4, -6], {"r": 4.0}], ["sit", "Sit down beside him", "weapon hidden; he will go for tobacco", "wait", [2.2, 2.6], {"n": 10, "need": "hid"}], ["ask", "Give him a false name", "V; somebody he trusts", "ask", null, {"t": "Ask %s to distract the informer"}]]},
	{"id": "bread", "sq": "oven", "t": "Get bread to the people in the cellar", "in": "Forty people are in the cellar under the bakery, and nobody has eaten since morning. The ovens are watched.", "hy": "Փռի տակի նկուղում քառասուն մարդ կա, առավոտից ոչ ոք չի կերել։ Փռերը հսկվում են։", "ok": "Forty loaves, and one more for the road. Nobody says thank you. They are counting the children.", "ohy": "Քառասուն հաց և մեկն էլ՝ ճանապարհի։ Ոչ ոք շնորհակալություն չի ասում։ Երեխաներին են հաշվում։",
		"foes": [["jandarma", 3, 5]], "who": [["m_simit", 1.2, 2.6, 0.2, ""]], "it": [["basket", 2.4, 2.6]], "w": [["carry", "Carry the basket", "while nobody looks", "spot", [2.4, 3.6], {"t": "Carry the bread down", "need": "quiet", "d": 2.0}], ["hay", "Under the crates", "the yard by the eastern wall", "spot", [4.4, -3.2], {"t": "Pass the bread through the cellar window", "d": 2.4}], ["buy", "Buy the guard a loaf", "one coin", "spot", [0.4, 3.8], {"t": "Buy bread for the guard, and forty more", "need": "coin:1"}], ["force", "Clear the yard", "no guard left at the ovens", "kill", null, {}], ["ask", "Women with shawls", "V; each takes two loaves", "ask", null, {"t": "Ask %s to carry bread"}]]},
	{"id": "orphan", "sq": "orchard", "t": "Bring the nurse and her orphans to the boats", "in": "The nurse has eleven orphans in the orchard house. The road to the water is watched on both sides.", "hy": "Բուժքույրը այգու տանը տասնմեկ որբ ունի։ Դեպի ջուրը տանող ճանապարհը երկու կողմից հսկվում է։", "ok": "Eleven children, hand in hand, without a sound. Tell Yusuf the boat is ready to come.", "ohy": "Տասնմեկ երեխա՝ ձեռք ձեռքի, առանց ձայնի։ Ասա Յուսուֆին, որ նավակը կարող է գալ։",
		"foes": [["polis", 5, 5], ["jandarma", -5, -6], ["polis", 6, -7]], "who": [["w_nurse", 0.8, 3.4, 0.3, ""]], "flee": true, "w": [["trees", "From tree to tree", "stay among the trees, unseen", "wait", [-2.2, -2.6], {"n": 10}], ["lead", "Lead them now", "while nobody looks", "spot", [0.8, 4.7], {"t": "Lead the children out", "need": "quiet", "d": 1.4}], ["cart", "In the hay cart", "one coin for the driver", "spot", [6, 4.2], {"t": "Pay the driver of the hay cart", "need": "coin:1"}], ["force", "Clear the orchard", "no guard left among the trees", "kill", null, {}], ["ask", "One child, one mother", "V; the women take them by the hand", "ask", null, {"t": "Ask %s to take the children home"}]]}]
const NEED := 10      # so many before Yusuf puts out
var g: Node
var on := {}          # which places are peopled just now: id -> {who, it, foes}
var wt := {}

func _init(main: Node) -> void:
	g = main
	for q in ALL: if q.has("in"): Town.d.hy[q["in"]] = q.hy; Town.d.hy[q.ok] = q.ohy
	Town.d.hy["Yusuf will not put out yet. There is still work to do in the town tonight."] = "Յուսուֆը դեռ չի գա։ Այս գիշեր քաղաքում դեռ գործ կա։"
func done(id: String) -> bool: return (g.S.got == 1) if id == "books" else g.S.qd.has(id)
func count() -> int:
	var n := 0; for q in ALL: if done(q.id): n += 1
	return n
func ready() -> bool: return count() >= NEED or g.args.has("noquests")
func now() -> Dictionary:
	if g.args.has("noquests"): return {}
	for q in ALL: if not done(q.id): return q
	return {}
func at(q: Dictionary, o: Array) -> Vector3: var s: Dictionary = Town.d.sq[q.sq]; return Town.on(s.x + o[0], s.z + o[1])
func goal() -> Array:
	var q := now(); if q.is_empty() or q.id == "books" or (g.S.got and count() >= NEED and g.hero.root.position.z < -176): return []
	return [at(q, [0, 2]) + Vector3.UP * 2.0, q.t]
func reset() -> void:
	wt.clear()
	for k in on.keys(): _clear(k)
func _clear(k: String) -> void:
	for f in on[k].foes: if not f.dead and g.foes.has(f) and f.pos().distance_to(g.hero.root.position) > 40: f.m.free_it(); g.foes.erase(f)
	for m in on[k].who: if is_instance_valid(m.root): m.free_it()
	for n in on[k].it: n.queue_free()
	on.erase(k)

func _thing(kind: String) -> Node3D:
	var n := Node3D.new(); var part := func(s: Vector3, p: Vector3, c: Color): var m := MeshInstance3D.new(); var b := BoxMesh.new(); b.size = s; var t := StandardMaterial3D.new(); t.albedo_color = c; t.roughness = 0.8; b.material = t; m.mesh = b; m.position = p; n.add_child(m)
	match kind:
		"paper":   # a folder with papers on a small table
			part.call(Vector3(0.62, 0.04, 0.46), Vector3(0, 0.72, 0), Color(0.26, 0.16, 0.09)); for i in 4: part.call(Vector3(0.05, 0.72, 0.05), Vector3(0.26 * (1 if i % 2 else -1), 0.36, 0.18 * (1 if i > 1 else -1)), Color(0.22, 0.13, 0.08))
			part.call(Vector3(0.34, 0.03, 0.25), Vector3(0, 0.755, 0), Color(0.36, 0.08, 0.06)); part.call(Vector3(0.30, 0.012, 0.21), Vector3(0.03, 0.777, 0.02), Color(0.82, 0.76, 0.62)); part.call(Vector3(0.05, 0.006, 0.05), Vector3(0.10, 0.786, 0.06), Color(0.5, 0.05, 0.04))
		"cases": for i in 6: part.call(Vector3(0.74, 0.13, 0.46), Vector3(0.02 * (i % 3), 0.07 + i * 0.14, 0.01 * (i % 2)), Color(0.33 + 0.03 * (i % 2), 0.21, 0.12)); part.call(Vector3(0.66, 0.02, 0.38), Vector3(0.02 * (i % 3), 0.135 + i * 0.14, 0), Color(0.32, 0.33, 0.35))
		"basket":
			part.call(Vector3(0.95, 0.34, 0.62), Vector3(0, 0.17, 0), Color(0.42, 0.28, 0.14)); for i in 12: part.call(Vector3(0.26, 0.10, 0.18), Vector3(-0.32 + 0.21 * (i % 4), 0.37 + 0.07 * (i / 8.0), -0.2 + 0.2 * (i / 4 % 3)), Color(0.62, 0.38, 0.15))
	return n
func _people(q: Dictionary) -> void:
	var o := {"who": [], "it": [], "foes": []}; on[q.id] = o
	for w in q.get("who", []):
		if not Man.has(w[0]): continue
		var m := Man.new(w[0]); m.root.position = Town.push(at(q, [w[1], w[2]])); m.root.rotation.y = w[3]; if w[4] == "sit": m.deck = true; m.loop("sit"); m.root.position.y -= 0.02
		o.who.append(m)
	for i in q.get("it", []): var n := _thing(i[0]); g.add_child(n); n.position = at(q, [i[1], i[2]]); n.position.y = Town.gh(n.position.z) + 0.02; o.it.append(n)
	if not g.S.qg.has(q.id): g.S.qg.append(q.id)
	for f in q.foes: var s: Dictionary = Town.d.sq[q.sq]; var F := Foe.make(g, f[0], s.z + f[2], 0, s.x + f[1]); if F: o.foes.append(F)
	o.n = o.foes.size()

func done_by(q: Dictionary, w: Array) -> void:
	if done(q.id): return
	g.S.qd.append(q.id); g.ways.used(q.id, w[0]); var thanks: int = 5 + (q.id.length() * 7 + q.id.unicode_at(0)) % 5; g.S.coins += thanks; g.snd.play("books", 0.7); g.snd.play("drop", 0.5, null, 1.3, 0.6); g.say(q.ok, 7); g.hud.thank(thanks); if ResourceLoader.exists("res://assets/v_q_%s.mp3" % q.id): g.after(0.5, func(): g.snd.voice("q_" + q.id, null, 1.0))
	if on.has(q.id):
		for n in on[q.id].it: n.visible = false
		if q.get("flee", false):
			for m in on[q.id].who: var c := Civ.new(); c.g = g; c.m = m; c.d = 1.0; c.v = 1.4; c.stop = 0; c.errand = Town.on(Town.d.sq[q.sq].x0 - 2, Town.d.sq[q.sq].z0 - 2); c.errand_f = func(): pass; g.crowd.append(c)
			on[q.id].who = []
	if g.room == "": g.check()
	else: g.out.save = true
func _lack(need: String) -> String:   # what is still missing, in words; empty when nothing
	var S: Dictionary = g.S; var p := need.split(":")
	match p[0]:
		"coin": return "" if S.coins >= int(p[1]) else "you need %s coin%s" % [p[1], "s" if p[1] != "1" else ""]
		"quiet": return "" if not g.ways._seen() and g.fear <= 0 else "not while they see you"
		"hid": return "" if S.hid else "hide the weapon first, H"
		"coat": return "" if S.coat else "you need a coat from a tailor"
		"deed": return "" if S.deed.has(p[1]) else "you need a bandage from a pharmacy"
	return ""
func near() -> Dictionary:   # E; when two fit one place, the one he can do
	var best := {}; var P: Vector3 = g.hero.root.position
	for q in ALL:
		if not q.has("w") or done(q.id) or not on.has(q.id): continue
		for w in q.w:
			if w[4] == null or not w[3] in ["spot", "wait"]: continue
			var p := at(q, w[4]); var d := Vector2(P.x - p.x, P.z - p.z).length(); var o: Dictionary = w[5]; var why := _lack(o.get("need", ""))
			if w[3] == "spot" and d < 1.7:
				if why == "": return {"t": o.t + (" (%d left)" % g.S.coins if String(o.get("need", "")).begins_with("coin") else ""), "d": o.get("d", 0.9), "f": _do.bind(q, w)}
				if best.is_empty(): best = {"t": "%s: %s" % [o.t, why], "d": 999.0, "f": func(): pass}
			elif w[3] == "wait" and d < 1.9:
				best = {"t": (w[1] + ": " + why) if why != "" else ("%s: not while they see you" % w[1] if g.ways._seen() else "%s, stay here   %d s" % [w[1], ceili(o.n - wt.get(q.id, 0.0))]), "d": 999.0, "f": func(): pass}
	return best
func _do(q: Dictionary, w: Array) -> void:
	var c: String = w[5].get("need", ""); if c.begins_with("coin"): g.S.coins -= int(c.split(":")[1])
	done_by(q, w)
func _asked(q: Dictionary, w: Array, c: Civ) -> void: g.S.asked.append(c.m.id); c.part(); c.m.say([30, 70, 60, 80, 40, 70, 55, 75, 50, 66, 30, 72, 44, 60, 20, 50]); c.errand = at(q, [0, 3]); c.errand_f = done_by.bind(q, w)
func ask(c: Civ) -> Dictionary:   # V; the task nearest to that person
	var b := {}; var D := 45.0
	for q in ALL:
		if not q.has("w") or done(q.id) or not on.has(q.id): continue
		var d := c.pos().distance_to(at(q, [0, 0])); if d > D: continue
		for w in q.w: if w[3] == "ask": D = d; b = {"t": w[5].t % c.m.who(), "d": 0.7, "f": _asked.bind(q, w, c)}
	return b
# what can be done from within: the list on the desk, the operator, the lantern
func inside(k: String) -> void:
	for q in ALL: for w in q.get("w", []): if w[3] == "in" and w[5].room == k: done_by(q, w)
func pebble(p: Vector3) -> void:
	for q in ALL: if q.has("w") and not done(q.id) and on.has(q.id): for w in q.w: if w[3] == "peb" and at(q, w[4]).distance_to(Vector3(p.x, at(q, w[4]).y, p.z)) < w[5].r: done_by(q, w); return
func step(dt: float) -> void:
	if g.args.has("noquests") or g.room != "": return
	var P: Vector3 = g.hero.root.position
	for q in ALL:
		if not q.has("sq"): continue
		var s: Dictionary = Town.d.sq[q.sq]; var d := Vector2(P.x - s.x, P.z - s.z).length(); var o: Variant = on.get(q.id)
		if o == null:
			if d < 58 and not done(q.id): _people(q)
			continue
		if d > 80: _clear(q.id); continue
		for m: Man in o.who: m.lod = d > 34; m.look_on = d < 9 and not m.deck; m.look = P + Vector3.UP * 1.6; m.pose(dt, 0, 0)
		if done(q.id): continue
		if d < 17 and not g.S.qi.has(q.id): g.S.qi.append(q.id); g.say(q["in"], 8)
		for w in q.w:
			if w[3] == "kill" and o.n > 0 and d < 40 and o.foes.all(func(f): return f.dead): done_by(q, w); break
			if w[3] == "wait":
				var p := at(q, w[4]); if Vector2(P.x - p.x, P.z - p.z).length() < 1.9 and not g.ways._seen() and _lack(w[5].get("need", "")) == "": wt[q.id] = wt.get(q.id, 0.0) + dt; if wt[q.id] > w[5].n: done_by(q, w); break
