## THE KING'S KNIGHTS (floor 19, the Keep), as the game fights them with their new move on (game/act1_rules/kknight.ts, the rallying
## banner: KNIGHT_BANNER; art/kings_knights_moves.ts, kings_knights_fx.ts, action_f16_knight.ts; render/act1_fx/kknight.ts). His picks:
## “Huge and slow, one each”, “Bigger still”, “Really big”, then “Yes, that's them (Recommended)”; the banner, “The rallying banner”,
## and its reach about twice as big, 7 tiles.
##   THEY WALK at 1.5 tiles a second, slow and heavy.
##   THE CLEAVE (his blow, 2.3 s, within 7.5): fists high, the line it will crack marked; the blade comes down at 34/30 s and THE FLOOR
##     CRACKS on out in a line to 8 tiles, 2.1 across: whoever stands on it struck, x1.4.
##   THE LOW SWEEP (2.5 s, for one within 3.1; never twice running): his left foot set wide, sunk in his knees, turned till his back is seen, the blade low
##     behind him; from 31/30 s it goes round before him at a man's knee, right to left, its point 3.6 to 4 tiles out: whoever it passes over is struck,
##     once, x1.1, and stays where he stands (the owner, 27 Dec 2026: no knockback); a small one of his own is thrown aside, a barrel broken; behind him nobody is. It leaves a scratch in the floor.
##   THE BANNER, once a knight (from 1.5 to 6 tiles off, the first after 2): drawn off his back, unfurled, held aloft, the shockwave's
##     reach marked; at 41/30 s driven into the floor before him to his left: a SHOCKWAVE, a hero within 2.2 of it struck (x0.6) and
##     knocked; IT STANDS: while it stands every enemy within 7 tiles of it hits a third harder (monster.gd _roll); his blows cut it down
##     (three of them). After the move he is his look without it (form 1: kknight_1).
## What they leave: act3/marks19.gd (kknight:crack, kknight:banner).
extends "res://scripts/act3/hc.gd"

const TILE3 := 39.191835884530846
const CLEAVE := {"warn": [0.6, 1.0], "hit": 1.1333333333333333}
const CRACK := {"from": 109.58893601986223 / 39.191835884530846 - 0.4, "reach": 8.0, "wide": 2.1, "long": 2.1, "hold": 1.5, "burst": 0.45, "open": 0.06666666666666667}
const BANNER := {"raised": 0.9, "hit": 1.3666666666666667, "wave": 2.2, "knock": 0.6, "reach": 7.0, "at": Vector2(1.0799270656527187, 0.759948675829691)}
## THE LOW SWEEP (the owner's pick, 26 Dec 2026: “Both hands low on the sword, he mows a wide half circle in front of him at knee height.”), for a hero who stands
## close: where its blade is as it goes round him, from the pictures' own sculpt (tools/knight_sweep_reach.ts): [seconds, degrees round him (his left more than
## nothing), how far out its point is, tiles]. It strikes as it passes, once, over the half circle before him; behind him, or outside its point, it does not.
## (behind its switch while it was made: `--knightsweep=0` leaves him his two old blows: everything_on.gd)
static var KNIGHT_SWEEP := false
const SWEEP := {"hit": 1.1, "half": 90.0, "throw": 1.7, "small": 0.45,
	"blade": [[31.0 / 30.0, -123.0, 3.05], [32.0 / 30.0, -58.0, 3.55], [33.0 / 30.0, 2.0, 4.0], [34.0 / 30.0, 31.0, 3.94], [35.0 / 30.0, 57.0, 3.87], [36.0 / 30.0, 77.0, 3.76], [37.0 / 30.0, 90.0, 3.6], [38.0 / 30.0, 103.0, 3.46]],
	"warn": 0.2, "cut": [-62.0, 34.0], "cut_long": 3.0}
const RALLY := 1.3
const LIFE := 3
const GAIT := {"pace": 1.5, "cycle": 36.0 / 30.0, "setOff": 0.3, "halt": 0.3, "stopAt": 2.8, "slack": 0.8, "trueBack": true}
const ACTS := [
	{"id": "kknight:cleave", "clip": "attack", "long": 2.3, "hit": 1.1333333333333333, "dmg": 1.4, "cooldown": 0.0, "first": 0.5, "after": 0.8, "near": 0.0, "far": 7.5},
	{"id": "kknight:sweep", "clip": "sweep", "long": 2.533, "hit": 1.1, "dmg": 1.1, "cooldown": 0.0, "first": 0.0, "after": 0.8, "near": 0.0, "far": 3.1},
	{"id": "kknight:banner", "clip": "banner", "long": 2.6, "hit": 1.3666666666666667, "dmg": 0.6, "cooldown": 0.0, "first": 2.0, "after": 0.8, "near": 1.5, "far": 6.0},
]


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


## The blade comes down from over his head, so it is felt from his very feet on (tiles before him), not only where the floor cracks. 26 Dec 2026, the owner's words: “they don’t do any
## damage if you’re close on the overhead swing”: up against him it had struck nobody nearer than two tiles.
const CLOSE := -0.3
const CLOSE_WIDE := 2.6


## onCrack: whether `p` is under the blade (CLOSE), or on the crack laid from `s` along `f`.
static func on_crack(s: Vector2, f: Vector2, p: Vector2) -> bool:
	var d := p - s
	var fwd := d.dot(f)
	var side := absf(-d.x * f.y + d.y * f.x)
	if fwd >= CLOSE and fwd < float(CRACK["from"]):
		return side <= CLOSE_WIDE / 2.0
	return fwd >= float(CRACK["from"]) - 0.3 and fwd <= float(CRACK["reach"]) + 0.2 and side <= float(CRACK["wide"]) / 2.0


## RALLY: how much harder one hits now: a third more within 7 tiles of a standing banner.
static func rally_of(m) -> float:
	if m.mgr == null or m.mgr.perils == null:
		return 1.0
	for p in m.mgr.perils.list:
		if str(p.get("a1", "")) == "kknight:banner" and float(p["d"]) < 0.0 and float(p["t"]) >= 0.0 and m.world.distance_to(Vector2(p["x"], p["y"])) <= float(BANNER["reach"]):
			return RALLY
	return 1.0


## Where the sweep's blade is `t` seconds into it, degrees round him; and how far out its point is `deg` round him.
static func blade_at(t: float) -> float:
	var B: Array = SWEEP["blade"]
	for i in range(1, B.size()):
		if t <= float(B[i][0]):
			return lerpf(B[i - 1][1], B[i][1], clampf((t - float(B[i - 1][0])) / (float(B[i][0]) - float(B[i - 1][0])), 0.0, 1.0))
	return float(B[-1][1])


static func blade_out(deg: float) -> float:
	var B: Array = SWEEP["blade"]
	for i in range(1, B.size()):
		if deg <= float(B[i][1]):
			return lerpf(B[i - 1][2], B[i][2], clampf((deg - float(B[i - 1][1])) / (float(B[i][1]) - float(B[i - 1][1])), 0.0, 1.0))
	return float(B[-1][2])


## Whether the blade, gone from `d0` to `d1` degrees, has passed over `p` (`body`: how big it is round).
static func mown(s: Vector2, f: Vector2, hand: int, p: Vector2, d0: float, d1: float, body: float) -> bool:
	var r := from_figure(s, f, hand, p)
	var deg := rad_to_deg(r.angle())
	return absf(deg) <= float(SWEEP["half"]) and deg > d0 and deg <= d1 and r.length() <= blade_out(deg) + body


func can(m, a: Dictionary, _dist: float, _los: bool) -> bool:
	# (the sweep never twice running, and only by one whose pictures have it)
	if str(a["id"]) == "kknight:sweep":
		return KNIGHT_SWEEP and str(a1.get("last", "")) != "kknight:sweep" and m.art.has("sweep")
	# (one banner a knight)
	return str(a["id"]) != "kknight:banner" or int(m.form) == 0


## (the sweep has sounds of its own: his plate as he turns, and then the blade: `acting`)
func own_sound(_m, id: String) -> bool:
	return id == "kknight:sweep"


func start(m, a: Dictionary, _hero) -> void:
	a1["last"] = str(a["id"])
	if str(a["id"]) == "kknight:sweep":
		act["did"] = []
		sound(m, "knight_sweep_turn", 0.7)
		warn(m, "kknight:sweep", SWEEP["warn"], SWEEP["hit"], [], [[-deg_to_rad(SWEEP["half"]), deg_to_rad(SWEEP["half"]), blade_out(0.0)]])
		return
	if str(a["id"]) == "kknight:cleave":
		warn(m, "kknight:cleave", float(CLEAVE["warn"][0]) - 0.2, CLEAVE["hit"], [[0.35, CRACK["reach"], -float(CRACK["wide"]) / 2.0, float(CRACK["wide"]) / 2.0]], [])
	else:
		# (the shockwave's reach marked round where it will go in, as it is held aloft)
		var at: Vector2 = BANNER["at"]
		var w := beside(m.world, m.face, act["hand"], at.x, at.y)
		peril(m, "kknight:bannerwarn", w, {"dur": 1e9, "act": act})


## THE BLADE GOING ROUND, from `t0` to `t1`: whoever it passes over, once.
func _mow(m, a: Dictionary, t0: float, t1: float, hero) -> void:
	var B: Array = SWEEP["blade"]
	if crossed(t0, t1, float(B[0][0]) - 0.06):
		sound(m, "knight_sweep_blade", 0.95)
	if t1 < float(B[0][0]) or t0 > float(B[-1][0]):
		return
	if crossed(t0, t1, B[1][0]):
		peril(m, "kknight:cut", m.world, {"dur": SWEEP["cut_long"]})
	if crossed(t0, t1, SWEEP["hit"]):
		hero.kick(3.6)
	var did: Array = act["did"]
	var hand: int = act["hand"]
	# (a little back of where it was too: whoever runs into it as it passes)
	var d0 := blade_at(t0) - 14.0
	var d1 := blade_at(t1)
	if not did.has(hero) and mown(m.world, m.face, hand, hero.world, d0, d1, HERO_R):
		did.append(hero)
		if finds(hero):
			blow(m, hero, float(a["dmg"]))
			hero.kick(5.0)
	# (what is small and stands in its way is thrown aside, unhurt; barrels and urns break)
	for o in m.mgr.list:
		if is_instance_valid(o) and o != m and not o.dead and not o.boss and not did.has(o) and float(o.r) <= float(SWEEP["small"]) and not away(o) and mown(m.world, m.face, hand, o.world, d0, d1, float(o.r) * 0.5):
			did.append(o)
			var way: Vector2 = (o.world - m.world).normalized()
			o.throw_from(o.world - way - way.orthogonal() * 0.8 * hand, float(SWEEP["throw"]))
	if hero.props != null and is_instance_valid(hero.props) and hero.props.map != null:
		for q in hero.props.map.props:
			if int(q.get("state", 1)) == 0 and (q["kind"] == "barrel" or q["kind"] == "urn") and mown(m.world, m.face, hand, Vector2(q["x"], q["y"]), d0, d1, 0.3):
				hero.props.strike(Vector2(q["x"], q["y"]), 0.0)


func acting(m, a: Dictionary, t0: float, t1: float, _dt: float, hero) -> void:
	if str(a["id"]) == "kknight:sweep":
		_mow(m, a, t0, t1, hero)
		return
	if str(a["id"]) == "kknight:cleave":
		if not crossed(t0, t1, a["hit"]):
			return
		sound(m, "slam", 0.9)
		hero.kick(5.0)
		if on_crack(m.world, m.face, hero.world) and finds(hero):
			blow(m, hero, float(a["dmg"]))
		peril(m, "kknight:crack", m.world, {"dur": CRACK["long"], "hit": 0.0})
		return
	if not crossed(t0, t1, BANNER["hit"]):
		return
	# PLANTED: the shockwave; and it stands
	var at: Vector2 = BANNER["at"]
	var r := from_figure(m.world, m.face, act["hand"], hero.world)
	if Vector2(r.x - at.x, r.y - at.y).length() <= float(BANNER["wave"]) and finds(hero):
		blow(m, hero, float(a["dmg"]))
		knock(hero, m.world + m.face * at.x, float(BANNER["knock"]))
	var w := beside(m.world, m.face, act["hand"], at.x, at.y)
	peril(m, "kknight:banner", w, {"dur": 1e9, "a": m.id, "b": -1.0, "c": 0, "d": -1.0})
	hero.kick(4.0)
	sound(m, "slam", 0.8)
	m.form = 1
	m.mgr.look_to(m, "kknight_1")
