## THE HORDE, FILMED (horde.gd): `--only=hordefilm --hordes=1 --run=1 --part=warrior|mage --write-movie a.avi`: the Warrior on floor 2 as a new
## player has him; the Mage on floor 9, his words chosen for crowds. A plain hand walks the way to the boss and fights what comes; between
## crowds he is set down a little before the next (each cut said: HORDEFILM CUT <name> <first frame> <frames>). He can be hurt; he drinks.
extends "res://scripts/check_hordes.gd"

const Iso := preload("res://scripts/iso.gd")
var _from := 0
var _at := 0


func cut(name: String) -> void:
	_from = Engine.get_frames_drawn()
	print("HORDEFILM BEGIN %s %d" % [name, _from])


func cut_end(name: String) -> void:
	print("HORDEFILM CUT %s %d %d" % [name, _from, Engine.get_frames_drawn() - _from])


func frame() -> void:
	M.loot.offer = ""
	if M._inv != null and M._inv.visible:
		M._inv.toggle()
	if h.life < h.max_life * 0.35 and M.loot.potions > 0:
		M.loot.drink()
	if not h.alive:
		h.revive(4.0)
	await M.get_tree().process_frame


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
			# (he lets them come together, then strikes till that lot is down)
			fire -= 1.0 / 30.0
			if near(5.0).size() >= 13 or l < 1.5:
				fire = 1.6
			if fire <= 0.0 and t < secs - 5.0:
				h.auto_whirl = false
				walk((c["at"] - h.world).normalized() if h.world.distance_to(c["at"]) > 1.0 else Vector2.ZERO)
				continue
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


func run(main, hero, _dir: String) -> void:
	M = main
	h = hero
	var mage: bool = M._arg("part") == "mage"
	var f := 9 if mage else 2
	seed(int(_env("WS_SEED", "5")))
	ready_hero("mage" if mage else "warrior", f)
	if M._touch != null:
		M._touch.on = true
		M._touch.set_process(false)
		M._touch.set_physics_process(false)
	await place(f)
	if mage:
		var L = h.loadout
		for i in 3:
			for k in L.front[i].size():
				L.front[i][k] = null
		for q in [[0, "front", "fire"], [0, "behind", "vast"], [1, "front", "volatile"], [1, "behind", "vast"], [2, "front", "frost"]]:
			var why: String = L.put(q[0], q[1], q[2])
			if why != "":
				print("HORDEFILM word %s: %s" % [q, why])
		L.refresh()
		M.loot.derive()
	h.life = h.max_life
	M.loot.potions = M.loot.POTIONS
	await M._wait(1.0)
	var H = M._monsters.horde
	print("HORDEFILM crowds ", H.crowds.map(func(c): return [c["i"], c["shape"], c["size"], c["at"]]))
	# (WS_BLOW=1: one great blow alone, to be looked at frame by frame: 26 packed round him, his hold)
	if _env("WS_BLOW", "") != "":
		await clearing(f)
		var them := ring(26, 1.0, 3.0)
		await M._wait(0.5)
		cut("blow")
		for k in 75:
			if mage:
				h._turn((them[0].world - h.world).normalized() if is_instance_valid(them[0]) else h.face)
			h.auto_whirl = k > 4 and k < 40
			await frame()
		cut_end("blow")
		print("HORDEFILM DONE")
		return
	var want := _env("WS_CROWDS", "1 2" if mage else "0 1").split(" ", false)
	for i in want:
		var c: Dictionary = H.crowds[int(i)]
		# (this crowd alone; and the packs right about it put away, so that the horde is what is seen)
		for o in H.crowds:
			o["state"] = "wait" if is_same(o, c) else "done"
		for m in M._monsters.list.duplicate():
			if is_instance_valid(m) and not m.boss and m.world.distance_to(c["at"]) < 16.0:
				M._monsters.take_off(m)
		before(c, int(_env("WS_BACK", "9")))
		H._figure(c["kind"])
		await M._wait(3.5 if i == want[0] else 0.7)
		cut(c["shape"])
		await play(c, float(_env("WS_SECS", "24").split(" ")[mini(want.find(i), _env("WS_SECS", "24").split(" ").size() - 1)]), 1.8)
		cut_end(c["shape"])
		print("HORDEFILM told ", H.told(), " life %.0f of %.0f" % [h.life, h.max_life])
	print("HORDEFILM DONE")
