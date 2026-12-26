## THE MIST WOLF PAINTED ANEW, IN THE RUNNING GAME (`--only=wolfanew --wolfanew=1 --shots=<dir> --phone=1266x585 --touch=1`): floor 9, its glade.
##   `--what=poses`  each of its moves begun and pictured at the seconds POSES says, the hero before it; then its death (`--pose=<name>`: one of them)
##   `--what=look`   it and the hero side by side, from all sides (with `--wolfanew=0` for today's); `--burn=1`: burning, poisoned, chilled
##   `--what=hall`   the glade with nobody in it, for its drawn fight (tools/mist_wolf_fight_hall.py)
##   `--what=numbers` whole fights reckoned, nothing drawn (`--cls=a,b --hands=mid,never,far --n=12 --seed=`): WOLFNUM lines, one a fight, and one a hero
##   `--what=film`   one whole run for a film: he walks in, its arrival, the fight with a middling hand, its end (`--frames= --sounds=<file> --cls=
##     --seed= --end=9`; `--music=1`: the same run again, only its music heard)
##   `--what=page`   the moments of its drawn page (docs/audit/2026-12-23/wolf-fight/) staged one by one, bare: `--pose=walk,lane,wake,snap,tumble,ring,found,howl,
##     wave,lee,leg,deep,trench,end` (left out: all), and its signs at half their warning (`sign_snap,sign_leap,sign_wave,sign_leg`)
##   `--what=arrive` its arrival, bare, a picture at each of the seconds SEEN says
##   `--what=fight`  a real fight, both their lives real, the hero played by `_play`: `--secs=70`. Prints WOLFFIGHT lines. For a film:
##     `--frames=<dir>` keeps every picture as the phone shows it from the frame WOLFFIGHT WALKS IN says, the sound from --write-movie
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Save := preload("res://scripts/save.gd")
const Talents := preload("res://scripts/talents.gd")
const MW := preload("res://scripts/act1/mistwolf.gd")
const F9 := preload("res://scripts/act1/f9_boss.gd")
const Arrival := preload("res://scripts/arrival.gd")

## [name, act, seconds into it, where the hero stands from him (tiles)]
const POSES := [
	["bite", 0, [0.3, 0.5, 0.61, 0.667, 0.78, 1.1], Vector2(2.0, 0.0)], ["claw", 1, [0.4, 0.55, 0.6, 0.64, 0.68, 0.72, 0.78, 0.82, 0.86, 0.93, 1.0, 1.1], Vector2(2.0, 0.0)], ["lunge", 2, [0.35, 0.6, 0.74, 0.78, 0.84, 1.0, 1.2], Vector2(2.8, 0.0)],
	["cloud", 3, [0.35, 0.6, 0.7, 0.97, 1.37, 2.0, 2.7], Vector2(2.2, 0.3)], ["howl", 4, [0.6, 0.95, 1.12, 1.25, 1.6, 2.0], Vector2(0.4, 3.4)],
]

var M
var h
var boss
var dir := ""


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
	var what: String = M._arg("what") if M._arg("what") != "" else "poses"
	_season()
	M.go_to(_where(), "down")
	await M._wait(1.5)
	h = M.hero
	for m in M._monsters.list:
		if is_instance_valid(m) and m.kind == "mistwolf":
			boss = m
	if boss == null:
		print("WOLFANEW WRONG: no wolf")
		return
	if M._touch != null:
		M._touch.set_process(false)
	match what:
		"look":
			await _look()
		"fight":
			await _fight()
		"hall":
			await _hall()
		"fog":
			await _fog()
		"cuts":
			await _cuts()
		"play":
			await _playing()
		"cost":
			await _cost()
		"moves":
			await _moves()
		"numbers":
			await _numbers()
		"film":
			await _film()
		"still":
			await _held_still()
		"page":
			await _page()
		"arrive":
			await _arrives()
		_:
			await _poses()


## Its floor: the glade, or its frozen lake.
func _where() -> String:
	return "wolf_lake" if load("res://scripts/snow/wolf_lake.gd").WOLF_ICE else "floor9"


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


## It awake, and holding still: none of its moves ready. The glade cleared of all others.
func _still() -> void:
	h.unhurt = true
	_alone()
	var s = Arrival.of(boss)
	if s != null:
		s._end()
	boss.waits = false
	_taught()
	# (away from the glade's own chests)
	home = M._free_near(boss.world + Vector2(-2.4, -1.6))
	boss.world = home
	h.world = home + Vector2(3, 0.5)
	h._place()
	boss.wake_up()
	boss.state = "chase"
	await _wait_calm(4.2)
	boss.world = home


var home := Vector2.ZERO


func _alone() -> void:
	# (its chests out of the clearing: nothing to open, nothing lying under it)
	for p in M.map.props:
		if p["kind"] == "chest" and Vector2(p["x"], p["y"]).distance_to(boss.world) < 14.0:
			p["state"] = 1
			var c := Iso.to_screen(p["x"], p["y"])
			# (its shadow too, on a floor painted anew)
			if M.prison_anew != null:
				for q in M.prison_anew._movers.values():
					if q["shadow"] != null and is_instance_valid(q["shadow"]) and (q["at"] as Vector2).distance_to(Vector2(p["x"], p["y"])) < 0.9:
						q["shadow"].visible = false
						for step in q["steps"]:
							for node in step:
								node.modulate.a = 0.0
			for node in M.look.stands.get_children():
				if node is Sprite2D and node.texture != null and node.visible:
					var sz: Vector2 = (node.region_rect.size if node.region_enabled else node.texture.get_size()) * node.scale
					var r := Rect2(node.position + node.offset * node.scale - (sz / 2.0 if node.centered else Vector2.ZERO), sz)
					if sz.x < 90.0 and sz.y < 90.0 and r.get_center().distance_to(c - Vector2(0, 12)) < 26.0:
						node.visible = false
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and o != boss and not (o.boss and o.kind != "mistwolf"):
			M._monsters.list.erase(o)
			o.queue_free()


func _taught() -> void:
	_talented()
	M.loot.taught = true
	M.loot.meld_taught = true
	M.loot.points = 0
	M.loot.words = {}
	# (he has walked before: no first lesson over the picture)
	h.walked = 9999.0


func _wait_calm(secs: float) -> void:
	var t := 0.0
	while t < secs:
		_calm()
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func _calm() -> void:
	boss._cd = 99.0
	for k in boss.h2.cds.size():
		boss.h2.cds[k] = 99.0


## EACH OF THE NEW FIGHT'S MOVES BY ITSELF (`--what=moves --pose=ring|found|howl|leg|deep|end --cls= --every=0.25 --hero=x,y`): a picture so often.
func _moves() -> void:
	var cls: String = M._arg("cls") if M._arg("cls") != "" else "warrior"
	await _as(cls)
	h.unhurt = true
	_alone()
	var s = Arrival.of(boss)
	if s != null:
		s._end()
	boss.waits = false
	_taught()
	M._speech = null
	h.world = M._free_near(boss.world + Vector2(2.0, 2.0))
	h._place()
	boss.wake_up()
	await M._wait(0.6)
	var G = boss.h2.ground
	var W = boss.h2
	var off := Vector2(0.8, 0.8)
	if M._arg("hero") != "":
		off = Vector2(float(M._arg("hero").split(",")[0]), float(M._arg("hero").split(",")[1]))
	h.world = M._free_near(G.home + off)
	h._place()
	boss.world = M._free_near(h.world + (Vector2(-3.4, 1.2) if M._arg("way") != "left" else Vector2(1.2, -3.4)))
	var what: String = M._arg("pose")
	if M._arg("demon") == "1":
		W.to("prowl", 999.0)
		h.kit.pact = 1e6
		h.auto_change = true
		await M._wait(2.4)
		print("WOLFMOVES he is now: %s" % h.kit.form)
		h.world = M._free_near(G.home + off)
		boss.world = M._free_near(h.world + Vector2(-3.4, 1.2))
	W.to("prowl", 0.4)
	W.plan = {"ring": ["ring"], "found": ["ring"], "howl": ["howl"], "leg": ["leg", "leg"], "deep": ["snap", "snap"], "end": ["snap"]}[what]
	if what == "deep" or M._arg("deep") == "1":
		boss.life = boss.max_life * 0.49
		await M._wait(2.2)
		W.plan = W.plan if what != "deep" else ["snap", "snap"]
	if what == "end":
		boss.hurt(1e9)
	h.unhurt = true
	h.life = h.max_life
	var every := float(M._arg("every")) if M._arg("every") != "" else 0.25
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 7.0
	var t := 0.0
	var i := 0
	# (what it does before is not pictured)
	var began: bool = what in ["end", "deep"]
	while t < secs:
		RenderingServer.render_loop_enabled = began and t >= every * i - 0.04
		await M.get_tree().process_frame
		if not began:
			began = W.ph in ["ring", "away", "haul"]
			continue
		t += M.get_process_delta_time()
		if what == "found" and W.ph == "ring" and W.pt > 2.2:
			G.lane(h.world, W.eyes[W.it_is]["at"], 0.6)
		if t >= every * i:
			RenderingServer.render_loop_enabled = true
			await _snap("%s_%02d" % [what, i])
			print("WOLFMOVES %s %02d at %.2f: %s %.2f; deep %.2f; hero %s wolf %s; tally %s" % [what, i, t, W.ph, W.pt, G.deep, (h.world - G.home).snapped(Vector2(0.1, 0.1)), (boss.world - G.home).snapped(Vector2(0.1, 0.1)), W.tally])
			i += 1
	RenderingServer.render_loop_enabled = true


## The hero of a class, that far on; the wolf found again.
func _as(cls: String) -> void:
	if cls != "warrior":
		M.set_class(cls, true)
		Save.restore_run(M, M.trial_run(cls, 9))
		M.loot.derive()
		M.go_to(_where(), "down")
		await M._wait(1.0)
		h = M.hero
	boss = null
	for m in M._monsters.list:
		if is_instance_valid(m) and m.kind == "mistwolf":
			boss = m


## WHAT THE FOG COSTS A FRAME (`--what=cost`): the same view drawn without it, with it, with twenty cuts open, and as a weak phone gets it; here by a
## computer's processor in place of a phone's own chip, so only how they stand to one another says anything.
func _cost() -> void:
	h.unhurt = true
	_alone()
	var s = Arrival.of(boss)
	if s != null:
		s._end()
	boss.waits = false
	_taught()
	h.world = M._free_near(boss.world + Vector2(1.5, 1.5))
	h._place()
	boss.wake_up()
	await M._wait(1.0)
	var G = boss.h2.ground
	var Low = G.get_script()
	for what in ["none", "whole", "cut", "deep", "ring", "weak", "weak ring", "none again"]:
		var none: bool = what.begins_with("none")
		Low.low = what.begins_with("weak")
		G.deep = 2.4 if what == "deep" else 1.0
		var n := 24
		var took := 0
		var script := 0
		for i in n + 4:
			boss.h2.to("prowl", 999.0)
			if what == "cut" or what == "weak":
				G.cuts.clear()
				for k in 20:
					var p: Vector2 = G.home + Vector2.from_angle(k * 2.4) * (1.0 + k * 0.2)
					G.lane(p, p + Vector2.from_angle(k * 1.1) * 2.0, 0.6)
			G.fresh()
			if what.ends_with("ring"):
				boss.h2.mid = h.world
				boss.h2._wall(1.0)
			G._sheet.visible = not none
			for q in G._skirts:
				G._skirts[q][0].visible = not none
			G.set_process(not none)
			G._view.render_target_update_mode = SubViewport.UPDATE_DISABLED if none else SubViewport.UPDATE_ALWAYS
			await RenderingServer.frame_post_draw
			var a := Time.get_ticks_usec()
			if not none:
				G._process(0.0)
				if i >= 4:
					script += Time.get_ticks_usec() - a
			await RenderingServer.frame_post_draw
			if i >= 4:
				took += Time.get_ticks_usec() - a
		print("WOLFCOST %s: a frame %.1f ms, of it the fog's own reckoning %.3f ms; %d strips" % [what, took / 1000.0 / n, script / 1000.0 / n, G._skirts.size()])


## ITS FIGHT THOUGHT ANEW, PLAYED (`--what=play --cls=ranger --secs=12`): by one who has seen the wake and knows to wait for the nose; not every time. With
## `--frames=<dir>` a film of it. Prints WOLFPLAY lines.
var _seed := 0
var _mind := ""
var _strike_at := 0.0


func _playing() -> void:
	var cls: String = M._arg("cls") if M._arg("cls") != "" else "warrior"
	await _begin(cls)
	_hand = M._arg("hands") if M._arg("hands") != "" else "mid"
	if M._arg("life") != "":
		boss.life = boss.max_life * float(M._arg("life"))
	if M._arg("plan") != "":
		boss.h2.plan = Array(str(M._arg("plan")).split(","))
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 12.0
	print("WOLFPLAY FROM %d: %s, its life %d" % [Engine.get_process_frames(), cls, boss.life])
	await _one(secs, true)


## The glade cleared, the hero of this class in it, the wolf before him awake and walking.
func _begin(cls: String) -> void:
	h = M.hero
	if cls != "warrior" or not is_instance_valid(boss) or boss.dead or boss.life < boss.max_life:
		M.set_class(cls, true)
		Save.restore_run(M, M.trial_run(cls, 9))
		M.loot.derive()
		M.go_to(_where(), "down")
		await M._wait(1.0)
		h = M.hero
		boss = null
		for m in M._monsters.list:
			if is_instance_valid(m) and m.kind == "mistwolf":
				boss = m
	h.unhurt = true
	_alone()
	var s = Arrival.of(boss)
	if s != null:
		s._end()
	boss.waits = false
	_taught()
	M._speech = null
	h.world = M._free_near(boss.world + Vector2(2.4, 2.4))
	h._place()
	boss.wake_up()
	await M._wait(2.6 if M._arg("frames") != "" else 0.4)
	var G = boss.h2.ground
	h.world = M._free_near(G.home + Vector2(0.8, 0.8))
	h._place()
	boss.world = M._free_near(h.world + Vector2(-4.0, -0.6))
	boss.life = boss.max_life
	boss.h2.to("prowl", 1.0)
	boss.h2.plan = ["snap", "ring", "snap", "leg", "howl"]
	for k in boss.h2.tally:
		boss.h2.tally[k] = [0, 0]
	h.unhurt = false
	h.life = h.max_life
	h.barrier = h.max_barrier
	M.loot.potions = M.loot.POTIONS
	h.auto_attack = false
	h.auto_whirl = false


var _hand := "mid"
var _plainly := false
var _spins := 0
var _spun := 0.0
var _most := 0.0
var _flasks := 0
var _least := 1.0
var _near := 1.9
## (in which of its moves it lost its life, and how long each lasted)
var _by := {}
var _long := {}
var _had := 0.0


## One fight, `secs` at most: how it went.
func _one(secs: float, says: bool) -> Dictionary:
	var t := 0.0
	var was := ""
	var cls: String = h.cls
	# (how near he stands to strike: as check_boss_profile.gd's players)
	_near = 1.5 if cls in ["warrior", "brawler", "necromancer", "assassin", "gladiator", "cleric"] else 4.5
	if h.kit != null:
		_near = minf(_near, float(h.kit._def(0).get("range", _near)) - 0.3)
	_near = maxf(_near, 1.2)
	var far: bool = _near > 3.0
	_near = 1.7 if cls == "brawler" else _near + boss.r
	var has: float = h.life + h.barrier
	_most = 0.0
	_spins = 0
	_spun = 0.0
	_flasks = 0
	_least = 1.0
	_by = {}
	_long = {}
	_had = boss.life
	var W = boss.h2
	while t < secs and is_instance_valid(boss) and not boss.dead and h.alive:
		await _frame()
		t += M.get_process_delta_time()
		# (`--mana=1`: only what he truly has)
		if M._arg("mana") != "1":
			h.mana = h.max_mana
		var now: float = h.life + h.barrier
		_most = maxf(_most, (has - now) / (h.max_life + h.max_barrier))
		has = now
		_least = minf(_least, now / (h.max_life + h.max_barrier))
		if h.life < h.max_life * 0.35 and M.loot.potions > 0 and _hand != "never":
			M.loot.drink()
			_flasks += 1
		if boss.life < _had:
			_by[W.ph] = float(_by.get(W.ph, 0.0)) + _had - boss.life
		_had = boss.life
		_long[W.ph] = float(_long.get(W.ph, 0.0)) + M.get_process_delta_time()
		if W.ph != was:
			was = W.ph
			# (he waits for its nose, or steps aside; as often as one time in four he sees it too late for either)
			if was in ["under", "ring", "away"]:
				var luck := randf()
				_mind = "late" if luck < 0.24 else "aside" if luck < 0.46 else "wait"
				# (for a film: it is to have him by the leg once)
				if _to_mid and W.now == "leg" and W.tally["leg"][1] == 0:
					_mind = "late"
			_mind2 = randf()
			# (for a film: once he does not find the eye in its second half, so that both its leaps are seen)
			if _plainly and was == "ring" and W._twice(boss) and W.tally["again"][0] == 0:
				_mind = "late"
				_mind2 = 0.3
			_wrong = randi() % 6
			if says:
				print("WOLFPLAY   %.1f s: %s (%s); fog under it %.2f; its life %d, the hero's %d" % [t, was, W.now, W.fog_at(boss.world), boss.life, h.life])
		if M._arg("trace") == "1" and Engine.get_process_frames() % 3 == 0:
			print("WOLFTRACE %.1f %s off %.2f life %d; he %s; kit %s" % [t, W.ph, h.world.distance_to(boss.world), boss.life, h.world.snapped(Vector2(0.1, 0.1)), [h.kit.mv.get("id"), h.kit.queue.size(), h.kit.globes, h.kit._waiting] if h.cls == "brawler" else []])
		if _hand == "never":
			_think_never(t, far)
		else:
			_think(t, far)
		# (in a film his everyday swing, and his whirl twice, no more: when he has thrown it out of its ring, or at last)
		if _plainly and h.auto_whirl:
			if _spins >= 2 or _spun > 3.8 or W.ph != "tumble" or W.now != "ring" and boss.life > boss.max_life * 0.3:
				h.auto_whirl = false
				h.auto_attack = true
			else:
				_spun += M.get_process_delta_time()
		if _plainly and not h.auto_whirl and _spun > 0.0:
			_spins += 1
			_spun = 0.0
		# (she whistles for her Golem, and now and then for its big shot: without a stop, it would cut off every throw of hers)
		if h.cls == "tinkerer":
			h.auto_whirl = fmod(t, 5.0) < 0.1 and W.ph != "haul"
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	var won: bool = not is_instance_valid(boss) or boss.dead
	if says:
		print("WOLFPLAY %.1f s: %s; its life %d%%; the hero's %d%%; the hardest blow %d%%; flasks %d; tally %s" % [t, "DEAD" if won else ("the hero fell" if not h.alive else "time"), roundi(100.0 * maxf(0.0, boss.life) / boss.max_life), roundi(100.0 * h.life / h.max_life), roundi(100.0 * _most), _flasks, W.tally])
		# (and its end)
		var u := 0.0
		while won and u < (float(M._arg("end")) if M._arg("end") != "" else 0.0):
			await _frame()
			u += M.get_process_delta_time()
	return {"t": t, "won": won, "fell": not h.alive, "left": 100.0 * h.life / h.max_life, "boss": 100.0 * maxf(0.0, boss.life) / boss.max_life, "most": 100.0 * _most, "least": 100.0 * _least, "flasks": _flasks, "tally": W.tally.duplicate(true)}


## What each hero does to it in ten seconds, it held still before him, from so far off, with his tap, with both (`--what=still --cls=`).
func _held_still() -> void:
	RenderingServer.render_loop_enabled = false
	for cls in str(M._arg("cls")).split(","):
		await _begin(cls)
		h.unhurt = true
		for off in ([1.3, 1.9, 2.4, 3.4, 4.6] if M._arg("offs") == "" else Array(str(M._arg("offs")).split(",")).map(func(q): return float(q))):
			for both in [false, true]:
				var stand: Vector2 = boss.h2.ground.home
				boss.life = boss.max_life
				var t := 0.0
				while t < 10.0:
					boss.h2.to("prowl", 999.0)
					boss.world = stand
					h.world = stand + Vector2(off, 0)
					h.mana = h.max_mana
					h._turn(Vector2(-1, 0))
					h.auto_attack = true
					h.auto_whirl = both
					await M.get_tree().process_frame
					t += M.get_process_delta_time()
				print("WOLFSTILL %s from %.1f %s: %.0f a second (%.0f s for all its life)" % [cls, off, "both" if both else "tap", (boss.max_life - boss.life) / 10.0, 10.0 * boss.max_life / maxf(1.0, boss.max_life - boss.life)])


func _numbers() -> void:
	RenderingServer.render_loop_enabled = false
	var n := int(M._arg("n")) if M._arg("n") != "" else 12
	for cls in str(M._arg("cls")).split(","):
		for hand in (str(M._arg("hands")).split(",") if M._arg("hands") != "" else ["mid", "never"]):
			_hand = hand
			# (`--plain=1`: the hand of the films)
			_plainly = M._arg("plain") == "1"
			_to_mid = _plainly and hand != "far"
			var ts: Array = []
			var fell := 0
			var late := 0
			var most := 0.0
			var fl := 0
			var left := 0.0
			var all := {}
			for i in n:
				seed(1000 + i * 77 + int(M._arg("seed")))
				await _begin(cls)
				var q := await _one(float(M._arg("most")) if M._arg("most") != "" else 150.0, false)
				if q["fell"]:
					fell += 1
				elif not q["won"]:
					late += 1
				if q["won"]:
					ts.append(q["t"])
					left += float(q["left"])
				most = maxf(most, q["most"])
				fl += int(q["flasks"])
				for k in q["tally"]:
					var a: Array = all.get(k, [0, 0])
					all[k] = [a[0] + q["tally"][k][0], a[1] + q["tally"][k][1]]
				print("WOLFNUM   %s %s %d: %.1f s, %s, his life %d%%, his lowest %d%%, its %d%%, hardest %d%%, flasks %d %s" % [cls, hand, i, q["t"], "won" if q["won"] else ("FELL" if q["fell"] else "time"), roundi(q["left"]), roundi(q["least"]), roundi(q["boss"]), roundi(q["most"]), q["flasks"], q["tally"]])
				if M._arg("says") == "1":
					print("WOLFNUM     r %.2f near %.2f, its life %d; lost in: %s; seconds in: %s" % [boss.r, _near, boss.max_life, _by.keys().map(func(k): return "%s %d%%" % [k, roundi(100.0 * _by[k] / boss.max_life)]), _long.keys().map(func(k): return "%s %.0f" % [k, _long[k]])])
				h.alive = true
			ts.sort()
			print("WOLFNUM %s %s: %d won, %d fell, %d not done; the middle one %.0f s (%.0f to %.0f); left %d%%; hardest %d%%; flasks %.1f; used and hit %s" % [cls, hand, ts.size(), fell, late, ts[ts.size() / 2] if not ts.is_empty() else 0.0, ts[0] if not ts.is_empty() else 0.0, ts[-1] if not ts.is_empty() else 0.0, roundi(left / maxi(1, ts.size())), roundi(most), fl / float(n), all])


var _mind2 := 0.0
var _to_mid := false
var _wrong := 0


## One who has never learned it: goes at it wherever it is to be seen, and strikes.
func _think_never(t: float, far: bool) -> void:
	var W = boss.h2
	var d: Vector2 = boss.world - h.world
	h.auto_dir = Vector2.ZERO
	h.auto_whirl = false
	h.auto_attack = false
	if W.ph in ["under", "ring", "away", "again"] or W.ph == "cry" and not far:
		return
	h._turn(d.normalized())
	if d.length() > _near and W.ph != "haul":
		_go(d)
	h.auto_attack = d.length() < _near + 0.6 or W.ph == "haul"
	h.auto_whirl = h.auto_attack


func _keep_off(d: Vector2) -> void:
	# (six tiles off, whatever comes; round the glade, not into the trees: as far as his arrows go)
	var ice: bool = boss.h2.ground.icy
	if d.length() >= (minf(5.6, _near) if ice else 5.6):
		return
	var best := Vector2.ZERO
	var worth := -INF
	for i in 16:
		var w := Vector2.from_angle(i * TAU / 16.0)
		var p: Vector2 = h.world + w * 1.2
		if not M.map.walkable(floori(p.x), floori(p.y)) or p.distance_to(boss.h2.ground.home) > (8.5 if ice else 7.5):
			continue
		var v := p.distance_to(boss.world) - (0.55 if ice else 0.3) * p.distance_to(boss.h2.ground.home)
		# (nor behind what stands on the ice, nor by the boat; and not to the bank)
		if ice:
			for q in boss.h2.ground.stands_at + [boss.h2.ground.home + Vector2(7.8, -6.3)]:
				v -= 2.5 * maxf(0.0, 2.4 - p.distance_to(Vector2(q[0], q[1])))
			v -= 1.6 * maxf(0.0, p.distance_to(boss.h2.ground.home) - 4.2)
		if v > worth:
			worth = v
			best = w
	_go(best)


func _think(t: float, far: bool) -> void:
	var W = boss.h2
	var d: Vector2 = boss.world - h.world
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	# (its wave comes: he turns to it and cuts it, if he has seen it for what it is)
	if not W.wave.is_empty() and not W.wave["hit"]:
		var way: Vector2 = W.wave["way"]
		var off: float = (h.world - (W.wave["from"] as Vector2)).dot(way) - float(W.wave["s"])
		if off < 5.5 and _mind2 < 0.7:
			h._turn(-way)
			h.auto_attack = true
			return
	if W.crossing:
		h._turn(d.normalized())
		h.auto_attack = true
		return
	match W.ph:
		"prowl", "rise":
			h._turn(d.normalized())
			if _hand == "far" and d.length() < (minf(5.6, _near) - 0.5 if W.ground.icy else 5.6) and (fmod(t, 1.6) < 1.0 or W.ground.icy and d.length() < 3.4):
				_keep_off(d)
			else:
				if d.length() > _near and (_hand != "far" or W.ground.icy):
					_go(d)
				h.auto_attack = d.length() < _near + 0.4 or _hand == "far"
				h.auto_whirl = h.auto_attack and h.cls == "warrior"
		"under":
			if d.length() > 0.1:
				h._turn(d.normalized())
			# (for a film he draws back to the middle of the glade while it is gone, where all of it is to be seen)
			if _to_mid and W.hump_t <= 0.0 and h.world.distance_to(W.ground.home) > 1.6:
				_go(W.ground.home - h.world)
				return
			if _hand == "far" and W.hump_t <= 0.0:
				# (on the lake back to its middle, where he has room to run and all of it is seen)
				if W.ground.icy and h.world.distance_to(W.ground.home) > 2.6:
					_go(W.ground.home - h.world)
				else:
					_keep_off(d)
				return
			# (he clears the ground about himself while he waits)
			if W.hump_t <= 0.0 and W.pt < 0.45 and fmod(t, 3.0) < 1.5 and h.cls != "brawler":
				h.auto_whirl = not far
				h.auto_attack = far
			if W.hump_t > 0.0:
				if _mind == "aside":
					_go(d.orthogonal())
				elif _mind == "wait" and W.hump_t < (0.13 if h.cls != "brawler" else 0.24):
					h.auto_attack = true
				if _mind == "wait" and d.length() > _near:
					_go(d)
		"ring":
			# (he sees which of them blinks, or takes another for it first)
			# (and one time in six he does not find it before it springs)
			if W.pt < 1.9:
				return
			var i: int = W.it_is if (_mind2 < 0.62 or W.pt > 3.1) and (_mind != "late" or _mind2 > 0.68) else _wrong
			var e: Vector2 = W.eyes[i]["at"] - h.world
			h._turn(e.normalized())
			if e.length() > _near and _hand != "far":
				_go(e)
			h.auto_attack = e.length() < _near + 0.6 or _hand == "far"
		"leap":
			if _mind == "late" and (not W.second or _mind2 < 0.5):
				pass
			elif _mind == "aside" or _mind == "wait" and _mind2 < 0.5:
				_go(d.orthogonal())
			else:
				h._turn(d.normalized())
				h.auto_attack = true
		"away":
			if (_to_mid or _hand == "far" and W.ground.icy) and h.world.distance_to(W.ground.home) > 1.6:
				_go(W.ground.home - h.world)
		"cry":
			h._turn(d.normalized())
			h.auto_attack = far
		"haul":
			h.auto_attack = W.pt > (1.5 if _to_mid else 0.35 if _mind2 < 0.6 else 1.1)
		"toss":
			pass
		"snap":
			h._turn(d.normalized())
			if _mind == "aside":
				_go(d.orthogonal())
			elif d.length() > _near:
				_go(d)
			# (who keeps away and steps aside does only that, and shoots when it has gone by)
			h.auto_attack = _mind == "wait" or W.pt > 0.4 or _mind == "aside" and _hand != "far"
		"winded":
			# (it stands there winded: at it, or shot)
			h._turn(d.normalized())
			if d.length() > _near:
				_go(d)
			h.auto_attack = d.length() < _near + 0.6
			h.auto_whirl = h.auto_attack and h.cls == "warrior"
		"again":
			# (it is behind him now: one in two sees the eyes in time)
			if W.pt > 0.3 and _mind2 < 0.5:
				var e: Vector2 = (W.mid + (boss.world - W.mid).normalized() * W.RING["r"]) - h.world
				h._turn(e.normalized())
				h.auto_attack = e.length() < _near + 0.6
		"through":
			if _mind == "aside":
				_go(d.orthogonal())
			elif _mind == "wait":
				h._turn(d.normalized())
				h.auto_attack = true
		"tumble", "sink":
			h._turn(d.normalized())
			# (it lies: first away from it, then shoot)
			if _hand == "far" and W.ground.icy and d.length() < 4.4 and W.pt < 1.3:
				_keep_off(d)
				return
			if d.length() > _near and (_hand != "far" or W.ground.icy):
				_go(d)
			h.auto_attack = d.length() < _near + 0.6 or _hand == "far"
			h.auto_whirl = h.auto_attack and W.ph == "tumble" and h.cls == "warrior"


## EVERY HERO'S BLOWS CUT THE FOG (`--what=cuts --cls=mage,ranger`): his tap and his hold, each at the wolf three tiles off, held still; how much of the clearing
## lies bare after each (counted at points of it), a picture of it, and that it has closed again seven seconds later.
func _bare() -> int:
	var G = boss.h2.ground
	var n := 0
	for y in range(-16, 17):
		for x in range(-16, 17):
			if G.at(G.home + Vector2(x, y) * 0.5) < 0.42 and G._whole[clampi(floori(G.on(G.home + Vector2(x, y) * 0.5).y / 4.0), 0, G.GRID - 1) * G.GRID + clampi(floori(G.on(G.home + Vector2(x, y) * 0.5).x / 4.0), 0, G.GRID - 1)] > 0.6:
				n += 1
	return n


func _cuts() -> void:
	var wrong := 0
	for cls in str(M._arg("cls")).split(","):
		# (nothing drawn but what is pictured: the check is of the rules)
		RenderingServer.render_loop_enabled = false
		M.set_class(cls, true)
		Save.restore_run(M, M.trial_run(cls, 9))
		M.loot.derive()
		M.go_to(_where(), "down")
		await M._wait(1.2)
		h = M.hero
		boss = null
		for m in M._monsters.list:
			if is_instance_valid(m) and m.kind == "mistwolf":
				boss = m
		h.unhurt = true
		_alone()
		var s = Arrival.of(boss)
		if s != null:
			s._end()
		boss.waits = false
		_taught()
		h.world = M._free_near(boss.world + Vector2(1.6, 1.6))
		h._place()
		boss.wake_up()
		await M._wait(0.4)
		var G = boss.h2.ground
		var stand: Vector2 = M._free_near(G.home + Vector2(-1.4, -0.6))
		var from: Vector2 = M._free_near(stand + Vector2(2.6, 0.4))
		for what in (["tap", "hold"] + (["demon"] if cls == "warlock" else [])):
			G.cuts.clear()
			await M._wait(0.3)
			var was := _bare()
			var u := 0.0
			var most := 0
			var held := 1.6 if what == "tap" else 2.6
			if what == "demon":
				h.kit.pact = 1e6
				h.auto_change = true
			while u < held + 1.4:
				boss.h2.to("prowl", 999.0)
				boss.world = stand
				boss.life = boss.max_life
				h.mana = h.max_mana
				if u < 0.4 and what != "demon":
					h.world = from
				h._turn((stand - h.world).normalized())
				h.auto_attack = what != "hold" and u < held and (what != "demon" or u > 1.0)
				h.auto_whirl = what == "hold" and u < held - 0.8
				await M.get_tree().process_frame
				u += M.get_process_delta_time()
				if Engine.get_process_frames() % 12 == 0:
					most = maxi(most, _bare())
				RenderingServer.render_loop_enabled = u > held - 0.15 and u < held + 0.1
				if u >= held and u - M.get_process_delta_time() < held:
					await _snap("cut_%s_%s" % [cls, what])
			h.auto_whirl = false
			var ok_ := most - was >= 4
			var open: int = G.cuts.size()
			var v := 0.0
			while v < 7.5:
				boss.h2.to("prowl", 999.0)
				boss.world = stand
				await M.get_tree().process_frame
				v += M.get_process_delta_time()
			var after := _bare()
			# (her Golem goes on shooting by itself: what it keeps open is not a fault)
			var golem: bool = h.kit != null and h.kit.get("golems") != null and not h.kit.golems.is_empty()
			if not ok_ or (after > was + 4 and not golem):
				wrong += 1
			if what == "demon" and h.kit.form != "demon":
				wrong += 1
				print("WOLFCUTS WRONG: he never was the Demon")
			print("WOLFCUTS %s %s: %d bare before, %d at most, %d cuts open; %d after it closed: %s" % [cls, what, was, most, open, after, "right" if ok_ and (after <= was + 4 or golem) else "WRONG"])
	RenderingServer.render_loop_enabled = true
	print("WOLFCUTS done, %d wrong" % wrong)


## Its fight thought anew: the fog, cut, and the wolf let be in it: a picture each half second (`--secs=`).
func _fog() -> void:
	h.unhurt = true
	_alone()
	var s = Arrival.of(boss)
	if s != null:
		s._end()
	boss.waits = false
	_taught()
	home = boss.world
	h.world = M._free_near(home + Vector2(3.0, 1.2))
	h._place()
	boss.wake_up()
	boss.state = "chase"
	await M._wait(0.6)
	var seen := {}
	for n in M.look.stands.get_children():
		var k := "%s %s" % [n.get_class(), n.get_script().resource_path if n.get_script() != null else ""]
		seen[k] = seen.get(k, 0) + 1
	print("WOLFANEW FOG stands: ", seen, " floor: ", M.look.floor_layer.get_child_count(), " flat: ", M.look.flat_layer.get_child_count())
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 8.0
	var u := 0.0
	var i := 0
	boss.world = M._free_near(h.world + Vector2(-4.6, -1.0))
	await M._wait(1.5)
	while u < secs:
		await M.get_tree().process_frame
		u += M.get_process_delta_time()
		if u >= 0.2 * i:
			await _snap("fog_%03d" % i)
			print("WOLFANEW FOG %.2f %s %.2f at %s" % [u, boss.h2.ph, boss.h2.pt, (boss.world - home).snapped(Vector2(0.1, 0.1))])
			i += 1
			# (he strikes as its head comes out, and now and then into the fog)
			h._turn((boss.world - h.world).normalized())
		h.auto_attack = boss.h2.tally["snap"][0] > 1 and ((boss.h2.ph == "under" and boss.h2.hump_t > 0.0 and boss.h2.hump_t < 0.12) or boss.h2.ph == "snap" or boss.h2.ph == "tumble")


## Its glade empty, as the phone shows it, from two places: for drawings (tools/mist_wolf_fight_drawn.py).
func _hall() -> void:
	await _still()
	M._monsters.list.erase(boss)
	boss.queue_free()
	for c in M.get_tree().root.find_children("*", "CanvasLayer", true, false):
		c.visible = false
	for q in [["mid", Vector2.ZERO], ["north", Vector2(-3.6, -3.6)]]:
		h.world = home + q[1]
		h._place()
		await M._wait(1.2)
		h.visible = false
		print("WOLFANEW HALL %s: the eye at %s" % [q[0], Iso.to_screen(h.world.x, h.world.y) - Iso.to_screen(home.x, home.y)])
		await _snap("hall_" + q[0])


func _look() -> void:
	await _still()
	for k in 8:
		var f := Vector2.from_angle(k * TAU / 8.0)
		boss.face = f
		boss.world = home
		h.world = home + f.rotated(deg_to_rad(38.0)) * 2.3
		h._place()
		if M._arg("burn") != "":
			boss.burn_t = 5.0 if k % 3 == 0 else 0.0
			boss.poison_t = 5.0 if k % 3 == 1 else 0.0
			boss.chill_t = 5.0 if k % 3 == 2 else 0.0
		for i in 5:
			_calm()
			boss.face = f
			boss.world = home
			await M.get_tree().process_frame
		await _snap("look%d" % k)
	print("WOLFANEW LOOK done")


func _poses() -> void:
	await _still()
	for q in POSES:
		if M._arg("pose") != "" and M._arg("pose") != q[0]:
			continue
		var way: Vector2 = q[3]
		if M._arg("way") == "left":
			way = Vector2(way.y, way.x)
		elif M._arg("way") == "away":
			way = -way
		elif M._arg("way") == "up":
			way = Vector2(way.y, -way.x)
		boss.world = home
		h.world = home + way
		h._place()
		h.life = h.max_life
		await _wait_calm(0.4)
		boss.world = home
		h.world = home + way
		boss.face = way.normalized()
		boss.h2.start_act(boss, MW.ACTS, int(q[1]), h)
		var i := 0
		while boss.h2.act != null and i < q[2].size():
			await M.get_tree().process_frame
			if boss.h2.act != null and float(boss.h2.act["t"]) >= float(q[2][i]):
				await _snap("%s_%d" % [q[0], i])
				print("WOLFANEW %s at %.2f, its list %s, top %s" % [q[0], boss.h2.act["t"] if boss.h2.act != null else -1.0, boss._list, boss._sprite.get_meta("top", 0)])
				i += 1
		while boss.h2.act != null:
			await M.get_tree().process_frame
		_alone()
		await _wait_calm(0.3)
	if M._arg("pose") != "" and M._arg("pose") != "die":
		return
	boss.world = home
	h.world = home + Vector2(2.6, 0.6)
	h._place()
	await _wait_calm(0.9)
	M._speech = null
	boss.hurt(1e9)
	var t := 0.0
	for T in [0.15, 0.7, 1.1, 1.8, 2.2, 2.6]:
		while t < T:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		await _snap("die_%d" % roundi(T * 100))
	print("WOLFANEW POSES done")


# --- a real fight ------------------------------------------------------------------------------------------------------------------------------

func _season() -> void:
	M.set_class("warrior", true)
	Save.restore_run(M, M.trial_run("warrior", 9))
	M.loot.derive()


func _fight() -> void:
	h.unhurt = true
	_alone()
	home = boss.world + Vector2(0.0, -1.0)
	h.world = M._spot_near(boss.world, 11.0, boss.world)
	h._place()
	h.face = (home - h.world).normalized()
	M.loot.derive()
	_taught()
	_talented()
	# (with his entrance's switch on: walked in to it, and the fight from its end)
	print("WOLFFIGHT WALKS IN %d" % Engine.get_process_frames())
	var w := 0.0
	while w < 24.0 and (boss.waits or boss.cine != null or (w < 9.0 and boss.world.distance_to(h.world) > 5.0)):
		h.unhurt = true
		# (walked up to him; from then on the scene walks the hero)
		if h.scene_on:
			h.auto_dir = Vector2.ZERO
		elif boss.cine == null:
			_go(boss.world - h.world)
		await _frame()
		w += M.get_process_delta_time()
	h.auto_dir = Vector2.ZERO
	h.life = h.max_life
	h.barrier = h.max_barrier
	M.loot.potions = M.loot.POTIONS
	h.unhurt = false
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 70.0
	# (`--long=2.5`: so many times its life, for a film that shows every move)
	if M._arg("long") != "":
		boss.max_life *= float(M._arg("long"))
		boss.life = boss.max_life
		# (and as many more flasks)
		M.loot.potions = 6
	if M._arg("life") != "":
		boss.life = boss.max_life * float(M._arg("life"))
	M._monsters.used = {}
	print("WOLFFIGHT FROM %d: his life %d, the hero's %d and %d" % [Engine.get_process_frames(), boss.life, h.life, h.max_barrier])
	var t := 0.0
	var flasks := 0
	var tex0 := Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED)
	var held := 0
	var slow := 0.0
	var said := 0
	var was := ""
	var last_life: float = h.life
	while t < secs and is_instance_valid(boss) and not boss.dead:
		var a := Time.get_ticks_usec()
		await _frame()
		slow = maxf(slow, (Time.get_ticks_usec() - a) / 1000.0)
		t += M.get_process_delta_time()
		var now := 0
		for s in boss.art.sheets:
			if s != null:
				now += s.get_width() * s.get_height()
		held = maxi(held, now)
		# (each of his moves as it begins, and the side of him that is seen)
		var doing: String = str(MW.ACTS[boss.h2.act["i"]]["id"]) if boss.h2.act != null and boss.state == "act" else ""
		if doing != was:
			if doing != "":
				var a0: float = rad_to_deg(boss.face.angle_to(Vector2(1, 1).normalized()))
				print("WOLFFIGHT   %.1f s: %s, %s" % [t, doing, "FACING US" if absf(a0) < 68.0 else "turned from us"])
			was = doing
		if h.life < last_life - 1.0:
			print("WOLFFIGHT   %.1f s: the hero struck, %d left" % [t, h.life])
		last_life = h.life
		if floori(t / 5.0) != said:
			said = floori(t / 5.0)
			print("WOLFFIGHT   %d s: his life %d, the hero's %d, %.1f tiles apart, he %s; moves %s" % [roundi(t), boss.life, h.life, h.world.distance_to(boss.world), "waits" if boss.waits else boss._list, M._monsters.used])
		if h.life < h.max_life * 0.4 and M.loot.potions > 0 and h.alive:
			M.loot.drink()
			flasks += 1
		if not h.alive:
			print("WOLFFIGHT   he fell at %.1f s" % t)
			break
		_play()
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	print("WOLFFIGHT %.1f s: %s; his life %d%% left; moves %s; flasks %d; the most of his pictures held %.1f MB; the longest frame %.0f ms" % [t, "HE IS DEAD" if boss.dead else "time", roundi(100.0 * maxf(0.0, boss.life) / boss.max_life), M._monsters.used, flasks, held / 1e6, slow])
	var u := 0.0
	var fell: Vector2 = boss.world
	while u < 5.0:
		# (he steps back from what comes up, to the side he is on)
		var off: Vector2 = h.world - fell
		_go((Vector2(1, -1) if off.x - off.y >= 0.0 else Vector2(-1, 1)) + off.normalized() * 0.4 if absf(off.x - off.y) < 3.6 and u < 1.2 else Vector2.ZERO)
		if h.auto_dir == Vector2.ZERO and is_instance_valid(boss):
			h._turn((boss.world - h.world).normalized())
		await _frame()
		u += M.get_process_delta_time()
	await _snap("after")


var _shot := 0

func _frame() -> void:
	# (the thumb is off: where it last pointed must not go on aiming his blows)
	if h != null and is_instance_valid(h):
		h.touch_aim.clear()
	await M.get_tree().process_frame
	if M._arg("sounds") != "":
		_listen()
	if M._arg("frames") != "":
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_jpg("%s/f_%05d.jpg" % [M._arg("frames"), _shot], 0.95)
		_shot += 1


func _go(way: Vector2) -> void:
	h.auto_dir = Iso.to_screen(way.x, way.y).normalized() if way.length() > 0.01 else Vector2.ZERO


## Whether (`p`) will be struck within `soon` seconds by what it is at.
func _hot(p: Vector2, soon: float) -> bool:
	if boss.h2.act == null or boss.state != "act":
		return false
	var A: Dictionary = MW.ACTS[boss.h2.act["i"]]
	var rate := float(boss.h2.act.get("rate", 1.0))
	var t: float = boss.h2.act["t"]
	var m: Dictionary = boss.h2.act_peril()
	if m.is_empty():
		return false
	var r := preload("res://scripts/stoker.gd").in_frame(int(m["a"]), Vector2(m["x"], m["y"]), p) * F9.TILE3 / MW.WK
	var near := soon * rate
	match F9.move_of(A["id"]):
		"bite":
			return t < 0.68 and t > 0.66 - near and (Vector2(r.x - 74.0, r.y).length() < 48.0 or (r.x > 0.0 and r.x < 74.0 and absf(r.y) < 34.0))
		"claw":
			return t < 1.02 and t > 0.68 - near and r.length() < 122.0 and r.x > -6.0
		"lunge":
			return t < 0.92 and t > 0.7 - near and r.x > -14.0 and r.x < 245.0 and absf(r.y) < 34.0
		"cloud":
			return t < 2.2 and t > 0.95 - near * 1.6 and Vector2(r.x - 20.0, r.y).length() < 130.0
	return false


var _n := 0

func _play() -> void:
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	var p: Vector2 = h.world
	# (a player with his wits about him, not a machine: he sees it late as often as not)
	_n += 1
	# (gone into its cloud it cannot be struck: he goes out of it and stands off)
	if boss.h2.act != null and boss.state == "act" and str(MW.ACTS[boss.h2.act["i"]]["id"]) == "mistwolf:cloud" and float(boss.h2.act["t"]) > 0.3 and float(boss.h2.act["t"]) < 2.5 and posmod(_n / 200, 4) > 0:
		var off: Vector2 = p - boss.world
		if off.length() < 3.9:
			var best := off.normalized()
			for a in [0.0, 0.5, -0.5, 1.0, -1.0, 1.5, -1.5]:
				var w := off.normalized().rotated(a)
				var q := p + w * 1.6
				if M.map.walkable(floori(q.x), floori(q.y)):
					best = w
					break
			_go(best)
		else:
			h._turn(-off.normalized())
		return
	if _hot(p, 0.5 if posmod(_n / 80, 4) > 0 else 0.15):
		var best := Vector2.ZERO
		var best_d := INF
		for i in 16:
			var w := Vector2.from_angle(i * TAU / 16.0)
			for k in range(1, 10):
				var q := p + w * 0.3 * k
				if not M.map.walkable(floori(q.x), floori(q.y)):
					break
				if not _hot(q, 0.5):
					if 0.3 * k < best_d:
						best_d = 0.3 * k
						best = w
					break
		if best != Vector2.ZERO:
			_go(best)
			return
	# (he keeps below him on the screen, now on his one hand and now on the other, so that he is seen from before; whoever else stands at his elbow
	# he strikes in passing)
	var way := Vector2(1.0, 0.25).normalized() if posmod(_n / 330, 2) == 0 else Vector2(0.25, 1.0).normalized()
	# (gone to the glade's edge it is drawn back into the middle of it: he keeps on that side of it)
	if boss.world.distance_to(home) > 2.6:
		way = (home - boss.world).normalized()
	var spot: Vector2 = boss.world + way * 1.7
	if not M.map.walkable(floori(spot.x), floori(spot.y)):
		spot = boss.world + Vector2(1, 1).normalized() * 1.7
	if boss.waits:
		return
	h._turn((boss.world - p).normalized())
	if p.distance_to(spot) > 0.55 and not _hot(spot, 0.35):
		# (round him, not through him)
		var to: Vector2 = spot - p
		var off: Vector2 = p - boss.world
		if off.length() < 1.4 and off.dot(way) < 0.2:
			to = to.normalized() + off.normalized() * 0.9
		_go(to)
		h.auto_attack = p.distance_to(boss.world) < 2.0
		return
	h.auto_attack = true


## As a player that far on: no talent waiting, no button for one over the picture.
func _talented() -> void:
	var T = load("res://scripts/talents.gd")
	var more := true
	while more and T.spent(h.cls, h.talents) < T.points(M.loot.talent_level()):
		more = false
		for tl in T.tree(h.cls)["talents"]:
			if T.ported(h.cls, tl["id"]) and not h.talents.has(tl["id"]) and T.take_problem(h.cls, M.loot.talent_level(), h.talents, tl["id"]) == "":
				h.talents.append(tl["id"])
				h.talents_changed()
				more = true
				break


# --- a film of the whole of it -----------------------------------------------------------------------------------------------------------------

var _list_of: Array = []
var _clock := 0.0
const ITS := ["gust", "smoke_puff", "surge_wave", "atkBite", "slam"]


## What is heard this frame: {t, name, file, pitch, db, who}.
func _listen() -> void:
	# (by the film's own pictures: a blow that holds the game still holds no film)
	_clock = _shot / 30.0 if M._arg("frames") != "" else _clock + M.get_process_delta_time()
	var S = M.sfx
	var n: int = mini(S.heard.size(), S.VOICES)
	for i in n:
		var e: Array = S.heard[S.heard.size() - n + i]
		var p = S._voices[posmod(S._next - n + i, S.VOICES)]
		var name: String = e[0]
		_list_of.append({"t": snappedf(_clock, 0.01), "name": name, "file": e[1], "pitch": snappedf(p.pitch_scale, 0.01), "db": snappedf(p.volume_db, 0.1), "who": "the wolf" if name.begins_with("wolf_") or name.begins_with("wolfn_") or name in ITS else "the hero and the game"})
	S.heard.clear()
	# (and what the lake has no sound for yet: when it would be heard)
	var L = load("res://scripts/snow/wolf_lake.gd")
	for q in L.wished:
		_list_of.append({"t": snappedf(_clock, 0.01), "name": q, "file": "", "pitch": 1.0, "db": 0.0, "who": "the wolf", "missing": true})
	L.wished.clear()


## Last of all in each frame, after whatever the frame has laid over the picture.
class Bare extends Node:
	var of

	func _init() -> void:
		process_priority = 4096

	func _process(_dt: float) -> void:
		of._nothing_over()


func _film() -> void:
	if M._arg("barefilm") == "1":
		var b := Bare.new()
		b.of = self
		M.add_child(b)
	var cls: String = M._arg("cls") if M._arg("cls") != "" else "warrior"
	await _as(cls)
	if M._arg("music") == "1":
		# (drawn as the film is, or it were not the same run)
		RenderingServer.render_loop_enabled = DisplayServer.get_name() != "headless"
		for b in ["Effects", "Voices"]:
			AudioServer.set_bus_mute(AudioServer.get_bus_index(b), true)
	# (`--musicto=<wav>`: the music alone, of the same run: a bus of its own behind the music's, as check_crier_fight.gd has it)
	var rec: AudioEffectRecord = null
	if M._arg("musicto") != "":
		rec = AudioEffectRecord.new()
		AudioServer.add_bus(1)
		AudioServer.set_bus_name(1, "MusicTap")
		AudioServer.set_bus_send(AudioServer.get_bus_index("Music"), "MusicTap")
		AudioServer.add_bus_effect(1, rec)
	elif M._arg("music") != "1" and M._arg("frames") != "":
		AudioServer.set_bus_mute(AudioServer.get_bus_index("Music"), true)
	h.unhurt = true
	_alone()
	_taught()
	M._speech = null
	h.world = M._free_near(boss.world + Vector2(7.6, 2.4))
	h._place()
	h.face = (boss.world - h.world).normalized()
	await M._wait(3.2)
	M.sfx.heard.clear()
	print("WOLFFILM FROM %d" % Engine.get_process_frames())
	if rec != null:
		rec.set_recording_active(true)
	var w := 0.0
	while w < 20.0 and (boss.waits or boss.cine != null or (w < 7.0 and boss.world.distance_to(h.world) > 5.0)):
		h.unhurt = true
		if h.scene_on:
			h.auto_dir = Vector2.ZERO
		elif boss.cine == null:
			_go(boss.world - h.world)
		await _frame()
		w += M.get_process_delta_time()
	h.auto_dir = Vector2.ZERO
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.unhurt = false
	_hand = M._arg("hands") if M._arg("hands") != "" else "mid"
	_to_mid = _hand != "far"
	_plainly = true
	boss.h2.plan = ["snap", "ring", "snap", "leg", "snap", "howl", "ring", "snap", "leg", "snap"]
	# (`--share=0.55`: he has only so much of his life, for a film that is to last a minute; its half is the half of that)
	if M._arg("share") != "":
		boss.max_life *= float(M._arg("share"))
		boss.life = boss.max_life
	# (no drops over its end: held back for the film)
	boss.summoned = true
	boss.carries = []
	boss.xp = 0.0
	print("WOLFFILM THE FIGHT FROM %.1f s" % w)
	await _one(110.0, true)
	if rec != null:
		rec.set_recording_active(false)
		rec.get_recording().save_to_wav(M._arg("musicto"))
		print("WOLFFILM its music kept, the master's at %.2f dB" % AudioServer.get_bus_volume_db(0))
	if M._arg("sounds") != "":
		var f := FileAccess.open(M._arg("sounds"), FileAccess.WRITE)
		f.store_string("[\n" + ",\n".join(_list_of.map(func(q): return JSON.stringify(q))) + "\n]\n")
		f.close()


# --- the drawn page's moments, one by one -------------------------------------------------------------------------------------------------------

## Nothing over the picture: no life, no name, no button, no map, no number, no line.
func _nothing_over() -> void:
	load("res://scripts/hud.gd").filmed = true
	for c in [M._hud, M._mini, M._touch, M._speech]:
		if c != null and is_instance_valid(c) and "visible" in c:
			c.visible = false
	if not h.bar_off:
		h.bar_off = true
		h.queue_redraw()
	if M._monsters.fx != null:
		M._monsters.fx.floaters.clear()
	for m in M._monsters.list:
		if is_instance_valid(m):
			m._bar = 0.0
			if m._over != null and is_instance_valid(m._over):
				m._over.visible = false


## Till `until` says so, `most` seconds at most; each frame `keep`.
func _till(until: Callable, most := 6.0, keep := Callable()) -> bool:
	var u := 0.0
	# (nothing drawn but what is pictured)
	RenderingServer.render_loop_enabled = false
	while u < most:
		if keep.is_valid():
			keep.call()
		await M.get_tree().process_frame
		_nothing_over()
		u += M.get_process_delta_time()
		h.life = h.max_life
		h.mana = h.max_mana
		if until.call():
			return true
	return false


func _again(at: Vector2, deep := false) -> void:
	var W = boss.h2
	h.auto_attack = false
	h.auto_whirl = false
	h.auto_dir = Vector2.ZERO
	W._let_go(boss, h)
	W._shut()
	W.wave = W._wave_over()
	W.to("prowl", 999.0)
	W.now = "snap"
	W.plan = ["snap", "snap", "snap"]
	boss.life = boss.max_life * (0.45 if deep else 1.0)
	h.world = W.ground.home + at
	h._place()
	boss.world = W.ground.home + Vector2(-3.0, -3.0)
	await _till(func(): return false, 0.8)
	W.ground.deep = float(W.HIGH["deep"]) if deep else 1.0
	W.ground.cuts.clear()


## It `off` tiles before him, to his left up the picture (or `w`), its face to him.
func _before_him(off: float, w := Vector2(-0.7071, 0.7071)) -> void:
	boss.world = h.world + w * off
	boss.face = -w
	h._turn(w)


func _page() -> void:
	print("WOLFPAGE here at %.0f s" % (Time.get_ticks_msec() / 1000.0))
	await _as("warrior")
	h.unhurt = true
	_alone()
	var s = Arrival.of(boss)
	if s != null:
		s._end()
	boss.waits = false
	_taught()
	h.world = M._free_near(boss.world + Vector2(2.0, 2.0))
	h._place()
	boss.wake_up()
	await _till(func(): return false, 0.8)
	var W = boss.h2
	var G = W.ground
	boss.words = []
	var want: Array = Array(str(M._arg("pose")).split(",")) if M._arg("pose") != "" else ["walk", "lane", "wake", "snap", "tumble", "ring", "found", "howl", "wave", "lee", "leg", "deep", "trench", "sign_snap", "sign_leap", "sign_wave", "sign_leg", "end"]
	var mid := Vector2(0.9, -0.9)
	var off: float = W.UNDER["off"]
	print("WOLFPAGE begins, the glade's middle %s, its stones %s, the hero %s px high" % [G.home, G.stands_at, h._sprite.get_rect().size if h.get("_sprite") != null else "?"])
	for what in want:
		seed(5)
		match what:
			"walk", "lane":
				await _again(Vector2(2.2, -0.6))
				_before_him(4.6, Vector2(-0.94, 0.34))
				boss.face = Vector2(0.7071, -0.7071)
				W.turn = 1.0
				if what == "lane":
					await _till(func(): return false, 0.4, func():
						h._turn(Vector2(-0.94, 0.34))
						h.touch_aim.clear()
						h.auto_attack = true)
					h.auto_attack = false
					G.lane(h.world, h.world + Vector2(-0.94, 0.34) * 3.4, 0.7)
				await _till(func(): return false, 0.2, func(): boss.face = Vector2(0.7071, -0.7071))
			"glade":
				# (the whole glade as the phone shows it: its buttons and all)
				await _again(Vector2(4.4, 1.2))
				boss.world = G.home + Vector2(-3.4, -0.6)
				h._turn(Vector2(-0.94, 0.34))
				await _till(func(): return false, 1.6, func(): boss.face = Vector2(0.7071, -0.7071))
			"hall":
				# (his lake: the hall whole, he walking, far off)
				await _again(Vector2(3.9, 3.1))
				boss.world = G.home + Vector2(-3.6, 0.2)
				h._turn(Vector2(-0.9, -0.4))
				await _till(func(): return false, 2.2, func():
					boss.world = G.home + Vector2(-3.6, 0.2) + Vector2(0.7071, -0.7071) * (W.pt * 1.5 - 1.6)
					boss.face = Vector2(0.7071, -0.7071))
			"squall":
				# (the squall over him, his eyes in it, his prints on their way)
				await _again(Vector2(2.4, -1.4))
				boss.world = G.home + Vector2(-4.2, 2.6)
				boss.face = Vector2(0.7071, -0.7071)
				W.to("sink")
				await _till(func(): return W.pt > 0.34 or W.ph != "sink", 2.0)
				W.now = "snap"
				var o_: Vector2 = boss.world - h.world
				W.to("under", 1.7)
				W.hump_t = 0.0
				W.path = [o_.length(), o_.angle(), o_.length() - 1.2, o_.angle() + 0.10, 2.2]
				await _till(func(): return W.pt > 1.46 or W.ph != "under")
			"blown":
				# (a great blow of his, moment by moment; and the fog going by)
				await _again(Vector2(2.2, -0.6))
				_before_him(4.6, Vector2(-0.94, 0.34))
				G.struck(1, h.world + Vector2(-0.94, 0.34) * 1.2, 1.5)
				var u := 0.0
				var i := 0
				for T in [0.1, 0.2, 0.35, 0.55, 1.5, 3.6, 4.6]:
					while u < T:
						await M.get_tree().process_frame
						_nothing_over()
						u += M.get_process_delta_time()
					RenderingServer.render_loop_enabled = true
					await RenderingServer.frame_post_draw
					await _snap("blown%d" % i)
					i += 1
				continue
			"wake", "sign_snap", "sign_leg":
				await _again(mid)
				W.now = "leg" if what == "sign_leg" else "snap"
				boss.world = h.world + Vector2(-4.0, 4.6)
				W.to("under", 1.5)
				W.hump_t = 0.0
				W.path = [6.2, PI * 0.75 + 0.35, 6.2, PI * 0.75, off]
				await _till(func(): return W.pt > (1.12 if what == "wake" else 1.46) or W.ph != "under")
			"snap", "tumble", "leg":
				await _again(mid)
				_before_him(off)
				W.now = "leg" if what == "leg" else "snap"
				W.to("snap", 0.75)
				if what == "snap":
					await _till(func(): return W.pt > 0.2)
				elif what == "leg":
					await _till(func(): return W.ph == "haul" and W.pt > 1.0)
				else:
					await _till(func(): return W.pt > 0.12)
					h.auto_attack = true
					W._over(boss, h)
					await _till(func(): return W.ph == "tumble" and W.pt > 0.75)
			"ring", "found", "sign_leap":
				await _again(mid)
				W._ring_begins(boss, h)
				W.it_is = 2
				boss.world = W.eyes[2]["at"]
				if what == "ring":
					await _till(func(): return W.pt > 2.3 and fmod(W.pt - 0.84, 0.8) < 0.1)
				elif what == "found":
					await _till(func(): return W.pt > 2.0)
					h._turn((boss.world - h.world).normalized())
					h.auto_attack = true
					G.lane(h.world, W.eyes[2]["at"], 0.6)
					await _till(func(): return W.ph == "tumble" and W.pt > 0.55)
				else:
					await _till(func(): return W.ph == "leap" or W.pt > 3.97)
			"through", "sign_through", "again", "back":
				# (from half its life on: out of the wall, over him, into the wall; and back)
				await _again(mid, true)
				W._ring_begins(boss, h)
				W.it_is = 1
				boss.world = W.eyes[1]["at"]
				var when: Array = {"sign_through": ["ring", 3.9], "through": ["through", 0.36], "again": ["again", 0.46], "back": ["leap", 0.30]}[what]
				await _till(func(): return W.ph == when[0] and W.pt > when[1], 9.0)
			"bank", "bank_left":
				# (the lake's far bank, in a gust, down in his second half: the snow over the ice runs out in streaks)
				await _again(Vector2(8.6, -8.0) if what == "bank" else Vector2(-8.6, 8.0), true)
				G._gust_t = -0.1
				G._gust = 1.0
				await _till(func(): return false, 0.5)
				G._gust = 1.0
			"winded":
				await _again(Vector2(2.6, -1.8))
				_before_him(4.4, Vector2(-0.94, 0.34))
				boss.face = Vector2(1, 0)
				W.to("winded")
				await _till(func(): return W.pt > 0.62)
			"howl", "wave", "sign_wave", "lee", "wave_in", "wave_out":
				# (on his lake where he looks to the right, as on his page)
				var at := Vector2(1.6, 0.4) if not G.icy else Vector2(0.4, 3.2)
				if what == "lee":
					var least := INF
					for x in G.stands_at:
						for way in [Vector2(1, 0), Vector2(0, 1)]:
							var p: Vector2 = Vector2(x[0], x[1]) - G.home + way * 1.2
							if p.length() < least:
								least = p.length()
								at = p
				await _again(at)
				W._to_rock(boss, h)
				await _till(func(): return W.ph == "cry" and W.pt > (0.95 if what == "howl" else 0.99))
				if what != "howl":
					var on_ := func() -> float: return (h.world - (W.wave["from"] as Vector2)).dot(W.wave["way"]) - float(W.wave["s"]) if not W.wave.is_empty() else 99.0
					await _till(func(): return on_.call() < {"wave": 2.3, "sign_wave": 5.0, "lee": -0.5, "wave_in": 8.2, "wave_out": -8.6}[what])
			"deep", "trench":
				await _again(Vector2(2.2, -0.6), true)
				_before_him(4.3, Vector2(-0.94, 0.34))
				boss.face = Vector2(0.7071, -0.7071)
				W.turn = 1.0
				if what == "deep":
					await _till(func(): return false, 0.5, func(): boss.face = Vector2(0.7071, -0.7071))
				else:
					G.lane(h.world, h.world + Vector2(-4.5, 1.6), 1.0)
					W.to("under", 1.5)
					W.hump_t = 0.0
					W.path = [4.7, PI - 0.9, 4.0, PI, off]
					await _till(func(): return W.crossing and W.pt > 0.5, 2.5)
			"end":
				await _again(Vector2(2.4, 0.6))
				_before_him(3.4, Vector2(-0.94, 0.34))
				W.to("rise")
				await _till(func(): return W.ph == "prowl")
				W.turn = 1.0
				boss.life = 1.0
				W.to("tumble", 1.6)
				W.life_at = -1.0
				await _till(func(): return W.pt > 0.5)
				# (no drops over its end: held back for the pictures)
				boss.summoned = true
				boss.carries = []
				boss.xp = 0.0
				boss.hurt(1e9)
				print("WOLFPAGE dead: %s" % boss.dead)
				var i := 0
				var u := 0.0
				for T in [0.45, 0.65, 0.95, 1.9, 4.0, 4.75, 6.2, 7.4, 8.4, 9.2, 9.6] if W.ground.icy else [0.9, 1.7, 2.7, 3.6, 4.75, 6.5, 9.0]:
					RenderingServer.render_loop_enabled = false
					while u < T:
						await M.get_tree().process_frame
						u += M.get_process_delta_time()
						_nothing_over()
					RenderingServer.render_loop_enabled = true
					await RenderingServer.frame_post_draw
					await _snap("end%d" % i)
					i += 1
				continue
		RenderingServer.render_loop_enabled = true
		_nothing_over()
		if what == "glade":
			load("res://scripts/hud.gd").filmed = false
			for c in [M._hud, M._mini, M._touch]:
				if c != null and is_instance_valid(c) and "visible" in c:
					c.visible = true
			await M.get_tree().process_frame
		await RenderingServer.frame_post_draw
		if what != "glade":
			_nothing_over()
		await _snap(what)
		print("WOLFPAGE %s: %s %.2f; it %s, he %s; %d strips" % [what, W.ph, W.pt, (boss.world - G.home).snapped(Vector2(0.1, 0.1)), (h.world - G.home).snapped(Vector2(0.1, 0.1)), G._skirts.size()])
	print("WOLFPAGE done")


const SEEN := [0.5, 1.0, 1.85, 2.0, 2.2, 2.7, 3.5]


func _arrives() -> void:
	await _as("warrior")
	h.unhurt = true
	_alone()
	_taught()
	h.world = M._free_near(boss.world + Vector2(7.6, 2.4))
	h._place()
	await _till(func(): return false, 1.6)
	var i := 0
	var w := 0.0
	while w < 16.0 and i < SEEN.size() and is_instance_valid(boss):
		var s = Arrival.of(boss)
		var on_: bool = boss.cine != null and s != null
		h.unhurt = true
		if h.scene_on:
			h.auto_dir = Vector2.ZERO
		elif boss.cine == null:
			_go(boss.world - h.world)
		RenderingServer.render_loop_enabled = on_ and s.t >= float(SEEN[i]) - 0.07
		await M.get_tree().process_frame
		_nothing_over()
		w += M.get_process_delta_time()
		if on_ and s.t >= float(SEEN[i]):
			await _snap("arrive%d" % i)
			print("WOLFPAGE arrive%d: %.2f" % [i, s.t])
			i += 1
	RenderingServer.render_loop_enabled = true
	print("WOLFPAGE done")
