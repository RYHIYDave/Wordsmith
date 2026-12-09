## THE FRONT WALL'S END SEEN THROUGH WITH THE REST (`--only=frontcorner --shots=<dir> --phone=1266x585 [--film=1] [--floors=1,2,3,4,5]`;
## stands.gd FRONT_CORNER, his words, of Prison Level 1: “So this wall section on the front wall makes it look like a
## secret passage or something.  People are getting confusing.  Why doesn't it turn transparent like the rest?”).
## 1. HIS PLACE: floor 1, the room with the two chests and the shaft of light, the hero by its left end (54.5, 132.5), the front
##    wall's last two faces beside him (tiles (52, 133) and (53, 133)): with the switch off they stand whole by the faded stretch
##    (as on his phone), with it on they are seen through with the rest; the room's left wall (a back wall to him) whole either
##    way. <dir>/before.png, <dir>/after.png, at the phone's size. And stands.gd's own band (_want, where the look's window is not
##    used) the same: the corner whole with it off, faint with it on.
## 2. FLOORS 1 TO 5, every place he can stand within two tiles of a wall: what his window cuts with the switch off and on (look.gd
##    _one_window's rule, worked out for each place, not drawn): a face newly seen through is never a back wall to him, never
##    a face turned toward him; and a face left whole next to a seen-through face of the same wall, both well inside his window
##    (THE LONE BLOCK), counted off and on: none with it on. One line a floor, FRONTCORNER floor N.
## 3. PICTURES of four other places (a corner or a wall's end on floors 2 to 5, a narrow way among them), off and on:
##    <dir>/c<k>_off.png, <dir>/c<k>_on.png, and where, FRONTCORNER corner k.
## 4. `--film=1`: with it on, he walks on floor 1 down to the room's left end, where he stood, and along its front wall and back;
##    then on floor 4 along a front wall to its end and back; 15 frames a second:
##    <dir>/walk/f*.png, for ffmpeg.
## Each line FRONTCORNER ... ok / FAIL ..., and FRONTCORNER DONE n of m.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Stands := preload("res://scripts/stands.gd")

var M
var h
var _ok := 0
var _all := 0
var _k := 0
var _fi := 0
var _fdir := ""


func _line(ok: bool, what: String) -> void:
	_all += 1
	if ok:
		_ok += 1
	print("FRONTCORNER %s %s" % ["ok" if ok else "FAIL", what])


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	h.walked = 1000.0
	M.loot.taught = true
	var was: bool = Stands.front_corner
	await _go("floor1")
	await _his_place(dir)
	var floors: PackedStringArray = (M._arg("floors") if M._arg("floors") != "" else "1,2,3,4,5").split(",")
	var picks: Array = []
	for f in floors:
		var n := int(f)
		if n != 1:
			await _go("floor%d" % n)
		var best = _scan(n)
		if n != 1 and best != null:
			picks.append([n, best])
	var k := 0
	for p in picks:
		if k >= 4:
			break
		k += 1
		await _go("floor%d" % p[0])
		var w: Vector2 = p[1][0]
		print("FRONTCORNER corner %d: floor %d at (%.1f, %.1f), %s" % [k, p[0], w.x, w.y, p[1][1]])
		await _pair(w, "%s/c%d" % [dir, k])
	if M._arg("film") == "1":
		await _go("floor1")
		await _walk(dir)
	Stands.front_corner = was
	print("FRONTCORNER DONE %d of %d" % [_ok, _all])


func _go(place: String) -> void:
	if M.place != place:
		M.go_to(place, "down")
		var t := 0.0
		while (M.place != place or M._going) and t < 20.0:
			await M._wait(0.2)
			t += 0.2
	await M._wait(1.5)
	M.loot.taught = true
	_away()


func _away() -> void:
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.held_in:
			m.world = Vector2(-500, -500)
			m.state = "sleep"


func _put(w: Vector2) -> void:
	h.world = w
	h.position = Iso.to_screen(w.x, w.y)


## The screen as it is, at the phone's size.
func _shot(path: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(path)


## The wall whose face turned `side` stands on tile `t`, -1 none.
func _wall(t: Vector2i, side: int) -> int:
	var st = M.look.stands
	for i in st._walls.size():
		var bk: Vector3i = st._backs[i]
		if bk.x == t.x and bk.y == t.y and st._side(i) == side:
			return i
	return -1


## How open his window is on wall `wi` now (0 whole, 1 seen through).
func _open(wi: int) -> float:
	var L = M.look
	if wi < 0 or not is_instance_valid(L.stands._walls[wi]):
		return -1.0
	var e: Dictionary = L._ow.get(L.stands._walls[wi].get_instance_id(), {})
	return float(e.get("a", 0.0))


func _his_place(dir: String) -> void:
	var L = M.look
	var st = L.stands
	var at := Vector2(54.5, 132.5)
	_put(at)
	Stands.front_corner = false
	await M._wait(2.0)
	_away()
	await M._wait(0.6)
	var corner := _wall(Vector2i(52, 133), Stands.FACE_LEFT)
	var next := _wall(Vector2i(53, 133), Stands.FACE_LEFT)
	var on_run := _wall(Vector2i(55, 133), Stands.FACE_LEFT)
	var backs: Array = []
	for ty in range(128, 133):
		backs.append(_wall(Vector2i(52, ty), Stands.FACE_RIGHT))
	_line(corner >= 0 and next >= 0 and on_run >= 0 and not backs.has(-1), "his place found: the front wall's end (52, 133) and (53, 133), turned to screen-left, the run on from it, the left wall (52, 128 to 132) turned to screen-right (walls %d, %d, %d; %s)" % [corner, next, on_run, backs])
	var bo := [_open(corner), _open(next), _open(on_run)]
	await _shot(dir + "/before.png")
	_line(bo[0] == 0.0 and bo[1] == 0.0 and bo[2] == 1.0, "switch off (as on his phone): the end's two faces whole (%.2f, %.2f) by the faded run (%.2f)" % bo)
	Stands.front_corner = true
	await M._wait(0.6)
	var ao := [_open(corner), _open(next), _open(on_run)]
	var bw := 0.0
	for b in backs:
		bw = maxf(bw, _open(b))
	await _shot(dir + "/after.png")
	_line(ao[0] == 1.0 and ao[1] == 1.0 and ao[2] == 1.0, "switch on: the end's two faces seen through (%.2f, %.2f) with the run (%.2f)" % ao)
	_line(bw == 0.0, "switch on: the room's left wall, a back wall to him, whole (most open %.2f)" % bw)
	# (stands.gd's own band, where the look's window is not used: _want for him there)
	var hd: float = at.x + at.y
	var hp := Iso.to_screen(at.x, at.y)
	Stands.front_corner = false
	var w_off: float = st._want(st._tops[corner], st._backs[corner], st._depths[corner], hp, hd, at, Stands.ACROSS, 0.6, corner)
	Stands.front_corner = true
	var w_on: float = st._want(st._tops[corner], st._backs[corner], st._depths[corner], hp, hd, at, Stands.ACROSS, 0.6, corner)
	var w_back: float = st._want(st._tops[backs[4]], st._backs[backs[4]], st._depths[backs[4]], hp, hd, at, Stands.ACROSS, 0.6, backs[4])
	_line(w_off == 1.0 and w_on == Stands.FAINT and w_back == 1.0, "stands.gd's own band: the end whole off (%.2f), faint on (%.2f); the left wall beside him whole on (%.2f)" % [w_off, w_on, w_back])


## What his window would cut with him at `w` (look.gd _one_window's rule for him, without its easing): {wall index: [off, on]}, the
## walls it meets; and the oval's reach on each, [its middle's distance in the oval, 0 to 1 at its edge].
func _cuts(w: Vector2) -> Dictionary:
	var L = M.look
	var st = L.stands
	var hp := Iso.to_screen(w.x, w.y)
	var win := Rect2(hp - Vector2(L.ONE_RX, L.ONE_UP), Vector2(L.ONE_RX * 2.0, L.ONE_UP + L.ONE_DOWN))
	var near := {}
	L._one_near(win, near)
	var out := {}
	for id in near:
		var e: Dictionary = L._ow[id]
		var wi: int = e["wall"]
		var n = e["node"]
		if wi < 0 or not is_instance_valid(n) or not n.visible or not L._one_box(n).intersects(win):
			continue
		var back: bool = L._one_back(wi, w)
		var off: bool = n.position.y > hp.y and not back
		var on: bool = (n.position.y > hp.y or st.away(wi, w)) and not back
		# (the face's middle: halfway up it, beside its tile's top corner on its own side)
		var side: int = st._side(wi)
		var c: Vector2 = st._tops[wi] + Vector2(-16.0 if side == Stands.FACE_LEFT else (16.0 if side == Stands.FACE_RIGHT else 0.0), -24.0)
		var o := c - hp
		var r := (o / Vector2(L.ONE_RX, L.ONE_DOWN if o.y > 0.0 else L.ONE_UP)).length()
		out[wi] = [off, on, back, side, r]
	return out


## FLOORS 1 TO 5: every place he can stand within two tiles of a wall. Returns the place with the most lone blocks with the switch
## off (and none on) for the pictures: [where, what].
func _scan(n: int):
	var map = M.map
	var st = M.look.stands
	Stands.front_corner = true
	var sides := [0, 0, 0]
	for i in st._walls.size():
		var s: int = st._side(i)
		sides[s if s <= 2 else 0] += 1
	var spots := 0
	var newly := 0
	var bad_back := 0
	var bad_toward := 0
	var lone_off := 0
	var lone_on := 0
	var deepest := 0.0
	var best = null
	var best_k := 0
	for y in map.h:
		for x in map.w:
			if not map.walkable(x, y):
				continue
			var by := false
			var narrow: bool = (map.tile(x - 1, y) == 2 and map.tile(x + 1, y) == 2) or (map.tile(x, y - 1) == 2 and map.tile(x, y + 1) == 2)
			for dy in range(-2, 3):
				for dx in range(-2, 3):
					if map.tile(x + dx, y + dy) == 2:
						by = true
			if not by:
				continue
			spots += 1
			var w := Vector2(x + 0.5, y + 0.5)
			var c := _cuts(w)
			# (where each face of a wall run is: side, tile)
			var at := {}
			for wi in c:
				var bk: Vector3i = st._backs[wi]
				at[Vector3i(bk.x, bk.y, c[wi][3])] = wi
			var lo := 0
			var ln := 0
			var ends := ""
			for wi in c:
				var q: Array = c[wi]
				if q[1] and not q[0]:
					newly += 1
					var bk: Vector3i = st._backs[wi]
					if q[2]:
						bad_back += 1
					if (q[3] == Stands.FACE_LEFT and w.y >= bk.y + 1) or (q[3] == Stands.FACE_RIGHT and w.x >= bk.x + 1) or q[3] == 0:
						bad_toward += 1
					deepest = maxf(deepest, (w.x + w.y) - st._depths[wi])
				# (THE LONE BLOCK: a face left whole, not a back wall, beside a seen-through face of the same run, both well inside)
				if q[3] == 0 or q[4] >= 0.5 or q[2]:
					continue
				var bk: Vector3i = st._backs[wi]
				var nbs: Array = [Vector3i(bk.x - 1, bk.y, q[3]), Vector3i(bk.x + 1, bk.y, q[3])] if q[3] == Stands.FACE_LEFT else [Vector3i(bk.x, bk.y - 1, q[3]), Vector3i(bk.x, bk.y + 1, q[3])]
				for nb in nbs:
					if not at.has(nb):
						continue
					var p: Array = c[at[nb]]
					if p[4] >= 0.5:
						continue
					if not q[0] and p[0]:
						lo += 1
						ends = "the end of a wall turned to screen-%s" % ("left" if q[3] == Stands.FACE_LEFT else "right")
					if not q[1] and p[1]:
						ln += 1
			lone_off += lo
			lone_on += ln
			# (for the pictures: by a run's very end, a narrow way first on floor 4)
			var k := lo * (3 if (narrow and n == 4) else 1) * (2 if _run_end(w) else 1)
			if ln == 0 and k > best_k:
				best_k = k
				best = [w, ends + (", a narrow way" if narrow else "") + (", by its very end" if _run_end(w) else "")]
	_line(bad_back == 0 and bad_toward == 0, "floor %d: %d places he can stand by a wall; faces newly seen through with it on: %d (back walls to him among them %d, faces turned toward him %d; at most %.1f tiles short of his depth); faces read: %d turned to screen-left, %d to screen-right, %d left to their depth as today (a flat wall across a corner, a wall's top)" % [n, spots, newly, bad_back, bad_toward, deepest, sides[1], sides[2], sides[0]])
	_line(lone_on == 0, "floor %d: THE LONE BLOCK (a whole face by a seen-through face of the same wall, well inside his window): %d with it off, %d with it on" % [n, lone_off, lone_on])
	Stands.front_corner = false
	return best


## Whether the tile at `w` is by the very end of a front wall run (a wall tile diagonal to it, below-left or above-right on the
## screen, with no wall beside it toward him).
func _run_end(w: Vector2) -> bool:
	var map = M.map
	var x := floori(w.x)
	var y := floori(w.y)
	for d in [Vector2i(-1, 1), Vector2i(1, -1), Vector2i(-2, 1), Vector2i(1, -2)]:
		if map.tile(x + d.x, y + d.y) == 2 and map.tile(x + d.x + 1, y + d.y) != 2 and map.tile(x + d.x, y + d.y + 1) != 2:
			return true
	return false


func _pair(w: Vector2, tag: String) -> void:
	_put(w)
	Stands.front_corner = false
	await M._wait(1.6)
	_away()
	await M._wait(0.6)
	await _shot(tag + "_off.png")
	Stands.front_corner = true
	await M._wait(0.6)
	await _shot(tag + "_on.png")
	Stands.front_corner = false


## The film: with it on, on floor 1 down along his room's left wall to its end, where he stood, along the front wall as far as
## the ledge he stands on goes, and back; then on floor 4 along a front wall to its end and back (FILM4).
const FILM4 := [Vector2(34.5, 133.5), Vector2(34.5, 127.5), Vector2(34.5, 133.5)]
func _walk(dir: String) -> void:
	Stands.front_corner = true
	_fdir = dir + "/walk"
	DirAccess.make_dir_recursive_absolute(_fdir)
	# (the ledge he stood on there is stepped down from at its far side, not walked off along the front wall)
	await _way([Vector2(53.5, 127.5), Vector2(53.5, 131.5), Vector2(54.5, 132.5), Vector2(54.5, 130.5), Vector2(55.4, 130.5), Vector2(54.5, 130.5),
		Vector2(54.5, 132.5), Vector2(53.5, 131.5), Vector2(53.5, 129.6)], 2)
	await _go("floor4")
	await _way(FILM4, -1)
	print("FRONTCORNER film: %d frames" % _fi)


## He walks `way` (as on a phone's stick), filmed; a moment's stop at its `stop`th place.
func _way(way: Array, stop: int) -> void:
	_put(way[0])
	await M._wait(2.0)
	_away()
	await _roll(0.6)
	for i in range(1, way.size()):
		var to: Vector2 = way[i]
		var t := 0.0
		while h.world.distance_to(to) > 0.15 and t < 5.0:
			var d: Vector2 = (to - h.world).normalized()
			_steer(Iso.to_screen(d.x, d.y).normalized())
			await _roll(1.0 / 30.0)
			t += 1.0 / 30.0
		if h.world.distance_to(to) > 0.15:
			_line(false, "the film's way walked: (%.1f, %.1f) not reached, at (%.2f, %.2f)" % [to.x, to.y, h.world.x, h.world.y])
			break
		if i == stop:
			_steer(Vector2.ZERO)
			await _roll(1.0)
	_steer(Vector2.ZERO)
	await _roll(0.8)


func _steer(s: Vector2) -> void:
	var T = M._touch
	if T != null and T.on:
		T.stick["active"] = s != Vector2.ZERO
		T.stick["dx"] = s.x
		T.stick["dy"] = s.y
	h.auto_dir = s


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
			M.get_viewport().get_texture().get_image().save_png("%s/f%04d.png" % [_fdir, _fi])
			_fi += 1

