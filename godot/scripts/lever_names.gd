## THE NAMES OVER THE GATES' LEVERS AND THE CHESTS (the owner, 27 Dec 2026: “Levers for gates need to show up on the mini map and be properly label on screen until they are activated”;
## “Label chests as well”). Never in town. From any distance, as soon as the thing's place is on the screen, over walls, columns and the dark, in the friend's cyan on a dark strip:
##   GATE LEVER over every lever whose gate is still down (doors.gd levers_waiting), in the letters of the attacks' names at the foot (slate.gd LINE); gone as it is pulled.
##   CHEST over every closed chest HE HAS SEEN, by the rule of its box on the map (plain_map.gd _seen_at: once seen it stays, with a run saved halfway too), in the small
##     letters of STRONGHOLD (exit_names.gd); gone as it opens. One held shut says what opens it, in the same place (held_by);
##     one that is hidden in something (under the boat, in the wreck of the Last Mooring) says nothing till it is there.
##   MUFFLED BELL over the city's bell that starts the timed fight, and under it what is asked (act2/bells.gd label), while it is gagged and once he has seen it: larger, its name in
##     the letters of the pages' heads, the line in those of the attacks' names, inked round instead of on a strip; never on the roof of its own stand.
## None lies on another, on his own life over his head, on a monster's name or life, on a piece's name on the floor, or under what is on the glass: it steps clear, at once, and comes back once its place has been free
## for a moment. While a film holds the screen none is drawn. (The lever's mark on both maps: plain_map.gd _marks.)
extends Node2D

const PF := preload("res://scripts/pixel_font.gd")
const S := preload("res://scripts/slate.gd")
const Doors := preload("res://scripts/doors.gd")
const CYAN := Color("#7af8f0")
const STRIP := Color("#07050a", 0.78)
## (how high over its foot a lever's name and a chest's stand, game pixels; how far clear of what is on the glass, the screen's dots, and of another name)
const LIFT := {"lever": 40.0, "chest": 26.0}
const ORDER := {"lever": 0, "bell": 1, "chest": 2}
const CLEAR := 6.0
const APART := 2.0
## (the bell's: the sizes of its two lines, dots to a letter's dot; the gap between them)
const BELL := [3, 2]
const GAP := 7.0
## (how long a name's own place must be free before it goes back to it)
const REST := 0.35

var main
## (what stands written now, on the screen's dots: for the checks; the levers', and the chests' as [what it says, where])
var shown: Array = []
var chests: Array = []
var bell: Array = []
## (by the thing's place: [how far it has stepped aside, since when its own place is free])
var _aside := {}


func _process(_dt: float) -> void:
	queue_redraw()


## What a chest held shut waits for ("" nothing to say): the miners' strongbox of level 4 (diggers_breach.gd), the hunters' cage (jungle/way_traps.gd).
func held_by(p: Dictionary) -> String:
	var b = main.breach
	if b != null and is_instance_valid(b) and not b.box_prop.is_empty() and is_same(b.box_prop, p):
		return "KILL THE MINI FLESHMANCER" if b.fm_m != null and is_instance_valid(b.fm_m) and not b.fm_m.dead else ""
	if str(main.place) == "trollcity":
		return "BREAK THE CAGE"
	return ""


## Whether he has seen what stands at `at`, as the map has it.
func _seen(at: Vector2) -> bool:
	return main._mini != null and main._mini.plain != null and main._mini.plain._seen_at(at)


## Everything that has a name to be written: [lever, chest or bell, what it says, where it stands, how high its own stand reaches (the bell's)].
func _things() -> Array:
	var out: Array = []
	for p in Doors.levers_waiting(main.map):
		out.append(["lever", "GATE LEVER", Vector2(float(p["x"]), float(p["y"]))])
	for p in main.map.props:
		if str(p.get("kind", "")) == "chest" and p.has("state") and int(p["state"]) != 1 and _seen(Vector2(float(p["tx"]), float(p["ty"]))):
			var says := "CHEST" if int(p["state"]) == 0 else held_by(p)
			if says != "":
				out.append(["chest", says, Vector2(float(p["x"]), float(p["y"]))])
	var r = main.rift
	if r != null and is_instance_valid(r) and r._chest != null and is_instance_valid(r._chest) and not r._chest.open and _seen(r.at):
		out.append(["chest", "CHEST", r.at])
	var b = main.bells
	if b != null and is_instance_valid(b):
		var l: Dictionary = b.label()
		if not l.is_empty():
			out.append(["bell", l["text"], l["at"], float(l["up"])])
	return out


## How high over its foot a thing's name hangs, game pixels.
func _lift(t: Array) -> float:
	return float(t[3]) + 9.0 if t[0] == "bell" else float(LIFT[t[0]])


## How large what it says is, picture pixels.
func _size(t: Array) -> Vector2:
	if t[0] == "bell":
		return Vector2(maxf(S.width(t[1][0], BELL[0]), S.width(t[1][1], BELL[1])) + 8.0, 7.0 * (BELL[0] + BELL[1]) + GAP + 8.0)
	return Vector2(S.width(t[1], S.LINE) + 12.0, 7.0 * S.LINE + 8.0) if t[0] == "lever" else Vector2(PF.width(t[1], "small") + 4.0, 7.0) * 2.0


## What lies on the glass, the screen's dots: his corner and what is written under it, the small map, the pause button, the attacks at the foot.
func _glass() -> Array:
	var out: Array = []
	var hud = main._hud
	if hud != null and hud.visible:
		out.append_array(hud.written)
		if hud.foot_top > 0.0:
			out.append(Rect2(hud.position.x, hud.position.y + hud.foot_top * 2.0, hud.size.x, 4000.0))
	var mini = main._mini
	if mini != null and mini.visible:
		var W := floorf(mini.size.x / 2.0)
		for r in [mini._map_r(W), mini._pause_r(W)]:
			out.append(Rect2(mini.position + r.position * 2.0, r.size * 2.0))
	return out.map(func(r): return (r as Rect2).grow(CLEAR))


## What is written among the figures: the monsters' names and lives, the names of what lies on the floor.
func _written(view: Rect2) -> Array:
	var out: Array = []
	var h = main.hero
	if h != null and h.alive:
		# (his own life over his head: hero.gd _draw)
		out.append((h.get_global_transform_with_canvas() * Rect2(-23.0, -110.0 - h._lift, 46.0, 18.0)).grow(APART))
	if main._monsters != null:
		for m in main._monsters.list:
			if is_instance_valid(m) and not m.dead and view.grow(120.0).has_point(m.get_global_transform_with_canvas().origin):
				for r in [m.name_view_box(), m._bar_view_box()]:
					if r.has_area():
						out.append(r.grow(APART))
	if main.loot != null:
		for d in main.loot._drops:
			if d.has("tag") and is_instance_valid(d["tag"]) and d["tag"].is_visible_in_tree():
				var tag: Node2D = d["tag"]
				var w := PF.width(tag.text.left(30), "small") + 4.0
				out.append(tag.get_global_transform_with_canvas() * Rect2(-w, (-tag.up - 1.0) * 2.0, w * 2.0, 14.0).grow(APART))
	return out


func _draw() -> void:
	shown.clear()
	chests.clear()
	bell.clear()
	if main == null or main.map == null or main.fx == null or main.is_home(main.place) or (main._hud != null and (main._hud.card_only or not main._hud.visible)):
		return
	var on_glass := get_global_transform_with_canvas()
	var k := on_glass.get_scale().x
	var view: Rect2 = get_viewport_rect()
	var here: Array = []
	for t in _things():
		var foot: Vector2 = on_glass * (Vector2(main.fx.gx(t[2].x, t[2].y), main.fx.gy(t[2].x, t[2].y)) * 2.0)
		if view.has_point(foot) or view.has_point(foot - Vector2(0, _lift(t) * 1.2 * k)):
			here.append([t, foot])
	if here.is_empty():
		_aside.clear()
		return
	# (the levers first, then what stands nearest the eye: those stay where they are, the others make way)
	here.sort_custom(func(a, b): return a[1].y > b[1].y if a[0][0] == b[0][0] else ORDER[a[0][0]] < ORDER[b[0][0]])
	var glass := _glass()
	var full: Array = glass + _written(view)
	var now := Time.get_ticks_msec() / 1000.0
	for q in here:
		var t: Array = q[0]
		var big: bool = t[0] == "lever"
		var size := _size(t) * k
		var own := Rect2((q[1] - Vector2(size.x / 2.0, _lift(t) * 2.0 * k + (size.y - 14.0 * k))).round(), size)
		var key := str(t[2])
		var was: Array = _aside.get(key, [Vector2.ZERO, now])
		# (the bell's never on its own stand)
		var clear_of := full
		if t[0] == "bell":
			var up: float = float(t[3]) * 2.0 * k
			clear_of = full + [Rect2(q[1].x - 46.0 * k, q[1].y - up, 92.0 * k, up)]
		var to := _clear(own, view, clear_of) - own.position
		if to != Vector2.ZERO:
			was = [to, INF]
		elif was[0] != Vector2.ZERO:
			# (free again: it stays where it is till that has held for a moment, unless something lies there)
			if was[1] == INF:
				was[1] = now
			var stays := Rect2(own.position + was[0], size)
			if now - float(was[1]) > REST or not view.encloses(stays) or clear_of.any(func(g): return g.intersects(stays)):
				was = [Vector2.ZERO, now]
		_aside[key] = was
		var r := Rect2(own.position + was[0], size)
		full.append(r.grow(APART))
		draw_set_transform_matrix(on_glass.affine_inverse() * Transform2D(0.0, Vector2(k, k), 0.0, r.position))
		if t[0] == "bell":
			var mid := size.x / k / 2.0
			S.text(self, Vector2(mid, 4.0), t[1][0], CYAN, BELL[0], "c", true)
			S.text(self, Vector2(mid, 4.0 + 7.0 * BELL[0] + GAP), t[1][1], CYAN, BELL[1], "c", true)
			bell.append(r)
			continue
		draw_rect(Rect2(Vector2.ZERO, size / k), STRIP)
		if big:
			S.text(self, Vector2(6.0, 4.0), t[1], CYAN, S.LINE)
			shown.append(r)
		else:
			draw_set_transform_matrix(on_glass.affine_inverse() * Transform2D(0.0, Vector2(k * 2.0, k * 2.0), 0.0, r.position))
			PF.draw(self, t[1], 2.0, 1.0, CYAN, {"font": "small"})
			chests.append([t[1], r])
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


## Where `r` stands clear of all of `full`, nearest to where it is, whole on the screen: over, under or beside what would lie on it.
func _clear(r: Rect2, view: Rect2, full: Array) -> Vector2:
	var free := func(p: Vector2) -> bool:
		var q := Rect2(p, r.size)
		return view.encloses(q) and not full.any(func(g): return g.intersects(q))
	var inside := Rect2(view.position + Vector2(CLEAR, CLEAR), (view.size - r.size - Vector2(CLEAR, CLEAR) * 2.0).max(Vector2.ONE))
	var here := r.position.clamp(inside.position, inside.end)
	if free.call(here):
		return here
	# (every line along the edge of something near it, up and down and across)
	var xs := [here.x]
	var ys := [here.y]
	for g: Rect2 in full:
		if g.grow(90.0).intersects(Rect2(here, r.size)):
			ys.append_array([g.position.y - r.size.y, g.end.y])
			xs.append_array([g.position.x - r.size.x, g.end.x])
	var best := here
	var far := INF
	for y in ys:
		for x in xs:
			var p := Vector2(x, y)
			# (up or down before to the side: it stays over what it names)
			var d := absf(p.y - here.y) + absf(p.x - here.x) * 1.6
			if d < far and free.call(p):
				far = d
				best = p
	return best
