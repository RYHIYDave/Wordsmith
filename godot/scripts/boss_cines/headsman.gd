## THE HEADSMAN'S ENTRANCE (floor 2), for boss_cine.gd (BOSS INTROS, on since 22 Dec 2026). The pattern for every boss: one
## file per kind, named for it, holding `ENTRANCE` (what boss_cine.gd's header says it may hold) and, if its beats need one, static
## functions of its own for `"do": "own"` beats.
## THE SCENE MADE FOR HIM (docs/audit/2026-12-20/boss-intros/HOW_TO_DRAW.md; his own moves for it: src/art/headsman2_scene.ts, baked by
## tools/godot_bake_entrance_move.ts, from the side the camera sees him from there, `side`).
## HE IS AT HIS WORK BEFORE YOU COME IN (`wait`, boss_cine.gd): from the moment the floor is laid, in his yard's south-west corner, a
## step out from its west wall (work_at: WORK), a brazier's light at his feet, his left side to the gate, honing his axe: its haft across
## his shoulder, its head before his face; a whetstone set by his cheek and drawn out along the whole edge, slow, bearing down, a run of
## sparks growing and falling a long way to the stones; a hard flick off the far horn; the arm swings back; a rest, the edge catching the
## light (list `whet`, going round, 1.9 s, its scrape with it). His hips and feet are still. His light is on him all through.
## The hero comes in, the gate drops behind him; the camera comes to him and sees one whole stroke close (`min_lead`, boss_cine.gd
## `lead`); then, straight out of the flick that ends it (`out`), with no jump: he lifts the axe off his shoulder and stands it up beside
## him, tall, his eyes along its edge, a glint running horn to horn, and lets the stone go (`light`). His hood snaps round to you in two
## frames on the very knock of it on the floor; a small hop, a softer knock, and it lies; "Sharp enough to take your head.", dead still for the whole
## of it; said, he whips round on his feet into the crouch behind his planted axe (`turn`; the camera pulls back to take in the leap),
## which is the first frame of his vault: from there the vault; landed, the axe raised over him and HELD, a glint over it (RAISED: here
## only, not in his fight), and down before you as quick as ever; the fire bursts up behind the blade, which stands bitten in the floor;
## its blast throws the hero back toward the gate (the game's own knock, no harm); then his name, his swing, the fight. The stone he
## dropped lies where it fell (its picture, `headsman-stoneLying.png`) through the fight, flat and harmless.
## Each move a list of its own, each beat its own line here: a beat moved or taken out changes no other file.
extends RefCounted

## (his moves' times, as drawn: written by the bake from src/art/headsman2_turn.ts STAGE_TIMES, the length of his voiced line with them, and
## said nowhere else. His work, `whet`, goes round before the scene, its time the stage's `lead`, not counted here. Each move ends on the
## first frame of the next)
const Times := preload("res://scripts/headsman_entrance_times.gd")
const LIGHT := Times.LIGHT
const T_TURN := LIGHT
const T_VAULT := T_TURN + Times.TURN
## (where in his vault's pictures it takes over: the crouch his turn ends in, art/headsman2_turn.ts VAULT_FROM; the axe raised over him,
## its time in them, and how long it is held there; and so its slam and its end)
const FROM := Times.FROM
const RAISED_AT := 1.24
const RAISED := 0.25
const T_RAISED := T_VAULT + RAISED_AT - FROM
const SLAM := T_VAULT + 1.44 - FROM + RAISED
const OVER := T_VAULT + 2.5 - FROM + RAISED
## (his line, said a breath after his hood has come round to you: his entrance's own, voiced; his three in
## doors.gd are for a retry, when no entrance plays)
const LINE := "Sharp enough to take your head."
## (where he works: tiles from his scaffold's middle, along the floor's x and y; the first of these whose floor is clear and from which
## his vault lands on clear floor, as it lands toward the gate's inside (where the hero is when the gate drops). His vault's carry.)
const WORK := [Vector2(-5.5, 1.2), Vector2(-5.3, 2.925)]
## (in the wide yard of the floor painted anew, headsman_yard.gd: before his great gallows, a step out from its near post)
const WORK_WIDE := [Vector2(1.6, 5.0), Vector2(1.9, 5.4)]
## (Up the yard from the brazier by its front wall, whose light is at his feet: clear of its fire and of the
## wall. And never nearer the hero than his blow carries, headsman.gd VAULT "spot": it bites at the hero or short, never beyond. So in the
## laying whose gate stands two tiles nearer that corner (floor2v3_n3) he works at the second of these: the great bell stands
## where he would come down from farther up; his axe whole over the front wall.)
const REACH := 6.121
const CARRY := 3.061862178478973

const ENTRANCE := {
	## (at least so much of his work seen close once the camera has come to him: the whole of the last stroke, to its flick; the scrape
	## of it, as long as the stroke, its ring on the flick, begun with each round, heard as near as he is)
	"wait": {"at": "work_at", "clip": "whet", "out": Times.OUT, "min_lead": 1.4, "sound": "headsman_hone", "db": -4.0, "near": 7.0, "far": 14.0},
	"long": OVER + 1.53 + 0.37,
	## (with none, a Swift one of him 5.3 tiles off landed his first blow 1.2 s after the player had the hero)
	"breath": 1.4,
	"zoom": 2.0, "toward": 0.97, "up": 34.0, "ease": 10.0,
	## (his line, beside his head, begins this far from his middle, game pixels: close by his hood)
	"line_beside": 14.0,
	"follow": {"from": T_VAULT + 0.85 - FROM, "to": T_VAULT + 1.2 - FROM, "fwd": 3.061862178478973, "left": 0.0},
	"both": {"from": T_VAULT + 0.95 - FROM, "to": SLAM},
	## (his light: on him at his work and with him over to where he lands; a warm pool under him on open floor)
	"light": {"r": 60.0, "a": 0.95, "up": 34.0, "pool": "#ffb45a", "pool_a": 0.4, "pool_r": 48.0, "pool_from": -10.0, "pool_in": 0.2},
	"beats": [
		{"t": 0.0, "do": "clip", "clip": "light", "face": true},
		## THE CAMERA, SHOT BY SHOT. While he sights down his edge, eased to a two-shot: him on the left third, the hero whole on the
		## right, room between them for his line (on the side he faces, close by his hood: `line_beside`); at rest before he speaks.
		{"t": 0.05, "do": "shot", "kind": "two", "zoom": "fit", "most": 1.7, "secs": LIGHT - 0.1},
		{"t": T_TURN, "do": "clip", "clip": "turn"},
		## (the stone on the floor: its knock on the very snap of his hood, and a softer one; nothing sounds under his line)
		{"t": T_TURN + Times.STONE_DOWN, "do": "sound", "name": "step_stone", "db": 1.5},
		{"t": T_TURN + Times.STONE_REST, "do": "sound", "name": "step_stone", "db": -7.0},
		{"t": T_TURN + Times.SAY, "do": "own", "fn": "his_line", "secs": Times.VOICE, "says": true},
		## (as he whips round: the leap, at the closest zoom that holds his whole leap and the hero)
		{"t": T_TURN + Times.WHIP, "do": "shot", "kind": "both", "zoom": "fit", "most": 2.0, "list": "vault", "secs": 0.45},
		{"t": T_VAULT, "do": "own", "fn": "lay_stone"},
		{"t": T_VAULT, "do": "clip", "clip": "vault", "from": FROM},
		{"t": T_VAULT, "do": "own", "fn": "roar"},
		## (landed, the axe up over him: held, and a glint across its edge)
		{"t": T_RAISED, "do": "still", "secs": RAISED},
		{"t": T_RAISED, "do": "own", "fn": "glint", "secs": RAISED},
		{"t": T_RAISED + RAISED, "do": "sound", "name": "swing", "db": -4.0},
		## (pushed in hard as the axe comes down, on its bite and the hero and where he is flung, him whole too; held through the throw)
		{"t": SLAM - 0.15, "do": "shot", "kind": "both", "zoom": "fit", "most": 2.0, "bite": true, "secs": 0.15},
		{"t": SLAM, "do": "slam", "fwd": 6.121, "left": -0.102, "behind": true},
		## (the hero flung off the floor and back to the foot of the gate, well clear of the blast: as high as the hero is tall, 0.48 s in
		## the air, down hard there, a second smaller shake, a short skid; no harm)
		{"t": SLAM, "do": "throw", "to": "throw_to", "secs": 0.48, "up": 78.0, "skid": 0.35, "kick": 5.0},
		{"t": SLAM, "do": "kick", "n": 7.0},
		## (the hit-stop: three frames)
		{"t": SLAM, "do": "hold", "secs": 0.1},
		{"t": SLAM, "do": "sound", "name": "slam", "db": 0.0},
		{"t": SLAM, "do": "sound", "name": "explode", "db": -4.0},
		{"t": OVER - 0.5, "do": "name", "secs": 3.4},
		## (eased out to the game's own zoom only as his name comes up)
		{"t": OVER - 0.5, "do": "shot", "kind": "both", "zoom": 1.0, "secs": 0.8},
		{"t": OVER, "do": "move", "fwd": 3.061862178478973, "left": 0.0},
		{"t": OVER, "do": "clip", "clip": "attack", "face": true},
		{"t": OVER, "do": "sound", "name": "swing", "db": -2.0},
		{"t": OVER + 1.53, "do": "idle"},
	],
}

## His cry as he leaps: in his new fight his own (headsman_fight.gd), else his coat, as he leaves the floor: no roar.
static func roar(c, _b) -> void:
	if preload("res://scripts/headsman_fight.gd").on():
		c.m.mgr.sfx.play("headsman_cry", -1.9)
	else:
		c.m.mgr.sfx.play("gust", -5.0)


## His line, his own (LINE, voiced): said a breath after his hood has come round.
static func his_line(c, b) -> void:
	c.m.call_line(LINE, float(b.get("secs", 2.4)))


## THE GLINT OVER THE AXE HELD UP OVER HIM: a star of light run up its edge from the low horn to the high one, the edge bright behind
## it. (The horns, from his feet, in his picture's own pixels: his vault at RAISED_AT, from the side the entrance is seen from.)
const HORNS := [Vector2(194, -180), Vector2(197, -203), Vector2(190, -226)]

class Glint extends Node2D:
	var secs := 0.25
	var by := Vector2.ONE
	var t := 0.0
	func _process(dt: float) -> void:
		t += dt
		if t >= secs + 0.03:
			queue_free()
		queue_redraw()
	func _on(k: float) -> Vector2:
		return (HORNS[0].lerp(HORNS[1], k * 2.0) if k < 0.5 else HORNS[1].lerp(HORNS[2], k * 2.0 - 1.0)) * by
	func _px(p: Vector2, col: Color, w := 1.0, h := 1.0) -> void:
		draw_rect(Rect2(roundf(p.x / 2.0) * 2.0, roundf(p.y / 2.0) * 2.0, w * 2.0, h * 2.0), col)
	func _draw() -> void:
		var k := clampf(t / secs, 0.0, 1.0)
		for i in 24:
			var j := float(i) / 23.0
			if j <= k and j > k - 0.55:
				_px(_on(j), Color("#fff6e0", 1.0 - (k - j) / 0.6))
		var at := _on(k)
		var r := 3.0 + 5.0 * sin(PI * clampf(k * 0.8 + 0.15, 0.0, 1.0))
		for d in [Vector2(1, 0), Vector2(-1, 0), Vector2(0, 1), Vector2(0, -1)]:
			var i := 0.0
			while i <= r:
				_px(at + d * i * 2.0, Color("#ffffff", 1.0 - 0.7 * i / r))
				i += 1.0
		_px(at - Vector2(2, 2), Color("#ffffff"), 3, 3)


static func glint(c, b) -> void:
	var m = c.m
	var data: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("res://assets/monsters/headsman-entrance.json"))
	var g := Glint.new()
	g.secs = float(b["secs"])
	g.by = m._sprite.scale * float(data.get("props", {}).get("stoneLying", {}).get("density", 1))
	g.position = m._sprite.position
	g.z_index = 45
	m.add_child(g)


## The stone he dropped, laid on the floor where it lies, as his turn's last frame drew it (the vault's pictures have it not): a
## picture on the floor's own layer (look.gd flat_layer), under every figure, hung from his feet as his own pictures are.
static func lay_stone(c, _b) -> void:
	var m = c.m
	var look = _look(c)
	if look == null or look.flat_layer == null:
		return
	var data: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("res://assets/monsters/headsman-entrance.json"))
	var p: Dictionary = data.get("props", {}).get("stoneLying", {})
	if p.is_empty():
		return
	var d := float(p.get("density", 1))
	var s := Sprite2D.new()
	s.texture = load("res://assets/monsters/" + str(p["file"]))
	s.centered = false
	s.offset = -Vector2(float(p["ax"]), float(p["ay"])) * d
	s.scale = m._sprite.scale
	s.position = m.position + m._sprite.position
	s.name = "headsman_stone_lying"
	look.flat_layer.add_child(s)


## (the place of a piece of his yard, by the name its pictures begin with (look.gd's items: x, y on the screen, game pixels): the
## floor's point under its anchor; INF if the yard has none)
static func _piece(look, name: String) -> Vector2:
	var sum := Vector2.ZERO
	var k := 0
	for it in look.data.get("items", []):
		var fr = it.get("frames")
		if fr is Array and not (fr as Array).is_empty() and str(fr[0]).begins_with(name):
			var x := float(it["x"])
			var y := float(it["y"])
			sum += Vector2((x / 16.0 + y / 8.0) / 2.0, (y / 8.0 - x / 16.0) / 2.0)
			k += 1
	return sum / k if k > 0 else Vector2.INF


## WHERE HE WAITS AT HIS WORK (boss_cine.gd `wait`): worked out from his yard's own pieces, the same in every laying of floor 2 (the
## yard is laid round its scaffold, which stands in its middle; its gate is in its far wall along x, where the hero comes in): WORK
## from the scaffold's middle, the yard's south-west, on open floor with nothing between him and the eye; facing the gate's inside,
## as his entrance's pictures are said (he is painted turned round from it: his back to it). {} where the yard has no scaffold or
## gate, or that place is not clear: then he waits as he does today.
static func work_at(m) -> Dictionary:
	var look = m.mgr.main.look if m.mgr != null and m.mgr.main != null else null
	if look == null:
		return {}
	var sc := _piece(look, "the scaffold")
	var gate := _piece(look, "boss gate arch")
	if sc == Vector2.INF or gate == Vector2.INF:
		return {}
	# (the gate's inside: where the hero stands as it drops behind him, about two and a half tiles in)
	var hero_at := gate + Vector2(0, 2.4)
	var rr := minf(m.r, 0.42)
	for off in WORK_WIDE if preload("res://scripts/headsman_yard.gd").is_on(str(look.place)) else WORK:
		var at: Vector2 = sc + off
		var land: Vector2 = at + (hero_at - at).normalized() * CARRY
		if at.distance_to(hero_at) >= REACH and m.mgr.map.walkable(floori(at.x), floori(at.y)) and m.mgr.clear(at.x, at.y, rr) \
				and m.mgr.map.walkable(floori(land.x), floori(land.y)) and m.mgr.clear(land.x, land.y, rr):
			return {"at": at, "face": (gate + Vector2(0, 1.5) - at).normalized()}
	return {}

static func _look(c):
	return c.m.mgr.main.look if c.m.mgr != null and c.m.mgr.main != null else null



## WHERE THE HERO IS FLUNG (boss_cine.gd `throw`): back to the foot of his gate, along the way from him through the hero, as far as
## the gate's foot (its inside, half a tile and more in from it), not past the gate's own width; where that is not clear, as near it
## as is, back toward where the hero stood.
static func throw_to(c, hero_at: Vector2, him: Vector2) -> Vector2:
	var look = _look(c)
	if look == null:
		return Vector2.INF
	var gate := _piece(look, "boss gate arch")
	if gate == Vector2.INF:
		return Vector2.INF
	var foot_y := gate.y + 0.75
	var dir := (hero_at - him).normalized()
	var p := Vector2(gate.x, foot_y)
	if dir.y < -0.2:
		p = hero_at + dir * ((foot_y - hero_at.y) / dir.y)
	p.x = clampf(p.x, gate.x - 1.3, gate.x + 1.3)
	var h = c.hero
	for i in 21:
		var q: Vector2 = p.lerp(hero_at, float(i) / 20.0)
		if h._clear(q.x, q.y):
			return q
	return Vector2.INF


## HIS WIDE YARD (headsman_yard.gd): the moon is his light there, and no fire stands by him to throw a pool on the stones at his feet.
static func no_pool(c) -> bool:
	var look = _look(c)
	return look != null and preload("res://scripts/headsman_yard.gd").is_on(str(look.place))


## AND WHERE THE HERO COMES DOWN IN IT: grit and small chips of the yard's own cobbles knocked up low, fallen again in half a second;
## no ring, and none of the grey violet squares of the other places. False in the other yards: their dust as it was.
const GRIT := ["#93a7ae", "#6c8294", "#8a9ea8", "#60798e", "#46566e"]

static func landed(c, at: Vector2) -> bool:
	if not no_pool(c):
		return false
	var fx = c.m.mgr.fx
	for i in 46:
		var a := randf() * TAU
		var far := randf_range(0.8, 3.4)
		fx.add(at.x + cos(a) * 0.22, at.y + sin(a) * 0.22, randf_range(0.0, 3.0), cos(a) * far, sin(a) * far, randf_range(14.0, 70.0), randf_range(0.28, 0.55), Color(GRIT[randi() % GRIT.size()]), 1.0 if i % 3 else 2.0, 190.0)
	return true
