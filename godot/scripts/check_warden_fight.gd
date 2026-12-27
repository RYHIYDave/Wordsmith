## THE WARDEN WEARS THE PRISON, HIS WHOLE FIGHT (act1/warden_anew.gd). `--only=wardenfight --wardenanew=1 --prisonanew=1 --shots=<dir> --phone=1266x585
## --touch=1`. `WS_WF`:
##   tally   the level select's test heroes of his floor against him by the profile run's two players (check_boss_profile.gd: "good" at WS_PROFILE_REACT,
##           0.6 for the middling hand; "careless" never dodges), and `off`: one who keeps six tiles away and shoots. `WS_WF_CLS`, `WS_WF_PLAYERS`,
##           `WS_WF_SEEDS`. A line a fight: how long, how low, his moves and how often each hit; at the end each move's sum.
##   looks   a picture of him struck, burning, chilled, poisoned and frozen; and what his pictures hold in memory through a minute of the fight.
##   film    one fight for a film, a hero played as somebody who has worked him out: each frame <dir>/f<n>.png, sounds.json. `WS_WF_SECS`, `WS_WF_BIG` (his
##           life so many times his own).
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Anew := preload("res://scripts/act1/warden_anew.gd")
const Hall := preload("res://scripts/act1/warden2_hall.gd")

var M
var h
var P
var sums := {}


func _env(n: String, d: String) -> String:
	return OS.get_environment(n) if OS.has_environment(n) else d


func run(main, hero, _dir: String) -> void:
	M = main
	h = hero
	preload("res://scripts/boss_cine.gd").BOSS_INTROS = false
	M.loot.taught = true
	M.loot.ring_lit = true
	h.walked = 1e6
	P = preload("res://scripts/check_boss_profile.gd").new()
	P.M = M
	P.h = h
	P.kind = "warden"
	P.REACT = float(_env("WS_PROFILE_REACT", "0.6"))
	var Fear = preload("res://scripts/boss_fear.gd")
	Fear.BOSS_FEAR = true
	Fear.set_live("warden", true)
	M.visit_roll = false
	if _env("WS_WF", "tally") == "aim":
		await _aim()
	elif _env("WS_WF", "tally") == "looks":
		await _looks()
	elif _env("WS_WF", "tally") == "film":
		await _film()
	else:
		await _tally()


func _tally() -> void:
	for player in _env("WS_WF_PLAYERS", "good careless").split(" ", false):
		var fell := 0
		var n := 0
		for cls in _env("WS_WF_CLS", "warrior brawler mage ranger warlock tinkerer").split(" ", false):
			for sd in _env("WS_WF_SEEDS", "1 2").split(" ", false):
				seed(hash("%s %s %s" % [player, cls, sd]))
				Anew.told.clear()
				var rec: Dictionary
				if player == "off":
					rec = await _keeps_off(cls)
				else:
					rec = await P._fight(cls, 1, player, 150.0)
				var c := _counted(player)
				n += 1
				if int(rec["falls"]) > 0:
					fell += 1
				var took := 0.0
				var top := 0.0
				for b in rec.get("blows", []):
					took += float(b["share"])
					top = maxf(top, float(b["share"]))
				print("WARDENFIGHT %s %s %s: %s in %.0f s, fell %d, flasks %d, evades %d, took %.0f%% of a life in all, hardest %.0f%%, lowest %.0f%%; %s" % [player, cls, sd, "won" if rec["won"] else "NOT WON", rec["t"], rec["falls"],
					rec["flasks"], rec.get("evades", 0), took * 100.0, top * 100.0, float(rec.get("low", 0.0)) * 100.0, c])
		print("WARDENFIGHT %s: fell in %d of %d" % [player, fell, n])
		for k in sums.get(player, {}):
			var v: Array = sums[player][k]
			print("WARDENFIGHT %s   %s used %d, hit %d (%.0f%%)" % [player, k, v[0], v[1], 100.0 * v[1] / maxf(1.0, v[0])])
	print("WARDENFIGHT DONE")


## What he did in this fight, and what of it hit.
func _counted(player: String) -> String:
	var c := {}
	var last := ""
	for e in Anew.told:
		var w := str(e[1])
		for id in ["slam", "side", "fling", "irons", "beats", "gate"]:
			if w == id:
				c[id] = c.get(id, [0, 0])
				c[id][0] += 1
				last = id
			elif w == id + " hits":
				c[id] = c.get(id, [0, 0])
				if id != "irons" or last != "":
					c[id][1] += 1
				if id == "irons":
					last = ""
		if w == "the shackle catches":
			c["fling"][1] += 1
		if w == "the hero under it":
			c["gate"][1] += 1
		if w == "pinned":
			c["he under his gate"] = [c.get("he under his gate", [0, 0])[0] + 1, 0]
		if w.begins_with("the block broken"):
			c[w] = [c.get(w, [0, 0])[0] + 1, 0]
	if not sums.has(player):
		sums[player] = {}
	for k in c:
		var s: Array = sums[player].get(k, [0, 0])
		sums[player][k] = [s[0] + c[k][0], s[1] + c[k][1]]
	return ", ".join(c.keys().map(func(k): return "%s %d" % [k, c[k][0]] + ("/%d hit" % c[k][1] if k in ["slam", "side", "fling", "irons", "gate"] else "")))


## ONE WHO KEEPS SIX TILES OFF AND SHOOTS, and dodges nothing: how often is that hero reached?
func _keeps_off(cls: String) -> Dictionary:
	await P._trial(cls, 1)
	M.sight.see_all()
	var b = M._d_boss()
	for m in M._monsters.list:
		if is_instance_valid(m) and m != b:
			m.queue_free()
	await M._wait(0.2)
	P._plain()
	h.practice = true
	h.stats.erase("dodge")
	M.loot.derive()
	h.life = h.max_life
	h.barrier = h.max_barrier
	M.loot.potions = M.loot.POTIONS
	h.world = M._free_near(b.world + b.face * 6.0)
	if M._touch != null:
		M._touch.on = false
	var t := 0.0
	var falls := 0
	var low := 1.0
	var lost := 0.0
	var was: float = h.life + h.barrier
	var turn := 1.0
	while t < 150.0 and is_instance_valid(b) and not b.dead:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		var now: float = h.life + h.barrier
		if now < was:
			lost += was - now
		if h.life >= h.max_life - 0.5 and was < h.max_life * 0.5:
			falls += 1
		was = now
		if h.life < h.max_life * 0.35 and M.loot.potions > 0:
			M.loot.drink()
			was = h.life + h.barrier
		low = minf(low, h.life / h.max_life)
		var to: Vector2 = b.world - h.world
		var d := to.length()
		var way := Vector2.ZERO
		if b.h2 != null and b.h2.gate != null:
			way = b.h2.way_out(h, 0.6)
		if way == Vector2.ZERO:
			var side := Vector2(-to.y, to.x).normalized() * turn
			if d < 5.6:
				way = (-to.normalized() * 1.2 + side).normalized()
			elif d > 6.6:
				way = to.normalized()
			if way != Vector2.ZERO and not M._monsters.clear(h.world.x + way.x * 0.7, h.world.y + way.y * 0.7, 0.35):
				turn = -turn
				way = (side * -1.6 - to.normalized() * 0.4).normalized()
				if not M._monsters.clear(h.world.x + way.x * 0.7, h.world.y + way.y * 0.7, 0.35):
					way = to.normalized()
		h._turn(to.normalized())
		h.auto_dir = Iso.to_screen(way.x, way.y).normalized() if way.length() > 0.01 else Vector2.ZERO
		h.auto_attack = d < 9.0
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.practice = false
	return {"won": not is_instance_valid(b) or b.dead, "t": t, "falls": falls, "flasks": 0, "blows": [], "low": low, "lost": lost}


func _thumb(way: Vector2) -> Vector2:
	return Iso.to_screen(way.x, way.y).normalized() if way.length() > 0.01 else Vector2.ZERO


class Late extends Node:
	var M

	func _ready() -> void:
		process_priority = 10000

	func _process(_dt: float) -> void:
		if M._touch != null:
			M._touch.on = true


func _film() -> void:
	var cls := _env("WS_WF_CLS", "warrior")
	seed(int(_env("WS_WF_SEED", "5")))
	await P._trial(cls, 1)
	var b = M._d_boss()
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and m != b:
			M._monsters.list.erase(m)
			m.queue_free()
	P._plain()
	h.life = h.max_life
	h.barrier = h.max_barrier
	# (the player here is no thumb on the glass: the touch stick is off for him while he plays, and on for the words on the screen, the phone's)
	var late := Late.new()
	late.M = M
	M.add_child(late)
	M._hud.process_priority = 10001
	var hands := func() -> void: if M._touch != null: M._touch.on = false
	M.get_tree().process_frame.connect(hands)
	M.get_tree().physics_frame.connect(hands)
	M._hud.floor_card = {}
	var room: Array = Hall.plan()["room"]
	var o := Vector2(room[0], room[1])
	b.world = o + Vector2(9.0, 16.6)
	b.face = Vector2(1, 1).normalized()
	h.world = o + Vector2(15.4, 19.0)
	b.waits = false
	b.wake_up()
	var big := float(_env("WS_WF_BIG", "1"))
	b.max_life *= big
	b.life = b.max_life
	var secs := float(_env("WS_WF_SECS", "80"))
	var out: String = M._arg("shots")
	var n := 0
	var shot := [0]
	var log = preload("res://scripts/sfx_log.gd").put_on(M, func(): return shot[0])
	log.boss = b
	# (his name's card and his first word gone by)
	var pre := 0.0
	while pre < 3.7:
		b.waits = false
		b.world = o + Vector2(9.0, 16.6)
		if b.h2 != null:
			b.h2.act = null
			b.h2.wait = 0.5
		await M.get_tree().process_frame
		pre += M.get_process_delta_time()
	Anew.told.clear()
	print("WARDENFILM BEGIN ", Engine.get_process_frames())
	var t := 0.0
	var gone := 0.0
	var was = null
	var baits := 0
	var red_n := 0
	var rolled := -9.0
	var R = b.h2
	var held := 0.0
	var clock0: float = R.clock
	var place := Vector2.INF
	while t < secs and gone < 14.0 and not (R.end != null and is_instance_valid(R.end) and R.end.phase == "still" and R.end.t > 2.3):
		if _env("WS_WF_DRY", "") == "":
			await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_png("%s/f%04d.png" % [out, n])
		n += 1
		shot[0] = n
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		h.auto_attack = false
		h.auto_whirl = false
		var way := Vector2.ZERO
		var on: bool = is_instance_valid(b) and not b.dead
		if not on:
			# (he goes after him a few steps, and stands and looks)
			gone += dt
			for d in M.loot._drops:
				if is_instance_valid(d.get("node")):
					d["node"].visible = false
			var E = R.end
			if E != null and is_instance_valid(E):
				if place == Vector2.INF:
					place = E.foot + E.out * 0.5 + Vector2(E.out.y, E.out.x) * 3.8
				if E.phase in ["lies", "fled"]:
					h._turn((b.world - h.world).normalized() if is_instance_valid(b) else h.face)
				elif h.world.distance_to(place) > 0.4:
					way = M._monsters.flow_dir(h.world, M._monsters.flow_to(place))
				else:
					h._turn((E.foot - h.world).normalized())
			h.auto_dir = _thumb(way)
			continue
		var act = R.act
		var id := str(act["id"]) if act != null else ""
		var at: float = act["t"] if act != null else 0.0
		var g = R.gate
		if g != null and act != was:
			if id == "slam" and g.phase == "red":
				baits += 1
			was = act
		var to: Vector2 = b.world - h.world
		var d := to.length()
		var look: Vector2 = R.seen()
		var red: bool = g != null and g.phase == "red"
		if red and g.t < 0.1:
			baits = 0
			red_n = g.times
		var step_out := func() -> Vector2:
			var sd := look.cross(-to)
			var w := Vector2(-look.y, look.x) * (1.0 if sd >= 0.0 else -1.0)
			if not M._monsters.clear(h.world.x + w.x * 1.2, h.world.y + w.y * 1.2, 0.3):
				w = -w
			return w
		var chain = R.chain if R.chain != null and is_instance_valid(R.chain) and R.chain.bound() else null
		if red and g.is_red(h.world):
			var f: PackedInt32Array = M._monsters.flow_to(g.door + Vector2(0.2, -2.6 * g.side))
			var need: float = f[floori(h.world.y) * M.map.w + floori(h.world.x)] / 10.0 / 4.6
			var left: float = g.red_secs() - g.t
			if id == "slam" and at > 0.3 and at < 0.8:
				way = step_out.call()
			elif left < need + 0.5 or baits >= (2 if red_n == 0 else 1) or not g.is_red(b.world):
				way = M._monsters.flow_dir(h.world, f)
			elif d > 2.3:
				way = to / d if d < 2.6 else M._monsters.flow_dir(h.world, M._monsters.flow_to(b.world))
		elif g != null and (red or g.phase == "down" or (g.phase == "rise" and g.t < 0.35)):
			var stand: Vector2 = g.door + Vector2(-1.4, -3.2 * g.side)
			if stand.distance_to(h.world) > 0.35 and red:
				way = (stand - h.world).normalized()
			else:
				h._turn(to / maxf(d, 0.01))
		elif id == "slam" and at > 0.3 and at < 0.8 and d < 4.3:
			way = step_out.call()
		elif id == "side" and at > 0.22 and at < 0.95 and d < 3.9:
			way = -to / maxf(d, 0.01)
			if t - rolled > 4.0 and chain == null:
				h.auto_lunge = h.world + way * 3.2
				rolled = t
		elif chain != null:
			# (the block between the two of them: let him bring his own hammer down on it)
			var spot: Vector2 = chain.block + (chain.block - b.world).normalized() * 0.95
			if spot.distance_to(h.world) > 0.3:
				way = (spot - h.world).normalized()
			else:
				h._turn(to / maxf(d, 0.01))
				if d < 2.3:
					h.auto_attack = true
		elif R.chained_n == 0 and b.life < b.max_life * 0.56 and R.calls >= 1 and R.dead.size() <= 1 and id != "fling" and (g == null or g.phase == "none"):
			# (a breath, five tiles off: that is what the shackle is for)
			if d < 5.2:
				way = -to / maxf(d, 0.01)
				if not M._monsters.clear(h.world.x + way.x, h.world.y + way.y, 0.35):
					way = way.rotated(1.2)
			else:
				h._turn(to / d)
		elif not R.dead.is_empty():
			# (his dead come for whoever is nearest: he is kept between them and the hero)
			var mid := Vector2.ZERO
			for q in R.dead:
				mid += q.world / R.dead.size()
			var spot: Vector2 = b.world + (b.world - mid).normalized() * 1.7
			if spot.distance_to(h.world) > 0.5:
				way = (spot - h.world).normalized()
				# (round him, not through him)
				if d < 1.3:
					way = (way + (-to / maxf(d, 0.01)) * 0.9).normalized()
			elif d < 2.4:
				h._turn(to / maxf(d, 0.01))
				h.auto_attack = true
		else:
			# (beside him on the screen, not before him)
			var by: Vector2 = b.world + Vector2(1.15, -1.15) * (1.0 if to.y - to.x > 0.0 else -1.0)
			if d >= 3.2:
				way = M._monsters.flow_dir(h.world, M._monsters.flow_to(b.world))
			elif d > 2.1:
				way = (by - h.world).normalized()
			else:
				h._turn(to / maxf(d, 0.01))
				h.auto_attack = true
				h.auto_whirl = id in ["pinned", "gate"] or (id == "slam" and at > 0.8) or (id == "side" and at > 1.0)
		h.auto_dir = _thumb(way)
	h.auto_dir = Vector2.ZERO
	log.write(out + "/sounds.json")
	for e in Anew.told:
		print("WARDENFILM %.1f  %s" % [e[0] - clock0, e[1]])
	print("WARDENFILM %.1f s, %d frames; the hero at %.0f%%, he %s" % [t, n, h.life / h.max_life * 100.0, "dead" if not is_instance_valid(b) or b.dead else "at %.0f%%" % (b.life / b.max_life * 100.0)])
	print("WARDENFILM DONE")


func _looks() -> void:
	await P._trial("warrior", 1)
	var b = M._d_boss()
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and m != b:
			M._monsters.list.erase(m)
			m.queue_free()
	h.practice = true
	b.waits = false
	b.wake_up()
	var room: Array = Hall.plan()["room"]
	var at := Vector2(room[0], room[1]) + Vector2(10.0, 17.0)
	await M._wait(3.5)
	for what in ["struck", "burning", "chilled", "poisoned", "frozen"]:
		b.clear_afflictions()
		b.life = b.max_life
		b.world = at
		h.world = at + Vector2(2.4, 0.4)
		b.h2.wait = 9.0
		match what:
			"burning":
				b.set_alight(1.0, 6.0)
			"chilled":
				b.chill_by(0.5)
			"poisoned":
				b.dose(1.0, 6.0)
			"frozen":
				b.freeze_now()
		for i in 12:
			b.h2.act = null
			b.h2.wait = 9.0
			b.world = at
			await M.get_tree().process_frame
		if what == "struck":
			b.hurt(5.0)
			await M.get_tree().process_frame
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [M._arg("shots"), what])
	b.clear_afflictions()
	var most := 0.0
	var t := 0.0
	b.life = b.max_life * 0.76
	b.h2.wait = 0.0
	while t < 60.0:
		h.life = h.max_life
		if t > 20.0 and b.life > b.max_life * 0.5:
			b.life = b.max_life * 0.5
		h.world = b.world + Vector2(1.6, 0.6).rotated(t * 0.8) if b.h2.gate == null or b.h2.gate.phase == "none" else h.world
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		var n := 0.0
		for x in b.art.sheets:
			if x != null:
				n += x.get_width() * x.get_height() / 1048576.0
		most = maxf(most, n)
	print("WARDENFIGHT his pictures hold %.1f MB at the most, turning all the while" % most)
	print("WARDENFIGHT DONE")


## AUTO AIM ON HIM (`WS_WF=aim`, 26 Dec 2026, the owner's words: “The auto aim on the warden didn’t work correctly.”): the phone's AUTO AIM, a tap every half second from where the
## hero stands, unhurt, walked in a slow round about him: whom each tap was locked onto, how far off him it went, and how many of them took life from anybody.
func _aim() -> void:
	for cls in _env("WS_WF_CLS", "cannoneer mage warrior").split(" ", false):
		seed(7)
		await P._trial(cls, 1)
		M.sight.see_all()
		var b = M._d_boss()
		for m in M._monsters.list:
			if is_instance_valid(m) and m != b:
				m.queue_free()
		await M._wait(0.2)
		P._plain()
		h.unhurt = true
		h.world = M._free_near(b.world + b.face * 6.0)
		h._place()
		M._touch.on = true
		M._touch.mode = "auto"
		M._touch.LEAD["secs"] = float(_env("WS_WF_LEAD", str(M._touch.LEAD["secs"])))
		var far: float = 2.0 if cls in ["warrior", "brawler", "gladiator", "assassin", "cleric", "demon"] else 4.5
		var t := 0.0
		var due := 0.0
		var taps := 0
		var at_boss := 0
		var others := {}
		var off := 0.0
		var life: float = b.life
		var why := {}
		var chained := 0
		var shots: Array = []
		var by := {}
		var was: float = b.life
		while t < 75.0 and is_instance_valid(b) and not b.dead:
			await M.get_tree().process_frame
			t += 1.0 / 30.0
			var to: Vector2 = h.world - b.world
			var want: Vector2 = b.world + to.normalized().rotated(0.35) * far
			if h.world.distance_to(want) > 0.5:
				h.auto_dir = M._touch._screen_way(want - h.world)
			var rules = b.h2
			if rules != null and rules.get("chain") != null and is_instance_valid(rules.chain) and rules.chain.bound():
				chained += 1
			# (a tap counts as landed if his life falls within 1.4 s of it, one tap to a fall)
			if b.life < was - 0.01:
				for q in shots:
					if not q[2] and t - q[0] < 1.4:
						q[2] = true
						break
			was = b.life
			for q in shots.filter(func(q): return t - q[0] >= 1.4):
				var c: Array = by.get(q[1], [0, 0])
				by[q[1]] = [c[0] + 1, c[1] + (1 if q[2] else 0)]
			shots = shots.filter(func(q): return t - q[0] < 1.4)
			due -= 1.0 / 30.0
			if due > 0.0:
				continue
			due = float(_env("WS_WF_EVERY", "0.9"))
			taps += 1
			M._touch._tap = Vector2(480, 150)
			await M.get_tree().process_frame
			t += 1.0 / 30.0
			var lk = M._touch.lock
			var aim = h.touch_aim.get(0)
			if lk == b:
				at_boss += 1
				var doing: String = "walks" if b.h2 == null or b.h2.act == null else str(b.h2.act["id"])
				shots.append([t, ("chained, " if b.h2 != null and b.h2.get("chain") != null and is_instance_valid(b.h2.chain) and b.h2.chain.bound() else "") + doing, false])
			else:
				var k: String = "nobody" if lk == null else str(lk.kind)
				others[k] = int(others.get(k, 0)) + 1
				if lk == null:
					var r := "seen %s hurts %s sees %s d %.0f state %s waits %s act %s" % [b.seen, M._monsters.friend_hurts(b), M._monsters.friend_sees(h.world, b), h.world.distance_to(b.world), b.state, b.waits, b.h2.act["id"] if b.h2 != null and b.h2.act != null else "-"]
					why[r] = int(why.get(r, 0)) + 1
			if aim is Vector2 and lk == b:
				off = maxf(off, rad_to_deg(absf((aim - h.world).angle_to(b.world - h.world))))
		print("WARDENAIM %s: %d taps in %.0f s, %d at him, others %s; furthest off him %.0f degrees; his life %.0f of %.0f; chained %.1f s; %s" % [cls, taps, t, at_boss, others, off, b.life if is_instance_valid(b) else 0.0, life, chained / 30.0, Anew.told.filter(func(e): return str(e[1]).begins_with("the block") or str(e[1]).begins_with("a blow past")).map(func(e): return e[1])])
		Anew.told.clear()
		print("WARDENAIM   landed, by what he does: ", by)
		for r in why:
			print("WARDENAIM   nobody x%d: %s" % [why[r], r])
	print("WARDENAIM DONE")
