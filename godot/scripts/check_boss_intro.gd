## BOSS INTROS, CHECKED (boss_cine.gd BOSS_INTROS; doors.gd _intro; monster.gd `cine`; hud.gd `card_only`).
## `--only=bossintro [--bosskind=headsman|unfinished] --shots=<ABS dir> --phone=1266x585 --touch=1`.
## A Warrior made for the boss's floor is set down on it where the game itself wakes one fallen in the boss's fight (doors.gd
## _outside, outside his gate; on open ground, back from his ground), the floor's other monsters gone (a floor cleared), and walks in
## on his own feet (his walk, `auto_dir`) till the fight begins; then his hands are off.
##   THE HEADSMAN: twice, the switch OFF then ON. OFF: today's wait and line (no entrance, no bars). ON: his gate falls; his entrance
##   begins; the hero held in it; his line said once; a blow on the boss during it is "Not yet" (his life unchanged), and the hero's
##   life unchanged through it; then the fight begins (he is awake and acts), the hero freed, and nothing of it left on the screen
##   (no bars, the screen's writing back, the camera as it was).
##   THE UNFINISHED (`--bosskind=unfinished`): his own opening as the game plays it, the switch as it stands: every frame of it,
##   whether his figure is drawn and his life; nothing done to him.
## WS_BOSSINTRO_FILM=1: no blow struck and the OFF pass left out, for the film (Godot's own `--write-movie`): one line, BOSSINTRO
## FRAME, says the frame the entrance began on. A line a thing; the last, "BOSSINTRO: N checks, M wrong".
extends RefCounted

const Save := preload("res://scripts/save.gd")
const Cine := preload("res://scripts/boss_cine.gd")
const Iso := preload("res://scripts/iso.gd")

var M
var h
var dir := ""
var n := 0
var bad := 0
var film := false
## (the film's own frames: every frame from `_rolling` on, the game's picture doubled to the phone's size, named by the frame drawn)
var _rolling := false


func _roll() -> void:
	_rolling = true
	var fd := dir.path_join("film")
	DirAccess.make_dir_recursive_absolute(fd)
	while _rolling:
		await RenderingServer.frame_post_draw
		var img: Image = M.get_viewport().get_texture().get_image()
		img.resize(img.get_width() * 2, img.get_height() * 2, Image.INTERPOLATE_NEAREST)
		img.save_png(fd.path_join("f%06d.png" % Engine.get_frames_drawn()))


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad += 1
	print("BOSSINTRO %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _boss():
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss and not m.dead and not m.is_queued_for_deletion():
			return m
	return null


func _gate() -> Dictionary:
	for d in M._doors.map.doors:
		if d["kind"] == "bossgate":
			return d
	return {}


func _frames(k: int) -> void:
	for i in k:
		await M.get_tree().process_frame


func _secs(s: float, each := Callable()) -> void:
	var t := 0.0
	while t < s:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if each.is_valid():
			each.call(t)


## Onto floor f as a Warrior made for it.
func _onto(f: int) -> void:
	M.set_class("warrior", true)
	Save.restore_run(M, M.trial_run("warrior", f))
	M.loot.derive()
	M.hero_mode = "normal"
	M.in_endless = false
	await M.go_to("floor%d" % f, "down")
	await M._wait(1.0)
	M.loot.derive()
	h.life = h.max_life
	if M.sight != null:
		M.sight.see_all()
	# (a floor cleared: none of its own monsters left but the boss)
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and not o.boss:
			M._monsters.take_off(o)


## His walk toward world point `to`, by the stick (`auto_dir`, a screen direction), till `until` says so or `secs` have gone.
func _walk(to: Vector2, secs: float, until: Callable) -> bool:
	var t := 0.0
	while t < secs:
		if until.call():
			_stick(Vector2.ZERO)
			return true
		var w: Vector2 = (to - h.world)
		if w.length() < 0.2:
			break
		var s: Vector2 = Iso.to_screen(w.x, w.y) - Iso.to_screen(0, 0)
		_stick(s.normalized())
		await M.get_tree().process_frame
		var t_was := t
		t += M.get_process_delta_time()
		if OS.get_environment("WS_BOSSINTRO_DBG") == "1" and floori(t) != floori(t_was):
			print("BOSSINTRO DBG walk t %.1f at %s dir %s act '%s' held %.2f pace %.2f arrive %.2f alive %s proc %s" % [t, h.world, h.auto_dir, h._act, h.held, h.scene_pace, h._arrive_t, h.alive, h.is_processing()])
	_stick(Vector2.ZERO)
	return until.call()


## A thumb on the touch stick, pushed `s` (a screen direction; none, let go); without touch, the same as held keys (`auto_dir`).
func _stick(s: Vector2) -> void:
	var T = M._touch
	if T == null or not T.on:
		h.auto_dir = s
		return
	if s == Vector2.ZERO:
		T.stick = {"active": false, "id": -1, "ox": 0.0, "oy": 0.0, "dx": 0.0, "dy": 0.0, "t0": 0, "moved": 0.0}
		return
	var V: Vector2 = M.get_viewport().get_visible_rect().size / 2.0
	T.stick = {"active": true, "id": 77, "ox": 64.0, "oy": V.y - 64.0, "dx": s.x * 0.9, "dy": s.y * 0.9, "t0": T.stick.get("t0", 0), "moved": 1.0}


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	film = OS.get_environment("WS_BOSSINTRO_FILM") == "1"
	var kind: String = M._arg("bosskind") if M._arg("bosskind") != "" else "headsman"
	var was: bool = Cine.BOSS_INTROS
	if kind == "unfinished":
		await _unfinished()
	else:
		if not film:
			Cine.BOSS_INTROS = false
			await _headsman(false)
		Cine.BOSS_INTROS = true
		await _headsman(true)
	Cine.BOSS_INTROS = was
	_rolling = false
	await _frames(2)
	print("BOSSINTRO: %d checks, %d wrong" % [n, bad])


func _headsman(on: bool) -> void:
	await _onto(2)
	var boss = _boss()
	var g := _gate()
	if boss == null or g.is_empty():
		_line(false, "floor 2 has its Headsman and his gate (boss %s, gate %s)" % [boss, not g.is_empty()])
		return
	var tag := "ON" if on else "OFF"
	# where the game wakes one fallen in his fight: just outside his gate (doors.gd _outside)
	var out: Vector2 = M._doors._outside(g)
	h.world = out
	h.face = (boss.world - out).normalized()
	h.unhurt = false
	if film:
		_roll()
	await _secs(2.0)
	print("BOSSINTRO %s: set down outside his gate at %s (the boss at %s); paused %s, panel '%s', alive %s, place %s" % [tag, h.world, boss.world, M.get_tree().paused, M._mini.open if M._mini != null else "", h.alive, M.place])
	if not film:
		await M._snap(dir.path_join("bossintro_%s_outside.png" % tag))
	var mid := Vector2(g["middle"]["x"], g["middle"]["y"])
	var inside: Vector2 = mid + (mid - out).normalized() * 4.0
	var fell := func() -> bool: return int(g["want"]) == 0
	# (his line's frame as he walks in, before the gate falls: with the switch off it is said on the very frame it falls)
	var said_before: int = boss._said_frame
	var walked: bool = await _walk(inside, 8.0, fell)
	var f0: int = Engine.get_frames_drawn()
	print("BOSSINTRO FRAME %s %d (the gate fell; the hero %.2f tiles from him)" % [tag, f0, h.world.distance_to(boss.world)])
	_line(walked, "%s: he walked in on his own feet and the gate fell behind him (%.1f tiles inside its line)" % [tag, h.world.distance_to(mid)])
	var life_h: float = h.life
	var life_b: float = boss.life
	# (what is seen as it goes: kept in one dictionary, a lambda's own locals being copies)
	var W := {"said": 1 if boss._said_frame != said_before else 0, "said_frame": boss._said_frame, "held": false, "bars": false, "card": false, "struck": false, "acted": false, "t_act": -1.0}
	var cine_k := Cine._on != null
	var started := Engine.get_frames_drawn()
	var long: float = M._doors.intro_t
	var watch := func(t: float) -> void:
		if boss._said_frame != int(W["said_frame"]):
			W["said_frame"] = boss._said_frame
			W["said"] = int(W["said"]) + 1
		if t > 2.0 and t < 2.2:
			W["held"] = bool(W["held"]) or h.held > 0.0
			if Cine._on != null and is_instance_valid(Cine._on) and not Cine._on._rects.is_empty():
				W["bars"] = bool(W["bars"]) or (Cine._on._rects[0] as ColorRect).visible
			W["card"] = bool(W["card"]) or M._hud.card_only
		# (a blow on him as the entrance goes: "Not yet", his life as it was)
		if on and not film and not W["struck"] and t >= 2.5:
			W["struck"] = true
			boss.hurt(40.0)
	await _secs(maxf(long, 0.1) - 0.05, watch)
	_line(absf(h.life - life_h) < 0.01 and absf(boss.life - life_b) < 0.01, "%s: through the wait (%.1f s) nobody's life changed (the hero %.0f, the Headsman %.0f%s)" % [tag, long, h.life, boss.life, ", a blow of 40 on him during it: Not yet" if W["struck"] else ""])
	if on:
		_line(cine_k and absf(long - float(Cine.TABLE["headsman"]["long"])) < 0.05, "ON: his entrance began as the gate fell (%.2f s till the fight)" % long)
		_line(W["held"] and W["bars"] and W["card"], "ON: in it, the hero held %s, the bars across the screen %s, the screen's writing put away %s" % [W["held"], W["bars"], W["card"]])
	else:
		_line(not cine_k and absf(long - 3.2) < 0.05 and boss.cine == null, "OFF: today's wait (%.2f s), no entrance" % long)
	await _secs(0.3, watch)
	_line(int(W["said"]) == 1, "%s: his line said once (%d), \"%s\"" % [tag, W["said"], boss._said])
	# the fight begins
	var each := func(t: float) -> void:
		if not W["acted"] and boss.h2 != null and (boss.h2.act != null or boss.h2.mode != "stand"):
			W["acted"] = true
			W["t_act"] = t
	await _secs(4.0, each)
	_line(not boss.waits and boss.state != "sleep" and W["acted"], "%s: the fight began: he is awake (%s), waits %s, and moved or made a move %.1f s after" % [tag, boss.state, boss.waits, W["t_act"]])
	_line(h.held <= 0.0, "%s: the hero freed (held %.2f)" % [tag, h.held])
	var left_over: bool = Cine._on != null or M._hud.card_only or not M._hud.visible or (M._mini != null and not M._mini.visible) or h.lean != Vector2.ZERO or (h._cam != null and h._cam.zoom != Vector2.ONE) or boss.cine != null
	_line(not left_over, "%s: nothing of it left on the screen 4 s into the fight (bars %s, writing back %s, map back %s, camera zoom %s, lean %s)" % [tag, Cine._on != null, M._hud.visible and not M._hud.card_only, M._mini == null or M._mini.visible, h._cam.zoom if h._cam != null else Vector2.ONE, h.lean])
	print("BOSSINTRO %s: the Headsman now %.2f tiles from the hero; %d frames since the gate fell" % [tag, boss.world.distance_to(h.world), Engine.get_frames_drawn() - started])


func _unfinished() -> void:
	await _onto(6)
	var boss = _boss()
	if boss == null or boss.kind != "unfinished":
		_line(false, "floor 6 has the Unfinished")
		return
	var AI = boss.h2
	var base: Vector2 = boss.face
	var start: Vector2 = M._free_near(boss.world + base * 19.0)
	h.world = start
	h.face = -base
	h.unhurt = true
	if film:
		_roll()
	await _secs(2.0)
	var began := func() -> bool: return AI.act != null and str(AI.acts()[AI.act["i"]]["id"]) == "unfinished:tear"
	var walked: bool = await _walk(boss.world, 10.0, began)
	print("BOSSINTRO FRAME UF %d (his opening began; the hero %.2f tiles from him)" % [Engine.get_frames_drawn(), h.world.distance_to(boss.world)])
	_line(walked, "the hero walked into his ground on his own feet and the Unfinished's opening began")
	var life0: float = boss.life
	var unseen: Array = []
	var lost: Array = []
	var K := {"k": 0}
	var each := func(t: float) -> void:
		K["k"] = int(K["k"]) + 1
		var shown: bool = boss._sprite.visible and boss._sprite.texture != null
		if not shown:
			unseen.append("%.2f" % t)
		if boss.life < life0:
			lost.append("%.2f:%.0f" % [t, boss.life])
	await _secs(9.0, each)
	_line(unseen.is_empty(), "his figure drawn every frame of the opening and 3 s after (%d frames; not drawn at %s)" % [K["k"], unseen.slice(0, 12)])
	_line(lost.is_empty(), "his life the same all through (%.0f; lost at %s)" % [life0, lost.slice(0, 12)])
	print("BOSSINTRO UF: out of the wall %s; the hero held %.2f" % [not AI.in_wall(), h.held])
