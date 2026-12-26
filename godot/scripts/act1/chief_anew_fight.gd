## THE TROLL CHIEFTAIN'S FIGHT, NEW (CHIEF_ANEW, chief_anew.gd; off): warchief.gd hands his acts here while the switch is on. As it was
## drawn: docs/audit/2026-12-23/chieftain-anew/his_fight_drawn.png. His end: chief_anew_end.gd.
##   THE SWIPE, his plain blow, about half of all he does: the tree flat across, right to left or back; whoever is before him within its length as it passes is
##     struck. Behind him, or gone round with it, nobody. Nothing hits the ground.
##   A GREAT MOVE between swipes, none twice within 14 s:
##   THE SOMERSAULT SLAM and THE RUSH as they were, quicker to come (warchief.gd acting); the slam strikes too whoever is where he comes down.
##   THE HILL: he draws head, arms and legs in (that is the warning) and rolls at the hero, faster as he goes. What stands on the clearing's floor goes down
##     under him and stays down. Into what does not give (the great stone, the wood's edge, the river's bank, a thrown tree): he sits dazed 2 s.
##   THE UPROOTING: to the wood's edge, where he is seen; his own tree driven in; another torn out and thrown at the hero, ahead of him if he runs; it
##     rolls on a little to the side he went, and lies there and bars the way till the fight is over, or till he himself comes down on it. What stands between (the
##     palisade, a hide) takes it once.
##   THE MEAL, once, at half his life: he goes to his fire and eats, three bites, each giving him 4% of his life; two blows on the side of the hand that holds it,
##     or one great one, and it is out of his hand. Then THE FURY: up, a roar, and once, blind and straight; dazed too, if he meets what does not give.
##   HIS TURF: most of a blow is lost in it (a sheaf of it flies, a small dull number) but while he stands open, his pale hide bare and lit (`how_open`): then it
##     lands whole. His life is what it was.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Marks := preload("res://scripts/act1/chief_anew_marks.gd")
const Chained := preload("res://scripts/chained.gd")
const Anew := preload("res://scripts/chief_anew.gd")
const Ground := preload("res://scripts/act1/chief_jungle_ground.gd")

const ACTS := [
	{"id": "warchief:swipe", "clip": "attack", "long": 1.0, "hit": 0.5, "dmg": 0.5, "cooldown": 0.0, "first": 0.4, "after": 0.3, "near": 0.0, "far": 3.7},
	{"id": "warchief:slam", "clip": "slam", "long": 2.2, "hit": 1.02, "dmg": 1.2, "cooldown": 14.0, "first": 0.0, "after": 0.3, "near": 1.2, "far": 7.0},
	{"id": "warchief:rush", "clip": "rush", "long": 2.3, "hit": 1.45, "dmg": 1.6, "cooldown": 14.0, "first": 0.0, "after": 0.3, "near": 0.0, "far": 7.0},
	{"id": "warchief:hill", "clip": "hill", "long": 30.0, "hit": 0.72, "dmg": 1.0, "cooldown": 14.0, "first": 0.0, "after": 0.3, "near": 0.0, "far": 9.0},
	{"id": "warchief:uproot", "clip": "walk", "long": 30.0, "hit": 30.0, "dmg": 1.0, "cooldown": 14.0, "first": 0.0, "after": 0.3, "near": 0.0, "far": 11.0},
	{"id": "warchief:meal", "clip": "walk", "long": 30.0, "hit": 30.0, "dmg": 0.0, "cooldown": 999.0, "first": 0.0, "after": 0.0, "near": 0.0, "far": 99.0, "forced": true},
	{"id": "warchief:fury", "clip": "fury", "long": 30.0, "hit": 0.55, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 0.4, "near": 0.0, "far": 99.0, "forced": true},
]
## (in this order, the one that waited longest first; one he has no room for is passed over)
const GREAT := ["warchief:slam", "warchief:uproot", "warchief:hill", "warchief:rush"]
const WAIT := 14.0
const GREAT_RATE := 1.25
## (his painter's moments: src/art/chief_anew_moves.ts UP, MEAL, FURY, DAZED)
const SWIPE := {"from": 0.42, "to": 0.66, "r": 4.0, "mult": 0.42, "knock": 1.2}
const HILL := {"in": 0.72, "out": 0.6, "v0": 4.5, "acc": 12.0, "v": 10.0, "far": 10.0, "body": 1.35, "front": 1.05, "turn": 9.85, "room": 4.2, "mult": 0.62, "knock": 3.0}
const HILL_BEND := 0.9
## (so far he has rolled before a thing of wood stops him; and so far from his fire he comes, and no further: out of his clearing he does not go)
const STOPS := 0.8
const CLEARING := 9.4
const DAZED := {"long": 2.6}
const UP := {"plant": 0.4, "out": 1.3, "thrown": 2.16, "takes": 2.92, "long": 3.3, "flies": 0.42, "half": 2.3, "wide": 1.0, "rolls": 0.5, "most": 3, "mult": 0.6}
const MEAL := {"sits": 0.5, "bite": 1.2, "bites": 3, "flung": 1.5, "share": 0.04, "great": 0.03}
## (out of his hand, how far it goes, to his left and toward us)
const FLUNG := Vector2(2.9, -1.5)
const FURY := {"up": 0.55, "run": 0.5, "v": 9.0, "far": 11.0, "mult": 0.62, "knock": 3.0}
## HE IS A HILL: a blow on him goes for the most part into his turf (leaves fly), so much of it goes through; drawn in, hardly any. Whole it lands while he is
## open: dazed; stuck after his somersault; reared up after his rush; at his meal; and after a swipe, for a moment, from the side the tree came from.
const TURF := {"through": 0.22, "hill": 0.1, "swipe": 0.8}
const HERO_R := 0.3
## SPENT, in his hall (jungle/troll_city.gd): after a tree thrown, and after a roll, a rush or his fury that found nobody, he stands so long and gets his breath, turned to the hero,
## his turf fallen open: face, arms and belly bare; a blow on him lands whole. And he never walks after anyone longer than about WALKS: then he takes the first of his great moves
## that he has room for, rested or not.
const SPENT := 1.8
const WALKS := 2.3

## HIS SOUNDS, his own pieces (assets/sound/chief_*), each at the level it was made at and at its own pitch: [the piece, how loud beside that (dB)]. One act, one
## sound (docs/audit/2026-12-23/chieftain-anew/SOUNDS.md).
const SOUNDS := {
	"chief_swipe": ["chief_swipe", 0.0], "chief_slam": ["chief_slam", 0.0], "chief_rush": ["chief_rush", 0.0], "chief_curls": ["chief_curls", 0.0],
	"chief_rolls": ["chief_rolls", 0.0], "chief_crash": ["chief_crash", 0.0], "chief_wood_breaks": ["chief_wood_breaks", 0.0], "chief_plants": ["chief_plants", 0.0],
	"chief_uproots": ["chief_uproots", 0.0], "chief_throws": ["chief_throws", 0.0], "chief_tree_lands": ["chief_tree_lands", 0.0], "chief_bites": ["chief_bites", 0.0],
	"chief_meat_gone": ["chief_meat_gone", 0.0], "chief_roars": ["chief_roars", 0.0], "chief_furrow": ["chief_furrow", 0.0],
	"chief_haunch_1": ["chief_meat_gone", -6.0], "chief_haunch_2": ["chief_meat_gone", -12.0], "chief_turf": ["chief_turf", 0.0],
	"chief_bare": ["chief_bare", 0.0], "chief_gives": ["chief_gives", 0.0], "chief_tree_rolls": ["chief_tree_rolls", 0.0],
	"chief_end_first": ["chief_end_first", 0.0], "chief_end_second": ["chief_end_second", 0.0], "chief_end_pine": ["chief_end_pine", 0.0], "chief_end_sits": ["chief_end_sits", 0.0],
	"chief_end_breath": ["chief_end_breath", 0.0], "chief_end_settles": ["chief_end_settles", 0.0],
}
## IN HIS JUNGLE (jungle/troll_city.gd) other things sound: what is heard there in place of a sound of the pine camp's ([]: nothing, the piece beside it has it in it), and what is heard there
## only. Its pieces throw dice of their own (sfx.gd own_dice), and where an old one is left out the game's dice fall all the same: a fight goes the same way with the one or the other.
const HALL := {
	"chief_gives": [], "chief_uproots": [], "chief_tree_lands": ["chiefj_lands", 0.0], "chief_tree_rolls": [], "chief_end_pine": [], "chief_haunch_1": [], "chiefj_bone": ["chiefj_bone", 0.0],
	"chiefj_grass": ["chiefj_grass", 0.0], "chiefj_tear": ["chiefj_tear", 0.0], "chiefj_uproot": ["chiefj_uproot", 0.0], "chiefj_trunk": ["chiefj_trunk", 0.0], "chiefj_bamboo": ["chiefj_bamboo", 0.0],
	"chiefj_stone": ["chiefj_stone", 0.0], "chiefj_end_tree": ["chiefj_end_tree", 0.0], "chiefj_skulls": ["chiefj_skulls", 0.0], "chiefj_breath": ["chiefj_breath", 0.0],
}
## (in these two pieces: so long after it begins the tree is out; the tree he holds himself by breaks)
const OUT_IN := 0.42
const BREAKS_IN := 1.26
static var _dice := RandomNumberGenerator.new()
## (in the piece of the uprooting the earth lets go this long after it begins)
const LETS_GO := 1.06
static var _things := {}
static var _sheet: Texture2D = null
## (the trolls' city, jungle/troll_city.gd: its trees in place of the pines; what is not in these is in the common ones)
static var _jungle_things := {}
static var _jungle_sheet: Texture2D = null
static var in_jungle := false

var m
var W
## (what the act he makes keeps: `ph` its part, `t` seconds into it)
var s := {"ph": "", "t": 0.0, "hit": false, "last": 0.0}
var since := 0
var order: Array = GREAT.duplicate()
var _open_t := 0.0
var _open_way := 1.0
var _bare_t := 0.0
var _leaf_t := 0.0
var _furrow_t := 0.0
var _walk_t := 0.0
var voice_t := 0.0
## (how the last blow on him went: "turf" lost in it, "open" whole; and how long ago the last whole one was)
var took := ""
var winced := 9.0
var _still_t := 0.0
var _still_at := Vector2.INF
var _hunt: Array = []
var _runs_at := Vector2.ZERO
var _was_at := Vector2.INF
var _tree_t := 0.0
var _tree_q := {}
var fed := false
var furious := false
var other := false
var swipes := 0
var felled := 0
## What stands in his camp: [{node, kind, at, tiles}], kind "wood" (goes down), "stone" (does not); the wood's edge: [{node, at}]; his fire.
var pieces: Array = []
var edge: Array = []
var fire = null
## Thrown trees that lie: [{node, at, tiles}]; the one in the air.
const LIES := 4.0
var lying: Array = []
var flying := {}
var rolling := {}
var ground: Node2D = null
var over: Node2D = null
var scars: Array = []
var bursts: Array = []
var own_tree: Sprite2D = null


## (`as_`: in his jungle this one of the hall's in its place)
static func say(on, name: String, as_ := "") -> void:
	var sfx = on.mgr.sfx
	sfx.last_player = null
	if in_jungle and (as_ != "" or HALL.has(name)):
		var old: String = SOUNDS[name][0] if SOUNDS.has(name) else ""
		if old != "" and sfx._clock - float(sfx._same_last.get(old, -1e9)) >= sfx.SAME_GAP:
			sfx._same_last[old] = sfx._clock
			[0].pick_random()
			randf_range(-1.0, 1.0)
		var h: Array = HALL[as_ if as_ != "" else name]
		if not h.is_empty():
			sfx.own_dice = _dice
			sfx.play(h[0], h[1])
			sfx.own_dice = null
		return
	if not SOUNDS.has(name):
		return
	var q: Array = SOUNDS[name]
	sfx.play(q[0], q[1])


static func thing(name: String) -> Sprite2D:
	if in_jungle and (name.begins_with("fly") or name.begins_with("lie")) and not name.begins_with("fly_"):
		return tree_of(name)
	if _things.is_empty():
		_things = JSON.parse_string(preload("res://scripts/ink.gd").words("res://assets/monsters/chief_anew_things.json"))
		_sheet = load("res://assets/monsters/chief_anew_things.png")
	var n := Sprite2D.new()
	n.texture = _sheet
	n.region_enabled = true
	n.centered = false
	n.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	turn_to(n, name)
	return n


## A tree of the trolls' city by itself (chief_jungle_things.json: `tree0`, `fly0`, `lie0`).
static func tree_of(name: String) -> Sprite2D:
	if _jungle_things.is_empty():
		_jungle_things = JSON.parse_string(preload("res://scripts/ink.gd").words("res://assets/monsters/chief_jungle_things.json"))
		_jungle_sheet = load("res://assets/monsters/chief_jungle_things.png")
	var n := Sprite2D.new()
	n.texture = _jungle_sheet
	n.region_enabled = true
	n.centered = false
	n.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	turn_to(n, name)
	return n


static func turn_to(n: Sprite2D, name: String) -> void:
	var q: Array = _jungle_things[name] if n.texture == _jungle_sheet and _jungle_sheet != null else _things[name]
	n.region_rect = Rect2(q[0], q[1], q[2], q[3])
	n.offset = -Vector2(q[4], q[5])


## His rolling is cut off by what he meets: it goes down under the crash in 0.08 s.
func _hush_roll() -> void:
	var p = s.get("rolls")
	if p == null or not is_instance_valid(p) or not p.playing or p.stream == null or not str(p.stream.resource_path).contains("chief_rolls"):
		return
	var tw: Tween = p.create_tween()
	tw.tween_property(p, "volume_db", -50.0, 0.08)
	tw.tween_callback(p.stop)


## His camp looked over, once, as he first does anything in it.
func _init(boss, rules) -> void:
	m = boss
	W = rules
	var look = m.mgr.perils.look if m.mgr.perils != null else null
	if look == null or look.stands == null:
		return
	in_jungle = look.get("anew") != null and look.anew.has_method("jungle")
	Marks.of_place(look.get("anew") != null and look.anew.has_method("camp_pieces"), in_jungle)
	ground = Painted.new()
	ground.f = self
	ground.low = true
	look.flat_layer.add_child(ground)
	over = Painted.new()
	over.f = self
	over.z_index = 49
	look.stands.add_child(over)
	# (the hero's blows tear the hall's turf; no black cracks in it: fx.gd)
	if in_jungle and m.mgr.fx != null:
		m.mgr.fx.stones = PackedColorArray([Color("#8c583e"), Color("#bc9062"), Color("#6a803a"), Color("#a8b65a"), Color("#5c3230")])
		m.mgr.fx.clean_floor = true
		m.mgr.fx.torn = _nicked
	var map = m.mgr.map
	# (THE PINEWOOD ANEW, pinewood_anew.gd: the place says itself what stands in his camp)
	if look.get("anew") != null and look.anew.has_method("camp_pieces"):
		var c: Dictionary = look.anew.camp_pieces()
		for q in c["pieces"]:
			var w: Vector2 = q["at"]
			pieces.append({"node": q["node"], "kind": "wood", "at": w, "tiles": [floori(w.y) * map.w + floori(w.x)], "wide": q["what"] != "palisade", "place": look.anew, "mover": q["mover"]})
		edge = c["edge"]
		if not c["fire"].is_empty():
			fire = c["fire"]
		return
	for n in look.stands.get_children():
		if not (n is Sprite2D) or n.texture == null or not n.region_enabled:
			continue
		var z: Vector2 = n.region_rect.size
		var at: Vector2 = Iso.to_world(n.position)
		if at.distance_to(m.world) > 14.0:
			continue
		var tx := floori(at.x)
		var ty := floori(at.y)
		if z == Vector2(120, 120):
			fire = {"node": n, "at": at}
		elif z.x >= 164.0 or z == Vector2(90, 190):
			edge.append({"node": n, "at": at})
		elif map.tiles[ty * map.w + tx] == map.FLOOR and map.walk[ty * map.w + tx] == 0:
			pieces.append({"node": n, "kind": "stone" if z == Vector2(150, 170) else "wood", "at": at, "tiles": [ty * map.w + tx], "wide": z.x >= 120.0})


## How open he stands now: ["all"], bare to every blow; ["side"], for a moment after a swipe, on the side the tree came from; ["hill"], drawn in; [""] in his turf.
func how_open() -> String:
	var ph := str(s.get("ph", ""))
	if W.act != null:
		var a: Dictionary = W.acts()[int(W.act["i"])]
		var id := str(a["id"])
		if ph in ["dazed", "spent"] or (id == "warchief:meal" and ph in ["sits", "eats", "flung"]):
			return "all"
		if id in ["warchief:slam", "warchief:rush"] and float(W.act["t"]) > float(a["hit"]):
			return "all"
		# (both arms over his head with the tree in them: his belly and his throat bare)
		if id == "warchief:uproot" and ph == "up" and float(s["t"]) > float(UP["out"]) + 0.1 and float(s["t"]) < float(UP["thrown"]) + 0.35:
			return "all"
		if id in ["warchief:hill", "warchief:fury"] and ph in ["in", "roll"]:
			return "hill"
		if id != "warchief:swipe":
			return ""
	return "side" if _open_t > 0.0 else ""


## How much of a blow of the hero's goes through to him now; and what one sees of it: lost in the turf, a sheaf of it and a clod fly off with a dull thud; whole,
## he winces (monster.gd hands on `took`: how its number is written, fx.gd _hit).
func through(over_time: bool) -> float:
	var how := how_open()
	var whole: bool = how == "all" or (how == "side" and _at_open_side())
	if over_time:
		took = ""
	elif whole:
		took = "open"
		# (a heavy slap under the game's own blow; not under every one)
		if _bare_t <= 0.0:
			_bare_t = 1.2
			say(m, "chief_bare")
		winced = 0.0
	else:
		took = "turf"
		if _leaf_t <= 0.0:
			_leaf_t = 0.3
			var to: Vector2 = (m.mgr.hero.world - m.world).normalized()
			burst("sod", m.world + to * 0.75)
			bursts[-1]["way"] = Iso.to_screen(to.x, to.y).normalized()
			say(m, "chief_turf")
	return 1.0 if whole else float(TURF["hill"] if how == "hill" else TURF["through"])


## His bare hide is lit while a blow lands whole on it: all of it, or the one side (chief_anew.gd bare).
func _shows_open() -> void:
	var how := how_open() if not m.dead else ""
	var side := 0.0
	if how == "side":
		var d: Vector2 = Vector2(m.face.y, -m.face.x) * -_open_way
		side = signf(Iso.to_screen(d.x, d.y).x) if absf(Iso.to_screen(d.x, d.y).x) > 8.0 else 0.0
	Anew.bare(m, how in ["all", "side"], side, winced, (m.world - m.mgr.hero.world))


func _at_open_side() -> bool:
	return W.from_figure(m.world, m.face, 1, m.mgr.hero.world).y * _open_way < 0.3


# --- which move next ------------------------------------------------------------------------------------------------------------------------------------------

func tick(dt: float, hero) -> void:
	_open_t -= dt
	# (how the hero runs now, tiles a second: what is aimed ahead of him reads it)
	if _was_at != Vector2.INF and dt > 0.0:
		_runs_at = _runs_at.lerp(((hero.world - _was_at) / dt).limit_length(6.0), minf(1.0, dt * 8.0))
	_was_at = hero.world
	_leaf_t -= dt
	_bare_t -= dt
	_furrow_t -= dt
	voice_t -= dt
	winced += dt
	_shows_open()
	_tree_t -= dt
	_whole_fire()
	# (ROOM TO FIGHT: a thrown tree shuts the ground LIES seconds at the most, then it goes to splinters by itself)
	for q in lying.duplicate():
		q["lies"] = float(q.get("lies", 0.0)) + dt
		if q["lies"] > LIES:
			_tree_breaks(q)
	_hunts(dt, hero)
	_walks(dt, hero)
	if not m.dead and (W.act == null or str(W.acts()[int(W.act["i"])]["id"]) == "warchief:slam" and float(W.act["t"]) > 1.02) and not m.mgr.clear(m.world.x, m.world.y, 0.42):
		_steps_free(dt)
	_fly(dt, hero)
	_rolls_on(dt, hero)
	for q in bursts:
		q["t"] = float(q["t"]) + dt
		if q["kind"] == "gnaw":
			if float(q["t"]) >= 0.5 and not q.has("told"):
				q["told"] = true
				say(m, "chiefj_bone")
			# (the old one's throw of the dice, where it fell: HALL)
			if float(q["t"]) - dt < 0.5 and float(q["t"]) >= 0.5:
				say(m, "chief_haunch_1")
			if float(q["t"]) >= 0.5 + GNAW_HOPS and not q.has("lies"):
				q["lies"] = true
				scars.push_front({"kind": "bone", "a": q["to"], "b": q["to"], "w": 1.0})
				ground.queue_redraw()
	if in_jungle:
		_closes(dt)
	bursts = bursts.filter(func(q): return float(q["t"]) < float(q["dur"]))
	if over != null and is_instance_valid(over):
		over.queue_redraw()


## (his hall: he has walked long enough: a great move now, the one that waited longest, if there is any room for it)
func _walks(dt: float, hero) -> void:
	if not in_jungle or W.act != null or m.dead or m.state != "chase" or m.held_still() or not hero.alive:
		_walk_t = 0.0
		return
	_walk_t += dt
	if _walk_t < WALKS:
		return
	since = maxi(since, 2)
	var dist: float = hero.world.distance_to(m.world)
	var acts: Array = W.acts()
	for id in order:
		for i in acts.size():
			if str(acts[i]["id"]) == id and dist >= float(W.fear_a(m, acts[i], "near")) and dist <= float(W.fear_a(m, acts[i], "far")) and _has_room(id):
				W.cds[i] = minf(W.cds[i], 0.0)
				return


## THE GROUND CLOSES AGAIN (his hall): two of the lanes he tears stay open at the most; the oldest shuts in LANE_SHUTS seconds: its clods sink, the grass gets up out of it. So does a nick
## of the hero's blade, sooner.
const LANE_SHUTS := 3.0
const NICK_LIES := 0.9
var _lane := 0
var _lanes := {}
var _nicks: Array = []
func _closes(dt: float) -> void:
	var there: Array = _lanes.keys()
	for i in there.size():
		var n = _lanes[there[i]]
		if there.size() - i > 2 or n.shut > 0.0:
			n.closes(minf(1.0, n.shut + dt / LANE_SHUTS))
			if n.shut >= 1.0:
				_lanes.erase(there[i])
				scars = scars.filter(func(q): return q.get("lane", -1) != there[i])
				n.queue_free()
	for n in _nicks.duplicate():
		n.age += dt
		if n.age > NICK_LIES:
			n.closes(minf(1.0, (n.age - NICK_LIES) / 1.4))
		if n.shut >= 1.0:
			_nicks.erase(n)
			n.queue_free()


func _torn_open(lane: int) -> void:
	if ground == null:
		return
	if not _lanes.has(lane):
		_lanes[lane] = Ground.Torn.new()
		_lanes[lane].leaf = ground._leaf_on
		ground.add_child(_lanes[lane])
	_lanes[lane].pieces = scars.filter(func(q): return q.get("lane", -1) == lane)
	_lanes[lane].queue_redraw()


## A blow of the hero's comes down in the turf (fx.gd): a nick in it, a few clods, cut blades.
func _nicked(at: Vector2, _far: float, big: bool) -> void:
	if ground == null or m == null or not is_instance_valid(m):
		return
	# (a blow on him comes down before his feet, on the hero's side)
	var off: Vector2 = m.mgr.hero.world - m.world
	if at.distance_to(m.world) < 1.1 and off.length() > 0.2:
		at = m.world + off.normalized().rotated(randf_range(-0.35, 0.35)) * minf(1.35, off.length() + 0.3)
	if _hard(at) or at.distance_to(m.world) > 9.0:
		return
	burst("nick", at)
	bursts[-1]["dur"] = 0.55
	if _nicks.any(func(n): return n.age < 0.5 and n.position.distance_to(Iso.to_screen(at.x, at.y)) < 22.0):
		return
	if _nicks.size() > 7:
		_nicks.pop_front().queue_free()
	var n = Ground.Torn.new()
	n.nick = randi() % 4
	n.position = Iso.to_screen(at.x, at.y).round()
	n.age = -0.6 if big else 0.0
	ground.add_child(n)
	_nicks.append(n)


## He has struck nobody with all he had, or has thrown a tree: he stands and heaves for breath, open. True: he is at it (his hall only).
func _gets_breath(hero) -> bool:
	if not in_jungle:
		return false
	_turned(_square(hero.world - m.world))
	_part("spent")
	say(m, "chiefj_breath")
	return true


func _spent(dt: float) -> void:
	s["t"] = float(s["t"]) + dt
	m._set_list("winded")
	m._anim_t = s["t"]
	if float(s["t"]) < 1.2 and fmod(float(s["t"]), 0.45) < dt:
		burst("leaves", m.world)
	if float(s["t"]) >= SPENT:
		_done()


## He stands and cannot get at the hero (a trunk, the stone, a corner between them): after a second he goes round by a way of his own; no way: the nearest trunk breaks.
func _hunts(dt: float, hero) -> void:
	if W.act != null or m.dead or m.state != "chase" or m.held_still() or hero.world.distance_to(m.world) < 2.2 or not hero.alive:
		_still_t = 0.0
		_hunt = []
		_still_at = m.world
		return
	if _hunt.is_empty():
		if m.world.distance_to(_still_at) > 0.5:
			_still_at = m.world
			_still_t = 0.0
		_still_t += dt
		if _still_t < 1.0:
			return
		_still_t = 0.0
		_hunt = _way(hero.world)
		if _hunt.is_empty():
			var near = null
			for q in lying:
				if near == null or q["at"].distance_to(m.world) < near["at"].distance_to(m.world):
					near = q
			if near != null and near["at"].distance_to(m.world) < 5.0:
				_tree_breaks(near)
			return
		# (the way to where he stands now: a stretch of it, then he looks again)
		_hunt = _hunt.slice(0, 2)
	var d: Vector2 = _hunt[0] - m.world
	var step: float = 2.6 * dt
	if d.length() <= step:
		m.world = _hunt.pop_front()
	else:
		_breaks(m.world + d.normalized() * 0.6, 0.35)
		m.world += d.normalized() * step
	if _hunt.is_empty():
		_still_t = 0.9
		_still_at = m.world


## He has come down on something: a thrown tree or his own hide breaks under him; off the wood's edge or the stone he steps back to his clearing.
func _steps_free(dt: float) -> void:
	_breaks(m.world, 0.6)
	for q in lying.duplicate():
		if q["tiles"].is_empty():
			continue
		for i in q["tiles"]:
			var c := Vector2(i % m.mgr.map.w + 0.5, floori(float(i) / m.mgr.map.w) + 0.5)
			if absf(c.x - m.world.x) < 0.95 and absf(c.y - m.world.y) < 0.95:
				_tree_breaks(q)
				break
	if fire != null and W.act == null and not m.mgr.clear(m.world.x, m.world.y, 0.42):
		m.world += (fire["at"] - m.world).normalized() * minf(3.0 * dt, m.world.distance_to(fire["at"]))


func _tree_breaks(q: Dictionary) -> void:
	lying.erase(q)
	for i in q["tiles"]:
		m.mgr.map.walk[i] = 1
	if is_instance_valid(q["node"]):
		q["node"].queue_free()
	scars.append({"kind": "planks", "a": q["at"], "b": q["at"], "w": 1.0})
	burst("needles", q["at"])
	burst("planks", q["at"])
	say(m, "chief_wood_breaks", "chiefj_trunk")
	if ground != null:
		ground.queue_redraw()


## (what stands between the eye and him is seen through, look.gd SEE_ONE: not the fire he eats at, so while he sits there a like one is shown in its place)
func _whole_fire() -> void:
	if fire == null or not is_instance_valid(fire["node"]):
		return
	var n: Sprite2D = fire["node"]
	var on: bool = W.act != null and str(W.acts()[int(W.act["i"])]["id"]) == "warchief:meal" and not m.dead
	if on and not fire.has("like"):
		fire["like"] = Sprite2D.new()
		n.get_parent().add_child(fire["like"])
	if not fire.has("like"):
		return
	var q: Sprite2D = fire["like"]
	q.visible = on
	n.self_modulate.a = 1.0
	if on:
		for k in ["texture", "material", "self_modulate", "region_enabled", "region_rect", "centered", "offset", "position", "scale", "texture_filter", "flip_h"]:
			q.set(k, n.get(k))
	n.self_modulate.a = 0.0 if on else 1.0


func forced() -> int:
	if m._cd > 0.0:
		return -1
	if furious:
		return 6
	if not fed and m.life <= m.max_life * 0.5 and fire != null:
		return 5
	return -1


func can(a: Dictionary, dist: float) -> bool:
	var id := str(a["id"])
	if id == "warchief:swipe":
		return true
	return id == _next(dist)


## The great move that is next: the first of his order he is rested for and has room for ("" none).
func _next(dist: float) -> String:
	if since < 1 and dist < 3.7:
		return ""
	var acts: Array = W.acts()
	for id in order:
		for i in acts.size():
			if str(acts[i]["id"]) == id and W.cds[i] <= 0.0 and dist >= float(W.fear_a(m, acts[i], "near")) and dist <= float(W.fear_a(m, acts[i], "far")) and _has_room(id):
				return id
	return ""


## Which way he rolls: at the hero; if there is no room that way, past him to one side, the nearest that has it; ZERO none.
func _hill_way(hero, less := 0.5) -> Vector2:
	var f: Vector2 = (hero.world - m.world).normalized()
	# (after four swipes in a corner: any way that is open, and off with him)
	for a in [0.0, 0.45, -0.45, 0.9, -0.9] + ([1.5, -1.5, 2.2, -2.2, PI] if since >= 4 or str(s.get("ph", "")) == "in" else []):
		if _room(f.rotated(a), true) >= float(HILL["room"]) * less:
			return f.rotated(a)
	return Vector2.ZERO


func _has_room(id: String) -> bool:
	var hero = m.mgr.hero
	# (after two swipes he makes do with less)
	var less := 0.5 if since >= 2 else 1.0
	match id:
		"warchief:hill":
			return _hill_way(hero, less) != Vector2.ZERO
		"warchief:rush":
			# (square to the floor too: at one near its line, and no further off than he runs)
			var f: Vector2 = W.Stoker.FRAMES[W.Stoker.nearest_frame(hero.world - m.world)]["f"]
			var to: Vector2 = hero.world - m.world
			return _room(f, true) >= 3.0 * less and (since >= 2 or absf(to.x * f.y - to.y * f.x) < 1.5) and to.length() < 5.0
		"warchief:slam":
			# (his crack runs square to the floor: only at one who stands near enough to its line)
			var f: Vector2 = W.Stoker.FRAMES[W.Stoker.nearest_frame(hero.world - m.world)]["f"]
			var to: Vector2 = hero.world - m.world
			return absf(to.x * f.y - to.y * f.x) < 1.5 or since >= 2
		"warchief:uproot":
			return felled < int(UP["most"]) and not _tree().is_empty()
	return true


## How far it is open before him along `f` (at most 6): over what goes down too, if `rolls`.
func _room(f: Vector2, rolls: bool) -> float:
	var d := 0.5
	while d < 6.0:
		if _hard(m.world + f * d) or (not rolls and not m.mgr.clear(m.world.x + f.x * d, m.world.y + f.y * d, 0.4)):
			return d - 0.5
		d += 0.5
	return d


func _index(p: Vector2) -> int:
	return floori(p.y) * m.mgr.map.w + floori(p.x)


## Whether what is at `p` does not give: the wood's edge, the bank, the great stone, a thrown tree.
func _hard(p: Vector2) -> bool:
	var map = m.mgr.map
	if p.x < 0.0 or p.y < 0.0 or p.x >= map.w or p.y >= map.h:
		return true
	var i := _index(p)
	if map.walk[i] != 0:
		return false
	if fire != null and _index(fire["at"]) == i:
		return false
	for q in pieces:
		if q["tiles"].has(i):
			return q["kind"] == "stone"
	return true


# --- his acts ---------------------------------------------------------------------------------------------------------------------------------------------------

func start(a: Dictionary, hero) -> void:
	var id := str(a["id"])
	s = {"ph": "", "t": 0.0, "hit": false, "last": m.life}
	if id == "warchief:swipe":
		since += 1
		swipes += 1
		other = not other
		if not other:
			m._set_list("swipe2", true)
		return
	since = 0
	if GREAT.has(id):
		order.erase(id)
		order.append(id)
	match id:
		"warchief:hill":
			s["ph"] = "in"
			say(m, "chief_curls")
			say(m, "chiefj_grass")
		"warchief:uproot":
			s = _tree()
			if s.is_empty():
				_done.call_deferred()
				return
			felled += 1
			s.merge({"ph": "go", "t": 0.0, "last": m.life})
		"warchief:meal":
			fed = true
			s.merge({"ph": "go", "to": _seat(), "bite": 0, "blows": 0}, true)
		"warchief:fury":
			furious = false
			s["ph"] = "up"
			say(m, "chief_roars")
			say(m, "chiefj_grass")


## (true: this act is all this script's; the slam and the rush are warchief.gd's own)
func acting(a: Dictionary, t0: float, t1: float, dt: float, hero) -> bool:
	if s.get("ph", "") == "spent":
		# (his rush is warchief.gd's own, and has an end of its own: not yet)
		W.act["t"] = minf(W.act["t"], float(a["long"]) - 0.1)
		_spent(dt)
		return true
	match str(a["id"]):
		"warchief:swipe": _swipe(t0, t1, hero)
		"warchief:hill": _hill(dt, hero)
		"warchief:uproot": _uproot(dt, hero)
		"warchief:meal": _meal(dt, hero)
		"warchief:fury": _fury(dt, hero)
		_:
			# (the signs of these two in the ground, from where they begin to be seen: chief_anew_marks.gd floor_)
			if str(a["id"]) == "warchief:rush" and t0 < 0.3 and t1 >= 0.3:
				say(m, "chiefj_grass")
			if str(a["id"]) == "warchief:slam" and t0 < 0.35 and t1 >= 0.35:
				say(m, "chiefj_tear")
			# (his rush too goes through what is only wood)
			if str(a["id"]) == "warchief:rush" and t1 > 1.05 and t1 < float(a["hit"]) + 0.2:
				_breaks(m.world + m.face * 0.9, 0.8)
			# (his great blows come about a second after their first sign, and he is up again soon after)
			if t0 < float(a["hit"]) and t1 >= float(a["hit"]) and ground != null:
				scars.append({"kind": "fell", "a": m.world, "b": m.world, "w": 1.0})
				ground.queue_redraw()
			if str(a["id"]) == "warchief:rush" and t1 >= float(a["long"]) - 0.12 and in_jungle and (int(W.act_peril().get("d", 1)) & 1) == 0:
				_gets_breath(hero)
				return true
			W.act["rate"] = (GREAT_RATE if str(a["id"]) == "warchief:slam" else 1.4) if t1 < float(a["hit"]) else (1.35 if t1 > float(a["hit"]) + 0.45 else 1.0)
			return false
	return true


func _done() -> void:
	if W.act != null:
		W._end(m, W.acts()[int(W.act["i"])], m.mgr.hero)


func ended(a: Dictionary) -> void:
	if GREAT.has(a["id"]):
		W.cds[int(W.acts().find(a))] = WAIT


## (broken off, or fallen: his own tree is in his hand again)
func broken() -> void:
	if own_tree != null and is_instance_valid(own_tree):
		own_tree.queue_free()
	own_tree = null


func _strike(hero, mult: float, knock: float, from: Vector2) -> void:
	W.strike_hero(m, hero, {"dmg": m._roll(), "by": m.blow()}, mult, from)
	if knock > 0.0:
		W.knock(hero, from, knock)


## THE SWIPE: its edge goes round before him from one side to the other; whoever it passes over is struck.
func _swipe(t0: float, t1: float, hero) -> void:
	if t0 < 0.4 and t1 >= 0.4:
		say(m, "chief_swipe")
	# (0.8 s in all: his drawing back a little quicker than it is painted, and back on his shoulder at once)
	W.act["rate"] = 1.3 if t1 < 0.36 else (1.5 if t1 > 0.74 else 1.0)
	if t1 > float(SWIPE["to"]):
		if t0 <= float(SWIPE["to"]):
			_open_t = TURF["swipe"]
			_open_way = 1.0 if other else -1.0
	if bool(s["hit"]) or t1 < float(SWIPE["from"]) or t0 > float(SWIPE["to"]) or not W.open_to(hero):
		return
	var r: Vector2 = W.from_figure(m.world, m.face, 1, hero.world)
	if r.length() > float(SWIPE["r"]) + HERO_R:
		return
	var way := 1.0 if other else -1.0
	var ang := rad_to_deg(atan2(r.y, r.x)) * way
	var now := lerpf(-78.0, 84.0, clampf((t1 - float(SWIPE["from"])) / (float(SWIPE["to"]) - float(SWIPE["from"])), 0.0, 1.0))
	if ang >= -84.0 and ang <= now:
		s["hit"] = true
		var side := Vector2(m.face.y, -m.face.x) * way
		_strike(hero, SWIPE["mult"], SWIPE["knock"], hero.world - side - m.face * 0.5)
		hero.kick(4.0)


# (for the checks that play a hero against him: whether `q` is where what he is doing now will strike, `pad` wider)
func reaches(q: Vector2, pad := 0.0) -> bool:
	var r: Vector2 = W.from_figure(m.world, m.face, 1, q)
	return r.length() < float(SWIPE["r"]) + HERO_R + pad and absf(rad_to_deg(atan2(r.y, r.x))) < 90.0


func rolls_over(q: Vector2, pad := 0.0) -> bool:
	if not s.get("ph", "") in ["in", "roll", "up", "run"]:
		return false
	var d: Vector2 = q - m.world
	return d.dot(m.face) > -0.8 and d.dot(m.face) < 11.0 and absf(d.x * m.face.y - d.y * m.face.x) < float(HILL["body"]) + HERO_R + pad


## (seen 0.6 s after its shadow first falls)
func lands_on(q: Vector2, pad := 0.0) -> bool:
	var c := coming()
	return not c.is_empty() and (not flying.is_empty() or not rolling.is_empty() or float(s["t"]) > 2.02) and W.near_line(q, c[0] - c[1] * float(UP["half"]), c[0] + c[1] * float(UP["half"])) < float(UP["wide"]) + HERO_R + pad


func _turned(f: Vector2) -> void:
	if f.length() > 0.01:
		m.face = f.normalized()


## Of the two ways he can face us, the one nearer `f`: so he sits where his face is seen.
func _faces_us(f: Vector2) -> Vector2:
	return Vector2(1, 0) if f.x >= f.y else Vector2(0, 1)


## The one of his four ways nearest `f`.
func _square(f: Vector2) -> Vector2:
	return W.Stoker.FRAMES[W.Stoker.nearest_frame(f)]["f"]


func _part(ph: String) -> void:
	s["ph"] = ph
	s["t"] = 0.0


## THE HILL.
func _hill(dt: float, hero) -> void:
	s["t"] = float(s["t"]) + dt
	match s["ph"]:
		"in":
			m.art.want("roll", m.art.side_of(m.face.x, m.face.y)[0])
			m._set_list("hill")
			m._anim_t = s["t"]
			if float(s["t"]) < 0.5:
				var way := _hill_way(hero)
				_turned(way if way != Vector2.ZERO else hero.world - m.world)
			if float(s["t"]) >= float(HILL["in"]):
				_part("roll")
				s.merge({"v": HILL["v0"], "gone": 0.0, "from": m.world}, true)
				say(m, "chief_rolls")
				s["rolls"] = m.mgr.sfx.last_player
		"roll":
			s["v"] = minf(HILL["v"], float(s["v"]) + float(HILL["acc"]) * dt)
			m._set_list("roll")
			# (a hill turns slowly: he bends after one who steps aside too soon, and past him there is no turning)
			var to: Vector2 = hero.world - m.world
			if to.length() > 1.6 and to.dot(m.face) > 0.0:
				_turned(m.face.rotated(clampf(m.face.angle_to(to), -HILL_BEND * dt, HILL_BEND * dt)))
			var back := _faces_us(-m.face)
			m.art.want("dazed", m.art.side_of(back.x, back.y)[0])
			if float(s["gone"]) > 6.0:
				m.art.want("unroll", m.art.side_of(m.face.x, m.face.y)[0])
			if _runs(dt, float(HILL["body"]), hero, HILL):
				return
			m._anim_t = float(s["gone"]) / float(HILL["turn"]) * 14.0 / 24.0
			if float(s["gone"]) >= float(HILL["far"]) or _leaves():
				_part("out")
		"out":
			m._set_list("unroll")
			m._anim_t = s["t"]
			if float(s["t"]) >= float(HILL["out"]) and (bool(s["hit"]) or not _gets_breath(hero)):
				_done()
		"dazed":
			_dazed()


## On along the way he faces, over what goes down, into the hero once; true: he has struck what does not give.
func _runs(dt: float, body: float, hero, K: Dictionary) -> bool:
	var left := float(s["v"]) * dt
	while left > 0.0:
		var d := minf(0.12, left)
		left -= d
		# (THE HILL ROLLS ON until something stops him, at most as far as `far`: what does not give; or a barricade, a palisade, a table: it goes down under him, and he sits dazed among
		# its splinters. What stood beside him as he set off only goes down.)
		var broke := _breaks(m.world, body)
		broke = _breaks(m.world + m.face * 0.7, body * 0.7) or broke
		if broke and K == HILL and float(s["gone"]) > STOPS:
			_crash(hero)
			return true
		if _hard(m.world + m.face * 1.05) or _hard(m.world + m.face * 0.5):
			_crash(hero)
			return true
		m.world += m.face * d
		s["gone"] = float(s["gone"]) + d
		var last: Vector2 = scars[-1]["b"] if not scars.is_empty() and scars[-1]["kind"] == "track" and s.get("track", false) else m.world
		if not s.get("track", false):
			s["track"] = true
			if _furrow_t <= 0.0:
				_furrow_t = 2.0
				say(m, "chief_furrow")
			_lane += 1
			scars.append({"kind": "track", "a": m.world, "b": m.world, "w": body, "lane": _lane})
		elif m.world.distance_to(scars[-1]["a"]) > 0.55:
			scars.append({"kind": "track", "a": last, "b": m.world, "w": body, "lane": _lane})
			if in_jungle:
				_torn_open(_lane)
			burst("trail", m.world - m.face * 0.8)
			if ground != null:
				ground.queue_redraw()
		else:
			scars[-1]["b"] = m.world
	if not bool(s["hit"]) and W.open_to(hero) and hero.world.distance_to(m.world) < body + HERO_R:
		s["hit"] = true
		var off: Vector2 = hero.world - m.world
		var side := Vector2(-m.face.y, m.face.x)
		_strike(hero, K["mult"], K["knock"], hero.world - (m.face * 0.4 + side * (1.0 if off.dot(side) >= 0.0 else -1.0)))
		hero.kick(9.0)
	if hero.world.distance_to(m.world) < 9.0:
		hero.kick(1.2)
	return false


## (he keeps to his clearing: well past its edge, on a way out of it, and still going, he stops)
func _leaves() -> bool:
	if fire == null:
		return false
	var off: Vector2 = m.world - fire["at"]
	return off.length() > CLEARING and off.dot(m.face) > 0.0


## (his jungle: whether what he has run into there is one of the old stones, a column, a sunken head)
func _on_stone(p: Vector2) -> bool:
	return in_jungle and m.mgr.perils.look.anew.head["more"].get("stones", []).any(func(q): return Vector2(q[0], q[1]).distance_to(p) < float(q[2]) + 0.8)


func _crash(hero) -> void:
	_hush_roll()
	say(m, "chief_crash", "chiefj_stone" if _on_stone(m.world + m.face * 0.9) else "")
	hero.kick(12.0)
	if m.mgr.fx != null:
		m.mgr.fx.hold(0.12)
	burst("crash", m.world + m.face * 0.9)
	for q in edge:
		if q["at"].distance_to(m.world) < 3.4:
			burst("needles", q["at"])
	# (thrown back off it, his back to it, facing the clearing)
	var back := _faces_us(-m.face)
	if not _hard(m.world - m.face * 0.45):
		m.world -= m.face * 0.45
	m.face = back
	_part("dazed")


func _dazed() -> void:
	m._set_list("dazed")
	m._anim_t = s["t"]
	if float(s["t"]) < 2.0 and fmod(float(s["t"]), 0.3) < 0.017:
		burst("leaves", m.world)
	if float(s["t"]) >= float(DAZED["long"]):
		_done()


## What stands on the clearing's floor within `r` of `p` goes down, and stays down.
func _breaks(p: Vector2, r: float) -> bool:
	var any := false
	for q in pieces.duplicate():
		if q["kind"] == "wood" and q["at"].distance_to(p) < r + (0.45 if q["wide"] else 0.2):
			_down(q)
			any = true
	return any


func _down(q: Dictionary) -> void:
	pieces.erase(q)
	for i in q["tiles"]:
		m.mgr.map.walk[i] = 1
	if q.has("place"):
		q["place"].camp_down(q["mover"])
	else:
		if is_instance_valid(q["node"]):
			q["node"].visible = false
			q["node"].set_meta("down", true)
		scars.append({"kind": "planks" if q["wide"] else "sticks", "a": q["at"], "b": q["at"], "w": 1.0})
	burst("planks" if q["wide"] else "sticks", q["at"])
	say(m, "chief_wood_breaks", "chiefj_bamboo")
	if ground != null:
		ground.queue_redraw()


# --- the uprooting -----------------------------------------------------------------------------------------------------------------------------------------------

## A tree of the wood's edge he can stand before, square to one of his four ways, with an open way there: {tree, node, stand, f}; {} none.
func _tree() -> Dictionary:
	if _tree_t > 0.0 and (_tree_q.is_empty() or not _tree_q["of"].get("gone", false)):
		return _tree_q.duplicate()
	_tree_t = 0.6
	_tree_q = _find_tree()
	return _tree_q.duplicate()


func _find_tree() -> Dictionary:
	var all: Array = []
	for q in edge:
		if not is_instance_valid(q["node"]) or q.get("gone", false):
			continue
		for F in W.Stoker.FRAMES:
			var f: Vector2 = F["f"]
			var st := Vector2.INF
			for d in [1.6, 1.85, 2.1, 2.35]:
				var w: Vector2 = q["at"] - f * d
				if m.mgr.clear(w.x, w.y, 0.42):
					st = w
					break
			if st == Vector2.INF or st.distance_to(m.world) > 13.0 or (fire != null and st.distance_to(fire["at"]) > 7.6):
				continue
			# (one behind him, away from the hero, and near)
			var c: float = st.distance_to(m.world) + maxf(0.0, 5.0 - st.distance_to(m.mgr.hero.world)) * 0.8 + (1.5 if f.x + f.y > 0.0 else 0.0)
			if _hidden(st) > 1:
				continue
			c += 3.0 * _hidden(st)
			# (nor one so far up the picture that he would be out of it, over the hero's head)
			c += maxf(0.0, Iso.to_screen(m.mgr.hero.world.x, m.mgr.hero.world.y).y - Iso.to_screen(st.x, st.y).y - 110.0) / 30.0
			all.append([c, {"tree": q["at"], "node": q["node"], "of": q, "stand": st, "f": f}])
	all.sort_custom(func(a, b): return a[0] < b[0])
	# (all his ways from here in one: the first of them he can come to in some eleven tiles)
	var ways := _ways(Vector2.INF)
	for q in all:
		var st: Vector2 = q[1]["stand"]
		var c := Vector2i(roundi(st.x * 2.0), roundi(st.y * 2.0))
		if st.distance_to(m.world) < 0.5 or int(ways.get(c, [0, 99])[1]) <= 22:
			return q[1]
	return {}


## How many trees of the wood's edge stand between the eye and him at `p`: he goes for a tree where he is seen (0 to 3).
func _hidden(p: Vector2) -> int:
	var n := 0
	var at: Vector2 = Iso.to_screen(p.x, p.y)
	for q in edge:
		var o: Vector2 = Iso.to_screen(q["at"].x, q["at"].y) - at
		if o.y > 8.0 and o.y < 180.0 and absf(o.x) < 90.0:
			n += 1
	return mini(n, 3)


## A way to `to` over his clearing, by steps of half a tile, round what does not give (his own hides and stakes he walks down); [] none.
func _way(to: Vector2) -> Array:
	var before := _ways(to)
	var c := Vector2i(roundi(to.x * 2.0), roundi(to.y * 2.0))
	if not before.has(c):
		return []
	var out: Array = [to]
	while before[c][0] != c:
		c = before[c][0]
		if before[c][0] != c:
			out.push_front(Vector2(c) * 0.5)
	# (straight where it is open: no stepping along the half tiles)
	var on: Vector2 = m.world
	var line: Array = []
	while not out.is_empty():
		var k := 0
		for j in range(out.size() - 1, 0, -1):
			if _straight(on, out[j]):
				k = j
				break
		on = out[k]
		line.append(on)
		out = out.slice(k + 1)
	return line


func _straight(a: Vector2, b: Vector2) -> bool:
	var n := int(ceil(a.distance_to(b) / 0.3))
	for k in range(1, n):
		if not _fits(a.lerp(b, float(k) / n)):
			return false
	return true


## Every half tile he can come to from where he stands, {cell: [the one before it, how many steps]}, nearest first; done once `to` is reached.
func _ways(to: Vector2) -> Dictionary:
	var from := Vector2i(roundi(m.world.x * 2.0), roundi(m.world.y * 2.0))
	var end := Vector2i(roundi(to.x * 2.0), roundi(to.y * 2.0)) if to != Vector2.INF else Vector2i(-9, -9)
	var before := {from: [from, 0]}
	var line: Array = [from]
	var free := {}
	var open := func(c: Vector2i) -> bool:
		if not free.has(c):
			free[c] = c == end or _fits(Vector2(c) * 0.5)
		return free[c]
	var at := 0
	while at < line.size() and before.size() < 1600:
		var c: Vector2i = line[at]
		at += 1
		if c == end:
			break
		for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1), Vector2i(1, 1), Vector2i(-1, -1), Vector2i(1, -1), Vector2i(-1, 1)]:
			var n: Vector2i = c + d
			if before.has(n) or not open.call(n) or (d.x != 0 and d.y != 0 and not (open.call(c + Vector2i(d.x, 0)) and open.call(c + Vector2i(0, d.y)))):
				continue
			before[n] = [c, int(before[c][1]) + 1]
			line.append(n)
	return before


## (room for him there, or only his own hides and stakes in it)
func _fits(p: Vector2) -> bool:
	if m.mgr.clear(p.x, p.y, 0.42):
		return true
	for o in [Vector2(0.42, 0.42), Vector2(-0.42, 0.42), Vector2(0.42, -0.42), Vector2(-0.42, -0.42)]:
		if _hard(p + o) or (fire != null and _index(fire["at"]) == _index(p + o)):
			return false
	return true


## (true: he is there, or there is no way there)
func _go(to: Vector2, dt: float) -> bool:
	if not s.has("way"):
		s["way"] = _way(to) if m.world.distance_to(to) > 0.12 else []
	# (to a tree he strides: it may stand at the far side of his clearing)
	var left: float = (3.9 if s.has("tree") else 2.8) * dt
	m._set_list("walk")
	s["went"] = float(s.get("went", 0.0)) + left
	m._anim_t = float(s["went"]) / 2.6
	while left > 0.0 and not s["way"].is_empty():
		var d: Vector2 = s["way"][0] - m.world
		if d.length() <= left:
			m.world = s["way"].pop_front()
			left -= d.length()
			continue
		_breaks(m.world + d.normalized() * 0.6, 0.35)
		# (he turns as he goes, not at every half tile)
		var ahead: Vector2 = s["way"][mini(2, s["way"].size() - 1)] - m.world
		_turned(m.face.slerp(ahead.normalized(), minf(1.0, dt * 9.0)) if ahead.length() > 0.3 and m.face.dot(ahead) > -0.9 * ahead.length() else ahead)
		m.world += d.normalized() * left
		left = 0.0
	return s["way"].is_empty() or float(s["t"]) > 6.0


func _uproot(dt: float, hero) -> void:
	s["t"] = float(s.get("t", 0.0)) + dt
	var t: float = s["t"]
	if not s.has("stand"):
		return
	if s["ph"] == "go":
		if _go(s["stand"], dt):
			if m.world.distance_to(s["stand"]) > 0.6:
				_done()
				return
			m.world = s["stand"]
			m.face = s["f"]
			_part("up")
			m.art.want("uproot2" if in_jungle else "uproot", m.art.side_of(m.face.x, m.face.y)[0])
		return
	var t0 := t - dt
	m._set_list("uproot2" if in_jungle else "uproot")
	m._anim_t = t
	var left := Vector2(m.face.y, -m.face.x)
	if t0 < float(UP["plant"]) and t >= float(UP["plant"]):
		say(m, "chief_plants")
		hero.kick(3.0)
		own_tree = thing("club")
		var at: Vector2 = m.world + m.face * 0.92 - left * 1.84
		own_tree.position = Iso.to_screen(at.x, at.y)
		m.mgr.perils.look.stands.add_child(own_tree)
		burst("dust", at)
	if t0 < float(UP["out"]) - LETS_GO and t >= float(UP["out"]) - LETS_GO:
		say(m, "chief_uproots")
	if t0 < float(UP["out"]) - 0.6 and t >= float(UP["out"]) - 0.6:
		say(m, "chief_gives")
	if t0 < float(UP["out"]) - OUT_IN and t >= float(UP["out"]) - OUT_IN:
		say(m, "chiefj_uproot")
	# (the ground gives first, and the tree in it: clods jump, it shakes, harder and harder)
	if t > 0.55 and t < float(UP["out"]) and is_instance_valid(s["node"]):
		if not s.has("stood"):
			s["stood"] = s["node"].position
		s["node"].position = s["stood"] + Vector2(roundf(sin(t * 55.0) * 3.0 * (t - 0.4)), 0.0)
		if fmod(t, 0.18) < dt:
			burst("clods", s["tree"])
			hero.kick(1.5)
	if t0 < float(UP["out"]) and t >= float(UP["out"]):
		s["of"]["gone"] = true
		if is_instance_valid(s["node"]):
			s["node"].visible = false
			if s["of"].has("mover"):
				m.mgr.perils.look.anew.camp_down(s["of"]["mover"])
				s["node"].visible = false
		scars.append({"kind": "hole", "a": s["tree"] - m.face * 0.35, "b": s["tree"], "w": 1.0})
		ground.queue_redraw()
		burst("torn", s["tree"] - m.face * 0.4)
		hero.kick(6.0)
	# (he aims till it leaves his hands, and ahead of one who runs)
	if t < float(UP["thrown"]):
		var to: Vector2 = hero.world + _runs_at * float(UP["flies"]) * 0.8 - m.world
		var far: float = maxf(to.length(), 1.6)
		while far > 1.6 and _hard(m.world + to.normalized() * far):
			far -= 0.2
		s["at"] = m.world + to.normalized() * far
	if t0 < float(UP["thrown"]) and t >= float(UP["thrown"]):
		say(m, "chief_throws")
		_throw(m.world - m.face * 1.2, s["at"], hero)
	if t0 < float(UP["takes"]) and t >= float(UP["takes"]):
		broken()
	if t >= float(UP["long"]) and not _gets_breath(hero):
		_done()


## Where a thrown tree would come down now, and how near that is (0 to 1): its shadow; [] none.
func coming() -> Array:
	if not rolling.is_empty():
		return [rolling["at"] + rolling["side"] * 0.6, rolling["f"], 1.0]
	if not flying.is_empty():
		return [flying["to"], flying["f"], 0.45 + 0.55 * float(flying["t"]) / float(UP["flies"])]
	if m != null and is_instance_valid(m) and m.state == "act" and s.get("ph", "") == "up" and float(s["t"]) > 2.0 and float(s["t"]) < float(UP["thrown"]) and s.has("at"):
		return [s["at"], (s["at"] - m.world).normalized(), 0.25 + 0.2 * (float(s["t"]) - 2.0) / 0.16]
	return []


## The same for the eye: from when he has the tree over his head and aims (`k` from 0), so that one sees where it will come down for a whole second before it does.
func sign_of_tree() -> Array:
	if not rolling.is_empty():
		return [rolling["at"] + rolling["side"] * 0.6, rolling["f"], 1.0]
	if not flying.is_empty():
		return [flying["to"], flying["f"], 0.6 + 0.4 * minf(1.0, float(flying["t"]) / float(UP["flies"]))]
	if m != null and is_instance_valid(m) and m.state == "act" and s.get("ph", "") == "up" and float(s["t"]) > 1.5 and float(s["t"]) < float(UP["thrown"]) and s.has("at"):
		return [s["at"], (s["at"] - m.world).normalized(), 0.6 * (float(s["t"]) - 1.5) / (float(UP["thrown"]) - 1.5)]
	return []


## The way he is about to roll or run, for the eye: [how far (tiles), how broad to each side, how near it is, 0 to 1]; [] none. As far as it is open; not over what does not give.
func sign_of_way() -> Array:
	var ph: String = s.get("ph", "")
	if m == null or not is_instance_valid(m) or m.state != "act" or not ph in ["in", "up"] or s.has("tree"):
		return []
	var long: float = float(HILL["in"]) if ph == "in" else float(FURY["up"])
	var far := 0.0
	var rolls: bool = ph == "in"
	while far < float(HILL["far"]) and not _hard(m.world + m.face * (far + 0.5)):
		far += 0.25
		var at: Vector2 = m.world + m.face * far
		if fire != null and at.distance_to(fire["at"]) > CLEARING and (at - fire["at"]).dot(m.face) > 0.0:
			break
		if rolls and far > STOPS and pieces.any(func(q): return q["kind"] == "wood" and q["at"].distance_to(at) < float(HILL["body"]) + (0.45 if q["wide"] else 0.2)):
			break
	return [far, (float(HILL["body"]) if ph == "in" else 1.0) + HERO_R, clampf(float(s["t"]) / long, 0.0, 1.0)]


## His swipe, for the eye: [how far round his tree is, degrees, how near the blow, 0 to 1]; [] none.
func sign_of_swipe() -> Array:
	if m == null or not is_instance_valid(m) or m.state != "act" or W.act == null or str(W.acts()[int(W.act["i"])]["id"]) != "warchief:swipe":
		return []
	var t: float = W.act["t"]
	var way := 1.0 if other else -1.0
	# (as he draws back; gone as the blow begins: then the tree itself is there)
	if t < float(SWIPE["from"]):
		return [-84.0 * way, t / float(SWIPE["from"])]
	return []


func _throw(from: Vector2, to: Vector2, _hero) -> void:
	var f: Vector2 = (to - from).normalized()
	flying = {"from": from, "to": to, "f": f, "t": 0.0, "node": thing("fly0"), "stops": null}
	# (what stands between takes it: the palisade, a hide, near before the one it was meant for)
	for q in pieces:
		if q["kind"] == "wood" and q["wide"]:
			var back: Vector2 = q["at"] - to
			if back.length() < 1.9 and back.dot(-f) > 0.3 and absf(back.x * f.y - back.y * f.x) < 0.7:
				flying["stops"] = q
				flying["to"] = q["at"]
				break
	over.add_child(flying["node"])


func _fly(dt: float, hero) -> void:
	if flying.is_empty():
		return
	flying["t"] = float(flying["t"]) + dt
	var k: float = minf(1.0, float(flying["t"]) / float(UP["flies"]))
	# (well thrown: it still comes after him a little, till it is halfway down)
	if k < 0.6 and flying["stops"] == null and not _hard(hero.world):
		flying["to"] = flying["to"].move_toward(hero.world, 4.0 * dt)
	var w: Vector2 = flying["from"].lerp(flying["to"], k)
	var n: Sprite2D = flying["node"]
	n.position = Iso.to_screen(w.x, w.y) - Vector2(0.0, lerpf(150.0, 12.0, k) + 150.0 * k * (1.0 - k))
	turn_to(n, "fly%d" % (int(float(flying["t"]) * 22.0) % 10))
	if k < 1.0:
		return
	n.queue_free()
	var q = flying["stops"]
	var f: Vector2 = flying["f"]
	var at: Vector2 = flying["to"]
	flying = {}
	say(m, "chief_tree_lands")
	hero.kick(8.0)
	burst("tree", at)
	if q != null:
		_down(q)
		_lies(at, f, hero)
		return
	# (and a felled pine does not lie still at once: it rolls on, to the side he went)
	var side := f.orthogonal()
	rolling = {"at": at, "f": f, "side": side if side.dot(hero.world - at) >= 0.0 else -side, "t": 0.0, "hit": false, "node": thing("lie%d" % _lie(_shown(f)))}
	m.mgr.perils.look.stands.add_child(rolling["node"])
	_rolls_on(0.0, hero)


## Which of its eight pictures the tree lying along `f` is.
func _lie(f: Vector2) -> int:
	return posmod(roundi(rad_to_deg(f.angle()) / 45.0), 8)


## (straight away from the eye a tree of the trolls' city, lying, looks like one that stands: it is shown the other way about, its crown toward the eye; the place it lies on is the same)
func _shown(f: Vector2) -> Vector2:
	return -f if in_jungle and _lie(f) == 5 else f


func _rolls_on(dt: float, hero) -> void:
	if rolling.is_empty():
		return
	var t: float = float(rolling["t"]) + dt
	rolling["t"] = t
	var v: float = 6.8 * maxf(0.0, 1.0 - t / float(UP["rolls"]))
	var to: Vector2 = rolling["at"] + rolling["side"] * v * dt
	if not _hard(to):
		rolling["at"] = to
	var at: Vector2 = rolling["at"]
	var f: Vector2 = rolling["f"]
	rolling["node"].position = Iso.to_screen(at.x, at.y) - Vector2(0.0, 5.0 * absf(sin(t * 16.0)) * (1.0 - t / float(UP["rolls"])))
	if t - dt < 0.45 and t >= 0.45 and not m.dead:
		say(m, "chief_tree_rolls")
	if fmod(t, 0.12) < dt:
		burst("clods", at + f * (randf() * 3.0 - 1.5))
	if not rolling["hit"] and not m.dead and W.open_to(hero) and W.near_line(hero.world, at - f * float(UP["half"]), at + f * float(UP["half"])) < float(UP["wide"]) + HERO_R:
		rolling["hit"] = true
		_strike(hero, UP["mult"], 1.5, hero.world - rolling["side"])
	if t >= float(UP["rolls"]):
		rolling["node"].queue_free()
		rolling = {}
		_lies(at, f, hero)


## It lies where it fell, and bars the way.
func _lies(at: Vector2, f: Vector2, hero) -> void:
	var kk := _lie(f)
	var n := thing("lie%d" % _lie(_shown(f)))
	n.position = Iso.to_screen(at.x, at.y)
	m.mgr.perils.look.stands.add_child(n)
	var d := Vector2.from_angle(kk * PI / 4.0)
	var held: Array = []
	var x := -1.8
	while x <= 1.8:
		var p: Vector2 = at + d * x
		x += 0.45
		var i := _index(p)
		if held.has(i) or m.mgr.map.walk[i] == 0:
			continue
		var mid := Vector2(floorf(p.x) + 0.5, floorf(p.y) + 0.5)
		if mid.distance_to(hero.world) < 1.05 or mid.distance_to(m.world) < 1.9:
			continue
		m.mgr.map.walk[i] = 0
		held.append(i)
	# (never so that there is no way left between the two of them)
	if m.world.distance_to(hero.world) > 0.6 and _way(hero.world).is_empty():
		for i in held:
			m.mgr.map.walk[i] = 1
		held = []
	lying.append({"node": n, "at": at, "tiles": held})


# --- the meal; the fury ---------------------------------------------------------------------------------------------------------------------------------------------

func _seat() -> Vector2:
	var at: Vector2 = fire["at"]
	# (as on the page: he sits beside it, it burns at his right hand, and one sees both)
	for o in [Vector2(1.7, -1.9), Vector2(1.9, -1.5), Vector2(-1.15, -1.15), Vector2(-1.5, -0.8), Vector2(-0.8, -1.5), Vector2(-1.6, -1.6), Vector2(-1.8, 0.2), Vector2(0.2, -1.8), Vector2(1.6, -0.6), Vector2(-0.6, 1.6)]:
		if m.mgr.clear(at.x + o.x, at.y + o.y, 0.42):
			return at + o
	return m.world


func _meal(dt: float, hero) -> void:
	s["t"] = float(s["t"]) + dt
	var t: float = s["t"]
	# (each blow of the hero's on him: on the side of the hand that holds it, or a great one)
	var lost: float = float(s["last"]) - m.life
	s["last"] = m.life
	match s["ph"]:
		"go":
			if _go(s["to"], dt):
				m.face = Vector2(1, 1).normalized()
				m.art.want("meal2" if in_jungle else "meal", m.art.side_of(m.face.x, m.face.y)[0])
				_part("sits")
		"sits":
			m._set_list("meal2" if in_jungle else "meal")
			m._anim_t = t
			# (his own roast, off the spit into his fist: it is there from this picture on)
			if in_jungle and t - dt < 0.3 and t >= 0.3:
				m.mgr.perils.look.anew.roast_taken()
				burst("steam", fire["at"])
				burst("crumbs", fire["at"] + Vector2(0.4, -0.4))
			if t >= float(MEAL["sits"]):
				_part("eats")
		"eats":
			var u := fmod(t, float(MEAL["bite"]))
			m._set_list("meal2" if in_jungle else "meal")
			m._anim_t = float(MEAL["sits"]) + u
			if fmod(t, 0.45) < dt:
				burst("steam", m.world + Vector2(0.75, 0.05))
			if t > 0.3 and lost > 0.5:
				var r: Vector2 = W.from_figure(m.world, m.face, 1, hero.world)
				if lost >= m.max_life * float(MEAL["great"]):
					s["blows"] = 2
				elif r.y > -0.25:
					s["blows"] = int(s["blows"]) + 1
			if int(s["blows"]) >= 2:
				say(m, "chief_meat_gone")
				if in_jungle:
					_over_his_shoulder()
				else:
					burst("meat", m.world + Vector2(0.9, -0.5))
					bursts[-1]["dur"] = 1.05
				s["meat"] = 0.0
				_part("flung")
				return
			if u >= 0.36 and u - dt < 0.36:
				say(m, "chief_bites")
				var got: float = minf(m.max_life - m.life, roundf(m.max_life * float(MEAL["share"])))
				m.life += got
				s["last"] = m.life
				m._bar = m.BAR_FOR
				var word = Chained.Word.new()
				word.text = "+%d" % int(got)
				word.color = Color("#8ae05a")
				word.position = Iso.to_screen(m.world.x, m.world.y) - Vector2(0, 120)
				m.mgr.stands.add_child(word)
				burst("crumbs", m.world + Vector2(0.5, 0.3))
			if t >= float(MEAL["bite"]) * int(MEAL["bites"]):
				if in_jungle:
					_over_his_shoulder()
				_part("flung")
		"flung":
			m._set_list("meal2" if in_jungle else "meal")
			# (the haunch on the grass, twice: burst "meat")
			if s.has("meat") and not in_jungle:
				for q in [[0.5, "chief_haunch_1"], [0.85, "chief_haunch_2"]]:
					if t - dt < float(q[0]) and t >= float(q[0]):
						say(m, q[1])
			# (nothing struck out of his hand, the meat eaten: up at once, no looking after it)
			m._anim_t = float(MEAL["sits"]) + float(MEAL["bite"]) + (minf(t, float(MEAL["flung"]) - 0.02) if s.has("meat") else 1.3 + minf(t, 0.18))
			if s.has("meat") and not in_jungle and not s.has("lies") and t >= 1.03:
				s["lies"] = true
				var n := thing("meat0")
				var at: Vector2 = m.world + Vector2(0.9, -0.5) + FLUNG
				n.position = Iso.to_screen(at.x, at.y)
				m.mgr.perils.look.stands.add_child(n)
			if t >= (float(MEAL["flung"]) if s.has("meat") else 0.45):
				furious = true
				_done()
				m._cd = 0.0


## (its one hop, seconds: as its sound has it)
const GNAW_HOPS := 0.19
## WHAT IS LEFT OF IT goes over his shoulder: a bone, gnawed, to where there is grass to lie on.
func _over_his_shoulder() -> void:
	var from: Vector2 = m.world + Vector2(0.9, -0.5)
	var to: Vector2 = from + FLUNG
	for q in [Vector2(2.0, -2.5), FLUNG, Vector2(1.4, -3.0), Vector2(-2.6, 1.6), Vector2(2.6, -0.4)]:
		if not _hard(from + q) and m.mgr.clear(from.x + q.x, from.y + q.y, 0.3) and scars.all(func(z): return not z["kind"] in ["hole", "planks"] or z["a"].distance_to(from + q) > 2.0):
			to = from + q
			break
	burst("gnaw", from)
	bursts[-1].merge({"to": to, "dur": 0.9})


func _fury(dt: float, hero) -> void:
	s["t"] = float(s["t"]) + dt
	var t: float = s["t"]
	match s["ph"]:
		"up":
			m._set_list("fury")
			m._anim_t = t
			_turned(hero.world - m.world)
			if t >= float(FURY["up"]):
				_part("run")
				s.merge({"v": FURY["v"], "gone": 0.0}, true)
		"run":
			m._set_list("fury")
			m._anim_t = float(FURY["up"]) + fmod(t, float(FURY["run"]))
			if fmod(t, 0.25) < dt:
				hero.kick(3.0)
				burst("trail", m.world)
			var back := _faces_us(-m.face)
			m.art.want("dazed", m.art.side_of(back.x, back.y)[0])
			if _runs(dt, 1.0, hero, FURY):
				return
			if (float(s["gone"]) >= float(FURY["far"]) or _leaves()) and (bool(s["hit"]) or not _gets_breath(hero)):
				_done()
		"dazed":
			_dazed()


# --- what flies and what stays ----------------------------------------------------------------------------------------------------------------------------------------

func burst(kind: String, at: Vector2) -> void:
	bursts.append({"kind": kind, "at": at, "t": 0.0, "dur": 1.4, "n": randf() * 90.0})


## The fight is over: what he threw no longer bars the way.
func over_() -> void:
	# (a tree still in the air comes down, and lies)
	_fly(9.0, m.mgr.hero)
	_rolls_on(9.0, m.mgr.hero)
	if fire != null and fire.has("like") and is_instance_valid(fire["node"]):
		fire["like"].visible = false
		fire["node"].self_modulate.a = 1.0
	broken()
	for q in lying:
		for i in q["tiles"]:
			m.mgr.map.walk[i] = 1
		q["tiles"] = []


## What he has done to his camp, painted: `low` on its floor (the furrow, the holes, what went down, the shadow of a tree coming), else over what stands.
class Painted extends Node2D:
	var f
	var low := false

	func _process(_dt: float) -> void:
		if low and f != null:
			var on: bool = not f.sign_of_tree().is_empty() or not f.sign_of_way().is_empty() or not f.sign_of_swipe().is_empty() or f.s.get("ph", "") == "up"
			if on or has_meta("shade"):
				queue_redraw()
			if on:
				set_meta("shade", true)
			else:
				remove_meta("shade")

	func _draw() -> void:
		if low:
			if f.in_jungle:
				Ground.lay(self, f.scars, _leaf)
			else:
				for i in f.scars.size():
					_scar(f.scars[i], float(i))
			if f.s.get("ph", "") == "up" and f.s.has("tree") and float(f.s["t"]) > 0.55 and float(f.s["t"]) < 1.32:
				_gives(f.s["tree"].lerp(f.m.world, 0.6), (float(f.s["t"]) - 0.55) / 0.75)
			var way: Array = f.sign_of_way()
			if not way.is_empty():
				Marks.path(self, f.m.world, f.m.face, way[0], way[1], way[2])
			var sw: Array = f.sign_of_swipe()
			if not sw.is_empty():
				Marks.bowed(self, f.m.world, f.m.face, -signf(sw[0]), float(SWIPE["r"]) + HERO_R, sw[1])
				Marks.club_shade(self, f.m.world, f.m.face, sw[0], float(SWIPE["r"]), sw[1])
			var c: Array = f.sign_of_tree()
			if not c.is_empty():
				_shade(c[0], f._shown(c[1]), c[2])
			return
		var go: Array = f.sign_of_way()
		if not go.is_empty():
			Marks._flushed(self, {"x": f.m.world.x, "y": f.m.world.y, "way": f.m.face}, 20.0, float(go[0]) * Marks.WC.TILE3 / Marks.WC.CK, 0.0, float(go[1]) * Marks.WC.TILE3 / Marks.WC.CK, f.s["t"], 6.0)
		for q in f.bursts:
			_burst(q)

	func _haunch(w: Vector2, up: float, k: int) -> void:
		if f._things.is_empty():
			f.thing("meat0").free()
		var a: Array = f._things["meat%d" % k]
		Marks._poly(self, PackedVector2Array(range(8).map(func(i): return _p(w) + Vector2(cos(i * TAU / 8.0) * 24.0, sin(i * TAU / 8.0) * 9.0) * (1.0 - up / 260.0))), Color(Marks.DEEP, 0.35))
		draw_texture_rect_region(f._sheet, Rect2(_p(w, up) - Vector2(a[4], a[5]), Vector2(a[2], a[3])), Rect2(a[0], a[1], a[2], a[3]))

	func _p(w: Vector2, up := 0.0) -> Vector2:
		return (Iso.to_screen(w.x, w.y) - Vector2(0, up)).round()

	func _scar(q: Dictionary, n: float) -> void:
		match q["kind"]:
			"track":
				# (torn earth: wet dark soil in the middle, dragged long; along both edges the turf rolled up in ragged strips, its roots hanging out; clods thrown aside,
				# more here, fewer there; and here and there grass he missed)
				var d: Vector2 = q["b"] - q["a"]
				if d.length() < 0.05:
					return
				var u := d.normalized()
				var o := Vector2(-u.y, u.x)
				var wide: float = float(q["w"]) * 0.44
				# (its edge at `x`, 0 to 1 along this piece: the same at a piece's end as at the next one's beginning)
				var edge_at := func(x: float, side: float) -> float: return wide * (0.72 + 0.5 * Marks.h(roundf((n + x) * 4.0), side, 31.0))
				var mid := func(x: float, y: float) -> Vector2: return q["a"] + d * x + o * y
				var out := PackedVector2Array()
				for k in 5:
					out.append(_p(mid.call(k / 4.0, edge_at.call(k / 4.0, 1.0))))
				for k in 5:
					out.append(_p(mid.call(1.0 - k / 4.0, -edge_at.call(1.0 - k / 4.0, 2.0))))
				Marks._poly(self, out, Marks.SOIL[1])
				# (wetter where he pressed hardest; long streaks the way he went)
				for k in 5:
					var y: float = wide * (Marks.h(k, n, 6.0) * 1.2 - 0.6)
					var x: float = Marks.h(k, n, 7.0) * 0.7 - 0.15
					var l: float = 0.45 + 0.6 * Marks.h(k, n, 8.0)
					var th: float = 0.05 + 0.1 * Marks.h(k, n, 9.0)
					Marks._poly(self, PackedVector2Array([_p(mid.call(x, y)), _p(mid.call(x + l * 0.4, y + th)), _p(mid.call(x + l, y + th * 0.3)), _p(mid.call(x + l * 0.6, y - th))]), Marks.SOIL[0] if k < 3 else Marks.SOIL[2])
				# (the turf rolled up)
				for side in [1.0, -1.0]:
					for k in 2:
						if Marks.h(k, n, 10.0 + side) < 0.22:
							continue
						var x0: float = k * 0.5 + 0.08 * Marks.h(k, n, 11.0 + side)
						var x1: float = x0 + 0.34 + 0.3 * Marks.h(k, n, 12.0 + side)
						var y: float = side * (wide * 1.02 + 0.14 * Marks.h(k, n, 13.0 + side))
						var up: float = 5.0 + 6.0 * Marks.h(k, n, 14.0 + side)
						var a0: Vector2 = mid.call(x0, y)
						var a1: Vector2 = mid.call(x1, y + side * 0.08)
						var am: Vector2 = mid.call((x0 + x1) / 2.0, y + side * 0.06)
						var over_: Vector2 = o * side * 0.26
						Marks._poly(self, PackedVector2Array([_p(a0 + over_), _p(am + over_ * 1.3), _p(a1 + over_ * 0.8), _p(a1), _p(a0)]), Marks.DEEP)
						Marks._poly(self, PackedVector2Array([_p(a0), _p(am, up), _p(a1, up * 0.5), _p(a1 + over_ * 0.8), _p(am + over_ * 1.2, up * 0.35), _p(a0 + over_ * 0.7)]), Marks.TURF[1])
						Marks._poly(self, PackedVector2Array([_p(a0), _p(am, up), _p(am + over_ * 0.55, up * 1.1), _p(a0 + over_ * 0.4)]), Marks.TURF[2])
						# (its under side, soil, and the roots out of it)
						Marks._poly(self, PackedVector2Array([_p(a0), _p(am, up), _p(a1, up * 0.5), _p(a1 - over_ * 0.18), _p(am - over_ * 0.3)]), Marks.SOIL[2])
						for r in 3:
							var c: Vector2 = _p(a0.lerp(a1, 0.2 + 0.3 * r), up * 0.5)
							var hang: Vector2 = _p(a0.lerp(a1, 0.2 + 0.3 * r) - over_ * (0.4 + 0.5 * Marks.h(r, n, 15.0 + k))) + Vector2(3.0 * Marks.h(r, n, 16.0) - 1.5, 1.0)
							draw_line(c, hang, Marks.SOIL[3], 1.0)
				for k in 3:
					if Marks.h(k, n, 17.0) < 0.55:
						var side := 1.0 if Marks.h(k, n, 18.0) < 0.5 else -1.0
						_lump(_p(mid.call(Marks.h(k, n, 19.0), side * (wide * 1.5 + 0.9 * Marks.h(k, n, 20.0) ** 2.0))), 2.5 + 5.0 * Marks.h(k, n, 21.0) ** 2.0, Marks.SOIL, k + n)
				if Marks.h(1.0, n, 22.0) < 0.4:
					var c := _p(mid.call(Marks.h(2.0, n, 23.0), wide * (Marks.h(3.0, n, 24.0) - 0.5)))
					_lump(c + Vector2(0, 1), 5.0, Marks.TURF, n)
					for k in 5:
						draw_line(c + Vector2(k * 2.0 - 4.0, 0), c + Vector2(k * 2.8 - 5.6, -5.0 - 5.0 * Marks.h(k, n, 25.0)), Marks.TURF[2 if k % 2 == 0 else 1], 1.0)
				# (and leaves of his, where he has been)
				for k in 3:
					_leaf(mid.call(Marks.h(k, n, 90.0), (wide + 0.9) * 2.0 * (Marks.h(k, n, 91.0) - 0.5)), k + n * 3.0)
			"fell":
				for k in 22:
					var a := TAU * Marks.h(k, n, 92.0)
					_leaf(q["a"] + Vector2(cos(a), sin(a)) * (0.5 + 2.1 * sqrt(Marks.h(k, n, 93.0))), k + n * 5.0)
			"hole":
				var v := PackedVector2Array()
				var u := PackedVector2Array()
				for k in 11:
					var a := TAU * k / 11.0
					var r := 0.75 + 0.5 * Marks.h(k, n)
					v.append(_p(q["a"] + Vector2(cos(a), sin(a)) * r))
					u.append(_p(q["a"] + Vector2(cos(a), sin(a)) * r * 0.66, -3.0))
				Marks._poly(self, v, Marks.SOIL[2])
				Marks._poly(self, u, Marks.DEEP)
				for k in 12:
					var a := TAU * Marks.h(k, n, 6.0)
					_lump(_p(q["a"] + Vector2(cos(a), sin(a)) * (0.9 + 0.8 * Marks.h(k, n, 7.0))), 3.0 + 5.0 * Marks.h(k, n, 8.0), Marks.SOIL, k + n)
			"planks", "sticks":
				for k in (15 if q["kind"] == "planks" else 6):
					var a := TAU * Marks.h(k, n, 9.0)
					var c := _p(q["a"] + Vector2(cos(a), sin(a)) * 1.25 * Marks.h(k, n, 10.0) ** 0.7)
					var b := PI * Marks.h(k, n, 11.0)
					_plank(c, Vector2(cos(b), sin(b) * 0.55) * (8.0 + 18.0 * Marks.h(k, n, 12.0)), Marks.PLANK[k % 4])

	## One leaf of his, lying: a pointed one, its rib, its bit of a shade.
	func _leaf(w: Vector2, id: float) -> void:
		_leaf_on(self, w, id)

	func _leaf_on(on: CanvasItem, w: Vector2, id: float) -> void:
		var c := _p(w)
		var b := TAU * Marks.h(id, 94.0)
		var u := Vector2(cos(b), sin(b) * 0.55) * (4.0 + 3.0 * Marks.h(id, 95.0))
		var o := Vector2(-sin(b), cos(b) * 0.55) * 2.4
		var col: Color = Marks.LEAVES[int(Marks.h(id, 96.0) * 5.99)]
		Marks._poly(on, PackedVector2Array([c - u + Vector2(1, 2), c + o + Vector2(1, 2), c + u + Vector2(1, 2), c - o + Vector2(1, 2)]), Color(Marks.TURF[0], 0.8))
		Marks._poly(on, PackedVector2Array([c - u, c + o, c + u, c - o]), col)
		Marks._poly(on, PackedVector2Array([c - u, c + u, c - o]), col.darkened(0.16))

	func _plank(c: Vector2, u: Vector2, col: Color) -> void:
		var o := u.orthogonal().normalized() * 3.0
		Marks._poly(self, PackedVector2Array([c - u + o + Vector2(0, 3), c + u + o + Vector2(0, 3), c + u * 1.2 + Vector2(0, 3), c + u - o + Vector2(0, 3), c - u - o + Vector2(0, 3)]), Marks.DEEP)
		Marks._poly(self, PackedVector2Array([c - u + o, c + u + o, c + u * 1.2, c + u - o, c - u - o]), col)
		draw_line(c - u - o, c + u - o, Color(col.lightened(0.22)), 1.0)

	func _lump(c: Vector2, r: float, of: Array, n: float) -> void:
		var v := PackedVector2Array()
		for k in 5:
			var b := TAU * k / 5.0 + n
			v.append(c + Vector2(cos(b), sin(b) * 0.7) * r * (0.75 + 0.45 * Marks.h(k, n)))
		Marks._poly(self, v, of[1])
		Marks._poly(self, PackedVector2Array([v[2], v[3], c]), of[mini(3, of.size() - 1)])

	## THE GROUND GIVES round the roots before the tree comes (`k`, 0 to 1): it cracks away from the trunk, and between the cracks the turf lifts.
	func _gives(at: Vector2, k: float) -> void:
		if f.in_jungle:
			_gives_here(at, k)
			return
		for i in 8:
			var a := TAU * (i + 0.5 * Marks.h(i, 3.0)) / 8.0
			var b := TAU * (i + 1.0 + 0.5 * Marks.h((i + 1) % 8, 3.0)) / 8.0
			var far := (2.2 + 1.2 * Marks.h(i, 4.0)) * minf(1.0, k * 1.5)
			# (not into the wood or the water)
			if f._hard(at + Vector2(cos(a), sin(a)) * far * 0.8):
				continue
			var u := Vector2(cos(a), sin(a))
			var v := Vector2(cos(b), sin(b))
			var side := u.orthogonal() * 0.12 * k
			var bend := u.rotated(0.22 * (1.0 if i % 2 == 0 else -1.0)) * far * 0.55
			# (the turf between: up at its inner edge)
			var up := 15.0 * k * k * (0.5 + 0.5 * Marks.h(i, 5.0))
			Marks._poly(self, PackedVector2Array([_p(at + u * far * 0.36), _p(at + v * far * 0.36), _p(at + v * far * 0.36, up), _p(at + u * far * 0.36, up)]), Marks.SOIL[2])
			Marks._poly(self, PackedVector2Array([_p(at + u * far * 0.36, up), _p(at + v * far * 0.36, up), _p(at + v * far * 0.86), _p(at + (u + v) * 0.5 * far), _p(at + u * far * 0.86)]), Marks.TURF[1 + i % 2])
			Marks._poly(self, PackedVector2Array([_p(at + u * 0.2 - side), _p(at + bend - side * 1.5), _p(at + u * far * 1.25), _p(at + bend + side * 1.5), _p(at + u * 0.2 + side)]), Marks.DEEP)

	## The same in his jungle: the earth tears crookedly away from the trunk, brown, never a black ray; and round it the turf comes up in ragged clumps, the nearer the higher.
	func _gives_here(at: Vector2, k: float) -> void:
		var u: float = Marks.WC.TILE3 / Marks.WC.CK
		var p := {"x": at.x, "y": at.y, "way": Vector2.RIGHT}
		for i in 9:
			var a := TAU * (i + 0.7 * Marks.h(i, 3.0)) / 9.0
			var far := (2.1 + 1.6 * Marks.h(i, 4.0)) * minf(1.0, k * 1.5)
			if f._hard(at + Vector2(cos(a), sin(a)) * far * 0.8):
				continue
			var ps: Array = []
			for z in 6:
				var b := a + (Marks.h(i, z, 60.0) - 0.5) * 0.55
				ps.append(Vector2(cos(b), sin(b)) * lerpf(0.25, far, z / 5.0) * u)
			Marks._crack(self, p, ps, 3.0 + 5.0 * k * (0.5 + Marks.h(i, 61.0)), 0.0)
		for i in 17:
			var a := TAU * (i + 0.8 * Marks.h(i, 62.0)) / 17.0
			var out := 0.8 + 1.9 * Marks.h(i, 63.0)
			if f._hard(at + Vector2(cos(a), sin(a)) * out):
				continue
			var up := clampf(k * 1.8 - 0.3 * out, 0.0, 1.0) * (23.0 - 4.5 * out) * (1.0 + 0.12 * sin(k * 46.0 + i * 2.1))
			Marks._slab(self, p, cos(a) * out * u, sin(a) * out * u, 6.0 + 7.0 * Marks.h(i, 64.0), up, a + PI, i + 90.0)

	## THE SHADOW OF A TREE COMING DOWN, in its own shape: its root ball, its trunk, its boughs to the tip; darker and larger, faster and faster, as it nears; twigs of it falling first.
	## (its roots, its trunk, four skirts of boughs, its tip: along it, to its side, tiles; one side, and the other not quite like it)
	const OUT := [[-2.3, 0.12], [-2.75, 0.3], [-2.35, 0.42], [-2.5, 0.78], [-1.95, 0.5], [-1.6, 0.14], [-1.05, 0.15], [-1.2, 1.05], [-0.45, 0.5], [-0.5, 0.92], [0.25, 0.4], [0.2, 0.74], [0.9, 0.28], [0.9, 0.54], [1.6, 0.16], [1.65, 0.3], [2.5, 0.0]]
	const BACK := [[1.75, 0.26], [1.5, 0.18], [1.0, 0.5], [0.8, 0.3], [0.3, 0.8], [0.1, 0.42], [-0.4, 0.86], [-0.6, 0.52], [-1.1, 1.0], [-1.0, 0.16], [-1.6, 0.14], [-1.9, 0.6], [-2.4, 0.72], [-2.3, 0.36], [-2.8, 0.34]]
	## (a tree of the trolls' city: roots, a bare trunk, a broad torn roof of leaves)
	const OUT_J := [[-2.3, 0.12], [-2.75, 0.3], [-2.35, 0.42], [-2.5, 0.78], [-1.95, 0.5], [-1.6, 0.16], [0.0, 0.14], [0.1, 0.62], [-0.18, 1.0], [0.24, 1.12], [0.34, 1.5], [0.78, 1.36], [1.06, 1.62], [1.34, 1.24], [1.78, 1.26], [1.8, 0.8], [2.2, 0.62], [2.12, 0.24], [2.36, 0.0]]
	const BACK_J := [[2.1, 0.3], [2.22, 0.7], [1.74, 0.92], [1.66, 1.36], [1.2, 1.22], [0.92, 1.54], [0.6, 1.2], [0.2, 1.36], [0.22, 0.86], [-0.14, 0.72], [0.08, 0.16], [-1.6, 0.16], [-1.9, 0.6], [-2.4, 0.72], [-2.3, 0.36], [-2.8, 0.24], [-2.35, 0.08]]
	func _shade(at: Vector2, d: Vector2, k: float) -> void:
		var col := Color(Marks.DEEP if not f.in_jungle else Color("#1a1028"), 0.5 + 0.34 * k)
		var o := Vector2(-d.y, d.x)
		# (small while he holds it up; as it comes it grows, faster and faster, to all of it)
		var z := lerpf(0.78, 1.08, k * k)
		var v := PackedVector2Array()
		for q in OUT_J if f.in_jungle else OUT:
			v.append(_p(at + d * q[0] * z + o * q[1] * z))
		for q in BACK_J if f.in_jungle else BACK:
			v.append(_p(at + d * q[0] * z - o * q[1] * z))
		Marks._poly(self, v, col)
		# (what comes down before it: twigs and needles, each with its bit of a shade, the enemy's pink on them, gold at the last; the grass under it jumps)
		var hot := Marks._hot(k)
		for i in int(44.0 * k):
			var x: float = lerpf(-2.2, 2.3, Marks.h(i, 70.0))
			var y: float = (Marks.h(i, 71.0) - 0.5) * 1.9
			var w: Vector2 = at + d * x + o * y
			var fall := fposmod(Marks.h(i, 72.0) + Time.get_ticks_msec() * 0.0021, 1.0)
			var c := _p(w, 90.0 * (1.0 - fall))
			var a := fall * 9.0 + i
			var u := Vector2(cos(a), sin(a) * 0.7) * (6.0 + 6.0 * Marks.h(i, 73.0))
			draw_line(c - u, c + u, Marks.TURF[0], 5.0)
			draw_line(c - u, c + u * 0.4, Marks.PRESSED[i % 3] if hot.a < 0.02 or i % 3 == 0 else hot, 3.0)

	## A BLOW LOST IN HIS TURF: whole boughs' ends of it cut off, their leaves still together, gold, orange or red, turning over as they fall; a clod; dust.
	func _sod(q: Dictionary, t: float, n: float) -> void:
		var way: Vector2 = q.get("way", Vector2.RIGHT)
		var from: Vector2 = _p(q["at"], 70.0)
		for i in 5:
			var life: float = 0.7 + 0.1 * Marks.h(i, n, 3.0)
			if t > life:
				continue
			var sheaf: bool = i < 3
			var v := Vector2(way.x * (90.0 + 60.0 * i) + (Marks.h(i, n) - 0.5) * 190.0, -250.0 - 90.0 * Marks.h(i, n, 2.0))
			var c := (from + Vector2((i - 2) * 12.0, -7.0 * (i % 3)) + v * t + Vector2(0.0, 620.0 * t * t)).round()
			if not sheaf:
				_lump(c + Vector2(0, 2), 10.0 - i, [Marks.DEEP, Marks.DEEP, Marks.DEEP], n + t * 9.0)
				_lump(c, 12.0 - i, Marks.SOIL, n + t * 9.0)
				continue
			var turn: float = v.angle() + t * (6.0 if i % 2 == 0 else -8.0)
			var big: float = [1.0, 0.76, 0.6][i]
			# (a clump of one colour: nine broad leaves out of one stalk, dark under them first, so that it stands off the ground and off him)
			var of: Array = [[0, 1, 4], [2, 3, 0], [3, 5, 2]][int(Marks.h(i, n, 11.0) * 2.99)]
			for z in 2:
				for k in 9:
					var a: float = turn + (k - 4) * 0.34 + 0.2 * (Marks.h(k, n, 8.0 + i) - 0.5)
					var l: float = (21.0 + 9.0 * Marks.h(k, n, 4.0 + i) + (6.0 if k % 2 == 0 else 0.0)) * big
					var u := Vector2(cos(a), sin(a))
					var o := u.orthogonal() * (4.8 if z == 1 else 6.6) * big
					Marks._poly(self, PackedVector2Array([c, c + u * l * 0.5 - o, c + u * (l if z == 1 else l + 2.5), c + u * l * 0.5 + o]), Marks.DEEP if z == 0 else Marks.LEAVES[of[k % 3]])
			_lump(c - Vector2(cos(turn), sin(turn)) * 3.0, 6.0 * big, Marks.SOIL, n + i)
		if t < 0.3:
			for i in 6:
				var a := TAU * Marks.h(i, n, 9.0)
				draw_circle((from + Vector2(cos(a), sin(a) * 0.6) * (10.0 + 90.0 * t)).round(), 8.0 * (1.0 - t / 0.3), Marks.DUST[2 + i % 2])

	func _burst(q: Dictionary) -> void:
		var t: float = q["t"]
		var n: float = q["n"]
		var p := {"x": q["at"].x, "y": q["at"].y, "a": 0}
		match q["kind"]:
			"trail":
				Marks._dust(self, p, 0.0, 0.0, t, 3, 22.0, 15.0, n)
				Marks._shed(self, p, 0.0, 0.0, 70.0, t, 9, 40.0, n)
			"dust":
				Marks._dust(self, p, 0.0, 0.0, t, 7, 34.0, 18.0, n)
				Marks._thrown(self, p, 0.0, 0.0, t, 6, 40.0, 44.0, n)
			"crash":
				Marks._dust(self, p, 0.0, 0.0, t, 12, 70.0, 26.0, n)
				Marks._thrown(self, p, 0.0, 0.0, t, 16, 100.0, 120.0, n)
				Marks._shed(self, p, 0.0, 0.0, 170.0, t, 44, 110.0, n)
			"leaves":
				Marks._shed(self, p, 0.0, 0.0, 230.0, t, 7, 34.0, n)
			"needles":
				for i in 16:
					var k := t / (0.7 + 0.5 * Marks.h(i, n))
					if k < 1.0:
						var c := _p(q["at"] + Vector2(Marks.h(i, n, 2.0) - 0.5, Marks.h(i, n, 3.0) - 0.5) * 2.0, 170.0 * Marks.h(i, n, 4.0) * (1.0 - k * k))
						var u := Vector2(cos(t * 8.0 + i), sin(t * 6.0 + i)) * 4.0
						draw_line(c - u, c + u, Marks.TURF[i % 3], 2.0)
			"planks", "sticks":
				var big: bool = q["kind"] == "planks"
				Marks._dust(self, p, 0.0, 0.0, t, 5, 36.0, 17.0, n)
				for i in (14 if big else 6):
					var k := t / (0.5 + 0.35 * Marks.h(i, n))
					if k < 1.0:
						var a := TAU * Marks.h(i, n, 2.0)
						var c := _p(q["at"] + Vector2(cos(a), sin(a)) * (0.4 + 2.2 * Marks.h(i, n, 3.0)) * k, (70.0 + 130.0 * Marks.h(i, n, 4.0)) * 4.0 * k * (1.0 - k) * 0.6)
						var b := t * (6.0 + 8.0 * Marks.h(i, n, 5.0)) + i
						_plank(c, Vector2(cos(b), sin(b)) * (8.0 + 15.0 * Marks.h(i, n, 6.0)), Marks.PLANK[i % 4])
			"torn":
				Marks._dust(self, p, 0.0, 0.0, t, 10, 56.0, 24.0, n)
				Marks._thrown(self, p, 0.0, 0.0, t, 26, 100.0, 130.0, n)
			"tree":
				Marks._dust(self, p, 0.0, 0.0, t, 14, 90.0, 25.0, n)
				Marks._thrown(self, p, 0.0, 0.0, t, 18, 100.0, 90.0, n)
				for i in 26:
					var k := t / (0.6 + 0.5 * Marks.h(i, n))
					if k < 1.0:
						var a := TAU * Marks.h(i, n, 2.0)
						var c := _p(q["at"] + Vector2(cos(a), sin(a)) * 3.0 * Marks.h(i, n, 3.0) * k, 120.0 * k * (1.0 - k) * (0.5 + Marks.h(i, n, 4.0)))
						var u := Vector2(cos(t * 9.0 + i), sin(t * 7.0 + i)) * 4.0
						draw_line(c - u, c + u, Marks.TURF[i % 3], 2.0)
			"crumbs":
				Marks._thrown(self, p, 0.0, 0.0, t, 4, 16.0, 30.0, n)
			"meat":
				# (end over end out of his hand; it bounces, twice; and lies there)
				var k := minf(1.0, t / 1.05)
				var up := 0.0
				if t < 0.5:
					up = 74.0 * (1.0 - t / 0.5) + 300.0 * (t / 0.5) * (1.0 - t / 0.5)
				elif t < 0.85:
					up = 150.0 * ((t - 0.5) / 0.35) * (1.0 - (t - 0.5) / 0.35)
				elif t < 1.05:
					up = 44.0 * ((t - 0.85) / 0.2) * (1.0 - (t - 0.85) / 0.2)
				_haunch(q["at"] + FLUNG * k, up, int(t * 16.0) % 8 if k < 1.0 else 0)
				for b in [0.5, 0.85]:
					if t > b and t < b + 0.4:
						var g: Vector2 = q["at"] + FLUNG * b / 1.05
						for i in 7:
							var a := TAU * (i + Marks.h(i, n)) / 7.0
							var u: float = (t - b) / 0.4
							_lump(_p(g + Vector2(cos(a), sin(a)) * 0.7 * u, 60.0 * u * (1.0 - u)), 4.0 * (1.0 - u * 0.6), Marks.SOIL, i)
			"gnaw":
				# (end over end, high over his shoulder; it bounces once, and lies: chief_jungle_ground.gd draws it from then on)
				var hop := (t - 0.5) / GNAW_HOPS
				if hop < 1.0:
					var up := 74.0 * (1.0 - t / 0.5) + 380.0 * (t / 0.5) * (1.0 - t / 0.5) if t < 0.5 else 72.0 * hop * (1.0 - hop)
					var w: Vector2 = q["at"].lerp(q["to"], minf(1.0, 0.92 * t / 0.5 if t < 0.5 else 0.92 + 0.08 * hop))
					Marks._poly(self, PackedVector2Array(range(8).map(func(i): return _p(w) + Vector2(cos(i * TAU / 8.0) * 26.0, sin(i * TAU / 8.0) * 8.0) * (1.0 - up / 320.0))), Color(Marks.DEEP, 0.32))
					Ground.put(self, "gnaw%d" % (int(t * (17.0 if t < 0.5 else 9.0)) % 8), _p(w, up))
				if t > 0.5:
					Marks._thrown(self, {"x": q["at"].lerp(q["to"], 0.92).x, "y": q["at"].lerp(q["to"], 0.92).y, "a": 0}, 0.0, 0.0, t - 0.5, 5, 24.0, 26.0, n)
			"nick":
				var foot := _p(q["at"])
				for i in 5:
					var a := TAU * Marks.h(i, n, 50.0)
					var out := (14.0 + 26.0 * Marks.h(i, n, 51.0)) * t / 0.5
					_lump((foot + Vector2(cos(a) * out, sin(a) * out * 0.5 - (150.0 + 90.0 * Marks.h(i, n, 52.0)) * t * (1.0 - t / 0.46))).round(), 4.4 - 0.7 * i, Marks.SOIL, i + n)
				for i in 8:
					var a := TAU * Marks.h(i, n, 53.0)
					var out := (12.0 + 34.0 * Marks.h(i, n, 54.0)) * t / 0.5
					var c := foot + Vector2(cos(a) * out, sin(a) * out * 0.5 - (170.0 + 130.0 * Marks.h(i, n, 55.0)) * t * (1.0 - t / 0.55))
					var u := Vector2.from_angle(a + t * 14.0) * (3.0 + 2.5 * Marks.h(i, n, 56.0))
					draw_line((c - u).round(), (c + u).round(), Marks.MEADOW[i % 3], 1.0)
			"sod":
				_sod(q, t, n)
			"clods":
				Marks._thrown(self, p, 0.0, 0.0, t, 7, 46.0, 52.0, n)
			"steam":
				# (off the hot meat: thin, pale, soon gone)
				for i in 3:
					var k := (t - 0.12 * i) / 0.8
					if k > 0.0 and k < 1.0:
						var c := _p(q["at"], 78.0 + 56.0 * k) + Vector2(sin(k * 5.0 + i * 2.0 + n) * 6.0 + (i - 1) * 9.0, 0.0)
						draw_circle(c.round(), 3.0 + 6.0 * k, Color(0.93, 0.9, 0.86, 0.5 * (1.0 - k)))
