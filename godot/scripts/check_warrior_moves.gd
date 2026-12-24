## THE WARRIOR MOVES ANEW (warrior_moves.gd), in the running game (--only=warriormoves --cls=warrior --warrioranew=1 --place=floor6):
##   (nothing more)   THE HAND FEELS NO DIFFERENCE: the same presses with the switch off and on: when each blow lands, how far he goes, when he is free
##                    again; and that every list of every sword of his is there from every side. WARRIORMOVES <what>: OK or WRONG; <dir>/moment_*.png
##   `--film=1`       (under Godot's movie writer: tools/warrior_moves_film.sh) the film: twelve seconds of play today, the same new, a room, a big one, a
##                    boss's first half minute, a slow piece, his fall
extends RefCounted

const Moves := preload("res://scripts/warrior_moves.gd")
const Hero := preload("res://scripts/hero.gd")
const Iso := preload("res://scripts/iso.gd")
const Skins := preload("res://scripts/skins.gd")
const Played := preload("res://scripts/check_warrior_anew.gd")
var M
var h
var wrong := 0
var spot := Vector2.ZERO


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	h.walked = 9999.0
	if M._arg("film") == "1":
		await preload("res://scripts/film_warrior_moves.gd").new().run(M, h)
		return
	if M._arg("film") == "2":
		await preload("res://scripts/film_warrior_two.gd").new().run(M, h)
		return
	await M._wait(1.0)
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o):
			M._monsters.list.erase(o)
			o.queue_free()
	# (every measure begins at the same open spot)
	var finder = preload("res://scripts/check_ranger_run.gd").new()
	finder.M = M
	finder.h = h
	spot = finder._open_spot(6)
	var got := {}
	for on in [false, true]:
		_wear(on)
		got[on] = [await _taps(), await _whirl(false), await _whirl(true), await _lunge()]
	var names := ["six taps, the button held", "the Whirl", "the Whirlwind", "the lunge"]
	for i in names.size():
		_say(got[false][i] == got[true][i], "%s: today %s; new %s" % [names[i], str(got[false][i]), str(got[true][i])])
	await _lists()
	await _moments(dir)
	Moves.ON = false
	print("WARRIORMOVES done, %d wrong" % wrong)


func _say(ok: bool, what: String) -> void:
	if not ok:
		wrong += 1
	print("WARRIORMOVES %s: %s" % ["OK" if ok else "WRONG", what])


func _wear(on: bool) -> void:
	Moves.ON = on
	h._lay_arts({})
	h._show()


func _rest() -> void:
	h.auto_attack = false
	h.auto_whirl = false
	for k in 60:
		await M.get_tree().process_frame
	h._whirl_cd = 0.0
	h._lunge_cd = 0.0
	h.mana = h.max_mana
	h.world = spot
	h._place()
	h._turn(Vector2(1, 0))


## [frame of each blow, frame each swing begins, hundredths of a tile gone]
func _taps() -> Array:
	await _rest()
	var from: Vector2 = h.world
	var blows := []
	var begins := []
	var cuts := []
	var was := false
	var t0 := -1.0
	for k in 190:
		h.auto_attack = k < 160
		await M.get_tree().process_frame
		if h._act == "strike" and h._act_t < t0 or (h._act == "strike" and t0 < 0.0):
			begins.append(k)
			cuts.append([h._list, 0])
		t0 = h._act_t if h._act == "strike" else -1.0
		if h._landed and not was:
			blows.append(k)
		was = h._landed
		if not cuts.is_empty() and h._act == "strike":
			cuts[-1][1] = h._strike_frame() if h.Words.ATTACK_SPEED else int(h._t * 30.0)
	print("  the pictures a swing: [list, its last picture shown] ", cuts, "; blows a second ", snappedf(h.rate(), 0.01))
	return [blows, begins, roundi(h.world.distance_to(from) * 100.0)]


func _whirl(wind: bool) -> Array:
	h.talents = ["gswhirlwind"] if wind else []
	h.arm()
	await _rest()
	var bites := []
	var was := 0
	var free := -1
	for k in 130:
		h.auto_whirl = k < (50 if wind else 2)
		await M.get_tree().process_frame
		var n: int = h._bites if h._act == "whirl" else (1 if h._act == "whirl1" and h._landed else was)
		if n > was:
			bites.append(k)
		was = n
		if free < 0 and k > 2 and h._act == "":
			free = k
	h.talents = []
	h.arm()
	return [bites, free]


func _lunge() -> Array:
	await _rest()
	var from: Vector2 = h.world
	h.auto_lunge = h.world + Vector2(3, 0)
	var free := -1
	for k in 60:
		await M.get_tree().process_frame
		if free < 0 and k > 2 and h._act == "":
			free = k
	return [free, roundi(h.world.distance_to(from) * 100.0)]


func _lists() -> void:
	Moves.ON = true
	for g in Moves.SWORDS:
		var id: String = g.trim_prefix("warrior-") if g != "warrior" else ""
		for place in ["dungeon", "town"]:
			var a = h.BakedHero.new("res://assets/heroes", g, place if id == "" else (id if place == "dungeon" else id + "Town"))
			var bad := []
			for side in 8:
				for l in [0, 2, 14, 19, 20, 39, 44, 45, 46, 47, 57] + (Moves.RESTS if place == "dungeon" else []):
					if a.count(side, l) == 0 or a.frame(side, l, a.count(side, l) - 1)["tex"].atlas == null:
						bad.append([side, l])
			if a.count(0, Moves.WIND) != 36:
				bad.append("the whirlwind")
			_say(bad.is_empty() and a.moves, "%s, %s: every list from every side %s" % [g, place, str(bad) if not bad.is_empty() else ""])
	h._held = {"rarity": 3, "unique": "undertow"}
	h._lay_arts(Skins.worn("warrior", h._held, h.arms()))
	_say(h.art.moves and h.art.sheets[0].resource_path.contains("undertow-moves"), "a unique sword worn")
	h._held = null
	h._lay_arts({})


## The great moments as the phone shows them.
func _moments(dir: String) -> void:
	h.unhurt = true
	for m in [["one", 14, 10], ["two", 19, 10], ["three", 20, 8], ["three_down", 20, 10], ["fall", 57, 74]]:
		for d in [["right", Vector2(1, -1)], ["down", Vector2(1, 1)]]:
			h.face = d[1].normalized()
			await M._wait(0.2)
			M.get_tree().paused = true
			var f: Dictionary = h.art.frame(h._side, m[1], m[2])
			h._sprite.texture = f["tex"]
			h._sprite.offset = f["offset"]
			h._with(f, h._side)
			for k in 2:
				await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_png("%s/moment_%s_%s.png" % [dir, m[0], d[0]])
			M.get_tree().paused = false
