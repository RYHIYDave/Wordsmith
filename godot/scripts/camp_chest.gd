## THE TROLL CAMP'S CHEST (portal_run.gd, the Pinewood without its two side bosses): the camp has none of its own in the floor's files, so one
## stands where the Chieftain stood, behind his trolls, drawn as the glade's own are: its pictures, shut and open, are copies of one of
## those, set down here. One of the floor's props from then on (props.gd opens it and pays, floor_keep.gd keeps it, the map shows it).
extends Node2D

const Iso := preload("res://scripts/iso.gd")

var main
var p: Dictionary = {}
var _shut: Array = []
var _open: Array = []


## (main.gd _build, the floor laid) `at` where; null if the floor has no chest to go by.
static func lay(main_, at: Vector2) -> Node2D:
	var map = main_.map
	# (the last of the floor's own that has pictures here; one set down by this script has none to copy)
	var like: Array = map.props.filter(func(q): return str(q["kind"]) == "chest")
	like.reverse()
	if like.is_empty() or main_.look == null:
		return null
	var c = new()
	c.main = main_
	c.name = "CampChest"
	for q in like:
		c.p = q.duplicate()
		c.p.merge({"i": 9000, "x": floorf(at.x) + 0.5, "y": floorf(at.y) + 0.5, "tx": floori(at.x), "ty": floori(at.y), "state": 0, "solid": true}, true)
		c._pictures(q)
		if not c._shut.is_empty():
			break
	map.props.append(c.p)
	map.walk[int(c.p["ty"]) * map.w + int(c.p["tx"])] = 0
	main_._place.add_child(c)
	return c


## (portal_furnace.gd) A chest of the floor's own, `p_`, moved to `at`: the same one, no more of them than there were.
static func move(main_, p_: Dictionary, at: Vector2) -> Node2D:
	var map = main_.map
	var L = main_.look
	var was := p_.duplicate()
	map.walk[int(p_["ty"]) * map.w + int(p_["tx"])] = 1
	p_.merge({"i": 9001, "x": floorf(at.x) + 0.5, "y": floorf(at.y) + 0.5, "tx": floori(at.x), "ty": floori(at.y)}, true)
	map.walk[int(p_["ty"]) * map.w + int(p_["tx"])] = 0
	var c = new()
	c.main = main_
	c.name = "MovedChest"
	c.p = p_
	c._pictures(was)
	if L.anew != null:
		L.anew._show("prop%d" % int(was["i"]), -1)
		var m = L.anew._movers.get("prop%d" % int(was["i"]))
		if m != null and m["shadow"] != null:
			m["shadow"].visible = false
	else:
		L.hide_stands_at(Vector2((float(was["x"]) - float(was["y"])) * 16.0, (float(was["x"]) + float(was["y"])) * 8.0), 6.0, true)
	main_._place.add_child(c)
	return c


func _pictures(like: Dictionary) -> void:
	var L = main.look
	var key := "prop%d" % int(like["i"])
	var a := Vector2(float(like["x"]), float(like["y"]))
	var b := Vector2(float(p["x"]), float(p["y"]))
	var by: Vector2 = Iso.to_screen(b.x, b.y) - Iso.to_screen(a.x, a.y)
	var lift: float = main.map.lift_at(b.x, b.y) - main.map.lift_at(a.x, a.y)
	if L.anew != null:
		var m = L.anew._movers.get(key)
		if m == null:
			return
		for i in 2:
			for s in m["steps"][i]:
				[_shut, _open][i].append(_copy(s, by, lift, L.stands))
		L.anew._prop_shadow({"steps": [_shut], "at": b, "shadow": null})
	else:
		# (shut: the picture the look's own state of it hides; open: the one that takes its place)
		var frames: Array = L.data.get("variants", {}).get(key, {}).get("frames", [])
		for i in (frames[-1]["hs"] if not frames.is_empty() else []):
			var n = L._s_node[int(i)]
			if n is Sprite2D and absf(n.position.x - Iso.to_screen(a.x, a.y).x) < 40.0 and absf(n.position.y - Iso.to_screen(a.x, a.y).y) < 60.0:
				_shut.append(_copy(n, by, lift, L.stands))
		if _shut.is_empty():
			return
		var best = null
		var bd := 40.0
		var at := Iso.to_screen(a.x, a.y) / 2.0
		for it in (frames[-1]["s"] if not frames.is_empty() else []):
			var d := Vector2(float(it["x"]), float(it["y"])).distance_to(at)
			if d < bd:
				bd = d
				best = it
		if best != null:
			var o: Sprite2D = L._sprite2(best, false)
			var at2 := Vector2(float(best["x"]), float(best["y"])) * 2.0
			o.position = Vector2(at2.x, float(best["d"]) * L.HH)
			o.set_meta("dy", at2.y - float(best["d"]) * L.HH)
			L._place2(o, L._first2(best["f"]))
			o.position += by
			o.offset.y -= lift
			L.stands.add_child(o)
			_open.append(o)
	_show()


func _copy(s: Node2D, by: Vector2, lift: float, into: Node) -> Node2D:
	var c: Node2D = s.duplicate()
	c.position = s.position + by
	if c is Sprite2D:
		c.offset.y -= lift
	c.modulate = Color(1, 1, 1, 1)
	into.add_child(c)
	return c


func _show() -> void:
	var i := int(p["ty"]) * int(main.map.w) + int(p["tx"])
	var seen: bool = main.sight == null or main.sight.all or main.sight.explored[i] == 1
	var open: bool = int(p["state"]) == 1
	for s in _shut:
		s.visible = seen and not open
	for s in _open:
		s.visible = seen and open


func _process(_dt: float) -> void:
	if main != null and main.map != null and not p.is_empty():
		_show()
