## CHARNEL IN FRONT'S WIDENING SWEEP: THE PICTURES FOR HIM (Art, 1 Dec 2026; words.gd CHARNEL_SWEEP_LOOK, the card
## change-ten-melds-to-his-new-descriptions, the design docs/gameplay/ten_meld_changes.md part 7e; pictures first):
## `--only=charnelsweep --shots=<dir>`, on floor 2's pack as the words check gathers it, the switch on for the run and off again after.
## The rule is not made yet (Build's, under CHARNEL_NEW), so the film makes it as his pick has it: each one his Strike kills gives
## him a stack (a soul, told `sweepSoul` from where it fell), 4 s each, 5 at most (one more renews the oldest), and his Strike's reach
## is a tenth wider for each (its `size`); the look reads the stacks off him (the meta "charnel_sweep", standing in for `hero.sweep`).
## Power is in front of his Strike, as in Charnel's front (its bigger hit and its splash, which kills two at once).
##   1. THE COUNT: none; a kill (its soul flying to him), 1; two at once, 3; two more, 5; a Strike at 5, its reach half as big again.
##   2. RUNNING OUT: kills one a blow (the last two at once), then the five run out, each 4 s after its soul, the oldest first, each
##      blade blinking and crumbling as its time ends.
##   3. BESIDE MIGHT AND FRENZY: Power and Frenzied behind his Strike as well, so each blow that lands adds Might and Frenzy:
##      all three marks on him at once, at 3 and at 5.
##   4. THE SWITCH OFF: the world held still; the mark drawn with the switch on, then off (nothing of it), then with nothing held.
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
## (the film's stand-in for the rule: the seconds left of each stack he holds; his Strike's size with none; the pack's counted dead)
var held: Array = []
var _size0 := 1.0
var _dead := {}
var _ticking := true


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


## (every frame: he is held where he stands; the stacks run down; each of the pack his blows have killed gives its soul; his Strike's
## reach a tenth wider for each stack held)
func _hold() -> void:
	if not _ticking:
		return
	h.world = M._w_home
	var dt: float = M.get_process_delta_time()
	for k in range(held.size() - 1, -1, -1):
		held[k] = float(held[k]) - dt
		if float(held[k]) <= 0.0:
			held.remove_at(k)
	for m in M._w_pack:
		if m.dead and not _dead.has(m.get_instance_id()):
			_dead[m.get_instance_id()] = true
			_gather(m.world)
	h.set_meta("charnel_sweep", held.duplicate())
	var r: Dictionary = h.loadout.r(0)
	r["size"] = _size0 * (1.0 + 0.1 * held.size())


## A soul gathered: a stack for 4 s; at five, the oldest renewed.
func _gather(at: Vector2) -> void:
	if held.size() >= 5:
		held.sort()
		held.remove_at(0)
	held.append(4.0)
	h._tell({"t": "sweepSoul", "x": at.x, "y": at.y})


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
	var at: Vector2 = h.get_global_transform_with_canvas().origin * sx
	_spots += "%s %d %d\n" % [name, roundi(at.x), roundi(at.y)]
	print("CHARNELSWEEP still %s: %d held %s" % [name, held.size(), str(held.map(func(v): return snappedf(float(v), 0.1)))])


## A still once `cond` holds (at most `secs`).
func _snap_when(name: String, cond: Callable, secs := 3.0) -> void:
	var t := 0.0
	while not cond.call() and t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	await _snap(name)


func _frames(n: int) -> void:
	for k in n:
		await M.get_tree().process_frame


## The Warrior with the greatsword; `front` in front of his Strike, `behind` behind it.
func _hero(front: Array, behind: Array) -> void:
	M.set_class("warrior", true)
	h.talents = ["gswhirlwind"]
	h.talents_changed()
	M._kit_look()
	h.loadout.set_level(20, true)
	h.loadout.limit = "cooldown"
	for k in 3:
		for s in ["front", "behind"]:
			for j in h.loadout.slots(k, s).size():
				h.loadout.take(k, s, j)
	for w in front:
		var why: String = h.loadout.put(0, "front", w)
		if why != "":
			print("CHARNELSWEEP: ", w, " would not go in front: ", why)
	for w in behind:
		var why: String = h.loadout.put(0, "behind", w)
		if why != "":
			print("CHARNELSWEEP: ", w, " would not go behind: ", why)
	h.loadout.refresh()
	M._w_reset(h)
	_size0 = float(h.loadout.r(0)["size"])
	h.stats["life_regen"] = 0.0
	h.frenzy = 0
	h.frenzy_t = 0.0
	held = []
	_dead = {}


## The pack stood up again where it stood, whole (those his blows killed).
func _revive() -> void:
	for k in M._w_pack.size():
		var m = M._w_pack[k]
		if not m.dead:
			m.life = M.W_LIFE
			continue
		m.dead = false
		m._dead_for = 0.0
		m.modulate.a = 1.0
		m.visible = true
		m.risen = false
		m.world = M._w_spot(k)
		m.face = (M._w_home - m.world).normalized()
		m.speed = 0.0
		m.max_life = M.W_LIFE
		m.life = M.W_LIFE
		m.state = "recover"
		m._t = 1e9
		m._cd = 1e9
		m._move = -1
		m._set_list("idle")
		_dead.erase(m.get_instance_id())


## The one his Strike takes first, and the `n` of the pack nearest it (it among them) set to fall to it.
func _doom(n: int) -> void:
	var first = null
	var bd := 99.0
	for m in M._w_pack:
		if not m.dead and m.world.distance_to(h.world) < bd:
			bd = m.world.distance_to(h.world)
			first = m
	if first == null:
		return
	var by: Array = M._w_pack.filter(func(o): return not o.dead)
	by.sort_custom(func(a, b) -> bool: return a.world.distance_to(first.world) < b.world.distance_to(first.world))
	for k in mini(n, by.size()):
		by[k].life = 1.0


## His Strike into the pack, waited out; `snap` a still so many pictures after its swing (none if empty); `watch`, stills each taken
## once its condition holds ([name, Callable] each), looked for every picture through the Strike and up to a second after it.
func _strike(snap := "", after := 3, watch: Array = [], quick := false, snap2 := "", after2 := -1) -> void:
	h._turn(M._w_face)
	var n0: int = M.fx.seen.get("swing", 0)
	h._begin_strike()
	var t := 0.0
	var seen := -1
	var todo: Array = watch.duplicate()
	var over := -1.0
	while t < 3.5:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if seen < 0 and int(M.fx.seen.get("swing", 0)) != n0:
			seen = 0
		elif seen >= 0:
			seen += 1
		if snap != "" and seen == after:
			await _snap(snap)
		if snap2 != "" and seen == after2:
			await _snap(snap2)
		for w in todo.duplicate():
			if (w[1] as Callable).call():
				todo.erase(w)
				await _snap(str(w[0]))
		if seen >= 0 and (h._act != "strike" or (quick and h._act_t >= 1.0 / h.rate())) and over < 0.0:
			over = t
		if over >= 0.0 and (todo.is_empty() or t - over > 1.0):
			break
	for w in todo:
		await _snap(str(w[0]))


## A Strike that kills `n` (each its soul), the pack whole again after.
## `quick`: the next begun as soon as his blows a second allow, as his attack held would (hero.gd, `strike_asked`).
func _kill(n: int, watch: Array = [], quick := false) -> void:
	_doom(n)
	await _strike("", 3, watch, quick)
	_revive()


func _blade_out(n: int) -> Callable:
	return func() -> bool:
		var c := 0
		for s in M.fx.csweep.stacks:
			if float(s["born"]) >= 0.25:
				c += 1
		return c >= n


func run(main, hero, out_dir: String) -> void:
	M = main
	h = hero
	dir = out_dir
	var was: bool = Words.CHARNEL_SWEEP_LOOK
	Words.CHARNEL_SWEEP_LOOK = true
	M.loot.taught = true
	_hero(["power"], [])
	_labels()
	if M._arg("frames") == "1":
		DirAccess.make_dir_recursive_absolute(dir + "/frames")
		_grabbing = true
		RenderingServer.frame_post_draw.connect(_grab)
	await M._wait(0.6)
	# =============================================================== 1. THE COUNT
	_title.text = "CHARNEL IN FRONT (new): Widening Sweep"
	_sub.text = "no soul gathered: nothing on him"
	await M._wait(1.0)
	await _snap("count_0")
	_sub.text = "a kill: its soul flies to him, and a blade of the wheel unfurls (1 of 5)"
	var t0 := Time.get_ticks_msec()
	await _kill(1, [["soul_flying", func() -> bool: return M.fx.csweep.flights.any(func(f): return float(f["t"]) > 0.45 * float(f["dur"]))],
		["count_1_unfurl", func() -> bool: return M.fx.csweep.stacks.any(func(s): return float(s["born"]) >= 0.05)],
		["count_1", _blade_out(1)]])
	_sub.text = "two at once (Power's splash): 3 of 5, the wheel wider by a tenth for each"
	await _kill(2, [["count_3", _blade_out(3)]])
	_sub.text = "two more: 5 of 5, the most; each blade as long as its 4 seconds have left"
	await _kill(2, [["count_5", _blade_out(5)]])
	await M._wait(0.2)
	await _snap("count_5_b")
	_sub.text = "his Strike at 5: half as far again (dim: where it ended; bright: where it ends)"
	await _strike("swing_wider", 6, [], false, "swing_wider_b", 10)
	print("CHARNELSWEEP: the count took %.1f s" % ((Time.get_ticks_msec() - t0) / 1000.0))
	await M._wait(0.2)
	# =============================================================== 2. RUNNING OUT
	_title.text = "RUNNING OUT: each stack lasts 4 seconds from its soul"
	_sub.text = "(waiting for these to run out)"
	while not held.is_empty():
		await M.get_tree().process_frame
	await M._wait(0.6)
	_sub.text = "kills, one a blow, the last two at once"
	for k in 3:
		await _kill(1, [], true)
	await _kill(2, [["run_5", _blade_out(5)]], true)
	_sub.text = "oldest first, 4 s after its soul: it blinks, then crumbles (the last two came together)"
	for n in [4, 3, 2, 0]:
		if n == 4:
			await _snap_when("run_4_blink", func() -> bool: return held.size() == 5 and float(held.min()) < 0.5, 5.0)
			await _snap_when("run_4_crumble", func() -> bool: return held.size() <= 4 and not M.fx.csweep.gone.is_empty() and float(M.fx.csweep.gone[0]["t"]) > 0.1, 2.0)
		await _snap_when("run_%d" % n, func() -> bool: return held.size() <= n and M.fx.csweep.gone.is_empty(), 5.0)
	await M._wait(0.8)
	# =============================================================== 3. BESIDE MIGHT AND FRENZY
	_hero(["power"], ["power", "frenzied"])
	_title.text = "BESIDE MIGHT AND FRENZY: Power and Frenzied behind his Strike too"
	_sub.text = "each blow that lands: Might (embers at his waist), Frenzy (the ring at his feet); each kill: a blade"
	await M._wait(0.8)
	for k in 4:
		await _kill(2 if k == 3 else 1, [["beside_3", _blade_out(3)]] if k == 2 else ([["beside_5", _blade_out(5)]] if k == 3 else []), true)
	await M._wait(0.25)
	await _snap("beside_5_b")
	_sub.text = "a Strike with all three held"
	await _strike("beside_swing", 7)
	await M._wait(1.0)
	# =============================================================== 4. THE SWITCH OFF
	_title.text = "WITH THE SWITCH OFF: the game drawn as it is today"
	_sub.text = "the world held still: on, then off, then nothing held"
	_hero(["power"], [])
	await M._wait(0.4)
	for k in 3:
		await _kill(1, [["off_a_on_moving", _blade_out(3)]] if k == 2 else [])
	_ticking = false
	M.get_tree().paused = true
	await _frames(2)
	await _redraw_snap("off_a_on")
	Words.CHARNEL_SWEEP_LOOK = false
	await _redraw_snap("off_b_off")
	# (what today draws: no wheel at all, nothing held)
	var keep: Array = M.fx.csweep.stacks
	M.fx.csweep.stacks = []
	h.set_meta("charnel_sweep", [])
	await _redraw_snap("off_c_none")
	M.fx.csweep.stacks = keep
	M.get_tree().paused = false
	_ticking = true
	# (and with it off, a soul gathered is never read: the wheel's own record stays empty)
	M.fx.csweep.clear()
	for k in 2:
		await _kill(1)
	await M._wait(0.5)
	print("CHARNELSWEEP OFF: %d held by the rule, %d blades and %d souls drawn" % [held.size(), M.fx.csweep.stacks.size(), M.fx.csweep.flights.size()])
	_title.text = "That is all."
	_sub.text = ""
	await M._wait(0.6)
	var f := FileAccess.open(dir + "/spots.txt", FileAccess.WRITE)
	f.store_string(_spots)
	f.close()
	print("CHARNELSWEEP: %d pictures kept" % _grab_n)
	_grabbing = false
	h.remove_meta("charnel_sweep")
	held = []
	h.loadout.refresh()
	Words.CHARNEL_SWEEP_LOOK = was


## A still of the world held as it is, its effects drawn again first.
func _redraw_snap(name: String) -> void:
	M.fx.queue_redraw()
	for n in [M.fx._over, M.fx._air, M.fx._text]:
		if n != null:
			n.queue_redraw()
	await _frames(2)
	await _snap(name)
