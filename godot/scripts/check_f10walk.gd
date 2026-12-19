## THE FEN'S WALKWAYS REMADE, CHECKED (`--only=f10walk --shots=<dir>`; act1/f10_walkways.gd F10_WALKWAYS). His words, 11 Dec 2026,
## 07:02: “Fix the walkways in level 10.  Too janky and too narrow, hard to navigate.  And they look bad.”
## Floor 10 laid twice in the run (`--phase=before|after`: once), BEFORE (`arg` 0: the floor as main has it, its boardwalks two tiles wide, planked tile by tile)
## and AFTER (`arg` 1: the walkways remade), the floor's monsters taken off for the walking (the boss left on his stone), and on each,
## every one of the floor's 33 walkways:
##   ITS WIDTH: across it every half tile along its deck, the ground a body's middle may stand on (floor_map.gd fits): the narrowest.
##   THE HERO RUN ALONG IT, both ways, at the game's pace (4.6 tiles a second), two ways each:
##     STICK, as a thumb on a phone's stick: pushed at a point 2 tiles on along the walkway's middle, but never quite true, swinging
##       25 degrees either side of it and back about once a second;
##     PATH, by the game's own pathing: the monsters' flow field to the walkway's far end (monsters.gd flow_to, flow_dir), the stick
##       pushed down it.
##     A SNAG is a frame he went less than a quarter of his step: the longest run of them, and whether he got across at all (in three
##     times the time it takes at his pace).
##   THE MONSTERS ALONG IT, both ways: a leech's body (0.22 round), a drowned's (0.32), the biggest that walks (0.42: a brute's, as
##     monster.gd walks it), each stepped as monster.gd _go steps it, down the flow field to its far end: whether it gets there.
##   AFTER ONLY, ITS COLLISION AS IT IS DRAWN: across it every half tile, where a body's middle may stand set beside where its picture
##     shows the deck: within a quarter of a tile (its planks laid a little crooked and ragged; on the near side, past their faces).
## AFTER, the floor's own as it was: every prop, trap, pack and stronghold where the files have it (the barrels and urns that stood
## in a walkway's way at its mouth found broken), every monster on ground it may
## stand on, the boss's stone and its landing, the waypoint; no old board outside the new walkways; the look's things not drawn
## where the walkways now are none of them a prop of the floor's.
## WRONG where, AFTER: a walkway narrower than MIN_WIDTH, a run that does not get across or stops more than MAX_SNAG frames, a monster
## that does not get across, the collision off the drawing. BEFORE is measured and said, not judged.
## Pictures (`--shots`): each walkway before and after, he on it at its middle (f10_<NN>_before.png, f10_<NN>_after.png); a run over the
## first four walkways before and after at 30 frames a second (film_before/, film_after/: f_####.png), for the mp4s. The phone's frame
## round them and the overview are made from these and the files by tools/f10walk_pictures.py.
## A line a step, OK or WRONG, then the sum: F10WALK.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const FloorMap := preload("res://scripts/floor_map.gd")
const F10Walk := preload("res://scripts/act1/f10_walkways.gd")
const Packed := preload("res://scripts/packed.gd")

const MIN_WIDTH := 3.5
const MAX_SNAG := 3
const PACE := 4.6

var M
var h
var dir := ""
var n := 0
var bad: Array = []
var D: Dictionary
var walks: Array = []
var areas: Array = []
var _film := ""
var _film_n := 0
## (where the last monster walked stopped)
var _stood := Vector2.ZERO


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("F10WALK %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


## (the laying looked at: today's, or `--f10laying`)
var laying := "floor10v3"


## Floor 10 laid as `laying` the next time he comes onto it: today's with the laying switch off, else that laying kept for the visit.
func _keep_laying() -> void:
	var NF = preload("res://scripts/new_floor.gd")
	NF.on = laying != "floor10v3"
	if NF.on:
		M.visit_keep = {"place": "floor10", "seed": 1, "layout": laying}


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	h.unhurt = true
	M.loot.taught = true
	M.loot.ring_lit = true
	M.visit_roll = false
	# (he is steered by h.auto_dir; with `--touch=1` the touch layer writes over that every frame, and he never moved: touch off for
	# the run, as check_canyon_walls.gd does)
	if M._touch != null:
		M._touch.on = false
	# (`--f10laying=floor10v3_n1`: one of floor 10's other layings (A FLOOR LAID NEW ON EACH VISIT, new_floor.gd), its own walkways)
	if M._arg("f10laying") != "":
		laying = M._arg("f10laying")
	D = JSON.parse_string(Packed.text("res://assets/%s/walkways.json" % laying))
	areas = D["areas"]
	for w in D["walks"]:
		var pts := PackedVector2Array()
		for p in w["pts"]:
			pts.append(Vector2(float(p[0]), float(p[1])))
		walks.append(pts)
	print("F10WALK the switch F10_WALKWAYS: %s (pictures first: off until his yes); %d walkways in the file, %.1f tiles wide" % ["ON" if F10Walk.F10_WALKWAYS else "off", walks.size(), float(D["width"])])
	var only: String = M._arg("walks")
	var ks: Array = []
	for k in walks.size():
		if only == "" or (only.split(",") as Array).has(str(k)):
			ks.append(k)
	var res := {}
	# (`--phase=before` or `--phase=after`: that one alone)
	var phases: Array = ["before", "after"] if M._arg("phase") == "" else [M._arg("phase")]
	for phase in phases:
		F10Walk.arg = 0 if phase == "before" else 1
		_quiet()
		_keep_laying()
		M.go_to("floor10", "start")
		await M._wait(3.0)
		var laid: bool = M.map != null and M.map.walkways != null
		_line(M.place == "floor10" and M.files_of("floor10") == laying and laid == (phase == "after"),
			"%s: floor 10 laid from %s, the walkways remade %s" % [phase.to_upper(), M.files_of("floor10"), "yes" if laid else "no"])
		if phase == "after":
			await _floor_kept()
		_clear_monsters()
		M.sight.see_all()
		var r: Array = []
		for k in ks:
			r.append(await _walkway(k, phase))
		res[phase] = r
		if dir != "" and M._arg("film") != "0":
			await _film_run(phase)
	# THE SUM, BEFORE AND AFTER
	for phase in phases:
		var r: Array = res[phase]
		var narrow := INF
		var worst := 0
		var stuck := 0
		var mstuck := 0
		var slow := 1.0
		for e in r:
			narrow = minf(narrow, float(e["width"]))
			worst = maxi(worst, int(e["snag"]))
			stuck += int(e["stuck"])
			mstuck += int(e["mstuck"])
			slow = minf(slow, float(e["pace"]))
		print("F10WALK %s: narrowest %.2f tiles; the hero's longest stop %d frames, %d runs not across, his slowest crossing at %.0f%% of his pace; monsters not across %d" % [phase.to_upper(), narrow, worst, stuck, slow * 100.0, mstuck])
	print("F10WALK: %d of %d OK%s" % [n - bad.size(), n, "" if bad.is_empty() else ", WRONG: %s" % [bad]])


## The floor's monsters off it for the walking (the boss left on his stone), and none called up meanwhile.
func _clear_monsters() -> void:
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not m.boss:
			m.visible = false
			m.queue_free()
			M._monsters.list.erase(m)


# --- along a walkway ---

## Where along walkway `k` a distance `s` falls: [the point, its heading].
func _at(k: int, s: float) -> Array:
	var pts: PackedVector2Array = walks[k]
	var step := float(D["step"])
	var f := clampf(s / step, 0.0, pts.size() - 1.0001)
	var i := floori(f)
	var a := pts[i]
	var b := pts[mini(i + 1, pts.size() - 1)]
	var t := (pts[mini(i + 2, pts.size() - 1)] - pts[maxi(0, i - 1)]).normalized()
	return [a.lerp(b, f - i), t]


func _len(k: int) -> float:
	return (walks[k].size() - 1) * float(D["step"])


## (off every island's middle: where the walkway's deck is, over the water or the shore)
func _off_island(p: Vector2, by := 0.0) -> bool:
	for a in areas:
		if FloorMap.blob_dist(a["blob"], p) < float(D["deckTo"]) + by:
			return false
	return true


## The deck's stretch of a walkway: [from, to] along it (its planks laid between).
func _deck(k: int) -> Array:
	var lo := INF
	var hi := -INF
	var s := 0.0
	while s <= _len(k):
		if _off_island(_at(k, s)[0], 0.08):
			lo = minf(lo, s)
			hi = maxf(hi, s)
		s += 0.25
	return [lo, hi]


## Where a body's middle may stand: the floor's own rule (floor_map.gd fits, its fence with it). AFTER, the walkway's own ground
## (its fence: f10_walkways.gd ground_at), a thing of the floor's that stands on it (a barrel) not taken off its width: those are
## counted apart (_standing).
func _ground(p: Vector2) -> bool:
	if M.map.walkways != null:
		return M.map.tile(floori(p.x), floori(p.y)) == FloorMap.FLOOR and M.map.walkways.ground_at(p)
	return M.map.fits(p.x, p.y, 0.0)


## (after) The floor's props (a barrel, an urn) that stand on walkway `k`'s deck: "kind at (x, y)" each.
func _standing(k: int) -> Array:
	var out := []
	var W = M.map.walkways
	for p in M.map.props:
		var at := Vector2(float(p["x"]), float(p["y"]))
		if int(p.get("state", 0)) == 0 and W.on_walk(k, at, -0.3) and _off_island(at, -0.3):
			out.append("%s at (%.1f, %.1f)" % [p.get("kind", "prop"), at.x, at.y])
	return out


## Across walkway `k` at `s`: the ground a body's middle may stand on through its middle line, [from, to] across it (left -).
func _across(k: int, s: float) -> Array:
	var at: Array = _at(k, s)
	var p: Vector2 = at[0]
	var nrm := Vector2(-at[1].y, at[1].x)
	if not _ground(p):
		return [0.0, 0.0]
	var lo := 0.0
	var hi := 0.0
	while lo > -4.0 and _ground(p + nrm * (lo - 0.02)):
		lo -= 0.02
	while hi < 4.0 and _ground(p + nrm * (hi + 0.02)):
		hi += 0.02
	return [lo, hi]


## Where a run along a walkway starts or ends: on the island at its mouth, just off its deck: from its end (in the island's middle)
## back along it till out past 0.62 of the island's middle (blobDist; the deck's planks begin at 0.76), and on till he fits.
## A body `r` round (a monster's, as monsters.gd clear has it; less than 0, his, as the floor's fits has it).
func _end(k: int, last: bool, r := -1.0) -> Vector2:
	var s := _len(k) if last else 0.0
	for i in 80:
		var p: Vector2 = _at(k, s)[0]
		if _off_island(p, -0.14) and (M.map.fits(p.x, p.y, 0.32) if r < 0.0 else M._monsters.clear(p.x, p.y, r)):
			return p
		s += -0.25 if last else 0.25
	return _at(k, _len(k) * 0.5)[0]


func _walkway(k: int, phase: String) -> Dictionary:
	var dk := _deck(k)
	# ITS WIDTH, every half tile along its deck
	var narrow := INF
	var s: float = dk[0] + 0.25
	while s <= float(dk[1]) - 0.25:
		var a := _across(k, s)
		narrow = minf(narrow, float(a[1]) - float(a[0]))
		s += 0.5
	if narrow == INF:
		narrow = 0.0
	# ITS COLLISION AS IT IS DRAWN (after)
	var off := -1.0
	if phase == "after":
		off = _drawn_off(k, dk)
	# THE HERO, both ways, by the stick and by the path
	var snag := 0
	var stuck := 0
	var pace := 1.0
	var runs := []
	for back in [false, true]:
		for how in ["stick", "path"]:
			var a := _end(k, back)
			var b := _end(k, not back)
			var rr := await _run(k, a, b, back, how)
			snag = maxi(snag, int(rr["snag"]))
			stuck += 0 if rr["across"] else 1
			pace = minf(pace, float(rr["pace"]))
			runs.append("%s %s %s %d" % ["back" if back else "on", how, "across" if rr["across"] else "NOT ACROSS (stopped at %.1f, %.1f)" % [h.world.x, h.world.y], int(rr["snag"])])
	# THE MONSTERS, both ways
	var mstuck := 0
	var mres := []
	for back in [false, true]:
		for r in [0.22, 0.32, 0.42]:
			var ok := _monster(_end(k, back, r), _end(k, not back, r), r)
			mstuck += 0 if ok else 1
			mres.append("%.2f %s" % [r, "ok" if ok else "STUCK at (%.1f, %.1f)" % [_stood.x, _stood.y]])
	var what := "%s walkway %02d (lane %d, island %d to %d, %.1f tiles): narrowest %.2f; the hero's longest stop %d frames, %d runs not across, slowest %.0f%% of his pace [%s]; monsters not across %d [%s]%s" % [
		phase.to_upper(), k, int(D["walks"][k]["lane"]), int(D["walks"][k]["from"]), int(D["walks"][k]["to"]), _len(k), narrow, snag, stuck, pace * 100.0, ", ".join(runs), mstuck, ", ".join(mres),
		"; collision off the drawing by %.2f at most" % off if off >= 0.0 else ""]
	if phase == "after":
		var st := _standing(k)
		if not st.is_empty():
			what += "; the floor's own standing on its deck, gone round: %s" % ", ".join(st)
	if phase == "after":
		_line(narrow >= MIN_WIDTH and snag <= MAX_SNAG and stuck == 0 and mstuck == 0 and off <= 0.25, what)
	else:
		print("F10WALK      " + what)
	if dir != "":
		var mid: Vector2 = _at(k, (float(dk[0]) + float(dk[1])) * 0.5)[0] if dk[0] != INF else _at(k, _len(k) * 0.5)[0]
		h.auto_dir = Vector2.ZERO
		h.world = M._free_near(mid) if not M.map.fits(mid.x, mid.y, 0.3) else mid
		h.face = _at(k, _len(k) * 0.5)[1]
		await M._wait(0.6)
		_quiet()
		await M._snap("%s/f10_%02d_%s.png" % [dir, k, phase])
	return {"width": narrow, "snag": snag, "stuck": stuck, "pace": pace, "mstuck": mstuck}


## (the screen's own words out of the pictures: the guide's, a card; and the gear screen shut, that a word he came by on the way
## (a chest he ran into) opens on him, and nothing offered: the game waits on it, and he would stand)
func _quiet() -> void:
	M.loot.offer = ""
	if M._inv != null and M._inv.visible:
		M._inv.toggle()
	if M._hud != null:
		M._hud.card = {}
		M._hud.floor_card = {}
	if M.guide != null:
		M.guide._speak = {}


## Run him from `a` to `b` along walkway `k`: by the stick (pushed at a point 2 tiles on along the middle line, swinging 25 degrees
## either side) or by the path (down the flow field to `b`). {across, snag (the longest run of frames he went less than a quarter
## of his step), pace (the share of his pace he crossed at)}.
func _run(k: int, a: Vector2, b: Vector2, back: bool, how: String, film := false) -> Dictionary:
	h.world = a
	h.auto_dir = Vector2.ZERO
	await M.get_tree().process_frame
	await M.get_tree().process_frame
	var field = M._monsters.flow_to(b) if how == "path" else null
	var dist := a.distance_to(b)
	var L := _len(k)
	# (across, by the stick, once as far along it as `b`)
	var sb := _s_of(k, b)
	var limit := maxf(3.0, (L + 4.0) / PACE * 3.0)
	var t := 0.0
	var run_ := 0
	var worst := 0
	var walked := 0.0
	var wob := float(k) * 1.7 + (2.0 if back else 0.0)
	var across := false
	while t < limit:
		var was: Vector2 = h.world
		var want := Vector2.ZERO
		if how == "stick":
			var s := _s_of(k, h.world)
			var ahead: Vector2 = _at(k, clampf(s + (-2.0 if back else 2.0), 0.0, L))[0]
			if (back and s < sb + 0.6) or (not back and s > sb - 0.6):
				ahead = b
			want = (ahead - h.world).normalized()
			want = want.rotated(deg_to_rad(25.0) * sin(t * TAU * 0.9 + wob))
		else:
			want = M._monsters.flow_dir(h.world, field)
			if want == Vector2.ZERO:
				want = (b - h.world).normalized()
		h.auto_dir = Iso.to_screen(want.x, want.y).normalized()
		if M.loot.offer != "" or M._inv.visible:
			_quiet()
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		if film:
			await _frame()
		var moved: float = h.world.distance_to(was)
		walked += moved
		if moved < PACE * dt * 0.25:
			run_ += 1
			worst = maxi(worst, run_)
		else:
			run_ = 0
		if h.world.distance_to(b) < 0.6 or (how == "stick" and ((back and _s_of(k, h.world) <= sb) or (not back and _s_of(k, h.world) >= sb))):
			across = true
			break
	h.auto_dir = Vector2.ZERO
	var pace := (dist / t) / PACE if t > 0.0 and across else 0.0
	return {"across": across, "snag": worst, "pace": minf(1.0, pace)}


## How far along walkway `k` a point is (its nearest point of the middle line).
func _s_of(k: int, p: Vector2) -> float:
	var pts: PackedVector2Array = walks[k]
	var best := INF
	var at := 0.0
	for i in pts.size() - 1:
		var a := pts[i]
		var d := pts[i + 1] - a
		var l2 := d.length_squared()
		var t := clampf((p - a).dot(d) / l2, 0.0, 1.0) if l2 > 0.0 else 0.0
		var dd := p.distance_to(a + d * t)
		if dd < best:
			best = dd
			at = (i + t) * float(D["step"])
	return at


## A monster's body `r` round from `a` to `b`, stepped as monster.gd _go steps one (down the flow field to `b`, each half of the
## step where it fits, a body no bigger than 0.42), at a drowned's pace: whether it gets within a tile of `b`.
func _monster(a: Vector2, b: Vector2, r: float) -> bool:
	var field = M._monsters.flow_to(b)
	var at := a
	_stood = a
	var speed := 2.2
	var dt := 1.0 / 30.0
	var still := 0
	for i in 30 * 30:
		if at.distance_to(b) < 1.0:
			return true
		var way: Vector2 = M._monsters.flow_dir(at, field)
		if way == Vector2.ZERO:
			way = (b - at).normalized() if at.distance_to(b) < 2.5 else Vector2.ZERO
		if way == Vector2.ZERO:
			return false
		var step := way * speed * dt
		var was := at
		if M._monsters.clear(at.x + step.x, at.y, r):
			at.x += step.x
		if M._monsters.clear(at.x, at.y + step.y, r):
			at.y += step.y
		still = still + 1 if at.distance_to(was) < 1e-4 else 0
		_stood = at
		if still > 30:
			return false
	return false


## (after) How far the ground a body's middle may stand on lies from the deck as its picture shows it, across walkway `k` every half
## tile along its deck: the most. Read on each side where the deck's edge is its picture's own edge: the far side (its edge the top's
## edge against the water). The near side shows the planks' faces below their top, so there the ground is held only to lie within
## the drawing (never out over the water past it) and the drawing within the ground and its planks' faces. A side where the ground
## goes on onto an island is not read.
func _drawn_off(k: int, dk: Array) -> float:
	var w: Dictionary = D["walks"][k]
	var img: Image = Packed.pic("res://assets/%s/" % laying + str(w["png"])).get_image()
	if img.is_compressed():
		img.decompress()
	var at := Vector2(float(w["at"][0]), float(w["at"][1]))
	var half := float(D["half"])
	var face := (2.8 + 1.5)
	var worst := 0.0
	var s: float = float(dk[0]) + 0.5
	while s <= float(dk[1]) - 0.5:
		var p: Array = _at(k, s)
		if not _off_island(p[0], 0.25):
			s += 0.5
			continue
		var nrm := Vector2(-p[1].y, p[1].x)
		var g := _across(k, s)
		for side in [-1.0, 1.0]:
			var ge: float = absf(float(g[0] if side < 0.0 else g[1]))
			# (past the walkway's own edge: an island's shore beside it)
			if ge > half + 0.1:
				continue
			var e := 0.0
			while e < 4.0 and _deck_px(img, at, p[0] + nrm * side * (e + 0.02), p[1]):
				e += 0.02
			# (how far down the screen a tile out that way goes: the far side's is up)
			var down: float = Iso.to_screen(nrm.x * side, nrm.y * side).y
			var off := absf(e - ge)
			if down > 0.0:
				off = maxf(0.0, ge - e) if e < ge else maxf(0.0, e - ge - face / maxf(down, 4.0))
			worst = maxf(worst, off)
			if off > 0.25:
				print("F10WALK      (drawn off: walkway %02d at %.2f of %.2f, %s, the %s side: drawn to %.2f, ground to %.2f)" % [k, s, _len(k), p[0], "near" if down > 0.0 else "far", e, ge])
		s += 0.5
	return worst


## Whether the walkway's picture shows its deck at a world point (its top, `deck` picture pixels over the water): the plank's own wood,
## not the shadow on the water. Read a plank's width either way along the walkway (heading `t`) and held so where most are, so that
## neither the gap between two planks nor a pile standing up past the edge is read for it.
func _deck_px(img: Image, at: Vector2, p: Vector2, t: Vector2) -> bool:
	var hits := 0
	for along in [0.0, 0.15, -0.15, 0.3, -0.3]:
		var w: Vector2 = p + t * along
		var q := Iso.to_screen(w.x, w.y) - at - Vector2(0, float(D.get("deck", 4.0)))
		var x := int(q.x)
		var y := int(q.y)
		if x >= 0 and y >= 0 and x < img.get_width() and y < img.get_height() and img.get_pixel(x, y).a > 0.95:
			hits += 1
	return hits >= 3


# --- the floor's own, kept ---

func _floor_kept() -> void:
	var lay: Dictionary = JSON.parse_string(Packed.text("res://assets/%s/layout.json" % laying))
	var mon: Dictionary = JSON.parse_string(Packed.text("res://assets/%s/monsters.json" % laying))
	var map: FloorMap = M.map
	var W = map.walkways
	# (props: where the files have them, and none on water made walkway)
	var props_ok: bool = map.props.size() == (lay["props"] as Array).size()
	var on_water := 0
	for p in lay["props"]:
		var i := floori(float(p["y"])) * map.w + floori(float(p["x"]))
		if W.was.has(i) and int(W.was[i][0]) != FloorMap.FLOOR:
			on_water += 1
	# (those in a walkway's way, at its mouth: barrels and urns only, found broken, their tiles clear)
	var smashed_ok := true
	var where := []
	for i in W.smashed:
		for p in map.props:
			if int(p["i"]) == int(i):
				where.append("%s (%.1f, %.1f)" % [p["kind"], float(p["x"]), float(p["y"])])
				if (p["kind"] != "barrel" and p["kind"] != "urn") or int(p["state"]) != 1 or not map.walkable(int(p["tx"]), int(p["ty"])):
					smashed_ok = false
	_line(props_ok and on_water == 0 and smashed_ok, "AFTER: the floor's %d props (chests, urns, barrels) as the files have them, none on water made walkway (%d); %d barrels and urns in a walkway's way found broken, their tiles clear: %s" % [map.props.size(), on_water, W.smashed.size(), ", ".join(where)])
	_line(map.hazards.size() == (lay["hazards"] as Array).size() and map.packs.size() == (lay["packs"] as Array).size() and map.stone != null and map.landing != null
		and float(map.stone["cx"]) == float(lay["stone"]["cx"]) and Vector2(map.landing["x"], map.landing["y"]) == Vector2(lay["landing"]["x"], lay["landing"]["y"])
		and Vector2(map.waypoint["x"], map.waypoint["y"]) == Vector2(lay["waypoint"]["x"], lay["waypoint"]["y"]) and map.start == Vector2(lay["start"]["x"], lay["start"]["y"]),
		"AFTER: its traps (%d), packs (%d), the boss's stone at (%s, %s) and its landing, the waypoint, where he comes in: as the files have them" % [map.hazards.size(), map.packs.size(), map.stone["cx"], map.stone["cy"]])
	# (every monster on ground it may stand on; the strongholds' gates on their ground)
	var off := 0
	for m in mon["monsters"]:
		if bool(m.get("boss", false)):
			continue
		if not map.fits(float(m["x"]), float(m["y"]), 0.0):
			off += 1
	# (the strongholds untouched: no tile of their halls or their ways in changed, their doors and fights on ground)
	var holds: Dictionary = JSON.parse_string(Packed.text("res://assets/%s/holds.json" % laying))
	var hold_hit := 0
	var hold_n := 0
	for hd in holds.get("holds", []):
		hold_n += 1
		for key in ["inside", "way"]:
			var rc: Dictionary = hd.get(key, {})
			if rc.is_empty():
				continue
			for ty in range(floori(float(rc["y"])) - 1, floori(float(rc["y"]) + float(rc["h"])) + 1):
				for tx in range(floori(float(rc["x"])) - 1, floori(float(rc["x"]) + float(rc["w"])) + 1):
					if W.was.has(ty * map.w + tx):
						hold_hit += 1
		for key in ["entry", "fight"]:
			if hd.has(key) and not map.fits(float(hd[key]["x"]), float(hd[key]["y"]), 0.0):
				hold_hit += 1
	_line(off == 0, "AFTER: every monster of the files (%d) on ground it may stand on: %d not" % [(mon["monsters"] as Array).size() - 1, off])
	# (no old board left outside the new walkways; the look's things not drawn none of them a prop)
	var loose := 0
	for i in W.boards:
		var tx: int = int(i) % map.w
		var ty: int = int(i) / map.w
		var inside := false
		for kk in W.of_tile.get(i, []):
			if W.on_walk(kk, Vector2(tx + 0.5, ty + 0.5), -0.75):
				inside = true
		if not inside:
			loose += 1
	var dressed = null
	for c in M.look.flat_layer.get_children():
		if c is F10Walk:
			dressed = c
	_line(loose == 0 and dressed != null and dressed.sprites.size() == walks.size(),
		"AFTER: no old board outside the new walkways (%d); their %d pictures laid (%s); the look's own things on their decks not drawn: %d (reeds, a stump, a tree in the water; no prop of the floor's)" % [loose, walks.size(), dressed.sprites.size() if dressed != null else 0, dressed.cleared if dressed != null else -1])
	_line(hold_hit == 0, "AFTER: the floor's %d strongholds untouched (their halls and ways, a tile round them, none changed; their doors and fights on ground): %d not" % [hold_n, hold_hit])


# --- the film ---

## A run over the first four walkways, each from its near end to its far one, as a thumb on the stick runs it: its frames at 30 a
## second.
func _film_run(phase: String) -> void:
	_film = "%s/film_%s" % [dir, phase]
	DirAccess.make_dir_recursive_absolute(_film)
	_film_n = 0
	for k in [0, 1, 2, 3]:
		if k >= walks.size():
			break
		await _run(k, _end(k, false), _end(k, true), false, "stick", true)
	_film = ""


func _frame() -> void:
	if _film == "":
		return
	await RenderingServer.frame_post_draw
	var img: Image = M.get_viewport().get_texture().get_image()
	img.save_png("%s/f_%04d.png" % [_film, _film_n])
	_film_n += 1
