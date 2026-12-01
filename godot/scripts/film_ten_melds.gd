## THE TEN MELDS TO HIS NEW DESCRIPTIONS: A FILM FOR HIM (docs/gameplay/ten_meld_changes.md; pictures first): `--only=tenmeldsfilm
## --shots=<dir> --frames=1`, on floor 2's pack as the words check gathers it. The switches of what it shows are turned on for the run
## and put back after. Every picture is kept (<dir>/frames/00001.jpg ...) for ffmpeg at 30 a second (--fixed-fps 30), as the phone
## shows it; stills of each moment in <dir>. What he will SEE change:
##   1. ERUPTION IN FRONT (ERUPTION_SWAP): four Strikes, the fifth erupts; no molten pool under the blows.
##   2. THUNDER IN FRONT (THUNDER_SWAP): it Shocks, the bolts jump between the pack; the 4th Strike, a Thunderclap round him.
##   3. DEMOLITION BEHIND (DEMOLITION_RUNES): a rune on every Strike, 1.2 s, many on the floor at once.
##   4. A STRETCHED STAGGER (HEAVY_STAGGER): Bedrock's Stagger 0.75 s, and its ring of rock on one Staggered.
##   5. FRONTS THAT LEAVE NOTHING ON THE FLOOR (FRONTS_LEAVE_NOTHING): Glide skates with no trail of ice; Tangle's Shockwave with no
##      ring of snares; Inferno's burning walk with no trail of fire.
extends RefCounted

const Words := preload("res://scripts/words.gd")

const ON := ["ERUPTION_SWAP", "THUNDER_SWAP", "DEMOLITION_RUNES", "HEAVY_STAGGER", "FRONTS_LEAVE_NOTHING"]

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
	h.haste = 0.0
	h.haste_t = 0.0
	h._whirl_cd = 0.0
	h._lunge_cd = 0.0
	h.life = h.max_life


## The greatsword Warrior, `id` on `side` of his Strike, the pack whole where it stands.
func _put(side: String, id: String) -> void:
	M.set_class("warrior", true)
	h.talents = ["gswhirlwind"]
	h.talents_changed()
	M._kit_look()
	h.loadout.set_level(20, true)
	h.loadout.limit = "cooldown"
	if h.kit != null:
		h.kit.limit_changed()
	h.melds.forget()
	h.m52.forget()
	h.last.fresh_place()
	for m in M._w_pack:
		m.dead = false
		m.visible = true
		m.modulate = Color(1, 1, 1, 1)
		for f in ["shock_t", "shock_dmg", "chill_t", "frozen_t", "stun_t", "stagger_t", "stagger_cd", "burn_t", "poison_t", "bleed_t", "hex_t", "still_t", "bind_t"]:
			m.set(f, 0.0)
		m.thrown = {}
		m.m52 = {}
	M._w_set(h, 0, side, [id])
	h.stats["life_regen"] = 0.0
	h.unhurt = true
	_at = M._w_home
	h._turn(M._w_face)
	_calm()


## His Strike, waited out (`secs`).
func _strike(secs := 0.55) -> void:
	_calm()
	h._turn(M._w_face)
	h._begin_strike()
	await M._wait(secs)


func run(main, hero, out_dir: String) -> void:
	M = main
	h = hero
	dir = out_dir
	var was := {}
	for k in Words.TEN:
		was[k] = Words.ten_on(k)
		Words.ten(k, ON.has(k))
	M.loot.taught = true
	_labels()
	if M._arg("frames") == "1":
		DirAccess.make_dir_recursive_absolute(dir + "/frames")
		_grabbing = true
		RenderingServer.frame_post_draw.connect(_grab)
	# =============================================================== 1. ERUPTION
	_put("front", "eruption")
	_say("ERUPTION IN FRONT (new): every 5th attack erupts", "no Heat by name, no molten pool: the embers at his feet count his attacks")
	await M._wait(0.4)
	for k in 5:
		if k == 4:
			_say("ERUPTION IN FRONT (new): every 5th attack erupts", "the 5th: it erupts round what it strikes, 150% of the hit, 2 tiles")
		await _strike(0.6 if k == 4 else 0.5)
		if k == 3:
			await _snap("1_eruption_four_no_pool")
	await _snap("1_eruption_fifth")
	await M._wait(0.5)
	# =============================================================== 2. THUNDER
	_put("front", "thunder")
	_say("THUNDER IN FRONT (new): it Shocks, and every 4th attack a Thunderclap", "it Shocks as any Lightning: Shocked enemies bolt one another; no stun, no harder hit")
	await M._wait(0.3)
	for k in 4:
		if k == 3:
			_say("THUNDER IN FRONT (new): it Shocks, and every 4th attack a Thunderclap", "the 4th: a Thunderclap round him, 80% of the hit")
		await _strike(0.3 if k == 3 else 0.5)
		if k == 1:
			await _snap("2_thunder_shock")
	await _snap("2_thunder_clap")
	await M._wait(0.7)
	# =============================================================== 3. DEMOLITION
	_put("behind", "demolition")
	_say("DEMOLITION BEHIND (new): a rune on every attack", "no limit of one, the normal 1.2 s fuse, 50% wider and harder")
	await M._wait(0.3)
	# (he steps along the pack between his Strikes, that each rune is seen where it lies)
	var across := Vector2(-M._w_face.y, M._w_face.x)
	for k in 4:
		_at = M._spot_near(M._w_home + across * (0.9 * k - 1.2), 0.0, M._w_home)
		await _strike(0.3)
		if k == 2:
			await _snap("3_demolition_runes")
	await M._wait(1.0)
	# =============================================================== 4. THE STRETCHED STAGGER
	_put("front", "bedrock")
	_say("BEDROCK (Heavy): its Stagger lasts 50% longer", "0.75 s (an elite half), and struck while it reels, a ring of rock throws those beside it")
	await M._wait(0.3)
	await _strike(0.45)
	await _snap("4_bedrock_stagger")
	await _strike(0.35)
	await _snap("4_bedrock_ring")
	await M._wait(1.2)
	# =============================================================== 5. THE FRONTS
	_put("front", "glide")
	_say("A FRONT LEAVES NOTHING ON THE FLOOR (new)", "Glide: he skates on after each attack, faster; no trail of ice behind him")
	await M._wait(0.3)
	for k in 3:
		await _strike(0.45)
	await _snap("5_glide_no_ice")
	_put("front", "tangle")
	h.uses = [1, 1, 1]
	_say("A FRONT LEAVES NOTHING ON THE FLOOR (new)", "Tangle: every 3rd use a Shockwave that Binds; no ring of snares left round him")
	await M._wait(0.2)
	for k in 2:
		await _strike(0.45)
	await _snap("5_tangle_no_snares")
	_put("front", "inferno")
	for m in M._w_pack:
		m.speed = 0.8
	_say("A FRONT LEAVES NOTHING ON THE FLOOR (new)", "Inferno: what burns no longer sets the floor alight where it walks")
	await M._wait(0.2)
	await _strike(0.4)
	await _strike(0.4)
	await M._wait(0.6)
	await _snap("5_inferno_no_trail")
	_say("That is all.", "")
	await M._wait(0.5)
	print("TENMELDSFILM: %d pictures kept" % _grab_n)
	_grabbing = false
	_hold = false
	for m in M._w_pack:
		m.speed = 0.0
	for k in Words.TEN:
		Words.ten(k, bool(was[k]))
	h.loadout.refresh()
