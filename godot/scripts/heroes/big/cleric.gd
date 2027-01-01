## THE CLERIC'S BIG MOVE: JUDGEMENT, a charge (six_big.gd): the flail round over her head, wider with each step, striking all under it; let go, it comes down
## 3, 4.5 or 6 tiles ahead and a wave rolls on (heroes/cleric.gd singes, _go, _comes_down).
## SHE WALKS UNDER IT (his words, 26 Dec 2026: “I should be able to move during the swipe+hold on the cleric”): the stick walks her any way at half her pace, her body going the way she
## walks, the iron round over her head all the while; the mark lies where the thumb puts it. Let go of, she swings round to it and brings it down. (Her pictures of it: big_walk_in,
## big_walk, big_walk_2 and big_walk_3 in cleric_anew_swold, src/art/heroes6/cleric_moves.ts BIG_WALKS; without them she stands as she swings.)
extends "res://scripts/heroes/six_big.gd"

const MOVE := {"name": "JUDGEMENT", "verb": "BRING IT DOWN", "icon": "judge", "mark": "ring", "go": 0.3, "still": 0.2, "cast": "sixbig", "sound_in": ["equip", -3.0], "walk": 0.5,
	"lesson": "You can walk while you swing."}
## Let go of as she looks another way: so long she swings round to her mark.
const SWINGS := 0.1
## Pictures in one circle of the iron, and in one round of her steps.
const CIRCLE := 12
const ROUNDS := 24


func shaped() -> void:
	D["reach"] = four(h.kit.N["far"])
	D["r"] = float(h.kit.N["r"]) * float(h.loadout.r(2)["size"])
	if h.kit.own() and not _walks():
		D["walk"] = 0.0


func _walks() -> bool:
	return h.arts.has("swold") and h.arts["swold"].named("big_walk") >= 0


## Her body goes the way she walks; standing, she looks at her mark. The mark is the thumb's alone.
func _aim(hold, dt: float) -> void:
	if _way == Vector2.ZERO or walk() <= 0.0 or h.walk_pace() <= 0.0:
		super(hold, dt)
		return
	if hold.src != "":
		dir = hold.dir
	turn_to(_way.normalized(), dt)
	far = lerpf(far, _far_wanted(hold), 1.0 - exp(-14.0 * dt))


# --- the iron goes round, whether she stands or walks ---

## (the picture she is at in the list shown; which list: 0 as she swings it up, then the kit's three steps; how far she had walked a frame ago)
var _f := 0.0
var _n := 0
var _w := 0.0


func began() -> void:
	super()
	_f = 0.0
	_n = 0
	_w = 0.0


func holding(dt: float) -> void:
	h.kit.singes(dt)
	_rounds(dt)


## Standing, thirty pictures a second. Walking, as many as the floor she has covered asks for, so that her feet stay where they are set down; the iron goes with them.
func _rounds(dt: float) -> void:
	var pace := 30.0
	if walking() and _walks():
		pace = clampf(absf(walked - _w) / maxf(0.001, dt) / float(h.arts["swold"].lists["big_walk"]["stride"]) * ROUNDS, 18.0, 48.0)
	_w = walked
	_f += pace * dt
	if _n == 0:
		if _f >= ROUNDS:
			_n = 1
			_f -= ROUNDS
	# (a step reached: the wider circle begins as she is at the beginning of a round, or just past it, and so nothing of her jumps)
	elif _n < steps and fmod(_f, ROUNDS) < 5.0:
		_n = steps
		_f = fmod(_f, ROUNDS)


func picture(side: int) -> Array:
	if not h.kit.own() or not st in ["hold", "plant"] or h.art.named("big_in") < 0:
		return super(side)
	var i := int(_f + 0.001)
	if walking() and _walks():
		var a = h.arts["swold"]
		var n_: String = ["big_walk_in", "big_walk", "big_walk_2", "big_walk_3"][_n]
		i = mini(i, ROUNDS - 1) if _n == 0 else i % ROUNDS if _n == 1 or i < ROUNDS else CIRCLE + (i - CIRCLE) % ROUNDS
		h.kit._shown = [n_, i]
		return [a.named(n_), i, a]
	var s_: String = ["big_in", "big_1", "big_2", "big_3"][_n]
	i = mini(i, ROUNDS - 1) if _n == 0 else i % CIRCLE if _n == 1 or i >= CIRCLE * 2 else i
	if _n > 1 and int(_f + 0.001) >= CIRCLE * 2:
		i += CIRCLE
	h.kit._shown = [s_, i]
	return [h.art.named(s_), i, h.art]


# --- let go of as she looks another way ---

func plants() -> bool:
	if not _walks() or absf(h.face.angle_to(dir)) < 0.5:
		return false
	st = "plant"
	t = 0.0
	_from = h.face.angle()
	return true


var _from := 0.0
func planted(dt: float) -> bool:
	_f += 30.0 * dt
	h._turn(Vector2.from_angle(lerp_angle(_from, dir.angle(), clampf(t / SWINGS, 0.0, 1.0))))
	return t >= SWINGS
