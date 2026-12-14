## THE RANGER'S NEW SWIPE+HOLD MOVE: THE POWER DRAW, A CHARGE (aimed.gd; the doc "Swipe+hold moves: a proposal"; his words, 13 Dec
## 2026: “a power draw or barrage for the ranger”; asked if the Mage's Beam looked right, “Yes, on to the Ranger (Recommended)”,
## the Power Draw charging at the Lunge's slower pace). He draws the bow back to his cheek and lets one heavy arrow fly down the aim.
##   THE DRAW (held): he walks on at 40%, facing his aim, the thumb turning him quickly. Three steps at 0.8, 1.6 and 2.4 s (aimed.gd
##     STEPS), the bowstring creaking at each, his Snipe's own look of a draw filling (heroes/swap_draw.gd snipe_floor and
##     snipe_air: the ring under him filling like a clock in three steps, each with its pulse; his aim along the floor; light rising
##     off him, streaks drawn in to the arrowhead, at full its glint). Held 4 s, he looses by himself; grabbed or frozen, it is broken
##     off and spent.
##   THE LOOSE (let go): one arrow at 22 tiles a second, out to 12 tiles or the first wall, the Snipe's arrow of light, the bigger
##     the fuller the draw. Before the first step: it strikes one enemy for 100% of his tap; the first step, one, 200%; the second,
##     three, 300%; full draw, everything on its line, 500%, knocking each back.
##   Its wait: 15 s from when he looses; its mana his swipe move's. Its words where the swipe move's are: TWIN two arrows a little
##     apart; OF ECHOES a ghost arrow down the same line a moment later, at half.
##   His pictures: standing, his Snipe's own (his bake's lists 42 drawn, 41 held deepening, 43 loosed), the draw deepening over the
##     charge; walking, his stalk with the draw held (aimed-ranger: tools/godot_bake_aimed.ts, src/art/ranger_power_draw.ts), the
##     four ways he goes while he faces his mark, at his cheek or, at full, at its fullest, by how far he has gone.
extends RefCounted

const Aimed := preload("res://scripts/aimed.gd")
const Words := preload("res://scripts/words.gd")
const BakedHero := preload("res://scripts/baked_hero.gd")

const DRAW := {"dmg": [1.0, 2.0, 3.0, 5.0], "hits": [1, 1, 3, 0], "speed": 22.0, "far": 12.0, "r": 0.35, "walk": 0.4, "turn": 9.0,
	"cooldown": 15.0, "twin": 0.12, "echo_after": 0.3}
## (his pictures: his own group's (his Snipe's), and his stalk's in aimed-ranger, the four ways at his cheek (0 to 3), at full (4 to 7))
const HOLD := 41
const HOLD_START := 42
const RELEASE := 43
const WALK_CHEEK := 0
const WALK_FULL := 4
## (his stalk: how far a turn of it takes him (tiles; ranger_power_draw.ts DRAW_WALK_STRIDE, his run's 4.6 tiles a second at 40% for
## 0.64 s), how long after he last went he is still shown going; how long his draw to the anchor takes (his Snipe's begun), and how
## long the deepening of his Snipe's held pictures takes (art/swap_moves_art.ts, 1.5 s) played over the rest of the charge)
const WALK_STRIDE := 4.6 * 0.4 * 0.64
const WALK_GRACE := 0.1
const DRAWN_IN := 0.4
const DEEPEN := 1.5

var h
var art: BakedHero = null
## ("" nothing, "draw" held; how long; its steps; his aim)
var st := ""
var t := 0.0
var steps := 0
var dir := Vector2(1, 0)
var loose_t := -1.0
## (his stalk: how far he has gone in it, where he stood last step, how long since he went, which way)
var walked := 0.0
var _was := Vector2.INF
var _still := 99.0
var _way := 0
## (for the checks: how many, the last's step, how many it struck, its arrows)
var draws := 0
var last_step := -1
var last_shots: Array = []


func _init(hero) -> void:
	h = hero


func pictures() -> BakedHero:
	if art == null and FileAccess.file_exists("res://assets/heroes/aimed-ranger.json"):
		art = BakedHero.new("res://assets/heroes", "aimed-ranger", "dungeon")
	return art


func active() -> bool:
	return st != ""


func stop() -> void:
	st = ""
	loose_t = -1.0


## What his look draws of it, as his Snipe's (ranger.gd snipe_draw): where he aims, how full (0 to 1), how long held, how long since
## it came full (less than 0, not yet). {} while he is not drawing.
func look() -> Dictionary:
	if st != "draw":
		return {}
	var full: float = float(Aimed.STEPS[2])
	var to: Vector2 = h.world + h.face * 6.0
	return {"tx": to.x, "ty": to.y, "power": minf(1.0, t / full), "held": t, "since_full": t - full}


## A step of it (hero.gd, before his kit's moves): a hold begun, the draw. True while he draws (he only walks, slowly).
func step(dt: float, hooked: bool) -> bool:
	var hold = h.aim_hold
	if loose_t >= 0.0:
		loose_t += dt
		if loose_t > 1.0:
			loose_t = -1.0
	if st == "" and hold.began:
		hold.began = false
		if _can(hooked):
			_begin(hold.dir)
	if st != "draw":
		return false
	t += dt
	_gone(dt)
	if hooked or not h.alive or h.frozen_t > 0.0:
		# (held or frozen: it is broken off, and spent)
		_spend()
		st = ""
		return false
	if hold.src != "":
		dir = hold.dir
	_turn_to(dir, dt)
	var n: int = Aimed.step_of(t)
	if n > steps:
		steps = n
		h.sfx.play("bowDraw", linear_to_db(0.5 + 0.2 * n))
		h._tell({"t": "aimed", "what": "step", "n": n})
	# (ONE HAND: its thumb already lifted, let go by itself at the second step)
	if hold.src == "onehand" and steps >= 2:
		hold.let_go()
	if not hold.held or t >= Aimed.LONGEST:
		_loose()
		return false
	return true


func _can(hooked: bool) -> bool:
	if not h.alive or h.scene_pace > 0.0 or hooked or h._riding or h.kit == null or not h.move_open(2):
		return false
	if h.kit.charges[2] < 1:
		return false
	if h.mana < h.mana_of(2):
		h.no_mana()
		return false
	return true


func _begin(d: Vector2) -> void:
	h.kit.roll_breaks()
	st = "draw"
	t = 0.0
	steps = 0
	loose_t = -1.0
	walked = 0.0
	_was = h.world
	_still = 99.0
	dir = d.normalized() if d.length() > 0.001 else h.face
	h._turn(dir)
	h.sfx.play("bowDraw", linear_to_db(0.6))
	h._tell({"t": "aimed", "what": "draw", "x": h.world.x, "y": h.world.y, "dx": dir.x, "dy": dir.y})


func _spend() -> void:
	h.mana -= h.mana_of(2)
	h.kit.charges[2] -= 1
	h.kit.cd[2] = float(DRAW["cooldown"])
	h.kit.full[2] = float(DRAW["cooldown"])
	h.uses[2] += 1


func _turn_to(want: Vector2, dt: float) -> void:
	var fc: Vector2 = h.face
	var a: float = fc.angle()
	var d: float = wrapf(want.angle() - a, -PI, PI)
	var most: float = float(DRAW["turn"]) * dt
	var na: float = a + clampf(d, -most, most)
	h._turn(Vector2(cos(na), sin(na)))


## How far he has gone since last step, and which of his four ways (kit.gd _way_of: toward his mark, his left, back, his right).
func _gone(dt: float) -> void:
	if _was == Vector2.INF:
		_was = h.world
	var d: Vector2 = h.world - _was
	_was = h.world
	if d.length() < 0.004 or d.length() > 1.0:
		_still += dt
		return
	_still = 0.0
	walked += d.length()
	var rel := atan2(d.y, d.x) - atan2(h.face.y, h.face.x)
	_way = roundi(fposmod(rad_to_deg(-rel), 360.0) / 90.0) % 4


func walking() -> bool:
	return st == "draw" and _still < WALK_GRACE


## THE LOOSE: one arrow (Twin's two), down his aim.
func _loose() -> void:
	var n: int = steps
	st = ""
	loose_t = 0.0
	_spend()
	draws += 1
	last_step = n
	var r2: Dictionary = h.loadout.r(2)
	var frac: float = float(DRAW["dmg"][n]) * float(r2["count_dmg"]) * Aimed.of_tap(h)
	var from: Vector2 = h.world
	var way: Vector2 = h.face
	last_shots = []
	var count := 2 if int(r2["count"]) > 1 else 1
	for k in count:
		var a: float = way.angle() + (0.0 if count == 1 else (-1.0 if k == 0 else 1.0) * float(DRAW["twin"]))
		last_shots.append(_arrow(from, Vector2(cos(a), sin(a)), frac, n, 1.0))
	h._cast(2, "snipe", from, way)
	h._boons(2)
	h._time_word_sound(2)
	h.sfx.play("shot", linear_to_db(0.9))
	if n >= 3:
		h.sfx.play("power", linear_to_db(0.7))
	h._tell({"t": "aimed", "what": "loose", "x": from.x, "y": from.y, "n": n})
	# (OF ECHOES: a ghost arrow down the same line a moment later, at its share)
	var echo: float = float(r2["echo"])
	if echo > 0.0:
		h.kit._after(float(DRAW["echo_after"]), func() -> void:
			if h.alive:
				_arrow(from, way, frac * echo, n, 0.5))


## One arrow, `frac` of his blow, by the draw's step `n` (how many it strikes; full, it knocks back), `look` how bright.
func _arrow(from: Vector2, u: Vector2, frac: float, n: int, look: float) -> Dictionary:
	var r2: Dictionary = h.loadout.r(2)
	var power: float = [0.15, 0.4, 0.7, 1.0][n] * look
	var p := {"x": from.x + u.x * 0.4, "y": from.y + u.y * 0.4, "vx": u.x * float(DRAW["speed"]), "vy": u.y * float(DRAW["speed"]),
		"r": float(DRAW["r"]) * float(r2["size"]), "dist": float(DRAW["far"]), "dmg": frac, "element": Words.look_el(r2["element"]),
		"pierce": true, "hit": [], "volley": false, "skill": 2, "trail": 0.0, "words": h.loadout.wfronts(2), "age": 0.0, "n": 0,
		"flown": 0.0, "look": "arrow", "snipe": power, "knock": n >= 3}
	if int(DRAW["hits"][n]) > 0:
		p["hits_left"] = int(DRAW["hits"][n])
	h.kit.shots.append(p)
	return p


## His picture while he draws, and as he looses (hero.gd: in place of his kit's): [list, frame, the group it is of], or [].
func picture(side: int) -> Array:
	var ra := pictures()
	var a = h.art
	if st == "draw":
		if walking() and ra != null:
			var list: int = (WALK_FULL if steps >= 3 else WALK_CHEEK) + _way
			var n: int = ra.count(side, list)
			if n > 0:
				return [list, int(fposmod(walked / WALK_STRIDE, 1.0) * n) % n, ra]
		var ns: int = a.count(side, HOLD_START)
		if ns > 0 and t < DRAWN_IN:
			return [HOLD_START, mini(ns - 1, int(t / DRAWN_IN * ns)), a]
		var nh: int = a.count(side, HOLD)
		if nh == 0:
			return []
		# (his Snipe's deepening played over the rest of the charge; at full, its tremor, round and round)
		var full: float = float(Aimed.STEPS[2])
		var ht: float = (t - DRAWN_IN) / (full - DRAWN_IN) * DEEPEN if t < full else DEEPEN + (t - full)
		var i := int(ht * 30.0)
		var loop := int(DEEPEN * 30.0)
		if i >= nh:
			i = loop + (i - nh) % maxi(1, nh - loop)
		return [HOLD, i, a]
	if loose_t >= 0.0:
		var nr: int = a.count(side, RELEASE)
		if nr > 0 and int(loose_t * 30.0) < nr:
			return [RELEASE, int(loose_t * 30.0), a]
	return []
