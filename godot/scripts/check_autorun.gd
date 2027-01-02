## THE AUTOPILOT RUN (his pick, 27 Nov 2026, the next sweep: “A full run per class”): `--only=autorun --cls=<class> --shots=<dir>`.
## A new hero of the class, as he starts, plays floors 1 to 5 as a plain player would (check_speed.gd's player: the shortest way to
## the nearest monster, his quick attack and his hold as each is ready, his evasive move to cover ground), every monster on each floor
## and its boss, none of his blows harming him, the monsters a fifth as hard to kill (WS_AUTORUN_LIFE) so that a level 1 hero gets
## through: what is watched is where a player gets stuck, not how hard it is. Each floor: how many of its monsters fell, whether its
## boss did, how often he could get no nearer to the one he went for (STALLS: let be and come back to), how long; and, the boss
## dead, whether its way on opened. Pictured where he stalls. One line a floor, AUTORUN, and the sum.
extends "res://scripts/check_speed.gd"

## (how long a floor is played at most, in seconds of the game: WS_AUTORUN_CAP)
var CAP := float(OS.get_environment("WS_AUTORUN_CAP")) if OS.has_environment("WS_AUTORUN_CAP") else 300.0


## (a place he walks to that is no monster: a lever, a thing of a quest lying where it fell, the forge crank, the temple door)
class Spot:
	var world: Vector2
	var r := 0.3
	var dead := false
	var def := {}
	var done: Callable
	## (struck at, from within his reach, not walked onto)
	var strike := false
	func _init(what: String, at: Vector2, is_done: Callable) -> void:
		def = {"name": what}
		world = at
		done = is_done


const GEAR = preload("res://scripts/stoker.gd").Gear
const KEY = preload("res://scripts/keybearers.gd").TempleKey
var n_bad := 0


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	# (WS_AUTORUN_SEED=<n>: the same throws each time; with WS_LAYING and --fixed-fps the same minute for two trees)
	if OS.has_environment("WS_AUTORUN_SEED"):
		seed(int(OS.get_environment("WS_AUTORUN_SEED")))
	var k := float(OS.get_environment("WS_AUTORUN_LIFE")) if OS.has_environment("WS_AUTORUN_LIFE") else 0.2
	if OS.has_environment("WS_AUTORUN_PROBE"):
		await _probe(OS.get_environment("WS_AUTORUN_PROBE"))
		return
	if OS.has_environment("WS_AUTORUN_WALK"):
		await _walk(OS.get_environment("WS_AUTORUN_WALK"))
		return
	if OS.has_environment("WS_AUTORUN_SHOT"):
		await _shot(OS.get_environment("WS_AUTORUN_SHOT"))
		return
	if OS.has_environment("WS_AUTORUN_PRESS"):
		await _press(int(OS.get_environment("WS_AUTORUN_PRESS")))
		return
	# (ENDLESS, his word, 27 Nov 2026, after “run through the whole game, all 20 levels”: “And endless”: WS_AUTORUN_ENDLESS=N, the
	# endless levels 1 to N one after another, as the game makes each (game.ts nextEndless: a floor at random, never the one just
	# beaten, stronger each level), from the hero made ready for floor 20 (`--trial=20`))
	if OS.has_environment("WS_AUTORUN_ENDLESS"):
		var prev := 20
		var e0 := int(OS.get_environment("WS_AUTORUN_ENDLESS_FROM")) if OS.has_environment("WS_AUTORUN_ENDLESS_FROM") else 1
		for e in range(e0, int(OS.get_environment("WS_AUTORUN_ENDLESS")) + 1):
			M.endless = e
			M.endless_floor = M.endless_floor_for(e, prev)
			M.in_endless = true
			var ef: int = M.endless_floor
			await M.go_to("floor%d" % ef, "down" if ef > 1 else "start")
			await M._wait(2.0)
			var r := await _play(ef, k)
			var ok: bool = r["boss"] and r["stalls"] <= 3 and r["dead"] * 10 >= r["all"] * 8
			if not ok:
				n_bad += 1
			print("AUTORUN %s endless %d (floor %d) %s: %d of %d monsters, boss %s, %d stalls, %.0f s" % [h.cls, e, ef, "OK" if ok else "LOOK", r["dead"], r["all"], "dead" if r["boss"] else "alive", r["stalls"], r["t"]])
			prev = ef
		print("AUTORUN %s: endless, %d to look at" % [h.cls, n_bad])
		return
	var last := int(OS.get_environment("WS_AUTORUN_TO")) if OS.has_environment("WS_AUTORUN_TO") else 5
	for f in range(int(OS.get_environment("WS_AUTORUN_FROM")) if OS.has_environment("WS_AUTORUN_FROM") else 1, last + 1):
		if M.place != "floor%d" % f or OS.has_environment("WS_AUTORUN_SEED"):
			await M.go_to("floor%d" % f, "down" if f > 1 else "stairs")
		await M._wait(2.0)
		# (WS_ARMS=two: the Gladiator's other way in his hands)
		if OS.has_environment("WS_ARMS") and M.loot.gear.get("mainhand") != null:
			load("res://scripts/heroes/six_arms.gd").arm(M.loot, OS.get_environment("WS_ARMS"))
			M.loot.derive()
			h.dress(M.loot.gear["mainhand"], M.loot.gear["offhand"])
		# (WS_AUTORUN_WORDS=<move 0 to 2>:<in front>:<behind>, more with commas: these on his moves, all his slots open)
		if OS.has_environment("WS_AUTORUN_WORDS"):
			M.loot.level = 30
			M.loot.ring_lit = true
			M.loot.derive()
			h.loadout.set_level(30, true)
			for q in OS.get_environment("WS_AUTORUN_WORDS").split(",", false):
				var w: PackedStringArray = q.split(":")
				print("AUTORUN WORDS on move %s: %s in front '%s', %s behind '%s'" % [w[0], w[1], h.loadout.put(int(w[0]), "front", w[1]), w[2], h.loadout.put(int(w[0]), "behind", w[2])])
			h.loadout.refresh()
			h.talents_changed()
			print("AUTORUN WORDS his move reads: %s" % [h.loadout.r(int(OS.get_environment("WS_AUTORUN_WORDS")[0])).get("lines", [])])
		var r := await _play(f, k)
		if OS.has_environment("WS_ARMS"):
			print("AUTORUN in his hands: %s, his way %s" % [M.loot.gear["mainhand"].get("kind", "?"), h.kit.arms()])
		var ok: bool = r["boss"] and r["stalls"] <= 3 and r["dead"] * 10 >= r["all"] * 8
		if not ok:
			n_bad += 1
		if OS.has_environment("WS_AUTORUN_SEED"):
			print("AUTORUN MINUTE seed %s: %d felled; %d taps, %d holds; he struck for %.1f s of it and walked for the rest" % [OS.get_environment("WS_AUTORUN_SEED"), r["dead"], h.uses[0], h.uses[1], r["struck"]])
		print("AUTORUN %s floor %d %s: %d of %d monsters, boss %s, %d stalls, %.0f s; the way on %s" % [h.cls, f, "OK" if ok else "LOOK", r["dead"], r["all"], "dead" if r["boss"] else "alive", r["stalls"], r["t"], r["way"]])
	if real:
		print("AUTORUN %s, his life his own: lost %.1f lives in all, lowest %.0f%%, %d flasks" % [h.cls, lost / h.max_life, lowest * 100.0, drunk])
		_ledger()
	print("AUTORUN %s: 5 floors, %d to look at" % [h.cls, n_bad])


## (how long a floor takes, check_run_time.gd: a hand that can be hurt; what it does each frame, how far off a foe counts for it, what
## it goes to first, when it is done)
var hurts := false


## (floor 10: out along the causeway to its far end, once he is at the gate: as check_run_time.gd _mid)
var _out_on := false
func _over_gate() -> bool:
	var G = M.map.f10gate
	var st = M.stone
	if G == null or st == null or st.on_stone() or st._boss() == null or not (_out_on or h.world.distance_to(st.landing) < 1.3):
		_out_on = false
		return false
	_out_on = true
	h.auto_attack = false
	h.auto_whirl = false
	var to: Vector2 = G.at(clampf(G.along(h.world) + 1.2, -12.0, G.len + 0.4))
	var g: Vector2 = to - h.world
	h.auto_dir = Vector2((g.x - g.y) * 32.0, (g.x + g.y) * 16.0).normalized()
	return true


func _mid(_dt: float, _t: float) -> bool:
	return false


func _far(_m, dd: int) -> int:
	return dd


func _first(kept: Dictionary) -> Array:
	return _burning(kept)


func _done() -> bool:
	return false


## (whether what he shoots gets to it: a check's own, check_heroes6_strength.gd; here, whatever he sees)
func _open_to(_target) -> bool:
	return true


## (check_heroes6_strength.gd: how near he goes to strike; whether his hold is worth pressing now)
func _reach_of(was: float) -> float:
	return float({"necromancer": 1.8, "assassin": 1.8, "gladiator": 1.6, "cleric": 1.9}.get(h.cls, was))


func _holds() -> bool:
	# (the six new heroes' holds want something first, favour or six shots: a hand that never lets go of the hold never taps)
	return not h.cls in ["necromancer", "assassin", "gladiator", "cleric", "spellslinger", "cannoneer"] or Engine.get_process_frames() % 120 < 24


## (WS_AUTORUN_REAL=1: his life goes down as it does in play, he drinks a flask below two fifths of it, and if he falls the floor is over)
## (and where his life went and what came back of it: each blow as hero.gd keeps it, `blow_log`; his barrier; what healed him)
func _ledger() -> void:
	var n := 0
	var raw := 0.0
	var off := 0.0
	var soaked := 0.0
	var life := 0.0
	var dodged := 0
	var blocked := 0
	for b in h.blow_log:
		n += 1
		raw += float(b["raw"])
		if b.get("dodged", false):
			dodged += 1
		elif b.get("blocked", false):
			blocked += 1
		else:
			off += float(b["raw"]) - float(b["dmg"]) - float(b.get("barrier", 0.0))
			soaked += float(b.get("barrier", 0.0))
			life += float(b["dmg"])
	print("AUTORUN LEDGER %s: life %.0f, barrier %.0f, armour %.0f (%.0f%% off), dodge %.0f%%, block %.0f%%; %d blows of %.1f lives raw; dodged %d, blocked %d, %.1f lives off by armour and guard, %.1f by his barrier, %.1f from his life; the rest (burn, poison) %.1f; healed %.1f; one at a time %.0f%% of his seconds, more than one %.0f%%; hot %.0f%%" % [
		h.cls, h.max_life, h.max_barrier, float(h.stats.get("armor", 0.0)), h.armour_cut(0.0) * 100.0, h.dodge_chance() * 100.0, float(h.stats.get("block_chance", 0.0)),
		n, raw / h.max_life, dodged, blocked, off / h.max_life, soaked / h.max_life, life / h.max_life, (lost - life) / h.max_life, healed / h.max_life,
		100.0 * near_t[0] / maxf(1.0, near_t[2]), 100.0 * near_t[1] / maxf(1.0, near_t[2]), 100.0 * near_t[3] / maxf(1.0, near_t[2])])

	print("AUTORUN LEDGER %s: of his boss %.1f lives; his ring at a blow, on the average, %.2f" % [h.cls, _boss_took / h.max_life, _blaze_at / maxf(1.0, n)])


var healed := 0.0
var near_t := [0.0, 0.0, 0.0, 0.0]
var real := OS.get_environment("WS_AUTORUN_REAL") == "1"
var lost := 0.0
var lowest := 1.0
var drunk := 0
var _was_life := 0.0
var _blows := 0
## (WS_AUTORUN_LOG=<file>: each blow a line: when, raw, from his life, by his barrier, his boss's or not, his ring, how many burn, his guard)
var _log = null
var _boss_took := 0.0
var _blaze_at := 0.0
func _live() -> void:
	while h.blow_log != null and _blows < h.blow_log.size():
		var b: Dictionary = h.blow_log[_blows]
		_blows += 1
		if b.get("by") != null and is_instance_valid(b["by"]) and b["by"].get("boss"):
			_boss_took += float(b["dmg"])
		if h.kit != null and h.kit.get("blaze") != null:
			_blaze_at += float(h.kit.blaze)
		if _log == null and OS.has_environment("WS_AUTORUN_LOG"):
			_log = FileAccess.open(OS.get_environment("WS_AUTORUN_LOG"), FileAccess.WRITE)
			_log.store_line("life %.0f barrier %.0f" % [h.max_life, h.max_barrier])
		if _log != null:
			var one: bool = b.get("by") != null and is_instance_valid(b["by"]) and b["by"].get("boss")
			_log.store_line("%.2f %.1f %.1f %.1f %d %.2f %.0f %.2f" % [near_t[2], float(b["raw"]), float(b["dmg"]), float(b.get("barrier", 0.0)), 1 if one else 0,
				float(h.kit.blaze) if h.kit != null and h.kit.get("blaze") != null else 0.0, float(h.kit.burning) if h.kit != null and h.kit.get("burning") != null else 0.0, h._talent_guard()])
	lost += maxf(0.0, _was_life - h.life)
	healed += maxf(0.0, h.life - _was_life)
	var dt: float = M.get_process_delta_time()
	var by := 0
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) < 2.5 + m.r:
			by += 1
	near_t[2] += dt
	if by > 0:
		near_t[0 if by == 1 else 1] += dt
	if h.kit != null and h.kit.get("hot"):
		near_t[3] += dt
	lowest = minf(lowest, h.life / h.max_life)
	if h.alive and h.life < h.max_life * 0.4 and M.loot.potions > 0:
		var had: int = M.loot.potions
		M.loot.drink()
		drunk += had - int(M.loot.potions)
	_was_life = h.life


func _play(f: int, life_k: float) -> Dictionary:
	# (WS_AUTORUN_TALENTS=a,b: his talents, for a test hero, who has none)
	if OS.has_environment("WS_AUTORUN_TALENTS"):
		h.talents = Array(OS.get_environment("WS_AUTORUN_TALENTS").split(",", false))
		h.talents_changed()
	h.unhurt = not (real or hurts)
	# (and a hold counted by the picture, not by the clock on the wall)
	if OS.has_environment("WS_AUTORUN_SEED"):
		h.fx.film_step = 1.0 / 30.0
		# (nothing is looked at: not drawn, ten times as quick; it wants --fixed-fps)
		RenderingServer.render_loop_enabled = false
		seed(int(OS.get_environment("WS_AUTORUN_SEED")))
	h.blow_log = []
	# (WS_AUTORUN_TUNE=ring.less:0,feast:0: the Demon's numbers tried, for this run)
	for q in OS.get_environment("WS_AUTORUN_TUNE").split(",", false):
		var kv: PackedStringArray = q.split(":")
		var way: PackedStringArray = kv[0].split(".")
		var D := preload("res://scripts/heroes/demon.gd")
		var T: Dictionary = D.N if D.N.has(way[0]) else D.Tree20.N
		if way.size() == 1:
			T[way[0]] = float(kv[1])
		else:
			T[way[0]][way[1]] = float(kv[1])
	# (the thumbs' own reading of the glass stopped: with --touch=1 it would write "no thumb" over the way he is sent, each frame)
	if M._touch != null:
		M._touch.set_process(false)
		M._touch.set_physics_process(false)
	_was_life = h.life
	h.practice = false
	var mons: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead)
	for m in mons:
		m.max_life *= life_k
		m.life = m.max_life
	var all := mons.size()
	var melee: bool = h.cls in ["warrior", "brawler", "demon"]
	var reach := _reach_of(2.8 if h.cls == "demon" else (1.6 if melee else 5.0))
	var t := 0.0
	var stalls := 0
	var skip := {}
	var target = null
	var path: Array = []
	var replan := 0.0
	var best_d := INF
	var best_way := 1 << 30
	var since := 0.0
	var stranded := 0.0
	var ldist := PackedInt32Array()
	var spots := {}
	var e_at := -99.0
	var chains := 0
	var offers := 0
	var hit_life := INF
	var hit_since := 0.0
	var vain := 0
	var stepping := float(OS.get_environment("WS_AUTORUN_STEP"))
	var step_at := 0.0
	var vains := {}
	var struck := 0.0
	while t < CAP:
		await M.get_tree().process_frame
		# (the gear screen opened on a word come by, as the game does for a hero with no word at work: DONE, as a player who
		# plays on presses it; counted)
		if M._inv != null and M._inv.visible:
			M._inv.toggle()
			offers += 1
		var dt: float = M.get_process_delta_time()
		t += dt
		if h.auto_dir == Vector2.ZERO:
			struck += dt
		if hurts:
			if _done():
				break
			if _mid(dt, t):
				continue
		elif real:
			_live()
			if not h.alive:
				print("AUTORUN   he FELL on floor %d at %.0f s" % [f, t])
				break
		else:
			h.life = h.max_life
		replan -= dt
		if M.place != "floor%d" % f:
			break
		if not hurts and _over_gate():
			since = 0.0
			continue
		if h.held > 0.0 or h.scene_pace > 0.0:
			# (a boss's entrance has him: that he comes no nearer meanwhile is no stall)
			since = 0.0
			hit_since = 0.0
			continue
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
			var unreached := 0
			# (THE SWAMP COLOSSUS'S OBELISKS: while one burns he cannot be hurt; the nearest burning one struck down first, as a player
			# who reads "Strike them down." does)
			var urgent: Array = _nearest_spot(_first(spots), dist)
			if urgent[0] != null:
				pick = urgent[0]
				pick_d = urgent[1]
			for m in (M._monsters.list if pick == null else []):
				if not is_instance_valid(m) or m.dead or skip.get(m.get_instance_id(), -1.0) > t:
					continue
				var tl := _tile_of(m.world)
				var dd := -1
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
				dd = _far(m, dd)
				if dd < pick_d:
					pick_d = dd
					pick = m
			if pick == null and unreached > 0:
				# (all he can reach are dead: what a player goes to next, the nearest he can reach: a lever to raise its gate, a gear or
				# key lying where its bearer fell, the forge crank with its gear, the temple door with its keys)
				var got: Array = _nearest_spot(_spots(spots), dist)
				pick = got[0]
				var lv_d: int = got[1]
				if pick != null:
					pick_d = lv_d
				elif stranded == 0.0:
					var far: Array = []
					for m in M._monsters.list:
						if is_instance_valid(m) and not m.dead and far.size() < 6:
							far.append("%s at %s" % [m.def.get("name", "?") if m.get("def") is Dictionary else "?", m.world])
					print("AUTORUN   out of reach on floor %d, he at %s: %s" % [f, h.world, ", ".join(far)])
					M._snap(dir + "/reach_%s_f%d.png" % [h.cls, f])
			if pick == null:
				if unreached == 0:
					break
				stranded += 0.5
				# (on the Swamp Colossus's stone, his fight on: his tentacles come and go, and he waits for them, as a player does)
				var fight_on: bool = M.stone != null and M.stone.on_stone() and M.stone._boss() != null
				if stranded > (45.0 if hurts else 15.0) and not fight_on:
					break
				target = null
				continue
			stranded = 0.0
			if pick != target:
				best_d = INF
				best_way = 1 << 30
				since = 0.0
				hit_life = INF
				hit_since = 0.0
			target = pick
			path = []
			var tl2 := _tile_of(target.world)
			var at := -1
			var at_d := 1 << 30
			# (a thing to be taken or turned: its own tile, where he can be; a monster: any tile next to it, from which he strikes)
			if target is Spot and dist[tl2.y * M.map.w + tl2.x] >= 0:
				at = tl2.y * M.map.w + tl2.x
				at_d = -1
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
		if target is Spot and target.done.call():
			print("AUTORUN   %s done on floor %d at %s" % [target.def["name"], f, target.world])
			target.dead = true
			continue
		var to: Vector2 = target.world - h.world
		var dlen: float = to.length()
		# (in sight, or within his reach whatever lies between: across the Swamp Colossus's water, which sight does not cross)
		var see: bool = M._monsters.sees(h.world, target.world) or (not (target is Spot) and dlen <= minf(reach, 2.0) + float(target.r))
		# (a boss who waits behind his gate cannot be hurt from outside it: up to him)
		# (a thing to take is walked onto, not stood off from: a key is taken from 0.6 tiles, a lever from 1.5)
		# (A CHAINED RARE, held: nothing reaches him till his chains are broken, E within 2.4 tiles; a player after his word goes up
		# to him and breaks them)
		var chain = _held_chain(target)
		see = see and _open_to(target) and (target is Spot or chain != null or not M._monsters.shut_in(target))
		# (one who shoots goes on till nothing stands in his shot's way: a pillar's edge beside him stops it, though he sees past it)
		if see and h.cls in ["ranger", "spellslinger", "cannoneer", "mage", "warlock"] and not (target is Spot) and dlen > 0.5:
			var clear := true
			for q in range(1, int(dlen * 4.0) + 1):
				var on_way: Vector2 = h.world + to * (float(q) * 0.25 / dlen)
				if on_way.distance_to(target.world) > float(target.r) + 0.3 and not h.shot_clear(on_way.x, on_way.y):
					clear = false
					break
			see = clear
		if chain != null and dlen <= 2.2 and see and t - e_at > 1.5:
			e_at = t
			chains += 1
			M._key(KEY_E)
		# (WS_AUTORUN_STEP=<seconds>: for a film, his swipe too, now and then, at one a little way off)
		if stepping > 0.0 and t - step_at > stepping and see and dlen > 2.6 and dlen < 6.5 and not (target is Spot):
			step_at = t
			h.auto_lunge = target.world
		if dlen <= (0.1 if target is Spot and not target.strike else (1.0 if target is Spot else (minf(reach, 2.0) if chain != null or (not (target is Spot) and target.boss and (target.waits or target.state == "sleep")) else reach) + float(target.r))) and see:
			h.auto_dir = Vector2.ZERO
			if to.length() > 0.01:
				h._turn(to.normalized())
			h.auto_attack = true
			# (WS_AUTORUN_NOHOLD=1: his tap alone, so that the Demon's ring is seen to grow to its widest)
			h.auto_whirl = OS.get_environment("WS_AUTORUN_NOHOLD") != "1" and _holds()
			since = 0.0
			# (one who shoots looses at the nearest, kit.gd _aim: in a crowd that one is whom he is at, not the one behind it)
			if not (target is Spot) and h.kit != null and chain == null:
				var near = M._monsters.nearest(h.world, dlen)
				if near != null and near != target and not near.waits and skip.get(near.get_instance_id(), -1.0) <= t and M._monsters.sees(h.world, near.world):
					target = near
					hit_life = float(near.life)
					hit_since = 0.0
			# (STRUCK AT IN VAIN: twelve seconds at it, in reach and in sight, and its life no less: pictured, let be for twenty)
			if not (target is Spot):
				if float(target.life) < hit_life - 0.01:
					hit_life = float(target.life)
					hit_since = 0.0
				else:
					hit_since += dt
				# (one of a crowd, behind a corner: a player goes for another of them sooner)
				if hit_since > (3.0 if target.get("rabble") else 12.0):
					stalls += 1
					vain += 1
					print("AUTORUN   (as he strikes in vain: the ground under him walkable %s, room for him %s, a shot's way there %s, held %.1f, rooted %.1f, life %.0f)" % [M.map.walkable(floori(h.world.x), floori(h.world.y)), M.map.fits(h.world.x, h.world.y, h.RADIUS), h.shot_clear(h.world.x, h.world.y), h.held, h.root_t, h.life])
					if vain <= 3:
						M._snap(dir + "/vain_%s_f%d_%d.png" % [h.cls, f, vain])
					print("AUTORUN   (and the one he strikes at: the ground under it walkable %s, a shot's way there %s, %.2f off, it can be struck %s)" % [M.map.walkable(floori(target.world.x), floori(target.world.y)), h.shot_clear(target.world.x, target.world.y), h.world.distance_to(target.world), M._monsters.strike_target(h.world, h.face, 2.0) != null])
					print("AUTORUN   struck in vain on floor %d at %s at %s at %s (%.1f of %.1f), %s%s%s" % [f, h.world, target.def.get("name", "?") if target.get("def") is Dictionary else "?", target.world, target.life, target.max_life,
						target.state, ", he waits" if target.waits else "", ", shut in" if M._monsters.shut_in(target) else ""])
					# (twice in vain at the same one: let be for good)
					var tried: int = int(vains.get(target.get_instance_id(), 0)) + 1
					vains[target.get_instance_id()] = tried
					skip[target.get_instance_id()] = t + (20.0 if tried < 2 else 1000.0)
					target = null
					hit_since = 0.0
		else:
			# (walking: his attacks let go, as a player's are, so that a held Whirlwind does not keep him spinning where he stands)
			h.auto_attack = false
			h.auto_whirl = false
			while path.size() > 1 and h.world.distance_to(path[0]) < 0.6:
				path.pop_front()
			# (straight for it only where a body could walk the line: sight passes over a torch's tile, he does not)
			# (on the last tile of the way: straight for it)
			var aim: Vector2 = target.world if path.size() <= 1 or (see and _walkable_line(h.world, target.world)) else path[0]
			# (no nearer for a while, at a corner his body does not pass: the way tile by tile, no short cuts)
			if since > 1.5 and path.size() > 0:
				aim = path[0]
			for kk in range(mini(3, path.size()) - 1, 0, -1):
				if since <= 1.5 and _walkable_line(h.world, path[kk]):
					aim = path[kk]
					break
			var wd: Vector2 = (aim - h.world).normalized()
			h.auto_dir = Iso.to_screen(wd.x, wd.y).normalized()
			# (nearer as he is seen, or by the way he goes: a way that first leads off from it is no stall)
			if dlen < best_d - 0.5 or path.size() < best_way:
				best_d = minf(best_d, dlen)
				best_way = path.size()
				since = 0.0
			else:
				since += dt
				if since > 6.0:
					# (A STALL: no nearer in six seconds; pictured, let be for twenty)
					stalls += 1
					if stalls <= 3:
						M._snap(dir + "/stall_%s_f%d_%d.png" % [h.cls, f, stalls])
					print("AUTORUN   stall on floor %d at %s going for %s at %s" % [f, h.world, target.def.get("name", "?") if target.get("def") is Dictionary else "?", target.world])
					if stalls <= 3:
						print("AUTORUN     aim %s, the way %s, auto_dir %s, act '%s', kit move %s, scene_pace %s, held %s, hp %s" % [aim, path.slice(0, 4), h.auto_dir, h._act, (h.kit.move if h.kit != null else {}), h.scene_pace, h.held, h.life])
					skip[target.get_instance_id()] = t + 20.0
					target = null
					since = 0.0
	if t >= CAP:
		# (TIME UP: what he was at, pictured)
		var what := "nothing"
		if target != null and is_instance_valid(target):
			what = "%s at %s (%s), %.1f away, in sight %s, life %s" % [target.def.get("name", "?") if target.get("def") is Dictionary else "?", target.world, "a spot" if target is Spot else "a monster", h.world.distance_to(target.world), M._monsters.sees(h.world, target.world), str(target.get("life"))]
		print("AUTORUN   time up on floor %d, he at %s going for %s; the way %s" % [f, h.world, what, path.slice(0, 4)])
		M._snap(dir + "/timeup_%s_f%d.png" % [h.cls, f])
	h.auto_dir = Vector2.ZERO
	h.auto_whirl = false
	h.auto_attack = false
	var dead := 0
	var boss := true
	for m in mons:
		var gone: bool = not is_instance_valid(m) or m.dead
		if gone:
			dead += 1
		elif m.boss:
			boss = false
	await M._wait(4.0)
	var way := "not looked for"
	if M._stairs != null:
		way = "open" if M._stairs.opened >= 0 else "shut"
	if chains > 0:
		var freed: int = M.chained_rares.filter(func(cr): return is_instance_valid(cr) and cr.phase != "held").size()
		print("AUTORUN   chained rares on floor %d: %d, freed %d (E pressed %d times)" % [f, M.chained_rares.size(), freed, chains])
	if offers > 0:
		print("AUTORUN   the gear screen opened on its own %d times on floor %d (a word come by, none at work)" % [offers, f])
	return {"t": t, "dead": dead, "all": all, "boss": boss, "stalls": stalls, "way": way, "struck": struck}


## (whether he stands on the Swamp Colossus's stone itself, not its jetty)
func _on_stone_itself(st) -> bool:
	var F = preload("res://scripts/act1/colossus_fight.gd")
	return F.on_stone(F.world_to_stone(st.stone, h.world.x, h.world.y))


## (the chained rare whose monster `m` is, while he is held; or null)
func _held_chain(m):
	if m == null or m is Spot:
		return null
	for cr in M.chained_rares:
		if is_instance_valid(cr) and cr.m == m and cr.held():
			return cr
	return null


## (the nearest of `list` he can reach, and how far by the way: [spot or null, steps])
func _nearest_spot(list: Array, dist: PackedInt32Array) -> Array:
	var best = null
	var bd := 1 << 30
	for sp in list:
		var lt := Vector2i(floori(sp.world.x), floori(sp.world.y))
		for oy in range(-1, 2):
			for ox in range(-1, 2):
				var tx: int = lt.x + ox
				var ty: int = lt.y + oy
				if tx < 0 or ty < 0 or tx >= M.map.w or ty >= M.map.h:
					continue
				var v: int = dist[ty * M.map.w + tx]
				if v >= 0 and v < bd:
					bd = v
					best = sp
	return [best, bd]


## (floor 10: the cult's obelisks burning on the Swamp Colossus's stone, each a place to strike at)
func _burning(kept: Dictionary) -> Array:
	var out: Array = []
	var q = M.quest610
	if q == null or q.pillars == null:
		return out
	for i in q.pillars.pillars.size():
		var p: Dictionary = q.pillars.pillars[i]
		if not p["lit"]:
			continue
		var k := "pillar%d" % i
		if not kept.has(k):
			var sp := Spot.new("obelisk", Vector2(float(p["x"]), float(p["y"])), func(): return not p["lit"])
			sp.strike = true
			kept[k] = sp
		out.append(kept[k])
	return out


## (the places a player would go to next that are not yet done, each kept by its key so that the same one is gone for)
func _spots(kept: Dictionary) -> Array:
	var out: Array = []
	for p in M.map.props:
		if p["kind"] == "lever" and int(p["state"]) == 0 and p.get("name", "") != "crank":
			var k := "lever%d" % int(p["i"])
			if not kept.has(k):
				kept[k] = Spot.new("lever", Vector2(float(p["x"]), float(p["y"])), func(): return int(p["state"]) != 0)
			out.append(kept[k])
	for holder in [M._monsters.perils, M._monsters.stands]:
		if holder == null:
			continue
		for n in holder.get_children():
			if (n is GEAR or n is KEY) and not n.is_queued_for_deletion():
				var k := "item%d" % n.get_instance_id()
				if not kept.has(k):
					var node = n
					kept[k] = Spot.new("gear" if n is GEAR else "key", n.at, func(): return not is_instance_valid(node) or node.is_queued_for_deletion())
				out.append(kept[k])
	var fu = M.furnace
	if fu != null and fu.step == "gear" and not fu._crank.is_empty():
		if not kept.has("crank"):
			kept["crank"] = Spot.new("crank", Vector2(float(fu._crank["x"]), float(fu._crank["y"])), func(): return fu.step != "gear")
		out.append(kept["crank"])
	var st = M.stone
	if st != null and st.landing != Vector2.INF and not st.on_stone() and st._boss() != null and not (hurts and kept.has("landing") and kept["landing"].done.call()):
		if not kept.has("landing"):
			# (F10_GATE: its causeway carries him over, not the landing: to the gate, and then out along it: check_run_time.gd _mid)
			var G = M.map.f10gate
			kept["landing"] = Spot.new("the landing", st.landing, func(): return st.on_stone() or (G != null and hurts and h.world.distance_to(st.landing) < 1.2))
		out.append(kept["landing"])
	# (set down on the jetty: up onto the stone itself, where the fight begins)
	if st != null and st.stone != Vector2.INF and st.on_stone() and st._boss() != null and not _on_stone_itself(st):
		if not kept.has("stone"):
			kept["stone"] = Spot.new("the stone", st.stone, func(): return _on_stone_itself(st))
		out.append(kept["stone"])
	# (floor 20: up the Quiet Tower's stair to its top, where the Moth waits)
	var tw = M.tower
	if tw != null and tw.on() and not tw.on_top(h.world) and tw._moth() != null and not tw._moth().dead:
		if not kept.has("stair"):
			kept["stair"] = Spot.new("the tower's stair", Vector2(float(tw.plan["stair"]["x"]), float(tw.plan["stair"]["y"])), func(): return tw.on_top(h.world))
		out.append(kept["stair"])
	var te = M.temple
	if te != null and not te.open and te.keys >= te.need and not te._door.is_empty():
		if not kept.has("temple"):
			kept["temple"] = Spot.new("temple door", Vector2(float(te._door["middle"]["x"]), float(te._door["middle"]["y"])), func(): return te.open)
		out.append(kept["temple"])
	return out


## (whether a body could walk straight from a to b: the map lets it stand all along the line)
func _walkable_line(a: Vector2, b: Vector2) -> bool:
	var n := maxi(1, ceili(a.distance_to(b) / 0.2))
	for i in range(1, n + 1):
		var p := a.lerp(b, float(i) / n)
		if not M.map.fits(p.x, p.y, h.RADIUS):
			return false
	return true


var _wet := PackedInt32Array()
var _wet_of = null


## (the way to a monster as a player walks it: a shut door is no wall, it opens as he walks into it (doors.gd); a gate still down is,
## and so stands in his way as it does in the game)
func _flood(from: Vector2i) -> Array:
	var mp = M.map
	var saved: PackedByteArray = mp.shut.duplicate()
	for d in mp.doors:
		if str(d.get("kind", "")) == "door":
			for t in d.get("way", []):
				mp.shut[int(t)] = 0
	# (the Fen's walkways: not by the tiles that lie half over the water, as the monsters go: act1/f10_walkways.gd `nav`)
	if not mp.nav.is_empty():
		if not is_same(_wet_of, mp):
			_wet_of = mp
			_wet = PackedInt32Array()
			for i in mp.nav.size():
				if mp.nav[i] == 0 and mp.walk[i] != 0:
					_wet.append(i)
		for i in _wet:
			mp.shut[i] = 1
	var out := _flood_heights(from)
	mp.shut = saved
	return out


## (the shortest way as check_speed.gd floods it, and the heights kept: from one tile to the next only where the step grid lets a
## body over, so that a ledge is gone round by its stairs, as he must, not walked into)
func _flood_heights(from: Vector2i) -> Array:
	var mp = M.map
	if mp.step.is_empty():
		return super._flood(from)
	var n: int = mp.w * mp.h
	var dist := PackedInt32Array()
	dist.resize(n)
	dist.fill(-1)
	var came := PackedInt32Array()
	came.resize(n)
	came.fill(-1)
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
			if not mp.passable(nx, ny) or not mp.may_overlap(cx, cy, nx, ny):
				continue
			if o.x != 0 and o.y != 0 and (not mp.passable(cx + o.x, cy) or not mp.passable(cx, cy + o.y)):
				continue
			var j: int = ny * mp.w + nx
			if dist[j] >= 0:
				continue
			dist[j] = dist[c] + 1
			came[j] = c
			q.append(j)
	return [dist, came]


## (A LOOK AT ONE STALL: `WS_AUTORUN_PROBE=f,x,y,tx,ty`: the hero set down at (x, y) on floor f, the way to (tx, ty) as the autopilot
## would walk it, each of its first tiles with what the map says of it, and where he stands after walking for two seconds)
func _probe(spec: String) -> void:
	var a := spec.split(",")
	var f := int(a[0])
	await M.go_to("floor%d" % f, "down" if f > 1 else "stairs")
	await M._wait(1.0)
	h.unhurt = true
	if a.size() > 5 and a[5] == "spot":
		# (can a body stand within reach of a thing lying at (x, y)? every place within `tx` of it, a tenth of a tile apart)
		var at := Vector2(float(a[1]), float(a[2]))
		var mp = M.map
		for ty in range(floori(at.y) - 2, floori(at.y) + 3):
			var row := ""
			for tx in range(floori(at.x) - 2, floori(at.x) + 3):
				var i: int = ty * mp.w + tx
				row += "%d,%d:%s/%s/%s " % [tx, ty, "W" if mp.walkable(tx, ty) else "-", mp.step[i] if not mp.step.is_empty() else ".", mp.cut[i] if i < mp.cut.size() else "."]
			print("PROBE row %s" % row)
		var near := float(a[3])
		var fit := []
		for k in range(-10, 11):
			for j in range(-10, 11):
				var q := at + Vector2(k, j) * 0.1
				if q.distance_to(at) <= near and mp.fits(q.x, q.y, h.RADIUS):
					fit.append(q)
		print("PROBE places within %.2f where he fits: %d, e.g. %s" % [near, fit.size(), fit.slice(0, 6)])
		var fl := _flood(_tile_of(h.world))
		var dist: PackedInt32Array = fl[0]
		var reached := 0
		for q in fit:
			if dist[floori(q.y) * mp.w + floori(q.x)] >= 0:
				reached += 1
		print("PROBE of those, on tiles reached from his arrival: %d" % reached)
		return
	if a.size() > 5 and a[5] == "doors":
		var at := Vector2(float(a[1]), float(a[2]))
		for d in M.map.doors:
			var mid := Vector2(float(d["middle"]["x"]), float(d["middle"]["y"]))
			if mid.distance_to(at) < 16.0:
				print("PROBE door %s want %s at %s, room %s, word %s" % [d["kind"], d.get("want"), mid, d.get("room", "-"), d.get("word", d.get("need", "-"))])
		for r in M.map.rooms:
			if at.x >= r["x"] and at.y >= r["y"] and at.x < r["x"] + r["w"] and at.y < r["y"] + r["h"]:
				print("PROBE in room %s: %s" % [r.get("id"), r])
		var fl := _flood(_tile_of(h.world))
		var dist: PackedInt32Array = fl[0]
		print("PROBE from his arrival the spot is %s" % ("reached in %d" % dist[floori(at.y) * M.map.w + floori(at.x)] if dist[floori(at.y) * M.map.w + floori(at.x)] >= 0 else "not reached"))
		M.map.step = PackedByteArray()
		fl = _flood(_tile_of(h.world))
		dist = fl[0]
		print("PROBE heights set aside, the spot is %s" % ("reached" if dist[floori(at.y) * M.map.w + floori(at.x)] >= 0 else "not reached"))
		return
	print("PROBE arrived at %s, kit %s, scene_pace %s, act '%s'" % [h.world, h.kit != null, h.scene_pace, h._act])
	if float(a[1]) >= 0.0:
		for m in M._monsters.list:
			if is_instance_valid(m):
				m.world = Vector2(-100, -100)
		h.world = Vector2(float(a[1]), float(a[2]))
	var goal := Vector2(float(a[3]), float(a[4]))
	var mp = M.map
	print("PROBE steps on this floor: %s; cut: %s" % [not mp.step.is_empty(), not mp.cut.is_empty()])
	for ty in range(floori(h.world.y) - 2, floori(h.world.y) + 3):
		var row := ""
		for tx in range(floori(h.world.x) - 3, floori(h.world.x) + 4):
			var i: int = ty * mp.w + tx
			row += "%d/%s/%s " % [tx, "W" if mp.walkable(tx, ty) else "-", str(mp.step[i]) if not mp.step.is_empty() else "."]
		print("PROBE row %d: %s" % [ty, row])
	var fl := _flood(_tile_of(h.world))
	var dist: PackedInt32Array = fl[0]
	var came: PackedInt32Array = fl[1]
	var at: int = floori(goal.y) * mp.w + floori(goal.x)
	var path: Array = []
	while at >= 0:
		path.push_front(Vector2i(at % mp.w, at / mp.w))
		at = came[at]
	print("PROBE the way: %d tiles, first: %s" % [path.size(), path.slice(0, 10)])
	for i in range(mini(6, path.size())):
		var c := Vector2(path[i].x + 0.5, path[i].y + 0.5)
		print("PROBE   %s fits %s flat %s sees %s" % [path[i], mp.fits(c.x, c.y, h.RADIUS), mp.fits(c.x, c.y, h.RADIUS, true), M._monsters.sees(h.world, c)])
	var w0: Vector2 = h.world
	for d in [Vector2(0.02, 0.0), Vector2(0.0, 0.02), Vector2(0.02, 0.0075)]:
		print("PROBE   slide %s from %s -> %s; fits there %s, flat %s" % [d, w0, mp.slide(w0, h.RADIUS, d), mp.fits(w0.x + d.x, w0.y + d.y, h.RADIUS), mp.fits(w0.x + d.x, w0.y + d.y, h.RADIUS, true)])
	print("PROBE   he fits where he stands: %s, flat %s" % [mp.fits(w0.x, w0.y, h.RADIUS), mp.fits(w0.x, w0.y, h.RADIUS, true)])
	var aim := Vector2(path[2].x + 0.5, path[2].y + 0.5) if path.size() > 2 else goal
	for k in range(4):
		var wd: Vector2 = (aim - h.world).normalized()
		h.auto_dir = Iso.to_screen(wd.x, wd.y).normalized()
		await M._wait(0.5)
		print("PROBE   walking for %s: at %s; auto_dir %s, scene_pace %s, act '%s', paused %s" % [aim, h.world, h.auto_dir, h.scene_pace, h._act, M.get_tree().paused])
	h.auto_dir = Vector2.ZERO
	M._snap(dir + "/probe_%d.png" % f)


## (A WALK, to film a floor's look as he goes: `WS_AUTORUN_WALK=f;x,y;x,y;...`: floor f, its monsters put out of the way, and he
## walks from one point to the next by the way a body can go, at his own pace; each point reached is told and pictured)
func _walk(spec: String) -> void:
	var parts := spec.split(";")
	var f := int(parts[0])
	if M.place != "floor%d" % f:
		await M.go_to("floor%d" % f, "down" if f > 1 else "stairs")
	await M._wait(2.0)
	for m in M._monsters.list:
		if is_instance_valid(m):
			m.world = Vector2(-500, -500)
			m.state = "sleep"
	var t0 := Time.get_ticks_msec()
	for i in range(1, parts.size()):
		var xy := parts[i].split(",")
		var goal := Vector2(float(xy[0]), float(xy[1]))
		var gt := _tile_of(goal)
		var fl := _flood(_tile_of(h.world))
		var dist: PackedInt32Array = fl[0]
		var came: PackedInt32Array = fl[1]
		var at: int = gt.y * M.map.w + gt.x
		if dist[at] < 0:
			print("AUTORUN   walk: %s cannot be reached from %s" % [goal, h.world])
			continue
		var path: Array = []
		while at >= 0:
			path.push_front(Vector2(at % M.map.w + 0.5, at / M.map.w + 0.5))
			at = came[at]
		var spent := 0.0
		while h.world.distance_to(goal) > 0.4 and spent < 60.0:
			while path.size() > 1 and h.world.distance_to(path[0]) < 0.6:
				path.pop_front()
			var aim: Vector2 = path[0] if path.size() > 0 else goal
			for kk in range(mini(3, path.size()) - 1, 0, -1):
				if _walkable_line(h.world, path[kk]):
					aim = path[kk]
					break
			var wd: Vector2 = (aim - h.world).normalized()
			h.auto_dir = Iso.to_screen(wd.x, wd.y).normalized()
			await M.get_tree().process_frame
			spent += M.get_process_delta_time()
		h.auto_dir = Vector2.ZERO
		await M._wait(0.3)
		M._snap(dir + "/walk_%02d.png" % i)
		print("AUTORUN   walk: at %s (%.1f s)" % [h.world, (Time.get_ticks_msec() - t0) / 1000.0])
	await M._wait(1.0)
	print("AUTORUN walk done")


## (AS A PLAYER'S KEYS: `WS_AUTORUN_PRESS=f`: down to floor f as a player comes (the town's stairs for floor 1), then each way held
## a second and a half by the move keys themselves (Input.action_press), and where he stands told after each, and pictured)
func _press(f: int) -> void:
	# (`WS_AUTORUN_CAVED=1`: floor 1's stairs already fallen, as for a hero coming down them again: his “and im still stuck in
	# the rocks”; down the town's stairs from the town itself)
	if OS.get_environment("WS_AUTORUN_CAVED") == "1":
		M.loot.stairs_caved = true
		await M.go_to("town", "gate")
		await M._wait(1.0)
		await M.go_to("floor1", "stairs")
	elif M.place != "floor%d" % f:
		await M.go_to("floor%d" % f, "down" if f > 1 else "stairs")
	print("AUTORUN   press: arrived at %s, walk here %s" % [h.world, M.map.walkable(floori(h.world.x), floori(h.world.y))])
	for wait in [1.0, 3.0, 6.0, 10.0]:
		await M._wait(wait)
		# (and the keys in pairs, `WS_AUTORUN_PAIRS=1`: each pair along one of the floor's own lines, his “going northwest is
		# slightly off when pressing a+w”: the way walked told, as a direction on the floor)
		var acts: Array = ["move_up", "move_right", "move_down", "move_left"]
		if OS.get_environment("WS_AUTORUN_PAIRS") == "1":
			acts = ["move_up+move_left", "move_down+move_right", "move_up+move_right", "move_down+move_left"]
		for act in acts:
			var at: Vector2 = h.world
			for a in act.split("+"):
				Input.action_press(a)
			await M._wait(1.5)
			for a in act.split("+"):
				Input.action_release(a)
			var went: Vector2 = (h.world - at).normalized() if at.distance_to(h.world) > 0.01 else Vector2.ZERO
			print("AUTORUN   press: %.0f s in, %s: %s to %s (moved %.2f, way %s) in %s, caved %s" % [wait, act, at, h.world, at.distance_to(h.world), went, M.place, M.loot.stairs_caved])
		M._snap(dir + "/press_%02d.png" % int(wait))
	print("AUTORUN press done")


## (A PICTURE WHERE ONE STANDS: `WS_AUTORUN_SHOT=f;x,y;x,y;...`: on floor f, the hero set down at each place in turn, the monsters out of
## the way, and a picture of what he sees there: to find a room from a picture of it, his “four wall issues on the first floor in one
## room”)
func _shot(spec: String) -> void:
	var parts := spec.split(";")
	var f := int(parts[0])
	if M.place != "floor%d" % f:
		await M.go_to("floor%d" % f, "down" if f > 1 else "stairs")
	await M._wait(1.0)
	h.unhurt = true
	for i in range(1, parts.size()):
		for m in M._monsters.list:
			if is_instance_valid(m):
				m.world = Vector2(-500, -500)
				m.state = "sleep"
		var xy := parts[i].split(",")
		h.world = Vector2(float(xy[0]), float(xy[1]))
		# (`WS_AUTORUN_SHOT_WAIT`: how long he stands there first, the floor's and a boss's name cards gone)
		await M._wait(float(OS.get_environment("WS_AUTORUN_SHOT_WAIT")) if OS.has_environment("WS_AUTORUN_SHOT_WAIT") else 1.2)
		M._snap(dir + "/shot_%02d.png" % i)
		print("AUTORUN   shot %d at %s" % [i, h.world])
	print("AUTORUN shot done")
