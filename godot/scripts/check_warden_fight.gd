## THE WARDEN WEARS THE PRISON, HIS WHOLE FIGHT (act1/warden_anew.gd). `--only=wardenfight --wardenanew=1 --prisonanew=1 --shots=<dir> --phone=1266x585
## --touch=1`. `WS_WF`:
##   tally   the level select's test heroes of his floor against him by the profile run's two players (check_boss_profile.gd: "good" at WS_PROFILE_REACT,
##           0.6 for the middling hand; "careless" never dodges), and `off`: one who keeps six tiles away and shoots. `WS_WF_CLS`, `WS_WF_PLAYERS`,
##           `WS_WF_SEEDS`. A line a fight: how long, how low, his moves and how often each hit; at the end each move's sum.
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
	if _env("WS_WF", "tally") == "film":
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


func _film() -> void:
	pass
