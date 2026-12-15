## THE ENDING'S OWN CARD (story_lines.gd ENDING_CARD, off till his yes to its picture; `--endingcard=1` on for a run): as floor 20 is
## beaten and endless mode opens, the story's ending is shown on a card of its own BEFORE endless mode's splash and card (main.gd
## endless_fanfare), in endless mode's card's own style (endless_splash.gd _draw_card: the deep blue panel, the line of light, the
## pink GO ON): no title and no words but his two lines (assets/story/lines.json "ending"), one paragraph each. GO ON (Enter or Space
## once it has been up half a second) and endless mode's splash and card come as before. With it on, the ending is not also said in
## the message lines (main.gd open_endless).
extends "res://scripts/endless_splash.gd"

## the paragraphs, his two lines
var paras: Array = []


func _process(dt: float) -> void:
	t += dt
	if card_at < 0.0:
		card_at = 0.0
	for c in _layers.values():
		c.queue_redraw()


func _draw_layer(name: String) -> void:
	if name == "card":
		_draw_ending(_layers[name])


func _draw_ending(c: CanvasItem) -> void:
	c.draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
	var W := _W()
	var Hh := _H()
	_rect(c, 0, 0, W, Hh, Color(P.get("black", Color.BLACK), 0.7))
	var w := minf(300.0, W - 24.0)
	var x := floorf((W - w) / 2.0)
	var lines: Array = []
	var rows := 0
	for l in paras:
		var ws: Array = card_wrap(str(l), w - 24.0)
		lines.append(ws)
		rows += ws.size()
	var h := minf(Hh - 16.0, 14.0 + rows * 9.0 + lines.size() * 6.0 + 30.0)
	var y := maxf(8.0, floorf((Hh - h) / 2.0))
	_block(c, x + 2, y + 2, w, h, Color(P.get("black", Color.BLACK), 0.55))
	_box(c, x, y, w, h, T["bg"], T["edge"])
	_rect(c, x + 2, y + 0.5, w - 4, 0.5, T["accentLo"])
	var ly := y + 14.0
	for l in lines:
		for row in l:
			_text(c, str(row), x + 12.0, ly, T["text"])
			ly += 9.0
		ly += 6.0
	var bw := 72.0
	_go = Rect2(x + floorf((w - bw) / 2.0), y + h - 24.0, bw, 16.0)
	var hot := _go.has_point(_pointer())
	_box(c, _go.position.x, _go.position.y, bw, 16.0, T["callHi"] if hot else T["call"], P.get("white", Color.WHITE) if hot else T["callHi"])
	_text(c, "GO ON", _go.position.x + floorf(bw / 2.0), _go.position.y + floorf((16.0 - 8.0) / 2.0) + 1.0, P.get("white", Color.WHITE), {"align": "center"})
