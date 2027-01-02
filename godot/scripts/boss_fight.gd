## THE BOSS DOOR'S FIGHT (boss_door.gd): the hero, made strong for the boss's floor, set down in the boss's own hall as the real
## floor lays it, the rest of the floor's monsters sent away; the fight then as the game has it (his gate falls behind him and he
## says his line; on the open ground he waits till the hero comes into it; the Warped Wordsmith wakes on his boar). HE CAN FALL.
## Won (the boss down, and floor 13's other of the pair) or fallen, after a moment the game begins again in the practice room, with
## a line: how long the fight took (from the boss's first move), the flasks used, the boss's life left if he fell. Nothing saved.
extends Node

const Door := preload("res://scripts/boss_door.gd")
const Iso := preload("res://scripts/iso.gd")

## (a moment to see it end, then back)
const WON_BACK := 3.0
const FELL_BACK := 2.5

var main
var hero
var kind := ""
var name_of := ""
var targets: Array = []
## (the fight's own clock, from the boss's first move; and the flasks he had, and has used)
var t := 0.0
var begun := false
var flasks := 0
var _had := 0
var _end := ""
var _end_t := 0.0
var _gone := false
## (for the checks: the line he is told back in the practice room)
var line := ""


## Set down for the fight: the boss (and his pair) found, the rest of the floor sent away, the hero in the hall.
func begin() -> void:
	var e: Array = Door.entry(kind)
	name_of = str(e[2]) if not e.is_empty() else kind
	var mons = main._monsters
	for k in Door.kinds_of(kind):
		for m in mons.list:
			if is_instance_valid(m) and not m.dead and str(m.kind) == k and not targets.has(m):
				targets.append(m)
				break
	# (the rest of the floor sent away: his fight alone)
	for m in mons.list.duplicate():
		if is_instance_valid(m) and not targets.has(m) and not (main.wild != null and main.wild.has_method("his") and main.wild.his(m)):
			mons.list.erase(m)
			m.queue_free()
	if targets.is_empty():
		print("BOSSDOOR no %s on %s" % [kind, main.place])
		return
	hero.world = where_to_stand()
	hero._place()
	_had = int(main.loot.potions)
	hero.life = hero.max_life
	hero.barrier = hero.max_barrier
	print("BOSSDOOR %s (%s): the hero %s level %d set down at (%.1f, %.1f), the boss at (%.1f, %.1f), %.1f tiles off; his switch %s" % [name_of, main.place,
		hero.cls, main.loot.level, hero.world.x, hero.world.y, targets[0].world.x, targets[0].world.y, hero.world.distance_to(targets[0].world),
		"on" if Door.Fear.live(kind) else "off"])


## Where he comes into the hall: in the portal's light at the bottom of the shaft (as the game brings him down); through a gate, well
## inside it, so that it falls behind him (doors.gd); where his hall is all there is of the place, where one comes into it; on the floor of the Drowned Eye, on his stone (act1/stone.gd); on the open
## ground, before the boss where he looks, far enough off that he walks into his ground.
func where_to_stand() -> Vector2:
	var b = targets[0]
	var map = main.map
	if main.place == "final" or main.lake != null:
		# (on the Mist Wolf's lake: where one comes down onto the ice)
		return hero.world
	# (on a land beyond the twenty floors: where the way comes onto his field: wild_lands.gd)
	if main.wild != null and main.wild.has_method("at_his_door"):
		return main._free_near(main.wild.at_his_door())
	if Door.by_himself(kind):
		# (in the Chieftain's jungle: on the street that leads to him, the way behind him)
		return main._free_near(preload("res://scripts/jungle/troll_city.gd").STREET)
	for d in map.doors:
		# (floor 3's gate is the Chained One's: the Stoker is met in his own hall)
		if str(d["kind"]) == "bossgate" and kind != "stoker":
			var mid := Vector2(float(d["middle"]["x"]), float(d["middle"]["y"]))
			var inward := Vector2(0.0, -float(d["out"])) if d["alongX"] else Vector2(-float(d["out"]), 0.0)
			return main._free_near(mid + inward * 3.2)
	if map.stone != null:
		var C = preload("res://scripts/act1/colossus.gd")
		var CF = preload("res://scripts/act1/colossus_fight.gd")
		return main._free_near(CF.stone_to_world(C.stone_of(b), 8.5, 6.5))
	var face: Vector2 = b.face if b.face.length() > 0.1 else Vector2(0.7071, 0.7071)
	for far in [8.0, 7.0, 9.0, 6.5, 10.0]:
		for turn in [0.0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.57, -1.57]:
			var at: Vector2 = b.world + face.normalized().rotated(turn) * far
			if map.walkable(floori(at.x), floori(at.y)) and main._monsters.sees(b.world, at):
				return main._free_near(at)
	return main._free_near(b.world + face.normalized() * 7.0)


func _process(dt: float) -> void:
	if _gone or targets.is_empty() or main == null:
		return
	var b = targets[0]
	if not begun and is_instance_valid(b) and not b.dead and str(b.state) != "sleep" and not b.waits:
		begun = true
	if begun and _end == "":
		t += dt
	# (flasks used: each drink counted as it is taken)
	var now := int(main.loot.potions)
	if now < _had:
		flasks += _had - now
	_had = now
	if _end == "":
		if not hero.alive:
			_end = "fell"
		elif targets.all(func(m): return not is_instance_valid(m) or m.dead):
			_end = "won"
		if _end != "":
			line = _line()
			main.loot.say(line, Color("#8af078") if _end == "won" else Color("#ff6e80"))
			print("BOSSDOOR " + line)
		return
	_end_t += dt
	if _end_t >= (WON_BACK if _end == "won" else FELL_BACK):
		back()


## The line of how it went.
func _line() -> String:
	var secs := int(round(t))
	var took := "%d s" % secs if secs < 60 else "%d min %d s" % [secs / 60, secs % 60]
	var fl := "no potions" if flasks == 0 else ("1 potion" if flasks == 1 else "%d potions" % flasks)
	if _end == "won":
		return "%s beaten in %s, %s used." % [name_of, took, fl]
	var life := 0.0
	var most := 0.0
	for m in targets:
		if is_instance_valid(m) and not m.dead:
			life += float(m.life)
		if is_instance_valid(m):
			most += float(m.max_life)
	var left := roundi(100.0 * life / maxf(1.0, most))
	return "You died to %s after %s, with %s used. The boss had %d%% life left." % [name_of.substr(0, 1).to_lower() + name_of.substr(1) if name_of.begins_with("The ") else name_of, took, fl, left]


## Back in the practice room (the game begun again), told how it went.
func back() -> void:
	if _gone:
		return
	_gone = true
	main.door_back(line)
