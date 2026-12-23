## THE FROZEN ARMY'S COMMON SOLDIER, and its officer (kinds "snow_spear", "snow_officer"): behind battle.gd SNOW, off.
## Painted by src/art/snow_soldier.ts, baked by tools/godot_bake_snow.ts (godot/assets/snowfolk/), run on act1.gd's rules.
##   FROZEN he is scenery: asleep (monster.gd "sleep"), costing next to nothing, but he can be struck. battle.gd says when he thaws and when
##     he freezes: he keeps the picture he froze in, and what he has lost of his life stays lost.
##   HE THAWS: he shivers in his ice (SHIVER); the frost runs off him from his head down (THAWS), it bursts off his feet; he draws one breath,
##     his eyes light (`w0`..: the wake of each frozen pose, 14 pictures), and he finishes the very blow he was struck still in.
##   HE FREEZES AGAIN: he stops where he is, the frost climbs from his feet (FROSTS), and what he was doing goes on, slower and slower, till it
##     is over his head.
##   ANGRY: struck in his ice, he and those by him come wherever the thaw is; CALM seconds with the hero past REACH tiles and he is ice again.
##   THE THRUST (frames 0 to 38): drawn back and held; home at frame 20: whoever stands before his point. The officer cuts.
##   A CHARGE (a shout broken): off down his line, straight, over whoever is in the way.
extends "res://scripts/act1/act1.gd"

const DIR := "res://assets/snowfolk"
const FIGURES := ["snow_a", "snow_b", "snow_c", "snow_d", "snow_o"]
const Ink := preload("res://scripts/snow/ink.gd")
const SHIVER := 0.12
const THAWS := 0.3
const FROSTS := 0.55
const WAKE := 14.0 / 30.0
## (how fast that waking goes)
const WAKES := 1.35
## (all of him under it; none of it left)
const ALL := 1.2
const NONE := -0.2
const CALM := 3.0
const REACH := 13.0
## (how long a dead man lies as he fell; how long till he is under the snow)
const COLD := 0.9
const GONE := 2.5
const LOOPS := ["idle", "walk", "slide"]
const GAIT := {"pace": 3.5, "cycle": 1.0 / 30.0, "setOff": 0.0, "halt": 0.0, "stopAt": 1.7, "slack": 0.3, "trueBack": true}
const THRUST := [{"id": "snow_spear:thrust", "clip": "attack", "long": 38.0 / 30.0, "hit": 20.0 / 30.0, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 0.3, "near": 0.0, "far": 1.85}]
const CUT := [{"id": "snow_officer:cut", "clip": "attack", "long": 38.0 / 30.0, "hit": 20.0 / 30.0, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 0.4, "near": 0.0, "far": 1.7}]
const CHARGE_PACE := 7.0
const CHARGE_LONG := 1.5

var frozen := true
var ice := ALL
## (seconds left shivering before his ice bursts; less than 0: not thawing)
var shiver := -1.0
## (seconds into his waking, his ice gone; less than 0: not waking)
var waking := -1.0
var _quick := 1.0
var _go_t := 0.0
var _thawing := false
var angry := false
var calm := 0.0
## (stopped by HALT: seconds it still holds him, whatever is warm)
var halted := 0.0
## (how long the ring's edge has been on him; and whether he is one of the six who may come to the hero: battle.gd _warm, _turns)
var warm := 0.0
var turn := true
var _round_it := 0.0
var _goes := 1.0 if randf() < 0.5 else -1.0
var charge := {}
## (on the Drummer's field he goes where drummer_fight.gd says; and once the Drummer has fallen he is snow for good)
var led = null
var for_good := false
var pose := "p0"
var _froze := ["", 0]
var _shown_ice := -1
var _dressed := false
var _coat := 0


static func is_one(figure: String) -> bool:
	return figure in FIGURES


static var _info = null
static func info() -> Dictionary:
	if _info == null:
		_info = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/lists.json"))
	return _info


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return CUT if _officer else THRUST


var _officer := false
func spawned(m) -> void:
	_officer = m.kind == "snow_officer"
	pose = "p0" if _officer else "p%d" % (int(m.own_seed * 997.0) % 6)
	_froze = [pose, 0]
	_coat = int(m.own_seed * 7919.0) % COATS.size()


## Struck in his ice he wakes alone: battle.gd wakes those by him.
func wakes_alone() -> bool:
	return true


## (monster.gd step, asleep: nothing to do and nothing to draw anew but while the ice comes over him)
func iced(m, dt: float) -> bool:
	if ice < ALL:
		ice = minf(ALL, ice + dt * (ALL - NONE) / FROSTS)
		# (he labours on in it, slower and slower)
		_go_t += dt * maxf(0.0, 1.0 - (ice - NONE) / (ALL - NONE))
		var n: int = m.art.count(0, _froze[0])
		var i := int(_go_t * m.art.fps(_froze[0]))
		_froze[1] = i % n if _froze[0] in LOOPS else mini(i, n - 1)
		_wear(m)
		return false
	halted = maxf(0.0, halted - dt)
	# (off his screen he is not drawn)
	if not near(m):
		_undress(m)
		return true
	# (drawn anew too while a blow still whitens him)
	return _dressed and m._sprite.texture != null and m.struck_t > 0.4 and m.thrown.is_empty()


static func near(m) -> bool:
	var h = m.mgr.hero if m.mgr != null else null
	if h == null or not is_instance_valid(h):
		return false
	var d: Vector2 = Iso.to_screen(m.world.x - h.world.x, m.world.y - h.world.y)
	return absf(d.x) < 860.0 and absf(d.y) < 480.0


func thaw(m, by_blow := false) -> void:
	if not frozen or m.dead or for_good:
		return
	angry = angry or by_blow
	calm = 0.0
	frozen = false
	halted = 0.0
	shiver = SHIVER * (0.3 if by_blow else 0.6 + 0.8 * m.own_seed)
	_quick = 2.2 if by_blow else 1.0
	waking = -1.0
	m.state = "chase"
	m._cd = randf_range(0.0, 0.35)


func freeze(m, for_secs := 0.0) -> void:
	if frozen or m.dead:
		return
	if act != null:
		broken(m, acts()[int(act["i"])], null)
		act = null
	# (the picture he is in, held)
	if shiver >= 0.0 or (ice > NONE and waking < 0.0 and led == null and _froze[0].begins_with("p") and _thawing):
		pass
	elif waking >= 0.0:
		_froze = ["w" + pose.substr(1), mini(int(waking * 30.0), 13)]
		_go_t = waking
	else:
		var n: int = m.art.count(0, m._list)
		var i := int(m._anim_t * m.art.fps(m._list))
		_froze = _at_now(m, n, i)
		_go_t = float(_froze[1]) / 30.0
	waking = -1.0
	_thawing = false
	frozen = true
	angry = false
	shiver = -1.0
	charge = {}
	halted = for_secs
	ice = maxf(ice, NONE + 0.02)
	m.state = "sleep"


## The picture he is in, as he is stopped in it: its list, and which of it.
func _at_now(m, n: int, i: int) -> Array:
	return [m._list, i % n if m._list in LOOPS else mini(i, n - 1)]


## What he wakes into: which of his blows, and where in it (seconds); and how near the hero must be for it.
func wakes_into() -> Array:
	return [0, 16.0 / 30.0, 5.5]


## He gets up off the snow (one thrown by the catapult: folk_fx.gd): his fall, backward.
var _up_t := -1.0
func gets_up() -> void:
	_up_t = 0.0


## Off down the line (`way`, a unit) as a shout sends him.
func run_off(m, way: Vector2) -> void:
	thaw(m, true)
	angry = false
	shiver = 0.12 + 0.25 * m.own_seed
	# (each a little his own way, and some further than others: a rank let go, not one block)
	charge = {"way": way.rotated((fmod(m.own_seed * 53.0, 1.0) - 0.5) * 0.42), "t": 0.0, "struck": {}, "long": CHARGE_LONG * (0.55 + 0.75 * fmod(m.own_seed * 17.0, 1.0))}


## The blow he was struck still in, from where it stopped; its way is the way he was going.
func _on_with_it(m, t: float, hero, which := 0) -> void:
	var f: Vector2 = m.face
	if t >= float(acts()[which]["long"]) - 0.13:
		return
	start_act(m, acts(), which, hero)
	m.face = f
	if act != null:
		act["t"] = t


func step(m, dt: float, hero) -> void:
	# (woken by a blow, not by battle.gd: his ice breaks at once, and theirs beside him)
	if frozen:
		m.state = "sleep"
		if for_good:
			return
		var B = m.mgr.main.snow if m.mgr.main != null else null
		if B != null:
			B.struck_ice(m)
		else:
			thaw(m, true)
	if _up_t >= 0.0:
		_up_t += dt
		m.state = "chase"
		if _up_t > 0.75:
			_up_t = -1.0
		return
	if shiver >= 0.0:
		shiver -= dt
		if shiver >= 0.0:
			m.state = "chase"
			return
		_thawing = true
		if m.mgr.main != null and m.mgr.main.snow != null:
			m.mgr.main.snow.bursts(m.world)
	if _thawing:
		# THE FROST RUNS OFF HIM, from his head down
		m.state = "chase"
		ice = maxf(NONE, ice - dt * _quick * (ALL - NONE) / THAWS)
		_wear(m)
		if led != null:
			# (on the Drummer's field he strides out of it as it runs off him: a beat is short)
			_thawing = ice > NONE
			if is_instance_valid(led) and led.lead(self, m, dt):
				return
		if ice <= NONE:
			_thawing = false
			# (one frozen in a pose of the charge wakes out of it; one frozen in his running or his blow goes on with it)
			waking = 0.0 if _froze[0].begins_with("p") else -1.0
			if m.mgr.main != null and m.mgr.main.snow != null and near(m):
				m.mgr.main.snow.breath(m)
			if waking < 0.0:
				for k in acts().size():
					if acts()[k]["clip"] == _froze[0]:
						_on_with_it(m, float(_froze[1]) / 30.0, hero, k)
		return
	if waking >= 0.0:
		m.state = "chase"
		waking += dt * _quick * WAKES
		if waking >= WAKE:
			waking = -1.0
			# (nobody near: he does not strike the air, he comes)
			if charge.is_empty() and m.world.distance_to(hero.world) < float(wakes_into()[2]):
				_on_with_it(m, wakes_into()[1], hero, wakes_into()[0])
		else:
			return
	if led != null and is_instance_valid(led) and led.lead(self, m, dt):
		return
	if not charge.is_empty():
		_charging(m, dt, hero)
		return
	super.step(m, dt, hero)


## HE COMES ABREAST of the others, not behind them: a lane of his own beside the straight way, closing over the last two tiles.
func tick(m, dt: float, dist: float, hero) -> bool:
	if act == null and not turn and led == null and hero.alive and dist < STAND + 1.6:
		return _stands_off(m, dt, dist, hero)
	_round_it -= dt
	if _round_it > 0.0:
		return false
	if act != null or not hero.alive or dist < 1.85 or dist > 13.0 or _struck < 0.2 or not m.sees_hero(hero):
		return false
	var f: Vector2 = (hero.world - m.world) / dist
	var lane := (fmod(m.own_seed * 71.0, 1.0) * 2.0 - 1.0) * 2.8
	var w: Vector2 = (f * dist + Vector2(-f.y, f.x) * lane * clampf((dist - 1.8) / 1.6, 0.0, 1.0) + f * absf(lane) * 0.5).normalized()
	var sp: float = m.speed * m.slow() * m.rage()
	var was: Vector2 = m.world
	slide(m, w * sp * dt)
	# (something in his way: round it by the floor's own way, and not back to his lane at once, or he goes to and fro at its corner)
	if (m.world - was).dot(w) < sp * dt * 0.75:
		m.world = was
		_round_it = 0.9
		return false
	m.face = w
	m.state = "chase"
	if mode != "walk":
		_to("walk")
	gt += dt * sp / float(GAIT["pace"])
	return true


## THOSE WHOSE TURN IT IS NOT keep a little off him, spears up, going round: they never stand in a heap.
const STAND := 3.55
func _stands_off(m, dt: float, dist: float, hero) -> bool:
	var f: Vector2 = (hero.world - m.world) / maxf(dist, 0.01)
	var side := Vector2(-f.y, f.x) * _goes
	var w: Vector2 = side * 0.75 + f * clampf((dist - STAND) * 1.4, -1.3, 1.0)
	for o in m.mgr.list:
		if o != m and is_instance_valid(o) and not o.dead and o.world.distance_squared_to(m.world) < 1.1:
			w += (m.world - o.world) * 0.9
	var sp: float = m.speed * m.slow() * 0.62
	var was: Vector2 = m.world
	if w.length() > 0.25:
		slide(m, w.limit_length(1.0) * sp * dt)
	var gone: float = m.world.distance_to(was)
	if gone < sp * dt * 0.25:
		_goes = -_goes
	m.face = m.face.slerp(f, 0.25).normalized()
	m.state = "chase"
	if mode != "walk":
		_to("walk")
	gt += gone / float(GAIT["pace"]) * (1.0 if w.dot(f) > -0.2 else -1.0)
	if gt < 0.0:
		gt += 40.0
	return true


func _charging(m, dt: float, hero) -> void:
	charge["t"] = float(charge["t"]) + dt
	var w: Vector2 = charge["way"]
	m.face = w
	m.state = "chase"
	if mode != "walk":
		_to("walk")
	gt += dt * CHARGE_PACE / float(GAIT["pace"]) * 0.7
	var was: Vector2 = m.world
	slide(m, w * CHARGE_PACE * dt)
	_show(m)
	if hero != null and hero.alive and not charge["struck"].has(0) and rel(m, hero).x > -0.3 and m.world.distance_to(hero.world) < 0.95:
		charge["struck"][0] = true
		if open_to(hero):
			blow(m, hero, 0.8, false)
			hero.knock((w + (hero.world - m.world).normalized() * 0.5).normalized(), 1.6)
			hero.kick(4.0)
			sound(m, "stagger_hit", 0.8)
	for o in m.mgr.list:
		if is_instance_valid(o) and o != m and not o.dead and not charge["struck"].has(o.get_instance_id()) and o.world.distance_squared_to(m.world) < 0.7 and not (is_one(str(o.art.name)) and not o.h2.charge.is_empty()):
			charge["struck"][o.get_instance_id()] = true
			o.hurt(40.0)
			if not o.dead:
				o.throw_from(m.world - w * 0.6, 1.5, 0.25)
	if float(charge["t"]) > float(charge["long"]) or m.world.distance_to(was) < CHARGE_PACE * dt * 0.2:
		charge = {}


func acting(m, a: Dictionary, t0: float, t1: float, _dt: float, hero) -> void:
	if t0 * 30.0 < 13.0 and hero.alive:
		var to: Vector2 = hero.world - m.world
		if to.length() > 0.01:
			m.face = m.face.slerp(to.normalized(), 0.2).normalized()
	if crossed(t0, t1, 18.0 / 30.0):
		sound(m, "swing", 0.55)
	if crossed(t0, t1, float(a["hit"])):
		var r := rel(m, hero)
		var far := 2.0 if _officer else 2.35
		if open_to(hero) and r.x > -0.1 and r.x < far and absf(r.y) < (1.0 if _officer else 0.5) and (led == null or led.may_strike(m)):
			sound(m, "atkSpear", 0.6)
			blow(m, hero, float(a["dmg"]))
			hero.knock(m.face, 0.45)
			hero.kick(3.6)


# --- his colours ---

## (coat, trim, felt, fur: rust, undyed wool, slate and the dun, by the names their slots have; and three skins to each)
const DUN := ["#22142a", "#40263a", "#614044", "#866052", "#a88464", "#caa882", "#f0d6ac"]
const GREY := ["#1c1a34", "#343250", "#504e68", "#74727e", "#989490", "#bcb4a4", "#e8dcc4"]
const COATS := [
	{}, {"coat": "trim", "trim": "wine"}, {"coat": "wine"}, {"felt": "wine", "trim": GREY},
	{"coat": "trim", "trim": "coat", "felt": DUN}, {"coat": "wine", "trim": DUN, "felt": GREY, "fur": GREY}, {"coat": DUN, "trim": "wine", "fur": GREY},
]
static var _ink = null


static func ink():
	if _ink == null:
		var L := []
		for v in COATS.size() * 3:
			var c: Dictionary = COATS[v % COATS.size()].duplicate()
			c["skin"] = info()["skins"][v / COATS.size()]
			L.append(c)
		_ink = Ink.new(info()["slots"], L, 76.0)
	return _ink


var _under := 0
var _dim := 0
func _wear(m) -> void:
	if m._sprite == null or not near(m):
		return
	_dressed = true
	var h := ice
	if m.dead:
		# (within a second he is cold and dark; and then the snow closes over him: ink.gd)
		h = NONE
	_under = clampi(int((m._dead_for - COLD) / (GONE - COLD) * 10.0), 0, 10) if m.dead else 0
	_dim = clampi(int(m._dead_for * 4.0), 0, 3) if m.dead else 0
	var k: int = (Ink.step_of(h) * 2 + (1 if m.dead else 0)) * 64 + _under * 4 + _dim
	if k != _shown_ice:
		_shown_ice = k
		m._sprite.material = _material(m, k >> 7)


func _material(m, k: int) -> ShaderMaterial:
	return ink().of(_coat + COATS.size() * (int(m.own_seed * 331.0) % 3), k, m.dead, 0.0, _under, _dim)


func _undress(m) -> void:
	if _dressed:
		_dressed = false
		_shown_ice = -1
		m._sprite.material = null
		m._sprite.texture = null


func shown(m) -> Dictionary:
	if not near(m) or (m.dead and m._dead_for > GONE):
		_undress(m)
		return {"hide": true}
	_wear(m)
	if m.dead:
		return {}
	if _up_t >= 0.0:
		return {"list": "die", "i": int(31.0 * (1.0 - clampf(_up_t - 0.15, 0.0, 0.6) / 0.6))}
	if frozen:
		return {"list": _froze[0], "i": _froze[1]}
	if shiver >= 0.0:
		# (his ice cracking: he shakes in it)
		m._sprite.position.x += 1.0 if fmod(shiver * 34.0, 2.0) < 1.0 else -1.0
		return {"list": _froze[0], "i": _froze[1]}
	if _thawing and led == null:
		return {"list": _froze[0], "i": _froze[1]}
	if waking >= 0.0:
		return {"list": "w" + str(_froze[0]).substr(1), "i": mini(int(waking * 30.0), 13)}
	return {}

