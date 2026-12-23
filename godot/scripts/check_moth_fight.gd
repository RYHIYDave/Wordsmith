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
var reach := 2.0
## (above 0: he keeps that many tiles off and shoots, and does nothing else)
var far := 0.0
var _move := ""
var _saw := false
var _late := 0.0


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
	if M._arg("frames") != "" or M._arg("musiconly") != "":
		_seasoned()
	if M._arg("musiconly") != "":
		# (the same run with the music alone: every other sound shut)
		for i in AudioServer.bus_count:
			if not AudioServer.get_bus_name(i) in ["Master", "Music"]:
				AudioServer.set_bus_mute(i, true)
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
	F.cost.fill(0)
	if M._arg("lampat") != "":
		F.lamp_t = float(M._arg("lampat").split(",")[0])
	var tex0 := Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED)
	var tex := 0.0
	var draws := 0.0
	var frames := 0
	while t < secs and is_instance_valid(boss) and not boss.dead and h.alive and F.stage <= last_act and not (last_act == 1 and F.move == "drop" and F.t > 1.9):
		await _frame()
		var dt: float = M.get_process_delta_time()
		t += dt
		_jump(t)
		_hear()
		frames += 1
		tex = maxf(tex, Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED))
		draws = maxf(draws, Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME))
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
		_sides(t)
		_play(dt)
	_go(Vector2.ZERO)
	h.auto_attack = false
	var did := {}
	for q in tol:
		did[q[0]] = int(did.get(q[0], 0)) + 1
	if _of > 0:
		print("MOTHHEAD her brow and both eyes in the free part of the picture in %.1f of 100 frames she is at the tower (%d); the longest away %.2f s" % [100.0 * _seen / _of, _of, _worst])
	print("MOTHFIGHT END %d: %.1f s: %s; his life %d%%; worst blow %.1f%%; flasks %d; moves %s" % [Engine.get_process_frames(), t, "SHE IS DEAD" if boss.dead else ("HE FELL" if not h.alive else "act %d over or time" % last_act), roundi(100.0 * (h.life + h.barrier) / full), worst * 100.0, flasks, did])
	print("MOTHCOST script a frame: her rules %.2f ms, her body %.2f ms (each of %d pictures %.2f), what lies and flies %.2f ms; pictures held %.1f MB at first, %.1f at most; %d draw calls at most" % [F.cost[0] / 1000.0 / frames, F.cost[1] / 1000.0 / frames, F.cost[3], F.cost[1] / 1000.0 / maxi(1, F.cost[3]), F.cost[2] / 1000.0 / frames, tex0 / 1048576.0, tex / 1048576.0, draws])
	var u := 0.0
	while u < (6.0 if boss.dead else 0.4):
		await _frame()
		_hear()
		u += M.get_process_delta_time()
	_heard_down()


## (a film: her next act comes in time, `--jumps=27,50,68`: her life goes to its end by then, the blow that ends it his own)
func _jump(t: float) -> void:
	# (a film has one plain blow between two great ones, and in her last act the lamp flares when it is told to: `--lampat=19,40`)
	if M._arg("mothorder") != "" and F.stabs == 1:
		F.stabs = 2
	if F.stage == 3 and M._arg("lampat").split(",").size() > 1 and not has_meta("lamp3") and F.move == "hover":
		set_meta("lamp3", true)
		F.lamp_t = float(M._arg("lampat").split(",")[1])
	if M._arg("jumps") == "":
		return
	var at: PackedStringArray = M._arg("jumps").split(",")
	if F.stage <= at.size() and t > float(at[F.stage - 1]) and boss.life > F.life_floor(boss) + boss.max_life * 0.004:
		boss.life = F.life_floor(boss)
		F._last_life = boss.life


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


# --- left and right: the side her pass hangs on, as her live limbs have it, against the side her rules and her shadow say ---
var _lat := [0.0, 0.0]


func _sides(t: float) -> void:
	if F.move != "pass":
		if _lat[1] - _lat[0] > 0.5:
			var low: float = _lat[1] if F._side > 0.0 else -_lat[0]
			var high: float = -_lat[0] if F._side > 0.0 else _lat[1]
			print("MOTHSIDES %s at %.1f s: her low side (%s) reaches %.1f tiles off her line, her high side %.1f" % ["OK" if low > high + 0.3 else "WRONG", t, "right" if F._side > 0.0 else "left", low, high])
		_lat = [0.0, 0.0]
		return
	var rig = Anew.rig_of(boss)
	if rig == null or not rig.has_meta("posed") or F.up > 6.0:
		return
	var D: Vector2 = F.K["dir"]
	if Vector2.from_angle(rig.get_meta("yaw")).dot(D) < 0.98:
		return
	var P: Dictionary = F.low_points(boss, rig, true)
	for k in P:
		var x: float = (P[k] - (rig.get_meta("at") as Vector2)).dot(Vector2(-D.y, D.x))
		_lat = [minf(_lat[0], x), maxf(_lat[1], x)]


# --- the hand that plays him ---

func _play(dt: float) -> void:
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	var p: Vector2 = h.world
	_n += 1
	if far > 0.0:
		_from_afar(p)
		return
	# (a middling hand sees four blows in seven, and those a third of a second after they begin; one who never dodges only fights)
	var id: String = F.move + str(F.K.get("i", F.K.get("n", "")))
	if id != _move:
		_move = id
		_saw = randf() < 0.57
		_late = 0.0
	_late += dt
	if hand == "middling":
		_slip = 0.0 if _saw and _late > 0.30 or F.move == "legs" and _saw else 1.0
	var wits: float = {"good": 0.75, "middling": 0.6}.get(hand, 0.0)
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
	if F.move == "cocoon":
		# (the ropes, while there is time)
		for q in F.ropes:
			if q[2]:
				var at := Geometry2D.get_closest_point_to_segment(p, q[0], q[1])
				if at.distance_to(p) > 0.7:
					_go(at - p)
				else:
					h.auto_attack = true
				return
	if F.move == "last" or F.move == "burst" and F.t < 0.9:
		# (he looks on)
		if p.distance_to(F.pos) < 3.6:
			_go(p - F.pos)
		else:
			h._turn((F.pos - p).normalized())
		return
	if F.gone():
		# (back to the middle, his eyes on her)
		if p.distance_to(top) > 4.0:
			_go(top - p)
		h._turn((F.pos - p).normalized())
		return
	var to: Vector2 = F.pos - p
	var spot: Vector2 = F.pos
	if reach > 3.0 and F.move != "cling":
		# (one who fights from further off)
		if to.length() > reach + 0.6 and not F.danger(boss, p + to.normalized() * 0.6, 0.5):
			_go(to)
		elif to.length() < reach - 1.4 and p.distance_to(top) < 6.8:
			_go(-to)
		h._turn(to.normalized())
		h.auto_attack = to.length() < reach + 1.4 and not F.invulnerable(boss)
		# (`--holds=0`: his tap alone, `--holds=4`: his hold every four seconds)
		h.auto_whirl = h.auto_attack and (M._arg("holds") == "" or M._arg("holds") != "0" and _n % (30 * int(M._arg("holds"))) < 2)
		return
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
		h.auto_attack = to.length() < 2.9 and not F.invulnerable(boss)
		return
	h._turn(to.normalized())
	h.auto_attack = not F.invulnerable(boss)
	h.auto_whirl = M._arg("frames") == ""


## He keeps his distance: whichever way leaves him nearest to `far` tiles from her, on the stones; and shoots.
func _from_afar(p: Vector2) -> void:
	var d: float = p.distance_to(F.pos)
	if absf(d - far) > 0.5 and not F.gone():
		var best := Vector2.ZERO
		var least := absf(d - far)
		for i in 16:
			var w := Vector2.from_angle(i * TAU / 16.0)
			var q := p + w * 0.8
			if q.distance_to(top) > 7.0 or not M.map.walkable(floori(q.x), floori(q.y)):
				continue
			var off := absf(q.distance_to(F.pos) - far)
			if off < least:
				least = off
				best = w
		if best != Vector2.ZERO:
			_go(best)
	h._turn((F.pos - p).normalized())
	if not F.gone() and not F.invulnerable(boss):
		h.auto_attack = true
		h.auto_whirl = true


# --- a film: nothing waits to be chosen, and what is heard is written down ---

const Talents := preload("res://scripts/talents.gd")

## (as a player that far on: every point spent, no word waiting: check_city_stair.gd)
func _seasoned() -> void:
	h.walked = 50.0
	M.loot.meld_taught = true
	M.loot.points = 0
	M.loot.words = {}
	var guard := 0
	while Talents.spent(h.cls, h.talents) < Talents.points(M.loot.talent_level()) and guard < 40:
		guard += 1
		var took := false
		for tl in Talents.tree(h.cls)["talents"]:
			var id: String = tl["id"]
			if Talents.ported(h.cls, id) and not h.talents.has(id) and Talents.take_problem(h.cls, M.loot.talent_level(), h.talents, id) == "":
				h.talents.append(id)
				took = true
				break
		if not took:
			break
	h.talents_changed()


var _sounds: Array = []
var _voice := -1

## Every sound begun since the last picture: when (seconds of the run), its name, its file, how loud (dB), and whose it is.
func _hear() -> void:
	var sfx = h.sfx
	if _voice < 0:
		_voice = sfx._next
	while _voice != sfx._next:
		var p: AudioStreamPlayer = sfx._voices[_voice]
		_voice = (_voice + 1) % sfx.VOICES
		if p.stream == null:
			continue
		var file: String = p.stream.resource_path.get_file()
		var hers: bool = int(p.get_meta("hers", -9)) >= Engine.get_process_frames() - 1
		_sounds.append({"t": snappedf(Engine.get_process_frames() / 30.0, 0.01), "name": file.get_basename().rstrip("0123456789").trim_suffix("_"), "file": file, "db": snappedf(p.volume_db, 0.1), "who": "the Moth" if hers else "the hero and the game"})


func _heard_down() -> void:
	if M._arg("sounds") == "":
		return
	var f := FileAccess.open(M._arg("sounds"), FileAccess.WRITE)
	f.store_string(JSON.stringify(_sounds, " "))
	f.close()
