## SEEN THROUGH THE SAME WAY ON EVERY FLOOR, ITS FILMS (`--only=seeone --floor=N --shots=<dir> --phone=1266x585 [--seeone=1]
## [--route=ax,ay,bx,by]`; look.gd SEE_ONE, his words, 6 Dec 2026: “And the walls go transparent differently in different levels”).
## On floor N the hero walks (as on a phone's stick) across the screen behind what stands in front of him: a row of 2 HALF + 1 tiles
## along the screen's width, at one depth, the one with the most of its tiles behind a wall or something tall (SEE_ONE's list of
## them, look.gd one_in_front), the nearest to where he comes in among those; there and back. Filmed at 15 frames a second,
## <dir>/f<N>_<today or one>/f*.png, for ffmpeg. The way is found with SEE_ONE on and printed, SEEONE route=...; `--route` walks that
## same way (the film of today). The monsters put by; he is not harmed.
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
	var tag := "one" if L.see_one else "today"
	print("SEEONE floor %d (%s) route=%.1f,%.1f,%.1f,%.1f" % [n, tag, a.x, a.y, b.x, b.y])
	# (his way: from a, on to b and back to a, the camera settled first; the floor's title gone)
	h.world = a
	h.position = Iso.to_screen(a.x, a.y)
	await M._wait(3.5)
	_away()
	_fdir = "%s/f%d_%s" % [dir, n, tag]
	DirAccess.make_dir_recursive_absolute(_fdir)
	var most := 0
	await _roll(0.5)
	for to in [b, a]:
		var tt := 0.0
		while h.world.distance_to(to) > 0.25 and tt < 6.0:
			var w: Vector2 = (to - h.world).normalized()
			_steer(Iso.to_screen(w.x, w.y).normalized())
			await _roll(1.0 / 30.0)
			tt += 1.0 / 30.0
			most = maxi(most, L.one_open() if L.see_one else L.seen_through())
		_steer(Vector2.ZERO)
		await _roll(0.4)
	print("SEEONE floor %d (%s): %d frames, at most %d things seen through at once%s" % [n, tag, _fi, most,
		" (and the walls by stands.gd's band)" if not L.see_one else ""])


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


func _steer(s: Vector2) -> void:
	var T = M._touch
	if T != null and T.on:
		T.stick["active"] = s != Vector2.ZERO
		T.stick["dx"] = s.x
		T.stick["dy"] = s.y
	h.auto_dir = s


func _away() -> void:
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.held_in:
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
