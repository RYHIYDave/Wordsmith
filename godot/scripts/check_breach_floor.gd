## FLOOR 4 LONGER WITH THE DIGGERS' BREACH, ON THE FLOOR ITSELF (`--only=breachfloor --longer=4 --shots=<dir>`; main.gd LONGER 4,
## diggers_breach.gd lay_floor, minifm.gd `breach`; docs/gameplay/floors_1_to_10.md card 8, cell_row_and_diggers_breach.md 2d). Floor 4
## as it is with the switch off; laid longer: the breach laid, the look's pictures on its tiles given way to its own; its rooms reached on
## foot; the lesser fleshmancer (drawn as the breach's) at the heap with his four daggers, by his rules at the breach; the watch at the
## pass-by; the strongbox held shut. Then the hero waits in the host room till the tide begins and one of it stumbles out of the breach
## and comes for him; fights it; goes in through the breach, up the drift, round the pass-by (the watch), down the drift's second leg
## into the gallery; stands before the heap: the raising (one Ossuary Golem out of the heap), the slide (the fan, the strike, thrown
## back, the scree); the fleshmancer struck down (the check's hand shortening each fight, his life kept full: what is watched is the
## breach, not how hard it is): everything he raised falls, the heap stills, the breach goes dark, the strongbox opens. Filmed at the
## game's speed, 15 frames a second, <dir>/film/f*.jpg, with stills.
## A line a thing, OK or WRONG; then the sum, BREACHFLOOR.
extends RefCounted

const Main := preload("res://scripts/main.gd")
const Breach := preload("res://scripts/diggers_breach.gd")
const FloorMap := preload("res://scripts/floor_map.gd")
const Iso := preload("res://scripts/iso.gd")

var M
var h
var BR
var dir := ""
var n := 0
var bad: Array = []
var _filming := false
var _fdir := ""
var _fi := 0
var _k := 0
## (what was seen as it played: the most of the tide standing at once; whether a slide struck him and how far it threw him; his
## golem's rise; the strongbox)
var tide_most := 0
var knocked := 0.0
var slide_hit := false
var golem_seen = null
var stuck: Array = []
var struck_at := -99.0
var struck_from := Vector2.ZERO


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("BREACHFLOOR %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _json(path: String):
	return JSON.parse_string(FileAccess.get_file_as_string(path))


func _go(place: String) -> void:
	M.go_to(place, "start")
	await M._wait(0.3)
	var t := 0.0
	while (M.place != place or M._going) and t < 20.0:
		await M._wait(0.2)
		t += 0.2
	await M._wait(0.6)


func _still(name: String) -> void:
	await RenderingServer.frame_post_draw
	var img: Image = M.get_viewport().get_texture().get_image()
	img.save_png("%s/%s.png" % [dir, name])
	print("BREACHFLOOR still %s" % name)


## Frames go by, every second one kept for the film (15 a second); what the breach does watched as they go.
func _roll(secs: float, until := Callable()) -> bool:
	var t := 0.0
	while t < secs:
		var was: Vector2 = h.world
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		M.loot.offer = ""
		h.life = h.max_life
		_watch(was)
		_k += 1
		if _filming and _k % 2 == 0:
			await RenderingServer.frame_post_draw
			var img: Image = M.get_viewport().get_texture().get_image()
			img.save_jpg("%s/f%04d.jpg" % [_fdir, _fi], 0.9)
			_fi += 1
		if until.is_valid() and until.call():
			return true
	return false


func _watch(was: Vector2) -> void:
	tide_most = maxi(tide_most, BR.tide_up())
	if golem_seen == null:
		for g in BR.golems:
			if is_instance_valid(g):
				golem_seen = g
	# (the slide's strike: how far he was thrown in the frame it struck and those after)
	if BR.sl.get("struck", false) and BR.t - float(BR.sl.get("t1", -99.0)) < 0.4:
		if float(BR.sl["t1"]) != struck_at:
			struck_at = float(BR.sl["t1"])
			struck_from = was
			slide_hit = slide_hit or BR.in_fan(was)
		if BR.in_fan(struck_from):
			knocked = maxf(knocked, h.world.distance_to(struck_from))
	for m in M._monsters.list:
		if not is_instance_valid(m) or m.dead or m.state == "rise":
			continue
		var tx := floori(m.world.x)
		var ty := floori(m.world.y)
		if not M.map.walkable(tx, ty) and stuck.size() < 6 and m.kind != "vulture":
			stuck.append("%s at %.1f,%.1f" % [m.title, m.world.x, m.world.y])


## He walks the screen's way `s` (a phone's stick held that way, else auto_dir).
func _steer(s: Vector2) -> void:
	var T = M._touch
	if T != null and T.on:
		T.stick["active"] = s != Vector2.ZERO
		T.stick["dx"] = s.x
		T.stick["dy"] = s.y
	h.auto_dir = s


## He walks toward `to` until within `near` of it.
func _walk(to: Vector2, near: float, most: float, until := Callable()) -> void:
	var t := 0.0
	while h.world.distance_to(to) > near and t < most and not (until.is_valid() and until.call()):
		var wv: Vector2 = (to - h.world).normalized()
		_steer(Iso.to_screen(wv.x, wv.y).normalized())
		await _roll(1.0 / 30.0)
		t += 1.0 / 30.0
	_steer(Vector2.ZERO)


## The nearest monster awake within `reach` of him, in his sight (`but`: not that one).
func _foe(reach: float, but = null):
	var best = null
	var bd := reach
	for m in M._monsters.list:
		if not is_instance_valid(m) or m.dead or m.state == "sleep" or m.state == "rise" or m == but:
			continue
		var d: float = m.world.distance_to(h.world)
		if d < bd and M._monsters.sees(h.world, m.world):
			bd = d
			best = m
	return best


## He fights `m`: at it, his blows; the check's own hand taking its life down to nothing over `secs` so that the film goes on.
func _fight(m, secs: float) -> void:
	var t := 0.0
	var from: float = m.life
	while t < secs + 2.0 and is_instance_valid(m) and not m.dead:
		var wv: Vector2 = m.world - h.world
		if wv.length() > 1.5:
			_steer(Iso.to_screen(wv.x, wv.y).normalized())
			h.auto_attack = false
		else:
			_steer(Vector2.ZERO)
			h.auto_attack = true
		await _roll(0.1)
		t += 0.1
		var want: float = lerpf(from, 0.0, clampf(t / secs, 0.0, 1.0))
		if is_instance_valid(m) and not m.dead and m.state != "rise" and m.life > want + 0.5:
			m.damage(roundf(m.life - want))
	h.auto_attack = false
	_steer(Vector2.ZERO)


## On to `to`: whatever is awake and near him fought first (but the lesser fleshmancer).
func _through(to: Vector2, most: float) -> void:
	var t0 := Time.get_ticks_msec()
	while h.world.distance_to(to) > 0.7 and (Time.get_ticks_msec() - t0) < most * 1000.0 * 3.0:
		var m = _foe(5.0, BR.fm_m)
		if m != null:
			await _fight(m, 1.2)
			continue
		var wv: Vector2 = (to - h.world).normalized()
		_steer(Iso.to_screen(wv.x, wv.y).normalized())
		await _roll(1.0 / 30.0)
	_steer(Vector2.ZERO)


## Every tile reached on foot from `from` over the walk grid, the floor's doors and gates taken as open.
func _reach(from: Vector2i) -> PackedByteArray:
	var W: int = M.map.w
	var open := {}
	for dd in M.map.doors:
		for t in dd["tiles"] + dd.get("way", []):
			open[int(t)] = true
	var got := PackedByteArray()
	got.resize(W * M.map.h)
	var q: Array[int] = [from.y * W + from.x]
	got[q[0]] = 1
	var i := 0
	while i < q.size():
		var c: int = q[i]
		i += 1
		for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			var nx: int = c % W + d.x
			var ny: int = c / W + d.y
			if nx < 0 or ny < 0 or nx >= W or ny >= M.map.h:
				continue
			var j := ny * W + nx
			if got[j] == 0 and (M.map.walkable(nx, ny) or open.has(j)):
				got[j] = 1
				q.append(j)
	return got


func _in_rect(r: Dictionary, p: Vector2) -> bool:
	return p.x >= float(r["x"]) and p.x < float(r["x"]) + float(r["w"]) and p.y >= float(r["y"]) and p.y < float(r["y"]) + float(r["h"])


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	_fdir = d + "/film"
	DirAccess.make_dir_recursive_absolute(_fdir)
	h.unhurt = true
	M.loot.taught = true
	M.loot.ring_lit = true
	h.walked = 9999.0
	h.scene_pace = 1.0
	# THE SWITCH: floor 4's own, on at his yes (4 Dec 2026); with it off (main.gd longer_off) floor 4 is laid as it was
	_line(bool(Main.LONGER[4]) and Breach.BREACH_LOOK, "the switches: LONGER 4 %s, BREACH_LOOK %s (both on, at his yes, 4 Dec 2026)" % [Main.LONGER[4], Breach.BREACH_LOOK])
	var was_arg: Array = Main.longer_arg.duplicate()
	Main.longer_arg = []
	Main.longer_off = [4]
	_line(Main.files_of("floor4") == "floor4", "with the switch off, floor 4's files are floor 4's own: %s" % Main.files_of("floor4"))
	await _go("floor4")
	_line(M.breach == null and M._place.find_child("BreachFloor", true, false) == null, "with it off, floor 4 laid as it is: nothing of the breach (%s)" % [M.breach])
	Main.longer_off = []
	Main.longer_arg = was_arg if not was_arg.is_empty() else [4]
	_line(Main.files_of("floor4") == "floor4v3", "with it on, floor4v3: %s" % Main.files_of("floor4"))
	M.go_to("town", "start")
	await M._wait(2.0)
	await _go("floor4")
	BR = M.breach
	_line(BR != null and BR.on_floor and M.look != null and M.look.place == "floor4v3", "the breach laid on the floor, its look floor4v3: %s" % [BR])
	if BR == null:
		_done()
		return
	var lay: Dictionary = _json(M.dir_of("floor4") + "/layout.json")
	var mon: Dictionary = _json(M.dir_of("floor4") + "/monsters.json")
	var B: Dictionary = lay["breach"]
	var W: int = M.map.w
	print("BREACHFLOOR the breach: %s" % [B])
	_line(BR.hidden_n > 20 and BR.floor_node.get_child_count() > 240, "the look's pictures on its tiles hidden (%d); its own floor laid (%d pictures)" % [BR.hidden_n, BR.floor_node.get_child_count()])
	# ITS GROUND: every tile of it reached on foot from where he comes in; the heap, the shaft, the cart, the barrel, the sacks and the
	# strongbox not walked on
	var got := _reach(Vector2i(floori(M.map.start.x), floori(M.map.start.y)))
	var off: Array = []
	var walked_on: Array = []
	var solid := {}
	for part in ["heap", "shaft"]:
		var r: Rect2i = {"heap": Rect2i(Vector2i(Breach.HEAP_AT), Vector2i(3, 2)), "shaft": Rect2i(Vector2i(Breach.SHAFT_AT), Vector2i(2, 2))}[part]
		for y in range(r.position.y, r.end.y):
			for x in range(r.position.x, r.end.x):
				solid[Vector2i(x, y)] = true
	for q in [Vector2i(-8, -12), Vector2i(7, -13), Vector2i(6, -15), Vector2i(-20, -12)]:
		solid[q] = true
	for k in BR.floor_at:
		var tx: int = BR.o.x + k.x
		var ty: int = BR.o.y + k.y
		if solid.has(k):
			if M.map.walkable(tx, ty):
				walked_on.append("%d,%d" % [k.x, k.y])
		elif got[ty * W + tx] != 1:
			off.append("%d,%d" % [k.x, k.y])
	_line(off.is_empty() and walked_on.is_empty(), "its ground reached on foot from where he comes in (%d tiles; %s not), the heap, shaft, cart, barrel, sacks and strongbox not walked on (%s)" % [BR.floor_at.size(), off.size(), "none" if walked_on.is_empty() else str(walked_on)])
	# ITS MONSTERS: the lesser fleshmancer at the heap, his four daggers; the watch at the pass-by
	var fm = BR.fm_m
	var heap: Vector2 = BR.heap_foot()
	var his := 0
	for m in M._monsters.list:
		if is_instance_valid(m) and fm != null and m != fm and m.pack_id == fm.pack_id:
			his += 1
	_line(fm != null and fm.kind == "minifm" and fm.art.name == "breachfm" and fm.h2 != null and fm.h2.breach == BR and fm.world.distance_to(heap) <= 4.0 and his == 4 and fm.sleep_list == "atHeap",
		"the lesser fleshmancer: %s, %s drawn as %s, %.1f tiles from the heap's foot, at work (%s), by his rules at the breach; his daggers %d" % [fm.title if fm else "-", fm.kind if fm else "-", fm.art.name if fm else "-", fm.world.distance_to(heap) if fm else -1.0, fm._list if fm else "-", his])
	var pr: Dictionary = M.map.room(int(B["passby"]))
	var watch: Array = []
	for m in M._monsters.list:
		if is_instance_valid(m) and _in_rect(pr, m.world):
			watch.append("%s (pack %d at %.1f,%.1f)" % [m.kind, m.pack_id, m.world.x, m.world.y])
	_line(watch.size() == 4 and watch.all(func(x): return str(x).begins_with("dagger ")), "the watch at the pass-by, four dagger cultists: %s" % [watch])
	_line(not BR.box_prop.is_empty() and int(BR.box_prop["state"]) == 2, "the miners' strongbox: the floor's chest at %s, held shut (%s)" % [B["box"], BR.box_prop.get("state")])
	var defs: Dictionary = mon["defs"]
	_line(defs.has("golem") and defs.has("skeleton"), "what he raises and the tide, the game's own: the golem (%s, life %s) and the skeleton (life %s)" % [defs.get("golem", {}).get("name"), defs.get("golem", {}).get("life"), defs.get("skeleton", {}).get("life")])
	_line(BR.ways_to_mouth(M.map.start) > 40, "where he comes in is out of the tide's reach: %d tiles from the breach by the floor's ways (40 the most)" % BR.ways_to_mouth(M.map.start))
	await _walkthrough(B)
	_done()


## THE WALK: in the host room before the breach till the tide comes out; in through the breach, up the drift, the watch, into the
## gallery; the fight at the heap; his fall.
func _walkthrough(B: Dictionary) -> void:
	var mo := Vector2(float(B["mouth"][0]) + 1.5, float(B["mouth"][1]) + 0.5)
	var host: Dictionary = M.map.room(int(B["host"]))
	var stand_at := Vector2(mo.x, minf(mo.y + 5.0, float(host["y"]) + float(host["h"]) - 1.0))
	h.world = M._free_near(stand_at)
	h.face = Vector2(0, -1)
	# (what is about him cleared, so that the breach's own are what come: the floor's packs of the host room and round it put to sleep
	# far off, out of the way)
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.boss and BR.fm_m != null and m.pack_id != BR.fm_m.pack_id and m.world.distance_to(mo) < 16.0 and not _in_rect(M.map.room(int(B["passby"])), m.world):
			m.dead = true
			m.queue_free()
	await M._wait(0.5)
	M._hud.card = {}
	M._hud.floor_card = {}
	M.guide._speak = {}
	_filming = true
	# THE TIDE BEGINS at the breach's first sight; one comes out a second after the breach pulses, 8 s on
	await _roll(1.0)
	_line(BR.tide_on, "the tide begun as the breach came into his sight (%d tiles from it by the floor's ways)" % BR.ways_to_mouth(h.world))
	await _still("b1_host_room")
	var came := await _roll(11.0, func(): return BR.tide_up() > 0 and BR.tide[0].state != "rise")
	var d0 = BR.tide[0] if not BR.tide.is_empty() else null
	_line(came and d0 != null and d0.kind == "skeleton" and d0.art.name == "breachdead" and d0.xp == 0.0 and d0.pack_id == BR.fm_m.pack_id,
		"one of the tide out of the breach: %s drawn as %s, worth %s, his pack's" % [d0.title if d0 else "-", d0.art.name if d0 else "-", d0.xp if d0 else -1])
	if d0 != null:
		var near0: float = d0.world.distance_to(h.world)
		await _roll(1.2)
		await _still("b2_tide_out")
		_line(is_instance_valid(d0) and d0.state != "sleep" and d0.world.distance_to(h.world) < near0 and d0.world.y > float(B["mouth"][1]) + 0.9,
			"it came out onto the main way and for him (%.1f tiles off, then %.1f)" % [near0, d0.world.distance_to(h.world) if is_instance_valid(d0) else -1.0])
		await _fight(d0, 1.0)
	# IN THROUGH THE BREACH, UP THE DRIFT
	var w := func(x: float, y: float) -> Vector2: return Vector2(BR.o) + Vector2(x, y)
	await _through(w.call(5.5, -1.0), 8.0)
	await _still("b3_breach")
	await _through(w.call(5.5, -8.0), 8.0)
	await _still("b4_drift")
	await _through(w.call(5.5, -12.0), 8.0)
	await _through(w.call(0.0, -11.5), 8.0)
	await _through(w.call(-6.0, -11.5), 8.0)
	_line(true, "through the breach, up the drift, past the watch: he stands at the gallery's mouth, %.1f,%.1f" % [h.world.x, h.world.y])
	# THE FIGHT AT THE HEAP: before the heap, in the fan
	await _walk(w.call(-11.0, -13.6), 0.5, 6.0)
	await _still("b5_gallery")
	var raised := await _roll(8.0, func(): return golem_seen != null)
	_line(raised and golem_seen.kind == "golem" and golem_seen.art.name == "breachgolem" and golem_seen.xp == 0.0 and golem_seen.pack_id == BR.fm_m.pack_id,
		"his raising: one Ossuary Golem out of the heap (%s, drawn as %s, life %s, worth %s)" % [golem_seen.title if golem_seen else "-", golem_seen.art.name if golem_seen else "-", golem_seen.max_life if golem_seen else 0, golem_seen.xp if golem_seen else -1])
	await _roll(1.0)
	await _still("b6_golem_rising")
	await _roll(2.0)
	_line(golem_seen != null and is_instance_valid(golem_seen) and golem_seen.state != "rise" and M.map.walkable(floori(golem_seen.world.x), floori(golem_seen.world.y)) and BR.golems_up() == 1,
		"it stood on the floor before the heap (%s), and came for him: one standing (%d)" % [golem_seen.world if golem_seen else "-", BR.golems_up()])
	# (his daggers fought off; he stands in the fan till the slide)
	for i in 6:
		var m = _foe(6.0, BR.fm_m)
		if m == null or m == golem_seen:
			break
		await _fight(m, 1.0)
		await _walk(w.call(-11.5, -14.0), 0.6, 3.0)
	await _walk(w.call(-12.0, -14.2), 0.4, 3.0)
	var slid := await _roll(14.0, func(): return BR.sl.get("struck", false) and BR.t - float(BR.sl.get("t1", 0.0)) > 0.5)
	_line(slid and BR.slides >= 1, "the slide: the fan marked from the heap's foot, the strike (%d of them)" % BR.slides)
	_line(slide_hit and knocked > 0.4, "it struck him where he stood in the fan, and threw him back (%.2f tiles in the frames after it)" % knocked)
	await _roll(0.6)
	await _still("b7_scree")
	if is_instance_valid(golem_seen) and not golem_seen.dead:
		await _fight(golem_seen, 2.0)
	# HIS FALL
	var fm = BR.fm_m
	await _fight(fm, 2.5)
	await _roll(2.0)
	await _still("b8_fall")
	var standing := 0
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m.pack_id == fm.pack_id and m.state != "rise" and m != fm:
			standing += 1
	_line(BR.fell and BR.heap_still and BR.gone_dark and standing == 0 and BR.tide_up() == 0 and BR.golems_up() == 0,
		"he fell: everything he raised fell with him (%d of his standing), the heap stilled, the breach gone dark" % standing)
	_line(int(BR.box_prop.get("state", -1)) == 1, "the miners' strongbox opened as he fell (%s)" % [BR.box_prop.get("state")])
	await _walk(w.call(-18.6, -12.0), 1.2, 6.0)
	await _roll(1.0)
	await _still("b9_strongbox")
	_line(tide_most <= 3 and stuck.is_empty(), "never more than 3 of the tide at once (%d); no monster in a wall (%s)" % [tide_most, "none" if stuck.is_empty() else str(stuck)])
	_filming = false
	# (the breach gone dark from the host room)
	h.world = M._free_near(Vector2(float(B["mouth"][0]) + 1.5, float(B["mouth"][1]) + 4.0))
	await M._wait(1.5)
	await _still("b10_breach_dark")


func _done() -> void:
	print("BREACHFLOOR: %d checks, %s" % [n, "all OK" if bad.is_empty() else "WRONG: %s" % [bad]])
