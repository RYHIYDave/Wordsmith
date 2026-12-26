## THE CHAINED ONE ON HIS SHORE, PICTURED (`--only=chainedshore --chainedshore=1 --bossintros=0 --shots=<dir> --phone=1266x585 --touch=1`): the running game, bare.
##   `--what=irons`  each move with the anchor, picture by picture (`_irons`)
##   anything else is check_chained_fight.gd's (poses, play), on this shore.
extends "res://scripts/check_chained_fight.gd"


func _shots() -> void:
	if M._arg("what") == "lies":
		h.unhurt = true
		await _ready_him()
		await _lies_so()
		return
	if M._arg("what") == "irons":
		h.unhurt = true
		await _ready_him()
		await _irons()
		return
	if M._arg("what") == "mobs":
		h.unhurt = true
		await _ready_him()
		await _mobs()
		return
	await super()


## (no button, no bar, no word: the picture alone)
func _bare() -> void:
	for c in M.get_tree().root.find_children("*", "CanvasLayer", true, false):
		c.visible = false
	if M._speech != null:
		M._speech.visible = false
	M._touch.set("visible", false)
	boss.words = []
	boss.carries = []
	boss.set_meta("ws_scene", true)
	h.bar_off = true
	if M.prison_anew != null and M.prison_anew.get("storms") != null:
		M.prison_anew.storms = false


func _wait_on(secs: float, each := Callable()) -> void:
	var t := 0.0
	while t < secs:
		boss._cd = 9.0
		boss.h2._away = 0.0
		if each.is_valid():
			each.call(t)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func _at(who: Vector2, him: Vector2) -> void:
	h.world = who
	h._place()
	boss.world = him
	h._turn((him - who).normalized())
	boss.face = (who - him).normalized()


## The camera on a place, drawn back so far.
func _eye(on: Vector2, zoom: float, up := 0.0) -> void:
	h._cam.zoom = Vector2(zoom, zoom)
	h.lean = Iso.to_screen(on.x, on.y) - Vector2(0, up) - h.position + Vector2(0, 24)


## THE SHORE'S MOBS, PICTURED ON IT (`--what=mobs --mobs=<folder of tools/shore_mobs_look.ts>`): the four new ones as sculpted, standing where they would; with them the two the
## game has, alive: the ship's rat, the drowned man. (Pictures only: the new ones are in no fight yet.)
func _mobs() -> void:
	if M._touch != null:
		M._touch.set_process(false)
	_bare()
	var B = boss.h2
	var place = M.prison_anew
	var from: String = M._arg("mobs")
	var at := {}
	for f in DirAccess.get_files_at(from):
		if f.begins_with("at_"):
			at.merge(JSON.parse_string(FileAccess.get_file_as_string(from + "/" + f)))
	var put := func(name: String, w: Vector2) -> void:
		var tex := ImageTexture.create_from_image(Image.load_from_file("%s/%s.png" % [from, name]))
		var o := Vector2(at[name][0], at[name][1])
		var foot := Iso.to_screen(w.x, w.y).round()
		var s := Sprite2D.new()
		s.centered = false
		s.texture = tex
		s.position = foot
		s.offset = -o
		M._monsters.stands.add_child(s)
		var c := Sprite2D.new()
		c.centered = false
		c.texture = tex
		c.offset = -o
		c.material = place._cast_of(0, null, false)
		c.self_modulate = Color(0.5, 1, 1)
		c.transform = place._laid(foot, false, w)
		place._cast.add_child(c)
	boss.world = Vector2(29.5, 29.5)
	boss._sprite.visible = false
	B.fx.visible = false
	M._monsters.take_off(boss)
	await M.get_tree().process_frame
	# (the two that are in the game: as the floors they live on lay them)
	for q in [["floor12", "rat"], ["floor10v3", "drowned"]]:
		var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/%s/monsters.json" % q[0]))
		M._monsters._defs[q[1]] = data["defs"][q[1]]
		for one in data["monsters"]:
			if one["kind"] == q[1] and not one["elite"] and not one["champion"] and (one.get("words", []) as Array).is_empty():
				M._monsters._plain[q[1]] = one
				break
	var old: Array = []
	for q in [["rat", Vector2(43.9, 42.2)], ["rat", Vector2(45.2, 42.5)], ["rat", Vector2(44.3, 43.6)], ["rat", Vector2(45.9, 41.3)], ["drowned", Vector2(48.6, 41.0)]]:
		var a = M._monsters.call_up(q[0], q[1], -7, Vector2(-0.9, 0.3))
		if a != null:
			old.append([a, q[1]])
	print("SHORE old ones %d" % old.size())
	put.call("hulkslam_r", Vector2(36.4, 40.0))
	put.call("lunge_l", Vector2(45.4, 38.4))
	put.call("eel_l", Vector2(41.8, 36.4))
	put.call("eel_l", Vector2(42.0, 45.8))
	put.call("coins", Vector2(42.2, 47.6))
	put.call("stoop_r", Vector2(41.0, 47.2))
	put.call("gull_l", Vector2(44.4, 34.4))
	h.world = Vector2(41.2, 43.0)
	h._place()
	h._turn(Vector2(-0.5, -0.8))
	for i in 40:
		for q in old:
			q[0].world = q[1]
			q[0]._cd = 9.0
		_eye(Vector2(41.4, 40.4), 1.0, 60.0)
		await M.get_tree().process_frame
	await _snap("mobs_all")


## (his entrance met on his shore: the hero comes in by the gap in the east, on his own feet, toward the ring; a picture every `--each=0.5` seconds)
func _met() -> void:
	guide._fire_out()
	await M._wait(6.0)
	h.world = Vector2(58.4 if M._arg("walkin") == "1" else 55.0, 34.7)
	h._place()
	_taught()
	await M._wait(0.6)
	var tries := 0
	# (`--walkin=1`: his way in through the posts is in the film too)
	while not await guide._walk(Vector2(45.0, 37.6), 12.0, func() -> bool:
			if M._arg("walkin") == "1":
				_picture()
			return int(M.map.doors[0]["want"]) == 0) and tries < 4:
		tries += 1
	guide._stick(Vector2.ZERO)
	var each := float(M._arg("each")) if M._arg("each") != "" else 0.0
	var w := 0.0
	var i := 0
	while (boss.waits or boss.state == "sleep" or boss.h2.cds.is_empty()) and w < 20.0:
		await _picture()
		w += M.get_process_delta_time()
		if each > 0.0 and w > i * each:
			i += 1
			await _snap("met_%02d" % i)
	print("SHORE MET: his entrance over, %.1f s; %.1f tiles between them; he stands at %s, the post at %s; his picture %s" % [w, h.world.distance_to(boss.world), boss.world, boss.h2.post, boss.art.name])


## HIS FILM, ONE RUN WHOLE (`--shorefilm=1`, tools/shore_film.sh): the hero comes in, his entrance, the fight, his end till the water is still. `--hand=knows` up close or `shy` from far; bare:
## no name, no bar, no number, no button. `--frames=<dir>` a picture a frame by the engine's own count, `--soundlog=<json>` all that is heard. What he leaves is held back.
func _go_at_it() -> void:
	if M._arg("shorefilm") != "1":
		await super()
		return
	h.unhurt = true
	var ears = null
	if M._arg("soundlog") != "":
		ears = preload("res://scripts/sfx_log.gd").put_on(M, func(): return Engine.get_process_frames())
		ears.boss = boss
	_spend()
	_strip()
	# (after all else of a frame has had its turn, before any of it is drawn: a blow's number and his bar are never seen, not for one picture)
	var last_of_all := Bare.new()
	last_of_all.of = self
	last_of_all.process_priority = 100000
	M.add_child(last_of_all)
	await _met()
	var hand: String = M._arg("hand") if M._arg("hand") != "" else "knows"
	var B = boss.h2
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.unhurt = false
	if M._arg("share") != "":
		boss.life = boss.max_life * float(M._arg("share"))
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 60.0
	var t := 0.0
	var whole: float = h.max_life + h.max_barrier
	var last: float = h.life + h.barrier
	var worst := 0.0
	var said := ""
	var dark := 0.0
	print("SHOREFILM fight from %d: his life %d, the hero's %d" % [Engine.get_process_frames(), boss.life, h.life])
	while t < secs and is_instance_valid(boss) and not boss.dead and h.alive:
		await _picture()
		var dt: float = M.get_process_delta_time()
		t += dt
		var now: float = h.life + h.barrier
		worst = maxf(worst, (last - now) / whole)
		last = now
		if h.life < h.max_life * 0.35 and M.loot.potions > 0:
			M.loot.drink()
			last = h.life + h.barrier
		var id: String = str(B.act["id"]) if B.act != null else ""
		if id != said:
			said = id
			print("SHOREFILM %.1f s (%d) %s, %.1f off, his life %d%%" % [t, Engine.get_process_frames(), id if id != "" else "-", h.world.distance_to(boss.world), 100.0 * boss.life / boss.max_life])
		dark += dt if B.dark > 0.0 else 0.0
		_steer = Vector2.ZERO
		_hand(hand, dt)
		guide._stick(_steer)
	guide._stick(Vector2.ZERO)
	h.auto_attack = false
	h.auto_whirl = false
	print("SHOREFILM DONE at %d: %.1f s, %s; his life %d of %d; worst blow %.0f%%; %.1f s of dark; used %s; struck %s" % [Engine.get_process_frames(), t, "HE IS DEAD" if boss.dead else "time", boss.life, boss.max_life, worst * 100.0, dark, JSON.stringify(B.used), JSON.stringify(B.struck) if "struck" in B else ""])
	var fx = B.fx
	t = 0.0
	while boss.dead and t < 6.4 and is_instance_valid(fx):
		await _picture()
		t += M.get_process_delta_time()
		# (the hero stands where the blow was struck, or a step off if he will fall there, and looks)
		if is_instance_valid(boss):
			var off: Vector2 = h.world - boss.world
			guide._stick(Iso.to_screen(off.x, off.y).normalized() if off.length() < 3.4 and t < 1.6 else Vector2.ZERO)
			h._turn(-off.normalized())
	print("SHOREFILM END at %d: his end %.1f s" % [Engine.get_process_frames(), t])
	if ears != null:
		ears.write(M._arg("soundlog"))


## (a frame, bare, and its picture kept)
func _picture() -> void:
	if M._arg("shorefilm") == "1":
		_strip()
	await M.get_tree().process_frame
	if M._arg("frames") != "":
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_jpg("%s/f_%05d.jpg" % [M._arg("frames"), Engine.get_process_frames()], 0.93)


class Bare extends Node:
	var of
	func _process(_dt: float) -> void:
		of._strip()


var _layers: Array = []
func _strip() -> void:
	if _layers.is_empty():
		_layers = M.get_tree().root.find_children("*", "CanvasLayer", true, false)
		boss.words = []
		boss.carries = []
		if M._touch != null:
			M._touch.set("visible", false)
		if M.prison_anew != null:
			M.prison_anew._next = 26.0
	for c in _layers:
		if is_instance_valid(c):
			c.visible = false
	boss.set_meta("ws_scene", true)
	boss._bar = 0.0
	h.bar_off = true
	if M._monsters.fx != null:
		M._monsters.fx.floaters.clear()
	for d in M.loot._drops:
		if is_instance_valid(d["node"]):
			d["node"].visible = false


## HOW HE LIES (`--what=lies --side=0..7 --far=3 [--by=x,y]`: killed with the anchor stuck in the sand on that side of him, so many tiles off; 0 straight down the picture, on round against the clock): he on his knee, he as he
## strikes, the end; and the end without him and without it, by which the sand between the two can be measured.
func _lies_so() -> void:
	var B = boss.h2
	if M._touch != null:
		M._touch.set_process(false)
	_bare()
	B.fx.lean_ = false
	B.act = null
	B.out_at = Vector2.INF
	boss.state = "chase"
	var way := Vector2.from_angle(PI / 4.0 - int(M._arg("side")) * PI / 4.0)
	var far := float(M._arg("far"))
	var him: Vector2 = B.mid - way * minf(far, 7.4) * 0.5
	# (`--by=1.2,-0.4`: he so far from the stump of the second rib, and it broken)
	if M._arg("by") != "":
		B.columns[1]["hp"] = 0
		him = B.columns[1]["at"] + Vector2(float(M._arg("by").get_slice(",", 0)), float(M._arg("by").get_slice(",", 1)))
	var her: Vector2 = him - way.rotated(0.5) * 2.2
	_at(her, him)
	await _wait_on(0.3)
	B.out_at = him + way * far
	B.bitten = true
	boss.life = 1.0
	boss.hurt(9999.0)
	var name := "s%s_f%s" % [M._arg("side"), M._arg("far")]
	var t := 0.0
	var due := [0.3, 1.2, 2.0, 2.85, 5.0]
	while not due.is_empty():
		h.world = her
		h._place()
		_eye(him + way * far * 0.4, 1.0, 40.0)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		for d in M.loot._drops:
			d["node"].visible = false
		if t >= float(due[0]):
			due.pop_front()
			await _snap("%s_%d" % [name, 5 - due.size()])
	var fx = B.fx
	print("SHORE lies %s: goes over %s turned to %s, back %s" % [name, fx._sinks, fx._turns, fx._back])
	for n in [fx, B.signs, boss]:
		if n != null:
			n.set_process(false)
	boss._sprite.modulate = Color(1, 1, 1, 0)
	await _snap("%s_him" % name)
	boss._sprite.modulate = Color.WHITE
	for k in fx._spr:
		if k == "iron":
			fx._spr[k].visible = false
	await _snap("%s_it" % name)


## THE FIGHT WITH THE ANCHOR, PICTURED MOVE BY MOVE (`--what=irons`; `--pose=chop,whirl` only those; `--each=0.1` every so many seconds, else at the moments named; `--struck=whirl:1.7` for `die`: killed that long into that move): the hero where the move is best seen.
const MOMENTS := {"idle": [0.4], "chop": [0.3, 0.5, 0.62, 0.7, 0.9], "whirl": [0.3, 0.6, 1.0, 1.4, 1.7, 1.8, 1.9, 2.0, 2.08, 2.2, 2.26, 2.3, 2.34, 2.38, 2.42, 2.45, 2.48, 2.53, 2.6, 2.68, 2.78, 2.9, 3.05, 3.3, 3.55, 3.75, 3.95, 4.1, 4.3, 4.5], "spin": [0.3, 0.5, 0.7, 0.9, 1.1, 1.25, 1.4, 1.55, 1.7, 2.6, 3.4],
	"smash": [0.2, 0.36, 0.46, 0.5, 0.54, 0.58, 0.62, 0.66, 0.7, 0.75, 0.79, 0.85, 1.4, 1.95, 2.05, 2.15, 2.25, 2.35, 2.45, 2.6], "tear": [0.25, 0.8, 1.35, 1.6, 1.8, 2.0, 2.2, 2.4, 2.6, 2.8, 3.0, 3.4], "die": [0.1, 0.4, 0.7, 0.9, 1.2, 1.6, 2.1, 2.6, 2.8, 3.0, 3.6]}
func _irons() -> void:
	var B = boss.h2
	var p0: Vector2 = B.mid
	if M._touch != null:
		M._touch.set_process(false)
	_bare()
	var only: Array = Array(M._arg("pose").split(",", false))
	B.fx.lean_ = false
	for id: String in MOMENTS:
		if not only.is_empty() and not only.has(id):
			continue
		B.act = null
		B.out_at = Vector2.INF
		boss.state = "chase"
		var look: float = float(M._arg("look")) if M._arg("look") != "" else {"tear": -45.0, "smash": -45.0, "die": 45.0}.get(id, 0.0)
		var him: Vector2 = p0 + Vector2(-1.6, 0.6)
		var her: Vector2 = him + Vector2.from_angle(deg_to_rad(look)) * {"chop": 3.0, "idle": 3.0, "tear": 6.6, "smash": 5.6}.get(id, 4.6)
		_at(her, him)
		await _wait_on(0.5)
		var t := 0.0
		if id == "die":
			# (`--struck=whirl:1.7`: killed that long into that move)
			var into: PackedStringArray = M._arg("struck").split(":", false)
			if into.size() == 2:
				B._start(boss, into[0], h)
				while B.act != null and float(B.act["t"]) < float(into[1]):
					h.world = her
					h._place()
					_eye(him + (her - him) * 0.35, 1.0, 74.0)
					await M.get_tree().process_frame
			boss.life = 1.0
			boss.hurt(9999.0)
		elif id != "idle":
			B._start(boss, id, h)
			if id == "tear":
				B.out_at = him + (her - him).normalized() * 4.1
				B.fx._heaved = -1
		var n := 0
		var at: Array = MOMENTS[id]
		if M._arg("each") != "":
			at = range(1, 60).map(func(k): return k * float(M._arg("each")))
		while n < at.size() and t < 7.0:
			boss._cd = 9.0
			h.world = her
			h._place()
			_eye(him + (her - him) * 0.35, 1.0, 140.0 if id in ["whirl", "smash"] else 74.0)
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			for d in M.loot._drops:
				d["node"].visible = false
			if t >= float(at[n]):
				n += 1
				await _snap("%s_%02d" % [id, n])
			if B.act == null and id != "die" and id != "idle" or B.act != null and B.act["id"] == "home" and float(B.act["t"]) > 0.95:
				break
	h.lean = Vector2.ZERO
	print("SHORE irons done")
