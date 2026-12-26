## THE DAILY FLOOR, THE LIST WALKED (check_daily.gd, `--only=dailywalk --now=<a time in the day>`): the day's try played to its end by a
## middling player who does not know the floor: from foe to the nearest foe, as the game's autopilot goes (check_autorun.gd), the boss
## when he comes to him, then home; the levers and keys the way needs. `--race=1`: one who knows it, by the shortest way to the boss,
## only what stands near his way struck down. He can be hurt and can fall. His hands: a flask under 40% of his life (WS_WALK_FLASK); in a boss's fight each marked move
## dodged REACT seconds after its mark shows (check_boss_profile.gd's reading of them, the "middling" player of
## docs/audit/2026-12-23/one-life/how_deadly.md); on the floor, wound up at in reach, he steps back one time in two. Fallen, he rises.
## WS_WALK_SAFE=1: nothing hurts him (does the way lead to the end at all).
extends "res://scripts/check_autorun.gd"

const Profile := preload("res://scripts/check_boss_profile.gd")
const REACT := 0.6
const WALK_CAP := 1500.0
## (how near something must stand to be fought on the way)
const NEAR := 6.5

var P
var log_t := 0.0
## (what says when he is done, for a floor that is not the day's: check_play_film.gd; null: the day's try)
var over = null


func race(main, hero) -> Dictionary:
	M = main
	h = hero
	var D = M.daily if over == null else over
	P = Profile.new()
	# (nobody looks: nothing drawn, which is most of what a walk costs)
	if DisplayServer.get_name() == "headless" and not OS.has_environment("WS_WALK_DRAWN"):
		M._place.visible = false
		M._hud.visible = false
		M._mini.visible = false
	P.M = main
	P.h = hero
	P.REACT = REACT
	h.unhurt = OS.get_environment("WS_WALK_SAFE") == "1"
	h.practice = false
	h.blow_log = []
	# (filmed, the phone's own buttons stay on the glass, their hands off him: check_play_film.gd)
	if M._touch != null and over == null:
		M._touch.on = false
	if OS.has_environment("WS_WALK_PROBE"):
		# (which doors, levers and bosses he can reach from where he comes in, every lever's gate raised)
		for d in M.map.doors:
			if d["kind"] in ["gate"]:
				for x in d["way"]:
					M.map.shut[int(x)] = 0
					M.map.walk[int(x)] = 1
		var pf: PackedInt32Array = _flood(_tile_of(h.world))[0]
		for d in M.map.doors:
			print("DAILYWALK probe %s %s: %d; shut %s walk %s" % [d["kind"], d["middle"], _steps(Vector2(d["middle"]["x"], d["middle"]["y"]), pf), d["way"].map(func(x): return M.map.shut[int(x)]), d["way"].map(func(x): return M.map.walk[int(x)])])
		for m in M._monsters.list:
			if m.boss:
				print("DAILYWALK probe the boss %s %s: %d steps" % [m.kind, m.world, _steps(m.world, pf)])
				for y in range(-6, 7):
					var row := ""
					for x in range(-14, 15):
						row += "%4d" % pf[(floori(m.world.y) + y) * M.map.w + floori(m.world.x) + x]
					print(row)
		return {"done": false, "clock": 0.0, "falls": [], "low": 1.0, "flasks": 0, "stalls": 0, "dead": 0, "all": 0, "boss_t": 0.0, "at": h.world}
	var racing: bool = M._arg("race") == "1"
	var melee: bool = h.cls in ["warrior", "brawler", "demon", "gladiator"]
	var reach := (2.4 if h.cls == "demon" else 1.5) if melee else 4.8
	var flask := float(OS.get_environment("WS_WALK_FLASK")) if OS.has_environment("WS_WALK_FLASK") else 0.4
	var low := 1.0
	var falls: Array = []
	var flasks := 0
	var stalls := 0
	var all: int = M._monsters.list.size()
	var spots := {}
	var skip := {}
	var target = null
	var path: Array = []
	var replan := 0.0
	var best_d := INF
	var since := 0.0
	var t := 0.0
	var idle := 0.0
	var dangers: Array = []
	var warned: Array = []
	var prev_act = null
	var last_evade := -10.0
	var step_back := 0.0
	var boss_t := 0.0
	var hit_life := INF
	var hit_since := 0.0
	var wall := Time.get_ticks_msec()
	while t < WALK_CAP and not D.done:
		await M.get_tree().process_frame
		if M._revive != null and M._revive.up():
			if falls.size() < 1 or M._revive._asked_for == 0.0:
				pass
			# (once: a second press while the ad plays would begin it again; filmed, long enough to be read)
			if M._revive.state == "asking" and M._revive._asked_for >= (1.1 if over == null else 2.6):
				falls.append(["%s" % D.fell_at(), D.clock])
				M._revive.press("yes")
			continue
		var dt: float = M.get_process_delta_time()
		t += dt
		if not h.alive:
			continue
		if M._mini.open != "":
			M._mini.show_panel("")
		if M._inv != null and M._inv.visible:
			M._inv.toggle()
		if h.max_life > 0.0:
			low = minf(low, (h.life + h.barrier) / (h.max_life + h.max_barrier))
		if h.life < h.max_life * flask and M.loot.potions > 0:
			M.loot.drink()
			flasks += 1
		h.auto_attack = false
		h.auto_whirl = false
		if OS.has_environment("WS_WALK_TRACE"):
			log_t += dt
			if log_t > 20.0:
				log_t = 0.0
				print("DAILYWALK   %.0f s at %s life %d%% going for %s, %d alive" % [t, h.world, 100 * h.life / h.max_life, "-" if target == null or not is_instance_valid(target) else str(target.get("title") if target.get("title") != null else target.def.get("name")) + " " + str(target.world), M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead).size()])
		# (filmed: the floor's boss down, he stands and watches the waypoint come up)
		if over != null and M.daily == null and M.home_way != null and M.home_way.state == "coming":
			h.auto_dir = Vector2.ZERO
			h._turn((M.home_way.at - h.world).normalized())
			target = null
			continue
		# --- home
		if M.home_way != null and M.home_way.open():
			target = null
			_go_by(_route(M.home_way.at, t), M.home_way.at)
			if M.home_way.state != "open":
				h.auto_dir = Vector2.ZERO
			continue
		if D.in_scene():
			h.auto_dir = Vector2.ZERO
			continue
		var boss = _the_boss()
		# --- the boss's fight
		if boss != null and not boss.waits and boss.state != "sleep" and h.world.distance_to(boss.world) < 16.0 and (M._monsters.sees(h.world, boss.world) or str(boss.kind) == "eye"):
			if P.kind != str(boss.kind):
				P.kind = str(boss.kind)
				P._boss = boss
				P._partner = null
				for m in M._monsters.list:
					if is_instance_valid(m) and m.boss and m != boss:
						P._partner = m
			boss_t += dt
			var act = P._act(boss)
			if act != null and not is_same(act, prev_act):
				act["_pn"] = 0
				P._act_danger(boss, act, boss_t, dangers, warned)
			prev_act = act
			if P.kind == "eye":
				P._eye_dangers(boss, boss_t, dangers, warned)
			for p in M._monsters.perils.list:
				if not p.has("_pf"):
					p["_pf"] = true
					var of = p.get("src") if p.get("src") != null else p.get("of")
					if of == boss or str(p["kind"]) in ["am_drop", "am_arm"]:
						P._mark_danger(boss, p, boss_t, dangers, warned)
			dangers = dangers.filter(func(x): return boss_t < float(x["until"]) and (x.get("act") == null or is_same(x["act"], P._act(boss))))
			var esc: Dictionary = P._escape(boss, dangers, boss_t)
			if not esc.is_empty():
				var way: Vector2 = esc["way"]
				if float(esc["dist"]) / 4.6 > float(esc["left"]) - 0.03 and boss_t - last_evade > 4.0 and h.held <= 0.0 and h.cls != "brawler":
					h.auto_lunge = h.world + way * maxf(2.5, float(esc["dist"]) + 1.0)
					last_evade = boss_t
				h.auto_dir = Iso.to_screen(way.x, way.y).normalized()
				continue
			var tg: Dictionary = P._target(boss)
			# (what stands nearer than the boss is struck first)
			var small = _nearest_foe(3.0, true)
			if small != null and not melee:
				tg = {"at": small.world, "r": small.r, "real": true}
			var to: Vector2 = Vector2(tg["at"]) - h.world
			if to.length() > 0.01:
				h._turn(to.normalized())
			if to.length() > reach + float(tg["r"]) or not M._monsters.sees(h.world, tg["at"]):
				_go_by(_route(tg["at"], t), tg["at"])
			else:
				h.auto_dir = Vector2.ZERO
			if bool(tg.get("real", true)) and to.length() <= reach + float(tg["r"]) + 0.4:
				h.auto_attack = true
				h.auto_whirl = true
			target = null
			continue
		# --- on the floor: a blow coming, and he steps back from it, one in two
		step_back -= dt
		var foe = _nearest_foe(NEAR, false)
		if foe != null and step_back <= -1.2 and str(foe.state) == "windup" and foe.world.distance_to(h.world) < 2.4 + foe.r:
			step_back = 0.35 if randf() < 0.5 else -0.4
		if step_back > 0.0 and foe != null:
			var off: Vector2 = (h.world - foe.world).normalized()
			if M._monsters.clear(h.world.x + off.x * 0.6, h.world.y + off.y * 0.6, 0.3):
				h.auto_dir = Iso.to_screen(off.x, off.y).normalized()
				continue
		if foe != null and skip.get(foe.get_instance_id(), -1.0) > t:
			foe = null
		if foe != null:
			var to: Vector2 = foe.world - h.world
			if to.length() <= reach + foe.r:
				h.auto_dir = Vector2.ZERO
				h._turn(to.normalized())
				h.auto_attack = true
				h.auto_whirl = true
				if float(foe.life) < hit_life - 0.01 or target != foe:
					hit_life = float(foe.life)
					hit_since = 0.0
				else:
					hit_since += dt
				target = foe
				if hit_since > 10.0:
					skip[foe.get_instance_id()] = t + 30.0
					hit_since = 0.0
				since = 0.0
				continue
		# (floor 10: out along the causeway to the boss's stone, act1/f10_gate.gd)
		if _over_gate():
			since = 0.0
			target = null
			continue
		# --- where to: a foe awake near him; the boss; else what opens the way to him
		replan -= dt
		if replan <= 0.0 or target == null or not is_instance_valid(target) or target.dead:
			replan = 1.0
			var fl := _flood(_tile_of(h.world))
			var dist: PackedInt32Array = fl[0]
			var pick = null
			var got: Array = _nearest_spot(_burning(spots), dist)
			pick = got[0]
			if pick == null and foe != null:
				pick = foe
			if pick == null and racing and boss != null and _steps(boss.world, dist) >= 0:
				pick = boss
			if pick == null:
				got = _nearest_spot(_spots(spots), dist)
				pick = got[0]
			if pick == null:
				# (no way yet: the nearest he can reach, whoever holds the way shut among them)
				var bd := 1 << 30
				for m in M._monsters.list:
					if is_instance_valid(m) and not m.dead and _held_chain(m) == null and skip.get(m.get_instance_id(), -1.0) <= t:
						var s := _steps(m.world, dist)
						if s >= 0 and s < bd:
							bd = s
							pick = m
			if pick != target:
				best_d = INF
				since = 0.0
			target = pick
			path = _way_to(target.world, fl) if target != null else []
		if target == null:
			h.auto_dir = Vector2.ZERO
			idle += dt
			if idle > 40.0:
				var fl2 := _flood(_tile_of(h.world))
				print("DAILYWALK   nothing to go for at %s; %d tiles he can reach; doors %s; alive: %s" % [h.world, Array(fl2[0]).filter(func(v): return v >= 0).size(),
					M.map.doors.map(func(d): return "%s %s open %s want %s" % [d["kind"], d["middle"], d["open"], d["want"]]), M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead).map(func(m): return "%s %s %s" % [m.kind, m.world, m.state])])
				break
			continue
		idle = 0.0
		if target is Spot and target.done.call():
			target.dead = true
			continue
		_go_by(path, target.world)
		if target is Spot and target.strike and h.world.distance_to(target.world) < 1.3:
			h._turn((target.world - h.world).normalized())
			h.auto_attack = true
		var left: float = path.size()
		if left < best_d - 0.5:
			best_d = left
			since = 0.0
		else:
			since += dt
			if since > 12.0:
				stalls += 1
				since = 0.0
				print("DAILYWALK   no nearer at %s to %s" % [h.world, target.world])
				if target != boss:
					skip[target.get_instance_id()] = t + 30.0
				target = null
				# (as a player would: a few steps another way)
				var a := randf() * TAU
				h.auto_dir = Vector2(cos(a), sin(a))
				for i in 15:
					await M.get_tree().process_frame
	h.auto_dir = Vector2.ZERO
	h.blow_log = null
	print("DAILYWALK   %.0f s of the game in %.0f s" % [t, (Time.get_ticks_msec() - wall) / 1000.0])
	var dead: int = all - M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.summoned).size()
	return {"done": D.done, "clock": D.clock, "falls": falls, "low": maxf(0.0, low), "flasks": flasks, "stalls": stalls, "dead": dead, "all": all, "boss_t": boss_t, "at": h.world}


var _r_path: Array = []
var _r_at := Vector2.INF
var _r_t := -9.0
## The way there, worked out again each second or as what he goes for has moved.
func _route(at: Vector2, t: float) -> Array:
	if t - _r_t > 1.0 or at.distance_to(_r_at) > 2.0:
		_r_t = t
		_r_at = at
		_r_path = [at] if h.world.distance_to(at) < 6.0 and _walkable_line(h.world, at) else _way_to(at, _flood(_tile_of(h.world)))
	return _r_path


func _the_boss():
	var best = null
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss and not m.dead and (best == null or m.world.distance_to(h.world) < best.world.distance_to(h.world)):
			best = m
	return best


## The nearest foe awake and in sight within `d` (one asleep only if it stands right by him).
func _nearest_foe(d: float, small: bool):
	var best = null
	for m in M._monsters.list:
		if not is_instance_valid(m) or m.dead or m.boss or _held_chain(m) != null or m.get("held_in") == true:
			continue
		var dd: float = m.world.distance_to(h.world)
		if dd < d and (m.state != "sleep" or dd < 3.0) and M._monsters.sees(h.world, m.world):
			d = dd
			best = m
	return best


func _steps(at: Vector2, dist: PackedInt32Array) -> int:
	var tl := _tile_of(at)
	var best := -1
	for oy in range(-1, 2):
		for ox in range(-1, 2):
			var x: int = tl.x + ox
			var y: int = tl.y + oy
			if x >= 0 and y >= 0 and x < M.map.w and y < M.map.h:
				var v: int = dist[y * M.map.w + x]
				if v >= 0 and (best < 0 or v < best):
					best = v
	return best


func _way_to(at: Vector2, fl: Array) -> Array:
	var dist: PackedInt32Array = fl[0]
	var came: PackedInt32Array = fl[1]
	var tl := _tile_of(at)
	var i := -1
	var bd := 1 << 30
	for oy in range(-1, 2):
		for ox in range(-1, 2):
			var x: int = tl.x + ox
			var y: int = tl.y + oy
			if x >= 0 and y >= 0 and x < M.map.w and y < M.map.h:
				var v: int = dist[y * M.map.w + x]
				var w: int = v * 4 + (0 if ox == 0 and oy == 0 else 3)
				if v >= 0 and w < bd:
					bd = w
					i = y * M.map.w + x
	var out: Array = []
	while i >= 0:
		out.push_front(Vector2(i % M.map.w + 0.5, i / M.map.w + 0.5))
		i = came[i]
	return out


func _go_by(path: Array, end: Vector2) -> void:
	while path.size() > 1 and h.world.distance_to(path[0]) < 0.6:
		path.pop_front()
	var aim: Vector2 = end if path.size() <= 1 or (h.world.distance_to(end) < 5.0 and _walkable_line(h.world, end)) else path[0]
	for k in range(mini(3, path.size()) - 1, 0, -1):
		if _walkable_line(h.world, path[k]):
			aim = path[k]
			break
	var wd: Vector2 = aim - h.world
	h.auto_dir = Iso.to_screen(wd.x, wd.y).normalized() if wd.length() > 0.05 else Vector2.ZERO
