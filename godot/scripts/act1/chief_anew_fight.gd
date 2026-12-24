## THE TROLL CHIEFTAIN'S FIGHT, NEW (CHIEF_ANEW, chief_anew.gd; off): warchief.gd hands his acts here while the switch is on. As it was
## drawn: docs/audit/2026-12-23/chieftain-anew/his_fight_drawn.png. His end in stone stays.
##   THE SWIPE, his plain blow, about half of all he does: the tree flat across, right to left or back; whoever is before him within its length as it passes is
##     struck. Behind him, or gone round with it, nobody. Nothing hits the ground.
##   A GREAT MOVE between swipes, none twice within 14 s:
##   THE SOMERSAULT SLAM and THE RUSH as they were (warchief.gd acting).
##   THE HILL: he draws head, arms and legs in (that is the warning) and rolls at the hero, faster as he goes. What stands on the clearing's floor goes down
##     under him and stays down. Into what does not give (the great stone, the wood's edge, the river's bank, a thrown tree): he sits dazed 2 s.
##   THE UPROOTING: to the wood's edge, where he is seen; his own tree driven in; another torn out and thrown where the hero stands (never nearer than some three
##     tiles: close by him is the safe place); it lies there and bars the way till the fight is over, or till he himself comes down on it. What stands between (the
##     palisade, a hide) takes it once.
##   THE MEAL, once, at half his life: he goes to his fire and eats, three bites, each giving him 4% of his life; two blows on the side of the hand that holds it,
##     or one great one, and it is out of his hand. Then THE FURY: up, a roar, and once, blind and straight; dazed too, if he meets what does not give.
##   HIS TURF: most of a blow is lost in it but while he stands open (TURF). His life is what it was.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Marks := preload("res://scripts/act1/chief_anew_marks.gd")
const Chained := preload("res://scripts/chained.gd")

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
## (his painter's moments: src/art/chief_anew_moves.ts UP, MEAL, FURY, DAZED)
const SWIPE := {"from": 0.42, "to": 0.66, "r": 4.0, "mult": 0.42, "knock": 1.2}
const HILL := {"in": 0.72, "out": 0.6, "v0": 3.0, "acc": 9.0, "v": 10.0, "far": 10.0, "body": 1.35, "front": 1.05, "turn": 9.85, "room": 4.2, "mult": 1.0, "knock": 3.0}
const DAZED := {"long": 2.6}
const UP := {"plant": 0.4, "out": 1.3, "aims": 1.95, "thrown": 2.16, "takes": 2.92, "long": 3.3, "flies": 0.62, "half": 2.1, "wide": 0.75, "most": 3, "mult": 0.9}
const MEAL := {"sits": 0.5, "bite": 1.2, "bites": 3, "flung": 0.45, "share": 0.04, "great": 0.03}
const FURY := {"up": 0.55, "run": 0.5, "v": 7.5, "far": 11.0, "mult": 1.0, "knock": 3.0}
## HE IS A HILL: a blow on him goes for the most part into his turf (leaves fly), so much of it goes through; drawn in, hardly any. Whole it lands while he is
## open: dazed; stuck after his somersault; reared up after his rush; at his meal; and after a swipe, for a moment, from the side the tree came from.
const TURF := {"through": 0.22, "hill": 0.1, "swipe": 0.8}
const HERO_R := 0.3

## HIS SOUNDS, each by a name of its own, borrowed: [the game's, how loud (dB), how deep (1: as it is)]. One act, one sound.
const SOUNDS := {
	"chief_swipe": ["atkClub", 0.0, 0.7], "chief_slam": ["explode", -2.0, 0.8], "chief_rush": ["golem_boulder", -5.0, 1.25],
	"chief_curls": ["ledge_crumble", -7.0, 0.65], "chief_rolls": ["golem_boulder", 1.0, 1.0], "chief_crash": ["explode", 0.0, 0.7], "chief_wood_breaks": ["break_wood", -6.0, 0.7],
	"chief_plants": ["hit", -4.0, 0.6], "chief_uproots": ["ledge_crumble", 0.0, 0.5], "chief_throws": ["atkClub", -2.0, 0.55], "chief_tree_lands": ["colossus_tentacle_slam", -3.0, 0.7],
	"chief_bites": ["flesh_tear", -8.0, 0.45], "chief_meat_gone": ["hit", -5.0, 0.8], "chief_roars": ["boss_roar", 0.0, 0.82],
}
static var _things := {}
static var _sheet: Texture2D = null

var m
var W
## (what the act he makes keeps: `ph` its part, `t` seconds into it)
var s := {"ph": "", "t": 0.0, "hit": false, "last": 0.0}
var since := 0
var order: Array = GREAT.duplicate()
var _open_t := 0.0
var _open_way := 1.0
var _leaf_t := 0.0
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
var lying: Array = []
var flying := {}
var ground: Node2D = null
var over: Node2D = null
var scars: Array = []
var bursts: Array = []
var own_tree: Sprite2D = null


static func say(on, name: String) -> void:
	var q: Array = SOUNDS[name]
	var sfx = on.mgr.sfx
	sfx.last_player = null
	sfx.play(q[0], q[1])
	if sfx.last_player != null:
		sfx.last_player.pitch_scale *= float(q[2])


static func thing(name: String) -> Sprite2D:
	if _things.is_empty():
		_things = JSON.parse_string(FileAccess.get_file_as_string("res://assets/monsters/chief_anew_things.json"))
		_sheet = load("res://assets/monsters/chief_anew_things.png")
	var n := Sprite2D.new()
	n.texture = _sheet
	n.region_enabled = true
	n.centered = false
	n.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	turn_to(n, name)
	return n


static func turn_to(n: Sprite2D, name: String) -> void:
	var q: Array = _things[name]
	n.region_rect = Rect2(q[0], q[1], q[2], q[3])
	n.offset = -Vector2(q[4], q[5])


## His camp looked over, once, as he first does anything in it.
func _init(boss, rules) -> void:
	m = boss
	W = rules
	var look = m.mgr.perils.look if m.mgr.perils != null else null
	if look == null or look.stands == null:
		return
	ground = Painted.new()
	ground.f = self
	ground.low = true
	look.flat_layer.add_child(ground)
	over = Painted.new()
	over.f = self
	over.z_index = 49
	look.stands.add_child(over)
	var map = m.mgr.map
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


## How much of a blow of the hero's goes through to him now.
func through(over_time: bool) -> float:
	var ph := str(s.get("ph", ""))
	if W.act == null:
		if _open_t > 0.0 and _at_open_side():
			return 1.0
	else:
		var a: Dictionary = W.acts()[int(W.act["i"])]
		var id := str(a["id"])
		if ph == "dazed" or (id == "warchief:meal" and ph in ["sits", "eats", "flung"]):
			return 1.0
		if id in ["warchief:slam", "warchief:rush"] and float(W.act["t"]) > float(a["hit"]):
			return 1.0
		if id == "warchief:swipe" and _open_t > 0.0 and _at_open_side():
			return 1.0
		if id in ["warchief:hill", "warchief:fury"] and ph in ["in", "roll"]:
			return TURF["hill"]
	if not over_time and _leaf_t <= 0.0:
		_leaf_t = 0.35
		burst("trail", m.world + (m.mgr.hero.world - m.world).normalized() * 0.7)
	return TURF["through"]


func _at_open_side() -> bool:
	return W.from_figure(m.world, m.face, 1, m.mgr.hero.world).y * _open_way < 0.3


# --- which move next ------------------------------------------------------------------------------------------------------------------------------------------

func tick(dt: float, hero) -> void:
	_open_t -= dt
	_leaf_t -= dt
	_tree_t -= dt
	_whole_fire()
	if not m.dead and (W.act == null or str(W.acts()[int(W.act["i"])]["id"]) == "warchief:slam" and float(W.act["t"]) > 1.02) and not m.mgr.clear(m.world.x, m.world.y, 0.42):
		_steps_free(dt)
	_fly(dt, hero)
	for q in bursts:
		q["t"] = float(q["t"]) + dt
	bursts = bursts.filter(func(q): return float(q["t"]) < float(q["dur"]))
	if over != null and is_instance_valid(over):
		over.queue_redraw()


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
	say(m, "chief_wood_breaks")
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
	n.self_modulate.a = 0.0 if on else 1.0
	if on:
		for k in ["texture", "region_enabled", "region_rect", "centered", "offset", "position", "scale", "texture_filter", "flip_h"]:
			q.set(k, n.get(k))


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
	for a in [0.0, 0.45, -0.45, 0.9, -0.9]:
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
			return _room(W.Stoker.FRAMES[W.Stoker.nearest_frame(hero.world - m.world)]["f"], true) >= 3.0 * less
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


## (true: this act is all this script's; the slam and the rush are warchief.gd's own)
func acting(a: Dictionary, t0: float, t1: float, dt: float, hero) -> bool:
	match str(a["id"]):
		"warchief:swipe": _swipe(t0, t1, hero)
		"warchief:hill": _hill(dt, hero)
		"warchief:uproot": _uproot(dt, hero)
		"warchief:meal": _meal(dt, hero)
		"warchief:fury": _fury(dt, hero)
		_:
			# (his rush too goes through what is only wood)
			if str(a["id"]) == "warchief:rush" and t1 > 1.05 and t1 < float(a["hit"]) + 0.2:
				_breaks(m.world + m.face * 0.9, 0.8)
			# (up again soon after his great blow)
			if t1 > float(a["hit"]) + 0.45:
				W.act["rate"] = 1.35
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
	return not c.is_empty() and (not flying.is_empty() or float(s["t"]) > 2.15) and W.near_line(q, c[0] - c[1] * float(UP["half"]), c[0] + c[1] * float(UP["half"])) < float(UP["wide"]) + HERO_R + pad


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
		"roll":
			s["v"] = minf(HILL["v"], float(s["v"]) + float(HILL["acc"]) * dt)
			m._set_list("roll")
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
			if float(s["t"]) >= float(HILL["out"]):
				_done()
		"dazed":
			_dazed()


## On along the way he faces, over what goes down, into the hero once; true: he has struck what does not give.
func _runs(dt: float, body: float, hero, K: Dictionary) -> bool:
	var left := float(s["v"]) * dt
	while left > 0.0:
		var d := minf(0.12, left)
		left -= d
		_breaks(m.world, body)
		_breaks(m.world + m.face * 0.7, body * 0.7)
		if _hard(m.world + m.face * 1.05) or _hard(m.world + m.face * 0.5):
			_crash(hero)
			return true
		m.world += m.face * d
		s["gone"] = float(s["gone"]) + d
		var last: Vector2 = scars[-1]["b"] if not scars.is_empty() and scars[-1]["kind"] == "track" and s.get("track", false) else m.world
		if not s.get("track", false):
			s["track"] = true
			scars.append({"kind": "track", "a": m.world, "b": m.world, "w": body})
		elif m.world.distance_to(scars[-1]["a"]) > 0.55:
			scars.append({"kind": "track", "a": last, "b": m.world, "w": body})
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


## (he keeps to his clearing: past its edge, and still going, he stops)
func _leaves() -> bool:
	if fire == null:
		return false
	var off: Vector2 = m.world - fire["at"]
	return off.length() > 5.2 and off.dot(m.face) > 0.0


func _crash(hero) -> void:
	say(m, "chief_crash")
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
	if is_instance_valid(q["node"]):
		q["node"].visible = false
		q["node"].set_meta("down", true)
	scars.append({"kind": "planks" if q["wide"] else "sticks", "a": q["at"], "b": q["at"], "w": 1.0})
	burst("planks" if q["wide"] else "sticks", q["at"])
	say(m, "chief_wood_breaks")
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
			all.append([c, {"tree": q["at"], "node": q["node"], "of": q, "stand": st, "f": f}])
	all.sort_custom(func(a, b): return a[0] < b[0])
	for k in mini(4, all.size()):
		var way := _way(all[k][1]["stand"])
		if all[k][1]["stand"].distance_to(m.world) < 0.5 or (not way.is_empty() and way.size() <= 18):
			return all[k][1]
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
	var k := func(p: Vector2) -> Vector2i: return Vector2i(roundi(p.x * 2.0), roundi(p.y * 2.0))
	var from: Vector2i = k.call(m.world)
	var end: Vector2i = k.call(to)
	var before := {from: from}
	var line: Array = [from]
	var free := {}
	var open := func(c: Vector2i) -> bool:
		if not free.has(c):
			free[c] = c == end or _fits(Vector2(c) * 0.5)
		return free[c]
	while not line.is_empty() and before.size() < 1600:
		var c: Vector2i = line.pop_front()
		if c == end:
			var out: Array = [to]
			while before[c] != c:
				c = before[c]
				if before[c] != c:
					out.push_front(Vector2(c) * 0.5)
			return out
		for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1), Vector2i(1, 1), Vector2i(-1, -1), Vector2i(1, -1), Vector2i(-1, 1)]:
			var n: Vector2i = c + d
			if before.has(n) or not open.call(n) or (d.x != 0 and d.y != 0 and not (open.call(c + Vector2i(d.x, 0)) and open.call(c + Vector2i(0, d.y)))):
				continue
			before[n] = c
			line.append(n)
	return []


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
	var left: float = 2.8 * dt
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
			m.art.want("uproot", m.art.side_of(m.face.x, m.face.y)[0])
		return
	var t0 := t - dt
	m._set_list("uproot")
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
	if t0 < 0.95 and t >= 0.95:
		say(m, "chief_uproots")
	if t0 < float(UP["out"]) and t >= float(UP["out"]):
		s["of"]["gone"] = true
		if is_instance_valid(s["node"]):
			s["node"].visible = false
		scars.append({"kind": "hole", "a": s["tree"] - m.face * 0.35, "b": s["tree"], "w": 1.0})
		ground.queue_redraw()
		burst("torn", s["tree"] - m.face * 0.4)
		hero.kick(6.0)
	if t < float(UP["aims"]):
		# (never at his own feet: close by him is the safe place, and the tree does not pen him in)
		var to: Vector2 = hero.world - m.world
		var far: float = to.length()
		while far < 3.4 and not _hard(m.world + to.normalized() * (far + 0.2)):
			far += 0.2
		s["at"] = m.world + to.normalized() * far
	if t0 < float(UP["thrown"]) and t >= float(UP["thrown"]):
		say(m, "chief_throws")
		_throw(m.world - m.face * 1.2, s["at"], hero)
	if t0 < float(UP["takes"]) and t >= float(UP["takes"]):
		broken()
	if t >= float(UP["long"]):
		_done()


## Where a thrown tree would come down now, and how near that is (0 to 1): its shadow; [] none.
func coming() -> Array:
	if not flying.is_empty():
		return [flying["to"], flying["f"], 0.45 + 0.55 * float(flying["t"]) / float(UP["flies"])]
	if m != null and is_instance_valid(m) and m.state == "act" and s.get("ph", "") == "up" and float(s["t"]) > 1.55 and float(s["t"]) < float(UP["thrown"]) and s.has("at"):
		return [s["at"], (s["at"] - m.world).normalized(), 0.45 * (float(s["t"]) - 1.55) / 0.61]
	return []


func _throw(from: Vector2, to: Vector2, _hero) -> void:
	var f: Vector2 = (to - from).normalized()
	flying = {"from": from, "to": to, "f": f, "t": 0.0, "node": thing("fly0"), "stops": null}
	# (what stands between takes it: the palisade, a hide, near before the one it was meant for)
	for q in pieces:
		if q["kind"] == "wood" and q["wide"]:
			var back: Vector2 = q["at"] - to
			if back.length() < 2.6 and back.dot(-f) > 0.15 and absf(back.x * f.y - back.y * f.x) < 1.15:
				flying["stops"] = q
				flying["to"] = q["at"]
				break
	over.add_child(flying["node"])


func _fly(dt: float, hero) -> void:
	if flying.is_empty():
		return
	flying["t"] = float(flying["t"]) + dt
	var k: float = minf(1.0, float(flying["t"]) / float(UP["flies"]))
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
	elif not m.dead and W.open_to(hero) and W.near_line(hero.world, at - f * float(UP["half"]), at + f * float(UP["half"])) < float(UP["wide"]) + HERO_R:
		_strike(hero, UP["mult"], 1.5, at - f)
	_lies(at, f, hero)


## It lies where it fell, and bars the way.
func _lies(at: Vector2, f: Vector2, hero) -> void:
	var kk := posmod(roundi(rad_to_deg(f.angle()) / 45.0), 8)
	var n := thing("lie%d" % kk)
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
	for o in [Vector2(-1.15, -1.15), Vector2(-1.5, -0.8), Vector2(-0.8, -1.5), Vector2(-1.6, -1.6), Vector2(-1.8, 0.2), Vector2(0.2, -1.8), Vector2(1.6, -0.6), Vector2(-0.6, 1.6)]:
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
				m.art.want("meal", m.art.side_of(m.face.x, m.face.y)[0])
				_part("sits")
		"sits":
			m._set_list("meal")
			m._anim_t = t
			if t >= float(MEAL["sits"]):
				_part("eats")
		"eats":
			var u := fmod(t, float(MEAL["bite"]))
			m._set_list("meal")
			m._anim_t = float(MEAL["sits"]) + u
			if t > 0.3 and lost > 0.5:
				var r: Vector2 = W.from_figure(m.world, m.face, 1, hero.world)
				if lost >= m.max_life * float(MEAL["great"]):
					s["blows"] = 2
				elif r.y > -0.25:
					s["blows"] = int(s["blows"]) + 1
			if int(s["blows"]) >= 2:
				say(m, "chief_meat_gone")
				burst("meat", m.world + Vector2(0.9, -0.5))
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
				_part("flung")
		"flung":
			m._set_list("meal")
			m._anim_t = float(MEAL["sits"]) + float(MEAL["bite"]) + minf(t, float(MEAL["flung"]))
			if t >= float(MEAL["flung"]):
				furious = true
				_done()
				m._cd = 0.0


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
			if float(s["gone"]) >= float(FURY["far"]) or _leaves():
				_done()
		"dazed":
			_dazed()


# --- what flies and what stays ----------------------------------------------------------------------------------------------------------------------------------------

func burst(kind: String, at: Vector2) -> void:
	bursts.append({"kind": kind, "at": at, "t": 0.0, "dur": 1.4, "n": randf() * 90.0})


## The fight is over: what he threw no longer bars the way.
func over_() -> void:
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
	const PLANK := [Color("#70503e"), Color("#5c4036"), Color("#86644a"), Color("#4a3230")]
	var f
	var low := false

	func _process(_dt: float) -> void:
		if low and f != null and (not f.coming().is_empty() or has_meta("shade")):
			queue_redraw()

	func _draw() -> void:
		if low:
			for i in f.scars.size():
				_scar(f.scars[i], float(i))
			var c: Array = f.coming()
			if c.is_empty():
				remove_meta("shade")
			else:
				set_meta("shade", true)
				_shade(c[0], c[1], c[2])
			return
		for q in f.bursts:
			_burst(q)

	func _p(w: Vector2, up := 0.0) -> Vector2:
		return (Iso.to_screen(w.x, w.y) - Vector2(0, up)).round()

	func _scar(q: Dictionary, n: float) -> void:
		match q["kind"]:
			"track":
				# (grass pressed flat, and where he bit into it the soil torn up, never the same twice, clods at both its sides)
				var d: Vector2 = q["b"] - q["a"]
				if d.length() < 0.05:
					return
				var o := Vector2(-d.y, d.x).normalized() * float(q["w"]) * 0.6
				Marks._poly(self, PackedVector2Array([_p(q["a"] + o), _p(q["b"] + o), _p(q["b"] - o), _p(q["a"] - o)]), Color(0.16, 0.13, 0.05, 0.3))
				for b in 3:
					var c: Vector2 = q["a"] + d * Marks.h(b, n, 6.0) + o * (Marks.h(b, n, 7.0) * 1.7 - 0.85)
					var big: float = 0.24 + 0.3 * Marks.h(b, n, 8.0)
					for lay in 2:
						var v := PackedVector2Array()
						for k in 9:
							var a := TAU * k / 9.0
							var r: float = big * (0.7 + 0.6 * Marks.h(k, n + b * 13)) * (1.0 if lay == 0 else 0.6)
							v.append(_p(c + d.normalized() * cos(a) * r * 1.5 + o.normalized() * sin(a) * r * 0.8, 0.0 if lay == 0 else 1.0))
						Marks._poly(self, v, Marks.SOIL[2 - lay])
				for k in 3:
					var w: Vector2 = q["a"] + d * Marks.h(k, n, 3.0) + o * (1.0 if k % 2 == 0 else -1.0) * (0.9 + 0.4 * Marks.h(k, n, 4.0))
					_lump(_p(w), 3.0 + 4.0 * Marks.h(k, n, 5.0), Marks.SOIL if k < 2 else Marks.STRAW, k + n)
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
					_plank(c, Vector2(cos(b), sin(b) * 0.55) * (8.0 + 18.0 * Marks.h(k, n, 12.0)), PLANK[k % 4])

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

	## THE SHADOW OF A TREE COMING DOWN, in its own shape: its root ball, its trunk, its boughs to the tip; darker and smaller as it nears.
	func _shade(at: Vector2, d: Vector2, k: float) -> void:
		var col := Color(Marks.DEEP, 0.2 + 0.5 * k)
		var o := Vector2(-d.y, d.x)
		var z := 1.5 - 0.5 * k
		var v := PackedVector2Array()
		for q in [[-2.4, 0.15], [-2.5, 0.6], [-1.9, 0.5], [-1.6, 0.16], [-0.9, 0.18], [-0.7, 0.95], [0.1, 0.62], [0.2, 0.78], [1.0, 0.42], [1.1, 0.54], [2.4, 0.0]]:
			v.append(_p(at + d * q[0] * (0.8 + 0.2 * z) + o * q[1] * z))
		for q in [[1.1, 0.54], [1.0, 0.42], [0.2, 0.78], [0.1, 0.62], [-0.7, 0.95], [-0.9, 0.18], [-1.6, 0.16], [-1.9, 0.5], [-2.5, 0.6], [-2.4, 0.15]]:
			v.append(_p(at + d * q[0] * (0.8 + 0.2 * z) - o * q[1] * z))
		Marks._poly(self, v, col)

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
						_plank(c, Vector2(cos(b), sin(b)) * (8.0 + 15.0 * Marks.h(i, n, 6.0)), PLANK[i % 4])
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
				# (end over end out of his hand, and down)
				var k := minf(1.0, t / 0.75)
				var w: Vector2 = q["at"] + Vector2(1.4, -1.0) * k
				var c := _p(w, 84.0 * (1.0 - k) + 190.0 * k * (1.0 - k))
				var a: Array = f._things.get("meat%d" % (int(t * 18.0) % 8 if k < 1.0 else 2), []) if not f._things.is_empty() else []
				if a.is_empty():
					f.thing("meat0").free()
				else:
					draw_texture_rect_region(f._sheet, Rect2(c - Vector2(a[4], a[5]), Vector2(a[2], a[3])), Rect2(a[0], a[1], a[2], a[3]))
