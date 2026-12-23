## WHO LIVES ON THE WALKING HERD, what all five have in common (herd.gd makes one for each monster of the floor: its `h2`): their pictures
## (assets/herdfolk/, baked by tools/herd_folk.ts: one byte a dot, eight true sides), their shade, their turns. Each kind: folk_louse.gd,
## folk_hornet.gd, folk_crab.gd, folk_herder.gd, folk_calf.gd.
## A side is 0 to 7: 0 looks to the right of the screen, 2 at the eye, 4 to the left, 6 away.
extends RefCounted

const Ink := preload("res://scripts/jungle/herd_ink.gd")
const Iso := preload("res://scripts/iso.gd")
const LOOK := """
shader_type canvas_item;
uniform sampler2D inks : filter_nearest;
varying flat vec4 tint;
void vertex() { tint = COLOR; }
void fragment() {
	int i = int(textureLod(TEXTURE, UV, 0.0).r * 255.0 + 0.5);
	if (i == 0) discard;
	vec4 q = texelFetch(inks, ivec2(i, 0), 0);
	COLOR = vec4(q.rgb * tint.rgb, q.a * tint.a);
}
"""
## What each is by its word in who.json.
const KINDS := {"louse": "folk_louse.gd", "hornet": "folk_hornet.gd", "crab": "folk_crab.gd", "herder": "folk_herder.gd", "calf": "folk_calf.gd"}

static var _info := {}

var S = null
var kind := ""
var n := 0
## Its place in its pack; how it is found (who.json: "watch", "sit", "sleep", "seam", "nest" ...); from it to the next of its line.
var idx := 0
var post := ""
var next := Vector2.ZERO
## From it to the rib its rope is tied to, tiles.
var tied := Vector2.INF
var t := 0.0
var clip := ""
var ct := 0.0
var side := 1
var way := Vector2(0.7, 0.7)
var act := ""
var at := 0.0
var cd := 0.0
## (where it is drawn, off its place, dots; how high; how much of it is there)
var ghost := Vector2.ZERO
var high := 0.0
var seen := 1.0
var node: Node2D = null
## (for the checks: held in one picture, [its clip, seconds into it])
var posed: Array = []
## Which list of colours it wears, if not its kind's own ("b", "c": the herders' hats).
var wears := ""
var _pic: Array = []
var _shade: Array = []
var _was: Array = []
var _frame := -1
var _back := -9


static func of(kind_: String):
	return load("res://scripts/jungle/" + KINDS[kind_]).new() if KINDS.has(kind_) else null


## A kind's pictures: clips[name] = {n, fps, loop, p: [frame][side] -> [sheet, x, y, w, h, from its foot x, y]}.
static func info(k: String) -> Dictionary:
	if not _info.has(k):
		var J: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/herdfolk/%s.json" % k))
		for c in J["clips"]:
			var F: Array = []
			for f in int(J["clips"][c]["n"]):
				var row: Array = []
				for s in 8:
					row.append(J["at"].get("%s_%d_%d" % [c, f, s], J["at"].get("%s_%d_1" % [c, f])))
				F.append(row)
			J["clips"][c]["p"] = F
		_info[k] = J
	return _info[k]


static func sheet_of(k: String, i: int) -> String:
	return "folk_" + k + (str(i) if i > 0 else "")


static func side_of(v: Vector2) -> float:
	var s := Iso.to_screen(v.x, v.y)
	return fposmod(atan2(s.y * 2.0, s.x) / (PI / 4.0), 8.0)


func begin(_m) -> void:
	pass


func draws_itself() -> bool:
	return true


func head() -> float:
	return 34.0


func flash() -> float:
	return 2.4


func held_still(_m) -> bool:
	return false


func reachable(m) -> bool:
	return not S._climb.has(m)


func aloft(m) -> bool:
	return S._climb.has(m)


## (how near he must come before it knows of him: herd.gd _step)
func notice() -> float:
	return 8.5


## How much it counts among those awake.
func weight() -> float:
	return 1.0


func step(m, dt: float, hero) -> void:
	if not posed.is_empty():
		return
	cd -= dt
	if act != "" and m.state != "act":
		# (struck out of it: stunned or staggered)
		broken(m)
		act = ""
	if act != "":
		at += dt
	acts(m, dt, hero)
	if act != "":
		m.state = "act"
	elif m.state == "act":
		m.state = "chase"


func acts(_m, _dt: float, _hero) -> void:
	pass


func broken(_m) -> void:
	cd = maxf(cd, 0.6)


func begin_act(m, name: String, c := "") -> void:
	act = name
	at = 0.0
	m.state = "act"
	if c != "":
		play(c, true)


func end_act(m, wait := 1.0) -> void:
	act = ""
	cd = wait
	m.state = "chase"


func play(c: String, again := false) -> void:
	if clip != c or again:
		clip = c
		ct = 0.0


func look(v: Vector2, hold := 0.62) -> void:
	if v.length() < 0.001:
		return
	way = v.normalized()
	var a := side_of(way)
	if absf(wrapf(a - side, -4.0, 4.0)) > hold:
		side = int(roundf(a)) % 8


func pace(m) -> float:
	return m.slow() * m.rage()


## A step on its own back; whether it got anywhere.
func go(m, v: Vector2, speed: float, dt: float, r := 0.3) -> bool:
	var was: Vector2 = m.world
	m.world = m.mgr.map.slide(m.world, r, v * speed * pace(m) * dt)
	return m.world.distance_to(was) > speed * dt * 0.3


## The way to him: round what stands between, and to the ledge if he is across (the floor's own way-finding).
func to_him(m, hero) -> Vector2:
	var to: Vector2 = hero.world - m.world
	if to.length() > 2.0:
		var w: Vector2 = m.mgr.flow_dir(m.world)
		if w != Vector2.ZERO:
			return w.normalized()
	return to.normalized()


func dist(m, hero) -> float:
	return m.world.distance_to(hero.world)


func dust(w: Vector2, n_ := 6) -> void:
	S.landed(w, n_)


# --- its picture ---

func asleep(_m, _dt: float) -> void:
	pass


func _make(m) -> void:
	node = Node2D.new()
	node.draw.connect(_draw)
	m.add_child(node)
	m.move_child(node, 0)


func shown(m) -> Dictionary:
	var now := Engine.get_process_frames()
	if now == _frame:
		return {"hide": true}
	_frame = now
	if node == null:
		_make(m)
	var dt: float = m.get_process_delta_time()
	t += dt
	var held: bool = m.frozen_t > 0.0 and not m.dead
	if not held:
		ct += dt * (1.0 if m.dead else maxf(0.3, m.slow()))
	if m.state == "sleep" and not m.dead:
		asleep(m, dt)
	else:
		ghost = ghost.move_toward(Vector2.ZERO, dt * 60.0)
		seen = move_toward(seen, 1.0, dt * 5.0)
	if not posed.is_empty():
		clip = posed[0]
		ct = posed[1]
		ghost = Vector2.ZERO
		seen = 1.0
	var b: int = m.get_meta("b", 0)
	if b != _back:
		_back = b
		node.material = Ink.mat("folk_%s%s|%d" % [kind, wears, b], LOOK)
	var C: Dictionary = info(kind)["clips"][clip]
	var i := int(ct * float(C["fps"]))
	i = i % int(C["n"]) if C["loop"] else mini(i, int(C["n"]) - 1)
	var up := roundf(high + m._lift)
	var q := [clip, i, side, up]
	if q != _was:
		_was = q
		_pic = C["p"][i][side]
		_shade = info(kind)["at"]["shade_0_%d" % (side % 4)]
		node.queue_redraw()
	node.position = ghost.round()
	node.self_modulate = Color(flash(), flash(), flash(), seen) if m._flash > 0.0 else (Color(0.62, 0.9, 1.25, seen) if held else (Color(1, 1, 1, seen).lerp(Color(0.6, 0.58, 0.74, seen), clampf(m._dead_for - 0.5, 0.0, 1.0)) if m.dead else Color(1, 1, 1, seen)))
	return {"hide": true}


func _draw() -> void:
	if _pic.is_empty():
		return
	var up: float = _was[3]
	var s := _shade
	if clip != "cushion":
		var k := clampf(1.0 - up / 160.0, 0.4, 1.0)
		node.draw_texture_rect_region(Ink.sheet(sheet_of(kind, int(s[0]))), Rect2(Vector2(s[5], s[6]) * k, Vector2(s[3], s[4]) * k), Rect2(s[1], s[2], s[3], s[4]))
	var c := _pic
	node.draw_texture_rect_region(Ink.sheet(sheet_of(kind, int(c[0]))), Rect2(c[5], c[6] - up, c[3], c[4]), Rect2(c[1], c[2], c[3], c[4]))
