## THE HEADSMAN'S ENTRANCE (floor 2), for boss_cine.gd (BOSS INTROS, off till his yes to its film). The pattern for every boss: one
## file per kind, named for it, holding `ENTRANCE` (what boss_cine.gd's header says it may hold) and, if its beats need one, static
## functions of its own for `"do": "own"` beats.
## THE SCENE MADE FOR HIM (docs/audit/2026-12-20/boss-intros/HOW_TO_DRAW.md; his own moves for it: src/art/headsman2_scene.ts, baked by
## tools/godot_bake_entrance_move.ts, from the side the camera sees him from there, `side`).
## HE IS AT HIS WORK BEFORE YOU COME IN (`wait`, boss_cine.gd): from the moment the floor is laid, in his yard's south-west corner,
## on open floor (work_at: six tiles west of his scaffold's middle and half a tile towards the eye, as the yard is laid round it in
## every laying of floor 2; or the next such place where his vault lands clear), his back to the gate, honing his axe: a whetstone run up its edge, twice a second, sparks spraying off it
## (list `whet`, going round). Nothing stands between him and the eye there; his light is on him all through.
## The hero comes in, the gate drops behind him; the camera comes to him as he finishes the stroke he is on (boss_cine.gd `lead`);
## then, out of his work with no jump: he lifts the axe before his face and sights down the edge (a glint runs down it), shoulders
## it, pulls his list from his sash and shakes it open: old parchment, it slaps the stones and bounces, its curled end rolling on
## before him; he reads down it in jerks and stops, a name on it alight in the enemy's gold (`list`); his hood snaps round to you,
## "Your name is on my list.", said standing, the list alight in his hand; said, he lets it fall and whips round on his feet into the
## crouch behind his planted axe (`turn`; the camera pulls back to take in the leap),
## which is the first frame of his vault: from there the vault, and the axe down before you, as in the film of it that was liked
## (headsman.gd ACTS "vault"); its blast throws the hero back toward the gate (the game's own knock, no harm); then his name, his swing,
## the fight. The list he let fall lies on the stones where it fell (its
## picture, `headsman-listLying.png`) through the fight, flat and harmless.
## Each move a list of its own, each beat its own line here: a beat moved or taken out changes no other file.
extends RefCounted

## (his moves' lengths, as baked: the list 37 frames, the turn 55 (its hold while he says his line: art/headsman2_turn.ts SAY_HOLD), at 30 a second; each ends on the first frame of the next. His
## work, `whet` (31 frames, its last its first), goes round before the scene: its time is the stage's `lead`, not counted here)
const LIST := 36.0 / 30.0
const TURN := 54.0 / 30.0
## (in the turn: his hood round to you at its 2nd frame, his line said then; the whip round from its 45th, as his line is done)
const SAY := 2.0 / 30.0
const WHIP := 45.0 / 30.0
const T_TURN := LIST
const T_VAULT := T_TURN + TURN
## (where in his vault's pictures it takes over: the crouch his turn ends in, art/headsman2_turn.ts VAULT_FROM; and so its slam and its end)
const FROM := 0.24
const SLAM := T_VAULT + 1.44 - FROM
const OVER := T_VAULT + 2.5 - FROM
## (his line, said as his hood comes round to you: one of his three, voiced)
const LINE := "Your name is on my list."
## (where he works: tiles from his scaffold's middle, along the floor's x and y; the first of these whose floor is clear and from which
## his vault lands on clear floor, as it lands toward the gate's inside (where the hero is when the gate drops). His vault's carry.)
const WORK := [Vector2(-6.0, 0.5), Vector2(-5.5, 0.2), Vector2(-6.0, -0.2), Vector2(-5.0, 0.6), Vector2(-5.6, 2.925)]
## (and never nearer the hero than his blow carries, headsman.gd VAULT "spot": it bites at the hero or short, never beyond. So in the
## laying whose gate stands two tiles nearer that corner (floor2v3_n3) he works at the last of these, farther along the yard's west, clear of its front wall.)
const REACH := 6.121
const CARRY := 3.061862178478973

const ENTRANCE := {
	## (at least so much of his work seen close once the camera has come to him: the stroke he is on, and another if it is nearly done)
	"wait": {"at": "work_at", "clip": "whet", "min_lead": 0.35},
	"long": OVER + 1.53 + 0.37,
	## (with none, a Swift one of him 5.3 tiles off landed his first blow 1.2 s after the player had the hero)
	"breath": 1.4,
	"zoom": 2.0, "toward": 0.97, "up": 34.0, "ease": 10.0,
	## (his line, beside his head, begins this far from his middle, game pixels: close by his hood)
	"line_beside": 14.0,
	"follow": {"from": T_VAULT + 0.85 - FROM, "to": T_VAULT + 1.35 - FROM, "fwd": 3.061862178478973, "left": 0.0},
	"both": {"from": T_VAULT + 0.95 - FROM, "to": SLAM},
	## (his light: on him at his work and with him over to where he lands; a warm pool under him on open floor)
	"light": {"r": 60.0, "a": 0.95, "up": 34.0, "pool": "#ffb45a", "pool_a": 0.4, "pool_r": 48.0, "pool_from": -10.0, "pool_in": 0.2},
	"beats": [
		{"t": 0.0, "do": "clip", "clip": "list", "face": true},
		## THE CAMERA, SHOT BY SHOT. While he sights down his edge, eased to a two-shot: him on the left third, the hero whole on the
		## right, room between them for his line (on the side he faces, close by his hood: `line_beside`); no move as he speaks.
		{"t": 0.15, "do": "shot", "kind": "two", "zoom": "fit", "most": 1.7, "secs": 0.9},
		{"t": T_TURN, "do": "clip", "clip": "turn"},
		{"t": T_TURN + SAY, "do": "own", "fn": "his_line", "secs": 1.4, "says": true},
		## (as he whips round: the leap, at the closest zoom that holds his whole leap and the hero)
		{"t": T_TURN + WHIP, "do": "shot", "kind": "both", "zoom": "fit", "most": 2.0, "list": "vault", "secs": 0.45},
		{"t": T_VAULT, "do": "own", "fn": "lay_list"},
		{"t": T_VAULT, "do": "clip", "clip": "vault", "from": FROM},
		{"t": T_VAULT, "do": "sound", "name": "boss_roar", "db": -6.0},
		## (pushed in hard as the axe comes down, on its bite and the hero and where he is flung, him whole too; held through the throw)
		{"t": SLAM - 0.15, "do": "shot", "kind": "both", "zoom": "fit", "most": 2.0, "bite": true, "secs": 0.15},
		{"t": SLAM, "do": "slam", "fwd": 6.121, "left": -0.102},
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

## His line, his own (doors.gd LINES has it, voiced): said as his hood comes round.
static func his_line(c, b) -> void:
	c.m.call_line(LINE, float(b.get("secs", 2.4)))


## The list he let fall, laid on the stones where it fell, as his turn's last frame drew it (the vault's pictures have it not): a
## picture on the floor's own layer (look.gd flat_layer), under every figure, hung from his feet as his own pictures are.
static func lay_list(c, _b) -> void:
	var m = c.m
	var look = _look(c)
	if look == null or look.flat_layer == null:
		return
	var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/monsters/headsman-entrance.json"))
	var p: Dictionary = data.get("props", {}).get("listLying", {})
	if p.is_empty():
		return
	var d := float(p.get("density", 1))
	var s := Sprite2D.new()
	s.texture = load("res://assets/monsters/" + str(p["file"]))
	s.centered = false
	s.offset = -Vector2(float(p["ax"]), float(p["ay"])) * d
	s.scale = m._sprite.scale
	s.position = m.position + m._sprite.position
	s.name = "headsman_list_lying"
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
	for off in WORK:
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
