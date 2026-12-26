## WHAT THE TWO HAVE IN COMMON in their fight as it was drawn (duet.gd): run somewhere quickly; begin an act of theirs by its name, facing where it is told;
## let go of one. Each is an act1.gd kind as before; its gait, its blows' weight and words, its slowing and stopping are act1.gd's.
extends "res://scripts/act1/act1.gd"

const Pair := preload("res://scripts/pair_anew.gd")
const Duet := preload("res://scripts/act2/pair/duet.gd")
## (they do not call out: monster.gd call_out)
const CALLS := {}

var duet = null
var _go = null
## So many times the life they have as painted today: their fight is to last 80 to 120 s (it lasted 27 without).
const LIFE := 5.0
## (the other fallen: it has taken up the other's tool; its pictures with it)
var armed := false


## Its lists with the other's tool in them: {"idle": ..., "walk": ...}.
func with_tool() -> Dictionary:
	return {}


## (how far into its cry it is, seconds: `mourns`; less than 0: not crying)
var _cry_at := -1.0

func _show(m) -> void:
	if _cry_at >= 0.0 and duet != null and duet.grieves(m):
		m._set_list(CRIES[m.kind][0])
		m._anim_t = _cry_at
		return
	if (armed or get("bare") == true) and m.state != "act":
		m._set_list(with_tool()["walk" if mode == "walk" else "idle"])
		m._anim_t = gt
		return
	super(m)


## Taken up: from here on it fights with that.
func take_up(m) -> void:
	armed = true
	m._cd = 0.5


func spawned(m) -> void:
	duet = Duet.of(m)
	m.max_life = roundf(m.max_life * LIFE)
	m.life = roundf(m.life * LIFE)


func doing() -> String:
	return str(acts()[act["i"]]["id"]) if act != null else ""


func own_sound(_m, _id: String) -> bool:
	return true


func flash_k(_m) -> float:
	return 0.0


func go(m, to: Vector2, pace: float) -> void:
	_go = {"to": to, "pace": pace, "t": 0.0, "from": m.world}


func going() -> bool:
	return _go != null


func stop_going() -> void:
	_go = null


## Act `id` begun now, facing `f`.
func begin(m, id: String, hero, f: Vector2) -> void:
	stop_going()
	var A := acts()
	for i in A.size():
		if str(A[i]["id"]) == id:
			start_act(m, A, i, hero)
			if f.length() > 0.01:
				m.face = f.normalized()
				act["hand"] = hand_of(gait()["trueBack"], m.face, m.art)
			return


## Out of the act it is in, standing.
func let_go(m) -> void:
	act = null
	m.state = "chase"
	_to("stand")
	m._set_list(with_tool()["idle"] if armed or get("bare") == true else "idle", true)
	m._cd = maxf(m._cd, 0.45)


## Carried on its way (true while it goes): straight there, round nothing: the hall is open.
func _goes(m, dt: float) -> bool:
	if _go == null:
		return false
	_go["t"] = float(_go["t"]) + dt
	var to: Vector2 = _go["to"] - m.world
	var pace: float = float(_go["pace"]) * m.slow()
	var step := pace * dt
	if to.length() <= step + 0.05 or float(_go["t"]) > 2.4:
		_go = null
		_to("stand")
		return false
	var was: Vector2 = m.world
	m.face = to.normalized()
	slide(m, m.face * step)
	if m.world.distance_to(was) < step * 0.2 and float(_go["t"]) > 0.3:
		_go = null
		_to("stand")
		return false
	m.state = "chase"
	if mode != "walk":
		_to("walk")
	gt += dt * minf(pace, 5.0) / float(gait()["pace"])
	return true


## The other has just fallen (duet.gd GRIEF): it draws back from where it lies, that nothing hides it, its eyes on it; rears up and cries, holds so, trembling, and comes down.
const BACK_FOR := 0.75
## (as it cries: his claws thrown up, as to cut a line; her wings, as to rise: [the list, how far into it it is held])
const CRIES := {"scraper": ["cut", 0.4], "quill": ["takeoff", 0.43]}

func mourns(m, dt: float) -> void:
	var to: Vector2 = duet._lies - m.world
	if to.length() > 0.2:
		m.face = to.normalized()
	m.state = "chase"
	gt += dt
	var u: float = duet.clock - duet._left_at
	var how: Array = CRIES[m.kind]
	m.art.want(how[0], m.art.side_of(m.face.x, m.face.y)[0])
	var clear := 3.6 if m.kind == "scraper" else 2.8
	if u < BACK_FOR and to.length() < clear:
		var was: Vector2 = m.world
		slide(m, -m.face * 4.4 * dt)
		if m.world.distance_to(was) < 1.5 * dt:
			# (something behind it: aside)
			slide(m, m.face.orthogonal() * 4.4 * dt)
		if mode != "walk":
			_to("walk")
		_show(m)
		return
	if mode != "stand":
		_to("stand")
	if not m.art.has(how[0]) or u < 0.6:
		_show(m)
		return
	var long: float = m.art.length(how[0])
	var top: float = how[1]
	# (up in a third of a second, held trembling, and down again the way it went up)
	var k := top * clampf((u - BACK_FOR) / 0.35, 0.0, 1.0)
	if u > BACK_FOR + 0.35:
		k = top + 0.03 * sin(u * 24.0)
	if u > duet.GRIEF - 0.4:
		k = top * clampf((duet.GRIEF - u) / 0.4, 0.0, 1.0)
	_cry_at = k * long


func died(m) -> void:
	if duet != null:
		duet.fell(m)
