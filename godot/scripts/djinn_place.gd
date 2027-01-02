## HIS PLACE: the oasis town's square, the old lamp on its heap in the middle (desert.gd begun; behind djinn.gd DJINN, off). Laid with the
## floor, asleep; his pictures are fetched as the hero nears; the hero in the square, he comes up out of the lamp (djinn_fight.gd).
extends Node

const Iso := preload("res://scripts/iso.gd")
const Monster := preload("res://scripts/monster.gd")
const BossCine := preload("res://scripts/boss_cine.gd")
const NAME := "The Fire Djinn"
const NEAR := 30.0
const MEETS := 9.5
const DEF := {"kind": "djinn", "name": NAME, "life": 100, "dmgMin": 10, "dmgMax": 10, "speed": 0.0, "radius": 1.25, "range": 10, "windup": 1.0, "cooldown": 1.0,
	"xp": 1350, "ranged": false, "projSpeed": 0, "keepMax": 0, "element": "fire", "aoe": 0, "minDepth": 99, "weight": 0, "size": "boss"}
const XP := 8600.0

var main
var hero
var town
var end := Vector2.ZERO
var m
var D = null
var F = null
## what the djinn asks of the place he fights in: the point his places are told from (64 dots over the lamp), who stands, the ground
## under them, and the looks that take his light
var arena := Vector2.ZERO
var stands: Node2D
var under: Node2D
var lit: Array:
	get:
		return town.lit
## for the checks and the films: he waits
var held := false
var room := Rect2()
var _asked := false
var jars: Array = []
var _map := {}
## the strings his entrance has let fall: their pieces and how far, and which lanterns lie with them (boss_cines/djinn.gd)
var fallen: Array = []
var low := {}
## where his entrance's camera stood as it ended: [place, zoom]
var eye_from: Array = []


static func lay(main_, at: Vector2) -> Node:
	var P = load("res://scripts/djinn_place.gd").new()
	P.name = "DjinnPlace"
	P.main = main_
	P.hero = main_.hero
	P.town = main_.desert
	P.end = at
	P.arena = Iso.to_screen(at.x, at.y) - Vector2(0, 64)
	P.stands = P.town.stands
	P.under = P.town.flats
	for r in main_.map.rooms:
		if r.get("kind", "") == "boss":
			P.room = Rect2(r["x"], r["y"], r["w"], r["h"])
	var ms = main_._monsters
	var fight = load("res://scripts/djinn_fight.gd")
	var d := {"id": 990023, "kind": "djinn", "name": NAME, "x": at.x, "y": at.y, "r": DEF["radius"], "fx": 0.7, "fy": 0.7, "life": fight.LIFE, "maxLife": fight.LIFE,
		"dmgMin": fight.HARM["fists"], "dmgMax": fight.HARM["fists"], "speed": 0.0, "elite": false, "champion": false, "boss": true, "state": "sleep", "packId": -77, "xp": XP,
		"words": [], "half": [], "carries": [], "a1": {}}
	# (his picture is his own, djinn.gd: the monster is only what the game's blows know him by; it needs any figure of the floor's)
	var fig: String = ms._figures.keys()[0]
	ms.boss_recs.append({"m": d, "def": DEF, "figure": fig, "drawn": fig, "own": true})
	P.m = ms.remake(ms.boss_recs[-1])
	P._mine()
	main_._place.add_child(P)
	return P


func _mine() -> void:
	m.set_meta("no_shadow", true)
	m.set_meta("no_lock_ring", true)
	m.set_meta("own_eye", true)
	m.held_in = true
	m.h2.place = self


func _process(_dt: float) -> void:
	if not is_instance_valid(hero) or not is_instance_valid(town):
		return
	# (the hero fell and fights again: the floor has laid him anew, main.gd _retry_wake)
	if not is_instance_valid(m) or m.is_queued_for_deletion():
		_away()
		for q in main._monsters.list:
			if is_instance_valid(q) and q.kind == "djinn" and not q.dead:
				m = q
				_mine()
				_jars_again()
		return
	m.set_meta("meet", 0.01 if held else MEETS)
	if D != null or m.dead:
		return
	var far: float = hero.world.distance_to(end)
	if far < NEAR and not _asked:
		_asked = true
		for f in ["body_0", "body_1", "body_2", "body_3", "body_4", "things", "flame", "tongue", "tones", "puff"]:
			ResourceLoader.load_threaded_request("res://assets/djinn/%s.png" % f)
		_lay_jars()
	# (a jar broken before he is met: its water runs away between the stones)
	for j in jars:
		if F == null and int(j["prop"]["state"]) != 0 and not j.has("spilt"):
			j["spilt"] = true
			_pic(j["s"], "shard_%d" % j["k"])
	# (the floor's doors say when he is met, and open his entrance: doors.gd, boss_cine.gd; without it, and again after a fall, he is up out
	# of his lamp at once, and waits till they let him)
	if BossCine.takes(m):
		return
	if main._doors._met and hero.alive and not held:
		meet()


## He is met: his body made, his fires lit, and the fight begun.
func meet(out := false) -> void:
	main._doors._met = true
	# (one fight of his at a time)
	if F != null and is_instance_valid(F):
		return
	if D == null:
		make()
	F = load("res://scripts/djinn_fight.gd").new()
	D.add_child(F)
	F.begin(self, out)


func make() -> void:
	D = load("res://scripts/djinn.gd").new()
	D.begin(main, hero, self)


func strings_back() -> void:
	for q in fallen:
		if is_instance_valid(q["n"]):
			q["n"].offset.y = q["was"]
			q["n"].visible = true
	if is_instance_valid(town):
		for i in low:
			town.lamp_down(i, false)
	fallen = []
	low = {}


func _away() -> void:
	strings_back()
	if D != null and is_instance_valid(D):
		D.leave()
	D = null
	F = null


func _exit_tree() -> void:
	_away()


# --- the bazaar's water jars about the square ---
func _pic(s: Sprite2D, name: String) -> void:
	var q: Array = _map["things"][name]
	s.region_rect = Rect2(q[0], q[1], q[2], q[3])
	s.position = Vector2(float(q[4]) * s.scale.x, q[5]).round()


func _lay_jars() -> void:
	if not jars.is_empty():
		return
	_map = JSON.parse_string(FileAccess.get_file_as_string("res://assets/djinn/djinn.json"))
	var map = main._monsters.map
	for p in load("res://scripts/djinn_fight.gd").JARS:
		var w := Iso.to_world(arena + p)
		var tx := int(floor(w.x))
		var ty := int(floor(w.y))
		if not map.walkable(tx, ty):
			continue
		var prop := {"kind": "urn", "state": 0, "tx": tx, "ty": ty, "x": tx + 0.5, "y": ty + 0.5, "i": map.props.size(), "solid": true}
		map.props.append(prop)
		map.walk[ty * map.w + tx] = 0
		var n := Node2D.new()
		n.position = Iso.to_screen(tx + 0.5, ty + 0.5)
		var s := Sprite2D.new()
		s.centered = false
		s.region_enabled = true
		s.texture = load("res://assets/djinn/things.png")
		s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		s.scale.x = 1.0 if jars.size() % 2 else -1.0
		n.add_child(s)
		_pic(s, "jar_%d" % (jars.size() % 3))
		stands.add_child(n)
		jars.append({"prop": prop, "at": n.position, "n": n, "s": s, "k": jars.size() % 3})


## (fought again: every jar stands whole)
func _jars_again() -> void:
	for j in jars:
		j.erase("spilt")
		j.erase("his")
		j["prop"]["state"] = 0
		j["prop"]["solid"] = true
		main._monsters.map.walk[int(j["prop"]["ty"]) * main._monsters.map.w + int(j["prop"]["tx"])] = 0
		_pic(j["s"], "jar_%d" % j["k"])
