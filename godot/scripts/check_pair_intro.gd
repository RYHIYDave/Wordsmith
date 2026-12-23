## CHECK: THE PAIR'S ENTRANCE (boss_cines/scraper.gd), what the stage's own check (check_boss_intro.gd) does not ask: `--only=pairintro
## --pairintro=1 --shots=<ABS dir> --phone=1266x585 --touch=1`. What it holds in memory and that it lets go; CUT SHORT, the hero fallen in the
## middle of a rake: nothing of it left, both of them there and their own; played out, the two let go of together, and their fight to its
## end, blow by blow till each has fallen. A line a thing; the last, "PAIRINTRO: N checks, M wrong".
extends RefCounted

const Intro := preload("res://scripts/check_boss_intro.gd")
const Cine := preload("res://scripts/boss_cine.gd")

var M
var h
var C
var n := 0
var bad := 0


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad += 1
	print("PAIRINTRO %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _things() -> int:
	return M.look.flat_layer.get_child_count() + M.look.stands.get_child_count()


## (every picture of the scene's still shown on the floor)
func _left() -> int:
	var k := 0
	for layer in [M.look.flat_layer, M.look.stands]:
		for s in layer.get_children():
			if s is Sprite2D and not s.is_queued_for_deletion() and s.texture != null and str(s.texture.resource_path).contains("pair_entrance"):
				k += 1
	return k


func _mb() -> float:
	return Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1e6


func _in(tag: String) -> Dictionary:
	var w: Dictionary = await C._go_in("scraper", tag)
	_line(not w.is_empty() and w.get("walked", false) and Cine._on != null and not Cine._on.waiting, "%s: he walked in and it began" % tag)
	return w


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	C = Intro.new()
	C.M = main
	C.h = hero
	C.dir = dir
	# CUT SHORT
	var w := await _in("CUT")
	var a = w["boss"]
	var b = M._doors._partner(a)
	while Cine._on != null and float(Cine._on.t) < 5.9:
		await M.get_tree().process_frame
	_line(_left() > 5 and a.cine != null and b.cine == a.cine and not a._sprite.visible and not b._sprite.visible, "CUT: in the middle of a rake, %d of its pictures up, the two held by one scene, neither's own picture shown" % _left())
	h.stays_down = true
	h.unhurt = false
	h._invuln = 0.0
	h.life = 0.0
	h._fall()
	await C._frames(4)
	_line(_left() == 0 and a.cine == null and b.cine == null and a._sprite.visible and b._sprite.visible and not a.has_meta("pair_scene"), "CUT: the hero fallen: %d of its pictures left; both let go of (%s, %s), both seen (%s, %s)" % [_left(), a.cine == null, b.cine == null, a._sprite.visible, b._sprite.visible])
	# (up again by the death screen's own button, as in play)
	var k := 0.0
	while k < 6.0 and M._mini.open != "death":
		await M.get_tree().process_frame
		k += M.get_process_delta_time()
	if M._mini.open == "death":
		M._mini._press("death")
	await C._secs(1.5)
	h.stays_down = false
	# PLAYED OUT
	w = await _in("WHOLE")
	if Cine._on == null:
		print("PAIRINTRO: %d checks, %d wrong" % [n, bad])
		return
	a = w["boss"]
	b = M._doors._partner(a)
	await C._secs(1.0)
	var most := _mb()
	var long: float = float(Cine._on.long)
	while Cine._on != null and float(Cine._on.t) < long - 0.1:
		most = maxf(most, _mb())
		await M.get_tree().process_frame
	var up := _left()
	await C._secs(1.3)
	_line(up > 0 and _left() == 0 and a.cine == null and b.cine == null and not a.waits and not b.waits, "WHOLE: over: %d of its pictures left 1.2 s into the fight; both let go of and awake (%s, %s)" % [_left(), a.state, b.state])
	await C._secs(0.5)
	print("PAIRINTRO memory: %.1f MB of pictures at most in it, %.1f MB after it (their fight's own come in meanwhile)" % [most, _mb()])
	# THEIR FIGHT, to its end: he stands unhurt, and strikes the one that stands till it falls
	h.unhurt = true
	var acts := {}
	var t := 0.0
	var fell: Array = []
	while t < 70.0 and (not a.dead or not b.dead):
		for m in [a, b]:
			if is_instance_valid(m) and not m.dead:
				acts["%s %s" % [m.kind, m._list]] = true
		if t > 12.0 and fmod(t, 0.25) < 0.034:
			var it = a if not a.dead else b
			it.hurt(it.max_life * 0.03)
		for m in [a, b]:
			if m.dead and not fell.has(m.kind):
				fell.append(m.kind)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	_line(a.dead and b.dead and h.alive, "FIGHT: both fallen after %.0f s (%s), the hero alive; what they did: %s" % [t, fell, ", ".join(acts.keys())])
	await C._secs(2.0)
	_line(M._doors.intro_t == 0.0 and Cine._on == null and h.held <= 0.0 and h._cam.zoom == Vector2.ONE, "FIGHT: over, the hero free, the camera his own")
	print("PAIRINTRO: %d checks, %d wrong" % [n, bad])
