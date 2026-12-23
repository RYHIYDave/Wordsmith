## THE WARDEN WEARS THE PRISON (floor 1's boss, a new body and a fight of his own): the switch, his pictures, his rules. OFF till the owner's yes to
## his film; `--wardenanew=1` turns it on for a run (main.gd). His painter and his moves: src/art/warden_prison.ts, warden_prison_moves.ts (baked by
## tools/warden_prison_bake.ts). With it off the old Warden and his moves (monster_moves.gd) are as they were.
##   THE SLAM (his plain blow): both hands over his horns, down before him 0.75 s on. He turns after the hero for the first 0.42 s and then no more.
##   THE GATE (act1/warden_gate.gd): he drives the stone upright into the floor; his hall is cut in two, and the half the hero stands in is struck by
##     the wall of spikes RED seconds on. First at 75% of his life, then every EVERY seconds. He knows it and makes for the door himself; but whoever
##     stands near him gets his slam first, and that costs him a second and a half. Under it he loses 12% of his life and lies 2.5 s.
extends RefCounted

const FleshAnew := preload("res://scripts/fleshmancer_anew.gd")
const Gate := preload("res://scripts/act1/warden_gate.gd")

static var WARDEN_ANEW := false

const DRAWN := "warden_anew"
const KEEP_MS := 3000
## (src/art/warden_prison_moves.ts: the pictures of each move, 30 a second; LIE to RISE he lies)
const FPS := 30.0
const SLAM := {"n": 47, "hit": 0.75, "aims": 0.42, "near": 2.9, "from": 0.4, "to": 3.75, "half": 1.2, "after": 1.15}
const GATE := {"n": 67, "hit": 0.667}
const LIE := 12
const LIES := 14
const PINNED_N := 56
## (tiles a second; how quickly he turns, radians a second, walking and with the stone over him)
const PACE := 2.2
const TURN := 5.0
const TURN_UP := 2.6
const FIRST_AT := 0.75
const EVERY := 27.0
const LOSES := 0.12
const LIES_FOR := 2.5

static var _lists = null
## (for the checks and the film: what he did and when: [seconds, what])
static var told: Array = []

var act = null
var gate = null
var clock := 0.0
var wait := 0.8
var due := 0.0
var last_blow := -9.0
var slams := 0
var gates := 0
var _late := 0.0
## (his pace round to where he looks: the way he is seen facing)
var look := Vector2(1, 0)


static func figure_of(figure: String) -> String:
	return DRAWN if WARDEN_ANEW and figure == "warden" else figure


static func lists_of() -> Variant:
	if _lists == null:
		_lists = JSON.parse_string(FileAccess.get_file_as_string("res://assets/monsters/%s_lists.json" % DRAWN))[DRAWN]
	return _lists


## His pictures are one byte a dot, as the Fleshmancer's are (fleshmancer_anew.gd ink).
static func dress(m) -> void:
	var s: Sprite2D = m._sprite
	if s.material == null or not s.material.has_meta("clips"):
		s.material = FleshAnew.ink("res://assets/monsters/%s_ink.png" % DRAWN)
	FleshAnew.part(m, m.mgr.hero if m.mgr != null else null)


func begun(m) -> void:
	m.speed = PACE
	look = m.face
	m.art.keep_ms = KEEP_MS


func _tell(what: String) -> void:
	told.append([clock, what])


func _gate(m):
	if gate == null or not is_instance_valid(gate):
		gate = Gate.new()
		gate.rules = self
		gate.boss = m
		gate.mgr = m.mgr
		m.mgr.stands.add_child(gate)
	return gate


func step(m, dt: float, hero) -> void:
	clock += dt
	var g = _gate(m)
	wait = maxf(0.0, wait - dt)
	_hold(m)
	# (one staggered or stunned in the middle of a move stands again: monster.gd break_off)
	if act != null and m.state == "chase" and act["id"] == "slam":
		act = null
	if act != null:
		m.state = "act"
		_acting(m, dt, hero, g)
		return
	m.state = "chase"
	if not hero.alive or hero.untouched():
		m._set_list("idle")
		return
	var to: Vector2 = hero.world - m.world
	var d := to.length()
	if g.phase == "red" or g.phase == "falls":
		_out_of_it(m, dt, hero, g, d)
		return
	if g.phase == "none" and m.life <= m.max_life * FIRST_AT and clock >= due and not g.closed():
		_late += dt
		# (he strikes it from where he can still make the door himself, if nobody keeps him; and with the hero in his own half)
		var far: float = g.way_to_door(m.world)
		var may: float = (g.red_secs() - 1.3) * PACE
		if clock - last_blow > 0.75 and ((far <= may and g.side_of(m.world) == g.side_of(hero.world)) or _late > 7.0):
			_begin(m, "gate")
			return
		if far > may and d > SLAM["near"]:
			_walk(m, dt, g.flow_door(m.world))
			return
	if d <= SLAM["near"] and wait <= 0.0 and m.mgr.sees(m.world, hero.world):
		_begin(m, "slam")
		return
	if d > 2.2:
		_walk(m, dt, to / d if d < 2.5 else m.mgr.flow_dir(m.world))
	else:
		_turn(m, to, dt * TURN)
		m._set_list("idle")


## THE HALF IS RED: he makes for the door; but he cannot let a chance go by.
func _out_of_it(m, dt: float, hero, g, d: float) -> void:
	var mine: bool = g.phase == "red" and g.is_red(m.world)
	if mine and d <= SLAM["near"] and g.is_red(hero.world):
		_begin(m, "slam")
		return
	var want: Vector2 = g.stand_off()
	if m.world.distance_to(want) > 0.35:
		_walk(m, dt, g.flow_out(m.world))
	else:
		_turn(m, g.door - m.world, dt * TURN)
		m._set_list("idle")


func _walk(m, dt: float, way: Vector2) -> void:
	if way == Vector2.ZERO:
		m._set_list("idle")
		return
	m._go(dt, way, 1.0, false, true)
	m._set_list("walk")
	m.face = look
	_turn(m, way, dt * TURN)


func _turn(m, to: Vector2, most: float) -> void:
	if to.length() > 0.01:
		look = look.rotated(clampf(look.angle_to(to), -most, most))
	m.face = look


## The way his picture faces, of the eight there are: what is struck is what is seen struck.
func seen() -> Vector2:
	return Vector2.from_angle(roundf(look.angle() / (PI / 4.0)) * PI / 4.0)


func _begin(m, id: String) -> void:
	act = {"id": id, "t": 0.0}
	m.state = "act"
	_tell(id)
	if id == "gate":
		gates += 1
		_late = 0.0


func _acting(m, dt: float, hero, g) -> void:
	var t0: float = act["t"]
	var t: float = t0 + dt
	act["t"] = t
	match act["id"]:
		"slam":
			if t < SLAM["aims"]:
				_turn(m, hero.world - m.world, dt * TURN_UP)
			if t0 < SLAM["hit"] and t >= SLAM["hit"]:
				_slam(m, hero, g)
			if t >= SLAM["n"] / FPS:
				act = null
				wait = SLAM["after"]
		"gate":
			if t0 < GATE["hit"] and t >= GATE["hit"]:
				m.mgr.sfx.play("heavyKick", -3.0)
				hero.kick(4.0)
				var foot: Vector2 = m.world + seen() * 1.33 + Vector2(-seen().y, seen().x) * 0.5
				g.crack(foot, 0)
				g.dust(foot, 9, 1.0)
				g.begin()
			if t >= GATE["n"] / FPS:
				act = null
		"pinned":
			if t >= _pinned_long():
				act = null
				wait = 0.5
				_tell("up again")


static func _pinned_long() -> float:
	return LIE / FPS + LIES_FOR + (PINNED_N - LIE - LIES) / FPS


## THE STONE COMES DOWN, on the hero or on the floor.
func _slam(m, hero, g) -> void:
	slams += 1
	last_blow = clock
	var way := seen()
	var at: Vector2 = m.world + way * 3.2
	m.mgr.sfx.play("heavyKick", 0.0)
	g.crack(at, 1)
	g.dust(at, 12, 1.25)
	var to: Vector2 = hero.world - m.world
	var on := to.dot(way)
	var off := absf(to.cross(way))
	hero.kick(5.0)
	if hero.alive and on >= SLAM["from"] and on <= SLAM["to"] and off <= SLAM["half"] and m.mgr.sees(m.world, hero.world):
		var had: float = hero.life + hero.barrier
		m.fear_move = "swing"
		m.harm_hero(hero, m._roll())
		m.fear_move = ""
		if hero.life + hero.barrier < had:
			hero.knock(to.normalized() if to.length() > 0.1 else way, 1.1)
			_tell("slam hits")


## HIS OWN WALL ON HIM (act1/warden_gate.gd).
func struck_down(m) -> void:
	act = {"id": "pinned", "t": 0.0}
	m.state = "act"
	_tell("pinned")
	m._take(m.max_life * LOSES, "phys", false, false, [], false, false)


func shown(m) -> Dictionary:
	if m.dead:
		return {"list": "pinned", "i": mini(int(m._dead_for * FPS), LIE + 1)}
	if act == null:
		return {}
	var f := int(float(act["t"]) * FPS + 0.001)
	if act["id"] != "pinned":
		return {"list": act["id"], "i": f}
	if f < LIE:
		return {"list": "pinned", "i": f}
	var lying: float = float(act["t"]) - LIE / FPS
	if lying < LIES_FOR:
		return {"list": "pinned", "i": LIE + int(lying * 10.0) % LIES}
	return {"list": "pinned", "i": mini(PINNED_N - 1, LIE + LIES + int((lying - LIES_FOR) * FPS))}


## (his line and his bar are seen through his own bars)
func seen_by(_m) -> bool:
	return true


func died(m) -> void:
	_tell("dead")
	if gate != null and is_instance_valid(gate):
		gate.over()
	m.speed = PACE


## What he may show next, read in ahead: from the side he is seen from and the two beside it.
var _asked := 0.0
func _hold(m) -> void:
	if clock < _asked:
		return
	_asked = clock + 0.2
	for turn: float in [0.0, 0.7854, -0.7854]:
		var f := look.rotated(turn)
		var s: int = m.art.side_of(f.x, f.y, true)[0]
		m.art.want("idle", s)
		if act == null or turn == 0.0:
			m.art.want("slam", s)
		if turn == 0.0 and (m.life < m.max_life * 0.8 or (gate != null and gate.phase != "none")):
			m.art.want("gate", s)
			m.art.want("pinned", s)
