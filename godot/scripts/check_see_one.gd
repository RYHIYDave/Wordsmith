## SEEN THROUGH THE SAME WAY ON EVERY FLOOR, ITS FILMS (`--only=seeone --floor=N --shots=<dir> --phone=1266x585 [--seeone=1]
## [--route=ax,ay,bx,by]`; look.gd SEE_ONE, his words, 6 Dec 2026: “And the walls go transparent differently in different levels”).
## On floor N the hero walks (as on a phone's stick) across the screen behind what stands in front of him: a row of 2 HALF + 1 tiles
## along the screen's width, at one depth, the one with the most of its tiles behind a wall or something tall (SEE_ONE's list of
## them, look.gd one_in_front), the nearest to where he comes in among those; there and back. Filmed at 15 frames a second,
## <dir>/f<N>_<today or one>/f*.png, for ffmpeg. The way is found with SEE_ONE on and printed, SEEONE route=...; `--route` walks that
## same way (the film of today). The monsters put by; he is not harmed.
## WITH FULL WALLS (`--fullwalls=1`, look.gd FULL_WALLS, its films: <dir>/f<N>_full/): one monster kept, waiting where it stands, set
## down behind a wall that stands in front of it (in sight of the way's middle, within FOE_NEAR of it, off the way), printed as
## foe=x,y; `--foe=x,y` sets it there (the film of today); and gold dropped behind a wall out of his reach, thing=x,y
## (`--thing=x,y`). And what the look made full: FULLWALLS floor N: pictures made full, in how long.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")

const HALF := 4
## (how far from where he comes in a way is looked for, tiles)
const NEAR := 45.0
var M
var h
var _k := 0
var _fdir := ""
var _fi := 0
## (how far from the way's middle the monster behind a wall is looked for, tiles; how far off the way at least)
const FOE_NEAR := 7.0
const FOE_OFF := 1.5
## (the gold dropped behind a wall: out of his reach as he walks the way, loot.gd PULL and a little; within THING_NEAR of its middle)
const THING_OFF := 3.8
const THING_NEAR := 10.0
var _foe = null


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	var n := int(M._arg("floor")) if M._arg("floor") != "" else 2
	var place := "floor%d" % n
	M.go_to(place, "down")
	await M._wait(0.3)
	var t := 0.0
	while (M.place != place or M._going) and t < 20.0:
		await M._wait(0.2)
		t += 0.2
	await M._wait(1.0)
	h.unhurt = true
	_away()
	var L = M.look
	var a := Vector2.INF
	var b := Vector2.INF
	if M._arg("route") != "":
		var q: PackedStringArray = M._arg("route").split(",")
		a = Vector2(float(q[0]), float(q[1]))
		b = Vector2(float(q[2]), float(q[3]))
	elif L.see_one:
		var r: Array = _route(L)
		if r.is_empty():
			print("SEEONE floor %d: no way behind anything found" % n)
			return
		a = r[0]
		b = r[1]
	else:
		print("SEEONE floor %d: the way is found with --seeone=1; give it with --route" % n)
		return
	var tag := "full" if L.full_walls else ("one" if L.see_one else "today")
	print("SEEONE floor %d (%s) route=%.1f,%.1f,%.1f,%.1f" % [n, tag, a.x, a.y, b.x, b.y])
	if L.full_walls:
		print("FULLWALLS floor %d: %d pictures made full in %.1f ms" % [n, L.full_made, L.full_usec / 1000.0])
	# (the monster behind a wall, with the full walls' films and the film of today that goes with them)
	if L.full_walls or M._arg("foe") != "":
		var f := Vector2.INF
		if M._arg("foe") != "":
			var q: PackedStringArray = M._arg("foe").split(",")
			f = Vector2(float(q[0]), float(q[1]))
		else:
			f = _foe_spot(L, a, b)
			# (the city's walls are its ground's pieces, not stands.gd's walls: there, behind any tall thing of the place)
			if f == Vector2.INF:
				f = _foe_spot(L, a, b, Vector2.INF, FOE_OFF, FOE_NEAR, false)
		if f == Vector2.INF:
			print("SEEONE floor %d: no monster's place behind a wall found" % n)
		else:
			_foe = _keep_one(f)
			print("SEEONE floor %d (%s) foe=%.1f,%.1f%s" % [n, tag, f.x, f.y, "" if _foe != null else " (no monster to set there)"])
		# (and gold dropped behind a wall, as it falls from a monster: what he must see, seen through its own small window)
		var g := Vector2.INF
		if M._arg("thing") != "":
			var q: PackedStringArray = M._arg("thing").split(",")
			g = Vector2(float(q[0]), float(q[1]))
		else:
			g = _foe_spot(L, a, b, f, THING_OFF, THING_NEAR)
			if g == Vector2.INF:
				g = _foe_spot(L, a, b, f, THING_OFF, THING_NEAR, false)
		if g != Vector2.INF:
			# (a heap of gold: a word would bring the guide's lesson over the films)
			M.loot._drop("gold", g, "gold:2", {"amount": 40})
			print("SEEONE floor %d (%s) thing=%.1f,%.1f" % [n, tag, g.x, g.y])
	# (his way: from a, on to b and back to a, the camera settled first; the floor's title gone)
	h.world = a
	h.position = Iso.to_screen(a.x, a.y)
	await M._wait(3.5)
	_away()
	_fdir = "%s/f%d_%s" % [dir, n, tag]
	DirAccess.make_dir_recursive_absolute(_fdir)
	var most := 0
	var foe_most := 0.0
	var th_most := 0
	await _roll(0.5)
	for to in [b, a]:
		var tt := 0.0
		while h.world.distance_to(to) > 0.25 and tt < 6.0:
			var w: Vector2 = (to - h.world).normalized()
			_steer(Iso.to_screen(w.x, w.y).normalized())
			await _roll(1.0 / 30.0)
			tt += 1.0 / 30.0
			most = maxi(most, L.one_open() if L.see_one else L.seen_through())
			foe_most = maxf(foe_most, L._ow_open2)
			th_most = maxi(th_most, L._ow_th.size())
		_steer(Vector2.ZERO)
		await _roll(0.4)
	print("SEEONE floor %d (%s): %d frames, at most %d things seen through at once%s%s" % [n, tag, _fi, most,
		" (and the walls by stands.gd's band)" if not L.see_one else "",
		(", the monster's window open at most %.2f, at most %d dropped things seen through" % [foe_most, th_most]) if _foe != null and L.see_one else ""])


## A row of 2 HALF + 1 tiles he may walk along the screen's width (world (1, -1)), within NEAR of where he comes in: the one with the
## most of its tiles behind something (a wall, a cliff, a house, a tall thing), the nearest of those.
func _route(L) -> Array:
	var map = M.map
	var start: Vector2 = h.world
	var best: Array = []
	var bs := 0
	var bd := INF
	for y in map.h:
		for x in map.w:
			var w := Vector2(x + 0.5, y + 0.5)
			var d := w.distance_to(start)
			if d > NEAR or not map.walkable(x, y):
				continue
			var ok := true
			for k in range(-HALF, HALF + 1):
				if not map.walkable(x + k, y - k):
					ok = false
					break
			if not ok or L.one_in_front(w) == 0:
				continue
			var sc := 0
			for k in range(-HALF, HALF + 1):
				if L.one_in_front(w + Vector2(k, -k)) > 0:
					sc += 1
			if sc > bs or (sc == bs and d < bd):
				bs = sc
				bd = d
				best = [w + Vector2(-HALF, HALF), w + Vector2(HALF, -HALF)]
	return best


## (FULL_WALLS' films) A place for a monster behind a wall: open ground he can stand on, something of the place in front of it (look.gd
## one_in_front, a wall), in sight of the way's middle, within FOE_NEAR of it and FOE_OFF off the way; the nearest to the way's middle.
func _foe_spot(L, a: Vector2, b: Vector2, skip := Vector2.INF, off := FOE_OFF, near := FOE_NEAR, walls := true) -> Vector2:
	var map = M.map
	var mid := (a + b) * 0.5
	var best := Vector2.INF
	var bd := INF
	for y in range(int(mid.y - near), int(mid.y + near) + 1):
		for x in range(int(mid.x - near), int(mid.x + near) + 1):
			var w := Vector2(x + 0.5, y + 0.5)
			var d := w.distance_to(mid)
			if d > near or not map.walkable(x, y) or d >= bd or (skip != Vector2.INF and w.distance_to(skip) < 2.0):
				continue
			# (off the way: its distance from the line a-b)
			var t := clampf((w - a).dot(b - a) / (b - a).length_squared(), 0.0, 1.0)
			if w.distance_to(a + (b - a) * t) < off:
				continue
			if L.one_in_front(w, walls) == 0 or not M._monsters.sees(mid, w):
				continue
			best = w
			bd = d
	return best


## (FULL_WALLS' films) One of the floor's monsters kept, set down at `w`, waiting there (it stands and looks at him); null if none.
func _keep_one(w: Vector2):
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and not m.held_in and not m.boss:
			m.world = w
			m.waits = true
			m.state = "sleep"
			return m
	return null


func _steer(s: Vector2) -> void:
	var T = M._touch
	if T != null and T.on:
		T.stick["active"] = s != Vector2.ZERO
		T.stick["dx"] = s.x
		T.stick["dy"] = s.y
	h.auto_dir = s


func _away() -> void:
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.held_in and m != _foe:
			m.world = Vector2(-500, -500)
			m.state = "sleep"


## Frames go by, every second one kept (15 a second).
func _roll(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.life = h.max_life
		_k += 1
		if _k % 2 == 0:
			await RenderingServer.frame_post_draw
			var img: Image = M.get_viewport().get_texture().get_image()
			img.save_png("%s/f%04d.png" % [_fdir, _fi])
			_fi += 1
