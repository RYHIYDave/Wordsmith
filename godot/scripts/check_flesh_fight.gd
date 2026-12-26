## THE FLESHMANCER'S NEW FIGHT, IN THE RUNNING GAME (`--only=fleshfight --fleshanew=1 --fleshfight=1 --prisonanew=1 --shots=<dir>`): floor 5, his hall.
##   `--what=poses`   each of his moves begun and pictured as it goes, the hero beside him (`--pose=arm,slap`: only those)
##   `--what=sides`   his bodies from the eight sides, in the game (`--burn=1`: burning, poisoned, chilled)
##   `--what=fight`   a real fight, both lives real: `--cls=`, `--hands=mid|none|film`, `--seed=`, `--secs=`, `--from=2` (begins with that act), `--ails=1`
##                    Prints FLESHFIGHT lines and what he did. For a film `--frames=<dir>` keeps every picture; the sound from --write-movie
##   `--what=heart`   his last act and his end, a picture every tenth of a second, nothing written over it (`--pose=gives,swims,stuck,beat,bite,end`: only those)
##   `--what=deadly`  six heroes one after another, `--n=2` fights each, `--hands=`: DEADLY lines (run it with --headless)
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Save := preload("res://scripts/save.gd")
const FF := preload("res://scripts/flesh_fight.gd")
const Rules := preload("res://scripts/flesh_fight_rules.gd")

var M
var h
var boss
var dir := ""
var _shot := 0
## (the picture at which he wakes: every sound's time is counted from it)
var _woke := 0
var _n := 0
var _stood := false
var rng := RandomNumberGenerator.new()
## (`--soundlog=<json>`: every sound of the fight written down: sfx_log.gd)
var _heard_all = null


func run(main, _hero, d: String) -> void:
	M = main
	dir = d
	var s := int(M._arg("seed")) if M._arg("seed") != "" else 7
	seed(s)
	rng.seed = s
	if M._arg("what") == "deadly":
		await _deadly()
		return
	await _floor(M._arg("cls") if M._arg("cls") != "" else "warrior")
	if boss == null:
		print("FLESHFIGHT WRONG: no boss")
		return
	match M._arg("what"):
		"sides":
			await _sides()
		"hall":
			await _hall()
		"beside":
			await _beside()
		"hands":
			await _hands()
		"heart":
			await _heart()
		"fight":
			var r: Dictionary = await _fight(M._arg("hands") if M._arg("hands") != "" else "mid")
			print("FLESHFIGHT %s" % [r])
		_:
			await _poses()


func _floor(cls: String) -> void:
	M.set_class(cls, true)
	if M._arg("fair") != "":
		# (`--fair=5`: AS HE COMES THROUGH THE PORTAL at that level: check_portal_fair.gd's own hero)
		var n := int(M._arg("fair"))
		var r: Dictionary = M.trial_run(cls, n)
		r["front"] = [["fire"], [], []] if n < 6 else [["fire"], ["power"], []]
		r["oneLife"] = true
		r["asked"] = true
		Save.restore_run(M, r)
		M.portal = {"level": n, "card": "lair", "deck": M.PortalRun.in_deck(), "last": "lair"}
		M.loot.taught = true
		M.loot.points = 0
		M._build(M.home_place(), "start")
		M._arrived()
		await M._wait(0.3)
		M.go_warp("floor5")
	else:
		Save.restore_run(M, M.trial_run(cls, 5))
		M.loot.derive()
		M.go_to("floor5", "down")
	await M._wait(0.6)
	h = M.hero
	boss = null
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			boss = m
	if boss == null:
		return
	if _film():
		# (the plain Fleshmancer: no words of his own)
		boss.words = []
		boss.half = []
		boss.carries = []
		boss.title = "Fleshmancer"
	for m in M._monsters.list.duplicate():
		if m != boss and is_instance_valid(m):
			M._monsters.list.erase(m)
			m.queue_free()
	if M._touch != null:
		M._touch.set_process(false)
	M.loot.taught = true
	M.loot.meld_taught = true
	M.loot.points = 0
	h.walked = 9999.0


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


## He awake at the middle of his hall, doing nothing of himself.
func _still(act := 1) -> void:
	h.unhurt = true
	boss.waits = false
	if boss.state == "sleep":
		boss.wake_up()
	M._speech = null
	var mid := Vector2.ZERO
	for r in M.map.rooms:
		if r["kind"] == "boss":
			mid = Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0)
	boss.world = M._free_near(mid)
	h.world = boss.world + Vector2(2.6, 0.4)
	h._place()
	await _calm(0.3)
	var ai = boss.h2
	if act >= 2 and ai.phase < 2:
		ai._do(boss, "puts")
		await _until_done()
	if act >= 3 and ai.phase < 3:
		ai._do(boss, "gives")
		await _until_done()


func _until_done() -> void:
	var t := 0.0
	while boss.h2.act != null and t < 6.0:
		boss.waits = false
		h.life = h.max_life
		boss.h2.great = {"rib": 99.0, "takes": 99.0, "body": 99.0, "ring": 99.0, "shakes": 99.0, "beat": 99.0, "bite": 99.0}
		boss._cd = 99.0
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func _calm(secs: float) -> void:
	var t := 0.0
	while t < secs:
		boss._cd = 99.0
		boss.waits = false
		h.life = h.max_life
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


const POSES := [
	["arm", 1, [0.3, 0.6, 0.78, 0.86, 0.95, 1.4]], ["body", 1, [0.35, 0.8, 1.15, 1.36, 1.5, 1.8]], ["onback", 1, [1.2, 1.5, 2.0]], ["rib", 1, [0.45, 0.85, 1.02, 1.12, 1.5]], ["call", 1, [0.6, 0.95, 1.05]],
	["takes", 1, [0.3, 0.9, 1.7, 2.25]], ["reel", 1, [0.4, 1.0]], ["puts", 1, [0.5, 1.0, 1.4, 1.55, 2.0, 2.8]], ["slap", 2, [0.4, 0.7, 0.88, 0.94, 1.3]], ["falls", 2, [0.3, 0.6, 1.2]], ["ring", 2, [0.7, 2.2, 5.0, 7.5]], ["cut", 2, [0.3, 0.6]],
	["shakes", 2, [0.4, 0.75, 0.95, 2.2, 2.9]], ["crush", 2, [0.92, 1.0, 1.6]], ["gives", 2, [0.3, 0.8, 1.6, 1.9, 2.4, 3.1]], ["swims", 3, [0.5, 1.0, 1.25, 1.5, 1.8, 2.2]], ["stuck", 3, [1.1, 1.5, 2.4]], ["beat", 3, [1.6, 1.95, 2.2, 2.5, 2.8, 3.4]], ["bite", 3, [1.6, 2.0, 2.3, 3.0, 4.0]],
]


func _poses() -> void:
	var only: String = M._arg("pose")
	# (his name off the screen first)
	h.unhurt = true
	boss.waits = false
	await _calm(5.0 if M._arg("quick") == "" else 0.2)
	for q in POSES:
		if only != "" and not str(q[0]) in only.split(","):
			continue
		if boss.h2.phase > int(q[1]):
			continue
		await _still(int(q[1]))
		await _pose(str(q[0]), q[2])
	if only != "" and not "die" in only.split(","):
		return
	boss.h2.phase = maxi(boss.h2.phase, 1)
	if boss.h2.under:
		boss.world = boss.h2.hall + Vector2(1.6, 1.6)
	h.world = boss.world + Vector2(2.8, -1.4)
	h._place()
	await _calm(0.4)
	boss.life = 1.0
	boss.h2.act = null
	boss._die()
	var t := 0.0
	for T in [0.3, 0.8, 1.5, 2.2, 3.0, 4.2]:
		while t < T:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		await _snap("die_%d" % roundi(T * 100))


func _pose(name: String, at: Array) -> void:
	var ai = boss.h2
	var home: Vector2 = boss.world
	h.world = home + Vector2(2.3, 0.5)
	h._place()
	boss.face = (h.world - boss.world).normalized()
	ai.away_to = Vector2.INF
	match name:
		"body", "onback":
			ai.great["body"] = 0.0
			h.world = home + Vector2(3.4, 1.2)
			ai._hop(boss, h)
			if ai.act != null and name == "onback":
				h.world = ai.act["b"]["at"] + Vector2(1.1, 0.3)
			elif ai.act != null:
				h.world = ai.act["b"]["at"] + Vector2(3.4, -0.6)
		"takes":
			ai.fat = 0.4
			var b: Dictionary = {}
			for q in ai.bodies:
				if b.is_empty() or absf(q["at"].distance_to(boss.world) - 4.0) < absf(b["at"].distance_to(boss.world) - 4.0):
					b = q
			ai._do(boss, "takes", {"b": b})
			h.world = home + Vector2(-1.5, 2.2)
		"rib":
			h.world = home + Vector2(5.4, 0.6)
			ai._do(boss, "rib")
		"call":
			for r in ai.ribs:
				ai._do(boss, "call", {"at": r.get("at", h.world)})
				break
		"slap":
			ai._do(boss, "slap", {"s": 1})
		"ring":
			ai._do(boss, "calls")
			h.world = home + Vector2(2.4, 1.4)
		"cut":
			ai._open_ring(2)
		"crush":
			ai._do(boss, "slap", {"s": -1})
		"swims", "stuck", "beat", "bite":
			ai.act = null
			ai.under = true
			ai.row = 0 if name in ["swims", "stuck"] else 1
			for k in ["beat", "bite"]:
				ai.great[k] = 0.0 if k == name else 99.0
			ai.bite = {}
			var best := 0.0
			h.world = ai.hall + Vector2(2.6, 1.2)
			if name == "stuck":
				for k in 200:
					var p: Vector2 = ai.hall + Vector2.from_angle(TAU * k / 200.0) * 5.4
					if ai._open(p, 0.5) and ai.fx.on_cord(p)["d"] > best:
						best = ai.fx.on_cord(p)["d"]
						h.world = p
				print("FLESHFIGHT the widest bare stone is %.2f tiles from a cord" % best)
			boss._cd = 0.0
		_:
			ai._do(boss, name)
	h._place()
	var t := 0.0
	for i in at.size():
		while t < float(at[i]):
			h.life = h.max_life
			boss.waits = false
			if name == "crush" and ai.hand_ != null and ai.act != null:
				ai.hand_.world = ai._hand_at(boss, -1, false)
			if boss.h2.act == null and name != "beat" and name != "bite" and name != "swims" and name != "stuck":
				boss._cd = 99.0
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		await _snap("%s_%d" % [name, i])
	await _until_done()


## HIS LAST ACT, looked at: each of its moments begun and pictured ten times a second, the hero beside it, no buttons, bars or map.
func _heart() -> void:
	var bare := func() -> void:
		for n in M.get_children():
			if n is CanvasLayer:
				n.visible = false
	RenderingServer.frame_pre_draw.connect(bare)
	h.unhurt = true
	h.bar_off = true
	boss.waits = false
	await _calm(5.0)
	await _still(2)
	# (none of his dead about: only he, the hero and the hall)
	_alone()
	var ai = boss.h2
	var only: String = M._arg("pose")
	boss.world = M._free_near(ai.hall + Vector2(2.2, 1.0))
	h.world = boss.world + Vector2(-0.4, 3.2)
	h._place()
	await _calm(0.6)
	ai._do(boss, "gives")
	await _roll("gives", 3.2 if only == "" or "gives" in only.split(",") else 0.0)
	await _until_done()
	print("HEART bare stone")
	var best := 0.0
	var bare_at := Vector2.ZERO
	for x in range(-32, 33):
		for y in range(-32, 33):
			var p: Vector2 = ai.hall + Vector2(x, y) * 0.25
			if p.distance_to(ai.hall) < 8.0 and ai._open(p, 0.4):
				var d: float = ai.fx.on_cord(p)["d"]
				if d > best:
					best = d
					bare_at = p
	print("HEART the widest bare stone within eight tiles: %.2f tiles from a vessel, at %s" % [best, bare_at - ai.hall])
	for q in [["swims", 3.4, Vector2(2.9, 1.5)], ["stuck", 4.2, bare_at - ai.hall], ["beat", 6.4, Vector2(3.4, 1.2)], ["bite", 8.0, Vector2(2.0, 2.6)], ["bite2", 2.6, Vector2(-1.5, 2.8)]]:
		if only != "" and not str(q[0]) in only.split(","):
			continue
		await _until_done()
		ai.act = null
		ai.under = true
		ai.swim = {}
		ai.bite = {}
		ai.beats = {}
		ai.row = 0 if q[0] in ["swims", "stuck"] else 1
		for k in ["beat", "bite"]:
			ai.great[k] = 0.0 if str(q[0]).begins_with(k) else 99.0
		h.world = M._free_near(ai.hall + q[2])
		h._place()
		boss._cd = 0.0
		await _roll(q[0], q[1])
	if only != "" and not "end" in only.split(","):
		RenderingServer.frame_pre_draw.disconnect(bare)
		return
	await _until_done()
	ai.act = null
	ai.beats = {}
	ai.bite = {}
	ai.under = false
	boss.world = ai.fx.on_cord(ai.hall + Vector2(2.9, 0.4))["at"]
	h.world = M._free_near(boss.world + Vector2(0.4, 3.0))
	h._place()
	for k in 12:
		boss._cd = 99.0
		await M.get_tree().process_frame
	h.world = M._free_near(boss.world + Vector2(-1.3, 1.9))
	h._place()
	h._turn((boss.world - h.world).normalized())
	boss.life = 1.0
	boss._die()
	await _roll("end", 9.6)
	RenderingServer.frame_pre_draw.disconnect(bare)


func _alone() -> void:
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and o != boss and o.kind == "skeleton":
			boss.h2.gone(o)


func _roll(name: String, secs: float) -> void:
	_alone()
	var t := 0.0
	var i := 0
	while t < secs:
		h.life = h.max_life
		boss.waits = false
		if h.world.distance_to(boss.world) > 0.4 and i % 10 == 0:
			h._turn((boss.world - h.world).normalized())
		if i % 3 == 0:
			await _snap("%s_%03d" % [name, i / 3])
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		i += 1


func _sides() -> void:
	for act in [1, 2]:
		await _still(act)
		var home: Vector2 = boss.world
		for k in 8:
			var f := Vector2.from_angle(k * PI / 4.0)
			boss.world = home
			boss.face = f
			h.world = home + f * (1.9 if act == 1 else 2.4)
			h._place()
			if M._arg("burn") != "":
				boss.burn_t = 5.0 if k % 3 == 0 else 0.0
				boss.poison_t = 5.0 if k % 3 == 1 else 0.0
				boss.chill_t = 5.0 if k % 3 == 2 else 0.0
			boss.h2.away_to = Vector2.INF
			await _calm(0.35)
			await _snap("side%d_%d" % [act, k])
	print("FLESHFIGHT SIDES done")


## HIS HALL WITH NOBODY IN IT: its cells written out, and pictures of it from its middle and toward its four corners (`--act=3`: as it is in the last act).
func _hall() -> void:
	var R: Dictionary = {}
	for r in M.map.rooms:
		if r["kind"] == "boss":
			R = r
	var x0 := int(R["x"])
	var y0 := int(R["y"])
	print("HALL %s" % [R])
	for y in range(y0 - 2, y0 + int(R["h"]) + 2):
		var row := ""
		for x in range(x0 - 2, x0 + int(R["w"]) + 2):
			var w: bool = M.map.walkable(x, y)
			row += ("." if M._monsters.clear(x + 0.5, y + 0.5, 0.4) else "o") if w else "#"
		print("HALL %3d %s" % [y, row])
	if M.prison_anew != null:
		print("LAMPS %s" % [M.prison_anew.head["lamps"].filter(func(l): return Rect2(x0 - 3, y0 - 3, float(R["w"]) + 6, float(R["h"]) + 6).has_point(Vector2(l[0], l[1])))])
		print("HEAD %s" % [M.prison_anew.head.keys()])
	h.unhurt = true
	# (the hall is laid while he waits in his place; then he is out of the picture)
	h.world = M._free_near(Vector2(x0 + float(R["w"]) / 2.0, y0 + float(R["h"]) / 2.0))
	h._place()
	for k in 5:
		boss.waits = true
		await M.get_tree().process_frame
	if M._arg("act") == "3":
		await _still(3)
		await _calm(1.5)
	else:
		boss.world = Vector2(x0 - 9.0, y0 - 9.0)
	# (nobody in it: neither he nor the hero, nor their mirror images on the wet stone, nor anything written)
	var nobody := func() -> void:
		h.visible = false
		boss.visible = false
		for n in M.get_children():
			if n is CanvasLayer:
				n.visible = false
		if M.prison_anew != null:
			M.prison_anew._cast.visible = false
	var c := Vector2(x0 + float(R["w"]) / 2.0, y0 + float(R["h"]) / 2.0)
	var o := minf(float(R["w"]), float(R["h"])) / 2.0 - 5.0
	for q in [["mid", Vector2.ZERO], ["top", Vector2(-o, -o)], ["left", Vector2(-o, 3)], ["right", Vector2(3, -o)], ["low", Vector2(4, 4)], ["lowl", Vector2(-3, o)], ["lowr", Vector2(o, -3)]]:
		h.world = M._free_near(c + q[1])
		h._place()
		for k in 60:
			boss.waits = M._arg("act") != "3"
			boss._cd = 99.0
			h.life = h.max_life
			await M.get_tree().process_frame
		RenderingServer.frame_pre_draw.connect(nobody)
		await M.get_tree().process_frame
		await M.get_tree().process_frame
		await _snap("hall_%s" % q[0])
		RenderingServer.frame_pre_draw.disconnect(nobody)
		h.visible = true
		boss.visible = true
	print("FLESHFIGHT HALL done")


## He on two hands before the row along his wall, alone, at one times: to be laid beside others of his size.
func _beside() -> void:
	M.loot.words = {}
	await _still(2)
	boss.world = M._free_near(boss.h2.hall + Vector2(-3.0, -3.4))
	h.world = boss.world + Vector2(3.4, 3.4)
	h._place()
	M._speech = null
	for k in 3:
		await _calm(0.6)
		await _snap("beside_%d" % k)
	print("FLESHFIGHT BESIDE done")


## Left and right: his great hand down on either side, from each facing, a cyan cross where the blow counts (it must lie under the painted hand).
func _hands() -> void:
	await _still(2)
	var home: Vector2 = boss.world
	for k in [0, 1, 2, 4, 5, 6]:
		for s in [1, -1]:
			var f := Vector2.from_angle(k * PI / 4.0)
			var ai = boss.h2
			boss.world = home
			h.world = home + f * 5.0
			h._place()
			boss.face = f
			ai.away_to = Vector2.INF
			ai._do(boss, "slap", {"s": s, "far": true})
			var t := 0.0
			while t < 1.0:
				h.life = h.max_life
				boss.face = f
				await M.get_tree().process_frame
				t += M.get_process_delta_time()
			var x := Line2D.new()
			var p: Vector2 = ai._hand_at(boss, s, false)
			var c: Vector2 = Iso.to_screen(p.x, p.y)
			x.points = PackedVector2Array([c + Vector2(-14, -7), c + Vector2(14, 7), c, c + Vector2(14, -7), c + Vector2(-14, 7)])
			x.width = 3.0
			x.default_color = Color(0, 1, 1)
			x.z_index = 80
			boss.mgr.perils.add_child(x)
			await _snap("hand%d_%s" % [k, "left" if s > 0 else "right"])
			x.queue_free()
			await _until_done()
	print("FLESHFIGHT HANDS done")


# --- a real fight ------------------------------------------------------------------------------------------------------------------------------

func _fight(hands: String) -> Dictionary:
	h.unhurt = true
	if M._arg("clean") == "1":
		# (a film with nothing written over it: no buttons, flask, title bar, quest line, map, no bar over the hero, no numbers)
		h.bar_off = true
		# (nothing written over it)
		RenderingServer.frame_pre_draw.connect(func() -> void:
			if is_instance_valid(M):
				for n in M.get_children():
					if n is CanvasLayer:
						n.visible = false)
	if M._arg("soundlog") != "":
		_heard_all = load("res://scripts/sfx_log.gd").put_on(M, func(): return Engine.get_process_frames() - _woke)
		_heard_all.boss = boss
	if _film() and M._arg("fleshintro") != "1":
		# (well inside his hall, not at its wall; the hero comes from the way in, six tiles off)
		for r in M.map.rooms:
			if r["kind"] == "boss":
				# (before his row along the far walls, and the hero drawn that way as he goes: the hall is to be seen)
				_up = Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0) + _begins_at()
				for k in 5:
					await M.get_tree().process_frame
				boss.world = M._free_near(_up)
				boss._place()
	h.world = M._spot_near(boss.world, 6.0, boss.world)
	if _film() and M._arg("fleshintro") != "1":
		for k in 40:
			var q: Vector2 = boss.world + Vector2(-0.25, 1.0).rotated((k / 2) * 0.12 * (1 if k % 2 == 0 else -1)).normalized() * 6.0
			if M._monsters.clear(q.x, q.y, 0.5) and M._monsters.sees(q, boss.world):
				h.world = q
				break
	h._place()
	if _film():
		# (the way in has faded, the view stands on the hero)
		h.unhurt = true
		for k in 45:
			boss._cd = 1.0
			await M.get_tree().process_frame
	var w := 0.0
	while w < 24.0 and (boss.waits or boss.cine != null):
		h.unhurt = true
		if boss.cine == null or boss.cine.waiting:
			_go(boss.world - h.world)
		await _frame()
		w += M.get_process_delta_time()
		if M._arg("fleshintro") != "1" and not _film():
			boss.waits = false
	if boss.state == "sleep":
		boss.wake_up()
	h.auto_dir = Vector2.ZERO
	M.loot.derive()
	h.life = h.max_life
	h.barrier = h.max_barrier
	M.loot.potions = M.loot.POTIONS
	h.unhurt = false
	h.blow_log = []
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 240.0
	var from := int(M._arg("from")) if M._arg("from") != "" else 1
	_shot = 0 if M._arg("clean") == "1" else _shot
	_woke = Engine.get_process_frames()
	print("FLESHFIGHT HERO level %d, portal level %d, max life %d barrier %d, his blows %.1f to %.1f, his life %d, points %d" % [h.level if "level" in h else M.loot.level, M.PortalRun.level(M), h.max_life, h.max_barrier, boss.dmg_min, boss.dmg_max, boss.max_life, M.loot.points])
	print("FLESHFIGHT FROM %d: his life %d, the hero's %d and %d" % [Engine.get_process_frames(), boss.life, h.life, h.max_barrier])
	var t := 0.0
	var flasks := 0
	var held := 0
	var acts := {}
	var told := 0
	var ai = boss.h2
	var changed := [0.0, 0.0, 0.0]
	var worst := 0.0
	var worst_life := 0.0
	var last: float = h.life + h.barrier
	while t < secs and is_instance_valid(boss) and not boss.dead:
		if M._arg("fleshintro") != "1" and t < 8.0:
			boss.waits = false
		if from > 1 and t > 0.2 and ai.phase == from - 1 and ai.act == null:
			boss.life = boss.max_life * (0.66 if from == 2 else 0.33)
			if from == 3 and ai.phase == 1:
				boss.life = boss.max_life * 0.66
		await _frame()
		if not is_instance_valid(boss):
			break
		t += M.get_process_delta_time()
		var now := 0
		for s in boss.art.sheets:
			if s != null:
				now += s.get_width() * s.get_height()
		held = maxi(held, now)
		worst = maxf(worst, (last - h.life - h.barrier) / (h.max_life + h.max_barrier))
		worst_life = maxf(worst_life, (last - h.life - h.barrier) / h.max_life)
		last = h.life + h.barrier
		if ai.phase >= 1 and ai.phase <= 3:
			changed[ai.phase - 1] = t
		while told < ai.log_.size():
			var e: Array = ai.log_[told]
			acts[str(e[1]).split(" ")[0] if str(e[1]).begins_with("HIT") else e[1]] = acts.get(str(e[1]).split(" ")[0] if str(e[1]).begins_with("HIT") else e[1], 0) + 1
			if M._arg("tell") != "":
				print("FLESHACT %.2f %s  (his life %d%%, the hero's %d%%, %.1f tiles)" % [t, e[1], roundi(100.0 * boss.life / boss.max_life), roundi(100.0 * h.life / h.max_life), h.world.distance_to(boss.world)])
			told += 1
		if h.life < h.max_life * 0.4 and M.loot.potions > 0 and h.alive:
			M.loot.drink()
			flasks += 1
		if not h.alive:
			break
		_play(hands)
	print("FLESHFIGHT ENDS %d" % Engine.get_process_frames())
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	if is_instance_valid(boss) and boss.dead:
		# (his end, heard)
		await M._wait(3.0)
	var out := {"cls": M._arg("cls"), "hands": hands, "secs": snappedf(t, 0.1), "end": "HERO FELL" if not h.alive else ("HE IS DEAD" if not is_instance_valid(boss) or boss.dead else "TIME"), "act": ai.phase,
		"left": roundi(100.0 * maxf(0.0, boss.life) / boss.max_life) if is_instance_valid(boss) else 0, "acts end": changed.map(func(x): return snappedf(x, 0.1)), "flasks": flasks, "worst": roundi(100.0 * worst), "of life": roundi(100.0 * worst_life), "held": snappedf(held / 1e6, 0.1), "did": acts}
	if _film() and h.alive:
		var u := 0.0
		var fell: Vector2 = boss.world
		while u < 5.6:
			var off: Vector2 = h.world - fell
			_go(off.normalized() if off.length() < 3.6 and u < 1.2 else Vector2.ZERO)
			if h.auto_dir == Vector2.ZERO:
				h._turn((fell - h.world).normalized())
			await _frame()
			u += M.get_process_delta_time()
	print("FLESHFIGHT OVER %d" % Engine.get_process_frames())
	if _heard_all != null:
		_heard_all.write(M._arg("soundlog"))
		print("FLESHFIGHT SOUNDS %d written, %s asked for and not heard" % [_heard_all.log.size(), _heard_all.unheard])
	return out


## (a film: where he stands as it begins, from the middle of his hall)
func _begins_at() -> Vector2:
	return Vector2(-4.0, -4.0)


func _deadly() -> void:
	var n := int(M._arg("n")) if M._arg("n") != "" else 2
	var hands: String = M._arg("hands") if M._arg("hands") != "" else "mid"
	var fell := 0
	var all := 0
	var secs: Array = []
	for cls in (M._arg("cls").split(",") if M._arg("cls") != "" else PackedStringArray(["warrior", "ranger", "mage", "warlock", "rogue", "brawler"])):
		for k in n:
			seed(int(M._arg("seed")) + 100 * k + 7)
			await _floor(cls)
			if boss == null:
				print("DEADLY WRONG: no boss for %s" % cls)
				continue
			var r: Dictionary = await _fight(hands)
			r["cls"] = cls
			all += 1
			fell += 1 if r["end"] == "HERO FELL" else 0
			if r["end"] == "HE IS DEAD":
				secs.append(r["secs"])
			print("DEADLY %s" % [r])
			h.unhurt = true
			if not h.alive:
				h.alive = true
				h.life = h.max_life
	print("DEADLY %s: the hero fell in %d of %d; his deaths at %s s" % [hands, fell, all, secs])


## (a film: its hands play the same with `--asfilm=1` and no pictures kept, so that a run can be tried headless first)
func _film() -> bool:
	return M._arg("frames") != "" or M._arg("asfilm") != ""


func _frame() -> void:
	# (nothing written in a clean film: his lines are heard, not read)
	if M._arg("clean") == "1" and is_instance_valid(boss):
		boss._said_t = 0.0
	await M.get_tree().process_frame
	if _film():
		M.loot.points = 0
		# (no word waits for a place, nothing better lies in the bag: INVENTORY stays dark)
		M.loot.words = {}
		M.loot.bag = []
		for d in M.loot._drops:
			if is_instance_valid(d["node"]):
				d["node"].queue_free()
		M.loot._drops.clear()
	if M._arg("frames") != "":
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_jpg("%s/f_%05d.jpg" % [M._arg("frames"), _shot], 0.95)
	# (counted from his waking on: the sounds' times)
	_shot += 1


var _up := Vector2.INF
func _go(way: Vector2, drawn := true) -> void:
	if drawn and _up != Vector2.INF and way.length() > 0.01:
		var off: Vector2 = _up + Vector2(1.0, 1.0) - h.world
		way = way.normalized() + off.normalized() * 0.55 * clampf((off.length() - 1.5) / 3.0, 0.0, 1.0)
	h.auto_dir = Iso.to_screen(way.x, way.y).normalized() if way.length() > 0.01 else Vector2.ZERO


## Whether (`p`) will be struck within `soon` seconds by what can be seen of him, no more.
func _hot(p: Vector2, soon: float) -> bool:
	var ai = boss.h2
	var A = ai.act
	var d: Vector2 = p - boss.world
	# (what he sees he answers a moment later; half asleep, half a second later)
	var late: float = 0.2 if soon > 0.3 else 0.5
	if A != null:
		var t: float = A["t"]
		match A["id"]:
			"arm":
				if t > 0.85 - soon * 1.4 and t < 0.9 and ai._along(boss.world, ai.way(boss), d, -0.2, 3.6, 1.05):
					return true
			"rib":
				if t > 1.0 - soon and t < 1.05 and A.has("aim") and d.dot(A["aim"]) > 0.0 and absf(d.cross(A["aim"])) < 0.8:
					return true
			"slap":
				if t > 0.9 - soon * 1.4 and t < 0.95 and p.distance_to(A.get("p", ai._hand_at(boss, A["s"], false))) < 1.4:
					return true
			"burst":
				if t > late - 0.1 and t < 0.62 and (d.length() < 2.1 or ai._along(boss.world, ai.way(boss), d, 0.0, 3.4, 1.2)):
					return true
			"swims":
				if t > late - 0.15 and t < 1.0 and d.length() < 2.55:
					return true
			"sink":
				var b: Dictionary = A["b"]
				if t > 1.4 - soon and p.distance_to(b["at"]) < 2.2 and p.distance_to(b["at"]) > 1.5:
					return true
		# (the split that runs at him: it is seen a moment after the hand is down)
		if A.has("run") and A["t"] > (Rules.SLAP_HIT if A["id"] == "slap" else Rules.ARM_HIT) + (0.2 if soon > 0.3 else 0.45) and (p - A["run"]["from"]).dot(A["run"]["f"]) > float(A["run"]["x"]) - 0.5 and absf((p - A["run"]["from"]).cross(A["run"]["f"])) < 0.8:
			return true
	for r in ai.ribs:
		if r["state"] in ["fly", "home"]:
			var a: Vector2 = r["f"] if r["state"] == "fly" else (boss.world - r["from"]).normalized()
			if absf((p - r["from"]).cross(a)) < 0.75 and (p - r["from"]).dot(a) > 0.0:
				return true
	if ai.hand_ != null and is_instance_valid(ai.hand_) and ai.hand_.h2.act == "claw" and ai.hand_.h2.at > late and ai.hand_.h2.at < 0.6 and p.distance_to(ai.hand_.world) < 1.45:
		return true
	if not ai.ring.is_empty() and ai.ring["open"] < 0.0 and absf(p.distance_to(ai.ring["c"]) - ai.ring["r"]) < 0.5:
		return true
	if not ai.swim.is_empty() and str(ai.swim["what"]) == "" and ai.swim["long"] - ai.swim["t"] < soon + 0.1 and p.distance_to(ai.swim["at"]) < 2.5:
		return true
	if ai.phase >= 3 and ai.fx != null:
		if ai.fx.beat >= 0.0:
			var q: Dictionary = ai.fx.on_cord(p)
			if q["d"] < 0.75 and q["k"] > ai.fx.beat - 0.1 and q["k"] < ai.fx.beat + soon * 1.1:
				return true
		if not ai.bite.is_empty() and ai.bite["t"] > late and ai.bite["t"] < 0.9 and p.distance_to(ai.bite["to"]) < 1.3:
			return true
	return false


## What a player would go for now: [where, how near].
func _goal() -> Array:
	var ai = boss.h2
	var near: float = 1.4 if h.cls in ["warrior", "brawler", "rogue", "necromancer", "assassin", "gladiator", "cleric"] else 4.2
	if ai.heart != null and is_instance_valid(ai.heart):
		return [ai.heart.world, near]
	if not ai.ring.is_empty() and ai.ring["open"] < 0.0 and ai.ring["t"] > 0.9:
		var best = null
		for s in ai.cords:
			if is_instance_valid(s) and s.h2.i >= 0 and (best == null or s.world.distance_to(h.world) < best.world.distance_to(h.world)):
				best = s
		if best != null:
			return [best.world, near]
	if ai.act != null:
		if ai.act["id"] == "takes" and not ai.cords.is_empty() and is_instance_valid(ai.cords[0]) and ai.cords[0].world.distance_to(h.world) < 5.0:
			return [ai.cords[0].world, near]
		if ai.act["id"] == "slap" and ai.act["t"] > 0.3 and _n / 200 % 3 != 0:
			return [ai._hand_at(boss, -int(ai.act["s"]), true), near]
		if ai.act["id"] == "sink" and ai.act["t"] > (0.5 if _film() else 0.7) and ai.act["b"]["at"].distance_to(h.world) < 5.5:
			return [ai.act["b"]["at"], minf(near, 1.2)]
	if ai.phase == 1:
		for r in ai.ribs:
			if r["state"] == "stands" and r["at"].distance_to(h.world) < 4.0:
				return [r["at"], near]
		if boss.world.distance_to(h.world) > 3.2 or ai.under:
			for b in ai.bodies:
				if b["at"].distance_to(h.world) < 3.0 and b["up"] < 0.0:
					return [b["at"], near]
	if ai.hand_ != null and is_instance_valid(ai.hand_) and ai.hand_.world.distance_to(h.world) < 1.6:
		return [ai.hand_.world, near]
	if ai.under:
		# (a film: at the last the hero draws him to the middle of the hall, where his end is seen)
		if _film() and ai.phase >= 3 and boss.life < boss.max_life * 0.2:
			return [ai.hall + Vector2(1.9, 0.5), 0.5]
		return [Vector2.INF, 0.0]
	return [boss.world, near]


var _acts := 0
var _act_t := 0.0
func _play(hands: String) -> void:
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	var p: Vector2 = h.world
	_n += 1
	# (a middling hand: it sees what comes as often late as not)
	if not hands in ["none", "farstill"] and _hot(p, 0.42 if posmod(_n / 80, 3) > 0 else 0.12):
		var best := Vector2.ZERO
		var best_d := INF
		for i in 16:
			var w := Vector2.from_angle(i * TAU / 16.0)
			for k in range(1, 14):
				var q := p + w * 0.3 * k
				if not M._monsters.clear(q.x, q.y, 0.3):
					break
				if not _hot(q, 0.5):
					if 0.3 * k < best_d:
						best_d = 0.3 * k
						best = w
					break
		if best != Vector2.ZERO:
			_go(best)
			return
	# (while he puts the dead on, or gives the hall his heart, nothing reaches him: the hero keeps clear and looks)
	if _film() and boss.h2.act != null and boss.h2.act["id"] in ["puts", "gives"]:
		if p.distance_to(boss.world) < 3.0:
			_go(p - boss.world)
		else:
			h._turn((boss.world - p).normalized())
		return
	# (in a film he steps off to his side as a limb goes up, every other time, and lets it be seen whole; the blow down, he goes in again)
	if _film() and boss.h2.act != null and boss.h2.act["t"] < _act_t:
		_acts += 1
	_act_t = boss.h2.act["t"] if boss.h2.act != null else 0.0
	if _film() and _acts % 2 == 0 and boss.h2.phase < 3 and boss.h2.act != null and boss.h2.act["id"] in ["arm", "slap", "calls", "rib", "shakes"] and (boss.h2.act["t"] < 1.25 or boss.h2.act["id"] in ["calls", "shakes"]):
		var off: Vector2 = p - boss.world
		var sd: float = signf(off.x - off.y) if absf(off.x - off.y) > 0.1 else 1.0
		var spot: Vector2 = boss.world + (Vector2(0.92, -0.38) if sd > 0.0 else Vector2(-0.38, 0.92)) * 3.1
		_stood = false
		if p.distance_to(spot) > 0.35 and M._monsters.clear(spot.x, spot.y, 0.3):
			_go(spot - p, false)
		else:
			h._turn(-off.normalized())
		return
	# (in a film he knows the trick: he stops hitting as he sinks, and runs for the body that gets up)
	if _film() and boss.h2.act != null and boss.h2.act["id"] == "sink" and boss.h2.act["t"] > 0.12 and boss.h2.act["t"] < 0.5:
		return
	# (one who keeps his distance: six tiles off, shooting: `--hands=far`; `farstill`: and never dodges)
	if hands in ["far", "farstill"]:
		var off: Vector2 = p - boss.world
		if boss.h2.under or off.length() > 5.6:
			h._turn(-off.normalized())
			h.auto_attack = not boss.h2.under
			return
		var best := Vector2.ZERO
		var v := -INF
		for i in 16:
			var w := Vector2.from_angle(i * TAU / 16.0)
			var k := 0
			while k < 12 and M._monsters.clear(p.x + w.x * 0.3 * (k + 1), p.y + w.y * 0.3 * (k + 1), 0.3):
				k += 1
			var q := p + w * 0.3 * k
			if q.distance_to(boss.world) + 0.1 * k > v:
				v = q.distance_to(boss.world) + 0.1 * k
				best = w
		_go(best)
		return
	var g := _goal()
	if g[0] == Vector2.INF:
		# (he is under the floor: off the cords, if there is bare stone near)
		if hands != "none" and boss.h2.fx.on_cord(p)["d"] < 1.2:
			var e: Vector2 = p - boss.h2.fx.on_cord(p)["at"]
			_go(e if e.length() > 0.05 else Vector2(1, 0.4))
		return
	var to: Vector2 = g[0] - p
	if _film() and g[0] == boss.world and g[1] < 2.0:
		# (in a film he stands beside him as he is seen, left or right of him, never before him nor in him)
		var off: Vector2 = p - boss.world
		var sd: float = signf(off.x - off.y) if absf(off.x - off.y) > 0.1 else 1.0
		var spot: Vector2 = boss.world + (Vector2(0.95, -0.32) if sd > 0.0 else Vector2(-0.32, 0.95)) * (1.5 if boss.h2.phase != 2 else 1.75)
		if p.distance_to(spot) > (0.75 if _stood else 0.3):
			_stood = false
			if M._monsters.clear(spot.x, spot.y, 0.3):
				_go(spot - p, false)
				return
		_stood = true
	h._turn(to.normalized())
	if to.length() > g[1]:
		if hands == "none" or not _hot(p + to.normalized() * 0.6, 0.35):
			var side := Vector2(1.0, -0.3) if to.x < to.y else Vector2(-0.3, 1.0)
			_go(g[0] + side * (g[1] - 0.25) - p if to.length() < 5.0 and g[1] < 2.0 else to)
		return
	h.auto_attack = true

