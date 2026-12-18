## THE GLADIATOR'S KIT, THE BASE WITH SWORD AND SHIELD (heroes/gladiator_class.gd: his switch, his class, his moves, where each number
## came from). OFF; `--gladiator=1 --cls=gladiator` plays him. His blows through the game's own (hero.gd _strike, _blast, hit_monster).
##   GLADIUS THRUST (tap): what is nearly straight before him struck (the Strike's own blow, narrower). Each hit of it wins the crowd's
##     favour (on_hit): 1, or 3 if STYLISH (for now: landed within 1 s after a sidestep).
##   THE CROWD'S FINISHER (hold): with the favour full (30), every enemy within 2 tiles struck for 180% (hero._blast), the favour spent;
##     not full, nothing, nothing paid, "Not yet" told in cyan.
##   SIDESTEP (swipe): the plain roll.
## A STAND-IN: the Warrior's clips and pictures; it never goes live.
extends "res://scripts/heroes/kit.gd"

const GL := preload("res://scripts/heroes/gladiator_class.gd")

var favour := 0.0
var _since_step := 99.0
var _deny := 0.0
## (for the check)
var finishers := 0
var stylish_hits := 0
var last_finish := {}


func _init(hero) -> void:
	super(hero, GL.BODY)
	cls = "gladiator"


func is_full() -> bool:
	return favour >= float(GL.TUNE["full"])


func on_hit(_m, i: int, _dmg: float) -> void:
	if i != 0 or splashing:
		return
	var stylish: bool = _since_step <= float(GL.TUNE["after"])
	if stylish:
		stylish_hits += 1
	var was := favour
	favour = minf(float(GL.TUNE["full"]), favour + float(GL.TUNE["stylish"] if stylish else GL.TUNE["hit"]))
	if stylish:
		_say({"t": "glStylish", "x": h.world.x, "y": h.world.y})
	if was < float(GL.TUNE["full"]) and is_full():
		_say({"t": "glFull", "x": h.world.x, "y": h.world.y})


func _step_own(dt: float) -> void:
	_since_step += dt
	_deny = maxf(0.0, _deny - dt)


func _use_skill(i: int, at: Vector2) -> void:
	if i == 1 and str(_def(1)["kind"]) == "favour" and not is_full():
		if _deny <= 0.0:
			_deny = 0.8
			h._tell({"t": "text", "x": h.world.x, "y": h.world.y, "text": "Not yet", "color": "#9ff6ff"})
		return
	super(i, at)


func _deliver(i: int, from: Vector2, to: Vector2, frac: float, primary: bool) -> void:
	var r: Dictionary = h.loadout.r(i)
	var def := _def(i)
	var way := to - from
	way = way / way.length() if way.length() >= 0.01 else h.face
	var each: float = frac * float(r["count_dmg"])
	var echo := not primary
	var kind := str(def["kind"])
	h._cast(i, kind, from, way, echo)
	if primary:
		h._time_word_sound(i)
	if kind == "melee":
		for k in int(r["count"]):
			if k == 0:
				h._strike(i, from, way, each, 0, echo, float(def["range"]))
			else:
				_after(0.13 * k, func() -> void: h._strike(i, from if echo else h.world, way, each, k, echo, float(def["range"])))
	elif kind == "favour":
		if primary and not is_full():
			return
		var rad: float = float(def["radius"]) * float(r["size"])
		var spent := favour
		if primary:
			favour = 0.0
		finishers += 1
		h.sfx.play("power", linear_to_db(0.9))
		h.kick(3.0)
		_say({"t": "glFinish", "x": from.x, "y": from.y, "r": rad})
		var hits: int = h._blast(i, from, rad, each, "slam", true, -2.0)
		last_finish = {"spent": spent, "hits": hits}
	if primary and float(r["echo"]) > 0.0 and kind == "melee":
		var again := func() -> void: _deliver(i, from, to, float(h.loadout.r(i)["echo"]), false)
		h._echo_of(i, kind, from, way, again)
	if primary:
		_used(i, from, way, frac, true)


# THE SIDESTEP: the plain roll (roll.gd ROLL)
func _use_evasive(at: Vector2, way: Vector2) -> void:
	var def := _def(2)
	at = _evasive_at(at, way)
	if not _pay_evasive():
		return
	_face(at)
	h.sfx.play("dodge", -4.0)
	var x0: Vector2 = h.world
	var dir: Vector2 = (at - h.world).normalized()
	h._cast(2, "roll", x0, dir)
	h._boons(2)
	h._time_word_sound(2)
	h.last.dodge_surge(x0)
	var end := x0
	var go := 0.0
	while go < float(def["range"]):
		var n: Vector2 = end + dir * 0.15
		if not h._clear(n.x, n.y):
			break
		end = n
		go += 0.15
	move = {"from": x0, "to": end, "t": 0.0, "dur": float(GL.TUNE["secs"])}
	h._act = "lunge"
	h._invuln = maxf(h._invuln, 0.06)


func _move_step(dt: float) -> void:
	move["t"] = float(move["t"]) + dt
	if float(move["t"]) <= float(GL.TUNE["safe"]):
		h._invuln = maxf(h._invuln, 0.06)
	var k := clampf(float(move["t"]) / float(move["dur"]), 0.0, 1.0)
	h.world = (move["from"] as Vector2).lerp(move["to"], 1.0 - (1.0 - k) * (1.0 - k))
	if k >= 1.0:
		move = {}
		h._act = ""
		_anim_t = 0.0
		_since_step = 0.0


func _own_picture(side: int) -> Array:
	if not move.is_empty():
		var n: int = h.art.count(side, 40)
		if n <= 0:
			return []
		return [40, mini(n - 1, floori(float(move["t"]) / float(move["dur"]) * n))]
	return []
