## ACT 2, THE HUSH: THE BELLS, the event of floors 11 to 15 (game/bells.ts BELLS_TUNE, makeBells, chipAt, gapAt, sizeAt, riseSpot;
## game.ts bellsMade, bellsStruck, bellsStart, bellRung, bellTough, bellsWon, bellsLost, updateBells; render/bells.ts the Hush over
## its ground and the arrows to the bells; ui/hud.ts drawBellsClock, bellsOnMap), as the game has it. His design, 18 Oct 2026:
## "you activate the hush somehow, then there are 4-7 bells that spawn around the map, you have a limited time to run around and
## activate those bells. Enemies constantly spawn in the hush, ramping up difficulty. They drop loot, but if you get all the bells
## before the time runs out you get a big loot explosion at the end."
##   ASLEEP: the Muffled Bell, off the main way, gagged by the Silent Order; a blow of his at it (any move's, within its reach and
##     0.55 more) starts it: the gag torn off, the Hush pours out of it over its fixed ground (a circle of the plan's), every bell
##     wakes, and the clock begins, 15 s a bell.
##   ON: a blow at a bell awake rings it: it knocks back what is near it (3.5 tiles, shoved 2.2 out, staggered a moment), chips the
##     Hush back round it (0.42 of its radius, at least 6 tiles), and calls the tough one (the k-th bell's, as the game makes it:
##     a yellow pack's leader of the floor's guard kind, tougher for each bell before it). All the while the Hush raises the
##     floor's own kinds round him in it, more and more often and more at once the longer it lasts (16 of its own at most).
##   WON, every bell rung in time: every bell peals at once, the Hush shatters (what it raised falls with it), and the big loot
##     explosion bursts out of the bell he rang last: runedust, gear (one a bell, the first two of the best), gold, a word at a
##     chance; the first time, THE CLAPPER (act2/quest1115.gd).
##   LOST, the clock run out: the Hush lifts, no explosion; what fell is kept, those still up fight on.
##   Four seconds after it ends the bells ring out and hang still.
##   SEEN: the bells by their states (the look's states `bell<k>`, `muffled`: tools/godot_rec/page.js); the Hush, a grey veil over
##   its ground thickening into a wall of mist at its edge, breathing, over what stands and under the dark; arrows at the screen's
##   edge to the bells still to ring, in the friend's cyan; the clock across the top (hud.gd). (On the maps from the toll or the first sight of it: plain_map.gd.)
##   PLAIN TO WHO NEVER HEARD OF A HUSH, AND FOUND. His words, 28 Dec 2026, of level 11: “Also there went a muffled bell encounter that I saw in the level”. The bells were there,
##     always; but the Muffled Bell hangs 12 to 47 tiles off the way to the boss on floors 11 to 15, and who walks that way never saw one. So he HEARS it (`_toll`): as he passes
##     where his way comes nearest to it, it tolls, a line says what to do, the arrow points to it for a while and it stands on both maps (plain_map.gd). Its label says what is
##     to be done, by when, and what is won; the lines name who comes, what to strike, how long there is, and how it ended.
extends Node

const Iso := preload("res://scripts/iso.gd")
const FloorMap := preload("res://scripts/floor_map.gd")

const MSG_OMEN := Color("#ffc24a")
const MSG_WORD := Color("#7af8f0")
const MSG_GOOD := Color("#8af078")
const MSG_FOE := Color("#ff8a3a")
## (render/bells.ts: the Hush's picture, SC pixels a tile; its fog's colour and strength)
const SC := 2
const FOG := {"r": 176, "g": 172, "b": 190, "body": 0.42, "wall": 1.0, "alpha": 0.36}
const ARROW := {"fill": Color("#22d0e0"), "hi": Color("#b8fff8"), "ink": Color("#0c1018"), "inset": 14.0}

var main
var D := {}
var U := {}
## (game/bells.ts BellsState)
var phase := ""
var t := 0.0
var limit := 0.0
var rung: Array = []
var states: Array = []
var muffled := 0
var mask := PackedByteArray()
var first := 0
var left := 0
var version := 0
var next := 1.5
var risen := 0
var ids: Array = []
var since := 0.0
var _clock := 0.0
var _shown: Dictionary = {}
var _fog: Sprite2D
var _fog_v := -1
var _arrows: Node2D
## THE MUFFLED BELL MADE EASIER TO SEE (render/bell_mark.ts, BELL_MARK, on at his word of 21 Nov 2026: “Make sure it's easier to
## see the starting bell.  Have a label above it”): while it is gagged, rings of the friend's cyan going out over the floor round it
## (with the floor's flats), its name and STRIKE TO BEGIN over it (over everything), its own light.
var _rings: Node2D
var _tag: Node2D
## (ENDLESS ANY LEVEL: a plan made for a floor that has no Bells of its own, act2/bells_any.gd: its pieces, by name; {} on the city's
## floors, where the look shows them)
var _pieces := {}
var _lift := 0.0
## (HEARD: whether, and since when, seconds; how much further than the nearest of his way he may be, tiles; how long the arrow points to it, how often it tolls)
var told := false
var _told_t := 0.0
var _way_off := -1.0
const HEAR := 3.0
const POINTS := 14.0
const TOLLS := 4.5
const MARK := {"on": true, "ring": true, "hint": true, "light": true}
const MARK_CYAN := Color("#22d0e0")
const MARK_HI := Color("#b8fff8")
const MARK_RING := {"secs": 1.8, "n": 2, "r0": 0.55, "r1": 1.9, "foot": 0.75}
## (how high each floor's Muffled Bell's picture stands over its foot, game pixels: the art's own, tools: its sprite's `ay`)
const MARK_LIFT := {11: 93.0, 12: 98.0, 13: 100.0, 14: 100.0, 15: 105.0}


## THE FLOOR COME INTO (game.ts bellsMade): its Bells asleep, where its map-maker and dresser laid them; none: no Bells here.
func enter(where: String) -> void:
	phase = ""
	_shown = {}
	_fog = null
	_fog_v = -1
	ids = []
	if _arrows != null and is_instance_valid(_arrows):
		_arrows.queue_free()
	_arrows = null
	for n in [_rings, _tag]:
		if n != null and is_instance_valid(n):
			n.queue_free()
	_rings = null
	_tag = null
	if main.is_home(where) or main._monsters == null or main._monsters.bells.is_empty():
		return
	D = main._monsters.bells
	U = D["tune"]
	told = false
	_told_t = 0.0
	_way_off = -1.0
	var plan: Dictionary = D["plan"]
	var M = main.map
	mask = PackedByteArray()
	mask.resize(M.w * M.h)
	first = 0
	var hx: float = plan["hush"]["x"]
	var hy: float = plan["hush"]["y"]
	var hr: float = plan["hush"]["r"]
	var r := ceili(hr) + 1
	for ty in range(maxi(0, floori(hy - r)), mini(M.h - 1, floori(hy + r)) + 1):
		for tx in range(maxi(0, floori(hx - r)), mini(M.w - 1, floori(hx + r)) + 1):
			var i: int = ty * M.w + tx
			if M.tiles[i] != FloorMap.FLOOR or Vector2(tx + 0.5 - hx, ty + 0.5 - hy).length() > hr:
				continue
			mask[i] = 1
			first += 1
	left = first
	version = 0
	phase = "asleep"
	t = 0.0
	limit = float(D["limit"])
	rung = []
	states = []
	for b in plan["bells"]:
		# (a bell stands, whatever low thing the ground's own painting has under it: a shot is stopped by it, and rings it: floor_map.gd `low`)
		M.stands(Vector2(b["x"], b["y"]))
		rung.append(false)
		states.append(0)
	M.stands(Vector2(plan["muffled"]["x"], plan["muffled"]["y"]))
	muffled = 0
	next = 1.5
	risen = 0
	since = 0.0
	# (the Hush over its ground: over what stands, under the dark)
	_fog = Sprite2D.new()
	_fog.centered = false
	_fog.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	_fog.z_index = 47
	_fog.visible = false
	var o := Iso.to_screen(0.0, 0.0)
	_fog.transform = Transform2D(Vector2(Iso.HW / SC, Iso.HH / SC), Vector2(-Iso.HW / SC, Iso.HH / SC), o)
	main._place.add_child(_fog)
	_arrows = _Arrows.new()
	_arrows.b = self
	var layer := CanvasLayer.new()
	layer.layer = 9
	layer.add_child(_arrows)
	main._place.add_child(layer)
	if MARK["on"]:
		_rings = _Rings.new()
		_rings.b = self
		var host = main.look.flat_layer if main.look != null and main.look.flat_layer != null else main._place
		host.add_child(_rings)
		_tag = _Tag.new()
		_tag.b = self
		_tag.z_index = 46
		main._place.add_child(_tag)
	main.hero.bells = self
	_pieces = {}
	if bool(D.get("made", false)):
		_pieces = preload("res://scripts/act2/bells_any.gd").stand(main, D)
		_lift = preload("res://scripts/act2/bells_any.gd").lift()
	_show_bells()


func on() -> bool:
	return phase != ""


func bells_n() -> int:
	return rung.size()


func rung_n() -> int:
	var k := 0
	for r in rung:
		if r:
			k += 1
	return k


## Is world (x, y) in the Hush now?
func in_hush(x: float, y: float) -> bool:
	if phase != "on":
		return false
	var M = main.map
	var tx := floori(x)
	var ty := floori(y)
	return tx >= 0 and ty >= 0 and tx < M.w and ty < M.h and mask[ty * M.w + tx] == 1


# --- his blows (game.ts bellsStruck, from breakProps: hero.gd _break_props) ---

## A blow of his at `at`, `rad` its reach: struck, the Muffled Bell starts the Hush; a bell awake rings.
func struck(at: Vector2, rad: float) -> void:
	if phase != "asleep" and phase != "on":
		return
	var plan: Dictionary = D["plan"]
	var reach := rad + float(U["strike"])
	if phase == "asleep":
		if Vector2(plan["muffled"]["x"], plan["muffled"]["y"]).distance_to(at) <= reach:
			start()
		return
	for i in rung.size():
		var b: Dictionary = plan["bells"][i]
		if not rung[i] and Vector2(b["x"], b["y"]).distance_to(at) <= reach:
			ring(i)


## (game.ts bellsStart) The Muffled Bell struck: its gag torn off, the Hush pours out of it, and every bell wakes. The clock begins.
func start() -> void:
	if phase != "asleep":
		return
	phase = "on"
	t = 0.0
	next = 1.5
	muffled = 1
	for i in states.size():
		states[i] = 1
	var m: Dictionary = D["plan"]["muffled"]
	var n := rung.size()
	main.fx.event({"t": "bells", "what": "start", "x": m["x"], "y": m["y"], "n": n})
	main.sfx.play("boss_roar", linear_to_db(0.5))
	main.sfx.play("bell_muffled")
	main.loot.msgs = main.loot.msgs.filter(func(q): return not str(q["text"]).contains("MUFFLED BELL"))
	main.loot.say("Strike all %d bells within %d seconds! %s rise out of the grey mist." % [n, roundi(limit), _who()], MSG_OMEN)
	_show_bells()


## (game.ts bellRung) Bell `i` rung: it knocks back what is near it, chips the Hush back round it, and the tough one comes at it (or,
## the last, the Hush shatters).
func ring(i: int) -> void:
	if phase != "on" or rung[i]:
		return
	rung[i] = true
	states[i] = 2
	var b: Dictionary = D["plan"]["bells"][i]
	var at := Vector2(b["x"], b["y"])
	var k := rung_n()
	var n := rung.size()
	for m in main._monsters.list:
		# (a chained rare held by his stakes is not shoved off them: chained_rare.gd)
		if not is_instance_valid(m) or m.dead or m.boss or int(m.get("chained")) != 0:
			continue
		var d: Vector2 = m.world - at
		if d.length() > float(U["knockR"]):
			continue
		var u: Vector2 = d.normalized() if d.length() > 0.01 else Vector2(1, 0)
		main.hero.melds._slide(m, u * float(U["knock"]), 6)
		m.stagger_t = maxf(m.stagger_t, 0.45)
	_chip(at)
	main.fx.event({"t": "bells", "what": "ring", "x": at.x, "y": at.y, "k": k, "n": n})
	main.sfx.play("bell_ring", linear_to_db(0.9))
	_show_bells()
	if k >= n:
		_won(at)
		return
	var lead: Array = D["tough"][k - 1] if k - 1 < (D["tough"] as Array).size() else []
	main.loot.say("Bell %d of %d rung.%s" % [k, n, " A %s attacks!" % lead[0]["name"] if not lead.is_empty() and str(lead[0].get("name", "")) != "" else ""], MSG_WORD)
	_tough(at, k)


## (game/bells.ts chipAt) A bell rung chips the Hush back round it: a share of its radius, at least a few tiles.
func _chip(at: Vector2) -> void:
	var M = main.map
	var r := maxf(float(U["chipMin"]), float(D["plan"]["hush"]["r"]) * float(U["chip"]))
	for ty in range(maxi(0, floori(at.y - r)), mini(M.h - 1, floori(at.y + r)) + 1):
		for tx in range(maxi(0, floori(at.x - r)), mini(M.w - 1, floori(at.x + r)) + 1):
			var i: int = ty * M.w + tx
			if mask[i] == 1 and Vector2(tx + 0.5 - at.x, ty + 0.5 - at.y).length() <= r:
				mask[i] = 0
				left -= 1
	version += 1


## (game.ts bellTough) The tough one the k-th bell's ringing calls, as the game makes it on this floor (with what comes with it),
## beside the bell.
func _tough(at: Vector2, k: int) -> void:
	var list: Array = D["tough"]
	if k - 1 >= list.size():
		return
	# (THE DOOR WORDS: Toll burned in, the tough ones twice over, the second beside the first: door_words.gd)
	var DW := preload("res://scripts/door_words.gd")
	var reps: int = DW.MORE if DW.burned(main, "toll") > 0 else 1
	# (DOOR_ROLL, words.gd: two at each bell that calls one, and a third at as many of them as the roll's share over 100 says, rounded,
	# the last bells he rings first)
	if reps > 1:
		reps = DW.toll_reps(main, k, mini(list.size(), rung.size() - 1))
	for rep in reps:
		_tough_one(at + Vector2(1.5 * rep, 0.0), k)


func _tough_one(at: Vector2, k: int) -> void:
	var list: Array = D["tough"]
	# (the leader first, and what comes with it where the game put it beside him: the Hushed Watch's sergeant his brace of hounds)
	var spot: Vector2 = main.loot.floor_near(at + Vector2(0, 1))
	for d in list[k - 1]:
		var p: Vector2 = spot if d == list[k - 1][0] else main.loot.floor_near(spot + Vector2(float(d.get("dx", 0.0)), float(d.get("dy", 0.0))))
		var m = main._monsters.call_up_as(d, p, 8900 + k, main.hero.world - p)
		if m == null:
			continue
		# (ARRIVALS: up out of a rift in the floor)
		main._monsters.arrive(m)
		ids.append(m)
		main.fx.event({"t": "bells", "what": "rise", "x": m.world.x, "y": m.world.y})


## (game.ts bellsWon) All rung in time: every bell peals at once, the Hush shatters (what it raised falls), and the big loot
## explosion bursts out of `last`, the bell he rang last.
func _won(last: Vector2) -> void:
	phase = "won"
	since = 0.0
	for i in states.size():
		states[i] = 2
	for m in ids:
		# (ARRIVALS: those still coming up out of their rifts go back down them)
		if is_instance_valid(m) and not m.dead and m.state == "rise":
			m.queue_free()
			continue
		if is_instance_valid(m) and not m.dead:
			# (its life and shield and one more, as the game's: what its armour keeps off it, below)
			m.damage(m.life + m.shield + 1.0, "phys", false, false, [], false, false, -1)
			# (one that nothing reaches just now, a pool of ink or one rising: it goes down all the same)
			if is_instance_valid(m) and not m.dead:
				m._die()
	ids = []
	var loot = main.loot
	var at: Vector2 = loot.floor_near(last)
	var n := rung.size()
	# (by the level's depth on an endless level, as game.ts power: by the floor's, Endless 50 of floor 2 paid as floor 2)
	var power := maxi(1, int(main.loot.power()))
	# (runedust: two and one for every two bells, half again as much (LOOT2); gear, one a bell, the first two of the best; gold,
	# by the floor, twice (LOOT2); a word at a chance, the likelier the deeper)
	main.quest610.drop_dust(at, roundi((float(U["dust"]) + floori(n / 2.0)) * 1.5))
	for i in n:
		loot._item(at, 4 if i < 2 else 2)
	loot._gold(at, randi_range(int(U["gold"]), int(U["gold"]) * 2) * power * n * 2)
	if loot.words_fall() and randf() < float(U["word"]) * loot._growth():
		loot._word(at, loot._found())
	# (QUESTS1115: the first time, the clapper falls with it)
	if main.quest1115 != null:
		main.quest1115.bells_won(at)
	main.fx.event({"t": "bells", "what": "won", "x": last.x, "y": last.y, "n": n})
	main.sfx.play("rare")
	loot.say("All %d bells rung in time! %d pieces of gear, gold and runedust burst out of the last bell." % [n, n], MSG_GOOD)
	_show_bells()


## (game.ts bellsLost) The clock run out: the Hush lifts with no explosion; what the enemies dropped is kept, those up fight on.
func _lost() -> void:
	phase = "lost"
	since = 0.0
	for i in states.size():
		if not rung[i]:
			states[i] = 0
	var m: Dictionary = D["plan"]["muffled"]
	main.fx.event({"t": "bells", "what": "lost", "x": m["x"], "y": m["y"]})
	main.loot.say("Time is up: %d of %d bells rung. The bells fall silent and give no reward." % [rung_n(), rung.size()], MSG_FOE)
	_show_bells()


## Who comes out of it, the most of them first: "Hushed, Mute Hounds and Hushed Watchmen".
func _who() -> String:
	var own: Array = (D["own"] as Array).duplicate()
	own.sort_custom(func(a, b): return float(a["weight"]) > float(b["weight"]))
	var out: Array = []
	for o in own.slice(0, 3):
		var s := str((D["rise"].get(o["kind"], {}) as Dictionary).get("name", ""))
		if s != "" and not out.has(_many(s)):
			out.append(_many(s))
	if out.is_empty():
		return "Monsters"
	return out[0] if out.size() == 1 else ", ".join(out.slice(0, -1)) + " and " + out[-1]


static func _many(s: String) -> String:
	if s.contains(" of "):
		return _many(s.get_slice(" of ", 0)) + s.substr(s.find(" of "))
	if s.ends_with("man"):
		return s.trim_suffix("man") + "men"
	if s.ends_with("ed") or s.ends_with("s"):
		return s
	return s.trim_suffix("y") + "ies" if s.ends_with("ly") else s + "s"


## HEARD, once a visit: as he comes by where his way is nearest to it (the crowds' own road, horde.gd), nobody's fight or film going on.
func _toll(dt: float) -> void:
	if told:
		var was := _told_t
		_told_t += dt
		if _told_t < POINTS and floori(was / TOLLS) != floori(_told_t / TOLLS):
			main.sfx.play("bell_muffled", linear_to_db(0.5))
		return
	var h = main.hero
	if h == null or not h.alive or main._going or h.scene_on:
		return
	# (after the level's own name across the screen)
	if main._hud != null and not main._hud.floor_card.is_empty():
		return
	var at := Vector2(D["plan"]["muffled"]["x"], D["plan"]["muffled"]["y"])
	if _way_off < 0.0:
		_way_off = 16.0
		var H = main._monsters.horde
		if H != null and not (H.road as PackedInt32Array).is_empty():
			var w: int = main.map.w
			_way_off = INF
			for i in H.road:
				_way_off = minf(_way_off, Vector2(i % w + 0.5, i / w + 0.5).distance_to(at))
	if h.world.distance_to(at) > _way_off + HEAR and not marked():
		return
	told = true
	main.sfx.play("bell_muffled", linear_to_db(0.7))
	main.loot.say("A MUFFLED BELL tolls. %s the bell for a timed fight: win gear, gold and runedust." % ("Strike" if marked() else "Follow the blue arrow and strike"), MSG_WORD)


# --- each frame (game.ts updateBells) ---

func _process(dt: float) -> void:
	_clock += dt
	if phase == "" or main == null or main.map == null or get_tree().paused:
		return
	if phase == "asleep":
		_toll(dt)
	_step(dt)
	_show_bells()
	_show_fog()
	# (its own light in the dark while it is gagged)
	if MARK["on"] and MARK["light"] and marked() and main.look != null and main.fx != null:
		var m: Dictionary = D["plan"]["muffled"]
		main.look.spot(Vector2(main.fx.gx(m["x"], m["y"]), main.fx.gy(m["x"], m["y"]) - 14.0), 58.0 + sin(_clock * 3.0) * 4.0, 0.85)


## (BELL_MARK) The Muffled Bell is gagged and has been seen: marked.
func marked() -> bool:
	if phase != "asleep" or D.is_empty():
		return false
	var m: Dictionary = D["plan"]["muffled"]
	return main.sight == null or main.sight.seen_at(Vector2(m["x"], m["y"]))


func _step(dt: float) -> void:
	if phase == "won" or phase == "lost":
		var was := since
		since += dt
		# (and a while after, the bells ring out and hang still)
		if was < float(U["ringOut"]) and since >= float(U["ringOut"]):
			for i in states.size():
				if states[i] == 2:
					states[i] = int(D["still"])
			if muffled == 1:
				muffled = int(D["still"])
		return
	if phase != "on" or not main.hero.alive:
		return
	t += dt
	if t >= limit:
		_lost()
		return
	if t < next:
		return
	next = t + maxf(float(U["gapMin"]), float(U["gap0"]) - float(U["gapFall"]) * t)
	ids = ids.filter(func(m): return is_instance_valid(m) and not m.dead)
	var room := int(U["most"]) - ids.size()
	if room <= 0:
		return
	var at = _rise_spot(main.hero.world)
	if at == null:
		return
	var want := mini(room, mini(int(U["sizeMost"]), int(U["size0"]) + floori(t / float(U["sizeEvery"]))))
	var kind := _kind()
	var more := 1.0 + float(U["lifeRamp"]) * t
	var pack := 8000 + (risen % 800)
	for s in _scatter(at, want):
		if not in_hush(s.x, s.y):
			continue
		var m = main._monsters.call_up_as(D["rise"][kind], s, pack, main.hero.world - s)
		if m == null:
			continue
		m.max_life = roundf(m.max_life * more)
		m.life = m.max_life
		# (ARRIVALS: up out of a rift in the Hush's floor)
		main._monsters.arrive(m)
		ids.append(m)
		risen += 1
		main.fx.event({"t": "bells", "what": "rise", "x": s.x, "y": s.y})


## (act2_mobs.ts act2Pack 'normal') The floor's own kind the Hush raises this time, by their weights.
func _kind() -> String:
	var own: Array = D["own"]
	var sum := 0.0
	for o in own:
		sum += float(o["weight"])
	var r: float = (randf() if main.daily == null else main.daily.die("the Hush", risen)) * sum
	for o in own:
		r -= float(o["weight"])
		if r <= 0.0:
			return str(o["kind"])
	return str(own[0]["kind"])


## (game/bells.ts riseSpot) Where the next of the Hush may rise: a tile of it, in reach of him but not on him; null: nowhere.
func _rise_spot(h: Vector2):
	var M = main.map
	for k in 40:
		var a := randf() * TAU
		var d := randf_range(float(U["near"]), float(U["far"]))
		var tx := floori(h.x + cos(a) * d)
		var ty := floori(h.y + sin(a) * d)
		if tx < 1 or ty < 1 or tx >= M.w - 1 or ty >= M.h - 1:
			continue
		var i: int = ty * M.w + tx
		if mask[i] != 1 or M.walk[i] != 1:
			continue
		return Vector2(tx + 0.5, ty + 0.5)
	return null


## (game.ts scatter) `n` tiles of walkable floor round `at`, the first on it.
func _scatter(at: Vector2, n: int) -> Array:
	var M = main.map
	var out: Array = [at]
	var tries := 0
	while out.size() < n and tries < 60:
		tries += 1
		var p := Vector2(floorf(at.x + randf_range(-1.6, 1.6)) + 0.5, floorf(at.y + randf_range(-1.6, 1.6)) + 0.5)
		if not M.walkable(floori(p.x), floori(p.y)) or out.has(p):
			continue
		out.append(p)
	return out


# --- seen ---

## The bells by their states (render/act1_pieces.ts bellFrame): a small bell asleep or hanging still its first frame, awake its
## second, ringing its third and fourth by turns, three a second; the Muffled Bell gagged, torn loose [1, 2, 1, 3] four a second,
## hanging still its second. Each its look's state, its steps as tools/godot_rec/page.js took them.
func _show_bells() -> void:
	var look = main.look
	if look == null and _pieces.is_empty():
		return
	for i in states.size():
		var s: int = states[i]
		var step := 0 if s <= 0 else (1 if s == 1 else (2 + (floori(_clock * 3.0) % 2) if s == 2 else 4))
		_put("bell%d" % i, step, 4)
	var mf: int = 0 if muffled <= 0 else (1 if muffled == 3 else int([1, 2, 1, 3][floori(_clock * 4.0) % 4]))
	_put("muffled", mf, 4)


func _put(name: String, step: int, last: int) -> void:
	if int(_shown.get(name, -1)) == step:
		return
	_shown[name] = step
	# (a bell standing as a piece of its own, bells_any.gd: its picture for the step; a small bell's fifth, hanging still, its first)
	if _pieces.has(name):
		preload("res://scripts/act2/bells_any.gd")._frame(_pieces[name], step if step < 4 else 0)
		return
	if step == 0:
		main.look.clear_variant(name)
	else:
		main.look.show_variant(name, float(step) / float(last))


## THE HUSH OVER ITS GROUND (render/bells.ts fog): its picture made again as a bell chips it; coming in over 0.8 s, breathing, gone
## in a moment as it shatters, lifting slowly as the clock runs out.
func _show_fog() -> void:
	if _fog == null or not is_instance_valid(_fog):
		return
	var k := 0.0
	if phase == "on":
		k = minf(1.0, t / 0.8)
	elif phase == "won":
		k = maxf(0.0, 1.0 - since / 0.6)
	elif phase == "lost":
		k = maxf(0.0, 1.0 - since / 2.5)
	_fog.visible = k > 0.0
	if not _fog.visible:
		return
	if _fog_v != version:
		_fog_v = version
		_fog.texture = _picture()
	_fog.modulate.a = k * (float(FOG["alpha"]) + 0.05 * sin(_clock * 1.3))


func _picture() -> ImageTexture:
	var M = main.map
	var w: int = M.w * SC
	var h: int = M.h * SC
	var a := PackedFloat32Array()
	a.resize(w * h)
	for ty in M.h:
		for tx in M.w:
			if mask[ty * M.w + tx] != 1:
				continue
			for j in SC:
				for i in SC:
					a[(ty * SC + j) * w + tx * SC + i] = 1.0
	a = _blur(_blur(a, w, h, 2), w, h, 2)
	var bytes := PackedByteArray()
	bytes.resize(w * h * 4)
	for p in w * h:
		var v := a[p]
		if v <= 0.003:
			continue
		var al := minf(1.0, float(FOG["body"]) * v + float(FOG["wall"]) * 4.0 * v * (1.0 - v) * 0.6)
		bytes[p * 4] = FOG["r"]
		bytes[p * 4 + 1] = FOG["g"]
		bytes[p * 4 + 2] = FOG["b"]
		bytes[p * 4 + 3] = int(roundf(al * 255.0))
	return ImageTexture.create_from_image(Image.create_from_data(w, h, false, Image.FORMAT_RGBA8, bytes))


static func _blur(src: PackedFloat32Array, w: int, h: int, r: int) -> PackedFloat32Array:
	var tmp := PackedFloat32Array()
	tmp.resize(w * h)
	var out := PackedFloat32Array()
	out.resize(w * h)
	for y in h:
		var s := 0.0
		for x in range(-r, r + 1):
			s += src[y * w + clampi(x, 0, w - 1)]
		for x in w:
			tmp[y * w + x] = s / (2 * r + 1)
			s += src[y * w + mini(w - 1, x + r + 1)] - src[y * w + maxi(0, x - r)]
	for x in w:
		var s := 0.0
		for y in range(-r, r + 1):
			s += tmp[clampi(y, 0, h - 1) * w + x]
		for y in h:
			out[y * w + x] = s / (2 * r + 1)
			s += tmp[mini(h - 1, y + r + 1) * w + x] - tmp[maxi(0, y - r) * w + x]
	return out


## THE BELLS' CLOCK (ui/hud.ts drawBellsClock: hud.gd draws it at `y`, game pixels): while the Hush is on, the bells rung of all
## of them in the friend's cyan and a bar running down with the clock, flashing in its last five seconds; a moment as it ends,
## what came of it. Whether it is drawn.
func clock(hud, W: float, y: float, ink: Color, edge: Color) -> bool:
	if phase == "won" or phase == "lost":
		if since > 3.0:
			return false
		var a := minf(1.0, 3.0 - since)
		hud._text("ALL BELLS RUNG" if phase == "won" else "TIME IS UP", floorf(W / 2.0), y, Color(Color("#b8fff8") if phase == "won" else Color("#b8b4c6"), a), {"align": "center", "shadow": Color(ink, a)})
		return true
	if phase != "on":
		return false
	var cx := floorf(W / 2.0)
	var rest := maxf(0.0, limit - t)
	var secs := ceili(rest)
	hud._text("RING THE BELLS  %d / %d   %d:%02d" % [rung_n(), rung.size(), secs / 60, secs % 60], cx, y, Color("#b8fff8"), {"align": "center", "shadow": ink})
	var bw := minf(150.0, W - 160.0)
	var x := floorf(cx - bw / 2.0)
	hud._rect(x - 1, y + 10, bw + 2, 6, edge)
	hud._rect(x, y + 11, bw, 4, Color("#0c3a48"))
	hud._rect(x, y + 11, roundf(bw * rest / limit), 4, Color("#b8fff8") if rest < 5.0 and floori(_clock * 4.0) % 2 == 0 else Color("#22d0e0"))
	return true


## THE BELLS STILL TO RING, OFF THE SCREEN (render/bells.ts arrows): an arrow at the screen's edge pointing to each, in the friend's
## cyan, blinking and bobbing; clear of the clock at the top and of the moves at the foot.
class _Arrows extends Node2D:
	var b

	func _process(_dt: float) -> void:
		queue_redraw()

	func _draw() -> void:
		var to: Array = []
		if b.phase == "on":
			for i in b.rung.size():
				if not b.rung[i]:
					to.append(b.D["plan"]["bells"][i])
		elif b.phase == "asleep" and b.told and b._told_t < b.POINTS:
			to = [b.D["plan"]["muffled"]]
		if to.is_empty() or b.main.hero == null:
			return
		var size: Vector2 = get_viewport().get_visible_rect().size
		var W := size.x / 2.0
		var H := size.y / 2.0
		draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
		var x0: float = b.ARROW["inset"]
		var x1: float = W - b.ARROW["inset"]
		var y0 := 36.0
		var y1 := H - 48.0
		var cx := W / 2.0
		var cy := (y0 + y1) / 2.0
		var bob := sin(b._clock * 6.0) * 1.5
		var cam: Transform2D = get_viewport().get_canvas_transform()
		for bl: Dictionary in to:
			var sp: Vector2 = (cam * Iso.to_screen(float(bl["x"]), float(bl["y"]))) / 2.0 - Vector2(0, 14)
			if sp.x >= x0 and sp.x <= x1 and sp.y >= y0 - 20.0 and sp.y <= H - 8.0:
				continue
			var dx := sp.x - cx
			var dy := sp.y - cy
			var kx := (x1 - cx) / dx if dx > 0.0 else ((x0 - cx) / dx if dx < 0.0 else INF)
			var ky := (y1 - cy) / dy if dy > 0.0 else ((y0 - cy) / dy if dy < 0.0 else INF)
			var s := minf(kx, ky)
			var ang := atan2(dy, dx)
			var at := Vector2(roundf(cx + dx * s + cos(ang) * bob), roundf(cy + dy * s + sin(ang) * bob))
			_tri(at, ang, 8.0, b.ARROW["ink"])
			_tri(at, ang, 6.0, b.ARROW["fill"] if floori(b._clock * 3.0) % 2 == 0 else b.ARROW["hi"])
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	func _tri(at: Vector2, ang: float, r: float, c: Color) -> void:
		# (the arrowhead, notched at its back: two triangles, tip to notch, so that no turn of it is a shape the triangulator refuses)
		var tip := at + Vector2(r, 0).rotated(ang)
		var notch := at + Vector2(-r * 0.4, 0).rotated(ang)
		draw_colored_polygon(PackedVector2Array([tip, at + Vector2(-r * 0.75, -r * 0.7).rotated(ang), notch]), c)
		draw_colored_polygon(PackedVector2Array([tip, notch, at + Vector2(-r * 0.75, r * 0.7).rotated(ang)]), c)


## (BELL_MARK) The rings going out over the floor round the Muffled Bell while it is gagged, and the steady one at its foot.
class _Rings extends Node2D:
	var b

	func _process(_dt: float) -> void:
		queue_redraw()

	## (PAINTED ANEW, things_anew.gd THINGS_ANEW) The beat runs outward through the joints of the paving, in the friend's cyan, broken where a stone lies, and the
	## dust jumps out of them where it passes. `r` tiles from the bell, `a` how strong.
	func _joints(c: Vector2, r: float, a: float) -> void:
		var m: Dictionary = b.D["plan"]["muffled"]
		var at := Vector2(float(m["x"]), float(m["y"]))
		var wide := 0.34
		var seen := func(p: Vector2) -> Vector2: return c + Vector2((p.x - p.y) * 32.0, (p.x + p.y) * 16.0)
		var far := ceili((r + wide) * 2.0) + 1
		var o := Vector2(floorf(at.x * 2.0), floorf(at.y * 2.0)) / 2.0 - at
		for i in range(-far, far + 1):
			for j in range(-far, far + 1):
				var p := o + Vector2(i, j) * 0.5
				for d: Vector2 in [Vector2(0.5, 0), Vector2(0, 0.5)]:
					for h in 2:
						var p0 := p + d * (0.5 * h)
						var p1 := p0 + d * 0.5
						var off := absf((p0 + p1).length() * 0.5 - r)
						if off > wide:
							continue
						var k := 1.0 - off / wide
						var s0: Vector2 = seen.call(p0)
						var s1: Vector2 = seen.call(p1)
						draw_line(s0 + Vector2(0, 2), s1 + Vector2(0, 2), Color(0.02, 0.1, 0.2, a * 0.7 * k), 4.0)
						draw_line(s0, s1, Color(b.MARK_CYAN, a * minf(1.0, 0.45 + k)), 6.0 if k > 0.5 else 3.0)
						if k > 0.45:
							draw_line(s0, s1, Color(b.MARK_HI, a), 2.0)
							var one := fposmod(sin(float(i) * 12.9898 + float(j) * 78.233 + float(h) * 3.1) * 43758.5453, 1.0)
							if one > 0.5:
								draw_rect(Rect2((s0 - Vector2(0, 5.0 + 15.0 * one * k)).snapped(Vector2(2, 2)), Vector2(4, 2)), Color(0.94, 0.88, 0.74, a))

	func _ring(c: Vector2, r: float, col: Color, a: float) -> void:
		if a <= 0.01:
			return
		if preload("res://scripts/things_anew.gd").THINGS_ANEW:
			_joints(c, r, a)
			return
		var n := 48
		var pts := PackedVector2Array()
		for i in n + 1:
			var t := float(i) / n * TAU
			pts.append(c + Vector2(cos(t) * maxf(1.0, r * 22.6), sin(t) * maxf(1.0, r * 11.3)) * 2.0)
		draw_polyline(pts, Color(col, a), 4.0)

	## Where its rings are drawn round, in the layer's own pixels (picture pixels: two to a game pixel), the bell's foot on the ground
	## as the ground lifts it. (It was its game pixels, so the rings stood at half the bell's place: on level 11 on a roof by the
	## start, his “Bella are spawning in the walls?”, 17 Dec 2026.)
	func centre() -> Vector2:
		var m: Dictionary = b.D["plan"]["muffled"]
		return Vector2(roundf(b.main.fx.gx(m["x"], m["y"])), roundf(b.main.fx.gy(m["x"], m["y"]))) * 2.0

	func _draw() -> void:
		if not b.MARK["ring"] or not b.marked():
			return
		var c := centre()
		var R: Dictionary = b.MARK_RING
		_ring(c, R["foot"], b.MARK_CYAN, 0.55 + 0.15 * sin(b._clock * 3.0))
		for k in int(R["n"]):
			var u := fposmod(b._clock / float(R["secs"]) + float(k) / float(R["n"]), 1.0)
			var r: float = float(R["r0"]) + (float(R["r1"]) - float(R["r0"])) * (1.0 - (1.0 - u) * (1.0 - u))
			_ring(c, r, b.MARK_HI if u < 0.25 else b.MARK_CYAN, 0.85 * (1.0 - u))


## (BELL_MARK) Its name over it and what it is for, as the town's services' names and the exits' are drawn: the small letters on a
## dark strip; white and pale cyan when he is near.
class _Tag extends Node2D:
	const PF := preload("res://scripts/pixel_font.gd")
	var b

	func _process(_dt: float) -> void:
		queue_redraw()

	func _line(text: String, x: float, y: float, col: Color) -> void:
		var w := PF.width(text, "small") + 4.0
		var left := roundf(x - w / 2.0)
		draw_rect(Rect2(left, roundf(y) - 1.0, w, 7.0), Color(Color("#07050a"), 0.78))
		PF.draw(self, text, left + 2.0, roundf(y), col, {"font": "small"})

	func _draw() -> void:
		if not b.marked():
			return
		var m: Dictionary = b.D["plan"]["muffled"]
		var lift: float = b._lift if not b._pieces.is_empty() else float(b.MARK_LIFT.get(int(b.main.map.depth), 96.0))
		var x: float = b.main.fx.gx(m["x"], m["y"])
		var y: float = b.main.fx.gy(m["x"], m["y"]) - lift - 14.0
		var h = b.main.hero
		var near: bool = h != null and h.world.distance_to(Vector2(m["x"], m["y"])) < 3.0
		draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
		_line("MUFFLED BELL", x, y - 8.0, Color.WHITE if near else b.MARK_CYAN)
		if b.MARK["hint"]:
			var c: Color = b.MARK_HI if near else Color("#c8c4d8")
			_line("STRIKE TO BEGIN: RING %d BELLS IN %d SECONDS" % [b.rung.size(), roundi(b.limit)], x, y, c)
			_line("WIN %d PIECES OF GEAR, GOLD, RUNEDUST" % b.rung.size(), x, y + 8.0, c)
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
