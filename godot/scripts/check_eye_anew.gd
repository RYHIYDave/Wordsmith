## THE DROWNED EYE PAINTED AGAIN (act1/eye_anew.gd): `--only=eyeanew --eyeanew=1 --shots=<dir> --phone=1266x585 --touch=1`: his moves each at its
## greatest moment, pictured in the running game, brought about one by one: `--what=` some of the names below, or all.
extends RefCounted

const F := preload("res://scripts/act1/colossus_fight.gd")
const Art := preload("res://scripts/act1/colossus_art.gd")
const Anew := preload("res://scripts/act1/eye_anew.gd")
## name: [phase, what is begun, seconds after it, where the hero stands (tiles of the stone)]
const SHOTS := {
	"p1": [1, "", 0.4, Vector2(6.0, 6.0)], "p1warn": [1, "slam", 0.7, Vector2(7.5, 6.0)], "p1slam": [1, "slam", 0.98, Vector2(7.5, 6.0)],
	"p1lie": [1, "slam", 1.6, Vector2(7.5, 6.0)],
	"p2": [2, "", 0.4, Vector2(8.5, 5.0)], "left": [2, "", 0.5, Vector2(1.5, 5.0)], "right": [2, "", 0.5, Vector2(15.5, 5.0)],
	"slam": [2, "slam", 0.98, Vector2(8.0, 6.0)], "smash": [2, "smash", 1.05, Vector2(8.0, 7.0)], "wave": [2, "smash", 2.0, Vector2(12.5, 7.0)],
	"bile": [2, "bile", 0.9, Vector2(8.5, 6.0)], "gaze2warn": [2, "gaze", 0.7, Vector2(6.5, 6.5)], "gaze2": [2, "gaze", 1.45, Vector2(6.5, 6.5)],
	"shovel": [2, "shovel", 4.0, Vector2(9.0, 5.5)], "snap": [2, "snap", 0.24, Vector2(3.6, 5.5)], "enter": [1, "change", 2.2, Vector2(8.5, 7.0)],
	"roar": [1, "change", 4.4, Vector2(8.5, 7.0)], "slide": [2, "change", 2.8, Vector2(8.5, 7.0)],
	"p3": [3, "", 0.4, Vector2(11.0, 5.5)], "eyewarn": [3, "eyeslam", 0.7, Vector2(8.0, 4.0)], "eyeslam": [3, "eyeslam", 0.99, Vector2(9.8, 5.2)],
	"gaze3": [3, "gaze", 1.45, Vector2(6.0, 6.0)], "death1": [3, "die", 1.0, Vector2(8.5, 7.0)], "death2": [3, "die", 1.45, Vector2(8.5, 7.0)],
	"death3": [3, "die", 4.6, Vector2(8.5, 7.0)], "death4": [3, "die", 6.6, Vector2(8.5, 7.0)],
}
var M
var h
var b
var f
var S: Vector2


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	seed(77)
	load("res://scripts/boss_cine.gd").BOSS_INTROS = false
	M.go_to("floor10", "down")
	await M._wait(1.5)
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and m.boss:
			b = m
		else:
			M._monsters.list.erase(m)
			m.queue_free()
	S = Vector2(float(M.map.stone["cx"]), float(M.map.stone["cy"]))
	h.max_life = 100000.0
	h.life = h.max_life
	h.unhurt = true
	h.walked = 9999.0
	M.loot.taught = true
	h.world = Vector2(float(M.map.landing["x"]), float(M.map.landing["y"]))
	for i in 90:
		await M.get_tree().process_frame
	h.world = F.stone_to_world(S, 8.5, 6.5)
	await M._wait(0.3)
	f = b.h2.a1.get("fight")
	var what: Array = SHOTS.keys() if M._arg("what") == "" else Array(M._arg("what").split(","))
	var wrong := 0
	for w in what:
		var q: Array = SHOTS[w]
		h.world = F.stone_to_world(S, q[3].x, q[3].y)
		h._place()
		await _begin(int(q[0]), str(q[1]))
		await _secs(float(q[2]))
		var all := true
		for g in Art.held:
			for i in Art.held[g]["sheets"].size():
				if Art.held[g].has("raw") and Art.held[g]["job"] != -1 and Art.held[g]["used"] == Art._clock:
					all = false
		if not all:
			wrong += 1
		await M._snap(dir + "/" + w + ".png")
		var held := 0.0
		for g in Art.held:
			for t in Art.held[g]["sheets"]:
				if t != null:
					held += t.get_width() * t.get_height() * (1 if Anew.EYE_ANEW else 4) / 1048576.0
		print("EYE ANEW %s: %.1f MB held in %d groups%s" % [w, held, Art.held.size(), "" if all else "  PICTURES STILL COMING"])
	print("EYE ANEW %d pictures, %d with pictures still coming" % [what.size(), wrong])


func _secs(s: float) -> void:
	var t := 0.0
	while t < s - 0.001:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func _begin(ph: int, what: String) -> void:
	var ev: Array = []
	f.wake_t = -1.0
	f.waves = []
	f.pools = []
	f.crash = {}
	f.shovel = null
	f.eye = null
	f.rains = []
	f.arms = []
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not m.boss:
			M._monsters.list.erase(m)
			m.queue_free()
	f.between_t = 0.0
	if what == "change":
		f.ph = ph
		f.mode = "between"
		await _secs(1.0)
		f.body = 2.9
		while f.mode != "change":
			await M.get_tree().process_frame
		return
	f._start_phase(ph, ev)
	b.h2._handle(b, S, ev)
	f.siege = false
	f.water_in = INF
	f.shovel_in = INF
	f.body2_in = INF
	f.eye_in = INF
	f.slam_rounds = -99
	f.body = 0.0
	# (his pictures come behind the game: a second and more for them, as a player's own first moments of a phase give them)
	await _secs(2.6)
	ev = []
	var at: Vector2 = F.world_to_stone(S, h.world.x, h.world.y)
	match what:
		"slam":
			f._begin_slam(f.arms[0], at, ev)
		"smash":
			f._begin_smash(f.arms[0], false, ev)
		"bile", "gaze":
			if ph == 2:
				f.body2_next = what
				f.body2_in = 0.0
				while f.body2 == null:
					await M.get_tree().process_frame
			else:
				f.eye_next = "gaze"
				f.eye_in = 0.0
				while f.eye == null:
					await M.get_tree().process_frame
		"eyeslam":
			f.eye_next = "slam"
			f.eye_in = 0.0
			while f.eye == null:
				await M.get_tree().process_frame
		"shovel", "snap":
			f._begin_shovel(ev)
			f.shovel.end = "l"
			if what == "snap":
				await _secs(3.4)
				var n := 0
				while not f.shovel.snapping and n < 200:
					h.world = F.stone_to_world(S, 1.6, 5.5)
					n += 1
					await M.get_tree().process_frame
		"die":
			b.hurt(1e9)
	b.h2._handle(b, S, ev)
