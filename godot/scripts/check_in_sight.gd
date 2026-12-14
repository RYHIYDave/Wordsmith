## CHECKS: IN SIGHT (in_sight.gd; the launch audit's hidden-fights): pictures, before and after, at the phone's size, of the moments the
## audit found: `--only=insight --part=queen` (the Carrion Queen in front of the hero: floor 7) and `--part=small --kind=headsman|princess`
## (a small boss under the Warrior's Whirlwind with a warning of his live). Fought as the profile run fights (check_boss_profile.gd _fight:
## the good player, the floor's Warrior). Each moment, paused, drawn three times: as the game is now (both ways off), our pick (1), the
## other way (2); and once more with the hero's blows' layer back in its own place, against the first, which must be the same dot for dot
## (the one change made to the game's own drawing while it is on: in_sight.gd sets fx.gd's `_air` on its own). The screen kept whole
## and a close crop round the hero, doubled. A moment is one where at least COVER_MOST of the subject is covered (the hero by a figure in
## front of him; the boss by the hero in front of him and his blows), and, for a small boss, a warning is drawn.
##   `--part=cost --kind=<boss>`: the fight with it on and off by turns (a second each, WS_INSIGHT_SECS long), the frames' time by the
##   clock each way, and what in_sight.gd's own step costs a frame.
extends RefCounted

const Profile := preload("res://scripts/check_boss_profile.gd")
const InSight := preload("res://scripts/in_sight.gd")

const COVER_MOST := 0.35
const COVER_SMALL := 0.15
var _dir := ""
var _shots := 0


func run(M, h, dir: String, part: String, kind: String) -> void:
	_dir = dir
	InSight.HERO_WAY = 1
	InSight.WARN_WAY = 1
	if part == "cost":
		await _cost(M, h, kind if kind != "" else "headsman")
		return
	var queen := part == "queen"
	if queen:
		kind = "queen"
	elif kind == "":
		kind = "headsman"
	var secs := float(OS.get_environment("WS_INSIGHT_SECS")) if OS.has_environment("WS_INSIGHT_SECS") else 60.0
	var P = Profile.new()
	P.M = M
	P.h = h
	P.dir = dir
	P.kind = kind
	seed(4242)
	P._fight("warrior", int(Profile.FLOOR_OF[kind]), "good", secs + 30.0)
	var w := 0.0
	while (P._boss == null or not is_instance_valid(P._boss)) and w < 60.0:
		await M._wait(0.25)
		w += 0.25
	var b = P._boss
	var S = M.in_sight
	if b == null or S == null:
		print("INSIGHT %s WRONG: no %s, or in_sight.gd not laid (%s)" % [kind, kind, str(S)])
		return
	# (a small boss given four times his life, for the pictures only: the good player kills him before he is often under him)
	if not queen:
		b.max_life *= 4.0
		b.life = b.max_life
	await M._wait(1.0)
	var t := 0.0
	var last := -10.0
	var most := 0.0
	var seen := 0
	while t < secs and is_instance_valid(b) and not b.dead and _shots < 4:
		await M._wait(0.1)
		t += 0.1
		if t - last < 2.0:
			continue
		var c: Vector2i = S.covered("hero", "front") if queen else S.covered("boss", "bcover")
		if c.x <= 0:
			continue
		var share := float(c.y) / float(c.x)
		most = maxf(most, share)
		var warn: int = 0 if queen else S.warn_dots()
		var whirl: bool = queen or str(h._act) == "whirl" or not h.channel().is_empty()
		if share >= (COVER_MOST if queen else COVER_SMALL) and (queen or (whirl and (warn > 40 or OS.get_environment("WS_INSIGHT_LAY") != "0"))):
			seen += 1
			last = t
			# (a warning of his laid under the hero, as his own blows lay them (perils.gd warn, no harm in it), so that every picture has one
			# where the hero and his Whirlwind stand on it)
			if not queen and OS.get_environment("WS_INSIGHT_LAY") != "0":
				M._monsters.perils.warn(h.world.x, h.world.y, 1.3, 1.2, 0.0, b)
				await M._wait(0.35)
			await _moment(M, h, S, "%s_%02d_t%04.1f" % [kind, _shots, t], share, warn)
	print("INSIGHT %s %s: %d moments drawn (%d found), the most of the %s covered %.0f%%, fought %.1f s" % [kind, "OK" if _shots > 0 else "WRONG", _shots, seen,
		"hero" if queen else "boss", most * 100.0, t])


## One moment, paused: drawn as now, our pick and the other way, each kept whole and cropped round the hero; and the first drawn again
## with the blows' layer in its own place, which must be the same.
func _moment(M, h, S, name: String, share: float, warn: int) -> void:
	var tree = M.get_tree()
	tree.paused = true
	var shots := {}
	for way in [[0, 0, "before"], [1, 1, "pick"], [2, 2, "other"]]:
		S.set_ways(way[0], way[1])
		await RenderingServer.frame_post_draw
		await RenderingServer.frame_post_draw
		shots[way[2]] = M.get_viewport().get_texture().get_image()
	# (the blows' layer back in its own place, the ways off: as the game draws it with the switches off; the HUD hidden for this
	# pair, as it moves of itself while the game is paused)
	var hid := _hide_layers(M)
	S.set_ways(0, 0)
	await RenderingServer.frame_post_draw
	var before_bare: Image = M.get_viewport().get_texture().get_image()
	var over = M.fx.get("_air")
	over.top_level = false
	await RenderingServer.frame_post_draw
	await RenderingServer.frame_post_draw
	var plain: Image = M.get_viewport().get_texture().get_image()
	over.top_level = true
	var diff := _diff(plain, before_bare)
	S.set_ways(1, 1)
	_show_layers(hid)
	tree.paused = false
	if M._monsters != null:
		for m in M._monsters.list:
			if is_instance_valid(m) and m.boss:
				print("INSIGHT size %s: his box %.0f, the hero's %.0f (%.1f times)" % [m.kind, InSight._area(m._sprite), InSight._area(h._sprite), InSight._area(m._sprite) / maxf(1.0, InSight._area(h._sprite))])
	var hp: Vector2 = h.get_global_transform_with_canvas().origin
	for k in shots:
		var img: Image = shots[k]
		img.save_png("%s/insight_%s_%s.png" % [_dir, name, k])
		var r := Rect2i(Vector2i(hp) - Vector2i(220, 200), Vector2i(440, 300)).intersection(Rect2i(Vector2i.ZERO, img.get_size()))
		var crop := img.get_region(r)
		crop.resize(r.size.x * 2, r.size.y * 2, Image.INTERPOLATE_NEAREST)
		crop.save_png("%s/insight_%s_%s_crop.png" % [_dir, name, k])
	if OS.has_environment("WS_INSIGHT_MASKS"):
		for k in S._vp:
			S._vp[k].get_texture().get_image().save_png("%s/insight_%s_mask_%s.png" % [_dir, name, k])
	_shots += 1
	print("INSIGHT moment %s: %.0f%% covered, warning dots %d; as now against the game's own drawing (the blows' layer in its place): %s" % [name,
		share * 100.0, warn, "the same" if diff == 0 else "%d dots DIFFERENT" % diff])


func _diff(a: Image, b: Image) -> int:
	if a.get_size() != b.get_size():
		return -1
	var n := 0
	for y in a.get_height():
		for x in a.get_width():
			if a.get_pixel(x, y) != b.get_pixel(x, y):
				n += 1
	return n


## The fight, the ways on and off by turns, a second each: the frames' time by the clock each way, and in_sight.gd's own step.
func _cost(M, h, kind: String) -> void:
	var secs := float(OS.get_environment("WS_INSIGHT_SECS")) if OS.has_environment("WS_INSIGHT_SECS") else 40.0
	var P = Profile.new()
	P.M = M
	P.h = h
	P.dir = _dir
	P.kind = kind
	seed(4242)
	P._fight("warrior", int(Profile.FLOOR_OF[kind]), "good", secs + 30.0)
	var w := 0.0
	while (P._boss == null or not is_instance_valid(P._boss)) and w < 60.0:
		await M._wait(0.25)
		w += 0.25
	var S = M.in_sight
	if S == null:
		print("INSIGHT COST WRONG: in_sight.gd not laid")
		return
	await M._wait(1.0)
	var on := []
	var off := []
	var step_us := 0
	var step_n := 0
	var t := 0.0
	var turn := 0
	while t < secs:
		var is_on := turn % 2 == 0
		S.set_ways(1 if is_on else 0, 1 if is_on else 0)
		S.timing = is_on
		# (the first frame after a change left out: the masks begin or stop)
		await RenderingServer.frame_post_draw
		var last := Time.get_ticks_usec()
		var tt := 0.0
		while tt < 1.0:
			await RenderingServer.frame_post_draw
			var now := Time.get_ticks_usec()
			(on if is_on else off).append((now - last) / 1000.0)
			last = now
			tt += 1.0 / 30.0
		t += 1.0
		turn += 1
	step_us = S.cost_us
	step_n = S.cost_frames
	S.set_ways(1, 1)
	print("INSIGHT COST %s: frames %d on, %d off; the mean frame %.2f ms on, %.2f ms off (%.2f ms more); the 95th in a hundred %.2f on, %.2f off; in_sight.gd's own step %.0f us a frame; its masks %d pictures of %s, %.1f MB" % [kind,
		on.size(), off.size(), _mean(on), _mean(off), _mean(on) - _mean(off), _p95(on), _p95(off), float(step_us) / maxf(1.0, float(step_n)),
		5, str(M.get_viewport().get_visible_rect().size), 5.0 * M.get_viewport().get_visible_rect().size.x * M.get_viewport().get_visible_rect().size.y * 4.0 / 1048576.0])


static func _mean(a: Array) -> float:
	var s := 0.0
	for v in a:
		s += float(v)
	return s / maxf(1.0, float(a.size()))


static func _p95(a: Array) -> float:
	if a.is_empty():
		return 0.0
	var b := a.duplicate()
	b.sort()
	return float(b[mini(b.size() - 1, int(b.size() * 0.95))])


func _hide_layers(M) -> Array:
	var out: Array = []
	for n in M.get_tree().root.find_children("*", "CanvasLayer", true, false):
		if n.visible:
			n.visible = false
			out.append(n)
	return out


func _show_layers(hid: Array) -> void:
	for n in hid:
		if is_instance_valid(n):
			n.visible = true
