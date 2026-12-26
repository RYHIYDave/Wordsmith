## THE WARPED WORDSMITH'S FILM, ONE RUN: his entrance, then a played fight to his death (`--only=wsbossanew --what=fight --wsintro=1 --wsbossanew=1 --shots=<dir> [--frames=<dir>] [--seed=n]`,
## `--at=1`: a picture every half second,,
## check_wsboss_anew.gd). THE HERO'S HANDS are the good player's of check_boss_profile.gd (he reads the warnings late, walks out of them, strikes when it is safe). THE ORDER OF HIS MOVES
## is given him, so that every one is seen once, and his life goes down as fast as that order goes; each move itself, its times and what it takes are his fight's own.
extends "res://scripts/check_boss_profile.gd"

const WX := preload("res://scripts/act3/wsboss.gd")
const Talents := preload("res://scripts/talents.gd")
const AR := preload("res://scripts/act3/ws_anew_rules.gd")
const SfxLog := preload("res://scripts/sfx_log.gd")
## WHICH FILM (`--film=words|melds|fight`): his moves in the saddle in their order, `!`: the hero leads what it makes onto him; his melds, `!`: the hero strikes it out of his hands.
const FILMS := {
	# (THE FORGE: one word in the saddle, then four melds of four pairs of colours, cut one after another by tools/wsboss_forge_cut.py)
	"forge": [["charge:in", "flame"], ["scald", "thunder", "fumes", "avalanche"], 0.94],
	"mends": [["charge:in"], ["thunder", "fumes"], 0.94],
	"fight": [["charge:in", "power", "gore", "frost", "poison", "stomp", "flame", "lightning", "charge:left", "charge:over"], ["eruption", "hailstorm", "scald", "thunder", "avalanche", "contagion", "fumes", "frostbite"], 0.94],
	"rest": [[], ["blight", "wildfire"], 0.53],
	# (his four clouds painted, wind_anew.gd: tools/wind_film.sh)
	"clouds": [[], ["frostbite", "scald", "fumes", "avalanche"], 0.53],
	"vapour": [[], ["fumes"], 0.53],
	"words": [["power!", "flame!", "frost", "charge!", "lightning!", "poison", "charge!"], [], 0.96],
	"melds": [[], ["eruption", "contagion", "scald!", "avalanche", "wildfire"], 0.53],
}
## (films a check that stands on this one brings with it)
static var FILMS_MORE := {}
static var SADDLE: Array = []
static var MELDS: Array = []
var _lead := ""
var _lead_t := 0.0
var _log = null
var _ice := Vector2.ZERO
var _pods := Vector2.ZERO
var _b = null
var _next := 0
var _melds := 0
var _was = null
var _stood := Vector2.ZERO
var _set := false
var _shot := 0
var _most := 0.0
var _slow := 0.0
var _last := 0
var _said := []
var _lure := false
var _spot := Vector2.ZERO
var _waited := 0.0
var _t := 0.0
var _from := 0
var _held := Vector2.ZERO
var _sat := Vector2.ZERO
var _trod := false
var _late := 0.0
## Where the run he is on is staged to (`charge:in` to the middle of the floor, `charge:left` to the rim at the left of the picture, `charge:over` from there right across it).
var _run := ""
## (off: his charge and his ice go at the hero, wherever he stands: check_wsboss_far.gd)
var _staged := true
const WAYS_IN := {"in": Vector2(11.2, 11.0), "left": Vector2(6.6, 17.4), "over": Vector2(17.6, 6.4)}
const NEAR := {"in": 1.0, "left": 0.4, "over": 0.4}


## (the last of all nodes in a frame: what was put over him in it is off again before it is drawn)
class Wiper extends Node:
	var f: Callable
	func _process(_dt: float) -> void:
		f.call()



func _trial(cls: String, f: int) -> void:
	M.set_class(cls, true)
	Save.restore_run(M, M.trial_run(cls, f))
	M.loot.derive()
	M.loot.taught = true
	M.loot.meld_taught = true
	h.walked = 9999.0
	# (no talent waiting to be taken: no button over the film)
	M.loot.points = 0
	for n in 40:
		var took := false
		for tl in Talents.tree(h.cls)["talents"]:
			var id := str(tl["id"])
			if Talents.spent(h.cls, h.talents) < Talents.points(M.loot.talent_level()) and Talents.ported(h.cls, id) and not h.talents.has(id) and Talents.take_problem(h.cls, M.loot.talent_level(), h.talents, id) == "":
				h.talents.append(id)
				took = true
				break
		if not took:
			break
	# (`--bare=1`: his weapon plain, no word on it: what burns or rots in him would lie over how he is painted)
	if M._arg("bare") != "":
		for i in 2:
			for side in ["front", "behind"]:
				while not h.loadout.slots(i, side).filter(func(w): return w != null and str(w) != "").is_empty() and h.loadout.take(i, side, 0) != "":
					pass
	h.talents_changed()
	M.open_endless(20)
	M.final_open = true
	M.go_final()
	while _b == null or M.place != "final":
		await M.get_tree().process_frame
		for x in M._monsters.list:
			if is_instance_valid(x) and x.kind == "wsboss":
				_b = x
	if M._touch != null:
		M._touch.set_process(false)
	if M._arg("film") in ["casts", "farcasts"]:
		return
	_from = Engine.get_frames_drawn()
	print("WSFIGHT FROM %d" % _from)
	if _log != null:
		_log.boss = _b
	M.loot.msgs.clear()
	M.get_tree().process_frame.connect(_direct)
	if M._arg("bare") != "":
		RenderingServer.frame_pre_draw.connect(_wiped)
		var w := Wiper.new()
		w.f = _wiped
		w.process_priority = 100000
		M.add_child(w)
	if M._arg("frames") != "":
		RenderingServer.frame_post_draw.connect(_keep)
	while _b.waits or _b.cine != null or _b.state == "sleep":
		await M.get_tree().process_frame
	_stood = h.world


## (what would lie over him in a film: his life's bar, the numbers, and the colour of a poison or a burn the hero's gear puts on him: none of it kept)
func _wiped() -> void:
	M.fx.floaters.clear()
	if M.fx._text != null:
		M.fx._text.visible = false
	if is_instance_valid(_b):
		if _b._bar > 0.0:
			_b._bar = 0.0
			_b.queue_redraw()
		for k in ["poison_t", "burn_t", "chill_t"]:
			_b.set(k, 0.0)


func _keep() -> void:
	M.get_viewport().get_texture().get_image().save_jpg("%s/f_%05d.jpg" % [M._arg("frames"), _shot], 0.93)
	_shot += 1


## (he fights from where the entrance leaves him, not set down anew)
func _here() -> void:
	if _stood != Vector2.ZERO:
		h.world = _stood


## WHAT THE FILM ASKS OF THE HERO'S HANDS, over what the good player chose this frame: his sword alone (his whirl hides who he fights), and, when he is in reach and nothing comes,
## round to the side of him that is nearer the one who watches, so that he is seen from before.
func _hands() -> void:
	# (`--bare=1`: the screen bare: no buttons, no map, no badges, no names, no life bars, no numbers, no ring of dots: his own short lines alone)
	if M._arg("bare") != "":
		for c in M.get_children():
			if c is CanvasLayer:
				c.visible = false
		h.bar_off = true
		preload("res://scripts/shadows.gd").NO_RING = true
		_wiped()
	if M._touch != null:
		M._touch.on = true
	M.loot.msgs.clear()
	h.auto_whirl = false
	if not is_instance_valid(_b) or _b.dead:
		return
	# (as his boar dies: he stands off a little below it, and sees it)
	if _b.h2._id() == "wsboss:fall":
		h.auto_attack = false
		if h.auto_dir == Vector2.ZERO or h.world.distance_to(_b.world) > 5.0:
			_walk(_b.world + (Vector2(3.4, 1.6) if WX.on_arena(_b.world.x + 3.4, _b.world.y + 1.6, 0.6) else Vector2(1.6, 3.4)) - h.world, 0.4)
		return
	# (as he dies: his sword down, a step off to the side)
	if int(_b.h2.a1.get("dying", 0)) != 0:
		h.auto_attack = false
		var away: Vector2 = h.world - _b.world
		_walk((Vector2(1.0, 0.55) if away.x >= away.y else Vector2(0.55, 1.0)).normalized() * 3.7 - away if away.length() < 3.5 else Vector2.ZERO, 0.1)
		return
	if _leads():
		return
	# (`--bare=1`: out of the way of a run the film has aimed, across it, and no further)
	if M._arg("bare") != "" and _b.h2.in_saddle():
		if _b.h2._id() == "wsboss:charge":
			var f := Vector2(float(_b.h2.a1.get("fx", 1.0)), float(_b.h2.a1.get("fy", 0.0)))
			var e: Vector2 = h.world - _b.world
			if e.dot(f) > -1.0 and absf(e.cross(f)) < 2.3:
				# (to the side of it nearer the middle of the floor or, near that, nearer the one who watches)
				var n := f.orthogonal() * (1.0 if Iso.to_screen(f.orthogonal().x, f.orthogonal().y).y > 0.0 else -1.0)
				h.auto_attack = false
				_walk(n * (2.6 - e.dot(n)), 0.1)
			return
		if _from_ball():
			return
		# (all three blows of his hammer are seen: the hero does not stand so near him that the third comes down on its own master)
		if _b.h2._id() == "wsboss:power" and float(_b.h2.act["t"]) > 0.9:
			var e: Vector2 = h.world - _b.world
			if e.length() < 3.0:
				h.auto_attack = false
				_walk((e.normalized() if e.length() > 0.1 else Vector2(0.7, 0.7)).rotated(0.35) * 3.6 - e, 0.1)
				return
		# (one of his stones is trodden on, and its gas seen)
		if not _trod:
			var near = null
			for p in M._monsters.perils.list:
				if str(p.get("a1", "")) == "wsboss:trap" and float(p["t"]) > 0.4:
					if float(p["a"]) != 0.0:
						_trod = true
						return
					var q := Vector2(p["x"], p["y"])
					if near == null or q.distance_to(h.world) < near.distance_to(h.world):
						near = q
			if near != null:
				h.auto_attack = false
				_walk(near - h.world, 0.05)
				return
	# (his last charge: he waits for it with the middle of the floor behind him)
	if _lure:
		if h.auto_attack or h.auto_dir == Vector2.ZERO:
			_walk(_spot - h.world, 0.3)
		return
	# (the melds the film shows whole are not struck out of his hands: he holds his sword while the words hang)
	if _b.h2._id() == "wsboss:meld" and float(_b.h2.act["t"]) > 0.45 and float(_b.h2.act["t"]) < 1.7:
		h.auto_attack = false
		if M._arg("bare") != "" and _lead != "meld":
			_b.h2.act["lost"] = -9.0
	if _storm():
		return
	# (on foot the film is played about the middle of the floor: he stands beside what is to be seen, not before it, no further than three tiles off; only the snow's spared strip draws him out)
	if M._arg("bare") != "" and not _b.h2.in_saddle():
		if _middle():
			return
	if not h.auto_attack:
		return
	var off: Vector2 = h.world - _b.world
	var want := Vector2(1.0, -0.12).normalized() if off.x - off.y >= 0.0 else Vector2(-0.12, 1.0).normalized()
	if off.length() > 0.2 and off.normalized().dot(want) < 0.86:
		var way: Vector2 = off.normalized().slerp(want, 0.45) * maxf(off.length(), 2.0) + _b.world - h.world
		if WX.on_arena(h.world.x + way.x, h.world.y + way.y, 0.9):
			_walk(way, 0.0)


## THE BALL HUNTS HIM: he runs before it round the floor while it is young, and comes back in when it has zapped its fill.
func _from_ball() -> bool:
	for p in M._monsters.perils.list:
		if str(p.get("a1", "")) != "wsboss:orb" or float(p["t"]) < 0.1 or float(p["t"]) > 3.4:
			continue
		var mid := Vector2(12, 12)
		var on: Vector2 = h.world - mid
		var from: Vector2 = Vector2(p["x"], p["y"]) - mid
		# (one way round, the one that leads away from it)
		if _turn == 0.0:
			_turn = 1.0 if from.cross(on) >= 0.0 else -1.0
		var goal: Vector2 = mid + (on.normalized() if on.length() > 0.4 else Vector2(0.7, 0.7)).rotated(0.55 * _turn) * 4.6
		h.auto_attack = false
		_walk(goal - h.world, 0.1)
		return true
	_turn = 0.0
	return false


var _turn := 0.0


## THE STORM: he runs out of a strike as its stones wake, to the nearest place no sign lies over that is not far from the smith, and gets his blows in between; the second one has him.
func _storm(rings := [1.9, 2.8, 3.8, 5.0], struck := 1) -> bool:
	for p in M._monsters.perils.list:
		if str(p.get("a1", "")) != "wsboss:thunder":
			continue
		var t := float(p["t"])
		var near: Array = []
		for s in p["lay"]["spots"]:
			if s.has("on") and t < float(s["t"]) + float(s["r"]) + 0.05 and t > float(s["t"]) + 0.22 and int(s["k"]) != struck:
				near.append(Vector2(s["x"], s["y"]))
		if near.is_empty() or not near.any(func(q): return h.world.distance_to(q) < 2.1):
			return false
		var best: Vector2 = h.world
		var least := INF
		for i in 40:
			var q: Vector2 = _b.world + Vector2.from_angle(TAU * i / 40.0) * float(rings[i % 4])
			if q.distance_to(Vector2(12, 12)) > 6.9 or near.any(func(z): return z.distance_to(q) < 2.25):
				continue
			var c: float = q.distance_to(h.world) + (0.25 * q.distance_to(_b.world) if struck >= 0 else 0.0)
			# (room for the step a clap pushes him: not out of one and into the next)
			if struck >= 0:
				for z in near:
					c += 2.5 * maxf(0.0, 3.3 - z.distance_to(q))
			if c < least:
				least = c
				best = q
		h.auto_attack = false
		_walk(best - h.world, 0.1)
		return true
	return false


func _middle() -> bool:
	var mid := Vector2(12, 12)
	var id: String = _b.h2._id()
	var t: float = _b.h2.act["t"] if _b.h2.act != null else 0.0
	for p in M._monsters.perils.list:
		if str(p.get("a1", "")) == "wsboss:avalanche" and float(p["t"]) < float(p["dur"]) - 2.0:
			# (straight to the strip that is spared, the nearest place of it, and there he stays)
			var f := Vector2(p["fx"], p["fy"])
			var side := Vector2(f.y, -f.x) * float(p["lay"].get("side", 1))
			var goal := mid + side * 7.1 + f * clampf((h.world - mid).dot(f), -2.0, 2.0)
			h.auto_attack = false
			_walk(goal - h.world, 0.15)
			return true
		if str(p.get("a1", "")) == "wsboss:frostbite" and float(p["t"]) < 4.9:
			# (in to him, where the gale does not reach, beside him)
			var by: Vector2 = Vector2(1.0, -0.35).normalized()
			_walk(_b.world + by * 1.25 - h.world, 0.15)
			h.auto_attack = false
			return true
	# (while the two words hang, and between his moves: beside him, to the right of the picture, the middle within three tiles)
	if id == "wsboss:meld" and t < 1.85:
		var best: Vector2 = h.world
		var least := INF
		for i in 24:
			var q := mid + Vector2.from_angle(TAU * i / 24.0) * (2.6 if i % 2 else 1.6)
			var d: Vector2 = q - _b.world
			var on := Iso.to_screen(d.x, d.y)
			# (three tiles from him, at his side on the picture; the nearest such place)
			var cost: float = absf(d.length() - 2.9) * 2.0 + absf(on.y - 14.0) * 0.045 + (3.0 if on.x < 0.0 else 0.0) + q.distance_to(h.world) * 0.4
			if cost < least:
				least = cost
				best = q
		h.auto_attack = false
		_walk(best - h.world, 0.25)
		return true
	# (what comes of a word he walks out of by himself; but not off to the rim)
	if h.world.distance_to(mid) > 3.4 and h.auto_attack:
		_walk(mid - h.world, 0.5)
		return true
	return false


## HE LEADS IT ONTO HIM: `_lead`, the word whose work is to strike him. True: his way is chosen here.
func _leads() -> bool:
	if _lead == "":
		return false
	_lead_t += M.get_process_delta_time()
	if int(_b.h2.a1.get("turnedN", 0)) + int(_b.h2.a1.get("brokeN", 0)) > _had or _lead_t > 9.0:
		print("WSFIGHT %.1f led %s: %s" % [_t, _lead, "ON HIM" if _lead_t <= 9.0 else "NOT"])
		_lead = ""
		return false
	var act = _b.h2.act
	var t: float = act["t"] if act != null else 0.0
	var off: Vector2 = h.world - _b.world
	var by: Vector2 = off.normalized() if off.length() > 0.1 else Vector2(1, 0)
	match _lead:
		"meld":
			# (he strikes with all he has)
			if t > 0.75:
				h.auto_attack = true
				h.auto_dir = Vector2.ZERO
				return true
			_walk(_b.world + by * 1.2 - h.world, 0.15)
			return true
		"power":
			# (close by him while the third is aimed, and out from under it as it comes)
			if _b.h2._id() == "wsboss:power" and t > 1.6:
				var third := float(WX.D()["slams"][2])
				_walk(_b.world + by * 1.35 - h.world, 0.15)
				if t > third - 0.17:
					h.auto_lunge = h.world + by.rotated(0.6) * 3.0
				return true
		"flame":
			for p in M._monsters.perils.list:
				if str(p.get("a1", "")) == "wsboss:meteor" and int(p.get("aim", 0)) == 2 and float(p["t"]) < 0.0 and Vector2(p["x"], p["y"]).distance_to(_b.world) < 1.7:
					_walk(by.rotated(0.5) * 3.0, 0.1)
					return true
			if off.length() > 1.45:
				_walk(_b.world + by * 1.3 - h.world, 0.1)
				return true
		"lightning":
			for p in M._monsters.perils.list:
				if str(p.get("a1", "")) == "wsboss:orb" and float(p["t"]) > 0.4:
					var q := Vector2(p["x"], p["y"])
					var way: Vector2 = (_b.world - q).normalized()
					var goal: Vector2 = _b.world + way * 2.7
					# (round him, not through him)
					if way.dot(by) < 0.3:
						goal = _b.world + by.rotated((1.0 if by.cross(way) >= 0.0 else -1.0) * 0.9) * 2.6
					_walk(goal - h.world, 0.3)
					return true
		"frost", "poison":
			if _b.h2._id() == "wsboss:" + _lead and t < 1.5:
				return false
			if _b.h2._id() != "wsboss:charge":
				_walk(_goal() - h.world, 0.25)
				return true
			# (it turns with him till its mind is made up: so he stands till then)
			if t < float(AR.LOCK["charge"]) + 0.04:
				_walk(Vector2.ZERO, 1.0)
				return true
	return false


var _had := 0
var _was_id := ""
var _rest := false
var _tired := false
var _end := 0.0


func _strike(i: int) -> bool:
	return i < MELDS.size() and str(MELDS[i]).ends_with("!")


## Where he waits for the boar's charge, so that its way lies over his ice, or through his thorns.
func _goal() -> Vector2:
	if _lead == "frost":
		for p in M._monsters.perils.list:
			if str(p.get("a1", "")) == "wsboss:ice":
				_ice = Vector2(p["fx"], p["fy"])
		for d in [5.2, 4.6, 4.0]:
			for g in [0.0, 0.25, -0.25, 0.45, -0.45]:
				var q: Vector2 = _b.world + _ice.rotated(g) * d
				if WX.on_arena(q.x, q.y, 0.9):
					return q
		return _b.world + _ice * 3.4
	var best := Vector2.ZERO
	var near := 99.0
	for p in M._monsters.perils.list:
		if str(p.get("a1", "")) == "wsboss:trap" and float(p["a"]) == 0.0 and float(p["t"]) > 0.0:
			var q := Vector2(p["x"], p["y"])
			var d: Vector2 = q - _b.world
			var g: Vector2 = q + d.normalized() * 2.2
			if d.length() < 1.8 or not WX.on_arena(g.x, g.y, 0.8):
				continue
			if g.distance_to(h.world) < near:
				near = g.distance_to(h.world)
				best = g
	return best if best != Vector2.ZERO else h.world


func _walk(way: Vector2, near: float) -> void:
	h.auto_attack = false
	h.auto_dir = Iso.to_screen(way.x, way.y).normalized() if way.length() > near else Vector2.ZERO
	if h.auto_dir == Vector2.ZERO:
		h._turn((_b.world - h.world).normalized())


func _direct() -> void:
	_hands.call_deferred()
	if M._arg("bare") != "":
		(func() -> void: _wiped.call_deferred()).call_deferred()
	var now := Time.get_ticks_usec()
	if _last > 0:
		_slow = maxf(_slow, (now - _last) / 1000.0)
	_last = now
	_t += M.get_process_delta_time()
	if is_instance_valid(_b) and _b.dead and _end > 0.0:
		print("WSFIGHT GONE AT %d, %.2f into his end" % [Engine.get_frames_drawn(), _end])
		_end = 0.0
	if not is_instance_valid(_b) or _b.dead:
		return
	var held := 0.0
	if _b.h2.act != null and _b.h2._id() == "wsboss:death":
		_end = float(_b.h2.act["t"])
	for a in [_b.art, M._monsters.figure_of(preload("res://scripts/act3/wsboss_anew.gd").SHADE)]:
		if a != null:
			for s in a.sheets:
				held += s.get_width() * s.get_height() / 1048576.0 if s != null else 0.0
	if M._arg("at") != "" and floori(_t * 2.0) != floori((_t - M.get_process_delta_time()) * 2.0) and _t > 9.0:
		M.get_viewport().get_texture().get_image().save_jpg("%s/t_%05.1f.jpg" % [dir, _t], 0.9)
	if _b.cine == null and not _b.waits:
		if held > _most + 1.0:
			print("WSHELD %.1f MB at %.1f in %s" % [held, _t, _b._list])
		_most = maxf(_most, held)
	else:
		return
	var A: Dictionary = _b.h2.a1
	var act = _b.h2.act
	if act != null:
		if not is_same(act, _was):
			_was = act
			var id: String = _b.h2._id()
			_said.append("%.1f %s%s" % [_t, id.trim_prefix("wsboss:"), (" " + _b.h2.meld_of()) if id == "wsboss:meld" else ""])
			print("WSFIGHT %s, his life %d%%, the hero's %d%%" % [_said[-1], roundi(100.0 * _b.life / _b.max_life), roundi(100.0 * h.life / h.max_life)])
			# (which picture of the film that is: the game stands still for a blink at a blow, its clock runs behind the film)
			print("WSFRAME %d %s" % [Engine.get_frames_drawn(), _said[-1]])
			if id == "wsboss:spent":
				_tired = true
			if id == "wsboss:meld":
				if _strike(_melds):
					_lead = "meld"
					_lead_t = 0.0
					_had = int(A.get("turnedN", 0)) + int(A.get("brokeN", 0))
				_melds += 1
	# (`--bare=1`: STAGED: till the boar's mind is made up it is aimed through the middle of the floor, not at the hero)
	if M._arg("bare") != "" and (_staged or int(A.get("fallDue", 0)) != 0 or WAYS_IN.has(_run)) and _b.h2._id() == "wsboss:charge" and float(_b.h2.act["t"]) < float(AR.LOCK["charge"]) + 0.03:
		var end: Vector2 = WAYS_IN.get(_run if int(A.get("fallDue", 0)) == 0 else "", Vector2(10.9, 11.7))
		var to: Vector2 = (end - _b.world).normalized()
		_b.face = to
		A["fx"] = to.x
		A["fy"] = to.y
		if WAYS_IN.has(_run) and int(A.get("fallDue", 0)) == 0:
			var k := clampf(_b.world.distance_to(end) / WX.carry_all(), 0.15, 1.0)
			A["scale"] = minf(k, clampf(_b.h2._room(_b) / WX.carry_all(), 0.15, 1.0))
			A["lane"] = WX.carry_all() * float(A["scale"])
	# (`--bare=1`: his ice goes over the middle of the floor, so that all five lines of it stand)
	if M._arg("bare") != "" and _staged and _b.h2._id() == "wsboss:frost" and float(_b.h2.act["t"]) < 0.8:
		var c: Vector2 = Vector2(12.6, 12.6) - _b.world
		if c.length() > 0.6:
			_b.face = c.normalized()
			A["fx"] = _b.face.x
			A["fy"] = _b.face.y
	# (`--bare=1`: his boar's last run ends so far on that he, thrown clear of it, lands nearest the middle of the floor: his run is only made shorter, as by a wall; and the hero does not fall in a film)
	if M._arg("bare") != "":
		h.life = maxf(h.life, h.max_life * 0.45)
		if _b.h2._id() == "wsboss:fall" and not A.has("film_near"):
			A["film_near"] = true
			var f := Vector2(float(A.get("fx", _b.face.x)), float(A.get("fy", _b.face.y)))
			var all: float = WX.fall_carry(float(WX.A("FALL")["long"]))
			var had := float(A.get("scale", 1.0))
			var best := had
			var least := INF
			for i in 40:
				var k := lerpf(0.15, had, i / 39.0)
				var q: Vector2 = _b.world + f * all * k
				var d := WX.fall_landing(q.x, q.y, f.x, f.y).distance_to(Vector2(10.9, 11.7))
				if d < least:
					least = d
					best = k
			A["scale"] = best
			print("WSFIGHT he lands %.1f from the middle" % least)
	# (`--bare=1`: he stands where he stands: the hero beside him does not shove him over the floor)
	if M._arg("bare") != "" and not _b.h2.in_saddle() and _b.h2._id() != "wsboss:fall":
		if _held == Vector2.ZERO:
			_held = _b.world
			# (the film of the forge is cut from meld to meld: he stands left of the middle, the hero beside him, whatever way he was thrown)
			if M._arg("film") == "forge":
				_held = Vector2(10.6, 11.4)
				h.world = _held + Vector2(3.0, -0.4)
				h._place()
		_b.world = _held
	# (nor in the saddle, while he says a word)
	if M._arg("bare") != "" and _b.h2.in_saddle() and int(_b.h2.a1.get("fallDue", 0)) == 0:
		if _b.h2.act == null or _b.h2._id() in ["wsboss:power", "wsboss:flame", "wsboss:frost", "wsboss:lightning", "wsboss:poison"]:
			if _sat == Vector2.ZERO:
				_sat = _b.world
			_b.world = _sat
		else:
			_sat = Vector2.ZERO
	# --- his life, no lower than his order has come
	var before: float = _b.life
	var foot: bool = not _b.h2.in_saddle()
	if not foot:
		var least := 1.0 - 0.47 * float(_next) / maxi(1, SADDLE.size())
		var done: bool = _next >= SADDLE.size() and act == null and int(A.get("runs", 0)) == 0 and int(A.get("windNext", 0)) == 0
		# (all of them seen: the hero to the middle of the floor first, his last charge down it)
		if done and not _lure and int(A.get("fallDue", 0)) == 0:
			var P := WX.place()
			var mid: Vector2 = Vector2(float(P["cx"]), float(P["cy"])) - _b.world
			_lure = true
			_spot = _b.world + mid.normalized() * clampf(mid.length() * 0.4, 1.5, 2.0)
		if _lure and int(A.get("fallDue", 0)) == 0:
			_waited += M.get_process_delta_time()
			done = M._arg("bare") != "" or h.world.distance_to(_spot) < 0.6 or _waited > 1.3
		elif act != null:
			_lure = false
		if int(A.get("fallDue", 0)) == 0:
			_b.life = _b.max_life * (0.5 if done else least) if done or _b.life < _b.max_life * least else minf(_b.life, _b.max_life * (least + 0.06))
	else:
		var over: bool = _melds >= MELDS.size() and act == null and float(A.get("clock", 0.0)) > float(A.get("meldUntil", 0.0)) + (2.5 if M._arg("film") == "rest" else 0.1)
		# (the forge whole each time: he stays over the quarter of his life under which two blows do)
		var least := 0.5 - (0.2 if M._arg("film") == "forge" else 0.42) * _melds / maxi(1, MELDS.size())
		_b.life = maxf(1.0 if over and _b.h2._id() != "wsboss:death" else _b.life, _b.max_life * least if not over else 1.0) if not int(A.get("dying", 0)) else _b.life
		if not over:
			_b.life = minf(_b.life, _b.max_life * (least + (0.06 if _melds > 0 else 0.0)))
	if OS.has_environment("WS_BLOWS") and _b.h2._id() == "wsboss:charge":
		print("WSC %.2f at %.1f,%.1f face %.2f,%.2f hero %.1f,%.1f goal %s slid %s ice %s lead %s" % [_b.h2.act["t"], _b.world.x, _b.world.y, _b.face.x, _b.face.y, h.world.x, h.world.y, _goal(), _b.h2.act.get("slid", 0), AR.on_ice(_b, _b.world), _lead])
	# (what the film takes or gives is no blow of the hero's)
	if A.has("lifeWas"):
		A["lifeWas"] = float(A["lifeWas"]) + _b.life - before
	# (winded once: the film has no time for it after every charge)
	if act != null and _b.h2._id() == "wsboss:winded" and not act.has("until") or M._arg("bare") != "":
		_rest = true
	if _rest and int(A.get("windNext", 0)) != 0:
		A["windNext"] = 0
	# (not before the place's name is gone from the picture)
	if M._arg("wsintro") == "" and _t < 4.8 and act == null:
		A["wait"] = 0.4
		return
	# --- his next
	if act != null or foot:
		if foot and act == null and _melds >= MELDS.size():
			A["wait"] = 1.0
			return
		if foot and act == null and M._arg("film") == "forge" and (_melds == 0 and float(A.get("clock", 0.0)) < 5.0 or float(A.get("clock", 0.0)) < float(A.get("meldUntil", 0.0)) + 1.2):
			A["wait"] = 0.4
			return
		if foot and act == null:
			# (spent once, after the second meld: it is seen; no more of it, a film has no time to wait)
			A["spentNext"] = 0
			# (the sickness has run over the whole floor: the film does not wait for the last of its mist)
			if M._arg("bare") != "" and _melds > 0 and str(MELDS[_melds - 1]) == "contagion":
				for p in M._monsters.perils.list:
					if str(p.get("a1", "")) == "wsboss:contagion" and float(p["t"]) > 4.0:
						A["meldUntil"] = minf(float(A.get("meldUntil", 0.0)), float(A.get("clock", 0.0)))
			A["floorUntil"] = minf(float(A.get("floorUntil", 0.0)), float(A.get("meldUntil", 0.0)) + (3.0 if M._arg("film") == "rest" else (0.5 if M._arg("bare") != "" else 1.0)))
			A["want"] = (WX.D()["meldIds"] as Array).find(str(MELDS[_melds]).trim_suffix("!")) + 1
		if M._arg("film") == "rest" and foot and act == null and _melds == 1 and float(A.get("clock", 0.0)) < float(A.get("meldUntil", 0.0)) + 1.5:
			A["wait"] = 0.4
			return
		A["wait"] = minf(float(A.get("wait", 0.0)), 0.3)
		return
	if int(A.get("runs", 0)) > 0 or int(A.get("fallDue", 0)) != 0:
		return
	A["wait"] = minf(float(A.get("wait", 0.0)), 0.22)
	if _next >= SADDLE.size() and int(A.get("windNext", 0)) == 0:
		A["wait"] = 0.2
	# (the ball hunts him yet)
	if _lead == "lightning":
		return
	if int(A.get("windNext", 0)) != 0 or _next >= SADDLE.size() or float(A["wait"]) > 0.12:
		return
	var id: String = str(SADDLE[_next]).trim_suffix("!").get_slice(":", 0)
	_run = str(SADDLE[_next]).get_slice(":", 1) if ":" in str(SADDLE[_next]) else ""
	print("WSFIGHT %.1f he stands at %.1f, %.1f before %s" % [_t, _b.world.x, _b.world.y, SADDLE[_next]])
	var led: bool = str(SADDLE[_next]).ends_with("!")
	# (the hammer is led by one who stands by him already)
	if led and id == "power" and h.world.distance_to(_b.world) > 2.4 and _t < 12.0:
		A["wait"] = 0.1
		return
	if led and id == "charge":
		if _lead == "":
			_lead = _was_id if _was_id in ["frost", "poison"] else "frost"
			_lead_t = 0.0
			_had = int(A.get("turnedN", 0)) + int(A.get("brokeN", 0))
		if h.world.distance_to(_goal()) > 0.6 and _lead_t < 5.5:
			A["wait"] = 0.1
			return
	elif led:
		_lead = id
		_lead_t = 0.0
		_had = int(A.get("turnedN", 0)) + int(A.get("brokeN", 0))
	_was_id = id
	# (a blow close by waits for him to be there; his other moves do not)
	if _staged and id in ["gore", "stomp"] and h.world.distance_to(_b.world) > 2.6:
		A["wait"] = 0.1
		return
	_next += 1
	if id == "charge":
		A["runs"] = 1
		A["run"] = 0
		A["wheel"] = 0
	_b.face = (h.world - _b.world).normalized()
	A["fx"] = _b.face.x
	A["fy"] = _b.face.y
	_b.h2.start_act(_b, _b.h2.acts(), WX.ix(id), h)
	if id == "frost":
		_ice = _b.face
	# (what comes next is to run over it: he is on his way as soon as it lies)
	if id in ["frost", "poison"] and _next < SADDLE.size() and str(SADDLE[_next]) == "charge!":
		_lead = id
		_lead_t = 0.0
		_had = int(A.get("turnedN", 0)) + int(A.get("brokeN", 0))


## HOW OFTEN EACH MOVE HITS (`--film=casts --hand=good|careless --part=saddle|foot --class=<c> --cap=<s> [--kite=6]`): his moves in turn, his life and the hero's held; of every one
## how many were used and how many struck him.
var _casts := []
var _hits := []
var _pool := []


func _cast() -> void:
	if not is_instance_valid(_b) or _b.dead or _b.waits or _b.cine != null:
		return
	_t += M.get_process_delta_time()
	h.life = maxf(h.life, h.max_life * 0.8)
	if WSM.heard == null:
		WSM.heard = []
	for q in WSM.heard:
		var mv: String = {"rings": "stomp", "meteor": "flame", "ice": "frost", "orb": "lightning", "trap": "poison"}.get(q[0], q[0])
		if mv != "slamring":
			_hits.append([_t, mv, q[1] * 0.17, 0.0])
	WSM.heard = []
	var foot: bool = M._arg("part") == "foot"
	var A: Dictionary = _b.h2.a1
	if foot and _b.h2.in_saddle():
		A["foot"] = 1
	_b.life = _b.max_life * (0.4 if foot else 0.9)
	if M._arg("kite") != "" and M._arg("film") == "casts":
		# (one who strikes from afar and never comes near)
		(func():
			var off: Vector2 = h.world - _b.world
			if h.auto_attack or h.auto_dir == Vector2.ZERO:
				var far := float(M._arg("kite"))
				h.auto_attack = off.length() > far - 1.0
				if not h.auto_attack:
					var C := Vector2(float(WX.place()["cx"]), float(WX.place()["cy"]))
					var way: Vector2 = off.normalized()
					if not WX.on_arena(h.world.x + way.x, h.world.y + way.y, 0.7):
						way = (C - h.world).normalized().rotated(1.1) if way.cross(C - h.world) > 0.0 else (C - h.world).normalized().rotated(-1.1)
					h.auto_dir = Iso.to_screen(way.x, way.y).normalized()).call_deferred()
	var act = _b.h2.act
	if act != null:
		if not is_same(act, _was):
			_was = act
			var id: String = _b.h2._id().trim_prefix("wsboss:")
			# (struck out of his hands: no meld)
			if act.has("down") and not _casts.is_empty():
				_casts.pop_back()
			_casts.append([id if id != "meld" else _b.h2.meld_of(), _bt()])
		return
	var L: Array = ["charge", "charge", "power", "gore", "frost", "stomp", "flame", "lightning", "poison"] if not foot else WX.D()["meldIds"].duplicate()
	if _pool.is_empty():
		L.shuffle()
		_pool = L
	A["spentNext"] = 0
	if foot:
		if float(A.get("clock", 0.0)) < float(A.get("meldUntil", 0.0)) + 0.3:
			return
		A["meld"] = (WX.D()["meldIds"] as Array).find(_pool.pop_back())
	else:
		if float(A.get("wait", 0.0)) > 0.1:
			return
		if _pool[-1] in ["gore", "stomp"] and h.world.distance_to(_b.world) > 2.8:
			if _pool.any(func(x): return not x in ["gore", "stomp"]):
				_pool.push_front(_pool.pop_back())
				return
		A["runs"] = 0
		A["run"] = 0
		A["windNext"] = 0
		var id: String = _pool.pop_back()
		_b.face = (h.world - _b.world).normalized()
		_b.h2.start_act(_b, _b.h2.acts(), WX.ix(id), h)
		return
	_b.h2.start_act(_b, _b.h2.acts(), WX.ix("meld"), h)


func _bt() -> float:
	return _t


func casts() -> void:
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 1)
	before_fight = func() -> void:
		_t = 0.0
		for x in M._monsters.list:
			if is_instance_valid(x) and x.kind == "wsboss":
				_b = x
		M.get_tree().process_frame.connect(_cast)
	var rec: Dictionary = await _fight(M._arg("class"), 20, M._arg("hand"), float(M._arg("cap")))
	var N := {}
	for c in _casts:
		N[c[0]] = N.get(c[0], [0, 0, 0.0, 0.0])
		N[c[0]][0] += 1
	# (the boar's and the hammer's blows from the hero's own list; what his marks did from theirs)
	for q in rec["blows"]:
		var mv := str(q["mv"]).trim_prefix("wsboss:")
		if mv in ["charge", "gore", "power"]:
			_hits.append([float(q["t"]), mv, float(q["share"]), float(q["top"])])
	_hits.sort_custom(func(a, b): return a[0] < b[0])
	for q in _hits:
		var last = null
		for c in _casts:
			if float(c[1]) <= float(q[0]) + 0.05 and c[0] == q[1]:
				last = c
		if last == null:
			continue
		if last.size() < 3:
			last.append(1)
			N[q[1]][1] += 1
		N[q[1]][2] += q[2]
		N[q[1]][3] = maxf(N[q[1]][3], q[3])
	print("WSCASTS " + JSON.stringify({"hand": M._arg("hand"), "class": M._arg("class"), "kite": M._arg("kite"), "secs": rec["t"], "broken": _b.h2.a1.get("brokeN", 0) if is_instance_valid(_b) else 0, "turned": _b.h2.a1.get("turnedBy", []) if is_instance_valid(_b) else [], "n": N}))


func fight(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	kind = "wsboss"
	if M._arg("film") in ["casts", "farcasts"]:
		await casts()
		return
	if M._arg("film") == "still":
		await still()
		return
	before_fight = _here
	var F: Array = FILMS_MORE[M._arg("film")] if FILMS_MORE.has(M._arg("film")) else FILMS[M._arg("film") if M._arg("film") != "" else "fight"]
	SADDLE = F[0]
	MELDS = F[1]
	if M._arg("soundlog") != "":
		_log = SfxLog.put_on(M, func() -> float: return (Engine.get_frames_drawn() - _from) / 30.0)
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 4242)
	var rec: Dictionary = await _fight(M._arg("class") if M._arg("class") != "" else "warrior", 20, "good", float(M._arg("cap")) if M._arg("cap") != "" else 110.0)
	await M._wait(1.0)
	if M._arg("frames") != "":
		RenderingServer.frame_post_draw.disconnect(_keep)
	print("WSFIGHT TO %d" % Engine.get_frames_drawn())
	if _log != null:
		_log.write(M._arg("soundlog"))
	print("WSFIGHT %s in %.1f s; the hero fell %d times, %d flasks, %d dodges; struck: %s" % ["HE IS DEAD" if rec.get("won") else "NOT WON", rec.get("t", 0.0), rec.get("falls", 0), rec.get("flasks", 0),
		rec.get("evades", 0), ", ".join(rec.get("blows", []).map(func(x): return "%.1f %s" % [x["t"], str(x["mv"]).trim_prefix("wsboss:")]))])
	print("WSFIGHT the most of his pictures held %.1f MB; the longest frame %.0f ms" % [_most, _slow])


## WHAT ONE WORD TAKES FROM A HERO WHO STANDS STILL IN ALL OF IT (`--film=still --class=<c> [--pose=<word>,...]`): each word and meld once, no other move between, his life put back every picture; lines WSSTILL.
func still() -> void:
	seed(5)
	await _trial(M._arg("class") if M._arg("class") != "" else "warrior", 20)
	M.get_tree().process_frame.disconnect(_direct)
	h = M.hero
	while _b.waits or _b.cine != null or _b.state == "sleep":
		await M.get_tree().process_frame
	h.auto_whirl = false
	h.unhurt = false
	h.practice = false
	h.stats.erase("dodge")
	var L: Array = ["power", "flame", "frost", "lightning", "poison"] + WX.D()["meldIds"].duplicate()
	for w in L:
		if M._arg("pose") != "" and not (w in M._arg("pose").split(",")):
			continue
		var meld: bool = w in WX.D()["meldIds"]
		_b.world = Vector2(11.0, 11.0)
		h.world = _b.world + Vector2(2.4, 1.0)
		h._place()
		_b.face = (h.world - _b.world).normalized()
		_b.life = _b.max_life * (0.4 if meld else 0.9)
		_b.h2.a1["foot"] = 1 if meld else 0
		_b.h2.a1["spentNext"] = 0
		_b.h2.a1["fx"] = _b.face.x
		_b.h2.a1["fy"] = _b.face.y
		if meld:
			_b.h2.a1["meld"] = (WX.D()["meldIds"] as Array).find(w)
		h.life = h.max_life
		h.barrier = h.max_barrier
		var whole: float = h.max_life + h.max_barrier
		var lost := 0.0
		var most := 0.0
		var t := 0.0
		_b.h2.start_act(_b, _b.h2.acts(), WX.ix("meld" if meld else w), h)
		while t < 11.0:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			var d: float = h.max_life + h.max_barrier - h.life - h.barrier
			lost += maxf(0.0, d)
			most = maxf(most, d)
			h.life = h.max_life
			h.barrier = h.max_barrier
			h.auto_attack = false
			h.auto_dir = Vector2.ZERO
			if _b.h2.act == null:
				_b.h2.a1["wait"] = 9.0
				_b.h2.a1["runs"] = 0
				_b.h2.a1["windNext"] = 0
				_b.h2.a1["fallDue"] = 0
		print("WSSTILL %s: %d%% of him, the heaviest %d%% %s" % [w, roundi(100.0 * lost / whole), roundi(100.0 * most / whole), "ok" if lost <= 0.6 * whole else "WRONG"])
	print("WSSTILL done")
