## THE CHAINED ONE'S NEW FIGHT, IN THE RUNNING GAME (`--only=chainedfight --chainedfight=1 --prisonanew=1 --bossintros=0 --shots=<dir> --phone=1266x585 --touch=1`):
##   `--what=poses`  each of his moves begun and pictured at the seconds POSES says (`--pose=<name>[,<name>]` only those), the hero where it says; `--free=0..2`
##   `--what=play`   a fight of `--secs=60`, the hero (`--cls=warrior`) played by `--hand=knows` (his film's), `good`, `careless` or `shy` (six tiles off, shooting); a line of
##                   numbers at its end (CHAINEDFIGHT DONE): how often each move was made and struck. `--seed=`, `--share=0.7` his life at the start, `--ahead=5`
##   `--sounds=<file>` what he is heard with, as a list
extends "res://scripts/check_chained_anew.gd"

const BF := preload("res://scripts/baked_figure.gd")
const CF := preload("res://scripts/chained_fight.gd")

## [name, act, how free, seconds of its own clock, where the hero stands from the post (tiles), where he does]
const SHOTS := [
	["stand", "", 0, [0.3], Vector2(2.6, 1.0), Vector2(1.0, 0.2)], ["lash", "lash", 0, [0.6, 0.88, 1.74], Vector2(4.2, 0.4), Vector2(1.2, 0.4)],
	["caught", "lash", 0, [1.2, 2.0], Vector2(6.6, 6.0), Vector2(2.3, 2.3)], ["sweep", "sweep", 0, [0.5, 0.9, 1.2, 1.5, 1.8, 2.1], Vector2(7.0, -2.0), Vector2(1.6, 0.4)],
	["charge", "charge", 0, [0.3, 0.6, 0.9, 1.4], Vector2(7.4, 1.4), Vector2(-2.4, 0.4)], ["round", "round", 0, [0.5, 0.95, 1.3, 1.7], Vector2(-3.0, 1.6), Vector2(2.4, 0.4)],
	["bound", "bound", 0, [0.6], Vector2(2.2, 1.6), Vector2(1.0, 0.2)], ["cage", "cage", 0, [1.0, 1.55, 1.85, 2.4], Vector2(4.6, 0.6), Vector2(2.0, 0.4)],
	["dark", "", 1, [1.0, 2.2, 3.4], Vector2(6.0, 1.0), Vector2(-1.0, 0.4)], ["tear", "tear", 1, [0.8, 1.45, 1.6, 1.9, 2.4], Vector2(6.0, 1.4), Vector2(1.6, 0.6)],
	["carry", "", 2, [0.4], Vector2(4.4, 0.6), Vector2(1.6, 0.6)], ["slam", "slam", 2, [0.02, 0.3, 0.5, 0.7, 0.84, 0.93, 1.02, 1.6], Vector2(5.6, 1.0), Vector2(1.4, 0.6)],
	["towed", "towed", 2, [0.6, 1.0, 1.4, 1.9], Vector2(5.0, 0.8), Vector2(1.4, 0.6)], ["sat", "sat", 2, [0.8], Vector2(3.6, 0.8), Vector2(1.4, 0.6)],
	["die", "die", 2, [0.6, 1.4, 2.1, 2.7, 3.2, 3.7, 4.8], Vector2(4.6, 1.8), Vector2(1.4, 0.6)],
]
var hits := 0
var falls := 0
var _shot := 0


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
	var cls: String = M._arg("cls") if M._arg("cls") != "" else "warrior"
	M.set_class(cls, true)
	var him: Dictionary = M.trial_run(cls, 3)
	if M._arg("ahead") != "":
		var far: Dictionary = M.trial_run(cls, int(M._arg("ahead")))
		for k in ["level", "attrs", "gear"]:
			him[k] = far[k]
	Save.restore_run(M, him)
	M.loot.derive()
	if M._arg("laying") != "":
		preload("res://scripts/new_floor.gd").on = true
		M.visit_keep = {"place": "floor3", "seed": 4242, "layout": M._arg("laying")}
	M.loot.furnace = "out"
	M.go_to("floor3", "down")
	await M._wait(1.2)
	h = M.hero
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			boss = m
	if boss == null or not (boss.h2 is CF):
		print("CHAINEDFIGHT WRONG: no boss of the new fight")
		return
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and not o.boss:
			M._monsters.take_off(o)
	if M.sight != null:
		M.sight.see_all()
	guide = preload("res://scripts/check_boss_intro.gd").new()
	guide.M = M
	guide.h = h
	print("CHAINEDFIGHT pit: middle %s, half %s, %d columns, %d baskets" % [boss.h2.mid, boss.h2.half, boss.h2.columns.size(), boss.h2.baskets.size()])
	if M._arg("what") == "hall":
		await _whole()
	elif M._arg("what") == "stills":
		await _stills()
	elif M._arg("what") == "play":
		await _go_at_it()
	else:
		await _shots()


func _ready_him() -> void:
	_taught()
	h.world = M._free_near(boss.world + Vector2(4.0, 1.0))
	h._place()
	boss.waits = false
	if boss.state == "sleep":
		boss.wake_up()
	# (his name and his line said and gone)
	var t := 0.0
	while t < 5.5:
		boss._cd = 9.0
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	boss._cd = 0.5
	boss.h2._away = 0.0


## (`--opens=hall`, for a film: two seconds of the hall whole, the hero coming in by the gate and he at his post; then the eye comes in to them)
func _opens() -> void:
	var B = boss.h2
	var from: Vector2 = B.mid
	for d in M.map.doors:
		if str(d["kind"]) == "bossgate":
			var g := Vector2(float(d["middle"]["x"]), float(d["middle"]["y"]))
			from = M._free_near(g + (B.mid - g).normalized() * 2.6)
	h.world = from
	h._place()
	boss.world = B.post + Vector2(1.4, -0.9)
	var t := 0.0
	# (six pictures not kept, the eye settling)
	var kept := -6
	while t < 3.2:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		boss._cd = 0.6
		B._away = 0.0
		if B.act == null:
			boss.world = B.post + Vector2(1.4, -0.9)
		var k := smoothstep(2.2, 3.2, t)
		var z := lerpf(0.7, 1.0, k)
		h._cam.zoom = Vector2(z, z)
		h.lean = (Iso.to_screen(B.mid.x, B.mid.y) + Vector2(0, -44) - h.position + Vector2(0, 24)) * (1.0 - k)
		var stop: Vector2 = B.post + (from - B.post).normalized() * 4.6
		guide._stick(Iso.to_screen(stop.x - h.world.x, stop.y - h.world.y).normalized() if h.world.distance_to(stop) > 0.3 else Vector2.ZERO)
		kept += 1
		if kept == 0:
			print("CHAINEDFIGHT FROM %d" % Engine.get_process_frames())
		if M._arg("frames") != "" and kept >= 0:
			M.get_viewport().get_texture().get_image().save_jpg("%s/f_%05d.jpg" % [M._arg("frames"), _shot], 0.95)
			_shot += 1
	h.lean = Vector2.ZERO
	h._cam.zoom = Vector2.ONE


## (`--what=stills`: his chain close by, and THE HAUL moment by moment, he seen from the side, nobody and nothing before him)
func _stills() -> void:
	h.unhurt = true
	await _ready_him()
	var B = boss.h2
	if M._touch != null:
		M._touch.set_process(false)
	for c in M.get_tree().root.find_children("*", "CanvasLayer", true, false):
		c.visible = false
	boss.carries = []
	boss.words = []
	h.visible = false
	M._touch.set("visible", false)
	M._touch.set("lock", null)
	var look := func(at: Vector2) -> void:
		h.world = at
		h._place()
	# (on the chain: slack, by the post; and drawn tight)
	for q in [["slack", Vector2(1.5, -1.0), Vector2(1, -1)], ["slack2", Vector2(1.9, 1.0), Vector2(1, 0)], ["taut", Vector2(3.2, -0.8), Vector2(1, -1)]]:
		boss.world = B.post + q[1]
		boss.state = "chase"
		B.act = null
		B.mode = "stand"
		for i in 90:
			boss._cd = 9.0
			B._away = 0.0
			boss.world = B.post + q[1]
			boss.face = (q[2] as Vector2).normalized()
			look.call(boss.world + (q[2] as Vector2).normalized() * 1.2)
			await M.get_tree().process_frame
		await _snap("chain_" + str(q[0]))
	# (the haul)
	B.post = B.mid + Vector2(-1.0, -8.0)
	B.fell = 0.0
	_free(2)
	B.form = 2
	boss.life = boss.max_life * 0.3
	var way := Vector2(1, -1).normalized()
	for q in [["coils", Vector2(1, -1), -1.75], ["coils2", Vector2(1, 0), -1.75], ["coils3", Vector2(0, -1), -1.9]]:
		var f := (q[1] as Vector2).normalized()
		boss.world = B.mid + Vector2(1.6, -1.2)
		B.act = null
		B.fx._p.resize(0)
		var at: Vector2 = boss.world + f * float(q[2]) + f.orthogonal() * 0.8
		B.fx._stone = Vector3(at.x, at.y, 13.0)
		for i in 100:
			boss._cd = 9.0
			boss.world = B.mid + Vector2(1.6, -1.2)
			boss.face = f
			look.call(boss.world + f * 1.4)
			await M.get_tree().process_frame
		await _snap("chain_" + str(q[0]))
	for take in [["slam", [0.02, 0.24, 0.5, 0.74, 0.86, 1.02, 1.5]], ["towed", [0.3, 0.6, 1.1, 1.5]]]:
		var me: Vector2 = B.mid - way * 1.4
		boss.world = me
		boss.face = way
		B.act = null
		h.world = me + way * 4.6
		h._place()
		B.fx._stone = Vector3(me.x - way.x * 2.25, me.y - way.y * 2.25, 13.0)
		B.fx._furrow = []
		for i in 24:
			boss._cd = 9.0
			boss.world = me
			boss.face = way
			await M.get_tree().process_frame
		B._start(boss, take[0], h)
		var t := 0.0
		for i in (take[1] as Array).size():
			while t < float(take[1][i]):
				h.world = me + way * 4.6
				h._place()
				await M.get_tree().process_frame
				t += M.get_process_delta_time()
			await _snap("%s_%d" % [take[0], i])
		while B.act != null:
			await M.get_tree().process_frame


## (`--what=hall`: the pit whole, the eye drawn back till it is all in, he in it; `--eye=0.62`, `--bare=1` without him)
func _whole() -> void:
	h.unhurt = true
	await _ready_him()
	var B = boss.h2
	boss.world = B.post + Vector2(1.6, 0.4)
	boss.face = Vector2(1, 0.2)
	h.world = B.post + Vector2(4.4, 0.6)
	h._place()
	h._turn(Vector2(-1, 0))
	await _hush(0.6)
	for c in M.get_tree().root.find_children("*", "CanvasLayer", true, false):
		c.visible = false
	M._touch.set("visible", false)
	boss.words = []
	boss.carries = []
	for i in 60:
		boss._cd = 9.0
		boss.world = B.post + Vector2(1.7, -1.0)
		boss.face = Vector2(1, 0)
		await M.get_tree().process_frame
	print("HALL mid %s half %s gate %s boss from %s" % [B.mid, B.half, B.gate(boss), boss.world])
	# (at its own size, view beside view: put together and drawn back to a phone's by the sheet that shows it)
	M._monsters.set_process(false)
	for gy in 3:
		for gx in 3:
			var on := Iso.to_screen(B.mid.x, B.mid.y) + Vector2((gx - 1) * 400.0, (gy - 1) * 190.0 - 20.0)
			for i in 14:
				h.lean = on - h.position + Vector2(0, 24)
				await M.get_tree().process_frame
			await _snap("hall_%d%d" % [gx, gy])
	await _snap("hall_last")


## (`--entrance=1` with `--bossintros=1`: walked in by the gate on his own feet, his entrance met first; check_chained_anew.gd _fight)
func _met() -> void:
	guide._fire_out()
	await M._wait(9.0)
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and not o.boss:
			M._monsters.take_off(o)
	if M.sight != null:
		M.sight.see_all()
	var way: Dictionary = guide._way_in(boss)
	h.world = way["from"]
	h._place()
	_taught()
	await M._wait(0.9)
	var tries := 0
	while not await guide._walk(way["to"], 12.0, func() -> bool: return guide._begun(way)) and tries < 6:
		tries += 1
	var w := 0.0
	var i := 0
	while (boss.waits or boss.state == "sleep") and w < 20.0:
		await M.get_tree().process_frame
		w += M.get_process_delta_time()
		if w > i * 0.5:
			i += 1
			await _snap("met_%02d" % i)
	print("CHAINEDFIGHT MET: his entrance over, %.1f s after the gate fell; %.1f tiles between them; he stands at %s, the post at %s; his picture %s" % [w, h.world.distance_to(boss.world), boss.world, boss.h2.post, boss.art.name])
	for k in 8:
		await _snap("after_%02d" % k)
		await M._wait(0.25)


## (`--plain=1`, for a film: no quest's line in the picture, at the top, on the left or over the flask)
func _plain() -> void:
	M.loot.msgs.clear()
	# (nor a ring of dots: of his words, of the aim, of the thumb)
	if is_instance_valid(boss):
		boss.set_meta("ws_scene", true)
	M._touch.visible = false
	if M._speech != null:
		M._speech.visible = false
	for c in M.get_tree().root.find_children("*", "", true, false) if Engine.get_process_frames() % 30 == 0 else []:
		if c is CanvasItem and c.get("t") is Object and c.get("t") == M._touch:
			c.visible = false
	if not M.guide.has_meta("plain"):
		var g := GDScript.new()
		g.source_code = "extends \"res://scripts/guide.gd\"\nfunc banner(_seen := true) -> Dictionary:\n\treturn {}\n"
		g.reload()
		var new = g.new()
		for q in M.guide.get_property_list():
			if int(q["usage"]) & PROPERTY_USAGE_SCRIPT_VARIABLE:
				new.set(q["name"], M.guide.get(q["name"]))
		new.set_meta("plain", true)
		M.guide = new


func _shots() -> void:
	h.unhurt = true
	await _ready_him()
	if M._touch != null:
		M._touch.set_process(false)
	if M._arg("ails") == "1":
		for a in ["burning", "poisoned", "chilled"]:
			h.world = boss.world + Vector2(2.6, 0.4)
			h._place()
			if a == "burning":
				boss.set_alight(1.0, 3.0)
			elif a == "poisoned":
				boss.chill_t = 0.0
				boss.poison_t = 3.0
				boss.poison_n = 3
			else:
				boss.chill_by(0.4)
			await _hush(0.6)
			await _snap("ail_" + a)
			boss.burn_t = 0.0
			boss.poison_t = 0.0
			boss.chill_t = 0.0
			await _hush(0.3)
		return
	var only: Array = Array(M._arg("pose").split(",", false))
	var B = boss.h2
	var p0: Vector2 = B.post
	for q in SHOTS:
		if not only.is_empty() and not only.has(q[0]):
			continue
		B.act = null
		boss.state = "chase"
		B.wound = 0.0
		B.dark = 0.0
		B.given = 0
		B.post = p0
		B.fell = -1.0 if int(q[2]) < 2 else 0.0
		_free(int(q[2]))
		B.form = int(q[2])
		boss.life = boss.max_life * [1.0, 0.6, 0.3][int(q[2])]
		boss.world = p0 + q[5]
		h.world = p0 + q[4]
		h._place()
		h.face = (boss.world - h.world).normalized()
		h._turn(h.face)
		boss.face = (h.world - boss.world).normalized()
		await _hush(0.5)
		if q[0] == "dark":
			B.dark = 20.0
			for b in B.baskets:
				b["lit"] = false
			# (the way he walked)
			B.trail = []
			for i in 16:
				B.trail.append([p0 + Vector2(1.4 + i * 0.3, 2.6 - 0.012 * i * i), B._clock - 1.6 + i * 0.1])
			B.trail.append(null)
		elif q[1] == "die":
			boss.life = 1.0
			boss.hurt(9999.0)
		elif q[1] != "":
			if q[1] == "bound":
				B.wound = 6.2
			B._start(boss, q[1], h)
			if q[1] == "sweep":
				B.act["s"] = 1.0
		var t := 0.0
		for i in (q[3] as Array).size():
			while t < float(q[3][i]):
				await M.get_tree().process_frame
				t += M.get_process_delta_time()
				if q[0] in ["stand", "carry"]:
					boss._cd = 9.0
			await _snap("%s_%d" % [q[0], i])
		if q[1] == "die":
			break
		await _hush(0.1)
	print("CHAINEDFIGHT poses done")


func _hush(secs: float) -> void:
	var t := 0.0
	while t < secs:
		boss._cd = 9.0
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	boss.h2._away = 0.0


func _go_at_it() -> void:
	h.unhurt = true
	var ears = null
	if M._arg("soundlog") != "":
		ears = preload("res://scripts/sfx_log.gd").put_on(M, func(): return Engine.get_process_frames())
		ears.boss = boss
	if M._arg("entrance") == "1":
		await _met()
	else:
		await _ready_him()
	_spend()
	var hand: String = M._arg("hand") if M._arg("hand") != "" else "knows"
	var B = boss.h2
	if M._arg("share") != "":
		boss.life = boss.max_life * float(M._arg("share"))
	if M._arg("sounds") != "":
		B.heard = []
	h.life = h.max_life
	h.barrier = h.max_barrier
	M.loot.potions = M.loot.POTIONS
	if M._arg("entrance") != "1":
		h.world = M._free_near(B.post + Vector2(7.6, 1.0))
		h._place()
	h.unhurt = false
	if M._arg("plain") == "1":
		_plain.call()
		M.get_tree().process_frame.connect(_plain)
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 60.0
	var t := 0.0
	var life0: float = boss.life
	var worst := 0.0
	var whole: float = h.max_life + h.max_barrier
	var last: float = h.life + h.barrier
	var flasks := 0
	var most := 0
	var blank := 0
	var late: int = BF.at_once
	if M._arg("opens") != "hall":
		print("CHAINEDFIGHT FROM %d: his life %d, the hero's %d and %d" % [Engine.get_process_frames(), boss.life, h.life, h.max_barrier])
	if M._arg("opens") == "hall":
		await _opens()
	while t < secs and is_instance_valid(boss) and not boss.dead:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		var now: float = h.life + h.barrier
		if now < last - 0.5:
			worst = maxf(worst, (last - now) / whole)
		last = now
		if h.life < h.max_life * 0.35 and M.loot.potions > 0 and h.alive:
			M.loot.drink()
			flasks += 1
			last = h.life + h.barrier
		var mem := 0
		for s in boss.art.sheets:
			if s != null:
				mem += s.get_width() * s.get_height()
		if mem > most + 1500000 and mem > 26000000:
			var what := {}
			for g in boss.art._groups:
				for i in boss.art._groups[g]:
					if boss.art.sheets[i] != null:
						var k: String = "%s:%s" % [g.get_slice(":", 0), boss.art._names.find_key(int(g.get_slice(":", 1)))]
						what[k] = snappedf(boss.art.sheets[i].get_width() * boss.art.sheets[i].get_height() / 1e6, 0.1)
			print("CHAINEDFIGHT   %.1f s, %s: %.1f MB held: %s" % [t, B.act["id"] if B.act != null else B.mode, mem / 1e6, what])
		most = maxi(most, mem)
		if boss._sprite.texture == null:
			blank += 1
		if not h.alive:
			falls += 1
			print("CHAINEDFIGHT   he fell at %.1f s" % t)
			break
		if M._arg("trace") == "1" and Engine.get_process_frames() % 30 == 0:
			print("CHAINEDFIGHT   %.1f s: he %s %s, %.1f off; the post gave %d, wound %.1f, dark %.1f, away %.1f; lives %d, %d" % [t, B.act["id"] if B.act != null else B.mode, boss._list, h.world.distance_to(boss.world), B.given, B.wound, B.dark, B._away, boss.life, h.life])
		if M._arg("frames") != "":
			M.get_viewport().get_texture().get_image().save_jpg("%s/f_%05d.jpg" % [M._arg("frames"), _shot], 0.95)
			_shot += 1
		_steer = Vector2.ZERO
		_hand(hand, M.get_process_delta_time())
		guide._stick(_steer)
	guide._stick(Vector2.ZERO)
	h.auto_attack = false
	h.auto_whirl = false
	print("CHAINEDFIGHT DONE %s %s: %.1f s, %s; his life %d of %d; the hero %s, worst blow %.0f%%, flasks %d; %.1f MB of his pictures held at most, %d waited for, %d frames without one; used %s; struck %s" % [h.cls, hand, t, "HE IS DEAD" if boss.dead else ("FELL" if not h.alive else "time"), boss.life, life0, "alive" if h.alive else "dead", worst * 100.0, flasks, most / 1e6, BF.at_once - late, blank, JSON.stringify(B.used), JSON.stringify(B.struck)])
	if boss.dead:
		t = 0.0
		while t < 7.4:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			# (what he leaves is held back, and the hero goes round behind him: his end is what is looked at)
			for d in M.loot._drops:
				d["node"].visible = false
			if M._arg("plain") == "1":
				M.loot._drops.clear()
			var by: Vector2 = boss.world + Vector2(0.6, -2.8) - h.world
			guide._stick(Iso.to_screen(by.x, by.y).normalized() if by.length() > 0.5 and t < 4.0 else Vector2.ZERO)
			if M._arg("frames") != "":
				M.get_viewport().get_texture().get_image().save_jpg("%s/f_%05d.jpg" % [M._arg("frames"), _shot], 0.95)
				_shot += 1
	if ears != null:
		ears.write(M._arg("soundlog"))
		print("CHAINEDFIGHT SOUNDS %d written" % ears.log.size())
	if M._arg("sounds") != "":
		var f := FileAccess.open(M._arg("sounds"), FileAccess.WRITE)
		f.store_string(JSON.stringify(B.heard))
		f.close()


## (his talent points spent, as a player's that far on: check_chained_anew.gd _fight)
func _spend() -> void:
	for g in 40:
		var free := ""
		for tl in Talents.tree(h.cls)["talents"]:
			if free == "" and Talents.ported(h.cls, tl["id"]) and not h.talents.has(tl["id"]) and Talents.take_problem(h.cls, M.loot.talent_level(), h.talents, tl["id"]) == "":
				free = tl["id"]
		if free == "" or Talents.spent(h.cls, h.talents) >= Talents.points(M.loot.talent_level()):
			break
		h.talents.append(free)
	h.talents_changed()


var _warn: Array = []
var _clk := 0.0
var _swipe_at := -9.0


## A pair of hands. Each reads what he shows REACT after it shows.
func _hand(hand: String, dt: float) -> void:
	_clk += dt
	h.auto_attack = false
	h.auto_whirl = false
	var B = boss.h2
	for d in (B.dangers(boss) if hand != "beats" else []):
		d["born"] = _clk
		d["strike"] = _clk + float(d["len"])
		d["until"] = _clk + float(d["until_in"])
		d["act"] = B.act
		# (a middling hand is not a machine: quick at one, late at the next)
		d["react"] = 0.25 if hand == "knows" else randf_range(0.28, 0.72)
		_warn.append(d)
	_warn = _warn.filter(func(d): return _clk < float(d["until"]))
	var p: Vector2 = h.world
	var to: Vector2 = boss.world - p
	var far := to.length()
	h._turn(to.normalized())
	var ranged: bool = not h.cls in ["warrior", "brawler", "necromancer", "assassin", "gladiator", "cleric"]
	if hand in ["knows", "good", "shy"]:
		for d in _warn:
			if hand == "knows" and d["act"] != null and str(d["act"]["id"]) == "sweep":
				continue
			if _clk < float(d["born"]) + float(d["react"]) or not _inside(d, p):
				continue
			var way := _out_of(d, p)
			var left: float = float(d["strike"]) - _clk
			# (out of it on foot if there is time; else over it)
			if way["dist"] / 4.6 > left - 0.05 and left < 0.24 and _clk - _swipe_at > 1.0:
				_swipe_at = _clk
				h.auto_lunge = p + (way["way"] as Vector2) * 3.4
			if way["dist"] < 6.0:
				_go(way["way"])
				return
	var act = B.act
	var id := str(act["id"]) if act != null else ""
	var reach := 1.5 if not ranged else 4.6
	if hand == "beats":
		_beat(B, id, p, to, far)
		return
	if hand == "shy":
		if B.between(p, boss.world, 0.7) != null:
			_go(to.orthogonal())
		elif far < 5.6:
			_go(_away(p))
		elif far > 7.0:
			_go(to)
		h.auto_attack = true
		return
	if hand == "knows":
		_knowing(B, id, p, to, far, reach)
		return
	if far > reach:
		_go(to)
	h.auto_attack = far <= reach + 0.4
	h.auto_whirl = h.auto_attack and (not h.cls in ["necromancer", "assassin", "gladiator", "cleric", "spellslinger", "cannoneer"] or Engine.get_process_frames() % 120 < 24)


## THE CIRCLE AND THE SWEEP (`--hand=beats`): the run baited from a step outside; the sweep swiped over; the sweep caught on a column; the sweep that catches him.
const BEATS := [["charge", 0], ["sweep", 0], ["charge", 0], ["sweep", 1], ["sweep", 2]]
var _n := 0
var _since := 0.0
var _set := false
var _col = null


func _beat(B, id: String, p: Vector2, to: Vector2, far: float) -> void:
	for k in B.cds.size():
		B.cds[k] = 9.0
	boss.life = maxf(boss.life, boss.max_life * 0.7)
	if _n >= BEATS.size():
		if id == "":
			boss._cd = 9.0
		if far > 1.5:
			_go(to)
		else:
			h.auto_attack = true
		return
	var b: Array = BEATS[_n]
	if not _set:
		# (to his mark, he walking his circle the while)
		boss._cd = 9.0
		var a: float = [-0.42, -0.36, -1.15, -0.7, -0.4][_n]
		var spot: Vector2 = B.post + Vector2.from_angle(a) * (B.reach() + 1.1)
		if int(b[1]) == 1:
			var best = null
			for c in B.columns:
				if int(c["hp"]) > 0 and (best == null or p.distance_to(c["at"]) < p.distance_to(best["at"])):
					best = c
			_col = best
			spot = best["at"] + (best["at"] - B.post).normalized() * 1.5
		if p.distance_to(spot) > (0.3 if int(b[1]) != 1 else 0.5):
			_go(spot - p)
		elif id == "":
			_set = true
			B._start(boss, b[0], h)
		return
	if id in ["sweep", "charge"]:
		if id == "sweep" and int(b[1]) == 1:
			var spot: Vector2 = _col["at"] + (_col["at"] - boss.world).normalized() * 1.4
			if p.distance_to(spot) > 0.15:
				_go(spot - p)
		if id == "sweep" and int(b[1]) == 0 and B.act.has("now"):
			var gap: float = float(B.act["s"]) * wrapf((p - boss.world).angle() - float(B.act["now"]), -PI, PI)
			if gap > 0.0 and gap < 0.55 and _clk - _swipe_at > 2.0:
				_swipe_at = _clk
				h.auto_lunge = p - Vector2.from_angle(float(B.act["now"])).orthogonal() * float(B.act["s"]) * 3.0
		return
	# (what it left him open for)
	_since += M.get_process_delta_time()
	if id == "":
		boss._cd = 9.0
	if _since > [2.4, 1.2, 2.4, 1.9, 0.9][_n] and id in ["", "lash"]:
		_n += 1
		_since = 0.0
		_set = false
		return
	if int(b[1]) == 2:
		return
	if far > 1.5:
		_go(to)
	else:
		h.auto_attack = true


func _inside(d: Dictionary, p: Vector2) -> bool:
	return bool(d["fn"].call(p)) if d["shape"] == "fn" else p.distance_to(d["c"]) <= float(d["r"])


func _out_of(d: Dictionary, p: Vector2) -> Dictionary:
	var best := {"way": (p - boss.world).normalized(), "dist": 9.0}
	for i in 16:
		var w := Vector2.from_angle(i * TAU / 16.0)
		for k in range(1, 26):
			var q := p + w * 0.25 * k
			if not h._clear(q.x, q.y):
				break
			if not _inside(d, q):
				if 0.25 * k + 0.2 < float(best["dist"]):
					best = {"way": w, "dist": 0.25 * k + 0.2}
				break
	return best


## ONE WHO KNOWS HIM (his film): baits the run from a step outside the circle, goes round the post now and then, stands off his nose, hits him while he is open.
func _behind(B, at: Vector2) -> bool:
	for c in B.columns:
		var d: Vector2 = c["at"] - at
		if int(c["hp"]) > 0 and absf(d.x - d.y) < 1.5 and d.x + d.y > 0.0 and d.x + d.y < 5.5:
			return true
	return false


func _knowing(B, id: String, p: Vector2, to: Vector2, far: float, reach: float) -> void:
	var open: bool = id in CF.OPEN or (id == "slam" and float(B.act["t"]) > 1.05) or (id == "maul" and float(B.act["t"]) > 0.5) or (id == "lash" and float(B.act["t"]) > 1.8)
	if id == "sweep":
		# (over it as it comes)
		if B.act.has("now"):
			var gap: float = float(B.act["s"]) * wrapf((p - boss.world).angle() - float(B.act["now"]), -PI, PI)
			if gap > 0.0 and gap < 0.55 and _clk - _swipe_at > 2.0:
				_swipe_at = _clk
				h.auto_lunge = p - Vector2.from_angle(float(B.act["now"])).orthogonal() * float(B.act["s"]) * 3.0
		return
	if B.dark > 0.0 and B.dark < 11.0 and B.form == 1 and not open:
		# (a blow on a dead basket, and there is light)
		var b = null
		for q in B.baskets:
			if b == null or p.distance_to(q["at"]) < p.distance_to(b["at"]):
				b = q
		if p.distance_to(b["at"]) > 1.1:
			_go(b["at"] - p)
		else:
			h._turn((b["at"] - p).normalized())
			h.auto_attack = true
		return
	if B.form == 0 and id == "" and _clk > 7.0 and int(B.used.get("sweep", 0)) == 0 and int(B.used.get("charge", 0)) > 0:
		# (too long outside, once)
		var out: Vector2 = B.post + Vector2.from_angle(-0.42) * (B.reach() + 1.1)
		if p.distance_to(out) > 0.35:
			_go(out - p)
		return
	if B.dark > 0.0 and B.form == 1:
		# (he leaps where the trail ends: beside him then, and at him; else off a little and still)
		if open or far < 1.9:
			if far > reach:
				_go(to)
			else:
				h.auto_attack = true
		elif far < 2.6 and _clk - _swipe_at > 2.2:
			_swipe_at = _clk
			h.auto_lunge = p + to.orthogonal().normalized() * 4.0
		elif far > 6.0:
			_go(to)
		elif far > 2.7 and int(_clk) % 5 < 3:
			# (goes across before him: the way he then follows)
			_go(to.orthogonal())
		return
	if id == "" and B.form < 2 and B.cds[CF.index("charge")] < 0.4 and not open:
		# (a step outside the circle, before him)
		var spot: Vector2 = B.post + (Vector2(1.0, -0.25) if (p - B.post).dot(Vector2(1, -1)) >= -0.6 else Vector2(-0.25, 1.0)).normalized() * (B.reach() + 0.9)
		if p.distance_to(spot) > 0.4:
			_go(spot - p)
		return
	if id in ["charge", "sweep", "round", "cage", "tear"] and not open:
		return
	# (at his side as the picture sees it, right or left, that nothing of him is behind the hero's back)
	var right := Vector2(1, -1).normalized()
	var side: Vector2 = right * (1.0 if (p - boss.world).dot(right) >= -0.2 else -1.0)
	var spot: Vector2 = boss.world + side * (2.3 if id in ["slam", "towed"] and not open else reach * 0.85) + Vector2(-0.12, -0.12)
	# (behind a column nothing is seen: out from it, and he comes after)
	if (_behind(B, boss.world) or _behind(B, p)) and not open:
		var on: float = 1.0 if (p - B.post).dot(right) >= -0.6 else -1.0
		var out: Vector2 = B.post + right * on * 3.3 + Vector2(0.2, 0.2)
		if p.distance_to(out) > 0.4:
			_go(out - p)
			return
	if p.distance_to(spot) > 0.45 and not (far <= reach + 0.2 and absf((p - boss.world).normalized().dot(right)) > 0.72):
		_go(spot - p)
		return
	h.auto_attack = far <= reach + 0.4
