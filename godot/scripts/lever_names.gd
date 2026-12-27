## GATE LEVERS NOBODY CAN MISS (the owner, 27 Dec 2026: “Levers for gates need to show up on the mini map and be properly label on screen until they are activated”).
## Over every lever whose gate is still down (doors.gd levers_waiting) stands GATE LEVER, in the letters of STRONGHOLD (exit_names.gd), in the friend's cyan: from any distance,
## as soon as the lever's place is on the screen, over walls, columns and the dark; gone as it is pulled. It lies under nothing of the glass: what would lie on it, it steps clear of.
## (Its mark on both maps: plain_map.gd _marks.)
extends Node2D

const PF := preload("res://scripts/pixel_font.gd")
const Doors := preload("res://scripts/doors.gd")
const TEXT := "GATE LEVER"
const CYAN := Color("#7af8f0")
## (how high over the lever's foot, game pixels; how far clear of what is on the glass, the screen's dots)
const LIFT := 40.0
const CLEAR := 6.0

var main
## (what stands written now, on the screen's dots: for the checks)
var shown: Array = []


func _process(_dt: float) -> void:
	queue_redraw()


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
	return out


func _draw() -> void:
	shown.clear()
	if main == null or main.map == null or main.fx == null:
		return
	var levers: Array = Doors.levers_waiting(main.map)
	if levers.is_empty():
		return
	var on_glass := get_global_transform_with_canvas()
	var view: Rect2 = get_viewport_rect()
	var wd := PF.width(TEXT, "small") + 4.0
	for p in levers:
		var foot := Vector2(main.fx.gx(float(p["x"]), float(p["y"])), main.fx.gy(float(p["x"]), float(p["y"])))
		if not view.has_point(on_glass * (foot * 2.0)) and not view.has_point(on_glass * ((foot - Vector2(0, LIFT * 0.6)) * 2.0)):
			continue
		var at := (foot - Vector2(wd / 2.0, LIFT)).round()
		var r := Rect2(on_glass * ((at - Vector2(0, 1)) * 2.0), Vector2(wd, 7.0) * 2.0 * on_glass.get_scale())
		var to := _clear(r, view)
		at += ((to - r.position) / (2.0 * on_glass.get_scale())).round()
		draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
		draw_rect(Rect2(at.x, at.y - 1.0, wd, 7.0), Color("#07050a", 0.78))
		PF.draw(self, TEXT, at.x + 2.0, at.y, CYAN, {"font": "small"})
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
		shown.append(Rect2(to, r.size))


## Where `r` stands clear of the glass, nearest to where it is: whole on the screen, over, under or beside what would lie on it.
func _clear(r: Rect2, view: Rect2) -> Vector2:
	var glass := _glass()
	var free := func(p: Vector2) -> bool:
		var q := Rect2(p, r.size)
		return view.encloses(q) and not glass.any(func(g): return g.intersects(q))
	var here := r.position.clamp(view.position + Vector2(CLEAR, CLEAR), view.end - r.size - Vector2(CLEAR, CLEAR))
	if free.call(here):
		return here
	var best := here
	var far := INF
	for g in glass:
		for p in [Vector2(here.x, g.end.y + CLEAR), Vector2(here.x, g.position.y - r.size.y - CLEAR), Vector2(g.position.x - r.size.x - CLEAR, here.y), Vector2(g.end.x + CLEAR, here.y),
				Vector2(g.position.x - r.size.x - CLEAR, g.end.y + CLEAR), Vector2(g.end.x + CLEAR, g.end.y + CLEAR)]:
			if free.call(p) and p.distance_to(here) < far:
				far = p.distance_to(here)
				best = p
	return best
