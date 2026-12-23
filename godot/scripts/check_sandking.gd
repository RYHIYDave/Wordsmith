## THE OPEN DUNES' BOSS, CHECKED IN THE GAME (act4/sandking.gd): `--only=sandking --shots=<ABS dir> --phone=1266x585 --touch=1`, by `--sk=`:
##   fight    (or none given) the level select's test heroes of floor 20 (WS_SK_CLS, all six), each to the end, as a good player: he reads the
##            marks a quarter of a second after they show and walks out, his evade if he cannot be out in time. WS_SK_PLAYER=careless: never.
##            How long, falls, flasks, what each move of his begun and landed; the most held of him in memory; the longest frame.
##   moth     the Moth fought the same way on her own floor, for the longest frame beside his (her marks not read)
##   film     about a minute of him, for --write-movie: the ripple, the coming up, each blow, one taken, one chance used, the sinking sand, his death
##   still    a hero who does not move, on each line between two of his eight sides: he must go on, the longest he did nothing told
##   off      the switch off: where he would lie, no king, and none of his pictures taken in
##   poses    his entrance's five stills (WS_SK_SCENE: where tools/sandking_scene.ts and .py left their pictures), laid in the bowl
##   look     stills of each move and mark
##   With `--desert=1 --sandking=1`, where the open dunes are: in their bowl. Without: on the practice room's floor.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const SK := preload("res://scripts/act4/sandking.gd")
const Eye := preload("res://scripts/act4/sandking_eye.gd")
const FX := preload("res://scripts/act4/sandking_fx.gd")
const BF := preload("res://scripts/baked_figure.gd")
const Talents := preload("res://scripts/talents.gd")
const Save := preload("res://scripts/save.gd")
const REACT := 0.25
const PACE := 4.6
var M
var h
var dir := ""
var boss


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	M.loot.taught = true
	h.walked = 9999.0
	match str(M._arg("sk")):
		"film": await _film()
		"look": await _look()
		"moth": await _moth()
		"off": await _off()
		"still": await _still_hero()
		"poses": await _poses()
		_:
			var cl := OS.get_environment("WS_SK_CLS") if OS.has_environment("WS_SK_CLS") else "warrior ranger mage warlock brawler tinkerer"
			for c in cl.split(" "):
				await _fight(c, "careless" if OS.get_environment("WS_SK_PLAYER") == "careless" else "good")
	print("SANDKING DONE")


## The test hero of the story's end, on his ground, the boss before him.
func _begin(cls: String, wake := true) -> void:
	# (the bag, opened by the first word taken up from the last king: shut, or nothing goes on)
	if M._inv != null and M._inv.visible:
		M._inv.toggle()
		await M.get_tree().process_frame
	M.set_class(cls, true)
	Save.restore_run(M, M.trial_run(cls, 20))
	M.loot.derive()
	SK.SANDKING_ON = true
	var dunes: bool = M._arg("desert") == "1"
	await M.go_to("dunes" if dunes else "practice", "start")
	await M._wait(1.2)
	M.loot.derive()
	for m in M._monsters.list:
		if is_instance_valid(m) and m.kind != "sandking":
			m.queue_free()
	boss = null
	for m in M._monsters.list:
		if is_instance_valid(m) and m.kind == "sandking" and not m.is_queued_for_deletion():
			boss = m
	if boss == null:
		boss = SK.lay(M, _open_ground())
	await M._wait(0.1)
	if M.sight != null:
		M.sight.see_all()
	h.practice = true
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.stats.erase("dodge")
	M.loot.potions = M.loot.POTIONS
	M.loot.taught = true
	h.walked = 9999.0
	# (onto his ground, and the wait of a boss's entrance over: doors.gd)
	h.world = M._free_near(boss.world + Vector2(1, 1).normalized() * 5.4)
	h._place()
	h.unhurt = true
	var w0 := 0.0
	while w0 < 8.0 and (w0 < 0.3 or boss.waits):
		await M.get_tree().process_frame
		w0 += M.get_process_delta_time()
	h.unhurt = false
	h.world = M._free_near(boss.world + Vector2(1, 1).normalized() * 7.5)
	h.life = h.max_life
	h.barrier = h.max_barrier
	if M._touch != null:
		M._touch.on = false
	if wake:
		boss.wake_up()


## The most open place of the floor he is on.
func _open_ground() -> Vector2:
	var best := Vector2(h.world)
	var most := -1
	for y in range(3, M.map.h - 3, 2):
		for x in range(3, M.map.w - 3, 2):
			var r := 0
			while r < 16 and M.map.walkable(x + r, y) and M.map.walkable(x - r, y) and M.map.walkable(x, y + r) and M.map.walkable(x, y - r) and M.map.walkable(x + r * 2 / 3, y + r * 2 / 3) and M.map.walkable(x - r * 2 / 3, y - r * 2 / 3):
				r += 1
			if r > most:
				most = r
				best = Vector2(x + 0.5, y + 0.5)
	print("SANDKING ground: %s, open %d tiles round" % [best, most])
	return best


## As a player that far on (check_city_stair.gd, check_foreman.gd `_seasoned`): his lessons done, his talent points spent, no spare
## word held: no lesson over the top, no NEW TALENT, no WORDSMITHING banner.
func _seasoned() -> void:
	M.loot.taught = true
	h.walked = 1000.0
	M.loot.meld_taught = true
	M.loot.points = 0
	for w in M.loot.words.keys():
		M.loot.words[w] = 0
	var guard := 0
	while Talents.spent(h.cls, h.talents) < Talents.points(M.loot.talent_level()) and guard < 40:
		guard += 1
		var took := false
		for tl in Talents.tree(h.cls)["talents"]:
			var id: String = tl["id"]
			if Talents.ported(h.cls, id) and not h.talents.has(id) and Talents.take_problem(h.cls, M.loot.talent_level(), h.talents, id) == "":
				h.talents.append(id)
				took = true
				break
		if not took:
			break
	h.talents_changed()


# --- a player's hands ---

## Whether `q` is where mark `p` will strike, `pad` tiles over.
func _in(p: Dictionary, q: Vector2, pad := 0.45) -> bool:
	var c := Vector2(p["x"], p["y"])
	var d := q.distance_to(c)
	match str(p["a1"]):
		"sandking:disc":
			return d < float(p["r"]) + pad
		"sandking:ring":
			return d > float(p["from"]) - pad and d < float(p["to"]) + pad
		"sandking:lane":
			var f := Vector2(p["fx"], p["fy"])
			var along := (q - c).dot(f)
			return along > float(p["from"]) - pad and along < float(p["to"]) + pad and absf((q - c).cross(f)) < float(p["half"]) + pad
	return false


## The shortest way out of all he has seen: {way, dist, left}; {} none needed.
func _escape(seen: Array) -> Dictionary:
	var hot := seen.filter(func(p): return _in(p, h.world))
	if hot.is_empty():
		return {}
	var left := INF
	for p in hot:
		left = minf(left, float(p["lead"]) - float(p["t"]))
	var best := {}
	for i in 24:
		var w := Vector2.from_angle(TAU * i / 24.0)
		var s := 0.0
		while s < 9.0:
			s += 0.3
			var q: Vector2 = h.world + w * s
			if not M.map.walkable(floori(q.x), floori(q.y)):
				s = 99.0
				break
			if not seen.any(func(p): return _in(p, q)):
				break
		if s < 90.0 and (best.is_empty() or s < float(best["dist"])):
			best = {"way": w, "dist": s, "left": left}
	return best


var _last_evade := -9.0


## One frame of a player: true while he dodges.
func _play(t: float, good: bool, cls: String) -> void:
	var melee := cls in ["warrior", "brawler"]
	var reach := 1.5 if melee else 4.6
	var seen: Array = []
	for p in boss.mgr.perils.list:
		if str(p.get("a1", "")).begins_with("sandking:") and p.has("lead") and str(p["a1"]) != "sandking:pit" and float(p["t"]) >= REACT and float(p["t"]) < float(p["lead"]) + 0.05:
			seen.append(p)
	var H = boss.h2
	var under: bool = H.a1.get("under") != null
	if h.life < h.max_life * 0.35 and M.loot.potions > 0:
		M.loot.drink()
		flasks += 1
	var to: Vector2 = boss.world - h.world
	var d := to.length()
	if good:
		var e := _escape(seen)
		if not e.is_empty():
			h.auto_attack = false
			h.auto_whirl = false
			if cls == "brawler":
				h.auto_change = true
			var w: Vector2 = e["way"]
			if float(e["dist"]) / PACE + (0.3 if h._act != "" else 0.0) > float(e["left"]) and t - _last_evade > 3.0 and h.held <= 0.0 and cls != "brawler":
				h.auto_lunge = h.world + w * maxf(2.5, float(e["dist"]) + 0.6)
				_last_evade = t
				evades += 1
			h.auto_dir = Iso.to_screen(w.x, w.y).normalized()
			return
	if cls == "brawler":
		h.auto_change = false
	if under:
		# (nothing to strike: he watches the ground, and keeps moving round it; careless, he stands)
		h.auto_attack = false
		h.auto_whirl = false
		var w := -to.normalized() if d < 3.0 else Vector2(-to.y, to.x).normalized()
		var home: Vector2 = H._home() - h.world
		if home.length() > 8.0:
			w = home.normalized()
		if H.a1.get("up_at", -1.0) > 0.0 and str(H.a1["under"]["mode"]) == "pit":
			w = -home.normalized()
		h.auto_dir = Iso.to_screen(w.x, w.y).normalized() if good else Vector2.ZERO
		return
	if d > 0.01:
		h._turn(to.normalized())
	var go: bool = d > reach + boss.r
	if go and good and seen.any(func(p): return _in(p, h.world + to.normalized() * 0.7)):
		go = false
	h.auto_dir = Iso.to_screen(to.x, to.y).normalized() if go else Vector2.ZERO
	var swing: bool = d <= reach + boss.r + 0.3
	h.auto_attack = swing
	h.auto_whirl = swing


func _still() -> void:
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	h.auto_lunge = Vector2.INF
	_steer()


var flasks := 0
var evades := 0


func _fight(cls: String, player: String) -> void:
	await _begin(cls)
	# (WS_SK_BLOW: his blows so many times as hard, to weigh them)
	var blow := float(OS.get_environment("WS_SK_BLOW")) if OS.has_environment("WS_SK_BLOW") else 1.0
	boss.dmg_min *= blow
	boss.dmg_max *= blow
	Eye.cut = 0
	Eye.seen = 0
	Eye.cut_in = {}
	Eye.fastest = 0.0
	Eye.least = 1.0
	var low := 1.0
	h.stats["dodge"] = 0.0
	h.stats["block_chance"] = 0.0
	h.blow_log = []
	flasks = 0
	evades = 0
	_last_evade = -9.0
	BF.at_once = 0
	BF.at_once_ms = 0.0
	FX.at_once = 0
	FX.at_once_ms = 0.0
	SK.waits = 0
	SK.wait_longest = 0.0
	var t := 0.0
	var falls := 0
	var was: float = h.life
	var begun := {}
	var landed := {}
	var share := {}
	var prev = null
	var most := 0
	var most_at := ""
	var longest := 0.0
	var longest_at := ""
	var phases := {}
	var whole: float = h.max_life + h.max_barrier
	var last := Time.get_ticks_usec()
	var frames: Array = []
	var life0: float = boss.max_life
	var stuck := 0
	while t < 420.0 and is_instance_valid(boss) and not boss.dead:
		await M.get_tree().process_frame
		var now := Time.get_ticks_usec()
		var ms := (now - last) / 1000.0
		last = now
		if t > 1.0:
			frames.append(ms)
			if ms > longest:
				longest = ms
				longest_at = "%.1f s, %s" % [t, boss.h2._id() if boss.h2.act != null else ("under" if boss.h2.a1.get("under") != null else "between")]
		t += M.get_process_delta_time()
		if boss.dead:
			break
		var a = boss.h2.act
		if a != null and not is_same(a, prev):
			var id: String = boss.h2._id()
			begun[id] = int(begun.get(id, 0)) + 1
		prev = a
		var ph: int = SK.phase_of(boss)
		phases[ph] = float(phases.get(ph, 0.0)) + M.get_process_delta_time()
		var n: int = SK.held(boss)
		if n > most:
			most = n
			most_at = boss.h2._id() if a != null else ("under" if boss.h2.a1.get("under") != null else "between")
		for b in h.blow_log:
			if b.get("dodged", false) or b.get("blocked", false):
				continue
			var id2: String = str(b.get("fm", "")) if str(b.get("fm", "")) != "" else boss.h2._id()
			landed[id2] = int(landed.get(id2, 0)) + 1
			share[id2] = maxf(float(share.get(id2, 0.0)), (float(b.get("barrier", 0.0)) + float(b.get("dmg", 0.0))) / whole)
		h.blow_log.clear()
		if h.life >= h.max_life - 0.5 and was < h.max_life * 0.5:
			falls += 1
		was = h.life
		low = minf(low, h.life / h.max_life)
		_play(t, player == "good", cls)
	_still()
	frames.sort()
	var won: bool = not is_instance_valid(boss) or boss.dead
	# (and through his death: what is held then)
	var after := 0.0
	var kinds := {}
	while after < 8.0 and is_instance_valid(boss):
		await M.get_tree().process_frame
		after += M.get_process_delta_time()
		var n3: int = SK.held(boss)
		if n3 > most:
			most = n3
			most_at = "his death"
		for q in boss.art.sheets:
			if q != null and kinds.size() < 3:
				kinds[q.get_image().get_format()] = true
	print("SANDKING   his sheets' formats (0: one byte a dot): %s; held once he lies under the sand: %.1f MB" % [kinds.keys(), SK.held(boss) / 1e6 if is_instance_valid(boss) else 0.0])
	print("SANDKING %s %-8s %s in %.0f s (his life %d; by phase %s); falls %d, flasks %d, evades %d" % [player, cls, "won" if won else "NOT WON (his life %d left)" % boss.life, t, life0,
		", ".join(phases.keys().map(func(k): return "%.0f" % phases[k])), falls, flasks, evades])
	print("SANDKING   blows x%.2f; his life lowest %.0f%%; the camera: he was cut by the edge %d frames of %d within 8 tiles %s, drawn back to %.2f; it moves at most %.0f a second, picture pixels" % [blow, low * 100.0, Eye.cut, Eye.seen, Eye.cut_in, Eye.least, Eye.fastest])
	print("SANDKING   begun %s; landed %s; the most of him a blow took %s" % [begun, landed, ", ".join(share.keys().map(func(k): return "%s %.0f%%" % [k, share[k] * 100.0]))])
	print("SANDKING   held at most %.1f MB (%s); frames: longest %.0f ms (%s), 99 in 100 under %.0f, half under %.0f; sheets waited for: his %d (%.0f ms), his sand %d (%.0f ms); moves that waited for their pictures %d (%.2f s at most)" % [
		most / 1e6, most_at, longest, longest_at, frames[int(frames.size() * 0.99)], frames[frames.size() / 2], BF.at_once, BF.at_once_ms, FX.at_once, FX.at_once_ms, SK.waits, SK.wait_longest])
	print("SANDKING   his sand waited for: ", FX.why)
	h.practice = false


# --- HIS ENTRANCE'S STILLS ---

func _picture(name: String, at: Vector2, sort := 0.0) -> Sprite2D:
	var d := OS.get_environment("WS_SK_SCENE")
	var j: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("%s/%s.json" % [d, name]))
	var s := Sprite2D.new()
	s.centered = false
	s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	s.texture = ImageTexture.create_from_image(Image.load_from_file("%s/%s.png" % [d, name]))
	s.position = Iso.to_screen(at.x, at.y) + Vector2(0, sort)
	s.offset = Vector2(j["off"][0], float(j["off"][1]) - sort)
	M._monsters.stands.add_child(s)
	for l in j["lights"]:
		var g := _round_light(Color(str(l["color"]), float(l["a"]) * 0.32), float(l["r"]) * 1.5)
		g.position = Vector2(float(l["x"]) - float(j["ax"]), float(l["y"]) - float(j["ay"]) - sort)
		s.add_child(g)
	return s


func _round_light(c: Color, r: float) -> Sprite2D:
	var gr := Gradient.new()
	gr.set_color(0, c)
	gr.set_color(1, Color(c, 0.0))
	var t := GradientTexture2D.new()
	t.gradient = gr
	t.fill = GradientTexture2D.FILL_RADIAL
	t.fill_from = Vector2(0.5, 0.5)
	t.fill_to = Vector2(1.0, 0.5)
	t.width = 256
	t.height = 256
	var s := Sprite2D.new()
	s.texture = t
	s.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	s.scale = Vector2.ONE * r / 128.0
	s.material = CanvasItemMaterial.new()
	s.material.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	return s


func _poses() -> void:
	await _begin("warrior", false)
	_seasoned()
	h.unhurt = true
	h.practice = false
	var c: Vector2 = boss.world
	boss.queue_free()
	await M._wait(0.3)
	M._hud.visible = false
	M._mini.visible = false
	var V: Vector2 = M.get_viewport().get_visible_rect().size
	var over := CanvasLayer.new()
	over.layer = 60
	M.add_child(over)
	var dark := TextureRect.new()
	var gr := Gradient.new()
	gr.set_color(0, Color.WHITE)
	gr.set_color(1, Color("#5a3f66"))
	var gt := GradientTexture2D.new()
	gt.gradient = gr
	gt.fill = GradientTexture2D.FILL_RADIAL
	gt.fill_from = Vector2(0.5, 0.5)
	gt.fill_to = Vector2(1.02, 0.62)
	dark.texture = gt
	dark.size = V
	dark.material = CanvasItemMaterial.new()
	dark.material.blend_mode = CanvasItemMaterial.BLEND_MODE_MUL
	over.add_child(dark)
	for y in [0.0, V.y - roundf(V.y * 0.09)]:
		var b := ColorRect.new()
		b.color = Color.BLACK
		b.position = Vector2(0, y)
		b.size = Vector2(V.x, roundf(V.y * 0.09))
		over.add_child(b)
	# (each: its pictures, where the hero stands from them and which way he looks, how near the camera is and where it looks, from them)
	var S := [
		{"pics": [["relics", 0.0], ["field", 0.0]], "hero": Vector2(5.9, 2.3), "zoom": 1.45, "look": Vector2(14, 0), "dark": 0.35},
		{"pics": [["wander", -40.0]], "hero": Vector2(0, 0), "zoom": 1.7, "look": Vector2(0, 0), "face": Vector2(0.85, 0.53), "dark": 0.45},
		{"pics": [["gone", -60.0]], "hero": Vector2(0.4, 5.6), "zoom": 2.0, "look": Vector2(-56, 10), "dark": 0.7},
		{"pics": [["claw", 0.0]], "hero": Vector2(-1.9, 4.1), "zoom": 1.6, "look": Vector2(-44, -92), "dark": 1.0, "sun": true},
		{"pics": [["whole", 0.0]], "hero": Vector2(-3.6, 5.9), "zoom": 1.15, "look": Vector2(22, -92), "dark": 0.55, "name": true},
	]
	for i in S.size():
		var q: Dictionary = S[i]
		var made: Array = []
		for p in q["pics"]:
			made.append(_picture(p[0], c, p[1]))
		if q.has("sun"):
			var sun := _round_light(Color("#ffc878", 0.62), 300.0)
			sun.position = Iso.to_screen(c.x, c.y) + Vector2(30, -30)
			sun.offset = Vector2(0, -90) / sun.scale
			M._monsters.stands.add_child(sun)
			made.append(sun)
		gr.set_color(1, Color.WHITE.lerp(Color("#5a3f66"), float(q["dark"])))
		h.world = c + q["hero"]
		h._place()
		var f: Vector2 = q.get("face", -(q["hero"] as Vector2)).normalized()
		if q.has("name"):
			M._hud.visible = true
			M._hud.card_only = true
			M.boss_card(SK.NAME, 4.0)
			M._hud.card["at"] = 0.8
		for n in (50 if q.has("name") else 12):
			h._turn(f)
			h.held = 0.3
			h._cam.zoom = Vector2.ONE * float(q["zoom"])
			h.lean = Iso.to_screen(c.x, c.y) + Vector2(q["look"]) - h.position - Vector2(0, -24)
			M._mini.visible = false
			await M.get_tree().process_frame
		await _shot("pose%d" % (i + 1))
		for s in made:
			s.queue_free()


func _still_hero() -> void:
	await _begin("warrior")
	h.unhurt = true
	var worst := 0.0
	for k in 8:
		while boss.h2.act != null or boss.h2.a1.get("under") != null:
			await M.get_tree().process_frame
		var spot: Vector2 = boss.world + Vector2.from_angle(TAU * (k + 0.5) / 8.0) * 5.0
		if not M.map.walkable(floori(spot.x), floori(spot.y)):
			continue
		var t := 0.0
		var idle := 0.0
		var long := 0.0
		var begun := 0
		var prev = null
		while t < 11.0:
			h.world = spot
			await M.get_tree().process_frame
			var dt: float = M.get_process_delta_time()
			t += dt
			var busy: bool = boss.h2.act != null or (boss.h2.a1.get("under") != null and float(boss.h2.a1["under"]["t"]) < 9.0)
			idle = 0.0 if busy else idle + dt
			long = maxf(long, idle)
			if boss.h2.act != null and not is_same(boss.h2.act, prev):
				begun += 1
				prev = boss.h2.act
		print("SANDKING STILL on the line at %.1f degrees: %d moves begun in 11 s, at most %.1f s with nothing" % [(k + 0.5) * 45.0, begun, long])
		worst = maxf(worst, long)
	print("SANDKING STILL: %s (at most %.1f s with nothing)" % ["PASS" if worst < 3.0 else "FAIL", worst])


func _off() -> void:
	SK.SANDKING_ON = false
	M.set_class("ranger", true)
	Save.restore_run(M, M.trial_run("ranger", 20))
	for place in (["dunes", "practice"] if M._arg("desert") == "1" else ["practice", "floor20"]):
		await M.go_to(place, "start" if place != "floor20" else "down")
		await M._wait(2.0)
		var here: Array = M._monsters.list.filter(func(m): return is_instance_valid(m)).map(func(m): return str(m.kind))
		print("SANDKING OFF %s: %d monsters, kings %d, bosses %s" % [place, here.size(), here.count("sandking"), M._monsters.list.filter(func(m): return is_instance_valid(m) and m.boss).map(func(m): return str(m.kind))])
	var in_hand: Array = Array(DirAccess.get_files_at(FX.DIR)).filter(func(f): return f.ends_with(".png.import") and ResourceLoader.has_cached(FX.DIR + f.trim_suffix(".import")))
	print("SANDKING OFF: his pictures in memory %d; %s" % [in_hand.size(), "PASS" if in_hand.is_empty() and FX._D.is_empty() else "FAIL"])


## The Moth's longest frame, fought the same way.
func _moth() -> void:
	M.set_class("ranger", true)
	Save.restore_run(M, M.trial_run("ranger", 20))
	await M.go_to("floor20", "down")
	await M._wait(1.5)
	M.loot.derive()
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			boss = m
	for m in M._monsters.list:
		if is_instance_valid(m) and m != boss:
			m.queue_free()
	h.practice = true
	h.world = M._free_near(boss.world + boss.face * 6.0)
	h._place()
	boss.wake_up()
	BF.at_once = 0
	BF.at_once_ms = 0.0
	var t := 0.0
	var longest := 0.0
	var frames: Array = []
	var last := Time.get_ticks_usec()
	var most := 0
	while t < 50.0 and is_instance_valid(boss) and not boss.dead:
		await M.get_tree().process_frame
		var now := Time.get_ticks_usec()
		if t > 1.0:
			frames.append((now - last) / 1000.0)
			longest = maxf(longest, (now - last) / 1000.0)
		last = now
		t += M.get_process_delta_time()
		var n := 0
		for s in boss.art.sheets:
			if s != null:
				n += s.get_width() * s.get_height() * 4
		most = maxi(most, n)
		var to: Vector2 = boss.world - h.world
		h._turn(to.normalized())
		h.auto_dir = Iso.to_screen(to.x, to.y).normalized() if to.length() > 6.0 else Vector2.ZERO
		h.auto_attack = to.length() < 7.5
	_still()
	frames.sort()
	print("SANDKING   beside him the Moth, %.0f s: held at most %.1f MB; frames: longest %.0f ms, 99 in 100 under %.0f, half under %.0f; sheets waited for %d (%.0f ms at most)" % [t, most / 1e6, longest, frames[int(frames.size() * 0.99)], frames[frames.size() / 2], BF.at_once, BF.at_once_ms])


# --- made to do a thing, for pictures and the film ---

## Makes him do `id` next, whatever his waits, and waits till it is begun.
func _make(id: String, cap := 6.0) -> void:
	var t := 0.0
	var H = boss.h2
	while t < cap and (H.act != null or H.a1.get("under") != null):
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	t = 0.0
	while t < cap and H._id() != id:
		for i in H.cds.size():
			H.cds[i] = 0.0 if H.acts()[i]["id"] == "sandking:" + id else 50.0
		H.a1["next"] = H._at(id)
		boss._cd = 0.0
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	if t >= cap:
		_say("never began " + id)


func _until(f: float) -> void:
	var t := 0.0
	while t < 8.0 and boss.h2.act != null and float(boss.h2.act["t"]) < f / 30.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func _go_to(at: Vector2, secs: float) -> void:
	var t := 0.0
	while t < secs and h.world.distance_to(at) > 0.4:
		var to: Vector2 = at - h.world
		h.auto_dir = Iso.to_screen(to.x, to.y).normalized()
		_steer()
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	h.auto_dir = Vector2.ZERO
	_steer()


func _shot(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


func _look() -> void:
	await _begin("brawler")
	_seasoned()
	h.unhurt = true
	await M._wait(0.6)
	await _shot("stand")
	for q in [["thrust", 14, 22], ["snap", 14, 26], ["tail", 26, 42], ["sweep", 20, 31]]:
		boss.life = boss.max_life * (0.5 if q[0] == "sweep" else 1.0)
		boss.h2.a1["ph"] = SK.phase_of(boss)
		while boss.h2.act != null:
			await M.get_tree().process_frame
		h.world = M._free_near(boss.world + Vector2(1, 0.2).normalized() * 7.4)
		await _make(q[0])
		await _until(q[1])
		await _shot(q[0] + "_mark")
		await _until(q[2])
		await _shot(q[0] + "_hit")
		if q[0] in ["tail", "sweep"]:
			await _until(48 if q[0] == "tail" else 58)
			await _shot(q[0] + "_open")
	boss.life = boss.max_life
	boss.h2.a1["ph"] = 0
	await _make("burrow")
	await _until(24)
	await _shot("burrow")
	var n := 0
	while boss.h2.a1.get("under") == null and n < 200:
		n += 1
		await M.get_tree().process_frame
	await M._wait(0.9)
	await _shot("ripple")
	n = 0
	while boss.h2._id() != "comeup" and n < 600:
		n += 1
		if n % 30 == 0 and str((boss.h2.a1.get("under") if boss.h2.a1.get("under") != null else {}).get("mode", "")) == "mark":
			await _shot("up_mark")
		await M.get_tree().process_frame
	await _until(5)
	await _shot("up")
	await _until(16)
	await _shot("up2")
	await _make("snap")
	boss.life = 1.0
	h.unhurt = false
	boss.h2.act = null
	boss._die()
	for s in [1.2, 1.4, 1.6, 1.4, 1.4]:
		await M._wait(s)
		n += 1
		await _shot("death%d" % n)


## A frame of the player's hands, the phone's stick going with them.
func _hands(t: float, good: bool, cls: String) -> void:
	_play(t, good, cls)
	_steer()


## (THE PHONE'S CONTROLS SHOWN AND USED: touch.gd writes over `auto_dir` each frame from its stick, so the stick is moved)
func _steer() -> void:
	if not filming or M._touch == null:
		return
	var d: Vector2 = h.auto_dir
	M._touch.stick = {"active": d.length() > 0.1, "id": 77, "ox": 96.0, "oy": 210.0, "dx": d.x, "dy": d.y, "t0": Time.get_ticks_msec(), "moved": 40.0}


var filming := false


func _film() -> void:
	var who := OS.get_environment("WS_SK_CLS") if OS.has_environment("WS_SK_CLS") else "warrior"
	await _begin(who, false)
	_seasoned()
	filming = true
	seed(int(OS.get_environment("WS_SK_SEED")) if OS.has_environment("WS_SK_SEED") else 11)
	if M._touch != null:
		M._touch.on = true
	boss.wake_up()
	print("SANDKING FILM from %d" % Engine.get_frames_drawn())
	var H = boss.h2
	h.unhurt = true
	var f: Vector2 = Vector2(1, 0.15).normalized()
	h.world = M._free_near(boss.world + f * 7.6)
	for i in H.cds.size():
		H.cds[i] = 50.0
	await _fight_for(0.8)
	# (under, the ripple, the coming up: he steps out of it)
	await _make("burrow")
	await _dodge_till_up()
	# (the spear, the crusher, the tail, each walked out of; the sting stuck: his chance used)
	for id in ["thrust", "snap", "tail"]:
		await _stand_off(7.2 if id == "tail" else 5.5)
		await _make(id)
		await _dodge_act(id == "tail")
	# (one taken: the crusher shuts on him)
	await _stand_off(6.0)
	H.a1["held"] = 0
	await _make("snap")
	while H.act != null:
		await M.get_tree().process_frame
	# (his second phase: the sweep, run in under; he lies spent)
	H.a1["ph"] = 0
	boss.life = boss.max_life * 0.6
	while H._id() != "hurt" and not H.a1.get("under"):
		await M.get_tree().process_frame
	while H.a1.get("under") == null:
		H.a1["again"] = 0
		await M.get_tree().process_frame
	await _dodge_till_up()
	while H.act != null:
		_hands(99.0, true, h.cls)
		await M.get_tree().process_frame
	_still()
	await _make("sweep")
	await _dodge_act(true)
	# (his third: the bowl)
	H.a1["ph"] = 1
	boss.life = boss.max_life * 0.3
	while H.a1.get("under") == null:
		H.a1["again"] = 0
		_hands(99.0, true, h.cls)
		await M.get_tree().process_frame
	await _dodge_till_up()
	H.a1["again"] = 0
	H.cds[H._at("burrow")] = 60.0
	H.cds[H._at("sweep")] = 60.0
	await _fight_for(4.5)
	_still()
	boss.life = 1.0
	boss.hurt(99999.0)
	# (back from him, that what he drops lies there and is not taken up over the picture)
	await _stand_off(6.5)
	h._turn((boss.world - h.world).normalized())
	await M._wait(7.4)
	print("SANDKING FILM to %d" % Engine.get_frames_drawn())


func _fight_for(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		_hands(t, true, h.cls)


func _stand_off(d: float) -> void:
	_still()
	var w: Vector2 = h.world - boss.world
	if w.length() < 0.1:
		w = Vector2(1, 0)
	var home: Vector2 = boss.h2._home()
	# (before him as the eye sees him best: down the screen from him, round to it past his side)
	var best := Vector2(1, 0.35).normalized() if w.x >= w.y else Vector2(0.35, 1).normalized()
	if (boss.world + best * d).distance_to(home) > 11.0:
		best = (home - boss.world).normalized()
	if w.normalized().dot(best) < -0.2:
		var by := best.orthogonal() * (1.0 if best.orthogonal().dot(w) >= 0.0 else -1.0)
		await _go_to(boss.world + by * 4.5, 1.6)
	await _go_to(boss.world + best * d, 2.0)


## Out of what he marked; then, if `after`, in at him while he is stuck or spent.
func _dodge_act(after: bool) -> void:
	var t := 0.0
	while boss.h2.act != null and t < 8.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		_hands(t, true, h.cls)
		if not after and h.auto_attack:
			h.auto_attack = false
			h.auto_whirl = false
	_still()


func _dodge_till_up() -> void:
	var t := 0.0
	var gone := false
	while t < 16.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		_hands(t, true, h.cls)
		if boss.h2.a1.get("under") != null:
			gone = true
		elif gone and boss.h2._id() == "comeup" and float(boss.h2.act["t"]) > 1.2:
			break
	_still()


func _say(what: String) -> void:
	var H = boss.h2
	print("SANDKING dbg %s: state %s mode %s cd %.2f next %s cds %s dist %.1f sees %s act %s" % [what, boss.state, H.mode, boss._cd, str(H.a1.get("next")), str(H.cds.map(func(c): return snappedf(c, 0.1))), h.world.distance_to(boss.world), str(boss.sees_hero(h)), H._id()])
