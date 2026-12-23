## THE HORDE, FILMED (horde.gd): `--only=hordefilm --run=1 --part=1|6|12|15|20 --write-movie a.avi` (SCENES): one crowd
## of the floor, a hero whose words suit crowds, a plain hand. He is set down a little before it; the packs about it are put away. He can be
## hurt; he drinks. The cut said: HORDEFILM CUT <name> <first frame> <frames>. WS_BLOW=1 was one great blow alone.
extends "res://scripts/check_hordes.gd"

const Iso := preload("res://scripts/iso.gd")
var _from := 0
## (each frame of a cut from the game's own screen, the whole of it; the sound from the avi: tools/hordes_film.py)
var _pics := -1
var _dir := ""
var _at := 0


func cut(name: String) -> void:
	_from = Engine.get_frames_drawn()
	_pics = 0
	print("HORDEFILM BEGIN %s %d" % [name, _from])


func cut_end(name: String) -> void:
	print("HORDEFILM CUT %s %d %d" % [name, _from, _pics])
	_pics = -1


func frame() -> void:
	M.loot.offer = ""
	if M._inv != null and M._inv.visible:
		M._inv.toggle()
	if h.life < h.max_life * 0.35 and M.loot.potions > 0:
		M.loot.drink()
	if not h.alive:
		h.revive(4.0)
	await M.get_tree().process_frame
	if _pics >= 0 and DisplayServer.get_name() != "headless":
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_jpg("%s/fr_%05d.jpg" % [_dir, _pics], 0.93)
		_pics += 1


func walk(d: Vector2) -> void:
	h.auto_dir = Iso.to_screen(d.x, d.y).normalized() if d != Vector2.ZERO else Vector2.ZERO


func near(reach: float) -> Array:
	var out: Array = []
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m.state != "sleep" and m.state != "rise" and m.seen and m.world.distance_to(h.world) < reach:
			out.append(m)
	return out


## Set down `back` steps before crowd `c` on the way to the boss.
func before(c: Dictionary, back: int) -> void:
	var road: PackedInt32Array = M._monsters.horde.road
	var w: int = M.map.w
	var best := 0
	var bd := INF
	for k in road.size():
		var d := Vector2(road[k] % w + 0.5, road[k] / w + 0.5).distance_to(c["at"])
		if d < bd:
			bd = d
			best = k
	_at = maxi(0, best - back)
	h.world = Vector2(road[_at] % w + 0.5, road[_at] / w + 0.5)
	var on := Vector2(road[_at + 4] % w + 0.5, road[_at + 4] / w + 0.5)
	h.face = (on - h.world).normalized()
	h._place()


## His hand: on along the way; at what comes, as his kind fights; `secs` at the most, or till crowd `c` is down and a moment more.
func play(c: Dictionary, secs: float, after: float) -> void:
	var road: PackedInt32Array = M._monsters.horde.road
	var w: int = M.map.w
	var melee: bool = h.cls in ["warrior", "brawler"]
	var t := 0.0
	var tail := 0.0
	var swipe := 2.0
	var hold := 0.0
	var side := 1.0
	var fire := 0.0
	while t < secs and tail < after:
		await frame()
		t += 1.0 / 30.0
		swipe -= 1.0 / 30.0
		if c["state"] == "done":
			tail += 1.0 / 30.0
		var foes := near(11.0)
		h.auto_attack = false
		if foes.is_empty():
			h.auto_whirl = false
			if c["state"] == "wait":
				while _at < road.size() - 1 and h.world.distance_to(Vector2(road[_at] % w + 0.5, road[_at] / w + 0.5)) < 0.9:
					_at += 1
				var on := Vector2(road[_at] % w + 0.5, road[_at] / w + 0.5)
				if M._monsters.sees(h.world, c["at"]):
					on = c["at"]
				walk((on - h.world).normalized())
			else:
				walk(Vector2.ZERO)
			continue
		var by = null
		var mid := Vector2.ZERO
		var close := 0
		for m in foes:
			var d: float = m.world.distance_to(h.world)
			if by == null or d < by.world.distance_to(h.world):
				by = m
			if d < 2.3:
				close += 1
			mid += m.world
		mid /= foes.size()
		var to: Vector2 = by.world - h.world
		var l := to.length()
		# (he lets them come together, then strikes till that lot is down; no waiting in the last seconds)
		fire -= 1.0 / 30.0
		if near(5.5).size() >= gather or l < 1.3 and near(2.2).size() >= mini(gather, 6):
			fire = 2.2
		if fire <= 0.0 and t < secs - 5.0:
			h.auto_whirl = false
			walk((c["at"] - h.world).normalized() if h.world.distance_to(c["at"]) > 1.2 else Vector2.ZERO)
			continue
		if melee:
			if close >= 6 and hold <= -0.6:
				hold = 1.5
			hold -= 1.0 / 30.0
			h.auto_whirl = hold > 0.0
			if hold > 0.0:
				walk((mid - h.world).normalized())
			elif l < 1.7:
				walk(Vector2.ZERO)
				h._turn(to / maxf(l, 0.01))
				h.auto_attack = true
			else:
				walk((mid if foes.size() > 6 and M._monsters.sees(h.world, mid) else by.world) - h.world)
			if foes.size() >= 7 and swipe <= 0.0 and hold <= 0.0:
				h.auto_lunge = h.world + (mid - h.world).normalized() * 3.2
				swipe = 4.0
		else:
			var aim: Vector2 = (mid if foes.size() > 4 and l > 2.0 else by.world) - h.world
			h._turn(aim.normalized())
			h.auto_attack = true
			h.auto_whirl = foes.size() >= 4 and l < 7.0
			if l < 1.8 and swipe <= 0.0:
				var away: Vector2 = ((h.world - mid).normalized() + (c["at"] - h.world) * 0.35).normalized()
				if not M.map.walkable(int(h.world.x + away.x * 3.0), int(h.world.y + away.y * 3.0)):
					away = away.rotated(1.5 * side)
				h.auto_lunge = h.world + away * 3.5
				swipe = 2.6
			elif l < 3.0:
				var away: Vector2 = ((h.world - mid).normalized().rotated(0.7 * side) + (c["at"] - h.world) * 0.35).normalized()
				if not M.map.walkable(int(h.world.x + away.x * 1.4), int(h.world.y + away.y * 1.4)):
					side = -side
				walk(away)
			else:
				walk(Vector2.ZERO)
	h.auto_attack = false
	h.auto_whirl = false
	walk(Vector2.ZERO)


## THE FILM'S SCENES: the floor, the hero, his words (move, side, word), which crowd (-1 the last), its shape ("" as the floor dealt it), how
## many he lets come together before he strikes, how long.
const SCENES := {
	"1": {"f": 1, "cls": "warrior", "words": [[0, "front", "fire"]], "crowd": 0, "shape": "", "gather": 3, "secs": 10.0},
	"6": {"f": 6, "cls": "brawler", "words": [[0, "front", "volatile"], [0, "behind", "vast"], [1, "front", "volatile"], [1, "behind", "vast"]], "crowd": 3, "shape": "ring", "gather": 12, "secs": 16.0},
	"12": {"f": 12, "cls": "ranger", "words": [[0, "front", "lightning"], [0, "behind", "vast"], [1, "front", "volatile"], [1, "behind", "vast"]], "crowd": 3, "shape": "waves", "gather": 12, "secs": 17.0, "wide": true},
	"15": {"f": 15, "cls": "mage", "words": [[0, "front", "fire"], [0, "behind", "vast"], [1, "front", "volatile"], [1, "behind", "vast"]], "crowd": 3, "shape": "ring", "gather": 22, "secs": 17.0},
	"20": {"f": 20, "cls": "warrior", "words": [[0, "front", "fire"], [0, "behind", "vast"], [1, "front", "volatile"], [1, "front", "lightning"], [1, "behind", "vast"]], "crowd": -1, "shape": "ring", "gather": 24, "secs": 25.0, "wide": true},
}
var gather := 8


func run(main, hero, d: String) -> void:
	M = main
	_dir = d
	h = hero
	var sc: Dictionary = SCENES[M._arg("part")]
	var f: int = sc["f"]
	gather = int(_env("WS_GATHER", str(sc["gather"])))
	seed(int(_env("WS_SEED", "5")))
	M.visit_next = int(_env("WS_VISIT", "77"))
	ready_hero(sc["cls"], f)
	if M._touch != null:
		M._touch.on = true
		M._touch.set_process(false)
		M._touch.set_physics_process(false)
	await place(f)
	var L = h.loadout
	for i in 3:
		for k in L.front[i].size():
			L.front[i][k] = null
		for k in L.behind[i].size():
			L.behind[i][k] = null
	for q in sc["words"]:
		var why: String = L.put(q[0], q[1], q[2])
		if why != "":
			print("HORDEFILM word %s: %s" % [q, why])
	L.refresh()
	M.loot.derive()
	h.life = h.max_life
	h.barrier = h.max_barrier
	M.loot.potions = M.loot.POTIONS
	var H = M._monsters.horde
	print("HORDEFILM ", " | ".join(H.lines()))
	var n: int = int(_env("WS_CROWD", str(sc["crowd"])))
	var c: Dictionary = H.crowds[n if n >= 0 else H.crowds.size() - 1]
	# (set in the widest of the floor's crowds' places)
	if sc.get("wide", false):
		for o in H.crowds:
			if H._open(o["at"]) > H._open(c["at"]):
				c["at"] = o["at"]
	var shape := _env("WS_SHAPE", str(sc["shape"]))
	if shape != "":
		c["shape"] = shape
	# (this crowd alone; and the packs right about it put away, so that the horde is what is seen)
	for o in H.crowds:
		o["state"] = "wait" if is_same(o, c) else "done"
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not m.boss and m.world.distance_to(c["at"]) < 17.0:
			M._monsters.take_off(m)
	before(c, int(_env("WS_BACK", "10")))
	H._figure(c["kind"])
	# (the floor's name gone by, its first words said)
	await M._wait(5.5)
	h.life = h.max_life
	cut("f%d" % f)
	await play(c, float(_env("WS_SECS", str(sc["secs"]))), 1.6)
	cut_end("f%d" % f)
	print("HORDEFILM told ", H.told(), " life %.0f of %.0f" % [h.life, h.max_life])
	print("HORDEFILM DONE")
