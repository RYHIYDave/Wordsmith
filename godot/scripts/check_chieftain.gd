## THE TROLL CHIEFTAIN REDRAWN, CHECKED AND PICTURED (--only=chieftain; act1/warchief.gd CHIEFTAIN_REDRAW, off; the queue's
## redraw-the-troll-chieftain-arm-and-more-facings). In his camp on floor 9, beside the hero, at the phone's size:
##   THE SWITCH: off, floor 9's chieftain is drawn from the game's own figure (`warchief`, two sides, mirrored for the other two),
##     as he has always been; on, from his redraw's (`warchief8`, eight sides, taken in a move at a time).
##   HIS FACINGS: standing, each of the eight ways, as the game has him and redrawn (`face_<way>_<today|redraw>.png`).
##   HIS SMASH: its wind-up, its whirl, held over his head, the strike and after, from each of the four ways his rules turn him to
##     for a move (`smash_<way>_<moment>_<today|redraw>.png`).
##   TURNING ROUND: him walking on the spot as he turns a whole circle, a picture a step (`turn_<today|redraw>/NN.png`).
##   HIS SIZE: standing beside the hero redrawn at his size and at 80% of it (`size_<100|80>.png`).
##   A FIGHT, the switch on: he fights the hero (unhurt) for a while; every picture of him shown, none missing, from the side nearest
##     the way he faces, and in every move squared to one of the four ways his moves are painted from.
## Each picture as the phone shows it (the window the phone's own size: --phone=1266x585), not doubled.
extends RefCounted

const BakedFigure := preload("res://scripts/baked_figure.gd")
const Warchief := preload("res://scripts/act1/warchief.gd")
const F9Boss := preload("res://scripts/act1/f9_boss.gd")

var M
var h
var n := 0
var bad: Array = []
## The eight ways, as the game numbers its sides' facings (art/sides_more.ts MORE_WAY).
const R := 0.7071067811865476
const WAYS := {"front": Vector2(1, 0), "toward": Vector2(R, R), "frontL": Vector2(0, 1), "sideL": Vector2(-R, R),
	"backL": Vector2(-1, 0), "away": Vector2(-R, -R), "back": Vector2(0, -1), "side": Vector2(R, -R)}
const MOVE_WAYS := ["front", "frontL", "backL", "back"]
## (the smash's moments, seconds in: stepping in, the whirl, held over his head, the strike, after)
const SMASH_AT := {"1windup": 0.3, "2whirl": 0.7, "3held": 1.2, "4strike": 1.32, "5after": 1.6}


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print(("  ok  " if ok else "  NO  ") + what)


func _shot(path: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(path)


func _chief():
	for m in M._monsters.list:
		if is_instance_valid(m) and m.kind == "warchief":
			return m
	return null


## Floor 9 again, the switch as given: his figure as the floor gives it.
func _floor9(redraw: bool):
	Warchief.CHIEFTAIN_REDRAW = redraw
	await M.go_to("town", "down")
	await M._wait(0.5)
	await M.go_to("floor9", "down")
	await M._wait(1.0)
	return _chief()


## Him shown as given, held there (none of his rules moving him): `list` at `t` seconds, facing `f`.
func _pose(tc, art, f: Vector2, list: String, t: float) -> void:
	tc.art = art
	# (out of the floor's list, so out of sight's hands: shown)
	tc.visible = true
	tc.seen = true
	tc.face = f
	tc._list = list
	tc._anim_t = t
	tc._place()
	tc._show()


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	# (no lessons over the pictures)
	M.loot.taught = true
	h.walked = 999.0
	M.way_depth = maxi(M.way_depth, 9)
	# THE SWITCH
	var tc = await _floor9(false)
	_line(tc != null and tc.art.name == "warchief" and tc.art.sides == 2 and not tc.art.lazy and tc.art.deferred,
		"the switch off: drawn from the game's own figure, %s, %d sides, fetched as his camp is entered" % [tc.art.name, tc.art.sides] if tc != null else "the switch off: no chieftain")
	tc = await _floor9(true)
	_line(tc != null and tc.art.name == "warchief8" and tc.art.sides == 8 and tc.art.lazy,
		"the switch on: drawn from his redraw's, %s, %d sides, taken in a move at a time" % [tc.art.name, tc.art.sides] if tc != null else "the switch on: no chieftain")
	if tc == null:
		return
	var info: Dictionary = M._monsters._info
	var today = BakedFigure.new(M._monsters._figures_dir, "warchief", info)
	var redraw = tc.art
	# (the smaller, for its pictures: not kept in the game, baked when wanted, tools/godot_bake_chieftain.ts small)
	var small = BakedFigure.new(M._monsters._figures_dir, "warchief8s", {"warchief8s": info["warchief"]}) if FileAccess.file_exists(M._monsters._figures_dir + "/warchief8s.json") else null
	# (his camp: everything else put out of the way; he held where he is, the hero beside him)
	var camp = M.map.area("lair")
	var at: Vector2 = M._free_near(Vector2(camp["blob"]["x"], camp["blob"]["y"]))
	var fight: Array = M._monsters.list.duplicate()
	for m in fight:
		if is_instance_valid(m) and m != tc:
			m.visible = false
	M._monsters.list.clear()
	# (beside his fire, not in it; the hero to his left on the screen; the floor's name gone from over him)
	tc.world = M._free_near(at + Vector2(0.5, 2.5))
	# (the hero up and to the left of him, so that he stands low on the screen and his club held high is in it)
	h.world = M._free_near(tc.world + Vector2(-5.0, -1.5))
	h.face = Vector2(1, -1).normalized() if "face" in h else Vector2.ZERO
	M.sight.see_all()
	await M._wait(6.0)
	# HIS FACINGS
	for way in WAYS:
		for v in [["today", today], ["redraw", redraw]]:
			_pose(tc, v[1], WAYS[way], "idle", 0.0)
			await M._wait(0.05)
			_pose(tc, v[1], WAYS[way], "idle", 0.0)
			await _shot("%s/face_%s_%s.png" % [dir, way, v[0]])
	# HIS SMASH
	for way in MOVE_WAYS:
		for k in SMASH_AT:
			for v in [["today", today], ["redraw", redraw]]:
				_pose(tc, v[1], WAYS[way], "attack", SMASH_AT[k] + 0.001)
				await M._wait(0.03)
				_pose(tc, v[1], WAYS[way], "attack", SMASH_AT[k] + 0.001)
				await _shot("%s/smash_%s_%s_%s.png" % [dir, way, k, v[0]])
	# TURNING ROUND (on the spot, walking, a whole circle in 64 steps)
	for v in [["today", today], ["redraw", redraw]]:
		DirAccess.make_dir_recursive_absolute("%s/turn_%s" % [dir, v[0]])
		for k in 64:
			var a := TAU * k / 64.0
			_pose(tc, v[1], Vector2(cos(a), sin(a)), "walk", k / 15.0)
			await M._wait(0.02)
			_pose(tc, v[1], Vector2(cos(a), sin(a)), "walk", k / 15.0)
			await _shot("%s/turn_%s/%02d.png" % [dir, v[0], k])
	# HIS SIZE, beside the hero, on the same row
	h.world = M._free_near(tc.world + Vector2(-2.2, 2.2))
	await M._wait(1.0)
	for v in [["100", redraw], ["80", small]]:
		if v[1] == null:
			continue
		_pose(tc, v[1], WAYS["frontL"], "idle", 0.0)
		await M._wait(0.05)
		_pose(tc, v[1], WAYS["frontL"], "idle", 0.0)
		await _shot("%s/size_%s.png" % [dir, v[0]])
	_line(today.sides == 2 and redraw.sides == 8 and (small == null or small.sides == 8), "the figures: today's %d sides, the redraw's %d%s" % [today.sides, redraw.sides, "" if small == null else ", the smaller %d" % small.sides])
	# A FIGHT, the switch on
	tc.art = redraw
	tc._list = "idle"
	for m in fight:
		if is_instance_valid(m) and m != tc:
			m.queue_free()
	M._monsters.list.clear()
	M._monsters.list.append(tc)
	h.world = M._free_near(tc.world + Vector2(-3.0, 3.0))
	var sides := {}
	var missing := 0
	var unsquare: Array = []
	var acts := {}
	# (40 s of the game's own clock, not the machine's: on a busy machine the machine's 40 s held fewer of his moves, a coin toss for
	# the moves' line: the memory way, 14 Dec 2026)
	var gt := 0.0
	var shots := 0
	var mid_tex = null
	while gt < 40.0 and not tc.dead:
		await M.get_tree().process_frame
		gt += M.get_process_delta_time()
		if tc._sprite.texture == null or not tc._sprite.visible:
			missing += 1
		var side: int = tc.art.eight_side(tc.face.x, tc.face.y)
		sides[side] = true
		if tc.state == "act":
			var a = tc.h2.act
			if a != null:
				acts[str(tc.h2.acts()[int(a["i"])]["id"])] = true
			var sq := false
			for w in MOVE_WAYS:
				if tc.face.distance_to(WAYS[w]) < 0.01:
					sq = true
			if not sq:
				unsquare.append(tc.face)
			if shots < 6 and gt > shots * 5.0:
				await _shot("%s/fight_%d.png" % [dir, shots])
				shots += 1
		# (the hero kept beside him, so that he goes on fighting)
		if h.world.distance_to(tc.world) > 7.0:
			h.world = M._free_near(tc.world + Vector2(-3.0, 3.0))
	_line(missing == 0, "in the fight: no frame of him shown without its picture (%d missing)" % missing)
	_line(unsquare.is_empty(), "in the fight: every move made facing one of the four ways it is painted from (%d frames otherwise%s)" % [unsquare.size(), "" if unsquare.is_empty() else ": " + str(unsquare.slice(0, 4))])
	_line(acts.size() >= 2, "in the fight: his moves made: %s; the sides he was seen from: %s" % [acts.keys(), sides.keys()])
	_line(redraw.held() < redraw.sheets.size(), "taken in a move at a time: %d of his %d sheets held" % [redraw.held(), redraw.sheets.size()])
	Warchief.CHIEFTAIN_REDRAW = false
	h.unhurt = false
	print("CHIEFTAIN: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])


## HIS FILMS (--only=chieftainfilm; --way=, --move= for one): in his camp at the phone's size, him walking up and going into each of
## his moves and out of it to stand and walk on, from each of the four ways his moves face (down and to the right, down and to the
## left, up and to the left, up and to the right), as the game has him today and redrawn: every frame the game shows of him, 30 a
## second, each pictured (`<way>_<move>_<today|redraw>/NNNN.png`), and where he stands on the screen each frame (`pos.txt`, for a
## close-up); his moves' steps carried over the floor as his rules carry him (warchief.gd CARRY); and a still of his carry in his
## camp (`carry_<today|redraw>.png`). Only his pictures: what his moves leave on the floor (the crack, the rings) is his rules' and
## is not made here.
const FILM_WAYS := {"downright": "front", "downleft": "frontL", "upleft": "backL", "upright": "back"}
const FILM_CLIP := {"smash": "attack", "slam": "slam", "warcry": "warcry", "rush": "rush"}


func _film_frame(tc, art, f: Vector2, list: String, t: float, at: Vector2, path: String, pos: Array) -> void:
	tc.world = at
	_pose(tc, art, f, list, t)
	await M.get_tree().process_frame
	tc.world = at
	_pose(tc, art, f, list, t)
	var o: Vector2 = tc._sprite.get_global_transform_with_canvas().origin
	pos.append("%d %d" % [roundi(o.x), roundi(o.y)])
	await _shot(path)


func film(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	h.walked = 999.0
	M.way_depth = maxi(M.way_depth, 9)
	var tc = await _floor9(true)
	if tc == null:
		print("CHIEFTAIN FILM: no chieftain")
		return
	var info: Dictionary = M._monsters._info
	var figs := {"today": BakedFigure.new(M._monsters._figures_dir, "warchief", info), "redraw": tc.art}
	var camp = M.map.area("lair")
	var c0: Vector2 = M._free_near(Vector2(camp["blob"]["x"], camp["blob"]["y"]))
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and m != tc:
			m.visible = false
	M._monsters.list.clear()
	M.sight.see_all()
	var only_way: String = M._arg("way")
	var only_move: String = M._arg("move")
	# A STILL OF HIS CARRY IN HIS CAMP, the hero beside him (to his left, clear of his club)
	h.world = M._free_near(c0 + Vector2(2.4, -2.4))
	h.face = Vector2(-1, 1).normalized()
	# (long enough for the floor's quest line over the screen to go)
	await M._wait(9.0)
	for v in figs:
		tc.world = c0
		_pose(tc, figs[v], WAYS["frontL"], "idle", 0.0)
		await M._wait(0.05)
		tc.world = c0
		_pose(tc, figs[v], WAYS["frontL"], "idle", 0.0)
		await _shot("%s/carry_%s.png" % [dir, v])
	for way in FILM_WAYS:
		if only_way != "" and way != only_way:
			continue
		var f: Vector2 = WAYS[FILM_WAYS[way]]
		var side := Vector2(-f.y, f.x)
		for move in FILM_CLIP:
			if only_move != "" and move != only_move:
				continue
			var clip: String = FILM_CLIP[move]
			var long := 0.0
			for a in Warchief.ACTS:
				if a["clip"] == clip:
					long = float(a["long"])
			var table: Array = Warchief.CARRY.get(move, [])
			var goes := F9Boss.tiles(F9Boss.carry_of(table, long), Warchief.CK)
			# (his walk up, his move, a breath standing, his walk on: laid along the way he faces, its middle beside the hero)
			var walk_in := 1.0
			var walk_out := 0.8
			var pace := 1.3
			var start: Vector2 = c0 - f * (pace * walk_in + goes * 0.5 + 0.3)
			h.world = M._free_near(c0 + side * 3.2 - f * 0.5)
			h.face = -side
			await M._wait(0.6)
			for v in figs:
				var out := "%s/%s_%s_%s" % [dir, way, move, v]
				DirAccess.make_dir_recursive_absolute(out)
				var pos: Array = []
				var k := 0
				for i in roundi(walk_in * 30.0):
					await _film_frame(tc, figs[v], f, "walk", i / 30.0, start + f * pace * i / 30.0, "%s/%04d.png" % [out, k], pos)
					k += 1
				var at0: Vector2 = start + f * pace * walk_in
				for i in roundi(long * 30.0) + 1:
					var t := i / 30.0
					await _film_frame(tc, figs[v], f, clip, t + 0.001, at0 + f * F9Boss.tiles(F9Boss.carry_of(table, t), Warchief.CK), "%s/%04d.png" % [out, k], pos)
					k += 1
				var at1: Vector2 = at0 + f * goes
				for i in 12:
					await _film_frame(tc, figs[v], f, "idle", i / 30.0, at1, "%s/%04d.png" % [out, k], pos)
					k += 1
				for i in roundi(walk_out * 30.0):
					await _film_frame(tc, figs[v], f, "walk", i / 30.0, at1 + f * pace * i / 30.0, "%s/%04d.png" % [out, k], pos)
					k += 1
				var fp := FileAccess.open("%s/pos.txt" % out, FileAccess.WRITE)
				fp.store_string("\n".join(pos))
				fp.close()
				print("  filmed %s: %d frames" % [out, k])
	Warchief.CHIEFTAIN_REDRAW = false
	h.unhurt = false
	print("CHIEFTAIN FILM: done")
