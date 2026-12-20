## Release pictures for 20 Dec 2026: a driver kept outside the game's files. It starts the game's own scene and moves through
## its pages; every picture is the whole screen as the game saves it (main.gd _snap). PIC=<name> picks the picture.
extends SceneTree

const OUT := "/home/user/Wordsmith/docs/release/2026-12-20"
const SCR := "/tmp/claude-0/s/731689257871/scratchpad/pics/scr"

var M
var h


func _initialize() -> void:
	_go.call_deferred()


func _frames(k: int) -> void:
	for i in k:
		await process_frame


func _secs(s: float, g = null, hold := false) -> void:
	var t := 0.0
	while t < s:
		await process_frame
		t += M.get_process_delta_time()
		if is_instance_valid(h):
			h.life = h.max_life
		if hold and g != null and is_instance_valid(g):
			g._cd = 5.0
			g.speed = 0.0


func _snap(name: String) -> void:
	await M._snap(OUT + "/" + name)
	print("PIC SAVED ", name)


## A finger's tap at `at` (viewport pixels).
func _tap_at(at: Vector2) -> void:
	var e := InputEventScreenTouch.new()
	e.index = 0
	e.position = at
	e.pressed = true
	M.get_viewport().push_input(e, true)
	await _frames(3)
	var u := InputEventScreenTouch.new()
	u.index = 0
	u.position = at
	u.pressed = false
	M.get_viewport().push_input(u, true)
	await _frames(4)


func _inv_tap(p: Vector2) -> void:
	var inv = M._inv
	await _tap_at(inv.get_global_transform_with_canvas() * inv._to_screen(p))


func _hit(id: String, arg = null) -> Variant:
	for x in M._inv._hits:
		if x[1] == id and (arg == null or x[2] == arg):
			return x
	return null


func _go() -> void:
	change_scene_to_file("res://scenes/main.tscn")
	await _frames(90)
	M = current_scene
	h = M.hero
	h.unhurt = true
	DirAccess.make_dir_recursive_absolute(SCR)
	var which := OS.get_environment("PIC")
	print("PIC start ", which)
	match which:
		"audit":
			await _audit()
		"buyclear":
			await _buy_clear()
		"gatedelve":
			await _gate_delve()
		"meld":
			await _meld_note()
		"questfull":
			await _quest_full()
		"guardian":
			await _blow(1, "guardian4", "guardian", "guardian_name.png", Vector2(2.2, 2.2))
		"unfinished":
			await _blow(6, "unfinished2", "unfinished", "unfinished_top.png", Vector2(-1.0, -4.5))
		"reflection":
			await _blow(18, "reflection_2", "reflection", "reflection_top.png", Vector2(-0.5, -3.5))
	print("PIC done ", which)
	quit()


func _audit() -> void:
	var A = load("/tmp/claude-0/s/731689257871/scratchpad/pics/audit_whole.gd").new()
	A.M = M
	A.h = h
	A.dir = SCR
	A.keep = {"quests_on.png": "quest_log_town.png", "altar_on.png": "altar_button.png", "names_on.png": "pack_names.png",
		"endless_on.png": "endless_card.png"}
	await A._quests()
	await A._altar()
	await A._names()
	await A._endless()


func _buy_clear() -> void:
	var B = load("/tmp/claude-0/s/731689257871/scratchpad/pics/buy_whole.gd").new()
	B.OUTP = OUT + "/buy_clear.png"
	await B.run(M, h, SCR)


func _gate_delve() -> void:
	await M.go_to("town", "gate")
	await _secs(0.8)
	M.gate_taught = true
	M._inv.open_service("gate")
	await _secs(0.6)
	print("PIC gate: delve on %s, depth %d, gate_help %s" % [M.delve_on(), M.delve, M._inv.gate_help])
	await _snap("gate_delve.png")


func _meld_note() -> void:
	await M.go_to("town", "gate")
	await _secs(0.8)
	var w := "onslaught"
	var k: Dictionary = M.loot._know(w)
	for f in ["found", "front", "behind", "gear"]:
		k[f] = true
	M.loot.taught = true
	M.loot.ring_lit = true
	M.loot.word_tried = true
	# (a meld he has sold back to the wordsmith: on his BUY BACK row)
	M.loot.words_sold = [w]
	var inv = M._inv
	inv.open_wordsmith()
	await _secs(0.5)
	var x = _hit("ws_cell", "wsold:0")
	print("PIC meld: its BUY BACK cell %s" % [x])
	if x != null:
		await _inv_tap((x[0] as Rect2).get_center())
	await _secs(0.4)
	print("PIC meld: picked '%s'" % inv.ws_pick)
	await _snap("meld_note.png")


func _quest_full() -> void:
	M.loot.taught = true
	M.loot.ring_lit = true
	M.loot.level = 40
	M.loot.derive()
	M.way_depth = 7
	await M.go_to("floor7", "down")
	var t := 0.0
	while M._going and t < 10.0:
		await _secs(0.1)
		t += 0.1
	await _secs(1.0)
	M._hud.floor_card = {}
	var L = M.loot
	L.ring_lit = false
	L.quest = ""
	L.quest_given = true
	L.furnace = "asked"
	L.meld = ""
	L.meld_ask = true
	var q6 = M.get("quest610")
	if q6 != null:
		q6.feather = "asked"
	var q11 = M.get("quest1115")
	if q11 != null:
		q11.jar = "asked"
	# (monsters near: the hero set three tiles from the nearest)
	var near = null
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and not m.boss and (near == null or m.world.distance_to(h.world) < near.world.distance_to(h.world)):
			near = m
	if near != null:
		h.world = M._spot_near(near.world + Vector2(2.5, 2.5), 1.5, near.world + Vector2(2.5, 2.5))
		h._place()
	await _secs(0.6)
	M._hud.floor_card = {}
	await _secs(0.3)
	var q: Array = M.guide.quest_log()
	print("PIC questfull: %d quests %s; near %s" % [q.size(), q, near.title if near != null else "none"])
	await _snap("quest_log_full.png")


func _blow(floor_n: int, fig: String, kind: String, out: String, off: Vector2) -> void:
	M.loot.taught = true
	M.loot.ring_lit = true
	if floor_n > 1:
		M.loot.level = 40
		M.loot.derive()
	h.walked = 50.0
	M.way_depth = floor_n
	await M.go_to("floor%d" % floor_n, "down")
	var t := 0.0
	while M._going and t < 10.0:
		await _secs(0.1)
		t += 0.1
	await _secs(1.0)
	M._hud.floor_card = {}
	var g = null
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.dead and o.art != null and str(o.art.name) == fig:
			g = o
			break
	if g == null:
		for o in M._monsters.list:
			if is_instance_valid(o) and not o.dead and str(o.kind) == kind:
				g = o
				M._monsters.look_to(g, fig)
				break
	if g == null:
		print("PIC blow: none of %s on floor %d" % [fig, floor_n])
		return
	for o in M._monsters.list.duplicate():
		if o != g and is_instance_valid(o):
			M._monsters.list.erase(o)
			o.queue_free()
	if g.carries.is_empty():
		g.carries = ["power"]
	# (in the floor's biggest room, out in the open: no wall over him)
	var big: Dictionary = {}
	for r in M._monsters.map.rooms:
		if big.is_empty() or r["w"] * r["h"] > big["w"] * big["h"]:
			big = r
	if kind != "unfinished":
		g.world = Vector2(floorf(big["x"] + big["w"] / 2.0) + 0.5, floorf(big["y"] + big["h"] / 2.0) + 0.5)
		g._place()
	g.waits = false
	g.face = Vector2(0.7071, 0.7071)
	# (the hero beside him to strike; then, the blow landed, back where the screen shows him whole)
	var at: Vector2 = M._spot_near(g.world + Vector2(1.1, 1.1), 1.0, g.world + Vector2(1.1, 1.1))
	h.world = at
	h._place()
	M._monsters.wake(g)
	await _secs(7.0 if kind == "unfinished" else 2.0, g, true)
	M._hud.floor_card = {}
	var life0: float = g.life
	var tries := 0
	while g.life >= life0 and tries < 6:
		var p: Vector2 = g.get_global_transform_with_canvas().origin + Vector2(0, -20)
		await _tap_at(p)
		var w := 0.0
		while g.life >= life0 and w < 1.5:
			await _secs(0.05, g, true)
			w += 0.05
		tries += 1
	var look: Vector2 = M._spot_near(g.world + off, 1.5, g.world + off)
	h.world = look
	h._place()
	await _secs(0.9, g, true)
	var s: Vector2 = g.get_global_transform_with_canvas().origin
	print("PIC blow %s: '%s' life %.0f of %.0f (was %.0f) after %d tap(s); on the screen at %.0f,%.0f; the hero %.1f tiles off" % [fig, g.title, g.life, g.max_life, life0, tries, s.x, s.y, h.world.distance_to(g.world)])
	await _snap(out)
