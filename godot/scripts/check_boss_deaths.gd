## THE BOSSES' DEATHS PLAYED WHOLE (the launch audit's films, 14 Dec 2026; BOSS_DEATHS, on at 3 by his pick of 14 Dec 2026): a boss laid on
## his floor as the profile run lays him (check_boss_profile.gd _trial), the hero set off from him, and struck down; then for
## WS_BOSSDEATHS_SECS (5 s) of the game's clock, every frame: whether his body is drawn (in the tree, seen, its sprite shown with a
## picture, not faded out), which list and picture it shows, and when his loot's names come up.
##   WS_BOSSDEATHS_BOSS=<kind> (headsman, princess, prince, gqueen, wsboss ...)
##   --only=bossdeaths --bossdeaths=0|1|2|3 (3 with none) --shots=<dir>      prints "BOSS DEATHS: ..." and right / wrong: with the switch on, his
##   body drawn for the whole of his death (its list's length), and no loot name up before it has played.
extends RefCounted

const Profile := preload("res://scripts/check_boss_profile.gd")
const Iso := preload("res://scripts/iso.gd")

var M
var h
## (the boss's kind, for a kind left as today: monster.gd BOSS_DEATHS_NOT)
var kind := ""


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	var P = Profile.new()
	P.M = main
	P.h = hero
	P.dir = dir
	P.kind = OS.get_environment("WS_BOSSDEATHS_BOSS") if OS.has_environment("WS_BOSSDEATHS_BOSS") else "headsman"
	kind = str(P.kind)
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
	# (his entrance, where he has one, however long: main.gd scene_over)
	while b.waits and (w < 12.0 or h.scene_on):
		# (one out on open ground waits till he comes into it: brought nearer each second)
		if int(w) != int(w - M.get_process_delta_time()) and w > 1.0:
			h.world = M._free_near(h.world.move_toward(b.world, 2.0))
		await M.get_tree().process_frame
		w += M.get_process_delta_time()
	# (THE DROWNED EYE, as the profile run fights him: on his stone, the practice room's way, no ward)
	if P.kind == "eye":
		M.practice = true
		h.world = Profile.CF.stone_to_world(Profile.Colossus.stone_of(b), 8.5, 6.5)
		b.wake_up()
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
	if P.kind != "eye":
		h.world = M._free_near(b.world + beside)
	var fell_at: Vector2 = b.world
	var labels0: int = _labels()
	var most_drops := 0
	var taken_early := 0
	# (THE FULL ACCOUNT: every drop his death makes, by its node; when it first shows, how far from his body, when it is taken; and the
	# game's lines said from the blow on, for the timeline against today)
	var before := {}
	for d in M.loot._drops:
		before[d["node"].get_instance_id()] = true
	var kill := {}
	var said: Array = []
	var said_seen := {}
	b.life = 1.0
	b.hurt(1e9)
	# (one who falls in more than one stroke, the Warped Wordsmith (his boar, then himself), or is held up by his own rules: struck
	# again whenever he can be, till his death begins; the clock from there)
	var tk := 0.0
	# (THE DROWNED EYE falls as his own fight has him fall: his tentacles struck down whenever the fight lets them be struck, phase by
	# phase, then his body in phase 3 where it can be; the hero kept on his stone, where the fight is stepped)
	var eye_stone: Vector2 = h.world
	var cap := 240.0 if P.kind == "eye" else 60.0
	while not b.dead and str(b._list) != die_list and tk < cap:
		await M.get_tree().process_frame
		tk += M.get_process_delta_time()
		h.life = h.max_life
		if P.kind == "eye":
			h.world = eye_stone
			for o in M._monsters.list.duplicate():
				if is_instance_valid(o) and o != b and not o.dead and o.kind == "eye" and o.h2 != null and o.h2.reachable(o):
					o.life = 1.0
					o.hurt(1e9)
			if b.h2 != null and not b.h2.reachable(b):
				continue
		if not (b.h2 != null and b.h2.has_method("invulnerable") and b.h2.invulnerable(b)):
			b.life = 1.0
			b.hurt(1e9)
	if P.kind == "eye":
		print("BOSS DEATHS (eye): fallen after %.1f s of his fight; his art %s, its \"die\" %s, length %.2f s" % [tk, b.art.name if b.art != null else "none", b.art.has("die") if b.art != null else false, b.art.length("die") if b.art != null and b.art.has("die") else 0.0])
	fell_at = b.world
	if not b.dead and str(b._list) != die_list:
		print("BOSS DEATHS: he did not fall (state %s, list %s, waits %s, %.1f tiles from the hero)" % [b.state, b._list, b.waits, b.world.distance_to(h.world)])
	# (WS_BOSSDEATHS_LEAVE=town: he leaves the level WS_BOSSDEATHS_LEAVE_AT (0.5) s after the blow, his loot still held back: what he
	# has then, gold, the bag, his words, against today's)
	if OS.get_environment("WS_BOSSDEATHS_LEAVE") != "":
		var at := float(OS.get_environment("WS_BOSSDEATHS_LEAVE_AT")) if OS.has_environment("WS_BOSSDEATHS_LEAVE_AT") else 0.5
		var g0: int = M.loot.gold
		var b0: int = M.loot.bag.size()
		var w0 := 0
		for k in M.loot.words:
			w0 += int(M.loot.words[k])
		var tl := 0.0
		while tl < at:
			await M.get_tree().process_frame
			tl += M.get_process_delta_time()
			h.life = h.max_life
		var how := OS.get_environment("WS_BOSSDEATHS_LEAVE")
		if how == "waypoint":
			M.go_warp("town")
		else:
			M.go_to("town", "start")
		await M._wait(2.0)
		var w1 := 0
		for k in M.loot.words:
			w1 += int(M.loot.words[k])
		print("BOSS DEATHS LEAVE (%s, %s, by %s at %.1f s): gold +%d, the bag +%d, words +%d; in %s" % [P.kind, _mode(), how, at, M.loot.gold - g0, M.loot.bag.size() - b0, w1 - w0, M.place])
		return
	secs = maxf(secs, die_len + 1.5)
	var t := 0.0
	var drawn_until := 0.0
	var gone_at := -1.0
	var names_at := -1.0
	var trace: Array = []
	var shot := 0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.life = h.max_life
		var body: bool = is_instance_valid(b) and b.is_inside_tree()
		var seen: bool = body and b.visible and b._sprite.visible and b._sprite.texture != null and b.modulate.a > 0.05
		if seen:
			drawn_until = t
		elif gone_at < 0.0:
			gone_at = t
		if names_at < 0.0 and _labels() > labels0:
			names_at = t
		_account(kill, before, t, fell_at)
		for m in M.loot.msgs:
			var key := str(m["text"])
			if not said_seen.has(key):
				said_seen[key] = true
				said.append("%.1f %s" % [t, key.left(48)])
		var n_drops: int = M.loot._drops.size()
		if t < die_len and n_drops < most_drops:
			taken_early = maxi(taken_early, most_drops - n_drops)
		most_drops = maxi(most_drops, n_drops)
		if int(t * 4.0) != int((t - M.get_process_delta_time()) * 4.0):
			trace.append("%.2f:%s" % [t, ("%s/%d%s" % [b._list, int(b._anim_t * b.art.fps(b._list)) if b.art.has(b._list) else -1, "" if seen else " UNSEEN"]) if body else "freed"])
		if dir != "" and OS.get_environment("WS_BOSSDEATHS_FULL") != "1" and Engine.get_process_frames() % 2 == 0:
			var img: Image = M.get_viewport().get_texture().get_image()
			var on_him: Vector2 = b.world if body else fell_at
			var at: Vector2 = M.get_viewport().get_canvas_transform() * Iso.to_screen(on_him.x, on_him.y)
			var r := Rect2i(Vector2i(clampi(int(at.x) - 200, 0, img.get_width() - 400), clampi(int(at.y) - 210, 0, img.get_height() - 300)), Vector2i(400, 300))
			var crop := img.get_region(r)
			crop.resize(800, 600, Image.INTERPOLATE_NEAREST)
			crop.save_png(dir.path_join("death_%s_%s_%03d.png" % [P.kind, _mode(), shot]))
			shot += 1
	print("BOSS DEATHS (%s, %s): his death %.2f s long; his body drawn to %.2f s%s; his loot's names up at %s; %s" % [P.kind, _mode(), die_len, drawn_until,
		"" if gone_at < 0.0 else " (first not drawn at %.2f s)" % gone_at, "%.2f s" % names_at if names_at >= 0.0 else "none", " ".join(PackedStringArray(trace.slice(0, 12)))])
	# (all he dropped, walked onto one by one: taken, or why not)
	for id in kill:
		var e: Dictionary = kill[id]
		if float(e["taken"]) >= 0.0:
			continue
		var d = _drop_of(id)
		if d == null:
			continue
		h.world = d["at"]
		var w2 := 0.0
		while _drop_of(id) != null and w2 < 2.5:
			await M.get_tree().process_frame
			w2 += M.get_process_delta_time()
			# (two pieces in his reach at once: the game offers him the choice; taken as a player takes it, by E)
			if w2 > 0.6 and w2 < 0.7 and M.loot.offer != "":
				await M._key(KEY_E)
			if OS.get_environment("WS_BOSSDEATHS_DBG") == "1" and str(d["kind"]) == "orb" and w2 > 1.0 and w2 < 1.04:
				print("BOSS DEATHS dbg orb: at %s, hero %s, age %.2f, life %.0f/%.0f, alive %s, bag %d" % [d["at"], h.world, float(d["age"]), h.life, h.max_life, h.alive, M.loot.bag.size()])
			# (hurt, so that a life orb is wanted and taken)
			h.life = h.max_life * 0.5
			h.world = d["at"]
		if _drop_of(id) == null:
			e["taken"] = t + w2
			e["walked"] = true
	var made := {}
	var shown := 0
	var taken := 0
	var lost: Array = []
	var early := 0
	var over_body := 0
	var held_words := 0
	for id in kill:
		var e: Dictionary = kill[id]
		made[e["kind"]] = int(made.get(e["kind"], 0)) + 1
		# (the Meldstone is left alone by every way: not held, not laid round him)
		var held: bool = _mode() in ["held", "both"] and e["kind"] != "stone" and not (_mode() == "both" and (e["kind"] == "gold" or e["kind"] == "orb"))
		if float(e["seen"]) >= 0.0:
			shown += 1
			if held and float(e["seen"]) < die_len - 0.05:
				early += 1
			if _mode() in ["clear", "both"] and e["kind"] != "stone" and float(e["dist"]) < 1.5:
				over_body += 1
		if float(e["taken"]) >= 0.0:
			taken += 1
		elif float(e["seen"]) < 0.0:
			lost.append(e["kind"])
		if held and e["kind"] == "word":
			held_words += 1
	print("BOSS DEATHS (%s, %s): he dropped %d (%s); shown %d; taken %d; lost %s; shown before his death had played %d; shown on his body %d; words held %d (no floor light while held: loot.gd _process)" % [P.kind, _mode(), kill.size(), str(made), shown, taken, str(lost), early, over_body, held_words])
	print("BOSS DEATHS (%s, %s): each: %s" % [P.kind, _mode(), " ".join(PackedStringArray(kill.values().map(func(e): return "%s(seen %.2f at %.1f, taken %.2f)" % [e["kind"], e["seen"], e["dist"], e["taken"]])))])
	print("BOSS DEATHS (%s, %s): said from the blow: %s" % [P.kind, _mode(), " | ".join(PackedStringArray(said))])
	var oks: Array = [die_len > 0.0 or P.kind == "wsboss", drawn_until >= minf(die_len, secs - 0.1)]
	if _on():
		oks.append(early == 0)
		oks.append(lost.is_empty() and taken == kill.size())
		if _mode() in ["clear", "both"]:
			oks.append(over_body == 0)
	var right := 0
	var wrong := 0
	for ok in oks:
		if ok:
			right += 1
		else:
			wrong += 1
	print("BOSS DEATHS: right %d / wrong %d" % [right, wrong])


## (the full account) Every drop not lying before the blow: when it first shows and how far from his body, when it is gone.
func _account(kill: Dictionary, before: Dictionary, t: float, fell_at: Vector2) -> void:
	var now := {}
	for d in M.loot._drops:
		var id: int = d["node"].get_instance_id()
		now[id] = true
		if before.has(id):
			continue
		if not kill.has(id):
			kill[id] = {"kind": str(d["kind"]), "made": t, "seen": -1.0, "dist": -1.0, "taken": -1.0}
		var e: Dictionary = kill[id]
		if float(e["seen"]) < 0.0 and d["node"].visible:
			e["seen"] = t
			e["dist"] = (d["at"] as Vector2).distance_to(fell_at)
	for id in kill:
		if not now.has(id) and float(kill[id]["taken"]) < 0.0:
			kill[id]["taken"] = t


func _drop_of(id: int):
	for d in M.loot._drops:
		if d["node"].get_instance_id() == id:
			return d
	return null


func _on() -> bool:
	return _mode() != "off"


func _mode() -> String:
	var Mo := preload("res://scripts/monster.gd")
	if kind in Mo.BOSS_DEATHS_NOT:
		return "off"
	return ["off", "held", "clear", "both"][clampi(Mo.BOSS_DEATHS, 0, 3)]


## How many loot names lie on the floor now.
func _labels() -> int:
	var n := 0
	for d in M.loot._drops:
		if d.has("tag") and is_instance_valid(d["node"]) and d["node"].visible:
			n += 1
	return n
