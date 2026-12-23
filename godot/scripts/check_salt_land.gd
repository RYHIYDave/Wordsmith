## THE SALT FLAT'S MONSTERS IN THE GAME (`--only=saltland --desert=1 --place=salt --trial=25 --shots=<dir> --phone=1266x585 --touch=1`,
## `--cls=mage`), by `--land=`:
##   rules  (or none given) each kind alone against the level select's hero of this floor: how long its blows are told, what they take of him, how
##          far apart two of one pack fall; the lure onto the salt; the shell; the post; what lies where on the floor; what it all holds in memory
##   walk   he walks the flat and fights whoever comes, by himself (`--secs=`): how long, who fell, how many awake at once
##   film   the same, with `--frames=<dir>` every frame as the phone shows it (the sound from --write-movie)
extends RefCounted

const Folk := preload("res://scripts/dunefolk/folk.gd")
const Kin := preload("res://scripts/saltfolk/kin.gd")
const Iso := preload("res://scripts/iso.gd")
var M
var h
var S
var L
var dir := ""
var bad := 0
var n := 0


func _is(ok: bool, what: String) -> void:
	if not ok:
		bad += 1
	print("SALTLAND %s %s" % ["OK" if ok else "WRONG", what])


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	S = M.salt
	L = M._monsters
	M.loot.taught = true
	if S == null or not Folk.ON:
		print("SALTLAND WRONG: no flat, or the desert's own are off")
		return
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 5)
	# (his talents spent and his words set, as a player of his level would have them: the worm's own check does the same)
	var C = load("res://scripts/check_salt_fight.gd").new()
	C.M = M
	C.h = h
	C._seasoned()
	M.loot.derive()
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.walked = 9999.0
	if M._touch != null:
		M._touch.set_process(false)
	print("SALTLAND %s, level %d, life %d, barrier %d; FROM %d" % [h.cls, M.loot.level, h.max_life, h.max_barrier, Engine.get_process_frames()])
	match str(M._arg("land")):
		"walk", "film": await _walk(str(M._arg("land")) == "film")
		_: await _rules()
	print("SALTLAND DONE%s" % ("" if bad == 0 else ": %d WRONG" % bad))


func _clear() -> void:
	for m in L.list.duplicate():
		if is_instance_valid(m):
			L.take_off(m)
	L.perils.clear()
	S._packs = {}
	Kin._due = {}


var _lot := 700
func _put(kind: String, k: int, far: float, at := Vector2.INF) -> Array:
	_lot += 1
	var out: Array = []
	for i in k:
		var p: Vector2 = (h.world if at == Vector2.INF else at) + Vector2.from_angle(TAU * (i + 0.5) / k) * far
		var m = L.call_up(kind, p, _lot, h.world - p)
		if m != null:
			out.append(m)
	return out


func _frame() -> float:
	await M.get_tree().process_frame
	return M.get_process_delta_time()


# --- the rules ---

func _rules() -> void:
	# WHAT LIES ON THE FLOOR
	var kinds := {}
	var packs := {}
	for m in L.list:
		kinds[m.kind] = int(kinds.get(m.kind, 0)) + 1
		packs[m.pack_id] = int(packs.get(m.pack_id, 0)) + 1
	var sizes: Array = packs.keys().filter(func(k): return k >= 0).map(func(k): return packs[k])
	_is(L.list.size() >= 340 and L.list.size() <= 360, "%d of them: %s" % [L.list.size(), kinds])
	_is(sizes.min() >= 8 and sizes.max() <= 20, "%d packs of %d to %d" % [sizes.size(), sizes.min(), sizes.max()])
	_is(int(kinds.get("dune_giant", 0)) >= 3 and int(kinds.get("dune_giant", 0)) <= 5, "the giants: %d" % int(kinds.get("dune_giant", 0)))
	_is(L.list.all(func(m): return m.boss or (M.map.open_at(floori(m.world.x), floori(m.world.y)))), "every one of them on open ground")
	_is(L.list.all(func(m): return m.kind != "salt_worm" or not Kin.dry(m, m.world)), "none of the young laid in dry salt")
	var here := Vector2(26.5, 26.5)
	_is(L.list.all(func(m): return m.held_in or m.boss), "all of them wait")
	# (`--part=`: young, crab, cultist, lure, rest: one of them only, so that they can be run beside each other)
	var part: String = M._arg("part")
	# EACH KIND ALONE
	for k in [["salt_worm", 8, 3.6, 16.0], ["salt_crab", 8, 3.0, 18.0], ["salt_cultist", 3, 2.6, 18.0]]:
		if part != "" and not k[0].ends_with(part.replace("young", "worm")):
			continue
		await _alone(k[0], k[1], k[2], k[3], here)
	if part in ["", "lure"]:
		await _lure()
	if part in ["", "rest"]:
		await _shell(here)
		await _post(here)
		await _wait_there(here)


## `k` of a kind round him, he standing: every blow that takes life of him.
func _alone(kind: String, k: int, far: float, secs: float, here: Vector2) -> void:
	_clear()
	h.world = here
	h.home = here
	h.life = h.max_life
	h.unhurt = false
	await M._wait(0.4)
	var all := _put(kind, k, far)
	var t := 0.0
	var began := {}
	var falls: Array = []
	var most := 0.0
	var told := 99.0
	var id := {}
	while t < secs:
		h.life = h.max_life
		h.barrier = 0.0
		h.world = here
		var was: float = h.life
		t += await _frame()
		for m in all:
			if is_instance_valid(m) and not m.dead and m.state == "act" and m.h2.act != null:
				id[m.get_instance_id()] = m
				if not began.has(m.get_instance_id()):
					# (told from when it can be seen to mean it)
					began[m.get_instance_id()] = t + (4.0 / 30.0 if kind == "salt_worm" else 0.0)
			elif is_instance_valid(m):
				began.erase(m.get_instance_id())
		if h.life < was - 0.5:
			falls.append(t)
			most = maxf(most, (was - h.life) / h.max_life)
			# (whose blow it was: the one whose act is at its blow)
			var a := 99.0
			var near := 9.0
			for m in all:
				if is_instance_valid(m) and began.has(m.get_instance_id()) and m.h2.act != null:
					var off := absf(float(m.h2.act["t"]) - float(m.h2.acts()[m.h2.act["i"]]["hit"]))
					if off < near:
						near = off
						a = t - float(began[m.get_instance_id()])
			told = minf(told, a)
	var gap := 99.0
	for i in range(1, falls.size()):
		gap = minf(gap, falls[i] - falls[i - 1])
	_is(falls.size() > 1, "%s, %d of them, he standing %d s: %d blows" % [kind, k, int(secs), falls.size()])
	_is(most <= 0.30, "  the hardest takes %.0f%% of a whole hero" % (most * 100.0))
	_is(told >= 0.5, "  the shortest is told %.2f s" % told)
	_is(gap >= 0.4, "  two of one pack fall %.2f s apart at the least" % gap)
	if kind == "salt_crab":
		var close := 99.0
		var live: Array = all.filter(func(m): return is_instance_valid(m) and not m.dead)
		for a in live:
			for b in live:
				if a != b:
					close = minf(close, a.world.distance_to(b.world))
		_is(close > 0.8, "  in the ring no two nearer than %.2f tiles" % close)
	await M._snap_plain("%s/%s.png" % [dir, kind])


## He stands on dry salt: they cannot come at him but over it.
func _lure() -> void:
	_clear()
	var p := Vector2(36.5, 23.5)
	if S.salt_at(p) == null:
		_is(false, "no dry salt at %s" % p)
		return
	# (near its edge: a leap over him ends on it)
	var one: Array = _put("salt_worm", 1, 9.0)
	for i in 90:
		var q := p + Vector2(0.1 * i, 0.0)
		if not Kin.dry(one[0], q) and not Kin.dry(one[0], q + Vector2(0.4, 0.0)):
			p = q - Vector2(1.2, 0.0)
			break
	_clear()
	h.world = p
	h.home = p
	h.unhurt = true
	await M._wait(0.4)
	L.used.erase("salt_caught")
	var all := _put("salt_worm", 8, 1.4, p + Vector2(4.2, 0.0))
	var t := 0.0
	var in_salt := 0
	var hop := 0
	var shot := false
	var got = null
	while t < 25.0:
		t += await _frame()
		h.world = p
		if M._arg("debug") != "" and int(t * 30.0) % 90 == 0:
			print("SALTLAND dbg %.1f him %s dry %s: %s" % [t, p, Kin.dry(all[0], p), all.map(func(m): return [m.world.snapped(Vector2(0.1, 0.1)), snappedf(m.world.distance_to(p), 0.1), m.h2.a1["go"], m.state, snappedf(m._cd, 0.1), Kin.dry(m, m.world)])])
		# (those set down in it at first are given a moment to get out)
		if t < 2.5:
			continue
		for m in all:
			if is_instance_valid(m) and not m.dead:
				if m.h2.a1["go"] == "swim" and m.state != "act" and Kin.dry(m, m.world):
					in_salt += 1
				if m.h2.a1["go"] == "caught":
					got = m
					if not shot:
						shot = true
						await M._snap_plain("%s/caught.png" % dir)
				elif m.has_meta("was_caught") and m.h2.a1["go"] == "swim":
					hop += 1
					m.remove_meta("was_caught")
				if m.h2.a1["go"] == "caught":
					m.set_meta("was_caught", true)
	_is(int(L.used.get("salt_caught", 0)) > 0, "lured onto the salt: %d caught in %d s, %d back in the water after" % [int(L.used.get("salt_caught", 0)), int(t), hop])
	_is(in_salt == 0, "none swam in dry salt (%d frames)" % in_salt)
	if got != null and is_instance_valid(got) and not got.dead:
		got.h2.a1["go"] = "caught"
		var a: float = got.life
		got.damage(20.0)
		_is(absf(a - got.life - 30.0) < 2.0, "caught, a blow of 20 takes %d" % int(a - got.life))
		got.h2.a1["go"] = "swim"
		a = got.life
		got.damage(20.0)
		_is(got.life == a, "under the water, none")


func _shell(here: Vector2) -> void:
	_clear()
	h.world = here
	h.unhurt = true
	await M._wait(0.2)
	var m = _put("salt_crab", 1, 2.0)[0]
	await M._wait(1.4)
	m.damage(999999.0)
	_is(not m.dead and m.life > 0.0, "one blow of any size does not go past the shell")
	await M._wait(0.2)
	_is(m.h2.a1["go"] == "burst", "it bursts")
	await M._snap_plain("%s/shell.png" % dir)
	await M._wait(2.6)
	_is(m.h2.a1["go"] == "bare" and m.world.distance_to(h.world) > 5.0, "what was in it is %.1f tiles off, and hammers no more" % m.world.distance_to(h.world))
	m.damage(999999.0)
	_is(m.dead, "and that one can be felled")


func _post(here: Vector2) -> void:
	for fell in [false, true]:
		_clear()
		h.world = here
		h.unhurt = true
		await M._wait(0.2)
		L.used.erase("salt_called")
		var all := _put("salt_cultist", 2, 1.4, here + Vector2(6.0, 6.0))
		for m in all:
			m.h2.a1["post"] = true
		var t := 0.0
		while t < 9.0:
			t += await _frame()
			h.world = here
			if fell and t > 1.5:
				for m in all:
					if is_instance_valid(m) and not m.dead:
						m.damage(999999.0)
			elif not fell and t > 1.0 and t < 1.04:
				await M._snap_plain("%s/post.png" % dir)
		var got := int(L.used.get("salt_called", 0))
		_is(got == 0 if fell else got > 0, "at the post 9 s%s: %d of the young called" % [", felled after 1.5" if fell else "", got])
		if fell:
			# (they stand there of salt; struck, they break)
			var m = all[0]
			h.world = m.world + Vector2(0.0, 1.3)
			h._turn((m.world - h.world).normalized())
			_is(float(m.h2.a1["broke"]) < 0.0, "of salt, he stands")
			await M._snap_plain("%s/of_salt.png" % dir)
			h.auto_attack = true
			await M._wait(0.6)
			h.auto_attack = false
			_is(float(m.h2.a1["broke"]) >= 0.0, "struck, he breaks")


func _wait_there(here: Vector2) -> void:
	h.world = here
	# (what the floor's own hold in memory: every sheet of them, as they lie)
	var sum := 0.0
	var by := {}
	for k in ["salt_worm", "salt_crab", "salt_cultist", "dune_giant", "dune_jackal"]:
		var art = L._figures.get(k)
		if art == null:
			continue
		var b := 0.0
		for i in art._paths.size():
			var tex: Texture2D = art._sheet(i)
			var img := tex.get_image()
			b += img.get_data().size() / 1048576.0
		by[k] = snappedf(b, 0.1)
		sum += b
	_is(sum <= 45.0, "their pictures all together: %.1f MB %s" % [sum, by])


# --- walked ---

const FILM := [Vector2(34, 29.5), Vector2(41, 34), Vector2(47, 38), Vector2(56, 40), Vector2(47, 46), Vector2(36, 48), Vector2(29, 58)]
const WAY := [Vector2(41, 34), Vector2(47, 39), Vector2(56, 41), Vector2(40, 46), Vector2(24, 52), Vector2(14, 66), Vector2(20, 82), Vector2(38, 86), Vector2(40, 66), Vector2(56, 34), Vector2(66, 22), Vector2(82, 14), Vector2(86, 34), Vector2(84, 46)]

func _push(w: Vector2) -> void:
	h.auto_dir = Iso.to_screen(w.x, w.y).normalized() if w != Vector2.ZERO else Vector2.ZERO


func _walk(film: bool) -> void:
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else (70.0 if film else 240.0)
	var t := 0.0
	var i := 0
	var worst := 0
	var on := 0
	var slow := 0.0
	var pots := 0
	var fills := 0
	var fell := {}
	var low := 1.0
	var gone := {}
	var last_hit := {}
	var quick := 0
	var mage: bool = h.cls in ["mage", "ranger", "warlock", "tinkerer"]
	var swing := 0.0
	var start: Array = L.list.duplicate()
	h.unhurt = false
	var mem := 0.0
	var most := 0.0
	var way: Array = FILM if film else WAY
	if film:
		M.loot.msgs.clear()
	var falls := 0
	# (kept from turn to turn: in the film a blow falls while the picture is saved)
	var was: float = h.life + h.barrier
	while t < secs and i < way.size():
		if not h.alive:
			falls += 1
			print("SALTLAND he fell at %.0f s" % t)
			if film:
				break
		var a := Time.get_ticks_usec()
		var dt := await _frame()
		var took := (Time.get_ticks_usec() - a) / 1000.0
		slow = maxf(slow, took)
		t += dt
		swing += dt
		n += 1
		if M._inv != null and M._inv.visible:
			M._inv.toggle()
		most = maxf(most, (was - h.life - h.barrier) / (h.max_life + h.max_barrier))
		was = h.life + h.barrier
		low = minf(low, h.life / h.max_life)
		# (his flask, the game's own; the walk that counts goes on with a full one when they are spent)
		if h.life < h.max_life * 0.4 and M.loot.potions > 0:
			M.loot.drink()
			pots += 1
			was = h.life + h.barrier
		elif h.life < h.max_life * 0.3 and not film:
			h.life = h.max_life
			was = h.life + h.barrier
			fills += 1
		var target = null
		var best := 99.0
		var awake := 0
		var seen := 0
		for m in L.list:
			if not is_instance_valid(m) or m.dead:
				continue
			var d: float = m.world.distance_to(h.world)
			if d < 14.0:
				seen += 1
			if m.held_in or m.state == "sleep":
				continue
			awake += 1
			if m.h2 != null and m.h2.has_method("reachable") and not m.h2.reachable(m):
				continue
			# (the naked are let go; the caught gone for)
			if m.kind == "salt_crab" and m.h2.a1["go"] == "bare" and d > 2.0:
				continue
			if m.kind == "salt_worm" and m.h2.a1["go"] == "caught":
				d -= 1.5
			if d < best and d < 7.5:
				best = d
				target = m
		worst = maxi(worst, awake)
		on = maxi(on, seen)
		mem = maxf(mem, Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0)
		var go: Vector2 = way[i] - h.world
		if go.length() < 2.5:
			i += 1
			continue
		# (he walks out of what is marked)
		var out := Vector2.ZERO
		for p in L.perils.list:
			if p["kind"] == "lane" and float(p["t"]) > 0.22:
				var c := Geometry2D.get_closest_point_to_segment(h.world, p["a"], p["b"])
				var dd: Vector2 = h.world - c
				if dd.length() < float(p["half"]) + 0.45 and h.world.distance_to(p["a"]) < 4.0:
					var side: Vector2 = (p["b"] - p["a"]).normalized().orthogonal()
					out = side * (1.0 if dd.dot(side) >= 0.0 else -1.0)
			elif str(p.get("a1", "")) == "dune:pillar" and float(p["t"]) < float(p["hit"]):
				var dd: Vector2 = h.world - Vector2(p["x"], p["y"])
				if dd.length() < 2.4:
					out = dd.normalized() if dd.length() > 0.1 else Vector2.RIGHT
		var reach := 5.0 if mage else 1.75
		h.auto_attack = false
		h.auto_whirl = false
		if target != null:
			var to: Vector2 = target.world - h.world
			if best <= reach:
				h._turn(to.normalized())
				h.auto_attack = true
				var round_: int = L.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) < 2.2).size()
				h.auto_whirl = not mage and round_ >= 3 and fmod(swing, 3.5) < 1.6
				# (the ones who strike from afar go on as they do, and give way only to what is upon them)
				if not mage:
					go = Vector2.ZERO
				elif best < 2.2:
					go = -to
			elif not mage:
				go = to
		if out != Vector2.ZERO:
			go = out
		_push(go)
		if film:
			await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_jpg("%s/f_%05d.jpg" % [M._arg("frames"), n - 1], 0.94)
	_push(Vector2.ZERO)
	for m in start:
		var k := "?"
		if not is_instance_valid(m) or m.dead:
			gone["n"] = int(gone.get("n", 0)) + 1
			if is_instance_valid(m):
				fell[m.kind] = int(fell.get(m.kind, 0)) + 1
	print("SALTLAND %s walked %d s to stop %d of %d; %d of %d fallen %s; awake at once at most %d, living within 14 tiles at most %d; hardest blow %.0f%% of him, lowest life %d%%, flasks %d, filled up %d times besides; caught on the salt %d, shells %d, called %d; pictures held at most %d MB; longest frame %d ms" % [
		h.cls, int(t), i, way.size(), int(gone.get("n", 0)), start.size(), fell, worst, on, most * 100.0, int(low * 100.0), pots, fills, int(L.used.get("salt_caught", 0)), int(L.used.get("salt_shell", 0)), int(L.used.get("salt_called", 0)), int(mem), int(slow)])
