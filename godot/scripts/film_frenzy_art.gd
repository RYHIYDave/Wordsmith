## FRENZY'S TWO NEW LOOKS: THE PICTURES FOR HIM (Art, 30 Nov 2026; words.gd FRENZY_ON_HIT, the card add-attack-speed-and-change-frenzy;
## pictures first): `--only=frenzyart --shots=<dir>`, on floor 2's pack as the words check gathers it, the switch on for the run.
##   1. FRENZIED IN FRONT (“The more hurt you are, the harder you hit”): the greatsword Warrior with Frenzied in front of his Strike,
##      at full life, half and near death: standing a while (his heart's beat and the embers off him, fx_words610.gd _draw_rage),
##      then striking the pack (the word's colour off what it hits, `rageHit`).
##   2. FRENZY ON HIT: Frenzied behind his Strike, a Strike every 0.6 s into the pack: the sign on each blow that lands
##      (`frenzyHit`), from 1 stack to 5 and held at 5.
## Stills in <dir> (`<name>.png`, as the phone shows it, and the hero's spot in it, `spots.txt`); with `--frames=1` every picture of
## it (<dir>/frames/00001.jpg ...) for ffmpeg at 30 a second.
extends RefCounted

const Words := preload("res://scripts/words.gd")

var M
var h
var dir := ""
var _title: Label
var _sub: Label
var _grab_n := 0
var _grabbing := false
var _spots := ""
var _life_k := 1.0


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
	_sub.add_theme_color_override("font_color", Color(1.0, 0.85, 0.75))
	layer.add_child(_sub)
	M.get_tree().process_frame.connect(_hold)


## (his life held where the case wants it, and the pack where it stands, every frame)
func _hold() -> void:
	h.life = h.max_life * _life_k
	h.world = M._w_home


func _grab() -> void:
	if not _grabbing:
		return
	_grab_n += 1
	var img: Image = M.get_viewport().get_texture().get_image()
	img.save_jpg("%s/frames/%05d.jpg" % [dir, _grab_n], 0.92)


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	var img: Image = M.get_viewport().get_texture().get_image()
	var sx: float = 1266.0 / img.get_width()
	if img.get_width() != 1266:
		img.resize(1266, 585, Image.INTERPOLATE_NEAREST)
	img.save_png("%s/%s.png" % [dir, name])
	# (where he stands on the picture: his feet, the screen's own pixels)
	var at: Vector2 = h.get_global_transform_with_canvas().origin * sx
	_spots += "%s %d %d\n" % [name, roundi(at.x), roundi(at.y)]


func _calm() -> void:
	h.frenzy = 0
	h.frenzy_t = 0.0
	h.might = 0.0
	h.might_t = 0.0
	h.haste = 0.0
	h.haste_t = 0.0
	h._whirl_cd = 0.0
	h._lunge_cd = 0.0


func _hero(side: String) -> void:
	M.set_class("warrior", true)
	h.talents = ["gswhirlwind"]
	h.talents_changed()
	M._kit_look()
	h.loadout.set_level(20, true)
	h.loadout.limit = "cooldown"
	M._w_put(h, 0, side, ["frenzied"])
	h.loadout.refresh()
	M._w_reset(h)
	h.stats["life_regen"] = 0.0
	_calm()


## His Strike into the pack, waited out; `snap` a still so many pictures after the blow lands (none if empty); `snap2` another.
func _strike(snap := "", after := 1, snap2 := "", after2 := -1) -> void:
	h._turn(M._w_face)
	h._begin_strike()
	var t := 0.0
	var seen := -1
	while t < 2.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if h._landed and seen < 0:
			seen = 0
		elif seen >= 0:
			seen += 1
		if snap != "" and seen == after:
			await _snap(snap)
		if snap2 != "" and seen == after2:
			await _snap(snap2)
		if h._act != "strike":
			break


## Waited until his heart's beat (fx_words610.gd `beat`) is between `a` and `b`; at most a second and a half (none at full life).
func _on_beat(a: float, b: float) -> void:
	var t := 0.0
	while t < 1.5:
		var at: float = M.fx.w610.beat
		if at >= a and at <= b and M.fx.w610.rage_s > 0.0:
			return
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func run(main, hero, out_dir: String) -> void:
	M = main
	h = hero
	dir = out_dir
	var was: bool = Words.FRENZY_ON_HIT
	Words.FRENZY_ON_HIT = true
	M.loot.taught = true
	_labels()
	if M._arg("frames") == "1":
		DirAccess.make_dir_recursive_absolute(dir + "/frames")
		_grabbing = true
		RenderingServer.frame_post_draw.connect(_grab)
	# =============================================================== 1. FRENZIED IN FRONT
	_hero("front")
	for c in [[1.0, "full", "AT FULL LIFE: nothing (no bonus yet)"], [0.5, "half", "AT HALF LIFE: +30% damage, a slow beat, a few embers"],
			[0.08, "neardeath", "NEAR DEATH (8% life): +55% damage, a fast hard beat, a stream of embers"]]:
		_life_k = float(c[0])
		_title.text = "FRENZIED IN FRONT (new): the more hurt you are, the harder you hit"
		_sub.text = str(c[2])
		_calm()
		await M._wait(1.6)
		# (two stills standing: on his heart's strong beat (a), and between beats (b))
		await _on_beat(0.1, 0.22)
		await _snap("front_%s_stand_a" % c[1])
		await _on_beat(0.55, 0.8)
		await _snap("front_%s_stand_b" % c[1])
		await M._wait(0.4)
		await _strike("front_%s_hit" % c[1], 4)
		await M._wait(0.5)
		await _strike()
		await M._wait(0.9)
	# =============================================================== 2. FRENZY ON HIT
	_hero("behind")
	_life_k = 1.0
	_title.text = "FRENZIED BEHIND (new): every blow that lands adds a stack"
	_sub.text = "a small sign on each blow; the ring at his feet counts the stacks (5 at most)"
	await M._wait(1.2)
	for k in 7:
		var n_will: int = mini(5, int(h.frenzy) + 1)
		_sub.text = "blow %d: %s" % [k + 1, ("stack %d of 5" % n_will) if k < 5 else "5 of 5, held (a smaller sign)"]
		var name := ""
		if k == 0:
			name = "behind_stack1"
		elif k == 2:
			name = "behind_stack3"
		elif k == 4:
			name = "behind_stack5"
		elif k == 6:
			name = "behind_held5"
		await _strike(name, 2, (name + "_after") if k in [0, 2, 4] else "", 9)
		await M._wait(0.25)
	_sub.text = "5 s after the last blow, they are all gone together"
	await M._wait(5.6)
	_title.text = "That is all."
	_sub.text = ""
	await M._wait(1.0)
	var f := FileAccess.open(dir + "/spots.txt", FileAccess.WRITE)
	f.store_string(_spots)
	f.close()
	print("FRENZYART: %d pictures kept" % _grab_n)
	_grabbing = false
	Words.FRENZY_ON_HIT = was
