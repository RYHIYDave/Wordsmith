## CHECK: THE PAIR'S ENTRANCE (boss_cines/scraper.gd), what the stage's own check (check_boss_intro.gd) does not ask: `--only=pairintro
## --pairintro=1 --shots=<ABS dir> --phone=1266x585 --touch=1`. What it holds in memory and that it lets go; CUT SHORT, the hero fallen in the
## middle of a rake: nothing of it left, both of them there and their own; played out, the two let go of together, and their fight to its
## end, blow by blow till each has fallen. A line a thing; the last, "PAIRINTRO: N checks, M wrong".
extends RefCounted

const Intro := preload("res://scripts/check_boss_intro.gd")
const Cine := preload("res://scripts/boss_cine.gd")
const Iso := preload("res://scripts/iso.gd")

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
	# THE CARD: 80 dots clear on either side, in every shape of screen
	var was = M._hud.card
	M._hud.card = {"name": Cine.spec_of("scraper")["names"], "t": 0.0, "secs": 1.0, "free": 80}
	var said: Array = []
	var clear := true
	for W in [390.0, 512.0, 580.0, 633.0, 700.0, 800.0]:
		var nm := str(M._hud.card["name"]).to_upper()
		var side: float = W - M._hud._width(nm) * M._hud.card_scale(nm, W)
		clear = clear and side >= 80.0
		said.append("%d wide: %d" % [W * 2, side])
	M._hud.card = was
	_line(clear, "THE CARD, \"%s\": dots clear on either side, by the screen's width: %s" % [Cine.spec_of("scraper")["names"], ", ".join(said)])
	if M._arg("pairstarts") == "1":
		await _starts()
		return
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
	# THEIR FIGHT, to its end, by the hero's own blows (he is steered at the nearer of the two and strikes; nothing hurts him)
	h.unhurt = true
	var t := 0.0
	var acts := {}
	# (one fallen is taken off the floor a while after: gone, it has fallen)
	var down := func(m) -> bool: return not is_instance_valid(m) or m.dead
	while t < 420.0 and not (down.call(a) and down.call(b)):
		var it = null
		for m in [a, b]:
			if not down.call(m):
				acts["%s %s" % [m.kind, m._list]] = true
				if it == null or m.world.distance_to(h.world) < it.world.distance_to(h.world):
					it = m
		if it != null:
			var d: Vector2 = it.world - h.world
			C._stick(Vector2.ZERO if d.length() < it.r + 0.9 else (Iso.to_screen(d.x, d.y)).normalized())
			h.auto_attack = d.length() < it.r + 1.6
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	C._stick(Vector2.ZERO)
	h.auto_attack = false
	var how := func(m) -> String: return "fallen" if down.call(m) else "at %.0f of %.0f" % [m.life, m.max_life]
	_line(down.call(a) and down.call(b) and h.alive, "FIGHT: by the hero's own blows, %.0f s: the Scraper %s, the Quill %s, the hero alive %s; what they did: %s" % [t, how.call(a), how.call(b), h.alive, ", ".join(acts.keys())])
	await C._secs(2.0)
	_line(M._doors.intro_t == 0.0 and Cine._on == null and h.held <= 0.0 and h._cam.zoom == Vector2.ONE, "FIGHT: over, the hero free, the camera his own")
	print("PAIRINTRO: %d checks, %d wrong" % [n, bad])


## `--pairstarts=1`: HOW THE FIGHT BEGINS, five times over, the hero standing still: when the first blow lands on him, and when each of the two
## begins its first act; never before 1.9 s, never both begun in the first second and a half.
func _starts() -> void:
	for k in 5:
		var w := await _in("START %d" % (k + 1))
		if Cine._on == null:
			break
		var a = w["boss"]
		var b = M._doors._partner(a)
		h.unhurt = false
		while a.waits:
			h.life = h.max_life
			await M.get_tree().process_frame
		var full: float = h.life + h.barrier
		var S := {"hit": -1.0, "a": -1.0, "b": -1.0}
		var t := 0.0
		while t < 6.0 and (float(S["hit"]) < 0.0 or float(S["b"]) < 0.0 or float(S["a"]) < 0.0):
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			if float(S["hit"]) < 0.0 and h.life + h.barrier < full - 0.01:
				S["hit"] = t
			for e in [["a", a], ["b", b]]:
				if float(S[e[0]]) < 0.0 and e[1].h2 != null and e[1].h2.act != null:
					S[e[0]] = t
		var both: bool = float(S["a"]) >= 0.0 and float(S["b"]) >= 0.0 and maxf(S["a"], S["b"]) < 1.5
		_line((float(S["hit"]) < 0.0 or float(S["hit"]) >= 1.9) and not both, "START %d: %.1f tiles apart; the Scraper's first act %.2f s in, the Quill's %.2f; the first blow on him %.2f (-1: none in 6 s)" % [k + 1, h.world.distance_to(a.world), S["a"], S["b"], S["hit"]])
	print("PAIRINTRO: %d checks, %d wrong" % [n, bad])
