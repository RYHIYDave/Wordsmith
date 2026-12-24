## THE STOKER PAINTED ANEW, IN THE RUNNING GAME (`--only=stokeranew --stokeranew=1 --shots=<dir> --phone=1266x585 --touch=1`): floor 3, his arena.
##   `--what=poses`  each of his moves begun and pictured at the seconds POSES says, the hero before him; then his death
##   `--what=look`   him and the hero side by side, from in front and behind (`--stokeranew=0`: today's; `--burn=1`: burning, poisoned, chilled)
##   `--what=fight`  a real fight, both their lives real, the hero played by `_play`: `--secs=70`, `--life=0.6`, `--cls=`, `--hands=good|none|film`, `--seed=`.
##                   `--tough=2.5`: his life so many times as much, for the film.
##                   Prints STOKERFIGHT lines. For a film: `--frames=<dir>` keeps every picture as the phone shows it, the sound from --write-movie
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Save := preload("res://scripts/save.gd")
const ST := preload("res://scripts/stoker.gd")
const Rules := preload("res://scripts/stoker_anew_rules.gd")
const Anew := preload("res://scripts/stoker_anew.gd")

## [name, act, seconds into it, where the hero stands from him (tiles), how much of his life he has]
const POSES := [
	["slam", 0, [0.2, 0.4, 0.55, 0.64, 0.7, 0.74, 0.9, 1.25], Vector2(2.2, 0.9), 1.0], ["swipes", 3, [0.3, 0.72, 0.8, 0.86, 1.02, 1.18, 1.24, 1.5], Vector2(2.4, 0.6), 1.0],
	["spin", 4, [0.3, 0.6, 0.95, 1.3, 1.5, 1.7, 1.9, 2.1, 2.3, 2.6, 3.0], Vector2(2.4, 0.6), 0.7],
	["engine", 1, [0.2, 0.5, 0.74, 0.86, 1.0, 1.15, 1.3, 1.5, 1.7, 2.0, 2.4, 2.9], Vector2(4.6, 1.4), 1.0],
	["engine2", 1, [0.5, 0.95, 1.2, 1.4, 1.6, 1.8, 2.0, 2.2, 2.5, 3.0], Vector2(-0.6, 4.8), 0.45],
	["blowout", 2, [0.3, 0.7, 1.1, 1.29, 1.4, 1.6, 1.8, 2.1, 2.4, 2.7, 2.98, 3.2, 3.6, 4.2], Vector2(3.4, 0.6), 0.45],
]

var M
var h
var boss
var dir := ""
var _shot := 0
var _n := 0


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
	var cls: String = M._arg("cls") if M._arg("cls") != "" else "warrior"
	M.set_class(cls, true)
	Save.restore_run(M, M.trial_run(cls, 3))
	M.loot.derive()
	M.go_to("floor3", "down")
	await M._wait(1.5)
	h = M.hero
	for m in M._monsters.list:
		if is_instance_valid(m) and m.kind == "stoker":
			boss = m
	if boss == null:
		print("STOKERANEW WRONG: no Stoker")
		return
	for m in M._monsters.list.duplicate():
		if m != boss and is_instance_valid(m):  # (the floor to himself: an archer had come up from far off and shot at the hero all through)
			M._monsters.list.erase(m)
			m.queue_free()
	if M._touch != null:
		M._touch.set_process(false)
	M.loot.taught = true
	M.loot.meld_taught = true
	M.loot.points = 0
	h.walked = 9999.0
	match M._arg("what"):
		"look":
			await _look()
		"fight":
			await _fight()
		"keys":
			await _keys()
		_:
			await _poses()


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


func _wait_calm(secs: float) -> void:
	var t := 0.0
	while t < secs:
		_calm()
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func _calm() -> void:
	boss._cd = 99.0
	h.life = h.max_life


## He awake in the middle of his arena, holding still.
func _still() -> void:
	h.unhurt = true
	boss.waits = false
	if M._speech != null:
		M._speech = null
	var R: Dictionary = M.map.arena["room"]
	boss.world = M._free_near(Vector2(float(R["x"]) + float(R["w"]) / 2.0, float(R["y"]) + float(R["h"]) / 2.0))
	h.world = boss.world + Vector2(2.6, 0.8)
	h._place()
	boss.h2.cds = [0.0, 0.0, 0.0, 0.0, 0.0]
	await _wait_calm(0.6)


func _look() -> void:
	await _still()
	var home: Vector2 = boss.world
	for k in 4:
		var w: Vector2 = [Vector2(2.2, 0.0), Vector2(0.0, 2.2), Vector2(-2.2, 0.2), Vector2(0.2, -2.2)][k]
		boss.world = home
		h.world = home + w
		h._place()
		if M._arg("burn") != "":
			boss.burn_t = 5.0 if k == 0 else 0.0
			boss.poison_t = 5.0 if k == 1 else 0.0
			boss.chill_t = 5.0 if k == 2 else 0.0
		await _wait_calm(0.8)
		await _snap("look%d" % k)
	print("STOKERANEW LOOK done")


func _poses() -> void:
	await _still()
	var home: Vector2 = boss.world
	var only: String = M._arg("pose")
	for q in POSES:
		if only != "" and not str(q[0]) in only.split(","):
			continue
		boss.world = home
		boss.life = boss.max_life * float(q[4])
		boss.h2.fierce = false
		h.world = home + q[3]
		h._place()
		boss.face = (q[3] as Vector2).normalized()
		await _wait_calm(0.4)
		boss.world = home
		h.world = home + q[3]
		h._place()
		boss.h2._start(boss, int(q[1]), h)
		var began := 0.0
		for i in q[2].size():
			while boss.h2.act != null and began < float(q[2][i]):
				h.life = h.max_life
				await M.get_tree().process_frame
				began += M.get_process_delta_time()
			await _snap("%s_%02d" % [q[0], i])
		while boss.h2.act != null:
			await M.get_tree().process_frame
		await _wait_calm(0.3)
		M._monsters.perils.list = M._monsters.perils.list.filter(func(r): return str(r["kind"]) != "sa")
	if only != "":
		return
	h.world = home + Vector2(3.4, 1.4)
	h._place()
	await _wait_calm(0.8)
	boss.hurt(1e9)
	var t := 0.0
	for T in [0.6, 1.35, 1.6, 1.85, 2.2, 2.6, 4.0]:
		while t < T:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		await _snap("die_%d" % roundi(T * 100))
	print("STOKERANEW POSES done")


# --- his three moves alone ---

## `--what=keys`: each of them, from in front and from behind, pictured at KEYS' seconds (`--frames=<dir>`: filmed instead, twice at half speed and once at
## full, from in front, from behind, from in front).
const KEYS := {"slam": [0.12, 0.26, 0.4, 0.55, 0.61, 0.645, 0.71, 1.12], "swipes": [0.26, 0.6, 0.8, 0.87, 1.0, 1.2, 1.26, 1.5], "spin": [0.3, 0.7, 1.2, 1.5, 1.8, 2.1, 2.36, 2.8], "engine": [0.12, 0.36, 0.72, 0.9, 1.12, 1.3, 1.5, 2.3], "blowout": [0.2, 0.75, 1.2, 1.42, 1.8, 2.3, 3.03, 3.6]}
func _keys() -> void:
	await _still()
	var R: Dictionary = M.map.arena["room"]
	var x0 := float(R["x"])
	var y0 := float(R["y"])
	var x1 := x0 + float(R["w"])
	var y1 := y0 + float(R["h"])
	print("STOKERANEW room %s" % [R])
	await _wait_calm(2.0)
	for c in M.get_children() + M.get_tree().root.get_children():
		if c is CanvasLayer:
			c.visible = false
	var film: bool = M._arg("frames") != ""
	var only: String = M._arg("pose")
	for name in KEYS:
		var nth: int = Rules.MOVES.find_custom(func(a): return a["id"] == name)
		if only != "" and only != name:
			continue
		# (the slam from four sides: in front, his left, behind, his right)
		var four: bool = name == "slam" and not film
		for go in (3 if film else (4 if four else 2)):
			var back: bool = go == 1 and not four
			var f: Vector2 = [Vector2(1, 0), Vector2(-1, 1).normalized(), Vector2(0, -1), Vector2(1, -1).normalized()][go] if four else (Vector2(0, -1) if back else Vector2(1, 0))
			var mid := Vector2((x0 + x1) / 2.0, (y0 + y1) / 2.0)
			var from := mid
			if name == "engine":
				from = Vector2(mid.x, y1 - 1.6) if back else Vector2(x0 + 1.6, mid.y)
			boss.life = boss.max_life * (0.45 if name == "blowout" else 1.0)
			boss.h2.fierce = false
			boss.art.fetch()
			M._monsters.perils.list = []
			boss.world = M._free_near(from)
			from = boss.world
			boss.face = f
			# (the hero beside where it goes, so that he is seen whole)
			h.world = M._free_near(from + f * (2.3 if name != "engine" else 3.8))
			h._place()
			for l in ["attack", "start", "run", "crash", "swell", "jet", "cough"]:
				boss.art.want(l, boss.art.side_of(f.x, f.y)[0])
			await _wait_calm(0.5)
			boss.world = from
			h._place()
			Engine.time_scale = 0.5 if film and go < 2 else 1.0
			boss.h2._start(boss, nth, h)
			var t := 0.0
			var i := 0
			var look_at := Vector2.INF
			while boss.h2.act != null:
				h.life = h.max_life
				h.unhurt = true
				if t > 0.5 and not four:
					h.world = M._free_near(from + f.rotated(-PI / 4.0) * 3.9)
					h._place()
				await M.get_tree().process_frame
				if film:
					# (he in the middle of it, wherever he goes)
					await RenderingServer.frame_post_draw
					var whole: Image = M.get_viewport().get_texture().get_image()
					whole.convert(Image.FORMAT_RGB8)
					var c: Vector2 = boss.get_global_transform_with_canvas().origin * (Vector2(whole.get_size()) / M.get_viewport().get_visible_rect().size)
					look_at = look_at.lerp(c, 0.25) if look_at != Vector2.INF else c
					var cut := Image.create(560, 400, false, Image.FORMAT_RGB8)
					cut.blit_rect(whole, Rect2i(roundi(look_at.x) - 280, roundi(look_at.y) - 240, 560, 400), Vector2i.ZERO)
					cut.save_jpg("%s/f_%05d.jpg" % [M._arg("frames"), _shot], 0.95)
					_shot += 1
				t += M.get_process_delta_time()
				if not film and i < 8 and t >= float(KEYS[name][i]):
					await RenderingServer.frame_post_draw
					var im: Image = M.get_viewport().get_texture().get_image()
					var at: Vector2 = boss.get_global_transform_with_canvas().origin * (Vector2(im.get_size()) / M.get_viewport().get_visible_rect().size)
					im.save_png("%s/%s_%s_%d_%d_%d.png" % [dir, name, (["front", "left", "back", "right"][go] if four else ("back" if back else "front")), i, roundi(at.x), roundi(at.y)])
					i += 1
			Engine.time_scale = 1.0
			await _wait_calm(0.2)
	print("STOKERANEW KEYS done")


# --- a real fight ------------------------------------------------------------------------------------------------------------------------------

func _fight() -> void:
	h.unhurt = true
	# (from as far off over open floor as there is, straight to him: ten tiles at the most)
	var best := 0.0
	for i in 32:
		var u := Vector2.from_angle(TAU * i / 32.0)
		var d := 2.0
		while d < 10.0 and M._monsters.clear(boss.world.x + u.x * d, boss.world.y + u.y * d, 0.45):
			d += 0.25
		if d > best:
			best = d
			h.world = boss.world + u * (d - 0.3)
	h._place()
	print("STOKERFIGHT WALKS IN %d" % Engine.get_process_frames())
	var w := 0.0
	# (walked up to him; from then on the scene walks the hero)
	if M._arg("frames") != "":
		await M._wait(1.6)
	while w < 24.0 and (boss.waits or boss.cine != null or boss.state == "sleep"):
		h.unhurt = true
		if boss.cine == null or boss.cine.waiting:
			_go(boss.world - h.world)
		if boss.cine == null and h.world.distance_to(boss.world) < 5.5:
			break
		await _frame()
		w += M.get_process_delta_time()
	h.auto_dir = Vector2.ZERO
	h.life = h.max_life
	h.barrier = h.max_barrier
	M.loot.potions = M.loot.POTIONS
	h.unhurt = false
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 70.0
	# (`--tough=2.5`: his life so many times as much, for a film long enough to show all of him)
	if M._arg("tough") != "":
		boss.max_life *= float(M._arg("tough"))
		boss.life = boss.max_life
	if M._arg("life") != "":
		boss.life = boss.max_life * float(M._arg("life"))
	M._monsters.used = {}
	print("STOKERFIGHT FROM %d: his life %d, the hero's %d" % [Engine.get_process_frames(), boss.life, h.life])
	var t := 0.0
	var flasks := 0
	var held := 0
	var slow := 0.0
	var worst := 0.0
	var last: float = h.life
	var did := ""
	while t < secs and is_instance_valid(boss) and not boss.dead:
		var a := Time.get_ticks_usec()
		await _frame()
		slow = maxf(slow, (Time.get_ticks_usec() - a) / 1000.0)
		t += M.get_process_delta_time()
		var now := 0
		for s in boss.art.sheets:
			if s != null:
				now += s.get_width() * s.get_height() * (1 if Anew.STOKER_ANEW else 4)
		held = maxi(held, now)
		if h.life < last - 0.5:
			worst = maxf(worst, (last - h.life) / h.max_life)
		last = h.life
		if h.life < h.max_life * 0.4 and M.loot.potions > 0 and h.alive:
			M.loot.drink()
			flasks += 1
		if not h.alive:
			break
		_play()
		var doing := "" if boss.h2 == null or boss.h2.act == null else str(boss.h2.act.get("list", boss.h2.act["i"]))
		if doing != did:
			print("STOKERACT %.2f %s, the hero %.1f tiles off" % [t, doing if doing != "" else "comes on", h.world.distance_to(boss.world)])
			did = doing
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	if t >= secs:
		print("STOKERFIGHT TIME: he at %s %s cd %.1f %s mode %s face %s, the hero at %s, seen %s, act %s" % [boss.world, boss.state, boss._cd, boss.h2.cds, boss.h2.mode, boss.face, h.world, boss.sees_hero(h), boss.h2.act])
	for o in M._monsters.list:
		if is_instance_valid(o) and o != boss and not o.dead and o.state != "sleep":
			print("STOKERFIGHT AWAKE TOO: %s %s, %.1f tiles off" % [o.kind, o.state, o.world.distance_to(h.world)])
	print("STOKERFIGHT %s %s %.1f s: %s; his life %d%% left; moves %s; flasks %d; his worst blow %d%%; the most of his pictures held %.1f MB; the longest frame %.0f ms" % [M._arg("cls"), M._arg("hands"), t, "THE HERO FELL" if not h.alive else ("HE IS DEAD" if boss.dead else "time"), roundi(100.0 * maxf(0.0, boss.life) / boss.max_life), M._monsters.used, flasks, roundi(worst * 100), held / 1e6, slow])
	if M._arg("frames") == "":
		return
	var u := 0.0
	var fell: Vector2 = boss.world
	while u < 5.6:
		# (what he drops held back, for the film: it would lie over his death)
		for d in M.loot._drops:
			if is_instance_valid(d["node"]):
				d["node"].visible = false
		var off: Vector2 = h.world - fell
		_go(off.normalized() if off.length() < 4.0 and u < 1.3 else Vector2.ZERO)
		if h.auto_dir == Vector2.ZERO:
			h._turn((fell - h.world).normalized())
		await _frame()
		u += M.get_process_delta_time()


func _frame() -> void:
	await M.get_tree().process_frame
	if M._arg("frames") != "":
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_jpg("%s/f_%05d.jpg" % [M._arg("frames"), _shot], 0.95)
		_shot += 1


func _go(way: Vector2) -> void:
	h.auto_dir = Iso.to_screen(way.x, way.y).normalized() if way.length() > 0.01 else Vector2.ZERO


## Whether (`p`) will be struck, or burnt, within `soon` seconds by what he has laid: told from what is seen on the floor, no more.
func _hot(p: Vector2, soon: float) -> bool:
	for q in M._monsters.perils.list:
		if q["kind"] != "sa" or q.get("gone", false):
			continue
		var o := Vector2(q["x"], q["y"])
		var t: float = q["t"]
		match q["a"]:
			"coal":
				if t > float(q["flight"]) - soon and p.distance_to(o) < 0.8 and t < float(q["flight"]) + float(q["burns"]):
					return true
			"sweep":
				if t > maxf(0.74, float(q["first"])) - soon * 1.6 and t < minf(2.2, float(q["last"]) + 0.1) and p.distance_to(boss.world) < 3.6:
					return true
			"shade":
				var fs: Vector2 = q["f"]
				var ds := p - o
				if t > 0.62 - soon and ds.dot(fs) > 0.0 and ds.dot(fs) < 3.9 and absf(ds.cross(fs)) < 0.8:
					return true
			"lane":
				var f: Vector2 = q["f"]
				var d := p - o
				if t > 0.3 and d.dot(f) > -0.5 and d.dot(f) < float(q["far"]) + 0.8 and absf(d.cross(f)) < 1.15:
					return true
			"jet":
				var d2: Vector2 = p - boss.world
				var f2: Vector2 = q["f"]
				if q.get("on", false):
					var deg := fposmod(rad_to_deg(f2.angle_to(d2)) - float(q["now"]), 360.0)
					if d2.length() < 5.6 and (deg < 80.0 or deg > 335.0):
						return true
				elif t > 0.5 and d2.length() < 5.8:
					return true
	return false


## (for the film) In to him for a few blows, out again as he winds up, off to range so that he comes on and flings his coals: eleven seconds round.
var _off := Vector2.INF
func _film_hand(p: Vector2, to: Vector2) -> void:
	var u := fmod(_n / 30.0, 11.0)
	var act: Dictionary = {} if boss.h2.act == null else boss.h2.act
	var open_: bool = not act.is_empty() and ((act["list"] == "attack" and act["lt"] > 2.2) or (str(act["list"]).begins_with("slam") and act["lt"] > 0.75) or act["list"] in ["crash", "cough", "settle"])
	var winds: bool = not act.is_empty() and not open_
	if open_:
		u = 0.0
	if u > 6.6 or winds:
		# (the open floor furthest from where he is, five or six tiles off)
		if _off == Vector2.INF or _off.distance_to(boss.world) < 4.8:
			var best := -INF
			for i in 40:
				var q: Vector2 = boss.world + Vector2.from_angle(i * TAU / 40.0) * (5.6 + 0.5 * (i % 3))
				if M._monsters.clear(q.x, q.y, 0.6) and not _hot(q, 0.4):
					var v := -q.distance_to(p) + (3.0 if (q.x + q.y) > boss.world.x + boss.world.y - 1.0 else 0.0)
					if v > best:
						best = v
						_off = q
		if _off != Vector2.INF and p.distance_to(_off) > 0.4:
			_go(_off - p)
		return
	_off = Vector2.INF
	if to.length() > 1.6:
		var side := Vector2(1.0, -0.25) if to.x < to.y else Vector2(-0.25, 1.0)
		if not _hot(p + to.normalized() * 0.7, 0.35):
			_go(boss.world + side * 1.35 - p)
		return
	h.auto_attack = true


## (he fights him in his hall: he does not back out of its door)
func _in_hall(q: Vector2) -> bool:
	var R: Dictionary = M.map.arena["room"]
	return q.x > float(R["x"]) and q.y > float(R["y"]) and q.x < float(R["x"]) + float(R["w"]) and q.y < float(R["y"]) + float(R["h"])


func _play() -> void:
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	var p: Vector2 = h.world
	_n += 1
	# (a player with their wits about them, not a machine: seen late as often as not; `--hands=none`: one who never steps out)
	if M._arg("hands") != "none" and _hot(p, 0.42 if posmod(_n / 80, 3) > 0 else 0.12):
		var best := Vector2.ZERO
		var best_d := INF
		for i in 16:
			var w := Vector2.from_angle(i * TAU / 16.0)
			for k in range(1, 14):
				var q := p + w * 0.3 * k
				if not M.map.walkable(floori(q.x), floori(q.y)) or not _in_hall(q):
					break
				if not _hot(q, 0.5):
					if 0.3 * k < best_d:
						best_d = 0.3 * k
						best = w
					break
		if best != Vector2.ZERO:
			_go(best)
			return
	var to: Vector2 = boss.world - p
	h._turn(to.normalized())
	if M._arg("hands") == "film":
		_film_hand(p, to)
		return
	var near: float = 1.5 if h.cls in ["warrior", "brawler", "rogue", "necromancer", "assassin", "gladiator", "cleric"] else 3.6
	if to.length() < near - 0.55:
		_go(-to if to.length() > 0.1 else Vector2(1, 0.2))
		h.auto_attack = true
		return
	if to.length() > near:
		if M._arg("hands") == "none" or not _hot(p + to.normalized() * 0.6, 0.35):
			var side := Vector2(1.0, -0.25) if to.x < to.y else Vector2(-0.25, 1.0)
			_go(boss.world + side * (near - 0.2) - p if to.length() < 5.0 else to)
		return
	h.auto_attack = true
