## NO BAR OVER THE DEAD (his words, 7 Dec 2026: “Some health bars are persisting after the enemy is dead”): `--only=deadbars
## --shots=<dir> [--cls=<class>]`. Floors played as a plain player plays them (check_autorun.gd's player; WS_DEADBARS_PLAY=0 not),
## and on each a set of deaths made on purpose: ONE COME INTO HIS SIGHT AND STRUCK DOWN AT ONCE (the cause: sent out of his sight,
## brought back beside him, killed as the next frame begins, before its overlay's look; a plain one with its bar up, and one named),
## struck down, burned out, poisoned out, shattered frozen, killed winding up, killed on the run, killed thrown, killed by what burns
## and by a blow after its death, one named, the boss; and the check's own proof, a bar held over a dead one on purpose. All the
## while every monster that has fallen is watched: 0.1 s after its death and a second after, whether anything of what is over its
## head is still on the screen (its bar, its name, the rune it carries, a boss's bar over him), as its overlay last drew it; and the
## screen's own pixels where its bar was, told (NEAR) where a line of a bar's colours is there with nothing of its own drawn (a
## living one's bar crowding it). One line a floor, DEADBARS, and the sum; leftovers pictured (deadbar_*), and each come into sight
## pictured a second after its death whatever is left (into_sight_*). WS_DEADBARS_FLOORS (1,2,3,4,5), WS_AUTORUN_CAP (240).
extends "res://scripts/check_autorun.gd"

const Mon := preload("res://scripts/monster.gd")
## (the bar's own colours, render.ts drawBars: its red, a named one's orange, the dark under them)
const BAR_HUES := [Color("#e03c44"), Color("#ff8a2a"), Color("#3a0a12")]

var w: Watch
var made := 0


## Every monster seen, watched from its fall: {id: {m (weak), at (s, dead seen), kind, how, told_01, told_1}}.
class Watch extends Node:
	var M
	var dir := ""
	var t := 0.0
	var known := {}
	var deaths := 0
	var left: Array = []
	var shots := 0
	var into_shots := 0
	var frame := 0
	## (what killed each, as the check made it: id -> how)
	var how := {}

	func _ready() -> void:
		process_mode = Node.PROCESS_MODE_ALWAYS

	func _process(dt: float) -> void:
		t += dt
		frame += 1
		if M._monsters == null:
			return
		for m in M._monsters.list:
			if is_instance_valid(m) and not known.has(m.get_instance_id()):
				known[m.get_instance_id()] = {"m": weakref(m), "at": -1.0, "kind": m.kind, "t01": false, "t1": false}
		var img: Image = null
		for k in known.keys():
			var e: Dictionary = known[k]
			var m = e["m"].get_ref()
			if m == null or not is_instance_valid(m):
				known.erase(k)
				continue
			if not m.dead:
				continue
			if e["at"] < 0.0:
				e["at"] = t
				deaths += 1
				continue
			var since: float = t - float(e["at"])
			for mark in [["t01", 0.1], ["t1", 1.0]]:
				if e[mark[0]] or since < mark[1]:
					continue
				e[mark[0]] = true
				var drew: Array = shown(m)
				if img == null:
					img = M.get_viewport().get_texture().get_image()
				var px := bar_pixels(m, img, live_boxes())
				# (one that came into sight and fell at once, pictured a second after its death whatever is left: the same spot, before
				# the fix and after it)
				if mark[1] == 1.0 and str(how.get(k, "")).begins_with("into_sight") and into_shots < 6:
					into_shots += 1
					img.save_png(dir + "/into_sight_%d_%s_%s.png" % [into_shots, M.place, m.kind])
				if drew.is_empty() and px >= 12:
					# (a line of the bar's colours where its bar was, but nothing of its own drawn there: a living one's bar crowding it,
					# or his own; told, not counted: what is on the screen of its own is what its overlay last drew)
					print("DEADBARS NEAR %s, %s, %.1f s after its death: nothing of its own drawn, a line of a bar's colours %d long there (another's)" % [m.kind, how.get(k, "in play"), mark[1], px])
				if not drew.is_empty():
					left.append({"id": k, "kind": m.kind, "how": how.get(k, "in play"), "when": mark[1], "drew": drew, "px": px, "boss": m.boss, "elite": m.elite, "rarity": m.rarity})
					print("DEADBARS LEFT %s (%s%s), %s, %.1f s after its death: drawn %s, a line of the bar's colours %d of its pixels long on the screen" % [m.kind, "boss " if m.boss else "", m.rarity, how.get(k, "in play"), mark[1], str(drew), px])
					if shots < 12:
						shots += 1
						img.save_png(dir + "/deadbar_%02d_%s.png" % [shots, m.kind])

	## What of the over-its-head is on the screen now, as its overlay and its own picture last drew it.
	func shown(m) -> Array:
		var out: Array = []
		if not m.is_visible_in_tree():
			return out
		if m._over != null and m._over.drawn and m._over.is_visible_in_tree():
			out.append("over its head")
		if m._bar_drawn:
			out.append("a boss's bar over him")
		return out

	## Where the living have something over their heads now, the screen's pixels (its bar, its name and its rune, and a margin):
	## not counted against the dead.
	func live_boxes() -> Array:
		var out: Array = []
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead and m.is_visible_in_tree() and (m._over.drawn or m._bar_drawn):
				var y := roundf(-m._head() - 5.0 - m._lift / 2.0)
				out.append(m._to_view() * Rect2(-46.0, y - 40.0, 92.0, 50.0))
		# (and his own bar over his head, its edge orange while he burns: hero.gd _draw)
		var hx: Transform2D = M.hero.get_global_transform_with_canvas()
		out.append(hx * Rect2(-30.0, -112.0 - M.hero._lift, 60.0, 16.0))
		return out

	## The longest line of the bar's own colours across the band where its bar is, in its game pixels (a bar is 16, 24 or 34 of
	## them across, its dark red under all of it; a spark or a drop of blood is a few): none counted where a living one's
	## over-its-head is.
	func bar_pixels(m, img: Image, live: Array) -> int:
		if m._over == null or not m.is_visible_in_tree():
			return 0
		var vr: Rect2 = M.get_viewport().get_visible_rect()
		var k := Vector2(img.get_width() / vr.size.x, img.get_height() / vr.size.y)
		var y := roundf(-m._head() - 5.0 - m._lift / 2.0)
		var r: Rect2 = m._to_view() * Rect2(-20.0, y - 1.0, 40.0, 4.0)
		var per: float = maxf(0.01, r.size.x / 40.0 * k.x)
		var best := 0
		for py in range(int(r.position.y * k.y), int(r.end.y * k.y) + 1):
			var run := 0
			for px in range(int(r.position.x * k.x), int(r.end.x * k.x) + 1):
				var hit := false
				if px >= 0 and py >= 0 and px < img.get_width() and py < img.get_height():
					var at := Vector2(px / k.x, py / k.y)
					if not live.any(func(b): return b.has_point(at)):
						var c := img.get_pixel(px, py)
						for hue in BAR_HUES:
							if absf(c.r - hue.r) < 0.03 and absf(c.g - hue.g) < 0.03 and absf(c.b - hue.b) < 0.03:
								hit = true
								break
				run = run + 1 if hit else 0
				best = maxi(best, run)
		return int(floorf(best / per))


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	w = Watch.new()
	w.M = M
	w.dir = dir
	M.add_child(w)
	var k := float(OS.get_environment("WS_AUTORUN_LIFE")) if OS.has_environment("WS_AUTORUN_LIFE") else 0.2
	var floors: Array = (OS.get_environment("WS_DEADBARS_FLOORS") if OS.has_environment("WS_DEADBARS_FLOORS") else "1,2,3,4,5").split(",")
	var play := OS.get_environment("WS_DEADBARS_PLAY") != "0"
	var sum := 0
	fs_first = "floor" + str(floors[0])
	for fs in floors:
		var f := int(fs)
		if not M.has_floor(f):
			continue
		if M.place != "floor%d" % f:
			await M.go_to("floor%d" % f, "down" if f > 1 else "stairs")
		await M._wait(2.0)
		var d0: int = w.deaths
		var l0: int = w.left.size()
		await _made_deaths()
		if play:
			CAP = float(OS.get_environment("WS_AUTORUN_CAP")) if OS.has_environment("WS_AUTORUN_CAP") else 240.0
			await _play(f, k)
		await M._wait(1.2)
		var tests: Array = w.left.slice(l0).filter(func(e): return e["how"] == "selftest")
		if f == int(floors[0]):
			_line(tests.size() == 2 and tests.all(func(e): return not (e["drew"] as Array).is_empty() and int(e["px"]) >= 12), "the check's own proof, a bar left over a dead one on purpose: seen %d times of 2 (%s)" % [tests.size(), str(tests.map(func(e): return [e["drew"], e["px"]]))])
		var ids := {}
		for e in w.left.slice(l0):
			if e["how"] != "selftest":
				ids[e["id"]] = true
		var n_left: int = ids.size()
		sum += n_left
		_line(n_left == 0, "floor %d: %d deaths watched, %d with something of theirs left over their heads" % [f, w.deaths - d0, n_left])
	var kinds := {}
	var counted := {}
	for e in w.left:
		if e["how"] == "selftest" or counted.has(e["id"]):
			continue
		counted[e["id"]] = true
		var key := "%s (%s)" % [e["kind"], e["how"]]
		kinds[key] = int(kinds.get(key, 0)) + 1
	print("DEADBARS leftovers by kind and death: %s" % str(kinds))
	print("DEADBARS: %d checks, %d wrong%s; %d deaths watched, %d leftovers" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad), w.deaths, sum])


var n := 0
var bad: Array = []
var fs_first := ""


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("DEADBARS %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


## The deaths made on purpose, each on a monster in his sight near him, woken and struck first so its bar is up.
func _made_deaths() -> void:
	h.unhurt = true
	var ways := ["selftest", "into_sight", "into_sight", "into_sight", "into_sight_named", "into_sight_named", "struck", "burned", "poisoned", "shattered", "winding", "running", "thrown", "dot_struck", "twice", "named", "boss"]
	var spot := 0
	for way in ways:
		if way == "selftest" and fs_first != M.place:
			continue
		var m = _pick(way)
		if m == null:
			continue
		var id: int = m.get_instance_id()
		w.how[id] = way
		# (set before him, in his sight, awake and struck so that its bar is up)
		if way != "boss":
			spot += 1
			m.world = M.loot.floor_near(h.world + Vector2(3.0, 0.0).rotated(spot * TAU / 5.0))
		if m.state == "sleep":
			M._monsters.wake(m)
		m.damage(1.0)
		await M._wait(0.3)
		if not is_instance_valid(m) or m.dead:
			continue
		match way:
			"selftest":
				# (the check's own proof: its overlay held from drawing again, so that what was over its head is left on the screen)
				m._over.set_process(false)
				m.damage(m.life + m.shield + 1.0, "phys", false, false, [], false, false, 0)
				await M._wait(1.4)
				if is_instance_valid(m):
					m._over.set_process(true)
				continue
			"into_sight", "into_sight_named":
				# (it comes into his sight, and falls before the next frame's turn of what is over its head: sent off out of his
				# sight until it is hidden, brought back beside him, and struck down as the next frame begins, before anything of it
				# has been stepped; the hero's own blows land so, his node before theirs)
				var far = _out_of_sight()
				if far == null:
					continue
				var back: Vector2 = m.world
				m.world = far
				m._place()
				await _until(func(): return not is_instance_valid(m) or not m.visible, 1.0)
				await M.get_tree().process_frame
				await M.get_tree().process_frame
				if not is_instance_valid(m) or m.dead:
					continue
				# (hurt already, so that its bar is up: monster.gd RED_BARS; before that, a while after a blow)
				m._bar = 4.0
				m.life = maxf(1.0, m.max_life * 0.5)
				m.world = back
				m._place()
				# (its sight comes back after its overlay's turn this frame; drawn over it as it is shown again)
				await _until(func(): return not is_instance_valid(m) or m.visible, 1.0)
				if is_instance_valid(m) and not m.dead:
					m.damage(m.life + m.shield + 1.0, "phys", false, false, [], false, false, 0)
			"struck", "named", "boss":
				m.damage(m.life + m.shield + 1.0, "phys", false, false, [], false, false, 0)
			"burned":
				m.life = 1.0
				m.burn_t = 3.0
				m.burn_dps = 50.0
			"poisoned":
				m.life = 1.0
				m.damage(5.0, "poison", false, false, [], true)
			"shattered":
				m.frozen_t = 1.0
				m.damage(m.life + m.shield + 1.0, "frost", false, false, [], false, false, 0)
			"winding":
				await _until(func(): return not is_instance_valid(m) or m.state == "windup", 4.0)
				if is_instance_valid(m) and not m.dead:
					m.damage(m.life + m.shield + 1.0, "phys", false, false, [], false, false, 0)
			"running":
				await _until(func(): return not is_instance_valid(m) or m.state in ["chase", "charge"], 2.0)
				if is_instance_valid(m) and not m.dead:
					m.damage(m.life + m.shield + 1.0, "phys", false, false, [], false, false, 0)
			"thrown":
				m.damage(m.life * 0.5, "phys")
				m.thrown = {"vx": 6.0, "vy": 0.0, "t": 0.4}
				await M._wait(0.05)
				if is_instance_valid(m) and not m.dead:
					m.damage(m.life + m.shield + 1.0, "phys", false, false, [], false, false, 0)
			"dot_struck":
				m.damage(m.life + m.shield + 1.0, "fire", false, false, [], false, true)
			"twice":
				m.damage(m.life + m.shield + 1.0, "phys", false, false, [], false, false, 0)
				m.damage(5.0, "phys", false, false, [], false, false, 0)
		await M._wait(1.4)


func _until(cond: Callable, secs: float) -> void:
	var t := 0.0
	while t < secs and not cond.call():
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


## A spot on open floor out of his sight, 14 to 26 tiles off.
func _out_of_sight():
	var S = M.sight
	if S == null:
		return null
	for k in 200:
		var q: Vector2 = h.world + Vector2(randf_range(14.0, 26.0), 0.0).rotated(randf() * TAU)
		var tx := floori(q.x)
		var ty := floori(q.y)
		if tx < 0 or ty < 0 or tx >= M.map.w or ty >= M.map.h or not M.map.walkable(tx, ty):
			continue
		if S.visible_now[ty * M.map.w + tx] == 0:
			return Vector2(tx + 0.5, ty + 0.5)
	return null


## A living monster for a way of dying: a plain one for most; one named (an elite or of a blue pack) for "named"; the boss for "boss".
func _pick(way: String):
	var best = null
	for m in M._monsters.list:
		if not is_instance_valid(m) or m.dead or m.state == "rise" or m.waits or m.chained == 1 or m.held_in or w.how.has(m.get_instance_id()):
			continue
		if way == "boss":
			if m.boss:
				return m
			continue
		if m.boss:
			continue
		var want_named: bool = way in ["named", "into_sight_named"]
		if want_named and not m.named():
			continue
		if not want_named and m.named():
			continue
		if best == null or m.world.distance_to(h.world) < best.world.distance_to(h.world):
			best = m
	return best
