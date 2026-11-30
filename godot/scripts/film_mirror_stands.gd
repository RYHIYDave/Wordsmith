## THE MIRROR STANDS: THE PICTURES FOR HIM (Art, 30 Nov 2026; words.gd MIRROR_STANDS; the card change-the-shape-words-rules, the
## design docs/gameplay/seven_small_rule_changes.md, part 5e; pictures first): `--only=mirrorstands --shots=<dir>`, on floor 2's
## pack as the words check gathers it, the switch on for the run and off again after.
## The rule is not made yet (it is Build's, under the same switch), so the film makes it as the design has it: it lays the Mirror
## itself (a zone the rules of today leave alone, drawn as a mirror: fx_words7.gd reads its `look`), and at each of his attacks
## tells the looks of the repeat (`mirrorCast`, `how`) and makes the attack again from the Mirror for 25%, as the echo is made.
##   1. The hammer Warrior: a Mirror left beside him; it stands; three Strikes, each made again from it; an Earthquake, made again
##      from it; he steps up to it and strikes, and its 6 s begin again (`mirrorStand`); its last second, and its break
##      (`mirrorBreak`).
##   2. The greatsword Warrior: a Whirlwind, each cut made again from the Mirror (`how` "cut"); a new Mirror left 3 tiles off
##      breaks the old one.
## Stills in <dir> (`<name>.png`, as the phone shows it, and where the Mirror stands on each, `spots.txt`); with `--frames=1` every
## picture of it (<dir>/frames/00001.jpg ...) for ffmpeg at 30 a second.
extends RefCounted

const Words := preload("res://scripts/words.gd")
const LastWords := preload("res://scripts/last_words.gd")
const Iso := preload("res://scripts/iso.gd")

const SHARE := 0.25
const LIFE := 6.0

var M
var h
var dir := ""
var _title: Label
var _sub: Label
var _grab_n := 0
var _grabbing := false
var _spots := ""
## (where he is held; the Mirror the film keeps, and where)
var _at := Vector2.ZERO
var _z = null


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
	_sub.add_theme_color_override("font_color", Color(0.75, 0.95, 1.0))
	layer.add_child(_sub)
	M.get_tree().process_frame.connect(_hold)


## (every frame: he is held where the film stands him; the Mirror's time run out, it breaks)
func _hold() -> void:
	h.world = _at
	if _z != null and not h.last.zones.has(_z):
		var z: Dictionary = _z
		_z = null
		h._tell({"t": "mirrorBreak", "x": z["x"], "y": z["y"]})


func _grab() -> void:
	if not _grabbing:
		return
	_grab_n += 1
	var img: Image = M.get_viewport().get_texture().get_image()
	img.save_jpg("%s/frames/%05d.jpg" % [dir, _grab_n], 0.92)


func _snap(name: String, at: Vector2) -> void:
	await RenderingServer.frame_post_draw
	var img: Image = M.get_viewport().get_texture().get_image()
	var sx: float = 1266.0 / img.get_width()
	if img.get_width() != 1266:
		img.resize(1266, 585, Image.INTERPOLATE_NEAREST)
	img.save_png("%s/%s.png" % [dir, name])
	# (where the Mirror's foot is on the picture, the screen's own pixels)
	var p: Vector2 = h.get_parent().get_global_transform_with_canvas() * Iso.to_screen(at.x, at.y) * sx
	_spots += "%s %d %d\n" % [name, roundi(p.x), roundi(p.y)]


func _calm() -> void:
	h.frenzy = 0
	h.frenzy_t = 0.0
	h.might = 0.0
	h.might_t = 0.0
	h.haste = 0.0
	h.haste_t = 0.0
	h._whirl_cd = 0.0
	h._lunge_cd = 0.0
	h.life = h.max_life
	if h.kit != null:
		h.kit.cd = [0.0, 0.0, 0.0]
		h.kit.charges = h.kit.max_charges.duplicate()


func _hero(which: String) -> void:
	M.set_class("warrior", true)
	h.talents = ["warhammer"] if which == "hammer" else ["gswhirlwind"]
	h.talents_changed()
	M._kit_look()
	h.loadout.set_level(20, true)
	h.loadout.limit = "cooldown"
	if h.kit != null:
		h.kit.limit_changed()
	M._w_put(h, 0, "behind", [])
	h.loadout.refresh()
	M._w_reset(h)
	h.stats["life_regen"] = 0.0
	_at = M._w_home
	h._turn(M._w_face)
	_calm()


## A Mirror left at `at` (as the rule will: one at a time; the old one breaks).
func _lay(at: Vector2) -> void:
	if _z != null:
		var old: Dictionary = _z
		_z = null
		h.last.zones.erase(old)
		h._tell({"t": "mirrorBreak", "x": old["x"], "y": old["y"]})
	_z = {"kind": "filmmirror", "look": "mirror", "x": at.x, "y": at.y, "r": 0.5, "t": 0.0, "dur": LIFE, "dmg": SHARE, "tick": 0.0, "skill": 0}
	h.last.zones.append(_z)


func _mirror() -> Vector2:
	return Vector2(_z["x"], _z["y"]) if _z != null else _at


## The way a repeat from the Mirror goes: at where he aims, 2 tiles on (last_words.gd cast).
func _way() -> Vector2:
	var to: Vector2 = h.world + h.face * 2.0 - _mirror()
	return to.normalized() if to.length() > 1e-6 else h.face


## A repeat from the Mirror: its look, and the attack made again from it for its share, as an echo is.
func _repeat(how: String) -> void:
	if _z == null:
		return
	var at := _mirror()
	var w := _way()
	h._tell({"t": "mirrorCast", "x": at.x, "y": at.y, "dx": w.x, "dy": w.y, "kind": "melee", "how": how})
	match how:
		"tap": h._deliver_strike(at, w, SHARE, false)
		"big": h.kit._deliver(1, at, at + w, SHARE, false)
		"cut": h._bite(at, w, SHARE, true, false)


## His Strike, made again from the Mirror as it lands; `snap` a still so many pictures after.
func _strike(snap := "", after := 3) -> void:
	h._turn(M._w_face)
	var n0: int = M.fx.seen.get("swing", 0)
	h._begin_strike()
	var t := 0.0
	var seen := -1
	while t < 2.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if seen < 0 and int(M.fx.seen.get("swing", 0)) != n0:
			seen = 0
			_repeat("tap")
		elif seen >= 0:
			seen += 1
		if snap != "" and seen == after:
			await _snap(snap, _mirror())
		if h._act != "strike" and seen >= 0:
			break


## The hammer's Earthquake, made again from the Mirror as it comes down.
func _quake(snap := "", after := 3) -> void:
	h._turn(M._w_face)
	h.kit._use_skill(1, h.world + M._w_face * 3.0)
	var t := 0.0
	var seen := -1
	while t < 3.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if seen < 0 and h.kit.windup.is_empty():
			seen = 0
			_repeat("big")
		elif seen >= 0:
			seen += 1
		if snap != "" and seen == after:
			await _snap(snap, _mirror())
		if seen >= 0 and h.kit.attack.is_empty():
			break


## The greatsword's Whirlwind, each cut made again from the Mirror.
func _whirl(snap := "", at_cut := 3, after := 2) -> void:
	h._turn(M._w_face)
	h.auto_whirl = true
	h._begin_whirl()
	var t := 0.0
	var cuts := 0
	var since := -1
	while t < 4.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if h._bites > cuts:
			cuts = h._bites
			_repeat("cut")
			_sub.text = "every cut of a held move is made again: cut %d" % cuts
			if cuts == at_cut:
				since = 0
		elif since >= 0:
			since += 1
		if snap != "" and since == after:
			await _snap(snap, _mirror())
		if h._act != "whirl":
			break
	h.auto_whirl = false


## Waited until the Mirror has `left` seconds to stand.
func _until_left(left: float) -> void:
	var t := 0.0
	while _z != null and float(_z["dur"]) - float(_z["t"]) > left and t < 8.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


## Waited `n` pictures.
func _frames(n: int) -> void:
	for k in n:
		await M.get_tree().process_frame


func run(main, hero, out_dir: String) -> void:
	M = main
	h = hero
	dir = out_dir
	var was: bool = Words.MIRROR_STANDS
	Words.MIRROR_STANDS = true
	M.loot.taught = true
	_hero("hammer")
	_labels()
	if M._arg("frames") == "1":
		DirAccess.make_dir_recursive_absolute(dir + "/frames")
		_grabbing = true
		RenderingServer.frame_post_draw.connect(_grab)
	await M._wait(0.8)
	# =============================================================== 1. IT STANDS, AND REPEATS
	_title.text = "MIRRORING BEHIND (new): one Mirror, for 6 seconds"
	_sub.text = "left where he stood, it stands: his reflection in it"
	var side: Vector2 = LastWords.mirror_side(M._w_face)
	# (behind him, the way from the pack: where he stood a step back)
	var spot: Vector2 = M._spot_near(M._w_home - M._w_face * 1.5, 0.0, M._w_home - M._w_face * 1.5)
	_lay(spot)
	await M._wait(0.8)
	await _snap("standing", spot)
	await M._wait(0.3)
	await _snap("standing_b", spot)
	_sub.text = "it repeats every attack he makes, for 25%, and stays whole"
	await _strike("repeat_tap", 3)
	await M._wait(0.15)
	await _strike("repeat_tap_b", 6)
	await M._wait(0.2)
	_sub.text = "a big move: the Mirror makes the Earthquake again"
	await _quake("repeat_big", 1)
	await M._wait(0.2)
	# its 6 s begun again: he steps up to it and strikes (within a tile of it)
	_sub.text = "an attack made within a tile of it begins its 6 seconds again"
	var near: Vector2 = spot + M._w_face * 0.8
	var from := _at
	for k in 10:
		_at = from.lerp(near, (k + 1) / 10.0)
		await M.get_tree().process_frame
	h._turn(M._w_face)
	var n0: int = M.fx.seen.get("swing", 0)
	h._begin_strike()
	var t := 0.0
	while int(M.fx.seen.get("swing", 0)) == n0 and t < 2.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	if _z != null:
		_z["t"] = 0.0
		h._tell({"t": "mirrorStand", "x": spot.x, "y": spot.y})
	await _frames(4)
	await _snap("renewed", spot)
	await M._wait(0.6)
	for k in 10:
		_at = near.lerp(from, (k + 1) / 10.0)
		await M.get_tree().process_frame
	await M._wait(0.3)
	_sub.text = "it repeats every attack he makes, for 25%, and stays whole"
	await _strike()
	await M._wait(0.3)
	await _strike()
	_sub.text = "it stands its 6 seconds, then breaks"
	await _until_left(0.35)
	await _snap("last_second", spot)
	await _until_left(0.0)
	await _frames(2)
	await _snap("break_cracks", spot)
	await _frames(4)
	await _snap("break_burst", spot)
	await _frames(5)
	await _snap("break_shards", spot)
	await M._wait(1.2)
	# =============================================================== 2. A HELD MOVE, AND A NEW MIRROR
	_hero("gs")
	_title.text = "A HELD MOVE: the Whirlwind"
	_sub.text = "every cut of a held move is made again"
	_lay(spot)
	await M._wait(1.0)
	await _whirl("repeat_cut", 3, 2)
	await M._wait(0.6)
	_title.text = "ONE MIRROR AT A TIME"
	_sub.text = "left farther than a tile off, a new Mirror stands and the old one breaks"
	var spot2: Vector2 = M._spot_near(spot + side * 3.0, 0.0, spot + side * 3.0)
	if spot2.distance_to(spot) < 2.5:
		spot2 = M._spot_near(spot - side * 3.0, 0.0, spot - side * 3.0)
	_lay(spot2)
	await _frames(6)
	await _snap("replaced", (spot + spot2) / 2.0)
	await M._wait(1.6)
	_title.text = "That is all."
	_sub.text = ""
	await M._wait(1.0)
	var f := FileAccess.open(dir + "/spots.txt", FileAccess.WRITE)
	f.store_string(_spots)
	f.close()
	print("MIRRORSTANDS: %d pictures kept" % _grab_n)
	_grabbing = false
	h.last.zones.erase(_z)
	_z = null
	Words.MIRROR_STANDS = was
