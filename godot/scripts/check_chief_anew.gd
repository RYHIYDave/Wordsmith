## THE TROLL CHIEFTAIN PAINTED ANEW, IN THE RUNNING GAME (`--only=chiefanew --chiefanew=1 --shots=<ABS dir> --phone=1266x585 --touch=1`): floor 9, his camp.
##   `--what=poses`  each of his moves begun and pictured at the seconds POSES says, the hero before him; then his death (`--pose=<name>`: only it)
##   `--what=page`   the moments of his drawn page (docs/audit/2026-12-23/chieftain-anew/his_fight_drawn.png), each pictured as the running game comes to it, and every move's
##     sign at half its warning (`sign_*`); with each picture where he and the hero are on it, and he alone, cut out (`*_him.png`): tools/chief_page_sheet.py. `--pose=hill,meal`
##   `--what=city`   (with `--chiefjungle=1`) the trolls' city as he first comes into it: he lies there, a hill at the foot of the great head; the hero in the clearing
##     `--tree=1`: only that one of his trees; `--fine=1`: of the uprooting eight pictures, from the ground to over his head
##   `--barefilm=1`  with any of them: no buttons, no map, no names and no life bars in the picture
##   `--what=look`   him and the hero side by side, standing (with `--chiefanew=0` for today's)
##   `--what=ails`   burning, poisoned, chilled, tinted by a word: each pictured, and laid only where there is something of him
##   `--what=fight`  a real fight, both lives real, the hero played: `--secs=70`, `--life=0.6` his life as it begins; with `--chiefarrives=1` his entrance
##     first; `--frail=0.6`: his whole life that much of what it is, so that a hero without a word on his moves can be filmed felling him; `--first=hill`: which great move is the first; `--words=1`: Power on both his moves, as a player that far on has a word on each (none that burns: it would tint him). `--frames=<dir>` keeps every picture as the phone shows it. CHIEFFIGHT lines, by the frame drawn.
##     `--trees=1` (for a film): he goes for a tree whenever he is rested for it, and he is rested for it in six seconds, till none is left
##     `--pine=1` (for a film): the last blow falls where a pine stands under his hand (chief_anew_end.gd): the hero leads him to one, and holds it back till then
##     `--keep=7` (one who shoots): he stays that far off; `--plain=1`: no name of the place in the corner (for a film).
##     `--soundlog=<json>`: every sound of it written down (sfx_log.gd), its own music and the place's air recorded besides.
##   `--what=end`    his end pictured (`--way=0..7`, the eighth he faces; `--spot=pine`, `mid`, `edge`: where he falls; `hill`: as he rolls; `--times=0.15,0.9`), and what stands in the camp
##     moved by it; first, for every place of his camp and all eight ways, where he would go: how often a pine is under his hand, how often he has room
##   `--what=cost`   30 s of him: his pictures held, the time a frame takes (`--chiefanew=0`: today's)
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Anew := preload("res://scripts/anew.gd")
const Chained := preload("res://scripts/chained.gd")
const Save := preload("res://scripts/save.gd")
const WC := preload("res://scripts/act1/warchief.gd")
const Arrival := preload("res://scripts/arrival.gd")
const Stoker := preload("res://scripts/stoker.gd")
const Fight := preload("res://scripts/act1/chief_anew_fight.gd")
## [name, act, its own seconds, where the hero stands (tiles)]
const POSES := [["swipe", 0, [0.3, 0.44, 0.52, 0.6], Vector2(2.4, 0.4)], ["slam", 1, [0.38, 0.72, 0.97, 1.4], Vector2(4.4, 0.2)], ["rush", 2, [0.76, 1.3, 1.42, 1.9], Vector2(5.4, 0.6)],
	["hill", 3, [0.3, 0.6, 1.0, 1.25, 1.5, 1.8, 2.3, 3.2], Vector2(4.4, 0.6)], ["uproot", 4, [0.6, 1.4, 2.0, 2.6, 3.0, 3.4, 3.8, 4.4], Vector2(4.0, 2.0)], ["meal", 5, [1.0, 1.6, 2.2, 3.0, 4.6, 5.6, 6.6, 7.6], Vector2(3.0, 1.0)]]

var M
var h
var boss
var dir := ""


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	DirAccess.make_dir_recursive_absolute(dir)
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
	RenderingServer.frame_pre_draw.connect(_bare)
	var what: String = M._arg("what") if M._arg("what") != "" else "poses"
	var cls: String = M._arg("cls") if M._arg("cls") != "" else "warrior"
	M.way_depth = maxi(M.way_depth, 9)
	M.set_class(cls, true)
	Save.restore_run(M, M.trial_run(cls, 9))
	M.loot.derive()
	await M.go_to("floor9", "down")
	await M._wait(1.0)
	h = M.hero
	for m in M._monsters.list:
		if is_instance_valid(m) and m.kind == "warchief":
			boss = m
	if boss == null:
		print("CHIEFANEW WRONG: he is not on this floor")
		return
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and o != boss:
			M._monsters.list.erase(o)
			o.queue_free()
	h.walked = 9999.0
	M.loot.taught = true
	M.loot.meld_taught = true
	M.loot.points = 0
	M.loot.potions = M.loot.POTIONS
	if M._touch != null and what != "fight":
		M._touch.set_process(false)
	match what:
		"look": await _look()
		"page": await _page()
		"city": await _city()
		"plates": await _plates()
		"ails": await _ails()
		"fight": await _fight()
		"cost": await _cost()
		"end": await _end()
		_: await _poses()
	RenderingServer.frame_pre_draw.disconnect(_bare)


## THE PICTURE BARE (`--barefilm=1`): no buttons, no map, no name, no life bar; the fight as it stands there and nothing over it. Said again every frame: the game puts them back.
func _bare() -> void:
	if M._arg("barefilm") != "1" or not is_instance_valid(h):
		return
	M._hud.visible = false
	for n in M.get_tree().root.find_children("*", "CanvasLayer", true, false):
		n.visible = false
	h.bar_off = true
	# (nor the thumb's stick, by which the player here walks: a ring of dots and a small square)
	if M._touch != null:
		for n in M._touch.get_children():
			if n is CanvasItem:
				n.visible = false
	M.fx._text.visible = false
	for n in M._monsters.stands.get_children():
		if n is Chained.Word:
			n.visible = false
	if is_instance_valid(boss):
		boss.set_meta("own_ring", true)
		if boss._over != null:
			boss._over.visible = false


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


func _calm(secs: float) -> void:
	var t := 0.0
	while t < secs:
		boss._cd = 99.0
		for k in boss.h2.cds.size():
			boss.h2.cds[k] = 99.0
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func _still() -> void:
	h.unhurt = true
	boss.waits = false
	h.world = M._spot_near(boss.world, 3.2, boss.world)
	h._place()
	await _calm(2.5)


## A way from him with open floor `far` tiles along one of the four he strikes along; the one nearest to his right on the screen first.
func _open(far: float, k0 := 0) -> Vector2:
	for i in 4:
		var f: Vector2 = Stoker.FRAMES[(k0 + i) % 4]["f"]
		var ok := true
		for s in range(3, int(far * 4.0) + 3):
			var q: Vector2 = boss.world + f * s * 0.25
			ok = ok and M.map.walkable(floori(q.x), floori(q.y))
		if ok:
			return f
	return Stoker.FRAMES[k0]["f"]


func _look() -> void:
	await _still()
	for k in 4:
		# (from four sides, the hero beside him, never between him and the eye)
		h.world = boss.world + [Vector2(3.4, 0.0), Vector2(0.0, 3.4), Vector2(-3.4, 0.0), Vector2(0.0, -3.4)][k]
		h._place()
		await _calm(0.8)
		await _snap("look%d" % k)


## THE TROLLS' CITY before anything has happened in it: the hero comes up its street and stands in the clearing, he lies there still.
func _city() -> void:
	h.unhurt = true
	var A = M._monsters.perils.look.anew
	var fire: Array = A.head["more"]["fire"]
	print("CHIEFCITY he %s at %s, waits %s; the hero comes in at %s; %s" % [boss.state, boss.world, boss.waits, h.world, A.held()])
	await _snap("0_street")
	for q in [["1_city", Vector2(-1.9, 2.3)], ["2_near", Vector2(-3.1, -1.2)], ["3_right", Vector2(4.0, -1.0)]]:
		h.world = Vector2(fire[0], fire[1]) + q[1]
		h.face = Vector2(-0.4, -0.92)
		h._place()
		await M._wait(2.6)
		await _snap(q[0])
		print("CHIEFCITY %s he %s, zoom %s" % [q[0], boss.state, h.look_zoom_want])


## [the picture's name, the act, where the hero stands (tiles before him, to his side), when: (the fight's own state, his act's seconds) -> bool, does he come to it for sure]
func _page() -> void:
	await _still()
	# (as on the page: he right of the middle of his meadow, turned down and to the left of the picture, the hero on that side)
	var A = M._monsters.perils.look.anew if M._monsters.perils != null and M._monsters.perils.look != null else null
	var c: Array = A.head["more"]["camp"] if A != null and A.has_method("camp_pieces") else [boss.world.x, boss.world.y]
	var mid := Vector2(c[0], c[1])
	var home: Vector2 = M._spot_near(mid + Vector2(1.2, -1.2), 0.4, boss.world)
	_ways(mid)
	print("CHIEFPAGE laying %s, his meadow %s, his fire %s, he %s" % [load("res://scripts/new_floor.gd").pick, mid, boss.h2.fight.fire["at"] if boss.h2.fight != null and boss.h2.fight.fire != null else "-", home])
	var at := func(ph: String, t: float) -> Callable: return func(F, _t): return F.s.get("ph", "") == ph and float(F.s.get("t", 0.0)) >= t
	var act := func(t: float) -> Callable: return func(_F, T): return T >= t
	var all := [
		["swipe", 0, Vector2(2.6, 0.6), [["sign_swipe", act.call(0.21)], ["late_swipe", act.call(0.38)], ["1_swipe", act.call(0.55)]]],
		["hill", 3, Vector2(4.6, 0.5), [["sign_hill", at.call("in", 0.36)], ["2_hill", at.call("in", 0.6)], ["late_hill", at.call("in", 0.64)], ["3_hill_rolls", func(F, _t): return F.s.get("ph", "") == "roll" and float(F.s.get("gone", 0.0)) > 2.6], ["4_dazed", at.call("dazed", 0.8)]]],
		["uproot", 4, Vector2(4.0, 1.4), [["5_uproot", at.call("up", 1.62)], ["5_over", at.call("up", 1.84)], ["sign_uproot", at.call("up", 2.0)]]],
		["meal", 5, Vector2(3.0, 1.0), [["6_meal", at.call("eats", 0.9)]]],
		["slam", 1, Vector2(4.4, 0.2), [["sign_slam", act.call(0.68)], ["7_slam", act.call(0.76)], ["late_slam", act.call(0.97)]]],
		["rush", 2, Vector2(5.4, 0.8), [["sign_rush", act.call(0.72)], ["late_rush", act.call(1.09)], ["8_rush", act.call(1.36)]]],
		["fury", 6, Vector2(4.6, 0.6), [["sign_fury", at.call("up", 0.28)], ["late_fury", at.call("up", 0.46)], ["fury_runs", at.call("run", 0.2)]]],
	]
	# (`--tree=1`: the second of the trees he can tear out, and no other)
	if M._arg("tree") != "" and boss.h2.fight != null:
		for i in boss.h2.fight.edge.size():
			boss.h2.fight.edge[i]["gone"] = i != int(M._arg("tree"))
	# (`--fine=1`: the tree's way out of the ground and over his head, picture by picture)
	if M._arg("fine") == "1":
		all[2][3] = [1.36, 1.44, 1.52, 1.6, 1.68, 1.76, 1.92, 2.08].map(func(t): return ["5_at_%d" % int(t * 100.0), at.call("up", t)])
	for q in all:
		if M._arg("pose") != "" and not (q[0] in M._arg("pose").split(",")):
			continue
		if boss.h2.act != null:
			boss.h2.fight._done()
		boss.world = home
		boss.life = boss.max_life
		boss.h2.a1["rage"] = 0.0
		var f := Vector2(0, 1) if M._arg("way") == "" else Vector2(Stoker.FRAMES[int(M._arg("way"))]["f"])
		# (the hill: toward the river's bank or the wood, whichever does not give and is nearest; he rolls any way at all)
		if q[0] == "hill" and _stops != Vector2.ZERO:
			f = _stops
		h.world = M._spot_near(home + f * q[2].x + f.orthogonal() * q[2].y, 0.4, home)
		h._place()
		h.life = h.max_life
		await _calm(1.4)
		boss.world = home
		boss.face = f
		h._turn((boss.world - h.world).normalized())
		await _snap("zero_" + q[0])
		_where("zero_" + q[0])
		boss.h2.start_act(boss, boss.h2.acts(), int(q[1]), h)
		var i := 0
		var t := 0.0
		while i < q[3].size() and t < 14.0:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			if boss.h2.act == null:
				if t > 0.5:
					break
				continue
			if q[3][i][1].call(boss.h2.fight, float(boss.h2.act["t"])):
				await _snap(q[3][i][0])
				_where(q[3][i][0])
				_struck(q[3][i][0])
				i += 1
		print("CHIEFPAGE %s: %d of %d pictures, drawn from %s" % [q[0], i, q[3].size(), boss.art.name])
		await _calm(2.4)
	# (his meadow with nobody in it)
	if M._arg("pose") == "":
		boss.visible = false
		boss._sprite.visible = false
		h.world = mid + Vector2(1.0, 1.0)
		h._place()
		await _calm(1.5)
		await _snap("camp")
		_where("camp")
	print("CHIEFPAGE done")


var _stops := Vector2.ZERO


## Where the hill ends that he rolls from the middle of his meadow (`mid`), each of 32 ways: at what does not give (he sits dazed: the player's answer to it), or short of it, on open ground.
func _ways(mid: Vector2) -> void:
	var F = boss.h2.fight
	var was := [boss.world, boss.face]
	var hit := 0
	var best := INF
	for i in 32:
		var f := Vector2.from_angle(TAU * i / 32.0)
		boss.face = f
		var d := 0.0
		while d < 10.0:
			boss.world = mid + f * d
			var wood: bool = d > F.STOPS and F.pieces.any(func(q): return q["kind"] == "wood" and (q["at"].distance_to(boss.world) < float(F.HILL["body"]) + (0.45 if q["wide"] else 0.2) or q["at"].distance_to(boss.world + f * 0.7) < float(F.HILL["body"]) * 0.7 + (0.45 if q["wide"] else 0.2)))
			if wood or F._hard(boss.world + f * 1.05) or F._hard(boss.world + f * 0.5):
				hit += 1
				# (one across the picture, to the left)
				var c: float = d - 6.0 * (f.y - f.x)
				if c < best:
					best = c
					_stops = f
				break
			if F._leaves():
				break
			d += 0.12
	boss.world = was[0]
	boss.face = was[1]
	print("CHIEFWAYS he rolls from the middle of his meadow: of 32 ways %d end at what stops him, %d short of it" % [hit, 32 - hit])
	var trees := 0
	for q in F.edge:
		trees += 1 if F.fire != null and q["at"].distance_to(F.fire["at"]) < 9.5 else 0
	# (one after the other taken away, till he finds none: how many he can come to from the middle)
	boss.world = mid
	var can := 0
	var took := []
	while true:
		var q: Dictionary = F._find_tree()
		if q.is_empty():
			break
		can += 1
		took.append(q["of"])
		q["of"]["gone"] = true
	for q in took:
		q["gone"] = false
	boss.world = was[0]
	print("CHIEFWAYS pines he can tear out: %d, near enough to his fire %d; he can come to %d of them from the middle" % [F.edge.size(), trees, can])


## The four corners, on the picture, of what the blow now coming will strike, by its own rule: how much of it his sign covers is counted there (tools/chief_page_sheet.py).
func _struck(name: String) -> void:
	var Marks = preload("res://scripts/act1/chief_anew_marks.gd")
	var F = boss.h2.fight
	var k: float = WC.TILE3 / WC.CK
	var p := {}
	var of := []
	var way: Array = F.sign_of_way()
	if not way.is_empty():
		p = {"x": boss.world.x, "y": boss.world.y, "way": boss.face}
		of = [1.0 * k, float(way[0]) * k, 0.0, float(way[1]) * k]
	else:
		p = boss.h2.act_peril()
		if p.is_empty():
			return
		if name.ends_with("slam"):
			var K: Dictionary = WC.crack()
			var f0: float = float(WC.LANDS["slam"][0]) - float(K["back"])
			of = [f0, f0 + float(K["long"]), WC.LANDS["slam"][1], float(K["half"])]
		elif name.ends_with("rush"):
			of = [1.0 * k, 173.0 + 1.1 * k, 0.0, WC.rush_half(1.1) * k]
		else:
			return
	var c := []
	for q in [[0, -1], [1, -1], [1, 1], [0, 1]]:
		c.append(M._monsters.stands.get_global_transform_with_canvas() * Marks._pt(p, of[q[0]], of[2] + of[3] * q[1]))
	print("CHIEFSTRUCK %s %s" % [name, c])


## Where he and the hero are on the picture just taken; and he alone, as he is drawn, on nothing (his own colours; `at`: its upper left corner on the picture).
func _where(name: String) -> void:
	var to := func(n: CanvasItem, p := Vector2.ZERO) -> Vector2: return n.get_global_transform_with_canvas() * p
	var pic: Image = Anew.picture(boss._sprite)
	var s: Sprite2D = boss._sprite
	var corner: Vector2 = (s.offset - (Vector2(pic.get_size()) / 2.0 if s.centered else Vector2.ZERO))
	pic.save_png("%s/%s_him.png" % [dir, name])
	print("CHIEFAT %s he %s his picture %s scale %s hero %s" % [name, to.call(boss), to.call(s, corner), s.get_global_transform_with_canvas().get_scale(), to.call(h)])


## His clearing with nobody in it and nothing over it: what his fight is drawn on (tools/chief_anew_fight_drawn.py).
func _plates() -> void:
	await _still()
	var home: Vector2 = boss.world
	for n in M.get_tree().root.find_children("*", "CanvasLayer", true, false):
		n.visible = false
	M._monsters.list.erase(boss)
	boss.queue_free()
	for k in 5:
		h.world = home + [Vector2(0, 0), Vector2(-3, 2), Vector2(2, -3), Vector2(3, 2), Vector2(-2, -2)][k]
		h._place()
		for i in 45:
			await M.get_tree().process_frame
			h.modulate.a = 0.0
		await _snap("plate%d" % k)


func _ails() -> void:
	await _still()
	h.world = boss.world + Vector2(3.0, 1.0)
	h._place()
	await _calm(0.6)
	var bad := 0
	for q in ["none", "burn_t", "poison_t", "chill_t", "word"]:
		for k in ["burn_t", "poison_t", "chill_t"]:
			boss.set(k, 4.0 if k == q else 0.0)
		boss.life = boss.max_life
		await _calm(0.4)
		if q == "word":
			var lay := func() -> void: Anew.strike(boss._sprite, [Color("#ffd8e8"), 0.4])
			RenderingServer.frame_pre_draw.connect(lay)
			await _snap("ails_word")
			RenderingServer.frame_pre_draw.disconnect(lay)
			continue
		await _snap("ails_%s" % q)
		var over = M.fx.figures._tints.get(boss.get_instance_id())
		var ok: bool = Anew.listed(boss._sprite) and (q == "none" or (over != null and over.visible and over.material == Anew.flat(boss._sprite)))
		bad += 0 if ok else 1
		print("CHIEFAILS %s: %s" % [q, "laid only where there is something of him" if ok else "WRONG"])
	var own: Image = Anew.picture(boss._sprite)
	print("CHIEFAILS his own picture for the cull %s; top %.0f; %d wrong" % [own.get_used_rect(), Anew.top(boss), bad])


func _poses() -> void:
	await _still()
	var home: Vector2 = boss.world
	for q in POSES:
		if M._arg("pose") != "" and not (q[0] in M._arg("pose").split(",")):
			continue
		boss.world = home
		boss.life = boss.max_life
		boss.h2.a1["rage"] = 0.0
		var f := _open(float(q[3].x) + 2.0, int(M._arg("way")) if M._arg("way") != "" else 0)
		h.world = home + f * q[3].x + f.orthogonal() * q[3].y
		h._place()
		h.life = h.max_life
		await _calm(1.2)
		boss.face = f
		boss.h2.start_act(boss, boss.h2.acts(), int(q[1]), h)
		print("CHIEFANEW %s begins" % q[0])
		var i := 0
		var t := 0.0
		while i < q[2].size() and t < 9.0:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			if boss.h2.act == null:
				boss._cd = 0.0 if boss.h2.fight != null and boss.h2.fight.furious else 99.0
			if t >= float(q[2][i]):
				await _snap("%s_%d" % [q[0], i])
				i += 1
		print("CHIEFANEW %s: %d pictures, drawn from %s" % [q[0], i, boss.art.name])
		await _calm(2.2)
	if M._arg("pose") != "" and not ("die" in M._arg("pose")):
		return
	boss.world = home
	h.world = home + Vector2(3.2, 0.6)
	h._place()
	await _calm(1.0)
	boss.hurt(1e9)
	var t := 0.0
	for T in [0.2, 0.7, 1.4, 1.9, 2.8, 4.5]:
		while t < T:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		await _snap("die_%d" % roundi(T * 100))
	print("CHIEFANEW POSES done")


func _end() -> void:
	await _still()
	var F = boss.h2.fight
	var End = preload("res://scripts/act1/chief_anew_end.gd")
	var home: Vector2 = boss.world
	var mid: Vector2 = F.fire["at"] if F.fire != null else home
	var n := 0
	var with := 0
	var roomless := 0
	var spots := {"pine": [], "mid": [], "edge": []}
	var way := int(M._arg("way")) if M._arg("way") != "" else 0
	h.world = mid
	for dx in range(-14, 15):
		for dy in range(-14, 15):
			var p := Vector2(floorf(mid.x) + dx * 0.5, floorf(mid.y) + dy * 0.5)
			if p.distance_to(mid) > 6.5 or not M._monsters.clear(p.x, p.y, 0.42):
				continue
			for k in 8:
				var e = End.new()
				e.m = boss
				e.F = F
				e.hero = h
				boss.world = p
				boss.face = Vector2.from_angle(k * PI / 4.0)
				e.from = p
				e._where()
				n += 1
				var ok: bool = not e.pine.is_empty()
				with += 1 if ok else 0
				if not ok and not e._room(e.to, e.turned):
					roomless += 1
				if k == way:
					spots["pine" if ok else ("mid" if e._room(e.to, e.turned) else "edge")].append([p.distance_to(mid) + (6.0 * F._hidden(e.to)), p])
	print("CHIEFEND WHERE %d places and ways: a pine under his hand in %d%%; no pine, but room, in %d%%; short of room in %d%%" % [n, roundi(100.0 * with / n), roundi(100.0 * (n - with - roomless) / n), roundi(100.0 * roomless / n)])
	var hill: bool = M._arg("spot") == "hill"
	var of: Array = spots["mid" if hill else (M._arg("spot") if M._arg("spot") != "" else "pine")]
	if of.is_empty():
		print("CHIEFEND no such place this way")
		return
	of.sort_custom(func(a, b): return a[0] < b[0])
	boss.world = of[0][1]
	boss.face = Vector2.from_angle(way * PI / 4.0)
	h.world = M._spot_near(boss.world + boss.face * 2.0, 0.6, boss.world)
	h._place()
	await _calm(0.6)
	boss.world = of[0][1]
	boss.face = Vector2.from_angle(way * PI / 4.0)
	if hill:
		h.world = boss.world + boss.face * 4.0
		h._place()
		boss.h2.start_act(boss, boss.h2.acts(), 3, h)
		while not (F.s["ph"] == "roll" and float(F.s["gone"]) > 0.9) and boss.h2.act != null:
			await M.get_tree().process_frame
		print("CHIEFEND felled in his %s, %.1f tiles a second" % [F.s["ph"], float(F.s.get("v", 0.0))])
	boss.hurt(1e9)
	var t := 0.0
	var ts: Array = Array((M._arg("times") if M._arg("times") != "" else "0.13,0.6,1.2,1.7,1.95,2.25,2.45,3.3,4.3,6.6,7.6").split(",")).map(func(q): return float(q))
	for i in ts.size():
		while t < ts[i]:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			var off: Vector2 = h.world - boss.world
			_go(off.normalized() if off.length() < 3.0 and t < 1.6 else Vector2.ZERO)
		await _snap("end_%s_w%d_%02d" % [M._arg("spot") if M._arg("spot") != "" else "pine", way, i])
	var e = boss.h2._end_of
	print("CHIEFEND the bird %s, seen %s, its place %s, his antler %s" % [e.bird, e.bird != null and e.bird.visible, e.bird.global_position - boss.global_position if e.bird != null else "-", preload("res://scripts/chief_anew.gd").limb(boss, 6)])
	print("CHIEFEND way %d from %s to %s, a pine %s; swinging %d, skulls %d, the herd led %s; list %s, seen %s, %.2f of him" % [way, e.from, e.to, not e.pine.is_empty(), e.pots.size(), e.skulls.size(), e.look.anew.get("herd_led") if e.look.get("anew") != null else "-", boss._list, boss._sprite.visible, boss.modulate.a])


func _held() -> float:
	var now := 0
	for s in boss.art.sheets:
		if s != null:
			now += s.get_width() * s.get_height() * (1 if boss.art.name == "chief_anew" else 4)
	return now / 1e6


func _cost() -> void:
	await _still()
	boss.state = "chase"
	var t := 0.0
	var most := 0.0
	var ms: Array = []
	for k in boss.h2.cds.size():
		boss.h2.cds[k] = 0.5
	boss._cd = 0.5
	while t < 30.0:
		var a := Time.get_ticks_usec()
		await M.get_tree().process_frame
		ms.append((Time.get_ticks_usec() - a) / 1000.0)
		t += M.get_process_delta_time()
		boss.life = boss.max_life * 0.6
		most = maxf(most, _held())
		_go(boss.world + Vector2.from_angle(t * 0.7) * 3.4 - h.world)
	ms.sort()
	print("CHIEFCOST %s: his pictures %.1f MB at most; a frame %.0f ms middling, %.0f the longest" % [boss.art.name, most, ms[ms.size() / 2], ms[-1]])


# --- a real fight ------------------------------------------------------------------------------------------------------------------------------------------

func _frame() -> void:
	await M.get_tree().process_frame
	if M._arg("frames") != "":
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_jpg("%s/f_%05d.jpg" % [M._arg("frames"), Engine.get_process_frames()], 0.95)


## (a thumb on the touch stick where there is one: check_arrivals.gd _stick)
func _go(way: Vector2) -> void:
	# (round what stands in the way: a thrown tree, a hide)
	if way.length() > 0.15:
		for a in [0.0, 0.6, -0.6, 1.2, -1.2, 1.8, -1.8]:
			var q: Vector2 = h.world + way.normalized().rotated(a) * 0.55
			if M.map.walkable(floori(q.x), floori(q.y)):
				way = way.rotated(a)
				break
	var s: Vector2 = Iso.to_screen(way.x, way.y).normalized() if way.length() > 0.15 else Vector2.ZERO
	var T = M._touch
	if T == null or not T.on or not T.is_processing():
		h.auto_dir = s
		return
	h.auto_dir = Vector2.ZERO
	if s == Vector2.ZERO:
		T.stick = {"active": false, "id": -1, "ox": 0.0, "oy": 0.0, "dx": 0.0, "dy": 0.0, "t0": 0, "moved": 0.0}
		return
	var V: Vector2 = M.get_viewport().get_visible_rect().size / 2.0
	T.stick = {"active": true, "id": 77, "ox": 64.0, "oy": V.y - 64.0, "dx": s.x * 0.9, "dy": s.y * 0.9, "t0": T.stick.get("t0", 0), "moved": 1.0}


func _fight() -> void:
	h.unhurt = false
	h.life = h.max_life
	h.barrier = h.max_barrier
	var A = Arrival.of(boss)
	var best := 0.0
	# (he walks in over open ground; in the trolls' city from the side of the fire, that the fight is in the hall's middle)
	var hall = M._monsters.perils.look.get("anew")
	var mid: Vector2 = Vector2(hall.head["more"]["fire"][0], hall.head["more"]["fire"][1]) - boss.world if hall != null and hall.has_method("jungle") else Vector2.ZERO
	for i in 32:
		var u := Vector2.from_angle(TAU * i / 32.0)
		var d := 2.5
		while d < 10.0 and M.map.walkable(floori(boss.world.x + u.x * d), floori(boss.world.y + u.y * d)) and M._monsters.clear(boss.world.x + u.x * d, boss.world.y + u.y * d, 0.45):
			d += 0.25
		# (from the near side of him, so that he is seen from before)
		d -= 0.0 if u.x + u.y > 0.35 else 4.0
		if mid != Vector2.ZERO and u.dot(mid.normalized()) < 0.82:
			d -= 3.0
		if d > best + 0.4:
			best = d
			h.world = boss.world + u * (d - 0.4)
	h._place()
	h._turn((boss.world - h.world).normalized())
	if A == null:
		boss.waits = false
	if M._arg("life") != "":
		boss.life = boss.max_life * float(M._arg("life"))
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 70.0
	_spend()
	if M._arg("frail") != "":
		boss.max_life = roundf(boss.max_life * float(M._arg("frail")))
		boss.life = boss.max_life * (float(M._arg("life")) if M._arg("life") != "" else 1.0)
	if M._arg("plain") != "":
		# (nothing of the player's own business in the picture: no word waiting for a place, no level reached at the end, no ring of the aim's)
		M.loot.words.clear()
		M.loot.points = 0
		if M._speech != null:
			M._speech._quip_at = 1.0e9
			M._speech.visible = false
		M.loot.xp = -1.0e9 if M.loot.xp is float else -1000000000
		M.map.title = {}
		M._hud._data["places"][M.place] = ""
	if M._arg("words") != "":
		h.loadout.front[0] = ["power"]
		h.loadout.front[1] = ["power"]
		M.loot.derive()
	var heard = null
	if M._arg("soundlog") != "":
		heard = preload("res://scripts/sfx_log.gd").put_on(M, func(): return Engine.get_process_frames())
		heard.boss = boss
	print("CHIEFFIGHT laying %s" % [load("res://scripts/new_floor.gd").pick])
	print("CHIEFFIGHT FROM %d: %.1f tiles off, the hero's life %d and barrier %d, his %d" % [Engine.get_process_frames(), best, h.life, h.max_barrier, boss.life])
	var t := 0.0
	var was := ""
	var used := {}
	var far_t := 0.0
	var most := 0.0
	var last: float = h.life + h.barrier
	var flasks := 0
	var n := 0
	while t < secs and is_instance_valid(boss) and not boss.dead and h.alive:
		await _frame()
		n += 1
		var dt: float = M.get_process_delta_time()
		t += dt
		most = maxf(most, _held())
		if M._arg("plain") != "" and boss.h2.fight != null and not boss.h2.fight.has_meta("plain"):
			boss.h2.fight.set_meta("plain", true)
			boss.set_meta("own_ring", true)
		if M._arg("first") != "" and boss.h2.fight != null and not boss.h2.fight.has_meta("led"):
			boss.h2.fight.set_meta("led", true)
			boss.h2.fight.order.erase("warchief:" + M._arg("first"))
			boss.h2.fight.order.push_front("warchief:" + M._arg("first"))
		# (`--trees=1`: he goes for a tree whenever he is rested for it, till none is left)
		if M._arg("trees") != "" and boss.h2.fight != null and boss.h2.fight.order[0] != "warchief:uproot" and boss.h2.act == null:
			boss.h2.fight.order.erase("warchief:uproot")
			boss.h2.fight.order.push_front("warchief:uproot")
		if M._arg("trees") != "" and boss.h2.cds.size() > 4 and boss.h2.act == null:
			boss.h2.cds[4] = minf(boss.h2.cds[4], 6.0)
		var arriving: bool = Arrival.of(boss) != null
		var now: String = "scene" if arriving and Arrival.of(boss).began else ("waits" if arriving else (str(boss.h2.acts()[boss.h2.act["i"]]["id"]) if boss.h2.act != null else "-"))
		if now != was:
			was = now
			if now.begins_with("warchief:"):
				used[now] = [int(used.get(now, [0, 0])[0]) + 1, int(used.get(now, [0, 0])[1])]
			print("CHIEFFIGHT %d %.1f %s life %d%% apart %.1f" % [Engine.get_process_frames(), t, now, roundi(100.0 * boss.life / boss.max_life), h.world.distance_to(boss.world)])
		if h.life + h.barrier < last - 1.0:
			if used.has(was):
				used[was][1] += 1
			print("CHIEFFIGHT %d struck %d%%" % [Engine.get_process_frames(), roundi(100.0 * (last - h.life - h.barrier) / (h.max_life + h.max_barrier))])
		last = h.life + h.barrier
		far_t += dt if h.world.distance_to(boss.world) >= 5.0 else 0.0
		h.auto_attack = false
		if now == "scene":
			_go(Vector2.ZERO)
			if M._arg("life") != "":
				boss.life = boss.max_life * float(M._arg("life"))
			continue
		if now == "waits":
			_go(boss.world - h.world)
			continue
		if h.life < h.max_life * 0.45 and M.loot.potions > 0:
			M.loot.drink()
			flasks += 1
		_play(n)
		# (`--hand=mid`: the middling hand the other fights are measured with, who_comes.gd: his held blow too, as far as it goes)
		if M._arg("hand") == "mid":
			h.auto_whirl = h.auto_attack and (not h.cls in ["necromancer", "assassin", "gladiator", "cleric", "spellslinger", "cannoneer"] or n % 120 < 24)
	_go(Vector2.ZERO)
	h.auto_attack = false
	h.auto_whirl = false
	if Fight.in_jungle and boss.h2.fight != null and boss.h2.fight.fire != null:
		print("CHIEFFIGHT FALLS %.1f from the great head's foot, the hero %.1f; led for %d" % [boss.world.distance_to(boss.h2.fight.fire["at"] + Vector2(-3.0, -2.2)), h.world.distance_to(boss.h2.fight.fire["at"] + Vector2(-3.0, -2.2)), _led])
	print("CHIEFFIGHT USED %s (begun, struck); %.0f s of it five tiles off and more" % [used, far_t])
	print("CHIEFFIGHT %d END %.1f s: %s; his life %d%%; the hero's %d%%, flasks %d; the most of his pictures held %.1f MB" % [Engine.get_process_frames(), t, "HE IS DEAD" if boss.dead else ("the hero fell" if not h.alive else "time"), roundi(100.0 * maxf(0.0, boss.life) / boss.max_life), roundi(100.0 * h.life / h.max_life), flasks, most])
	var u := 0.0
	var fell: Vector2 = boss.world
	# (his end, and the quiet after it, whole)
	var ends: bool = boss.h2._end_of != null
	while u < (11.5 if ends else 6.4):
		# (turned to stone: what he dropped held back out of the picture, nothing over his death)
		for d in (M.loot._drops if not ends or M._arg("plain") != "" else []):
			d["node"].visible = false
		# (he steps back from him as he goes down)
		var off: Vector2 = h.world - fell
		_go(off.normalized() if off.length() < 3.4 and u < 1.4 else Vector2.ZERO)
		if off.length() >= 3.4 or u >= 1.4:
			h._turn((fell - h.world).normalized())
		await _frame()
		u += M.get_process_delta_time()
	if heard != null:
		heard.write(M._arg("soundlog"))
		print("CHIEFFIGHT SOUNDS %d written, %s asked for and not heard" % [heard.log.size(), heard.unheard])
	print("CHIEFFIGHT %d DONE" % Engine.get_process_frames())


## Whether (`p`) is in what he has marked, `soon` seconds before it strikes or as it does.
func _hot(p: Vector2, soon: float) -> bool:
	var a = boss.h2.act
	if a == null or boss.h2.fight == null:
		return false
	var F = boss.h2.fight
	var id := str(boss.h2.acts()[int(a["i"])]["id"]).trim_prefix("warchief:")
	var T: float = a["t"]
	var to: Vector2 = p - boss.world
	var on: float = to.dot(boss.face)
	var side: float = absf(to.x * boss.face.y - to.y * boss.face.x)
	match id:
		"swipe":
			return T > 0.5 - minf(soon, 0.16) and T < 0.68 and to.length() < 4.5 and on > -0.25 * to.length()
		"hill", "fury":
			return F.s.get("ph", "") in ["in", "roll", "up", "run"] and on > -0.6 and on < 11.0 and side < 2.1
		"uproot":
			var c: Array = F.coming()
			return not c.is_empty() and F.W.near_line(p, c[0] - c[1] * 2.3, c[0] + c[1] * 2.3) < 1.5
		"meal":
			return false
	var q: Dictionary = boss.h2.act_peril()
	if q.is_empty():
		return false
	var hit: float = {"slam": 1.02, "rush": 1.15}[id]
	var past: float = {"slam": 0.45, "rush": 0.35}[id]
	if T < hit - soon or T > hit + past:
		return false
	var r: Vector2 = Stoker.in_frame(int(q["a"]), Vector2(q["x"], q["y"]), p) * WC.TILE3 / WC.CK
	if id == "slam":
		var K := WC.crack()
		return r.x > 40.0 and r.x < 66.0 + float(K["long"]) + 12.0 and absf(r.y + 4.0) < float(K["half"]) + 16.0
	return r.x > -20.0 and r.x < 230.0 and absf(r.y) < WC.rush_half(1.1) * WC.TILE3 / WC.CK + 16.0


func _play(n: int) -> void:
	_go(Vector2.ZERO)
	var p: Vector2 = h.world
	# (a player with his wits about him, no machine: now and then he sees it late)
	if _hot(p, 1.0 if posmod(n / 150, 4) > 0 else 0.35):
		var way := Vector2.ZERO
		var best := INF
		# (rather toward the middle than to the edge)
		var mid: Vector2 = boss.h2.fight.fire["at"] if boss.h2.fight != null and boss.h2.fight.fire != null else p
		for i in 16:
			var w := Vector2.from_angle(i * TAU / 16.0)
			for k in range(1, 24):
				var q := p + w * 0.3 * k
				if not M.map.walkable(floori(q.x), floori(q.y)) or q.distance_to(boss.world) < 0.9:
					break
				if not _hot(q, 9.0):
					var far := 0.3 * k + (0.0 if q.x + q.y > boss.world.x + boss.world.y - 0.5 else 2.6) + 0.35 * maxf(0.0, q.distance_to(mid) - 3.0)
					if far < best:
						best = far
						way = w
					break
		if way != Vector2.ZERO:
			_go(way)
			return
	var to: Vector2 = boss.world - p
	h._turn(to.normalized())
	if M._arg("pine") != "" and boss.life < boss.max_life * 0.08 and boss.h2.fight != null and _led < 1200:
		_led += 1
		if _lead(to):
			return
	# (in the trolls' city, for a film: the last blow waits till he has followed the hero up the hall, that the great head looks on at his end)
	if M._arg("plain") != "" and M._arg("keep") == "" and Fight.in_jungle and boss.life < boss.max_life * 0.11 and boss.h2.fight != null and boss.h2.fight.fire != null:
		var foot: Vector2 = boss.h2.fight.fire["at"] + Vector2(-3.0, -2.2)
		if boss.world.distance_to(foot) > 3.2 and _led < 330:
			_led += 1
			var up: Vector2 = foot
			if p.distance_to(up) > 0.5:
				_go(up - p)
			return
	# (`--keep=7`: one who shoots, and stays that far off: he stands and shoots as long as there is room between them, runs before it is gone, and runs till there is enough again)
	if M._arg("keep") != "":
		var keep := float(M._arg("keep"))
		if to.length() < keep - 2.2:
			_runs = true
		elif to.length() > keep:
			_runs = false
		# (while he is open he is shot at, whatever lies between them; and gone nearer to, if he is out of reach)
		var bare: bool = boss.h2.fight != null and boss.h2.fight.how_open() == "all"
		if bare and to.length() > 2.6:
			_runs = false
			if to.length() > float(M._arg("reach") if M._arg("reach") != "" else "7.0"):
				_go(to)
		h.auto_attack = not _runs and to.length() < 10.5
		if _runs:
			var mid: Vector2 = boss.h2.fight.fire["at"] if boss.h2.fight != null and boss.h2.fight.fire != null else p
			var best := -INF
			var way := Vector2.ZERO
			for k in 16:
				var w := Vector2.from_angle(k * TAU / 16.0)
				var open := 0.0
				while open < 3.0 and M._monsters.clear(p.x + w.x * (open + 0.4), p.y + w.y * (open + 0.4), 0.32):
					open += 0.4
				var q := p + w * open
				# (away from him and round him, over open ground, not into a corner; on the way he runs already)
				var c := q.distance_to(boss.world) * 1.3 - q.distance_to(mid) * 0.35 + open * 0.8 + w.dot(_ran) * 0.9 - (4.0 if Geometry2D.get_closest_point_to_segment(boss.world, p, q).distance_to(boss.world) < 2.6 else 0.0)
				if c > best:
					best = c
					way = w
			_ran = way
			_go(way)
		return
	# (round his swipe, two times of three: to the side the tree comes from, and past it)
	var a = boss.h2.act
	if a != null and boss.h2.fight != null and int(a["i"]) == 0 and float(a["t"]) > 0.12 and float(a["t"]) < 0.68 and boss.h2.fight.swipes % 3 != 0:
		var way := -1.0 if boss.h2.fight.other else 1.0
		var left := Vector2(boss.face.y, -boss.face.x)
		_go((left * way * 1.0 - boss.face * 1.6).normalized())
		return
	# (now and then he stands off a while, to breathe: it is then that he is run down)
	if boss.h2.act == null and to.length() < 4.6 and posmod(n / 60, 12) == 5:
		_go(-to if M.map.walkable(floori(p.x - to.normalized().x), floori(p.y - to.normalized().y)) else to.orthogonal())
		return
	# (before him on the screen, a blade's length off)
	# (beside him, on the side of the screen he is on already: never between him and the eye, nor behind him)
	var by: Vector2 = boss.world + (Vector2(1.35, -0.75) if p.x - p.y > boss.world.x - boss.world.y or (a != null and int(a["i"]) == 5) else Vector2(-0.75, 1.35)) - p
	# (at his meal: to the side of the hand that holds it)
	if to.length() > 2.0 or by.length() > 0.9:
		_go(by if to.length() < 5.0 else to)
	elif to.length() < 1.2:
		_go(-to)
	h.auto_attack = to.length() < 2.4


var _led := 0
var _runs := false
var _ran := Vector2.ZERO


## Leads him to a pine, to where he would go for it as he falls; true: not yet, no blow.
func _lead(to: Vector2) -> bool:
	var F = boss.h2.fight
	var e = preload("res://scripts/act1/chief_anew_end.gd").new()
	e.m = boss
	e.F = F
	e.hero = h
	e.from = boss.world
	var was: Vector2 = boss.face
	e._where()
	boss.face = was
	# (seen: from before, and nothing of his camp between him and the eye)
	var seen := func(st: Vector2, f: Vector2) -> bool: return f.x + f.y > 0.5 and F._hidden(st) == 0 and F.pieces.all(func(q): return not q["wide"] or q["at"].distance_to(st) > 2.6 or q["at"].x + q["at"].y < st.x + st.y)
	if not e.pine.is_empty() and seen.call(e.to, e.turned):
		return false
	h.auto_attack = false
	var best := INF
	var go := Vector2.ZERO
	for q in F.edge:
		if q.get("gone", false) or not is_instance_valid(q["node"]) or not q["node"].visible:
			continue
		for k in 8:
			var f := Vector2.from_angle(k * PI / 4.0)
			var st: Vector2 = q["at"] - f * e.PINE.x - Vector2(f.y, -f.x) * e.PINE.y
			var me: Vector2 = st + f * 3.7
			if not seen.call(st, f) or not e._room(st, f) or not M._monsters.clear(me.x, me.y, 0.4) or not M._monsters.clear(st.x + f.x * 1.8, st.y + f.y * 1.8, 0.42):
				continue
			# (one seen from before, for choice)
			var c: float = me.distance_to(h.world) - (f.x + f.y) * 1.5 + F._hidden(st) * 2.0
			if c < best:
				best = c
				go = me
	if best == INF:
		return false
	_go(go - h.world if go.distance_to(h.world) > 0.3 else Vector2.ZERO)
	return true


## (as a player that far on: no talent waiting to be taken)
func _spend() -> void:
	var T = load("res://scripts/talents.gd")
	var more := true
	while more and T.spent(h.cls, h.talents) < T.points(M.loot.talent_level()):
		more = false
		for tl in T.tree(h.cls)["talents"]:
			if T.ported(h.cls, tl["id"]) and not h.talents.has(tl["id"]) and T.take_problem(h.cls, M.loot.talent_level(), h.talents, tl["id"]) == "":
				h.talents.append(tl["id"])
				h.talents_changed()
				more = true
				break
