## THE CHECKS OF THE THREE BOSSES' SHAPES (boss_shapes.gd; docs/design/boss_shapes.md, part 4):
##   `--only=shape_headsman`, `--only=shape_ossuary`, `--only=shape_cantor`: each boss on his own floor with the level select's test
##   Warrior of it, everything else on the floor gone, the hero's dodge and block nothing, his blows held off (the boss kept where he
##   stands, his waits kept up: only the shape strikes), the shape's own blows read from the hero's blow log by their names
##   ("trapdoor", "cave", "choir"). Each proves: (1) WITH THE SWITCH OFF NOTHING CHANGES (his life put under every mark: no shape
##   made, the walk grid as it was, nothing of it on the floor); (2) IT TRIGGERS; (3) IT CAN BE AVOIDED; (4) IT HURTS WHEN NOT
##   AVOIDED; and what each does besides (the doors shut again, the floor joined, the choir silenced).
##   `--film=1` with it: the film for him instead (the good player of the profile run, check_boss_profile.gd, against him, the switch
##   on, his life begun at a share just over the shape's first mark), its frames in <shots>/frames_<boss>/.
## A line a thing, SHAPE <boss> NN OK/WRONG; then SHAPE <boss> DONE: n of m.
extends RefCounted

const Save := preload("res://scripts/save.gd")
const Shapes := preload("res://scripts/boss_shapes.gd")
const Fear := preload("res://scripts/boss_fear.gd")
const HeroS := preload("res://scripts/hero.gd")
const Talents := preload("res://scripts/talents.gd")

var M
var h
var dir := ""
var which := ""
var n := 0
var bad: Array = []
var boss = null
var hold := Vector2.ZERO
var t := 0.0


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("SHAPE %s %02d %s: %s" % [which, n, "OK" if ok else "WRONG", what])


func run(main, hero, d: String, w: String) -> void:
	M = main
	h = hero
	dir = d
	which = w
	HeroS.BOSS_HIT_HARDER = false
	if M._arg("film") == "1":
		await film()
		return
	match which:
		"headsman":
			await _headsman()
		"ossuary":
			await _ossuary()
		"cantor":
			await _cantor()
		_:
			print("SHAPE %s: no such shape (headsman, ossuary, cantor)" % which)
			return
	print("SHAPE %s DONE: %d of %d%s" % [which, n - bad.size(), n, "" if bad.is_empty() else ", wrong: %s" % str(bad)])


# --- THE FIGHT SET UP ---

## The boss of floor `f` with the floor's test Warrior before him, the rest of the floor gone; the hero whole, not to fall for good.
func _setup(f: int) -> void:
	M.set_class("warrior", true)
	Save.restore_run(M, M.trial_run("warrior", f))
	M.loot.derive()
	await M.go_to("floor%d" % f, "down")
	await M._wait(1.0)
	if M.sight != null:
		M.sight.see_all()
	boss = M._d_boss()
	for m in M._monsters.list:
		if is_instance_valid(m) and m != boss:
			m.queue_free()
	await M._wait(0.1)
	if M._touch != null:
		M._touch.on = false
	h.stats["dodge"] = 0.0
	h.stats["block_chance"] = 0.0
	h.practice = true
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.blow_log = []
	boss.waits = false
	boss.wake_up()
	hold = boss.world
	h.world = M._free_near(boss.world + boss.face * 5.0)
	h._place()
	# (his gate falls behind the hero and his line is said: doors.gd holds him, `waits`, until it is over)
	var w0 := 0.0
	while w0 < 12.0 and (boss.waits or w0 < 0.5):
		await M.get_tree().process_frame
		w0 += M.get_process_delta_time()
		h.life = h.max_life
	hold = boss.world
	t = 0.0


## Frames for `secs` seconds, the boss held where he stands and his waits kept up (only the shape acts), the hero whole; `each`
## called every frame (true from it: stop now).
func _frames(secs: float, each := Callable()) -> void:
	var t0 := t
	while t - t0 < secs:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		if is_instance_valid(boss) and not boss.dead:
			boss._cd = 1.0
			boss.world = hold
			if boss.h2 != null and boss.h2.get("act") != null:
				boss.h2.act = null
				boss.state = "chase"
		# (the bone beasts and mites it makes go at once: they are not the shape)
		for o in M._monsters.list:
			if is_instance_valid(o) and not o.dead and o != boss and str(o.kind) in ["beast", "mite"]:
				o.hurt(1e9)
		if h.life < h.max_life * 0.4:
			h.life = h.max_life
		if each.is_valid() and each.call():
			return


## The shape's own blows in the hero's log so far, by name.
func _blows(fm: String) -> Array:
	return h.blow_log.filter(func(b): return str(b.get("fm", "")) == fm)


## The walk grid over the boss's room (his gate, outside it, falls and rises with his fight: not the shape's).
func _walk_of() -> PackedByteArray:
	var r := Shapes.room_of(boss)
	var out := PackedByteArray()
	if r.is_empty():
		return out
	for y in range(int(r["y"]), int(r["y"]) + int(r["h"])):
		for x in range(int(r["x"]), int(r["x"]) + int(r["w"])):
			out.append(1 if M.map.walkable(x, y) else 0)
	return out


## Part (1): with the switch off, his life put under every mark of the shape, nothing of it.
func _off(f: int, life: float, used: String, secs: float) -> void:
	await _setup(f)
	var before := _walk_of()
	var monsters0: int = M._monsters.list.filter(func(o): return is_instance_valid(o) and not o.dead).size()
	boss.life = boss.max_life * life
	await _frames(secs)
	var made = Shapes.made(boss)
	var now := _walk_of()
	var monsters1: int = M._monsters.list.filter(func(o): return is_instance_valid(o) and not o.dead and str(o.kind) == "chanter").size()
	var copies: int = M._perils.list.filter(func(p): return p.get("choir", false)).size()
	_line(made == null and now == before and int(M._monsters.used.get(used, 0)) == 0 and monsters1 == 0 and copies == 0 and _blows(_fm()).is_empty(),
		"THE SWITCH OFF: his life put at %d%% for %.0f s: no shape made (%s), the walk grid of his room as it was (%s), nothing of it counted (%s %d), no singer (%d), no choir copy (%d), no blow of it (%d); %d monsters on the floor at first" % [
		roundi(life * 100.0), secs, made == null, now == before, used, int(M._monsters.used.get(used, 0)), monsters1, copies, _blows(_fm()).size(), monsters0])


func _fm() -> String:
	return {"headsman": "trapdoor", "ossuary": "cave", "cantor": "choir"}[which]


# --- THE HEADSMAN: THE BELL ---

func _headsman() -> void:
	Shapes.HEADSMAN = false
	await _off(2, 0.2, "shape_toll", 9.0)
	Shapes.HEADSMAN = true
	await _setup(2)
	var walk0 := _walk_of()
	boss.life = boss.max_life * 0.9
	await _frames(1.0)
	var S = Shapes.made(boss)
	_line(S != null and int(S.hs.get("toll", 0)) == 0 and S.hs_now().is_empty(), "over two thirds of his life (90%%): the yard laid (%d doors of 2 by 2 on its lattice), no toll, nothing marked" % [S.hs.get("doors", []).size() if S != null else -1])
	# (2) IT TRIGGERS: under two thirds, the bell tolls at once and half the doors are marked
	boss.life = boss.max_life * 0.6
	await _frames(0.1)
	var marked: Array = S.hs_now().filter(func(x): return x["state"] == "marked")
	var nd: int = S.hs["doors"].size()
	_line(int(S.hs["toll"]) == 1 and marked.size() >= nd / 2 - 2 and marked.size() <= nd / 2 + 2 and int(M._monsters.used.get("shape_toll", 0)) == 1,
		"IT TRIGGERS: his life put at 60%%: the bell tolls (%d), %d of the %d doors marked (one colour of the checkerboard), a ring rolling out from the bell" % [int(S.hs["toll"]), marked.size(), nd])
	_shot("headsman_marked")
	# (3) AVOIDED: the hero on a door not marked (a shut one) as they drop: no fall
	var set0: Dictionary = S.hs["sets"][0]
	var safe = null
	var doomed = null
	for d in S.hs["doors"].size():
		var door: Dictionary = S.hs["doors"][d]
		var mid := Vector2(float(door["x"]) + 1.0, float(door["y"]) + 1.0)
		if mid.distance_to(boss.world) < 2.5:
			continue
		if set0["doors"].has(d) and doomed == null:
			doomed = door
		elif not set0["doors"].has(d) and safe == null:
			safe = door
	h.world = Vector2(float(safe["x"]) + 1.0, float(safe["y"]) + 1.0)
	var life0: float = h.life
	await _frames(float(set0["warn"]) + 0.3)
	var open_tiles := 0
	for dy in 2:
		for dx in 2:
			open_tiles += 1 if not M.map.walkable(int(doomed["x"]) + dx, int(doomed["y"]) + dy) else 0
	_line(set0["opened"] and _blows("trapdoor").is_empty() and h.life >= life0 - 0.01 and open_tiles == 4,
		"IT CAN BE AVOIDED: the hero on a door not marked (%s) as the marked ones drop (%.2f s after the toll): no fall, no blow (%d), his life as it was (%.0f, %.0f); a dropped door's four tiles off the walk grid (%d of 4): a hole" % [
		str(Vector2(safe["x"], safe["y"])), float(set0["warn"]), _blows("trapdoor").size(), life0, h.life, open_tiles])
	_shot("headsman_open")
	await _frames(float(Shapes.HS["open"]) + 0.2)
	var back := _walk_of() == walk0
	_line(set0["shut"] and back, "they swing shut %.1f s on: the walk grid as it was (%s)" % [float(Shapes.HS["open"]), back])
	# (4) HURT: the next toll marks the other colour; the hero stays where he is, on what is now marked: he falls
	var toll_was: int = S.hs["toll"]
	await _frames(8.0, func(): return int(S.hs["toll"]) > toll_was)
	var set1: Dictionary = S.hs["sets"].back()
	var on_it := false
	for d in set1["doors"]:
		on_it = on_it or S._hs_on(S.hs["doors"][d], h.world)
	var at0: Vector2 = h.world
	await _frames(float(set1["warn"]) + 0.15)
	var fell := _blows("trapdoor")
	var ht := Vector2i(floori(h.world.x), floori(h.world.y))
	var out_of: bool = M.map.walkable(ht.x, ht.y) and not (ht.x >= int(safe["x"]) and ht.x < int(safe["x"]) + 2 and ht.y >= int(safe["y"]) and ht.y < int(safe["y"]) + 2)
	var share: float = float(fell[0].get("dmg", 0.0)) / (h.max_life + h.max_barrier) if not fell.is_empty() else 0.0
	_line(int(S.hs["toll"]) == toll_was + 1 and on_it and fell.size() == 1 and float(fell[0].get("dmg", 0.0)) > 0.0 and out_of,
		"IT HURTS WHEN NOT AVOIDED: the next toll %.1f s on marks the other colour, his door among them (%s); he stays: it drops under him, he falls through: one blow named 'trapdoor' (%d; %.0f, %.0f%% of a whole hero), and he is hauled up from %s to %s, on shut ground (%s)" % [
		float(Shapes.HS["every"][0]), on_it, fell.size(), float(fell[0].get("dmg", 0.0)) if not fell.is_empty() else 0.0, share * 100.0, str(at0), str(h.world), out_of])
	# (the next phase: under a third, at once, two colours of three)
	await _frames(float(Shapes.HS["open"]) + 0.5)
	var toll2: int = S.hs["toll"]
	boss.life = boss.max_life * 0.3
	await _frames(0.1)
	var marked2: Array = S.hs_now().filter(func(x): return x["state"] == "marked")
	_line(int(S.hs["phase"]) == 2 and int(S.hs["toll"]) == toll2 + 1 and marked2.size() >= nd * 2 / 3 - 3 and float(S.hs["sets"].back()["warn"]) == float(Shapes.HS["warn"][1]),
		"UNDER A THIRD: a toll at once, %d of the %d doors marked (two colours of three), warned %.2f s; the tolls every %.1f s" % [marked2.size(), nd, float(S.hs["sets"].back()["warn"]), float(Shapes.HS["every"][1])])
	_shot("headsman_third")
	# (his fall: the doors open shut at once, the walk grid as it was)
	await _frames(float(Shapes.HS["warn"][1]) + 0.3)
	var opened_now: bool = S.hs["sets"].back()["opened"]
	var open_doors: Array = S.hs["sets"].back()["doors"].duplicate()
	boss.hurt(1e9)
	await _frames(0.5)
	# (the open doors' tiles ground again; but the stairwell that opens in his yard as he falls stays shut to the feet, whether
	# or not it opens on a door: stairs.gd _open)
	var stair := {}
	if M._stairs != null and int(M._stairs.opened) >= 0:
		for i in M._stairs._tiles(M.map.stairs[int(M._stairs.opened)]):
			stair[int(i)] = true
	var holes := 0
	for d in open_doors:
		var door: Dictionary = S.hs["doors"][d]
		for dy in 2:
			for dx in 2:
				var x := int(door["x"]) + dx
				var y := int(door["y"]) + dy
				if not stair.has(y * M.map.w + x):
					holes += 0 if M.map.walkable(x, y) else 1
	var stair_shut := stair.keys().all(func(i): return M.map.walk[int(i)] == 0)
	_line(opened_now and boss.dead and holes == 0 and S.hs_now().is_empty() and stair_shut, "AS HE FALLS: the doors open (%s) shut at once: the %d open doors' tiles ground again (%d holes left), none marked or open (%d); the stairwell opened in his yard (%d tiles) left shut to the feet (%s)" % [opened_now, open_doors.size(), holes, S.hs_now().size(), stair.size(), stair_shut])


# --- THE OSSUARY AMALGAMATION: THE FLOOR GIVES ---

func _ossuary() -> void:
	Shapes.OSSUARY = false
	await _off(4, 0.1, "shape_cave", 8.0)
	Shapes.OSSUARY = true
	await _setup(4)
	var walk0 := _walk_of()
	boss.life = boss.max_life * 0.9
	await _frames(0.5)
	var S = Shapes.made(boss)
	var st: Dictionary = S.os["stage"]
	var counts := [0, 0, 0, 0, 0]
	for i in st:
		counts[int(st[i])] += 1
	var hall: int = st.size() + S.os["keep"].size()
	_line(S != null and S.os_now().is_empty() and int(S.os["done"]) == 0,
		"over 80%%: the hall laid (%d tiles: %d kept, the middle and %d bridges to its ways in and out; parts %d, %d, %d, %d), nothing marked" % [hall, S.os["keep"].size(), S.os["openings"].size(), counts[1], counts[2], counts[3], counts[4]])
	_shot("ossuary_laid")
	# (2) TRIGGERS: under 80%, the corners marked
	boss.life = boss.max_life * 0.79
	await _frames(0.1)
	var now: Dictionary = S.os_now()
	_line(not now.is_empty() and now["tiles"].size() == counts[1], "IT TRIGGERS: its life put at 79%%: the hall's corners marked to cave in (%d tiles), cracks glowing up from below" % [now["tiles"].size() if not now.is_empty() else 0])
	# (4) HURT: the hero on the part as it falls
	var spot = null
	for i in now["tiles"]:
		var p := Vector2(i % M.map.w + 0.5, i / M.map.w + 0.5)
		if p.distance_to(boss.world) > 4.0 and M.map.fits(p.x, p.y, 0.3):
			spot = p
			break
	h.world = spot
	await _frames(0.8)
	_shot("ossuary_marked")
	await _frames(float(Shapes.OSS["warn"]) - 0.9 + 0.3)
	var fell := _blows("cave")
	var ht: int = floori(h.world.y) * M.map.w + floori(h.world.x)
	var pits := 0
	for i in now["tiles"]:
		pits += 1 if not M.map.walk[i] else 0
	_line(fell.size() == 1 and float(fell[0].get("dmg", 0.0)) > 0.0 and S.os["joined"].has(ht) and pits == now["tiles"].size(),
		"IT HURTS WHEN NOT AVOIDED: the hero on the marked corner (%s) as it caves in: one blow named 'cave' (%d; %.0f%% of a whole hero), thrown up onto ground joined to the middle (%s, %s); the corner off the walk grid (%d of %d)" % [
		str(spot), fell.size(), float(fell[0].get("dmg", 0.0)) / (h.max_life + h.max_barrier) * 100.0 if not fell.is_empty() else 0.0, str(h.world), S.os["joined"].has(ht), pits, now["tiles"].size()])
	_shot("ossuary_fallen")
	# (3) AVOIDED: under 60%, two sides marked; the hero on a kept tile
	boss.life = boss.max_life * 0.59
	await _frames(0.1)
	var now2: Dictionary = S.os_now()
	var keep_spot = null
	for i in S.os["keep"]:
		var p := Vector2(i % M.map.w + 0.5, i / M.map.w + 0.5)
		if p.distance_to(boss.world) > 3.0 and M.map.fits(p.x, p.y, 0.3) and M.map.walkable(floori(p.x), floori(p.y)):
			keep_spot = p
			break
	h.world = keep_spot
	await _frames(float(Shapes.OSS["warn"]) + 0.3)
	_line(not now2.is_empty() and int(S.os["done"]) == 2 and _blows("cave").size() == 1,
		"IT CAN BE AVOIDED: its life at 59%%: two sides marked (%d tiles); the hero on ground that stays (%s): they cave in (%d done), no blow (still %d)" % [now2["tiles"].size() if not now2.is_empty() else 0, str(keep_spot), int(S.os["done"]), _blows("cave").size()])
	# (the other two: the hall at its least, still joined)
	boss.life = boss.max_life * 0.39
	await _frames(float(Shapes.OSS["warn"]) + 0.3)
	boss.life = boss.max_life * 0.19
	await _frames(float(Shapes.OSS["warn"]) + 0.3)
	_shot("ossuary_islands")
	var left := 0
	var cut := 0
	var r := Shapes.room_of(boss)
	for y in range(int(r["y"]), int(r["y"]) + int(r["h"])):
		for x in range(int(r["x"]), int(r["x"]) + int(r["w"])):
			if M.map.walkable(x, y):
				left += 1
				if not S.os["joined"].has(y * M.map.w + x):
					cut += 1
	var ways := 0
	for o in S.os["openings"]:
		# (the hall's own tile at each way: the way itself is his gate, shut or open with his fight, not the shape's)
		var ix := clampi(floori(o.x), int(r["x"]), int(r["x"]) + int(r["w"]) - 1)
		var iy := clampi(floori(o.y), int(r["y"]), int(r["y"]) + int(r["h"]) - 1)
		ways += 1 if S.os["joined"].has(iy * M.map.w + ix) else 0
	# (what the hall's look stands on the pit's tiles, its candle stands and the rest, gone down with it: none still drawn there)
	var on_pit := _look_on(S.os["pits"])
	_line(int(S.os["done"]) == 4 and cut == 0 and ways == S.os["openings"].size() and left > 0 and on_pit == 0 and int(S.os.get("hid", 0)) > 0,
		"all four fallen (at 39%% and 19%%): %d of the hall's %d tiles left (%.0f%%), every one joined to the middle (%d cut off), every way in and out joined (%d of %d); what stood on them gone down with them (%d of the look hidden, %d still drawn over the pit)" % [left, hall, 100.0 * left / maxf(1.0, hall), cut, ways, S.os["openings"].size(), int(S.os.get("hid", 0)), on_pit])
	# (as it dies: its bones fill the pit, the hall walked again)
	boss.hurt(1e9)
	await _frames(0.5)
	# (the walk grid as it was, but where a thing of the hall stood on floor that fell: that thing gone down for good, its floor
	# heaped with bones and walked now)
	var r7 := Shapes.room_of(boss)
	var now7 := _walk_of()
	var other := 0
	var freed := 0
	var k7 := 0
	for y in range(int(r7["y"]), int(r7["y"]) + int(r7["h"])):
		for x in range(int(r7["x"]), int(r7["x"]) + int(r7["w"])):
			if now7[k7] != walk0[k7]:
				if S.os["deco"].has(y * M.map.w + x) and now7[k7] == 1:
					freed += 1
				else:
					other += 1
			k7 += 1
	_line(boss.dead and other == 0 and S.os["filled"], "AS IT DIES: its bones fill the pit (%s), the walk grid as it was (%d tiles otherwise; %d where a thing of the hall went down with the floor, walked now, of %d such)" % [S.os["filled"], other, freed, S.os["deco"].size()])
	_shot("ossuary_filled")


# --- THE CANTOR: THE CHOIR ---

func _choir_copies() -> Array:
	return M._perils.list.filter(func(p): return p.get("choir", false) and str(p.get("a1", "")) == "cantor:copy")


func _cantor() -> void:
	Shapes.CANTOR = false
	await _off(8, 0.3, "shape_choir", 8.0)
	Shapes.CANTOR = true
	await _setup(8)
	boss.h2.a1["last"] = 0
	boss.life = boss.max_life * 0.6
	await _frames(0.5)
	var S = Shapes.made(boss)
	_line(S != null and not S.cn.get("risen", true) and S.cn_singers().is_empty(), "over half his life (60%): no choir")
	# (2) TRIGGERS: under half, the choir rises at the rim
	boss.life = boss.max_life * 0.49
	await _frames(0.2)
	var singers: Array = S.cn_singers()
	var apart := true
	var on_ground := true
	for a in singers:
		on_ground = on_ground and M.map.walkable(floori(a.world.x), floori(a.world.y))
		for b in singers:
			if a != b and a.world.distance_to(b.world) < 4.0:
				apart = false
	_line(singers.size() == 4 and apart and on_ground and singers.all(func(o): return o.max_life >= boss.max_life * float(Shapes.CN["life"]) - 1.0),
		"IT TRIGGERS: his life at 49%%: his choir rises, %d singers at the rim of his ground (%s), apart and on ground, each %d life (%d%% of his %d)" % [
		singers.size(), ", ".join(singers.map(func(o): return "(%.1f, %.1f)" % [o.world.x, o.world.y])), int(singers[0].max_life) if not singers.is_empty() else 0, roundi(float(Shapes.CN["life"]) * 100.0), int(boss.max_life)])
	await _frames(float(Shapes.CN["first"]) + 0.1, func(): return not _choir_copies().is_empty())
	await _frames(0.4)
	_shot("cantor_choir")
	var cps := _choir_copies()
	_line(cps.size() == 2 and cps.all(func(p): return Vector2(p["x"], p["y"]).distance_to(h.world) < float(Shapes.CN["side"]) + 0.6),
		"%.1f s after: two of his copies torn out of the song beside the hero (%d, %s), repeating his last move (his strike)" % [float(Shapes.CN["first"]), cps.size(), ", ".join(cps.map(func(p): return "%.1f tiles off" % Vector2(p["x"], p["y"]).distance_to(h.world)))])
	# (4) HURT: he stays where he is
	await _frames(1.6)
	var hit1 := _blows("choir")
	_line(not hit1.is_empty() and float(hit1[0].get("dmg", 0.0)) > 0.0,
		"IT HURTS WHEN NOT AVOIDED: he stays: their strikes land on him, %d blows named 'choir' (%s of a whole hero)" % [hit1.size(), ", ".join(hit1.map(func(b): return "%.0f%%" % (float(b.get("dmg", 0.0)) / (h.max_life + h.max_barrier) * 100.0)))])
	# (3) AVOIDED: the next two come; he walks out of their reach at once
	var nb: int = hit1.size()
	await _frames(4.0, func(): return _choir_copies().any(func(p): return float(p["t"]) < 0.1))
	var fresh: Array = _choir_copies().filter(func(p): return float(p["t"]) < 0.2)
	var away: Vector2 = (h.world - boss.world).normalized()
	var to: Vector2 = M._free_near(h.world + away * 5.5)
	h.world = to
	await _frames(1.9)
	_line(fresh.size() == 2 and _blows("choir").size() == nb,
		"IT CAN BE AVOIDED: the next two (%d) come %.1f s on (four voices: every %.1f s); he walks out of their reach (to %s): no blow (still %d)" % [fresh.size(), float(Shapes.CN["every"]) / 4.0, float(Shapes.CN["every"]) / 4.0, str(to), _blows("choir").size()])
	# (a singer struck down: one voice less, the copies slower)
	var one = S.cn_singers()[0]
	one.hurt(1e9)
	await _frames(0.1)
	var said: bool = _said("A voice of the choir falls silent: 3 left")
	var before: int = int(M._monsters.used.get("shape_choir_copies", 0))
	await _frames(8.2)
	var three: int = int(M._monsters.used.get("shape_choir_copies", 0)) - before
	_line(said and S.cn_singers().size() == 3 and three >= 2 * 1 and three <= 2 * 3,
		"A SINGER STRUCK DOWN: '%s' (%s), 3 singing; over 8 s, %d copies (two every %.1f s)" % ["A voice of the choir falls silent: 3 left", said, three, float(Shapes.CN["every"]) / 3.0])
	# (all silent: no more)
	for o in S.cn_singers():
		o.hurt(1e9)
	await _frames(0.2)
	var before2: int = int(M._monsters.used.get("shape_choir_copies", 0))
	await _frames(13.0)
	_line(S.cn_singers().is_empty() and int(M._monsters.used.get("shape_choir_copies", 0)) == before2,
		"ALL FOUR SILENT: no more of the choir's copies in 13 s (%d)" % [int(M._monsters.used.get("shape_choir_copies", 0)) - before2])
	# (as he dies, the choir with him: a new fight, the choir risen, and him struck down)
	await _setup(8)
	boss.life = boss.max_life * 0.49
	await _frames(0.3)
	S = Shapes.made(boss)
	var risen: int = S.cn_singers().size()
	boss.hurt(1e9)
	await _frames(0.5)
	_line(risen == 4 and S.cn_singers().is_empty(), "AS HE DIES: his choir (%d) falls with him (%d left)" % [risen, S.cn_singers().size()])


## How many of the floor's look's standing pictures on `tiles` (map places, as keys) are still drawn (look.gd hide_tiles' own way
## of finding them).
func _look_on(tiles: Dictionary) -> int:
	var L = M.look
	if L == null:
		return 0
	var pairs: Array = []
	if int(L._format) == 2:
		for i in mini(L.data["items"].size(), L._s_node.size()):
			if L._s_node[i] is Sprite2D:
				pairs.append([L._s_node[i], L.data["items"][i]])
	else:
		pairs = L._stand1
	var n := 0
	for p in pairs:
		var it: Dictionary = p[1]
		var t: int = int(it["wall"][3]) if it.has("wall") and (it["wall"] as Array).size() > 3 else L._tile_at1(float(it["x"]), float(it["y"]))
		if tiles.has(t) and is_instance_valid(p[0]) and p[0].visible:
			n += 1
	return n


## Whether the game has said `text` (its lines of what has just happened: loot.gd say, msgs).
func _said(text: String) -> bool:
	for l in M.loot.msgs:
		if str(l.get("text", "")).find(text) >= 0:
			return true
	return false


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
	# (the profile run's own fight as it set it: no dodge of his gear's, whole)
	h.stats.erase("dodge")
	M.loot.derive()
	h.life = h.max_life
	h.barrier = h.max_barrier


## A picture of the screen, at the game's size.
func _shot(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


# --- THE FILM FOR HIM ---

## The good player of the profile run against him, the switch on, from a share of his life just over the shape's first mark, `secs`
## seconds; the frames in <shots>/frames_<which>/, a line over them saying what it is.
func film() -> void:
	var Prof = load("res://scripts/check_boss_profile.gd")
	var P = Prof.new()
	P.M = M
	P.h = h
	P.dir = dir
	var kind: String = {"headsman": "headsman", "ossuary": "amalgam", "cantor": "cantor"}[which]
	P.kind = kind
	var f: int = {"headsman": 2, "ossuary": 4, "cantor": 8}[which]
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 30.0
	Shapes.HEADSMAN = which == "headsman"
	Shapes.OSSUARY = which == "ossuary"
	Shapes.CANTOR = which == "cantor"
	Shapes.start_life = float(M._arg("startlife")) if M._arg("startlife") != "" else {"headsman": 0.7, "ossuary": 0.84, "cantor": 0.53}[which]
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 4242)
	var fd := "%s/frames_%s" % [dir, which]
	DirAccess.make_dir_recursive_absolute(fd)
	# (no caption over it, no lesson nor NEW TALENT: he sees the fight as he would play it)
	P.before_fight = _seasoned
	var rec: Dictionary = await P._fight("warrior", f, "good", secs, fd, secs)
	print("SHAPEFILM %s: %.1f s filmed; his blows landed %d; the shape: %s" % [which, float(rec.get("t", 0.0)), rec.get("blows", []).size(),
		str(M._monsters.used.keys().filter(func(k): return str(k).begins_with("shape_")).map(func(k): return "%s %d" % [k, int(M._monsters.used[k])]))])
	Shapes.start_life = 0.0
