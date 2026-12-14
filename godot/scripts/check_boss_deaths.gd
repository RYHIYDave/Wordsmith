## THE BOSSES' DEATHS PLAYED WHOLE (the launch audit's films, 14 Dec 2026; BOSS_DEATHS, off till his yes to its films): a boss laid on
## his floor as the profile run lays him (check_boss_profile.gd _trial), the hero set off from him, and struck down; then for
## WS_BOSSDEATHS_SECS (5 s) of the game's clock, every frame: whether his body is drawn (in the tree, seen, its sprite shown with a
## picture, not faded out), which list and picture it shows, and when his loot's names come up.
##   WS_BOSSDEATHS_BOSS=<kind> (headsman, princess, prince, gqueen, wsboss ...)
##   --only=bossdeaths --bossdeaths=0|1 --shots=<dir>      prints "BOSS DEATHS: ..." and right / wrong: with the switch on, his
##   body drawn for the whole of his death (its list's length), and no loot name up before it has played.
extends RefCounted

const Profile := preload("res://scripts/check_boss_profile.gd")
const Iso := preload("res://scripts/iso.gd")

var M
var h


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	var P = Profile.new()
	P.M = main
	P.h = hero
	P.dir = dir
	P.kind = OS.get_environment("WS_BOSSDEATHS_BOSS") if OS.has_environment("WS_BOSSDEATHS_BOSS") else "headsman"
	var secs := float(OS.get_environment("WS_BOSSDEATHS_SECS")) if OS.has_environment("WS_BOSSDEATHS_SECS") else 5.0
	await P._trial("warrior", int(P.FLOOR_OF[P.kind]))
	if M.sight != null:
		M.sight.see_all()
	var b = P._boss_of()
	if b == null or str(b.kind) != P.kind:
		print("BOSS DEATHS: no %s on floor %d" % [P.kind, int(P.FLOOR_OF[P.kind])])
		print("BOSS DEATHS: right 0 / wrong 1")
		return
	for m in M._monsters.list:
		if is_instance_valid(m) and m != b:
			m.queue_free()
	h.unhurt = true
	# (in at his door as the profile run comes in, and his title card over: he no longer waits)
	h.world = M._free_near(b.world + b.face * 6.0)
	var w := 0.0
	while b.waits and w < 12.0:
		# (one out on open ground waits till he comes into it: brought nearer each second)
		if int(w) != int(w - M.get_process_delta_time()) and w > 1.0:
			h.world = M._free_near(h.world.move_toward(b.world, 2.0))
		await M.get_tree().process_frame
		w += M.get_process_delta_time()
	await M._wait(0.5)
	# (his death's list: "die", or the Warped Wordsmith's "death", a move of his own played before he falls)
	var die_list := "die" if b.art.has("die") else "death"
	var die_len: float = b.art.length(die_list) if b.art.has(die_list) else 0.0
	if b.state == "sleep":
		M._monsters.wake(b)
		await M._wait(0.3)
	# (struck down: as a blow that takes the last of his life does)
	# (the hero stood beside him, not on him, as the blow falls: the staging, not the fight)
	var beside := Vector2(2.5, 2.5)
	if OS.has_environment("WS_BOSSDEATHS_BESIDE"):
		var xy: PackedStringArray = OS.get_environment("WS_BOSSDEATHS_BESIDE").split(",")
		beside = Vector2(float(xy[0]), float(xy[1]))
	h.world = M._free_near(b.world + beside)
	var fell_at: Vector2 = b.world
	var labels0: int = _labels()
	var most_drops := 0
	var taken_early := 0
	b.life = 1.0
	b.hurt(1e9)
	# (one who falls in more than one stroke, the Warped Wordsmith (his boar, then himself): struck again whenever he can be, till
	# his death begins; the clock from there)
	var tk := 0.0
	while not b.dead and str(b._list) != die_list and tk < 30.0:
		await M.get_tree().process_frame
		tk += M.get_process_delta_time()
		if not (b.h2 != null and b.h2.has_method("invulnerable") and b.h2.invulnerable(b)):
			b.life = 1.0
			b.hurt(1e9)
	fell_at = b.world
	if not b.dead and str(b._list) != die_list:
		print("BOSS DEATHS: he did not fall (state %s, list %s, waits %s, %.1f tiles from the hero)" % [b.state, b._list, b.waits, b.world.distance_to(h.world)])
	var t := 0.0
	var drawn_until := 0.0
	var gone_at := -1.0
	var names_at := -1.0
	var trace: Array = []
	var shot := 0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		var body: bool = is_instance_valid(b) and b.is_inside_tree()
		var seen: bool = body and b.visible and b._sprite.visible and b._sprite.texture != null and b.modulate.a > 0.05
		if seen:
			drawn_until = t
		elif gone_at < 0.0:
			gone_at = t
		if names_at < 0.0 and _labels() > labels0:
			names_at = t
		var n_drops: int = M.loot._drops.size()
		if t < die_len and n_drops < most_drops:
			taken_early = maxi(taken_early, most_drops - n_drops)
		most_drops = maxi(most_drops, n_drops)
		if int(t * 4.0) != int((t - M.get_process_delta_time()) * 4.0):
			trace.append("%.2f:%s" % [t, ("%s/%d%s" % [b._list, int(b._anim_t * b.art.fps(b._list)) if b.art.has(b._list) else -1, "" if seen else " UNSEEN(vis %s spr %s tex %s a %.2f)" % [b.visible, b._sprite.visible, b._sprite.texture != null, b.modulate.a]]) if body else "freed"])
		# (a close picture round where he fell, every other frame (15 a second, a film): 400 x 300 of the game's view, kept at twice)
		if dir != "" and Engine.get_process_frames() % 2 == 0:
			var img: Image = M.get_viewport().get_texture().get_image()
			var on_him: Vector2 = b.world if body else fell_at
			var at: Vector2 = M.get_viewport().get_canvas_transform() * Iso.to_screen(on_him.x, on_him.y)
			var r := Rect2i(Vector2i(clampi(int(at.x) - 200, 0, img.get_width() - 400), clampi(int(at.y) - 210, 0, img.get_height() - 300)), Vector2i(400, 300))
			var crop := img.get_region(r)
			crop.resize(800, 600, Image.INTERPOLATE_NEAREST)
			crop.save_png(dir.path_join("death_%s_%s_%03d.png" % [P.kind, _mode(), shot]))
			shot += 1
	print("BOSS DEATHS (%s, %s): his death %.2f s long; his body drawn to %.2f s%s; his loot's names up at %s; %s" % [P.kind, _mode(), die_len, drawn_until,
		"" if gone_at < 0.0 else " (first not drawn at %.2f s)" % gone_at, "%.2f s" % names_at if names_at >= 0.0 else "none", " ".join(PackedStringArray(trace))])
	var oks: Array = [die_len > 0.0]
	# (how near his body the nearest thing he dropped lies, tiles)
	var nearest := INF
	for d in M.loot._drops:
		nearest = minf(nearest, (d["at"] as Vector2).distance_to(fell_at))
	print("BOSS DEATHS (%s, %s): the nearest of his drops lies %.2f tiles from his body" % [P.kind, _mode(), nearest])
	oks.append(drawn_until >= minf(die_len, secs - 0.1))
	if _mode() == "held" or _mode() == "both":
		oks.append(names_at < 0.0 or names_at >= die_len - 0.05)
	if _mode() == "clear" or _mode() == "both":
		oks.append(nearest >= 1.5)
	# (nothing of his taken before his death has played: what lies of his only grows till then)
	oks.append(taken_early == 0)
	print("BOSS DEATHS (%s, %s): of his drops taken before his death had played %d" % [P.kind, _mode(), taken_early])
	var right := 0
	var wrong := 0
	for ok in oks:
		if ok:
			right += 1
		else:
			wrong += 1
	print("BOSS DEATHS: right %d / wrong %d" % [right, wrong])


func _on() -> bool:
	return preload("res://scripts/monster.gd").BOSS_DEATHS > 0


func _mode() -> String:
	return ["off", "held", "clear", "both"][clampi(preload("res://scripts/monster.gd").BOSS_DEATHS, 0, 3)]


## How many loot names lie on the floor now.
func _labels() -> int:
	var n := 0
	for d in M.loot._drops:
		if d.has("tag") and is_instance_valid(d["node"]) and d["node"].visible:
			n += 1
	return n
