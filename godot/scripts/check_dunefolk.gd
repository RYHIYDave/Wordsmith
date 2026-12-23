## THE OPEN DUNES' SIX, their checks and pictures (`--only=dunefolk --desert=1 --place=dunes --shots=<dir> --phone=1266x585 --touch=1`), by
## `--folk=`:
##   rules   (or none given) each kind alone against him: what it does, in numbers; the names; what is under the sand; the stones that stay
##   stills  a picture of each at its moment
##   film    each met once, then all six at once, the Warrior fighting back (with --write-movie)
extends RefCounted

const Folk := preload("res://scripts/dunefolk/folk.gd")
const Iso := preload("res://scripts/iso.gd")
const SIX := ["dune_jackal", "dune_devil", "dune_grub", "dune_raider", "dune_archer", "dune_giant"]
var M
var h
var S
var dir := ""
var _bad := 0
var _here := Vector2.ZERO


func _is(ok: bool, what: String) -> void:
	if not ok:
		_bad += 1
	print("DUNEFOLK %s %s" % ["OK" if ok else "WRONG", what])


func _picture(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


## Every monster of the floor sent away: only those this check puts there are left.
func _clear() -> void:
	for m in S.list.duplicate():
		if is_instance_valid(m):
			S.take_off(m)
	S.perils.clear()
	if M.get("desert") != null:
		M.desert._packs = {}


func _put(kind: String, n: int, far: float, from := 0.0, spread := TAU) -> Array:
	var out: Array = []
	for i in n:
		var at: Vector2 = M._free_near(h.world + Vector2.from_angle(from + spread * (float(i) + 0.5) / n) * (far + (i % 3) * 0.5))
		var m = S.call_up(kind, at, 900 + SIX.find(kind), h.world - at)
		if m != null:
			out.append(m)
	return out


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	M.loot.taught = true
	h.walked = 9999.0
	if M._monsters == null or not S_ready():
		M.go_to("dunes", "start")
		await M._wait(2.0)
	S = M._monsters
	if not Folk.ON:
		print("DUNEFOLK WRONG: the switch is off (--desert=1)")
		return
	match str(M._arg("folk")):
		"stills": await _stills()
		"film": await _film()
		_: await _rules()
	print("DUNEFOLK DONE%s" % ("" if _bad == 0 else ": %d WRONG" % _bad))


func S_ready() -> bool:
	return M.get("desert") != null


## A flat open place to fight in.
func _stand() -> void:
	var D = M.desert
	var best := 1e9
	var W: Array = D.land["way"]
	for i in range(1, W.size() - 1):
		for k in 6:
			var p := Vector2(W[i][0], W[i][1]).lerp(Vector2(W[i + 1][0], W[i + 1][1]), k / 6.0)
			var rough := 0.0
			for a in 12:
				for r in [3.0, 6.0]:
					var q := p + Vector2.from_angle(a * TAU / 12.0) * float(r)
					rough += absf(D.at(q.x, q.y) - D.at(p.x, p.y)) + (200.0 if D.edge(q.x, q.y) > -0.5 or not M.map.fits(q.x, q.y, 0.5) else 0.0)
			if rough < best:
				best = rough
				_here = p
	h.world = M._free_near(_here)
	h.home = h.world
	D._stream(true)
	await M._wait(0.6)


func _rules() -> void:
	# THE NAMES: each of the packs' stand-ins one of the six, and nothing else touched
	var n := {}
	var left := 0
	for m in S.list:
		n[m.kind] = int(n.get(m.kind, 0)) + 1
		if Folk.STANDS_IN.has(m.kind):
			left += 1
	_is(left == 0 and SIX.all(func(k): return n.has(k)), "the packs are the six: %s" % str(n))
	_is(Folk.dress({"kind": "hound"}, "res://assets/act2/floor11/monsters.json", {})["kind"] == "hound", "floor 11's hounds are floor 11's")
	_clear()
	await _stand()
	h.unhurt = true
	# (`--folkof=dune_jackal,...`: only those, so that the check can be run in parts side by side)
	var of: Array = Array(str(M._arg("folkof")).split(",", false)) if M._arg("folkof") != "" else SIX
	for kind in of:
		h.world = M._free_near(_here)
		var many: int = {"dune_giant": 1, "dune_devil": 4, "dune_archer": 4, "dune_raider": 5}.get(kind, 8)
		var all := _put(kind, many, 5.5 if kind != "dune_giant" else 4.0)
		var t := 0.0
		var acts := {}
		h.unhurt = false
		h.max_life = 1e7
		h.life = 1e7
		var had: float = h.life
		var hits := 0
		var most := 0
		var began: Array = []
		var under_struck := false
		var far_sum := 0.0
		var far_n := 0
		var moved := 0.0
		var was: Vector2 = h.world
		while t < 9.0:
			await M.get_tree().process_frame
			var dt: float = M.get_process_delta_time()
			t += dt
			if h.life < had - 0.5:
				hits += 1
			h.life = 1e7
			had = h.life
			# (he walks a square: those who reckon where he will be have something to reckon)
			h.auto_dir = [Vector2.RIGHT, Vector2.DOWN, Vector2.LEFT, Vector2.UP][int(t / 1.1) % 4] if kind in ["dune_grub", "dune_archer"] else Vector2.ZERO
			moved += h.world.distance_to(was)
			was = h.world
			var now := 0
			for m in all:
				if not is_instance_valid(m) or m.dead:
					continue
				far_sum += m.world.distance_to(h.world)
				far_n += 1
				if m.state == "act":
					now += 1
					if not acts.has(m.get_instance_id()):
						acts[m.get_instance_id()] = true
						began.append(t)
				else:
					acts.erase(m.get_instance_id())
				if kind == "dune_grub" and m.h2.under(m):
					var L: float = m.life
					m.hurt(1.0)
					under_struck = under_struck or m.life < L
			most = maxi(most, now)
		h.auto_dir = Vector2.ZERO
		began.sort()
		var gap := 99.0
		for i in range(1, began.size()):
			gap = minf(gap, float(began[i]) - float(began[i - 1]))
		_is(began.size() > 0, "%s: %d of them, %d attacks in 9 s, %d blows landed, %d at once at most, never nearer each other than %.2f s, %.1f tiles off him on the whole" % [kind, all.size(), began.size(), hits, most, gap, far_sum / maxf(1, far_n)])
		if kind == "dune_grub":
			_is(not under_struck, "a grub under the sand cannot be struck")
		if kind == "dune_jackal":
			_is(gap > 0.3, "no two jackals leap in the same moment")
		if kind == "dune_raider":
			_is(most <= 2, "two raiders in at once at most")
		if kind == "dune_archer":
			_is(far_sum / maxf(1, far_n) > 4.0, "the archers keep off")
		# EACH FALLS
		var g0: int = S.stands.get_child_count()
		for m in all:
			if is_instance_valid(m) and not m.dead:
				if m.h2.has_method("under"):
					m.h2.a1["up"] = 1.0
					m.h2.act = null
					m.state = "chase"
				m.hurt(1e6)
		await M._wait(0.4)
		_is(all.all(func(m): return not is_instance_valid(m) or m.dead), "%s: all fall" % kind)
		if kind == "dune_giant":
			var at: Vector2 = all[0].position
			await M._wait(3.4)
			S.take_off(all[0])
			await M._wait(0.2)
			var lies := false
			for c in S.stands.get_children():
				if c is Sprite2D and c.visible and c.position.distance_to(at) < 90.0 and c.texture is AtlasTexture:
					lies = true
			_is(lies, "his stones lie where he fell once he is gone")
		_clear()
		await M._wait(0.2)
	if not of.has("dune_giant"):
		return
	# THE MARK: a hero who leaves the ring is not struck; one who stays is, and is thrown
	for stays in [false, true]:
		h.world = M._free_near(_here)
		h.unhurt = true
		var g: Array = _put("dune_giant", 1, 3.4)
		var t := 0.0
		var from := Vector2.INF
		var done := false
		var thrown := 0.0
		while t < 9.0 and not done:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			var m = g[0]
			if m.state == "act":
				if from == Vector2.INF:
					from = h.world
				var away: Vector2 = (h.world - m.world).normalized().orthogonal()
				h.auto_dir = Iso.to_screen(away.x, away.y).normalized() if not stays else Vector2.ZERO
				if float(m.h2.act["t"]) > 2.2:
					thrown = h.world.distance_to(from)
					done = true
		h.auto_dir = Vector2.ZERO
		if stays:
			_is(done and thrown > 1.2, "one who stays under the pillar is thrown %.1f tiles" % thrown)
		else:
			var clear_of: float = h.world.distance_to(g[0].world + g[0].face * 3.1)
			_is(done and clear_of > 2.2, "one who walks out of the ring is clear of it: %.1f tiles from where it fell" % clear_of)
		_clear()


## Kept at till `ok` (or `most` seconds): true if it came.
func _till(ok: Callable, most := 12.0) -> bool:
	var t := 0.0
	while t < most:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if ok.call():
			return true
	return false


func _stills() -> void:
	_clear()
	await _stand()
	h.unhurt = true
	for k in [["dune_jackal", 9, 4.6, 20.0], ["dune_jackal", 9, 4.6, 29.0], ["dune_devil", 5, 4.0, 18.0], ["dune_devil", 5, 4.0, 24.0], ["dune_grub", 8, 4.0, 27.0], ["dune_raider", 5, 3.4, 25.0], ["dune_archer", 5, 6.0, 34.0], ["dune_giant", 1, 3.6, 47.0], ["dune_giant", 1, 3.6, 55.0]]:
		h.world = M._free_near(_here)
		var all := _put(k[0], k[1], k[2], 2.6)
		var got := await _till(func(): return all.any(func(m): return is_instance_valid(m) and m.state == "act" and m.h2.act != null and float(m.h2.act["t"]) * 30.0 >= float(k[3]) and float(m.h2.act["t"]) * 30.0 < float(k[3]) + 4.0))
		_is(got, "%s at frame %d" % [k[0], int(k[3])])
		await _picture("%s_%d" % [k[0], int(k[3])])
		_clear()
		await M._wait(0.15)
	var c := Vector2(h.world)
	for k in [["dune_jackal", 9, 5.0], ["dune_devil", 3, 5.5], ["dune_grub", 6, 5.0], ["dune_raider", 4, 4.0], ["dune_archer", 3, 7.0], ["dune_giant", 1, 5.0]]:
		_put(k[0], k[1], k[2], randf() * TAU)
	await M._wait(3.5)
	await _picture("horde_a")
	await M._wait(1.5)
	await _picture("horde_b")
	_is(c.distance_to(h.world) < 30.0, "the horde")


## THE WARRIOR AT IT: goes for the nearest he can reach, strikes, sweeps out of what is marked.
var _swing := 0.0
func _fight(dt: float, bold := true) -> void:
	_swing -= dt
	var best = null
	var bd := 1e9
	for m in S.list:
		if not is_instance_valid(m) or m.dead or (m.h2 != null and m.h2.has_method("reachable") and not m.h2.reachable(m)):
			continue
		var d: float = m.world.distance_to(h.world)
		if d < bd:
			bd = d
			best = m
	var run_from := Vector2.ZERO
	for p in S.perils.list:
		if str(p.get("a1", "")) == "dune:pillar" and float(p["t"]) < float(p["hit"]) and float(p["t"]) > 0.7:
			var d: Vector2 = h.world - Vector2(p["x"], p["y"])
			if d.length() < 2.3:
				run_from = d.normalized() if d.length() > 0.1 else Vector2.RIGHT
	if run_from != Vector2.ZERO:
		h.auto_dir = Iso.to_screen(run_from.x, run_from.y).normalized()
		return
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	if best == null:
		var back: Vector2 = _here - h.world
		if back.length() > 1.5:
			h.auto_dir = Iso.to_screen(back.x, back.y).normalized()
		return
	var to: Vector2 = best.world - h.world
	if bd > 1.7 and bold:
		h.auto_dir = Iso.to_screen(to.x, to.y).normalized()
	if bd <= 2.1:
		h._turn(to.normalized())
		h.auto_attack = true
		# (his whirl now and then, a second of it)
		h.auto_whirl = fmod(_swing, 4.0) < -2.8


## (in the film their life is cut to a quarter: he is a hero of level 1 there, and they are laid for one of the desert's)
func _soften() -> void:
	for m in S.list:
		if is_instance_valid(m) and not m.has_meta("soft"):
			m.set_meta("soft", true)
			m.max_life = maxf(1.0, m.max_life * (0.25 if m.kind != "dune_giant" else 0.12))
			m.life = m.max_life


func _film() -> void:
	_clear()
	await _stand()
	h.max_life = maxf(h.max_life, 4000.0)
	h.life = h.max_life
	await M._wait(0.8)
	for k in [["dune_jackal", 7, 6.5, 5.2], ["dune_grub", 6, 5.5, 5.4], ["dune_devil", 3, 5.0, 5.0], ["dune_raider", 4, 5.5, 6.0], ["dune_archer", 3, 7.0, 5.6], ["dune_giant", 1, 5.2, 8.6]]:
		_put(k[0], k[1], k[2], 2.2, TAU * 0.9)
		_soften()
		var t := 0.0
		while t < float(k[3]):
			await M.get_tree().process_frame
			var dt: float = M.get_process_delta_time()
			t += dt
			# (first he lets them show what they do; then he answers)
			if t > float(k[3]) * 0.42:
				_fight(dt)
			else:
				h.auto_dir = Vector2.from_angle(t * 1.4) if k[0] in ["dune_grub", "dune_archer"] else Vector2.ZERO
			h.life = maxf(h.life, h.max_life * 0.5)
		h.auto_dir = Vector2.ZERO
		h.auto_attack = false
		h.auto_whirl = false
		for m in S.list:
			if is_instance_valid(m) and not m.dead:
				if m.h2.has_method("under"):
					m.h2.a1["up"] = 1.0
				m.life = minf(m.life, 5.0)  # (a last blow of a blow's size: its number is on the film)
				m.hurt(9.0)
		await M._wait(0.5 if k[0] != "dune_giant" else 3.4)
	# THE HORDE
	for k in [["dune_jackal", 10, 8.0], ["dune_devil", 3, 7.0], ["dune_grub", 7, 7.0], ["dune_raider", 4, 6.0], ["dune_archer", 3, 8.0], ["dune_giant", 1, 6.5]]:
		_put(k[0], k[1], k[2], 0.4 + SIX.find(k[0]) * 1.1, TAU * 0.8)
	_soften()
	var t := 0.0
	while t < 14.0:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		_fight(dt)
		h.life = maxf(h.life, h.max_life * 0.4)
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	await M._wait(0.5)
