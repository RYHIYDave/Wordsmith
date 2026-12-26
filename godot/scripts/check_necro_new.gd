## THE NEW NECROMANCER WHERE SHE STANDS OUTSIDE A FIGHT (`--only=necrofilm --part=places --cls=necromancer --necronew=1 --shots=<dir>`): on the choice of heroes, small among the others and large
## when chosen; in town, standing and walking; in the bag. With each scythe she can carry (`--arms=first,field,bone,grave`; none said: the one she comes with). A picture of each, and one line for each.
## `--part=sums --sums=<dir of <arm>.md5>`: every sheet of hers laid together with each scythe she finds, its sum held against the bake's (tools/necro_new_b_arms_bake.ts check), how long each took.
## `--part=boss --floors=3,5`: made ready for the floor, before its boss, she fights him to his end by her taps, her hold and her great move in turn; three pictures of each fight.
extends RefCounted

const Cards := preload("res://scripts/class_cards.gd")
const Arms := preload("res://scripts/heroes/six_arms.gd")
const Iso := preload("res://scripts/iso.gd")
const Six := preload("res://scripts/heroes/six.gd")
const BASE := {"field": "Field Scythe", "bone": "Bone Scythe", "grave": "Grave Scythe"}

var M
var h
var dir := ""


func _go(secs: float) -> void:
	for i in int(secs * 30.0):
		await M.get_tree().process_frame


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


func _line(ok: bool, what: String) -> void:
	print("NECRONEW %s: %s" % ["OK" if ok else "WRONG", what])


## The scythe `a` put in her hands, as a piece found is.
static func carry(m, hero, a: String) -> void:
	var it: Dictionary = (m.loot._starters["necromancer"] as Dictionary).duplicate(true)
	if BASE.has(a):
		it.merge({"base": BASE[a], "name": BASE[a], "rarity": 1, "ilvl": 9}, true)
		it.erase("first")
	m.loot.gear["mainhand"] = it
	m.loot.derive()
	hero.dress(it)


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	await _go(1.0)
	if M._arg("part") == "sums":
		_sums(M._arg("sums"))
		return
	if M._arg("part") == "wayhome":
		await _way_home()
		return
	if M._arg("part") == "boss":
		for f in M._arg("floors").split(",", false):
			await _boss(int(f))
		print("NECRONEW DONE")
		return
	await _card()
	var arms: Array = Array(M._arg("arms").split(",")) if M._arg("arms") != "" else ["first"]
	M.go_to("town", "start")
	await _go(3.0)
	for a in arms:
		carry(M, h, a)
		# (nobody talks to her now)
		if M.talk != null and is_instance_valid(M.talk):
			M.talk.close()
		h.auto_dir = Vector2(0.9, 0.44)
		await _go(0.3)
		h.auto_dir = Vector2.ZERO
		await _go(0.6)
		await _snap("town_%s" % a)
		_line(h.art.place_now == "town" and h.art.lists.has("stand"), "in town with %s: over her own pictures lies %s" % [a, "nothing" if h.art.over == null else h.art.over._group_of])
		h.auto_dir = Vector2(-1.0, 0.0)
		await _go(0.5)
		await _snap("town_%s_walk" % a)
		h.auto_dir = Vector2(0.9, 0.44)
		await _go(0.5)
		h.auto_dir = Vector2.ZERO
		M._inv.toggle()
		await _go(0.8)
		await _snap("bag_%s" % a)
		_line(M._inv.visible, "the bag open, %s in it" % a)
		M._inv.toggle()
		await _go(0.4)
	print("NECRONEW DONE")


## The choice of heroes with her chosen; whether her blade is whole in both her windows.
func _card() -> void:
	Six.OPEN = true
	var layer := CanvasLayer.new()
	layer.layer = 60
	var cc = Cards.new()
	cc.main = M
	cc.sfx = M.sfx
	cc.saves = {}
	cc.one_life = true
	cc.no_mode = true
	layer.add_child(cc)
	M.add_child(layer)
	await _go(0.5)
	cc.chosen = "necromancer"
	await _go(1.0)
	await _snap("card")
	var Ly: Dictionary = cc._layers["necromancer"]
	var f: Dictionary = cc._fig["necromancer"]["shown"]
	var p: Dictionary = f["part"]
	# (her picture's box may stand a little out of the window, clear: her dots may not)
	var tight := _dots(f["tex"])
	for q in [["small", Ly], ["large", cc._nu.big]]:
		var root: Node2D = q[1]["root"]
		var clip: Control = q[1]["clip"]
		var at := Rect2(root.position + (tight.position - Vector2(p["ax"], p["ay"]) * 2.0) * root.scale * 2.0, tight.size * root.scale * 2.0)
		_line(Rect2(Vector2.ZERO, clip.size).encloses(at), "on her card, %s: she lies at %s of %s, %.2f to a dot" % [q[0], at, clip.size, root.scale.x * 2.0])
	layer.queue_free()
	await M.get_tree().process_frame


## Where in a picture its dots are.
func _dots(t: AtlasTexture) -> Rect2:
	var img: Image = preload("res://scripts/ink.gd").image(t)
	return Rect2(img.get_used_rect())


## One boss, from his waking to his end (each of her blows a twelfth of his life at the least, so that it has one).
func _boss(f: int) -> void:
	const Iso := preload("res://scripts/iso.gd")
	M.set_class("necromancer", true)
	preload("res://scripts/save.gd").restore_run(M, M.trial_run("necromancer", f))
	M.loot.derive()
	await M.go_to("floor%d" % f, "down")
	await M._wait(1.5)
	h.unhurt = true
	h.life = h.max_life
	var b = M._d_boss()
	if b == null:
		_line(false, "floor %d has no boss" % f)
		return
	h.world = M._free_near(b.world + b.face * 4.0)
	h._place()
	b.waits = false
	b.wake_up()
	var name: String = str(b.def.get("name", "?"))
	for k in 30 * 30:
		await M.get_tree().process_frame
		if k > 60 and h.scene_pace <= 0.0 and (b.cine == null or not is_instance_valid(b.cine)):
			break
	b.max_life = minf(b.max_life, 4000.0)
	b.life = b.max_life
	var t := 0.0
	var big_at := 4.0
	var lifted := -1.0
	var pics := 0
	var wheels := 0
	var most := 0
	var was: float = b.life
	while t < 120.0 and is_instance_valid(b) and not b.dead:
		await M.get_tree().process_frame
		t += 1.0 / 30.0
		h.life = h.max_life
		var to: Vector2 = b.world - h.world
		h.auto_dir = Iso.to_screen(to.x, to.y).normalized() if to.length() > 1.7 and lifted < 0.0 else Vector2.ZERO
		h.auto_attack = lifted < 0.0 and to.length() < 2.4
		h.auto_whirl = lifted < 0.0 and fmod(t, 5.0) < 0.1
		if lifted < 0.0 and t > big_at and to.length() < 6.0:
			lifted = t
			h.aim_hold.start(to, "test")
		elif lifted >= 0.0 and t - lifted < 2.5:
			if h.big.held():
				h.aim_hold.aim(to.normalized() * minf(7.0, to.length() + 1.0), -1.0, 7.0)
		elif lifted >= 0.0:
			h.aim_hold.let_go()
			lifted = -1.0
			big_at = t + 9.0
		wheels = maxi(wheels, h.kit.wheels.size())
		most = maxi(most, h.kit.up())
		if was - b.life > 0.5:
			b.life = minf(b.life, was - b.max_life / 240.0)
		was = b.life
		if pics < 3 and t > [1.5, 6.9, 14.0][pics]:
			await _snap("boss_%d_%d" % [f, pics])
			pics += 1
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	h.aim_hold.clear()
	_line(not is_instance_valid(b) or b.dead, "floor %d, %s: %s after %.0f s; her wheel out %s; of her dead up at once %d; the scythe in her hands %s" % [f, name, "down" if not is_instance_valid(b) or b.dead else "still up", t, wheels > 0, most, M.loot.gear.get("mainhand", {}).get("base", "?")])
	await _go(1.5)


func _sums(from: String) -> void:
	var her = load("res://scripts/heroes/six_art.gd").of("necromancer", "dungeon")
	for q in [["field", "spine"], ["bone", "moon"], ["grave", "thorn"]]:
		if not FileAccess.file_exists("%s/%s.md5" % [from, q[0]]):
			continue
		var want := FileAccess.get_file_as_string("%s/%s.md5" % [from, q[0]]).split("\n")
		var t0 := Time.get_ticks_usec()
		her.hold_weapon(q[1])
		var a = her.over
		a._open()
		var open := (Time.get_ticks_usec() - t0) / 1000.0
		var wrong := 0
		var most := 0.0
		var all := 0.0
		var n := 0
		for p in want.size():
			if want[p] == "-":
				continue
			var t1 := Time.get_ticks_usec()
			var tex: Texture2D = a._laid(p)
			var ms := (Time.get_ticks_usec() - t1) / 1000.0
			all += ms
			most = maxf(most, ms)
			n += 1
			var c := HashingContext.new()
			c.start(HashingContext.HASH_MD5)
			c.update(tex.get_image().get_data())
			if c.finish().hex_encode() != want[p]:
				wrong += 1
		# (her own sheet taken in as it always was, for the sake of comparing)
		var t2 := Time.get_ticks_usec()
		for p in want.size():
			if want[p] != "-":
				load("%s/%s" % [her._dir, her._packs[p]["sheet"]])
		var plain := (Time.get_ticks_usec() - t2) / 1000.0
		_line(wrong == 0, "%s: %d sheets laid together, %d not as the bake has them; %.1f ms to open, %.1f ms a sheet, the longest %.1f (her own plain sheet: %.1f ms)" % [q[1], n, wrong, open, all / maxi(1, n), most, plain / maxi(1, n)])
	print("NECRONEW DONE")


## `--part=wayhome --portal=1 --townanew=1`: thrown home out of the wheel in the castle hall: way_<frame>.png, `--many=` (75) of them, every one (`--every=2`: every second); the hall without her:
## hall.png; with the scythe `--arms=` in her hands. (`--fixed-fps 60`: frame 2n shows picture n of hers in its middle.)
## With `--real=1 --portalrun=1`: out of level 1, won, by the game's own way, all over the screen as it is: real_<frame>.png.
func _way_home() -> void:
	M.loot.taught = true
	M.loot.quest_given = true
	M.loot.ring_lit = true
	if M._arg("real") != "":
		await _way_home_real()
		return
	# (`--town=camp`, `--town=rim`: the two she comes home to later)
	var town: String = M._arg("town") if M._arg("town") != "" else "town"
	await M.go_to(town, "gate" if town == "town" else "start")
	var P = M.town.portal
	P.nearer = false
	# (nothing over the picture)
	var bare := func() -> void:
		for n in M.get_children():
			if n is CanvasLayer:
				n.visible = false
		if M.town.get("_names") != null:
			M.town._names.visible = false
		if M.quest610 != null and M.quest610._marks != null:
			M.quest610._marks.modulate.a = 0.0
		if M._touch != null:
			M._touch.modulate.a = 0.0
	if M._arg("arms") != "":
		carry(M, h, M._arg("arms"))
	h.world = Vector2(P.at.x + P.LANDS.x, P.at.y + P.LANDS.y)
	h._place()
	await _go(1.5)
	if M.talk != null and is_instance_valid(M.talk):
		M.talk.close()
	var to := func(w: Vector2) -> Vector2: return (P.get_viewport_transform() * P.get_global_transform() * Iso.to_screen(w.x, w.y)).snapped(Vector2(0.1, 0.1))
	print("WAY the wheel's foot on the screen %s, a tile on %s, where she stands %s" % [to.call(Vector2(P.at.x, P.at.y)), to.call(Vector2(P.at.x, P.at.y + 1.0)), to.call(h.world)])
	h.visible = false
	bare.call()
	await _go(0.1)
	await _snap("hall")
	h.visible = true
	var each := maxi(1, int(M._arg("every")))
	P.rest()
	P.come_out()
	for k in int(M._arg("many")) if M._arg("many") != "" else 75:
		bare.call()
		await RenderingServer.frame_post_draw
		if k % each == 0:
			M.get_viewport().get_texture().get_image().save_png("%s/way_%03d.png" % [dir, k])
			print("WAY %d at %.3f s: %s" % [k, P._thrown, "herself, %s" % [h.kit.get("_shown") if h.kit != null else ""] if h.visible else "thrown, at %s, %.1f high" % [(P._flyer_at - Vector2(P.at.x, P.at.y)).snapped(Vector2(0.01, 0.01)), P._flyer_z]])
		await M.get_tree().process_frame


func _way_home_real() -> void:
	M.portal = preload("res://scripts/portal_run.gd").fresh()
	await M.go_to("floor1", "stairs")
	h.unhurt = true
	await _go(1.0)
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m):
			M._monsters.take_off(m)
	M.floor_won()
	M.go_home()
	var t0 := Time.get_ticks_msec()
	while (not M.is_home(M.place) or M._going) and Time.get_ticks_msec() - t0 < 60000:
		await M.get_tree().process_frame
	var P = M.town.portal
	var each := maxi(1, int(M._arg("every")))
	var was := ""
	for k in int(M._arg("many")) if M._arg("many") != "" else 150:
		await RenderingServer.frame_post_draw
		var now := "%s, she %s, held %s" % [P.state, "herself" if h.visible else "not herself", h.scene_pace > 0.0]
		if now != was:
			print("WAY %d at %.3f s: %s" % [k, P._thrown, now])
			was = now
		if k % each == 0:
			M.get_viewport().get_texture().get_image().save_png("%s/real_%03d.png" % [dir, k])
		await M.get_tree().process_frame
	print("WAY sounds: %s" % " ".join(P.told.map(func(q): return "%s %.2f" % [q[1], q[0]])))
