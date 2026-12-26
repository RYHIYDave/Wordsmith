## THE CANTOR'S CHOIR, A BOSS'S FIGHT GIVEN A SHAPE (queue card "Give three bosses a fight with a shape"; card 9 of
## docs/gameplay/floors_1_to_10.md; the paper: docs/design/boss_shapes.md). His pick of 2 Dec 2026: "After floors are bigger"; the
## floors are bigger now and it is tuned. His rule for a boss, 10 Dec 2026: “Make positioning matter, of you get hit it's
## your fault but it's very hard to not get hit”. (The Headsman's bell and the Ossuary's cave-ins were cut at his word, 11 Dec 2026:
## docs/design/boss_shapes.md.)
##   THE CANTOR: THE CHOIR (floor 8). At half his life four chanters take the rim of his ground and sing; while they sing, two of
##     his copies are torn out of their song beside the hero every 12 s / the voices singing, and repeat his last move, as his own
##     copies do (their blows "choir", as his copies' are). A singer struck down is one voice less; all silent, no more. As he
##     dies, they fall with him.
## ITS SWITCH, CANTOR, ON at his word, 11 Dec 2026: “Yes, on (Recommended)”; `--shape_cantor=0` (or `=1`) for a run. Off,
## nothing here is made and he is as he was. Its checks: check_boss_shapes.gd, `--only=shape_cantor`.
## Its glows over the dark (a child of perils.gd, z 52, as perils.gd's); the enemy's pink burning to gold, nothing cyan; crisp, two
## picture pixels to a game pixel.
extends Node2D

const Iso := preload("res://scripts/iso.gd")

static var CANTOR := true
## (the films' own: each fight begun with the boss's life at this share, so the film comes to the shape soon; 0: as the game has it.
## Read only by check_boss_profile.gd's fight, for the films)
static var start_life := 0.0

## THE CHOIR: from this share of his life (`at`), `voices` chanters, each `life` of his life; two copies every `every` s / the
## voices singing (the first `first` s after they rise), each `side` tiles from the hero, `spread` degrees either side of the way to
## him; torn out of the song over `tail` s; a chanter's spot `rim` tiles in from the edge of his ground; a copy's blows his copies'
## (`roll` of his roll, `hit` on top: as boss_fear.gd "cantor" copies.hit).
const CN := {"at": 0.5, "voices": 4, "life": 0.05, "every": 12.0, "first": 2.0, "side": 3.0, "spread": 70.0, "tail": 0.4, "rim": 1.2,
	"roll": 0.6, "hit": 0.5, "rise": 0.8, "thread": 0.5}
const CHANTER_DEF := {"kind": "chanter", "name": "Chanter", "life": 15, "dmgMin": 5, "dmgMax": 8, "speed": 1.0, "radius": 0.3, "range": 7,
	"windup": 0.6333, "cooldown": 2.6, "xp": 9, "ranged": true, "projSpeed": 7, "keepMax": 5, "element": "phys", "aoe": 0}

## (the enemy's: perils.gd FLAME2, FLAME3)
const PINK := Color("#ff4f8a")
const GOLD := Color("#ffb070")
const GOLD_HI := Color("#ffe0a0")

var map
var boss = null
## (seconds, the fight's own clock, run by his steps)
var clock := 0.0
var _glow: Node2D
## (what is drawn for a moment: the choir rising, threads: {kind, t, dur, ...})
var fx: Array = []

## THE CHOIR's: risen, the singers, their spots, the next copies' wait, how many sang last.
var cn := {}


# --- WHERE IT IS KEPT ---

## The shape of `m`'s fight (one a floor, under perils.gd), made the first time it is asked for.
static func of(m):
	var P = m.mgr.perils
	var n = P.get_node_or_null("BossShapes")
	if n == null:
		n = load("res://scripts/boss_shapes.gd").new()
		n.name = "BossShapes"
		n.map = m.mgr.map
		P.add_child(n)
	return n


## The shape of `m`'s fight if one has been made; else null.
static func made(m):
	if m == null or not is_instance_valid(m) or m.mgr == null or m.mgr.perils == null:
		return null
	return m.mgr.perils.get_node_or_null("BossShapes")


## A run's switch (main.gd _ready): `--shape_cantor=0/1`.
static func read_args(arg: Callable) -> void:
	if str(arg.call("shape_cantor")) != "":
		CANTOR = arg.call("shape_cantor") == "1"


func _ready() -> void:
	_glow = _Glow.new()
	_glow.shapes = self
	_glow.z_index = 52
	add_child(_glow)


class _Glow:
	extends Node2D
	var shapes

	func _draw() -> void:
		shapes._draw_glow(self)


# --- A STEP OF HIS (cantor.gd hands him here every step he is awake, while the switch is on) ---

## A step of the boss `m`, `dt` seconds.
func step(m, dt: float, hero) -> void:
	boss = m
	clock += dt
	_cn_step(m, dt, hero)


func _process(dt: float) -> void:
	for e in fx:
		e["t"] = float(e["t"]) + dt
	fx = fx.filter(func(e): return float(e["t"]) < float(e["dur"]))
	# (he has fallen: the choir falls silent with him)
	var gone: bool = boss == null or not is_instance_valid(boss) or boss.dead
	if gone and not cn.is_empty():
		_cn_silence()
	_glow.queue_redraw()


# --- HIS GROUND ---

## The boss room `m` is in (map.rooms, kind "boss"; the nearest one): {x, y, w, h}.
static func room_of(m) -> Dictionary:
	var best := {}
	var bd := INF
	for r in m.mgr.map.rooms:
		if str(r.get("kind", "")) != "boss":
			continue
		var c := Vector2(float(r["x"]) + float(r["w"]) * 0.5, float(r["y"]) + float(r["h"]) * 0.5)
		var inside: bool = m.world.x >= float(r["x"]) and m.world.x < float(r["x"]) + float(r["w"]) and m.world.y >= float(r["y"]) and m.world.y < float(r["y"]) + float(r["h"])
		var d := -1.0 if inside else c.distance_to(m.world)
		if d < bd:
			bd = d
			best = r
	return best


## The middle of the nearest tile to `p` a body `r` round may stand on (and `ok` says yes to); INF if none within 9 tiles.
func nearest_ground(p: Vector2, r: float, ok := Callable()) -> Vector2:
	var best := Vector2.INF
	var bd := INF
	var tx := floori(p.x)
	var ty := floori(p.y)
	for ring in range(0, 10):
		for dy in range(-ring, ring + 1):
			for dx in range(-ring, ring + 1):
				if maxi(absi(dx), absi(dy)) != ring:
					continue
				var x := tx + dx
				var y := ty + dy
				if not map.walkable(x, y):
					continue
				if ok.is_valid() and not ok.call(y * map.w + x):
					continue
				var c := Vector2(x + 0.5, y + 0.5)
				if not map.fits(c.x, c.y, r):
					continue
				var d := c.distance_to(p)
				if d < bd:
					bd = d
					best = c
		if best != Vector2.INF and ring >= 1:
			return best
	return best


# --- THE CANTOR: THE CHOIR ---

func _cn_step(m, dt: float, hero) -> void:
	if cn.is_empty():
		cn = {"risen": false, "choir": [], "spots": [], "next": 0.0, "sang": 0, "rise_t": -1.0}
	var share: float = m.life / maxf(1.0, m.max_life)
	if not cn["risen"] and share < float(CN["at"]):
		_cn_rise(m, hero)
	if not cn["risen"]:
		return
	var voices := 0
	for o in cn["choir"]:
		if is_instance_valid(o) and not o.dead:
			voices += 1
	if voices < int(cn["sang"]) and m.mgr.loot != null:
		m.mgr.loot.say("A voice of the choir falls silent: %d left" % voices, Color("#ff8a3a"))
		# (the bell's echo till the new sound batch, sfx.gd NEW_SOUNDS: its note choked off)
		m.mgr.sfx.play_new("choir_silent", linear_to_db(0.8), "echo", linear_to_db(0.5))
	cn["sang"] = voices
	if voices <= 0 or not hero.alive:
		return
	cn["next"] = float(cn["next"]) - dt
	if float(cn["next"]) <= 0.0:
		cn["next"] = float(CN["every"]) / voices
		_cn_copies(m, hero)


## THE CHOIR RISES: four chanters at the rim of his ground, a quarter round from each other, singing.
func _cn_rise(m, hero) -> void:
	cn["risen"] = true
	cn["next"] = float(CN["first"])
	m.call_line("Sing for me!", 2.0)
	var Am = load("res://scripts/amalgam.gd")
	var spots: Array = _cn_spots(m).map(func(p): return preload("res://scripts/free_place.gd").set_down(m.mgr, p, 0.35))
	cn["spots"] = spots
	var life: float = roundf(m.max_life * float(CN["life"]))
	for p in spots:
		var to: Vector2 = hero.world - p
		var o = Am.new_monster(m.mgr, m.get_script(), CHANTER_DEF, p, to.normalized() if to.length() > 0.01 else Vector2(1, 0), m.pack_id, life, 0)
		o.set_meta("choir", m)
		Am.put(m.mgr, o)
		o.wake_up()
		cn["choir"].append(o)
		fx.append({"kind": "rise", "x": p.x, "y": p.y, "t": 0.0, "dur": float(CN["rise"])})
	cn["sang"] = cn["choir"].size()
	# (the common roar and the bell till the new sound batch, sfx.gd NEW_SOUNDS: the choir's own chord swelling)
	if m.mgr.sfx.new_on():
		m.mgr.sfx.play("choir_rise", 0.0)
	else:
		m.mgr.sfx.play("boss_roar", linear_to_db(0.6))
		m.mgr.sfx.play("echo", linear_to_db(0.8))
	if m.mgr.loot != null:
		m.mgr.loot.say("%s calls up his choir" % m.title, Color("#ff8a3a"))
	m.mgr.used["shape_choir"] = m.mgr.used.get("shape_choir", 0) + 1


## The choir's spots: from the middle of his ground (floor 8's boss area, else his room) out a quarter round from each other
## (on the diagonals of the screen: north, east, south and west as it is seen), to the last ground there, `rim` back from it.
func _cn_spots(m) -> Array:
	var c: Vector2 = m.world
	var area = map.area("boss") if map.has_method("area") else null
	if area is Dictionary and area.has("blob"):
		c = Vector2(float(area["blob"]["x"]), float(area["blob"]["y"]))
	else:
		var r := room_of(m)
		if not r.is_empty():
			c = Vector2(float(r["x"]) + float(r["w"]) * 0.5, float(r["y"]) + float(r["h"]) * 0.5)
	var out: Array = []
	for k in int(CN["voices"]):
		var w := Vector2(1, 0).rotated(TAU * k / float(CN["voices"]) + PI / 4.0)
		var last := c
		var s := 0.5
		while s < 14.0:
			var p := c + w * s
			if not map.walkable(floori(p.x), floori(p.y)) or not map.fits(p.x, p.y, 0.35):
				break
			last = p
			s += 0.25
		var at := last - w * float(CN["rim"])
		if at.distance_to(c) < 2.0:
			at = c + w * 2.0
		var g := nearest_ground(at, 0.35)
		out.append(g if g != Vector2.INF else at)
	return out


## TWO COPIES TORN OUT OF THE CHOIR'S SONG, beside the hero, one to either side of the way to him, repeating his last move.
func _cn_copies(m, hero) -> void:
	var CNS = load("res://scripts/act1/cantor.gd")
	var which := int(m.h2.a1.get("last", 0))
	var d: Vector2 = m.world - hero.world
	d = d.normalized() if d.length() > 0.05 else Vector2(1, 0)
	var cr := float(m.h2.fear_k(m, "copyRate", 1.0))
	var tail: float = CN["tail"]
	var from: float = float(CNS.COPIES["long"]) - tail
	var long: float = float(CNS.ECHO_MOVES[which]["long"])
	var made := 0
	for j in 2:
		var sgn := 1.0 if j == 0 else -1.0
		for a in [float(CN["spread"]), 50.0, 90.0, 110.0, 30.0, 135.0, 160.0]:
			var p: Vector2 = hero.world + d.rotated(deg_to_rad(a) * sgn) * float(CN["side"])
			if not map.walkable(floori(p.x), floori(p.y)) or not map.fits(p.x, p.y, 0.3):
				continue
			var f: Vector2 = (hero.world - p).normalized()
			var dmg: float = m._roll() * float(CN["roll"]) * float(CN["hit"])
			m.h2.peril(m, "cantor:copy", p, {"a": which, "b": from, "c": j, "d": tail, "dmg": dmg, "fx": f.x, "fy": f.y,
				"dur": tail + long / cr + float(CNS.COPIES["fade"]), "hit": 1e9, "hand": CNS.hand_of(true, f, m.art), "fear_move": "choir", "cr": cr,
				"choir": true})
			var from_pts: Array = []
			for o in cn["choir"]:
				if is_instance_valid(o) and not o.dead:
					from_pts.append(o.world)
			fx.append({"kind": "thread", "x": p.x, "y": p.y, "from": from_pts, "t": 0.0, "dur": float(CN["thread"]) + tail})
			made += 1
			break
	if made > 0:
		m.mgr.sfx.play_new("choir_copy", linear_to_db(0.9), "echo", linear_to_db(0.7))
		m.mgr.used["shape_choir_copies"] = m.mgr.used.get("shape_choir_copies", 0) + made


func _cn_silence() -> void:
	for o in cn.get("choir", []):
		if is_instance_valid(o) and not o.dead:
			o.hurt(1e9)
	cn["choir"] = []
	cn["sang"] = 0


## The choir's singers still singing.
func cn_singers() -> Array:
	var out := []
	for o in cn.get("choir", []):
		if is_instance_valid(o) and not o.dead:
			out.append(o)
	return out


# --- WHAT THE FIGHT RUN READS (check_boss_profile.gd, for the films) ---

## (the films' good player: while the choir sings, he goes for its nearest singer first; {} none)
static func film_target(b, hero) -> Dictionary:
	var n = made(b)
	if n == null or not CANTOR or str(b.kind) != "cantor":
		return {}
	var best = null
	for o in n.cn_singers():
		if best == null or hero.world.distance_to(o.world) < hero.world.distance_to(best.world):
			best = o
	if best == null:
		return {}
	return {"at": best.world, "r": float(best.r), "real": true}


# --- DRAWN ---

## A point of the floor on the screen (picture pixels), on the art's grain (two picture pixels to a game pixel).
static func px(x: float, y: float) -> Vector2:
	var p := Iso.to_screen(x, y)
	return Vector2(roundf(p.x * 0.5) * 2.0, roundf(p.y * 0.5) * 2.0)


## A line on the art's grain: its points on even picture pixels, `w` picture pixels wide.
func _line(c: CanvasItem, a: Vector2, b: Vector2, col: Color, w := 2.0) -> void:
	c.draw_line(Vector2(roundf(a.x * 0.5) * 2.0, roundf(a.y * 0.5) * 2.0), Vector2(roundf(b.x * 0.5) * 2.0, roundf(b.y * 0.5) * 2.0), col, w)


func _draw_glow(c: CanvasItem) -> void:
	if not cn.is_empty():
		_glow_choir(c)
	for e in fx:
		match str(e["kind"]):
			"rise":
				_draw_rise(c, e)
			"thread":
				_draw_thread(c, e)


# --- the choir ---

func _glow_choir(c: CanvasItem) -> void:
	for o in cn_singers():
		var base := px(o.world.x, o.world.y)
		# (its song rising over it: notes and rings, pink burning to gold as they go up)
		for k in 5:
			var u := fposmod(clock * 0.7 + k / 5.0, 1.0)
			var drift := sin((clock + k) * 2.3) * 8.0
			var p := base + Vector2(drift + (k % 2) * 10.0 - 5.0, -70.0 - 70.0 * u)
			var col: Color = PINK.lerp(GOLD, u)
			var a := (1.0 - u) * 0.9
			# (a note: its head and its stem)
			c.draw_rect(Rect2(Vector2(roundf(p.x * 0.5) * 2.0, roundf(p.y * 0.5) * 2.0), Vector2(6, 4)), Color(col, a))
			c.draw_rect(Rect2(Vector2(roundf(p.x * 0.5) * 2.0 + 4.0, roundf(p.y * 0.5) * 2.0 - 10.0), Vector2(2, 10)), Color(col, a))
		var u2 := fposmod(clock * 1.2, 1.0)
		var pts := PackedVector2Array()
		for q in 25:
			var ang := TAU * q / 24.0
			pts.append(px(o.world.x + cos(ang) * (0.4 + 1.1 * u2), o.world.y + sin(ang) * (0.4 + 1.1 * u2)))
		for q in 24:
			if q % 2 == 0:
				_line(c, pts[q], pts[q + 1], Color(PINK, 0.6 * (1.0 - u2)), 2.0)


func _draw_rise(c: CanvasItem, e: Dictionary) -> void:
	var u := clampf(float(e["t"]) / float(e["dur"]), 0.0, 1.0)
	var b := px(float(e["x"]), float(e["y"]))
	var hgt := 140.0 * (1.0 - (1.0 - u) * (1.0 - u))
	var wid := 18.0 * (1.0 - u) + 4.0
	c.draw_rect(Rect2(b + Vector2(-wid * 0.5, -hgt), Vector2(wid, hgt)), Color(PINK, 0.55 * (1.0 - u)))
	c.draw_rect(Rect2(b + Vector2(-2, -hgt), Vector2(4, hgt)), Color(GOLD_HI, 0.8 * (1.0 - u)))
	var pts := PackedVector2Array()
	for q in 25:
		var ang := TAU * q / 24.0
		pts.append(px(float(e["x"]) + cos(ang) * 1.6 * u, float(e["y"]) + sin(ang) * 1.6 * u))
	for q in 24:
		_line(c, pts[q], pts[q + 1], Color(GOLD, 0.8 * (1.0 - u)), 2.0)


func _draw_thread(c: CanvasItem, e: Dictionary) -> void:
	# (the song running from each singer to where the copy is torn out of it: dots along a wavering line, travelling)
	var t: float = e["t"]
	var u := clampf(t / float(CN["thread"]), 0.0, 1.0)
	var to := px(float(e["x"]), float(e["y"])) + Vector2(0, -40)
	var fade := 1.0 - clampf((t - float(CN["thread"])) / float(CN["tail"]), 0.0, 1.0)
	for f in e["from"]:
		var a := px(f.x, f.y) + Vector2(0, -80)
		var n := 24
		for q in n:
			var s := float(q) / n
			if s > u:
				break
			var p := a.lerp(to, s) + Vector2(0, -sin(s * PI) * 50.0 + sin(s * 18.0 + t * 20.0) * 4.0)
			var col: Color = PINK.lerp(GOLD, s)
			c.draw_rect(Rect2(Vector2(roundf(p.x * 0.5) * 2.0, roundf(p.y * 0.5) * 2.0), Vector2(4, 4)), Color(col, 0.85 * fade))
	if u >= 1.0:
		var r := 10.0 + 30.0 * (1.0 - fade)
		c.draw_arc(to, r, 0.0, TAU, 24, Color(GOLD, 0.8 * fade), 2.0)
