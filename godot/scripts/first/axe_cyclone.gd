## THE WARRIOR'S BIG MOVE, THE THROWER'S: AXE CYCLONE, a charge (aimed_move.gd), in place of Axefall's leap while the heroes drawn new are on (first/first.gd ON). He plants his feet and winds himself up
## with an axe in each hand (the second comes of light, as the tap's does), and a ring round him grows by the step; let go, one turn with both arms flung wide, and both axes are away: opposite each other
## they go round him in a widening circle, out to the ring and once along it, and home into his hands. Every enemy they meet is struck once, for 100% (let go at once), 160%, 260% or 420% of his tap; at
## full whoever is not a boss is Staggered too. Nobody is moved by it. He may walk as soon as they are away: the circle goes with him. His hands are empty meanwhile (first/thrower.gd).
##   TWIN: a second pair a moment later, a little wider; OF ECHOES a weaker one after it.   WIDOWFALL: as he catches them he Cleaves all round him.   HEADLONG: each kill a second off its wait.
extends "res://scripts/aimed_move.gd"

const MOVE := {
	"name": "AXE CYCLONE", "verb": "THROW BOTH AXES", "icon": "whirl", "hit": 4.2,
	"text": "Swipe and hold: plant your feet and draw a second axe. Let go: both axes circle you once, 2m, 3m or 4m away, the longer you held, and return. Every enemy an axe hits takes 160%, 260% or 420% of your TAP's damage. A full charge also applies Stagger.",
	"kind": "charge", "mark": "ring", "reach": [0.0, 0.0, 0.0, 0.0], "r": [1.5, 2.0, 3.0, 4.0], "braced": true,
	"go": [0.2, 0.24, 0.26, 0.28], "still": 0.12, "safe": false, "mana": 14.0, "cast": "whirl",
	"pics": {}, "sound_in": ["swing", -12.0], "sound_go": ["whirl", -3.0],
}
const PAINTED := {"pics": {}}
const N := {"dmg": [1.0, 1.6, 2.6, 4.2], "secs": [0.75, 0.85, 1.0, 1.15], "out": 0.5, "along": 0.3, "turns": [0.9, 0.6, 0.4], "wide": 0.8, "twin_after": 0.28, "up": 24.0}

## (each pair in the air: {t, secs, r, a, k, n, hit, mine})
var pairs: Array = []


## Whether his own two are out of his hands.
func axes_out() -> bool:
	return pairs.any(func(p): return p["mine"])


func go(_n: int, _at: Vector2) -> void:
	h.sfx.play("dodge", -5.0)


func landed(n: int) -> void:
	_fling(n, 1.0, 1.0, true)
	if h.kit != null:
		h.kit.hands_empty = true
	var r2: Dictionary = h.loadout.r(2)
	if int(r2["count"]) > 1:
		h.kit._after(float(N["twin_after"]), func() -> void: _fling(n, 1.0, 1.15, false))
	if float(r2["echo"]) > 0.0:
		h.kit._after(float(N["twin_after"]) * 2.0, func() -> void: _fling(n, float(h.loadout.r(2)["echo"]), 1.0, false))


func _fling(n: int, k: float, wider: float, mine: bool) -> void:
	# (they leave his hands where his arms are: to his right and to his left)
	pairs.append({"t": 0.0, "secs": float(N["secs"][n]), "r": radius(n) * wider, "a": h.face.angle() + PI / 2.0, "k": float(N["dmg"][n]) * k, "n": n, "hit": [], "mine": mine, "at": [h.world, h.world]})
	h.sfx.play("whirl", -2.0)


## How far out a pair is, and how far round, at a share of its time: out in a widening circle, along the ring, and home.
static func way_of(u: float) -> Vector2:
	var o: float = N["out"]
	var al: float = N["along"]
	var T: Array = N["turns"]
	if u < o:
		var k := u / o
		return Vector2(0.18 + 0.82 * k, float(T[0]) * k)
	if u < o + al:
		return Vector2(1.0, float(T[0]) + float(T[1]) * (u - o) / al)
	var k := (u - o - al) / (1.0 - o - al)
	return Vector2(1.0 - 0.95 * k * k, float(T[0]) + float(T[1]) + float(T[2]) * k)


func age(dt: float) -> void:
	if pairs.is_empty():
		return
	for p in pairs:
		p["t"] = float(p["t"]) + dt
		var w := way_of(minf(1.0, float(p["t"]) / float(p["secs"])))
		for s in 2:
			var was: Vector2 = p["at"][s]
			# (to his left, and on round: the way he himself has turned)
			var at: Vector2 = h.world + Vector2.from_angle(float(p["a"]) - TAU * w.y + PI * s) * float(p["r"]) * w.x
			p["at"][s] = at
			var had: int = (p["hit"] as Array).size()
			for m in along(was, at, float(N["wide"]) * float(h.loadout.r(2)["size"]), p["hit"]):
				strike(m, float(p["k"]), had > 2)
				if had == 0:
					h._landed_on(2)
				had += 1
				h.sfx.play("hit", -4.0)
				if int(p["n"]) == 3 and not m.dead and not m.boss:
					m.stagger_from(h.world)
			h._break_props(2, at, 0.6)
	for p in pairs.filter(func(q): return float(q["t"]) >= float(q["secs"])):
		pairs.erase(p)
		if p["mine"]:
			_home(p)


## Both caught; what the words behind it leave is left round him.
func _home(p: Dictionary) -> void:
	h._wake(2, h.world, float(p["r"]) * 0.6, float(p["k"]) * Aimed.of_tap(h))
	if h.kit != null and h.kit.has_method("_caught"):
		h.kit._caught({"skill": 2})
	if Aimed.FreeWords.on() and h.uniques != null and h.uniques.wears("widowfall"):
		var WF: Dictionary = h.uniques.ut["widow"]
		h._tell({"t": "unique", "id": "widowfall", "what": "cleave", "x": h.world.x, "y": h.world.y, "r": WF["r"]})
		h.uniques._say({"id": "widowfall", "what": "cleave"})
		h._blast(2, h.world, float(WF["r"]), float(p["k"]) * float(h.loadout.r(2)["count_dmg"]) * Aimed.of_tap(h) * float(WF["share"]), "whirl", false, -4.0)


func forget() -> void:
	pairs = []
