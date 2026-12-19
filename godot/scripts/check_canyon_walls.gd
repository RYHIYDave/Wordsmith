## THE CANYON WALLS, RUN ALONG (`--only=canyonwalls --lay=<laying> --starts=<ABS file> --shots=<ABS dir> [--angles=30,45,60]
## [--film=x,y,way,angle]`). His words, 18 Dec 2026: “The collision on canyon walls is bad”. On one laying of a level (floor8v3 and its
## _n1 to _n3, Echo Canyon; floor7v3, the Ledge Road; or any other floor, to see that nothing there got worse), its monsters taken off:
## from each place along its walls (`--starts`, a JSON list of [x, y], made by tools/canyon_walls.ts), the hero run along the wall
## both ways, the stick held at each of the angles into the wall, as the phone's stick moves him (touch.gd: `auto_dir`, his way on
## the screen), for up to RUN seconds or ALONG tiles along it.
##   The wall's way is felt each frame: of DIRS ways round him, those in which his body would not fit a little further on are the
##   wall's; the stick is held at the angle into the wall from the way along it.
##   A SNAG is a frame in which he went the stick's way less than a quarter of what was open to him: of the ways within 80 degrees
##   of the stick's, the one his body fits a step on that goes furthest the stick's way (so a corner that closes before the stick is
##   no snag: a real body stops there too). Snags in a row are one snag; one of SNAG_DEAD frames or more is a dead stop.
## Out: a line a start (CWALL ...), then CWALL DONE with the counts; <shots>/cwall_<laying>.json with every snag's place.
## `--film=x,y,way,angle`: one run only, from (x, y), along the wall one way (1 or -1), its frames pictured at the phone's size
## (<shots>/film/f_####.png); the camera on him as the game has it.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const FloorMap := preload("res://scripts/floor_map.gd")
const RUN := 3.0
const ALONG := 7.0
const DIRS := 24
const PROBE := 0.12
const SNAG_DEAD := 3

var M
var h
var dir := ""
var lay := ""


func _place_of(l: String) -> String:
	var i := l.find("v")
	return l.substr(0, i) if i > 0 else (l.split("_")[0] if "_" in l else l)


func _quiet() -> void:
	M.loot.offer = ""
	if M._inv != null and M._inv.visible:
		M._inv.toggle()
	if M._hud != null:
		M._hud.card = {}
		M._hud.floor_card = {}
	if M.guide != null:
		M.guide._speak = {}


## The way into the wall from `p`, of his body's: the mean of the ways round him in which it would not fit PROBE on (ZERO: none).
func _into(p: Vector2) -> Vector2:
	return _into_at(p, PROBE)


func _into_at(p: Vector2, far: float) -> Vector2:
	var s := Vector2.ZERO
	for k in DIRS:
		var u := Vector2.from_angle(TAU * k / DIRS)
		if not M.map.fits(p.x + u.x * far, p.y + u.y * far, h.RADIUS):
			s += u
	return s.normalized() if s.length() > 1e-6 else Vector2.ZERO


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	h.unhurt = true
	M.loot.taught = true
	M.loot.ring_lit = true
	M.visit_roll = false
	if M._touch != null:
		M._touch.on = false
	# (run without a screen, `--headless`: nothing drawn over the floor, whose pictures it has none of)
	if DisplayServer.get_name() == "headless" and M._hud != null and M._hud is CanvasItem:
		M._hud.visible = false
	lay = M._arg("lay")
	var place := _place_of(lay)
	var NF = preload("res://scripts/new_floor.gd")
	NF.on = true
	M.visit_keep = {"place": place, "seed": 1, "layout": lay}
	_quiet()
	M.go_to(place, "start")
	await M._wait(3.0)
	var got: String = M.files_of(place)
	print("CWALL %s: laid from %s (%s)" % [lay, got, "as asked" if got == lay else "NOT AS ASKED"])
	var keep: Array = []
	if M._arg("chase") != "":
		# (THE CHASE: the pack nearest the place he runs from kept, the rest taken off)
		var q: PackedStringArray = M._arg("chase").split(",")
		var at := Vector2(float(q[0]), float(q[1]))
		var near: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.boss and not m.dead)
		near.sort_custom(func(a, b): return a.world.distance_to(at) < b.world.distance_to(at))
		keep = near.slice(0, int(q[2]) if q.size() > 2 else 6)
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not keep.has(m):
			m.visible = false
			m.queue_free()
			M._monsters.list.erase(m)
	await M._wait(0.3)
	if M._arg("film") != "":
		await _film()
		return
	if M._arg("at") != "":
		await _pictures()
		return
	if M._arg("moves") != "":
		await _moves()
		return
	if M._arg("chase") != "":
		await _chase(keep)
		return
	# (`--line=ax,ay,bx,by`: along that line, every twentieth of a tile, where something flying is first stopped (FloorMap.SHOOT_OVER
	# on), for a body of 0.1 and for his; and where his body first does not fit)
	if M._arg("line") != "":
		var q: PackedStringArray = M._arg("line").split(",")
		var la := Vector2(float(q[0]), float(q[1]))
		var lb := Vector2(float(q[2]), float(q[3]))
		var was_so: bool = FloorMap.SHOOT_OVER
		FloorMap.SHOOT_OVER = true
		for r in [0.1, h.RADIUS]:
			var k := int(ceil(la.distance_to(lb) * 20.0))
			var stop := "never"
			var nofit := "never"
			for i in range(0, k + 1):
				var p := la.lerp(lb, float(i) / k)
				if stop == "never" and not M.map.flies(p.x, p.y, r):
					stop = str(p)
				if nofit == "never" and not M.map.fits(p.x, p.y, r):
					nofit = str(p)
			print("CWALL LINE %s r %.2f round_rock %s: first stopped flying at %s; first not fitting at %s" % [lay, r, M.map.round_rock, stop, nofit])
		FloorMap.SHOOT_OVER = was_so
		return
	# (`--grid=x0,y0,x1,y1`: fits for his body every tenth of a tile across that box, to set beside tools/canyon_walls.ts's own)
	if M._arg("grid") != "":
		var g: PackedStringArray = M._arg("grid").split(",")
		var out := PackedByteArray()
		var n := 0
		for j in range(int(float(g[1]) * 10), int(float(g[3]) * 10)):
			for i in range(int(float(g[0]) * 10), int(float(g[2]) * 10)):
				out.append(1 if M.map.fits((i + 0.5) / 10.0, (j + 0.5) / 10.0, h.RADIUS) else 0)
				n += 1
		var f := FileAccess.open("%s/grid_%s_%s.bin" % [dir, lay, "on" if M.map.round_rock else "off"], FileAccess.WRITE)
		f.store_buffer(out)
		f.close()
		print("CWALL GRID %s: %d places, round_rock %s" % [lay, n, M.map.round_rock])
		return
	var starts = JSON.parse_string(FileAccess.get_file_as_string(M._arg("starts")))
	var angles: Array = []
	for a in (M._arg("angles") if M._arg("angles") != "" else "30,45,60").split(","):
		angles.append(float(a))
	var snags: Array = []
	var runs := 0
	var dead := 0
	var frames := 0
	var slow := 0
	var t0 := Time.get_ticks_msec()
	for st in starts:
		var p := Vector2(float(st[0]), float(st[1]))
		if not M.map.fits(p.x, p.y, h.RADIUS):
			continue
		for way in [1.0, -1.0]:
			for ang in angles:
				var r: Dictionary = await _run(p, way, ang)
				runs += 1
				if M._arg("verbose") == "1":
					print("CWALL run %d from %s way %d at %d: %d frames, %d slow, %d snags, %.1f s in" % [runs, p, int(way), int(ang), int(r["frames"]), int(r["slow"]), (r["snags"] as Array).size(), (Time.get_ticks_msec() - t0) / 1000.0])
				frames += int(r["frames"])
				slow += int(r["slow"])
				for s in r["snags"]:
					snags.append(s)
					if int(s[3]) >= SNAG_DEAD:
						dead += 1
	var places := {}
	for s in snags:
		places["%d,%d" % [floori(float(s[0])), floori(float(s[1]))]] = true
	print("CWALL DONE %s: %d runs, %d frames; %d snags (%d dead stops of %d frames or more) at %d tiles; %d slow frames; %.0f s" % [lay, runs, frames, snags.size(), dead, SNAG_DEAD, places.size(), slow, (Time.get_ticks_msec() - t0) / 1000.0])
	var f := FileAccess.open("%s/cwall_%s.json" % [dir, lay], FileAccess.WRITE)
	f.store_string(JSON.stringify({"lay": lay, "runs": runs, "frames": frames, "snags": snags, "dead": dead, "tiles": places.size(), "slow": slow}))
	f.close()


## One run from `p` along the wall, way `way` (1 or -1: which of its two), the stick `ang` degrees into it. {frames, slow, snags:
## [[x, y, angle, frames in a row], ...]}.
func _run(p: Vector2, way: float, ang: float, film := false) -> Dictionary:
	h.world = p
	h._place()
	h.auto_dir = Vector2.ZERO
	await M.get_tree().process_frame
	var n := _into(h.world)
	# (a place on the wall as it blocked before may stand off it as it blocks now: the wall felt for further out, and he set against it)
	if n == Vector2.ZERO:
		for far in [0.25, 0.4, 0.6, 0.9]:
			n = _into_at(h.world, far)
			if n != Vector2.ZERO:
				break
		if n == Vector2.ZERO:
			return {"frames": 0, "slow": 0, "snags": []}
		for i in 30:
			var to: Vector2 = M.map.slide(h.world, h.RADIUS, n * 0.04)
			if to == h.world:
				break
			h.world = to
		h._place()
		n = _into(h.world)
		if n == Vector2.ZERO:
			return {"frames": 0, "slow": 0, "snags": []}
	var along := Vector2(-n.y, n.x) * way
	var t := 0.0
	var went := 0.0
	var frames := 0
	var slow := 0
	var row := 0
	var at := Vector2.ZERO
	var snags: Array = []
	var a := deg_to_rad(ang)
	var k := 0
	while t < RUN and went < ALONG:
		var nn := _into(h.world)
		if nn != Vector2.ZERO:
			# (the way along kept turning the same way round as the wall turns)
			var al := Vector2(-nn.y, nn.x)
			along = al if al.dot(along) >= 0.0 else -al
			n = nn
		var want := along * cos(a) + n * sin(a)
		h.auto_dir = Iso.to_screen(want.x, want.y).normalized()
		_quiet()
		var was: Vector2 = h.world
		await M.get_tree().process_frame
		if film:
			await M._snap("%s/film/f_%04d.png" % [dir, k])
			k += 1
		var dt: float = M.get_process_delta_time()
		t += dt
		frames += 1
		var moved: Vector2 = h.world - was
		var on := moved.dot(along)
		went += maxf(0.0, on)
		# (what was open to him: of the ways within 80 degrees of the stick's, the one that would have taken him furthest the stick's way,
		# a step of his pace shortened by its turn; a corner that closes before the stick gives nothing, and is no snag)
		var step: float = h.SPEED * dt
		var wu: Vector2 = want.normalized()
		var could := 0.0
		for deg in [0.0, 20.0, -20.0, 40.0, -40.0, 60.0, -60.0, 80.0, -80.0]:
			var q: float = deg_to_rad(deg)
			var to: Vector2 = was + wu.rotated(q) * step * cos(q)
			if M.map.fits(to.x, to.y, h.RADIUS):
				could = maxf(could, (to - was).dot(wu))
		var gone: float = moved.dot(wu)
		if could > step * 0.15 and gone < could * 0.25:
			slow += 1
			if row == 0:
				at = was
			row += 1
		else:
			if row > 0:
				snags.append([at.x, at.y, ang, row])
			row = 0
	if row > 0:
		snags.append([at.x, at.y, ang, row])
	h.auto_dir = Vector2.ZERO
	return {"frames": frames, "slow": slow, "snags": snags}


## `--film=x,y,way,angle`: one run, its frames pictured.
func _film() -> void:
	var q: PackedStringArray = M._arg("film").split(",")
	DirAccess.make_dir_recursive_absolute(dir + "/film")
	if M._hud != null and M._hud is CanvasItem:
		M._hud.visible = false
	var r: Dictionary = await _run(Vector2(float(q[0]), float(q[1])), float(q[2]), float(q[3]), true)
	print("CWALL FILM %s: %d frames, %d slow, snags %s" % [lay, int(r["frames"]), int(r["slow"]), str(r["snags"])])


## `--at=x,y,name;x,y,name;...`: a picture at each, the game's own size at the phone's frame, the hero standing at (x, y) (put there
## as he would stand: the nearest place he fits), the camera on him as the game has it: <shots>/at_<laying>_<name>.png.
func _pictures() -> void:
	if M._hud != null and M._hud is CanvasItem:
		M._hud.visible = false
	for q in M._arg("at").split(";"):
		var f: PackedStringArray = q.split(",")
		var p := Vector2(float(f[0]), float(f[1]))
		h.world = M._free_near(p)
		# (pressed into the nearest wall, as far as it lets his body go: where he stops against it)
		var n := Vector2.ZERO
		for far in [0.12, 0.25, 0.4, 0.6, 0.9, 1.3]:
			n = _into_at(h.world, far)
			if n != Vector2.ZERO:
				break
		if n != Vector2.ZERO:
			for i in 60:
				var to: Vector2 = M.map.slide(h.world, h.RADIUS, n * 0.03)
				if to.distance_to(h.world) < 1e-5:
					break
				h.world = to
		h.face = n if n != Vector2.ZERO else h.face
		h._place()
		_quiet()
		await M._wait(0.6)
		_quiet()
		await M._snap("%s/at_%s_%s.png" % [dir, lay, f[2] if f.size() > 2 else "%d_%d" % [int(p.x), int(p.y)]])
		print("CWALL AT %s %s: he stands at %s" % [lay, q, h.world])


## `--moves=<n> --starts=<file> [--swipehold=1]`: THE ROLL, THE LUNGE AND A BLINK against the rock and over the drop's lip. From n of the
## places along the walls, each move made three ways (straight into the wall, and 45 degrees either side of that, into the corners
## and along the lip): the roll by the swipe (roll.gd, `auto_roll`), the Lunge by its own way in (`auto_lunge`, where he has no kit of
## his own), a blink as the roll's blink is made (roll.gd _end_of, then there at once). WRONG where it ends: where his body does not
## fit; with his middle on a tile of rock or of the drop; or stuck (no step of a quarter tile open to him any way round).
##   CWALL MOVES <move> <n> tries, <n> wrong     and each wrong one: CWALL MOVE WRONG ...
func _moves() -> void:
	var starts = JSON.parse_string(FileAccess.get_file_as_string(M._arg("starts")))
	var want := int(M._arg("moves"))
	var every := maxi(1, starts.size() / maxi(1, want))
	var tries := {"roll": 0, "lunge": 0, "blink": 0}
	var wrong := {"roll": 0, "lunge": 0, "blink": 0}
	var went := {"roll": 0, "lunge": 0, "blink": 0}
	var k := 0
	for idx in range(0, starts.size(), every):
		if k >= want:
			break
		var st = starts[idx]
		var p := Vector2(float(st[0]), float(st[1]))
		if not M.map.fits(p.x, p.y, h.RADIUS):
			continue
		var n := Vector2.ZERO
		for far in [0.12, 0.25, 0.4, 0.6, 0.9]:
			n = _into_at(p, far)
			if n != Vector2.ZERO:
				break
		if n == Vector2.ZERO:
			continue
		# (from out in the open, 2.5 tiles back from the wall (or 1.5), so that each move carries him into it)
		var back := p
		for d in [2.5, 1.5]:
			var b2: Vector2 = p - n * d
			if M.map.fits(b2.x, b2.y, h.RADIUS):
				back = b2
				break
		if back == p:
			continue
		k += 1
		p = back
		for turn in [0.0, 45.0, -45.0]:
			var dir := n.rotated(deg_to_rad(turn))
			# THE ROLL
			if h.roll != null:
				h.world = p
				h._place()
				h.roll.cd = 0.0
				h.auto_roll = p + dir * 3.0
				for f in 40:
					await M.get_tree().process_frame
					if h.roll.mv.is_empty() and h.auto_roll == Vector2.INF and f > 2:
						break
				tries["roll"] += 1
				wrong["roll"] += _judge("roll", p, dir)
				went["roll"] += 1 if h.world.distance_to(p) > 0.3 else 0
			# THE LUNGE (his own, where he has no kit)
			if h.kit == null:
				h.world = p
				h._place()
				h._lunge_cd = 0.0
				h.mana = 9999.0
				h.auto_lunge = p + dir * float(h.LUNGE["range"])
				for f in 60:
					await M.get_tree().process_frame
					if h._act != "lunge" and f > 2:
						break
				tries["lunge"] += 1
				wrong["lunge"] += _judge("lunge", p, dir)
				went["lunge"] += 1 if h.world.distance_to(p) > 0.3 else 0
			# A BLINK (the roll's: along the floor to the first wall, there at once)
			if h.roll != null:
				h.world = p
				h.world = h.roll._end_of(p, dir, 4.0)
				h._place()
				await M.get_tree().process_frame
				tries["blink"] += 1
				wrong["blink"] += _judge("blink", p, dir)
				went["blink"] += 1 if h.world.distance_to(p) > 0.3 else 0
	for mv in ["roll", "lunge", "blink"]:
		print("CWALL MOVES %s %s: %d tries, %d wrong; in %d of them he went more than 0.3 of a tile" % [lay, mv, tries[mv], wrong[mv], went[mv]])


func _judge(mv: String, from: Vector2, dir: Vector2) -> int:
	var at: Vector2 = h.world
	var bad := ""
	if not M.map.fits(at.x, at.y, h.RADIUS):
		bad = "his body does not fit"
	else:
		var t: int = M.map.tile(floori(at.x), floori(at.y))
		if t != FloorMap.FLOOR:
			bad = "his middle on a tile of %s" % ("the drop" if t == FloorMap.PIT else "rock")
		else:
			var free := false
			for q in 16:
				var u := Vector2.from_angle(TAU * q / 16.0) * 0.25
				if M.map.fits(at.x + u.x, at.y + u.y, h.RADIUS):
					free = true
					break
			if not free:
				bad = "stuck"
	if bad == "":
		return 0
	print("CWALL MOVE WRONG %s %s from %s way %s: ends at %s, %s" % [lay, mv, from, dir, at, bad])
	return 1


## `--chase=x,y[,n]`: THE MONSTERS ALONG THE WALL. The n monsters nearest (x, y) set down round him there and woken; for CHASE_SECS he
## runs along the wall (the stick 45 degrees into it, turning back each time the wall ends), they after him. Each half second each
## monster is asked: does its body fit where it is (floor_map.gd fits, its own radius, as it walks); and at the end, did it move in
## the last 3 seconds or stand within its reach of him. CWALL CHASE <n> monsters, <n> in rock, <n> stuck.
const CHASE_SECS := 30.0


func _chase(pack: Array) -> void:
	var q: PackedStringArray = M._arg("chase").split(",")
	var p := Vector2(float(q[0]), float(q[1]))
	h.world = M._free_near(p)
	h._place()
	h.unhurt = true
	var k := 0
	for m in pack:
		var a := TAU * k / maxf(1.0, pack.size())
		m.world = M._free_near(h.world + Vector2.from_angle(a) * 3.0)
		m.wake_up()
		k += 1
	var in_rock := {}
	var last := {}
	var moved_at := {}
	for m in pack:
		last[m] = m.world
		moved_at[m] = 0.0
	var t := 0.0
	var way := 1.0
	var n := Vector2.ZERO
	var check_t := 0.0
	var stuck_runs := 0
	var was: Vector2 = h.world
	while t < CHASE_SECS:
		var nn := _into_at(h.world, 0.2)
		if nn == Vector2.ZERO:
			nn = _into_at(h.world, 0.6)
		if nn != Vector2.ZERO:
			n = nn
		if n == Vector2.ZERO:
			n = Vector2(1, 0)
		var along := Vector2(-n.y, n.x) * way
		var want := along * cos(PI / 4.0) + n * sin(PI / 4.0)
		h.auto_dir = Iso.to_screen(want.x, want.y).normalized()
		_quiet()
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		check_t += dt
		# (the wall ended or turned against him: back the other way)
		if h.world.distance_to(was) < 0.01:
			stuck_runs += 1
			if stuck_runs > 6:
				way = -way
				stuck_runs = 0
		else:
			stuck_runs = 0
		was = h.world
		if check_t >= 0.5:
			check_t = 0.0
			for m in pack:
				if not is_instance_valid(m) or m.dead:
					continue
				if not M.map.fits(m.world.x, m.world.y, minf(0.42, float(m.r))):
					in_rock[m] = true
					print("CWALL CHASE IN ROCK %s at %s (r %.2f) t %.1f" % [m.kind if "kind" in m else "?", m.world, float(m.r), t])
				if m.world.distance_to(last[m]) > 0.05:
					moved_at[m] = t
				last[m] = m.world
	h.auto_dir = Vector2.ZERO
	var stuck := 0
	for m in pack:
		if not is_instance_valid(m) or m.dead:
			continue
		var close: bool = m.world.distance_to(h.world) < float(m.r) + h.RADIUS + 1.5
		if t - float(moved_at[m]) > 3.0 and not close:
			stuck += 1
			print("CWALL CHASE STUCK %s at %s, last moved at %.1f s, %.1f from him" % [m.kind if "kind" in m else "?", m.world, float(moved_at[m]), m.world.distance_to(h.world)])
	print("CWALL CHASE %s: %d monsters, %d in rock, %d stuck, over %.0f s" % [lay, pack.size(), in_rock.size(), stuck, t])
