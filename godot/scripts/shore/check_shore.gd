## THE CHAINED ONE ON HIS SHORE, PICTURED (`--only=chainedshore --chainedshore=1 --bossintros=0 --shots=<dir> --phone=1266x585 --touch=1`): the running game, bare.
##   `--what=five`   the five stills: his hall whole with him on his ring; the end of the chain; the dusk and the hero's prints; the anchor swung; his end (`--still=1,4` only those)
##   `--what=prison` him in the prison as he stands in the first of them, for the same picture beside it (run without `--chainedshore=1`)
##   anything else is check_chained_fight.gd's (poses, play), on this shore.
extends "res://scripts/check_chained_fight.gd"


func _shots() -> void:
	if M._arg("what") == "irons":
		h.unhurt = true
		await _ready_him()
		await _irons()
		return
	if M._arg("what") == "anchor":
		h.unhurt = true
		await _ready_him()
		await _anchor_sign()
		return
	if M._arg("what") == "mobs":
		h.unhurt = true
		await _ready_him()
		await _mobs()
		return
	if not M._arg("what") in ["five", "prison"]:
		await super()
		return
	h.unhurt = true
	await _ready_him()
	if M._touch != null:
		M._touch.set_process(false)
	_bare()
	var only: Array = Array(M._arg("still").split(",", false))
	var B = boss.h2
	var p0: Vector2 = B.post
	if M._arg("what") == "prison":
		await _walks(p0, 1.0, "prison")
		return
	if only.is_empty() or only.has("1"):
		await _walks(p0, 0.7, "1_hall")
		await _walks(p0, 1.0, "1_near")
	if only.is_empty() or only.has("2"):
		await _chain_ends(p0)
	if only.is_empty() or only.has("3"):
		await _dusk(p0)
	if only.is_empty() or only.has("4"):
		await _swung(p0)
	if only.is_empty() or only.has("5"):
		await _ends(p0)
	print("SHORE stills done")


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


## He walks his ring at the end of his chain, the hero stands off and looks.
func _walks(p0: Vector2, zoom: float, name: String) -> void:
	var B = boss.h2
	B.act = null
	B.form = 0
	var r: float = B.leash() - 0.05
	_at(p0 + Vector2(7.4, 1.0), p0 + Vector2.from_angle(-1.75) * r)
	for i in 3:
		await _wait_on(1.1, func(t: float) -> void:
			var a := -1.75 + i * 0.42 + t * 0.42
			var to: Vector2 = p0 + Vector2.from_angle(a) * r
			B._walk(boss, M.get_process_delta_time(), to - boss.world, 1.5, to - boss.world)
			B._tether(boss)
			_eye(p0 + (Vector2(-0.6, -1.6) if zoom < 1.0 else Vector2(1.2, -1.2)), zoom, 30.0))
		await _snap("%s_%d" % [name, i])
		if i == 2:
			print("SHORE %s: pictures in memory %.1f MB, %d things drawn a frame" % [name, Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0, Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)])
		if M._arg("who") == "1" and i == 1:
			for q in M.get_tree().root.find_children("*", "Sprite2D", true, false):
				if q.is_visible_in_tree() and q.texture != null and (q.global_position - boss.global_position).length() < 120.0:
					print("WHO %s %s region %s at %s tr %s z %d par %s" % [q.get_path(), q.texture.get_size(), q.region_rect, q.global_position - boss.global_position, q.get_global_transform().y, q.z_index, q.get_parent().get_script()])
	h.lean = Vector2.ZERO
	h._cam.zoom = Vector2.ONE


## THE END OF THE CHAIN: he runs, it holds him, the anchor leans.
func _chain_ends(p0: Vector2) -> void:
	var B = boss.h2
	_free(0)
	B.form = 0
	boss.life = boss.max_life
	B.given = 0
	B.post = p0
	for go in 3:
		B.act = null
		B.wound = 0.0
		boss.state = "chase"
		var way := Vector2(-0.45, 0.82 + 0.04 * go).normalized()
		_at(B.post + way * 7.3 + Vector2(0, 0.4), B.post - way * 2.6)
		await _wait_on(0.5)
		B._start(boss, "charge", h)
		var t := 0.0
		var got := false
		var n := 0
		while t < 3.6 and (B.act != null):
			_eye(B.post + way * 2.6, 1.0, 40.0)
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			if M._arg("trace") == "1" and Engine.get_process_frames() % 5 == 0:
				print("SHORE go %d t %.2f act %s his %s post %s d %.2f leash %.2f wound %.2f state %s" % [go, t, B.act["id"] if B.act != null else "-", boss.world, B.post, boss.world.distance_to(B.post), B.leash(), B.wound, boss.state])
			if go == 2:
				if B.act != null and B.act["id"] == "charge" and boss.world.distance_to(B.post) > B.leash() - 0.35 and boss.world.dot(way) > B.post.dot(way) and n == 0:
					n = 1
					await _snap("2_runs")
				if B.act != null and B.act["id"] == "yank" and float(B.act["t"]) > [0.0, 0.0, 0.05, 0.1, 0.2, 1.0][mini(n, 5)] and n < 6:
					n += 1
					await _snap("2_held_%d" % n)
	h.lean = Vector2.ZERO


## DUSK: he goes along the way the hero walked.
func _dusk(p0: Vector2) -> void:
	var B = boss.h2
	B.act = null
	B.wound = 0.0
	_free(1)
	B.form = 1
	B.post = p0
	boss.life = boss.max_life * 0.85
	boss.state = "chase"
	_at(p0 + Vector2(3.4, 4.6), p0 + Vector2(-0.6, 1.8))
	B.dark = 20.0
	for b in B.baskets:
		b["lit"] = false
	B.trail.clear()
	await _wait_on(1.2)
	B.trail.clear()
	var way := func(u: float) -> Vector2: return p0 + Vector2(-1.4 + 7.2 * u, 3.7 - 5.4 * u * u + 1.0 * sin(u * 5.0))
	h.world = way.call(0.0)
	h._place()
	var t := 0.0
	var n := 0
	while t < 3.6:
		var u := minf(1.0, t / 2.1)
		var was: Vector2 = h.world
		h.world = way.call(u)
		h._place()
		if u < 1.0:
			h._turn((h.world - was).normalized())
		boss._cd = 9.0
		_eye(p0 + Vector2(2.0, 0.4), 1.0, 34.0)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if t > [1.5, 2.1, 2.7, 3.2, 9.0][mini(n, 4)]:
			n += 1
			await _snap("3_dusk_%d" % n)
	h.lean = Vector2.ZERO
	B.dark = 0.0
	for b in B.baskets:
		b["lit"] = true
	await _wait_on(0.8)


## THE ANCHOR TORN OUT, and swung.
func _swung(p0: Vector2) -> void:
	var B = boss.h2
	B.act = null
	B.dark = 0.0
	_free(1)
	B.form = 1
	boss.life = boss.max_life * 0.85
	B.fell = -1.0
	boss.state = "chase"
	_at(p0 + Vector2(6.4, -0.6), p0 + Vector2(1.6, 0.6))
	await _wait_on(0.4)
	B._start(boss, "tear", h)
	var n := 0
	var t := 0.0
	while B.act != null and t < 4.0:
		h.world = p0 + Vector2(6.4, -0.6)
		h._place()
		_eye(p0 + Vector2(1.6, 0.0), 1.0, 60.0)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if B.act != null and B.act["id"] == "tear" and float(B.act["t"]) > [0.95, 1.45, 1.62, 1.78, 2.3, 99.0][mini(n, 5)]:
			n += 1
			await _snap("4_torn_%d" % n)
	for move in [["slam", [0.3, 0.55, 0.66, 0.76, 0.84, 0.92, 0.97, 1.02, 1.3]], ["towed", [0.7, 1.0, 1.3, 1.7, 2.1]]]:
		B.act = null
		boss.state = "chase"
		_at(p0 + Vector2(4.6, -1.6), p0 + Vector2(-0.6, 0.6))
		await _wait_on(0.7)
		B._start(boss, move[0], h)
		B.act["s"] = 1.0
		n = 0
		var c := 0.0
		while B.act != null and c < 4.0 and n < (move[1] as Array).size():
			h.world = p0 + Vector2(4.6, -1.6)
			h._place()
			_eye(p0 + Vector2(1.6, -0.8), 1.0, 84.0)
			await M.get_tree().process_frame
			c += M.get_process_delta_time()
			if c >= float(move[1][n]):
				n += 1
				await _snap("4_%s_%d" % [move[0], n])
	h.lean = Vector2.ZERO


## HIS END.
func _ends(p0: Vector2) -> void:
	var B = boss.h2
	B.act = null
	_free(2)
	B.form = 2
	if B.fell < 0.0:
		B.fell = 0.0
	boss.state = "chase"
	_at(p0 + Vector2(-2.0, 3.4), p0 + Vector2(-3.6, 1.0))
	B.fx._stone = Vector3(p0.x - 6.0, p0.y - 0.4, 13.0)
	await _wait_on(0.8)
	B.fx.lean_ = M._arg("eye") == ""
	boss.life = 1.0
	boss.hurt(9999.0)
	var t := 0.0
	var n := 0
	while t < 12.5:
		if is_instance_valid(boss) and not B.fx.lean_:
			_eye(Vector2(maxf(boss.world.x, 27.0), boss.world.y) + Vector2(0.8, 0.0), 1.0, 40.0)
		for d in M.loot._drops:
			d["node"].visible = false
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if t > 0.5 + n * 0.4:
			n += 1
			await _snap("5_end_%02d" % n)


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
	boss.visible = false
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


## THE SIGN OF THE ANCHOR'S FALL, MEASURED (`--what=anchor`): he throws it from four sides, near and far; at six tenths of the warning and just before the blow the game is held, and the floor taken with the sign
## and without: how much of what the blow strikes (chained_fight.gd slammed) lies under the sign; how much of the sign lies where nothing strikes. Then where the anchor lies against its shade. Pictures: anchor_<n>_<when>.png
func _anchor_sign() -> void:
	var B = boss.h2
	var p0: Vector2 = B.post
	if M._touch != null:
		M._touch.set_process(false)
	_bare()
	var n := 0
	for q in [[Vector2(-1.5, 0.5), Vector2(3.0, 2.5)], [Vector2(3.5, 1.0), Vector2(-3.4, 1.4)], [Vector2(-2.0, -3.4), Vector2(3.6, -2.6)], [Vector2(2.6, 4.6), Vector2(0.4, -2.6)]]:
		B.act = null
		boss.state = "chase"
		B.fell = 0.0
		_free(2)
		B.form = 2
		B.stone = 2
		boss.life = boss.max_life * 0.3
		boss.world = p0 + q[0]
		h.world = p0 + q[1]
		h._place()
		boss.face = (h.world - boss.world).normalized()
		await _hush(0.5)
		B._start(boss, "slam", h)
		for when: float in [0.3, 0.6, 0.95]:
			while float(B.act["t"]) < when * float(B.SLAM["hit"]):
				await M.get_tree().process_frame
			await _snap("anchor_%d_%d" % [n, int(when * 100.0)])
			if when < 0.5:
				continue
			M.get_tree().paused = true
			var pics: Array = []
			var signs = B.fx.get_parent().find_children("*", "Node2D", true, false).filter(func(x): return x.get_script() != null and "signs" in str(x.get_script().resource_path))
			# (a third with the floor there all of one colour: what is not of it is hidden by something that stands, and is not counted)
			var plain := ShaderMaterial.new()
			var sh := Shader.new()
			sh.code = "shader_type canvas_item; render_mode unshaded; void fragment() { COLOR = vec4(1.0, 0.0, 1.0, 1.0); }"
			plain.shader = sh
			for on in [1, 0, 2]:
				h.visible = false
				boss.visible = false
				for x in signs:
					x._anchor.visible = on > 0
					if on == 2:
						x.set_meta("own", x._anchor.top.material)
						x._anchor.top.material = plain
				await RenderingServer.frame_post_draw
				await RenderingServer.frame_post_draw
				pics.append(M.get_viewport().get_texture().get_image())
			h.visible = true
			boss.visible = true
			for x in signs:
				x._anchor.visible = true
				x._anchor.top.material = x.get_meta("own")
			var to: Transform2D = B.fx.get_viewport_transform().affine_inverse()
			var struck := 0
			var told := 0
			var beyond := 0
			for y in range(0, pics[0].get_height(), 2):
				for x in range(0, pics[0].get_width(), 2):
					var w := Iso.to_world(to * Vector2(x, y))
					var now: bool = pics[0].get_pixel(x, y) != pics[1].get_pixel(x, y)
					var bare: Color = pics[2].get_pixel(x, y)
					if B.slammed(boss, w, 0.0) and M.map.open_at(floori(w.x), floori(w.y)) and bare.r > 0.9 and bare.g < 0.1 and bare.b > 0.9:
						struck += 1
						told += 1 if now else 0
					elif now:
						beyond += 1
			print("ANCHOR %d at %d of 100: %.1f of 100 of what is struck lies under the sign; the sign is %.2f of it larger; %.1f tiles off" % [n, int(when * 100.0), 100.0 * told / maxf(1.0, struck), float(beyond) / maxf(1.0, struck), boss.world.distance_to(B.act["at"])])
			M.get_tree().paused = false
		while B.act != null and float(B.act["t"]) < 1.3:
			if float(B.act["t"]) > 1.1 and B.act.has("lay"):
				var on2: Vector2 = B.act["at"]
				var flat := Vector2(B.fx._stone_u.x, B.fx._stone_u.y).normalized()
				print("ANCHOR %d lies %.2f tiles from its shade's middle, turned %.1f degrees from it" % [n, Vector2(B.fx._stone.x, B.fx._stone.y).distance_to(on2), rad_to_deg(absf(flat.angle_to(boss.world - on2)))])
				await _snap("anchor_%d_lies" % n)
				break
			await M.get_tree().process_frame
		n += 1
	print("ANCHOR DONE")


## THE FIGHT WITH THE ANCHOR, PICTURED MOVE BY MOVE (`--what=irons`; `--pose=chop,whirl` only those; `--each=0.1` every so many seconds, else at the moments named): the hero where the move is best seen.
const MOMENTS := {"idle": [0.4], "chop": [0.3, 0.5, 0.62, 0.7, 0.9], "whirl": [0.3, 0.6, 1.0, 1.2, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 2.0, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6], "spin": [0.3, 0.5, 0.7, 0.9, 1.1, 1.25, 1.4, 1.55, 1.7, 2.6, 3.4],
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
