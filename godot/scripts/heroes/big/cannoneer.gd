## THE CANNONEER'S BIG MOVE: THE BIG ONE, a charge (six_big.gd): the ring put up to 9 tiles off, 2, 3 or 4 wide; let go, the shot throws him back 1, 2 or 3
## tiles, nothing touching him till he lands (what the ball does: heroes/cannoneer.gd _go, _lands).
## HE LOADS WHILE HE WALKS, AND STOPS TO FIRE: the stick walks him any way at two thirds of his pace, the gun upright at his shoulder, his body going the way he walks; the ring lies where the
## aim puts it, whichever way that is. Standing still he looks at it and rams as ever. Let go of, he stops at once, swings round to it through the sides between, stamps his back foot down
## and fires; the stick does nothing till he has landed. (His pictures of it: src/art/heroes6/cannoneer_moves.ts, big_walk and what lies between; without them he stands as he loads.)
extends "res://scripts/heroes/six_big.gd"

const MOVE := {"name": "THE BIG ONE", "verb": "FIRE THE BIG ONE", "icon": "cbig", "mark": "ring", "place": true, "reach": 9.0, "near": 1.0, "go": [0.21, 0.21, 0.3, 0.39], "still": 0.15,
	"safe": true, "cast": "sixbig", "sound_in": ["equip", -3.0], "steps": [0.6, 1.1, 1.7], "longest": 5.0, "walk": 2.0 / 3.0, "lesson": "You load while you walk, and stop to fire."}
## Let go of as he walks: so long he turns to his aim, and so long till he is planted behind the gun (big_plant, thirty a second).
const SWINGS := 0.1
const PLANTS := 4.0 / 30.0
## (standing, no farther off his aim than this he needs no turn)
const ROUND := 0.5
var _back := Vector2.ZERO
var _left := 0.0
var _all := 0.0


func shaped() -> void:
	var K = h.kit
	D["go"] = (MOVE["go"] as Array).map(func(x): return float(x) + lands())
	D["r"] = [K.ring_r(1), K.ring_r(1), K.ring_r(2), K.ring_r(3)]
	if h.kit.own() and not _walks():
		D["walk"] = 0.0


func began() -> void:
	super()
	_on = false
	_set = ""
	_s0 = -1.0
	_there = Vector2.INF
	# (he was running: whichever foot was before him goes on)
	var was: Array = h.kit._shown
	_ran = int(was[1]) if was.size() > 1 and str(was[0]) == "run" else -1


# --- he walks ---

func _walks() -> bool:
	return h.art.named("big_walk") >= 0 and h.art.named("big_plant_0") >= 0


## His body goes the way he walks; standing, he looks at the ring. The ring is the thumb's alone.
func _aim(hold, dt: float) -> void:
	if _way == Vector2.ZERO or walk() <= 0.0 or h.walk_pace() <= 0.0:
		super(hold, dt)
		return
	if hold.src != "":
		dir = hold.dir
	h._turn(_way.normalized())
	far = lerpf(far, _far_wanted(hold), 1.0 - exp(-14.0 * dt))


# --- he stops, swings round and plants himself ---

## (where the ring lay as he let go, and the way he looked)
var _there := Vector2.INF
var _from := 0.0
var _stamped := false


func plants() -> bool:
	if h.kit.own() and not _walks():
		return false
	if not walking() and absf(h.face.angle_to(dir)) < ROUND:
		return false
	_there = spot()
	_from = h.face.angle()
	_which_foot()
	_stamped = false
	st = "plant"
	t = 0.0
	return true


func planted(_dt: float) -> bool:
	var k := clampf(t / SWINGS, 0.0, 1.0)
	h._turn(Vector2.from_angle(lerp_angle(_from, dir.angle(), k)))
	# (his back foot comes down as he is round)
	if k >= 1.0 and not _stamped:
		_stamped = true
		h.kit._say({"t": "cnStamp", "x": h.world.x - dir.x * 0.5, "y": h.world.y - dir.y * 0.5})
	return t >= PLANTS - 0.0001


func spot() -> Vector2:
	return _there if _there != Vector2.INF else super()


func _let_go() -> void:
	super()
	_there = Vector2.INF


func ended(broken: bool) -> void:
	super(broken)
	_there = Vector2.INF


func go(n: int, at: Vector2) -> void:
	super(n, at)
	_back = -h.face
	_all = float(h.kit.N["back"][maxi(0, n - 1)])
	_left = _all


func going(dt: float, _k: float) -> void:
	# (thrown from the moment of the shot)
	if t < lands():
		return
	var by_: float = minf(_left, _all / maxf(0.05, float(_go_for) - lands()) * dt)
	h._slide(_back * by_)
	_left -= by_


func landed(_n: int) -> void:
	h._slide(_back * _left)
	_left = 0.0
	h.kit.comes_down()


# --- his pictures as he loads ---

## Pictures in two steps of his walk, and in the lists that lead into it and out of it.
const ROUNDS := 24
const INTO := 6
const OUT := 5
## (walking or not; how far he had walked, and where in his round, as he began to; the list that leads into it; the list that leads out, and since when he stands)
var _on := false
var _w0 := 0.0
var _f0 := 0
var _in := ""
var _set := ""
var _s0 := -1.0
var _ran := -1
var _foot := 0


func _nth() -> int:
	return floori(maxf(0.0, walked - _w0) / float(h.art.lists["big_walk"]["stride"]) * ROUNDS)


## Which foot is before him now: 0 the left, 12 the right.
func _which_foot() -> void:
	if _on:
		var u := posmod(_f0 + _nth(), ROUNDS)
		_foot = 0 if u < 6 or u >= 18 else 12


func _pic(n: String, i: int) -> Array:
	h.kit._shown = [n, i]
	return [h.art.named(n), i, h.art]


func picture(side: int) -> Array:
	if not h.kit.own() or not _walks() or not st in ["hold", "plant"]:
		return super(side)
	if st == "plant":
		return _pic("big_plant_%d" % _foot, mini(int(t * 30.0), OUT - 2))
	var goes: bool = walking() or (t < 0.1 and _way != Vector2.ZERO and walk() > 0.0)
	if goes and not _on:
		_starts()
	elif _on and not goes:
		_which_foot()
		_on = false
		_set = ("big_set_3_%d" if steps >= 3 else "big_set_%d") % _foot
		_s0 = t
	if _on:
		var n := _nth()
		if _in != "" and n < INTO:
			return _pic(_in, n)
		return _pic(["big_walk", "big_walk", "big_walk_2", "big_walk_3"][steps], posmod(_f0 + n, ROUNDS))
	# (standing: the gun set down if he carried it; then as he has always loaded, each step's ramming as long as the step is)
	var since := 0.0
	if _set != "":
		var i := int((t - _s0) * 30.0)
		if i < OUT:
			return _pic(_set, i)
		since = _s0 + OUT / 30.0
	var S: Array = D["steps"]
	if _set == "" and t < float(S[0]):
		var many: int = h.art.lists["big_in"]["n"]
		return _pic("big_in", mini(int(t / float(S[0]) * many), many - 1))
	var s := maxi(1, steps)
	var from := maxf(since, float(S[s - 1]) if steps > 0 else 0.0)
	var L: Dictionary = h.art.lists["big_%d" % s]
	var fast := maxf(1.0, float(L["n"]) / float(L["fps"]) / maxf(0.1, float(S[s]) - float(S[s - 1]))) if s < 3 else 1.0
	return _pic("big_%d" % s, posmod(int((t - from) * float(L["fps"]) * fast), int(L["n"])))


## He begins to walk: from his run, from the ramming, from behind the loaded gun, or on again before he has set it down.
func _starts() -> void:
	_on = true
	if _set != "" and t - _s0 < 0.08:
		_f0 = _foot
		_in = ""
	elif t < 0.12:
		_f0 = 0 if _ran < 4 or _ran >= 12 else 12
		_in = "big_lift_%d" % _f0
	else:
		_f0 = 1
		_in = "big_take_3" if steps >= 3 else "big_take"
	_set = ""
	_w0 = walked
