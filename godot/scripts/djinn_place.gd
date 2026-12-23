## HIS PLACE: the oasis town's square, the old lamp on its heap in the middle (desert.gd begun; behind djinn.gd DJINN, off). Laid with the
## floor, asleep; his pictures are fetched as the hero nears; the hero in the square, he comes up out of the lamp (djinn_fight.gd).
extends Node

const Iso := preload("res://scripts/iso.gd")
const Monster := preload("res://scripts/monster.gd")
const NAME := "The Fire Djinn"
const NEAR := 30.0
const MEETS := 11.5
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
	ms.boss_recs.append({"m": d, "def": DEF, "figure": fig, "drawn": fig})
	P.m = ms.remake(ms.boss_recs[-1])
	P._mine()
	main_._place.add_child(P)
	return P


func _mine() -> void:
	m.set_meta("no_shadow", true)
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
		return
	if D != null or m.dead:
		return
	var far: float = hero.world.distance_to(end)
	if far < NEAR and not _asked:
		_asked = true
		for f in ["body_0", "body_1", "body_2", "body_3", "body_4", "things", "flame", "tongue", "tones", "puff"]:
			ResourceLoader.load_threaded_request("res://assets/djinn/%s.png" % f)
	if far < MEETS and hero.alive and not held and room.grow(-1.0).has_point(hero.world):
		meet()


## He is met: his body made, his fires lit, and the fight begun.
func meet() -> void:
	make()
	F = load("res://scripts/djinn_fight.gd").new()
	D.add_child(F)
	F.begin(D, m, room)


func make() -> void:
	D = load("res://scripts/djinn.gd").new()
	D.begin(main, hero, self)


func _away() -> void:
	if D != null and is_instance_valid(D):
		D.leave()
	D = null
	F = null


func _exit_tree() -> void:
	_away()
