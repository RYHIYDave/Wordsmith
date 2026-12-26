## THE CANTOR'S ENTRANCE TO HIS FIGHT MADE PLAIN (act1/cantor_fight.gd; with CANTOR_FIGHT off his old one plays, boss_cines/cantor.gd, which names this file in its stead: `instead`).
## Its keys: boss_cine.gd. HE STRIKES HIS BELL, AND HIS SINGERS CLIMB THEIR STONES AND ANSWER HIM:
##   he stands in the middle of his gorge, his bell on its staff; round him four stones, nobody on them. The hero comes in. He rams the staff into the sand and strikes the bell with the flat of
##   his hand: a ring runs out over all the floor (it harms nobody here). "My choir, sing!" He points at the first stone: a singer climbs it, its pipe fills with light, a ring runs from there;
##   and at the next; four of them, each a note higher. Then he rises to all his height, all his pipes alight, and all of them sing at once: his name.
## What the fight will be is all in it: his bell, the rings, whom he points at. The stones and the singers are the fight's own (cantor_fight_fx.gd) and stay where they are.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Old := preload("res://scripts/boss_cines/cantor.gd")
const DOWN := Vector2(0.70710678, 0.70710678)

const LINE := "My choir, sing!"
## (the times: the staff rammed and his arm drawn back, the stroke; his arm out at each of the four; all of them)
const RAMS := 0.55
const BONG := RAMS + 1.08
const LINE_AT := BONG + 0.75
const POINTS := LINE_AT + 0.5
const NEXT := 0.62
## (a singer called: up his stone, and then his note)
const UP := 0.72
const RISES := POINTS + 4.0 * NEXT + 0.35
const ALL := RISES + 1.05
const OVER := ALL + 1.25

const ENTRANCE := {
	"wait": {"at": "work_at", "clip": "idle", "sound": "bell_ring", "db": -11.5, "near": 6.0, "far": 26.0},
	"at_once": true, "no_ring": true, "walk": {"to": "hero_to", "until": BONG + 0.4},
	"open": [[RISES, OVER]],
	"long": OVER + 0.08, "breath": 1.2,
	"cam": "cam", "zoom": 1.5, "ease": 6.0, "line_beside": 14.0, "line_gap": 90.0,
	"beats": [
		{"t": 0.0, "do": "own", "fn": "sets"},
		{"t": RAMS, "do": "clip", "clip": "gong"},
		{"t": RAMS + 0.36, "do": "own", "fn": "rams"},
		{"t": BONG, "do": "own", "fn": "strikes"},
		{"t": LINE_AT, "do": "own", "fn": "his_line", "secs": 1.5, "says": true},
		{"t": POINTS - 0.32, "do": "own", "fn": "points", "i": 0, "from": 0.0},
		{"t": POINTS + NEXT - 0.22, "do": "own", "fn": "points", "i": 1, "from": 0.1},
		{"t": POINTS + NEXT * 2.0 - 0.22, "do": "own", "fn": "points", "i": 2, "from": 0.1},
		{"t": POINTS + NEXT * 3.0 - 0.22, "do": "own", "fn": "points", "i": 3, "from": 0.1},
		{"t": POINTS, "do": "own", "fn": "climbs", "i": 0},
		{"t": POINTS + NEXT, "do": "own", "fn": "climbs", "i": 1},
		{"t": POINTS + NEXT * 2.0, "do": "own", "fn": "climbs", "i": 2},
		{"t": POINTS + NEXT * 3.0, "do": "own", "fn": "climbs", "i": 3},
		{"t": POINTS + UP, "do": "own", "fn": "answers", "i": 0},
		{"t": POINTS + NEXT + UP, "do": "own", "fn": "answers", "i": 1},
		{"t": POINTS + NEXT * 2.0 + UP, "do": "own", "fn": "answers", "i": 2},
		{"t": POINTS + NEXT * 3.0 + UP, "do": "own", "fn": "answers", "i": 3},
		{"t": RISES, "do": "own", "fn": "rises"},
		{"t": ALL, "do": "own", "fn": "all_sing"},
		{"t": ALL + 0.1, "do": "name", "secs": 3.0},
	],
}


static func F(m):
	return load("res://scripts/act1/cantor_fight_fx.gd").of(m)


## His place: the middle of his gorge, a little up it, his face to us.
static func work_at(m) -> Dictionary:
	if m.mgr == null or m.mgr.map == null or m.mgr.perils == null:
		return {}
	var fx = F(m)
	fx.stands_ready(m)
	var at: Vector2 = fx.mid - DOWN * 0.9
	return {"at": at if m.mgr.clear(at.x, at.y, 0.4) else fx.mid, "face": DOWN}


## The hero comes on into the ring of stones, so far as four and a half tiles from him. Not right before him, as one sees it: there he hides his robe and his feet. He steps aside, to the side he is on.
static func hero_to(c) -> Vector2:
	var d: Vector2 = c.hero.world - c.m.world
	var off := angle_difference(DOWN.angle(), d.angle())
	if absf(off) < 0.85 and d.length() < 4.8:
		for side in ([1.0, -1.0] if off >= 0.0 else [-1.0, 1.0]):
			var to: Vector2 = c.m.world + DOWN.rotated(0.95 * side) * clampf(d.length(), 3.2, 4.2)
			if c.m.mgr.clear(to.x, to.y, 0.4):
				return to
	return c.hero.world if d.length() < 4.8 else c.m.world + d.normalized() * 4.6


## The singers are there, behind their stones.
static func sets(c, _b) -> void:
	var fx = F(c.m)
	fx.begin(c.m, c.m.h2)
	if c.m.h2.singers.is_empty():
		c.m.h2.singers = fx.choir_rises(c.m, c.hero, c.m.max_life * c.m.h2.VOICE_LIFE)
	for o in c.m.h2.singers:
		o.h2.hid = true


static func rams(c, _b) -> void:
	var post: Vector2 = c._beside(0.6, 0.38)
	c.m.h2.heard(c.m, "ram")
	c.hero.kick(3.0)
	F(c.m).throw_(post, Vector2(1, 0.2), 0.6)
	F(c.m).throw_(post, Vector2(-0.4, 1), 0.6)


static func strikes(c, _b) -> void:
	c.m.h2.heard(c.m, "bell_lands")
	c.hero.kick(5.0)
	F(c.m).ring(c.m, c._beside(0.6, 0.38), 0.0, 0, "")


static func his_line(c, b) -> void:
	c.m.call_line(LINE, float(b["secs"]))


## His long arm out at the `i`th stone.
static func points(c, b) -> void:
	var at: Vector2 = F(c.m).places[int(b["i"])]
	c.m.face = (at - c.m.world).normalized()
	c._hand = preload("res://scripts/facings.gd").hand(c.m.art, c.m.face)
	c.m._set_list("lead", true)
	c.m._anim_t = float(b["from"])


static func climbs(c, b) -> void:
	var o = _singer(c, b)
	if o != null:
		o.h2.climbs(UP)
		c.hero.kick(1.0)


static func answers(c, b) -> void:
	var o = _singer(c, b)
	if o != null:
		o.h2.called(0.02)
		c.m.h2.heard(c.m, "voice", c.m.h2.NOTES[int(b["i"])], 0.0, -1.0)
		c.hero.kick(2.0)
		F(c.m).ring(c.m, F(c.m).places[int(b["i"])], 0.0, 0, "")


## To all his height, his face to us, all his pipes to be seen.
static func rises(c, _b) -> void:
	c.m.face = DOWN
	c._hand = preload("res://scripts/facings.gd").hand(c.m.art, c.m.face)
	c.m._set_list("note", true)
	c.m._anim_t = 0.7


static func all_sing(c, _b) -> void:
	for i in c.m.h2.singers.size():
		var o = c.m.h2.singers[i]
		if is_instance_valid(o) and not o.dead:
			o.h2.called(0.02)
			c.m.mgr.sfx._same_last.clear()
			c.m.h2.heard(c.m, "voice", c.m.h2.NOTES[i], 0.0, -4.0)
	c.hero.kick(6.0)
	F(c.m).swells(c.m.world)


static func _singer(c, b):
	var S: Array = c.m.h2.singers
	var i := int(b["i"])
	return S[i] if i < S.size() and is_instance_valid(S[i]) and not S[i].dead else null


## THE CAMERA: the two of them close till his bell has sounded; then back till all four stones are in the picture, and there it stays.
static func cam(c, V: Vector2) -> Dictionary:
	var him: Vector2 = c.m.position
	var high: float = V.y - 2.0 * roundf(V.y * c.BARS)
	var H: Rect2 = c._hero_box().grow(10.0) if is_instance_valid(c.hero) else Rect2(him, Vector2.ZERO)
	var U := Rect2(him + Vector2(-88, -196), Vector2(176, 214))
	var near := _hold(U.merge(H), V, high, 1.2, 1.7)
	# (his bell on the staff's end over him as he rises)
	U = U.merge(Rect2(him + Vector2(-60, -236), Vector2(120, 240)))
	for p in F(c.m).places:
		var s := Iso.to_screen(p.x, p.y)
		U = U.merge(Rect2(s + Vector2(-40, -112), Vector2(80, 128)))
	return Old._mix(near, _hold(U.merge(H), V, high, 0.8, 1.3), (c.t - BONG - 0.35) / 1.1)


static func _hold(U: Rect2, V: Vector2, high: float, least: float, most: float) -> Dictionary:
	return {"at": U.get_center(), "zoom": clampf(minf((V.x - 24.0) / U.size.x, (high - 14.0) / U.size.y), least, most)}
