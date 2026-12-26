## THE QUILL, IN THE FIGHT AS IT WAS DRAWN (floor 13, painted anew): she sews. Her part of what they do together is told her by duet.gd: her end of the net; and
## alone, her everyday needle, the hem, and the hero's shadow sewn down;
## blind under a sheet that came down on her, she staggers about till she is struck five times or shakes it off.
extends "res://scripts/act2/pair/hand.gd"

const GAIT := {"pace": 1.65, "cycle": 1.0 / 8.0, "setOff": 0.0, "halt": 0.0, "stopAt": 2.4, "slack": 0.6, "trueBack": true}
const ACTS := [
	{"id": "quill:net", "clip": "net", "long": 60.0, "hit": 0.7, "dmg": 1.0, "after": 0.4, "far": 99.0, "forced": true, "loop": {"at": 0.7, "span": 0.5, "extra": 99.0}},
	{"id": "quill:tied", "clip": "tied", "long": 2.4, "hit": 0.0, "dmg": 0.0, "after": 0.3, "far": 99.0, "forced": true},
	{"id": "quill:blind", "clip": "blind", "long": 3.4, "hit": 0.0, "dmg": 0.0, "after": 0.5, "far": 99.0, "forced": true, "loop": {"at": 0.0, "span": 1.6, "extra": 99.0}},
	{"id": "quill:stab", "clip": "attack", "long": 1.3, "hit": 0.6, "dmg": 0.34, "after": 0.3, "far": 3.0, "forced": true},
	{"id": "quill:hem", "clip": "hem", "long": 2.85, "hit": 0.45, "dmg": 0.3, "after": 0.0, "far": 99.0, "forced": true, "loop": {"at": 0.45, "span": 0.4, "extra": 99.0}},
	{"id": "quill:haul", "clip": "haul", "long": 1.5, "hit": 0.7, "dmg": 0.7, "after": 0.5, "far": 99.0, "forced": true},
	{"id": "quill:pin", "clip": "attack", "long": 1.3, "hit": 0.6, "dmg": 0.0, "after": 0.5, "far": 99.0, "forced": true},
	{"id": "quill:stuck", "clip": "qstuck", "long": 1.8, "hit": 0.0, "dmg": 0.0, "after": 0.4, "far": 99.0, "forced": true, "loop": {"at": 0.0, "span": 0.8, "extra": 99.0}},
	{"id": "quill:darn", "clip": "write", "long": 3.2, "hit": 0.0, "dmg": 0.0, "after": 0.4, "far": 99.0, "forced": true, "loop": {"at": 0.0, "span": 1.0, "extra": 99.0}},
	{"id": "quill:sew", "clip": "write", "long": 6.0, "hit": 0.0, "dmg": 0.0, "after": 0.4, "far": 99.0, "forced": true, "loop": {"at": 0.0, "span": 1.0, "extra": 99.0}},
	# (he fallen: with his shears)
	{"id": "quill:swing", "clip": "swing", "long": 1.35, "hit": 0.5, "dmg": 0.65, "after": 0.5, "far": 2.7, "forced": true},
	{"id": "quill:whirl", "clip": "swing", "long": 2.3, "hit": 0.5, "dmg": 0.45, "after": 0.0, "far": 99.0, "forced": true},
	{"id": "quill:dizzy", "clip": "sidle", "long": 1.6, "hit": 0.0, "dmg": 0.0, "after": 0.3, "far": 99.0, "forced": true},
]
const STITCHES := 7
const EACH := 2.4 / STITCHES
const HEM_PACE := 2.6
const HEM_AHEAD := 1.55
const STAB_AT := 2.4
const STAB_R := 0.62
const SWING_FAR := 2.9
const WHIRL_EVERY := 7.0

var _high := 0.0
var _stagger := Vector2.ZERO
var _turns := 0.0
var _life := 0.0
var _whirl := 3.0
var _perch := 0.0
var _own := 2.0
var _stab := 1.2
var _last_own := "pin"


## (while he is under the sheet she keeps off, a shadow at its edge)
static var _off := GAIT.merged({"stopAt": 3.4, "slack": 0.8}, true)

## (one who keeps his distance: he goes after him on foot; she stays a little way off, and comes in a few wingbeats: duet.gd `_comes_after`)
static var _wide := GAIT.merged({"stopAt": 5.0, "slack": 0.7}, true)

func gait() -> Dictionary:
	if duet != null and duet.at != "under" and duet.keeps_off():
		return _wide
	return _off if duet != null and duet.at == "under" else GAIT


func acts() -> Array:
	return ACTS


## In the air as she crosses the hall: low, a few wingbeats.
func aloft(_m) -> bool:
	return _high > 0.05 or _perch > 0.05


func _in_air(_m) -> bool:
	return _high > 0.05


func lift(_m) -> float:
	# (darning she hops along, stitch by stitch)
	var hop := 5.0 * absf(sin(float(act["t"]) * 9.0)) if act != null and duet != null and duet.at == "darn" and float(act["t"]) < 2.4 else 0.0
	return 17.0 * _high + 15.0 * _perch * (1.0 - _high) + hop


## On his back she is drawn over him.
func over(m) -> float:
	if _perch <= 0.0 or duet == null or not Duet.up(duet.sa):
		return 0.0
	return maxf(0.0, (duet.sa.world.x + duet.sa.world.y) - (m.world.x + m.world.y) + 0.6)


func life_floor(_m) -> float:
	return 1.0 if _high > 0.3 else 0.0


func tick(m, dt: float, _dist: float, hero) -> bool:
	duet.step(dt, hero)
	_high = move_toward(_high, 1.0 if _go != null else 0.0, dt * 5.0)
	_perch = move_toward(_perch, 1.0 if duet.at == "sew" and act != null else 0.0, dt * 4.0)
	_whirl -= dt
	_stab -= dt
	_own -= dt
	if act != null:
		return false
	if duet.grieves(m):
		mourns(m, dt)
		return true
	if _goes(m, dt):
		return true
	# (his shadow sewn down: she stands where she is, her bill high, the thread in it)
	if not duet.pin.is_empty() and float(duet.pin["t"]) < 1.7:
		m.face = (duet.pin["spot"] - m.world).normalized()
		m.state = "chase"
		if mode != "stand":
			_to("stand")
		gt += dt
		_show(m)
		return true
	# (back in the middle, till he comes out of his corner; and while the Scraper goes for his shears she looks after him, and does nothing: it is the archer's moment)
	if duet.at == "draw" or duet.up(duet.sa) and duet.sa.h2.bare and duet.at == "":
		m.face = (hero.world - m.world).normalized()
		m.state = "chase"
		if mode != "stand":
			_to("stand")
		gt += dt
		_show(m)
		return true
	return _hers(m, hero)


## Dizzy after her whirl, alone with his shears: against one who has kept off that is his moment, as the Scraper's empty claw was (snipper.gd SOFT). For one beside her it is as it was.
const REELS := 3.0

func weighs(m, dmg: float, _skill: int, over_time: bool) -> float:
	return dmg * REELS if not over_time and not m.dead and act != null and doing() == "quill:dizzy" and duet.keeps_off() else dmg


func with_tool() -> Dictionary:
	return {"idle": "sidle", "walk": "swalk"}


## WHAT SHE DOES BY HERSELF while he snips: her everyday needle, and between, by turns, the hem and his shadow.
func _hers(m, hero) -> bool:
	if not hero.alive or m._cd > 0.0 or not duet.at in ["", "to_line", "cut"] or not Duet.ready(m) or not m.sees_hero(hero):
		return false
	var d: float = hero.world.distance_to(m.world)
	if duet.alone:
		if not armed:
			return false
		if _whirl <= 0.0 and d < 5.0:
			_whirl = WHIRL_EVERY
			begin(m, "quill:whirl", hero, hero.world - m.world)
			return true
		if d < 2.8:
			begin(m, "quill:swing", hero, Pair.Facings.axis(m.art, hero.world - m.world))
			return true
		return false
	var near := d < 3.1 and d > 1.1
	if duet.keeps_off():
		# (one who keeps his distance: by where he will be)
		var d2: float = duet.ahead(0.5).distance_to(m.world)
		near = d2 < 3.2 and d2 > 1.5
	if not duet.may_wind("quill"):
		if _stab <= -0.5 and near:
			duet._asks = duet.clock
		return false
	if _own <= 0.0 and duet.at == "" and duet.pin.is_empty():
		var next := "hem" if _last_own == "pin" else "pin"
		if float(duet.again[next]) > 0.0:
			next = "pin" if next == "hem" else "hem"
		if float(duet.again[next]) <= 0.0 and (duet.begin_hem(m) if next == "hem" else duet.begin_pin(m)):
			_last_own = next
			_own = 6.0
			return true
		_own = 0.6
	# (on her way to where she can reach his shadow she does not fall into her everyday stab: it was lost so nearly every time)
	if _stab <= 0.0 and near and duet._to_pin == Vector2.INF and duet._to_hem == Vector2.INF:
		_stab = 2.4
		begin(m, "quill:stab", hero, duet.aims(m, 0.55))
		return true
	return false


func shown(m) -> Dictionary:
	if _high > 0.12 and act == null and not m.dead and m.art.has("fly"):
		return {"list": "fly", "i": int(duet.clock * 20.0) % maxi(1, m.art.count(0, "fly"))}
	return {}


func start(m, a: Dictionary, _hero) -> void:
	act["a"] = 0
	act["b"] = 0
	var id := str(a["id"])
	if id in ["quill:stab", "quill:pin"]:
		act["rate"] = 1.1
		duet.wind("quill", 0.6)
	elif id == "quill:haul":
		duet.wind("quill", 0.75)
	if id in ["quill:sew", "quill:darn"]:
		_life = float(m.get_meta("struck_n", 0))
	if id == "quill:blind":
		_life = float(m.get_meta("struck_n", 0))
		_turns = 0.0


func acting(m, a: Dictionary, t0: float, t1: float, dt: float, _hero) -> void:
	match str(a["id"]):
		"quill:stab":
			if crossed(t0, t1, 0.6):
				duet._sound("pair_needle")
				if open_to(_hero) and _hero.world.distance_to(m.world + m.face * STAB_AT) <= STAB_R + HERO_R * 0.5:
					blow(m, _hero, float(a["dmg"]) * duet.weight(m))
				duet.hole(m.world + m.face * STAB_AT)
		"quill:hem":
			if t1 > 0.45:
				slide(m, m.face * HEM_PACE * dt)
			for i in STITCHES:
				if crossed(t0, t1, 0.45 + EACH * i + 0.14):
					duet.stitch(m.world + m.face * HEM_AHEAD)
					duet._sound("pair_needle", -5.0)
					if open_to(_hero) and _hero.world.distance_to(m.world + m.face * HEM_AHEAD) <= 0.42 + HERO_R:
						blow(m, _hero, float(a["dmg"]) * duet.weight(m))
			if t1 >= float(a["long"]) - 0.001:
				duet.hem_done(m)
		"quill:haul":
			duet.hauling(m, t0, t1)
		"quill:pin":
			if crossed(t0, t1, 0.6):
				duet.pinned_at(m, m.world + m.face * STAB_AT)
		"quill:darn":
			duet.darning(m, t1)
		"quill:sew":
			# (from far no shot gets past him to her: three of them into his back shake her off it as well)
			var his: float = float(duet.sa.get_meta("struck_n", 0)) if Duet.up(duet.sa) else 0.0
			if t0 <= 0.0 or act["a"] is int:
				act["a"] = his
			duet.sewing(m, dt, float(m.get_meta("struck_n", 0)) - _life >= 1.0 or duet.keeps_off() and his - float(act["a"]) >= 3.0)
		"quill:swing":
			if t0 < 0.5 and t1 >= 0.5:
				duet._sound("pair_snip")
			if t1 >= 0.5 and t1 <= 0.8 and int(act["a"]) == 0:
				# (across before her, from her left to her right: he is struck as they come by him)
				var d: Vector2 = _hero.world - m.world
				var ang := atan2(d.dot(Duet.left(m.face)), d.dot(m.face))
				var now := lerpf(1.35, -1.35, clampf((t1 - 0.5) / 0.2, 0.0, 1.0))
				if ang >= now - 0.1 and absf(ang) < 1.5 and d.length() < SWING_FAR + HERO_R and open_to(_hero):
					act["a"] = 1
					blow(m, _hero, float(a["dmg"]))
					knock(_hero, m.world, 0.9)
					_hero.kick(4.0)
		"quill:whirl":
			_whirls(m, a, t0, t1, dt, _hero)
		"quill:tied":
			if a1.has("to") and t1 < 0.24:
				var to: Vector2 = a1["to"] - m.world
				slide(m, to * clampf((t1 - t0) / maxf(0.02, 0.24 - t0), 0.0, 1.0))
			elif t1 < 2.0:
				m.world += duet.struggle(t0, t1)
		"quill:blind":
			_turns -= dt
			if _turns <= 0.0:
				_turns = randf_range(0.5, 0.9)
				_stagger = Vector2.from_angle(randf() * TAU)
			m.face = m.face.slerp(_stagger, clampf(dt * 5.0, 0.0, 1.0)).normalized()
			slide(m, m.face * 1.3 * dt)
			if float(m.get_meta("struck_n", 0)) - _life >= float(Duet.BLIND_BLOWS) or t1 >= float(a["long"]) - 0.02:
				duet._rags(m.world, 12)
				duet._sound("pair_tear")
				let_go(m)


## THE SHEARS PULL HER ROUND after them, three times, on toward him; then she stands and sways.
func _whirls(m, a: Dictionary, t0: float, t1: float, dt: float, hero) -> void:
	if t1 < 0.5:
		return
	if t0 < 0.5:
		act["f"] = m.face.angle()
		duet._sound("pair_snip")
	m._anim_t = 0.6
	var u := clampf((t1 - 0.5) / 1.7, 0.0, 1.0)
	m.face = Vector2.from_angle(float(act["f"]) + TAU * 3.0 * u)
	var to: Vector2 = hero.world - m.world
	if to.length() > 0.4:
		slide(m, to.normalized() * 2.3 * dt)
	act["b"] = float(act["b"]) - dt
	if float(act["b"]) <= 0.0 and to.length() < 2.5 and open_to(hero) and to.normalized().dot(m.face) > 0.3:
		act["b"] = 0.55
		blow(m, hero, float(a["dmg"]))
		knock(hero, m.world, 0.8)
	if t1 >= float(a["long"]) - 0.02:
		duet.told.append("she is dizzy")
		begin(m, "quill:dizzy", hero, m.face)
