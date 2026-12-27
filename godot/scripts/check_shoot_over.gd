## SHOTS OVER THE GAPS (floor_map.gd SHOOT_OVER), its proof and its pictures. His words, 11 Dec 2026, 07:04: “Allow projectiles or
## targeted abilities to be shot over flat “invisible” walls like from one island to another in level 10, or over a canyons cliff in
## level 7.  Allow players to swipe over them as well.  And see enemies on the other side.”
##   xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 -- --only=shootover --cls=ranger --shots=<ABS dir>
##   (`--film=1`: the films for him too, each a picture a frame, in <dir>/film_<name>/, and stills beside them)
## As the Ranger, the floor's monsters taken away and one of its own kind held still where it is wanted. Its places are found on the
## floor as it is laid (so that a floor laid again still has them): two spots he may stand on with, on the line between them,
##   WIDE: floor 10, open water past the pits (floor, pit, gap, pit, floor), 7 to 10.5 tiles;
##   NARROW: floor 10, a pit 2 to 3 tiles across (floor, pit, floor), for the roll;
##   CANYON: floor 7, the Ledge Road's drop between two reaches of the trail (floor, pit (and gap), floor), 6 to 10.5 tiles;
##   WALL: floors 10 and 7, a real wall (floor, wall, floor), 4 to 8 tiles.
## Each with the switch OFF and ON:
##   - the enemy across is seen (sight.gd: its tile in sight now, the monster shown) and may be aimed at (monsters.gd friend_sees, as
##     the touch lock and every aimed move ask);
##   - his arrow, loosed at it, crosses and hits;
##   - the enemy's arrow, loosed at him, crosses and hits;
##   - his roll over the narrow pit comes down on its far side; over the wide water, at the near edge; a leap aimed into the water
##     (kit.gd _reach_point) lands on ground; never in a gap;
##   - the real wall holds all of it, switch on or off;
##   - with the switch OFF every tile is seen over and flown over as before (sight_at as open_at, flies as fits, across as it was).
##   SHOOTOVER <n> OK|WRONG <what>      a line a check;   SHOOTOVER DONE <ok>/<all>
extends RefCounted

const FloorMap := preload("res://scripts/floor_map.gd")
const Iso := preload("res://scripts/iso.gd")
const NewFloor := preload("res://scripts/new_floor.gd")

var M
var h
var dir := ""
var n := 0
var bad: Array = []
var film := false
var kind := ""


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("SHOOTOVER %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	film = M._arg("film") == "1"
	var was: bool = FloorMap.SHOOT_OVER
	if h.kit == null or str(h.cls) != "ranger":
		_line(false, "run as the Ranger: --cls=ranger")
		print("SHOOTOVER DONE 0/1")
		return
	h.first_levels = false
	h.unhurt = false
	# --- FLOOR 10, THE SUNKEN FEN ---
	await _go(10)
	_off_same()
	var wide := _find(["FPGPF"], 7.0, 10.5)
	# (A FLOOR LAID NEW ON EACH VISIT, new_floor.gd: a laying of the Fen may have no open water 7 to 10.5 tiles across with ground
	# room enough on both sides (floor10v3_n1, _n4); then the Fen as today's is laid and its places looked for there)
	if wide.is_empty() and NewFloor.on and M.files_of("floor10") != "floor10v3":
		print("SHOOTOVER (no open water on %s: today's Fen laid instead)" % M.files_of("floor10"))
		var lay: bool = NewFloor.on
		NewFloor.on = false
		await M.go_to("floor10", "down")
		await _go(10)
		NewFloor.on = lay
		wide = _find(["FPGPF"], 7.0, 10.5)
	var narrow := _find(["FPF"], 2.0, 3.3, 1.5)
	var wall := _find(["FWF"], 4.0, 8.0)
	# (THE FEN'S WALKWAYS REMADE, act1/f10_walkways.gd, on: its lanes 4 tiles wide leave no pit 2 to 3 tiles across between its
	# islands; the roll over a narrow pit is then looked for on floor 7, below)
	var walks: bool = M.map.walkways != null
	_line(not wide.is_empty() and (walks or not narrow.is_empty()) and not wall.is_empty(), "floor 10's places: open water %s, a narrow pit %s%s, a real wall %s" % [_pair(wide), _pair(narrow), " (the walkways remade: looked for on floor 7)" if walks and narrow.is_empty() else "", _pair(wall)])
	if not wide.is_empty():
		for on in [false, true]:
			await _across_test("floor 10, island to island over open water", wide, on, on, on, on, "f10_islands")
	if not wall.is_empty():
		for on in [false, true]:
			await _across_test("floor 10, a real wall", wall, on, false, false, false, "")
	if not narrow.is_empty():
		for on in [false, true]:
			await _roll_test("floor 10, the roll over a narrow pit", narrow, on, on, "f10_roll")
	if not wide.is_empty():
		for on in [false, true]:
			await _roll_test("floor 10, the roll at open water too wide for it", wide, on, false, "")
			_leap_test("floor 10, a leap aimed into the open water", wide, on)
	# --- FLOOR 7, THE LEDGE ROAD ---
	await _go(7)
	_off_same()
	var canyon := _find(["FPF", "FPGPF"], 6.0, 10.5, 4.0)
	var rock := _find(["FWF"], 4.0, 8.0)
	_line(not canyon.is_empty() and not rock.is_empty(), "floor 7's places: over the drop %s, a real wall of rock %s" % [_pair(canyon), _pair(rock)])
	# (no narrow pit on floor 10, its walkways remade: the roll over one here)
	if narrow.is_empty():
		var narrow7 := _find(["FPF"], 2.0, 3.3, 1.5)
		_line(not narrow7.is_empty(), "floor 7's narrow pit, floor 10 having none: %s" % _pair(narrow7))
		if not narrow7.is_empty():
			for on in [false, true]:
				await _roll_test("floor 7, the roll over a narrow pit", narrow7, on, on, "f7_roll")
	if not canyon.is_empty():
		# (the drop by the trail is a pit, seen over and shot over by the monsters already: his arrow alone is new)
		for on in [false, true]:
			await _across_test("floor 7, over the canyon's drop", canyon, on, true, on, true, "f7_canyon")
	if not rock.is_empty():
		for on in [false, true]:
			await _across_test("floor 7, a real wall of rock", rock, on, false, false, false, "")
	FloorMap.SHOOT_OVER = was
	print("SHOOTOVER DONE %d/%d%s" % [n - bad.size(), n, "" if bad.is_empty() else " (wrong: %s)" % str(bad)])


# --- the places ---

func _go(f: int) -> void:
	if M.place != "floor%d" % f:
		await M.go_to("floor%d" % f, "down")
	await M._wait(1.5)
	# (the floor's monsters away: one of its own kind is called up where it is wanted)
	for m in M._monsters.list:
		if is_instance_valid(m):
			m.queue_free()
	M._monsters.list = M._monsters.list.filter(func(_o): return false)
	var kinds: Array = M._monsters._plain.keys()
	kinds.sort()
	kind = ""
	for k in kinds:
		if not bool(M._monsters._plain[k].get("fly", false)):
			kind = str(k)
			break
	if kind == "" and not kinds.is_empty():
		kind = str(kinds[0])
	# (for the pictures: the floor's name gone from the screen, and the guide's lesson done)
	if film:
		if M.guide != null:
			for k in ["quick", "slow", "evade", "flask", "low"]:
				M.guide.set(k, true)
		await M._wait(5.0)
	await M._wait(0.2)


func _pair(p: Array) -> String:
	if p.is_empty():
		return "(none)"
	return "(%.1f, %.1f) to (%.1f, %.1f), %.1f tiles" % [p[0].x, p[0].y, p[1].x, p[1].y, p[0].distance_to(p[1])]


## What the line from `a` to `b` goes over, each kind once as it comes: F floor, P pit, G a gap of open water or drop, W a wall.
func _seq(a: Vector2, b: Vector2) -> String:
	var map = M.map
	var d := b - a
	var k := int(ceil(d.length() * 4.0))
	var out := ""
	for i in range(1, k):
		var p := a + d * (float(i) / k)
		var tx := floori(p.x)
		var ty := floori(p.y)
		var t: int = map.tile(tx, ty)
		var c := "F" if t == FloorMap.FLOOR else ("P" if t == FloorMap.PIT else ("G" if map.gap[ty * map.w + tx] == 1 else "W"))
		if not out.ends_with(c):
			out += c
	return out


func _room(at: Vector2) -> int:
	var c := 0
	for dy in range(-2, 3):
		for dx in range(-2, 3):
			if M.map.walkable(floori(at.x) + dx, floori(at.y) + dy):
				c += 1
	return c


## Two spots he may stand on, `lo` to `hi` tiles apart, the line between them going over one of `seqs`; the most open ground of
## those found first.
func _find(seqs: Array, lo: float, hi: float, over := 0.0) -> Array:
	var map = M.map
	if not map._gaps_made:
		map._make_gaps()
	var best: Array = []
	var best_room := -1
	var found := 0
	var wall: bool = seqs.has("FWF")
	for ty in range(2, map.h - 2, 1 if not wall else 3):
		for tx in range(2, map.w - 2, 1 if not wall else 3):
			var a := Vector2(tx + 0.5, ty + 0.5)
			if not map.fits(a.x, a.y, h.RADIUS) or _room(a) < 11 or (not wall and not _shore(tx, ty)):
				continue
			for k in 32:
				var u := Vector2.RIGHT.rotated(k * TAU / 32.0)
				var L := hi
				while L >= lo:
					var b := (a + u * L).floor() + Vector2(0.5, 0.5)
					L -= 0.5
					var dd := a.distance_to(b)
					if dd < lo or dd > hi or not map.fits(b.x, b.y, h.RADIUS) or _room(b) < 11:
						continue
					# (a real wall: one that stands; what the grid calls a wall and is painted flat is shot over since 27 Dec 2026, floor_map.gd `low`)
					if not seqs.has(_seq(a, b)) or _over_len(a, b) < over or (not wall and not _flown(a, b)) or (wall and not _stands(a, b)):
						continue
					var r := _room(a) + _room(b)
					if r > best_room:
						best_room = r
						best = [a, b]
					found += 1
					break
			if found >= 60:
				return best
	return best


## (a wall between them, wall wherever the grid has one: half a tile and more of it, none of it low)
func _stands(a: Vector2, b: Vector2) -> bool:
	var d := b - a
	var k := int(ceil(d.length() * 4.0))
	var c := 0
	for i in range(1, k):
		var p := a + d * (float(i) / k)
		if M.map.tile(floori(p.x), floori(p.y)) == FloorMap.WALL:
			if M.map.over_at(floori(p.x), floori(p.y)):
				return false
			c += 1
	return c >= 3


## (nothing standing on the floor between them, a barrel, a stone, a tree: something flying with the switch on goes all the way)
func _flown(a: Vector2, b: Vector2) -> bool:
	var was: bool = FloorMap.SHOOT_OVER
	FloorMap.SHOOT_OVER = true
	var d := b - a
	var k := int(ceil(d.length() * 4.0))
	var ok := true
	for i in range(1, k):
		var p := a + d * (float(i) / k)
		if not M.map.flies(p.x, p.y, h.RADIUS):
			ok = false
			break
	FloorMap.SHOOT_OVER = was
	return ok


## (a spot by a pit: within 2 tiles of one)
func _shore(tx: int, ty: int) -> bool:
	for dy in range(-2, 3):
		for dx in range(-2, 3):
			if M.map.tile(tx + dx, ty + dy) == FloorMap.PIT:
				return true
	return false


## How much of the line from `a` to `b` is over a pit or a gap, in tiles.
func _over_len(a: Vector2, b: Vector2) -> float:
	var d := b - a
	var k := int(ceil(d.length() * 4.0))
	var c := 0
	for i in range(1, k):
		var p := a + d * (float(i) / k)
		if M.map.tile(floori(p.x), floori(p.y)) != FloorMap.FLOOR:
			c += 1
	return c * d.length() / k


## (WITH THE SWITCH OFF, NOTHING CHANGES) Over every tile of the floor: seen over as open_at has it, flown over as fits has it; and
## a roll's end as it was.
func _off_same() -> void:
	FloorMap.SHOOT_OVER = false
	var map = M.map
	var diff := 0
	var flew := 0
	for ty in map.h:
		for tx in map.w:
			if map.sight_at(tx, ty) != map.open_at(tx, ty):
				diff += 1
			var x: float = tx + 0.5
			var y: float = ty + 0.5
			if (tx + ty) % 3 == 0 and map.flies(x, y, h.RADIUS) != map.fits(x, y, h.RADIUS):
				flew += 1
	var end: Vector2 = h.world + Vector2(0.5, 0.0)
	var same: bool = h.kit.across(h.world, end, Vector2.RIGHT, 9.0, 0.15) == end
	_line(diff == 0 and flew == 0 and same, "floor %d, the switch OFF: every one of its %d tiles seen over as before (%d otherwise), flown over as before (%d otherwise); a roll ends as before (%s)" % [map.depth, map.w * map.h, diff, flew, same])


# --- the tests ---

func _switch(on: bool) -> void:
	FloorMap.SHOOT_OVER = on


func _stand(at: Vector2, face: Vector2) -> void:
	h.world = at
	h._place()
	h._turn(face.normalized())
	h.life = h.max_life
	h.mana = 1e6
	h._invuln = 0.0
	h.kit.cd = [0.0, 0.0, 0.0]
	h.kit.charges = h.kit.max_charges.duplicate()
	h.kit.attack = {}
	h.kit.windup = {}
	h.kit.queued = {}
	h.kit.shots.clear()
	# (the Ranger's traps from a roll before: gone)
	if "traps" in h.kit:
		h.kit.traps.clear()


static func _hold(m) -> void:
	if not is_instance_valid(m) or m.dead:
		return
	m.speed = 0.0
	m.state = "recover"
	m._t = 1e9
	m._cd = 1e9


func _foe(at: Vector2, face: Vector2):
	var m = M._monsters.call_up(kind, at, 900, face)
	if m == null:
		return null
	m.xp = 0
	m.max_life = 50000.0
	m.life = m.max_life
	_hold(m)
	return m


func _gone(m) -> void:
	if is_instance_valid(m):
		m.queue_free()
	M._monsters.list = M._monsters.list.filter(func(o): return o != m and is_instance_valid(o))


## The camera on the middle of the two, for the pictures.
func _look_at(a: Vector2, b: Vector2) -> void:
	var cam: Camera2D = M.get_viewport().get_camera_2d()
	cam.top_level = true
	var mid := (a + b) / 2.0
	cam.global_position = Iso.to_screen(mid.x, mid.y)


func _look_back() -> void:
	var cam: Camera2D = M.get_viewport().get_camera_2d()
	cam.top_level = false
	cam.position = Vector2.ZERO


## `secs` of the game, a picture each frame (with --film=1, `name` given), else simply waited; `until` ends it early.
func _run(secs: float, name: String, until: Callable, first := 0) -> void:
	var frames := int(secs * 30.0)
	if film and name != "":
		DirAccess.make_dir_recursive_absolute("%s/film_%s" % [dir, name])
	for f in frames:
		if film and name != "":
			await M._snap("%s/film_%s/%03d.png" % [dir, name, first + f])
		else:
			await M.get_tree().process_frame
		if until.is_valid() and until.call() and not (film and name != ""):
			break


## The enemy across: seen, aimed at, struck by his arrow, and its arrow striking him. `see`, `hit`, `hurt`: what is wanted.
func _across_test(what: String, p: Array, on: bool, see: bool, hit: bool, hurt: bool, name: String) -> void:
	_switch(on)
	var a: Vector2 = p[0]
	var b: Vector2 = p[1]
	var tag := "%s, the switch %s" % [what, "ON" if on else "OFF"]
	_stand(a, b - a)
	var m = _foe(b, a - b)
	if m == null:
		_line(false, "%s: no %s to call up" % [tag, kind])
		return
	_look_at(a, b)
	await M._wait(0.4)
	var seen: bool = M.sight.visible_now[floori(b.y) * M.map.w + floori(b.x)] == 1 and m.seen and m.visible
	var aim: bool = M._monsters.friend_sees(h.world, m)
	# (behind a real wall a ray of his sight may still come round its end to the enemy's tile: there, that it may not be aimed at)
	_line((seen == see or not see) and aim == see, "%s: the enemy across seen %s, may be aimed at %s (wanted %s)" % [tag, seen, aim, see])
	# (his arrow)
	if on and film and name != "":
		await M._snap("%s/%s_before.png" % [dir, name])
	var life0: float = m.life
	h.kit._use_basic(b)
	var last := [Vector2.INF]
	var got := func() -> bool:
		if not h.kit.shots.is_empty():
			last[0] = Vector2(h.kit.shots[0]["x"], h.kit.shots[0]["y"])
		return m.life < life0 or (h.kit.windup.is_empty() and h.kit.shots.is_empty())
	await _run(1.6 if on and name != "" else 1.4, name if on else "", got)
	if not on and film and name != "":
		await M._snap("%s/%s_off.png" % [dir, name])
	var struck: bool = is_instance_valid(m) and m.life < life0
	_line(struck == hit, "%s: his arrow over it hits %s (wanted %s; last seen in flight at %s)" % [tag, struck, hit, str(last[0])])
	if on and film and name != "":
		await M._snap("%s/%s_hit.png" % [dir, name])
	# (its arrow at him)
	_hold(m)
	_stand(a, b - a)
	var hl: float = h.life
	# (his dodge and his block out of it for this one shot: the line asks whether the arrow flies over the gap to him, and a dodge
	# rolled as it reached him (the Ranger's own, hero.gd hurt_by) made it miss about one run in five with the gap's rule right)
	var keep_dodge: float = float(h.stats.get("dodge", 0.0))
	var keep_block: float = float(h.stats.get("block_chance", 0.0))
	h.stats["dodge"] = 0.0
	h.stats["block_chance"] = 0.0
	h.haste_t = 0.0
	var no_dodge: bool = h.dodge_chance() == 0.0
	M._monsters.shoot(m, (a - b).normalized(), 9.0, 14.0, 4.0)
	var hurt_now := func() -> bool: return h.life < hl or M._monsters._arrows.is_empty()
	await _run(1.8, name + "_back" if on and name != "" else "", hurt_now)
	var took: bool = h.life < hl
	h.stats["dodge"] = keep_dodge
	h.stats["block_chance"] = keep_block
	if not no_dodge:
		print("SHOOTOVER   (his dodge could not be taken out of it: %.3f)" % h.dodge_chance())
	_line(took == hurt, "%s: the enemy's arrow over it hits him %s (wanted %s)" % [tag, took, hurt])
	_gone(m)
	_look_back()
	await M._wait(0.2)


## His roll from one spot toward the other: where it ends, and that he can stand there.
func _roll_test(what: String, p: Array, on: bool, cross: bool, name: String) -> void:
	_switch(on)
	var a: Vector2 = p[0]
	var b: Vector2 = p[1]
	var tag := "%s, the switch %s" % [what, "ON" if on else "OFF"]
	# (he begins at the edge: as far toward the other spot as the ground goes)
	var u := (b - a).normalized()
	var s := a
	while M.map.fits(s.x + u.x * 0.1, s.y + u.y * 0.1, h.RADIUS):
		s += u * 0.1
	s -= u * 0.3
	_stand(s, u)
	_look_at(s, b)
	await M._wait(0.3)
	if on and film and name != "":
		await M._snap("%s/%s_before.png" % [dir, name])
	# (half a second of him standing at the edge first, in the film)
	await _run(0.5, name if on else "", Callable())
	h.kit._use_evasive(b, u)
	await _run(1.0, name if on else "", Callable(), 15)
	var end: Vector2 = h.world
	var safe: bool = M.map.fits(end.x, end.y, h.RADIUS) and M.map.walkable(floori(end.x), floori(end.y))
	var over: bool = _seq(s, end).contains("P")
	_line(safe and over == cross, "%s: from (%.2f, %.2f) he ends at (%.2f, %.2f): over the gap %s (wanted %s), on ground he may stand on %s" % [tag, s.x, s.y, end.x, end.y, over, cross, safe])
	if on and film and name != "":
		await M._snap("%s/%s_after.png" % [dir, name])
	_look_back()
	await M._wait(0.3)


## A leap aimed at the middle of the open water (kit.gd _reach_point, as the Lunge and every aimed leap and blink find where they
## come down): on ground he may stand on, never in the water.
func _leap_test(what: String, p: Array, on: bool) -> void:
	_switch(on)
	var a: Vector2 = p[0]
	var b: Vector2 = p[1]
	_stand(a, b - a)
	var mid := (a + b) / 2.0
	var land: Vector2 = h.kit._reach_point(mid, 6.0)
	var safe: bool = M.map.fits(land.x, land.y, h.RADIUS)
	_line(safe, "%s, the switch %s: aimed at (%.2f, %.2f), it comes down at (%.2f, %.2f), on ground he may stand on %s" % [what, "ON" if on else "OFF", mid.x, mid.y, land.x, land.y, safe])
