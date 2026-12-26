## THE WARPED WORDSMITH'S SIGNS, MEASURED (`--only=wsbossanew --what=signs --wsbossanew=1 --lastanew=1 --shots=<dir> --phone=1266x585 --touch=1 [--pose=<move>,...]`): every move of his that strikes a place on the
## floor, once, the hero seven tiles off. For each: `<move>.png` the screen as the phone shows it at half its warning; `<move>_flat.png` the sign alone, one colour, a moment before the blow; and a line
## WSSIGN: of the floor's places (a fifth of a tile apart) how many the blow strikes, how many of these the sign covers, how many it covers that are not struck; and how much lighter or darker the sign makes the stones.
extends "res://scripts/check_wsboss_anew.gd"

const WM := preload("res://scripts/act3/ws_marks.gd")
const AR := preload("res://scripts/act3/ws_anew_rules.gd")
const AF := preload("res://scripts/act3/ws_anew_floor.gd")

## [name, act, meld, when half its warning is over (the act's clock; a meld's own from its slam), a moment before the blow, the hero from him]
const SIGNS := [
	["charge", "charge", "", 0.53, 1.02, Vector2(6.6, 0.4)], ["gore", "gore", "", 0.37, 0.7, Vector2(2.4, 0.4)], ["stomp", "stomp", "", 0.53, 1.03, Vector2(5.6, 0.6)], ["power", "power", "", 1.07, 1.28, Vector2(6.0, 1.0)],
	["flame", "flame", "", 1.62, 0.0, Vector2(6.0, 1.0)], ["frost", "frost", "", 0.47, 0.9, Vector2(6.6, 0.6)], ["lightning", "lightning", "", 6.6, 7.31, Vector2(5.0, 1.0)], ["poison", "poison", "", 2.4, 2.9, Vector2(5.0, 1.0)],
	["eruption", "meld", "eruption", 0.4, 0.58, Vector2(6.6, 0.6)], ["hailstorm", "meld", "hailstorm", 1.9, 2.0, Vector2(6.0, 1.0)], ["thunder", "meld", "thunder", 1.2, 1.62, Vector2(6.0, 1.0)], ["avalanche", "meld", "avalanche", 1.1, 1.9, Vector2(5.0, 1.0)],
	["contagion", "meld", "contagion", 1.6, 2.2, Vector2(6.0, 1.0)], ["scald", "meld", "scald", 0.6, 1.17, Vector2(6.0, 1.0)], ["scaldbeams", "meld", "scald", 2.05, 2.2, Vector2(6.0, 1.0)], ["blight", "meld", "blight", 0.95, 1.62, Vector2(6.0, 1.0)],
	["fumes", "meld", "fumes", 1.2, 1.85, Vector2(5.0, 1.0)], ["wildfire", "meld", "wildfire", 3.45, 4.05, Vector2(6.0, 1.0)], ["frostbite", "meld", "frostbite", -0.75, 0.2, Vector2(6.6, 0.6)],
]


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
	await M._wait(0.4)
	h.loadout.set_level(20, true)
	M.open_endless(20)
	M.final_open = true
	M.go_final()
	while boss == null or M.place != "final":
		await M.get_tree().process_frame
		for x in M._monsters.list:
			if is_instance_valid(x) and x.kind == "wsboss":
				boss = x
	h = M.hero
	h.unhurt = true
	if M._touch != null:
		M._touch.set_process(false)
	M.loot.taught = true
	M.loot.meld_taught = true
	h.walked = 9999.0
	await _calm(3.0)
	for c in M.get_children():
		if c is CanvasLayer:
			c.visible = false
	h.bar_off = true
	load("res://scripts/shadows.gd").NO_RING = true
	for q in SIGNS:
		if M._arg("pose") == "" or q[0] in M._arg("pose").split(","):
			await _one(q)
	print("WSSIGN done")


func _one(q: Array) -> void:
	var foot: bool = q[2] != ""
	_stand(foot, q[5])
	await _calm(1.5)
	_stand(foot, q[5])
	boss.world = Vector2(9.0, 11.6) if q[0] != "gore" else Vector2(12, 12)
	h.world = boss.world + q[5]
	h._place()
	if foot:
		boss.h2.a1["meld"] = (WS.D()["meldIds"] as Array).find(q[2])
	boss.face = (q[5] as Vector2).normalized()
	boss.h2.a1["fx"] = boss.face.x
	boss.h2.a1["fy"] = boss.face.y
	boss.h2.start_act(boss, boss.h2.acts(), WS.ix(q[1]), h)
	var slam := float(AR.MELD["slam"]) if foot else 0.0
	var clear: Image = null
	var done := 0
	var t := 0.0
	var from := h.world as Vector2
	while done < 2 and t < 14.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.world = from
		if boss.h2.act == null:
			boss.h2.a1["wait"] = 9.0
			boss.h2.a1["windNext"] = 0
			boss.h2.a1["runs"] = 0
		if done == 0 and t >= slam + float(q[3]) - 0.001:
			await _snap(q[0])
			done = 1
			if float(q[4]) == 0.0:
				return
		elif done == 1 and t >= slam + float(q[4]) - 0.001:
			await _measure(q, clear)
			done = 2


## The sign alone, and the same places by his rules.
func _measure(q: Array, _clear) -> void:
	var P = boss.mgr.perils
	M.get_tree().paused = true
	AF.hall._moves()
	var hit := {}
	for i in 82:
		for j in 82:
			var w := Vector2(3.9 + i * 0.2, 3.9 + j * 0.2)
			if w.distance_to(Vector2(12, 12)) < 7.9:
				hit[w] = _struck(str(q[0]), w)
	await _snap(q[0] + "_blow")
	var mat: ShaderMaterial = AF.hall._floor_mat
	var off: Array = [boss, h, P, AF.hall._stirs]
	if P.stands != null:
		for c in P.stands.get_children():
			if c is CanvasItem and c != h and c != boss:
				off.append(c)
	for c in [P._air, P._glow if "_glow" in P else null]:
		if c != null:
			off.append(c)
	# (the sickness is laid over the floor by its own patch: that alone stays)
	var sick: ShaderMaterial = null
	if q[0] == "contagion":
		off.erase(P)
		sick = load("res://scripts/act3/ws_anew_kit.gd").mat("sick")
		sick.set_shader_parameter("flat_", 1.0)
		for p in P.list:
			for c in (p["laid"] as Array) + (p["overs"] as Array) if p.has("laid") else []:
				if is_instance_valid(c) and c.material != sick:
					off.append(c)
	var was := off.map(func(c): return c.visible if is_instance_valid(c) else false)
	for c in off:
		if is_instance_valid(c):
			c.visible = false
	mat.set_shader_parameter("flat_", 1.0)
	await RenderingServer.frame_post_draw
	await RenderingServer.frame_post_draw
	var im: Image = M.get_viewport().get_texture().get_image()
	im.save_png("%s/%s_flat.png" % [dir, q[0]])
	M.get_tree().paused = false
	mat.set_shader_parameter("flat_", 0.0)
	if sick != null:
		sick.set_shader_parameter("flat_", 0.0)
	for i in off.size():
		if is_instance_valid(off[i]):
			off[i].visible = was[i]
	var struck := 0
	var covered := 0
	var more := 0
	var near := 0
	var to: Transform2D = h.get_parent().get_global_transform_with_canvas()
	var k: float = float(im.get_width()) / M.get_viewport().get_visible_rect().size.x
	var places := 0
	for w in hit:
		var s: Vector2 = to * (Iso.to_screen(w.x, w.y) * (h.position.length() / maxf(0.001, Iso.to_screen(h.world.x, h.world.y).length()))) * k
		if s.x < 2 or s.y < 2 or s.x > im.get_width() - 3 or s.y > im.get_height() - 3:
			continue
		places += 1
		var c := im.get_pixel(int(s.x), int(s.y))
		# (a shadow may lie on it)
		var on := c.r > 0.12 and c.b > 0.12 and c.g < 0.45 * minf(c.r, c.b)
		if hit[w]:
			struck += 1
			covered += 1 if on else 0
		elif on:
			more += 1
			# (within a tenth of a tile of a place that is struck: the edge)
			for a in 8:
				if _struck(str(q[0]), w + Vector2.from_angle(a * PI / 4.0) * 0.12):
					near += 1
					break
	print("WSSIGN %s: %d places struck of %d seen, the sign covers %d of them (%.1f%%); %d more that are not struck, %d of these within an eighth of a tile of its edge" % [q[0], struck, places, covered, 100.0 * covered / maxf(1.0, struck), more, near])


func _peril(name: String) -> Dictionary:
	var out := {}
	for p in boss.mgr.perils.list:
		if str(p.get("a1", "")) == "wsboss:" + name and float(p["t"]) < float(p["dur"]) - 0.1:
			out = p
	return out


## Whether his blow, falling now, strikes `w`: his rules' own sums (wsboss.gd acting, ws_marks.gd).
func _struck(name: String, w: Vector2) -> bool:
	var A: Dictionary = boss.h2.a1
	var f := Vector2(float(A.get("fx", 1.0)), float(A.get("fy", 0.0)))
	var T2: Dictionary = WS.D()["tune2"]
	match name:
		"charge":
			var sc := float(A.get("scale", 1.0))
			for t in range(33, 70):
				var at: Vector2 = Vector2(A["x0"], A["y0"]) + f * WS.carried(t / 30.0, sc)
				var r := WS.rel_of(at.x, at.y, f.x, f.y, w.x, w.y)
				if r.x > -1.4 and r.x < 1.9 and absf(r.y) < AR.WIDE:
					return true
			return false
		"gore":
			var r := WS.rel_of(boss.world.x, boss.world.y, f.x, f.y, w.x, w.y)
			return r.length() <= float(WS.TU("gore")["reach"]) and (r.length() < 1.2 or absf(atan2(r.y, r.x)) <= AR.GORE_HALF)
		"stomp":
			return w.distance_to(boss.world + f * float(WS.TU("stomp")["foot"])) <= boss.h2.stomp_reach(boss) + float(WS.TU("stomp")["band"])
		"power":
			return w.distance_to(boss.h2.hammer_at(boss)) <= float(WS.TU("power")["reach"])
		"frost":
			var s: Vector2 = boss.world + f * float(WS.D()["ice"]["from"])
			return (WS.D()["ice"]["steps"] as Array).any(func(z): return w.distance_to(WS.art_at(s.x, s.y, f.x, f.y, float(z["a"]), float(z["b"]))) <= float(WS.TU("frost")["reach"]) + 0.25)
		"lightning":
			var p := _peril("orb")
			return not p.is_empty() and w.distance_to(Vector2(p["x"], p["y"])) <= float(WS.TU("bolt")["burst"]["reach"])
		"poison":
			return boss.mgr.perils.list.any(func(p): return str(p.get("a1", "")) == "wsboss:trap" and float(p["a"]) == 0.0 and w.distance_to(Vector2(p["x"], p["y"])) <= AR.SNAP)
	var p := _peril(name if name != "scaldbeams" else "scald")
	if p.is_empty():
		return false
	var at := Vector2(p["x"], p["y"])
	var t := float(p["t"])
	var spots: Array = p.get("lay", {}).get("spots", [])
	match name:
		"eruption":
			return spots.any(func(v): return float(v["t"]) > t and w.distance_to(Vector2(v["x"], v["y"])) <= float(T2["eruption"]["reach"]))
		"hailstorm":
			return spots.any(func(v): return float(v["t"]) > t and float(v["t"]) < t + 0.55 and w.distance_to(Vector2(v["x"], v["y"])) <= float(T2["hail"]["bolt"]["reach"] if int(v["r"]) == 2 else T2["hail"]["reach"]))
		"thunder":
			return spots.any(func(v): return t >= float(v["t"]) and t < float(v["t"]) + float(v["r"]) and w.distance_to(Vector2(v["x"], v["y"])) <= float(T2["thunder"]["reach"]))
		"avalanche":
			return not WM.avalanche_spared(p, w.x, w.y)
		"contagion":
			var G: Dictionary = p["lay"]["grid"]
			var q := AF.flag(w)
			var i := floori((q.x - float(G["x0"])) / float(G["size"]))
			var j := floori((q.y - float(G["y0"])) / float(G["size"]))
			var a := float(G["at"][j * int(G["n"]) + i])
			return a > t and a < t + 0.7
		"scald":
			var d := w.distance_to(at)
			return d >= float(T2["scald"]["inner"]) and d <= float(T2["scald"]["outer"])
		"scaldbeams":
			for kind in ["fire", "frost"]:
				var B := WM.scald_beam_at(2.3, kind)
				var c := cos(float(B["ang"]))
				var s := sin(float(B["ang"]))
				var bx := f.x * c + f.y * s
				var by := f.y * c - f.x * s
				if (w - at).dot(Vector2(bx, by)) > 0.4 and absf((w - at).cross(Vector2(bx, by))) <= float(T2["scald"]["beam"]["half"]):
					return true
			var d := w.distance_to(at)
			return d >= float(T2["scald"]["inner"]) and d <= float(T2["scald"]["outer"])
		"blight":
			return WM.blight_reached(p, float(WS.A("BLIGHT")["heave"]), w.x, w.y)
		"fumes":
			return spots.any(func(v): return float(v["done"]) > t and float(v["t"]) < t + 0.35 and w.distance_to(Vector2(v["x"], v["y"])) <= float(v["r"]))
		"wildfire":
			if spots.any(func(v): return w.distance_to(Vector2(v["x"], v["y"])) <= AR.WILD["whole"]):
				return true
			return p["lay"]["links"].any(func(l): return Geometry2D.get_closest_point_to_segment(w, Vector2(spots[int(l[0])]["x"], spots[int(l[0])]["y"]), Vector2(spots[int(l[1])]["x"], spots[int(l[1])]["y"])).distance_to(w) <= AR.WILD["way"])
		"frostbite":
			return w.distance_to(at) > float(T2["frostbite"]["eye"])
	return false
