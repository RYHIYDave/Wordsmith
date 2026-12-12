## THE WORDS THE PAID HEROES UNLOCK: FILMS FOR HIM (docs/design/class_words.md; pictures first). With the switch on and the stand-in
## shop, every hero bought: `--only=classwordsfilm --part=<smoke|charge|hex> --paid=1 --shop=fake --owned=warlock,tinkerer,brawler
## --classwords=1 --frames=1 --shots=<dir>` (with `--fixed-fps 30`). Every picture kept (<dir>/frames/00001.jpg ...) for ffmpeg at
## 30 a second; stills of each moment in <dir>.
##   smoke:  the Tinkerer, floor 2's pack. SMOKING in front: his vial smokes what it hits; he steps back and the smoked lose him, and
##           their blows miss. Behind: of Smoke, a Smoke Cloud; standing in it, those outside cannot target him.
##   charge: the Brawler, floor 2's pack. CHARGING in front: a punch from 4 tiles off lunges him in, the harder blow; a wall in the
##           way stops him. Behind: of the Unstoppable, 2 s unmoved, unslowed, unstopped, 20% less harm.
##   hex:    the Warlock, floor 1, his owner's game: a word falls where a skeleton dies, Hexing, and he takes it up.
extends RefCounted

const CW := preload("res://scripts/class_words.gd")

var M
var h
var dir := ""
var _title: Label
var _sub: Label
var _grab_n := 0
var _grabbing := false
var _at := Vector2.ZERO
var _hold := true


func _labels() -> void:
	var layer := CanvasLayer.new()
	layer.layer = 120
	M.add_child(layer)
	var back := ColorRect.new()
	back.color = Color(0.02, 0.03, 0.06, 0.8)
	back.size = Vector2(1920, 64)
	layer.add_child(back)
	_title = Label.new()
	_title.position = Vector2(16, 4)
	_title.add_theme_font_size_override("font_size", 26)
	_title.add_theme_color_override("font_color", Color(1, 1, 1))
	layer.add_child(_title)
	_sub = Label.new()
	_sub.position = Vector2(16, 36)
	_sub.add_theme_font_size_override("font_size", 18)
	_sub.add_theme_color_override("font_color", Color(0.62, 0.96, 1.0))
	layer.add_child(_sub)
	M.get_tree().process_frame.connect(_keep)


func _keep() -> void:
	if _hold:
		h.world = _at


func _grab() -> void:
	if not _grabbing:
		return
	_grab_n += 1
	var img: Image = M.get_viewport().get_texture().get_image()
	if img.get_width() != 1920:
		img.resize(1920, 1080, Image.INTERPOLATE_NEAREST)
	img.save_jpg("%s/frames/%05d.jpg" % [dir, _grab_n], 0.92)


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	var img: Image = M.get_viewport().get_texture().get_image()
	img.save_png("%s/%s.png" % [dir, name])


func _say(t: String, s: String) -> void:
	_title.text = t
	_sub.text = s


func _calm() -> void:
	h.life = h.max_life
	h._whirl_cd = 0.0
	h._lunge_cd = 0.0
	if h.kit != null:
		h.kit.cd = [0.0, 0.0, 0.0]
		h.kit.charges = h.kit.max_charges.duplicate()
		h.kit.swing_t = 0.0
		h.kit.attack = {}
		h.kit.windup = {}
		h.kit.queued = {}


func _hero(cls: String) -> void:
	M.set_class(cls, true)
	M._kit_look()
	h.loadout.set_level(20, true)
	h.loadout.limit = "cooldown"
	if h.kit != null:
		h.kit.limit_changed()
	M._w_put(h, 0, "front", [])
	h.loadout.refresh()
	M._w_reset(h)
	h.stats["life_regen"] = 0.0
	h.unhurt = true
	_at = M._w_home
	h._turn(M._w_face)
	_calm()


func _walk(to: Vector2, secs: float) -> void:
	var from := _at
	var n := maxi(1, roundi(secs * 30.0))
	for k in n:
		_at = from.lerp(to, (k + 1) / float(n))
		h._turn((to - from).normalized() if (to - from).length() > 0.01 else M._w_face)
		await M.get_tree().process_frame
	h._turn(M._w_face)


## Monsters of the pack out of the way but `keep`.
func _only(keep: Array) -> void:
	for m in M._w_pack:
		if not keep.has(m):
			m.world = Vector2(-999.0, -999.0)
			m.state = "recover"
			m._t = 1e9
			m._cd = 1e9


func _fighting(m, at: Vector2, speed := 1.4) -> void:
	m.world = at
	m.speed = speed
	m.state = "chase"
	m._cd = 0.6
	m._t = 0.0
	m.max_life = 1e6
	m.life = 1e6
	m.visible = true
	m.dead = false


func _stop(m) -> void:
	m.state = "recover"
	m._t = 1e9
	m._cd = 1e9
	m.speed = 0.0


func run(main, hero, out_dir: String) -> void:
	M = main
	h = hero
	dir = out_dir
	M.loot.taught = true
	_labels()
	if M._arg("frames") == "1":
		DirAccess.make_dir_recursive_absolute(dir + "/frames")
		_grabbing = true
		RenderingServer.frame_post_draw.connect(_grab)
	match M._arg("part"):
		"smoke":
			await _smoke()
		"charge":
			await _charge()
		"blind":
			await _blind()
	_say("", "")
	print("CLASSWORDSFILM: %d pictures kept" % _grab_n)
	_grabbing = false
	_hold = false


# --- Smoking, the Tinkerer ---

func _smoke() -> void:
	_hero("tinkerer")
	var face: Vector2 = M._w_face
	var across := Vector2(-face.y, face.x)
	var P: Array = M._w_pack
	var a = P[0]
	var b = P[1]
	_only([a, b])
	M._w_put(h, 0, "front", ["smoking"])
	h.loadout.refresh()
	_fighting(a, M._spot_near(M._w_home + face * 3.0 + across * 0.8, 0.0, M._w_home + face * 3.0), 0.0)
	_fighting(b, M._spot_near(M._w_home + face * 3.0 - across * 0.8, 0.0, M._w_home + face * 3.0), 0.0)
	_stop(a)
	_stop(b)
	_say("SMOKING, IN FRONT (the Tinkerer's word)", "his vial blasts the left one: it is Smoked")
	await M._wait(0.7)
	_calm()
	h.kit._use_basic(a.world)
	await M._wait(0.45)
	await _snap("smoke_1_puff")
	await M._wait(0.6)
	_say("SMOKING, IN FRONT (the Tinkerer's word)", "he steps back: the Smoked one has lost him beyond 2 tiles; the other comes on")
	_at = M._spot_near(M._w_home - face * 2.0, 0.0, M._w_home)
	for m in [a, b]:
		m.speed = 1.4
		m.state = "chase"
		m._cd = 0.3
		m._t = 0.0
	h.cw.smoked[a.get_instance_id()]["t"] = 6.0
	await M._wait(1.6)
	await _snap("smoke_2_lost")
	_say("SMOKING, IN FRONT (the Tinkerer's word)", "Smoked, its blows miss him about 40% of the time")
	_stop(b)
	b.world = Vector2(-999.0, -999.0)
	a.world = M._spot_near(_at + face * 0.9, 0.0, _at + face)
	a.state = "chase"
	a._cd = 0.0
	a.speed = 1.4
	var t := 0.0
	while t < 2.6:
		h.cw.smoked[a.get_instance_id()]["t"] = 3.0
		h.life = h.max_life
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	await _snap("smoke_3_miss")
	# behind
	_stop(a)
	h.cw.fresh_place()
	M._w_put(h, 0, "front", [])
	M._w_put(h, 0, "behind", ["smoking"])
	h.loadout.refresh()
	_at = M._w_home
	a.world = M._spot_near(M._w_home + face * 4.5 + across * 0.5, 0.0, M._w_home + face * 4.0)
	b.world = M._spot_near(M._w_home + face * 4.5 - across * 1.2, 0.0, M._w_home + face * 4.0)
	_stop(b)
	_say("of SMOKE, BEHIND", "his vial leaves a Smoke Cloud where it lands, for 4 seconds")
	await M._wait(0.5)
	_calm()
	h.kit._use_basic(_at + face * 0.6)
	await M._wait(0.9)
	await _snap("smoke_4_cloud")
	_say("of SMOKE, BEHIND", "standing in it, those outside cannot target him: they wait at its edge")
	for m in [a, b]:
		m.speed = 1.4
		m.state = "chase"
		m._cd = 0.0
		m._t = 0.0
	if not h.cw.clouds.is_empty():
		_at = Vector2(h.cw.clouds[0]["x"], h.cw.clouds[0]["y"])
	await M._wait(2.2)
	await _snap("smoke_5_hidden")
	await M._wait(0.6)
	_stop(a)
	_stop(b)


# --- a monster's Smoking and Charging (stills) ---

func _blind() -> void:
	_hero("warrior")
	var face: Vector2 = M._w_face
	var P: Array = M._w_pack
	var a = P[0]
	_only([a])
	_fighting(a, M._spot_near(M._w_home + face * 0.9, 0.0, M._w_home + face), 1.2)
	a.words = ["smoking"]
	a.half = []
	a._cd = 0.0
	h.unhurt = false
	_say("SMOKING, ON A MONSTER", "its blow blinds him: a dark vignette, 1.5 seconds")
	var t := 0.0
	while h.cw.blind_t <= 0.0 and t < 6.0:
		h.life = h.max_life
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	await M._wait(0.25)
	await _snap("blind_1_vignette")
	await M._wait(0.6)
	await _snap("blind_2_vignette_late")
	_stop(a)
	a.words = ["charging"]
	h.cw.blind_t = 0.0
	await M._wait(1.6)
	_say("CHARGING, ON A MONSTER", "it lunges at him before its blow (the enemy's pink streak)")
	a.world = M._spot_near(M._w_home + face * 4.0, 0.0, M._w_home + face * 4.0)
	a.state = "chase"
	a._cd = 0.0
	a.cw_again = 0.0
	a.speed = 1.2
	var n0: int = int(M.fx.seen.get("cwFoeLunge", 0))
	t = 0.0
	while int(M.fx.seen.get("cwFoeLunge", 0)) == n0 and t < 3.0:
		h.life = h.max_life
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	await M._wait(0.1)
	await _snap("foe_lunge")
	_stop(a)


# --- Charging, the Brawler ---

func _charge() -> void:
	_hero("brawler")
	var face: Vector2 = M._w_face
	var across := Vector2(-face.y, face.x)
	var P: Array = M._w_pack
	var a = P[0]
	_only([a])
	M._w_put(h, 0, "front", ["charging"])
	h.loadout.refresh()
	_fighting(a, M._spot_near(M._w_home + face * 4.2, 0.0, M._w_home + face * 4.0), 0.0)
	_stop(a)
	a.max_life = 1e6
	a.life = 1e6
	_say("CHARGING, IN FRONT (the Brawler's word)", "a punch from 4 tiles off: he lunges in first, up to 3 tiles")
	await M._wait(0.8)
	_calm()
	_hold = false
	var w0: Vector2 = h.world
	await _punch(a)
	await M._wait(0.06)
	print("CLASSWORDSFILM: lunged %.2f tiles" % w0.distance_to(h.world))
	await _snap("charge_1_lunge")
	await M._wait(0.5)
	_say("CHARGING, IN FRONT (the Brawler's word)", "a lunge of 2 tiles or more: that blow hits 25% harder")
	await M._wait(0.9)
	await _snap("charge_2_hit")
	_hold = true
	_at = M._w_home
	a.world = M._spot_near(M._w_home + face * 4.2 + across * 0.4, 0.0, M._w_home + face * 4.0)
	await M._wait(0.4)
	_calm()
	_hold = false
	await _punch(a)
	await M._wait(1.2)
	_hold = true
	_at = h.world
	# (a wall in the way: he stops at it)
	var wl := _wall_line()
	if not wl.is_empty():
		_at = wl["a"]
		h.world = _at
		a.world = wl["a"] + wl["d"] * 3.6
		h._turn(wl["d"])
		_say("CHARGING, IN FRONT (the Brawler's word)", "something solid in the way (here a well): the lunge stops at it, never through it")
		await M._wait(0.8)
		_calm()
		_hold = false
		await _punch(a)
		await M._wait(1.3)
		await _snap("charge_wall")
		_hold = true
		_at = h.world
	# behind
	M._w_put(h, 0, "front", [])
	M._w_put(h, 0, "behind", ["charging"])
	h.loadout.refresh()
	_at = M._w_home
	a.world = M._spot_near(M._w_home + face * 0.9, 0.0, M._w_home + face)
	a.stagger_t = 0.0
	a.stagger_cd = 0.0
	_say("of the UNSTOPPABLE, BEHIND", "each use: 2 seconds unstoppable, 20% less harm")
	await M._wait(0.5)
	_calm()
	_hold = false
	await _punch(a)
	await M._wait(0.4)
	await _snap("charge_3_unstoppable")
	_say("of the UNSTOPPABLE, BEHIND", "no knockback, slow or stop takes hold")
	await M._wait(1.0)
	_hold = true
	_at = h.world
	var to: Vector2 = M._spot_near(_at - face * 3.0 + across * 1.0, 0.0, _at)
	_say("of the UNSTOPPABLE, BEHIND", "a bull that cannot be stopped")
	_calm()
	h._boons(0)
	await _walk(to, 3.0 / (h.walk_pace()))
	await _snap("charge_4_run")
	await M._wait(1.6)
	_stop(a)


## A spot near him on open floor with a wall 1.2 to 2 tiles on, and floor again behind it: {a, d}.
func _wall_line() -> Dictionary:
	var map = M._monsters.map
	var hw: Vector2 = M._w_home
	var best := {}
	var bd := INF
	for ty in range(1, map.h - 1):
		for tx in range(1, map.w - 1):
			var a := Vector2(tx + 0.5, ty + 0.5)
			if a.distance_to(hw) > 14.0 or a.distance_to(hw) >= bd or not h._clear(a.x, a.y):
				continue
			for d in [Vector2(1, 0), Vector2(0, 1), Vector2(-1, 0), Vector2(0, -1)]:
				var far := 0.0
				while far < 3.0 and h._clear(a.x + d.x * (far + 0.1), a.y + d.y * (far + 0.1)):
					far += 0.1
				var t: Vector2 = a + d * 3.6
				if far >= 1.2 and far <= 2.0 and h._clear(t.x, t.y):
					best = {"a": a, "d": d}
					bd = a.distance_to(hw)
	return best


## A punch of his at `a`: his taps filling a globe, as his punches are thrown (heroes/brawler.gd _fill), until a punch begins.
func _punch(a) -> void:
	for k in 4:
		if not h.kit.mv.is_empty() or not h.kit.queue.is_empty():
			break
		h.kit._press("tap", a.world)
		await M.get_tree().process_frame
	var t := 0.0
	while h.kit.mv.is_empty() and t < 0.6:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


# --- Hexing found, the Warlock on floor 1 ---

func run_hex(main, hero, out_dir: String) -> void:
	M = main
	h = hero
	dir = out_dir
	_labels()
	_hold = false
	M.loot.taught = true
	M.loot.ring_lit = true
	M.loot.body_searched = true
	M.loot.quest_given = true
	M.set_class("warlock", true)
	await M.go_to("floor1", "down")
	await M._wait(1.2)
	M._kit_look()
	if M.sight != null:
		M.sight.see_all()
	h.walked = 50.0
	h.unhurt = true
	M.settle_class_words()
	await M._wait(0.6)
	if M._arg("frames") == "1":
		DirAccess.make_dir_recursive_absolute(dir + "/frames")
		_grabbing = true
		RenderingServer.frame_post_draw.connect(_grab)
	# (one monster near him, the rest put away)
	var m = null
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.dead and not o.boss and not o.elite and (m == null or o.world.distance_to(h.world) < m.world.distance_to(h.world)):
			m = o
	for o in M._monsters.list:
		if is_instance_valid(o) and o != m:
			o.queue_free()
	var face: Vector2 = h.face
	var spot: Vector2 = M._spot_near(h.world + face * 2.6, 0.0, h.world + face * 2.0)
	m.world = spot
	m.state = "recover"
	m._t = 1e9
	m._cd = 1e9
	_say("HEXING, FOUND ON FLOOR 1 (the Warlock's word)", "he owns the Warlock: from floor 1, Hexing is among the words that drop")
	await M._wait(2.0)
	# (the word this kill leaves: the floor's own roll, made until it is Hexing; each roll is as the game makes it)
	var w := ""
	var rolls := 0
	while w != "hexing" and rolls < 200:
		w = M.loot.tilt_word(str(M.loot.drops_at(1).pick_random()))
		rolls += 1
	_say("HEXING, FOUND ON FLOOR 1 (the Warlock's word)", "a skeleton falls and leaves a word: HEXING")
	var at: Vector2 = m.world
	m.hurt(float(m.life) + 1.0)
	await M._wait(0.15)
	M.loot._word(at, w)
	await M._wait(1.4)
	await _snap("hex_1_dropped")
	_say("HEXING, FOUND ON FLOOR 1 (the Warlock's word)", "he walks over it and takes it up")
	var from: Vector2 = h.world
	var n := 40
	for k in n:
		h.world = from.lerp(at, (k + 1) / float(n))
		h._turn((at - from).normalized())
		await M.get_tree().process_frame
	await M._wait(1.6)
	await _snap("hex_2_found")
	_say("HEXING, FOUND ON FLOOR 1 (the Warlock's word)", "Hexing x%d: the one the Warlock came with, and this one" % int(M.loot.words.get("hexing", 0)))
	await M._wait(3.6)
	_say("", "")
	print("CLASSWORDSFILM: hex, %d rolls; %d pictures kept" % [rolls, _grab_n])
	_grabbing = false
