## THE STORE'S PICTURES, MORE OF THEM (Google Play's phone screenshots, 1920x1080; docs/publishing/CLOSED_TEST.md I.9): the game as
## it is, played by its own rules and pictured, as scripts/check_store.gd does (its hero made ready the same way: his level, his
## talents spent, every word slot filled, the fingers' buttons up); nothing of the game is changed, this only drives it.
##   `--store_scene=fight` a pack of the floor's own monsters (not a stronghold's guards: their quest's lines would cover the fight)
##     coming at the hero, his blows flying into it. `--floor=floor8`, `--keep=<tiles>` (only the pack and what is that near it).
##   xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 -s res://checks/store_shots_check.gd -- \
##     --place=town --cls=<hero> --store_scene=fight --floor=floor8 --store_out=<png>
extends SceneTree

const CheckStore := preload("res://scripts/check_store.gd")

var M
var h
var S


func _arg(k: String) -> String:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--%s=" % k):
			return a.substr(k.length() + 3)
	return ""


func _initialize() -> void:
	change_scene_to_file("res://scenes/main.tscn")
	_go.call_deferred()


func _wait(s: float) -> void:
	await create_timer(s).timeout


func _go() -> void:
	await _wait(3.0)
	M = current_scene
	h = M.hero
	S = CheckStore.new()
	S.M = M
	S.h = h
	h.unhurt = true
	M._touch.on = true
	M.loot.taught = true
	h.walked = 500.0
	# (the cult's strongholds already taught and their pages his: no quest lines at the top or on the left over the fight)
	if M.quest610 != null:
		M.quest610.roll_taught = true
		M.quest610.roll = "given"
	match _arg("store_scene"):
		"fight":
			var lv := int(_arg("level")) if _arg("level") != "" else 12
			var front: Array = Array(_arg("front").split(",")) if _arg("front") != "" else ["poison", "swift"]
			var behind: Array = Array(_arg("behind").split(",")) if _arg("behind") != "" else ["lightning", "vast"]
			await S._ready_hero(lv, front, behind, [[["frost", "lasting"], ["twin", "power"]], [["swift", "heavy"], ["lasting", "precise"]]], ["swift", "vast", "lasting", "frost", "twin", "precise"])
			await S._go(_arg("floor") if _arg("floor") != "" else "floor8")
			if _arg("list") != "":
				var seen := {}
				for o in M._monsters.list:
					if is_instance_valid(o) and not o.dead:
						var k := "%s pack %d" % [o.kind, o.pack_id]
						seen[k] = int(seen.get(k, 0)) + 1
				print("STORE KINDS ", seen)
			var near = _pack()
			print("STORE FIGHT pack: ", near.kind if near != null else "none", " at ", near.world if near != null else Vector2.ZERO)
			if near != null:
				var away := float(_arg("away")) if _arg("away") != "" else 6.5
				h.world = M._spot_near(near.world, away, h.world)
				var keep := float(_arg("keep")) if _arg("keep") != "" else 0.0
				for o in M._monsters.list:
					if not is_instance_valid(o) or o.dead:
						continue
					var d: float = o.world.distance_to(near.world)
					if d < 7.0:
						M._monsters.wake(o)
					elif keep > 0.0 and d > keep:
						o.queue_free()
				h.face = (near.world - h.world).normalized()
			await M._wait(float(_arg("settle")) if _arg("settle") != "" else 0.5)
			var hits := int(_arg("hits")) if _arg("hits") != "" else 9
			for i in hits:
				if _arg("move") == "hold":
					h.auto_whirl = true
				else:
					h.auto_attack = true
				await M._wait(0.1)
			M._hud.card = {}
			M._hud.floor_card = {}
			M.guide._speak = {}
			await M._wait(0.05)
			await M._snap(_arg("store_out"))
			h.auto_whirl = false
		"gear":
			# (check_store.gd's gear scene, with nothing in his hand as the screen opens (no word just come by), and a few pieces
			# of the floor's own finds in his bag, as a hero partway down has)
			await S._ready_hero(16, ["fire", "swift"], ["power", "vast"], [[["frost", "heavy"], ["swift", "lightning"]], [["vast", "twin"], ["lasting", "heavy"]]], ["swift", "heavy", "vast", "frost", "twin", "leech"])
			if _arg("floor") != "":
				await S._go(_arg("floor"))
			for w in ["frost", "poison", "swift", "heavy", "vast"]:
				M.loot.give_word(w)
			M.loot.offered = ""
			for q in int(_arg("pieces")) if _arg("pieces") != "" else 0:
				M.loot.bag.append(M.loot.roll_gear(2 + q % 3))
			await M._wait(1.5)
			M._hud.floor_card = {}
			M._inv.open_on(0)
			M._inv._word = ""
			await M._wait(0.6)
			M._inv._word = ""
			M._hud.card = {}
			M._hud.floor_card = {}
			M.guide._speak = {}
			await M._wait(0.05)
			await M._snap(_arg("store_out"))
	print("STORE SHOT ", _arg("store_out"))
	quit()


## The nearest pack of three or more of the floor's own (not a boss, not a stronghold's guard: packs 9100 and on), at least
## `--from` tiles from where he came in.
func _pack():
	var best = null
	var bd := 1e9
	var from := float(_arg("from")) if _arg("from") != "" else 0.0
	for o in M._monsters.list:
		if not is_instance_valid(o) or o.dead or o.boss or o.pack_id >= 9100:
			continue
		if _arg("kind") != "" and not o.kind in _arg("kind").split(","):
			continue
		var n := 0
		for p in M._monsters.list:
			if is_instance_valid(p) and p != o and not p.dead and p.pack_id < 9100 and p.world.distance_to(o.world) < 5.0:
				n += 1
		var d: float = o.world.distance_to(h.world)
		if n >= 2 and d >= from and d < bd:
			bd = d
			best = o
	return best
