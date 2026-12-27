## THE EXITS' NAMES (ways.gd EXIT_LABELS; game/exit_labels.ts; render.ts, the labels): over everything, as the town's services' names
## are drawn (town.gd _draw_names): the small letters on a dark strip; white when he is within 3 tiles, else the friend's pale cyan;
## only where he has seen. Its names: the floor's way out's (ways.gd), or its stairwell's (stairs.gd).
extends Node2D

const PF := preload("res://scripts/pixel_font.gd")
const Ways := preload("res://scripts/ways.gd")

var main


func _process(_dt: float) -> void:
	queue_redraw()


func _draw() -> void:
	if main == null or main.fx == null or not Ways.EXIT_LABELS["on"]:
		return
	var labels: Array = []
	if main.ways != null and is_instance_valid(main.ways):
		labels.append_array(main.ways.exit_labels())
	if main._stairs != null and is_instance_valid(main._stairs):
		labels.append_array(main._stairs.exit_labels())
	if main.home_way != null and is_instance_valid(main.home_way):
		labels.append_array(main.home_way.exit_labels())
	# (THE STRONGHOLDS' DOORS that stand open: act1/hold_gate.gd)
	var H = main.holds
	if H != null and is_instance_valid(H) and "gates" in H and H.inside < 0:
		for g in H.gates:
			var l: Dictionary = g.label() if g != null else {}
			if not l.is_empty():
				labels.append(l)
	# (the first stronghold told: the guide's arrow over its altar, act1/hold_hint.gd)
	var mark = main.guide.hold_hint.mark if main.guide != null else null
	if mark != null:
		draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
		preload("res://scripts/guide.gd").point_arrow(self, roundf(main.fx.gx(mark.x, mark.y)), roundf(main.fx.gy(mark.x, mark.y) - 15.0), Time.get_ticks_msec() / 1000.0)
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	if labels.is_empty():
		return
	var h = main.hero
	draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
	for e in labels:
		var at: Vector2 = e["at"]
		if main.sight != null and not main.sight.seen_at(at):
			continue
		var near: bool = h != null and h.world.distance_to(at) < 3.0
		var text: String = e["text"]
		var wd := PF.width(text, "small") + 4.0
		var x := roundf(main.fx.gx(at.x, at.y) - wd / 2.0)
		var up := float(e.get("up", 1.0))
		var y := roundf(main.fx.gy(at.x, at.y) - float(e["lift"]) + (1.0 - up) * 9.0)
		draw_rect(Rect2(x, y - 1.0, wd, 7.0), Color(Color("#07050a"), 0.78 * up))
		PF.draw(self, text, x + 2.0, y, Color(e["color"], up) if e.has("color") else Color.WHITE if near else Color("#b0f0dc"), {"font": "small"})
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
