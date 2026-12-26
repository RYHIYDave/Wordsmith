## THE TALKING FACES: who speaks in the town's talk (talk_panel.gd), painted large as a bust that plays his lines (src/art/talk_faces.ts; baked by
## tools/talk_faces_bake.ts into assets/talk). Off till the owner's yes: `--talkfaces=1` for a run. The panel's window holds him; his hood may stand over its upper edge, his hands reach a few dots over its sides.
extends RefCounted

static var TALK_FACES := false
## (which look he wears, for the pictures: check_talk_faces.gd; "" is his everyday face)
static var LOOK := ""
const DIR := "res://assets/talk/"
static var _D := {}


## Shows `p.who` in the panel's window, if he has a face. False: he has none, the panel shows him as before.
static func show(p: Control) -> bool:
	if _D.is_empty():
		_D = JSON.parse_string(FileAccess.get_file_as_string(DIR + "faces.json"))
	if not _D["looks"].has(p.who):
		return false
	var dot := float(_D["dot"])
	var w := int(_D["w"])
	var B: Node2D = p.get_node_or_null("Bust")
	if B == null:
		B = Node2D.new()
		B.name = "Bust"
		B.scale = Vector2(dot, dot)
		for q in ["ground", p.who]:
			var s := Sprite2D.new()
			s.name = "Ground" if q == "ground" else "Him"
			s.centered = false
			s.texture = load(DIR + q + ".png")
			B.add_child(s)
		B.get_node("Him").region_enabled = true
		B.get_node("Him").position = Vector2(-float(_D["side"]), -float(_D["over"]))
		p.add_child(B)
	p._frame.visible = false
	B.visible = p._frame.size.x > 0.0
	B.position = p._frame.position
	var i: int = maxi(0, _D["looks"][p.who].find(LOOK))
	B.get_node("Him").region_rect = Rect2(i * w, 0, w, float(_D["h"]))
	return true
