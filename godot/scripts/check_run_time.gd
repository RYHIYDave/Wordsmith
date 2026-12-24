## HOW LONG A FLOOR TAKES (`--only=runtime --run=1 --floors=1,2 --cls=warrior`), from town back to town, played by the check's middling
## hand (check_autorun.gd's way of walking and striking): the hero the level select makes for the floor, Fire on his quick attack and
## Power on his hold from floor 6. He goes for the floor's boss and fights whatever is awake near him or within NEAR steps of him; drinks
## a flask under 35% of his life, evades half the blows he sees coming, takes an orb when low. He can be hurt; fallen, he rises where he
## fell with half his life (every fall counted, the first the game's own). The clock: the game's, from his leaving the town's start for
## the waypoint to his standing in town again, entrances and lessons with it. A line a floor, RUNTIME.
extends "res://scripts/check_autorun.gd"

const SaveT := preload("res://scripts/save.gd")
## (steps off within which a sleeping foe is fought; an awake one's reach, tiles)
const NEAR := 9
const AWAKE := 11.0
## (a line of how it goes, every so many seconds)
const TELL := 30.0

var falls := 0
## (of them, before his boss was awake; and the lowest his life was before that)
var falls_way := 0
## (whose blows took how much of his life on the way, in whole lives; who struck last at each fall)
var took := {}
var fell_to: Array = []
var _life_was := 0.0
var low_way := 1.0
var level_way := 0
var flasks := 0
var last_ev := -99.0
var winds := {}
var met := {}
var over := -1.0
var _was := Vector2.INF
var _held := 0.0
var _side_t := 0.0
var _turns := 0
var out_on := false
var boss_met := false
## (`--hand=careless`: he never gets out of a blow's way)
var evades := true


func _now() -> float:
	return Engine.get_process_frames() / 30.0


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	hurts = true
	evades = M._arg("hand") != "careless"
	var cls: String = M._arg("cls") if M._arg("cls") != "" else "warrior"
	if M._touch != null:
		M._touch.on = false
	for fs in M._arg("floors").split(",", false):
		var f := int(fs)
		seed(7000 + f + 100 * int(M._arg("turn")))
		M.set_class(cls, true)
		var r: Dictionary = M.trial_run(cls, f)
		if f == 1:
			r = {"cls": cls, "mode": "normal", "level": 1, "xp": 0, "points": 0, "words": {"fire": 1}, "gold": 0, "depth": 1, "cleared": 0, "way": 1, "ring": true, "body": true}
		r["front"] = [["fire"], [], []] if f <= 5 else [["fire"], ["power"], []]
		r["oneLife"] = true
		r["asked"] = true
		if f in [2, 3]:
			r["furnace"] = "asked"
		if f >= 6:
			r["meld"] = "open"
			r["furnace"] = "done"
		if f >= 20:
			r["bird"] = "mended"
			r["birdParts"] = 7
		SaveT.restore_run(M, r)
		M.loot.taught = true
		h.walked = 1000.0
		M._build(M.home_place(), "start")
		M._arrived()
		await M._wait(0.5)
		M.loot.derive()
		h.life = h.max_life
		h.barrier = h.max_barrier
		M.loot.potions = M.loot.POTIONS
		var t0 := _now()
		# (the walk to the waypoint, or floor 1's stairs, at his own pace)
		var to: Vector2 = M._way.at if f > 1 else Vector2(float(M.town.data["stair"]["x"]), float(M.town.data["stair"]["y"]) + 0.5)
		await M._wait(h.world.distance_to(to) * 1.15 / 4.6)
		if f == 1:
			M.go_to("floor1", "stairs")
		else:
			h.world = to
			h._place()
			await M._wait(0.2)
			M._way.warp()
		var wait0 := _now()
		while (M.place != "floor%d" % f or M._going) and _now() - wait0 < 20.0:
			await M.get_tree().process_frame
		# (nobody looks: nothing drawn, so that the clock of the wall is let off)
		if DisplayServer.get_name() == "headless":
			M._place.visible = false
			for c in M.get_children():
				if c is CanvasLayer:
					c.visible = false
		print("RUNTIME   .. down: at %s, going %s, paused %s, the way awake %s, here %s, he at %s, the way at %s" % [M.place, M._going, M.get_tree().paused, M._way.awake if M._way != null else "-", M._way.here() if M._way != null else "-", h.world, to])
		falls = 0
		falls_way = 0
		took = {}
		fell_to = []
		boss_met = false
		low_way = 1.0
		flasks = 0
		last_ev = -99.0
		winds = {}
		met = {}
		over = -1.0
		var on := _now()
		var p: Dictionary = await _play(f, 1.0)
		var dead := _boss_down()
		var t1 := _now()
		var home := false
		var horde_told = M._monsters.horde.told() if M._monsters != null and M._monsters.horde != null else {}
		if dead:
			home = await _home()
		print("RUNTIME " + JSON.stringify({"f": f, "cls": cls, "all_s": snappedf(_now() - t0, 0.1), "to_boss_dead_s": snappedf((over if over > 0.0 else t1) - on, 0.1), "boss": dead, "home": home, "falls_way": falls_way, "took": took, "fell_to": fell_to, "low_way": snappedf(low_way, 0.01), "evades": evades, "horde": horde_told, "met": met.size(), "slain": p["dead"], "on_floor": p["all"], "falls": falls, "flasks": flasks, "stalls": p["stalls"]}))


func _boss_off() -> float:
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss and not m.dead:
			return m.world.distance_to(h.world)
	return -1.0


func _boss_down() -> bool:
	return M.home_way != null and is_instance_valid(M.home_way) and M.home_way.won


func _done() -> bool:
	# (`--till=boss`: no further than his boss awake: the falls before him are what is asked)
	if boss_met and M._arg("till") == "boss":
		return true
	if _boss_down():
		if over < 0.0:
			over = _now()
		return true
	return false


func _far(m, dd: int) -> int:
	if m.boss:
		return 1000 + dd
	if m.has_meta("piece"):
		return 900 + dd
	if (m.state != "sleep" and m.world.distance_to(h.world) < AWAKE) or dd <= NEAR:
		return dd
	# (those who hold what opens the way to him: a player is told of them)
	if str(m.kind) in ["stoker", "keyblade", "keyflame"]:
		return 1500 + dd
	return 5000 + dd


func _first(kept: Dictionary) -> Array:
	var out: Array = _burning(kept)
	# (WHAT THE QUEST'S LINE SENDS HIM TO, a lever, the gear, the crank, a key, the temple's door: as soon as nobody is at him, not when
	# all he can reach are dead, as the plain autorun has it: floors 3 to 5 took this hand minutes of going back for sleepers)
	if out.is_empty() and M.map.depth in [3, 4, 5]:
		var near := false
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead and m.state != "sleep" and m.world.distance_to(h.world) < 8.0:
				near = true
		if not near:
			out = _spots(kept)
			if not out.is_empty():
				return out
	if out.is_empty() and h.life < h.max_life * 0.7:
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead and m.state != "sleep" and m.world.distance_to(h.world) < 7.0:
				return out
		for d in M.loot._drops:
			if str(d["kind"]) == "orb" and d["at"].distance_to(h.world) < 10.0:
				var node = d
				out.append(Spot.new("orb", d["at"], func(): return not M.loot._drops.has(node)))
	return out


func _mid(_dt: float, t: float) -> bool:
	if M.get_tree().paused:
		M.get_tree().paused = false
	M.loot.offer = ""
	if fmod(t, TELL) < _dt:
		print("RUNTIME   .. floor %s, %d s, %d met, %d falls, at %s, the boss %.0f tiles off (wall %.0f s; %d floods %.1f s)" % [M.place, int(t), met.size(), falls, h.world, _boss_off(), Time.get_ticks_msec() / 1000.0, floods, flood_ms / 1000.0])
	# (floor 10: out along the causeway to its far end, once nobody is at him by the gate)
	var G = M.map.f10gate
	var st = M.stone
	if G != null and st != null and not st.on_stone() and st._boss() != null and h.alive and (out_on or h.world.distance_to(st.landing) < 1.3):
		out_on = true
		h.auto_attack = false
		h.auto_whirl = false
		var s: float = G.along(h.world)
		var to: Vector2 = G.at(clampf(s + 1.2, -12.0, G.len + 0.4))
		var g: Vector2 = to - h.world
		h.auto_dir = Vector2((g.x - g.y) * 32.0, (g.x + g.y) * 16.0).normalized()
		return true
	out_on = false
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m.state != "sleep" and m.world.distance_to(h.world) < AWAKE:
			met[m.get_instance_id()] = true
	var up := false
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss and (m.dead or m.state != "sleep"):
			up = true
	boss_met = up
	if not up:
		low_way = minf(low_way, h.life / maxf(1.0, h.max_life))
		if h.life < _life_was - 0.01:
			var who := _whose()
			took[who] = snappedf(float(took.get(who, 0.0)) + (_life_was - h.life) / maxf(1.0, h.max_life), 0.01)
	_life_was = h.life
	if not h.alive:
		falls += 1
		if not up:
			falls_way += 1
			fell_to.append(_whose())
		h.revive(4.0)
		h.life = h.max_life * 0.5
		M._fell_for = -1.0
		h._place()
		return true
	# (caught on a corner: he feels his way round it, one side, then the other, as a thumb does)
	if _side_t > 0.0:
		_side_t -= _dt
		return true
	if h.auto_attack or h.auto_dir == Vector2.ZERO or h.world.distance_to(_was) > 0.15:
		_was = h.world
		_held = 0.0
	else:
		_held += _dt
		if _held > 0.8:
			_held = 0.0
			_side_t = 0.35
			_turns += 1
			h.auto_dir = h.auto_dir.rotated([1.2, -1.2, 2.2, -2.2][_turns % 4])
	if h.life < h.max_life * 0.35 and M.loot.potions > 0:
		M.loot.drink()
		flasks += 1
	if evades and h.cls != "brawler" and t - last_ev > 4.0 and h.held <= 0.0:
		for m in M._monsters.list:
			if not is_instance_valid(m):
				continue
			var id: int = m.get_instance_id()
			if m.dead or str(m.state) != "windup" or m.world.distance_to(h.world) > 3.5:
				winds.erase(id)
				continue
			if not winds.has(id):
				winds[id] = [t, randf() < 0.5]
			elif winds[id][1] and t - winds[id][0] >= 0.4:
				h.auto_lunge = h.world + (h.world - m.world).normalized() * 3.0
				last_ev = t
				winds.erase(id)
				break
	return false


## To the waypoint as it rises, and home by it.
func _home() -> bool:
	h.unhurt = true
	var t := 0.0
	var C := preload("res://scripts/check_one_floor.gd").new()
	C.M = M
	C.h = h
	while t < 60.0 and not M.is_home(M.place):
		await M.get_tree().process_frame
		t += 1.0 / 30.0
		if M._inv != null and M._inv.visible:
			M._inv.toggle()
		if M.get_tree().paused:
			M.get_tree().paused = false
		var w = M.home_way
		if w != null and is_instance_valid(w) and w.state == "open":
			C._walk(w)
	h.auto_dir = Vector2.ZERO
	while M._going:
		await M.get_tree().process_frame
	await M._wait(0.5)
	return M.is_home(M.place)


## (what the flooding costs of the wall's time)
var flood_ms := 0
var floods := 0


func _flood(from: Vector2i) -> Array:
	var a := Time.get_ticks_msec()
	var out: Array = super._flood(from)
	flood_ms += Time.get_ticks_msec() - a
	floods += 1
	return out


func _whose() -> String:
	var b = h.get("struck_by")
	if b is Object:
		if not is_instance_valid(b):
			return "gone"
		return ("rabble " if b.get("rabble") else "") + str(b.get("kind"))
	return str(b)
