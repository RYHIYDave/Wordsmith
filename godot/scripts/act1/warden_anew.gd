## THE WARDEN WEARS THE PRISON (floor 1's boss, a new body and a fight of his own): the switch, his pictures, his rules. OFF till the owner's yes to
## his film; `--wardenanew=1` turns it on for a run (main.gd). His painter and his moves: src/art/warden_prison.ts, warden_prison_moves.ts (baked by
## tools/warden_prison_bake.ts). With it off the old Warden and his moves (monster_moves.gd) are as they were.
##   THE SLAM (his plain blow): both hands over his horns, down before him 0.75 s on. He turns after the hero for the first 0.42 s and then no more.
##     Now and then, and always for a crowd, THE SIDE: flat, from his right all the way round to his left.
##   THE GATE (act1/warden_gate.gd): he drives the stone upright into the floor; his hall is cut in two, and the half the hero stands in is struck by
##     the wall of spikes RED seconds on. First at 75% of his life, then every EVERY seconds, never while somebody is chained. He knows it and makes for
##     the door himself; but whoever stands near him gets his slam first, and that costs him a second and a half. Under it he loses 12% of his life and
##     lies 2.5 s.
##   THE PRISONERS (act1/warden_prisoner.gd): at 65% and at 35% he beats on his own door, and four of his hall's cells spring open. They go for whoever is
##     nearest, him too, and he beats them off.
##   THE CHAIN (act1/warden_chain.gd): a shackle flung ahead of the way the hero goes, a block at its other end. His answer to one who keeps away from him.
##   THE BARS of his own door, five of them, in a fan: only for one who stays far off while the chain is not to hand.
##   HIS END (act1/warden_end.gd).
extends RefCounted

const FleshAnew := preload("res://scripts/fleshmancer_anew.gd")
const Gate := preload("res://scripts/act1/warden_gate.gd")
const Chain := preload("res://scripts/act1/warden_chain.gd")
const Prisoner := preload("res://scripts/act1/warden_prisoner.gd")
const End := preload("res://scripts/act1/warden_end.gd")
const Hall := preload("res://scripts/act1/warden2_hall.gd")
const Iso := preload("res://scripts/iso.gd")
const FreePlace := preload("res://scripts/free_place.gd")

static var WARDEN_ANEW: bool = preload("res://scripts/late_flags.gd").of("act1/warden_anew", "WARDEN_ANEW", false)

const DRAWN := "warden_anew"
const KEEP_MS := 2500
## (src/art/warden_prison_moves.ts: the pictures of each move, 30 a second; LIE to RISE he lies)
const FPS := 30.0
const SLAM := {"n": 47, "hit": 0.75, "aims": 0.42, "near": 2.9, "from": 0.4, "to": 3.75, "half": 1.2, "after": 0.9, "dmg": 0.7}
const SIDE := {"n": 49, "from": 0.567, "to": 0.967, "aims": 0.4, "reach": 3.45, "after": 0.9, "dmg": 0.6}
const GATE := {"n": 67, "hit": 0.667}
const BEATS := {"n": 51, "hit": 1.067, "at": [0.65, 0.35], "count": 4}
const FLING := {"n": 51, "hit": 0.8, "aims": 0.72, "near": 2.6, "far": 8.8, "every": 15.0, "dmg": 0.35}
const IRONS := {"n": 51, "hit": 0.8, "aims": 0.68, "near": 4.2, "far": 11.0, "every": 4.5, "dmg": 0.45, "speed": 10.0, "count": 5, "apart": 0.2}
const ACTS := [{"id": "slam"}, {"id": "side"}, {"id": "gate"}, {"id": "beats"}, {"id": "fling"}, {"id": "irons"}, {"id": "pinned"}]
const FAR_OFF := 4.2
const FAR_FOR := 1.1
const LIE := 12
const LIES := 14
const PINNED_N := 56
## (tiles a second; how quickly he turns, radians a second, walking and with the stone over him)
const PACE := 2.2
const TURN := 5.0
const TURN_UP := 2.6
const FIRST_AT := 0.75
const LIFE := 4.2
const EVERY := 27.0
const LOSES := 0.12
const LIES_FOR := 2.5

## HOW HIS FIGHT SOUNDS (docs/audit/2026-12-24/sounds/warden/HOW.md: the owner's yes of 23 Dec to that track): his own pieces carry their level and are
## played at 0; what of the game's own is heard in his hall is a little lower, his prisoners and his cells without their bright ends. From his scene
## or his first step till his key has turned, or he is gone (sfx.gd `mix`).
const DRESS := {
	"step_stone": ["step_stone", -5.0], "swing": ["swing", -1.0], "hit": ["hit", -1.0], "hurt": ["hurt", -1.0], "whirl": ["whirl", -1.0], "dodge": ["dodge", -1.0],
	"lunge": ["lunge", -1.0], "slam": ["slam", -3.0], "crit": ["crit", -1.0], "warrior_grunt": ["warrior_grunt", -1.0], "amb_f1": ["amb_f1", -1.0],
	"bones_hurt": ["warden_boneshurt", 0.0], "bones_death": ["warden_bonesdeath", 0.0], "monster_die": ["monster_die", -1.0],
	"gate_fall": ["warden_hallgate", 0.0], "gate_rise": ["gate_rise", -1.0], "rare": null,
	# (the game's own roar as a boss wakes: he has cried out already, with his own voice)
	"boss_roar": null,
}


static func dress_sounds(m, on: bool) -> void:
	if m != null and is_instance_valid(m) and m.mgr != null and m.mgr.sfx != null:
		m.mgr.sfx.mix = DRESS if on else {}


## One of his sounds, `secs` from now.
static func later(on: Node, secs: float, sfx, name: String, db := 0.0) -> void:
	var tw := on.create_tween()
	tw.tween_interval(secs)
	tw.tween_callback(func() -> void: sfx.play(name, db))


static var _lists = null
static var _shader: Shader = null
## (for the checks and the film: what he did and when: [seconds, what])
static var told: Array = []

var act = null
var gate = null
var chain = null
var end = null
var clock := 0.0
var wait := 0.8
var due := 0.0
## (no great move before this)
var quiet := 0.0
var last_blow := -9.0
var slams := 0
var gates := 0
var calls := 0
var chained_n := 0
var cd_chain := 5.0
var cd_irons := 0.0
var dead: Array = []
var _far := 0.0
var _late := 0.0
var _side_last := 0
var _angry := 0.0
var _hero_was := Vector2.INF
var _hero_v := Vector2.ZERO
var _him_flow := PackedInt32Array()
var _him_flow_at := -9.0
var _me = null
var _blow_was = null
var _own := false
## (his pace round to where he looks: the way he is seen facing)
var look := Vector2(1, 0)


static func figure_of(figure: String) -> String:
	return DRAWN if WARDEN_ANEW and figure == "warden" else figure


static func lists_of() -> Variant:
	if _lists == null:
		_lists = JSON.parse_string(FileAccess.get_file_as_string("res://assets/monsters/%s_lists.json" % DRAWN))[DRAWN]
	return _lists


## His pictures are one byte a dot, as the Fleshmancer's are (fleshmancer_anew.gd ink). And A HIT LIGHTS HIM ONLY WHERE THE BLADE LANDS: a round of him
## on the side the blow came from, never the whole of him.
static func dress(m) -> void:
	var s: Sprite2D = m._sprite
	if s.material == null or not s.material.has_meta("clips"):
		var mat := FleshAnew.ink("res://assets/monsters/%s_ink.png" % DRAWN)
		if _shader == null:
			_shader = Shader.new()
			var code: String = mat.shader.code
			code = code.replace("varying vec2 world;", "varying vec2 world;\nuniform vec2 lit_at = vec2(0.0);\nuniform float lit = 0.0;")
			code = code.replace("0) * tint;", "0) * tint;\n\tif (lit > 0.0 && COLOR.a > 0.5) {\n\t\tfloat far = length((floor(world / 2.0) * 2.0 - lit_at) * vec2(1.0, 1.15));\n\t\tCOLOR.rgb = mix(COLOR.rgb, vec3(1.0, 0.97, 0.9), far < 15.0 * lit ? 0.8 : (far < 28.0 * lit ? 0.35 : 0.0));\n\t}")
			_shader.code = code
		mat.shader = _shader
		s.material = mat
	FleshAnew.part(m, m.mgr.hero if m.mgr != null else null)
	var on: bool = m._flash > 0.0 and not m.dead
	s.material.set_shader_parameter("lit", 1.0 if on else 0.0)
	if on and m.mgr != null and m.mgr.hero != null:
		var to: Vector2 = Iso.to_screen(m.mgr.hero.world.x, m.mgr.hero.world.y) - Iso.to_screen(m.world.x, m.world.y)
		var from: Vector2 = to.normalized() * Vector2(30, 20) if to.length() > 1.0 else Vector2.ZERO
		s.material.set_shader_parameter("lit_at", (m.global_position + Vector2(0, -52) + from).round())


## (his own way of being lit by a blow, dress: the whole picture is never whitened)
func flash_k(_m) -> float:
	return 0.0


func begun(m) -> void:
	_me = m
	m.speed = PACE
	# (his life for this fight: 60 to 90 s of it)
	m.max_life = roundf(m.max_life * LIFE)
	m.life = roundf(m.life * LIFE)
	look = m.face
	m.art.keep_ms = KEEP_MS
	m.tree_exiting.connect(func() -> void: dress_sounds(m, false))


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


func acts() -> Array:
	return ACTS


func _bound() -> bool:
	return chain != null and is_instance_valid(chain) and chain.phase != "off"


func step(m, dt: float, hero) -> void:
	if clock == 0.0:
		dress_sounds(m, true)
	clock += dt
	var g = _gate(m)
	wait = maxf(0.0, wait - dt)
	cd_chain = maxf(0.0, cd_chain - dt)
	cd_irons = maxf(0.0, cd_irons - dt)
	_angry = maxf(0.0, _angry - dt)
	if _hero_was != Vector2.INF and dt > 0.0:
		_hero_v = _hero_v.lerp(((hero.world - _hero_was) / dt).limit_length(6.0), 1.0 - exp(-dt * 12.0))
	_hero_was = hero.world
	# (one of his bars in the hero: told for the count)
	if not is_same(_blow_was, hero.last_blow):
		_blow_was = hero.last_blow
		if not _own and hero.last_blow.get("bo", false) and float(hero.last_blow.get("dmg", 0.0)) > 0.0 and cd_irons > IRONS["every"] - 3.0:
			_tell("irons hits")
		_own = false
	dead = dead.filter(func(q): return is_instance_valid(q) and not q.dead)
	_hold(m)
	# (one staggered or stunned in the middle of a blow stands again: monster.gd break_off)
	if act != null and m.state == "chase" and act["id"] in ["slam", "side", "irons", "fling"]:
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
	_far = _far + dt if d > FAR_OFF and g.phase == "none" else 0.0
	if g.phase == "red" or g.phase == "falls":
		_out_of_it(m, dt, hero, g, d)
		return
	var sees: bool = m.mgr.sees(m.world, hero.world)
	var share: float = m.life / m.max_life
	if g.phase == "none" and clock >= quiet and not _bound():
		if calls < 2 and share <= BEATS["at"][calls] and gates > 0 and clock - last_blow > 0.5:
			_begin(m, "beats")
			return
		if share <= FIRST_AT and clock >= due and not g.closed():
			_late += dt
			# (he strikes it from where he can still make the door himself, if nobody keeps him; and with the hero in his own half)
			var way: float = g.way_to_door(m.world)
			var may: float = (g.red_secs() - 1.3) * PACE
			if clock - last_blow > 0.75 and ((way <= may and g.side_of(m.world) == g.side_of(hero.world)) or _late > 5.0):
				_begin(m, "gate")
				return
			if way > may and (d > SLAM["near"] or wait > 0.0):
				_walk(m, dt, g.flow_door(m.world))
				return
	if FromFar.ON:
		# (HE NEVER WALKS AFTER ONE FOR LONG: past two seconds of it, whatever is to hand)
		_after = _after + dt if d > FAR_OFF and sees and not _bound() else 0.0
		if _after > 2.0 and wait <= 0.0 and d <= IRONS["far"] and g.phase in ["none", "rise"]:
			_after = 0.0
			_begin(m, "fling" if cd_chain <= 0.0 and d <= FLING["far"] else "irons")
			return
	if not _bound() and sees and wait <= 0.0:
		if cd_chain <= 0.0 and d >= FLING["near"] and d <= FLING["far"] and (_far > FAR_FOR or (share <= 0.55 and chained_n == 0)):
			_begin(m, "fling")
			return
		if cd_irons <= 0.0 and _far > FAR_FOR and cd_chain > 2.0 and d >= IRONS["near"] and d <= IRONS["far"]:
			_begin(m, "irons")
			return
	# (whom he strikes: the hero, or one of his own dead that is nearer)
	var who: Vector2 = hero.world
	var near := d
	var crowd := 0
	for q in dead:
		var dq: float = q.world.distance_to(m.world)
		if dq < 2.9:
			crowd += 1
		if dq < near and dq < 2.7 and (near > SLAM["near"] or _angry > 0.0):
			who = q.world
			near = dq
	if near <= SLAM["near"] and wait <= 0.0 and m.mgr.sees(m.world, who):
		_side_last += 1
		if crowd >= 2 or (_side_last >= 3 and near < 2.6 and not _bound()):
			_side_last = 0
			_begin(m, "side")
		else:
			_begin(m, "slam")
		act["who"] = who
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


const FromFar := preload("res://scripts/from_far.gd")
var _after := 0.0
func _begin(m, id: String) -> void:
	_after = 0.0
	act = {"id": id, "t": 0.0, "i": ACTS.map(func(a): return a["id"]).find(id)}
	m.state = "act"
	_tell(id)
	match id:
		"gate":
			gates += 1
			_late = 0.0
		"beats":
			calls += 1
			quiet = clock + 8.0
		"fling":
			chained_n += 1
			cd_chain = FLING["every"]
		"irons":
			cd_irons = IRONS["every"]


func _acting(m, dt: float, hero, g) -> void:
	var t0: float = act["t"]
	var t: float = t0 + dt
	act["t"] = t
	if Signs.ON:
		_signs(m, hero, t)
	match act["id"]:
		"slam":
			if t < SLAM["aims"]:
				_turn(m, _whom(m, hero) - m.world, dt * TURN_UP)
			if t0 < SLAM["hit"] and t >= SLAM["hit"]:
				_slam(m, hero, g)
			if t >= SLAM["n"] / FPS:
				act = null
				wait = SLAM["after"]
		"side":
			if t < SIDE["aims"]:
				_turn(m, _whom(m, hero) - m.world, dt * TURN_UP)
			if t0 < SIDE["from"] and t >= SIDE["from"]:
				last_blow = clock
			if t0 < SIDE["from"] - 0.1 and t >= SIDE["from"] - 0.1:
				m.mgr.sfx.play("warden_sweep")
			if t >= SIDE["from"] and t0 < SIDE["to"]:
				_sweep(m, hero, t0, t)
			if t >= SIDE["n"] / FPS:
				act = null
				wait = SIDE["after"]
		"gate":
			if t0 < GATE["hit"] and t >= GATE["hit"]:
				m.mgr.sfx.play("warden_stoneB")
				hero.kick(4.0)
				var foot: Vector2 = m.world + seen() * 1.33 + Vector2(-seen().y, seen().x) * 0.5
				g.dent(foot)
				g.dust(foot, 9, 1.0)
				g.begin()
			if t >= GATE["n"] / FPS:
				act = null
		"beats":
			if t < 0.3:
				_turn(m, hero.world - m.world, dt * TURN_UP)
			if t0 < BEATS["hit"] - 1.0 and t >= BEATS["hit"] - 1.0:
				m.mgr.sfx.play("warden_key")
			if t0 < BEATS["hit"] and t >= BEATS["hit"]:
				_let_out(m, hero, g)
			if t >= BEATS["n"] / FPS:
				act = null
				wait = 0.4
		"fling", "irons":
			var F: Dictionary = FLING if act["id"] == "fling" else IRONS
			if t < F["aims"]:
				_turn(m, _ahead(m, hero, Chain.SPEED if act["id"] == "fling" else IRONS["speed"]) - m.world, dt * TURN)
			if t0 < F["hit"] - 0.05 and t >= F["hit"] - 0.05:
				m.mgr.sfx.play("warden_sweep", -4.4)
			if t0 < F["hit"] and t >= F["hit"]:
				if act["id"] == "fling":
					_fling(m, hero, g)
				else:
					_irons(m, hero)
			if t >= F["n"] / FPS:
				act = null
				wait = 0.3
		"pinned":
			if t >= _pinned_long():
				act = null
				wait = 0.5
				_tell("up again")


## WHERE IT WILL LAND, SAID BY HIS HALL (room_signs.gd, off).
const Signs := preload("res://scripts/room_signs.gd")
## (a bolt reaches so much further than its own half breadth: monsters.gd, the hero's)
const HERO_WIDE := 0.3
func _signs(m, hero, t: float) -> void:
	var id: String = act["id"]
	if not id in ["slam", "fling", "irons"] or t >= {"slam": SLAM, "fling": FLING, "irons": IRONS}[id]["hit"]:
		return
	var S = Signs.of(m.mgr.perils, "tomb")
	if S == null:
		return
	var o: Vector2 = m.world
	match id:
		"slam":
			# THE HAMMER'S SHADE goes ahead of it to where it will fall, larger and darker; the flags under it sag, and dust hops out of their joints
			var k := clampf((t - 0.06) / (float(SLAM["hit"]) - 0.06), 0.0, 1.0)
			var f := seen()
			S.stones("warden slam", {"kind": Signs.BOX, "at": o, "way": f, "size": [SLAM["from"], SLAM["to"], SLAM["half"], SLAM["half"]], "from": o, "run": [0.4, 3.75]}, k,
				{"sink": 6.0, "hop": 6.0, "tilt": 12.0, "open": 0.085, "beat": 16.0, "warm": 1.15, "dusk": _dusk(m, o + f * 2.1), "dust": 170.0})
			var u := smoothstep(0.0, 1.0, k)
			S.shade("warden hammer", _hammer(o, f, lerpf(1.3, 2.75, u), lerpf(0.75, 1.12, u)), 0.55 + 0.4 * k)
		"fling":
			# THE SHACKLE'S SHADE lies down where it will bite; one after another the flags between him and it rattle
			var k := clampf((t - 0.06) / (float(FLING["hit"]) - 0.06), 0.0, 1.0)
			var to: Vector2 = _ahead(m, hero, Chain.SPEED) - (o + look * 1.2)
			var f := look.rotated(clampf(look.angle_to(to), -0.3, 0.3))
			var far := minf(to.length(), Chain.REACH)
			S.stones("warden chain", {"kind": Signs.BOX, "at": o + look * 1.2, "way": f, "size": [-0.4, far + 0.75, 0.62, 0.75], "from": o, "run": [0.8, far + 1.9]}, minf(1.0, k * 1.25),
				{"sink": 1.0, "hop": 10.0, "tilt": 11.0, "open": 0.075, "wave": 2.6, "warm": 1.15, "dusk": _dusk(m, o + f * far * 0.6), "dust": 230.0})
			S.shade("warden shackle", _shackle(o + look * 1.2 + f * far, f, lerpf(0.75, 1.15, k)), 0.55 + 0.4 * k)
		"irons":
			# THE LONG SHADES OF HIS FIVE BARS lie down over the floor from his feet outward, thin light between them
			var k := clampf((t - 0.06) / (float(IRONS["hit"]) - 0.06), 0.0, 1.0)
			var to: Vector2 = _ahead(m, hero, IRONS["speed"]) - o
			var f := look.rotated(clampf(look.angle_to(to), -0.3, 0.3))
			var far := 0.9 + 8.6 * smoothstep(0.0, 0.72, k)
			var bars: Array = []
			var light: Array = []
			var n := int(IRONS["count"])
			for i in n:
				var w := f.rotated((i - (n - 1) / 2.0) * float(IRONS["apart"]))
				var long := _clear_for(m, o, w, far)
				bars.append(_bar(o, w, long, i))
				if long > 2.4:
					S.stones("warden bar %d" % i, {"kind": Signs.BOX, "at": o, "way": w, "size": [2.0, long, 0.38, float(0.28 + HERO_WIDE)], "from": o, "run": [1.0, 9.5]}, k,
						{"sink": 3.0, "hop": 2.0, "tilt": 3.0, "open": 0.045, "beat": 18.0, "warm": 0.7, "dusk": _dusk(m, o + w * 4.0), "dust": 45.0})
				if i < n - 1:
					var g := f.rotated((i - (n - 2) / 2.0) * float(IRONS["apart"]))
					light.append(_gap(o, g, minf(long, _clear_for(m, o, g, far))))
			S.shade("warden bars", bars, 0.55 + 0.4 * k)
			S.shade("warden light", light, 0.1 + 0.12 * k, Color("#cfe2ff"))


## How dark his floor lies at a place: 0 where the moon falls on it.
func _dusk(m, at: Vector2) -> float:
	var place = m.mgr.main.get("prison_anew") if m.mgr.main != null else null
	return 1.0 - clampf(place._light_at(at), 0.0, 1.0) if place != null and is_instance_valid(place) and place.has_method("_light_at") else 0.0


## How far a way is open, `most` at the most.
func _clear_for(m, o: Vector2, way: Vector2, most: float) -> float:
	var d := 1.0
	while d < most and m.mgr.clear(o.x + way.x * d, o.y + way.y * d, 0.05, true):
		d += 0.2
	return minf(d, most)


## The shade of his hammer: a block of a tomb, its corners broken, on its shaft.
func _hammer(o: Vector2, f: Vector2, at: float, k: float) -> Array:
	var s := Vector2(-f.y, f.x)
	var P := func(x: float, y: float) -> Vector2: return o + f * (at + x * k) + s * y * k
	return [[P.call(-0.78, -1.02), P.call(-0.8, -0.3), P.call(-0.7, -0.24), P.call(-0.79, 0.4), P.call(-0.76, 1.0), P.call(-0.6, 1.2), P.call(0.2, 1.17), P.call(0.28, 1.08), P.call(0.62, 1.19), P.call(0.8, 0.98), P.call(0.77, 0.2),
		P.call(0.69, 0.1), P.call(0.8, -0.1), P.call(0.79, -0.84), P.call(0.55, -1.2), P.call(-0.1, -1.16), P.call(-0.18, -1.06), P.call(-0.55, -1.19)],
		[o + f * 0.5 + s * 0.09, o + f * (at - 0.74 * k) + s * 0.12, o + f * (at - 0.74 * k) - s * 0.12, o + f * 0.5 - s * 0.09]]


## The shade of his shackle: an iron cuff standing open, and the last links of its chain behind it.
func _shackle(c: Vector2, f: Vector2, r: float) -> Array:
	var out: Array = []
	for side in [-1.0, 1.0]:
		var jaw: Array = []
		for i in 9:
			jaw.append(c + f.rotated(side * (0.32 + 2.62 * i / 8.0)) * r * 0.82)
		for i in range(8, -1, -1):
			jaw.append(c + f.rotated(side * (0.32 + 2.62 * i / 8.0)) * r * 0.52)
		out.append(jaw)
	var s := Vector2(-f.y, f.x)
	for i in 4:
		var a := c - f * (r * 0.86 + i * 0.36)
		var w := 0.11 if i % 2 == 0 else 0.045
		out.append([a + s * w, a - f * 0.3 + s * w, a - f * 0.3 - s * w, a - s * w])
	return out


## The shade of one of his bars, thin at his feet: an iron bar of his door, its collar, and its point, a spear's; no two as long, and one of them bent.
const POINTS := [[0.92, 1.35, 0.0], [1.0, 1.0, 0.1], [0.84, 1.15, 0.0], [0.97, 1.5, -0.42], [0.88, 0.95, 0.06]]
func _bar(o: Vector2, w: Vector2, far: float, i: int) -> Array:
	var s := Vector2(-w.y, w.x)
	var Q: Array = POINTS[i % POINTS.size()]
	var long := far * float(Q[0])
	var head: float = Q[1]
	# (bent: from its collar on it goes off to one side)
	var P := func(x: float, y: float) -> Vector2:
		var over := maxf(0.0, x - (long - head - 0.25))
		return o + w * (x - 0.1 * absf(float(Q[2])) * over) + s * (y + float(Q[2]) * over)
	var a := 0.12
	var b := 0.1 + 0.032 * long
	if long < head + 1.7:
		return [P.call(1.35, a), P.call(maxf(1.5, long), b), P.call(maxf(1.5, long), -b), P.call(1.35, -a)]
	var neck := long - head
	# (bar, collar, neck, and the point: broadest a third of the way up, long and thin after)
	return [P.call(1.35, a), P.call(neck - 0.3, b), P.call(neck - 0.28, b * 1.5), P.call(neck - 0.12, b * 1.45), P.call(neck - 0.1, b * 0.7), P.call(neck, b * 0.62), P.call(neck + head * 0.3, b * 1.3), P.call(neck + head * 0.62, b * 0.72), P.call(long, 0.0),
		P.call(neck + head * 0.58, -b * 0.78), P.call(neck + head * 0.27, -b * 1.22), P.call(neck, -b * 0.62), P.call(neck - 0.1, -b * 0.7), P.call(neck - 0.13, -b * 1.5), P.call(neck - 0.29, -b * 1.42), P.call(neck - 0.3, -b), P.call(1.35, -a)]


## The light that is left between two of them.
func _gap(o: Vector2, w: Vector2, long: float) -> Array:
	var s := Vector2(-w.y, w.x)
	return [o + w * 2.6, o + w * maxf(2.7, long * 0.96) + s * 0.016 * long, o + w * maxf(2.7, long * 0.93), o + w * maxf(2.7, long * 0.96) - s * 0.016 * long]


## Where the hero will be by the time what he flings is there.
func _ahead(m, hero, speed: float) -> Vector2:
	var d: float = hero.world.distance_to(m.world)
	return hero.world + _hero_v * (d / speed)


## (whom this blow is for: the hero, or the one of his dead that is nearest where he saw it)
func _whom(m, hero) -> Vector2:
	var at: Vector2 = act.get("who", hero.world)
	if at.distance_to(hero.world) < 1.5 or dead.is_empty():
		return hero.world
	var best: Vector2 = hero.world
	var far := 9.0
	for q in dead:
		if is_instance_valid(q) and not q.dead and q.world.distance_to(at) < far:
			far = q.world.distance_to(at)
			best = q.world
	return best


static func _pinned_long() -> float:
	return LIE / FPS + LIES_FOR + (PINNED_N - LIE - LIES) / FPS


func _harm(m, hero, k: float, move: String, back: float, way: Vector2) -> bool:
	var had: float = hero.life + hero.barrier
	_own = true
	m.fear_move = move
	m.harm_hero(hero, m._roll() * k)
	m.fear_move = ""
	var hit: bool = hero.life + hero.barrier < had or (hero.unhurt and hero.last_blow.get("dmg", 0.0) > 0.0)
	if hit:
		_tell(str(act["id"] if act != null else move) + " hits")
		if back > 0.0 and not _bound():
			hero.knock(way, back)
	return hit


## Whether `p` is where the stone comes down.
func under_slam(m, p: Vector2, way: Vector2) -> bool:
	var to: Vector2 = p - m.world
	var on := to.dot(way)
	return on >= SLAM["from"] and on <= SLAM["to"] and absf(to.cross(way)) <= SLAM["half"]


## THE STONE COMES DOWN, on the hero or on the floor.
func _slam(m, hero, g) -> void:
	slams += 1
	last_blow = clock
	var way := seen()
	var at: Vector2 = m.world + way * 3.2
	m.mgr.sfx.play("warden_stoneB" if slams % 2 == 0 else "warden_stoneA")
	g.dent(at)
	g.dust(at, 12, 1.25)
	hero.kick(5.0)
	if hero.alive and under_slam(m, hero.world, way) and m.mgr.sees(m.world, hero.world):
		var to: Vector2 = hero.world - m.world
		_harm(m, hero, SLAM["dmg"], "swing", 1.1, to.normalized() if to.length() > 0.1 else way)
	for q in dead:
		if under_slam(m, q.world, way):
			q._take(q.max_life * 10.0, "phys", false, false, [], false, false)
	# (his own stone on the block he chained them to)
	if _on_block(m, way, at):
		chain.broken("by his own hammer")
	elif chain != null and is_instance_valid(chain) and chain.bound():
		_tell("a blow past the block, %.1f from it" % at.distance_to(chain.block))


## Whether his stone, down at `at`, takes the block with it. THE BLOCK IS A STONE AS BROAD AS THE HERO IS TALL, and is seen struck from farther off than its middle: whatever of a blow
## of his comes near it breaks it. 26 Dec 2026, the owner's words: “I was chained to the stone, but his attacks didn’t break the stone and free me.”
const BLOCK_R := 0.9
func _on_block(m, way: Vector2, at: Vector2) -> bool:
	if chain == null or not is_instance_valid(chain) or not chain.bound():
		return false
	var to: Vector2 = chain.block - m.world
	var on := to.dot(way)
	return at.distance_to(chain.block) < 1.7 + BLOCK_R or on >= SLAM["from"] - BLOCK_R and on <= SLAM["to"] + BLOCK_R and absf(to.cross(way)) <= SLAM["half"] + BLOCK_R


## THE FLAT ONE: whoever the stone passes over between `t0` and `t`, as its picture carries it: from behind his right shoulder round to his left.
func _stone_at(t: float) -> float:
	var f := t * FPS
	if f < 24.0:
		return -146.0 + 180.0 * pow(clampf((f - 17.0) / 7.0, 0.0, 1.0), 1.25)
	var k := clampf((f - 24.0) / 5.0, 0.0, 1.0)
	return 34.0 + 50.0 * (1.0 - (1.0 - k) * (1.0 - k))


func _sweep(m, hero, t0: float, t: float) -> void:
	var way := seen()
	var a := _stone_at(t0) - 9.0
	var b := _stone_at(t) + 9.0
	var on := func(p: Vector2) -> bool:
		var to: Vector2 = p - m.world
		if to.length() > SIDE["reach"]:
			return false
		var left := -rad_to_deg(way.angle_to(to))
		return left >= a and left <= b
	if not act.has("done") and hero.alive and on.call(hero.world) and m.mgr.sees(m.world, hero.world):
		act["done"] = true
		hero.kick(5.0)
		_harm(m, hero, SIDE["dmg"], "swing", 1.3, (hero.world - m.world).normalized())
	for q in dead:
		if is_instance_valid(q) and not q.dead and on.call(q.world):
			q._take(q.max_life * 10.0, "phys", false, false, [], false, false)
	# (and the block he chained them to)
	if chain != null and is_instance_valid(chain) and chain.bound():
		var to: Vector2 = chain.block - m.world
		var near := to.limit_length(maxf(0.1, to.length() - BLOCK_R))
		if on.call(m.world + near) or to.length() < 1.2:
			chain.broken("by his own hammer")


## THE CELLS SPRING OPEN: four of those that are really there, the nearest.
func _let_out(m, hero, g) -> void:
	m.mgr.sfx.play("warden_cells", -1.0)
	hero.kick(3.0)
	var laid: Dictionary = Hall.lay(m.mgr)
	var doors: Array = laid.get("doors", []).duplicate()
	var mid: Vector2 = (hero.world + m.world) / 2.0
	doors.sort_custom(func(a, b): return Iso.to_world(a.position).distance_to(mid) < Iso.to_world(b.position).distance_to(mid))
	var n := 0
	for d in doors:
		if n >= int(BEATS["count"]):
			break
		var out := out_of(d)
		var sill: Vector2 = Iso.to_world(d.position) + out * 0.5
		# (no free floor before this one: the next along the cells)
		var at := Vector2.INF
		for k in 12:
			var p: Vector2 = sill + out * (0.4 + 0.25 * k)
			if FreePlace.good(m.mgr, p, 0.34):
				at = p
				break
		if at == Vector2.INF:
			continue
		var tw: Tween = d.create_tween()
		tw.tween_interval(0.06 * n)
		tw.tween_method(func(k: float) -> void:
			d.open = k
			d.again(), d.open, 1.0, 0.16)
		var q = _one(m, at, out)
		if q != null:
			q.h2.comes(sill, at)
		n += 1
	# (a hall without them: they come out along its far walls)
	while n < BEATS["count"] and not g.closed():
		var at := Vector2(g.room.position.x + 3.5 + 5.0 * n, g.room.position.y + 1.2)
		n += 1
		if FreePlace.good(m.mgr, at, 0.3):
			_one(m, at, Vector2(0, 1))
	_tell("prisoners out: %d" % dead.size())


static func out_of(d) -> Vector2:
	return Vector2(0, 1) if int(d.way) == 1 else Vector2(1, 0)


func _one(m, at: Vector2, out: Vector2):
	var q = m.mgr.call_up("skeleton", at, 7000 + calls, out)
	if q == null:
		return null
	q.h2 = Prisoner.new()
	q.h2.rules = self
	q.h2.boss = m
	q.max_life = maxf(1.0, roundf(q.max_life * 0.6))
	q.life = q.max_life
	dead.append(q)
	return q


## (one of them has struck him: he sees to them)
func bitten() -> void:
	_angry = 3.0


## The way to him over the floor, for all of them.
func flow_him(q) -> Vector2:
	if clock - _him_flow_at > 0.4:
		_him_flow_at = clock
		_him_flow = q.mgr.flow_to(_me.world)
	return q.mgr.flow_dir(q.world, _him_flow)


func _fling(m, hero, g) -> void:
	var c := Chain.new()
	c.rules = self
	c.boss = m
	c.mgr = m.mgr
	c.gate = g
	c.from = m.world
	c.at = m.world + look * 1.2
	var to: Vector2 = _ahead(m, hero, Chain.SPEED) - c.at
	# (his hand is quicker than his feet: the last of the turn is in his arm)
	c.way = look.rotated(clampf(look.angle_to(to), -0.3, 0.3))
	chain = c
	m.mgr.stands.add_child(c)


func caught(_c) -> void:
	_tell("the shackle catches")
	quiet = maxf(quiet, clock + 2.0)
	if _me != null and is_instance_valid(_me):
		_own = true
		_me.fear_move = "bolts"
		_me.harm_hero(_me.mgr.hero, _me._roll() * FLING["dmg"])
		_me.fear_move = ""


func _irons(m, hero) -> void:
	var to: Vector2 = _ahead(m, hero, IRONS["speed"]) - m.world
	var way := look.rotated(clampf(look.angle_to(to), -0.3, 0.3))
	m.fear_move = "bolts"
	for i in int(IRONS["count"]):
		m.mgr.shoot(m, way.rotated((i - (IRONS["count"] - 1) / 2.0) * IRONS["apart"]), IRONS["speed"], IRONS["far"], m._roll() * IRONS["dmg"], "iron", 0.28)
	m.fear_move = ""


## HIS OWN WALL ON HIM (act1/warden_gate.gd).
func struck_down(m) -> void:
	act = {"id": "pinned", "t": 0.0, "i": 6}
	m.state = "act"
	_tell("pinned")
	m._take(m.max_life * LOSES, "phys", false, false, [], false, false)


func shown(m) -> Dictionary:
	if m.dead:
		if end != null and is_instance_valid(end):
			return end.shown()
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


## STRUCK, HE DOES NOT CRY OUT: the blade rings on him, and that is the hero's own sound.
func hurt_voice(_m, _dmg: float, _crit: bool) -> void:
	pass


## (what he leaves is held back till the key has turned: monster.gd _die)
func death_secs() -> float:
	return 6.5 if end == null or not is_instance_valid(end) or end.phase != "lies" else 6.5 + maxf(0.0, Gate.DOWN - gate.t if gate.phase == "down" else 0.0) + (Gate.RISE - gate.t if gate.phase == "rise" else Gate.RISE)


## (the stairs down: act1's stairs.gd asks. Not before he is hauled off, his door has shut, the key has turned, and it has been quiet a moment)
func stairs_may() -> bool:
	return end == null or not is_instance_valid(end) or end.phase == "still" and end.t > 2.5


func died(m) -> void:
	_tell("dead")
	act = null
	if chain != null and is_instance_valid(chain):
		chain.broken("let go")
	for q in dead:
		if is_instance_valid(q) and not q.dead:
			q._take(q.max_life * 10.0, "phys", false, false, [], false, false)
	var g = _gate(m)
	g.over()
	var door = _cell_for(m)
	if door == null:
		return
	end = End.new()
	end.boss = m
	end.gate = g
	end.mgr = m.mgr
	end.door = door
	end.out = out_of(door)
	end.foot = Iso.to_world(door.position) + end.out * 1.45
	m.mgr.stands.add_child(end)


## The cell he is hauled to: the nearest with nothing between.
func _cell_for(m):
	var best = null
	var far := 1e9
	for d in Hall.lay(m.mgr).get("doors", []):
		var foot: Vector2 = Iso.to_world(d.position) + out_of(d) * 1.45
		var n := int(ceil(m.world.distance_to(foot) * 3.0))
		var blocked := 0
		for i in range(1, n):
			var p: Vector2 = m.world.lerp(foot, float(i) / n)
			if not m.mgr.clear(p.x, p.y, 0.35):
				blocked += 1
		var cost: float = m.world.distance_to(foot) + blocked * 6.0
		if cost < far:
			far = cost
			best = d
	return best


## What he may show next, read in ahead: from the side he is seen from and the two beside it.
var _asked := 0.0
func _hold(m) -> void:
	if clock < _asked:
		return
	_asked = clock + 0.2
	var share: float = m.life / m.max_life
	var G: bool = gate != null and gate.phase != "none"
	for turn: float in [0.0, 0.7854, -0.7854]:
		var f := look.rotated(turn)
		var s: int = m.art.side_of(f.x, f.y, true)[0]
		m.art.want("idle", s)
		if act == null or turn == 0.0:
			m.art.want("slam", s)
		if turn == 0.0:
			if _side_last >= 2 or not dead.is_empty():
				m.art.want("side", s)
			if (share < 0.8 and clock > due - 3.0) or G:
				m.art.want("gate", s)
			if G:
				m.art.want("pinned", s)
			if calls < 2 and share < BEATS["at"][calls] + 0.08:
				m.art.want("beats", s)
			if _far > 0.3 or (share < 0.6 and chained_n == 0):
				m.art.want("fling" if cd_chain < 2.0 else "irons", s)
	if share < 0.12:
		for l in ["fled", "haul", "end"]:
			m.art.want(l, 0)
			m.art.want(l, 3)


# --- as a player reads him (check_boss_profile.gd) ---

func danger(m, a: Dictionary, h) -> Array:
	var id := str(a["id"])
	match id:
		"slam":
			return [{"shape": "fn", "fn": func(p: Vector2) -> bool: return under_slam(m, p, seen()) or (p - m.world).dot(seen()) > 0.0 and (p - m.world).dot(seen()) < 4.0 and absf((p - m.world).cross(seen())) < 1.45, "len": SLAM["hit"], "until": SLAM["hit"] + 0.05, "label": "slam"}]
		"side":
			return [{"shape": "fn", "fn": func(p: Vector2) -> bool: return p.distance_to(m.world) < SIDE["reach"] + 0.25, "len": 0.72, "until": SIDE["to"], "label": "side"}]
		"fling":
			var far: float = h.world.distance_to(m.world) / Chain.SPEED
			return [{"shape": "fn", "fn": func(p: Vector2) -> bool: return absf((p - m.world).cross(look)) < 1.1 and (p - m.world).dot(look) > 0.0, "len": FLING["hit"] + far, "until": FLING["hit"] + far + 0.2, "label": "fling"}]
		"irons":
			var far: float = h.world.distance_to(m.world) / IRONS["speed"]
			return [{"shape": "fn", "fn": func(p: Vector2) -> bool:
				var to: Vector2 = p - m.world
				for i in int(IRONS["count"]):
					var w := look.rotated((i - (IRONS["count"] - 1) / 2.0) * IRONS["apart"])
					if to.dot(w) > 0.0 and absf(to.cross(w)) < 0.75:
						return true
				return false, "len": IRONS["hit"] + far, "until": IRONS["hit"] + far + 0.2, "label": "irons"}]
	return []


## Which way one goes who has seen the floor go red, `after` seconds after it did; no way but a hair's breadth: stand where you are.
var _out := PackedInt32Array()
var _out_for := -1
func way_out(h, after: float) -> Vector2:
	var g = gate
	if g == null or not is_instance_valid(g) or not g.phase in ["red", "down"] or (g.phase == "red" and g.t < after):
		return Vector2.ZERO
	var out: Vector2 = g.door + Vector2(0.3, -2.7 * g.side)
	if _out_for != g.times * 2 + (1 if g.phase == "red" else 0):
		_out_for = g.times * 2 + (1 if g.phase == "red" else 0)
		_out = g.mgr.flow_to(out)
	if h.world.distance_to(out) < 0.6 or (g.phase == "down" and not g.is_red(h.world)):
		return Vector2(0.001, 0.0)
	return g.mgr.flow_dir(h.world, _out)
