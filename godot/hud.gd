class_name Hud extends CanvasLayer
# Everything on the glass, copied one to one from index.html of the browser game: words, fonts, colours, places. Laid out for 1280 by 720.

var g: Node
var ui := {}
var F := {}
const INK := Color("f6e7cc")
const RED := Color("d8412f")
const GOLD := Color("f3d79a")
const NIGHT := Color("0d1430")
const PEOPLE := "levon|Levon, typesetter;w_matron|Mrs. Garabedian;c_julian|Dr. Nersesian;anahit|Miss Arshaluys;w_seamstress|Mrs. Manukian;m_poet|Old Mihran, poet;m_priest|Father Ghevont;yusuf|Yusuf, boatman;w_student|College graduate;m_printer|Master printer;w_grandmother|Grandmother;m_dervish|Dervish of the Galata lodge;m_coffee|Coffee seller;w_flowers|Flower seller;m_simit|Bread seller;m_fisher|Fisherman;w_nurse|Nurse;w_lady|Lady of Pera;w_widow|Widow of Galata;w_greek|Greek lady;w_carsaf|Turkish lady;w_sephardic|Woman of Galata;m_waiter|Waiter;m_grocer|Grocer;m_hamal|Porter;m_tram|Tram conductor;m_clerk|Civil servant;m_levantine|Merchant;m_sailor|Ferry sailor;c_jurgen|Railway engineer;c_alfred|Embassy lawyer;polis|Policeman;polis2|Policeman;polis3|Policeman;polis4|Policeman;jandarma|Gendarme;jandarma2|Gendarme;jandarma3|Gendarme sergeant;komiser|Commissioner;hafiye|Secret police"

func _init() -> void:
	var hy := FontVariation.new(); hy.base_font = load("res://fonts/NotoSerifArmenian.ttf"); hy.variation_opentype = {TextServerManager.get_primary_interface().name_to_tag("wght"): 600}; F.hy = hy
	for q in [["r", "AlegreyaSans-Regular"], ["m", "AlegreyaSans-Medium"], ["b", "AlegreyaSans-Bold"], ["f", "Federo-Regular"]]: var f: FontFile = (load("res://fonts/%s.ttf" % q[1]) as FontFile).duplicate(); f.fallbacks = [hy]; F[q[0]] = f

# text in a box as the browser sets it: size, line height, the box's own top left corner
func text(p: Node, t: String, f: String, s: int, lh: float, x: float, y: float, w: float, al := 0, c := INK, shade := 1) -> Label:
	var l := Label.new(); var ls := LabelSettings.new(); var fo: Font = F[f]; ls.font = fo; ls.font_size = s; ls.font_color = c; var h := fo.get_height(s); ls.line_spacing = lh - h; l.label_settings = ls; l.text = t; l.horizontal_alignment = al; l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if shade > 0: ls.shadow_color = Color(0, 0, 0, 0.42) if shade > 1 else Color(0.024, 0.04, 0.11, 0.35); ls.shadow_size = 7; ls.shadow_offset = Vector2(0, 1); if shade > 1: ls.outline_size = 4; ls.outline_color = Color(0, 0, 0, 0.30)
	p.add_child(l); l.position = Vector2(x, y + (lh - h) / 2); l.size = Vector2(w, 0); return l
func full(c: Control) -> void: c.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT); c.mouse_filter = Control.MOUSE_FILTER_IGNORE
func layer(n: String) -> Control: var c := Control.new(); add_child(c); full(c); c.visible = false; ui[n] = c; return c
func fill(p: Node, c: Color) -> ColorRect: var r := ColorRect.new(); r.color = c; p.add_child(r); full(r); return r
func box(p: Node, c: Color, x: float, y: float, w: float, h: float) -> ColorRect: var r := ColorRect.new(); r.color = c; r.mouse_filter = Control.MOUSE_FILTER_IGNORE; p.add_child(r); r.position = Vector2(x, y); r.size = Vector2(w, h); return r
func picture(p: Node, f: String) -> TextureRect: var t := TextureRect.new(); t.texture = load("res://assets/%s.jpg" % f); t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; t.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED; p.add_child(t); full(t); return t
func shade(p: Node, stops: Array, down := false) -> TextureRect:
	var gr := Gradient.new(); gr.offsets = PackedFloat32Array(stops.map(func(q): return q[0])); gr.colors = PackedColorArray(stops.map(func(q): return q[1])); var t := GradientTexture2D.new(); t.gradient = gr; t.width = 4 if down else 256; t.height = 256 if down else 4; t.fill_to = Vector2(0, 1) if down else Vector2(1, 0); var r := TextureRect.new(); r.texture = t; r.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; p.add_child(r); full(r); return r
const SIDE := [[0.0, Color(0.024, 0.035, 0.094, 0.88)], [0.48, Color(0.024, 0.035, 0.094, 0.55)], [0.8, Color(0.024, 0.035, 0.094, 0.05)], [1.0, Color(0.024, 0.035, 0.094, 0.05)]]
const SCR := [[0.0, Color(0.031, 0.047, 0.133, 0.86)], [0.55, Color(0.031, 0.047, 0.133, 0.5)], [1.0, Color(0.031, 0.047, 0.133, 0.0)]]
# the left column stands in the middle of a taller window, as it does in the browser
func column(p: Node) -> Control: var c := Control.new(); p.add_child(c); c.set_anchors_and_offsets_preset(Control.PRESET_CENTER_LEFT); c.offset_top = -360; c.offset_bottom = 360; c.offset_right = 1280; c.mouse_filter = Control.MOUSE_FILTER_IGNORE; return c
func button(p: Node, t: String, x: float, y: float, w: float, f: Callable, two := false) -> Button:
	var b := Button.new(); b.text = t; b.add_theme_font_override("font", F.b); b.add_theme_font_size_override("font_size", 19); b.focus_mode = Control.FOCUS_NONE; b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND; p.add_child(b); b.position = Vector2(x, y); b.size = Vector2(w, 50); var a := Color(INK, 0.16) if two else RED; var h := Color(INK, 0.28) if two else Color("ee5643")
	for q in [["normal", a], ["hover", h], ["pressed", h], ["disabled", Color(INK, 0.14)]]: var s := StyleBoxFlat.new(); s.bg_color = q[1]; s.set_corner_radius_all(3); b.add_theme_stylebox_override(q[0], s)
	for c in ["font_color", "font_hover_color", "font_pressed_color"]: b.add_theme_color_override(c, Color.WHITE)
	b.add_theme_color_override("font_disabled_color", INK); b.pressed.connect(f); return b

func menu() -> void:   # stands at once, while the city is still being built
	var m := layer("menu"); picture(m, "s_menu"); shade(m, SIDE); var c := column(m); text(c, "Կոստանդնուպոլիս", "hy", 27, 35.1, 64, 78, 560, 0, INK, 0); text(c, "1915", "f", 104, 98.8, 64, 127.1, 560, 0, INK, 0)
	text(c, "Constantinople, the evening of 24 April 1915. The police are going from door to door with a list of Armenian names. Yours is on it.", "r", 17, 25.5, 64, 239.9, 560); text(c, "You are Levon, a typesetter from Pera. Save the parish registers, warn the families you can, and reach the boat on the Golden Horn.", "r", 17, 25.5, 64, 304.9, 560)
	ui.go = button(c, "Lighting the lamps", 64, 369.9, 214.5, func(): g.prologue()); ui.go.disabled = true; button(c, "People of the city", 288.5, 369.9, 184.7, func(): ui.ppl.visible = true, true)
	var K := ["W A S D", "Move", "Mouse", "Look, fire", "Right button", "Aim", "Shift", "Run", "Space", "Vault, dodge", "C", "Crouch", "R", "Reload", "E, hold", "Knock, take, talk", "H", "Hide the weapon", "F", "Knife", "M", "Map of the city", "1, 2, 3", "Revolver, rifle, knife"]
	for i in K.size(): text(c, K[i], "r" if i % 2 else "b", 16, 24, [64, 159.7, 293.7, 350.9][i % 4], 439.9 + 27 * (i / 4), 200, 0, Color(INK, 0.85 if i % 2 else 1.0), 0)
	text(c, "Levon and the people he meets are fictional. The arrests and the landmarks are real; the street plan is condensed. Contains gun violence. Spoken in Armenian and Turkish, with English subtitles. Best with sound.", "r", 14, 21, 64, 614.9, 560, 0, Color(INK, 0.8), 0); m.visible = true
	var p := layer("ppl"); fill(p, Color(0.024, 0.035, 0.094, 0.96)).mouse_filter = Control.MOUSE_FILTER_STOP; var sc := ScrollContainer.new(); p.add_child(sc); full(sc); sc.mouse_filter = Control.MOUSE_FILTER_STOP; var q := Control.new(); q.custom_minimum_size = Vector2(1240, 1262); sc.add_child(q); text(q, "People of the city", "f", 52, 54.6, 90, 64, 1100, 0, INK, 0); button(q, "Back", 90, 126.6, 92.8, func(): ui.ppl.visible = false); var L := PEOPLE.split(";")
	for i in L.size(): var e := L[i].split("|"); var x := 90 + 139 * (i % 8); var y: float = [196.6, 396.1, 614.3, 813.8, 1013.3][i / 8]; box(q, Color(0.102, 0.125, 0.22), x, y, 127, 158.8); var t := TextureRect.new(); t.texture = load("res://assets/p_%s.jpg" % e[0]); t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; t.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED; t.mouse_filter = Control.MOUSE_FILTER_IGNORE; q.add_child(t); t.position = Vector2(x, y); t.size = Vector2(127, 158.8); text(q, e[1], "r", 15, 18.75, x, y + 164.7, 127, 0, INK, 0)

func screen(n: String, h: String, t: String, b: String, w: float, f: Callable) -> void: var p := layer(n); shade(p, SCR); var c := column(p); text(c, h, "f", 104, 98.8, 64, 258.9, 900, 0, INK, 0); text(c, t, "r", 17, 25.5, 64, 371.7, 560); button(c, b, 64, 411.2, w, f)
func at_edge(p: Node, pre: int) -> Control: var c := Control.new(); p.add_child(c); c.set_anchors_and_offsets_preset(pre); c.mouse_filter = Control.MOUSE_FILTER_IGNORE; return c

func build() -> void:
	# the evening colours and the dark corners of the original picture
	var gd := ColorRect.new(); add_child(gd); move_child(gd, 0); full(gd); var gm := ShaderMaterial.new(); gm.shader = load("res://grade.gdshader"); gd.material = gm; ui.grade = gm; ui.graded = gd
	var red := ColorRect.new(); add_child(red); move_child(red, 1); full(red); var rm := ShaderMaterial.new(); var rs := Shader.new(); rs.code = "shader_type canvas_item;uniform float a=0.0;void fragment(){float d=length((UV-0.5)*1.41421);COLOR=vec4(0.588,0.047,0.031,0.8*smoothstep(0.35,1.0,d)*a);}"; rm.shader = rs; red.material = rm; ui.red = rm
	var h := layer("hud"); var tl := at_edge(h, Control.PRESET_TOP_LEFT); var bl := at_edge(h, Control.PRESET_BOTTOM_LEFT); var br := at_edge(h, Control.PRESET_BOTTOM_RIGHT); var ce := at_edge(h, Control.PRESET_CENTER); var tr := at_edge(h, Control.PRESET_TOP_RIGHT); var tc := at_edge(h, Control.PRESET_CENTER_TOP)
	ui.obj = text(tl, "", "f", 25, 28.75, 24, 20, 400, 0, INK, 2); ui.sub = text(tl, "", "r", 17, 25.5, 24, 48.5, 400, 0, INK, 2); text(bl, "Levon", "r", 17, 25.5, 24, -68.5, 230, 0, INK, 2); ui.bar = box(bl, INK, 24, -38, 230, 8)
	ui.am = text(br, "", "b", 46, 46, -426, -91.5, 400, 2, INK, 2); ui.amt = text(br, "", "b", 22, 22, -426, -71, 400, 2, INK, 2); ui.wn = text(br, "", "r", 17, 25.5, -426, -45.8, 400, 2, INK, 2)
	ui.coin = text(br, "", "r", 17, 25.5, -426, -118, 400, 2, GOLD, 2); ui.thx = text(tc, "", "f", 30, 36, -400, 118, 800, 1, GOLD, 2); ui.thx.modulate.a = 0; _shop()
	ui.x = ce; ce.draw.connect(func():
		var s: float = 5 + g.hero.sp * 2 + g.recoil * 180 - g.ads * 3; var c := RED if g.hit_t > 0 else INK
		for r in [Rect2(-1, -9 - s, 2, 9), Rect2(-1, s, 2, 9), Rect2(-9 - s, -1, 9, 2), Rect2(s, -1, 9, 2)]: ce.draw_rect(r.grow(1.5), Color(0, 0, 0, 0.35)); ce.draw_rect(r, c))
	var dr := at_edge(h, Control.PRESET_CENTER); dr.modulate.a = 0; ui.dir = dr; dr.draw.connect(func(): dr.draw_colored_polygon(PackedVector2Array([Vector2(0, -130), Vector2(34, -118), Vector2(-34, -118)]), RED))
	var us := at_edge(h, Control.PRESET_CENTER); ui.use = text(us, "", "b", 17, 25.5, -300, 64.8, 600, 1, INK, 2); ui.ub = box(us, RED, -60, 95.3, 0, 4)
	ui.use2 = text(us, "", "b", 17, 25.5, -300, 106, 600, 1, INK, 2); ui.ub2 = box(us, GOLD, -60, 136.5, 0, 4)
	var pa := at_edge(h, Control.PRESET_CENTER); ui.par = pa; pa.offset_top -= 86; pa.offset_bottom -= 86; pa.draw.connect(func(): pa.draw_circle(Vector2.ZERO, 27, Color(0.024, 0.035, 0.094, 0.55)); pa.draw_arc(Vector2.ZERO, 25.5, 0, TAU, 48, GOLD, 3, true)); ui.part = text(pa, "F", "b", 28, 34, -27, -17, 54, 1, GOLD, 0); pa.visible = false
	ui.place = Control.new(); tc.add_child(ui.place); ui.place_hy = text(ui.place, "", "hy", 17, 24.65, -280, 24, 560, 1, GOLD, 2); ui.place_en = text(ui.place, "", "r", 17, 22.95, -280, 73.3, 560, 1, INK, 2)
	var mk := Control.new(); h.add_child(mk); full(mk); ui.marks = mk; mk.draw.connect(_marks.bind(mk))
	var mp := ColorRect.new(); tr.add_child(mp); mp.position = Vector2(-192, 22); mp.size = Vector2(168, 168); mp.mouse_filter = Control.MOUSE_FILTER_IGNORE; var mm := ShaderMaterial.new(); var ms := Shader.new(); ui.mini = mm; ui.minir = mp
	ms.code = "shader_type canvas_item;uniform sampler2D m:filter_linear;uniform vec2 p;uniform float yaw=0.0;void fragment(){vec2 v=(UV-0.5)*168.0;float r=length(v);vec2 w=v/84.0*62.0;float c=cos(yaw),s=sin(yaw);w=vec2(c*w.x+s*w.y,-s*w.x+c*w.y)+p;vec2 q=vec2((890.0+w.x*4.0)/2080.0,(1630.0+w.y*4.0)/1720.0);vec4 t=(q.x>0.0&&q.x<1.0&&q.y>0.0&&q.y<1.0)?texture(m,q):vec4(0.0);vec3 o=mix(vec3(0.078,0.094,0.173),t.rgb,t.a*0.8);float a=mix(0.72,1.0,t.a*0.8);float e=abs(r-83.0);o=mix(o,vec3(0.914,0.863,0.753),1.0-smoothstep(0.6,1.6,e));a=mix(a,1.0,1.0-smoothstep(0.6,1.6,e));COLOR=vec4(o,a*(1.0-smoothstep(83.4,84.4,r)));}"
	mm.shader = ms; mm.set_shader_parameter("m", load("res://assets/mini.png")); mp.material = mm; var md := Control.new(); mp.add_child(md); full(md); ui.dots = md; md.draw.connect(_dots.bind(md))
	var bars := layer("bars"); for pre in [Control.PRESET_TOP_WIDE, Control.PRESET_BOTTOM_WIDE]: var r := ColorRect.new(); r.color = Color("04060e"); r.mouse_filter = Control.MOUSE_FILTER_IGNORE; bars.add_child(r); r.set_anchors_and_offsets_preset(pre); r.offset_bottom = 79.2 if pre == Control.PRESET_TOP_WIDE else 0.0; r.offset_top = 0.0 if pre == Control.PRESET_TOP_WIDE else -79.2
	var s := layer("say"); s.visible = true; var sb := at_edge(s, Control.PRESET_CENTER_BOTTOM); ui.sayb = sb; ui.hy = text(sb, "", "hy", 19, 26.5, -330, -200, 660, 1, GOLD, 2); ui.en = text(sb, "", "m", 21, 31.5, -330, -150, 660, 1, INK, 2); ui.who = text(sb, "", "b", 17, 22, -330, -230, 660, 1, Color("e8953f"), 2); sb.modulate.a = 0
	var c := layer("card"); fill(c, Color("05070f")); ui.cimg = picture(c, "s_press"); var cb := shade(c, [[0.0, Color(0.016, 0.024, 0.063, 0.0)], [1.0, Color(0.016, 0.024, 0.063, 0.9)]], true); cb.set_anchors_and_offsets_preset(Control.PRESET_BOTTOM_WIDE); cb.offset_top = -287.6; var cl := at_edge(c, Control.PRESET_BOTTOM_LEFT); ui.ct = text(cl, "", "f", 52, 54.6, 64, -197.6, 1152, 0, INK, 0); ui.cp = text(cl, "", "r", 20, 30, 64, -135, 620, 0, INK, 2); text(cl, "Click, tap or press any key", "r", 14, 21, 64, -65, 1152, 0, Color(INK, 0.8), 0)
	screen("pause", "Paused", "The whistles are getting closer.", "Continue", 125.2, func(): g.go_on()); screen("dead", "They took you", "Another name crossed off the list. Go back to the last corner you held.", "Try again", 125.1, func(): g.again())
	var e := layer("end"); picture(e, "s_end"); shade(e, SIDE); var ec := column(e); text(ec, "Կոստանդնուպոլիս", "hy", 27, 35.1, 64, 150.8, 560, 0, INK, 0); text(ec, "You got out", "f", 104, 98.8, 64, 199.9, 900, 0, INK, 0); ui.score = text(ec, "", "r", 17, 25.5, 64, 312.7, 560)
	text(ec, "Most did not. On the night of 24 April 1915 the Ottoman authorities arrested about 235 to 270 Armenian writers, clergy, doctors, teachers and deputies in Constantinople, and more in the days after. Most were deported inland and killed.", "r", 17, 25.5, 64, 377.7, 560); text(ec, "It marked the beginning of the Armenian Genocide. Estimates of the dead commonly range from 600,000 to 1.5 million. Armenians remember them every year on 24 April.", "r", 17, 25.5, 64, 468.2, 560); button(ec, "Play again", 64, 533.2, 134.4, func(): g.start())
	var cy := layer("city"); fill(cy, Color("1c140d")); cmap = CityMap.new(g); cy.add_child(cmap); full(cmap)
	var mx := layer("map"); fill(mx, Color(0.024, 0.035, 0.094, 0.94)); var mc := at_edge(mx, Control.PRESET_CENTER); var mt := TextureRect.new(); mt.texture = load("res://assets/cmap.png"); mt.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; mt.mouse_filter = Control.MOUSE_FILTER_IGNORE; mc.add_child(mt); mt.position = Vector2(-601.6, -317.3); mt.size = Vector2(896, 634.7)
	var rt := RichTextLabel.new(); rt.bbcode_enabled = true; rt.fit_content = true; rt.scroll_active = false; rt.mouse_filter = Control.MOUSE_FILTER_IGNORE; rt.add_theme_font_override("normal_font", F.r); rt.add_theme_font_override("bold_font", F.b); rt.add_theme_font_size_override("normal_font_size", 16); rt.add_theme_font_size_override("bold_font_size", 16); rt.add_theme_color_override("default_color", INK); rt.add_theme_constant_override("line_separation", 3); rt.add_theme_constant_override("paragraph_separation", 9); var N := ""
	for q in Town.d.sites: if String(q[5]) != "": N += "[p][color=#f3d79a][b]%s. [/b][/color]%s[/p]" % [q[0], q[5]]
	rt.text = N; mc.add_child(rt); rt.position = Vector2(320, -218); rt.size = Vector2(281, 0); var mr := at_edge(mx, Control.PRESET_TOP_RIGHT); text(mr, "M or Space: back to the street", "r", 14, 21, -320, 30, 300, 2, Color(INK, 0.8), 0); _prologue(); ui.fade = fill(self, Color("04060e")); ui.fade.modulate.a = 0; move_child(ui.menu, -1); move_child(ui.ppl, -1)

# ---------- the prologue rolls away into the distance at the narrator's pace: the same tilted plane as in the browser
var pv: SubViewport
var pl: Array = []
var pm: ShaderMaterial
func _prologue() -> void:
	var p := layer("pro"); var bg := fill(p, Color.WHITE); var bm := ShaderMaterial.new(); var bs := Shader.new()
	bs.code = "shader_type canvas_item;uniform vec2 sz=vec2(1280.0,720.0);void fragment(){vec3 c=vec3(0.016,0.024,0.055);float e=length((UV-vec2(0.5,1.15))/vec2(1.2,0.7));c=mix(vec3(0.2,0.125,0.227),c,clamp(e/0.7,0.0,1.0));const vec4 S[9]={vec4(0.12,0.18,1.4,1.0),vec4(0.27,0.44,1.0,0.85),vec4(0.41,0.09,1.6,1.0),vec4(0.58,0.31,1.0,1.0),vec4(0.73,0.14,1.3,0.95),vec4(0.86,0.39,1.0,1.0),vec4(0.06,0.63,1.2,1.0),vec4(0.92,0.71,1.0,0.85),vec4(0.5,2.0,1.0,1.0)};for(int i=0;i<8;i++){float d=length((UV-S[i].xy)*sz);c+=vec3(1.0-smoothstep(0.0,S[i].z,d))*S[i].w;}COLOR=vec4(c,1.0);}"
	bm.shader = bs; bg.material = bm; ui.probg = bm; pv = SubViewport.new(); pv.size = Vector2i(1400, 4096); pv.transparent_bg = true; pv.render_target_update_mode = SubViewport.UPDATE_ALWAYS; add_child(pv)
	for q in Town.d.pro: var l := text(pv, q[0], "hy", 68, 102, 0, 0, 1400, 1, Color("efc25c"), 0); pl.append(l)
	var r := ColorRect.new(); p.add_child(r); full(r); pm = ShaderMaterial.new(); var s := Shader.new()
	s.code = "shader_type canvas_item;uniform sampler2D tx:filter_linear_mipmap;uniform vec2 sz=vec2(1280.0,720.0);uniform float ty=0.0;void fragment(){float P=min(0.6*sz.y,520.0),th=0.4537856,c=cos(th),s=sin(th),o=0.4*sz.y,e=0.3*sz.y;float Y=UV.y*sz.y-e,X=(UV.x-0.5)*sz.x;float yy=P*(Y-(o-e))/(P*c+Y*s);float k=(P-yy*s)/P;float u=X*k,v=yy+o-ty;vec2 q=vec2(u/700.0+0.5,v*2.0/4096.0);float m=clamp((UV.y-0.06)/0.32,0.0,1.0)*(1.0-clamp((UV.y-0.74)/0.10,0.0,1.0));vec4 t=vec4(0.0);if(k>0.0&&q.x>0.0&&q.x<1.0&&q.y>0.0&&q.y<1.0){t=texture(tx,q);}COLOR=vec4(0.937,0.761,0.361,t.a*m);}"
	pm.shader = s; r.material = pm; pm.set_shader_parameter("tx", pv.get_texture()); var b := at_edge(p, Control.PRESET_CENTER_BOTTOM); ui.pe = text(b, "", "r", 20, 28, -380, -106.4, 760, 1, Color("e9e2d2"), 0); var tr := at_edge(p, Control.PRESET_TOP_RIGHT); text(tr, "Space: skip", "r", 14, 21, -222, 34, 200, 2, Color(INK, 0.7), 0)
# Tab: all the ways, task by task; those he has found are gold
func ways_panel() -> void:
	if not ui.has("ways"):
		var w := Control.new(); ui.hud.add_child(w); full(w); fill(w, Color(0.024, 0.035, 0.094, 0.90)); ui.ways = w; ui.wbody = Control.new(); w.add_child(ui.wbody); ui.wbody.set_anchors_and_offsets_preset(Control.PRESET_CENTER); ui.wn2 = -1
	ui.ways.visible = g.ways.open and g.room == ""; if not ui.ways.visible: ui.wn2 = -1; return
	var key: int = g.ways.count() * 10 + (1 if g.S.got else 0) + 1000 * g.quests.count(); if ui.wn2 == key: return
	ui.wn2 = key; for c in ui.wbody.get_children(): c.queue_free()
	var B: Control = ui.wbody; text(B, "There is always another way", "f", 40, 42, -580, -326, 900, 0, INK, 0); text(B, "Tasks done: %d of %d, Yusuf comes after %d.   Ways found: %d of %d.   Coins: %d.   L closes this page." % [g.quests.count(), Quests.ALL.size(), Quests.NEED, g.ways.count(), g.ways.total(), g.S.coins], "r", 17, 25.5, -580, -276, 900, 0, Color(INK, 0.8), 0); var X := [-580, -580, 30, 30, 30]; var Y := [-226, 78, -226, -34, 158]; var n := 0
	var tk: String = g.ways.task()
	for k: String in ["police", tk if not Ways.LIST.has(tk) else "books", "warn", "quay", "leave"]:
		var L: Array = Ways.LIST.get(k, []); var now: bool = k == tk
		if L.is_empty(): for q in Quests.ALL: if q.id == k: L = [q.t, q.w]
		text(B, L[0] + ("   (now)" if now else ""), "f", 23, 27, X[n], Y[n], 520, 0, Color("f08a78") if now else INK, 0); var U: Array = g.S.used.get(k, [])
		for i in L[1].size(): var q: Array = L[1][i]; var on: bool = U.has(q[0]); var y: float = Y[n] + 32 + i * 28; text(B, q[1], "b", 16, 22, X[n], y, 200, 0, GOLD if on else INK, 0); text(B, q[2], "r", 15, 20, X[n] + 170, y + 1, 400, 0, Color(INK, 0.95 if on else 0.62), 0)
		n += 1

func pro_step(t: float) -> void:
	var y := 0.0; var V := get_viewport().get_visible_rect().size; var Y := [-V.y * 0.10]
	for l: Label in pl: var n := l.get_line_count(); l.position.y = y * 2 + (102 - F.hy.get_height(68)) / 2; Y.append(y); y += n * 51 + 37.4
	Y.append(y); var X := [-1.3]; X.append_array(Town.d.prot); var i := 0
	while i < X.size() - 2 and t > X[i + 1]: i += 1
	var ty: float = V.y * 0.60 - y - (t - 54.2) * V.y * 0.12 if t > 54.2 else V.y * 0.60 - (Y[i] + (Y[i + 1] - Y[i]) * (t - X[i]) / (X[i + 1] - X[i])); pm.set_shader_parameter("ty", ty); pm.set_shader_parameter("sz", V); ui.probg.set_shader_parameter("sz", V); var k := -1
	for n in Town.d.pro.size(): if t >= Town.d.prot[n] - 0.2: k = n
	var w: String = Town.d.pro[k][1] if k >= 0 else ""; if ui.pe.text != w: ui.pe.text = w
	ui.pe.position.y = -50.4 - 28 * maxi(1, ui.pe.get_line_count()) + (28 - F.r.get_height(20)) / 2

var since := 0.0
var thx_t := 0.0
var cmap: CityMap
func thank(n: int) -> void: ui.thx.text = "Լավություն.  Thank you.  +%d coins" % n; thx_t = 4.5
# ---------- the shop: the list on the left, he himself with the thing on the right
func _shop() -> void:
	var p := layer("shop"); shade(p, SIDE); shade(p, [[0.0, Color(0.024, 0.035, 0.094, 0.6)], [0.42, Color(0.024, 0.035, 0.094, 0.45)], [0.56, Color(0.024, 0.035, 0.094, 0.0)], [1.0, Color(0.024, 0.035, 0.094, 0.0)]]); var c := column(p); ui.sh1 = text(c, "", "hy", 24, 31, 64, 70, 560, 0, INK, 0); ui.sh2 = text(c, "", "f", 52, 56, 64, 100, 560, 0, INK, 0); ui.shc = text(c, "", "b", 22, 28, 64, 166, 560, 0, GOLD, 0); var v := Control.new(); c.add_child(v); v.position = Vector2(64, 210); v.size = Vector2(560, 440); v.draw.connect(_shop_draw.bind(v)); ui.shv = v
	ui.sht = text(c, "", "r", 17, 25.5, 64, 560, 520); ui.shs = text(c, "", "b", 17, 25.5, 64, 622, 560, 0, GOLD, 0); text(c, "Arrows or wheel: choose.   E: buy or take.   A, D: turn him.   Esc: leave.", "r", 15, 22, 64, 664, 620, 0, Color(INK, 0.75), 0)
func _shop_draw(v: Control) -> void:
	var G: Goods = g.goods; if G.shop == "": return
	var L: Array = G.list()
	for i in L.size():
		var q: Dictionary = Goods.ALL[L[i]]; var y := i * 37.0; var on := i == G.at
		if on: v.draw_rect(Rect2(-12, y, 560, 35), Color(INK, 0.13)); v.draw_rect(Rect2(-12, y, 4, 35), RED)
		v.draw_string(F.b if on else F.r, Vector2(4, y + 24), q.n, 0, -1, 18, INK if on else Color(INK, 0.82)); var st := G.state(L[i]); v.draw_string(F.r, Vector2(300, y + 24), st, 0, 130, 15, Color(INK, 0.6)); var c := G.price(L[i])
		v.draw_string(F.b, Vector2(430, y + 24), "%d coins" % c if c > 0 else ("" if q.k in ["med", "shots"] else ("yours" if G.shop != "bag" else "")), HORIZONTAL_ALIGNMENT_RIGHT, 104, 17, GOLD if g.S.coins >= c else Color("c8705c"))
	var q: Dictionary = Goods.ALL[L[G.at]]; var y := L.size() * 37.0 + 14
	var bars: Array = [["Force", float(q.get("dmg", 0)) / 1.4], ["Reach", (0.9 if q.k == "knife" else 1.35) / 1.9 + float(q.get("r", 0)) / 1.9], ["Speed", float(q.get("sp", 1)) * (1.0 if q.k == "knife" else 0.74)]] if q.k in ["knife", "sabre"] else ([["Unseen", 1.25 - float(q.hush)]] if q.k == "wear" else [])
	if q.k in ["revolver", "rifle"]: var d: Dictionary = Town.d.gun[q.k]; bars = [["Force", d.dmg / 120.0], ["Speed", 0.4 / d.rate], ["Shots", d.cap / 8.0]]
	if y < 330: for i in bars.size(): v.draw_string(F.r, Vector2(4, y + 14 + i * 22), bars[i][0], 0, 80, 15, Color(INK, 0.8)); v.draw_rect(Rect2(80, y + 5 + i * 22, 220, 6), Color(INK, 0.15)); v.draw_rect(Rect2(80, y + 5 + i * 22, 220 * clampf(bars[i][1], 0.04, 1), 6), GOLD)
func shop_step() -> void:
	var G: Goods = g.goods; var q: Dictionary = Goods.ALL[G.list()[G.at]]; ui.sh1.text = Goods.SHOP[G.shop].hy; ui.sh2.text = Goods.SHOP[G.shop].n; ui.shc.text = "%d coins" % g.S.coins; ui.sht.text = q.hy + "\n" + q.t; ui.shs.text = G.said; ui.shv.queue_redraw()
func show_mode(m: String) -> void:
	since = 0; for k in ["menu", "pause", "dead", "end", "pro", "map", "card", "shop", "city"]: ui[k].visible = k == m
	ui.ppl.visible = false; ui.hud.visible = m == "play"; ui.bars.visible = m == "talk"; ui.say.visible = m in ["play", "talk"]; ui.graded.visible = m != "pro"; if m == "dead": ui.dead.modulate.a = 0.0
var say_on := false
var who := ""
func say(t: String, top := "") -> void:
	say_on = t != ""; if t == "": return
	ui.who.text = who.to_upper()
	var a := t.find('"'); var b := t.rfind('"'); var k := t.substr(a + 1, b - a - 1) if a >= 0 and b > a else t; ui.hy.text = top if top != "" else Town.d.hy.get(k, ""); ui.en.text = k if who != "" else t   # as in a film: the name above, the words without quotation marks

# the fight: light on the blade that is about to come (gold: turn it aside, red: get away), how much is left of whom, strength and the three marks
func _duel(c: Control) -> void:
	var cam: Camera3D = g.cam; var F0: Melee = g.fight; if F0 == null or g.room != "": return
	for f: Foe in g.foes:
		if f.dead or not f.brawl or f.pos().distance_to(g.hero.root.position) > 9: continue
		var top: Vector3 = f.pos() + Vector3.UP * 1.95; if cam.is_position_behind(top): continue
		var v := cam.unproject_position(top); var w := 46.0; c.draw_rect(Rect2(v.x - w / 2 - 1, v.y - 1, w + 2, 5), Color(0.024, 0.035, 0.094, 0.6)); c.draw_rect(Rect2(v.x - w / 2, v.y, w * clampf(f.hp / f.k.hp, 0, 1), 3), GOLD if f.open > 0 else INK)
		if F0.lock and F0.tgt == f: c.draw_colored_polygon(PackedVector2Array([v + Vector2(-5, -12), v + Vector2(5, -12), v + Vector2(0, -5)]), INK)
		if f.at.size() > 0 and not f.at.done:
			var left: float = f.at.hit - f.at.t; var k := 0.0
			if f.at.red: k = clampf((f.at.hit - left) * 6, 0, 1) * (0.75 + 0.25 * sin(f.at.t * 26))
			elif left < 0.44: k = clampf((0.44 - left) * 12, 0, 1)
			if k > 0.02:
				var s: Vector3 = f.m.muzzle; if f.m.gun: s = f.m.gun.global_position + f.m.gun.global_basis.z.normalized() * 0.2
				if cam.is_position_behind(s): continue
				var q := cam.unproject_position(s); var col := Color("ff3b2a") if f.at.red else Color("ffd873"); var r := (34.0 if f.at.red else 28.0) * k
				c.draw_circle(q, r * 0.55, Color(col, 0.20)); for a in 4: var d := Vector2.from_angle(a * PI / 2 + PI / 4 * (1 if f.at.red else 0)); var n := Vector2(-d.y, d.x) * r * 0.13; c.draw_colored_polygon(PackedVector2Array([q + d * r, q + n, q - n]), Color(col, 0.95))
				c.draw_circle(q, r * 0.16, Color(1, 1, 0.94))
	if F0.on() and (F0.fighting() or F0.stam < 99):
		var y := c.size.y - 24.0; c.draw_rect(Rect2(24, y, 230, 4), Color(1, 1, 1, 0.14)); c.draw_rect(Rect2(24, y, 2.3 * F0.stam, 4), Color("d8603c") if F0.tired else GOLD)
		if F0.chg > 0 and F0.acting(): for i in 2: var o := Vector2(272 + i * 20, y + 5); var q := 7.0; c.draw_colored_polygon(PackedVector2Array([o + Vector2(0, -q), o + Vector2(q, 0), o + Vector2(0, q), o + Vector2(-q, 0)]), GOLD if F0.stage() > i else Color(1, 1, 1, 0.18))
		for i in 3: var x := 24.0 + i * 79; c.draw_rect(Rect2(x, y + 9, 72, 4), Color(1, 1, 1, 0.14)); c.draw_rect(Rect2(x, y + 9, 72 * clampf(F0.adr - i, 0, 1), 4), Color("7fb4e8"))
func _marks(c: Control) -> void:
	_duel(c)
	var cam: Camera3D = g.cam; var P: Vector3 = g.hero.root.position; var V := c.size; var L: Array = []; var o: Array = g.goal(); var far: float = P.z + 340 if o[1] == "Reach the quay" else o[0].distance_to(P); L.append([o[0], "%d m" % roundi(far) if far > 3 else "", RED])
	if g.room == "": for i in Town.d.doors.size(): var d: Dictionary = Town.d.doors[i]; var q := Vector3(d.x, Town.gh(d.z) + 3.7, d.z); if not g.S.warned.has(i) and q.distance_to(P) < 30: L.append([q, d.name, Color("3f82c9")])
	if g.room == "" and cmap.mark != Vector2.INF:   # his own mark from the map, until he stands on it
		var mk := Vector3(cmap.mark.x, Town.base(cmap.mark.x, cmap.mark.y) + 2.4, cmap.mark.y); var md := Vector2(P.x, P.z).distance_to(cmap.mark); L.append([mk, "%d m" % roundi(md), Color("3fa98a")])
		if md < 4: cmap.mark = Vector2.INF
	for q in L:
		if cam.is_position_behind(q[0]): continue
		var v := cam.unproject_position(q[0]); if absf(v.x / V.x * 2 - 1) > 1.05: continue
		v.y = clampf(v.y, V.y * 0.12, V.y * 0.86); var d := v + Vector2(0, -13.2); for e in [[10.5, INK], [8.5, q[2]]]: var r: float = e[0]; c.draw_colored_polygon(PackedVector2Array([d + Vector2(0, -r), d + Vector2(r, 0), d + Vector2(0, r), d + Vector2(-r, 0)]), e[1])
		var w: float = F.b.get_string_size(q[1], 0, -1, 15).x; var t := v + Vector2(-w / 2, 13); c.draw_string_outline(F.b, t + Vector2(0, 1), q[1], 0, -1, 15, 5, Color(0, 0, 0, 0.45)); c.draw_string(F.b, t, q[1], 0, -1, 15, INK)
func _dots(c: Control) -> void:
	var P: Vector3 = g.hero.root.position; var yaw: float = g.yaw; var K := 84.0 / 62.0; var o := c.size / 2; var dot := func(x: float, z: float, col: Color, r: float): var q := Vector2(x - P.x, z - P.z).rotated(yaw).limit_length(57) * K + o; c.draw_circle(q, r + 1.0, Color("14182c"), true, -1, true); c.draw_circle(q, r, col, true, -1, true)
	for i in Town.d.doors.size(): var d: Dictionary = Town.d.doors[i]; if not g.S.warned.has(i) and Vector2(d.x - P.x, d.z - P.z).length() < 62: dot.call(d.x, d.z, Color("4a8fe0"), 4.0)
	for q in g.foes: if not q.dead and q.see > 0.2: dot.call(q.pos().x, q.pos().z, Color("e0503c"), 3.4)
	if cmap.mark != Vector2.INF: dot.call(cmap.mark.x, cmap.mark.y, Color("3fa98a"), 5.0)
	var e: Array = g.goal(); dot.call(e[0].x, e[0].z, Color("f0b83c"), 5.0); var A := PackedVector2Array([o + Vector2(0, -8), o + Vector2(6, 7), o + Vector2(0, 3.5), o + Vector2(-6, 7)]); c.draw_colored_polygon(A, Color.WHITE); A.append(A[0]); c.draw_polyline(A, Color("14182c"), 1.6, true)

func step(dt: float) -> void:
	since += dt; var S: Dictionary = g.S; var hurt: float = maxf(0, 0.55 - g.taken_t * 0.3) if g.mode == "dead" else (maxf((1 - g.last_hit * 1.4) * 0.9, (35 - S.hp) / 60) if g.mode == "play" else 0.0); ui.red.set_shader_parameter("a", maxf(0, hurt)); ui.dir.modulate.a = clampf(1.2 - g.last_hit, 0, 1); ui.grade.set_shader_parameter("k", maxf(0, g.city.tod))
	if g.mode == "dead": ui.dead.modulate.a = clampf((since - 1.3) / 1.4, 0, 1)
	if g.mode == "card": var z := 1 + 0.07 * pow(1 - clampf(since / 14, 0, 1), 2.2); ui.cimg.scale = Vector2.ONE * z; ui.cimg.pivot_offset = ui.cimg.size / 2
	ui.sayb.modulate.a = move_toward(ui.sayb.modulate.a, 1.0 if say_on else 0.0, dt / 0.35); var bot: float = -(93.6 if g.mode == "talk" else 122.4) * get_viewport().get_visible_rect().size.y / 720.0; var n: int = maxi(1, ui.en.get_line_count()); ui.en.position.y = bot - n * 31.5 + (31.5 - F.m.get_height(21)) / 2; ui.hy.position.y = bot - n * 31.5 - 3 - ui.hy.get_line_count() * 26.5 + (26.5 - F.hy.get_height(19)) / 2; ui.who.position.y = (ui.hy.position.y if ui.hy.text != "" else ui.en.position.y) - 24
	if g.mode == "city": cmap.step(dt); return
	if g.mode == "shop": shop_step(); return
	if g.mode != "play": return
	ways_panel(); var o: Array = g.goal(); ui.obj.text = o[1]; ui.sub.text = "Yusuf lands in %d seconds" % ceili(S.hold) if S.hold > 0 else "Favours (Լավություն): %d of %d.   Households warned: %d of %d" % [g.quests.count(), Quests.ALL.size(), S.warned.size(), Town.d.doors.size()]; ui.bar.size.x = 230.0 * S.hp / 100; ui.x.queue_redraw(); ui.marks.queue_redraw(); ui.dots.queue_redraw(); ui.minir.visible = g.room == ""; ui.mini.set_shader_parameter("p", Vector2(g.hero.root.position.x, g.hero.root.position.z)); ui.mini.set_shader_parameter("yaw", g.yaw)
	var P: Vector3 = g.hero.root.position; var seen: bool = g.foes.any(func(f): return not f.dead and f.see > 0.2 and f.pos().distance_squared_to(P) < 2500); var sus := 0.0; for f in g.foes: if not f.dead: sus = maxf(sus, f.sus)
	ui.am.text = "" if S.hid or S.w in ["knife", "sabre"] or g.room != "" else ("…" if g.rel > 0 else "%d / %d" % [S.am[S.w], S.res[S.w]]); ui.amt.text = "" if not S.hid or g.room != "" else ("They know you" if seen or S.hold > 0 else ("They are looking at you" if sus > 0.15 else "Nobody suspects you")); ui.amt.label_settings.font_color = Color("ff9a7a") if seen or sus > 0.15 else INK; ui.wn.text = "" if g.room != "" else (("Empty hands" if g.goods.any() == "" else "Weapon hidden") if S.hid else (Goods.ALL[S.use[S.w]].n if S.use.has(S.w) and S.w in ["knife", "sabre"] else Town.d.gun[S.w].n)); ui.x.visible = not S.hid and g.cine.is_empty() and g.room == ""
	ui.coin.text = "%d coins%s" % [g.S.coins, "" if g.S.med.bandage + g.S.med.tonic == 0 else "   %d against wounds (T)" % (g.S.med.bandage + g.S.med.tonic)]; ui.thx.modulate.a = clampf(thx_t, 0, 1); thx_t -= dt
	ui.part.text = "R1" if g.pad else "F"
	ui.par.visible = g.foes.any(func(f): return not f.dead and f.v2().distance_to(Vector2(P.x, P.z)) < 3.2 and f.at.size() > 0 and not f.at.red and not f.at.done and f.at.hit - f.at.t < Melee.PARRY)
