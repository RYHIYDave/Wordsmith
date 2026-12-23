## THE OPEN DUNES' BOSS, CHECKED IN THE GAME (act4/sandking.gd): `--only=sandking --shots=<ABS dir> --phone=1266x585 --touch=1`, by `--sk=`:
##   fight    (or none given) the level select's test heroes of floor 20 (WS_SK_CLS, all six), each to the end, as a good player: he reads the
##            marks a quarter of a second after they show and walks out, his evade if he cannot be out in time. WS_SK_PLAYER=careless: never.
##            How long, falls, flasks, what each move of his begun and landed; the most held of him in memory; the longest frame.
##   moth     the Moth fought the same way on her own floor, for the longest frame beside his (her marks not read)
##   film     about a minute of him, for --write-movie: the ripple, the coming up, each blow, one taken, one chance used, the sinking sand, his death
##   still    a hero who does not move, on each line between two of his eight sides: he must go on, the longest he did nothing told
##   off      the switch off: where he would lie, no king, and none of his pictures taken in
##   intro    his entrance (boss_cines/sandking.gd), the hero walking into the bowl; a still every WS_SK_EVERY seconds (none: for --write-movie)
##   look     stills of each move and mark
##   armyfall (with --kingarmy=1) the hero falls among his ranks, in the still field and before the fort, and wakes: all as before the fight
##   armyfilm (with --kingarmy=1) one fight of him with his army, all five parts, for --write-movie; WS_SK_LIFE: the share of his life he has in it
##   army     (with --kingarmy=1) stills of what is new: the rabble, the ranks, the wall, the throw, the still field, on his back, the fort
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
		"army": await _army()
		"armyfilm": await _army_film()
		"armyfall": await _army_fall()
		"off": await _off()
		"still": await _still_hero()
		"intro": await _intro()
		"cut": await _cut_short()
		"touch": await _touches()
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
		if str(p.get("a1", "")).begins_with("sandking:") and p.has("lead") and str(p["a1"]) != "sandking:pit" and float(p["t"]) >= REACT and (float(p["t"]) < float(p["lead"]) + 0.05 or p.has("rank")):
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
	# (THE STILL FIELD: a good player looks at the banners a while, and mostly sees which; a careless one strikes the nearest)
	if "heaps" in H and not H.heaps.is_empty():
		var L: Array = H.heaps.filter(func(x): return is_instance_valid(x) and not x.dead)
		if L.is_empty():
			return
		if _heap == null or not is_instance_valid(_heap) or not L.has(_heap):
			L.sort_custom(func(a, b): return a.world.distance_to(h.world) < b.world.distance_to(h.world))
			_heap = L[0]
			_looks = 0.0
			if good and (randf() < 0.8 if picks.is_empty() else bool(picks.pop_front())):
				for x in L:
					if x.h2.his:
						_heap = x
				_looks = randf_range(1.6, 3.2)
		_looks -= M.get_process_delta_time()
		var v: Vector2 = _heap.world - h.world
		if _looks > 0.0:
			v = H._home() - h.world
		h._turn(v.normalized() if v.length() > 0.01 else h.face)
		var far: bool = v.length() > (1.3 if melee else 2.0)
		h.auto_dir = Iso.to_screen(v.x, v.y).normalized() if far else Vector2.ZERO
		h.auto_attack = _looks <= 0.0 and not far
		h.auto_whirl = false
		return
	_heap = null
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
	# (those of his people who are in the way of his sword on the way there)
	if go and "host" in H and H.host != null:
		for x in H.host.alive(["run", "nip", "slot", "daze"]):
			if x.world.distance_to(h.world) < (1.5 if melee else 3.0):
				h._turn((x.world - h.world).normalized())
				h.auto_attack = true
				h.auto_whirl = true
				return
	var swing: bool = d <= reach + boss.r + 0.3
	h.auto_attack = swing
	h.auto_whirl = swing


func _still() -> void:
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	h.auto_lunge = Vector2.INF
	_steer()


var _heap = null
## (the film's: which of the still fields he reads right, in turn)
var picks: Array = []
var _looks := 0.0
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
	if is_instance_valid(boss) and "tally" in boss.h2:
		print("SANDKING   army ", boss.h2.tally, " ", boss.h2.host.tally, "; fallen ", boss.h2.host.fallen, ", up at once ", boss.h2.host.most)
	h.practice = false


# --- HIS ENTRANCE ---

## The hero of the story's end on the dunes, before the old battlefield.
func _before_it(cls: String) -> void:
	var Intro = load("res://scripts/boss_cines/sandking.gd")
	SK.SANDKING_ON = true
	Intro.SANDKING_INTRO = true
	M.set_class(cls, true)
	Save.restore_run(M, M.trial_run(cls, 20))
	M.loot.derive()
	await M.go_to("dunes", "start")
	await M._wait(1.0)
	M.loot.derive()
	for m in M._monsters.list:
		if is_instance_valid(m) and m.kind == "sandking":
			boss = m
		elif is_instance_valid(m):
			m.queue_free()
	_seasoned()
	if M.sight != null:
		M.sight.see_all()
	h.unhurt = false
	h.life = h.max_life
	if M._touch != null:
		M._touch.on = true
	filming = true
	var home: Vector2 = boss.world
	h.world = home + Vector2(-0.545, 0.838) * 13.5
	h._place()
	await M._wait(2.4)


func _intro() -> void:
	var Intro = load("res://scripts/boss_cines/sandking.gd")
	var cls := OS.get_environment("WS_SK_CLS") if OS.has_environment("WS_SK_CLS") else "warrior"
	await _before_it(cls)
	var home: Vector2 = boss.world
	var Cine = load("res://scripts/boss_cine.gd")
	var every := float(OS.get_environment("WS_SK_EVERY")) if OS.has_environment("WS_SK_EVERY") else 0.0
	var life: float = h.life + h.barrier
	var t := 0.0
	print("SANDKING INTRO walks from frame %d" % Engine.get_frames_drawn())
	while t < 8.0 and Cine._on == null:
		var w: Vector2 = home - h.world
		h.auto_dir = Iso.to_screen(w.x, w.y).normalized()
		_steer()
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	h.auto_dir = Vector2.ZERO
	_steer()
	print("SANDKING INTRO begins at frame %d, the hero %.1f tiles off" % [Engine.get_frames_drawn(), h.world.distance_to(home)])
	var shot := 0.0
	var worst := 0.0
	var last := Time.get_ticks_usec()
	while Cine._on != null and is_instance_valid(Cine._on) and not Cine._on._out:
		if every > 0.0 and Cine._on.t >= shot:
			await _shot("i%04d" % int(round(Cine._on.t * 100.0)))
			shot += every
		await M.get_tree().process_frame
		if every <= 0.0:
			worst = maxf(worst, (Time.get_ticks_usec() - last) / 1000.0)
		last = Time.get_ticks_usec()
	print("SANDKING INTRO over at frame %d; the hero's life as it was: %s; he is %.1f tiles from him; held at most %.1f MB; longest frame %.0f ms" % [Engine.get_frames_drawn(), absf(h.life + h.barrier - life) < 0.1, h.world.distance_to(boss.world), Intro.Scene.most / 1e6, worst])
	t = 0.0
	# (WS_SK_AFTER: so many seconds of his fight after it: his moves, what they cost, and how far the picture goes in a frame, the screen's kick
	# left out)
	var after := float(OS.get_environment("WS_SK_AFTER")) if OS.has_environment("WS_SK_AFTER") else 0.0
	var moves: Array = []
	var prev = null
	var first := -1.0
	var hits := 0
	var had: float = h.life + h.barrier
	var full: float = boss.life
	var at0: Vector2 = h.lean + h.position
	var z0: float = h._cam.zoom.x
	var far := 0.0
	var dz := 0.0
	var over := 0.0
	# (and to his end, if it comes: his death played out)
	while t < (maxf(3.6, after) if every <= 0.0 else 0.6) and h.alive and is_instance_valid(boss) and over < 6.5:
		if boss.dead:
			over += M.get_process_delta_time()
			h.auto_attack = false
			h.auto_dir = Vector2.ZERO
			await M.get_tree().process_frame
			continue
		_hands(t, OS.get_environment("WS_SK_PLAYER") != "careless", cls)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if boss.h2.act != null and not is_same(boss.h2.act, prev):
			prev = boss.h2.act
			moves.append("%s %.1f" % [boss.h2._id(), t])
		var now: float = h.life + h.barrier
		if now < had - 5.0:
			hits += 1
			first = t if first < 0.0 else first
		had = now
		far = maxf(far, (h.lean + h.position - at0).length())
		dz = maxf(dz, absf(h._cam.zoom.x - z0))
		at0 = h.lean + h.position
		z0 = h._cam.zoom.x
		if every > 0.0 and t > 0.05 and t < 0.1:
			await _shot("i9999")
	if after > 0.0:
		print("SANDKING AFTER %s, %.1f s: his moves %s; %d blows on the hero, the first %.1f s in, he stands %s with %d of %d; the king at %.0f%% of his life; the picture's quickest %.0f px in a frame, its zoom %.3f; his picture cut in %d frames of %d" % [cls, t, moves, hits, first, h.alive, h.life, h.max_life, 100.0 * (boss.life if is_instance_valid(boss) else 0.0) / full, far, dz, preload("res://scripts/act4/sandking_eye.gd").cut, preload("res://scripts/act4/sandking_eye.gd").seen])
	_still()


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


## Till `yes` holds, `most` seconds at most; the hero kept `off` tiles from him, on his feet.
func _till(yes: Callable, most: float, what: String) -> bool:
	var t := 0.0
	while t < most:
		if yes.call():
			return true
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	print("SANDKING WRONG: waited %.0f s for %s (does %s, part %d, next %s, ranks %s)" % [most, what, boss.h2._id(), boss.h2.part(), boss.h2.a1.get("next"), boss.h2.host.ranks.map(func(r): return [r["role"], r["does"], r["men"].size()])])
	return false


func _army_film() -> void:
	var who := OS.get_environment("WS_SK_CLS") if OS.has_environment("WS_SK_CLS") else "warrior"
	await _begin(who, false)
	_seasoned()
	filming = true
	picks = [true, false, true]
	# (what he leaves would lie over his death: held back in the film alone)
	boss.summoned = true
	boss.carries = []
	seed(int(OS.get_environment("WS_SK_SEED")) if OS.has_environment("WS_SK_SEED") else 5)
	if M._touch != null:
		M._touch.on = true
	var k := float(OS.get_environment("WS_SK_LIFE")) if OS.has_environment("WS_SK_LIFE") else 0.6
	boss.max_life *= k
	boss.life = boss.max_life
	boss.wake_up()
	print("SANDKING FILM from %d" % Engine.get_frames_drawn())
	var H = boss.h2
	var t := 0.0
	var p0 := -1
	while is_instance_valid(boss) and not boss.dead and t < 170.0:
		_hands(t, true, who)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if H.part() != p0:
			p0 = H.part()
			print("SANDKING FILM part %d at %.1f s, frame %d" % [p0, t, Engine.get_frames_drawn()])
	print("SANDKING FILM he falls at %.1f s, the hero's life %.0f%%, flasks %d; %s %s" % [t, 100.0 * h.life / h.max_life, flasks, H.tally, H.host.tally])
	await _stand_off(6.5)
	if is_instance_valid(boss):
		h._turn((boss.world - h.world).normalized())
	_still()
	await M._wait(6.6)
	print("SANDKING FILM to %d" % Engine.get_frames_drawn())


func _army_fall() -> void:
	var bad := 0
	for what in ["ranks", "field", "fort"]:
		await _begin("warrior")
		h.practice = false
		h.unhurt = true
		var home: Vector2 = boss.h2._home()
		var H = boss.h2
		match what:
			"ranks":
				await _till(func(): return H.host != null and not H.host.ranks.is_empty(), 25.0, "ranks")
			"field":
				await _till(func(): return H.host != null, 5.0, "his host")
				H.a1["drummed"] = 2
				boss.life = boss.max_life * float(H.STOPS[0])
				await _till(func(): return H.heaps.size() > 0, 20.0, "the field")
				await M._wait(1.0)
			"fort":
				await _till(func(): return H.host != null, 5.0, "his host")
				H.a1["stop"] = 2
				boss.life = boss.max_life * float(H.STOPS[2])
				await _till(func(): return H.riders.size() >= 5, 25.0, "the fort")
		h.unhurt = false
		h.stays_down = true
		h._invuln = 0.0
		h.life = 0.0
		h._fall()
		var t := 0.0
		while t < 5.0 and M._mini.open != "death":
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		M._mini._press("death")
		await M._wait(1.5)
		var L: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.is_queued_for_deletion())
		var kings: Array = L.filter(func(m): return m.kind == "sandking")
		var heaps: int = L.filter(func(m): return m.kind == "king_heap").size()
		var men: Array = L.filter(func(m): return m.kind == "king_soldier")
		var ok: bool = kings.size() == 1 and kings[0].life == kings[0].max_life and heaps == 0 and h.alive and (men.is_empty() or men.all(func(m): return m.h2.host == kings[0].h2.host))
		print("SANDKING FALL among the %s: %s (kings %d, whole %s, heaps %d, his people %d; he lies %.1f tiles from his place)" % [what, "OK" if ok else "WRONG", kings.size(), kings.size() == 1 and kings[0].life == kings[0].max_life, heaps, men.size(), kings[0].world.distance_to(home) if kings.size() > 0 else -1.0])
		bad += 0 if ok else 1
		h.stays_down = false
	print("SANDKING FALL: %s" % ("PASS" if bad == 0 else "FAIL"))


func _army() -> void:
	await _begin("warrior")
	_seasoned()
	h.unhurt = true
	if M._touch != null:
		M._touch.on = true
	var H = boss.h2
	h.world = M._free_near(boss.world + Vector2(0.6, 1.0).normalized() * 5.6)
	await M._wait(0.15)
	await _shot("0_lying")
	await _till(func(): return H._id() == "clap" and float(H.act["t"]) > 0.95, 12.0, "the first clap")
	await _shot("1_call")
	await M._wait(0.5)
	await _shot("1_rabble")
	await _till(func(): return H._id() == "drum" and not H.host.ranks.is_empty() and H.host.ranks[0]["does"] == "march" and int(H.host.ranks[0]["steps"]) >= 2 and H.host.beat > 0.1, 26.0, "the ranks on the march")
	await _shot("2_ranks")
	await _till(func(): return H.host.ranks.any(func(r): return r["does"] == "low" and float(r["t"]) > 0.6), 26.0, "spears down")
	await _shot("2_spears")
	await _till(func(): return H.host.ranks.any(func(r): return r["does"] == "wall" and float(r["t"]) > 0.5), 26.0, "the wall")
	await _shot("3_wall")
	await _till(func(): return int(H.host.tally["throws"]) > 0, 30.0, "the throw")
	await M._wait(0.75)
	await _shot("3_throw")
	boss.life = boss.max_life * float(H.STOPS[0])
	await _till(func(): return H.a1.get("under") != null and str(H.a1["under"]["mode"]) == "field" and float(H.a1["under"]["mt"]) > 1.4, 20.0, "the still field")
	await _shot("4_field")
	for x in H.heaps:
		if is_instance_valid(x) and x.h2.his:
			h.world = M._free_near(x.world + Vector2(1.0, 1.0).normalized() * 2.2)
	await M._wait(0.4)
	await _shot("4_field_his")
	for x in H.heaps.duplicate():
		if is_instance_valid(x) and x.h2.his:
			x.hurt(9999.0)
	await _till(func(): return H._id() == "over" and float(H.act["t"]) > 0.25, 8.0, "thrown out")
	await _shot("5_thrown")
	await _till(func(): return H._id() == "over" and float(H.act["t"]) > 1.35, 8.0, "on his back")
	await _shot("5_back")
	H.a1["stop"] = 2
	boss.life = boss.max_life * float(H.STOPS[2])
	H._was_life = boss.life
	H.a1["volley_cd"] = 40.0
	h.world = M._free_near(boss.world + Vector2(1.0, 0.0) * 5.5)
	await _till(func(): return H.part() == 3 and H.riders.size() >= 8 and H._id() in ["", "thrust", "snap"], 30.0, "the fort")
	await _shot("6_fort")
	H.a1["volley_cd"] = 0.0
	await _till(func(): return H._id() == "volley" and float(H.act["t"]) > 0.9, 30.0, "the volley")
	await _shot("6_volley")
	print("SANDKING army: ", H.tally, " ", H.host.tally, "; up at once ", H.host.most, "; MB of him held ", SK.held(boss) / 1048576.0)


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


## What of his entrance is still about: its own node, and every picture of its colours.
func _left() -> Array:
	var out: Array = []
	var pal = load("res://assets/sandking_scene/pal.png")
	for n in M._monsters.get_children() + M._monsters.stands.get_children():
		if n.is_queued_for_deletion():
			continue
		if str(n.name).begins_with("SandkingScene"):
			out.append(str(n.name))
		elif n is Sprite2D and n.material is ShaderMaterial and n.material.get_shader_parameter("pal") == pal:
			out.append("a picture at %s" % n.position)
	return out


## HIS ENTRANCE CUT SHORT, at each of its beats: the hero fallen in it, woken again; and the place left. Nothing of it stays, he is back in the
## middle of his ground, seen, and the picture is as the game has it.
func _cut_short() -> void:
	var Cine = load("res://scripts/boss_cine.gd")
	var bad := 0
	for at in [0.4, 1.6, 3.2, 5.0, 6.2, 7.6, 8.4, -5.0, -7.6]:
		await _before_it("warrior")
		var home: Vector2 = boss.world
		var t := 0.0
		while t < 8.0 and Cine._on == null:
			var w: Vector2 = home - h.world
			h.auto_dir = Iso.to_screen(w.x, w.y).normalized()
			_steer()
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		h.auto_dir = Vector2.ZERO
		_steer()
		while Cine._on != null and Cine._on.t < absf(at):
			await M.get_tree().process_frame
		var there := _left().size()
		if at < 0.0:
			await M.go_to("town", "")
			await M._wait(0.6)
			var ok0: bool = _left().is_empty() and Cine._on == null and h._cam.zoom == Vector2.ONE and h.lean == Vector2.ZERO
			print("SANDKING CUT the place left %.1f s in: %s (%d things of it there; left %s, zoom %s, lean %s)" % [-at, "OK" if ok0 else "WRONG", there, _left(), h._cam.zoom, h.lean])
			bad += 0 if ok0 else 1
			continue
		h.stays_down = true
		h.unhurt = false
		h._invuln = 0.0
		h.life = 0.0
		h._fall()
		t = 0.0
		while t < 5.0 and M._mini.open != "death":
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		var down := _left()
		var home_again: bool = is_instance_valid(boss) and boss.world.distance_to(home) < 2.5
		M._mini._press("death")
		await M._wait(1.5)
		var kings: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and m.boss and not m.is_queued_for_deletion())
		var eyes: int = M._monsters.get_children().filter(func(n): return n.get_script() == preload("res://scripts/act4/sandking_eye.gd") and not n.is_queued_for_deletion()).size()
		var ok: bool = down.is_empty() and _left().is_empty() and home_again and kings.size() == 1 and kings[0].kind == "sandking" and kings[0].world.distance_to(home) < 0.1 and kings[0]._sprite.visible and eyes == 1 and Cine._on == null and h.alive and h._cam.zoom.x > 0.98 and h.lean.length() < 2.0
		print("SANDKING CUT the hero fallen %.1f s in: %s (%d things of it there; left as he lay %s, after %s; he was back %s; bosses %s, eyes %d, zoom %s, lean %s)" % [at, "OK" if ok else "WRONG", there, down, _left(), home_again, kings.map(func(m): return [m.kind, m.world, m._sprite.visible]), eyes, h._cam.zoom, h.lean])
		bad += 0 if ok else 1
		h.stays_down = false
	print("SANDKING CUT: %s, %d wrong" % ["PASS" if bad == 0 else "FAIL", bad])


## A TOUCH WHILE THE PICTURE IS DRAWN BACK (touch.gd `_back`): on what is seen under it, against the screen's own transform.
func _touches() -> void:
	await _begin("warrior")
	h.unhurt = true
	var T = M._touch
	var bad := 0
	for on in [true, false]:
		var off := 0.0
		var floor_off := 0.0
		var hits := 0
		var n := 0
		var z := 1.0
		for k in 90:
			await M.get_tree().process_frame
			if k < 60:
				h.world = boss.world + Vector2(2.4, 2.4)
				continue
			SK.SANDKING_ON = on
			z = h._cam.zoom.x
			var xf: Transform2D = M.get_viewport().get_canvas_transform()
			for q in [Vector2(3, 0), Vector2(-4, 2), Vector2(0, 5), Vector2(-2, -4)]:
				var w: Vector2 = h.world + q
				var p: Vector2 = xf * Iso.to_screen(w.x, w.y) / 2.0
				off = maxf(off, T.to_view(w).distance_to(p))
				floor_off = maxf(floor_off, T._world(p, 0.0).distance_to(w))
			var s: Vector2 = xf * (Iso.to_screen(boss.world.x, boss.world.y) + Vector2(0, -6)) / 2.0
			n += 1
			hits += 1 if boss.h2.a1.get("under") == null and T._monster_at(s) == boss else 0
			SK.SANDKING_ON = true
		var ok: bool = off < 0.6 and floor_off < 0.05 and hits > 0
		print("SANDKING TOUCH counting the zoom %s, drawn back to %.2f: a place's touch is off by at most %.1f game pixels, the floor under a touch by %.2f tiles; a touch at his feet is on him in %d frames of %d%s" % [on, z, off, floor_off, hits, n, "" if not on else (": OK" if ok else ": WRONG")])
		bad += 1 if on and not ok else 0
	print("SANDKING TOUCH: %s" % ("PASS" if bad == 0 else "FAIL"))
