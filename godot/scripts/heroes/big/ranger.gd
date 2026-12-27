## THE RANGER'S BIG MOVE: THE POWER DRAW, a charge (aimed.gd, aimed_move.gd; his words, 13 Dec 2026: “a power draw or barrage for the ranger”). He draws the bow
## back to his cheek and lets one heavy arrow fly down the aim.
##   THE DRAW (held): he walks on at 40%, facing his aim; the bowstring creaks at each step.
##   THE LOOSE (let go): one arrow at 22 tiles a second, out to 12 tiles or the first wall, the Snipe's arrow, the bigger the fuller the draw. Before the first
##     step it strikes one enemy for 100% of his tap; the first step, one, 200%; the second, three, 300%; full, everything on its line, 500%, knocking back.
##   TWIN: two arrows a little apart; OF ECHOES a ghost arrow down the same line a moment later, at its share.
##   His pictures: standing, his Snipe's own (his bake's lists 42 drawn, 41 held deepening, 43 loosed), the draw deepening over the charge; walking, his stalk
##     with the draw held (aimed-ranger: tools/godot_bake_aimed.ts, src/art/ranger_power_draw.ts), the four ways he goes while he faces his mark, at his cheek
##     or, at full, at its fullest, by how far he has gone.
extends "res://scripts/aimed_move.gd"

const Words := preload("res://scripts/words.gd")
const MOVE := {
	"name": "LONGSHOT", "icon": "snipe", "hit": 5.0,
	"text": "Swipe and hold: draw your bow and aim. Let go: one heavy arrow, 12 tiles far. The arrow hits 1 enemy for 200% of your TAP's damage, 3 enemies for 300%, or, fully drawn, every enemy on the way for 500%, and knocks enemies back. You walk slowly while you draw.",
	"kind": "charge", "mark": "line", "reach": 12.0, "walk": 0.4, "end_walks": true, "mana": 14.0, "cast": "snipe",
	"group": "aimed-ranger",
	"pics": {"big_in": {"list": 42, "own": true, "fps": 20.0}, "big_1": {"list": 41, "own": true}, "big_end": {"list": 43, "own": true}},
	"sound_in": ["bowDraw", -4.4], "sound_step": ["bowDraw", -5.0], "sound_go": ["shot", -1.0],
}
## (his painted moves: painted_moves.gd, ranger/BAKED.md: he sits back on planted feet)
const PAINTED := {"walk": 0.0, "go": 0.13, "pics": {}, "group": ""}
const N := {"dmg": [1.0, 2.0, 3.0, 5.0], "hits": [1, 1, 3, 0], "speed": 22.0, "r": 0.35, "twin": 0.12, "echo_after": 0.3,
	"every": 0.125, "barrage": 0.6, "fan": 0.13}
## (his stalk in aimed-ranger: the four ways at his cheek (0 to 3), at full (4 to 7); how far a turn of it takes him (ranger_power_draw.ts DRAW_WALK_STRIDE); how
## long his draw to the cheek takes, and the deepening of his Snipe's held pictures (art/swap_moves_art.ts, 1.5 s) played over the rest of the charge)
const WALK_CHEEK := 0
const WALK_FULL := 4
const WALK_STRIDE := 4.6 * 0.4 * 0.64
const DRAWN_IN := 0.4
const DEEPEN := 1.5

var _way := 0
var last_shots: Array = []


## BARRAGE (bigbarrage): no draw: eight arrows a second for as long as he is held, 2.5 s at most, in a narrow fan the thumb sweeps.
var _next := 0.0
var _shot := 0


func turned() -> void:
	if h.has("bigbarrage"):
		D.merge({"name": "BARRAGE", "kind": "channel", "longest": 2.5, "turn": 5.0, "pics": {"big_in": {"list": 42, "own": true, "fps": 40.0}, "big_1": {"list": 41, "own": true}, "big_end": {"list": 43, "own": true}}}, true)
	_next = 0.2
	_shot = 0


func pour(dt: float) -> void:
	_next -= dt
	while _next <= 0.0:
		_next += float(N["every"])
		_shot += 1
		var a: float = float(N["fan"]) * [0.0, 0.7, -0.4, 1.0, -0.8, 0.35, -1.0][_shot % 7]
		var p := _arrow(h.world, h.face.rotated(a), float(N["barrage"]) * float(h.loadout.r(2)["count_dmg"]) * Aimed.of_tap(h), 0, 0.6)
		p["hits_left"] = int(h.loadout.r(2)["count"])
		h.sfx.play("shot", -6.0)


func holding(_dt: float) -> void:
	# (which of his four ways he goes: toward his mark, his left, back, his right: kit.gd _way_of)
	var w: Vector2 = h.kit.walked_way
	if w != Vector2.ZERO:
		_way = roundi(fposmod(rad_to_deg(h.face.angle() - w.angle()), 360.0) / 90.0) % 4


## THE LOOSE: one arrow (Twin's two), down his aim.
func go(n: int, _at: Vector2) -> void:
	var r2: Dictionary = h.loadout.r(2)
	var frac: float = float(N["dmg"][n]) * float(r2["count_dmg"]) * Aimed.of_tap(h)
	var from: Vector2 = h.world
	var way: Vector2 = h.face
	last_shots = []
	var count := 2 if int(r2["count"]) > 1 else 1
	for k in count:
		last_shots.append(_arrow(from, way.rotated(0.0 if count == 1 else (-1.0 if k == 0 else 1.0) * float(N["twin"])), frac, n, 1.0))
	if n >= 3:
		h.sfx.play("power", -3.0)
	var echo: float = float(r2["echo"])
	if echo > 0.0:
		h.kit._after(float(N["echo_after"]), func() -> void:
			if h.alive:
				_arrow(from, way, frac * echo, n, 0.5))


## One arrow, `frac` of his blow, by the draw's step `n` (how many it strikes; full, it knocks back), `look` how bright.
func _arrow(from: Vector2, u: Vector2, frac: float, n: int, look: float) -> Dictionary:
	var r2: Dictionary = h.loadout.r(2)
	var p := {"x": from.x + u.x * 0.4, "y": from.y + u.y * 0.4, "vx": u.x * float(N["speed"]), "vy": u.y * float(N["speed"]),
		"r": float(N["r"]) * float(r2["size"]), "dist": by("reach"), "dmg": frac, "element": Words.look_el(r2["element"]),
		"pierce": true, "hit": [], "volley": false, "skill": 2, "trail": 0.0, "words": h.loadout.wfronts(2), "age": 0.0, "n": 0,
		"flown": 0.0, "look": "arrow", "snipe": float([0.15, 0.4, 0.7, 1.0][n]) * look, "knock": n >= 3}
	if int(N["hits"][n]) > 0:
		p["hits_left"] = int(N["hits"][n])
	h.kit.shots.append(p)
	return p


func picture(side: int) -> Array:
	if str(D["kind"]) == "channel" and not list_of("bar_on").is_empty():
		# (painted: eight arrows a second, three pictures to an arrow)
		if st == "hold":
			return pic("bar_in", t, "once") if t < 0.3 else _at("bar_on", int((t - 0.3) * 24.0) % 12)
		return _ending("bar_end")
	if str(D["kind"]) == "channel":
		if st == "hold":
			# (from his draw to the loose and back, over and over)
			var l := list_of("big_end")
			var k := clampf(1.0 - _next / float(N["every"]), 0.0, 0.99)
			if not l.is_empty() and t > 0.2:
				return [l["list"], int(k * mini(5, int(l["n"]))), l["art"]]
			return pic("big_in", t, "once")
		return super(side)
	if st == "hold" and h.art.named("big_1") < 0:
		var ra := group_art()
		if walking() and ra != null:
			var list: int = (WALK_FULL if steps >= 3 else WALK_CHEEK) + _way
			var n: int = ra.count(side_in(ra), list)
			if n > 0:
				return [list, int(fposmod(absf(walked) / WALK_STRIDE, 1.0) * n) % n, ra]
		var l := list_of("big_1")
		if t >= DRAWN_IN and not l.is_empty():
			# (his Snipe's deepening played over the rest of the charge; at full, its tremor, round and round)
			var full: float = float(D["steps"][2])
			var i := int(((t - DRAWN_IN) / (full - DRAWN_IN) * DEEPEN if t < full else DEEPEN + (t - full)) * 30.0)
			var loop := int(DEEPEN * 30.0)
			if i >= int(l["n"]):
				i = loop + (i - int(l["n"])) % maxi(1, int(l["n"]) - loop)
			return [l["list"], i, l["art"]]
	return super(side)
