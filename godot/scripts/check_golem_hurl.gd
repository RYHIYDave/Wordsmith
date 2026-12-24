## THE OSSUARY GOLEM'S SKELETON HURL, CHECKED (--only=picked --kind=golem --hurl=1 --floor=4 --placesanew=all; act1/golem_hurl.gd): off, he is as he was; on,
## how often it strikes in twenty throws, from 3 to 9 tiles, four heroes: one who stands, one who runs on straight, a middling one (half a second after the
## mark is down he sees it and runs out of it any way but back through it, and stops at its edge), a quick one (0.2 s, the shortest way, and well clear); these two stand in ten of them and run in ten; each of its bones strikes once at most; the mark goes if he falls
## before he lets go; what is in the air comes down though he falls; nothing of it is left after.
extends RefCounted

const Dead2 := preload("res://scripts/act1/dead2.gd")
const GH := preload("res://scripts/act1/golem_hurl.gd")
const Iso := preload("res://scripts/iso.gd")
var C
var M
var h
var wrong := 0
var home := Vector2.ZERO


func _line(ok: bool, what: String) -> void:
	if not ok:
		wrong += 1
	print("%s%s" % ["  ok  " if ok else "  NO  ", what])


func _marks() -> Array:
	return M._monsters.perils.list.filter(func(p): return str(p.get("a1", "")) == "golem:hurl")


func _golem(at: Vector2, id: int):
	var m = C.one("golem", at, (h.world - at).normalized(), "chase", id)
	m.held_in = true
	m.set_meta("row_out", true)
	m._cd = 99.0
	return m


func _hurl(m) -> void:
	m.held_in = false
	m._move_cd = [0.0, 0.0]
	m._start(1, h, m.world.distance_to(h.world))


func run() -> void:
	seed(4)
	h.unhurt = false
	h.max_life = 100000.0
	h.life = 100000.0
	home = C._wide()
	h.world = home
	h._place()
	Dead2.DEAD_ANEW = true
	# (each hero in a run of his own: --hurl=stands, straight, middling, quick; the rest: --hurl=1)
	var who: String = {"stands": "stands", "straight": "runs on straight", "middling": "middling", "quick": "quick"}.get(M._arg("hurl"), "")
	if who != "":
		GH.GOLEM_HURL = true
		await _twenty(who)
		print("GOLEM HURL: %d wrong" % wrong)
		return
	GH.GOLEM_HURL = false
	var off = _golem(home + Vector2(4, 0), 1)
	_line(off._moves.is_empty(), "the switch off: one blow, no list of moves")
	GH.GOLEM_HURL = true
	Dead2.DEAD_ANEW = false
	var old = _golem(home + Vector2(4, 0), 2)
	_line(old._moves.is_empty(), "the switch on, his old pictures: as he was")
	Dead2.DEAD_ANEW = true
	var on = _golem(home + Vector2(4, 0), 3)
	_line(on._moves.map(func(q): return q["id"]) == ["swing", "hurl"], "the switch on: his swing and his hurl")
	C.clear()
	GH.GOLEM_HURL = false
	var a := await _swing()
	GH.GOLEM_HURL = true
	var b := await _swing()
	_line(a == b, "his swing the same, off: %s; on: %s" % [a, b])
	await _rest()
	Dead2.DEAD_ANEW = false
	GH.GOLEM_HURL = false
	print("GOLEM HURL: %d wrong" % wrong)


## (his swing: when it lands, when it is over, what it does to a hero who stands before him)
func _swing() -> String:
	h.world = home
	seed(9)
	var m = _golem(home + Vector2(1.5, 0), 5)
	m.held_in = false
	m._cd = 0.0
	m._move_cd = [0.0, 99.0] if not m._moves.is_empty() else []
	var t := 0.0
	var began := -1.0
	var lands := -1.0
	var was: float = h.life
	while t < 3.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if began < 0.0 and m.state == "windup":
			began = t
		if lands < 0.0 and m.state == "recover":
			lands = t
		if lands > 0.0 and m.state == "chase":
			break
	var s := "lands %.2f s in, over %.2f, waits %s, harm between %.0f and %.0f: %s" % [lands - began, t - began, "2.2 to 2.9 s" if m._cd > 1.8 and m._cd < 2.95 else "%.2f" % m._cd, m.dmg_min, m.dmg_max, h.life < was]
	C.clear()
	return s


func _go(w: Vector2) -> void:
	var d := Iso.to_screen(w.x, w.y).normalized() if w != Vector2.ZERO else Vector2.ZERO
	var t = M._touch
	if t != null and t.on:
		t.stick["active"] = d != Vector2.ZERO
		t.stick["ox"] = 88.0
		t.stick["oy"] = 226.0
		t.stick["dx"] = d.x * 40.0
		t.stick["dy"] = d.y * 40.0
	h.auto_dir = d


func _open(at: Vector2) -> bool:
	return M._monsters.perils._kb_open(at) and M._monsters.clear(at.x, at.y, 0.4)


func _twenty(who: String) -> void:
	var burst := 0
	var bones := 0
	var most := 0
	var whole := 0
	var ran := 0.0
	var hurt := 0.0
	for n in 20:
		C.clear()
		M._monsters.perils.list.clear()
		h.world = home
		h._place()
		# (from all round him, where the floor is open between them)
		var from := Vector2.ZERO
		for k in 60:
			var v := Vector2.from_angle(randf() * TAU) * randf_range(3.0, 9.0)
			if _open(home + v) and M._monsters.sees(home + v, home):
				from = home + v
				break
		if from == Vector2.ZERO:
			continue
		var m = _golem(from, 100 + n)
		var way := Vector2.ZERO
		# (the two who look out for it: standing in one throw, running in the next)
		var runs: bool = who == "runs on straight" or (who != "stands" and n % 2 == 1)
		if runs:
			for k in 40:
				way = Vector2.from_angle(randf() * TAU)
				if range(1, 28).all(func(i): return _open(home + way * i * 0.25)):
					break
		await M.get_tree().process_frame
		_hurl(m)
		var down := -1.0
		var t := 0.0
		var hits := 0
		var life: float = h.life
		var hard := false
		var turned := false
		var went := 0.0
		var was: Vector2 = h.world
		while t < 4.2:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			var q := _marks()
			hurt += maxf(0.0, life - h.life)
			life = h.life
			went += h.world.distance_to(was)
			was = h.world
			if who == "runs on straight":
				# (begun so that he is at his run as the aim is taken, and still running as it comes down)
				_go(way if t > 0.7 and (q.is_empty() or int(q[0]["done"]) < 2) else Vector2.ZERO)
			elif who != "stands" and not q.is_empty():
				if down < 0.0:
					down = t
				var to: Vector2 = h.world - Vector2(q[0]["x"], q[0]["y"])
				if not turned and t - down > (0.5 if who == "middling" else 0.2):
					turned = true
					way = _best(to, who == "middling")
				var clear: float = float(q[0]["r"]) + (0.25 if who == "middling" else 1.1)
				_go((way if to.length() < clear else Vector2.ZERO) if turned else (way if runs else Vector2.ZERO))
			elif who != "stands":
				_go(way if runs and t > 0.7 and down < 0.0 else Vector2.ZERO)
			if not q.is_empty() and int(q[0]["done"]) == 2:
				hard = int(q[0]["met"]) == 1
				hits = int(q[0]["met"]) + q[0]["bones"].filter(func(x): return x.has("met")).size()
			if t > 2.0 and q.is_empty():
				break
		_go(Vector2.ZERO)
		burst += 1 if hard else 0
		bones += 1 if not hard and hits > 0 else 0
		most = maxi(most, hits)
		whole += 1
		ran += went
	_line(burst + bones == 0 or hurt > 0.0, "a strike hurts him (%.0f in all)" % hurt)
	print("  HITS  a hero who %s: %d throws, the burst strikes him in %d, one of its bones alone in %d, neither in %d; at most %d hits in one throw; he went %.1f tiles a throw" % [who if who.contains(" ") or who == "stands" else "is " + who, whole, burst, bones, whole - burst - bones, most, ran / maxi(1, whole)])
	match who:
		"stands":
			_line(burst == whole, "one who stands is struck every time")
		"runs on straight":
			_line(burst >= 14, "one who runs on straight is struck, most times")
		"quick":
			_line(burst == 0, "one who sees it and goes is not struck by the burst")
		"middling":
			_line(burst < whole, "a middling one gets out of it")


## (out of it: the shortest way he sees; `any`: any way that does not go back through it)
func _best(to: Vector2, any: bool) -> Vector2:
	var best := Vector2(1, 0)
	var most := -9.0
	for k in 24:
		var w := Vector2.from_angle(k / 24.0 * TAU)
		if not range(1, 13).all(func(i): return _open(h.world + w * i * 0.25)):
			continue
		var good := (minf(0.0, w.dot(to)) + randf()) if any else (w.dot(to) + randf() * 0.1)
		if good > most:
			most = good
			best = w
	return best


func _rest() -> void:
	C.clear()
	M._monsters.perils.list.clear()
	h.world = home
	var P = M._monsters.perils
	# (he falls while he holds it up)
	var m = _golem(home + Vector2(5, 0), 300)
	_hurl(m)
	await _till(func(): return not _marks().is_empty())
	_line(absf(MMage(m) - GH.AIM) < 0.05, "his aim taken %.2f s in" % MMage(m))
	var r: float = _marks()[0]["r"]
	_line(absf(r - 2.25) < 0.001, "the mark %.2f tiles round" % r)
	m.hurt(99999.0)
	await _till(func(): return _marks().is_empty(), 0.3)
	_line(_marks().is_empty(), "he falls as he holds it up: the mark is gone, nothing comes")
	# (he falls once it is loose)
	C.clear()
	m = _golem(home + Vector2(5, 0), 301)
	_hurl(m)
	await _till(func(): return not _marks().is_empty() and int(_marks()[0]["done"]) == 1)
	var p: Dictionary = _marks()[0]
	var fly: float = -float(p["t"])
	_line(absf(fly - GH.fly_of(p["d"])) < 0.05, "in the air %.2f s over %.1f tiles" % [fly, p["d"]])
	var life: float = h.life
	m.hurt(99999.0)
	await _till(func(): return int(p["done"]) == 2, 2.0)
	_line(h.life < life, "he falls once it is loose: it comes down all the same (%.0f harm)" % (life - h.life))
	var far := 0.0
	for b in p["bones"]:
		far = maxf(far, float(b["far"]))
	_line(p["bones"].size() == 17 and far <= 3.41, "it bursts into %d bones, the furthest %.1f tiles out" % [p["bones"].size(), far])
	await _till(func(): return _marks().is_empty(), 3.0)
	var left := 0
	for s in P.stands.get_children():
		if s is Sprite2D and s.material == Dead2.ink() and not s.is_queued_for_deletion() and s.visible and s.get_parent() == P.stands:
			left += 1
	_line(_marks().is_empty() and left == 0, "nothing of it is left after (%d pictures)" % left)
	C.clear()


func MMage(m) -> float:
	return float(m._moves[m._move]["windup"]) - m._t


func _till(ok: Callable, most := 4.0) -> void:
	var t := 0.0
	while t < most and not ok.call():
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
