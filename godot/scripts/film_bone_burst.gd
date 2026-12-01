## CHARNEL IN FRONT'S BONE BURST: THE PICTURES FOR HIM (Art, 1 Dec 2026; words.gd CHARNEL_BONE_LOOK, the card
## change-ten-melds-to-his-new-descriptions, the design docs/gameplay/ten_meld_changes.md part 7e; pictures first):
## `--only=boneburst --shots=<dir>`, on floor 2's pack as the words check gathers it, the switch on for the run and off again after.
## The rule is not made yet (Build's, under CHARNEL_NEW), so the film makes it as his pick has it: each of the pack that dies bursts
## into bone, hitting the others within 1.5 tiles for 50% of his Strike's hit and throwing them 0.8 tiles (a boss never), and tells
## {"t": "boneBurst", "x", "y", "r", "to", "far"}; what a burst kills does not burst again. Power is in front of his Strike.
##   1. ONE KILL: his Strike kills one of the pack; it bursts, and the two beside it are struck and thrown. Then close, one killed
##      outright between two.
##   2. A PACK: five of a pack packed close die at once; five bursts, one budget; the one left standing thrown.
##   3. A BOSS: one killed beside a boss (a skeleton marked as one stands in for him): he is struck, and holds.
##   4. ITS SISTERS: Cinderbrood's fire passed on, Wintergrave's shatter, Bogborn's puff, Stormwake's bolt and the Bone Burst, each
##      on the same kill in the same place, one after another.
##   5. NOT VOLATILE: what Volatile kills going off (0.1 s after the kill, as hero.gd _explode), then a Bone Burst, in the same place.
## The stand-in bursts a tenth of a second after the kill (DELAY), as Volatile's does, so that the blow that killed is seen first.
##   6. THE SWITCH OFF: the world held still; a burst told with the switch off draws nothing (the pictures compared, pixel for pixel).
## Stills in <dir> (`<name>.png`, as the phone shows it; the burst's place on it in `spots.txt`); with `--frames=1` every picture
## (<dir>/frames/00001.jpg ...) for ffmpeg at 30 a second.
extends RefCounted

const Words := preload("res://scripts/words.gd")
const Reap := preload("res://scripts/meldsreap_rules.gd")

var M
var h
var dir := ""
var _title: Label
var _sub: Label
var _grab_n := 0
var _grabbing := false
var _spots := ""
## (the film's stand-in for the rule: the pack's dead already counted; where the last burst was)
var _dead := {}
var _at := Vector2.ZERO
var _ticking := true
## (the deaths waiting to burst: [seconds left, monster, where it fell])
var _due: Array = []
## (whether the stand-in rule bursts what dies: off while a sister's or Volatile's kill is shown)
var _rule := true
## (the burst comes a tenth of a second after the kill, as Volatile's does, so that the blow that killed is seen first)
const DELAY := 0.1

## (the rule's numbers, as his pick has them)
const REACH := 1.5
const SHARE := 0.5
const FAR := 0.8
## (the five of a pack, packed close: tiles before him, tiles to his side; and the sixth, left standing among them)
## (one between two, close: the dead one and those to either side of it, 0.95 tiles off; the rest far)
const ALONE := [[2.0, 0.0], [2.0, 0.95], [2.0, -0.95], [7.0, 4.0], [7.5, -4.0], [9.5, 0.5]]
const PACKED := [[1.5, 0.0], [1.7, 0.85], [2.0, -0.75], [2.6, 0.35], [2.5, -1.2], [2.9, 1.25]]


func _labels() -> void:
	var layer := CanvasLayer.new()
	layer.layer = 120
	M.add_child(layer)
	var back := ColorRect.new()
	back.color = Color(0.02, 0.03, 0.06, 0.78)
	back.size = Vector2(1266, 84)
	layer.add_child(back)
	_title = Label.new()
	_title.position = Vector2(24, 8)
	_title.add_theme_font_size_override("font_size", 32)
	_title.add_theme_color_override("font_color", Color(1, 1, 1))
	layer.add_child(_title)
	_sub = Label.new()
	_sub.position = Vector2(24, 48)
	_sub.add_theme_font_size_override("font_size", 22)
	_sub.add_theme_color_override("font_color", Color(0.92, 0.88, 0.78))
	layer.add_child(_sub)
	M.get_tree().process_frame.connect(_hold)


## (every frame: he is held where he stands, unhurt; each of the pack that has died bursts, unless a burst killed it)
func _hold() -> void:
	if not _ticking:
		return
	h.world = M._w_home
	h.life = h.max_life
	# (a boss here is in the fight, not waiting in his hall: one marked a boss is not left "Not yet" by the hall's rules)
	for m in M._w_pack:
		m.waits = false
	var dt: float = M.get_process_delta_time()
	for m in _list():
		if m.dead and not _dead.has(m.get_instance_id()):
			_dead[m.get_instance_id()] = true
			if _rule and not m.has_meta("bb_burst_killed"):
				_due.append([DELAY, m, m.world])
	var go: Array = []
	for d in _due:
		d[0] = float(d[0]) - dt
		if float(d[0]) <= 0.0:
			go.append(d)
	for d in go:
		_due.erase(d)
		_burst(d[1], d[2])


func _list() -> Array:
	return M._w_pack.duplicate()


## THE RULE, STOOD IN FOR: what died bursts into bone: those within the reach struck for half his Strike's hit and thrown back.
func _burst(m, at: Vector2) -> void:
	_at = at
	var hit: Array = []
	for o in _list():
		if o == m or o.dead or not is_instance_valid(o):
			continue
		if o.world.distance_to(at) <= REACH + float(o.r) * 0.5:
			hit.append(o)
	for o in hit:
		var dmg: float = maxf(1.0, roundf(h.avg_hit(0, SHARE)))
		o.damage(h.side(o, dmg, 0), "phys", false, false, [], false, false, 0)
		if o.dead:
			o.set_meta("bb_burst_killed", true)
		elif not o.boss:
			o.throw_from(at, FAR)
	h._tell({"t": "boneBurst", "x": at.x, "y": at.y, "r": REACH, "to": hit, "far": FAR})


func _grab() -> void:
	if not _grabbing:
		return
	_grab_n += 1
	var img: Image = M.get_viewport().get_texture().get_image()
	img.save_jpg("%s/frames/%05d.jpg" % [dir, _grab_n], 0.92)


## Where a place on the floor is on the picture, the phone's own pixels.
func _screen(p: Vector2, sx: float) -> Vector2:
	var fx = M.fx
	var local := Vector2(fx.gx(p.x, p.y) * 2.0, fx.gy(p.x, p.y) * 2.0)
	return (fx.get_global_transform_with_canvas() * local) * sx


func _snap(name: String, at = null) -> Image:
	await RenderingServer.frame_post_draw
	var img: Image = M.get_viewport().get_texture().get_image()
	var sx: float = 1266.0 / img.get_width()
	if img.get_width() != 1266:
		img.resize(1266, 585, Image.INTERPOLATE_NEAREST)
	img.save_png("%s/%s.png" % [dir, name])
	var p: Vector2 = _screen(at if at is Vector2 else _at, sx)
	_spots += "%s %d %d\n" % [name, roundi(p.x), roundi(p.y)]
	var n: int = M.fx.bburst.bursts.size()
	print("BONEBURST still %s: %d bursts, %d bones, %d dust" % [name, n, M.fx.bburst.pieces.size(), M.fx.bburst.dust.size()])
	return img


func _frames(n: int) -> void:
	for k in n:
		await M.get_tree().process_frame


## The newest burst's time, seconds (-1 if none).
func _newest() -> float:
	var b: Array = M.fx.bburst.bursts
	return -1.0 if b.is_empty() else float(b[b.size() - 1]["t"])


## Stills of the newest burst once it is so old: [[name, seconds], ...]; waits at most `secs`.
func _watch(list: Array, secs := 3.0) -> void:
	var todo: Array = list.duplicate()
	var t := 0.0
	while not todo.is_empty() and t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		var nb := _newest()
		while not todo.is_empty() and nb >= float(todo[0][1]):
			var w: Array = todo.pop_front()
			await _snap(str(w[0]))


func _hero() -> void:
	M.set_class("warrior", true)
	h.talents = ["gswhirlwind"]
	h.talents_changed()
	M._kit_look()
	h.loadout.set_level(20, true)
	h.loadout.limit = "cooldown"
	M._w_put(h, 0, "front", ["power"])
	h.loadout.refresh()
	M._w_reset(h)
	h.stats["life_regen"] = 0.0
	h.might = 0.0
	h.might_t = 0.0
	_dead = {}
	for m in M._w_pack:
		if m.has_meta("bb_burst_killed"):
			m.remove_meta("bb_burst_killed")


## The pack stood up again where `spots` say (tiles before him, to his side), whole.
func _stand(spots: Array) -> void:
	_due.clear()
	for k in M._w_pack.size():
		var m = M._w_pack[k]
		m.dead = false
		m._dead_for = 0.0
		m.modulate.a = 1.0
		m.visible = true
		m.risen = false
		m.thrown = {}
		var s: Array = spots[k] if k < spots.size() else M.W_FORM[k]
		m.world = M._w_home + M._w_face * float(s[0]) + Vector2(-M._w_face.y, M._w_face.x) * float(s[1])
		m.face = (M._w_home - m.world).normalized()
		m.speed = 0.0
		m.max_life = M.W_LIFE
		m.life = M.W_LIFE
		m.state = "recover"
		m._t = 1e9
		m._cd = 1e9
		m._move = -1
		m._set_list("idle")
		if m.has_meta("bb_burst_killed"):
			m.remove_meta("bb_burst_killed")
		_dead.erase(m.get_instance_id())


## One of the pack killed outright (a blow of his that kills it).
func _kill(k: int) -> void:
	var m = M._w_pack[k]
	m.life = 1.0
	m.damage(h.side(m, 50.0, 0), "phys", false, false, [], false, false, 0)


func _strike() -> void:
	h._turn(M._w_face)
	h._begin_strike()


func run(main, hero, out_dir: String) -> void:
	M = main
	h = hero
	dir = out_dir
	var was: bool = Words.CHARNEL_BONE_LOOK
	Words.CHARNEL_BONE_LOOK = true
	M.loot.taught = true
	_hero()
	_labels()
	if M._arg("frames") == "1":
		DirAccess.make_dir_recursive_absolute(dir + "/frames")
		_grabbing = true
		RenderingServer.frame_post_draw.connect(_grab)
	await M._wait(0.6)
	# =============================================================== 1. ONE KILL
	_title.text = "CHARNEL IN FRONT (new): Bone Burst"
	_sub.text = "his Strike kills one: it bursts into bone, 1.5 tiles; the two beside it struck and thrown"
	_stand([])
	await M._wait(0.8)
	M._w_pack[0].life = 1.0
	_at = M._w_pack[0].world
	await _snap("one_0_before")
	_strike()
	await _watch([["one_1_burst", 0.03], ["one_2_struck", 0.1], ["one_3_thrown", 0.2], ["one_4_out", 0.35], ["one_5_lying", 0.6], ["one_6_gone", 1.05]], 4.0)
	await M._wait(0.8)
	_title.text = "ONE KILL, CLOSE: the burst and the shove"
	_sub.text = "one dies between two: its bones thrown out to 1.5 tiles; the two struck and thrown 0.8 tiles"
	_stand(ALONE)
	await M._wait(0.8)
	_at = M._w_pack[0].world
	await _snap("close_0_before")
	_kill(0)
	await _watch([["close_1_burst", 0.03], ["close_2_struck", 0.1], ["close_3_thrown", 0.2], ["close_4_out", 0.35], ["close_5_lying", 0.6], ["close_6_gone", 1.05]], 4.0)
	await M._wait(0.6)
	# =============================================================== 2. A PACK
	_title.text = "A PACK: five die at once"
	_sub.text = "five bursts share one budget: fewer bones each, the screen kicked once; the one left standing thrown"
	_stand(PACKED)
	await M._wait(0.8)
	var mid := Vector2.ZERO
	for k in 5:
		mid += M._w_pack[k].world / 5.0
	_at = mid
	await _snap("pack_0_before")
	for k in 5:
		_kill(k)
	await _watch([["pack_1_burst", 0.03], ["pack_2_struck", 0.1], ["pack_3_thrown", 0.2], ["pack_4_out", 0.35], ["pack_5_lying", 0.6], ["pack_6_gone", 1.05]], 4.0)
	await M._wait(0.6)
	# =============================================================== 3. A BOSS
	_title.text = "A BOSS: struck, never thrown"
	_sub.text = "(the skeleton on the left stands in for him) the shards strike him, dust kicked off his feet; he holds"
	_stand(ALONE)
	var boss = M._w_pack[1]
	boss.boss = true
	await M._wait(0.8)
	_at = M._w_pack[0].world
	var b0: Vector2 = boss.world
	_kill(0)
	await _watch([["boss_1_burst", 0.03], ["boss_2_struck", 0.1], ["boss_3_holds", 0.25]], 3.0)
	await M._wait(0.4)
	print("BONEBURST the boss moved %.2f tiles; the other %.2f" % [boss.world.distance_to(b0), M._w_pack[2].world.distance_to(M._w_home + M._w_face * float(ALONE[2][0]) + Vector2(-M._w_face.y, M._w_face.x) * float(ALONE[2][1]))])
	boss.boss = false
	await M._wait(0.4)
	# =============================================================== 4. ITS SISTERS
	_title.text = "ITS SISTERS: the Reaping kills, each in its own kind"
	var ids := ["cinderbrood", "wintergrave", "bogborn", "stormwake", "charnel"]
	var names := {"cinderbrood": "Cinderbrood: one dying burning passes its fire on", "wintergrave": "Wintergrave: one dying frozen shatters",
		"bogborn": "Bogborn: one dying poisoned bursts", "stormwake": "Stormwake: its soul looses a bolt", "charnel": "Charnel (new): Bone Burst"}
	for id in ids:
		_sub.text = names[id]
		_stand(ALONE)
		await M._wait(0.7)
		var p: Vector2 = M._w_pack[0].world
		_at = p
		var near := [M._w_pack[1].world, M._w_pack[2].world]
		_rule = id == "charnel"
		_kill(0)
		if id == "charnel":
			await _watch([["sis_%s_1" % id, 0.1], ["sis_%s_2" % id, 0.25]], 2.0)
		else:
			match id:
				"cinderbrood":
					h._tell({"t": "m52", "id": id, "what": "spread", "x": p.x, "y": p.y, "n": 2, "r": float(Reap.T(id)["spreadR"]), "to": near})
				"wintergrave":
					h._tell({"t": "m52", "id": id, "what": "shatter", "x": p.x, "y": p.y, "n": 2, "r": float(Reap.T(id)["shatterR"])})
				"bogborn":
					h._tell({"t": "m52", "id": id, "what": "puff", "x": p.x, "y": p.y, "n": 2, "r": float(Reap.T(id)["burstR"])})
				"stormwake":
					h._tell({"t": "m52", "id": id, "what": "bolt", "x": p.x, "y": p.y, "x1": near[0].x, "y1": near[0].y})
			await _frames(3)
			await _snap("sis_%s_1" % id)
			await _frames(4)
			await _snap("sis_%s_2" % id)
		_rule = true
		await M._wait(1.0)
	# =============================================================== 5. NOT VOLATILE
	_title.text = "NOT VOLATILE'S: what Volatile kills goes off; then the Bone Burst"
	_sub.text = "Volatile: violet light, a ring of it, crackle, a glow in the dark"
	_stand(ALONE)
	await M._wait(0.7)
	var va: Vector2 = M._w_pack[0].world
	_at = va
	_rule = false
	_kill(0)
	await _frames(3)
	h._tell({"t": "burst", "x": va.x, "y": va.y, "r": 1.8, "el": "phys", "style": "blast", "words": ["volatile"]})
	await _frames(3)
	await _snap("vol_volatile_1")
	await _frames(4)
	await _snap("vol_volatile_2")
	_rule = true
	await M._wait(1.0)
	_sub.text = "Bone Burst: bone, dust, the floor broken; no light, no ring, no violet, no fire"
	_stand(ALONE)
	await M._wait(0.7)
	_kill(0)
	await _watch([["vol_bone_1", 0.1], ["vol_bone_2", 0.23]], 2.0)
	await M._wait(1.0)
	# =============================================================== 6. THE SWITCH OFF
	_title.text = "WITH THE SWITCH OFF: the game drawn as it is today"
	_sub.text = "the world held still: a burst told with the switch off draws nothing"
	_stand([])
	await M._wait(1.5)
	M.fx.bburst.clear()
	_ticking = false
	M.get_tree().paused = true
	await _frames(2)
	_at = M._w_pack[0].world
	Words.CHARNEL_BONE_LOOK = false
	var a: Image = await _redraw_snap("off_a_nothing_told")
	h._tell({"t": "boneBurst", "x": _at.x, "y": _at.y, "r": REACH, "to": [M._w_pack[1], M._w_pack[2]], "far": FAR})
	var b: Image = await _redraw_snap("off_b_told_switch_off")
	var same := a.get_data() == b.get_data()
	print("BONEBURST OFF: told with the switch off: %d bursts kept; the picture %s" % [M.fx.bburst.bursts.size(), "THE SAME, pixel for pixel" if same else "CHANGED"])
	Words.CHARNEL_BONE_LOOK = true
	h._tell({"t": "boneBurst", "x": _at.x, "y": _at.y, "r": REACH, "to": [M._w_pack[1], M._w_pack[2]], "far": FAR})
	for k in 3:
		M.fx.bburst.update(1.0 / 30.0)
	var c: Image = await _redraw_snap("off_c_told_switch_on")
	print("BONEBURST ON: told with the switch on: %d bursts; the picture %s" % [M.fx.bburst.bursts.size(), "the same (WRONG)" if c.get_data() == a.get_data() else "drawn"])
	M.fx.bburst.clear()
	Words.CHARNEL_BONE_LOOK = false
	M.get_tree().paused = false
	_ticking = true
	# (and with it off, a real kill told: nothing of it is kept)
	M._w_pack[0].life = 1.0
	M._w_pack[0].damage(h.side(M._w_pack[0], 50.0, 0), "phys", false, false, [], false, false, 0)
	await M._wait(0.5)
	print("BONEBURST OFF, a kill: %d bursts, %d bones, %d dust kept" % [M.fx.bburst.bursts.size(), M.fx.bburst.pieces.size(), M.fx.bburst.dust.size()])
	Words.CHARNEL_BONE_LOOK = true
	_title.text = "That is all."
	_sub.text = ""
	await M._wait(0.6)
	var f := FileAccess.open(dir + "/spots.txt", FileAccess.WRITE)
	f.store_string(_spots)
	f.close()
	print("BONEBURST: %d pictures kept" % _grab_n)
	_grabbing = false
	Words.CHARNEL_BONE_LOOK = was


## A still of the world held as it is, its effects drawn again first.
func _redraw_snap(name: String) -> Image:
	M.fx.queue_redraw()
	for n in [M.fx._over, M.fx._air, M.fx._text]:
		if n != null:
			n.queue_redraw()
	await _frames(2)
	return await _snap(name)
