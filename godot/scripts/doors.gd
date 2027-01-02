## DOORS AND GATES (game/doors.ts stepDoors; game.ts updateDoors, dropGate, raiseGate, wellInside, bossWaits, bossIntro):
## the floor's doors and the boss's gate as the game has them. The owner, 7 Oct 2026 (game/doors.ts): "Doors are always unlocked
## and open as you get near them", and "Dungeon Boss always has a big gate that locks you in with him once you pass through the
## opening"; and 20:16, "I don’t want monsters to open doors".
##   A DOOR swings open (0.32 s) for the hero alone, when he comes within 2.6 tiles of the middle of its opening, and stays
##   open. Until it begins to, its tile holds monsters and stops sight and shots (FloorMap.shut), and what is in its room is
##   out of his reach while he is outside (monsters.gd shut_in).
##   THE BOSS'S GATE is up until he is 2.2 tiles inside the boss's hall with the boss alive: then it falls (0.22 s) and its
##   doorway is wall to everything, until the boss is dead, when it rises (1.1 s).
##   THE BOSS WAITS (BOSS_INTRO): standing at the back of his hall, looking at the hero, nothing harming him ("Not yet"), until
##   his gate has fallen and he has said his line (3.2 s): his line over his head for 1.9 s, his name across the screen from
##   1 s in; then he fights.
##   A SEALED DOOR (THE TRAPS, game/doors.ts 'worddoor'), a door whose leaf is a slab with the rune of a word, opens to nobody
##   who comes near: only to a hit from an attack carrying its word (game.ts unseal: the hit reaching within its reach and 0.65
##   of its middle); then it swings open as a door does, and stays open. Sealed, its tile is wall to whatever walks, flies, is
##   shot or looks. The first time it is seen from near, a line says what it wants: floor 2's POWER, floor 3's FLAME, floor
##   4's POISON (the door's `word` in the floor's layout), whichever slot of the attack the word is in, in front or behind.
##   A GATE WITH A LEVER (THE MIX, game/doors.ts 'gate'; game.ts pullLever): in the way in of one room of the main path, DOWN as
##   he comes to the floor, wall to whatever walks, flies, is shot or looks; the first time it is seen from near a line says
##   so. Its lever stands in a small room at a dead end nearby: he pulls it by walking up to it (within 1.5 tiles), and the
##   gate rises (1.1 s) and stays up.
##   THE GATES OF A ROOM THAT LOCKS ('trapgate'; game.ts updateLocks): one in every doorway of it, up, until he is inside the
##   room, 2.7 tiles and more from the middle of every doorway of it, with a living monster of the room's own packs inside;
##   then they fall, and rise when none of that pack is left alive in the room.
##   (Floor 5's temple door, 'templedoor', is temple.gd's; floor 3's fire in the boss's gateway, furnace.gd's.)
## Their pictures as they open: look.gd show_door (what the game's renderer draws at each step, tools/godot_looks.ts).
extends Node

const FloorMap := preload("res://scripts/floor_map.gd")
const Words := preload("res://scripts/words.gd")

const DOOR_NEAR := 2.6
const DOOR_SWING := 0.32
const GATE_FALL := 0.22
const GATE_RISE := 1.1
const GATE_INSIDE := 2.2
## (game/doors.ts LEVER_NEAR, LOCK_CLEAR)
const LEVER_NEAR := 1.5
const LOCK_CLEAR := 2.7
## (defs.ts BOSS_INTRO, BOSS_LINES)
const INTRO := 3.2
const SAY_FOR := 1.9
const LINES := {
	"warden": ["None leave my halls.", "Another one for the cells.", "The keys are mine. So are you."],
	"headsman": ["Kneel.", "The block is waiting.", "Your name is on my list."],
	"chained": ["HRRRNNGH!", "Mmmph... FREE...", "GRRRAAAH!"],
	"amalgam": ["Join us.", "More bones. More.", "We are many. Be one of us."],
	"fleshmancer": ["Your bones will serve.", "Fall, and rise for me.", "The cult thanks you for the flesh."],
	# (ACT 1, THE DESCENT)
	"unfinished": ["The chisel never finished me.", "Stone does not tire.", "Lie still. Be carved."],
	"queen": ["SKRAAAAA!", "KRAAA-AAK!", "SKREEEEE!"],
	"cantor": ["Hear the hymn.", "Your echo is mine now.", "Sing with me. Scream with me."],
	"stag": ["HRRAAAWWNN!", "BRRRAAAWN!", "HAAARRRNN!"],
	"eye": ["You are seen.", "Drown.", "The siege is my dream. Sleep in it."],
	# (ACT 2, THE HUSH: the Crier speaks by his horn; floor 12's Rat King, in a hundred stolen voices; floor 13's
	# pair, the Scraper the one that greets; floor 14's Physician; floor 15's the Palimpsest, and the Censor, his mouth a bar of ink,
	# saying nothing: a silence over him as his name comes up)
	"crier": ["HROOOOOOOM!"],
	"ratking": ["Hear ye! Hear ye! ...Squeak!", "Who's there? Who's there? Who's there?", "A hundred voices. Yours makes a hundred and one."],
	"scraper": ["Klak. Klak. Skrrrrrrtch...", "Skrrrrrrrrtch.", "Klak-klak-klak..."],
	"physician": ["Say ah.", "Hold still. This won't hurt.", "Your last words, please."],
	"palimpsest": ["Shhhhhhhhh...", "Rrrrsssshhhh...", "Sssshhhh."],
	"censor": ["..."],
	# (ACT 3, THE HIGH CITY: the Glass Queen says nothing as she comes, in no fight of hers; the King calls for his music)
	"gking": ["Music! Music!"],
	# (floor 17's Prince, as his fight begins: the owner's pick of 20 Dec 2026, “No mask? Then wear mine. (Recommended)”)
	"prince": ["No mask? Then wear mine."],
}
## What `kind` says as he comes; nothing: he has no line.
static func lines_of(kind: String) -> Array:
	# (the lobster and the crane are animals: neither says a word)
	if kind in ["scraper", "quill"] and preload("res://scripts/pair_anew.gd").PAIR_ANEW:
		return []
	return LINES.get(kind, [])


## (ACT 1, game.ts meetOutdoorBoss: out on the open ground there is no gate to fall behind the hero: the boss waits until he
## comes into his ground, well inside its area (blobDist under 0.8) or within 6 tiles of him; then he is woken and says his
## line as a boss whose gate has fallen does)
const MEET_INSIDE := 0.8
const MEET_NEAR := 6.0
const BossGround := preload("res://scripts/act1/boss_ground.gd")
const BossCine := preload("res://scripts/boss_cine.gd")
## (ACT 1: out on the open ground, whether the hero has come into the boss's ground on this floor yet)
var _met := false

var main  # main.gd
var map: FloorMap
var look  # look.gd, or null where the place has no recorded look
var hero
var monsters  # monsters.gd
var sfx

var intro_t := 0.0
## (MSG's colours; a word's name is the game's own, defs.ts WORDS, by words.gd: floor 2's door wants POWER, floor 3's FLAME,
## floor 4's POISON)
const OMEN := Color("#ffc24a")
const WORD := Color("#7af8f0")
const GOOD := Color("#8af078")
const AGGRO := 9.0


func _ready() -> void:
	# (BOSS INTROS ON A RETRY: a floor laid anew, no fight of it fallen in yet)
	BossCine.again.clear()
	for i in map.doors.size():
		_show(i)
		# (a sealed door's tile: wall to whatever walks, flies, is shot or looks, until its seal breaks)
		var d: Dictionary = map.doors[i]
		if d["kind"] == "worddoor" and int(d["want"]) == 0:
			for t in d["way"]:
				map.shut[int(t)] = 1
				map.walk[int(t)] = 0
		# (THE MIX: a lever's gate begins down, its doorway wall to everything: game/level.ts)
		if d["kind"] == "gate" and int(d["want"]) == 0:
			for t in d["tiles"]:
				map.shut[int(t)] = 1
				map.walk[int(t)] = 0


func _process(dt: float) -> void:
	if map == null or hero == null:
		return
	var boss = _boss()
	var alive: bool = boss != null and not boss.dead
	var gate_up := false
	# (THE PORTAL RUN: a boss whose place is not behind the floor's gate: nothing here is about him: portal_run.gd one_boss)
	var gateless: bool = main != null and main.PortalRun.active(main) and main.PortalRun.gateless
	for i in map.doors.size():
		var d: Dictionary = map.doors[i]
		var kind: String = d["kind"]
		# (a door opens for the hero alone, as he comes near)
		if kind == "door" and int(d["want"]) == 0 and hero.alive:
			var mid := Vector2(d["middle"]["x"], d["middle"]["y"])
			if hero.world.distance_squared_to(mid) < DOOR_NEAR * DOOR_NEAR:
				d["want"] = 1
				FloorMap.doors_set += 1
				for t in d["way"]:
					map.shut[int(t)] = 0
				sfx.play("door", linear_to_db(0.5))
		# (a sealed door, the first time it is seen from near: what it wants)
		if kind == "worddoor" and int(d["want"]) == 0 and not d.get("told", false) and hero.alive:
			var at := Vector2(d["middle"]["x"], d["middle"]["y"])
			if hero.world.distance_to(at) <= AGGRO and monsters.sees(hero.world, at + (hero.world - at).normalized() * 0.7):
				d["told"] = true
				if main.loot != null:
					main.loot.say("A sealed door. Hit the door with an attack that carries the word %s to open the door." % _word_name(d.get("word", "")).to_upper(), OMEN)
		# (THE MIX: a lever's gate, down: the first time it is seen from near, a line says what it is)
		if kind == "gate" and int(d["want"]) == 0 and not d.get("told", false) and hero.alive:
			var gat := Vector2(d["middle"]["x"], d["middle"]["y"])
			if hero.world.distance_to(gat) <= AGGRO and _in_sight(d["tiles"]):
				d["told"] = true
				_say("A gate bars the way. Find the GATE LEVER.", OMEN)
		# (the boss's gate: down behind him once he is well inside with the boss alive; up once the boss is dead)
		if kind == "bossgate" and not gateless:
			# (BOSS INTROS, boss_cine.gd `gate_at`: a scene whose own the gate's fall is: it stays up till the scene is so far, or is over
			# or cut short; the hero, held in it, cannot go back out)
			if d.has("late"):
				if BossCine.gate_now(boss):
					d.erase("late")
					_drop(d)
			elif int(d["want"]) == 1 and alive and hero.alive and _well_inside(d, hero.world):
				if BossCine.gate_waits(boss) and _partner(boss) == null:
					d["late"] = true
				else:
					_drop(d)
				_intro(boss)
				# (THE BOSS FOUGHT AGAIN, main.gd BOSS_RETRY: the fight begun; where he would wake, just outside the gate)
				if main != null:
					main.boss_fight_begun(_outside(d), map.room(int(d["room"])))
			elif int(d["want"]) == 0 and not alive:
				_raise(d)
			if int(d["want"]) == 1:
				gate_up = true
		var open := float(d["open"])
		var want := float(d["want"])
		if open != want:
			var secs := DOOR_SWING if kind == "door" or kind == "worddoor" else (GATE_RISE if want == 1.0 else GATE_FALL)
			d["open"] = move_toward(open, want, dt / secs)
			_show(i)
		# (the Headsman's yard's own gate, down: drawn by its own beat from the moment it fell, its slam shaking the screen a little:
		# render.ts yardGateDropAt((game.time - d.fell) * 30); look.gd yard_gate_fall)
		if kind == "bossgate" and want == 0.0 and d.has("fell") and look != null and look.has_yard_gate(i):
			d["fell"] = float(d["fell"]) + dt
			if look.yard_gate_fall(float(d["fell"])):
				hero.shake()
	_levers()
	_locks()
	# (ACT 1: out on the open ground he waits, as behind a gate still up, until the hero comes into his ground: meetOutdoorBoss)
	# (floor 10, the Swamp Colossus: he lies out in the water off his stone, and his ground is met by the stone's own rule,
	# act1/stone.gd _meet; here he is not held)
	if map.stone != null:
		pass
	elif map.land != null and alive and not _met:
		var area = map.area("boss")
		var near := _meets_at(boss)
		if hero.alive and (boss.world.distance_to(hero.world) <= near if near > 0.0 else ((area != null and FloorMap.blob_dist(area["blob"], hero.world) < MEET_INSIDE) or boss.world.distance_to(hero.world) <= MEET_NEAR)):
			_met = true
			if main != null:
				main.boss_fight_begun(_back_from(boss))
			# (FLOOR 13'S DOUBLE BOSS: the two wake together; into a scene of the two of them (boss_cine.gd `pair`) with no roar over it, as
			# into one whose first sound is its own: `no_roar`)
			var other = _partner(boss)
			var asks: Dictionary = BossCine.spec_of(str(boss.kind)) if BossCine.takes(boss) else {}
			var quiet: bool = bool(asks.get("no_roar", false)) if other == null else (bool(asks.get("pair", false)) or preload("res://scripts/pair_anew.gd").PAIR_ANEW)
			for o in [boss, other]:
				if o != null and o.state == "sleep":
					if quiet:
						o.wake_up()
					else:
						monsters.wake(o)
			_intro(boss)
		else:
			gate_up = true
	# (ACT 1, OUT ON THE OPEN GROUND: there is no gate to fall behind the hero; the boss waits for him to come into his ground)
	# (a floor whose areas are not exported beside its layout: its boss's ground, tools/godot_boss_ground.ts)
	# (THE SLOT CANYON'S HALL, the Flood Spirit's: no gate; it is met as he comes well into the hall, nobody after him any more: canyon.gd `hunted`)
	elif boss != null and boss.kind == "flood":
		if not _met and alive and hero.alive and hero.world.distance_to(boss.world) <= 7.6 and not main.desert.hunted():
			_met = true
			main.boss_fight_begun(_back_from(boss))
			_intro(boss)
		gate_up = not _met
	elif map.land == null and _open_ground():
		if not _met and alive and hero.alive and _into_ground(boss):
			_met = true
			if main != null:
				main.boss_fight_begun(_back_from(boss))
			_intro(boss)
		gate_up = not _met
	# (THE BOSS FOUGHT AGAIN, main.gd BOSS_RETRY: a boss with neither gate nor ground of his own (the High City's arenas, floors 17 to
	# 20): his fight begun once he is awake and within ARENA_NEAR of the hero)
	if main != null and boss != null and alive and hero.alive and map.stone == null and not _met and not _has_gate() and not _open_ground() \
			and map.land == null and main.retry.is_empty() and boss.state != "sleep" and boss.world.distance_to(hero.world) <= ARENA_NEAR:
		main.boss_fight_begun(_back_from(boss))
	# (BOSS INTROS, boss_cine.gd `wait`: with its switch on, a boss whose entrance has him at his work is at it while he waits)
	if gate_up and alive and BossCine.BOSS_INTROS:
		BossCine.wait(boss, hero, main)
	if intro_t > 0.0:
		intro_t = maxf(0.0, intro_t - dt)
	if boss != null and not gateless:
		var waited: bool = boss.waits
		# (floor 10: he waits through his entrance on his stone, and only then: boss_cines/eye.gd)
		boss.waits = alive and (gate_up or intro_t > 0.0 or (map.stone != null and boss.cine != null))
		# (floor 13's pair: the other waits with it)
		var other = _partner(boss)
		if other != null:
			other.waits = boss.waits
		# (his wait over: he fights)
		if waited and not boss.waits and boss.state == "sleep":
			monsters.wake(boss)


## (game.ts unseal) A hit of his reaches everything within `rad` of `at`: a sealed door in its reach opens if the attack
## carries its word, in front or behind. `words`: {front, behind}, the words in the attack's slots on each side, as arrays
## (loadout.gd fronts, behinds); a side may also be the one word the screens before the loadout passed, "" for none.
func unseal(words: Dictionary, at: Vector2, rad: float) -> void:
	var carried: Array = _side(words.get("front")) + _side(words.get("behind"))
	for d in map.doors:
		var w: String = d.get("word", "")
		if d["kind"] != "worddoor" or int(d["want"]) != 0 or w == "":
			continue
		var mid := Vector2(d["middle"]["x"], d["middle"]["y"])
		if mid.distance_to(at) > rad + 0.65:
			continue
		if not carried.has(w):
			continue
		open_seal(d)
		if main.loot != null:
			main.loot.say("The %s seal breaks." % _word_name(w).to_upper(), WORD)


## (game.ts openSeal) A sealed door opened: its way walkable, its sound.
func open_seal(d: Dictionary) -> void:
	d["want"] = 1
	FloorMap.doors_set += 1
	d["told"] = true
	for t in d["way"]:
		map.shut[int(t)] = 0
		map.walk[int(t)] = 1
	sfx.play("sealed_door", linear_to_db(0.9))
	sfx.play("word", linear_to_db(0.6))


## The words of one side of an attack, as a list: an array's own (its empty slots left out), or the one word of a string.
static func _side(side) -> Array:
	if side is Array:
		return side.filter(func(w): return w != null and str(w) != "")
	return [side] if side is String and side != "" else []


## A word's name as the game calls it (defs.ts WORDS: Power, Flame, Poison, ...).
static func _word_name(w: String) -> String:
	return str(Words.data()["words"].get(w, {}).get("name", w.capitalize()))


## The hero fallen and set back where he came in: the boss's gate up again behind him, the boss waiting again; and the gates
## of a room that locks, up again (he is outside it now).
func reset() -> void:
	intro_t = 0.0
	_met = false
	for d in map.doors:
		if (d["kind"] == "bossgate" or d["kind"] == "trapgate") and int(d["want"]) == 0:
			_raise(d)


func _show(i: int) -> void:
	# (floor 5's temple door is shown by its own film: temple.gd)
	if look != null and map.doors[i]["kind"] != "templedoor":
		# (the yard's own gate falling is shown by its own beat: below, _process)
		if int(map.doors[i]["want"]) == 0 and map.doors[i].has("fell") and look.has_yard_gate(i):
			return
		look.show_door(i, float(map.doors[i]["open"]))


func _say(text: String, color: Color) -> void:
	if main != null and main.loot != null:
		main.loot.say(text, color)


## Is any of these tiles in his sight now (sight.gd; where the floor has no sight, always)?
func _in_sight(tiles: Array) -> bool:
	if main == null or main.sight == null:
		return true
	for t in tiles:
		if main.sight.visible_now[int(t)] == 1:
			return true
	return false


## (THE MIX) THE HERO PULLS A LEVER by walking up to it: its gate rises, and stays up (game.ts pullLever: the lever knows its
## gate by the room the gate bars; one that knows none raises every lever's gate of the level). Not floor 3's forge crank, a
## lever by kind: that one is turned (furnace.gd).
## The levers still to be pulled, whose gate is still down (not floor 3's crank: what it opens is no part of the way): lever_names.gd, plain_map.gd.
static func levers_waiting(of) -> Array:
	return of.props.filter(func(p): return p["kind"] == "lever" and int(p["state"]) == 0 and p.get("name", "") != "crank" and not gates_of(of, p).is_empty())


## The gates lever `p` raises that are still down.
static func gates_of(of, p: Dictionary) -> Array:
	var room := -1
	for l in of.levers:
		if int(l["x"]) == int(p["tx"]) and int(l["y"]) == int(p["ty"]):
			room = int(l["room"])
	return of.doors.filter(func(d): return d["kind"] == "gate" and int(d["want"]) == 0 and (room < 0 or int(d["room"]) == room))


func _levers() -> void:
	if not hero.alive:
		return
	for p in map.props:
		if p["kind"] != "lever" or int(p["state"]) != 0 or p.get("name", "") == "crank":
			continue
		if hero.world.distance_to(Vector2(p["x"], p["y"])) >= LEVER_NEAR:
			continue
		p["state"] = 1
		if look != null:
			look.prop_opened(int(p["i"]))
		var raised := 0
		for d in gates_of(map, p):
			_raise(d)
			raised += 1
		# (its sparks, six: game.ts pullLever emits 'spark')
		if hero.fx != null and is_instance_valid(hero.fx):
			hero.fx.event({"t": "spark", "x": float(p["x"]), "y": float(p["y"]), "el": "phys", "n": 6})
		sfx.play("door", linear_to_db(0.8))
		if raised > 0:
			_say("A gate rises.", GOOD)


## (THE MIX) THE ROOMS THAT LOCK (game.ts updateLocks): their gates fall when the hero is inside the room, LOCK_CLEAR and more
## from the middle of every one of its doorways, and a living monster of the room's own packs is inside it with him; they rise
## when no living monster of the room's own packs is inside the room.
func _locks() -> void:
	for r in map.rooms:
		if not r.get("locks", false):
			continue
		var gates: Array = []
		for d in map.doors:
			if d["kind"] == "trapgate" and int(d["room"]) == int(r["id"]):
				gates.append(d)
		if gates.is_empty():
			continue
		var pack := false
		for m in monsters.list:
			if is_instance_valid(m) and not m.dead and m.pack_id >= 0 and m.pack_id < map.packs.size() and int(map.packs[m.pack_id]) == int(r["id"]) and FloorMap.in_room(r, m.world):
				pack = true
				break
		var down := false
		for d in gates:
			if int(d["want"]) == 0:
				down = true
		if not down:
			if not pack or not hero.alive or not FloorMap.in_room(r, hero.world):
				continue
			var clear := true
			for d in gates:
				if hero.world.distance_to(Vector2(d["middle"]["x"], d["middle"]["y"])) < LOCK_CLEAR:
					clear = false
			if not clear:
				continue
			for d in gates:
				_drop(d)
			_say("The gates fall.", OMEN)
		elif not pack:
			for d in gates:
				if int(d["want"]) == 0:
					_raise(d)
			_say("The gates rise.", GOOD)


func _boss():
	if monsters == null:
		return null
	# (the first that stands: floor 13's pair the one left when the other has fallen, game.ts kill, this.boss)
	var any = null
	for m in monsters.list:
		if is_instance_valid(m) and m.boss:
			if not m.dead:
				return m
			if any == null:
				any = m
	return any


## (FLOOR 13'S DOUBLE BOSS) the other of the pair, alive (pair.ts partnerOf).
func _partner(m):
	var want := "quill" if m.kind == "scraper" else ("scraper" if m.kind == "quill" else "")
	if want == "":
		return null
	for o in monsters.list:
		if is_instance_valid(o) and not o.dead and o != m and o.kind == want and o.pack_id == m.pack_id:
			return o
	return null


## Is this place in the gate's room, and far enough past its line that it may fall behind whoever stands there?
func _well_inside(d: Dictionary, at: Vector2) -> bool:
	var r: Dictionary = map.room(int(d["room"]))
	if not FloorMap.in_room(r, at):
		return false
	var inside := ((at.y if d["alongX"] else at.x) - float(d["plane"])) * -float(d["out"])
	# (`deep`: a way in with no gate to be seen: his fight begins so far in)
	return inside >= float(d.get("deep", GATE_INSIDE))


## (THE BOSS FOUGHT AGAIN, main.gd BOSS_RETRY) Where he wakes, the boss's gate his: on the floor just outside it, on the line through
## its middle, OUTSIDE tiles out (the nearest clear spot to it, a tile at a time back towards the gate).
const OUTSIDE := 2.5


func _outside(d: Dictionary) -> Vector2:
	var mid := Vector2(d["middle"]["x"], d["middle"]["y"])
	for k in [OUTSIDE, OUTSIDE + 1.0, OUTSIDE - 1.0, OUTSIDE + 2.0]:
		var c: float = float(d["plane"]) + float(d["out"]) * float(k)
		var at := Vector2(mid.x, c) if d["alongX"] else Vector2(c, mid.y)
		if monsters.clear(at.x, at.y, 0.35):
			return at
	return Vector2(mid.x, float(d["plane"]) + float(d["out"]) * OUTSIDE) if d["alongX"] else Vector2(float(d["plane"]) + float(d["out"]) * OUTSIDE, mid.y)


## (BOSS_RETRY) Whether one standing at `at` would be met by the boss out on his ground at once (with a tile and a half to spare): where
## he must not wake (main.gd _clear_spot).
func in_ground(at: Vector2) -> bool:
	if map.land != null:
		var area = map.area("boss")
		return area != null and FloorMap.blob_dist(area["blob"], at) < MEET_INSIDE + 1.5
	if _open_ground():
		var g: Dictionary = BossGround.of(map.depth)
		if BossGround.inside(g, at):
			return true
	return false


## (BOSS_RETRY) A boss of the arenas: his fight begun once he is awake and this near.
const ARENA_NEAR := 12.0


func _has_gate() -> bool:
	if main != null and main.PortalRun.active(main) and main.PortalRun.gateless:
		return false
	for d in map.doors:
		if d["kind"] == "bossgate":
			return true
	return false


## (BOSS_RETRY) Out on the open ground, with no gate: where he stood as the boss met him, a little further back from the boss where
## that is clear.
func _back_from(boss) -> Vector2:
	var away: Vector2 = (hero.world - boss.world).normalized()
	for k in [2.0, 1.0, 0.0]:
		var at: Vector2 = hero.world + away * k
		if monsters.clear(at.x, at.y, 0.35):
			return at
	return hero.world


## The gate falls: its doorway wall to whatever walks, flies, is shot or looks; anything standing in it put inside the hall.
func _drop(d: Dictionary) -> void:
	d["want"] = 0
	FloorMap.doors_set += 1
	# (game.ts dropGate: d.fell, the moment it began to fall; kept here as how long ago)
	d["fell"] = 0.0
	var tiles: Array = d["tiles"]
	for t in tiles:
		map.walk[int(t)] = 0
		map.shut[int(t)] = 1
	for m in monsters.list:
		if not is_instance_valid(m) or m.dead or not tiles.has(floori(m.world.y) * map.w + floori(m.world.x)):
			continue
		var back: float = float(d["plane"]) - float(d["out"]) * (0.5 + m.r)
		var to := Vector2(m.world.x, back) if d["alongX"] else Vector2(back, m.world.y)
		if monsters.clear(to.x, to.y, minf(m.r, 0.42)):
			m.world = to
	# (`quiet`: a way in with no gate to be seen)
	if d.get("quiet", false):
		return
	hero.shake()
	sfx.play("gate_fall")


func _raise(d: Dictionary) -> void:
	d["want"] = 1
	FloorMap.doors_set += 1
	d.erase("fell")
	for t in d["tiles"]:
		map.walk[int(t)] = 1
		map.shut[int(t)] = 0
	if not d.get("quiet", false):
		sfx.play("gate_rise", linear_to_db(0.8))


## (BOSS_INTRO, ACT 1: game.ts bossWaits, meetOutdoorBoss) A floor of the descent: its boss is out on the open ground, with no gate
## of his own.
func _open_ground() -> bool:
	if not (map.ways is Dictionary) or map.ways.get("a1") == null:
		return false
	for d in map.doors:
		if d["kind"] == "bossgate":
			return false
	return true


## (BOSS INTROS, boss_cine.gd `meet`) How near him, tiles, the hero must come for his entrance to begin, where it says so (nearer than his
## ground does), on any floor out in the open; 0, his ground's own rule, as ever: no entrance, its switch off, or none said.
func _meets_at(boss) -> float:
	return float(BossCine.spec_of(str(boss.kind)).get("meet", 0.0)) if BossCine.takes(boss) else float(boss.get_meta("meet", 0.0))


## Whether the hero has come into the boss's ground: well inside his area (assets/floor<N>/boss.json), or within 6 tiles of him.
func _into_ground(boss) -> bool:
	var near := _meets_at(boss)
	if near > 0.0:
		return hero.world.distance_to(boss.world) <= near
	# (the desert's floors are laid as another's number: not that one's ground)
	if main != null and main.desert != null:
		return hero.world.distance_to(boss.world) <= MEET_NEAR
	return BossGround.inside(BossGround.of(map.depth), hero.world) or hero.world.distance_to(boss.world) <= MEET_NEAR


## A boss's name for the card across the screen; of a pair (FLOOR 13'S DOUBLE BOSS), both.
static func both_names(boss, other) -> String:
	return boss.title if other == null else "%s and %s" % [boss.title, "the " + other.title.substr(4) if other.title.begins_with("The ") else other.title]


## His gate down behind the hero, the boss says his line, and his name comes up across the screen.
func _intro(boss) -> void:
	# (FLOOR 6'S UNFINISHED MADE AGAIN, his switch on: he tears himself out of the wall, his own opening, in place of the wait and the
	# line; his roar and his name as he rises: act1/unfinished.gd cine_intro)
	if boss.h2 != null and boss.h2.has_method("cine_intro") and boss.h2.cine_intro(boss):
		intro_t = 0.0
		return
	# (BOSS INTROS, boss_cine.gd, its switch on and his kind in its table: his entrance, in place of the wait and the line (his line
	# said in it); his fight begins as it ends)
	if BossCine.takes(boss) and (_partner(boss) == null or BossCine.spec_of(str(boss.kind)).get("pair", false)):
		intro_t = BossCine.begin(boss, hero, main)
		return
	intro_t = INTRO
	var lines: Array = lines_of(boss.kind)
	if not lines.is_empty():
		# (said aloud too, in his own voice: the real voices' takes, tools/godot_boss_voices.sh)
		boss.call_line(lines.pick_random(), SAY_FOR)
	# (FLOOR 13'S DOUBLE BOSS: both their names come up across the screen)
	var other = _partner(boss)
	if main != null:
		main.boss_card(both_names(boss, other), INTRO)
