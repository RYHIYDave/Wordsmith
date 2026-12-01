## THE SEVEN SMALL RULE CHANGES: A FILM FOR HIM (the card change-the-shape-words-rules; docs/gameplay/seven_small_rule_changes.md;
## pictures first): `--only=shapewordsfilm --shots=<dir> --frames=1`, on floor 2's pack as the words check gathers it. The switches
## of what it shows are turned on for the run and put back after. Every picture is kept (<dir>/frames/00001.jpg ...) for ffmpeg at 30
## a second (--fixed-fps 30), as the phone shows it; stills of each moment in <dir>.
##   1. THE MIRROR, the rule itself (MIRROR_STANDS) driving Art's looks: the hammer Warrior's Earthquake with Mirroring behind leaves
##      it; he steps aside and each Strike is made again from it; an Earthquake by it begins its 6 s again and is made again too; one
##      left farther off breaks it, and the new one stands.
##   2. STILLING (STILL_ACTIONS, CHILL_FEET_ONLY): two skeletons walk at him side by side, the left one Stilled; they come as fast;
##      then the Stilled one's swing comes slower.
##   3. BLEEDING BEHIND (THORNS_BLEED): Thorns under the pack: they Bleed, nothing is cut.
##   4. THE DOOR WORDS (DOOR_ROLL): the rune on the Rim's door says the range; as the door opens, the rolled number.
extends RefCounted

const Words := preload("res://scripts/words.gd")
const LastWords := preload("res://scripts/last_words.gd")

const ON := ["MIRROR_STANDS", "STILL_ACTIONS", "CHILL_FEET_ONLY", "BUBBLE_SHOTS_FLY", "THORNS_BLEED", "DOOR_ROLL"]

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
	M.get_tree().process_frame.connect(_keep)


## (every frame: he is held where the film stands him)
func _keep() -> void:
	if _hold:
		h.world = _at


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
		img.resize(1266, 585, Image.INTERPOLATE_NEAREST)
	img.save_png("%s/%s.png" % [dir, name])


func _say(t: String, s: String) -> void:
	_title.text = t
	_sub.text = s


func _calm() -> void:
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
		h.kit.swing_t = 0.0
		h.kit.attack = {}
		h.kit.windup = {}
		h.kit.queued = {}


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
	h.unhurt = true
	_at = M._w_home
	h._turn(M._w_face)
	_calm()


## Walked to `to` over `secs`.
func _walk(to: Vector2, secs: float) -> void:
	var from := _at
	var n := maxi(1, roundi(secs * 30.0))
	for k in n:
		_at = from.lerp(to, (k + 1) / float(n))
		await M.get_tree().process_frame
	h._turn(M._w_face)


## His Strike, waited out.
func _strike() -> void:
	_calm()
	h._turn(M._w_face)
	if h.kit != null:
		h.kit._use_basic(h.world + M._w_face * 3.0)
	else:
		h._begin_strike()
	await M._wait(0.55)


## The hammer's Earthquake, waited out.
func _quake() -> void:
	_calm()
	h._turn(M._w_face)
	h.kit._use_skill(1, h.world + M._w_face * 3.0)
	await M._wait(1.0)


func run(main, hero, out_dir: String) -> void:
	M = main
	h = hero
	dir = out_dir
	var was := {}
	for k in ON:
		was[k] = Words.shape_on(k)
		Words.shape(k, true)
	M.loot.taught = true
	_labels()
	if M._arg("frames") == "1":
		DirAccess.make_dir_recursive_absolute(dir + "/frames")
		_grabbing = true
		RenderingServer.frame_post_draw.connect(_grab)
	var face: Vector2 = M._w_face
	var side: Vector2 = LastWords.mirror_side(face)
	# =============================================================== 1. THE MIRROR
	_hero("hammer")
	M._w_put(h, 1, "behind", ["mirroring"])
	h.loadout.refresh()
	_at = M._spot_near(M._w_home - face * 1.0, 0.0, M._w_home)
	_say("MIRRORING BEHIND (new): one Mirror, for 6 seconds", "his Earthquake has Mirroring behind it: it leaves a Mirror where he stood")
	await M._wait(0.6)
	await _quake()
	await _snap("1_mirror_left")
	var spot: Vector2 = _at
	await _walk(M._spot_near(spot + side * 1.7, 0.0, spot), 0.4)
	_say("MIRRORING BEHIND (new): one Mirror, for 6 seconds", "it stands, and repeats every attack he makes, for 25%")
	for k in 3:
		await _strike()
		if k == 1:
			await _snap("1_mirror_repeats_strike")
	_say("MIRRORING BEHIND (new): one Mirror, for 6 seconds", "an Earthquake made by it: repeated too, and its 6 seconds begin again")
	await _walk(spot + side * 0.6, 0.3)
	await _quake()
	await _snap("1_mirror_renewed")
	_say("ONE MIRROR AT A TIME", "made farther than a tile off, the old one breaks and a new one stands")
	await _walk(M._spot_near(spot + side * 3.2, 0.0, spot), 0.5)
	await _quake()
	await _snap("1_mirror_replaced")
	await M._wait(0.6)
	h.last.fresh_place()
	# =============================================================== 2. STILLING
	_hero("gs")
	_say("STILLING (new): it slows what an enemy does, not how it walks", "the one with the Still on it walks at him just as fast as the other")
	var pack: Array = M._w_pack
	var a = pack[4]
	var b = pack[5]
	var far: float = 6.0
	var across := Vector2(-face.y, face.x)
	# (the rest of the pack out of the way, that the two are seen)
	for k in 4:
		pack[k].world = Vector2(-999.0, -999.0)
	a.world = M._spot_near(M._w_home + face * far + across * 1.1, 0.0, M._w_home + face * far)
	b.world = M._spot_near(M._w_home + face * far - across * 1.1, 0.0, M._w_home + face * far)
	for m in [a, b]:
		m.speed = 1.6
		m.state = "chase"
		m._cd = 0.4
		m._t = 0.0
		m.max_life = 1e6
		m.life = 1e6
	a.still_t = 30.0
	a.still_k = 0.4
	h._tell({"t": "stillOn", "id": a.id, "m": a, "x": a.world.x, "y": a.world.y, "secs": 30.0})
	await M._wait(0.8)
	await _snap("2_still_walk")
	var t := 0.0
	while t < 4.0 and (a.world.distance_to(_at) > 1.6 or b.world.distance_to(_at) > 1.6):
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	_say("STILLING (new): it slows what an enemy does, not how it walks", "the Stilled one's swing comes 40% slower (Chill now slows only the walk)")
	await M._wait(0.5)
	await _snap("2_still_swing")
	await M._wait(2.2)
	a.still_t = 0.0
	for m in [a, b]:
		m.state = "recover"
		m._t = 1e9
		m._cd = 1e9
		m.speed = 0.0
	# =============================================================== 3. THORNS
	_hero("gs")
	M._w_set(h, 0, "behind", ["bleeding"])
	_at = M._w_home
	_say("BLEEDING BEHIND (new): Thorns just make enemies Bleed", "no more cutting: those in the Thorns Bleed, 15% of the hit a second")
	await M._wait(0.3)
	h.last._thorn_at = [-99.0, -99.0, -99.0]
	h.last.add_thorns(0, M._w_pack[0].world + face * 0.4, 1.4, 1.0)
	await M._wait(1.2)
	await _snap("3_thorns_bleed")
	await M._wait(2.0)
	h.last.fresh_place()
	# =============================================================== 4. THE DOOR WORDS
	_say("THE DOOR WORDS (new): each rolls 100% to 200% more", "on the Rim's door, Chains says the range: the number is rolled as the door opens")
	var plan_was: Array = M.plan
	M.plan = ["chains", "crown"]
	M.gate_taught = true
	M._inv.open_service("gate")
	M._inv._word = "chains"
	await M._wait(2.4)
	await _snap("4_door_rune_range")
	M._inv._word = ""
	M._inv.toggle()
	_say("THE DOOR WORDS (new): each rolls 100% to 200% more", "the door opens: each word rolls its own number, said as he goes in")
	M._burn_plan()
	await M._wait(0.6)
	await _snap("4_door_rolled")
	await M._wait(2.2)
	print("SHAPEWORDSFILM: rolled %s" % str(M.door_rolls))
	M.dungeon_words = []
	M.door_rolls = {}
	M.plan = plan_was
	_say("That is all.", "")
	await M._wait(0.8)
	print("SHAPEWORDSFILM: %d pictures kept" % _grab_n)
	_grabbing = false
	_hold = false
	for k in ON:
		Words.shape(k, bool(was[k]))
