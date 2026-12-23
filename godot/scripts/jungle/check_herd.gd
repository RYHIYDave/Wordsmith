## THE WALKING HERD PLAYED AND MEASURED (`--only=herd --place=herd --herd=1 --shots=<dir>`): from end to end by a player who is told nothing but
## what is on the screen: he goes to the ledge, waits for the backs to touch, crosses, fights what comes.
##   `--way=short|long` which way he takes at the forks; `--player=late` one who waits badly (he comes to the ledge as it closes, dawdles, turns
##   back once); `--from=N --to=N` only those backs; `--secs=`; `--cls=`; `--stills=3,9.5` (herd_<n>.png); `--seed=`; `--calm=1` nobody there.
##   `--player=good` one who fights well: he steps out of what he sees coming, whirls in a crowd, leaps in, drinks.
##   `--do=folkstill|folkposes|folkfilm`: who lives there, shown (check_folk.gd).
##   `--do=carry`: every hero with every move on a back that then goes away: is anything left hanging where it was?
## Headless it plays without pictures, faster than life. `HERD DONE` is its last word.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Save := preload("res://scripts/save.gd")
const Ink := preload("res://scripts/jungle/herd_ink.gd")

var h
var W
var M
var slip := 0.0
var jump := 0.0
var stood := 0
var waits: Array = []
var late := false
var good := false
var short := true


func run(main, _hero, dir: String) -> void:
	M = main
	if main.louse == null or not main.louse.has_method("people"):
		print("HERD WRONG: the switch is off (--herd=1 --place=herd)")
		return
	seed(int(main._arg("seed")) if main._arg("seed") != "" else 3)
	var cls: String = main._arg("cls") if main._arg("cls") != "" else "warrior"
	if main._arg("do") == "leap":
		await _leap(cls)
		return
	if main._arg("do").begins_with("folk"):
		await load("res://scripts/jungle/check_folk.gd").new().run(self, main._arg("do"), cls, dir)
		return
	if main._arg("do") == "carry":
		await _carry(cls)
		return
	await _enter(cls)
	short = main._arg("way") != "long"
	late = main._arg("player") == "late"
	good = main._arg("player") == "good"
	var first := int(main._arg("from")) if main._arg("from") != "" else 0
	var last := int(main._arg("to")) if main._arg("to") != "" else 9
	# (for a film's cut: the place's name come and gone first; `--clear=1`: the back he begins on fought through already)
	if main._arg("pre") != "":
		await main._wait(float(main._arg("pre")))
	if main._arg("clear") == "1":
		for m in W._folk.duplicate():
			if m.get_meta("b") == first:
				W._waiting.erase(m)
				W._folk.erase(m)
				main._monsters.list.erase(m)
				m.queue_free()
	if first > 0:
		put_on(first)
	if main._arg("calm") == "1":
		for m in W._folk:
			if is_instance_valid(m):
				m.queue_free()
		W._waiting.clear()
		W._folk.clear()
		main._monsters.list.clear()
	for i in 20:
		await main.get_tree().process_frame
	var secs := float(main._arg("secs")) if main._arg("secs") != "" else 900.0
	var at: Array = Array(main._arg("stills").split(",", false)).map(func(q): return float(q))
	var t := 0.0
	var n := 0
	var lost := 0.0
	var saved := 0
	var life: float = h.life
	var worst := 0.0
	var sum := 0.0
	var frames := 0
	var calls := 0
	var came := 0.0
	var was_on: int = W.on
	var here := 0.0
	var had := _left()
	_all = had
	var halted := 0
	var clock_was := -1.0
	print("HERD FROM %d" % Engine.get_process_frames())
	h.blow_log = []
	while t < secs and not W.done:
		var a := Time.get_ticks_usec()
		_play()
		await main.get_tree().process_frame
		await _frame()
		_measure()
		var ms := (Time.get_ticks_usec() - a) / 1000.0
		if t > 1.0:
			worst = maxf(worst, ms)
			sum += ms
			frames += 1
			calls = maxi(calls, int(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)))
		t += 1.0 / 30.0
		# (a page of the bag that opened of itself: closed again, as anyone would)
		if main._inv != null and main._inv.visible:
			main._inv.toggle()
		# (does the game itself still go on?)
		if h._clock == clock_was:
			halted += 1
			if halted == 20:
				print("HERD HALT %.1f: tree paused %s, hero's process %s mode %d, inside %s, floor's clock %.2f, over it all: %s" % [t, main.get_tree().paused, h.is_processing(), h.process_mode, h.is_inside_tree(), W.t, main.get_children().filter(func(c): return c is CanvasLayer).map(func(c): return [c.name, c.layer, c.get_children().map(func(q): return str(q.get_script().resource_path.get_file()) if q.get_script() != null else q.get_class())])])
		else:
			halted = 0
		clock_was = h._clock
		lost += maxf(0.0, life - h.life)
		if h.life < h.max_life * 0.12:
			h.life = h.max_life
			saved += 1
			print("HERD   %.1f made whole on %s" % [t, W.P["backs"][W.on]["id"]])
		life = h.life
		if W.on != was_on:
			print("HERD   %.1f from %s to %s after %.1f s; %d of them down there; %.1f awake; held %.1f MB" % [t, W.P["backs"][was_on]["id"], W.P["backs"][W.on]["id"], t - came, had - _left(), W.awake(), Ink.held() / 1e6])
			was_on = W.on
			came = t
			had = _left()
			if W.on > last:
				break
		if int(roundf(t * 30)) % int(main._arg("tell") if main._arg("tell") != "" else "900") == 0:
			print("HERD   . %.0f s on %s, at %s, %.1f awake, %d still to come, life %.0f, %s" % [t, W.P["backs"][W.on]["id"], W.on_back(W.on, h.world).snappedf(0.1), W.awake(), W._waiting.size(), h.life, _doing])
		if n < at.size() and t >= at[n]:
			await RenderingServer.frame_post_draw
			main.get_viewport().get_texture().get_image().save_png("%s/herd_%d.png" % [dir, n])
			n += 1
	# (the end reached, and the mouth there: a moment before it)
	if W.done and main.Louse.LOUSE_PROOF:
		var P: Array = [W.crossings, W.cargo]
		print("HERD END: %s" % main.place)
		for i in 170:
			await main.get_tree().process_frame
			await _frame()
		print("HERD DONE: at %s after %d crossings" % [main.place, P[0]])
		return
	waits.sort()
	print("HERD WAITS at a ledge: %d, the longest %.1f s, in the middle %.1f s" % [waits.size(), waits[-1] if not waits.is_empty() else 0.0, waits[waits.size() / 2] if not waits.is_empty() else 0.0])
	print("HERD SLIP: a sleeping monster against its back %.2f dots at most (%d frames); the ground at a crossing jumped %.2f dots; near him, awake and not seen: %d %s" % [slip, stood, jump, unseen, whys])
	print("HERD COST: %.1f ms a frame, the longest %.0f; %d draw calls at most; %.1f MB of pictures at most" % [sum / maxi(1, frames), worst, calls, Ink.most / 1e6])
	var pr := []
	for k in W.prof:
		pr.append("%s %.2f" % [k, W.prof[k] / 1000.0 / maxi(1, frames)])
	print("HERD TIME, ms a frame: ", ", ".join(pr), "; cells ", W.cargo._cells.size(), " hot ", W.cargo._hot.size(), "; process ", Performance.get_monitor(Performance.TIME_PROCESS) * 1000.0)
	print("HERD HOT: ", W.cargo._hot.filter(func(q): return q[0] != null and is_instance_valid(q[0])).map(func(q): return [q[2], q[0].get(q[1]).size() if not q[0].get(q[1]) is Vector2 else 0]), " mon ", W.cargo._mon_keys)
	# (whose blows reached him, how hard the hardest was, how many he dodged)
	var by := {}
	for b in h.blow_log:
		var k: String = str(b["by"].kind).trim_prefix("herd_") if b.get("by") != null and is_instance_valid(b["by"]) else "?"
		var q: Array = by.get(k, [0, 0, 0.0, 0.0])
		q[0] += 1
		q[1] += 1 if b.get("dodged", false) or b.get("blocked", false) else 0
		q[2] += (float(b.get("dmg", 0.0)) + float(b.get("barrier", 0.0)))
		q[3] = maxf(q[3], (float(b.get("dmg", 0.0)) + float(b.get("barrier", 0.0))))
		by[k] = q
	print("HERD BLOWS at him: %d; by whom [all, dodged, harm with what his barrier took, the hardest]: %s; barrier %.0f" % [h.blow_log.size(), by, h.max_barrier if h.get("max_barrier") != null else -1.0])
	print("HERD DONE: %s, %s way, %s player: %.0f s; %s; %d crossings; %d down, %d stand; he lost %.0f of %d, made whole %d times, netted %d" % [cls, "short" if short else "long", "late" if late else "good" if good else "plain", t, "the end reached" if W.done else "stopped on " + str(W.P["backs"][W.on]["id"]), W.crossings, _all - _left(), _left(), lost, h.max_life, saved, W.netted])


func _enter(cls: String) -> void:
	M.set_class(cls, true)
	Save.restore_run(M, M.trial_run(cls, int(M.Jungle.PLACES["herd"]["hero"])))
	M.loot.derive()
	await M.go_to("herd", "start")
	h = M.hero
	W = M.louse
	M.loot.taught = true
	M.loot.meld_taught = true
	M.loot.points = 0
	M.loot.derive()
	h.life = h.max_life
	h.walked = 9999.0
	h.unhurt = false
	if M._touch != null:
		M._touch.set_process(false)


## Set down on back `i`, the herd on its way.
func put_on(i: int) -> void:
	W.left = true
	W.gait = 1.0
	W.gone = 900.0
	W.on = i
	W._move()
	var g: Dictionary = W.P["backs"][i]["near"][0]
	h.world = W.now_at(i, float(g["f"]), 3.0)
	if M._arg("at") != "":
		var q: PackedStringArray = M._arg("at").split(",")
		h.world = W.now_at(i, float(q[0]), float(q[1]))
	if M._arg("u") != "":
		W.u = float(M._arg("u"))
	W._hz.clear()
	Ink.set_light(W.row(i))
	W._mist(0.0)
	Ink.colour(true)


func _left() -> int:
	return W._folk.filter(func(m): return is_instance_valid(m) and not m.dead).size()


## (`--frames=<dir>`: every frame at the phone's own size, for a film; its sound from `--write-movie` beside it)
var _shot := 0
func _frame() -> void:
	if M._arg("frames") == "":
		return
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_jpg("%s/f_%05d.jpg" % [M._arg("frames"), _shot], 0.94)
	_shot += 1


var _all := 0
var _seen := {}
var _cross_was := 0

## Awake on his back, near him, and not to be seen: a monster nobody could fight fairly.
var unseen := 0
var whys := {}
func _measure() -> void:
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m.state != "sleep" and not W._climb.has(m) and m.world.distance_to(h.world) < 6.0 and not W._waiting.has(m):
			var why := "hidden" if not m.visible else "no picture" if m.h2.node == null or m.h2._pic.is_empty() else "faint" if m.h2.seen < 0.3 else ""
			if why != "":
				whys[m.kind + " " + why + " " + str(m.get_meta("row_hidden", false))] = int(whys.get(m.kind + " " + why + " " + str(m.get_meta("row_hidden", false)), 0)) + 1
				unseen += 1
	for m in M._monsters.list:
		if not is_instance_valid(m) or m.dead or not m.has_meta("set") or m.state != "sleep":
			continue
		var i: int = m.get_meta("b", -1)
		if i < 0 or not W._near(i):
			continue
		var p: Vector2 = m.position - (W._layers[i]["body"] as Node2D).position
		var was = _seen.get(m)
		if was != null and was[0] == i:
			slip = maxf(slip, (p - was[1]).length())
			stood += 1
		_seen[m] = [i, p]
	if W.crossings != _cross_was:
		_cross_was = W.crossings
		jump = maxf(jump, ((W._layers[W.on]["body"] as Node2D).position - Vector2(W._home[W.on])).length())


# --- the player ---

var _way := PackedInt32Array()
var _way_to := Vector2.INF
var _way_t := 0
var _over := -1
var _at_ledge := -1.0
var _dawdle := 0.0
var _doing := ""
var _stuck := 0.0
var _was_at := Vector2.ZERO
var _chest := false

func _go(to: Vector2, near := 0.4) -> bool:
	if to.distance_to(h.world) < near:
		h.auto_dir = Vector2.ZERO
		return true
	var d: Vector2 = to - h.world
	_way_t -= 1
	if _way_to.distance_to(to) > 0.6 or _way_t <= 0:
		_way = M._monsters.flow_to(to)
		_way_to = to
		_way_t = 45
	if d.length() > 1.4:
		var q: Vector2 = M._monsters.flow_dir(h.world, _way)
		if q != Vector2.ZERO:
			d = q
	# (held fast against something: along it)
	if h.world.distance_to(_was_at) < 0.012:
		_stuck += 1.0
	else:
		_stuck = maxf(0.0, _stuck - 0.5)
	_was_at = h.world
	if _stuck > 12.0:
		d = d.rotated(1.3 * sin(W.t * 3.0))
	h.auto_dir = Iso.to_screen(d.x, d.y).normalized()
	return false


## What a good hand sees coming, and where it goes: [the way out, how sudden], or nothing.
func _sees() -> Array:
	for m in M._monsters.list:
		if not is_instance_valid(m) or m.dead or m.h2 == null or m.h2.act == "":
			continue
		var f = m.h2
		var d: Vector2 = h.world - m.world
		var a := d.normalized()
		var s: float = 1.0 if f.way.orthogonal().dot(d) >= 0.0 else -1.0
		match [f.kind, f.act]:
			["herder", "goad"]:
				if f.at > 0.3 and f.at < f.LANDS and d.length() < 3.1:
					return [(f.way.orthogonal() * s + a * 0.3).normalized(), f.at > 0.5]
			["crab", "strike"]:
				if f.at > 0.1 and f.at < f.FALLS and d.length() < 2.0:
					return [a, false]
			["hornet", "wind"]:
				if f.at > f.LOCK and d.length() < 4.6:
					return [f.line.orthogonal() * s, true]
			["calf", "sign"], ["calf", "charge"]:
				if (f.act == "charge" or f.at > 0.5) and absf(d.dot(f.line.orthogonal())) < 1.8 and d.dot(f.line) > -1.0:
					return [f.line.orthogonal() * s, f.act == "charge"]
	return []


var _again := 0.0

func _play() -> void:
	h.auto_dir = Vector2.ZERO
	h.auto_whirl = false
	_again -= 1.0 / 30.0
	if good and _over < 0:
		if h.life < h.max_life * 0.4 and M.loot.potions > 0 and _again <= 0.0:
			_again = 1.5
			M.loot.drink()
		var out := _sees()
		if not out.is_empty():
			var w: Vector2 = out[0]
			if not W.holds(W.on, h.world + w * 1.6, 0.3):
				w = -w
			h.auto_dir = Iso.to_screen(w.x, w.y).normalized()
			if out[1]:
				h.auto_roll = h.world + w * 2.6
			return
		var near := 0
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead and not W._waiting.has(m) and m.state != "sleep" and m.world.distance_to(h.world) < 1.9:
				near += 1
		if near >= 3 and h.mana > 12.0:
			h.auto_whirl = true
	var i: int = W.on
	var foe = null
	var best := 4.6
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and not m.h2.get("beaten") and not W._waiting.has(m) and not W._climb.has(m) and m.get_meta("b", -1) == i and (m.state != "sleep" or m.world.distance_to(h.world) < 7.0):
			var d: float = m.world.distance_to(h.world) - (3.0 if m.state != "sleep" else 0.0)
			if d < best:
				foe = m
				best = d
	# (once he goes over he goes over)
	if _over >= 0:
		_doing = "over"
		var e: Array = W.P["ways"][_over]
		var g: Dictionary = W.P["backs"][e[2]]["near"][e[3]]
		if (W.on == e[2] and absf(W.on_back(e[2], h.world).y) < absf(g["end"]) - 2.6) or (W.on != e[2] and not W.touching(_over)):
			_over = -1
		else:
			for m in M._monsters.list:
				if is_instance_valid(m) and not m.dead and not W._waiting.has(m) and m.world.distance_to(h.world) < 1.3:
					h.face = (m.world - h.world).normalized()
					h.auto_attack = true
			var to: Vector2 = W.now_at(e[2], float(g["f"]), absf(g["end"]) - 3.2) - h.world
			h.auto_dir = Iso.to_screen(to.x, to.y).normalized()
			return
	if foe != null:
		_doing = "fights %s" % foe.kind
		_at_ledge = -1.0
		var d: Vector2 = foe.world - h.world
		h.face = d.normalized()
		if d.length() > 1.5 + foe.r:
			_go(foe.world, 1.2)
		else:
			h.auto_attack = true
		return
	if i == 9:
		_doing = "to its neck"
		_go(W.now_at(9, 17.0 if W.on_back(9, h.world).x < 16.4 else 23.2, 0.4))
		return
	# (the long way has its chest)
	if (i == 4 or i == 8) and not _chest:
		for c in W._chests:
			var w := Vector2(c[0]["x"], c[0]["y"])
			if c[4] == i and int(c[0]["state"]) == 0:
				_doing = "to the chest"
				_go(w, 1.0)
				return
	var side := 0
	if W.P["backs"][i]["far"].size() > 1:
		side = 0 if short else 1
	var way: int = W._edge_at["%d far %d" % [i, side]]
	var L: Dictionary = W.P["backs"][i]["far"][side]
	var stand: Vector2 = W.now_at(i, L["f"], float(L["end"]) + 0.95)
	_dawdle = maxf(0.0, _dawdle - 1.0 / 30.0)
	if late and i > 0 and _at_ledge < 0.0 and h.world.distance_to(stand) < 5.0:
		# (he hangs about in the middle till it is touching, and only then sets out; and now and then looks the other way)
		_doing = "hangs about"
		if W.way_at(way, W.u)["what"] != "touch" or W.way_at(way, W.u)["k"] < 0.45:
			return
	_doing = "to the ledge"
	if _go(stand, 0.45):
		if _at_ledge < 0.0:
			_at_ledge = W.u
			_dawdle = 1.5 if late and randf() < 0.5 else 0.0
		_doing = "waits"
		if W.touching(way) and _dawdle <= 0.0 and i > 0 or i == 0:
			waits.append(W.u - _at_ledge)
			_at_ledge = -1.0
			_over = way


# --- what is carried ---

## Hero `cls` on the third back does every move he has, toward the far ledge and round him; then the back he did them on is left behind and
## goes away. Everything that lies on it must go with it; whatever holds a place on the floor and was not moved is named.
func _carry(cls: String) -> void:
	await _enter(cls)
	put_on(2)
	for m in W._folk:
		if is_instance_valid(m) and m.get_meta("b", -1) != 2:
			M._monsters.list.erase(m)
			m.queue_free()
	W._waiting.clear()
	h.max_life = 99999
	h.life = 99999
	h.world = W.now_at(2, 3.0, 1.6)
	var kinds := {}
	for k in 420:
		await M.get_tree().process_frame
		h.life = h.max_life
		match k % 60:
			5, 15, 25:
				h.auto_attack = true
			30:
				h.auto_whirl = true
			50:
				h.auto_whirl = false
				h.auto_lunge = W.now_at(2, 6.0 if (k / 60) % 2 == 0 else -6.0, 1.0)
	h.auto_whirl = false
	# (what lies there now, where it lies on its back's picture; then the back is moved from under his feet: he is on the next)
	W.cargo.find()
	for k in 14:
		await M.get_tree().process_frame
	h.world = W.now_at(4, 2.0, 0.0)
	W.on = 4
	W._move()
	W.cargo.told.clear()
	var before := _places()
	var o0: Vector2 = W.off_w[2]
	W.u = 1.0
	while W.way_at(3, W.u)["g"] > 0.0:
		W.u += 0.05
	W._process(0.0)
	before = _places()
	o0 = W.off_w[2]
	var u0: float = W.u
	var far := 0.0
	for k in 75:
		W.u = u0 + k * 0.05
		h.world = W.now_at(4, 2.0, 0.0)
		await M.get_tree().process_frame
		far = maxf(far, (W.off_w[2] - o0).length())
	var d: Vector2 = W.off_w[2] - o0
	var after := _places()
	var good := 0
	var seen_n := 0
	var bad := {}
	for k in before:
		if not after.has(k):
			continue
		for i in mini(before[k].size(), after[k].size()):
			var a: Vector2 = before[k][i]
			var b: Vector2 = after[k][i]
			# (only what lay on that back)
			if not W.holds(2, a - o0 + W.off_w[2], 0.0, false):
				continue
			seen_n += 1
			if (b - a - d).length() < 0.05:
				good += 1
			elif (b - a).length() < 0.01 and d.length() > 0.2:
				bad[k] = int(bad.get(k, 0)) + 1
			kinds[k.get_slice("#", 0)] = true
	print("HERDCARRY %s: the back moved %.2f tiles; of %d places on it %d went with it to the dot, %d stayed behind %s; carried: %s" % [cls, far, seen_n, good, bad.values().reduce(func(p, q): return p + q, 0), bad, W.cargo.told.keys()])
	print("HERDCARRY DONE %s" % cls)


## Every place on the floor that anything keeps, by the name of what keeps it.
func _places() -> Dictionary:
	var out := {}
	for e in W.cargo._objs:
		if not is_instance_valid(e["o"]) or e["n"] == "hero":
			continue
		for v in e["vars"]:
			var x = e["o"].get(v[0])
			var got: Array = []
			_gather(x, got, 0)
			if not got.is_empty():
				out[e["n"] + "." + v[0]] = got
	return out


func _gather(x, out: Array, deep: int) -> void:
	if deep > 3 or (typeof(x) == TYPE_OBJECT and not is_instance_valid(x)):
		return
	if W.cargo._place(x):
		out.append(x)
	elif x is Array:
		for a in x:
			_gather(a, out, deep + 1)
	elif x is Dictionary:
		for f in W.cargo.FLIES:
			if x.has(f):
				return
		for q in W.cargo.PAIRS:
			if x.has(q[0]) and x.has(q[1]) and W.cargo._pair(x, q):
				out.append(Vector2(x[q[0]], x[q[1]]))
		for k in x:
			if not (k is String and k == "_wo"):
				_gather(x[k], out, deep + 1)
	elif x is Object and is_instance_valid(x) and not W.cargo._mob(x) and W.cargo._place(x.get("world")):
		out.append(x.get("world"))


## Hero `cls` at the ledge, the gap open: his swipe and his roll at the far back, over and over, as it opens and as it shuts. He may cross only
## while the two touch, and must always stand on something.
func _leap(cls: String) -> void:
	await _enter(cls)
	put_on(1)
	for m in W._folk:
		if is_instance_valid(m):
			m.queue_free()
	W._waiting.clear()
	W._folk.clear()
	M._monsters.list.clear()
	h.max_life = 99999
	var g: Dictionary = W.P["backs"][1]["far"][0]
	var tries := 0
	var over := 0
	var wrong := 0
	var air := 0
	for k in 900:
		h.life = h.max_life
		if W.on != 1:
			over += 1
			W.on = 1
			W._move()
			h.world = W.now_at(1, float(g["f"]), float(g["end"]) + 0.9)
			h._act = ""
		if k % 45 == 0:
			h.world = W.now_at(1, float(g["f"]), float(g["end"]) + 0.9)
			tries += 1
			var to: Vector2 = W.now_at(1, float(g["f"]), float(g["end"]) - 6.0)
			h.mana = h.max_mana
			h._lunge_cd = 0.0
			if tries % 2 == 0:
				h.auto_roll = to
			h.auto_lunge = to
		var open: bool = not W.touching(1)
		var was: int = W.on
		await M.get_tree().process_frame
		if W.on != was and open and not W.touching(1):
			wrong += 1
		if not W.map.fits(h.world.x, h.world.y, 0.2):
			air += 1
			if air % 40 == 1:
				print("HERDLEAP off at ", W.on_back(1, h.world), " act ", h._act, " touching ", W.touching(1), " gap ", W.gaps[1], " on ", W.on, " back2 ", W.on_back(2, h.world))
	print("HERDLEAP DONE %s: %d leaps at the next back; over while they touched %d times, over an open gap %d; %d of 900 frames off every back; the net %d times" % [cls, tries, over, wrong, air, W.netted])
