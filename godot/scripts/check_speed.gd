## THE SPEED AND TANK TEST (his words, 26 Nov 2026: “Give me a speed test to see which class can finish a level the fastest.  And
## which class can get the tankiest.  And a breakdown of the builds and why”):
##   godot ... -- --only=speed --shots=<dir>   with WS_DMG_GEAR=<file> (tools/godot_dmg_gear.ts 20); WS_SPEED="warrior ranger" for
##   some builds only; WS_SPEED_PART="clear" or "tank" for one half only; WS_TOUGH (the hard clear's life, x1000 if not given);
##   WS_TANK_DMG (the tank fight's blows, x15 if not given). Written to <shots>/speed.txt.
## Each hero of level 50, every talent point and word slot open, as the damage check makes them (check_dmg.gd, whose choosing this
## uses: the best gear there is, four words burned into each piece, his attribute points and his four words chosen for it).
##   THE CLEAR. His fastest build: the damage check's, its front led by lightning (in the damage test of 25 Nov every hero's quickest
##     pack of six died fastest to Forking or Wildfire in front). Then floor 19 as the game has it, every monster on it but its
##     boss, cleared by a player who does nothing clever: he walks the shortest way to the nearest monster, strikes with his quick
##     attack and his hold as often as each is ready, and uses his evasive move to cover ground; blows do him no harm. Seconds
##     till all are dead; then again with every monster a thousand times as tough (as deep in endless as a build like his is
##     made for), where his damage counts as much as his feet.
##   THE TANK. His toughest build: the same choosing, but for what he can stand rather than what he deals (his life and barrier,
##     less what his armour, dodge, block and resistances take off a blow, his regeneration, leech and shield over twenty seconds:
##     _ehp), with the talents of his tree that keep him alive. Then on floor 20, seven of its own (one an elite) that cannot die,
##     striking many times harder than on the story floor; he fights back with his quick attack and his hold. Seconds till he falls
##     (the practice room's rule keeps the game going: up again at once), three times.
extends "res://scripts/check_dmg.gd"

const Iso := preload("res://scripts/iso.gd")
const CLEAR_FLOOR := "floor19"
const CLEAR_CAP := 1500.0
const TANK_CAP := 180.0

## The tank builds' talents: those of each tree that keep him alive, and the rest on what he deals.
const TANK_TALENTS := {
	"ranger": ["wildcompanion", "huntcompanion", "longshot", "widetraps", "snare", "minefield", "lightstep", "keeneye", "venom", "quickdraw"],
	"warrior": ["greatsword", "sweepingcut", "thickskin", "bulwark", "shieldwall", "resolute", "unbreakable", "drilledleap", "footwork", "honededge"],
	"tinkerer": ["lightningrod", "markii", "growthserum", "shrapnel", "tar", "thebigone", "clustervials", "madmixture", "bombsaway", "overdrive"],
	"mage_fire": ["bittercold", "aura", "lasting", "deepfreeze", "frostwarp", "rime", "shatter", "kindling", "searing", "spear"],
	"warlock": ["branded", "withering", "hexchain", "terribleroar", "bounddemon", "pyre", "hunger", "feast", "bloodlust", "souldebt"],
	"brawler": ["vguardup", "vhangtime", "vstiffjab", "vknockdown", "vwallslam", "vlauncher", "vaftershock", "vthunderknee", "vlonglegs", "vswitchkick"],
}

var tank_mode := false
var lines: Array = []


func _put(s: String) -> void:
	lines.append(s)
	print("SPEED " + s)


## The chooser's measure: his damage (the damage check's), or in the tank's choosing what he can stand.
func _dps() -> float:
	if not tank_mode:
		return super._dps()
	return _ehp()


## WHAT HE CAN STAND, worked out: his life and barrier, and twenty seconds of what he gets back (regeneration, leech and his shield
## from his quick attack's hits), over the share of an average blow that reaches him (dodged, blocked, his armour off its plain
## part, his resistances off the rest: seven tenths of floor 20's blows plain).
func _ehp() -> float:
	var r: Dictionary = h.loadout.r(0)
	var d: float = h.dodge_chance()
	var b: float = minf(float(Words.data()["guard"]["blockCap"]), float(h.stats.get("block_chance", 0.0))) / 100.0
	var a: float = h.armour_cut()
	var res: float = (h.resist("fire") + h.resist("frost") + h.resist("light")) / 300.0
	var m: float = (1.0 - d) * (1.0 - b) * (0.7 * (1.0 - a) + 0.3 * (1.0 - clampf(res, 0.0, 0.9)))
	var hits: float = maxf(0.3, float(r["rate"])) * h.attack_pace() * float(r["count"])
	var back: float = float(h.stats.get("life_regen", 0.0)) + (float(r.get("leech", 0.0)) + float(r.get("shield", 0.0))) * hits
	return (h.max_life + h.max_barrier + 20.0 * back) / maxf(0.02, m)


func run(main, hero, d: String) -> void:
	preload("res://scripts/heroes/ranger_bow.gd").off_for("check_speed")
	M = main
	h = hero
	dir = d
	G = JSON.parse_string(FileAccess.get_file_as_string(OS.get_environment("WS_DMG_GEAR")))
	# (the balance fixes' switches, for their before and after: WS_BIG_WAIT=1, heroes/tinkerer.gd BIG_ONE_WAIT; WS_DEF_EVEN=1, loot.gd
	# DEFENCE_EVEN)
	if OS.has_environment("WS_BIG_WAIT"):
		preload("res://scripts/heroes/tinkerer.gd").BIG_ONE_WAIT = OS.get_environment("WS_BIG_WAIT") == "1"
	if OS.has_environment("WS_DEF_EVEN"):
		preload("res://scripts/loot.gd").DEFENCE_EVEN = OS.get_environment("WS_DEF_EVEN") == "1"
	# (the Brawler remade, heroes/brawler2.gd: WS_BRAWLER2=1 its switch on; WS_B2_FORK=vquickhands or vheavyhands, the side of his
	# fork in his talents, in place of Viper Jab or Long Legs)
	# (stuns made rare, monster.gd STUNS_RARE: WS_STUNS_RARE=1 on)
	if OS.has_environment("WS_STUNS_RARE"):
		preload("res://scripts/monster.gd").STUNS_RARE = OS.get_environment("WS_STUNS_RARE") == "1"
	if OS.has_environment("WS_BRAWLER2"):
		B2.on = OS.get_environment("WS_BRAWLER2") == "1"
	var only: Array = Array(OS.get_environment("WS_SPEED").split(" ", false)) if OS.has_environment("WS_SPEED") else []
	var part := OS.get_environment("WS_SPEED_PART") if OS.has_environment("WS_SPEED_PART") else ""
	# (floor 20 first, for its own kind of monster: what the chooser's dummy and the tank's foes are made of)
	M.go_to("floor20", "start")
	await M._wait(2.0)
	_arena()
	_put("FLOOR 20's own monsters: %s" % _lives())
	await _set_out()
	_put("the tank fight's foes: %s (the floor's most common)" % kind)
	for b0 in BUILDS:
		var b: Dictionary = b0
		if b["id"] == "mage_frost":
			continue
		if b["cls"] == "brawler":
			b = b0.duplicate(true)
			b["talents"] = _b2_talents(b["talents"])
		if not only.is_empty() and not only.has(b["id"]):
			continue
		if part != "tank":
			await _clear_test(b)
		if part != "clear":
			await _tank_test(b)
	var f := FileAccess.open(dir + "/speed.txt", FileAccess.WRITE)
	f.store_string("\n".join(lines) + "\n")
	f.close()
	print("SPEED DONE")


# --- the builds ---

const B2 := preload("res://scripts/heroes/brawler2.gd")


## (the Brawler remade) His talents with the side of his fork, WS_B2_FORK, in place of Viper Jab or Long Legs.
static func _b2_talents(list: Array) -> Array:
	var out: Array = list.duplicate()
	if not B2.on or not OS.has_environment("WS_B2_FORK"):
		return out
	for x in ["vviperjab", "vlonglegs"]:
		var i := out.find(x)
		if i >= 0:
			out[i] = OS.get_environment("WS_B2_FORK")
			return out
	return out


## (the Brawler remade) With a globe lit and his jump ready, he flies his blow at `at`.
func _b2_fly(at: Vector2) -> void:
	if B2.on and h.cls == "brawler" and h.kit != null and not h.kit.globes.is_empty() and int(h.kit.charges[2]) >= 1:
		h.auto_lunge = at

func _show_build(b: Dictionary, picks: Dictionary, ws: Array, talents: Array) -> void:
	var s: Dictionary = h.stats
	_put("  attributes: Str %d, Dex %d, Int %d; life %d, barrier %d, armour %d (takes %d%% of a plain blow), dodge %d%%, block %d%%, resist fire %d%% frost %d%% lightning %d%%, regeneration %.1f a second; walks %.2f tiles a second" % [s["str"], s["dex"], s["int"], int(h.max_life), int(h.max_barrier), int(s.get("armor", 0)), roundi(h.armour_cut() * 100.0), roundi(h.dodge_chance() * 100.0), roundi(minf(50.0, float(s.get("block_chance", 0.0)))), roundi(h.resist("fire")), roundi(h.resist("frost")), roundi(h.resist("light")), float(s.get("life_regen", 0.0)), h.walk_pace()])
	_put("  his quick attack's words: in front %s; behind %s. Worked out: %d damage a second into one, what he can stand %d" % [_wn(ws[0]) + ", " + _wn(ws[1]), _wn(ws[2]) + ", " + _wn(ws[3]), int(super._dps()), int(_ehp())])
	_put("  talents: %s" % ", ".join(talents))
	for sl in picks:
		_put("    %s: %s + %s" % [sl, picks[sl]["base"]["name"], ", ".join((picks[sl]["opts"] as Array).map(func(o): return str(o["word"])))])


static func _wn(w) -> String:
	return "-" if w == null else str(w)


## His fastest build: the damage check's, led by lightning.
func _speed_build(b: Dictionary) -> Dictionary:
	tank_mode = false
	await M.go_to("floor20", "start")
	await M._wait(1.0)
	_arena()
	_hero(b, true)
	var bb: Dictionary = b.duplicate()
	bb["must"] = "lightning"
	bb.erase("also")
	var ws: Array = [null, null, null, null]
	_gear(b["cls"])
	ws = _with_must(bb, ws, [1, 2, 3])
	_gear(b["cls"])
	ws = _with_must(bb, ws, [1, 2, 3])
	var picks := _gear(b["cls"])
	_share_points(b)
	_set_words(ws)
	return {"picks": picks, "ws": ws}


## His toughest: points where they make him toughest, the gear and the four words chosen for it, the talents that keep him alive.
func _tank_build(b: Dictionary) -> Dictionary:
	tank_mode = true
	await M.go_to("floor20", "start")
	await M._wait(1.0)
	_arena()
	var tb: Dictionary = b.duplicate()
	tb["talents"] = TANK_TALENTS[b["id"]]
	if b["cls"] == "brawler":
		tb["talents"] = _b2_talents(tb["talents"])
	# (WS_TANK_TALENTS="a,b,c": these in place of the build's own, to weigh one talent against the rest)
	if OS.has_environment("WS_TANK_TALENTS"):
		tb["talents"] = Array(OS.get_environment("WS_TANK_TALENTS").split(",", false))
	_hero(tb, false)
	_gear(b["cls"])
	var best_attr := ""
	# (WS_TANK_ATTR: his points held to one attribute, str, dex or int; WS_TANK_FAM: his armour held to one kind, heavy, leather or
	# cloth (_bases): the three defences each built for, to weigh them against each other)
	var attrs: Array = [OS.get_environment("WS_TANK_ATTR")] if OS.has_environment("WS_TANK_ATTR") else ["str", "dex", "int"]
	for _round in 2:
		var best := -1.0
		for at in attrs:
			_points_in(b, at)
			var v := _ehp()
			if v > best:
				best = v
				best_attr = at
		_points_in(b, best_attr)
		_gear(b["cls"])
	var ws: Array = _words([null, null, null, null], [0, 1, 2, 3])
	var picks := _gear(b["cls"])
	ws = _words(ws, [0, 1, 2, 3])
	_set_words(ws)
	tank_mode = false
	return {"picks": picks, "ws": ws, "attr": best_attr, "talents": tb["talents"]}


## (WS_TANK_FAM, the tank's choosing only: armour of that kind alone, loot.gd base_family; the rest as the damage check has them)
func _bases(cls: String, slot: String) -> Array:
	var list: Array = super._bases(cls, slot)
	if not tank_mode or not OS.has_environment("WS_TANK_FAM"):
		return list
	var fam := OS.get_environment("WS_TANK_FAM")
	var kept: Array = list.filter(func(x): return M.loot.base_family({"slot": slot, "name": x["name"]}) in [fam, ""])
	return kept if not kept.is_empty() else list


## Every attribute point of his fifty levels in one attribute.
func _points_in(b: Dictionary, at: String) -> void:
	var C: Dictionary = Words.data()["classes"][b["cls"]]
	for k in ["str", "dex", "int"]:
		M.loot.attrs[k] = float(C["attrs"][k])
	M.loot.attrs[at] += float(G.get("attrPerLevel", 5)) * (LEVEL - 1)
	M.loot.derive()


# --- the clear ---

func _clear_test(b: Dictionary) -> void:
	_put("")
	_put("=== %s: THE CLEAR ===" % str(b["cls"]).to_upper())
	var t0 := Time.get_ticks_msec()
	var made: Dictionary = await _speed_build(b)
	_put("  (his build chosen in %.0f s)" % ((Time.get_ticks_msec() - t0) / 1000.0))
	_show_build(b, made["picks"], made["ws"], b["talents"])
	var tough := float(OS.get_environment("WS_TOUGH")) if OS.has_environment("WS_TOUGH") else 1000.0
	for k in [1.0, tough]:
		var res: Dictionary = await _clear_level(b, k)
		_put("  FLOOR 19%s: %d of %d monsters dead in %.1f s (walking %.0f s, fighting %.0f s, %.0f tiles walked; %d out of reach)%s" % ["" if k == 1.0 else " x%d TOUGH" % int(k), res["dead"], res["all"], res["t"], res["walk"], res["fight"], res["tiles"], res["unreached"], "" if res["done"] else " — NOT FINISHED in %d s" % int(CLEAR_CAP)])


## The walk grid from where he stands: each tile's steps from him (-1 never), and the tile it was reached from.
func _flood(from: Vector2i) -> Array:
	var mp = M.map
	var n: int = mp.w * mp.h
	var dist := PackedInt32Array()
	dist.resize(n)
	dist.fill(-1)
	var came := PackedInt32Array()
	came.resize(n)
	came.fill(-1)
	# (standing where the walk grid has no floor, on a ledge's edge or a door's pier: from the nearest tile that has)
	if not mp.passable(from.x, from.y):
		var near := Vector2i(-1, -1)
		for rr in range(1, 4):
			for oy in range(-rr, rr + 1):
				for ox in range(-rr, rr + 1):
					if near.x < 0 and mp.passable(from.x + ox, from.y + oy):
						near = Vector2i(from.x + ox, from.y + oy)
			if near.x >= 0:
				break
		if near.x < 0:
			return [dist, came]
		from = near
	var q := PackedInt32Array([from.y * mp.w + from.x])
	dist[q[0]] = 0
	var head := 0
	while head < q.size():
		var c: int = q[head]
		head += 1
		var cx: int = c % mp.w
		var cy: int = c / mp.w
		for o in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1), Vector2i(1, 1), Vector2i(1, -1), Vector2i(-1, 1), Vector2i(-1, -1)]:
			var nx: int = cx + o.x
			var ny: int = cy + o.y
			if not mp.passable(nx, ny):
				continue
			# (a corner cut only where both sides are open)
			if o.x != 0 and o.y != 0 and (not mp.passable(cx + o.x, cy) or not mp.passable(cx, cy + o.y)):
				continue
			var j: int = ny * mp.w + nx
			if dist[j] >= 0:
				continue
			dist[j] = dist[c] + 1
			came[j] = c
			q.append(j)
	return [dist, came]


## A tile his monsters may stand on near it, for one standing where the walk grid has no floor (on a ledge's edge).
func _tile_of(p: Vector2) -> Vector2i:
	return Vector2i(floori(p.x), floori(p.y))


func _clear_level(b: Dictionary, life_k: float) -> Dictionary:
	await M.go_to(CLEAR_FLOOR, "start")
	await M._wait(2.0)
	h.unhurt = true
	h.practice = false
	h.life = h.max_life
	var mons: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.boss)
	for m in mons:
		m.max_life *= life_k
		m.life = m.max_life
	var all := mons.size()
	var melee: bool = b["cls"] in ["warrior", "brawler"]
	var reach := 1.6 if melee else 5.0
	var t := 0.0
	var walk_t := 0.0
	var fight_t := 0.0
	var tiles := 0.0
	var skip := {}
	var target = null
	var path: Array = []
	var replan := 0.0
	var best_d := INF
	var since := 0.0
	var unreached := 0
	var done := false
	var stranded := 0.0
	var ldist := PackedInt32Array()
	var was: Vector2 = h.world
	while t < CLEAR_CAP:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		h.life = h.max_life
		tiles += h.world.distance_to(was)
		was = h.world
		replan -= dt
		# (waiting, nothing in reach: he looks again every half second)
		if stranded > 0.0 and replan > 0.0:
			h.auto_dir = Vector2.ZERO
			continue
		if target == null or not is_instance_valid(target) or target.dead or replan <= 0.0:
			replan = 0.5
			var fl := _flood(_tile_of(h.world))
			var dist: PackedInt32Array = fl[0]
			var came: PackedInt32Array = fl[1]
			ldist = dist
			var pick = null
			var pick_d := 1 << 30
			unreached = 0
			for m in M._monsters.list:
				if not is_instance_valid(m) or m.dead or m.boss or skip.get(m.get_instance_id(), -1.0) > t:
					continue
				var tl := _tile_of(m.world)
				var dd := -1
				# (it, or a tile beside it)
				for oy in range(-1, 2):
					for ox in range(-1, 2):
						var tx: int = tl.x + ox
						var ty: int = tl.y + oy
						if tx < 0 or ty < 0 or tx >= M.map.w or ty >= M.map.h:
							continue
						var v: int = dist[ty * M.map.w + tx]
						if v >= 0 and (dd < 0 or v < dd):
							dd = v
				if dd < 0:
					unreached += 1
					continue
				if dd < pick_d:
					pick_d = dd
					pick = m
			if pick == null:
				# (none left he can walk to: done; or, while some are out of his reach where he stands (a portcullis down across the hall: 4.5 s, act3/keep.gd), he waits for it, 15 s at most)
				if unreached == 0:
					done = true
					break
				stranded += 0.5
				if stranded > 15.0:
					break
				target = null
				continue
			stranded = 0.0
			if pick != target:
				best_d = INF
				since = 0.0
			target = pick
			# the way to it, from him
			path = []
			var tl2 := _tile_of(target.world)
			var at := -1
			var at_d := 1 << 30
			for oy in range(-1, 2):
				for ox in range(-1, 2):
					var tx: int = tl2.x + ox
					var ty: int = tl2.y + oy
					if tx < 0 or ty < 0 or tx >= M.map.w or ty >= M.map.h:
						continue
					var v: int = dist[ty * M.map.w + tx]
					if v >= 0 and v < at_d:
						at_d = v
						at = ty * M.map.w + tx
			while at >= 0:
				path.push_front(Vector2(at % M.map.w + 0.5, at / M.map.w + 0.5))
				at = came[at]
		var to: Vector2 = target.world - h.world
		var dlen: float = to.length()
		var see: bool = M._monsters.sees(h.world, target.world)
		if dlen <= reach + float(target.r) and see:
			h.auto_dir = Vector2.ZERO
			if to.length() > 0.01:
				h._turn(to.normalized())
			h.auto_attack = true
			h.auto_whirl = true
			_b2_fly(target.world)
			fight_t += dt
			since = 0.0
		else:
			# (along the way: the furthest of the next few tiles of it he can walk straight to)
			while path.size() > 1 and h.world.distance_to(path[0]) < 0.6:
				path.pop_front()
			var aim: Vector2 = target.world if see else (path[0] if not path.is_empty() else target.world)
			for k in range(mini(3, path.size()) - 1, 0, -1):
				if M._monsters.sees(h.world, path[k]):
					aim = path[k]
					break
			var wd: Vector2 = (aim - h.world).normalized()
			h.auto_dir = Iso.to_screen(wd.x, wd.y).normalized()
			# (his evasive move, to cover ground, where the way runs straight on)
			# (never over a wall or a drop: where it lands, floor a short walk from him by the walk grid)
			var land: Vector2 = h.world + wd * 4.0
			var lt := _tile_of(land)
			var ok: bool = lt.x >= 0 and lt.y >= 0 and lt.x < M.map.w and lt.y < M.map.h and ldist.size() == M.map.w * M.map.h
			if ok:
				var ld: int = ldist[lt.y * M.map.w + lt.x]
				ok = ld >= 0 and ld <= 8
			# (WS_NO_EVADE: not at all, for a hero whose evasive move holds him up more than it carries him: the Brawler's jump, a move of
			# his combo, stands him still while it plays)
			if dlen > 6.0 and ok and not OS.has_environment("WS_NO_EVADE") and M._monsters.sees(h.world, land):
				h.auto_lunge = land
			walk_t += dt
			# (no nearer in four seconds: let it be for twenty)
			if dlen < best_d - 0.5:
				best_d = dlen
				since = 0.0
			else:
				since += dt
				if since > 4.0:
					skip[target.get_instance_id()] = t + 20.0
					target = null
					since = 0.0
	h.auto_dir = Vector2.ZERO
	h.auto_whirl = false
	var dead := 0
	for m in mons:
		if not is_instance_valid(m) or m.dead:
			dead += 1
	return {"t": t, "walk": walk_t, "fight": fight_t, "tiles": tiles, "dead": dead, "all": all, "unreached": unreached, "done": done}


# --- the tank ---

func _tank_test(b: Dictionary) -> void:
	_put("")
	_put("=== %s: THE TANK ===" % str(b["cls"]).to_upper())
	var t0 := Time.get_ticks_msec()
	var made: Dictionary = await _tank_build(b)
	_put("  (his build chosen in %.0f s; his points all in %s)" % [(Time.get_ticks_msec() - t0) / 1000.0, made["attr"]])
	_show_build(b, made["picks"], made["ws"], made["talents"])
	var k := float(OS.get_environment("WS_TANK_DMG")) if OS.has_environment("WS_TANK_DMG") else 15.0
	var times: Array = []
	# (WS_TANK_TRIES: fewer tries, for a trace)
	var tries := int(OS.get_environment("WS_TANK_TRIES")) if OS.has_environment("WS_TANK_TRIES") else 3
	for _try in tries:
		times.append(await _tank_fight(k))
	times.sort()
	_put("  STANDS among seven of floor 20's own (blows x%d), fighting back: %s s (middle %.1f s)" % [int(k), ", ".join(times.map(func(x): return "%.1f" % x)), times[times.size() / 2]])


func _tank_fight(k: float) -> float:
	_clear()
	await M.get_tree().process_frame
	h.world = spot
	h._place()
	h.unhurt = false
	h.practice = true
	h.life = h.max_life
	h.barrier = h.max_barrier
	var foes: Array = []
	for n in 7:
		var a := TAU * n / 7.0
		var m = M._monsters.call_up(kind, spot + Vector2(cos(a), sin(a)) * 1.6, 900, -Vector2(cos(a), sin(a)))
		m.xp = 0
		m.max_life = 1e12
		m.life = 1e12
		m.dmg_min *= k
		m.dmg_max *= k
		if n == 0:
			m.elite = true
		m.state = "chase"
		m.seen = true
		foes.append(m)
	var t := 0.0
	var prev: float = h.life
	# (WS_TANK_CAP: a shorter fight, for a trace)
	var cap := float(OS.get_environment("WS_TANK_CAP")) if OS.has_environment("WS_TANK_CAP") else TANK_CAP
	while t < cap:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		# (he stands his ground, his face to the nearest)
		var near = null
		for m in foes:
			if is_instance_valid(m) and not m.dead and (near == null or m.world.distance_to(h.world) < near.world.distance_to(h.world)):
				near = m
		if near != null and near.world.distance_to(h.world) > 0.01:
			h._turn((near.world - h.world).normalized())
		h.auto_attack = true
		h.auto_whirl = true
		if near != null:
			_b2_fly(near.world)
		# (WS_TANK_TRACE: every two seconds, his life and barrier, how many of them are within two tiles of him, the decoys)
		if OS.has_environment("WS_TANK_TRACE") and int(t / 2.0) != int((t - dt) / 2.0):
			var close := 0
			var states := {}
			for m in foes:
				if is_instance_valid(m) and m.world.distance_to(h.world) <= 2.0:
					close += 1
				if is_instance_valid(m):
					states[m.state] = int(states.get(m.state, 0)) + 1
			var held := 0
			var reeling := 0
			var far: Array = []
			for m in foes:
				if is_instance_valid(m) and not m.dead:
					if m.stun_t > 0.0:
						held += 1
					if m.stagger_t > 0.0:
						reeling += 1
					far.append(snappedf(m.world.distance_to(h.world), 0.1))
			_put("    t %.0f: life %d/%d barrier %d; %d within 2 tiles; their states %s; stunned %d, staggered %d; how far %s; decoys %d; he %s, invuln %.2f" % [t, h.life, h.max_life, h.barrier, close, str(states), held, reeling, str(far), M._monsters.decoys.size(), str(h.kit.mv.get("id", "-")) if h.kit != null and "mv" in h.kit else "-", h._invuln])
		# (fallen: the practice room's rule stood him up again, his life full at once)
		if h.life >= h.max_life - 0.5 and prev < h.max_life * 0.5:
			break
		prev = h.life
	h.practice = false
	h.unhurt = true
	h.auto_whirl = false
	return t
