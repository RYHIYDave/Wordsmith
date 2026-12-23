## THE MOTH'S NEW FIGHT (act3/moth_fight.gd), played: `--only=mothanew --mothanew=1 --placesanew=20 --what=new` (check_moth_anew.gd hands it here).
##   `--secs=40`, `--act=1` (it ends when that act does), `--life=0.7` hers as it begins, `--hand=good|middling|never` how he is played, `--seed=`;
##   `--mothintro=1 --bossintros=1` from her entrance on; `--frames=<dir>` every picture (tools/moth_anew_film.sh).
extends RefCounted

const Anew := preload("res://scripts/act3/moth_anew.gd")

var M
var h
var boss
var F
var top := Vector2.ZERO
var dir := ""
var hand := "good"
var _n := 0
var _seen := 0
var _of := 0
var _away := 0.0
var _worst := 0.0
var _slip := 0.0


func run(main, hero, b, at: Vector2, d: String) -> void:
	M = main
	h = hero
	boss = b
	F = boss.h2
	top = at
	dir = d
	hand = M._arg("hand") if M._arg("hand") != "" else "good"
	h.unhurt = true
	boss.world = top + Vector2(-1.5, -1.5)
	var up: Dictionary = M.map.land["tower"]["top"]["arrive"]
	var intro: bool = M._arg("mothintro") == "1"
	h.world = Vector2(up["x"], up["y"]) if intro else top + Vector2(3.5, 2.5)
	h._place()
	M._speech = null
	print("MOTHFIGHT WALKS IN %d" % Engine.get_process_frames())
	var w := 0.0
	while w < 26.0 and (boss.waits or boss.cine != null):
		if boss.cine == null or boss.cine.waiting:
			_go(top - h.world)
		await _frame()
		w += M.get_process_delta_time()
	_go(Vector2.ZERO)
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.unhurt = false
	if M._arg("life") != "":
		boss.life = boss.max_life * float(M._arg("life"))
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 180.0
	var last_act := int(M._arg("act")) if M._arg("act") != "" else 3
	print("MOTHFIGHT FROM %d: her life %d, the hero's %d and %d" % [Engine.get_process_frames(), boss.life, h.life, h.max_barrier])
	var t := 0.0
	var last: float = h.life + h.barrier
	var full: float = h.max_life + h.max_barrier
	var worst := 0.0
	var flasks := 0
	var tol: Array = []
	var was := ""
	var ms := 0.0
	var frames := 0
	while t < secs and is_instance_valid(boss) and not boss.dead and h.alive and F.stage <= last_act and not (last_act == 1 and F.move == "drop" and F.t > 1.9):
		await _frame()
		var dt: float = M.get_process_delta_time()
		t += dt
		ms += Performance.get_monitor(Performance.TIME_PROCESS) * 1000.0
		frames += 1
		if F.move != was:
			was = F.move
			tol.append([was, t])
			print("MOTHFIGHT   %.2f s: %s; her life %d%%, his %d%%, %.1f apart" % [t, was, roundi(100.0 * boss.life / boss.max_life), roundi(100.0 * (h.life + h.barrier) / full), h.world.distance_to(F.pos)])
		var now: float = h.life + h.barrier
		if now < last - 1.0:
			worst = maxf(worst, (last - now) / full)
			print("MOTHFIGHT   %.2f s: he is struck by %s: %.1f%%" % [t, F.move, 100.0 * (last - now) / full])
		last = now
		if h.life < h.max_life * 0.4 and M.loot.potions > 0 and h.alive:
			M.loot.drink()
			flasks += 1
		_face_seen(t)
		_play(dt)
	_go(Vector2.ZERO)
	h.auto_attack = false
	var did := {}
	for q in tol:
		did[q[0]] = int(did.get(q[0], 0)) + 1
	if _of > 0:
		print("MOTHHEAD her brow and both eyes in the free part of the picture in %.1f of 100 frames she is at the tower (%d); the longest away %.2f s" % [100.0 * _seen / _of, _of, _worst])
	print("MOTHFIGHT END %d: %.1f s: %s; his life %d%%; worst blow %.1f%%; flasks %d; script %.2f ms a frame; moves %s" % [Engine.get_process_frames(), t, "SHE IS DEAD" if boss.dead else ("HE FELL" if not h.alive else "act %d over or time" % last_act), roundi(100.0 * (h.life + h.barrier) / full), worst * 100.0, flasks, ms / maxi(1, frames), did])
	var u := 0.0
	while u < (6.0 if boss.dead else 0.4):
		await _frame()
		u += M.get_process_delta_time()


func _frame() -> void:
	await M.get_tree().process_frame
	if M._arg("frames") != "":
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_jpg("%s/f_%05d.jpg" % [M._arg("frames"), Engine.get_process_frames()], 0.93)


func _go(way: Vector2) -> void:
	h.auto_dir = preload("res://scripts/iso.gd").to_screen(way.x, way.y).normalized() if way.length() > 0.01 else Vector2.ZERO


func _face_seen(t: float) -> void:
	var rig = Anew.rig_of(boss)
	if rig == null or not rig.has_meta("posed") or F.gone() or F.move in ["dazed", "tumble", "away", "round"]:
		return
	var C: Transform2D = M.get_viewport().get_canvas_transform()
	var B := Anew.face_on(boss, rig)
	var R := Rect2(C * B.position, Vector2.ZERO).expand(C * B.end)
	var V: Vector2 = M.get_viewport().get_visible_rect().size
	_of += 1
	if Rect2(205, 40, V.x - 205 - 146, V.y - 40 - 62).encloses(R):
		_seen += 1
		_away = 0.0
	else:
		if _away == 0.0:
			print("MOTHHEAD   away at %.1f s: %s, %s" % [t, R, F.move])
		_away += M.get_process_delta_time()
		_worst = maxf(_worst, _away)


# --- the hand that plays him ---

func _play(dt: float) -> void:
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	var p: Vector2 = h.world
	_n += 1
	# (a middling hand sees it late, and now and then not at all; one who never dodges only fights)
	_slip -= dt
	if hand == "middling" and _slip < -1.6:
		_slip = 0.75 if randf() < 0.42 else 0.0
	var wits: float = {"good": 0.75, "middling": 0.42}.get(hand, 0.0)
	# (THE PASS: under her, toward her, as she is on him)
	if F.move == "pass" and hand != "never" and _slip <= 0.0 and F.K.has("dir") and F.danger(boss, p, 2.0):
		var D: Vector2 = F.K["dir"]
		var ahead: float = (p - F.pos).dot(D)
		if ahead > 0.5 and ahead < 5.2 and h._lunge_cd <= 0.0:
			h.auto_lunge = p - D * 3.0
			return
	# (SIX LEGS: round her, and never stop)
	if (F.move == "legs" or F.move == "over" and F.t > 0.6) and hand != "never" and _slip <= 0.0:
		var r: Vector2 = p - top
		var w := (r.orthogonal() * (1.0 if r.orthogonal().dot(p - F.pos) > 0.0 or true else -1.0)).normalized() if r.length() > 0.5 else Vector2(1, 0)
		_go(w - r.normalized() * clampf((r.length() - 4.2) * 0.8, -1.0, 1.0))
		return
	if hand != "never" and _slip <= 0.0 and F.danger(boss, p, wits):
		var best := Vector2.ZERO
		var best_d := INF
		for i in 16:
			var w := Vector2.from_angle(i * TAU / 16.0)
			for k in range(1, 22):
				var q := p + w * 0.35 * k
				if q.distance_to(top) > 7.4 or not M.map.walkable(floori(q.x), floori(q.y)):
					break
				if not F.danger(boss, q, 1.0):
					if 0.35 * k < best_d:
						best_d = 0.35 * k
						best = w
					break
		if best != Vector2.ZERO:
			_go(best)
			if best_d > 1.5 and h._lunge_cd <= 0.0 and F.move != "pass":
				h.auto_lunge = p + best * 3.0
			return
	if F.gone():
		# (back to the middle, his eyes on her)
		if p.distance_to(top) > 4.0:
			_go(top - p)
		h._turn((F.pos - p).normalized())
		return
	var to: Vector2 = F.pos - p
	var spot: Vector2 = F.pos
	if F.move == "cling":
		spot = F.pos + boss.face * 1.5
	elif F.move == "claw" or F.move == "stuck":
		spot = F.pos + (Vector2(1.0, 0.0) if p.x - p.y > F.pos.x - F.pos.y else Vector2(0.0, 1.0)) * 1.7
	else:
		spot = F.pos + (Vector2(2.0, 0.4) if p.x - p.y > F.pos.x - F.pos.y else Vector2(0.4, 2.0))
	if spot.distance_to(top) > 7.2:
		spot = top + (spot - top).normalized() * 7.2
	if p.distance_to(spot) > 0.5 and to.length() > 1.9 or F.move == "cling" and p.distance_to(spot) > 0.4:
		if hand == "never" or not F.danger(boss, p + (spot - p).normalized() * 0.6, 0.5):
			_go(spot - p)
		h.auto_attack = to.length() < 2.9
		return
	h._turn(to.normalized())
	h.auto_attack = true
