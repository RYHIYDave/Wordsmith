## ATTACK SPEED: THE FILM FOR HIM (words.gd ATTACK_SPEED; docs/gameplay/attack_speed_and_frenzy.md, part 8, "A film for him,
## pictures first"): `--only=attackspeedfilm --shots=<dir>`, best with `--write-movie <dir>/raw.avi --fixed-fps 60`, on floor 2's pack
## as the words check gathers it. The hammer's Earthquake, the greatsword's Whirlwind and the Ranger's Volley, one after another, each
## at four speeds: today (the switch off), with Swift in front, +100% attack speed and +200%, labelled in plain words with a clock
## from the press; and stills in <dir>: each move at each speed a set moment after the press, and as its blow lands.
extends RefCounted

const Words := preload("res://scripts/words.gd")

var M
var h
var dir := ""
var _title: Label
var _sub: Label
var _clock: Label
var _pressed_at := -1.0
var _landed_at := -1.0
var _cuts := -1
var _t := 0.0
## (every picture of the film, as the screen shows it, when `--frames=1`: <dir>/frames/00001.jpg ..., for ffmpeg at 60 a second)
var _grab_n := 0
var _grabbing := false

const SPEEDS := [
	{"key": "today", "on": false, "as": 1.0, "swift": false, "say": "TODAY: as the game is now"},
	{"key": "swift", "on": true, "as": 1.0, "swift": true, "say": "WITH SWIFT IN FRONT (new): 1.25 times as fast", "more": "Swift's 20% action speed now plays the attack faster too"},
	{"key": "x2", "on": true, "as": 2.0, "swift": false, "say": "+100% ATTACK SPEED (new): twice as fast"},
	{"key": "x3", "on": true, "as": 3.0, "swift": false, "say": "+200% ATTACK SPEED (new): three times as fast", "more": "past twice as fast, some pictures of the swing are skipped"},
]


func _labels() -> void:
	var layer := CanvasLayer.new()
	layer.layer = 120
	M.add_child(layer)
	var back := ColorRect.new()
	back.color = Color(0.02, 0.03, 0.06, 0.78)
	back.position = Vector2(0, 0)
	back.size = Vector2(1266, 118)
	layer.add_child(back)
	_title = Label.new()
	_title.position = Vector2(24, 8)
	_title.add_theme_font_size_override("font_size", 34)
	_title.add_theme_color_override("font_color", Color(1, 1, 1))
	layer.add_child(_title)
	_sub = Label.new()
	_sub.position = Vector2(24, 50)
	_sub.add_theme_font_size_override("font_size", 22)
	_sub.add_theme_color_override("font_color", Color(0.75, 0.95, 1.0))
	layer.add_child(_sub)
	_clock = Label.new()
	_clock.position = Vector2(24, 80)
	_clock.add_theme_font_size_override("font_size", 22)
	_clock.add_theme_color_override("font_color", Color(1.0, 0.92, 0.6))
	layer.add_child(_clock)
	M.get_tree().process_frame.connect(_tick)


func _tick() -> void:
	_t += M.get_process_delta_time()
	if _pressed_at < 0.0:
		_clock.text = ""
		return
	var s := "since you pressed: %.2f s" % (_t - _pressed_at)
	if _landed_at >= 0.0:
		s += "     %s at %.2f s" % ["the first cut" if _cuts >= 0 else "the blow landed", _landed_at]
	if _cuts >= 0:
		s += "     cuts: %d" % _cuts
	_clock.text = s


func _grab() -> void:
	if not _grabbing:
		return
	_grab_n += 1
	var img: Image = M.get_viewport().get_texture().get_image()
	img.save_jpg("%s/frames/%05d.jpg" % [dir, _grab_n], 0.92)


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	var img: Image = M.get_viewport().get_texture().get_image()
	if img.get_width() != 1266:
		img.resize(1266, 585, Image.INTERPOLATE_BILINEAR)
	img.save_png("%s/%s.png" % [dir, name])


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


func _hero(which: String, sp: Dictionary) -> void:
	Words.ATTACK_SPEED = bool(sp["on"])
	match which:
		"ranger":
			M.set_class("ranger", true)
		"hammer":
			M.set_class("warrior", true)
			h.talents = ["warhammer"]
			h.talents_changed()
		_:
			M.set_class("warrior", true)
			h.talents = ["gswhirlwind"]
			h.talents_changed()
	M._kit_look()
	h.loadout.set_level(20, true)
	h.loadout.limit = "cooldown"
	if h.kit != null:
		h.kit.limit_changed()
	M._w_put(h, 1, "front", ["swift"] if bool(sp["swift"]) else [])
	var p: float = sp["as"]
	h.stats["as_k"] = p
	h.stats["aps"] = p
	h.loadout.set_stats({"str": 0.0, "dex": 0.0, "int": 0.0, "area": 1.0, "aps": p, "cdr": 0.0})
	h.loadout.refresh()
	M._w_reset(h)
	_calm()


## The move pressed, and waited out: `snap_at` seconds after the press a still (if > 0), or as the blow lands (if 0).
func _use(which: String, still: String, snap_at: float) -> void:
	_calm()
	h.world = M._w_home
	h._turn(M._w_face)
	_landed_at = -1.0
	_cuts = 0 if which == "gs" else -1
	_pressed_at = _t
	var snapped := false
	if which == "gs":
		h.auto_whirl = true
		h._begin_whirl()
		var t := 0.0
		while t < 4.0:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			h.world = M._w_home
			if h._bites > 0 and _landed_at < 0.0:
				_landed_at = _t - _pressed_at
			_cuts = h._bites if h._act == "whirl" else _cuts
			if still != "" and not snapped and t >= snap_at:
				snapped = true
				await _snap(still)
			if h._act != "whirl":
				break
		h.auto_whirl = false
	else:
		var at: Vector2 = h.world + M._w_face * 3.0
		h.kit._use_skill(1, at)
		var t := 0.0
		while t < 4.0:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			h.world = M._w_home
			if h.kit.windup.is_empty() and _landed_at < 0.0:
				_landed_at = _t - _pressed_at
				if still != "" and snap_at <= 0.0 and not snapped:
					snapped = true
					await _snap(still)
			if still != "" and snap_at > 0.0 and not snapped and t >= snap_at:
				snapped = true
				await _snap(still)
			if _landed_at >= 0.0 and h.kit.attack.is_empty():
				break
	await M._wait(0.7)
	_pressed_at = -1.0
	_cuts = -1


func run(main, hero, out_dir: String) -> void:
	M = main
	h = hero
	dir = out_dir
	var was: bool = Words.ATTACK_SPEED
	h.stats["life_regen"] = 0.0
	# (no HOW TO PLAY over the film; the camera twice as near, that the swing is seen)
	M.loot.taught = true
	h._cam.zoom = Vector2(2.0, 2.0)
	_labels()
	var vp: Vector2i = M.get_viewport().get_texture().get_image().get_size()
	print("ATTACKSPEEDFILM: the screen %dx%d; the film from frame %d" % [vp.x, vp.y, Engine.get_frames_drawn()])
	_title.text = "ATTACK SPEED: how fast an attack is played"
	_sub.text = "Earthquake, Whirlwind and Volley: today, with Swift in front, and with high attack speed."
	if M._arg("part") == "whirlwind":
		_title.text = "WHIRLWIND: a move that lasts a set time"
		_sub.text = "It spins its whole time at every speed; attack speed adds cuts within it."
	if M._arg("frames") == "1":
		DirAccess.make_dir_recursive_absolute(dir + "/frames")
		_grabbing = true
		RenderingServer.frame_post_draw.connect(_grab)
	await M._wait(2.5)
	var moves := [
		["hammer", "EARTHQUAKE", "the hammer comes down %.2f s after you press", 0.633, 0.3],
		["gs", "WHIRLWIND", "it spins its whole 2.4 s and cuts %d times (8 today)", 8.0, 1.2],
		["ranger", "VOLLEY", "the arrows are loosed %.2f s after you press", 0.4, 0.2],
	]
	# (`--part=whirlwind`: the Whirlwind alone, made again after his note of 30 Nov 2026, by 13:07: a move that lasts a set time
	# keeps its whole time, and attack speed adds cuts within it)
	if M._arg("part") != "":
		moves = moves.filter(func(mv): return str(mv[1]).to_lower() == M._arg("part"))
	for mv in moves:
		for sp in SPEEDS:
			_hero(str(mv[0]), sp)
			var k: float = 1.0 if not bool(sp["on"]) else float(sp["as"]) * (1.25 if bool(sp["swift"]) else 1.0)
			_title.text = "%s  ·  %s" % [mv[1], sp["say"]]
			if str(mv[0]) == "gs":
				_sub.text = str(mv[2]) % ceili(float(mv[3]) * k - 1e-6)
			else:
				_sub.text = str(mv[2]) % (float(mv[3]) / k) + (("   ·   " + str(sp["more"])) if sp.has("more") else "")
			await M._wait(0.6)
			# (the first use: a still a set moment after the press, the same moment at every speed)
			await _use(str(mv[0]), "%s_%s_at_%.1fs" % [str(mv[1]).to_lower(), sp["key"], float(mv[4])], float(mv[4]))
			if str(mv[0]) != "gs":
				# (the second: a still as its blow lands)
				await _use(str(mv[0]), "%s_%s_blow" % [str(mv[1]).to_lower(), sp["key"]], 0.0)
	_title.text = "That is all.  Past three times as fast it would go on getting faster: no limit, at your word." if M._arg("part") == "" else "That is all.  The spin keeps its whole time; attack speed adds cuts."
	_sub.text = ""
	await M._wait(2.0)
	print("ATTACKSPEEDFILM: to frame %d; %d pictures kept" % [Engine.get_frames_drawn(), _grab_n])
	_grabbing = false
	h._cam.zoom = Vector2.ONE
	Words.ATTACK_SPEED = was
