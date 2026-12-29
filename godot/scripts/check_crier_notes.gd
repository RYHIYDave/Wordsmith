## THE CRIER'S FIGHT, THE THREE NOTES OF 28 DEC 2026 (`--only=criernotes --what=<..> --heroes=<folder of hero_<cls>_1_<level>.json> --levels=10 --shots=<dir> --phone=1266x585 --touch=1`), with real
## heroes, the floor seen only as he sees it (sight.gd, never see_all):
##   `--what=far`    in each of his moves the hero walks off from him in eight directions, half a tile at a time, to where the ground ends: how far off he was when anything of him went. NOTES FAR lines
##   `--what=bell`   each hero shut in the great bell: his tap, his hold, his swipe (`--cls=`; all twelve): how long till he is out, how many blows, where he stands; one who does nothing; one with the
##                   Crier frozen; and a turret or a companion beside. NOTES BELL lines
##   `--what=blast`  the sounds' own buses all through his blast: nothing laid on them, none turned down. NOTES BLAST
##   `--what=film`   the film of the three: his blast twice, under the bell and out, far from him and back
extends "res://scripts/check_hits.gd"

const ALL := ["warrior", "ranger", "mage", "brawler", "tinkerer", "demon", "necromancer", "assassin", "cannoneer", "gladiator", "cleric", "spellslinger"]
const Bare := preload("res://scripts/bare_film.gd")
var boss
var F
var wrong := 0


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	var what: String = M._arg("what")
	var who: Array = Array(M._arg("cls").split(",", false)) if M._arg("cls") != "" else (ALL if what == "bell" else ["warrior", "ranger"])
	for cls in who:
		seed(77)
		await _begin(cls)
		match what:
			"far":
				await _far(cls)
			"bell":
				await _bell(cls)
			"blast":
				await _blast(cls)
			"film":
				await _film()
			"bent":
				await _bent()
			"sides":
				await _sides()
			"roofs":
				await _roofs()
	print("NOTES DONE, %d wrong" % wrong)


func _is(ok: bool, what: String) -> void:
	if not ok:
		wrong += 1
	print("NOTES %s: %s" % ["ok" if ok else "WRONG", what])


func _begin(cls: String) -> void:
	var n := int(M._arg("levels")) if M._arg("levels") != "" else 10
	await _ready_him(cls, n, "gate")
	var file := "%s/hero_%s_1_%d.json" % [M._arg("heroes"), cls, n]
	if FileAccess.file_exists(file):
		var was: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(file))
		was["real"] = true
		M.set_class(cls, true)
		SaveT.restore_run(M, was)
		await M.go_to("floor11", "down")
		await M._wait(1.0)
	else:
		print("NOTES no file for %s" % cls)
	M.loot.derive()
	M._kit_look()
	h = M.hero
	for m in M._monsters.list:
		if is_instance_valid(m) and str(m.kind) == "crier":
			boss = m
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and m != boss:
			M._monsters.take_off(m)
	M._monsters.horde = null
	h.unhurt = true
	h.life = h.max_life
	F = boss.h2
	boss.waits = false
	boss.world = M._free_near(_mid())
	h.world = boss.world + Vector2(3.0, 1.0)
	h._place()
	boss.wake_up()
	var w := 0.0
	while (boss.waits or w < 1.0) and w < 14.0:
		await M.get_tree().process_frame
		w += M.get_process_delta_time()
	print("NOTES %s level %d: he stands at %s, life %d, sight whole %s" % [cls, M.loot.level, boss.world, roundi(boss.life), M.sight.all if M.sight != null else null])


func _mid() -> Vector2:
	for r in M.map.rooms:
		if r["kind"] == "boss":
			return Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0)
	return boss.world


func _clean(at: Vector2) -> void:
	F.tolls.clear()
	if F.shut:
		F._let_out()
	F.go(boss, "")
	if F.bell != null:
		F.fx.bell_up()
	F.bell = null
	F.bent = 0
	F.hole = false
	F.rest = 99.0
	boss.world = at
	boss.life = boss.max_life
	boss.frozen_t = 0.0


# --- 1 far from him ---

func _far(cls: String) -> void:
	if M.sight != null:
		M.sight.all = false
	var home: Vector2 = M._free_near(_mid())
	var glass := Rect2(Vector2.ZERO, M.get_viewport().get_visible_rect().size)
	var worst := 0.0
	var seen_far := 0.0
	for mv in ["", "toll", "shout", "heave", "kick", "still", "ears", "onback"]:
		var said: Array = []
		for k in 8:
			var way := Vector2.from_angle(TAU * k / 8.0)
			_clean(home)
			h.world = home + way * 2.0
			if not M.map.fits(h.world.x, h.world.y, 0.3):
				h.world = home + way
			h._place()
			await M._wait(0.15)
			if mv != "":
				F.go(boss, mv)
				if mv == "kick":
					F.K["f"] = Vector2(1, 0)
			var gone := -1.0
			var why := ""
			var on_glass := false
			var off := 2.0
			var step := 0
			while off < 26.0:
				off += 0.5
				var to := home + way * off
				if not M.map.fits(to.x, to.y, 0.3):
					break
				h.world = to
				h._place()
				# (his move held where it is; the look goes round ten times a second)
				for i in 4:
					F.rest = 99.0
					h.life = h.max_life
					await M.get_tree().process_frame
				if not is_instance_valid(boss):
					break
				var d: float = h.world.distance_to(boss.world)
				var at: Vector2 = M.get_viewport().get_canvas_transform() * (boss.position + Vector2(0, -40))
				var bad: Array = []
				if not boss.visible or not boss.seen:
					bad.append("he is not drawn")
				if not boss._sprite.visible or boss._sprite.texture == null:
					bad.append("his picture is off")
				if boss.modulate.a < 0.99 or boss._sprite.self_modulate.a < 0.99:
					bad.append("faded")
				if F.fx == null or not F.fx.is_visible_in_tree():
					bad.append("his things")
				if boss.waits or boss.state == "sleep":
					bad.append("he stands still")
				seen_far = maxf(seen_far, d if glass.has_point(at) else 0.0)
				if not bad.is_empty() and gone < 0.0:
					gone = d
					why = ", ".join(bad)
					on_glass = glass.has_point(at)
				step += 1
			said.append("%d deg: %s (to %.1f)" % [k * 45, "all there" if gone < 0.0 else "%s at %.1f, on the picture %s" % [why, gone, on_glass], off - 0.5])
			if gone >= 0.0:
				worst += 1
		print("NOTES FAR %s, %s: %s" % [cls, mv if mv != "" else "march", "; ".join(said)])
	_is(worst == 0.0, "%s: he went %d times of 64; on the picture he was seen as far as %.1f tiles off" % [cls, int(worst), seen_far])


# --- 2 the bell ---

## Shut in it, he does `how` from the first moment he can: [out after (-1 rung), blows, farthest from its middle, worth of the first blow]
func _under(cls: String, how: String) -> void:
	var home: Vector2 = M._free_near(_mid())
	_clean(home)
	h.world = home + Vector2(4.4, 0.4)
	h._place()
	h.aim_hold.clear()
	h.auto_attack = false
	h.auto_whirl = false
	h._invuln = 0.0
	h.life = h.max_life
	h.mana = h.max_mana
	h._whirl_cd = 0.0
	h._lunge_cd = 0.0
	if h.kit != null:
		for i in 3:
			h.kit.charges[i] = h.kit.max_charges[i]
			h.kit.cd[i] = 0.0
	if how == "beside" and h.kit != null and h.kit.get("contraptions") is Array:
		h.auto_attack = true
		await M._wait(1.6)
		h.auto_attack = false
	await M._wait(0.8)
	var told0: int = F.diary.size()
	F.go(boss, "heave")
	var w := 0.0
	while not F.shut and w < 3.0:
		h.life = h.max_life
		await M.get_tree().process_frame
		w += M.get_process_delta_time()
	if not F.shut:
		_is(false, "%s, %s: the bell never had him" % [cls, how])
		return
	if how == "frozen":
		boss.frozen_t = 6.0
	var u0: Array = h.uses.duplicate()
	var far := 0.0
	var high := 0.0
	var out := -1.0
	var t := 0.0
	var first := -1.0
	var did := false
	var struck := false
	var spin := 0.0
	while t < 9.0:
		h.life = h.max_life
		var way := Vector2.from_angle(spin)
		match how:
			"nothing":
				pass
			"hold":
				h.auto_whirl = t < 1.3
				h.auto_attack = t > 1.3
			"swipe":
				if not did and t > 0.1:
					did = true
					h.aim_hold.start(way, "touch", 2.5)
				if did and t > 1.5 and h.big != null and h.big.held():
					h.aim_hold.let_go()
				h.auto_attack = t > 1.7
			"roll":
				# (a quick let go: a roll, or the kit's own way out)
				if not did and t > 0.1:
					did = true
					h.aim_hold.start(way, "touch", 2.5)
				if did and t > 0.2 and h.big != null and h.big.held():
					h.aim_hold.let_go()
				h.auto_attack = t > 0.6
			_:
				h.auto_attack = true
		spin += 0.09
		h._turn(way)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if F.blows > 0 and first < 0.0:
			first = t
		if F.shut:
			far = maxf(far, h.world.distance_to(F.bell))
			high = maxf(high, absf(h.position.y - Iso.to_screen(h.world.x, h.world.y).y))
		else:
			out = t
			struck = F.move == "ringing"
			break
	h.auto_attack = false
	h.auto_whirl = false
	h.aim_hold.clear()
	var after: Vector2 = h.world
	await M._wait(1.0)
	var free: bool = M.map.fits(h.world.x, h.world.y, 0.25) and h.fling_pic.is_empty() and h.scene_wind == 0.0
	var who := "%s, %s: %s after %.2f s, %d blows (first at %.2f), uses %s, never farther than %.2f from its middle, drawn at most %.0f above his feet; then %s at %.1f from it, free %s; %s" % [cls, how, "RUNG" if struck else "OUT", out, F.blows, first,
		str(range(3).map(func(i): return h.uses[i] - u0[i])), far, high, F.move, after.distance_to(home), free, str(F.diary.slice(told0).filter(func(q): return str(q[1]).begins_with("blow")).map(func(q): return str(q[1]).get_slice(", ", 1).get_slice(" ", 0) + ("*" if str(q[1]).contains("beside") else "")))]
	_is(out > 0.0 and struck == (how == "nothing") and far < 0.75 and free, who)


func _bell(cls: String) -> void:
	for how in (M._arg("how").split(",") if M._arg("how") != "" else PackedStringArray(["tap", "hold", "swipe", "roll", "nothing", "frozen", "beside"])):
		if how in ["nothing", "frozen"] and not cls in ["warrior", "ranger"] or how == "beside" and cls != "tinkerer":
			continue
		await _under(cls, how)


# --- 3 his horn ---

const BUSES := ["Master", "Effects", "Voices", "Music"]
func _levels() -> Array:
	return BUSES.map(func(b):
		var i := AudioServer.get_bus_index(b)
		var g := 0.0
		for k in AudioServer.get_bus_effect_count(i):
			var e = AudioServer.get_bus_effect(i, k)
			g += e.volume_db if e is AudioEffectAmplify and AudioServer.is_bus_effect_enabled(i, k) else 0.0
		return snappedf(AudioServer.get_bus_volume_db(i) + g + (-999.0 if AudioServer.is_bus_mute(i) else 0.0), 0.01))


func _blast(cls: String) -> void:
	var home: Vector2 = M._free_near(_mid())
	for how in ["in it", "beside it", "torn", "dented", "still"]:
		_clean(home)
		h.world = home + (Vector2(4.0, 0.3) if how != "beside it" else Vector2(-3.0, 0.3))
		h._place()
		await M._wait(0.6)
		var was := _levels()
		F.bent = 2 if how == "still" else 0
		F.go(boss, "shout")
		boss.face = Vector2(1, 0)
		var t := 0.0
		var least := was.duplicate()
		var held := 0.0
		var at0 := Vector2.ZERO
		var moved := 0.0
		var heard := -1.0
		var ends := -1.0
		var music: float = M.music.dip_db if M.music != null else 0.0
		while t < 6.0:
			h.life = h.max_life
			if how == "beside it" and F.t < 0.5:
				boss.face = Vector2(1, 0)
			if how in ["dented", "still"] and F.t > 0.6 and F.move == "shout" and not F.K.has("dented"):
				h.world = home + Vector2(2.0, 0.0)
				F.weighs(boss, 1.0, 0, false)
			if how == "torn" and F.t > 1.6 and F.move == "shout":
				h.world = boss.world - boss.face * 1.4
				F.weighs(boss, 1.0, 0, false)
			await M.get_tree().process_frame
			var dt: float = M.get_process_delta_time()
			t += dt
			var now := _levels()
			for i in 4:
				least[i] = minf(least[i], now[i])
			music = minf(music, M.music.dip_db if M.music != null else 0.0)
			if h.held > 0.0:
				if held == 0.0:
					at0 = h.world
				held += dt
				moved = maxf(moved, h.world.distance_to(at0))
			var on: bool = F.fx._horn != null and F.fx._horn.playing
			if on and heard < 0.0:
				heard = t
			if heard >= 0.0 and not on and ends < 0.0:
				ends = t
		_is(least == was and music == 0.0 and heard > 0.0, "%s, the hero %s: the buses %s before, %s at the least, the music's dip %.1f; the horn from %.2f to %.2f s; held %.2f s, moved %.2f; told %s" % [cls, how, was, least, music, heard, ends, held, moved, F.told.get("shout")])


# --- THE FILM ---

func _go(way: Vector2) -> void:
	h.auto_dir = Iso.to_screen(way.x, way.y).normalized() if way.length() > 0.05 else Vector2.ZERO
	# (with the phone's controls on it is the stick that walks him: touch.gd)
	if M._touch != null and M._touch.on:
		var st: Dictionary = M._touch.stick
		st["active"] = way.length() > 0.05
		st["ox"] = -400.0
		st["dx"] = h.auto_dir.x
		st["dy"] = h.auto_dir.y


var pin := Vector2.INF

## So long, he goes on with `each` (called with the seconds gone).
func _for(secs: float, each := Callable()) -> void:
	var t := 0.0
	while t < secs:
		if each.is_valid():
			each.call(t)
		h.life = h.max_life
		h.barrier = h.max_barrier
		F.rest = maxf(F.rest, 3.0) if F.move == "" else F.rest
		if pin != Vector2.INF and F.move == "":
			boss.world = pin
			boss.face = (h.world - pin).normalized()
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


func _film() -> void:
	if Bare.ON:
		Bare.wordless(M)
	if M.sight != null:
		M.sight.all = false
	h.unhurt = false
	var home: Vector2 = M._free_near(_mid())
	_clean(home)
	h.world = home + Vector2(6.6, 0.7)
	h._place()
	h._turn(home - h.world)
	pin = home
	await _for(3.4)
	print("NOTES FILM from %d" % Engine.get_process_frames())
	await _for(0.8)
	# HIS HORN: the hero in it; then again, and he is out of its way in time
	F.go(boss, "shout")
	await _for(4.4)
	_go(Vector2(-0.6, 1.0))
	await _for(0.8)
	_go(Vector2.ZERO)
	h._turn(boss.world - h.world)
	await _for(0.4)
	F.go(boss, "shout")
	await _for(0.5)
	_go(Vector2(-0.9, 0.7))
	await _for(1.0)
	_go(Vector2.ZERO)
	h._turn(boss.world - h.world)
	await _for(2.9)
	# UNDER HIS BELL, a moment to read, and out
	F.go(boss, "heave")
	var w := 0.0
	while not F.shut and w < 3.0:
		await _for(0.03)
		w += 0.03
	await _for(0.7)
	var n := 0
	w = 0.0
	while F.shut and w < 5.0:
		h._turn(Vector2.from_angle([-0.6, 2.2, 0.9, 3.6][mini(F.blows, 3)]))
		h.auto_attack = true
		await _for(0.03)
		w += 0.03
	h.auto_attack = false
	await _for(1.6)
	# FAR FROM HIM, to where he went out before and well past it, and back
	F.go(boss, "")
	F.fx.bell_up()
	F.bell = null
	pin = boss.world
	var most := 0.0
	w = 0.0
	while w < 8.0 and most < 17.5:
		# (by the street that leads into his square, down its middle: x 76 to 82, y 57 to 59)
		_go(Vector2(83.5, 58.0) - h.world if h.world.x > 83.6 else Vector2(-1.0, clampf(58.0 - h.world.y, -0.5, 0.5)))
		await _for(0.1)
		w += 0.1
		most = maxf(most, h.world.distance_to(boss.world))
		_is(boss.visible, "%.1f tiles off, drawn" % h.world.distance_to(boss.world))
	_go(Vector2.ZERO)
	h._turn(boss.world - h.world)
	pin = Vector2.INF
	F.go(boss, "toll")
	await _for(2.2)
	w = 0.0
	while h.world.distance_to(boss.world) > 3.4 and w < 7.0:
		_go(Vector2(1.0, clampf(58.0 - h.world.y, -0.5, 0.5)) if h.world.x < 83.5 else boss.world - h.world)
		await _for(0.1)
		w += 0.1
	_go(Vector2.ZERO)
	h.auto_attack = true
	await _for(1.6)
	h.auto_attack = false
	print("NOTES FILM to %d, the farthest %.1f" % [Engine.get_process_frames(), most])


## Where one can stand west of his square, as the floor has it, and pictures of the hero at each of `--ats=x:y,x:y`.
func _roofs() -> void:
	var home: Vector2 = M._free_near(_mid())
	_clean(home)
	pin = home
	for y in range(36, 76):
		var line := ""
		for x in range(62, 112):
			line += "#" if not M.map.walkable(x, y) else ("." if M.map.fits(x + 0.5, y + 0.5, 0.3) else "o")
		print("ROOFS %d %s" % [y, line])
	for q in M._arg("ats").split(",", false):
		h.world = Vector2(float(q.get_slice(":", 0)), float(q.get_slice(":", 1)))
		h._place()
		await _for(0.9)
		await _snap("at_%s" % q.replace(":", "_"))


## THE SHEET OF HIS BLAST: facing lower right, the hero four and a half tiles off, eight moments a quarter second apart (m_0 .. m_7); then one each straight away from us, straight towards us, left and
## upper right (s_5, s_1, s_3, s_7). (`--all=1`: a moment from every one of the eight sides)
func _sides() -> void:
	if Bare.ON:
		Bare.wordless(M)
	var home: Vector2 = M._free_near(_mid())
	_clean(home)
	pin = home
	await _for(4.0)
	for k in ([0, 5, 1, 3, 6] if M._arg("all") == "" else [0, 1, 2, 3, 4, 5, 6, 7]):
		var way := Vector2.from_angle(TAU * k / 8.0)
		_clean(home)
		h.world = home + way * 4.5 + way.orthogonal() * 0.7
		h._place()
		h._turn(home - h.world)
		await _for(0.9)
		boss.face = way
		F.go(boss, "shout")
		var t := 0.0
		var n := 0
		while t < 2.95:
			h.life = h.max_life
			boss.face = way
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			if F.move == "shout" and k == 0 and n < 8 and F.t >= 0.93 + 0.25 * n:
				await _snap("m_%d" % n)
				n += 1
			elif F.move == "shout" and k != 0 and n == 0 and F.t >= 0.9 + 0.325 * 2 + 0.2:
				await _snap("s_%d" % k)
				n += 1


## His trumpet bent once, bent twice, and bent right round into his own face: two moments of each (b_1_0 .. b_3_1).
func _bent() -> void:
	if Bare.ON:
		Bare.wordless(M)
	var home: Vector2 = M._free_near(_mid())
	_clean(home)
	pin = home
	await _for(4.0)
	for b in [1, 2, 3]:
		var way := Vector2(1, 0)
		_clean(home)
		F.bent = b
		h.world = home + way * 5.5
		h._place()
		h._turn(home - h.world)
		await _for(0.9)
		boss.face = way
		F.go(boss, "shout")
		var t := 0.0
		var n := 0
		while t < 2.4 and n < 2:
			boss.face = way
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			if n < 2 and t >= [1.45, 1.95][n]:
				await _snap("b_%d_%d" % [b, n])
				n += 1
